window.pixelBatch("9821-mono",[
function(){
const fx_coin_shower_mono = (() => {
  // 降り注ぐ金貨　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  function ring(cx, cy, rx, ry, th, fill, ow) {
    const ix = Math.max(0.5, rx - th), iy = Math.max(0.5, ry - th);
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        const p = (x - cx) / (ix + 0.35), q = (y - cy) / (iy + 0.35);
        if (p * p + q * q <= 1) continue;
        add(x, y);
      }
    }
    commit(fill, ow);
  }
  // [横位置, 落下のずれ, 半径, 回転のずれ]
  const COINS = [[31, 0, 17, 0], [70, 32, 14, 1.9], [112, 14, 18, 3.7], [133, 38, 10, 0.8], [52, 20, 11, 2.6], [90, 44, 11, 4.4], [22, 26, 9, 5.2]];
  const EMBLEM = [[0, -1], [0.29, -0.33], [0.98, -0.31], [0.45, 0.17], [0.62, 0.88], [0, 0.48], [-0.62, 0.88], [-0.45, 0.17], [-0.98, -0.31], [-0.29, -0.33]];
  function coin(cx, cy, r, ang) {
    cx = Math.round(cx); cy = Math.round(cy);
    const c = Math.cos(ang), s = Math.sin(ang);
    const w = Math.max(2.5, r * Math.abs(c));
    const depth = Math.round(Math.abs(s) * r * 0.3) + 1, dir = s * c >= 0 ? 1 : -1;
    // ぎざぎざの側面
    for (let k = depth; k >= 1; k--) addEll(cx + k * dir, cy, w, r);
    commit((x, y) => (y % 3 === 0 ? W : K), 2);
    ell(cx, cy, w, r, ball(cx, cy, w + 2, r + 2, 0, 0.62), 1);
    if (w >= 7) {
      ring(cx, cy, w * 0.76, r * 0.76, 1.3, K, 0);
      const k = r * 0.52, sx = w / r;
      poly(EMBLEM.map(p => [cx + p[0] * k * sx + 1.5, cy + p[1] * k + 1.5]), K, 0);
      poly(EMBLEM.map(p => [cx + p[0] * k * sx, cy + p[1] * k]), W, 1);
      for (let q = 3.4; q < 4.5; q += 0.06) px(cx + Math.cos(q) * w * 0.88, cy + Math.sin(q) * r * 0.88, W);
    } else if (w >= 4) {
      line(cx - 1, cy - r * 0.55, cx - 1, cy + r * 0.55, 2, W, 1);
    }
  }
  function scene(t) {
    COINS.forEach(([x, ph, r, turn], i) => {
      const u = ((t + ph) % 48) / 48;
      const y = 30 + u * 98;
      if (u > 0.92) {
        spark(x, y - 2, (1 - u) * 100 + 2);
        return;
      }
      const rr = u < 0.1 ? r * (0.45 + u * 5.5) : r;
      // 落下の尾
      if (y - rr - 13 >= 10) {
        for (const [dx, len] of [[-0.5, 7], [0.45, 10]]) {
          line(x + dx * rr, y - rr - 4 - len, x + dx * rr, y - rr - 5, 1.5, W, 1);
        }
      }
      coin(x, y, rr, t / 48 * TAU * 2 + turn);
    });
    twinkle(t, 2, 14, 62, 7);
    twinkle(t, 14, 61, 18, 8);
    twinkle(t, 26, 139, 80, 6);
    twinkle(t, 36, 92, 70, 6);
    twinkle(t, 20, 40, 138, 5);
    twinkle(t, 44, 106, 136, 5);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_coin_shower_mono;
},
function(){
const fx_star_burst_yellow_mono = (() => {
  // 黄色い星弾け　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  function star(cx, cy, R, a, ow, shade) {
    if (R < 2) return;
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.5 : R;
      p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
    }
    poly(p, W, ow);
    if (R < 5) return;
    // 面ごとに明暗をつけて立体にする
    for (let i = 0; i < 10; i++) {
      const m = a - Math.PI / 2 + (i + 0.5) * Math.PI / 5;
      const lit = -0.6 * Math.cos(m) - 0.8 * Math.sin(m);
      const d = clamp((i % 2 ? 0.36 : 0.06) - lit * 0.22) * (shade === undefined ? 1 : shade);
      if (d > 0.04) poly([[cx, cy], p[i], p[(i + 1) % 10]], tone(d), 0);
    }
    for (let i = 0; i < 10; i += 2) {
      const q = a - Math.PI / 2 + i * Math.PI / 5;
      line(cx, cy, cx + (p[i][0] - cx) * 0.68, cy + (p[i][1] - cy) * 0.68, 1, Math.cos(q) + Math.sin(q) < -0.5 ? W : K, 0);
    }
    ell(cx - R * 0.14, cy - R * 0.22, R * 0.14, R * 0.1, W, 0);
  }
  function scene(t) {
    const cx = 78, cy = 79, beat = t % 16;
    // はじける瞬間の放射光
    if (beat < 7) {
      const r0 = 28 + beat * 5, len = 20 - beat * 2.4;
      for (let k = 0; k < 10; k++) {
        const q = k * TAU / 10 + TAU / 20 + Math.floor(t / 16) * 0.2;
        const at = (d, o) => [cx + Math.cos(q + o) * d, cy + Math.sin(q + o) * d];
        poly([at(r0, -0.07), at(r0 + len, 0), at(r0, 0.07)], W, 1.5);
      }
    }
    // 点線の衝撃波
    const wr = 24 + beat * 2.9;
    for (let k = 0; k < 40; k++) {
      if (beat > 10 && k % 2) continue;
      const q = k * TAU / 40;
      ell(cx + Math.cos(q) * wr, cy + Math.sin(q) * wr, beat < 6 ? 1.3 : 0.6, beat < 6 ? 1.3 : 0.6, K, 0);
    }
    // 16コマごとに放たれる星の輪（古いものほど外側）
    const waves = [0, 1, 2].map(w => ({ w, u: ((t + 5 + w * 16) % 48) / 48 })).sort((a, b) => b.u - a.u);
    for (const { w, u } of waves) {
      const d = 20 + (1 - (1 - u) * (1 - u)) * 40.5;
      const grow = u < 0.2 ? 0.45 + u * 2.75 : 1 - Math.max(0, u - 0.62) * 1.9;
      for (let k = 0; k < 5; k++) {
        const q = -TAU / 4 + w * TAU / 15 + k * TAU / 5 + u * 0.35;
        const R = [11.5, 9, 13][w] * grow;
        const x = cx + Math.cos(q) * d, y = cy + Math.sin(q) * d;
        star(x, y, R, u * TAU * 1.2 + k, 2);
      }
    }
    const pop = beat < 4 ? 25 + beat * 2.6 : beat < 9 ? 33 - (beat - 3) * 1.4 : 26 - Math.sin((beat - 9) / 7 * Math.PI) * 1.5;
    star(cx, cy + 2, pop, Math.sin(t / 48 * TAU) * 0.16, 3);
    twinkle(t, 1, 20, 28, 8);
    twinkle(t, 13, 137, 40, 7);
    twinkle(t, 25, 30, 132, 7);
    twinkle(t, 37, 126, 130, 8);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_star_burst_yellow_mono;
},
function(){
const fx_sleep_bubble_mono = (() => {
  // ふくらむ鼻ちょうちん　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  function zee(x, y, s) {
    if (s < 3) return;
    x = Math.round(x); y = Math.round(y);
    path([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], Math.max(2.5, s * 0.5), W, 2);
  }
  function scene(t) {
    // 30コマかけてふくらみ、18コマで少し縮む
    const b = t < 30 ? (1 - Math.cos(t / 30 * Math.PI)) / 2 : (1 + Math.cos((t - 30) / 18 * Math.PI)) / 2;
    const r = 35 + 16 * b, wob = Math.sin(t / 16 * TAU) * 1.3;
    const rx = r + wob, ry = r - wob;
    const ax = 20, ay = 140;
    const cx = ax + 0.64 * (r + 9), cy = ay - 0.77 * (r + 9);
    const back = Math.atan2(ay - cy, ax - cx);
    const edge = d => [cx + Math.cos(back + d) * rx * 0.96, cy + Math.sin(back + d) * ry * 0.96];
    addPoly([[ax, ay], edge(-0.42), edge(0), edge(0.42)]);
    addEll(cx, cy, rx, ry);
    commit((x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = Math.sqrt(u * u + v * v);
      const side = (u + v) * 0.707;
      if (d > 1) return mix(0.12, x, y);
      if (d > 0.9) return mix(side > 0.15 ? 0.72 : 0.3, x, y);
      if (d > 0.76) return mix(side > 0.15 ? 0.48 : 0.18, x, y);
      if (d > 0.56 && side > 0.05) return mix(0.25, x, y);
      return mix(side > -0.35 ? 0.12 : 0.06, x, y);
    }, 2.5);
    // 左上の大きな照りと、右下の反射
    const hx = cx - rx * 0.4, hy = cy - ry * 0.46;
    ell(hx, hy, rx * 0.24, ry * 0.16, W, 1);
    ell(cx - rx * 0.64, cy - ry * 0.12, rx * 0.07, ry * 0.11, W, 1);
    ell(cx - rx * 0.05, cy - ry * 0.68, 2.4, 2.4, W, 1);
    for (let q = 0.15; q < 1.25; q += 0.03) {
      const k = 0.68 + Math.sin((q - 0.15) / 1.1 * Math.PI) * 0.05;
      for (let j = 0; j < 3; j++) px(cx + Math.cos(q) * (rx * k - j), cy + Math.sin(q) * (ry * k - j), W);
    }
    // 鼻先のつけ根
    ell(ax + 1, ay - 1, 3.5, 3, tone(0.5), 1.5);
    // 昇っていく「Z」
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16 + 10) % 48) / 48;
      const s = (4.5 + u * 5) * Math.min(1, u * 5 + 0.35) * (u > 0.9 ? (1 - u) * 8 + 0.2 : 1);
      zee(100 + u * 30 + Math.sin(u * TAU) * 3, 72 - u * 52, s);
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_sleep_bubble_mono;
},
function(){
const fx_dizzy_stars_mono = (() => {
  // 気絶の回転星　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  function star(cx, cy, R, a, ow, shade) {
    if (R < 2) return;
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.5 : R;
      p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
    }
    poly(p, W, ow);
    if (R < 5) return;
    // 面ごとに明暗をつけて立体にする
    for (let i = 0; i < 10; i++) {
      const m = a - Math.PI / 2 + (i + 0.5) * Math.PI / 5;
      const lit = -0.6 * Math.cos(m) - 0.8 * Math.sin(m);
      const d = clamp((i % 2 ? 0.36 : 0.06) - lit * 0.22) * (shade === undefined ? 1 : shade);
      if (d > 0.04) poly([[cx, cy], p[i], p[(i + 1) % 10]], tone(d), 0);
    }
    for (let i = 0; i < 10; i += 2) {
      const q = a - Math.PI / 2 + i * Math.PI / 5;
      line(cx, cy, cx + (p[i][0] - cx) * 0.68, cy + (p[i][1] - cy) * 0.68, 1, Math.cos(q) + Math.sin(q) < -0.5 ? W : K, 0);
    }
    ell(cx - R * 0.14, cy - R * 0.22, R * 0.14, R * 0.1, W, 0);
  }
  const CX = 78, CY = 62, RX = 46, RY = 20;
  function orbit(from, to) {
    const p = [];
    for (let i = 0; i <= 40; i++) {
      const a = from + (to - from) * i / 40;
      p.push([CX + Math.cos(a) * RX, CY + Math.sin(a) * RY]);
    }
    path(p, 4, (x, y) => (y > CY + 3 ? mix(0.12, x, y) : W), 1.5);
  }
  function scene(t) {
    const stars = [0, 1, 2].map(k => t / 48 * TAU + k * TAU / 3 + 0.5);
    function one(a) {
      const s = Math.sin(a);
      // 軌道に残る光の粒
      for (let j = 3; j >= 1; j--) {
        const q = a - 0.3 - j * 0.19;
        ell(CX + Math.cos(q) * RX, CY + Math.sin(q) * RY - (j % 2) * 4, 3.4 - j * 0.6, 3.4 - j * 0.6, W, 1.5);
      }
      star(CX + Math.cos(a) * RX, CY + s * RY - 2, 16 + s * 4, t / 48 * TAU * 3 / 5 + Math.sin(a) * 0.15, 2.5, s < 0 ? 1.5 : 1);
    }
    orbit(Math.PI, TAU);
    stars.filter(a => Math.sin(a) < 0).forEach(one);
    // ぐるぐる目の渦
    const spin = -t / 48 * TAU * 2, p = [];
    for (let i = 0; i <= 110; i++) {
      const u = i / 110, a = u * TAU * 2.3 + spin;
      p.push([CX + Math.cos(a) * u * 26, 118 + Math.sin(a) * u * 19]);
    }
    path(p, 4.5, (x, y) => mix(Math.hypot(x - CX, (y - 118) * 1.35) > 17 ? 0.25 : 0, x, y), 2);
    orbit(0, Math.PI);
    stars.filter(a => Math.sin(a) >= 0).sort((a, b) => Math.sin(a) - Math.sin(b)).forEach(one);
    twinkle(t, 0, 26, 24, 8);
    twinkle(t, 12, 82, 17, 7);
    twinkle(t, 24, 132, 30, 8);
    twinkle(t, 36, 30, 112, 7);
    twinkle(t, 6, 127, 116, 7);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_dizzy_stars_mono;
},
function(){
const fx_water_rings_mono = (() => {
  // 広がる水面波紋　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const CX = 78, CY = 100;
  // 波の輪。上側は白く光り、下側は網点の影
  function wave(u, rx, th) {
    const ry = rx * 0.46, ix = rx - th, iy = ry - th * 0.6;
    const cut = u > 0.66 ? (u - 0.66) * 2.5 : 0;
    for (let y = Math.floor(CY - ry - 1); y <= CY + ry + 1; y++) {
      for (let x = Math.floor(CX - rx - 1); x <= CX + rx + 1; x++) {
        const dx = x - CX, dy = y - CY;
        if (Math.hypot(dx / rx, dy / ry) > 1) continue;
        if (ix > 0 && iy > 0 && Math.hypot(dx / ix, dy / iy) < 1) continue;
        const a = Math.atan2(dy / ry, dx / rx) / TAU + 0.53;
        if (cut > 0 && (a * 12) % 1 < cut) continue;
        add(x, y);
      }
    }
    commit((x, y) => {
      const dx = x - CX, dy = y - CY;
      const o = Math.hypot(dx / rx, dy / ry);
      const deep = (1 - o) / (th / rx);
      if (dy > 0) return deep < 0.34 ? mix(0.55, x, y) : deep < 0.62 ? mix(0.2, x, y) : W;
      return deep > 0.68 ? mix(0.45, x, y) : W;
    }, 1.6);
  }
  function drop(x, y, r) {
    addPoly([[x, y - r * 2.3], [x + r * 0.92, y - r * 0.4], [x - r * 0.92, y - r * 0.4]]);
    addEll(x, y, r, r);
    commit(ball(x, y, r + 2, r + 3, 0, 0.7), 2);
    line(x - r * 0.5, y - r * 0.4, x - r * 0.2, y - r * 1.1, 1.6, W, 0);
  }
  function scene(t) {
    const rings = [0, 1].map(k => ((t - 12 - k * 24 + 96) % 48) / 48).sort((a, b) => b - a);
    for (const u of rings) {
      const rx = 11 + u * 55;
      wave(u, rx, Math.max(3, 9 - u * 7));
      if (rx > 24) wave(u, rx * 0.68, Math.max(2, 5 - u * 4));
    }
    const d = t % 24;
    if (d < 12) {
      const v = d / 12, y = 30 + v * v * 66;
      drop(CX, y, 7);
      if (d > 3) {
        for (const [dx, len] of [[-6, 9], [0, 13], [6, 9]]) line(CX + dx, y - 22 - len, CX + dx, y - 22, 1.5, W, 1);
      }
      ell(CX, CY + 1, 5 + v * 4, 2 + v * 2, tone(0.5), 1.5);
    } else {
      const v = (d - 12) / 12, h = Math.sin(Math.min(1, v * 1.5) * Math.PI);
      if (h > 0.05) {
        poly([[CX - 14, CY + 2], [CX - 8, CY - 5 - h * 4], [CX - 4, CY - 2], [CX - 2, CY - 6 - h * 22], [CX + 2, CY - 6 - h * 22],
          [CX + 4, CY - 2], [CX + 8, CY - 5 - h * 4], [CX + 14, CY + 2], [CX, CY + 5]], grad(CX, CY - 26, CX, CY + 5, 0, 0.5), 2);
        ell(CX, CY - 12 - h * 24, 4.5 * (1 - v) + 1.5, 4.5 * (1 - v) + 1.5, W, 2);
      }
      for (const [sx, up] of [[-34, 22], [-19, 36], [21, 32], [36, 20]]) {
        const x = CX + sx * (0.25 + v * 0.8), y = CY - 4 - Math.sin(v * Math.PI * 0.94) * up;
        drop(x, y, 4 - v * 2);
      }
    }
    twinkle(t, 4, 28, 58, 7);
    twinkle(t, 20, 130, 50, 8);
    twinkle(t, 34, 44, 38, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_water_rings_mono;
},
function(){
const fx_cherry_petals_mono = (() => {
  // 舞い散る桜吹雪　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const PETAL = [[0, 1], [-0.4, 0.74], [-0.7, 0.26], [-0.78, -0.3], [-0.62, -0.72], [-0.34, -0.98], [-0.13, -0.84], [0, -0.52],
    [0.13, -0.84], [0.34, -0.98], [0.62, -0.72], [0.78, -0.3], [0.7, 0.26], [0.4, 0.74]];
  function petal(x, y, R, a, flip) {
    const front = Math.cos(flip) >= 0;
    const sx = R * Math.max(0.46, Math.abs(Math.cos(flip))), c = Math.cos(a), s = Math.sin(a);
    const at = (u, v) => [x + u * sx * c - v * R * s, y + u * sx * s + v * R * c];
    poly(PETAL.map(p => at(p[0], p[1])), (X, Y) => {
      const dx = X - x, dy = Y - y;
      const u = (dx * c + dy * s) / sx, v = (dy * c - dx * s) / R;
      if (!front) return mix(v > 0.3 ? 0.5 : u > 0.15 ? 0.3 : 0.18, X, Y);
      if (v > 0.58) return mix(0.44, X, Y);
      if (v > 0.28) return mix(0.19, X, Y);
      return mix(u > 0.4 ? 0.12 : 0, X, Y);
    }, 2);
    if (R < 10) return;
    const vein = front ? K : W;
    const from = at(0, 0.74);
    for (const [u, v] of [[0, -0.3], [-0.36, -0.16], [0.36, -0.16]]) {
      const to = at(u, v);
      line(from[0], from[1], to[0], to[1], 1, vein, 0);
    }
    const h0 = at(-0.54, -0.52), h1 = at(-0.56, -0.06);
    line(h0[0], h0[1], h1[0], h1[1], 2, W, 0);
  }
  function scene(t) {
    // 春風の筋
    [[12, 40, 0], [50, 122, 16], [74, 16, 32]].forEach(([x0, y0, ph]) => {
      const u = ((t + ph) % 48) / 48;
      for (let i = 0; i < 26; i++) {
        const q = u * 40 + i * 1.4;
        const head = Math.sin(Math.min(1, u * 1.1) * Math.PI) * 26;
        if (i > head || i % 7 > 4) continue;
        px(x0 + q * 0.9, y0 + q * 0.28 + Math.sin(q / 9) * 4, K);
        px(x0 + q * 0.9, y0 + q * 0.28 + Math.sin(q / 9) * 4 + 1, K);
      }
    });
    const drift = (ox, oy) => {
      const x = 18 + (ox + t * 2.5) % 120, y = 18 + (oy + t * 2.5) % 120;
      return [x, y, Math.min(x - 18, 138 - x, y - 18, 138 - y)];
    };
    for (const [ox, oy] of [[14, 30], [76, 58], [92, 108], [34, 104]]) {
      const [x, y, e] = drift(ox, oy);
      if (e < 2) continue;
      ell(x, y, 3.4, Math.abs(Math.sin((t + ox) / 12 * Math.PI)) * 2 + 1, tone(0.2), 1.5);
    }
    const q = t / 48 * TAU;
    [[8, 76], [44, 16], [68, 98], [104, 40], [42, 56]].forEach(([ox, oy], i) => {
      const [x, y, e] = drift(ox, oy);
      const k = Math.min(1, 0.26 + e / 24) * (i % 2 ? 0.9 : 1.02);
      petal(x + Math.sin(q * 2 + i * 1.9) * 2.5, y + Math.cos(q * 2 + i) * 2, 19.5 * k,
        -0.75 + Math.sin(q * 2 + i * 1.7) * 0.8 + i * 0.55, q * 2 + i * 1.3);
    });
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_cherry_petals_mono;
},
function(){
const bld_red_roof_house_mono = (() => {
  // 赤い屋根の小さな家　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  function ring(cx, cy, rx, ry, th, fill, ow) {
    const ix = Math.max(0.5, rx - th), iy = Math.max(0.5, ry - th);
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        const p = (x - cx) / (ix + 0.35), q = (y - cy) / (iy + 0.35);
        if (p * p + q * q <= 1) continue;
        add(x, y);
      }
    }
    commit(fill, ow);
  }
  // 赤い屋根のうろこ瓦
  function tiles(x, y) {
    const row = Math.floor((y - 40) / 8), ry = (y - 40) - row * 8;
    const lx = (x + (row & 1) * 6) % 12;
    const arc = [4, 5, 6, 7, 7, 7, 7, 7, 7, 6, 5, 4][lx];
    if (ry >= arc || (lx === 0 && ry < 4)) return K;
    if (ry === arc - 1 && lx > 2 && lx < 9) return W;
    return mix(ry < 2 ? 0.75 : lx < 5 ? 0.38 : 0.56, x, y);
  }
  function bush(cx, cy) {
    blob([[cx - 6, cy + 2, 6], [cx, cy - 3, 8], [cx + 6, cy + 2, 6]], (x, y) => {
      const leaf = ((x + (y % 8 < 4 ? 0 : 3)) % 6);
      if (y % 4 === 2 && leaf < 3) return K;
      if (y % 4 === 1 && leaf === 1) return W;
      return mix(clamp(0.18 + (x - cx) / 30 + (y - cy) / 20), x, y);
    }, 2);
  }
  function house() {
    // 煙突
    rect(100, 34, 16, 36, (x, y) => {
      const row = Math.floor(y / 5);
      if (y % 5 === 0 || (x + (row & 1) * 4) % 8 === 0) return K;
      return mix(x > 109 ? 0.5 : 0.19, x, y);
    }, 2);
    rect(97, 28, 22, 7, grad(97, 28, 119, 35, 0, 0.45), 2);
    // 側面の壁
    poly([[76, 86], [134, 86], [134, 128], [76, 134]], (x, y) => {
      if (y < 96) return mix(0.5, x, y);
      return mix(x % 9 === 0 && y % 3 === 0 ? 1 : 0.12, x, y);
    }, 2);
    // 屋根の斜面
    poly([[52, 40], [112, 40], [142, 89], [86, 92]], tiles, 2);
    line(53, 41, 111, 41, 3, W, 1);
    // 正面の白い壁
    poly([[22, 88], [52, 52], [84, 90], [84, 134], [22, 134]], (x, y) => {
      const eave = 61 + Math.abs(x - 52) * 1.16;
      if (y < eave) return mix(0.3, x, y);
      if ((x * 7 + y * 13) % 53 === 0) return K;
      return x > 79 ? mix(0.19, x, y) : W;
    }, 2);
    // 切妻の屋根板
    poly([[11, 90], [52, 40], [93, 90], [85, 96], [52, 56], [19, 96]], (x, y) => {
      const top = 40 + Math.abs(x - 52) * 1.22;
      if (y - top < 2.5) return mix(0.5, x, y);
      if (y - top < 5) return W;
      return mix((x + (x < 52 ? y : -y) + 200) % 9 === 0 ? 1 : 0.75, x, y);
    }, 2);
    // 丸窓
    ell(52, 77, 12, 12, grad(44, 68, 62, 88, 0.05, 0.6), 2);
    ring(52, 77, 9, 9, 1, K, 0);
    ell(52, 77, 8, 8, grad(46, 70, 58, 84, 0.25, 0.85), 0);
    rect(51, 69, 3, 17, W, 0);
    rect(44, 76, 17, 3, W, 0);
    line(46, 74, 49, 71, 1, W, 0);
    // 青いドア
    addEll(52, 109, 14, 12); addPoly([[38, 109], [66, 109], [66, 134], [38, 134]]);
    commit(W, 2);
    addEll(52, 110, 11, 10); addPoly([[41, 110], [63, 110], [63, 134], [41, 134]]);
    commit((x, y) => {
      if ((x - 41) % 6 === 5) return K;
      if ((x - 41) % 6 === 0) return mix(0.25, x, y);
      return mix(0.5, x, y);
    }, 1.5);
    ell(52, 111, 4.5, 4.5, grad(49, 108, 55, 115, 0, 0.5), 1.5);
    rect(52, 107, 1, 9, K, 0);
    ell(58, 122, 2.2, 2.2, W, 1.5);
    rect(34, 134, 36, 5, grad(34, 134, 34, 139, 0, 0.5), 2);
    // 側面の窓
    rect(94, 97, 32, 25, W, 2);
    // 花箱
    rect(91, 122, 38, 9, (x, y) => (y === 125 || x % 10 === 0 ? K : mix(0.5, x, y)), 2);
    // 基礎の石
    poly([[84, 131], [134, 126], [134, 134], [84, 140]], (x, y) => (x % 11 === 0 ? K : mix(0.4, x, y)), 2);
    bush(23, 131);
    bush(133, 130);
    // 地面の草
    for (let x = 14; x < 144; x += 5) {
      line(x, 142, x + ((x % 3) - 1), 139 - (x % 4), 1.4, K, 0);
    }
    line(14, 143, 142, 143, 1.6, K, 0);
  }
  function scene(t) {
    // 煙突の白い煙
    const puffs = [0, 1, 2].map(k => ((t + k * 16 + 4) % 48) / 48).sort((a, b) => b - a);
    for (const u of puffs) {
      const x = 108 + u * 24 + Math.sin(u * TAU) * 3, y = 25 - u * 8;
      const r = 2 + Math.sin(u * Math.PI * 0.86) * 5.5;
      blob([[x - r * 0.5, y + r * 0.2, r * 0.75], [x + r * 0.35, y - r * 0.2, r], [x + r * 0.9, y + r * 0.35, r * 0.6]],
        ball(x - 1, y - 1, r * 1.7, r * 1.3, 0, 0.5), 1.8);
    }
    layer("house", house);
    // 窓ガラスと流れる照り返し
    const sweep = (t % 24) * 3 + 82;
    rect(97, 100, 26, 19, (x, y) => {
      if (Math.abs(x - 110) < 2 || Math.abs(y - 109) < 2) return W;
      const d = x + (y - 100) * 0.6 - sweep;
      if (d >= 0 && d < 5) return W;
      if (d >= 8 && d < 10) return W;
      return mix(0.75 - (y - 100) * 0.022, x, y);
    }, 1.5);
    // 揺れる花
    for (let i = 0; i < 5; i++) {
      const sw = Math.round(Math.sin(t / 24 * TAU + i * 1.3) * 1.6);
      const x = 96 + i * 7 + sw, y = 118 - (i % 2) * 3;
      line(96 + i * 7, 123, x, y, 1.6, K, 0);
      blob([[x - 2.6, y, 2], [x + 2.6, y, 2], [x, y - 2.6, 2], [x, y + 2.6, 2]], i % 2 ? tone(0.25) : W, 1.4);
      rect(x - 1, y - 1, 3, 3, K, 0);
    }
    twinkle(t, 10, 130, 60, 6);
    twinkle(t, 34, 22, 48, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_red_roof_house_mono;
},
function(){
const bld_blue_roof_house_mono = (() => {
  // 青い屋根の小さな家　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  // 青い屋根の板瓦（段ごとの横じま）
  function shingle(x, y) {
    const row = Math.floor((y - 42) / 7), ry = (y - 42) - row * 7;
    const lx = (x + (row & 1) * 5) % 10;
    if (ry === 6) return K;
    if (ry === 0) return W;
    if (lx === 0) return K;
    return mix(ry >= 4 ? 0.5 : x > 112 ? 0.5 : 0.25, x, y);
  }
  function shutter(x) {
    rect(x, 94, 7, 21, (X, y) => (y % 4 === 1 ? K : y % 4 === 2 ? W : mix(0.5, X, y)), 1.8);
  }
  function house() {
    // 壁
    rect(20, 87, 117, 44, (x, y) => {
      if (y < 92) return mix(0.5, x, y);
      if (y % 9 === 0 && (x >> 2) % 3 !== 0) return K;
      return mix(x > 128 ? 0.25 : 0.06, x, y);
    }, 2);
    // 石の土台
    rect(15, 131, 127, 10, (x, y) => {
      const row = y < 136 ? 0 : 1;
      if (y === 136 || (x + row * 7) % 15 === 0) return K;
      return mix(y === 132 || y === 137 ? 0 : 0.38, x, y);
    }, 2);
    // 屋根
    poly([[40, 44], [116, 44], [143, 83], [13, 83]], shingle, 2);
    rect(36, 39, 85, 6, (x, y) => (x % 12 === 0 ? K : y > 42 ? mix(0.38, x, y) : W), 2);
    rect(12, 83, 133, 5, grad(12, 83, 12, 88, 0, 0.38), 2);
    // 屋根窓
    poly([[60, 68], [78, 53], [96, 68], [96, 83], [60, 83]], (x, y) => mix(x > 90 ? 0.25 : 0, x, y), 2);
    poly([[52, 68], [78, 44], [104, 68], [99, 73], [78, 55], [57, 73]], (x, y) => {
      const top = 44 + Math.abs(x - 78) * 0.92;
      if (y - top < 2) return W;
      return mix(0.75, x, y);
    }, 2);
    // 扉
    addEll(78, 109, 14, 13); addPoly([[64, 109], [92, 109], [92, 132], [64, 132]]);
    commit(W, 2);
    addEll(78, 110, 10, 10); addPoly([[68, 110], [88, 110], [88, 132], [68, 132]]);
    commit((x, y) => ((x - 68) % 7 === 0 ? K : (x - 68) % 7 === 1 ? W : mix(0.62, x, y)), 1.5);
    ell(78, 109, 4, 4, W, 1.8);
    rect(78, 105, 1, 9, K, 0);
    rect(74, 109, 9, 1, K, 0);
    ell(84, 120, 2, 2, W, 1.5);
    rect(63, 132, 31, 5, grad(63, 132, 63, 137, 0, 0.25), 2);
    // 窓の鎧戸と窓枠
    for (const x of [32, 104]) {
      shutter(x - 8);
      shutter(x + 22);
      rect(x, 93, 21, 23, W, 2);
    }
    // 足元の草
    for (const cx of [17, 139]) {
      for (let i = -3; i <= 3; i++) line(cx + i, 141, cx + i * 2.4, 131 + Math.abs(i) * 1.6, 1.4, W, 1);
    }
  }
  function scene(t) {
    layer("house", house);
    const glow = (Math.sin(t / 24 * TAU) + 1) / 2;
    // 屋根窓の明かり
    ell(78, 71, 8, 8, W, 2);
    ell(78, 71, 6, 6, tone(0.38 - glow * 0.38), 0);
    rect(78, 65, 1, 13, K, 0);
    rect(72, 71, 13, 1, K, 0);
    for (const x of [32, 104]) {
      const cx = x + 10;
      rect(x + 3, 96, 15, 17, (X, y) => {
        const d = Math.hypot((X - cx) / 9, (y - 104) / 10);
        return mix(clamp((d - 0.25) * (0.95 - glow * 0.75)), X, y);
      }, 1);
      rect(cx, 96, 1, 17, K, 0);
      rect(x + 3, 104, 15, 1, K, 0);
      // 花箱と揺れる花
      rect(x - 4, 118, 29, 8, (X, y) => (y === 121 || X % 9 === 0 ? K : mix(0.5, X, y)), 2);
      for (let i = 0; i < 4; i++) {
        const sw = Math.round(Math.sin(t / 24 * TAU + i * 1.4 + x) * 1.7);
        const fx = x - 1 + i * 8 + sw, fy = 115 - (i % 2) * 3;
        line(x - 1 + i * 8, 118, fx, fy, 1.6, K, 0);
        blob([[fx - 2.4, fy, 2], [fx + 2.4, fy, 2], [fx, fy - 2.4, 2], [fx, fy + 2.4, 2]], i % 2 ? tone(0.31) : W, 1.4);
        rect(fx - 1, fy - 1, 2, 2, K, 0);
      }
    }
    // 屋根の上のカモメ
    const bob = (t % 24) < 12 ? 0 : 1, peck = t >= 28 && t < 38 ? 4 : 0;
    line(105, 33, 105, 39, 1.6, W, 1); line(112, 33, 112, 39, 1.6, W, 1);
    poly([[90, 20 + bob], [102, 24 + bob], [100, 32 + bob], [94, 27 + bob]], tone(0.5), 1.8);
    ell(108, 28 + bob, 11, 7, ball(108, 27, 13, 9, 0, 0.5), 2);
    ell(118, 21 + bob + peck, 6, 5.5, W, 2);
    poly([[123, 20 + bob + peck], [131, 23 + bob + peck], [123, 24 + bob + peck]], tone(0.38), 1.6);
    rect(119, 19 + bob + peck, 2, 2, K, 0);
    path([[99, 27 + bob], [105, 30 + bob], [114, 29 + bob]], 1.5, K, 0);
    twinkle(t, 6, 34, 32, 7);
    twinkle(t, 30, 136, 55, 7);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_blue_roof_house_mono;
},
function(){
const bld_wooden_windmill_mono = (() => {
  // 木造の水車小屋　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  const WX = 104, WY = 95;
  // 縦張りの板壁
  function planks(x, y) {
    const i = (x - 18) % 9;
    if (i === 0) return K;
    if (i === 1) return W;
    if ((x * 5 + y) % 23 < 3 && i === 5) return K;
    return mix(x > 70 ? 0.5 : 0.25, x, y);
  }
  function hut() {
    poly([[19, 72], [50, 40], [84, 72], [84, 126], [19, 126]], planks, 2);
    rect(19, 74, 66, 4, (x, y) => mix(0.75, x, y), 1);
    // 屋根
    poly([[9, 76], [50, 30], [95, 76], [87, 84], [50, 45], [17, 84]], (x, y) => {
      const left = x < 50;
      const top = left ? 30 + (50 - x) * 1.12 : 30 + (x - 50) * 1.02;
      if (y - top < 2.5) return W;
      const s = (x + (left ? y : -y) + 400) % 8;
      if (s === 0) return K;
      if (s === 1) return mix(0.25, x, y);
      return mix(left ? 0.5 : 0.75, x, y);
    }, 2);
    // 棟の飾り
    rect(47, 25, 7, 8, grad(47, 25, 54, 33, 0, 0.6), 2);
    // 丸い明かり取り
    ell(50, 61, 9, 9, grad(43, 54, 57, 68, 0, 0.5), 2);
    ell(50, 61, 5.5, 5.5, tone(0.88), 1);
    rect(50, 55, 1, 13, W, 0);
    rect(44, 61, 13, 1, W, 0);
    // アーチの扉
    addEll(39, 99, 13, 11); addPoly([[26, 99], [52, 99], [52, 126], [26, 126]]);
    commit(grad(26, 90, 52, 110, 0, 0.4), 2);
    addEll(39, 100, 10, 9); addPoly([[29, 100], [49, 100], [49, 126], [29, 126]]);
    commit((x, y) => ((x - 29) % 5 === 0 ? K : mix(0.75, x, y)), 1.5);
    rect(29, 104, 20, 3, (x, y) => (x % 5 === 2 && y === 105 ? W : K), 0);
    rect(29, 118, 20, 3, (x, y) => (x % 5 === 2 && y === 119 ? W : K), 0);
    ell(45, 112, 2, 2, W, 1);
    // 窓の枠
    rect(57, 90, 21, 20, grad(57, 90, 78, 110, 0, 0.45), 2);
    rect(54, 110, 27, 4, W, 2);
    // 石の基礎
    rect(15, 125, 72, 10, (x, y) => {
      const row = y < 130 ? 0 : 1;
      if (y === 130 || (x + row * 6) % 13 === 0) return K;
      return mix(y === 126 || y === 131 ? 0.06 : 0.44, x, y);
    }, 2);
    // 車軸の梁
    line(78, WY, WX, WY, 8, tone(0.5), 2);
  }
  function wheelBig(a) {
    // 水受けの羽根板
    for (let k = 0; k < 8; k++) {
      const q = a + k * TAU / 8, c = Math.cos(q), s = Math.sin(q);
      const at = (r, o) => [WX + c * r - s * o, WY + s * r + c * o];
      poly([at(30, -6), at(41, -6), at(41, 6), at(30, 6)], tone(s > 0.4 ? 0.62 : s < -0.4 ? 0.12 : 0.35), 2);
      const e0 = at(37.5, -4), e1 = at(37.5, 4);
      line(e0[0], e0[1], e1[0], e1[1], 1.4, K, 0);
    }
    ell(WX, WY, 33, 33, (x, y) => {
      const d = Math.hypot(x - WX, y - WY), lit = -(x - WX) * 0.6 - (y - WY) * 0.8;
      if (d > 31.5) return lit > 6 ? W : mix(0.62, x, y);
      if (d > 25.5) {
        if (d < 27) return K;
        return mix(lit > 14 ? 0 : lit > -8 ? 0.25 : 0.5, x, y);
      }
      return mix(0.9, x, y);
    }, 2);
    // 腕木
    for (let k = 0; k < 8; k++) {
      const q = a + k * TAU / 8 + TAU / 16;
      line(WX, WY, WX + Math.cos(q) * 26, WY + Math.sin(q) * 26, 4, Math.sin(q) < 0.2 ? W : tone(0.25), 1.5);
      px(WX + Math.cos(q) * 29, WY + Math.sin(q) * 29, K);
    }
    ell(WX, WY, 9, 9, ball(WX, WY, 10, 10, 0, 0.75), 2);
    ell(WX, WY, 3.5, 3.5, K, 0);
    px(WX - 1, WY - 1, W);
  }
  function water(t) {
    const top = x => 131 + Math.round(Math.sin((x - t * 2) / 24 * TAU) * 1.8);
    addPoly([[12, 133], [144, 133], [140, 145], [16, 145]]);
    for (let x = 12; x <= 144; x++) for (let y = top(x); y < 134; y++) add(x, y);
    commit((x, y) => {
      const h = y - top(x);
      if (h < 2) return W;
      if (h === 2) return K;
      const flow = (((x - t * 2 + (y % 7) * 11) % 24) + 24) % 24;
      if (y % 4 === 1 && flow < 10) return W;
      return mix(y > 141 ? 0.75 : 0.5, x, y);
    }, 2);
  }
  function scene(t) {
    layer("hut", hut);
    // 灯る窓
    const g2 = (Math.sin(t / 24 * TAU) + 1) / 2;
    rect(60, 93, 15, 14, (x, y) => mix(clamp((Math.hypot(x - 67, y - 100) / 10 - 0.2) * (0.8 - g2 * 0.6)), x, y), 1.5);
    rect(67, 93, 1, 14, K, 0);
    rect(60, 99, 15, 1, K, 0);
    wheelBig(t / 48 * Math.PI);
    water(t);
    // 水車が跳ね上げるしぶき
    for (let i = 0; i < 8; i++) {
      const u = ((t + i * 3) % 12) / 12, dir = i % 2 ? 1 : -1;
      const x = WX + dir * (8 + u * (14 + (i % 3) * 6));
      const y = 134 - Math.sin(u * Math.PI) * (9 + (i % 4) * 3);
      const r = u < 0.65 ? 2.2 : 1.2;
      ell(x, y, r, r, W, 1.5);
    }
    // 岸の石と草
    blob([[17, 135, 7], [26, 138, 5]], ball(19, 133, 12, 9, 0, 0.62), 2);
    const sw = Math.round(Math.sin(t / 24 * TAU) * 1.5);
    for (const [x, dx, h] of [[13, -2, 24], [18, 1, 30], [23, 3, 20]]) {
      path([[x, 133], [x + dx * 0.4, 133 - h * 0.6], [x + dx + sw, 133 - h]], 1.6, W, 1.2);
    }
    ell(19 + sw, 104, 2.2, 5, tone(0.75), 1.5);
    // 屋根の小鳥
    const hop = t >= 20 && t < 28 ? Math.round(Math.sin((t - 20) / 8 * Math.PI) * 4) : 0;
    ell(69, 43 - hop, 5.5, 4.5, ball(69, 43 - hop, 6, 5, 0, 0.6), 2);
    ell(73, 39 - hop, 3.4, 3.4, W, 1.6);
    poly([[76, 38 - hop], [81, 40 - hop], [76, 41 - hop]], W, 1.4);
    px(74, 38 - hop, K);
    line(65, 42 - hop, 60, 38 - hop, 2.4, W, 1.4);
    twinkle(t, 12, 130, 42, 7);
    twinkle(t, 36, 24, 34, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_wooden_windmill_mono;
},
function(){
const bld_stone_castle_mini_mono = (() => {
  // 白いお城　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return mix(hi - (hi - lo) * Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  // 石積み。x0..x1 の円柱の陰影をつける
  function stones(x0, x1, round) {
    const shade = cyl(x0, x1, 0, 0.62);
    return (x, y) => {
      const row = Math.floor(y / 7), ry = y - row * 7;
      const lx = (x + (row & 1) * 6) % 12;
      const u = (x - x0) / (x1 - x0);
      if ((ry === 0 && ((x * 3 + row) % 7 < 5)) || (lx === 0 && ry < 6 && (row * 5 + (x / 12 | 0) * 3) % 4 !== 0)) return K;
      return round ? shade(x, y) : mix(ry === 6 && u > 0.5 ? 0.19 : (row + (x / 12 | 0)) % 5 === 0 ? 0.12 : 0, x, y);
    };
  }
  function cone(cx, top, base, half) {
    poly([[cx, top], [cx + half, base], [cx + half - 3, base + 4], [cx - half + 3, base + 4], [cx - half, base]], (x, y) => {
      const u = (x - cx) / (half * (y - top) / (base - top) + 0.5);
      if ((y - top) % 6 === 5) return K;
      if (u > -0.62 && u < -0.34) return mix(0.12, x, y);
      return mix(u > 0.35 ? 0.81 : 0.53, x, y);
    }, 2);
  }
  function tower(cx, half, top, bottom) {
    rect(cx - half, top, half * 2, bottom - top, stones(cx - half, cx + half, true), 2);
    rect(cx - half - 3, top - 2, half * 2 + 6, 7, (x, y) => (y >= top + 3 && x % 5 < 2 ? K : cyl(cx - half - 3, cx + half + 3, 0, 0.6)(x, y)), 2);
  }
  function castle() {
    tower(78, 17, 54, 108);
    cone(78, 22, 50, 23);
    tower(31, 13, 72, 135);
    tower(125, 13, 72, 135);
    cone(31, 40, 68, 19);
    cone(125, 40, 68, 19);
    // 城壁と胸壁
    for (let x = 47; x < 106; x += 14) rect(x, 91, 9, 10, stones(x, x + 9, false), 2);
    rect(44, 99, 68, 36, stones(44, 112, false), 2);
    rect(44, 101, 68, 2, tone(0.5), 0);
    // 城門
    addEll(78, 118, 17, 15); addPoly([[61, 118], [95, 118], [95, 135], [61, 135]]);
    commit((x, y) => {
      const a = Math.atan2(y - 118, x - 78);
      if (y < 119 && Math.abs((a * 180 / Math.PI + 360) % 22 - 11) > 9.5) return K;
      return mix(0.19, x, y);
    }, 2);
    addEll(78, 119, 12, 11); addPoly([[66, 119], [90, 119], [90, 135], [66, 135]]);
    commit((x, y) => {
      if ((x - 66) % 6 === 0) return K;
      if (y === 119 || y === 129) return K;
      if (y === 120 || y === 130) return (x % 4 === 0 ? W : K);
      return mix(0.75, x, y);
    }, 2);
    rect(78, 108, 1, 27, K, 0);
    ell(74, 125, 1.6, 1.6, W, 1);
    ell(83, 125, 1.6, 1.6, W, 1);
    // 紋章の盾
    poly([[72, 68], [84, 68], [84, 77], [78, 83], [72, 77]], W, 2);
    poly([[74, 70], [78, 70], [78, 79], [74, 76]], tone(0.62), 0);
    poly([[78, 70], [82, 70], [82, 76], [78, 79]], tone(0.12), 0);
    // 芝の地面
    rect(13, 135, 130, 7, (x, y) => (y === 135 ? W : (x + y * 3) % 7 === 0 ? K : mix(0.38, x, y)), 2);
    for (const cx of [21, 50, 106, 135]) {
      blob([[cx - 4, 135, 4], [cx, 132, 5], [cx + 4, 135, 4]], ball(cx - 1, 131, 9, 8, 0.06, 0.75), 2);
    }
  }
  function flag(x, y, t, ph, len) {
    line(x, y, x, y + 18, 2.4, W, 1.2);
    ell(x, y - 2, 2, 2, W, 1.4);
    const wave = i => Math.round(Math.sin(t / 24 * TAU * 2 - i * 0.34 + ph) * Math.min(2.4, i * 0.24));
    for (let i = 1; i <= len; i++) {
      const h = Math.round(11 - i * 8 / len);
      for (let j = 0; j < h; j++) add(x + i + 1, y + 1 + j + wave(i) + Math.floor((11 - h) / 2));
    }
    commit((X, Y) => {
      const i = X - x - 1, mid = y + 6 + wave(i);
      if (Math.abs(Y - mid) < 1.5 && i < len - 4) return W;
      return mix(Math.sin(t / 24 * TAU * 2 - i * 0.34 + ph) > 0.4 ? 0.88 : 0.69, X, Y);
    }, 1.8);
  }
  function slit(x, y, t, ph) {
    const g2 = (Math.sin(t / 24 * TAU + ph) + 1) / 2;
    addEll(x, y, 4, 4); addPoly([[x - 4, y], [x + 4, y], [x + 4, y + 10], [x - 4, y + 10]]);
    commit(grad(x, y - 4, x, y + 10, 1 - g2, 0.75 - g2 * 0.5), 2);
    rect(x, y - 3, 1, 13, K, 0);
    rect(x - 5, y + 11, 11, 3, W, 1);
  }
  function scene(t) {
    flag(78, 11, t, 0, 24);
    flag(31, 27, t, 2, 18);
    flag(125, 27, t, 4, 16);
    layer("castle", castle);
    slit(70, 62, t, 5);
    slit(86, 62, t, 1);
    slit(31, 82, t, 2);
    slit(125, 82, t, 4);
    slit(31, 106, t, 0);
    slit(125, 106, t, 3);
    twinkle(t, 2, 22, 48, 7);
    twinkle(t, 18, 90, 40, 6);
    twinkle(t, 34, 136, 62, 7);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_stone_castle_mini_mono;
}
]);
