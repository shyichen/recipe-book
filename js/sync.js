// 两人免登录实时云同步引擎（基于 GitHub 私密 Gist：免费、永不休眠、记录级双向合并）
import { kvGet, kvSet } from './db.js';
import { state, setOnLocalChange, mergeRemoteData } from './store.js';

const GIST_MARKER = 'recipe-book-family-sync-v1';
const STATE_FILE = 'state.json';

let API_BASE = 'https://api.github.com';
export function __setApiBaseForTest(url) { API_BASE = url; }

export const syncStatus = {
  enabled: false,
  busy: false,
  owner: '',
  gistId: '',
  lastSyncAt: 0,
  error: '',
};

let cfg = null;         // { token, gistId, owner, etag }
let localDirty = false;
let inFlight = false;
let rerunQueued = false;
let debounceTimer = null;
let pollTimer = null;
let onRemoteApplied = null;
const statusListeners = new Set();

export function onSyncStatus(fn) {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}
function emitStatus() {
  statusListeners.forEach((fn) => { try { fn(syncStatus); } catch (e) { console.error(e); } });
}

function photoHash(s) {
  let h1 = 0x811c9dc5, h2 = 5381;
  const step = Math.max(1, Math.floor(s.length / 4096));
  for (let i = 0; i < s.length; i += step) {
    const c = s.charCodeAt(i);
    h1 ^= c; h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = ((h2 << 5) + h2 + c) >>> 0;
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + s.length.toString(36);
}

function buildCloudPayload(knownRemoteFiles = new Set()) {
  const neededPhotos = new Map();
  // 仅上传用户私房菜谱与被编辑过的菜典条目，未改动的 150 道内置菜典不占任何云同步体积
  const recipes = state.userRecipes.map((r) => {
    if (r.photo && r.photo.startsWith('data:')) {
      const pf = `photo_${r.id}_${photoHash(r.photo)}.txt`;
      neededPhotos.set(pf, r.photo);
      const copy = { ...r, photo: null, photoFile: pf };
      return copy;
    }
    const copy = { ...r, photo: null };
    delete copy.photoFile;
    return copy;
  });

  const snap = {
    app: 'recipe-book',
    version: 2,
    updatedAt: Date.now(),
    recipes,
    logs: state.logs,
    customIng: state.customIng,
    usage: state.usage,
    pantry: state.pantry,
    pantryUpdatedAt: state.pantryUpdatedAt || 0,
    deleted: state.deleted,
  };

  const files = {
    [STATE_FILE]: { content: JSON.stringify(snap) },
  };
  for (const [pf, dataUrl] of neededPhotos) {
    if (!knownRemoteFiles.has(pf)) files[pf] = { content: dataUrl };
  }
  for (const rf of knownRemoteFiles) {
    if (rf.startsWith('photo_') && !neededPhotos.has(rf)) files[rf] = null;
  }
  return files;
}

async function hydrateRemoteState(gist) {
  const sf = gist.files && gist.files[STATE_FILE];
  if (!sf) return null;
  let raw = sf.content;
  if (sf.truncated && sf.raw_url) {
    const r = await fetch(sf.raw_url, { cache: 'no-store' });
    if (!r.ok) throw new Error('读取云端数据失败');
    raw = await r.text();
  }
  if (!raw) return null;
  const remote = JSON.parse(raw);

  // 本地已有同指纹图片直接复用，否则从 Gist 文件还原
  const localPhotos = new Map();
  for (const lr of state.userRecipes) {
    if (lr.photo && lr.photo.startsWith('data:')) {
      localPhotos.set(`photo_${lr.id}_${photoHash(lr.photo)}.txt`, lr.photo);
    }
  }

  for (const rr of remote.recipes || []) {
    if (rr.photoFile) {
      if (localPhotos.has(rr.photoFile)) {
        rr.photo = localPhotos.get(rr.photoFile);
      } else if (gist.files && gist.files[rr.photoFile]) {
        const pf = gist.files[rr.photoFile];
        if (!pf.truncated && pf.content) rr.photo = pf.content;
        else if (pf.raw_url) {
          const pr = await fetch(pf.raw_url, { cache: 'no-store' });
          if (pr.ok) rr.photo = await pr.text();
        }
      }
    }
    delete rr.photoFile;
  }
  return remote;
}

async function ghFetch(path, { method = 'GET', token, body, etag } = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
  };
  if (body) headers['Content-Type'] = 'application/json';
  if (etag && method === 'GET') headers['If-None-Match'] = etag;
  return fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
}

async function saveCfg(nextCfg) {
  cfg = nextCfg;
  await kvSet('syncCfg', cfg);
  syncStatus.enabled = !!(cfg && cfg.token && cfg.gistId);
  syncStatus.owner = cfg?.owner || '';
  syncStatus.gistId = cfg?.gistId || '';
  emitStatus();
}

export async function initSync(onAppliedCallback) {
  onRemoteApplied = onAppliedCallback;
  cfg = await kvGet('syncCfg', null);
  localDirty = await kvGet('syncDirty', false);
  const lastAt = await kvGet('syncLastAt', 0);
  syncStatus.enabled = !!(cfg && cfg.token && cfg.gistId);
  syncStatus.owner = cfg?.owner || '';
  syncStatus.gistId = cfg?.gistId || '';
  syncStatus.lastSyncAt = lastAt || 0;
  emitStatus();

  setOnLocalChange(() => {
    localDirty = true;
    kvSet('syncDirty', true);
    if (!syncStatus.enabled) return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => syncNow(), 1200);
  });

  window.addEventListener('online', () => { if (syncStatus.enabled) syncNow(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && syncStatus.enabled) syncNow();
  });

  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && syncStatus.enabled && !inFlight) syncNow();
  }, 45000);

  if (syncStatus.enabled) syncNow();
}

export async function syncNow({ forceFull = false } = {}) {
  if (!cfg || !cfg.token || !cfg.gistId) return false;
  if (inFlight) { rerunQueued = true; return false; }

  inFlight = true;
  syncStatus.busy = true;
  syncStatus.error = '';
  emitStatus();

  try {
    const useEtag = forceFull ? '' : (cfg.etag || '');
    const res = await ghFetch(`/gists/${cfg.gistId}`, { token: cfg.token, etag: useEtag });

    if (res.status === 304) {
      if (localDirty) {
        // 远端无变化，仅推送本地新增修改（需先拿一次文件清单以管理图片增删）
        const fullRes = await ghFetch(`/gists/${cfg.gistId}`, { token: cfg.token });
        if (!fullRes.ok) throw new Error(`同步读取失败 (${fullRes.status})`);
        await pullMergeAndMaybePush(fullRes);
      }
    } else if (res.ok) {
      await pullMergeAndMaybePush(res);
    } else if (res.status === 401 || res.status === 403) {
      throw new Error('同步密钥无效或权限不足（需勾选 gist 权限）');
    } else if (res.status === 404) {
      throw new Error('未找到云端同步库，请重新配对');
    } else {
      throw new Error(`网络或服务异常 (${res.status})`);
    }

    const now = Date.now();
    syncStatus.lastSyncAt = now;
    await kvSet('syncLastAt', now);
    return true;
  } catch (err) {
    syncStatus.error = err.message || '同步失败，请检查网络';
    return false;
  } finally {
    inFlight = false;
    syncStatus.busy = false;
    emitStatus();
    if (rerunQueued) {
      rerunQueued = false;
      syncNow();
    }
  }
}

async function pullMergeAndMaybePush(getRes) {
  const newEtag = getRes.headers.get('ETag') || '';
  const gist = await getRes.json();
  if (gist.owner?.login && gist.owner.login !== cfg.owner) {
    cfg.owner = gist.owner.login;
    syncStatus.owner = cfg.owner;
  }
  const knownFiles = new Set(Object.keys(gist.files || {}));
  const remote = await hydrateRemoteState(gist);

  let changedLocal = false;
  let needPush = localDirty || !remote;
  if (remote) {
    const mr = await mergeRemoteData(remote);
    changedLocal = mr.changedLocal;
    if (mr.needPush) needPush = true;
  }

  if (needPush) {
    const files = buildCloudPayload(knownFiles);
    const patchRes = await ghFetch(`/gists/${cfg.gistId}`, {
      method: 'PATCH',
      token: cfg.token,
      body: { files },
    });
    if (!patchRes.ok) throw new Error(`上传同步失败 (${patchRes.status})`);
    cfg.etag = patchRes.headers.get('ETag') || '';
    localDirty = false;
    await Promise.all([kvSet('syncCfg', cfg), kvSet('syncDirty', false)]);
  } else if (newEtag && newEtag !== cfg.etag) {
    cfg.etag = newEtag;
    await kvSet('syncCfg', cfg);
  }

  if (changedLocal && onRemoteApplied) onRemoteApplied();
}

/** 解析用户输入的各种格式：配对口令 RBSYNC1:id:token、配对链接 #p=id.token、或原始 GitHub Token */
export function parseSyncInput(raw) {
  const s = (raw || '').trim();
  if (!s) return null;
  // 1. 配对链接中的 #p=<gistId>.<token>
  const urlMatch = s.match(/[#&?]p=([0-9a-fA-F]{16,64})\.([A-Za-z0-9_]{20,255})/);
  if (urlMatch) return { gistId: urlMatch[1], token: urlMatch[2] };
  // 2. 配对口令 RBSYNC1:<gistId>:<token>
  const codeMatch = s.match(/^RBSYNC1:([0-9a-fA-F]{16,64}):([A-Za-z0-9_]{20,255})$/i);
  if (codeMatch) return { gistId: codeMatch[1], token: codeMatch[2] };
  // 3. 简写 <gistId>.<token>
  const dotMatch = s.match(/^([0-9a-fA-F]{16,64})\.([A-Za-z0-9_]{20,255})$/);
  if (dotMatch) return { gistId: dotMatch[1], token: dotMatch[2] };
  // 4. 原始 GitHub Token (ghp_... / github_pat_...)
  if (/^(gh[pousr]_[A-Za-z0-9_]{20,255}|github_pat_[A-Za-z0-9_]{20,255}|[0-9a-f]{40})$/.test(s)) {
    return { gistId: '', token: s };
  }
  return null;
}

/** 用密钥或配对口令一键连接（若只给 Token，自动查找已有家庭库或新建私密库） */
export async function connectSync(rawInput) {
  const parsed = parseSyncInput(rawInput);
  if (!parsed) throw new Error('格式不正确，请粘贴 ghp_ 开头的密钥或 RBSYNC1: 开头的配对口令');

  let { gistId, token } = parsed;
  let owner = '';

  if (!gistId) {
    // 查找账号下是否已有家常菜谱私密同步库
    const listRes = await ghFetch('/gists?per_page=100', { token });
    if (listRes.status === 401 || listRes.status === 403) {
      throw new Error('密钥无效，或未勾选 gist 权限');
    }
    if (!listRes.ok) throw new Error(`连接 GitHub 失败 (${listRes.status})`);
    const list = await listRes.json();
    const existing = Array.isArray(list) && list.find((g) =>
      (g.description && g.description.includes(GIST_MARKER)) ||
      (g.files && g.files[STATE_FILE] && (g.description?.includes('家常菜谱') || g.description?.includes('张关刘recipe')))
    );

    if (existing) {
      gistId = existing.id;
      owner = existing.owner?.login || '';
    } else {
      // 自动创建全新私密 Gist
      const files = buildCloudPayload(new Set());
      const createRes = await ghFetch('/gists', {
        method: 'POST',
        token,
        body: {
          description: `张关刘recipe-私密云同步库 (${GIST_MARKER})`,
          public: false,
          files,
        },
      });
      if (!createRes.ok) throw new Error(`创建私密云同步库失败 (${createRes.status})`);
      const created = await createRes.json();
      gistId = created.id;
      owner = created.owner?.login || '';
      localDirty = false;
      await kvSet('syncDirty', false);
      await saveCfg({ token, gistId, owner, etag: createRes.headers.get('ETag') || '' });
      const now = Date.now();
      syncStatus.lastSyncAt = now;
      await kvSet('syncLastAt', now);
      emitStatus();
      return { created: true, gistId, owner };
    }
  }

  await saveCfg({ token, gistId, owner, etag: '' });
  const ok = await syncNow({ forceFull: true });
  if (!ok) {
    const errMsg = syncStatus.error || '连接同步失败';
    await disconnectSync();
    throw new Error(errMsg);
  }
  return { created: false, gistId: cfg.gistId, owner: cfg.owner };
}

export async function disconnectSync() {
  clearTimeout(debounceTimer);
  await saveCfg(null);
  syncStatus.error = '';
  emitStatus();
}

export function getPairCode() {
  if (!cfg || !cfg.token || !cfg.gistId) return '';
  return `RBSYNC1:${cfg.gistId}:${cfg.token}`;
}

export function getPairUrl() {
  if (!cfg || !cfg.token || !cfg.gistId) return '';
  const base = location.origin + location.pathname;
  return `${base}#p=${cfg.gistId}.${cfg.token}`;
}
