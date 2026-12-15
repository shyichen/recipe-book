import { getRecipe, copyToMine, deleteRecipe, totalSec, amountText, ingEmoji, isSeasoning, logsFor, deleteLog } from '../store.js';
import { esc, fmtDur, fmtDate, thumbStyle, thumbText, toast, go, back, stars } from '../ui.js';

export function render(root, [id]) {
  const r = getRecipe(id);
  if (!r) { root.innerHTML = `<div class="topbar"><button class="tb-btn icon" data-back>‹</button><h1></h1><span class="tb-btn"></span></div><div class="empty"><div class="big">🍽️</div>这道菜不存在或已被删除</div>`; root.querySelector('[data-back]').onclick = () => back('#/mine'); return; }

  const main = r.ingredients.filter((i) => !isSeasoning(i.name));
  const season = r.ingredients.filter((i) => isSeasoning(i.name));
  const logs = logsFor(r.id);
  const lastNote = logs.find((l) => l.note);
  const t = totalSec(r);
  const ingRows = (list) => list.map((i) => `<div class="ing-row"><span class="e">${ingEmoji(i.name)}</span><span class="n">${esc(i.name)}</span><span class="q">${esc(amountText(i))}</span></div>`).join('');

  root.innerHTML = `
    <div class="topbar">
      <button class="tb-btn icon" data-back>‹</button>
      <h1>${esc(r.name)}</h1>
      <a class="tb-btn" href="#/edit/${r.id}">编辑</a>
    </div>
    <div class="hero"><div class="thumb" style="${thumbStyle(r)}">${thumbText(r)}</div></div>
    <div class="d-title">${esc(r.name)}</div>
    ${r.desc ? `<div class="d-desc">${esc(r.desc)}</div>` : ''}
    <div class="d-meta">
      <span class="badge">${r.source === 'ref' ? '📚 经典菜典' : '🍳 私房配方'}</span>
      ${r.servings ? `<span class="badge">🍽 ${r.servings}人份</span>` : ''}
      ${t ? `<span class="badge time">⏱ 约${fmtDur(t)}</span>` : ''}
      <span class="badge">${r.steps.length}步</span>
      ${(r.tags || []).map((x) => `<span class="tag">${esc(x)}</span>`).join('')}
    </div>
    ${lastNote ? `<div class="note-box">📌 上次备注（${fmtDate(lastNote.date)}）：${esc(lastNote.note)}</div>` : ''}
    <div class="section"><button class="btn primary big block" data-cook>▶ 开始做菜</button></div>

    ${main.length ? `<div class="section"><div class="section-title">食材 <small>${main.length}样</small></div><div class="card ing-list">${ingRows(main)}</div></div>` : ''}
    ${season.length ? `<div class="section"><div class="section-title">调料 <small>${season.length}样</small></div><div class="card ing-list">${ingRows(season)}</div></div>` : ''}

    <div class="section"><div class="section-title">步骤 <small>${t ? '合计约' + fmtDur(t) : ''}</small></div>
      <div class="card">${r.steps.map((s, i) => `
        <div class="step"><div class="num">${i + 1}</div><div class="txt">${esc(s.text)}
          ${s.sec || s.fire ? `<div class="bd">${s.sec ? `<span class="badge time">⏱ ${fmtDur(s.sec)}</span>` : ''}${s.fire ? `<span class="badge fire">🔥 ${esc(s.fire)}</span>` : ''}</div>` : ''}
        </div></div>`).join('') || '<div class="empty">还没有步骤</div>'}
      </div>
    </div>

    ${logs.length ? `<div class="section"><div class="section-title">做菜记录 <small>共${logs.length}次</small></div>
      <div class="card">${logs.slice(0, 10).map((l) => `<div class="log-row">
        <div style="display:flex;justify-content:space-between"><span class="muted">${fmtDate(l.date)}</span><span><span class="stars">${l.rating ? stars(l.rating) : ''}</span> <button class="muted" data-dellog="${l.id}">✕</button></span></div>
        ${l.note ? `<div>${esc(l.note)}</div>` : ''}</div>`).join('')}</div></div>` : ''}

    <div class="d-actions">
      ${r.source === 'ref' ? '<button class="btn block" data-copy>🍳 收入「私房菜谱」并按自家口味微调</button>' : ''}
      <button class="btn danger block" data-del>删除这道菜</button>
    </div>
  `;

  root.querySelector('[data-back]').onclick = () => back(r.source === 'ref' ? '#/ref' : '#/mine');
  root.querySelector('[data-cook]').onclick = () => go('#/cook/' + r.id);
  root.querySelector('[data-copy]')?.addEventListener('click', async () => {
    const c = await copyToMine(r.id);
    toast('已收入「私房菜谱」，可按自家口味修改');
    go('#/edit/' + c.id);
  });
  root.querySelector('[data-del]').onclick = async () => {
    if (!confirm(`确定删除「${r.name}」吗？${r.source === 'ref' ? '\n（内置菜典条目以后可以在“厨房档案”里一键恢复）' : ''}`)) return;
    await deleteRecipe(r.id);
    toast('已删除');
    location.replace(r.source === 'ref' ? '#/ref' : '#/mine');
  };
  root.onclick = async (e) => {
    const b = e.target.closest('[data-dellog]');
    if (!b || !confirm('删除这条做菜记录？')) return;
    await deleteLog(b.dataset.dellog);
    render(root, [id]);
  };
}
