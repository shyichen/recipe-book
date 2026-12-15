import { state, matchRecipe, totalSec, isSeasoning, ingEmoji, setPantry } from '../store.js';
import { esc, fmtDur, thumbStyle, thumbText } from '../ui.js';
import { openIngredientPicker } from '../picker.js';

let mode = 'pantry'; // 默认打开核心特色“冰箱选菜” | 'name' 全局搜菜谱
let query = '';

// 食材名“模糊相等”：豆腐≈嫩豆腐，葱≈小葱
const same = (a, b) => a === b || a.endsWith(b) || b.endsWith(a) || (a.length > 1 && b.includes(a)) || (b.length > 1 && a.includes(b));
const ALWAYS_HAVE = new Set(['清水', '开水', '温开水', '凉白开', '冰水']);

function rowHTML(r, sub) {
  const t = totalSec(r);
  return `<a class="res-row" href="#/r/${r.id}">
    <div class="thumb" style="${thumbStyle(r)}">${thumbText(r)}</div>
    <div class="rr-body"><div class="rr-name">${esc(r.name)} <small class="${r.source === 'ref' ? 'src-ref' : 'src-mine'}">${r.source === 'ref' ? '经典菜典' : '私房菜'}</small></div>
    <div class="rr-sub">${sub || ((t ? '⏱ ' + fmtDur(t) + ' · ' : '') + (r.tags || []).join(' · '))}</div></div></a>`;
}

export function render(root) {
  root.innerHTML = `
    <div class="page-head"><h1>冰箱与找菜</h1><div class="sub">按家里现有食材挑菜，或跨全部菜谱检索</div></div>
    <div class="seg-wide"><button data-mode="pantry">🧊 冰箱里有什么</button><button data-mode="name">🔍 全局搜菜</button></div>
    <div data-body></div>`;
  const body = root.querySelector('[data-body]');

  const drawName = () => {
    const tags = [...new Set(state.recipes.flatMap((r) => r.tags || []))];
    body.innerHTML = `
      <div class="search-box">🔍<input type="search" placeholder="菜名、食材或标签，如：鸡蛋、川菜" value="${esc(query)}" data-q></div>
      <div data-res></div>`;
    const res = body.querySelector('[data-res]');
    const input = body.querySelector('[data-q]');
    const update = () => {
      const q = query.trim();
      if (!q) {
        res.innerHTML = `<div class="section"><div class="section-title">按标签找</div><div class="chips wrapped">${tags.map((t) => `<button class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`;
        return;
      }
      const items = state.recipes.filter((r) => matchRecipe(r, q))
        .sort((a, b) => (b.name.includes(q) - a.name.includes(q)) || ((a.source === 'mine' ? 0 : 1) - (b.source === 'mine' ? 0 : 1)));
      res.innerHTML = items.length
        ? `<div class="section"><div class="section-title">找到 ${items.length} 道菜</div><div class="card">${items.map((r) => rowHTML(r)).join('')}</div></div>`
        : '<div class="empty"><div class="big">🤔</div>没有找到相关菜谱</div>';
    };
    input.addEventListener('input', () => { query = input.value; update(); });
    res.addEventListener('click', (e) => {
      const c = e.target.closest('[data-t]');
      if (c) { query = c.dataset.t; input.value = query; update(); }
    });
    update();
  };

  const drawPantry = () => {
    const have = state.pantry;
    const results = state.recipes.map((r) => {
      const need = r.ingredients.filter((i) => !isSeasoning(i.name) && !ALWAYS_HAVE.has(i.name)).map((i) => i.name);
      const hit = need.filter((n) => have.some((h) => same(h, n)));
      const miss = need.filter((n) => !have.some((h) => same(h, n)));
      return { r, need, hit, miss };
    }).filter((x) => x.hit.length > 0 && x.need.length > 0)
      .sort((a, b) => a.miss.length - b.miss.length || b.hit.length - a.hit.length);
    const can = results.filter((x) => !x.miss.length);
    const almost = results.filter((x) => x.miss.length > 0 && x.miss.length <= 2);

    body.innerHTML = `
      <div class="section">
        <div class="section-title">家里有这些 <small>调料默认都有，不用选</small></div>
        <div class="chips wrapped">
          ${have.map((n) => `<button class="chip on" data-rm="${esc(n)}">${ingEmoji(n)} ${esc(n)} ✕</button>`).join('')}
          <button class="chip dashed" data-pick>＋ 选食材</button>
          ${have.length ? '<button class="chip dashed" data-clear>清空</button>' : ''}
        </div>
      </div>
      ${!have.length ? '<div class="empty"><div class="big">🧊</div>点“＋ 选食材”，勾上冰箱里现有的东西<br>马上告诉你能做哪些菜</div>' : `
        <div class="section"><div class="section-title">现在就能做 <small>${can.length}道</small></div>
          ${can.length ? `<div class="card">${can.map((x) => rowHTML(x.r, '✅ 食材齐全')).join('')}</div>` : '<div class="muted" style="padding:0 4px">暂时没有，看看下面差一点的</div>'}
        </div>
        ${almost.length ? `<div class="section"><div class="section-title">只差一两样 <small>${almost.length}道</small></div>
          <div class="card">${almost.map((x) => rowHTML(x.r, '还缺：<b>' + x.miss.map(esc).join('、') + '</b>')).join('')}</div></div>` : ''}`}
    `;
  };

  const draw = () => {
    root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
    mode === 'name' ? drawName() : drawPantry();
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.mode) { mode = b.dataset.mode; draw(); }
    else if (b.dataset.rm) { setPantry(state.pantry.filter((n) => n !== b.dataset.rm)); drawPantry(); }
    else if (b.dataset.clear !== undefined) { setPantry([]); drawPantry(); }
    else if (b.dataset.pick !== undefined) {
      const sel = new Set(state.pantry);
      openIngredientPicker({
        title: '家里有什么？', mode: 'toggle', selected: sel, hideSeasoning: true,
        onToggle: () => setPantry([...sel]),
        onClose: drawPantry,
      });
    }
  });
  draw();
}
