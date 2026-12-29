window.pixelBatch("7801-mono",[
function(){
const foursquare_court_bounce_mono = (() => {
  // 四分割のマスで跳ねる四角ドッジ盤　12fps・48コマ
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

  const PADS = [
    { q: [[30, 66], [78, 66], [78, 96], [23, 96]], tone: dz(0.5), spot: [51, 84] },
    { q: [[78, 66], [126, 66], [133, 96], [78, 96]], tone: hatch(6, 1, 1, 2), spot: [105, 84] },
    { q: [[78, 96], [133, 96], [143, 133], [78, 133]], tone: dots(5, W, K, 2), spot: [109, 117] },
    { q: [[23, 96], [78, 96], [78, 133], [13, 133]], tone: hatch(5, 0, 1, 2), spot: [47, 117] }
  ];
  function scene(t) {
    const hop = Math.floor(t / 12), u = (t % 12) / 12;
    poly([[13, 133], [143, 133], [142, 143], [14, 143]], hatch(4, 1, 0, 1, dz(0.62)));
    line(15, 135, 141, 135, 1, W);
    poly([[30, 66], [126, 66], [143, 133], [13, 133]], W, 3);
    for (let i = 0; i < 4; i++) {
      const p = PADS[i], lit = i === hop && u < 0.4;
      poly(p.q, lit ? dz(0.08) : p.tone, 0);
    }
    line(78, 66, 78, 133, 5, K); line(78, 66, 78, 133, 2, W);
    line(23, 96, 133, 96, 5, K); line(23, 96, 133, 96, 2, W);
    path([[33, 69], [123, 69], [139, 130], [17, 130], [33, 69]], 1, W);
    const a = PADS[hop].spot, b = PADS[(hop + 1) % 4].spot;
    const x = a[0] + (b[0] - a[0]) * u, gy = a[1] + (b[1] - a[1]) * u;
    const h = Math.sin(u * Math.PI) * 36;
    const sq = t % 12 === 0 ? 4 : t % 12 === 1 || t % 12 === 11 ? 2 : 0;
    ell(x, gy + 5, 18 - h / 4, 6 - h / 10, dz(0.8), 0);
    if (u < 0.3) {
      const d = 22 + u * 20;
      for (const s of [-1, 1]) {
        line(x + s * d, gy + 3, x + s * (d + 5), gy + 1, 3, W, 1.6);
        line(x + s * (d - 4), gy - 7, x + s * (d + 1), gy - 12, 3, W, 1.6);
      }
    }
    const rx = 18 + sq, ry = 18 - sq, cy = gy - 12 - h + sq;
    ell(x, cy, rx, ry, sph(x, cy, rx, ry, 0.12, 0.92), 3);
    const spin = Math.sin(t / 48 * TAU * 2) * 3;
    arc(x - 10 + spin, cy, 16, ry - 1, -1.05, 1.05, 2, K, -1);
    arc(x - 8 + spin, cy, 16, ry - 4, -0.8, 0.8, 1, W, -1);
    ell(x - 7, cy - 7, 4, 3, W, -1);
    line(x - 2, cy - 11, x + 1, cy - 12, 2, W);
    arc(x, cy, rx - 3, ry - 3, 0.5, 1.5, 2, W);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foursquare_court_bounce_mono;
},
function(){
const smart_water_leak_sensor_mono = (() => {
  // 水滴を検知して光る丸い漏水アラーム　12fps・48コマ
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

  function drop(cx, top, bot, r) {
    const cy = bot - r, p = [[cx, top]];
    for (let i = 0; i <= 14; i++) {
      const a = -0.5 + i / 14 * (Math.PI + 1);
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return p;
  }
  function scene(t) {
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 12) % 24) / 24;
      const rx = 51 + u * 17, ry = 30 + u * 14;
      const w = 6 - u * 3.5;
      if (u < 0.6) arc(78, 104, rx, ry, 0, TAU, w, W, 1.6);
      else for (let i = 0; i < 20; i++) arc(78, 104, rx, ry, i * TAU / 20, i * TAU / 20 + 0.17, w, W, 1.6);
    }
    for (const [x] of [[48], [104]]) {
      rr(x - 2, 128, 10, 7, 2, hatch(2, 1, 0, 1), 2);
    }
    ell(78, 110, 46, 22, cylX(32, 124, 0.1, 0.85), 3);
    poly([[32, 96], [124, 96], [124, 110], [32, 110]], cylX(32, 124, 0.04, 0.8), 0);
    line(31, 96, 31, 111, 3); line(125, 96, 125, 111, 3);
    arc(78, 106, 46, 22, 0.05, Math.PI - 0.05, 2);
    arc(78, 108, 46, 22, 0.25, Math.PI - 0.25, 1, W);
    for (let x = 58; x <= 98; x += 5) line(x, 122 - Math.round(Math.abs(x - 78) / 12), x, 126 - Math.round(Math.abs(x - 78) / 12), 2, K);
    ell(78, 96, 46, 22, sph(56, 84, 92, 44, 0, 0.42), 3);
    arc(78, 96, 39, 18, 0, TAU, 1);
    arc(78, 95, 39, 18, 0.35, 2.8, 1, W);
    const on = t % 12 < 7;
    ell(78, 96, 24, 11, on ? dz(0.3) : hatch(3, 1, 1, 1), 2);
    ell(78, 96, 18, 8, on ? W : dz(0.7), 1.6);
    if (on) {
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + 0.26;
        line(78 + Math.cos(a) * 28, 96 + Math.sin(a) * 13, 78 + Math.cos(a) * 34, 96 + Math.sin(a) * 16, 2, K);
      }
    }
    const b = Math.round(wave(t, 24) * 3);
    const d = drop(78, 20 + b, 86 + b, 22);
    poly(d, sph(70, 56 + b, 36, 40, 0.14, 0.88), 3);
    arc(78, 64 + b, 15, 15, 1.9, 3.3, 4, W);
    line(66, 53 + b, 72, 41 + b, 3, W);
    ell(84, 74 + b, 3, 2, W, -1);
    for (const x of [71, 87]) { ell(x, 62 + b, 2, 3, K, 0); line(x - 1, 60 + b, x - 1, 61 + b, 1, W); }
    arc(79, 68 + b, 4, 3, 0.3, Math.PI - 0.3, 2);
    const f = (t % 24) / 24;
    if (f < 0.6) {
      const o = 30 + f * 12;
      for (const s of [0, Math.PI]) {
        arc(78, 56, o, o * 0.75, s - 0.45, s + 0.35, 4, W, 1.6);
        if (f > 0.2) arc(78, 56, o + 10, o * 0.75 + 6, s - 0.35, s + 0.25, 3, W, 1.6);
      }
    }
    spark(116, 24, 10 * pulse(t, 6, 10, 13, 19));
    spark(40, 30, 8 * pulse(t, 28, 32, 35, 41));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_water_leak_sensor_mono;
},
function(){
const brass_pen_nib_holder_mono = (() => {
  // 斜め軸が美しいカリグラフィーペン軸　12fps・48コマ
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
    const sw = wave(t, 48) * 0.085;
    const PX = 126, PY = 126, ang = -Math.PI * 0.75 + sw;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const P = (u, v) => [PX + dx * u * 0.97 - dy * v, PY + dy * u * 0.97 + dx * v];
    const Q = list2 => list2.map(q => P(q[0], q[1]));
    const vOf = (x, y) => -(x - PX) * dy + (y - PY) * dx;
    const metal = (mid, half, lo, hi) => (x, y) => {
      const v = (vOf(x, y) - mid) / half;
      if (Math.abs(v + 0.4) < 0.17) return W;
      return th(x, y) < lo + (hi - lo) * clamp(Math.abs(v + 0.4) * 0.85) ? K : W;
    };
    // インクの曲線
    const ink = clamp(((t + 30) % 48) / 34);
    const fl = [];
    for (let i = 0; i <= 60 * ink; i++) {
      const s = i / 60;
      fl.push([16 + s * 72 + Math.sin(s * TAU * 2) * 8, 126 + Math.sin(s * TAU * 1.5) * 9 - s * 6 + (1 - Math.cos(s * TAU * 2)) * 2]);
    }
    if (fl.length > 1) {
      for (let i = 1; i < fl.length; i++) line(fl[i - 1][0], fl[i - 1][1], fl[i][0], fl[i][1], 2 + Math.abs(Math.sin(i / 6)) * 4, K);
    }
    const shaft = Q([[-13, -4], [-6, -6], [14, -9], [44, -10], [66, -7], [86, -7], [86, 7], [66, 7], [44, 10], [14, 9], [-6, 6], [-13, 4]]);
    poly(shaft, (x, y) => {
      const v = vOf(x, y) / 10;
      if (Math.abs(v + 0.45) < 0.13) return W;
      if (Math.abs(v + 0.45) < 0.3) return th(x, y) < 0.5 ? K : W;
      if (v > 0.55 && v < 0.75) return th(x, y) < 0.7 ? K : W;
      return K;
    }, 3);
    path(Q([[0, 3], [20, 5], [40, 6], [56, 4]]), 1, W);
    for (const u of [30, 34]) path(Q([[u, -9], [u, 9]]), 2, W, -1);
    poly(Q([[62, -10], [71, -10], [71, 10], [62, 10]]), metal(0, 10, 0, 0.85), 2);
    for (const u of [65, 68]) path(Q([[u, -10], [u, 10]]), 1, K);
    poly(Q([[83, -8], [97, -8], [97, 8], [83, 8]]), metal(0, 8, 0, 0.85), 2);
    path(Q([[86, -8], [86, 8]]), 1, K); path(Q([[94, -8], [94, 8]]), 1, K);
    // 斜めのフランジ
    poly(Q([[82, 4], [93, 4], [100, 19], [97, 28], [90, 27], [86, 17]]), metal(16, 14, 0.04, 0.75), 2);
    path(Q([[87, 8], [93, 22]]), 1, K);
    // ペン先
    const nib = Q([[89, 18], [97, 14], [112, 15], [128, 22], [147, 30], [127, 34], [111, 38], [97, 36], [90, 30]]);
    poly(nib, metal(26, 12, 0.02, 0.62), 3);
    path(Q([[115, 27], [145, 30]]), 1.6, K);
    const hole = P(113, 27);
    ell(hole[0], hole[1], 3, 3, K, 0);
    path(Q([[93, 20], [105, 19], [121, 24]]), 1, K);
    path(Q([[94, 33], [106, 34], [122, 32]]), 1, K);
    poly(Q([[90, 20], [96, 20], [96, 32], [90, 30]]), hatch(3, 1, 1, 1), 1);
    const gl = (t % 24) / 24;
    if (gl < 0.85) path(Q([[96 + gl * 46 - 4, 18 + gl * 11], [96 + gl * 46 + 1, 22 + gl * 9]]), 3, W, -1);
    const tip = P(148, 30);
    ell(tip[0], tip[1] + 1, 2, 2, K, 0);
    spark(P(143, 20)[0], P(143, 20)[1], 12 * pulse(t, 8, 13, 17, 25));
    spark(P(70, -17)[0], P(70, -17)[1], 8 * pulse(t, 26, 31, 34, 41));
    spark(56, 93, 6 * pulse(t, 36, 39, 42, 47));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_pen_nib_holder_mono;
},
function(){
const rolling_library_ladder_mono = (() => {
  // レールを滑る真鍮フック付きの書棚梯子　12fps・48コマ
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
    const off = Math.round(wave(t, 48) * 15);
    const c = 78 + off;
    const L = y => c - 19 - (y - 30) * 0.1, R = y => c + 19 + (y - 30) * 0.1;
    for (const x of [14, 136]) {
      rr(x, 16, 7, 24, 2, cylX(x, x + 7, 0, 0.75), 2);
      ell(x + 3, 16, 5, 4, sph(x + 3, 16, 5, 4, 0, 0.8), 2);
      ell(x + 3, 36, 1, 1, K, 0);
    }
    rr(12, 26, 133, 8, 3, cylY(26, 33, 0, 0.8), 2);
    for (let i = 0; i < 7; i++) {
      const y = 49 + i * 12.5;
      poly([[L(y), y], [R(y), y], [R(y) + 1, y + 6], [L(y) - 1, y + 6]], hatch(9, 1, 3, 1, W), 2);
      line(L(y), y + 5, R(y), y + 5, 2, K);
      line(L(y) + 7 + i % 3 * 5, y + 2, L(y) + 17 + i % 3 * 5, y + 2, 1, K);
    }
    for (const F of [L, R]) {
      poly([[F(36) - 4, 36], [F(36) + 4, 36], [F(134) + 5, 134], [F(134) - 5, 134]], (x, y) => {
        const d = x - F(y);
        if (d < -2) return W;
        if (d < 2) return mod(Math.round(d * 2 + Math.sin(y / 9) * 3), 5) === 0 || mod(y * 3 + x, 37) === 0 ? K : (th(x, y) < 0.18 ? K : W);
        return th(x, y) < 0.68 ? K : W;
      }, 3);
      const hx = F(36);
      // 上端の真鍮フック
      const hook = [[hx, 46], [hx, 29], [hx + 1, 21], [hx + 5, 17], [hx + 10, 18], [hx + 13, 23], [hx + 12, 28]];
      path(hook, 6, W, 2);
      path([[hx + 1, 45], [hx + 2, 28], [hx + 3, 22], [hx + 6, 19], [hx + 10, 20]], 1, K);
      ell(hx + 12, 29, 3, 3, W, 2);
      rr(hx - 4, 39, 9, 9, 2, dz(0.3), 1.6);
      ell(hx, 43, 1, 1, K, 0);
    }
    for (const F of [L, R]) {
      const x = Math.round(F(136));
      rr(x - 6, 130, 12, 8, 2, cylX(x - 6, x + 6, 0, 0.8), 2);
      ell(x, 139, 7, 7, K, 2);
      ell(x, 139, 4, 4, W, 0);
      const a = off / 6;
      line(x - Math.cos(a) * 3, 139 - Math.sin(a) * 3, x + Math.cos(a) * 3, 139 + Math.sin(a) * 3, 1, K);
      line(x + Math.sin(a) * 3, 139 - Math.cos(a) * 3, x - Math.sin(a) * 3, 139 + Math.cos(a) * 3, 1, K);
      ell(x, 139, 1, 1, K, 0);
    }
    const v = wave(t + 12, 48);
    if (Math.abs(v) > 0.55) {
      const d = v > 0 ? -1 : 1, e = d < 0 ? L(90) : R(90);
      for (let i = 0; i < 3; i++) line(e + d * 11, 68 + i * 22, e + d * (20 + (i % 2) * 5), 68 + i * 22, 3, W, 1.6);
    }
    spark(c - 8, 21, 9 * pulse(t, 30, 34, 36, 43));
    spark(130, 24, 8 * pulse(t % 24, 2, 6, 8, 13));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rolling_library_ladder_mono;
},
function(){
const marine_epirb_beacon_mono = (() => {
  // 海上で赤灯を点滅させる黄色い救難発信機　12fps・48コマ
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
    const b = Math.round(wave(t, 24) * 2);
    const flash = t % 12 < 6, alt = t % 24 < 12;
    const LX = 66, LY = 37 + b;
    if (flash) {
      const u = (t % 12) / 6;
      for (let k = 0; k < 2; k++) {
        const r = 26 + u * 7 + k * 13;
        arc(LX, LY, r, r * 0.8, Math.PI - 0.55, Math.PI + 0.4, 5 - k * 2, alt ? W : dz(0.5), 1.6);
        arc(LX, LY, r, r * 0.8, -0.4, 0.45, 5 - k * 2, alt ? W : dz(0.5), 1.6);
      }
      for (const a of [-2.3, -1.57, -0.85]) line(LX + Math.cos(a) * 20, LY + Math.sin(a) * 20, LX + Math.cos(a) * (24 + u * 2), LY + Math.sin(a) * (24 + u * 2), 4, alt ? W : K, 1.6);
    }
    // アンテナ
    path([[91, 67 + b], [105, 59 + b]], 7, hatch(3, 1, 1, 1), 2);
    path([[105, 59 + b], [113 + wave(t, 24, 1) * 2, 21 + b]], 3, W, 2);
    ell(113 + wave(t, 24, 1) * 2, 20 + b, 4, 4, dz(0.6), 2);
    rr(101, 54 + b, 9, 10, 3, cylX(101, 110, 0.1, 0.85), 2);
    // 本体
    const body = [[46, 68 + b], [52, 61 + b], [82, 61 + b], [89, 68 + b], [95, 88 + b], [91, 132 + b], [43, 132 + b], [39, 88 + b]];
    poly(body, cylX(39, 95, 0.02, 0.62), 3);
    poly([[41, 98 + b], [93, 98 + b], [92, 114 + b], [42, 114 + b]], K, 0);
    for (let x = 44; x < 92; x += 14) poly([[x + 5, 100 + b], [x + 11, 100 + b], [x + 6, 112 + b], [x, 112 + b]], W, 0);
    line(47, 70 + b, 45, 95 + b, 3, W);
    line(46, 118 + b, 47, 126 + b, 3, W);
    rr(55, 69 + b, 25, 23, 3, W, 2);
    rr(64, 72 + b, 7, 17, 1, K, 0);
    rr(59, 77 + b, 17, 7, 1, K, 0);
    for (const [x, y] of [[47, 92], [86, 92]]) { ell(x, y + b, 2, 2, K, 0); line(x - 1, y - 1 + b, x, y - 1 + b, 1, W); }
    rr(48, 50 + b, 37, 12, 3, cylX(48, 85, 0.3, 0.95), 2);
    for (let x = 54; x < 82; x += 6) line(x, 53 + b, x, 59 + b, 2, K);
    // ストロボ
    const dome = [[52, 50 + b], [52, 37 + b]];
    for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; dome.push([LX + Math.cos(a) * 14, LY + Math.sin(a) * 14]); }
    dome.push([80, 50 + b]);
    poly(dome, flash ? W : lin(52, 24, 80, 50, 0.05, 0.7), 3);
    ell(LX, LY + 4, 6, 8, flash ? (alt ? dz(0.45) : W) : K, 1.6);
    if (!flash) line(LX - 2, LY, LX - 2, LY + 3, 2, W);
    arc(LX, LY + 1, 10, 10, 3.4, 4.4, 2, flash ? K : W);
    line(53, 47 + b, 79, 47 + b, 1, K);
    if (flash) spark(LX, LY + 2, alt ? 13 : 17);
    // 海面
    const sea = [];
    for (let x = 12; x <= 144; x += 3) sea.push([x, 124 + Math.sin(x / 10 + t / 24 * TAU) * 3.5]);
    sea.push([144, 131], [136, 139], [110, 142], [46, 142], [20, 139], [12, 131]);
    poly(sea, (x, y) => {
      const s = y - 124 - Math.sin(x / 10 + t / 24 * TAU) * 3.5;
      if (s < 3) return W;
      if (mod(s + Math.sin(x / 7 - t / 24 * TAU) * 2, 8) < 2) return W;
      return th(x, y) < 0.45 + s / 50 ? K : W;
    }, 2);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marine_epirb_beacon_mono;
},
function(){
const ciliate_stentor_trumpet_mono = (() => {
  // ラッパ型で繊毛が回る微生物ラッパムシ　12fps・48コマ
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
    const sway = wave(t, 48) * 5;
    const cx = y => 77 + sway * (136 - y) / 90;
    const hw = y => 9 + 38 * Math.pow(clamp((118 - y) / 70), 2) + (y > 120 ? (y - 120) * 0.7 : 0);
    const top = cx(48), RX = 49, RY = 19, TY = 48;
    // 固着部の根
    for (const d of [-18, -8, 5, 16]) path([[cx(134), 134], [cx(134) + d * 0.6, 140], [cx(134) + d, 143]], 3, W, 1.6);
    const L = [], R = [];
    for (let y = 48; y <= 136; y += 4) { L.push([cx(y) - hw(y), y]); R.push([cx(y) + hw(y), y]); }
    poly(L.concat(R.reverse()), (x, y) => {
      const u = (x - cx(y)) / hw(y);
      const d = clamp(Math.pow(Math.abs(u + 0.25), 2.2) * 0.72 + (u > 0.6 ? 0.18 : 0) - 0.02);
      return th(x, y) < d ? K : W;
    }, 3);
    // 縦の繊毛列
    for (let k = -3; k <= 3; k++) {
      const p = [];
      for (let y = 58; y <= 130; y += 6) p.push([cx(y) + hw(y) * k / 4, y + Math.abs(k)]);
      for (let i = 1; i < p.length; i++) {
        line(p[i - 1][0], p[i - 1][1], (p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2, k < -1 || k > 1 ? 1.6 : 1, K, -1);
      }
    }
    // 数珠状の核
    for (let i = 0; i < 6; i++) {
      const y = 72 + i * 9, x = cx(y) + Math.sin(i * 1.25 + 0.8) * 8;
      ell(x, y, 5.5, 5, sph(x, y, 6, 6, 0.25, 0.95), 1.6);
      ell(x - 2, y - 2, 1, 1, W, 0);
    }
    for (const [ox, y, r] of [[-20, 72, 6], [19, 78, 4], [-8, 104, 3.5]]) {
      const rr2 = r + wave(t, 24, ox) * 0.8;
      ell(cx(y) + ox, y, rr2, rr2, W, 1.6);
      arc(cx(y) + ox, y, rr2 - 2, rr2 - 2, 0.2, 1.8, 1);
    }
    // 口縁の繊毛
    for (let i = 0; i < 34; i++) {
      const a = i / 34 * TAU, w = Math.sin(t / 12 * TAU - i * 1.2);
      const x = top + Math.cos(a) * RX, y = TY + Math.sin(a) * RY;
      const b = a + w * 0.55, len = 10 + w * 2.5;
      path([[x, y], [x + Math.cos(a) * len * 0.55, y + Math.sin(a) * len * 0.55], [x + Math.cos(b) * len, y + Math.sin(b) * len * 0.8]], 2, W, 1.6);
    }
    ell(top, TY, RX, RY, W, 3);
    ell(top, TY + 1, RX - 7, RY - 4, lin(top, TY - 12, top, TY + 16, 0.95, 0.3), 1.6);
    arc(top + 4, TY + 2, 26, 9, 0.4, 5.4, 2, W);
    arc(top + 7, TY + 3, 14, 5, 1.2, 6.2, 2, W);
    ell(top + 9, TY + 4, 6, 3, K, 0);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU + t / 48 * TAU / 4;
      line(top + Math.cos(a) * (RX - 4), TY + Math.sin(a) * (RY - 2.5), top + Math.cos(a) * (RX - 2), TY + Math.sin(a) * (RY - 1), 1, K);
    }
    // 吸い寄せられる粒
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48, a = u * 6 + i * TAU / 6;
      const r = (1 - u) * 40 + 6;
      const x = top + Math.cos(a) * r * 1.25, y = 40 + Math.sin(a) * r * 0.42 - (1 - u) * 14;
      const s = u < 0.75 ? 3 : 2;
      ell(x, y, s, s, i % 2 ? W : K, i % 2 ? 1.6 : 0);
    }
    spark(24, 104, 10 * pulse(t, 10, 15, 18, 25));
    spark(128, 118, 8 * pulse(t, 30, 34, 36, 43));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ciliate_stentor_trumpet_mono;
},
function(){
const key_finder_tray_leather_mono = (() => {
  // 玄関で鍵と小銭を受ける四隅留めの革トレイ　12fps・48コマ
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
    const leather = d => (x, y) => {
      const h = mod(x * 7 + y * 13 + ((x * y) % 11), 23);
      if (h === 0) return d > 0.5 ? W : K;
      return th(x, y) < d ? K : W;
    };
    const stitch = (x0, y0, x1, y1) => {
      const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 8);
      for (let i = 0; i < n; i++) {
        const a = (i + 0.15) / n, b = (i + 0.7) / n;
        line(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b, 2, W, 1);
      }
    };
    const RIM = [[25, 42], [131, 42], [145, 116], [11, 116]];
    const BOT = [[39, 56], [117, 56], [125, 104], [31, 104]];
    // 外側の厚み
    poly([[11, 116], [145, 116], [138, 130], [18, 130]], cylY(114, 134, 0.3, 0.9), 3);
    poly(RIM, W, 3);
    poly([RIM[0], RIM[1], BOT[1], BOT[0]], leather(0.68), 1.6);
    poly([RIM[0], BOT[0], BOT[3], RIM[3]], leather(0.55), 1.6);
    poly([RIM[1], RIM[2], BOT[2], BOT[1]], leather(0.18), 1.6);
    poly([BOT[3], BOT[2], RIM[2], RIM[3]], leather(0.08), 1.6);
    poly(BOT, leather(0.36), 1.6);
    stitch(33, 47, 123, 47); stitch(36, 111, 120, 111); stitch(137, 111, 141, 111);
    stitch(27, 52, 19, 103); stitch(129, 52, 137, 103);
    stitch(24, 123, 132, 123);
    for (const [x, y] of [[29, 46], [127, 46], [22, 109], [134, 109]]) {
      ell(x, y, 7, 5.5, sph(x, y, 8, 7, 0, 0.85), 2);
      ell(x, y, 2.5, 2, K, 0);
      line(x - 4, y - 2, x - 2, y - 3, 1, W);
    }
    // 硬貨
    for (const [x, y, r] of [[99, 90, 11], [83, 94, 9]]) {
      ell(x + 2, y + 3, r, r * 0.6, dz(0.75), 0);
      ell(x, y + 1, r, r * 0.6, hatch(2, 1, 0, 1), 2);
      ell(x, y - 1, r, r * 0.6, sph(x, y - 1, r, r * 0.6, 0, 0.5), 1.6);
      arc(x, y - 1, r - 3, r * 0.6 - 2, 0, TAU, 1);
      line(x, y - 3, x, y + 1, 2);
    }
    // 鍵
    const keyShape = (dx, dy, tone, lw) => {
      ell(52 + dx, 76 + dy, 14, 12, tone, lw);
      cap(62 + dx, 75 + dy, 109 + dx, 67 + dy, 3.6, 3.6, tone, lw);
      poly([[91 + dx, 72 + dy], [99 + dx, 70 + dy], [101 + dx, 82 + dy], [93 + dx, 83 + dy]], tone, lw);
      poly([[102 + dx, 70 + dy], [108 + dx, 69 + dy], [110 + dx, 79 + dy], [104 + dx, 80 + dy]], tone, lw);
    };
    keyShape(3, 5, dz(0.8), 0);
    keyShape(0, 0, W, 2);
    ell(52, 76, 14, 12, sph(46, 70, 24, 22, 0, 0.7), -1);
    ell(50, 76, 6, 5, leather(0.6), 2);
    line(65, 77, 108, 70, 2, dz(0.5), -1);
    line(66, 73, 106, 66, 1, W);
    cap(68, 72, 69, 78, 2, 2, W, 1.6);
    arc(52, 76, 11, 9, 3.3, 4.6, 2, W);
    // 鍵のきらめき
    const gx = 40 + (t % 48) * 2.2;
    if (gx < 112) path([[gx + 6, 62], [gx - 4, 88]], 4, (x, y) => (th(x, y) < 0.75 ? W : K), -1);
    spark(46, 67, 12 * pulse(t, 22, 27, 30, 37));
    spark(108, 68, 10 * pulse(t, 34, 38, 41, 47));
    spark(127, 42, 7 * pulse(t, 6, 10, 12, 18));
    spark(103, 86, 7 * pulse(t, 12, 16, 19, 25));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return key_finder_tray_leather_mono;
},
function(){
const fx_emerald_bamboo_slash_mono = (() => {
  // 青竹の葉が舞い散る鋭い一閃の翠斬撃軌跡　12fps・48コマ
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

  function leaf(x, y, a, len, wid) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (p, q) => [x + c * p - s * q, y + s * p + c * q];
    const up = [], dn = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, w = wid * Math.sin(Math.pow(u, 0.7) * Math.PI) * (1 - u * 0.15);
      up.push(P(-len + u * len * 2, -w)); dn.push(P(-len + u * len * 2, w * 0.85));
    }
    poly(up.concat(dn.reverse()), (i, j) => {
      const v = -(i - x) * s + (j - y) * c, p = (i - x) * c + (j - y) * s;
      if (v < 0) return mod(p - v * 2, 6) < 1 ? K : W;
      return th(i, j) < 0.55 + (p < 0 ? 0.25 : 0) ? K : W;
    }, 2.5);
    path([P(-len - 5, 0), P(-len * 0.3, -0.5), P(len * 0.75, 0)], 1.6, K);
  }
  function scene(t) {
    const u = (t + 14) % 48;
    const head = u < 8 ? 35 + u * 15 : 140;
    const thick = u < 8 ? 15 : u < 24 ? 15 - (u - 8) * 0.25 : u < 40 ? 11 - (u - 24) * 0.55 : 1.5;
    const tail = u < 28 ? 12 : 12 + (u - 28) * 5;
    const Y = x => 85 - (x - 78) * 0.17 - Math.sin((x - 10) / 136 * Math.PI) * 6;
    const blade = (k, tone, lift, lw) => {
      if (head - tail < 6) return;
      const a = [], b = [];
      for (let i = 0; i <= 24; i++) {
        const x = tail + (head - tail) * i / 24, f = i / 24;
        const w = thick * k * 2.5 * Math.pow(f, 1.5) * Math.pow(1 - f, 0.6);
        a.push([x, Y(x) - w + lift]); b.push([x, Y(x) + w * 0.7 + lift]);
      }
      poly(a.concat(b.reverse()), tone, lw);
    };
    // 一閃
    if (head - tail > 6) line(tail, Y(tail), head, Y(head), 3, W, 1.6);
    blade(1, (x, y) => (mod(y + x * 0.17, 5) < 2.6 ? K : W), 0, 3);
    blade(0.66, dz(0.38), -1, 1);
    blade(0.4, W, -2, 1);
    for (let i = 0; i < 5; i++) {
      const x = 18 + ((i * 29 + u * 4) % 96), side = i % 2 ? 1 : -1;
      const y = Y(x) + side * (thick + 9 + (i % 3) * 4);
      if (thick > 5) line(x, y, x + 20 - (i % 3) * 4, y - 3.4, 2.4, W, 1.6);
    }
    // 舞う竹の葉
    const set = [[35, 40, 0.6, 19], [95, 33, -0.55, 18], [118, 118, 0.85, 19], [62, 124, -0.35, 20], [27, 116, 2.0, 14], [123, 36, 2.45, 13]];
    for (let i = 0; i < set.length; i++) {
      const [x, y, a, n] = set[i], ph = i * 1.7;
      const spin = a + wave(t, 48, ph) * 0.8;
      const flip = 0.35 + 0.65 * Math.abs(Math.cos(t / 48 * TAU + ph));
      leaf(x + wave(t, 48, ph + 1) * 4, y + wave(t, 24, ph) * 4, spin, n, Math.max(3, n * 0.36 * flip));
    }
    for (let i = 0; i < 9; i++) {
      const v = (u + i * 5) % 24;
      if (v < 13) {
        const x = 24 + (i * 37) % 108, y = Y(x) + (i % 2 ? 1 : -1) * (14 + v * 1.6);
        const r = v < 7 ? 3 : 2;
        poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], W, 1.6);
      }
    }
    if (u < 24) spark(head - 7, Y(head - 7), u < 8 ? 12 : 12 - (u - 8) * 0.65);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_emerald_bamboo_slash_mono;
},
function(){
const person_weather_observer_mono = (() => {
  // 百葉箱の前で風速計を掲げる気象観測員　12fps・48コマ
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
    // 地面
    ell(76, 140, 63, 5, hatch(4, 1, 1, 1, dz(0.35)), 2);
    // 百葉箱
    for (const x of [17, 49]) rr(x, 96, 6, 45, 1, cylX(x, x + 6, 0, 0.6), 2);
    line(20, 100, 52, 132, 2, K); line(52, 100, 20, 132, 2, K);
    rr(14, 58, 44, 40, 1, W, 2);
    for (let y = 63; y < 94; y += 6) {
      poly([[18, y], [54, y], [54, y + 3], [18, y + 3]], dz(0.72), 0);
      line(18, y + 4, 54, y + 4, 1, K);
    }
    rr(34, 60, 4, 36, 0, W, 1);
    ell(39, 80, 1.5, 2, K, 0);
    poly([[9, 58], [36, 42], [63, 58]], lin(20, 44, 56, 60, 0, 0.55), 2.5);
    line(14, 55, 36, 42, 2, W);
    rr(11, 57, 50, 5, 1, hatch(3, 1, 0, 1), 2);
    // 長靴
    for (const x of [74, 95]) {
      rr(x, 124, 14, 16, 3, K, 2);
      rr(x - 3, 134, 19, 7, 3, K, 2);
      line(x + 3, 127, x + 3, 134, 2, W);
    }
    // 雨合羽
    poly([[76, 88], [104, 88], [113, 127], [68, 127]], cylX(68, 113, 0.02, 0.7), 3);
    line(90, 90, 91, 126, 2, K);
    for (const y of [97, 107, 117]) { ell(86, y, 2, 2, K, 0); ell(95, y, 1, 1, K, 0); }
    line(72, 116, 83, 116, 2, K); line(98, 116, 109, 116, 2, K);
    // 左腕
    cap(78, 92, 69, 108, 6.5, 5, cylX(62, 84, 0.05, 0.75), 2);
    ell(68, 112, 4.5, 4.5, dz(0.12), 2);
    // 顔
    ell(90, 72, 17, 18, W, 3);
    rr(72, 66, 8, 17, 3, hatch(3, 1, -1, 1, K, W), 1.6);
    const blink = t % 48 > 43;
    for (const x of [86, 99]) {
      if (blink) line(x - 2, 70, x + 2, 70, 2);
      else { ell(x, 69, 2.5, 3.5, K, 0); line(x - 1, 67, x, 67, 1, W); }
    }
    ell(82, 78, 3, 2, dz(0.45), 0); ell(104, 77, 2, 2, dz(0.45), 0);
    ell(93, 82, 3, 3, K, 0); ell(93, 83, 1, 1, W, 0);
    // 帽子
    const hat = [[72, 61]];
    for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; hat.push([90 + Math.cos(a) * 19, 58 + Math.sin(a) * 17]); }
    hat.push([110, 58]);
    poly(hat, sph(86, 50, 24, 20, 0, 0.62), 3);
    poly([[64, 66], [72, 57], [108, 55], [119, 63], [103, 62], [74, 64]], W, 2.5);
    line(73, 60, 108, 58, 2, hatch(2, 1, 0, 1));
    // 掲げた右腕
    path([[101, 92], [116, 82]], 12, cylY(78, 98, 0.05, 0.7), 2.5);
    path([[116, 82], [118, 63]], 11, cylX(111, 125, 0.02, 0.65), 2.5);
    ell(118, 60, 6, 6, W, 2);
    line(115, 59, 122, 59, 1, K); line(115, 62, 121, 62, 1, K);
    line(118, 56, 118, 29, 3, W, 2);
    // 三杯風速計
    const spin = t / 16 * TAU;
    const cups = [0, 1, 2].map(i => spin + i * TAU / 3).sort((a, b) => Math.sin(a) - Math.sin(b));
    const cup = a => {
      const x = 118 + Math.cos(a) * 20, y = 30 + Math.sin(a) * 9;
      line(118, 30, x, y, 2, W, 1.6);
      ell(x, y, 7.5, 7, sph(x - 2, y - 2, 10, 10, 0, 0.95), 2);
      if (Math.cos(a) > 0.35) ell(x - 3, y, 2.5, 5, K, 0);
      if (Math.cos(a) < -0.35) ell(x + 3, y, 2.5, 5, K, 0);
    };
    cups.filter(a => Math.sin(a) < 0).forEach(cup);
    ell(118, 30, 4, 5, W, 2);
    ell(118, 30, 1.5, 1.5, K, 0);
    cups.filter(a => Math.sin(a) >= 0).forEach(cup);
    // 風
    for (let i = 0; i < 2; i++) {
      const x = 14 + ((t + i * 24) % 48) * 0.9, y = 18 + i * 14;
      path([[x, y], [x + 17, y], [x + 22, y - 2], [x + 21, y - 6], [x + 17, y - 5]], 2, W, 1.6);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_weather_observer_mono;
},
function(){
const pedestrian_bollard_retract_mono = (() => {
  // 地面から上下して道を塞ぐ電動昇降ポール　12fps・48コマ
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
    const u = (t + 16) % 48;
    const k = u < 16 ? u / 16 : u < 34 ? 1 : u < 44 ? 1 - (u - 34) / 10 : 0;
    const s = k * k * (3 - 2 * k), h = Math.round(12 + s * 74);
    // 舗装と側面
    poly([[29, 90], [127, 90], [144, 130], [12, 130]], (x, y) => (th(x, y) < 0.12 || mod(x * 11 + y * 5, 41) === 0 ? K : W), 3);
    poly([[12, 130], [144, 130], [143, 141], [13, 141]], hatch(5, 1, 1, 1, dz(0.55)), 3);
    for (const y of [102, 118]) line(29 - (y - 90) * 0.42, y, 127 + (y - 90) * 0.42, y, 1, K);
    for (const [x, y] of [[48, 90], [80, 90], [108, 90], [34, 102], [122, 102], [32, 118], [112, 118], [68, 119]]) line(x, y, x + (x - 78) * 0.09, y + 11, 1, K);
    ell(78, 116, 42, 15, sph(64, 108, 70, 30, 0, 0.75), 3);
    ell(78, 115, 33, 11, W, 1.6);
    ell(78, 115, 29, 9, K, 1);
    for (const x of [41, 115]) { ell(x, 115, 2, 1.5, K, 0); line(x - 1, 113, x, 113, 1, W); }
    const top = 115 - h;
    const body = [[55, top]];
    body.push([101, top]);
    for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; body.push([78 + Math.cos(a) * 23, 115 + Math.sin(a) * 7]); }
    poly(body, cylX(55, 101, 0, 0.92), 3);
    line(63, top + 6, 63, 115, 3, W, -1);
    if (h > 36) {
      const by = top + 24;
      poly([[55, by], [101, by], [101, by + 12], [55, by + 12]], (x, y) => (mod(x + y, 11) < 5 ? K : W), 0);
      line(55, by - 1, 101, by - 1, 2); line(55, by + 13, 101, by + 13, 2);
    }
    if (h > 58) { line(55, top + 48, 101, top + 48, 2); line(55, top + 51, 101, top + 51, 2, W, -1); }
    const on = t % 12 < 6;
    // 発光リングと天面
    rr(53, top - 5, 51, 12, 5, on ? (x, y) => (th(x, y) < 0.12 ? K : W) : hatch(3, 1, 0, 2, K, W), 2.5);
    ell(78, top - 8, 23, 7, sph(70, top - 12, 30, 14, 0, 0.8), 2.5);
    arc(78, top - 8, 17, 4, 3.4, 5, 2, W);
    ell(78, top - 12, 7, 4, on ? W : K, 2);
    if (on) {
      for (const d of [-1, 1]) {
        line(78 + d * 31, top, 78 + d * 40, top, 4, W, 1.6);
        line(78 + d * 29, top - 10, 78 + d * 36, top - 16, 4, W, 1.6);
        line(78 + d * 29, top + 10, 78 + d * 36, top + 15, 4, W, 1.6);
      }
    } else line(75, top - 13, 78, top - 13, 1, W);
    arc(78, 115, 27, 9, 0.15, Math.PI - 0.15, 1, W);
    const moving = u < 16 || (u >= 34 && u < 44);
    if (moving) {
      const d = u < 16 ? -1 : 1, y = 78 + (u % 4) * 2 * d;
      for (const x of [26, 130]) {
        poly([[x - 4, y - 9 * d], [x + 4, y - 9 * d], [x + 4, y], [x + 10, y], [x, y + 11 * d], [x - 10, y], [x - 4, y]], W, 2);
      }
    }
    spark(61, top + 13, 8 * pulse(u, 18, 22, 25, 31));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedestrian_bollard_retract_mono;
}
]);
