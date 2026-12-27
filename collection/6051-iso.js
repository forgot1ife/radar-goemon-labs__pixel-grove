window.pixelBatch("6051-iso",[
function(){
const petal_vortex_iso = (() => {
  // 舞い上がる桜吹雪の渦（iso）12fps・48コマ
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
    F(Cy(40, 63, 21, 3), GRN.slice(0, 4));
    F(E(40, 60, 21, 10.5), GRN);
    for (let i = 0; i < 9; i++) F(E(40 + Math.cos(i * 2.2) * 15, 60 + Math.sin(i * 2.2) * 7, 2, 1), PNK.slice(2), { w: 0 });
    for (let k = 0; k < 2; k++) {
      const p = [];
      for (let i = 0; i <= 22; i++) {
        const u = i / 22, a = u * TAU * 2 + k * Math.PI - ph * 2, r = 4 + u * 16;
        const q = p3(Math.cos(a) * r, Math.sin(a) * r, u * 40 - 17);
        p.push(q);
      }
      path(p, k ? PNK[4] : SKY[2]);
    }
    const L = [];
    for (let i = 0; i < 18; i++) {
      const u = (i / 18 + t / 48) % 1, a = i * 2.4 + u * TAU * 1.5, r = 3 + u * 18;
      L.push([Math.cos(a) * r, Math.sin(a) * r, u * 40 - 17, 2.2 + u * 1.6, a * 1.3 + i]);
    }
    L.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    for (const [x, y, z, s, a] of L) {
      const [sx, sy] = p3(x, y, z);
      F(E(sx, sy + 1, s * 1.45, s * 0.75, Math.sin(a) * 0.6), PNK[0]);
      F(E(sx, sy, s * 1.45, s * 0.75, Math.sin(a) * 0.6), PNK.slice(1), { w: 0 });
      dot(sx + s, sy, PNK[1]);
      dot(sx - 1, sy - 1, PNK[4]);
    }
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + t / 24) % 1;
      spark(40 + Math.cos(i * 2.6 + u * 5) * (5 + u * 21), 58 - u * 44, (t + i * 5) % 12 < 6 ? 2 : 1, GLD[2]);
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
return petal_vortex_iso;
},
function(){
const hydrofoil_ferry_iso = (() => {
  // 水面を飛ぶ高速水中翼船（iso）12fps・48コマ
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
    const b = Math.round(Math.sin(ph * 2) * 1.3);
    box(-22, -12, -14, 44, 24, 5, BLU);
    for (let i = 0; i < 6; i++) {
      const x = 16 - ((i * 9 + t) % 36), y = -9 + (i % 4) * 6;
      l3([x, y, -9], [x + 4, y, -9], i % 2 ? SKY[2] : SKY[4]);
    }
    for (const x of [-10, 9]) {
      const [a, c] = p3(x, 0, -9);
      F(E(a, c, 7, 3), SKY, { ol: BLU[1] });
      F(C(a, c, a, c - 7 + b, 1.6), SIL);
    }
    prism([[-16, -6], [9, -6], [20, 0], [9, 6], [-16, 6]], b - 2, 2, BLU);
    prism([[-17, -6], [9, -6], [20, 0], [9, 6], [-17, 6]], b, 7, WHT);
    quad([[-17, 6, b + 3], [9, 6, b + 3], [9, 6, b + 1], [-17, 6, b + 1]], BLU[2], { w: 0 });
    quad([[9, 6, b + 3], [20, 0, b + 3], [20, 0, b + 1], [9, 6, b + 1]], BLU[1], { w: 0 });
    l3([-17, 6, b + 7], [9, 6, b + 7], WHITE);
    for (let x = -13; x < 8; x += 5) { const [a, c] = p3(x, 6, b + 5); dot(a, c, BLU[0]); }
    prism([[-12, -4], [2, -4], [7, 0], [2, 4], [-12, 4]], 7 + b, 7, WHT);
    for (const x of [-10, -5, 0]) quad([[x, 4, 12 + b], [x + 3.6, 4, 12 + b], [x + 3.6, 4, 9 + b], [x, 4, 9 + b]], BLU[3], { w: 1, ol: BLU[0] });
    quad([[3, 3.6, 12 + b], [6, 1, 12 + b], [6, 1, 9 + b], [3, 3.6, 9 + b]], BLU[2], { w: 1, ol: BLU[0] });
    prism([[-9, -2], [-3, -2], [-2, 2], [-10, 2]], 14 + b, 5, RED);
    l3([0, 0, 14 + b], [0, 0, 23 + b], SIL[1]);
    { const [a, c] = p3(0, 0, 24 + b); F(E(a, c, 1.8), RED); }
    for (let i = 0; i < 9; i++) {
      const u = (i / 9 + t / 16) % 1, [a, c] = p3(-17 - u * 5, (i % 3 - 1) * 5, -9 + Math.sin(u * Math.PI) * (3 + (i % 3) * 2));
      F(E(a, c, 1.6 * (1 - u) + 0.6), WHT, { ol: BLU[1] });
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
return hydrofoil_ferry_iso;
},
function(){
const potion_belt_slots_iso = (() => {
  // 三連の薬瓶スロット（iso）12fps・48コマ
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
    box(-23, -6, -14, 46, 12, 29, BRN);
    for (let x = -21; x < 22; x += 4) { l3([x, 6, 12], [x + 2, 6, 12], WOD[3]); l3([x, 6, -11], [x + 2, 6, -11], WOD[3]); }
    const hop = t < 16 ? Math.sin(t / 16 * Math.PI) * 9 : 0;
    const lv = t < 4 ? 0.85 : t < 16 ? 0.85 - (t - 4) * 0.055 : t < 34 ? 0.19 + (t - 16) * 0.037 : 0.85;
    for (const x of [-20, -6, 8]) quad([[x, 6, 9], [x + 12, 6, 9], [x + 12, 6, -8], [x, 6, -8]], DRK[1], { ol: WOD[2] });
    [RED, BLU, GRN].forEach((col, i) => {
      const [x, y0] = p3(-14 + i * 14, 9, -2), y = y0 - (i ? Math.max(0, Math.sin(ph * 2 + i * 2)) * 1.2 : hop), v = i ? 0.75 : lv;
      F(R(x - 2, y - 11, 4, 6), SKY);
      F(R(x - 2.5, y - 13, 5, 3), WOD);
      F(E(x, y, 6, 7), SKY);
      F(cut(E(x, y, 4.8, 5.8), R(x - 7, y + 5.8 - 11.6 * v, 14, 13)), col, { w: 0 });
      F(E(x, y + 5.8 - 11.6 * v + 1, 3.4 * Math.sin(Math.PI * cl(v, 0.15, 0.85)), 1), col[4], { w: 0 });
      ln(x - 3, y - 3, x - 3, y + 1, WHITE);
      dot(x - 2, y - 5, WHITE);
    });
    for (const x of [-20, 20]) for (const z of [12, -11]) { const [a, c] = p3(x, 6, z); F(E(a, c, 2), GLD); }
    for (const z of [8, -6]) { const [a, c] = p3(23, 0, z); F(sh(E(0, 0, 2.4, 2.4), a, c, -0.5), GLD); }
    l3([-20, 0, 15], [20, 0, 15], BRN[4]);
    if (t >= 26 && t < 40) {
      const r = t < 33 ? 3 : 2;
      spark(14, 22, r); spark(30, 38, r - 1); spark(19, 56, r - 1);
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
return potion_belt_slots_iso;
},
function(){
const floating_tea_house_iso = (() => {
  // 池に浮かぶ水上の茶亭（iso）12fps・48コマ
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
    box(-17, -17, -14, 34, 34, 4, BLU);
    for (let i = 0; i < 4; i++) {
      const u = (i / 4 + t / 48) % 1, s = 10 + u * 6;
      l3([-s, s, -10], [s, s, -10], SKY[2]);
      l3([s, -s, -10], [s, s, -10], SKY[1]);
    }
    for (const [x, y] of [[-10, 10], [10, 10], [10, -10]]) { const [a, c] = p3(x, y, -10); F(C(a, c, a, c - 5, 1.5), BRN); }
    box(-12, -12, -6, 24, 24, 3, WOD);
    box(-8, -8, -3, 16, 16, 14, t % 24 < 12 ? ramp("cf8d1e e8a82a ffc83c ffe066 fff6b8") : ramp("e8a82a ffc83c ffe066 fff09a fffce0"));
    for (let x = -4; x < 8; x += 4) { l3([x, 8, -3], [x, 8, 10], WOD[2]); l3([8, x, -3], [8, x, 10], WOD[1]); }
    l3([-8, 8, 4], [8, 8, 4], WOD[2]); l3([8, 8, 4], [8, -8, 4], WOD[1]);
    for (const [x, y] of [[-9, 9], [9, 9], [9, -9]]) { const [a, c] = p3(x, y, -3); F(R(a - 1.5, c - 14, 3, 14), RED); }
    for (const z of [1, -1]) { l3([-12, 12, z], [12, 12, z], RED[2]); l3([12, 12, z], [12, -12, z], RED[1]); }
    for (let v = -12; v <= 12; v += 4) { l3([v, 12, -3], [v, 12, 2], RED[3]); l3([12, v, -3], [12, v, 2], RED[2]); }
    const apex = p3(0, 0, 27), e1 = p3(-15, 15, 12), e2 = p3(15, 15, 9), e3 = p3(15, -15, 12);
    F(Po([e1, p3(-6, 13, 9), e2, apex]), NAV);
    F(Po([e2, p3(13, -6, 9), e3, apex]), NAV.slice(0, 4));
    for (const u of [0.2, 0.4, 0.6, 0.8]) {
      ln(apex[0], apex[1], e1[0] + (e2[0] - e1[0]) * u, e1[1] + (e2[1] - e1[1]) * u - 1, NAV[3]);
      ln(apex[0], apex[1], e2[0] + (e3[0] - e2[0]) * u, e2[1] + (e3[1] - e2[1]) * u - 1, NAV[2]);
    }
    ln(apex[0], apex[1], e2[0], e2[1], PUR[3]);
    ln(apex[0], apex[1], e1[0], e1[1], PUR[3]);
    ln(apex[0], apex[1], e3[0], e3[1], PUR[2]);
    F(R(38.5, 11, 3, 5), GLD);
    F(E(40, 10, 2.6), GLD);
    for (const [e, k] of [[e1, 0], [e3, 2]]) {
      const x = e[0] + (k ? -1.5 : 1.5) + Math.sin(ph * 2 + k) * 1, y = e[1] + 8;
      ln(e[0] + (k ? -1 : 1), e[1], x, y - 4, DRK[2]);
      F(E(x, y, 3.2, 4.2), t % 16 < 8 ? RED : ORG);
      F(R(x - 1.5, y - 5, 3, 2), DRK);
      dot(x - 1, y - 1, GLD[4], 2);
    }
    for (const [x, y] of [[-2, 15], [14, 6]]) {
      const d = Math.sin(ph * 3 + x) * 1.4;
      l3([x - 3 + d, y, -10], [x + 3 + d, y, -10], ORG[3]);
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
return floating_tea_house_iso;
},
function(){
const lantern_flail_iso = (() => {
  // 灯火仕込みの鎖鉄球（iso）12fps・48コマ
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
    const sw = Math.sin(ph) * 3, bx = 43 + sw, by = 47 + Math.cos(ph * 2) * 0.6;
    F(E(43 + sw * 0.5, 70, 15, 4), DRK.slice(1, 4));
    F(C(10, 22, 25, 14.5, 3.6), WOD);
    for (let i = 0; i < 4; i++) ln(13 + i * 3, 17.5 - i * 1.5, 15 + i * 3, 23 - i * 1.5, BRN[1]);
    F(E(10, 22, 3.8, 3.8), GLD);
    F(E(25.5, 14, 3.4), GLD);
    bz([27, 13], [bx + 2, 9], [bx, by - 18], 5).forEach(([x, y], i) => {
      F(E(x, y, 3.4, i % 2 ? 1.7 : 2.6, i < 3 ? 0.2 : 1.2), SIL);
      if (!(i % 2)) dot(x - 0.5, y - 0.5, DRK[0], 2);
    });
    F(Cy(bx, by - 15, 4, 3), SIL);
    for (const [dx, dy] of [[-21, -9], [21, -9], [-19, 10], [19, 10], [0, 21]]) {
      const l = Math.hypot(dx, dy), c = dx / l, s = dy / l;
      F(Po([[bx + dx, by + dy], [bx + c * 14 - s * 3.4, by + s * 14 + c * 3.4], [bx + c * 14 + s * 3.4, by + s * 14 - c * 3.4]]), SIL);
    }
    F(E(bx, by, 16.5), DRK);
    F(E(bx, by, 13.5), NAV);
    const flare = t % 24 < 6 ? 2 : 0, f = Math.sin(ph * 6) * 2;
    F(E(bx, by + 6, 9, 4.5), BLU.slice(0, 4), { w: 0 });
    F(U(Po([[bx - 8, by + 3], [bx + f, by - 13 - flare], [bx + 8, by + 3]]), E(bx, by + 3, 8.4, 6)), BLU, { ol: BLU[1] });
    F(U(Po([[bx - 5, by + 4], [bx - f * 0.6, by - 8 - flare], [bx + 5, by + 4]]), E(bx, by + 4, 5.4, 4)), SKY, { w: 0 });
    F(E(bx, by + 4, 2.6 + flare * 0.4, 3), WHITE, { w: 0 });
    for (const o of [-10, 10]) F(St(bz([bx + o * 0.3, by - 15], [bx + o * 1.9, by - 2], [bx + o * 0.5, by + 15], 8), 1.1), SIL);
    path(bz([bx - 16, by - 1], [bx, by + 17], [bx + 16, by - 1], 10), SIL[1], 3);
    path(bz([bx - 16, by - 2], [bx, by + 15], [bx + 16, by - 2], 10), SIL[3]);
    path(bz([bx - 14, by - 7], [bx, by - 18], [bx + 14, by - 7], 10), SIL[2], 2);
    for (const [o, y] of [[-10, 5], [0, 8], [10, 5]]) dot(bx + o - 1, by + y - 1, GLD[3], 2);
    if (t % 24 < 8) {
      const d = 19 + (t % 24);
      for (const a of [-0.5, 0.5, 2.6, 3.6]) spark(bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.8, t % 24 < 4 ? 2 : 1, SKY[2]);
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
return lantern_flail_iso;
},
function(){
const rainbow_eucalyptus_sprout_iso = (() => {
  // 芽吹く若葉の切り株（iso）12fps・48コマ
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
    F(Cy(40, 62, 28, 4), GRN.slice(0, 3));
    F(E(40, 58, 28, 14), GRN);
    for (let i = 0; i < 16; i++) { const x = 40 + Math.cos(i * 2.4) * (19 + i % 3 * 2), y = 58 + Math.sin(i * 2.4) * (9 + i % 3); ln(x, y, x + (i % 2 ? 1 : -1), y - 2, GRN[i % 2 ? 4 : 1]); }
    for (const [x, y] of [[14, 60], [52, 68], [28, 68]]) F(C(34, 56, x, y, 4, 2), BRN);
    const trunk = Cy(34, 59, 17, 20);
    F(trunk, BRN);
    [TEA, ORG, GRN, PUR, ORG, BLU].forEach((c, i) => {
      const x = 20 + i * 5.4;
      F(cut(St([[x, 42 + i % 3 * 2], [x - 1, 55], [x, 68]], 1), trunk), c, { w: 0 });
    });
    F(E(34, 39, 17, 8.5), WOD, { w: 1, ol: BRN[1] });
    arc(34, 39, 12, 6, 0, TAU, WOD[1]);
    arc(34, 39, 6.5, 3.2, 0, TAU, WOD[1]);
    dot(33, 38, BRN[2], 2);
    for (const [x, y, rx, ry] of [[19, 42, 5, 3.4], [23, 46, 3, 3], [46, 46, 5, 3], [24, 62, 6, 3], [44, 36, 4, 2], [46, 63, 5, 2.6]]) {
      F(E(x, y, rx, ry), GRN);
      dot(x - 2, y - 1, GRN[4]);
    }
    const sw = Math.sin(ph * 2) * 2;
    F(St(bz([50, 55], [68, 46], [56 + sw * 0.5, 24], 10), 2.6, 1.4), LIM);
    F(C(60, 39, 66 + sw * 0.4, 36, 1.1), LIM);
    F(E(66 + sw * 0.4, 34, 4.4, 2.6, -0.6), GRN);
    const leaf = (x, y, rx, ry, a) => {
      F(E(x, y + 1.6, rx, ry, a), LIM[1]);
      F(E(x, y, rx, ry, a), LIM);
      ln(x - Math.cos(a) * rx * 0.8, y - Math.sin(a) * rx * 0.8, x + Math.cos(a) * rx * 0.7, y + Math.sin(a) * rx * 0.7, LIM[1]);
    };
    leaf(47 + sw, 18 + sw * 0.4, 10, 5.4, 0.46 + sw * 0.07);
    leaf(62 + sw * 0.6, 16 - sw * 0.4, 8, 4.4, -0.55 + sw * 0.07);
    for (let i = 0; i < 3; i++) if ((t + i * 16) % 48 < 14) spark([17, 38, 68][i], [30, 17, 48][i], 2, LIM[3]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return rainbow_eucalyptus_sprout_iso;
},
function(){
const brass_calipers_iso = (() => {
  // 真鍮の丸脚キャリパー（iso）12fps・48コマ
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
    const open = (1 - Math.cos(ph)) / 2 * 6;
    box(-11, -8, -23, 22, 16, 6, BRN);
    F(E(40, 59, 9, 4.5), WIN, { w: 1 });
    const q = (x, z, y = 0) => p3(x, y, z);
    F(E(40, 50, 9.4), BLU);
    F(E(36.6, 46.4, 2.4, 1.6, -0.7), WHITE, { w: 0 });
    arc(40, 50, 6, 4, ph, ph + 2, BLU[4]);
    const leg = (d, y, r, deep) => {
      const tx = d * (10 + open);
      const p = bz(q(d * 3, 29, y), q(d * (31 + open), 19, y), q(tx, -6, y), 12);
      F(St(p, 3, 1.8), r);
      const tip = q(tx, -6, y), end = q(tx - d * 3, -9, y);
      F(C(tip[0], tip[1], end[0], end[1], 1.8, 1.1), r);
      if (!deep) path(bz(q(d * 4, 28, y), q(d * (28 + open), 19, y), q(tx + d, -3, y), 12), GLD[4]);
    };
    for (const d of [-1, 1]) leg(d, -3, [GLD[0], GLD[1], GLD[1], GLD[2]], true);
    { const a = q(-14, 16, -1), b = q(14, 16, -1); F(C(a[0], a[1], b[0], b[1], 1.6), GLD.slice(0, 4)); }
    for (const d of [-1, 1]) leg(d, 0, GLD, false);
    { const a = q(-14, 16, 2), b = q(14, 16, 2); ln(a[0], a[1], b[0], b[1], GLD[2], 2); F(E(40, 27.5, 2.6), GLD); }
    { const [a, c] = q(0, 29); F(E(a + 2, c - 1, 6, 6.6), GLD[1]); F(E(a, c, 6, 6.6), GLD); F(E(a, c, 2.8, 3.2), SIL); ln(a - 1.6, c - 1, a + 1.6, c + 1, SIL[0]); }
    F(Cy(40, 7.6, 3.2, 3), GLD);
    F(E(40, 4.8, 3.2, 1.6), GLD[3]);
    if (t < 10) spark(56, 18, t < 5 ? 3 : 2);
    if (t >= 24 && t < 34) spark(20, 34, t < 29 ? 3 : 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return brass_calipers_iso;
},
function(){
const teacup_sprite_iso = (() => {
  // 湯気まとう茶碗の妖精（iso）12fps・48コマ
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
    F(Cy(39, 61, 25, 2.6), WHT.slice(0, 4));
    F(E(39, 58.4, 25, 12.5), WHT);
    arc(39, 58.4, 20, 10, 0, TAU, BLU[2]);
    F(E(39, 59, 14, 7), WHT[2], { w: 0 });
    arc(58, 47, 7, 7.4, -1.7, 1.9, WHT[1], 4);
    arc(57.6, 46.6, 6.6, 7, -1.6, 1.7, WHT[3], 2);
    const cup = U(Cy(39, 56, 17.5, 16), Po([[21.5, 41], [56.5, 41], [52, 54], [26, 54]]));
    F(cup, WHT);
    F(cut(U(Po([[21, 45], [30, 51], [39, 52.6], [48, 51], [57, 45], [57, 48], [48, 54], [39, 55.6], [30, 54], [21, 48]])), cup), BLU.slice(1, 4), { w: 0 });
    for (const [x, y] of [[26, 54], [33, 58], [41, 60], [49, 57]]) { F(E(x, y, 1.8), BLU.slice(1), { w: 0 }); dot(x, y, GLD[3]); }
    F(E(39, 40, 17.5, 8.8), WHT[4], { w: 1, ol: WHT[1] });
    F(E(39, 40, 15, 7), TEA);
    const s = (1 - Math.cos(ph)) / 2, hx = 39 + Math.sin(ph * 2) * 2, hy = 28 - s * 9;
    F(St([[39, 40], [39 - Math.sin(ph) * 2, 34 - s * 4], [hx, hy + 6]], 7.6, 5.6), SKY);
    F(E(hx, hy, 11, 10.2), SKY);
    F(St(bz([hx, hy - 8], [hx - 1, hy - 14], [hx + 6 + Math.sin(ph * 3), hy - 13]), 2.8, 0.8), SKY);
    dot(hx - 6, hy - 6, WHITE, 3);
    const ex = hx - 2;
    if (s < 0.35) for (const d of [-5, 4]) path([[ex + d - 2, hy + 1 + d / 4], [ex + d, hy - 1 + d / 4], [ex + d + 2, hy + 1 + d / 4]], NAV[0]);
    else for (const d of [-5, 4]) { F(E(ex + d, hy + d / 4, 1.8, 2.4), NAV[0]); dot(ex + d - 1, hy - 2 + d / 4, WHITE); }
    path([[ex - 2, hy + 4], [ex, hy + 5.6], [ex + 2, hy + 4.4]], NAV[1]);
    dot(ex - 8, hy + 2, PNK[2], 2); dot(ex + 8, hy + 5, PNK[2], 2);
    F(cut(E(39, 40, 17.5, 8.8), { f: (x, y) => y > 40 && ((x - 39) / 15) ** 2 + ((y - 40) / 7) ** 2 > 1 ? 1 : -1 }), WHT[3], { w: 0 });
    arc(39, 40, 15, 7.2, 0.1, Math.PI - 0.1, WHT[1]);
    F(E(27, 45, 4, 3, 0.5), SKY);
    F(E(48, 46, 4, 3, -0.5), SKY);
    for (let i = 0; i < 2; i++) {
      const u = (t / 24 + i / 2) % 1;
      path([[16 + i * 48, 34 - u * 18], [18 + i * 48 + Math.sin(u * 6) * 2, 30 - u * 18], [16 + i * 48, 26 - u * 18]], SKY[2]);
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
return teacup_sprite_iso;
},
function(){
const potter_artisan_iso = (() => {
  // ろくろを回す陶芸家（iso）12fps・48コマ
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
    box(-17, -17, -20, 34, 34, 4, WOD);
    for (let v = -11; v < 17; v += 6) l3([v, -16, -16], [v, 16, -16], WOD[2]);
    F(E(21, 51, 9, 5, 0.4), NAV);
    F(E(59, 51, 9, 5, -0.4), NAV);
    F(E(16, 55, 4.4, 2.6), SKN);
    F(E(64, 55, 4.4, 2.6), SKN);
    F(Po([[25, 48], [27, 28], [33, 24], [47, 24], [53, 28], [55, 48]]), NAV);
    ln(35, 25, 40, 34, CRM[2], 2); ln(45, 25, 40, 34, CRM[2], 2);
    F(E(40, 16, 9.4, 9.6), SKN);
    F(U(cut(E(40, 14, 11, 9.6), R(28, 3, 24, 9)), E(31, 15, 2.4, 4), E(49, 15, 2.4, 4)), DRK);
    F(sh(R(-10, -1.8, 20, 3.6, 1), 39, 12, 0.14), WHT);
    F(E(50.4, 13, 2.6, 2), WHT);
    path([[34, 17], [36, 16], [38, 17]], DRK[1]); path([[42, 18], [44, 17], [46, 18]], DRK[1]);
    path([[37, 21.6], [39, 22.6], [42, 21.8]], SKN[0]);
    dot(33, 19.6, PNK[2], 2); dot(45, 20.6, PNK[2], 2);
    F(Cy(40, 63, 13, 6), BRN);
    F(Cy(40, 57, 21, 3), SIL.slice(0, 4));
    F(E(40, 54, 21, 10.5), SIL);
    arc(40, 54, 17, 8.4, 0, TAU, SIL[1]);
    for (let i = 0; i < 6; i++) { const a = ph * 4 + i * TAU / 6; dot(40 + Math.cos(a) * 18.6, 54 + Math.sin(a) * 9.2, SIL[0], 2); }
    const q = Math.sin(ph), H = 17 + q * 3;
    const clay = ramp("6e3020 9a4a2c bf6a3e da8c58 f2b882");
    const rad = v => v < 0.62 ? 8 + Math.sin(v / 0.62 * Math.PI * 0.85) * (4 + q * 1.4) : 6 - q * 1.4 + Math.max(0, v - 0.86) * 14;
    const prof = [];
    for (let i = 0; i <= 10; i++) prof.push(rad(i / 10));
    const pot = [];
    for (let i = 0; i <= 10; i++) pot.push(E(40, 54 - H * i / 10, prof[i], prof[i] / 2));
    for (let i = 0; i < 10; i++) pot.push(Po([[40 - prof[i], 54 - H * i / 10], [40 - prof[i + 1], 54 - H * (i + 1) / 10], [40 + prof[i + 1], 54 - H * (i + 1) / 10], [40 + prof[i], 54 - H * i / 10]]));
    F(U(...pot), (x, y, v) => { const u = (x - 40) / 13; return clay[cl(Math.floor((0.62 - u * 0.55) * 5 + ((y | 0) % 4 === 0 ? -0.7 : 0)), 0, 4)]; });
    const top = 54 - H, tr = prof[10];
    F(E(40, top, tr, tr / 2), clay[3], { w: 1, ol: clay[1] });
    F(E(40, top, tr - 2, tr / 2 - 1), clay[0], { w: 0 });
    const gx = 31 + (t % 12) / 12 * 14;
    ln(gx, 46, gx + 1, 51, clay[4]);
    for (const d of [-1, 1]) {
      F(C(40 + d * 12, 29, 40 + d * 20, 40, 4.6, 4), NAV);
      F(C(40 + d * 20, 40, 40 + d * 13, 46, 3, 2.6), SKN);
      F(E(40 + d * 11.4, 46.4, 3.2, 3.8), SKN);
      ln(40 + d * 10, 46, 40 + d * 12.4, 46, SKN[1]);
    }
    for (let i = 0; i < 5; i++) {
      const u = (t / 16 + i / 5) % 1, d = i % 2 ? 1 : -1;
      F(E(40 + d * (13 + u * 10), 52 - Math.sin(u * Math.PI) * (8 + i) + u * 8, 1.3 + (i < 2)), clay, { w: 0 });
    }
    if (t % 24 < 10) spark(60, 16, t % 24 < 5 ? 3 : 2);
    if ((t + 12) % 24 < 10) spark(18, 28, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return potter_artisan_iso;
},
function(){
const cloud_sync_loop_iso = (() => {
  // クラウド同期の回転雲（iso）12fps・48コマ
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
    const b = Math.round(Math.sin(ph) * 1.6);
    F(E(40, 67, 22, 6), SIL.slice(1));
    F(E(40, 67, 14, 3.4), SIL[1], { w: 0 });
    const shape = U(E(-19, 6, 11, 11), E(-7, -5, 14, 15), E(9, -3, 12, 13), E(19, 7, 10, 10), R(-22, 4, 44, 14, 7));
    solid(shape, 36, 37 + b, 9, [WHT[0], WHT[1], WHT[2], WHT[3]], WHT.slice(1));
    F(sh(U(E(-7, -6, 11, 11), E(9, -4, 9, 9), E(-18, 5, 8, 8), E(18, 6, 7, 7)), 36, 37 + b), WHT[4], { w: 0 });
    const a0 = ph * 2;
    for (let k = 0; k < 2; k++) {
      const s = a0 + k * Math.PI, p = [];
      for (let i = 0; i <= 8; i++) { const a = s + i / 8 * 2.1; p.push([Math.cos(a) * 10.5, Math.sin(a) * 10.5]); }
      const e = s + 2.1, ax = Math.cos(e) * 10.5, ay = Math.sin(e) * 10.5, tx = -Math.sin(e), ty = Math.cos(e);
      const arrow = U(St(p, 2.4), Po([[ax + tx * 7, ay + ty * 7], [ax + Math.cos(e) * 5.4, ay + Math.sin(e) * 5.4], [ax - Math.cos(e) * 5.4, ay - Math.sin(e) * 5.4]]));
      F(sh(arrow, 37, 37 + b), BLU[0]);
      F(sh(arrow, 36, 36.6 + b), BLU.slice(2), { w: 0 });
    }
    for (let i = 0; i < 3; i++) {
      const [a, c] = [28 + i * 9, 61 + i * 4.5];
      F(Cy(a, c, 3, 2), Math.floor(t / 6) % 3 === i ? BLU : SIL);
      F(E(a, c - 2, 3, 1.5), Math.floor(t / 6) % 3 === i ? BLU[4] : SIL[3]);
    }
    if (t >= 34) { const r = t < 41 ? 4 : 2; spark(64, 18, r); spark(10, 26, r - 1); spark(64, 62, r - 2); }
    else if (t < 6) spark(64, 18, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    scene(t, t / N * TAU);
    flush();
    return canvas;
  };
})();
return cloud_sync_loop_iso;
}
]);
