window.pixelBatch("6051-mono",[
function(){
const petal_vortex_mono = (() => {
  // 舞い上がる桜吹雪の渦（mono）12fps・48コマ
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
    for (let k = 0; k < 3; k++) {
      const p = [];
      for (let i = 0; i <= 30; i++) {
        const u = i / 30, a = u * TAU * 1.8 + k * TAU / 3 - ph * 2;
        p.push([36 + Math.cos(a) * (4 + u * 23), 62 - u * 50 + Math.sin(a) * (2 + u * 5)]);
      }
      path(p, BLACK, 1);
    }
    const L = [];
    for (let i = 0; i < 22; i++) {
      const u = (i / 22 + t / 48) % 1, a = i * 2.4 + u * TAU * 1.5, r = 5 + u * 22;
      L.push([36 + Math.cos(a) * r, 60 - u * 47 + Math.sin(a) * r * 0.22, Math.sin(a), 2.2 + u * 2.1, a * 1.7 + i, i]);
    }
    L.sort((p, q) => p[2] - q[2]);
    for (const [x, y, d, s0, a, i] of L) {
      const s = s0 * (0.88 + 0.16 * d), c = Math.cos(a), n = Math.sin(a), at = (u, v) => [x + (c * u - n * v) * s, y + (n * u + c * v) * s];
      F(Po([at(-1.7, 0), at(-0.5, -1.15), at(0.9, -1.25), at(1.55, -0.6), at(0.7, 0), at(1.55, 0.6), at(0.9, 1.25), at(-0.5, 1.15)]), d < -0.3 ? 0.42 : i % 4 === 0 ? 0.2 : 0.02);
      ln(...at(-1.5, 0), ...at(0.1, 0), BLACK, 1);
      ln(...at(-0.6, 0), ...at(0.2, -0.55), BLACK, 1);
    }
    for (let i = 0; i < 8; i++) {
      const u = (i / 8 + t / 24) % 1;
      spark(36 + Math.cos(i * 2.6 + u * 5) * (6 + u * 21), 58 - u * 46, (t + i * 5) % 12 < 6 ? 1.6 : 0.8);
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
return petal_vortex_mono;
},
function(){
const hydrofoil_ferry_mono = (() => {
  // 水面を飛ぶ高速水中翼船（mono）12fps・48コマ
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
    const b = Math.sin(ph * 2) * 1.3;
    for (const x of [20, 49]) {
      F(C(x, 40 + b, x - 1, 57 + b, 1.7), 0.45);
      F(E(x - 1, 58 + b, 6.5, 1.9), 0.25);
    }
    const top = [];
    for (let x = 6; x <= 66; x += 3) top.push([x, 55 + Math.sin(x * 0.4 + ph * 3) * 1.3]);
    F(Po([...top, [63, 62], [52, 66], [18, 66], [9, 62]]), 0.6);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
      const x = 56 - ((i * 14 + j * 6 + t * 1.6) % 46);
      path([[x, 58.5 + j * 2.6], [x + 2.5, 58 + j * 2.6], [x + 5, 58.5 + j * 2.6]], WHITE, 1);
    }
    F(Po([[8, 30 + b], [50, 30 + b], [66, 33 + b], [61, 39 + b], [52, 44 + b], [14, 44 + b], [9, 39 + b]]), 0.0);
    F(Po([[9, 36.5 + b], [63, 35.5 + b], [57.5, 41 + b], [12, 41 + b]]), 0.85, { w: 0 });
    ln(11, 33 + b, 60, 32.5 + b, BLACK, 1);
    for (let x = 17; x < 50; x += 6) F(E(x, 33.5 + b + 0.4, 1.1), 0.9, { w: 1 });
    F(Po([[16, 30 + b], [20, 18 + b], [42, 18 + b], [54, 30 + b]]), 0.08);
    for (const x of [22, 29.5, 37]) {
      F(Po([[x, 21 + b], [x + 5.5, 21 + b], [x + 6.5, 27 + b], [x, 27 + b]]), 0.8);
      ln(x + 1.5, 25 + b, x + 4, 22 + b, WHITE, 1);
    }
    F(Po([[45, 22.5 + b], [51, 28 + b], [45, 28 + b]]), 0.8);
    F(Po([[22, 18 + b], [24, 11 + b], [32, 11 + b], [35, 18 + b]]), 0.55, { tex: hatch(2.2, 1) });
    ln(40, 17 + b, 40, 8 + b, BLACK);
    F(E(40, 8 + b, 2), 0.3);
    for (let x = 12; x <= 46; x += 4) ln(x, 29 + b, x, 27 + b, BLACK, 1);
    for (let i = 0; i < 12; i++) {
      const u = (i / 12 + t / 16) % 1;
      F(E(19 - u * 12, 55 - Math.sin(u * Math.PI) * (5 + (i % 3) * 4), 2.4 * (1 - u) + 0.8), 0);
    }
    F(E(49, 56, 4.5 + Math.sin(ph * 4), 2), 0);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return hydrofoil_ferry_mono;
},
function(){
const potion_belt_slots_mono = (() => {
  // 三連の薬瓶スロット（mono）12fps・48コマ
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
    F(R(5, 19, 62, 40, 6), 0.55, { tex: (x, y) => ((x * 3 + y * 7) % 11 < 1.2 ? 0.5 : 0) });
    for (let x = 10; x < 62; x += 4.5) { ln(x, 22, x + 2, 22, WHITE, 1); ln(x, 55.5, x + 2, 55.5, WHITE, 1); }
    const hop = t < 16 ? Math.sin(t / 16 * Math.PI) * 10 : 0;
    const lv = t < 4 ? 0.85 : t < 16 ? 0.85 - (t - 4) * 0.055 : t < 34 ? 0.19 + (t - 16) * 0.037 : 0.85;
    for (let i = 0; i < 3; i++) F(R(8 + i * 19.5, 25, 17, 28, 4), 0.95);
    [0.62, 0.9, 0.35].forEach((tone, i) => {
      const x = 16.5 + i * 19.5, y = 43 - (i ? Math.max(0, Math.sin(ph * 2 + i * 2)) * 1.2 : hop), v = i ? 0.75 : lv;
      F(R(x - 2.5, y - 13, 5, 7), 0.05);
      F(R(x - 3, y - 16, 6, 4, 1), 0.5, { tex: hatch(1.6, 0) });
      F(E(x, y, 7, 8), 0);
      const liquid = cut(E(x, y, 5.6, 6.6), R(x - 8, y + 6.6 - 13.2 * v, 16, 14));
      F(liquid, tone, { w: 1, tex: i === 2 ? (a, c) => ((a % 3) < 1 && (c % 3) < 1 ? 1 : 0) : undefined });
      ln(x - 4.5, y - 3, x - 4.5, y + 2, WHITE);
      F(E(x + 2, y + 3 - (t + i * 7) % 8, 0.9), -1, { w: 1 });
    });
    for (const [x, y] of [[8, 22], [64, 22], [8, 55], [64, 55]]) { F(E(x, y, 2.5), 0.1); ln(x - 1, y + 1, x + 1, y - 1, BLACK, 1); }
    if (t >= 26 && t < 40) {
      const r = t < 33 ? 3 : 2;
      spark(8, 30, r); spark(26, 34, r - 1); spark(23, 49, r - 1);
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
return potion_belt_slots_mono;
},
function(){
const floating_tea_house_mono = (() => {
  // 池に浮かぶ水上の茶亭（mono）12fps・48コマ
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
    F(E(36, 57, 31, 9), 0.55);
    for (let i = 0; i < 4; i++) arc(36, 58, 14 + i * 5.4, 2.6 + i * 1.6, 0.2 + i * 0.3 + Math.sin(ph + i) * 0.3, 1.6 + i * 0.3, WHITE, 1);
    for (let i = 0; i < 6; i++) {
      const y = 57 + i * 1.5, w = 3 - i * 0.35, dx = Math.sin(ph * 3 + i * 1.3) * 1.8;
      ln(11 + dx - w, y, 11 + dx + w, y, WHITE, 1);
      ln(61 - dx - w, y, 61 - dx + w, y, WHITE, 1);
    }
    for (const x of [18, 30, 42, 54]) F(C(x, 50, x, 57, 1.5), 0.8);
    F(R(13, 49, 46, 5, 1), 0.4, { tex: hatch(3, 0, 0.3) });
    F(R(21, 30, 30, 19), t % 24 < 12 ? 0.12 : -1);
    for (let x = 26; x < 50; x += 5) ln(x, 31, x, 48, BLACK, 1);
    for (const y of [34, 38.5, 43]) ln(22, y, 50, y, BLACK, 1);
    for (const x of [18, 34.5, 51]) { F(R(x, 29, 3, 21), 0.75); ln(x + 0.8, 31, x + 0.8, 47, WHITE, 1); }
    F(R(14, 43, 44, 2), 0.2);
    for (let x = 16; x < 58; x += 3) ln(x, 45, x, 49, BLACK, 1);
    F(Po([[5, 23], [13, 26], [22, 21], [28, 15], [44, 15], [50, 21], [59, 26], [67, 23], [64, 32], [50, 30], [36, 29], [22, 30], [8, 32]]), 0.78);
    for (let x = 16; x <= 56; x += 3.6) ln(36 + (x - 36) * 0.5, 17, x, 28, WHITE, 1);
    path([[9, 30.5], [22, 28], [36, 27], [50, 28], [63, 30.5]], BLACK, 1);
    F(R(27, 13, 18, 4, 1), 0.35, { tex: hatch(2, 0) });
    F(R(34.5, 9, 3, 4), 0.3);
    F(E(36, 8, 3), 0.15);
    for (const x of [11, 61]) {
      const s = Math.sin(ph * 2 + x) * 1.2;
      ln(x, 31, x + s, 35, BLACK, 1);
      F(E(x + s, 40, 4, 5.2), t % 16 < 8 ? 0.1 : 0.3);
      for (const d of [-2, 0, 2]) arc(x + s, 40, Math.abs(d) + 0.6, 5, -1.5, 1.5, BLACK, 1);
      F(R(x + s - 2, 34, 4, 2), 0.9);
      F(R(x + s - 2, 44, 4, 2), 0.9);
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
return floating_tea_house_mono;
},
function(){
const lantern_flail_mono = (() => {
  // 灯火仕込みの鎖鉄球（mono）12fps・48コマ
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
    const bx = 41 + Math.sin(ph) * 3, by = 45 + Math.cos(ph * 2) * 0.8;
    F(C(9, 19, 20, 10, 3.4), 0.6);
    for (let i = 0; i < 5; i++) ln(9.5 + i * 2.2, 15.8 - i * 1.8, 13 + i * 2.2, 20 - i * 1.8, BLACK, 1);
    F(E(8, 20, 3.8), 0.2);
    F(E(21, 9.5, 3.6), 0.2);
    bz([23, 9], [bx + 3, 5], [bx, by - 19], 5).forEach(([x, y], i) => {
      F(E(x, y, 3.6, i % 2 ? 1.8 : 2.9, i < 3 ? 0.15 : 1.1), 0.3);
      if (!(i % 2)) F(E(x, y, 1.4, 1), 0.95, { w: 0 });
    });
    F(E(bx, by - 17.5, 4, 3), 0.4);
    for (const a of [0.2, 1.2, 1.94, 2.94, 3.9, 5.5]) {
      const c = Math.cos(a), s = Math.sin(a);
      F(Po([[bx + c * 22.5, by + s * 22.5], [bx + c * 15 - s * 3.5, by + s * 15 + c * 3.5], [bx + c * 15 + s * 3.5, by + s * 15 - c * 3.5]]), 0.3);
    }
    F(E(bx, by, 17.5), 0.8);
    const flare = t % 24 < 6 ? 2 : 0, f = Math.sin(ph * 6) * 2;
    F(E(bx, by, 14.5), 1.1);
    F(U(Po([[bx - 9, by + 1], [bx + f, by - 15 - flare], [bx + 9, by + 1]]), E(bx, by + 2, 9.5, 8)), 0.45);
    F(U(Po([[bx - 6, by + 2], [bx - f * 0.6, by - 9 - flare], [bx + 6, by + 2]]), E(bx, by + 3, 6.5, 5.5)), 0.12);
    F(E(bx, by + 3, 3.2 + flare * 0.4, 4), -1, { w: 1 });
    for (const o of [-9, 9]) F(St(bz([bx + o * 0.4, by - 16], [bx + o * 2, by], [bx + o * 0.4, by + 16], 8), 1.1), 0.25);
    F(cut(R(bx - 18, by + 8, 36, 4), E(bx, by, 17.5)), 0.25);
    for (const o of [-12, -6, 0, 6, 12]) dot(bx + o - 0.5, by + 9.5, BLACK, 2);
    arc(bx, by, 15.6, 15.6, 3.6, 4.4, WHITE, 1);
    if (t % 24 < 8) {
      const d = 19 + (t % 24);
      for (const a of [-0.5, 0.6, 2.4, 3.7, 4.7]) spark(bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.9, t % 24 < 4 ? 1.8 : 1);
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
return lantern_flail_mono;
},
function(){
const rainbow_eucalyptus_sprout_mono = (() => {
  // 芽吹く若葉の切り株（mono）12fps・48コマ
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
    F(Po([[11, 39], [49, 39], [50, 55], [57, 65], [45, 62], [38, 66], [30, 62], [20, 66], [6, 64], [11, 55]]), 0.55);
    for (let x = 14; x < 50; x += 4.2) {
      path([[x, 44 + x % 3], [x - 1, 52], [x + 0.6, 56], [x - 0.6, 62]], BLACK, 1);
      path([[x + 1.6, 46], [x + 1, 54 + x % 5]], WHITE, 1);
    }
    F(E(30, 39, 19, 8), 0.1);
    for (const [rx, ry] of [[15, 6], [11, 4.4], [7, 2.8], [3, 1.2]]) arc(30, 39, rx, ry, 0, TAU, BLACK, 1);
    ln(30, 39, 44, 42, BLACK, 1);
    for (const [x, y, rx, ry] of [[13, 41, 6, 4], [18, 45, 4, 3], [44, 45, 7, 4], [14, 60, 7, 3], [47, 60, 6, 3], [39, 33, 5, 2.4]]) {
      F(E(x, y, rx, ry), 0.72, { tex: (a, b) => ((a * 5 + b * 3) % 7 < 1.6 ? -0.8 : 0) });
    }
    const sw = Math.sin(ph * 2) * 2.2;
    F(St(bz([47, 52], [63, 45], [53 + sw * 0.5, 22]), 2.6, 1.4), 0.3);
    F(C(55, 37, 61 + sw * 0.4, 33, 1.2), 0.3);
    F(E(61 + sw * 0.5, 31, 5, 3, -0.6 + sw * 0.06), 0.35);
    F(E(44 + sw, 17 + sw * 0.4, 10, 5.4, 0.42 + sw * 0.07), 0.08);
    F(E(58 + sw, 15 - sw * 0.4, 8, 4.6, -0.75 + sw * 0.07), 0.25);
    ln(36 + sw, 13.5, 52 + sw, 20.5, BLACK, 1);
    ln(53 + sw, 20, 62 + sw, 11, BLACK, 1);
    for (const u of [0.3, 0.5, 0.7]) {
      const x = 36 + sw + u * 16, y = 13.5 + u * 7;
      ln(x, y, x + 3.4, y - 2.4, BLACK, 1); ln(x, y, x + 0.4, y + 3.4, BLACK, 1);
    }
    for (let i = 0; i < 3; i++) if ((t + i * 16) % 48 < 14) spark([16, 35, 62][i], [27, 20, 45][i], 1.6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return rainbow_eucalyptus_sprout_mono;
},
function(){
const brass_calipers_mono = (() => {
  // 真鍮の丸脚キャリパー（mono）12fps・48コマ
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
    const open = (1 - Math.cos(ph)) / 2 * 6;
    F(E(36, 52, 9.5), 0.65);
    F(E(32.5, 48.5, 2, 1.6, -0.7), -1, { w: 0 });
    arc(36, 52, 6, 4, ph, ph + 2.2, WHITE, 1);
    arc(36, 52, 7.4, 7.4, 0.3, 1.5, WHITE, 1);
    F(R(23, 26, 26, 2.4), 0.45);
    for (let x = 25; x < 48; x += 2) ln(x, 26.4, x, 27.4, BLACK, 1);
    F(E(36, 27.2, 2.8), 0.15);
    for (const d of [-1, 1]) {
      const tx = 36 + d * (10.5 + open);
      F(St(bz([36 + d * 3, 17], [36 + d * (31 + open), 27], [tx, 51], 10), 3.4, 1.9), 0.25);
      F(C(tx, 51, tx - d * 2.6, 54, 1.9, 1.2), 0.25);
      path(bz([36 + d * 5, 19], [36 + d * (27 + open), 28], [tx + d * 0.6, 49], 9), BLACK, 1);
      path(bz([36 + d * 5, 17], [36 + d * (29.5 + open), 26], [tx + d * 2.4, 46], 9), WHITE, 1);
    }
    F(R(33, 5, 6, 6, 1), 0.3);
    for (const x of [34.4, 36, 37.6]) ln(x, 5.5, x, 10, BLACK, 1);
    F(E(36, 16, 7.5), 0.3);
    F(E(36, 16, 4.6), 0.05);
    F(E(36, 16, 2), 0.8);
    ln(34.5 + Math.cos(ph), 16, 37.5 - Math.cos(ph), 16 + Math.sin(ph), WHITE, 1);
    ln(31 - open * 0.4, 64, 41 + open * 0.4, 64, BLACK);
    for (const x of [31, 36, 41]) ln(x, 62.5, x, 65.5, BLACK, 1);
    if (t < 10) spark(54, 23, t < 5 ? 2.6 : 1.4);
    if (t >= 24 && t < 34) spark(18, 35, t < 29 ? 2.6 : 1.4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return brass_calipers_mono;
},
function(){
const teacup_sprite_mono = (() => {
  // 湯気まとう茶碗の妖精（mono）12fps・48コマ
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
    const s = (1 - Math.cos(ph)) / 2, hx = 34 + Math.sin(ph * 2) * 2, hy = 31 - s * 11;
    F(E(34, 59, 27, 6.5), 0.05);
    arc(34, 59, 22, 4.4, 0, Math.PI, BLACK, 1);
    arc(34, 59, 18, 3.4, 0.1, Math.PI - 0.1, BLACK, 1);
    F(cut(E(55, 46, 9, 8), { f: (x, y) => ((x - 55) / 5) ** 2 + ((y - 46) / 4.4) ** 2 > 1 ? 1 : -1 }), 0.1);
    F(Po([[14, 40], [54, 40], [52, 50], [45, 59], [23, 59], [16, 50]]), 0.08);
    F(E(34, 40, 20, 6), 0);
    F(E(34, 40, 17, 4.4), 0.62);
    F(St([[34, 40], [34 - Math.sin(ph) * 2, 35 - s * 4], [hx, hy + 5]], 8, 6), 0.34);
    F(E(hx, hy, 11.5, 10.5), 0.28);
    F(St(bz([hx, hy - 8], [hx - 1, hy - 15], [hx + 6 + Math.sin(ph * 3), hy - 14]), 3, 0.8), 0.28);
    F(E(hx - 5.5, hy - 5, 2.6, 1.6, -0.7), -1, { w: 0 });
    if (s < 0.35) for (const d of [-5, 5]) path([[hx + d - 2, hy + 1], [hx + d, hy - 1], [hx + d + 2, hy + 1]], BLACK);
    else for (const d of [-5, 5]) { F(E(hx + d, hy, 2, 2.6), 2, { w: 0 }); dot(hx + d - 1, hy - 1.6, WHITE, 2); }
    path([[hx - 2, hy + 4], [hx, hy + 6], [hx + 2, hy + 4]], BLACK);
    for (const d of [-9, 8]) for (let i = 0; i < 3; i++) ln(hx + d + i * 1.2 - 1, hy + 4, hx + d + i * 1.2 - 1.6, hy + 5, BLACK, 1);
    F(cut(E(34, 40, 20, 6), { f: (x, y) => y > 40 && ((x - 34) / 17) ** 2 + ((y - 40) / 4.4) ** 2 > 1 ? 1 : -1 }), -1, { w: 1 });
    F(E(21, 43, 4, 3), 0.25);
    F(E(47, 43, 4, 3), 0.25);
    ln(16, 49, 52, 49, BLACK, 1);
    ln(18, 53, 50, 53, BLACK, 1);
    for (let x = 22; x <= 46; x += 8) {
      F(E(x, 51, 1.2), 2, { w: 0 });
      for (let a = 0; a < 5; a++) dot(x + Math.cos(a * 1.26) * 2.4, 51 + Math.sin(a * 1.26) * 1.6, BLACK, 1);
    }
    for (let i = 0; i < 2; i++) {
      const u = (t / 24 + i / 2) % 1;
      path([[12 + i * 44, 34 - u * 18], [14 + i * 44 + Math.sin(u * 6) * 2, 30 - u * 18], [12 + i * 44, 26 - u * 18]], WHITE, 2);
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
return teacup_sprite_mono;
},
function(){
const potter_artisan_mono = (() => {
  // ろくろを回す陶芸家（mono）12fps・48コマ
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
    F(C(22, 50, 13, 61, 6, 5), 0.8);
    F(C(50, 50, 59, 61, 6, 5), 0.8);
    F(E(11, 62, 4.5, 3), 0.15);
    F(E(61, 62, 4.5, 3), 0.15);
    F(Po([[21, 46], [23, 28], [30, 23], [42, 23], [49, 28], [51, 46]]), 0.72, { tex: (x, y) => ((x % 3.2) < 0.6 && (y % 3.2) < 1.6 ? -1 : 0) });
    ln(31, 24, 36, 33, WHITE, 3); ln(41, 24, 36, 33, WHITE, 3);
    ln(31.5, 24, 36, 32, BLACK, 1);
    F(R(32.5, 20, 7, 5), 0.25);
    F(E(36, 15, 9, 9), 0.05);
    F(U(cut(E(36, 13, 10.5, 9), R(24, 2, 24, 9)), E(27.5, 14, 2.4, 4), E(44.5, 14, 2.4, 4)), 0.95);
    for (let i = 0; i < 4; i++) arc(36, 12, 4 + i * 2, 4 + i * 1.6, 3.6, 4.4, WHITE, 1);
    F(R(26.5, 9, 19, 3.6, 1), 0);
    for (let x = 29; x < 45; x += 3) ln(x, 9.6, x - 1, 12, BLACK, 1);
    F(E(46, 11, 2.6, 2), 0);
    path([[31, 16], [33, 15], [35, 16]], BLACK); path([[38, 16], [40, 15], [42, 16]], BLACK);
    path([[34, 20], [36, 21], [39, 20]], BLACK, 1);
    ln(36.5, 16, 36, 18.5, BLACK, 1);
    F(R(19, 59, 34, 7, 2), 0.6, { tex: hatch(2.6, 0, 0.3) });
    F(E(36, 57, 21, 5.5), 0.3);
    arc(36, 57, 17, 4, 0, TAU, BLACK, 1);
    for (let i = 0; i < 6; i++) {
      const a = ph * 4 + i * TAU / 6;
      ln(36 + Math.cos(a) * 17, 57 + Math.sin(a) * 4, 36 + Math.cos(a) * 20, 57 + Math.sin(a) * 4.9, BLACK);
    }
    const q = Math.sin(ph), n = 6 - q * 1.6, b = 12 + q * 1.8, top = 35 - q * 3;
    F(Po([[36 - n - 2, top], [36 + n + 2, top], [36 + n, top + 4], [36 + b, 46], [36 + b - 1, 51], [36 + b - 4, 56], [36 - b + 4, 56], [36 - b + 1, 51], [36 - b, 46], [36 - n, top + 4]]), 0.45);
    F(E(36, top, n + 2, 2), 0.2);
    F(E(36, top, n, 1.2), 0.95, { w: 0 });
    for (const y of [43, 47.5, 52]) arc(36, y - 2, b - 2.6, 2.6, 0.4, 2.74, BLACK, 1);
    const gx = 36 - b + 3 + (t % 12) / 12 * (b * 2 - 6);
    ln(gx, top + 6, gx, 53, WHITE);
    for (const d of [-1, 1]) {
      F(C(36 + d * 12, 28, 36 + d * 20, 39, 4.6, 4), 0.72);
      ln(36 + d * 18, 35, 36 + d * 22, 38, WHITE, 1);
      F(C(36 + d * 20, 39, 36 + d * (b + 2), 44, 3, 2.6), 0.08);
      F(E(36 + d * (b + 0.5), 44.5, 3.4, 4), 0.05);
      for (const y of [43, 45]) ln(36 + d * (b - 2), y, 36 + d * (b + 1), y, BLACK, 1);
    }
    for (let i = 0; i < 5; i++) {
      const u = (t / 16 + i / 5) % 1, d = i % 2 ? 1 : -1;
      F(E(36 + d * (b + 3 + u * 9), 50 - Math.sin(u * Math.PI) * (8 + i) + u * 4, 1.2 + (i < 2) * 0.6), 0.55);
    }
    if (t % 24 < 10) spark(53, 20, t % 24 < 5 ? 2.6 : 1.4);
    if ((t + 12) % 24 < 10) spark(16, 30, 1.6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return potter_artisan_mono;
},
function(){
const cloud_sync_loop_mono = (() => {
  // クラウド同期の回転雲（mono）12fps・48コマ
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
    const b = Math.sin(ph) * 1.3;
    const lobes = [E(19, 41 + b, 13, 12), E(32, 29 + b, 16, 15), E(48, 32 + b, 13, 12.5), E(55, 43 + b, 11.5, 11), E(38, 43 + b, 20, 13)];
    F(U(R(17, 38 + b, 40, 17, 8), ...lobes), 0.14);
    F(E(32, 29 + b, 14, 13), -0.02, { w: 0 });
    F(E(47, 33 + b, 11, 10.5), 0, { w: 0 });
    F(E(19, 41 + b, 11, 10), 0.02, { w: 0 });
    F(E(36, 41 + b, 21, 12), -1, { w: 0 });
    F(E(55, 43 + b, 8.6, 8), 0.04, { w: 0 });
    arc(19, 41 + b, 10, 9, 2, 3.4, BLACK, 1);
    arc(32, 29 + b, 12.5, 11.5, 3.5, 4.5, BLACK, 1);
    arc(48, 32 + b, 9, 9, 4.8, 5.8, BLACK, 1);
    for (let x = 18; x < 56; x += 3) ln(x, 52 + b, x - 2, 54 + b, BLACK, 1);
    const cx = 36, cy = 39 + b, a0 = ph * 2;
    for (let k = 0; k < 2; k++) {
      const s = a0 + k * Math.PI, p = [];
      for (let i = 0; i <= 8; i++) { const a = s + i / 8 * 2.1; p.push([cx + Math.cos(a) * 11, cy + Math.sin(a) * 11]); }
      F(St(p, 2.7), k ? 0.9 : 0.6);
      path(p.slice(1, 7).map(([x, y]) => [x + (x - cx) * 0.08, y + (y - cy) * 0.08]), WHITE, 1);
      const e = s + 2.1, ex = cx + Math.cos(e) * 11, ey = cy + Math.sin(e) * 11, tx = -Math.sin(e), ty = Math.cos(e);
      F(Po([[ex + tx * 7, ey + ty * 7], [ex + Math.cos(e) * 5.6, ey + Math.sin(e) * 5.6], [ex - Math.cos(e) * 5.6, ey - Math.sin(e) * 5.6]]), k ? 0.9 : 0.6);
    }
    for (let i = 0; i < 3; i++) F(E(28 + i * 8, 62, 2.4), Math.floor(t / 6) % 3 === i ? 0.95 : 0.1);
    if (t >= 34) { const r = t < 41 ? 3.4 : 2; spark(58, 18, r); spark(10, 23, r - 1); spark(61, 61, r - 1.4); }
    else if (t < 6) spark(58, 18, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return cloud_sync_loop_mono;
}
]);
