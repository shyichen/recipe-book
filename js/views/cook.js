import { getRecipe, ingredientsInStep, amountText, ingEmoji, isSeasoning, addLog } from '../store.js';
import { esc, fmtClock, fmtDur, toast, back } from '../ui.js';

// ---------- 声音 ----------
let audioCtx = null;
function unlockAudio() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iOS 17+: 静音模式下也能响
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { /* ignore */ }
}
function beep() {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime;
  for (let i = 0; i < 3; i++) {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'square';
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, t0 + i * 0.3);
    g.gain.exponentialRampToValueAtTime(0.35, t0 + i * 0.3 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.3 + 0.22);
    o.connect(g).connect(audioCtx.destination);
    o.start(t0 + i * 0.3);
    o.stop(t0 + i * 0.3 + 0.25);
  }
  if (navigator.vibrate) navigator.vibrate([300, 100, 300]);
}

// ---------- 屏幕常亮 ----------
let wakeLock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator && document.visibilityState === 'visible') wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* ignore */ }
}

export function render(root, [id]) {
  const r = getRecipe(id);
  if (!r) { root.innerHTML = '<div class="empty">菜谱不存在</div>'; return; }
  const steps = r.steps;
  const LAST = steps.length + 1; // 0 = 备料，1..n = 步骤，n+1 = 完成
  let idx = 0;
  const checked = new Set();
  const timers = new Map(); // 步骤序号(1..n) -> {total, remaining, end, running, done, acked}
  let rating = 0, note = '';

  const getTimer = (i) => {
    if (!timers.has(i) && steps[i - 1] && steps[i - 1].sec) {
      const s = steps[i - 1].sec;
      timers.set(i, { total: s, remaining: s, end: 0, running: false, done: false, acked: false });
    }
    return timers.get(i);
  };
  const leftOf = (t) => (t.running ? (t.end - Date.now()) / 1000 : t.remaining);

  // ---------- 绘制 ----------
  const draw = () => {
    const pct = Math.round((idx / LAST) * 100);
    let body = '';
    if (idx === 0) {
      const main = r.ingredients.filter((i) => !isSeasoning(i.name));
      const season = r.ingredients.filter((i) => isSeasoning(i.name));
      const rows = (list) => list.map((i) => `<button class="pi ${checked.has(i.name) ? 'on' : ''}" data-ck="${esc(i.name)}" style="width:100%;text-align:left">
          <span class="ck">${checked.has(i.name) ? '✓' : ''}</span><span>${ingEmoji(i.name)}</span><span class="n">${esc(i.name)}</span><span class="q">${esc(amountText(i))}</span></button>`).join('');
      body = `<div class="snum">准备食材</div>
        <div class="stext" style="font-size:20px">先把这些准备好，点一下打勾 ✓</div>
        <div class="prep-list">
          ${main.length ? `<div class="muted" style="margin-top:6px">食材</div>${rows(main)}` : ''}
          ${season.length ? `<div class="muted" style="margin-top:14px">调料</div>${rows(season)}` : ''}
          ${!r.ingredients.length ? '<div class="muted">这道菜没有填写食材</div>' : ''}
        </div>
        <div class="muted" style="margin-top:16px;font-size:13px">💡 做菜时屏幕会保持常亮；计时提醒有声音，锁屏或切到其他应用时可能不响。</div>`;
    } else if (idx === LAST) {
      body = `<div style="text-align:center;padding-top:20px"><div style="font-size:64px">🎉</div>
        <div class="stext" style="text-align:center">做好啦！味道怎么样？</div></div>
        <div class="rate">${[1, 2, 3, 4, 5].map((n) => `<button class="${n <= rating ? 'on' : ''}" data-rate="${n}">★</button>`).join('')}</div>
        <textarea class="note" data-note placeholder="写点备注，下次做的时候会提醒你。比如：盐少放一点、多炖5分钟…">${esc(note)}</textarea>
        <div style="margin-top:14px" class="btn-row"><button class="btn" data-quit>不记录</button><button class="btn green" data-savelog>保存记录</button></div>`;
    } else {
      const s = steps[idx - 1];
      const ings = ingredientsInStep(r, s.text);
      const t = getTimer(idx);
      body = `<div class="snum">第 ${idx} / ${steps.length} 步 ${s.fire ? `<span class="badge fire" style="font-size:15px;margin-left:6px">🔥 ${esc(s.fire)}</span>` : ''}</div>
        <div class="stext">${esc(s.text) || '<span class="muted">（这一步没有写内容）</span>'}</div>
        ${ings.length ? `<div class="sing">${ings.map((i) => `<span>${ingEmoji(i.name)} ${esc(i.name)} <b>${esc(amountText(i))}</b></span>`).join('')}</div>` : ''}
        ${t ? timerBoxHTML(t) : `<button class="btn ghost" data-custom>⏱ 需要计时？点这里设置</button>`}`;
    }
    root.innerHTML = `<div class="cook">
      <div class="cook-top"><button class="tb-btn icon" data-close>✕</button><div class="ttl">${esc(r.name)}</div><div class="idx">${idx > 0 && idx < LAST ? idx + '/' + steps.length : ''}</div></div>
      <div class="cook-progress"><div style="width:${pct}%"></div></div>
      <div class="run-timers" data-runbar></div>
      <div class="cook-main" data-main>${body}</div>
      <div class="cook-nav">
        ${idx > 0 ? '<button class="btn" data-prev>‹ 上一步</button>' : ''}
        ${idx < LAST ? `<button class="btn primary" data-next>${idx === 0 ? (steps.length ? '开始第1步 ›' : '完成 ✓') : idx === steps.length ? '完成 ✓' : '下一步 ›'}</button>` : ''}
      </div></div>`;
    tick();
  };

  const timerBoxHTML = (t) => {
    const left = leftOf(t);
    const cls = t.done && !t.acked ? 'done' : t.running ? 'running' : '';
    let btns;
    if (t.done && !t.acked) btns = '<button class="btn" data-ack style="background:#fff;color:#d33">知道了</button>';
    else if (t.running) btns = '<button class="btn" data-pause>暂停</button><button class="btn" data-plus>+1分钟</button>';
    else if (t.done) btns = '<button class="btn" data-reset>重新计时</button><button class="btn" data-plus>+1分钟</button>';
    else btns = `<button class="btn primary" data-start>${left < t.total ? '继续' : '开始计时'}</button>${left < t.total ? '<button class="btn" data-reset>重置</button>' : ''}<button class="btn" data-plus>+1分钟</button>`;
    return `<div class="timer-box ${cls}" data-tbox>
      <div class="clock" data-clock>${t.done ? '时间到！' : fmtClock(left)}</div>
      <div class="muted" style="font-size:13px;${cls === 'done' ? 'color:#fff' : ''}">建议 ${fmtDur(t.total)}</div>
      <div class="tb-btns">${btns}</div></div>`;
  };

  // ---------- 计时 ----------
  let alarmTimer = null;
  const updateAlarm = () => {
    const ringing = [...timers.values()].some((t) => t.done && !t.acked);
    if (ringing && !alarmTimer) { beep(); alarmTimer = setInterval(beep, 2000); }
    if (!ringing && alarmTimer) { clearInterval(alarmTimer); alarmTimer = null; }
  };

  const tick = () => {
    let redrawBox = false;
    for (const [i, t] of timers) {
      if (t.running && leftOf(t) <= 0) {
        t.running = false; t.done = true; t.acked = false; t.remaining = 0;
        if (i === idx) redrawBox = true;
      }
    }
    updateAlarm();
    // 当前步骤的时钟
    const box = root.querySelector('[data-tbox]');
    if (box && redrawBox) box.outerHTML = timerBoxHTML(timers.get(idx));
    else {
      const clock = root.querySelector('[data-clock]');
      const t = timers.get(idx);
      if (clock && t && !t.done) clock.textContent = fmtClock(leftOf(t));
    }
    // 其他步骤正在跑的计时
    const bar = root.querySelector('[data-runbar]');
    if (bar) {
      const others = [...timers.entries()].filter(([i, t]) => i !== idx && (t.running || (t.done && !t.acked)));
      bar.innerHTML = others.map(([i, t]) => `<button class="${t.done ? 'done' : ''}" data-jump="${i}">第${i}步 ${t.done ? '⏰ 时间到' : '⏱ ' + fmtClock(leftOf(t))}</button>`).join('');
    }
  };
  const interval = setInterval(tick, 250);

  const redrawTimer = () => {
    const box = root.querySelector('[data-tbox]');
    if (box) box.outerHTML = timerBoxHTML(timers.get(idx));
    tick();
  };

  // ---------- 交互 ----------
  const goTo = (i) => { idx = Math.max(0, Math.min(LAST, i)); draw(); window.scrollTo(0, 0); };

  root.addEventListener('click', async (e) => {
    unlockAudio();
    const b = e.target.closest('button');
    if (!b) return;
    const ds = b.dataset;
    const t = timers.get(idx);
    if (ds.close !== undefined) {
      const running = [...timers.values()].some((x) => x.running);
      if (running && !confirm('还有计时在进行，确定退出做菜模式吗？')) return;
      back('#/r/' + id);
    } else if (ds.next !== undefined) goTo(idx + 1);
    else if (ds.prev !== undefined) goTo(idx - 1);
    else if (ds.ck !== undefined) {
      checked.has(ds.ck) ? checked.delete(ds.ck) : checked.add(ds.ck);
      b.classList.toggle('on');
      b.querySelector('.ck').textContent = checked.has(ds.ck) ? '✓' : '';
    } else if (ds.start !== undefined && t) {
      t.running = true; t.end = Date.now() + t.remaining * 1000; redrawTimer();
    } else if (ds.pause !== undefined && t) {
      t.remaining = leftOf(t); t.running = false; redrawTimer();
    } else if (ds.reset !== undefined && t) {
      Object.assign(t, { remaining: t.total, running: false, done: false, acked: false }); redrawTimer();
    } else if (ds.plus !== undefined && t) {
      if (t.done) Object.assign(t, { done: false, acked: false, remaining: 60, running: true, end: Date.now() + 60000 });
      else if (t.running) t.end += 60000;
      else t.remaining += 60;
      t.total = Math.max(t.total, Math.ceil(leftOf(t)));
      redrawTimer();
    } else if (ds.ack !== undefined && t) {
      t.acked = true; redrawTimer();
    } else if (ds.custom !== undefined) {
      const m = parseFloat(prompt('计时几分钟？', '5'));
      if (m > 0) {
        const sec = Math.round(m * 60);
        timers.set(idx, { total: sec, remaining: sec, end: Date.now() + sec * 1000, running: true, done: false, acked: false });
        draw();
      }
    } else if (ds.jump !== undefined) {
      const i = +ds.jump;
      const jt = timers.get(i);
      if (jt && jt.done) jt.acked = true;
      goTo(i);
    } else if (ds.rate !== undefined) {
      rating = +ds.rate;
      root.querySelectorAll('[data-rate]').forEach((x) => x.classList.toggle('on', +x.dataset.rate <= rating));
    } else if (ds.savelog !== undefined) {
      await addLog({ recipeId: r.id, recipeName: r.name, rating, note: note.trim() });
      toast('已记录，下次做会提醒你');
      back('#/r/' + id);
    } else if (ds.quit !== undefined) back('#/r/' + id);
  });
  root.addEventListener('input', (e) => { if (e.target.dataset.note !== undefined) note = e.target.value; });

  // 左右滑动切换步骤
  let sx = 0, sy = 0;
  root.addEventListener('touchstart', (e) => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if (!e.target.closest('[data-main]') || e.target.closest('textarea')) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - sx, dy = p.clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 60) goTo(idx + (dx < 0 ? 1 : -1));
  });

  const onVis = () => { if (document.visibilityState === 'visible') { keepAwake(); tick(); } };
  document.addEventListener('visibilitychange', onVis);
  keepAwake();
  draw();

  return () => {
    clearInterval(interval);
    if (alarmTimer) clearInterval(alarmTimer);
    document.removeEventListener('visibilitychange', onVis);
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  };
}
