window.pixelBatch("9621-mono",[
function(){
const dev_usb_cable_mono = (() => {
  // USB充電ケーブル　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const cord = (x, y, nx, ny) => { const s = nx * 0.5 + ny * 0.86; return s > 0.5 ? 0.6 : s > 0.2 ? 0.2 : 0; };
  function coil(cx, cy, rx, ry, rot) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return arcp(0, 0, rx, ry, 0, TAU, 56).map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]);
  }
  const loops = [coil(72, 79, 43, 27, -0.2), coil(84, 89, 43, 28, 0.1), coil(73, 98, 39, 23, -0.02)];

  // 端子（bx,by から dx,dy の向きに伸びる）
  function plug(bx, by, dx, dy) {
    const at = (a, b) => [bx + dx * a - dy * b, by + dy * a + dx * b];
    const along = (x, y) => (x - bx) * dx + (y - by) * dy;
    const across = (x, y) => -(x - bx) * dy + (y - by) * dx;
    poly([at(-1, -5), at(9, -6.5), at(9, 6.5), at(-1, 5)],
      (x, y) => ((Math.floor(along(x, y) / 2.4) & 1) ? 0.15 : 1), 1.5);
    poly([at(9, -8), at(11, -10), at(24, -10), at(27, -8), at(27, 8), at(24, 10), at(11, 10), at(9, 8)],
      (x, y) => { const b = across(x, y) * (dx > 0 ? 1 : -1); return b > 5 ? 0.62 : b > 2 ? 0.22 : 0; }, 2);
    poly([at(29, -7), at(37, -7), at(40, -4), at(40, 4), at(37, 7), at(29, 7)],
      (x, y) => { const b = across(x, y) * (dx > 0 ? 1 : -1); return b > 3 ? 0.75 : b > 0 ? 0.35 : b > -3 ? 0 : 0.5; }, 2);
    tube([at(34, 0), at(39, 0)], 3, 1, 0);
    tube([at(13, -6.5), at(22, -6.5)], 1.6, 1, 0);
    tube([at(28, -7), at(28, 7)], 2, 1, 0);
  }

  function still() {
    tube(bez([88, 120], [66, 128], [62, 96], [51, 107]), 8, cord, 2);
    for (const p of loops) tube(p, 8.5, cord, 2);
    tube(bez([62, 54], [86, 42], [92, 66], [106, 50]), 8, cord, 2);
    // 束ねるバンド
    poly([[21, 76], [44, 81], [43, 97], [20, 93]], grad(20, 76, 0.72, 40, 96, 1), 2);
    tube([[24, 81], [40, 84.5]], 1.4, 0, 0);
    tube([[23, 89], [39, 92.5]], 1.4, 0, 0);
    ell(32, 87, 3, 3, 0, 1);
    plug(105, 51, 0.707, -0.707);
    plug(51, 107, -0.707, 0.707);
  }

  function flow(f, tx, ty, dx, dy) {
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      const d = 2 + p * 10, w = Math.sin(p * TAU + k) * 2.4;
      mote(tx + dx * d - dy * w, ty + dy * d + dx * w, p < 0.55 ? 2.4 : p < 0.82 ? 1.6 : 0.8);
    }
  }

  function scene(f) {
    put(cache("base", still));
    flow(f, 133, 23, 0.707, -0.707);
    flow(f + 4, 23, 135, -0.707, 0.707);
    const path = loops[0];
    const i = Math.floor(f / 48 * 56) % 56;
    spark(path[i][0], path[i][1], 5);
    twinkle(f, 6, 36, 34, 7);
    twinkle(f, 28, 130, 124, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_usb_cable_mono;
},
function(){
const dev_micro_sd_card_mono = (() => {
  // microSDカード　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const FACE = [[34, 17], [39, 12], [99, 12], [106, 19], [106, 48], [117, 59], [117, 74], [111, 79],
    [111, 87], [117, 93], [117, 136], [111, 142], [39, 142], [34, 137]];
  let glare = null;

  function still() {
    // 厚み
    poly(FACE.map(([x, y]) => [x + 7, y + 4]), (x, y) => (((x + y) % 5) < 2 ? 0 : 0.85), 2.5);
    poly(FACE, grad(34, 12, 0.72, 100, 130, 1), 2);
    // 面取りの反射
    tube([[38, 134], [38, 20], [41, 16], [97, 16]], 2, 0, 0);
    tube([[113, 98], [113, 134], [109, 138], [46, 138]], 1.4, 0.45, 0);
    // 金色の端子
    for (let i = 0; i < 8; i++) {
      const x = 43 + i * 7.6, top = 21, h = (i === 2 || i === 5) ? 30 : 25;
      rr(x, top, 6, h, 2, (X, Y) => (X - x > 3.6 ? 0.55 : Y > top + h - 7 ? 0.25 : 0), 1.2);
      seg(x + 1, top + 5, x + 3, top + 5, 1.2, 1);
    }
    seg(43, 57, 101, 57, 1.6, 0.5);
    // 赤いライン
    poly([[34, 90], [117, 60], [117, 80], [34, 110]], 0.5, -1);
    seg(35, 89, 116, 60, 2.4, 0);
    seg(35, 111, 116, 81, 2.4, 0);
    seg(35, 117, 100, 93.5, 2, 0.25);
    // 下部の刻印パターン（文字なし）
    rr(48, 118, 26, 17, 3, 0, 1);
    rr(51, 121, 20, 11, 2, 1, 0);
    for (let i = 0; i < 4; i++) seg(53 + i * 5, 123, 53 + i * 5, 129, 2, i < 3 ? 0 : 0.5);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 3; i++) rr(84 + i * 8, 112 + j * 8, 5, 5, 1, (i + j) % 2 ? 0.35 : 0, 0);
    }
  }

  function scene(f) {
    put(cache("base", still));
    if (!glare) {
      glare = [];
      for (let y = 12; y <= 142; y++) {
        for (let x = 34; x <= 117; x++) if (inside(FACE, x, y)) glare.push(x, y);
      }
    }
    const s = 24 + f * 6;
    for (let k = 0; k < glare.length; k += 2) {
      const x = glare[k], y = glare[k + 1];
      const d = x + y * 0.62 - s;
      const a = Math.min(Math.abs(d), Math.abs(d + 17) * 2.4);
      if (a < 7 && (1 - a / 7) * 0.8 > ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)) dot(x, y, 2);
    }
    twinkle(f, 4, 122, 26, 9);
    twinkle(f, 18, 23, 62, 7);
    twinkle(f, 30, 134, 112, 8);
    twinkle(f, 40, 26, 130, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_micro_sd_card_mono;
},
function(){
const dev_wireless_keyboard_mono = (() => {
  // 白い薄型キーボード　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const P = (u, v, lift = 0) => {
    const l = 19 - 9 * v, r = 137 + 9 * v;
    return [l + u * (r - l), 55 + 63 * v - lift];
  };
  const quad = (u0, v0, u1, v1, lift) => [P(u0, v0, lift), P(u1, v0, lift), P(u1, v1, lift), P(u0, v1, lift)];
  const ROWS = [
    [0.07, 0.18, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]],
    [0.24, 0.39, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2]],
    [0.43, 0.58, [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.5]],
    [0.62, 0.77, [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3]],
    [0.81, 0.95, [1.4, 1.2, 1.4, 6, 1.4, 1.2, 1.4]]
  ];
  const KEYS = [];
  ROWS.forEach(([v0, v1, w], row) => {
    const sum = w.reduce((a, b) => a + b, 0);
    let at = 0;
    w.forEach((n, i) => {
      KEYS.push({ row, i, u0: 0.035 + at / sum * 0.93 + 0.006, u1: 0.035 + (at + n) / sum * 0.93 - 0.006, v0, v1 });
      at += n;
    });
  });
  const TAPS = [[2, 4], [3, 7], [1, 9], [4, 3], [2, 8], [3, 2]];

  function body() {
    poly([P(0, 1), P(1, 1), [144, 127], [12, 127]], (x, y) => (y > 123 ? 0.75 : 0.35), 2.5);
    poly(quad(0, 0, 1, 1, 0), grad(20, 55, 0.04, 140, 118, 0.3), 2.5);
    seg(13, 119.5, 143, 119.5, 1.4, 0);
    seg(22, 57, 134, 57, 1.4, 0);
    rr(66, 122, 24, 3, 1, 1, 0);
  }

  function key(k, pressed) {
    const inset = 0.004;
    poly(quad(k.u0, k.v0, k.u1, k.v1, 0), pressed ? 1 : 0.55, 1.4);
    if (!pressed) {
      poly(quad(k.u0 + inset, k.v0, k.u1 - inset, k.v1, 2), 0, 0);
      const [x, y] = P((k.u0 + k.u1) / 2, (k.v0 + k.v1) / 2, 2.5);
      if (k.row === 4 && k.i === 3) seg(x - 10, y, x + 10, y, 1.4, 0.55);
      else if (k.row > 0) dot(x, y, 1), dot(x + 1, y, 1);
    } else {
      const [x, y] = P((k.u0 + k.u1) / 2, (k.v0 + k.v1) / 2);
      const hw = Math.max(1, (k.u1 - k.u0) * 130 / 2 - 2.5);
      rr(x - hw, y - 3, hw * 2 + 1, 7, 2, 0, 0);
      rr(x - hw + 2, y - 1, Math.max(1, hw * 2 - 3), 3, 1, 0.35, 0);
    }
  }

  function still() {
    body();
    for (const k of KEYS) key(k, false);
  }

  function scene(f) {
    put(cache("base", still));
    const slot = Math.floor(f / 8), t = f % 8;
    const [row, i] = TAPS[slot];
    if (t < 6) {
      const k = KEYS.find(q => q.row === row && q.i === i);
      poly(quad(k.u0, k.v0 - 0.015, k.u1, k.v1, 2), 0.3, 0);
      key(k, true);
      const [x, y] = P((k.u0 + k.u1) / 2, k.v0, 3);
      const r = 5 + t;
      rays(x, y, r, r + 4, [-2.55, -1.571, -0.59], 2.2);
    }
    // 無線の電波
    const step = Math.floor((f % 24) / 5);
    mote(78, 45, 3.2, 2);
    for (let a = 1; a <= 3; a++) {
      const arc = arcp(78, 46, a * 10, a * 9.4, -2.42, -0.72, 16);
      if (a <= step) tube(arc, 3.6, 0, 1.8);
      else tube(arc, 2, 1, 0);
    }
    const [lx, ly] = P(0.95, 0.025);
    ell(lx, ly + 1, 2.6, 1.6, (f % 16) < 10 ? 0 : 1, 1.2);
    twinkle(f, 20, 128, 34, 7);
    twinkle(f, 42, 28, 40, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_wireless_keyboard_mono;
},
function(){
const dev_drawing_tablet_mono = (() => {
  // ペンタブレット板　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const TL = [12, 62], TR = [114, 38], BR = [144, 109], BL = [42, 133];
  const Q = (u, v) => {
    const ax = TL[0] + (TR[0] - TL[0]) * u, ay = TL[1] + (TR[1] - TL[1]) * u;
    const bx = BL[0] + (BR[0] - BL[0]) * u, by = BL[1] + (BR[1] - BL[1]) * u;
    return [ax + (bx - ax) * v, ay + (by - ay) * v];
  };
  const quad = (u0, v0, u1, v1) => [Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)];

  function still() {
    const down = p => [p[0], p[1] + 9];
    poly([TL, BL, down(BL), down(TL)], (x, y) => ((y % 4) < 1 ? 0.3 : 0.75), 2.5);
    poly([BL, BR, down(BR), down(BL)], grad(40, 130, 0.45, 140, 110, 0.85), 2.5);
    poly([TL, TR, BR, BL], grad(12, 40, 0.68, 120, 130, 0.92), 2.5);
    tube([Q(0.02, 0.97), Q(0.02, 0.025), Q(0.97, 0.025)], 2, 0, 0);
    tube([Q(0.03, 0.985), Q(0.985, 0.985)], 1.4, 0, 0);
    // 作業エリア
    poly(quad(0.19, 0.09, 0.95, 0.9), 1, 0);
    const edge = [Q(0.19, 0.09), Q(0.95, 0.09), Q(0.95, 0.9), Q(0.19, 0.9), Q(0.19, 0.09)];
    for (let i = 0; i < 4; i++) {
      const a = edge[i], b = edge[i + 1], n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4);
      for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 2);
    }
    // 操作キー
    for (let i = 0; i < 4; i++) {
      const v = 0.13 + i * 0.16;
      poly(quad(0.055, v, 0.14, v + 0.11), i === 1 ? 0 : 0.3, 1.5);
    }
  }

  const tip = t => {
    const a = t / 48 * TAU;
    return Q(0.51 + 0.17 * Math.sin(a), 0.57 + 0.15 * Math.sin(a * 2));
  };

  function pen(tx, ty) {
    const dx = 0.515, dy = -0.857;
    const at = (a, b) => [tx + dx * a - dy * b, ty + dy * a + dx * b];
    const across = (x, y) => -(x - tx) * dy + (y - ty) * dx;
    poly([at(-2, -1), at(9, -7), at(20, -8.5), at(73, -8.5), at(78, -5), at(78, 5), at(73, 8.5), at(20, 8.5), at(9, 7), at(-2, 1)], 0, 1.8);
    poly([at(0, 0), at(8, -3.4), at(8, 3.4)], 0.5, 0);
    poly([at(8, -4), at(18, -6), at(18, 6), at(8, 4)], (x, y) => (across(x, y) < -1.5 ? 0.15 : 1), 1);
    poly([at(20, -6), at(42, -6), at(42, 6), at(20, 6)], (x, y) => (across(x, y) < -2.5 ? 0.25 : 0.72), 1.2);
    poly([at(42, -5.5), at(72, -5.5), at(75, -3), at(75, 3), at(72, 5.5), at(42, 5.5)], 1, 1);
    tube([at(44, -2.5), at(69, -2.5)], 1.8, 0, 0);
    tube([at(66, -5.5), at(66, 5.5)], 2.2, 0, 0);
    tube([at(24, -3), at(36, -3)], 3.4, 1, 0);
    tube([at(26, -3.6), at(33, -3.6)], 1.2, 0, 0);
  }

  function scene(f) {
    put(cache("base", still));
    let prev = tip(f);
    for (let k = 1; k <= 26; k++) {
      const p = tip((f - k + 48) % 48);
      if (k < 16 || (k & 1)) seg(prev[0], prev[1], p[0], p[1], k < 8 ? 3 : 2, 0);
      prev = p;
    }
    const [tx, ty] = tip(f);
    pen(tx, ty);
    // 動作ランプ
    const [lx, ly] = Q(0.095, 0.83);
    const lv = (1 - Math.cos(f / 24 * TAU)) / 2;
    ell(lx, ly, 5, 5, 1, 1);
    ell(lx, ly, 3, 3, lv > 0.3 ? 0 : 0.55, 0);
    if (lv > 0.6) {
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU;
        dot(lx + Math.cos(a) * 7, ly + Math.sin(a) * 7, 2);
        dot(lx + Math.cos(a) * 8, ly + Math.sin(a) * 8, 2);
      }
    }
    twinkle(f, 12, 30, 34, 7);
    twinkle(f, 34, 62, 22, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_drawing_tablet_mono;
},
function(){
const dev_smart_ring_mono = (() => {
  // スマートリング　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const CX = 78, TY = 70, H = 36, ORX = 59, ORY = 33, IRX = 44, IRY = 22, PY = 88;
  const el = (x, y, cy, rx, ry) => ((x - CX) / rx) ** 2 + ((y - cy) / ry) ** 2;

  function ring(a) {
    const c = Math.cos(a), s = Math.sin(a);
    const rot = ([x, y]) => [CX + (x - CX) * c - (y - PY) * s, PY + (x - CX) * s + (y - PY) * c];
    shape(12, 26, 144, 148, (x, y) => {
      const lx = CX + (x - CX) * c + (y - PY) * s, ly = PY - (x - CX) * s + (y - PY) * c;
      const u = (lx - CX) / ORX;
      const top = el(lx, ly, TY, ORX, ORY) <= 1;
      if (!(top || el(lx, ly, TY + H, ORX, ORY) <= 1 || (Math.abs(u) <= 1 && ly >= TY && ly <= TY + H))) return null;
      const hole = el(lx, ly, TY, IRX, IRY);
      if (hole <= 1) {
        if (el(lx, ly, TY + H, IRX, IRY) <= 1) return null;
        // 内側の壁
        const w = Math.abs((lx - CX) / IRX);
        return clamp(0.6 + w * 0.45 - (ly - TY) / 140);
      }
      if (top) {
        // 上の縁
        const k = -0.55 * u - 0.5 * (ly - TY) / ORY;
        return k > 0.22 ? 0 : k > -0.15 ? 0.25 : 0.55;
      }
      // 外周のつや
      const low = ly - (TY + ORY * Math.sqrt(Math.max(0, 1 - u * u)));
      if (u > -0.7 && u < -0.5) return low > H - 8 ? 0.4 : 0;
      if (u > -0.44 && u < -0.39) return 0.35;
      if (u > 0.66 && u < 0.73) return 0.3;
      if (low > H - 5 && low < H - 2) return 0.3;
      return Math.abs(u) > 0.88 ? 0.7 : 0.93;
    }, 2.5);
    tube(arcp(CX, TY, IRX + 1, IRY + 1, 0, TAU, 64).map(rot), 2.2, 1, 0);
    tube(arcp(CX, TY, ORX - 1, ORY - 1, -0.05, Math.PI + 0.05, 40).map(rot), 2.2, 1, 0);
    tube(arcp(CX, TY, ORX - 3.5, ORY - 3.5, 0.35, Math.PI - 0.5, 32).map(rot), 1.2, 0, 0);
    tube(arcp(CX, TY + H, IRX, IRY, -2.45, -0.7, 32).map(rot), 2, 1, 0);
  }

  function sensor(x, y, r, beat) {
    ell(x, y, r + 2, r + 1, 1, 1.2, 0);
    ell(x, y, r - 1, r - 2, beat > 0.25 ? 0 : 0.45, 0);
    if (beat <= 0.25) dot(x - 2, y - 1, 2), dot(x - 1, y - 2, 2);
    if (beat > 0.55) {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU;
        dot(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 4), 2);
      }
    }
  }

  function scene(f) {
    const step = Math.round(Math.sin(f / 48 * TAU) * 4);
    const a = step * 0.028;
    put(cache("r" + step, () => ring(a)));
    const c = Math.cos(a), s = Math.sin(a);
    const rot = (x, y) => [CX + (x - CX) * c - (y - PY) * s, PY + (x - CX) * s + (y - PY) * c];
    const t = f % 24;
    const beat = t < 5 ? 1 - t / 8 : t >= 7 && t < 12 ? 0.9 - (t - 7) / 8 : 0;
    for (const [x, y, r] of [[54, 64, 6], [78, 61, 8], [102, 64, 6]]) {
      const [X, Y] = rot(x, y);
      sensor(X, Y, r, beat);
    }
    // 脈拍の波形
    const wave = [[36, 24], [56, 24], [62, 18], [67, 24], [72, 24], [77, 12], [84, 33], [90, 19], [95, 24], [102, 24], [108, 20], [113, 24], [122, 24]];
    tube(wave, 3, 0, 1.5);
    const head = 36 + (f % 24) / 23 * 86;
    for (let i = 1; i < wave.length; i++) {
      const [x0, y0] = wave[i - 1], [x1, y1] = wave[i];
      if (head >= x0 && head <= x1) mote(head, y0 + (y1 - y0) * (head - x0) / (x1 - x0), 3, 2);
    }
    if (f >= 26 && f < 36) {
      const g0 = -2.8 + (f - 26) * 0.14;
      const [X, Y] = rot(CX + Math.cos(g0) * 51, TY + Math.sin(g0) * 27.5);
      spark(X, Y, f < 31 ? f - 24 : 38 - f);
    }
    twinkle(f, 2, 132, 126, 8);
    twinkle(f, 16, 24, 128, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_smart_ring_mono;
},
function(){
const dev_car_camera_mono = (() => {
  // 車載カメラ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const LX = 92, LY = 93;

  function still() {
    // 吸盤マウント
    ell(78, 24, 14, 7, 0.75, 2);
    ell(78, 17, 27, 8, (x, y) => (x < 66 && y < 17 ? 0.25 : 0.82), 2.5);
    seg(58, 14, 76, 11, 2, 0);
    rr(70, 27, 17, 20, 3, cyl(70, 87, 0.15, 0.9), 2);
    ell(78, 40, 11, 8, sph(78, 40, 11, 8, 0, 0.95), 2);
    // 本体
    poly([[16, 56], [30, 44], [142, 44], [128, 56]], grad(20, 56, 0.2, 140, 44, 0.5), 2.5);
    poly([[128, 56], [142, 44], [142, 120], [128, 134]], (x, y) => ((y % 5) < 2 ? 0.75 : 0.95), 2.5);
    rr(14, 52, 116, 84, 10, grad(20, 56, 0.66, 120, 134, 0.97), 2.5);
    tube([[18, 126], [18, 62], [20, 58], [24, 56], [120, 56]], 2, 0, 0);
    tube([[24, 132], [118, 132]], 1.4, 0.3, 0);
    rr(38, 46, 20, 6, 2, 0.1, 1.5);
    rr(102, 46, 14, 6, 2, 0.85, 1.5);
    // スピーカー
    for (let i = 0; i < 4; i++) seg(26, 110 + i * 6, 46, 110 + i * 6, 2.4, i % 2 ? 0.25 : 0);
    // 状態表示
    rr(23, 84, 32, 17, 3, 0, 1);
    rr(25, 86, 28, 13, 2, 1, 0);
    rr(28, 89, 11, 7, 1, 0, 0);
    rr(30, 91, 6, 3, 0, 1, 0);
    dot(39, 91, 2); dot(39, 92, 2); dot(39, 93, 2);
    for (let i = 0; i < 3; i++) seg(43 + i * 4, 95, 43 + i * 4, 93 - i * 2, 2, 0);
    // レンズ
    ell(LX, LY, 35, 35, sph(LX, LY, 35, 35, 0, 0.75), 2.5);
    ell(LX, LY, 29, 29, 1, 0);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      seg(LX + Math.cos(a) * 31, LY + Math.sin(a) * 31, LX + Math.cos(a) * 33.5, LY + Math.sin(a) * 33.5, 1.2, 1);
    }
    tube(arcp(LX, LY, 25, 25, 0, TAU, 48), 2, 0.5, 0);
    ell(LX, LY, 21, 21, grad(LX - 14, LY - 14, 1, LX + 14, LY + 16, 0.55), 0);
    tube(arcp(LX, LY, 21, 21, 0, TAU, 48), 1.6, 0, 0);
    ell(LX + 1, LY + 1, 10, 10, 1, 0);
    tube(arcp(LX + 1, LY + 1, 10, 10, 0.1, 1.5, 12), 2, 0.3, 0);
  }

  function scene(f) {
    put(cache("base", still));
    const sway = Math.sin(f / 48 * TAU) * 0.45;
    tube(arcp(LX, LY, 16, 16, -2.9 + sway, -1.75 + sway, 16), 4.4, 0, 0);
    ell(LX + 8 + sway * 4, LY + 9 - sway * 3, 2.4, 2.4, 0, 0);
    mote(LX - 7 + Math.round(sway * 3), LY - 7 - Math.round(sway * 2), 2, 1);
    // 録画ランプ
    const on = (f % 24) < 13;
    ell(34, 70, 9, 9, 0, 1.5);
    ell(34, 70, 7, 7, 1, 0);
    if (on) {
      ell(34, 70, 5, 5, 0, 0);
      ell(34, 70, 2, 2, 0.35, 0);
      const len = (f % 24) < 2 ? 14 : 16;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + Math.PI / 8;
        seg(34 + Math.cos(a) * 12, 70 + Math.sin(a) * 12, 34 + Math.cos(a) * len, 70 + Math.sin(a) * len, 2, 0);
      }
    } else {
      ell(34, 70, 5, 5, 0.55, 0);
      dot(32, 68, 2); dot(33, 67, 2); dot(33, 68, 2);
    }
    if (f >= 14 && f < 24) spark(LX + 20, LY - 22, [3, 5, 7, 9, 10, 9, 7, 6, 4, 3][f - 14]);
    twinkle(f, 34, 126, 30, 7);
    twinkle(f, 2, 22, 34, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_car_camera_mono;
},
function(){
const dev_vr_headset_white_mono = (() => {
  // 白いVRゴーグル　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const VY = 85;

  function still() {
    // ヘッドバンド
    tube(arcp(78, 76, 53, 56, Math.PI - 0.02, TAU + 0.02, 40), 15, (x, y, nx, ny) => (nx * 0.5 + ny * 0.85 > 0.35 ? 0.55 : ny < -0.55 ? 0 : 0.14), 2.5);
    tube(arcp(78, 76, 53, 56, Math.PI + 0.3, TAU - 0.3, 40), 1.4, 1, 0);
    rr(58, 11, 40, 20, 8, grad(60, 12, 0, 96, 30, 0.5), 2.5);
    for (let i = 0; i < 5; i++) seg(66 + i * 6, 16, 66 + i * 6, 26, 2, 0.7);
    // 側面の接続部
    for (const x of [22, 134]) {
      ell(x, 87, 11, 19, sph(x, 87, 11, 19, 0, 0.8), 2.5);
      ell(x, 87, 6, 11, 0.55, 1.2);
      ell(x, 87, 3, 5, 0, 1);
    }
    // 本体シェル
    shape(24, 50, 132, 126, (x, y) => {
      const u = Math.abs(x - 78) / 54, v = Math.abs(y - 87) / 38;
      if (u ** 3.4 + v ** 3.4 > 1) return null;
      if (((x - 78) / 15) ** 2 + ((y - 128) / 17) ** 2 < 1) return null;
      return clamp((y - 96) / 42 + (x - 92) / 90, 0, 0.72);
    }, 2.5);
    tube(arcp(78, 128, 18, 20, Math.PI + 0.5, TAU - 0.5, 20), 1.6, 0.6, 0);
    tube([[34, 56], [48, 52.5], [108, 52.5], [122, 56]], 1.4, 0.35, 0);
    // バイザー
    shape(28, 60, 128, 111, (x, y) => (((x - 78) / 49) ** 4 + ((y - VY) / 24) ** 4 <= 1 ? 0.35 : null), 2);
    shape(31, 63, 125, 108, (x, y) => (((x - 78) / 45) ** 4 + ((y - VY) / 20.5) ** 4 <= 1 ? 1 : null), 1);
    seg(41, 80, 55, 67, 4.4, 0);
    seg(49, 82, 63, 68, 1.6, 0);
    seg(105, 103, 115, 93, 2, 0.45);
    for (let i = 0; i < 3; i++) rr(38 + i * 7, 115 - i, 4, 3, 1, 1, 0);
  }

  function scene(f) {
    put(cache("base", still));
    const pos = 78 + 31 * Math.sin(f / 48 * TAU);
    const dir = Math.cos(f / 48 * TAU) >= 0 ? 1 : -1;
    for (let x = 36; x <= 120; x += 4) dot(x, VY + 4, 2);
    for (let x = 35; x <= 121; x++) {
      const d = x - pos, tail = -d * dir;
      if (Math.abs(d) < 13) {
        dot(x, VY + 3, 2); dot(x, VY + 4, 2); dot(x, VY + 5, 2);
        if ((x + VY) % 2 === 0) dot(x, VY + 1, 2), dot(x, VY + 7, 2);
        if (Math.abs(d) < 5) dot(x, VY + 2, 2), dot(x, VY + 6, 2);
      } else if (tail > 0 && tail < 30) {
        dot(x, VY + 4, 2);
        if (tail < 21 && x % 2 === 0) dot(x, VY + 3, 2), dot(x, VY + 5, 2);
      }
    }
    spark(Math.round(pos), VY + 4, 7);
    const on = (f % 24) < 16;
    ell(115, 114, 3, 3, on ? 1 : 0.4, 1);
    if (on) dot(114, 113, 2);
    twinkle(f, 6, 132, 28, 9);
    twinkle(f, 22, 22, 40, 8);
    twinkle(f, 38, 126, 130, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_vr_headset_white_mono;
},
function(){
const dev_cord_reel_mono = (() => {
  // 黄色い延長コード巻　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const CX = 73, CY = 76;

  function stand() {
    // 持ち手
    tube(arcp(77, 34, 23, 21, Math.PI, TAU, 24), 7, (x, y, nx, ny) => (ny + nx * 0.4 > 0.2 ? 0.8 : 0.45), 2);
    // 脚
    tube([[42, 139], [64, 92]], 7, cyl(42, 66, 0.1, 0.85), 2);
    tube([[112, 139], [90, 92]], 7, 0.75, 2);
    tube([[24, 139], [120, 139]], 8, (x, y, nx, ny) => (ny < -0.2 ? 0 : ny < 0.4 ? 0.35 : 0.85), 2);
    // 奥の円盤
    ell(90, 66, 48, 48, sph(90, 66, 48, 48, 0.18, 0.7), 2.5);
    // 巻かれた黒コード
    ell(85, 70, 46, 46, 1, 1.5);
    for (const [ox, r] of [[82.5, 44], [86, 44], [79, 44]]) {
      tube(arcp(ox, 71.5, r, r, -2.0, 0.75, 32), 1.3, 0, 0);
    }
  }

  function reel(a) {
    const pt = (ang, r) => [CX + Math.cos(ang + a) * r, CY + Math.sin(ang + a) * r];
    ell(CX, CY, 48, 48, sph(CX, CY, 48, 48, 0.04, 0.55), 2.5);
    tube(arcp(CX, CY, 44, 44, 0, TAU, 56), 1.4, 0.7, 0);
    // 抜き穴（中にコードが見える）
    for (let k = 0; k < 3; k++) {
      const mid = -Math.PI / 6 + k * TAU / 3;
      const pts = [];
      for (let i = 0; i <= 10; i++) pts.push(pt(mid - 0.68 + i * 0.136, 40));
      for (let i = 10; i >= 0; i--) pts.push(pt(mid - 0.52 + i * 0.104, 30));
      poly(pts, 1, 1.5);
      tube(arcp(CX, CY, 37.5, 37.5, mid + a - 0.55, mid + a + 0.55, 12), 1.3, 0, 0);
      tube(arcp(CX, CY, 33, 33, mid + a - 0.45, mid + a + 0.45, 12), 1.3, 0.4, 0);
    }
    // 中央のコンセント
    ell(CX, CY, 27, 27, sph(CX, CY, 27, 27, 0, 0.4), 2.5);
    for (let k = 0; k < 3; k++) {
      const [x, y] = pt(-Math.PI / 2 + k * TAU / 3, 15);
      ell(x, y, 9.5, 9.5, 0, 2);
      tube(arcp(x, y, 7.5, 7.5, -0.2, 2.2, 10), 1.4, 0.55, 0);
      const c = Math.cos(a), s = Math.sin(a);
      for (const d of [-3.4, 3.4]) {
        seg(x + d * c + 2.6 * s, y + d * s - 2.6 * c, x + d * c - 1.4 * s, y + d * s + 1.4 * c, 2.6, 1);
      }
      ell(x - 4.6 * s, y + 4.6 * c, 1.4, 1.4, 1, 0);
    }
    // 巻き取りノブ
    const [kx, ky] = pt(-2.62, 36);
    ell(kx, ky, 7, 7, sph(kx, ky, 7, 7, 0.3, 1), 2);
    ell(kx - 2, ky - 2, 1.6, 1.6, 0, 0);
  }

  function tail() {
    tube(bez([108, 104], [144, 94], [150, 126], [128, 126]), 6, (x, y, nx, ny) => (nx * -0.4 + ny * -0.9 > 0.55 ? 0.1 : 1), 2);
    rr(108, 118, 21, 17, 5, (x, y) => (y < 122 ? 0.2 : 0.92), 2.5);
    for (const y of [122, 129]) rr(98, y, 10, 3, 1, 0, 1.4);
    for (let i = 0; i < 3; i++) seg(117 + i * 4, 123, 117 + i * 4, 131, 1.4, 0);
  }

  function scene(f) {
    put(cache("stand", stand));
    const step = Math.round(Math.sin(f / 48 * TAU) * 3);
    put(cache("r" + step, () => reel(step * 0.04)));
    put(cache("tail", tail));
    // 通電ランプ
    const on = (f % 24) >= 4 && (f % 24) < 18;
    ell(CX, CY, 4.5, 4.5, on ? 0 : 0.7, 2);
    if (on) {
      const r = (f % 24) < 7 ? 9 : 10;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU;
        seg(CX + Math.cos(a) * 7.5, CY + Math.sin(a) * 7.5, CX + Math.cos(a) * r, CY + Math.sin(a) * r, 1.4, 1);
      }
      dot(CX - 1, CY - 1, 2);
    }
    twinkle(f, 8, 40, 46, 8);
    twinkle(f, 30, 134, 42, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_cord_reel_mono;
},
function(){
const street_telephone_pole_mono = (() => {
  // 電柱と電線　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;

  function insulator(x, y) {
    rr(x - 2, y - 3, 5, 7, 1, 0.8, 1.2);
    ell(x, y - 4, 4.6, 2.4, sph(x, y - 4, 5, 3, 0, 0.5), 1.4);
    ell(x, y - 8, 3.2, 2.2, 0, 1.4);
    dot(x + 1, y - 7, 1);
  }

  function still() {
    // 足元
    rr(54, 135, 50, 8, 3, (x, y) => (y < 138 ? 0.15 : 0.65), 2);
    // 柱
    poly([[71, 18], [85, 18], [89, 137], [67, 137]], (x, y) => {
      const d = cyl(68, 88, 0.04, 0.75)(x);
      return hash(x, y) > 0.93 ? 0.9 : d;
    }, 2.5);
    ell(78, 17, 8, 3.5, 0.25, 2);
    // 足場ボルト
    for (const [x, y] of [[66, 78], [90, 92], [65, 106]]) rr(x - 2, y, 7, 4, 1, 0.8, 1.5);
    // 黄黒の保護カバー
    poly([[68, 108], [88, 108], [89, 132], [67, 132]], (x, y) => (((x + y) % 12) < 6 ? 1 : x > 82 ? 0.25 : 0), 2);
    seg(70, 110, 70, 130, 1.6, 0);
    // 腕金
    tube([[58, 36], [75, 48]], 3, 0.8, 1.5);
    tube([[98, 36], [81, 48]], 3, 0.8, 1.5);
    rr(36, 29, 85, 8, 2, (x, y) => (y < 32 ? 0.1 : 0.75), 2);
    rr(46, 55, 66, 7, 2, (x, y) => (y < 58 ? 0.1 : 0.75), 2);
    for (const x of [42, 58, 99, 115]) insulator(x, 29);
    for (const x of [52, 106]) insulator(x, 55);
    for (const x of [72, 84]) ell(x, 33, 1.6, 1.6, 0, 0), ell(x, 58, 1.4, 1.4, 0, 0);
    // 変圧器
    rr(84, 78, 14, 8, 1, 0.85, 1.5);
    rr(84, 98, 14, 8, 1, 0.85, 1.5);
    rr(92, 70, 33, 43, 6, (x, y) => {
      const fin = ((x - 92) % 7);
      if (y > 76 && y < 108 && fin >= 5) return 1;
      if (y > 76 && y < 108 && fin < 1) return 0.2;
      return cyl(92, 124, 0.35, 0.95)(x);
    }, 2.5);
    ell(108, 71, 17, 5, grad(94, 68, 0.05, 122, 74, 0.65), 2);
    for (const x of [101, 115]) {
      rr(x - 2, 62, 5, 9, 1, 0.1, 1.5);
      ell(x, 64, 4, 1.6, 0, 1);
      ell(x, 61, 2, 2, 0.7, 1);
    }
    tube(bez([101, 60], [98, 46], [92, 44], [99, 37]), 1.8, 1, 0);
    tube(bez([115, 60], [122, 48], [118, 40], [115, 37]), 1.8, 1, 0);
    // 電線
    tube([[11, 31], [18, 28], [28, 23], [42, 20], [58, 21], [99, 21], [115, 20], [129, 23], [139, 28], [145, 31]], 2.2, 1, 0);
    tube([[11, 62], [20, 58], [34, 50], [52, 46], [106, 46], [122, 50], [136, 58], [145, 62]], 2.2, 1, 0);
  }

  // 雀（足元が x,y、dir は顔の向き）
  function sparrow(x, y, dir, bob, look) {
    const X = v => x + v * dir;
    const b = y - bob;
    seg(X(-2), b - 2, x - 2 * dir, y + 1, 1.6, 1);
    seg(X(3), b - 2, x + 3 * dir, y + 1, 1.6, 1);
    poly([[X(-5), b - 9], [X(-15), b - 12 - bob], [X(-13), b - 7 - bob], [X(-5), b - 4]], 0.85, 1.6);
    ell(X(0), b - 8, 8, 6.5, (px, py) => (py > b - 7 ? 0.08 : 0.72), 1.8);
    ell(X(-2), b - 9, 5, 3, 0.95, 0, -0.25 * dir);
    seg(X(-5), b - 9, X(1), b - 8, 1.2, 0);
    ell(X(6 + look), b - 13, 5.2, 4.8, (px, py) => (py > b - 12 ? 0.05 : 0.8), 1.6);
    poly([[X(10 + look), b - 15], [X(15 + look), b - 12], [X(10 + look), b - 11]], 0.6, 1.2);
    ell(X(7 + look), b - 14, 1.5, 1.5, 0, 0);
    dot(X(7 + look), b - 14, 1);
  }

  function scene(f) {
    put(cache("base", still));
    const t = f % 24;
    sparrow(29, 26, 1, t >= 4 && t < 8 ? 2 : 0, f >= 24 && f < 34 ? -2 : 0);
    sparrow(127, 53, -1, t >= 16 && t < 20 ? 2 : 0, f >= 6 && f < 16 ? -2 : 0);
    // 変圧器の反射
    const gy = 74 + (f % 24) * 1.5;
    if (f % 48 < 24) seg(97, gy, 97, gy + 6, 2.4, 0);
    twinkle(f, 0, 58, 15, 7);
    twinkle(f, 14, 115, 14, 7);
    twinkle(f, 28, 42, 15, 6);
    twinkle(f, 36, 120, 76, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_telephone_pole_mono;
},
function(){
const street_rail_crossing_mono = (() => {
  // 踏切の警報機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ d（0=白, 1=黒）を 4x4 網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // fn が濃さを返した画素を塗る。line>0 は外側の黒輪郭、line<0 は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, line = 2) {
    const clip = line < 0;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const d = fn(x, y);
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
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
  const tn = t => (typeof t === "function" ? t : () => t);
  function ell(cx, cy, rx, ry, tone, line, rot = 0) {
    const t = tn(tone), c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    shape(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const a = x - cx, b = y - cy;
      const u = (a * c + b * s) / (rx + 0.3), v = (b * c - a * s) / (ry + 0.3);
      return u * u + v * v <= 1 ? t(x, y) : null;
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    const t = tn(tone);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => (inside(p, x, y) ? t(x, y) : null), line);
  }
  // 角丸長方形
  function rr(x0, y0, w, h, r, tone, line) {
    const t = tn(tone), x1 = x0 + w - 1, y1 = y0 + h - 1;
    shape(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return null;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6 ? t(x, y) : null;
    }, line);
  }
  // 太い折れ線（端は丸い）。tone には断面方向 nx, ny（-1..1）も渡る
  function tube(p, w, tone, line) {
    const t = tn(tone), h = w / 2, segs = [];
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let i = 1; i < p.length; i++) {
      const [px, py] = p[i - 1], ax = p[i][0] - px, ay = p[i][1] - py;
      segs.push([px, py, ax, ay, ax * ax + ay * ay || 1,
        Math.min(px, p[i][0]) - h, Math.max(px, p[i][0]) + h, Math.min(py, p[i][1]) - h, Math.max(py, p[i][1]) + h]);
    }
    shape(a - h, b - h, c + h, d + h, (x, y) => {
      let best = h * h + 0.2, ex = 0, ey = 0, hit = false;
      for (const s of segs) {
        if (x < s[5] || x > s[6] || y < s[7] || y > s[8]) continue;
        const k = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / s[4]);
        const u = x - s[0] - k * s[2], v = y - s[1] - k * s[3];
        const q = u * u + v * v;
        if (q <= best) { best = q; ex = u; ey = v; hit = true; }
      }
      return hit ? t(x, y, ex / h, ey / h) : null;
    }, line);
  }
  const seg = (x0, y0, x1, y1, w, tone, line = 0) => tube([[x0, y0], [x1, y1]], w, tone, line);
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  function arcp(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影（lo=明部の濃さ, hi=暗部の濃さ）
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return hi - (hi - lo) * l;
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
  };
  const grad = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L);
  };

  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  const cache = (key, fn) => store[key] || (store[key] = layer(fn));
  function put(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) g[i] = L.c[k];
      else dot((i % S) + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = r > 4 ? 1 : 0;
    const each = fn => {
      for (let i = -r; i <= r; i++) { fn(x + i, y); fn(x, y + i); }
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) fn(x + a, y + b);
    };
    each((X, Y) => { for (const o of disc(1.5)) dot(X + o[0], Y + o[1], 1); });
    each((X, Y) => dot(X, Y, 2));
  }
  function twinkle(f, at, x, y, R = 6, loop = 48) {
    const t = (f - at + loop) % loop;
    if (t < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]);
  }
  // 黒ふち付きの白い粒
  function mote(x, y, r, rim = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + rim)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // 発光の放射線
  function rays(cx, cy, r0, r1, angles, w = 3) {
    for (const a of angles) {
      const c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, w, 0, 1.5);
    }
  }

  const LOOP = 48;
  const LAMPS = [34, 82];

  function board(x0, y0, x1, y1) {
    const len = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / len, dy = (y1 - y0) / len;
    const at = (a, b) => [x0 + dx * a - dy * b, y0 + dy * a + dx * b];
    poly([at(0, -6.5), at(len, -6.5), at(len, 6.5), at(0, 6.5)], (x, y) => {
      const a = (x - x0) * dx + (y - y0) * dy, b = -(x - x0) * dy + (y - y0) * dx;
      return (((a + b) % 16) + 16) % 16 < 7 ? 1 : b > 3 ? 0.2 : 0;
    }, 2.5);
  }

  function still() {
    // 土台と支柱
    rr(34, 136, 46, 9, 3, (x, y) => (y < 139 ? 0.25 : 0.85), 2);
    rr(51, 26, 13, 111, 3, (x, y) => (((x * 0.6 + y) % 18) < 9 ? (x > 59 ? 0.95 : 0.85) : (x > 59 ? 0.3 : 0)), 2.5);
    // 遮断棒の重り
    rr(29, 104, 24, 15, 3, grad(30, 104, 0.45, 52, 118, 0.95), 2.5);
    seg(33, 108, 40, 108, 2, 0);
    // X字標識
    board(24, 13, 91, 47);
    board(91, 13, 24, 47);
    ell(57.5, 30, 5, 5, sph(57.5, 30, 5, 5, 0, 0.8), 2);
    dot(57, 30, 1); dot(58, 30, 1);
    // 警報灯の腕
    rr(36, 68, 44, 7, 2, (x, y) => (y < 71 ? 0.2 : 0.9), 2);
    // 警報機の箱
    rr(43, 93, 30, 36, 5, grad(44, 94, 0.3, 72, 128, 0.92), 2.5);
    tube([[46, 122], [46, 97], [48, 96], [68, 96]], 1.6, 0, 0);
    for (let i = 0; i < 3; i++) seg(51, 115 + i * 4, 65, 115 + i * 4, 1.8, 1);
  }

  function arm() {
    rr(62, 106, 84, 11, 3, (x, y) => {
      const s = ((x - y * 0.8) % 18 + 18) % 18 < 9;
      return s ? (y > 113 ? 1 : 0.9) : (y > 113 ? 0.3 : 0);
    }, 2.5);
    rr(141, 108, 4, 7, 1, 0, 1);
    ell(58, 111, 9, 9, sph(58, 111, 9, 9, 0, 0.85), 2.5);
    ell(58, 111, 3, 3, 1, 0);
    dot(57, 110, 2);
  }

  function lamp(x, lit) {
    const y = 72;
    ell(x, y, 16, 16, sph(x, y, 16, 16, 0.6, 1), 2.5);
    tube(arcp(x, y, 14.5, 14.5, 3.5, 5.0, 14), 1.4, 0, 0);
    if (lit) {
      ell(x, y, 11.5, 11.5, (X, Y) => {
        const r = Math.hypot(X - x, Y - y);
        return r < 4.5 ? 0 : r < 6.5 ? 0.45 : r < 9.5 ? 0.08 : 0.4;
      }, 1);
    } else {
      ell(x, y, 11.5, 11.5, sph(x, y, 12, 12, 0.6, 0.98), 1);
      tube(arcp(x, y, 8, 8, 3.5, 4.4, 8), 1.8, 0, 0);
    }
    // ひさし
    tube(arcp(x, y + 1, 16, 16, Math.PI + 0.45, TAU - 0.45, 20), 5, (X, Y, nx, ny) => (ny < -0.3 ? 0.35 : 1), 2);
  }

  function scene(f) {
    put(cache("base", still));
    const side = Math.floor(f / 12) % 2;
    LAMPS.forEach((x, i) => {
      lamp(x, i === side);
      if (i === side) {
        const r = (f % 6) < 3 ? 21 : 23;
        const list = i === 0 ? [2.75, 3.14, 3.53, 2.36] : [-0.39, 0, 0.39, 0.78];
        rays(x, 72, 19.5, r + 2, list, 2.6);
      }
    });
    put(cache("arm", arm));
    twinkle(f, 5, 122, 36, 8);
    twinkle(f, 22, 112, 88, 6);
    twinkle(f, 38, 128, 130, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_rail_crossing_mono;
}
]);
