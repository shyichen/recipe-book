import { init, ensureSeeds } from './store.js';
import { initSync, connectSync } from './sync.js';
import { toast } from './ui.js';
import * as listView from './views/list.js';

// 次级页面按需动态加载，保证首屏「私房菜谱」极速秒开
const routes = [
  { re: /^#\/(mine|ref)$/, load: () => Promise.resolve(listView), tab: (m) => m[1], needSeeds: (m) => m[1] === 'ref' },
  { re: /^#\/r\/([\w-]+)$/, load: () => import('./views/detail.js'), needSeeds: () => true },
  { re: /^#\/edit\/([\w-]+)$/, load: () => import('./views/edit.js'), hideTabs: true, needSeeds: (m) => m[1] !== 'new' },
  { re: /^#\/cook\/([\w-]+)$/, load: () => import('./views/cook.js'), hideTabs: true, needSeeds: () => true },
  { re: /^#\/search$/, load: () => import('./views/search.js'), tab: () => 'search', needSeeds: () => true },
  { re: /^#\/more$/, load: () => import('./views/more.js'), tab: () => 'more', needSeeds: () => true },
];

const app = document.getElementById('app');
const scrollMem = {};
let cleanup = null;
let currentHash = null;
let lastTab = 'mine';
let navSeq = 0;
window.__navCount = 0;

async function route({ preserveScroll = false } = {}) {
  const hash = location.hash || '#/mine';
  let match = null, r = null;
  for (const x of routes) { match = hash.match(x.re); if (match) { r = x; break; } }
  if (!r) { location.replace('#/mine'); return; }

  const mySeq = ++navSeq;
  const prevY = window.scrollY;
  if (currentHash && !preserveScroll) scrollMem[currentHash] = prevY;

  if (r.tab) lastTab = r.tab(match);
  document.querySelectorAll('#tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === lastTab));
  document.body.classList.toggle('no-tabbar', !!r.hideTabs);

  try {
    const [view] = await Promise.all([
      r.load(),
      r.needSeeds && r.needSeeds(match) ? ensureSeeds() : Promise.resolve(),
    ]);
    if (mySeq !== navSeq) return; // 已被更新的导航取代

    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    currentHash = hash;
    if (!preserveScroll) window.__navCount++;

    const root = document.createElement('div');
    app.replaceChildren(root);
    cleanup = view.render(root, match.slice(1)) || null;
    window.scrollTo(0, preserveScroll ? prevY : (scrollMem[hash] || 0));
  } catch (e) {
    console.error(e);
    if (mySeq === navSeq) {
      app.innerHTML = `<div class="empty"><div class="big">😵</div>页面加载出错：${String(e.message || e)}</div>`;
    }
  }
}

function refreshOnRemoteSync() {
  const h = location.hash || '#/mine';
  if (h.startsWith('#/edit/') || h.startsWith('#/cook/')) return;
  if (document.querySelector('#sheet-root .sheet')) return;
  route({ preserveScroll: true });
}

document.getElementById('tabbar').addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
});

window.addEventListener('hashchange', () => route());

init().then(async () => {
  const initialHash = location.hash || '';
  const isPairLink = /^#(p|pair)=/.test(initialHash);
  if (isPairLink) {
    history.replaceState(null, '', '#/more');
  } else if (!initialHash || initialHash === '#' || initialHash === '#/') {
    history.replaceState(null, '', '#/mine');
  }

  // 先立即渲染首屏，再后台预热菜典与云同步
  await route();
  setTimeout(() => { ensureSeeds().catch(() => {}); }, 40);

  await initSync(refreshOnRemoteSync);
  if (isPairLink) {
    toast('正在连接两人云同步…');
    try {
      await connectSync(initialHash);
      toast('🎉 云同步配对成功！');
      route({ preserveScroll: true });
    } catch (err) {
      toast('配对失败：' + (err.message || err));
    }
  }
}).catch((e) => {
  console.error(e);
  app.innerHTML = `<div class="empty"><div class="big">😵</div>无法打开本地数据库：${e.message || e}<br>如果开启了无痕浏览，请关闭后重试。</div>`;
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
