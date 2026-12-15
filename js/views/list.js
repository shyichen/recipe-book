import { listRecipes, matchRecipe, totalSec, state } from '../store.js';
import { syncStatus, onSyncStatus, syncNow } from '../sync.js';
import { esc, fmtDur, thumbStyle, thumbText, toast, go } from '../ui.js';

const filters = { ref: { q: '', tag: '' }, mine: { q: '', tag: '' } };
const PAGE_SIZE = 40;

function syncPillHTML() {
  if (!syncStatus.enabled) return `<button class="sync-pill" data-gopair>☁️ 开启同步</button>`;
  if (syncStatus.busy) return `<button class="sync-pill" data-syncnow>🔄 同步中…</button>`;
  if (syncStatus.error) return `<button class="sync-pill err" data-syncnow>⚠️ 点此重试</button>`;
  return `<button class="sync-pill ok" data-syncnow>☁️ 已云同步</button>`;
}

function cardHTML(r, lastCooked) {
  const t = totalSec(r);
  const cooked = lastCooked[r.id];
  return `<a class="card rcard" href="#/r/${r.id}">
    <div class="thumb" style="${thumbStyle(r)}">${thumbText(r)}${t ? `<span class="t-time">⏱ ${fmtDur(t)}</span>` : ''}</div>
    <div class="rc-body">
      <div class="rc-name">${esc(r.name)}</div>
      <div class="rc-meta">${cooked ? '✅ 做过 · ' : ''}${r.ingredients.length}种用料 · ${r.steps.length}步</div>
    </div></a>`;
}

export function render(root, [source]) {
  const isMine = source === 'mine';
  const f = filters[source];
  const all = listRecipes(source);
  const tagCount = {};
  all.forEach((r) => (r.tags || []).forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
  const tags = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a]);
  if (f.tag && !tags.includes(f.tag)) f.tag = '';

  const lastCooked = {};
  state.logs.forEach((l) => { lastCooked[l.recipeId] = Math.max(lastCooked[l.recipeId] || 0, l.date); });

  const title = isMine ? '私房菜谱' : '经典菜典';
  const sub = isMine
    ? (all.length ? `已收录 ${all.length} 道张关刘自家配方与标准流程` : '记录属于你们两人的独家口味、下料顺序与火候时长')
    : `精选 ${all.length} 道八大菜系与家常标准配方，可一键收入私房改编`;

  root.innerHTML = `
    <div class="page-head">
      <div class="page-head-row">
        <h1>${title}</h1>
        <span data-syncslot>${syncPillHTML()}</span>
      </div>
      <div class="sub">${sub}</div>
    </div>
    ${(!isMine || all.length) ? `
      <div class="search-box">🔍<input type="search" placeholder="${isMine ? '搜自家菜名 / 食材 / 标签' : '在 150 道菜典中搜菜名 / 食材 / 菜系'}" value="${esc(f.q)}" data-q><button class="x" data-clear style="${f.q ? '' : 'display:none'}">✕</button></div>
      ${tags.length ? `<div class="chips">
        <button class="chip ${!f.tag ? 'on' : ''}" data-tag="">全部 (${all.length})</button>
        ${tags.map((t) => `<button class="chip ${f.tag === t ? 'on' : ''}" data-tag="${esc(t)}">${esc(t)} <small style="opacity:.7">${tagCount[t]}</small></button>`).join('')}
      </div>` : ''}
    ` : ''}
    <div data-grid></div>
    ${isMine && all.length ? '<a class="fab" href="#/edit/new" title="记录新私房菜">＋</a>' : ''}
  `;

  const grid = root.querySelector('[data-grid]');
  let shownLimit = PAGE_SIZE;
  let io = null;

  const disconnectIO = () => { if (io) { io.disconnect(); io = null; } };

  const draw = () => {
    disconnectIO();
    if (!all.length && isMine) {
      grid.innerHTML = `
        <div class="card welcome-card">
          <img class="w-ico" src="icons/icon-180.png?v=2" alt="">
          <h2>开启张关刘的私房菜谱本</h2>
          <p>把每次做顺手的下锅先后顺序、油盐勺数和火候时长记下来，下次谁掌勺都能稳定复刻好味道。</p>
          <div class="welcome-actions">
            <a class="btn primary big block" href="#/edit/new">✍️ 记录第一道私房菜</a>
            <a class="btn block" href="#/ref">📚 去「经典菜典」挑一道导入改编</a>
          </div>
        </div>`;
      return;
    }

    const items = all.filter((r) => (!f.tag || (r.tags || []).includes(f.tag)) && matchRecipe(r, f.q));
    if (!items.length) {
      grid.innerHTML = `<div class="empty"><div class="big">🤔</div>没有找到匹配的菜谱</div>`;
      return;
    }

    const slice = items.slice(0, shownLimit);
    const remain = items.length - slice.length;
    grid.innerHTML = `<div class="rgrid">${slice.map((r) => cardHTML(r, lastCooked)).join('')}</div>` +
      (remain > 0 ? `<div class="wrap" style="padding-bottom:12px" data-more-wrap><button class="btn block" data-more>显示更多菜谱（还有 ${remain} 道）</button></div>` : '');

    const moreWrap = grid.querySelector('[data-more-wrap]');
    if (moreWrap && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          shownLimit += PAGE_SIZE;
          draw();
        }
      }, { rootMargin: '240px' });
      io.observe(moreWrap);
    }
  };
  draw();

  const input = root.querySelector('[data-q]');
  const clearBtn = root.querySelector('[data-clear]');
  if (input) {
    input.addEventListener('input', () => { f.q = input.value; shownLimit = PAGE_SIZE; clearBtn.style.display = f.q ? '' : 'none'; draw(); });
    clearBtn.addEventListener('click', () => { f.q = ''; shownLimit = PAGE_SIZE; input.value = ''; clearBtn.style.display = 'none'; draw(); });
  }

  root.addEventListener('click', async (e) => {
    if (e.target.closest('[data-gopair]')) { go('#/more'); return; }
    if (e.target.closest('[data-syncnow]')) {
      const ok = await syncNow({ forceFull: true });
      if (ok) toast('已与云端同步');
      else if (syncStatus.error) toast(syncStatus.error);
      return;
    }
    if (e.target.closest('[data-more]')) {
      shownLimit += PAGE_SIZE;
      draw();
      return;
    }
    const chip = e.target.closest('[data-tag]');
    if (!chip) return;
    f.tag = chip.dataset.tag;
    shownLimit = PAGE_SIZE;
    root.querySelectorAll('[data-tag]').forEach((c) => c.classList.toggle('on', c.dataset.tag === f.tag));
    draw();
  });

  const syncSlot = root.querySelector('[data-syncslot]');
  const unsub = onSyncStatus(() => {
    if (syncSlot) syncSlot.innerHTML = syncPillHTML();
  });
  return () => { disconnectIO(); unsub(); };
}
