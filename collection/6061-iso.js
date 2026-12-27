window.pixelBatch("6061-iso",[
function(){
const fennec_fox_ears_iso = (() => {
  // 大きな耳のフェネック（iso）12fps・48コマ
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
    const fur = ramp("a86a3c d29860 ecc288 fbdfae fff2d6");
    box(-14, -14, -18, 28, 28, 4, WOD.slice(1).concat(CRM[4]));
    for (let i = 0; i < 9; i++) { const [a, c] = p3((i * 7) % 24 - 12, (i * 11) % 24 - 12, -14); dot(a, c, WOD[2]); }
    const wag = Math.sin(ph * 2) * 3;
    const t1 = t >= 8 && t < 16 ? (t % 4 < 2 ? 4 : -1) : 0, t2 = t >= 30 && t < 38 ? (t % 4 < 2 ? 4 : -1) : 0;
    F(St(bz([46, 54], [72, 60], [63 + wag, 37]), 6, 5.6), fur);
    F(E(63 + wag, 36, 5.2, 6, 0.3), BRN);
    F(E(43, 52, 13, 11.6, -0.3), fur);
    F(E(50, 57, 8, 6), fur);
    F(E(36, 48, 8, 10), fur.slice(1));
    F(E(34, 49, 5.6, 7.6), WHT[3], { w: 0 });
    for (const [x, y] of [[29, 61], [40, 66]]) {
      F(C(x + 3, y - 12, x, y - 1, 3.6, 3), fur);
      F(E(x - 0.6, y, 4, 2.4), WHT);
      dot(x - 1, y + 1, fur[1]);
    }
    F(E(57, 63, 5, 2.6), fur);
    const ear = (pts, inner, off) => {
      const back = pts.map(([x, y]) => [x + 3, y - 1.5]);
      F(U(Po(back), Po(pts)), fur.slice(0, 3));
      F(Po(pts), fur, { w: 0 });
      F(Po(inner), PNK);
    };
    ear([[7 + t1 * 0.3, 10 + t1], [30, 24], [21, 37]], [[12 + t1 * 0.3, 15 + t1], [26, 25], [21, 32]]);
    ear([[58 + t2 * 0.3, 5 + t2], [50, 32], [37, 21]], [[54.6 + t2 * 0.3, 11 + t2], [48, 27], [42, 22]]);
    F(E(35, 33, 15, 12.6), fur);
    F(E(29, 39, 8.4, 5.6, 0.25), WHT);
    const shut = t === 22 || t === 23;
    for (const [x, y] of [[26, 30.6], [39, 34.4]]) {
      if (shut) ln(x - 3, y, x + 2, y + 1.4, DRK[0]);
      else { F(E(x, y, 2.8, 3.4), DRK[1], { w: 0 }); dot(x - 2, y - 2, WHITE, 2); }
    }
    F(E(25, 37.6, 2.4, 1.9), DRK[0], { w: 0 });
    path([[23, 41], [26, 40], [29, 42.4]], fur[0]);
    dot(20, 34, PNK[2], 3); dot(39, 41, PNK[2], 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return fennec_fox_ears_iso;
},
function(){
const castella_slice_iso = (() => {
  // ざらめ光るカステラ（iso）12fps・48コマ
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
    F(Cy(40, 60, 30, 3), BLU.slice(0, 4));
    F(E(40, 57, 30, 15), WHT);
    arc(40, 57, 25, 12.4, 0, TAU, BLU[2]);
    const s = Math.round(Math.max(0, Math.sin(ph * 2)) * 3), z = -13, H = 20 + s;
    const sp = ramp("b87410 e8a420 ffc83c ffdc64 fff0a0");
    box(-15, -10, z, 30, 20, H, sp);
    box(-15, -10, z + H, 30, 20, 3, BRN);
    quad([[-15, 10, z + H], [15, 10, z + H], [15, 10, z + H - 2], [6, 10, z + H - 3], [-4, 10, z + H - 1.6], [-15, 10, z + H - 3]], BRN[2], { w: 0 });
    quad([[-15, 10, z + 4], [15, 10, z + 4], [15, 10, z], [-15, 10, z]], BRN[2], { w: 0 });
    quad([[15, 10, z + 4], [15, -10, z + 4], [15, -10, z], [15, 10, z]], BRN[1], { w: 0 });
    l3([-15, 10, z + H + 3], [14, 10, z + H + 3], BRN[4]);
    for (let i = 0; i < 5; i++) l3([-12 + i * 6, -6 + i % 2 * 5, z + H + 3], [-8 + i * 6, -6 + i % 2 * 5, z + H + 3], BRN[2]);
    for (let i = 0; i < 24; i++) {
      const u = -13 + (i * 11) % 27, w = z + 6 + (i * 7) % (H - 10);
      if (i % 3) { const [a, c] = p3(u, 10, w); dot(a, c, i % 2 ? sp[1] : sp[4]); }
      else { const [a, c] = p3(15, u * 0.6, w); dot(a, c, sp[0]); }
    }
    for (let i = 0; i < 8; i++) { const [a, c] = p3(-13 + i * 3.8, 10, z + 1.6 + i % 2); dot(a, c, (Math.floor(t / 4) + i) % 3 ? CRM[2] : WHITE, 2); }
    for (let i = 0; i < 3; i++) if ((t + i * 16) % 48 < 12) { const [a, c] = p3(-10 + i * 10, 10, z + 2); spark(a, c, (t + i * 16) % 48 < 6 ? 3 : 2, GLD[3]); }
    if (t % 24 < 12) spark(62, 18, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return castella_slice_iso;
},
function(){
const double_chin_nod_iso = (() => {
  // 二重あごのうなずき（iso）12fps・48コマ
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
    const n = Math.round(Math.max(0, Math.sin(ph * 2)) * 4), up = Math.round(Math.max(0, -Math.sin(ph * 2)) * 1.6);
    const v = n - up;
    prism([[-13, -17], [13, -17], [17, -13], [17, 13], [13, 17], [-13, 17], [-17, 13], [-17, -13]], -21, 9, BLU);
    F(E(40, 54, 17, 8.5), BLU[1], { w: 0 });
    F(Cy(42, 56, 13, 14), SKN.slice(0, 4));
    F(Po([[20, 58], [30, 57], [40, 65], [30, 66]]), WHT);
    F(Po([[58, 55], [50, 61], [40, 65], [52, 69], [62, 58]]), WHT);
    F(E(38, 50 + v * 1.3, 18 + n * 0.5, 9 + n * 0.35), SKN);
    F(Po([[22, 14 + v], [58, 12 + v], [62, 30 + v], [56, 42 + v], [44, 49 + v], [30, 47 + v], [22, 40 + v], [19, 33 + v], [14, 30 + v], [20, 24 + v]]), SKN);
    F(E(35, 41 + v, 13, 9), SKN, { w: 0 });
    arc(36, 39 + v, 17, 11, 0.5, 2.7, SKN[0], 2);
    arc(37, 52 + v * 1.3, 14, 5, 0.4, 2.6, SKN[1]);
    F(E(15, 28.6 + v, 4.6, 3.6), SKN);
    dot(13, 30 + v, SKN[0], 2);
    F(Po([[21, 33 + v], [27, 32.6 + v], [33, 36 + v], [26, 36 + v]]), PNK.slice(0, 4), { w: 1, ol: PNK[0] });
    F(Po([[22, 37.6 + v], [30, 38 + v], [27, 41 + v], [23, 40.6 + v]]), PNK.slice(1), { w: 1, ol: PNK[0] });
    path([[22, 36.6 + v], [28, 37 + v], [33, 36.6 + v], [35, 34 + v]], SKN[0]);
    F(E(36, 29 + v, 4.6, 3), PNK[3], { w: 0 });
    F(E(52, 27 + v, 5.6, 7.2), SKN);
    path([[54, 23 + v], [51, 25 + v], [52, 30 + v]], SKN[0]);
    F(U(E(30, 14 + v, 11, 5.4), E(44, 11 + v, 14, 5.8), E(55, 16 + v, 8, 7), E(60, 22 + v, 4, 7)), BRN);
    for (let i = 0; i < 5; i++) path([[27 + i * 7, 14 + v], [30 + i * 7, 9 + v], [35 + i * 7, 10 + v]], BRN[4]);
    if (n > 1) { path([[14, 46 + v], [10, 49 + v], [9, 53 + v]], SIL[2], 2); path([[18, 52 + v], [16, 57 + v]], SIL[3], 2); }
    if (up > 0) { ln(68, 34, 72, 31, SIL[2]); ln(68, 40, 73, 39, SIL[2]); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return double_chin_nod_iso;
},
function(){
const ear_syringe_bulb_iso = (() => {
  // ゴム球の耳洗浄器（iso）12fps・48コマ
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
    const sq = t < 10 ? t / 10 : t < 22 ? 1 : t < 32 ? 1 - (t - 22) / 10 : 0;
    box(3, -13, -19, 16, 16, 4, SIL);
    quad([[5, -11, -15], [17, -11, -15], [17, 1, -15], [5, 1, -15]], SIL[1], { w: 1, ol: SIL[0] });
    F(E(52, 57, 7.6, 3.8), SKY, { w: 1, ol: BLU[1] });
    F(E(25, 66, 15 - sq * 2, 5), DRK.slice(1, 4));
    F(C(28, 42, 42, 28, 9 - sq * 2, 4), BLU);
    F(E(25, 47, 16 - sq * 3, 15.6 + sq * 0.8, -0.75), BLU);
    F(C(27, 41, 40, 29, 6.6 - sq * 2, 2.4), BLU, { w: 0 });
    F(E(19.6 + sq, 40, 2.8, 1.7, -0.8), WHITE, { w: 0 });
    arc(25, 47, 11 - sq * 2, 11, 3.3, 4.5, BLU[4], 2);
    F(C(41, 29, 45, 25, 4.8), SIL);
    F(E(41.6, 28.4, 2.6, 5.4, 0.78), SIL);
    F(C(45, 25, 55, 16, 3.2, 1.6), SKY);
    ln(47, 22.4, 53, 17, WHITE);
    if (sq > 0.5) {
      for (const [a, b] of [[8, 40], [8, 52]]) ln(a, b, a + 3, b + 1, SIL[2], 2);
      ln(13, 61, 16, 58, SIL[2], 2); ln(37, 60, 35, 57, SIL[2], 2);
    }
    F(E(57, 14 + Math.sin(ph * 4) * 0.6, 2.3), SKY);
    for (let i = 0; i < 6; i++) {
      const u = (t - 6 - i * 3) / 22;
      if (u > 0 && u < 1) F(E(57 + u * 9, 14 - Math.sin(u * Math.PI) * 8 + u * u * 38, 2.7 - i * 0.24, 3.2 - i * 0.24), SKY, { ol: BLU[1] });
    }
    if (t >= 28) {
      const u = (t - 28) / 20;
      arc(52 + u * 6, 57, 1.6 + u * 4, 0.8 + u * 2, 0, TAU, SKY[4]);
    } else dot(49, 56, WHITE, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return ear_syringe_bulb_iso;
},
function(){
const dehydrator_trays_iso = (() => {
  // 段重ね食品乾燥機（iso）12fps・48コマ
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
    F(Cy(40, 63, 22, 11), WHT);
    F(E(40, 52, 22, 11), WHT[2], { w: 0 });
    F(sh(E(0, 0, 3.6, 3.6), 32, 66, 0.35), SIL);
    ln(32, 66, 32 + Math.cos(ph) * 2.6, 66 + Math.sin(ph) * 2.6, DRK[1]);
    F(E(48, 67.5, 2), t % 12 < 8 ? ORG : RED);
    for (let i = 0; i < 3; i++) ln(53 + i * 3, 65 - i * 1.4, 53 + i * 3, 69 - i * 1.4, SIL[2]);
    const warm = (1 - Math.cos(ph)) / 2;
    for (let k = 0; k < 4; k++) {
      const by = 51 - k * 8;
      F(Cy(40, by, 22, 5.6), SKY.slice(1));
      F(E(40, by - 5.6, 22, 11), SKY[3], { w: 1, ol: SKY[1] });
      F(E(40, by - 5.6, 18, 8.6), SKY[4], { w: 0 });
      const heat = cl(warm * 1.5 - k * 0.12, 0, 1);
      for (let i = 0; i < 5; i++) {
        const a = 0.35 + i * 0.61, x = 40 + Math.cos(a) * 17.6, y = by - 3.4 + Math.sin(a) * 9.6;
        const type = (i + k) % 4, base = [ORG, LIM, CRM, RED][type].map(c => mix(c, CRM[3], 0.55 * (1 - heat)));
        F(E(x, y, 3.6, 2.8), base, { w: 1, ol: base[0] });
        dot(x - 1, y - 1, base[4]);
        dot(x + 1, y, type === 1 ? DRK[1] : base[1]);
      }
      arc(40, by - 0.4, 22, 11, 0.25, Math.PI - 0.25, SKY[4]);
    }
    F(Cy(40, 21.4, 22, 2.6), WHT);
    F(E(40, 18.8, 22, 11), WHT);
    F(E(40, 17, 14, 6.6), WHT.slice(2), { w: 1, ol: WHT[1] });
    for (let i = -2; i <= 2; i++) ln(40 + i * 4 + 2, 14.6 + i, 40 + i * 4 - 2, 17 + i, SIL[2]);
    F(Cy(40, 14, 5, 3), SIL);
    F(E(40, 11, 5, 2.5), SIL[3]);
    for (const x0 of [10, 70]) for (let k = 0; k < 2; k++) {
      const y0 = 48 - ((t * 0.75 + k * 18) % 36), p = [];
      for (let i = 0; i <= 5; i++) p.push([x0 + Math.sin(i * 1.7 + ph * 3) * 1.6, y0 + i * 2.4]);
      path(p, k ? ORG[3] : ORG[2]);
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
return dehydrator_trays_iso;
},
function(){
const shuttlecock_kick_iso = (() => {
  // 羽根蹴りのジェンズ（iso）12fps・48コマ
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
    box(-17, -17, -20, 34, 34, 4, GRN);
    for (let i = 0; i < 12; i++) { const [a, c] = p3((i * 11) % 28 - 14, (i * 7) % 28 - 14, -16); ln(a, c, a, c - 2, GRN[i % 2 ? 4 : 1]); }
    const h = t < 4 ? 0 : Math.sin((t - 4) / 44 * Math.PI);
    const cy = 53 - h * 15, k = t < 8 ? Math.sin((t + 4) / 12 * Math.PI) : t > 42 ? (t - 42) / 12 : 0;
    F(E(44, 58.5, 11 - h * 4, 5 - h * 2), GRN[1], { w: 0 });
    F(C(12, 44 - k * 4, 20, 58 - k * 4, 4.6), WHT);
    const zz = -15 + k * 5;
    prism([[-20, -1], [-2, -1], [1, 2], [1, 6], [-2, 9], [-20, 9]].map(([x, y]) => [x + 4, y + 3]), zz, 2, WHT);
    prism([[-20, -1], [-4, -1], [-1, 2], [-1, 6], [-4, 9], [-20, 9]].map(([x, y]) => [x + 4, y + 3]), zz + 2, 4, RED);
    prism([[-18, 1], [-11, 1], [-11, 8], [-18, 8]].map(([x, y]) => [x + 4, y + 3]), zz + 6, 4, RED);
    for (let i = 0; i < 3; i++) l3([-8 + i * 2.6, 6, zz + 6], [-8 + i * 2.6, 10, zz + 6], WHITE);
    const fs = [RED, BLU, GLD, GRN, PUR].map((c, i) => { const a = ph * 2 + i * TAU / 5; return [Math.cos(a), Math.sin(a), c]; });
    fs.sort((p, q) => p[1] - q[1]);
    for (const [c, s, col] of fs) {
      const tx = 44 + c * 17, ty = cy - 29 + s * 6 + Math.abs(c) * 3;
      const a = Math.atan2(ty - cy + 6, tx - 44), mx = 44 + c * 9.6, my = cy - 18 + s * 4;
      F(E(mx + 1, my + 1, 12, 4.2, a), col[0]);
      F(E(mx, my, 12, 4.2, a), col, { w: 0 });
      ln(44, cy - 4, tx, ty, CRM[4]);
      dot(mx + 2, my + 1, col[4], 2);
    }
    F(Cy(44, cy + 5, 11, 3), BRN);
    F(Cy(44, cy + 2, 11, 3), GLD);
    F(E(44, cy - 1, 11, 5.5), GLD[3], { w: 1, ol: GLD[1] });
    F(E(44, cy - 1.4, 4, 2), DRK[1]);
    F(Cy(44, cy - 2, 3, 4), CRM);
    ln(41, cy - 4, 47, cy - 4, RED[2]);
    if (t < 8) { spark(34, 56, 4 - (t >> 2)); ln(38, 51, 43, 48, GLD[2]); }
    if (h > 0.6) { ln(30, cy + 6, 30, cy + 11, SIL[3]); ln(58, cy + 4, 58, cy + 10, SIL[3]); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return shuttlecock_kick_iso;
},
function(){
const chalk_holder_iso = (() => {
  // チョークの金属ホルダー（iso）12fps・48コマ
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
    box(-22, -12, -20, 44, 24, 4, WOD);
    quad([[-19, -9, -16], [19, -9, -16], [19, 9, -16], [-19, 9, -16]], GRN[0], { w: 1, ol: WOD[1] });
    const scr = [[-16, 2], [-11, -4], [-8, 5], [-3, -3], [0, 6], [5, 0], [9, 5], [13, -1], [16, 3]].slice(0, 3 + Math.min(6, Math.floor(t / 5)));
    path(scr.map(([x, y]) => p3(x, y, -16)), WHT[3]);
    const press = t >= 6 && t < 11 ? 1 : 0;
    const e = t < 8 ? 4 : t < 16 ? 4 + (t - 8) * 0.8 : t < 36 ? 10.4 : t < 46 ? 10.4 - (t - 36) * 0.64 : 4;
    const d = 0.7071, ax = 23, ay = 44;
    F(C(ax, ay, ax - e * d, ay + e * d, 4.2), WHT);
    ln(ax - 3, ay, ax - 3 - e * d * 0.8, ay + e * d * 0.8, WHITE);
    F(E(ax - e * d, ay + e * d, 2.2, 4, 0.78), WHT, { w: 1, ol: WHT[1] });
    F(C(ax, ay, 55, 18, 6), SIL);
    F(C(ax - 1, ay + 1, ax + 3, ay - 2.4, 6.8), SIL);
    ln(ax - 2, ay - 2, ax + 2, ay + 2, SIL[0]);
    for (let k = 0; k < 6; k++) {
      const x = 30 + k * 2.6, y = ay - (x - ax) * 0.82;
      ln(x - 4, y - 4, x + 3, y + 3, k % 2 ? SIL[1] : SIL[4]);
    }
    ln(27, 36, 50, 17, SIL[4], 2);
    F(C(54, 19, 58, 16, 4.8), DRK);
    F(C(57, 17, 62 - press * 2.4, 13 + press * 2, 3.4), RED);
    F(E(62 - press * 2.4, 13 + press * 2, 2.4, 3.6, 0.9), RED);
    F(C(45, 22, 58, 24, 1.9), GLD);
    F(C(58, 24, 57, 34, 1.9, 1.5), GLD);
    F(E(57, 34, 2.3), GLD);
    for (let i = 0; i < 6; i++) {
      const u = (t / 12 + i / 6) % 1;
      dot(23 - e * d - u * 8 + i * 2, 44 + e * d + u * (i % 3) * 3 - 3, WHT[3], u < 0.5 ? 2 : 1);
    }
    if (press) { ln(67, 14, 72, 15, ORG[2], 2); ln(58, 8, 57, 5, ORG[2], 2); ln(66, 8, 69, 6, ORG[2], 2); }
    if (t >= 18 && t < 30) spark(30, 26, t < 24 ? 3 : 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return chalk_holder_iso;
},
function(){
const hanging_closet_iso = (() => {
  // 布張りワードローブ（iso）12fps・48コマ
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
    for (const [x, y] of [[-11, 9], [11, 9], [11, -9]]) { const [a, c] = p3(x, y, -22); F(Cy(a, c, 2.2, 4), BRN); }
    box(-13, -10, -18, 26, 20, 38, CRM);
    for (const [x, z] of [[-13, -14], [13, -14]]) l3([x, 10, z], [x, 10, z + 34], CRM[1]);
    for (let y = -6; y < 9; y += 5) l3([13, y, -15], [13, y, 16], CRM[0]);
    quad([[-14, 11, 20], [14, 11, 20], [8, 3, 26], [-8, 3, 26]], CRM);
    quad([[14, 11, 20], [14, -11, 20], [8, -3, 26], [8, 3, 26]], CRM.slice(0, 4));
    quad([[-8, 3, 26], [8, 3, 26], [8, -3, 26], [-8, -3, 26]], CRM[4]);
    { const [a, c] = p3(0, 0, 27); F(E(a, c, 4, 2), BRN); }
    const o = t < 8 ? 0 : t < 20 ? (t - 8) / 12 : t < 36 ? 1 : t < 46 ? 1 - (t - 36) / 10 : 0;
    const zz = 0 - o * 15;
    const hole = Po([p3(-11, 10, 17), p3(11, 10, 17), p3(11, 10, zz + 4), p3(0, 10, zz), p3(-11, 10, zz + 4)]);
    F(hole, NAV[1], { ol: CRM[0] });
    l3([-11, 10, 14], [11, 10, 14], SIL[3]);
    [RED, GLD, TEA, PNK].forEach((col, i) => {
      const x = -8 + i * 5.4, s = Math.sin(ph * 3 + i * 1.3) * 1.2, low = -7 + (i % 2) * 4;
      l3([x, 10, 14], [x, 10, 11], SIL[2]);
      F(cut(Po([p3(x - 1.6, 10, 11), p3(x + 1.6, 10, 11), p3(x + 2.8, 10, 8), p3(x + 1.8, 10, 7), p3(x + 2.4 + s, 10, low), p3(x - 2.4 + s, 10, low), p3(x - 1.8, 10, 7), p3(x - 2.8, 10, 8)]), hole), col, { w: 1, ol: col[0] });
      if (zz < -5) l3([x, 10, 9], [x + s * 0.7, 10, low + 3], col[4]);
    });
    for (const x of [-12, 12]) { const a = p3(x, 11, 17), c = p3(x, 11, zz + 4); F(C(a[0], a[1], c[0], c[1], 2), CRM); }
    for (let z = zz - 2; z > -16; z -= 2) { const [a, c] = p3(0, 10, z); dot(a, c, SIL[1]); dot(a + 1, c + 1, SIL[3]); }
    l3([-11, 10, zz + 4], [0, 10, zz], SIL[1]); l3([0, 10, zz], [11, 10, zz + 4], SIL[1]);
    { const [a, c] = p3(0, 10, zz); F(R(a - 1.6, c - 1, 3.2, 4.4, 1), GLD); ln(a, c + 4, a + Math.sin(ph * 4), c + 7, GLD[1], 2); }
    if (t >= 22 && t < 34) spark(66, 20, t < 28 ? 3 : 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return hanging_closet_iso;
},
function(){
const electrophorus_plate_iso = (() => {
  // 電気盆の静電気実験（iso）12fps・48コマ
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
    const l = t < 10 ? 0 : t < 20 ? (t - 10) / 10 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const by = 50 - l * 16;
    box(-17, -17, -15, 34, 34, 6, BLU);
    l3([-14, 13, -9], [-2, 13, -9], BLU[4]);
    for (let i = 0; i < 6; i++) { const [a, c] = p3((i * 11) % 26 - 13, (i * 7) % 26 - 13, -9); dot(a, c, SKY[3]); }
    F(E(40, 52, 17 - l * 3, 8.5 - l * 1.5), BLU[1], { w: 0 });
    F(Cy(40, by, 18, 4), SIL);
    F(E(40, by - 4, 18, 9), SIL.slice(1), { w: 1, ol: SIL[1] });
    arc(40, by - 4, 13, 6.4, 0, TAU, SIL[1]);
    arc(40, by - 4, 15.4, 7.6, 3.4, 4.6, WHITE);
    F(E(40, by - 4.4, 6, 3), DRK);
    F(Cy(40, by - 5, 3.6, 17), RED);
    for (const z of [9, 12, 15]) arc(40, by - z, 3.6, 1.8, 0.2, Math.PI - 0.2, RED[0]);
    F(E(40, by - 23, 6.4, 5), RED);
    dot(37, by - 26, WHITE, 2);
    if (l > 0.35) {
      [[25, 1], [55, -1], [34, 1], [47, -1]].forEach(([x, s], i) => {
        if ((t + i * 2) % 6 < 2 && i > 1) return;
        const y0 = by + (i < 2 ? 4 : 8), y1 = i < 2 ? 51 : 55, j = (t + i) % 2 ? 2.6 : -2.6;
        const p = [[x, y0], [x + j, y0 + (y1 - y0) * 0.35], [x - j * 0.6, y0 + (y1 - y0) * 0.65], [x + s * 2, y1]];
        path(p, SKY[1], 2); path(p, WHITE);
        spark(x + s * 2, y1, t % 4 < 2 ? 3 : 2, SKY[2]);
      });
    }
    ln(10, 26, 16, 26, RED[2], 2); ln(13, 23, 13, 29, RED[2], 2);
    ln(63, 26, 69, 26, BLU[2], 2);
    if (l > 0.8) { spark(12, 14, 2, SKY[2]); spark(66, 12, 3, SKY[2]); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return electrophorus_plate_iso;
},
function(){
const color_calibrator_iso = (() => {
  // 画面色調整センサー（iso）12fps・48コマ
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
    const k = Math.floor(t / 16), col = [RED, GRN, BLU][k], pulse = Math.sin((t % 16) / 16 * Math.PI);
    F(E(39, 66, 22, 7), DRK.slice(1, 4));
    F(St(bz([47, 20], [66, 2], [70, 28], 10), 2.3), DRK);
    box(1, -34, -1, 7, 4, 10, SIL);
    F(St(bz([70, 28], [70, 33], [72, 36], 4), 2), DRK);
    solid(E(0, 0, 22, 22), 34, 40, 11, [DRK[0], DRK[1], DRK[2], DRK[3]], DRK[2]);
    F(sh(E(0, 0, 18.6, 18.6), 34, 40), DRK.slice(1), { w: 1, ol: DRK[1] });
    F(sh(E(0, 0, 14.4, 14.4), 34, 40), SIL);
    F(sh(E(0, 0, 11.6, 11.6), 34, 40), DRK[0]);
    F(sh(E(0, 0, 9.6, 9.6), 34, 40), col);
    F(sh(E(0, 0, 5 + pulse * 2, 5 + pulse * 2), 34, 40), col[3], { w: 0 });
    F(sh(E(0, 0, 2.2 + pulse * 1.4, 2.2 + pulse * 1.4), 34, 40), col[4], { w: 0 });
    F(E(30, 33.6, 2.6, 1.7, -0.5), WHITE, { w: 0 });
    dot(37, 46, WHITE);
    [RED, GRN, BLU].forEach((c, i) => F(E(24 + i * 7, 51 + i * 3.6, 2.1), i === k ? c[3] : c[0]));
    for (let i = 0; i < 3; i++) {
      const u = ((t % 16) / 16 + i / 3) % 1;
      const p = [];
      for (let j = 0; j <= 5; j++) { const a = i * 2.1 + 0.3 + j * 0.16, r = 12.4 + u * 2.6; p.push([34 + Math.cos(a) * r, 40 + Math.sin(a) * r + Math.cos(a) * r * 0.5]); }
      path(p, col[3]);
    }
    if (pulse > 0.6) { spark(10, 18, 3, col[3]); spark(19, 10, 2, col[3]); spark(62, 58, 2, col[3]); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return color_calibrator_iso;
}
]);
