import { state, listRecipes, getRecipe, addLog, deleteLog, exportData, importData, restoreSeeds } from '../store.js';
import { syncStatus, onSyncStatus, connectSync, disconnectSync, syncNow, getPairCode, getPairUrl } from '../sync.js';
import { makeQrSvg } from '../qr.js';
import { esc, fmtDate, stars, toast, openSheet } from '../ui.js';

let showAllLogs = false;

const TOKEN_NEW_URL = 'https://github.com/settings/tokens/new?description=%E5%AE%B6%E5%B8%B8%E8%8F%9C%E8%B0%B1%E4%BA%91%E5%90%8C%E6%AD%A5&scopes=gist';

function syncCardHTML() {
  if (!syncStatus.enabled) {
    return `
      <div class="sync-status-line"><span>☁️</span><span>尚未开启两人云同步</span></div>
      <div class="muted" style="font-size:13px;margin:6px 0 12px;line-height:1.6">
        免注册新账号、平时免登录。只需绑定一次，两部手机就能自动同步所有菜谱、成品照片、做菜记录和冰箱食材清单（数据私密保存在你自己的 GitHub 私密库中，永不休眠）。
      </div>
      <div class="btn-row">
        <button class="btn primary" data-sync-first>✨ 首次开通</button>
        <button class="btn" data-sync-join>📲 粘贴配对口令</button>
      </div>`;
  }

  let statusText = '🟢 两人实时云同步已开启';
  let subText = `${syncStatus.owner ? `账号 @${esc(syncStatus.owner)} · ` : ''}${syncStatus.lastSyncAt ? '上次同步：' + fmtDate(syncStatus.lastSyncAt) : '已连接'}`;
  if (syncStatus.busy) {
    statusText = '🔄 正在与云端同步…';
  } else if (syncStatus.error) {
    statusText = '⚠️ 同步遇到问题';
    subText = esc(syncStatus.error);
  }

  return `
    <div class="sync-status-line">${statusText}</div>
    <div class="muted" style="font-size:13px;margin:4px 0 12px">${subText}</div>
    <div class="btn-row">
      <button class="btn primary" data-sync-pair>📱 配对另一部手机</button>
      <button class="btn" data-sync-now ${syncStatus.busy ? 'disabled' : ''}>🔄 立即同步</button>
    </div>
    <div style="text-align:center;margin-top:10px">
      <button class="muted" style="font-size:13px;text-decoration:underline" data-sync-off>在此设备上断开云同步</button>
    </div>`;
}

export function render(root) {
  const draw = () => {
    const refCount = listRecipes('ref').length;
    const mineCount = listRecipes('mine').length;
    const logs = [...state.logs].sort((a, b) => b.date - a.date);
    const shownLogs = showAllLogs ? logs : logs.slice(0, 5);

    root.innerHTML = `
      <div class="page-head" style="display:flex;align-items:center;gap:12px">
        <img src="icons/icon-180.png?v=2" alt="" style="width:48px;height:48px;border-radius:12px;box-shadow:0 2px 6px rgba(0,0,0,.1);flex:none">
        <div>
          <h1 style="font-size:24px">张关刘recipe</h1>
          <div class="sub">两人云同步、做菜记录与数据备份</div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">两人云同步 <small>免日常登录 · 自动合并</small></div>
        <div class="card sync-box" data-synccard>${syncCardHTML()}</div>
      </div>

      <div class="section">
        <div class="stats-grid">
          <a class="card stat-card" href="#/mine"><div class="num">${mineCount}</div><div class="lbl">私房菜谱</div></a>
          <a class="card stat-card" href="#/ref"><div class="num">${refCount}</div><div class="lbl">经典菜典</div></a>
          <div class="card stat-card"><div class="num">${logs.length}</div><div class="lbl">做菜次数</div></div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">
          <span>做菜记录 <small>${logs.length ? `共${logs.length}次` : ''}</small></span>
          <button style="color:var(--accent);font-size:14px;font-weight:600" data-quicklog>＋ 补记一笔</button>
        </div>
        <div class="card">
          ${shownLogs.length ? shownLogs.map((l) => {
            const exists = !!getRecipe(l.recipeId);
            const title = exists
              ? `<a href="#/r/${esc(l.recipeId)}" style="font-weight:600;color:var(--ink)">${esc(l.recipeName || '未命名')} ›</a>`
              : `<span style="font-weight:600">${esc(l.recipeName || '已删除菜谱')}</span>`;
            return `<div class="log-row">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <div>${title} <span class="muted" style="font-size:12px;margin-left:4px">${fmtDate(l.date)}</span></div>
                <div style="flex:none"><span class="stars">${l.rating ? stars(l.rating) : ''}</span> <button class="muted" data-dellog="${esc(l.id)}" style="padding:2px 4px">✕</button></div>
              </div>
              ${l.note ? `<div style="margin-top:4px;color:var(--ink2)">${esc(l.note)}</div>` : ''}
            </div>`;
          }).join('') : '<div class="empty" style="padding:24px 16px">做完菜打分或写备注后，记录会出现在这里</div>'}
          ${logs.length > 5 ? `<button class="mi" data-togglelogs style="display:block;width:100%;padding:12px;text-align:center;color:var(--accent);font-size:14px;border-top:1px solid var(--line)">${showAllLogs ? '收起' : `查看全部 ${logs.length} 条记录`}</button>` : ''}
        </div>
      </div>

      <div class="section">
        <div class="section-title">本地备份与管理</div>
        <div class="card menu">
          <button class="mi" data-export>
            <span class="e">📤</span>
            <span class="n">导出备份文件<br><small class="muted">保存所有菜谱、照片与做菜记录 (.json)</small></span>
            <span class="arrow">›</span>
          </button>
          <label class="mi" style="cursor:pointer">
            <span class="e">📥</span>
            <span class="n">导入备份文件<br><small class="muted">合并导入已备份的 .json 文件</small></span>
            <span class="arrow">›</span>
            <input type="file" accept=".json,application/json" data-import style="display:none">
          </label>
          <button class="mi" data-restore>
            <span class="e">🔄</span>
            <span class="n">恢复内置经典菜典<br><small class="muted">补回误删的内置菜典条目，不会覆盖你修改过的内容</small></span>
            <span class="arrow">›</span>
          </button>
        </div>
      </div>

      <div class="section">
        <div class="section-title">添加到 iPhone 主屏幕</div>
        <div class="card help">
          <ol>
            <li>在 iPhone 自带的 <b>Safari 浏览器</b> 打开本网页</li>
            <li>点屏幕底部正中间的 <b>分享按钮</b>（方框带向上箭头）</li>
            <li>往下滑，点击 <b>「添加到主屏幕」</b> → 右上角点「添加」</li>
          </ol>
          <div class="muted" style="font-size:13px;margin-top:6px">
            💡 提示：苹果系统里「主屏幕图标」与「Safari 网页」的数据存储是互相独立的。请先添加到主屏幕，再从桌面图标打开并粘贴配对口令，以后就永远自动同步了。
          </div>
        </div>
      </div>
    `;

    root.querySelector('[data-import]').onchange = async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        const count = await importData(data);
        toast(`导入成功（共 ${count} 道菜谱）`);
        draw();
      } catch (err) {
        toast('导入失败：' + (err.message || '文件格式不正确'));
      } finally {
        e.target.value = '';
      }
    };
  };

  draw();

  root.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.syncFirst !== undefined) {
      openFirstSetupSheet(() => {
        draw();
        openPairInviteSheet();
      });
    } else if (b.dataset.syncJoin !== undefined) {
      openJoinPairSheet(draw);
    } else if (b.dataset.syncPair !== undefined) {
      openPairInviteSheet();
    } else if (b.dataset.syncNow !== undefined) {
      const ok = await syncNow({ forceFull: true });
      toast(ok ? '已与云端同步' : (syncStatus.error || '同步失败'));
      draw();
    } else if (b.dataset.syncOff !== undefined) {
      if (!confirm('断开云同步后，本机已有菜谱仍会保留，但不再与另一部手机同步。确定断开吗？')) return;
      await disconnectSync();
      toast('已断开云同步');
      draw();
    } else if (b.dataset.dellog) {
      if (!confirm('删除这条做菜记录？')) return;
      await deleteLog(b.dataset.dellog);
      draw();
    } else if (b.dataset.togglelogs !== undefined) {
      showAllLogs = !showAllLogs;
      draw();
    } else if (b.dataset.quicklog !== undefined) {
      openQuickLog(draw);
    } else if (b.dataset.export !== undefined) {
      try {
        const data = await exportData();
        const json = JSON.stringify(data, null, 2);
        const d = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const fname = `张关刘recipe备份-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.json`;
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        toast('备份文件已导出');
      } catch (err) {
        toast('导出失败：' + (err.message || err));
      }
    } else if (b.dataset.restore !== undefined) {
      const n = await restoreSeeds();
      toast(n ? `已恢复 ${n} 道经典菜典条目` : '经典菜典都在，无需恢复');
      draw();
    }
  };

  return onSyncStatus(() => {
    const card = root.querySelector('[data-synccard]');
    if (card) card.innerHTML = syncCardHTML();
  });
}

function openFirstSetupSheet(onConnected) {
  const sh = openSheet({ title: '首次开通两人云同步' });
  sh.body.innerHTML = `
    <div class="wrap" style="font-size:14px;line-height:1.7">
      <div class="card" style="padding:12px 14px;margin-bottom:12px">
        <b>第 1 步：生成一个专属同步密钥（约 20 秒）</b>
        <div class="muted" style="font-size:13px;margin:4px 0 8px">
          点下方按钮打开 GitHub（建议在电脑上操作最快）：<br>
          ① 页面里的 <b>gist</b> 权限已经自动勾好，不用改；<br>
          ② 把 <b>Expiration（有效期）</b> 改成 <b>No expiration（永不过期）</b>；<br>
          ③ 拉到页面最底部点绿色 <b>Generate token</b>，复制生成的 <code>ghp_</code> 开头字符串。
        </div>
        <a class="btn block" href="${TOKEN_NEW_URL}" target="_blank" rel="noopener" style="height:40px;font-size:14px;color:var(--accent)">🔑 打开 GitHub 生成同步密钥 ↗</a>
      </div>

      <div class="card" style="padding:12px 14px">
        <b>第 2 步：粘贴密钥并一键开通</b>
        <div style="display:flex;gap:8px;margin:8px 0">
          <input type="password" class="code-box" placeholder="粘贴 ghp_ 开头的密钥" data-tk style="flex:1">
          <button class="btn" data-togglepw style="height:auto;padding:0 12px;font-size:13px">显示</button>
        </div>
        <button class="btn primary block" data-do-connect>一键开通并同步</button>
      </div>
    </div>
  `;

  const input = sh.body.querySelector('[data-tk]');
  const pwBtn = sh.body.querySelector('[data-togglepw]');
  const okBtn = sh.body.querySelector('[data-do-connect]');

  pwBtn.onclick = () => {
    const isPw = input.type === 'password';
    input.type = isPw ? 'text' : 'password';
    pwBtn.textContent = isPw ? '隐藏' : '显示';
  };

  okBtn.onclick = async () => {
    const val = input.value.trim();
    if (!val) { toast('请先粘贴密钥'); input.focus(); return; }
    okBtn.disabled = true;
    okBtn.textContent = '正在建立私密云同步库…';
    try {
      const res = await connectSync(val);
      toast(res.created ? '🎉 已创建私密云同步库！' : '🎉 已连接到现有云同步库！');
      sh.close();
      onConnected && onConnected();
    } catch (err) {
      toast(err.message || '连接失败');
      okBtn.disabled = false;
      okBtn.textContent = '一键开通并同步';
    }
  };
}

function openJoinPairSheet(onConnected) {
  const sh = openSheet({ title: '粘贴配对口令' });
  sh.body.innerHTML = `
    <div class="wrap" style="font-size:14px;line-height:1.7">
      <div class="muted" style="margin-bottom:8px">
        把第一台设备复制发来的 <b>配对口令</b>（<code>RBSYNC1:...</code>）粘贴到下面，点连接即可共享同一个菜谱库（以后打开自动同步，无需再输）：
      </div>
      <textarea class="code-box" rows="3" placeholder="在此粘贴 RBSYNC1:... 配对口令" data-pcode></textarea>
      <button class="btn primary block" style="margin-top:12px" data-do-join>立即配对并同步</button>
    </div>
  `;

  const ta = sh.body.querySelector('[data-pcode]');
  const btn = sh.body.querySelector('[data-do-join]');
  setTimeout(() => ta.focus(), 80);

  btn.onclick = async () => {
    const val = ta.value.trim();
    if (!val) { toast('请先粘贴配对口令'); ta.focus(); return; }
    btn.disabled = true;
    btn.textContent = '正在配对并同步数据…';
    try {
      await connectSync(val);
      toast('🎉 配对成功！两部设备已实时同步');
      sh.close();
      onConnected && onConnected();
    } catch (err) {
      toast(err.message || '配对失败');
      btn.disabled = false;
      btn.textContent = '立即配对并同步';
    }
  };
}

function openPairInviteSheet() {
  const code = getPairCode();
  const url = getPairUrl();
  if (!code) { toast('当前未连接云同步'); return; }
  const sh = openSheet({ title: '配对另一部手机' });
  let qrHtml = '';
  try { qrHtml = makeQrSvg(url, 200); } catch (e) { qrHtml = ''; }

  sh.body.innerHTML = `
    <div class="wrap" style="font-size:14px;line-height:1.65">
      <div class="card" style="padding:12px 14px;margin-bottom:12px">
        <b>方式一（最推荐 · 适合已添加到主屏幕的 iPhone）</b>
        <div class="muted" style="font-size:13px;margin:4px 0 10px">
          1. 点下方按钮复制配对口令，通过微信发给对方（或文件传输助手）；<br>
          2. 对方从 iPhone 桌面点 <b>「张关刘recipe」图标</b> 打开 → 进 <b>更多</b> → 点 <b>「📲 粘贴配对口令」</b> 即可永久连通！
        </div>
        <button class="btn primary block" data-copycode>📋 一键复制配对口令</button>
      </div>

      ${qrHtml ? `<div class="qr-wrap">
        <b style="font-size:14px;margin-bottom:8px">方式二：Safari 网页直接扫码打开</b>
        ${qrHtml}
        <div class="muted" style="font-size:12px;margin-top:8px;text-align:center">
          ⚠️ 请勿外传此口令或二维码（含私密库读写权限）
        </div>
      </div>` : ''}
    </div>
  `;

  sh.body.querySelector('[data-copycode]').onclick = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast('配对口令已复制，去微信发给对方吧');
    } catch {
      prompt('请长按全选复制以下配对口令：', code);
    }
  };
}

function openQuickLog(onSaved) {
  const sh = openSheet({ title: '补记一笔做菜' });
  let selectedId = '';
  let q = '';
  let rating = 5;
  let note = '';

  const all = [...listRecipes('mine'), ...listRecipes('ref')];

  const draw = () => {
    const picked = all.find((r) => r.id === selectedId);
    const matches = q.trim()
      ? all.filter((r) => r.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 12)
      : all.slice(0, 12);

    sh.body.innerHTML = `
      <div class="wrap">
        <div style="font-size:13px;color:var(--ink3);margin:4px 0 6px">做了哪道菜？</div>
        ${picked ? `<div class="card" style="padding:10px 14px;display:flex;align-items:center;justify-content:space-between">
          <b>${esc(picked.name)}</b>
          <button style="color:var(--accent);font-size:14px" data-repick>重选</button>
        </div>` : `
          <div class="search-box" style="margin:0 0 8px">🔍<input type="search" placeholder="搜索或直接输入菜名" value="${esc(q)}" data-lq></div>
          <div class="chips wrapped">
            ${matches.map((r) => `<button class="chip" data-pickr="${esc(r.id)}">${esc(r.name)}</button>`).join('')}
          </div>
        `}
        <div style="font-size:13px;color:var(--ink3);margin:14px 0 4px">评分</div>
        <div class="rate" style="margin:4px 0 10px">${[1, 2, 3, 4, 5].map((n) => `<button class="${n <= rating ? 'on' : ''}" data-lrate="${n}" style="font-size:32px">★</button>`).join('')}</div>
        <div style="font-size:13px;color:var(--ink3);margin:8px 0 6px">备注 / 实际用料心得（可选）</div>
        <textarea data-lnote style="width:100%;min-height:76px;border:1px solid var(--line);border-radius:12px;padding:10px;background:#fff;outline:none" placeholder="比如：这次少放了半勺盐刚刚好；加了一把金针菇…">${esc(note)}</textarea>
        <button class="btn primary block" style="margin-top:14px" data-lsave>保存记录</button>
      </div>
    `;

    const input = sh.body.querySelector('[data-lq]');
    if (input) {
      input.oninput = () => {
        q = input.value;
        const list = q.trim()
          ? all.filter((r) => r.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 12)
          : all.slice(0, 12);
        const chips = sh.body.querySelector('.chips');
        if (chips) chips.innerHTML = list.map((r) => `<button class="chip" data-pickr="${esc(r.id)}">${esc(r.name)}</button>`).join('');
      };
    }
  };

  sh.body.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pickr) {
      selectedId = b.dataset.pickr;
      draw();
    } else if (b.dataset.repick !== undefined) {
      selectedId = '';
      draw();
    } else if (b.dataset.lrate) {
      rating = +b.dataset.lrate;
      sh.body.querySelectorAll('[data-lrate]').forEach((x) => x.classList.toggle('on', +x.dataset.lrate <= rating));
    } else if (b.dataset.lsave !== undefined) {
      const ta = sh.body.querySelector('[data-lnote]');
      if (ta) note = ta.value;
      const picked = all.find((r) => r.id === selectedId);
      const customName = q.trim();
      if (!picked && !customName) {
        toast('请先选择或输入菜名');
        return;
      }
      await addLog({
        recipeId: picked ? picked.id : '',
        recipeName: picked ? picked.name : customName,
        rating,
        note: note.trim(),
      });
      toast('已保存做菜记录');
      sh.close();
      onSaved && onSaved();
    }
  };
  sh.body.oninput = (e) => {
    if (e.target.dataset.lnote !== undefined) note = e.target.value;
  };

  draw();
}
