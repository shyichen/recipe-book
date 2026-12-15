// 全品类食材 / 调料精准矢量小图标库（32x32 扁平手绘风，区分红椒/青椒/尖椒、各类绿叶菜、菌菇、豆制品、海味与酱料瓶罐）

const S = (body) => `<svg class="i-ico" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;

// ---------- 参数化复用画法 ----------
// 圆灯笼彩椒（青椒=绿，红椒=红，黄椒=黄）
const bellPepper = (c, dark, hi) => S(`
  <path d="M14 6 C14 3.5, 18 3.5, 18 6" fill="none" stroke="#2b7a2b" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M11 7.5 C6 7.5, 5 14, 6.5 22 C7.5 26.5, 11.5 27.5, 13.5 26 C15 27.5, 17 27.5, 18.5 26 C20.5 27.5, 24.5 26.5, 25.5 22 C27 14, 26 7.5, 21 7.5 C19 7.5, 17.5 8.5, 16 8.5 C14.5 8.5, 13 7.5, 11 7.5 Z" fill="${c}" stroke="${dark}" stroke-width="1.2"/>
  <path d="M12.5 9.5 C11.5 15, 11.8 21, 13 25 M19.5 9.5 C20.5 15, 20.2 21, 19 25" fill="none" stroke="${dark}" stroke-width="1" opacity="0.45"/>
  <path d="M9.5 11.5 C8.8 14.5, 9 18, 9.8 20.5" fill="none" stroke="${hi}" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
  <ellipse cx="16" cy="7.5" rx="4.2" ry="1.8" fill="#379e3d"/>`);

// 细长辣椒（尖椒=长翠绿，小米辣/泡椒=鲜红，干辣椒=暗酒红褶皱）
const longPepper = (c, dark, hi, scale = 1) => S(`
  <g transform="translate(16 16) scale(${scale}) translate(-16 -16)">
    <path d="M21 5 C23 3, 25.5 4, 24.5 6.5" fill="none" stroke="#2f8a36" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M20 6.5 C24 8, 24 14, 19.5 20.5 C15.5 26, 9.5 28, 6.5 26.5 C5.5 26, 6.5 24, 9.5 21.5 C14 17.5, 16.5 11.5, 17.5 7.5 Z" fill="${c}" stroke="${dark}" stroke-width="1.2"/>
    <path d="M19.5 10.5 C18 15, 15.5 19, 11.5 22.5" fill="none" stroke="${hi}" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
    <path d="M17 7 C18.5 5.5, 21.5 6, 22 8" fill="#379e3d"/>
  </g>`);

// 酱油/醋/油细颈瓶
const bottle = (liq, cap, label, drop = '') => S(`
  <rect x="13" y="3" width="6" height="3.5" rx="1.2" fill="${cap}"/>
  <path d="M13.5 6.5 L18.5 6.5 L19.5 11.5 C22 13, 23 15, 23 18 L23 26.5 C23 28, 21.8 29, 20.2 29 L11.8 29 C10.2 29, 9 28, 9 26.5 L9 18 C9 15, 10 13, 12.5 11.5 Z" fill="#eef4f8" stroke="#b8c7d4" stroke-width="1"/>
  <path d="M9.8 17.5 L22.2 17.5 L22.2 26.2 C22.2 27.4, 21.3 28.2, 20 28.2 L12 28.2 C10.7 28.2, 9.8 27.4, 9.8 26.2 Z" fill="${liq}"/>
  <rect x="10.5" y="18.5" width="11" height="6.5" rx="1.5" fill="${label}"/>
  ${drop}
  <line x1="11.5" y1="13.5" x2="11.5" y2="26" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>`);

// 广口酱料罐（豆瓣酱、甜面酱、黄豆酱、腐乳、剁椒等）
const jar = (paste, lid, dotColor = '') => S(`
  <rect x="8.5" y="5" width="15" height="4" rx="1.6" fill="${lid}"/>
  <rect x="7" y="9" width="18" height="19" rx="4" fill="#f3f7fa" stroke="#c0cdd8" stroke-width="1.1"/>
  <rect x="8.2" y="12.5" width="15.6" height="14.3" rx="3" fill="${paste}"/>
  ${dotColor ? `<circle cx="13" cy="18" r="1.4" fill="${dotColor}"/><circle cx="18.5" cy="16.5" r="1.3" fill="${dotColor}"/><circle cx="16.5" cy="22" r="1.5" fill="${dotColor}"/><circle cx="12" cy="23" r="1.2" fill="${dotColor}"/>` : `<rect x="10" y="16" width="12" height="6" rx="1.5" fill="#fff8eb" opacity="0.82"/>`}
  <line x1="9.8" y1="11" x2="9.8" y2="25" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>`);

// 盐糖粉类小罐/碗
const powderBowl = (powder, bowlCol, speck = '') => S(`
  <path d="M6 17 C8 11, 24 11, 26 17 Z" fill="${powder}" stroke="#d8d0c5" stroke-width="0.9"/>
  ${speck}
  <path d="M5 17 L27 17 C26.5 24.5, 22 27.5, 16 27.5 C10 27.5, 5.5 24.5, 5 17 Z" fill="${bowlCol}" stroke="#8c7a6b" stroke-width="1.1"/>`);

// 整鱼（不同鱼种换色）
const wholeFish = (topCol, bellyCol, finCol) => S(`
  <path d="M3.5 16 C8 9, 18.5 9, 24 14 L29 10 L27.5 16 L29 22 L24 18 C18.5 23, 8 23, 3.5 16 Z" fill="${topCol}" stroke="#5b6770" stroke-width="1.1"/>
  <path d="M5.5 17 C10 21.5, 18 21.5, 23 17.2 C18 18.5, 10.5 18.5, 5.5 17 Z" fill="${bellyCol}"/>
  <path d="M13 10.5 L16 7.5 L18 11" fill="${finCol}"/>
  <circle cx="8" cy="14.8" r="1.8" fill="#ffffff"/><circle cx="8" cy="14.8" r="1" fill="#1d2124"/>
  <path d="M11.5 13 C12.8 15, 12.8 17, 11.5 19" fill="none" stroke="#5b6770" stroke-width="1.1" stroke-linecap="round"/>`);

// 精确到每一样食材的图标定义
const ICONS = {
  // ===== 辣椒家族 =====
  '青椒': bellPepper('#37b24d', '#1f7a2e', '#b2f2bb'),
  '红椒': bellPepper('#e03131', '#9e1919', '#ffc9c9'),
  '黄椒': bellPepper('#fab005', '#c27d00', '#fff3bf'),
  '尖椒': longPepper('#37b24d', '#1e6e2c', '#b2f2bb', 1.03),
  '小米辣': longPepper('#f03e3e', '#a61e1e', '#ffc9c9', 0.92),
  '泡椒': longPepper('#ff6b6b', '#c92a2a', '#ffe3e3', 0.92),
  '干辣椒': S(`
    <path d="M9 24 C11 19, 15 14, 21 8 C23.5 9.5, 23 13, 19.5 18 C16 23, 11.5 26, 9 24 Z" fill="#8f1d1d" stroke="#590d0d" stroke-width="1.2"/>
    <path d="M6 19 C9 15, 13 11, 17 7 C19 8.2, 18.5 11, 15.5 15 C12.5 19, 8 21, 6 19 Z" fill="#a82424" stroke="#590d0d" stroke-width="1.1"/>
    <path d="M21 8 L23.5 5.5 M17 7 L19 4.8" stroke="#6b5335" stroke-width="1.6" stroke-linecap="round"/>`),

  // ===== 蔬菜（每一种菜独立造型！） =====
  '番茄': S(`
    <circle cx="16" cy="17.5" r="10.5" fill="#f03e3e" stroke="#b82020" stroke-width="1.2"/>
    <path d="M10.5 13.5 A7 7 0 0 1 15 10.5" fill="none" stroke="#ffc9c9" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 5 L17.5 8.5 L21.5 7.5 L18.5 10.2 L20.5 12.8 L16 11 L11.5 12.8 L13.5 10.2 L10.5 7.5 L14.5 8.5 Z" fill="#2f9e44"/>`),

  '土豆': S(`
    <ellipse cx="16" cy="17" rx="11.5" ry="8.8" transform="rotate(-14 16 17)" fill="#e3b66d" stroke="#a67c37" stroke-width="1.2"/>
    <path d="M9.5 14 C12 11.5, 16 11, 19.5 12" fill="none" stroke="#f7dfb4" stroke-width="2" stroke-linecap="round"/>
    <circle cx="12" cy="18" r="1" fill="#8f6829"/><circle cx="19" cy="15.5" r="1" fill="#8f6829"/><circle cx="17" cy="20.5" r="0.9" fill="#8f6829"/>`),

  '红薯': S(`
    <path d="M6 23 C7 15, 14 8, 25 6 C26.5 12, 21 22, 11 26 C8 27, 5.8 25.5, 6 23 Z" fill="#b5445a" stroke="#7d2436" stroke-width="1.2"/>
    <circle cx="21.5" cy="11" r="3.4" fill="#ffa94d" stroke="#d97706" stroke-width="0.9"/>`),

  '芋头': S(`
    <ellipse cx="16" cy="17" rx="9.5" ry="10.5" fill="#9c7b65" stroke="#664d3d" stroke-width="1.2"/>
    <path d="M8 14 Q16 16.5 24 14 M7.5 18.5 Q16 21 24.5 18.5 M9.5 22.5 Q16 24.5 22.5 22.5" fill="none" stroke="#dfd3c7" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M14.5 6.5 L16 3.5 L17.5 6.5" fill="#69a84f"/>`),

  '洋葱': S(`
    <path d="M16 4 C16 7, 6 10.5, 6 18.5 C6 24.5, 10.5 28, 16 28 C21.5 28, 26 24.5, 26 18.5 C26 10.5, 16 7, 16 4 Z" fill="#ae3ec9" stroke="#701c87" stroke-width="1.2"/>
    <path d="M16 6.5 C12 11.5, 11.5 22, 16 27.5 M16 6.5 C20 11.5, 20.5 22, 16 27.5" fill="none" stroke="#eebefa" stroke-width="1.2" opacity="0.65"/>
    <path d="M15 4.5 L16 2 L17 4.5" stroke="#51cf66" stroke-width="1.8" stroke-linecap="round"/>`),

  '茄子': S(`
    <path d="M21 6 C25 9, 25.5 18, 19.5 24.5 C14.5 29.5, 7 28.5, 6 24 C5 20, 9.5 18, 13.5 14 C16.5 11, 18 7, 21 6 Z" fill="#671d7a" stroke="#3e0b4d" stroke-width="1.2"/>
    <path d="M18.5 12 C17 16, 14 20, 10 22.5" fill="none" stroke="#cc99de" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    <path d="M18 7.5 L21.5 5 L24 8.5 L21 9.5 Z" fill="#37b24d"/><path d="M21.5 5 L23.5 3" stroke="#2b8a3e" stroke-width="2" stroke-linecap="round"/>`),

  '黄瓜': S(`
    <path d="M7 24.5 C5.5 22.5, 10 15, 15.5 9.5 C20.5 4.5, 25 4, 26.2 6 C27.5 8, 23.5 15.5, 18 21 C12.5 26.5, 8.5 26.5, 7 24.5 Z" fill="#2b8a3e" stroke="#185926" stroke-width="1.2"/>
    <circle cx="13" cy="17" r="0.9" fill="#b2f2bb"/><circle cx="17" cy="13" r="0.9" fill="#b2f2bb"/><circle cx="20" cy="11" r="0.9" fill="#b2f2bb"/><circle cx="11" cy="21" r="0.9" fill="#b2f2bb"/>
    <circle cx="6.8" cy="24.8" r="1.6" fill="#fcc419"/>`),

  '丝瓜': S(`
    <path d="M6.5 25 C5 23, 9.5 15, 15.5 9 C21 3.5, 25 4, 26.5 6 C28 8, 23 16, 17 22 C11.5 27, 8 27, 6.5 25 Z" fill="#51cf66" stroke="#237a33" stroke-width="1.2"/>
    <path d="M8 24.2 L25 6.2 M10 25.5 L26 8" stroke="#237a33" stroke-width="0.9" opacity="0.6"/>`),

  '苦瓜': S(`
    <path d="M7 24.5 C5 22, 9.5 14.5, 15 9 C20.5 3.5, 25 4, 26.5 6.5 C28 9, 23.5 16.5, 18 22 C12.5 27, 8.5 26.5, 7 24.5 Z" fill="#74c69d" stroke="#2d6a4f" stroke-width="1.2"/>
    <circle cx="11" cy="20" r="1.7" fill="#95d5b2"/><circle cx="14.5" cy="16.5" r="1.8" fill="#95d5b2"/><circle cx="18" cy="13" r="1.8" fill="#95d5b2"/><circle cx="21.5" cy="9.5" r="1.6" fill="#95d5b2"/>`),

  '西葫芦': S(`
    <path d="M8 24 C5.5 21.5, 9.5 14, 15.5 8.5 C20 4.5, 24 5, 25.5 7 C27 9, 24 16, 18.5 21.5 C13.5 26.5, 10 26, 8 24 Z" fill="#a9e34b" stroke="#5c940d" stroke-width="1.2"/>
    <path d="M24.5 6 L26.5 4" stroke="#5c940d" stroke-width="2.2" stroke-linecap="round"/>`),

  '冬瓜': S(`
    <path d="M6 19 A11 11 0 0 0 26 19 L22.5 11 A7.5 7.5 0 0 1 9.5 11 Z" fill="#e9f5ec" stroke="#235e32" stroke-width="1.1"/>
    <path d="M5.5 18.5 A11.5 11.5 0 0 0 26.5 18.5" fill="none" stroke="#1f5c30" stroke-width="3.6" stroke-linecap="round"/>`),

  '南瓜': S(`
    <path d="M15 7 C15 4.5, 17.5 4, 18 6.5" fill="none" stroke="#6b4c2a" stroke-width="2.3" stroke-linecap="round"/>
    <ellipse cx="10.5" cy="18" rx="5.5" ry="8.5" fill="#e8590c"/>
    <ellipse cx="21.5" cy="18" rx="5.5" ry="8.5" fill="#e8590c"/>
    <ellipse cx="16" cy="18" rx="6.5" ry="9.2" fill="#fd7e14" stroke="#c94808" stroke-width="1"/>`),

  '胡萝卜': S(`
    <path d="M21 7 L24 4 M22.5 8.5 L26.5 6.5 M19.5 6 L21 2.5" stroke="#37b24d" stroke-width="2" stroke-linecap="round"/>
    <path d="M18 7 C21.5 7, 24.5 10, 23 13.5 L10 27 C8 28.5, 5.5 26.5, 7 24 L18 7 Z" fill="#fd7e14" stroke="#c25000" stroke-width="1.2"/>
    <path d="M16 12 L19 14 M13 16.5 L15.8 18.2 M10.5 21 L12.5 22.3" stroke="#c25000" stroke-width="1.1" stroke-linecap="round"/>`),

  '白萝卜': S(`
    <path d="M20.5 7 L23.5 3.5 M22 8.5 L26.5 6.5 M19 6 L20.2 2.5" stroke="#40c057" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M17.5 7.5 C21.5 7.5, 24.5 11, 22.5 15.5 L10.5 27 C8.2 28.5, 5.8 26, 7.5 23.5 L17.5 7.5 Z" fill="#f8fafc" stroke="#adb5bd" stroke-width="1.2"/>
    <path d="M16.5 8.2 C19.5 8.2, 22 10.5, 21.5 13" fill="#b2f2bb" opacity="0.65"/>`),

  '白菜': S(`
    <path d="M9 14 C7 9, 10 4.5, 16 5 C22 4.5, 25 9, 23 14 C24 19, 21.5 27, 16 27.5 C10.5 27, 8 19, 9 14 Z" fill="#a9e34b" stroke="#5c940d" stroke-width="1.1"/>
    <path d="M11 16 C11 22, 12.8 27.2, 16 27.2 C19.2 27.2, 21 22, 21 16 C19 18, 13 18, 11 16 Z" fill="#f8f9fa" stroke="#ced4da" stroke-width="0.9"/>
    <line x1="16" y1="11" x2="16" y2="26.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>`),

  '娃娃菜': S(`
    <path d="M10.5 13 C9 8, 12 4.5, 16 5 C20 4.5, 23 8, 21.5 13 C22 19, 20 26.5, 16 27 C12 26.5, 10 19, 10.5 13 Z" fill="#ffe066" stroke="#e09f00" stroke-width="1.1"/>
    <path d="M12 16.5 C12 22, 13.5 26.8, 16 26.8 C18.5 26.8, 20 22, 20 16.5 Z" fill="#fff9db"/>`),

  '包菜': S(`
    <circle cx="16" cy="16.5" r="10.5" fill="#8ce99a" stroke="#2f9e44" stroke-width="1.2"/>
    <path d="M8 12 C13 15, 15 21, 14 26.5 M24 12 C18 14, 16 19, 18 26.5 M10 8.5 C15 11, 19 10.5, 22 8.5" fill="none" stroke="#2f9e44" stroke-width="1.2" stroke-linecap="round"/>`),

  '青菜': S(`
    <circle cx="12" cy="11" r="5.5" fill="#2b8a3e"/><circle cx="20" cy="11" r="5.5" fill="#2f9e44"/><circle cx="16" cy="9" r="5.8" fill="#37b24d"/>
    <path d="M11.5 15 C11 21, 12.5 27, 16 27 C19.5 27, 21 21, 20.5 15 L17.5 16 L16 14 L14.5 16 Z" fill="#d8f5a2" stroke="#5c940d" stroke-width="1"/>`),

  '生菜': S(`
    <path d="M7 17 C4.5 13, 7 7.5, 11.5 8 C13.5 4.5, 19 4.5, 20.8 8 C25.5 7.5, 27.5 13, 25 17 C26 22, 21.5 26.5, 16 26.5 C10.5 26.5, 6 22, 7 17 Z" fill="#69db7c" stroke="#2f9e44" stroke-width="1.2"/>
    <path d="M16 25.5 L16 12 M16 18 L12 14 M16 16 L20 12.5" stroke="#d8f5a2" stroke-width="1.6" stroke-linecap="round"/>`),

  '菠菜': S(`
    <ellipse cx="10.5" cy="13" rx="4.5" ry="6.8" transform="rotate(-18 10.5 13)" fill="#2b8a3e"/>
    <ellipse cx="21.5" cy="13" rx="4.5" ry="6.8" transform="rotate(18 21.5 13)" fill="#2b8a3e"/>
    <ellipse cx="16" cy="11" rx="5" ry="7.5" fill="#37b24d" stroke="#1e662c" stroke-width="0.9"/>
    <path d="M12 18 L16 25.5 L20 18 M16 17 L16 25.5" fill="none" stroke="#51cf66" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M14.5 25 L16 28.5 L17.5 25 Z" fill="#f06595"/>`),

  '油麦菜': S(`
    <path d="M16 27 C13 21, 8 12, 9.5 6 C11.5 6, 14.5 14, 16 24" fill="#40c057" stroke="#2b8a3e" stroke-width="1"/>
    <path d="M16 27 C19 21, 24 12, 22.5 6 C20.5 6, 17.5 14, 16 24" fill="#40c057" stroke="#2b8a3e" stroke-width="1"/>
    <path d="M16 27 C14 19, 14 9, 16 4 C18 9, 18 19, 16 27 Z" fill="#51cf66" stroke="#2b8a3e" stroke-width="1"/>
    <rect x="13.8" y="23.5" width="4.4" height="4.2" rx="1.5" fill="#e9fac8"/>`),

  '空心菜': S(`
    <path d="M11 27 L14 13 M20 27 L18 14 M15.5 27 L16 11" stroke="#40c057" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 4 L20 12 L16 10.5 L12 12 Z" fill="#2b8a3e"/>
    <path d="M9 8 L14.5 14 L11 14 L8 16 Z" fill="#2f9e44"/>
    <path d="M23 8 L24 16 L21 14 L17.5 14 Z" fill="#2f9e44"/>`),

  '西兰花': S(`
    <path d="M13 17 L14 27 L18 27 L19 17 Z" fill="#8ce99a" stroke="#37b24d" stroke-width="1"/>
    <circle cx="10" cy="14" r="5.5" fill="#2b8a3e"/><circle cx="22" cy="14" r="5.5" fill="#2b8a3e"/>
    <circle cx="13" cy="9.5" r="5.8" fill="#2f9e44"/><circle cx="19" cy="9.5" r="5.8" fill="#2f9e44"/><circle cx="16" cy="13" r="5.8" fill="#37b24d"/>`),

  '花菜': S(`
    <path d="M8 18 C8 23, 12 26.5, 16 26.5 C20 26.5, 24 23, 24 18" fill="#51cf66"/>
    <circle cx="10.5" cy="15" r="5" fill="#fff9db" stroke="#e3d5a8" stroke-width="0.9"/>
    <circle cx="21.5" cy="15" r="5" fill="#fff9db" stroke="#e3d5a8" stroke-width="0.9"/>
    <circle cx="13.5" cy="10.5" r="5.2" fill="#fffdf0" stroke="#e3d5a8" stroke-width="0.9"/>
    <circle cx="18.5" cy="10.5" r="5.2" fill="#fffdf0" stroke="#e3d5a8" stroke-width="0.9"/>
    <circle cx="16" cy="14.5" r="5.5" fill="#ffffff" stroke="#e3d5a8" stroke-width="0.9"/>`),

  '四季豆': S(`
    <path d="M7 23 C9 15, 15 9, 24 6 C25.5 8, 20.5 16, 10 25.5 C8 26.5, 6.5 25, 7 23 Z" fill="#37b24d" stroke="#1f6e2c" stroke-width="1.1"/>
    <path d="M10 26 C13 19, 19 13, 26.5 10.5 C27.5 12.5, 22.5 20, 13 27.5 C11 28.2, 9.5 27.2, 10 26 Z" fill="#51cf66" stroke="#1f6e2c" stroke-width="1.1"/>`),

  '豆角': S(`
    <path d="M8 6 C5 14, 9 24, 18 26.5" fill="none" stroke="#2f9e44" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M15 5.5 C12 13, 16 22, 25 24.5" fill="none" stroke="#51cf66" stroke-width="3.6" stroke-linecap="round"/>`),

  '荷兰豆': S(`
    <path d="M6 21 C9 11, 18 7, 26 9 C24 19, 15 25, 6 21 Z" fill="#69db7c" stroke="#2b8a3e" stroke-width="1.2"/>
    <circle cx="12.5" cy="17.5" r="2.2" fill="#2f9e44"/><circle cx="16.8" cy="15.5" r="2.3" fill="#2f9e44"/><circle cx="21" cy="13.2" r="2" fill="#2f9e44"/>`),

  '毛豆': S(`
    <path d="M6 21 C8 12, 17 7, 26 9.5 C24.5 19, 15.5 25, 6 21 Z" fill="#51cf66" stroke="#237a33" stroke-width="1.2"/>
    <circle cx="12" cy="17.5" r="2.8" fill="#94d82d"/><circle cx="17" cy="15.5" r="2.9" fill="#94d82d"/><circle cx="21.5" cy="13.2" r="2.5" fill="#94d82d"/>`),

  '豌豆': S(`
    <circle cx="10" cy="18" r="4" fill="#51cf66" stroke="#2b8a3e" stroke-width="1"/><circle cx="16.5" cy="14" r="4" fill="#69db7c" stroke="#2b8a3e" stroke-width="1"/><circle cx="22" cy="19" r="4" fill="#51cf66" stroke="#2b8a3e" stroke-width="1"/>`),

  '韭菜': S(`
    <path d="M11 26 L8 6 M14 26 L13 5 M17 26 L18 5 M20 26 L23 6" stroke="#2f9e44" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M10.5 26.5 L20.5 26.5" stroke="#f1f3f5" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="10.5" y="19" width="10.5" height="2.6" rx="1.2" fill="#e03131"/>`),

  '蒜薹': S(`
    <path d="M8 24 C8 12, 23 10, 23 18 C23 24, 13 25, 14 16 C14.5 11, 19 8, 22 6" fill="none" stroke="#40c057" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M21 6.8 L25 4.5 L23 8.2 Z" fill="#fff3bf" stroke="#a9e34b" stroke-width="0.8"/>`),

  '芹菜': S(`
    <path d="M12 27 L11 11 M16 27 L16 10 M20 27 L21 11" stroke="#74c69d" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="10.5" cy="8.5" r="3.2" fill="#2f9e44"/><circle cx="16" cy="7" r="3.6" fill="#40c057"/><circle cx="21.5" cy="8.5" r="3.2" fill="#2f9e44"/>`),

  '莴笋': S(`
    <path d="M12 13 L10.5 26.5 C10.5 28, 21.5 28, 21.5 26.5 L20 13 Z" fill="#95d5b2" stroke="#40916c" stroke-width="1.1"/>
    <circle cx="12" cy="9.5" r="3.8" fill="#2f9e44"/><circle cx="20" cy="9.5" r="3.8" fill="#2f9e44"/><circle cx="16" cy="7.5" r="4.2" fill="#40c057"/>`),

  '芦笋': S(`
    <line x1="11" y1="27" x2="11" y2="9" stroke="#51cf66" stroke-width="3" stroke-linecap="round"/>
    <line x1="16" y1="27" x2="16" y2="6.5" stroke="#40c057" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="21" y1="27" x2="21" y2="10" stroke="#51cf66" stroke-width="3" stroke-linecap="round"/>
    <polygon points="11,5 8.8,10 13.2,10" fill="#2b6e3f"/><polygon points="16,3 13.6,8 18.4,8" fill="#2b6e3f"/><polygon points="21,6 18.8,11 23.2,11" fill="#2b6e3f"/>`),

  '茭白': S(`
    <path d="M9 26 C10 18, 15 10, 23 5 C24 12, 19 21, 12 27 Z" fill="#fffdf7" stroke="#ced4da" stroke-width="1.1"/>
    <path d="M8.5 26.5 C9.5 20, 12.5 16, 17 13 C16 20, 13 24.5, 8.5 26.5 Z" fill="#51cf66"/>`),

  '玉米': S(`
    <ellipse cx="16" cy="15.5" rx="6.5" ry="10.5" fill="#ffd43b" stroke="#e67700" stroke-width="1"/>
    <path d="M12 11 L20 11 M11 14.5 L21 14.5 M11 18 L21 18" stroke="#f08c00" stroke-width="1"/>
    <path d="M16 27 C10 25, 7 19, 8.5 12 C10.5 17, 13 22, 16 27 Z" fill="#51cf66"/>
    <path d="M16 27 C22 25, 25 19, 23.5 12 C21.5 17, 19 22, 16 27 Z" fill="#40c057"/>`),

  '豆芽': S(`
    <path d="M9 25 C8 18, 11 13, 14 10 M16 26 C15 19, 17 13, 20 9 M22 25 C22 19, 23 15, 25 12" fill="none" stroke="#e9ecef" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="14.5" cy="9.5" rx="3" ry="2" transform="rotate(-25 14.5 9.5)" fill="#fcc419"/>
    <ellipse cx="20.5" cy="8.5" rx="3" ry="2" transform="rotate(-20 20.5 8.5)" fill="#fcc419"/>
    <ellipse cx="25.2" cy="11.5" rx="2.8" ry="1.9" transform="rotate(-15 25.2 11.5)" fill="#fcc419"/>`),

  '山药': S(`
    <path d="M6.5 22.5 L21.5 7.5 C23.5 6.5, 26.5 9.5, 25.5 11.5 L10.5 26.5 Z" fill="#bfa07a" stroke="#856846" stroke-width="1.1"/>
    <ellipse cx="8.5" cy="24.5" rx="3.2" ry="2.2" transform="rotate(45 8.5 24.5)" fill="#ffffff" stroke="#856846" stroke-width="1"/>`),

  '莲藕': S(`
    <ellipse cx="14.5" cy="17.5" rx="8" ry="7" transform="rotate(-25 14.5 17.5)" fill="#e6cfc2" stroke="#a68472" stroke-width="1.1"/>
    <circle cx="19" cy="14.5" r="7.5" fill="#fff8f2" stroke="#a68472" stroke-width="1.2"/>
    <circle cx="19" cy="14.5" r="1.2" fill="#a68472"/>
    <circle cx="19" cy="10.7" r="1.1" fill="#a68472"/><circle cx="19" cy="18.3" r="1.1" fill="#a68472"/>
    <circle cx="15.6" cy="12.6" r="1.1" fill="#a68472"/><circle cx="22.4" cy="16.4" r="1.1" fill="#a68472"/>
    <circle cx="15.6" cy="16.4" r="1.1" fill="#a68472"/><circle cx="22.4" cy="12.6" r="1.1" fill="#a68472"/>`),

  '竹笋': S(`
    <path d="M16 4 C19.5 10, 23 18, 23 26.5 L9 26.5 C9 18, 12.5 10, 16 4 Z" fill="#e9d8a6" stroke="#7f5539" stroke-width="1.2"/>
    <path d="M9.3 26.5 L18.5 14 L22.8 26.5 Z" fill="#9c6644"/>
    <path d="M9.3 26.5 L13.5 11 L19.5 26.5 Z" fill="#7f5539" opacity="0.85"/>`),

  '秋葵': S(`
    <path d="M7 24 L19 7 C21.5 6.5, 24.5 9, 23.5 11.5 L10 26 Z" fill="#37b24d" stroke="#1e662c" stroke-width="1.1"/>
    <polygon points="21,15 22.8,18.5 26.5,19 23.8,21.6 24.5,25.3 21,23.5 17.5,25.3 18.2,21.6 15.5,19 19.2,18.5" fill="#51cf66" stroke="#1e662c" stroke-width="1"/>
    <circle cx="21" cy="20.5" r="2" fill="#e9fac8"/>`),

  // ===== 菌菇家族 =====
  '香菇': S(`
    <path d="M13.5 17 L13 26 C13 27.5, 19 27.5, 19 26 L18.5 17 Z" fill="#eadbc8" stroke="#a68e74" stroke-width="1"/>
    <path d="M5 17.5 C5 9, 27 9, 27 17.5 Z" fill="#633e2b" stroke="#3d2316" stroke-width="1.2"/>
    <path d="M12.5 12.5 L19.5 14.5 M16.5 10.2 L15.5 16.2" stroke="#f3e5d0" stroke-width="1.8" stroke-linecap="round"/>`),

  '金针菇': S(`
    <path d="M11 26 C10 19, 8 14, 7.5 10 M13.5 26 C13 19, 12 13, 11.5 8.5 M16 26 L16 7.5 M18.5 26 C19 19, 20 13, 20.5 8.5 M21 26 C22 19, 24 14, 24.5 10" fill="none" stroke="#f5eedc" stroke-width="2" stroke-linecap="round"/>
    <circle cx="7.5" cy="9.5" r="2.2" fill="#ffe8a3" stroke="#c9a959" stroke-width="0.8"/>
    <circle cx="11.5" cy="8" r="2.3" fill="#ffe8a3" stroke="#c9a959" stroke-width="0.8"/>
    <circle cx="16" cy="7" r="2.5" fill="#ffe8a3" stroke="#c9a959" stroke-width="0.8"/>
    <circle cx="20.5" cy="8" r="2.3" fill="#ffe8a3" stroke="#c9a959" stroke-width="0.8"/>
    <circle cx="24.5" cy="9.5" r="2.2" fill="#ffe8a3" stroke="#c9a959" stroke-width="0.8"/>
    <rect x="10.5" y="23.5" width="11" height="4" rx="1.5" fill="#e6dac3"/>`),

  '杏鲍菇': S(`
    <path d="M11.5 11.5 C10 18, 10.5 27, 16 27 C21.5 27, 22 18, 20.5 11.5 Z" fill="#faf6ee" stroke="#bfb3a0" stroke-width="1.1"/>
    <path d="M8.5 12 C8.5 6.5, 23.5 6.5, 23.5 12 Z" fill="#9c7352" stroke="#66472f" stroke-width="1.1"/>`),

  '平菇': S(`
    <path d="M13 26 L14 17 L18 17 L19 26 Z" fill="#f1ece4"/>
    <path d="M5 16 C6 11, 15 10, 18 15 Z" fill="#9e9085" stroke="#6e6259" stroke-width="1"/>
    <path d="M13 13 C15 7.5, 26 8, 27 14 Z" fill="#b5a79b" stroke="#6e6259" stroke-width="1"/>
    <path d="M9 18.5 C11 14, 21 14, 23 18.5 Z" fill="#cfc3b8" stroke="#6e6259" stroke-width="1"/>`),

  '口菇': S(`
    <rect x="13" y="17" width="6" height="9" rx="2" fill="#f1ede6" stroke="#bfb8ad" stroke-width="1"/>
    <path d="M6 18 C6 8.5, 26 8.5, 26 18 Z" fill="#ffffff" stroke="#bfb8ad" stroke-width="1.2"/>`),

  '茶树菇': S(`
    <path d="M11 26 L9.5 11 M16 26 L16 9 M21 26 L22.5 12" stroke="#d9c3a9" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M6.5 11.5 C6.5 7.5, 12.5 7.5, 12.5 11.5 Z" fill="#8f542e"/>
    <path d="M12.5 9.5 C12.5 5, 19.5 5, 19.5 9.5 Z" fill="#8f542e"/>
    <path d="M19.5 12.5 C19.5 8.5, 25.5 8.5, 25.5 12.5 Z" fill="#8f542e"/>`),

  '木耳': S(`
    <path d="M7 17 C5 11, 11 6, 16 9 C21 5, 27 10, 25 16 C27.5 22, 21 27, 16 24.5 C10.5 27.5, 5 22.5, 7 17 Z" fill="#2c2625" stroke="#141110" stroke-width="1.2"/>
    <path d="M11 13 C14 10.5, 18 11, 20 14 M11.5 19.5 C14.5 21.5, 18.5 21, 20.5 18.5" fill="none" stroke="#6e625f" stroke-width="1.4" stroke-linecap="round"/>`),

  '银耳': S(`
    <path d="M7 17 C5 11, 11 6, 16 9 C21 5, 27 10, 25 16 C27.5 22, 21 27, 16 24.5 C10.5 27.5, 5 22.5, 7 17 Z" fill="#fff9e6" stroke="#d9c79e" stroke-width="1.2"/>
    <circle cx="14" cy="14" r="4" fill="#fffdf5" stroke="#d9c79e" stroke-width="0.9"/>
    <circle cx="18.5" cy="17" r="4" fill="#fffdf5" stroke="#d9c79e" stroke-width="0.9"/>`),

  // ===== 葱姜蒜香菜 =====
  '葱': S(`
    <path d="M9 26 L13 21 C16 17, 19 11, 20 5 M13 21 C18 18, 22 13, 25 7" fill="none" stroke="#2f9e44" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M7.5 27 L13 21" stroke="#f8f9fa" stroke-width="3.2" stroke-linecap="round"/>`),
  '小葱': S(`
    <path d="M9 26 L13 21 C16 17, 19 11, 20 5 M13 21 C18 18, 22 13, 25 7" fill="none" stroke="#37b24d" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M7.5 27 L13 21" stroke="#f8f9fa" stroke-width="3" stroke-linecap="round"/>`),
  '大葱': S(`
    <path d="M7 25 L16 15" stroke="#f8f9fa" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M16 15 L23 6 M16 15 L26 10" stroke="#2b8a3e" stroke-width="4.2" stroke-linecap="round"/>`),
  '姜': S(`
    <path d="M7 20 C5 16, 8 12, 12 13 C13 8.5, 18.5 7.5, 20 11.5 C24.5 10.5, 27.5 15, 24.5 19 C25.5 23.5, 20 26, 16.5 23 C12.5 26, 7.5 24, 7 20 Z" fill="#eab955" stroke="#a87c25" stroke-width="1.2"/>
    <path d="M12 16 Q16 18 20 15" fill="none" stroke="#c49435" stroke-width="1.1" stroke-linecap="round"/>`),
  '蒜': S(`
    <path d="M16 5 C16 9, 6.5 12, 6.5 20 C6.5 25, 10.5 27.5, 16 27.5 C21.5 27.5, 25.5 25, 25.5 20 C25.5 12, 16 9, 16 5 Z" fill="#fffdf7" stroke="#bfb6a8" stroke-width="1.2"/>
    <path d="M16 7.5 C12.5 13, 12 22, 16 27.2 M16 7.5 C19.5 13, 20 22, 16 27.2" fill="none" stroke="#d6cec2" stroke-width="1.1"/>`),
  '香菜': S(`
    <path d="M16 27 L16 13 M16 21 L10.5 15.5 M16 19 L21.5 14.5" stroke="#40c057" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="16" cy="9.5" r="4.2" fill="#37b24d"/><circle cx="9.5" cy="13.5" r="3.6" fill="#2f9e44"/><circle cx="22.5" cy="12.5" r="3.6" fill="#2f9e44"/>`),

  // ===== 肉禽类 =====
  '猪肉': S(`
    <path d="M6 18 C6 11, 13 7, 21 9 C26 10.5, 27 17, 23.5 22 C19.5 27, 6 25, 6 18 Z" fill="#f06565" stroke="#b02a2a" stroke-width="1.2"/>
    <path d="M9 14 C14 13, 19 15, 22 19" fill="none" stroke="#ffc9c9" stroke-width="2" stroke-linecap="round"/>`),
  '里脊肉': S(`
    <ellipse cx="16" cy="16.5" rx="11" ry="7" transform="rotate(-18 16 16.5)" fill="#f27474" stroke="#b83232" stroke-width="1.2"/>
    <path d="M9 17 L22 13 M11 20 L23 16" stroke="#ffd8d8" stroke-width="1.3" stroke-linecap="round"/>`),
  '五花肉': S(`
    <rect x="6" y="8" width="20" height="16" rx="3.5" fill="#d93838" stroke="#8f1d1d" stroke-width="1.2"/>
    <rect x="6.6" y="11.5" width="18.8" height="3.2" fill="#fff5eb"/>
    <rect x="6.6" y="18" width="18.8" height="3" fill="#fff5eb"/>`),
  '腊肉': S(`
    <rect x="6" y="8" width="20" height="16" rx="3.5" fill="#7d2017" stroke="#4a0e08" stroke-width="1.2"/>
    <rect x="6.6" y="12" width="18.8" height="3.2" fill="#f2d6ae"/>
    <rect x="6.6" y="18.5" width="18.8" height="2.8" fill="#e8c391"/>`),
  '肉末': S(`
    <circle cx="12" cy="20" r="3" fill="#e85959"/><circle cx="17" cy="21" r="3.2" fill="#f06565"/><circle cx="21" cy="19" r="2.8" fill="#d94848"/>
    <circle cx="14" cy="15.5" r="3" fill="#f06565"/><circle cx="18.5" cy="15.5" r="3" fill="#e04f4f"/><circle cx="16" cy="12" r="2.8" fill="#ff8787"/>`),
  '排骨': S(`
    <rect x="3.5" y="13.5" width="25" height="5.5" rx="2.6" fill="#fff8eb" stroke="#bfb3a0" stroke-width="1"/>
    <rect x="8" y="9" width="16" height="14" rx="4.5" fill="#b83b2b" stroke="#781e13" stroke-width="1.2"/>
    <path d="M11 12.5 L19 12.5" stroke="#ffadad" stroke-width="1.8" stroke-linecap="round"/>`),
  '猪蹄': S(`
    <path d="M9 8 L19 8 L23 19 C24 23, 21 26, 17.5 25 L16 21 L14.5 25 C11 26, 8 23, 8.5 19 Z" fill="#c25b34" stroke="#7d3316" stroke-width="1.2"/>`),
  '猪肝': S(`
    <ellipse cx="16" cy="17" rx="10.5" ry="7.2" transform="rotate(-12 16 17)" fill="#7a2328" stroke="#4d1014" stroke-width="1.2"/>`),
  '牛肉': S(`
    <path d="M6 17 C6 10, 14 7, 22 9.5 C27 11, 27 19, 22.5 23.5 C18 27.5, 6 24.5, 6 17 Z" fill="#a61e22" stroke="#660d10" stroke-width="1.2"/>
    <path d="M10 13.5 L16 17 L21 13.5 M14 16 L13 21.5" fill="none" stroke="#ffe3e3" stroke-width="1.3" stroke-linecap="round"/>`),
  '牛腩': S(`
    <rect x="6" y="9" width="20" height="14.5" rx="4" fill="#9e2222" stroke="#611010" stroke-width="1.2"/>
    <path d="M6.6 13.5 Q16 16 25.4 13" fill="none" stroke="#fff0e6" stroke-width="2.4"/>`),
  '牛里脊': S(`
    <ellipse cx="16" cy="16.5" rx="11" ry="7" transform="rotate(-15 16 16.5)" fill="#b0252a" stroke="#6b1114" stroke-width="1.2"/>
    <path d="M10 15.5 L21 13.5" stroke="#ffc9c9" stroke-width="1.4" stroke-linecap="round"/>`),
  '肥牛卷': S(`
    <ellipse cx="14" cy="18" rx="8" ry="5" fill="#c92a2a" stroke="#7d1414" stroke-width="1"/>
    <ellipse cx="14" cy="18" rx="5" ry="2.6" fill="#fff0eb"/>
    <ellipse cx="18.5" cy="13.5" rx="8" ry="5" fill="#d93838" stroke="#7d1414" stroke-width="1"/>
    <ellipse cx="18.5" cy="13.5" rx="5" ry="2.6" fill="#fff0eb"/>`),
  '羊肉': S(`
    <ellipse cx="15" cy="17.5" rx="9.5" ry="6" fill="#b82e2e" stroke="#731616" stroke-width="1.1"/>
    <path d="M8 15 C12 12, 20 12, 24 15" fill="none" stroke="#fff5f0" stroke-width="3" stroke-linecap="round"/>`),
  '鸡胸肉': S(`
    <path d="M7 18 C7 11, 14 7, 22 10 C26.5 12, 26.5 19, 21 23 C15 27, 7 24, 7 18 Z" fill="#f7b2ad" stroke="#c97771" stroke-width="1.2"/>
    <path d="M11 14 Q16 13 20 16" fill="none" stroke="#ffe8e6" stroke-width="1.8" stroke-linecap="round"/>`),
  '鸡腿': S(`
    <circle cx="7" cy="23.5" r="2.3" fill="#f8f9fa" stroke="#adb5bd" stroke-width="0.9"/>
    <circle cx="9.2" cy="25.5" r="2.3" fill="#f8f9fa" stroke="#adb5bd" stroke-width="0.9"/>
    <line x1="8.5" y1="24" x2="14" y2="18.5" stroke="#f8f9fa" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="19" cy="13.5" rx="8.5" ry="6.5" transform="rotate(-42 19 13.5)" fill="#e08e2b" stroke="#99580a" stroke-width="1.2"/>`),
  '鸡翅': S(`
    <path d="M6 16 C6 10, 14 8, 19 13 L26 9 C27.5 11, 25.5 18, 20 21 C14.5 24, 6 22, 6 16 Z" fill="#e08b34" stroke="#96510e" stroke-width="1.2"/>
    <line x1="12" y1="13" x2="13" y2="19" stroke="#854509" stroke-width="1.4" stroke-linecap="round"/>
    <line x1="16" y1="13.5" x2="17" y2="19.5" stroke="#854509" stroke-width="1.4" stroke-linecap="round"/>`),
  '鸡块': S(`
    <rect x="7" y="13" width="9.5" height="9" rx="3" fill="#e09138" stroke="#995811" stroke-width="1"/>
    <rect x="15.5" y="10" width="10" height="9.5" rx="3" fill="#eb9f46" stroke="#995811" stroke-width="1"/>
    <rect x="12" y="16.5" width="10" height="9" rx="3" fill="#d4812a" stroke="#995811" stroke-width="1"/>`),
  '鸡胗': S(`
    <path d="M8 17 C7 11, 14 9, 16 13 C18 9, 25 11, 24 17 C23 23, 9 23, 8 17 Z" fill="#8f2930" stroke="#571317" stroke-width="1.1"/>`),
  '鸭肉': S(`
    <path d="M7 18 C7 11, 15 8, 23 11 C26.5 13, 25.5 21, 20 24 C14 27, 7 24, 7 18 Z" fill="#c26a38" stroke="#7d3b16" stroke-width="1.2"/>`),
  '鸭血': S(`
    <rect x="7" y="9.5" width="18" height="14" rx="3" fill="#6e171c" stroke="#42090c" stroke-width="1.2"/>`),
  '腊肠': S(`
    <path d="M7 22 C11 14, 17 9, 24 7 C26 8.5, 25.5 11.5, 21 15.5 C16.5 19.5, 12 24, 9 25 C7 25.5, 6 23.8, 7 22 Z" fill="#9e2424" stroke="#5e1010" stroke-width="1.1"/>
    <circle cx="13" cy="18" r="1.2" fill="#ffe8d6"/><circle cx="17" cy="14" r="1.3" fill="#ffe8d6"/><circle cx="21" cy="11" r="1.1" fill="#ffe8d6"/>`),
  '培根': S(`
    <path d="M6 12 Q11 9 16 12 T26 12 L26 20 Q21 23 16 20 T6 20 Z" fill="#d94141" stroke="#8c1f1f" stroke-width="1.1"/>
    <path d="M6.5 15.5 Q11 12.5 16 15.5 T25.5 15.5" fill="none" stroke="#fff0e3" stroke-width="2.6"/>`),
  '火腿肠': S(`
    <rect x="5" y="12.5" width="22" height="7.5" rx="3.7" transform="rotate(-22 16 16)" fill="#ff8787" stroke="#c94444" stroke-width="1.1"/>`),
  '午餐肉': S(`
    <rect x="6.5" y="9.5" width="19" height="14" rx="3.2" fill="#ffa8a8" stroke="#c95b5b" stroke-width="1.1"/>
    <circle cx="12" cy="14.5" r="1" fill="#ffe3e3"/><circle cx="19" cy="18.5" r="1.1" fill="#ffe3e3"/>`),

  // ===== 水产海味（紫菜海带不再是鱼！） =====
  '鲈鱼': wholeFish('#9aa8b5', '#e9eff5', '#7b8a97'),
  '草鱼': wholeFish('#7f9482', '#dce6dd', '#627865'),
  '鲫鱼': wholeFish('#8d9499', '#e3e7ea', '#6e757a'),
  '黄鱼': wholeFish('#d49b35', '#ffe699', '#b87f1e'),
  '带鱼': S(`
    <polygon points="5,22 23,7 27,11 9,26" fill="#dee2e6" stroke="#868e96" stroke-width="1.1"/>
    <line x1="9" y1="22" x2="23" y2="10" stroke="#ffffff" stroke-width="1.6"/>`),
  '三文鱼': S(`
    <path d="M6 19 L11 10 L25 11 L24 22 Z" fill="#ff6b4a" stroke="#c93b1e" stroke-width="1.1"/>
    <path d="M10 19.5 L14 11 M15 20.2 L19 11.2 M20 21 L23.5 12" stroke="#ffe8e0" stroke-width="1.7" stroke-linecap="round"/>`),
  '虾': S(`
    <path d="M10 9 C21 5, 27 14, 22 22 C18 27, 10 26, 9 20 C12.5 21, 17 19, 17.5 15 C18 11.5, 13.5 10.5, 9.5 12 Z" fill="#ff6b4a" stroke="#c93818" stroke-width="1.1"/>
    <path d="M9 20 L5 24 L8 18 Z" fill="#c93818"/><circle cx="10.5" cy="10.2" r="1.2" fill="#212529"/>`),
  '大虾': S(`
    <path d="M10 8.5 C22 4.5, 27.5 14, 22 22.5 C18 27.5, 9.5 26.5, 8.5 20 C12.5 21, 17.5 19, 18 15 C18.5 11, 13.5 10, 9 11.5 Z" fill="#f04e23" stroke="#a62608" stroke-width="1.2"/>
    <path d="M8.5 20 L4.5 24.5 L7.5 18 Z" fill="#a62608"/><circle cx="10.5" cy="9.8" r="1.3" fill="#212529"/>`),
  '虾仁': S(`
    <path d="M11 10 C20 7, 25 14, 21 21 C17.5 25.5, 11 24.5, 10 19.5 C13 20, 16.5 18.5, 17 15.2 C17.5 12.2, 14 11, 10.5 12.5 Z" fill="#ffa8a8" stroke="#e05252" stroke-width="1.1"/>`),
  '虾皮': S(`
    <path d="M8 14 Q12 10 15 14 M16 19 Q20 15 23 19 M10 22 Q14 18 17 22" fill="none" stroke="#e8c39e" stroke-width="2.4" stroke-linecap="round"/>`),
  '花甲': S(`
    <path d="M6 21 C6 11, 26 11, 26 21 L19 25 L13 25 Z" fill="#e6ccb2" stroke="#9c7a5b" stroke-width="1.2"/>
    <path d="M16 24.5 L11 14 M16 24.5 L16 13 M16 24.5 L21 14" stroke="#b08968" stroke-width="1"/>`),
  '扇贝': S(`
    <path d="M5.5 20 C6 9.5, 26 9.5, 26.5 20 L20 25.5 L12 25.5 Z" fill="#f3d5b5" stroke="#a47551" stroke-width="1.2"/>
    <circle cx="15.5" cy="18.5" r="3.5" fill="#fffdf7"/><path d="M18 16.5 A3.5 3.5 0 1 1 16 21.5" fill="#ff793f"/>`),
  '鱿鱼': S(`
    <polygon points="16,4 24,14 8,14" fill="#f3e5ec" stroke="#b5899d" stroke-width="1.1"/>
    <rect x="11" y="13.5" width="10" height="7" rx="2" fill="#f8eff4" stroke="#b5899d" stroke-width="1.1"/>
    <path d="M12 20.5 L10 27 M15 20.5 L14.5 27.5 M17.5 20.5 L18 27.5 M20 20.5 L22 27" stroke="#d4a8bc" stroke-width="1.8" stroke-linecap="round"/>`),
  '螃蟹': S(`
    <ellipse cx="16" cy="18" rx="8.5" ry="6" fill="#f04e23" stroke="#a62608" stroke-width="1.2"/>
    <path d="M9 14 C6 10, 7 7, 10.5 8.5 M23 14 C26 10, 25 7, 21.5 8.5" fill="none" stroke="#f04e23" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M7.5 18 L4.5 17 M7.5 20.5 L5 22 M24.5 18 L27.5 17 M24.5 20.5 L27 22" stroke="#d9380f" stroke-width="1.8" stroke-linecap="round"/>`),
  '紫菜': S(`
    <rect x="6.5" y="7" width="19" height="18" rx="2" transform="rotate(-6 16 16)" fill="#243328" stroke="#121a14" stroke-width="1.2"/>
    <path d="M9 11 L22 10 M9.5 16 L22.5 15 M10 21 L21 20" stroke="#3e5444" stroke-width="1.1" stroke-linecap="round"/>`),
  '海带': S(`
    <path d="M6 16 C10 11, 22 11, 26 16 C22 21, 10 21, 6 16 Z" fill="#1f5233" stroke="#10301d" stroke-width="1.2"/>
    <ellipse cx="16" cy="16" rx="4.2" ry="5.5" fill="#2d6a4f" stroke="#10301d" stroke-width="1.1"/>`),

  // ===== 蛋奶豆制品（豆腐皮蛋不再是生鸡蛋！） =====
  '鸡蛋': S(`
    <path d="M16 5.5 C11 5.5, 7.5 12.5, 7.5 19 C7.5 24.2, 11.2 27.2, 16 27.2 C20.8 27.2, 24.5 24.2, 24.5 19 C24.5 12.5, 21 5.5, 16 5.5 Z" fill="#f7d5b1" stroke="#c2956b" stroke-width="1.2"/>
    <path d="M11.5 13 C12 10, 14 8.5, 15.5 8" fill="none" stroke="#fff3e6" stroke-width="1.8" stroke-linecap="round"/>`),
  '鹌鹑蛋': S(`
    <path d="M16 7 C11.8 7, 8.8 13, 8.8 18.8 C8.8 23.5, 12 26, 16 26 C20 26, 23.2 23.5, 23.2 18.8 C23.2 13, 20.2 7, 16 7 Z" fill="#f3ead8" stroke="#9c8c74" stroke-width="1.1"/>
    <circle cx="13" cy="14" r="1.5" fill="#6b5642"/><circle cx="18.5" cy="17" r="1.8" fill="#6b5642"/><circle cx="14" cy="21" r="1.4" fill="#6b5642"/><circle cx="18" cy="12" r="1.1" fill="#6b5642"/>`),
  '皮蛋': S(`
    <path d="M16 6 C11 6, 7.5 13, 7.5 19.2 C7.5 24.2, 11.2 27, 16 27 C20.8 27, 24.5 24.2, 24.5 19.2 C24.5 13, 21 6, 16 6 Z" fill="#362c28" stroke="#1c1614" stroke-width="1.2"/>
    <ellipse cx="16" cy="18.5" rx="5.2" ry="5.8" fill="#596e54" stroke="#8ea387" stroke-width="1"/>
    <circle cx="16" cy="18.5" r="2.4" fill="#354532"/>`),
  '咸鸭蛋': S(`
    <path d="M16 6 C11 6, 7.5 13, 7.5 19.2 C7.5 24.2, 11.2 27, 16 27 C20.8 27, 24.5 24.2, 24.5 19.2 C24.5 13, 21 6, 16 6 Z" fill="#f8fafc" stroke="#adb5bd" stroke-width="1.2"/>
    <circle cx="16" cy="18.5" r="5.3" fill="#ff6b00" stroke="#e8590c" stroke-width="1"/>`),
  '嫩豆腐': S(`
    <polygon points="16,7 26,12 16,17 6,12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.1"/>
    <polygon points="6,12 16,17 16,25.5 6,20.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>
    <polygon points="26,12 16,17 16,25.5 26,20.5" fill="#eef2f6" stroke="#cbd5e1" stroke-width="1.1"/>`),
  '豆腐': S(`
    <polygon points="16,7 26,12 16,17 6,12" fill="#fffdf7" stroke="#d4c8b4" stroke-width="1.1"/>
    <polygon points="6,12 16,17 16,25.5 6,20.5" fill="#f7f2e6" stroke="#d4c8b4" stroke-width="1.1"/>
    <polygon points="26,12 16,17 16,25.5 26,20.5" fill="#ede4d3" stroke="#d4c8b4" stroke-width="1.1"/>`),
  '老豆腐': S(`
    <rect x="6.5" y="8.5" width="19" height="15.5" rx="2.5" fill="#f5ebd2" stroke="#bfa980" stroke-width="1.2"/>
    <circle cx="11" cy="13" r="0.9" fill="#c9b38c"/><circle cx="17" cy="15" r="1" fill="#c9b38c"/><circle cx="21" cy="12.5" r="0.8" fill="#c9b38c"/><circle cx="13" cy="19.5" r="1" fill="#c9b38c"/><circle cx="20" cy="20" r="0.9" fill="#c9b38c"/>`),
  '豆干': S(`
    <rect x="6.5" y="8.5" width="19" height="15.5" rx="2.5" fill="#9c582b" stroke="#633212" stroke-width="1.2"/>
    <path d="M10 12 L22 20 M22 12 L10 20" stroke="#783f19" stroke-width="1.1"/>`),
  '豆腐皮': S(`
    <path d="M6 12 L22 8 L26 19 L10 23 Z" fill="#f7e4b2" stroke="#c9ae6f" stroke-width="1.1"/>
    <path d="M8 16 L24 12 L26 19 L10 23 Z" fill="#faecc7" stroke="#c9ae6f" stroke-width="1"/>`),
  '腐竹': S(`
    <path d="M6 21 L21 7 L24 10 L9 24 Z" fill="#e6b84c" stroke="#a87e22" stroke-width="1.1"/>
    <path d="M10 25 L25 11 L27.5 13.5 L12.5 27.5 Z" fill="#f2ca68" stroke="#a87e22" stroke-width="1.1"/>`),
  '牛奶': S(`
    <polygon points="10,10 16,5 22,10" fill="#74c0fc" stroke="#339af0" stroke-width="1.1"/>
    <rect x="9.5" y="10" width="13" height="17" rx="1.5" fill="#ffffff" stroke="#74c0fc" stroke-width="1.2"/>
    <rect x="9.5" y="15.5" width="13" height="5.5" fill="#4dabf7"/>`),
  '奶酪': S(`
    <polygon points="5,17 24,8 27,16 5,17" fill="#ffe066" stroke="#e09f00" stroke-width="1.1"/>
    <rect x="5" y="17" width="22" height="8" rx="1" fill="#ffd43b" stroke="#e09f00" stroke-width="1.1"/>
    <circle cx="12" cy="21" r="1.8" fill="#e09f00"/><circle cx="20" cy="20" r="1.4" fill="#e09f00"/>`),

  // ===== 主食干货 =====
  '米饭': powderBowl('#ffffff', '#4dabf7'),
  '大米': powderBowl('#fffdf7', '#adb5bd'),
  '糯米': powderBowl('#fff9e6', '#d99b66'),
  '面条': S(`
    <path d="M10 5 L10 27 M13 5 L13 27 M16 5 L16 27 M19 5 L19 27 M22 5 L22 27" stroke="#f5d47a" stroke-width="1.9" stroke-linecap="round"/>
    <rect x="8.5" y="14" width="15" height="4" rx="1" fill="#e03131"/>`),
  '河粉': S(`
    <path d="M8 9 Q16 6 24 10 M7 15 Q16 12 25 16 M8 21 Q16 18 24 22" fill="none" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
    <path d="M8 9 Q16 6 24 10 M7 15 Q16 12 25 16 M8 21 Q16 18 24 22" fill="none" stroke="#cbd5e1" stroke-width="0.8"/>`),
  '面粉': powderBowl('#ffffff', '#c9a679'),
  '馒头': S(`
    <path d="M5.5 21 C5.5 11, 26.5 11, 26.5 21 C26.5 24, 23 25.5, 16 25.5 C9 25.5, 5.5 24, 5.5 21 Z" fill="#fffdf9" stroke="#cfc6b8" stroke-width="1.2"/>`),
  '粉丝': S(`
    <ellipse cx="16" cy="16" rx="10" ry="6.5" transform="rotate(-25 16 16)" fill="none" stroke="#dee2e6" stroke-width="2.2"/>
    <ellipse cx="16" cy="16" rx="7" ry="4.5" transform="rotate(-25 16 16)" fill="none" stroke="#e9ecef" stroke-width="1.8"/>`),
  '年糕': S(`
    <ellipse cx="13" cy="18" rx="7.5" ry="4.8" transform="rotate(-20 13 18)" fill="#fffdf9" stroke="#c9c0b2" stroke-width="1.2"/>
    <ellipse cx="19" cy="14" rx="7.5" ry="4.8" transform="rotate(-20 19 14)" fill="#ffffff" stroke="#c9c0b2" stroke-width="1.2"/>`),
  '饺子皮': S(`
    <circle cx="14" cy="17" r="7.5" fill="#fffdf5" stroke="#d4c7b0" stroke-width="1.1"/>
    <circle cx="18.5" cy="14.5" r="7.5" fill="#ffffff" stroke="#d4c7b0" stroke-width="1.1"/>`),
  '花生米': S(`
    <ellipse cx="11.5" cy="18" rx="4.8" ry="3.4" transform="rotate(-25 11.5 18)" fill="#b84a39" stroke="#7d281c" stroke-width="1"/>
    <ellipse cx="20" cy="19" rx="4.8" ry="3.4" transform="rotate(20 20 19)" fill="#c95644" stroke="#7d281c" stroke-width="1"/>
    <ellipse cx="16" cy="12" rx="4.8" ry="3.4" transform="rotate(8 16 12)" fill="#b84a39" stroke="#7d281c" stroke-width="1"/>`),
  '腰果': S(`
    <path d="M10 12 C15 7, 24 11, 22 19 C20.5 24, 13 24, 12 19.5 C15 19.5, 17 17.5, 16.5 15 C16 12.5, 12 14, 10 12 Z" fill="#f3cfa4" stroke="#b88b58" stroke-width="1.2"/>`),
  '松子': S(`
    <ellipse cx="12" cy="18" rx="4" ry="2.4" transform="rotate(-35 12 18)" fill="#f5deb3" stroke="#b89758" stroke-width="1"/>
    <ellipse cx="19.5" cy="18.5" rx="4" ry="2.4" transform="rotate(25 19.5 18.5)" fill="#f5deb3" stroke="#b89758" stroke-width="1"/>
    <ellipse cx="16" cy="12" rx="4" ry="2.4" transform="rotate(80 16 12)" fill="#f5deb3" stroke="#b89758" stroke-width="1"/>`),
  '红枣': S(`
    <ellipse cx="12.5" cy="17" rx="5.5" ry="7.2" transform="rotate(-15 12.5 17)" fill="#a61e22" stroke="#660d10" stroke-width="1.1"/>
    <ellipse cx="20" cy="16.5" rx="5.2" ry="6.8" transform="rotate(15 20 16.5)" fill="#bd282d" stroke="#660d10" stroke-width="1.1"/>`),
  '枸杞': S(`
    <ellipse cx="11" cy="18" rx="4.5" ry="2.2" transform="rotate(-35 11 18)" fill="#e03131"/>
    <ellipse cx="19.5" cy="19" rx="4.5" ry="2.2" transform="rotate(25 19.5 19)" fill="#f03e3e"/>
    <ellipse cx="16" cy="11.5" rx="4.5" ry="2.2" transform="rotate(10 16 11.5)" fill="#e03131"/>`),
  '莲子': S(`
    <ellipse cx="12" cy="18" rx="4.5" ry="3.8" fill="#fff9db" stroke="#d4c38c" stroke-width="1"/>
    <ellipse cx="20" cy="16" rx="4.5" ry="3.8" fill="#fff9db" stroke="#d4c38c" stroke-width="1"/>`),
  '可乐': S(`
    <rect x="9.5" y="6" width="13" height="20.5" rx="2.5" fill="#e03131" stroke="#991b1b" stroke-width="1.1"/>
    <ellipse cx="16" cy="6" rx="6" ry="1.4" fill="#dee2e6"/>
    <path d="M9.8 15 Q16 12 22.2 16" fill="none" stroke="#ffffff" stroke-width="2.2"/>`),
  '啤酒': S(`
    <rect x="8" y="10" width="13" height="17" rx="2" fill="#fcc419" stroke="#d98200" stroke-width="1.1"/>
    <path d="M21 13 L24.5 13 C25.5 13, 25.5 22, 24.5 22 L21 22" fill="none" stroke="#d98200" stroke-width="2.2"/>
    <path d="M7.5 10 C7.5 6.5, 12 6, 14 7.5 C16 5.5, 21.5 6.5, 21.5 10 Z" fill="#ffffff"/>`),

  // ===== 水果 =====
  '苹果': S(`<circle cx="16" cy="18" r="9.5" fill="#f03e3e" stroke="#ad1f1f" stroke-width="1.1"/><path d="M16 8.5 L17 5" stroke="#6b4423" stroke-width="2" stroke-linecap="round"/><ellipse cx="19.5" cy="6.8" rx="3" ry="1.5" transform="rotate(-20 19.5 6.8)" fill="#40c057"/>`),
  '香蕉': S(`<path d="M7 21 C12 25, 23 21, 25 9 C22 16, 14 19, 7 18 Z" fill="#ffd43b" stroke="#d99b00" stroke-width="1.2"/>`),
  '橙子': S(`<circle cx="16" cy="17.5" r="9.5" fill="#ff922b" stroke="#d96500" stroke-width="1.1"/><ellipse cx="18.5" cy="7" rx="3" ry="1.5" fill="#40c057"/>`),
  '柠檬': S(`<ellipse cx="16" cy="16.5" rx="10.5" ry="7.8" transform="rotate(-22 16 16.5)" fill="#ffe066" stroke="#d9a300" stroke-width="1.2"/>`),
  '梨': S(`<path d="M16 6.5 C13 6.5, 12 10, 11 13 C8.5 15.5, 8 24, 16 26.5 C24 24, 23.5 15.5, 21 13 C20 10, 19 6.5, 16 6.5 Z" fill="#e9e36e" stroke="#b5ab2f" stroke-width="1.1"/>`),
  '葡萄': S(`<circle cx="12.5" cy="13" r="3.6" fill="#845ef7"/><circle cx="19.5" cy="13" r="3.6" fill="#7950f2"/><circle cx="16" cy="17.5" r="3.6" fill="#7048e8"/><circle cx="12.5" cy="21" r="3.4" fill="#6741d9"/><circle cx="19.5" cy="21" r="3.4" fill="#6741d9"/><circle cx="16" cy="25" r="3.3" fill="#5f3dc4"/><path d="M16 9 L16 5.5" stroke="#37b24d" stroke-width="2" stroke-linecap="round"/>`),
  '西瓜': S(`<path d="M5 13 A11.5 11.5 0 0 0 27 13 Z" fill="#fa5252" stroke="#2f9e44" stroke-width="2.8"/><circle cx="12.5" cy="17" r="1" fill="#212529"/><circle cx="16" cy="19" r="1" fill="#212529"/><circle cx="19.5" cy="17" r="1" fill="#212529"/>`),
  '草莓': S(`<path d="M9 12 C9 7.5, 23 7.5, 23 12 C23 19, 18.5 26, 16 26.5 C13.5 26, 9 19, 9 12 Z" fill="#f03e3e" stroke="#ad1d1d" stroke-width="1.1"/><path d="M11 8.5 L16 10.5 L21 8.5 L16 6 Z" fill="#37b24d"/><circle cx="13.5" cy="15" r="0.9" fill="#ffe066"/><circle cx="18.5" cy="15" r="0.9" fill="#ffe066"/><circle cx="16" cy="20" r="0.9" fill="#ffe066"/>`),
  '猕猴桃': S(`<circle cx="16" cy="16.5" r="9.5" fill="#74b816" stroke="#8d6239" stroke-width="2.4"/><ellipse cx="16" cy="16.5" rx="3.8" ry="2.8" fill="#f4fce3"/>`),
  '芒果': S(`<path d="M8 21 C7 13, 14 6, 22 8 C26 9.5, 25 19, 18 24 C12 27.5, 8.5 24.5, 8 21 Z" fill="#fab005" stroke="#d97706" stroke-width="1.1"/>`),
  '菠萝': S(`<ellipse cx="16" cy="19" rx="7.8" ry="8" fill="#fab005" stroke="#c27800" stroke-width="1.1"/><path d="M12 10 L10 5 M16 10.5 L16 4 M20 10 L22 5" stroke="#2f9e44" stroke-width="2.2" stroke-linecap="round"/>`),
  '桃子': S(`<path d="M16 8 C11 5.5, 6.5 10, 7 16.5 C7.5 22.5, 13.5 26, 16 27 C18.5 26, 24.5 22.5, 25 16.5 C25.5 10, 21 5.5, 16 8 Z" fill="#ffa8a8" stroke="#e05263" stroke-width="1.1"/>`),

  // ===== 调料与油类（瓶瓶罐罐清晰区分） =====
  '盐': S(`
    <rect x="10.5" y="5" width="11" height="4" rx="1.6" fill="#4dabf7"/>
    <rect x="9" y="9" width="14" height="18" rx="3" fill="#f8fafc" stroke="#adb5bd" stroke-width="1.1"/>
    <rect x="10.2" y="16" width="11.6" height="9.8" rx="2" fill="#ffffff"/>
    <text x="16" y="22.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="#339af0">盐</text>`),
  '白糖': S(`
    <rect x="10.5" y="5" width="11" height="4" rx="1.6" fill="#f783ac"/>
    <rect x="9" y="9" width="14" height="18" rx="3" fill="#fff9fb" stroke="#d0bfff" stroke-width="1.1"/>
    <text x="16" y="22" text-anchor="middle" font-size="7.5" font-weight="700" fill="#e64980">糖</text>`),
  '冰糖': S(`
    <polygon points="8,21 10,14 16,13 17,20 12,24" fill="#fff4d6" stroke="#d4a853" stroke-width="1.1"/>
    <polygon points="15,22 17,15 23.5,15.5 24.5,22 19,25" fill="#ffe8b3" stroke="#d4a853" stroke-width="1.1"/>`),
  '红糖': powderBowl('#7d3218', '#e6ccb2'),
  '生抽': bottle('#a8581b', '#f59f00', '#fff3bf'),
  '老抽': bottle('#361809', '#c92a2a', '#ffd8a8'),
  '蚝油': bottle('#4d2410', '#d9480f', '#b2f2bb'),
  '蒸鱼豉油': bottle('#8c4614', '#1c7ed6', '#d0ebff'),
  '香醋': bottle('#4a2518', '#ae3ec9', '#f3d9fa'),
  '陈醋': bottle('#381a10', '#862e9c', '#eebefa'),
  '白醋': bottle('#e7f5ff', '#37b24d', '#d3f9d8'),
  '料酒': bottle('#d98a26', '#e03131', '#ffe066'),
  '食用油': bottle('#fcc419', '#e67700', '#fff9db'),
  '香油': bottle('#b86b1b', '#c92a2a', '#ffe8cc'),
  '辣椒油': jar('#d92b18', '#8f190c', '#ffd43b'),
  '花椒油': bottle('#94b82d', '#2b8a3e', '#e9fac8'),
  '橄榄油': bottle('#82a829', '#2b6e1b', '#e9fac8'),
  '猪油': powderBowl('#ffffff', '#ced4da'),
  '黄油': S(`<ellipse cx="16" cy="21" rx="11.5" ry="4.5" fill="#e9ecef" stroke="#adb5bd" stroke-width="1"/><rect x="9" y="12.5" width="14" height="7.5" rx="1.5" fill="#ffe066" stroke="#d99b00" stroke-width="1.1"/>`),
  '鸡精': S(`<rect x="8.5" y="6.5" width="15" height="19.5" rx="2.5" fill="#ffe066" stroke="#d99b00" stroke-width="1.1"/><circle cx="16" cy="16.5" r="4.5" fill="#fff9db"/><text x="16" y="19" text-anchor="middle" font-size="6.8" font-weight="700" fill="#d97706">鲜</text>`),
  '淀粉': powderBowl('#ffffff', '#e8aa6d'),
  '豆瓣酱': jar('#b01e12', '#d9480f', '#ff922b'),
  '甜面酱': jar('#421d0f', '#c97a2b'),
  '黄豆酱': jar('#b56e1d', '#e67700', '#ffe066'),
  '番茄酱': jar('#e03131', '#2f9e44'),
  '芝麻酱': jar('#bfa074', '#8c683e'),
  '剁椒': jar('#e02819', '#c92a2a', '#ffec99'),
  '腐乳': jar('#a82820', '#e09f3e'),
  '豆豉': S(`<circle cx="11" cy="19" r="3" fill="#2b2422"/><circle cx="17" cy="20" r="3" fill="#1f1a18"/><circle cx="21" cy="16" r="2.8" fill="#2b2422"/><circle cx="14.5" cy="14" r="3" fill="#1f1a18"/>`),
  '火锅底料': S(`<rect x="7" y="9" width="18" height="15" rx="3" fill="#b81d13" stroke="#730d07" stroke-width="1.2"/><circle cx="12.5" cy="14" r="1.5" fill="#ff922b"/><circle cx="19" cy="18.5" r="1.6" fill="#ffd43b"/>`),
  '咖喱块': S(`<rect x="6.5" y="9" width="19" height="15" rx="2.5" fill="#c98a18" stroke="#855808" stroke-width="1.2"/><line x1="16" y1="9" x2="16" y2="24" stroke="#855808" stroke-width="1.2"/><line x1="6.5" y1="16.5" x2="25.5" y2="16.5" stroke="#855808" stroke-width="1.2"/>`),
  '胡椒粉': jar('#a89f91', '#495057', '#dee2e6'),
  '花椒粉': jar('#8f513b', '#702c16', '#e6ccb2'),
  '五香粉': jar('#8c5a32', '#5c3718', '#e3c7a6'),
  '孜然': S(`<ellipse cx="11" cy="18" rx="3.6" ry="1.3" transform="rotate(-30 11 18)" fill="#8c6239"/><ellipse cx="18.5" cy="19.5" rx="3.6" ry="1.3" transform="rotate(20 18.5 19.5)" fill="#8c6239"/><ellipse cx="15.5" cy="13.5" rx="3.6" ry="1.3" transform="rotate(65 15.5 13.5)" fill="#8c6239"/><ellipse cx="20.5" cy="14" rx="3.4" ry="1.2" transform="rotate(-15 20.5 14)" fill="#a47548"/>`),
  '辣椒面': powderBowl('#d92b18', '#e9ecef'),
  '白芝麻': S(`<ellipse cx="12" cy="18" rx="2.5" ry="1.5" transform="rotate(-25 12 18)" fill="#fff3cc" stroke="#cfb87c" stroke-width="0.8"/><ellipse cx="18.5" cy="19" rx="2.5" ry="1.5" transform="rotate(30 18.5 19)" fill="#fff3cc" stroke="#cfb87c" stroke-width="0.8"/><ellipse cx="16" cy="13.5" rx="2.5" ry="1.5" transform="rotate(10 16 13.5)" fill="#fff3cc" stroke="#cfb87c" stroke-width="0.8"/>`),
  '花椒': S(`
    <circle cx="11.5" cy="18.5" r="4" fill="#8f2937"/><circle cx="12.2" cy="18" r="1.7" fill="#1c1917"/>
    <circle cx="19.5" cy="19" r="3.8" fill="#a13040"/><circle cx="19" cy="18.5" r="1.6" fill="#1c1917"/>
    <circle cx="15.8" cy="12" r="3.8" fill="#8f2937"/><circle cx="16.2" cy="12.4" r="1.6" fill="#1c1917"/>`),
  '八角': S(`
    <g transform="translate(16 16)" fill="#7d4420" stroke="#4d260d" stroke-width="0.9">
      <ellipse rx="2.3" ry="9"/><ellipse rx="2.3" ry="9" transform="rotate(45)"/><ellipse rx="2.3" ry="9" transform="rotate(90)"/><ellipse rx="2.3" ry="9" transform="rotate(135)"/>
      <circle r="2.5" fill="#a65e2e"/>
    </g>`),
  '桂皮': S(`
    <path d="M7 22 L20 8 C22.5 7.5, 25 10, 24.5 12.5 L11.5 26 Z" fill="#9c5a2e" stroke="#5e3214" stroke-width="1.1"/>
    <circle cx="9.2" cy="24" r="2.3" fill="#703d19"/>`),
  '香叶': S(`
    <path d="M8 23 C9 13, 16 7, 24 7 C23 16, 17 22, 8 23 Z" fill="#84a955" stroke="#4f6d2a" stroke-width="1.1"/>
    <path d="M7 24 L21 10" stroke="#dce8c8" stroke-width="1.2" stroke-linecap="round"/>`),
  '陈皮': S(`
    <path d="M7 18 C8 11, 16 8, 22 12 C18 15, 16 21, 18 25 C11 25, 7 22, 7 18 Z" fill="#c96b1e" stroke="#854009" stroke-width="1.1"/>`),

  // ===== 汤水 =====
  '清水': S(`<path d="M16 5 C16 5, 8 14.5, 8 20 C8 24.4, 11.6 27.5, 16 27.5 C20.4 27.5, 24 24.4, 24 20 C24 14.5, 16 5, 16 5 Z" fill="#74c0fc" stroke="#228be6" stroke-width="1.1"/><path d="M12 18 A5 5 0 0 0 13 23" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>`),
  '开水': S(`<path d="M16 7 C16 7, 9 15, 9 20 C9 24, 12.1 27, 16 27 C19.9 27, 23 24, 23 20 C23 15, 16 7, 16 7 Z" fill="#ff8787" stroke="#e03131" stroke-width="1.1"/><path d="M12 4 Q11 2 12.5 1 M19 4 Q18 2 19.5 1" fill="none" stroke="#adb5bd" stroke-width="1.5" stroke-linecap="round"/>`),
  '温开水': S(`<path d="M16 6 C16 6, 8.5 14.8, 8.5 20 C8.5 24.2, 11.8 27.2, 16 27.2 C20.2 27.2, 23.5 24.2, 23.5 20 C23.5 14.8, 16 6, 16 6 Z" fill="#66d9e8" stroke="#15aabf" stroke-width="1.1"/>`),
  '高汤': powderBowl('#ffd43b', '#d97724'),
};

// 智能词根回退：即使用户自己新建了“彩椒”“土鸡蛋”“黑猪肉”“鲜虾仁”“草菇”等新词，也能自动匹配对应品类图标
const KEYWORD_FALLBACKS = [
  [/红椒|红彩椒|红甜椒/, '红椒'],
  [/黄椒|黄彩椒/, '黄椒'],
  [/青椒|甜椒|柿子椒/, '青椒'],
  [/尖椒|线椒|杭椒|青辣椒/, '尖椒'],
  [/小米辣|朝天椒|红辣椒|指天椒/, '小米辣'],
  [/干辣椒/, '干辣椒'],
  [/剁椒|辣椒酱/, '剁椒'],
  [/泡椒/, '泡椒'],
  [/番茄|西红柿/, '番茄'],
  [/土豆|马铃薯/, '土豆'],
  [/红薯|地瓜|紫薯/, '红薯'],
  [/芋/, '芋头'],
  [/洋葱/, '洋葱'],
  [/茄/, '茄子'],
  [/黄瓜|青瓜/, '黄瓜'],
  [/丝瓜/, '丝瓜'],
  [/苦瓜/, '苦瓜'],
  [/冬瓜/, '冬瓜'],
  [/南瓜/, '南瓜'],
  [/西葫芦/, '西葫芦'],
  [/胡萝卜/, '胡萝卜'],
  [/萝卜/, '白萝卜'],
  [/娃娃菜/, '娃娃菜'],
  [/白菜/, '白菜'],
  [/包菜|圆白菜|卷心菜|甘蓝/, '包菜'],
  [/西兰花/, '西兰花'],
  [/花菜|菜花/, '花菜'],
  [/菠菜/, '菠菜'],
  [/生菜/, '生菜'],
  [/油麦菜/, '油麦菜'],
  [/空心菜|通菜/, '空心菜'],
  [/韭/, '韭菜'],
  [/蒜薹|蒜苔|蒜苗/, '蒜薹'],
  [/芹/, '芹菜'],
  [/莴笋|莴苣/, '莴笋'],
  [/芦笋/, '芦笋'],
  [/茭白/, '茭白'],
  [/笋/, '竹笋'],
  [/藕/, '莲藕'],
  [/山药/, '山药'],
  [/玉米/, '玉米'],
  [/豆芽/, '豆芽'],
  [/荷兰豆/, '荷兰豆'],
  [/毛豆/, '毛豆'],
  [/豌豆|青豆/, '豌豆'],
  [/豆角|四季豆|扁豆|豇豆/, '四季豆'],
  [/秋葵/, '秋葵'],
  [/青菜|上海青|油菜|菜心|芥兰|茼蒿|苋菜/, '青菜'],
  [/金针菇/, '金针菇'],
  [/杏鲍菇/, '杏鲍菇'],
  [/香菇|冬菇/, '香菇'],
  [/木耳/, '木耳'],
  [/银耳|雪耳/, '银耳'],
  [/口菇|蘑菇|白玉菇|蟹味菇|草菇/, '口菇'],
  [/菇/, '平菇'],
  [/五花肉/, '五花肉'],
  [/腊肉|咸肉/, '腊肉'],
  [/腊肠|香肠/, '腊肠'],
  [/排骨/, '排骨'],
  [/猪蹄|猪脚/, '猪蹄'],
  [/肉末|肉糜|肉馅/, '肉末'],
  [/牛腩/, '牛腩'],
  [/肥牛/, '肥牛卷'],
  [/牛/, '牛肉'],
  [/羊/, '羊肉'],
  [/鸡翅/, '鸡翅'],
  [/鸡腿/, '鸡腿'],
  [/鸡胸/, '鸡胸肉'],
  [/鸡/, '鸡块'],
  [/鸭血|猪血|血/, '鸭血'],
  [/鸭|鹅/, '鸭肉'],
  [/肝|腰|肚|胗|肠/, '猪肝'],
  [/培根/, '培根'],
  [/火腿|午餐肉/, '午餐肉'],
  [/肉/, '猪肉'],
  [/虾仁/, '虾仁'],
  [/虾皮|虾米/, '虾皮'],
  [/虾/, '大虾'],
  [/三文鱼/, '三文鱼'],
  [/带鱼/, '带鱼'],
  [/黄鱼/, '黄鱼'],
  [/鱼/, '鲈鱼'],
  [/蟹/, '螃蟹'],
  [/扇贝|瑶柱|干贝/, '扇贝'],
  [/花甲|蛤蜊|蛏|螺|蚌/, '花甲'],
  [/鱿鱼|墨鱼|章鱼|八爪鱼/, '鱿鱼'],
  [/紫菜|海苔/, '紫菜'],
  [/海带|裙带菜/, '海带'],
  [/皮蛋|松花蛋/, '皮蛋'],
  [/咸蛋|咸鸭蛋/, '咸鸭蛋'],
  [/鹌鹑蛋/, '鹌鹑蛋'],
  [/蛋/, '鸡蛋'],
  [/豆干|香干/, '豆干'],
  [/豆腐皮|千张|百叶/, '豆腐皮'],
  [/腐竹/, '腐竹'],
  [/老豆腐|北豆腐|冻豆腐/, '老豆腐'],
  [/豆腐/, '嫩豆腐'],
  [/奶酪|芝士/, '奶酪'],
  [/奶/, '牛奶'],
  [/大葱/, '大葱'],
  [/葱/, '小葱'],
  [/姜/, '姜'],
  [/蒜/, '蒜'],
  [/香菜|芫荽/, '香菜'],
  [/老抽/, '老抽'],
  [/蚝油/, '蚝油'],
  [/豉油/, '蒸鱼豉油'],
  [/生抽|酱油/, '生抽'],
  [/白醋/, '白醋'],
  [/醋/, '香醋'],
  [/料酒|黄酒|米酒/, '料酒'],
  [/辣椒油|红油/, '辣椒油'],
  [/香油|麻油/, '香油'],
  [/黄油/, '黄油'],
  [/猪油/, '猪油'],
  [/油/, '食用油'],
  [/豆瓣/, '豆瓣酱'],
  [/甜面酱/, '甜面酱'],
  [/番茄酱/, '番茄酱'],
  [/芝麻酱|花生酱/, '芝麻酱'],
  [/酱/, '黄豆酱'],
  [/冰糖/, '冰糖'],
  [/红糖/, '红糖'],
  [/糖/, '白糖'],
  [/盐/, '盐'],
  [/淀粉|生粉/, '淀粉'],
  [/花椒/, '花椒'],
  [/八角|大料/, '八角'],
  [/桂皮/, '桂皮'],
  [/香叶/, '香叶'],
  [/芝麻/, '白芝麻'],
  [/咖喱/, '咖喱块'],
  [/面条|挂面|拉面|乌冬|意面/, '面条'],
  [/粉/, '粉丝'],
  [/年糕/, '年糕'],
  [/饭|米/, '米饭'],
  [/水/, '清水'],
];

const CAT_DEFAULT = {
  season: '盐', oil: '食用油', aromatic: '蒜', veg: '青菜', mushroom: '香菇',
  meat: '猪肉', sea: '鲈鱼', egg: '鸡蛋', staple: '米饭', fruit: '苹果', other: '清水',
};

export function getIngredientSvg(name, cat = 'other') {
  if (ICONS[name]) return ICONS[name];
  for (const [re, target] of KEYWORD_FALLBACKS) {
    if (re.test(name) && ICONS[target]) return ICONS[target];
  }
  return ICONS[CAT_DEFAULT[cat]] || ICONS['青菜'];
}
