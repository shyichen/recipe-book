import { getRecipe, saveRecipe, ingEmoji, amountText, totalSec } from '../store.js';
import { esc, toast, back, compressImage, fmtDur } from '../ui.js';
import { openIngredientPicker, openAmountSheet } from '../picker.js';

const COMMON_TAGS = ['家常', '快手菜', '下饭', '素菜', '汤', '凉菜', '主食', '早餐', '川菜', '粤菜', '湘菜', '鲁菜', '东北菜', '海鲜', '蒸菜', '炖菜', '甜品', '宴客', '新手友好'];
const FIRES = ['', '大火', '中火', '小火'];

export function render(root, [id]) {
  const isNew = id === 'new';
  const orig = isNew ? null : getRecipe(id);
  if (!isNew && !orig) { root.innerHTML = '<div class="empty">菜谱不存在</div>'; return; }
  const d = isNew
    ? { name: '', tags: [], servings: 2, desc: '', photo: null, ingredients: [], steps: [{ text: '', sec: 0, fire: '' }], source: 'mine' }
    : JSON.parse(JSON.stringify(orig));
  let dirty = false;

  const draw = () => {
    const y = window.scrollY;
    const tags = [...new Set([...COMMON_TAGS, ...d.tags])];
    const t = totalSec(d);
    root.innerHTML = `
      <div class="topbar">
        <button class="tb-btn" data-cancel style="color:var(--ink2)">取消</button>
        <h1>${isNew ? '新建菜谱' : '编辑菜谱'}</h1>
        <button class="tb-btn strong" data-save>保存</button>
      </div>

      <div class="photo-pick" style="${d.photo ? `background-image:url(${d.photo})` : ''}">
        ${d.photo ? '<button class="ph-del" data-delphoto>删除照片</button>' : '<span>📷 添加成品照片（可选）</span>'}
        <input type="file" accept="image/*" data-photo style="cursor:pointer;z-index:1">
      </div>

      <div class="section"><div class="card form-card">
        <div class="field"><label>菜名</label><input type="text" data-f="name" value="${esc(d.name)}" placeholder="比如：番茄炒蛋"></div>
        <div class="field"><label>简介 / 小贴士（可选）</label><textarea data-f="desc" rows="2" placeholder="口味特点、关键技巧…">${esc(d.desc || '')}</textarea></div>
        <div class="field"><div class="row"><span style="flex:1">份量</span>
          <span class="stepper"><button data-serv="-1">−</button><span>${d.servings || 1}人份</span><button data-serv="1">＋</button></span></div></div>
      </div></div>

      <div class="section"><div class="section-title">标签</div>
        <div class="chips wrapped">
          ${tags.map((x) => `<button class="chip ${d.tags.includes(x) ? 'on' : ''}" data-tagt="${esc(x)}">${esc(x)}</button>`).join('')}
          <button class="chip dashed" data-tagnew>＋ 自定义</button>
        </div>
      </div>

      <div class="section"><div class="section-title">食材和调料 <small>按下锅顺序添加更清楚</small></div>
        <div class="card form-card">
          ${d.ingredients.map((i, k) => `<div class="ed-ing">
            <span class="e">${ingEmoji(i.name)}</span><span class="n">${esc(i.name)}</span>
            <button class="amt" data-amt="${k}">${esc(amountText(i)) || '填用量'}</button>
            <button class="del" data-deling="${k}">✕</button></div>`).join('')}
          <button class="add-line" data-adding>＋ 添加食材 / 调料</button>
        </div>
      </div>

      <div class="section"><div class="section-title">步骤 <small data-total-sec>${t ? '合计约' + fmtDur(t) : '每步可设时长，做菜时自动倒计时'}</small></div>
        <div class="card form-card">
          ${d.steps.map((s, k) => `<div class="ed-step">
            <div class="hd"><span class="num">${k + 1}</span><span class="sp"></span>
              <button class="mv" data-up="${k}" ${k === 0 ? 'disabled' : ''}>↑</button>
              <button class="mv" data-down="${k}" ${k === d.steps.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="del" data-delstep="${k}">✕</button></div>
            <textarea data-stext="${k}" placeholder="这一步做什么？比如：热锅倒油，下蒜末炒香">${esc(s.text)}</textarea>
            ${d.ingredients.length ? `<div class="ins-chips">${d.ingredients.map((i) => `<button data-ins="${k}" data-name="${esc(i.name)}">＋${esc(i.name)}</button>`).join('')}</div>` : ''}
            <div class="opts">⏱
              <input type="number" inputmode="numeric" min="0" data-min="${k}" value="${Math.floor((s.sec || 0) / 60) || ''}" placeholder="0">分
              <input type="number" inputmode="numeric" min="0" max="59" data-sec="${k}" value="${(s.sec || 0) % 60 || ''}" placeholder="0">秒
              <span class="seg">${FIRES.map((f) => `<button class="${(s.fire || '') === f ? 'on' : ''}" data-fire="${k}" data-fv="${f}">${f || '不限'}</button>`).join('')}</span>
            </div></div>`).join('')}
          <button class="add-line" data-addstep>＋ 添加步骤</button>
        </div>
      </div>

      <div class="section"><button class="btn primary big block" data-save>保存</button></div>
    `;
    window.scrollTo(0, y);
  };
  draw();

  const changed = () => { dirty = true; };

  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.f) { d[el.dataset.f] = el.value; changed(); }
    else if (el.dataset.stext !== undefined) { d.steps[+el.dataset.stext].text = el.value; changed(); }
    else if (el.dataset.min !== undefined || el.dataset.sec !== undefined) {
      const k = +(el.dataset.min ?? el.dataset.sec);
      const m = Math.max(0, parseInt(root.querySelector(`[data-min="${k}"]`).value, 10) || 0);
      const s = Math.max(0, parseInt(root.querySelector(`[data-sec="${k}"]`).value, 10) || 0);
      d.steps[k].sec = m * 60 + s;
      const tot = totalSec(d);
      const totEl = root.querySelector('[data-total-sec]');
      if (totEl) totEl.textContent = tot ? '合计约' + fmtDur(tot) : '每步可设时长，做菜时自动倒计时';
      changed();
    }
  });

  root.addEventListener('change', async (e) => {
    if (e.target.dataset.photo === undefined) return;
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      d.photo = await compressImage(file);
      changed(); draw();
    } catch (err) { toast(err.message); }
  });

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const ds = b.dataset;
    if (ds.cancel !== undefined) {
      if (dirty && !confirm('还没保存，确定放弃修改吗？')) return;
      back(isNew ? '#/mine' : '#/r/' + id);
    } else if (ds.save !== undefined) {
      await save();
    } else if (ds.delphoto !== undefined) {
      e.preventDefault(); d.photo = null; changed(); draw();
    } else if (ds.serv) {
      d.servings = Math.max(1, Math.min(20, (d.servings || 1) + +ds.serv)); changed(); draw();
    } else if (ds.tagt) {
      const x = ds.tagt;
      d.tags = d.tags.includes(x) ? d.tags.filter((t) => t !== x) : [...d.tags, x]; changed(); draw();
    } else if (ds.tagnew !== undefined) {
      const x = (prompt('输入新标签，比如：减脂、宝宝餐') || '').trim();
      if (x && !d.tags.includes(x)) { d.tags.push(x); changed(); draw(); }
    } else if (ds.adding !== undefined) {
      openIngredientPicker({
        selected: new Set(d.ingredients.map((i) => i.name)),
        onAdd: (it) => {
          const ex = d.ingredients.find((i) => i.name === it.name);
          if (ex) Object.assign(ex, it); else d.ingredients.push(it);
          changed(); draw();
          toast(`已添加 ${it.name}`);
        },
      });
    } else if (ds.amt !== undefined) {
      const k = +ds.amt;
      openAmountSheet(d.ingredients[k], (it) => { d.ingredients[k] = { name: it.name, qty: it.qty, unit: it.unit }; changed(); draw(); });
    } else if (ds.deling !== undefined) {
      d.ingredients.splice(+ds.deling, 1); changed(); draw();
    } else if (ds.addstep !== undefined) {
      d.steps.push({ text: '', sec: 0, fire: '' }); changed(); draw();
      const tas = root.querySelectorAll('[data-stext]');
      tas[tas.length - 1]?.focus();
    } else if (ds.delstep !== undefined) {
      const k = +ds.delstep;
      if (d.steps[k].text && !confirm('删除这一步？')) return;
      d.steps.splice(k, 1); changed(); draw();
    } else if (ds.up !== undefined || ds.down !== undefined) {
      const k = +(ds.up ?? ds.down), j = ds.up !== undefined ? k - 1 : k + 1;
      if (j < 0 || j >= d.steps.length) return;
      [d.steps[k], d.steps[j]] = [d.steps[j], d.steps[k]]; changed(); draw();
    } else if (ds.fire !== undefined) {
      d.steps[+ds.fire].fire = ds.fv; changed();
      b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    } else if (ds.ins !== undefined) {
      const k = +ds.ins;
      const ta = root.querySelector(`[data-stext="${k}"]`);
      const pos = ta.selectionStart ?? ta.value.length;
      const end = ta.selectionEnd ?? pos;
      ta.value = ta.value.slice(0, pos) + ds.name + ta.value.slice(end);
      d.steps[k].text = ta.value; changed();
      const np = pos + ds.name.length;
      ta.focus();
      ta.setSelectionRange(np, np);
    }
  });

  async function save() {
    d.name = (d.name || '').trim();
    if (!d.name) { toast('请先填写菜名'); root.querySelector('[data-f="name"]').focus(); return; }
    d.steps = d.steps.map((s) => ({ ...s, text: (s.text || '').trim() })).filter((s) => s.text || s.sec);
    d.desc = (d.desc || '').trim();
    const rec = await saveRecipe(d);
    dirty = false;
    toast('已保存');
    location.replace('#/r/' + rec.id);
  }
}
