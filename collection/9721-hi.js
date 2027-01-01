window.pixelBatch("9721-hi",[
function(){
const drink_blue_hawaii_soda_hi = (() => {
  // 青いクリームソーダ　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const LIQ = M("0b2168 10358f 164fbb 1d72dd 2f9bf0 5cc6f9 a4eaff");
  const GLASS = M("5f7db0 85a6d0 abc9e8 cfe5f8 ebf8ff ffffff");
  const ICE = M("1f68c4 3290e4 55b6f4 86d6fb bdefff effdff");
  const CREAM = M("9d727e c4998c e3c3a6 f6dfbd fff0d4 fffbee ffffff");
  const CHERRY = M("45061a 750b23 ab102b dd2236 fb4f50 ff9d92");
  const STRAW = M("6d0a24 a5152c d92c39 fb605a ffa596");
  const PAPER = M("8b83ad b5afd0 d8d5ea f0eef9 fdfcff ffffff");
  const bowl = spline([[42, 58], [45, 73], [51, 91], [60, 108], [72, 120], [80, 123], [88, 120], [100, 108], [109, 91], [115, 73], [118, 58], [100, 55], [80, 54], [60, 55]]);
  const liquid = spline([[46, 66], [49, 77], [55, 92], [63, 106], [73, 116], [80, 118], [87, 116], [97, 106], [105, 92], [111, 77], [114, 66], [98, 70], [80, 71], [62, 70]]);

  function cubes() {
    for (const [x, y, s, a] of [[62, 82, 9, -0.35], [96, 88, 8, 0.42], [78, 100, 7, 0.12]]) {
      const q = [[-1, -0.9], [0, -1.05], [1, -0.9], [1.05, 0], [0.9, 1], [0, 1.05], [-1, 0.95], [-1.05, 0]].map(p => [x + (p[0] * cos(a) - p[1] * sin(a)) * s, y + (p[0] * sin(a) + p[1] * cos(a)) * s]);
      blob(q, ICE, 4, { b: -0.06 });
      line([[q[7][0] + 2, q[7][1]], [q[0][0] + 2, q[0][1] + 2], [q[2][0] - 2, q[2][1] + 2]], ICE[5]);
      line([[q[4][0] - 2, q[4][1] - 1], [q[6][0] + 2, q[6][1] - 1]], ICE[1]);
    }
  }
  function body() {
    return part("body", () => {
      ball(80, 143, 31, 8, GLASS, { b: -0.05 });
      ball(80, 140.5, 22, 4, GLASS, { b: 0.12 });
      curve([[53, 145], [66, 149], [80, 150], [95, 149], [107, 145]], GLASS[5]);
      tube([[80, 119, 7], [80, 128, 4.2], [80, 134, 5.4], [80, 140, 10]], GLASS);
      line([[78, 124], [77, 134], [75, 140]], GLASS[5]);
      blob(bowl, GLASS, 14, { b: -0.04 });
      blob(liquid, LIQ, 26, { tex: (x, y) => (94 - y) * 0.0062 + (noise(x * 0.12, y * 0.09) - 0.5) * 0.08 });
      curve([[47, 66], [56, 70], [70, 71.5], [80, 72], [94, 71.5], [106, 69], [113, 66]], LIQ[5], 2);
      curve([[100, 68], [92, 88], [83, 108]], LIQ[1], 4);
      curve([[102, 70], [95, 88], [86, 106]], LIQ[3], 1);
      cubes();
    });
  }
  function scoop() {
    return part("scoop", () => {
      const tex = (x, y) => (noise(x * 0.28, y * 0.34) - 0.5) * 0.2 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.08;
      ball(78, 45, 28, 24, CREAM, { tex });
      for (const [x, y, r] of [[55, 60, 7], [66, 64, 8], [79, 65, 8.5], [92, 64, 8], [103, 60, 6.5]]) ball(x, y, r, r * 0.8, CREAM, { tex });
      arcT([[56, 52], [64, 57], [74, 55], [84, 58], [96, 55], [101, 52]], -1);
      arcT([[58, 40], [66, 35], [76, 37]], 1);
      arcT([[80, 46], [90, 43], [97, 46]], -1);
      for (let i = 0; i < 26; i++) set(56 + hash(i, 5) * 44, 30 + hash(5, i) * 32, rgb(i % 3 ? "c69a74" : "a97a5c"));
      fill(oval(65, 33, 4, 2.4, -0.6), CREAM[6]);
    });
  }
  function glassFront() {
    return part("front", () => {
      curve([[43, 57], [50, 63], [64, 66.5], [80, 67.5], [96, 66.5], [110, 63], [117, 57]], GLASS[5], 2);
      curve([[46, 62], [56, 67], [70, 69], [80, 70], [92, 69], [106, 66], [114, 61]], GLASS[2]);
      curve([[50, 73], [54, 88], [62, 103]], rgb("eafcff"), 3);
      curve([[65, 107], [69, 112], [72, 115]], rgb("eafcff"), 2);
      curve([[56, 74], [59, 85], [63, 94]], rgb("8fe2ff"), 1);
      curve([[108, 74], [104, 90], [97, 103]], rgb("6fd4ff"), 2);
      for (const [x, y, r] of [[58, 98, 2], [101, 78, 1.8], [90, 110, 1.6], [70, 79, 1.2], [104, 93, 1.2]]) drop(x, y, r, "0f3f9e", "7fd6ff");
    }, false);
  }
  function scene(f, T) {
    const bob = Math.round(sin(T * 2) * 1.2);
    put(body());
    put(part("straw", () => {
      tube([[94, 58, 4.4], [110, 36, 4.4], [126, 15, 4.4]], STRAW, { marks: [0, 1, 2, 3].map(k => [[[88 + k * 11, 58 - k * 15], [108 + k * 11, 66 - k * 15], [112 + k * 11, 59 - k * 15], [92 + k * 11, 51 - k * 15]], PAPER]), fz: 0 });
      fill(oval(126, 15, 3.4, 2.4, 0.6), STRAW[0]);
      line([[96, 52], [122, 17]], STRAW[4]);
    }));
    put(scoop(), { y: bob });
    put(glassFront());
    const sway = sin(T) * 0.09;
    put(part("cherry", () => {
      ball(100, 30, 12, 11.5, CHERRY);
      arcT([[104, 37], [109, 32], [109, 25]], 1);
      fill(oval(100, 21, 4, 1.8), CHERRY[1]);
      dot(95, 26, 2.2, rgb("ffffff")); dot(99, 23.5, 0.8, rgb("ffd8d4"));
    }), { r: sway, px: 92, py: 40, y: bob });
    const tip = Math.round(sin(T) * 3);
    curve([[100, 21 + bob], [101, 15 + bob], [106 + tip * 0.5, 11 + bob], [113 + tip, 11 + bob]], rgb("2f4a12"), 3);
    curve([[100, 20 + bob], [101, 15 + bob], [106 + tip * 0.5, 11 + bob], [112 + tip, 11 + bob]], rgb("8dbb3a"), 1);
    for (let k = 0; k < 11; k++) {
      const ph = (f * (k % 3 === 0 ? 2 : 1) + k * 13) % 48, y = 114 - ph * 0.9, x = 80 + (hash(k, 2) - 0.5) * (30 + (114 - y) * 0.8) + sin(ph * 0.4 + k) * 1.4;
      if (y < 75) continue;
      if (k % 3 === 0) { fill(oval(x, y, 2.2, 2.2), LIQ[5]); set(x, y + 1, LIQ[3]); set(x + 1, y, LIQ[3]); set(x - 1, y - 1, rgb("ffffff")); }
      else { set(x, y, rgb("d8f8ff")); set(x + 1, y, LIQ[5]); set(x, y + 1, LIQ[5]); }
    }
    for (let k = 0; k < 4; k++) {
      const ph = (f + k * 6) % 24;
      if (ph < 14) set(58 + k * 15 + sin(ph * 0.5) * 1.5, 74 - ph * 0.45, rgb("eafcff"));
    }
    flush();
    spark(47, 66, pulse(f, 4, 14) * 7);
    spark(112, 84, pulse(f, 20, 14) * 6, "aef0ff");
    spark(58, 30, pulse(f, 32, 14) * 6);
    spark(128, 40, pulse(f, 12, 12) * 4, "aef0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_blue_hawaii_soda_hi;
},
function(){
const drink_milk_bottle_white_hi = (() => {
  // 瓶入り牛乳　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const GLASS = M("52709f 7b9ac6 a5c2e4 cbe0f5 e8f4ff ffffff");
  const MILK = M("8583b2 a9aacf cbcde6 e4e6f4 f5f6fd ffffff");
  const BLUE = M("0c2262 14388a 1e55b8 2f7ade 58a4f2 9ccfff");
  const RED = M("510820 86102a bc1a32 e63442 ff6b63 ffb0a4");
  const WHITE = M("9089b4 bcb8d8 dedcef f4f3fc ffffff");
  const shell = spline([[64, 34], [64, 45], [59, 52], [48, 62], [43, 76], [43, 100], [43, 134], [47, 146], [58, 150], [82, 151], [106, 150], [117, 146], [121, 134], [121, 100], [121, 76], [116, 62], [105, 52], [100, 45], [100, 34], [82, 33]]);
  const milk = spline([[68, 42], [68, 47], [63, 55], [52, 65], [48, 77], [48, 100], [48, 132], [51, 141], [62, 143], [82, 144], [102, 143], [113, 141], [116, 132], [116, 100], [116, 77], [112, 65], [101, 55], [96, 47], [96, 42], [82, 41]]);
  const band = spline([[48, 82], [65, 85.5], [82, 86.5], [99, 85.5], [116, 82], [116.5, 97], [116, 112], [99, 115.5], [82, 116.5], [65, 115.5], [48, 112], [47.5, 97]]);

  function bottle() {
    return part("bottle", () => {
      cyl(shell, 82, 41, GLASS, { b: 0.03 });
      cyl(milk, 82, 37, MILK, { b: 0.1 });
      fill(oval(82, 42, 14, 2.6), MILK[5]);
      curve([[68, 42], [74, 45], [82, 45.6], [90, 45], [96, 42]], MILK[2]);
      cyl(band, 82, 37, BLUE, { b: 0.04 });
      for (const y of [87, 111]) curve([[48, y - 3], [65, y + 0.5], [82, y + 1.5], [99, y + 0.5], [116, y - 3]], WHITE[3], 2);
      for (let i = 0; i < 7; i++) {
        const x = 52 + i * 10, y = 106 + Math.round(3 * sin((i + 0.5) / 7 * PI));
        curve([[x, y], [x + 2.5, y - 2], [x + 5, y], [x + 7.5, y + 1.6], [x + 10, y]], BLUE[4], 1);
      }
      ball(82, 99, 13, 12.5, WHITE, { b: 0.08 });
      blob(spline([[82, 88.5], [86, 95], [89.5, 101], [87, 107], [82, 109], [77, 107], [74.5, 101], [78, 95]]), BLUE, 6);
      curve([[78, 100], [78.5, 104], [81.5, 106]], rgb("d8f0ff"), 2);
      for (const [x, y] of [[60, 97], [104, 97]]) {
        line([[x - 3, y], [x + 3, y]], WHITE[4], 2); line([[x, y - 3], [x, y + 3]], WHITE[4], 2);
        dot(x - 6, y + 6, 1.2, BLUE[5]); dot(x + 6, y - 6, 1.2, BLUE[5]);
      }
      curve([[47, 137], [62, 143.5], [82, 145], [102, 143.5], [117, 137]], GLASS[5]);
      curve([[49, 143], [64, 148], [82, 148.6], [100, 148], [115, 143]], GLASS[1]);
      curve([[53, 68], [50, 75], [50, 84]], WHITE[4], 4);
      line([[51, 118], [51, 134]], WHITE[4], 4);
      line([[57, 70], [57, 80]], rgb("ffffff"), 1);
      line([[112, 120], [112, 134]], GLASS[5], 2);
      curve([[107, 62], [112, 69], [113, 80]], GLASS[5], 2);
      ball(82, 33, 21, 4.5, GLASS, { b: 0.1 });
    });
  }
  function cap() {
    return part("cap", () => {
      cyl(spline([[62, 18], [61, 25], [60, 31], [71, 33.5], [82, 34], [93, 33.5], [104, 31], [103, 25], [102, 18], [82, 16]]), 82, 23, RED);
      for (let x = 64; x <= 100; x += 4) { stroke([[x, 24], [x + (x - 82) * 0.04, 33]], -1); stroke([[x + 1, 24], [x + 1 + (x - 82) * 0.04, 32]], 1); }
      ball(82, 18, 21, 6, RED, { b: 0.13 });
      curve([[63, 19], [70, 22.5], [82, 23.5], [94, 22.5], [101, 19]], RED[1]);
      curve([[68, 16], [74, 14], [83, 13.5]], RED[5], 2);
      curve([[61, 23], [70, 26], [82, 27], [94, 26], [103, 23]], rgb("ffd4cc"), 1);
    });
  }
  function scene(f, T) {
    put(bottle());
    put(cap());
    const sheen = -20 + (f / 48) * 190;
    raster(milk, (x, y) => { const d = x + (y - 40) * 0.45 - sheen; if (d > 0 && d < 5) tone(x, y, 1); else if (d > 8 && d < 10) tone(x, y, 1); });
    for (const [x, y, r] of [[58, 71, 2.4], [105, 75, 1.8], [56, 124, 2], [100, 130, 2.6], [74, 134, 1.4], [109, 108, 2.2], [66, 62, 1.4], [92, 58, 1.8], [89, 126, 1.2]]) drop(x, y, r, "6f7db4", "d8ecfc");
    const t = f < 36 ? f / 36 : 1, y = 58 + t * t * 80;
    if (f < 40) {
      line([[104, Math.max(58, y - 16 * t - 2)], [104, y - 3]], GLASS[4], 1);
      drop(104, y, f < 36 ? 2.6 : 2.6 - (f - 36) * 0.4, "6f7db4", "d8ecfc");
    }
    flush();
    spark(56, 72, pulse(f, 2, 14) * 7, "9fd8ff");
    spark(101, 128, pulse(f, 18, 14) * 7, "9fd8ff");
    spark(91, 56, pulse(f, 30, 12) * 5);
    spark(125, 58, pulse(f, 10, 14) * 6);
    spark(36, 110, pulse(f, 34, 14) * 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_milk_bottle_white_hi;
},
function(){
const drink_coffee_milk_bottle_hi = (() => {
  // 瓶入りコーヒー牛乳　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const GLASS = M("4f6c99 7694bf a0bcdf c8ddf2 e8f4ff ffffff");
  const COFFEE = M("4a2418 6e3a22 965630 ba7a48 d69e68 ecc28e fae0b4");
  const CREAM = M("a47a5c cca67e e8cca0 f8e6c2 fff5de fffdf4");
  const BEAN = M("240d0a 431a10 662c17 8b4522 b06a34 d89858");
  const YEL = M("6c3c06 9c6404 cc9302 f2bc10 ffdc40 fff39c");
  const shell = spline([[65, 34], [65, 45], [56, 51], [45, 60], [39, 72], [38, 100], [39, 134], [44, 147], [58, 151], [82, 152], [106, 151], [120, 147], [125, 134], [126, 100], [125, 72], [119, 60], [108, 51], [99, 45], [99, 34], [82, 33]]);
  const inner = spline([[69, 40], [69, 48], [59, 55], [50, 63], [44, 74], [43, 100], [44, 132], [48, 141], [60, 144], [82, 145], [104, 144], [116, 141], [120, 132], [121, 100], [120, 74], [114, 63], [105, 55], [95, 48], [95, 40], [82, 39]]);

  function bottle() {
    return part("bottle", () => {
      cyl(shell, 82, 46, GLASS, { b: 0.02 });
      cyl(inner, 82, 43, COFFEE, { b: 0.1, marks: [[[[30, 20], [134, 20], [134, 50], [30, 50]], GLASS]], fz: 0 });
      for (let x = 49; x <= 115; x += 9) {
        stroke([[x, 130], [x + (x - 82) * 0.02, 141]], -1);
        stroke([[x + 2, 130], [x + 2 + (x - 82) * 0.02, 141]], 1);
      }
      curve([[44, 126], [62, 129.5], [82, 130.5], [102, 129.5], [120, 126]], COFFEE[5], 1);
      curve([[46, 62], [62, 67], [82, 68.5], [102, 67], [118, 62]], COFFEE[5], 1);
      ball(82, 97, 25, 24, CREAM, { b: 0.05 });
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * PI * 2;
        dot(82 + cos(a) * 21.5, 97 + sin(a) * 20.5, i % 2 ? 0.8 : 1.3, BEAN[i % 2 ? 4 : 2]);
      }
      for (const [x, y, rx, ry, a] of [[75, 91, 6.5, 9, -0.6], [91, 94, 6, 8.5, 0.55], [81, 108, 8.5, 6, -0.15]]) {
        ball(x, y, rx, ry, BEAN, { a });
        const v = rx < ry ? [[x - sin(a) * -ry * 0.75, y - cos(a) * ry * 0.75], [x + 1.5, y - 2], [x - 1.5, y + 2], [x + sin(a) * -ry * 0.75, y + cos(a) * ry * 0.75]]
          : [[x - rx * 0.75, y + 1], [x - 2, y - 1.2], [x + 2, y + 1.2], [x + rx * 0.75, y - 1]];
        curve(v, BEAN[0], 2);
        dot(x - rx * 0.4, y - ry * 0.35, 1, BEAN[5]);
      }
      curve([[75, 70], [72, 75], [77, 78]], COFFEE[5], 1);
      curve([[89, 69], [92, 73.5], [88, 77]], COFFEE[5], 1);
      curve([[49, 70], [46, 80], [46, 92]], rgb("fff0d8"), 4);
      line([[46, 104], [47, 122]], rgb("fff0d8"), 4);
      line([[52, 72], [52, 84]], rgb("ffffff"));
      line([[117, 106], [117, 130]], COFFEE[5], 2);
      curve([[110, 61], [115, 68], [117, 80]], GLASS[5], 2);
      curve([[44, 143], [62, 148.5], [82, 149.5], [102, 148.5], [120, 143]], GLASS[5]);
      ball(82, 33, 21, 4.5, GLASS, { b: 0.1 });
      for (const [x, y, r] of [[55, 69, 2.6], [110, 80, 2.2], [53, 115, 2], [108, 122, 2.8], [70, 137, 1.8], [113, 101, 1.4], [62, 82, 1.3], [98, 62, 1.8], [96, 134, 1.3]]) drop(x, y, r, "5a2c22", "f2d2a8");
    });
  }
  function cap() {
    return part("cap", () => {
      cyl(spline([[61, 18], [60, 25], [59, 31], [70, 34], [82, 34.5], [94, 34], [105, 31], [104, 25], [103, 18], [82, 16]]), 82, 24, YEL);
      for (let x = 63; x <= 101; x += 4) { stroke([[x, 24], [x + (x - 82) * 0.05, 33]], -1); stroke([[x + 1, 24], [x + 1 + (x - 82) * 0.05, 32]], 1); }
      ball(82, 18, 22, 6, YEL, { b: 0.1 });
      curve([[62, 19], [70, 22.5], [82, 23.5], [94, 22.5], [102, 19]], YEL[1]);
      curve([[68, 16], [74, 14], [83, 13.5]], YEL[5], 2);
      curve([[60, 23], [70, 26.5], [82, 27.5], [94, 26.5], [104, 23]], rgb("fff8cc"), 1);
    });
  }
  function scene(f, T) {
    const a = sin(T) * 0.045, o = { r: a, px: 82, py: 150 };
    const R = (x, y) => [82 + (x - 82) * cos(a) - (y - 150) * sin(a), 150 + (x - 82) * sin(a) + (y - 150) * cos(a)];
    put(bottle(), o);
    const tilt = sin(T - 1.1) * 3.2;
    fill([[68.5, 41 - tilt], [75, 41 - tilt * 0.45], [82, 41.6], [89, 41 + tilt * 0.45], [95.5, 41 + tilt], [96, 50], [82, 51], [68, 50]].map(p => R(p[0], p[1])), COFFEE[4]);
    curve([[69, 41 - tilt], [75, 41 - tilt * 0.45], [82, 41.6], [89, 41 + tilt * 0.45], [95, 41 + tilt]].map(p => R(p[0], p[1])), COFFEE[6], 2);
    curve([[71, 44], [70, 49], [65, 53]].map(p => R(p[0], p[1])), rgb("fff0d8"), 2);
    put(cap(), o);
    const t = f < 34 ? f / 34 : 1;
    if (f < 38) {
      const p = R(111, 70 + t * t * 66);
      line([R(111, 70 + Math.max(0, t * t * 66 - 12 * t)), [p[0], p[1] - 3]], COFFEE[5], 1);
      drop(p[0], p[1], f < 34 ? 2.4 : 2.4 - (f - 34) * 0.4, "5a2c22", "f2d2a8");
    }
    flush();
    const s1 = R(54, 68), s2 = R(107, 120), s3 = R(97, 60);
    spark(s1[0], s1[1], pulse(f, 3, 14) * 7, "bfe8ff");
    spark(s2[0], s2[1], pulse(f, 20, 14) * 7);
    spark(s3[0], s3[1], pulse(f, 34, 12) * 5, "bfe8ff");
    spark(134, 46, pulse(f, 12, 14) * 6);
    spark(30, 120, pulse(f, 30, 14) * 5, "bfe8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_coffee_milk_bottle_hi;
},
function(){
const drink_calpis_glass_hi = (() => {
  // 白い乳酸菌ドリンク　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const GLASS = M("5e7cae 87a6d0 aecbe8 d0e6f8 ebf7ff ffffff");
  const MILK = M("8d8cbc b0b2d6 d0d4ea e8ebf7 f8f9fe ffffff");
  const BLUE = M("132f82 1d4cb0 2b6fd8 4397f0 72bdfb b4e0ff");
  const ICE = M("6684bc 90afda b8d3ee d9ecfa f0faff ffffff");
  const CORK = M("3d1c10 5e3018 854a22 aa6c32 c98f48 e4b266 f4d08c");
  const PAPER = M("8b86b0 b8b4d6 dddbee f3f2fb ffffff");
  const shell = spline([[40, 46], [42, 60], [45, 90], [48, 118], [50, 134], [56, 141], [68, 143.5], [82, 144], [96, 143.5], [108, 141], [114, 134], [116, 118], [119, 90], [122, 60], [124, 46], [103, 40], [82, 39], [61, 40]]);
  const inner = spline([[44, 62], [46, 75], [48, 95], [51, 120], [53, 132], [60, 136], [70, 137], [82, 137.5], [94, 137], [104, 136], [111, 132], [113, 120], [116, 95], [118, 75], [120, 62], [103, 57], [82, 56], [61, 57]]);

  function glass() {
    return part("glass", () => {
      cyl(shell, 82, 44, GLASS, { b: 0.02 });
      cyl(inner, 82, 40, MILK, { b: 0.1 });
      fill(oval(82, 62, 37.5, 6.5), MILK[5]);
      curve([[45, 62], [56, 67], [70, 69], [82, 69.5], [96, 69], [108, 67], [119, 62]], MILK[2]);
      for (const [cy, list] of [[81, [-1.18, -0.42, 0.34, 1.1]], [100, [-0.8, -0.04, 0.72, 1.45]], [120, [-1.18, -0.42, 0.34, 1.1]]]) {
        for (const th of list) {
          const R = 37.5 - (cy - 62) * 0.075, c = cos(th);
          if (c < 0.2) continue;
          ball(82 + R * sin(th), cy + c * 3 - 1, 7.4 * c, 7.4, BLUE, { b: 0.1 - sin(th) * 0.18 });
          if (c > 0.6) dot(82 + R * sin(th) - 3 * c, cy + c * 3 - 4, 1.2, BLUE[5]);
        }
      }
      curve([[49, 129], [58, 135], [70, 137.5], [82, 138], [96, 137.5], [106, 135], [115, 129]], GLASS[5], 1);
      curve([[47, 72], [49, 92], [52, 114]], rgb("ffffff"), 4);
      line([[52, 119], [54, 128]], rgb("ffffff"), 3);
      line([[55, 74], [57, 90]], rgb("e4f4ff"), 1);
      curve([[115, 74], [112, 100], [110, 126]], GLASS[5], 2);
    });
  }
  function coaster() {
    return part("coaster", () => {
      const grain = (x, y) => (noise(x * 0.55, y * 0.8) - 0.5) * 0.34 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0);
      ball(82, 143, 52, 11, CORK, { b: -0.22, tex: grain });
      ball(82, 138.5, 51, 10, CORK, { b: 0.06, tex: grain });
      curve([[38, 137], [44, 133], [60, 130], [82, 129], [104, 130], [120, 133], [126, 137]], CORK[5], 1);
      curve([[47, 140], [58, 145], [82, 147], [106, 145], [117, 140]], CORK[2], 2);
    });
  }
  function cube(key, x, y, s, a) {
    return part(key, () => {
      const R = p => [x + (p[0] * cos(a) - p[1] * sin(a)) * s, y + (p[0] * sin(a) + p[1] * cos(a)) * s];
      blob([[-0.95, -0.95], [0, -1.04], [0.95, -0.95], [1.04, 0], [0.95, 0.95], [0, 1.04], [-0.95, 0.95], [-1.04, 0]].map(R), ICE, 4);
      fill([[-0.7, -0.75], [0.7, -0.75], [0.45, -0.3], [-0.45, -0.3]].map(R), ICE[5]);
      line([[-0.7, -0.6], [-0.7, 0.65]].map(R), ICE[5]);
      line([[0.72, -0.4], [0.72, 0.7], [-0.5, 0.72]].map(R), ICE[1]);
      line([[-0.2, 0.1], [0.25, 0.4]].map(R), ICE[4], 2);
    });
  }
  function scene(f, T) {
    put(coaster());
    put(glass());
    put(part("straw", () => {
      tube([[92, 62, 3.8], [108, 38, 3.8], [124, 14, 3.8]], PAPER, { marks: [0, 1, 2, 3, 4].map(k => [[[84 + k * 9.4, 58 - k * 14], [106 + k * 9.4, 72 - k * 14], [110 + k * 9.4, 66 - k * 14], [88 + k * 9.4, 52 - k * 14]], BLUE]), fz: 0 });
      fill(oval(124, 14, 3, 2.2, 0.6), PAPER[1]);
      line([[95, 54], [120, 17]], rgb("ffffff"));
    }), { r: sin(T) * 0.025, px: 92, py: 62 });
    const sx = sin(T) * 2.2;
    put(cube("c1", 63, 53, 11, -0.3), { x: sx, y: sin(T) * 1.6 });
    put(cube("c3", 101, 56, 9.5, 0.45), { x: -sx * 0.6, y: sin(T + 2) * 1.6 });
    put(cube("c2", 82, 57, 11.5, 0.16), { x: sx * 0.5, y: sin(T + 4) * 1.6, r: sin(T) * 0.08, px: 82, py: 57 });
    curve([[47, 61], [53, 66], [64, 68], [72, 66.5]], MILK[5], 3);
    curve([[91, 66], [100, 68.5], [111, 66], [117, 61]], MILK[5], 3);
    curve([[45, 61], [56, 68], [70, 70], [82, 70.5], [96, 70], [108, 68], [119, 61]], MILK[1]);
    put(part("rim", () => {
      curve([[40, 46], [48, 51.5], [64, 54.5], [82, 55.5], [100, 54.5], [116, 51.5], [124, 46]], GLASS[5], 2);
      curve([[42, 49], [50, 54], [66, 57], [82, 58], [98, 57], [114, 54], [122, 49]], GLASS[2]);
    }, false));
    curve([[40, 46], [50, 41], [66, 38.5], [72, 38.3]], GLASS[4], 2);
    for (const [x, y, r] of [[60, 90, 2], [104, 88, 2.4], [56, 111, 1.6], [76, 122, 2.2], [97, 126, 1.5], [88, 77, 1.3], [109, 112, 1.4], [68, 74, 1.6]]) drop(x, y, r, "5f6fb0", "d6ecfc");
    const t = f / 48, y = 74 + t * t * 58;
    if (f < 44) {
      line([[94, Math.max(74, y - 12 * t - 2)], [94, y - 3]], rgb("d6ecfc"));
      drop(94, y, 2.4, "5f6fb0", "d6ecfc");
    }
    flush();
    spark(52, 78, pulse(f, 4, 14) * 7, "9fd8ff");
    spark(105, 86, pulse(f, 20, 14) * 6, "9fd8ff");
    spark(80, 36, pulse(f, 34, 12) * 6);
    spark(137, 74, pulse(f, 12, 14) * 6);
    spark(30, 62, pulse(f, 28, 14) * 5, "9fd8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_calpis_glass_hi;
},
function(){
const drink_canned_soda_red_hi = (() => {
  // 赤い炭酸缶　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const RED = M("46061a 74091f a80f28 d41c31 f43c40 ff756a ffc4b8");
  const SILVER = M("3c4064 636a92 8f98bc bcc4dc e0e6f4 ffffff");
  const WHITE = M("9a7894 c8aec4 e8d8e6 fbf2f8 ffffff");
  const GOLD = M("8a4a06 bd7804 eaa80c ffd03a fff094");
  const FOAM = M("8690c0 aab6de cdd8f2 e8f0fd fafcff ffffff");
  const bodyShape = spline([[53, 74], [50, 82], [50, 110], [50, 136], [55, 144], [68, 147], [82, 148], [96, 147], [109, 144], [114, 136], [114, 110], [114, 82], [111, 74], [96, 77], [82, 78], [68, 77]]);
  const gloss = (x, y) => { const u = (x - 82) / 32; return (u > -0.68 && u < -0.46 ? 0.24 : 0) + (u > -0.36 && u < -0.3 ? 0.14 : 0) + (u > 0.58 && u < 0.72 ? 0.17 : 0); };

  function can() {
    return part("can", () => {
      cyl(spline([[55, 138], [56, 146], [66, 150], [82, 151], [98, 150], [108, 146], [109, 138], [82, 142]]), 82, 29, SILVER, { tex: gloss });
      cyl(bodyShape, 82, 33, RED, { tex: gloss, b: 0.04, fz: 0, marks: [
        [spline([[44, 118], [58, 106], [70, 104], [82, 110], [94, 108], [106, 96], [120, 86], [120, 100], [106, 112], [94, 122], [82, 124], [70, 118], [58, 120], [44, 134]]), WHITE],
        [spline([[44, 137], [58, 124], [70, 122], [82, 128], [94, 126], [106, 116], [120, 104], [120, 108], [106, 121], [94, 131], [82, 133], [70, 127], [58, 129], [44, 143]]), GOLD]
      ] });
      for (const [x, y, r] of [[72, 92, 6], [87, 86, 3.5], [63, 101, 2.4], [94, 97, 2], [82, 99, 1.4], [101, 134, 2.6]]) {
        fill(oval(x, y, r, r), WHITE[3]);
        if (r > 2.2) { fill(oval(x + 0.6, y + 0.6, r - 1.6, r - 1.6), RED[3]); dot(x - r * 0.4, y - r * 0.4, 1, WHITE[4]); }
      }
      curve([[51, 138], [62, 143], [82, 145], [102, 143], [113, 138]], RED[1], 2);
      cyl(spline([[53, 71], [52, 76], [62, 80], [82, 81.5], [102, 80], [112, 76], [111, 71], [82, 74]]), 82, 31, SILVER, { tex: gloss, b: 0.05 });
      ball(82, 70, 30.5, 9, SILVER, { b: 0.14 });
      fill(oval(82, 70.5, 26, 7), SILVER[2]);
      fill(oval(82, 71.5, 25, 6), SILVER[3]);
      curve([[58, 71], [66, 75.5], [82, 77.5], [98, 75.5], [106, 71]], SILVER[5]);
      fill(oval(74, 69.5, 10, 4.2, -0.08), rgb("2a0a1c"));
      fill(oval(73, 69, 7, 2.4, -0.08), rgb("4a1224"));
      tube([[86, 70, 3.4], [95, 66, 4.2]], SILVER);
      tube([[95, 66, 2.4], [103, 59, 2.6], [108, 61, 2.6], [105, 66, 2.4], [96, 68, 2.4]], SILVER, { b: 0.08 });
      dot(86, 70, 1.6, SILVER[5]);
    });
  }
  function scene(f, T) {
    const sh = f % 12 < 3 ? (f % 2 ? 1 : -1) : 0;
    put(can(), { x: sh });
    const puffs = [];
    for (let k = 0; k < 14; k++) {
      const ph = ((f + k * 24 / 14 * 3) % 24) / 24, dir = (hash(k, 9) - 0.5) * 1.5 + (k % 2 ? 0.18 : -0.18);
      puffs.push([74 + sin(dir) * ph * 40 + sh, 66 - cos(dir) * ph * 40, 2.6 + sin(ph * PI) * (5 + hash(k, 4) * 3.5)]);
    }
    for (const [x, y, r] of [[64, 66, 6], [74, 63, 9], [85, 66, 6.5], [70, 55, 7], [80, 54, 7.5], [73, 45, 6]]) puffs.push([x + sh, y + sin(T * 4 + x) * 1.2, r + sin(T * 3 + y) * 0.8]);
    puffs.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of puffs) {
      ball(x, y, r, r, FOAM, { b: 0.06 });
      if (r > 5) { curve([[x - r * 0.3, y + r * 0.5], [x + r * 0.3, y + r * 0.55], [x + r * 0.6, y + r * 0.2]], FOAM[2]); dot(x - r * 0.35, y - r * 0.4, 1, FOAM[5]); }
    }
    curve([[62 + sh, 70], [68 + sh, 72.5], [76 + sh, 73], [86 + sh, 70]], FOAM[3], 2);
    for (const [x, y, r] of [[96, 90, 2.2], [101, 104, 1.6], [59, 89, 1.8], [106, 128, 2], [64, 132, 1.4], [91, 137, 1.6]]) drop(x + sh, y, r, "7c0a20", "ff9a90");
    flush();
    const bead = k => part("bead" + k, () => { ball(20, 20, k, k, FOAM, { b: 0.1 }); dot(19, 19, 0.8, rgb("ffffff")); });
    for (let k = 0; k < 14; k++) {
      const t = ((f + k * 17) % 24) / 24, vx = (hash(k, 1) - 0.5) * 96, vy = 58 + hash(k, 2) * 34;
      const x = 74 + vx * t, y = 62 - vy * t + 62 * t * t;
      if (y > 12 && t > 0.12) put(bead(t > 0.75 ? 1.8 : k % 3 ? 2.4 : 3.4), { x: x - 20, y: y - 20 });
    }
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 9) % 24) / 24, a = -2.75 + k * 0.33, r0 = 26 + t * 30, x = 75 + cos(a) * r0, y = 62 + sin(a) * r0;
      if (t > 0.15 && t < 0.8 && y > 10) { line([[x, y], [x + cos(a) * 5, y + sin(a) * 5]], rgb("6f86c0"), 2); set(x + cos(a) * 5, y + sin(a) * 5, rgb("ffffff")); }
    }
    spark(38, 36, pulse(f, 2, 14) * 7);
    spark(122, 30, pulse(f, 16, 14) * 8);
    spark(54, 88, pulse(f, 28, 14) * 6, "ffd0c4");
    spark(130, 90, pulse(f, 36, 12) * 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_canned_soda_red_hi;
},
function(){
const ani_shiba_puppy_hi = (() => {
  // 豆柴の子犬　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const FUR = M("4f200e 7c3410 aa501a d47222 ef902e ffb152 ffd286");
  const CREAM = M("8f6a6c ba958a dfbfa4 f5ddbe fff0d8 fffcf1");
  const PINK = M("7c2444 ad3e5a db5f74 f8868e ffb0ae ffd2ce");
  const DARK = M("120910 22141e 3a262f 574049 7d5f68");
  const tex = (x, y) => (noise(x * 0.75, y * 0.4) - 0.5) * 0.11;

  function head(blink) {
    return part("head" + blink, () => {
      blob(spline([[33, 56], [31, 34], [33, 15], [39, 13], [51, 22], [63, 33], [50, 46]]), FUR, 8, { tex });
      blob(spline([[72, 33], [84, 22], [96, 13], [102, 15], [104, 34], [101, 56], [88, 44]]), FUR, 8, { tex });
      blob(spline([[38, 40], [37, 27], [39, 20], [46, 26], [53, 35], [44, 40]]), PINK, 6);
      blob(spline([[83, 35], [90, 27], [96, 20], [98, 30], [97, 42], [90, 40]]), PINK, 6);
      stroke([[41, 36], [43, 28]], 2); stroke([[44, 38], [48, 32]], 1); stroke([[93, 37], [92, 29]], 2); stroke([[90, 39], [86, 34]], 1);
      const shape = spline([[66, 27], [87, 30], [101, 42], [106, 58], [112, 74], [103, 87], [88, 96], [66, 99], [45, 96], [29, 88], [20, 75], [27, 59], [32, 42], [46, 30]]);
      blob(shape, FUR, 30, { tex, fz: 1.8, marks: [
        [spline([[20, 72], [34, 71], [46, 68], [55, 62], [62, 58], [66, 48], [70, 58], [78, 62], [87, 69], [99, 72], [113, 73], [104, 90], [88, 99], [66, 102], [45, 100], [28, 91]]), CREAM],
        [oval(50, 47, 6.5, 4.6, -0.25), CREAM],
        [oval(82, 47, 6.5, 4.6, 0.25), CREAM]] });
      fur(66, 61, 39, 33, 130, 3.6, (x, y) => [x - 66, y - 54], 3);
      ball(66, 81, 19, 13, CREAM, { b: 0.04 });
      for (const x of [48, 84]) eye(x, 61, 5.6, 6.8, "4a2414", "9c5a2c", blink ? 0 : 1);
      curve([[42, 52], [48, 51], [55, 53.5]], FUR[2]);
      curve([[77, 53.5], [84, 51], [90, 52]], FUR[2]);
      blob(spline([[59, 71], [62, 68.5], [66, 68], [70, 68.5], [73, 71], [69, 75.5], [66, 77], [63, 75.5]]), DARK, 5, { b: -0.04 });
      fill(oval(63, 70.5, 2.2, 1.2, -0.3), DARK[4]); set(62, 70, rgb("ffffff"));
      line([[66, 77], [66, 81]], DARK[2]);
      blob(spline([[60, 82], [63, 83], [66, 82], [69, 83], [72, 82], [72, 88], [69.5, 92], [66, 93], [62.5, 92], [60, 88]]), PINK, 5, { b: 0.04 });
      line([[66, 84], [66, 89]], PINK[2]);
      curve([[55, 80], [57.5, 83.5], [62, 84], [66, 81]], DARK[2], 1.6);
      curve([[66, 81], [70, 84], [74.5, 83.5], [77, 80]], DARK[2], 1.6);
      for (const [x, y] of [[52, 77], [49, 80], [55, 76], [80, 77], [83, 80], [77, 76]]) set(x, y, CREAM[0]);
      for (const x of [36, 96]) recolor(oval(x, 74, 7.5, 4.4), CREAM, PINK.slice(1), (px, py) => 0.85 - Math.hypot((px - x) / 8, (py - 74) / 5) * 0.55);
      for (const x of [36, 96]) for (let k = -1; k <= 1; k++) line([[x + k * 3.4 + 1, 72.5], [x + k * 3.4 - 1, 75.5]], PINK[3]);
    });
  }
  function leg(key, x, top, bottom, far, haunch) {
    return part(key, () => {
      const b = far ? -0.15 : 0;
      tube([[x + 1, top, 10.5], [x, (top + bottom) / 2, 9], [x - 1, bottom - 6, 8.4]], FUR, { b, tex, marks: [[oval(x - 3, bottom - 4, 12, 13), CREAM]] });
      if (haunch) {
        ball(x, top + 3, 15, 17, FUR, { b: -0.03, tex, a: -0.25 });
        fur(x, top + 3, 12, 14, 24, 3.4, (px, py) => [px - x + 3, py - top + 6], 9);
      }
      ball(x - 2.5, bottom - 5, 10.8, 6.8, CREAM, { b });
      for (const k of [-4.5, 0.5]) curve([[x + k - 2.5, bottom - 2.5], [x + k - 1.5, bottom + 0.5]], CREAM[0]);
      arcT([[x - 10, bottom - 7], [x - 5, bottom - 10.5], [x + 1, bottom - 10.5]], 1);
    });
  }
  function body() {
    return part("body", () => {
      blob(spline([[62, 86], [88, 79], [114, 80], [133, 90], [141, 107], [136, 123], [120, 133], [94, 133], [74, 131], [60, 119], [55, 100]]), FUR, 26, { tex, fz: 2, marks: [
        [spline([[50, 88], [66, 94], [82, 98], [92, 112], [88, 136], [62, 136], [50, 112]]), CREAM],
        [spline([[80, 125], [100, 122], [118, 125], [132, 118], [128, 140], [80, 140]]), CREAM]] });
      fur(100, 104, 38, 25, 90, 4, (x, y) => [1, (y - 92) / 22], 7);
      fur(72, 112, 13, 17, 26, 4, (x, y) => [(x - 72) / 14, 1], 2);
    });
  }
  function tail() {
    return part("tail", () => {
      tube([[124, 98, 8.5], [136, 89, 10], [141, 74, 10.6], [134, 63, 10.4], [121, 62, 9.2], [114, 71, 7.6], [118, 81, 6], [125, 81, 3.5]], FUR, { tex, marks: [[oval(125, 75, 11, 10), CREAM]] });
      for (let k = 0; k < 6; k++) arcT([[132 + k * 1.2 - 4, 66 + k * 4], [137 + k * 0.5, 69 + k * 4.4], [136, 74 + k * 4]], k % 2 ? -1 : 1);
      arcT([[118, 57], [127, 55], [136, 58]], 1);
    });
  }
  function scene(f, T) {
    const s = sin(f * PI / 6), A = Math.max(0, s) * 6, B = Math.max(0, -s) * 6, by = -Math.round(Math.abs(s) * 2);
    put(tail(), { r: sin(f * PI / 4) * 0.2, px: 124, py: 97, y: by });
    put(leg("fr", 57, 110, 141, true), { y: -B });
    put(leg("br", 108, 112, 141, true), { y: -A });
    put(body(), { y: by });
    put(leg("fn", 80, 98, 149, false), { y: -A });
    put(leg("bn", 123, 111, 149, false, true), { y: -B });
    put(head(f >= 30 && f < 33 ? 1 : 0), { y: by });
    flush();
    if (f % 12 < 5) {
      const c = rgb("8a7a9a"), k = f % 12;
      line([[150 + k * 0.4, 52], [154 + k * 0.4, 49]], c, 2);
      line([[153 + k * 0.4, 63], [157 + k * 0.4, 63]], c, 2);
    }
    spark(137, 33, pulse(f, 8, 16) * 6);
    spark(17, 34, pulse(f, 30, 16) * 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_shiba_puppy_hi;
},
function(){
const ani_calico_kitten_hi = (() => {
  // 子三毛猫　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const WHITE = M("7d6e92 a797b2 cfc4d4 ebe3ec f9f5f5 ffffff");
  const ORANGE = M("672810 984214 c8641a e98728 ffa844 ffc974 ffe29e");
  const BLACK = M("130a18 221622 362838 4e3e50 6b596c 8d7989");
  const PINK = M("802646 b04464 d86880 f88e9c ffb6ba ffd8d6");
  const tex = (x, y) => (noise(x * 0.8, y * 0.45) - 0.5) * 0.09;

  function head(blink) {
    return part("head" + blink, () => {
      blob(spline([[39, 56], [37, 30], [39, 14], [45, 13], [58, 21], [71, 33], [56, 46]]), BLACK, 8, { tex });
      blob(spline([[89, 33], [102, 21], [115, 13], [121, 14], [123, 30], [121, 56], [104, 46]]), ORANGE, 8, { tex });
      blob(spline([[45, 40], [43, 25], [46, 20], [55, 27], [62, 35], [52, 40]]), PINK, 6);
      blob(spline([[98, 35], [105, 27], [114, 20], [117, 25], [116, 40], [108, 40]]), PINK, 6);
      stroke([[48, 37], [50, 30]], 2); stroke([[53, 39], [57, 34]], 2); stroke([[112, 37], [110, 30]], 2); stroke([[107, 39], [103, 34]], 2);
      blob(spline([[80, 27], [101, 30], [116, 44], [122, 61], [129, 73], [118, 76], [122, 83], [102, 92], [80, 95], [58, 92], [38, 83], [42, 76], [31, 73], [38, 61], [44, 44], [59, 30]]), WHITE, 30, { tex, fz: 1.8, marks: [
        [spline([[28, 18], [70, 22], [76, 34], [71, 48], [63, 54], [52, 58], [44, 68], [38, 76], [24, 74]]), BLACK],
        [spline([[91, 20], [132, 22], [136, 80], [118, 72], [112, 60], [98, 52], [90, 40], [88, 28]]), ORANGE]] });
      fur(80, 62, 40, 31, 130, 3.4, (x, y) => [x - 80, y - 56], 5);
      ball(80, 82, 15, 9.5, WHITE, { b: 0.05 });
      for (const x of [61, 99]) {
        if (!blink) fill(oval(x, 63, 10, 11), rgb(x < 80 ? "241622" : "8a4416"));
        eye(x, 63, 8.6, 9.8, "4f9a26", "cdf060", blink ? 0 : 1);
      }
      blob([[75, 74], [78, 72.5], [82, 72.5], [85, 74], [81.5, 78], [78.5, 78]], PINK, 3, { b: 0.05 });
      set(77, 73.5, rgb("ffffff"));
      const K = rgb("4a2a3c");
      line([[80, 78], [80, 81]], K);
      curve([[72, 81], [75, 84], [78, 83.5], [80, 81]], K, 1.6);
      curve([[80, 81], [82, 83.5], [85, 84], [88, 81]], K, 1.6);
      for (const x of [49, 111]) recolor(oval(x, 77, 7, 4.2), WHITE, PINK.slice(1), (px, py) => 0.9 - Math.hypot((px - x) / 7.5, (py - 77) / 4.8) * 0.6);
      for (const [x, y] of [[70, 80], [68, 83], [90, 80], [92, 83]]) set(x, y, WHITE[0]);
    });
  }
  function body() {
    return part("body", () => {
      blob(spline([[80, 80], [101, 86], [111, 102], [120, 122], [114, 140], [98, 148], [80, 147], [62, 148], [46, 140], [41, 122], [49, 102], [60, 86]]), WHITE, 26, { tex, fz: 2.2, marks: [
        [spline([[100, 92], [124, 102], [128, 122], [112, 122], [103, 112]]), BLACK],
        [spline([[98, 122], [112, 120], [128, 124], [120, 150], [100, 144]]), ORANGE],
        [spline([[36, 116], [50, 118], [58, 128], [55, 146], [36, 144]]), ORANGE]] });
      fur(80, 116, 34, 28, 80, 4, (x, y) => [(x - 80) * 0.6, 14], 11);
      arcT([[50, 120], [62, 124], [68, 136], [68, 146]], -1);
      arcT([[112, 120], [101, 124], [96, 136], [96, 146]], -1);
      for (const x of [55, 107]) {
        ball(x, 143, 13.5, 8, WHITE, { b: 0.04 });
        for (const k of [-5, 1]) curve([[x + k + 1, 146], [x + k + 2, 150]], WHITE[0]);
        arcT([[x - 11, 140], [x - 5, 135], [x + 5, 135], [x + 11, 140]], -1);
      }
      tube([[93, 104, 10], [90, 124, 8.6], [89, 139, 9]], WHITE, { b: 0.04 });
      ball(87, 143, 11.5, 7.8, WHITE, { b: 0.08 });
      for (const k of [-4, 2]) curve([[87 + k, 146], [87 + k + 1, 150]], WHITE[0]);
      arcT([[101, 106], [99, 122], [97, 136]], -1);
      arcT([[84, 108], [80, 126], [79, 138]], -1);
    });
  }
  function paw() {
    return part("paw", () => {
      tube([[66, 112, 10.5], [52, 108, 9.6], [44, 96, 10]], WHITE, { b: 0.02, marks: [[oval(58, 114, 8, 8), ORANGE]] });
      ball(43, 91, 13.5, 12.8, WHITE, { b: 0.08 });
      blob(spline([[43, 89.5], [49, 93], [48, 98], [43, 96.5], [38, 98], [37, 93]]), PINK, 4, { b: 0.06 });
      for (const [x, y] of [[35, 87], [40.5, 82.5], [48, 82.5], [52.5, 88]]) ball(x, y, 2.8, 3.1, PINK, { b: 0.08 });
      set(41, 93, rgb("ffffff"));
    });
  }
  function scene(f, T) {
    const s = sin(f * PI / 8) * 6, by = Math.round(sin(T * 2) * 1.1);
    put(part("tail" + f % 16, () => {
    tube([[108, 134, 9], [127, 134, 9.4], [141, 121, 8.4], [142 + s * 0.4, 103, 7.6], [136 + s, 90, 6.6]], ORANGE, {
      tex, marks: [[oval(139 + s * 0.8, 93, 13, 13), BLACK], [oval(138, 120, 11, 7, -0.6), WHITE]] });
    arcT([[132, 134], [141, 126], [145, 114]], 1);
    }));
    put(body());
    put(head(f >= 34 && f < 37 ? 1 : 0), { y: by });
    put(paw(), { r: sin(f * PI / 8) * 0.13, px: 66, py: 112 });
    flush();
    const w = rgb("9a8cac");
    for (const s2 of [-1, 1]) {
      const x = 80 + s2 * 33;
      curve([[x, 78 + by], [x + s2 * 10, 77 + by], [x + s2 * 22, 79 + by + Math.round(sin(T * 3))]], w);
      curve([[x, 82 + by], [x + s2 * 9, 83 + by], [x + s2 * 19, 87 + by + Math.round(sin(T * 3))]], w);
    }
    spark(138, 40, pulse(f, 6, 16) * 6);
    spark(22, 56, pulse(f, 26, 16) * 5, "ffb0c8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_calico_kitten_hi;
},
function(){
const ani_persian_cat_hi = (() => {
  // ペルシャ猫　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const COAT = M("6a5f8c 938aae bcb6d2 dcd8e9 f2f0f8 ffffff");
  const PINK = M("802a52 ae4a6e d67090 f696aa ffbcc4 ffdde0");
  const tex = (x, y) => (noise(x * 0.6, y * 0.28) - 0.5) * 0.12;

  function head() {
    return part("head", () => {
      blob(spline([[32, 56], [31, 34], [35, 19], [42, 18], [54, 26], [62, 36], [46, 48]]), COAT, 8, { tex });
      blob(spline([[100, 56], [101, 34], [97, 19], [90, 18], [78, 26], [70, 36], [86, 48]]), COAT, 8, { tex });
      blob(spline([[37, 42], [37, 30], [39, 25], [46, 30], [52, 36], [44, 42]]), PINK, 6);
      blob(spline([[95, 42], [95, 30], [93, 25], [86, 30], [80, 36], [88, 42]]), PINK, 6);
      stroke([[41, 40], [46, 34]], 2); stroke([[39, 38], [40, 31]], 2); stroke([[91, 40], [86, 34]], 2); stroke([[93, 38], [92, 31]], 2);
      blob(shag(66, 65, 39, 32, 19, 0.11, 4), COAT, 27, { tex, b: 0.02 });
      fur(66, 63, 38, 30, 120, 5, (x, y) => [(x - 66) * 1.2, y - 58], 9);
      for (const s of [-1, 1]) {
        arcT([[66 + s * 20, 76], [66 + s * 30, 82], [66 + s * 40, 92]], -1);
        arcT([[66 + s * 18, 84], [66 + s * 24, 90], [66 + s * 29, 98]], -1);
        arcT([[66 + s * 6, 46], [66 + s * 9, 40], [66 + s * 15, 36]], -1);
      }
      ball(59.5, 80, 9, 6.6, COAT, { b: 0.08 });
      ball(72.5, 80, 9, 6.6, COAT, { b: 0.08 });
      ball(66, 86, 7, 4.5, COAT);
      blob([[61.5, 73], [64, 71.5], [68, 71.5], [70.5, 73], [67.5, 77], [64.5, 77]], PINK, 3, { b: 0.04 });
      set(63, 72.5, rgb("ffffff"));
      const K = rgb("514068");
      line([[66, 77], [66, 80]], K);
      curve([[59, 82], [62, 83.5], [66, 80]], K, 1.4);
      curve([[66, 80], [70, 83.5], [73, 82]], K, 1.4);
      for (const [x, y] of [[55, 79], [58, 81], [56, 82], [77, 79], [74, 81], [76, 82]]) set(x, y, COAT[1]);
      for (const x of [39, 93]) recolor(oval(x, 77, 7, 4), COAT, PINK.slice(1), (px, py) => 0.85 - Math.hypot((px - x) / 7.5, (py - 77) / 4.6) * 0.6);
    });
  }
  function body() {
    return part("body", () => {
      blob(spline([[66, 90], [94, 98], [108, 120], [106, 140], [88, 148], [66, 148], [44, 148], [26, 140], [24, 120], [38, 98]]), COAT, 24, { tex, b: -0.07 });
      fur(66, 124, 38, 24, 70, 6, (x, y) => [(x - 66) * 0.5, 16], 2);
      for (const x of [52, 80]) {
        ball(x, 143, 13, 8.4, COAT, { b: 0.05 });
        for (const k of [-4.5, 1.5]) curve([[x + k + 1, 146], [x + k + 2, 150]], COAT[0]);
        arcT([[x - 11, 140], [x - 4, 135], [x + 5, 135.5], [x + 11, 141]], -1);
      }
      blob(shag(66, 107, 30, 26, 17, 0.17, 12), COAT, 19, { tex, b: 0.06 });
      fur(66, 106, 27, 23, 60, 7, (x, y) => [(x - 66) * 0.55, 13], 6);
      for (const [x, y] of [[50, 100], [66, 108], [80, 99], [56, 118], [76, 117]]) arcT([[x - 3, y - 3], [x, y + 4], [x - 1, y + 11]], -1);
    });
  }
  function scene(f, T) {
    const s = sin(T) * 6.5, by = Math.round(sin(T * 2) * 0.9);
    blob(plume([[90, 136, 9], [113, 139, 12], [131, 126, 14], [137, 104, 14], [130 + s * 0.6, 84, 12], [123 + s * 1.3, 70, 6]], 4.5), COAT, 13, { tex, b: 0.02 });
    for (let k = 0; k < 6; k++) {
      const y = 82 + k * 10, x = 133 + s * Math.max(0, (110 - y) / 40) + (k > 3 ? -(k - 3) * 7 : 0);
      arcT([[x - 7, y + 10], [x + 1, y + 2], [x + 3, y - 8]], -1);
      arcT([[x - 2, y + 11], [x + 6, y + 3], [x + 8, y - 5]], 1);
    }
    put(body());
    put(head(), { y: by });
    const open = 1 - pulse(f, 24, 16) * 1.1;
    for (const x of [52, 80]) {
      eye(x, 66 + by, 8, 8, "1b62c8", "78d6ff", open);
      curve([[x - 9, 61 + by + (1 - open) * 4], [x, 56.5 + by + (1 - open) * 7], [x + 9, 61 + by + (1 - open) * 4]], COAT[1]);
    }
    flush();
    const w = rgb("8f86ae");
    for (const s2 of [-1, 1]) {
      const x = 66 + s2 * 26;
      curve([[x, 79 + by], [x + s2 * 11, 77 + by], [x + s2 * 24, 79 + by]], w);
      curve([[x, 83 + by], [x + s2 * 10, 84 + by], [x + s2 * 21, 88 + by]], w);
    }
    spark(132, 40, pulse(f, 4, 16) * 7, "a8dcff");
    spark(18, 42, pulse(f, 20, 16) * 5);
    spark(112, 24, pulse(f, 34, 12) * 4, "a8dcff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_persian_cat_hi;
},
function(){
const ani_border_collie_hi = (() => {
  // ボーダーコリー　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const BLACK = M("0c0815 171325 27233a 3b3755 55547a 7a7da6");
  const WHITE = M("75709c a09cc0 cac7de e8e6f2 f9f8fc ffffff");
  const PINK = M("80224a b23a62 dc5c7a f8848e ffb0ae");
  const tex = (x, y) => (noise(x * 0.55, y * 0.3) - 0.5) * 0.13;

  function head(blink) {
    return part("head" + blink, () => {
      blob(spline([[80, 52], [77, 32], [72, 16], [80, 13], [93, 20], [103, 34], [94, 46]]), BLACK, 8, { tex, b: -0.04 });
      blob(spline([[111, 34], [120, 20], [131, 12], [138, 15], [136, 34], [129, 52], [116, 46]]), BLACK, 8, { tex, b: 0.03 });
      blob(spline([[84, 40], [80, 27], [78, 21], [87, 25], [95, 34], [89, 38]]), PINK, 5, { b: -0.14 });
      blob(spline([[116, 37], [123, 26], [131, 19], [131, 30], [127, 41], [121, 40]]), PINK, 5, { b: -0.05 });
      blob(spline([[73, 17], [80, 13], [86, 17], [81, 24]]), BLACK, 4, { b: 0.12 });
      blob(spline([[132, 13], [139, 16], [136, 27], [129, 19]]), BLACK, 4, { b: 0.1 });
      stroke([[88, 34], [84, 27]], 1); stroke([[123, 34], [127, 27]], 1);
      blob(spline([[105, 29], [122, 33], [132, 45], [134, 60], [130, 74], [115, 84], [96, 83], [86, 78], [78, 79], [82, 70], [76, 66], [81, 52], [89, 36]]), BLACK, 24, { tex, fz: 1.3, marks: [
        [spline([[107, 25], [113, 26], [112, 46], [117, 57], [134, 60], [142, 72], [132, 90], [100, 94], [88, 84], [96, 74], [103, 62], [108, 48]]), WHITE]] });
      fur(106, 58, 27, 26, 70, 3.6, (x, y) => [x - 110, y - 50], 4);
      ball(119, 71, 17.5, 11.5, WHITE, { a: 0.1, b: 0.02 });
      for (const [x, y] of [[97, 54], [121, 53]]) {
        if (!blink) fill(oval(x, y, 6.8, 7.4), BLACK[4]);
        else curve([[x - 6, y - 1], [x, y - 3], [x + 6, y - 1]], BLACK[4], 2);
        eye(x, y, 5.6, 6.3, "8a4610", "f0a42c", blink ? 0 : 1);
      }
      curve([[90, 45], [96, 43], [102, 46]], BLACK[4], 1.6);
      curve([[116, 45], [122, 42], [128, 44]], BLACK[4], 1.6);
      const K = rgb("1a0e1c");
      blob(spline([[112, 78], [120, 79], [127, 77], [128, 85], [124, 91], [119, 92], [113, 87]]), PINK, 5, { b: 0.03 });
      line([[120, 80], [120.5, 87]], PINK[1]);
      curve([[108, 74], [112, 79], [119, 78.5], [127, 76], [132, 72]], K, 2);
      blob(spline([[124, 62], [128, 59.5], [134, 60], [138, 63], [137, 68], [132, 71], [127, 69]]), BLACK, 5, { b: -0.05 });
      fill(oval(129, 62.5, 2.6, 1.4, -0.2), BLACK[4]); set(128, 62, rgb("ffffff"));
      line([[131, 70], [130, 76]], K);
      for (const [x, y] of [[112, 68], [110, 72], [115, 72], [117, 67]]) set(x, y, WHITE[0]);
    });
  }
  function body() {
    return part("body", () => {
      blob(spline([[48, 86], [66, 82], [88, 77], [106, 82], [116, 98], [110, 115], [92, 120], [72, 113], [56, 117], [40, 110], [37, 96]]), BLACK, 21, { tex, marks: [
        [spline([[92, 70], [130, 80], [124, 126], [100, 128], [90, 106], [96, 88]]), WHITE]] });
      fur(72, 98, 34, 18, 60, 5, (x, y) => [-1, 0.25 + (y - 94) / 40], 8);
      blob(shag(105, 100, 13, 19, 13, 0.2, 3), WHITE, 11, { tex, b: 0.02 });
      fur(105, 101, 11, 16, 22, 5, () => [-0.2, 1], 5);
      arcT([[54, 116], [48, 104], [52, 94], [62, 91]], 1);
    });
  }
  function leg(key, hx, hy, kx, ky, fx, fy, far, white) {
    put(part(key, () => {
    const b = far ? -0.17 : 0, marks = [[oval(fx, fy - 6, 14, 17), WHITE], ...(white ? [[[[60, 60], [140, 60], [140, 160], [60, 160]], WHITE]] : [])];
    tube([[hx, hy, far ? 8 : 10], [kx, ky, 6.6], [fx, fy - 7, 6.2]], BLACK, { b, marks, tex });
    if (!far && !white) ball(hx + 1, hy + 4, 13, 15, BLACK, { b: 0.02, tex, a: 0.3 });
    ball(fx + 3, fy - 5, 9.5, 6.2, WHITE, { b });
    for (const k of [2, 7]) curve([[fx + k, fy - 2.5], [fx + k + 1, fy + 0.5]], WHITE[0]);
    }, 0.4, white && !far ? Math.round(hy + 5) : 0));
  }
  function scene(f, T) {
    const up = Math.abs(sin(f * PI / 12)), by = -Math.round(up * 5), s = sin(f * PI / 6) * 5;
    const q = f % 12;
    put(part("tail" + q, () => {
    blob(plume([[48, 95 + by, 7], [34, 85 + by, 9], [28, 69 + by, 10], [28 + s * 0.6, 54 + by, 8.5], [36 + s, 41 + by, 4]], 4), BLACK, 9, {
      tex, marks: [[oval(32 + s * 0.8, 46 + by, 15, 13), WHITE]] });
    arcT([[40, 90 + by], [30, 80 + by], [26, 66 + by], [28 + s * 0.6, 54 + by]], 1);
    }));
    leg("a" + q, 66, 104 + by, 61, 122 + by * 0.5, 67, 141, true);
    leg("b" + q, 90, 106 + by, 90, 123 + by * 0.5, 89, 141, true, true);
    put(body(), { y: by });
    leg("c" + q, 50, 103 + by, 40, 122 + by * 0.5, 48, 149, false);
    leg("d" + q, 101, 106 + by, 104, 126 + by * 0.5, 106, 149, false, true);
    put(head(f >= 27 && f < 30 ? 1 : 0), { y: by });
    flush();
    if (up < 0.3) {
      const c = rgb("9a90b4");
      for (const [x, d] of [[36, -1], [122, 1]]) { line([[x, 146], [x + d * 7, 144]], c, 2); line([[x + d * 2, 150], [x + d * 10, 150]], c, 2); }
    }
    spark(56, 40, pulse(f, 8, 16) * 6);
    spark(149, 34, pulse(f, 28, 14) * 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_border_collie_hi;
},
function(){
const ani_french_poodle_hi = (() => {
  // 白いプードル　12fps・48コマ
  const N = 164, canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer), fb = new Uint32Array(N * N);
  const D = new Float32Array(N * N), H = new Float32Array(N * N), NX = new Float32Array(N * N), NY = new Float32Array(N * N), MK = new Uint8Array(N * N);
  const cache = {}, lut = new Map();
  let g = fb;

  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { const n = parseInt(h, 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
  // 暗い順の色の並び（陰影の段階）
  const M = s => { const r = s.split(" ").map(rgb); r.forEach((c, i) => { if (!lut.has(c)) lut.set(c, [r, i]); }); return r; };
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 滑らかな曲線（要素が3つの点は半径も補間する）
  function spline(p, closed = true) {
    const q = [], n = p.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i], c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) q.push(p[n - 1]);
    return q;
  }
  function oval(cx, cy, rx, ry, a = 0) {
    const q = [], ca = cos(a), sa = sin(a);
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * PI * 2, x = cos(t) * rx, y = sin(t) * ry;
      q.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return q;
  }
  function raster(p, fn) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(N - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.floor(xs[k + 1])); x++) fn(x, y);
    }
  }
  const fill = (p, c) => raster(p, (x, y) => { g[y * N + x] = c; });
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 左上手前からの光。面の向きから色の段階を選ぶ
  function lit(i, nx, ny, nz, m, o) {
    const x = i % N, y = i / N | 0;
    let t = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    t = 0.13 + 0.87 * Math.max(0, t) + (t < 0.12 && nx + ny > 0.45 ? 0.17 : 0);
    if (o.marks) {
      const f = o.fz === undefined ? 1.5 : o.fz;
      const k = MK[(y + Math.round((noise(x * 0.5, y * 0.5) - 0.5) * f * 2)) * N + x + Math.round((noise(x * 0.5 + 31, y * 0.5) - 0.5) * f * 2)];
      if (k) m = o.marks[k - 1][1];
    }
    if (o.tex) t += o.tex(x, y);
    t += o.b || 0;
    g[i] = m[clamp(Math.floor(t * m.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7), 0, m.length - 1)];
  }
  // 模様の範囲（marks = [[多角形, 色の並び], ...]）
  function marks(o) {
    if (o.marks) { MK.fill(0); o.marks.forEach((k, n) => raster(k[0], (x, y) => { MK[y * N + x] = n + 1; })); }
  }
  function ball(cx, cy, rx, ry, m, o = {}) {
    marks(o);
    const a = o.a || 0, ca = cos(a), sa = sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(N - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(N - 3, cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1 && (!o.clip || o.clip(x, y))) lit(y * N + x, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m, o);
      }
    }
  }
  // 自由な輪郭をふくらませて陰影を付ける（Rは丸みの幅）
  function blob(p, m, R, o = {}) {
    marks(o);
    const c = [];
    raster(p, (x, y) => { const i = y * N + x; D[i] = 99; c.push(i); });
    for (const i of c) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - N] + 1, D[i - N - 1] + 1.41, D[i - N + 1] + 1.41);
    for (let k = c.length - 1; k >= 0; k--) { const i = c[k]; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + N] + 1, D[i + N + 1] + 1.41, D[i + N - 1] + 1.41); }
    for (const i of c) { const d = Math.min(D[i] - 0.5, R); H[i] = Math.sqrt(d * (2 * R - d)); }
    for (let n = 0; n < 3; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) D[i] = H[i] = 0;
  }
  // [x, y, 半径] の列をつないだ丸い棒
  function tube(p, m, o = {}) {
    marks(o);
    const s = spline(p, false), c = [];
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(a[2], b[2]) * 0.14)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
          for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
            const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
            if (z <= 0) continue;
            const i = y * N + x;
            if (!H[i]) c.push(i);
            if (z > H[i]) { H[i] = z; NX[i] = (x - cx) / r; NY[i] = (y - cy) / r; }
          }
        }
      }
    }
    for (const i of c) { lit(i, NX[i], NY[i], Math.sqrt(Math.max(0, 1 - NX[i] * NX[i] - NY[i] * NY[i])), m, o); H[i] = 0; }
  }
  function dot(x, y, r, c) {
    for (let Y = Math.ceil(y - r); Y <= y + r; Y++)
      for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) set(X, Y, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) fn(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
  }
  function line(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => w <= 1 ? set(x, y, c) : dot(x, y, w / 2, c));
  }
  const curve = (p, c, w) => line(spline(p, false), c, w);
  // 下の色を同じ色の並びの中で明るく／暗くする
  function tone(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x, e = lut.get(g[i]);
    if (e) g[i] = e[0][clamp(e[1] + d, 0, e[0].length - 1)];
  }
  const stroke = (p, d) => { for (let i = 1; i < p.length; i++) walk(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (x, y) => tone(x, y, d)); };
  const arcT = (p, d) => stroke(spline(p, false), d);
  // 毛並み：楕円の中に flow の向きへ短い毛を散らす
  function fur(cx, cy, rx, ry, n, len, flow, seed = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n);
      const x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, v = flow(x, y), l = Math.hypot(v[0], v[1]) || 1;
      const k = len * (0.6 + hash(i, seed) * 0.8);
      stroke([[x, y], [x + v[0] / l * k, y + v[1] / l * k]], hash(seed, i) < 0.5 ? 1 : -1);
    }
  }
  // 暗い色に寄せた輪郭色
  function ink(c, k) {
    return (0xff000000 | (34 + ((c >> 16 & 255) - 34) * k) << 16 | (16 + ((c >> 8 & 255) - 16) * k) << 8 | (30 + ((c & 255) - 30) * k)) >>> 0;
  }
  // 部品は初回だけ描いて保存する
  function part(key, fn, edge = 0.4, top = 0) { // top より上は描かない
    let s = cache[key];
    if (s) return s;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; fn(); g = prev;
    if (top) buf.fill(0, 0, top * N);
    if (edge !== false) {
      const add = [];
      for (let i = N + 1; i < N * N - N - 1; i++) {
        if (buf[i] || (top && i / N < top + 3)) continue;
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) add.push(i, ink(n, edge));
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
    }
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = i / N | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const w = Math.max(1, c - a + 1), h = Math.max(1, d - b + 1), p = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p[j * w + i] = buf[(j + b) * N + i + a] || 0;
    return (cache[key] = { x: a, y: b, w, h, p });
  }
  // 移動(x,y)・回転r・伸縮(sx,sy)は(px,py)を中心。wx(行)/wy(列)は波打ち
  function put(s, o = {}) {
    const x = Math.round(o.x || 0), y = Math.round(o.y || 0), r = o.r || 0, sx = o.sx || 1, sy = o.sy || 1, px = o.px || 0, py = o.py || 0, wx = o.wx, wy = o.wy;
    if (!r && sx === 1 && sy === 1 && !wx && !wy) {
      for (let j = 0, k = 0; j < s.h; j++) {
        const Y = j + s.y + y;
        for (let i = 0; i < s.w; i++, k++) { const col = s.p[k], X = i + s.x + x; if (col && X > 1 && Y > 1 && X < N - 2 && Y < N - 2) g[Y * N + X] = col; }
      }
      return;
    }
    const ca = cos(r), sa = sin(r), lift = [];
    let a = N, b = N, c = 0, d = 0;
    for (const q of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
      const u = (q[0] - px) * sx, v = (q[1] - py) * sy, X = px + u * ca - v * sa + x, Y = py + u * sa + v * ca + y;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    const pad = wx || wy ? 12 : 1;
    if (wy) for (let X = 0; X < N; X++) lift[X] = Math.round(wy(X));
    for (let Y = Math.max(2, Math.floor(b) - pad); Y <= Math.min(N - 3, Math.ceil(d) + pad); Y++) {
      const ox = wx ? Math.round(wx(Y)) : 0;
      for (let X = Math.max(2, Math.floor(a) - pad); X <= Math.min(N - 3, Math.ceil(c) + pad); X++) {
        const u = X - x - ox - px, v = Y - y - (wy ? lift[X] : 0) - py;
        const i = Math.round(px + (u * ca + v * sa) / sx) - s.x, j = Math.round(py + (v * ca - u * sa) / sy) - s.y;
        if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const col = s.p[j * s.w + i]; if (col) g[Y * N + X] = col; }
      }
    }
  }
  // 全体の外枠を付けて画面へ。以後の描画は枠の上に重なる
  function flush() {
    for (let i = N + 1; i < N * N - N - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - 1] || fb[i + 1] || fb[i - N] || fb[i + N]; if (n) c = ink(n, 0.16); }
      out[i] = c;
    }
    g = out;
  }
  // きらめき（rは腕の長さ）
  function spark(x, y, r, col = "ffe25a") {
    r = Math.round(r);
    if (r < 1) return;
    const s = part("spark" + r + col, () => {
      const C = rgb(col), W = rgb("ffffff");
      for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.55 ? C : W; set(20 + k, 20, c); set(20, 20 + k, c); }
      const q = Math.floor(r / 3);
      for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) set(20 + i, 20 + j, i && j ? C : W);
    }, 0.1);
    put(s, { x: Math.round(x) - 20, y: Math.round(y) - 20 });
  }
  // 0→1→0 の山形
  const pulse = (t, a, len) => { const u = (t - a + 48) % 48; return u < len ? sin((u + 0.5) / len * PI) : 0; };
  // つやのある目。openは開き具合
  function eye(cx, cy, rx, ry, iris, iris2, open = 1) {
    const K = rgb("241226");
    if (open < 0.35) { curve([[cx - rx - 0.5, cy], [cx - rx * 0.4, cy + 2], [cx + rx * 0.4, cy + 2], [cx + rx + 0.5, cy]], K, 2); return; }
    const h = ry * open;
    fill(oval(cx, cy, rx + 0.3, h + 0.3), K);
    fill(oval(cx, cy + h * 0.1, rx - 1, h - 1.1), rgb(iris));
    fill(oval(cx, cy + h * 0.45, rx - 1.8, h * 0.4), rgb(iris2));
    fill(oval(cx, cy - h * 0.05, rx * 0.5, h * 0.55), K);
    dot(cx - rx * 0.34, cy - h * 0.42, Math.max(1, rx * 0.34), rgb("ffffff"));
    dot(cx + rx * 0.36, cy + h * 0.45, Math.max(0.7, rx * 0.16), rgb("ffffff"));
  }
  // 縦向きの円筒（cxが中心、rxが半径）
  function cyl(p, cx, rx, m, o = {}) {
    marks(o);
    raster(p, (x, y) => { const u = clamp((x - cx) / rx, -0.97, 0.97); lit(y * N + x, u, 0, Math.sqrt(1 - u * u), m, o); });
  }
  // ガラス面の水滴
  function drop(x, y, r, lo, hi) {
    fill(oval(x, y, r, r * 1.25), rgb(hi));
    curve([[x - r, y + r * 0.4], [x, y + r * 1.4], [x + r, y + r * 0.4], [x + r * 1.1, y - r * 0.3]], rgb(lo));
    dot(x - r * 0.35, y - r * 0.45, Math.max(0.5, r * 0.35), rgb("ffffff"));
  }
  // ふさふさの輪郭（房の先は少し下へ垂れる）
  function shag(cx, cy, rx, ry, n, amp, seed = 1) {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, b = a + PI / n * 1.3, k = 1 + amp * (0.45 + hash(i, seed));
      q.push([cx + cos(a) * rx * (1 - amp * 0.2), cy + sin(a) * ry * (1 - amp * 0.2)]);
      q.push([cx + cos(b) * rx * k, cy + sin(b) * ry * k + amp * ry * 0.3]);
    }
    return q;
  }
  // 背骨[x,y,幅]に沿った房毛のある尾
  function plume(spine, tuft) {
    const s = spline(spine, false), a = [], b = [];
    for (let k = 0; k < s.length; k++) {
      const p = s[Math.max(0, k - 1)], q = s[Math.min(s.length - 1, k + 1)];
      let dx = q[0] - p[0], dy = q[1] - p[1];
      const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = s[k][2] + (k % 5 === 3 ? tuft : k % 5 === 0 ? -tuft * 0.3 : 0);
      a.push([s[k][0] - dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] + dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      b.push([s[k][0] + dy * w - dx * (k % 5 === 3 ? tuft : 0), s[k][1] - dx * w - dy * (k % 5 === 3 ? tuft : 0)]);
      if (k === s.length - 1) a.push([s[k][0] + dx * (w + tuft), s[k][1] + dy * (w + tuft)]);
    }
    return a.concat(b.reverse());
  }
  // 範囲内の色を、同じ明るさの別の色へ網目状に置き換える
  function recolor(p, from, to, amount) {
    raster(p, (x, y) => {
      const i = y * N + x, e = lut.get(g[i]);
      if (e && e[0] === from && amount(x, y) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g[i] = to[Math.min(e[1], to.length - 1)];
    });
  }

  const COAT = M("7a729e a49cc2 cbc5de e7e3f0 f8f6fb ffffff");
  const SKIN = M("8c789a b4a2be d8c8d8 efe4ea fcf5f6 ffffff");
  const RED = M("5e081e 930f28 c81c30 ee3e44 ff7a70 ffb4a6");
  const DARK = M("140a16 241622 3c2a38 5a4654 806a76");

  function curly(cx, cy, rx, ry, n, amp, ph = 0) {
    const q = [];
    for (let i = 0; i < 96; i++) {
      const a = i / 96 * PI * 2, k = 1 + amp * (Math.abs(sin(a * n / 2 + ph)) - 0.6);
      q.push([cx + cos(a) * rx * k, cy + sin(a) * ry * k]);
    }
    return q;
  }
  function pom(cx, cy, rx, ry, n, o = {}) {
    blob(curly(cx, cy, rx, ry, n, 0.2, cx), COAT, Math.min(rx, ry) * 0.95, o);
    const m = Math.round(rx * ry / 19);
    for (let i = 0; i < m; i++) {
      const a = i * 2.39996 + cx, r = Math.sqrt((i + 0.5) / m) * 0.8, x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, q = hash(i, cx) * 6;
      const pts = [0, 1, 2, 3, 4].map(k => [x + cos(q + k * 0.85) * 2.7, y + sin(q + k * 0.85) * 2.7]);
      stroke(pts, -1);
      stroke(pts.slice(1, 4).map(p => [p[0] - 1, p[1] - 1]), 1);
    }
  }
  function leg(key, x, far) {
    return part(key, () => {
      const b = far ? -0.15 : 0;
      tube([[x + 1, 98, 6], [x, 118, 4.6], [x - 0.5, 134, 4.3]], COAT, { b });
      ball(x - 3, 144.5, 8, 5, SKIN, { b });
      for (const k of [-6, -1]) curve([[x + k, 146.5], [x + k + 0.5, 149]], SKIN[0]);
      pom(x - 0.5, 134, 10, 8.6, 9, { b });
    });
  }
  function body() {
    return part("body", () => {
      blob(spline([[68, 84], [92, 82], [112, 80], [128, 92], [122, 108], [100, 112], [78, 112], [66, 100]]), COAT, 16, { tex: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.18 });
      pom(117, 93, 17, 18, 11);
      pom(76, 93, 23, 25, 13);
    });
  }
  function head(blink) {
    return part("head" + blink, () => {
      tube([[68, 86, 12], [60, 72, 11], [56, 60, 11]], SKIN);
      blob(spline([[24, 56], [36, 53], [45, 43], [61, 42], [72, 55], [68, 70], [56, 75], [44, 72], [32, 71], [22, 66], [20, 61]]), SKIN, 13, { b: 0.04 });
      curve([[45, 66], [40, 68], [32, 68.5], [25, 66]], SKIN[1]);
      ball(34, 63, 11, 7, SKIN, { b: 0.06 });
      ball(22.5, 59.5, 5.8, 5.2, DARK);
      fill(oval(21, 57.5, 2, 1.2, -0.3), DARK[4]); set(20, 57, rgb("ffffff"));
      line([[24, 65], [27, 68.5], [34, 70], [42, 68.5], [45, 66]], DARK[2]);
      eye(48, 54.5, 4.8, 5.6, "3a1c28", "8a4a58", blink ? 0 : 1);
      if (!blink) curve([[52, 50], [56, 47.5]], DARK[1], 1.4);
      curve([[43, 47], [48, 45.5], [53, 47]], SKIN[1]);
      for (let i = 0; i < 8; i++) set(43 + hash(i, 2) * 5 - 2, 64 + hash(2, i) * 3, SKIN[2]);
      recolor(oval(52, 64, 6.5, 4), SKIN, RED.slice(2), (x, y) => 0.8 - Math.hypot((x - 52) / 7, (y - 64) / 4.6) * 0.55);
      pom(60, 33, 21, 18, 13);
      pom(73, 66, 13.5, 20, 11);
      blob(spline([[77, 41], [67, 33], [61, 34], [62, 44], [67, 49]]), RED, 6);
      blob(spline([[79, 41], [87, 30], [93, 33], [93, 43], [85, 47]]), RED, 6);
      blob([[76, 44], [69, 58], [74, 56], [76, 60], [80, 45]], RED, 3, { b: -0.08 });
      blob([[79, 44], [85, 57], [87, 53], [91, 55], [83, 43]], RED, 3, { b: -0.08 });
      ball(78, 41.5, 5.5, 5.8, RED, { b: 0.06 });
      stroke([[65, 37], [72, 41]], -1); stroke([[89, 35], [83, 40]], -1); stroke([[65, 40], [70, 43]], -1); stroke([[90, 40], [84, 42]], 1);
      set(76, 39, rgb("ffffff"));
    });
  }
  function scene(f, T) {
    const s = sin(f * PI / 6), A = Math.max(0, s) * 7, B = Math.max(0, -s) * 7, by = -Math.round(Math.abs(s) * 2);
    put(part("tail", () => {
      tube([[126, 86, 4.6], [134, 76, 3.6], [137, 64, 3.6]], SKIN);
      pom(139, 54, 14, 14, 11);
    }), { r: sin(f * PI / 4) * 0.22, px: 126, py: 86, y: by });
    put(leg("ff", 90, true), { y: -B });
    put(leg("bf", 130, true), { y: -A });
    put(body(), { y: by });
    put(leg("fn", 72, false), { y: -A });
    put(leg("bn", 113, false), { y: -B });
    put(head(f >= 28 && f < 31 ? 1 : 0), { y: by });
    flush();
    spark(112, 36, pulse(f, 6, 16) * 6, "ffb0d0");
    spark(24, 30, pulse(f, 22, 16) * 6);
    spark(148, 106, pulse(f, 34, 14) * 4, "ffb0d0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f * PI / 24);
    if (g === fb) flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_french_poodle_hi;
}
]);
