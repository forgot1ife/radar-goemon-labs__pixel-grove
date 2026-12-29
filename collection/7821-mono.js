window.pixelBatch("7821-mono",[
function(){
const aircraft_black_box_mono = (() => {
  // 海中でも目立つ鮮やかな橙の飛行記録装置　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0, clipOn = false;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, m) => ((a % m) + m) % m;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const val = (t, x, y) => (typeof t === "number" ? t : t(x, y));

  // 網点・線・陰影（d は黒の割合）
  const dz = d => (x, y) => (th(x, y) < d ? K : W);
  const hatch = (gap, kx, ky, w = 1, base = W, ink = K) => (x, y) => (mod(x * kx + y * ky, gap) < w ? ink : val(base, x, y));
  const dots = (gap, base = W, ink = K, sz = 1) => (x, y) => {
    const row = Math.floor(y / gap);
    return mod(x + (row & 1) * (gap >> 1), gap) < sz && mod(y, gap) < sz ? ink : val(base, x, y);
  };
  const cylX = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const cylY = (y0, y1, lo, hi) => (x, y) => {
    const v = (y - y0) / (y1 - y0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(v - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.45 * u - 0.55 * v + 0.7 * z);
    return th(x, y) < hi - (hi - lo) * clamp(l * 1.15) ? K : W;
  };
  const lin = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  };

  const DISC = {};
  function disc(r) {
    if (DISC[r]) return DISC[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (DISC[r] = o);
  }
  function add(x, y) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (clipOn && !g[i])) return;
    msk[i] = 1; list[cnt++] = i;
  }
  // lw>0: 外側に黒い輪郭 / lw<0: 描画済みの面の上だけに塗る / tone 0: くり抜き
  function commit(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j += 2) {
          const X = x + r[j], Y = y + r[j + 1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      g[i] = tone === 0 ? 0 : val(tone, i % S, (i / S) | 0);
      msk[i] = 0;
    }
    cnt = 0;
  }
  function span(y, xa, xb) {
    for (let x = Math.round(xa); x <= Math.round(xb); x++) add(x, y);
  }
  function poly(p, tone, lw = 2) {
    clipOn = lw < 0;
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    commit(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2) {
    clipOn = lw < 0;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
    commit(tone, lw);
  }
  function donut(cx, cy, R, r, tone, lw = 2) {
    clipOn = lw < 0;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= R + 0.3 && d >= r - 0.3) add(x, y);
      }
    }
    commit(tone, lw);
  }
  function rr(x, y, w, h, r, tone, lw = 2) {
    clipOn = lw < 0;
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      const d = Math.max(y0 + r - j, j - (y1 - r), 0);
      const c = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
      span(j, x0 + c, x1 - c);
    }
    commit(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const ya = Math.floor(Math.min(y0, y1) - R), yb = Math.ceil(Math.max(y0, y1) + R);
    const xa = Math.floor(Math.min(x0, x1) - R), xb = Math.ceil(Math.max(x0, x1) + R);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clipOn = lw < 0;
    capAdd(x0, y0, x1, y1, r0, r1);
    commit(tone, lw);
  }
  // 太さ w の折れ線
  function path(p, w, tone = K, lw = 0) {
    clipOn = lw < 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      if (w <= 1.2) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) add(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n));
      } else capAdd(a[0], a[1], b[0], b[1], w / 2, w / 2);
    }
    commit(tone, lw);
  }
  const line = (x0, y0, x1, y1, w = 1, tone = K, lw = 0) => path([[x0, y0], [x1, y1]], w, tone, lw);
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, w = 1, tone = K, lw = 0) => path(arcPts(cx, cy, rx, ry, a0, a1), w, tone, lw);
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    if (r < 2.5) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.22);
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.6);
  }
  // 動かない部分は一度だけ描いて使い回す
  const LAYER = {};
  function layer(key, fn) {
    let L = LAYER[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0);
      fn();
      L = LAYER[key] = g.slice();
      g.set(keep);
    }
    for (let i = 0; i < N; i++) if (L[i]) g[i] = L[i];
  }

  function scene(t) {
    // 水中の発信波
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24, r = 12 + u * 17;
      arc(117, 113, r, r, -1.0, 0.85, 5 - u * 3, u < 0.66 ? W : dz(0.5), 1.6);
    }
    const orange = d => (x, y) => (mod(x * 9 + y * 5 + ((x * y) % 13), 29) === 0 ? (d > 0.4 ? W : K) : th(x, y) < d ? K : W);
    // 箱の本体
    poly([[10, 68], [35, 43], [125, 43], [100, 68]], orange(0.2), 3);
    poly([[100, 68], [125, 43], [125, 104], [100, 129]], orange(0.72), 3);
    rr(10, 68, 91, 62, 2, lin(10, 68, 60, 130, 0.3, 0.62), 3);
    line(13, 70, 98, 70, 2, W);
    line(103, 68, 123, 48, 1, W);
    // 反射帯
    for (const x of [20, 66]) {
      poly([[x, 68], [x + 15, 68], [x + 15, 129], [x, 129]], W, 1);
      poly([[x, 68], [x + 25, 43], [x + 40, 43], [x + 15, 68]], W, 1);
      poly([[x + 11, 70], [x + 15, 70], [x + 15, 128], [x + 11, 128]], dz(0.3), 0);
      const gy = 72 + ((t * 2.5 + (x > 40 ? 20 : 0)) % 72);
      if (gy < 116) line(x + 2, gy + 9, x + 9, gy + 1, 4, hatch(2, 1, 0, 1), -1);
    }
    for (const [x, y] of [[15, 73], [95, 73], [15, 124], [95, 124]]) {
      ell(x, y, 2.5, 2.5, W, 1.6);
      ell(x, y, 1, 1, K, 0);
    }
    // 正面の顔窓
    rr(39, 84, 24, 28, 4, dz(0.15), 2);
    const blink = t % 48 > 43;
    for (const x of [45, 56]) {
      if (blink) line(x - 2, 95, x + 2, 95, 2);
      else { ell(x, 94, 2.5, 3.5, K, 0); line(x - 1, 92, x, 92, 1, W); }
    }
    arc(50.5, 101, 4, 3, 0.3, Math.PI - 0.3, 2);
    // 取っ手
    path([[48, 56], [52, 43], [88, 43], [86, 56]], 7, hatch(3, 1, 1, 1, dz(0.55)), 2.5);
    line(55, 41, 86, 41, 1.6, W);
    ell(48, 57, 5, 3, K, 1.6); ell(86, 57, 5, 3, K, 1.6);
    // 状態灯
    const on = t % 24 < 12;
    rr(101, 38, 12, 8, 3, on ? W : K, 2);
    if (on) for (const a of [-2.3, -1.57, -0.85]) line(107 + Math.cos(a) * 9, 40 + Math.sin(a) * 9, 107 + Math.cos(a) * 14, 40 + Math.sin(a) * 14, 3, W, 1.6);
    // 脚
    for (const x of [22, 76]) rr(x, 130, 15, 9, 2, cylX(x, x + 15, 0.1, 0.9), 2);
    // 円筒発信子
    rr(82, 101, 34, 25, 3, cylY(101, 126, 0, 0.82), 3);
    ell(116, 113, 7, 12.5, cylY(101, 126, 0, 0.7), 2.5);
    ell(116, 113, 3, 6, hatch(2, 0, 1, 1), 1.6);
    for (const x of [87, 105]) {
      rr(x, 98, 7, 31, 1, K, 1);
      line(x + 2, 101, x + 2, 112, 2, W);
    }
    line(95, 108, 103, 108, 2, W);
    spark(118, 70, 10 * pulse(t, 8, 12, 15, 21));
    spark(19, 45, 9 * pulse(t, 28, 32, 35, 40));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aircraft_black_box_mono;
},
function(){
const diatom_radiolarian_star_mono = (() => {
  // 放射状のガラス骨格を持つ放散虫標本　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0, clipOn = false;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, m) => ((a % m) + m) % m;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const val = (t, x, y) => (typeof t === "number" ? t : t(x, y));

  // 網点・線・陰影（d は黒の割合）
  const dz = d => (x, y) => (th(x, y) < d ? K : W);
  const hatch = (gap, kx, ky, w = 1, base = W, ink = K) => (x, y) => (mod(x * kx + y * ky, gap) < w ? ink : val(base, x, y));
  const dots = (gap, base = W, ink = K, sz = 1) => (x, y) => {
    const row = Math.floor(y / gap);
    return mod(x + (row & 1) * (gap >> 1), gap) < sz && mod(y, gap) < sz ? ink : val(base, x, y);
  };
  const cylX = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const cylY = (y0, y1, lo, hi) => (x, y) => {
    const v = (y - y0) / (y1 - y0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(v - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.45 * u - 0.55 * v + 0.7 * z);
    return th(x, y) < hi - (hi - lo) * clamp(l * 1.15) ? K : W;
  };
  const lin = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  };

  const DISC = {};
  function disc(r) {
    if (DISC[r]) return DISC[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (DISC[r] = o);
  }
  function add(x, y) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (clipOn && !g[i])) return;
    msk[i] = 1; list[cnt++] = i;
  }
  // lw>0: 外側に黒い輪郭 / lw<0: 描画済みの面の上だけに塗る / tone 0: くり抜き
  function commit(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j += 2) {
          const X = x + r[j], Y = y + r[j + 1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      g[i] = tone === 0 ? 0 : val(tone, i % S, (i / S) | 0);
      msk[i] = 0;
    }
    cnt = 0;
  }
  function span(y, xa, xb) {
    for (let x = Math.round(xa); x <= Math.round(xb); x++) add(x, y);
  }
  function poly(p, tone, lw = 2) {
    clipOn = lw < 0;
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    commit(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2) {
    clipOn = lw < 0;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
    commit(tone, lw);
  }
  function donut(cx, cy, R, r, tone, lw = 2) {
    clipOn = lw < 0;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= R + 0.3 && d >= r - 0.3) add(x, y);
      }
    }
    commit(tone, lw);
  }
  function rr(x, y, w, h, r, tone, lw = 2) {
    clipOn = lw < 0;
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      const d = Math.max(y0 + r - j, j - (y1 - r), 0);
      const c = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
      span(j, x0 + c, x1 - c);
    }
    commit(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const ya = Math.floor(Math.min(y0, y1) - R), yb = Math.ceil(Math.max(y0, y1) + R);
    const xa = Math.floor(Math.min(x0, x1) - R), xb = Math.ceil(Math.max(x0, x1) + R);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clipOn = lw < 0;
    capAdd(x0, y0, x1, y1, r0, r1);
    commit(tone, lw);
  }
  // 太さ w の折れ線
  function path(p, w, tone = K, lw = 0) {
    clipOn = lw < 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      if (w <= 1.2) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) add(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n));
      } else capAdd(a[0], a[1], b[0], b[1], w / 2, w / 2);
    }
    commit(tone, lw);
  }
  const line = (x0, y0, x1, y1, w = 1, tone = K, lw = 0) => path([[x0, y0], [x1, y1]], w, tone, lw);
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, w = 1, tone = K, lw = 0) => path(arcPts(cx, cy, rx, ry, a0, a1), w, tone, lw);
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    if (r < 2.5) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.22);
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.6);
  }
  // 動かない部分は一度だけ描いて使い回す
  const LAYER = {};
  function layer(key, fn) {
    let L = LAYER[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0);
      fn();
      L = LAYER[key] = g.slice();
      g.set(keep);
    }
    for (let i = 0; i < N; i++) if (L[i]) g[i] = L[i];
  }

  const PORE = [], SPIKE = [];
  {
    const phi = (1 + Math.sqrt(5)) / 2;
    const norm = v => { const m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; };
    const ico = [];
    for (const a of [-1, 1]) for (const b of [-phi, phi]) ico.push(norm([0, a, b]), norm([a, b, 0]), norm([b, 0, a]));
    for (const v of ico) SPIKE.push(v);
    const n = 62;
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      PORE.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
  }
  function scene(t) {
    const a = t / 48 * TAU, ca = Math.cos(a), sa = Math.sin(a);
    const tx = 0.42, ct = Math.cos(tx), st = Math.sin(tx);
    const R = 39, C = 78;
    const turn = ([x, y, z]) => {
      const X = x * ca + z * sa, Z = -x * sa + z * ca;
      return [X, y * ct - Z * st, y * st + Z * ct];
    };
    const spines = SPIKE.map(turn);
    const spine = ([x, y, z]) => {
      const x0 = C + x * (R - 3), y0 = C + y * (R - 3), x1 = C + x * 68, y1 = C + y * 68;
      const L = Math.hypot(x1 - x0, y1 - y0);
      if (L < 4) return;
      const front = z >= 0;
      cap(x0, y0, x1, y1, front ? 3.6 : 2.6, 0.8, front ? W : dz(0.45), 1.6);
      if (front) line(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, 1, dz(0.4), -1);
      ell((x0 + x1 * 2) / 3, (y0 + y1 * 2) / 3, 2.4, 2.4, front ? W : dz(0.45), 1.6);
    };
    spines.filter(s => s[2] < 0).forEach(spine);
    ell(C, C, R, R, sph(C - 4, C - 5, R * 1.15, R * 1.15, 0.05, 0.75), 3);
    // 格子の穴
    for (const p of PORE) {
      const [x, y, z] = p;
      const m = Math.hypot(x, z) || 1e-6;
      const u = [-z / m, 0, x / m];
      const v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]];
      const c = turn(p);
      if (c[2] < 0.12) continue;
      const hex = [], rim = [];
      for (let k = 0; k < 6; k++) {
        const b = k * TAU / 6, cb = Math.cos(b) * 0.155, sb = Math.sin(b) * 0.155;
        const q = turn([x + u[0] * cb + v[0] * sb, y + u[1] * cb + v[1] * sb, z + u[2] * cb + v[2] * sb]);
        const m2 = Math.hypot(q[0], q[1], q[2]);
        hex.push([C + q[0] / m2 * R, C + q[1] / m2 * R]);
        rim.push([C + q[0] / m2 * R - 1, C + q[1] / m2 * R - 1]);
      }
      poly(rim, W, 1);
      poly(hex, c[0] + c[1] < -0.55 ? dz(0.55) : c[2] > 0.5 ? K : dz(0.82), 0);
    }
    arc(C, C, R - 3, R - 3, Math.PI * 1.06, Math.PI * 1.42, 3, W);
    ell(C, C, 11, 11, W, 2.5);
    ell(C, C, 7, 7, sph(C - 2, C - 2, 9, 9, 0, 0.8), 1.6);
    ell(C - 3, C - 3, 2, 2, W, 0);
    spines.filter(s => s[2] >= 0).forEach(spine);
    spark(24, 27, 11 * pulse(t, 4, 9, 12, 19));
    spark(129, 120, 11 * pulse(t, 24, 29, 32, 39));
    spark(126, 26, 8 * pulse(t, 36, 40, 42, 47));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diatom_radiolarian_star_mono;
},
function(){
const climbing_cam_device_mono = (() => {
  // 岩の割れ目に噛み合う登攀用カム器具　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0, clipOn = false;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, m) => ((a % m) + m) % m;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const val = (t, x, y) => (typeof t === "number" ? t : t(x, y));

  // 網点・線・陰影（d は黒の割合）
  const dz = d => (x, y) => (th(x, y) < d ? K : W);
  const hatch = (gap, kx, ky, w = 1, base = W, ink = K) => (x, y) => (mod(x * kx + y * ky, gap) < w ? ink : val(base, x, y));
  const dots = (gap, base = W, ink = K, sz = 1) => (x, y) => {
    const row = Math.floor(y / gap);
    return mod(x + (row & 1) * (gap >> 1), gap) < sz && mod(y, gap) < sz ? ink : val(base, x, y);
  };
  const cylX = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const cylY = (y0, y1, lo, hi) => (x, y) => {
    const v = (y - y0) / (y1 - y0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(v - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.45 * u - 0.55 * v + 0.7 * z);
    return th(x, y) < hi - (hi - lo) * clamp(l * 1.15) ? K : W;
  };
  const lin = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  };

  const DISC = {};
  function disc(r) {
    if (DISC[r]) return DISC[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (DISC[r] = o);
  }
  function add(x, y) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (clipOn && !g[i])) return;
    msk[i] = 1; list[cnt++] = i;
  }
  // lw>0: 外側に黒い輪郭 / lw<0: 描画済みの面の上だけに塗る / tone 0: くり抜き
  function commit(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j += 2) {
          const X = x + r[j], Y = y + r[j + 1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      g[i] = tone === 0 ? 0 : val(tone, i % S, (i / S) | 0);
      msk[i] = 0;
    }
    cnt = 0;
  }
  function span(y, xa, xb) {
    for (let x = Math.round(xa); x <= Math.round(xb); x++) add(x, y);
  }
  function poly(p, tone, lw = 2) {
    clipOn = lw < 0;
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    commit(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2) {
    clipOn = lw < 0;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
    commit(tone, lw);
  }
  function donut(cx, cy, R, r, tone, lw = 2) {
    clipOn = lw < 0;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= R + 0.3 && d >= r - 0.3) add(x, y);
      }
    }
    commit(tone, lw);
  }
  function rr(x, y, w, h, r, tone, lw = 2) {
    clipOn = lw < 0;
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      const d = Math.max(y0 + r - j, j - (y1 - r), 0);
      const c = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
      span(j, x0 + c, x1 - c);
    }
    commit(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const ya = Math.floor(Math.min(y0, y1) - R), yb = Math.ceil(Math.max(y0, y1) + R);
    const xa = Math.floor(Math.min(x0, x1) - R), xb = Math.ceil(Math.max(x0, x1) + R);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clipOn = lw < 0;
    capAdd(x0, y0, x1, y1, r0, r1);
    commit(tone, lw);
  }
  // 太さ w の折れ線
  function path(p, w, tone = K, lw = 0) {
    clipOn = lw < 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      if (w <= 1.2) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) add(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n));
      } else capAdd(a[0], a[1], b[0], b[1], w / 2, w / 2);
    }
    commit(tone, lw);
  }
  const line = (x0, y0, x1, y1, w = 1, tone = K, lw = 0) => path([[x0, y0], [x1, y1]], w, tone, lw);
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, w = 1, tone = K, lw = 0) => path(arcPts(cx, cy, rx, ry, a0, a1), w, tone, lw);
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    if (r < 2.5) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.22);
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.6);
  }
  // 動かない部分は一度だけ描いて使い回す
  const LAYER = {};
  function layer(key, fn) {
    let L = LAYER[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0);
      fn();
      L = LAYER[key] = g.slice();
      g.set(keep);
    }
    for (let i = 0; i < N; i++) if (L[i]) g[i] = L[i];
  }

  function scene(t) {
    const pull = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 28 ? 1 : t < 34 ? 1 - (t - 28) / 6 : 0;
    const k = pull * pull * (3 - 2 * pull), ty = 92 + Math.round(k * 12);
    const AX = 78, AY = 55;
    const lobe = (side, a0, a1, r0, r1, dark) => {
      const ox = AX + side * 2;
      const spin = -k * 0.7;
      const P = (a, r) => [ox - side * Math.cos(a) * r, AY - Math.sin(a) * r];
      const pts = [[ox, AY + 9], [ox - side * 6, AY - 6]];
      for (let i = 0; i <= 10; i++) pts.push(P(a1 + spin + (a0 - a1) * i / 10, r1 + (r0 - r1) * i / 10));
      for (let i = 0; i < 7; i++) {
        const a = a0 + spin + (a1 - a0) * (i + 0.5) / 7, r = r0 + (r1 - r0) * (i + 0.5) / 7;
        poly([P(a - 0.07, r - 2), P(a, r + 4), P(a + 0.07, r - 2)], W, 1.6);
      }
      poly(pts, dark ? hatch(3, 1, side, 2, K, W) : (x, y) => {
        const d = Math.hypot(x - ox, y - AY);
        return th(x, y) < clamp(0.25 + (y - AY + 24) / 62 + (d < 20 ? 0.22 : 0)) ? K : W;
      }, 3);
      if (!dark) {
        const arcAt = (r, w, tone) => {
          const p = [];
          for (let i = 0; i <= 8; i++) p.push(P(a0 + 0.08 + spin + (a1 - a0 - 0.16) * i / 8, r + (r1 - r0) * i / 8));
          path(p, w, tone);
        };
        arcAt(r0 - 6, 3, W);
        arcAt(r0 - 12, 1.6, K);
        const h = P((a0 + a1) / 2 + spin, 27);
        ell(h[0], h[1], 6, 4.5, W, 2);
        ell(h[0], h[1], 3, 2, K, 0);
      }
      return P((a0 + a1) / 2 + spin - 0.35, 24);
    };
    lobe(1, 0.55, 1.35, 37, 40, true); lobe(-1, 0.55, 1.35, 37, 40, true);
    const wl = lobe(1, -0.62, 0.32, 45, 56, false), wr = lobe(-1, -0.62, 0.32, 45, 56, false);
    // 引き線
    line(wl[0], wl[1], 64, ty, 2, W, 1.6);
    line(wr[0], wr[1], 92, ty, 2, W, 1.6);
    // 軸
    rr(71, AY, 15, 64, 3, cylX(71, 86, 0, 0.85), 3);
    for (let y = 64; y < 112; y += 6) line(73, y + 2, 83, y - 1, 1.6, K);
    ell(AX, AY, 13, 13, sph(AX - 3, AY - 3, 16, 16, 0, 0.85), 3);
    ell(AX, AY, 5, 5, K, 1);
    ell(AX, AY, 2, 2, W, 0);
    line(AX - 1, AY - 9, AX - 6, AY - 7, 2, W);
    // トリガー
    rr(52, ty, 53, 11, 5, cylY(ty, ty + 11, 0.2, 1), 3);
    for (const x of [56, 100]) ell(x, ty + 5, 7, 7, hatch(3, 1, 1, 1), 2.5);
    for (let x = 66; x < 92; x += 5) line(x, ty + 3, x, ty + 8, 1.6, K);
    // 末端とスリング
    rr(69, 116, 19, 8, 2, cylX(69, 88, 0, 0.8), 2.5);
    donut(78, 132, 12, 6, hatch(4, 1, -1, 2), 2.5);
    line(70, 126, 86, 126, 5, W, 2);
    line(72, 126, 84, 126, 1, K);
    if (pull > 0 && t < 28) {
      for (const x of [36, 120]) poly([[x - 3, ty - 8], [x + 3, ty - 8], [x + 3, ty + 4], [x + 8, ty + 4], [x, ty + 14], [x - 8, ty + 4], [x - 3, ty + 4]], W, 2);
    }
    if (t >= 34 && t < 42) {
      for (const [x, d] of [[23, -1], [133, 1]]) {
        const o = (t - 34) * 0.7;
        line(x + d * o * 0.5, 24 - o, x + d * (7 + o * 0.5), 18 - o, 3, W, 1.6);
        line(x + d * o * 0.5, 36, x + d * (9 + o * 0.5), 35, 3, W, 1.6);
      }
    }
    spark(37, 29, 11 * pulse(t, 35, 38, 41, 47));
    spark(117, 118, 9 * pulse(t, 2, 6, 9, 15));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return climbing_cam_device_mono;
},
function(){
const chinese_tang_jacket_mono = (() => {
  // チャイナ結びボタンが並ぶ深紅の唐装上着　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0, clipOn = false;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, m) => ((a % m) + m) % m;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const val = (t, x, y) => (typeof t === "number" ? t : t(x, y));

  // 網点・線・陰影（d は黒の割合）
  const dz = d => (x, y) => (th(x, y) < d ? K : W);
  const hatch = (gap, kx, ky, w = 1, base = W, ink = K) => (x, y) => (mod(x * kx + y * ky, gap) < w ? ink : val(base, x, y));
  const dots = (gap, base = W, ink = K, sz = 1) => (x, y) => {
    const row = Math.floor(y / gap);
    return mod(x + (row & 1) * (gap >> 1), gap) < sz && mod(y, gap) < sz ? ink : val(base, x, y);
  };
  const cylX = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const cylY = (y0, y1, lo, hi) => (x, y) => {
    const v = (y - y0) / (y1 - y0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(v - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.45 * u - 0.55 * v + 0.7 * z);
    return th(x, y) < hi - (hi - lo) * clamp(l * 1.15) ? K : W;
  };
  const lin = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  };

  const DISC = {};
  function disc(r) {
    if (DISC[r]) return DISC[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (DISC[r] = o);
  }
  function add(x, y) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (clipOn && !g[i])) return;
    msk[i] = 1; list[cnt++] = i;
  }
  // lw>0: 外側に黒い輪郭 / lw<0: 描画済みの面の上だけに塗る / tone 0: くり抜き
  function commit(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j += 2) {
          const X = x + r[j], Y = y + r[j + 1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      g[i] = tone === 0 ? 0 : val(tone, i % S, (i / S) | 0);
      msk[i] = 0;
    }
    cnt = 0;
  }
  function span(y, xa, xb) {
    for (let x = Math.round(xa); x <= Math.round(xb); x++) add(x, y);
  }
  function poly(p, tone, lw = 2) {
    clipOn = lw < 0;
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    commit(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2) {
    clipOn = lw < 0;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
    commit(tone, lw);
  }
  function donut(cx, cy, R, r, tone, lw = 2) {
    clipOn = lw < 0;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= R + 0.3 && d >= r - 0.3) add(x, y);
      }
    }
    commit(tone, lw);
  }
  function rr(x, y, w, h, r, tone, lw = 2) {
    clipOn = lw < 0;
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      const d = Math.max(y0 + r - j, j - (y1 - r), 0);
      const c = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
      span(j, x0 + c, x1 - c);
    }
    commit(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const ya = Math.floor(Math.min(y0, y1) - R), yb = Math.ceil(Math.max(y0, y1) + R);
    const xa = Math.floor(Math.min(x0, x1) - R), xb = Math.ceil(Math.max(x0, x1) + R);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clipOn = lw < 0;
    capAdd(x0, y0, x1, y1, r0, r1);
    commit(tone, lw);
  }
  // 太さ w の折れ線
  function path(p, w, tone = K, lw = 0) {
    clipOn = lw < 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      if (w <= 1.2) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) add(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n));
      } else capAdd(a[0], a[1], b[0], b[1], w / 2, w / 2);
    }
    commit(tone, lw);
  }
  const line = (x0, y0, x1, y1, w = 1, tone = K, lw = 0) => path([[x0, y0], [x1, y1]], w, tone, lw);
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, w = 1, tone = K, lw = 0) => path(arcPts(cx, cy, rx, ry, a0, a1), w, tone, lw);
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    if (r < 2.5) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.22);
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.6);
  }
  // 動かない部分は一度だけ描いて使い回す
  const LAYER = {};
  function layer(key, fn) {
    let L = LAYER[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0);
      fn();
      L = LAYER[key] = g.slice();
      g.set(keep);
    }
    for (let i = 0; i < N; i++) if (L[i]) g[i] = L[i];
  }

  function scene(t) {
    const sw = Math.round(wave(t, 48) * 2);
    const shine = 16 + ((t * 3.5) % 168);
    const silk = base => (x, y) => {
      const s = x + (y - 30) * 0.45 - shine;
      if (s > -5 && s < 4) return th(x, y) < 0.35 ? K : W;
      if (s > 7 && s < 10) return th(x, y) < 0.6 ? K : W;
      const m = mod(x + (Math.floor(y / 12) & 1) * 8, 16), n = mod(y, 12);
      if (Math.abs(m - 8) + Math.abs(n - 6) === 4) return th(x, y) < 0.45 ? K : W;
      return th(x, y) < base + (x - 78) / 300 ? K : W;
    };
    for (const s of [-1, 1]) {
      const X = d => 78 + s * d;
      poly([[X(22), 30], [X(40), 38], [X(63), 94 + sw * s], [X(46), 103 + sw * s], [X(27), 70]], silk(s < 0 ? 0.66 : 0.8), 3);
      path([[X(36), 42], [X(55), 90 + sw * s]], 2, W);
      path([[X(30), 50], [X(34), 66]], 2, K);
      poly([[X(63), 93 + sw * s], [X(46), 102 + sw * s], [X(50), 114 + sw * s], [X(66), 104 + sw * s]], W, 3);
      path([[X(63), 98 + sw * s], [X(48), 106 + sw * s]], 2, K);
      path([[X(63), 102 + sw * s], [X(50), 110 + sw * s]], 1, K);
    }
    poly([[54, 28], [102, 28], [115, 40], [110, 74], [119, 138], [86, 143], [78, 136], [70, 143], [37, 138], [46, 74], [41, 40]], silk(0.73), 3);
    path([[50, 76], [44, 134]], 2, W);
    path([[106, 76], [112, 134]], 1, dz(0.4));
    path([[53, 40], [50, 62]], 2, W);
    path([[41, 132], [70, 137], [78, 130], [86, 137], [115, 132]], 2, W);
    line(78, 34, 78, 130, 4, W); line(78, 34, 78, 130, 1, K);
    // 立ち襟
    poly([[60, 16], [76, 19], [76, 36], [63, 34], [55, 28]], silk(0.55), 3);
    poly([[96, 16], [80, 19], [80, 36], [93, 34], [101, 28]], silk(0.68), 3);
    path([[58, 28], [62, 19], [75, 21], [75, 34]], 2, W);
    path([[98, 28], [94, 19], [81, 21], [81, 34]], 2, W);
    // 組紐ボタン
    const lit = Math.floor(t / 7);
    for (let i = 0; i < 5; i++) {
      const y = 44 + i * 19, on = lit === i;
      for (const s of [-1, 1]) {
        line(78, y, 78 + s * 13, y, 4, W, 2);
        ell(78 + s * 16, y, 5.5, 4.5, W, 2);
        ell(78 + s * 16, y, 2, 1.5, on ? W : K, 0);
      }
      ell(78, y, on ? 6 : 5, on ? 6 : 5, W, 2);
      arc(78, y, 2.5, 2.5, 0.5, 5, 1);
      if (!on) line(79, y + 3, 81, y + 1, 2, dz(0.5));
    }
    for (let i = 0; i < 5; i++) spark(78 + (i % 2 ? -17 : 17), 42 + i * 19, 11 * pulse(t, i * 7 - 1, i * 7 + 2, i * 7 + 4, i * 7 + 9));
    spark(122, 28, 9 * pulse(t, 38, 41, 43, 48));
    spark(30, 122, 9 * pulse(t, 40, 43, 45, 48));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_tang_jacket_mono;
},
function(){
const blueberry_milk_swirl_mono = (() => {
  // 紫と白の渦が可愛いブルーベリーミルク　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0, clipOn = false;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, m) => ((a % m) + m) % m;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const val = (t, x, y) => (typeof t === "number" ? t : t(x, y));

  // 網点・線・陰影（d は黒の割合）
  const dz = d => (x, y) => (th(x, y) < d ? K : W);
  const hatch = (gap, kx, ky, w = 1, base = W, ink = K) => (x, y) => (mod(x * kx + y * ky, gap) < w ? ink : val(base, x, y));
  const dots = (gap, base = W, ink = K, sz = 1) => (x, y) => {
    const row = Math.floor(y / gap);
    return mod(x + (row & 1) * (gap >> 1), gap) < sz && mod(y, gap) < sz ? ink : val(base, x, y);
  };
  const cylX = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const cylY = (y0, y1, lo, hi) => (x, y) => {
    const v = (y - y0) / (y1 - y0);
    return th(x, y) < lo + (hi - lo) * clamp(Math.abs(v - 0.32) * 1.7 - 0.12) ? K : W;
  };
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.45 * u - 0.55 * v + 0.7 * z);
    return th(x, y) < hi - (hi - lo) * clamp(l * 1.15) ? K : W;
  };
  const lin = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  };

  const DISC = {};
  function disc(r) {
    if (DISC[r]) return DISC[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(a, b);
    return (DISC[r] = o);
  }
  function add(x, y) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (msk[i] || (clipOn && !g[i])) return;
    msk[i] = 1; list[cnt++] = i;
  }
  // lw>0: 外側に黒い輪郭 / lw<0: 描画済みの面の上だけに塗る / tone 0: くり抜き
  function commit(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j += 2) {
          const X = x + r[j], Y = y + r[j + 1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      g[i] = tone === 0 ? 0 : val(tone, i % S, (i / S) | 0);
      msk[i] = 0;
    }
    cnt = 0;
  }
  function span(y, xa, xb) {
    for (let x = Math.round(xa); x <= Math.round(xb); x++) add(x, y);
  }
  function poly(p, tone, lw = 2) {
    clipOn = lw < 0;
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    commit(tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2) {
    clipOn = lw < 0;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
    commit(tone, lw);
  }
  function donut(cx, cy, R, r, tone, lw = 2) {
    clipOn = lw < 0;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= R + 0.3 && d >= r - 0.3) add(x, y);
      }
    }
    commit(tone, lw);
  }
  function rr(x, y, w, h, r, tone, lw = 2) {
    clipOn = lw < 0;
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      const d = Math.max(y0 + r - j, j - (y1 - r), 0);
      const c = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
      span(j, x0 + c, x1 - c);
    }
    commit(tone, lw);
  }
  function capAdd(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const ya = Math.floor(Math.min(y0, y1) - R), yb = Math.ceil(Math.max(y0, y1) + R);
    const xa = Math.floor(Math.min(x0, x1) - R), xb = Math.ceil(Math.max(x0, x1) + R);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clipOn = lw < 0;
    capAdd(x0, y0, x1, y1, r0, r1);
    commit(tone, lw);
  }
  // 太さ w の折れ線
  function path(p, w, tone = K, lw = 0) {
    clipOn = lw < 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      if (w <= 1.2) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) add(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n));
      } else capAdd(a[0], a[1], b[0], b[1], w / 2, w / 2);
    }
    commit(tone, lw);
  }
  const line = (x0, y0, x1, y1, w = 1, tone = K, lw = 0) => path([[x0, y0], [x1, y1]], w, tone, lw);
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, w = 1, tone = K, lw = 0) => path(arcPts(cx, cy, rx, ry, a0, a1), w, tone, lw);
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    if (r < 2.5) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, r * 0.22);
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.6);
  }
  // 動かない部分は一度だけ描いて使い回す
  const LAYER = {};
  function layer(key, fn) {
    let L = LAYER[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0);
      fn();
      L = LAYER[key] = g.slice();
      g.set(keep);
    }
    for (let i = 0; i < N; i++) if (L[i]) g[i] = L[i];
  }

  const GX = [], GV = [];
  function scene(t) {
    const hw = y => 48 - (y - 46) * 0.14;
    const a = t / 48 * TAU;
    poly([[27, 43], [129, 43], [122, 134], [113, 144], [43, 144], [34, 134]], W, 3);
    // 渦巻くマーブル模様
    if (!GX.length) {
      for (let y = 54; y <= 134; y++) {
        const w = hw(y) - 5;
        for (let x = Math.ceil(78 - w); x <= 78 + w; x++) {
          const dx = (x - 78) / 41, dy = (y - 95) / 37;
          GX.push(y * S + x);
          GV.push(Math.atan2(dy, dx) * 2 + Math.hypot(dx, dy) * 7.5, dy, Math.abs(x - 78) / w);
        }
      }
    }
    for (let n = 0; n < GX.length; n++) {
      const i = GX[n], x = i % S, y = (i / S) | 0, dy = GV[n * 3 + 1], side = GV[n * 3 + 2];
      const v = Math.sin(GV[n * 3] - a * 2) + Math.sin(dy * 3 + a) * 0.35 + Math.max(0, dy - 0.45) * 2.4;
      let d = v > 0.9 ? 0.88 : v > 0.55 ? 0.66 : v > 0.3 ? 0.4 : v > 0.14 ? 0.18 : 0.02;
      if (side > 0.84) d += 0.14;
      if (v > 0.9 && v < 1.0) d = 0.05;
      g[i] = th(x, y) < d ? K : W;
    }
    arc(78, 134, 37, 5, 0.1, Math.PI - 0.1, 2, W);
    // 液面
    ell(78, 49, 48, 11, W, 1.6);
    ell(78, 51, 43, 8, hatch(5, 1, 3, 1, dz(0.14)), 1);
    const bob = ph => Math.round(Math.abs(wave(t, 24, ph)) * 6);
    const ice = (x, y, a0) => {
      const c = Math.cos(a0), s = Math.sin(a0), P = (p, q) => [x + c * p - s * q, y + s * p + c * q];
      poly([P(-13, -11), P(11, -13), P(14, 9), P(-11, 12)], dz(0.1), 2.5);
      poly([P(-13, -11), P(11, -13), P(7, -5), P(-9, -3)], W, 1);
      path([P(7, -5), P(9, 9)], 1, K);
      path([P(-9, -3), P(-7, 9), P(6, 7)], 1, K);
    };
    ice(50, 49 - Math.round(wave(t, 48) * 2), -0.25);
    ice(105, 47 + Math.round(wave(t, 48) * 2), 0.3);
    arc(78, 47, 51, 11, 0.05, Math.PI - 0.05, 4, W, 1.6);
    const berry = (x, y, face) => {
      ell(x, y, 17, 16, sph(x - 4, y - 4, 20, 19, 0.3, 1), 3);
      poly([[x, y - 16], [x + 3, y - 11], [x + 9, y - 12], [x + 5, y - 8], [x + 7, y - 4], [x + 1, y - 7], [x - 4, y - 4], [x - 3, y - 9], [x - 8, y - 12], [x - 2, y - 11]], K, 1);
      ell(x + 1, y - 9, 1.5, 1.5, W, 0);
      ell(x - 9, y - 6, 3.5, 2.5, W, 0);
      line(x - 11, y, x - 11, y + 2, 2, W);
      if (face) {
        for (const d of [-5, 6]) { ell(x + d, y + 1, 2.5, 3, W, 0); ell(x + d, y + 2, 1.2, 1.6, K, 0); }
        arc(x + 1, y + 6, 3, 2.5, 0.3, Math.PI - 0.3, 2, W);
      }
    };
    berry(61, 37 - bob(0), true);
    berry(93, 35 - bob(Math.PI / 2), true);
    // ミントの葉
    const ly = 37 - bob(0);
    poly([[74, ly - 4], [75, ly - 15], [82, ly - 22], [91, ly - 21], [88, ly - 12], [81, ly - 7]], dz(0.28), 2.5);
    path([[74, ly - 4], [81, ly - 13], [88, ly - 19]], 1.6, K);
    // ガラスの反射
    path([[34, 62], [40, 130]], 4, W, 1);
    path([[44, 70], [45, 90]], 2, W);
    path([[121, 64], [115, 128]], 2, W);
    for (const [x, y, d] of [[117, 110, 0], [112, 88, 17], [52, 120, 31]]) {
      if ((t + d) % 48 < 30) ell(x, y - ((t + d) % 48) * 0.3, 2.4, 2.4, W, 1);
    }
    spark(130, 27, 11 * pulse(t, 6, 10, 13, 19));
    spark(23, 28, 9 * pulse(t, 28, 32, 35, 41));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blueberry_milk_swirl_mono;
},
function(){
const japanese_suiban_stone_mono = (() => {
  // 白砂と丸石を配した小さな水盤盆石飾り　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function tray() {
    // 脚と黒陶の胴
    rr(34, 122, 16, 12, 3, K, 1); rr(106, 122, 16, 12, 3, K, 1);
    fill(10, 100, 146, 134, (x, y) => ((x - 78) / 67) ** 2 + ((y - 103) / 29) ** 2 <= 1 && y >= 102, K, 2);
    arc(78, 103, 61, 23, 0.45, 2.7, W, 1.6);
    arc(78, 103, 57, 21, 1.9, 2.5, dz(0.5), 3);
    // 口縁
    ell(78, 101, 67, 29, K, 2);
    ell(78, 101, 63, 26, W, 0);
    ell(78, 101, 60, 24, K, 0);
  }
  const sand = (x, y) => ((x - 78) / 56) ** 2 + ((y - 100) / 21) ** 2 <= 1;
  function rock() {
    const main = [[47, 104], [52, 86], [60, 74], [62, 58], [69, 50], [72, 28], [78, 22], [83, 40], [90, 48], [92, 66], [101, 76], [106, 92], [110, 104], [92, 110], [66, 110]];
    poly(main, K, 2);
    // 左面の岩肌
    poly([[72, 30], [70, 50], [63, 60], [62, 75], [54, 87], [50, 102], [60, 100], [66, 82], [72, 70], [71, 58], [76, 46]], (x, y) => (mod(x + y, 4) < 1 || bay(x, y) < 0.12 ? W : K), 0);
    path([[77, 25], [72, 30], [70, 49], [63, 59]], W, 1.6);
    path([[76, 46], [80, 62], [74, 76], [78, 92]], W, 1);
    path([[83, 42], [86, 56], [95, 70], [93, 84]], W, 1);
    path([[90, 68], [100, 78], [105, 94]], dz(0.4), 2);
    // 苔
    const moss = [[55, 101, 9, 5], [66, 104, 10, 6], [78, 107, 8, 4], [97, 103, 10, 5], [105, 100, 6, 4], [64, 72, 6, 3], [90, 63, 5, 3]];
    for (const [x, y, rx, ry] of moss) {
      ell(x, y, rx, ry, (px, py) => (hash(px, py) < 0.22 + (py - y + ry) / ry * 0.22 ? K : W), 1.5);
      for (let i = -1; i <= 1; i++) ell(x + i * rx * 0.55, y - ry * 0.7, 2.5, 2, dz(0.2), 1);
    }
    // 小石
    ell(116, 110, 8, 5.5, ball(116, 110, 8, 5.5, 0.1, 0.95), 1.5);
  }
  function scene(f) {
    bake("tray", tray);
    const beam = f / 48 * 190 - 24;
    ell(78, 100, 56, 21, (x, y) => {
      const d = Math.hypot((x - 79) / 1, (y - 104) * 2.4);
      const ripple = mod(d, 9) < 1.4 && d > 36;
      const lit = Math.abs(x + (y - 100) * 0.9 - beam) < 11;
      if (ripple) return lit && bay(x, y) < 0.5 ? W : K;
      return !lit && bay(x, y) < 0.09 ? K : W;
    }, 0);
    bake("rock", rock);
    twinkle(f, 6, 34, 94, 7);
    twinkle(f, 22, 72, 116, 5);
    twinkle(f, 36, 122, 91, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_suiban_stone_mono;
},
function(){
const turmeric_dye_roots_mono = (() => {
  // 鮮やかな黄金を染める乾燥ウコンの根束　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function root(x0, y0, x1, y1, r0, r1) {
    cap(x0, y0, x1, y1, r0, r1, (x, y) => {
      const ax = x1 - x0, ay = y1 - y0, L = Math.hypot(ax, ay);
      const t = ((x - x0) * ax + (y - y0) * ay) / L, s = ((x - x0) * -ay + (y - y0) * ax) / L;
      const side = s / Math.max(r0, r1) * (ay < 0 ? 1 : -1);
      if (mod(t + Math.abs(s) * 0.5 + hash(x >> 2, y >> 2) * 1.5, 7) < 1.2) return K;
      return bay(x, y) < clamp(0.34 + side * 0.42) ? K : W;
    }, 2);
  }
  function cut(x, y, rx, ry, a) {
    ell(x, y, rx, ry, K, 2, a);
    ell(x, y, rx - 1.5, ry - 1.5, W, 0, a);
    ell(x, y, rx * 0.62, ry * 0.62, K, 0, a);
    ell(x, y, rx * 0.62 - 1.2, ry * 0.62 - 1.2, dz(0.22), 0, a);
    ell(x - 1, y - 1, 2, 1.5, W, 0);
  }
  function roots() {
    root(72, 100, 42, 44, 11, 8);
    root(84, 100, 112, 42, 11, 8);
    root(47, 58, 31, 50, 6.5, 5.5);
    root(108, 55, 124, 58, 6.5, 5.5);
    root(60, 80, 34, 82, 8, 6);
    root(96, 78, 120, 86, 8, 6);
    root(78, 104, 77, 30, 13, 10);
    root(74, 52, 60, 24, 7, 6);
    root(80, 46, 96, 24, 7, 6);
    cut(59, 21, 8, 5.5, -0.45); cut(97, 21, 8, 5.5, 0.5); cut(77, 25, 10, 6.5, 0);
    cut(29, 49, 5, 7, -0.4); cut(126, 59, 5, 6.5, 0.2);
    // 麻ひも（中央の束を締める）
    poly([[61, 72], [78, 76], [95, 71], [94, 88], [78, 93], [62, 89]], (x, y) => {
      const v = y - Math.sin((x - 61) / 34 * Math.PI) * 4;
      if (mod(v, 5) < 1.2) return K;
      return mod(x + y * 2, 6) < 2 && mod(v, 5) > 2.5 ? K : W;
    }, 2.2);
    path([[88, 86], [96, 96], [92, 101]], W, 2.4, 1.6);
    path([[85, 87], [83, 100]], W, 2.4, 1.6);
    ell(86, 83, 5.5, 5, hatch(3, 1, 1, 1), 2);
  }
  function powder() {
    const top = bez([20, 136], [46, 130], [56, 100], [76, 100], 14).concat(bez([76, 100], [96, 100], [108, 130], [136, 136], 14));
    poly(top.concat([[124, 141], [78, 143], [34, 141]]), (x, y) => {
      const d = 0.24 + clamp((x - 56) / 80) * 0.55 + (y > 133 ? 0.15 : 0);
      return hash(x, y) < d * 0.55 || bay(x, y) < d * 0.5 ? K : W;
    }, 2);
    path(bez([74, 103], [68, 115], [60, 124], [46, 132]), W, 3);
    path(bez([80, 103], [88, 118], [96, 126], [114, 136]), dz(0.5), 2);
    cut(116, 128, 13, 8, -0.3);
    cut(40, 133, 9, 6, 0.3);
    for (const [x, y] of [[14, 139], [142, 140], [131, 119], [27, 123], [137, 130]]) ell(x, y, 2.2, 1.8, dz(0.3), 1);
  }
  function scene(f) {
    bake("roots", roots);
    bake("powder", powder);
    const src = [[24, 112], [40, 100], [116, 104], [132, 112], [20, 80], [134, 82], [50, 118], [104, 114]];
    for (let i = 0; i < src.length; i++) {
      const p = mod(f / 48 + i * 0.37, 1);
      const x = src[i][0] + Math.sin(p * TAU + i) * 4, y = src[i][1] - p * 34;
      const r = Math.sin(p * Math.PI);
      if (r > 0.75) spark(x, y, 4); else if (r > 0.25) bead(x, y, r * 1.8);
    }
    twinkle(f, 4, 66, 113, 7);
    twinkle(f, 20, 112, 30, 6);
    twinkle(f, 34, 96, 122, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return turmeric_dye_roots_mono;
},
function(){
const marimbula_bass_box_mono = (() => {
  // 金属の舌が並ぶ座って弾く大型箱マリンブラ　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  const wood = d => (x, y) => {
    const w = y + Math.sin(x * 0.07 + Math.floor(y / 9)) * 2.6;
    if (mod(Math.floor(w), 9) === 0 && hash(x >> 3, y >> 1) > 0.2) return K;
    return bay(x, y) < d ? K : W;
  };
  function box() {
    rr(24, 133, 16, 8, 2, K, 1); rr(104, 133, 16, 8, 2, K, 1);
    poly([[20, 30], [34, 16], [138, 16], [124, 30]], wood(0.08), 2);
    poly([[124, 30], [138, 16], [138, 118], [124, 134]], wood(0.6), 2);
    rect(20, 30, 105, 105, wood(0.26), 2);
    rect(24, 34, 97, 1, K); rect(24, 130, 97, 1, K);
    rect(24, 34, 1, 97, K); rect(120, 34, 1, 97, K);
    rect(21, 31, 103, 2, W);
    for (const [x, y] of [[28, 38], [116, 38], [28, 126], [116, 126]]) { ell(x, y, 2.6, 2.6, W, 1); dot(x, y, K); dot(x + 1, y, K); }
    // 響孔
    ell(72, 92, 29, 29, W, 2);
    ell(72, 92, 25, 25, K, 0);
    arc(72, 92, 27, 27, 0, TAU, hatch(4, 1, -1, 2), 2);
    arc(72, 92, 20, 20, 0.3, 1.9, dz(0.6), 2);
  }
  function bars() {
    rr(28, 41, 89, 10, 3, hatch(3, 1, 1, 1), 2);
    rect(30, 42, 85, 2, W);
    for (let i = 0; i < 6; i++) { ell(36 + i * 14.6, 46, 2.4, 2.4, W, 1.4); dot(36 + i * 14.6, 46, K); }
    rr(28, 57, 89, 7, 3, K, 1.5);
    rect(31, 59, 82, 1, W);
  }
  function tine(x, len, bend) {
    path([[x, 52], [x, 70], [x + bend * 0.25, len]], (px, py) => (px - x > 1.5 ? (px & 1 ? K : W) : px - x < -2.2 && bay(px, py) < 0.3 ? K : W), 8, 1.8);
    seg(x + 1 + bend * 0.2, 68, x + 1 + bend * 0.25, len - 3, dz(0.35), 1);
    rr(Math.round(x) - 5, 53, 11, 5, 2, dz(0.3), 1.4);
  }
  function scene(f) {
    bake("box", box);
    bake("bars", bars);
    for (let i = 0; i < 6; i++) {
      const t = mod(f - i * 7, 48);
      const bend = t < 14 ? Math.round(Math.sin(t * 1.35) * (14 - t) * 0.45 + (t < 2 ? 4 : 0)) : 0;
      const x = 36 + i * 14.6, len = 112 - Math.abs(i - 2.5) * 7 + bend;
      if (bend) tine(x, len, bend);
      else bake("tine" + i, () => tine(x, len, 0));
      if (t < 8 && t > 0) {
        const r = 4 + t;
        arc(x + bend * 0.25, len, r, r * 0.8, 0.5, 1.25, W, 1.5, 1);
        arc(x + bend * 0.25, len, r, r * 0.8, 1.9, 2.65, W, 1.5, 1);
      }
    }
    const p = mod(f, 24) / 24;
    if (p < 0.85) note(f < 24 ? 138 : 13, 62 - p * 40);
    twinkle(f, 10, 112, 46, 6);
    twinkle(f, 33, 40, 26, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marimbula_bass_box_mono;
},
function(){
const umbrella_drip_sleeve_mono = (() => {
  // 濡れた傘を包んで運ぶ水玉柄の吸水傘カバー　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function handle() {
    const hook = [[78, 58], [78, 32]].concat(bez([78, 32], [78, 13], [112, 13], [112, 32], 14), [[112, 40]]);
    path(hook, (x, y) => (mod(x + y * 2, 9) < 2 ? K : bay(x, y) < 0.22 ? K : W), 12, 2);
    path(bez([75, 33], [75, 19], [96, 17], [104, 23]), W, 2);
    ell(112, 41, 7, 4, K, 1); rect(108, 39, 8, 1, W);
    // たたんだ傘の先
    poly([[56, 56], [63, 34], [74, 40], [90, 36], [98, 56]], hatch(5, 1, 1, 2), 2);
    seg(63, 36, 70, 54, K, 2); seg(90, 38, 84, 54, K, 2);
    seg(65, 37, 72, 54, W, 1); seg(88, 39, 82, 54, W, 1);
    rr(72, 36, 13, 8, 2, W, 1.6);
  }
  const inBody = [[38, 56], [118, 56], [112, 124], [104, 140], [52, 140], [44, 124]];
  function sleeve() {
    // 持ち手ストラップ
    const strap = bez([42, 66], [8, 56], [8, 118], [46, 108], 22);
    path(strap, K, 10, 2);
    path(strap, (x, y) => (mod(x + y, 5) < 2 ? W : K), 3);
    poly(inBody, (x, y) => {
      const u = (x - 78) / 40;
      if (u < -0.62 && u > -0.78) return bay(x, y) < 0.45 ? K : W;
      if (u > 0.82) return bay(x, y) < 0.3 ? W : K;
      return K;
    }, 2);
    // 水玉（曲面に沿わせる）
    for (let row = 0; row < 5; row++) {
      for (let c = -3; c <= 3; c++) {
        const a = (c + (row & 1) * 0.5) * 0.44;
        if (Math.abs(a) > 1.35) continue;
        const x = 78 + Math.sin(a) * 37, y = 77 + row * 13 + Math.cos(a) * 4;
        ell(x, y, Math.max(1.2, 3.6 * Math.cos(a)), 3.6, W, 0);
      }
    }
    path(bez([47, 125], [62, 134], [94, 134], [109, 125]), W, 1.4);
    for (let x = 53; x < 104; x += 6) seg(x, 134, x + 2, 134, W, 1);
    rr(36, 100, 10, 14, 2, dz(0.2), 1.6); ell(41, 107, 2, 2, K, 0);
  }
  function pile() {
    const puffs = [];
    for (let i = 0; i <= 10; i++) puffs.push([38 + i * 8, 56 + Math.sin(i / 10 * Math.PI) * 6]);
    for (const [x, y] of puffs) ell(x, y, 7, 7.5, W, 2);
    for (const [x, y] of puffs) ell(x, y, 5.5, 6, (px, py) => (py - y > 1 && bay(px, py) < 0.4) || hash(px, py) < 0.08 ? K : W, 0);
    rr(40, 62, 77, 6, 3, K, 0);
  }
  function scene(f) {
    bake("handle", handle);
    bake("sleeve", sleeve);
    bake("pile", pile);
    const drops = [[54, 0, 74], [96, 16, 78], [70, 32, 92], [110, 40, 70]];
    for (const [x, at, y0] of drops) {
      const t = mod(f - at, 48);
      if (t < 20) {
        const y = y0 + t * t * 0.13;
        seg(x, y - 3 - t * 0.35, x, y - 1, W, 1.5, 1);
        cap(x, y - 2, x, y + 2, 1, 3, W, 1.5);
        dot(x + 1, y + 3, K);
      } else if (t < 26) spark(x, Math.min(133, y0 + 52), 7 - (t - 20));
    }
    twinkle(f, 6, 128, 74, 8);
    twinkle(f, 24, 30, 36, 7);
    twinkle(f, 36, 124, 126, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return umbrella_drip_sleeve_mono;
},
function(){
const fx_volcanic_ash_plume_mono = (() => {
  // 火の粉を混ぜた黒灰の煙が力強く湧き昇る噴煙　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function crater() {
    poly([[20, 142], [40, 130], [52, 116], [62, 112], [70, 118], [84, 113], [94, 112], [106, 122], [118, 132], [138, 142]], K, 2);
    path([[52, 119], [42, 130], [26, 140]], W, 1.4);
    path([[57, 124], [52, 134], [53, 140]], dz(0.4), 2);
    path([[98, 119], [112, 130], [130, 140]], dz(0.55), 2);
    // 溶岩の割れ目
    path([[72, 119], [68, 128], [72, 133], [66, 141]], W, 3);
    path([[83, 118], [88, 126], [86, 133], [94, 141]], W, 2);
    path([[70, 126], [60, 131]], W, 1);
    path([[88, 126], [99, 133], [103, 133]], W, 1);
    ell(78, 116, 17, 4, dz(0.15), 1);
  }
  function puff(cx, cy, r, seed) {
    const parts = [[0, 0, 0.78], [-0.55, 0.1, 0.52], [0.56, 0.02, 0.55], [-0.2, -0.5, 0.5], [0.3, -0.42, 0.46], [0.08, 0.42, 0.52]];
    const c = parts.map(p => [cx + p[0] * r, cy + p[1] * r, p[2] * r]);
    // 塊全体の輪郭を一度に取ってから、こぶを重ねる
    fill(cx - r * 1.2, cy - r * 1.05, cx + r * 1.2, cy + r * 1.05,
      (x, y) => c.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2]), K, 2.5);
    for (const [x, y, q] of c) {
      const q2 = (q - 0.5) * (q - 0.5);
      for (let py = Math.ceil(y - q); py <= y + q; py++) {
        for (let px = Math.ceil(x - q); px <= x + q; px++) {
          if ((px - x) * (px - x) + (py - y) * (py - y) > q2) continue;
          const l = -0.55 * (px - x) / q - 0.75 * (py - y) / q;
          const d = l > 0.62 ? 0.22 : clamp(0.62 - l * 0.55 + clamp((py - cy) / r) * 0.3 + seed * 0.04);
          dot(px, py, bay(px, py) < d ? K : W);
        }
      }
      arc(x, y, q - 1, q - 1, 3.5, 4.7, W, 1);
    }
  }
  function scene(f) {
    const list = [];
    for (let i = 0; i < 5; i++) {
      const p = mod(f / 48 + i / 5, 1);
      list.push([p, i]);
    }
    list.sort((a, b) => b[0] - a[0]);
    for (const [p, i] of list) {
      const grow = Math.min(1, p * 4);
      const fade = p > 0.82 ? 1 - (p - 0.82) / 0.18 * 0.65 : 1;
      const r = (11 + p * 21) * (0.65 + grow * 0.35) * fade;
      puff(78 + Math.sin(p * 5 + i * 2.5) * (4 + p * 14), 112 - p * 80, r, i % 3);
    }
    bake("crater", crater);
    for (let i = 0; i < 11; i++) {
      const p = mod(f / 48 * (1 + (i & 1)) + i * 0.29, 1);
      const side = (i & 1) ? 1 : -1;
      const x = 78 + side * (8 + p * (24 + (i * 13) % 34)) + Math.sin(p * 9 + i) * 3;
      const y = 112 - p * (50 + (i * 17) % 48) + p * p * 12;
      if (i % 4 === 0) spark(x, y, 5 * (1 - p) + 2);
      else {
        const r = 2.6 * (1 - p * 0.55);
        seg(x - side * (1 - p) * 4, y + (1 - p) * 6, x, y, W, 1, 1);
        bead(x, y, r);
      }
    }
    if (mod(f, 12) < 6) { bead(70, 112, 2); bead(88, 110, 1.6); }
    else { bead(80, 112, 2.2); bead(64, 110, 1.5); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_volcanic_ash_plume_mono;
}
]);
