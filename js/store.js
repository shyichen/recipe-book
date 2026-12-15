import { db, kvGet, kvSet } from './db.js';
import { SEED_RECIPES, SEED_VERSION } from './data/recipes.js';
import { CATALOG, CATEGORIES, SEASON_CATS } from './data/ingredients.js';

export const state = {
  recipes: [],   // 全部菜谱（参考 + 我的）
  logs: [],      // 做菜记录
  usage: {},     // 食材使用次数 { 名称: 次数 }
  customIng: [], // 自定义食材 [{name, cat, unit}]
  pantry: [],    // “冰箱里有什么”上次勾选
};

export async function init() {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  await seed();
  [state.recipes, state.logs, state.usage, state.customIng, state.pantry] = await Promise.all([
    db.all('recipes'), db.all('logs'), kvGet('usage', {}), kvGet('customIng', []), kvGet('pantry', []),
  ]);
  lookupCache = null;
}

async function seed(force = false) {
  const v = await kvGet('seedVersion', 0);
  if (v >= SEED_VERSION && !force) return 0;
  const seeded = new Set(force ? [] : await kvGet('seededIds', []));
  const existing = new Set((await db.all('recipes')).map((r) => r.id));
  const now = Date.now();
  const toAdd = SEED_RECIPES.filter((r) => !seeded.has(r.id) && !existing.has(r.id))
    .map((r, i) => ({ ...r, source: 'ref', createdAt: now + i, updatedAt: now + i }));
  if (toAdd.length) await db.putMany('recipes', toAdd);
  SEED_RECIPES.forEach((r) => seeded.add(r.id));
  await kvSet('seededIds', [...seeded]);
  await kvSet('seedVersion', SEED_VERSION);
  return toAdd.length;
}

/** 恢复被删掉的内置参考菜谱（不会覆盖已修改的） */
export async function restoreSeeds() {
  const n = await seed(true);
  state.recipes = await db.all('recipes');
  return n;
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const getRecipe = (id) => state.recipes.find((r) => r.id === id);

export function listRecipes(source) {
  const list = state.recipes.filter((r) => r.source === source);
  if (source === 'ref') return list.sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveRecipe(r) {
  const isNew = !r.id;
  const rec = { ...r, id: r.id || uid(), source: r.source || 'mine', updatedAt: Date.now(), createdAt: r.createdAt || Date.now() };
  await db.put('recipes', rec);
  const i = state.recipes.findIndex((x) => x.id === rec.id);
  if (i >= 0) state.recipes[i] = rec; else state.recipes.push(rec);
  if (isNew) bumpUsage(rec.ingredients.map((x) => x.name));
  return rec;
}

export async function deleteRecipe(id) {
  await db.del('recipes', id);
  state.recipes = state.recipes.filter((r) => r.id !== id);
}

export async function copyToMine(id) {
  const src = getRecipe(id);
  const copy = JSON.parse(JSON.stringify(src));
  delete copy.id; delete copy.createdAt;
  copy.source = 'mine';
  copy.fromRefId = src.id;
  return saveRecipe(copy);
}

export async function addLog(log) {
  const rec = { id: uid(), date: Date.now(), ...log };
  await db.put('logs', rec);
  state.logs.push(rec);
  return rec;
}
export async function deleteLog(id) {
  await db.del('logs', id);
  state.logs = state.logs.filter((l) => l.id !== id);
}
export const logsFor = (recipeId) => state.logs.filter((l) => l.recipeId === recipeId).sort((a, b) => b.date - a.date);

export function bumpUsage(names) {
  for (const n of names) state.usage[n] = (state.usage[n] || 0) + 1;
  kvSet('usage', state.usage);
}

export async function addCustomIngredient(item) {
  if (!state.customIng.some((x) => x.name === item.name)) {
    state.customIng.push(item);
    lookupCache = null;
    await kvSet('customIng', state.customIng);
  }
}

export function setPantry(list) {
  state.pantry = list;
  kvSet('pantry', list);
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

/** 找出步骤文字里提到的食材 */
export function ingredientsInStep(recipe, text) {
  const list = recipe.ingredients.filter((i) => i.name && text.includes(i.name));
  // 避免“葱”和“葱花”/“小葱”等重复命中时显示过多：保留全部，名字长的优先
  return list.sort((a, b) => b.name.length - a.name.length);
}

/** 菜谱是否匹配关键字（名称、标签、食材、简介） */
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
    app: 'recipe-book', version: 1, exportedAt: new Date().toISOString(),
    recipes: await db.all('recipes'), logs: await db.all('logs'),
    kv: { usage: state.usage, customIng: state.customIng, pantry: state.pantry },
  };
}

export async function importData(data) {
  if (!data || data.app !== 'recipe-book' || !Array.isArray(data.recipes)) throw new Error('不是本应用导出的备份文件');
  await db.putMany('recipes', data.recipes);
  if (Array.isArray(data.logs)) await db.putMany('logs', data.logs);
  if (data.kv) {
    const usage = { ...state.usage };
    for (const [k, v] of Object.entries(data.kv.usage || {})) usage[k] = Math.max(usage[k] || 0, v);
    await kvSet('usage', usage);
    const custom = [...state.customIng];
    for (const c of data.kv.customIng || []) if (!custom.some((x) => x.name === c.name)) custom.push(c);
    await kvSet('customIng', custom);
  }
  await init();
  return data.recipes.length;
}
