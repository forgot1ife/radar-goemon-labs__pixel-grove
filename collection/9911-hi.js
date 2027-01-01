window.pixelBatch("9911-hi",[
function(){
const stat_black_pen_hi = (() => {
  // 黒いゲルペン　12fps・48コマ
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
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする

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

  const ONYX = tones("07060c 0c0b14 12111c 1a1927 252436 343348 4a495e 6c6b82 a6a6bc f2f2ff");
  const GRIP = tones("0c0a14 161422 201e30 2c2a40 3c3a54 504e6a 6a6886");
  const CHROME = tones("262848 444870 686e98 929abc bcc2dc dee2f0 f6f8ff ffffff");
  // ペン先(22,142)から右上へ。s=軸に沿う長さ、u=軸の右下側への距離
  const R2 = Math.SQRT1_2;
  const at = (s, u) => [22 + (s + u) * R2, 142 + (u - s) * R2];
  const along = (x, y) => (x - 22 - (y - 142)) * R2;
  const across = (x, y) => (x - 22 + (y - 142)) * R2;

  // 斜めの円柱を1区間塗る
  function tube(g, col, s0, s1, r0, r1, extra) {
    const m = poly([at(s0, -r0), at(s1, -r1), at(s1, r1), at(s0, r0)]);
    paint(g, m, col, {
      r: 1, h: 0, k: 0, g: 0, base: 0,
      fn: (x, y) => {
        const s = along(x, y), r = r0 + (r1 - r0) * clamp((s - s0) / (s1 - s0), 0, 1), u = across(x, y) / r;
        let v = 0.08 + 0.62 * Math.pow(Math.max(0, Math.cos((u + 0.42) * 1.25)), 1.4);
        if (u > -0.62 && u < -0.34) v += 0.3;
        if (u > 0.74 && u < 0.94) v += 0.17;
        return v + (extra ? extra(s, u) : 0);
      }
    });
  }

  function build() {
    const pen = layer(), barrel = layer();

    // ボールと金属の円すい
    paint(pen, oval(at(2, 0)[0], at(2, 0)[1], 2.6, 2.6), CHROME, { r: 2.5 });
    tube(pen, CHROME, 3, 20, 2.2, 8);
    tube(pen, CHROME, 20, 26, 9, 9.5, s => (s % 3 < 1 ? -0.24 : 0));
    // ゴムグリップ
    tube(pen, GRIP, 26, 62, 11, 11, (s, u) => (s % 5 < 1.4 ? -0.28 : s % 5 < 2.6 ? 0.1 : 0) - (Math.abs(u) > 0.9 ? 0.08 : 0));
    tube(pen, CHROME, 62, 68, 11.5, 11.5, s => (Math.abs(s - 65) < 0.8 ? -0.3 : 0.04));
    // 胴
    tube(pen, ONYX, 68, 138, 11, 11);
    paint(barrel, poly([at(68, -11), at(138, -11), at(138, 11), at(68, 11)]), ONYX, { line: 0 });
    // 後端
    tube(pen, CHROME, 138, 143, 12, 12);
    tube(pen, ONYX, 143, 152, 11, 9);
    tube(pen, CHROME, 152, 163, 5.6, 5.6, s => (s % 4 < 1 ? -0.16 : 0.03));
    paint(pen, oval(at(163, 0)[0], at(163, 0)[1], 5.2, 5.2), CHROME, { r: 4, base: 0.62 });

    // 銀のクリップ
    const clipShape = poly([at(94, -17), at(99, -19), at(144, -18), at(147, -11), at(136, -11), at(135, -14), at(103, -14), at(101, -11.5), at(95, -12.5)]);
    paint(pen, clipShape, CHROME, { r: 3, base: 0.66, cast: 3, line: ONYX[0] });
    stroke(pen, [at(101, -17), at(141, -16.5)], CHROME[7], 1);
    paint(pen, oval(at(97, -14)[0], at(97, -14)[1], 3.6, 3.6), CHROME, { r: 3, base: 0.7, line: CHROME[0] });
    return { pen: pack(pen), barrel: pack(barrel) };
  }

  function scene(t, p) {
    const lean = wv(t, 48) * 0.05, bob = Math.round(wv(t, 24) * 1.4);
    const fy = x => (x - 80) * lean + bob;
    bend(p.pen, null, fy);
    // 胴をすべる反射
    const pos = (t % 24) * 7 + 56;
    for (let n = 0; n < p.barrel.i.length; n++) {
      const i = p.barrel.i[n], x = i % N, y = (i / N) | 0, d = along(x, y) - pos;
      if (d < 0 || d > 9) continue;
      const j = (y + Math.round(fy(x))) * N + x;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d > 7 ? 0.14 : 0.3);
    }
    const tip = at(1, 0);
    // 書き味を示すインクの点
    const ink = Math.floor(t / 4) % 12;
    for (let k = 0; k < Math.min(ink, 9); k++) {
      stroke(stage, [[34 + k * 5, 146 + Math.round(Math.sin(k * 1.3) * 3)], [39 + k * 5, 146 + Math.round(Math.sin((k + 1) * 1.3) * 3)]], GRIP[1], 2);
    }
    return () => {
      twinkle(t, 6, tip[0], tip[1] + fy(tip[0]), "bfe0ff", "444870");
      twinkle(t, 30, at(120, -8)[0], at(120, -8)[1] + fy(at(120, -8)[0]), "bfe0ff", "444870");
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
return stat_black_pen_hi;
},
function(){
const stat_pencil_yellow_hi = (() => {
  // 黄色い六角鉛筆　12fps・48コマ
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
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする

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

  const LEMON = tones("6c3400 924e00 b86c00 d88a00 f0a804 fcc410 ffda2c ffea58 fff490 fffccc");
  const CEDAR = tones("6a3a18 8a5228 ac6e3a c88a50 dea66a f0c488 fadcA8 ffefcf".toLowerCase());
  const LEAD = tones("121020 201e30 343246 504e66 767490 a8a6c0 e4e4f4");
  const SILVER = tones("2c2e50 4c5078 74789e 9ea4c4 c4cae0 e4e8f6 ffffff");
  const ERASER = tones("6c1438 942450 bc3c6a dc5886 f278a0 ff9cbc ffbed2 ffdee8");
  const R2 = Math.SQRT1_2;
  const at = (s, u) => [22 + (s + u) * R2, 142 + (u - s) * R2];
  const along = (x, y) => (x - 22 - (y - 142)) * R2;
  const across = (x, y) => (x - 22 + (y - 142)) * R2;
  // 六角軸の3面：上は明るく、中央は中間、下は影
  const facet = u => (u < -0.38 ? 0.78 : u < 0.38 ? 0.55 : 0.28);

  function build() {
    const g = layer(), body = layer();
    const flat = (m, col, fn) => paint(g, m, col, { r: 1, h: 0, k: 0, g: 0, base: 0, dz: 0.8, fn });

    // 削った木
    const wood = poly([at(13, -4.6), at(45, -14), at(45, 14), at(13, 4.6)]);
    flat(wood, CEDAR, (x, y) => {
      const s = along(x, y), u = across(x, y) / (4.6 + (s - 13) * 0.29);
      return 0.62 - u * 0.26 + Math.sin(u * 11 + noise(s * 0.2, u * 3) * 4) * 0.07 + (noise(s * 0.6, u * 9) - 0.5) * 0.14;
    });
    // 黒い芯
    flat(poly([at(0, 0), at(5, -2.4), at(15, -5), at(16, 0), at(15, 5), at(5, 2.4)]), LEAD,
      (x, y) => { const u = across(x, y) / 5; return 0.4 - u * 0.24 + (u > -0.6 && u < -0.2 ? 0.34 : 0); });

    // 黄色い六角軸（木との境目は山形）
    const shaft = poly([at(44, -14), at(136, -14), at(136, 14), at(44, 14), at(36, 9.5), at(44, 5), at(35, 0), at(44, -5), at(36, -9.5)]);
    flat(shaft, LEMON, (x, y) => facet(across(x, y) / 14) + (noise(along(x, y) * 0.07, across(x, y) * 0.9) - 0.5) * 0.08);
    paint(body, shaft, LEMON, { line: 0 });
    for (const u of [-5.4, 5.4]) {
      stroke(g, [at(41, u), at(134, u)], LEMON[2], 1);
      stroke(g, [at(41, u - 1.2), at(134, u - 1.2)], LEMON[8], 1);
    }
    stroke(g, [at(46, -10.5), at(132, -10.5)], LEMON[9], 2);

    // 銀の金具
    const ferrule = poly([at(134, -15), at(156, -15), at(156, 15), at(134, 15)]);
    flat(ferrule, SILVER, (x, y) => {
      const u = across(x, y) / 15, s = along(x, y) - 134;
      let v = 0.14 + 0.6 * Math.max(0, Math.cos((u + 0.42) * 1.2)) + (u > -0.6 && u < -0.36 ? 0.28 : 0) + (u > 0.76 ? 0.12 : 0);
      if ((s > 3 && s < 5) || (s > 7 && s < 9) || (s > 17 && s < 19)) v -= 0.28;
      if ((s > 5 && s < 6) || (s > 9 && s < 10) || (s > 19 && s < 20)) v += 0.2;
      return v;
    });
    for (const s of [147]) for (const u of [-6, 4]) {
      const q = at(s, u);
      fill(g, oval(q[0], q[1], 1.8, 1.8), SILVER[1]);
      dot(g, q[0], q[1] - 1, SILVER[6]);
    }

    // 消しゴム
    const rubber = poly(smooth([[...at(155, -14), 1], at(168, -13.6), at(174, -9), at(176, 0), at(174, 9), at(168, 13.6), [...at(155, 14), 1]], true));
    paint(g, rubber, ERASER, { r: 10, base: 0.56, line: SILVER[0], fn: (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.12 });
    return { all: pack(g), body: pack(body) };
  }

  function scene(t, p) {
    const lean = wv(t, 48) * 0.055, bob = Math.round(wv(t, 24) * 1.2);
    const fy = x => (x - 82) * lean + bob;
    bend(p.all, null, fy);
    const pos = (t % 24) * 8 + 20;
    for (let n = 0; n < p.body.i.length; n++) {
      const i = p.body.i[n], x = i % N, y = (i / N) | 0, d = along(x, y) - pos;
      if (d < 0 || d > 8) continue;
      const j = (y + Math.round(fy(x))) * N + x;
      if (stage[j]) stage[j] = mix(stage[j], WHITE, d < 2 || d > 6 ? 0.18 : 0.38);
    }
    const tip = at(3, -2), top = at(150, -9);
    return () => {
      twinkle(t, 5, tip[0], tip[1] + fy(tip[0]), "d8e4ff", "504e66");
      twinkle(t, 29, top[0], top[1] + fy(top[0]), "fff6b0", "4c5078");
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
return stat_pencil_yellow_hi;
},
function(){
const stat_white_eraser_hi = (() => {
  // 白い消しゴム　12fps・48コマ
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

  const RUBBER = tones("6c6894 8884ac a6a2c4 c2c0da d8d8ea eaeaf6 f8f8fe ffffff");
  const SLEEVE = tones("0a1a50 102874 183a98 2050bc 2c6adc 4286f0 66a8fc 98caff c8e6ff");
  const PAPER = tones("8c8cb4 b4b4d4 d6d8ec eef0fa ffffff");
  const chalk = (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? -0.08 : 0);

  function build() {
    const g = layer(), face = layer(), crumbs = layer();

    // 白いゴム本体（上・右・正面）
    paint(g, blob([[22, 74], [28, 67], [48, 48, 1], [56, 44], [140, 44, 1], [142, 46, 1], [119, 72, 1], [27, 74]]), RUBBER, { r: 4, base: 0.86, g: 0.16, fn: chalk });
    paint(g, poly([[116, 70], [142, 44], [143, 100], [117, 127]]), RUBBER, { r: 4, base: 0.34, g: 0.2, fn: chalk });
    const crease1s = folds([[[26, 112], [36, 108], [48, 114]], [[30, 82], [40, 86], [46, 82]]], 4, 0.1);
    paint(g, blob([[23, 73], [28, 69], [60, 69, 1], [119, 69, 1], [119, 127, 1], [60, 127, 1], [30, 127], [22, 119], [20, 98], [21, 80]]), RUBBER, {
      r: 10, base: 0.64, g: 0.24, fn: (x, y) => chalk(x, y) + crease1s(x, y)
    });
    stroke(g, [[28, 69], [54, 69]], RUBBER[3], 1);
    stroke(g, [[117, 72], [117, 125]], RUBBER[3], 1);
    // 使い込んだ角の削れ
    curve(g, [[23, 78], [29, 72], [48, 72]], WHITE, 2, { on: true });
    curve(g, [[25, 120], [31, 124], [44, 124]], RUBBER[2], 1, { on: true });

    // 青い紙スリーブ
    const top = poly([[55, 67], [81, 40], [143, 40], [121, 67]]);
    const side = poly([[121, 67], [143, 40], [146, 43], [146, 101], [121, 129]]);
    const front = poly([[55, 67], [121, 67], [121, 129], [55, 129]]);
    paint(g, top, SLEEVE, { r: 3, base: 0.74, g: 0.2, cast: 3 });
    paint(g, side, SLEEVE, { r: 3, base: 0.28, g: 0.2, line: SLEEVE[0] });
    paint(g, front, SLEEVE, { r: 5, base: 0.54, g: 0.3, line: SLEEVE[0], cast: 3 });
    stroke(g, [[56, 68], [120, 68]], SLEEVE[7], 2);
    stroke(g, [[83, 42], [141, 42]], SLEEVE[8], 1);
    stroke(g, [[121, 69], [121, 127]], SLEEVE[6], 1);
    // 白い帯
    paint(g, poly([[55, 102], [121, 102], [121, 113], [55, 113]]), PAPER, { r: 2, base: 0.76, line: SLEEVE[1] });
    paint(g, poly([[121, 102], [146, 75], [146, 85], [121, 113]]), PAPER, { r: 2, base: 0.4, line: SLEEVE[1] });
    fill(g, poly([[55, 117], [121, 117], [121, 120], [55, 120]]), PAPER[3]);
    fill(g, poly([[121, 117], [146, 89], [146, 92], [121, 120]]), PAPER[1]);
    // 丸いマークと山
    paint(g, oval(88, 85, 12, 12), PAPER, { r: 6, base: 0.72, line: SLEEVE[0], cast: 2 });
    fill(g, clip(oval(88, 85, 10, 10), poly([[74, 92], [84, 79], [89, 86], [93, 82], [102, 92], [102, 99], [74, 99]])), SLEEVE[4]);
    fill(g, poly([[81, 83], [84, 79], [87, 83], [84, 82]]), SLEEVE[7]);
    fill(g, oval(93, 79, 2.6, 2.6), hue("ffc828"));
    paint(face, front, SLEEVE, { line: 0 });

    // 消しかす
    for (const [x, y, a] of [[33, 138, 0.25], [48, 143, -0.6], [134, 137, -0.3]]) {
      const c = Math.cos(a), s = Math.sin(a);
      const p = [[x - 6 * c, y - 6 * s], [x - 1 * c + 3 * s, y - 1 * s - 3 * c], [x + 5 * c, y + 5 * s], [x + 2 * c - s, y + 2 * s + c]];
      curve(crumbs, p, RUBBER[1], 4);
      curve(crumbs, p, RUBBER[5], 2);
      dot(crumbs, x - 2, y - 1, RUBBER[7]);
    }
    // 小さな粒
    for (const [x, y] of [[58, 136], [64, 141], [40, 146], [126, 142], [142, 131]]) {
      paint(crumbs, oval(x, y, 2.4, 2), RUBBER, { r: 2, base: 0.7, line: RUBBER[1] });
    }
    return { g: pack(g), face: pack(face), crumbs: pack(crumbs) };
  }

  function scene(t, p) {
    const tip = wv(t, 24) * 4;
    const fx = y => tip * clamp((128 - y) / 80, 0, 1);
    bend(p.g, fx);
    put(p.crumbs, Math.round(wv(t, 24, -1.4)), 0);
    const pos = -30 + t * 9;
    gleam(p.face, pos + 40, 8, 0.3, Math.round(fx(98)));
    return () => {
      twinkle(t, 3, 28 + fx(72), 72, "cfe4ff", "5a5890");
      twinkle(t, 27, 141 + fx(45), 44, "cfe4ff", "2050bc");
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
return stat_white_eraser_hi;
},
function(){
const stat_glue_bottle_hi = (() => {
  // 液体のりボトル　12fps・48コマ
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

  const GLASS = tones("3c6c9c 5c90bc 82b2d6 a4cce8 c2e0f4 d8eefa ecf8ff ffffff");
  const HONEY = tones("6a3402 8c4a04 b06608 ce860a e8a814 f8c62c ffde50 ffee88 fff8c0");
  const ORANGE = tones("6a1c04 902c04 b84408 d85e0c f07c16 ff9a2c ffb850 ffd488 ffecc4");
  const PAPER = tones("9c94b0 c4bed4 e4e0ee f8f6fc ffffff");

  function build() {
    const glass = layer(), liquid = layer(), front = layer();
    const body = [[66, 57, 1], [98, 57, 1], [101, 63], [114, 70], [122, 84], [123, 110], [123, 130], [118, 143], [102, 148], [82, 149], [62, 148], [46, 143], [41, 130], [41, 110], [42, 84], [50, 70], [63, 63]];

    paint(glass, blob(body), GLASS, { r: 14, base: 0.72, k: 0.7, g: 0.16 });
    paint(liquid, blob([[70, 62], [94, 62], [98, 68], [111, 74], [117, 86], [118, 110], [118, 129], [114, 139], [101, 143], [82, 144], [63, 143], [50, 139], [46, 129], [46, 110], [47, 86], [53, 74], [66, 68]]), HONEY, {
      r: 20, base: 0.52, k: 0.72, g: 0.2, line: 0,
      fn: (x, y) => (noise(x * 0.08, y * 0.1) - 0.5) * 0.1 + Math.max(0, 1 - Math.hypot((x - 96) / 22, (y - 128) / 16)) * 0.26
    });

    // ガラスの映り込み
    curve(front, [[55, 75], [49, 86], [48, 104], [49, 128], [53, 136]], GLASS[7], 4);
    stroke(front, [[55, 88], [55, 120]], GLASS[6], 2);
    curve(front, [[112, 80], [116, 90], [116, 100]], GLASS[7], 3);
    dot(front, 115, 106, GLASS[7]); dot(front, 116, 106, GLASS[7]);
    curve(front, [[62, 144], [82, 146], [102, 144]], GLASS[6], 2);
    // 紙ラベルとしずくの印
    paint(front, blob([[64, 101, 1], [82, 99], [100, 101, 1], [101, 127, 1], [82, 130], [63, 127, 1]]), PAPER, { r: 7, base: 0.76, cast: 2, line: HONEY[1] });
    stroke(front, [[66, 104], [98, 104]], ORANGE[4], 2);
    stroke(front, [[66, 125], [98, 125]], ORANGE[4], 2);
    paint(front, blob([[82, 106, 1], [87, 113], [90, 118], [87, 123], [82, 124], [77, 123], [74, 118], [77, 113]]), HONEY, { r: 7, base: 0.56, line: ORANGE[1] });
    stroke(front, [[78, 117], [80, 113]], WHITE, 2);

    // 首とねじ山
    paint(front, poly([[66, 50], [98, 50], [98, 60], [66, 60]]), GLASS, { r: 4, base: 0.62, cast: 2, fn: (x, y) => (y === 53 || y === 56 ? -0.24 : y === 54 || y === 57 ? 0.18 : 0) });
    // キャップの台座
    paint(front, blob([[60, 37, 1], [82, 40], [104, 37, 1], [105, 51, 1], [82, 55], [59, 51, 1]]), ORANGE, {
      r: 7, base: 0.5, cast: 3,
      fn: x => { const u = (x - 82) / 23, w = Math.asin(clamp(u, -1, 1)) * 12; return ((w % 2.6) + 2.6) % 2.6 < 0.9 ? -0.2 : 0.06; }
    });
    paint(front, oval(82, 38, 22, 5), ORANGE, { r: 3, base: 0.74, line: ORANGE[1] });
    // スポンジの塗り口
    paint(front, blob([[66, 37, 1], [65, 27], [68, 19], [76, 14], [89, 13], [97, 17], [99, 26], [98, 37, 1], [82, 41]]), ORANGE, {
      r: 15, base: 0.66, line: ORANGE[0], fn: (x, y) => { const h = hash(x >> 1, y >> 1); return h > 0.82 ? -0.22 : h < 0.14 ? 0.18 : 0; }
    });
    curve(front, [[69, 26], [73, 19], [81, 16]], ORANGE[8], 2, { on: true });
    return { glass: pack(glass), liquid: pack(liquid), front: pack(front) };
  }

  function scene(t, p) {
    put(p.glass);
    // 傾きと波で液面がゆらりと動く
    const slope = wv(t, 48) * 0.17;
    const level = x => Math.round(78 + (x - 82) * slope + wv(t, 16, x / 9) * 1.5);
    const L = p.liquid;
    for (let n = 0; n < L.i.length; n++) {
      const i = L.i[n], x = i % N, d = ((i / N) | 0) - level(x);
      if (d < 0) continue;
      stage[i] = d < 2 ? HONEY[8] : d < 4 ? HONEY[7] : d < 5 ? HONEY[4] : L.c[n];
    }
    // 上っていく気泡
    for (const [x, start, r] of [[60, 0, 3], [108, 17, 2.4], [56, 31, 1.6], [106, 40, 1.4], [70, 24, 1.4]]) {
      const k = (t + start) % 48, y = 138 - k * 1.2;
      const bx = Math.round(x + wv(t + start, 12) * 1.5);
      if (y < level(bx) + 7) continue;
      const R = Math.ceil(r);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.3) dot(stage, bx + i, Math.round(y) + j, d > r - 0.9 ? HONEY[8] : HONEY[5]);
      }
      dot(stage, bx - 1, Math.round(y) - 1, WHITE);
    }
    put(p.front);
    gleam(p.front, -30 + t * 9, 6, 0.28);
    return () => {
      twinkle(t, 8, 55, 78, "fff6b0", "5c90bc");
      twinkle(t, 30, 76, 20, "fff6b0", "b84408");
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
return stat_glue_bottle_hi;
},
function(){
const stat_notebook_pink_hi = (() => {
  // ピンクの手帳　12fps・48コマ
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

  const BLUSH = tones("5c1438 841f50 ac306a d04a86 ea66a0 fa86b6 ffa4ca ffc2da ffdeea fff0f6");
  const PLUM = tones("2e061e 4a0c30 681644 88245a a63870 c25488");
  const CREAM = tones("9c7c64 c4a688 e4cca8 f6e6c4 fff6dc fffdf0");
  const GILT = tones("5c3604 946008 c8900e ecbc28 ffdc58 fff2a0 fffde4");
  const leather = (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? -0.07 : 0);
  const rounded = (x0, y0, x1, y1, r) => blob([
    [x0 + r, y0, 1], [x1 - r, y0, 1], [x1 - r * 0.3, y0 + r * 0.3], [x1, y0 + r, 1], [x1, y1 - r, 1], [x1 - r * 0.3, y1 - r * 0.3], [x1 - r, y1, 1],
    [x0 + r, y1, 1], [x0 + r * 0.3, y1 - r * 0.3], [x0, y1 - r, 1], [x0, y0 + r, 1], [x0 + r * 0.3, y0 + r * 0.3]]);

  function build() {
    const book = layer(), cover = layer(), band = layer(), mark = layer();

    // 裏表紙と小口
    paint(book, rounded(46, 22, 134, 140, 9), BLUSH, { r: 5, base: 0.34, fn: leather });
    paint(book, poly([[42, 24], [127, 22], [128, 134], [42, 136]]), CREAM, { r: 3, base: 0.66, g: 0.2, cast: 2 });
    for (let x = 120; x <= 127; x += 2) stroke(book, [[x, 24], [x, 133]], CREAM[1], 1, { on: true });
    for (let y = 130; y <= 135; y += 2) stroke(book, [[45, y], [126, y - 1]], CREAM[1], 1, { on: true });

    // 表紙
    const front = rounded(30, 14, 119, 130, 10);
    paint(book, front, BLUSH, { r: 7, base: 0.58, g: 0.34, fn: leather, cast: 3 });
    // 背の帯と溝
    paint(book, clip(front, poly([[28, 12], [44, 12], [44, 132], [28, 132]])), BLUSH, { r: 7, base: 0.44, fn: leather, line: BLUSH[1] });
    stroke(book, [[46, 16], [46, 128]], BLUSH[1], 2);
    stroke(book, [[48, 16], [48, 128]], BLUSH[8], 1);
    for (const y of [30, 72, 114]) { stroke(book, [[32, y], [42, y]], GILT[3], 2); stroke(book, [[32, y + 2], [42, y + 2]], BLUSH[1], 1); }
    // ステッチ
    const seam = [[51, 20], [108, 20], [113, 25], [113, 119], [108, 124], [51, 124], [51, 20]];
    stroke(book, seam, BLUSH[2], 1, { dash: [4, 3] });
    stroke(book, seam.map(q => [q[0] - 1, q[1] - 1]), BLUSH[8], 1, { dash: [4, 3] });
    // 金の角飾り
    paint(book, clip(front, poly([[104, 12], [122, 12], [122, 32]])), GILT, { r: 4, base: 0.62, line: BLUSH[0] });
    paint(book, clip(front, poly([[104, 132], [122, 132], [122, 112]])), GILT, { r: 4, base: 0.48, line: BLUSH[0] });
    // 金のハート
    const heart = [[72, 60, 1], [78, 52], [87, 53], [91, 61], [86, 72], [72, 86, 1], [58, 72], [53, 61], [57, 53], [66, 52]];
    paint(book, blob(heart), GILT, { r: 11, base: 0.58, cast: 3, line: BLUSH[0] });
    curve(book, [[59, 61], [61, 56], [66, 55]], WHITE, 2, { on: true });
    // 下の細い飾り枠（名前欄）
    paint(book, rounded(56, 97, 90, 109, 4), BLUSH, { r: 4, base: 0.76, line: GILT[2] });
    stroke(book, [[62, 103], [84, 103]], BLUSH[3], 1);

    paint(cover, front, BLUSH, { line: 0 });

    // ゴムバンド
    paint(band, poly([[97, 12], [107, 12], [107, 134], [97, 134]]), PLUM, {
      r: 4, base: 0.56, cast: 3, fn: (x, y) => (y % 4 === 0 ? -0.18 : y % 4 === 2 ? 0.1 : 0)
    });
    // しおりの付け根
    paint(mark, poly([[60, 133], [69, 133], [69, 139], [60, 139]]), GILT, { r: 3, base: 0.52, line: BLUSH[0] });
    return { book: pack(book), cover: pack(cover), band: pack(band), mark: pack(mark) };
  }

  // そよ風に揺れる金の栞
  function ribbon(t) {
    const left = [], right = [];
    for (let i = 0; i <= 10; i++) {
      const y = 137 + i * 1.8, x = 60 + wv(t, 24, -i / 2.4) * i * 0.62;
      left.push([x, y]); right.push([x + 9, y]);
    }
    const end = left[10], mid = [end[0] + 4.5, end[1] - 6];
    const m = poly(left.concat([mid], right.slice().reverse()));
    for (let i = 0; i < NN; i++) {
      if (!m[i]) continue;
      const y = (i / N) | 0, k = clamp(Math.round((y - 137) / 1.8), 0, 10), u = (i % N) - left[k][0];
      const fold = Math.round(wv(t, 24, -k / 2.4 + 1.4) * 1.2);
      stage[i] = GILT[clamp((u < 2 ? 5 : u < 4 ? 4 : u < 7 ? 3 : 2) + fold, 1, 6)];
    }
    stroke(stage, left, GILT[0], 1);
    stroke(stage, right, GILT[0], 1);
  }

  function scene(t, p) {
    const bob = Math.round(wv(t, 48) * 1.4);
    ribbon(t);
    put(p.book, 0, bob);
    put(p.mark, 0, bob);
    gleam(p.cover, -30 + t * 8, 10, 0.22, 0, bob);
    bend(p.band, y => wv(t, 24) * 1.2 * Math.max(0, 1 - Math.abs(y - 73) / 52), () => bob);
    return () => {
      twinkle(t, 6, 82, 56 + bob, "fff2a0", "946008");
      twinkle(t, 28, 114, 20 + bob, "fff2a0", "946008");
      twinkle(t, 40, 38, 46 + bob, "ffd0e4", "ac306a");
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
return stat_notebook_pink_hi;
},
function(){
const stat_binder_blue_hi = (() => {
  // 青いリングファイル　12fps・48コマ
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

  const COBALT = tones("080f44 0e1a66 14288a 1c3aae 2650cc 346ae4 4c88f4 6eaaff a0caff d4eaff");
  const PAPER = tones("7880a8 9aa2c4 bcc4de d8def0 ecf0fa fafcff ffffff");
  const STEEL = tones("30345a 565a82 848aae b2b8d4 dce0f0 ffffff");
  const RULE = hue("8cb8ee"), MARGIN = hue("f08ca0");
  const cloth = (x, y) => ((x + y * 2) % 5 === 0 ? -0.05 : 0) + (noise(x * 0.7, y * 0.7) - 0.5) * 0.07;

  function build() {
    const back = layer(), pages = layer(), front = layer();

    // 裏表紙
    paint(back, blob([[50, 18, 1], [122, 14, 1], [129, 18], [132, 134, 1], [126, 140, 1], [60, 147, 1]]), COBALT, { r: 6, base: 0.34, fn: cloth });

    // 重なったルーズリーフ
    for (let k = 2; k >= 0; k--) {
      const dx = k * 2.5;
      paint(pages, poly([[56 + dx, 26 - k], [132 + dx, 23 + k], [135 + dx, 134 + k], [60 + dx, 141 - k]]), PAPER,
        { r: 3, base: 0.74 - k * 0.09, g: 0.16, line: PAPER[0] });
    }
    for (let y = 38; y <= 128; y += 7) stroke(pages, [[94, y], [130, y - 2]], RULE, 1);
    stroke(pages, [[112, 28], [115, 137]], MARGIN, 1);
    for (const [y, w] of [[46, 16], [60, 12], [81, 18], [102, 10]]) curve(pages, [[116, y - 2], [116 + w / 3, y - 4], [116 + w * 0.66, y - 2], [116 + w, y - 3]], PAPER[1], 2);
    // 見出しの色インデックス
    const tabs = [[38, "7c1428 c8283c f25460 ff9ca4"], [60, "8c5c04 d89c10 ffc828 ffe88c"], [82, "0e5430 1c9450 38c470 9cecb4"]];
    for (const [y, c] of tabs) {
      paint(pages, blob([[134, y, 1], [143, y + 1], [146, y + 5], [146, y + 14], [143, y + 17], [135, y + 17, 1]]), tones(c), { r: 4, base: 0.6, line: PAPER[0] });
      stroke(pages, [[138, y + 7], [142, y + 7]], WHITE, 1);
    }

    // 背表紙
    paint(front, blob([[20, 27, 1], [24, 20], [36, 15, 1], [38, 142, 1], [28, 138], [22, 132, 1]]), COBALT, { r: 9, base: 0.46, fn: cloth });
    stroke(front, [[25, 38], [27, 120]], COBALT[7], 1);
    for (const y of [34, 120]) { stroke(front, [[23, y], [35, y - 1]], COBALT[1], 2); stroke(front, [[23, y + 2], [35, y + 1]], COBALT[7], 1); }
    // 表紙
    const lid = blob([[35, 14, 1], [94, 27, 1], [99, 32], [102, 147, 1], [97, 151], [37, 143, 1]]);
    paint(front, lid, COBALT, { r: 7, base: 0.58, g: 0.36, fn: cloth, cast: 4 });
    curve(front, [[43, 21], [44, 80], [44, 140]], COBALT[1], 2, { on: true });
    curve(front, [[45, 21], [46, 80], [46, 140]], COBALT[7], 1, { on: true });
    stroke(front, [[36, 16], [93, 29]], COBALT[8], 1);
    // 名札ホルダー
    paint(front, blob([[51, 38, 1], [88, 45, 1], [89, 76, 1], [52, 70, 1]]), STEEL, { r: 3, base: 0.6, cast: 2, line: COBALT[0] });
    paint(front, poly([[54, 42], [86, 48], [87, 72], [55, 67]]), PAPER, { r: 2, base: 0.76, line: STEEL[1] });
    fill(front, poly([[54, 42], [86, 48], [86, 53], [54, 47]]), hue("e84858"));
    stroke(front, [[58, 53], [82, 57]], PAPER[1], 2);
    stroke(front, [[58, 59], [76, 62]], PAPER[1], 2);
    // 指かけの穴
    paint(front, oval(68, 121, 10, 10), STEEL, { r: 5, base: 0.56, cast: 2, line: COBALT[0] });
    paint(front, oval(68, 121, 5.6, 5.6), COBALT, { r: 4, base: 0.14, k: -0.5, line: STEEL[1] });
    // 角の金具
    for (const p of [[[84, 25], [99, 30], [100, 45]], [[87, 150], [102, 148], [101, 133]]]) {
      paint(front, clip(lid, poly(p)), STEEL, { r: 3, base: 0.6, line: COBALT[0] });
    }
    // 背のリング金具
    for (const y of [46, 84, 118]) {
      curve(front, [[100, y - 2], [106, y - 4], [110, y], [106, y + 3], [101, y + 2]], STEEL[0], 5);
      curve(front, [[100, y - 2], [106, y - 4], [110, y], [106, y + 3], [101, y + 2]], STEEL[3], 3);
      curve(front, [[102, y - 3], [106, y - 4], [109, y - 1]], STEEL[5], 1);
    }
    return { back: pack(back), pages: pack(pages), front: pack(front) };
  }

  // 右上の用紙の角がぺらりとめくれる
  function curl(t, dy) {
    const s = Math.round(12 + wv(t, 48) * 7);
    const cx = 132, cy = 23 + dy;
    const hole = poly([[cx - s, cy - 2], [cx + 7, cy - 2], [cx + 7, cy + s + 2]]);
    const under = poly([[cx - s, cy], [cx, cy], [cx + 1, cy + s]]);
    for (let i = 0; i < NN; i++) {
      if (under[i]) stage[i] = PAPER[1];
      else if (hole[i] && (i % N) > 128) stage[i] = 0;
    }
    const tipx = cx - s * 0.72, tipy = cy + s * 0.9;
    const flap = poly(smooth([[cx - s, cy, 1], [cx - s * 0.5, cy + s * 0.42], [cx + 1, cy + s, 1], [tipx, tipy, 1]], true));
    for (let i = 0; i < NN; i++) {
      if (!flap[i]) continue;
      const d = ((i % N) - (cx - s) - (((i / N) | 0) - cy)) / s;
      stage[i] = d > -0.35 ? PAPER[3] : d > -0.7 ? PAPER[5] : PAPER[6];
    }
    stroke(stage, [[cx - s, cy], [tipx, tipy], [cx + 1, cy + s]], PAPER[0], 1);
    stroke(stage, [[cx - s, cy], [cx + 1, cy + s]], PAPER[1], 1);
  }

  function scene(t, p) {
    const bob = Math.round(wv(t, 48) * 1.2);
    put(p.back, 0, bob);
    put(p.pages, 0, bob);
    curl(t, bob);
    put(p.front, 0, bob);
    gleam(p.front, -20 + t * 8, 10, 0.2, 0, bob);
    return () => {
      twinkle(t, 8, 52, 40 + bob, "c8e4ff", "2650cc");
      twinkle(t, 27, 96, 30 + bob, "c8e4ff", "2650cc");
      twinkle(t, 39, 126, 26 + bob, "c8e4ff", "565a82");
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
return stat_binder_blue_hi;
},
function(){
const stat_calculator_mini_hi = (() => {
  // 小さな電卓　12fps・48コマ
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
  function fill(g, m, c) { for (let i = 0; i < NN; i++) if (m[i]) g[i] = c; }
  // 布や革のしわ：線の片側を暗く、反対側を明るくする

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

  const CASE = tones("1c1e32 30344c 464c66 606882 7c859e 9aa3ba b8c0d2 d4dae8 eef2fa ffffff");
  const BEZEL = tones("0e0e1c 181a2c 262a40 383e56");
  const LCD = tones("52705a 6e9070 8cae86 a8c69c c0d8b0 d6e8c4 eaf6da");
  const SOLAR = tones("1c0c18 301824 482838 643c4c 8a5c68");
  const KEYS = {
    w: tones("70748c 969ab2 bec2d6 dee2ee f4f6fc ffffff"),
    r: tones("5c0814 8c1020 bc2430 e44048 fc6c68 ffa89c"),
    b: tones("0c2464 143c98 205cc8 3884ec 64acff a8d4ff"),
    o: tones("6c2c00 a04800 d06c04 f89418 ffb848 ffdc98"),
    g: tones("08442c 0e6c40 1c9c58 38c874 6ce89c b0f8cc")
  };
  const LAYOUT = [["r", "b", "b", "o"], ["w", "w", "w", "o"], ["w", "w", "w", "o"], ["w", "w", "w", "o"], ["w", "w", "b", "g"]];
  // 演算記号（3画素刻みの点）
  const MARKS = { "0,3": ["010", "000", "111", "000", "010"], "1,3": ["000", "101", "010", "101", "000"], "2,3": ["000", "000", "111", "000", "000"], "3,3": ["000", "010", "111", "010", "000"], "4,3": ["000", "111", "000", "111", "000"] };
  const speck = (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.06;
  const box = (x0, y0, x1, y1, r) => blob([
    [x0 + r, y0, 1], [x1 - r, y0, 1], [x1 - r * 0.3, y0 + r * 0.3], [x1, y0 + r, 1], [x1, y1 - r, 1], [x1 - r * 0.3, y1 - r * 0.3], [x1 - r, y1, 1],
    [x0 + r, y1, 1], [x0 + r * 0.3, y1 - r * 0.3], [x0, y1 - r, 1], [x0, y0 + r, 1], [x0 + r * 0.3, y0 + r * 0.3]]);

  function build() {
    const body = layer(), screenFace = layer(), keys = [];

    // 側面の厚みと本体
    paint(body, box(40, 17, 134, 152, 12), CASE, { r: 6, base: 0.24, fn: speck });
    paint(body, box(31, 11, 127, 146, 12), CASE, { r: 9, base: 0.6, g: 0.34, fn: speck, cast: 3 });
    paint(body, box(36, 16, 122, 141, 9), CASE, { r: 3, base: 0.54, g: 0.24, fn: speck, line: CASE[8] });

    // 太陽電池
    paint(body, box(78, 19, 116, 31, 2), SOLAR, { r: 2, base: 0.4, line: CASE[1] });
    for (const x of [87, 97, 106]) stroke(body, [[x, 20], [x, 30]], SOLAR[4], 1);
    stroke(body, [[80, 22], [86, 22]], SOLAR[4], 1);
    for (const x of [45, 51, 57]) { fill(body, oval(x, 25, 1.8, 1.8), CASE[2]); dot(body, x, 26, CASE[8]); }

    // 液晶
    paint(body, box(40, 34, 118, 66, 5), BEZEL, { r: 4, base: 0.5, cast: 2, line: CASE[2] });
    paint(screenFace, box(44, 38, 114, 62, 2), LCD, { r: 2, base: 0.64, g: 0.4, line: LCD[0] });

    // キー
    LAYOUT.forEach((row, j) => row.forEach((kind, i) => {
      const x = 42 + i * 19, y = 72 + j * 13.6, col = KEYS[kind], g = layer();
      paint(g, box(x, y + 2, x + 16, y + 12.6, 3.4), col, { r: 2, base: 0.18, line: BEZEL[0] });
      paint(g, box(x, y, x + 16, y + 10, 3.4), col, { r: 4, base: kind === "w" ? 0.72 : 0.58, g: 0.22, line: col[0] });
      stroke(g, [[x + 3, y + 2], [x + 8, y + 2]], col[col.length - 1], 1);
      const mark = MARKS[j + "," + i];
      if (mark) {
        mark.forEach((bits, my) => {
          for (let mx = 0; mx < 3; mx++) {
            if (bits[mx] !== "1") continue;
            for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
              const X = x + 5 + mx * 2 + a, Y = y + 1 + my * 1.6 + b;
              dot(g, X, Y, WHITE);
            }
          }
        });
      } else {
        stroke(g, [[x + 7, y + 5.5], [x + 9, y + 5.5]], col[kind === "w" ? 1 : col.length - 1], 2);
      }
      keys.push({ s: pack(g), x: x + 8, y: y + 5 });
    }));
    return { body: pack(body), screenFace: pack(screenFace), keys };
  }

  function scene(t, p) {
    const bob = Math.round(wv(t, 48) * 1.2);
    put(p.body, 0, bob);
    // 6コマごとに1つのキーが押されて光る
    const step = Math.floor(t / 6), hit = [5, 14, 10, 3, 17, 8, 12, 19][step], down = t % 6 < 4;
    p.keys.forEach((k, n) => {
      const on = n === hit && down;
      put(k.s, 0, bob + (on ? 2 : 0));
      if (on) gleam(k.s, -999, 9999, 0.38, 0, bob + 2);
    });
    put(p.screenFace, 0, bob);
    const blink = t % 6 === 1;
    if (blink) gleam(p.screenFace, -999, 9999, 0.45, 0, bob);
    // 文字の代わりの棒グラフ表示
    for (let i = 0; i < 6; i++) {
      const x = 74 + i * 6, h = 4 + Math.floor(hash(i, step) * 11);
      stroke(stage, [[x + 2, 58 + bob - h], [x + 2, 57 + bob]], hue("2c4c38"), 4);
      stroke(stage, [[x + 1, 58 + bob - h], [x + 1, 57 + bob]], hue("52705a"), 1);
    }
    stroke(stage, [[73, 59 + bob], [111, 59 + bob]], hue("2c4c38"), 1);
    stroke(stage, [[47, 44 + bob], [55, 44 + bob], [55, 48 + bob], [47, 48 + bob], [47, 44 + bob]], hue("2c4c38"), 1);
    stroke(stage, [[48, 46 + bob], [48 + (step % 3) * 2 + 2, 46 + bob]], hue("2c4c38"), 3);
    stroke(stage, [[56, 45 + bob], [56, 47 + bob]], hue("2c4c38"), 1);
    stroke(stage, [[52, 59 + bob], [64, 50 + bob]], LCD[6], 2);
    stroke(stage, [[60, 59 + bob], [69, 52 + bob]], LCD[6], 1);
    gleam(p.body, -30 + t * 9, 8, 0.14, 0, bob);
    return () => {
      const k = p.keys[hit];
      if (down) star(k.x + 6, k.y - 4 + bob, [3, 5, 4, 2][t % 6], "fff2a0", "946008");
      twinkle(t, 20, 36, 18 + bob, "d8e4ff", "464c66");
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
return stat_calculator_mini_hi;
},
function(){
const stat_envelope_white_hi = (() => {
  // 白い長封筒　12fps・48コマ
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

  const PAPER = tones("8482ac a2a0c6 bebcdc d6d6ec e8e9f6 f4f5fd fdfdff ffffff");
  const SKY = tones("143878 1e54a8 2c74d0 4a98ec 7cbcfc b4dcff e0f2ff");
  const HILL = tones("0c2c5c 143e7c 1c569c 2c70b8");
  const SEAL = hue("d8485c"), POST = hue("8ca0c8");
  const fiber = (x, y) => (noise(x * 0.5, y * 1.4) - 0.5) * 0.05 + (hash(x, y) > 0.975 ? -0.08 : 0);
  // 封筒の中心から u=右、v=下。右へ少し傾ける
  const LEAN = 0.24, CS = Math.cos(LEAN), SN = Math.sin(LEAN);
  const at = (u, v, sharp) => [81 + u * CS - v * SN, 84 + u * SN + v * CS, sharp];
  const quad = list => poly(list.map(q => at(q[0], q[1])));

  function build() {
    const body = layer(), face = layer();

    // 開いたふた（奥）
    paint(body, blob([at(-31, -52, 1), at(-25, -60), at(-18, -64, 1), at(19, -64, 1), at(26, -60), at(32, -52, 1)]), PAPER, { r: 7, base: 0.46, fn: fiber });
    stroke(body, [at(-19, -60), at(20, -60)], PAPER[5], 1, { dash: [3, 2] });
    // 厚みと表面
    paint(body, quad([[-29, -50], [36, -50], [36, 65], [-29, 65]]), PAPER, { r: 3, base: 0.26, line: PAPER[0] });
    const front = quad([[-33, -54], [33, -54], [33, 63], [-33, 63]]);
    paint(body, front, PAPER, { r: 6, base: 0.74, g: 0.3, fn: fiber, cast: 2, line: PAPER[1] });
    paint(face, front, PAPER, { line: 0 });
    // 口の折り目
    stroke(body, [at(-31, -51), at(31, -51)], PAPER[2], 1);
    stroke(body, [at(-31, -52), at(31, -52)], PAPER[7], 1);
    // 裏の合わせ目がうっすら透ける
    curve(body, [at(-32, 61), at(-8, 48), at(0, 44), at(8, 48), at(32, 61)], PAPER[3], 1);
    stroke(body, [at(0, 44), at(0, 18)], PAPER[3], 1, { dash: [4, 3] });
    curve(body, [at(-32, 50), at(-22, 56), at(-18, 62)], PAPER[3], 1);

    // 郵便番号の赤い枠
    for (let i = 0; i < 7; i++) {
      const u = -1 + i * 4.6 + (i > 2 ? 1.4 : 0);
      stroke(body, [at(u, -44), at(u + 3.4, -44), at(u + 3.4, -37), at(u, -37), at(u, -44)], SEAL, 1);
    }

    // 青い切手（ぎざぎざの縁）
    paint(body, quad([[-28, -47], [-6, -47], [-6, -21], [-28, -21]]), PAPER, { r: 2, base: 0.9, line: PAPER[0], cast: 2 });
    for (let k = 0; k <= 22; k += 4.4) for (const v of [-47, -21]) { const q = at(-28 + k, v); fill(body, oval(q[0], q[1], 1.4, 1.4), PAPER[1]); }
    for (let k = 4.4; k < 26; k += 4.4) for (const u of [-28, -6]) { const q = at(u, -47 + k); fill(body, oval(q[0], q[1], 1.4, 1.4), PAPER[1]); }
    const pic = quad([[-25, -44], [-9, -44], [-9, -24], [-25, -24]]);
    paint(body, pic, SKY, { r: 2, base: 0.62, g: 0.5, k: 0.3, line: SKY[0] });
    fill(body, clip(pic, quad([[-25, -30], [-18, -37], [-13, -31], [-11, -33], [-7, -29], [-7, -22], [-25, -22]])), HILL[2]);
    fill(body, clip(pic, quad([[-25, -26], [-19, -29], [-13, -26], [-9, -28], [-9, -22], [-25, -22]])), HILL[1]);
    fill(body, quad([[-20.5, -34.4], [-18, -37], [-15.5, -34], [-17, -34.6], [-18, -33.4], [-19, -34.6]]), WHITE);
    const sun = at(-13, -39);
    fill(body, oval(sun[0], sun[1], 2.8, 2.8), hue("fff2a0"));
    // 消印
    const mark = at(-5, -22);
    for (const r of [9, 6]) {
      const m = cut(oval(mark[0], mark[1], r, r), oval(mark[0], mark[1], r - 1, r - 1));
      for (let i = 0; i < NN; i++) if (m[i] && hash(i, r) > 0.16) body[i] = POST;
    }
    for (const v of [-25, -21, -17]) curve(body, [at(3, v), at(8, v - 2), at(13, v), at(18, v - 2), at(23, v)], POST, 1);
    return { body: pack(body), face: pack(face) };
  }

  function scene(t, p) {
    const bob = wv(t, 48) * 2.6, lean = wv(t, 48, -1.4) * 0.028;
    const fx = y => (84 - y) * lean;
    const fy = () => bob;
    bend(p.body, fx, fy);
    // 斜めに滑る光沢
    const pos = -10 + t * 6;
    for (let n = 0; n < p.face.i.length; n++) {
      const i = p.face.i[n], x = i % N, y = (i / N) | 0, d = x + y * 0.7 - pos - 40;
      const wide = d >= 0 && d < 12, thin = d >= 16 && d < 20;
      if (!wide && !thin) continue;
      const j = (y + Math.round(bob)) * N + x + Math.round(fx(y + bob));
      // 淡い青を重ねると白い紙の上でも光の帯が見える
      if (stage[j]) stage[j] = mix(stage[j], thin || d > 3 && d < 9 ? WHITE : SKY[5], 0.55);
    }
    return () => {
      const a = at(28, -50), b = at(-28, 52), c = at(-9, -44);
      twinkle(t, 4, a[0] + fx(a[1]), a[1] + bob, "aed4ff", "2c74d0");
      twinkle(t, 26, b[0] + fx(b[1]), b[1] + bob, "aed4ff", "2c74d0");
      twinkle(t, 37, c[0] + fx(c[1]), c[1] + bob, "fff6b0", "1e54a8");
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
return stat_envelope_white_hi;
},
function(){
const stat_ink_stamp_pad_hi = (() => {
  // 赤いスタンプ台　12fps・48コマ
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

  const SHELL = tones("07060e 0f0e1a 1a1928 272638 36364c 4a4a64 66667e 8c8ca6 bcbcd2 eeeefa");
  const VERMIL = tones("46020c 6c0812 940e18 bc1620 dc2426 f03c30 fc6044 ff9068 ffc4a0");
  const STEEL = tones("34385a 686c90 a0a6c2 d4d8ea ffffff");
  const felt = (x, y) => (hash(x, y) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12;
  const plastic = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.035;

  function build() {
    const base = layer(), ink = layer();

    // ちょうつがい
    for (const x of [46, 118]) paint(base, poly([[x - 9, 77], [x + 9, 77], [x + 9, 90], [x - 9, 90]]), SHELL, { r: 5, base: 0.46 });
    // 本体の前面と上面
    paint(base, blob([[15, 122, 1], [149, 122, 1], [146, 138], [141, 143, 1], [23, 143, 1], [18, 138]]), SHELL, { r: 8, base: 0.34, fn: plastic });
    paint(base, blob([[32, 84, 1], [132, 84, 1], [137, 88], [149, 119], [147, 125, 1], [17, 125, 1], [15, 119], [27, 88]]), SHELL, { r: 4, base: 0.58, g: 0.24, fn: plastic, cast: 2 });
    stroke(base, [[19, 123], [145, 123]], SHELL[8], 1);
    stroke(base, [[34, 86], [130, 86]], SHELL[7], 1);
    // くぼみと朱いパッド
    paint(base, poly([[36, 89], [128, 89], [140, 118], [24, 118]]), SHELL, { r: 3, base: 0.12, k: -0.4, g: -0.2, line: SHELL[6] });
    paint(base, poly([[35, 109], [129, 109], [133, 116], [31, 116]]), VERMIL, { r: 2, base: 0.24, fn: felt, line: SHELL[0] });
    const pad = blob([[40, 91, 1], [124, 91, 1], [133, 111, 1], [82, 113], [31, 111, 1]]);
    paint(base, pad, VERMIL, { r: 7, h: 0.6, base: 0.56, g: 0.34, fn: felt, line: VERMIL[0] });
    paint(ink, pad, VERMIL, { line: 0 });
    curve(base, [[42, 93], [80, 92], [120, 93]], VERMIL[7], 1, { dash: [6, 2], on: true });
    // 前の留め具
    paint(base, poly([[70, 126], [94, 126], [92, 135], [72, 135]]), SHELL, { r: 3, base: 0.56, cast: 2 });
    stroke(base, [[76, 129], [88, 129]], STEEL[2], 2);
    for (const x of [28, 136]) { fill(base, oval(x, 133, 2.6, 2.6), SHELL[0]); dot(base, x, 132, SHELL[6]); }
    return { base: pack(base), ink: pack(ink), lids: new Map() };
  }

  // 開き具合ごとのふた。top が大きいほど閉じかけている
  function lid(parts, top) {
    let s = parts.lids.get(top);
    if (s) return s;
    const g = layer(), pinch = (top - 20) * 0.22;
    paint(g, blob([[30, 84, 1], [31 - pinch, top + 8], [37 - pinch, top, 1], [127 + pinch, top, 1], [133 + pinch, top + 8], [134, 84, 1]]), SHELL,
      { r: 7, base: 0.52, g: 0.3, fn: plastic });
    paint(g, poly([[38, 78], [40 - pinch, top + 8], [124 + pinch, top + 8], [126, 78]]), SHELL,
      { r: 4, base: 0.22, k: -0.4, g: -0.2, line: SHELL[6], fn: plastic });
    // うっすら残った朱肉の跡
    const h = 78 - top - 8;
    for (let i = 0; i < NN; i++) {
      if (!g[i]) continue;
      const x = i % N, y = (i / N) | 0, v = (y - top - 8) / h;
      const e = Math.hypot((x - 90) / 30, (v - 0.62) / 0.34);
      if (e < 1 && hash(x, Math.floor(v * 40)) > 0.35 + e * 0.55) g[i] = mix(g[i], VERMIL[3], 0.5);
    }
    curve(g, [[44, top + h * 0.72], [56, top + h * 0.4], [72, top + 11]], SHELL[7], 4, { on: true });
    curve(g, [[52, top + h * 0.86], [70, top + h * 0.5], [86, top + 13]], SHELL[5], 2, { on: true });
    stroke(g, [[39 - pinch, top + 2], [125 + pinch, top + 2]], SHELL[9], 1);
    paint(g, poly([[73, top - 3], [91, top - 3], [91, top + 3], [73, top + 3]]), SHELL, { r: 3, base: 0.6 });
    s = pack(g);
    parts.lids.set(top, s);
    return s;
  }

  function scene(t, p) {
    const shut = (1 - Math.cos(t / 48 * PI * 2)) / 2;
    const top = 20 + Math.round(shut * 8) * 2;
    put(lid(p, top));
    put(p.base);
    // インク面を横切る艶
    const pos = -90 + t * 5;
    gleam(p.ink, pos, 7, 0.34, 0, 0, -0.9);
    gleam(p.ink, pos + 11, 3, 0.2, 0, 0, -0.9);
    return () => {
      twinkle(t, 7, 50, 96, "ffc4a0", "940e18");
      twinkle(t, 24, 120, 106, "ffc4a0", "940e18");
      twinkle(t, 40, 126, top + 4, "d8e4ff", "36364c");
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
return stat_ink_stamp_pad_hi;
},
function(){
const stat_desk_organizer_hi = (() => {
  // ペン立てカップ　12fps・48コマ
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
  function join(...list) {
    const m = new Uint8Array(NN);
    for (const a of list) for (let i = 0; i < NN; i++) if (a[i]) m[i] = 1;
    return m;
  }
  function cut(a, b) { return a.map((v, i) => (v && !b[i] ? 1 : 0)); }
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

  const MAPLE = tones("3a1c06 5a2e0a 7c4612 9e601c bc7c2c d49842 e8b460 f8d088 ffe8b4");
  const LEMON = tones("7a4000 a86000 d48600 f4ac04 ffcc18 ffe240 fff284 fffcc4");
  const CRIMSON = tones("5c0612 8c0e1e bc1c2c e4323c fc5850 ff8c7c ffc4b4");
  const AZURE = tones("0c2a6c 14409c 1e5ccc 307ef0 58a4ff 92c8ff ccE8ff".toLowerCase());
  const GREEN = tones("063c2c 0a5c3e 148452 22ac68 44d084 86ecac c4fcd8");
  const STEEL = tones("30345a 565c84 848cb0 b0b8d4 d8def0 f4f6ff ffffff");
  const CEDAR = tones("8a5228 b4783c d89e5a f2c484 ffe4b8");

  // 木目（縦に流れる年輪）
  const grain = (x, y) => {
    const u = (x - 82) / 43, w = Math.asin(clamp(u, -1, 1)) * 26 + noise(x * 0.07, y * 0.05) * 9 + noise(x * 0.2, y * 0.09) * 2.4;
    return (((w % 5) + 5) % 5 < 1.2 ? -0.13 : 0.03) + (noise(x * 0.9, y * 0.25) - 0.5) * 0.1;
  };

  function build() {
    const inside = layer(), ruler = layer(), pencil = layer(), pen = layer(), shears = layer(), cup = layer();

    // カップの内側
    paint(inside, oval(82, 90, 43, 13), MAPLE, { r: 8, base: 0.22, k: -0.4, g: -0.4, fn: grain });

    // 青い定規
    paint(ruler, poly([[43, 26], [59, 22], [75, 102], [59, 105]]), AZURE, { r: 4, base: 0.6, line: AZURE[0] });
    for (let i = 0; i < 16; i++) {
      const y = 29 + i * 4.4, x = 44.6 + i * 0.86;
      stroke(ruler, [[x, y], [x + (i % 4 === 0 ? 8 : 4.5), y - (i % 4 === 0 ? 2 : 1.1)]], AZURE[6], 1);
    }
    curve(ruler, [[56, 24], [63, 60], [71, 100]], AZURE[5], 1, { on: true });

    // 黄色い鉛筆
    paint(pencil, poly([[66, 36], [77, 36], [82, 102], [71, 102]]), LEMON, { r: 5, base: 0.56, line: LEMON[0] });
    stroke(pencil, [[69, 38], [74, 100]], LEMON[6], 2);
    stroke(pencil, [[74, 38], [79, 100]], LEMON[1], 2);
    paint(pencil, poly([[66, 37], [70, 15], [77, 37], [74, 34], [71.5, 38], [69, 34]]), CEDAR, { r: 4, base: 0.66, line: MAPLE[1] });
    fill(pencil, poly([[68.5, 22], [70.2, 14], [72.4, 22]]), hue("2c2a40"));
    dot(pencil, 70, 18, STEEL[3]);

    // 赤いペン
    paint(pen, blob([[112, 22, 1], [117, 18], [123, 20], [124, 26, 1], [106, 103, 1], [95, 101, 1]]), CRIMSON, { r: 5, base: 0.56, line: CRIMSON[0] });
    paint(pen, poly([[108.6, 40], [120.6, 42.6], [119.2, 48], [107.2, 45.4]]), STEEL, { r: 3, base: 0.6 });
    curve(pen, [[119, 22], [121.5, 27], [116, 52]], STEEL[0], 4);
    curve(pen, [[119, 22], [121.5, 27], [116, 52]], STEEL[4], 2);
    stroke(pen, [[111, 28], [99, 96]], CRIMSON[5], 2);

    // はさみ（刃はカップの中へ）
    paint(shears, poly([[94, 66], [101, 63], [99, 105], [93, 105]]), STEEL, { r: 3, base: 0.46, line: STEEL[0] });
    paint(shears, poly([[87, 62], [94, 65], [107, 104], [101, 105]]), STEEL, { r: 3, base: 0.66, line: STEEL[0] });
    stroke(shears, [[89, 64], [103, 101]], STEEL[6], 1);
    for (const [cx, cy, a, ax, ay] of [[86, 49, -0.35, 90, 62], [103, 50, 0.5, 98, 64]]) {
      curve(shears, [[cx, cy + 9], [(cx + ax) / 2, (cy + ay) / 2 + 5], [ax + 1, ay + 4]], GREEN[0], 8);
      curve(shears, [[cx, cy + 9], [(cx + ax) / 2, (cy + ay) / 2 + 5], [ax + 1, ay + 4]], GREEN[3], 6);
      paint(shears, cut(oval(cx, cy, 10, 12.5, a), oval(cx, cy, 4.6, 7, a)), GREEN, { r: 4, base: 0.6, line: GREEN[0] });
    }
    paint(shears, oval(96, 71, 4, 4), STEEL, { r: 3, base: 0.6, line: STEEL[0] });
    stroke(shears, [[94, 71], [98, 71]], STEEL[0], 1);

    // カップの前面（内側のくぼみは抜く）
    const opening = oval(82, 90, 39, 10);
    const wall = cut(join(poly([[39, 90], [125, 90], [122, 138], [42, 138]]), oval(82, 137, 40.4, 12)), opening);
    paint(cup, wall, MAPLE, {
      r: 3, base: 0, k: 0.3, g: 0.08,
      fn: (x, y) => 0.18 + 0.56 * Math.max(0, Math.cos(((x - 82) / 43 + 0.38) * 1.2)) + grain(x, y)
    });
    // ふちの厚み
    const lip = cut(oval(82, 90, 43.4, 13), opening);
    paint(cup, clip(lip, poly([[36, 90], [128, 90], [128, 108], [36, 108]])), MAPLE, { r: 2.5, base: 0.74, g: 0.3, line: MAPLE[1] });
    // 帯の飾り彫り
    for (const y of [108, 129]) {
      const q = [[40, y], [52, y + 6], [82, y + 10], [112, y + 6], [124, y]];
      curve(cup, q, MAPLE[1], 2, { on: true });
      curve(cup, q.map(p => [p[0], p[1] + 2]), MAPLE[7], 1, { on: true });
    }
    // 丸い木の節
    curve(cup, [[55, 122], [58, 118], [62, 122], [58, 127], [55, 122]], MAPLE[2], 1, { on: true });
    return { inside: pack(inside), ruler: pack(ruler), pencil: pack(pencil), pen: pack(pen), shears: pack(shears), cup: pack(cup) };
  }

  function scene(t, p) {
    const lean = phase => y => wv(t, 24, phase) * 3 * clamp((100 - y) / 74, 0, 1);
    const ring = [];
    put(p.inside);
    // 定規の後ろ側にある縁
    for (let i = 0; i <= 32; i++) {
      const a = PI + PI * i / 32;
      ring.push([82 + Math.cos(a) * 41.4, 90 + Math.sin(a) * 11.6]);
    }
    stroke(stage, ring, MAPLE[1], 5);
    stroke(stage, ring, MAPLE[6], 3);
    stroke(stage, ring.map(q => [q[0], q[1] - 1]), MAPLE[8], 1);
    const fx = [lean(0), lean(1.7), lean(3.4), lean(5)];
    const hopPen = Math.round(Math.max(0, wv(t, 24, -2)) * 2);
    bend(p.ruler, fx[0]);
    bend(p.pencil, fx[1], () => -Math.round(Math.max(0, wv(t, 24, 1)) * 2));
    bend(p.pen, fx[3], () => -hopPen);
    bend(p.shears, fx[2]);
    put(p.cup);
    gleam(p.cup, -20 + t * 9, 7, 0.16);
    return () => {
      twinkle(t, 6, 96 + fx[2](71), 71, "d8e4ff", "565c84");
      twinkle(t, 24, 48 + fx[0](28), 28, "c8e4ff", "1e5ccc");
      twinkle(t, 37, 118 + fx[3](24), 24 - hopPen, "ffd0c8", "bc1c2c");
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
return stat_desk_organizer_hi;
}
]);
