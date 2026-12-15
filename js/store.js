import { db, kvGet, kvSet } from './db.js';
import { SEED_RECIPES, SEED_VERSION } from './data/recipes.js';
import { CATALOG, CATEGORIES, SEASON_CATS } from './data/ingredients.js';

export const state = {
  recipes: [],         // 全部菜谱（参考 + 我的）
  logs: [],            // 做菜记录
  usage: {},           // 食材使用次数 { 名称: 次数 }
  customIng: [],       // 自定义食材 [{name, cat, unit}]
  pantry: [],          // “冰箱里有什么”上次勾选
  pantryUpdatedAt: 0,  // 冰箱食材清单更新时间
  deleted: { recipes: {}, logs: {} }, // 删除墓碑 { id: deletedAt }，用于多设备同步删除
};

let localChangeHook = null;
export function setOnLocalChange(fn) { localChangeHook = fn; }
function notifyLocalChange() { if (localChangeHook) localChangeHook(); }

export async function init() {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  await seed();
  const [recipes, logs, usage, customIng, pantry, pantryUpdatedAt, deleted] = await Promise.all([
    db.all('recipes'),
    db.all('logs'),
    kvGet('usage', {}),
    kvGet('customIng', []),
    kvGet('pantry', []),
    kvGet('pantryUpdatedAt', 0),
    kvGet('deleted', { recipes: {}, logs: {} }),
  ]);
  state.recipes = recipes;
  state.logs = logs;
  state.usage = usage || {};
  state.customIng = customIng || [];
  state.pantry = pantry || [];
  state.pantryUpdatedAt = pantryUpdatedAt || 0;
  state.deleted = { recipes: { ...(deleted?.recipes || {}) }, logs: { ...(deleted?.logs || {}) } };
  lookupCache = null;
}

async function seed(force = false) {
  const v = await kvGet('seedVersion', 0);
  if (v >= SEED_VERSION && !force) return 0;
  const seeded = new Set(force ? [] : await kvGet('seededIds', []));
  const existing = new Set((await db.all('recipes')).map((r) => r.id));
  const now = Date.now();
  const toAdd = SEED_RECIPES.filter((r) => !seeded.has(r.id) && !existing.has(r.id)).map((r, i) => ({
    ...r,
    source: 'ref',
    // 首次自动初始化使用基准时间戳，避免覆盖另一台设备已编辑的参考菜谱；手动恢复时用最新时间戳
    createdAt: force ? now + i : 1000 + i,
    updatedAt: force ? now + i + 1 : 1000 + i,
  }));
  if (toAdd.length) await db.putMany('recipes', toAdd);
  SEED_RECIPES.forEach((r) => seeded.add(r.id));
  await kvSet('seededIds', [...seeded]);
  await kvSet('seedVersion', SEED_VERSION);
  return toAdd.length;
}

/** 恢复被删掉的内置参考菜谱（不会覆盖已修改的） */
export async function restoreSeeds() {
  const beforeIds = new Set(state.recipes.map((r) => r.id));
  const n = await seed(true);
  state.recipes = await db.all('recipes');
  if (n > 0) {
    for (const r of state.recipes) {
      if (!beforeIds.has(r.id)) delete state.deleted.recipes[r.id];
    }
    await kvSet('deleted', state.deleted);
    notifyLocalChange();
  }
  return n;
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const getRecipe = (id) => state.recipes.find((r) => r.id === id);

export function listRecipes(source) {
  const list = state.recipes.filter((r) => r.source === source);
  if (source === 'ref') return list.sort((a, b) => a.id.localeCompare(b.id) || a.createdAt - b.createdAt);
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveRecipe(r) {
  const isNew = !r.id;
  const now = Date.now();
  const createdAt = r.createdAt || now;
  const updatedAt = Math.max(now, createdAt + 1);
  const rec = { ...r, id: r.id || uid(), source: r.source || 'mine', createdAt, updatedAt };
  delete state.deleted.recipes[rec.id];
  await Promise.all([db.put('recipes', rec), kvSet('deleted', state.deleted)]);
  const i = state.recipes.findIndex((x) => x.id === rec.id);
  if (i >= 0) state.recipes[i] = rec; else state.recipes.push(rec);
  if (isNew) bumpUsage(rec.ingredients.map((x) => x.name), false);
  notifyLocalChange();
  return rec;
}

export async function deleteRecipe(id) {
  state.deleted.recipes[id] = Date.now();
  await Promise.all([db.del('recipes', id), kvSet('deleted', state.deleted)]);
  state.recipes = state.recipes.filter((r) => r.id !== id);
  notifyLocalChange();
}

export async function copyToMine(id) {
  const src = getRecipe(id);
  const copy = JSON.parse(JSON.stringify(src));
  delete copy.id; delete copy.createdAt; delete copy.updatedAt;
  copy.source = 'mine';
  copy.fromRefId = src.id;
  return saveRecipe(copy);
}

export async function addLog(log) {
  const now = Date.now();
  const rec = { id: uid(), date: now, updatedAt: now, ...log };
  delete state.deleted.logs[rec.id];
  await Promise.all([db.put('logs', rec), kvSet('deleted', state.deleted)]);
  state.logs.push(rec);
  notifyLocalChange();
  return rec;
}

export async function deleteLog(id) {
  state.deleted.logs[id] = Date.now();
  await Promise.all([db.del('logs', id), kvSet('deleted', state.deleted)]);
  state.logs = state.logs.filter((l) => l.id !== id);
  notifyLocalChange();
}

export const logsFor = (recipeId) => state.logs.filter((l) => l.recipeId === recipeId).sort((a, b) => b.date - a.date);

export function bumpUsage(names, notify = true) {
  for (const n of names) state.usage[n] = (state.usage[n] || 0) + 1;
  kvSet('usage', state.usage);
  if (notify && names.length) notifyLocalChange();
}

export async function addCustomIngredient(item) {
  if (!state.customIng.some((x) => x.name === item.name)) {
    state.customIng.push(item);
    lookupCache = null;
    await kvSet('customIng', state.customIng);
    notifyLocalChange();
  }
}

export function setPantry(list) {
  state.pantry = list;
  state.pantryUpdatedAt = Date.now();
  kvSet('pantry', list);
  kvSet('pantryUpdatedAt', state.pantryUpdatedAt);
  notifyLocalChange();
}

// ---------- 云端双向合并（记录级合并，支持离线并发修改与删除墓碑） ----------
export const effectiveRecipeTime = (r) => (
  r.source === 'ref' && r.updatedAt === r.createdAt ? 1000 : (r.updatedAt || r.createdAt || 0)
);

export async function mergeRemoteData(remote) {
  if (!remote || typeof remote !== 'object') return { changedLocal: false, needPush: true };

  // 1. 合并删除墓碑
  const delRec = { ...state.deleted.recipes };
  for (const [id, ts] of Object.entries(remote.deleted?.recipes || {})) {
    delRec[id] = Math.max(delRec[id] || 0, Number(ts) || 0);
  }
  const delLog = { ...state.deleted.logs };
  for (const [id, ts] of Object.entries(remote.deleted?.logs || {})) {
    delLog[id] = Math.max(delLog[id] || 0, Number(ts) || 0);
  }

  // 2. 合并菜谱
  const localRecMap = new Map(state.recipes.map((r) => [r.id, r]));
  const remoteRecList = Array.isArray(remote.recipes) ? remote.recipes : [];
  const remoteRecMap = new Map(remoteRecList.map((r) => [r.id, r]));
  const allRecIds = new Set([...localRecMap.keys(), ...remoteRecMap.keys()]);

  const mergedRecipes = [];
  let changedLocal = false;
  let needPush = false;

  for (const id of allRecIds) {
    const loc = localRecMap.get(id);
    const rem = remoteRecMap.get(id);
    let win;
    if (loc && rem) {
      const lt = effectiveRecipeTime(loc), rt = effectiveRecipeTime(rem);
      win = rt > lt ? rem : loc;
      if (rt > lt) changedLocal = true;
      else if (lt > rt) needPush = true;
    } else if (rem) {
      win = rem;
    } else {
      win = loc;
    }

    const wt = effectiveRecipeTime(win);
    const dt = delRec[id] || 0;
    if (dt >= wt && dt > 0) {
      // 该菜谱已被删除
      if (loc) changedLocal = true;
      if (rem) needPush = true;
      continue;
    }
    if (dt > 0 && wt > dt) delete delRec[id];
    if (!loc && rem) changedLocal = true;
    if (loc && !rem) needPush = true;
    mergedRecipes.push(win);
  }

  // 3. 合并做菜记录
  const localLogMap = new Map(state.logs.map((l) => [l.id, l]));
  const remoteLogList = Array.isArray(remote.logs) ? remote.logs : [];
  const remoteLogMap = new Map(remoteLogList.map((l) => [l.id, l]));
  const allLogIds = new Set([...localLogMap.keys(), ...remoteLogMap.keys()]);
  const mergedLogs = [];

  for (const id of allLogIds) {
    const loc = localLogMap.get(id);
    const rem = remoteLogMap.get(id);
    let win;
    if (loc && rem) {
      const lt = loc.updatedAt || loc.date || 0, rt = rem.updatedAt || rem.date || 0;
      win = rt > lt ? rem : loc;
      if (rt > lt) changedLocal = true;
      else if (lt > rt) needPush = true;
    } else {
      win = rem || loc;
    }
    const wt = win.updatedAt || win.date || 0;
    const dt = delLog[id] || 0;
    if (dt >= wt && dt > 0) {
      if (loc) changedLocal = true;
      if (rem) needPush = true;
      continue;
    }
    if (dt > 0 && wt > dt) delete delLog[id];
    if (!loc && rem) changedLocal = true;
    if (loc && !rem) needPush = true;
    mergedLogs.push(win);
  }

  // 4. 合并自定义食材、词频与冰箱清单
  const mergedCustom = [...state.customIng];
  for (const c of remote.customIng || []) {
    if (c?.name && !mergedCustom.some((x) => x.name === c.name)) {
      mergedCustom.push(c);
      changedLocal = true;
    }
  }
  if (mergedCustom.length > (remote.customIng || []).length) needPush = true;

  const mergedUsage = { ...state.usage };
  for (const [k, v] of Object.entries(remote.usage || {})) {
    if ((v || 0) > (mergedUsage[k] || 0)) { mergedUsage[k] = v; changedLocal = true; }
  }

  let mergedPantry = state.pantry;
  let mergedPantryTs = state.pantryUpdatedAt || 0;
  const remPantryTs = Number(remote.pantryUpdatedAt) || 0;
  if (remPantryTs > mergedPantryTs) {
    mergedPantry = Array.isArray(remote.pantry) ? remote.pantry : [];
    mergedPantryTs = remPantryTs;
    changedLocal = true;
  } else if (mergedPantryTs > remPantryTs) {
    needPush = true;
  }

  // 墓碑差异检测
  if (Object.keys(delRec).length !== Object.keys(remote.deleted?.recipes || {}).length) needPush = true;
  if (Object.keys(delLog).length !== Object.keys(remote.deleted?.logs || {}).length) needPush = true;

  // 5. 落盘本地 IndexedDB
  if (changedLocal || Object.keys(delRec).length !== Object.keys(state.deleted.recipes).length || Object.keys(delLog).length !== Object.keys(state.deleted.logs).length) {
    const mergedRecIds = new Set(mergedRecipes.map((r) => r.id));
    for (const old of state.recipes) {
      if (!mergedRecIds.has(old.id)) await db.del('recipes', old.id);
    }
    if (mergedRecipes.length) await db.putMany('recipes', mergedRecipes);

    const mergedLogIds = new Set(mergedLogs.map((l) => l.id));
    for (const old of state.logs) {
      if (!mergedLogIds.has(old.id)) await db.del('logs', old.id);
    }
    if (mergedLogs.length) await db.putMany('logs', mergedLogs);

    state.recipes = mergedRecipes;
    state.logs = mergedLogs;
    state.customIng = mergedCustom;
    state.usage = mergedUsage;
    state.pantry = mergedPantry;
    state.pantryUpdatedAt = mergedPantryTs;
    state.deleted = { recipes: delRec, logs: delLog };
    lookupCache = null;

    await Promise.all([
      kvSet('customIng', state.customIng),
      kvSet('usage', state.usage),
      kvSet('pantry', state.pantry),
      kvSet('pantryUpdatedAt', state.pantryUpdatedAt),
      kvSet('deleted', state.deleted),
    ]);
  }

  return { changedLocal, needPush };
}

// ---------- 食材库 ----------
export function allIngredients() {
  const names = new Set(CATALOG.map((x) => x.name));
  const custom = state.customIng.filter((x) => !names.has(x.name)).map((x) => ({ emoji: '', py: '', ini: '', ...x }));
  return [...CATALOG, ...custom];
}

let lookupCache = null;
export function ingInfo(name) {
  if (!lookupCache) {
    lookupCache = new Map();
    allIngredients().forEach((x) => lookupCache.set(x.name, x));
  }
  return lookupCache.get(name) || { name, cat: 'other', unit: '适量', emoji: '', py: '', ini: '' };
}
export function ingEmoji(name) {
  const info = ingInfo(name);
  return info.emoji || (CATEGORIES.find((c) => c.key === info.cat) || {}).emoji || '•';
}
export const isSeasoning = (name) => SEASON_CATS.has(ingInfo(name).cat);

export function searchIngredients(q) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  return allIngredients().filter((x) => x.name.includes(q) || (x.py && (x.py.startsWith(q) || x.ini.startsWith(q))));
}

export function frequentIngredients(limit = 24) {
  return Object.entries(state.usage).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([n]) => ingInfo(n));
}

// ---------- 菜谱工具 ----------
export const totalSec = (r) => (r.steps || []).reduce((s, x) => s + (Number(x.sec) || 0), 0);
export const amountText = (i) => (i.qty ? `${i.qty} ${i.unit}` : i.unit || '');

export function ingredientsInStep(recipe, text) {
  const list = recipe.ingredients.filter((i) => i.name && text.includes(i.name));
  return list.sort((a, b) => b.name.length - a.name.length);
}

export function matchRecipe(r, q) {
  q = q.trim().toLowerCase();
  if (!q) return true;
  if (r.name.toLowerCase().includes(q)) return true;
  if ((r.tags || []).some((t) => t.includes(q))) return true;
  if ((r.desc || '').includes(q)) return true;
  const hits = searchIngredients(q).map((x) => x.name);
  return r.ingredients.some((i) => i.name.includes(q) || hits.includes(i.name));
}

// ---------- 备份 ----------
export async function exportData() {
  return {
    app: 'recipe-book', version: 2, exportedAt: new Date().toISOString(),
    recipes: await db.all('recipes'), logs: await db.all('logs'),
    kv: { usage: state.usage, customIng: state.customIng, pantry: state.pantry, pantryUpdatedAt: state.pantryUpdatedAt, deleted: state.deleted },
  };
}

export async function importData(data) {
  if (!data || data.app !== 'recipe-book' || !Array.isArray(data.recipes)) throw new Error('不是本应用导出的备份文件');
  const now = Date.now();
  const recs = data.recipes.map((r, i) => ({ ...r, updatedAt: Math.max(r.updatedAt || 0, now + i) }));
  recs.forEach((r) => delete state.deleted.recipes[r.id]);
  await db.putMany('recipes', recs);
  if (Array.isArray(data.logs)) {
    data.logs.forEach((l) => delete state.deleted.logs[l.id]);
    await db.putMany('logs', data.logs);
  }
  await kvSet('deleted', state.deleted);
  if (data.kv) {
    const usage = { ...state.usage };
    for (const [k, v] of Object.entries(data.kv.usage || {})) usage[k] = Math.max(usage[k] || 0, v);
    await kvSet('usage', usage);
    const custom = [...state.customIng];
    for (const c of data.kv.customIng || []) if (!custom.some((x) => x.name === c.name)) custom.push(c);
    await kvSet('customIng', custom);
  }
  await init();
  notifyLocalChange();
  return data.recipes.length;
}
