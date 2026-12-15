import { init } from './store.js';
import { initSync, connectSync } from './sync.js';
import { toast } from './ui.js';
import * as listView from './views/list.js';
import * as detailView from './views/detail.js';
import * as editView from './views/edit.js';
import * as cookView from './views/cook.js';
import * as searchView from './views/search.js';
import * as moreView from './views/more.js';

const routes = [
  { re: /^#\/(ref|mine)$/, view: listView, tab: (m) => m[1] },
  { re: /^#\/r\/([\w-]+)$/, view: detailView },
  { re: /^#\/edit\/([\w-]+)$/, view: editView, hideTabs: true },
  { re: /^#\/cook\/([\w-]+)$/, view: cookView, hideTabs: true },
  { re: /^#\/search$/, view: searchView, tab: () => 'search' },
  { re: /^#\/more$/, view: moreView, tab: () => 'more' },
];

const app = document.getElementById('app');
const scrollMem = {};
let cleanup = null;
let currentHash = null;
let lastTab = 'ref';
window.__navCount = 0;

function route({ preserveScroll = false } = {}) {
  const hash = location.hash || '#/ref';
  let match = null, r = null;
  for (const x of routes) { match = hash.match(x.re); if (match) { r = x; break; } }
  if (!r) { location.replace('#/ref'); return; }

  const prevY = window.scrollY;
  if (currentHash && !preserveScroll) scrollMem[currentHash] = prevY;
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  currentHash = hash;
  if (!preserveScroll) window.__navCount++;

  if (r.tab) lastTab = r.tab(match);
  document.querySelectorAll('#tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === lastTab));
  document.body.classList.toggle('no-tabbar', !!r.hideTabs);

  const root = document.createElement('div');
  app.replaceChildren(root);
  try {
    cleanup = r.view.render(root, match.slice(1)) || null;
  } catch (e) {
    console.error(e);
    root.innerHTML = `<div class="empty"><div class="big">😵</div>页面出错了：${String(e.message || e)}</div>`;
  }
  window.scrollTo(0, preserveScroll ? prevY : (scrollMem[hash] || 0));
}

// 远端同步拉取到新数据后自动静默刷新界面（不打断正在编辑、做菜计时或打开的弹窗）
function refreshOnRemoteSync() {
  const h = location.hash || '#/ref';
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
  // 检查是否通过扫码配对链接 #p=<gistId>.<token> 打开
  const initialHash = location.hash || '';
  const isPairLink = /^#(p|pair)=/.test(initialHash);
  if (isPairLink) {
    history.replaceState(null, '', '#/more');
  }
  route();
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
