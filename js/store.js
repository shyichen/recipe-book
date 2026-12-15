import { db, kvGet, kvSet } from './db.js';
import { CATALOG, SEASON_CATS } from './data/ingredients.js';
import { getIngredientSvg } from './data/ing-icons.js';

export const state = {
  userRecipes: [],     // 仅存用户「私房菜谱」及被用户编辑过的菜典条目（保持本地库与云同步极速轻量）
  recipes: [],         // 合并后的完整可见菜谱（私房菜谱 + 经典菜典）
  logs: [],            // 做菜记录
  usage: {},           // 食材使用次数 { 名称: 次数 }
  customIng: [],       // 自定义食材 [{name, cat, unit}]
  pantry: [],          // “冰箱里有什么”上次勾选
  pantryUpdatedAt: 0,  // 冰箱食材清单更新时间
  deleted: { recipes: {}, logs: {} }, // 删除墓碑 { id: deletedAt }
};

let seedCatalog = [];
let seedPromise = null;

let localChangeHook = null;
export function setOnLocalChange(fn) { localChangeHook = fn; }
function notifyLocalChange() { if (localChangeHook) localChangeHook(); }

export const isUntouchedRef = (r) => r && r.source === 'ref' && r.updatedAt === r.createdAt;
export const effectiveRecipeTime = (r) => (isUntouchedRef(r) ? 1000 : (r.updatedAt || r.createdAt || 0));

function rebuildCombinedRecipes() {
  const userMap = new Map();
  for (const r of state.userRecipes) {
    const dt = state.deleted.recipes[r.id] || 0;
    if (dt >= effectiveRecipeTime(r) && dt > 0) continue;
    userMap.set(r.id, r);
  }
  const combined = [...userMap.values()];
  for (const sr of seedCatalog) {
    if (userMap.has(sr.id)) continue;
    const dt = state.deleted.recipes[sr.id] || 0;
    if (dt >= 1000) continue;
    combined.push(sr);
  }
  state.recipes = combined;
}

/** 按需异步加载 150 道经典菜典（不阻塞首屏「私房菜谱」秒开） */
export function ensureSeeds() {
  if (seedCatalog.length) return Promise.resolve(seedCatalog);
  if (!seedPromise) {
    seedPromise = import('./data/recipes.js').then((mod) => {
      seedCatalog = mod.SEED_RECIPES.map((r, i) => ({
        ...r,
        source: 'ref',
        createdAt: 1000 + i,
        updatedAt: 1000 + i,
      }));
      rebuildCombinedRecipes();
      return seedCatalog;
    });
  }
  return seedPromise;
}

export async function init() {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  const [rawRecipes, logs, usage, customIng, pantry, pantryUpdatedAt, deleted] = await Promise.all([
    db.all('recipes'),
    db.all('logs'),
    kvGet('usage', {}),
    kvGet('customIng', []),
    kvGet('pantry', []),
    kvGet('pantryUpdatedAt', 0),
    kvGet('deleted', { recipes: {}, logs: {} }),
  ]);

  const userOnly = [];
  const legacyUntouchedIds = [];
  for (const r of rawRecipes) {
    if (isUntouchedRef(r)) legacyUntouchedIds.push(r.id);
    else userOnly.push(r);
  }

  state.userRecipes = userOnly;
  state.logs = logs;
  state.usage = usage || {};
  state.customIng = customIng || [];
  state.pantry = pantry || [];
  state.pantryUpdatedAt = pantryUpdatedAt || 0;
  state.deleted = { recipes: { ...(deleted?.recipes || {}) }, logs: { ...(deleted?.logs || {}) } };
  lookupCache = null;
  rebuildCombinedRecipes();

  // 后台清理旧版曾写入本地库的未修改内置菜谱，减轻本地存储负担
  if (legacyUntouchedIds.length) {
    setTimeout(() => { legacyUntouchedIds.forEach((id) => db.del('recipes', id).catch(() => {})); }, 300);
  }
}

/** 恢复被删掉的内置经典菜典（不会覆盖已修改的） */
export async function restoreSeeds() {
  await ensureSeeds();
  const activeIds = new Set(state.recipes.map((r) => r.id));
  const now = Date.now();
  const toRestore = [];
  for (let i = 0; i < seedCatalog.length; i++) {
    const sr = seedCatalog[i];
    if (!activeIds.has(sr.id)) {
      delete state.deleted.recipes[sr.id];
      toRestore.push({ ...sr, createdAt: 1000 + i, updatedAt: now + i });
    }
  }
  if (toRestore.length) {
    await Promise.all([db.putMany('recipes', toRestore), kvSet('deleted', state.deleted)]);
    const map = new Map(state.userRecipes.map((r) => [r.id, r]));
    toRestore.forEach((r) => map.set(r.id, r));
    state.userRecipes = [...map.values()];
    rebuildCombinedRecipes();
    notifyLocalChange();
  }
  return toRestore.length;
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
  const i = state.userRecipes.findIndex((x) => x.id === rec.id);
  if (i >= 0) state.userRecipes[i] = rec; else state.userRecipes.push(rec);
  rebuildCombinedRecipes();
  if (isNew) bumpUsage(rec.ingredients.map((x) => x.name), false);
  notifyLocalChange();
  return rec;
}

export async function deleteRecipe(id) {
  state.deleted.recipes[id] = Date.now();
  await Promise.all([db.del('recipes', id), kvSet('deleted', state.deleted)]);
  state.userRecipes = state.userRecipes.filter((r) => r.id !== id);
  rebuildCombinedRecipes();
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

// ---------- 云端双向合并（仅同步私房菜谱与菜典个性化修改，零冗余流量） ----------
export async function mergeRemoteData(remote) {
  if (!remote || typeof remote !== 'object') return { changedLocal: false, needPush: true };

  const delRec = { ...state.deleted.recipes };
  for (const [id, ts] of Object.entries(remote.deleted?.recipes || {})) {
    delRec[id] = Math.max(delRec[id] || 0, Number(ts) || 0);
  }
  const delLog = { ...state.deleted.logs };
  for (const [id, ts] of Object.entries(remote.deleted?.logs || {})) {
    delLog[id] = Math.max(delLog[id] || 0, Number(ts) || 0);
  }

  const localRecMap = new Map(state.userRecipes.map((r) => [r.id, r]));
  const rawRemoteList = Array.isArray(remote.recipes) ? remote.recipes : [];
  const remoteRecList = rawRemoteList.filter((r) => !isUntouchedRef(r));
  const hadUntouchedInRemote = remoteRecList.length !== rawRemoteList.length;
  const remoteRecMap = new Map(remoteRecList.map((r) => [r.id, r]));
  const allRecIds = new Set([...localRecMap.keys(), ...remoteRecMap.keys()]);

  const mergedUserRecipes = [];
  let changedLocal = false;
  let needPush = hadUntouchedInRemote;

  for (const id of allRecIds) {
    const loc = localRecMap.get(id);
    const rem = remoteRecMap.get(id);
    let win;
    if (loc && rem) {
      const lt = effectiveRecipeTime(loc), rt = effectiveRecipeTime(rem);
      win = rt > lt ? rem : loc;
      if (rt > lt) changedLocal = true;
      else if (lt > rt) needPush = true;
    } else {
      win = rem || loc;
    }

    const wt = effectiveRecipeTime(win);
    const dt = delRec[id] || 0;
    if (dt >= wt && dt > 0) {
      if (loc) changedLocal = true;
      if (rem) needPush = true;
      continue;
    }
    if (dt > 0 && wt > dt) delete delRec[id];
    if (!loc && rem) changedLocal = true;
    if (loc && !rem) needPush = true;
    mergedUserRecipes.push(win);
  }

  // 检查远端新增的删除墓碑（针对未曾修改过的内置菜典条目）
  for (const [id, ts] of Object.entries(delRec)) {
    if ((state.deleted.recipes[id] || 0) < ts) changedLocal = true;
  }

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

  if (Object.keys(delRec).length !== Object.keys(remote.deleted?.recipes || {}).length) needPush = true;
  if (Object.keys(delLog).length !== Object.keys(remote.deleted?.logs || {}).length) needPush = true;

  if (changedLocal || Object.keys(delRec).length !== Object.keys(state.deleted.recipes).length || Object.keys(delLog).length !== Object.keys(state.deleted.logs).length) {
    const mergedRecIds = new Set(mergedUserRecipes.map((r) => r.id));
    for (const old of state.userRecipes) {
      if (!mergedRecIds.has(old.id)) await db.del('recipes', old.id);
    }
    if (mergedUserRecipes.length) await db.putMany('recipes', mergedUserRecipes);

    const mergedLogIds = new Set(mergedLogs.map((l) => l.id));
    for (const old of state.logs) {
      if (!mergedLogIds.has(old.id)) await db.del('logs', old.id);
    }
    if (mergedLogs.length) await db.putMany('logs', mergedLogs);

    state.userRecipes = mergedUserRecipes;
    state.logs = mergedLogs;
    state.customIng = mergedCustom;
    state.usage = mergedUsage;
    state.pantry = mergedPantry;
    state.pantryUpdatedAt = mergedPantryTs;
    state.deleted = { recipes: delRec, logs: delLog };
    lookupCache = null;
    rebuildCombinedRecipes();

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

// ---------- 食材库与精准矢量小图标 ----------
export function allIngredients() {
  const names = new Set(CATALOG.map((x) => x.name));
  const custom = state.customIng.filter((x) => !names.has(x.name)).map((x) => ({ py: '', ini: '', ...x }));
  return [...CATALOG, ...custom];
}

let lookupCache = null;
export function ingInfo(name) {
  if (!lookupCache) {
    lookupCache = new Map();
    allIngredients().forEach((x) => lookupCache.set(x.name, x));
  }
  return lookupCache.get(name) || { name, cat: 'other', unit: '适量', py: '', ini: '' };
}

export function ingEmoji(name) {
  const info = ingInfo(name);
  return getIngredientSvg(name, info.cat);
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
  await ensureSeeds();
  return {
    app: 'recipe-book', version: 3, exportedAt: new Date().toISOString(),
    recipes: state.recipes,
    userRecipes: state.userRecipes,
    logs: await db.all('logs'),
    kv: { usage: state.usage, customIng: state.customIng, pantry: state.pantry, pantryUpdatedAt: state.pantryUpdatedAt, deleted: state.deleted },
  };
}

export async function importData(data) {
  if (!data || data.app !== 'recipe-book' || !Array.isArray(data.recipes)) throw new Error('不是本应用导出的备份文件');
  const now = Date.now();
  const srcList = Array.isArray(data.userRecipes) ? data.userRecipes : data.recipes.filter((r) => !isUntouchedRef(r));
  const recs = srcList.map((r, i) => ({ ...r, updatedAt: Math.max(r.updatedAt || 0, now + i) }));
  recs.forEach((r) => delete state.deleted.recipes[r.id]);
  if (recs.length) await db.putMany('recipes', recs);
  if (Array.isArray(data.logs) && data.logs.length) {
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
  await ensureSeeds();
  notifyLocalChange();
  return recs.length;
}
