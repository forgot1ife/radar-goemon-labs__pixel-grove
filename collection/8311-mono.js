window.pixelBatch("8311-mono",[
function(){
const raw_gold_thread_spool_mono = (() => {
// 金糸の糸巻き　1bit 12fps 48コマ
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

function wood(x, y, l) {
  const grain = (y + Math.sin(x * 0.09) * 3 + Math.sin(x * 0.23 + y * 0.3)) % 5;
  if (grain < 0.9) return l > 0.75 ? 0.6 : "K";
  return l * 0.85 + 0.18;
}
function flange(cy) {
  cyl(76, cy, cy + 9, 55, 17, (x, y, l) => wood(x, y, l * 0.75), 2.5);
  ell(76, cy, 55, 17, (x, y, l) => {
    const d = Math.hypot((x - 76) / 55, (y - cy) / 17);
    if (Math.abs(d - 0.86) < 0.035 || Math.abs(d - 0.56) < 0.045) return "K";
    if (Math.abs(d - 0.93) < 0.03) return "W";
    return 0.5 + l * 0.55;
  }, 2);
}
function spool() {
  flange(117);
  cyl(76, 45, 106, 41, 13, "W", 2.5);
  flange(30);
  ell(76, 30, 17, 6, [0.2, 0.8], 2);
  ell(76, 31, 11, 3.6, "K", 0);
}
function scene(f, p) {
  bake("spool", spool);
  // 巻かれた金糸(光の帯が巡る)
  fill(35, 49, 117, 122, (x, y) => {
    const u = (x - 76) / 41;
    if (Math.abs(u) > 1) return -1;
    const s = Math.sqrt(1 - u * u);
    return y >= 39 + 17 * s && y <= 104 + 13 * s ? clamp(1 - Math.abs(u + 0.36) * 0.78) : -1;
  }, (x, y, l) => {
    const u = (x - 76) / 41, yy = y - 12 * Math.sqrt(Math.max(0, 1 - u * u));
    const wind = ((Math.round(yy) % 4) + 4) % 4;
    const shine = Math.cos((x * 0.075 + y * 0.045) - p);
    const boost = shine > 0.9 ? 0.5 : shine > 0.68 ? 0.22 : 0;
    if (wind === 0) return boost > 0.3 ? 0.55 : "K";
    if (wind === 1) return l * 0.6 + 0.4 + boost;
    if (hash(x >> 2, y) > 0.86) return "W";
    return l * 0.8 + boost - 0.02;
  }, -1);
  path(bez([39, 70], [76, 100], [113, 63], 30), 2.4, "W", 0.8);
  // ほどけた糸先
  const w = Math.sin(p * 2) * 3;
  path(bez([108, 92], [128, 100], [130, 118], 16), 4, "W", 1.6);
  path(bez([130, 118], [132, 138 + w], [141, 134 + w], 16), 4, "W", 1.6);
  path(bez([141, 134 + w], [148, 128 + w], [142, 122 + w * 1.5], 10), 3, "W", 1.4);
  path(bez([109, 93], [127, 101], [129, 118], 16), 1, 0.4);
  twinkle(f, 0, 52, 66, 7);
  twinkle(f, 14, 93, 86, 6);
  twinkle(f, 27, 64, 98, 5);
  twinkle(f, 38, 40, 27, 4);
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
return raw_gold_thread_spool_mono;
},
function(){
const mexican_guitarron_bass_mono = (() => {
// 低音ギターロン　1bit 12fps 48コマ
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

const C = Math.cos(0.42), Sn = Math.sin(0.42);
// u: 胴の横, v: ネック方向(下が正)
const T = (u, v) => [70 + (u * C - v * Sn) * 0.91, 82 + (u * Sn + v * C) * 0.91];
const outline = (ru, rv) => {
  const half = [[0, -23], [14, -21], [23, -12], [24, -3], [21, 5], [26, 12], [37, 21], [40, 34], [36, 47], [24, 56], [0, 61]];
  const all = half.concat(half.slice(1, -1).reverse().map(q => [-q[0], q[1]]));
  return all.map(q => T(q[0] + ru, q[1] + rv));
};
function guitar() {
  // 丸く膨らむ背面
  poly(outline(10, 2), (x, y, l) => ((x + y) % 6 < 2 && l > 0.3 ? 0.55 : l * 0.3), 2.5);
  poly(outline(0, 0), (x, y) => {
    const dx = (x - 70) / 0.91, dy = (y - 82) / 0.91, u = dx * C + dy * Sn, v = -dx * Sn + dy * C;
    const d = Math.hypot((u + 13) / 40, (v - 14) / 48);
    const grain = ((u + Math.sin(v * 0.12) * 1.6) % 6 + 6) % 6;
    let t = 1.14 - d * 0.62;
    if (grain < 1) t -= 0.3;
    return t;
  }, 2.5);
  const rim = outline(0, 0).map(q => [(q[0] - T(0, 18)[0]) * 0.9 + T(0, 18)[0], (q[1] - T(0, 18)[1]) * 0.9 + T(0, 18)[1]]);
  path(rim.concat([rim[0]]), 1.6, "K");
  // サウンドホール
  const [hx, hy] = T(0, 14);
  ell(hx, hy, 15, 15, "W", 2);
  for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; ell(hx + Math.cos(a) * 12.5, hy + Math.sin(a) * 12.5, 1.5, 1.5, "K", 0); }
  ell(hx, hy, 9.5, 9.5, "K", 1);
  // ブリッジ
  poly([T(-15, 37), T(15, 37), T(17, 44), T(-17, 44)], "K", 2);
  path([T(-12, 39), T(12, 39)], 1.6, "W");
  // ネックと指板
  poly([T(-11, -55), T(11, -55), T(12, -19), T(-12, -19)], [0.25, 0.75], 2.5);
  poly([T(-9, -55), T(9, -55), T(10, -8), T(-10, -8)], "K", 0);
  for (let v = -46; v < -10; v += 11) path([T(-9, v), T(9, v)], 1.2, 0.5);
  // 糸巻き頭部
  poly([T(-9, -55), T(9, -55), T(12, -76), T(6, -81), T(0, -77), T(-6, -81), T(-12, -76)], [0.45, 1], 2.5);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const v = -73 + k * 7;
    path([T(s * 10, v), T(s * 16, v)], 2.4, "K", 1);
    const [x, y] = T(s * 18, v);
    ell(x, y, 3.6, 3, [0.5, 1.1], 1.8, 0.42);
    const [a, b] = T(s * 4.5, v);
    ell(a, b, 1.8, 1.8, "W", 1);
  }
}
function scene(f, p) {
  const bounce = Math.round(Math.abs(Math.sin(p * 2)) * -2.6);
  bake("g", guitar, 0, bounce);
  const beat = f % 12;
  for (let k = 0; k < 6; k++) {
    const u = -7.5 + k * 3;
    const amp = Math.sin(p * 9 + k * 2) * (beat < 8 ? (8 - beat) * 0.26 : 0.2);
    const a = T(u * 0.8, -55), m = T(u * 1.1 + amp, 12), b = T(u * 1.6, 39);
    const pts = bez(a, [m[0] * 2 - (a[0] + b[0]) / 2, m[1] * 2 - (a[1] + b[1]) / 2], b, 14).map(q => [q[0], q[1] + bounce]);
    path(pts, 1, "W", 1);
  }
  const note = (x, y, two) => {
    path([[x + 3, y], [x + 3, y - 12]], 2.4, "K", 1.4);
    if (two) { path([[x + 11, y - 3], [x + 11, y - 15]], 2.4, "K", 1.4); path([[x + 3, y - 12], [x + 11, y - 15]], 4, "K", 1.4); ell(x + 8, y - 2, 3.6, 2.8, "K", 1.4, -0.4); }
    else path(bez([x + 3, y - 12], [x + 10, y - 9], [x + 8, y - 3], 8), 2.6, "K", 1.4);
    ell(x, y + 1, 3.8, 2.8, "K", 1.4, -0.4);
    dot(x - 1, y, 2);
  };
  const t = f / 48;
  note(22 + Math.round(Math.sin(t * TAU * 2) * 2), Math.round(70 - ((t * 2) % 1) * 30), false);
  note(127 + Math.round(Math.cos(t * TAU * 2) * 2), Math.round(82 - (((t * 2) + 0.5) % 1) * 36), true);
  twinkle(f, 3, 50, 100 + bounce, 6);
  twinkle(f, 27, 100, 46, 4);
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
return mexican_guitarron_bass_mono;
},
function(){
const web_accordion_fold_rows_mono = (() => {
// 折畳みアコーディオンUI　1bit 12fps 48コマ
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

function bar(y, on) {
  rect(13, y, 130, 25, (x, Y) => (Y > y + 20 ? 0.62 : on && x < 20 ? "K" : "W"), 2.5);
  for (const [x, Y] of [[13, y], [142, y], [13, y + 24], [142, y + 24]]) dot(x, Y, 1);
}
function headline(y, w) {
  path([[41, y + 9], [41 + w, y + 9]], 4.4, "K");
  path([[41, y + 16], [41 + w * 1.4, y + 16]], 2, 0.45);
  ell(131, y + 11, 6, 6, [0.45, 0.9], 1.5);
}
function toggle(y, a, on) {
  if (on) ell(27, y + 11, 10, 10, "W", 1.5);
  const pts = [0, 1, 2].map(i => {
    const th = a + i * TAU / 3;
    return [27 + Math.cos(th) * 8.5, y + 11 + Math.sin(th) * 8.5];
  });
  poly(pts, on ? (x, Y) => ((x + Y) % 4 === 0 && x > 27 ? "W" : "K") : [0.3, 0.6], 1.5);
}
function cursor(x, y) {
  poly([[x, y], [x, y + 24], [x + 6, y + 18], [x + 10, y + 27], [x + 15, y + 25], [x + 11, y + 16], [x + 18, y + 16]], "W", 2.5);
  path([[x + 3, y + 8], [x + 3, y + 17]], 1, 0.6);
}
function scene(f, p) {
  // 0-7 閉, 8-17 開く, 18-35 開, 36-45 閉じる
  const raw = f < 8 ? 0 : f < 18 ? (f - 7) / 10 : f < 36 ? 1 : f < 46 ? 1 - (f - 35) / 11 : 0;
  const k = raw * raw * (3 - 2 * raw);
  const h = Math.round(k * 42);
  const top = 34 - Math.round(h / 2);
  const y1 = top + 14, y2 = y1 + 29;
  bar(top - 15 + 14, false); headline(top - 1, 48); toggle(top - 1, 0, false);
  const my = y2 - 14 + 4;
  bar(my, true); headline(my, 56); toggle(my, k * Math.PI / 2, true);
  const py = my + 27;
  if (h > 2) {
    rect(17, py, 122, h, (x, y) => (x < 21 ? "K" : x > 134 ? 0.5 : (x % 5 === 0 && y % 5 === 0 ? "K" : 0.97)), 2);
    for (let i = 0; i < 3; i++) {
      const ry = py + 4 + i * 13;
      if (ry + 9 > py + h) continue;
      rect(26, ry, 8, 8, "K"); rect(28, ry + 2, 4, 4, i === ((f / 8) | 0) % 3 ? "W" : 0.5);
      path([[41, ry + 2], [112 - i * 13, ry + 2]], 3, "K");
      path([[41, ry + 7], [86 + i * 9, ry + 7]], 2, 0.4);
      rect(120, ry, 13, 8, 0.6, 1.5);
    }
  }
  const by = py + h + (h > 2 ? 4 : 2);
  bar(by, false); headline(by, 40); toggle(by, 0, false);
  const press = f >= 6 && f < 9 || f >= 34 && f < 37;
  const away = Math.sin(p) * 4;
  const cx = Math.round(110 + away), cy = Math.round(my + 13 + Math.abs(away) * 0.4) + (press ? -2 : 1);
  if (press) for (let i = 0; i < 6; i++) { const a = Math.PI * (0.8 + i * 0.25); path([[cx + Math.cos(a) * 6, cy + Math.sin(a) * 6], [cx + Math.cos(a) * 12, cy + Math.sin(a) * 12]], 2, "K", 1); }
  cursor(cx, cy);
  twinkle(f, 20, 135, my + 3, 4);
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
return web_accordion_fold_rows_mono;
},
function(){
const animal_indian_giant_squirrel_mono = (() => {
// 彩りのオオリス　1bit 12fps 48コマ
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

function fur(cx, cy, base, len, ang, gap) {
  // 流れに沿った毛並み
  return (x, y, l) => {
    const a = typeof ang === "function" ? ang(x, y) : ang;
    const u = (x - cx) * Math.cos(a) + (y - cy) * Math.sin(a);
    const v = -(x - cx) * Math.sin(a) + (y - cy) * Math.cos(a);
    const row = Math.floor(v / gap);
    const h = hash(row, Math.floor((u + hash(row, 7) * len) / len));
    if (h > 0.8 && l > 0.3) return clamp(base + 0.5);
    if (h < 0.2) return clamp(base - 0.4);
    return clamp(base + (l - 0.55) * 0.55);
  };
}
function branch() {
  cap(24, 126, 139, 123, 9, 7, (x, y, l) => {
    const g2 = (y + Math.sin(x * 0.14) * 2.6 + 100) % 5;
    return g2 < 1 ? "K" : l * 0.9 + 0.1;
  }, 2.5);
  ell(24, 126, 5, 8.5, (x, y) => (Math.hypot((x - 24) * 1.5, y - 126) % 4 < 1.4 ? "K" : "W"), 2);
  cap(36, 131, 28, 144, 3, 2, [0.3, 0.9], 2);
}
function tail(sw) {
  const P = [[68, 112], [46, 121], [33, 103], [30, 79], [33, 55], [43, 36], [58, 29], [70, 35], [70, 47]];
  const R = [9, 13, 16, 18, 17, 16, 13, 10, 7];
  const pts = P.map((q, i) => [q[0] + sw * Math.pow(i / 8, 2) * 7, q[1] + sw * Math.pow(i / 8, 3) * 4]);
  const tone = (x, y) => {
    let best = 1e9, bi = 0;
    pts.forEach((q, i) => { const d = (x - q[0]) ** 2 + (y - q[1]) ** 2; if (d < best) { best = d; bi = i; } });
    const q = pts[bi], n = pts[Math.min(8, bi + 1)], m = pts[Math.max(0, bi - 1)];
    const a = Math.atan2(n[1] - m[1], n[0] - m[0]);
    const u = (x - q[0]) * Math.cos(a) + (y - q[1]) * Math.sin(a), v = -(x - q[0]) * Math.sin(a) + (y - q[1]) * Math.cos(a);
    const flow = v + Math.abs(u) * 0.2 + Math.sin(u * 0.3) * 1.2;
    const h = hash(Math.floor(flow / 2.6), bi + Math.floor((u + 40) / 9));
    const edge = Math.sqrt(best) / R[bi];
    if (edge > 0.68 && v < 0) return h > 0.45 ? "W" : 0.6;
    if (h > 0.84) return 0.8;
    return h < 0.4 ? "K" : 0.24;
  };
  const blob = [], back = [];
  for (let i = 0; i < 9; i++) {
    const n = pts[Math.min(8, i + 1)], m = pts[Math.max(0, i - 1)];
    const a = Math.atan2(n[1] - m[1], n[0] - m[0]) + Math.PI / 2;
    const spike = i < 8 ? (n[0] + pts[i][0]) / 2 : 0;
    blob.push([pts[i][0] + Math.cos(a) * R[i], pts[i][1] + Math.sin(a) * R[i]]);
    back.push([pts[i][0] - Math.cos(a) * R[i], pts[i][1] - Math.sin(a) * R[i]]);
    if (i < 8) {
      const my = (n[1] + pts[i][1]) / 2, rr = (R[i] + R[i + 1]) / 2 + 3.5;
      blob.push([spike + Math.cos(a + 0.12) * rr, my + Math.sin(a + 0.12) * rr]);
      back.push([spike - Math.cos(a + 0.12) * rr, my - Math.sin(a + 0.12) * rr]);
    }
  }
  poly(blob.concat(back.reverse()), tone, 2.5);
}
function body() {
  // 腰と後ろ脚
  ell(79, 100, 25, 22, fur(79, 100, 0.34, 8, 0.9, 3), 2.5);
  ell(91, 70, 19, 28, fur(91, 70, 0.3, 8, 1.3, 3), 2.5, 0.3);
  // クリーム色の胸腹
  ell(99, 80, 11, 22, fur(99, 80, 0.92, 6, 1.4, 3), 0, 0.22);
  ell(84, 106, 17, 14, fur(84, 106, 0.55, 7, 0.6, 3), 2);
  cap(82, 116, 104, 119, 5, 4, [0.5, 1], 2);
  for (let k = 0; k < 3; k++) path([[101 + k * 3, 117], [103 + k * 3, 122]], 1, "K");
  // 耳と頭
  for (const [x, y] of [[88, 30], [105, 27]]) {
    poly([[x - 7, y + 14], [x - 4, y - 3], [x, y - 10], [x + 4, y - 1], [x + 7, y + 12]], "K", 2.5);
    poly([[x - 3, y + 10], [x, y - 1], [x + 3, y + 10]], 0.7, 0);
  }
  ell(100, 46, 20, 17, fur(108, 50, 0.3, 6, 0.3, 3), 2.5, 0.2);
  ell(113, 53, 13, 9.5, fur(113, 53, 0.93, 5, 0.3, 3), 2, 0.25);
  ell(103, 59, 11, 6, "W", 0);
  path(bez([83, 46], [94, 32], [116, 40], 14), 6, fur(100, 38, 0.1, 5, 0.3, 2));
  ell(124, 52, 3.6, 3, "K", 1);
  dot(123, 51, 2);
  path([[124, 55], [122, 59], [116, 60]], 1.4, "K");
  for (const dy of [-2, 2, 6]) path([[117, 55 + dy * 0.4], [134, 53 + dy]], 1, "K");
}
function hands(dy) {
  // 木の実
  ell(116, 79 + dy, 10, 11, (x, y, l) => ((x + y) % 5 === 0 && l < 0.7 ? "K" : l * 0.9 + 0.2), 2.5);
  poly([[105, 75 + dy], [108, 68 + dy], [116, 65 + dy], [124, 68 + dy], [127, 75 + dy], [116, 77 + dy]], (x, y) => ((x + y) % 4 < 2 && (x - y + 200) % 4 < 2 ? "W" : "K"), 2);
  path([[116, 66 + dy], [118, 61 + dy]], 2.4, "K", 1);
  cap(94, 71, 111, 83 + dy, 6, 3.6, [0.15, 0.55], 2);
  for (let k = 0; k < 3; k++) cap(110, 82 + k * 3.4 + dy, 117, 81 + k * 3.8 + dy, 1.9, 1.4, "W", 1.4);
}
function scene(f, p) {
  const sw = Math.sin(p);
  const q = Math.round(sw * 6);
  bake("tail" + q, () => tail(q / 6));
  bake("branch", branch);
  bake("body", body);
  hands(Math.round(Math.sin(p * 4) * 1.2));
  const blink = f >= 30 && f < 33;
  if (blink) path(bez([102, 43], [107, 47], [112, 43], 8), 2.4, "W", 1);
  else {
    ell(107, 43, 6.2, 6.2, "W", 1);
    ell(108, 43.5, 4.2, 4.6, "K", 0);
    dot(106, 41, 2); dot(107, 41, 2); dot(106, 42, 2);
  }
  twinkle(f, 12, 122, 72, 4);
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
return animal_indian_giant_squirrel_mono;
},
function(){
const food_apfelstrudel_slice_mono = (() => {
// アップルシュトゥルーデル　1bit 12fps 48コマ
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

function plate() {
  ell(78, 110, 68, 31, [0.6, 1.15], 2.5);
  ell(78, 108, 57, 24, "W", 1.5);
  const ring = arc(78, 109, 62.5, 27.5, 0, TAU, 44);
  ring.forEach(q => { ell(q[0], q[1], 2.2, 1.5, "K", 0); });
  // 落ち影
  ell(84, 116, 50, 13, (x, y) => ((x + y) % 2 === 0 ? "K" : null), 0);
}
function crust(x, y, l) {
  const crack = (x * 0.9 + y * 0.35 + Math.sin(y * 0.21) * 5) % 17;
  if (crack < 1.4) return "K";
  if (crack < 3.2) return "W";
  if (hash(x >> 1, y >> 1) > 0.88) return clamp(l + 0.05);
  return clamp(l * 0.9 + 0.12);
}
function strudel() {
  // 長い生地の胴体
  poly([[52, 62], [70, 50], [96, 44], [118, 47], [132, 58], [136, 76], [130, 92], [108, 106], [80, 116], [56, 118]], (x, y, l) => crust(x, y, clamp(1.08 - (y - 46) / 74 - (x - 70) / 260)), 2.5);
  path(bez([70, 54], [104, 42], [130, 60], 20), 2, "W");
  // 切り口
  const cx = 52, cy = 90;
  ell(cx, cy, 31, 29, [0.7, 1], 2.5, -0.2);
  const spiral = [];
  for (let i = 0; i <= 110; i++) {
    const a = i / 110 * TAU * 2.6, r = 26 - i / 110 * 21;
    spiral.push([cx + Math.cos(a + 0.6) * r, cy + Math.sin(a + 0.6) * r * 0.92]);
  }
  path(spiral, 4.6, 0.38);
  path(spiral, 1.6, "K");
  const apple = (x, y, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    poly([[-7, 1], [-4, -5], [3, -5], [7, 0], [2, 4], [-3, 4]].map(q => [x + q[0] * c - q[1] * s, y + q[0] * s + q[1] * c]), [0.55, 1.1], 1.8);
    path([[x - 3 * c, y - 3 * s], [x + 2 * c, y + 2 * s]], 1, "K");
  };
  apple(46, 76, -0.4); apple(64, 93, 1.2); apple(42, 101, 0.5); apple(52, 89, 2.1); apple(62, 76, 0.7);
  for (const [x, y] of [[36, 85], [55, 107], [65, 82], [48, 96], [33, 97], [56, 68]]) { ell(x, y, 3.4, 2.8, "K", 1.2); dot(x - 1, y - 1, 2); }
  path(arc(cx, cy, 28, 26, 2.6, 4.9, 24), 1.5, "W");
}
function sugar() {
  for (let i = 0; i < 170; i++) {
    const x = 54 + hash(i, 1) * 78, y = 46 + hash(i, 2) * 30 + Math.abs(x - 98) * 0.22;
    bead(x, y, i % 9 === 0 ? 1.4 : 0, i % 9 === 0 ? 1 : 0);
  }
  // ミントと生クリーム
  for (const [x, y, r] of [[121, 112, 10], [128, 107, 7], [113, 115, 7]]) ell(x, y, r, r * 0.75, [0.75, 1.15], 2);
  ell(120, 101, 9, 4.5, [0.1, 0.6], 2, -0.5);
  ell(132, 100, 8, 4, [0.15, 0.7], 2, 0.5);
  path([[114, 104], [126, 98]], 1, "W"); path([[128, 97], [137, 102]], 1, "W");
}
function scene(f, p) {
  bake("plate", plate);
  bake("strudel", strudel);
  bake("sugar", sugar);
  for (let pass = 0; pass < 2; pass++) for (let k = 0; k < 3; k++) {
    const x0 = 70 + k * 22;
    for (let i = 0; i < 26; i++) {
      const t = i / 26, ph = (i + f + k * 16) % 24;
      if (ph > 15) continue;
      const x = x0 + Math.sin(t * 6 - p * 2 + k) * 3.5, r = t > 0.75 ? 0.6 : 1.8;
      for (const o of disc(pass ? r : r + 1.1)) dot(x + o[0], 42 - i + o[1], pass ? 2 : 1);
    }
  }
  for (let k = 0; k < 7; k++) {
    const t = ((f + k * 7) % 24) / 24;
    const x = 58 + k * 12 + Math.sin(t * TAU + k) * 2, y = 30 + t * 30 + (k % 3) * 4;
    if (k % 2) bead(x, y, 1, 1.2);
  }
  twinkle(f, 0, 90, 56, 6);
  twinkle(f, 17, 119, 68, 5);
  twinkle(f, 31, 46, 66, 5);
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
return food_apfelstrudel_slice_mono;
},
function(){
const copper_coffee_canister_mono = (() => {
// 赤銅の珈琲缶　1bit 12fps 48コマ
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

function can() {
  // 槌目の胴
  const body = (x, y, l) => {
    const row = Math.floor(y / 9), ox = row % 2 * 5;
    const cx = Math.floor((x + ox) / 10) * 10 + 5 - ox, cy = row * 9 + 4.5;
    const d = Math.hypot(x - cx, (y - cy) * 1.1);
    let t = l * 0.9 - 0.02;
    if (d > 2.8 && d < 4.2 && (x - cx) + (y - cy) > 1) t -= 0.34;
    else if (d > 1.6 && d < 3.6 && (x - cx) + (y - cy) < -2) t += 0.34;
    return t;
  };
  cyl(62, 47, 128, 43, 12, body, 2.5);
  const band = y => {
    path(arc(62, y, 43, 12, 0, Math.PI, 40), 6.5, (x) => clamp(1.15 - Math.abs((x - 62) / 43 + 0.36) * 0.85), 1.8);
  };
  band(51); band(126);
  // 蓋
  cyl(62, 33, 42, 45, 13, (x, y, l) => l * 1.05, 2.5);
  ell(62, 33, 45, 13, [0.45, 1.1], 2);
  path(arc(62, 33, 35, 9, 0, TAU, 60), 1.4, "K");
  cap(62, 32, 62, 24, 6, 5, [0.2, 0.9], 2);
  ell(62, 21, 10, 7, [0.15, 1.15], 2.5);
  ell(58, 18, 2.6, 1.8, "W", 0);
  // 豆の紋章
  ell(58, 90, 19, 21, "W", 2.5);
  path(arc(58, 90, 15.5, 17.5, 0, TAU, 50), 1, "K");
  ell(58, 90, 9, 13, [0.05, 0.5], 1, 0.5);
  path(bez([63, 80], [50, 87], [60, 91], 10).concat(bez([60, 91], [67, 95], [53, 100], 10)), 2.4, "W");
  // 匙の掛け金具
  path([[100, 56], [118, 55], [119, 62]], 4, "K", 1.4);
  path([[104, 55], [116, 54]], 1.2, "W");
}
function bean(x, y, a) {
  ell(x, y, 11, 8, (X, Y, l) => l * 0.62, 2.2, a);
  const c = Math.cos(a), s = Math.sin(a);
  path(bez([x - 8 * c, y - 8 * s], [x - 3 * s, y + 3 * c], [x, y], 8).concat(bez([x, y], [x + 3 * s, y - 3 * c], [x + 8 * c, y + 8 * s], 8)), 1.8, "W");
}
function scoop(a) {
  const px = 119, py = 60;
  const P = (u, v) => [px + u * Math.cos(a) - v * Math.sin(a), py + u * Math.sin(a) + v * Math.cos(a)];
  path([P(0, 0), P(0, 40)], 7, [0.75, 0.75], 2);
  path([P(-1.5, 6), P(-1.5, 36)], 1.6, "W");
  ell(...P(0, 2), 6, 6, [0.4, 1], 2);
  ell(...P(0, 1), 2, 2, "K", 0);
  const [bx, by] = P(0, 52);
  ell(bx, by, 14, 13, [0.15, 1.1], 2.5);
  ell(bx, by - 2, 10, 7, (x, y) => ((x + y) % 3 === 0 ? 0.6 : "K"), 1.5);
  path(arc(bx, by, 10, 9, 0.5, 2.3, 12), 1.6, "W");
}
function scene(f, p) {
  bake("can", can);
  // 赤銅を走る光
  const sx = 24 + (f % 48) * 2.2;
  if (sx < 101) {
    for (let y = 60; y < 122; y++) {
      const x = Math.round(sx - (y - 90) * 0.2);
      if (x < 22 || x > 102 || (Math.hypot((x - 58) / 21, (y - 90) / 23) < 1)) continue;
      for (let k = 0; k < 5; k++) if (k < 3 || (x + k + y) % 2) dot(x + k, y, 2);
    }
  }
  scoop(Math.sin(p) * 0.16 - 0.04);
  bake("beans", () => { bean(102, 131, -0.4); bean(122, 135, 0.35); bean(136, 125, -1.1); });
  twinkle(f, 2, 36, 62, 7);
  twinkle(f, 20, 74, 29, 5);
  twinkle(f, 34, 82, 112, 5);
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
return copper_coffee_canister_mono;
},
function(){
const fx_violet_rune_chains_mono = (() => {
// 紫の魔鎖拘束　1bit 12fps 48コマ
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

function chain(ax, ay, bx, by, k, f) {
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const a = Math.atan2(dy, dx), n = 9, step = len / n;
  const flow = Math.cos(f / 48 * TAU * 2 + k);
  // 環: 表向き(穴あり)と横向きを交互に
  for (let i = 0; i < n; i += 2) {
    const d = (i + 0.5) * step, x = ax + ux * d, y = ay + uy * d;
    const lit = Math.sin(i * 0.9 - f / 48 * TAU * 3 + k) > 0.6;
    ell(x, y, step * 0.83, 9.5, lit ? [0.85, 1.2] : [0.28, 0.9], 2, a);
    ell(x, y, step * 0.5, 4.8, "K", 0, a);
    path([[x - ux * 4 + uy * 6.5, y - uy * 4 - ux * 6.5], [x + ux * 4 + uy * 6.5, y + uy * 4 - ux * 6.5]], 1.4, "W");
  }
  for (let i = 1; i < n; i += 2) {
    const d = (i + 0.5) * step, x = ax + ux * d, y = ay + uy * d;
    cap(x - ux * step * 0.46, y - uy * step * 0.46, x + ux * step * 0.46, y + uy * step * 0.46, 3.2, 3.2, flow > 0 ? [0.6, 1.1] : [0.45, 1], 1.8);
  }
  for (const [ex, ey, s] of [[ax, ay, -1], [bx, by, 1]]) {
    const P = (u, v) => [ex + ux * u * s - uy * v, ey + uy * u * s + ux * v];
    poly([P(-3, -8), P(16, 0), P(-3, 8), P(2, 0)], [0.3, 1], 2);
    path([P(3, 0), P(12, 0)], 1.4, "W");
  }
}
function shard(x, y, r) {
  poly([[x, y - r - 2], [x + r, y], [x, y + r + 2], [x - r, y]], [0.45, 1.15], 2);
  path([[x, y - r], [x, y + r]], 1, "K");
}
function scene(f, p) {
  const pull = Math.pow(Math.max(0, Math.sin(p * 2)), 2) * 4;
  chain(22 + pull, 22 + pull, 134 - pull, 134 - pull, 0, f);
  chain(134 - pull, 22 + pull, 22 + pull, 134 - pull, 2.4, f);
  // 封印の光
  const beat = Math.max(0, Math.sin(p * 2));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + TAU / 16, r0 = 26 + beat * 4, r1 = r0 + 6 + (i % 2) * 4 + beat * 5;
    path([[78 + Math.cos(a) * r0, 78 + Math.sin(a) * r0], [78 + Math.cos(a) * r1, 78 + Math.sin(a) * r1]], 3, "W", 1.6);
  }
  const R = 24 + Math.round(beat * 5);
  const dia = r => [[78, 78 - r], [78 + r, 78], [78, 78 + r], [78 - r, 78]];
  poly(dia(R), (x, y) => {
    const d = Math.abs(x - 78) + Math.abs(y - 78);
    if (d > R - 4) return "W";
    if (d > R - 7) return "K";
    return 0.95 - d / R * 0.75 + beat * 0.15;
  }, 2.5);
  poly(dia(9 + Math.round(beat * 3)), "W", 2);
  poly(dia(4), "K", 0);
  dot(77, 76, 2); dot(78, 76, 2); dot(77, 77, 2);
  const bob = Math.round(Math.sin(p) * 2);
  shard(78, 27 + bob, 5); shard(129 - bob, 78, 5); shard(78, 129 - bob, 5); shard(27 + bob, 78, 5);
  twinkle(f, 6, 78, 61, 7);
  twinkle(f, 22, 52, 36, 4);
  twinkle(f, 38, 105, 119, 4);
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
return fx_violet_rune_chains_mono;
},
function(){
const street_solar_wifi_tree_mono = (() => {
// 太陽光の充電樹　1bit 12fps 48コマ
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

function leafPanel(a, len, f, k) {
  const ox = 78, oy = 53, c = Math.cos(a), s = Math.sin(a);
  const P = (u, v) => [ox + u * c - v * s, oy + u * s + v * c];
  cap(...P(4, 0), ...P(18, 0), 2.6, 2.6, [0.5, 1], 1.6);
  const shape = [P(13, 0), P(22, -13), P(len - 14, -17), P(len - 3, -10), P(len, 0), P(len - 3, 10), P(len - 14, 17), P(22, 13)];
  const glint = ((f * 3 + k * 24) % 144) - 30;
  poly(shape, (x, y) => {
    const u = (x - ox) * c + (y - oy) * s, v = -(x - ox) * s + (y - oy) * c;
    const gu = ((u - 20) % 11 + 11) % 11, gv = ((v + 4.5) % 9 + 9) % 9;
    const band = Math.abs(x + y * 0.6 - 40 - glint * 1.5);
    if (gu < 1.2 || gv < 1.2) return band < 9 ? "W" : 0.7;
    if (band < 5) return 0.75;
    if (band < 9) return 0.35;
    return gu < 3 && gv < 3 ? 0.4 : "K";
  }, 2.5);
  path(shape.concat([shape[0]]), 1.5, "W");
}
function trunk() {
  // 座れる台座
  cyl(78, 122, 131, 52, 11, (x, y, l) => ((x % 9 === 0) ? "K" : l * 0.8), 2.5);
  ell(78, 122, 52, 11, [0.55, 1.1], 2);
  ell(78, 122, 40, 7, (x, y) => ((x + y) % 4 === 0 ? "K" : 0.85), 1);
  for (const x of [38, 49, 107, 118]) {
    ell(x, 116, 7, 7, (X, Y, l) => (hash(X, Y) > 0.75 ? "W" : l * 0.6), 2);
  }
  poly([[72, 57], [84, 57], [87, 106], [93, 124], [63, 124], [69, 106]], (x) => (x < 75 ? "W" : x < 80 ? 0.9 : x < 84 ? 0.65 : 0.35), 2.5);
  path([[72, 108], [66, 122]], 1, "K"); path([[84, 108], [90, 122]], 1, "K");
}
function scene(f, p) {
  bake("trunk", trunk);
  const sway = Math.sin(p) * 0.028;
  const A = [-2.72, -2.02, -1.12, -0.42, 0.3, 2.84];
  const L = [61, 46, 46, 61, 57, 57];
  for (let k = 5; k >= 0; k--) leafPanel(A[k] + sway * (k % 2 ? 1 : -1), L[k], f, k);
  ell(78, 53, 11, 11, [0.4, 1.1], 2.5);
  ell(78, 53, 5, 5, "K", 1);
  dot(76, 51, 2); dot(77, 51, 2); dot(76, 52, 2);
  // 脈打つ充電灯
  const beat = (f % 24) / 24;
  ell(78, 96, 9, 11, "K", 2);
  poly([[80, 87], [72, 97], [77, 97], [75, 106], [85, 94], [79, 94], [83, 87]], "W", 0);
  const r = 12 + beat * 13;
  for (const [a0, a1] of [[-0.8, 0.8], [2.34, 3.94]]) path(arc(78, 96, r, r, a0, a1, 14), beat < 0.6 ? 2.6 : 1.4, "W", 1.6);
  twinkle(f, 4, 30, 35, 5);
  twinkle(f, 19, 126, 36, 5);
  twinkle(f, 33, 96, 18, 4);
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
return street_solar_wifi_tree_mono;
},
function(){
const seebeck_thermocouple_fan_mono = (() => {
// ゼーベック実験　1bit 12fps 48コマ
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

function cup(cx, hot) {
  cyl(cx, 91, 137, 27, 7, (x, y, l) => {
    const u = (x - cx) / 27;
    if (u > -0.68 && u < -0.5) return "W";
    return hot ? l * 0.42 + 0.04 : l * 0.55 + 0.45;
  }, 2.5);
  ell(cx, 91, 27, 8, "W", 2);
  ell(cx, 92, 22.5, 5.5, hot ? (x, y) => ((x + y * 3) % 8 < 2 ? 0.7 : "K") : (x, y) => ((x * 2 + y) % 9 < 2 ? "K" : 0.85), 1.5);
}
function marks() {
  // 炎と雪の印
  poly([[36, 108], [42, 116], [45, 113], [47, 122], [43, 130], [34, 130], [28, 123], [30, 114], [33, 118]], "W", 2);
  poly([[37, 118], [41, 124], [38, 128], [34, 126], [34, 122]], "K", 0);
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    path([[118, 119], [118 + c * 12, 119 + s * 12]], 2.4, "K", 1);
    path([[118 + c * 7, 119 + s * 7], [118 + Math.cos(a + 0.5) * 11, 119 + Math.sin(a + 0.5) * 11]], 1.4, "K");
    path([[118 + c * 7, 119 + s * 7], [118 + Math.cos(a - 0.5) * 11, 119 + Math.sin(a - 0.5) * 11]], 1.4, "K");
  }
}
function device() {
  for (const s of [-1, 1]) {
    path([[78 + s * 11, 66], [78 + s * 38, 66], [78 + s * 38, 92]], 7, "W", 2);
    path([[78 + s * 11, 68], [78 + s * 36, 68], [78 + s * 36, 91]], 1.6, s < 0 ? "K" : 0.5);
  }
  rect(60, 62, 37, 17, [0.3, 1], 2.5);
  for (let x = 63; x < 95; x += 5) rect(x, 67, 2, 9, "K");
  rect(62, 63, 33, 2, "W");
  cap(78, 62, 78, 45, 3.5, 3, [0.3, 1], 2);
}
function ice(x, y, a) {
  const c = Math.cos(a) * 8, s = Math.sin(a) * 8;
  poly([[x - c, y - s], [x + s, y - c], [x + c, y + s], [x - s, y + c]], [0.65, 1.15], 2);
  path([[x - c * 0.5, y - s * 0.5], [x + s * 0.4, y - c * 0.4]], 1.6, "W");
  path([[x, y], [x + c * 0.6, y + s * 0.6]], 1, "K");
}
function scene(f, p) {
  bake("dev", device);
  cup(40, true);
  const b = Math.round(Math.sin(p) * 1.4);
  cup(116, false);
  ice(105, 88 + b, 0.4); ice(128, 88 - b, -0.3);
  path([[40, 66], [40, 91]], 7, "W", 2); path([[42, 68], [42, 90]], 1.6, "K");
  path([[116, 66], [116, 90]], 7, "W", 2); path([[114, 68], [114, 89]], 1.6, 0.5);
  bake("marks", marks);
  // 回るプロペラ
  const spin = p * 4;
  for (let k = 0; k < 3; k++) {
    const a = spin + k * TAU / 3, c = Math.cos(a), s = Math.sin(a);
    const x = 78 + c * 16, y = 41 + s * 16;
    ell(x, y, 15, 7.5, [0.35, 1.15], 2.2, a);
    path([[78 + c * 8, 41 + s * 8], [78 + c * 25, 41 + s * 25]], 1.2, "K");
  }
  ell(78, 41, 7, 7, [0.1, 1], 2);
  dot(76, 39, 2); dot(77, 39, 2); dot(76, 40, 2);
  path(arc(78, 41, 24, 24, spin + 0.7, spin + 1.3, 8), 1.6, "K");
  path(arc(78, 41, 24, 24, spin + 3.8, spin + 4.4, 8), 1.6, "K");
  // 湯気
  for (let pass = 0; pass < 2; pass++) for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 24; i++) {
      if ((i + f + k * 12) % 24 > 15) continue;
      const x = 24 + k * 29 - k * 0 + Math.sin(i * 0.3 - p * 2 + k * 2) * 3.5 - (k ? i * 0.15 : 0);
      const y = 79 - i, r = i > 18 ? 0.6 : 1.7;
      for (const o of disc(pass ? r : r + 1.2)) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  // 冷気の結晶
  for (let k = 0; k < 4; k++) {
    const t = ((f + k * 12) % 48) / 48;
    spark(108 + k * 10 + Math.sin(t * TAU + k) * 3, 80 - t * 46, t < 0.15 || t > 0.8 ? 1 : 3);
  }
  twinkle(f, 10, 67, 66, 4);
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
return seebeck_thermocouple_fan_mono;
},
function(){
const alpine_krummholz_ridge_mono = (() => {
// 這松の尾根岩盤　1bit 12fps 48コマ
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

function rock() {
  poly([[13, 141], [17, 116], [28, 103], [38, 89], [55, 84], [72, 87], [92, 80], [110, 93], [126, 99], [137, 114], [143, 141]], (x, y) => {
    const h = hash(x >> 1, y >> 1);
    return h > 0.93 ? "K" : 0.62 + (h - 0.5) * 0.15;
  }, 2.5);
  const facet = (pts, t) => poly(pts, (x, y) => (hash(x, y) > 0.95 ? "K" : t), 0);
  facet([[17, 117], [28, 104], [40, 112], [31, 140], [14, 140]], 0.88);
  facet([[40, 112], [55, 86], [70, 88], [62, 115]], 0.95);
  facet([[62, 115], [70, 88], [92, 81], [86, 108]], 0.45);
  facet([[86, 108], [92, 81], [110, 94], [114, 118]], 0.8);
  facet([[114, 118], [110, 94], [126, 100], [136, 115], [142, 140], [126, 140]], 0.25);
  facet([[62, 115], [86, 108], [96, 140], [70, 140]], 0.68);
  facet([[40, 112], [62, 115], [70, 140], [31, 140]], 0.38);
  for (const l of [[[28, 104], [40, 112], [31, 141]], [[40, 112], [62, 115], [72, 141]], [[62, 115], [70, 88]], [[62, 115], [86, 108], [96, 141]], [[86, 108], [92, 81]], [[86, 108], [114, 118], [127, 141]], [[114, 118], [110, 94]], [[46, 127], [52, 133], [50, 141]], [[99, 122], [106, 126], [104, 134]]]) path(l, 2, "K");
  path([[29, 106], [39, 112]], 1, "W"); path([[64, 116], [85, 110]], 1.6, "W"); path([[43, 110], [55, 89]], 1.4, "W");
}
function clump(x, y, rx, ry, seed) {
  const pts = [];
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * TAU, spike = i % 2 ? 0.82 : 1.1 + hash(seed, i) * 0.18;
    const windward = Math.cos(a) > 0 ? 1.12 : 0.94;
    pts.push([x + Math.cos(a) * rx * spike * windward + (i % 2 ? 0 : 3), y + Math.sin(a) * ry * spike]);
  }
  poly(pts, (X, Y) => {
    const u = (X - x) / rx, v = (Y - y) / ry;
    const needle = ((X - Y * 2 + seed * 3) % 7 + 7) % 7;
    const row = Math.floor((Y + X * 0.25) / 4);
    const tuft = hash(row, Math.floor((X - Y) / 5) + seed);
    const lit = clamp(0.55 - v * 0.6 - u * 0.2);
    if (needle < 1.4 && tuft > 0.45 - lit * 0.4) return lit > 0.5 ? "W" : 0.6;
    return lit > 0.75 ? 0.45 : lit > 0.45 ? 0.16 : "K";
  }, 2);
}
function trunks() {
  path(bez([42, 100], [46, 68], [96, 66], 20), 8, [0.5, 0.5], 2);
  path(bez([46, 82], [68, 48], [112, 46], 20), 5.5, [0.5, 0.5], 2);
  path(bez([60, 90], [92, 76], [126, 86], 16), 5, [0.5, 0.5], 2);
  path(bez([42, 97], [48, 72], [90, 66], 20), 1.4, "W");
}
function scene(f, p) {
  bake("rock", rock);
  bake("trunks", trunks);
  const s = k => Math.sin(p * 2 - k * 0.9) * 2.2 + Math.sin(p * 4 - k) * 0.6;
  clump(Math.round(58 + s(0) * 0.4), 62, 23, 12, 1);
  clump(Math.round(89 + s(1)), 46, 27, 11, 2);
  clump(Math.round(113 + s(2)), 43, 19, 9, 3);
  clump(Math.round(78 + s(1) * 0.7), 68, 28, 12, 4);
  clump(Math.round(110 + s(2)), 62, 25, 10, 5);
  clump(Math.round(119 + s(3)), 83, 17, 8, 6);
  clump(Math.round(43 + s(0) * 0.3), 82, 20, 10, 7);
  clump(Math.round(93 + s(2) * 0.8), 80, 19, 8, 8);
  // 右へ流れる霧筋
  for (const [y, off, len] of [[24, 0, 34], [34, 30, 22], [99, 14, 28], [119, 38, 20], [55, 24, 14]]) {
    const t = ((f + off) % 48) / 48, x = 15 + t * (126 - len);
    const n = len * Math.min(1, Math.min(t, 1 - t) * 6);
    if (n < 4) continue;
    const pts = [];
    for (let i = 0; i <= n; i += 2) pts.push([x + i, y + Math.sin(i * 0.2 + p * 2) * 1.6]);
    path(pts, 2.8, "W", 1.4);
  }
  twinkle(f, 12, 52, 96, 4);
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
return alpine_krummholz_ridge_mono;
}
]);
