window.pixelBatch("6071-iso",[
function(){
const solar_street_bench_iso = (() => {
  // 太陽光充電ベンチ（iso）12fps・48コマ
  const MODE = "iso", S = 80, K = 1, LO = 5, HI = 74, N = 48;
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

  // 2:1 等角投影（x=右下, y=左下, z=上）
  const p3 = (x, y, z = 0) => [40 + x - y, 42 + (x + y) / 2 - z];
  const quad = (a, mat, o) => F(Po(a.map(q => p3(...q))), mat, o);
  function box(x, y, z, w, d, h, r, o = {}) {
    const T = Po([p3(x, y, z + h), p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x, y + d, z + h)]);
    const L = Po([p3(x, y + d, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x, y + d, z)]);
    const Rr = Po([p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x + w, y, z)]);
    F(U(T, L, Rr), r[1], o);
    F(L, r[2], { w: 0 });
    F(T, r[3], { w: 0 });
    const a = p3(x, y + d, z + h), b = p3(x + w, y + d, z + h), c = p3(x + w, y, z + h);
    ln(a[0], a[1], b[0] - 1, b[1], r[4]);
    ln(b[0], b[1], c[0] - 1, c[1], r[4]);
  }
  // 縦の円柱（cx,by は底面の中心・画面座標）
  function Cy(cx, by, rx, h, ry = rx / 2) {
    return { x0: cx - rx, x1: cx + rx, y0: by - h - ry, y1: by + ry, f(x, y) {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return -1;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < by - h - e || y > by + e) return -1;
      return cl(0.6 - 0.46 * u - 0.12 * u * u, 0, 0.999);
    } };
  }
  function cyl(cx, by, rx, h, r, top, o) {
    F(Cy(cx, by, rx, h), r, o);
    F(E(cx, by - h, rx, rx / 2), top === undefined ? r[3] : top, { w: 1, ol: r[1] });
  }
  const P3 = a => a.map(q => p3(...q));
  const l3 = (a, b, c, n) => { const p = p3(...a), q = p3(...b); ln(p[0], p[1], q[0], q[1], c, n); };
  // 地面の多角形を高さ方向に押し出す
  function prism(base, z, h, r, o = {}) {
    let area = 0;
    base.forEach(([x, y], i) => { const b = base[(i + 1) % base.length]; area += x * b[1] - b[0] * y; });
    const top = Po(base.map(([x, y]) => p3(x, y, z + h))), sides = [];
    base.forEach(([x, y], i) => {
      const b = base[(i + 1) % base.length], nx = (area > 0 ? 1 : -1) * (b[1] - y), ny = (area > 0 ? -1 : 1) * (b[0] - x);
      if (nx + ny > 0) sides.push([Po([p3(x, y, z + h), p3(b[0], b[1], z + h), p3(b[0], b[1], z), p3(x, y, z)]), nx > ny]);
    });
    F(U(top, ...sides.map(s => s[0])), r[1], o);
    for (const [s, right] of sides) F(s, right ? r[1] : r[2], { w: 0 });
    F(top, r[3], { w: 0 });
  }
  // 平面図形を左面(k=0.5)や右面(k=-0.5)の向きに傾ける
  function sh(s, ox, oy, k = 0.5) {
    return { x0: ox + s.x0, x1: ox + s.x1, y0: oy + s.y0 + Math.min(k * s.x0, k * s.x1), y1: oy + s.y1 + Math.max(k * s.x0, k * s.x1), flat: s.flat,
      f: (x, y) => s.f(x - ox, y - oy - (x - ox) * k) };
  }
  // 傾けた平面図形に厚みを付ける
  function solid(s, ox, oy, depth, r, face, k = 0.5, o = {}) {
    const dir = k > 0 ? 1 : -1, copies = [];
    for (let d = depth; d >= 0; d--) copies.push(sh(s, ox + dir * d, oy - d / 2, k));
    F(U(...copies), r[1], o);
    F(sh(s, ox, oy, k), face === undefined ? r[3] : face, { w: 1, ol: r[2] });
  }

  function scene(t, ph) {
    box(-21, -11, -16, 42, 22, 3, SIL);
    for (const x of [-7, 7]) l3([x, -11, -13], [x, 11, -13], SIL[2]);
    F(E(13, 14, 6), GLD);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ph / 2;
      ln(13 + Math.cos(a) * 7.6, 14 + Math.sin(a) * 7.6, 13 + Math.cos(a) * 9, 14 + Math.sin(a) * 9, GLD[2]);
    }
    for (const x of [-18, 15]) { box(x, -9, -13, 3, 3, 24, SIL); }
    box(-20, -9, 0, 40, 2, 5, WOD);
    box(-20, -9, 8, 40, 2, 5, WOD);
    for (const x of [-18, 15]) box(x, 2, -13, 3, 4, 10, SIL);
    box(-20, -6, -3, 40, 14, 3, SIL);
    quad([[-18, -4, 0], [18, -4, 0], [18, 6, 0], [-18, 6, 0]], NAV[1], { w: 1, ol: NAV[0] });
    for (let x = -12; x < 18; x += 6) l3([x, -4, 0], [x, 5, 0], BLU[3]);
    for (const y of [-0.6, 2.8]) l3([-17, y, 0], [17, y, 0], BLU[2]);
    const gx = -26 + t * 1.4;
    F(cut(Po(P3([[gx, -4, 0], [gx + 5, -4, 0], [gx + 1, 6, 0], [gx - 4, 6, 0]])), Po(P3([[-18, -4, 0], [18, -4, 0], [18, 6, 0], [-18, 6, 0]]))), SKY, { w: 0 });
    for (let x = -16; x < 2; x += 3) l3([x, 8, -1], [x, 8, -2.4], SIL[1]);
    const on = t % 16 < 10, [a, c] = p3(16, 8, -1.5);
    F(E(a, c, 2.4, 2), on ? GRN[3] : GRN[1]);
    if (on) { dot(a - 1, c - 1, WHITE); spark(a + 7, c - 8, 2, GRN[3]); }
    if (t >= 10 && t < 30) { const [sx, sy] = p3(-18 + (t - 10) * 1.8, 1, 0); spark(sx, sy, t < 20 ? 3 : 2, GLD[3]); }
    ln(22, 17, 28 + Math.sin(ph) * 2, 23, GLD[3]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return solar_street_bench_iso;
},
function(){
const autumn_bamboo_stream_iso = (() => {
  // 紅葉浮かぶ竹の小川（iso）12fps・48コマ
  const MODE = "iso", S = 80, K = 1, LO = 5, HI = 74, N = 48;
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

  // 2:1 等角投影（x=右下, y=左下, z=上）
  const p3 = (x, y, z = 0) => [40 + x - y, 42 + (x + y) / 2 - z];
  const quad = (a, mat, o) => F(Po(a.map(q => p3(...q))), mat, o);
  function box(x, y, z, w, d, h, r, o = {}) {
    const T = Po([p3(x, y, z + h), p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x, y + d, z + h)]);
    const L = Po([p3(x, y + d, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x, y + d, z)]);
    const Rr = Po([p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x + w, y, z)]);
    F(U(T, L, Rr), r[1], o);
    F(L, r[2], { w: 0 });
    F(T, r[3], { w: 0 });
    const a = p3(x, y + d, z + h), b = p3(x + w, y + d, z + h), c = p3(x + w, y, z + h);
    ln(a[0], a[1], b[0] - 1, b[1], r[4]);
    ln(b[0], b[1], c[0] - 1, c[1], r[4]);
  }
  // 縦の円柱（cx,by は底面の中心・画面座標）
  function Cy(cx, by, rx, h, ry = rx / 2) {
    return { x0: cx - rx, x1: cx + rx, y0: by - h - ry, y1: by + ry, f(x, y) {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return -1;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < by - h - e || y > by + e) return -1;
      return cl(0.6 - 0.46 * u - 0.12 * u * u, 0, 0.999);
    } };
  }
  function cyl(cx, by, rx, h, r, top, o) {
    F(Cy(cx, by, rx, h), r, o);
    F(E(cx, by - h, rx, rx / 2), top === undefined ? r[3] : top, { w: 1, ol: r[1] });
  }
  const P3 = a => a.map(q => p3(...q));
  const l3 = (a, b, c, n) => { const p = p3(...a), q = p3(...b); ln(p[0], p[1], q[0], q[1], c, n); };
  // 地面の多角形を高さ方向に押し出す
  function prism(base, z, h, r, o = {}) {
    let area = 0;
    base.forEach(([x, y], i) => { const b = base[(i + 1) % base.length]; area += x * b[1] - b[0] * y; });
    const top = Po(base.map(([x, y]) => p3(x, y, z + h))), sides = [];
    base.forEach(([x, y], i) => {
      const b = base[(i + 1) % base.length], nx = (area > 0 ? 1 : -1) * (b[1] - y), ny = (area > 0 ? -1 : 1) * (b[0] - x);
      if (nx + ny > 0) sides.push([Po([p3(x, y, z + h), p3(b[0], b[1], z + h), p3(b[0], b[1], z), p3(x, y, z)]), nx > ny]);
    });
    F(U(top, ...sides.map(s => s[0])), r[1], o);
    for (const [s, right] of sides) F(s, right ? r[1] : r[2], { w: 0 });
    F(top, r[3], { w: 0 });
  }
  // 平面図形を左面(k=0.5)や右面(k=-0.5)の向きに傾ける
  function sh(s, ox, oy, k = 0.5) {
    return { x0: ox + s.x0, x1: ox + s.x1, y0: oy + s.y0 + Math.min(k * s.x0, k * s.x1), y1: oy + s.y1 + Math.max(k * s.x0, k * s.x1), flat: s.flat,
      f: (x, y) => s.f(x - ox, y - oy - (x - ox) * k) };
  }
  // 傾けた平面図形に厚みを付ける
  function solid(s, ox, oy, depth, r, face, k = 0.5, o = {}) {
    const dir = k > 0 ? 1 : -1, copies = [];
    for (let d = depth; d >= 0; d--) copies.push(sh(s, ox + dir * d, oy - d / 2, k));
    F(U(...copies), r[1], o);
    F(sh(s, ox, oy, k), face === undefined ? r[3] : face, { w: 1, ol: r[2] });
  }

  function scene(t, ph) {
    box(-17, -17, -18, 34, 34, 8, BRN);
    quad([[-17, -17, -10], [17, -17, -10], [17, 17, -10], [-17, 17, -10]], GRN[2], { w: 0 });
    for (let i = 0; i < 26; i++) { const [a, c] = p3((i * 13) % 32 - 16, (i * 7) % 32 - 16, -10); ln(a, c, a, c - 1.6, GRN[i % 2 ? 4 : 1]); }
    quad([[-7, -17, -10], [1, -17, -10], [3, -5, -10], [10, 4, -10], [11, 17, -10], [-3, 17, -10], [-2, 6, -10], [-7, -4, -10]], BLU, { w: 1, ol: BRN[1] });
    quad([[-3, 17, -10], [11, 17, -10], [11, 17, -18], [-3, 17, -18]], BLU.slice(1, 4), { w: 0 });
    for (let i = 0; i < 4; i++) { const x = -1 + i * 3.4; l3([x, 17, -10 - ((t + i * 3) % 8)], [x, 17, -12 - ((t + i * 3) % 8)], SKY[3]); }
    for (let i = 0; i < 9; i++) {
      const u = (i / 9 + t / 48) % 1, y = -15 + u * 30, x = (y < -5 ? -2 : y < 4 ? 1 : 4) + Math.sin(i * 2.3) * 3;
      l3([x - 1.6, y, -10], [x + 1.6, y, -10], i % 2 ? SKY[3] : SKY[1]);
    }
    const sw = Math.sin(ph * 2) * 1.4;
    for (const [x, y, z, rx, c] of [[-14, -9, 34, 2.4, LIM], [-12, -14, 30, 1.8, GRN], [11, -14, 34, 2.4, LIM], [14, -8, 27, 1.8, GRN], [-15, 3, 24, 2, GRN]]) {
      const [a, b] = p3(x, y, -10);
      F(Cy(a, b, rx, z, rx / 2), c);
      F(E(a, b - z, rx, rx / 2), c[4]);
      for (let v = 8; v < z; v += 9) { arc(a, b - v, rx, rx / 2, 0, Math.PI, c[0]); arc(a, b - v - 1, rx, rx / 2, 0, Math.PI, c[4]); }
    }
    [[22, 15, 0.5], [31, 11, -0.4], [52, 12, 2.6], [62, 23, 0.6], [13, 21, 2.5], [56, 30, 2.3], [13, 36, 0.3], [42, 9, 0.2]].forEach(([x, y, a], i) => {
      F(E(x + sw * (i % 2 ? 1 : -1), y, 6, 2, a + sw * 0.08), i % 3 ? LIM : GRN);
    });
    const maple = (x, y, r, a, c) => {
      const p = [];
      for (let i = 0; i < 10; i++) { const q = a + i * TAU / 10, k = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(q) * k, y + Math.sin(q) * k * 0.6]); }
      F(Po(p), c);
      dot(x, y, c[4]);
    };
    for (let i = 0; i < 3; i++) {
      const u = (i / 3 + t / 48) % 1, y = -13 + u * 28, x = (y < -5 ? -2 : y < 4 ? 1 : 4) + Math.sin(u * 8 + i) * 2;
      const [a, b] = p3(x, y, -10);
      maple(a, b, 3.6 + u * 1.4, ph + i * 2, i === 1 ? ORG : RED);
    }
    for (const [x, y, r] of [[-9, 8, 4.4], [13, -2, 3.6], [-10, -6, 3], [15, 12, 3], [-6, 15, 2.6]]) {
      const [a, b] = p3(x, y, -10);
      F(E(a, b - 1.4, r, r * 0.68), SIL);
    }
    maple(20 + Math.sin(ph) * 2, 42 + Math.cos(ph * 2) * 2, 3.4, ph, RED);
    maple(63, 40 + Math.sin(ph) * 2, 3, -ph, ORG);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return autumn_bamboo_stream_iso;
},
function(){
const sticky_tar_pit_iso = (() => {
  // 泡立つ黒いタール沼（iso）12fps・48コマ
  const MODE = "iso", S = 80, K = 1, LO = 5, HI = 74, N = 48;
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

  // 2:1 等角投影（x=右下, y=左下, z=上）
  const p3 = (x, y, z = 0) => [40 + x - y, 42 + (x + y) / 2 - z];
  const quad = (a, mat, o) => F(Po(a.map(q => p3(...q))), mat, o);
  function box(x, y, z, w, d, h, r, o = {}) {
    const T = Po([p3(x, y, z + h), p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x, y + d, z + h)]);
    const L = Po([p3(x, y + d, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x, y + d, z)]);
    const Rr = Po([p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x + w, y, z)]);
    F(U(T, L, Rr), r[1], o);
    F(L, r[2], { w: 0 });
    F(T, r[3], { w: 0 });
    const a = p3(x, y + d, z + h), b = p3(x + w, y + d, z + h), c = p3(x + w, y, z + h);
    ln(a[0], a[1], b[0] - 1, b[1], r[4]);
    ln(b[0], b[1], c[0] - 1, c[1], r[4]);
  }
  // 縦の円柱（cx,by は底面の中心・画面座標）
  function Cy(cx, by, rx, h, ry = rx / 2) {
    return { x0: cx - rx, x1: cx + rx, y0: by - h - ry, y1: by + ry, f(x, y) {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return -1;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < by - h - e || y > by + e) return -1;
      return cl(0.6 - 0.46 * u - 0.12 * u * u, 0, 0.999);
    } };
  }
  function cyl(cx, by, rx, h, r, top, o) {
    F(Cy(cx, by, rx, h), r, o);
    F(E(cx, by - h, rx, rx / 2), top === undefined ? r[3] : top, { w: 1, ol: r[1] });
  }
  const P3 = a => a.map(q => p3(...q));
  const l3 = (a, b, c, n) => { const p = p3(...a), q = p3(...b); ln(p[0], p[1], q[0], q[1], c, n); };
  // 地面の多角形を高さ方向に押し出す
  function prism(base, z, h, r, o = {}) {
    let area = 0;
    base.forEach(([x, y], i) => { const b = base[(i + 1) % base.length]; area += x * b[1] - b[0] * y; });
    const top = Po(base.map(([x, y]) => p3(x, y, z + h))), sides = [];
    base.forEach(([x, y], i) => {
      const b = base[(i + 1) % base.length], nx = (area > 0 ? 1 : -1) * (b[1] - y), ny = (area > 0 ? -1 : 1) * (b[0] - x);
      if (nx + ny > 0) sides.push([Po([p3(x, y, z + h), p3(b[0], b[1], z + h), p3(b[0], b[1], z), p3(x, y, z)]), nx > ny]);
    });
    F(U(top, ...sides.map(s => s[0])), r[1], o);
    for (const [s, right] of sides) F(s, right ? r[1] : r[2], { w: 0 });
    F(top, r[3], { w: 0 });
  }
  // 平面図形を左面(k=0.5)や右面(k=-0.5)の向きに傾ける
  function sh(s, ox, oy, k = 0.5) {
    return { x0: ox + s.x0, x1: ox + s.x1, y0: oy + s.y0 + Math.min(k * s.x0, k * s.x1), y1: oy + s.y1 + Math.max(k * s.x0, k * s.x1), flat: s.flat,
      f: (x, y) => s.f(x - ox, y - oy - (x - ox) * k) };
  }
  // 傾けた平面図形に厚みを付ける
  function solid(s, ox, oy, depth, r, face, k = 0.5, o = {}) {
    const dir = k > 0 ? 1 : -1, copies = [];
    for (let d = depth; d >= 0; d--) copies.push(sh(s, ox + dir * d, oy - d / 2, k));
    F(U(...copies), r[1], o);
    F(sh(s, ox, oy, k), face === undefined ? r[3] : face, { w: 1, ol: r[2] });
  }

  function scene(t, ph) {
    const tar = ramp("120a1a 22132e 352046 4e3064 8a66b0");
    F(Cy(40, 49, 33, 9), BRN);
    F(E(40, 40, 33, 16.5), BRN, { w: 1, ol: BRN[1] });
    F(E(40, 41, 27, 13.4), tar[2], { w: 1, ol: BRN[0] });
    F(E(40, 42.4, 25, 11.6), tar[1], { w: 0 });
    arc(40, 41, 23.4, 11.4, 3.5, 4.9, tar[4]);
    for (let i = 0; i < 3; i++) {
      const u = (t / 48 + i / 3) % 1;
      arc(40, 42, 6 + u * 17, 3 + u * 8, i * 2, i * 2 + 2.6, tar[3]);
    }
    for (const [x, y, rx, c] of [[18, 29, 5.4, SIL], [61, 29, 6, BRN], [40, 25, 4.4, SIL]]) { F(E(x, y, rx, rx * 0.7), c); dot(x - 2, y - 2, c[4], 2); }
    F(C(54, 36, 62, 15, 1.8, 1.2), WOD);
    F(C(58, 25, 67, 21, 1.2, 0.9), WOD);
    F(E(54, 36, 5, 2), tar[3]);
    [[30, 44, 10, 0], [52, 47, 7, 17], [43, 35, 5.4, 33]].forEach(([x, y, r, off]) => {
      const u = ((t + off) % 48) / 48;
      if (u < 0.72) {
        const k = r * (0.3 + 0.7 * u / 0.72);
        F(E(x, y + 1, k * 1.25, k * 0.6), tar[0]);
        F(cut(E(x, y - k * 0.25, k, k * 0.95), R(x - k, y - k * 1.3, k * 2, k * 1.45)), tar);
        F(E(x - k * 0.4, y - k * 0.65, k * 0.24, k * 0.17, -0.6), tar[4], { w: 0 });
        dot(x - k * 0.45, y - k * 0.7, WHITE);
      } else {
        const q = (u - 0.72) / 0.28;
        arc(x, y, r * (0.8 + q * 0.7), r * (0.4 + q * 0.35), 0, TAU, tar[4]);
        for (let j = 0; j < 5; j++) {
          const a = Math.PI + j * Math.PI / 4;
          F(E(x + Math.cos(a) * r * (0.6 + q), y + Math.sin(a) * r * (0.7 + q * 0.6) + q * q * 6, 1.6 - q * 0.6), tar);
        }
      }
    });
    for (const [x, y, rx, c] of [[9, 45, 4.6, SIL], [20, 57, 5.6, BRN], [38, 59, 4, SIL], [57, 56, 6, SIL], [70, 44, 4.4, BRN]]) {
      F(E(x, y + 1.6, rx, rx * 0.6), c[1]);
      F(E(x, y, rx, rx * 0.7), c);
      dot(x - rx * 0.4, y - rx * 0.4, c[4], 2);
    }
    for (let i = 0; i < 2; i++) {
      const u = (t / 24 + i / 2) % 1, x = 26 + i * 24;
      path([[x, 26 - u * 13], [x + 2, 23 - u * 13], [x - 1, 20 - u * 13], [x + 1, 17 - u * 13]], PUR[2]);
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
return sticky_tar_pit_iso;
},
function(){
const beret_pompon_iso = (() => {
  // ぽんぽん付きベレー帽（iso）12fps・48コマ
  const MODE = "iso", S = 80, K = 1, LO = 5, HI = 74, N = 48;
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

  // 2:1 等角投影（x=右下, y=左下, z=上）
  const p3 = (x, y, z = 0) => [40 + x - y, 42 + (x + y) / 2 - z];
  const quad = (a, mat, o) => F(Po(a.map(q => p3(...q))), mat, o);
  function box(x, y, z, w, d, h, r, o = {}) {
    const T = Po([p3(x, y, z + h), p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x, y + d, z + h)]);
    const L = Po([p3(x, y + d, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x, y + d, z)]);
    const Rr = Po([p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x + w, y, z)]);
    F(U(T, L, Rr), r[1], o);
    F(L, r[2], { w: 0 });
    F(T, r[3], { w: 0 });
    const a = p3(x, y + d, z + h), b = p3(x + w, y + d, z + h), c = p3(x + w, y, z + h);
    ln(a[0], a[1], b[0] - 1, b[1], r[4]);
    ln(b[0], b[1], c[0] - 1, c[1], r[4]);
  }
  // 縦の円柱（cx,by は底面の中心・画面座標）
  function Cy(cx, by, rx, h, ry = rx / 2) {
    return { x0: cx - rx, x1: cx + rx, y0: by - h - ry, y1: by + ry, f(x, y) {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return -1;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < by - h - e || y > by + e) return -1;
      return cl(0.6 - 0.46 * u - 0.12 * u * u, 0, 0.999);
    } };
  }
  function cyl(cx, by, rx, h, r, top, o) {
    F(Cy(cx, by, rx, h), r, o);
    F(E(cx, by - h, rx, rx / 2), top === undefined ? r[3] : top, { w: 1, ol: r[1] });
  }
  const P3 = a => a.map(q => p3(...q));
  const l3 = (a, b, c, n) => { const p = p3(...a), q = p3(...b); ln(p[0], p[1], q[0], q[1], c, n); };
  // 地面の多角形を高さ方向に押し出す
  function prism(base, z, h, r, o = {}) {
    let area = 0;
    base.forEach(([x, y], i) => { const b = base[(i + 1) % base.length]; area += x * b[1] - b[0] * y; });
    const top = Po(base.map(([x, y]) => p3(x, y, z + h))), sides = [];
    base.forEach(([x, y], i) => {
      const b = base[(i + 1) % base.length], nx = (area > 0 ? 1 : -1) * (b[1] - y), ny = (area > 0 ? -1 : 1) * (b[0] - x);
      if (nx + ny > 0) sides.push([Po([p3(x, y, z + h), p3(b[0], b[1], z + h), p3(b[0], b[1], z), p3(x, y, z)]), nx > ny]);
    });
    F(U(top, ...sides.map(s => s[0])), r[1], o);
    for (const [s, right] of sides) F(s, right ? r[1] : r[2], { w: 0 });
    F(top, r[3], { w: 0 });
  }
  // 平面図形を左面(k=0.5)や右面(k=-0.5)の向きに傾ける
  function sh(s, ox, oy, k = 0.5) {
    return { x0: ox + s.x0, x1: ox + s.x1, y0: oy + s.y0 + Math.min(k * s.x0, k * s.x1), y1: oy + s.y1 + Math.max(k * s.x0, k * s.x1), flat: s.flat,
      f: (x, y) => s.f(x - ox, y - oy - (x - ox) * k) };
  }
  // 傾けた平面図形に厚みを付ける
  function solid(s, ox, oy, depth, r, face, k = 0.5, o = {}) {
    const dir = k > 0 ? 1 : -1, copies = [];
    for (let d = depth; d >= 0; d--) copies.push(sh(s, ox + dir * d, oy - d / 2, k));
    F(U(...copies), r[1], o);
    F(sh(s, ox, oy, k), face === undefined ? r[3] : face, { w: 1, ol: r[2] });
  }

  function scene(t, ph) {
    F(Cy(40, 70, 14, 3.6), BRN);
    F(E(40, 66.4, 14, 7), WOD);
    F(Cy(40, 66, 3.6, 17), WOD);
    F(E(40, 50, 9, 6), WOD.slice(0, 4));
    const s = Math.sin(ph * 2) * 2.2;
    F(Cy(40, 49, 20, 7), DRK.slice(0, 4));
    for (let x = 23; x < 58; x += 4) ln(x, 45 + (1 - ((x - 40) / 20) ** 2) * 8, x, 49 + (1 - ((x - 40) / 20) ** 2) * 8, DRK[3]);
    F(U(E(40, 37, 31, 16, -0.08), Cy(40, 43, 21, 4)), WIN);
    F(E(38, 33.4, 26, 11.4, -0.08), WIN.slice(1), { w: 1, ol: WIN[1] });
    arc(38, 33.4, 21, 8.6, 3.5, 4.6, WIN[4], 2);
    for (const a of [0.5, 1.4, 2.3, -2.3, -0.8]) path(bz([39, 28], [39 + Math.cos(a) * 16, 30 + Math.sin(a) * 6], [39 + Math.cos(a) * 25, 34 + Math.sin(a) * 11], 6), WIN[1]);
    F(E(39, 27.6, 4, 2), WIN[1], { w: 0 });
    F(C(39, 27, 39 + s * 0.8, 20, 1.8), WIN);
    F(E(39 + s, 15, 9, 8.6), WIN[2]);
    for (const [x, y] of [[-6, -3], [-2, -6], [4, -5], [7, 0], [4, 5], [-3, 6], [-7, 2], [0, 0], [-3, -2], [3, 2]]) F(E(39 + s + x, 15 + y, 3), WIN, { w: 0 });
    for (const [x, y] of [[-4, -5], [-6, 0], [-1, -3], [2, -7]]) dot(39 + s + x, 15 + y, WIN[4], 2);
    const star = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 2.8 : 6.2; star.push([Math.cos(a) * r, Math.sin(a) * r]); }
    F(sh(Po(star), 55, 38, -0.3), GLD);
    F(E(55, 38, 1.7), GLD[4], { w: 0 });
    if (t % 24 < 12) spark(61, 31, t % 24 < 6 ? 4 : 2);
    if (t >= 30 && t < 40) spark(16, 24, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return beret_pompon_iso;
},
function(){
const plum_soda_float_iso = (() => {
  // 梅ソーダフロート（iso）12fps・48コマ
  const MODE = "iso", S = 80, K = 1, LO = 5, HI = 74, N = 48;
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

  // 2:1 等角投影（x=右下, y=左下, z=上）
  const p3 = (x, y, z = 0) => [40 + x - y, 42 + (x + y) / 2 - z];
  const quad = (a, mat, o) => F(Po(a.map(q => p3(...q))), mat, o);
  function box(x, y, z, w, d, h, r, o = {}) {
    const T = Po([p3(x, y, z + h), p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x, y + d, z + h)]);
    const L = Po([p3(x, y + d, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x, y + d, z)]);
    const Rr = Po([p3(x + w, y, z + h), p3(x + w, y + d, z + h), p3(x + w, y + d, z), p3(x + w, y, z)]);
    F(U(T, L, Rr), r[1], o);
    F(L, r[2], { w: 0 });
    F(T, r[3], { w: 0 });
    const a = p3(x, y + d, z + h), b = p3(x + w, y + d, z + h), c = p3(x + w, y, z + h);
    ln(a[0], a[1], b[0] - 1, b[1], r[4]);
    ln(b[0], b[1], c[0] - 1, c[1], r[4]);
  }
  // 縦の円柱（cx,by は底面の中心・画面座標）
  function Cy(cx, by, rx, h, ry = rx / 2) {
    return { x0: cx - rx, x1: cx + rx, y0: by - h - ry, y1: by + ry, f(x, y) {
      const u = (x - cx) / rx;
      if (u < -1 || u > 1) return -1;
      const e = ry * Math.sqrt(1 - u * u);
      if (y < by - h - e || y > by + e) return -1;
      return cl(0.6 - 0.46 * u - 0.12 * u * u, 0, 0.999);
    } };
  }
  function cyl(cx, by, rx, h, r, top, o) {
    F(Cy(cx, by, rx, h), r, o);
    F(E(cx, by - h, rx, rx / 2), top === undefined ? r[3] : top, { w: 1, ol: r[1] });
  }
  const P3 = a => a.map(q => p3(...q));
  const l3 = (a, b, c, n) => { const p = p3(...a), q = p3(...b); ln(p[0], p[1], q[0], q[1], c, n); };
  // 地面の多角形を高さ方向に押し出す
  function prism(base, z, h, r, o = {}) {
    let area = 0;
    base.forEach(([x, y], i) => { const b = base[(i + 1) % base.length]; area += x * b[1] - b[0] * y; });
    const top = Po(base.map(([x, y]) => p3(x, y, z + h))), sides = [];
    base.forEach(([x, y], i) => {
      const b = base[(i + 1) % base.length], nx = (area > 0 ? 1 : -1) * (b[1] - y), ny = (area > 0 ? -1 : 1) * (b[0] - x);
      if (nx + ny > 0) sides.push([Po([p3(x, y, z + h), p3(b[0], b[1], z + h), p3(b[0], b[1], z), p3(x, y, z)]), nx > ny]);
    });
    F(U(top, ...sides.map(s => s[0])), r[1], o);
    for (const [s, right] of sides) F(s, right ? r[1] : r[2], { w: 0 });
    F(top, r[3], { w: 0 });
  }
  // 平面図形を左面(k=0.5)や右面(k=-0.5)の向きに傾ける
  function sh(s, ox, oy, k = 0.5) {
    return { x0: ox + s.x0, x1: ox + s.x1, y0: oy + s.y0 + Math.min(k * s.x0, k * s.x1), y1: oy + s.y1 + Math.max(k * s.x0, k * s.x1), flat: s.flat,
      f: (x, y) => s.f(x - ox, y - oy - (x - ox) * k) };
  }
  // 傾けた平面図形に厚みを付ける
  function solid(s, ox, oy, depth, r, face, k = 0.5, o = {}) {
    const dir = k > 0 ? 1 : -1, copies = [];
    for (let d = depth; d >= 0; d--) copies.push(sh(s, ox + dir * d, oy - d / 2, k));
    F(U(...copies), r[1], o);
    F(sh(s, ox, oy, k), face === undefined ? r[3] : face, { w: 1, ol: r[2] });
  }

  function scene(t, ph) {
    box(-15, -15, -22, 30, 30, 3, WOD);
    quad([[-11, -11, -19], [11, -11, -19], [11, 11, -19], [-11, 11, -19]], WOD[2], { w: 1, ol: WOD[1] });
    F(C(46, 40, 61, 9, 2.4), RED);
    for (let i = 0; i < 4; i++) ln(52 + i * 2.2, 28 - i * 5, 56 + i * 2.2, 27 - i * 5, WHITE, 2);
    const glass = U(Cy(40, 59, 14.5, 3), Po([[22.5, 29], [57.5, 29], [54.5, 59], [25.5, 59]]));
    F(glass, SKY.slice(1));
    const soda = U(Cy(40, 57, 13, 2), Po([[25, 33], [55, 33], [53, 56], [27, 56]]));
    F(soda, AMB, { w: 0 });
    F(E(40, 33, 15, 7), AMB[3], { w: 1, ol: AMB[1] });
    F(E(40, 33, 12, 5.2), AMB[4], { w: 0 });
    for (const [x, y, r] of [[33, 51, 6.6], [47, 54, 5.8], [46, 42, 4.8]]) {
      const b = Math.sin(ph * 2 + x) * 1.1;
      F(E(x, y + b, r), LIM, { ol: AMB[1] });
      arc(x + 1, y + b, r * 0.45, r * 0.7, -1.2, 1.2, LIM[1]);
      dot(x - r * 0.4, y + b - r * 0.5, WHITE, 2);
    }
    for (const [x, y] of [[31, 40], [38, 45]]) {
      const b = Math.sin(ph * 2 + y) * 1.4, yy = y + b;
      F(U(Po([[x, yy - 4], [x + 5, yy - 1.5], [x, yy + 1], [x - 5, yy - 1.5]]), Po([[x - 5, yy - 1.5], [x, yy + 1], [x, yy + 6], [x - 5, yy + 3.5]]), Po([[x, yy + 1], [x + 5, yy - 1.5], [x + 5, yy + 3.5], [x, yy + 6]])), SKY[2], { ol: AMB[1] });
      F(Po([[x, yy - 4], [x + 5, yy - 1.5], [x, yy + 1], [x - 5, yy - 1.5]]), SKY[4], { w: 0 });
      F(Po([[x - 5, yy - 1.5], [x, yy + 1], [x, yy + 6], [x - 5, yy + 3.5]]), SKY[3], { w: 0 });
    }
    for (let i = 0; i < 14; i++) {
      const u = (i * 0.618 + t / 24 * (1 + i % 2)) % 1, x = 29 + (i * 17) % 23 + Math.sin(u * 8 + i) * 1.2;
      dot(x, 57 - u * 21, i % 3 ? GLD[4] : WHITE, i % 5 ? 1 : 2);
    }
    ln(26, 36, 28, 56, WHITE, 2);
    arc(40, 29, 17.5, 8.6, 0.05, Math.PI - 0.05, SKY[4]);
    F(U(E(38, 22, 12, 10), E(29, 29, 5, 3.4), E(36, 33, 6, 3.4), E(45, 32, 5.4, 3.4), E(50, 29, 4, 3)), CRM);
    F(E(36, 19, 8.6, 6.6), CRM[4], { w: 0 });
    for (const [x, y] of [[31, 25], [41, 17], [46, 24], [35, 14]]) dot(x, y, CRM[2], 2);
    F(E(45, 14, 3.4), RED);
    path([[45, 11], [47, 7], [50, 7]], GRN[1]);
    dot(44, 13, WHITE);
    if (t % 24 < 10) spark(16, 16, t % 24 < 5 ? 3 : 2);
    if ((t + 12) % 24 < 10) spark(66, 46, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return plum_soda_float_iso;
},
function(){
const wooden_spinning_top_iso = (() => {
  // 彩り独楽のコマ回し
  const S = 80, N = 48;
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
  function dot(x, y, m) { x = Math.round(tx(x)); y = Math.round(ty(y)); put(x, y, M(m, 0.7, x, y)); }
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
  function cyl(cx, cy, r0, r1, h, m, top, q = 0.5) {
    const sx = tx(cx), sy = ty(cy), sh = Math.round(h * FK);
    for (let k = 0; k <= sh; k++) {
      const r = (r0 + (r1 - r0) * k / (sh || 1)) * FK;
      for (let x = Math.ceil(sx - r); x <= Math.floor(sx + r); x++) {
        const u = (x - sx) / r, y = Math.round(sy - k + q * r * Math.sqrt(Math.max(0, 1 - u * u)));
        const L = 0.68 - 0.4 * u - 0.22 * u * u;
        put(x, y, M(m, L, x, y));
        put(x, y - 1, M(m, L, x, y - 1));
      }
    }
    if (top) ell(cx, cy - h, r1, r1 * q, top);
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  const scene = function (f, t) {
  const lean = 0.15 * Math.sin(t), wob = Math.cos(t) * 1.5;
  const X = h => 40 + lean * h, Y = h => 68 - h + wob * h / 44;
  part(() => poly([[X(0), Y(0) + 4], [X(5) - 3, Y(5)], [X(5) + 3, Y(5)]], "234W"));
  part(() => {
    for (let h = 4; h <= 34; h++) {
      const r = h < 24 ? 3 + (h - 4) * 1.25 : h < 30 ? 28 : 28 - (h - 30) * 0.8;
      const band = h < 9 ? "fghij" : h < 15 ? "mnopp" : h < 21 ? "abcde" : h < 26 ? "ABCDE" : h < 31 ? "mnopp" : "abcde";
      ell(X(h), Y(h), r, r * 0.5, (L, x, y) => {
        const u = Math.max(-1, Math.min(1, (x - tx(X(h))) / (r * FK)));
        let k = u < -0.6 ? 3 : u < 0.2 ? 2 : u < 0.68 ? 1 : 0;
        if (Math.floor((Math.asin(u) + t * 6 + h * 0.05) / (Math.PI / 4)) & 1) k++;
        return band.charCodeAt(Math.min(4, k));
      });
    }
  });
  const h = 35;
  part(() => ell(X(h), Y(h), 24, 12, (L, x, y) => {
    const dx = x - tx(X(h)), dy = (y - ty(Y(h))) * 2, d = Math.hypot(dx, dy) / FK;
    const sec = Math.floor((Math.atan2(dy, dx) + t * 6 + 20) / (Math.PI / 4)) & 1;
    const band = d > 19 ? "de" : d > 14 ? "op" : d > 9 ? "CD" : "hi";
    return band.charCodeAt(sec);
  }), "K");
  part(() => cyl(X(36), Y(36), 3.4, 3, 10, "ghij"));
  part(() => cyl(X(46), Y(46), 5, 5, 3, "abcd", "e"));
  dot(X(49) - 2, Y(49) - 1, "W");
  for (const d of [-1, 1]) {
    for (let i = 0; i < 22; i++) {
      if ((i + f * 2 * d + 96) % 11 > 5) continue;
      const q = d > 0 ? -0.5 + i * 0.05 : Math.PI - 0.55 + i * 0.05;
      gl(40 + Math.cos(q) * 34, Y(28) + Math.sin(q) * 17, "8");
    }
  }
  [[11, 20], [68, 24], [62, 66], [16, 62]].forEach(([x, y], i) => spark(x, y, Math.round(pulse((f + i * 12) % 48, 0, 4, 6, 12) * 3), "o", "W"));
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return wooden_spinning_top_iso;
},
function(){
const trampoline_flip_iso = (() => {
  // トランポリンの宙返り
  const S = 80, N = 48;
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
  function dot(x, y, m) { x = Math.round(tx(x)); y = Math.round(ty(y)); put(x, y, M(m, 0.7, x, y)); }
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
  function cyl(cx, cy, r0, r1, h, m, top, q = 0.5) {
    const sx = tx(cx), sy = ty(cy), sh = Math.round(h * FK);
    for (let k = 0; k <= sh; k++) {
      const r = (r0 + (r1 - r0) * k / (sh || 1)) * FK;
      for (let x = Math.ceil(sx - r); x <= Math.floor(sx + r); x++) {
        const u = (x - sx) / r, y = Math.round(sy - k + q * r * Math.sqrt(Math.max(0, 1 - u * u)));
        const L = 0.68 - 0.4 * u - 0.22 * u * u;
        put(x, y, M(m, L, x, y));
        put(x, y - 1, M(m, L, x, y - 1));
      }
    }
    if (top) ell(cx, cy - h, r1, r1 * q, top);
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  const scene = function (f, t) {
  fit(0.871, -0.435, -0.435);
  const air = f >= 8 && f < 40, u = air ? (f - 8) / 32 : 0;
  const sag = (air ? 0 : Math.sin(Math.PI * ((f + 8) % 48) / 16)) * 5;
  const h = air ? 24 * 4 * u * (1 - u) : -sag;
  const ang = air ? Math.PI * 2 * u * u * (3 - 2 * u) : 0, tuck = air ? Math.sin(Math.PI * u) : 0;
  const cx = 40, cy = 40 - h;
  const leg = (x, y) => part(() => { cyl(x, y + 10, 1.8, 1.8, 10, "1234"); ell(x, y + 10, 3, 1.8, "12"); });
  leg(40, 41); leg(14, 56); leg(66, 56);
  part(() => cyl(40, 57, 31, 31, 3, "AABC", "BCD"));
  leg(40, 67);
  part(() => ell(40, 54, 31, 15.5, "ABCD"), "K");
  part(() => ell(40, 54, 24, 11.5, "K"), "4");
  for (let i = 0; i < 20; i++) {
    const q = i / 20 * Math.PI * 2;
    line(40 + Math.cos(q) * 25, 54 + Math.sin(q) * 12, 40 + Math.cos(q) * 28, 54 + Math.sin(q) * 13.6, i & 1 ? "4" : "3");
  }
  ell(40, 54 + sag * 0.6, 12 - sag * 0.4, 5, sag > 2 ? "!" : "1");
  ell(40, 54 + sag * 0.8, 8 - sag * 0.4, 3, "K");
  const J = p => rot(p.map(([x, y]) => [cx + x, cy + y]), cx, cy, ang);
  const limb = (pts, r, m) => { const q = J(pts); for (let i = 1; i < q.length; i++) cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r, r, m); };
  const lerp = (p, q) => [p[0] + (q[0] - p[0]) * tuck, p[1] + (q[1] - p[1]) * tuck];
  for (const d of [1, -1]) {
    const zz = d > 0 ? -1.5 : 0.5;
    part(() => {
      const knee = lerp([d * 3.5, 9 + zz], [d * 2 + 7, 1 + zz]), foot = lerp([d * 4, 15 + zz], [d * 2 + 3, 8 + zz]);
      limb([[d * 2.5, 3], knee, foot], 2.4, "ABCD");
      const q = J([foot]); ell(q[0][0] - 0.5, q[0][1], 2.8, 2.4, "abc");
    });
  }
  part(() => poly(J([[0, -6], [6, -3], [4, 5], [0, 7]]), "abc", 0.3));
  part(() => poly(J([[0, -6], [-5, -4], [-4, 5], [0, 7]]), "cde", 0.7), 0);
  trail(J([[-3, -3], [0, 1], [4, -2]]), "p");
  for (const d of [1, -1]) {
    part(() => {
      const elbow = lerp([d * 8, -5], [d * 3 + 6, -1]), hand = lerp([d * 11, -11 + sag * 1.4], [d + 8, 3]);
      limb([[d * 4, -3], elbow, hand], 1.8, "LMNO");
    });
  }
  part(() => {
    const [p] = J([[0, -11]]); ell(p[0], p[1], 5.4, 5.4, "MNO");
    poly(J([[-6, -11], [-4, -17], [3, -17], [7, -13], [6, -8], [3, -13], [-2, -13]]), "fghi");
    const e = J([[-3, -10], [1, -10], [-1, -8]]);
    dot(e[0][0], e[0][1], "K"); dot(e[1][0], e[1][1], "K"); dot(e[2][0], e[2][1], "c");
  });
  if (air && u > 0.1 && u < 0.92) for (let j = 2; j < 18; j++) {
    const q = ang - j * 0.13 - 1.2;
    if (j % 3) gl(cx + Math.cos(q) * 19, cy + Math.sin(q) * 19, j < 9 ? "C" : "D");
  }
  if (!air && sag > 2) for (const d of [-1, 1]) spark(40 + d * 33, 44, 2, "o", "p");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return trampoline_flip_iso;
},
function(){
const crystal_prism_drop_iso = (() => {
  // 窓辺のしずくプリズム
  const S = 80, N = 48;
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
  function dot(x, y, m) { x = Math.round(tx(x)); y = Math.round(ty(y)); put(x, y, M(m, 0.7, x, y)); }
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
  function cyl(cx, cy, r0, r1, h, m, top, q = 0.5) {
    const sx = tx(cx), sy = ty(cy), sh = Math.round(h * FK);
    for (let k = 0; k <= sh; k++) {
      const r = (r0 + (r1 - r0) * k / (sh || 1)) * FK;
      for (let x = Math.ceil(sx - r); x <= Math.floor(sx + r); x++) {
        const u = (x - sx) / r, y = Math.round(sy - k + q * r * Math.sqrt(Math.max(0, 1 - u * u)));
        const L = 0.68 - 0.4 * u - 0.22 * u * u;
        put(x, y, M(m, L, x, y));
        put(x, y - 1, M(m, L, x, y - 1));
      }
    }
    if (top) ell(cx, cy - h, r1, r1 * q, top);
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  const scene = function (f, t) {
  fit(0.93, -0.93, 0.93);
  trail([[40, 3], [40, 11]], "3");
  part(() => { ell(40, 12, 4.5, 3, "mnop"); });
  ell(40, 12, 2, 1, "K");
  part(() => cyl(40, 20, 4, 3, 4, "mnop", "p"));
  const spin = t / (Math.PI * 2) * 2 * (Math.PI / 3), top = [40, 18], bot = [40, 73];
  const ring = (rad, y, off) => Array.from({ length: 6 }, (_, k) => {
    const q = k * Math.PI / 3 + spin + off;
    return { p: [40 + Math.cos(q) * rad, y + Math.sin(q) * rad * 0.5], q };
  });
  const A = ring(12, 34, 0), B = ring(22, 52, Math.PI / 6);
  const hues = ["CDEUW", "BCDEU", "PQRSU", "CDEUW", "GHIJU", "BCDEW"];
  const face = (pts, q, lift, k) => {
    const lit = Math.max(0, Math.min(0.99, 0.5 + 0.42 * Math.cos(q - 2.35) + lift));
    poly(pts, hues[k % 6], lit);
    trail([pts[0], pts[1], pts[2]], lit > 0.5 ? "U" : "B");
  };
  part(() => {
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < 6; k++) {
        const a = A[k], an = A[(k + 1) % 6], b = B[k], bn = B[(k + 1) % 6], bp = B[(k + 5) % 6];
        const faces = [
          [[top, a.p, an.p], a.q + Math.PI / 6, 0.2, k],
          [[a.p, b.p, an.p], a.q + Math.PI / 6, 0, k + 3],
          [[a.p, bp.p, b.p], a.q, -0.05, k + 1],
          [[b.p, bot, bn.p], b.q + Math.PI / 6, -0.22, k + 2]
        ];
        for (const [pts, q, lift, hk] of faces) if ((Math.sin(q) > -0.05) === (pass === 1)) face(pts, q, lift, hk);
      }
    }
  });
  dot(33, 36, "W"); dot(33, 37, "W"); dot(32, 38, "W"); dot(27, 50, "W"); dot(28, 51, "W");
  [[12, 24, "e"], [15, 45, "9"], [12, 64, "p"], [65, 66, "t"], [69, 45, "D"], [63, 24, "I"], [54, 10, "Y"]].forEach(([x, y, c], i) => {
    const p = pulse((f + i * 7) % 24, 0, 6, 9, 17);
    if (p > 0) spark(x, y, Math.round(p * 3), c, "W"); else gl(x, y, c);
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
return crystal_prism_drop_iso;
},
function(){
const irish_bouzouki_iso = (() => {
  // 涙型のブズーキ弦楽器
  const S = 80, N = 24;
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  function G3(cx, cy) { return (a, b, z = 0) => [cx + a - b, cy + (a + b) / 2 - z]; }
  function box(g3, a, b, z, w, d, h, top, left, right) {
    poly([g3(a, b + d, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a, b + d, z)], left, 0.55);
    poly([g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a + w, b, z)], right, 0.3);
    poly([g3(a, b, z + h), g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a, b + d, z + h)], top, 0.85);
  }
  const scene = function (f, t) {
  fit(0.74, 0, -2.589);
  const g = (u, v, z = 0) => [22 + u + v, 52 - u / 2 + v / 2 - z];
  const shape = [];
  for (let q = 0.42; q < Math.PI * 2 - 0.4; q += 0.28) shape.push([Math.cos(q) * 16, Math.sin(q) * 13]);
  shape.push([20, -3], [20, 3]);
  part(() => { for (let k = 0; k <= 9; k++) poly(shape.map(([u, v]) => g(u * (0.82 + k * 0.02), v * (0.82 + k * 0.02), k - 9)), k < 3 ? "f" : k < 7 ? "g" : "h", 0.5); });
  part(() => poly(shape.map(([u, v]) => g(u, v, 1)), "hiij"), "f");
  const ringAt = (u, rad, m) => poly(Array.from({ length: 16 }, (_, k) => g(u + Math.cos(k * 0.393) * rad, Math.sin(k * 0.393) * rad, 1)), m, 0.6);
  part(() => ringAt(5, 6, "n"), "f");
  ringAt(5, 4, "K");
  part(() => { poly([g(14, 3, 0), g(46, 2.5, 0), g(46, 2.5, 4), g(14, 3, 4)], "f", 0.3); poly([g(14, -3, 4), g(46, -2.5, 4), g(46, 2.5, 4), g(14, 3, 4)], "gh", 0.8); });
  for (let u = 19; u < 45; u += 4) line(...g(u, -2.5, 4), ...g(u, 2.5, 4), "3");
  part(() => { poly([g(45, 4, 3), g(56, 4.5, 3), g(56, 4.5, 6), g(45, 4, 6)], "g", 0.3); poly([g(45, -4, 6), g(56, -4.5, 6), g(56, 4.5, 6), g(45, 4, 6)], "hij", 0.6); });
  for (const u of [47, 51, 54]) for (const d of [-1, 1]) {
    line(...g(u, d * 4, 5), ...g(u, d * 7, 5), "2");
    part(() => ell(...g(u, d * 7.5, 5), 1.8, 1.6, "34W"));
  }
  part(() => box(G3(...g(-9, 0, 1)), -2, -5, 0, 4, 9, 2, "h", "g", "f"));
  const beat = f % 12, amp = Math.max(0, 1 - beat / 10) * 1.8;
  for (const v of [-2, 0, 2]) {
    const wob = Math.sin(f * 2.4 + v) * amp;
    trail([g(-8, v, 4), g(8, v + wob, 4), g(30, v - wob * 0.5, 6), g(52, v * 0.7, 7)], v ? "4" : "W");
  }
  const sv = -8 + 16 * (beat < 6 ? beat / 6 : (12 - beat) / 6);
  part(() => poly([g(4, sv - 3, 7), g(10, sv - 2, 7), g(6, sv + 4, 6)], "cde"));
  const glow = pulse(beat, 1, 3, 5, 10);
  [[15, 32], [50, 56], [32, 70], [46, 30]].forEach(([x, y], i) => spark(x, y, Math.round(glow * (i & 1 ? 2 : 3)), "8", "p"));
  for (let k = 0; k < 2; k++) {
    const q = ((f + k * 12) % 24) / 24, x = 61 + Math.sin(q * 6 + k) * 4 + k * 6, y = 68 - q * 26;
    part(() => { ell(x, y, 2.6, 2, "8"); line(x + 2, y, x + 2, y - 8, "8"); line(x + 2, y - 8, x + 5, y - 5, "8"); });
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
return irish_bouzouki_iso;
},
function(){
const woven_rattan_sheet_iso = (() => {
  // 六つ目編みの籐シート
  const S = 80, N = 48;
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
  function dot(x, y, m) { x = Math.round(tx(x)); y = Math.round(ty(y)); put(x, y, M(m, 0.7, x, y)); }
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  const scene = function (f, t) {
  fit(0.942, -0.471, -1.414);
  const sweep = -20 + f / 48 * 120, N_ = 34;
  const cell = (u, v) => {
    if (u < 3.5 || u > N_ - 3.5 || v < 3.5 || v > N_ - 3.5) {
      const d = Math.min(u, N_ - u, v, N_ - v);
      return d < 1 ? "h" : Math.floor((u + v) / 3) & 1 ? "j" : "i";
    }
    const ns = [[0, 1], [0.866, -0.5], [-0.866, -0.5]];
    let best = 9, c = "";
    for (let k = 0; k < 3; k++) {
      const raw = (u - 17) * ns[k][0] + (v - 17) * ns[k][1] + 2.8;
      const d = ((raw % 11) + 11) % 11 - 5.5;
      const pri = Math.abs(d) + ((Math.floor((u + v * 0.5) / 6) + k) % 3) * 0.3;
      if (Math.abs(d) <= 1.9 && pri < best) { best = pri; c = d < -0.8 ? "j" : d > 0.9 ? "h" : "i"; }
    }
    return c;
  };
  const bright = { h: "i", i: "j", j: "=" };
  part(() => {
    for (let s = 0; s <= N_ * 2; s += 0.5) {
      for (let u = Math.max(0, s - N_); u <= Math.min(N_, s); u += 0.5) {
        const v = s - u;
        let c = cell(u, v);
        if (!c) continue;
        const z = Math.sin(u / 7 + t) * 4 + u * 0.22, x = 40 + u - v, y = 26 + s / 2 - z;
        for (let layer = 3; layer > 0; layer--) dot(x, y + layer, layer > 1 ? "f" : "g");
        if (Math.abs(u - v + 30 - sweep) < 4) c = bright[c] || c;
        dot(x, y, c);
      }
    }
  });
  const su = Math.max(2, Math.min(32, (sweep - 30 + 34) / 2));
  if (sweep > 4 && sweep < 56) spark(40 + su - (34 - su), 43 - Math.sin(su / 7 + t) * 4 - su * 0.22, 3, "=", "W");
  spark(70, 16, Math.round(pulse(f, 20, 26, 28, 36) * 3), "o", "W");
  spark(10, 66, Math.round(pulse(f, 34, 39, 41, 47) * 3), "o", "W");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return woven_rattan_sheet_iso;
}
]);
