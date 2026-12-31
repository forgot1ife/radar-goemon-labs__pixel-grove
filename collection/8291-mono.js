window.pixelBatch("8291-mono",[
function(){
const fortune_teller_automaton_mono = (() => {
  // ガラス箱で人形が頷く自動占い機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function cabinet() {
    // 脚と下の台
    for (const x of [38, 118]) ell(x, 138, 9, 5, chrome, 2);
    box(30, 104, 96, 33, 3, (l, x, y, u, v) => {
      if (u < 0.07 || u > 0.93) return "W";
      return (x + y) % 4 < 2 ? 0.12 : 0.4 - u * 0.2;
    }, 2.4);
    // 本体の枠
    poly([[30, 106], [30, 42], [36, 28], [52, 17], [78, 12], [104, 17], [120, 28], [126, 42], [126, 106]], (l, x, y) => {
      if (x < 34) return "W";
      return (x - y + 200) % 4 < 2 ? 0.16 : 0.46 - (x - 30) * 0.003;
    }, 2.4);
    // ガラス内の暗がりと幕
    poly([[41, 100], [41, 47], [47, 36], [60, 28], [78, 25], [96, 28], [109, 36], [115, 47], [115, 100]], (l, x, y) => (hash(x, y) < 0.02 ? "W" : clamp(0.04 + Math.max(0, 1 - Math.hypot(x - 78, y - 58) / 40) * 0.8)), 2);
    for (const s of [-1, 1]) {
      poly([[78 + s * 37, 40], [78 + s * 14, 27], [78 + s * 23, 40], [78 + s * 31, 58], [78 + s * 29, 76], [78 + s * 37, 98]], (l, x, y) => (Math.sin((x - 78) * s * 0.9 + y * 0.12) > 0.2 ? 0.62 : 0.18), 1.6);
      ell(78 + s * 31, 68, 4, 2.6, "W", 1.4);
    }
    // 金の装飾縁
    path([[41, 100], [41, 47], [47, 36], [60, 28], [78, 25], [96, 28], [109, 36], [115, 47], [115, 100]], "W", 3, 1.4);
    path([[33, 104], [33, 43], [39, 30], [53, 20], [78, 15], [103, 20], [117, 30], [123, 43], [123, 104]], 0.8, 1.8);
    ell(78, 15, 5.5, 5.5, chrome, 2);
    ell(78, 15, 2, 2, "K", 0);
    for (const x of [36, 120]) for (let y = 48; y <= 96; y += 12) ell(x, y, 2, 2, "W", 1.3);
  }
  function doll(nod, t) {
    // 体
    poly([[58, 98], [62, 74], [70, 66], [86, 66], [94, 74], [98, 98]], (l, x, y) => ((x * 2 + y) % 6 === 0 ? 0.9 : 0.25 + l * 0.35), 2);
    path([[70, 67], [78, 84], [86, 67]], "W", 3.4, 1.2);
    ell(78, 80, 2.4, 3, "W", 1.4);
    // 頭
    const y = 52 + nod;
    ell(78, y, 14, 14, l => (l > 0.25 ? "W" : 0.72), 2.4);
    for (const x of [72, 84]) {
      path([[x - 3.5, y - 3], [x, y - 4.5], [x + 3.5, y - 3]], "K", 1.6);
      if (nod > 2) seg(x - 2.5, y + 1, x + 2.5, y + 1, "K", 1.8);
      else ell(x, y + 1, 2.2, 2.4, "K", 0);
    }
    dot(78, y + 4, 1); dot(78, y + 5, 1);
    path([[71, y + 7], [74.5, y + 9], [78, y + 7.5], [81.5, y + 9], [85, y + 7]], "K", 2);
    // ターバン
    ell(78, y - 14, 19, 9, (l, x, Y, a, b) => (Math.sin((a * 1.4 + b * 2.2) * 5) > 0.45 ? 0.2 : 0.3 + l * 0.6), 2);
    path([[70, y - 17], [72, y - 24], [68, y - 27]], "W", 2.6, 1.2);
    ell(78, y - 12, 3.6, 4, "W", 1.6);
    dot(78, y - 12, 1);
  }
  function orb(f, t) {
    const glow = (1 - Math.cos(t * 2)) / 2;
    poly([[69, 99], [72, 93], [84, 93], [87, 99]], chrome, 1.6);
    if (glow > 0.35) {
      for (let k = 0; k < 9; k++) {
        const a = Math.PI * (-0.08 + k * 0.145), r0 = 15, r1 = 15 + glow * (k % 2 ? 7 : 11);
        seg(78 + Math.cos(a) * r0, 86 + Math.sin(a) * r0, 78 + Math.cos(a) * r1, 86 + Math.sin(a) * r1, "W", 1.8, 1);
      }
    }
    ell(78, 86, 11, 11, (l, x, y, u, v) => {
      const swirl = Math.sin(Math.hypot(u, v) * 7 - Math.atan2(v, u) * 2 - t * 2);
      return clamp(0.18 + glow * 0.55 + (swirl > 0.4 ? 0.34 : 0) + Math.max(0, 0.35 - Math.hypot(u, v) * 0.4));
    }, 2.2);
    path(arcPts(78, 86, 7.5, 7.5, 3.4, 4.5, 8), "W", 2);
  }
  function hand(s, t) {
    const wave = Math.sin(t * 2 + (s > 0 ? 1.6 : 0)) * 3;
    const x = 78 + s * (19 + wave * 0.4), y = 82 + wave;
    cap(78 + s * 17, 92, x + s * 2, y + 4, 5.5, 4, mix(0.25, 0.75), 1.8);
    cap(x + s * 3, y + 4, x, y, 3.2, 3, "W", 1.4);
    ell(x - s * 1, y - 1, 4.4, 3.8, "W", 1.6);
    for (let k = 0; k < 3; k++) seg(x - s * 3, y - 3 + k * 3, x - s * 8, y - 5 + k * 3.4 + wave * 0.3, "W", 2, 1.2);
  }
  function front(f) {
    box(34, 100, 88, 8, 2, (l, x, y, u, v) => (v < 0.35 ? "W" : v < 0.7 ? 0.6 : 0.3), 2);
    // 札口と小さな玉飾り
    box(58, 116, 40, 8, 3, chrome, 2);
    box(62, 118.5, 32, 3, 1, "K", 0);
    const peek = Math.max(0, Math.sin((f % 48) / 48 * TAU - 1.2)) * 7;
    poly([[67, 120], [89, 120], [89, 126 + peek], [67, 126 + peek]], "W", 1.6);
    poly([[75, 123 + peek * 0.5], [78, 120.5 + peek * 0.5], [81, 123 + peek * 0.5], [78, 125.5 + peek * 0.5]], "K", 0);
    for (const x of [44, 112]) { ell(x, 122, 7, 7, chrome, 2); ell(x, 122, 2.6, 2.6, "K", 0); }
  }
  function scene(f, t) {
    bake("cabinet", cabinet);
    const nod = Math.round((1 - Math.cos(t * 2)) * 2.2);
    doll(nod, t);
    orb(f, t);
    hand(-1, t);
    hand(1, t);
    front(f);
    // ガラスの反射
    const s = ((f % 48) / 48) * 10;
    seg(46, 66 + s, 57, 48 + s, "W", 2);
    seg(46, 74 + s, 50, 68 + s, "W", 1.4);
    twinkle(f, 10, 100, 58, 4);
    twinkle(f, 22, 66, 90, 4);
    twinkle(f, 40, 55, 41, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fortune_teller_automaton_mono;
},
function(){
const electric_glove_dryer_twin_mono = (() => {
  // 手袋を二組同時に乾かす温風乾燥機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const NOZ = [[32, 90, 41, 0.19], [59, 73, 62, 0.05], [97, 73, 94, -0.05], [124, 90, 115, -0.19]];
  function base() {
    ell(78, 135, 64, 9, mix(0.2, 0.7), 2.2);
    poly([[18, 118], [30, 111], [126, 111], [138, 118], [140, 136], [130, 141], [26, 141], [16, 136]], (l, x, y) => {
      if (y < 118) return "W";
      if (x > 122) return 0.55;
      if (y > 134) return 0.72;
      return x < 30 ? 0.8 : "W";
    }, 2.4);
    path([[19, 119], [137, 119]], "K", 1.6);
    box(62, 123, 32, 12, 5, "K", 1.5);
    ell(70, 129, 4, 4, chrome, 0);
    seg(70, 129, 71.5, 126, "K", 1.4);
    for (let k = 0; k < 2; k++) ell(81 + k * 7, 129, 2.2, 2.2, k ? 0.5 : "W", 0);
    for (const x of [28, 104]) for (let k = 0; k < 3; k++) seg(x, 124 + k * 4, x + 24, 124 + k * 4, 0.3, 2);
  }
  function nozzle(n) {
    const [tx, ty, bx] = n;
    const pts = bez([bx, 113], [bx, 100], [tx, ty + 30], [tx, ty], 7);
    for (let i = 0; i < 7; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 6, 6, (l, x, y, s) => (s > 0.66 ? 0.04 : clamp(0.04 + l * l * 0.62)), 1.8);
    }
    ell(bx, 114, 10, 4, chrome, 1.8);
  }
  function glove(i, t) {
    const [tx, ty, , tilt] = NOZ[i];
    const a = -tilt + Math.sin(t * 2 + i * 1.4) * 0.07, s = i < 2 ? 1 : -1;
    const P = (u, v) => [tx + u * Math.cos(a) * s - v * Math.sin(a), ty + u * Math.sin(a) * s + v * Math.cos(a)];
    const striped = i === 0 || i === 3;
    const knit = (l, x, y) => {
      const v = -(x - tx) * Math.sin(a) + (y - ty) * Math.cos(a);
      if (striped) return ((v + 100) % 9) < 3.4 ? 0.14 : clamp(0.62 + l * 0.45);
      return (x % 5 === 0 && y % 5 === 0) || ((x + 2) % 5 === 0 && (y + 2) % 5 === 0) ? "K" : clamp(0.55 + l * 0.4);
    };
    // 親指
    const t0 = P(9, -10), t1 = P(15, -20 + Math.sin(t * 2 + i) * 1.2);
    cap(t0[0], t0[1], t1[0], t1[1], 4.8, 3.8, knit, 2);
    // 指
    for (let k = 0; k < 4; k++) {
      const u = -9 + k * 6, len = [13, 17, 18, 14][k];
      const w = Math.sin(t * 3 + k * 0.8 + i * 2) * 1.6;
      const f0 = P(u, -22), f1 = P(u * 1.14 + w * 0.5, -23 - len);
      cap(f0[0], f0[1], f1[0], f1[1], 3.4, 3, knit, 1.6);
    }
    poly([P(-9, 3), P(-12.5, -16), P(-12, -26), P(12, -26), P(13, -12), P(9, 3)], knit, 1.8);
    // 手首のゴム編み
    poly([P(-9.5, -1), P(9.5, -1), P(9, 8), P(-9, 8)], (l, x, y) => (((x - y * Math.round(a * 2)) % 3) === 0 ? 0.2 : 0.92), 1.8);
  }
  function air(i, f) {
    const [tx, ty, , tilt] = NOZ[i];
    const top = ty - 44, bx = tx - tilt * 36;
    for (let k = -1; k <= 1; k++) {
      const s = ((f + i * 7 + (k + 1) * 9) % 24) / 24;
      const x = bx + k * 7.5, y = top - s * 7 + Math.abs(k) * 3;
      if (s > 0.86) continue;
      path([[x, y], [x + 2.6, y - 3.5], [x - 1, y - 7], [x + 1.4, y - 10 + s * 4]], "W", 1.8, 1.2);
    }
  }
  function scene(f, t) {
    for (let i = 0; i < 4; i++) nozzle(NOZ[i]);
    bake("base", base);
    for (const i of [0, 3, 1, 2]) glove(i, t);
    for (let i = 0; i < 4; i++) air(i, f);
    twinkle(f, 7, 24, 112, 4);
    twinkle(f, 31, 131, 126, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_glove_dryer_twin_mono;
},
function(){
const brass_desk_calendar_flip_mono = (() => {
  // 真鍮の輪で日札をめくる卓上めくり暦　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const HY = 58, H = 49;
  const brass = l => (l > 0.78 ? "W" : l > 0.5 ? 0.68 : l > 0.3 ? 0.35 : 0.14);
  function stand() {
    const wood = (l, x, y) => (Math.sin(y * 1.5 + Math.sin(x * 0.07) * 4) > 0.55 ? 0.42 : 0.12);
    poly([[24, 108], [132, 108], [146, 126], [10, 126]], (l, x, y) => wood(l, x, y) + 0.14, 2.4);
    poly([[10, 126], [146, 126], [146, 140], [10, 140]], wood, 2.4);
    path([[11, 126], [145, 126]], "W", 1.8);
    box(62, 129, 32, 8, 2, chrome, 1.5);
    seg(68, 133, 88, 133, "K", 1.6);
    for (const x of [17, 139]) ell(x, 133, 2.6, 2.6, chrome, 1.4);
    // 溜まった日札の厚み
    for (let k = 3; k >= 1; k--) poly([[37 - k, 107 + k * 3], [119 + k, 107 + k * 3], [119 + k, 110 + k * 3], [37 - k, 110 + k * 3]], k % 2 ? "W" : 0.55, 1.2);
    for (const x of [45, 111]) ell(x, 114, 8, 3.4, "K", 0);
  }
  function archBack(x) {
    path(bez([x, 114], [x - 20, 96], [x - 24, 21], [x, 21], 16), "W", 5, 2);
    ell(x, 114, 6, 4, brass, 1.6);
  }
  function archFront(x) {
    // 頂点を越えて札の穴へ下りる輪
    path(bez([x - 13, 38], [x - 6, 14], [x + 19, 17], [x + 13, 45], 12).concat(bez([x + 13, 45], [x + 10, 60], [x + 3, 66], [x, 64], 8)), "W", 5, 2);
    seg(x - 5, 23, x + 4, 22, "K", 1.4);
    ell(x + 13, 43, 1.4, 3, "K", 0);
  }
  function card(kind, a) {
    const c = Math.cos(a), lift = Math.sin(a);
    const y1 = HY + H * (c >= 0 ? c : c * 0.62);
    const w0 = 39, w1 = 39 + Math.max(0, lift) * 9;
    const q = [[78 - w0, HY], [78 + w0, HY], [78 + w1, y1], [78 - w1, y1]];
    const back = c < 0;
    const face = (l, x, y) => {
      const v = (y - HY) / (y1 - HY || 1), u = (x - 78) / (w0 + (w1 - w0) * v);
      if (kind === 0) {
        if (back) return (x - y + 200) % 6 < 2 ? 0.6 : 0.2;
        if (Math.abs(u) > 0.86 || v > 0.9 || v < 0.2) return (x + y) % 5 < 2 ? 0.1 : 0.5;
        const d = Math.hypot(u * 39, (v - 0.55) * 49);
        if (d < 6) return "K";
        if (d < 12) return "W";
        const ang = Math.atan2(v - 0.55, u * 0.8);
        if (d < 17 && Math.cos(ang * 10) > 0.4) return "W";
        return (x + y) % 5 < 2 ? 0.1 : 0.5;
      }
      if (back) return (x + y) % 6 < 2 ? 0.55 : 0.82;
      if (v < 0.24) return v > 0.19 ? "K" : 0.45;
      const d = Math.abs(u * 39) + Math.abs((v - 0.59) * 49);
      if (d < 7) return "W";
      if (d < 15) return "K";
      if (v > 0.84 && v < 0.9 && Math.abs(u) < 0.7) return 0.3;
      return u > 0.82 ? 0.8 : "W";
    };
    if (Math.abs(y1 - HY) < 3) poly([[78 - w1, HY - 1.6], [78 + w1, HY - 1.6], [78 + w1, HY + 1.6], [78 - w1, HY + 1.6]], "W", 2);
    else poly(q, face, 2.4);
    if (c > 0.6) for (const x of [52, 104]) ell(x, HY + 6 * c, 3.4, 3.4, "K", 0);
  }
  function scene(f, t) {
    bake("stand", stand);
    bake("back", () => { archBack(52); archBack(104); });
    const half = Math.floor((f % 48) / 24), c = (f % 24) / 23;
    const p = c < 0.25 ? 0 : (c - 0.25) / 0.75;
    const a = p * p * (3 - 2 * p) * Math.PI;
    const cur = half, next = 1 - half;
    card(next, 0);
    if (a < Math.PI - 0.02) card(cur, a);
    bake("front", () => { archFront(52); archFront(104); });
    if (a > 0.3 && a < 1.7) {
      for (const x of [31, 125]) {
        path([[x, 96], [x + (x < 78 ? -6 : 6), 84], [x + (x < 78 ? -5 : 5), 70]], "W", 2.4, 1.4);
      }
    }
    twinkle(f, 3, 30, 27, 4);
    twinkle(f, 19, 68, 133, 4);
    twinkle(f, 33, 133, 36, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_desk_calendar_flip_mono;
},
function(){
const curved_diner_banquette_mono = (() => {
  // 弧を描いて囲む赤い革の喫茶長椅子　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const CY = 112, K = 0.82, LIM = 2.02, SEG = 14;
  const RO = 66, RB = 52, RS = 27, HS = 18, HB = 44;
  // 弧の上の点。a: 奥を0とした角度、r: 半径、h: 床からの高さ
  const P = (a, r, h) => [78 + Math.sin(a) * r, CY - Math.cos(a) * r * K - h];
  const STEP = 2 * LIM / SEG;
  // 奥(中央)から手前(両端)へ
  const ORDER = [6, 7, 5, 8, 4, 9, 3, 10, 2, 11, 1, 12, 0, 13];
  function strip(a0, a1, r0, h0, r1, h1) {
    const m = (a0 + a1) / 2;
    return [P(a0, r0, h0), P(m, r0, h0), P(a1, r0, h0), P(a1, r1, h1), P(m, r1, h1), P(a0, r1, h1)];
  }
  function sofa(gloss) {
    const shine = a => {
      const d = Math.abs(a - gloss);
      return d < 0.11 ? 0.7 : d < 0.21 ? 0.3 : Math.abs(a - gloss - 0.36) < 0.05 ? 0.4 : 0;
    };
    const angleAt = (x, y, h) => Math.atan2(x - 78, (CY - h - y) / K);
    for (const i of ORDER) {
      const a0 = -LIM + i * STEP, a1 = a0 + STEP, m = (a0 + a1) / 2;
      const side = Math.sin(m), rear = Math.abs(m) > 1.6;
      // 背もたれの内側（縦の溝で区切った赤い革）
      if (!rear) {
        const q = strip(a0, a1, RB, HS, RB, HB);
        const x0 = q[0][0], x1 = q[2][0];
        poly(q, (l, x, y) => {
          const u = (x - x0) / (x1 - x0 || 1);
          return clamp(0.27 - side * 0.12 + (u > 0.18 && u < 0.4 ? 0.3 : u > 0.78 ? -0.16 : 0) + shine(m + (u - 0.5) * STEP));
        }, 1.6);
        for (let k = 0; k < 4; k++) { const d = P(a0 + STEP * 0.12, RB, HS + 5 + k * 6); dot(d[0], d[1], 2); }
      }
      // 座面
      poly(strip(a0, a1, RB, HS, RS, HS), (l, x, y) => clamp(0.74 - side * 0.14 + (x % 4 === 0 && y % 4 === 0 ? -0.6 : 0) + shine(angleAt(x, y, HS)) * 0.5), 1.6);
      const s0 = P(a0, RS + 4, HS), s1 = P(a1, RS + 4, HS), c0 = P(a0, RB - 2, HS), c1 = P(a1, RB - 2, HS);
      seg(s0[0], s0[1], s1[0], s1[1], "K", 1.4);
      seg(c0[0], c0[1], c1[0], c1[1], 0.2, 2.6);
      // 座の前板と銀の台輪
      if (!rear) {
        poly(strip(a0, a1, RS, HS, RS, 0), (l, x, y) => clamp(0.16 - side * 0.08 + shine(m) * 0.5), 1.6);
        const b0 = P(a0, RS, 3), b1 = P(a1, RS, 3), t0 = P(a0, RS, HS - 3), t1 = P(a1, RS, HS - 3);
        seg(b0[0], b0[1], b1[0], b1[1], "W", 2.6, 1);
        seg(t0[0], t0[1], t1[0], t1[1], 0.85, 1.4);
      }
      // 背の天面
      poly(strip(a0, a1, RO, HB, RB, HB), (l, x, y) => {
        const a = angleAt(x, y, HB), r = Math.hypot(x - 78, (CY - HB - y) / K);
        const roll = (r - RB) / (RO - RB);
        return clamp((roll > 0.3 && roll < 0.55 ? 0.96 : roll > 0.8 ? 0.18 : 0.5) + shine(a) * 0.8);
      }, 1.8);
      // 手前に回り込んだ部分の外側
      if (rear) {
        poly(strip(a0, a1, RO, HB, RO, 0), (l, x, y) => clamp(0.3 - side * 0.16 + shine(m) * 0.6 - (y % 9 === 0 ? 0.1 : 0)), 1.8);
        const b0 = P(a0, RO, 3), b1 = P(a1, RO, 3);
        seg(b0[0], b0[1], b1[0], b1[1], "W", 2.6, 1);
      }
    }
    // 両端の断面
    for (const s of [-1, 1]) {
      const a = s * LIM;
      const q = [P(a, RS, 0), P(a, RS, HS), P(a, RB - 3, HS + 1), P(a, RB - 2, HB), P(a, (RB + RO) / 2, HB + 5), P(a, RO, HB - 1), P(a, RO, 0)];
      poly(q, (l, x, y) => ((x + y) % 4 < 2 ? 0.14 : s < 0 ? 0.66 : 0.44), 2.4);
      path(q.slice(1, 6), "W", 2.2, 1);
      const b0 = P(a, RS, 3), b1 = P(a, RO, 3);
      seg(b0[0], b0[1], b1[0], b1[1], "W", 3, 1.2);
      const o = P(a, (RB + RO) / 2, HB - 9);
      ell(o[0], o[1], 3.6, 3.6, chrome, 1.4);
    }
  }
  function scene(f, t) {
    const h = f >> 1;
    bake("sofa" + h, () => sofa(h / 24 * 5.2 - 2.6));
    twinkle(f, 6, 30, 44, 4);
    twinkle(f, 27, 124, 40, 4);
    twinkle(f, 40, 78, 33, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curved_diner_banquette_mono;
},
function(){
const electronic_drum_octapad_mono = (() => {
  // 八角形の黒い電子ドラム叩きパッド　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const CX = 78, CY = 74, K = 0.78;
  const oct = (r, dy) => {
    const p = [];
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * TAU / 8;
      p.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r * K + (dy || 0)]);
    }
    return p;
  };
  function body() {
    // 側面の厚み
    for (let d = 19; d >= 13; d -= 6) poly(oct(62, d), 0.08, 2.4);
    poly(oct(62, 11), (l, x, y) => (x < 52 ? 0.62 : x > 104 ? 0.12 : 0.32), 2);
    const lo = oct(62, 0), hi = oct(62, 12);
    for (let i = 0; i < 4; i++) seg(lo[i][0], lo[i][1], hi[i][0], hi[i][1], "K", 1.8);
    // 前面の端子とつまみ
    box(60, 124, 36, 8, 2, "K", 1.4);
    for (let k = 0; k < 3; k++) ell(68 + k * 10, 128, 2.8, 2.8, chrome, 1);
  }
  function scene(f, t) {
    const c = f % 24;
    const hit = c < 10 ? Math.pow(1 - c / 10, 1.4) : 0;
    const bounce = c < 4 ? 3 - c * 0.5 : c < 8 ? -1 : 0;
    bake("body", body);
    // 発光する外縁
    poly(oct(62), (l, x, y) => {
      if (hit > 0.55) return (x + y) % 7 === 0 ? 0.6 : "W";
      return clamp(0.22 + l * 0.42 + hit * 0.7);
    }, 2.6);
    path(oct(58.5).concat([oct(58.5)[0]]), "W", 1.6);
    poly(oct(50), "K", 2);
    // ゴム打面
    poly(oct(46, bounce * 0.5), (l, x, y) => {
      const d = Math.hypot(x - CX, (y - CY - bounce) / K);
      let v = 0.06 + l * 0.2 + ((x % 4 === 0 && y % 4 === 0) ? 0.55 : 0);
      if (d < 30) v = 0.04 + clamp((bounce > 0 ? (y - CY) : (CY - y)) / 46 + 0.18) * 0.5 + ((x % 4 === 0 && y % 4 === 0) ? 0.5 : 0);
      return clamp(v);
    }, 1.4);
    path(arcPts(CX, CY + bounce, 30 - hit * 4, (30 - hit * 4) * K, 0, TAU, 48), 0.55, 2);
    if (bounce > 0) path(arcPts(CX, CY + bounce, 20, 20 * K, 0, TAU, 32), "W", 1.8);
    else path(arcPts(CX, CY + bounce, 12, 12 * K, 0, TAU, 24), 0.4, 1.6);
    path(arcPts(CX, CY, 39, 39 * K, 3.4, 4.4, 14), "W", 2.6);
    // 打撃の波紋
    if (c < 14) {
      const r = 6 + c * 3.6;
      if (r < 45) path(arcPts(CX, CY, r, r * K, 0, TAU, 56), c < 8 ? "W" : 0.6, c < 6 ? 3 : 1.6);
    }
    if (c < 5) spark(CX, CY + bounce, 10 - c * 2);
    // 赤ランプ
    const lamp = c < 12;
    ell(111, 106, 6, 5, "K", 1.4);
    ell(111, 106, 3.8, 3.2, lamp ? "W" : 0.4, 0);
    if (lamp) for (const [dx, dy] of [[9, 0], [6, 6], [0, 8]]) seg(111 + dx * 0.9, 106 + dy * 0.9, 111 + dx * 1.3, 106 + dy * 1.3, "W", 1.6, 1);
    // 外へ弾ける光
    if (c < 8) {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8, r0 = 63 + c * 0.4, r1 = 68;
        if (Math.abs(Math.sin(a)) > 0.9 && Math.sin(a) > 0) continue;
        seg(CX + Math.cos(a) * r0 * 0.98, CY + Math.sin(a) * r0 * K, CX + Math.cos(a) * r1 * 0.98, CY + Math.sin(a) * r1 * K, "W", 2.6, 1.4);
      }
    }
    for (const [x, y] of [[45, 44], [111, 44], [45, 104]]) { ell(x, y, 2.4, 2.4, chrome, 1); dot(x, y, 1); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electronic_drum_octapad_mono;
},
function(){
const avalanche_beacon_check_mono = (() => {
  // 登山口で発信器を確かめる雪山点検板　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(Math.round(q[0]) + o[0], Math.round(q[1]) + o[1], pass ? 2 : 1);
    }
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function mountains() {
    const peak = (pts, snow) => {
      poly(pts, (l, x, y) => ((x + y * 2) % 4 === 0 ? 0.8 : x > pts[1][0] ? 0.18 : 0.5), 2);
      poly(snow, (l, x, y) => (x > pts[1][0] ? 0.72 : "W"), 1.4);
    };
    peak([[13, 118], [44, 52], [80, 118]], [[34, 73], [44, 52], [56, 76], [50, 72], [45, 80], [40, 71]]);
    peak([[74, 118], [112, 40], [144, 118]], [[99, 67], [112, 40], [123, 68], [117, 63], [111, 73], [106, 63]]);
  }
  function snowbank() {
    poly([[11, 130], [22, 118], [40, 114], [56, 118], [70, 108], [90, 110], [104, 118], [124, 113], [140, 121], [145, 134], [128, 142], [30, 142], [12, 138]], (l, x, y) => {
      const c = y > 132 ? 0.72 - (y - 132) * 0.03 : y > 126 && x > 80 ? 0.85 : 1;
      return hash(x, y) < 0.02 ? 0.3 : clamp(c);
    }, 2.4);
    path([[20, 126], [38, 122], [52, 126]], 0.6, 1.6);
    path([[94, 122], [112, 125], [134, 122]], 0.5, 1.6);
  }
  function post() {
    // 黄黒の柱
    box(71, 45, 15, 70, 2, (l, x, y) => {
      const stripe = ((y + x) % 18 + 18) % 18 < 9;
      if (stripe) return x > 81 ? 0.08 : 0;
      return x < 74 ? 1 : x > 81 ? 0.55 : ((x + y) % 4 === 0 && x % 2 === 0 ? 0.3 : 0.92);
    }, 2.4);
    ell(78.5, 115, 13, 4.5, mix(0.3, 1), 1.8);
    // 確認盤
    box(57, 18, 43, 36, 6, (l, x, y, u, v) => {
      if (u < 0.1 || u > 0.9 || v < 0.1 || v > 0.9) return ((x - y + 200) % 8 < 4) ? 0 : "W";
      return 0.3 - v * 0.14;
    }, 2.6);
    poly([[55, 19], [61, 12], [96, 12], [102, 19]], mix(0.6, 1), 2);
    for (const [x, y] of [[63, 24], [94, 24], [63, 48], [94, 48]]) { ell(x, y, 1.8, 1.8, "W", 1); }
  }
  function wave(s, k) {
    // 外から柱へ届く電波の弧
    const r = 64 - s * 38;
    if (s < 0.04 || s > 0.97) return;
    for (const side of [0, Math.PI]) {
      const span = 0.34 + s * 0.22;
      path(arcPts(78, 36, r, r * 0.8, side - span, side + span, 12), "W", s > 0.6 ? 3.4 : 2.6, 1.6);
    }
  }
  function scene(f, t) {
    bake("mountains", mountains);
    bake("post", post);
    bake("snow", snowbank);
    const c = f % 24;
    const lit = c >= 17 || c < 5;
    for (let k = 0; k < 2; k++) wave(((f + k * 12) % 24) / 24, k);
    ell(78.5, 36, 12.5, 12.5, chrome, 2);
    ell(78.5, 36, 9, 9, (l, x, y) => (lit ? (l > 0.3 ? "W" : 0.75) : ((x + y) % 3 === 0 ? 0.7 : 0.18)), 1.6);
    path(arcPts(78.5, 36, 5.6, 5.6, 3.4, 4.6, 8), "W", 1.8);
    if (lit) for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + Math.PI / 8;
      seg(78.5 + Math.cos(a) * 15.5, 36 + Math.sin(a) * 15.5, 78.5 + Math.cos(a) * 19.5, 36 + Math.sin(a) * 19.5, "W", 2, 1.3);
    }
    // 舞う雪
    for (let i = 0; i < 16; i++) {
      const s = ((f / 48) + hash(i, 1)) % 1;
      const x = 16 + hash(i, 2) * 122 + Math.sin(t * 2 + i) * 4, y = 12 + s * 110;
      if (Math.abs(x - 78) < 28 && y < 58) continue;
      if (i % 4 === 0) spark(x, y, 2);
      else beads([[x, y, 1]], 1.2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return avalanche_beacon_check_mono;
},
function(){
const barlow_copper_wheel_mono = (() => {
  // 磁石の間で銅歯車が回るバローの車輪　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const CX = 82, CY = 60, R = 41;
  const copper = (l, x, y) => (l > 0.8 ? "W" : clamp(0.22 + l * 0.62 + (hash(x, y) < 0.06 ? 0.25 : 0)));
  function base() {
    poly([[18, 122], [138, 122], [146, 132], [146, 142], [10, 142], [10, 132]], (l, x, y) => {
      if (y < 132) return Math.sin(y * 1.7 + Math.sin(x * 0.09) * 3) > 0.6 ? 0.3 : 0.66;
      if (y === 132) return "W";
      return Math.sin(y * 1.4 + Math.sin(x * 0.06) * 4) > 0.6 ? 0.34 : 0.12;
    }, 2.4);
    // 端子とコード
    path(bez([126, 134], [118, 144], [96, 130], [94, 122], 16), "W", 2, 1.4);
    for (const x of [126, 138]) { cap(x, 127, x, 122, 3.6, 3.6, chrome, 1.6); ell(x, 119, 4.6, 3, chrome, 1.4); }
  }
  function magnetBack() {
    // 奥の腕(赤極)
    poly([[22, 83], [112, 83], [112, 98], [22, 98]], (l, x, y) => ((x + y) % 5 < 2 ? 0.1 : y < 87 ? 0.95 : 0.62), 2.4);
    box(100, 83, 13, 15, 1, (l, x, y, u, v) => (v < 0.2 ? "W" : 0.82), 1.8);
    seg(103, 91, 110, 91, "K", 2); seg(106.5, 87.5, 106.5, 94.5, "K", 2);
  }
  function post() {
    path([[134, 122], [134, CY], [CX, CY]], "K", 11);
    path([[134, 121], [134, CY], [CX, CY]], 0.62, 6.4);
    path([[132.6, 119], [132.6, CY], [CX + 6, CY - 1.4]], "W", 1.8);
    ell(134, CY, 6, 6, chrome, 2);
    ell(134, 122, 10, 3.6, chrome, 1.6);
  }
  function magnetFront() {
    // 左の曲がりと手前の腕(青極)
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + i * Math.PI / 12; pts.push([32 + Math.cos(a) * 22, 102 + Math.sin(a) * 19]); }
    for (let i = 12; i >= 0; i--) { const a = Math.PI / 2 + i * Math.PI / 12; pts.push([32 + Math.cos(a) * 7, 102 + Math.sin(a) * 5]); }
    poly(pts, (l, x, y) => (y < 102 ? ((x + y) % 5 < 2 ? 0.1 : 0.66) : (x % 3 === 0 && y % 3 === 0 ? 0.7 : 0.14)), 2.4);
    poly([[32, 107], [108, 107], [108, 121], [32, 121]], (l, x, y) => (y < 110 ? 0.62 : x % 3 === 0 && y % 3 === 0 ? 0.7 : 0.14), 2.4);
    box(96, 107, 13, 14, 1, (l, x, y, u, v) => (v < 0.2 ? "W" : 0.82), 1.8);
    seg(99, 114.5, 106, 114.5, "K", 2);
  }
  function mercury(f) {
    ell(CX, 101, 27, 7.5, mix(0.1, 0.55), 2.2);
    ell(CX, 98.5, 27, 6.5, chrome, 1.8);
    ell(CX, 98.5, 22, 4.2, (l, x, y) => (Math.sin(x * 0.55 + y - f * TAU / 12) > 0.55 ? "W" : 0.45), 1.2);
  }
  function wheel(a) {
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const q = a + i * TAU / 12;
      pts.push([CX + Math.cos(q) * R, CY + Math.sin(q) * R]);
      pts.push([CX + Math.cos(q + 0.3) * R * 0.8, CY + Math.sin(q + 0.3) * R * 0.8]);
      pts.push([CX + Math.cos(q + 0.43) * R * 0.8, CY + Math.sin(q + 0.43) * R * 0.8]);
    }
    poly(pts, copper, 2.4);
    path(arcPts(CX, CY, R * 0.7, R * 0.7, 0, TAU, 48), "K", 1.8);
    for (let k = 0; k < 6; k++) {
      const q = a + k * TAU / 6;
      const x = CX + Math.cos(q) * 20, y = CY + Math.sin(q) * 20;
      ell(x, y, 7.4, 7.4, "K", 0);
      path(arcPts(x, y, 7, 7, 0.2, 1.9, 8), "W", 1.4);
    }
    ell(CX, CY, 9, 9, chrome, 2);
    ell(CX, CY, 3.4, 3.4, "K", 0);
    dot(CX - 1, CY - 1, 2);
  }
  function scene(f, t) {
    bake("base", base);
    bake("magnetBack", magnetBack);
    // 16コマで歯二つ分まわる
    wheel((f % 16) / 16 * TAU / 6);
    mercury(f);
    // 水銀に浸った歯先
    const a = (f % 16) / 16 * TAU / 6;
    for (let i = 0; i < 12; i++) {
      const q = a + i * TAU / 12;
      if (Math.sin(q) > 0.94) cap(CX + Math.cos(q) * 30, CY + Math.sin(q) * 30, CX + Math.cos(q) * 39, CY + Math.sin(q) * 39, 4.4, 1.6, copper, 1.6);
    }
    path(arcPts(CX, CY, 33, 33, 3.5, 4.3, 10), "W", 2.2);
    bake("post", post);
    ell(CX, CY, 6, 6, chrome, 2);
    dot(CX, CY, 1);
    bake("magnetFront", magnetFront);
    // 接点の火花と回転の向き
    const c = f % 8;
    if (c < 6) {
      spark(CX + (f % 16 < 8 ? -2 : 3), 100, [3, 5, 6, 5, 3, 2][c]);
      for (const s of [-1, 1]) path([[CX + s * 8, 97], [CX + s * (13 + c), 92 - c], [CX + s * (13 + c * 1.6), 96 - c * 1.8]], "W", 1.8, 1.2);
    }
    for (const [a0, a1] of [[3.35, 3.95], [5.6, 6.2]]) {
      const b = Math.sin(t * 3) * 0.05;
      path(arcPts(CX, CY, R + 8, R + 8, a0 + b, a1 + b, 10), "W", 2.4, 1.4);
      const e = a1 + b, x = CX + Math.cos(e) * (R + 8), y = CY + Math.sin(e) * (R + 8);
      poly([[x + Math.cos(e) * 4.5, y + Math.sin(e) * 4.5], [x - Math.cos(e) * 4.5, y - Math.sin(e) * 4.5], [x - Math.sin(e) * 7, y + Math.cos(e) * 7]], "W", 1.6);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barlow_copper_wheel_mono;
},
function(){
const medical_dermoscope_loupe_mono = (() => {
  // 肌を照らし拡大する発光観察鏡　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const CX = 96, CY = 60;
  function handle() {
    cap(60, 92, 26, 132, 11, 12, (l, x, y, s, v) => {
      if (Math.abs(v + 0.55) < 0.13) return "W";
      const grip = s > 0.3 && s < 0.82 && ((x - y + 400) % 6) < 2;
      return grip ? 0.45 : clamp(0.02 + l * l * 0.34);
    }, 2.6);
    ell(26, 132, 9, 8, mix(0.05, 0.6), 2);
    // 電源ボタンと首の銀環
    ell(52, 100, 4.6, 4.6, "W", 1.8);
    ell(52, 100, 1.8, 1.8, "K", 0);
    cap(62, 90, 70, 82, 13, 14, chrome, 2.4);
    seg(58, 81, 72, 95, "K", 1.6);
  }
  function head() {
    ell(CX + 2, CY + 3, 46, 46, mix(0.02, 0.4), 2.6);
    ell(CX, CY, 46, 46, (l, x, y, u, v) => {
      const d = u * u + v * v;
      if (d > 0.91) return u + v < -0.4 ? "W" : 0.2;
      return clamp(0.06 + Math.max(0, -u - v) * 0.12);
    }, 2);
    path(arcPts(CX, CY, 31, 31, 0, TAU, 64), 0.72, 2.6);
  }
  function skin(f, t) {
    const z = Math.sin(t) * 0.045 + 1;
    ell(CX, CY, 29, 29, (l, x, y, u, v) => {
      const X = (x - CX) / z, Y = (y - CY) / z, d = u * u + v * v;
      let c = 0.9 - (u + v) * 0.08 - d * 0.22;
      // 皮膚のきめ
      const a = X + Math.sin(Y * 0.27) * 3, b = Y + Math.sin(X * 0.31) * 3;
      const g1 = ((a + b * 0.5 + 400) % 10), g2 = ((b * 1.1 - a * 0.4 + 400) % 10);
      if (g1 < 1.1 || g2 < 1.1) c -= 0.34;
      // ほくろ
      const an = Math.atan2(Y - 2, X + 3), r = Math.hypot(X + 3, (Y - 2) * 1.2);
      const edge = 11 + Math.sin(an * 3 + 1) * 2 + Math.sin(an * 7) * 1.1;
      if (r < edge) c = r < 5 ? 0.04 : (hash(Math.floor(X / 2), Math.floor(Y / 2)) < 0.35 ? 0.55 : 0.18);
      else if (r < edge + 2) c -= 0.3;
      return clamp(c);
    }, 1.4);
    path(arcPts(CX, CY, 24, 24, 3.5, 4.35, 12), "W", 3);
    path(arcPts(CX, CY, 24, 24, 4.55, 4.75, 4), "W", 2.4);
  }
  function scene(f, t) {
    bake("handle", handle);
    bake("head", head);
    skin(f, t);
    // 順に灯る白色の輪
    const lead = (f % 48) / 48 * 12 * 2;
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 - Math.PI / 2;
      const x = CX + Math.cos(a) * 37.5, y = CY + Math.sin(a) * 37.5;
      const age = ((lead - i) % 12 + 12) % 12;
      const on = age < 4;
      ell(x, y, 5.6, 5.6, chrome, 1.4);
      ell(x, y, 3.8, 3.8, on ? "W" : (X, px, py) => ((px + py) % 2 ? 0.1 : 0.4), 0.8);
      if (age < 1.5) {
        for (let k = -1; k <= 1; k++) {
          const q = a + k * 0.16;
          seg(CX + Math.cos(q) * 49, CY + Math.sin(q) * 49, CX + Math.cos(q) * (52 - Math.abs(k) * 1.5), CY + Math.sin(q) * (52 - Math.abs(k) * 1.5), "W", 1.8, 1.2);
        }
      }
    }
    twinkle(f, 14, 112, 45, 4);
    twinkle(f, 38, 81, 75, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medical_dermoscope_loupe_mono;
},
function(){
const ui_boss_stagger_break_mono = (() => {
  // 敵の体勢崩れを示すひび割れ黄ゲージ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function frame(dx, dy) {
    const P = a => a.map(q => [78 + (q[0] - 78) * 0.94 + dx, q[1] + dy]);
    const iron = (l, x, y) => (hash(x, y) < 0.08 ? 0.6 : 0.08 + l * 0.34);
    // 鋭い鉄枠
    poly(P([[12, 62], [30, 68], [34, 58], [46, 66], [110, 66], [122, 58], [126, 68], [144, 62], [137, 82], [144, 102], [126, 96], [122, 106], [110, 98], [46, 98], [34, 106], [30, 96], [12, 102], [19, 82]]), iron, 2.6);
    path(P([[14, 64], [30, 70], [35, 61], [46, 68], [110, 68], [121, 61], [126, 70], [141, 65]]), "W", 1.6);
    path(P([[20, 82], [15, 99], [30, 93], [34, 102], [46, 95]]), 0.55, 1.4);
    box(31 + dx, 72 + dy, 94, 21, 2, "K", 1.8);
    for (const x of [24, 132]) {
      poly(P([[x, 74], [x + 6, 82], [x, 90], [x - 6, 82]]), chrome(0.9), 1.6);
      poly(P([[x, 78], [x + 3, 82], [x, 86], [x - 3, 82]]), "K", 0);
    }
    for (const x of [46, 62, 94, 110]) { ell(x + dx, 69.5 + dy, 1.6, 1.6, "W", 1); ell(x + dx, 96 + dy, 1.6, 1.6, "W", 1); }
  }
  const CRACK = [[86, 47], [72, 66], [85, 72], [69, 90], [83, 95], [70, 117]];
  function scene(f, t) {
    const c = f % 24;
    const jolt = c < 10 ? [[-3, 1], [3, -2], [-3, -1], [2, 2], [-2, 0], [2, -1], [-1, 1], [1, 0], [-1, 0], [0, 0]][c] : [0, 0];
    const dx = jolt[0], dy = jolt[1];
    bake("frame", () => frame(0, 0), dx, dy);
    // 黄ゲージ
    const fill = (l, x, y) => {
      const u = x - dx, v = y - dy;
      if (v < 77) return "W";
      if (v > 88) return (u + v) % 2 ? 0.25 : 0.55;
      if ((u * 1 + v + 200 - (f % 12)) % 12 < 3) return 0.55;
      return (u % 4 === 0 && v % 4 === 0) ? 0.4 : 0.94;
    };
    poly([[33 + dx, 74 + dy], [76 + dx, 74 + dy], [71 + dx, 80 + dy], [77 + dx, 83 + dy], [70 + dx, 91 + dy], [33 + dx, 91 + dy]], fill, 0);
    poly([[82 + dx, 74 + dy], [123 + dx, 74 + dy], [123 + dx, 91 + dy], [76 + dx, 91 + dy], [83 + dx, 85 + dy], [77 + dx, 82 + dy]], fill, 0);
    for (let x = 45; x < 120; x += 13) if (Math.abs(x - 78) > 8) seg(x + dx, 74 + dy, x - 3 + dx, 91 + dy, "K", 1.6);
    // ひび
    const flash = c < 6 || (c >= 10 && c < 12);
    const pts = CRACK.map(q => [q[0] + dx, q[1] + dy]);
    path(pts, "K", flash ? 11 : 7.5);
    path(pts, "W", flash ? 5.6 : 2.8);
    for (const [a, b, d] of [[1, 58, 62], [3, 54, 100], [2, 99, 62], [4, 98, 101]]) {
      path([pts[a], [(pts[a][0] + b + dx) / 2 + 2, (pts[a][1] + d + dy) / 2 - 3], [b + dx, d + dy]], "W", flash ? 2.4 : 1.4, 1.2);
    }
    // 星の閃光
    const r = c < 12 ? 24 - c * 1.3 : 8 + Math.sin(t * 6) * 1.5;
    const star = [];
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + (c < 12 ? c * 0.035 : 0);
      const k = i % 4 === 0 ? 1 : i % 2 === 0 ? 0.62 : 0.24;
      star.push([78 + dx + Math.cos(a) * r * k, 81 + dy + Math.sin(a) * r * k]);
    }
    poly(star, (l, x, y) => (Math.hypot(x - 78 - dx, y - 81 - dy) < r * 0.34 ? "W" : 0.92), 2.2);
    ell(78 + dx, 81 + dy, 3.6, 3.6, "W", 1.2);
    // 飛び散る破片
    const s = c / 24;
    const shards = [[-1.9, 62], [-1.25, 56], [-0.55, 58], [0.6, 60], [1.35, 52], [2.2, 62], [-2.6, 66], [-0.15, 72]];
    shards.forEach(([a, d], i) => {
      const q = 12 + d * 0.88 * Math.pow(s, 0.6);
      if (s > 0.85 || c < 1) return;
      const x = 78 + Math.cos(a) * q, y = 81 + Math.sin(a) * q * 0.86 + s * s * 12;
      const z = 6.4 * (1 - s * 0.65), w = a + s * 7 + i;
      poly([0, 2.3, 3.9].map((o, k) => [x + Math.cos(w + o) * z * (k ? 0.8 : 1.3), y + Math.sin(w + o) * z * (k ? 0.8 : 1.3)]), i % 2 ? 0.8 : "W", 1.8);
    });
    // 体勢を崩した目印の星
    for (let k = 0; k < 3; k++) {
      const a = t * 2 + k * TAU / 3;
      const x = 78 + Math.cos(a) * 34, y = 34 + Math.sin(a) * 8;
      spark(x, y, Math.round(4.6 + Math.sin(a) * 1.6));
    }
    path(arcPts(78, 34, 34, 8, t * 2 + 0.5, t * 2 + 1.5, 8), "W", 1.6, 1);
    twinkle(f, 15, 34, 116, 4);
    twinkle(f, 3, 122, 120, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_boss_stagger_break_mono;
},
function(){
const vintage_milk_rail_car_mono = (() => {
  // 銀タンクを積んだ鉄道の牛乳輸送貨車　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function rail() {
    for (let x = 16; x < 142; x += 17) box(x, 135, 9, 8, 1, (l, X, y) => (Math.sin(y * 2 + X * 0.3) > 0.4 ? 0.45 : 0.15), 1.6);
    box(10, 131, 136, 5, 1, (l, x, y, u, v) => (v < 0.3 ? "W" : v < 0.65 ? 0.5 : 0.18), 1.8);
  }
  function deck() {
    // 白い木造台枠
    box(12, 90, 132, 15, 2, (l, x, y, u, v) => {
      if (y === 95 || y === 100) return 0;
      if (hash(x >> 3, y) < 0.14) return 0.6;
      return v > 0.8 ? 0.62 : "W";
    }, 2.4);
    for (const x of [16, 48, 78, 108, 140]) { box(x - 2.5, 89, 5, 17, 1, chrome(0.3), 1.4); dot(x, 92, 2); dot(x, 102, 2); }
    // 連結器
    for (const [x, s] of [[12, -1], [144, 1]]) ell(x - s * 1, 100, 3, 3, "K", 0);
    // 台車
    for (const cx of [42, 114]) {
      poly([[cx - 28, 107], [cx + 28, 107], [cx + 22, 114], [cx - 22, 114]], mix(0.05, 0.5), 2);
      box(cx - 8, 105, 16, 6, 1, 0.35, 1.4);
    }
    // タンクの受け台
    for (const cx of [45, 111]) for (const o of [-19, 19]) poly([[cx + o - 7, 90], [cx + o - 4, 77], [cx + o + 4, 77], [cx + o + 7, 90]], 0.2, 2);
  }
  function tank(cx, f) {
    const cy = 57, rx = 31, ry = 27;
    const shine = ((f % 48) / 48) * 190 - 40;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const q = Math.max(0, Math.abs(u) - 0.62) / 0.38;
      if (q * q + v * v > 1) return null;
      let c;
      // 鏡面の映り込み
      if (v < -0.78) c = 0.55;
      else if (v < -0.5) c = 1;
      else if (v < -0.3) c = 0.78;
      else if (v < 0.12) c = 0.96;
      else if (v < 0.22) c = 0.1;
      else if (v < 0.48) c = 0.3;
      else if (v < 0.78) c = 0.62;
      else c = 0.18;
      if (q > 0.45) c -= (u > 0 ? 0.34 : -0.06) * q;
      const d = x + (y - cy) * 0.6 - cx - (shine - cx);
      if (Math.abs(d) < 3.4) c = 1;
      else if (Math.abs(d - 9) < 1.4) c = Math.max(c, 0.85);
      return clamp(c);
    }, 2.6);
    for (const o of [-19, 19]) {
      const x = cx + o;
      seg(x, cy - ry + 1, x, cy + ry - 1, "K", 3.4);
      seg(x - 0.5, cy - ry + 2, x - 0.5, cy - 8, "W", 1.2);
      for (let y = cy - 18; y <= cy + 18; y += 9) dot(x + 1, y, 2);
    }
    // 上ぶたと管
    box(cx - 9, cy - ry - 7, 18, 8, 2, chrome(0.75), 2);
    ell(cx, cy - ry - 8, 11, 3.6, mix(0.4, 1), 1.8);
    cap(cx, cy - ry - 11, cx, cy - ry - 14, 2.4, 2.4, chrome(0.9), 1.4);
    // 銘板の牛乳瓶
    ell(cx, cy - 1, 9.5, 11, "W", 1.8);
    poly([[cx - 3, cy - 8], [cx + 3, cy - 8], [cx + 2, cy - 4], [cx + 5, cy], [cx + 5, cy + 7], [cx - 5, cy + 7], [cx - 5, cy], [cx - 2, cy - 4]], "K", 0);
    box(cx - 3, cy + 0.5, 6, 4, 1, "W", 0);
  }
  function wheel(x, a) {
    const y = 119;
    ell(x, y, 13, 13, (l, X, Y, u, v) => {
      const d = u * u + v * v;
      if (d > 0.62) return l > 0.74 ? "W" : 0.1 + l * 0.2;
      return 0.04;
    }, 2);
    path(arcPts(x, y, 9.6, 9.6, 0, TAU, 28), "W", 1.6);
    for (let k = 0; k < 6; k++) {
      const q = a + k * TAU / 6;
      seg(x, y, x + Math.cos(q) * 9, y + Math.sin(q) * 9, "W", 2.2);
    }
    ell(x, y, 3.8, 3.8, chrome, 1.4);
    dot(x, y, 1);
  }
  function scene(f, t) {
    const sway = f % 12 < 6 ? 0 : 1;
    bake("rail", rail);
    bake("deck", deck, 0, sway);
    tank(45, (f + 6) % 48);
    tank(111, f);
    for (const x of [27, 56, 99, 128]) wheel(x, (f % 8) / 8 * TAU / 6);
    for (const x of [42, 113]) { seg(x - 9, 119, x + 9, 119, "K", 4); seg(x - 8, 118, x + 8, 118, "W", 1.2); }
    // 後ろへ流れる風切り線と火花
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 8) % 24) / 24, y = 20 + k * 7;
      const x = 66 + k * 9 - s * 16;
      if (s < 0.8) seg(x, y - k * 3, x + 8 - s * 6, y - k * 3, "W", 2, 1.2);
    }
    twinkle(f, 7, 33, 41, 5);
    twinkle(f, 27, 122, 44, 5);
    twinkle(f, 40, 142, 130, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_milk_rail_car_mono;
}
]);
