window.pixelBatch("8301-mono",[
function(){
const french_village_lavoir_mono = (() => {
// 村の石造り洗濯場　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
function poly(p, tone, line = 2) {
  let a = 999, b = 999, c = -999, d = -999;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  fill(a, b, c, d, (x, y) => inside(p, x, y)
    ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1, tone, line);
}
function rect(x, y, w, h, tone, line = 0) {
  fill(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h
    ? clamp(1 - (X - x) / w * 0.5 - (Y - y) / h * 0.5) : -1), tone, line);
}
function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
    if (ex * ex + ey * ey > w * w) return -1;
    return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
  }, tone, line);
}
function arc(cx, cy, rx, ry, a0, a1, n = 24) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return r;
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}
function bead(x, y, r, edge = 1.6, core = 2) {
  x = Math.round(x); y = Math.round(y);
  for (const o of disc(r + edge)) dot(x + o[0], y + o[1], 1);
  for (const o of disc(r)) dot(x + o[0], y + o[1], core);
}
function layer(fn) {
  const prev = g;
  g = new Uint8Array(N); fn();
  const idx = [];
  for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
  const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
  g = prev;
  return L;
}
function put(L, dx = 0, dy = 0) {
  const fx = typeof dx === "function", ry = Math.round(dy);
  let mx = fx ? 0 : Math.round(dx);
  for (let k = 0; k < L.i.length; k++) {
    const i = L.i[k], x = i % S, y = (i / S) | 0;
    if (fx) mx = Math.round(dx(y));
    dot(x + mx, y + ry, L.c[k]);
  }
}
const store = {};
function bake(key, fn, dx, dy) { put(store[key] || (store[key] = layer(fn)), dx, dy); }

function building() {
  // 奥の石壁
  rect(31, 47, 94, 62, (x, y) => {
    const row = ((y - 47) / 9) | 0, bx = (x + (row % 2) * 8) % 17;
    if ((y - 47) % 9 === 0 || bx === 0) return "K";
    if ((y - 47) % 9 === 1 || bx === 1) return 0.9;
    return clamp((y - 52) / 40) * 0.42 + 0.2 + (hash(row, (x + (row % 2) * 8) / 17) - 0.5) * 0.2;
  }, 2);
  // 梁と筋交い
  poly([[19, 49], [137, 49], [137, 55], [19, 55]], (x, y) => (y === 52 && (x * 7) % 23 < 14 ? "K" : y < 52 ? 0.8 : 0.45), 2);
  cap(32, 70, 46, 56, 2.5, 2.5, [0.3, 0.8], 1.5);
  cap(124, 70, 110, 56, 2.5, 2.5, [0.3, 0.8], 1.5);
  for (const px of [21, 127]) {
    rect(px, 55, 9, 71, (x, y) => (x - px < 3 ? 0.95 : x - px > 6 ? 0.2 : (y + (x - px) * 7) % 17 < 9 && x - px === 4 ? "K" : 0.7), 2);
    poly([[px - 2, 124], [px + 11, 124], [px + 12, 133], [px - 3, 133]], [0.45, 1], 2);
  }
  // 片流れの赤瓦屋根
  poly([[30, 13], [126, 13], [146, 45], [10, 45]], (x, y) => {
    const row = ((y - 13) / 8) | 0, yy = (y - 13) % 8;
    const spread = 1 + (y - 13) / 45, u = (x - 78) / spread + 78 + (row % 2) * 5;
    const cx = ((u % 10) + 10) % 10 - 5;
    const edge = 7 - cx * cx * 0.16;
    if (yy >= edge - 0.6 || Math.abs(cx) > 4.4) return "K";
    if (cx < -1.5 && yy < 4) return 0.95;
    return 0.52 - (x - 78) * 0.0018 - (yy > 4 ? 0.2 : 0);
  }, 2);
  rect(30, 10, 97, 5, (x, y) => (x % 11 === 0 ? "K" : y < 12 ? "W" : 0.55), 2);
  rect(10, 45, 137, 4, (x, y) => (y < 47 ? 0.85 : 0.3), 2);
}
function basin() {
  // 水槽の奥縁と水面
  poly([[32, 101], [124, 101], [134, 122], [22, 122]], [0.6, 1], 2);
  poly([[36, 105], [120, 105], [128, 119], [28, 119]], "K", 1);
  // 手前の石積み
  poly([[18, 122], [138, 122], [135, 143], [21, 143]], (x, y) => {
    const row = y < 133 ? 0 : 1, bx = (x + row * 11) % 23;
    if (y === 133 || bx === 0) return "K";
    if (bx === 1 || y === 134) return "W";
    return 0.72 - row * 0.2 - (x > 118 ? 0.2 : 0) + (hash(x >> 1, y >> 1) > 0.9 ? -0.4 : 0);
  }, 2);
  rect(18, 119, 121, 5, (x, y) => (y < 121 ? "W" : 0.6), 2);
  // 洗い板
  poly([[36, 108], [58, 108], [53, 131], [27, 131]], (x, y) => (y % 5 === 0 ? "K" : y % 5 === 1 ? "W" : 0.7), 2);
  cap(36, 108, 58, 108, 2, 2, "W", 1.5);
  // 樋
  rect(74, 76, 12, 11, [0.3, 1], 2);
  cap(80, 84, 80, 91, 3.5, 3, [0.2, 0.9], 2);
}
function scene(f, p) {
  bake("house", building);
  bake("basin", basin);
  // 落ちる湧き水
  for (let y = 93; y <= 108; y++) {
    const w = Math.round(Math.sin(y * 0.7 - p * 6) * 0.8);
    for (let k = -3; k <= 3; k++) dot(80 + k + w, y, Math.abs(k) === 3 ? 1 : (y - f * 2 + k * 3 + 960) % 8 < 2 ? 1 : 2);
  }
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 8) % 24) / 24, r = 4 + t * 17;
    for (const s of arc(80, 111, r, r * 0.3, 0, TAU, 60)) if (s[1] > 106 && s[1] < 118) dot(s[0], s[1], 2);
  }
  for (const [x, y, o] of [[40, 109, 0], [48, 115, 2], [97, 110, 4], [106, 115, 1], [59, 112, 3]]) {
    const dx = Math.round(Math.sin(p * 2 + o) * 3);
    for (let i = 0; i < 9; i++) dot(x + i + dx, y + (i > 2 && i < 6 ? -1 : 0), 2);
  }
  bead(79 - 7, 107 - Math.abs(Math.sin(p * 4)) * 4, 1, 1);
  bead(88, 107 - Math.abs(Math.cos(p * 4)) * 4, 1, 1);
  twinkle(f, 0, 46, 113, 5);
  twinkle(f, 16, 108, 111, 5);
  twinkle(f, 32, 35, 126, 4);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return french_village_lavoir_mono;
},
function(){
const seashell_ocarina_scepter_mono = (() => {
// 巻き貝の潮汐杖　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
  fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
    const d = u * u + v * v;
    if (d > 1) return -1;
    const nx = u * ca - v * sa, ny = u * sa + v * ca;
    return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
  }, tone, line);
}
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
function poly(p, tone, line = 2) {
  let a = 999, b = 999, c = -999, d = -999;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  fill(a, b, c, d, (x, y) => inside(p, x, y)
    ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1, tone, line);
}
function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
    if (ex * ex + ey * ey > w * w) return -1;
    return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
  }, tone, line);
}
function path(p, w, tone, edge = 0) {
  const h = w / 2, idx = [], val = [];
  for (let k = 1; k < p.length; k++) {
    const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
    const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.15) continue;
        const c = ink(tone, x, y, 0.5);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
  }
  commit(idx, val, edge);
}
function bez(a, b, c, n = 16) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return r;
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}
function bead(x, y, r, edge = 1.6, core = 2) {
  x = Math.round(x); y = Math.round(y);
  for (const o of disc(r + edge)) dot(x + o[0], y + o[1], 1);
  for (const o of disc(r)) dot(x + o[0], y + o[1], core);
}
function layer(fn) {
  const prev = g;
  g = new Uint8Array(N); fn();
  const idx = [];
  for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
  const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
  g = prev;
  return L;
}
function put(L, dx = 0, dy = 0) {
  const fx = typeof dx === "function", ry = Math.round(dy);
  let mx = fx ? 0 : Math.round(dx);
  for (let k = 0; k < L.i.length; k++) {
    const i = L.i[k], x = i % S, y = (i / S) | 0;
    if (fx) mx = Math.round(dx(y));
    dot(x + mx, y + ry, L.c[k]);
  }
}
const store = {};
function bake(key, fn, dx, dy) { put(store[key] || (store[key] = layer(fn)), dx, dy); }

function staff() {
  cap(22, 139, 80, 76, 5.5, 5.5, (x, y, l) => ((x + y) % 7 === 0 && l < 0.7 ? "W" : l > 0.72 ? 0.85 : "K"), 2);
  // 銀の波巻き
  for (let k = 0; k < 4; k++) {
    const t = 0.16 + k * 0.23, x = 22 + 58 * t, y = 139 - 63 * t;
    path(bez([x - 7, y - 4], [x + 2, y - 4], [x + 6, y + 6], 10), 4.5, "W", 1.5);
    path(bez([x - 6, y - 3], [x + 2, y - 3], [x + 5, y + 5], 10), 1, 0.5);
  }
  ell(19, 142, 7, 7, [0.1, 1], 2);
  ell(17, 140, 2, 2, "W", 0);
  cap(72, 76, 86, 88, 4, 4, [0.2, 1], 2);
}
function shell() {
  // 螺塔(奥の細い巻き)から体層へ
  const whorl = (cx, cy, rx, ry) => {
    ell(cx, cy, rx, ry, (x, y, l) => {
      const u = x - cx, v = y - cy;
      const band = (u * 0.8 - v * 0.55 + (v * v) * 0.012 + 200) % 7;
      if (band < 1.3) return l > 0.78 ? 0.65 : "K";
      return 0.34 + l * 0.82;
    }, 2, -0.7);
  };
  cap(71, 34, 62, 18, 6, 1, [0.4, 1], 2);
  whorl(75, 36, 11, 9);
  whorl(83, 44, 17, 14);
  whorl(97, 57, 29, 23);
  // 肩のとげ
  for (const [x, y, tx, ty] of [[76, 33, 79, 22], [90, 36, 98, 24], [108, 41, 119, 31], [121, 53, 135, 47]]) {
    cap(x, y, tx, ty, 4.5, 0.6, [0.45, 1], 1.5);
  }
  // 殻口
  ell(105, 66, 22, 13, [0.75, 1], 2.5, 0.62);
  ell(107, 68, 16, 7.5, (x, y, l) => clamp(0.75 - l * 0.8), 1.5, 0.62);
  path(bez([86, 57], [105, 49], [123, 71], 18), 1.5, "K");
  cap(116, 79, 129, 88, 5, 1.5, [0.4, 1], 2);
}
function gem() {
  poly([[94, 76], [103, 90], [101, 98], [94, 102], [87, 98], [85, 90]], [0.25, 0.85], 2);
  poly([[94, 79], [88, 91], [94, 93]], "W", 0);
  path([[94, 79], [94, 100]], 1, "K");
  path([[86, 91], [94, 93], [102, 91]], 1, "K");
}
function note(x, y, two) {
  path([[x + 3, y], [x + 3, y - 12]], 2.4, "K", 1.4);
  if (two) {
    path([[x + 12, y - 2], [x + 12, y - 14]], 2.4, "K", 1.4);
    path([[x + 3, y - 12], [x + 12, y - 14]], 4, "K", 1.4);
    ell(x + 9, y - 1, 4, 3, "K", 1.4, -0.4);
  } else path(bez([x + 3, y - 12], [x + 11, y - 9], [x + 8, y - 3], 8), 2.6, "K", 1.4);
  ell(x, y + 1, 4, 3, "K", 1.4, -0.4);
  dot(x - 1, y, 2); dot(x, y, 2);
}
function scene(f, p) {
  const bob = Math.round(Math.sin(p) * 1.4);
  bake("staff", staff);
  bake("shell", shell, -8, 4 + bob);
  bake("gem", gem, -8, 4 - bob);
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 16) % 48) / 48;
    const x = 126 + Math.sin(t * TAU + k) * 5 + t * 6, y = 68 - t * 40;
    if (t < 0.9) note(Math.round(Math.min(130, x)), Math.round(y), k === 1);
  }
  for (let k = 0; k < 4; k++) {
    const t = ((f + k * 12 + 6) % 48) / 48;
    const x = 126 + Math.sin(t * 9 + k * 2) * 6, y = 96 - t * 66;
    bead(Math.min(140, x + (k % 2) * 6), y, t > 0.8 ? 1 : 2 + (k % 2), 1.4);
  }
  twinkle(f, 4, 76, 51, 6);
  twinkle(f, 26, 84, 91, 5);
  twinkle(f, 36, 40, 112, 4);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return seashell_ocarina_scepter_mono;
},
function(){
const romanesco_fractal_head_mono = (() => {
// 螺旋のロマネスコ　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
function poly(p, tone, line = 2) {
  let a = 999, b = 999, c = -999, d = -999;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  fill(a, b, c, d, (x, y) => inside(p, x, y)
    ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1, tone, line);
}
function path(p, w, tone, edge = 0) {
  const h = w / 2, idx = [], val = [];
  for (let k = 1; k < p.length; k++) {
    const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
    const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.15) continue;
        const c = ink(tone, x, y, 0.5);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
  }
  commit(idx, val, edge);
}
function bez(a, b, c, n = 16) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return r;
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}
function layer(fn) {
  const prev = g;
  g = new Uint8Array(N); fn();
  const idx = [];
  for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
  const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
  g = prev;
  return L;
}
function put(L, dx = 0, dy = 0) {
  const fx = typeof dx === "function", ry = Math.round(dy);
  let mx = fx ? 0 : Math.round(dx);
  for (let k = 0; k < L.i.length; k++) {
    const i = L.i[k], x = i % S, y = (i / S) | 0;
    if (fx) mx = Math.round(dx(y));
    dot(x + mx, y + ry, L.c[k]);
  }
}
const store = {};
function bake(key, fn, dx, dy) { put(store[key] || (store[key] = layer(fn)), dx, dy); }

let cell, lum;
function build() {
  cell = new Int16Array(N).fill(-1); lum = new Float32Array(N);
  const list = [];
  for (let i = 1; i <= 76; i++) {
    const h = Math.sqrt(i / 76), th = i * 2.399963;
    const depth = Math.sin(th);
    if (depth < -0.5 && i > 8) continue;
    list.push({ i, h, th, depth, x: 78 + Math.cos(th) * h * 50, y: 24 + h * 86 + depth * h * 11 });
  }
  list.sort((a, b) => a.depth * a.h - b.depth * b.h);
  list.push({ i: 0, h: 0.12, th: 0, depth: 1, x: 78, y: 28 });
  const stamp = (x, y, l, id) => { const i = y * S + x; cell[i] = id; lum[i] = l; };
  const cone = (cx, by, w, hgt, id, base) => {
    // 底が丸い小円錐と輪郭
    const top = by - hgt;
    for (let y = Math.floor(top) - 2; y <= by + w * 0.55 + 2; y++) {
      for (let x = Math.floor(cx - w) - 2; x <= cx + w + 2; x++) {
        if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
        const half = y <= by ? w * Math.pow(clamp((y - top) / hgt), 0.75)
          : w * Math.sqrt(Math.max(0, 1 - Math.pow((y - by) / (w * 0.55), 2)));
        const d = Math.abs(x - cx) - half;
        if (y < top - 1 || y > by + w * 0.55 + 1 || d > 1.3) continue;
        if (d > 0 || y > by + w * 0.55) { stamp(x, y, -1, id); continue; }
        const u = (x - cx) / (half || 1);
        let l = base + 0.34 - u * 0.36 - clamp((y - by + 3) / 8) * 0.3;
        const ring = (y - top + Math.abs(u) * 4) % 6;
        if (ring < 1.2 && y > top + 4) l -= 0.34;
        if (u < -0.2 && u > -0.62 && ring > 2) l += 0.3;
        stamp(x, y, clamp(l), id);
      }
    }
  };
  for (const c of list) {
    const w = 5.5 + c.h * 7, hg = w * 1.9;
    cone(c.x, c.y + w * 0.4, w, hg, c.i, 0.34 + c.depth * 0.08 - Math.cos(c.th) * c.h * 0.14);
  }
}
function leaf(tip, a, b, root, tone) {
  poly([...bez(tip, a, root, 14), ...bez(root, b, tip, 14)], tone, 2);
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const rib = bez(tip, mid, root, 12);
  path(rib, 2, "W", 0);
  for (const k of [3, 6, 9]) {
    const q = rib[k], n = rib[k + 2];
    path([n, [q[0] * 0.5 + a[0] * 0.5, q[1] * 0.5 + a[1] * 0.5]], 1, "W");
    path([n, [q[0] * 0.5 + b[0] * 0.5, q[1] * 0.5 + b[1] * 0.5]], 1, "W");
  }
}
function back() {
  leaf([13, 70], [50, 84], [6, 128], [68, 132], [0.05, 0.45]);
  leaf([143, 70], [106, 84], [150, 128], [88, 132], [0.02, 0.35]);
}
function front() {
  leaf([17, 108], [52, 108], [26, 148], [80, 142], [0.15, 0.55]);
  leaf([139, 108], [104, 108], [130, 148], [76, 142], [0.05, 0.4]);
}
function scene(f, p) {
  if (!cell) build();
  bake("back", back);
  for (let i = 0; i < N; i++) {
    const id = cell[i];
    if (id < 0) continue;
    const l = lum[i];
    if (l < 0) { g[i] = 1; continue; }
    const wave = Math.cos((id % 8) / 8 * TAU * 1 - p);
    g[i] = ink(l + wave * 0.2 + 0.05, i % S, (i / S) | 0, 0);
  }
  bake("front", front);
  for (let k = 0; k < 4; k++) twinkle(f, k * 12, [62, 96, 80, 54][k], [58, 74, 40, 92][k], 5);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return romanesco_fractal_head_mono;
},
function(){
const mon_glass_marble_frog_mono = (() => {
// 硝子ガエル　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
  fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
    const d = u * u + v * v;
    if (d > 1) return -1;
    const nx = u * ca - v * sa, ny = u * sa + v * ca;
    return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
  }, tone, line);
}
function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
    if (ex * ex + ey * ey > w * w) return -1;
    return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
  }, tone, line);
}
function path(p, w, tone, edge = 0) {
  const h = w / 2, idx = [], val = [];
  for (let k = 1; k < p.length; k++) {
    const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
    const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.15) continue;
        const c = ink(tone, x, y, 0.5);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
  }
  commit(idx, val, edge);
}
function bez(a, b, c, n = 16) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return r;
}
function arc(cx, cy, rx, ry, a0, a1, n = 24) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return r;
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}

function scene(f, p) {
  const t = f % 24;
  const hop = t < 12 ? Math.round(Math.sin(t / 12 * Math.PI) * 9) : 0;
  const squash = t >= 12 && t < 18 ? Math.round(Math.sin((t - 12) / 6 * Math.PI) * 3) : 0;
  const y = -hop + squash;
  const glass = (x, Y, l) => (l > 0.86 ? "W" : l > 0.5 ? 0.94 : 0.42 + l * 0.7);
  // 地面の影
  ell(78, 141, 48 - hop, 4, (x, Y) => ((x + Y) % 2 ? "K" : null), 0);
  // 後ろ脚
  for (const s of [-1, 1]) {
    ell(78 + s * 42, 108 + y, 19, 25, glass, 2, s * 0.35);
    path(arc(78 + s * 42, 108 + y, 12, 17, s < 0 ? 1.9 : -1.2, s < 0 ? 4.3 : 1.2, 16), 1.5, "K");
    ell(78 + s * 48, 134 + y * 0.6, 15, 6, [0.5, 1], 2);
    for (let k = 0; k < 3; k++) ell(78 + s * (56 + k * 4) , 134 + y * 0.6 + (1 - k) * 3, 3.5, 3, [0.6, 1], 1.5);
  }
  // 胴
  ell(78, 89 + y, 43 + squash, 40 - squash, glass, 2.5);
  // 目
  for (const s of [-1, 1]) {
    ell(78 + s * 27, 43 + y, 19, 18, glass, 2.5);
    ell(78 + s * 27, 43 + y, 12, 12, "W", 1.5);
    const blink = f >= 40 && f < 43;
    if (blink) path(arc(78 + s * 27, 41 + y, 8, 5, 0.3, 2.84, 10), 3, "K");
    else {
      ell(78 + s * 26, 44 + y, 7.5, 8.5, "K", 0);
      ell(78 + s * 26 - 3, 40 + y, 2.6, 2.6, "W", 0);
      dot(78 + s * 26 + 2, 48 + y, 2);
    }
  }
  // 顔
  ell(78, 67 + y, 26, 9, 0.97, 0);
  path(bez([58, 62 + y], [78, 74 + y], [98, 62 + y]), 2.4, "K");
  dot(72, 56 + y, 1); dot(73, 56 + y, 1); dot(83, 56 + y, 1); dot(84, 56 + y, 1);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) path([[78 + s * (30 + k * 4), 66 + y], [78 + s * (28 + k * 4), 70 + y]], 1.2, "K");
  // ビー玉の渦
  const cy = 97 + y, R = 22;
  ell(78, cy, R, R - 1, "W", 2);
  fill(78 - R, cy - R, 78 + R, cy + R, (x, Y) => {
    const dx = x - 78, dy = Y - cy, r = Math.hypot(dx, dy);
    if (r > R - 2.5) return -1;
    let a = (Math.atan2(dy, dx) / TAU * 3 + r / 14 - f / 16 + 30) % 1;
    return a;
  }, (x, Y, a) => (a < 0.36 ? "K" : a < 0.44 ? 0.5 : a < 0.74 ? "W" : a < 0.92 ? 0.62 : "W"), 0);
  ell(78, cy, 2.5, 2.5, "W", 1);
  path(arc(78, cy, R - 5, R - 6, 3.5, 4.6, 14), 3, "W", 1);
  // 前脚
  for (const s of [-1, 1]) {
    cap(78 + s * 31, 98 + y, 78 + s * 23, 132 + y * 0.7, 8, 6, glass, 2);
    ell(78 + s * 23, 135 + y * 0.7, 9, 5, [0.55, 1], 2);
    for (let k = -1; k <= 1; k++) ell(78 + s * 23 + k * 7, 138 + y * 0.7, 3, 2.5, "W", 1.5);
    path([[78 + s * 31 - 4, 100 + y], [78 + s * 25 - 3, 122 + y]], 2, "W");
  }
  path(arc(78, 89 + y, 36, 33, 3.35, 4.15, 14), 3.5, "W");
  ell(46, 103 + y, 2.5, 2.5, "W", 0);
  twinkle(f, 14, 41, 74 + y, 6);
  twinkle(f, 34, 115, 84 + y, 5);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return mon_glass_marble_frog_mono;
},
function(){
const star_nosed_tentacles_mono = (() => {
// 星鼻モグラ　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
  fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
    const d = u * u + v * v;
    if (d > 1) return -1;
    const nx = u * ca - v * sa, ny = u * sa + v * ca;
    return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
  }, tone, line);
}
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
function poly(p, tone, line = 2) {
  let a = 999, b = 999, c = -999, d = -999;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  fill(a, b, c, d, (x, y) => inside(p, x, y)
    ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1, tone, line);
}
function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
    if (ex * ex + ey * ey > w * w) return -1;
    return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
  }, tone, line);
}
function path(p, w, tone, edge = 0) {
  const h = w / 2, idx = [], val = [];
  for (let k = 1; k < p.length; k++) {
    const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
    const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.15) continue;
        const c = ink(tone, x, y, 0.5);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
  }
  commit(idx, val, edge);
}
function arc(cx, cy, rx, ry, a0, a1, n = 24) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return r;
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}
function layer(fn) {
  const prev = g;
  g = new Uint8Array(N); fn();
  const idx = [];
  for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
  const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
  g = prev;
  return L;
}
function put(L, dx = 0, dy = 0) {
  const fx = typeof dx === "function", ry = Math.round(dy);
  let mx = fx ? 0 : Math.round(dx);
  for (let k = 0; k < L.i.length; k++) {
    const i = L.i[k], x = i % S, y = (i / S) | 0;
    if (fx) mx = Math.round(dx(y));
    dot(x + mx, y + ry, L.c[k]);
  }
}
const store = {};
function bake(key, fn, dx, dy) { put(store[key] || (store[key] = layer(fn)), dx, dy); }

function head() {
  const fur = (x, y, l) => {
    const dx = x - 78, dy = y - 74;
    const a = Math.atan2(dy, dx), r = Math.hypot(dx, dy);
    const h = hash((a * 46) | 0, ((r + hash((a * 46) | 0, 3) * 9) / 8) | 0);
    if (h > 0.9 - l * 0.3) return "W";
    return l > 0.75 ? 0.35 : l > 0.55 ? 0.12 : "K";
  };
  const pts = [];
  for (let i = 0; i < 80; i++) {
    const a = i / 80 * TAU, k = i % 2 ? 1 : 1.07;
    pts.push([78 + Math.cos(a) * 59 * k, 73 + Math.sin(a) * 56 * k]);
  }
  poly(pts, (x, y) => fur(x, y, clamp(0.75 - ((x - 60) ** 2 + (y - 42) ** 2) / 7000)), 2);
  // ちいさな目
  for (const s of [-1, 1]) {
    ell(78 + s * 38, 48, 6, 5, "W", 1.5);
    ell(78 + s * 38, 49, 4, 4, "K", 0);
    dot(77 + s * 38, 47, 2); dot(76 + s * 38, 47, 2);
  }
}
function paws() {
  for (const s of [-1, 1]) {
    ell(78 + s * 49, 123, 16, 12, [0.45, 1], 2, s * 0.3);
    for (let k = 0; k < 5; k++) {
      const x = 78 + s * (37 + k * 6.5), y = 129 + Math.sin(k / 4 * Math.PI) * 5;
      cap(x, y - 4, x + s * (k - 2) * 1.2, y + 7, 3.6, 2.6, [0.5, 1], 1.5);
      cap(x + s * (k - 2) * 1.4, y + 9, x + s * (k - 2) * 2, y + 14, 1.8, 0.4, "W", 1.5);
    }
  }
}
function scene(f, p) {
  bake("head", head);
  const cx = 78, cy = 84;
  // 22本の触手(左右11本ずつ)
  for (let i = 0; i < 22; i++) {
    const a = (i + 0.5) / 22 * TAU - Math.PI / 2;
    const inner = i % 5 === 0 ? 0.82 : 1;
    const len = (i % 2 ? 32 : 39) * inner + Math.sin(p * 3 + i * 1.9) * 2;
    const bend = Math.sin(p * 2 + i * 2.3) * 0.2;
    const sx = cx + Math.cos(a) * 14, sy = cy + Math.sin(a) * 14;
    const mx = cx + Math.cos(a) * len * 0.66, my = cy + Math.sin(a) * len * 0.66;
    const ex = cx + Math.cos(a + bend) * len, ey = cy + Math.sin(a + bend) * len;
    cap(sx, sy, mx, my, 4.4, 3.5, [0.55, 1], 1.6);
    cap(mx, my, ex, ey, 3.5, 2.6, [0.65, 1], 1.6);
    cap(sx, sy, mx, my, 2.4, 1.8, (x, y, l) => 0.6 + l * 0.6, 0);
    dot(ex, ey, 1); dot(mx, my, 1);
  }
  ell(cx, cy, 17, 17, [0.45, 1], 2);
  for (const s of [-1, 1]) {
    ell(cx + s * 6, cy + 1, 4, 5.5 + (f % 24 < 4 ? 1 : 0), "K", 0);
    dot(cx + s * 6 - 1, cy - 2, 2);
  }
  path(arc(cx, cy, 13, 13, 3.6, 4.6, 10), 2, "W");
  path([[cx, cy - 13], [cx, cy - 7]], 1.4, "K");
  bake("paws", paws);
  twinkle(f, 10, 36, 35, 4);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return star_nosed_tentacles_mono;
},
function(){
const kayak_spray_skirt_ring_mono = (() => {
// カヤックの防水腰幕　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
  fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
    const d = u * u + v * v;
    if (d > 1) return -1;
    const nx = u * ca - v * sa, ny = u * sa + v * ca;
    return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
  }, tone, line);
}
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
function poly(p, tone, line = 2) {
  let a = 999, b = 999, c = -999, d = -999;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  fill(a, b, c, d, (x, y) => inside(p, x, y)
    ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1, tone, line);
}
function rect(x, y, w, h, tone, line = 0) {
  fill(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h
    ? clamp(1 - (X - x) / w * 0.5 - (Y - y) / h * 0.5) : -1), tone, line);
}
function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
    if (ex * ex + ey * ey > w * w) return -1;
    return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
  }, tone, line);
}
function path(p, w, tone, edge = 0) {
  const h = w / 2, idx = [], val = [];
  for (let k = 1; k < p.length; k++) {
    const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
    const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.15) continue;
        const c = ink(tone, x, y, 0.5);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
  }
  commit(idx, val, edge);
}
function bez(a, b, c, n = 16) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return r;
}
function arc(cx, cy, rx, ry, a0, a1, n = 24) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return r;
}
function cyl(cx, y0, y1, rx, ry, tone, line = 2) {
  fill(cx - rx, y0, cx + rx, y1 + ry, (x, y) => {
    const u = (x - cx) / rx;
    if (u < -1 || u > 1 || y < y0 || y > y1 + ry * Math.sqrt(1 - u * u)) return -1;
    return clamp(1 - Math.abs(u + 0.36) * 0.78);
  }, tone, line);
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}
function bead(x, y, r, edge = 1.6, core = 2) {
  x = Math.round(x); y = Math.round(y);
  for (const o of disc(r + edge)) dot(x + o[0], y + o[1], 1);
  for (const o of disc(r)) dot(x + o[0], y + o[1], core);
}
function layer(fn) {
  const prev = g;
  g = new Uint8Array(N); fn();
  const idx = [];
  for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
  const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
  g = prev;
  return L;
}
function put(L, dx = 0, dy = 0) {
  const fx = typeof dx === "function", ry = Math.round(dy);
  let mx = fx ? 0 : Math.round(dx);
  for (let k = 0; k < L.i.length; k++) {
    const i = L.i[k], x = i % S, y = (i / S) | 0;
    if (fx) mx = Math.round(dx(y));
    dot(x + mx, y + ry, L.c[k]);
  }
}
const store = {};
function bake(key, fn, dx, dy) { put(store[key] || (store[key] = layer(fn)), dx, dy); }

function deck() {
  // 楕円の外周ゴム縁と幕面
  ell(78, 104, 66, 32, (x, y, l) => (l > 0.8 ? "W" : 0.45 + l * 0.45), 2.5);
  ell(78, 102, 58, 25, (x, y, l) => ((x + y * 2) % 6 === 0 && l > 0.45 ? "W" : l > 0.78 ? 0.3 : "K"), 1.5);
  // 縫い目ステッチ
  const st = arc(78, 102, 52, 21, 0, TAU, 220);
  st.forEach((s, i) => { if (i % 6 < 3) dot(s[0], s[1], 2); });
  for (const s of [-1, 1]) {
    path([[78 + s * 25, 101], [78 + s * 53, 112]], 2.2, "W", 1);
    path([[78 + s * 25, 90], [78 + s * 48, 87]], 1.4, "W");
    ell(78 + s * 60, 112, 4, 4, [0.3, 1], 1.5);
  }
}
function tube() {
  cyl(78, 46, 96, 29, 12, (x, y, l) => {
    const u = (x - 78) / 29;
    if (u > -0.62 && u < -0.42) return "W";
    if (u > -0.36 && u < -0.29) return "W";
    if (u > 0.78) return 0.45;
    return l * 0.28;
  }, 2.5);
  // 青い帯
  fill(49, 68, 107, 90, (x, y) => {
    const u = (x - 78) / 29, d = y - 71 - 12 * Math.sqrt(Math.max(0, 1 - u * u)) * 0.9;
    return Math.abs(u) <= 1 && d >= 0 && d <= 9 ? clamp(1 - Math.abs(u + 0.36) * 0.75) : -1;
  }, (x, y, l) => l * 0.75 + 0.28, 1.5);
  ell(78, 47, 29, 13, [0.55, 1], 2);
  ell(78, 48, 22, 8.5, "K", 1);
  path(arc(78, 49, 18, 6, 0.4, 2.7, 16), 1.4, "W");
}
function loop(dy) {
  cap(78, 108, 78, 116 + dy, 5, 4, "K", 2);
  const y = 129 + dy;
  ell(78, y, 18, 11, (x, Y) => ((x - Y + 200) % 8 < 3 ? "K" : "W"), 2.5);
  ell(78, y, 10, 4.5, "K", 2);
  path(arc(78, y, 14, 8, 3.5, 4.7, 12), 1.5, "W");
  rect(72, 114 + dy, 12, 6, [0.4, 1], 2);
}
function drop(x, y, r) {
  poly([[x, y - r * 2.3], [x + r, y - r * 0.2], [x - r, y - r * 0.2]], "W", 1.6);
  ell(x, y, r + 0.5, r + 0.5, "W", 1.6);
  ell(x, y, r, r, [0.7, 1.2], 0);
  path([[x, y - r * 2], [x, y - r]], r * 0.9, "W");
}
function scene(f, p) {
  bake("deck", deck);
  const b = Math.round(Math.sin(p * 2) * 2.4);
  bake("tube", tube, 0, b);
  loop(Math.round(Math.sin(p * 2 - 0.9) * 2.6));
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 8 + (s > 0 ? 4 : 0)) % 24) / 24;
      const x = 78 + s * (38 + k * 7 + t * 9), y = 82 - Math.sin(t * Math.PI) * (26 - k * 4) + t * 8 - k * 2;
      if (t < 0.92) drop(Math.round(x), Math.round(y), 3.6 - t * 1.8);
    }
    // 巻き込む波頭
    const w = Math.round(Math.sin(p * 2 + s) * 2);
    const X = u => 78 + s * u;
    const face = [...bez([X(66), 141], [X(70), 110 + w], [X(52), 116 + w], 16), ...bez([X(52), 116 + w], [X(63), 118 + w], [X(56), 128 + w], 10), ...bez([X(56), 128 + w], [X(48), 141], [X(28), 141], 12)];
    poly(face, (x, y) => (Math.hypot(x - X(50), y - 134) % 7 < 2.2 ? 0.25 : "W"), 2);
    for (const [u, v, r] of [[52, 115, 2.6], [57, 114, 2], [62, 117, 1.6]]) bead(X(u), v + w, r, 1.2);
    bead(X(46), 114 - w * 2, 1.2, 1.4);
  }
  twinkle(f, 6, 60, 70 + b, 5);
  twinkle(f, 28, 118, 100, 4);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return kayak_spray_skirt_ring_mono;
},
function(){
const english_deerstalker_hat_mono = (() => {
// 格子の探偵帽　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
  fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
    const d = u * u + v * v;
    if (d > 1) return -1;
    const nx = u * ca - v * sa, ny = u * sa + v * ca;
    return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
  }, tone, line);
}
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
function poly(p, tone, line = 2) {
  let a = 999, b = 999, c = -999, d = -999;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  fill(a, b, c, d, (x, y) => inside(p, x, y)
    ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1, tone, line);
}
function path(p, w, tone, edge = 0) {
  const h = w / 2, idx = [], val = [];
  for (let k = 1; k < p.length; k++) {
    const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
    const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.15) continue;
        const c = ink(tone, x, y, 0.5);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
  }
  commit(idx, val, edge);
}
function bez(a, b, c, n = 16) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return r;
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}
function bead(x, y, r, edge = 1.6, core = 2) {
  x = Math.round(x); y = Math.round(y);
  for (const o of disc(r + edge)) dot(x + o[0], y + o[1], 1);
  for (const o of disc(r)) dot(x + o[0], y + o[1], core);
}
function layer(fn) {
  const prev = g;
  g = new Uint8Array(N); fn();
  const idx = [];
  for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
  const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
  g = prev;
  return L;
}
function put(L, dx = 0, dy = 0) {
  const fx = typeof dx === "function", ry = Math.round(dy);
  let mx = fx ? 0 : Math.round(dx);
  for (let k = 0; k < L.i.length; k++) {
    const i = L.i[k], x = i % S, y = (i / S) | 0;
    if (fx) mx = Math.round(dx(y));
    dot(x + mx, y + ry, L.c[k]);
  }
}
const store = {};
function bake(key, fn, dx, dy) { put(store[key] || (store[key] = layer(fn)), dx, dy); }

function check(x, y) {
  // 千鳥格子 8x8
  const T = ["11110010", "11110001", "11111000", "11110100", "10000000", "01000000", "00100000", "00010000"];
  return T[y & 7][x & 7] === "1" ? 1 : 0;
}
const tweed = base => (x, y, l) => {
  const lit = clamp(base + l * 0.5);
  if (l > 0.86) return check(x, y) ? 0.6 : "W";
  return check(x, y) ? lit * 0.3 : clamp(lit + 0.38);
};
function crownShape() {
  return [[31, 108], [32, 88], [38, 70], [48, 56], [62, 47], [78, 44], [94, 47], [108, 56], [118, 70], [124, 88], [125, 108], [104, 116], [78, 119], [52, 116]];
}
function hat() {
  // 後ろのつば
  poly([[112, 96], [134, 101], [144, 112], [143, 120], [130, 121], [106, 111]], tweed(0.0), 2.5);
  path(bez([116, 101], [136, 105], [140, 117], 10), 1.2, "W");
  const cr = crownShape();
  poly(cr, (x, y) => tweed(0.02)(x, y, clamp(1.05 - Math.hypot(x - 57, y - 62) / 74)), 2.5);
  // はぎ目
  path(bez([78, 45], [52, 58], [50, 110], 20), 2, "K");
  path(bez([78, 45], [104, 58], [108, 110], 20), 2, "K");
  path(bez([80, 47], [53, 61], [52.5, 108], 20).filter((_, i) => i % 2 === 0), 1, "W");
  // 耳当て
  poly([[55, 64], [101, 64], [104, 84], [98, 102], [88, 111], [78, 113], [68, 111], [58, 102], [52, 84]], tweed(0.18), 2.5);
  const st = [[58, 68], [56, 84], [61, 99], [70, 107], [78, 109], [86, 107], [95, 99], [100, 84], [98, 68]];
  for (let i = 1; i < st.length; i++) {
    const a = st[i - 1], b = st[i];
    for (let k = 0; k < 8; k += 4) path([[a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8], [a[0] + (b[0] - a[0]) * (k + 2) / 8, a[1] + (b[1] - a[1]) * (k + 2) / 8]], 1.6, "W", 0.8);
  }
  // 前のつば
  poly([[32, 100], [52, 112], [78, 116], [76, 126], [58, 134], [36, 134], [18, 126], [12, 117], [18, 108]], tweed(0.1), 2.5);
  path(bez([15, 118], [30, 134], [74, 123], 18), 2.5, "K");
  path(bez([20, 116], [34, 128], [70, 121], 18), 1.4, "W");
  // 鍔元の帯
  path(bez([32, 104], [78, 126], [124, 104], 24), 5, "K", 1);
  path(bez([34, 103], [78, 123], [122, 103], 24), 1, "W");
  ell(78, 112, 4, 4, [0.3, 1], 2);
}
function scene(f, p) {
  bake("hat", hat);
  const b = Math.sin(p * 2), dy = Math.round(b * 3);
  // 頭頂のリボン結び
  for (const s of [-1, 1]) {
    const ty = 30 + Math.round(b * s * 2) + dy;
    path(bez([78, 44], [78 + s * 16, 56], [78 + s * (18 + b * 2), 68 + dy], 12), 5, [0.15, 0.15], 2);
    poly([[78, 43], [78 + s * 14, ty - 6], [78 + s * 26, ty - 2], [78 + s * 26, ty + 9], [78 + s * 15, ty + 14]], tweed(0.25), 2.5);
    poly([[78 + s * 6, 41], [78 + s * 18, ty + 1], [78 + s * 19, ty + 7]], "K", 0);
  }
  ell(78, 43, 7, 6.5, tweed(0.3), 2);
  twinkle(f, 8, 46, 66, 5);
  twinkle(f, 32, 30, 119, 4);
  // ひらめきの「？」
  const q = Math.round(Math.sin(p) * 2);
  path([[121, 31 + q], [122, 27 + q], [127, 24 + q], [133, 26 + q], [134, 32 + q], [128, 37 + q], [127, 43 + q]], 3.6, "W", 2);
  bead(127, 51 + q, 2, 2);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return english_deerstalker_hat_mono;
},
function(){
const moroccan_avocado_shake_mono = (() => {
// アボカドシェイク　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
  fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
    const d = u * u + v * v;
    if (d > 1) return -1;
    const nx = u * ca - v * sa, ny = u * sa + v * ca;
    return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
  }, tone, line);
}
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
function poly(p, tone, line = 2) {
  let a = 999, b = 999, c = -999, d = -999;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  fill(a, b, c, d, (x, y) => inside(p, x, y)
    ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1, tone, line);
}
function path(p, w, tone, edge = 0) {
  const h = w / 2, idx = [], val = [];
  for (let k = 1; k < p.length; k++) {
    const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
    const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.15) continue;
        const c = ink(tone, x, y, 0.5);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
  }
  commit(idx, val, edge);
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}
function layer(fn) {
  const prev = g;
  g = new Uint8Array(N); fn();
  const idx = [];
  for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
  const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
  g = prev;
  return L;
}
function put(L, dx = 0, dy = 0) {
  const fx = typeof dx === "function", ry = Math.round(dy);
  let mx = fx ? 0 : Math.round(dx);
  for (let k = 0; k < L.i.length; k++) {
    const i = L.i[k], x = i % S, y = (i / S) | 0;
    if (fx) mx = Math.round(dx(y));
    dot(x + mx, y + ry, L.c[k]);
  }
}
const store = {};
function bake(key, fn, dx, dy) { put(store[key] || (store[key] = layer(fn)), dx, dy); }

function glass() {
  const half = y => 33 - (y - 50) * 0.11;
  // ガラス外形
  poly([[43, 50], [113, 50], [104, 141], [52, 141]], "W", 2.5);
  // シェイク
  fill(44, 57, 112, 131, (x, y) => {
    const h = half(y) - 4, u = (x - 78) / h;
    return Math.abs(u) <= 1 && y >= 57 && y <= 129 ? clamp(1 - Math.abs(u + 0.35) * 0.75) : -1;
  }, (x, y, l) => {
    const w1 = y - 78 - Math.sin(x * 0.13) * 4, w2 = y - 103 - Math.sin(x * 0.11 + 2) * 5;
    let t = 0.42 + l * 0.52;
    if (w1 < 0) t += 0.14;
    if (w2 > 0) t -= 0.2;
    if (Math.abs(w1) < 1.5 || Math.abs(w2) < 1.5) return "W";
    if (Math.abs(w1 - 3) < 1 || Math.abs(w2 - 3) < 1) t -= 0.35;
    if (hash(x, y) > 0.985) return "K";
    return t;
  }, 1.5);
  // 底の厚み
  poly([[55, 131], [101, 131], [100, 137], [56, 137]], (x) => (x < 66 ? "W" : x > 90 ? 0.25 : 0.7), 1.5);
  // 映り込み
  path([[50, 60], [56, 124]], 4, "W");
  path([[57, 60], [59.5, 84]], 1.6, "W");
  path([[105, 66], [101, 112]], 1.6, "W");
  ell(78, 52, 34, 7, "W", 2);
  ell(78, 53, 30, 4.5, 0.8, 1);
}
function walnut(x, y, r, a) {
  ell(x, y, r, r * 0.85, [0.3, 1], 2, a);
  const c = Math.cos(a), s = Math.sin(a);
  const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  path([P(0, -r * 0.8), P(1.5, -r * 0.3), P(-1.5, r * 0.2), P(0, r * 0.7)], 1.8, "K");
  for (const k of [-1, 1]) path([P(k * r * 0.75, -r * 0.2), P(k * r * 0.35, 0), P(k * r * 0.65, r * 0.35)], 1.4, "K");
}
function date(x, y, rx, ry, a) {
  ell(x, y, rx, ry, (X, Y, l) => (l > 0.82 ? 0.8 : l * 0.35), 2, a);
  const c = Math.cos(a), s = Math.sin(a);
  for (const k of [-3, 1, 4]) path([[x - rx * 0.6 * c - k * s, y - rx * 0.6 * s + k * c], [x + rx * 0.5 * c - k * s * 0.6, y + rx * 0.5 * s + k * c * 0.6]], 1, "W");
}
function scene(f, p) {
  bake("glass", glass);
  const a = Math.sin(p) * 0.14, b = Math.round(Math.sin(p * 2) * 1.2);
  date(55, 46 + b, 13, 9, -0.45 + a);
  date(103, 45 - b, 12, 9, 0.5 - a);
  walnut(72, 37 - b, 13, -0.3 + a);
  walnut(92, 36 + b, 11, 0.5 + a);
  date(80, 49, 11, 7, 0.1 - a);
  walnut(64, 52, 8, 0.6 - a);
  walnut(95, 51, 8, -0.5 + a);
  walnut(81, 22 + b, 8.5, a * 2);
  for (const [x, y] of [[48, 54], [86, 56], [106, 53], [71, 55]]) ell(x, y, 2.6, 2, "W", 1.4);
  // 艶の流れ
  const t = f % 48;
  if (t < 30) {
    const y = 62 + t * 2;
    path([[62, y], [62.5, Math.min(126, y + 9)]], 3, "W", 1);
  }
  twinkle(f, 0, 93, 72, 5);
  twinkle(f, 18, 70, 92, 5);
  twinkle(f, 34, 90, 116, 4);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return moroccan_avocado_shake_mono;
},
function(){
const magnetic_robot_dressup_mono = (() => {
// 磁石の着せ替えロボ　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
  fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
    const d = u * u + v * v;
    if (d > 1) return -1;
    const nx = u * ca - v * sa, ny = u * sa + v * ca;
    return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
  }, tone, line);
}
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
function poly(p, tone, line = 2) {
  let a = 999, b = 999, c = -999, d = -999;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  fill(a, b, c, d, (x, y) => inside(p, x, y)
    ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1, tone, line);
}
function rect(x, y, w, h, tone, line = 0) {
  fill(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h
    ? clamp(1 - (X - x) / w * 0.5 - (Y - y) / h * 0.5) : -1), tone, line);
}
function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
    if (ex * ex + ey * ey > w * w) return -1;
    return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
  }, tone, line);
}
function path(p, w, tone, edge = 0) {
  const h = w / 2, idx = [], val = [];
  for (let k = 1; k < p.length; k++) {
    const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
    const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.15) continue;
        const c = ink(tone, x, y, 0.5);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
  }
  commit(idx, val, edge);
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}
function layer(fn) {
  const prev = g;
  g = new Uint8Array(N); fn();
  const idx = [];
  for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
  const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
  g = prev;
  return L;
}
function put(L, dx = 0, dy = 0) {
  const fx = typeof dx === "function", ry = Math.round(dy);
  let mx = fx ? 0 : Math.round(dx);
  for (let k = 0; k < L.i.length; k++) {
    const i = L.i[k], x = i % S, y = (i / S) | 0;
    if (fx) mx = Math.round(dx(y));
    dot(x + mx, y + ry, L.c[k]);
  }
}
const store = {};
function bake(key, fn, dx, dy) { put(store[key] || (store[key] = layer(fn)), dx, dy); }

function tin() {
  rect(12, 18, 101, 124, (x, y) => (x < 15 || y < 21 ? "W" : 0.34), 2.5);
  // 蓋の内側(白地)
  poly([[21, 27], [104, 27], [104, 133], [21, 133]], (x, y) => ((x % 7 === 0 && y % 7 === 0) ? "K" : 0.95), 2);
  for (const [x, y] of [[16.5, 22.5], [108, 22.5], [16.5, 137], [108, 137]]) { ell(x, y, 2.6, 2.6, "W", 1); dot(x, y, 1); }
  // 胴
  rect(42, 80, 42, 31, (x, y, l) => (x < 46 ? "W" : 0.35 + l * 0.6), 2.5);
  ell(63, 94, 10, 10, "W", 2);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; dot(63 + Math.cos(a) * 7.5, 94 + Math.sin(a) * 7.5, 1); }
  rect(46, 104, 9, 4, "K"); rect(71, 104, 9, 4, "K");
  rect(56, 74, 14, 5, [0.4, 0.9], 2);
  // 脚
  for (const x of [50, 76]) {
    cap(x, 112, x, 122, 4, 4, [0.3, 1], 2);
    path([[x - 4, 115], [x + 4, 115]], 1, "K"); path([[x - 4, 119], [x + 4, 119]], 1, "K");
    poly([[x - 10, 130], [x - 6, 123], [x + 6, 123], [x + 10, 130]], "K", 2);
    path([[x - 5, 125], [x + 2, 125]], 1.4, "W");
  }
  // 部品置き場
  poly([[119, 22], [144, 22], [144, 138], [119, 138]], (x, y) => ((x + y) % 4 === 0 ? 0.3 : 0.9), 2.5);
}
function eyes(x, y, kind) {
  ell(x, y, 8, 8, "W", 2);
  if (kind === 0) { ell(x + 1, y + 1, 4, 4, "K", 0); dot(x - 1, y - 1, 2); dot(x, y - 1, 2); }
  else if (kind === 1) {
    path([[x - 5, y], [x + 5, y]], 3, "K"); path([[x, y - 5], [x, y + 5]], 3, "K");
    dot(x, y, 2);
  } else { ell(x, y, 5.5, 5.5, "K", 0); ell(x, y, 3, 3, "W", 0); dot(x, y, 1); }
}
function heart(x, y, s) {
  const pts = [];
  for (let i = 0; i < 30; i++) {
    const t = i / 30 * TAU;
    pts.push([x + Math.pow(Math.sin(t), 3) * s, y - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s / 16]);
  }
  poly(pts, [0.1, 0.6], 2);
  dot(x - s / 2, y - s / 3, 2); dot(x - s / 2 + 1, y - s / 3 - 1, 2);
}
function hand(x, y, s) {
  cap(x, y, x + s * 10, y + 14, 4.5, 4, [0.4, 1], 2);
  ell(x + s * 12, y + 19, 6.5, 6.5, "W", 2);
  poly([[x + s * 12, y + 19], [x + s * 12 - 4, y + 27], [x + s * 12 + 4, y + 27]], "K", 0);
  ell(x, y, 5, 5, [0.3, 1], 2);
}
function scene(f, p) {
  bake("tin", tin);
  const swap = f % 24, kind = (f / 24) | 0;
  const wave = Math.sin(p * 2);
  hand(40, 84 + Math.round(wave * 2), -1);
  hand(86, 84 - Math.round(wave * 2), 1);
  // 頭
  const hb = Math.round(Math.sin(p * 4) * 0.8);
  cap(63, 40, 63 + Math.sin(p * 2) * 5, 31 + hb, 2, 2, "W", 1.5);
  ell(63 + Math.sin(p * 2) * 6, 33 + hb, 4.5, 4.5, f % 12 < 6 ? "W" : "K", 2);
  poly([[41, 40], [85, 40], [89, 44], [89, 71], [85, 74], [41, 74], [37, 71], [37, 44]], (x, y, l) => (y < 44 || x < 41 ? "W" : 0.3 + l * 0.6), 2.5);
  ell(35, 57, 3.5, 7, [0.3, 1], 2); ell(91, 57, 3.5, 7, [0.1, 0.8], 2);
  const pop = swap < 4 ? [0, -4, -6, -2][swap] : 0;
  eyes(52, 54 + pop, kind);
  eyes(74, 54 + (swap >= 2 && swap < 6 ? [0, -4, -6, -2][swap - 2] : 0), kind);
  rect(51, 66, 25, 5, "W", 1.5);
  for (let x = 54; x < 75; x += 4) rect(x, 66, 1, 5, "K");
  // 予備の磁石パーツ(交互に光る)
  eyes(131.5, 36 + (swap >= 20 ? -2 : 0), (kind + 1) % 2);
  eyes(131.5, 57, 2);
  heart(131.5, 80 + Math.round(wave), 10);
  hand(125, 92, 1);
  path([[127, 128], [137, 128]], 6, "K", 1); path([[128, 127], [136, 127]], 1.4, "W");
  if (swap < 8) {
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU, r = 12 + swap * 1.5;
      if (swap > 1 && swap < 7) path([[63 + Math.cos(a) * (r + 18), 54 + Math.sin(a) * r], [63 + Math.cos(a) * (r + 21), 54 + Math.sin(a) * (r + 3)]], 2, "K", 1);
    }
  }
  twinkle(f, 6, 30, 36, 5);
  twinkle(f, 30, 95, 122, 5);
  twinkle(f, 18, 139, 49, 4);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return magnetic_robot_dressup_mono;
},
function(){
const bamboo_hanging_flower_basket_mono = (() => {
// 竹細工の掛け花入れ　1bit 12fps 48コマ
const canvas = document.createElement("canvas");
const S = 156, N = S * S, INK = 0xff1a1010, PAPER = 0xfffbffff, TAU = Math.PI * 2;
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const msk = new Uint8Array(N);
let g = new Uint8Array(N); // 0=透明 1=黒 2=白
const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// tone: 明るさ0..1 / "K" / "W" / [暗,明](光源で補間) / 関数(x,y,light)
function ink(t, x, y, l) {
  if (typeof t === "function") t = t(x, y, l);
  else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
  if (t === null) return 0;
  if (t === "K") return 1;
  if (t === "W" || t >= 0.97) return 2;
  if (t <= 0.03) return 1;
  return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
}
function dot(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
}
const discs = {};
function disc(r) {
  if (discs[r]) return discs[r];
  const o = [], n = Math.ceil(r);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
  return (discs[r] = o);
}
function commit(idx, val, line) {
  if (line > 0) {
    const r = disc(line);
    for (const i of idx) {
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < r.length; k++) {
        const X = x + r[k][0], Y = y + r[k][1];
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
      }
    }
  }
  for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
}
// line: 外側の黒輪郭(px) / -1 は描画済みの面の内側だけに塗る
function fill(x0, y0, x1, y1, test, tone, line) {
  const clip = line < 0;
  const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
  const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
  const idx = [], val = [];
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const l = test(x, y);
      if (l < 0) continue;
      const c = ink(tone, x, y, l);
      if (!c) continue;
      idx.push(i); val.push(c); msk[i] = 1;
    }
  }
  commit(idx, val, line);
}
function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
  fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
    const d = u * u + v * v;
    if (d > 1) return -1;
    const nx = u * ca - v * sa, ny = u * sa + v * ca;
    return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
  }, tone, line);
}
function inside(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
function poly(p, tone, line = 2) {
  let a = 999, b = 999, c = -999, d = -999;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
  fill(a, b, c, d, (x, y) => inside(p, x, y)
    ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : -1, tone, line);
}
function path(p, w, tone, edge = 0) {
  const h = w / 2, idx = [], val = [];
  for (let k = 1; k < p.length; k++) {
    const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
    const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.15) continue;
        const c = ink(tone, x, y, 0.5);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
  }
  commit(idx, val, edge);
}
function bez(a, b, c, n = 16) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    r.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return r;
}
function arc(cx, cy, rx, ry, a0, a1, n = 24) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return r;
}
function spark(x, y, r) {
  r = Math.round(r);
  if (r < 1) return;
  x = Math.round(x); y = Math.round(y);
  for (let i = -r - 1; i <= r + 1; i++) {
    dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
  }
  dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
  for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
  if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
}
function twinkle(f, at, x, y, R = 5) {
  const t = (f - at + 48) % 48;
  if (t < 12) spark(x, y, R * [0.3, 0.55, 0.8, 1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25][t]);
}
function bead(x, y, r, edge = 1.6, core = 2) {
  x = Math.round(x); y = Math.round(y);
  for (const o of disc(r + edge)) dot(x + o[0], y + o[1], 1);
  for (const o of disc(r)) dot(x + o[0], y + o[1], core);
}
function layer(fn) {
  const prev = g;
  g = new Uint8Array(N); fn();
  const idx = [];
  for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
  const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
  g = prev;
  return L;
}
function put(L, dx = 0, dy = 0) {
  const fx = typeof dx === "function", ry = Math.round(dy);
  let mx = fx ? 0 : Math.round(dx);
  for (let k = 0; k < L.i.length; k++) {
    const i = L.i[k], x = i % S, y = (i / S) | 0;
    if (fx) mx = Math.round(dx(y));
    dot(x + mx, y + ry, L.c[k]);
  }
}
const store = {};
function bake(key, fn, dx, dy) { put(store[key] || (store[key] = layer(fn)), dx, dy); }

function weave(x, y, l, cx) {
  const u = x - cx;
  const a = ((u + y) % 9 + 9) % 9, b = ((y - u) % 9 + 9) % 9;
  if (a < 2 && b < 2) return "K";
  const over = (Math.floor((u + y) / 9) + Math.floor((y - u) / 9)) & 1;
  if (over ? a < 2 : b < 2) return "K";
  const m = over ? b : a;
  if (m > 3 && m < 6 && l > 0.45) return "W";
  return clamp(l * 1.05 - (m < 2 ? 0.25 : 0) + 0.06);
}
function basket() {
  // 吊り手
  path(arc(72, 29, 10, 13, 0, TAU, 40), 5, [0.6, 0.6], 2);
  ell(72, 16, 4, 4, "K", 1); dot(71, 15, 2);
  // 上の胴(瓢箪の上玉)と下玉
  ell(72, 66, 25, 23, (x, y, l) => weave(x, y, l, 72), 2.5);
  ell(72, 112, 42, 33, (x, y, l) => weave(x, y, l, 72), 2.5);
  poly([[57, 41], [87, 41], [84, 49], [60, 49]], (x) => (x % 4 < 1 ? "K" : 0.7), 2);
  path([[58, 41], [86, 41]], 5, [0.85, 0.85], 2);
  // くびれの編み紐
  path(bez([54, 82], [72, 90], [90, 82], 16), 9, (x, y) => ((x + y) % 5 < 2 ? "K" : "W"), 2);
  path(bez([52, 138], [72, 148], [92, 138], 16), 6, (x, y) => ((x - y + 300) % 6 < 2 ? "K" : 0.75), 2);
  path(bez([47, 100], [44, 112], [50, 128], 12), 2, "W");
}
function petal(x, y, a, r) {
  ell(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r, r * 0.88, (X, Y, l) => {
    const d = Math.hypot(X - x, Y - y);
    if (d < r * 0.95) return 0.12;
    return 0.34 + l * 0.6;
  }, 2, a);
}
function leafShape(tip, a, b, root) {
  poly([...bez(root, a, tip, 14), ...bez(tip, b, root, 14)], (x, y, l) => (l > 0.75 ? 0.45 : l * 0.35), 2);
  const mid = bez(root, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], tip, 12);
  path(mid.slice(0, 11), 1.5, "W");
  for (const k of [3, 6]) {
    path([mid[k], [(mid[k + 3][0] + a[0]) / 2, (mid[k + 3][1] + a[1]) / 2]], 1, "W");
    path([mid[k], [(mid[k + 3][0] + b[0]) / 2, (mid[k + 3][1] + b[1]) / 2]], 1, "W");
  }
}
function flower() {
  leafShape([133, 24], [96, 22], [128, 54], [88, 50]);
  leafShape([22, 62], [34, 38], [50, 66], [68, 47]);
  leafShape([136, 78], [128, 52], [108, 74], [96, 52]);
  for (let k = 0; k < 5; k++) petal(96, 40, k / 5 * TAU - 1.9, 13);
  ell(96, 41, 9, 8, [0.6, 1.1], 2);
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * TAU, x = 96 + Math.cos(a) * 5.5, y = 40 + Math.sin(a) * 4.5;
    path([[96, 41], [x, y]], 1, "K");
    bead(x, y, 1, 1);
  }
}
function scene(f, p) {
  const sway = y => Math.sin(p) * Math.max(0, y - 14) / 36;
  bake("basket", basket, sway);
  bake("flower", flower, y => Math.sin(p - 0.4) * (y - 10) / 36 + Math.sin(p) * 0.6);
  twinkle(f, 0, 58 + Math.round(sway(104)), 104, 5);
  twinkle(f, 16, 114, 34, 5);
  twinkle(f, 32, 66 + Math.round(sway(62)), 60, 4);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  g.fill(0);
  scene(f, f / 48 * TAU);
  for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return bamboo_hanging_flower_basket_mono;
}
]);
