window.pixelBatch("8241-mono",[
function(){
const savonius_wind_rotor_lab_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const cx = 80, spin = a * 2;
    // 実験台
    poly([[30, 118], [128, 118], [140, 128], [140, 138], [18, 138], [18, 128]], grad(0, 118, 0, 140, 0.0, 0.75), 3);
    line([[20, 128], [138, 128]], 1.6, K);
    line([[31, 121], [127, 121]], 1.4, W);
    for (const x of [28, 130]) ell(x, 133, 2, 2, W, 1);
    // 支柱と枠
    cap([[cx, 100], [cx, 120]], 3, 3, D(0.5), 2);
    // 羽根 (上から見た半円を回して奥から描く)
    const strips = [];
    const top = 38, bot = 100, K2 = 0.42;
    const cs = Math.cos(spin), sn = Math.sin(spin);
    for (const s of [1, -1]) {
      for (let i = 0; i < 12; i++) {
        const p = [i, i + 1].map(k => {
          const t = k / 12 * Math.PI;
          const u = s * (16 - Math.cos(t) * 22), v = s * Math.sin(t) * 22;
          return [u * cs - v * sn, u * sn + v * cs];
        });
        const m = (i + 0.5) / 12 * Math.PI;
        const lu = -s * Math.cos(m), lv = s * Math.sin(m);
        strips.push({ p, z: (p[0][1] + p[1][1]) / 2, i, nx: lu * cs - lv * sn, nz: lu * sn + lv * cs });
      }
    }
    strips.sort((m, n) => m.z - n.z);
    ell(cx, bot + 2, 43, 17, D(0.4), 2.5);
    line(arcPts(cx, bot + 2, 39, 14, 0, TAU, 48), 1, W);
    for (const q of strips) {
      const [p0, p1] = q.p;
      const x0 = cx + p0[0], x1 = cx + p1[0], y0 = p0[1] * K2, y1 = p1[1] * K2;
      const d = q.nz > 0 ? clamp(0.14 + q.nx * 0.42 + (1 - q.nz) * 0.22) : clamp(0.82 - q.nx * 0.16);
      poly([[x0, top + y0], [x1, top + y1], [x1, bot + y1], [x0, bot + y0]], D(d), 0);
      line([[x0, bot + y0], [x1, bot + y1]], 3, K);
      if (q.i === 0 || q.i === 11) {
        const x = q.i ? x1 : x0, y = q.i ? y1 : y0;
        line([[x, top + y], [x, bot + y]], 3.2, K);
      }
      // 上の縁で S 字を見せる
      line([[x0, top + y0], [x1, top + y1]], 6.5, K);
      line([[x0, top + y0], [x1, top + y1]], 3, W);
    }
    cap([[cx, 17], [cx, top]], 2.6, 2.6, D(0.5), 2);
    cap([[cx - 24, 18], [cx + 24, 18]], 3, 3, W, 2);
    ell(cx, 18, 6, 5, D(0.45), 2);
    ell(cx, top, 6.5, 4, W, 2);
    ell(cx, top, 2.5, 1.5, K, 0);
    // 豆電球
    const glow = (Math.sin(a * 4) + 1) / 2;
    line(bez([96, 126], [118, 108], [128, 104]), 2, K);
    poly([[122, 108], [134, 108], [133, 119], [123, 119]], hatch(3, 0, 1, 1), 2);
    ell(128, 96, 10, 11, lit(125, 92, 14, 15, -0.5, 0.25), 2.5);
    line([[125, 106], [125, 96], [128, 100], [131, 96], [131, 106]], 1.4, K);
    for (let i = 0; i < 5; i++) {
      const t = Math.PI * (1.02 + i * 0.24);
      line([[128 + Math.cos(t) * 14.5, 95 + Math.sin(t) * 14.5], [128 + Math.cos(t) * (16.5 + glow * 3), 95 + Math.sin(t) * (16.5 + glow * 3)]], 2.2, K);
    }
    // 風の筋
    const gust = (y, ph, len) => {
      const k = mod(f + ph, 24) / 24;
      const x = 10 + k * 18;
      const p = [];
      for (let i = 0; i <= 10; i++) p.push([x + i * len / 10, y + Math.sin(i * 0.6 - a * 4 + ph) * 2.2]);
      p.push([x + len + 2, y - 3], [x + len - 1, y - 6], [x + len - 4, y - 4]);
      cap(p, 1.3, 1, W, 1.6);
    };
    gust(48, 0, 20);
    gust(72, 9, 18);
    gust(94, 17, 22);
    twinkle(f, 8, 62, 46, 8);
    twinkle(f, 32, 101, 76, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return savonius_wind_rotor_lab_mono;
},
function(){
const redwood_hollow_root_arch_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    bake('arch', () => {
      // 地面と小道
      mPoly([[14, 132], [30, 123], [58, 119], [100, 119], [126, 123], [142, 132], [136, 140], [20, 140]]);
      paint(grad(0, 118, 0, 142, 0.12, 0.78), 2.5);
      for (const [x, h] of [[66, 12], [73, 8], [88, 10], [95, 15]]) {
        cap([[x, 120], [x, 120 - h]], 1.3, 1, K, 0);
        ell(x, 119 - h, 4, 5, D(0.45), 1.2);
      }
      poly([[72, 118], [84, 118], [88, 125], [82, 131], [100, 140], [56, 140], [68, 131], [72, 124]], D(0.07), 2);
      for (const q of [[77, 122, 6], [80, 127, 8], [74, 133, 9], [80, 137, 12]]) line([[q[0] - q[2] / 2, q[1]], [q[0] + q[2] / 2, q[1]]], 1.6, D(0.6));
      // 幹と、左右へ跨ぐ太い根
      const bark = (sign, dark) => (x, y) => {
        const w = Math.sin(y * 0.11 + x * 0.07) * 2.6 + Math.sin(y * 0.27) * 1.1;
        const r = mod(Math.round(x + w + sign * y * 0.55), 8);
        if (r === 0) return K;
        if (r === 1) return bay(x, y) < dark - 0.4 ? K : W;
        return bay(x, y) < dark ? K : W;
      };
      mPoly([[58, 14], [98, 14], [96, 30], [108, 46], [88, 58], [78, 52], [68, 58], [48, 46], [60, 30]]);
      mStroke(bez([64, 36], [24, 56], [29, 100]), 13, 10);
      mStroke(bez([29, 100], [31, 118], [20, 132]), 10, 4);
      mStroke(bez([92, 36], [132, 56], [127, 100]), 13, 10);
      mStroke(bez([127, 100], [125, 118], [136, 132]), 10, 4);
      mStroke(bez([30, 104], [44, 120], [52, 130]), 6, 2);
      mStroke(bez([126, 104], [112, 120], [105, 130]), 6, 2);
      paint((x, y) => bark(x < 78 ? 1 : -1, x < 78 ? 0.42 : 0.68)(x, y), 3);
      // 根のより合わせと内側の影
      line(bez([68, 24], [56, 44], [38, 58]), 2.4, K);
      line(bez([88, 24], [100, 44], [118, 58]), 2.4, K);
      line(bez([38, 58], [22, 80], [29, 112]), 2, K);
      line(bez([118, 58], [134, 80], [127, 112]), 2, K);
      line(bez([36, 72], [27, 94], [31, 110]), 2, W);
      line(bez([66, 30], [52, 46], [40, 54]), 2, W);
      line(bez([42, 98], [42, 56], [78, 53]), 3, K);
      line(bez([78, 53], [114, 56], [114, 98]), 3, K);
      line(bez([45, 96], [46, 60], [76, 56]), 1.4, W);
      // うろ
      ell(78, 34, 6, 9, K, 2);
      line(arcPts(78, 34, 8.5, 11.5, 0.2, 2.9), 1.4, W);
      // 苔
      for (const [x, y] of [[44, 48], [52, 44], [104, 46], [113, 52], [24, 84], [132, 90], [67, 54], [90, 54]]) {
        mEll(x, y, 4.5, 2.5); mEll(x + 3, y + 1.5, 3, 2); mStroke([[x - 1, y], [x - 1, y + 6]], 1);
        paint(D(0.18), 1.4);
      }
      // シダ
      const fern = (x, y, dx, dy) => {
        const stem = bez([x, y], [x + dx * 0.3, y + dy * 1.2], [x + dx, y + dy * 0.6]);
        cap(stem, 1.6, 0.6, W, 1.5);
        for (let i = 2; i < stem.length - 1; i++) {
          const p = stem[i], L = 7 - i * 0.45;
          cap([p, [p[0] + dx * 0.1 - 2, p[1] - L]], 1.6, 0.5, i % 2 ? W : D(0.35), 1.3);
          cap([p, [p[0] + dx * 0.1 + 2, p[1] + L * 0.8]], 1.6, 0.5, D(0.5), 1.3);
        }
      };
      fern(56, 134, -14, -17); fern(101, 134, 14, -19);
    });
    // 揺れる葉むら
    const clumps = [[34, 26, 15, 0], [52, 18, 15, 1], [122, 25, 15, 2], [104, 17, 15, 3], [27, 42, 10, 4], [130, 42, 9, 5], [78, 14, 11, 6]];
    for (const [x0, y, r, i] of clumps) {
      const x = x0 + Math.round(Math.sin(a + i * 1.7) * 1.8);
      const p = [];
      for (let k = 0; k < 18; k++) {
        const t = k / 18 * TAU, rr = k % 2 ? r * 0.74 : r * 1.08;
        p.push([x + Math.cos(t) * rr * 1.15, Math.max(10, y + Math.sin(t) * rr * 0.72)]);
      }
      poly(p, lit(x - 2, y - 2, r * 1.35, r, i % 2 ? 0.15 : 0.35, 0.95), 2.5);
      for (let k = 0; k < 6; k++) {
        const lx = x - r * 0.7 + hash(i, k) * r * 1.3, ly = y - r * 0.4 + hash(k, i) * r * 0.7;
        line([[lx, ly], [lx + 3, ly - 2], [lx + 5, ly]], 1.2, W);
      }
    }
    // 舞い落ちる光の粒
    for (let i = 0; i < 9; i++) {
      const k = mod(f + i * 16 / 3, 48);
      const x = 50 + (i * 37) % 56 + Math.sin(k / 48 * TAU * 2 + i) * 4;
      const y = 62 + k * 1.2 + (i % 3) * 6;
      if (y > 126) continue;
      const r = 1.5 + Math.sin(k / 48 * Math.PI) * 1.3;
      ell(x, y, r, r, W, 1.5);
      if (r > 2.2) { dot(x + 4, y, K); dot(x - 4, y, K); dot(x, y + 4, K); dot(x, y - 4, K); }
    }
    twinkle(f, 6, 58, 80, 8);
    twinkle(f, 28, 99, 98, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return redwood_hollow_root_arch_mono;
},
function(){
const bg_amazon_giant_waterlily_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const frame = [[18, 16], [138, 16], [144, 22], [144, 136], [138, 142], [18, 142], [12, 136], [12, 22]];
    bake('river', () => {
      poly(frame, W, 3);
      // 朝空と陽
      shade(() => mPoly([[14, 18], [142, 18], [142, 56], [14, 56]]), grad(0, 18, 0, 56, 0.34, -0.05));
      ell(108, 32, 10, 10, W, 0);
      line(arcPts(108, 32, 12.5, 12.5, 0, TAU, 32), 1, D(0.55));
      // 遠景の密林
      for (let i = 0; i < 18; i++) {
        const x = 16 + i * 7.4, r = 6 + (i * 5) % 5;
        mEll(x, 51 - (i * 7) % 6, r, r);
      }
      mPoly([[14, 50], [141, 50], [141, 61], [14, 61]]);
      paint((x, y) => (bay(x, y) < 0.62 - (y - 40) / 90 ? K : W), 1);
      for (const [x, y] of [[24, 38], [42, 42], [132, 36]]) {
        cap([[x, 58], [x + 1, y]], 1.2, 1, K, 0);
        for (const q of [[-9, 3], [-6, -3], [1, -6], [7, -3], [9, 3]]) cap(bez([x + 1, y], [x + q[0] * 0.6, y + q[1] - 3], [x + q[0], y + q[1]]), 1.8, 0.5, K, 0);
      }
      // 川面
      shade(() => mPoly([[14, 60], [142, 60], [142, 140], [14, 140]]), (x, y) => {
        const d = 0.2 + (y - 60) / 80 * 0.62;
        if (mod(y, 5) === 0 && hash(x >> 3, y) < 0.45) return W;
        return bay(x, y) < d ? K : W;
      });
      line([[14, 60], [142, 60]], 2, K);
      // 大鬼蓮
      const pad = (cx, cy, rx, ry, notch) => {
        const h = Math.max(2, ry * 0.34);
        mEll(cx, cy, rx, ry); mEll(cx, cy - h, rx, ry);
        mPoly([[cx - rx, cy - h], [cx + rx, cy - h], [cx + rx, cy], [cx - rx, cy]]);
        paint((x, y) => (mod(x, 5) === 0 ? K : W), 2);
        ell(cx, cy - h, rx, ry, W, 0);
        line(arcPts(cx, cy - h, rx, ry, 0, TAU, 48), 1.4, K);
        ell(cx, cy - h + 0.6, rx - 3, ry - 2, lit(cx, cy - h - ry * 0.4, rx * 1.4, ry * 2.2, 0.06, 0.55), 0);
        line(arcPts(cx, cy - h + 0.6, rx - 3, ry - 2, 0, TAU, 48), 1, K);
        for (let i = 0; i < 9; i++) {
          const t = i / 9 * TAU + 0.3;
          line([[cx, cy - h + 1], [cx + Math.cos(t) * (rx - 5), cy - h + 1 + Math.sin(t) * (ry - 3)]], 1, D(0.6));
        }
        poly([[cx, cy - h], [cx + Math.cos(notch - 0.14) * rx, cy - h + Math.sin(notch - 0.14) * ry], [cx + Math.cos(notch + 0.14) * rx, cy - h + Math.sin(notch + 0.14) * ry]], K, 0);
      };
      pad(52, 68, 16, 5, 2.4);
      pad(94, 70, 18, 5.5, 0.5);
      pad(126, 76, 13, 5, 3.5);
      pad(31, 87, 17, 8, 5.6);
      pad(112, 98, 28, 12, 4.0);
      pad(46, 122, 31, 15, 5.2);
      pad(125, 132, 16, 7, 3.9);
      // 白い大輪
      const petal = (cx, cy, t, len, w, tone) => {
        const P = (u, v) => [cx + Math.cos(t) * u - Math.sin(t) * v, cy + Math.sin(t) * u + Math.cos(t) * v];
        poly([P(0, -w * 0.4), P(len * 0.55, -w), P(len, 0), P(len * 0.55, w), P(0, w * 0.4)], tone, 1.6);
      };
      const fx = 84, fy = 114;
      ell(fx, fy + 6, 17, 5, D(0.55), 0);
      for (let i = 0; i < 9; i++) petal(fx, fy, Math.PI + i * Math.PI / 8, 23 - (i % 2) * 3, 5.5, W);
      for (let i = 0; i < 5; i++) petal(fx, fy + 2, Math.PI * (1.12 + i * 0.19), 16, 4.5, D(0.1));
      for (const t of [0.2, 0.9, 2.25, 2.95]) petal(fx, fy + 2, t, 18, 5, W);
      ell(fx, fy, 5.5, 4, D(0.45), 1.8);
      dot(fx - 2, fy - 1, W); dot(fx + 1, fy - 2, W); dot(fx + 2, fy + 1, W);
      // 蕾
      cap([[136, 112], [134, 100]], 1.4, 1.4, W, 1.4);
      poly([[134, 87], [139, 95], [137, 101], [131, 101], [129, 95]], D(0.12), 1.8);
    });
    // 流れる朝霧
    const mist = (y, ph, len) => {
      const x = 16 + mod(f * 3 + ph, 144) - 24;
      const l = Math.max(17, x), r = Math.min(139, x + len);
      if (r - l < 8) return;
      mStroke([[l, y], [r, y]], 2.6);
      mStroke([[l + (r - l) * 0.3, y - 2.5], [l + (r - l) * 0.7, y - 2.5]], 2.6);
      paint((px, py) => (bay(px, py) < 0.72 ? W : g[py * S + px]), 0);
    };
    mist(58, 0, 42);
    mist(64, 72, 34);
    mist(79, 40, 30);
    mist(52, 110, 28);
    // 水面のきらめき
    for (const [x, y, ph] of [[66, 90, 0], [72, 136, 12], [138, 116, 24], [22, 104, 36], [60, 100, 30]]) {
      const k = mod(f + ph, 24);
      if (k < 14) { const r = 2 + Math.sin(k / 14 * Math.PI) * 5; line([[x - r, y], [x + r, y]], 1.4, W); }
    }
    // 葉の朝露
    for (const [x, y] of [[30, 112], [119, 90], [23, 81]]) { ell(x, y, 2.6, 2.6, W, 1.5); dot(x + 1, y + 1, K); }
    twinkle(f, 2, 30, 112, 8);
    twinkle(f, 18, 119, 90, 8);
    twinkle(f, 34, 23, 81, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_amazon_giant_waterlily_mono;
},
function(){
const hammerhead_cephalofoil_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const yaw = Math.sin(a) * 0.22;
    const roll = Math.sin(a) * 0.09;
    const fl = Math.sin(a * 2) * 4;
    const cx = 78, cy = 66;
    const skin = (lx, ly, rx, ry, lo, hi) => lit(lx, ly, rx, ry, lo, hi);
    // 尾と胸びれ
    poly([[70, 112], [86, 112], [82 - yaw * 60, 134], [96 - yaw * 70, 142], [78 - yaw * 66, 138], [68 - yaw * 66, 142], [72 - yaw * 60, 130]], D(0.7), 2.5);
    for (const s of [-1, 1]) {
      poly([[cx + s * 22, 88], [cx + s * 37, 98], [cx + s * 53, 115 + s * fl], [cx + s * 57, 125 + s * fl], [cx + s * 40, 119 + s * fl * 0.5], [cx + s * 20, 110]], grad(cx - 50, 90, cx + 50, 126, 0.3, 0.8), 3);
      line([[cx + s * 27, 94], [cx + s * 40, 103], [cx + s * 50, 116 + s * fl]], 1.6, W);
    }
    // 背びれ
    poly([[64, 56], [72 - yaw * 20, 26], [82 - yaw * 40, 15], [84 - yaw * 24, 28], [94, 56]], grad(68, 20, 92, 52, 0.35, 0.85), 3);
    line([[68, 50], [74 - yaw * 22, 27], [81 - yaw * 38, 19]], 1.6, W);
    // 胴
    ell(cx - yaw * 14, 92, 30, 32, skin(cx - 10, 80, 38, 42, 0.3, 0.95), 3);
    shade(() => mEll(cx - yaw * 10, 104, 21, 21), grad(60, 90, 96, 126, -0.15, 0.35));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(bez([cx + s * (19 + i * 2.6), 82 + i * 5], [cx + s * (16 + i * 2.6), 88 + i * 5], [cx + s * (19 + i * 2), 93 + i * 5]), 1.6, K);
    // T字の頭
    const H = (u, v) => {
      const w = 1 - Math.abs(yaw) * 0.25;
      const persp = 1 + (u / 64) * yaw * 0.45;
      return rot(cx + u * w + yaw * 16, cy + v * persp + Math.abs(u / 64) * 2, roll, cx, cy);
    };
    const half = [[0, -19], [20, -18], [40, -15], [55, -13], [63, -9], [66, 1], [64, 12], [57, 15], [48, 9], [36, 7], [26, 12], [20, 26], [11, 33], [0, 36]];
    const head = half.concat(half.slice(1, -1).reverse().map(p => [-p[0], p[1]])).map(p => H(p[0], p[1]));
    poly(head, (x, y) => {
      const t = (y - cy + 18) / 52 - (x - cx) / 420;
      return bay(x, y) < 0.72 - Math.sin(clamp(t) * Math.PI * 0.85) * 0.62 + clamp(t - 0.7) ? K : W;
    }, 3);
    line([H(-59, -9), H(-40, -12), H(-20, -15), H(0, -16), H(20, -15), H(40, -12), H(59, -9)], 2.2, W);
    line([H(-54, 8), H(-36, 3), H(-22, 7), H(-14, 18)], 1.4, K);
    line([H(54, 8), H(36, 3), H(22, 7), H(14, 18)], 1.4, K);
    line([H(0, -12), H(0, 10)], 1, D(0.5));
    for (const s of [-1, 1]) {
      const n = H(s * 30, 2);
      ell(n[0], n[1], 4, 1.8, K, 1, s * 0.3);
      for (let i = 0; i < 7; i++) { const p = H(s * (38 + (i % 4) * 4), -6 + (i % 3) * 4); dot(p[0], p[1], K); }
      // 両端の瞳
      const e = H(s * 56, 1);
      ell(e[0], e[1], 8.5, 9, W, 2);
      const blink = f === 30 || f === 31;
      if (blink) line([[e[0] - 6, e[1]], [e[0], e[1] + 3], [e[0] + 6, e[1]]], 2.4, K);
      else {
        ell(e[0] + yaw * 6, e[1] + 0.5, 5.8, 6.4, K, 0);
        ell(e[0] + yaw * 6 - 2, e[1] - 2, 2, 2.2, W, 0);
        ell(e[0] + yaw * 6 + 2, e[1] + 2.5, 1, 1, W, 0);
      }
    }
    // 口
    line([H(-13, 22), H(-7, 17), H(0, 15.5), H(7, 17), H(13, 22)], 2.6, K);
    for (let i = -2; i <= 2; i++) {
      const p = H(i * 4.5, 17 + Math.abs(i) * 0.9);
      poly([[p[0] - 1.6, p[1]], [p[0] + 1.6, p[1]], [p[0], p[1] + 3.5]], W, 1);
    }
    // 泡
    for (const [x, ph, r] of [[26, 0, 3.4], [132, 17, 4], [122, 33, 2.6], [38, 30, 2.2]]) {
      const k = mod(f + ph, 48);
      const y = 52 - k * 0.8;
      if (y < 13) continue;
      const bx = x + Math.sin(k * 0.3 + ph) * 2.5;
      ell(bx, y, r, r, W, 1.8);
      dot(bx + 1, y + 1, K); dot(bx + 1.5, y, K);
    }
    const L = H(-56, 1), R = H(56, 1);
    twinkle(f, 8, L[0] - 3, L[1] - 3, 9);
    twinkle(f, 20, R[0] - 3, R[1] - 3, 9);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hammerhead_cephalofoil_mono;
},
function(){
const char_cuckoo_clock_carver_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const nod = Math.round(Math.sin(a) * 1.5);
    const out1 = f < 8 ? 0 : f < 14 ? (f - 8) / 6 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    // 職人の胴
    poly([[20, 88], [30, 76], [44, 72], [62, 76], [72, 90], [76, 128], [16, 128]], W, 3);
    shade(() => mPoly([[20, 88], [30, 76], [44, 72], [62, 76], [72, 90], [76, 127], [17, 127]]), grad(20, 80, 80, 120, 0, 0.5));
    // エプロン
    poly([[32, 85], [58, 85], [61, 100], [66, 128], [24, 128], [29, 100]], D(0.66), 2);
    line([[33, 85], [28, 75]], 3, K);
    line([[57, 85], [62, 76]], 3, K);
    poly([[34, 103], [56, 103], [54, 115], [36, 115]], D(0.45), 1.5);
    line([[40, 103], [40, 96]], 2.4, W);
    line([[46, 103], [48, 97]], 2.4, W);
    for (const x of [36, 54]) ell(x, 89, 1.6, 1.6, W, 0);
    // 頭
    const hx = 44, hy = 54 + nod;
    ell(hx - 1, hy, 21, 21, hatch(4, 1, 2, 2), 2.5);
    ell(hx + 3, hy + 3, 17, 17.5, lit(hx - 1, hy - 2, 25, 26, -0.45, 0.35), 2);
    poly([[hx - 19, hy - 8], [hx - 12, hy - 20], [hx + 6, hy - 22], [hx + 19, hy - 12], [hx + 16, hy - 6], [hx + 6, hy - 11], [hx - 2, hy - 6], [hx - 12, hy - 8], [hx - 15, hy + 3]], D(0.72), 2);
    poly([[hx - 17, hy - 14], [hx - 6, hy - 26], [hx + 16, hy - 27], [hx + 12, hy - 18], [hx - 2, hy - 20]], D(0.5), 2.5);
    cap([[hx + 9, hy - 27], [hx + 18, hy - 38]], 2.6, 0.6, W, 1.6);
    ell(hx - 13, hy + 5, 4, 5, W, 1.8);
    for (const x of [hx + 1, hx + 13]) {
      ell(x, hy + 2, 5.5, 5, W, 1.4);
      line(arcPts(x, hy + 2, 5.5, 5, 0, TAU), 1.2, K);
      if (f === 25 || f === 26) line([[x - 2, hy + 2], [x + 2, hy + 2]], 1.6, K);
      else { ell(x + 0.5, hy + 2.5, 1.8, 2.2, K, 0); dot(x, hy + 1, W); }
    }
    line([[hx + 6, hy + 1], [hx + 8, hy + 1]], 1.4, K);
    line([[hx + 7, hy + 4], [hx + 9, hy + 9], [hx + 6, hy + 10]], 1.4, K);
    poly([[hx + 7, hy + 11], [hx - 2, hy + 13], [hx - 5, hy + 16], [hx + 3, hy + 16], [hx + 8, hy + 14], [hx + 13, hy + 16], [hx + 19, hy + 14], [hx + 15, hy + 11]], D(0.35), 1.4);
    line([[hx + 4, hy + 18], [hx + 8, hy + 19], [hx + 11, hy + 18]], 1.4, K);
    // 鳩時計
    for (const [x, ph] of [[99, 0], [119, 1.8]]) {
      const s = Math.sin(a * 2 + ph) * 2;
      for (let y = 110; y < 127; y += 3) dot(x + s * (y - 108) / 20, y, K);
      line([[x, 106], [x + s, 126]], 1.4, K);
      ell(x + s, 132, 5, 9, (px, py) => (mod(px + py, 4) === 0 || mod(px - py, 4) === 0 ? K : W), 2);
    }
    poly([[84, 62], [136, 62], [136, 108], [84, 108]], D(0.34), 3);
    for (let x = 90; x < 134; x += 7) line([[x, 63], [x, 107]], 1.2, K);
    poly([[78, 64], [110, 31], [142, 64], [136, 70], [110, 43], [84, 70]], D(0.7), 3);
    line([[81, 63], [110, 34], [139, 63]], 2, W);
    for (let i = 1; i < 5; i++) { line([[110 - i * 6, 37 + i * 6], [110 - i * 6 + 5, 42 + i * 6]], 1.4, W); line([[110 + i * 6, 37 + i * 6], [110 + i * 6 - 5, 42 + i * 6]], 1.4, W); }
    ell(110, 30, 4.5, 4.5, W, 2);
    ell(110, 91, 12.5, 12.5, W, 2.5);
    for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; dot(110 + Math.cos(t) * 9.5, 91 + Math.sin(t) * 9.5, K); }
    line([[110, 91], [110 + Math.cos(a - 1.57) * 8, 91 + Math.sin(a - 1.57) * 8]], 1.6, K);
    line([[110, 91], [115, 88]], 2.4, K);
    poly([[81, 106], [139, 106], [136, 112], [84, 112]], W, 2);
    // 小窓と扉
    mEll(110, 58, 9, 8); mPoly([[101, 58], [119, 58], [119, 73], [101, 73]]);
    paint(K, 2.5);
    line(arcPts(110, 58, 11, 10, 3.14, 6.28), 1.4, W);
    for (const s of [-1, 1]) poly([[110 + s * 9, 56], [110 + s * (9 + 7), 53], [110 + s * 16, 71], [110 + s * 9, 73]], grad(100, 52, 122, 72, 0, 0.45), 2);
    // 青い小鳥
    const bird = (x, y, flip) => {
      ell(x, y, 7.5, 6.5, D(0.6), 2);
      ell(x + flip * 3, y - 5, 5, 5, D(0.45), 1.8);
      poly([[x + flip * 7, y - 6], [x + flip * 13, y - 4], [x + flip * 7, y - 2]], W, 1.5);
      ell(x + flip * 4, y - 6, 1.6, 1.6, K, 0); dot(x + flip * 4 - 1, y - 7, W);
      poly([[x - flip * 5, y - 2], [x - flip * 13, y - 6], [x - flip * 11, y + 2]], D(0.75), 1.5);
      line(arcPts(x - flip, y, 4.5, 3.5, 0.3, 2.6), 1.6, W);
    };
    bird(110 - out1 * 5, 67 - out1 * 2, -1);
    if (out1 >= 1 && f % 8 < 5) {
      line([[90, 46], [95, 51]], 2.2, K);
      line([[87, 55], [93, 57]], 2.2, K);
      line([[96, 40], [99, 46]], 2.2, K);
    }
    // 作業台
    poly([[10, 122], [86, 122], [88, 131], [10, 131]], W, 2.5);
    line([[14, 126], [50, 127], [82, 126]], 1, D(0.55));
    for (const x of [15, 74]) poly([[x, 131], [x + 7, 131], [x + 7, 142], [x, 142]], D(0.55), 2);
    // 腕と手の小鳥
    const hand = Math.sin(a * 2) * 3;
    cap([[28, 88], [38, 112], [62 + hand, 103 - hand * 0.5]], 7, 5, grad(24, 90, 60, 118, 0, 0.45), 2.5);
    bird(72 + hand, 93 - hand * 0.5, 1);
    cap([[61 + hand, 103 - hand * 0.5], [69 + hand, 100 - hand * 0.5]], 4.5, 4, W, 2);
    line([[67 + hand, 99 - hand * 0.5], [72 + hand, 101 - hand * 0.5]], 1, K);
    // 削りくず
    for (const [x, y] of [[24, 119], [36, 120], [52, 118]]) line(arcPts(x, y, 3.5, 2.5, 0.6, 5.6), 1.4, K);
    twinkle(f, 4, 78, 84, 8);
    twinkle(f, 30, 124, 76, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_cuckoo_clock_carver_mono;
},
function(){
const pediatric_spacer_chamber_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const bob = Math.round(Math.sin(a) * 1.5);
    const cy = 80 + bob;
    // 吸入器
    const press = f < 6 ? 4 : f < 10 ? 2 : 0;
    poly([[117, 30 + press + bob], [133, 30 + press + bob], [134, 56 + bob], [116, 56 + bob]], cyl(115, 135, -0.1, 0.7), 2.5);
    ell(125, 30 + press + bob, 8, 3, W, 2);
    line([[120, 36 + bob + press], [120, 50 + bob]], 2, W);
    poly([[112, 52 + bob], [137, 52 + bob], [137, 90 + bob], [130, 98 + bob], [113, 96 + bob]], D(0.55), 3);
    line([[132, 56 + bob], [132, 90 + bob]], 2, W);
    line([[113, 60 + bob], [136, 60 + bob]], 1.6, K);
    // 透明な筒
    mPoly([[48, cy - 25], [106, cy - 25], [106, cy + 25], [48, cy + 25]]);
    mEll(106, cy, 8, 25);
    paint((x, y) => {
      const v = (y - cy) / 25;
      if (v > 0.55) return bay(x, y) < (v - 0.55) * 0.9 ? K : W;
      return bay(x, y) < 0.13 ? K : W;
    }, 3);
    line(arcPts(106, cy, 8, 25, 1.57, 4.71), 1.2, D(0.55));
    line(arcPts(52, cy, 7, 24, -1.57, 1.57), 1.2, D(0.55));
    line([[54, cy - 19], [100, cy - 19]], 1, D(0.4));
    line([[54, cy + 19], [102, cy + 19]], 1.2, K);
    for (let x = 66; x <= 92; x += 9) line([[x, cy + 16], [x, cy + 23]], 1.4, K);
    // 内部の霧
    const puffs = [];
    for (let i = 0; i < 46; i++) {
      const k = mod(f - (i % 8), 48) / 40;
      if (k > 1) continue;
      const spread = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2);
      const x = 103 - k * 56 - hash(i, 2) * 8;
      const y = cy + (hash(i, 5) - 0.5) * 34 * spread + Math.sin(a * 3 + i) * 1.5;
      if (x < 50) continue;
      const r = (1.5 + hash(i, 9) * 4) * spread * (k > 0.75 ? (1 - k) * 4 : 1);
      if (r < 0.8) continue;
      puffs.push([x, y, r]);
    }
    for (const [x, y, r] of puffs) mEll(x, y, r + 1.3, r + 1.3);
    paint(K, 0, true);
    for (const [x, y, r] of puffs) mEll(x, y, r, r);
    paint(W, 0, true);
    // 接続口の輪と弁
    poly([[104, cy - 27], [114, cy - 24], [114, cy + 24], [104, cy + 27]], D(0.4), 2.5);
    line([[108, cy - 22], [108, cy + 22]], 1.6, W);
    poly([[40, cy - 27], [50, cy - 27], [50, cy + 27], [40, cy + 27]], cyl(38, 53, 0.15, 0.8), 2.5);
    line([[43, cy - 24], [43, cy + 24]], 1.6, W);
    // 筒の反射
    line([[58, cy - 14], [84, cy - 14]], 3, D(0.2));
    line([[59, cy - 15], [82, cy - 15]], 1.6, W);
    // マスク
    poly([[40, cy - 15], [27, cy - 21], [18, cy - 34], [16, cy - 20], [16, cy + 20], [18, cy + 34], [27, cy + 21], [40, cy + 15]], grad(20, cy - 30, 36, cy + 34, 0.05, 0.72), 3);
    ell(17, cy, 7, 34, D(0.25), 2.5);
    ell(17, cy, 3, 26, D(0.7), 1.5);
    line([[24, cy - 22], [34, cy - 14]], 2, W);
    line(arcPts(17, cy, 5, 30, 1.9, 4.4), 1.4, W);
    // 噴き出し直後
    if (f < 10) spark(101, cy + Math.round(Math.sin(f) * 3), 9 - f * 0.6);
    // 吸い込む気流
    for (let i = 0; i < 3; i++) {
      const k = mod(f * 1.5 + i * 8, 24) / 24;
      const x = 62 - k * 30;
      line([[x, cy - 38 - i * 4], [x + 8, cy - 38 - i * 4]], 1.8, K);
    }
    ell(80, cy + 46, 34, 4, D(0.45), 0);
    twinkle(f, 16, 72, cy - 22, 8);
    twinkle(f, 34, 96, cy + 12, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pediatric_spacer_chamber_mono;
},
function(){
const weightlifting_bumper_plate_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const k = f % 24;
    const lift = [0, 3, 6, 8, 9, 8, 6, 3, 0, 0, 2, 3, 2, 0][k] || 0;
    const squash = k === 8 || k === 9 ? 1 : 0;
    // 床の影
    ell(78, 139, 55 - lift * 1.5, 4, D(0.6), 0);
    const plate = (cx, cy, r, thick, face, side, ring) => {
      mEll(cx + thick, cy - thick * 0.25, r * 0.9, r); mEll(cx, cy, r * 0.9, r);
      mPoly([[cx, cy - r], [cx + thick, cy - r - thick * 0.25], [cx + thick, cy + r - thick * 0.25], [cx, cy + r]]);
      paint(side, 3);
      line(arcPts(cx + thick * 0.55, cy - thick * 0.14, r * 0.9, r, -1.45, 1.35, 30), 1.4, W);
      ell(cx, cy, r * 0.9, r, face, 2);
      line(arcPts(cx, cy, r * 0.9 - 4, r - 4, 0, TAU, 56), 1.6, K);
      line(arcPts(cx, cy, r * 0.9 - 6, r - 6, 2.7, 4.7), 2.4, W);
      line(arcPts(cx, cy, r * 0.9 - 6, r - 6, -0.4, 1.1), 1.4, W);
      line(arcPts(cx, cy, r * 0.62, r * 0.69, 0, TAU, 48), 2, K);
      line(arcPts(cx, cy, r * 0.62 - 2, r * 0.69 - 2, 0, TAU, 48), 1, W);
      if (ring) {
        ell(cx, cy, r * 0.31, r * 0.34, (x, y) => {
          const t = Math.atan2(y - cy, x - cx);
          return bay(x, y) < 0.34 + Math.sin(t * 2 + a) * 0.36 ? K : W;
        }, 2.5);
        line(arcPts(cx, cy, r * 0.22, r * 0.24, 0, TAU), 1.4, K);
        ell(cx, cy, r * 0.13, r * 0.14, K, 1);
        line(arcPts(cx, cy, r * 0.09, r * 0.1, 0.2, 2.2), 1.4, W);
      }
    };
    // 奥の赤 (中間調) と手前の青 (濃い網点)
    plate(90, 69 - lift * 0.5 + squash, 45, 14, lit(78, 50 - lift, 66, 70, -0.1, 0.42), D(0.5), false);
    plate(61, 88 - lift + squash, 45, 14, lit(45, 68 - lift, 66, 70, 0.16, 0.86), D(0.72), true);
    // 着地の衝撃
    if (k >= 8 && k < 14) {
      const e = (k - 8) * 2;
      for (const s of [-1, 1]) {
        const x = 78 + s * (47 + e * 0.6);
        line([[x, 134], [x + s * 8, 130 - e * 0.5]], 2.4, K);
        line([[x, 141], [x + s * 8, 141]], 2.4, K);
      }
    }
    // 中央リングの輝き
    twinkle(f, 2, 53, 80 - lift, 13, 14);
    twinkle(f, 26, 65, 94 - lift, 10, 14);
    twinkle(f, 38, 115, 40, 8);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return weightlifting_bumper_plate_mono;
},
function(){
const greek_tsarouchia_shoes_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const shoe = (ox, oy, hop, tone, wob) => {
      const P = (x, y) => [ox + x, oy + y - hop];
      // 靴底
      poly([P(4, 30), P(70, 31), P(94, 22), P(106, 3), P(111, 4), P(100, 30), P(80, 41), P(8, 41), P(3, 37)], K, 3);
      line([P(9, 37), P(70, 37), P(84, 34), P(96, 25)], 1.2, W);
      for (let x = 12; x < 68; x += 7) dot(ox + x, oy + 39 - hop, W);
      // 甲革
      poly([P(4, 30), P(2, 6), P(8, -3), P(17, -1), P(25, 9), P(36, 11), P(56, 4), P(72, 9), P(84, 13), P(92, 8), P(101, -6), P(113, -9), P(113, -1), P(104, 6), P(94, 22), P(70, 31)], tone, 2.5);
      ell(ox + 18, oy + 6 - hop, 11, 4.5, D(0.85), 1.5, 0.4);
      line([P(6, 2), P(10, 8), P(24, 13), P(38, 15), P(53, 10)], 2, W);
      line([P(7, 27), P(40, 28), P(68, 27), P(88, 20), P(98, 7)], 1.6, K);
      for (let i = 0; i < 9; i++) {
        const p = P(11 + i * 8.5, i < 7 ? 23 : 23 - (i - 6) * 4);
        ell(p[0], p[1], 1.6, 1.6, W, 1);
      }
      line([P(9, 17), P(17, 20), P(25, 17), P(33, 20), P(41, 17), P(49, 20), P(57, 17), P(65, 20)], 1.2, W);
      // 爪先の反り返り
      ell(ox + 111, oy - 8 - hop, 5, 5, W, 2);
      ell(ox + 111, oy - 8 - hop, 1.6, 1.6, K, 0);
      // 黒い大ぽんぽん
      const c = P(75 + wob, -1 + Math.abs(wob) * 0.3 - hop * 0.15);
      const fur = [];
      for (let i = 0; i < 40; i++) {
        const t = i / 40 * TAU, r = i % 2 ? 16 : 19.5 + (i % 6 === 0 ? 1.5 : 0);
        fur.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r * 0.95]);
      }
      poly(fur, K, 1.5);
      for (let i = 0; i < 42; i++) {
        const t = hash(i, 11) * TAU, r = Math.sqrt(hash(i, 13)) * 16;
        const x = c[0] + Math.cos(t) * r, y = c[1] + Math.sin(t) * r;
        const up = (x - c[0]) + (y - c[1]) < 2;
        if (up || i % 4 === 0) line([[x, y], [x + Math.cos(t) * 3, y + Math.sin(t) * 3]], 1, W);
      }
      line(arcPts(c[0], c[1], 14, 13, 3.4, 4.5), 1.8, W);
    };
    const s = Math.sin(a * 2);
    const h1 = Math.round(Math.max(0, s) * 9), h2 = Math.round(Math.max(0, -s) * 9);
    const w1 = Math.sin(a * 4) * 3, w2 = Math.sin(a * 4 + Math.PI) * 3;
    ell(88, 84, 38 - h2, 3.5, D(0.5), 0);
    shoe(26, 40, h2, D(0.56), w2);
    ell(64, 140, 48 - h1 * 2, 3.5, D(0.5), 0);
    shoe(13, 96, h1, lit(50, 98, 80, 34, 0.1, 0.72), w1);
    twinkle(f, 6, 40, 126 - h1, 8);
    twinkle(f, 30, 57, 76 - h2, 7);
    twinkle(f, 18, 134, 44, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return greek_tsarouchia_shoes_mono;
},
function(){
const indian_nimbu_pani_mint_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const b1 = Math.round(Math.sin(a * 2) * 2.5), b2 = Math.round(Math.sin(a * 2 + 2) * 2.5);
    // 敷き皿
    ell(74, 135, 50, 8, W, 2.5);
    shade(() => mEll(74, 137, 47, 6), D(0.4));
    // ストロー
    cap([[88, 100], [112, 16]], 4, 4, hatch(8, 1, 1, 4), 2.5);
    // グラス
    const glass = [[34, 40], [114, 40], [104, 128], [96, 134], [52, 134], [44, 128]];
    poly(glass, W, 3);
    // 液体
    const surf = 56;
    shade(() => mPoly([[37, surf], [111, surf], [102, 125], [96, 129], [52, 129], [46, 125]]), (x, y) => {
      const u = (x - 74) / 38;
      return bay(x, y) < 0.14 + Math.max(0, u) * 0.3 + (y - surf) / 260 ? K : W;
    });
    line(bez([37, surf], [74, surf + 5 + b1 * 0.6], [111, surf]), 1.6, K);
    line(bez([38, surf], [74, surf - 6 - b1 * 0.4], [110, surf]), 1.2, K);
    // ストローの水中部分
    cap([[95, 58], [85, 112]], 3.5, 3.5, D(0.45), 1);
    // 氷
    const ice = (x, y, s, t) => {
      const P = (u, v) => rot(x + u, y + v, t, x, y);
      poly([P(-s, -s * 0.6), P(-s * 0.5, -s), P(s, -s * 0.8), P(s * 0.9, s * 0.7), P(s * 0.4, s), P(-s, s * 0.8)], grad(x - s, y - s, x + s, y + s, -0.25, 0.3), 1.8);
      line([P(-s * 0.65, -s * 0.45), P(s * 0.55, -s * 0.55), P(s * 0.5, s * 0.65)], 1.2, K);
      line([P(-s * 0.7, -s * 0.2), P(-s * 0.7, s * 0.5)], 1.6, W);
    };
    ice(56, 66 + b1, 12, -0.25);
    ice(78, 85 + b2, 11, 0.4);
    ice(58, 104 - b1, 10, 0.15);
    // ライム片と葉
    const lime = (x, y, r, t) => {
      ell(x, y, r, r, D(0.66), 2);
      ell(x, y, r - 2.5, r - 2.5, W, 0);
      ell(x, y, r - 4, r - 4, D(0.5), 0);
      for (let i = 0; i < 8; i++) { const q = t + i * TAU / 8; line([[x, y], [x + Math.cos(q) * (r - 3), y + Math.sin(q) * (r - 3)]], 2.2, W); }
      ell(x, y, 1.8, 1.8, W, 0);
    };
    lime(91, 108 + b1, 11, 0.3 + Math.sin(a) * 0.2);
    const mint = (x, y, s, t) => {
      const P = (u, v) => rot(x + u * s, y + v * s, t, x, y);
      poly([P(-1.2, 0), P(-0.8, -0.35), P(-0.55, -0.62), P(-0.15, -0.55), P(0.2, -0.68), P(0.55, -0.45), P(0.9, -0.4), P(1.25, 0), P(0.9, 0.4), P(0.55, 0.45), P(0.2, 0.68), P(-0.15, 0.55), P(-0.55, 0.62), P(-0.8, 0.35)], D(0.74), 1.8);
      line([P(-1.1, 0), P(1, 0)], 1.4, W);
      for (const u of [-0.5, 0, 0.5]) for (const v of [-1, 1]) line([P(u, 0), P(u + 0.3, v * 0.38)], 1, W);
    };
    mint(76, 63 + b2, 12, 0.25);
    mint(68, 116 - b2, 9, -0.6);
    // 切子模様
    for (const [x0, x1] of [[47, 45], [59, 58], [74, 74], [89, 90], [101, 103]]) line([[x0, 113], [(x0 + x1) / 2 + (x0 < 74 ? 2 : x0 > 74 ? -2 : 0), 127]], 1.4, K);
    for (let i = 0; i < 4; i++) {
      const x = 51 + i * 15;
      line([[x - 7, 119], [x, 112], [x + 7, 119], [x, 126], [x - 7, 119]], 1.2, K);
      line([[x - 3, 119], [x, 116]], 1.2, W);
    }
    line([[40, 46], [49, 124]], 3.2, W);
    line([[108, 46], [101, 112]], 1.6, W);
    // 飲み口
    line(arcPts(74, 40, 40, 6, 0, TAU, 48), 2.6, K);
    line(arcPts(74, 40, 36, 3.6, 0.2, 2.9), 1, K);
    // 縁のライムとミント
    lime(39, 38, 17, -0.2);
    mint(60, 30, 12, -0.75 + Math.sin(a * 2) * 0.08);
    mint(70, 38, 9, -0.15 - Math.sin(a * 2) * 0.08);
    // 水滴
    for (const [x, y, ph] of [[46, 74, 0], [103, 70, 13], [50, 96, 26], [99, 96, 37], [42, 58, 19]]) {
      const k = mod(f + ph, 48);
      const yy = y + (k < 30 ? 0 : (k - 30) * (k - 30) * 0.06);
      ell(x, yy, 2.2, 2.8, W, 1.4);
      dot(x + 1, yy + 1, K);
    }
    // 泡
    for (let i = 0; i < 6; i++) {
      const k = mod(f + i * 8, 48) / 48;
      const x = 52 + (i * 19) % 46 + Math.sin(k * 12 + i), y = 122 - k * 60;
      ell(x, y, 1.6, 1.6, W, 1);
    }
    twinkle(f, 4, 46, 80, 8);
    twinkle(f, 22, 104, 50, 9);
    twinkle(f, 36, 92, 98, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return indian_nimbu_pani_mint_mono;
},
function(){
const paper_shadow_dragon_toy_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const jaw = (1 - Math.cos(a * 3)) / 2;
    const flap = Math.sin(a * 2);
    const bob = Math.round(Math.sin(a * 2 + 1) * 2);
    const Y = y => y + bob;
    const paper = (x, y) => {
      const u = mod(x, 8) - 4, v = mod(y + (Math.floor(x / 8) % 2) * 4, 8) - 4;
      return Math.abs(u) + Math.abs(v) < 3 ? W : K;
    };
    const brad = (x, y) => { ell(x, y, 3.6, 3.6, W, 2); ell(x, y, 1.2, 1.2, K, 0); };
    // 奥の翼
    const wing = (rx, ry, ang, scale, tone) => {
      const P = (u, v) => rot(rx + u * scale, ry + v * scale, ang, rx, ry);
      const pts = [P(0, 0), P(4, -28), P(14, -50), P(22, -38), P(48, -46), P(43, -30), P(56, -22), P(41, -18), P(43, -4), P(28, -10), P(20, 4), P(10, 2)];
      poly(pts, tone, 2.5);
      for (const q of [[14, -50], [48, -46], [56, -22], [43, -4]]) line([P(2, -2), P(q[0], q[1])], 2.6, K);
      for (const q of [[14, -50], [48, -46], [56, -22], [43, -4]]) line([P(3, -3), P(q[0] * 0.92, q[1] * 0.92)], 1, W);
      for (const q of [[18, -30], [32, -28], [32, -16]]) { const c = P(q[0], q[1]); ell(c[0], c[1], 3 * scale, 3 * scale, W, 1.4); }
    };
    wing(82, Y(70), -0.3 + flap * 0.28, 0.82, D(0.62));
    // 尾
    const sw = Math.sin(a * 2 - 1) * 4;
    mStroke(bez([96, Y(94)], [130, Y(116)], [134, Y(82) + sw]), 10, 3);
    mStroke(bez([134, Y(82) + sw], [136, Y(66) + sw], [124, Y(68) + sw]), 3, 2);
    paint((x, y) => (mod(x + y, 7) < 2 ? W : K), 2.5);
    poly([[126, Y(68) + sw], [115, Y(62) + sw], [121, Y(71) + sw], [115, Y(79) + sw]], D(0.35), 2);
    // 脚
    for (const [x, d] of [[60, -1], [90, 1]]) {
      cap([[x + 6, Y(96)], [x + d * 2 + 2, Y(110)], [x - 3, Y(117)]], 7, 4, d < 0 ? D(0.3) : D(0.72), 2.5);
      for (let i = -1; i <= 1; i++) poly([[x - 3 + i * 4, Y(117)], [x - 9 + i * 6, Y(125)], [x - 1 + i * 4, Y(120)]], W, 1.6);
      brad(x + 6, Y(97));
    }
    // 胴
    ell(78, Y(89), 30, 20, paper, 3, -0.1);
    line(arcPts(78, Y(89), 26, 16, 0, TAU, 48), 1.4, W);
    shade(() => mStroke(bez([52, Y(92)], [70, Y(112)], [100, Y(100)]), 5), (x, y) => (mod(x, 6) < 1.5 ? K : W));
    for (let i = 0; i < 5; i++) {
      const x = 64 + i * 11, y = Y(69 + Math.abs(i - 1.5) * 3.2);
      poly([[x - 6, y + 4], [x + 3, y - 9], [x + 5, y + 4]], D(0.4), 2);
    }
    // 首
    cap([[62, Y(84)], [46, Y(72)], [46, Y(56)]], 12, 9, (x, y) => (bay(x, y) < clamp((x - 34) / 30) * 0.4 ? K : W), 3);
    for (let i = 0; i < 4; i++) line(arcPts(47, Y(58 + i * 7), 7, 4, 0.3, 2.8), 1.4, K);
    // 下顎 (開閉)
    const hx = 50, hy = Y(50);
    const J = (u, v) => rot(hx + u, hy + v, -jaw * 0.5, hx, hy);
    poly([J(0, 2), J(-18, 6), J(-34, 5), J(-35, 10), J(-22, 15), J(-4, 13), J(4, 8)], D(0.45), 2.5);
    for (const u of [-31, -23, -15]) poly([J(u - 3, 6), J(u, 0), J(u + 3, 6)], W, 1.2);
    // 上顎と頭
    const T = (u, v) => [hx + u, hy + v];
    poly([T(-36, -7), T(-33, -14), T(-24, -12), T(-14, -20), T(-4, -25), T(8, -22), T(14, -10), T(10, 4), T(-2, 5), T(-18, 0), T(-36, -1)], paper, 2.5);
    line([T(-34, -5), T(-20, -4), T(-4, 0), T(6, -2)], 2, W);
    for (const u of [-31, -23, -15, -7]) poly([T(u - 3, 0 + (u + 36) * 0.1), T(u, 7 + (u + 36) * 0.1), T(u + 3, 1 + (u + 36) * 0.1)], W, 1.2);
    ell(hx - 31, hy - 10, 2, 1.6, W, 1);
    ell(hx - 7, hy - 13, 6.5, 6, W, 2);
    if (f === 22 || f === 23) line([T(-11, -13), T(-3, -13)], 2, K);
    else { ell(hx - 8, hy - 13, 2.4, 4, K, 0); dot(hx - 9, hy - 15, W); }
    line([T(-16, -21), T(-6, -21), T(2, -17)], 2.4, K);
    // 角とひげ
    cap([T(1, -23), T(12, -34), T(26, -37)], 4, 0.8, W, 2);
    cap([T(8, -18), T(20, -23), T(32, -21)], 3.5, 0.8, D(0.25), 2);
    for (let i = 0; i < 3; i++) poly([T(8, -10 + i * 8), T(24 - i * 2, -8 + i * 10 + flap * 2), T(10, -2 + i * 8)], D(0.5), 1.8);
    line(bez(T(-32, -8), T(-42, -20 + flap * 4), T(-32, -28 + flap * 3)), 2, K);
    // 手前の翼
    wing(88, Y(83), 0.22 + flap * 0.32, 0.88, D(0.18));
    brad(89, Y(84));
    brad(hx + 2, hy + 3);
    brad(96, Y(94));
    // 操り棒
    const rod = (x0, y0, x1, y1) => {
      cap([[x0, y0], [x1, y1]], 2.4, 2.4, W, 2);
      for (let i = 1; i < 4; i++) {
        const x = x0 + (x1 - x0) * i / 4, y = y0 + (y1 - y0) * i / 4;
        line([[x - 2, y], [x + 2, y]], 1.4, K);
      }
      ell(x0, y0, 3, 3, K, 1);
      cap([[x0 + (x1 - x0) * 0.82, y0 + (y1 - y0) * 0.82], [x1, y1]], 3.6, 3.6, D(0.5), 1.8);
    };
    const push = Math.round(jaw * 6);
    rod(52, Y(78), 34 + push * 0.6, 141 - push);
    rod(108, Y(72) - flap * 8, 119 - flap * 4, 141 - (1 - flap) * 2);
    // 火の粉の紙吹雪
    if (jaw > 0.55) {
      const e = (jaw - 0.55) * 20;
      for (const [dx, dy, r] of [[-1, 1, 3], [-4, 8, 2], [2, 13, 1.8]]) ell(19 + dx - e * 0.3, Y(52) + dy + e * 0.5, r, r, W, 1.6);
    }
    twinkle(f, 8, 116, 40, 8);
    twinkle(f, 32, 70, 100, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_shadow_dragon_toy_mono;
}
]);
