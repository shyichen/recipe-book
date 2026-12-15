// 40 道内置家常菜专属矢量示意图 + 自定义新菜智能拼盘示意图
// 纯本地 SVG 生成，零网络请求、离线可用、Retina 高清

function rng(seed) {
  let s = 0;
  for (let i = 0; i < seed.length; i++) s = (s * 131 + seed.charCodeAt(i)) >>> 0;
  if (!s) s = 123456789;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17; s >>>= 0;
    s ^= s << 5; s >>>= 0;
    return (s >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

const BG_PALETTES = {
  warm: ['#fdf4e8', '#f1dcc4', '#e5c9a8'],
  spicy: ['#fceee7', '#efd0c0', '#e2b6a0'],
  fresh: ['#f2f8ef', '#dbead4', '#c3dbb9'],
  soup: ['#eff5f9', '#d8e6f0', '#bfd3e2'],
  gold: ['#fef7e4', '#f2e1b6', '#e3ca8e'],
  sea: ['#eef7f8', '#d4eaee', '#b8d8de'],
};

function wrapSvg(mood, vesselAndFood, extras = '') {
  const [c1, c2, mat] = BG_PALETTES[mood] || BG_PALETTES.warm;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
    <radialGradient id="glaze" cx="38%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.38"/>
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.12"/>
    </radialGradient>
  </defs>
  <rect width="320" height="240" fill="url(#bg)"/>
  <circle cx="42" cy="34" r="78" fill="#ffffff" opacity="0.24"/>
  <path d="M0 188 Q160 172 320 194 L320 240 L0 240 Z" fill="${mat}" opacity="0.35"/>
  ${ chopsticks() }
  ${vesselAndFood}
  ${extras}
</svg>`;
}

function chopsticks() {
  return `<g opacity="0.55">
    <line x1="236" y1="226" x2="312" y2="174" stroke="#8d5b3c" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="246" y1="233" x2="316" y2="185" stroke="#a46d4b" stroke-width="4.5" stroke-linecap="round"/>
  </g>`;
}

function steam() {
  return `<g fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.55">
    <path d="M132 52 C126 42, 138 34, 132 24"/>
    <path d="M160 46 C154 36, 166 28, 160 18"/>
    <path d="M188 52 C182 42, 194 34, 188 24"/>
  </g>`;
}

// ---------- 器皿 ----------
function plate(inner = '#fffdf9', rim = '#f3ece2', ringColor = '#e4d9ca') {
  return `<ellipse cx="164" cy="129" rx="86" ry="83" fill="#3d2718" opacity="0.13"/>
  <circle cx="160" cy="120" r="84" fill="${rim}" stroke="#ffffff" stroke-width="2"/>
  <circle cx="160" cy="120" r="69" fill="${inner}" stroke="${ringColor}" stroke-width="1.5"/>`;
}

function blueRimPlate() {
  return `<ellipse cx="164" cy="129" rx="86" ry="83" fill="#233245" opacity="0.13"/>
  <circle cx="160" cy="120" r="84" fill="#fbfdff" stroke="#ffffff" stroke-width="2"/>
  <circle cx="160" cy="120" r="79" fill="none" stroke="#4f7cac" stroke-width="2" opacity="0.65"/>
  <circle cx="160" cy="120" r="68" fill="#ffffff" stroke="#bfd2e6" stroke-width="1.5"/>`;
}

function ovalPlate() {
  return `<ellipse cx="164" cy="129" rx="98" ry="69" fill="#3d2718" opacity="0.13"/>
  <ellipse cx="160" cy="120" rx="96" ry="67" fill="#fcfaf6" stroke="#ffffff" stroke-width="2"/>
  <ellipse cx="160" cy="120" rx="81" ry="54" fill="#fffefb" stroke="#e4dcd0" stroke-width="1.5"/>`;
}

function darkBowl(sauceColor = '') {
  return `<ellipse cx="164" cy="130" rx="85" ry="82" fill="#231812" opacity="0.22"/>
  <circle cx="160" cy="120" r="82" fill="#3a3330" stroke="#574d48" stroke-width="2.5"/>
  <circle cx="160" cy="120" r="71" fill="#282321"/>
  ${sauceColor ? `<circle cx="160" cy="120" r="66" fill="${sauceColor}"/>` : ''}`;
}

function soupBowl(broth = '#f9ebc8', rimLine = '#7aa1bd') {
  return `<ellipse cx="164" cy="130" rx="84" ry="81" fill="#24303c" opacity="0.15"/>
  <circle cx="160" cy="120" r="82" fill="#fcfdfe" stroke="#ffffff" stroke-width="2"/>
  <circle cx="160" cy="120" r="76" fill="none" stroke="${rimLine}" stroke-width="1.8" opacity="0.6"/>
  <circle cx="160" cy="120" r="68" fill="${broth}"/>
  <path d="M112 84 A56 56 0 0 1 196 76" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.45"/>`;
}

function claypot(broth = '#b85d28') {
  return `<ellipse cx="164" cy="131" rx="88" ry="83" fill="#24160e" opacity="0.24"/>
  <path d="M66 104 Q54 120 66 136 L82 132 L82 108 Z" fill="#3b2f2a" stroke="#594840" stroke-width="2"/>
  <path d="M254 104 Q266 120 254 136 L238 132 L238 108 Z" fill="#3b2f2a" stroke="#594840" stroke-width="2"/>
  <circle cx="160" cy="120" r="81" fill="#43352f" stroke="#655249" stroke-width="3"/>
  <circle cx="160" cy="120" r="69" fill="#2a201c"/>
  <circle cx="160" cy="120" r="65" fill="${broth}"/>`;
}

function saucePool(color, rx = 56, ry = 52, op = 0.85) {
  return `<ellipse cx="160" cy="121" rx="${rx}" ry="${ry}" fill="${color}" opacity="${op}"/>`;
}

function glossOverlay(r = 62) {
  return `<circle cx="160" cy="120" r="${r}" fill="url(#glaze)" pointer-events="none"/>`;
}

// ---------- 食材与点缀元件 ----------
function scallions(rand, n = 12, spread = 46) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * spread;
    const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d);
    s += `<circle cx="${x}" cy="${y}" r="3.4" fill="#2e9e44"/><circle cx="${x}" cy="${y}" r="1.4" fill="#b2f2bb"/>`;
  }
  return s;
}

function sesame(rand, n = 18, spread = 44) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * spread;
    const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d), rot = Math.round(rand() * 180);
    s += `<ellipse cx="${x}" cy="${y}" rx="2.1" ry="1.1" transform="rotate(${rot} ${x} ${y})" fill="#fff9db"/>`;
  }
  return s;
}

function chiliRings(rand, n = 8, spread = 46, dried = false) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * spread;
    const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d), rot = Math.round(rand() * 180);
    if (dried) {
      s += `<rect x="${f(x - 7)}" y="${f(y - 3)}" width="14" height="6" rx="2.5" transform="rotate(${rot} ${x} ${y})" fill="#9e1c1c" stroke="#6e1010" stroke-width="0.8"/>`;
    } else {
      s += `<circle cx="${x}" cy="${y}" r="4.2" fill="#e03131"/><circle cx="${x}" cy="${y}" r="1.8" fill="#ffc9c9"/>`;
    }
  }
  return s;
}

function garlicBits(rand, n = 14, spread = 44, golden = false) {
  const c = golden ? '#f0b429' : '#fff9e6';
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * spread;
    const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d);
    s += `<circle cx="${x}" cy="${y}" r="${f(1.8 + rand() * 1.4)}" fill="${c}"/>`;
  }
  return s;
}

function eggPuff(x, y, scale = 1, rot = 0) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${scale})">
    <path d="M-16 -4 C-18 -14, -4 -18, 4 -12 C14 -16, 22 -6, 16 4 C20 13, 6 18, -3 12 C-13 16, -20 6, -16 -4 Z" fill="#ffca28" stroke="#f59f00" stroke-width="1"/>
    <path d="M-8 -6 C-3 -11, 6 -9, 9 -3" fill="none" stroke="#fff3bf" stroke-width="2.5" stroke-linecap="round"/>
  </g>`;
}

function tomatoWedge(x, y, rot = 0, scale = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${scale})">
    <path d="M-15 -6 A16 14 0 0 0 15 -6 L4 11 Q0 14 -4 11 Z" fill="#e03131" stroke="#c92a2a" stroke-width="1"/>
    <path d="M-11 -4 A12 10 0 0 0 11 -4 Z" fill="#ff6b6b"/>
    <circle cx="-4" cy="-2" r="1.4" fill="#ffe066"/><circle cx="4" cy="-2" r="1.4" fill="#ffe066"/>
  </g>`;
}

function strips(rand, count, palette, len = 34, w = 5.5, spread = 42) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * spread;
    const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d);
    const rot = Math.round(rand() * 180);
    const col = palette[i % palette.length];
    const bend = f((rand() - 0.5) * 12);
    s += `<path d="M${f(-len / 2)} 0 Q0 ${bend} ${f(len / 2)} 0" transform="translate(${x} ${y}) rotate(${rot})" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  }
  return s;
}

function prawn(x, y, rot = 0, color = '#ff6b4a', deep = '#d9480f') {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">
    <path d="M-14 -10 C4 -18, 20 -4, 12 12 C7 20, -4 20, -8 12 C-3 13, 3 10, 4 4 C5 -2, -3 -6, -12 -3 Z" fill="${color}" stroke="${deep}" stroke-width="1.2"/>
    <path d="M-8 12 L-15 18 L-10 9 Z" fill="${deep}"/>
    <path d="M-2 -10 Q3 -6 6 -1 M4 -3 Q8 1 9 5" fill="none" stroke="#ffd8cc" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="-11" cy="-7" r="1.5" fill="#212529"/>
  </g>`;
}

function braisedCube(x, y, rot = 0, withBone = false) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">
    ${withBone ? '<rect x="-18" y="-4" width="36" height="8" rx="3.5" fill="#f8f0e3" stroke="#d6c7b2" stroke-width="1"/>' : ''}
    <rect x="-13" y="-11" width="26" height="22" rx="6" fill="#8d2d19" stroke="#5c190c" stroke-width="1"/>
    <rect x="-12" y="-10" width="24" height="6" rx="3" fill="#b84a27"/>
    <rect x="-11" y="-4" width="22" height="3.2" fill="#f3d5b5" opacity="0.65"/>
    <path d="M-7 -7 L4 -7" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
  </g>`;
}

function ringCoords(n, r, offsetAngle = 0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = offsetAngle + (i / n) * Math.PI * 2;
    out.push([160 + Math.cos(a) * r, 120 + Math.sin(a) * r, Math.round((a * 180) / Math.PI)]);
  }
  return out;
}

function broccoliFloret(x, y, rot = 0) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">
    <path d="M-3 2 L-1 13 L4 13 L5 2 Z" fill="#8ce99a"/>
    <circle cx="-6" cy="-2" r="7.5" fill="#2b8a3e"/>
    <circle cx="5" cy="-3" r="7.5" fill="#2f9e44"/>
    <circle cx="0" cy="-7" r="8" fill="#37b24d"/>
  </g>`;
}

function woodEar(x, y, rot = 0, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})">
    <path d="M-11 -3 C-12 -11, 2 -14, 7 -7 C14 -9, 15 4, 7 8 C2 14, -12 9, -11 -3 Z" fill="#2b2625" stroke="#4a4240" stroke-width="1"/>
    <path d="M-5 -4 Q1 -7 5 -2" fill="none" stroke="#6c605d" stroke-width="1.3" stroke-linecap="round"/>
  </g>`;
}

// ---------- 40 道专属菜品画法 ----------
const RECIPES_ART = {
  '番茄炒蛋': (rand) => wrapSvg('warm',
    plate() +
    saucePool('#ff7a45', 56, 52, 0.55) +
    ringCoords(5, 34, 0.2).map(([x, y, r]) => tomatoWedge(x, y, r + 40, 0.95)).join('') +
    ringCoords(5, 32, 0.85).map(([x, y, r]) => eggPuff(x, y, 0.92, r)).join('') +
    eggPuff(156, 118, 1, 15) + tomatoWedge(168, 124, -25, 0.9) +
    scallions(rand, 10, 42) + glossOverlay()
  ),

  '青椒肉丝': (rand) => wrapSvg('fresh',
    blueRimPlate() +
    saucePool('#d9a76a', 52, 50, 0.28) +
    strips(rand, 20, ['#b5653b', '#40c057', '#9c512b', '#2f9e44'], 38, 5.5, 42) +
    garlicBits(rand, 7, 38) + glossOverlay()
  ),

  '鱼香肉丝': (rand) => wrapSvg('spicy',
    plate() +
    saucePool('#d9480f', 56, 54, 0.45) +
    strips(rand, 24, ['#a84b24', '#2b2625', '#f76707', '#37b24d', '#b8562b'], 36, 5, 43) +
    scallions(rand, 8, 36) + glossOverlay()
  ),

  '宫保鸡丁': (rand) => {
    let cubes = '', nuts = '';
    for (let i = 0; i < 14; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 42;
      const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d), r = Math.round(rand() * 90);
      cubes += `<rect x="${f(x - 8)}" y="${f(y - 7)}" width="16" height="14" rx="4" transform="rotate(${r} ${x} ${y})" fill="#d97724" stroke="#a64d13" stroke-width="1"/>`;
    }
    for (let i = 0; i < 11; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 46;
      const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d), r = Math.round(rand() * 180);
      nuts += `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.2" transform="rotate(${r} ${x} ${y})" fill="#a8432b" stroke="#782918" stroke-width="0.8"/>`;
    }
    return wrapSvg('spicy', plate() + saucePool('#c94a1a', 55, 52, 0.42) + cubes + nuts + chiliRings(rand, 7, 45, true) + scallions(rand, 7, 36) + glossOverlay());
  },

  '麻婆豆腐': (rand) => {
    const pos = [[-26, -24], [2, -26], [26, -18], [-30, 4], [-2, 0], [26, 6], [-20, 26], [8, 26]];
    const tofu = pos.map(([dx, dy], i) => {
      const r = (i * 17) % 24 - 12, x = 160 + dx, y = 120 + dy;
      return `<rect x="${x - 11}" y="${y - 10}" width="22" height="20" rx="4" transform="rotate(${r} ${x} ${y})" fill="#fff9eb" stroke="#f0d9b5" stroke-width="1"/>`;
    }).join('');
    return wrapSvg('spicy', darkBowl('#b51d12') + saucePool('#d92b18', 60, 58, 0.85) + tofu + garlicBits(rand, 16, 52, true) + scallions(rand, 12, 34) + glossOverlay(64), steam());
  },

  '回锅肉': (rand) => {
    const slices = ringCoords(7, 31, 0.3).concat([[160, 120, 20]]).map(([x, y, r]) => `
      <g transform="translate(${f(x)} ${f(y)}) rotate(${r})">
        <path d="M-16 -8 Q0 -14 16 -6 L14 8 Q0 3 -14 8 Z" fill="#a8411e" stroke="#6e230c" stroke-width="1"/>
        <path d="M-15 -7 Q0 -12 15 -5" fill="none" stroke="#fae3c6" stroke-width="3.2" stroke-linecap="round"/>
      </g>`).join('');
    const peppers = ringCoords(6, 40, 0.8).map(([x, y, r]) => `<polygon points="-11,-6 9,-8 12,6 -8,8" transform="translate(${f(x)} ${f(y)}) rotate(${r})" fill="#2f9e44" stroke="#1b6e2d" stroke-width="1"/>`).join('');
    return wrapSvg('spicy', plate() + saucePool('#c93b18', 55, 52, 0.42) + peppers + slices + glossOverlay());
  },

  '红烧肉': (rand) => {
    const pts = ringCoords(6, 32, 0.4).concat([[160, 120, 10]]);
    return wrapSvg('warm', plate('#fffaf2') + saucePool('#6e1d0c', 55, 52, 0.72) + pts.map(([x, y, r]) => braisedCube(x, y, r * 0.2)).join('') + scallions(rand, 7, 30) + glossOverlay());
  },

  '糖醋里脊': (rand) => {
    let pcs = '';
    for (let i = 0; i < 13; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 38;
      const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d), r = Math.round(rand() * 160 - 80);
      pcs += `<rect x="${f(x - 18)}" y="${f(y - 6)}" width="36" height="12" rx="6" transform="rotate(${r} ${x} ${y})" fill="#e8590c" stroke="#b83904" stroke-width="1.2"/>`;
    }
    return wrapSvg('gold', ovalPlate() + saucePool('#d9380f', 64, 42, 0.5) + pcs + sesame(rand, 22, 42) + glossOverlay());
  },

  '可乐鸡翅': (rand) => {
    const wings = ringCoords(5, 33, -0.3).concat([[160, 120, 18]]).map(([x, y, r]) => `
      <g transform="translate(${f(x)} ${f(y)}) rotate(${r + 55})">
        <ellipse cx="0" cy="0" rx="19" ry="11" fill="#9c3316" stroke="#631b08" stroke-width="1.2"/>
        <line x1="-6" y1="-7" x2="-2" y2="7" stroke="#521405" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="3" y1="-7" x2="7" y2="7" stroke="#521405" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M-11 -4 Q0 -8 10 -4" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
      </g>`).join('');
    return wrapSvg('warm', plate() + saucePool('#691e0b', 54, 50, 0.6) + wings + sesame(rand, 18, 40) + scallions(rand, 5, 22) + glossOverlay());
  },

  '酸辣土豆丝': (rand) => wrapSvg('gold',
    plate() +
    strips(rand, 32, ['#f6e09c', '#edd07b', '#fff0be'], 42, 4.2, 42) +
    chiliRings(rand, 7, 42, true) + scallions(rand, 8, 38) + glossOverlay()
  ),

  '地三鲜': (rand) => {
    const items = [
      ...ringCoords(4, 34, 0.1).map(([x, y, r]) => `<polygon points="-13,-8 11,-10 14,9 -10,11" transform="translate(${f(x)} ${f(y)}) rotate(${r})" fill="#e0a43b" stroke="#ad7518" stroke-width="1"/>`),
      ...ringCoords(4, 32, 0.9).map(([x, y, r]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${r})"><path d="M-13 -7 L12 -7 L8 10 L-10 9 Z" fill="#d9b382"/><path d="M-13 -7 L12 -7 L11 -1 L-12 -1 Z" fill="#5f2568"/></g>`),
      ...ringCoords(4, 24, 0.5).map(([x, y, r]) => `<polygon points="-10,-7 10,-5 7,9 -9,7" transform="translate(${f(x)} ${f(y)}) rotate(${r})" fill="#37b24d" stroke="#237a33" stroke-width="1"/>`),
    ].join('');
    return wrapSvg('warm', plate() + saucePool('#8c4a1c', 54, 50, 0.45) + items + garlicBits(rand, 10, 36) + glossOverlay());
  },

  '干煸四季豆': (rand) => wrapSvg('fresh',
    plate() +
    strips(rand, 22, ['#3b873e', '#4caf50', '#2e6b31'], 44, 5.5, 40) +
    garlicBits(rand, 18, 42, true) + chiliRings(rand, 7, 42, true) + glossOverlay()
  ),

  '蒜蓉西兰花': (rand) => {
    const fl = ringCoords(7, 35, 0).concat([[148, 114, -20], [172, 126, 30]]).map(([x, y, r]) => broccoliFloret(x, y, r + 90)).join('');
    return wrapSvg('fresh', plate() + fl + garlicBits(rand, 22, 38, true));
  },

  '蚝油生菜': (rand) => {
    const leaves = ringCoords(6, 28, 0.2).concat([[160, 120, 0]]).map(([x, y, r]) => `
      <path d="M-20 -6 C-22 -18, -6 -22, 4 -16 C16 -22, 26 -10, 20 4 C22 16, 6 20, -6 14 C-18 18, -24 6, -20 -6 Z"
        transform="translate(${f(x)} ${f(y)}) rotate(${r})" fill="#51cf66" stroke="#2f9e44" stroke-width="1.1"/>`).join('');
    const drizzle = `<path d="M118 106 Q160 92 200 112 Q156 126 122 136 Q164 148 198 136" fill="none" stroke="#5c2b12" stroke-width="7" stroke-linecap="round" opacity="0.82"/>`;
    return wrapSvg('fresh', plate() + leaves + drizzle + garlicBits(rand, 14, 34, true) + glossOverlay());
  },

  '手撕包菜': (rand) => {
    const leaves = ringCoords(7, 30, 0.3).concat([[160, 120, 25]]).map(([x, y, r]) => `
      <path d="M-16 -10 Q2 -16 16 -8 Q20 6 10 14 Q-6 16 -16 8 Z" transform="translate(${f(x)} ${f(y)}) rotate(${r})" fill="#b2f2bb" stroke="#69db7c" stroke-width="1.2"/>`).join('');
    return wrapSvg('fresh', plate() + saucePool('#c27838', 52, 48, 0.3) + leaves + chiliRings(rand, 7, 42, true) + garlicBits(rand, 8, 38) + glossOverlay());
  },

  '京酱肉丝': (rand) => {
    const wraps = ringCoords(8, 56, 0).map(([x, y, r]) => `<rect x="-10" y="-7" width="20" height="14" rx="2" transform="translate(${f(x)} ${f(y)}) rotate(${r})" fill="#f8ecc9" stroke="#d9c396" stroke-width="1"/>`).join('');
    const leeks = strips(rand, 22, ['#f8f9fa', '#e9ecef'], 46, 2.2, 36);
    const meat = strips(rand, 18, ['#6b2410', '#873219', '#541a0a'], 32, 5.2, 28);
    return wrapSvg('warm', plate() + wraps + leeks + saucePool('#5c1d0c', 38, 36, 0.7) + meat + sesame(rand, 10, 26) + glossOverlay());
  },

  '红烧排骨': (rand) => {
    const ribs = ringCoords(6, 33, 0.5).concat([[160, 120, -20]]).map(([x, y, r]) => braisedCube(x, y, r, true)).join('');
    return wrapSvg('warm', plate() + saucePool('#6b200e', 55, 52, 0.68) + ribs + sesame(rand, 14, 38) + scallions(rand, 6, 30) + glossOverlay());
  },

  '农家小炒肉': (rand) => {
    const peppers = strips(rand, 16, ['#2f9e44', '#40c057', '#237a33'], 36, 7.5, 42);
    const pork = ringCoords(6, 28, 0.4).map(([x, y, r]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="14" ry="7" transform="rotate(${r} ${f(x)} ${f(y)})" fill="#9e4722" stroke="#692a0f" stroke-width="1"/>`).join('');
    return wrapSvg('spicy', darkBowl() + saucePool('#8f3415', 56, 54, 0.55) + peppers + pork + chiliRings(rand, 6, 40) + garlicBits(rand, 8, 40) + glossOverlay());
  },

  '木须肉': (rand) => {
    const cukes = ringCoords(5, 34, 0.1).map(([x, y, r]) => `<polygon points="0,-11 13,0 0,11 -13,0" transform="translate(${f(x)} ${f(y)}) rotate(${r})" fill="#40c057" stroke="#2b8a3e" stroke-width="1"/>`).join('');
    const eggs = ringCoords(4, 28, 0.7).map(([x, y, r]) => eggPuff(x, y, 0.78, r)).join('');
    const ears = ringCoords(5, 32, 1.1).map(([x, y, r]) => woodEar(x, y, r, 0.85)).join('');
    const pork = strips(rand, 8, ['#b87449', '#a36036'], 26, 5.5, 26);
    return wrapSvg('warm', plate() + cukes + pork + ears + eggs + glossOverlay());
  },

  '水煮肉片': (rand) => {
    const greens = ringCoords(7, 48, 0).map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="13" fill="#51cf66" opacity="0.75"/>`).join('');
    const meat = ringCoords(6, 25, 0.3).concat([[160, 120, 0]]).map(([x, y, r]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="17" ry="11" transform="rotate(${r} ${f(x)} ${f(y)})" fill="#e09f87" stroke="#b55a3c" stroke-width="1.2"/>`).join('');
    return wrapSvg('spicy', darkBowl('#b01c12') + greens + saucePool('#cf2317', 58, 56, 0.78) + meat + chiliRings(rand, 9, 44, true) + garlicBits(rand, 14, 30) + scallions(rand, 10, 34) + glossOverlay(65), steam());
  },

  '黄焖鸡': (rand) => {
    const pcs = [
      ...ringCoords(5, 32, 0.2).map(([x, y, r]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="15" ry="11" transform="rotate(${r} ${f(x)} ${f(y)})" fill="#c96a24" stroke="#8f4410" stroke-width="1"/>`),
      ...ringCoords(4, 34, 0.9).map(([x, y]) => `<rect x="${f(x - 9)}" y="${f(y - 8)}" width="18" height="16" rx="4" fill="#f2c14e"/>`),
      `<circle cx="152" cy="116" r="11" fill="#4a352b"/><path d="M147 116 L157 116 M152 111 L152 121" stroke="#c7b2a3" stroke-width="1.4"/>`,
      `<polygon points="168,124 184,120 180,136 165,134" fill="#37b24d"/>`,
    ].join('');
    return wrapSvg('warm', claypot('#9e4c18') + pcs + chiliRings(rand, 4, 36) + glossOverlay(63), steam());
  },

  '红烧茄子': (rand) => {
    const eg = ringCoords(6, 31, 0.3).concat([[160, 120, 20]]).map(([x, y, r]) => `
      <g transform="translate(${f(x)} ${f(y)}) rotate(${r})">
        <path d="M-15 -8 L14 -6 L10 10 L-12 9 Z" fill="#c98a4b" stroke="#8f5622" stroke-width="1"/>
        <path d="M-15 -8 L14 -6 L13 0 L-14 -2 Z" fill="#4f1d59"/>
      </g>`).join('');
    return wrapSvg('warm', plate() + saucePool('#7d3914', 55, 52, 0.58) + eg + scallions(rand, 9, 36) + garlicBits(rand, 10, 36) + chiliRings(rand, 4, 38) + glossOverlay());
  },

  '番茄牛腩': (rand) => {
    const items = [
      ...ringCoords(5, 32, 0.1).map(([x, y]) => tomatoWedge(x, y, 25, 0.85)),
      ...ringCoords(5, 28, 0.7).map(([x, y, r]) => `<rect x="${f(x - 11)}" y="${f(y - 9)}" width="22" height="18" rx="5" transform="rotate(${r} ${f(x)} ${f(y)})" fill="#6e2e1a" stroke="#4a1c0d" stroke-width="1"/>`),
      `<rect x="150" y="110" width="18" height="16" rx="4" fill="#f5c85c"/>`,
    ].join('');
    return wrapSvg('spicy', claypot('#c93b20') + items + scallions(rand, 8, 38) + glossOverlay(63), steam());
  },

  '白灼虾': (rand) => {
    const ring = ringCoords(8, 42, 0).map(([x, y, r]) => prawn(x, y, r + 90)).join('');
    const dip = `<circle cx="160" cy="120" r="20" fill="#fffdf9" stroke="#dfd6c9" stroke-width="1.5"/>
      <circle cx="160" cy="120" r="15" fill="#59220e"/>
      <circle cx="156" cy="118" r="2.6" fill="#e03131"/><circle cx="164" cy="122" r="2" fill="#ffe8a1"/>`;
    return wrapSvg('sea', plate() + ring + dip + scallions(rand, 5, 16));
  },

  '清蒸鲈鱼': () => {
    const fish = `<g transform="translate(160 120) rotate(-14)">
      <ellipse cx="0" cy="4" rx="68" ry="24" fill="#b88238" opacity="0.32"/>
      <path d="M-68 0 C-44 -24, 24 -24, 54 -4 L74 -16 L68 0 L74 16 L54 4 C24 24, -44 24, -68 0 Z" fill="#adb5bd" stroke="#6c757d" stroke-width="1.4"/>
      <path d="M-54 2 C-30 16, 18 16, 46 2" fill="#dee2e6"/>
      <line x1="-26" y1="-13" x2="-18" y2="11" stroke="#6c757d" stroke-width="2" stroke-linecap="round"/>
      <line x1="-6" y1="-15" x2="2" y2="12" stroke="#6c757d" stroke-width="2" stroke-linecap="round"/>
      <line x1="14" y1="-13" x2="22" y2="10" stroke="#6c757d" stroke-width="2" stroke-linecap="round"/>
      <circle cx="-50" cy="-3" r="3.5" fill="#ffffff"/><circle cx="-50" cy="-3" r="1.8" fill="#212529"/>
      <path d="M-24 -3 Q0 -11 26 -2 M-20 3 Q4 -4 24 4" fill="none" stroke="#40c057" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M-16 -1 Q6 -7 20 1" fill="none" stroke="#fcc419" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M-12 2 Q4 -3 16 4" fill="none" stroke="#e03131" stroke-width="1.8" stroke-linecap="round"/>
    </g>`;
    return wrapSvg('sea', ovalPlate() + fish, steam());
  },

  '葱爆羊肉': (rand) => {
    const leeks = strips(rand, 16, ['#e9fac8', '#8ce99a', '#f8f9fa'], 34, 7, 40);
    const lamb = strips(rand, 18, ['#8a3b22', '#702c16', '#9e482c'], 30, 6.5, 38);
    return wrapSvg('warm', plate() + saucePool('#7a3418', 52, 48, 0.38) + leeks + lamb + sesame(rand, 12, 36) + glossOverlay());
  },

  '土豆烧鸡块': (rand) => {
    const items = [
      ...ringCoords(5, 33, 0.2).map(([x, y, r]) => `<polygon points="-13,-9 12,-8 10,10 -11,9" transform="translate(${f(x)} ${f(y)}) rotate(${r})" fill="#ebba34" stroke="#bd8f15" stroke-width="1"/>`),
      ...ringCoords(5, 29, 0.85).map(([x, y, r]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="15" ry="11" transform="rotate(${r} ${f(x)} ${f(y)})" fill="#b55921" stroke="#7d3910" stroke-width="1"/>`),
      `<ellipse cx="160" cy="120" rx="14" ry="10" fill="#c26427"/>`,
    ].join('');
    return wrapSvg('warm', plate() + saucePool('#8a4319', 56, 52, 0.52) + items + scallions(rand, 8, 36) + chiliRings(rand, 4, 38, true) + glossOverlay());
  },

  '蒸鸡蛋羹': (rand) => {
    const soy = `<path d="M126 108 C142 96, 182 98, 192 118 C196 136, 168 148, 142 140 C124 134, 118 118, 126 108 Z" fill="#9c4a1a" opacity="0.38"/>`;
    return wrapSvg('gold', soupBowl('#ffe89e', '#d6b87c') + soy + scallions(rand, 9, 28), steam());
  },

  '紫菜蛋花汤': (rand) => {
    const seaweed = ringCoords(5, 30, 0.4).concat([[160, 122, 0]]).map(([x, y, r]) => woodEar(x, y, r, 1.15)).join('');
    const eggRibbons = strips(rand, 14, ['#ffd43b', '#ffe066'], 36, 4, 44);
    return wrapSvg('soup', soupBowl('#f7ecd0') + seaweed + eggRibbons + scallions(rand, 9, 44), steam());
  },

  '冬瓜排骨汤': (rand) => {
    const melons = ringCoords(5, 33, 0.2).map(([x, y, r]) => `
      <g transform="translate(${f(x)} ${f(y)}) rotate(${r})">
        <rect x="-13" y="-9" width="26" height="18" rx="3" fill="#e6f4ea" opacity="0.88" stroke="#c3e6cb" stroke-width="1"/>
        <rect x="-13" y="-9" width="26" height="3.5" fill="#51cf66"/>
      </g>`).join('');
    const ribs = ringCoords(4, 26, 0.9).map(([x, y, r]) => `
      <g transform="translate(${f(x)} ${f(y)}) rotate(${r})">
        <rect x="-15" y="-3" width="30" height="6" rx="2.5" fill="#fff9ef"/>
        <rect x="-11" y="-9" width="22" height="18" rx="5" fill="#b08968" stroke="#8a6548" stroke-width="1"/>
      </g>`).join('');
    return wrapSvg('soup', claypot('#f2ead8') + melons + ribs + scallions(rand, 8, 40), steam());
  },

  '玉米排骨汤': (rand) => {
    const corns = [[-28, -18], [26, -16], [-18, 26], [24, 22]].map(([dx, dy]) => `
      <g transform="translate(${160 + dx} ${120 + dy})">
        <circle cx="0" cy="0" r="15" fill="#ffd43b" stroke="#f08c00" stroke-width="1.2"/>
        <circle cx="0" cy="0" r="5.5" fill="#fff3bf"/>
      </g>`).join('');
    const carrots = [[-4, -30], [-32, 10], [6, 32]].map(([dx, dy]) => `<circle cx="${160 + dx}" cy="${120 + dy}" r="10" fill="#ff793f"/>`).join('');
    const ribs = [[2, -2], [28, 4], [-14, -2]].map(([dx, dy], i) => `<rect x="${149 + dx}" y="${112 + dy}" width="22" height="16" rx="5" transform="rotate(${i * 35} ${160 + dx} ${120 + dy})" fill="#a67c5b"/>`).join('');
    return wrapSvg('gold', soupBowl('#faefc7') + carrots + ribs + corns + scallions(rand, 8, 42), steam());
  },

  '丝瓜蛋汤': (rand) => {
    const loofah = ringCoords(6, 33, 0.2).map(([x, y, r]) => `
      <g transform="translate(${f(x)} ${f(y)}) rotate(${r})">
        <path d="M-13 -7 A14 12 0 0 1 13 -7 L9 7 A10 9 0 0 1 -9 7 Z" fill="#d8f5a2" stroke="#2f9e44" stroke-width="3"/>
      </g>`).join('');
    const eggs = ringCoords(4, 24, 0.8).map(([x, y, r]) => eggPuff(x, y, 0.8, r)).join('');
    return wrapSvg('fresh', soupBowl('#f4f6dc', '#74b882') + loofah + eggs + scallions(rand, 6, 36), steam());
  },

  '拍黄瓜': (rand) => {
    const pcs = ringCoords(7, 30, 0.3).concat([[160, 120, 15]]).map(([x, y, r]) => `
      <g transform="translate(${f(x)} ${f(y)}) rotate(${r})">
        <polygon points="-14,-8 12,-9 15,7 -11,9" fill="#94d82d" stroke="#2b8a3e" stroke-width="1"/>
        <polygon points="-14,-8 12,-9 13,-3 -13,-2" fill="#2b8a3e"/>
      </g>`).join('');
    return wrapSvg('fresh', plate() + saucePool('#d9381e', 50, 48, 0.38) + pcs + garlicBits(rand, 14, 38) + chiliRings(rand, 6, 38) + sesame(rand, 12, 38));
  },

  '凉拌木耳': (rand) => {
    const ears = ringCoords(8, 32, 0.2).concat([[150, 115, 10], [170, 125, 50]]).map(([x, y, r]) => woodEar(x, y, r, 1.1)).join('');
    return wrapSvg('spicy', plate() + saucePool('#b82814', 48, 46, 0.35) + ears + chiliRings(rand, 8, 40) + garlicBits(rand, 12, 38) + scallions(rand, 10, 40) + sesame(rand, 12, 38));
  },

  '皮蛋豆腐': (rand) => {
    const tofu = [-16, -5, 6, 17].map((dx) => `<rect x="${152 + dx - 8}" y="98" width="14" height="44" rx="2.5" fill="#fffdf7" stroke="#e9e0d1" stroke-width="1"/>`).join('');
    const pidan = ringCoords(6, 45, 0.25).map(([x, y, r]) => `
      <g transform="translate(${f(x)} ${f(y)}) rotate(${r + 90})">
        <path d="M-11 -6 A12 12 0 0 0 11 -6 L0 12 Z" fill="#2c2523" opacity="0.88"/>
        <circle cx="0" cy="-2" r="5" fill="#5c6b57"/>
      </g>`).join('');
    return wrapSvg('warm', plate() + saucePool('#59230e', 56, 52, 0.45) + pidan + tofu + chiliRings(rand, 5, 24) + scallions(rand, 8, 26));
  },

  '蛋炒饭': (rand) => {
    let grains = '', ham = '';
    for (let i = 0; i < 65; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 50;
      const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d), r = Math.round(rand() * 180);
      const col = i % 3 === 0 ? '#ffd43b' : '#fff9e6';
      grains += `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="2.2" transform="rotate(${r} ${x} ${y})" fill="${col}" stroke="#e6d5a8" stroke-width="0.5"/>`;
    }
    for (let i = 0; i < 10; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 42;
      const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d);
      ham += `<rect x="${f(x - 4)}" y="${f(y - 4)}" width="8" height="8" rx="1.8" fill="#ff8787"/>`;
    }
    return wrapSvg('gold', plate() + `<circle cx="160" cy="120" r="52" fill="#f7e7ba"/>` + grains + ham + scallions(rand, 14, 44));
  },

  '葱油拌面': (rand) => {
    let swirl = '';
    for (let r = 12; r <= 52; r += 6) {
      swirl += `<circle cx="${160 + ((r % 12) - 3)}" cy="${120 + ((r % 9) - 3)}" r="${r}" fill="none" stroke="${r % 12 === 0 ? '#c97a2b' : '#e09948'}" stroke-width="4.5"/>`;
    }
    const burntScallion = strips(rand, 12, ['#3b2818', '#23170d', '#2b8a3e'], 30, 3.2, 26);
    return wrapSvg('warm', soupBowl('#8c4514', '#b89f82') + swirl + burntScallion + scallions(rand, 7, 28) + glossOverlay(56));
  },

  '番茄鸡蛋面': (rand) => {
    const noodles = strips(rand, 22, ['#fff6db', '#fae8b4'], 52, 4.2, 38);
    return wrapSvg('spicy',
      soupBowl('#e04b28', '#d98a6c') + noodles +
      tomatoWedge(134, 104, -20, 0.9) + tomatoWedge(184, 134, 35, 0.9) +
      eggPuff(180, 100, 0.82, 15) + eggPuff(136, 136, 0.82, -25) +
      scallions(rand, 10, 42),
      steam()
    );
  },

  '油焖大虾': (rand) => {
    const sh = ringCoords(6, 32, 0.25).concat([[160, 120, 10]]).map(([x, y, r]) => prawn(x, y, r + 80, '#e84118', '#9e1b08')).join('');
    return wrapSvg('spicy', plate() + saucePool('#ba2d0b', 56, 52, 0.58) + sh + strips(rand, 8, ['#51cf66'], 22, 2.4, 28) + glossOverlay());
  },

  '韭菜炒鸡蛋': (rand) => wrapSvg('fresh',
    plate() +
    strips(rand, 26, ['#2b8a3e', '#37b24d', '#51cf66'], 36, 4.5, 44) +
    ringCoords(5, 28, 0.3).concat([[160, 120, 0]]).map(([x, y, r]) => eggPuff(x, y, 0.85, r)).join('') +
    glossOverlay()
  ),
};

// ---------- 智能菜品拼盘引擎（为扩充菜典及用户新建菜谱自动绘制对应器皿与食材造型） ----------
function autoCompose(r) {
  const name = r.name || '家常菜';
  const rand = rng(name);
  const tags = (r.tags || []).join(',');
  const ings = (r.ingredients || []).map((i) => i.name).join(',');
  const all = name + ',' + tags + ',' + ings;

  const isClaypot = /煲|笃|砂锅|炖粉条|炖蘑菇/.test(name);
  const isPorridgeOrSweet = /粥|银耳|莲子羹/.test(name);
  const isSoup = !isClaypot && (/汤|羹/.test(name) || tags.includes('汤'));
  const isWholeFish = /鲈鱼|黄鱼|鲫鱼|草鱼|鱼块|鱼头/.test(name) && !isSoup;
  const isNoodle = /面|河粉|粉丝|蚂蚁上树/.test(name);
  const isRice = /炒饭|煲仔饭/.test(name);
  const isDumpling = /饺/.test(name);
  const isSpicy = /辣|川|湘|麻|水煮|毛血旺|剁椒|干锅|夫妻肺片|口水鸡/.test(name + ',' + tags);
  const isGolden = /金汤|咖喱|咸蛋黄|拔丝|菠萝|糖醋|锅包肉/.test(name);

  let mood = isSpicy ? 'spicy' : (isSoup || isClaypot) ? 'soup' : isGolden ? 'gold' : /海鲜|虾|鱼|蟹|贝|花甲/.test(all) ? 'sea' : /素菜|凉菜/.test(tags) ? 'fresh' : 'warm';
  let layers = '';

  // 1. 选器皿与汤底/酱汁
  if (isClaypot) {
    const broth = /腌笃鲜|白菜|粉丝|豆腐/.test(name) ? '#f2ead6' : isSpicy ? '#b8321a' : '#9c4e1c';
    layers += claypot(broth);
  } else if (isPorridgeOrSweet) {
    const broth = /银耳/.test(name) ? '#faefd4' : '#f7f3e6';
    layers += soupBowl(broth, '#c9b38c');
  } else if (isSoup) {
    const broth = /番茄|罗宋/.test(name) ? '#e04f2a' : /鲫鱼|山药|白菜/.test(name) ? '#f7f5ec' : '#f7ebc6';
    layers += soupBowl(broth);
  } else if (isWholeFish) {
    layers += ovalPlate();
    layers += saucePool(isSpicy ? '#c93318' : '#9c541c', 66, 36, 0.45);
  } else if (/水煮|毛血旺|干锅/.test(name)) {
    layers += darkBowl(isSpicy && /水煮|毛血旺/.test(name) ? '#b01e12' : '');
    if (!/水煮|毛血旺/.test(name)) layers += saucePool('#9e3816', 56, 52, 0.48);
  } else {
    layers += /青椒|白灼|清炒|虾仁|豌豆/.test(name) ? blueRimPlate() : plate();
    if (isGolden) layers += saucePool('#e68a1e', 55, 50, 0.48);
    else if (isSpicy) layers += saucePool('#c93418', 54, 50, 0.44);
    else if (/红烧|酱|蚝油|豉|焖|烧|卤|啤酒/.test(name)) layers += saucePool('#7a3414', 54, 50, 0.52);
  }

  // 2. 主体食材造型
  if (isWholeFish) {
    layers += `<g transform="translate(160 120) rotate(-12)">
      <path d="M-64 0 C-40 -22, 22 -22, 50 -4 L68 -14 L63 0 L68 14 L50 4 C22 22, -40 22, -64 0 Z" fill="${/黄鱼/.test(name) ? '#cfa048' : '#9aa6b2'}" stroke="#5c6670" stroke-width="1.3"/>
      <circle cx="-46" cy="-3" r="3" fill="#fff"/><circle cx="-46" cy="-3" r="1.5" fill="#222"/>
    </g>`;
    if (/剁椒/.test(name)) layers += chiliRings(rand, 18, 36);
  } else if (isDumpling) {
    layers += `<circle cx="160" cy="120" r="54" fill="#e8b45a" opacity="0.45"/>`;
    layers += ringCoords(7, 32, 0.2).concat([[160, 120, 15]]).map(([x, y, a]) =>
      `<path d="M-15 4 A15 12 0 0 1 15 4 Q0 10 -15 4 Z" transform="translate(${f(x)} ${f(y)}) rotate(${a + 90})" fill="#fff6dc" stroke="#d49b38" stroke-width="1.3"/>`
    ).join('');
  } else if (isRice) {
    layers += `<circle cx="160" cy="120" r="54" fill="#f7ebd2"/>`;
    for (let i = 0; i < 45; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 46;
      const x = f(160 + Math.cos(a) * d), y = f(120 + Math.sin(a) * d);
      layers += `<ellipse cx="${x}" cy="${y}" rx="3.8" ry="2" fill="${i % 3 === 0 ? '#ffd43b' : '#ffffff'}"/>`;
    }
    if (/腊/.test(all)) {
      layers += ringCoords(6, 26, 0.3).map(([x, y, a]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="9" ry="5.5" transform="rotate(${a} ${f(x)} ${f(y)})" fill="#9e2424"/>`).join('');
    }
  } else if (isPorridgeOrSweet) {
    if (/银耳/.test(all)) {
      layers += ringCoords(5, 24, 0.2).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="13" fill="#fffdf5" opacity="0.82"/>`).join('');
      layers += ringCoords(5, 32, 0.8).map(([x, y]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="6" ry="4.2" fill="#b82525"/>`).join('');
    } else {
      layers += ringCoords(5, 26, 0.4).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="7" fill="#362c28"/>`).join('');
      layers += strips(rand, 10, ['#c98a6b'], 22, 3.5, 32);
    }
  } else {
    if (isNoodle) layers += strips(rand, 22, [/河粉|粉丝/.test(all) ? '#f8f9fa' : '#f5d47a', '#edd082'], 48, /河粉/.test(all) ? 6 : 3.8, 40);
    if (/年糕/.test(all)) {
      layers += ringCoords(6, 30, 0.2).map(([x, y, a]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="12" ry="7" transform="rotate(${a} ${f(x)} ${f(y)})" fill="#fffdf7" stroke="#d9cdb8" stroke-width="1"/>`).join('');
    }
    if (/西兰花/.test(all)) layers += ringCoords(6, 32, 0.2).map(([x, y, a]) => broccoliFloret(x, y, a)).join('');
    else if (/花菜/.test(all)) {
      layers += ringCoords(6, 30, 0.2).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="10" fill="#fff9db" stroke="#dfd2a8" stroke-width="1"/>`).join('');
    } else if (/菜|瓜|豆|椒|笋|芦笋|茭白|秋葵|菠|韭|蒜薹|芹|莴/.test(all)) {
      layers += strips(rand, 16, ['#37b24d', '#51cf66', '#74c69d'], 34, 5.5, 38);
    }
    if (/藕|山药/.test(all)) {
      layers += ringCoords(5, 30, 0.3).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="10" fill="#f5ebe2" stroke="#bfa896" stroke-width="1"/>`).join('');
    }
    if (/土豆|红薯|芋头|南瓜/.test(all)) {
      const col = /红薯|南瓜/.test(all) ? '#f08c00' : /芋头/.test(all) ? '#d9cfc5' : '#ebba34';
      layers += ringCoords(5, 29, 0.5).map(([x, y, a]) => `<rect x="${f(x - 9)}" y="${f(y - 8)}" width="18" height="16" rx="4" transform="rotate(${a} ${f(x)} ${f(y)})" fill="${col}"/>`).join('');
    }
    if (/茄子/.test(all)) {
      layers += ringCoords(5, 30, 0.4).map(([x, y, a]) => `<rect x="${f(x - 12)}" y="${f(y - 5)}" width="24" height="10" rx="3" transform="rotate(${a} ${f(x)} ${f(y)})" fill="#5f2568"/>`).join('');
    }
    if (/玉米/.test(all)) layers += garlicBits(rand, 28, 38, true);

    if (/螃蟹/.test(all)) {
      layers += ringCoords(4, 24, 0.4).map(([x, y, a]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="15" ry="10" transform="rotate(${a} ${f(x)} ${f(y)})" fill="#eb4d23" stroke="#a62808" stroke-width="1.1"/>`).join('');
    } else if (/扇贝|花甲/.test(all)) {
      layers += ringCoords(6, 33, 0).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="12" fill="#edd6be" stroke="#a88462" stroke-width="1.1"/><circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#ff793f"/>`).join('');
    } else if (/三文鱼/.test(all)) {
      layers += `<rect x="132" y="102" width="56" height="34" rx="7" transform="rotate(-12 160 120)" fill="#ff6b4a" stroke="#c93b1e" stroke-width="1.2"/>`;
    } else if (/带鱼/.test(all)) {
      layers += [-18, 0, 18].map((dy) => `<rect x="128" y="${113 + dy}" width="64" height="13" rx="3" transform="rotate(-15 160 120)" fill="#c98236" stroke="#8a4f14" stroke-width="1"/>`).join('');
    } else if (/虾/.test(all)) {
      layers += ringCoords(5, 30, 0.3).map(([x, y, a]) => prawn(x, y, a + 80, /虾仁/.test(all) ? '#ff8787' : '#ff6b4a')).join('');
    } else if (/鱿鱼/.test(all)) {
      layers += strips(rand, 14, ['#f8f0f4', '#e9dce3'], 28, 6.5, 34);
    }

    if (/狮子头/.test(name)) {
      layers += [[-20, -14], [20, -14], [-18, 18], [20, 18]].map(([dx, dy]) => `<circle cx="${160 + dx}" cy="${120 + dy}" r="16" fill="#8f3218" stroke="#5c1b0a" stroke-width="1.2"/>`).join('');
    } else if (/东坡肉/.test(name)) {
      layers += [[-18, -16], [18, -16], [-18, 16], [18, 16]].map(([dx, dy]) => `<rect x="${146 + dx}" y="${106 + dy}" width="28" height="26" rx="5" fill="#8a2412" stroke="#521005" stroke-width="1.2"/>`).join('');
    } else if (/肉|排骨|鸡|牛|羊|鸭|猪|肝|胗|培根|腊|火腿|午餐肉/.test(all)) {
      if (/丝|柳|片|肥牛|肝|腊/.test(name + ',' + ings)) {
        layers += strips(rand, 14, ['#9e4724', '#b55d35', '#7d3116'], 30, 6, 34);
      } else {
        layers += ringCoords(5, 28, 0.5).map(([x, y, a]) => braisedCube(x, y, a * 0.2, /排骨/.test(all))).join('');
      }
    }

    if (/豆腐|豆干|腐竹|鸭血/.test(all)) {
      const tCol = /鸭血/.test(all) ? '#6e191e' : /豆干/.test(all) ? '#9c5a2e' : /腐竹/.test(all) ? '#ebbf57' : '#fff9eb';
      layers += ringCoords(5, 26, 0.4).map(([x, y, a]) => `<rect x="${f(x - 10)}" y="${f(y - 8)}" width="20" height="16" rx="3.5" transform="rotate(${a * 0.3} ${f(x)} ${f(y)})" fill="${tCol}" stroke="rgba(0,0,0,.15)" stroke-width="1"/>`).join('');
    }
    if (/番茄/.test(all)) layers += ringCoords(4, 30, 0.1).map(([x, y, a]) => tomatoWedge(x, y, a, 0.85)).join('');
    if (/蛋/.test(all) && !/咸鸭蛋/.test(all)) {
      if (/皮蛋/.test(all)) layers += ringCoords(5, 32, 0.3).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="8" fill="#332a26"/>`).join('');
      else layers += ringCoords(4, 26, 0.8).map(([x, y, a]) => eggPuff(x, y, 0.82, a)).join('');
    }
    if (/木耳|香菇|菇|海带|紫菜/.test(all)) layers += ringCoords(4, 30, 1.2).map(([x, y, a]) => woodEar(x, y, a, 0.88)).join('');
    if (/花生|腰果|松子/.test(all)) layers += garlicBits(rand, 12, 36, true);
  }

  if (!layers.includes('<path') && !layers.includes('<rect') && !layers.includes('<ellipse')) {
    layers += strips(rand, 18, ['#e09f3e', '#40c057', '#d9534f'], 34, 5.5, 38);
  }

  if (isSpicy) layers += chiliRings(rand, 6, 40, /干辣椒/.test(ings));
  layers += scallions(rand, 8, 36) + ((isSoup || isClaypot || isPorridgeOrSweet) ? '' : glossOverlay());
  return wrapSvg(mood, layers, (isSoup || isClaypot || isPorridgeOrSweet || /蒸/.test(name)) ? steam() : '');
}

const urlCache = new Map();

export function dishSvgUrl(recipe) {
  if (!recipe) return '';
  const name = (recipe.name || '').trim();
  const matchedKey = RECIPES_ART[name] ? name : Object.keys(RECIPES_ART).find((k) => name.includes(k));
  const fn = matchedKey ? RECIPES_ART[matchedKey] : null;
  const key = matchedKey ? 'preset:' + matchedKey : 'auto:' + name + '|' + (recipe.tags || []).join(',') + '|' + (recipe.ingredients || []).map((i) => i.name).join(',');
  if (!urlCache.has(key)) {
    const svg = fn ? fn(rng(matchedKey)) : autoCompose(recipe);
    urlCache.set(key, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  }
  return urlCache.get(key);
}
