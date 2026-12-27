window.pixelBatch("6061-mono",[
function(){
const fennec_fox_ears_mono = (() => {
  // 大きな耳のフェネック（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const wag = Math.sin(ph * 2) * 3;
    const t1 = t >= 8 && t < 16 ? (t % 4 < 2 ? 4 : -1) : 0, t2 = t >= 30 && t < 38 ? (t % 4 < 2 ? 4 : -1) : 0;
    F(St(bz([44, 58], [67, 62], [59 + wag, 42]), 6.5, 6), 0.22);
    for (let i = 0; i < 4; i++) path([[50 + i * 3 + wag * i / 4, 58 - i * 2], [53 + i * 3 + wag * i / 4, 55 - i * 3]], BLACK, 1);
    F(E(59 + wag, 41, 5.6, 6.4, 0.3), 0.85);
    for (const [d, tw] of [[-1, t1], [1, t2]]) {
      F(Po([[36 + d * (26 + tw * 0.3), 6 + tw], [36 + d * (29 + tw * 0.2), 17 + tw * 0.5], [36 + d * 19, 37], [36 + d * 4, 25], [36 + d * 16, 12 + tw * 0.7]]), 0.1);
      F(Po([[36 + d * (23 + tw * 0.3), 11 + tw], [36 + d * 24, 19 + tw * 0.5], [36 + d * 18, 31], [36 + d * 9, 24]]), 0.55);
      for (let i = 0; i < 3; i++) ln(36 + d * (11 + i * 2.6), 27 - i * 1.6, 36 + d * (16 + i * 2), 21 - i * 2, WHITE, 1);
    }
    F(E(36, 53, 13, 11), 0.18);
    F(E(36, 51, 7, 8), -1, { w: 0 });
    for (const [x, y] of [[31, 47], [36, 49], [41, 47], [33.5, 52], [38.5, 52]]) path([[x - 1, y], [x, y + 2], [x + 1, y]], BLACK, 1);
    for (const d of [-1, 1]) {
      F(C(36 + d * 6, 52, 36 + d * 6, 63, 3.4), 0.1);
      F(E(36 + d * 6, 63, 4, 2.6), 0);
      for (const o of [-1.4, 1.4]) ln(36 + d * 6 + o, 62.6, 36 + d * 6 + o, 65, BLACK, 1);
    }
    F(E(36, 34, 16, 13), 0.12);
    F(E(36, 40, 8.5, 6), -1);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) ln(36 + d * 11, 37 + i * 2.2, 36 + d * 15, 37.4 + i * 2.8, BLACK, 1);
    path([[33, 24], [34, 27]], BLACK, 1); path([[36, 23], [36, 27]], BLACK, 1); path([[39, 24], [38, 27]], BLACK, 1);
    const shut = t === 22 || t === 23;
    for (const d of [-7.5, 7.5]) {
      if (shut) ln(36 + d - 3, 33, 36 + d + 2.5, 33, BLACK);
      else { F(E(36 + d, 33, 3, 3.6), 2, { w: 0 }); dot(36 + d - 1.8, 31, WHITE, 3); dot(36 + d + 0.8, 34.4, WHITE, 2); }
    }
    F(E(36, 38, 2.6, 2), 2, { w: 0 });
    path([[33, 43], [36, 41], [39, 43]], BLACK, 1);
    ln(36, 39, 36, 41, BLACK, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return fennec_fox_ears_mono;
},
function(){
const castella_slice_mono = (() => {
  // ざらめ光るカステラ（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    F(E(36, 56, 31, 10), 0.05);
    arc(36, 56, 27, 7.6, 0, TAU, BLACK, 1);
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16; arc(36 + Math.cos(a) * 29, 56 + Math.sin(a) * 8.8, 1, 0.8, 0, TAU, BLACK, 1); }
    const s = Math.round(Math.max(0, Math.sin(ph * 2)) * 3), y = 27 - s;
    F(Po([[48, y], [62, y - 11], [63, 46], [48, 57]]), 0.42);
    F(Po([[11, y], [48, y], [48, 57], [11, 57]]), 0.06);
    F(Po([[11, y], [25, y - 11], [62, y - 11], [48, y]]), 0.72);
    F(Po([[11, y], [48, y], [48, y + 6], [11, y + 6]]), 0.85, { w: 0 });
    F(Po([[48, y], [62, y - 11], [62, y - 5], [48, y + 6]]), 0.95, { w: 0 });
    F(Po([[11, 52], [48, 52], [48, 57], [11, 57]]), 0.75, { w: 0 });
    F(Po([[48, 52], [63, 41], [63, 46], [48, 57]]), 0.92, { w: 0 });
    ln(12, y + 0.8, 47, y + 0.8, WHITE, 1);
    ln(14, y - 1, 26, y - 10, WHITE, 1);
    for (let i = 0; i < 5; i++) path([[27 + i * 6, y - 3 - i % 2 * 3], [30 + i * 6, y - 5 - i % 2 * 3], [33 + i * 6, y - 4 - i % 2 * 3]], WHITE, 1);
    for (let i = 0; i < 40; i++) {
      const x = 13 + (i * 11.3) % 33, yy = y + 8.5 + (i * 7.7) % Math.max(1, 42 - y);
      if (i % 5) dot(x, yy, BLACK, 1);
      else { ln(x, yy, x + 1.4, yy - 0.6, BLACK, 1); ln(x + 1.4, yy - 0.6, x + 2, yy + 0.4, BLACK, 1); }
    }
    for (let i = 0; i < 11; i++) if ((Math.floor(t / 4) + i) % 3) F(R(12.5 + i * 3.3, 53.4 + i % 2, 1.8, 1.8), -1, { w: 0 });
    for (let i = 0; i < 3; i++) if ((t + i * 16) % 48 < 12) spark(16 + i * 15, 55, (t + i * 16) % 48 < 6 ? 2.4 : 1.4);
    if (t % 24 < 12) spark(57, 13, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return castella_slice_mono;
},
function(){
const double_chin_nod_mono = (() => {
  // 二重あごのうなずき（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const n = Math.round(Math.max(0, Math.sin(ph * 2)) * 4), up = Math.round(Math.max(0, -Math.sin(ph * 2)) * 1.6);
    const v = n - up;
    F(Po([[13, 24], [36, 28], [42, 63], [13, 63]]), 0.3);
    F(E(29, 52 + v * 1.3, 17 + n * 0.5, 8 + n * 0.35), 0.08);
    F(Po([[9, 8 + v], [45, 7 + v], [47, 15 + v], [56, 22 + v], [57, 26 + v], [53, 28 + v], [48, 28 + v], [50, 33 + v], [46, 35 + v], [49, 38 + v], [45, 41 + v], [42, 50 + v], [24, 49 + v], [12, 40 + v], [8, 24 + v]]), 0.05);
    F(E(40, 43 + v, 10, 7), 0.02, { w: 0 });
    arc(36, 42 + v, 14, 10, 0.15, 2.2, BLACK);
    arc(30, 54 + v * 1.3, 14, 5, 0.4, 2.4, BLACK, 1);
    for (let i = 0; i < 6; i++) ln(17 + i * 3, 50 + v * 1.3 + Math.sin(i / 5 * 3) * 2, 16 + i * 3, 52.5 + v * 1.3 + Math.sin(i / 5 * 3) * 2, BLACK, 1);
    F(Po([[44, 31 + v], [50, 32 + v], [46, 34 + v]]), 0.7, { w: 1 });
    F(Po([[45, 36 + v], [49, 37 + v], [45, 40 + v]]), 0.5, { w: 1 });
    ln(38, 35 + v, 47, 35 + v, BLACK);
    ln(38, 35 + v, 36, 33 + v, BLACK, 1);
    F(E(51.5, 26 + v, 1.6, 1), 2, { w: 0 });
    for (let i = 0; i < 5; i++) ln(30 + i * 2.2, 29 + v, 28.5 + i * 2.2, 32.5 + v, BLACK, 1);
    for (let i = 0; i < 18; i++) dot(30 + (i * 5.3) % 15, 42 + v + (i * 3.1) % 6, BLACK, 1);
    F(E(17, 18 + v, 5.5, 7), 0.12);
    path([[19, 14 + v], [15.5, 16 + v], [15.5, 20 + v], [17.5, 22 + v]], BLACK, 1);
    path([[19, 17 + v], [17.5, 19 + v]], BLACK, 1);
    F(U(E(14, 10 + v, 8, 5), E(27, 8 + v, 10, 4), E(40, 8 + v, 7, 3.4)), 0.92);
    for (let i = 0; i < 6; i++) path([[11 + i * 5.5, 10 + v], [14 + i * 5.5, 6.5 + v], [18 + i * 5.5, 7.5 + v]], WHITE, 1);
    F(Po([[6, 58], [15, 55], [27, 62], [42, 55], [52, 60], [54, 66], [6, 66]]), 0.7, { tex: hatch(3.2, 0.6, 0.25) });
    F(Po([[13, 56], [27, 62], [22, 66], [12, 62]]), 0);
    F(Po([[42, 55], [27, 62], [34, 66], [44, 61]]), 0);
    if (n > 1) {
      arc(46, 49 + v, 12 + n, 9 + n, -0.2, 0.9, BLACK);
      arc(46, 49 + v, 16 + n, 12 + n, 0, 0.7, BLACK, 1);
    }
    if (up > 0) { ln(60, 34, 64, 31, BLACK); ln(61, 39, 66, 38, BLACK); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return double_chin_nod_mono;
},
function(){
const ear_syringe_bulb_mono = (() => {
  // ゴム球の耳洗浄器（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const sq = t < 10 ? t / 10 : t < 22 ? 1 : t < 32 ? 1 - (t - 22) / 10 : 0;
    F(C(27, 41, 43, 27, 10 - sq * 2, 4.2), 0.65);
    F(E(23, 47, 17 - sq * 3.6, 17 + sq * 0.8, -0.75), 0.65);
    F(C(26, 40, 40, 29, 7 - sq * 2, 2.6), 0.62, { w: 0 });
    F(C(42, 27.5, 45, 25, 5.4), 0.2);
    ln(40, 23, 47, 30, BLACK, 1);
    F(C(45, 25, 56, 15, 3.4, 1.7), 0.02);
    ln(48, 23.6, 55, 17.4, BLACK, 1);
    for (let i = 0; i < 4; i++) ln(47 + i * 2.2, 20.6 - i * 2, 48 + i * 2.2, 21.6 - i * 2, BLACK, 1);
    arc(23, 47, 12 - sq * 3, 12, 3.3, 4.5, WHITE, 3);
    arc(23, 47, 14.5 - sq * 3.6, 14.6, 0.2, 1.4, WHITE, 1);
    if (sq > 0.5) {
      for (let i = 0; i < 4; i++) arc(26, 44, 5 + i * 2.4, 8 + i * 2, 0.6, 1.1, BLACK, 1);
      for (const [a, b] of [[7, 41], [8, 52]]) ln(a, b, a + 3, b + 1, BLACK);
      ln(12, 63, 15, 60, BLACK); ln(34, 63, 32, 60, BLACK);
    }
    F(E(58, 13 + Math.sin(ph * 4) * 0.6, 2.4), 0.02);
    for (let i = 0; i < 6; i++) {
      const u = (t - 6 - i * 3) / 22;
      if (u > 0 && u < 1) F(E(58 + u * 6, 13 - Math.sin(u * Math.PI) * 7 + u * u * 36, 2.8 - i * 0.24, 3.3 - i * 0.24), 0.04);
    }
    if (t >= 28) {
      const u = (t - 28) / 20;
      arc(59, 63, 2 + u * 5, 1 + u * 1.6, 0, TAU, BLACK);
      arc(59, 63, 1 + u * 2, 0.6 + u * 0.6, 0, TAU, BLACK, 1);
    } else F(E(59, 63, 5, 1.8), 0.1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return ear_syringe_bulb_mono;
},
function(){
const dehydrator_trays_mono = (() => {
  // 段重ね食品乾燥機（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    F(R(12, 52, 48, 13, 4), 0.1);
    F(E(23, 58.5, 3.4), 0.4);
    ln(23, 58.5, 23 + Math.cos(ph) * 2.8, 58.5 + Math.sin(ph) * 2.8, WHITE, 1);
    for (let x = 32; x <= 46; x += 2.8) ln(x, 55.5, x, 61.5, BLACK, 1);
    F(E(52, 58.5, 2.4), t % 12 < 8 ? -1 : 0.9);
    ln(14, 63, 58, 63, BLACK, 1);
    const warm = (1 - Math.cos(ph)) / 2;
    for (let k = 0; k < 4; k++) {
      const y = 44 - k * 8.6;
      F(R(14, y, 44, 8, 2), 0.04);
      const heat = cl(warm * 1.5 - k * 0.12, 0, 1);
      for (let i = 0; i < 4; i++) {
        const type = (i + k) % 4, x = 20 + i * 10.6;
        F(E(x, y + 4, 4.8, 3), [0.3, 0.55, 0.05, 0.75][type] * (0.5 + heat * 0.7), { w: 1 });
        if (type === 0) for (let a = 0; a < 6; a++) ln(x, y + 4, x + Math.cos(a) * 3.4, y + 4 + Math.sin(a) * 2, BLACK, 1);
        else if (type === 1) { F(E(x, y + 4, 1.6, 1), -1, { w: 0 }); for (let a = 0; a < 6; a++) dot(x + Math.cos(a) * 2.6, y + 4 + Math.sin(a) * 1.6, BLACK, 1); }
        else if (type === 2) { arc(x, y + 4, 3.6, 2.2, 0, TAU, BLACK, 1); dot(x - 0.6, y + 3.6, BLACK, 2); }
        else { F(E(x, y + 4, 2, 1.2), 0.1, { w: 0 }); }
      }
      ln(14.5, y + 7.2, 57.5, y + 7.2, BLACK, 1);
      ln(16, y + 1.2, 28, y + 1.2, WHITE, 1);
    }
    F(Po([[14, 18], [58, 18], [52, 13], [20, 13]]), 0.15);
    for (let x = 25; x <= 47; x += 4) ln(x, 14.4, x - 1, 16.6, BLACK, 1);
    F(R(30, 9, 12, 4, 2), 0.55);
    for (const x0 of [8, 64]) for (let k = 0; k < 2; k++) {
      const y0 = 44 - ((t * 0.75 + k * 18) % 36), p = [];
      for (let i = 0; i <= 6; i++) p.push([x0 + Math.sin(i * 1.3 + ph * 3) * 1.6, y0 + i * 2]);
      path(p, BLACK);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return dehydrator_trays_mono;
},
function(){
const shuttlecock_kick_mono = (() => {
  // 羽根蹴りのジェンズ（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const h = t < 4 ? 0 : Math.sin((t - 4) / 44 * Math.PI);
    const cy = 53 - h * 16, k = t < 8 ? Math.sin((t + 4) / 12 * Math.PI) : t > 42 ? (t - 42) / 12 : 0;
    F(C(9, 47 - k * 3, 17, 59 - k * 3, 4.6), 0.1);
    for (let i = 0; i < 4; i++) ln(7 + i * 2, 50 + i * 2.6 - k * 3, 13 + i * 2, 47 + i * 2.6 - k * 3, BLACK, 1);
    F(Po([[10, 56 - k * 3], [22, 55 - k * 3], [30, 59 - k * 4], [39, 60 - k * 5], [40, 64 - k * 5], [11, 65 - k * 2], [8, 61 - k * 2]]), 0.82);
    ln(11, 64 - k * 2, 38, 63 - k * 5, WHITE, 3);
    for (let x = 20; x < 29; x += 2.6) ln(x, 57 - k * 3.4, x + 2, 59.4 - k * 3.6, WHITE, 1);
    const fs = [0.08, 0.78, 0.3, 0.55, 0.95].map((c, i) => { const a = ph * 2 + i * TAU / 5; return [Math.cos(a), Math.sin(a), c]; });
    fs.sort((p, q) => p[1] - q[1]);
    for (const [c, s, tone] of fs) {
      const tx = 38 + c * 17, ty = cy - 26 + s * 3 + Math.abs(c) * 3;
      const mx = 38 + c * 10, my = cy - 17 + s * 2, a = Math.atan2(ty - cy + 6, tx - 38);
      F(E(mx, my, 12, 4.2, a), tone);
      const ink = tone > 0.5 ? WHITE : BLACK, ux = Math.cos(a), uy = Math.sin(a);
      ln(38, cy - 4, tx, ty, ink, 1);
      for (let j = -6; j <= 6; j += 3.6) {
        ln(mx + ux * j, my + uy * j, mx + ux * (j + 2.6) - uy * 2.8, my + uy * (j + 2.6) + ux * 2.8, ink, 1);
        ln(mx + ux * j, my + uy * j, mx + ux * (j + 2.6) + uy * 2.8, my + uy * (j + 2.6) - ux * 2.8, ink, 1);
      }
    }
    F(E(38, cy + 3.4, 11, 4.6), 0.75);
    F(E(38, cy, 11, 4.6), 0.25);
    arc(38, cy, 8, 3.2, 0, TAU, BLACK, 1);
    F(E(38, cy - 0.4, 3.6, 1.8), 2);
    F(R(35, cy - 6, 6, 5, 1), 0.05);
    for (const y of [4.6, 2.8]) ln(35, cy - y, 41, cy - y, BLACK, 1);
    if (t < 8) { spark(47, 59, 3 - (t >> 2)); ln(50, 54, 55, 51, BLACK); ln(49, 62, 56, 63, BLACK); }
    if (h > 0.6) { ln(24, cy + 6, 24, cy + 12, BLACK); ln(52, cy + 4, 52, cy + 11, BLACK); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return shuttlecock_kick_mono;
},
function(){
const chalk_holder_mono = (() => {
  // チョークの金属ホルダー（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const press = t >= 6 && t < 11 ? 1 : 0;
    const e = t < 8 ? 5 : t < 16 ? 5 + (t - 8) * 0.9 : t < 36 ? 12.2 : t < 46 ? 12.2 - (t - 36) * 0.72 : 5;
    const d = 0.7071, ax = 21, ay = 49;
    const scr = [[7, 64], [12, 60], [15, 65], [20, 61], [24, 65], [30, 62], [38, 64], [46, 62], [55, 64]];
    path(scr.slice(0, 3 + Math.min(6, Math.floor(t / 5))), WHITE, 3);
    F(C(ax, ay, ax - e * d, ay + e * d, 4.4), 0);
    ln(ax - 1, ay + 3, ax + 2 - e * d, ay + e * d + 1, BLACK, 1);
    F(C(ax, ay, 52, 18, 6.4), 0.28);
    F(C(ax - 1, ay + 1, ax + 3, ay - 3, 7), 0.45);
    ln(ax - 3, ay - 2, ax + 2, ay + 3, BLACK, 1);
    ln(ax, ay - 5, ax + 5, ay, BLACK, 1);
    for (let k = 0; k < 8; k++) {
      const c = 27.5 + k * 1.9, r = 49 + ax - c;
      ln(c - 4, r - 4, c + 3.4, r + 3.4, BLACK, 1);
    }
    ln(25, 41, 49, 17, WHITE, 3);
    ln(29, 45, 52, 22, BLACK, 1);
    F(C(51, 19, 55, 15, 5), 0.9);
    F(C(54, 16, 60 - press * 2.6, 10 + press * 2.6, 3.6), 0.35);
    F(C(41, 23, 54, 23, 2), 0.1);
    F(C(54, 23, 55, 33, 2, 1.6), 0.1);
    F(E(55, 33, 2.4), 0.55);
    for (let i = 0; i < 9; i++) {
      const u = (t / 12 + i / 9) % 1;
      dot(21 - e * d - u * 9 + i * 1.6, 49 + e * d + u * (i % 3) * 2 - 4, BLACK, u < 0.5 ? 2 : 1);
    }
    if (press) { ln(62, 16, 66, 18, BLACK); ln(54, 5, 52, 8, BLACK); ln(64, 6, 66, 5, BLACK); }
    if (t >= 18 && t < 30) spark(31, 29, t < 24 ? 2.6 : 1.6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return chalk_holder_mono;
},
function(){
const hanging_closet_mono = (() => {
  // 布張りワードローブ（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const o = t < 8 ? 0 : t < 20 ? (t - 8) / 12 : t < 36 ? 1 : t < 46 ? 1 - (t - 36) / 10 : 0;
    const zy = 34 + o * 23;
    F(R(16, 60, 4, 6), 0.9); F(R(52, 60, 4, 6), 0.9);
    F(R(12, 17, 48, 45, 3), 0.1);
    for (let x = 15; x < 59; x += 3.4) ln(x, 57.5, x - 1.6, 61, BLACK, 1);
    F(Po([[10, 18], [20, 7], [52, 7], [62, 18]]), 0.34);
    for (let x = 18; x < 58; x += 5) ln(x, 16, x + (x < 36 ? 3 : -3), 9, BLACK, 1);
    F(R(30, 9, 12, 4, 2), 0.85);
    const hole = Po([[19, 21], [53, 21], [53, zy - 4], [36, zy], [19, zy - 4]]);
    F(hole, 0.97);
    ln(19, 24, 53, 24, WHITE);
    const pat = [hatch(3, 1), null, (x, y) => ((x % 3 < 1.2 && y % 3 < 1.2) ? 1 : 0), hatch(3.4, 0, 0.45), hatch(3, -1)];
    [0.1, 0.02, 0.15, 0.08, 0.4].forEach((tone, i) => {
      const x = 23 + i * 6.6, s = Math.sin(ph * 3 + i * 1.3) * 1.6;
      path([[x - 2, 27.5], [x, 26], [x + 2, 27.5]], WHITE, 1);
      ln(x, 24, x, 26, WHITE, 1);
      F(cut(Po([[x - 2.6, 28], [x + 2.6, 28], [x + 4 + s, 33], [x + 2.6 + s, 34], [x + 4 + s, 50 - i % 2 * 5], [x - 4 + s, 50 - i % 2 * 5], [x - 2.6 + s, 34], [x - 4 + s, 33]]), hole), tone, { tex: pat[i] || undefined });
    });
    for (const x of [17, 55]) { F(C(x, 21, x, zy - 4, 2.6), 0.15); ln(x, 25, x, zy - 7, BLACK, 1); }
    for (let y = Math.ceil(zy) + 1; y < 60; y += 2) { dot(35, y, BLACK, 2); dot(36.2, y + 1, BLACK, 2); }
    ln(19, zy - 4, 36, zy, WHITE, 1); ln(36, zy, 53, zy - 4, WHITE, 1);
    F(R(34, zy - 1, 4, 5, 1), 0.3);
    ln(36, zy + 4, 36 + Math.sin(ph * 4), zy + 8, BLACK);
    for (const [x, y] of [[16, 56], [50, 56]]) { ln(x, y, x + 6, y, BLACK, 1); ln(x, y + 2, x + 6, y + 2, BLACK, 1); }
    if (t >= 22 && t < 34) spark(63, 27, t < 28 ? 2.6 : 1.6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return hanging_closet_mono;
},
function(){
const electrophorus_plate_mono = (() => {
  // 電気盆の静電気実験（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const l = t < 10 ? 0 : t < 20 ? (t - 10) / 10 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const cy = 47 - l * 17;
    F(Po([[6, 50], [36, 60], [36, 66], [6, 56]]), 0.7);
    F(Po([[36, 60], [66, 50], [66, 56], [36, 66]]), 0.95);
    F(Po([[6, 50], [36, 40], [66, 50], [36, 60]]), 0.45);
    ln(10, 50, 34, 42, WHITE, 1);
    for (let i = 0; i < 6; i++) ln(22 + i * 6, 55 - i * 0.6 + Math.abs(i - 2), 27 + i * 6, 53 - i * 0.6 + Math.abs(i - 2), WHITE, 1);
    F(E(36, cy + 4, 22, 7), 0.75);
    F(R(14, cy, 44, 4), 0.75, { w: 0 });
    for (let x = 18; x < 56; x += 4) ln(x, cy + 6, x, cy + 8, WHITE, 1);
    F(E(36, cy, 22, 7), 0.14);
    arc(36, cy, 17, 4.6, 0, TAU, BLACK, 1);
    arc(36, cy, 12, 3.2, 0, TAU, BLACK, 1);
    ln(17, cy - 1, 27, cy - 5, WHITE);
    F(E(36, cy - 1, 7, 2.6), 0.9);
    F(R(32.5, cy - 18, 7, 17, 2), 0.6);
    for (const y of [-13, -10, -7, -4]) ln(33, cy + y, 39, cy + y, BLACK, 1);
    ln(34, cy - 16, 34, cy - 3, WHITE, 1);
    F(E(36, cy - 19, 6, 4), 0.55);
    F(E(34, cy - 20.5, 1.8, 1, -0.4), -1, { w: 0 });
    if (l > 0.35) {
      [[16, 1], [56, -1], [29, 1], [44, -1]].forEach(([x, s], i) => {
        if ((t + i * 2) % 6 < 2 && i > 1) return;
        const y0 = cy + (i < 2 ? 4 : 7), y1 = i < 2 ? 49 : 50, j = (t + i) % 2 ? 3 : -3;
        const p = [[x, y0], [x + j, y0 + (y1 - y0) * 0.35], [x - j * 0.6, y0 + (y1 - y0) * 0.65], [x + s * 2, y1]];
        path(p, WHITE, 2);
        spark(x + s * 2, y1, t % 4 < 2 ? 2.4 : 1.4);
      });
    }
    ln(9, 30, 15, 30, BLACK); ln(12, 27, 12, 33, BLACK);
    ln(57, 30, 63, 30, BLACK);
    if (l > 0.8) { spark(9, 18, 1.8); spark(62, 14, 2.4); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return electrophorus_plate_mono;
},
function(){
const color_calibrator_mono = (() => {
  // 画面色調整センサー（mono）12fps・48コマ
  const MODE = "mono", S = 156, K = 156 / 72, LO = 10, HI = 145, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S);
  const m = new Float32Array(S * S).fill(-1);
  const tmp = new Uint32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = h => { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; };
  const ramp = s => s.split(" ").map(hex);
  const INK = hex("251728"), BLACK = hex("10101a"), WHITE = hex("fffffb");
  const RED = ramp("6e0f1e a3162a d02432 ee5040 ff9a7c"), ORG = ramp("8a3a14 bd5a18 ee8320 ffab3c ffd27a");
  const GLD = ramp("8a5412 cf8d1e ffc233 ffe066 fff6b8"), GRN = ramp("17492f 2a7a3c 46a844 86d054 cdf589");
  const TEA = ramp("12505a 1f8a8a 3cbcae 8ce6d0 dcf8ee"), BLU = ramp("1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const NAV = ramp("161a40 232c5e 35427e 4f60a4 7d8fca"), PUR = ramp("3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff");
  const PNK = ramp("a83262 da5a88 f583a8 ffb0c8 ffe0ea"), BRN = ramp("3c1c16 5e2e1e 8a4a28 b06c38 d49656");
  const WOD = ramp("6a3a22 9a5c32 c8874a e4ab68 f8d498"), SKN = ramp("a8603f d08460 eca880 f9c8a0 ffe4cc");
  const CRM = ramp("a8825f d4b08a ecd2aa fbe9c8 fff8e8"), WHT = ramp("8e98b8 b6c0da d8e0f0 f0f4fc ffffff");
  const SIL = ramp("474766 6b6f8e 969eb8 c4cade eef2fa"), DRK = ramp("17101c 251c2e 372c44 51455f 766a86");
  const WIN = ramp("3c0c20 62132e 8c1e3e b0304e da5874"), LIM = ramp("4a6a12 769a1c aacb30 d4ea54 f2fca0");
  const SKY = ramp("3d7fd6 6fbdf0 96d4fa bdeeff eefaff"), AMB = ramp("8a4a0a bd7210 e89c1c ffc23c ffe07a");
  const cut = (s, mk) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, flat: s.flat, f: (x, y) => mk.f(x, y) >= 0 ? s.f(x, y) : -1 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const shade = (c, k) => (0xff000000 | (((c >>> 16 & 255) * k + 14) << 16) | (((c >>> 8 & 255) * k * 0.85 + 6) << 8) | ((c & 255) * k + 12)) >>> 0;
  const mix = (a, b, q) => {
    const f = s => Math.round((a >>> s & 255) * (1 - q) + (b >>> s & 255) * q);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  };
  const fineCache = new WeakMap();
  function fine(r) {
    let f = fineCache.get(r);
    if (!f) {
      f = [];
      for (let i = 0; i < r.length - 1; i++) for (let k = 0; k < 3; k++) f.push(mix(r[i], r[i + 1], k / 3));
      f.push(r[r.length - 1]);
      fineCache.set(r, f);
    }
    return f;
  }

  // 図形：f(x,y) は内側なら明るさ 0..1、外側なら -1
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, f(x, y) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, w = (dy * c - dx * s) / ry, d = u * u + w * w;
      if (d > 1) return -1;
      return cl(0.22 - 0.38 * (u * c - w * s) - 0.48 * (u * s + w * c) + 0.36 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - R, y0: Math.min(ay, by) - R, x1: Math.max(ax, bx) + R, y1: Math.max(ay, by) + R, f(x, y) {
      const q = cl(((x - ax) * dx + (y - ay) * dy) / L, 0, 1);
      const ex = x - ax - q * dx, ey = y - ay - q * dy, r = r0 + (r1 - r0) * q, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return -1;
      return cl(0.46 - (0.34 * ex + 0.44 * ey) / r + 0.14 * Math.sqrt(1 - d), 0, 0.999);
    } };
  }
  function Po(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [a, b] of p) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return { x0, y0, x1, y1, flat: 1, f(x, y) {
      const lx = x + 0.0071, ly = y + 0.0113;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? 0.72 - 0.2 * (x - x0) / w - 0.26 * (y - y0) / h : -1;
    } };
  }
  function R(a, b, w, h, r = 0) {
    return { x0: a, y0: b, x1: a + w, y1: b + h, flat: 1, f(x, y) {
      if (x < a || y < b || x > a + w || y > b + h) return -1;
      if (r) {
        const dx = Math.max(a + r - x, 0, x - a - w + r), dy = Math.max(b + r - y, 0, y - b - h + r);
        if (dx * dx + dy * dy > r * r) return -1;
      }
      return 0.72 - 0.2 * (x - a) / w - 0.26 * (y - b) / h;
    } };
  }
  function U(...a) {
    return { x0: Math.min(...a.map(s => s.x0)), y0: Math.min(...a.map(s => s.y0)), x1: Math.max(...a.map(s => s.x1)), y1: Math.max(...a.map(s => s.y1)), f(x, y) {
      for (const s of a) {
        if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
        const v = s.f(x, y);
        if (v >= 0) return v;
      }
      return -1;
    } };
  }
  // 折れ線の太いストローク
  function St(p, r0, r1 = r0) {
    const a = [], n = p.length - 1;
    for (let i = 0; i < n; i++) a.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    return U(...a);
  }
  function bz(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, k = 1 - q;
      p.push([k * k * a[0] + 2 * k * q * b[0] + q * q * c[0], k * k * a[1] + 2 * k * q * b[1] + q * q * c[1]]);
    }
    return p;
  }

  const RIM = MODE === "mono" ? 2 : MODE === "8" ? 0 : 1;
  // 部品を塗る。o: w=仕切り線の太さ, ol=仕切り線色, clip=既存の絵の上だけ, tex=模様
  function F(s, mat, o = {}) {
    const ax = Math.max(LO, Math.floor(s.x0 * K)), bx = Math.min(HI, Math.ceil(s.x1 * K));
    const ay = Math.max(LO, Math.floor(s.y0 * K)), by = Math.min(HI, Math.ceil(s.y1 * K));
    if (ax > bx || ay > by) return;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) m[y * S + x] = s.f((x + 0.5) / K, (y + 0.5) / K);
    const w = o.clip ? 0 : o.w === undefined ? RIM : o.w;
    const oc = o.ol !== undefined ? o.ol : MODE === "mono" ? BLACK : MODE === "hi" && typeof mat === "object" ? shade(mat[1], 0.45) : INK;
    for (let y = ay - w; y <= by + w; y++) {
      for (let x = ax - w; x <= bx + w; x++) {
        const i = y * S + x;
        let v = m[i];
        if (!(v >= 0)) {
          if (w && g[i] && (m[i - 1] >= 0 || m[i + 1] >= 0 || m[i - S] >= 0 || m[i + S] >= 0 ||
            (w > 1 && (m[i - 2] >= 0 || m[i + 2] >= 0 || m[i - 2 * S] >= 0 || m[i + 2 * S] >= 0 ||
              m[i - S - 1] >= 0 || m[i - S + 1] >= 0 || m[i + S - 1] >= 0 || m[i + S + 1] >= 0)))) g[i] = oc;
          continue;
        }
        if (o.clip && !g[i]) continue;
        if (s.flat) {
          const b = MODE === "hi" || MODE === "mono" ? 2 : 1;
          if (!(m[i - b * S] >= 0) || !(m[i - b] >= 0)) v += 0.2;
          else if (!(m[i + b * S] >= 0) || !(m[i + b] >= 0)) v -= 0.2;
        }
        if (MODE === "mono") {
          let d = typeof mat === "function" ? mat((x + 0.5) / K, (y + 0.5) / K) : mat;
          d += (0.55 - v) * 0.7 + (o.tex ? o.tex((x + 0.5) / K, (y + 0.5) / K) : 0);
          g[i] = d <= 0.07 ? WHITE : d >= 0.95 || d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? BLACK : WHITE;
          continue;
        }
        if (typeof mat === "number") { g[i] = mat; continue; }
        if (typeof mat === "function") { g[i] = mat((x + 0.5) / K, (y + 0.5) / K, v); continue; }
        if (o.tex) v += o.tex((x + 0.5) / K, (y + 0.5) / K);
        if (MODE === "hi") {
          if (v < 0.34 && !(m[i + 2 * S + 2] >= 0)) v += 0.17;
          const f = fine(mat);
          g[i] = f[cl(Math.floor(v * f.length + (BM[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 1.4), 0, f.length - 1)];
        } else g[i] = mat[cl(Math.floor(v * mat.length), 0, mat.length - 1)];
      }
    }
    for (let y = ay; y <= by; y++) m.fill(-1, y * S + ax, y * S + bx + 1);
  }

  const hatch = (p, a = 1, q = 0.4) => (x, y) => ((x + y * a) % p + p) % p < p * q ? 1 : 0;
  const PEN = Math.max(1, Math.round(K * 0.8));
  function px(x, y, c, n) {
    for (let j = y; j < y + n; j++) for (let i = x; i < x + n; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) g[j * S + i] = c;
  }
  function dot(x, y, c, n = Math.max(1, Math.round(K))) { px(Math.floor(x * K), Math.floor(y * K), c, n); }
  function ln(x0, y0, x1, y1, c, n = PEN) {
    let a = Math.floor(x0 * K), b = Math.floor(y0 * K);
    const e = Math.floor(x1 * K), f = Math.floor(y1 * K);
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 600; guard++) {
      px(a, b, c, n);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, n) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, n); }
  function arc(cx, cy, rx, ry, a0, a1, c, n) {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, n);
  }
  function spark(x, y, r, c = GLD[3]) {
    if (MODE === "mono") c = WHITE;
    const a = Math.floor(x * K), b = Math.floor(y * K), n = Math.max(1, Math.round(r * K));
    const t = MODE === "hi" || MODE === "mono" ? 2 : 1;
    for (let k = -n; k <= n; k++) { px(a + k, b, c, t); px(a, b + k, c, t); }
    if (MODE !== "mono") px(a, b, WHITE, t);
  }

  // 動かない下地は一度だけ描いて再利用する（最初に呼ぶこと）
  const memos = new Map();
  function memo(key, fn) {
    const hit = memos.get(key);
    if (hit) g.set(hit);
    else { fn(); memos.set(key, g.slice()); }
  }

  // 動かない部品群：一度だけ描き、(dx,dy) ピクセルずらして重ねる
  function layer(key, fn, dx = 0, dy = 0) {
    let c = memos.get(key);
    if (!c) {
      const keep = g.slice();
      g.fill(0);
      fn();
      c = g.slice();
      g.set(keep);
      memos.set(key, c);
    }
    for (let y = LO; y <= HI; y++) {
      for (let x = LO; x <= HI; x++) {
        const i = y * S + x, j = i - dy * S - dx;
        if (c[j]) g[i] = c[j];
        else if (g[i]) {
          const n = c[j - 1] || c[j + 1] || c[j - S] || c[j + S];
          if (n) g[i] = MODE === "mono" ? BLACK : shade(n, 0.35);
        }
      }
    }
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c) {
          const n = g[i - 1] || g[i + 1] || g[i - S] || g[i + S];
          if (n) c = MODE === "mono" ? BLACK : MODE === "hi" ? shade(n, 0.3) : INK;
        }
        out[i] = c;
      }
    }
    if (MODE === "mono") {
      tmp.set(out);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) out[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, ph) {
    const k = Math.floor(t / 16), tone = [0.55, 0.3, 0.8][k], pulse = Math.sin((t % 16) / 16 * Math.PI);
    F(St([...bz([40, 20], [50, 1], [59, 10], 8), ...bz([59, 10], [67, 17], [61, 30], 6)], 2.4), 0.9);
    path([...bz([41, 19], [50, 2], [58, 10], 8), ...bz([58, 10], [65, 18], [60, 29], 6)], WHITE, 1);
    F(R(57, 29, 9, 13, 2), 0.8);
    for (const y of [31, 33, 35]) ln(58, y, 65, y, WHITE, 1);
    F(R(58.5, 41, 6, 7), 0.15);
    dot(60, 43, BLACK); dot(62, 43, BLACK);
    F(E(31, 41, 26, 25), 1.05);
    F(E(30, 39, 23, 22), 0.82);
    arc(30, 39, 20, 19, 3.4, 4.6, WHITE, 3);
    arc(30, 39, 20, 19, 0.3, 1.2, WHITE, 1);
    for (let i = 0; i < 28; i++) { const a = i * TAU / 28; ln(30 + Math.cos(a) * 17.6, 39 + Math.sin(a) * 17, 30 + Math.cos(a) * 19, 39 + Math.sin(a) * 18.4, BLACK, 1); }
    F(E(30, 39, 16.5, 16), 0.12);
    F(E(30, 39, 13, 12.6), 2);
    F(E(30, 39, 11, 10.6), tone);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + ph; ln(30 + Math.cos(a) * 7, 39 + Math.sin(a) * 7, 30 + Math.cos(a) * 10, 39 + Math.sin(a) * 9.6, BLACK, 1); }
    F(E(30, 39, 6 + pulse * 2, 6 + pulse * 2), tone * 0.5, { w: 1 });
    F(E(30, 39, 2.6 + pulse * 1.6), -1, { w: 1 });
    F(E(25, 34, 2.8, 1.8, -0.7), -1, { w: 0 });
    dot(34, 44, WHITE);
    [0, 1, 2].forEach(i => { F(E(22 + i * 8, 58.5, 2.4), i === k ? -1 : 0.9); if (i === k) F(E(22 + i * 8, 58.5, 0.8), 2, { w: 0 }); });
    if (pulse > 0.6) { spark(10, 14, 2.6); spark(18, 8, 1.6); spark(57, 59, 2); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return color_calibrator_mono;
}
]);
