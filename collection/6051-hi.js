window.pixelBatch("6051-hi",[
function(){
const petal_vortex_hi = (() => {
  // 舞い上がる桜吹雪の渦（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
      path(p, [PNK[4], SKY[3], GLD[4]][k], 1);
    }
    const L = [];
    for (let i = 0; i < 28; i++) {
      const u = (i / 28 + t / 48) % 1, a = i * 2.4 + u * TAU * 1.5, r = 4 + u * 23;
      L.push([36 + Math.cos(a) * r, 61 - u * 49 + Math.sin(a) * r * 0.23, Math.sin(a), 1.6 + u * 2.3 + (i % 3) * 0.25, a * 1.7 + i, i]);
    }
    L.sort((p, q) => p[2] - q[2]);
    for (const [x, y, d, s0, a, i] of L) {
      const s = s0 * (0.86 + 0.18 * d), c = Math.cos(a), n = Math.sin(a), at = (u, v) => [x + (c * u - n * v) * s, y + (n * u + c * v) * s];
      const ramp0 = d < -0.3 ? PNK.slice(0, 4) : i % 4 === 0 ? PNK.slice(2) : PNK.slice(1);
      F(Po([at(-1.75, 0), at(-1, -0.8), at(0, -1.25), at(1, -1.15), at(1.6, -0.55), at(0.8, 0), at(1.6, 0.55), at(1, 1.15), at(0, 1.25), at(-1, 0.8)]), ramp0);
      ln(...at(-1.5, 0), ...at(0.2, 0), PNK[4], 1);
      ln(...at(-0.9, 0), ...at(0.3, -0.6), PNK[3], 1);
      ln(...at(-0.9, 0), ...at(0.3, 0.6), PNK[3], 1);
      dot(...at(-1.45, 0), PNK[0], 2);
    }
    for (let i = 0; i < 16; i++) {
      const u = (i / 16 + t / 24) % 1;
      dot(36 + Math.cos(i * 2.1 + u * 6) * (4 + u * 25), 62 - u * 52, i % 2 ? GLD[3] : WHT[4], 2);
    }
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + t / 48) % 1;
      spark(36 + Math.cos(i * 2.6 + u * 5) * (7 + u * 21), 58 - u * 47, (t + i * 7) % 16 < 8 ? 2 : 1, GLD[3]);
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
return petal_vortex_hi;
},
function(){
const hydrofoil_ferry_hi = (() => {
  // 水面を飛ぶ高速水中翼船（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
      F(C(x, 40 + b, x - 1.4, 57 + b, 1.8, 1.3), SIL);
      F(E(x - 1.4, 58 + b, 7, 1.7), SIL);
      F(E(x - 1.4, 40 + b + 4, 2.4, 1.2), SIL);
    }
    const top = [];
    for (let x = 6; x <= 66; x += 2) top.push([x, 55 + Math.sin(x * 0.4 + ph * 3) * 1.3 + Math.sin(x * 1.1 - ph * 2) * 0.4]);
    F(Po([...top, [64, 61], [54, 66], [17, 66], [8, 62]]), BLU);
    path(top, SKY[3], 2);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
      const x = 57 - ((i * 11 + j * 5 + t * 1.6) % 48);
      path([[x, 58 + j * 2.5], [x + 2, 57.6 + j * 2.5], [x + 4.5, 58 + j * 2.5]], j ? SKY[0] : SKY[2], 1);
    }
    F(Po([[7, 29.5 + b], [50, 29.5 + b], [60, 31 + b], [66.5, 33 + b], [62, 38.5 + b], [53, 44 + b], [14, 44 + b], [9, 39 + b]]), WHT);
    F(Po([[8.8, 36 + b], [63.5, 35 + b], [59, 39.6 + b], [10.5, 39.6 + b]]), BLU, { w: 0 });
    F(Po([[10.8, 40.6 + b], [57, 40.6 + b], [53, 43.6 + b], [14, 43.6 + b]]), RED, { w: 0 });
    ln(8, 30.5 + b, 60, 31.8 + b, WHITE, 1);
    ln(10, 37 + b, 60, 36.2 + b, BLU[4], 1);
    for (let x = 16; x < 52; x += 4.6) { F(E(x, 33.4 + b, 1.25), SIL, { w: 0 }); F(E(x, 33.4 + b, 0.75), BLU[0], { w: 0 }); }
    F(Po([[15, 29.5 + b], [19.5, 18 + b], [43, 18 + b], [55, 29.5 + b]]), WHT);
    F(R(18, 16.6 + b, 27, 2.2, 1), SIL);
    for (const [x, w] of [[21, 5.5], [28.5, 5.5], [36, 5.5]]) {
      F(Po([[x, 20.6 + b], [x + w, 20.6 + b], [x + w + 0.8, 27 + b], [x - 0.6, 27 + b]]), BLU);
      ln(x + 1, 25 + b, x + 3.6, 21.6 + b, SKY[4], 2);
    }
    F(Po([[44, 21 + b], [46, 21 + b], [52, 27.5 + b], [44, 27.5 + b]]), BLU);
    F(Po([[22, 16.6 + b], [24.4, 10 + b], [32, 10 + b], [36, 16.6 + b]]), RED);
    ln(25.5, 12 + b, 32.6, 12 + b, WHITE, 2);
    for (let i = 0; i < 3; i++) F(E(20 - ((t / 3 + i * 4) % 12), 11 - ((t / 3 + i * 4) % 12) * 0.25 + b, 1.2 + ((t / 3 + i * 4) % 12) * 0.14), WHT, { ol: SIL[2] });
    ln(40, 16 + b, 40, 7 + b, SIL[1], 2);
    ln(37.5, 10 + b, 42.5, 10 + b, SIL[2], 1);
    F(E(40, 7 + b, 1.8), t % 16 < 8 ? RED : ORG);
    for (let x = 9; x <= 46; x += 3.4) ln(x, 29 + b, x, 26.6 + b, SIL[3], 1);
    ln(9, 26.6 + b, 16, 26.6 + b, SIL[3], 1);
    for (let i = 0; i < 16; i++) {
      const u = (i / 16 + t / 16) % 1;
      F(E(19 - u * 12 + (i % 2), 55.5 - Math.sin(u * Math.PI) * (4 + (i % 4) * 3.4), 2.4 * (1 - u) + 0.7), i % 3 ? WHT : SKY, { ol: BLU[1] });
    }
    for (const [x, r] of [[49, 4.6], [18, 4]]) F(E(x, 56, r + Math.sin(ph * 4 + x) * 0.6, 1.8), SKY, { ol: BLU[1] });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return hydrofoil_ferry_hi;
},
function(){
const potion_belt_slots_hi = (() => {
  // 三連の薬瓶スロット（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
    const leather = ramp("3a1a14 56281a 7a3c22 9c542c bc743c");
    memo("frame", () => {
    F(R(5, 19, 62, 40, 6), leather, { tex: (x, y) => (((Math.floor(x * 5) * 13 + Math.floor(y * 5) * 7) % 17) < 2 ? -0.18 : 0) });
    F(R(7, 21, 58, 36, 4), leather, { ol: leather[1] });
    for (let x = 10; x < 62; x += 3.6) { ln(x, 22.5, x + 1.8, 22.5, CRM[2], 1); ln(x, 55, x + 1.8, 55, CRM[2], 1); }
    for (let i = 0; i < 3; i++) {
      F(R(8 + i * 19.5, 25, 17, 28, 4), DRK, { ol: WOD[2] });
      F(R(10 + i * 19.5, 49.5, 13, 2.4, 1), leather);
    }
    });
    const hop = t < 16 ? Math.sin(t / 16 * Math.PI) * 10 : 0;
    const lv = t < 4 ? 0.85 : t < 16 ? 0.85 - (t - 4) * 0.055 : t < 34 ? 0.19 + (t - 16) * 0.037 : 0.85;
    [RED, BLU, GRN].forEach((col, i) => {
      const x = 16.5 + i * 19.5, y = 43 - (i ? Math.max(0, Math.sin(ph * 2 + i * 2)) * 1.2 : hop), v = i ? 0.75 : lv;
      F(R(x - 2.4, y - 13, 4.8, 7), SKY);
      F(R(x - 3.4, y - 9, 6.8, 1.8, 0.8), WHT);
      F(R(x - 2.8, y - 16, 5.6, 4, 1), WOD);
      for (const o of [-1.4, 0.2, 1.6]) dot(x + o, y - 14.6, WOD[0], 1);
      F(E(x, y, 7, 8), SKY);
      const liq = cut(E(x, y, 5.7, 6.7), R(x - 8, y + 6.7 - 13.4 * v, 16, 14));
      F(liq, col, { w: 0 });
      const top0 = y + 6.7 - 13.4 * v, half = 5.7 * Math.sqrt(Math.max(0, 1 - ((top0 - y) / 6.7) ** 2));
      F(E(x + Math.sin(ph * 3 + i) * 0.3, top0 + 0.5, half * 0.9, 0.8), col[4], { w: 0 });
      F(R(x - 3.8, y + 0.6, 7.6, 3.8, 0.8), CRM, { ol: col[1] });
      F(E(x, y + 2.5, 1.2), col, { w: 0 });
      arc(x, y, 5.4, 6.4, 3.3, 4.3, WHITE, 2);
      arc(x, y, 5.6, 6.6, 0.4, 1.1, SKY[4], 1);
      for (let j = 0; j < 3; j++) {
        const u = ((t + j * 8 + i * 5) % 24) / 24;
        dot(x + (j - 1) * 2.4, y + 5 - u * 9 * v, col[4], 2);
      }
    });
    for (const [x, y] of [[9, 23], [63, 23], [9, 55], [63, 55], [26, 23], [46, 23], [26, 55], [46, 55]]) {
      F(E(x, y, x > 20 && x < 50 ? 1.4 : 2.4), GLD);
      dot(x - 0.6, y - 0.6, WHITE, 1);
    }
    if (t >= 26 && t < 40) {
      const r = t < 33 ? 3 : 2;
      spark(8, 31, r, GLD[3]); spark(26, 34, r - 1, WHITE); spark(23, 49, r - 1, GLD[4]); spark(10, 45, 1, WHITE);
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
return potion_belt_slots_hi;
},
function(){
const floating_tea_house_hi = (() => {
  // 池に浮かぶ水上の茶亭（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
    F(E(36, 57, 31, 9), BLU);
    for (let i = 0; i < 4; i++) arc(36, 58, 13 + i * 5.6, 2.4 + i * 1.7, 0.2 + i * 0.3 + Math.sin(ph + i) * 0.3, 2 + i * 0.3, i % 2 ? SKY[1] : SKY[0], 1);
    for (let i = 0; i < 12; i++) {
      const y = 56.6 + i * 0.75, w = 3.2 - i * 0.2, dx = Math.sin(ph * 3 + i * 0.9) * 1.8;
      ln(11 + dx - w, y, 11 + dx + w, y, i % 3 ? ORG[2] : GLD[3], 1);
      ln(61 - dx - w, y, 61 - dx + w, y, i % 3 ? ORG[2] : GLD[3], 1);
      if (i % 2) ln(28 + dx, y + 0.5, 44 + dx, y + 0.5, i % 4 === 1 ? GLD[2] : GLD[3], 1);
    }
    for (const x of [17, 27, 45, 55]) F(C(x, 50, x, 57.5, 1.4), BRN);
    F(R(12, 49, 48, 4.6, 1), WOD);
    for (let x = 16; x < 58; x += 5) ln(x, 50, x, 53, WOD[0], 1);
    const lit = t % 24 < 12 ? ramp("cf8d1e ffc233 ffd85a ffe88a fff6c8") : ramp("e0a020 ffd040 ffe66c fff29c fffce0");
    F(R(21, 29, 30, 20), lit);
    F(E(36, 40, 9, 7), lit[3], { w: 0 });
    F(U(E(36, 38, 2.6), Po([[31.5, 48], [33, 42], [39, 42], [40.5, 48]])), lit[0], { w: 0 });
    for (let x = 24.5; x < 50; x += 3.8) ln(x, 30, x, 48.5, WOD[2], 1);
    for (const y of [33.6, 38, 42.4]) ln(21.5, y, 50.5, y, WOD[2], 1);
    ln(36, 29, 36, 49, WOD[0], 2);
    for (const x of [18, 51]) {
      F(R(x, 28, 3.2, 22), RED);
      F(R(x - 0.6, 47.6, 4.4, 2.4, 0.6), GLD);
    }
    F(R(13, 42.6, 46, 2, 0.6), RED);
    F(R(13, 47, 46, 1.4), RED, { w: 0 });
    for (let x = 15; x < 59; x += 3.6) F(R(x, 44.4, 1.1, 4), RED, { w: 0 });
    for (const x of [13.6, 58.4]) F(E(x, 42, 1.4), GLD);
    const roof = [[4.6, 22.5], [13, 25.6], [22, 21], [28, 15], [44, 15], [50, 21], [59, 25.6], [67, 22.5], [64.4, 31.6], [50, 29.6], [36, 28.6], [22, 29.6], [7.6, 31.6]];
    F(Po(roof), NAV);
    for (let x = 14; x <= 58; x += 3.1) {
      path(bz([36 + (x - 36) * 0.42, 16.5], [36 + (x - 36) * 0.8, 24], [x, 28], 6), NAV[4], 1);
      F(E(x, 29 + Math.abs(x - 36) * 0.06, 1.1), NAV, { w: 1 });
    }
    path([[5, 23], [13, 26], [22, 21.6], [28, 15.6]], PUR[3], 2);
    path([[67, 23], [59, 26], [50, 21.6], [44, 15.6]], PUR[2], 2);
    F(R(26, 12.6, 20, 3.8, 1.4), PUR);
    for (const x of [26.4, 45.6]) F(C(x, 14, x + (x < 36 ? -2 : 2), 10.6, 1.4, 0.7), GLD);
    F(R(34.6, 9, 2.8, 4), GLD);
    F(E(36, 8, 2.8), GLD);
    ln(29, 31.5, 43, 31.5, GLD[2], 1);
    for (const x of [10.6, 61.4]) {
      const s = Math.sin(ph * 2 + x) * 1.2;
      ln(x, 31, x + s, 34.5, DRK[1], 1);
      F(E(x + s, 40, 4.2, 5.4), t % 16 < 8 ? RED : ORG);
      for (const d of [1.4, 2.9]) arc(x + s, 40, d, 5.2, -1.57, 4.71, GLD[1], 1);
      F(E(x + s, 39.4, 1.6, 2.2), GLD[4], { w: 0 });
      F(R(x + s - 2.2, 33.6, 4.4, 2, 0.5), DRK);
      F(R(x + s - 2.2, 44.4, 4.4, 2, 0.5), DRK);
      ln(x + s, 46.4, x + s * 1.5, 50, GLD[2], 2);
    }
    for (let i = 0; i < 4; i++) dot(8 + i * 18 + Math.sin(ph * 2 + i) * 2, 62 - (i % 2) * 3, SKY[4], 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return floating_tea_house_hi;
},
function(){
const lantern_flail_hi = (() => {
  // 灯火仕込みの鎖鉄球（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
    const ox = Math.round((bx - 41) * K), oy = Math.round((by - 45) * K);
    memo("grip", () => {
      F(C(9, 19, 20, 10, 3.4), WOD);
      for (let i = 0; i < 6; i++) ln(9.4 + i * 1.8, 15.9 - i * 1.5, 12.8 + i * 1.8, 20 - i * 1.5, BRN[1], 2);
      for (const [x, y] of [[8, 20], [21, 9.5]]) { F(E(x, y, 3.8), GLD); F(E(x, y, 1.7), BLU); dot(x - 0.6, y - 0.8, WHITE, 1); }
    });
    bz([23, 9], [bx + 3, 5], [bx, by - 19], 5).forEach(([x, y], i) => {
      F(E(x, y, 3.6, i % 2 ? 1.7 : 2.9, i < 3 ? 0.15 : 1.1), SIL);
      if (!(i % 2)) F(E(x, y, 1.6, 1.1, i < 3 ? 0.15 : 1.1), DRK, { w: 0 });
    });
    layer("shell", () => {
      F(E(41, 27.5, 4.2, 3), GLD);
      for (const a of [0.2, 1.2, 1.94, 2.94, 3.9, 5.5]) {
        const c = Math.cos(a), s = Math.sin(a);
        F(Po([[41 + c * 22.5, 45 + s * 22.5], [41 + c * 15 - s * 3.5, 45 + s * 15 + c * 3.5], [41 + c * 15 + s * 3.5, 45 + s * 15 - c * 3.5]]), SIL);
        ln(41 + c * 16, 45 + s * 16, 41 + c * 21, 45 + s * 21, WHITE, 1);
      }
      F(E(41, 45, 17.5), SIL.slice(0, 4));
      F(E(41, 45, 14.6), NAV);
      F(E(41, 48, 11, 10), NAV[3], { w: 0 });
    }, ox, oy);
    const flare = t % 24 < 6 ? 2 : 0, f = Math.sin(ph * 6) * 2;
    const flame = (w, h, o, r, sw) => F(St(bz([bx, by + o], [bx - sw, by + o - h * 0.5], [bx + sw, by + o - h], 6), w, 0.6), r, { w: 0 });
    flame(9, 17 + flare, 5, BLU, f);
    flame(5, 11, 8, BLU.slice(2), -f * 2.4);
    flame(5.6, 12 + flare, 6, SKY, -f * 0.7);
    F(E(bx, by + 4.5, 3.4 + flare * 0.4, 4.2), SKY[4], { w: 0 });
    F(E(bx, by + 6, 1.8, 2.4), WHITE, { w: 0 });
    for (let i = 0; i < 7; i++) {
      const u = (t / 24 + i / 7) % 1;
      dot(bx + Math.sin(i * 2.3 + u * 5) * 8, by + 8 - u * 19, SKY[2], 2);
    }
    layer("cage", () => {
      for (const o of [-9, 9]) {
        F(St(bz([41 + o * 0.4, 29], [41 + o * 2, 45], [41 + o * 0.4, 61], 10), 1.15), SIL);
        F(St(bz([41 + o * 0.1, 29], [41 + o * 0.8, 31], [41 + o * 1.2, 35], 4), 0.8), SIL);
      }
      F(cut(R(23, 53, 36, 4.4), E(41, 45, 17.5)), SIL);
      F(cut(R(23, 33, 36, 2.6), E(41, 45, 17.5)), SIL);
      for (let o = -12; o <= 12; o += 6) F(E(41 + o, 55.2, 1.2), GLD, { w: 1 });
      arc(41, 45, 16, 16, 3.5, 4.5, WHITE, 2);
      arc(41, 45, 16.4, 16.4, 0.5, 1.2, BLU[3], 1);
    }, ox, oy);
    if (t % 24 < 8) {
      const d = 19 + (t % 24);
      for (const a of [-0.5, 0.6, 2.4, 3.7, 4.7]) spark(bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.9, t % 24 < 4 ? 2 : 1, SKY[2]);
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
return lantern_flail_hi;
},
function(){
const rainbow_eucalyptus_sprout_hi = (() => {
  // 芽吹く若葉の切り株（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
    memo("stump", () => {
    const bark = Po([[12, 39], [48, 39], [49, 55], [52, 60], [58, 65], [45, 62], [38, 66], [30, 62], [21, 66], [17, 63], [5, 64.6], [11, 56]]);
    F(bark, BRN);
    [TEA, ORG, GRN, PUR, ORG, BLU, TEA, GRN].forEach((c, i) => {
      const x = 14 + i * 4.6;
      F(cut(St([[x, 42], [x - 1.4, 50 + i % 3], [x + 0.6, 57], [x - 0.8, 63]], 0.9, 0.5), bark), c, { w: 0 });
    });
    for (let i = 0; i < 9; i++) path([[15 + i * 4, 44 + i % 4], [15.6 + i * 4, 52 + i % 5]], BRN[0], 1);
    F(E(30, 39, 19, 8), BRN);
    F(E(30, 38.6, 17, 6.8), WOD);
    for (const [rx, ry] of [[14, 5.5], [11, 4.3], [8, 3.1], [5, 1.9], [2, 0.8]]) arc(30, 38.6, rx, ry, 0, TAU, WOD[1], 1);
    ln(30, 38.6, 42, 42, BRN[2], 1); ln(30, 38.6, 24, 33.4, BRN[2], 1);
    for (const [x, y, rx, ry] of [[13, 41, 6, 4], [18, 45.4, 4, 3], [44, 45, 7, 4], [14, 60, 7, 3], [48, 60, 6, 3], [39, 33, 5, 2.4], [20, 33.6, 3.4, 1.8]]) {
      F(E(x, y, rx, ry), GRN, { tex: (a, b) => (((Math.floor(a * 3) * 5 + Math.floor(b * 3) * 11) % 9) < 2 ? 0.25 : 0) });
      for (let i = 0; i < 4; i++) F(E(x - rx * 0.7 + i * rx * 0.45, y + ry * 0.7 - (i % 2), 1.1), GRN, { w: 0 });
    }
    for (const [x, y] of [[9, 66], [53, 63.6]]) for (let i = -2; i <= 2; i++) ln(x, y, x + i * 1.2, y - 4 + Math.abs(i), GRN[3], 1);
    });
    const sw = Math.sin(ph * 2) * 2.2;
    F(St(bz([46, 52], [63, 45], [53 + sw * 0.5, 22], 10), 2.6, 1.3), LIM);
    path(bz([46.6, 51], [61.6, 44], [53 + sw * 0.5, 24], 10), LIM[4], 1);
    F(C(55, 37, 61 + sw * 0.4, 33, 1.1), LIM);
    F(E(61.4 + sw * 0.5, 31, 5, 2.8, -0.6 + sw * 0.06), GRN);
    ln(58 + sw * 0.5, 33, 65 + sw * 0.5, 29, GRN[4], 1);
    const leaf = (cx, cy, len, wid, a, r) => {
      const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
      F(Po([at(-len, 0), at(-len * 0.55, -wid * 0.85), at(0, -wid), at(len * 0.55, -wid * 0.7), at(len * 1.08, 0), at(len * 0.55, wid * 0.7), at(0, wid), at(-len * 0.55, wid * 0.85)]), r);
      ln(...at(-len, 0), ...at(len * 0.85, 0), r[1], 1);
      for (let i = -1; i <= 1; i++) {
        ln(...at(i * len * 0.4 - len * 0.1, 0), ...at(i * len * 0.4 + len * 0.2, -wid * 0.65), r[1], 1);
        ln(...at(i * len * 0.4 - len * 0.1, 0), ...at(i * len * 0.4 + len * 0.2, wid * 0.65), r[1], 1);
      }
      dot(...at(len * 0.3, -wid * 0.45), WHITE, 2);
    };
    leaf(44.6 + sw, 17 + sw * 0.4, 9.4, 5.6, 0.44 + sw * 0.07, LIM);
    leaf(57.6 + sw, 15 - sw * 0.4, 7.4, 4.6, -0.75 + sw * 0.07, LIM);
    const du = (t % 48) / 48;
    F(E(42 + sw, 23 + du * du * 10, 1.2, 1.6), SKY, { ol: BLU[1] });
    for (let i = 0; i < 4; i++) if ((t + i * 12) % 48 < 16) spark([15, 34, 63, 24][i], [27, 20, 46, 14][i], (t + i * 12) % 48 < 8 ? 2 : 1, LIM[3]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return rainbow_eucalyptus_sprout_hi;
},
function(){
const brass_calipers_hi = (() => {
  // 真鍮の丸脚キャリパー（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
    const brass = ramp("5a3208 8a5412 b87a18 e0a628 ffd058 ffee9c fffbe0");
    memo("ball", () => {
    F(E(36, 52, 9.6), BLU);
    for (let i = 0; i < 3; i++) arc(36, 52, 3 + i * 2.4, 8.6 - i * 1.4, -1.2 + Math.sin(ph) * 0.5, 1.2 + Math.sin(ph) * 0.5, BLU[3], 1);
    F(E(32.4, 48, 2.6, 1.8, -0.7), WHITE, { w: 0 });
    dot(39.5, 57, SKY[3], 3);
    F(R(22.5, 25.8, 27, 2.6, 1), brass);
    for (let x = 24.5; x < 48; x += 1.7) ln(x, 26.2, x, x % 3 < 1.7 ? 27.8 : 27, brass[0], 1);
    F(E(36, 27.2, 2.8), brass);
    dot(35.3, 26.5, DRK[0], 3);
    });
    for (const d of [-1, 1]) {
      const tx = 36 + d * (10.5 + open);
      F(St(bz([36 + d * 3, 17], [36 + d * (31 + open), 27], [tx, 51], 14), 3.5, 1.9), brass);
      F(C(tx, 51, tx - d * 2.8, 54.2, 1.9, 0.9), SIL);
      path(bz([36 + d * 5, 18], [36 + d * (28.4 + open), 27], [tx + d * 1.2, 48], 14), brass[6], 1);
      path(bz([36 + d * 3.6, 20], [36 + d * (26 + open), 29], [tx - d * 0.6, 49], 14), brass[1], 1);
      F(E(36 + d * (15.6 + open * 0.6), 27.4, 1.6), brass);
      dot(36 + d * (15.6 + open * 0.6) - 0.4, 27, brass[6], 2);
    }
    layer("hinge", () => {
    F(R(32.6, 4.8, 6.8, 6.4, 1.4), brass);
    for (let x = 33.8; x < 39; x += 1.2) ln(x, 5.6, x, 10, brass[1], 1);
    F(R(34.4, 10, 3.2, 3.4), brass);
    F(E(36, 17, 7.8), brass);
    arc(36, 17, 6, 6, 0, TAU, brass[2], 1);
    F(E(36, 17, 4), SIL);
    });
    ln(34 + Math.cos(ph) * 0.8, 17 - Math.sin(ph) * 1.6, 38 - Math.cos(ph) * 0.8, 17 + Math.sin(ph) * 1.6, DRK[2], 2);
    for (let x = 27; x <= 45; x += 3) ln(x, 63, x, 64.6, SIL[3], 1);
    ln(31 - open * 0.4, 64.6, 41 + open * 0.4, 64.6, SIL[2], 2);
    ln(31 - open * 0.4, 62.6, 31 - open * 0.4, 66, SIL[2], 2); ln(41 + open * 0.4, 62.6, 41 + open * 0.4, 66, SIL[2], 2);
    if (t < 10) spark(54, 22, t < 5 ? 3 : 2);
    if (t >= 24 && t < 34) spark(18, 35, t < 29 ? 3 : 2);
    if (t >= 14 && t < 22) spark(43, 8, 1.6, WHITE);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return brass_calipers_hi;
},
function(){
const teacup_sprite_hi = (() => {
  // 湯気まとう茶碗の妖精（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
    const water = ramp("2a63b8 3d8fe0 62b8f2 8ed4fa c2ecff f0fcff");
    memo("cup", () => {
    F(E(34, 59, 27.4, 6.8), WHT);
    arc(34, 59, 23, 4.8, 0, TAU, BLU[2], 1);
    F(E(34, 58.6, 17, 3.2), WHT.slice(0, 4), { ol: WHT[1] });
    F(cut(E(55, 46, 9, 8), { f: (x, y) => ((x - 55) / 5) ** 2 + ((y - 46) / 4.4) ** 2 > 1 ? 1 : -1 }), WHT);
    arc(55, 46, 7, 6.2, -1.3, 1.3, GLD[2], 1);
    F(Po([[14, 40], [54, 40], [52.6, 49], [49, 55], [45, 59], [23, 59], [19, 55], [15.4, 49]]), WHT);
    F(E(34, 40, 20, 6), WHT);
    F(E(34, 40, 17.2, 4.4), TEA);
    });
    arc(34, 40, 11 + (t % 12) / 4, 2.6 + (t % 12) / 16, 0, TAU, TEA[3], 1);
    F(St([[34, 40], [34 - Math.sin(ph) * 2.4, 35 - s * 4], [hx, hy + 5]], 8.2, 6), water);
    F(E(hx, hy, 11.6, 10.6), water);
    F(St(bz([hx, hy - 8], [hx - 1.4, hy - 15.4], [hx + 6 + Math.sin(ph * 3), hy - 14]), 3, 0.7), water);
    F(E(hx - 5.6, hy - 5, 2.8, 1.7, -0.7), WHITE, { w: 0 });
    dot(hx - 8, hy - 1.4, WHITE, 2);
    for (let i = 0; i < 4; i++) {
      const u = (t / 48 + i / 4) % 1;
      F(E(hx + 5 - i * 3 + Math.sin(u * 9) * 0.8, hy + 10 - u * 12, 0.9), water[4], { w: 1, ol: water[1] });
    }
    if (s < 0.35) for (const d of [-5, 5]) path([[hx + d - 2.2, hy + 1.2], [hx + d, hy - 1], [hx + d + 2.2, hy + 1.2]], NAV[0], 2);
    else for (const d of [-5, 5]) {
      F(E(hx + d, hy, 2.2, 2.8), NAV[0], { w: 0 });
      dot(hx + d - 1.2, hy - 1.8, WHITE, 3);
      dot(hx + d + 0.6, hy + 1, SKY[2], 2);
    }
    path([[hx - 2.2, hy + 4], [hx - 0.8, hy + 5.6], [hx + 0.8, hy + 5.6], [hx + 2.2, hy + 4]], NAV[1], 2);
    for (const d of [-8.4, 8.4]) F(E(hx + d, hy + 3.4, 1.9, 1.2), PNK[3], { w: 0 });
    layer("front", () => {
    F(cut(E(34, 40, 20, 6), { f: (x, y) => y > 40 && ((x - 34) / 17.2) ** 2 + ((y - 40) / 4.4) ** 2 > 1 ? 1 : -1 }), WHT[3], { w: 1, ol: WHT[1] });
    arc(34, 40.2, 19, 5.6, 0.15, Math.PI - 0.15, GLD[2], 1);
    for (const x of [21, 47]) {
      F(E(x, 43, 4, 3.2), water);
      for (const o of [-1.2, 1.2]) ln(x + o, 44, x + o, 45.6, water[1], 1);
    }
    ln(16, 48, 52, 48, BLU[2], 1); ln(19, 55, 49, 55, BLU[2], 1);
    for (let x = 22; x <= 46; x += 8) {
      for (let a = 0; a < 5; a++) F(E(x + Math.cos(a * 1.257) * 1.7, 51.6 + Math.sin(a * 1.257) * 1.5, 1.2), BLU, { w: 0 });
      F(E(x, 51.6, 0.9), GLD[3], { w: 0 });
    }
    for (let x = 18; x <= 50; x += 4) dot(x + 2, 49.6, BLU[3], 2);
    });
    for (let i = 0; i < 2; i++) {
      const u = (t / 24 + i / 2) % 1;
      path(bz([12 + i * 44, 34 - u * 18], [16 + i * 44 + Math.sin(u * 6) * 3, 30 - u * 18], [12 + i * 44, 25 - u * 18], 6), SKY[2], 2);
    }
    if (t >= 24 && t < 36) spark(52, 17, t < 30 ? 2 : 1, SKY[3]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return teacup_sprite_hi;
},
function(){
const potter_artisan_hi = (() => {
  // ろくろを回す陶芸家（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
    const samue = ramp("10122e 1c2250 2a356e 3c4a8c 5666aa");
    memo("body", () => {
    for (const d of [-1, 1]) {
      F(C(36 + d * 14, 50, 36 + d * 23, 61, 6, 5), samue);
      F(E(36 + d * 25, 62, 4.6, 3), SKN);
      for (let i = 0; i < 3; i++) dot(36 + d * (26 + i * 1.2), 63.6, SKN[1], 2);
    }
    F(Po([[21, 46], [22.6, 30], [27, 24.6], [31, 23], [41, 23], [45, 24.6], [49.4, 30], [51, 46]]), samue);
    for (let y = 27; y < 44; y += 3) for (let x = 24 + (y % 2) * 1.5; x < 50; x += 3) dot(x, y, samue[4], 1);
    F(Po([[30, 23], [33, 23], [37, 32.6], [35, 34]]), CRM);
    F(Po([[39, 23], [42, 23], [37, 34], [35.4, 32.4]]), CRM);
    F(R(32.6, 20, 6.8, 5), SKN);
    F(E(36, 15, 9, 9.2), SKN);
    F(U(cut(E(36, 13, 10.6, 9.2), R(24, 2, 24, 9)), E(27.4, 14, 2.4, 4.2), E(44.6, 14, 2.4, 4.2)), BRN.slice(0, 4));
    for (let i = 0; i < 5; i++) path(bz([28 + i * 3.6, 9], [28 + i * 3.6, 5.4], [31 + i * 3.4, 4.6], 4), BRN[4], 1);
    F(R(26.4, 8.8, 19.2, 3.8, 1.4), WHT);
    for (let x = 29; x < 44; x += 3.4) F(E(x, 10.7, 0.8), BLU, { w: 0 });
    F(Po([[45, 9], [50, 7.6], [48.4, 11.4], [51, 14], [45, 12]]), WHT);
    for (const x of [33, 40]) { path([[x - 2, 16], [x, 14.8], [x + 2, 16]], BRN[0], 2); ln(x - 2.4, 13.2, x + 2, 12.8, BRN[1], 1); }
    ln(36.4, 16, 36, 18, SKN[1], 1);
    path([[34, 20], [35.4, 21], [37, 21], [39, 19.8]], SKN[0], 2);
    for (const x of [30.6, 41.4]) F(E(x, 18.4, 1.8, 1.1), PNK[3], { w: 0 });
    });
    layer("wheel", () => {
    F(R(19, 59, 34, 7, 2), BRN);
    for (const x of [23, 49]) F(E(x, 62.5, 1.3), SIL);
    ln(27, 61, 45, 61, BRN[4], 1); ln(27, 64, 45, 64, BRN[0], 1);
    F(E(36, 58, 21, 5.6), SIL.slice(0, 4));
    F(E(36, 56.6, 21, 5.4), SIL);
    arc(36, 56.6, 17, 4, 0, TAU, SIL[1], 1);
    });
    for (let i = 0; i < 8; i++) {
      const a = ph * 4 + i * TAU / 8;
      ln(36 + Math.cos(a) * 17.6, 56.6 + Math.sin(a) * 4.3, 36 + Math.cos(a) * 20, 56.6 + Math.sin(a) * 5, SIL[0], 2);
    }
    const q = Math.sin(ph), n = 6 - q * 1.6, b = 12 + q * 1.8, top = 35 - q * 3;
    const clay = ramp("52200f 76341e 9a4a2c bf6a3e da8c58 eeac76 fad0a4");
    const prof = [[36 - n - 2.2, top], [36 + n + 2.2, top], [36 + n, top + 4], [36 + n + 1.6, top + 6], [36 + b - 1, 43], [36 + b, 47], [36 + b - 1, 51], [36 + b - 4, 56], [36 - b + 4, 56], [36 - b + 1, 51], [36 - b, 47], [36 - b + 1, 43], [36 - n - 1.6, top + 6], [36 - n, top + 4]];
    F(Po(prof), clay, { tex: (x, y) => ((x - 36) / b) * -0.3 + (Math.floor(y * 1.3) % 4 === 0 ? -0.09 : 0) });
    F(E(36, top, n + 2.2, 2.1), clay);
    F(E(36, top, n, 1.3), clay[0], { w: 0 });
    for (const [y, c] of [[43.6, clay[1]], [46, clay[5]], [51.4, clay[1]]]) arc(36, y - 1.8, b - 1.6, 2.4, 0.35, 2.8, c, 1);
    for (let i = 0; i < 3; i++) {
      const gx = 36 - b + 3 + ((t + i * 4) % 12) / 12 * (b * 2 - 6);
      ln(gx, 45 + i * 2, gx + 1.6, 45.6 + i * 2, clay[6], 2);
    }
    for (const d of [-1, 1]) {
      F(C(36 + d * 12, 28, 36 + d * 20.4, 39, 4.8, 4.2), samue);
      F(E(36 + d * 20.6, 39.6, 3.8, 3), samue);
      arc(36 + d * 20.6, 39.6, 3.2, 2.4, 0, TAU, samue[4], 1);
      F(C(36 + d * 20, 40, 36 + d * (b + 2), 44, 2.9, 2.4), SKN);
      F(E(36 + d * (b + 0.6), 44.6, 3.4, 4.2), SKN);
      for (const y of [43, 45, 47]) ln(36 + d * (b - 2), y, 36 + d * (b + 1.4), y - 0.4, SKN[1], 1);
      F(C(36 + d * (b + 1), 41.4, 36 + d * (b - 2), 40.8, 1.3), SKN);
    }
    for (let i = 0; i < 7; i++) {
      const u = (t / 16 + i / 7) % 1, d = i % 2 ? 1 : -1;
      F(E(36 + d * (b + 3 + u * (7 + i % 3 * 2)), 50 - Math.sin(u * Math.PI) * (7 + i) + u * 5, 1 + (i < 3) * 0.7), clay, { ol: clay[1] });
    }
    if (t % 24 < 10) spark(54, 20, t % 24 < 5 ? 3 : 2);
    if ((t + 12) % 24 < 10) spark(16, 30, 2);
    if ((t + 6) % 24 < 8) spark(39, top + 2, 1, WHITE);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return potter_artisan_hi;
},
function(){
const cloud_sync_loop_hi = (() => {
  // クラウド同期の回転雲（hi）12fps・48コマ
  const MODE = "hi", S = 164, K = 164 / 72, LO = 11, HI = 152, N = 48;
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
    const b = Math.round(Math.sin(ph) * 3) / K;
    const cloud = ramp("7c88b4 9ca8cc bcc6e2 d8e0f2 eaf0fa f8faff ffffff");
    memo(b, () => {
    const lobes = [E(19, 41 + b, 13, 12), E(32, 29 + b, 16, 15), E(48, 32 + b, 13, 12.5), E(55, 43 + b, 11.5, 11), E(38, 43 + b, 20, 13)];
    F(U(R(17, 38 + b, 40, 17, 8), ...lobes), cloud.slice(0, 5));
    F(E(32, 29 + b, 14.6, 13.6), cloud.slice(2), { w: 0 });
    F(E(47.6, 33 + b, 11.6, 11), cloud.slice(2), { w: 0 });
    F(E(19.4, 41 + b, 11.6, 10.4), cloud.slice(2), { w: 0 });
    F(E(36, 42 + b, 21, 11.6), cloud.slice(3), { w: 0 });
    F(E(55, 43 + b, 9, 8.6), cloud.slice(2), { w: 0 });
    F(E(36, 39 + b, 15, 14.6), cloud.slice(4), { w: 0 });
    arc(19, 41 + b, 10, 9, 2.1, 3.3, cloud[2], 1);
    arc(48, 32 + b, 9, 9, 5, 5.9, cloud[2], 1);
    arc(38, 45 + b, 19, 9.6, 0.5, 2.6, cloud[2], 2);
    arc(32, 29 + b, 12, 11, 3.5, 4.4, WHITE, 2);
    });
    const cx = 36, cy = 39 + b, a0 = ph * 2;
    for (let k = 0; k < 2; k++) {
      const s = a0 + k * Math.PI, p = [];
      for (let i = 0; i <= 12; i++) { const a = s + i / 12 * 2.15; p.push([cx + Math.cos(a) * 11, cy + Math.sin(a) * 11]); }
      const col = k ? BLU.slice(0, 4) : BLU.slice(1);
      F(St(p, 1.9, 2.9), col);
      const e = s + 2.15, ex = cx + Math.cos(e) * 11, ey = cy + Math.sin(e) * 11, tx = -Math.sin(e), ty = Math.cos(e);
      F(Po([[ex + tx * 7.2, ey + ty * 7.2], [ex + Math.cos(e) * 5.6, ey + Math.sin(e) * 5.6], [ex - Math.cos(e) * 5.6, ey - Math.sin(e) * 5.6]]), col);
      arc(cx, cy, 12, 12, s + 0.35, s + 1.8, SKY[3], 1);
      for (let j = 1; j <= 3; j++) dot(cx + Math.cos(s - j * 0.22) * 11, cy + Math.sin(s - j * 0.22) * 11, BLU[4], 3 - (j > 1));
    }
    F(E(cx, cy, 2.4), t % 12 < 6 ? SKY : BLU);
    for (let i = 0; i < 3; i++) {
      const on = Math.floor(t / 6) % 3 === i;
      F(E(28 + i * 8, 62 - (on ? 0.6 : 0), on ? 2.8 : 2.2), on ? BLU : SIL);
      dot(27.2 + i * 8, 61 - (on ? 0.6 : 0), WHITE, 2);
    }
    if (t >= 34) {
      const r = t < 41 ? 4 : 2;
      spark(58, 18, r); spark(10, 23, r - 1, SKY[2]); spark(61, 61, r - 2); spark(12, 58, r - 2, SKY[2]);
    } else if (t < 6) spark(58, 18, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return cloud_sync_loop_hi;
}
]);
