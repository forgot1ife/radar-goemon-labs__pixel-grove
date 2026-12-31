window.pixelBatch("8781-mono",[
function(){
const food_korean_gimbap_rolls_mono = (() => {
  // 彩り具材が渦巻くごま油香る韓国海苔巻き　12fps・48コマ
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

  function roll(cx, cy, turn) {
    // 側面の海苔
    part(() => {
      ell(cx, cy + 11, 23, 18, K);
      rect(cx - 23, cy, 47, 12, K);
    }, 2, W);
    line(cx - 19, cy + 10, cx - 17, cy + 20, W, 2);
    line(cx - 14, cy + 15, cx - 12, cy + 23, D(0.5), 2);
    // 断面：海苔・ごはん・具
    part(() => ell(cx, cy, 23, 18, K), 1, W);
    ell(cx, cy, 19, 14.5, W);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4 + turn, r = 0.62 + (i % 3) * 0.13;
      const x = Math.round(cx + Math.cos(a) * 19 * r), y = Math.round(cy + Math.sin(a) * 14 * r);
      px(x, y, K); px(x + 1, y, K);
    }
    // たくあん・人参・ほうれん草・薄紅の具
    part(() => poly([[cx - 12, cy - 5], [cx - 3, cy - 10], [cx - 1, cy - 2], [cx - 10, cy + 2]], W), 1);
    part(() => poly([[cx + 2, cy - 10], [cx + 11, cy - 6], [cx + 10, cy], [cx + 2, cy - 2]], D(0.3)), 1);
    part(() => poly([[cx - 11, cy + 4], [cx - 2, cy + 1], [cx, cy + 10], [cx - 7, cy + 9]], hatch(3, 1, 1, 2)), 1);
    part(() => poly([[cx + 2, cy + 2], [cx + 12, cy + 3], [cx + 8, cy + 9], [cx + 3, cy + 10]], (x, y) => ((x + y) % 2 ? K : W)), 1);
    ell(cx, cy, 1.5, 1.5, K);
    arc(cx, cy, 21, 16, 3.4, 4.3, W, 1);
  }
  function art(f, ph) {
    // 皿
    part(() => ell(78, 108, 64, 33, W), 3);
    ell(78, 105, 55, 25, orb(96, 122, 90, 50, 0.04, 0.45));
    arc(78, 105, 56, 26, 0, Math.PI * 2, K);
    arc(78, 109, 59, 29, 0.15, 2.99, D(0.55), 3);
    roll(54, 52, 0.3);
    roll(102, 50, 1.4);
    roll(39, 89, 2.2);
    roll(117, 87, 3.1);
    roll(78, 98, 0.9);
    // 白ごま
    for (const [x, y] of [[47, 42], [63, 45], [96, 41], [111, 55], [27, 82], [45, 97], [127, 80], [113, 95], [70, 88], [88, 107], [66, 107]]) {
      rect(x, y, 3, 2, W); px(x, y + 2, K); px(x + 1, y + 2, K);
    }
    // ごま油のつや
    const k = mod(f, 24) / 24;
    for (const [x, y] of [[54, 52], [102, 50], [39, 89], [117, 87], [78, 98]]) {
      const a = 3.5 + k * 1.4;
      arc(x, y, 22, 17, a, a + 0.5, W, 2);
    }
    twinkle(f, 0, 42, 39, 8);
    twinkle(f, 12, 116, 40, 6);
    twinkle(f, 24, 132, 78, 7);
    twinkle(f, 36, 62, 86, 8);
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
return food_korean_gimbap_rolls_mono;
},
function(){
const med_pharmacy_balance_mono = (() => {
  // 薬粉を正確に量るガラス箱の調剤秤　12fps・48コマ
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

  const wood = memo((x, y) => (mod(y + Math.round(2 * Math.sin(x * 0.11 + y * 0.05)), 4) === 0 || bay(x, y) < 0.55 ? K : W));
  function art(f, ph) {
    const tilt = Math.sin(ph * 2) * 4 * (0.6 + 0.4 * Math.cos(ph));
    // 天板とケース
    part(() => poly([[18, 22], [28, 10], [128, 10], [138, 22]], D(0.35)), 2);
    part(() => rr(16, 22, 124, 122, 3, wood), 3);
    line(18, 24, 137, 24, W, 2);
    line(17, 29, 138, 29, K, 2);
    // ガラス面
    part(() => rect(27, 34, 102, 80, W), 3);
    for (let i = 0; i < 3; i++) line(34 + i * 7, 66 - i * 4, 56 + i * 7, 38 - i * 2, D(0.5), i === 1 ? 3 : 1);
    line(104, 108, 122, 86, D(0.4), 2);
    // 目盛りと支柱
    arc(78, 92, 20, 12, 3.5, 5.93, K);
    for (let i = -3; i <= 3; i++) line(78 + i * 4.5, 82 + Math.abs(i), 78 + i * 4.5, 85 + Math.abs(i), K);
    part(() => {
      rect(75, 45, 7, 63, cyl(75, 82, 0.05, 0.75));
      ell(78, 108, 22, 6, D(0.4));
      ell(78, 103, 9, 4, W);
    }, 2);
    // 指針
    part(() => line(78, 48, 78 + tilt * 1.3, 86, K, 2), 1, W);
    // 天秤棒と皿
    const lx = 46, rx = 110, ly = 47 - tilt, ry = 47 + tilt;
    part(() => line(lx, ly, rx, ry, D(0.2), 5), 2);
    part(() => { ell(78, 46, 7, 7, W); ell(78, 37, 3.5, 3.5, W); rect(76, 39, 5, 5, W); }, 2);
    ell(78, 46, 2.5, 2.5, K);
    for (const [x, y] of [[lx, ly], [rx, ry]]) {
      const py = y + 39;
      part(() => ell(x, y, 3, 3, W), 1);
      line(x, y + 2, x - 15, py, K); line(x, y + 2, x + 15, py, K); line(x, y + 2, x, py - 3, D(0.6));
      part(() => {
        const p = [];
        for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; p.push([x + Math.cos(a) * 17, py + Math.sin(a) * 9]); }
        poly(p, cyl(x - 17, x + 17, 0, 0.8));
        ell(x, py, 17, 3, D(0.25));
      }, 2);
      line(x - 16, py, x + 16, py, K);
    }
    // 薬の粉と分銅
    part(() => poly([[lx - 9, ly + 39], [lx - 3, ly + 33], [lx + 2, ly + 31], [lx + 10, ly + 39]], W), 1);
    px(lx - 2, ly + 36, K); px(lx + 3, ly + 35, K);
    part(() => { rect(rx - 5, ry + 30, 10, 9, D(0.75)); rect(rx - 2, ry + 26, 4, 4, D(0.5)); }, 2);
    line(rx - 4, ry + 31, rx - 4, ry + 37, W);
    // 引き出し
    for (const x of [27, 81]) {
      part(() => rect(x, 122, 48, 15, D(0.3)), 2);
      line(x + 2, 124, x + 45, 124, W);
      part(() => ell(x + 24, 130, 4, 3.5, W), 2);
      px(x + 25, 131, K); px(x + 24, 131, K);
    }
    twinkle(f, 6, 35, 40, 7);
    twinkle(f, 22, 120, 102, 6);
    twinkle(f, 38, 98, 30, 6);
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
return med_pharmacy_balance_mono;
},
function(){
const body_hand_shadow_rabbit_mono = (() => {
  // 両手で耳を立てる手影絵のうさぎ　12fps・48コマ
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

  function finger(a, b, w, tone) {
    part(() => line(a[0], a[1], b[0], b[1], tone, w), 2);
  }
  function art(f, ph) {
    const e1 = Math.sin(ph * 4) * 5, e2 = -e1;
    // うしろに映る黒い影うさぎ
    const sh = (x, y) => (bay(x, y) < 0.9 ? K : W);
    part(() => {
      line(98, 66, 92 + e1 * 0.8, 22 + Math.abs(e1) * 0.4, sh, 17);
      line(116, 66, 128 + e2 * 0.8, 24 + Math.abs(e2) * 0.4, sh, 17);
      ell(111, 76, 28, 26, sh);
      ell(130, 87, 13, 11, sh);
      poly([[92, 92], [132, 94], [142, 140], [96, 140]], sh);
    }, 2, W);
    line(93 + e1 * 0.7, 29, 97, 54, D(0.5), 5);
    line(126 + e2 * 0.7, 31, 117, 55, D(0.5), 5);
    ell(119, 70, 4.5, 5, W); ell(120, 71, 2, 2.5, K);
    // 袖
    part(() => poly([[10, 132], [34, 108], [56, 130], [42, 146], [14, 146]], D(0.72)), 2);
    line(34, 110, 54, 130, W, 6);
    line(36, 114, 50, 128, K);
    part(() => poly([[104, 146], [96, 130], [120, 112], [140, 132], [138, 146]], hatch(5, 1, 1, 2)), 2);
    line(97, 129, 119, 113, W, 6);
    const skin = (x, y) => (bay(x, y) < 0.04 ? K : W);
    // 耳の指
    finger([60, 84], [46 + e1, 30 + Math.abs(e1) * 0.4], 16, skin);
    finger([74, 84], [78 + e2, 26 + Math.abs(e2) * 0.4], 16, skin);
    for (const [bx, by, tx, ty] of [[60, 84, 46 + e1, 30], [74, 84, 78 + e2, 26]]) {
      const mx = (bx + tx) / 2, my = (by + ty) / 2;
      line(mx - 4, my + 1, mx + 4, my - 1, K);
      line(mx - 3, my + 3, mx + 3, my + 2, D(0.5));
      ell(tx + (bx - tx) * 0.1, ty + 6, 3.5, 5, D(0.25), Math.atan2(by - ty, bx - tx) - Math.PI / 2);
      line(bx + 5, by - 6, mx + 6, my, D(0.5), 2);
    }
    // 手のひら（右手）
    part(() => poly([[50, 80], [66, 74], [84, 78], [94, 94], [104, 112], [110, 126], [100, 138], [80, 118], [56, 110]], orb(68, 92, 50, 40, 0, 0.6)), 2);
    // 左手
    part(() => poly([[34, 110], [42, 96], [62, 106], [80, 116], [72, 130], [54, 130]], orb(52, 110, 34, 28, 0, 0.6)), 2);
    // 曲げた指と親指で顔をつくる
    finger([80, 88], [56, 96], 14, skin);
    finger([84, 100], [58, 108], 13, skin);
    finger([50, 104], [57, 90], 13, skin);
    arc(63, 93, 9, 4, 0.5, 2.3, D(0.6));
    arc(66, 106, 9, 4, 0.5, 2.3, D(0.6));
    ell(56, 89, 3, 4, D(0.25), 0.6);
    finger([62, 118], [88, 112], 11, skin);
    finger([58, 126], [82, 124], 10, skin);
    ell(86, 111, 3.5, 2.5, D(0.25), -0.2);
    // 挨拶のしるし
    if (mod(f, 12) < 8) {
      part(() => { line(27, 34, 34, 40, W, 3); line(22, 48, 31, 50, W, 3); line(34, 22, 38, 31, W, 3); }, 1);
    }
    twinkle(f, 20, 22, 76, 7);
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
return body_hand_shadow_rabbit_mono;
},
function(){
const play_soma_cube_puzzle_mono = (() => {
  // 七つの立体木片が組まれるソーマ立方体　12fps・48コマ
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

  // 各段の木片番号（奥の行から）
  const CUBE = [
    [[0, 0, 1], [0, 2, 1], [3, 2, 2]],
    [[0, 4, 1], [3, 2, 5], [3, 4, 5]],
    [[6, 6, 6], [4, 6, 5], [3, 4, 5]]
  ];
  const TEX = [
    (x, y) => (bay(x, y) < 0.06 ? K : W),
    hatch(5, 1, 1, 2),
    D(0.7),
    (x, y) => (mod(x, 6) < 2 && mod(y, 6) < 2 ? K : W),
    hatch(4, 0, 1, 1),
    (x, y) => (mod(x + 2 * y, 8) < 1 || mod(x - 2 * y, 8) < 1 ? K : W),
    D(0.42)
  ];
  function art(f, ph) {
    const ease = t => t * t * (3 - 2 * t);
    const lift = Math.round(14 * (f < 6 ? 0 : f < 18 ? ease((f - 6) / 12) : f < 30 ? 1 : f < 42 ? ease((42 - f) / 12) : 0));
    const at = (i, j, k, l) => [78 + (i - j) * 19, 29 + (i + j) * 9.5 + (3 - k) * 19 - l];
    const id = (i, j, k) => (i > 2 || j > 2 || k > 2 ? -1 : CUBE[k][j][i]);
    function face(pts, tone, dark) {
      poly(pts, dark ? (x, y) => (tone(x, y) === K || bay(x, y) < dark ? K : W) : tone);
      path(pts.concat([pts[0]]), K, 2);
      line(pts[0][0] + 1, pts[0][1] + 2, pts[1][0] - 1, pts[1][1] + 1, W);
    }
    function cube(i, j, k, l) {
      const n = CUBE[k][j][i], t = TEX[n], up = k < 2 ? id(i, j, k + 1) : -1;
      const hidden = up >= 0 && !(up === 6 && lift > 0);
      if (!hidden) face([at(i, j, k + 1, l), at(i + 1, j, k + 1, l), at(i + 1, j + 1, k + 1, l), at(i, j + 1, k + 1, l)], t, 0);
      if (id(i, j + 1, k) < 0) face([at(i, j + 1, k + 1, l), at(i + 1, j + 1, k + 1, l), at(i + 1, j + 1, k, l), at(i, j + 1, k, l)], t, 0.2);
      if (id(i + 1, j, k) < 0) face([at(i + 1, j + 1, k + 1, l), at(i + 1, j, k + 1, l), at(i + 1, j, k, l), at(i + 1, j + 1, k, l)], t, 0.48);
    }
    part(() => {
      for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (CUBE[k][j][i] !== 6) cube(i, j, k, 0);
    }, 3);
    // 浮き上がる木片は最後に重ねる
    part(() => {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (CUBE[2][j][i] === 6) cube(i, j, 2, lift);
    }, 3);
    if (lift > 7) for (const x of [54, 78, 98]) part(() => line(x, 51 - lift / 3 + (x === 78 ? 8 : 0), x, 55 + (x === 78 ? 8 : 0) - lift / 4, W, 2), 1);
    twinkle(f, 18, 30, 32, 8);
    twinkle(f, 24, 128, 26, 6);
    twinkle(f, 42, 82, 22, 9);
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
return play_soma_cube_puzzle_mono;
},
function(){
const appl_electric_pet_dryer_box_mono = (() => {
  // ペットを温風で乾かす丸窓の乾燥ハウス　12fps・48コマ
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
    const bob = Math.round(Math.sin(ph * 2));
    for (const x of [30, 110]) part(() => rr(x, 134, 16, 10, 3, D(0.8)), 2);
    part(() => {
      const top = bez([18, 56], [18, 22], [44, 12], [78, 12]).concat(bez([78, 12], [112, 12], [138, 22], [138, 56]));
      poly(top.concat([[138, 128], [132, 136], [24, 136], [18, 128]]), (x, y) => (bay(x, y) < clamp((x - 108) / 44) * 0.7 + clamp((y - 120) / 30) * 0.4 ? K : W));
    }, 3);
    arc(78, 56, 54, 38, 3.5, 4.4, D(0.5), 2);
    // 丸い透明窓
    part(() => ell(78, 62, 43, 43, D(0.45)), 2);
    part(() => ell(78, 62, 37, 37, W), 2);
    ell(78, 62, 36, 36, vg(62, 110, 0.0, 0.55));
    // 中の子犬
    part(() => ell(78, 89 + bob, 20, 13, orb(72, 82, 28, 20, 0, 0.6)), 2);
    for (const s of [-1, 1]) part(() => ell(78 + s * 9, 95 + bob, 6, 4.5, W), 1);
    part(() => ell(78, 63 + bob, 21, 19, orb(72, 56, 36, 32, 0, 0.45)), 2);
    const flap = Math.sin(ph * 4) * 2;
    for (const s of [-1, 1]) part(() => ell(78 + s * (21 + flap * 0.5), 61 + bob - flap * s * 0.5, 7.5, 15, D(0.78), s * (-0.35 - flap * 0.05)), 2);
    part(() => ell(78, 72 + bob, 11, 8, W), 1);
    const happy = f % 24 < 16;
    for (const s of [-1, 1]) {
      if (happy) arc(78 + s * 9, 63 + bob, 4, 4, 3.5, 5.9, K, 2);
      else { ell(78 + s * 9, 61 + bob, 3, 3.5, K); px(78 + s * 9 - 1, 59 + bob, W); }
    }
    ell(78, 69 + bob, 4, 3, K); px(77, 68 + bob, W);
    path([[72, 74 + bob], [75, 76 + bob], [78, 74 + bob], [81, 76 + bob], [84, 74 + bob]], K);
    part(() => ell(78, 79 + bob, 3.5, 3.5, D(0.5)), 1);
    // 温風の渦
    for (let i = 0; i < 3; i++) {
      const a = ph * 2 + i * Math.PI * 2 / 3;
      part(() => arc(78, 63, 30, 30, a, a + 1.0, W, 3), 1);
      part(() => ell(78 + Math.cos(a + 1.5) * 30, 63 + Math.sin(a + 1.5) * 30, 1.5, 1.5, W), 1);
    }
    arc(78, 62, 33, 33, 3.5, 4.2, W, 3);
    // 温風の吹き出し口と操作部
    part(() => rr(38, 112, 62, 17, 4, D(0.85)), 2);
    for (let x = 44; x < 96; x += 8) line(x + 3, 115, x, 125, W, 3);
    part(() => ell(119, 120, 10, 10, orb(116, 117, 12, 12, 0, 0.6)), 3);
    line(119, 120, 119 + Math.round(Math.cos(-2.2 + Math.sin(ph) * 0.8) * 8), 120 + Math.round(Math.sin(-2.2 + Math.sin(ph) * 0.8) * 8), K, 3);
    ell(29, 120, 3.5, 3.5, f % 16 < 8 ? K : W); arc(29, 120, 4.5, 4.5, 0, 6.3, K);
    twinkle(f, 14, 58, 40, 7);
    twinkle(f, 38, 132, 30, 7);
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
return appl_electric_pet_dryer_box_mono;
},
function(){
const stat_japanese_origami_case_mono = (() => {
  // 折り紙を綺麗にしまう透明な仕切りケース　12fps・48コマ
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

  const PAPERS = [
    D(0.85),
    (x, y) => (mod(x, 7) < 3 ? K : W),
    (x, y) => (mod(x, 6) < 2 && mod(y + (mod(x, 12) < 6 ? 0 : 3), 6) < 2 ? K : W),
    D(0.5),
    hatch(5, 1, 1, 2),
    (x, y) => (mod(y + Math.round(2 * Math.sin(x * 0.45)), 5) < 2 ? K : W),
    (x, y) => (bay(x, y) < 0.04 ? K : W)
  ].map(memo);
  function art(f, ph) {
    // 開いたふた
    part(() => poly([[30, 40], [46, 10], [144, 10], [130, 40]], (x, y) => (mod(x * 1 + y * 1, 23) < 2 ? K : bay(x, y) < 0.12 ? K : W)), 3);
    line(37, 36, 49, 14, K); line(50, 14, 138, 14, K);
    // 箱の奥と側面
    part(() => poly([[118, 66], [138, 46], [138, 120], [118, 144]], D(0.3)), 3);
    // 段になった七枚
    for (let i = 0; i < 7; i++) {
      const y = 26 + i * 10, x = 34 - i * 2.6;
      const w = Math.sin(ph * 2 - i * 0.8), k = Math.max(0, w) * 9;
      part(() => poly([[x, y], [x + 88 - k, y], [x + 93 - k * 0.3, y - 3 - k * 0.7], [x + 94, y + 9], [x + 92, y + 30], [x - 2, y + 30]], PAPERS[i]), 2);
      line(x + 1, y + 1, x + 87 - k, y + 1, i === 6 ? K : W);
      // めくれた角（裏は白）
      part(() => poly([[x + 88 - k, y], [x + 93 - k * 0.3, y - 3 - k * 0.7], [x + 94, y + 7 + k * 0.3]], W), 1);
    }
    // 透明な前面
    part(() => {
      for (let y = 100; y < 144; y++) for (let x = 14; x <= 118; x++) {
        const m = mod(x - y, 41);
        if (x === 14 || x === 118 || y === 100 || y === 143 || m < 3 || m === 7) px(x, y, W);
      }
    }, 1);
    line(14, 98, 118, 98, K, 2);
    line(19, 105, 19, 138, W, 3);
    path([[14, 143], [118, 143], [138, 120]], K, 3);
    // 色見本ラベル
    part(() => rr(44, 122, 44, 14, 3, W), 2);
    for (let i = 0; i < 5; i++) rect(49 + i * 7.4, 126, 5, 6, i % 2 ? D(0.5) : K);
    twinkle(f, 2, 26, 108, 8);
    twinkle(f, 18, 128, 16, 7);
    twinkle(f, 33, 108, 130, 6);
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
return stat_japanese_origami_case_mono;
},
function(){
const furn_tansu_chest_iron_mono = (() => {
  // 黒い飾り金具が重厚な階段なしの仙台箪笥　12fps・48コマ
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

  // 漆の木目
  const lacquer = memo((x, y) => {
    const w = mod(y + Math.round(2.5 * Math.sin(x * 0.07 + Math.floor(y / 17)) + Math.sin(x * 0.19)), 6);
    return w === 0 || bay(x, y) < 0.42 ? K : W;
  });
  // 白ふちの黒鉄金具
  function iron(draw) {
    part(() => { draw(); }, 2, K);
  }
  function plate(x, y, w, h) {
    part(() => rr(x, y, w, h, 3, W), 1);
    rr(x + 1, y + 1, w - 2, h - 2, 2, K);
    for (const [a, b] of [[x + 3, y + 3], [x + w - 4, y + 3], [x + 3, y + h - 4], [x + w - 4, y + h - 4]]) px(a, b, W);
  }
  function handle(x, y, w) {
    plate(x - w / 2 - 5, y - 4, 11, 9);
    plate(x + w / 2 - 5, y - 4, 11, 9);
    part(() => path(bez([x - w / 2, y], [x - w / 2, y + 11], [x + w / 2, y + 11], [x + w / 2, y]), K, 3), 1, W);
  }
  function art(f, ph) {
    for (const x of [22, 112]) part(() => rect(x, 132, 22, 11, D(0.82)), 2);
    part(() => poly([[18, 26], [28, 14], [128, 14], [138, 26]], D(0.55)), 2);
    line(30, 17, 125, 17, W, 2);
    part(() => rect(16, 26, 124, 108, lacquer), 3);
    line(17, 28, 138, 28, W);
    // 引き出しの枠
    for (const [x, y, w, h] of [[22, 33, 112, 42], [22, 80, 112, 23], [22, 108, 54, 21], [80, 108, 54, 21]]) {
      part(() => rect(x, y, w, h, lacquer), 2);
      line(x + 1, y + 1, x + w - 2, y + 1, W);
      line(x + 1, y + 1, x + 1, y + h - 2, W);
      line(x + 1, y + h - 1, x + w - 1, y + h - 1, K, 2);
    }
    // 角の透かし金具
    for (const [cx, cy, sx, sy] of [[17, 27, 1, 1], [138, 27, -1, 1], [17, 133, 1, -1], [138, 133, -1, -1]]) {
      part(() => poly([[cx, cy], [cx + 20 * sx, cy], [cx + 17 * sx, cy + 5 * sy], [cx + 9 * sx, cy + 7 * sy], [cx + 6 * sx, cy + 16 * sy], [cx, cy + 20 * sy]], K), 1, W);
      ell(cx + 5 * sx, cy + 4 * sy, 1.5, 1.5, W); px(cx + 13 * sx, cy + 3 * sy, W); px(cx + 3 * sx, cy + 12 * sy, W);
    }
    // 中央の丸い錠前
    part(() => {
      const p = [];
      for (let i = 0; i < 32; i++) {
        const a = i / 32 * Math.PI * 2, r = i % 4 === 0 ? 22 : i % 2 ? 17 : 19;
        p.push([78 + Math.cos(a) * r, 52 + Math.sin(a) * r]);
      }
      poly(p, K);
    }, 2, W);
    arc(78, 52, 13, 13, 0, Math.PI * 2, W);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ell(78 + Math.cos(a) * 8.5, 52 + Math.sin(a) * 8.5, 2, 2, W);
    }
    ell(78, 50, 3, 3, W); poly([[76, 51], [80, 51], [81, 58], [75, 58]], W);
    // 揺れる丸引手
    const sw = Math.sin(ph * 2) * 0.55;
    const rx = 78 + Math.sin(sw) * 13, ry = 66 + Math.cos(sw) * 13;
    part(() => arc(rx, ry, 9, 9, 0, Math.PI * 2, W, 4), 2);
    arc(rx, ry, 9, 9, 3.6, 4.6, D(0.5), 2);
    part(() => ell(78, 68, 4.5, 3.5, W), 2);
    handle(44, 52, 22); handle(112, 52, 22);
    handle(50, 89, 18); handle(106, 89, 18);
    handle(49, 116, 16); handle(107, 116, 16);
    plate(72, 84, 13, 13);
    ell(78, 89, 2, 2, W); rect(77, 90, 3, 4, W);
    twinkle(f, 3, rx - 6, ry - 6, 7);
    twinkle(f, 19, 25, 34, 6);
    twinkle(f, 34, 126, 20, 7);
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
return furn_tansu_chest_iron_mono;
},
function(){
const dev_pipe_inspection_camera_mono = (() => {
  // 長い黄色コイル線の先に光る管内カメラ機　12fps・48コマ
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

  const metal = (x, y) => (bay(x, y) < 0.18 ? K : W);
  function cable(p, f) {
    part(() => path(p, W, 7), 2);
    let d = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1], L = Math.hypot(ax, ay) || 1;
      for (let s = 9 - d; s < L; s += 9) {
        const x = p[i - 1][0] + ax * s / L, y = p[i - 1][1] + ay * s / L;
        line(x - ay / L * 2.5, y + ax / L * 2.5, x + ay / L * 2.5, y - ax / L * 2.5, D(0.5));
      }
      d = mod(d + L, 9);
    }
  }
  function art(f, ph) {
    // モニター
    part(() => line(108, 66, 108, 82, metal, 7), 2);
    part(() => rr(92, 80, 34, 7, 3, D(0.5)), 2);
    part(() => rr(76, 12, 63, 56, 6, metal), 3);
    part(() => rect(82, 19, 51, 39, K), 1);
    for (let x = 82; x < 133; x += 9) for (let y = 20; y < 58; y += 3) px(x, y, W);
    for (let y = 29; y < 58; y += 10) for (let x = 83; x < 133; x += 3) px(x, y, W);
    const wave = [];
    for (let x = 83; x <= 131; x += 1) {
      const u = mod(x - f * 2.25, 36);
      const y = 40 + (u < 4 ? -u * 3.4 : u < 9 ? -13.6 + (u - 4) * 4.8 : u < 13 ? 10.4 - (u - 9) * 2.6 : Math.sin(u * 0.55) * 2);
      wave.push([x, y]);
    }
    path(wave, W, 2);
    ell(84, 63, 2, 2, f % 12 < 6 ? K : W); arc(84, 63, 3, 3, 0, 6.3, K);
    for (const x of [116, 124, 132]) rect(x, 61, 5, 4, D(0.7));
    // リールの脚
    part(() => { line(48, 90, 23, 139, D(0.2), 7); line(48, 90, 73, 139, D(0.2), 7); line(19, 140, 80, 140, D(0.6), 6); }, 2);
    part(() => line(48, 90, 48, 36, metal, 6), 2);
    part(() => rr(34, 28, 30, 10, 4, D(0.7)), 2);
    // 赤い丸型リール
    part(() => ell(48, 90, 36, 36, D(0.68)), 3);
    ell(48, 90, 29, 29, K);
    ell(48, 90, 27, 27, W);
    for (let r = 25; r > 13; r -= 4) arc(48, 90, r, r, 0, Math.PI * 2, K);
    arc(48, 90, 23, 23, ph, ph + 1.2, D(0.5), 3);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 + Math.sin(ph) * 0.5;
      part(() => line(48, 90, 48 + Math.cos(a) * 30, 90 + Math.sin(a) * 30, D(0.68), 5), 1);
    }
    part(() => ell(48, 90, 11, 11, orb(45, 86, 14, 14, 0, 0.6)), 2);
    ell(48, 90, 3, 3, K);
    arc(48, 90, 33, 33, 3.5, 4.5, W, 2);
    // ケーブルと先端カメラ
    cable(bez([66, 118], [84, 145], [116, 140], [101, 118]), f);
    cable(bez([101, 118], [89, 100], [95, 90], [112, 100]), f);
    part(() => line(109, 98, 122, 107, cyl(104, 126, 0.05, 0.7), 15), 2);
    for (const k of [0, 4]) line(116 + k, 97 + k * 0.7, 107 + k, 110 + k * 0.7, K);
    part(() => ell(125, 111, 13, 13, D(0.75)), 2);
    ell(125, 111, 9, 9, W); ell(125, 111, 5.5, 5.5, K); rect(122, 108, 2, 2, W);
    const on = f % 24 < 16;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ell(125 + Math.cos(a) * 7.5, 111 + Math.sin(a) * 7.5, 1, 1, on ? K : D(0.5));
    }
    if (on) {
      const r = 17 + (f % 8) / 4;
      for (const a of [-0.5, 0.25, 1.0, 1.75]) part(() => line(125 + Math.cos(a) * r, 111 + Math.sin(a) * r, 125 + Math.cos(a) * (r + 3), 111 + Math.sin(a) * (r + 3), W, 2), 1);
    }
    twinkle(f, 0, 129, 107, 7);
    twinkle(f, 28, 30, 68, 7);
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
return dev_pipe_inspection_camera_mono;
},
function(){
const street_ski_lift_ticket_gate_mono = (() => {
  // スキー場入口で棒が回る黄色いリフト改札機　12fps・48コマ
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

  function flake(x, y, r) {
    part(() => {
      line(x - r, y, x + r, y, W); line(x, y - r, x, y + r, W);
      if (r > 2) { px(x - 2, y - 2, W); px(x + 2, y + 2, W); px(x + 2, y - 2, W); px(x - 2, y + 2, W); }
    }, 1);
  }
  function art(f, ph) {
    // 雪の山
    part(() => {
      ell(78, 132, 65, 12, W);
      ell(40, 127, 24, 10, W); ell(113, 129, 26, 9, W);
    }, 2);
    ell(84, 137, 52, 5, D(0.22));
    for (const [x, y] of [[26, 128], [40, 133], [100, 126], [122, 133], [70, 137]]) arc(x, y, 6, 3, 3.5, 5.9, D(0.5));
    // 受けポール
    part(() => rect(124, 70, 11, 57, cyl(124, 135, 0.05, 0.75)), 2);
    part(() => ell(129.5, 68, 8, 6, D(0.55)), 2);
    part(() => ell(129.5, 125, 11, 5, W), 2);
    // 改札の柱
    part(() => rr(30, 24, 38, 101, 9, cyl(30, 68, 0.03, 0.72)), 3);
    part(() => rr(27, 18, 44, 14, 7, D(0.3)), 2);
    part(() => ell(49, 17, 18, 5, W), 2);
    line(32, 30, 66, 30, K, 2);
    // 読み取りパネル
    const flash = f % 16 < 6;
    part(() => ell(49, 52, 15, 15, W), 2);
    ell(49, 52, 12, 12, flash ? D(0.2) : D(0.62));
    arc(49, 52, 8, 8, -0.7, 0.7, flash ? K : W, 2);
    arc(49, 52, 4, 4, -0.8, 0.8, flash ? K : W, 2);
    ell(45, 52, 2, 2, flash ? K : W);
    if (flash) for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.2;
      part(() => line(49 + Math.cos(a) * 19, 52 + Math.sin(a) * 19, 49 + Math.cos(a) * 23, 52 + Math.sin(a) * 23, W, 2), 1);
    }
    // 差込口と警告じま
    part(() => rect(37, 74, 24, 7, K), 1, W);
    line(41, 77, 56, 77, D(0.5));
    part(() => rect(32, 108, 34, 13, hatch(10, 1, 1, 5)), 2);
    line(36, 86, 36, 102, W, 2);
    // 三本の回転バー（一周で絵が揃う）
    const ease = t => t * t * (3 - 2 * t);
    const turn = ease(clamp((f - 4) / 32)) * Math.PI * 2;
    const hub = [72, 92];
    const bars = [0, 1, 2].map(i => {
      const a = turn + i * Math.PI * 2 / 3 + 0.25;
      return { z: Math.sin(a), x: hub[0] + 50 * (0.6 + 0.4 * Math.cos(a)), y: hub[1] + Math.sin(a) * 25 };
    }).sort((a, b) => a.z - b.z);
    part(() => rr(62, 80, 16, 24, 6, D(0.45)), 2);
    for (const b of bars) {
      part(() => line(hub[0], hub[1], b.x, b.y, b.z < -0.2 ? D(0.45) : W, 7), 2);
      line(hub[0] + 4, hub[1] + 1, b.x - 1, b.y + 1, D(b.z < -0.2 ? 0.7 : 0.3), 2);
      part(() => ell(b.x, b.y, 4.5, 4.5, D(0.6)), 2);
    }
    part(() => ell(hub[0], hub[1], 8, 8, orb(70, 89, 10, 10, 0, 0.7)), 2);
    // 舞う雪
    for (const [x, o, r] of [[18, 0, 4], [90, 18, 3], [112, 34, 4], [140, 8, 2], [76, 40, 2], [102, 2, 2]]) {
      const t = mod(f + o, 48);
      flake(x + Math.round(3 * Math.sin(t * Math.PI / 12)), 16 + t * 1.6, r);
    }
    twinkle(f, 12, 36, 38, 6);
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
return street_ski_lift_ticket_gate_mono;
},
function(){
const sci_seismic_wave_globe_mono = (() => {
  // 地震波のP波S波が地球を伝わる断面模型　12fps・48コマ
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

  // 断面の各点について震源からの道のりを前もって求める（核の中は速さが違う）
  const waveCells = (() => {
    const list = [], X = 82, CY = 81, sy = CY - 55;
    for (let y = sy - 2; y <= CY + 60; y++) {
      for (let x = X - 56; x <= X + 56; x++) {
        if (((x - X) / 55) ** 2 + ((y - CY) / 57) ** 2 > 1) continue;
        const core = ((x - X) / 28) ** 2 + ((y - CY) / 29) ** 2 <= 1 ? 1 : 0;
        const stripe = mod(Math.round(Math.atan2(x - X, y - sy) * 16), 2) ? K : W;
        list.push(x, y, core ? Math.hypot((x - X) * 1.45, y - sy) - 8 : Math.hypot(x - X, y - sy), core ? 0 : stripe);
      }
    }
    return list;
  })();
  // 動かない地球本体は最初の一回だけ描いて使い回す
  let globe = null;
  function drawGlobe() {
    const CX = 78, CY = 81;
    // 奥の半球の表面
    part(() => ell(63, CY, 55, 62, orb(50, 66, 62, 68, 0.45, 0.88)), 2);
    // 大陸
    for (const p of [
      [[15, 56], [21, 46], [30, 40], [34, 46], [28, 54], [31, 63], [23, 70], [20, 80], [13, 72]],
      [[13, 92], [23, 89], [30, 98], [25, 108], [27, 118], [19, 112]],
      [[33, 128], [44, 126], [52, 134], [44, 137]],
      [[34, 30], [45, 23], [56, 24], [48, 30], [40, 36]]]) {
      part(() => poly(p, (a, b) => (bay(a, b) < 0.1 ? K : W)), 1);
    }
    // 切り口
    part(() => ell(CX + 4, CY, 60, 62, W), 3);
    const X = CX + 4;
    ell(X, CY, 56, 58, D(0.55));
    ell(X, CY, 52, 54, D(0.34));
    ell(X, CY, 41, 43, D(0.55));
    arc(X, CY, 41, 43, 0, Math.PI * 2, K);
    ell(X, CY, 28, 29, K);
    ell(X, CY, 26, 27, D(0.2));
    ell(X, CY, 13, 14, K);
    ell(X, CY, 11, 12, orb(X - 4, CY - 4, 15, 16, 0, 0.45));
    globe = main.slice();
  }
  function art(f, ph) {
    if (globe) main.set(globe); else drawGlobe();
    const CY = 81, X = 82;
    // 震源から広がる波。核では向きと速さが変わる
    const sx = X, sy = CY - 55;
    const r0 = mod(f * 2.5, 120) + 6, r1 = mod(f * 2.5 + 60, 120) + 6;
    for (let k = 0; k < waveCells.length; k += 4) {
      const d = waveCells[k + 2], stripe = waveCells[k + 3];
      for (const r of [r0, r1]) {
        const e = d - r;
        if (e <= -13 || e >= 5) continue;
        const i = waveCells[k + 1] * S + waveCells[k];
        if (e > -2.8 && e < 2.8) cur[i] = W;
        else if (e > -5) cur[i] = K;
        else if (e < -9 && stripe) cur[i] = stripe;
      }
    }
    // 震源
    part(() => {
      const p = [];
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, r = i % 2 ? 4.5 : 9 + (f % 8 < 4 ? 2 : 0);
        p.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]);
      }
      poly(p, W);
    }, 2);
    ell(sx, sy, 3, 3, K);
    // 揺れのしるし
    const q = f % 8 < 4 ? 0 : 2;
    part(() => { path([[57 - q, 15], [62 - q, 19], [59 - q, 22], [64 - q, 24]], W, 2); path([[107 + q, 15], [102 + q, 19], [105 + q, 22], [100 + q, 24]], W, 2); }, 1);
    twinkle(f, 24, 24, 24, 6);
    twinkle(f, 40, 138, 132, 7);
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
return sci_seismic_wave_globe_mono;
}
]);
