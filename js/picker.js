// 食材选择器：像记账一样点选常用食材 + 填用量
import { CATEGORIES, UNITS, NO_QTY_UNITS } from './data/ingredients.js';
import { allIngredients, searchIngredients, frequentIngredients, ingInfo, ingEmoji, addCustomIngredient, isSeasoning } from './store.js';
import { esc, openSheet } from './ui.js';

const QUICK_QTY = ['半', '1', '2', '3', '4', '5', '100', '200'];
let lastCat = null;

function gridHTML(items, selected) {
  if (!items.length) return '';
  return `<div class="ig-grid">${items.map((x) => `
    <button class="ig-item ${selected.has(x.name) ? 'on' : ''}" data-ing="${esc(x.name)}">
      <span class="e">${ingEmoji(x.name)}</span><span class="nm">${esc(x.name)}</span>
    </button>`).join('')}</div>`;
}

function amountPanelHTML(item, isNew) {
  const units = UNITS.includes(item.unit) ? UNITS : [item.unit, ...UNITS];
  return `<div class="amt-panel">
    <div class="who"><span class="e">${ingEmoji(item.name)}</span>${esc(item.name)}</div>
    ${isNew ? `<div class="lab">分类</div><div class="chips wrapped">${CATEGORIES.map((c) => `<button class="chip ${item.cat === c.key ? 'on' : ''}" data-cat-new="${c.key}">${c.emoji} ${c.name}</button>`).join('')}</div>` : ''}
    <div class="lab">数量</div>
    <div class="qty-row"><input type="text" inputmode="decimal" placeholder="—" value="${esc(item.qty || '')}" data-qty ${NO_QTY_UNITS.has(item.unit) ? 'disabled' : ''}>
      <span style="font-size:18px" data-unit-show>${esc(item.unit)}</span></div>
    <div class="chips wrapped">${QUICK_QTY.map((q) => `<button class="chip" data-qq="${q}">${q}</button>`).join('')}</div>
    <div class="lab">单位</div>
    <div class="chips wrapped">${units.map((u) => `<button class="chip ${u === item.unit ? 'on' : ''}" data-unit="${esc(u)}">${esc(u)}</button>`).join('')}</div>
    <div class="btn-row" style="margin-top:12px">
      <button class="btn" data-amt-cancel>返回</button>
      <button class="btn primary" data-amt-ok>确定</button>
    </div>
  </div>`;
}

/** 在容器里挂载用量面板，item: {name, qty, unit, cat}；onOk(item) */
function mountAmountPanel(container, item, isNew, onOk, onCancel) {
  container.innerHTML = amountPanelHTML(item, isNew);
  const qty = container.querySelector('[data-qty]');
  const unitShow = container.querySelector('[data-unit-show]');
  const setUnit = (u) => {
    item.unit = u;
    unitShow.textContent = u;
    container.querySelectorAll('[data-unit]').forEach((c) => c.classList.toggle('on', c.dataset.unit === u));
    const noQty = NO_QTY_UNITS.has(u);
    qty.disabled = noQty;
    if (noQty) qty.value = '';
  };
  container.onclick = (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.unit) setUnit(t.dataset.unit);
    else if (t.dataset.qq) {
      if (NO_QTY_UNITS.has(item.unit)) {
        const def = ingInfo(item.name).unit;
        setUnit(def && !NO_QTY_UNITS.has(def) ? def : (isSeasoning(item.name) ? '勺' : '个'));
      }
      qty.value = t.dataset.qq;
    } else if (t.dataset.catNew) {
      item.cat = t.dataset.catNew;
      container.querySelectorAll('[data-cat-new]').forEach((c) => c.classList.toggle('on', c === t));
    } else if (t.hasAttribute('data-amt-ok')) {
      item.qty = NO_QTY_UNITS.has(item.unit) ? '' : qty.value.trim();
      onOk(item);
    } else if (t.hasAttribute('data-amt-cancel')) onCancel();
  };
  if (!NO_QTY_UNITS.has(item.unit) && !item.qty) setTimeout(() => qty.focus(), 50);
}

/** 修改已有食材的用量 */
export function openAmountSheet(ing, onSave) {
  const sh = openSheet({ title: '修改用量' });
  mountAmountPanel(sh.body, { ...ing }, false, (it) => { onSave(it); sh.close(); }, sh.close);
}

/**
 * 打开食材选择面板
 * mode 'amount'：点选后填用量，调用 onAdd({name, qty, unit})
 * mode 'toggle'：只勾选/取消，调用 onToggle(name, on)
 */
export function openIngredientPicker({ title = '添加食材 / 调料', selected = new Set(), mode = 'amount', onAdd, onToggle, onClose, hideSeasoning = false }) {
  const sh = openSheet({ title, right: { text: '完成', onClick: (close) => close() }, onClose });
  const freq = frequentIngredients();
  if (!lastCat) lastCat = freq.length ? 'freq' : 'season';
  let cat = hideSeasoning && ['season', 'oil', 'aromatic'].includes(lastCat) ? 'veg' : lastCat;
  if (cat === 'freq' && !freq.length) cat = hideSeasoning ? 'veg' : 'season';
  let q = '';

  const cats = [...(freq.length ? [{ key: 'freq', name: '常用', emoji: '🕘' }] : []), ...CATEGORIES]
    .filter((c) => !hideSeasoning || !['season', 'oil', 'aromatic'].includes(c.key));

  sh.body.innerHTML = `
    <div class="search-box" style="margin-top:0">🔍<input type="search" placeholder="搜索，支持拼音首字母，如 sc=生抽" data-pq></div>
    <div class="chips" data-cats>${cats.map((c) => `<button class="chip" data-cat="${c.key}">${c.emoji} ${c.name}</button>`).join('')}</div>
    <div data-area></div>`;
  const area = sh.body.querySelector('[data-area]');
  const input = sh.body.querySelector('[data-pq]');

  const drawGrid = () => {
    sh.body.querySelectorAll('[data-cat]').forEach((c) => c.classList.toggle('on', !q && c.dataset.cat === cat));
    let items;
    if (q) items = searchIngredients(q);
    else if (cat === 'freq') items = freq;
    else items = allIngredients().filter((x) => x.cat === cat);
    if (hideSeasoning) items = items.filter((x) => !isSeasoning(x.name));
    const exact = items.some((x) => x.name === q.trim());
    area.innerHTML = gridHTML(items, selected) +
      (q.trim() && !exact ? `<div class="wrap"><button class="btn block" data-new>＋ 新建食材「${esc(q.trim())}」</button></div>` : '') +
      (!items.length && !q.trim() ? '<div class="empty">这个分类还没有食材</div>' : '');
  };

  const showAmount = (name, isNew) => {
    const info = ingInfo(name);
    const item = { name, qty: '', unit: info.unit || '适量', cat: isNew ? (cat !== 'freq' ? cat : 'other') : info.cat };
    mountAmountPanel(area, item, isNew, async (it) => {
      if (isNew) await addCustomIngredient({ name: it.name, cat: it.cat, unit: it.unit });
      onAdd({ name: it.name, qty: it.qty, unit: it.unit });
      selected.add(it.name);
      q = ''; input.value = '';
      area.onclick = null;
      drawGrid();
    }, () => { area.onclick = null; drawGrid(); });
    sh.body.scrollTop = 0;
  };

  sh.body.addEventListener('click', async (e) => {
    const c = e.target.closest('[data-cat]');
    if (c) { cat = c.dataset.cat; lastCat = cat; q = ''; input.value = ''; area.onclick = null; drawGrid(); return; }
    const it = e.target.closest('[data-ing]');
    if (it) {
      const name = it.dataset.ing;
      if (mode === 'toggle') {
        const on = !selected.has(name);
        on ? selected.add(name) : selected.delete(name);
        it.classList.toggle('on', on);
        onToggle(name, on);
      } else showAmount(name, false);
      return;
    }
    if (e.target.closest('[data-new]')) {
      const name = q.trim();
      if (mode === 'toggle') {
        await addCustomIngredient({ name, cat: 'other', unit: '适量' });
        selected.add(name); onToggle(name, true); q = ''; input.value = ''; drawGrid();
      } else showAmount(name, true);
    }
  });
  input.addEventListener('input', () => { q = input.value; area.onclick = null; drawGrid(); });
  drawGrid();
  return sh;
}
