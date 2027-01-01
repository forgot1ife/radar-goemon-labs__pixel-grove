window.pixelBatch("9781-hi",[
function(){
const tool_map_open_hi = (() => {
  // 広げた世界地図　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  // 縁をノイズで揺らして手描きらしくする
  function rough(s, f, amp) {
    return shape((x, y) => s.d(x, y) + (noise(x * f, y * f) - 0.5) * amp, s.x0 - amp / 2, s.y0 - amp / 2, s.x1 + amp / 2, s.y1 + amp / 2);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 軸(x0,y0)-(x1,y1)・半径 r の円柱面の明るさ
  function tube(x0, y0, x1, y1, r, k = 0) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1), z = Math.sqrt(1 - s * s);
      const side = -s * (nx * 0.55 + ny * 0.75);
      return 0.22 + k + 0.66 * Math.max(0, side + z * 0.62) + (side < -0.7 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 羊皮紙の冒険地図：左右の端がそよ風で波打つ
  const paper = ramp("7d4f25 9c6a32 bb8a45 d5a85c e6c478 f2da9a fbecb9 fff6d6");
  const sea = ramp("16406f 1d558a 256ca6 3186bd 47a0d0 66b9df 8fd2ea");
  const land = ramp("1f5130 2c6e36 3f8b3c 58a843 79c24d a2d964 cbec8a");
  const sand = ramp("a8793a cda258 ebca7e f8e3a4");
  const rock = ramp("4a2c22 6d4330 936044 bd855a e2b384 fff3e0");
  const gold = ramp("6e430c 9c6412 cc901c efbc32 ffdc62 fff3ae");
  const grain = (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.09 + (hash(x, y) > 0.965 ? -0.14 : 0);
  const fold = x => Math.abs(x - 58) < 1.5 || Math.abs(x - 105) < 1.5 ? -0.14 : (x > 59 && x < 65) || (x > 106 && x < 112) ? 0.08 : (x > 51 && x < 57) || (x > 98 && x < 104) ? -0.04 : 0;
  const base = layer(b => {
    const sheet = rough(poly([[17, 33], [40, 30], [64, 34], [88, 30], [112, 34], [146, 29], [143, 55], [148, 82], [144, 108], [147, 133], [121, 130], [96, 135], [70, 131], [44, 135], [17, 132], [20, 107], [15, 82], [19, 56]]), 0.17, 4);
    paint(b, sheet, paper, { base: 0.68, bevel: 8, edge: 0.3, tex: (x, y) => grain(x, y) + fold(x) });
    const water = rough(box(82, 82, 55, 40, 5), 0.2, 2.4);
    paint(b, water, sea, { line: "#6b4020", lw: 2.4, lum: (x, y, d) => {
      const ripple = Math.sin(y * 0.9 + noise(x * 0.12, y * 0.12) * 6);
      return 0.42 + 0.3 * noise(x * 0.04, y * 0.05) + Math.min(0.2, -d * 0.012) + (ripple > 0.93 && noise(x * 0.2, y * 0.4) > 0.5 ? 0.26 : 0) - (d > -4 && (x < 34 || y < 49) ? 0.2 : 0) + fold(x) * 0.7;
    } });
    const isles = [
      [[31, 49], [43, 45], [55, 48], [64, 56], [56, 63], [52, 73], [43, 76], [39, 68], [32, 61]],
      [[46, 82], [56, 80], [63, 90], [56, 101], [51, 115], [45, 108], [46, 97], [40, 89]],
      [[70, 52], [84, 46], [103, 49], [121, 48], [130, 59], [125, 70], [111, 66], [101, 77], [93, 68], [80, 70], [72, 62]],
      [[73, 79], [87, 77], [96, 86], [90, 93], [85, 107], [79, 110], [76, 96], [68, 86]],
      [[112, 87], [125, 85], [132, 95], [123, 101], [111, 97]]
    ].map(p => rough(poly(p), 0.2, 7));
    for (const s of isles) paint(b, shape((x, y) => s.d(x - 2, y - 3), s.x0, s.y0, s.x1 + 3, s.y1 + 4), sea, { lum: () => 0.06 });
    for (const s of isles) {
      paint(b, shape((x, y) => s.d(x, y) - 2, s.x0 - 2, s.y0 - 2, s.x1 + 2, s.y1 + 2), sand, { base: 0.7, bevel: 3 });
      paint(b, s, land, { base: 0.58, bevel: 4, edge: 0.34, tex: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.5 + (hash(x, y) > 0.9 ? -0.12 : 0) + fold(x) * 0.7 });
    }
    for (const [x, y, h] of [[42, 60, 10], [49, 62, 8], [88, 60, 11], [97, 58, 8], [82, 93, 9]]) {
      paint(b, poly([[x - 7, y], [x, y - h], [x + 7, y]]), rock, { line: "#38201c", lw: 1, lum: (i, j) => (i < x ? 0.62 : 0.3) + (j < y - h + 4 ? 0.36 : 0) });
    }
    for (const [x, y] of [[36, 52], [52, 54], [50, 87], [55, 92], [49, 101], [112, 56], [119, 58], [106, 54], [76, 57], [118, 92]]) {
      paint(b, circle(x, y, 2.6), land, { line: "#173c28", lw: 1, lum: ball(x, y, 2.6, 2.6, -0.34) });
    }
    for (const [x, y] of [[66, 112], [30, 98], [132, 76], [104, 116], [68, 44], [33, 114]]) {
      for (let i = 0; i < 9; i++) paint(b, box(x + i, y - (i < 3 ? i : i < 6 ? 4 - i : i - 6), 0.6, 0.6), sea, { lum: () => 0.95 });
    }
    // 端の巻き癖
    for (const [x0, y0, x1, y1] of [[133, 30, 146, 43], [18, 122, 30, 134]]) {
      paint(b, capsule(x0, y0, x1, y1, 5.5), paper, { line: "#6b4020", lw: 1.4, lum: tube(x0, y0, x1, y1, 5.5, 0.06), tex: grain });
      paint(b, circle(x1, y1, 2.6), paper, { line: "#6b4020", lw: 1, lum: ball(x1, y1, 3, 3, -0.3) });
    }
    // 方位盤
    paint(b, circle(122, 110, 15), gold, { line: "#43260c", lw: 1.6, lum: ball(122, 110, 16, 16) });
    paint(b, circle(122, 110, 11), paper, { line: "#7a4a14", lw: 1, base: 0.82, bevel: 3, edge: -0.3 });
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      paint(b, circle(122 + Math.cos(a) * 9, 110 + Math.sin(a) * 9, k % 2 ? 0.6 : 1), gold, { lum: () => 0.1 });
    }
  }, "#35190f");
  const scratch = new Uint32Array(N * N);
  const route = [[38, 66], [48, 76], [62, 73], [68, 84], [68, 100], [80, 116], [96, 108], [108, 96], [120, 80], [119, 64]];
  const dots = [];
  for (let i = 0; i < route.length - 1; i++) {
    const a = route[Math.max(0, i - 1)], b = route[i], c = route[i + 1], d = route[Math.min(route.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) {
      const s = k / 24;
      dots.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s * s * s)));
    }
  }
  const trail = [];
  let run = 0;
  for (let i = 1; i < dots.length; i++) {
    run += Math.hypot(dots[i][0] - dots[i - 1][0], dots[i][1] - dots[i - 1][1]);
    trail.push([dots[i][0], dots[i][1], run]);
  }
  const red = ramp("6a0a16 a81420 de2830 ff5a48 ffa088");

  function draw(t) {
    stamp(base);
    const shift = (t % 12) * 0.75;
    let next = 4 + shift;
    for (const [x, y, s] of trail) {
      if (s < next) continue;
      next += 9;
      paint(screen, circle(x, y, 2), red, { line: "#f6e2ac", lw: 1.2, lum: ball(x, y, 2.4, 2.4) });
    }
    for (const a of [Math.PI / 4, -Math.PI / 4]) {
      const dx = Math.cos(a) * 6, dy = Math.sin(a) * 6;
      paint(screen, capsule(119 - dx, 61 - dy, 119 + dx, 61 + dy, 1.9), red, { line: "#2c0a12", lw: 1.3, lum: () => 0.55 });
    }
    paint(screen, circle(38, 66, 3.6), gold, { line: "#3a1c0c", lw: 1.4, lum: ball(38, 66, 4, 4) });
    const w = Math.sin(t * Math.PI / 12) * 0.16, c = Math.sin(w), s = Math.cos(w);
    paint(screen, poly([[122 + c * 10, 110 - s * 10], [122 + s * 3, 110 + c * 3], [122 - s * 3, 110 - c * 3]]), red, { line: "#2c0a12", lw: 0.8, lum: (x) => x < 122 ? 0.78 : 0.34 });
    paint(screen, poly([[122 - c * 10, 110 + s * 10], [122 + s * 3, 110 + c * 3], [122 - s * 3, 110 - c * 3]]), sea, { line: "#10203c", lw: 0.8, lum: (x) => x < 122 ? 0.5 : 0.1 });
    paint(screen, circle(122, 110, 1.6), gold, { lum: () => 0.9 });
    // 左右の端を波打たせる
    scratch.set(screen);
    screen.fill(0);
    for (let x = 2; x < N - 2; x++) {
      const amp = Math.max(0, (Math.abs(x - 82) - 26) / 42) * 3.6;
      const dy = Math.round(amp * Math.sin(t * Math.PI / 12 + (x < 82 ? 0 : 2.2) + x * 0.045));
      const lit = amp > 1 ? Math.cos(t * Math.PI / 12 + (x < 82 ? 0 : 2.2) + x * 0.045) * amp / 3.6 : 0;
      for (let y = 5; y < N - 5; y++) {
        let v = scratch[(y - dy) * N + x];
        if (v && lit > 0.45) v = lighten(v, 0.14);
        else if (v && lit < -0.55) v = lighten(v, 0.12, 0xff102040);
        screen[y * N + x] = v;
      }
    }
    twinkle(t, 8, 134, 62, 9);
    twinkle(t, 30, 29, 42, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_map_open_hi;
},
function(){
const tool_sleeping_bag_hi = (() => {
  // 丸めた寝袋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function ellipse(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 軸(x0,y0)-(x1,y1)・半径 r の円柱面の明るさ
  function tube(x0, y0, x1, y1, r, k = 0) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1), z = Math.sqrt(1 - s * s);
      const side = -s * (nx * 0.55 + ny * 0.75);
      return 0.22 + k + 0.66 * Math.max(0, side + z * 0.62) + (side < -0.7 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }
  // base の高さを固定して縦に伸び縮みさせ、hop だけ持ち上げる
  function squash(L, sy, hop, base) {
    for (let y = 2; y < N - 2; y++) {
      const s = Math.round(base - (base - y - hop) / sy);
      if (s < 0 || s >= N) continue;
      for (let x = 2; x < N - 2; x++) {
        const v = L.buf[s * N + x];
        if (v) screen[y * N + x] = v;
      }
    }
  }

  // 丸めた寝袋：渦巻き断面、キルトの段、黒ベルト2本
  const orange = ramp("5c1a12 86270e b23a0c d8520e f26f16 ff9126 ffb03c ffd064 ffe79a");
  const blue = ramp("0e1a44 162c6a 1e4494 2860bc 3580dc 4ea0ee 78c0fa aee0ff dcf4ff");
  const black = ramp("0c0810 16111d 221c2c 322c40 4a445a 6c6880");
  const steel = ramp("3c3e54 5c6078 80869e a8aec4 ccd2e2 eef2fa ffffff");
  const nylon = (x, y) => (noise(x * 0.16, y * 0.3) - 0.5) * 0.09 + ((x + y * 2) % 7 === 0 ? -0.035 : 0);
  const bow = y => 13 * Math.sqrt(Math.max(0, 1 - ((y - 86) / 43) ** 2));
  // bow に沿った縦帯
  const band = (x0, x1, pad) => shape((x, y) => {
    const u = x - bow(y);
    return Math.max(x0 - u, u - x1, Math.abs(y - 86) - 39 - pad);
  }, x0 - 1, 46 - pad, x1 + 14, 126 + pad);
  const bag = layer(b => {
    // 持ち手
    const handle = both(cut(ellipse(94, 49, 25, 20), ellipse(94, 49, 16, 12)), box(94, 36, 30, 14));
    paint(b, handle, black, { line: "#08050c", lw: 1.6, bevel: 4, edge: 0.45, base: 0.5 });
    const trunk = union(box(84, 86, 42, 39, 2), ellipse(126, 86, 21, 39));
    const skin = tube(30, 86, 150, 86, 40);
    const quilt = (x, y) => {
      const u = x - bow(y), f = ((u - 40) % 21 + 21) % 21 / 21;
      const seam = f < 0.07 ? -0.24 : f < 0.14 ? -0.1 : 0;
      return seam + Math.sin(f * Math.PI) * 0.14 - 0.07 + (f > 0.5 ? -(f - 0.5) * 0.12 : 0.04) + nylon(x, y) + (Math.abs(y - 62) < 2 && f > 0.2 && f < 0.75 ? 0.09 : 0);
    };
    paint(b, trunk, orange, { lum: skin, tex: quilt });
    const tail = both(trunk, shape((x, y) => 113 - (x - bow(y)), 110, 40, 150, 130));
    paint(b, tail, blue, { lum: skin, tex: (x, y) => nylon(x, y) + (Math.abs(x - bow(y) - 115) < 1.2 ? 0.26 : 0) + (Math.abs(x - bow(y) - 127) < 1 ? -0.14 : 0) });
    // ベルトと留め具
    for (const x0 of [57, 91]) {
      paint(b, shape((x, y) => { const u = x - bow(y); return Math.max(x0 + 10 - u, u - x0 - 14, Math.abs(y - 86) - 38); }, x0, 48, x0 + 28, 124), orange, { lum: () => 0.14 });
      paint(b, band(x0, x0 + 10, 2), black, { line: "#08050c", lw: 1.2, lum: skin, tex: (x, y) => (Math.abs(x - bow(y) - x0 - 2) < 0.8 || Math.abs(x - bow(y) - x0 - 8) < 0.8 ? (y % 4 < 2 ? 0.26 : 0) : (noise(x * 0.8, y * 0.8) - 0.5) * 0.12) - 0.08 });
      const cx = x0 + 5 + bow(70);
      paint(b, box(cx, 70, 9, 8, 3), steel, { line: "#14101c", lw: 1.8, bevel: 4, edge: 0.45, base: 0.66 });
      paint(b, box(cx, 70, 4.5, 3, 1), black, { line: "#50546c", lw: 1, lum: () => 0.2 });
      paint(b, box(cx, 70, 1.4, 6, 1), steel, { lum: (i, j) => 0.95 - (j - 64) * 0.04 });
    }
    // 左の渦巻き断面
    const end = ellipse(45, 86, 23, 40);
    paint(b, end, orange, { line: "#3a100c", lw: 2, lum: () => 0.3 });
    for (let y = 46; y <= 126; y++) {
      for (let x = 22; x <= 68; x++) {
        if (end.d(x, y) > -2) continue;
        const u = (x - 47) / 22, v = (y - 89) / 39, r = Math.hypot(u, v), a = Math.atan2(v, u);
        const turns = r * 3.4 - a / (Math.PI * 2), f = turns - Math.floor(turns), ring = Math.floor(turns);
        const cloth = ring % 2 === 0 ? orange : blue;
        let l = 0.62 + Math.sin(f * Math.PI) * 0.24 - 0.22 * u - 0.24 * v + nylon(x, y);
        if (f < 0.12 || f > 0.93) l = 0.04;
        else if (f < 0.24) l -= 0.16;
        if (r < 0.14) l = 0.02;
        paint(b, box(x, y, 0.4, 0.4), cloth, { lum: () => l });
      }
    }
    paint(b, cut(end, ellipse(45, 86, 20, 37)), orange, { lum: ball(45, 86, 25, 42, 0.08) });
    // 右端の絞り口とひも
    paint(b, ellipse(141, 86, 4, 9), blue, { line: "#0c1234", lw: 1.4, lum: (x, y) => Math.abs(y - 86) % 3 < 1 ? 0.14 : 0.34 });
    paint(b, capsule(142, 88, 145, 106, 1.3), steel, { line: "#14101c", lw: 1.2, lum: () => 0.62 });
    paint(b, box(145, 111, 4, 6, 3), steel, { line: "#14101c", lw: 1.6, lum: ball(145, 111, 5, 7) });
  }, "#2a0e16");

  function draw(t) {
    const p = (t % 24) / 24;
    const air = p < 0.6 ? Math.sin(p / 0.6 * Math.PI) : 0;
    const sy = p < 0.6 ? 1 + air * 0.035 : 1 - Math.sin((p - 0.6) / 0.4 * Math.PI) * 0.075;
    const hop = Math.round(air * 7);
    squash(bag, sy, hop, 126);
    // 布地を走る光
    if (t >= 6 && t < 26) {
      const pos = 20 + (t - 6) * 11;
      for (const i of bag.fill) {
        const x = i % N, y = (i / N) | 0, q = Math.abs(x + y * 0.55 - pos), j = i - hop * N;
        if (q < 6 && screen[j] === bag.buf[i] && ((screen[j] >> 8) & 255) > 40) screen[j] = lighten(screen[j], q < 2.5 ? 0.45 : 0.22);
      }
    }
    twinkle(t, 10, 29, 37, 10);
    twinkle(t, 22, 140, 45, 9);
    twinkle(t, 36, 146, 130, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_sleeping_bag_hi;
},
function(){
const tool_axe_woodcutter_hi = (() => {
  // 薪割り斧　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  function turn(s, cx, cy, a) {
    const c = Math.cos(a), n = Math.sin(a);
    const q = [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]].map(([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]);
    return shape((x, y) => s.d(cx + (x - cx) * c + (y - cy) * n, cy - (x - cx) * n + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 軸(x0,y0)-(x1,y1)・半径 r の円柱面の明るさ
  function tube(x0, y0, x1, y1, r, k = 0) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1), z = Math.sqrt(1 - s * s);
      const side = -s * (nx * 0.55 + ny * 0.75);
      return 0.22 + k + 0.66 * Math.max(0, side + z * 0.62) + (side < -0.7 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 薪割り斧：反った木柄と黒鉄の刃
  const wood = ramp("32140a 52240c 753810 9c5216 bd6e22 d98c34 eeac52 fbcf80");
  const leather = ramp("240e0c 3c1812 58261a 783822 9a5030 bc7048");
  const iron = ramp("0d0b14 191724 282738 39394e 4e5068 6a6e88 8c92aa");
  const steel = ramp("4a5068 6a728c 8e98b0 b2bcd0 d2dbea ecf3fc ffffff");
  // 柄の中心線（3次ベジェ）
  const P = [[31, 141], [54, 126], [68, 82], [113, 31]];
  const spine = [];
  for (let i = 0; i <= 12; i++) {
    const s = i / 12, m = 1 - s;
    spine.push([0, 1].map(k => m * m * m * P[0][k] + 3 * m * m * s * P[1][k] + 3 * m * s * s * P[2][k] + s * s * s * P[3][k]));
  }
  const thick = s => s < 0.07 ? 9.5 - s * 34 : s < 0.45 ? 6.8 : 6.8 + (s - 0.45) * 2;
  const grip = union(...spine.slice(1).map((q, i) => capsule(spine[i][0], spine[i][1], q[0], q[1], thick(i / 12), thick((i + 1) / 12))));
  // 中心線上の位置と左右のずれ
  function along(x, y) {
    let best = 1e9, pos = 0, side = 0;
    for (let i = 0; i < 12; i++) {
      const [ax, ay] = spine[i], ex = spine[i + 1][0] - ax, ey = spine[i + 1][1] - ay;
      const s = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1);
      const dx = x - ax - ex * s, dy = y - ay - ey * s, d = dx * dx + dy * dy;
      if (d < best) { best = d; pos = (i + s) / 12; side = (ex * dy - ey * dx) / Math.hypot(ex, ey) / thick(pos); }
    }
    return [pos, clamp(side, -1, 1)];
  }
  const round = s => 0.24 + 0.58 * Math.max(0, -s * 0.62 + Math.sqrt(1 - s * s) * 0.66) + (s > 0.78 ? 0.12 : 0);
  // 刃の座標：a は刃先向き、b は柄の上向き
  const at = (a, b) => [101 + a * 0.75 + b * 0.66, 45 + a * 0.66 - b * 0.75];
  const local = (x, y) => [(x - 101) * 0.75 + (y - 45) * 0.66, (x - 101) * 0.66 - (y - 45) * 0.75];
  const headShape = poly([[-20, 10], [-22, 0], [-20, -11], [-8, -12], [7, -13], [19, -20], [34, -33], [43, -27], [49, -15], [51, -2], [48, 11], [41, 22], [34, 28], [21, 17], [7, 12], [-8, 11]].map(q => at(q[0], q[1])));
  const rim = [[34, -33], [43, -27], [49, -15], [51, -2], [48, 11], [41, 22], [34, 28]].map(q => at(q[0], q[1]));
  const rimParts = rim.slice(1).map((q, i) => capsule(rim[i][0], rim[i][1], q[0], q[1], 0));
  function toRim(x, y) {
    let m = 1e9;
    for (const s of rimParts) m = Math.min(m, s.d(x, y));
    return m;
  }
  const haft = layer(b => {
    paint(b, grip, wood, { lum: (x, y) => {
      const [p, s] = along(x, y);
      const vein = Math.sin(s * 8 + noise(p * 14, s * 2.2) * 5.5);
      return round(s) + (vein > 0.82 ? -0.2 : vein < -0.9 ? 0.09 : 0) + (noise(p * 60, s * 7) - 0.5) * 0.12;
    } });
    const wrap = both(grip, shape((x, y) => { const p = along(x, y)[0]; return Math.max(0.085 - p, p - 0.31) * 150; }, 22, 100, 75, 150));
    paint(b, wrap, leather, { line: "#1c0806", lw: 1.2, lum: (x, y) => {
      const [p, s] = along(x, y), f = ((p * 26 + s * 0.55) % 1 + 1) % 1;
      return round(s) * 0.92 + (f < 0.18 ? -0.3 : f < 0.4 ? 0.14 : 0) + (noise(x * 0.7, y * 0.7) - 0.5) * 0.14;
    } });
    for (const p of [0.08, 0.315]) {
      const i = Math.round(p * 12), [x, y] = spine[i], [u, v] = spine[i + 1], L = Math.hypot(u - x, v - y), nx = -(v - y) / L * 7, ny = (u - x) / L * 7;
      paint(b, capsule(x - nx, y - ny, x + nx, y + ny, 2.3), steel, { line: "#1c0806", lw: 1, lum: tube(x - nx, y - ny, x + nx, y + ny, 2.3, -0.12) });
    }
  }, "#220c08");
  const head = layer(b => {
    paint(b, headShape, iron, { base: 0.5, grad: 0.34, bevel: 6, edge: 0.46, tex: (x, y) => {
      const [a, c] = local(x, y);
      return (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.95 ? 0.14 : 0) + (a > 12 && a < 30 && Math.abs(c + 2 + (a - 12) * 0.15) < 2 ? 0.14 : 0);
    } });
    paint(b, both(headShape, shape((x, y) => toRim(x, y) - 12, 60, 20, 162, 130)), steel, { lum: (x, y) => {
      const q = toRim(x, y), [a, c] = local(x, y);
      if (q > 10.4) return 0.04;
      return (q < 2.6 ? 0.98 : q < 6 ? 0.72 - c * 0.004 : 0.48 - c * 0.004) + (Math.sin(Math.hypot(a, c) * 2.4) > 0.9 ? -0.1 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.1;
    } });
    for (const [a, c] of [[-13, -4], [-13, 4]]) {
      const [x, y] = at(a, c);
      paint(b, circle(x, y, 2.4), steel, { line: "#0c0a12", lw: 1.2, lum: ball(x, y, 2.6, 2.6) });
    }
    // 柄の頭とくさび
    const [kx, ky] = at(1, 14);
    paint(b, box(kx, ky, 6.6, 4.6, 2, 0.72), wood, { line: "#220c08", lw: 1.4, base: 0.72, bevel: 3 });
    paint(b, box(kx, ky, 4.6, 1.2, 0, 0.72), steel, { line: "#3a1c0c", lw: 0.8, lum: () => 0.55 });
  }, "#141020");
  const chips = ramp("7a4416 c88438 f0bc6c ffe4ac");

  function draw(t) {
    const dy = Math.round(2 * Math.sin(t * Math.PI / 24));
    stamp(haft, 0, dy);
    stamp(head, 0, dy);
    if (t >= 4 && t < 28) {
      const s = (t - 4) / 23;
      shine(head, 130 + s * 110, 7, 0, dy, 0.55, 0.7);
      const k = s * (rim.length - 1.001), i = Math.floor(k), f = k - i;
      sparkle(rim[i][0] + (rim[i + 1][0] - rim[i][0]) * f, rim[i][1] + (rim[i + 1][1] - rim[i][1]) * f + dy, 6 + 6 * Math.sin(s * Math.PI), "#bfe4ff", "#20283c");
    }
    for (const [x, y, a, ph] of [[92, 132, 0.5, 0], [112, 126, -0.7, 2.2], [74, 146, -0.2, 4]]) {
      const oy = Math.round(2 * Math.sin(t * Math.PI / 12 + ph));
      paint(screen, turn(poly([[x - 7, y + oy], [x - 2, y - 4 + oy], [x + 7, y - 1 + oy], [x + 2, y + 4 + oy]]), x, y + oy, a), chips, { line: "#3a1c0c", lw: 1.6, base: 0.62, bevel: 3 });
    }
    twinkle(t, 34, 44, 44, 9);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_axe_woodcutter_hi;
},
function(){
const tool_handsaw_wood_hi = (() => {
  // 大工ののこぎり　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function ellipse(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function turn(s, cx, cy, a) {
    const c = Math.cos(a), n = Math.sin(a);
    const q = [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]].map(([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]);
    return shape((x, y) => s.d(cx + (x - cx) * c + (y - cy) * n, cy - (x - cx) * n + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 大工ののこぎり：銀の刃と木の握り、引き挽きの動き
  const steel = ramp("3e465e 566078 747f98 93a0b8 b3bfd4 cfd9e8 e8f0f9 ffffff");
  const wood = ramp("3a180a 5c2a0e 824012 a75a1a c67828 e0983e f2bc64 ffdc94");
  const brass = ramp("5a3808 8a5a0e bd8618 e6b42c ffd858 fff2a8");
  const dust = ramp("8a5220 c88c42 eebc70 ffe0a4");
  const ux = 0.835, uy = -0.55;
  const at = (a, b) => [21 + a * ux - b * uy, 116 + a * uy + b * ux];
  const local = (x, y) => [(x - 21) * ux + (y - 116) * uy, -(x - 21) * uy + (y - 116) * ux];
  const P = list => poly(list.map(q => at(q[0], q[1])));
  const edgeB = a => 9 + a * 0.15;
  const teeth = [];
  for (let a = 102; a > 2; a -= 8.6) teeth.push([a, edgeB(a) - 0.5], [a - 1.2, edgeB(a) + 9.5], [a - 8.6, edgeB(a - 8.6) - 0.5]);
  const blade = P([[0, -3], [6, -7], [104, -19], [106, 25], ...teeth, [0, 11]]);
  const gripOuter = P([[91, -23], [107, -27], [122, -32], [137, -28], [147, -14], [149, 6], [143, 26], [131, 37], [116, 36], [106, 30], [112, 17], [100, 12], [95, -4]]);
  const gripHole = turn(ellipse(...at(128, 3), 11, 15), ...at(128, 3), -0.58);
  const saw = layer(b => {
    paint(b, blade, steel, { base: 0.56, grad: 0.3, bevel: 3, edge: 0.3, tex: (x, y) => {
      const [a, c] = local(x, y), t = c - edgeB(a);
      let l = (noise(a * 0.045, c * 0.85) - 0.5) * 0.22 + (noise(a * 0.3, c * 2) - 0.5) * 0.07;
      if (Math.abs(c + 4 - a * 0.02) < 2.6) l += 0.2;
      if (t > -7 && t < -5) l -= 0.18;
      if (t >= -5 && t < -1) l += 0.1;
      if (t >= 0) l += (((102 - a) % 8.6) + 8.6) % 8.6 < 3 ? 0.3 : -0.08;
      if (c < -a * 0.12 - 5) l -= 0.2;
      return l;
    } });
    const [mx, my] = at(72, -1);
    paint(b, circle(mx, my, 6.5), brass, { line: "#5c6078", lw: 1.4, lum: ball(mx, my, 7, 7) });
    paint(b, circle(mx, my, 3), brass, { line: "#7a4e0c", lw: 1, lum: ball(mx, my, 4, 4, -0.2) });
  }, "#1a1a2c");
  const handle = layer(b => {
    paint(b, cut(gripOuter, gripHole), wood, { base: 0.56, grad: 0.3, bevel: 9, edge: 0.44, line: "#2a1008", lw: 1, tex: (x, y) => {
      const [a, c] = local(x, y);
      const ring = Math.sin(c * 0.55 + noise(a * 0.05, c * 0.09) * 7);
      return (ring > 0.8 ? -0.17 : ring < -0.92 ? 0.08 : 0) + (noise(a * 0.2, c * 1.1) - 0.5) * 0.12;
    } });
    paint(b, cut(shape((x, y) => gripHole.d(x, y) - 3.5, gripHole.x0 - 4, gripHole.y0 - 4, gripHole.x1 + 4, gripHole.y1 + 4), gripHole), wood, { lum: (x, y) => 0.34 + (y - at(128, 3)[1]) * 0.018 });
    for (const [a, c] of [[101, -13], [103, 4], [119, 27]]) {
      const [x, y] = at(a, c);
      paint(b, circle(x, y, 4.4), brass, { line: "#3a1c08", lw: 1.6, lum: ball(x, y, 4.8, 4.8) });
      paint(b, capsule(x - 2.2, y - 1.6, x + 2.2, y + 1.6, 0.7), brass, { lum: () => 0.14 });
    }
  }, "#24100a");

  function draw(t) {
    const s = Math.sin(t * Math.PI / 12) * 4.2, dx = Math.round(s * ux), dy = Math.round(s * uy);
    stamp(saw, dx, dy);
    stamp(handle, dx, dy);
    // 銀歯に沿って走る光
    const g = ((t + 44) % 24) / 20;
    if (g <= 1) {
      shine(saw, 30 + g * 130, 6, dx, dy, 0.65, 0.35);
      const a = 4 + g * 92, [x, y] = at(a, edgeB(a) + 6);
      sparkle(x + dx, y + dy, 5 + 6 * Math.sin(g * Math.PI), "#bfe4ff", "#1c2438");
    }
    // おがくず
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 16 / 3) % 24) / 24;
      const [x, y] = at(30 + (i * 23) % 58, edgeB(40) + 15);
      const px = Math.round(x + p * ((i % 3) * 5 - 3)), py = Math.round(y + p * p * 24 + (i % 2) * 3);
      if (py < 151) paint(screen, box(px, py, p < 0.7 ? 2.2 : 1.4, p < 0.7 ? 1.7 : 1.2, 0.6, i), dust, { line: "#4a2408", lw: 1.1, lum: (u, v) => 0.95 - (u - px + v - py) * 0.12 - (i % 3) * 0.14 });
    }
    twinkle(t, 30, 44, 56, 9);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_handsaw_wood_hi;
},
function(){
const tool_magnifying_blue_hi = (() => {
  // 青い虫眼鏡　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 軸(x0,y0)-(x1,y1)・半径 r の円柱面の明るさ
  function tube(x0, y0, x1, y1, r, k = 0) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1), z = Math.sqrt(1 - s * s);
      const side = -s * (nx * 0.55 + ny * 0.75);
      return 0.22 + k + 0.66 * Math.max(0, side + z * 0.62) + (side < -0.7 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 青い虫眼鏡：青い枠、白い持ち手、レンズを滑る光
  const blue = ramp("0e1650 152680 1c3cae 245ad6 317af0 4c9cff 7cc0ff bce2ff f0fbff");
  const glass = ramp("4f8fc4 66a8d6 80bfe4 9bd2ee b4e2f6 cbeefb e0f7fe f4fdff");
  const white = ramp("6c7298 8a92b6 a9b2d2 c6cee6 dee4f4 f0f4fd ffffff");
  const cx = 66, cy = 65;
  const ringLum = (x, y) => {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) || 1, s = clamp((r - 44) / 7.5, -1, 1), z = Math.sqrt(1 - s * s);
    const lit = -(dx * 0.55 + dy * 0.75) / r * s + z * 0.62;
    let l = 0.2 + 0.62 * Math.max(0, lit);
    if (lit > 1.02) l += 0.3;
    if (s > 0.6 && dx + dy > 30) l += 0.16;
    return l;
  };
  const lens = layer(b => {
    // 持ち手
    paint(b, capsule(113, 112, 136, 135, 10.5), white, { line: "#161c40", lw: 1.8, lum: tube(113, 112, 136, 135, 10.5, 0.04) });
    paint(b, capsule(118, 117, 130, 129, 1.6), white, { lum: (x, y) => 0.98 });
    for (const k of [122, 128]) paint(b, capsule(k - 6, k + 5, k + 7, k - 8, 1), white, { lum: () => 0.3 });
    paint(b, capsule(136, 135, 139, 138, 10.5), blue, { line: "#0c1030", lw: 1.8, lum: tube(116, 115, 139, 138, 11) });
    paint(b, capsule(102, 101, 111, 110, 8.5), blue, { line: "#0c1030", lw: 1.8, lum: tube(102, 101, 111, 110, 8.5, -0.06) });
    paint(b, capsule(114, 107, 108, 113, 3.2), white, { line: "#161c40", lw: 1.4, lum: tube(114, 107, 108, 113, 3.2) });
    paint(b, circle(cx, cy, 51.5), blue, { line: "#0c1030", lw: 1.8, lum: ringLum });
    paint(b, circle(cx, cy, 39.5), blue, { lum: (x, y) => (x + y > cx + cy ? 0.62 : 0.04) });
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4;
      const x = cx + Math.cos(a) * 45.5, y = cy + Math.sin(a) * 45.5;
      paint(b, circle(x, y, 2), white, { line: "#152680", lw: 1, lum: ball(x, y, 2.2, 2.2) });
    }
  }, "#0c1030");
  const pane = layer(b => {
    paint(b, circle(cx, cy, 37), glass, { lum: (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      let l = 0.6 + (dx + dy) * 0.0046 + (noise(x * 0.06, y * 0.06) - 0.5) * 0.08;
      if (r > 30 && dx + dy < -8) l -= (r - 30) * 0.055;
      if (r > 29 && dx + dy > 14) l += 0.22;
      return l;
    } });
  }, "#2c5c9c", 1);
  const glare = cut(circle(cx, cy, 31), circle(cx + 4, cy + 4.5, 30));
  const arc = both(glare, poly([[20, 20], [84, 20], [20, 84]]));

  function draw(t) {
    const dy = Math.round(2 * Math.sin(t * Math.PI / 24));
    stamp(lens, 0, dy);
    stamp(pane, 0, dy);
    const move = s => shape((x, y) => s.d(x, y - dy), s.x0, s.y0 + dy, s.x1, s.y1 + dy);
    paint(screen, move(arc), white, { lum: () => 0.99 });
    paint(screen, move(circle(49, 77, 2.6)), white, { lum: () => 0.99 });
    paint(screen, move(circle(83, 45, 1.6)), white, { lum: () => 0.99 });
    const g = (t % 24) / 18;
    if (g <= 1) {
      const pos = 68 + g * 126;
      for (const i of pane.fill) {
        const x = i % N, y = (i / N) | 0, q = x + y * 0.75 - pos;
        const j = i + dy * N;
        if (Math.abs(q) < 7) screen[j] = lighten(screen[j], Math.abs(q) < 4 ? 0.82 : 0.45);
        else if (q > 11 && q < 15) screen[j] = lighten(screen[j], 0.65);
      }
      shine(lens, pos + 14, 5, 0, dy, 0.35, 0.75);
    }
    twinkle(t, 4, 133, 34, 10, "#7cd0ff", "#10245c");
    twinkle(t, 20, 30, 126, 9, "#7cd0ff", "#10245c");
    twinkle(t, 34, 116, 17, 7, "#7cd0ff", "#10245c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_magnifying_blue_hi;
},
function(){
const tool_brass_candlestick_hi = (() => {
  // 真鍮の燭台灯り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function ellipse(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 真鍮の燭台：持ち手付きの皿、ろうの垂れた白いろうそく、揺れる炎
  const brass = ramp("3c1c08 66360a 93560e bd7c14 dea222 f6c438 ffdf66 fff0a4 fffde0");
  const wax = ramp("8c7c78 ab9c92 c6b8aa ded2c0 efe6d4 fbf5e8 ffffff");
  const metal = (x, y) => (noise(x * 0.3, y * 0.09) - 0.5) * 0.12;
  const disc = (cx, cy, rx, ry, k = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return 0.58 + k - u * 0.26 - v * 0.14 + (Math.abs(u + 0.42) < 0.12 ? 0.22 : 0) + (Math.abs(u - 0.55) < 0.06 ? 0.14 : 0);
  };
  const side = (cx, hw, k = 0) => (x, y) => {
    const u = clamp((x - cx) / hw, -1, 1);
    let l = 0.5 + k - u * 0.3 + Math.sqrt(1 - u * u) * 0.08;
    if (Math.abs(u + 0.55) < 0.13) l += 0.34;
    if (Math.abs(u - 0.2) < 0.08) l -= 0.18;
    if (u > 0.86) l += 0.2;
    return l;
  };
  const stand = layer(b => {
    // 持ち手の輪
    const ring = cut(ellipse(134, 117, 17, 16), ellipse(133, 117, 8, 7.5));
    paint(b, ring, brass, { line: "#2c1204", lw: 1.4, base: 0.54, bevel: 6, edge: 0.55, tex: metal });
    paint(b, ellipse(134, 101, 11, 4.5, -0.12), brass, { line: "#2c1204", lw: 1.6, lum: disc(134, 101, 11, 4.5, 0.1), tex: metal });
    // 皿の厚みと上面
    const rim = union(ellipse(73, 133, 55, 16), box(73, 129, 55, 4));
    paint(b, rim, brass, { line: "#2c1204", lw: 1.6, lum: side(73, 56, -0.06), tex: metal });
    paint(b, ellipse(73, 128, 56, 17), brass, { line: "#4c2406", lw: 1.4, lum: disc(73, 128, 56, 17, 0.14), tex: metal });
    paint(b, ellipse(73, 128.5, 49, 13), brass, { lum: (x, y) => (y < 128 ? 0.22 : 0.9) - (x - 73) * 0.002 });
    paint(b, ellipse(73, 130, 46, 11), brass, { lum: disc(73, 130, 46, 11, -0.08), tex: metal });
    paint(b, ellipse(75, 128, 29, 7.5), brass, { lum: () => 0.22 });
    // 受け筒
    paint(b, ellipse(73, 125, 27, 7), brass, { line: "#3c1c06", lw: 1.2, lum: side(73, 27), tex: metal });
    paint(b, union(box(73, 112, 18, 12), ellipse(73, 122, 18, 5)), brass, { line: "#3c1c06", lw: 1.2, lum: side(73, 18), tex: metal });
    paint(b, ellipse(73, 103, 25, 7), brass, { line: "#3c1c06", lw: 1.4, lum: side(73, 25, -0.08) });
    paint(b, ellipse(73, 100, 25, 6.5), brass, { lum: disc(73, 100, 25, 6.5, 0.2), tex: metal });
    paint(b, ellipse(73, 100, 17, 4), brass, { lum: () => 0.16 });
    for (let x = 62; x <= 86; x += 8) paint(b, circle(x, 114, 1.8), brass, { line: "#5a2e08", lw: 1, lum: ball(x, 114, 2, 2, 0.1) });
    // ろうそく
    const body = union(box(73, 80, 14, 21, 2), ellipse(73, 100, 14, 3.5));
    paint(b, body, wax, { line: "#4a3428", lw: 1.6, lum: (x, y) => {
      const u = (x - 73) / 14;
      return 0.74 - u * 0.3 + (Math.abs(u + 0.45) < 0.14 ? 0.18 : 0) + (u > 0.82 ? 0.14 : 0) - (y > 95 ? (y - 95) * 0.04 : 0) + (y < 70 ? (70 - y) * 0.02 : 0);
    } });
    paint(b, ellipse(73, 59, 14.5, 4.8), wax, { line: "#8c6a54", lw: 1.2, lum: (x, y) => 0.92 - (x - 73) * 0.012 });
    paint(b, ellipse(73, 59.5, 9, 2.8), wax, { lum: (x, y) => y < 59.5 ? 0.42 : 0.66 });
    for (const [x, y0, y1, r] of [[63, 60, 76, 3.2], [68, 61, 66, 2.6], [83, 61, 71, 3], [87, 60, 87, 2.7]]) {
      paint(b, union(capsule(x, y0, x, y1, r * 0.75), circle(x, y1, r)), wax, { line: "#8c6a54", lw: 1, base: 0.72, bevel: 3, edge: 0.45 });
      paint(b, circle(x - 1, y1 - 1, 0.9), wax, { lum: () => 0.99 });
    }
    paint(b, capsule(73, 59, 74, 50, 1.3), brass, { line: "#2a140c", lw: 0.9, lum: (x, y) => y < 53 ? 0.02 : 0.2 });
  }, "#2c1204");
  const f0 = ramp("c42c10 e44c12 f86c14");
  const f1 = ramp("f88414 ffa41e ffc02c");
  const f2 = ramp("ffcc30 ffe250 fff07c");
  const f3 = ramp("fff4a8 fffbd8 ffffff");
  const blueFlame = ramp("2c4cb4 4c7cdc 90b8f8");
  function flame(h, w, sway, base) {
    const L = [], R = [];
    for (let i = 0; i <= 12; i++) {
      const v = i / 12, hw = w * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.pow(v, 0.6))), 0.85) * (1 - 0.3 * v);
      const x = 74 + sway * v * v + Math.sin(v * 5) * sway * 0.14, y = base - v * h;
      L.push([x - hw, y]); R.push([x + hw, y]);
    }
    return poly(L.concat(R.slice(1, -1).reverse()));
  }

  function draw(t) {
    stamp(stand);
    const h = 38 + 3 * Math.sin(t * Math.PI / 6) + 2 * Math.sin(t * Math.PI / 4 + 1);
    const sway = 4.5 * Math.sin(t * Math.PI / 12) + 2 * Math.sin(t * Math.PI / 4);
    const flick = 0.5 + 0.5 * Math.sin(t * Math.PI / 4);
    // ろうの上に映る暖かい光
    for (const i of stand.fill) {
      const x = i % N, y = (i / N) | 0;
      if (y > 92 || x < 56 || x > 92) continue;
      const q = 1 - Math.hypot(x - 73, (y - 56) * 0.8) / 30;
      if (q > 0 && q * (0.8 + 0.2 * flick) > B4[(y & 3) * 4 + (x & 3)] / 40) screen[i] = lighten(screen[i], 0.35 * q + 0.1, 0xff48b4ff);
    }
    paint(screen, flame(h, 12.5, sway, 54), f0, { line: "#8a2008", lw: 2, lum: (x, y) => (y - 20) / 36 });
    paint(screen, flame(h * 0.74, 9, sway * 0.7, 53), f1, { lum: (x, y) => (y - 26) / 28 });
    paint(screen, flame(h * 0.5, 6.2, sway * 0.45, 52), f2, { lum: (x, y) => (y - 34) / 18 });
    paint(screen, ellipse(74 + sway * 0.1, 46, 2.8, 5.4), f3, { lum: (x, y) => 0.3 + (y - 40) / 12 });
    paint(screen, ellipse(74, 52.5, 3.4, 2), blueFlame, { lum: (x, y) => 0.5 });
    paint(screen, capsule(73.5, 54, 74, 49, 1), f0, { lum: () => 0.1 });
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48, side = i % 2 ? 1 : -1;
      const x = Math.round(73 + side * (18 + p * 12) + Math.sin(p * 9 + i) * 4), y = Math.round(52 - p * 36);
      const r = p < 0.65 ? 1.6 : 1;
      paint(screen, poly([[x, y - r * 2], [x + r, y], [x, y + r * 1.6], [x - r, y]]), f1, { line: "#9a300c", lw: 1.2, lum: () => 0.9 - p });
    }
    twinkle(t, 6, 36, 123, 8);
    twinkle(t, 28, 137, 110, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_brass_candlestick_hi;
},
function(){
const tool_stopwatch_red_hi = (() => {
  // 赤いタイマー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 軸(x0,y0)-(x1,y1)・半径 r の円柱面の明るさ
  function tube(x0, y0, x1, y1, r, k = 0) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1), z = Math.sqrt(1 - s * s);
      const side = -s * (nx * 0.55 + ny * 0.75);
      return 0.22 + k + 0.66 * Math.max(0, side + z * 0.62) + (side < -0.7 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 赤いタイマー：刻む針と弾むボタン
  const red = ramp("3e0414 660a1a 901022 be1a28 e22c30 f64a3c ff7458 ffa488 ffdcd0");
  const silver = ramp("393c58 565a78 7a80a0 a0a6c0 c4cade e4e8f4 ffffff");
  const face = ramp("9ea2c0 bcc0d8 d6d9ea e8ebf5 f6f8fd ffffff");
  const ink = ramp("100a1c 221a34 3c3454 5e5876");
  const cx = 82, cy = 92;
  const dome = (r, w) => (x, y) => {
    const dx = x - cx, dy = y - cy, q = Math.hypot(dx, dy) || 1, s = clamp((q - (r - w)) / w, -1, 1), z = Math.sqrt(1 - s * s);
    const lit = -(dx * 0.55 + dy * 0.75) / q * s + z * 0.62;
    return 0.2 + 0.6 * Math.max(0, lit) + (lit > 1.01 ? 0.28 : 0) + (s > 0.55 && dx + dy > 34 ? 0.16 : 0);
  };
  const body = layer(b => {
    paint(b, circle(cx, cy, 55), red, { line: "#24040e", lw: 1.4, lum: dome(55, 7) });
    paint(b, circle(cx, cy, 47), silver, { line: "#3e0414", lw: 1.6, lum: (x, y) => 0.62 - (x - cx + y - cy) * 0.0068 + (Math.abs(x - cx - (y - cy)) < 7 ? 0.16 : 0) });
    paint(b, circle(cx, cy, 43), silver, { line: "#565a78", lw: 1, lum: (x, y) => 0.34 + (x - cx + y - cy) * 0.006 });
    paint(b, circle(cx, cy, 40.5), face, { lum: (x, y) => {
      const q = Math.hypot(x - cx, y - cy);
      return 0.93 - (x - cx + y - cy) * 0.0024 - (q > 35 && x - cx + y - cy < 0 ? (q - 35) * 0.07 : 0);
    } });
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, c = Math.sin(a), s = -Math.cos(a), major = i % 5 === 0;
      const r0 = major ? (i % 15 ? 31 : 29) : 35;
      paint(b, capsule(cx + c * r0, cy + s * r0, cx + c * 37, cy + s * 37, major ? (i % 15 ? 1.1 : 1.8) : 0.5), i ? ink : red, { lum: () => i ? (major ? 0.2 : 0.7) : 0.4 });
    }
    // 小窓
    paint(b, circle(cx, cy + 18, 11), face, { line: "#7a80a0", lw: 1.2, lum: (x, y) => 0.5 + (y - cy - 18) * 0.032 });
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      paint(b, circle(cx + Math.cos(a) * 8.4, cy + 18 + Math.sin(a) * 8.4, i % 3 ? 0.5 : 1), ink, { lum: () => 0.5 });
    }
  }, "#24040e");
  const studs = layer(b => {
    for (const sx of [-1, 1]) {
      const x0 = cx + sx * 34, y0 = 52, x1 = cx + sx * 45, y1 = 41;
      paint(b, capsule(x0, y0, x1 - sx * 3, y1 + 3, 5), silver, { line: "#24040e", lw: 1.4, lum: tube(x0, y0, x1, y1, 5) });
      paint(b, capsule(x1 - sx * 3.5, y1 - 3.5, x1 + sx * 3.5, y1 + 3.5, 4.6), red, { line: "#24040e", lw: 1.6, lum: ball(x1 - 1, y1 - 1, 9, 9) });
    }
  }, "#24040e");
  const crown = layer(b => {
    paint(b, box(cx, 33, 7, 9, 2), silver, { line: "#1c1430", lw: 1.4, lum: tube(cx, 24, cx, 44, 7.5) });
    for (let y = 29; y <= 37; y += 4) paint(b, box(cx, y, 7, 0.7), silver, { lum: () => 0.16 });
    paint(b, box(cx, 20, 15, 7.5, 4), red, { line: "#24040e", lw: 1.6, lum: (x, y) => tube(cx, 12, cx, 30, 16, 0.02)(x, y) - (y - 20) * 0.018 });
    for (let x = cx - 9; x <= cx + 9; x += 4.5) paint(b, box(x, 21.5, 0.8, 4.5), red, { lum: (i) => i < cx - 3 ? 0.62 : 0.22 });
    paint(b, capsule(cx - 10, 15.5, cx - 2, 15.5, 1), red, { lum: () => 0.95 });
  }, "#24040e");
  const neck = layer(b => {
    paint(b, box(cx, 38, 12, 4, 2), silver, { lum: tube(cx, 30, cx, 46, 13) });
  }, "#24040e");
  function hand(a, tail, len, x, y, r, m, l) {
    const c = Math.sin(a), s = -Math.cos(a);
    paint(screen, union(capsule(x - c * tail, y - s * tail, x, y, r * 1.2, r), capsule(x, y, x + c * len, y + s * len, r, 0.6)), m, { line: "#8088a8", lw: 0.7, lum: () => l });
  }

  function draw(t) {
    const press = [0, 3, 6, 5, 3, 1, -1, -1][t % 24] || 0;
    stamp(crown, 0, press);
    stamp(studs);
    stamp(neck);
    stamp(body);
    const g = (t % 24) / 16;
    if (g <= 1) shine(body, 70 + g * 150, 7, 0, 0, 0.45, 0.7);
    // ガラスの映り込み
    paint(screen, both(cut(circle(cx, cy, 27), circle(cx + 3, cy + 3.5, 26.5)), poly([[40, 50], [86, 50], [40, 96]])), face, { lum: () => 0.36 });
    const step = Math.floor(t / 4), k = step + [0.62, 1.14, 0.97, 1][t % 4];
    hand(t * Math.PI / 6, 3, 8, cx, cy + 18, 1.1, red, 0.45);
    paint(screen, circle(cx, cy + 18, 1.6), ink, { lum: () => 0.5 });
    hand(k * Math.PI / 6, 11, 35, cx, cy, 2.1, ink, 0.12);
    paint(screen, circle(cx, cy, 4.6), red, { line: "#24040e", lw: 1.2, lum: ball(cx, cy, 5, 5) });
    paint(screen, circle(cx - 1, cy - 1, 1.3), face, { lum: () => 0.99 });
    twinkle(t, 2, 30, 30, 9);
    twinkle(t, 18, 139, 128, 10);
    twinkle(t, 32, 27, 134, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_stopwatch_red_hi;
},
function(){
const tool_mail_letter_hi = (() => {
  // 赤い封蝋の手紙　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function union(...list) {
    return shape((x, y) => { let m = 1e9; for (const s of list) m = Math.min(m, s.d(x, y)); return m; },
      Math.min(...list.map(s => s.x0)), Math.min(...list.map(s => s.y0)), Math.max(...list.map(s => s.x1)), Math.max(...list.map(s => s.y1)));
  }
  // 縁をノイズで揺らして手描きらしくする
  function rough(s, f, amp) {
    return shape((x, y) => s.d(x, y) + (noise(x * f, y * f) - 0.5) * amp, s.x0 - amp / 2, s.y0 - amp / 2, s.x1 + amp / 2, s.y1 + amp / 2);
  }
  function turn(s, cx, cy, a) {
    const c = Math.cos(a), n = Math.sin(a);
    const q = [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]].map(([x, y]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c]);
    return shape((x, y) => s.d(cx + (x - cx) * c + (y - cy) * n, cy - (x - cx) * n + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 球面の明るさ（右下には照り返し）
  function ball(cx, cy, rx, ry, k = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      return 0.2 + k + 0.7 * Math.max(0, l) + (0.55 * u + 0.7 * v > 0.6 && z < 0.55 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 赤い封蝋の手紙：ふわりと揺れる生成りの封筒
  const paper = ramp("7c5a3c 9e7a50 bd9a68 d6b882 e8d09c f4e2b6 fcf0d0 fffaea");
  const wax = ramp("3a040e 620812 8c0e1a bc1a24 e02e30 f65242 ff8468 ffc2a8");
  const gold = ramp("8a5a10 cc9420 f6c63c ffec8c");
  const cs = Math.cos(-0.075), sn = Math.sin(-0.075);
  const at = (u, v) => [82 + u * cs - v * sn, 84 + u * sn + v * cs];
  const P = list => poly(list.map(q => at(q[0], q[1])));
  const fiber = (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.1 + (noise(x * 0.7, y * 0.5) - 0.5) * 0.08 + (hash(x, y) > 0.975 ? -0.13 : 0);
  const outer = turn(box(82, 84, 66, 46, 5), 82, 84, -0.075);
  const envelope = layer(b => {
    paint(b, outer, paper, { base: 0.66, grad: 0.24, bevel: 4, tex: fiber });
    const crease = "#8a6440";
    for (const s of [-1, 1]) {
      paint(b, P([[s * 65, -43], [s * 65, 43], [s * 2, 2]]), paper, { line: crease, lw: 0.9, base: s < 0 ? 0.72 : 0.54, grad: 0.16, bevel: 3, edge: 0.22, tex: fiber });
    }
    paint(b, P([[-63, 46], [-6, 1], [0, -2], [6, 1], [63, 46]]), paper, { line: crease, lw: 1, base: 0.64, grad: 0.2, bevel: 4, edge: 0.34, tex: fiber });
    paint(b, P([[-63, -43], [63, -43], [12, 13], [0, 19], [-12, 13]]), paper, { lum: (x, y) => 0.3, tex: fiber });
    paint(b, P([[-66, -46], [66, -46], [10, 8], [0, 13], [-10, 8]]), paper, { line: crease, lw: 1.2, base: 0.78, grad: 0.22, bevel: 4, edge: 0.3, tex: fiber });
    // 金の飾り縁
    for (const [a, b2] of [[[-57, -41], [-8, 1]], [[57, -41], [8, 1]], [[-57, -41], [57, -41]]]) {
      const [x0, y0] = at(a[0], a[1]), [x1, y1] = at(b2[0], b2[1]);
      paint(b, capsule(x0, y0, x1, y1, 0.8), gold, { lum: (x, y) => 0.45 + noise(x * 0.2, y * 0.2) * 0.4 });
    }
    for (const u of [-57, 57]) {
      const [x, y] = at(u, 38);
      paint(b, poly([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]]), gold, { line: "#7a5418", lw: 1, lum: ball(x, y, 5, 5) });
    }
  }, "#3c2216");
  const [sx, sy] = at(0, 9);
  const seal = layer(b => {
    const blob = union(rough(circle(sx, sy, 21), 0.11, 9), circle(sx - 13, sy + 16, 7), circle(sx + 17, sy + 11, 6), capsule(sx + 4, sy + 15, sx + 6, sy + 27, 4.6, 5.4));
    paint(b, blob, wax, { base: 0.52, grad: 0.3, bevel: 7, edge: 0.55, tex: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.12 });
    paint(b, circle(sx, sy, 15.5), wax, { lum: (x, y) => 0.5 + (x - sx + y - sy) * 0.014 });
    paint(b, circle(sx, sy, 13), wax, { lum: (x, y) => 0.52 - (x - sx + y - sy) * 0.008 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 });
    // 押し型の星
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 4.6 : 11;
      pts.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]);
    }
    paint(b, poly(pts.map(q => [q[0] + 1.6, q[1] + 1.8])), wax, { lum: () => 0.1 });
    paint(b, poly(pts), wax, { lum: (x, y) => 0.72 - (x - sx + y - sy) * 0.016 });
    paint(b, circle(sx, sy, 2.2), wax, { line: "#8c0e1a", lw: 1, lum: ball(sx, sy, 2.6, 2.6, 0.1) });
    paint(b, capsule(sx - 15, sy - 8, sx - 8, sy - 15, 1.5), wax, { lum: () => 0.97 });
    paint(b, circle(sx - 17, sy - 2, 1.2), wax, { lum: () => 0.97 });
    paint(b, circle(sx + 4, sy + 26, 1.3), wax, { lum: () => 0.9 });
  }, "#34040c");
  const scratch = new Uint32Array(N * N);

  function draw(t) {
    const a = t * Math.PI / 24;
    stamp(envelope);
    stamp(seal);
    const g = (t % 48 - 8) / 16;
    if (g >= 0 && g <= 1) {
      shine(seal, 72 + g * 108, 5, 0, 0, 0.55, 0.75);
      shine(envelope, 10 + (t - 8) * 0, 0.1);
      for (const i of envelope.fill) {
        const x = i % N, y = (i / N) | 0, q = Math.abs(x + y * 0.75 - (20 + g * 215));
        if (q < 5 && screen[i] === envelope.buf[i]) screen[i] = lighten(screen[i], q < 2 ? 0.5 : 0.25);
      }
    }
    // ふわりと浮いて傾く
    scratch.set(screen);
    screen.fill(0);
    const lift = Math.round(Math.sin(a) * 4), tilt = Math.cos(a) * 0.035;
    for (let x = 4; x < N - 4; x++) {
      const dy = lift + Math.round((x - 82) * tilt);
      for (let y = 8; y < N - 8; y++) {
        const v = scratch[y * N + x];
        if (v) screen[(y + dy) * N + x] = v;
      }
    }
    twinkle(t, 14, sx + 24, sy - 12, 9);
    twinkle(t, 0, 24, 30, 10);
    twinkle(t, 26, 140, 134, 9);
    twinkle(t, 36, 136, 28, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_mail_letter_hi;
},
function(){
const ui_search_blue_hi = (() => {
  // 青い虫眼鏡検索　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  function cut(a, b) { return shape((x, y) => Math.max(a.d(x, y), -b.d(x, y)), a.x0, a.y0, a.x1, a.y1); }
  function both(a, b) {
    return shape((x, y) => Math.max(a.d(x, y), b.d(x, y)), Math.max(a.x0, b.x0), Math.max(a.y0, b.y0), Math.min(a.x1, b.x1), Math.min(a.y1, b.y1));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 軸(x0,y0)-(x1,y1)・半径 r の円柱面の明るさ
  function tube(x0, y0, x1, y1, r, k = 0) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1), z = Math.sqrt(1 - s * s);
      const side = -s * (nx * 0.55 + ny * 0.75);
      return 0.22 + k + 0.66 * Math.max(0, side + z * 0.62) + (side < -0.7 ? 0.13 : 0);
    };
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 青い虫眼鏡検索：太い青リングと持ち手、レンズを走る白い光線
  const blue = ramp("0a1258 101f84 1634b4 1e50da 2a6cf4 448cff 6cacff a2ceff dcefff");
  const glass = ramp("5c9ce6 72b0ee 88c2f4 9ed2f8 b4e0fc cbedfe");
  const white = ramp("9cc8f4 cce6fc ffffff");
  const cx = 70, cy = 70;
  const torus = (x, y) => {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) || 1, s = clamp((r - 45) / 10, -1, 1), z = Math.sqrt(1 - s * s);
    const lit = -(dx * 0.55 + dy * 0.75) / r * s + z * 0.62;
    let l = 0.22 + 0.56 * Math.max(0, lit);
    if (lit > 1.03) l += 0.26;
    if (s > 0.62 && dx + dy > 24) l += 0.18;
    return l + (noise(x * 0.05, y * 0.05) - 0.5) * 0.06;
  };
  const frameL = layer(b => {
    paint(b, capsule(108, 108, 138, 138, 13), blue, { line: "#0a0c34", lw: 1.6, lum: tube(108, 108, 138, 138, 13, 0.02) });
    paint(b, capsule(118, 114, 136, 132, 1.8), blue, { lum: () => 0.9 });
    paint(b, circle(140, 140, 2), blue, { lum: () => 0.9 });
    paint(b, capsule(104, 104, 111, 111, 10), blue, { line: "#0a0c34", lw: 1.6, lum: tube(104, 104, 111, 111, 10, -0.16) });
    paint(b, circle(cx, cy, 55), blue, { line: "#0a0c34", lw: 1.6, lum: torus });
    paint(b, circle(cx, cy, 37.5), blue, { lum: (x, y) => (x - cx + y - cy > 0 ? 0.7 : 0.08) });
  }, "#0a0c34");
  const pane = layer(b => {
    paint(b, circle(cx, cy, 35), glass, { lum: (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      let l = 0.56 + (dx + dy) * 0.0052;
      if (r > 28 && dx + dy < -6) l -= (r - 28) * 0.06;
      if (r > 28 && dx + dy > 14) l += 0.24;
      return l;
    } });
  }, "#1c44a0", 1);
  const gloss = cut(circle(cx, cy, 29), circle(cx + 4.5, cy + 4.5, 28));
  const gleam = both(gloss, poly([[30, 30], [86, 30], [30, 86]]));
  const shineArc = both(cut(circle(cx, cy, 50), circle(cx + 2, cy + 2.4, 49.4)), poly([[10, 10], [100, 10], [10, 100]]));

  function draw(t) {
    stamp(frameL);
    stamp(pane);
    paint(screen, shineArc, white, { lum: () => 0.5 });
    paint(screen, gleam, white, { lum: () => 0.99 });
    paint(screen, circle(52, 80, 2.4), white, { lum: () => 0.99 });
    // レンズを斜めに走る光線（左下から右上へ）
    const g = (t % 24) / 18;
    if (g <= 1) {
      const pos = -62 + g * 124;
      for (const i of pane.fill) {
        const q = (i % N) - cx - (((i / N) | 0) - cy) * 0.8 - pos;
        if (Math.abs(q) < 7) screen[i] = lighten(screen[i], Math.abs(q) < 3.5 ? 1 : 0.55);
        else if (q < -11 && q > -15) screen[i] = lighten(screen[i], 0.8);
      }
    }
    if (t >= 24 && t < 44) shine(frameL, 60 + (t - 24) * 11, 6, 0, 0, 0.45, 0.8);
    twinkle(t, 6, 133, 33, 13, "#58b8ff", "#0c1c64");
    twinkle(t, 16, 144, 59, 8, "#58b8ff", "#0c1c64");
    twinkle(t, 30, 26, 128, 10, "#58b8ff", "#0c1c64");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_search_blue_hi;
},
function(){
const ui_menu_hamburger_hi = (() => {
  // 三本線メニュー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const memo = {};
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 暗い順に並べた色帯
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 形は「縁からの距離」で表す（内側が負）
  function shape(d, x0, y0, x1, y1) { return { d, x0, y0, x1, y1 }; }
  function circle(cx, cy, r) { return shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r); }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    const ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh;
    return shape((x, y) => {
      const u = Math.abs((x - cx) * c + (y - cy) * s) - hw + r, v = Math.abs((y - cy) * c - (x - cx) * s) - hh + r;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function capsule(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let m = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const s = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * s, dy = wy - ey * s;
        m = Math.min(m, dx * dx + dy * dy);
        if ((ay > y) !== (p[i][1] > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // o.lum があればその明るさ、なければ左上光源の面取りで立体感を付けて塗る
  function paint(buf, s, m, o = {}) {
    const lw = o.lw || 0, line = o.line ? col(o.line) : 0, n = m.length;
    const xa = Math.max(2, Math.floor(s.x0 - lw)), xb = Math.min(N - 3, Math.ceil(s.x1 + lw));
    const ya = Math.max(2, Math.floor(s.y0 - lw)), yb = Math.min(N - 3, Math.ceil(s.y1 + lw));
    const w = s.x1 - s.x0 || 1, h = s.y1 - s.y0 || 1;
    const bevel = o.bevel === undefined ? 5 : o.bevel, edge = o.edge === undefined ? 0.36 : o.edge;
    const grad = o.grad === undefined ? 0.22 : o.grad, base = o.base === undefined ? 0.6 : o.base;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = s.d(x, y);
        if (d > 0) { if (line && d <= lw) buf[y * N + x] = line; continue; }
        let l;
        if (o.lum) l = o.lum(x, y, d);
        else {
          l = base + grad * (0.5 - (x - s.x0) / w * 0.45 - (y - s.y0) / h * 0.55);
          if (-d < bevel) {
            const gx = s.d(x + 1, y) - s.d(x - 1, y), gy = s.d(x, y + 1) - s.d(x, y - 1);
            l -= (1 + d / bevel) * edge * (gx * 0.55 + gy * 0.78) / (Math.hypot(gx, gy) || 1);
          }
        }
        if (o.tex) l += o.tex(x, y);
        buf[y * N + x] = m[clamp(Math.floor(l * n + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6), 0, n - 1)];
      }
    }
  }
  // 部品を一度だけ描き、外周に濃い輪郭を付けて保持する
  function layer(draw, line = "#251728", w = 2) {
    const b = new Uint32Array(N * N), buf = new Uint32Array(N * N), c = col(line);
    draw(b);
    const idx = [], fill = [];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (b[i]) { buf[i] = b[i]; idx.push(i); fill.push(i); }
        else if (w && (b[i - 1] || b[i + 1] || b[i - N] || b[i + N] || (w > 1 && (b[i - 2] || b[i + 2] || b[i - 2 * N] || b[i + 2 * N] || b[i - N - 1] || b[i - N + 1] || b[i + N - 1] || b[i + N + 1])))) { buf[i] = c; idx.push(i); }
      }
    }
    return { buf, idx: Int32Array.from(idx), fill: Int32Array.from(fill) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const o = dy * N + dx, idx = L.idx, buf = L.buf;
    for (let i = 0; i < idx.length; i++) screen[idx[i] + o] = buf[idx[i]];
  }
  function lighten(c, a, to = 0xffffffff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    const R = (r + ((to & 255) - r) * a) | 0, G = (g + (((to >> 8) & 255) - g) * a) | 0, B = (b + (((to >> 16) & 255) - b) * a) | 0;
    return (0xff000000 | (B << 16) | (G << 8) | R) >>> 0;
  }
  // 部品の塗り面だけを斜めの光帯が通る
  function shine(L, pos, width, dx = 0, dy = 0, amt = 0.6, slope = 0.6) {
    const o = dy * N + dx;
    for (const i of L.fill) {
      const q = Math.abs((i % N) + Math.floor(i / N) * slope - pos);
      if (q < width) screen[i + o] = lighten(screen[i + o], q < width * 0.5 ? amt : amt * 0.5);
    }
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, r, tint = "#ffd23c", rim = "#7a4218") {
    if (r < 2.5) return;
    const k = r * 0.24;
    paint(screen, poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]),
      [col(tint), col("#fff09a"), col("#ffffff")], { lw: 1.4, line: rim, lum: (i, j) => 1.2 - Math.hypot(i - x, j - y) / r });
  }
  function twinkle(t, at, x, y, r, tint, rim) {
    const d = (t - at + 48) % 48;
    if (d < 12) sparkle(x, y, r * Math.sin((d + 0.5) / 12 * Math.PI), tint, rim);
  }

  // 三本線メニュー：上から順に弾んで光る
  const calm = ramp("0c1660 14268c 1c3cb8 2456dc 3274f4 4a94ff 70b2ff a4d0ff dceeff");
  const lit = ramp("1a3a9c 2458c8 2f78e8 3e98fc 58b4ff 7ccdff a8e2ff d4f4ff ffffff");
  const white = ramp("bfe0ff e4f4ff ffffff");
  function bar(cy, m, gx, gy) {
    const hw = 60 + gx, hh = 14 + gy;
    return layer(b => {
      // 下に厚みのある側面、上に表面
      paint(b, box(82, cy + 4, hw, hh, hh), m, { lum: (x, y) => 0.2 - (x - 82) * 0.0014 + (y > cy + hh + 1 ? 0.08 : 0) });
      paint(b, box(82, cy - 1, hw, hh - 1, hh - 1), m, { line: "#14268c", lw: 1, lum: (x, y) => {
        const v = (y - cy + 1) / (hh - 1);
        const cap = Math.max(0, Math.abs(x - 82) - (hw - hh)) / hh * Math.sign(x - 82);
        return 0.6 - v * 0.26 - cap * 0.2 + (v > 0.7 ? 0.14 : 0) + (v < -0.72 ? 0.12 : 0) + (noise(x * 0.04, y * 0.18) - 0.5) * 0.08;
      } });
      paint(b, capsule(82 - hw + 13, cy - hh + 6, 82 + hw - 34, cy - hh + 6, 2.3), white, { lum: (x) => 1 - (x - 30) * 0.006 });
      paint(b, capsule(82 + hw - 27, cy - hh + 6, 82 + hw - 22, cy - hh + 6, 2.3), white, { lum: () => 0.4 });
      paint(b, circle(82 - hw + 8, cy - 1, 2), white, { lum: () => 0.55 });
    }, "#0a0c38");
  }
  const rows = [40, 81, 122].map(cy => [bar(cy, calm, 0, 0), bar(cy, lit, 0, 0), bar(cy, lit, 3, 2)]);
  const hops = [0, -3, -6, -7, -6, -4, -2, 0, 2, 1, 0, 0];

  function draw(t) {
    rows.forEach((v, i) => {
      const p = t - 3 - i * 10;
      const on = p >= 0 && p < 12;
      const dy = on ? hops[p] : 0;
      const L = !on ? v[0] : p >= 1 && p < 6 ? v[2] : v[1];
      stamp(L, 0, dy);
      if (on) shine(L, 30 + p * 15, 8, 0, dy, 0.55, 0.9);
      const cy = 40 + i * 41;
      if (p >= 2 && p < 14) {
        const r = 11 * Math.sin((p - 1.5) / 12.5 * Math.PI);
        sparkle(143, cy - 12 + dy, r, "#ffd23c", "#7a4a10");
        sparkle(22, cy + 9 + dy, r * 0.65, "#8ce0ff", "#10246c");
      }
    });
    // 全体が揃ったあとの仕上げの光
    if (t >= 36) {
      rows.forEach((v, i) => shine(v[0], 20 + (t - 36) * 17 - i * 14, 7, 0, 0, 0.5, 0.9));
      twinkle(t, 36, 142, 20, 10);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    draw(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_menu_hamburger_hi;
}
]);
