// 轻量纯前端二维码 SVG 生成器（ISO/IEC 18004，支持 Version 1~10，Level L，Mask 0）
// 用于在应用内直接生成第二台手机扫码配对二维码，零外部依赖

// Version 1..10, Error Correction Level L 参数表：[总码字数, 每块EC码字数, 组1块数, 组1每块数据码字, 组2块数, 组2每块数据码字, 定位图案坐标]
const V_TABLE = [
  null,
  [26, 7, 1, 19, 0, 0, []],
  [44, 10, 1, 34, 0, 0, [6, 18]],
  [70, 15, 1, 55, 0, 0, [6, 22]],
  [100, 20, 1, 80, 0, 0, [6, 26]],
  [134, 26, 1, 108, 0, 0, [6, 30]],
  [172, 18, 2, 68, 0, 0, [6, 34]],
  [196, 20, 2, 78, 0, 0, [6, 22, 38]],
  [242, 24, 2, 97, 0, 0, [6, 24, 42]],
  [292, 30, 2, 116, 0, 0, [6, 26, 46]],
  [346, 18, 2, 68, 2, 69, [6, 28, 50]],
];

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x; EXP[i + 255] = x; LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
})();

const gfMul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function rsEncode(data, ecLen) {
  let gen = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], EXP[i]);
    }
    gen = next;
  }
  const ec = new Uint8Array(ecLen);
  for (const b of data) {
    const factor = b ^ ec[0];
    for (let j = 0; j < ecLen - 1; j++) ec[j] = ec[j + 1] ^ gfMul(gen[j + 1], factor);
    ec[ecLen - 1] = gfMul(gen[ecLen], factor);
  }
  return ec;
}

export function makeQrSvg(text, sizePx = 220) {
  const bytes = new TextEncoder().encode(text);
  let ver = 0;
  for (let v = 1; v <= 10; v++) {
    const [, , b1, d1, b2, d2] = V_TABLE[v];
    const capBits = (b1 * d1 + b2 * d2) * 8;
    const needBits = 4 + (v <= 9 ? 8 : 16) + bytes.length * 8;
    if (needBits <= capBits) { ver = v; break; }
  }
  if (!ver) throw new Error('二维码内容过长');

  const [, ecLen, b1, d1, b2, d2, align] = V_TABLE[ver];
  const dataCap = b1 * d1 + b2 * d2;
  const countBits = ver <= 9 ? 8 : 16;

  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  pushBits(0b0100, 4);
  pushBits(bytes.length, countBits);
  for (const b of bytes) pushBits(b, 8);
  for (let i = 0; i < 4 && bits.length < dataCap * 8; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(dataCap);
  const usedBytes = bits.length / 8;
  for (let i = 0; i < usedBytes; i++) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i * 8 + j];
    dataBytes[i] = v;
  }
  for (let i = usedBytes; i < dataCap; i++) dataBytes[i] = (i - usedBytes) % 2 === 0 ? 0xec : 0x11;

  // 分块与交织
  const blocks = [];
  let offset = 0;
  for (let i = 0; i < b1; i++) { blocks.push(dataBytes.slice(offset, offset + d1)); offset += d1; }
  for (let i = 0; i < b2; i++) { blocks.push(dataBytes.slice(offset, offset + d2)); offset += d2; }
  const ecBlocks = blocks.map((blk) => rsEncode(blk, ecLen));

  const codewords = [];
  const maxD = Math.max(d1, d2);
  for (let i = 0; i < maxD; i++) for (const blk of blocks) if (i < blk.length) codewords.push(blk[i]);
  for (let i = 0; i < ecLen; i++) for (const ec of ecBlocks) codewords.push(ec[i]);

  const N = 17 + ver * 4;
  const mat = Array.from({ length: N }, () => new Uint8Array(N));
  const res = Array.from({ length: N }, () => new Uint8Array(N));
  const setMod = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) { mat[r][c] = v; res[r][c] = 1; } };

  const finder = (tr, tc) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const in7 = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = in7 && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setMod(tr + dr, tc + dc, dark ? 1 : 0);
      }
    }
  };
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0);

  for (const ar of align) {
    for (const ac of align) {
      if (res[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setMod(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1 ? 1 : 0);
        }
      }
    }
  }

  for (let i = 8; i < N - 8; i++) {
    if (!res[6][i]) setMod(6, i, i % 2 === 0 ? 1 : 0);
    if (!res[i][6]) setMod(i, 6, i % 2 === 0 ? 1 : 0);
  }
  setMod(4 * ver + 9, 8, 1);

  // Version >= 7 需要 18-bit 版本信息区
  if (ver >= 7) {
    let rem = ver << 12;
    for (let i = 17; i >= 12; i--) if ((rem >>> i) & 1) rem ^= 0x1f25 << (i - 12);
    const vInfo = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = (vInfo >>> i) & 1;
      const a = Math.floor(i / 3), b = (i % 3) + N - 11;
      setMod(a, b, bit);
      setMod(b, a, bit);
    }
  }

  // Format Info: Level L (01), Mask 0 (000) -> 0x77C4
  const fmt = 0x77c4;
  const c1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  const c2 = [[N - 1, 8], [N - 2, 8], [N - 3, 8], [N - 4, 8], [N - 5, 8], [N - 6, 8], [N - 7, 8], [8, N - 8], [8, N - 7], [8, N - 6], [8, N - 5], [8, N - 4], [8, N - 3], [8, N - 2], [8, N - 1]];
  for (let i = 0; i < 15; i++) {
    const b = (fmt >>> (14 - i)) & 1;
    setMod(c1[i][0], c1[i][1], b);
    setMod(c2[i][0], c2[i][1], b);
  }

  const allBits = [];
  for (const cw of codewords) for (let j = 7; j >= 0; j--) allBits.push((cw >>> j) & 1);
  let bi = 0, up = true;
  for (let col = N - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let s = 0; s < N; s++) {
      const r = up ? N - 1 - s : s;
      for (const cc of [col, col - 1]) {
        if (!res[r][cc]) {
          let bit = bi < allBits.length ? allBits[bi++] : 0;
          if ((r + cc) % 2 === 0) bit ^= 1;
          mat[r][cc] = bit;
        }
      }
    }
    up = !up;
  }

  const q = 3, total = N + q * 2;
  let d = '';
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) if (mat[r][c]) d += `M${c + q},${r + q}h1v1h-1z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#fff"/><path d="${d}" fill="#1f1a17"/></svg>`;
}
