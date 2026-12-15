import { state, listRecipes, getRecipe, addLog, deleteLog, exportData, importData, restoreSeeds } from '../store.js';
import { esc, fmtDate, stars, toast, openSheet } from '../ui.js';

let showAllLogs = false;

export function render(root) {
  const refCount = listRecipes('ref').length;
  const mineCount = listRecipes('mine').length;
  const logs = [...state.logs].sort((a, b) => b.date - a.date);
  const shownLogs = showAllLogs ? logs : logs.slice(0, 5);

  root.innerHTML = `
    <div class="page-head">
      <h1>更多</h1>
      <div class="sub">做菜记录、备份恢复与使用说明</div>
    </div>

    <div class="section">
      <div class="stats-grid">
        <a class="card stat-card" href="#/ref"><div class="num">${refCount}</div><div class="lbl">参考菜谱</div></a>
        <a class="card stat-card" href="#/mine"><div class="num">${mineCount}</div><div class="lbl">我的菜谱</div></a>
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
      <div class="section-title">数据备份与管理 <small>可通过备份在两部手机间互传</small></div>
      <div class="card menu">
        <button class="mi" data-export>
          <span class="e">📤</span>
          <span class="n">导出备份文件<br><small class="muted">保存所有菜谱、照片与做菜记录 (.json)</small></span>
          <span class="arrow">›</span>
        </button>
        <label class="mi" style="cursor:pointer">
          <span class="e">📥</span>
          <span class="n">导入备份文件<br><small class="muted">合并导入已备份或对方发来的 .json 文件</small></span>
          <span class="arrow">›</span>
          <input type="file" accept=".json,application/json" data-import style="display:none">
        </label>
        <button class="mi" data-restore>
          <span class="e">🔄</span>
          <span class="n">恢复内置参考菜谱<br><small class="muted">补回误删的内置菜谱，不会覆盖你修改过的内容</small></span>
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
          💡 目前是第一阶段（单机试用版），数据保存在当前设备里；需要传给另一部手机时，先用上面的「导出 / 导入备份」即可。试用顺手后，第二阶段可接入两人自动云同步。
        </div>
      </div>
    </div>
  `;

  root.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.dellog) {
      if (!confirm('删除这条做菜记录？')) return;
      await deleteLog(b.dataset.dellog);
      render(root);
    } else if (b.dataset.togglelogs !== undefined) {
      showAllLogs = !showAllLogs;
      render(root);
    } else if (b.dataset.quicklog !== undefined) {
      openQuickLog(() => render(root));
    } else if (b.dataset.export !== undefined) {
      try {
        const data = await exportData();
        const json = JSON.stringify(data, null, 2);
        const d = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const fname = `家常菜谱备份-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.json`;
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
      toast(n ? `已恢复 ${n} 道内置参考菜谱` : '内置参考菜谱都在，无需恢复');
      render(root);
    }
  };

  root.querySelector('[data-import]').onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const count = await importData(data);
      toast(`导入成功（共 ${count} 道菜谱）`);
      render(root);
    } catch (err) {
      toast('导入失败：' + (err.message || '文件格式不正确'));
    } finally {
      e.target.value = '';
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
