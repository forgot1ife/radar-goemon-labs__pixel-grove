window.pixelBatch("8791-mono",[
function(){
const terr_river_step_pool_cascade_mono = (() => {
  // 階段状の丸岩を清流が跳ねる渓流の段滝床　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  function rock(x, y, rx, ry, moss) {
    part(() => ell(x, y, rx, ry, orb(x, y, rx, ry, 0.02, 0.88)), 2);
    arc(x, y, rx * 0.55, ry * 0.5, 0.3, 1.5, K);
    if (moss) part(() => {
      for (let i = -3; i <= 3; i++) ell(x + i * rx * 0.24, y - ry * 0.72 + Math.abs(i) * ry * 0.09, rx * 0.17, ry * 0.24 + (i & 1), (a, b) => (bay(a, b) < 0.62 ? K : W));
    }, 1);
  }
  function pool(x, y, rx, ry, f) {
    part(() => ell(x, y, rx, ry, D(0.56)), 2);
    arc(x, y, rx - 3, ry - 3, 0.3, 2.84, W);
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const u = x + k * rx * 0.55 + mod(f + j * 8, 24) / 3 - 4, v = y + j * ry * 0.45;
      line(u - 5, v, u + 5, v, j ? W : K, 2);
    }
  }
  function fall(x0, x1, y0, y1, f) {
    part(() => poly([[x0, y0], [x1, y0], [x1 + 3, y1], [x0 - 3, y1]], (x, y) => {
      const s = mod(y - f * 2 + ((x * 7) % 12), 12);
      if (mod(x - x0, 5) === 0) return s < 7 ? K : W;
      return s < 2 ? K : W;
    }), 2);
    line(x0, y0 + 1, x1, y0 + 1, W, 3);
  }
  function splash(x, y, w, f, o) {
    part(() => {
      for (let i = 0; i < 5; i++) ell(x - w + i * w / 2, y + Math.sin(f * Math.PI / 6 + i * 2 + o) * 2, 6, 4.5, W);
    }, 2);
    for (let i = 0; i < 5; i++) {
      const t = mod(f + i * 5 + o * 3, 16) / 16;
      const u = x + (i - 2) * (w * 0.42 + t * 6), v = y - Math.sin(t * Math.PI) * (13 + (i % 2) * 5);
      part(() => ell(u, v, t < 0.6 ? 2 : 1, t < 0.6 ? 2 : 1, W), 1);
    }
    arc(x - 4, y + 1, 4, 3, 3.4, 6, D(0.5));
  }
  function art(f, ph) {
    rock(30, 37, 15, 17, true); rock(92, 31, 19, 16, true); rock(62, 23, 17, 10, false);
    pool(60, 40, 31, 11, f);
    rock(26, 72, 14, 19, false); rock(119, 62, 17, 18, true);
    fall(46, 70, 44, 72, f);
    pool(78, 80, 39, 13, f + 8);
    splash(59, 75, 15, f, 0);
    rock(28, 108, 17, 20, true); rock(45, 92, 13, 11, false); rock(130, 100, 13, 21, false);
    fall(80, 108, 85, 114, f);
    pool(84, 124, 52, 17, f + 16);
    splash(96, 116, 19, f, 2);
    rock(40, 131, 19, 11, true); rock(132, 128, 11, 12, true);
    for (let i = 0; i < 4; i++) {
      const t = mod(f + i * 12, 48) / 48;
      const x = 80 + i * 12 + t * 10, y = 128 + (i % 2) * 6;
      arc(x, y, 3, 2.5, 0, Math.PI * 2, K);
      px(x - 1, y - 1, W);
    }
    twinkle(f, 6, 56, 38, 6);
    twinkle(f, 22, 112, 80, 7);
    twinkle(f, 38, 66, 128, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_river_step_pool_cascade_mono;
},
function(){
const bg_spice_bazaar_lanterns_mono = (() => {
  // 色鮮やかな香辛料山と真鍮灯が並ぶ市場景　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  // れんが積み
  const brick = memo((x, y) => {
    const row = Math.floor(y / 9);
    if (mod(y, 9) === 0 || mod(x + row * 8, 17) === 0) return K;
    return bay(x, y) < 0.16 + (x > 100 ? 0.3 : 0) ? K : W;
  });
  const night = memo((x, y) => (bay(x, y) < 0.9 - 0.2 * clamp((y - 60) / 80) ? K : W));
  function lantern(x, y, sway, f, o) {
    const cx = x + sway;
    // 灯りの輪
    const R = 21 + Math.round(2 * Math.sin(f * Math.PI / 8 + o));
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const d = Math.hypot(i, j) / R;
      if (d < 1 && bay(cx + i, y + j) < (1 - d) * 0.8) {
        const k = Math.round(y + j) * S + Math.round(cx + i);
        if (cur[k] === K) cur[k] = W;
      }
    }
    for (let v = 22; v < y - 17; v += 4) rect(x + sway * (v - 22) / (y - 22) - 1, v, 2, 3, W);
    part(() => {
      poly([[cx - 4, y - 19], [cx + 4, y - 19], [cx + 12, y - 9], [cx - 12, y - 9]], D(0.45));
      poly([[cx - 11, y - 9], [cx + 11, y - 9], [cx + 8, y + 13], [cx - 8, y + 13]], W);
      poly([[cx - 10, y + 13], [cx + 10, y + 13], [cx + 4, y + 19], [cx - 4, y + 19]], D(0.45));
      ell(cx, y + 22, 2, 2, W);
    }, 2);
    // 透かし彫り
    for (const i of [-6, 0, 6]) line(cx + i, y - 8, cx + i * 0.75, y + 12, K);
    for (const i of [-3, 3]) for (const j of [-4, 3, 9]) { px(cx + i, y + j, K); px(cx + i, y + j + 1, K); }
    line(cx - 11, y - 8, cx + 11, y - 8, K, 2); line(cx - 9, y + 12, cx + 9, y + 12, K, 2);
    ell(cx, y + 2, 2.5, 4 + Math.sin(f * Math.PI / 6 + o), W);
  }
  function mound(x, tone, apex) {
    const h = 116 - apex;
    const side = [[x - 18, 116], [x - 13, 116 - h * 0.3], [x - 5, apex + 5], [x, apex], [x + 5, apex + 5], [x + 13, 116 - h * 0.3], [x + 18, 116]];
    // 白い光のふちを回してから黒い輪郭で締める
    part(() => poly(side, W), 4, W);
    part(() => poly(side, tone), 2);
    poly([[x, apex + 2], [x + 4, apex + 7], [x + 12, 116 - h * 0.3], [x + 16, 115], [x + 6, 115]], (a, b) => (tone(a, b) === K || bay(a, b) < 0.3 ? K : W));
    line(x - 2, apex + 5, x - 11, 110, W, 2);
    line(x, apex + 3, x + 5, 114, K);
    // 鉢
    part(() => {
      poly([[x - 19, 116], [x + 19, 116], [x + 12, 133], [x - 12, 133]], cyl(x - 19, x + 19, 0.08, 0.75));
      rect(x - 8, 133, 16, 4, D(0.6));
    }, 2);
    part(() => rect(x - 20, 115, 41, 3, W), 1);
    for (let i = -12; i <= 12; i += 6) { px(x + i, 124, K); px(x + i + 1, 123, K); px(x + i + 2, 124, K); }
  }
  function scenery() {
    // アーチの門
    part(() => {
      const p = bez([12, 72], [12, 30], [40, 10], [78, 10]).concat(bez([78, 10], [116, 10], [144, 30], [144, 72]));
      poly(p.concat([[144, 142], [12, 142]]), brick);
    }, 3);
    part(() => {
      const p = bez([23, 72], [23, 37], [46, 21], [78, 21]).concat(bez([78, 21], [110, 21], [133, 37], [133, 72]));
      poly(p.concat([[133, 138], [23, 138]]), night);
    }, 2);
    // 遠くの路地
    for (const [x, y, h] of [[38, 76, 24], [104, 70, 30]]) {
      part(() => { rect(x, y, 13, h, D(0.6)); ell(x + 6, y, 6, 7, D(0.6)); }, 1, W);
    }
  }
  function spices() {
    mound(44, D(0.07), 86);
    mound(112, hatch(4, 1, 1, 2), 89);
    mound(78, D(0.5), 79);
    for (const [x, y] of [[38, 106], [46, 110], [42, 98], [73, 96], [72, 107], [69, 111]]) { rect(x, y, 2, 2, x < 60 ? K : W); }
  }
  // 動かない部分は最初に一度だけ描く
  scenery();
  const back = main.slice();
  main.fill(0);
  spices();
  const front = main.slice();
  function art(f, ph) {
    main.set(back);
    lantern(46, 47, Math.sin(ph * 2) * 2, f, 0);
    lantern(78, 52, Math.sin(ph * 2 + 2) * 2, f, 2);
    lantern(111, 45, Math.sin(ph * 2 + 4) * 2, f, 4);
    for (let i = 0; i < N; i++) if (front[i]) main[i] = front[i];
    // 香りの光粒
    for (let i = 0; i < 7; i++) {
      const t = mod(f + i * 7, 48) / 48;
      const x = 34 + i * 15 + Math.sin(t * Math.PI * 4 + i) * 4, y = 108 - t * 70;
      if (t < 0.8) part(() => { const r = t > 0.15 && t < 0.6 ? 2 : 1; line(x - r, y, x + r, y, W); line(x, y - r, x, y + r, W); }, 1);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_spice_bazaar_lanterns_mono;
},
function(){
const sport_badminton_shuttle_tube_mono = (() => {
  // 羽根球が整然と詰まった円筒のシャトル筒　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  // コルクを下にしたシャトル。a は傾き
  function shuttle(x, y, a, s) {
    const c = Math.cos(a), n = Math.sin(a);
    const P = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
    part(() => {
      const top = [];
      for (let i = 0; i <= 10; i++) top.push(P(-20 + i * 4, -31 - (i % 2 ? 0 : 5) + Math.abs(i - 5) * 0.6));
      poly([P(-8, -3)].concat(top, [P(8, -3)]), W);
    }, 2);
    for (let i = -3; i <= 3; i++) {
      line(...P(i * 1.9, -4), ...P(i * 5.3, -29), K);
      line(...P(i * 4 + 1.5, -21), ...P(i * 4 + 4, -27), D(0.6));
    }
    path([P(-11, -11), P(0, -9), P(11, -11)], K, 2);
    path([P(-15, -20), P(0, -17), P(15, -20)], K);
    part(() => poly([P(-9, -3), P(9, -3), P(9, 3), P(6, 9), P(0, 11), P(-6, 9), P(-9, 3)], orb(x, y + 3, 11 * s, 11 * s, 0, 0.65)), 2);
    part(() => poly([P(-9, -5), P(9, -5), P(9, 0), P(-9, 0)], D(0.75)), 1);
  }
  const tubeSkin = memo((x, y) => (bay(x, y) < clamp(Math.abs((x - 22) / 46 - 0.3) * 1.6 - 0.15) * 0.75 ? K : W));
  function art(f, ph) {
    const t = f % 24, hop = t < 16 ? Math.round(Math.sin(t / 16 * Math.PI) * 10) : 0;
    // 筒の口の奥
    part(() => ell(45, 57, 23, 8, D(0.85)), 2);
    shuttle(45, 56 - hop, Math.PI * 0.0, 1);
    // 筒
    part(() => {
      poly([[22, 57], [27, 62], [45, 65], [63, 62], [68, 57], [68, 134], [63, 139], [45, 142], [27, 139], [22, 134]], tubeSkin);
    }, 3);
    arc(45, 57, 23, 8, 0, Math.PI, W, 3);
    arc(45, 60, 23, 8, 0.1, 3.04, K, 2);
    // 帯とラベル
    part(() => poly([[22, 76], [45, 83], [68, 76], [68, 118], [45, 125], [22, 118]], cyl(22, 68, 0.55, 0.95)), 2);
    path([[23, 80], [45, 87], [67, 80]], W, 2);
    path([[23, 114], [45, 121], [67, 114]], W, 2);
    part(() => ell(43, 102, 13, 13, W), 2);
    part(() => ell(40, 107, 4, 4, D(0.6)), 1);
    line(42, 104, 51, 94, K, 3); line(44, 107, 53, 100, K, 2); line(39, 103, 45, 93, K, 2);
    line(27, 66, 27, 74, W, 2); line(27, 126, 27, 134, W, 2);
    // 外したふた
    part(() => { ell(97, 132, 21, 9, D(0.55)); rect(76, 122, 43, 10, D(0.55)); }, 2);
    part(() => ell(97, 122, 21, 9, W), 2);
    arc(97, 122, 15, 5, 0, Math.PI * 2, K);
    ell(97, 122, 9, 3, D(0.5));
    for (let x = 80; x < 118; x += 5) line(x, 131, x, 136, K);
    // 立てかけた一球
    shuttle(112, 92, -2.45 + Math.PI + 0.25 * 0 + Math.sin(ph * 2) * 0.05, 0.98);
    if (hop > 3) for (const x of [26, 64]) part(() => line(x, 26 - hop / 2, x + (x < 45 ? -3 : 3), 20 - hop / 2, W, 2), 1);
    twinkle(f, 8, 58, 20, 8);
    twinkle(f, 26, 130, 60, 7);
    twinkle(f, 40, 31, 70, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_badminton_shuttle_tube_mono;
},
function(){
const cloth_victorian_lace_collar_mono = (() => {
  // 首元を華やかに彩る白いレースの付け襟　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  function art(f, ph) {
    const sway = Math.sin(ph * 2);
    const CX = 78, CY = 56;
    // 左右の身ごろ（角丸のレース襟）
    const half = s => {
      const X = (dx, y) => [CX + s * dx * 0.89, y];
      const outer = bez(X(20, 22), X(58, 26), X(74, 70), X(62, 98), 22).concat(
        bez(X(62, 98), X(50, 122), X(18, 116), X(3, 90), 22));
      const inner = bez(X(3, 72), X(24, 72), X(34, 46), X(20, 22), 18);
      return { X, outer, inner };
    };
    for (const s of [-1, 1]) {
      const { X, outer, inner } = half(s);
      const wave = i => sway * Math.sin(i * 0.3 + s) * 1.5;
      // ふちの波形
      part(() => {
        for (let i = 1; i < outer.length; i += 3) ell(outer[i][0] + s * wave(i), outer[i][1] + wave(i) * 0.5, 6.5, 6.5, W);
        poly(outer.concat(inner), W);
      }, 2);
      for (let i = 1; i < outer.length - 2; i += 3) ell(outer[i][0] + s * wave(i), outer[i][1] + wave(i) * 0.5, 2, 2, K);
      // 透かし編み
      const mid = bez(X(21, 31), X(50, 36), X(62, 72), X(53, 94), 8).concat(bez(X(53, 94), X(44, 108), X(22, 105), X(10, 90), 6));
      path(mid, K);
      for (let i = 0; i < mid.length; i++) px(mid[i][0] - s * 3, mid[i][1] + 3, K);
      for (const [dx, y, r] of [[36, 52, 7], [46, 76, 8], [33, 93, 7.5]]) {
        const [x] = X(dx, y);
        for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3 + 0.3;
          ell(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.6, 2.6, K);
        }
        ell(x, y, 2.5, 2.5, D(0.5));
        arc(x, y, r + 4.5, r + 4.5, 0, Math.PI * 2, D(0.5));
      }
      for (const [dx, y] of [[27, 38], [35, 68], [55, 92], [20, 80], [18, 102], [48, 100], [25, 62]]) {
        const [x] = X(dx, y);
        rect(x - 1, y - 1, 3, 3, K); px(x, y, W);
      }
      path(inner, K, 1);
      for (let i = 1; i < inner.length; i += 2) ell(inner[i][0] + s * 3, inner[i][1] + 2, 1.2, 1.2, K);
    }
    // 首まわりの帯
    part(() => path(bez([58, 24], [52, 62], [104, 62], [98, 24]).map(p => [p[0], p[1]]), D(0.12), 8), 2);
    for (let i = 1; i < 18; i += 2) { const p = bez([58, 24], [52, 62], [104, 62], [98, 24])[i]; ell(p[0], p[1], 1.5, 1.5, K); }
    // 水色のリボン
    const blue = (x, y) => (bay(x, y) < 0.34 ? K : W);
    for (const s of [-1, 1]) {
      const k = sway * 5 + (s > 0 ? Math.cos(ph * 2) * 2 : 0);
      part(() => poly([[78 + s * 3, 88], [78 + s * 11, 92], [78 + s * 22 + k, 140], [78 + s * 14 + k, 134], [78 + s * 7 + k, 142]], blue), 2);
      line(78 + s * 6, 93, 78 + s * 14 + k * 0.8, 131, K);
      part(() => poly(bez([78, 85], [78 + s * 12, 64], [78 + s * 34, 68], [78 + s * 29, 84]).concat(bez([78 + s * 29, 84], [78 + s * 30, 100], [78 + s * 10, 98], [78, 88])), blue), 2);
      path(bez([78 + s * 7, 86], [78 + s * 15, 78], [78 + s * 22, 78], [78 + s * 25, 81]), K, 2);
      line(78 + s * 8, 89, 78 + s * 21, 93, K);
      line(78 + s * 13, 72, 78 + s * 25, 75, W, 2);
    }
    part(() => ell(78, 86, 7, 9, blue), 2);
    // 真珠ボタン
    part(() => ell(78, 70, 6.5, 6.5, orb(76, 68, 8, 8, 0, 0.55)), 2);
    ell(76, 68, 1.5, 1.5, W);
    twinkle(f, 4, 80, 67, 8);
    twinkle(f, 20, 30, 44, 6);
    twinkle(f, 34, 128, 96, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_victorian_lace_collar_mono;
},
function(){
const drink_austrian_melange_tray_mono = (() => {
  // 銀盆に小さな水グラスと並ぶウィーン珈琲杯　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  function art(f, ph) {
    // 銀の楕円盆
    part(() => { ell(78, 114, 66, 27, D(0.55)); ell(78, 108, 66, 27, W); }, 3);
    ell(78, 108, 62, 24, D(0.45));
    ell(78, 108, 57, 20, vg(88, 130, 0.22, 0.04));
    arc(78, 108, 64, 25, 3.3, 4.5, W, 2);
    arc(78, 108, 57, 20, 0, Math.PI * 2, K);
    line(92, 124, 112, 116, W, 3); line(100, 126, 116, 120, W);
    // 受け皿
    part(() => ell(59, 108, 38, 13, W), 2);
    arc(59, 108, 31, 10, 0, Math.PI * 2, D(0.6));
    ell(59, 109, 23, 7, D(0.28));
    // 取っ手と杯
    part(() => arc(88, 85, 12, 13, -1.7, 1.8, W, 7), 2);
    part(() => poly([[31, 68], [87, 68], [85, 88], [77, 102], [68, 109], [50, 109], [41, 102], [33, 88]], cyl(31, 87, 0, 0.68)), 3);
    part(() => ell(59, 68, 28, 9, W), 2);
    path([[33, 77], [46, 82], [59, 83], [72, 82], [85, 77]], K, 2);
    path([[34, 81], [46, 86], [59, 87], [72, 86], [84, 81]], D(0.6));
    for (let x = 40; x <= 78; x += 6) { px(x, 91 - (Math.abs(x - 59) > 12 ? 2 : 0), K); px(x + 1, 91 - (Math.abs(x - 59) > 12 ? 2 : 0), K); }
    // 泡
    part(() => {
      for (const [x, y, r] of [[42, 66, 7], [52, 61, 10], [66, 60, 11], [76, 66, 8], [59, 66, 11], [59, 54, 7]]) ell(x, y, r, r * 0.8, W);
    }, 2);
    ell(59, 66, 22, 6, D(0.16));
    for (const [x, y] of [[50, 58], [57, 52], [68, 56], [62, 63], [46, 66], [73, 65], [55, 68]]) {
      const big = mod(f + x, 16) < 8;
      arc(x, y, big ? 2 : 1, big ? 2 : 1, 0, Math.PI * 2, D(0.75));
    }
    steam(50, 44, 30, f, 0);
    steam(68, 46, 26, f, 2);
    // 水のグラス
    part(() => poly([[105, 55], [135, 55], [131, 112], [126, 115], [114, 115], [109, 112]], W), 3);
    const lvl = 70;
    poly([[108, lvl], [132, lvl], [130, 108], [126, 111], [114, 111], [110, 108]], (x, y) => (bay(x, y) < 0.3 ? K : W));
    const wave = [];
    for (let x = 107; x <= 133; x += 2) wave.push([x, lvl + Math.sin(x * 0.4 + ph * 4) * 1.4]);
    path(wave, K, 2);
    line(112, 60, 114, 106, W, 3); line(127, 76, 126, 92, W);
    line(110, 108, 130, 108, K);
    part(() => ell(120, 55, 15, 4, W), 2);
    arc(120, 55, 11, 2, 0, Math.PI * 2, D(0.5));
    for (let i = 0; i < 3; i++) {
      const t = mod(f + i * 16, 48) / 48;
      arc(116 + i * 5, 106 - t * 32, 1.5, 1.5, 0, Math.PI * 2, K);
    }
    // 銀の小さじ
    part(() => { line(76, 125, 113, 116, D(0.2), 4); ell(72, 126, 10, 5, W, -0.2); }, 2);
    ell(71, 126, 6, 2.5, D(0.4), -0.2);
    part(() => rr(30, 121, 13, 9, 2, W), 2);
    line(30, 125, 42, 125, D(0.4));
    twinkle(f, 10, 130, 62, 7);
    twinkle(f, 28, 19, 108, 8);
    twinkle(f, 40, 108, 119, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_austrian_melange_tray_mono;
},
function(){
const toy_pop_tube_accordion_ring_mono = (() => {
  // 蛇腹が伸び縮みする虹色のポップチューブ玩具　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  // 虹の六色を模様の違いで表す
  const BANDS = [
    D(0.82),
    D(0.5),
    D(0.04),
    hatch(5, 1, 1, 2),
    hatch(4, 0, 1, 2),
    (x, y) => (mod(x, 4) < 2 && mod(y, 4) < 2 ? K : W)
  ];
  function art(f, ph) {
    const e = 0.5 - 0.5 * Math.cos(ph * 2);
    const R = 36 + e * 14, cx = 78, cy = 82 - e * 4;
    const top = 50 - e * 25;
    // 中心線: 左の口から下を回って右の口まで
    const pts = [];
    const len1 = cy - top, len2 = Math.PI * R, L = len1 * 2 + len2;
    const at = d => {
      if (d < len1) return [cx - R, top + d, 0, 1];
      if (d < len1 + len2) {
        const a = Math.PI - (d - len1) / R;
        return [cx + Math.cos(a) * R, cy + Math.sin(a) * R, Math.sin(a), -Math.cos(a)];
      }
      return [cx + R, cy - (d - len1 - len2), 0, -1];
    };
    const count = 30, step = L / count, half = 13;
    for (let i = 0; i < count; i++) {
      const tone = BANDS[Math.floor(i / 5) % 6];
      const a = at(i * step + 0.3), m = at((i + 0.5) * step), b = at((i + 1) * step - 0.3);
      const edge = (p, w) => [p[0] - p[3] * w, p[1] + p[2] * w];
      part(() => poly([edge(a, half - 2), edge(m, half + 2), edge(b, half - 2), edge(b, -half + 2), edge(m, -half - 2), edge(a, -half + 2)], tone), 1);
      line(...edge(m, half - 1), ...edge(m, -half + 1), K);
      line(...edge(at((i + 0.3) * step), half - 3), ...edge(at((i + 0.3) * step), 3), W, 2);
    }
    // 両端の口
    for (const [x, tone] of [[cx - R, BANDS[0]], [cx + R, BANDS[5]]]) {
      part(() => rr(x - 12, top - 11, 25, 12, 3, tone), 2);
      part(() => ell(x, top - 11, 12, 5, W), 2);
      ell(x, top - 11, 8, 3, K);
    }
    // ぽこぽこ音のしるし
    const pop = f % 12;
    if (pop < 7) {
      const k = pop * 0.8;
      part(() => {
        line(cx - 4 - k, 62, cx - 9 - k, 57, W, 3); line(cx + 4 + k, 62, cx + 9 + k, 57, W, 3); line(cx, 58 - k, cx, 50 - k, W, 3);
      }, 1);
    }
    part(() => { ell(75, 84, 5, 4, W); line(79, 84, 79, 70, W, 3); line(79, 70, 86, 74, W, 3); }, 2);
    twinkle(f, 14, 30, 120, 7);
    twinkle(f, 38, 126, 124, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_pop_tube_accordion_ring_mono;
},
function(){
const deco_korean_norigae_pendant_mono = (() => {
  // 翡翠の蝶と三色房が垂れる伝統のノリゲ飾り　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  // 組紐
  const braid = (x, y) => (mod(x + y, 6) < 3 ? (mod(x - y, 6) < 3 ? K : W) : K);
  const jade = memo((x, y) => (bay(x, y) < 0.12 + 0.45 * clamp((x + y - 110) / 80) ? K : W));
  function tassel(x, y, sway, tone, stripe) {
    const bx = x + sway;
    part(() => path(bez([x, y - 14], [x, y - 6], [x + sway * 0.3, y - 4], [x + sway * 0.4, y]), W, 3), 2);
    part(() => {
      const bottom = [];
      for (let i = 0; i <= 8; i++) bottom.push([bx + 15 - i * 3.75, y + 46 + (i % 2 ? -5 : 1)]);
      poly([[x + sway * 0.4 - 6, y + 10], [x + sway * 0.4 + 6, y + 10]].concat(bottom), tone);
    }, 2);
    for (const k of [-2, -1, 0, 1, 2]) line(x + sway * 0.4 + k * 2.4, y + 13, bx + k * 5.6, y + 42, stripe);
    part(() => ell(x + sway * 0.4, y + 5, 6.5, 7, D(0.3)), 2);
    part(() => rect(x + sway * 0.4 - 7, y + 10, 15, 4, W), 1);
    line(x + sway * 0.4 - 6, y + 12, x + sway * 0.4 + 7, y + 12, K);
  }
  function art(f, ph) {
    // 上の結び輪
    part(() => arc(78, 20, 9, 9, 0, Math.PI * 2, braid, 6), 2);
    part(() => { ell(68, 34, 8, 6, braid, 0.6); ell(88, 34, 8, 6, braid, -0.6); ell(78, 35, 8, 8, braid); }, 2);
    ell(78, 34, 2.5, 2.5, W);
    part(() => rect(75, 42, 7, 10, braid), 1);
    // 三色の房
    tassel(52, 92, Math.sin(ph * 2) * 5, (x, y) => (bay(x, y) < 0.84 ? K : W), W);
    tassel(104, 92, Math.sin(ph * 2 - 1.4) * 5, D(0.06), K);
    tassel(78, 96, Math.sin(ph * 2 - 0.7) * 5, D(0.45), K);
    // 房へ下りる紐
    for (const x of [52, 104, 78]) part(() => path(bez([78, 74], [78, 84], [x, 74], [x, x === 78 ? 84 : 80]), W, 3), 2);
    // 翡翠の蝶
    for (const s of [-1, 1]) {
      const X = (dx, y) => [78 + s * dx, y];
      part(() => poly(bez(X(3, 60), X(10, 36), X(46, 32), X(52, 48)).concat(bez(X(52, 48), X(52, 66), X(26, 70), X(3, 64))), jade), 3);
      part(() => poly(bez(X(3, 66), X(20, 66), X(42, 72), X(36, 84)).concat(bez(X(36, 84), X(28, 94), X(10, 86), X(3, 70))), jade), 3);
      // 彫り筋
      path(bez(X(9, 58), X(16, 42), X(40, 38), X(45, 49)), K, 2);
      path(bez(X(45, 49), X(42, 60), X(26, 63), X(10, 63)), K);
      for (const [dx, y] of [[36, 46], [26, 55]]) {
        const [x] = X(dx, y);
        ell(x, y, 4.5, 4.5, K); ell(x, y, 2.5, 2.5, W); px(x, y, K);
      }
      path(bez(X(8, 70), X(20, 70), X(32, 75), X(30, 81)), K, 2);
      path(bez(X(30, 81), X(24, 85), X(16, 80), X(17, 76)), K);
      path(bez(X(14, 45), X(20, 38), X(32, 36), X(40, 39)), W, 2);
      part(() => path(bez(X(2, 48), X(5, 40), X(12, 38), X(16, 42)), W, 2), 1);
      ell(...X(16, 42), 2.5, 2.5, K);
    }
    part(() => ell(78, 65, 6, 17, cyl(72, 84, 0, 0.75)), 2);
    part(() => ell(78, 51, 6, 6, W), 2);
    ell(75.5, 50, 1.5, 1.5, K); ell(80.5, 50, 1.5, 1.5, K);
    for (let y = 61; y < 80; y += 5) arc(78, y - 3, 6, 4, 0.5, 2.64, K);
    // 翡翠の光
    const sweep = mod(f * 4, 192) - 40;
    for (let y = 36; y < 90; y++) for (let x = 24; x < 132; x++) {
      const d = x + y - sweep - 70;
      if (d >= 0 && d < 5 && cur[y * S + x] && Math.abs(x - 78) < 50) {
        const near = jade(x, y);
        if (cur[y * S + x] === near) cur[y * S + x] = W;
      }
    }
    twinkle(f, 6, 42, 44, 7);
    twinkle(f, 22, 116, 56, 7);
    twinkle(f, 38, 82, 17, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_korean_norigae_pendant_mono;
},
function(){
const mat_raw_stained_glass_frit_mono = (() => {
  // 焼き付け用の五色の砕き硝子粒が入った小瓶　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  // 五層の硝子かけら（色は網点の違いで表す）
  const GLASS = [
    [D(0.8), W],
    [D(0.06), K],
    [D(0.45), W],
    [hatch(4, 1, 1, 2), K],
    [D(0.24), K]
  ];
  function shard(x, y, r, a, layer) {
    const [tone, facet] = GLASS[layer];
    const p = [];
    const n = 3 + (Math.round(a * 7) % 3);
    for (let i = 0; i < n; i++) {
      const t = a + i / n * Math.PI * 2, k = r * (i % 2 ? 0.8 : 1.15);
      p.push([x + Math.cos(t) * k, y + Math.sin(t) * k]);
    }
    part(() => poly(p, tone), 1);
    line(x, y, p[0][0], p[0][1], facet);
    line(x, y, (p[1][0] + x) / 2, (p[1][1] + y) / 2, facet);
  }
  const PILE = (() => {
    const list = [];
    for (let layer = 4; layer >= 0; layer--) {
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 9; i++) {
          const h = mod(i * 37 + row * 17 + layer * 53, 97) / 97;
          list.push([38 + i * 10 + (row ? 4 : 0) + (h - 0.5) * 3, 58 + layer * 16 + row * 7 + (h - 0.5) * 4, 6 + h * 2.5, h * 6, layer]);
        }
      }
    }
    return list;
  })();
  function art(f, ph) {
    // 瓶
    part(() => {
      poly([[47, 30], [109, 30], [109, 40], [128, 52], [130, 60], [130, 132], [122, 141], [34, 141], [26, 132], [26, 60], [28, 52], [47, 40]], W);
    }, 3);
    for (const [x, y, r, a, layer] of PILE) shard(Math.min(123, Math.max(33, x)), y, r, a, layer);
    // 硝子の反射と底
    path([[28, 132], [35, 139], [121, 139], [128, 132]], K);
    line(31, 62, 31, 128, W, 4); line(36, 66, 36, 92, W); line(124, 70, 124, 104, W, 2);
    path([[29, 55], [47, 43]], K);
    // 口とふた
    part(() => rect(44, 24, 68, 12, W), 2);
    for (let x = 48; x < 110; x += 4) line(x, 26, x, 33, D(0.3));
    line(45, 30, 111, 30, K);
    part(() => rr(46, 11, 64, 12, 4, cyl(46, 110, 0.05, 0.75)), 2);
    line(52, 14, 72, 14, W, 2);
    // こぼれたかけら
    shard(21, 133, 7.5, 1.2, 0);
    shard(18, 118, 4.5, 2.9, 2);
    shard(135, 134, 7.5, 4.1, 3);
    shard(138, 120, 4.5, 0.4, 4);
    for (const [at, x, y, r] of [[0, 52, 62, 8], [8, 104, 92, 7], [16, 70, 124, 8], [24, 112, 58, 6], [32, 46, 100, 7], [40, 86, 76, 8], [20, 138, 132, 6], [44, 21, 130, 6]]) twinkle(f, at, x, y, r);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_raw_stained_glass_frit_mono;
},
function(){
const inst_african_caxixi_basket_mono = (() => {
  // 底にひょうたんを貼った籐編み打楽器カシシ　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  function caxixi(x, y, a, pattern) {
    const c = Math.cos(a), n = Math.sin(a);
    const P = (u, v) => [x + u * c - v * n, y + u * n + v * c];
    // 籠を傾けても模様がずれないよう、座標を戻して塗る
    const weave = (X, Y) => {
      const u = (X - x) * c + (Y - y) * n, v = -(X - x) * n + (Y - y) * c;
      const lit = bay(X, Y) < clamp((u - 6) / 22) * 0.6;
      if (v < -20) return mod(u + (mod(v, 8) < 4 ? 0 : 4), 8) < 4 || lit ? K : W;
      if (v < -4) {
        const z = Math.abs(mod(u, 12) - 6);
        return pattern ? (mod(v + z, 8) < 4 ? K : W) : (mod(Math.floor(u / 5) + Math.floor(v / 5), 2) ? K : W);
      }
      if (v < 10) return mod(v, 4) < 1 || lit ? K : W;
      if (v < 24) return pattern ? (mod(u, 7) < 3 && mod(v, 7) < 5 ? K : W) : (Math.abs(mod(u, 14) - 7) + Math.abs(v - 17) < 7 ? K : W);
      return mod(u + v, 5) < 2 || lit ? K : W;
    };
    // 持ち手
    part(() => path(bez(P(-10, -36), P(-17, -66), P(17, -66), P(10, -36)), W, 7), 2);
    path(bez(P(-10, -36), P(-17, -66), P(17, -66), P(10, -36)), (X, Y) => (mod(X + Y, 5) < 2 ? K : W), 3);
    part(() => poly([P(-9, -40), P(9, -40), P(15, -18), P(27, 28), P(24, 34), P(-24, 34), P(-27, 28), P(-15, -18)], weave), 3);
    for (const [w, v] of [[15, -20], [19, -4], [22, 10], [25.5, 24]]) {
      line(...P(-w, v), ...P(w, v), K, 3);
      line(...P(-w + 1, v - 2), ...P(w - 1, v - 2), W);
    }
    part(() => line(...P(-10, -39), ...P(10, -39), W, 5), 2);
    // ひょうたんの底
    part(() => poly([P(-26, 33), P(26, 33), P(22, 41), P(10, 45), P(-10, 45), P(-22, 41)], K), 2, K);
    line(...P(-19, 37), ...P(-6, 40), W, 2);
  }
  function art(f, ph) {
    const s = Math.sin(ph * 4);
    const l = [46, 87 - s * 6], r = [110, 87 + s * 6];
    caxixi(l[0], l[1], -0.1 + s * 0.09, 1);
    caxixi(r[0], r[1], 0.1 + s * 0.09, 0);
    // しゃかしゃかの音
    if (Math.abs(s) > 0.4) {
      part(() => {
        const up = s > 0;
        arc(up ? 18 : 138, 62, 7, 12, up ? 2.3 : -0.9, up ? 4.0 : 0.8, W, 3);
        arc(up ? 20 : 136, 112, 6, 9, up ? 2.3 : -0.9, up ? 4.0 : 0.8, W, 3);
      }, 1);
    }
    for (let i = 0; i < 5; i++) {
      const t = mod(f * 2 + i * 10, 24) / 24;
      const x = 78 + Math.sin(i * 2.3) * (4 + t * 8), y = 70 + i * 13 - t * 9;
      part(() => rect(x, y, t < 0.5 ? 3 : 2, t < 0.5 ? 3 : 2, W), 1);
    }
    twinkle(f, 4, 80, 30, 7);
    twinkle(f, 28, 78, 130, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_african_caxixi_basket_mono;
},
function(){
const daily_japanese_hinoki_bath_tray_mono = (() => {
  // 浴槽に渡して本や茶を置く木製のバストレー　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N), temp = new Uint8Array(N);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * S + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り: 網点・斜線・光源（左上）による陰影
  const D = n => (x, y) => (bay(x, y) < n ? K : W);
  const hatch = (gap, dx, dy, w = 1, a = K, b = W) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.62 * v + 0.6 * z) * 0.95 + 0.08);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const vg = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.round(cy) - R; y <= cy + R; y++) {
      for (let x = Math.round(cx) - R; x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
      return;
    }
    const h = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - h); y <= Math.max(y0, y1) + h; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - h); x <= Math.max(x0, x1) + h; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) px(x, y, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function rr(x, y, w, h, r, c) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r],
      [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3],
      [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], c);
  }
  function bez(a, b, c, d, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return p;
  }
  // 静止した模様は一度だけ計算して使い回す
  const memo = fn => {
    const c = new Uint8Array(N);
    return (x, y) => c[y * S + x] || (c[y * S + x] = fn(x, y));
  };
  // 描いた形の中を模様で塗り直す
  function recolor(c) {
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (cur[y * S + x]) cur[y * S + x] = c(x, y);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  const rings = {};
  function ring(t) {
    if (!rings[t]) {
      const o = [];
      for (let y = -t; y <= t; y++) for (let x = -t; x <= t; x++) if ((x || y) && x * x + y * y <= t * t + 1) o.push(y * S + x);
      rings[t] = o;
    }
    return rings[t];
  }
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const o = t ? ring(t) : null;
    // 形の縁の点からだけ輪郭を広げる
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
        if (!o || (temp[i - 1] && temp[i + 1] && temp[i - S] && temp[i + S])) continue;
        for (let k = 0; k < o.length; k++) if (!temp[i + o[k]]) main[i + o[k]] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 黒ふち付きのきらめき
  function glint(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      if (r >= 5) rect(x - 1, y - 1, 3, 3, W);
    }, 1);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = mod(f - at, 48);
    if (t < 12) glint(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 下から上へ流れる湯気
  function steam(x, y, h, f, seed) {
    part(() => {
      for (let k = 0; k <= h; k++) {
        if (mod(k - f + seed * 7, 24) >= 17) continue;
        const w = k < 3 || k > h - 4 ? 0.8 : 1.7;
        ell(x + Math.sin(k * 0.24 - f * Math.PI / 12 + seed) * 3.2, y - k, w, w, W);
      }
    }, 2);
  }

  const hinoki = memo((x, y) => {
    const g = mod(y * 2 + Math.round(3 * Math.sin(x * 0.06 + y * 0.4)), 11);
    return g === 0 || (g === 5 && mod(x + y * 3, 29) < 12) || bay(x, y) < 0.03 ? K : W;
  });
  function art(f, ph) {
    // 浴槽と湯
    part(() => poly([[18, 96], [138, 96], [134, 122], [122, 137], [102, 142], [54, 142], [34, 137], [22, 122]], orb(70, 92, 88, 58, 0, 0.65)), 3);
    part(() => ell(78, 98, 61, 15, W), 2);
    ell(78, 100, 53, 11, D(0.42));
    for (const [x, y, w] of [[34, 104, 14], [62, 108, 20], [100, 107, 16], [116, 102, 10]]) {
      const k = Math.sin(ph * 2 + x) * 3;
      line(x + k, y, x + w + k, y, W, 2);
    }
    // すのこの板
    part(() => poly([[12, 89], [29, 68], [143, 68], [130, 89]], hinoki), 3);
    part(() => poly([[12, 89], [130, 89], [130, 98], [12, 98]], hatch(4, 1, 0, 1)), 2);
    part(() => poly([[130, 89], [143, 68], [143, 76], [130, 98]], D(0.6)), 2);
    line(13, 89, 129, 89, K, 2);
    line(21, 77, 137, 77, K, 2); line(22, 79, 136, 79, W);
    for (const x of [19, 121]) { rr(x, 82, 7, 3, 1, K); }
    // 開いた本
    part(() => poly([[55, 71], [77, 74], [100, 70], [106, 85], [79, 89], [51, 86]], D(0.7)), 2);
    part(() => {
      poly([[58, 66], [66, 64], [78, 69], [78, 85], [66, 80], [55, 83]], W);
      poly([[78, 69], [89, 64], [97, 66], [101, 82], [89, 80], [78, 85]], W);
    }, 2);
    line(78, 69, 78, 85, K);
    for (let i = 0; i < 4; i++) {
      line(61 - i * 0.6, 69 + i * 3.2, 74 - i * 0.4, 72 + i * 3.2, D(0.6));
      line(82 + i * 0.4, 72 + i * 3.2, 94 + i * 0.6, 69 + i * 3.2, D(0.6));
    }
    // 陶器のカップと受け
    part(() => ell(33, 80, 18, 6, D(0.2)), 2);
    part(() => arc(47, 66, 6, 7, -1.6, 1.7, W, 4), 2);
    part(() => poly([[20, 56], [46, 56], [44, 74], [39, 80], [27, 80], [22, 74]], cyl(20, 46, 0, 0.7)), 2);
    part(() => ell(33, 56, 13, 4, W), 2);
    ell(33, 56, 10, 2.5, D(0.6));
    for (let x = 23; x <= 43; x += 4) { line(x, 66, x + 2, 69, K); line(x + 2, 69, x + 4, 66, K); }
    steam(28, 48, 30, f, 0);
    steam(40, 46, 24, f, 2);
    // 丸い白石鹸と泡
    part(() => ell(120, 80, 20, 7, D(0.55)), 2);
    part(() => ell(120, 72, 15, 10, orb(116, 68, 20, 15, 0, 0.5)), 2);
    arc(120, 72, 8, 4, 0.4, 2.7, D(0.5));
    for (const [x, y, r] of [[106, 80, 4], [133, 77, 3.5], [112, 83, 3]]) { part(() => ell(x, y, r, r, W), 1); px(x + 1, y + 1, K); }
    for (let i = 0; i < 3; i++) {
      const t = mod(f + i * 16, 48) / 48;
      const x = 118 + i * 9 + Math.sin(t * Math.PI * 4 + i) * 3, y = 58 - t * 34, rad = 3 + (i % 2) * 2 + t * 2;
      if (t < 0.85) {
        part(() => arc(x, y, rad, rad, 0, Math.PI * 2, W, 2), 1);
        px(x - rad * 0.4, y - rad * 0.4, K);
      }
    }
    twinkle(f, 10, 128, 66, 7);
    twinkle(f, 30, 70, 115, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    main.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) screen[i] = main[i] === K ? 0xff1a1010 : main[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_japanese_hinoki_bath_tray_mono;
}
]);
