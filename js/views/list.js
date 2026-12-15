import { listRecipes, matchRecipe, totalSec, state } from '../store.js';
import { syncStatus, onSyncStatus, syncNow } from '../sync.js';
import { esc, fmtDur, thumbStyle, thumbText, toast, go } from '../ui.js';

// 每个列表记住自己的筛选条件
const filters = { ref: { q: '', tag: '' }, mine: { q: '', tag: '' } };

function syncPillHTML() {
  if (!syncStatus.enabled) return `<button class="sync-pill" data-gopair>☁️ 开启同步</button>`;
  if (syncStatus.busy) return `<button class="sync-pill" data-syncnow>🔄 同步中…</button>`;
  if (syncStatus.error) return `<button class="sync-pill err" data-syncnow>⚠️ 点此重试</button>`;
  return `<button class="sync-pill ok" data-syncnow>☁️ 已云同步</button>`;
}

export function render(root, [source]) {
  const f = filters[source];
  const all = listRecipes(source);
  const tagCount = {};
  all.forEach((r) => (r.tags || []).forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
  const tags = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a]);
  if (f.tag && !tags.includes(f.tag)) f.tag = '';

  const lastCooked = {};
  state.logs.forEach((l) => { lastCooked[l.recipeId] = Math.max(lastCooked[l.recipeId] || 0, l.date); });

  root.innerHTML = `
    <div class="page-head">
      <div class="page-head-row">
        <h1>${source === 'ref' ? '参考菜谱' : '我的菜谱'}</h1>
        <span data-syncslot>${syncPillHTML()}</span>
      </div>
      <div class="sub">${source === 'ref' ? '经典家常做法，可以复制到“我的”再改成自己的口味' : '自己记录、调整过的菜谱'}</div>
    </div>
    <div class="search-box">🔍<input type="search" placeholder="菜名 / 食材 / 标签" value="${esc(f.q)}" data-q><button class="x" data-clear style="${f.q ? '' : 'display:none'}">✕</button></div>
    ${tags.length ? `<div class="chips">
      <button class="chip ${!f.tag ? 'on' : ''}" data-tag="">全部</button>
      ${tags.map((t) => `<button class="chip ${f.tag === t ? 'on' : ''}" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}
    </div>` : ''}
    <div data-grid></div>
    ${source === 'mine' ? '<a class="fab" href="#/edit/new">＋</a>' : ''}
  `;

  const grid = root.querySelector('[data-grid]');
  const draw = () => {
    const items = all.filter((r) => (!f.tag || (r.tags || []).includes(f.tag)) && matchRecipe(r, f.q));
    if (!all.length && source === 'mine') {
      grid.innerHTML = `<div class="empty"><div class="big">📝</div>还没有自己的菜谱<br>点右下角 <b>＋</b> 新建<br>或者在“参考”里打开一道菜，点“复制到我的”</div>`;
      return;
    }
    if (!items.length) { grid.innerHTML = `<div class="empty"><div class="big">🤔</div>没有找到匹配的菜谱</div>`; return; }
    grid.innerHTML = `<div class="rgrid">${items.map((r) => {
      const t = totalSec(r);
      const cooked = lastCooked[r.id];
      return `<a class="card rcard" href="#/r/${r.id}">
        <div class="thumb" style="${thumbStyle(r)}">${thumbText(r)}${t ? `<span class="t-time">⏱ ${fmtDur(t)}</span>` : ''}</div>
        <div class="rc-body">
          <div class="rc-name">${esc(r.name)}</div>
          <div class="rc-meta">${cooked ? '✅ 做过 · ' : ''}${r.ingredients.length}种食材 · ${r.steps.length}步</div>
        </div></a>`;
    }).join('')}</div>`;
  };
  draw();

  const input = root.querySelector('[data-q]');
  const clearBtn = root.querySelector('[data-clear]');
  input.addEventListener('input', () => { f.q = input.value; clearBtn.style.display = f.q ? '' : 'none'; draw(); });
  clearBtn.addEventListener('click', () => { f.q = ''; input.value = ''; clearBtn.style.display = 'none'; draw(); });
  root.addEventListener('click', async (e) => {
    if (e.target.closest('[data-gopair]')) { go('#/more'); return; }
    if (e.target.closest('[data-syncnow]')) {
      const ok = await syncNow({ forceFull: true });
      if (ok) toast('已与云端同步');
      else if (syncStatus.error) toast(syncStatus.error);
      return;
    }
    const chip = e.target.closest('[data-tag]');
    if (!chip) return;
    f.tag = chip.dataset.tag;
    root.querySelectorAll('[data-tag]').forEach((c) => c.classList.toggle('on', c.dataset.tag === f.tag));
    draw();
  });

  const syncSlot = root.querySelector('[data-syncslot]');
  return onSyncStatus(() => {
    if (syncSlot) syncSlot.innerHTML = syncPillHTML();
  });
}
