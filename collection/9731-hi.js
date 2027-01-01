window.pixelBatch("9731-hi",[
function(){
const ani_hedgehog_cute_hi = (() => {
  // 丸いハリネズミ　12fps・48コマ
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

  const SPINE = M("2b150f 4b2717 70401f 975d2c ba8346 dbae6e f8dea2");
  const FACE = M("96706e bd978a ddbca4 f4dbc0 ffeed9 fffaef");
  const PINK = M("7e2c48 ac4a62 d46e7e f49494 ffbab4");
  const DARK = M("140a12 24141c 3a252e 5a404a 80626a");

  function body() {
    return part("body", () => {
      blob(spline([[54, 68], [75, 51], [102, 47], [125, 58], [138, 80], [137, 106], [123, 121], [94, 127], [64, 122], [50, 101]]), SPINE, 30, { b: -0.13 });
      const list = [];
      for (let i = 0; i < 620; i++) {
        const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 620), x = 95 + cos(a) * r * 43, y = 87 + sin(a) * r * 39;
        list.push([Math.hypot(x - 52, y - 108), x, y, i]);
      }
      list.sort((p, q) => q[0] - p[0]);
      for (const [dist, x, y, i] of list) {
        const dx = (x - 52) / dist, dy = (y - 108) / dist, len = 8 + hash(i, 4) * 5 + (dist > 70 ? 2 : 0);
        const l = clamp(0.62 - (x - 96) / 120 - (y - 87) / 66 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.5, 0, 1);
        const k = Math.round(l * 3);
        const x1 = x + dx * len * 0.55, y1 = y + dy * len * 0.55, x2 = x + dx * len, y2 = y + dy * len + (hash(4, i) - 0.5) * 2;
        line([[x, y], [x1, y1]], SPINE[Math.max(0, k)], 2);
        line([[x1, y1], [x2, y2]], SPINE[k + 2]);
        if (i % 3 === 0) { set(x2, y2, SPINE[Math.min(6, k + 4)]); set(x2 - dx, y2 - dy, SPINE[Math.min(6, k + 3)]); }
        else set(x + dx * 2 + 1, y + dy * 2 + 1, SPINE[0]);
      }
      blob(spline([[52, 116], [70, 120], [96, 122], [122, 116], [136, 108], [130, 123], [108, 131], [78, 133], [58, 130]]), FACE, 9, { b: -0.06 });
      fur(94, 125, 38, 8, 54, 4, (x, y) => [0.4, 1], 3);
    });
  }
  function face() {
    return part("face", () => {
      blob(spline([[21, 103], [30, 96], [42, 89], [50, 76], [62, 69], [73, 73], [79, 88], [75, 103], [81, 117], [68, 127], [52, 127], [39, 119], [29, 113], [19, 109]]), FACE, 17, { tex: (x, y) => (noise(x * 0.8, y * 0.5) - 0.5) * 0.09 });
      fur(56, 102, 22, 20, 46, 3, (x, y) => [x - 22, y - 103], 6);
      for (let i = 0; i < 34; i++) {
        const t = i / 33, x = 45 + t * 33, y = 84 - sin(t * PI * 0.72) * 17 + t * 4 + (hash(i, 7) - 0.5) * 3;
        const dx = -0.55 + t * 0.7 + (hash(7, i) - 0.5) * 0.4;
        line([[x + 2, y + 3], [x + dx * 7, y - 7]], SPINE[1 + (i % 3)], 2);
        line([[x + dx * 5, y - 5], [x + dx * 9, y - 9]], SPINE[4 + (i % 2)]);
      }
      blob(oval(72, 87, 8.5, 9.5, 0.4), FACE, 6, { b: -0.04 });
      blob(oval(71.5, 88, 4.6, 6, 0.4), PINK, 4);
      stroke([[68, 93], [70, 85]], 1);
      eye(46, 95, 4.6, 5.4, "2c1422", "6e3a44");
      curve([[41, 89], [45, 86.5], [51, 87.5]], FACE[1]);
      recolor(oval(55, 109, 7.5, 4.6), FACE, PINK.slice(0), (x, y) => 0.95 - Math.hypot((x - 55) / 8, (y - 109) / 5.2) * 0.65);
      curve([[25, 111], [30, 115], [36, 116], [42, 113]], DARK[3]);
      for (const [x, y] of [[29, 103], [32, 106], [28, 107], [34, 102]]) set(x, y, FACE[0]);
    });
  }
  function nose() {
    return part("nose", () => {
      ball(21, 104, 6, 5.6, DARK, { b: 0.02 });
      fill(oval(19.5, 101.8, 2.2, 1.4, -0.3), DARK[4]);
      set(18, 101, rgb("ffffff"));
      set(20, 107, DARK[0]); set(17, 106, DARK[0]);
    });
  }
  function foot(key, x, y, far) {
    return part(key, () => {
      const b = far ? -0.16 : 0;
      tube([[x + 3, y - 9, 5.5], [x, y - 1, 5]], PINK, { b: b - 0.08 });
      ball(x - 2, y + 1, 9, 5.6, PINK, { b });
      for (const k of [-7, -2.5, 2]) { ball(x + k - 1, y + 4, 2.6, 2.4, PINK, { b: b + 0.06 }); set(x + k - 3, y + 6, DARK[2]); }
    });
  }
  function scene(f) {
    const a = f * PI / 6, A = Math.max(0, sin(a)), B = Math.max(0, -sin(a)), by = Math.round(-Math.abs(sin(a)) * 1.6);
    put(foot("f1", 80, 129, true), { x: cos(a) * 2, y: -B * 4 });
    put(foot("f2", 134, 126, true), { x: -cos(a) * 2, y: -A * 4 });
    put(body(), { y: by });
    put(foot("n1", 62, 133, false), { x: -cos(a) * 3, y: -A * 4.5 });
    put(foot("n2", 116, 134, false), { x: cos(a) * 3, y: -B * 4.5 });
    put(face(), { y: by });
    const tw = [0, -1, -2, -1, 0, 0, 1, 0][f % 8];
    put(nose(), { y: by + tw, x: f % 8 === 2 ? -1 : 0 });
    flush();
    const c = rgb("8d7a9c");
    if (f % 16 < 8) {
      const k = f % 16;
      for (const [x, y] of [[15 - k * 0.3, 95 - k], [14 - k * 0.3, 104], [18 - k * 0.3, 115 + k * 0.5]]) if (x > 3) { set(x, y, c); set(x - 1, y, c); set(x, y - 1, c); }
    }
    if (A > 0.6) { set(146, 134, c); set(148, 133, c); set(150, 135, c); }
    if (B > 0.6) { set(46, 138, c); set(44, 137, c); set(41, 139, c); }
    spark(132, 40, pulse(f, 6, 16) * 6);
    spark(34, 56, pulse(f, 28, 16) * 5);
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
return ani_hedgehog_cute_hi;
},
function(){
const ani_ferret_playful_hi = (() => {
  // 白いフェレット　12fps・48コマ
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

  const COAT = M("56426c 7c688e a691b2 c7b7cb e1d6e2 f2ebef fdf8f6 ffffff");
  const CREAM = M("54406a 806482 ad909e cfb6ae e8d4c4 f6e8d6 fef5e4 fffcf2");
  const PINK = M("7e2648 ae4664 da6c80 fa949a ffbcb6 ffdcd4");
  const tex = (x, y) => (noise(x * 0.45, y * 0.8) - 0.5) * 0.09 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;

  // 複数の丸い棒をひと続きの量感にして陰影を付ける。rim は後ろの部位との境目の線
  function mass(list, m, o = {}) {
    marks(o);
    const c = [];
    for (const p of list) {
      const s = spline(p, false);
      for (let k = 1; k < s.length; k++) {
        const a = s[k - 1], b = s[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(1.6, Math.min(a[2], b[2]) * 0.14)));
        for (let j = 0; j < n; j++) {
          const t = (j + 1) / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
          for (let y = Math.max(2, Math.ceil(cy - r)); y <= Math.min(N - 3, cy + r); y++) {
            for (let x = Math.max(2, Math.ceil(cx - r)); x <= Math.min(N - 3, cx + r); x++) {
              const z = r * r - (x - cx) * (x - cx) - (y - cy) * (y - cy);
              if (z <= 0.5) continue;
              const i = y * N + x;
              if (!H[i]) c.push(i);
              if (z > H[i] * H[i]) H[i] = Math.sqrt(z);
            }
          }
        }
      }
    }
    for (let n = 0; n < 2; n++) for (const i of c) H[i] = (H[i] * 4 + H[i - 1] + H[i + 1] + H[i - N] + H[i + N]) / 8;
    if (o.rim) for (const i of c) for (const j of [i - 1, i + 1, i - N, i + N]) if (!H[j] && g[j]) g[j] = o.rim;
    for (const i of c) {
      const nx = (H[i - 1] - H[i + 1]) * 0.5, ny = (H[i - N] - H[i + N]) * 0.5, l = Math.sqrt(nx * nx + ny * ny + 1);
      lit(i, nx / l, ny / l, 1 / l, m, o);
    }
    for (const i of c) H[i] = 0;
  }
  // 輪郭からはみ出す小さな毛房
  function tufts(list) {
    for (const [x, y, dx, dy] of list) {
      fill([[x - dy * 0.45, y + dx * 0.45], [x + dy * 0.45, y - dx * 0.45], [x + dx, y + dy]], COAT[4]);
      line([[x, y], [x + dx * 0.7, y + dy * 0.7]], COAT[3]);
    }
  }
  // 影の折れ目（芯は2段、外側は1段暗く）
  function crease(p, ox, oy) {
    arcT(p, -1);
    arcT(p.map(q => [q[0] + ox, q[1] + oy]), -1);
  }
  function toes(x, y) {
    for (const k of [0, 4, 8]) { curve([[x + k + 1, y - 2], [x + k, y + 1], [x + k, y + 3]], COAT[1]); set(x + k - 1, y + 4, PINK[1]); }
  }

  // a:背の弓なり  s:脚の伸び  c:沈み込み
  const POSE = {
    stand: [0, 0, 0], crouch: [-2, 0, 5], rise: [8, 0.6, 0], apex: [13, 1, 0], land: [-4, 0.3, 4]
  };
  function body(id) {
    return part("body" + id, () => {
      const [a, s, c] = POSE[id], fy = 133 - s * 3, hy = 133 - s * 3, rim = COAT[1];
      const far = { b: -0.2, tex };
      mass([[[81 - s * 3, 108 + c, 9], [82 - s * 8, 123 + c * 0.4, 7], [79 - s * 11, fy - 1, 6]], [[79 - s * 11, fy, 6], [71 - s * 11, fy + 2, 4.8]]], COAT, far);
      mass([[[121 + s * 3, 109 + c, 10], [133 + s * 5, 121 + c * 0.4, 8], [130 + s * 8, hy - 1, 6]], [[130 + s * 8, hy, 6], [121 + s * 8, hy + 2, 4.8]]], COAT, far);
      toes(65 - s * 11, fy + 1); toes(116 + s * 8, hy + 1);
      mass([
        [[47, 77 + c * 0.6, 13], [57, 94 + c * 0.8, 15.5], [70, 108 + c, 17.5]],
        [[70, 108 + c, 17.5], [86, 101 + c - a * 0.85, 18], [103, 100 + c - a, 19.5], [117, 109 + c - a * 0.2, 19]],
        [[66, 113 + c, 11], [62 - s * 6, 124 + c * 0.4, 8.4], [60 - s * 10, fy, 7.2]],
        [[60 - s * 10, fy + 2, 6.8], [52 - s * 10, fy + 3.5 - s, 5.6]],
        [[114, 112 + c - a * 0.2, 16], [118 + s * 4, 124 + c * 0.4, 10.5], [112 + s * 9, hy, 7]],
        [[112 + s * 9, hy + 2, 6.6], [102 + s * 9, hy + 3.5, 5.4]]
      ], COAT, { tex, b: 0.02, rim, marks: [[oval(106, 82 + c - a, 27, 14, 0.12), CREAM]], fz: 5 });
      // 胴の毛流れ、胸と腹の毛房
      fur(92, 100 + c - a * 0.85, 38, 17, 170, 5.5, (x, y) => [1, (x - 94) * 0.024], 5);
      fur(56, 93 + c * 0.8, 14, 19, 46, 4.5, (x, y) => [0.55, 1], 9);
      fur(115, 112 + c - a * 0.2, 14, 13, 40, 4, (x, y) => [0.6, 1], 8);
      crease([[101, 119 + c * 0.6], [99, 106 + c - a * 0.3], [107, 96 + c - a * 0.6], [121, 95 + c - a * 0.6], [130, 104 + c - a * 0.3]], 1, -1);
      crease([[75, 120 + c], [76, 108 + c - a * 0.2], [70, 99 + c], [62, 98 + c]], 1, 0);
      crease([[72, 124 + c * 0.6], [70 - s * 3, 130], [70 - s * 8, fy + 3]], -1, 0);
      crease([[125, 122 + c * 0.5], [121 + s * 6, 130], [121 + s * 9, hy + 3]], -1, 0);
      arcT([[58, 80 + c], [68, 90 + c - a * 0.3], [82, 84 + c - a * 0.8], [100, 82 + c - a], [116, 89 + c - a * 0.4]], 1);
      tufts([[46, 91 + c, -4, 4], [48, 97 + c, -3.5, 5], [52, 103 + c, -2.5, 5.5]]);
      tufts([[82, 118 + c - a * 0.8, 2, 5], [89, 118 + c - a * 0.9, 3, 4.5], [96, 119 + c - a, 3, 4]]);
      toes(46 - s * 10, fy + 2 - s); toes(96 + s * 9, hy + 2);
    });
  }
  function tail(w) {
    return part("tail" + w, () => {
      const spine = [[123, 108, 8], [136, 104, 9], [142 + w * 0.6, 92, 9.6], [143 + w * 2, 79, 8.6], [139 + w * 3, 69 + w, 5.6], [132 + w * 4, 62 + w * 2, 1]];
      blob(plume(spine, 1.8), COAT, 10, { tex, marks: [[oval(139 + w * 2, 76, 17, 25, -0.3), CREAM]], fz: 6 });
      fur(142 + w, 89, 9, 25, 84, 6, (x, y) => [x > 139 ? 0.1 : 1, -1], 7);
      crease([[128, 108], [137, 101], [140 + w, 90], [138 + w * 3, 76]], -1, 0);
      arcT([[134, 112], [147, 101], [149 + w, 88], [146 + w * 2, 77]], 1);
    });
  }
  function head(blink, happy) {
    return part("head" + blink + happy, () => {
      ball(30, 55, 6.4, 7, COAT, { a: -0.55, b: -0.08 });
      ball(30.5, 56, 3.6, 4.2, PINK, { a: -0.55, b: -0.1 });
      ball(62, 54, 7.4, 7.8, COAT, { a: 0.55 });
      ball(61.5, 55, 4.4, 4.8, PINK, { a: 0.55, b: -0.04 });
      curve([[57, 60], [60, 56], [61, 52]], COAT[5]);
      curve([[59, 60], [63, 57], [65, 54]], COAT[4]);
      blob(spline([[45, 52], [57, 54], [66, 63], [68, 74], [61, 82], [49, 86], [36, 86], [25, 82], [17, 76], [20.5, 70], [30, 65], [34, 56]]), COAT, 18, { tex, rim: 1 });
      fur(49, 68, 18, 15, 70, 3.6, (x, y) => [x - 24, y - 75], 4);
      ball(30, 77.5, 10.5, 7.6, COAT, { b: 0.12 });
      tufts([[65, 75, 5, 3], [62, 80, 4, 4.5], [57, 83.5, 2.5, 4.5]]);
      arcT([[33, 58.5], [37, 56.5], [41, 58]], -1);
      arcT([[49, 58.5], [54, 56.5], [58, 59]], -1);
      for (const [x, rx] of [[37.5, 4], [53, 4.4]]) eye(x, 66, rx, 4.6, "5c0a24", "c4375c", blink ? 0 : 1);
      blob(spline([[17, 73], [21, 70.5], [26.5, 71], [27, 74], [23.5, 77], [20, 76.5]]), PINK, 3.5, { b: 0.04 });
      set(20, 72, rgb("ffffff")); set(21, 72, rgb("ffffff"));
      set(20, 74, PINK[0]); set(25, 74, PINK[0]);
      const K = rgb("4e2e54");
      line([[23, 77], [25, 79.5]], K);
      if (happy) {
        fill(spline([[21.5, 80.5], [26, 79.5], [33, 80], [31, 84.5], [26, 86], [23, 84]]), K);
        fill(oval(27.5, 83.5, 3.2, 2), PINK[2]); set(27, 83, PINK[4]);
        set(23, 81, rgb("ffffff")); set(31, 81, rgb("ffffff"));
      } else {
        curve([[20, 80], [22.5, 81.2], [25, 79.5], [29, 82], [34, 80]], K);
        set(25, 83, COAT[2]); set(27, 83, COAT[2]);
      }
      recolor(oval(48, 76, 7, 4.2), COAT, PINK, (x, y) => 0.95 - Math.hypot((x - 48) / 7.4, (y - 76) / 4.6) * 0.7);
      for (const [x, y] of [[31, 76], [34, 78], [35, 74]]) set(x, y, COAT[1]);
    });
  }

  //            q: 0      1     2         3         4       5       6       7       8       9       10      11      12      13      14      15      16
  const SEQ = ["stand", "stand", "crouch", "crouch", "rise", "rise", "apex", "apex", "apex", "apex", "apex", "rise", "rise", "rise", "land", "land", "stand"];
  const LIFT = [0, 0, 0, 0, 4, 9, 13, 15, 16, 15, 13, 10, 6, 2, 0, 0, 0];
  const SWAY = [0, 0, 0, 0, -1, -2, -2, -1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 3, 4, 3, 2, 1];
  const WAG = [0, 0, -1, -1, 0, 1, 1, 1, 0, -1, -1, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, -1, -1, 0];
  // 枠線の後に重ねる小物（きらめき・土ぼこり）
  function glint(x, y, r, col) {
    r = Math.round(r);
    if (r < 1) return;
    const C = rgb(col), W = rgb("ffffff"), E = rgb("8a5a3c");
    for (let k = -r; k <= r; k++) for (const s of [-1, 1]) { set(x + k, y + s, E); set(x + s, y + k, E); }
    set(x - r - 1, y, E); set(x + r + 1, y, E); set(x, y - r - 1, E); set(x, y + r + 1, E);
    for (let k = -r; k <= r; k++) { const c = Math.abs(k) > r * 0.5 ? C : W; set(x + k, y, c); set(x, y + k, c); }
    for (const i of [-1, 1]) for (const j of [-1, 1]) set(x + i, y + j, r > 3 ? C : E);
  }
  function puff(x, y, r) {
    const lobes = [[0, 0, r], [r * 1.1, 1, r * 0.7], [-r * 1.1, 1, r * 0.65]];
    for (const [dx, dy, k] of lobes) dot(x + dx, y + dy, k + 1, rgb("7c688e"));
    for (const [dx, dy, k] of lobes) dot(x + dx, y + dy, k, rgb("e1d6e2"));
    dot(x - r * 0.3, y - r * 0.3, r * 0.45, rgb("ffffff"));
  }
  function scene(f, T) {
    const q = f % 24, id = SEQ[q] || "stand", lift = LIFT[q] || 0;
    const [a, , c] = POSE[id];
    const blink = (f >= 19 && f < 21) || (f >= 42 && f < 45) ? 1 : 0;
    const hx = SWAY[q] - 1, hy = Math.round(c * 0.7 - a * 0.15) - lift + (q === 20 ? -1 : 0);
    put(tail(WAG[q]), { x: -1, y: c - Math.round(a * 0.2) - lift });
    put(body(id), { x: -1, y: -lift });
    put(head(blink, q >= 5 && q < 13 ? 1 : 0), { x: hx, y: hy });
    flush();
    const w = rgb("8a769c");
    curve([[23 + hx, 77 + hy], [18 + hx, 74 + hy], [14 + hx, 74 + hy]], w);
    curve([[23 + hx, 80 + hy], [18 + hx, 81 + hy], [15 + hx, 84 + hy]], w);
    curve([[36 + hx, 81 + hy], [41 + hx, 85 + hy], [43 + hx, 90 + hy]], w);
    if (q >= 14 && q < 18) {
      const k = q - 14, r = 4.6 - k * 0.6;
      puff(40 - k * 4, 140 - k, r); puff(131 + k * 4, 139 - k, r);
    }
    glint(94, 46, pulse(f, 8, 16) * 7, "ffd23a");
    glint(17, 46, pulse(f, 26, 16) * 5, "ff8cb4");
    glint(116, 40, pulse(f, 36, 12) * 4, "ffd23a");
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
return ani_ferret_playful_hi;
},
function(){
const ani_guinea_pig_tri_hi = (() => {
  // 三色モルモット　12fps・48コマ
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

  const WHITE = M("7c6c92 a696b0 cec1d1 ebe2e8 fbf6f3 ffffff");
  const BROWN = M("481c0e 703210 9c4c16 c46c20 e28c32 f8b054 ffd286");
  const BLACK = M("150b12 261820 3b282e 543c3f 705455 8f7270");
  const PINK = M("7e2a48 aa4862 d26c7c f29294 ffb8b2 ffdad2");
  const LEAF = M("0d3612 1a551a 2c7922 489f2c 70c23c a8e058 dcf88c");
  const tex = (x, y) => (noise(x * 0.75, y * 0.4) - 0.5) * 0.12;

  function body() {
    return part("body", () => {
      blob(spline([[30, 67], [43, 50], [66, 41], [96, 41], [124, 48], [143, 65], [152, 88], [145, 110], [126, 123], [94, 128], [62, 127], [38, 118], [25, 101], [23, 83]]), WHITE, 34, { tex, fz: 2.4, marks: [
        [spline([[14, 20], [52, 32], [52, 56], [50, 70], [46, 84], [36, 93], [12, 100]]), BROWN],
        [spline([[70, 26], [112, 28], [110, 52], [100, 70], [92, 84], [80, 88], [71, 78], [71, 60], [68, 42]]), BROWN],
        [spline([[108, 24], [168, 24], [168, 84], [146, 90], [130, 82], [116, 70], [104, 54]]), BLACK],
        [spline([[118, 90], [132, 94], [150, 86], [168, 90], [168, 140], [112, 140], [108, 112]]), BROWN]] });
      fur(90, 86, 58, 40, 200, 4.6, (x, y) => [x - 46, (y - 70) * 0.8], 13);
      arcT([[100, 112], [103, 92], [118, 82], [136, 88]], -1);
      for (const x of [42, 80]) {
        fill(oval(x, 75, 7.6, 8.2), x === 42 ? BROWN[1] : BROWN[0]);
        eye(x, 75, 6, 6.8, "33141c", "7c3c38");
        curve([[x - 7, 68], [x, 65], [x + 6, 67]], BROWN[6]);
      }
      blob(spline([[46, 82], [61, 80], [77, 83], [84, 95], [76, 106], [61, 109], [46, 106], [39, 95]]), WHITE, 13, { b: 0.09 });
      for (const x of [33, 92]) recolor(oval(x, 89, 7.5, 4.6), x < 60 ? BROWN : WHITE, PINK.slice(1), (px, py) => 0.95 - Math.hypot((px - x) / 8, (py - 89) / 5.2) * 0.65);
    });
  }
  function ears() {
    return part("ears", () => {
      blob(spline([[46, 52], [32, 46], [20, 52], [16, 64], [24, 71], [34, 68], [44, 62]]), BROWN, 6, { b: -0.02 });
      blob(spline([[41, 54], [30, 51], [23, 56], [21, 63], [28, 66], [36, 62]]), PINK, 5, { b: -0.08 });
      blob(spline([[80, 45], [92, 36], [104, 38], [109, 48], [104, 60], [94, 58], [85, 53]]), BLACK, 6, { b: 0.05 });
      blob(spline([[86, 46], [94, 41], [102, 43], [104, 50], [100, 55], [93, 52]]), PINK, 5, { b: -0.1 });
    });
  }
  function nose(open) {
    return part("nose" + open, () => {
      blob(spline([[54, 86], [58, 83.5], [62, 85], [66, 83.5], [70, 86], [66, 91], [62, 92.5], [58, 91]]), PINK, 4, { b: 0.04 });
      set(57, 86, rgb("ffffff"));
      const K = rgb("5c3446");
      line([[62, 92], [62, 96]], K);
      curve([[55, 98], [58, 99], [62, 96]], K, 1.6);
      curve([[62, 96], [66, 99], [70, 97]], K, 1.6);
      if (open) { fill(oval(62, 101, 4, 2.8), K); fill(oval(62, 102.2, 2.6, 1.4), PINK[3]); }
      for (const [x, y] of [[50, 93], [47, 96], [52, 96], [74, 93], [77, 96], [72, 96]]) set(x, y, WHITE[1]);
    }, false);
  }
  function leaf() {
    return part("leaf", () => {
      blob(spline([[67, 100], [58, 96], [44, 97], [31, 104], [19, 122], [29, 122], [33, 126], [39, 122], [50, 123], [60, 116], [66, 108]]), LEAF, 9, { b: 0.02, tex: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.14 });
      curve([[65, 102], [50, 106], [36, 112], [22, 121]], LEAF[5], 1.6);
      for (const [a, b] of [[[54, 105], [48, 99]], [[45, 108], [36, 104]], [[36, 112], [28, 111]], [[52, 106], [52, 116]], [[42, 109], [41, 119]], [[33, 114], [33, 121]]]) curve([a, [(a[0] + b[0]) / 2 - 1, (a[1] + b[1]) / 2], b], LEAF[5]);
      curve([[65, 104], [50, 108], [37, 114], [24, 122]], LEAF[1]);
    });
  }
  function foot(key, x, y, b) {
    return part(key, () => {
      ball(x, y, 10, 6, PINK, { b });
      for (const k of [-7, -2, 3]) { ball(x + k, y + 3.6, 2.7, 2.5, PINK, { b: b + 0.06 }); set(x + k, y + 6, PINK[0]); }
    });
  }
  function scene(f, T) {
    const chew = (f % 6) < 3 ? 1 : 0, by = Math.round(sin(T * 2) * 1.2);
    put(foot("a", 46, 128, -0.05));
    put(foot("b", 116, 128, -0.1));
    put(foot("c", 140, 119, -0.18));
    put(body(), { sy: 1 + sin(T * 2) * 0.012, px: 88, py: 128 });
    put(ears(), { y: by, x: f % 24 > 19 && f % 2 ? 1 : 0 });
    put(leaf(), { r: sin(f * PI / 6) * 0.07, px: 62, py: 101, x: chew, y: by });
    put(nose(chew), { y: by + (f % 8 === 3 || f % 8 === 4 ? -1 : 0) });
    put(foot("d", 71, 127, 0.06), { y: chew - 1 });
    flush();
    const w = rgb("8f80a2");
    for (const s of [-1, 1]) {
      const x = 62 + s * 20;
      curve([[x, 93 + by], [x + s * 12, 90 + by], [x + s * 24, 91 + by + chew]], w);
      curve([[x, 97 + by], [x + s * 11, 98 + by], [x + s * 22, 102 + by - chew]], w);
    }
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 6) % 24;
      if (p < 14) {
        const x = 46 - k * 4 + p * (k % 2 ? 0.7 : -0.9), y = 116 + p * p * 0.14;
        set(x, y, LEAF[4]); set(x + 1, y, LEAF[5]); set(x, y + 1, LEAF[2]); set(x + 1, y + 1, LEAF[3]);
      }
    }
    spark(137, 39, pulse(f, 8, 16) * 6);
    spark(17, 90, pulse(f, 30, 14) * 5);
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
return ani_guinea_pig_tri_hi;
},
function(){
const ani_parakeet_yellow_hi = (() => {
  // 黄色いインコ　12fps・48コマ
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

  const YEL = M("7a4a04 a87004 d49c02 f4c60e ffe034 fff276 fffbc0");
  const DEEP = M("40420a 66620a 8e8406 bca80a e0cc18 f6ea4c");
  const CHEEK = M("8c84b4 b8b2d8 dcd8ee f4f2fc ffffff");
  const VIOLET = M("22186a 3a2aa0 5446cc 7a70ea ada8ff");
  const BLUE = M("17367c 2458b0 3a88dc 68b8f6 aee4ff");
  const BEAK = M("76380a b0621a e0922a fcc04c ffe08c");
  const PINK = M("7a2e44 ac5064 d67886 f6a0a4 ffc8c0");
  const WOOD = M("321808 522a10 744018 985c26 bc8040 dca868");
  const LEAF = M("0f3a14 1d5c1e 318228 54a832 86cc44 c0ea6a");

  function perch() {
    return part("perch", () => {
      tube([[23, 137, 7], [52, 134, 7.6], [90, 135, 7], [118, 132, 6.6], [140, 134, 5.4]], WOOD, { tex: (x, y) => (noise(x * 0.14, y * 1.1) - 0.5) * 0.34 });
      tube([[119, 132, 3.6], [129, 124, 2.8], [134, 118, 2]], WOOD);
      for (const x of [28, 46, 108, 134]) { arcT([[x, 133], [x + 5, 136], [x + 11, 135]], -1); arcT([[x + 2, 131], [x + 8, 132]], 1); }
      fill(oval(24, 137, 3.4, 5.6), WOOD[4]); fill(oval(24, 137, 1.6, 3), WOOD[2]);
      for (const [x, y, a] of [[136, 115, -0.7], [140, 125, 0.25], [32, 144, 2.5]]) {
        const q = [[-10, 0], [-4, -5], [5, -4], [11, 0], [4, 4.5], [-4, 4]].map(p => [x + p[0] * cos(a) - p[1] * sin(a), y + p[0] * sin(a) + p[1] * cos(a)]);
        blob(spline(q), LEAF, 5);
        line([q[0], q[3]], LEAF[4]);
      }
    });
  }
  function tail() {
    return part("tail", () => {
      blob(spline([[84, 112], [98, 116], [110, 134], [115, 146], [109, 147], [97, 138], [87, 126]]), DEEP, 6, { b: -0.05 });
      blob(spline([[80, 116], [91, 120], [99, 136], [102, 147], [96, 147], [86, 137], [80, 128]]), YEL, 5, { b: -0.12 });
      curve([[89, 119], [100, 132], [111, 145]], DEEP[1]);
      curve([[86, 124], [92, 135], [98, 145]], YEL[1]);
    });
  }
  function body() {
    return part("body", () => {
      blob(spline([[62, 64], [80, 68], [99, 64], [110, 84], [111, 106], [102, 122], [86, 131], [70, 127], [56, 112], [52, 90]]), YEL, 28, { tex: (x, y) => (noise(x * 0.5, y * 0.3) - 0.5) * 0.1 });
      for (let row = 0; row < 6; row++) for (let i = 0; i < 6; i++) {
        const x = 62 + i * 8 + (row % 2) * 4, y = 82 + row * 8;
        arcT([[x - 3.5, y], [x, y + 3], [x + 3.5, y]], -1);
        set(x, y + 1, YEL[5]);
      }
    });
  }
  function wing(side) {
    return part("wing" + side, () => {
      const X = x => side < 0 ? x : 162 - x, q = p => p.map(a => [X(a[0]), a[1]]);
      blob(spline(q([[62, 72], [50, 80], [43, 98], [45, 114], [53, 126], [63, 136], [63, 124], [70, 112], [70, 90]])), YEL, 9, { b: side < 0 ? 0.02 : -0.09 });
      for (let row = 0; row < 4; row++) for (let i = 0; i < 3 - (row > 2); i++) {
        const x = 49 + i * 7.4 + (row % 2) * 3.4 + row * 0.8, y = 84 + row * 8.6;
        curve(q([[x - 3.6, y - 1], [x - 1, y + 4], [x + 3, y + 3.5], [x + 4, y - 1]]), DEEP[2], 1.6);
        curve(q([[x - 2.6, y - 2], [x - 0.5, y + 2], [x + 2.6, y + 1.5]]), YEL[5]);
      }
      for (const [a, b, c] of [[[47, 108], [52, 120], [61, 133]], [[54, 110], [57, 119], [63, 128]], [[61, 110], [62, 116], [66, 119]]]) { curve(q([a, b, c]), DEEP[1], 1.6); curve(q([[a[0] + 2.4, a[1]], [b[0] + 2.4, b[1]], [c[0], c[1] - 3]]), YEL[5]); }
    });
  }
  function head(blink) {
    return part("head" + blink, () => {
      ball(81, 47, 32, 31, YEL, { tex: (x, y) => (noise(x * 0.6, y * 0.4) - 0.5) * 0.08, fz: 0.8, marks: [[oval(61, 63, 10, 7.6, -0.5), CHEEK], [oval(101, 63, 10, 7.6, 0.5), CHEEK]] });
      fur(81, 40, 28, 22, 60, 3, (x, y) => [x - 81, y - 30], 12);
      for (let k = 0; k < 4; k++) arcT([[68 + k * 7, 23 + k % 2 * 2], [71 + k * 7, 26 + k % 2 * 2], [75 + k * 7, 24]], -1);
      for (const s of [-1, 1]) {
        const x = 81 + s * 19;
        fill(oval(x + s * 1.5, 68, 5, 2.4, -s * 0.45), VIOLET[3]);
        curve([[x - s * 2, 70.5], [x + s * 2, 69], [x + s * 6, 65.5]], VIOLET[2], 1.4);
      }
      for (const x of [64, 98]) {
        fill(oval(x, 46, 7.6, 7.8), CHEEK[3]);
        eye(x, 46, 5.8, 6.2, "1c0f20", "4a3040", blink ? 0 : 1);
      }
      blob(spline([[73, 50], [81, 46.5], [89, 50], [87, 56], [81, 54], [75, 56]]), BLUE, 4, { b: 0.04 });
      set(77, 52, BLUE[0]); set(78, 52, BLUE[0]); set(84, 52, BLUE[0]); set(85, 52, BLUE[0]);
      blob(spline([[74, 55], [81, 53], [88, 55], [87, 64], [83, 70], [80, 72], [79, 67], [76, 63]]), BEAK, 7, { b: 0.03 });
      curve([[77, 63], [81, 65.5], [86, 62]], BEAK[0]);
      curve([[77, 57], [79, 55.5], [83, 55]], BEAK[4], 2);
      for (const [x, y] of [[69, 73], [93, 73], [74, 76]]) fill(oval(x, y, 2, 2.2), VIOLET[1]);
    });
  }
  function toes(x) {
    for (const k of [-6, 0, 6]) {
      tube([[x + k * 0.4, 124, 3], [x + k, 130, 2.8], [x + k, 138, 2.4]], PINK);
      set(x + k, 141, rgb("3a1a24")); set(x + k, 140, rgb("5a2a34"));
      set(x + k - 1, 131, PINK[1]); set(x + k, 131, PINK[1]); set(x + k - 1, 135, PINK[1]); set(x + k, 135, PINK[1]);
    }
  }
  function scene(f, T) {
    const flap = f >= 6 && f < 22 ? Math.abs(sin((f - 6) * PI / 4)) * 0.62 : f >= 32 && f < 40 ? Math.abs(sin((f - 32) * PI / 4)) * 0.45 : 0;
    const hop = f >= 6 && f < 22 ? -Math.round(Math.abs(sin((f - 6) * PI / 4)) * 1.5) : 0;
    const tilt = f < 24 ? 0 : f < 28 ? (f - 23) / 4 : f < 42 ? 1 : f < 46 ? (45 - f) / 4 : 0;
    put(tail(), { r: -flap * 0.12, px: 88, py: 118 });
    put(perch());
    put(body(), { y: hop });
    put(wing(-1), { r: flap, px: 62, py: 76, y: hop });
    put(wing(1), { r: -flap, px: 100, py: 76, y: hop });
    put(part("toes", () => { toes(68); toes(94); }));
    put(head(f >= 2 && f < 5 ? 1 : 0), { r: tilt * 0.21, px: 81, py: 70, x: tilt * 2, y: hop });
    flush();
    const w = rgb("9a8ab4");
    if (flap > 0.3) for (const s of [-1, 1]) { curve([[81 + s * 56, 82], [81 + s * 61, 92], [81 + s * 60, 102]], w, 2); curve([[81 + s * 63, 90], [81 + s * 66, 97], [81 + s * 65, 104]], w); }
    if (tilt === 1) {
      const x = 130, y = 30 + Math.round(sin(f * PI / 6) * 2), K = rgb("3a2150"), C = rgb("ffd23c");
      for (const [c, d] of [[K, 4], [C, 2.2]]) { line([[x, y + 8], [x, y - 8]], c, d); line([[x, y - 8], [x + 6, y - 4]], c, d); dot(x - 3, y + 8, d === 4 ? 4.6 : 3.4, c); }
    }
    spark(28, 36, pulse(f, 8, 16) * 7);
    spark(137, 66, pulse(f, 14, 14) * 5);
    spark(36, 114, pulse(f, 30, 14) * 4);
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
return ani_parakeet_yellow_hi;
},
function(){
const ani_java_sparrow_white_hi = (() => {
  // 白文鳥　12fps・48コマ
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

  const COAT = M("80709a a99ab6 d0c4d6 ede6ee fcf9f8 ffffff");
  const RED = M("560a1c 8a1028 c01e32 e83c42 ff6a62 ffa290 ffd0c0");
  const PINK = M("76284a a84a66 d27286 f49ca6 ffc4c2");
  const tex = (x, y) => (noise(x * 0.55, y * 0.3) - 0.5) * 0.09;

  function legs() {
    return part("legs", () => {
      for (const [x, b] of [[74, 0.02], [103, -0.08]]) {
        tube([[x + 3, 114, 4.4], [x, 133, 3.6]], PINK, { b });
        for (const y of [120, 125, 130]) stroke([[x - 3, y], [x + 5, y + 1]], -1);
        for (const [tx, ty] of [[-14, 141], [-4, 145], [11, 141]]) {
          tube([[x, 133, 3.6], [x + tx * 0.6, 138, 3], [x + tx, ty - 1, 2.4]], PINK, { b });
          curve([[x + tx, ty], [x + tx + (tx < 0 ? -3 : 3), ty + 1], [x + tx + (tx < 0 ? -4 : 4), ty + 4]], rgb("5a2a44"), 2);
        }
      }
    });
  }
  function bird(blink) {
    return part("bird" + blink, () => {
      blob(spline([[112, 92], [131, 102], [148, 120], [149, 127], [141, 127], [138, 131], [126, 119], [108, 110]]), COAT, 7, { b: -0.08 });
      curve([[116, 99], [133, 111], [147, 124]], COAT[1]);
      curve([[113, 105], [126, 115], [138, 128]], COAT[1]);
      blob(spline([[38, 60], [46, 43], [62, 31], [83, 28], [102, 34], [118, 50], [132, 74], [133, 97], [121, 113], [102, 123], [78, 125], [56, 118], [42, 103], [35, 82]]), COAT, 44, { tex });
      fur(78, 88, 38, 30, 110, 4.4, (x, y) => [x - 40, y - 52], 6);
      blob(spline([[74, 72], [94, 68], [113, 78], [128, 94], [144, 112], [124, 108], [118, 113], [110, 106], [100, 108], [84, 100], [72, 86]]), COAT, 8, { b: -0.02 });
      for (const p of [[[82, 82], [97, 86], [110, 92], [124, 103]], [[82, 91], [96, 97], [106, 100], [116, 109]], [[84, 75], [101, 77], [115, 87]]]) { curve(p, COAT[1], 1.4); curve(p.map(a => [a[0], a[1] - 2]), COAT[5]); }
      for (let i = 0; i < 5; i++) arcT([[76 + i * 7, 74 + i * 2.4], [79 + i * 7, 80 + i * 2.6], [86 + i * 7, 81 + i * 3]], -1);
      blob(spline([[46, 50], [54, 52], [57, 60], [54, 70], [50, 82], [40, 80], [30, 77], [18, 73], [19, 68], [28, 59], [37, 52]]), RED, 13, { b: 0.01 });
      curve([[19, 71], [29, 70.5], [41, 69], [52, 67]], RED[0], 1.6);
      curve([[23, 73.5], [33, 74.5], [43, 74], [50, 72]], RED[5]);
      curve([[23, 66], [30, 59], [37, 55], [44, 53.5]], RED[5], 2.4);
      fill(oval(33, 58, 4, 2, -0.6), RED[6]);
      fill(oval(38, 61, 1.8, 1.1, -0.4), RED[0]);
      fill(oval(18.8, 70.6, 2.2, 2), RED[6]);
      ball(68, 54, 11.6, 11.6, RED, { b: -0.02 });
      eye(68, 54, 7.8, 8.2, "24101c", "5a2634", blink ? 0 : 1);
      if (blink) curve([[60, 50], [68, 47], [76, 50]], RED[2], 1.4);
      recolor(oval(66, 75, 12, 7), COAT, PINK.slice(1), (x, y) => 0.9 - Math.hypot((x - 66) / 13, (y - 75) / 8) * 0.7);
      for (const x of [62, 67, 72]) line([[x + 1, 73], [x - 1, 77]], PINK[3]);
    });
  }
  function scene(f, T) {
    const p = f < 32 ? Math.pow(sin(f / 32 * PI), 2) : 0, shake = f < 32 ? (f % 4 === 1 ? 1 : f % 4 === 3 ? -1 : 0) : 0;
    const hop = f >= 34 && f < 44 ? -Math.round(Math.abs(sin((f - 34) * PI / 5)) * 4) : 0;
    put(legs(), { y: hop });
    put(bird(f >= 14 && f < 26 ? 1 : 0), { sx: 1 + p * 0.055, sy: 1 + p * 0.06, px: 86, py: 124, x: shake, y: hop });
    flush();
    const w = rgb("9a8ab4");
    if (p > 0.5) {
      const k = shake;
      curve([[136 + p * 7 + k, 62], [141 + p * 7 + k, 71], [142 + p * 7 + k, 82]], w, 2);
      curve([[92, 17 - k], [101, 18 - k], [108, 22 - k]], w, 2);
      curve([[26 - k, 92], [24 - k, 101], [27 - k, 109]], w, 2);
    }
    spark(132, 40, pulse(f, 6, 16) * 7, "ffb0c8");
    spark(34, 30, pulse(f, 24, 16) * 6);
    spark(146, 92, pulse(f, 36, 12) * 4);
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
return ani_java_sparrow_white_hi;
},
function(){
const ani_goldfish_ryukin_hi = (() => {
  // 赤い金魚　12fps・48コマ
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

  const RED = M("50040f 7e0819 b01120 db282a f75032 ff884a ffbe78");
  const VEIL = M("96648a bc8eaa e2bccc f8dee2 fff3f0 ffffff");
  const GOLD = M("8a3408 b85a0c e08416 f8ac28 ffd24a fff098");
  const WATER = M("1c5a9c 2c86c8 56b4e8 9adcfa d8f6ff");

  function fin(key, pts, rays, rx, ry, start, b) {
    return part(key, () => {
      const q = spline(pts);
      blob(q, RED, 6, { b, tex: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 });
      recolor(q, RED, VEIL, (x, y) => (Math.hypot(x - rx, y - ry) - start + (noise(x * 0.35, y * 0.35) - 0.5) * 12) / 15);
      for (const [mx, my, ex, ey] of rays) {
        curve([[rx, ry], [mx, my], [ex, ey]].map(p => [p[0], p[1]]), RED[4], 0.5);
        arcT([[rx + 2, ry + 3], [mx + 1, my + 3], [ex + 1, ey + 2]], -1);
      }
    });
  }
  function body() {
    return part("body", () => {
      const sh = spline([[24, 80], [29, 69], [42, 60], [52, 46], [68, 34], [87, 35], [101, 49], [111, 69], [112, 86], [103, 101], [86, 113], [66, 117], [47, 110], [31, 94]]);
      blob(sh, RED, 36, { b: 0.01, fz: 2.4, marks: [[spline([[28, 98], [46, 101], [66, 106], [88, 101], [106, 92], [100, 126], [40, 126]]), GOLD]] });
      for (let row = 0; row < 10; row++) for (let i = 0; i < 7; i++) {
        const x = 62 + i * 8.4 + (row % 2) * 4.2, y = 40 + row * 7.6;
        if (x > 108 - Math.abs(y - 78) * 0.25 || y > 110 - (x - 70) * 0.3) continue;
        arcT([[x - 1, y - 4], [x + 3.4, y], [x - 1, y + 4]], -1);
        tone(x + 1, y - 1, 1); tone(x + 1, y, 1);
      }
      arcT([[56, 52], [64, 70], [63, 90], [53, 107]], -2);
      arcT([[58, 53], [66, 70], [65, 90], [55, 107]], 1);
      ball(43, 72, 12.6, 13, GOLD, { b: 0.06 });
      fill(oval(42.4, 72, 9.6, 10.2), VEIL[4]);
      eye(42, 72, 8, 8.8, "26101e", "6a2438");
      recolor(oval(46, 93, 9, 5.5), RED, VEIL, (x, y) => 0.55 - Math.hypot((x - 46) / 9.5, (y - 93) / 6) * 0.45);
    });
  }
  function lips(open) {
    return part("lips" + open, () => {
      ball(25, 85, 4.6, open ? 6 : 4.4, RED, { b: 0.14 });
      fill(oval(23, 85, 2, open ? 3 : 1), RED[0]);
    }, 0.35);
  }
  function scene(f, T) {
    const by = Math.round(sin(T * 2) * 2.4), flow = (amp, ph) => ({
      y: by,
      wy: X => sin(X * 0.085 - T * 3 + ph) * Math.max(0, (X - 100) / 48) * amp,
      wx: Y => sin((Y - by) * 0.09 - T * 3 + ph) * Math.max(0, Math.abs(Y - by - 80) - 8) / 50 * 4
    });
    put(fin("top", [[96, 64], [112, 44], [130, 28], [147, 22], [143, 38], [148, 52], [132, 60], [128, 70], [106, 82]], [[118, 48, 144, 26], [122, 56, 143, 48], [118, 66, 132, 58]], 100, 76, 26, -0.02), flow(8, 0));
    put(fin("low", [[98, 84], [118, 94], [134, 108], [145, 134], [131, 128], [126, 142], [112, 132], [108, 116], [94, 100]], [[118, 100, 141, 130], [112, 108, 126, 138], [106, 110, 112, 128]], 100, 84, 27, -0.04), flow(8, 2.2));
    put(fin("mid", [[102, 72], [122, 68], [142, 68], [150, 82], [138, 86], [149, 100], [130, 100], [116, 94], [104, 90]], [[124, 76, 146, 74], [124, 84, 136, 86], [120, 88, 143, 98]], 100, 80, 27, 0.05), flow(7, 1.1));
    put(fin("dorsal", [[54, 48], [60, 30], [74, 17], [92, 15], [108, 24], [101, 30], [106, 40], [99, 46], [101, 58], [78, 44]], [[66, 30, 80, 19], [78, 32, 98, 21], [88, 40, 103, 36]], 76, 48, 17, -0.02), { y: by, wx: Y => sin(T * 3 + Y * 0.1) * Math.max(0, 50 + by - Y) / 12 });
    put(fin("vent", [[76, 110], [90, 112], [100, 124], [100, 140], [91, 134], [82, 138], [80, 126]], [[86, 120, 97, 136], [82, 122, 84, 134]], 82, 110, 15, -0.12), { r: sin(T * 3) * 0.12, px: 82, py: 112, y: by });
    put(body(), { y: by });
    put(lips(f % 16 < 7 ? 1 : 0), { y: by });
    put(fin("pect", [[62, 94], [76, 93], [89, 104], [93, 118], [83, 115], [78, 121], [68, 112]], [[74, 102, 89, 114], [72, 106, 80, 117], [76, 98, 87, 105]], 64, 96, 13, 0.1), { r: sin(f * PI / 6) * 0.22, px: 64, py: 96, y: by });
    flush();
    for (const [x, start, r] of [[16, 0, 4.6], [24, 16, 3.2], [14, 30, 2.4], [30, 38, 1.8]]) {
      const ph = (f + start) % 48, bx = Math.round(x + sin(ph * 0.3 + start) * 2), y = Math.round(80 - ph * 1.35);
      if (y < 12 + r) continue;
      put(part("bub" + r, () => {
        fill(oval(20, 20, r, r), WATER[3]);
        fill(oval(20.4, 20.4, Math.max(0.8, r - 1.4), Math.max(0.8, r - 1.4)), WATER[4]);
        dot(20 - r * 0.35, 20 - r * 0.35, Math.max(0.6, r * 0.28), rgb("ffffff"));
        curve([[20 - r * 0.2, 20 + r * 0.6], [20 + r * 0.5, 20 + r * 0.4], [20 + r * 0.65, 20 - r * 0.2]], WATER[2]);
      }, 0.55), { x: bx - 20, y: y - 20 });
    }
    spark(66, 46 + by, pulse(f, 6, 16) * 6);
    spark(140, 118, pulse(f, 24, 16) * 5, "ffb0a0");
    spark(36, 124, pulse(f, 34, 14) * 5, "aee8ff");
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
return ani_goldfish_ryukin_hi;
},
function(){
const ani_killer_whale_jump_hi = (() => {
  // 跳ねるシャチ　12fps・48コマ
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

  const BLACK = M("04030b 09081a 111128 1b1d3a 2c3054 4e5684 9aa6d2");
  const WHITE = M("6872a6 95a3cc c1cfea e3ebf8 f7faff ffffff");
  const GRAY = M("31365a 4b5278 6a729a 8e96b8 b4bcd8");
  const WATER = M("092670 0f4098 185ec0 2882dc 45aaf0 80d2fb d2f3ff");

  function fluke() {
    return part("fluke", () => {
      blob(spline([[114, 108], [125, 111], [137, 103], [149, 103], [142, 114], [132, 122], [124, 122], [120, 130], [110, 138], [98, 136], [105, 128], [110, 118]]), BLACK, 7, { b: 0.03 });
      arcT([[121, 116], [131, 112], [144, 106]], 2);
      arcT([[117, 122], [110, 130], [103, 135]], 1);
    });
  }
  function whale() {
    return part("whale", () => {
      blob(spline([[68, 37], [76, 21], [87, 12], [101, 11], [95, 20], [95, 31], [101, 41]]), BLACK, 7, { b: 0.04 });
      arcT([[72, 33], [80, 19], [91, 13], [98, 12]], 2);
      tube([[27, 79, 7.5], [39, 68, 17], [59, 56, 25], [83, 56, 27], [104, 70, 22], [116, 92, 14], [119, 114, 7.5]], BLACK, { fz: 0.6, b: -0.07, marks: [
        [spline([[12, 82], [27, 81], [42, 78], [56, 72], [70, 76], [86, 86], [99, 98], [106, 110], [110, 122], [96, 116], [78, 104], [60, 100], [40, 98], [20, 92]]), WHITE],
        [oval(52, 60, 11.5, 6.2, -0.45), WHITE],
        [spline([[96, 92], [108, 92], [118, 100], [116, 112], [106, 102]]), WHITE],
        [spline([[99, 38], [106, 44], [116, 60], [121, 76], [111, 68], [103, 56], [90, 44], [97, 44]]), GRAY]] });
      arcT([[34, 60], [46, 44], [62, 34], [80, 32]], 2);
      arcT([[100, 52], [113, 68], [122, 86], [126, 104]], 1);
      arcT([[64, 40], [78, 37], [90, 40]], 1);
      curve([[41, 51], [48, 45.5], [56, 41.5]], BLACK[6], 2);
      fill(oval(40, 70, 5.6, 5.8), BLACK[5]);
      eye(40, 70, 4.4, 4.6, "0c0a1a", "2c3060");
      curve([[20.5, 80], [27, 82.5], [36, 82], [45, 78], [49, 74]], BLACK[1], 2);
      curve([[29, 86], [36, 86.5], [44, 84]], WHITE[1]);
      recolor(oval(34, 78, 6, 3.4), BLACK, ["7a3a6a", "8e4474", "a4507e", "bc6088", "d47694", "ea8ea2", "f8a8b4"].map(rgb), (x, y) => 0.75 - Math.hypot((x - 34) / 6.5, (y - 78) / 4) * 0.5);
    });
  }
  function flipper() {
    return part("flipper", () => {
      blob(spline([[60, 80], [73, 81], [75, 94], [69, 108], [60, 117], [51, 118], [49, 109], [53, 92]]), BLACK, 8, { b: 0.07 });
      arcT([[62, 86], [56, 98], [53, 112]], 2);
    });
  }
  function scene(f, T) {
    const dy = Math.round(sin(T) * 4) + 2, r = sin(T + 1.3) * 0.075, o = { y: dy, r, px: 82, py: 84 };
    put(fluke(), { y: Math.round(dy * 0.5), r: sin(T * 2) * 0.12, px: 116, py: 112 });
    put(whale(), o);
    const ca = cos(r), sa = sin(r), px = 82 + (66 - 82) * ca - (84 - 84) * sa - 66, py = 84 + (66 - 82) * sa - 84;
    put(flipper(), { y: dy + py, x: px, r: r + sin(T * 2 + 1) * 0.2, px: 66, py: 84 });
    const top = x => 132 + sin(x * 0.11 + T * 2) * 3.4 + sin(x * 0.23 - T * 4) * 1.6 - Math.max(0, 1 - Math.abs(x - 115) / 18) * 9 + Math.max(0, Math.abs(x - 82) - 52) * 0.3;
    put(part("sea" + f % 24, () => {
    const sea = [];
    for (let x = 16; x <= 148; x += 4) sea.push([x, top(x)]);
    sea.push([150, 141], [138, 147], [108, 149], [82, 150], [54, 149], [26, 146], [14, 141]);
    blob(sea, WATER, 11, { b: 0.04, tex: (x, y) => (140 - y) * 0.012 + (noise(x * 0.09, y * 0.3) - 0.5) * 0.16 });
    for (let k = 0; k < 6; k++) {
      const x = 26 + k * 22 + sin(T + k) * 4, y = 141 + (k % 2) * 4;
      curve([[x - 7, y], [x - 2, y - 2.4], [x + 4, y - 0.5], [x + 8, y - 2]], WATER[k % 2 ? 4 : 5], 1.4);
    }
    for (let x = 16; x <= 148; x += 2) { const y = top(x); set(x, y + 1, WATER[6]); set(x + 1, y + 1, WATER[6]); set(x, y + 2, WATER[5]); }
    for (const [x, s] of [[100, 5.5], [110, 6.5], [124, 6], [133, 4.8], [117, 4.2], [58, 3.6], [68, 3]]) {
      const rr = s + sin(T * 4 + x) * 1.2;
      ball(x, top(x) + 1.5, rr, rr * 0.85, WHITE, { b: 0.08 });
    }
    }, false));
    flush();
    const bead = k => part("bead" + k, () => { ball(20, 20, k, k * 1.15, WATER, { b: 0.45 }); set(19, 19, rgb("ffffff")); });
    for (let k = 0; k < 18; k++) {
      const t = ((f + k * 29) % 24) / 24, left = k % 3 === 0, vx = left ? (hash(k, 3) - 0.6) * 56 : (hash(k, 3) - 0.35) * 52, vy = 54 + hash(k, 5) * 44;
      const x = (left ? 56 : 122) + vx * t, y = 128 - vy * t + 62 * t * t;
      if (t > 0.08 && t < 0.92 && x > 10 && x < 152) put(bead(k % 4 === 0 ? 3.6 : k % 2 ? 2.6 : 1.8), { x: x - 20, y: y - 20 });
    }
    spark(24, 40, pulse(f, 6, 16) * 7, "aee8ff");
    spark(138, 40, pulse(f, 22, 16) * 7);
    spark(20, 112, pulse(f, 36, 12) * 5, "aee8ff");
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
return ani_killer_whale_jump_hi;
},
function(){
const ani_emperor_penguin_hi = (() => {
  // 皇帝ペンギン　12fps・48コマ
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

  const BLACK = M("05040e 0b0a1b 14132a 212340 363c60 596290 98a2ca");
  const WHITE = M("787ca8 a5abca ced2e7 ebecf6 fbfbfd ffffff");
  const YEL = M("8a4606 c06e04 ea9c0a ffc422 ffe054 fff29e");
  const BEAK = M("6e1e0a a8380c da5c16 f8862c ffb256 ffd894");
  const FOOT = M("110b18 221a2c 383048 54486a 766a8a 9c92ac");

  function body() {
    return part("body", () => {
      const belly = spline([[82, 55], [95, 58], [104, 70], [111, 92], [113, 112], [107, 130], [95, 141], [82, 144], [69, 141], [57, 130], [51, 112], [53, 92], [60, 70], [69, 58]]);
      blob(spline([[82, 14], [99, 18], [108, 31], [108, 47], [112, 61], [120, 86], [123, 108], [118, 126], [106, 141], [82, 146], [58, 141], [46, 126], [41, 108], [44, 86], [52, 61], [56, 47], [56, 31], [65, 18]]), BLACK, 34, { fz: 1.1, b: -0.06, marks: [[belly, WHITE],
        ...[-1, 1].map(s => [spline([[97, 30], [105, 33], [108, 43], [105, 55], [98, 65], [88, 69], [90, 61], [97, 52], [98, 42], [94, 35]].map(p => [82 + s * (p[0] - 82), p[1]])), YEL])] });
      fur(82, 108, 28, 34, 90, 4, (x, y) => [(x - 82) * 0.3, 14], 4);
      recolor(spline([[64, 56], [100, 56], [107, 76], [98, 90], [66, 90], [57, 76]]), WHITE, YEL, (x, y) => 1.12 - (y - 57) / 30 - Math.abs(x - 82) / 130);
      for (const s of [-1, 1]) recolor(oval(82 + s * 19, 40, 11, 14), YEL, BEAK.slice(0), (x, y) => 0.85 - Math.hypot(x - 82 - s * 20, y - 38) / 15);
      arcT([[64, 30], [68, 22], [77, 17.5], [86, 17]], 2);
      arcT([[50, 80], [46, 98], [47, 116], [53, 128]], 1);
      for (const x of [69, 95]) {
        fill(oval(x, 36, 6, 6.2), BLACK[5]);
        eye(x, 36, 4.6, 5, "1a0c18", "4a2830");
      }
      blob(spline([[73.5, 41], [78, 38.5], [82, 38], [86, 38.5], [90.5, 41], [88, 48], [85, 55], [82, 62], [79, 55], [76, 48]]), BLACK, 6, { b: 0.04 });
      blob(spline([[76, 45], [80, 47.5], [82, 48], [84, 47.5], [88, 45], [85, 53], [82, 59], [79, 53]]), BEAK, 4, { b: 0.04 });
      line([[82, 39], [82, 46]], BLACK[6]);
      curve([[77, 41.5], [80, 40], [81, 40]], BLACK[6]);
      for (const x of [62, 102]) recolor(oval(x, 45, 5.5, 3.4), BLACK, ["4a1c48", "5c2450", "742e5a", "903c66", "ae4e74", "cc6484", "e48298"].map(rgb), (px, py) => 0.85 - Math.hypot((px - x) / 6, (py - 45) / 4) * 0.6);
    });
  }
  function flipper(s) {
    return part("flip" + s, () => {
      const X = x => 82 + s * (x - 82);
      blob(spline([[X(103), 62], [X(113), 68], [X(125), 86], [X(132), 108], [X(129), 118], [X(121), 112], [X(113), 94], [X(106), 80]]), BLACK, 7, { b: s < 0 ? 0.09 : -0.02 });
      arcT([[X(110), 68], [X(122), 86], [X(129), 108]], 2);
      arcT([[X(108), 76], [X(116), 94], [X(124), 110]], -1);
    });
  }
  function foot(s) {
    return part("foot" + s, () => {
      const x = 82 + s * 17;
      for (const [dx, dy] of [[-11, 4], [0, 7], [11, 4]]) {
        tube([[x, 141, 6], [x + dx * 0.8, 145 + dy * 0.45, 4.2], [x + dx, 146 + dy * 0.55, 2.6]], FOOT, { b: 0.08 });
        set(x + dx * 1.2, 148 + dy * 0.55, rgb("eee8f4")); set(x + dx * 1.2, 149 + dy * 0.55, rgb("a89cbc"));
      }
    });
  }
  function scene(f, T) {
    const w = sin(f * PI / 12), r = w * 0.065, x = Math.round(w * 2), o = { r, px: 82, py: 144, x };
    const flap = sin(f * PI / 6) * 0.24 + 0.12;
    put(foot(-1), { y: -Math.max(0, w) * 5 });
    put(foot(1), { y: -Math.max(0, -w) * 5 });
    const R = (px, py) => [82 + (px - 82) * cos(r) - (py - 144) * sin(r) + x, 144 + (px - 82) * sin(r) + (py - 144) * cos(r)];
    put(body(), o);
    for (const s of [-1, 1]) {
      const base = R(82 + s * 23, 66), piv = [82 + s * 23, 66];
      put(flipper(s), { r: r - s * flap, px: piv[0], py: piv[1], x: base[0] - piv[0], y: base[1] - piv[1] });
    }
    flush();
    const c = rgb("938ab0");
    if (flap > 0.25) for (const s of [-1, 1]) curve([[82 + s * 61, 92], [82 + s * 64, 102], [82 + s * 61, 112]], c, 2);
    for (let k = 0; k < 7; k++) {
      const ph = (f + k * 7) % 48, sx = 14 + (k * 23) % 30 + (k % 2 ? 108 : 0) + Math.round(sin(ph * 0.25 + k) * 3), sy = 12 + ph * 2.6 + (k % 3) * 4;
      if (sy < 146 && (sx < 36 || sx > 128)) { const W = rgb("ffffff"), B = rgb("7fa8d8"); set(sx, sy, W); set(sx - 1, sy, B); set(sx + 1, sy, B); set(sx, sy - 1, B); set(sx, sy + 1, B); if (k % 3 === 0) { set(sx - 2, sy, B); set(sx + 2, sy, B); set(sx, sy - 2, B); set(sx, sy + 2, B); } }
    }
    spark(30, 34, pulse(f, 8, 16) * 7, "aee8ff");
    spark(134, 28, pulse(f, 28, 16) * 6);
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
return ani_emperor_penguin_hi;
},
function(){
const ani_stag_beetle_mini_hi = (() => {
  // コクワガタ　12fps・48コマ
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

  const SHELL = M("080406 12090a 1f100f 321812 4c2616 723e22 b87440");
  const GLINT = rgb("ffdcae"), GLINT2 = rgb("fff6e4");

  function legs(q) {
    return part("legs" + q, () => {
      const w = sin(q / 12 * PI * 2);
      const set3 = [[[64, 64], [45, 57], [38, 43], [30, 36]], [[58, 90], [38, 86], [30, 100], [22, 108]], [[62, 112], [44, 119], [40, 134], [33, 144]]];
      for (const s of [-1, 1]) set3.forEach((p, i) => {
        const m = w * ((i % 2 === 0) === (s < 0) ? 1 : -1) * 4.2;
        const P = p.map((a, k) => [82 + s * (82 - a[0]), a[1] + m * [0, 0.45, 0.85, 1][k]]);
        const b = s < 0 ? 0.05 : -0.03;
        tube([[P[0][0], P[0][1], 5.4], [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2, 6], [P[1][0], P[1][1], 4]], SHELL, { b });
        tube([[P[1][0], P[1][1], 3.6], [P[2][0], P[2][1], 3]], SHELL, { b: b + 0.04 });
        const dx = P[3][0] - P[2][0], dy = P[3][1] - P[2][1];
        for (let k = 0; k < 4; k++) ball(P[2][0] + dx * (k + 0.5) / 3.6, P[2][1] + dy * (k + 0.5) / 3.6, 2.5 - k * 0.22, 2.5 - k * 0.22, SHELL, { b: b + 0.08 });
        const tx = P[3][0] + dx * 0.1, ty = P[3][1] + dy * 0.1;
        curve([[tx, ty], [tx + s * 4, ty - 1], [tx + s * 4, ty + 3]], SHELL[1], 1.6);
        curve([[tx, ty], [tx, ty + (i === 0 ? -5 : 5)], [tx - s * 3, ty + (i === 0 ? -5 : 5)]], SHELL[1], 1.6);
        for (const k of [0.35, 0.7]) {
          const x = P[1][0] + (P[2][0] - P[1][0]) * k, y = P[1][1] + (P[2][1] - P[1][1]) * k;
          line([[x + s * 2.6, y], [x + s * 5.6, y - 1.5]], SHELL[2]);
        }
        curve([P[0], [(P[0][0] + P[1][0]) / 2 - 1, (P[0][1] + P[1][1]) / 2 - 3], [P[1][0] - s * 2, P[1][1] - 2]], SHELL[6]);
      });
    });
  }
  function body() {
    return part("body", () => {
      blob(spline([[60, 72], [82, 70], [104, 72], [114, 87], [115, 108], [108, 127], [95, 141], [82, 146], [69, 141], [56, 127], [49, 108], [50, 87]]), SHELL, 30, { tex: (x, y) => (hash(x, y) > 0.93 ? -0.1 : 0) + (noise(x * 0.9, y * 0.14) - 0.5) * 0.11 });
      line([[82, 75], [82, 145]], SHELL[0], 2);
      line([[84, 78], [84, 138]], SHELL[5]);
      curve([[63, 80], [56, 94], [55, 111], [60, 123]], SHELL[6], 3);
      curve([[60.5, 90], [58, 100], [58, 110]], GLINT, 1.6);
      curve([[68, 80], [64, 92], [64, 108], [68, 126], [76, 138]], SHELL[1]);
      curve([[96, 80], [100, 92], [100, 108], [96, 126], [88, 138]], SHELL[1]);
      curve([[108, 90], [110, 104], [106, 120]], SHELL[5], 2);
      fill(oval(72, 84, 3.4, 5.4, 0.5), SHELL[6]); fill(oval(71.4, 82.6, 1.6, 2.6, 0.5), GLINT2);
      blob([[74, 72], [90, 72], [82, 83]], SHELL, 4, { b: -0.14 });
      blob(spline([[56, 58], [68, 51], [82, 50], [96, 51], [108, 58], [113, 67], [106, 74], [94, 71], [82, 73], [70, 71], [58, 74], [51, 67]]), SHELL, 11, { b: 0.02 });
      line([[82, 54], [82, 68]], SHELL[1]);
      curve([[61, 61], [68, 55.5], [76, 54.5]], SHELL[6], 3);
      fill(oval(66, 57.4, 2.6, 1.6, -0.5), GLINT);
      curve([[96, 55], [104, 60], [108, 66]], SHELL[5], 2);
      blob(spline([[65, 35], [73, 31], [82, 33], [91, 31], [99, 35], [101, 44], [95, 52], [82, 53], [69, 52], [63, 44]]), SHELL, 10, { b: 0.01 });
      curve([[69, 39], [75, 35.5], [80, 37]], SHELL[6], 2);
      curve([[74, 47], [82, 49.5], [90, 47]], SHELL[1]);
      fill(oval(82, 32, 5, 2.6), SHELL[5]); for (let k = -4; k <= 4; k += 2) line([[82 + k, 30], [82 + k * 1.2, 27]], SHELL[6]);
      for (const x of [62.5, 101.5]) {
        ball(x, 42, 5, 5.6, SHELL, { b: -0.2 });
        fill(oval(x - 1.4, 40, 1.6, 1.8), GLINT2);
      }
    });
  }
  function jaw(s) {
    return part("jaw" + s, () => {
      const X = x => 82 + s * (82 - x), b = s < 0 ? 0.07 : -0.02;
      tube([[X(72), 36, 5.6], [X(64), 29, 4.8], [X(61), 22, 4], [X(64), 16, 3], [X(70), 13.5, 2], [X(76), 15, 1.1]], SHELL, { b });
      tube([[X(63), 25, 3], [X(68), 24, 1.9], [X(72), 22, 0.9]], SHELL, { b });
      curve([[X(69), 32], [X(63), 26], [X(62), 20], [X(66), 16]], SHELL[6]);
    });
  }
  function scene(f, T) {
    const x = Math.round(sin(f * PI / 6) * 1.2);
    const click = (f % 24 >= 3 && f % 24 < 6) || (f % 24 >= 9 && f % 24 < 12) ? 0.2 : (f % 24 === 6 || f % 24 === 12 ? 0.09 : 0);
    put(legs(f % 12));
    put(jaw(-1), { r: click, px: 72, py: 36, x });
    put(jaw(1), { r: -click, px: 92, py: 36, x });
    for (const s of [-1, 1]) {
      const w = sin(T * 4 + (s < 0 ? 0 : 2)) * 2.4, X = v => 82 + s * (82 - v) + x;
      tube([[X(68), 40, 2.4], [X(56), 41, 2], [X(44), 40 + w * 0.4, 1.8]], SHELL, { b: 0.05 });
      tube([[X(44), 40 + w * 0.4, 1.8], [X(40), 33 + w, 1.6], [X(37), 28 + w, 1.6]], SHELL, { b: 0.05 });
      for (let k = 0; k < 3; k++) ball(X(37 - k * 3.2), 27 + w - k * 2.8, 3.1, 2.3, SHELL, { a: s * 0.7, b: 0.14 });
    }
    put(body(), { x });
    const g2 = -30 + ((f * 4) % 192);
    raster(spline([[52, 76], [112, 76], [114, 108], [104, 130], [82, 145], [60, 130], [50, 108]]), (px, py) => { const d = px + py * 0.6 - g2 - 90; if (d > 0 && d < 4) tone(px, py, 1); });
    flush();
    if (click > 0.15) { const c = rgb("9a7a70"); for (const s of [-1, 1]) { line([[82 + s * 29 + x, 14], [82 + s * 34 + x, 12]], c, 2); line([[82 + s * 29 + x, 21], [82 + s * 35 + x, 22]], c, 2); } }
    spark(66 + x, 92, pulse(f, 6, 14) * 7);
    spark(128, 52, pulse(f, 22, 16) * 6);
    spark(34, 68, pulse(f, 34, 14) * 5);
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
return ani_stag_beetle_mini_hi;
},
function(){
const ani_seven_spot_ladybug_hi = (() => {
  // ナナホシテントウ　12fps・48コマ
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

  const RED = M("4e040f 7e0817 b20f19 e1231d fd492b ff8250 ffc296");
  const BLACK = M("04030a 09060f 110c19 1c1628 2e2840 504a6c a29ec4");
  const SPOT = M("06030a 0a0610 100b18 181224 221b30 2e2640");
  const WHITE = M("8e86b0 b6b0d0 dcd8ea f4f2fa ffffff");
  const WING = M("100a18 1b1324 2a2034 3e3248 5a4c66 8c7e98");
  const A = -0.5, CA = cos(A), SA = sin(A), Z = 0.915;
  const R = (u, v) => [83 + (u * CA - v * SA) * Z, 84 + (u * SA + v * CA) * Z];
  const L = (x, y) => ((x - 83) * CA + (y - 84) * SA) / Z;
  const O = (u, v, rx, ry) => oval(...R(u, v), rx * Z, ry * Z, A);
  const P = list => list.map(p => R(p[0], p[1]));

  function legs(q) {
    return part("legs" + q, () => {
      const w = sin(q / 12 * PI * 2);
      for (const s of [-1, 1]) [[[24, -24], [45, -35], [50, -49]], [[32, 4], [53, 3], [58, 18]], [[26, 30], [44, 40], [42, 54]]].forEach((p, i) => {
        const m = w * ((i % 2 === 0) === (s < 0) ? 1 : -1) * 4;
        const [a, b, c] = p.map((v, k) => R(s * v[0], v[1] + m * k * 0.5));
        tube([[a[0], a[1], 5], [b[0], b[1], 3.8]], BLACK, { b: 0.06 });
        tube([[b[0], b[1], 3.4], [c[0], c[1], 2.4]], BLACK, { b: 0.1 });
        const d = R(s * (p[2][0] + 6), p[2][1] + m + (i === 0 ? -3 : 3));
        tube([[c[0], c[1], 2.2], [d[0], d[1], 1.4]], BLACK, { b: 0.16 });
        curve([a, [(a[0] + b[0]) / 2 - 1, (a[1] + b[1]) / 2 - 2], b], BLACK[5]);
      });
    });
  }
  function belly() {
    return part("belly", () => {
      ball(...R(0, 8), 38 * Z, 46 * Z, BLACK, { a: A });
      for (const v of [22, 32, 42]) curve(P([[-24, v - 4], [0, v + 2], [24, v - 4]]), BLACK[4]);
    });
  }
  function wings(q) {
    return part("wings" + q, () => {
      for (const s of [-1, 1]) {
        const k = q * 3.6;
        blob(spline(P([[s * 3, -16], [s * (18 + k * 0.5), 6], [s * (22 + k), 34], [s * (16 + k), 55], [s * (6 + k * 0.4), 54], [s * 2, 30]])), WING, 7, { b: s < 0 ? 0.1 : 0 });
        curve(P([[s * 5, -8], [s * (14 + k * 0.6), 18], [s * (16 + k), 46]]), WING[1]);
        curve(P([[s * 5, 2], [s * (7 + k * 0.4), 26], [s * (8 + k * 0.6), 50]]), WING[1]);
        curve(P([[s * (13 + k * 0.5), 14], [s * (19 + k), 28], [s * (19 + k), 40]]), WING[5]);
      }
    });
  }
  function elytron(s) {
    return part("shell" + s, () => {
      const spot = (u, v, r) => [O(s * u, v, r, r), SPOT];
      ball(...R(0, 8), 45 * Z, 50 * Z, RED, { a: A, fz: 0, b: s < 0 ? 0.02 : -0.01, clip: (x, y) => s * L(x, y) > 0.2, marks: [spot(31, -3, 8), spot(15, 14, 11), spot(23, 36, 8.4), [O(0, -12, 9, 9.5), SPOT]] });
      curve(P([[s * 1.5, -40], [s * 1.5, 56]]), s < 0 ? RED[1] : RED[5]);
      curve(P([[s * 36, 24], [s * 27, 44], [s * 13, 53]]), RED[s < 0 ? 2 : 1], 1.6);
      if (s < 0) {
        curve(P([[-36, -15], [-29, -24], [-18, -30]]), RED[6], 3);
        fill(O(-23, -18, 4.4, 5.4), RED[6]); fill(O(-24, -20, 2.2, 3), rgb("ffffff"));
        for (const [u, v] of [[-18, 9], [-24, 31], [-33, -6]]) { fill(O(u, v, 2.4, 2), BLACK[5]); set(...R(u - 1, v - 1), BLACK[6]); }
      } else {
        curve(P([[12, -32], [22, -27], [30, -17]]), RED[6], 2);
        fill(O(14, -30, 3, 2.2), rgb("ffffff"));
        for (const [u, v] of [[11, 9], [20, 31], [28, -6]]) fill(O(u, v, 2, 1.8), BLACK[5]);
      }
    });
  }
  function head() {
    return part("head", () => {
      ball(...R(0, -53), 17 * Z, 13 * Z, BLACK, { a: A, b: -0.16 });
      ball(...R(0, -37), 30 * Z, 16 * Z, BLACK, { a: A, b: -0.2 });
      for (const s of [-1, 1]) {
        ball(...R(s * 19, -42), 8, 7.4, WHITE, { a: A + s * 0.3, b: 0.05 });
        ball(...R(s * 10.5, -56), 5.6, 6, WHITE, { b: 0.08 });
        eye(...R(s * 10.5, -56.5), 4.2, 4.6, "1c0c1a", "4a2a3a");
        curve(P([[s * 3, -63], [s * 4, -67], [s * 2, -68]]), BLACK[5], 2);
      }
      curve(P([[-22, -46], [-12, -50], [-2, -49]]), BLACK[5], 2);
      curve(P([[-5, -52], [0, -49.5], [5, -52]]), rgb("ff8a9c"), 1.6);
      for (const s of [-1, 1]) recolor(O(s * 15, -53, 4.4, 3), BLACK, ["4a1c46", "5e244e", "783058", "944064", "b25272", "d06a84", "ea8a9c"].map(rgb), () => 0.62);
    });
  }
  function scene(f, T) {
    const open = f >= 6 && f < 30 ? Math.sin((f - 6) / 24 * PI) : 0, q = Math.round(open * 3);
    const ang = open * 0.2 + (open > 0.4 && f % 4 < 2 ? 0.02 : 0), by = Math.round(sin(T * 4) * 1.2);
    put(legs(f % 12));
    for (const s of [-1, 1]) {
      const w = sin(T * 3 + s) * 3;
      const tip = R(s * 21 + w, -73 + by);
      tube([[...R(s * 7, -63 + by), 1.8], [...R(s * 13 + w * 0.4, -72 + by), 1.5], [...tip, 1.5]], BLACK, { b: 0.14 });
      ball(tip[0], tip[1], 3.8, 3.8, BLACK, { b: 0.1 });
    }
    put(belly(), { y: by });
    if (q) put(wings(q), { y: by });
    const piv = R(0, -36), wob = sin(T * 4) * 0.022;
    for (const s of [-1, 1]) put(elytron(s), { r: -s * ang, px: piv[0], py: piv[1], y: by, sx: 1 + wob, sy: 1 - wob });
    put(head(), { y: by });
    flush();
    const c = rgb("988cac");
    if (open > 0.6) for (const s of [-1, 1]) curve(P([[s * 54, 26], [s * 57, 36], [s * 54, 46]]), c, 2);
    spark(122, 28, pulse(f, 6, 16) * 7);
    spark(30, 112, pulse(f, 24, 16) * 6, "ffb0a0");
    spark(138, 134, pulse(f, 36, 12) * 5);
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
return ani_seven_spot_ladybug_hi;
}
]);
