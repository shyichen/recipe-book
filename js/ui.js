// 通用界面工具
import { dishSvgUrl } from './data/illustrations.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function fmtDur(sec) {
  sec = Math.round(Number(sec) || 0);
  if (!sec) return '';
  if (sec < 60) return sec + '秒';
  const m = Math.round(sec / 60);
  if (m < 60) return m + '分钟';
  const h = Math.floor(m / 60), mm = m % 60;
  return h + '小时' + (mm ? mm + '分' : '');
}

export function fmtClock(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

export function fmtDate(ts) {
  const d = new Date(ts);
  const now = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const md = `${d.getMonth() + 1}月${d.getDate()}日`;
  const hm = `${p(d.getHours())}:${p(d.getMinutes())}`;
  if (d.toDateString() === now.toDateString()) return `今天 ${hm}`;
  return (d.getFullYear() === now.getFullYear() ? md : `${d.getFullYear()}年${md}`) + ' ' + hm;
}

export const stars = (n) => '★'.repeat(n || 0) + '☆'.repeat(5 - (n || 0));

/** 没有实拍照片时，优先使用专属菜品矢量示意图 */
export function thumbStyle(r) {
  if (r.photo) return `background-image:url('${r.photo}')`;
  const illus = dishSvgUrl(r);
  if (illus) return `background-image:url('${illus}')`;
  let h = 0;
  for (const c of (r.name || '?')) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `background-image:linear-gradient(135deg,hsl(${h},62%,66%),hsl(${(h + 30) % 360},58%,54%))`;
}
export const thumbText = (r) => (r.photo || dishSvgUrl(r) ? '' : esc((r.name || '?').slice(0, 1)));

let toastTimer;
export function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

/**
 * 底部弹出面板。返回 { el, body, close }
 * opts: { title, left: {text, onClick}, right: {text, onClick} , onClose }
 */
export function openSheet({ title = '', right = null, onClose = null } = {}) {
  const root = document.getElementById('sheet-root');
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  const el = document.createElement('div');
  el.className = 'sheet';
  el.innerHTML = `<div class="grab"></div>
    <div class="sh-head"><button class="tb-btn" data-x style="color:var(--ink2)">关闭</button><h2>${esc(title)}</h2>
    <button class="tb-btn strong" data-r style="${right ? '' : 'visibility:hidden'}">${esc(right ? right.text : '完成')}</button></div>
    <div class="sh-body"></div>`;
  root.append(bg, el);
  requestAnimationFrame(() => { bg.classList.add('show'); el.classList.add('show'); });
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    bg.classList.remove('show'); el.classList.remove('show');
    setTimeout(() => { bg.remove(); el.remove(); }, 260);
    onClose && onClose();
  };
  bg.onclick = close;
  el.querySelector('[data-x]').onclick = close;
  if (right) el.querySelector('[data-r]').onclick = () => right.onClick(close);
  return { el, body: el.querySelector('.sh-body'), close };
}

/** 压缩图片为 JPEG dataURL，自动控制体积在约 220KB 以内便于云同步 */
export function compressImage(file, maxSize = 960, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      let out = c.toDataURL('image/jpeg', quality);
      if (out.length > 320000) out = c.toDataURL('image/jpeg', 0.55);
      resolve(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('图片读取失败')); };
    img.src = url;
  });
}

export const go = (hash) => { location.hash = hash; };
export const back = (fallback) => {
  if (history.length > 1 && window.__navCount > 1) history.back();
  else location.replace(fallback || '#/mine');
};
