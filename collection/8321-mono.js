window.pixelBatch("8321-mono",[
function(){
const bg_herb_drying_loft_mono = (() => {
// 薬草を干す屋根裏　1bit 12fps 48コマ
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

function room() {
  // 板壁
  poly([[19, 56], [78, 17], [137, 56], [137, 142], [19, 142]], (x, y) => {
    if (x % 13 === 0) return "K";
    if (x % 13 === 1) return 0.3;
    return y < 50 ? 0.22 : hash(x / 13 | 0, y / 3 | 0) > 0.9 ? 0.13 : "K";
  }, 2.5);
  // 天窓
  ell(78, 37, 12, 12, [0.7, 1.1], 2.5);
  ell(78, 37, 8.5, 8.5, "W", 1.5);
  path([[78, 28], [78, 46]], 2, "K"); path([[69, 37], [87, 37]], 2, "K");
  // 屋根の垂木
  path([[18, 56], [78, 17], [138, 56]], 8, (x, y) => ((x + y * 2) % 11 < 1.5 ? "K" : 0.85), 2);
  // 太い梁
  rect(18, 50, 121, 11, (x, y) => {
    if (y < 52) return "W";
    const grain = (y + Math.sin(x * 0.11) * 2.4 + 100) % 4;
    return grain < 1 ? "K" : y > 57 ? 0.45 : 0.82;
  }, 2.5);
  // 棚と床
  rect(18, 126, 121, 7, (x, y) => (y < 128 ? "W" : 0.6), 2);
  rect(18, 134, 121, 10, (x, y) => (x % 22 === 0 || y === 139 ? "K" : 0.18), 1);
  // 壺とかご
  poly([[27, 104], [43, 104], [48, 112], [47, 125], [23, 125], [22, 112]], (x) => (x < 29 ? "W" : x > 41 ? 0.35 : 0.8), 2);
  rect(28, 99, 14, 5, [0.3, 1], 2);
  rect(27, 111, 16, 8, "W", 1); path([[30, 115], [40, 115]], 1.4, "K");
  ell(65, 118, 10, 8, [0.15, 1], 2);
  path(bez([65, 110], [66, 105], [70, 104], 8), 2, "W", 1);
  poly([[96, 110], [132, 110], [128, 125], [100, 125]], (x, y) => (((x >> 2) + (y >> 2)) % 2 ? 0.9 : 0.35), 2);
  path(bez([98, 110], [114, 88], [130, 110], 16), 2.6, "W", 1.6);
  for (let k = 0; k < 7; k++) ell(101 + k * 4.4, 108 - (k % 2) * 4, 4, 3.4, [0.55, 1.15], 1.5);
}
function bundle(x, len, kind, sw) {
  const top = 59;
  const P = (u, v) => [x + u + sw * (v / 40), top + v];
  path([P(0, 0), P(0, 12)], 1.6, "W", 1.2);
  const tips = [];
  for (let i = -2; i <= 2; i++) {
    const t = P(i * 4.6, len - Math.abs(i) * 3);
    path([P(i * 0.6, 13), P(i * 2.4, len * 0.6), t], 2, "W", 1.2);
    tips.push([t, i]);
  }
  for (const [t, i] of tips) {
    const [tx, ty] = t;
    if (kind === 0) {
      // ラベンダーの穂
      for (let k = 3; k >= 0; k--) ell(tx + ((k % 2) - 0.5) * 1.6, ty - k * 3.6 + 2, 3 - k * 0.25, 2.6, [0.55, 1.05], 1.4);
    } else if (kind === 1) {
      // 黄金花
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + i; ell(tx + Math.cos(a) * 3.4, ty + Math.sin(a) * 3.4, 2.4, 2.4, "W", 1.2); }
      ell(tx, ty, 2, 2, "K", 0.8);
    } else if (kind === 2) {
      // 細長い葉
      for (const d of [-1, 1]) {
        ell(tx + d * 3, ty - 9, 2.2, 5, [0.45, 1], 1.3, d * 0.6);
        ell(tx + d * 2.6, ty - 2, 2.2, 5, [0.55, 1.1], 1.3, d * 0.5);
      }
    } else {
      // 赤い実
      for (const [u, v] of [[-2.5, -2], [2.5, -1], [0, 2.5]]) { ell(tx + u, ty + v, 2.8, 2.8, [0.05, 0.5], 1.4); dot(tx + u - 1, ty + v - 1, 2); }
    }
  }
  poly([P(-3.5, 10), P(3.5, 10), P(4.5, 16), P(-4.5, 16)], [0.5, 1], 1.8);
  path([P(-4, 13), P(4, 13)], 1, "K");
}
function scene(f, p) {
  bake("room", room);
  // 斜めの光
  for (let y = 62; y < 125; y++) {
    const a = Math.round(70 - (y - 48) * 0.55), b = Math.round(92 - (y - 48) * 0.3);
    for (let x = a; x < b; x++) {
      const i = y * S + x;
      if (g[i] === 1 && (x + y * 2) % 11 === 0 && x % 2) g[i] = 2;
    }
  }
  [[35, 36, 0], [56, 41, 1], [78, 34, 3], [100, 42, 2], [121, 36, 0]].forEach(([x, len, kind], k) => {
    bundle(x, len, kind, Math.sin(p + k * 1.3) * 3);
  });
  for (let k = 0; k < 9; k++) {
    const t = ((f + k * 11) % 48) / 48;
    const x = 84 - t * 34 + (hash(k, 2) - 0.5) * 20, y = 46 + t * 74;
    if (t > 0.3 && t < 0.92 && k % 2) bead(x, y, 0.6, 1);
  }
  twinkle(f, 2, 73, 33, 5);
  twinkle(f, 22, 92, 116, 4);
  twinkle(f, 36, 44, 55, 4);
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
return bg_herb_drying_loft_mono;
},
function(){
const carnival_ring_bottle_pole_mono = (() => {
// 縁日の瓶釣り輪掛け　1bit 12fps 48コマ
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

function booth() {
  // 縞の敷布台
  poly([[23, 112], [133, 112], [141, 126], [15, 126]], (x, y) => ((x - 78) / (1 + (y - 112) / 60) + 180) % 20 < 10 ? 0.45 : "W", 2.5);
  rect(15, 127, 127, 15, (x, y) => ((x + 4) % 20 < 10 ? (y > 136 ? 0.2 : 0.35) : (y > 136 ? 0.8 : "W")), 2.5);
  for (let x = 21; x < 141; x += 10) ell(x, 142, 5, 4, ((x - 21) / 10) % 2 ? 0.35 : "W", 1.8);
  ell(80, 118, 48, 5, (x, y) => ((x + y) % 2 ? "K" : null), 0);
}
function bottle(lift) {
  // 右下の底を支点に首が持ち上がる
  const px = 122, py = 111, a = -0.14 - lift * 0.3;
  const P = (u, v) => [px - u * Math.cos(a) + v * Math.sin(a), py + u * Math.sin(a) + v * Math.cos(a)];
  const body = [P(0, -3), P(2, -23), P(7, -28), P(44, -28), P(56, -20), P(78, -19), P(78, -9), P(56, -8), P(44, 0), P(5, 0)];
  poly(body, (x, y) => {
    const dx = x - px, dy = y - py;
    const u = -dx * Math.cos(a) + dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a);
    if (v > -24 && v < -20.5 && u < 62) return "W";
    if (v > -19 && v < -17.5 && u < 42) return "W";
    if (v > -7) return (x + y) % 4 === 0 ? 0.6 : "K";
    return 0.34;
  }, 2.5);
  poly([P(12, -28), P(36, -28), P(36, 0), P(12, 0)], (x, y) => (x + y > 0 && (x * 3 + y) % 13 === 0 ? 0.5 : "W"), 1.5);
  const [sx, sy] = P(24, -14);
  const star = [];
  for (let k = 0; k < 10; k++) { const t = k / 10 * TAU - Math.PI / 2, r = k % 2 ? 4 : 9; star.push([sx + Math.cos(t) * r, sy + Math.sin(t) * r]); }
  poly(star, [0.05, 0.4], 1);
  poly([P(77, -21), P(84, -21), P(84, -7), P(77, -7)], [0.45, 1.1], 2.2);
  path([P(74, -19), P(74, -9)], 2, "W");
  return P(79, -14);
}
function scene(f, p) {
  bake("booth", booth);
  // 0-19 寄せる, 20-35 掛かって持ち上がる, 36-47 戻る
  const ease = t => t * t * (3 - 2 * t);
  const hook = f < 10 ? 0 : f < 20 ? ease((f - 10) / 10) : f < 38 ? 1 : 1 - ease((f - 38) / 10);
  const lift = f < 20 ? 0 : f < 30 ? ease((f - 20) / 10) : f < 38 ? 1 : 1 - ease((f - 38) / 10);
  const neck = bottle(lift);
  const swing = Math.sin(p * 3) * 9 * (1 - hook);
  const rx = Math.round((66 + swing) * (1 - hook) + neck[0] * hook);
  const ry = Math.round(62 * (1 - hook) + (neck[1] + 1) * hook);
  const tipx = 62 + Math.round((neck[0] - 62) * hook * 0.4), tipy = 25 + Math.round(hook * 8 - lift * 6);
  // 竿
  cap(136, 18, tipx, tipy, 3.6, 1.8, (x, y, l) => ((x - y * 2 + 600) % 14 < 2 ? "K" : l * 0.8 + 0.3), 2);
  cap(138, 17, 123, 19 + (tipy - 25) * 0.15, 6, 5, (x, y, l) => ((x + y) % 5 < 2 ? "K" : l), 2);
  // 糸と輪
  path(bez([tipx, tipy], [(tipx + rx) / 2 + swing * 0.3, (tipy + ry) / 2], [rx, ry - 10], 16), 1.6, "W", 1.2);
  ell(rx, ry - 11, 3.6, 3.6, "W", 1.5);
  const tone = (x, y) => (((Math.atan2(y - ry, x - rx) / TAU * 12 + 24) % 2) < 1 ? 0.12 : "W");
  const tilt = 0.25 + swing * 0.02 + hook * 1.0;
  const ring = arc(0, 0, 14, 7 + hook * 6, 0, TAU, 40).map(q => [rx + q[0] * Math.cos(tilt) - q[1] * Math.sin(tilt) * (1 - hook * 0.3), ry + q[0] * Math.sin(tilt) + q[1] * Math.cos(tilt)]);
  path(ring, 6, tone, 1.8);
  if (f >= 20 && f < 28) for (let k = 0; k < 5; k++) {
    const a = -Math.PI * (0.15 + k * 0.18), r = 19 + (f - 20);
    path([[rx + Math.cos(a) * r, ry + Math.sin(a) * r], [rx + Math.cos(a) * (r + 6), ry + Math.sin(a) * (r + 6)]], 2.4, "K", 1);
  }
  twinkle(f, 22, 98, 90, 6);
  twinkle(f, 2, 28, 118, 4);
  twinkle(f, 34, 130, 133, 4);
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
return carnival_ring_bottle_pole_mono;
},
function(){
const electric_spice_grinder_cup_mono = (() => {
// 香辛料の電動ミル　1bit 12fps 48コマ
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
function cyl(cx, y0, y1, rx, ry, tone, line = 2) {
  fill(cx - rx, y0, cx + rx, y1 + ry, (x, y) => {
    const u = (x - cx) / rx;
    if (u < -1 || u > 1 || y < y0 || y > y1 + ry * Math.sqrt(1 - u * u)) return -1;
    return clamp(1 - Math.abs(u + 0.36) * 0.78);
  }, tone, line);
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

function base() {
  cyl(78, 92, 130, 42, 12, (x, y, l) => {
    const u = (x - 78) / 42;
    if (u > -0.66 && u < -0.46) return "W";
    if (u > -0.38 && u < -0.32) return "W";
    return l * 0.85 + 0.08;
  }, 2.5);
  path(arc(78, 123, 42, 12, 0, Math.PI, 40), 9, (x, y) => ((x + y) % 4 === 0 ? 0.6 : "K"), 1.5);
  path(arc(78, 100, 42, 12, 0.02, Math.PI - 0.02, 40), 1.6, "K");
  ell(78, 120, 11, 10, "W", 2.5);
  path(arc(78, 121, 5.5, 5.5, -0.9, Math.PI + 0.9, 20), 2, "K");
  path([[78, 113], [78, 120]], 2, "K");
  // 受け皿の縁
  ell(78, 91, 45, 13, [0.4, 1.15], 2.5);
  ell(78, 91, 37, 9, (x, y) => ((x * 3 + y) % 7 === 0 ? 0.3 : "K"), 1.5);
}
function dome() {
  const outline = [[37, 92], [37, 54], ...arc(78, 54, 41, 35, Math.PI, TAU, 40), [119, 92]];
  path(outline, 3, "K");
  path([[40.5, 90], [40.5, 54], ...arc(78, 54, 37.5, 32, Math.PI, TAU, 40), [115.5, 54], [115.5, 90]], 2, "W");
  path(arc(78, 58, 32, 30, 3.4, 4.35, 18), 4, "W", 0.8);
  path([[45, 64], [45, 80]], 3, "W", 0.8);
  path([[110, 58], [110, 74]], 1.6, "W", 0.8);
  cyl(78, 13, 19, 13, 4, [0.35, 1.1], 2);
  ell(78, 14, 13, 4, [0.7, 1.1], 1.5);
}
function pepper(x, y, r) {
  ell(x, y, r, r, (X, Y, l) => (hash(X, Y) > 0.72 ? l * 0.9 : l * 0.3), 1.8);
  dot(x - 2, y - 2, 2); dot(x - 1, y - 2, 2); dot(x - 2, y - 1, 2);
}
function anise(x, y, r, a) {
  const pts = [];
  for (let k = 0; k < 16; k++) { const t = a + k * TAU / 16, q = k % 2 ? r * 0.4 : r; pts.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); }
  poly(pts, [0.35, 0.85], 1.8);
  for (let k = 0; k < 8; k++) { const t = a + k * TAU / 8; dot(x + Math.cos(t) * r * 0.55, y + Math.sin(t) * r * 0.55, 1); }
  ell(x, y, 1.8, 1.8, "W", 1);
}
function scene(f, p) {
  bake("base", base);
  // ドーム内の背景
  fill(39, 16, 117, 90, (x, y) => (Math.abs(x - 78) < 39 && (y >= 54 || Math.hypot((x - 78) / 39, (y - 54) / 33) < 1) ? 0.5 : -1), "W", 0);
  // 刃
  const spin = p * 4;
  cap(78, 90, 78, 76, 6, 4, [0.3, 1], 2);
  for (let k = 0; k < 2; k++) {
    const a = spin + k * Math.PI, c = Math.cos(a), s = Math.sin(a);
    poly([[78, 74], [78 + c * 31, 76 + s * 9 - 4], [78 + c * 27 - s * 7, 80 + s * 9 + c * 3]], (x) => (x < 78 ? 0.9 : 0.55), 2);
  }
  ell(78, 75, 5.5, 5, [0.2, 1.1], 2);
  path(arc(78, 78, 35, 10, spin % TAU + 0.5, spin % TAU + 1.5, 12), 1.4, "K");
  // 舞う香辛料
  const items = [[0, 24, 48, 6], [1, 28, 38, 11], [0, 20, 60, 5], [0, 27, 42, 5.5], [1, 14, 57, 9], [0, 30, 54, 4.5]];
  items.forEach(([kind, r, y, size], k) => {
    const a = p * (k % 2 ? 2 : 1) + k * TAU / 6;
    const x = 78 + Math.cos(a) * r, yy = y + Math.sin(a) * 9 + Math.sin(p * 3 + k) * 3;
    if (kind) anise(x, yy, size, a * 2); else pepper(x, yy, size);
  });
  for (let k = 0; k < 24; k++) {
    const a = p * (1 + k % 3) + k * 2.4, r = 8 + (k * 7) % 27;
    const x = 78 + Math.cos(a) * r, y = 66 - (k * 11) % 36 + Math.sin(a) * 7;
    dot(x, y, 1); dot(x + 1, y, 1); if (k % 3 === 0) { dot(x, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  bake("dome", dome);
  // 運転ランプ
  if (f % 12 < 6) { ell(95, 115, 3, 3, "W", 1.6); } else ell(95, 115, 3, 3, "K", 1);
  for (const s of [-1, 1]) {
    const d = f % 4 < 2 ? 0 : 2;
    path(arc(78, 112, 52 + d, 30, s < 0 ? 2.85 : -0.29, s < 0 ? 3.43 : 0.29, 8), 2.4, "W", 1.6);
  }
  twinkle(f, 5, 57, 34, 6);
  twinkle(f, 29, 51, 102, 5);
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
return electric_spice_grinder_cup_mono;
},
function(){
const aluminum_safety_cut_ruler_mono = (() => {
// 安全カット定規　1bit 12fps 48コマ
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

// u: 長手方向, v: 幅方向
const C = Math.cos(-0.56), Sn = Math.sin(-0.56);
const K = 0.9;
const T = (u, v) => [78 + (u * C - v * Sn) * K, 80 + (u * Sn + v * C) * K];
const Q = pts => pts.map(q => T(q[0], q[1]));
const wave = u => -11 - 6 * Math.cos(u / 82 * TAU * 2) - (Math.abs(u) > 62 ? (Math.abs(u) - 62) * -0.55 : 0);
function ruler() {
  // 厚み
  poly(Q([[-72, 22], [72, 22], [76, 18], [76, 27], [70, 32], [-70, 32]]), (x, y) => ((x + y) % 4 === 0 ? 0.5 : "K"), 2.5);
  // 平らな面
  poly(Q([[-76, -16], [76, -16], [76, 20], [72, 24], [-72, 24], [-76, 20]]), (x, y) => {
    const v = (-(x - 78) * Sn + (y - 80) * C) / K;
    if (v > 21) return "W";
    return v < -2 ? 0.34 : 0.62;
  }, 2.5);
  // 目盛り(数字なし)
  for (let i = 0; i <= 32; i++) {
    const u = -64 + i * 4, L = i % 8 === 0 ? 10 : i % 4 === 0 ? 7 : 4;
    path(Q([[u, 23], [u, 23 - L]]), 1.3, "K");
  }
  // 指を守る波型の壁
  const top = [], front = [];
  for (let u = -68; u <= 68; u += 4) { top.push([u, wave(u) - 8]); front.push([u, wave(u)]); }
  poly(Q(top.concat([...front].reverse())), [0.65, 1.15], 2.5);
  poly(Q(front.concat([[68, 9], [-68, 9]])), (x, y) => {
    const v = (-(x - 78) * Sn + (y - 80) * C) / K, u = ((x - 78) * C + (y - 80) * Sn) / K;
    const d = v - wave(u);
    if (d < 2) return "W";
    if (v > 5) return "K";
    return 0.6 - d * 0.018;
  }, 2);
  // 吊り穴と端の樹脂
  for (const s of [-1, 1]) {
    poly(Q([[s * 68, -17], [s * 77, -17], [s * 77, 21], [s * 68, 21]]), "K", 2);
    path(Q([[s * 72.5, -13], [s * 72.5, 1]]), 1.4, "W");
  }
  ell(...T(-72, 12), 3.4, 3.4, "W", 1.5);
  path(Q([[-64, 4.5], [64, 4.5]]), 1.2, "W");
}
function scene(f, p) {
  bake("ruler", ruler);
  // 稜線を走る光筋
  const head = -90 + (f % 24) * 8;
  const pts = [];
  for (let u = Math.max(-66, head - 26); u <= Math.min(66, head); u += 3) pts.push(T(u, wave(u) - 4));
  if (pts.length > 1) {
    path(pts, 6, "K");
    path(pts, 3.2, "W");
    const e = pts[pts.length - 1];
    spark(e[0], e[1], 6);
  }
  twinkle(f, 8, ...T(-40, 14), 5);
  twinkle(f, 30, ...T(46, 0), 4);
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
return aluminum_safety_cut_ruler_mono;
},
function(){
const folding_canvas_camp_cot_mono = (() => {
// 帆布の野営ベッド　1bit 12fps 48コマ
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

function legs() {
  const wood = (x, y, l) => ((x * 2 + y) % 11 < 1.5 && l < 0.8 ? "K" : l * 0.85 + 0.15);
  const pair = (x0, x1, y0, y1, r, tone) => {
    cap(x0, y0, x1, y1, r, r, tone, 2);
    cap(x1, y0, x0, y1, r, r, tone, 2);
    ell((x0 + x1) / 2, (y0 + y1) / 2, 2.8, 2.8, "W", 1.6);
    dot((x0 + x1) / 2, (y0 + y1) / 2, 1);
    ell(x0, y1, r + 2, 3, "K", 1); ell(x1, y1, r + 2, 3, "K", 1);
  };
  // 奥の脚
  for (const x of [37, 72, 107]) pair(x, x + 24, 66, 108, 2.6, [0.05, 0.45]);
  path([[32, 74], [136, 74]], 4, [0.3, 0.3], 1.5);
  // 手前の脚
  for (const x of [20, 59, 98]) pair(x, x + 29, 92, 135, 4, wood);
}
function scene(f, p) {
  bake("legs", legs);
  const sag = 7 + Math.sin(p * 2) * 3;
  const back = bez([34, 56], [87, 56 + sag * 1.3], [140, 56], 24);
  const front = bez([16, 88], [69, 88 + sag * 2], [122, 88], 24);
  // 帆布
  poly(back.concat([...front].reverse()), (x, y) => {
    const d = Math.hypot((x - 78) / 46, (y - 74 - sag * 0.6) / 14);
    let t = d < 1 ? 0.68 + d * 0.28 : 0.97;
    if ((x + y) % 4 === 0 && (x - y + 400) % 4 === 0) t -= 0.22;
    return t;
  }, 2.5);
  // 端の折り返しと縫い目
  for (const [a, b] of [[[16, 88], [34, 56]], [[122, 88], [140, 56]]]) path([a, b], 7, (x, y) => ((x + y) % 5 < 2 ? 0.2 : 0.8), 2);
  back.forEach((q, i) => { if (i % 2 === 0 && i > 1 && i < 23) path([[q[0] - 1, q[1] + 4], [q[0] + 2, q[1] + 4]], 1.2, "K"); });
  front.forEach((q, i) => { if (i % 2 === 0 && i > 0 && i < 23) path([[q[0] - 1, q[1] - 4], [q[0] + 2, q[1] - 4]], 1.2, "K"); });
  path(bez([48, 68], [80, 74 + sag], [112, 68], 18), 1, 0.3);
  // 手前の木枠
  path(front, 7, (x, y) => ((x + y * 3) % 17 < 2 ? "K" : 0.8), 2);
  path(front.map(q => [q[0], q[1] - 2]), 1.4, "W");
  path(back, 4.5, [0.65, 0.65], 1.8);
  for (const [x, y] of [[16, 89], [122, 89], [34, 56], [140, 56]]) { ell(x, y, 5.5, 5.5, [0.2, 1.15], 2); dot(x - 2, y - 2, 2); dot(x, y, 1); }
  // 丸めた寝袋
  cap(38, 58, 52, 58, 11, 11, (x, y, l) => ((x + 100) % 8 < 2 ? "K" : l * 0.8 + 0.05), 2.5);
  ell(52, 58, 6.5, 11, "W", 2);
  path(arc(52, 58, 3.5, 7, 0, 5.4, 20), 1.2, "K");
  twinkle(f, 0, 17, 86, 6);
  twinkle(f, 16, 123, 86, 5);
  twinkle(f, 32, 140, 55, 4);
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
return folding_canvas_camp_cot_mono;
},
function(){
const portable_spectrum_meter_mono = (() => {
  // 携帯電波解析機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function body() {
    // アンテナと側面グリップ
    cap(46, 40, 42, 22, 5, 4, cylX(37, 51, 0.55, 1), 2);
    ell(41, 20, 5, 5, sph(41, 20, 5, 5, 0.35, 1), 2);
    dot(39, 18, "W"); dot(40, 18, "W"); dot(39, 19, "W");
    for (let y = 28; y < 36; y += 4) line(41, y, 48, y - 1, "W", 1);
    rrect(105, 24, 15, 16, 3, cylX(105, 120, 0.3, 1), 2);
    line(108, 27, 108, 36, "W", 1);
    for (const x of [28, 118]) {
      rrect(x, 66, 11, 40, 4, cylX(x, x + 11, 0.5, 1), 2);
      for (let y = 72; y < 102; y += 6) { line(x + 2, y, x + 8, y, "K", 2); line(x + 2, y + 2, x + 8, y + 2, "W", 1); }
    }
    rrect(35, 34, 86, 106, 10, grad(35, 34, 121, 140, 0.55, 0.95), 3);
    path([[39, 129], [39, 45], [42, 40], [47, 38], [108, 38]], "W", 1.5);
    path([[117, 50], [117, 131], [112, 136], [56, 136]], 0.45, 1.5);
    // 画面の枠
    rrect(43, 43, 70, 56, 4, "W", 2);
    rrect(47, 47, 62, 48, 2, "K", 0);
  }
  function knobs() {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const x = 72 + i * 14, y = 106 + j * 13;
      rrect(x, y, 10, 8, 2, j ? 0.12 : 0, 2);
      line(x + 2, y + 6, x + 8, y + 6, 0.5, 1);
    }
    ell(55, 118, 13, 13, "K", 1);
    ell(55, 117, 11, 11, sph(55, 117, 11, 11, 0, 0.75), 1);
  }
  function scene(t) {
    bake("body", body);
    bake("knobs", knobs);
    for (let x = 50; x <= 106; x += 7) for (let y = 55; y <= 85; y += 10) dot(x, y, "W");
    // 波打つ帯域グラフ
    for (let i = 0; i < 11; i++) {
      const h = Math.round(16 + 9 * wave(t, 24, -i * 0.75) + 6 * wave(t, 16, i * 1.9));
      const x = 50 + i * 5, top = 91 - h;
      for (let y = 90; y >= top; y--) if ((90 - y) % 4 !== 3) for (let k = 0; k < 4; k++) dot(x + k, y, "W");
      const peak = 91 - Math.max(h, Math.round(24 + 8 * wave(t, 24, -i * 0.75 - 0.9))) - 4;
      line(x, peak, x + 3, peak, "W", 1);
    }
    line(50, 93, 106, 93, "W", 1);
    const sweep = 50 + (t % 24) * 2;
    line(sweep, 50, sweep + 9, 50, "W", 2);
    // つまみの指針とランプ
    const a = -2.2 + wave(t, 48) * 0.9;
    line(55, 117, 55 + Math.cos(a) * 9, 117 + Math.sin(a) * 9, "K", 2.5);
    if (t % 12 < 7) bead(112, 103, 2, 1.5); else { ell(112, 103, 2, 2, "K", 1); }
    // アンテナの受信波
    for (let k = 0; k < 3; k++) {
      const r = 8 + ((t + k * 8) % 24) * 0.4;
      if (r > 15) continue;
      path(arcPts(41, 20, r, r, -0.75, 0.6, 8), "W", 1.5, 1);
      if (r < 13) path(arcPts(41, 20, r, r, TAU / 2 - 0.45, TAU / 2 + 0.45, 6), "W", 1.5, 1);
    }
    spark(107, 53, 6 * pulse(t, 4, 9, 11, 17));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_spectrum_meter_mono;
},
function(){
const surgical_skin_marker_mono = (() => {
  // 術前の印を描く紫の医療ペン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function ruler() {
    rrect(12, 124, 132, 18, 2, grad(12, 124, 12, 142, 0, 0.3), 2);
    line(14, 126, 141, 126, "W", 2);
    for (let i = 0; i <= 40; i++) {
      const x = 18 + i * 3;
      line(x, 127, x, i % 10 === 0 ? 136 : i % 5 === 0 ? 133 : 130, "K", 1);
    }
    for (let x = 24; x < 140; x += 30) { ell(x, 138, 1.5, 1.5, "K", 0); }
    line(14, 141, 142, 141, 0.5, 1);
  }
  function pen() {
    // ペン先を原点に、右上45度へ伸びる軸
    const c = Math.SQRT1_2;
    const P = (u, v) => [(u * 0.85 + v) * c, (-u * 0.85 + v) * c];
    const Q = (a) => a.map(q => P(q[0], q[1]));
    const side = (lo, hi, r) => (x, y) => {
      const v = (x + y) * c / r;
      return lo + (hi - lo) * Math.min(1, Math.abs(v + 0.4) * 0.8);
    };
    poly(Q([[0, -1], [12, -5], [12, 5], [0, 1]]), "K", 1);
    poly(Q([[12, -6], [24, -10], [24, 10], [12, 6]]), side(0, 0.75, 10), 2);
    poly(Q([[24, -11], [34, -11], [34, 11], [24, 11]]), side(0.25, 1, 11), 2);
    poly(Q([[34, -11], [86, -11], [86, 11], [34, 11]]), side(0, 0.6, 11), 2);
    // 軸の目盛りと帯
    for (let u = 44; u <= 68; u += 4) path(Q([[u, 3], [u, u % 8 === 4 ? 10 : 7]]), "K", 1);
    path(Q([[38, -11], [38, 11]]), "K", 2);
    path(Q([[76, -11], [76, 11]]), 0.6, 3);
    path(Q([[40, -6], [72, -6]]), "W", 2);
    poly(Q([[86, -14], [118, -14], [124, -9], [124, 9], [118, 14], [86, 14]]), side(0.3, 1, 14), 2);
    path(Q([[90, -8], [117, -8]]), "W", 3);
    path(Q([[90, -3], [104, -3]]), "W", 1);
    for (let v = -2; v <= 10; v += 4) path(Q([[90, v + 2], [116, v + 2]]), "K", 1.5);
    path(Q([[87, -14], [87, 14]]), "W", 1);
    // クリップ
    poly(Q([[80, -19], [114, -19], [118, -14], [80, -14]]), side(0, 0.4, 22), 2);
  }
  function scene(t) {
    bake("ruler", ruler);
    const draw = t < 32;
    const s = draw ? t / 31 : 1 - ease((t - 31) / 17);
    const lift = draw ? 0 : Math.round(9 * Math.sin(Math.PI * (t - 31) / 17));
    const yAt = x => 112 - 5 * Math.sin((x - 16) / 42 * Math.PI);
    const tx = 30 + 28 * s, ty = yAt(tx) - 2 - lift;
    // 空中の破線
    const from = draw ? 14 : 14 + (t - 31) * 2.7;
    const to = draw ? tx - 1 : 58;
    for (let x = 14; x < to; x += 11) {
      if (x < from) continue;
      const p = [];
      for (let k = x; k <= Math.min(x + 6, to); k += 2) p.push([k, yAt(k)]);
      if (p.length > 1) path(p, "K", 3);
    }
    at(tx - 20, ty - 130, () => bake("pen", () => at(20, 130, pen)));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return surgical_skin_marker_mono;
},
function(){
const marquetry_fret_saw_mono = (() => {
  // 深い弓型の糸のこ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function bow() {
    const p = [[104, 29], [44, 29], [34, 31], [27, 37], [24, 46], [24, 92], [27, 101], [34, 107], [44, 109], [104, 109]];
    path(p, "K", 18);
    path(p, 0.7, 13);
    path(p.map(q => [q[0] - 2, q[1] - 2]).slice(0, 9), "W", 3);
    path([[46, 33], [100, 33]], "K", 1);
    path([[46, 113], [100, 113]], "K", 1);
    for (let x = 50; x < 92; x += 8) line(x, 111, x + 5, 111, "W", 1);
    // 真鍮の刃留めと蝶ねじ
    for (const y of [29, 109]) {
      rrect(99, y - 10, 18, 20, 4, cylX(99, 117, 0, 0.75), 2);
      line(102, y - 7, 102, y + 6, "W", 2);
      cap(117, y, 124, y, 3, 3, cylY(y - 3, y + 3, 0.1, 0.8), 2);
      ell(128, y, 4, 9, sph(128, y, 4, 9, 0, 0.7), 2);
      ell(108, y, 4, 4, "W", 2);
      line(105, y + 2, 111, y - 2, "K", 1.5);
    }
  }
  function handle() {
    rrect(101, 119, 14, 7, 2, cylX(101, 115, 0, 0.75), 2);
    const wood = cylX(95, 121, 0.2, 0.95);
    poly([[102, 126], [114, 126], [119, 130], [121, 136], [116, 141], [108, 143], [100, 141], [95, 136], [97, 130]],
      (x, y) => (Math.sin(x * 0.9 + Math.sin(y * 0.22) * 2.5) > 0.82 ? "K" : wood(x, y)), 2);
    path([[101, 130], [99, 135], [101, 139]], "W", 2);
  }
  function board() {
    poly([[52, 72], [62, 62], [146, 62], [136, 72]], 0.08, 2);
    poly([[52, 72], [136, 72], [136, 83], [52, 83]], hatch(4, 0, 1, 1), 2);
    poly([[136, 72], [146, 62], [146, 73], [136, 83]], 0.6, 2);
    for (let x = 60; x < 134; x += 13) path([[x, 75], [x + 7, 76], [x + 11, 80]], "K", 1);
    // 象嵌の菱形と木目
    poly([[70, 67], [80, 63], [90, 67], [80, 71]], "K", 0);
    poly([[75, 67], [80, 65], [85, 67], [80, 69]], "W", 0);
    path([[92, 70], [98, 65], [104, 68]], "K", 1.5);
    path([[118, 70], [128, 64], [138, 65]], 0.5, 1);
  }
  function scene(t) {
    const dy = Math.round(4 * wave(t, 16));
    at(0, dy, () => bake("bow", bow));
    // 糸のこ刃
    line(108, 36 + dy, 108, 66, "K", 2.5);
    for (let y = 40 + dy; y < 60; y += 4) { dot(110, y, "K"); dot(111, y + 1, "K"); }
    bake("board", board);
    line(108, 58, 108, 66, "K", 2.5);
    path([[111, 67], [132, 67]], "K", 1);
    line(108, 83, 108, 102 + dy, "K", 2.5);
    for (let y = 85; y < 98 + dy; y += 4) { dot(110, y, "K"); dot(111, y + 1, "K"); }
    at(0, dy, () => bake("handle", handle));
    // 舞う木くず
    for (let i = 0; i < 9; i++) {
      const h = (t * 1 + i * 5.33) % 16;
      const dir = i % 2 ? 1 : -1;
      const x = 108 + dir * (5 + h * (1.3 + (i % 3) * 0.55));
      const y = 87 + h * h * 0.09 + (i % 4) * 2 - h * 0.3;
      bead(x, y, h < 9 ? 1.5 : 0.5, 1);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marquetry_fret_saw_mono;
},
function(){
const char_letterpress_setter_mono = (() => {
  // 金属活字を組む活版職人　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function figure() {
    // 胴・シャツと前掛け
    poly([[38, 112], [40, 84], [48, 72], [64, 66], [90, 66], [104, 72], [112, 84], [114, 112]], grad(40, 70, 114, 110, 0, 0.4), 2);
    poly([[56, 70], [62, 68], [66, 80], [88, 80], [92, 68], [98, 70], [96, 112], [58, 112]], hatch(3, 1, 1, 1), 2);
    line(62, 92, 92, 92, "K", 1.5);
    line(77, 93, 77, 110, "K", 1);
    poly([[65, 66], [77, 76], [70, 80], [61, 70]], "W", 1);
    poly([[89, 66], [77, 76], [84, 80], [93, 70]], 0.15, 1);
    // 頭
    ell(51, 45, 5, 7, 0.1, 2);
    ell(103, 45, 5, 7, 0.3, 2);
    ell(77, 42, 25, 24, sph(72, 38, 34, 34, -0.3, 0.55), 2);
    const hair = (x, y) => (Math.sin((x - 77) * 0.55 + y * 0.28) > 0.86 ? "W" : sph(70, 22, 34, 30, 0.6, 1.1)(x, y));
    poly([[50, 46], [48, 30], [54, 18], [66, 11], [82, 10], [96, 14], [105, 26], [105, 46], [99, 40], [97, 30], [88, 31], [82, 23], [72, 30], [58, 33], [55, 46]], hair, 2);
    path([[60, 19], [70, 15], [80, 15]], "W", 2);
    // 丸眼鏡
    for (const x of [65, 89]) {
      ell(x, 45, 9.5, 9.5, "K", 0);
      ell(x, 45, 7, 7, "W", 0);
      line(x - 4, 42, x - 2, 40, 0.5, 1.5);
    }
    line(74, 43, 80, 43, "K", 2);
    line(55, 43, 51, 41, "K", 2); line(99, 43, 103, 41, "K", 2);
    path([[76, 52], [78, 54], [76, 55]], "K", 1);
    path([[71, 59], [74, 61], [80, 61], [83, 59]], "K", 1.5);
    for (const x of [58, 96]) for (let i = 0; i < 3; i++) line(x - 2 + i * 3, 55, x - 3 + i * 3, 58, "K", 1);
  }
  function tray() {
    poly([[30, 108], [122, 108], [134, 134], [18, 134]], hatch(5, 0, 1, 1), 2);
    poly([[35, 112], [117, 112], [126, 130], [26, 130]], 0.8, 1);
    poly([[18, 134], [134, 134], [133, 145], [19, 145]], 0.55, 2);
    line(21, 136, 131, 136, "W", 2);
    for (const x of [28, 124]) { ell(x, 140, 2, 2, "W", 1); }
    rrect(66, 138, 22, 4, 1, "W", 1);
  }
  function sort(x, y, lit) {
    poly([[x, y], [x + 8, y], [x + 8, y + 9], [x, y + 9]], 0.45, 1);
    poly([[x, y - 3], [x + 8, y - 3], [x + 8, y + 1], [x, y + 1]], "W", 1);
    line(x + 2, y - 2, x + 5, y - 1, "K", 1.5);
    line(x + 1.5, y + 2, x + 1.5, y + 8, "W", 1);
    if (lit) line(x + 3, y + 3, x + 6, y + 7, "W", 1.5);
  }
  function sleeve(a, b, r0, r1) {
    cap(a[0], a[1], b[0], b[1], r0, r1, "K", 2);
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    path([[a[0] - nx * r0 * 0.5, a[1] - ny * r0 * 0.5], [b[0] - nx * r1 * 0.5 - dx * 0.2, b[1] - ny * r1 * 0.5 - dy * 0.2]], 0.3, 2);
    for (const k of [0.8, 0.95]) {
      const cx = a[0] + dx * k, cy = a[1] + dy * k;
      line(cx + nx * (r1 - 1), cy + ny * (r1 - 1), cx - nx * (r1 - 1), cy - ny * (r1 - 1), "W", 1);
    }
  }
  function scene(t) {
    bake("figure", figure);
    if (t % 48 === 30 || t % 48 === 31) {
      for (const x of [65, 89]) { ell(x, 45, 6, 5, "W", 0); path([[x - 3, 45], [x, 47], [x + 3, 45]], "K", 1.5); }
    } else {
      const look = t > 14 && t < 34 ? 1 : 0;
      for (const x of [66, 89]) { ell(x + look, 46, 2.3, 3, "K", 0); dot(x + look - 1, 45, "W"); }
    }
    bake("tray", tray);
    for (let i = 0; i < 6; i++) sort(40 + i * 10, 118, (t + 48 - i * 4) % 24 < 3);
    // ピンセットで拾って並べる右手
    const home = [121, 90], slot = [106, 112];
    const k = t < 6 ? 0 : t < 22 ? ease((t - 6) / 16) : t < 30 ? 1 : t < 46 ? 1 - ease((t - 30) / 16) : 0;
    const tx = home[0] + (slot[0] - home[0]) * k, ty = home[1] + (slot[1] - home[1]) * k - 10 * Math.sin(k * Math.PI);
    if (t >= 26 && t < 44) sort(101, 118, t < 32);
    const hx = tx + 9, hy = ty - 17;
    sleeve([104, 80], [128, 92], 9, 8);
    sleeve([130, 92], [hx + 8, hy + 6], 8, 7);
    // 指とピンセット
    if (t < 26 || t >= 44) sort(Math.round(tx - 4), Math.round(ty), t % 12 < 3);
    path([[hx - 2, hy - 1], [tx - 5, ty - 1]], "W", 2, 1.5);
    path([[hx + 3, hy + 3], [tx + 5, ty - 1]], "W", 2, 1.5);
    ell(hx + 3, hy + 2, 9, 8, sph(hx + 1, hy, 12, 12, -0.2, 0.6), 2);
    cap(hx - 1, hy + 2, hx - 5, hy + 8, 3, 2.5, 0.05, 1.5);
    line(hx, hy + 2, hx + 5, hy - 1, "K", 1);
    // 版枠を支える左手
    sleeve([46, 80], [28, 102], 10, 8);
    ell(31, 111, 9, 8, sph(29, 108, 12, 12, -0.2, 0.6), 2);
    for (let i = 0; i < 3; i++) line(33, 108 + i * 3, 39, 109 + i * 3, "K", 1);
    if (t >= 26 && t < 40) spark(108, 112, 8 * pulse(t, 25, 29, 33, 40));
    spark(45, 115, 5 * pulse(t, 2, 6, 8, 13));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_letterpress_setter_mono;
},
function(){
const bat_echolocation_ear_mono = (() => {
  // コウモリの大きな耳介　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), discs = {}, layers = {};
  let OX = 0, OY = 0;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: "K" 黒 / "W" 白 / 数値は黒の濃さ(網点) / 関数は座標ごと / null は抜き
  function ink(f, x, y) {
    if (f === "K") return 1;
    if (f === "W") return 2;
    if (f === null) return 0;
    if (typeof f === "number") return f * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    return ink(f(x - OX, y - OY), x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, v) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  function dot(x, y, c) { put(Math.round(x + OX), Math.round(y + OY), c === "W" ? 2 : 1); }
  // 多角形。line は外側の黒輪郭の太さ、-1 は描画済みの面の上にだけ塗る
  function poly(p, fill, line = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1] + OY); hi = Math.max(hi, q[1] + OY); }
    const idx = [], val = [];
    const yb = Math.min(S - 2, Math.floor(hi + 0.01));
    for (let y = Math.max(1, Math.ceil(lo - 0.01)); y <= yb; y++) {
      const s = Math.min(hi - 0.013, Math.max(lo + 0.013, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ay = p[j][1] + OY, by = p[i][1] + OY;
        if ((ay <= s) !== (by <= s)) xs.push(p[j][0] + OX + (s - ay) * (p[i][0] - p[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.floor(xs[k + 1] + 0.01));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.01)); x <= xb; x++) {
          const i = y * S + x;
          if (line < 0 && !g[i]) continue;
          const c = ink(fill, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); mk[i] = 1;
        }
      }
    }
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let n = 0; n < idx.length; n++) { g[idx[n]] = val[n]; mk[idx[n]] = 0; }
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, fill, line = 2, a = 0) {
    const n = Math.max(16, Math.ceil((rx + ry) * 0.9));
    const ca = Math.cos(a), sa = Math.sin(a), p = [];
    for (let i = 0; i < n; i++) {
      const u = Math.cos(i / n * TAU) * rx, v = Math.sin(i / n * TAU) * ry;
      p.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    }
    poly(p, fill, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, fill, line = 2) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    poly(arcPts(x0, y0, r0, r0, a + TAU / 4, a + TAU * 0.75, 9)
      .concat(arcPts(x1, y1, r1, r1, a - TAU / 4, a + TAU / 4, 9)), fill, line);
  }
  function rrect(x, y, w, h, r, fill, line = 2) {
    const x1 = x + w, y1 = y + h;
    poly(arcPts(x1 - r, y + r, r, r, -TAU / 4, 0, 5)
      .concat(arcPts(x1 - r, y1 - r, r, r, 0, TAU / 4, 5),
        arcPts(x + r, y1 - r, r, r, TAU / 4, TAU / 2, 5),
        arcPts(x + r, y + r, r, r, TAU / 2, TAU * 0.75, 5)), fill, line);
  }
  // 折れ線。w は太さ、edge は外側の黒ふち(px)
  function path(p, c = "K", w = 1, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const W = pass ? w : w + edge * 2, col = pass ? c : "K";
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        if (W < 2.5) {
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
          for (let k = 0; k <= n; k++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * k / n + OX), y = Math.round(a[1] + (b[1] - a[1]) * k / n + OY);
            const v = ink(col, x, y);
            put(x, y, v);
            if (W >= 1.5) { put(x + 1, y, v); put(x, y + 1, v); }
          }
        } else cap(a[0], a[1], b[0], b[1], W / 2, W / 2, col, 0);
      }
    }
  }
  const line = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  const rot = (p, cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]);
  };
  function at(dx, dy, fn) {
    const px = OX, py = OY;
    OX += Math.round(dx); OY += Math.round(dy);
    fn();
    OX = px; OY = py;
  }
  // 黒ふち付きの白い粒（しずく・湯気・火花）
  function bead(x, y, r, edge = 1.5) {
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (const o of disc(r + edge)) put(X + o[0], Y + o[1], 1);
    for (const o of disc(r)) put(X + o[0], Y + o[1], 2);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const X = Math.round(x + OX), Y = Math.round(y + OY);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
    }
    put(X - 2, Y - 2, 1); put(X + 2, Y - 2, 1); put(X - 2, Y + 2, 1); put(X + 2, Y + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    put(X - 1, Y - 1, 2); put(X + 1, Y - 1, 2); put(X - 1, Y + 1, 2); put(X + 1, Y + 1, 2);
  }
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  // 陰影: 左上からの球面光、縦円柱、横円柱、直線グラデーション、平行線
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(hi - (hi - lo) * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) =>
    d0 + (d1 - d0) * clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
  const hatch = (gap, dx, dy, w = 1, a = "K", b = "W") => (x, y) =>
    ((((Math.round(x) * dx + Math.round(y) * dy) % gap) + gap) % gap < w ? a : b);
  // 静止部分は一度だけ描いて重ねる
  function bake(key, fn) {
    let L = layers[key];
    if (!L) {
      const prev = g, px = OX, py = OY;
      g = new Uint8Array(N); OX = OY = 0;
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev; OX = px; OY = py;
    }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put(i % S + OX, ((i / S) | 0) + OY, L.c[k]);
    }
  }

  function scene(t) {
    const tw = pulse(t, 18, 21, 23, 27) - 0.6 * pulse(t, 27, 30, 31, 35);
    const bend = p => p.map(q => {
      const k = clamp((100 - q[1]) / 86);
      return [q[0] + tw * 7 * k * k, q[1] + tw * 2 * k * k];
    });
    const outer = bend([[118, 14], [128, 28], [133, 48], [134, 72], [129, 96], [119, 116], [108, 128], [106, 140], [66, 140], [62, 128], [54, 116], [50, 96], [53, 74], [64, 52], [82, 34], [100, 22]]);
    poly(outer, grad(60, 30, 134, 130, 0.2, 0.75), 3);
    const inner = bend([[115, 25], [122, 40], [124, 62], [121, 88], [112, 108], [100, 122], [80, 126], [65, 112], [59, 94], [61, 76], [72, 56], [90, 38]]);
    poly(inner, grad(66, 40, 116, 126, 0.55, 1.05), 2);
    // 膜の横じわ
    for (let i = 0; i < 9; i++) {
      const y = 40 + i * 9;
      const x0 = i < 4 ? 98 - i * 10 : 66 - (i - 4), x1 = i < 7 ? 121 : 121 - (i - 6) * 6;
      path(bend([[x0, y + 4], [(x0 + x1) / 2, y - 1], [x1, y + 2]]), "W", i % 2 ? 1 : 1.5);
      path(bend([[x0 + 2, y + 6], [(x0 + x1) / 2, y + 1], [x1 - 2, y + 4]]), "K", 1);
    }
    path(bend([[116, 18], [126, 34], [130, 56], [129, 82], [121, 106], [112, 120]]), "W", 2);
    path(bend([[98, 26], [80, 39], [66, 55], [57, 74], [54, 94], [58, 110]]), "W", 1.5);
    // 尖った耳珠
    const tg = bend([[96, 62], [101, 80], [101, 100], [96, 118], [86, 126], [76, 122], [80, 106], [86, 86]]);
    poly(tg, grad(80, 80, 102, 120, -0.1, 0.65), 3);
    path(bend([[95, 70], [92, 90], [86, 110], [82, 119]]), "K", 1);
    path(bend([[95, 76], [97, 92], [95, 108]]), "W", 2);
    // 付け根の毛
    for (let i = 0; i < 13; i++) {
      const x = 61 + i * 4, h = 8 + (i * 5) % 9;
      poly([[x - 4, 141], [x - 2 + (i - 6) * 0.8, 136 - h], [x + 4, 141]], i % 3 ? "K" : 0.6, 1);
      line(x, 139, x - 1 + (i - 6) * 0.5, 138 - h * 0.6, "W", 1);
    }
    // 耳へ吸い込まれる音波
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const r = 62 - q * 46;
      const spread = 0.34 + q * 0.12;
      if (q > 0.88) continue;
      path(arcPts(80, 88, r, r, Math.PI - spread, Math.PI + spread, 14), "W", q < 0.15 ? 1.5 : 3.5, 1.5);
    }
    spark(112 + tw * 6, 24, 6 * pulse(t, 22, 26, 28, 34));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bat_echolocation_ear_mono;
}
]);
