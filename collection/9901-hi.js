window.pixelBatch("9901-hi",[
function(){
const cloth_yellow_hoodie_hi = (() => {
  // 黄色いパーカー　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function oval(cx, cy, rx, ry, a = 0) {
    const m = new Uint8Array(NN), R = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
        if (u * u + v * v <= 1) m[y * N + x] = 1;
      }
    }
    return m;
  }
  function flip(p) { return p.map(q => [N - q[0], q[1], q[2]]).reverse(); }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * N + dx, I = s.i, C = s.c;
    for (let k = 0; k < I.length; k++) stage[I[k] + d] = C[k];
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  function gleam(s, pos, wide, k, dx = 0, dy = 0, slope = 0.6) {
    for (let n = 0; n < s.i.length; n++) {
      const i = s.i[n], d = (i % N) + ((i / N) | 0) * slope - pos;
      if (d < 0 || d >= wide) continue;
      const j = i + dy * N + dx;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d >= wide - 2 ? k * 0.5 : k);
    }
  }
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const GOLD = tones("8f430b b05c0a cc780b e4950e f4b115 fdc822 ffd938 ffe760 fff294 fffac8");
  const LINING = tones("3f1604 572006 743008 94480a b0640e c88018");
  const rib = (x, y) => (x % 4 === 0 ? -0.17 : x % 4 === 2 ? 0.08 : 0);
  const knit = (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.07;

  function build() {
    const hood = layer(), armL = layer(), armR = layer(), body = layer();

    // フードの外側と内側
    paint(hood, blob([[82, 12], [101, 16], [112, 30], [114, 48], [108, 62, 1], [56, 62, 1], [50, 48], [52, 30], [63, 16]]), GOLD, { r: 20, fn: knit });
    paint(hood, blob([[82, 23], [97, 28], [102, 42], [96, 56], [82, 68, 1], [68, 56], [62, 42], [67, 28]]), LINING,
      { r: 9, k: -0.5, g: -0.5, base: 0.5, line: hue("6a2c04") });
    curve(hood, [[68, 56], [62, 42], [67, 28], [82, 22], [97, 28], [102, 42], [96, 56]], GOLD[8], 2);
    curve(hood, [[66, 58], [58, 42], [63, 25], [82, 18], [101, 25], [106, 42], [98, 58]], GOLD[2], 1, { dash: [3, 2] });
    curve(hood, [[82, 13], [80, 17], [82, 22]], GOLD[2], 1);

    // そで（ひじのしわ・そで口のリブ）
    for (const [g, side] of [[armL, 0], [armR, 1]]) {
      const P = p => (side ? flip(p) : p);
      const m = x => (side ? N - x : x);
      paint(g, blob(P([[58, 54], [45, 59], [33, 76], [24, 100], [19, 119, 1], [39, 125, 1], [45, 104], [52, 88], [57, 72]])), GOLD, {
        r: 11, base: side ? 0.5 : 0.6,
        fn: folds([P([[25, 101], [34, 95], [45, 99]]), P([[31, 88], [40, 88], [50, 80]]), P([[23, 114], [31, 110], [40, 114]])], 6, 0.24)
      });
      paint(g, poly(P([[18, 118], [40, 124], [36, 136], [33, 138], [19, 134], [16, 130]])), GOLD, {
        r: 5, base: side ? 0.46 : 0.55, fn: (x, y) => (((m(x) * 2 - y * 0.6) % 7 + 7) % 7 < 2 ? -0.18 : 0.05)
      });
      curve(g, P([[52, 62], [40, 78], [31, 100], [27, 116]]), GOLD[side ? 2 : 8], 1, { dash: [4, 2], on: true });
    }

    // 身ごろ
    const crease1c = folds([
        [[54, 82], [62, 92], [74, 95]], [[110, 82], [101, 93], [90, 95]],
        [[56, 132], [62, 122], [60, 112]], [[108, 132], [101, 122], [104, 110]]], 6, 0.24);
    paint(body, blob([[56, 56, 1], [68, 52], [82, 64], [96, 52], [108, 56, 1], [111, 84], [109, 110], [113, 136, 1], [51, 136, 1], [55, 110], [53, 84]]), GOLD, {
      r: 15, fn: (x, y) => knit(x, y) + crease1c(x, y)
    });
    // すそリブ
    paint(body, poly([[51, 134], [113, 134], [111, 147], [108, 149], [56, 149], [53, 147]]), GOLD, { r: 5, base: 0.52, fn: rib, cast: 2 });

    // カンガルーポケット
    paint(body, poly([[64, 100], [100, 100], [110, 119], [111, 132], [53, 132], [54, 119]]), GOLD,
      { r: 7, base: 0.62, cast: 3, line: hue("a4580a"), fn: folds([[[62, 128], [82, 124], [102, 128]]], 6, 0.16) });
    curve(body, [[64, 101], [60, 111], [55, 120]], GOLD[1], 2);
    curve(body, [[99, 101], [103, 111], [109, 120]], GOLD[1], 2);
    curve(body, [[66, 102], [62, 112], [57, 121]], GOLD[8], 1);
    stroke(body, [[67, 103], [97, 103]], GOLD[2], 1, { dash: [3, 2] });
    stroke(body, [[57, 129], [107, 129]], GOLD[2], 1, { dash: [3, 2] });

    // 重なったえり元
    paint(body, blob([[105, 53], [97, 49], [91, 57], [80, 68], [78, 73, 1], [87, 74], [97, 67], [104, 60]]), GOLD, { r: 4, base: 0.5, line: hue("a4580a"), cast: 2 });
    paint(body, blob([[59, 53], [67, 49], [73, 57], [84, 68], [86, 73, 1], [77, 74], [67, 67], [60, 60]]), GOLD, { r: 4, base: 0.66, line: hue("a4580a"), cast: 2 });
    curve(body, [[62, 55], [69, 63], [80, 71]], GOLD[2], 1, { dash: [2, 2] });
    curve(body, [[102, 55], [95, 63], [86, 70]], GOLD[2], 1, { dash: [2, 2] });
    // 肩の縫い目
    curve(body, [[60, 58], [55, 70], [56, 88]], GOLD[2], 1, { dash: [4, 2], on: true });
    curve(body, [[104, 58], [109, 70], [108, 88]], GOLD[2], 1, { dash: [4, 2], on: true });
    // ひも穴
    for (const x of [72, 92]) {
      paint(body, oval(x, 70, 3.4, 3.4), tones("4a4a6c 8488ac c4c8e0 ffffff"), { r: 3 });
      fill(body, oval(x, 70, 1.4, 1.4), hue("3a1c08"));
    }
    return { hood: pack(hood), armL: pack(armL), armR: pack(armR), body: pack(body) };
  }

  // 白いフードひもと金具
  function cord(x0, sway, end) {
    const p = [[x0, 70], [x0 + sway * 0.25, 82], [x0 + sway * 0.7, 94], [x0 + sway, end]];
    curve(stage, p, hue("9a5208"), 4);
    curve(stage, p, hue("d8d4ee"), 2);
    curve(stage, p.map(q => [q[0] - 1, q[1]]), WHITE, 1);
    const x = Math.round(x0 + sway), y = Math.round(end);
    stroke(stage, [[x, y], [x, y + 8]], hue("5a3408"), 5);
    stroke(stage, [[x, y + 1], [x, y + 7]], hue("b4b8d4"), 3);
    stroke(stage, [[x - 1, y + 1], [x - 1, y + 7]], WHITE, 1);
    stroke(stage, [[x - 1, y + 3], [x + 1, y + 3]], hue("6c7094"), 1);
  }

  function scene(t, p) {
    const bob = Math.round(wv(t, 24));
    const flap = wv(t, 48) * 2.4;
    const hang = y => clamp((y - 66) / 60, 0, 1);
    bend(p.armL, y => -flap * hang(y));
    bend(p.armR, y => flap * hang(y));
    put(p.hood, 0, bob);
    put(p.body);
    cord(72, Math.round(wv(t, 24) * 5) - 2, 104);
    cord(92, Math.round(wv(t, 24, -1.1) * 5) + 2, 99);
    gleam(p.body, -50 + t * 8, 7, 0.22);
    return () => {
      twinkle(t, 6, 58, 22 + bob, "fff6b0", "b06a0c");
      twinkle(t, 30, 108, 106, "fff6b0", "b06a0c");
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_yellow_hoodie_hi;
},
function(){
const cloth_green_jacket_hi = (() => {
  // 緑のマウンテンパーカー　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function oval(cx, cy, rx, ry, a = 0) {
    const m = new Uint8Array(NN), R = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
        if (u * u + v * v <= 1) m[y * N + x] = 1;
      }
    }
    return m;
  }
  function clip(a, b) { return a.map((v, i) => (v && b[i] ? 1 : 0)); }
  function flip(p) { return p.map(q => [N - q[0], q[1], q[2]]).reverse(); }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * N + dx, I = s.i, C = s.c;
    for (let k = 0; k < I.length; k++) stage[I[k] + d] = C[k];
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  function gleam(s, pos, wide, k, dx = 0, dy = 0, slope = 0.6) {
    for (let n = 0; n < s.i.length; n++) {
      const i = s.i[n], d = (i % N) + ((i / N) | 0) * slope - pos;
      if (d < 0 || d >= wide) continue;
      const j = i + dy * N + dx;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d >= wide - 2 ? k * 0.5 : k);
    }
  }
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const LEAF = tones("082014 0d321f 12462a 195c36 227444 308c52 46a662 66c076 92da92 c4f0b4");
  const DEEP = tones("061a14 0a2a1e 0f3a29 154c34 1d6040 27744c 378a5a 50a26c");
  const ZIP = tones("4a5070 7c82a2 aab0ca d2d6e8 eef0fa ffffff");
  const STEEL = tones("34385a 666a8e 9ca2c0 d0d6ea ffffff");
  const nylon = (x, y) => ((x + y) % 4 === 0 && (x - y) % 4 === 0 ? 0.07 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.05;

  function build() {
    const hood = layer(), armL = layer(), armR = layer(), body = layer();

    paint(hood, blob([[82, 11], [101, 15], [113, 28], [114, 44], [104, 56, 1], [60, 56, 1], [50, 44], [51, 28], [63, 15]]), LEAF, { r: 17, fn: nylon });
    paint(hood, blob([[82, 22], [97, 26], [103, 38], [96, 50], [82, 58], [68, 50], [61, 38], [67, 26]]), DEEP,
      { r: 8, k: -0.5, g: -0.6, base: 0.4, line: LEAF[1] });
    curve(hood, [[61, 40], [67, 26], [82, 21], [97, 26], [103, 40]], LEAF[8], 2);
    curve(hood, [[82, 12], [81, 16], [82, 21]], LEAF[1], 1);
    curve(hood, [[58, 46], [55, 30], [66, 18], [82, 15], [98, 18], [109, 30], [106, 46]], LEAF[2], 1, { dash: [3, 2] });

    for (const [g, side] of [[armL, 0], [armR, 1]]) {
      const P = p => (side ? flip(p) : p);
      const m = x => (side ? N - x : x);
      const crease1c = folds([P([[24, 104], [34, 97], [46, 101]]), P([[30, 86], [40, 88], [50, 78]]), P([[21, 116], [30, 112], [42, 117]]), P([[38, 66], [46, 70], [55, 66]])], 6, 0.26);
      paint(g, blob(P([[58, 52], [43, 58], [31, 75], [23, 100], [18, 122, 1], [40, 128, 1], [45, 106], [52, 88], [57, 70]])), LEAF, {
        r: 11, base: side ? 0.46 : 0.57,
        fn: (x, y) => nylon(x, y) + crease1c(x, y)
      });
      // 面ファスナーのそで口
      paint(g, poly(P([[18, 121], [41, 127], [38, 139], [35, 141], [18, 136], [16, 132]])), DEEP, { r: 4, base: side ? 0.42 : 0.54, cast: 2 });
      paint(g, poly(P([[20, 125], [31, 128], [30, 135], [19, 132]])), LEAF, { r: 2, base: 0.64, fn: (x, y) => (hash(m(x), y) > 0.6 ? -0.1 : 0.04) });
      curve(g, P([[49, 60], [39, 78], [31, 102], [28, 119]]), LEAF[side ? 2 : 7], 1, { dash: [4, 2], on: true });
    }

    const torso = blob([[55, 52, 1], [68, 46], [82, 54], [96, 46], [109, 52, 1], [113, 80], [109, 104], [115, 144, 1], [98, 148], [82, 147], [66, 148], [49, 144, 1], [55, 104], [51, 80]]);
    const crease2c = folds([
        [[53, 82], [62, 92], [72, 94]], [[111, 82], [102, 94], [92, 95]],
        [[54, 142], [62, 128], [60, 116]], [[110, 142], [102, 128], [104, 116]],
        [[66, 108], [70, 102], [78, 104]], [[98, 108], [94, 102], [86, 104]]], 6, 0.25);
    paint(body, torso, LEAF, {
      r: 15, fn: (x, y) => nylon(x, y) + crease2c(x, y)
    });
    // 肩の切り替え
    paint(body, clip(torso, poly([[40, 40], [124, 40], [124, 68], [94, 72], [82, 78], [70, 72], [40, 68]])), DEEP, { r: 10, base: 0.6, fn: nylon });
    curve(body, [[53, 71], [69, 75], [82, 81], [95, 75], [111, 71]], LEAF[7], 1, { dash: [3, 2], on: true });

    // 立ち襟
    paint(body, blob([[96, 40, 1], [102, 44], [106, 54], [92, 64], [82, 68, 1], [82, 52, 1]]), LEAF, { r: 6, base: 0.46, cast: 2 });
    paint(body, blob([[68, 40, 1], [82, 52, 1], [82, 68, 1], [72, 64], [58, 54], [62, 44]]), LEAF, { r: 6, base: 0.64, cast: 2 });
    curve(body, [[63, 47], [72, 57], [80, 62]], LEAF[2], 1, { dash: [2, 2] });
    curve(body, [[101, 47], [92, 57], [84, 62]], LEAF[2], 1, { dash: [2, 2] });

    // 白いファスナー
    paint(body, poly([[78, 54], [86, 54], [86, 146], [78, 146]]), ZIP, { r: 3, base: 0.6, line: LEAF[0] });
    for (let y = 56; y < 145; y += 3) {
      stroke(body, [[79, y], [81, y]], ZIP[1]);
      stroke(body, [[83, y + 1], [85, y + 1]], ZIP[1]);
      dot(body, 82, y, ZIP[5]); dot(body, 82, y + 1, ZIP[0]);
    }

    // 胸の斜めポケット
    for (const p of [[[59, 82], [70, 98]], [[105, 82], [94, 98]]]) {
      stroke(body, p, LEAF[0], 5);
      stroke(body, p, ZIP[3], 3);
      stroke(body, p, ZIP[1], 1, { dash: [1, 2] });
      const [x, y] = p[0];
      paint(body, oval(x, y, 3, 3), STEEL, { r: 2 });
      stroke(body, [[x, y + 3], [x, y + 9]], STEEL[3], 2);
      stroke(body, [[x, y + 9], [x, y + 11]], STEEL[1], 2);
    }

    // 下のふたポケット
    for (const side of [0, 1]) {
      const P = p => (side ? flip(p) : p);
      const cx = side ? 99 : 65;
      stroke(body, P([[57, 124], [58, 138], [73, 140], [73, 124]]), LEAF[2], 1, { dash: [3, 2] });
      paint(body, blob(P([[55, 114, 1], [75, 115, 1], [74, 121], [65, 126], [56, 120]])), LEAF, { r: 4, base: side ? 0.52 : 0.64, cast: 3, line: LEAF[1] });
      paint(body, oval(cx, 121, 2.6, 2.6), STEEL, { r: 2 });
    }
    // ウエストの絞り
    curve(body, [[54, 106], [66, 110], [77, 109]], LEAF[1], 2);
    curve(body, [[87, 109], [98, 110], [110, 106]], LEAF[1], 2);
    curve(body, [[55, 108], [66, 112], [77, 111]], LEAF[7], 1);
    curve(body, [[87, 111], [98, 112], [109, 108]], LEAF[7], 1);
    // すそ
    curve(body, [[51, 141], [66, 144], [76, 143]], LEAF[2], 1, { dash: [4, 2] });
    curve(body, [[88, 143], [98, 144], [113, 141]], LEAF[2], 1, { dash: [4, 2] });

    // 山形のワッペン
    paint(body, poly([[93, 60], [107, 60], [107, 68], [100, 73], [93, 68]]), ZIP, { r: 3, base: 0.7, line: DEEP[0] });
    fill(body, poly([[94, 68], [99, 61], [102, 65], [104, 63], [107, 68]]), hue("2c7cb4"));
    fill(body, poly([[97, 64], [99, 61], [101, 64], [99, 65]]), WHITE);
    return { hood: pack(hood), armL: pack(armL), armR: pack(armR), body: pack(body) };
  }

  function scene(t, p) {
    const breeze = y => wv(t, 24, -y / 26) * 2.4 * clamp((y - 92) / 50, 0, 1);
    const hang = y => clamp((y - 62) / 60, 0, 1);
    const hx = Math.round(wv(t, 48) * 1.6), hy = Math.round(wv(t, 24) * 0.9);
    bend(p.armL, y => (wv(t, 24, -0.8) * 1.8 - 0.6) * hang(y));
    bend(p.armR, y => (wv(t, 24, -2) * 1.8 + 0.6) * hang(y));
    put(p.hood, hx, hy);
    bend(p.body, breeze, (x, y) => wv(t, 16, x / 13) * 1.6 * clamp((y - 128) / 16, 0, 1));
    // 揺れる引き手
    const s = wv(t, 24, -0.6) * 2.6, z = 58 + Math.round(wv(t, 48) * 1);
    curve(stage, [[82, z], [82 + s * 0.4, z + 7], [82 + s, z + 14]], hue("0a2a1e"), 5);
    curve(stage, [[82, z], [82 + s * 0.4, z + 7], [82 + s, z + 14]], ZIP[3], 3);
    stroke(stage, [[81 + s, z + 11], [81 + s, z + 14]], ZIP[5], 1);
    stroke(stage, [[80, z - 2], [84, z - 2]], ZIP[4], 3);
    gleam(p.body, -60 + t * 8, 7, 0.2);
    return () => {
      twinkle(t, 10, 82 + s, z + 13, "c8f4ff", "2c6c8c");
      twinkle(t, 32, 62 + hx, 22 + hy, "fff6b0", "195c36");
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_green_jacket_hi;
},
function(){
const cloth_denim_overalls_hi = (() => {
  // 青いオーバーオール　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function oval(cx, cy, rx, ry, a = 0) {
    const m = new Uint8Array(NN), R = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
        if (u * u + v * v <= 1) m[y * N + x] = 1;
      }
    }
    return m;
  }
  function cut(a, b) { return a.map((v, i) => (v && !b[i] ? 1 : 0)); }
  function flip(p) { return p.map(q => [N - q[0], q[1], q[2]]).reverse(); }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * N + dx, I = s.i, C = s.c;
    for (let k = 0; k < I.length; k++) stage[I[k] + d] = C[k];
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  function gleam(s, pos, wide, k, dx = 0, dy = 0, slope = 0.6) {
    for (let n = 0; n < s.i.length; n++) {
      const i = s.i[n], d = (i % N) + ((i / N) | 0) * slope - pos;
      if (d < 0 || d >= wide) continue;
      const j = i + dy * N + dx;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d >= wide - 2 ? k * 0.5 : k);
    }
  }
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const DENIM = tones("101c44 17295e 1f3a7a 284e96 3464b0 467cc6 6298d8 88b6e8 b6d6f4 e2f0fc");
  const LIGHT = tones("2c447c 44649c 6488bc 8aaad6 b0caea d2e4f6 eef6fe");
  const BRASS = tones("5a3006 8c5008 bc7c0c e4a818 ffce38 ffea78 fffbd0");
  const STITCH = hue("f4a832"), STITCH2 = hue("c87818");
  // 綾織りの斜め目
  const twill = (x, y) => ((x + y) % 4 === 0 ? 0.07 : (x + y) % 4 === 2 ? -0.05 : 0) + (noise(x * 0.9, y * 0.35) - 0.5) * 0.12;
  const fade = (x, y) => Math.max(0, 1 - Math.hypot((x - 62) / 11, (y - 112) / 20)) * 0.24 + Math.max(0, 1 - Math.hypot((x - 101) / 11, (y - 112) / 20)) * 0.18;

  // 金のバックル
  function buckle(g, cx, cy) {
    paint(g, oval(cx, cy + 7, 5.4, 5.4), BRASS, { r: 4, cast: 2 });
    paint(g, cut(poly([[cx - 8, cy - 7], [cx + 8, cy - 7], [cx + 8, cy + 3], [cx - 8, cy + 3]]),
      poly([[cx - 4, cy - 4], [cx + 4, cy - 4], [cx + 4, cy], [cx - 4, cy]])), BRASS, { r: 3, base: 0.66, cast: 2 });
    stroke(g, [[cx, cy - 3], [cx, cy + 5]], BRASS[5], 2);
    dot(g, cx - 2, cy + 5, BRASS[6]);
  }

  function build() {
    const top = layer(), legs = layer(), gold = layer();

    // 肩ひも
    for (const side of [0, 1]) {
      const P = p => (side ? flip(p) : p);
      paint(top, poly(P([[54, 14], [58, 11], [64, 12], [73, 48], [61, 50]])), DENIM, { r: 5, base: side ? 0.48 : 0.6, fn: twill });
      stroke(top, P([[57, 14], [64, 47]]), STITCH, 1, { dash: [3, 2] });
      stroke(top, P([[63, 14], [70, 47]]), STITCH2, 1, { dash: [3, 2] });
    }

    // 脚
    const pants = blob([[52, 78, 1], [112, 78, 1], [117, 106], [121, 141, 1], [91, 143, 1], [86, 112], [82, 101], [78, 112], [73, 143, 1], [43, 141, 1], [47, 106]]);
    const crease1c = folds([
        [[82, 99], [71, 92], [60, 95]], [[82, 99], [93, 92], [104, 95]], [[83, 106], [76, 104], [70, 109]],
        [[46, 134], [58, 128], [73, 133]], [[91, 133], [106, 128], [119, 134]],
        [[50, 126], [58, 121], [66, 123]], [[100, 122], [108, 121], [116, 126]]], 5, 0.24);
    paint(legs, pants, DENIM, {
      r: 14, fn: (x, y) => twill(x, y) + fade(x, y) + crease1c(x, y)
    });
    stroke(legs, [[82, 80], [82, 100]], DENIM[1], 1);
    curve(legs, [[85, 82], [86, 92], [82, 99]], STITCH, 1, { dash: [3, 2] });
    curve(legs, [[55, 84], [62, 96], [54, 106], [48, 106]], DENIM[0], 2);
    curve(legs, [[109, 84], [102, 96], [110, 106], [116, 106]], DENIM[0], 2);
    curve(legs, [[58, 84], [65, 97], [56, 108], [49, 109]], STITCH, 1, { dash: [3, 2], on: true });
    curve(legs, [[106, 84], [99, 97], [108, 108], [115, 109]], STITCH, 1, { dash: [3, 2], on: true });
    stroke(legs, [[49, 108], [46, 138]], STITCH2, 1, { dash: [3, 2], on: true });
    stroke(legs, [[115, 108], [118, 138]], STITCH2, 1, { dash: [3, 2], on: true });
    // 折り返したすそ
    for (const side of [0, 1]) {
      const P = p => (side ? flip(p) : p);
      paint(legs, poly(P([[42, 136], [74, 138], [75, 141], [73, 149], [70, 151], [44, 149], [41, 146]])), LIGHT,
        { r: 5, base: side ? 0.5 : 0.62, fn: twill, cast: 2, line: DENIM[0] });
      stroke(legs, P([[44, 140], [72, 142]]), STITCH2, 1, { dash: [3, 2] });
      stroke(legs, P([[44, 146], [71, 148]]), STITCH2, 1, { dash: [3, 2] });
    }

    // 胸当て
    const crease2c = folds([[[60, 74], [66, 64], [63, 54]], [[104, 74], [98, 64], [101, 54]]], 5, 0.2);
    paint(top, blob([[57, 42, 1], [82, 45], [107, 42, 1], [106, 58], [110, 76, 1], [54, 76, 1], [58, 58]]), DENIM,
      { r: 9, fn: (x, y) => twill(x, y) + crease2c(x, y) });
    stroke(top, [[60, 46], [82, 49], [104, 46]], STITCH, 1, { dash: [3, 2] });
    stroke(top, [[60, 49], [61, 58], [57, 72]], STITCH2, 1, { dash: [3, 2] });
    stroke(top, [[104, 49], [103, 58], [107, 72]], STITCH2, 1, { dash: [3, 2] });
    // 大きな前ポケット
    paint(top, poly([[65, 52], [99, 52], [98, 67], [82, 73], [66, 67]]), DENIM, { r: 6, base: 0.66, fn: twill, cast: 2, line: DENIM[1] });
    stroke(top, [[67, 55], [97, 55]], STITCH, 1, { dash: [3, 2] });
    stroke(top, [[68, 58], [68, 66], [82, 70], [96, 66], [96, 58]], STITCH, 1, { dash: [3, 2] });
    curve(top, [[74, 62], [78, 59], [82, 62], [86, 65], [90, 62]], STITCH, 1);

    // 腰ベルト
    paint(top, poly([[52, 73], [112, 73], [113, 84], [51, 84]]), DENIM, { r: 4, base: 0.56, fn: twill, cast: 2 });
    stroke(top, [[54, 75], [110, 75]], STITCH, 1, { dash: [3, 2] });
    stroke(top, [[54, 81], [110, 81]], STITCH, 1, { dash: [3, 2] });
    for (const x of [63, 80, 97]) {
      paint(top, poly([[x, 72], [x + 5, 72], [x + 5, 86], [x, 86]]), DENIM, { r: 2.5, base: 0.64, cast: 1 });
    }
    paint(top, oval(56, 78.5, 3.4, 3.4), BRASS, { r: 3 });
    paint(top, oval(108, 78.5, 3.4, 3.4), BRASS, { r: 3 });

    buckle(gold, 65, 45);
    buckle(gold, 99, 45);
    return { top: pack(top), legs: pack(legs), gold: pack(gold) };
  }

  function scene(t, p) {
    const bob = Math.round(wv(t, 24) * 1.2);
    const sway = y => wv(t, 48) * 2.4 * clamp((y - 92) / 55, 0, 1);
    bend(p.legs, sway, (x, y) => wv(t, 24, x < 82 ? 0 : PI) * 1.6 * clamp((y - 118) / 28, 0, 1));
    put(p.top, 0, bob);
    put(p.gold, 0, bob);
    gleam(p.gold, 60 + (t % 24) * 5, 5, 0.65, 0, bob);
    return () => {
      twinkle(t, 4, 59, 40 + bob);
      twinkle(t, 22, 103, 40 + bob);
      twinkle(t, 36, 107, 77 + bob);
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_denim_overalls_hi;
},
function(){
const cloth_white_blouse_hi = (() => {
  // 白いフリルブラウス　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function oval(cx, cy, rx, ry, a = 0) {
    const m = new Uint8Array(NN), R = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
        if (u * u + v * v <= 1) m[y * N + x] = 1;
      }
    }
    return m;
  }
  function flip(p) { return p.map(q => [N - q[0], q[1], q[2]]).reverse(); }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * N + dx, I = s.i, C = s.c;
    for (let k = 0; k < I.length; k++) stage[I[k] + d] = C[k];
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const LINEN = tones("8480ac 9e9ac2 b8b6d6 ceceE6 e0e2f2 eef0fa fafbff ffffff".toLowerCase());
  const ROSE = tones("5c0e2c 861a42 b02c5a d64874 ee6c94 fc98b4 ffc4d4");
  const PEARL = tones("6c6490 9c96bc ccc8e0 f0eefa ffffff");
  const SEAM = hue("a8a6cc"), EDGE = hue("6c6698");

  // 外周が丸い波形のフリル。内側の線と谷を結ぶひだも描く
  function ruffle(g, inner, outer, base, deep = 3.4) {
    const edge = [];
    for (let i = 0; i < outer.length - 1; i++) {
      const a = outer[i], b = outer[i + 1];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L;
      edge.push([a[0], a[1], 1], [mx + nx * deep, my + ny * deep]);
    }
    edge.push([outer[outer.length - 1][0], outer[outer.length - 1][1], 1]);
    const m = poly(smooth(inner.map(q => [q[0], q[1], 1]).concat(edge), true));
    paint(g, m, LINEN, { r: 4, base, line: EDGE, cast: 3 });
    for (let i = 0; i < outer.length; i++) {
      const q = inner[Math.round((inner.length - 1) * (1 - i / (outer.length - 1)))];
      const o = outer[i];
      stroke(g, [[o[0], o[1]], [(o[0] + q[0]) / 2, (o[1] + q[1]) / 2]], LINEN[2], 1, { on: true });
      stroke(g, [[o[0] + 1, o[1]], [(o[0] + q[0]) / 2 + 1, (o[1] + q[1]) / 2]], LINEN[7], 1, { on: true });
    }
  }

  function build() {
    const armL = layer(), armR = layer(), body = layer(), bow = layer(), tails = layer();

    for (const [g, side] of [[armL, 0], [armR, 1]]) {
      const P = p => (side ? flip(p) : p);
      paint(g, blob(P([[62, 42], [47, 43], [34, 55], [31, 74], [25, 92], [19, 108], [22, 118, 1], [41, 122, 1], [47, 106], [48, 88], [55, 72], [60, 58]])), LINEN, {
        r: 12, base: side ? 0.5 : 0.62,
        fn: folds([
          P([[26, 116], [28, 104], [34, 96]]), P([[33, 118], [35, 108], [44, 98]]), P([[39, 119], [42, 112], [47, 105]]),
          P([[32, 76], [42, 80], [52, 70]]), P([[36, 56], [46, 58], [56, 50]]), P([[30, 90], [38, 92], [46, 86]])], 5, 0.2)
      });
      // 波打つ袖口フリル（左右は座標を反転）
      const inner = [[21, 127], [30, 130], [39, 132]];
      const outer = [[45, 136], [40, 139], [35, 140], [29, 139], [23, 138], [18, 135], [13, 131]];
      if (side) ruffle(g, flip(inner), flip(outer), 0.5, 2.6);
      else ruffle(g, inner, outer, 0.62, 2.6);
      paint(g, poly(P([[21, 115], [42, 120], [40, 132], [37, 134], [20, 129], [18, 126]])), LINEN, { r: 5, base: side ? 0.54 : 0.66, cast: 2, line: EDGE });
      stroke(g, P([[21, 119], [40, 123]]), SEAM, 1, { dash: [2, 2] });
      stroke(g, P([[20, 126], [38, 130]]), SEAM, 1, { dash: [2, 2] });
      paint(g, oval(side ? N - 34 : 34, 126, 2, 2), PEARL, { r: 2 });
    }

    paint(body, blob([[59, 42, 1], [72, 37], [82, 44], [92, 37], [105, 42, 1], [109, 68], [103, 98], [112, 140, 1], [97, 145], [82, 143], [67, 145], [52, 140, 1], [61, 98], [55, 68]]), LINEN, {
      r: 15, base: 0.6,
      fn: folds([
        [[57, 66], [66, 74], [68, 86]], [[107, 66], [98, 74], [96, 86]],
        [[62, 102], [70, 98], [74, 104]], [[102, 102], [94, 98], [90, 104]],
        [[58, 140], [66, 124], [65, 108]], [[106, 140], [98, 124], [99, 108]], [[72, 142], [73, 130], [71, 120]]], 6, 0.18)
    });
    // 前立てと真珠のボタン
    paint(body, poly([[77, 52], [87, 52], [87, 144], [77, 144]]), LINEN, { r: 3, base: 0.66, line: SEAM });
    stroke(body, [[79, 72], [79, 141]], SEAM, 1, { dash: [2, 2] });
    stroke(body, [[84, 72], [84, 141]], SEAM, 1, { dash: [2, 2] });
    for (const y of [108, 122, 136]) {
      paint(body, oval(82, y, 3, 3), PEARL, { r: 3, cast: 1 });
      dot(body, 81, y, SEAM); dot(body, 83, y, SEAM);
    }
    // ピンタック
    for (const x of [68, 72, 92, 96]) {
      curve(body, [[x, 56], [x + (x < 82 ? 1 : -1), 74], [x + (x < 82 ? 2 : -2), 94]], LINEN[2], 1, { on: true });
      curve(body, [[x - 1, 56], [x + (x < 82 ? 0 : -2), 74], [x + (x < 82 ? 1 : -3), 94]], LINEN[7], 1, { on: true });
    }
    curve(body, [[53, 137], [67, 141], [76, 139]], SEAM, 1, { dash: [3, 2] });
    curve(body, [[88, 139], [97, 141], [111, 137]], SEAM, 1, { dash: [3, 2] });

    // 首もと
    paint(body, blob([[66, 34], [82, 28], [98, 34], [92, 48], [82, 54], [72, 48]]), LINEN, { r: 6, base: 0.2, k: -0.3, g: -0.4, line: EDGE });
    // フリル襟
    ruffle(body, [[64, 42], [72, 54], [82, 59]], [[82, 73], [75, 72], [68, 70], [62, 66], [57, 60], [55, 52], [55, 44], [59, 39]], 0.72, 2.8);
    ruffle(body, [[82, 59], [92, 54], [100, 42]], [[105, 39], [109, 44], [109, 52], [107, 60], [102, 66], [96, 70], [89, 72], [82, 73]], 0.6, 2.8);
    paint(body, blob([[66, 34, 1], [76, 44], [82, 54, 1], [76, 58], [66, 52], [60, 42]]), LINEN, { r: 5, base: 0.72, line: EDGE, cast: 2 });
    paint(body, blob([[98, 34, 1], [104, 42], [98, 52], [88, 58], [82, 54, 1], [88, 44]]), LINEN, { r: 5, base: 0.6, line: EDGE, cast: 2 });
    curve(body, [[65, 40], [69, 49], [78, 54]], SEAM, 1, { dash: [2, 2] });
    curve(body, [[99, 40], [95, 49], [86, 54]], SEAM, 1, { dash: [2, 2] });

    // リボンのたれ
    paint(tails, poly([[77, 64], [83, 66], [76, 92], [72, 87], [67, 91]]), ROSE, { r: 4, base: 0.58, cast: 2 });
    paint(tails, poly([[81, 66], [87, 64], [97, 89], [92, 86], [89, 92]]), ROSE, { r: 4, base: 0.46, cast: 2 });
    // リボンの輪と結び目
    for (const side of [0, 1]) {
      const P = p => (side ? flip(p) : p);
      paint(bow, blob(P([[80, 62], [73, 55], [63, 52], [61, 60], [64, 70], [73, 68], [80, 66]])), ROSE,
        { r: 6, base: side ? 0.48 : 0.6, cast: 2, fn: folds([P([[80, 63], [73, 62], [66, 60]]), P([[79, 65], [74, 66], [68, 67]])], 4, 0.24) });
    }
    paint(bow, blob([[77, 58], [87, 58], [88, 68], [82, 70], [76, 68]]), ROSE, { r: 5, base: 0.62, cast: 1 });
    // リボンはフリル襟の下に結ぶ
    return { armL: pack(armL), armR: pack(armR), body: pack(body), bow: pack(bow), tails: pack(tails) };
  }

  function scene(t, p) {
    const bob = Math.round(wv(t, 24));
    const hang = y => clamp((y - 60) / 64, 0, 1);
    bend(p.armL, y => (wv(t, 24, -0.5) * 2.4 - 0.4) * hang(y));
    bend(p.armR, y => (wv(t, 24, -1.9) * 2.4 + 0.4) * hang(y));
    bend(p.body, y => wv(t, 48) * 1.6 * clamp((y - 100) / 44, 0, 1));
    bend(p.tails, y => wv(t, 24, -y / 9) * 3.2 * clamp((y - 68) / 24, 0, 1), () => bob + 13);
    put(p.bow, 0, bob + 13);
    return () => {
      twinkle(t, 5, 63, 46, "c8e4ff", "5c6cb0");
      twinkle(t, 23, 101, 108, "ffe0ea", "b02c5a");
      twinkle(t, 38, 30, 52, "c8e4ff", "5c6cb0");
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_white_blouse_hi;
},
function(){
const cloth_black_pants_hi = (() => {
  // 黒いスラックス　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function oval(cx, cy, rx, ry, a = 0) {
    const m = new Uint8Array(NN), R = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
        if (u * u + v * v <= 1) m[y * N + x] = 1;
      }
    }
    return m;
  }
  function cut(a, b) { return a.map((v, i) => (v && !b[i] ? 1 : 0)); }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * N + dx, I = s.i, C = s.c;
    for (let k = 0; k < I.length; k++) stage[I[k] + d] = C[k];
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  function gleam(s, pos, wide, k, dx = 0, dy = 0, slope = 0.6) {
    for (let n = 0; n < s.i.length; n++) {
      const i = s.i[n], d = (i % N) + ((i / N) | 0) * slope - pos;
      if (d < 0 || d >= wide) continue;
      const j = i + dy * N + dx;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d >= wide - 2 ? k * 0.5 : k);
    }
  }
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const INK = tones("0f0b1c 171327 201b34 2b2543 383154 48416a 5e5784 7c76a2 a29ec4 ccc8e4");
  const HIDE = tones("2c1206 481e0a 663010 8a4618 ac6222 ca8034 e4a252 f8c47c");
  const GILT = tones("5c3604 946008 c8900e ecbc28 ffdc58 fff2a0 fffde4");
  const wool = (x, y) => ((x * 2 + y) % 5 === 0 ? 0.045 : 0) + (noise(x * 1.2, y * 0.4) - 0.5) * 0.08;

  function build() {
    const legs = layer(), waist = layer(), metal = layer();

    const shape = blob([[54, 28, 1], [110, 28, 1], [115, 52], [114, 98], [117, 146, 1], [90, 149, 1], [86, 100], [82, 66], [78, 100], [74, 149, 1], [47, 146, 1], [50, 98], [49, 52]]);
    const crease1c = folds([
          [[82, 62], [71, 54], [58, 54]], [[82, 62], [93, 54], [106, 56]], [[80, 72], [72, 70], [66, 76]], [[84, 74], [92, 72], [98, 80]],
          [[49, 138], [60, 133], [74, 140]], [[90, 140], [104, 133], [116, 139]], [[52, 96], [60, 99], [68, 95]], [[97, 95], [104, 99], [113, 97]]], 5, 0.2);
    paint(legs, shape, INK, {
      r: 13, base: 0.5, g: 0.34,
      fn: (x, y) => {
        // 折り目の稜線
        const c = x < 82 ? 63.5 - (y - 28) * 0.025 : 100.5 + (y - 28) * 0.025;
        let v = wool(x, y);
        if (y > 44) {
          const d = x - c;
          if (d >= -5 && d < 0) v += 0.2 * (1 + d / 5);
          else if (d >= 0 && d < 5) v -= 0.17 * (1 - d / 5);
        }
        return v + crease1c(x, y);
      }
    });
    // ポケット口と前立て
    curve(legs, [[60, 32], [57, 46], [51, 56]], INK[0], 2);
    curve(legs, [[104, 32], [107, 46], [113, 56]], INK[0], 2);
    curve(legs, [[62, 32], [59, 47], [52, 58]], INK[7], 1, { on: true });
    curve(legs, [[102, 32], [105, 47], [112, 58]], INK[6], 1, { on: true });
    curve(legs, [[87, 32], [88, 52], [82, 62]], INK[6], 1, { dash: [3, 2], on: true });
    stroke(legs, [[82, 32], [82, 66]], INK[1], 1);
    // すその折り返し
    stroke(legs, [[49, 141], [73, 144]], INK[6], 1, { dash: [3, 2], on: true });
    stroke(legs, [[91, 144], [115, 141]], INK[6], 1, { dash: [3, 2], on: true });

    // 腰と茶色のベルト
    paint(waist, poly([[55, 14], [109, 14], [111, 33], [53, 33]]), INK, { r: 5, base: 0.5, fn: wool });
    stroke(waist, [[56, 16], [108, 16]], INK[6], 1);
    paint(waist, poly([[52, 18], [112, 18], [113, 33], [51, 33]]), HIDE, { r: 5, base: 0.62, cast: 2, fn: (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.2 });
    stroke(waist, [[55, 20], [109, 20]], HIDE[6], 1, { dash: [3, 2] });
    stroke(waist, [[55, 30], [109, 30]], HIDE[6], 1, { dash: [3, 2] });
    for (const x of [99, 104]) { fill(waist, oval(x, 25, 1.4, 1.4), HIDE[0]); dot(waist, x, 26, HIDE[6]); }
    for (const x of [60, 96, 108]) {
      paint(waist, poly([[x - 1, 16], [x + 2, 16], [x + 2, 36], [x - 1, 36]]), INK, { r: 2, base: 0.56, cast: 1 });
    }
    paint(waist, oval(82, 35, 2.8, 2.8), INK, { r: 3, base: 0.7 });

    // バックル
    paint(metal, cut(blob([[71, 15, 1], [90, 14], [93, 25], [90, 36], [71, 35, 1], [70, 25]]),
      poly([[76, 21], [86, 21], [86, 29], [76, 29]])), GILT, { r: 4, base: 0.62, cast: 2 });
    stroke(metal, [[72, 25], [85, 25]], GILT[0], 4);
    stroke(metal, [[72, 25], [84, 25]], GILT[4], 2);
    stroke(metal, [[73, 18], [87, 17]], GILT[6], 1);
    return { legs: pack(legs), waist: pack(waist), metal: pack(metal) };
  }

  function scene(t, p) {
    const bob = Math.round(wv(t, 24));
    const sway = y => wv(t, 48) * 3 * clamp((y - 55) / 90, 0, 1);
    bend(p.legs, sway, (x, y) => wv(t, 24, x < 82 ? 0 : PI) * 1.2 * clamp((y - 120) / 25, 0, 1));
    put(p.waist, 0, bob);
    put(p.metal, 0, bob);
    gleam(p.metal, 60 + (t % 24) * 4, 5, 0.7, 0, bob);
    gleam(p.legs, -40 + t * 7, 8, 0.1);
    return () => {
      twinkle(t, 2, 72, 17 + bob);
      twinkle(t, 26, 91, 32 + bob);
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_black_pants_hi;
},
function(){
const cloth_red_dress_hi = (() => {
  // 赤いワンピース　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function cut(a, b) { return a.map((v, i) => (v && !b[i] ? 1 : 0)); }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * N + dx, I = s.i, C = s.c;
    for (let k = 0; k < I.length; k++) stage[I[k] + d] = C[k];
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  function gleam(s, pos, wide, k, dx = 0, dy = 0, slope = 0.6) {
    for (let n = 0; n < s.i.length; n++) {
      const i = s.i[n], d = (i % N) + ((i / N) | 0) * slope - pos;
      if (d < 0 || d >= wide) continue;
      const j = i + dy * N + dx;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d >= wide - 2 ? k * 0.5 : k);
    }
  }
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const CRIMSON = tones("360414 58081c 7e0e24 a4142a c41c2e de2c32 ee443c fa6a4e ff9872 ffc8a4");
  const SHADOW = tones("24020e 3a0616 540a1e 700e26 8a142c");
  const SASH = tones("8480ac b0aed0 d6d8ec eef0fa ffffff");
  const GILT = tones("5c3604 946008 c8900e ecbc28 ffdc58 fff2a0 fffde4");
  const satin = (x, y) => (noise(x * 0.35, y * 0.12) - 0.5) * 0.08;

  function build() {
    const under = layer(), skirt = layer(), top = layer();

    // 裏側のすそ
    paint(under, blob([[48, 124], [82, 118], [116, 124], [136, 142, 1], [112, 147], [94, 141], [82, 148], [70, 141], [52, 147], [28, 142, 1]]), SHADOW, { r: 8 });

    const flare = blob([[67, 74, 1], [97, 74, 1], [107, 92], [120, 114], [138, 139, 1], [128, 143], [117, 139], [105, 148], [93, 141], [82, 150], [71, 141], [59, 148], [47, 139], [36, 143], [26, 139, 1], [44, 114], [57, 92]]);
    const creases = folds([
      [[70, 82], [58, 108], [44, 140]], [[75, 84], [68, 114], [62, 144]], [[81, 82], [80, 110], [76, 146]],
      [[85, 84], [90, 114], [94, 142]], [[91, 82], [100, 108], [106, 146]], [[95, 80], [110, 106], [124, 140]]], 7, 0.24);
    paint(skirt, flare, CRIMSON, {
      r: 14, base: 0.56, g: 0.34,
      fn: (x, y) => satin(x, y) + creases(x, y) + Math.sin(Math.atan2(x - 82, y - 40) * 15) * 0.17 * clamp((y - 82) / 30, 0, 1)
    });
    curve(skirt, [[29, 138], [36, 140], [47, 136], [59, 145], [71, 138], [82, 147], [93, 138], [105, 145], [117, 136], [128, 140], [135, 137]], CRIMSON[7], 1, { on: true });

    // 身ごろ
    const crease1c = folds([
        [[62, 50], [69, 56], [74, 53]], [[102, 50], [95, 56], [90, 53]],
        [[74, 76], [73, 66], [71, 58]], [[90, 76], [91, 66], [93, 58]], [[82, 48], [82, 60], [82, 72]]], 5, 0.18);
    paint(top, blob([[62, 22, 1], [70, 18, 1], [72, 30], [76, 39], [82, 42], [88, 39], [92, 30], [94, 18, 1], [102, 22, 1], [99, 38], [106, 50], [101, 64], [97, 78, 1], [67, 78, 1], [63, 64], [58, 50], [65, 38]]), CRIMSON, {
      r: 13, base: 0.58,
      fn: (x, y) => satin(x, y) + crease1c(x, y)
    });
    // 襟ぐりと袖ぐりの縁
    curve(top, [[71, 21], [73, 32], [77, 39], [82, 41], [87, 39], [91, 32], [93, 21]], CRIMSON[8], 2);
    curve(top, [[62, 24], [64, 38], [59, 49]], CRIMSON[7], 1);
    curve(top, [[102, 24], [100, 38], [105, 49]], CRIMSON[2], 1);
    curve(top, [[73, 35], [77, 42], [82, 45], [87, 42], [91, 35]], CRIMSON[2], 1, { dash: [2, 2] });

    // 白い細ベルト
    paint(top, blob([[66, 72, 1], [82, 74], [98, 72, 1], [100, 82, 1], [82, 84], [64, 82, 1]]), SASH, { r: 4, base: 0.62, cast: 3, line: CRIMSON[0] });
    stroke(top, [[68, 77], [96, 77]], SASH[1], 1, { dash: [2, 2] });
    paint(top, cut(poly([[75, 70], [89, 70], [89, 86], [75, 86]]), poly([[79, 74], [85, 74], [85, 82], [79, 82]])), GILT, { r: 3, base: 0.62, cast: 2, line: CRIMSON[0] });
    stroke(top, [[79, 78], [87, 78]], GILT[5], 2);
    return { under: pack(under), skirt: pack(skirt), top: pack(top) };
  }

  function scene(t, p) {
    const bob = Math.round(wv(t, 24));
    const sway = y => wv(t, 48) * 5 * Math.pow(clamp((y - 80) / 68, 0, 1), 2);
    const ripple = (x, y) => wv(t, 24, x / 10.5) * 2.4 * clamp((y - 96) / 44, 0, 1);
    bend(p.under, y => sway(y) * 0.7, (x, y) => wv(t, 24, x / 10.5 + 2.2) * 1.6);
    bend(p.skirt, sway, ripple);
    put(p.top, 0, bob);
    gleam(p.skirt, -20 + t * 7, 6, 0.16);
    return () => {
      twinkle(t, 8, 76, 72 + bob);
      twinkle(t, 27, 66, 28 + bob, "ffd0d8", "a4142a");
      twinkle(t, 37, 112, 112, "ffd0d8", "a4142a");
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_red_dress_hi;
},
function(){
const cloth_blue_cap_hi = (() => {
  // 青いキャップ帽　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function oval(cx, cy, rx, ry, a = 0) {
    const m = new Uint8Array(NN), R = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
        if (u * u + v * v <= 1) m[y * N + x] = 1;
      }
    }
    return m;
  }
  function cut(a, b) { return a.map((v, i) => (v && !b[i] ? 1 : 0)); }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  function gleam(s, pos, wide, k, dx = 0, dy = 0, slope = 0.6) {
    for (let n = 0; n < s.i.length; n++) {
      const i = s.i[n], d = (i % N) + ((i / N) | 0) * slope - pos;
      if (d < 0 || d >= wide) continue;
      const j = i + dy * N + dx;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d >= wide - 2 ? k * 0.5 : k);
    }
  }
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const ROYAL = tones("0a1048 111c68 192c90 223eb2 2c54d0 3c6ee8 5a90f8 86b6ff b4d6ff e0f0ff");
  const UNDER = tones("070b30 0c1248 141e64 1c2c82 26409e");
  const CHALK = tones("6c74a8 a0a8cc ccd2ea eef0fc ffffff");
  const weave = (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.04 : 0.025) + (noise(x * 0.4, y * 0.4) - 0.5) * 0.06;

  function build() {
    const crown = layer(), brim = layer();

    // 後ろの開き口と調整ベルト
    paint(crown, blob([[27, 94], [31, 82], [42, 80], [50, 90], [52, 106, 1], [30, 104, 1]]), UNDER, { r: 6, base: 0.3 });

    // 頭の部分
    const dome = cut(
      blob([[27, 102, 1], [24, 80], [31, 58], [47, 41], [70, 30], [93, 31], [111, 43], [123, 63], [128, 86], [126, 99, 1], [96, 106], [66, 108], [51, 108, 1], [49, 90], [40, 85], [31, 90]]),
      oval(20, 110, 10, 10));
    paint(crown, dome, ROYAL, { r: 34, h: 0.85, base: 0.5, k: 0.9, g: 0.22, fn: weave });
    // パネルの縫い目
    const seams = [
      [[80, 32], [60, 45], [49, 64], [47, 84]],
      [[80, 32], [96, 48], [106, 70], [110, 101]],
      [[80, 32], [79, 52], [74, 76], [68, 106]],
      [[80, 32], [46, 52], [32, 72], [27, 92]],
      [[80, 32], [106, 42], [120, 64], [125, 90]]];
    for (const p of seams) {
      curve(crown, p, ROYAL[2], 1, { on: true });
      curve(crown, p.map(q => [q[0] + 2, q[1]]), ROYAL[7], 1, { dash: [2, 2], on: true });
    }
    curve(crown, [[31, 90], [40, 85], [49, 90], [51, 106]], ROYAL[6], 2, { on: true });
    // 通気穴
    for (const [x, y] of [[62, 58], [41, 68], [102, 49]]) {
      paint(crown, oval(x, y, 3.4, 3.4), ROYAL, { r: 2, base: 0.7 });
      fill(crown, oval(x, y, 1.6, 1.6), ROYAL[0]);
    }
    // ベルトと留め具
    paint(crown, poly([[28, 95], [51, 98], [51, 104], [29, 102]]), ROYAL, { r: 3, base: 0.46 });
    for (const x of [34, 39, 44]) dot(crown, x, x < 40 ? 99 : 100, CHALK[3]);
    // 天ボタン
    paint(crown, blob([[72, 33, 1], [74, 27], [80, 25], [86, 27], [89, 34, 1], [80, 36]]), ROYAL, { r: 5, base: 0.6 });
    // 正面の星ワッペン
    paint(crown, oval(91, 71, 14, 15, -0.18), CHALK, { r: 7, base: 0.66, cast: 3, line: ROYAL[1] });
    const star5 = [];
    for (let i = 0; i < 10; i++) {
      const a = -PI / 2 - 0.12 + i * PI / 5, r = i % 2 ? 4.6 : 10.5;
      star5.push([91 + Math.cos(a) * r * 0.95, 71.5 + Math.sin(a) * r]);
    }
    paint(crown, poly(star5), ROYAL, { r: 4, base: 0.56 });

    // つば裏
    paint(brim, blob([[60, 107, 1], [92, 112], [124, 110], [150, 106, 1], [148, 116], [134, 126], [114, 128], [88, 122], [68, 115]]), UNDER, { r: 6, base: 0.46 });
    // つば表
    const crease1c = folds([[[58, 104], [90, 100], [126, 97]]], 6, 0.12);
    paint(brim, blob([[50, 106, 1], [78, 101], [104, 94], [126, 92], [143, 98], [152, 108, 1], [141, 117], [118, 119], [90, 116], [66, 111]]), ROYAL,
      { r: 9, h: 0.5, base: 0.62, g: 0.3, cast: 3, fn: (x, y) => weave(x, y) + crease1c(x, y) });
    // 白いライン
    curve(brim, [[62, 108], [90, 111], [118, 113], [139, 111], [148, 107]], CHALK[1], 4, { on: true });
    curve(brim, [[62, 107], [90, 110], [118, 112], [139, 110], [148, 106]], CHALK[4], 2, { on: true });
    curve(brim, [[68, 104], [96, 105], [122, 106], [140, 104]], CHALK[3], 2, { on: true });
    curve(brim, [[74, 101], [100, 99], [124, 99], [140, 102]], ROYAL[8], 1, { dash: [3, 2], on: true });
    // 付け根
    curve(brim, [[50, 105], [68, 106], [96, 103], [126, 96]], ROYAL[1], 1);
    return { crown: pack(crown), brim: pack(brim) };
  }

  function scene(t, p) {
    const tilt = wv(t, 48) * 0.06;
    const hop = -Math.round(Math.abs(wv(t, 48)) * 4) + 2;
    const fy = x => (x - 86) * tilt + hop;
    bend(p.crown, null, fy);
    bend(p.brim, null, fy);
    const pos = -40 + (t % 24) * 11;
    gleam(p.crown, pos, 9, 0.24, 0, hop);
    gleam(p.brim, pos + 12, 7, 0.24, 0, hop);
    return () => {
      twinkle(t, 7, 52, 52 + fy(52), "c8e4ff", "2444ba");
      twinkle(t, 31, 134, 99 + fy(134), "c8e4ff", "2444ba");
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_blue_cap_hi;
},
function(){
const cloth_white_sneakers_hi = (() => {
  // 白いスニーカー　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function oval(cx, cy, rx, ry, a = 0) {
    const m = new Uint8Array(NN), R = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
        if (u * u + v * v <= 1) m[y * N + x] = 1;
      }
    }
    return m;
  }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  function gleam(s, pos, wide, k, dx = 0, dy = 0, slope = 0.6) {
    for (let n = 0; n < s.i.length; n++) {
      const i = s.i[n], d = (i % N) + ((i / N) | 0) * slope - pos;
      if (d < 0 || d >= wide) continue;
      const j = i + dy * N + dx;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d >= wide - 2 ? k * 0.5 : k);
    }
  }
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const LEATHER = tones("7c80ac 989cc4 b4b8da cdd0ea e2e4f6 f0f2fc fafbff ffffff");
  const AQUA = tones("1c5c94 2c7cb4 44a0d4 66c2ea 94dcf8 c4f0ff");
  const RUBBER = tones("5c608c 787ca8 9a9ec2 babeda d8dbee eef0fa");
  const LINING = tones("282c50 3a4068 50588a 6a74a6");
  const THREAD = hue("989cc4"), EDGE = hue("5c5c8c");
  const grain = (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.05;

  // つま先が右向きの靴1足。lx,ly は靴の中の座標
  function shoe(ox, oy, shade) {
    const g = layer();
    const P = list => list.map(q => [ox + q[0] * 1.16, oy + q[1] * 1.16, q[2]]);
    const B = p => blob(P(p));

    // 靴底
    paint(g, B([[3, 38, 1], [30, 40], [62, 39], [88, 34], [97, 39, 1], [95, 46], [86, 51], [50, 53], [14, 52], [5, 49], [2, 44]]), RUBBER, { r: 6, base: 0.6 - shade });
    paint(g, B([[6, 47, 1], [50, 48], [94, 44, 1], [86, 51], [50, 53], [14, 52], [7, 50]]), AQUA, { r: 3, base: 0.5 - shade });
    for (let x = 12; x < 86; x += 7) stroke(g, P([[x, 49], [x - 1, 52]]), AQUA[0], 1);
    curve(g, P([[5, 42], [40, 44], [70, 43], [95, 39]]), RUBBER[1], 1, { dash: [4, 2], on: true });

    // 甲
    const crease1c = folds([P([[54, 22], [62, 30], [60, 37]])], 4, 0.14);
    paint(g, B([[5, 39, 1], [2, 26], [5, 11, 1], [13, 7], [21, 13], [31, 11], [37, 4], [48, 6], [56, 17], [72, 23], [89, 28], [96, 38, 1], [64, 41], [30, 42]]), LEATHER,
      { r: 13, base: 0.62 - shade, cast: 2, line: EDGE, fn: (x, y) => grain(x, y) + crease1c(x, y) });
    // 履き口
    paint(g, B([[7, 10, 1], [14, 8], [21, 14], [31, 12, 1], [29, 19], [19, 21], [10, 17]]), LINING, { r: 5, base: 0.4, k: -0.4, line: EDGE });
    curve(g, P([[7, 10], [13, 16], [20, 20], [28, 19], [31, 13]]), LEATHER[7], 3);
    curve(g, P([[7, 13], [13, 19], [20, 23], [29, 22], [33, 14]]), THREAD, 1, { dash: [2, 2] });
    // ベロ
    paint(g, B([[30, 12, 1], [36, 1], [43, -1], [49, 5], [52, 14, 1], [42, 16]]), LEATHER, { r: 6, base: 0.66 - shade, line: EDGE });
    stroke(g, P([[39, 4], [45, 5]]), AQUA[2], 3);
    // かかとの水色
    paint(g, B([[3, 20, 1], [10, 19], [18, 26], [20, 40, 1], [6, 40, 1], [3, 30]]), AQUA, { r: 6, base: 0.66 - shade, cast: 2 });
    curve(g, P([[6, 23], [15, 29], [17, 38]]), AQUA[5], 1, { dash: [3, 2], on: true });
    // つま先の補強と穴
    paint(g, B([[66, 40, 1], [70, 29], [76, 25], [89, 29], [96, 38, 1], [82, 41]]), LEATHER, { r: 8, base: 0.66 - shade, line: THREAD });
    curve(g, P([[70, 38], [73, 31], [79, 28], [87, 31]]), THREAD, 1, { dash: [2, 2], on: true });
    for (const [x, y] of [[77, 32], [81, 33], [85, 34], [79, 36], [83, 37]]) {
      const q = P([[x, y]])[0];
      dot(g, q[0], q[1], LEATHER[0]); dot(g, q[0], q[1] + 1, LEATHER[7]);
    }
    // 水色のライン
    curve(g, P([[17, 31], [34, 35], [50, 32], [68, 24]]), AQUA[1], 5, { on: true });
    curve(g, P([[17, 30], [34, 34], [50, 31], [68, 23]]), AQUA[3], 3, { on: true });
    curve(g, P([[18, 29], [34, 33], [50, 30], [67, 22]]), AQUA[5], 1, { on: true });
    curve(g, P([[22, 37], [40, 39], [58, 35]]), AQUA[2], 2, { on: true });
    // 靴ひもと穴
    paint(g, B([[38, 12, 1], [48, 11], [66, 22, 1], [62, 27], [48, 22], [36, 17]]), LEATHER, { r: 4, base: 0.5 - shade, line: THREAD });
    for (let k = 0; k < 4; k++) {
      const x = 39 + k * 6.6, y = 17 + k * 2.9;
      for (const [px, py] of [[x, y], [x + 5, y - 5]]) {
        const q = P([[px, py]])[0];
        fill(g, oval(q[0], q[1], 1.8, 1.8), EDGE);
      }
      stroke(g, P([[x, y], [x + 5.5, y - 5]]), EDGE, 4);
      stroke(g, P([[x, y], [x + 5.5, y - 5]]), LEATHER[6], 2);
    }
    // 蝶結び
    curve(g, P([[46, 9], [38, 3], [40, -1], [46, 2], [48, 9]]), EDGE, 4);
    curve(g, P([[49, 9], [54, 1], [59, 2], [56, 7], [49, 10]]), EDGE, 4);
    curve(g, P([[46, 9], [38, 3], [40, -1], [46, 2], [48, 9]]), WHITE, 2);
    curve(g, P([[49, 9], [54, 1], [59, 2], [56, 7], [49, 10]]), WHITE, 2);
    paint(g, oval(ox + 48 * 1.16, oy + 9.5 * 1.16, 3.4, 3), LEATHER, { r: 3, base: 0.7, line: EDGE });
    return g;
  }

  function build() {
    return { back: pack(shoe(16, 24, 0.07)), front: pack(shoe(36, 84, 0)) };
  }

  // 交互にトントンと弾む
  function step(s, t, phase, cx) {
    const up = Math.max(0, wv(t, 24, phase));
    bend(s, null, x => -up * 8 - (x - cx) * up * 0.06);
    return up;
  }

  function scene(t, p) {
    const a = step(p.back, t, 0, 74);
    const b = step(p.front, t, PI, 94);
    gleam(p.front, -20 + t * 9, 7, 0.4, 0, -Math.round(b * 8));
    return () => {
      twinkle(t, 3, 116, 56 - Math.round(a * 8), "aee4ff", "2c7cb4");
      twinkle(t, 27, 136, 116 - Math.round(b * 8), "aee4ff", "2c7cb4");
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_white_sneakers_hi;
},
function(){
const cloth_brown_boots_hi = (() => {
  // 茶色のショートブーツ　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function oval(cx, cy, rx, ry, a = 0) {
    const m = new Uint8Array(NN), R = Math.max(rx, ry) + 1, c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry;
        if (u * u + v * v <= 1) m[y * N + x] = 1;
      }
    }
    return m;
  }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  function gleam(s, pos, wide, k, dx = 0, dy = 0, slope = 0.6) {
    for (let n = 0; n < s.i.length; n++) {
      const i = s.i[n], d = (i % N) + ((i / N) | 0) * slope - pos;
      if (d < 0 || d >= wide) continue;
      const j = i + dy * N + dx;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d >= wide - 2 ? k * 0.5 : k);
    }
  }
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const CAMEL = tones("2c0e06 4a1a08 6c2a0c 8e3e12 ae5818 ca7422 e09034 f2b052 fcce7c ffe8b4");
  const DARK = tones("1c0804 301006 481a0a 642810 823a18 a05424 bc7234");
  const SOLE = tones("100808 1e1010 30191a 462a24 604034 7a5844");
  const WELT = tones("6c3c14 985c24 c08438 dcaa58 f0cc80");
  const CREAM = tones("8a5c28 b8884c dcb478 f4d8a4 fff0cc");
  const BRASS = tones("5a3006 a06c10 d8a420 ffd848 fff4b0");
  const hide = (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.13 + (hash(x, y) > 0.94 ? -0.09 : 0);

  // つま先が右向きの編み上げブーツ1足
  function boot(ox, oy, k, shade) {
    const g = layer();
    const P = list => list.map(q => [ox + q[0] * k, oy + q[1] * k, q[2]]);
    const B = p => blob(P(p));
    const at = (x, y) => [ox + x * k, oy + y * k];

    // 靴底とかかと
    paint(g, B([[6, 78, 1], [50, 77], [82, 75, 1], [85, 81], [79, 86], [58, 87], [53, 83, 1], [34, 83, 1], [32, 90], [12, 90], [7, 86]]), SOLE, { r: 5, base: 0.56 - shade });
    for (const x of [13, 20, 27]) stroke(g, P([[x, 85], [x, 89]]), SOLE[0], 2);
    for (const x of [58, 65, 72]) stroke(g, P([[x, 83], [x, 86]]), SOLE[0], 2);

    // 本体
    const crease1c = folds([
        P([[10, 46], [22, 52], [34, 50]]), P([[12, 52], [20, 58], [32, 58]]), P([[46, 48], [50, 58], [48, 68]])], 4, 0.22);
    paint(g, B([[9, 10, 1], [26, 6], [43, 10, 1], [41, 30], [45, 44], [57, 52], [73, 58], [82, 67], [83, 75, 1], [48, 78], [9, 76, 1], [12, 56], [9, 34]]), CAMEL, {
      r: 17, base: 0.54 - shade, fn: (x, y) => hide(x, y) + crease1c(x, y)
    });
    // かかとの当て革
    paint(g, B([[10, 52, 1], [20, 55], [25, 64], [28, 76, 1], [9, 76, 1], [11, 62]]), DARK, { r: 7, base: 0.62 - shade, cast: 2, fn: hide });
    curve(g, P([[13, 56], [21, 59], [24, 68], [25, 74]]), CAMEL[8], 1, { dash: [3, 2], on: true });
    // つま先の切り替え
    curve(g, P([[61, 54], [59, 64], [64, 75]]), CAMEL[1], 2, { on: true });
    curve(g, P([[64, 55], [62, 64], [67, 74]]), CAMEL[8], 1, { dash: [3, 2], on: true });
    curve(g, P([[27, 74], [44, 68], [52, 56], [50, 46]]), CAMEL[8], 1, { dash: [3, 2], on: true });

    // 縫い付けの細帯
    paint(g, B([[7, 73, 1], [48, 75], [83, 72, 1], [85, 77, 1], [50, 80], [7, 79, 1]]), WELT, { r: 3, base: 0.6 - shade });
    stroke(g, P([[9, 76], [48, 77], [83, 75]]), WELT[0], 1, { dash: [2, 2] });

    // はき口のクッション
    paint(g, B([[7, 7], [25, 2], [45, 7, 1], [44, 15], [26, 12], [8, 17, 1]]), DARK, { r: 6, base: 0.6 - shade, cast: 2, fn: hide });
    paint(g, B([[11, 7], [25, 4], [40, 8], [26, 10]]), SOLE, { r: 4, base: 0.2, k: -0.4 });
    // かかとのつまみ
    curve(g, P([[10, 9], [6, 2], [12, -1], [15, 5]]), DARK[1], 4);
    curve(g, P([[10, 9], [6, 2], [12, -1], [15, 5]]), DARK[5], 2);

    // ひも合わせと金のハトメ
    paint(g, B([[30, 12, 1], [43, 11, 1], [42, 30], [47, 43], [62, 54, 1], [54, 58], [38, 47], [30, 30]]), CAMEL, { r: 5, base: 0.66 - shade, line: CAMEL[1], cast: 2, fn: hide });
    curve(g, P([[32, 14], [33, 30], [40, 45], [54, 55]]), CAMEL[8], 1, { dash: [2, 2], on: true });
    const holes = [[[33, 18], [41, 17]], [[34, 26], [41, 26]], [[36, 34], [44, 35]], [[39, 42], [49, 43]], [[46, 49], [56, 50]]];
    for (let i = 0; i < holes.length - 1; i++) {
      for (const p of [[holes[i][0], holes[i + 1][1]], [holes[i][1], holes[i + 1][0]]]) {
        stroke(g, P(p), CAMEL[0], 4);
        stroke(g, P(p), CREAM[2], 2);
        stroke(g, P(p).map(q => [q[0], q[1] - 1]), CREAM[4], 1);
      }
    }
    for (const pair of holes) {
      for (const [x, y] of pair) {
        const q = at(x, y);
        paint(g, oval(q[0], q[1], 2.8, 2.8), BRASS, { r: 2.5, line: CAMEL[0] });
        dot(g, q[0], q[1], CAMEL[0]);
      }
    }
    return g;
  }

  function build() {
    return { back: pack(boot(20, 20, 1.08, 0.08)), front: pack(boot(55, 50, 1.1, 0)) };
  }

  // 蝶結びのひも
  function bow(x, y, t, phase) {
    const s = wv(t, 24, phase) * 2.2;
    const lines = [
      [[x, y], [x - 9, y - 7 + s * 0.5], [x - 11, y - 1 + s], [x - 2, y + 1]],
      [[x, y], [x + 7, y - 8 - s * 0.5], [x + 11, y - 4 - s * 0.5], [x + 2, y + 1]],
      [[x, y + 1], [x - 3 + s * 0.6, y + 9], [x - 7 + s, y + 16]],
      [[x + 1, y + 1], [x + 7 + s * 0.6, y + 7], [x + 8 + s, y + 14]]];
    for (const p of lines) curve(stage, p, CAMEL[0], 4);
    for (const p of lines) curve(stage, p, CREAM[3], 2);
    for (const p of lines.slice(2)) {
      const end = p[p.length - 1];
      stroke(stage, [end, [end[0], end[1] + 3]], BRASS[3], 2);
    }
    stroke(stage, [[x - 1, y], [x + 2, y]], CREAM[4], 3);
  }

  function scene(t, p) {
    const rockA = y => wv(t, 48) * 1.8 * clamp((110 - y) / 90, 0, 1);
    const rockB = y => wv(t, 48, PI) * 1.8 * clamp((140 - y) / 90, 0, 1);
    const pos = -10 + t * 8;
    bend(p.back, rockA);
    gleam(p.back, pos, 8, 0.2);
    bow(Math.round(20 + 38 * 1.08 + rockA(38)), 38, t, 0);
    bend(p.front, rockB);
    gleam(p.front, pos + 40, 8, 0.24);
    bow(Math.round(55 + 38 * 1.1 + rockB(70)), 69, t, 1.6);
    return () => {
      twinkle(t, 9, 132, 119, "ffe9a8", "8e3e12");
      twinkle(t, 30, 97, 88, "ffe9a8", "8e3e12");
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_brown_boots_hi;
},
function(){
const cloth_yellow_socks_hi = (() => {
  // 黄色い靴下　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const stage = new Uint32Array(NN);
  const dist = new Float32Array(NN), bump = new Float32Array(NN);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI;

  // ---- 色と乱数 ----
  function hue(v) {
    const n = parseInt(v, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function tones(s) { return s.split(" ").map(hue); }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * k;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * k;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = hue("ffffff"), SHADE = hue("2a1238");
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t, period, phase = 0) { return Math.sin(t / period * PI * 2 + phase); }

  // ---- 形（マスク） ----
  function poly(p) {
    const m = new Uint8Array(NN);
    let top = N, bottom = 0;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.max(1, Math.floor(top)); y <= Math.min(N - 2, Math.ceil(bottom)); y++) {
      const c = y + 0.5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.5)); x < Math.min(N - 1, xs[k + 1] - 0.5); x++) m[y * N + x] = 1;
      }
    }
    return m;
  }
  // なめらかな曲線。3番目の値が1の点は角になる
  function smooth(p, closed, steps = 8) {
    const out = [], n = p.length, last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const b = p[i], c = p[(i + 1) % n];
      const a = b[2] || (!closed && i === 0) ? b : p[(i - 1 + n) % n];
      const d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const at = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([at(0), at(1)]);
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function blob(p) { return poly(smooth(p, true)); }
  function clip(a, b) { return a.map((v, i) => (v && b[i] ? 1 : 0)); }
  function layer() { return new Uint32Array(NN); }

  // ---- 塗り：縁からの距離で厚みを作り、左上の光で多階調にする ----
  function paint(g, m, col, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) dist[y * N + x] = m[y * N + x] ? 99 : 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
      }
    }
    const R = o.r || 7, H = R * (o.h === undefined ? 0.8 : o.h);
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x, d = Math.min(dist[i], R) / R;
        bump[i] = Math.sqrt(d * (2 - d)) * H;
      }
    }
    if (o.cast) {
      const c = o.cast;
      for (let y = y0; y <= Math.min(N - 2, y1 + c); y++) {
        for (let x = x0; x <= Math.min(N - 2, x1 + c); x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && m[i - c * N - c]) g[i] = mix(g[i], SHADE, 0.32);
        }
      }
    }
    const edge = o.line === undefined ? mix(col[0], SHADE, 0.5) : o.line;
    if (edge) {
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x;
          if (!m[i] && g[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) g[i] = edge;
        }
      }
    }
    const len = col.length;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.85 : o.k;
    const grad = o.g === undefined ? 0.28 : o.g, dz = o.dz === undefined ? 0.7 : o.dz;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!m[i]) continue;
        const gx = (bump[i - N + 1] + 2 * bump[i + 1] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - 1] - bump[i + N - 1]) / 8;
        const gy = (bump[i + N - 1] + 2 * bump[i + N] + bump[i + N + 1] - bump[i - N - 1] - 2 * bump[i - N] - bump[i - N + 1]) / 8;
        const lam = (0.48 * gx + 0.62 * gy + 0.62) / Math.sqrt(gx * gx + gy * gy + 1);
        let v = base + (lam - 0.62) * k + (0.5 - (x - x0) / (x1 - x0 + 1) * 0.45 - (y - y0) / (y1 - y0 + 1) * 0.55) * grad;
        if (o.fn) v += o.fn(x, y, dist[i]);
        v += ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dz / len;
        g[i] = col[clamp(Math.floor(v * len), 0, len - 1)];
      }
    }
  }

  // ---- 線と点 ----
  function dot(g, x, y, c, on) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!on || g[y * N + x]) g[y * N + x] = c;
  }
  // o.dash=[線,間]　o.on=下地のある画素だけ
  function stroke(g, p, c, w = 1, o = {}) {
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L * 2) || 1;
      for (let s = 0; s <= n; s++) {
        if (o.dash && (run + L * s / n) % (o.dash[0] + o.dash[1]) >= o.dash[0]) continue;
        const X = Math.round(ax + (bx - ax) * s / n - w / 2), Y = Math.round(ay + (by - ay) * s / n - w / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) dot(g, X + k, Y + j, c, o.on);
      }
      run += L;
    }
  }
  function curve(g, p, c, w, o) { stroke(g, smooth(p, false), c, w, o); }
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする
  function folds(list, w = 5, k = 0.22) {
    const segs = [];
    for (const p of list) {
      const q = smooth(p, false, 4), n = q.length - 1;
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[i + 1];
        segs.push([a[0], a[1], b[0], b[1], i / n, (i + 1) / n,
          Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w]);
      }
    }
    return (x, y) => {
      let best = w, v = 0;
      for (const s of segs) {
        if (x < s[6] || x > s[7] || y < s[8] || y > s[9]) continue;
        const dx = s[2] - s[0], dy = s[3] - s[1];
        const t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= best) continue;
        best = d;
        const taper = Math.min(1, Math.sin(PI * (s[4] + (s[5] - s[4]) * t)) * 1.6 + 0.15);
        v = (dx * ey - dy * ex > 0 ? -1 : 0.75) * (1 - d / w) * k * taper;
      }
      return v;
    };
  }

  // ---- 合成と動き ----
  function pack(g) {
    const idx = [], col = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0;
      idx.push(i); col.push(g[i]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { g, i: Int32Array.from(idx), c: Uint32Array.from(col), x0, y0, x1, y1 };
  }
  // fx(y)=行ごとの横ずれ、fy(x,y)=縦ずれ。逆引きなので隙間が出ない
  function bend(s, fx, fy) {
    for (let y = Math.max(2, s.y0 - 10); y <= Math.min(N - 3, s.y1 + 10); y++) {
      const dx = fx ? Math.round(fx(y)) : 0;
      for (let x = Math.max(2, s.x0 - 10); x <= Math.min(N - 3, s.x1 + 10); x++) {
        const u = x - dx, v = y - (fy ? Math.round(fy(u, y)) : 0);
        if (u < 0 || u >= N || v < 0 || v >= N) continue;
        const c = s.g[v * N + u];
        if (c) stage[y * N + x] = c;
      }
    }
  }
  // 斜めの光が面の上を通り過ぎる
  function gleam(s, pos, wide, k, dx = 0, dy = 0, slope = 0.6) {
    for (let n = 0; n < s.i.length; n++) {
      const i = s.i[n], d = (i % N) + ((i / N) | 0) * slope - pos;
      if (d < 0 || d >= wide) continue;
      const j = i + dy * N + dx;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d >= wide - 2 ? k * 0.5 : k);
    }
  }
  // 外周の輪郭（下側は2画素）を付けて画面へ
  function finish() {
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = stage[i];
        if (!c) {
          const n = stage[i - N] || stage[i - 1] || stage[i + 1] || stage[i + N] || (y > 1 ? stage[i - 2 * N] : 0);
          if (n) c = (0xff000000 | ((30 + (n >>> 16 & 255) * 0.2) << 16) | ((12 + (n >>> 8 & 255) * 0.14) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
        }
        screen[i] = c;
      }
    }
  }
  function star(x, y, r, tip = "ffe66d", rim = "a8621c") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let d = 1; d <= r; d++) pts.push([d, 0], [-d, 0], [0, d], [0, -d]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const R = hue(rim), T = hue(tip);
    for (const [a, b] of pts) {
      dot(screen, x + a + 1, y + b, R); dot(screen, x + a - 1, y + b, R);
      dot(screen, x + a, y + b + 1, R); dot(screen, x + a, y + b - 1, R);
    }
    for (const [a, b] of pts) dot(screen, x + a, y + b, Math.abs(a) + Math.abs(b) > r * 0.5 ? T : WHITE);
  }
  function twinkle(t, at, x, y, tip, rim) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 5, 6, 6, 5, 3, 2, 1][d], tip, rim);
  }

  const MUSTARD = tones("4e2602 703c04 945406 b86e08 d4880c e8a212 f6bc20 ffd23c ffe268 fff2a4");
  const AMBER = tones("401a02 5e2a04 7e3e06 9e5408 bc6c0c d88414 ec9c24 f8b844");
  const STRIPE = tones("8c789c b4a4bc d8ccd8 f2ecf0 fffcf6 ffffff");
  // 縦リブと編み目
  const knit = (x, y) => {
    const c = x % 5;
    return (c === 0 ? -0.15 : c === 2 ? 0.09 : 0) + ((y + (c < 3 ? c : 4 - c)) % 4 === 0 ? -0.07 : 0.015) + (noise(x * 1.1, y * 1.1) - 0.5) * 0.08;
  };

  function sock(ox, oy, shade) {
    const g = layer();
    const P = list => list.map(q => [ox + q[0], oy + q[1], q[2]]);
    const B = p => blob(P(p));
    const shape = B([[3, 6, 1], [39, 4, 1], [40, 30], [40, 54], [48, 64], [66, 71], [81, 80], [86, 91], [81, 101], [68, 105], [46, 100], [24, 95], [10, 90], [3, 80], [4, 66], [6, 50], [4, 28]]);

    const crease1c = folds([
        P([[40, 54], [30, 64], [20, 66]]), P([[42, 60], [34, 72], [22, 74]]), P([[7, 52], [16, 55], [26, 52]])], 4, 0.2);
    paint(g, shape, MUSTARD, {
      r: 17, base: 0.54 - shade, fn: (x, y) => knit(x - ox, y - oy) + crease1c(x, y)
    });
    // かかととつま先
    paint(g, clip(shape, B([[-2, 66, 1], [10, 70], [20, 79], [22, 90], [18, 100], [-2, 100, 1]])), AMBER,
      { r: 10, base: 0.6 - shade, line: AMBER[1], fn: (x, y) => knit(x, y) * 0.7 });
    paint(g, clip(shape, B([[66, 62, 1], [62, 82], [64, 96], [72, 112], [100, 112, 1], [100, 62, 1]])), AMBER,
      { r: 10, base: 0.6 - shade, line: AMBER[1], fn: (x, y) => knit(x, y) * 0.7 });
    curve(g, P([[5, 68], [13, 73], [19, 81], [20, 92]]), AMBER[7], 1, { dash: [2, 2], on: true });
    curve(g, P([[69, 71], [65, 82], [67, 95], [70, 104]]), AMBER[7], 1, { dash: [2, 2], on: true });

    // 履き口のリブ
    const cuff = B([[1, 3, 1], [21, 0], [41, 1, 1], [42, 20, 1], [21, 22], [2, 22, 1]]);
    paint(g, cuff, MUSTARD, {
      r: 8, base: 0.6 - shade, cast: 2, line: MUSTARD[1],
      fn: (x, y) => { const c = (x - ox) % 4; return c === 0 ? -0.22 : c === 2 ? 0.14 : c === 1 ? 0.05 : -0.04; }
    });
    // 白い2本線
    for (const y of [27, 37]) {
      const band = clip(shape, B([[-2, y, 1], [21, y - 1], [46, y - 2, 1], [46, y + 4, 1], [21, y + 5], [-2, y + 6, 1]]));
      paint(g, band, STRIPE, { r: 6, base: 0.62 - shade, line: MUSTARD[2], fn: (x, yy) => knit(x - ox, yy - oy) * 0.6 });
    }
    // はき口の内側
    paint(g, B([[4, 5], [21, 2], [38, 4], [21, 8]]), AMBER, { r: 4, base: 0.24, k: -0.4, line: MUSTARD[8] });

    // ふわふわの毛羽
    const rim = [];
    for (let i = N; i < NN - N; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N]) && hash(i % N - ox, ((i / N) | 0) - oy) > 0.66) {
        rim.push([i, g[i - 1] || g[i + 1] || g[i - N] || g[i + N]]);
      }
    }
    for (const [i, c] of rim) g[i] = c;
    return g;
  }

  function build() {
    return { back: pack(sock(26, 14, 0.09)), front: pack(sock(55, 40, 0)) };
  }

  // つま先が交互にぴょこぴょこ持ち上がる
  function wiggle(s, t, phase, ox, oy) {
    const up = Math.max(0, wv(t, 24, phase));
    const hop = Math.round(Math.max(0, wv(t, 24, phase)) * 3);
    bend(s, null, (x, y) => -up * 9 * clamp((x - ox - 24) / 58, 0, 1) * clamp((y - oy - 40) / 22, 0, 1) - hop);
    return up;
  }

  function scene(t, p) {
    const a = wiggle(p.back, t, 0, 26, 14);
    const b = wiggle(p.front, t, PI, 55, 40);
    gleam(p.front, -20 + t * 9, 7, 0.22, 0, -Math.round(b * 3));
    return () => {
      twinkle(t, 4, 112, 90 - Math.round(a * 10), "fff6b0", "b86e08");
      twinkle(t, 28, 141, 118 - Math.round(b * 10), "fff6b0", "b86e08");
      twinkle(t, 16, 62, 50, "fff6b0", "b86e08");
    };
  }

  let parts = null;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!parts) parts = build();
    stage.fill(0);
    const after = scene(t, parts);
    finish();
    if (after) after();
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_yellow_socks_hi;
}
]);
