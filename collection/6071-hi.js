window.pixelBatch("6071-hi",[
function(){
const solar_street_bench_hi = (() => {
  // 太陽光充電ベンチ（hi）12fps・48コマ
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
    F(E(13, 12, 6.6), GLD);
    F(E(11.4, 10.4, 2.4, 1.8, -0.7), WHITE, { w: 0 });
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + ph / 3, r = i % 2 ? 9 : 10.6;
      ln(13 + Math.cos(a) * 8, 12 + Math.sin(a) * 8, 13 + Math.cos(a) * r, 12 + Math.sin(a) * r, i % 2 ? GLD[1] : GLD[2], 2);
    }
    for (const x of [19, 55]) { F(R(x, 21, 4, 22, 1.4), SIL); ln(x + 1, 22, x + 1, 42, SIL[4], 1); }
    for (const y of [22.6, 31.6]) {
      F(R(11.4, y, 51.2, 7.4, 2.4), WOD);
      path(bz([15, y + 2.6], [34, y + 1], [58, y + 2.8], 10), WOD[1], 1);
      path(bz([14, y + 5], [40, y + 6.4], [59, y + 4.6], 10), WOD[1], 1);
      arc(44, y + 3.8, 2.6, 1.1, 0, TAU, WOD[0], 1);
      ln(13, y + 1, 50, y + 1, WOD[4], 1);
      for (const x of [21, 57]) { F(E(x, y + 3.8, 1.2), SIL, { w: 1 }); }
    }
    F(Po([[8, 55], [16, 55], [14, 66], [7, 66]]), SIL.slice(0, 4));
    F(Po([[56, 55], [64, 55], [66, 66], [59, 66]]), SIL.slice(0, 4));
    F(R(13, 61, 46, 2, 1), SIL.slice(0, 4));
    F(Po([[13, 41], [61, 41], [66.4, 51], [5.6, 51]]), SIL.slice(2));
    const panel = Po([[15.6, 42.4], [58.4, 42.4], [61.6, 49.6], [10.4, 49.6]]);
    F(panel, NAV, { ol: NAV[0] });
    for (let i = 0; i <= 8; i++) ln(15.8 + i * 5.3, 42.8, 10.8 + i * 6.3, 49.2, BLU[2], 1);
    for (const y of [44.8, 47.2]) ln(12.6, y, 59.4, y, BLU[2], 1);
    for (let i = 0; i < 8; i++) dot(19 + i * 5.2, 43.6 + (i % 2) * 2.4, BLU[3], 2);
    const gx = -4 + t * 2.6;
    F(cut(Po([[gx + 6, 42], [gx + 11, 42], [gx + 7, 50], [gx + 2, 50]]), panel), SKY, { w: 0 });
    F(cut(Po([[gx + 12.4, 42], [gx + 14, 42], [gx + 10, 50], [gx + 8.4, 50]]), panel), SKY[3], { w: 0 });
    F(R(5.6, 50.8, 61, 6.4, 2.4), SIL);
    ln(9, 52.4, 50, 52.4, WHITE, 1);
    for (let x = 12; x < 32; x += 2.6) ln(x, 53.6, x, 55.6, SIL[1], 1);
    F(R(36, 53, 8, 3, 0.6), DRK);
    ln(37, 54.4, 37 + (t % 24) / 4, 54.4, GRN[3], 2);
    const on = t % 16 < 10;
    F(E(59, 54, 3.2, 2.6), on ? GRN.slice(2) : GRN.slice(0, 3));
    if (on) { dot(57.8, 52.8, WHITE, 2); spark(64.4, 46, 1.8, GRN[3]); }
    if (t >= 10 && t < 30) spark(20 + t, 42.4, t < 20 ? 3.6 : 2, GLD[3]);
    path([[22, 14], [28, 20]], GLD[3], 1);
    ln(23, 12, 32 + Math.sin(ph) * 2, 18.6, GLD[4], 2);
    for (const [x, y, a] of [[4, 62, 0.6], [68, 61, -0.5]]) F(E(x + Math.sin(ph * 2 + x) * 0.6, y, 2.6, 1.3, a), GRN);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return solar_street_bench_hi;
},
function(){
const autumn_bamboo_stream_hi = (() => {
  // 紅葉浮かぶ竹の小川（hi）12fps・48コマ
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
    const sw = Math.sin(ph * 2) * 1.5;
    const water = Po([[29, 36], [42, 36], [43, 40], [47, 46], [55, 51], [60, 56], [64, 66], [10, 66], [13, 60], [15, 55], [23, 49], [28, 45]]);
    memo("bank", () => {
    F(E(36, 43, 31, 15), GRN.slice(0, 3));
    for (let i = 0; i < 7; i++) F(R(8 + i * 9, 14 + (i % 3) * 3, 1.8, 30), GRN.slice(0, 3), { w: 0, clip: false });
    for (const [x, w, c] of [[20, 2.4, GRN], [52, 2.4, GRN], [12, 3.3, LIM], [60, 3.3, LIM], [43, 1.8, GRN]]) {
      F(C(x, 8, x, 45, w), c);
      ln(x - w * 0.4, 8, x - w * 0.4, 44, c[4], 1);
      for (let y = 12 + (x % 7); y < 44; y += 11) {
        F(R(x - w - 0.5, y - 0.8, w * 2 + 1, 1.8, 0.8), c);
        ln(x - w, y + 1.8, x + w, y + 1.8, c[0], 1);
      }
    }
    F(Po([[6, 41], [16, 38], [27, 36], [48, 36], [58, 38], [66, 41], [66, 66], [6, 66]]), GRN);
    for (let i = 0; i < 46; i++) {
      const x = 8 + (i * 13.7) % 56, y = 42 + (i * 7.3) % 22;
      path([[x - 1, y - 1.8], [x, y], [x + 1, y - 2.2]], GRN[i % 2 ? 3 : 1], 1);
    }
    F(water, BLU, { tex: (x, y) => (y - 36) * -0.006 + Math.sin(x * 0.5 + y * 0.9) * 0.08 });
    });
    [[18, 11, 0.5], [27, 15, -0.3], [48, 9, 2.6], [57, 17, 0.7], [10, 24, 2.5], [45, 22, 0.4], [63, 28, 2.2], [32, 8, 0.2], [25, 24, 2.8], [52, 30, 0.9]].forEach(([x, y, a], i) => {
      const px0 = x + sw * (i % 2 ? 1 : -1), q = a + sw * 0.08, c = Math.cos(q), s = Math.sin(q);
      const at = (u, v) => [px0 + c * u - s * v, y + s * u + c * v];
      const r = i % 3 ? LIM : GRN;
      F(Po([at(-6.6, 0), at(-3, -1.8), at(1, -2), at(7.4, 0), at(1, 1.6), at(-3, 1.4)]), r);
      ln(...at(-6, 0), ...at(5, 0), r[1], 1);
    });
    for (let i = 0; i < 16; i++) {
      const u = (i / 16 + t / 48) % 1, y = 38 + u * 27, x = 36 + Math.sin(i * 2.3) * (3 + u * 17);
      F(cut(St([[x - 2 - u * 3, y], [x - u, y - 0.8], [x + 2 + u * 3, y]], 0.5), water), i % 3 ? SKY[1] : SKY[3], { w: 0 });
    }
    const maple = (x, y, r, a, c) => {
      const p = [];
      for (let i = 0; i < 14; i++) {
        const q = a + i * TAU / 14, k = i % 2 ? r * 0.55 : i % 4 === 0 ? r * 1.15 : r * 0.85;
        p.push([x + Math.cos(q) * k, y + Math.sin(q) * k * 0.82]);
      }
      F(Po(p), c);
      for (let i = 0; i < 14; i += 4) ln(x, y, (x + p[i][0] * 2) / 3, (y + p[i][1] * 2) / 3, c[4], 1);
      ln(x, y, x + Math.cos(a + 2.7) * r * 1.4, y + Math.sin(a + 2.7) * r * 1.1, BRN[1], 1);
    };
    for (let i = 0; i < 3; i++) {
      const u = (i / 3 + t / 48) % 1, x = 36 + Math.sin(u * 5 + i * 2) * (3 + u * 11), y = 39 + u * 22;
      arc(x, y + 1, 4 + u * 4, 1.6 + u * 1.6, 0.2, 2.9, SKY[2], 1);
      maple(x, y, 2.8 + u * 3.4, ph + i * 2, i === 1 ? ORG : RED);
    }
    for (const [x, y, rx] of [[12, 56, 6], [20, 41, 4.5], [55, 45, 5.5], [61, 62, 5], [50, 38, 3.5], [8, 47, 3]]) {
      F(E(x, y, rx, rx * 0.65), SIL);
      F(E(x - rx * 0.2, y - rx * 0.35, rx * 0.6, rx * 0.2), GRN[2], { w: 0 });
      path([[x - rx * 0.4, y + rx * 0.1], [x, y + rx * 0.3], [x + rx * 0.4, y]], SIL[1], 1);
    }
    maple(22 + Math.sin(ph) * 2, 30 + Math.cos(ph * 2) * 2, 3.8, ph, RED);
    maple(58, 36 + Math.sin(ph) * 2, 3.2, -ph, ORG);
    maple(34, 20 + ((t / 48) * 14), 2.4, ph * 2, GLD);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return autumn_bamboo_stream_hi;
},
function(){
const sticky_tar_pit_hi = (() => {
  // 泡立つ黒いタール沼（hi）12fps・48コマ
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
    const tar = ramp("0a0610 120a1a 1e1230 2e1c44 46306a 6a4e96 a88cd0");
    const mud = ramp("2a140e 46221a 6a3824 8c5030 a86a40");
    F(E(36, 46, 31.2, 19.2), mud, { tex: (x, y) => ((Math.floor(x * 2.4) * 31 + Math.floor(y * 2.4) * 17) % 13 < 2 ? -0.22 : 0) });
    F(E(36, 45, 27.4, 15.8), tar.slice(1, 5));
    F(E(37, 46.5, 24, 13), tar.slice(1, 4), { w: 0 });
    arc(36, 45, 23.4, 12.4, 3.5, 4.9, tar[6], 2);
    arc(36, 45, 20, 10, 3.7, 4.4, tar[5], 1);
    arc(36, 45, 24.6, 13.4, 0.5, 1.5, tar[4], 1);
    for (let i = 0; i < 3; i++) {
      const u = (t / 48 + i / 3) % 1;
      arc(36, 46, 6 + u * 17, 2.6 + u * 9, i * 2, i * 2 + 2.6, tar[4], 1);
      arc(36, 46.8, 6 + u * 17, 2.6 + u * 9, i * 2 + 0.3, i * 2 + 2, tar[0], 1);
    }
    for (const [x, y, rx, ry, c] of [[8, 45, 5, 4, SIL], [13, 33, 6, 4.4, BRN], [59, 33, 7, 5, SIL], [64, 48, 5, 4, BRN], [52, 61, 7, 4.4, SIL], [21, 61, 6, 4, BRN], [36, 63.4, 5, 2.8, SIL], [25, 30, 3, 2, SIL]]) {
      F(E(x, y, rx, ry), c);
      path([[x - rx * 0.5, y - ry * 0.1], [x - rx * 0.1, y + ry * 0.2], [x + rx * 0.2, y - ry * 0.1], [x + rx * 0.5, y + ry * 0.2]], c[1], 1);
      F(E(x - rx * 0.35, y - ry * 0.5, rx * 0.22, ry * 0.14), c[4], { w: 0 });
    }
    F(C(52, 40, 59, 18, 1.9, 1.2), WOD);
    F(C(56, 28, 64.4, 22, 1.3, 0.8), WOD);
    F(C(57.6, 22, 54, 17, 0.9, 0.6), WOD);
    path([[52.4, 37], [57.6, 21]], WOD[4], 1);
    F(E(52, 40, 5.2, 2.1), tar.slice(1, 5));
    [[27, 46, 11.4, 0], [48, 51, 7.2, 17], [42, 37, 5.6, 33], [17, 45, 3.4, 9]].forEach(([x, y, r, off]) => {
      const u = ((t + off) % 48) / 48;
      if (u < 0.72) {
        const k = r * (0.3 + 0.7 * u / 0.72);
        F(E(x, y + 1, k * 1.3, k * 0.48), tar[0], { w: 0 });
        F(cut(E(x, y - k * 0.25, k, k * 0.95), R(x - k, y - k * 1.3, k * 2, k * 1.4)), tar.slice(1), { ol: tar[0] });
        F(E(x - k * 0.42, y - k * 0.66, k * 0.24, k * 0.16, -0.6), tar[6], { w: 0 });
        dot(x - k * 0.5, y - k * 0.74, WHITE, k > 4 ? 3 : 2);
        arc(x, y - k * 0.25, k * 0.76, k * 0.72, 0.2, 1.2, tar[5], 1);
      } else {
        const q = (u - 0.72) / 0.28;
        arc(x, y, r * (0.8 + q * 0.7), r * (0.35 + q * 0.3), 0, TAU, tar[5], 2);
        arc(x, y, r * (0.4 + q * 0.6), r * (0.16 + q * 0.24), 0, TAU, tar[4], 1);
        for (let j = 0; j < 7; j++) {
          const a = Math.PI + j * Math.PI / 6;
          F(E(x + Math.cos(a) * r * (0.6 + q), y + Math.sin(a) * r * (0.7 + q * 0.6) + q * q * 6, 1.6 - q * 0.6 - (j % 2) * 0.4), tar.slice(2));
        }
      }
    });
    for (let i = 0; i < 3; i++) {
      const u = (t / 24 + i / 3) % 1, x = 16 + i * 18;
      path(bz([x, 31 - u * 15], [x + 4, 27 - u * 15], [x, 23 - u * 15], 5), PUR[2], 2);
      path(bz([x, 23 - u * 15], [x - 3, 21 - u * 15], [x + 1, 18 - u * 15], 4), PUR[3], 1);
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
return sticky_tar_pit_hi;
},
function(){
const beret_pompon_hi = (() => {
  // ぽんぽん付きベレー帽（hi）12fps・48コマ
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
    const s = Math.sin(ph * 2) * 2.4;
    const felt = ramp("2a0612 4a0c1e 68142e 861c3c a42a4c c04460 da6a80");
    const weave = (x, y) => (((Math.floor(x * 2.6) * 7 + Math.floor(y * 2.6) * 13) % 11) < 2 ? 0.1 : ((Math.floor(x * 3.1) + Math.floor(y * 2.2) * 5) % 9 === 0 ? -0.1 : 0));
    F(Po([[14, 45], [58, 45], [55, 58], [46, 61], [26, 61], [17, 58]]), felt.slice(0, 5), { tex: weave });
    F(E(36, 39, 31, 17, -0.07), felt, { tex: weave });
    F(E(34, 36, 24, 11.4, -0.07), felt.slice(2), { w: 0, tex: weave });
    arc(36, 39, 26, 13, 3.5, 4.5, felt[6], 2);
    arc(36, 37.4, 26, 13.4, 0.5, 2.6, felt[1], 2);
    arc(36, 39.4, 29, 15, 0.7, 2.2, felt[0], 1);
    for (const a of [-2.7, -2.1, -1.5, -0.9, -0.3]) {
      const p = bz([36, 25], [36 + Math.cos(a) * 17, 27], [36 + Math.cos(a) * 27, 39 + Math.sin(a) * 9], 10);
      path(p, felt[1], 1);
      path(p.map(([x, y]) => [x + 0.8, y]), felt[5], 1);
    }
    F(Po([[17, 51.6], [55, 51.6], [54, 58], [46, 61], [26, 61], [18, 58]]), DRK);
    for (let x = 20; x < 54; x += 2.2) ln(x, 53.4, x - 0.8, 58.4, DRK[3], 1);
    ln(18.6, 52.8, 53.4, 52.8, GLD[2], 1);
    F(C(36, 26, 36 + s * 0.8, 19, 2.1), felt);
    const pc = ramp("5a1028 7c1a38 a02c4c c24866 de708a f49cb0");
    F(E(36 + s, 15, 9.2, 8.8), pc);
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4, r = 2 + (i % 4) * 2;
      F(E(36 + s + Math.cos(a) * r * 1.08, 15 + Math.sin(a) * r, 2.2), pc, { w: 0 });
    }
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4, r = 1 + (i % 9), x = 36 + s + Math.cos(a) * r, y = 15 + Math.sin(a) * r * 0.95;
      ln(x, y, x + Math.cos(a) * 1.4, y + Math.sin(a) * 1.4, pc[i % 3 ? 4 : 1], 1);
    }
    const star = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 3 : 6.8; star.push([51 + Math.cos(a) * r, 41 + Math.sin(a) * r]); }
    F(Po(star), GLD, { ol: GLD[0] });
    for (let i = 0; i < 10; i += 2) ln(51, 41, (51 + star[i][0]) / 2, (41 + star[i][1]) / 2, GLD[4], 1);
    F(E(51, 41, 1.9), RED);
    dot(50, 39.8, WHITE, 2);
    if (t % 24 < 12) spark(57, 33, t % 24 < 6 ? 3.6 : 2);
    if (t >= 30 && t < 40) spark(14, 26, 2.6);
    if (t >= 16 && t < 26) spark(46 + s, 8, 1.6, WHITE);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return beret_pompon_hi;
},
function(){
const plum_soda_float_hi = (() => {
  // 梅ソーダフロート（hi）12fps・48コマ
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
    const amber = ramp("6a3406 8a4a0a bd7210 e89c1c ffc23c ffda66 ffeea0");
    F(C(43, 40, 55, 7, 2.7), WHT);
    for (let i = 0; i < 7; i++) ln(45.4 + i * 1.5, 31 - i * 4, 49.4 + i * 1.5, 30 - i * 4, RED[2], 3);
    ln(43, 36, 54, 7, WHITE, 1);
    F(Po([[17, 23], [55, 23], [50, 62], [22, 62]]), SKY.slice(2));
    F(E(36, 62, 14.6, 3.8), SKY.slice(1));
    arc(36, 61.6, 11, 2.2, 0, Math.PI, WHITE, 1);
    const soda = Po([[19, 28], [53, 28], [49, 59.6], [23, 59.6]]);
    F(soda, amber, { tex: (x, y) => (y - 44) * -0.008 - Math.abs(x - 34) * 0.008 });
    F(E(36, 28.4, 16.6, 2.4), amber[5], { w: 0 });
    F(cut(C(36, 34, 52, 16, 2), soda), amber.slice(0, 4), { w: 0 });
    for (const [x, y, r] of [[29, 50, 7.2], [43, 53, 6.3], [41.4, 40, 5.1]]) {
      const b = Math.sin(ph * 2 + x) * 1.2;
      F(E(x, y + b, r), LIM, { ol: amber[1] });
      path(bz([x + 0.6, y + b - r + 0.6], [x + r * 0.8, y + b], [x + 0.6, y + b + r - 0.8], 8), LIM[1], 1);
      F(E(x - r * 0.4, y + b - r * 0.45, r * 0.22, r * 0.15, -0.7), WHITE, { w: 0 });
      dot(x + 0.2, y + b - r + 1.2, BRN[2], 3);
    }
    for (const [x, y, a] of [[23.4, 33.6, 0.2], [34, 35.6, -0.3]]) {
      const b = Math.sin(ph * 2 + a * 9) * 1.6, p = [[x, y + b], [x + 8.4, y + b + a * 5], [x + 8.4 - a * 4, y + b + 8.4], [x - a * 6, y + b + 7.4]];
      F(Po(p), SKY.slice(1), { ol: amber[1] });
      path([p[0], [x + 2.4, y + b + 2.4], p[3]], WHITE, 1);
      ln(x + 2.4, y + b + 2.4, p[1][0], p[1][1], WHITE, 1);
    }
    for (let i = 0; i < 28; i++) {
      const u = (i * 0.618 + t / 24 * (1 + i % 2)) % 1, x = 22.6 + (i * 17) % 28 + Math.sin(u * 8 + i) * 1.2;
      if (i % 4) dot(x, 58 - u * 29, i % 3 ? amber[6] : WHITE, i % 5 ? 1 : 2);
      else { F(E(x, 58 - u * 29, 1.1), amber[5], { w: 1, ol: WHITE }); }
    }
    ln(20.4, 26, 23.6, 58, WHITE, 3);
    ln(50.6, 32, 48, 52, SKY[4], 1);
    F(U(E(33, 20, 13, 11), E(23, 27, 5, 3.6), E(31, 29, 6, 3.6), E(40, 28, 5.5, 3.6), E(46, 25, 4, 3)), CRM);
    F(E(31, 17.4, 9.4, 7.4), CRM.slice(2), { w: 0 });
    arc(32, 21, 9, 7, 0.4, 2, CRM[1], 1);
    arc(34, 19, 7, 5, 3.6, 4.8, WHITE, 2);
    for (let i = 0; i < 14; i++) dot(23 + (i * 7.3) % 20, 13 + (i * 5.1) % 15, i % 3 ? CRM[1] : BRN[2], 1);
    ln(27, 30, 27, 33 + Math.sin(ph) * 1.4, CRM[3], 3);
    F(E(40, 12, 3.8), RED);
    path(bz([40, 9], [41, 4.6], [45.6, 5.4], 6), GRN[1], 2);
    F(E(38.6, 10.6, 1.1, 0.8), WHITE, { w: 0 });
    if (t % 24 < 10) spark(12, 16, t % 24 < 5 ? 3 : 2);
    if ((t + 12) % 24 < 10) spark(62, 46, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return plum_soda_float_hi;
},
function(){
const wooden_spinning_top_hi = (() => {
  // 彩り独楽のコマ回し
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    x0 = tx(x0); y0 = ty(y0); x1 = tx(x1); y1 = ty(y1); r0 *= FK; r1 *= FK;
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r + 0.3) continue;
        put(x, y, M(m, 0.55 - 0.42 * (px * 0.6 + py * 0.8) / (r || 1), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const RED = ramp("#4a0a28", "#c8262f", "#ffb49a");
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const TAN = ramp("#5e3220", "#c48a46", "#fbe2a6");
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.947, -0.473, -1.893);
  const a = 0.16 * Math.sin(t), cx = 82, cy = 144, c = Math.cos(a), s = Math.sin(a);
  const R = p => rot(p, cx, cy, a);
  const P = (x, y) => R([[x, y]])[0];
  const hw = y => Math.max(6, y < 73 ? 32 + (y - 50) * 1.05 : y < 89 ? 56 : 56 - (y - 89) * 1.03);
  const bands = [[63, RED], [68, WHT], [78, GLD], [90, BLU], [95, WHT], [104, RED], [116, GLD]];
  const body = (L, x, y) => {
    const lx = cx + (x - cx) * c + (y - cy) * s, ly = cy - (x - cx) * s + (y - cy) * c;
    const u = Math.max(-1, Math.min(1, (lx - cx) / hw(ly)));
    let v = 0.6 - u * 0.3 - u * u * 0.22 + (Math.abs(u + 0.5) < 0.09 ? 0.26 : 0);
    const th = Math.asin(u) + t * 6 + (ly - 50) * 0.02;
    let m = WOD;
    for (const [edge, mat] of bands) if (ly < edge) { m = mat; if (edge - ly < 1.6) v -= 0.26; break; }
    const q = th / (Math.PI / 4), k = q - Math.floor(q);
    if (k < 0.12) v -= 0.2; else if (k < 0.2) v += 0.14;
    if (Math.floor(q) & 1) v -= 0.1;
    if (m === WOD) v += Math.sin((lx + Math.sin(ly * 0.21) * 4) * 1.1) > 0.75 ? -0.14 : 0;
    return M(m, v, x, y);
  };
  part(() => poly(R([[54, 50], [110, 50], [124, 58], [135, 69], [138, 80], [134, 91], [121, 102], [106, 114], [95, 128], [87, 141], [77, 141], [69, 128], [58, 114], [43, 102], [30, 91], [26, 80], [29, 69], [40, 58]]), body));
  part(() => ell(...P(82, 50), 31, 9.5, tex(TAN, (x, y) => {
    const [ox, oy] = P(82, 50), d = Math.hypot(x - ox, (y - oy) * 3.2);
    return (d % 7 < 1.6 ? -0.24 : 0) - 0.04;
  }), a));
  part(() => cap(...P(82, 48), ...P(82, 26), 7, 5.5, tex(WOD, () => 0.08)));
  for (const y of [34, 39]) { line(...P(77, y), ...P(87, y), RED[5], 2); line(...P(78, y - 1), ...P(81, y - 1), RED[7]); }
  part(() => ell(...P(82, 23), 12, 9, RED, a));
  ell(...P(78, 20), 3.5, 2.4, RED[8], a);
  part(() => poly(R([[76, 140], [88, 140], [84, 150], [80, 150]]), (L, x, y) => M(MTL, x < cx - 1 ? 0.85 : 0.35, x, y)));
  for (const d of [-1, 1]) {
    for (let y = 48; y <= 112; y++) {
      const ph = (y + f * 4 * d + 384) % 24;
      if (ph > 14) continue;
      const x = 82 + d * (68 - Math.pow((y - 80) / 13, 2));
      gl(x, y, ph < 5 ? GLD[8] : ORG[6]); gl(x + d, y, ORG[5]);
      if (y > 62 && y < 98) gl(x + d * 6, y, ORG[4]);
    }
  }
  for (let k = 0; k < 60; k++) {
    const th = k / 60 * Math.PI * 2 + t * 3;
    if (k % 15 < 8) gl(82 + Math.cos(th) * 24, 151 + Math.sin(th) * 4, k % 15 < 4 ? WOD[6] : WOD[4]);
  }
  [[32, 34], [132, 40], [124, 126], [38, 124]].forEach(([x, y], i) => twinkle(x, y, 9 * pulse((f + i * 12) % 48, 0, 4, 6, 12), GLD));
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return wooden_spinning_top_hi;
},
function(){
const trampoline_flip_hi = (() => {
  // トランポリンの宙返り
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    x0 = tx(x0); y0 = ty(y0); x1 = tx(x1); y1 = ty(y1); r0 *= FK; r1 *= FK;
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r + 0.3) continue;
        put(x, y, M(m, 0.55 - 0.42 * (px * 0.6 + py * 0.8) / (r || 1), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const RED = ramp("#4a0a28", "#c8262f", "#ffb49a");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const NVY = ramp("#0e0e2a", "#232e68", "#6480d0");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const PNK = ramp("#64184a", "#e46090", "#ffd6da");
  const SKN = ramp("#74342e", "#da8e64", "#ffe8ce");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.947, -0.473, 1.893);
  const air = f >= 8 && f < 40, u = air ? (f - 8) / 32 : 0;
  const sag = (air ? 0 : Math.sin(Math.PI * ((f + 8) % 48) / 16)) * 12;
  const h = air ? 48 * 4 * u * (1 - u) : -sag;
  const ang = air ? Math.PI * 2 * u * u * (3 - 2 * u) : 0, tuck = air ? Math.sin(Math.PI * u) : 0;
  const cx = 82, cy = 88 - h;
  for (const x of [28, 56, 108, 136]) {
    const d = x < 82 ? -1 : 1;
    part(() => cap(x, 124, x + d * 8, 146, 3.6, 3.6, MTL));
    part(() => ell(x + d * 8, 147, 6, 3.4, DRK));
  }
  part(() => ell(82, 126, 68, 17, tex(BLU, () => -0.22)));
  part(() => ell(82, 122, 68, 17, BLU), 0);
  for (let i = 0; i < 16; i++) {
    const q = i / 16 * Math.PI * 2 + 0.2;
    ell(82 + Math.cos(q) * 61, 122 + Math.sin(q) * 14, 2, 1.4, BLU[2]);
  }
  part(() => ell(82, 122, 54, 11.5, NVY[2]), OL);
  for (let i = 0; i < 28; i++) {
    const q = i / 28 * Math.PI * 2, r = q + 0.11;
    const p = (v, rx, ry) => [82 + Math.cos(v) * rx, 122 + Math.sin(v) * ry];
    trail([p(q, 54, 11.5), p(r, 46, 8.5), p(r + 0.11, 54, 11.5)], MTL[i & 1 ? 7 : 5]);
  }
  part(() => poly([[36, 122], [54, 115], [82, 113], [110, 115], [128, 122], [110, 128 + sag * 0.6], [82, 129 + sag], [54, 128 + sag * 0.6]], (L, x, y) => M(DRK, 0.32 - (y - 112) * 0.012 + ((x + y) % 7 === 0 ? 0.14 : 0), x, y)));
  trail([[46, 121], [64, 117 + sag * 0.3], [82, 116 + sag * 0.5]], DRK[6]);
  trail([[70, 123 + sag * 0.7], [82, 125 + sag * 0.8], [94, 123 + sag * 0.7]], RED[5], 2);
  const J = p => rot(p.map(([x, y]) => [cx + x, cy + y]), cx, cy, ang);
  const limb = (pts, r0, r1, m) => { const q = J(pts); for (let i = 1; i < q.length; i++) cap(...q[i - 1], ...q[i], r0, r1, m); };
  const lerp = (p, q) => [p[0] + (q[0] - p[0]) * tuck, p[1] + (q[1] - p[1]) * tuck];
  for (const d of [-1, 1]) {
    const knee = lerp([d * 7, 20], [d * 7 + 14, 5]), foot = lerp([d * 8, 33], [d * 4 + 6, 19]);
    part(() => limb([[d * 4, 7], knee, foot], 5.4, 4, NVY));
    part(() => ell(...J([foot])[0], 5.6, 4.4, RED));
  }
  part(() => poly(J([[-9, -11], [9, -11], [11, -6], [7, 8], [-7, 8], [-11, -6]]), (L, x, y) => M(RED, 0.72 - (x - cx) * 0.025, x, y)));
  trail(J([[-6, -9], [0, -4], [6, -9]]), GLD[6], 2);
  trail(J([[-3, -2], [2, 4]]), GLD[7], 2);
  part(() => poly(J([[-8, 7], [8, 7], [8, 12], [-8, 12]]), tex(NVY, () => 0.1)), 0);
  for (const d of [-1, 1]) {
    const elbow = lerp([d * 17, -10], [d * 6 + 10, -3]), hand = lerp([d * 21, -25 + sag * 1.7], [d * 2 + 15, 5]);
    part(() => limb([[d * 8, -8], elbow, hand], 3.6, 2.8, SKN));
    part(() => limb([[d * 8, -8], [(d * 8 + elbow[0]) / 2, (-8 + elbow[1]) / 2]], 4.4, 3.8, RED));
    part(() => ell(...J([hand])[0], 3.6, 3.6, SKN));
  }
  part(() => ell(...J([[0, -21]])[0], 11, 11, SKN));
  part(() => poly(J([[-12, -20], [-11, -29], [-3, -34], [7, -33], [12, -27], [12, -20], [7, -25], [2, -24], [-3, -27], [-8, -23]]), WOD));
  trail(J([[-6, -30], [1, -31], [7, -28]]), WOD[7]);
  for (const d of [-1, 1]) {
    ell(...J([[d * 4.5, -20]])[0], 1.8, 2.4, DRK[0]);
    gl(...J([[d * 4.5 - 1, -21]])[0], WHT[8]);
    ell(...J([[d * 7.5, -16]])[0], 2.2, 1.4, PNK[5]);
  }
  trail(J([[-3, -15], [0, -13.5], [3, -15]]), RED[2]);
  if (air && u > 0.1 && u < 0.92) {
    for (let j = 3; j < 34; j++) {
      const q = ang - j * 0.07 - 1.2;
      gl(cx + Math.cos(q) * 36, cy + Math.sin(q) * 36, CYN[j < 14 ? 6 : j < 24 ? 4 : 3]);
      if (j < 22) gl(cx + Math.cos(q) * 42, cy + Math.sin(q) * 42, CYN[4]);
    }
  }
  if (!air && sag > 4) for (const d of [-1, 1]) twinkle(82 + d * 66, 104, sag * 0.65, GLD);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return trampoline_flip_hi;
},
function(){
const crystal_prism_drop_hi = (() => {
  // 窓辺のしずくプリズム
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const RED = ramp("#4a0a28", "#c8262f", "#ffb49a");
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const GRN = ramp("#0c2e32", "#2e8a40", "#caf27e");
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const VIO = ramp("#2a1048", "#7e3cb4", "#eac0ff");
  const PNK = ramp("#64184a", "#e46090", "#ffd6da");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const TEA = ramp("#1e4a3c", "#7cb45e", "#eafcb4");
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.953, -1.429, 4.765);
  trail([[82, 4], [82, 18]], MTL[5], 2);
  part(() => ell(82, 24, 8.5, 8.5, GLD));
  part(() => ell(82, 24, 4, 4, DRK[1]), OL);
  const Y = [36, 61, 101, 128, 148], W0 = [1, 21, 42, 31, 1];
  const spin = t / (Math.PI * 2) * 2 * (Math.PI / 3);
  part(() => ell(82, 34, 8, 5, GLD));
  const hues = [CYN, CYN, BLU, CYN, VIO, CYN, BLU, TEA, CYN, PNK, BLU, CYN];
  part(() => {
    poly([[82, 36], [103, 61], [124, 101], [113, 128], [97, 142], [82, 148], [67, 142], [51, 128], [40, 101], [61, 61]], BLU[5]);
    for (let r = 0; r < 4; r++) {
      for (let k = -3; k < 3; k++) {
        const cl = v => Math.max(-Math.PI / 2, Math.min(Math.PI / 2, v));
        const base = spin + (r & 1) * Math.PI / 6;
        const a0 = cl(k * Math.PI / 3 + base), a1 = cl((k + 1) * Math.PI / 3 + base), am = cl((k + 0.5) * Math.PI / 3 + base);
        if (a1 - a0 < 0.02) continue;
        const P = (v, i) => [82 + W0[i] * Math.sin(v), Y[i]];
        const lit = Math.cos(am + 0.6) + (r < 2 ? 0.2 : -0.2);
        const hue = hues[((k + 3 + r * 5) % 12)];
        const grad = (b) => (L, x, y) => M(hue, b + (y - Y[r]) / (Y[r + 1] - Y[r]) * 0.22 - 0.1, x, y);
        poly([P(a0, r), P(a1, r), P(am, r + 1)], grad(0.52 + lit * 0.34));
        poly([P(am, r + 1), P(a1, r), P(a1, r + 1)], grad(0.3 + lit * 0.26));
        poly([P(a0, r), P(am, r + 1), P(a0, r + 1)], grad(0.42 + lit * 0.3));
        trail([P(a0, r), P(am, r + 1), P(a1, r)], lit > 0.2 ? CYN[7] : BLU[3]);
        trail([P(a0, r), P(a1, r)], lit > 0.5 ? CYN[8] : BLU[5]);
      }
    }
    trail([[64, 66], [53, 86], [47, 103]], WHT[8], 3);
    trail([[49, 110], [53, 119]], WHT[7], 2);
    trail([[96, 136], [108, 126], [115, 111]], CYN[7], 2);
  });
  [[24, 48, RED], [34, 96, ORG], [26, 136, GLD], [132, 138, GRN], [142, 94, CYN], [130, 48, VIO], [112, 22, PNK]].forEach(([x, y, m], i) => {
    const p = pulse((f + i * 7) % 24, 0, 6, 9, 17);
    if (p > 0.2) twinkle(x, y, 10 * p, m);
    else { gl(x, y, m[5]); gl(x + 1, y, m[5]); gl(x, y + 1, m[4]); gl(x + 1, y + 1, m[4]); }
  });
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return crystal_prism_drop_hi;
},
function(){
const irish_bouzouki_hi = (() => {
  // 涙型のブズーキ弦楽器
  const S = 164, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    x0 = tx(x0); y0 = ty(y0); x1 = tx(x1); y1 = ty(y1); r0 *= FK; r1 *= FK;
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r + 0.3) continue;
        put(x, y, M(m, 0.55 - 0.42 * (px * 0.6 + py * 0.8) / (r || 1), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const RED = ramp("#4a0a28", "#c8262f", "#ffb49a");
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const TAN = ramp("#5e3220", "#c48a46", "#fbe2a6");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const PNK = ramp("#64184a", "#e46090", "#ffd6da");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.928, -2.784, -2.784);
  const at = (u, v) => [48 + u * 0.707 + v * 0.707, 114 - u * 0.707 + v * 0.707];
  const uv = (x, y) => [((x - 48) - (y - 114)) * 0.707, ((x - 48) + (y - 114)) * 0.707];
  part(() => {
    const m = (L, x, y) => {
      const [u, v] = uv(x, y);
      return M(WOD, 0.3 + L * 0.34 + (Math.abs(((v + 80) % 10) - 5) < 0.8 ? -0.2 : 0) - v * 0.004, x, y);
    };
    ell(...at(2, 0), 38, 34, m, -0.785);
    poly([at(8, -33), at(52, -8), at(52, 8), at(8, 33)], m, 0.4);
  });
  part(() => {
    const top = tex(TAN, (x, y) => {
      const [u, v] = uv(x, y);
      return (noise(v * 0.7, u * 0.04) - 0.5) * 0.34 - u * 0.001;
    });
    ell(...at(2, 0), 31, 27.5, top, -0.785);
    poly([at(10, -25), at(48, -6), at(48, 6), at(10, 25)], top, 0.7);
  }, WOD[1]);
  part(() => ell(...at(25, 0), 13, 13, GLD), WOD[1]);
  part(() => ell(...at(25, 0), 10, 10, WOD[2]), GLD[2]);
  for (let k = 0; k < 18; k++) { const q = k * 0.349, p = at(25, 0); gl(p[0] + Math.cos(q) * 11.5, p[1] + Math.sin(q) * 11.5, k & 1 ? CYN[6] : PNK[6]); }
  part(() => ell(...at(25, 0), 7, 7, DRK[0]), 0);
  part(() => cap(...at(44, 0), ...at(105, 0), 6.5, 5.4, WOD));
  part(() => cap(...at(46, 0), ...at(104, 0), 4, 3.4, tex(DRK, () => -0.15)), 0);
  for (let u = 52; u < 103; u += 6.5) { line(...at(u, -4), ...at(u, 4), MTL[6]); }
  for (const u of [62, 75, 88]) ell(...at(u + 3, 0), 1.8, 1.8, WHT[7]);
  part(() => poly([at(104, -6), at(114, -8), at(128, -9), at(132, -4), at(132, 4), at(128, 9), at(114, 8), at(104, 6)], tex(WOD, (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.3)));
  for (const u of [111, 119, 126]) {
    for (const d of [-1, 1]) {
      part(() => cap(...at(u, d * 7), ...at(u, d * 13), 1.6, 1.6, MTL));
      part(() => ell(...at(u, d * 14.5), 3.8, 3.8, WHT));
      gl(...at(u, d * 5), MTL[8]);
    }
  }
  part(() => cap(...at(-9, -12), ...at(-9, 12), 3.4, 3.4, DRK));
  part(() => poly([at(-20, -8), at(-26, 0), at(-20, 8), at(-24, 0)], MTL));
  const beat = f % 12, amp = Math.max(0, 1 - beat / 10) * 3.6;
  for (const v of [-4.5, -1.5, 1.5, 4.5]) {
    const wob = Math.sin(f * 2.4 + v) * amp;
    const p = [at(-9, v), at(26, v + wob), at(60, v - wob * 0.4), at(112, v * 0.65)];
    trail(p.map(([x, y]) => [x + 1, y + 1]), WOD[1]);
    trail(p, v < 0 ? MTL[8] : GLD[7]);
  }
  const sv = -21 + 42 * (beat < 6 ? beat / 6 : (12 - beat) / 6);
  part(() => poly([at(18, sv - 8), at(27, sv - 8), at(33, sv - 4), at(23, sv + 10)], RED));
  trail([at(20, sv - 5), at(26, sv - 6)], RED[8]);
  const glow = pulse(beat, 1, 3, 5, 10);
  [[32, 58], [112, 118], [68, 150], [98, 90]].forEach(([x, y], i) => twinkle(x, y, glow * (i & 1 ? 7 : 10), GLD));
  for (let k = 0; k < 2; k++) {
    const q = ((f + k * 12) % 24) / 24, x = 118 + Math.sin(q * 6 + k) * 8 + k * 16, y = 140 - q * 56, m = k ? GLD : ORG;
    part(() => { ell(x, y, 6.4, 4.8, m, -0.3); line(x + 5, y - 1, x + 5, y - 19, m[5], 2); trail([[x + 6, y - 19], [x + 12, y - 14], [x + 11, y - 9]], m[6], 2); });
  }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return irish_bouzouki_hi;
},
function(){
const woven_rattan_sheet_hi = (() => {
  // 六つ目編みの籐シート
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const TAN = ramp("#5e3220", "#c48a46", "#fbe2a6");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.94, -1.41, 0);
  const sweep = -60 + f / 48 * 420;
  part(() => {
    for (let x = 16; x <= 147; x++) {
      const off = Math.sin(x / 26 + t) * 5, slope = Math.cos(x / 26 + t) * 0.12;
      for (let y = 10; y <= 153; y++) {
        const v = y - off;
        if (v < 22 || v > 141) continue;
        const dg = Math.abs(x + v - sweep);
        const sheen = (dg < 6 ? 0.34 : dg < 14 ? 0.18 : 0) + slope;
        let val = -1;
        if (x < 27 || x > 136 || v < 33 || v > 130) {
          const d = Math.min(x - 16, 147 - x, v - 22, 141 - v);
          const wrap = (x + Math.floor(v)) % 9;
          val = 0.3 + Math.sin(d / 11 * Math.PI) * 0.42 + (wrap < 2 ? -0.26 : wrap < 4 ? 0.1 : 0);
        } else {
          const ns = [[0, 1], [0.866, -0.5], [-0.866, -0.5]];
          let best = 99;
          for (let k = 0; k < 3; k++) {
            const raw = (x - 82) * ns[k][0] + (v - 82) * ns[k][1] + 7.6;
            const d = ((raw % 30) + 30) % 30 - 15;
            if (Math.abs(d) > 5.6) continue;
            const phase = (Math.floor((x + v * 0.5) / 16) + k) % 3;
            const pri = Math.abs(d) + phase * 0.8;
            if (pri >= best) continue;
            best = pri;
            const fiber = noise((x * ns[k][1] - v * ns[k][0]) * 0.08, raw * 0.9) - 0.5;
            val = 0.6 - d * 0.052 - phase * 0.09 + fiber * 0.26 - (Math.abs(d) > 4.4 ? 0.3 : 0);
          }
        }
        if (val >= 0) put(x, y, M(TAN, val + sheen, x, y));
      }
    }
  });
  const sx = sweep / 2;
  if (sx > 20 && sx < 144) twinkle(sx, sweep - sx + Math.sin(sx / 26 + t) * 5, 9, GLD);
  twinkle(148, 16, 9 * pulse(f, 20, 26, 28, 36), GLD);
  twinkle(16, 149, 7 * pulse(f, 34, 39, 41, 47), GLD);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return woven_rattan_sheet_hi;
}
]);
