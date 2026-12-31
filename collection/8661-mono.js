window.pixelBatch("8661-mono",[
function(){
const inst_greek_aulos_double_mono = (() => {
  // 二本の管を同時に吹く古代ギリシャの双管笛　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  // 木の管（縦目の木肌と左上からの光）
  function wood(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
    return (x, y) => {
      const s = ((x - x0) * dx + (y - y0) * dy) / L;
      const n = ((x - x0) * -dy + (y - y0) * dx) / L * (dx < 0 ? -1 : 1);
      if (n > -4 && n < -2) return "W";
      if (Math.abs(n - 2 - Math.sin(s * 0.13) * 1.6) < 0.7 && hash(s >> 3, 2) > 0.2) return "K";
      if (n > 3) return 0.18;
      if (n < -5) return 0.45;
      return 0.56 - n * 0.05;
    };
  }
  function pipe(d) {
    const bx = 78 + d * 6, by = 131, tx = 78 + d * 44, ty = 51;
    const ux = (tx - bx), uy = (ty - by), L = Math.hypot(ux, uy);
    const ex = ux / L, ey = uy / L, px = -ey, py = ex;
    const at = (s, n) => [bx + ex * s + px * n, by + ey * s + py * n];
    // 管
    poly([at(0, -5.5), at(L, -7.5), at(L, 7.5), at(0, 5.5)], wood(bx, by, tx, ty), 2.6);
    // ラッパ口
    poly([at(L - 2, -7.5), at(L + 11, -12), at(L + 11, 12), at(L - 2, 7.5)], wood(bx, by, tx, ty), 2.6);
    const m = at(L + 11, 0), a = Math.atan2(py, px);
    ell(m[0], m[1], 12, 5.5, [0.5, 1.2], 2.2, a);
    ell(m[0], m[1], 8, 3, "K", 0, a);
    // 銀の輪
    for (const [s, w] of [[5, 7], [25, 7.5], [L - 14, 8.4], [L, 9]]) {
      poly([at(s - 2.6, -w), at(s + 2.6, -w - 0.2), at(s + 2.6, w + 0.2), at(s - 2.6, w)], (x, y) => {
        const n = (x - bx) * px + (y - by) * py;
        return n * (d < 0 ? -1 : 1) > 2 ? 0.55 : (Math.abs(n + 3) < 1.6 ? "W" : 0.9);
      }, 2);
    }
    // 指穴
    for (let i = 0; i < 5; i++) {
      const c = at(36 + i * 9.5, 0);
      ell(c[0] + 0.5, c[1] + 0.5, 3.6, 3.6, "W", 0);
      ell(c[0], c[1], 2.7, 2.7, "K", 0);
    }
    // 吹き口の葦
    poly([at(-12, -2), at(1, -3.5), at(1, 3.5), at(-12, 2)], [0.6, 1.1], 2);
    const r0 = at(-12, 0), r1 = at(0, 0);
    seg(r0[0], r0[1], r1[0], r1[1], "K", 1);
  }
  function ribbon(t) {
    const s = Math.sin(t * 2) * 4, s2 = Math.sin(t * 2 - 1.2) * 4;
    path(curve([73, 112], [58 + s * 0.4, 120], [52 + s, 137], 10), "W", 5, 2.2);
    path(curve([73, 112], [58 + s * 0.4, 120], [52 + s, 137], 10), 0.3, 2);
    path(curve([84, 112], [99 + s2 * 0.4, 119], [103 + s2, 134], 10), "W", 5, 2.2);
    path(curve([84, 112], [99 + s2 * 0.4, 119], [103 + s2, 134], 10), 0.3, 2);
    path([[65, 108], [78, 113], [91, 108]], "W", 6, 2.2);
    path([[66, 110], [78, 115], [90, 110]], 0.35, 1.6);
    ell(79, 113, 6, 5.5, [0.2, 1.1], 2.2);
  }
  function note(x, y, k) {
    ell(x, y, 4.6, 3.6, "W", 2, -0.4);
    seg(x + 3, y - 1, x + 3, y - 14, "W", 2.2, 1.6);
    if (k) path([[x + 4, y - 14], [x + 9, y - 10], [x + 9, y - 6]], "W", 2.4, 1.5);
    ell(x, y, 2, 1.4, "K", 0, -0.4);
  }
  function scene(f, t) {
    bake("pipes", () => { pipe(-1); pipe(1); });
    ribbon(t);
    // 二本の管から交互に昇る音の波
    for (const d of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const k = mod(f + (d > 0 ? 12 : 0) + j * 12, 24) / 24;
        const cx = 78 + d * 45, cy = 43;
        const r = 8 + k * 14;
        const a0 = d < 0 ? Math.PI * 1.1 : Math.PI * 1.56;
        if (k < 0.85) arc(cx, cy, r, r * 0.9, a0 + k * 0.1, a0 + Math.PI * 0.34 - k * 0.1, "W", k < 0.5 ? 3 : 1.8, 1.6);
      }
    }
    const n1 = mod(f, 48) / 48, n2 = mod(f + 24, 48) / 48;
    note(64 + Math.sin(n1 * TAU * 2) * 4, 66 - n1 * 38, true);
    note(90 + Math.sin(n2 * TAU * 2 + 2) * 4, 66 - n2 * 38, false);
    twinkle(f, 10, 36, 62, 5);
    twinkle(f, 34, 122, 70, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return inst_greek_aulos_double_mono;
},
function(){
const bld_icelandic_turf_church_mono = (() => {
  // 草屋根と真っ白な木造正面が映える極北の小教会　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function turf() {
    // 芝屋根（左右の斜面が地面まで）
    poly([[78, 30], [96, 42], [143, 129], [13, 129], [60, 42]], (x, y) => {
      const side = x < 78 ? 1 : -1;
      const h = hash(x, y >> 2);
      const clump = Math.sin(x * 0.45 + side * y * 0.3) + Math.sin(y * 0.5 - x * 0.12);
      if (h < 0.1) return "W";
      if (clump > 1.1) return x < 78 ? 0.62 : 0.4;
      if (clump < -0.9) return "K";
      return x < 78 ? 0.3 : 0.16;
    }, 2.8);
    for (let i = 0; i < 70; i++) {
      const x = 20 + hash(i, 1) * 116, y = 50 + hash(i, 2) * 74;
      if (inside([[78, 36], [137, 126], [19, 126]], x, y)) { dot(x, y, 2); dot(x + 1, y - 1, 2); dot(x + 2, y - 2, 2); dot(x, y - 3, 2); }
    }
  }
  function facade() {
    poly([[78, 40], [116, 101], [116, 131], [40, 131], [40, 101]], (x, y) => {
      if (mod(x, 7) === 0) return "K";
      if (mod(x, 7) === 1) return 0.75;
      return x > 98 ? 0.86 : 1;
    }, 2.8);
    // 軒の板
    path([[38, 104], [78, 39], [118, 104]], "W", 5, 2);
    path([[41, 104], [78, 45], [115, 104]], 0.3, 1.6);
    // 丸窓
    ell(78, 68, 9, 9, "W", 2);
    ell(78, 68, 6, 6, hatch(3, 1, 1, 2), 1.4);
    seg(78, 62, 78, 74, "W", 1.6); seg(72, 68, 84, 68, "W", 1.6);
    // 扉と十字
    poly([[65, 130], [65, 94], [69, 88], [74, 85], [82, 85], [87, 88], [91, 94], [91, 130]], (x, y) => (mod(x, 5) === 0 ? "K" : 0.34), 2.6);
    seg(78, 94, 78, 118, "W", 5, 2);
    seg(70, 102, 86, 102, "W", 5, 2);
    ell(86, 115, 2, 2, "W", 1.4);
    for (const x of [48, 99]) {
      rect(x, 103, 10, 15, "K");
      rect(x + 2, 105, 6, 11, "W");
      seg(x + 4.5, 105, x + 4.5, 115, "K", 1.4);
      seg(x + 2, 110, x + 7, 110, "K", 1.4);
      rect(x - 1, 118, 12, 3, "K");
    }
    rect(62, 130, 33, 5, "W", 2);
  }
  function tower() {
    rect(67, 25, 23, 19, "W", 2.4);
    rect(72, 29, 13, 14, "K");
    poly([[62, 27], [78, 11], [94, 27]], (x, y) => (mod(y, 3) === 0 ? "W" : "K"), 2.4);
    path([[63, 26], [78, 12], [93, 26]], "W", 2);
  }
  function ground() {
    poly([[12, 129], [144, 129], [138, 140], [106, 143], [44, 143], [18, 139]], (x, y) => {
      if (y < 132) return "W";
      if (x > 66 && x < 90) return hash(x >> 2, y >> 1) < 0.5 ? "W" : 0.4;
      return hash(x, y >> 1) < 0.16 ? "W" : 0.14;
    }, 2.4);
  }
  function blade(x, y, h, sw) {
    path(curve([x, y], [x + sw * 0.2, y - h * 0.6], [x + sw, y - h], 5), "W", 1.6, 1.3);
  }
  function scene(f, t) {
    bake("house", () => { turf(); ground(); facade(); tower(); });
    // 鐘
    const a = Math.sin(t * 2) * 0.5;
    const bx = 78 + Math.sin(a) * 9, by = 29 + Math.cos(a) * 9;
    seg(78, 29, bx, by - 3, "W", 1);
    poly([[bx - 2, by - 4], [bx + 2, by - 4], [bx + 3, by + 2], [bx + 5, by + 4], [bx - 5, by + 4], [bx - 3, by + 2]], "W", 1);
    dot(bx + Math.sin(a) * 4, by + 5, 2);
    // そよぐ草
    const rows = [[78, 30, 60, 42], [60, 42, 13, 129], [96, 42, 143, 129]];
    rows.slice(1).forEach(([x0, y0, x1, y1], s) => {
      for (let i = 0; i < 11; i++) {
        const k = (i + 0.4) / 11;
        const w = Math.sin(t * 3 - k * 5 - s) * 2.6 + 3;
        const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
        blade(x, y + 1, 7 + (i % 3) * 2, w + (s ? 1 : -3));
      }
    });
    for (const [x, p] of [[20, 0], [31, 1], [124, 2], [137, 3]]) {
      const w = Math.sin(t * 3 - p) * 2.6 + 2;
      blade(x, 133, 9, w); blade(x - 3, 133, 6, w - 3); blade(x + 3, 133, 6, w + 3);
    }
    // 北風
    for (let i = 0; i < 2; i++) {
      const k = mod(f + i * 24, 48);
      const x = 12 + k * 1.1, y = 36 + i * 20;
      if (k < 34) path([[x, y], [x + 12, y - 2], [x + 18, y]].map(p => [Math.min(p[0], 58), p[1]]), "W", 1.6, 1.4);
      const x2 = 96 + k * 0.8;
      if (k > 6 && k < 40) path([[x2, y - 8], [x2 + 10, y - 10], [x2 + 16, y - 8]], "W", 1.6, 1.4);
    }
    twinkle(f, 5, 74, 16, 5);
    twinkle(f, 28, 50, 106, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return bld_icelandic_turf_church_mono;
},
function(){
const eq_amber_fossil_hammer_mono = (() => {
  // 巨大な琥珀塊を鉄枠で抱えた古代の戦槌　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  // 斜めに構えた戦槌（柄は左下へ）
  const HX = 88, HY = 56, ANG = 0.5;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  const R = (u, v) => [HX + u * CA - v * SA, HY + u * SA + v * CA];
  const iron = (x, y) => {
    const u = (x - HX) * CA + (y - HY) * SA;
    const h = hash(x >> 1, y >> 1);
    if (mod(Math.round(u + 80), 26) < 2) return 0.9;
    return h < 0.08 ? "W" : 0.14;
  };
  function handle() {
    const a = R(0, 36), b = R(0, 86);
    cap(a[0], a[1], b[0], b[1], 7, 7, (x, y, l) => clamp(l * 1.1), 2.8);
    // 革巻き
    for (let v = 52; v <= 78; v += 7) {
      const p = R(-7, v + 5), q = R(7, v - 1);
      seg(p[0], p[1], q[0], q[1], "K", 3.4);
      seg(p[0], p[1] + 2.4, q[0], q[1] + 2.4, "W", 1);
    }
    for (const v of [46, 83]) poly([R(-10, v - 4), R(10, v - 4), R(10, v + 4), R(-10, v + 4)], (x, y, l) => clamp(0.25 + l), 2.4);
    const c = R(0, 91);
    ell(c[0], c[1], 8, 8, [0, 0.9], 2.6);
    ell(c[0] - 2, c[1] - 2, 2, 2, "W", 0);
  }
  function head(glow) {
    const gem = [R(-26, -31), R(26, -31), R(37, -20), R(37, 20), R(26, 31), R(-26, 31), R(-37, 20), R(-37, -20)];
    poly(gem, (x, y) => {
      const u = (x - HX) * CA + (y - HY) * SA, v = -(x - HX) * SA + (y - HY) * CA;
      const d = Math.hypot(u + 7, (v + 5) * 1.15);
      let l = 1.12 - d / 46 + glow;
      if (Math.abs(u) > 29 || Math.abs(v) > 24) l = (u < 0 && v < 0) ? 0.9 : 0.24;
      return clamp(l);
    }, 2.8);
    for (const [a, b] of [[[-26, -31], [-22, -23]], [[26, -31], [21, -23]], [[26, 31], [21, 23]], [[-26, 31], [-22, 23]]]) {
      const p = R(a[0], a[1]), q = R(b[0], b[1]);
      seg(p[0], p[1], q[0], q[1], "K", 1);
    }
    // 封じ込められたシダ
    const stem = curve(R(-22, 17), R(-2, 6), R(20, -19), 14);
    path(stem, "K", 2.6);
    for (let i = 1; i < 13; i += 2) {
      const [x, y] = stem[i];
      const len = 13 - i * 0.65;
      for (const d of [-1, 1]) {
        const ang = Math.atan2(stem[i + 1][1] - y, stem[i + 1][0] - x) + d * 1.05;
        const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
        cap(x, y, ex, ey, 2.2, 0.6, "K", 0);
      }
    }
    // 気泡
    for (const [u, v, r] of [[-20, -14, 3], [-12, -19, 1.5], [18, 12, 2.2], [24, 5, 1]]) {
      const c = R(u, v);
      ell(c[0], c[1], r, r, "W", 1);
    }
    const s = R(-26, -12), e = R(-10, -24);
    path(curve(s, R(-24, -23), e, 8), "W", 2.6);
    // 鉄枠と爪
    for (const d of [-1, 1]) {
      poly([R(d * 33, -24), R(d * 46, -27), R(d * 48, 27), R(d * 33, 24)], iron, 2.6);
      for (const e2 of [-1, 1]) {
        poly([R(d * 34, e2 * 33), R(d * 12, e2 * 34), R(d * 17, e2 * 27), R(d * 27, e2 * 27), R(d * 31, e2 * 16), R(d * 39, e2 * 13)], iron, 2.4);
        const c = R(d * 30, e2 * 30);
        ell(c[0], c[1], 2.6, 2.6, "W", 1.6);
      }
      for (const v of [-9, 9]) { const c = R(d * 42, v); ell(c[0], c[1], 2.4, 2.4, "W", 1.6); }
    }
    poly([R(-13, 30), R(13, 30), R(9, 41), R(-9, 41)], iron, 2.6);
    const m = R(-9, 33), n = R(9, 33);
    seg(m[0], m[1], n[0], n[1], "W", 2);
  }
  function scene(f, t) {
    const pulse = Math.round((Math.sin(t * 2) + 1) * 3) / 6;
    bake("handle", handle);
    bake("head" + pulse, () => head(pulse * 0.16 - 0.06));
    // 鉄枠を走る光沢
    const k = mod(f, 24);
    if (k < 16) {
      const v = -24 + k * 3.2;
      for (const d of [-1, 1]) {
        const a = R(d * 35, v), b = R(d * 45, v - 6);
        if (v > -20 && v < 25) seg(a[0], a[1], b[0], b[1], "W", 2.4);
      }
    }
    twinkle(f, 2, 72, 40, 7);
    twinkle(f, 18, 119, 46, 5);
    twinkle(f, 32, 94, 68, 5);
    twinkle(f, 40, 63, 62, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return eq_amber_fossil_hammer_mono;
},
function(){
const nat_skeleton_flower_diphylleia_mono = (() => {
  // 雨に濡れると花弁が透明になるサンカヨウ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function leaf(cx, cy, pts, ribs) {
    poly(pts, (x, y) => {
      const d = Math.hypot(x - cx + 16, y - cy + 8);
      const h = hash(x, y);
      if (h < 0.04) return "W";
      return clamp(0.44 - d / 190);
    }, 2.8);
    for (const [ex, ey] of ribs) {
      const mx = (cx + ex) / 2, my = (cy + ey) / 2 - 5;
      path(curve([cx, cy], [mx, my], [ex, ey], 10), "W", 1.6);
      for (const k of [0.35, 0.65]) {
        const x = cx + (ex - cx) * k, y = cy + (ey - cy) * k - 5 * 2 * k * (1 - k);
        const a = Math.atan2(ey - cy, ex - cx);
        for (const d of [-1, 1]) seg(x, y, x + Math.cos(a + d * 0.75) * 9, y + Math.sin(a + d * 0.75) * 9, "W", 1);
      }
    }
  }
  function leaves() {
    path(curve([78, 138], [72, 122], [80, 90], 12), "W", 6, 2.4);
    leaf(74, 112, [[74, 108], [56, 87], [46, 92], [36, 82], [30, 92], [13, 91], [19, 104], [12, 114], [26, 118], [27, 130], [42, 127], [52, 135], [63, 124]], [[19, 96], [20, 117], [44, 129], [42, 90]]);
    leaf(82, 112, [[82, 108], [100, 86], [110, 92], [121, 81], [127, 92], [144, 89], [138, 104], [145, 116], [130, 119], [129, 132], [113, 128], [101, 136], [92, 124]], [[137, 95], [135, 118], [112, 129], [114, 89]]);
  }
  // glass: 0=白い花びら 1=透けたガラス
  function petal(cx, cy, a, len, w, glass) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const shape = [P(3, 0), P(len * 0.35, -w * 0.75), P(len * 0.7, -w), P(len * 0.95, -w * 0.65), P(len, 0), P(len * 0.95, w * 0.65), P(len * 0.7, w), P(len * 0.35, w * 0.75)];
    if (!glass) {
      poly(shape, (x, y) => {
        const u = (x - cx) * ca + (y - cy) * sa;
        return u < len * 0.3 ? 0.7 : (y > cy + len * 0.45 ? 0.85 : 1);
      }, 2.4);
      path([P(6, 0), P(len * 0.7, 0)], "K", 1);
      path([P(9, -2), P(len * 0.65, -w * 0.45)], 0.55, 1);
      path([P(9, 2), P(len * 0.65, w * 0.45)], 0.55, 1);
    } else {
      poly(shape, (x, y) => (mod(x, 4) === 0 && mod(y, 4) === 0 ? "W" : (mod(x + 2, 4) === 0 && mod(y + 2, 4) === 0 ? "W" : "K")), 2);
      path(shape.concat([shape[0]]), "W", 1.8);
      path([P(5, 0), P(len * 0.8, 0)], "W", 1);
      path([P(len * 0.35, 0), P(len * 0.7, -w * 0.55)], "W", 1);
      path([P(len * 0.35, 0), P(len * 0.7, w * 0.55)], "W", 1);
      path([P(len * 0.55, -w * 0.72), P(len * 0.88, -w * 0.45)], "W", 2.6);
    }
  }
  function centre(x, y, r) {
    ell(x, y, r, r, hatch(3, 1, 1, 1), 2);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.5;
      ell(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2), 2.4, 2.4, "W", 1.4);
      dot(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2), 1);
    }
    ell(x, y, r * 0.45, r * 0.45, "W", 1.2);
  }
  // 雨粒が当たるコマ（順に透けて、後で白へ戻る）
  function glassState(f, i) {
    const k = mod(f - 6 - i * 4, 48);
    return k < 22 ? 1 : 0;
  }
  function drop(x, y) {
    poly([[x, y - 8], [x + 3.2, y - 1], [x + 3, y + 2], [x, y + 3.5], [x - 3, y + 2], [x - 3.2, y - 1]], "W", 1.8);
    dot(x, y + 1, 1); dot(x + 1, y + 1, 1); dot(x + 1, y, 1);
  }
  function scene(f) {
    bake("leaves", leaves);
    const big = [78, 58], small = [118, 70];
    const order = [4, 0, 2, 5, 1, 3];
    const tips = [];
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + i * TAU / 6;
      const slot = order.indexOf(i);
      const gs = glassState(f, slot);
      bake("b" + i + gs, () => petal(big[0], big[1], a, 41, 17, gs));
      tips.push([big[0] + Math.cos(a) * 30, big[1] + Math.sin(a) * 30, slot]);
    }
    bake("c1", () => centre(big[0], big[1], 8));
    for (let i = 0; i < 6; i++) {
      const gs = glassState(f, i + 3);
      bake("s" + i + gs, () => petal(small[0], small[1], i * TAU / 6, 21, 9, gs));
    }
    bake("c2", () => centre(small[0], small[1], 4));
    // つぼみ
    bake("bud", () => {
    path(curve([74, 100], [46, 90], [36, 68], 10), "W", 3, 2);
    ell(34, 62, 7, 9, [0.6, 1.3], 2.2, -0.4);
    path(curve([30, 58], [36, 60], [37, 69], 6), "K", 1.2);
    });
    // 雨粒と波紋
    for (const [x, y, slot] of tips) {
      const k = mod(f - 6 - slot * 4, 48);
      if (k >= 40) { const d = 48 - k; drop(x + d * 1.2, Math.max(22, y - d * 7)); }
      else if (k < 8) {
        const r = 3 + k * 1.3;
        arc(x, y, r, r * 0.55, 0, TAU, k < 4 ? "K" : 0.3, 1.4);
        if (k < 5) { bead(x - r, y - 4 - k, 1, 1); bead(x + r, y - 5 - k * 0.6, 1, 1); bead(x + 1, y - 8 - k, 0.6, 1); }
      }
    }
    twinkle(f, 14, 66, 38, 5);
    twinkle(f, 30, 100, 48, 5);
    twinkle(f, 42, 26, 104, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return nat_skeleton_flower_diphylleia_mono;
},
function(){
const mon_honeycomb_golem_mono = (() => {
  // 黄金の六角巣板で体が組まれた丸い蜂蜜精　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  // 六角の巣房で区切った面
  function comb(cx, cy, rx, ry, seed) {
    const R = 11.5, w = Math.sqrt(3) * R;
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const light = clamp(0.95 - (u * 0.45 + v * 0.55 + (u * u + v * v) * 0.35) * 0.9);
      const px = x - cx, py = y - cy;
      let q = (px * Math.sqrt(3) / 3 - py / 3) / R, r = (py * 2 / 3) / R;
      let s = -q - r, a = Math.round(q), b = Math.round(r), c = Math.round(s);
      const da = Math.abs(a - q), db = Math.abs(b - r), dc = Math.abs(c - s);
      if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c;
      const ox = px - w * (a + b / 2), oy = py - 1.5 * R * b;
      const d = Math.max(Math.abs(ox), Math.abs(ox / 2 + oy * 0.866), Math.abs(ox / 2 - oy * 0.866)) / (w / 2);
      if (d > 0.84) return "K";
      if (d > 0.66) return (ox + oy < 0) ? (light > 0.35 ? "W" : 0.5) : light * 0.45;
      const h = hash(a + seed, b);
      return clamp(light * (h < 0.3 ? 0.55 : 0.95) + (ox + oy < -4 ? 0.2 : 0));
    };
  }
  function hexa(x, y, r, a) {
    const p = [];
    for (let i = 0; i < 6; i++) p.push([x + Math.cos(a + i * TAU / 6) * r, y + Math.sin(a + i * TAU / 6) * r]);
    return p;
  }
  function scene(f, t) {
    const b = Math.sin(t * 2);
    const hop = Math.round(Math.max(0, b) * 8);
    const sq = Math.max(0, -b);
    // 影
    ell(78, 136, 40 - hop * 1.6, 6, 0.12, 1.4);
    const lv = Math.round(sq * 3);
    const rx = 45 + lv * 1.7, ry = 45 - lv * 1.7;
    const cy = Math.round(130 - ry - 4 - hop);
    // 足
    for (const d of [-1, 1]) {
      const x = 78 + d * 24;
      bake("foot" + d, () => poly(hexa(x, 128, 13, 0), comb(x, 126, 18, 16, d + 4), 2.8), 0, -Math.round(hop * 0.7));
    }
    // 腕
    for (const d of [-1, 1]) {
      const x = 78 + d * (45 + 5), y = 90;
      bake("arm" + d, () => poly(hexa(x, y, 13, Math.PI / 6), comb(x, y, 16, 16, d + 9), 2.8), d * Math.round(lv * 1.7), cy + 10 - Math.round(b * 5) - y);
    }
    // 胴体
    bake("body" + lv, () => {
      const body = [], y0 = 130 - ry - 4;
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * TAU;
        body.push([78 + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.85) * rx, y0 + Math.sin(a) * ry]);
      }
      poly(body, comb(78, y0, rx, ry, 1), 2.8);
    }, 0, cy - Math.round(130 - ry - 4));
    // 頭の芽
    const top = cy - Math.round(ry);
    bake("bud", () => poly(hexa(78, 40, 11, 0), comb(78, 40, 14, 14, 2), 2.6), 0, top - 41);
    // 垂れる蜜
    const d1 = 16 + Math.sin(t * 2 - 1.2) * 4;
    const honey = (x, y, l) => (l > 0.3 ? "W" : 0.7);
    poly([[53, top + 14], [58, top + 5], [68, top - 1], [88, top - 1], [99, top + 6], [103, top + 15], [97, top + 17], [93, top + 11], [88, top + 10], [86, top + 16], [81, top + 17], [78, top + 10], [70, top + 9], [66, top + 13], [60, top + 11], [58, top + 18]], honey, 3.4);
    cap(62, top + 9, 62, top + 7 + d1, 3.6, 5, honey, 3);
    cap(94, top + 10, 94, top + 3 + d1 * 0.7, 3, 4, honey, 3);
    path(curve([66, top + 3], [76, top - 1], [86, top + 2], 8), "W", 2);
    dot(61, top + 6 + d1, 2); dot(61, top + 5 + d1, 2);
    // 落ちる蜜滴
    const k = mod(f, 24);
    if (k > 6) {
      const dy = (k - 6) ** 2 * 0.16;
      const y = top + 14 + d1 + dy;
      if (y < 126) { ell(48 - (k - 6) * 0.6, y, 3, 4, "W", 2); }
    }
    // 顔
    const blink = f >= 20 && f < 28;
    for (const d of [-1, 1]) {
      const x = 78 + d * 17, y = cy + 2;
      if (blink) {
        path(curve([x - 9, y + 3], [x, y - 8], [x + 9, y + 3], 10), "W", 7, 0);
        path(curve([x - 9, y + 3], [x, y - 8], [x + 9, y + 3], 10), "K", 3.4);
      } else {
        ell(x, y, 10, 12, "W", 2.2);
        ell(x - d, y + 1, 7, 9, "K", 0);
        ell(x - d - 2.5, y - 3, 2.8, 3.2, "W", 0);
        rect(x - d + 2, y + 4, 2, 2, "W");
      }
      ell(78 + d * 30, cy + 16, 6, 3.4, hatch(3, 1, -1, 1), 1.4);
    }
    poly([[66, cy + 17], [90, cy + 17], [86, cy + 26], [78, cy + 29], [70, cy + 26]], "W", 2);
    poly([[69, cy + 19], [87, cy + 19], [84, cy + 24], [78, cy + 26], [72, cy + 24]], "K", 0);
    ell(78, cy + 25, 5, 2.4, 0.55, "in");
    twinkle(f, 4, 40, 40, 5);
    twinkle(f, 18, 121, 55, 6);
    twinkle(f, 34, 110, 28, 4);
    twinkle(f, 40, 24, 70, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return mon_honeycomb_golem_mono;
},
function(){
const char_umbrella_craftsman_mono = (() => {
  // 竹骨に色和紙を丁寧に貼る和傘職人　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const UX = 99, UY = 66;
  // 和傘（中心から放射する竹骨）
  function umbrella(spin) {
    const n = 16;
    const rim = [];
    for (let i = 0; i < n * 4; i++) {
      const a = spin + i / (n * 4) * TAU;
      const sag = 1 - 0.035 * Math.sin((i % 4) / 4 * Math.PI);
      rim.push([UX + Math.cos(a) * 46 * sag, UY + Math.sin(a) * 52 * sag]);
    }
    poly(rim, (x, y) => {
      const u = (x - UX) / 46, v = (y - UY) / 52;
      const r = Math.hypot(u, v);
      const a = Math.atan2(v, u) - spin;
      const rib = mod(a, TAU / n);
      const dr = Math.min(rib, TAU / n - rib) * r * 49;
      if (dr < 0.8 && r > 0.2) return "W";
      if (r > 0.86) return "K";
      if (r > 0.79 && r < 0.86) return "W";
      if (r > 0.42 && r < 0.48) return "W";
      const side = Math.floor(mod(a, TAU) / (TAU / n)) % 2;
      return clamp(0.5 - (u * 0.4 + v * 0.5) * 0.45 - side * 0.13);
    }, 2.8);
    ell(UX, UY, 9, 10, "K", 2);
    ell(UX, UY, 5.5, 6, (x, y, l) => clamp(l * 1.3), 1.4);
    ell(UX, UY, 2, 2, "K", 0);
  }
  const kimono = (x, y) => {
    if (mod(x, 7) === 0 && mod(y, 7) === 0) return "W";
    if (mod(x - 3, 7) === 0 && mod(y - 3, 7) === 0) return "W";
    return "K";
  };
  function mat() {
    poly([[14, 126], [139, 126], [146, 141], [11, 141]], (x, y) => (mod(y, 3) === 0 ? "K" : (mod(x, 9) === 0 ? 0.5 : 1)), 2.4);
    rect(11, 137, 135, 4, hatch(4, 1, 1, 2), 1.6);
  }
  function body() {
    // 膝と胴
    poly([[18, 135], [15, 122], [24, 112], [62, 112], [80, 119], [82, 134], [70, 136]], kimono, 2.8);
    poly([[27, 116], [25, 89], [31, 73], [42, 68], [56, 70], [64, 80], [66, 116]], kimono, 2.8);
    path(curve([20, 126], [40, 118], [76, 124], 10), "W", 1.6);
    path(curve([29, 80], [27, 98], [31, 112], 8), "W", 1.6);
    // 襟と帯
    path([[40, 69], [50, 87], [58, 70]], "W", 4.6, 1.4);
    path([[43, 70], [50, 82], [55, 70]], 0.5, 1.4);
    rect(28, 103, 38, 9, "W", 2);
    rect(28, 106, 38, 3, hatch(3, 1, 0, 1));
    ell(35, 108, 4, 6, "W", 1.6);
  }
  function head(tilt) {
    const x = 47, y = 50 + tilt;
    cap(x, y + 12, x, y + 19, 6, 6, 0.7, 2);
    ell(x, y, 17, 18, [0.75, 1.3], 2.8);
    // 髪と髷
    poly([[x - 18, y + 8], [x - 19, y - 6], [x - 12, y - 17], [x, y - 20], [x + 13, y - 16], [x + 18, y - 4], [x + 13, y - 7], [x + 8, y - 12], [x - 4, y - 9], [x - 10, y - 8], [x - 12, y + 5]], (X, Y) => (mod(X + Y * 2, 7) === 0 ? "W" : "K"), 2);
    ell(x - 3, y - 22, 7, 6, hatchW(4, 1, -1, 1), 2.2);
    seg(x - 9, y - 18, x + 4, y - 18, "W", 2, 1);
    ell(x - 10, y + 5, 3, 4, "W", 1.4);
    // 眼鏡
    for (const dx of [-1, 13]) {
      ell(x + dx, y + 1, 6, 5.5, "K", 0);
      ell(x + dx, y + 1, 4, 3.6, "W", 0);
      path([[x + dx - 2, y + 2], [x + dx, y + 1], [x + dx + 2, y + 2]], "K", 1.8);
    }
    seg(x + 5, y, x + 7, y, "K", 1.6);
    seg(x - 7, y + 1, x - 10, y + 3, "K", 1.4);
    path(curve([x + 2, y + 11], [x + 6, y + 14], [x + 10, y + 11], 6), "K", 1.6);
  }
  function pot() {
    poly([[89, 120], [113, 120], [110, 134], [92, 134]], (x, y, l) => clamp(0.15 + l), 2.4);
    ell(101, 120, 12, 4, "W", 2);
    ell(101, 120, 8, 2.4, 0.45, 1);
    seg(92, 127, 110, 127, "K", 1.6);
  }
  function scene(f, t) {
    const sp = Math.round(Math.sin(t) * 4);
    bake("umb" + sp, () => umbrella(sp * 0.055));
    bake("base", () => { mat(); body(); });
    const tilt = Math.round(Math.sin(t * 2) * 1.4);
    bake("head" + tilt, () => head(tilt));
    // 傘を支える腕
    bake("arm", () => {
      cap(32, 84, 44, 108, 9, 8, kimono, 2.4);
      cap(44, 108, 73, 106, 8, 6, kimono, 2.4);
      ell(77, 105, 6, 5.5, [0.7, 1.3], 2);
    });
    // 筆を動かす腕
    const s = Math.sin(t * 3);
    const hx = 70 + s * 4, hy = 75 + s * 7;
    cap(56, 77, 60, 94, 9, 8, kimono, 2.4);
    cap(60, 94, hx - 3, hy + 3, 8, 6, kimono, 2.4);
    path([[57, 74], [64, 87], [hx - 4, hy + 5]], "W", 1.4);
    seg(hx - 4, hy + 6, hx + 14, hy - 9, "W", 3.2, 1.8);
    cap(hx + 13, hy - 8, hx + 20, hy - 14, 3.6, 1.2, "K", 1.6);
    seg(hx + 14, hy - 10, hx + 19, hy - 14, "W", 1.2);
    ell(hx, hy, 6, 5.5, [0.7, 1.3], 2);
    seg(hx - 2, hy + 1, hx + 4, hy - 1, "K", 1);
    bake("pot", pot);
    twinkle(f, 6, 118, 36, 6);
    twinkle(f, 22, 128, 84, 5);
    twinkle(f, 38, 86, 26, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return char_umbrella_craftsman_mono;
},
function(){
const daily_glass_cruet_vinegar_spray_mono = (() => {
  // 細霧で油を吹きかける銀蓋のオイルスプレー瓶　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const bottle = [[31, 66], [39, 56], [40, 46], [62, 46], [63, 56], [71, 66], [73, 78], [73, 132], [68, 139], [34, 139], [29, 132], [29, 78]];
  function glass() {
    poly(bottle, (x, y) => (x < 34 || x > 69 ? 0.5 : "W"), 2.8);
  }
  function oil(f) {
    const t = f * TAU / 48;
    const level = x => 77 + Math.sin(x * 0.18 + t * 2) * 1.4;
    area(33, 70, 69, 136, (x, y) => {
      if (y < level(x)) return 0;
      if (y > 133 && (x < 36 || x > 66)) return 0;
      if (y < level(x) + 2.5) return 1;
      if (x >= 37 && x <= 40) return 2;
      if (x === 43) return 2;
      const u = (x - 33) / 36;
      return ink(clamp(0.72 - Math.max(0, u - 0.45) * 0.9 - (y - 80) / 300), x, y, 0);
    }, 0);
    // 泡
    for (let i = 0; i < 6; i++) {
      const k = mod(f / 48 + hash(i, 2), 1);
      const x = 46 + hash(i, 8) * 17 + Math.sin(k * TAU * 2 + i) * 1.5, y = 130 - k * 46;
      bead(x, y, i % 2 ? 1 : 1.6, 1);
    }
  }
  function label() {
    rect(38, 99, 26, 24, "W", 2);
    rect(40, 101, 22, 20, (x, y) => (x < 41 || x > 60 || y < 102 || y > 119 ? "K" : "W"));
    path(curve([45, 116], [50, 112], [57, 105], 8), "K", 1.4);
    for (const [x, y, a] of [[47, 110, -0.2], [54, 114, 0.9], [53, 106, 0.1]]) ell(x, y, 4, 2, "K", 0, a);
    path([[31, 74], [31, 128]], "W", 1.4);
  }
  function pump(press) {
    // 首の金具
    rect(38, 39, 27, 10, (x, y) => (mod(x, 4) === 0 ? "K" : (x > 55 ? 0.55 : 1)), 2.4);
    rect(45, 29 + press, 13, 12 - press, (x, y) => (x > 53 ? 0.4 : (x < 48 ? 0.75 : 1)), 2.2);
    // ノズル頭
    const y = 16 + press;
    poly([[36, y + 2], [41, y - 2], [62, y - 2], [66, y + 1], [78, y + 3], [78, y + 11], [66, y + 12], [62, y + 14], [40, y + 14], [36, y + 10]], (x, Y) => {
      if (Y < y + 3) return "W";
      if (Y > y + 9) return 0.3;
      return mod(Y, 3) === 0 ? 0.6 : 0.92;
    }, 2.8);
    rect(78, y + 3, 4, 9, "K");
    dot(80, y + 7, 2);
  }
  function olive(x, y, r, a) {
    ell(x, y, r, r * 1.25, [0, 0.55], 2.4, a);
    ell(x - r * 0.35, y - r * 0.4, 2, 2.6, "W", 0, a);
  }
  function leaf(x, y, a, len) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    poly([P(0, 0), P(len * 0.3, -6), P(len * 0.7, -5), P(len, 0), P(len * 0.65, 6), P(len * 0.3, 5)], (X, Y) => (mod(X - Y, 4) === 0 ? "W" : 0.3), 2.4);
    path([P(2, 0), P(len - 4, 0)], "W", 1.2);
  }
  function branch() {
    path(curve([141, 131], [118, 122], [99, 104], 10), "W", 3.4, 2);
    leaf(123, 122, -1.35, 30);
    leaf(108, 111, -2.5, 27);
    leaf(116, 117, 2.75, 27);
    leaf(101, 106, -1.1, 25);
    olive(103, 126, 9, 0.5);
    olive(122, 129, 8, -0.4);
    olive(88, 129, 7.5, -0.7);
  }
  function mist(f) {
    const k = mod(f - 8, 48);
    if (k > 30) return;
    const y0 = 24;
    for (let i = 0; i < 34; i++) {
      const delay = hash(i, 11) * 13;
      const age = (k - delay) / 20;
      if (age <= 0 || age >= 1) continue;
      const spread = ((i % 7) / 6 - 0.5) * 1.3 + (hash(i, 4) - 0.5) * 0.25;
      const d = 5 + age * (38 + hash(i, 6) * 24);
      const x = 83 + Math.cos(spread) * d, y = y0 + 1 + Math.sin(spread) * d + age * age * 12;
      bead(x, Math.max(14, y), age < 0.3 ? 1.2 : (age < 0.65 ? 0.8 : 0.4), 1);
    }
  }
  function scene(f) {
    const k = mod(f - 6, 48);
    const press = k < 4 ? k + 1 : (k < 10 ? 5 : (k < 15 ? 14 - k : 0));
    bake("glass", glass);
    oil(f);
    bake("front", () => { label(); branch(); });
    pump(Math.max(0, press));
    mist(f);
    const g2 = mod(f, 24);
    seg(66, 68 + g2 * 2, 66, 76 + g2 * 2, "W", 2.6);
    twinkle(f, 2, 40, 62, 5);
    twinkle(f, 24, 46, 20, 5);
    twinkle(f, 36, 100, 126, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return daily_glass_cruet_vinegar_spray_mono;
},
function(){
const fx_firefly_lantern_spiral_mono = (() => {
  // 若緑の蛍火が螺旋を描いて集まる夜の光効果　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function fly(x, y, a, s, flap) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + (u * ca - v * sa) * s, y + (u * sa + v * ca) * s];
    // 翅
    for (const d of [-1, 1]) {
      const w = P(1, d * (6 + flap));
      ell(w[0], w[1], 5 * s, 2.8 * s, hatch(3, 1, 1, 1), 1.4, a - d * 0.9);
    }
    // 光る腹と頭
    const tail = P(-3, 0), head = P(5, 0);
    ell(tail[0], tail[1], 5.4 * s, 4.6 * s, "W", 2.2, a);
    ell(head[0], head[1], 3 * s, 3 * s, "K", 1, a);
    dot(head[0], head[1] - 1, 2);
  }
  function core(f, t) {
    const p = Math.sin(t * 4);
    // 光の筋
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + t / 12;
      const r0 = 23 + p * 1.5, r1 = (i % 2 ? 29 : 34) + p * 3;
      cap(78 + Math.cos(a) * r0, 78 + Math.sin(a) * r0, 78 + Math.cos(a) * r1, 78 + Math.sin(a) * r1, 2.4, 0.6, "W", 1.6);
    }
    const R = 19 + p * 2;
    ell(78, 78, R, R, (x, y) => {
      const d = Math.hypot(x - 78, y - 78) / R;
      if (d < 0.55) return "W";
      if (d > 0.8 && d < 0.88) return "W";
      return clamp(1.35 - d * 1.1);
    }, 2.8);
    ell(74, 73, 4, 3, "W", 0, -0.6);
    spark(78, 78, 5 + p * 2);
  }
  function scene(f, t) {
    core(f, t);
    const n = 12;
    for (let i = 0; i < n; i++) {
      const ph = mod(f / 48 + i / n, 1);
      const at = q => {
        const r = 63 - q * 41, a = i * TAU * 5 / n + q * TAU * 0.62;
        return [78 + Math.cos(a) * r, 78 + Math.sin(a) * r];
      };
      const s = ph < 0.1 ? 0.45 + ph * 5.5 : (ph > 0.84 ? Math.max(0.3, 1 - (ph - 0.84) * 4.4) : 1);
      // 尾
      for (let j = 6; j >= 1; j--) {
        const q = ph - j * 0.028;
        if (q < 0) continue;
        const p = at(q);
        bead(p[0], p[1], j < 3 ? 1.6 : (j < 5 ? 1 : 0.4), 1.1);
      }
      const p = at(ph), n2 = at(ph + 0.02);
      fly(p[0], p[1], Math.atan2(n2[1] - p[1], n2[0] - p[0]), s, mod(f + i, 4) < 2 ? 1 : -1);
    }
    twinkle(f, 0, 40, 28, 5);
    twinkle(f, 12, 126, 44, 4);
    twinkle(f, 26, 112, 132, 5);
    twinkle(f, 37, 24, 108, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return fx_firefly_lantern_spiral_mono;
},
function(){
const gui_crop_growth_stage_mono = (() => {
  // 芽から実りまでを示す三段階の農作成長UI　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const HX = [39, 78, 117], HY = 75;
  function leaf(x, y, a, len, w) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    poly([P(0, 0), P(len * 0.3, -w), P(len * 0.7, -w * 0.8), P(len, 0), P(len * 0.7, w * 0.8), P(len * 0.3, w)], (X, Y, l) => (mod(X + Y, 4) === 0 ? "K" : clamp(0.3 + l * 0.8)), 2);
    path([P(2, 0), P(len * 0.75, 0)], "K", 1);
  }
  function panel() {
    const wood = (x, y) => {
      const h = hash(x >> 4, y);
      if (mod(y + Math.round(Math.sin(x * 0.07) * 2), 5) === 0 && h > 0.25) return "K";
      return y < 70 ? 0.68 : 0.42;
    };
    poly([[17, 38], [139, 38], [146, 45], [146, 112], [139, 119], [17, 119], [10, 112], [10, 45]], wood, 2.8);
    rect(17, 45, 122, 67, "K");
    rect(19, 47, 118, 63, (x, y) => (mod(x, 6) === 0 && mod(y, 6) === 0 ? "K" : "W"));
    path([[13, 46], [18, 41], [138, 41]], "W", 2);
    for (const [x, y] of [[15, 43], [141, 43], [15, 114], [141, 114]]) { ell(x, y, 3.4, 3.4, "W", 1.8); seg(x - 2, y + 1, x + 2, y - 1, "K", 1); }
    // 三つの丸窓
    for (const x of HX) {
      ell(x, HY, 18, 18, wood, 2);
      ell(x, HY, 15.5, 15.5, (X, Y) => (Y > HY + 9 ? (mod(X + Y, 3) === 0 ? "W" : "K") : "W"), 1.6);
    }
    // 矢印
    for (const x of [58.5, 97.5]) poly([[x - 4, HY - 3], [x, HY - 3], [x, HY - 7], [x + 5, HY], [x, HY + 7], [x, HY + 3], [x - 4, HY + 3]], "K", 1);
    // 上のつる草
    path(curve([44, 37], [78, 22], [112, 37], 14), "W", 3.6, 2);
    leaf(56, 31, -2.5, 19, 7); leaf(66, 28, -1.0, 16, 6); leaf(100, 31, -0.6, 19, 7); leaf(90, 28, -2.2, 16, 6);
    ell(78, 30, 6, 6, (X, Y, l) => (l > 0.6 ? "W" : 0.5), 2);
  }
  // 丸窓の中は黒いシルエットではっきり描く
  function blade(x, y, a, len, w) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    poly([P(0, 0), P(len * 0.3, -w), P(len * 0.7, -w * 0.85), P(len, 0), P(len * 0.7, w * 0.85), P(len * 0.3, w)], "K", 0);
    path([P(3, 0), P(len * 0.7, 0)], "W", 1);
  }
  function sprout(x, sw) {
    path(curve([x, HY + 10], [x - 1, HY + 3], [x + sw * 0.4, HY - 1], 8), "K", 3);
    blade(x + sw * 0.4, HY, -2.6 + sw * 0.05, 13, 5);
    blade(x + sw * 0.4, HY, -0.55 + sw * 0.05, 13, 5);
  }
  function budStalk(x, sw) {
    const bx = x + sw * 0.5;
    path(curve([x, HY + 10], [x + 2, HY + 3], [bx, HY - 2], 8), "K", 3);
    blade(x + 1, HY + 7, -2.7, 12, 4);
    blade(x + 1, HY + 5, -0.4, 12, 4);
    poly([[bx, HY - 13], [bx + 5, HY - 8], [bx + 5, HY - 3], [bx, HY], [bx - 5, HY - 3], [bx - 5, HY - 8]], "K", 0);
    path([[bx, HY - 10], [bx - 2, HY - 6], [bx - 1, HY - 3]], "W", 1.8);
    path([[bx - 5, HY - 2], [bx - 2, HY - 5], [bx, HY], [bx + 2, HY - 5], [bx + 5, HY - 2]], "K", 1.6);
  }
  function tomato(x, sw) {
    const cx = x + sw * 0.4, cy = HY + 2;
    path([[x, HY - 13], [cx, cy - 8]], "K", 2.4);
    ell(cx, cy, 10.5, 9.5, "K", 0);
    ell(cx - 4, cy - 2, 2.8, 2.4, "W", 0, -0.6);
    arc(cx, cy, 7.5, 6.5, 0.4, 1.5, "W", 1.4);
    poly(starPts(cx, cy - 8, 8, 2.6, 5, -Math.PI / 2 + 0.3), "K", 0);
    path([[cx - 4, cy - 7], [cx, cy - 8], [cx + 4, cy - 7]], "W", 1);
  }
  function medal(x, on) {
    ell(x, 130, 8.5, 8.5, on ? "W" : [0.05, 0.4], 2.4);
    if (on) path([[x - 4, 130], [x - 1, 133], [x + 5, 126]], "K", 2.6);
    else ell(x, 130, 2.4, 2.4, "W", 0);
  }
  function scene(f, t) {
    bake("panel", panel);
    const sw = Math.sin(t * 2) * 3;
    sprout(HX[0], sw);
    budStalk(HX[1], Math.sin(t * 2 - 1) * 3);
    tomato(HX[2], Math.sin(t * 2 - 2) * 3);
    // 左から右へ順に完了の光
    const stage = Math.floor(mod(f - 4, 48) / 12);
    for (let i = 0; i < 3; i++) {
      const on = stage === 3 || i <= stage;
      seg(HX[i], 119, HX[i], 122, "W", 3, 1.6);
      medal(HX[i], on);
      if (i < 2) seg(HX[i] + 12, 130, HX[i] + 27, 130, (stage === 3 || i < stage) ? "W" : 0.3, 3.4, 1.8);
      const k = mod(f - 4 - i * 12, 48);
      if (k < 14) {
        const r = 14 + k * 0.5;
        arc(HX[i], HY, r, r, 0, TAU, "W", k < 8 ? 3.4 : 2, 1.6);
        for (let j = 0; j < 8; j++) {
          const a = j * TAU / 8 + 0.39;
          if (k < 10) bead(HX[i] + Math.cos(a) * (19 + k), HY + Math.sin(a) * (19 + k), k < 6 ? 1.4 : 0.6, 1.2);
        }
        spark(HX[i] + 11, HY - 12, 6 - k * 0.4);
      }
    }
    twinkle(f, 40, 130, 24, 5);
    twinkle(f, 20, 26, 26, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return gui_crop_growth_stage_mono;
},
function(){
const veh_london_black_cab_mono = (() => {
  // 丸いおでこが愛らしい漆黒のクラシック乗合車　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), cache = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 濃淡: "K" / "W" / 白の割合 / [暗部, 明部] / 関数(x, y, 光)
  function ink(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t > bayer(x, y) ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push([a, b]);
    return (discs[r] = o);
  }
  // 形の外側に黒い輪郭を付けて書き込む（line="in" は描画済みの面の内側だけ）
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return ink(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? ink(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)))
      : 0, line);
  }
  function rect(x, y, w, h, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => (X >= x && Y >= y && X < x + w && Y < y + h)
      ? ink(tone, X, Y, clamp(1 - ((X - x) / w * 0.6 + (Y - y) / h * 0.4))) : 0, line === undefined ? 0 : line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.25) return 0;
      return ink(tone, x, y, clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w の折れ線。edge で黒ふちの太さを指定
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return ink(tone, x, y, 0.5);
      }
      return 0;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function curve(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = cache[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = cache[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  // 黒ふち付きの十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  // f が at になった瞬間から10コマきらめく
  function twinkle(f, at, x, y, R, P) {
    const t = mod(f - at, P || 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + (edge === undefined ? 1.5 : edge))) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気（48コマで一巡）
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - f / 2 + seed * 5, 12) >= 8) continue;
      list.push([x + Math.sin(k * 0.24 - f * TAU / 24 + seed) * 3.2, y - k, k < h - 5 ? 1.3 : 0.7]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.3)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 斜線と点の模様
  const hatch = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "K" : "W");
  const hatchW = (gap, dx, dy, w) => (x, y) => (mod(x * dx + y * dy, gap) < (w || 1) ? "W" : "K");
  function starPts(cx, cy, R, r, n, a) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const q = (a === undefined ? -Math.PI / 2 : a) + i * Math.PI / n, d = i % 2 ? r : R;
      p.push([cx + Math.cos(q) * d, cy + Math.sin(q) * d]);
    }
    return p;
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  // 左を前にした側面。黒い車体は白い反射で立体感を出す
  function paint(x, y) {
    return (mod(x, 4) === 0 && mod(y, 4) === 0 && y > 98) ? "W" : "K";
  }
  function body() {
    const shell = [[15, 112], [15, 92], [19, 84], [30, 80], [46, 77], [56, 52], [64, 45], [82, 41], [108, 42], [124, 48], [133, 60], [137, 80], [143, 88], [144, 112], [136, 118], [22, 118]];
    poly(shell, paint, 2.8);
    // 窓
    const sky = (x, y) => {
      const d = mod(x + y, 34);
      if (d < 5) return "W";
      return d < 9 ? 0.75 : 0.42;
    };
    const panes = [
      [[53, 76], [61, 55], [66, 51], [69, 51], [69, 76]],
      [[74, 76], [74, 49], [83, 47], [96, 47], [96, 76]],
      [[101, 76], [101, 47], [112, 48], [121, 53], [127, 63], [129, 76]]
    ];
    for (const p of panes) {
      poly(p, "W", 0);
      const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length;
      poly(p.map(([x, y]) => [x + (cx - x) * 0.14, y + (cy - y) * 0.12]), sky, 1.2);
    }
    // 運転手の影
    ell(85, 63, 5, 5.5, "K", 0);
    poly([[77, 75], [79, 70], [91, 70], [93, 75]], "K", 0);
    rect(81, 57, 10, 3, "K");
    // 反射線と扉
    path([[47, 80], [57, 56], [65, 49], [82, 45], [107, 46], [121, 51], [130, 62], [134, 80]], "W", 1.4);
    path([[18, 90], [23, 85], [45, 81], [134, 82], [141, 90]], "W", 2.6);
    for (const x of [72, 99]) { seg(x, 79, x, 112, "W", 1); seg(x - 10, 87, x - 5, 87, "W", 2.4); }
    seg(20, 104, 141, 104, 0.6, 1.4);
    // 前の格子と丸ライト
    rect(14, 94, 14, 17, "W", 2);
    for (let x = 17; x < 27; x += 3) rect(x, 96, 1, 13, "K");
    ell(34, 93, 7, 7.5, "W", 2.4);
    ell(34, 93, 4, 4.5, (x, y, l) => clamp(0.4 + l), 1.2);
    dot(32, 91, 2); dot(33, 91, 2); dot(32, 92, 2);
    rect(137, 92, 6, 11, "W", 1.6);
    rect(138, 94, 4, 7, hatch(3, 1, 1, 2));
    // バンパー
    cap(17, 116, 32, 116, 3, 3, "W", 2.2);
    cap(132, 116, 141, 116, 3, 3, "W", 2.2);
    rect(58, 115, 38, 5, 0.8, 2);
    // 泥よけ
    for (const x of [43, 115]) {
      ell(x, 116, 20, 20, paint, 0);
      arc(x, 116, 20, 20, Math.PI, TAU, "W", 2.6, 1.4);
    }
    // ドアミラー
    seg(50, 76, 45, 70, "W", 2, 1.4);
    ell(44, 68, 4, 5, [0.3, 1], 2);
  }
  function wheel(x, y, a) {
    ell(x, y, 16.5, 16.5, "K", 2);
    arc(x, y, 14, 14, 0, TAU, 0.45, 1.4);
    ell(x, y, 10, 10, [0.55, 1.2], 2);
    for (let i = 0; i < 4; i++) {
      const q = a + i * TAU / 4;
      ell(x + Math.cos(q) * 6, y + Math.sin(q) * 6, 1.8, 1.8, "K", 0);
    }
    ell(x, y, 3, 3, "W", 1.4);
  }
  function lamp(lit, f) {
    const paintLamp = lit ? (x, y, l) => (l > 0.3 ? "W" : 0.75) : (x, y, l) => clamp(l * 0.55);
    poly([[80, 40], [81, 30], [86, 27], [104, 27], [109, 30], [110, 40]], paintLamp, 2.6);
    rect(78, 38, 34, 5, "W", 2);
    for (let x = 86; x <= 104; x += 6) rect(x, 31, 3, 5, "K");
    if (lit) {
      const g2 = mod(f, 12) < 6 ? 0 : 3;
      for (const a of [-2.95, -2.4, -1.92, -1.22, -0.74, -0.19]) {
        seg(95 + Math.cos(a) * (21 + g2), 34 + Math.sin(a) * (15 + g2), 95 + Math.cos(a) * (30 + g2), 34 + Math.sin(a) * (22 + g2), "W", 2.6, 1.6);
      }
    }
  }
  function scene(f, t) {
    // 影と路面
    ell(79, 135, 66, 5, (x, y) => (mod(x + y, 2) ? "K" : 0.2), 0);
    for (let i = 0; i < 6; i++) {
      const x = 136 - mod(i * 20 - f * 2.5, 120);
      seg(x - 4, 141, x + 4, 141, "W", 2, 1.4);
    }
    const bob = Math.round(Math.sin(t * 4) * 1.4);
    bake("body", body, 0, bob);
    lampAt(f, bob);
    const spin = -f * TAU / 4 / 12;
    wheel(43, 119, spin);
    wheel(115, 119, spin);
    // 排気
    for (let i = 0; i < 2; i++) {
      const k = mod(f + i * 12, 24) / 24;
      const r = 2 + k * 3;
      if (k < 0.8) ell(138 + k * 4, 126 - k * 14, r, r, (x, y) => (hash(x, y) < k * 0.8 ? "K" : "W"), 1.4);
    }
    twinkle(f, 8, 34, 92, 7);
    twinkle(f, 24, 64, 46, 5);
    twinkle(f, 38, 128, 66, 4);
  }
  function lampAt(f, bob) {
    const lit = mod(f, 24) < 16;
    const key = "lamp" + (lit ? (mod(f, 12) < 6 ? 1 : 2) : 0);
    bake(key, () => lamp(lit, f), 0, bob);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return veh_london_black_cab_mono;
}
]);
