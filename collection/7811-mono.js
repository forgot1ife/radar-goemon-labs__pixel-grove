window.pixelBatch("7811-mono",[
function(){
const prism_bridge_beam_mono = (() => {
  // 虹色の光線が実体化して渡れる光橋床　12fps・48コマ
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
    const wy = (x, k) => 70 + k * 7.5 + Math.sin(x / 16 - t / 24 * TAU + k * 0.22) * 4 + Math.sin((x - 30) / 96 * Math.PI) * 9;
    // 七色の帯（濃さと模様を帯ごとに変える）
    const TONES = [K, hatch(4, 1, 1, 2), W, dz(0.55), hatch(4, 1, -1, 1), dots(4, W, K, 2), dz(0.2)];
    const edge = [];
    for (let x = 32; x <= 124; x += 4) edge.push([x, wy(x, 0)]);
    for (let x = 124; x >= 32; x -= 4) edge.push([x, wy(x, 7)]);
    poly(edge, W, 3);
    for (let k = 0; k < 7; k++) {
      const p = [];
      for (let x = 32; x <= 124; x += 4) p.push([x, wy(x, k)]);
      for (let x = 124; x >= 32; x -= 4) p.push([x, wy(x, k + 1)]);
      poly(p, (x, y) => (mod(x + (y >> 1) - t * 2, 48) < 5 ? W : val(TONES[k], x, y)), 0);
      for (let x = 32; x < 124; x += 4) line(x, wy(x, k), x + 4, wy(x + 4, k), 1, K);
    }
    // 水晶柱
    for (const [x, d] of [[28, 0], [128, 24]]) {
      const b = Math.round(wave(t + d, 48) * 3);
      poly([[x - 14, 117], [x + 14, 117], [x + 17, 129], [x + 10, 142], [x - 10, 142], [x - 17, 129]], lin(x - 14, 118, x + 14, 142, 0.15, 0.75), 3);
      poly([[x - 14, 117], [x + 14, 117], [x + 17, 126], [x - 17, 126]], dz(0.1), 1);
      path([[x - 6, 128], [x - 2, 135], [x - 5, 140]], 1, K);
      path([[x + 9, 129], [x + 4, 138]], 1, K);
      rr(x - 13, 110, 27, 9, 3, cylX(x - 13, x + 14, 0.05, 0.85), 2);
      line(x - 10, 115, x + 10, 115, 1, K);
      const top = 29 + b;
      poly([[x, top], [x + 12, top + 17], [x + 12, 98 + b], [x, 110 + b], [x - 12, 98 + b], [x - 12, top + 17]], W, 3);
      poly([[x + 4, top + 23], [x + 12, top + 17], [x + 12, 98 + b], [x + 4, 103 + b]], dz(0.55), 0);
      poly([[x - 12, top + 17], [x - 5, top + 23], [x - 5, 103 + b], [x - 12, 98 + b]], dz(0.18), 0);
      poly([[x, top], [x + 12, top + 17], [x + 4, top + 23]], hatch(3, 1, 1, 1), 0);
      path([[x - 12, top + 17], [x - 5, top + 23], [x + 4, top + 23], [x + 12, top + 17]], 1.6, K);
      path([[x - 5, top + 23], [x, top], [x + 4, top + 23]], 1, K);
      line(x - 5, top + 23, x - 5, 103 + b, 1, K);
      line(x + 4, top + 23, x + 4, 103 + b, 1, K);
      line(x - 1, top + 30, x - 1, top + 50, 2, K);
      line(x - 1, top + 31, x - 1, top + 36, 1, W);
      spark(x, top + 2, 13 * pulse((t + d) % 48, 4, 10, 14, 23));
    }
    // 橋を渡る光の粒
    for (let i = 0; i < 4; i++) {
      const x = 36 + ((t + i * 12) % 48) * 1.75, y = wy(x, (i * 2) % 5) - 7 - Math.abs(wave(t + i * 6, 16)) * 12;
      const r = 6;
      poly([[x, y - r], [x + 2, y - 2], [x + r, y], [x + 2, y + 2], [x, y + r], [x - 2, y + 2], [x - r, y], [x - 2, y - 2]], W, 2);
    }
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 10) % 48) / 48, x = 46 + i * 17, y = 66 - u * 30;
      if (u < 0.8) ell(x, y, u < 0.4 ? 2 : 1.4, u < 0.4 ? 2 : 1.4, W, 1.6);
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
return prism_bridge_beam_mono;
},
function(){
const bg_autumn_persimmon_eaves_mono = (() => {
  // 軒先に橙の干し柿が連なる秋の古民家風景　12fps・48コマ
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
    // 空と山
    layer('sky', () => rr(14, 36, 128, 106, 0, lin(14, 36, 14, 100, 0.3, 0.02), 3));
    for (let i = 0; i < 2; i++) {
      const x = 30 + ((t / 48 * 40 + i * 58) % 90), y = 58 + i * 12;
      ell(x, y, 13, 3.5, W, 1);
      ell(x + 4, y - 3, 6, 3.5, W, -1);
    }
    layer('land', () => {
    poly([[14, 97], [50, 66], [77, 91], [106, 61], [142, 95], [142, 141], [14, 141]], (x, y) => {
      return mod(x, 6) === 0 && mod(y, 4) === 0 ? K : W;
    }, 0);
    poly([[50, 66], [59, 74], [52, 73], [47, 78], [42, 73]], W, 0);
    poly([[106, 61], [116, 70], [108, 68], [102, 74], [97, 69]], W, 0);
    path([[14, 97], [50, 66], [77, 91], [106, 61], [142, 95]], 2, K);
    path([[42, 74], [50, 71], [57, 79]], 1, K); path([[97, 70], [106, 66], [115, 74]], 1, K);
    poly([[14, 122], [47, 101], [82, 123], [112, 107], [142, 118], [142, 141], [14, 141]], dz(0.14), 0);
    path([[14, 122], [47, 101], [82, 123], [112, 107], [142, 118]], 3, K);
    // 縁側
    poly([[14, 128], [142, 128], [142, 142], [14, 142]], (x, y) => (y === 134 || mod(x + (y > 134 ? 17 : 0), 34) === 0 ? K : (mod(y * 5 + (x >> 2), 9) === 0 ? K : W)), 3);
    rr(14, 138, 129, 4, 0, dz(0.6), 1);
    });
    // 干し柿の簾（しわのある実を縄に通す）
    for (let i = 0; i < 4; i++) {
      const x0 = 37 + i * 27.5, drop = i % 2 ? 7 : 0;
      const sw = wave(t, 48, -i * 0.75) * 4;
      const X = y => x0 + sw * (y - 46) / 70;
      line(X(44), 44, X(110 + drop), 110 + drop, 2, K);
      for (let j = 0; j < 3; j++) {
        const y = 60 + j * 24 + drop, x = Math.round(X(y));
        poly([[x - 4, y - 7], [x + 4, y - 7], [x + 8, y - 2], [x + 7, y + 4], [x + 3, y + 8], [x - 3, y + 8], [x - 7, y + 4], [x - 8, y - 2]], (px, py) => {
          const u = (px - x) / 8, v = (py - y) / 8;
          return th(px, py) < clamp(0.48 + u * 0.4 + v * 0.3) ? K : W;
        }, 2.5);
        path([[x - 4, y - 4], [x - 5, y], [x - 3, y + 4]], 2, W);
        line(x + 1, y - 2, x + 2, y + 4, 1, K);
        poly([[x - 6, y - 8], [x, y - 10], [x + 6, y - 8], [x + 2, y - 5], [x - 2, y - 5]], K, 1);
        line(x - 3, y - 8, x, y - 8, 1, W);
      }
    }
    // 柱と梁
    layer('frame', () => {
    for (const x of [13, 135]) {
      rr(x, 36, 9, 106, 0, (i, j) => {
        const u = i - x;
        if (u < 2) return dz(0.15)(i, j);
        return mod(u * 3 + Math.floor(j / 7) * 2, 7) === 0 ? K : (th(i, j) < 0.66 ? K : W);
      }, 2.5);
    }
    rr(13, 38, 130, 9, 0, (x, y) => (y < 41 ? (th(x, y) < 0.2 ? K : W) : mod(y * 4 + Math.floor(x / 9), 7) === 0 ? K : th(x, y) < 0.6 ? K : W), 2.5);
    // 瓦屋根
    poly([[27, 14], [129, 14], [143, 34], [13, 34]], hatch(3, 0, 1, 1, dz(0.35)), 3);
    for (let i = 0; i <= 9; i++) {
      const a = 31 + i * 10.4, b = 20 + i * 12.8;
      line(a, 15, b, 33, 5, K);
      line(a - 1, 15, b - 1, 33, 1.6, W);
    }
    rr(25, 10, 107, 7, 3, cylY(10, 16, 0, 0.8), 2);
    for (let i = 0; i <= 10; i++) {
      const x = 17 + i * 12.2;
      ell(x, 35, 5, 5, sph(x, 35, 6, 6, 0, 0.8), 2);
      ell(x, 35, 1.5, 1.5, K, 0);
    }
    });
    // 舞う落ち葉
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, x = 30 + i * 28 + Math.sin(u * TAU * 2 + i) * 8, y = 52 + u * 78;
      const a = u * TAU * 2 + i;
      poly(rot([[x - 7, y], [x - 1, y - 4], [x, y - 1], [x + 7, y], [x, y + 2], [x - 1, y + 5]], x, y, a), W, 2);
      const q = rot([[x - 5, y], [x + 5, y]], x, y, a);
      line(q[0][0], q[0][1], q[1][0], q[1][1], 1, K);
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
return bg_autumn_persimmon_eaves_mono;
},
function(){
const crab_pincer_claw_mono = (() => {
  // かちんと挟む真っ赤なカニのハサミ　12fps・48コマ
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
    const open = t < 4 ? 0.85 - t / 4 * 0.05 : t < 20 ? 0.8 + (t - 4) / 16 * 0.2 : t < 30 ? 1 : t < 34 ? 1 - (t - 30) / 4 : t < 42 ? 0 : (t - 42) / 6 * 0.85;
    const snap = t >= 34 && t < 42;
    const jx = snap && t < 38 ? (t % 2 ? 2 : -1) : 0;
    const hx = 80 + jx, hy = 74, BASE = -0.5;
    const shell = (cx, cy, r) => (x, y) => {
      const u = (x - cx) / r, v = (y - cy) / r;
      const d = clamp(0.62 + u * 0.3 + v * 0.55);
      if (mod(x * 13 + y * 7 + ((x * y) % 13), 31) < 2) return d > 0.45 ? W : K;
      return th(x, y) < d ? K : W;
    };
    // 腕と関節
    cap(26, 132, 36, 110, 12, 11, shell(28, 120, 24), 3);
    line(20, 127, 29, 109, 3, W);
    ell(36, 108, 14, 14, W, 3);
    arc(36, 108, 9, 9, 0.4, 3.6, 2, K);
    arc(36, 108, 12, 12, 0.3, 2.6, 2, dz(0.5), -1);
    cap(40, 104, 57, 90, 14, 15, shell(48, 96, 26), 3);
    const P = (p, q, a) => [hx + Math.cos(a) * p - Math.sin(a) * q, hy + Math.sin(a) * p + Math.cos(a) * q];
    const finger = (pts, a, tone) => poly(pts.map(([p, q]) => P(p, q, a)), tone, 3);
    const la = BASE + 0.24, ua = BASE - 0.06 - open * 0.52;
    // 固定指（下）
    finger([[-6, 2], [14, 6], [32, 7], [48, 3], [66, -8], [63, 6], [50, 19], [32, 27], [10, 29], [-8, 22]], la, shell(104, 82, 44));
    // 可動指（上）
    finger([[-10, -24], [9, -32], [30, -29], [49, -20], [66, 2], [50, -9], [36, -6], [20, -5], [-2, -2]], ua, shell(94, 40, 46));
    for (let i = 0; i < 5; i++) {
      const p = 20 + i * 8;
      poly([P(p, -6 - (i > 3 ? 1 : 0), ua), P(p + 3, -1, ua), P(p + 6, -6 - (i > 3 ? 2 : 0), ua)], W, 1.6);
      poly([P(p, 7 - (i > 3 ? 1 : 0), la), P(p + 3, 2, la), P(p + 6, 6 - (i > 3 ? 3 : 0), la)], W, 1.6);
    }
    path([P(3, -25, ua), P(27, -23, ua), P(45, -16, ua), P(56, -4, ua)], 3, W);
    path([P(8, 22, la), P(30, 20, la), P(46, 13, la)], 2, W);
    // 掌
    const px0 = 67 + jx, py0 = 82;
    ell(px0, py0, 29, 27, sph(px0, py0, 30, 28, 0.14, 0.98), 3);
    arc(px0, py0, 23, 21, Math.PI * 1.05, Math.PI * 1.45, 4, W);
    arc(px0, py0, 24, 22, 0.15, 1.35, 2, W);
    for (const [x, y, r] of [[76, 93, 3], [84, 82, 2.5], [68, 101, 2], [58, 96, 2.5], [86, 93, 2], [52, 86, 1.6]]) {
      ell(x + jx + 1, y + 1, r * 0.8, r * 0.8, K, 0);
      ell(x + jx - 0.5, y - 0.5, r * 0.4, r * 0.4, W, 0);
    }
    arc(hx - 8, hy + 2, 17, 17, -1.75, 0.15, 3, K);
    arc(hx - 8, hy + 2, 14, 14, -1.65, 0.05, 2, W);
    if (snap) {
      const c = P(70, 2, BASE + 0.08);
      const cx = Math.min(131, c[0]), cy = Math.max(24, c[1]);
      spark(cx, cy, t < 38 ? 13 : 9);
      for (const [dx, dy] of [[-15, -15], [8, 18], [0, -20], [-4, 22]]) {
        const d = 0.8 + (t - 34) / 16;
        line(cx + dx * d * 0.75, cy + dy * d * 0.75, cx + dx * d, cy + dy * d, 3, W, 1.6);
      }
    }
    // 艶と泡
    spark(56, 68, 9 * pulse(t, 6, 10, 13, 19));
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, x = 96 + i * 12 + Math.sin(u * 9) * 3, y = 142 - u * 36;
      const r = 3 + (i % 2) * 2;
      ell(x, y, r, r, W, 1.6);
      arc(x, y, r - 1.5, r - 1.5, 0, 2, 1, K);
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
return crab_pincer_claw_mono;
},
function(){
const dental_bite_wing_film_mono = (() => {
  // 歯を撮影する小型歯科エックス線板　12fps・48コマ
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

  // 動かない部品は一度だけ描き、上下の揺れ(dy)に合わせて貼り直す
  const CACHE = {};
  function blit(key, fn, dy) {
    let L = CACHE[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = CACHE[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    const off = dy * S;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  const COLS = [39, 61, 95, 117];
  function bag() {
    // 防水袋
    rr(13, 38, 130, 90, 20, hatch(4, 1, 1, 1, dz(0.35)), 3);
    rr(13, 30, 130, 90, 20, lin(30, 30, 130, 120, 0, 0.32), 3);
    for (let x = 32; x < 126; x += 6) { line(x, 33, x, 37, 2, K); line(x, 112, x, 116, 2, K); }
    for (let y = 48; y < 104; y += 6) { line(16, y, 20, y, 2, K); line(135, y, 139, y, 2, K); }
    // 撮影面
    rr(25, 40, 106, 70, 10, K, 2);
  }
  function tooth(cx, top, dir, shown) {
    const Q = (x, y) => [cx + x, top + (dir > 0 ? y : 29 - y)];
    const shape = [Q(-10, 3), Q(-6, 0), Q(0, 3), Q(6, 0), Q(10, 3), Q(10, 13), Q(7, 18), Q(7, 28), Q(4, 29), Q(1, 19), Q(-1, 19), Q(-4, 29), Q(-7, 28), Q(-7, 18), Q(-10, 13)];
    poly(shape, shown ? (x, y) => (th(x, y) < 0.06 + Math.abs(x - cx + 3) / 26 ? K : W) : dz(0.72), 0);
    if (shown) {
      const n = Q(0, 11);
      ell(n[0], n[1], 3, 4, dz(0.55), 0);
      path([Q(-3, 14), Q(-4, 25)], 1, K); path([Q(3, 14), Q(4, 25)], 1, K);
    }
  }
  function wing() {
    // 中央の噛み羽根
    poly([[71, 78], [85, 78], [88, 82], [88, 132], [83, 138], [73, 138], [68, 132], [68, 82]], dz(0.4), 3);
    poly([[71, 70], [85, 70], [88, 74], [88, 122], [83, 128], [73, 128], [68, 122], [68, 74]], cylX(68, 88, 0.15, 0.9), 2.5);
    line(72, 76, 72, 118, 3, W);
    for (let y = 96; y <= 116; y += 5) line(75, y, 83, y, 2, K);
    rr(74, 76, 10, 4, 1, W, 1.6);
  }
  function scene(t) {
    const b = Math.round(wave(t, 48) * 3);
    t = (t + 40) % 48;
    const Y = y => y + b;
    blit("bag", bag, b);
    const sx = t < 34 ? 27 + t / 33 * 102 : 200;
    const seen = COLS.filter(cx => cx < sx).length;
    blit("teeth" + seen, () => {
      COLS.forEach((cx, i) => { tooth(cx, 43, -1, i < seen); tooth(cx, 77, 1, i < seen); });
      line(27, 75, 129, 75, 1, W);
    }, b);
    // 走査光
    if (t < 34) {
      line(sx, Y(22), sx, Y(124), 4, W, 2);
      for (let y = 44; y < 108; y += 7) line(sx - 6 - (y % 3) * 2, Y(y), sx - 3, Y(y), 1.6, W);
    }
    blit("wing", wing, b);
    spark(126, Y(35), 13 * pulse(t, 33, 37, 40, 47));
    spark(27, Y(112), 9 * pulse(t, 38, 41, 43, 48));
    spark(130, 136, 8 * pulse(t, 8, 12, 16, 22));
    spark(26, 140, 7 * pulse(t, 20, 24, 28, 34));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dental_bite_wing_film_mono;
},
function(){
const ui_web_color_palette_wheel_mono = (() => {
  // 六色の輪がくるりと回転する配色ホイールUI　12fps・48コマ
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

  const RING = [], ANG = [], DIST = [], LIT = [];
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const d = Math.hypot(x - 78, y - 80);
      if (d > 60.3 || d < 30.7) continue;
      RING.push(y * S + x); DIST.push(d);
      ANG.push(Math.atan2(y - 80, x - 78) / TAU * 6 + 6);
      LIT.push((-(x - 78) - (y - 80)) / (d * 1.414));
    }
  }
  function scene(t) {
    const spin = t / 48 * TAU, cx = 78, cy = 80, R = 60, r = 31;
    const TONES = [K, dz(0.62), hatch(6, 1, 1, 2), dots(5, W, K, 2), hatch(5, 0, 1, 2), W];
    const sec = (x, y) => mod((Math.atan2(y - cy, x - cx) - spin) / TAU, 1) * 6;
    layer('shadow', () => donut(cx, cy + 6, R, r, hatch(3, 1, 0, 2, K, W), 3));
    const shift = spin / TAU * 6;
    layer('rim', () => donut(cx, cy, R, r, W, 3));
    for (let n = 0; n < RING.length; n++) {
      const i = RING[n], x = i % S, y = (i / S) | 0, d = DIST[n];
      const s = mod(ANG[n] - shift, 6), k = Math.floor(s), f = s - k;
      const edge = Math.min(f, 1 - f) * d * TAU / 6;
      const light = LIT[n];
      g[i] = ((() => {
      if (edge < 1.8) return edge < 0.8 ? W : K;
      if (d > R - 4) return light > 0.1 ? W : K;
      if (d > R - 5.5 || (d < r + 5 && d >= r + 3.5)) return K;
      if (d < r + 3.5) return light > 0.1 ? K : W;
      return val(TONES[k], x, y);
      })());
    }
    arc(cx, cy, R - 9, R - 9, Math.PI * 1.08, Math.PI * 1.36, 4, W, 1);
    donut(cx, cy, r - 1, r - 5, W, 2);
    const top = Math.floor(sec(cx, cy - 45)) % 6;
    // 選択丸
    const py = cy - 45, pop = t % 24 < 4 ? 2 : 0;
    ell(cx, py, 13 + pop, 13 + pop, W, 3);
    ell(cx, py, 8 + pop, 8 + pop, TONES[top], 2.5);
    line(cx - 5, py - 4, cx - 2, py - 7, 2, top === 0 ? W : K);
    poly([[cx - 6, 10], [cx + 6, 10], [cx, 17]], K, 1.6);
    spark(cx + 17, py - 11, 11 * pulse(t % 24, 2, 7, 10, 18));
    spark(20, 26, 8 * pulse(t, 10, 14, 17, 24));
    spark(136, 134, 10 * pulse(t, 30, 35, 38, 45));
    spark(22, 134, 6 * pulse(t, 40, 42, 44, 48));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_web_color_palette_wheel_mono;
},
function(){
const toy_pop_beads_chain_mono = (() => {
  // ぱちんと繋いで輪を作るカラフル連結ビーズ　12fps・48コマ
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
    const open = t < 6 ? 0 : t < 18 ? (t - 6) / 12 : t < 26 ? 1 : t < 29 ? 1 - (t - 25) / 4 : 0;
    const bounce = t >= 29 && t < 41 ? [8, 4, 0, -4, -6, -4, 0, 2, 4, 2, 0, -2][t - 29] : 0;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a0 = -Math.PI / 2 + (i + 0.5) * TAU / 10;
      const a = a0 + open * 0.3 * (1 - (i + 0.5) / 5);
      const sq = bounce > 0 ? 1 - bounce * 0.008 : 1;
      pts.push([78 + Math.cos(a) * 49, 79 + Math.sin(a) * 48 * sq + bounce * 0.5]);
    }
    for (let i = 0; i < 9; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 8, hatch(3, 1, 1, 1), 2);
    const a = pts[0], z = pts[9];
    if (open < 0.05) line(z[0], z[1], a[0], a[1], 8, hatch(3, 1, 1, 1), 2);
    else {
      line(z[0], z[1], z[0] + 17, z[1] - 2, 6, W, 2);
      ell(z[0] + 18, z[1] - 2, 4.5, 4.5, W, 2);
      ell(a[0] - 13, a[1] + 1, 4, 5, K, 1);
    }
    const STYLE = [
      { tone: dz(0.62), hi: W },
      { tone: W, hi: W },
      { tone: hatch(4, 1, 1, 2), hi: W },
      { tone: dz(0.25), hi: W },
      { tone: dots(5, W, K, 2), hi: W }
    ];
    const order = [...pts.keys()].sort((i, j) => pts[i][1] - pts[j][1]);
    for (const i of order) {
      const [x, y] = pts[i], st = STYLE[i % 5];
      const shade = base => (px, py) => {
        const d = (px - x) * 0.6 + (py - y) * 0.8;
        if (d > 6) return th(px, py) < 0.75 ? K : W;
        if (d < -7) return W;
        return val(base, px, py);
      };
      if (i % 2) {
        const p = [];
        for (let k = 0; k < 10; k++) {
          const b = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 10 : 18;
          p.push([x + Math.cos(b) * r, y + Math.sin(b) * r]);
        }
        poly(p, shade(st.tone), 2.5);
        ell(x, y, 8, 8, shade(st.tone), 1.6);
      } else {
        for (let k = 0; k < 6; k++) {
          const b = k * TAU / 6 + 0.3;
          ell(x + Math.cos(b) * 12, y + Math.sin(b) * 12, 4, 4, W, 2);
        }
        ell(x, y, 12.5, 12.5, shade(st.tone), 2);
        ell(x, y, 6.5, 6.5, sph(x - 1, y - 1, 8, 8, 0, 0.8), 1.6);
      }
      arc(x, y, 8, 8, 3.5, 4.4, 3, W);
      line(x - 5, y - 4, x - 4, y - 5, 2, W);
    }
    for (const i of [4, 5]) {
      const [x, y] = pts[i];
      ell(x, y + 1, 7, 6, W, 1);
      ell(x - 3, y, 1.5, 2, K, 0); ell(x + 3, y, 1.5, 2, K, 0);
      arc(x, y + 2, 2.5, 2, 0.3, Math.PI - 0.3, 1);
    }
    const jx = 78, jy = 31 + bounce;
    spark(jx, jy, 15 * pulse(t, 27, 29, 32, 37));
    if (t >= 28 && t < 35) {
      for (const [dx, dy] of [[-21, -12], [21, -12], [-23, 8], [23, 8]]) {
        const k = 0.7 + (t - 27) / 18;
        line(jx + dx * k, jy + dy * k, jx + dx * (k + 0.28), jy + dy * (k + 0.28), 3, W, 1.6);
      }
    }
    spark(78, 82, 12 * pulse(t, 8, 13, 16, 22));
    spark(30, 34, 8 * pulse(t, 40, 43, 45, 48));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_pop_beads_chain_mono;
},
function(){
const shut_the_box_wooden_mono = (() => {
  // 数字札を倒して遊ぶ木製の箱閉じ盤　12fps・48コマ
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
    const wood = (d, vert) => (x, y) => {
      const a = vert ? x : y, b = vert ? y : x;
      if (mod(a * 3 + Math.round(Math.sin(b / 13 + a / 9) * 4), 13) === 0) return d > 0.55 ? W : K;
      return th(x, y) < d ? K : W;
    };
    const felt = (x, y) => (mod(x * 7 + y * 11 + ((x * y) % 5), 17) === 0 ? W : th(x, y) < 0.72 ? K : W);
    layer('box', () => {
      poly([[23, 18], [133, 18], [136, 72], [20, 72]], wood(0.38, false), 3);
      rr(28, 24, 101, 44, 0, felt, 2);
      line(24, 20, 132, 20, 2, W);
      poly([[20, 72], [136, 72], [143, 125], [13, 125]], wood(0.34, false), 3);
      poly([[27, 77], [129, 77], [134, 118], [22, 118]], felt, 2);
      line(20, 73, 13, 124, 2, W);
    });
    for (let i = 0; i < 9; i++) {
      const x = 29 + i * 11, start = i === 2 ? 6 : i === 4 ? 13 : i === 6 ? 20 : -1;
      let f = 0;
      if (start >= 0) f = t < start ? 0 : t < start + 5 ? (t - start) / 5 : t < 38 ? 1 : t < 46 ? 1 - (t - 37) / 9 : 0;
      if (f < 0.55) {
        const h = Math.round(45 * (1 - f * 1.4)), y = 73 - h;
        rr(x, y, 10, h, 1, W, 2);
        line(x + 8, y + 2, x + 8, 71, 1.6, dz(0.45));
        line(x + 1, y + h - 5, x + 7, y + h - 5, 1, K);
        if (h > 30) {
          const n = i % 3 + 1;
          for (let k = 0; k < n; k++) ell(x + 4.5, y + 8 + k * 9, 2.5, 2.5, i % 2 ? K : dz(0.5), i % 2 ? 0 : 1);
        }
      } else {
        const h = Math.round(9 + (f - 0.55) * 36), lean = (i - 4) * 1.1;
        poly([[x, 73], [x + 9, 73], [x + 9 + lean, 73 + h], [x + lean, 73 + h]], dz(0.2), 2);
        line(x + 2 + lean * 0.3, 77, x + 2 + lean, 73 + h - 3, 2, W);
        rr(Math.round(x + lean), 72 + h, 10, 4, 1, hatch(2, 1, 0, 1), 1.6);
      }
      if (start >= 0 && t >= start + 5 && t < start + 10) {
        const d = t - start - 4;
        for (const s of [-1, 1]) line(x + 5 + s * (7 + d * 2), 92 + d, x + 5 + s * (11 + d * 2), 94 + d * 2, 3, W, 1.6);
      }
    }
    // 蝶番の真鍮棒
    rr(19, 70, 119, 6, 2, cylY(70, 75, 0, 0.8), 2);
    const die = (x, y, n, hop) => {
      ell(x + 11, 117, 13, 3, K, 0);
      const yy = y - hop;
      poly([[x, yy + 4], [x + 4, yy], [x + 24, yy], [x + 24, yy + 18], [x + 20, yy + 22], [x, yy + 22]], hatch(3, 1, 1, 1), 2.5);
      poly([[x, yy + 4], [x + 4, yy], [x + 24, yy], [x + 20, yy + 4]], dz(0.12), 1);
      rr(x, yy + 4, 21, 19, 2, W, 1.6);
      const dots3 = [[[10, 9]], [[5, 4], [15, 14]], [[5, 4], [10, 9], [15, 14]], [[5, 4], [15, 4], [5, 14], [15, 14]], [[5, 4], [15, 4], [10, 9], [5, 14], [15, 14]]][n];
      for (const [a, b] of dots3) ell(x + a, yy + 4 + b, n === 0 ? 3.5 : 2.3, n === 0 ? 3.5 : 2.3, K, 0);
    };
    const hop = t < 6 ? Math.round(Math.sin(t / 6 * Math.PI) * 14) : 0;
    die(46, 93, t < 6 && t > 0 ? (t + 2) % 5 : 2, hop);
    die(89, 95, t < 6 && t > 0 ? (t + 4) % 5 : 4, t > 1 && t < 6 ? Math.max(0, hop - 4) : 0);
    layer('front', () => {
      poly([[13, 125], [143, 125], [141, 143], [15, 143]], wood(0.55, false), 3);
      line(15, 127, 141, 127, 2, W);
      for (const x of [23, 133]) {
        rr(x - 5, 129, 11, 11, 2, sph(x, 134, 9, 9, 0, 0.85), 2);
        ell(x, 134, 2, 2, K, 0);
      }
      rr(68, 129, 20, 8, 3, cylY(129, 136, 0, 0.8), 2);
      ell(78, 133, 2, 2, K, 0);
    });
    spark(132, 27, 10 * pulse(t, 28, 32, 35, 41));
    spark(23, 130, 8 * pulse(t, 8, 12, 14, 20));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shut_the_box_wooden_mono;
},
function(){
const electric_herb_infuser_mono = (() => {
  // ハーブ油を抽出する卓上ボタニカル器　12fps・48コマ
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

  function herbLeaf(x, y, a, n) {
    const c = Math.cos(a), s = Math.sin(a), P = (p, q) => [x + c * p - s * q, y + s * p + c * q];
    poly([P(-n, 0), P(-n * 0.6, -n * 0.45), P(-n * 0.05, -n * 0.6), P(n * 0.55, -n * 0.35), P(n, 0), P(n * 0.55, n * 0.35), P(-n * 0.05, n * 0.6), P(-n * 0.6, n * 0.45)],
      (i, j) => (-(i - x) * s + (j - y) * c < 0 ? (th(i, j) < 0.15 ? K : W) : th(i, j) < 0.62 ? K : W), 2);
    line(...P(-n - 3, 0), ...P(n * 0.6, 0), 1, K);
  }
  function scene(t) {
    const glow = 0.5 + 0.5 * wave(t, 24);
    // 取っ手
    arc(108, 93, 29, 30, -1.35, 1.35, 11, hatch(4, 1, 1, 2), 2.5);
    arc(108, 93, 32, 33, -1.15, 0.5, 2, W);
    // 本体
    poly([[46, 60], [110, 60], [115, 128], [41, 128]], (x, y) => {
      const u = (x - 41) / 74;
      if ((u > 0.14 && u < 0.2) || (u > 0.25 && u < 0.28)) return W;
      const d = clamp(Math.abs(u - 0.3) * 1.25 - 0.05) + (u > 0.84 && u < 0.9 ? -0.45 : 0);
      return th(x, y) < d ? K : W;
    }, 3);
    line(43, 116, 113, 116, 2, K); line(43, 119, 113, 119, 1, W);
    poly([[36, 128], [120, 128], [125, 143], [31, 143]], cylX(31, 125, 0.45, 1), 3);
    line(36, 131, 119, 131, 1, W);
    for (const [x, on] of [[62, t % 24 < 12], [78, true], [94, t % 24 >= 12]]) {
      ell(x, 137, 4, 3, on ? W : dz(0.6), 1.6);
    }
    rr(42, 52, 73, 11, 3, cylX(42, 115, 0.25, 0.95), 2.5);
    const lid = [[48, 52]];
    for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; lid.push([78 + Math.cos(a) * 30, 51 + Math.sin(a) * 17]); }
    lid.push([108, 52]);
    poly(lid, sph(72, 46, 38, 22, 0, 0.7), 2.5);
    arc(78, 51, 22, 11, 3.4, 4.3, 3, W);
    rr(71, 26, 15, 10, 3, hatch(3, 1, 0, 1), 2);
    rr(66, 24, 25, 6, 3, W, 2);
    // 温度ランプ
    ell(78, 89, 22, 22, sph(74, 85, 30, 30, 0.1, 0.6), 3);
    ell(78, 89, 16, 16, glow > 0.66 ? W : glow > 0.33 ? dz(0.2) : dz(0.45), 2.5);
    if (glow > 0.66) {
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 + 0.3;
        line(78 + Math.cos(a) * 26, 89 + Math.sin(a) * 26, 78 + Math.cos(a) * 30, 89 + Math.sin(a) * 30, 3, W, 1.6);
      }
    }
    for (const x of [72, 84]) { ell(x, 87, 2, 3, K, 0); line(x - 1, 85, x - 1, 86, 1, W); }
    arc(78, 93, 4, 4, 0.3, Math.PI - 0.3, 2);
    line(68, 82, 72, 78, 2, W);
    // 湯気
    for (const [x0, ph] of [[46, 0], [112, 2]]) {
      const p = [];
      for (let k = 0; k <= 8; k++) p.push([x0 + Math.sin(k * 0.9 - t / 24 * TAU + ph) * 4, 48 - k * 4.5]);
      path(p, 3, W, 1.6);
    }
    // 立ちのぼる香りの粒と葉
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48;
      const x = 78 + Math.sin(u * TAU + i * 2) * (5 + u * 24) + (i - 2.5) * 4;
      const y = 21 - Math.sin(u * Math.PI / 2) * 6 + (i % 2) * 4;
      if (i % 2) herbLeaf(x, y + (1 - u) * 3, u * 5 + i, u > 0.8 ? 5 : 8);
      else ell(x, y, u > 0.7 ? 2 : 3.2, u > 0.7 ? 2 : 3.2, W, 1.6);
    }
    herbLeaf(27, 126, -2.1, 13); herbLeaf(24, 139, 2.95, 10); herbLeaf(34, 140, -0.2, 8);
    herbLeaf(132, 139, -0.45, 10);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_herb_infuser_mono;
},
function(){
const archival_binder_screws_mono = (() => {
  // 書類を束ねて留める真鍮の組ねじ束　12fps・48コマ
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
    layer('paper', () => {
      poly([[26, 58], [130, 58], [142, 126], [142, 140], [14, 140], [14, 126]], W, 3);
      for (const y of [130, 133, 136]) line(15, y, 141, y, 1, K);
      poly([[26, 58], [130, 58], [142, 126], [14, 126]], (x, y) => (th(x, y) < 0.04 ? K : W), 2);
      for (let y = 66; y < 118; y += 8) {
        for (let x = 46; x < 108; x += 9) if ((x * 7 + y) % 11 > 2) line(x, y, x + 5, y, 1, dz(0.6));
      }
    });
    const u = t < 24 ? t / 24 : t < 34 ? 1 : 1 - (t - 34) / 14;
    const spin = t < 24 ? t / 24 * TAU * 2 : t < 34 ? 0 : -(t - 34) / 14 * TAU;
    const brass = (x0, x1) => (x, y) => {
      const v = (x - x0) / (x1 - x0);
      if (v > 0.18 && v < 0.32) return W;
      return th(x, y) < clamp(Math.abs(v - 0.25) * 1.3 - 0.05) - (v > 0.82 ? 0.35 : 0) ? K : W;
    };
    const screw = (x, y, rx, h, lift, ang, face) => {
      ell(x + 5, y + 2, rx + 4, rx * 0.45 + 2, dz(0.6), 0);
      ell(x, y, rx, rx * 0.45, sph(x - 4, y - 3, rx * 1.3, rx * 0.8, 0, 0.85), 2.5);
      const sw = Math.max(4, Math.round(rx * 0.38)), top = y - h - lift;
      rr(x - sw, y - h, sw * 2 + 1, h - 1, 0, brass(x - sw, x + sw), 2);
      if (lift > 0) {
        rr(x - 4, top, 9, lift + 3, 0, cylX(x - 4, x + 5, 0, 0.8), 2);
        for (let k = top + 4; k < y - h; k += 4) line(x - 4, k + 1, x + 4, k - 1, 1.6, K);
      }
      const ry = rx * 0.52;
      rr(x - rx, top - 6, rx * 2 + 1, 7, 0, brass(x - rx, x + rx), 2.5);
      ell(x, top, rx, ry - 2, brass(x - rx, x + rx), -1);
      ell(x, top - 6, rx, ry, sph(x - rx * 0.3, top - 8, rx * 1.4, ry * 1.8, 0, 0.72), 2.5);
      arc(x, top - 6, rx - 4, ry - 3, Math.PI * 1.05, Math.PI * 1.55, 2, W);
      const c = Math.cos(ang) * (rx - 4), s = Math.sin(ang) * (ry - 2);
      line(x - c, top - 6 - s, x + c, top - 6 + s, 4, K);
      line(x - c * 0.8, top - 4 - s * 0.8, x + c * 0.8, top - 4 + s * 0.8, 1, W);
      if (face) {
        for (const d of [-9, 9]) ell(x + d, top + 2, 1.5, 2, K, 0);
        arc(x, top + 2, 3, 3, 0.3, Math.PI - 0.3, 1.6);
      }
    };
    screw(43, 74, 16, 26, 0, 0.5, false);
    screw(112, 74, 16, 26, 0, -0.4, false);
    screw(78, 109, 22, 29, Math.round(31 * (1 - u)), spin, true);
    screw(34, 118, 17, 20, 0, -0.6, false);
    screw(119, 118, 17, 20, 0, 0.7, false);
    if (t >= 2 && t < 22) {
      const a = t / 24 * TAU * 2, y = 109 - 29 - Math.round(31 * (1 - u)) - 6;
      for (const o of [0, Math.PI]) arc(78, y, 30, 14, a + o, a + o + 0.8, 3, W, 1.6);
    }
    spark(78, 42, 15 * pulse(t, 23, 26, 29, 35));
    spark(36, 34, 10 * pulse(t, 6, 10, 13, 19));
    spark(128, 88, 8 * pulse(t, 36, 39, 42, 47));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archival_binder_screws_mono;
},
function(){
const kitchen_pot_rack_hanging_mono = (() => {
  // 天井から銅鍋を吊るす鉄枠ハンガー棚　12fps・48コマ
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
    const chain = (x0, y0, x1, y1) => {
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 7);
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        if (i % 2) line(x, y - 3, x, y + 3, 2, W, 1.6);
        else { ell(x, y, 3, 4, W, 1.6); ell(x, y, 1, 2, K, 0); }
      }
    };
    ell(78, 14, 7, 7, W, 2.5); ell(78, 14, 3, 3, 0, 0); arc(78, 14, 3.5, 3.5, 0, TAU, 1.6);
    chain(73, 19, 35, 39); chain(83, 19, 121, 39);
    arc(78, 45, 63, 11, Math.PI, TAU, 5, K);
    arc(78, 44, 63, 11, Math.PI * 1.1, Math.PI * 1.9, 1, W);
    chain(76, 22, 63, 50); chain(80, 22, 93, 50);
    const copper = (x0, x1) => (x, y) => {
      const u = (x - x0) / (x1 - x0);
      if ((u > 0.18 && u < 0.27) || (u > 0.33 && u < 0.36)) return W;
      return th(x, y) < clamp(Math.abs(u - 0.3) * 1.15 + 0.12) - (u > 0.86 && u < 0.93 ? 0.4 : 0) ? K : W;
    };
    const hang = (x, phase, amp, len) => {
      const s = wave(t, 48, phase) * amp;
      const P = (dx, dy) => [x + dx + s * (dy / 70), 52 + dy];
      path([P(0, -3), P(0, len)], 2, K);
      arc(x, 55, 3.5, 4, -1.6, 2.2, 2, W, 1.6);
      return P;
    };
    // 左のフライパン
    {
      const P = hang(33, 0, 4, 18);
      poly([P(-4, 16), P(4, 16), P(2.5, 41), P(-2.5, 41)], hatch(3, 1, 1, 1, dz(0.5)), 2.5);
      line(...P(-2, 19), ...P(-1, 38), 1.6, W);
      ell(...P(0, 22), 1.5, 2, K, 0);
      const c = P(0, 59);
      ell(c[0], c[1], 20, 20, sph(c[0] - 4, c[1] - 4, 24, 24, 0.05, 0.85), 3);
      ell(c[0], c[1], 14, 14, lin(c[0] - 10, c[1] - 10, c[0] + 10, c[1] + 10, 0.95, 0.3), 1.6);
      arc(c[0], c[1], 17, 17, 3.4, 4.6, 3, W);
      arc(c[0], c[1], 9, 9, 0.2, 1.4, 2, W);
    }
    // 右の片手鍋
    {
      const P = hang(121, 2.4, 4, 17);
      line(...P(-14, 45), ...P(0, 19), 3, W, 1.6);
      line(...P(14, 45), ...P(0, 19), 3, W, 1.6);
      const l = P(0, 0)[0];
      poly([P(-18, 47), P(18, 47), P(16, 70), P(9, 75), P(-9, 75), P(-16, 70)], copper(l - 18, l + 18), 3);
      poly([P(-20, 43), P(20, 43), P(20, 49), P(-20, 49)], cylX(l - 20, l + 20, 0, 0.75), 2.5);
      line(...P(-9, 54), ...P(-9, 68), 3, W);
      for (const d of [-14, 14]) ell(...P(d, 55), 2, 2, W, 1);
    }
    // 中央の両手鍋
    {
      const P = hang(78, 1.2, 6, 25);
      const l = P(0, 62)[0];
      arc(...P(-23, 66), 7, 7, 1.4, 4.9, 4, W, 2);
      arc(...P(23, 66), 7, 7, -1.8, 1.8, 4, W, 2);
      poly([P(-21, 55), P(21, 55), P(21, 81), P(14, 88), P(-14, 88), P(-21, 81)], copper(l - 21, l + 21), 3);
      poly([P(-23, 50), P(23, 50), P(23, 57), P(-23, 57)], cylX(l - 23, l + 23, 0, 0.75), 2.5);
      poly([P(-18, 50), P(-10, 42), P(10, 42), P(18, 50)], copper(l - 18, l + 18), 2.5);
      ell(...P(0, 37), 5, 5, W, 2);
      for (const d of [-8, 8]) { const e = P(d, 68); ell(e[0], e[1], 2.5, 3.5, W, 1.6); ell(e[0], e[1] + 0.5, 1.5, 2.5, K, 0); }
      const m = P(0, 75);
      arc(m[0], m[1], 4, 3, 0.3, Math.PI - 0.3, 2.4, K);
      line(...P(-16, 63), ...P(-16, 78), 3, W);
    }
    // 手前の楕円枠
    arc(78, 45, 63, 11, 0, Math.PI, 8, hatch(4, 1, 1, 1, K, W), 2);
    arc(78, 43, 63, 11, 0.12, Math.PI - 0.12, 1, W);
    for (const x of [33, 78, 121]) {
      const y = 45 + 11 * Math.sqrt(1 - Math.pow((x - 78) / 63, 2));
      rr(x - 3, y - 6, 7, 12, 2, W, 2);
      ell(x, y - 2, 1, 1, K, 0);
    }
    spark(66, 107, 11 * pulse(t, 4, 8, 11, 17));
    spark(25, 103, 10 * pulse(t, 20, 24, 27, 33));
    spark(128, 106, 9 * pulse(t, 34, 38, 41, 46));
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kitchen_pot_rack_hanging_mono;
}
]);
