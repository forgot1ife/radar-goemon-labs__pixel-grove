window.pixelBatch("9981-16bit",[
function(){
const play_spinner_arrow_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  const RED = ramp("8e1732 c7243a ee4246 ff7a66 ffb49c");
  const BLUE = ramp("1c2f86 2452c4 3a7ef0 72b0ff b4dcff");
  const YEL = ramp("b8740c e8a814 ffd42e fff08a fffbc8");
  const GRN = ramp("0f5c3a 1b8a48 38b852 7cdc6c c0f4a0");
  const RIM = ramp("6c6a94 a2a4c8 d4d8ee fffefd");
  const ARW = ramp("140c1e 2a2438 46425e 8884a6");
  const LIGHT = shift(1, RED, BLUE, YEL, GRN), DARK = shift(-1, RED, BLUE, YEL, GRN, RIM);
  const CX = 34, CY = 32, HOME = -Math.PI / 4;
  const ARROW = [[-17, -5], [-11, -2], [11, -2], [11, -7], [23, 0], [11, 7], [11, 2], [-11, 2], [-17, 5], [-14, 0]];

  function face(x, y) {
    const dx = x - CX, dy = y - CY, d = Math.hypot(dx / 27, dy / 26);
    if (d > 0.86) return pick(RIM, 0.68 - (dx + dy) / 90, x, y, 0.5);
    if (Math.abs(dx) < 1 || Math.abs(dy) < 1) return RIM[3];
    const r = dx < 0 ? (dy < 0 ? RED : GRN) : (dy < 0 ? BLUE : YEL);
    return pick(r, 0.52 - (dx + dy) / 110 - (d > 0.78 ? 0.18 : 0), x, y, 0.4);
  }
  function angle(t) {
    if (t < 4) return HOME - 0.3 * Math.sin(t / 4 * Math.PI / 2);
    if (t < 34) return HOME - 0.3 + (Math.PI * 6 + 0.3) * (1 - Math.pow(1 - (t - 4) / 30, 3));
    return HOME + ([0.1, -0.07, 0.04, -0.02][t - 34] || 0);
  }

  const art = (t) => {
    part(() => { for (let d = 4; d >= 1; d--) oval(CX, CY + d, 27, 26, (x) => pick(RIM, 0.45 - (x - CX) / 90, x, 0)); });
    part(() => oval(CX, CY, 27, 26, face));
    for (let q = 0; q < 4; q++) {
      const r = [YEL, GRN, RED, BLUE][q];
      for (const off of [0.45, 1.12]) {
        const a = q * Math.PI / 2 + off, x = Math.round(CX + Math.cos(a) * 18), y = Math.round(CY + Math.sin(a) * 17.5);
        oval(x, y, 3, 3, r[0]);
        oval(x, y, 2, 2, RIM[3]);
        px(x + 1, y + 1, RIM[2]); px(x - 1, y - 1, r[3]);
      }
    }
    if (t >= 35 && t < 47 && (t - 35) % 6 < 3) {
      tint(LIGHT, (x, y) => x > CX && y < CY);
    }
    const a = angle(t), shape = rot(ARROW, CX, CY, a), shadow = rot(ARROW, CX + 2, CY + 3, a);
    tint(DARK, (x, y) => inside(shadow, x, y));
    const speed = angle(Math.min(47, t + 1)) - a;
    if (t >= 4 && speed > 0.22) {
      arc(CX, CY, 21, 20.5, a - 1.2, a - 0.4, W);
      arc(CX, CY, 17, 16.5, a - 0.9, a - 0.35, RIM[2]);
      arc(CX, CY, 18, 17.5, a + Math.PI - 1.0, a + Math.PI - 0.35, W);
    }
    const c = Math.cos(a), s = Math.sin(a), side = s - c > 0 ? 1 : -1;
    part(() => poly(shape, (x, y) => {
      const v = (-(x - CX) * s + (y - CY) * c) * side;
      return v > 0.6 ? ARW[2] : v < -1.2 ? ARW[0] : ARW[1];
    }));
    line(CX + c * 6 - s * side, CY + s * 6 + c * side, CX + c * 17 - s * side, CY + s * 17 + c * side, ARW[3]);
    part(() => oval(CX, CY, 5, 5, ball(CX, CY, 5, 5, ARW)));
    part(() => oval(CX, CY, 2, 2, ball(CX, CY, 2.4, 2.4, RIM)), ARW[0]);
    px(CX - 1, CY - 1, W);
    twinkle(t, 35, 45, 56, 10, 5);
    twinkle(t, 39, 47, 12, 54, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_spinner_arrow_16bit;
},
function(){
const play_fukuwarai_fan_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  // 羽子板と羽根
  const WOOD = ramp("6e3c22 9c6032 c98a4b e8b878 ffe0a8 fff4d0");
  const RED = ramp("6e0c28 a4162e d42a38 f4524a ff9078 ffc8b0");
  const GOLD = ramp("8a520c c8881a f4bc2c ffe25c fff6b0");
  const CORD = ramp("3a1c58 5c2e86 8a4cb4 b884dc");
  const SEED = ramp("140c1c 2a2038 4c4064 8b7fae");
  const FEATHERS = [
    ramp("8e1232 d8303e ff6a54 ffc0a0"),
    ramp("11508e 2484d8 54c0ff c4f0ff"),
    ramp("a86a08 eaae16 ffdc3c fff6a8"),
    ramp("13663c 24a04a 5cd05c c4f49c"),
    ramp("922070 e0489c ff86c0 ffd8ea")
  ];
  const SHINE = shift(2, WOOD, RED, GOLD, CORD);
  const OX = 23, OY = 33, TILT = -0.2;
  const BLADE = [[-13, -20], [-7, -24], [0, -26], [7, -24], [13, -20], [11, -8], [8, 6], [4, 11], [-4, 11], [-8, 6], [-11, -8]];
  const PANEL = [[-10, -18], [-5, -21], [0, -22], [5, -21], [10, -18], [8, -8], [6, 4], [2, 7], [-2, 7], [-6, 4], [-8, -8]];
  const GRIP = [[-3, 10], [3, 10], [3, 26], [2, 28], [-2, 28], [-3, 26]];

  const at = (x, y) => rot([[x, y]], OX, OY, TILT)[0];
  function flower(x, y, dist, size, petal, shade, heart) {
    const c = at(x, y);
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 2 / 5 - Math.PI / 2;
        oval(c[0] + Math.cos(a) * dist, c[1] + Math.sin(a) * dist, size, size, petal);
      }
    }, shade);
    oval(c[0], c[1], size * 0.6, size * 0.6, heart);
    px(c[0] - 1, c[1] - 1, W);
  }

  const art = (t) => {
    // 板の厚み → 表
    part(() => poly(rot(BLADE, OX + 2, OY + 1, TILT), WOOD[1]));
    part(() => poly(rot(BLADE, OX, OY, TILT), (x, y) => pick(WOOD, 0.78 - (x - OX) / 60 - (y - OY) / 140, x, y, 0.4)));
    for (const gx of [-9, -6, 9]) path([at(gx, -18), at(gx * 0.75, -2), at(gx * 0.55, 7)], WOOD[2]);
    part(() => poly(rot(PANEL, OX, OY, TILT), (x, y) => pick(RED, 0.5 - (x - OX) / 55 - (y - OY + 8) / 90, x, y, 0.5)), GOLD[2]);
    // 青海波と金の花
    for (const q of [[-4, 4], [2, 4], [-1, 1]]) {
      const c = at(q[0], q[1]);
      arc(c[0], c[1] + 2, 3, 3, Math.PI, Math.PI * 2, GOLD[1]);
    }
    flower(0, -11, 3.8, 2.5, rgb("#fffefd"), rgb("#ff9ab0"), GOLD[2]);
    flower(5, -18, 2.4, 1.6, GOLD[3], GOLD[0], RED[3]);
    flower(-5, -2, 2.4, 1.6, GOLD[3], GOLD[0], RED[3]);
    for (const q of [[-7, -15], [7, -5], [4, -2], [-2, -19]]) { const c = at(q[0], q[1]); px(c[0], c[1], GOLD[4]); }
    // 柄の巻き紐
    part(() => poly(rot(GRIP, OX, OY, TILT), (x, y) => {
      const ly = -(x - OX) * Math.sin(TILT) + (y - OY) * Math.cos(TILT);
      const lx = (x - OX) * Math.cos(TILT) + (y - OY) * Math.sin(TILT);
      const band = ((Math.round(ly + lx * 0.6) % 4) + 4) % 4;
      return band === 0 ? GOLD[2] : CORD[lx < -1 ? 3 : lx < 1 ? 2 : 1];
    }));
    part(() => poly(rot([[-4, 9], [4, 9], [4, 12], [-4, 12]], OX, OY, TILT), GOLD[2]));
    const e = at(0, 27);
    part(() => oval(e[0], e[1], 3, 2, ball(e[0], e[1], 3, 2, GOLD)));
    // 板を走る光
    if (t >= 6 && t <= 22) {
      const p = (t - 6) * 5;
      tint(SHINE, (x, y) => x < 39 && x + y * 0.55 - p >= 0 && x + y * 0.55 - p < 6);
    }

    // 羽根（2回ぽんと跳ねる）
    const u = t % 24, hop = Math.round(Math.sin(u / 24 * Math.PI) * 13);
    const sway = 0.16 * Math.sin(t / 24 * Math.PI * 2);
    const sx = 50, sy = 50 - hop, squash = u === 0 ? 1 : 0;
    const vane = [[0, 0], [6, -2.4], [12, -3.6], [17, -3], [20, 0], [17, 3], [12, 3.6], [6, 2.4]];
    for (const i of [0, 4, 1, 3, 2]) {
      const a = -Math.PI / 2 + (i - 2) * 0.36 + sway;
      const len = i === 2 ? 1.08 : i % 2 ? 1 : 0.9;
      const p = rot(vane.map((q) => [q[0] * len, q[1]]), sx, sy - 3, a);
      const F = FEATHERS[i], mid = sy - 3 - 11;
      part(() => poly(p, (x, y) => F[y < mid - 2 ? 2 : x < sx + (i - 2) * 4 ? 2 : 1]), F[0]);
      line(sx + Math.cos(a) * 5, sy - 3 + Math.sin(a) * 5, sx + Math.cos(a) * 17 * len, sy - 3 + Math.sin(a) * 17 * len, F[3]);
    }
    part(() => rect(sx - 4, sy - 7 + squash, 9, 3, (x) => GOLD[x < sx - 1 ? 3 : x < sx + 2 ? 2 : 1]));
    part(() => oval(sx, sy + squash, 6 + squash, 6 - squash, ball(sx, sy, 7, 7, SEED)));
    rect(sx - 3, sy - 3 + squash, 2, 2, SEED[3]);
    px(sx - 3, sy - 3 + squash, W);
    if (u < 3) {
      const o = u;
      path([[43 - o, 55], [40 - o, 53 - o]], GOLD[1], 2);
      path([[56 + o, 55], [58 + o, 53 - o]], GOLD[1], 2);
      path([[43 - o, 59], [41 - o, 60]], GOLD[1], 1);
      path([[55 + o, 59], [57 + o, 60]], GOLD[1], 1);
    }
    twinkle(t, 14, 24, 11, 13, 4);
    twinkle(t, 30, 40, 57, 13, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_fukuwarai_fan_16bit;
},
function(){
const play_game_token_star_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  const GOLD = ramp("6e3a10 a8641a d99525 f6bc35 ffe066 fff6b8 fffefd");
  const STAR = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5.4 : 13;
    STAR.push([Math.cos(a) * r, Math.sin(a) * r + 1]);
  }
  const STAR_RIM = STAR.map((q) => [q[0] * 1.16, (q[1] - 1) * 1.16 + 1]);
  const R = 25;

  function faceTone(lx, ly) {
    const r = Math.hypot(lx, ly), dir = r ? -(lx + ly) / (r * 1.414) : 0;
    if (r > 22) return 3.2 + dir * 1.8;
    if (r > 20.6) return 1.4 - dir * 0.8;
    const a = Math.atan2(ly, lx), step = Math.PI / 10, near = Math.round(a / step) * step;
    const dot = Math.hypot(lx - Math.cos(near) * 18, ly - Math.sin(near) * 18);
    if (dot < 1.5) return dot < 0.8 && ly < Math.sin(near) * 18 + 0.5 ? 5 : 4;
    if (dot < 2.4 && lx + ly > (Math.cos(near) + Math.sin(near)) * 18) return 1;
    if (r > 14.6 && r < 15.9) return 1.6 - dir;
    if (r > 13.4 && r <= 14.6) return 3 - dir * 1.4;
    if (inside(STAR, lx, ly)) {
      // 稜線で左右に面を分けた立体の星
      const k = Math.floor(((Math.atan2(ly - 1, lx) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 5));
      return (k % 2 ? 5.2 : 3.4) + (ly < 1 ? 0.5 : -0.3) - (lx > 5 ? 0.5 : 0);
    }
    if (inside(STAR_RIM, lx, ly)) return 1;
    return 2.9 - (lx + ly) / 24;
  }

  const art = (t) => {
    const cy = 34 + Math.round(Math.sin(t / 48 * Math.PI * 4));
    let phi;
    if (t < 16) { const u = t / 16; phi = Math.PI * 2 * u * u * (3 - 2 * u); }
    else phi = 0.34 * Math.sin((t - 16) / 32 * Math.PI * 2);
    const s = Math.cos(phi), w = Math.max(0.12, Math.abs(s)), depth = Math.round(-Math.sin(phi) * 5);
    const flash = t >= 20 && t <= 34 ? (t - 20) * 6 - 40 : null;
    if (depth) part(() => {
      for (let k = Math.abs(depth); k >= 1; k--) {
        oval(34 + Math.sign(depth) * k, cy, R * w, R, (x, y) => GOLD[(y % 3 === 0 ? 1 : y < cy - 8 ? 4 : y < cy + 10 ? 2 : 1)]);
      }
    });
    part(() => oval(34, cy, R * w, R, (x, y) => {
      const lx = (x - 34) / w, ly = y - cy;
      let v = faceTone(lx, ly);
      if (flash !== null) {
        const d = lx + ly - flash;
        if (d >= 0 && d < 7) v += 2;
        else if (d >= 10 && d < 12) v += 1.5;
      }
      return GOLD[Math.max(0, Math.min(6, Math.floor(v + 0.3)))];
    }));
    if (w > 0.7) {
      arc(34, cy, 23.5 * w, 23.5, Math.PI * 1.08, Math.PI * 1.42, GOLD[6]);
      px(34 - Math.round(18 * w), cy + 14, GOLD[5]);
    }
    twinkle(t, 7, 13, 56, 13, 5);
    twinkle(t, 24, 36, 53, 14, 6);
    twinkle(t, 32, 44, 14, 53, 5);
    twinkle(t, 40, 47, 11, 14, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_game_token_star_16bit;
},
function(){
const play_joystick_red_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  const TOP = ramp("1d1a2b 2f2c42 45425c 696686 9794b8");
  const SIDE = ramp("120e1c 1e1a2c 2d2940 48435e");
  const METAL = ramp("4a4c70 7a7fa8 b0b6d4 e4e8f8");
  const RED = ramp("6e0a22 a81230 de2438 ff5a50 ffa08a");
  const BLUE = ramp("122a78 1d4ec0 2f82f2 69b8ff c8f0ff");
  const LIT = ramp("1d7ad0 38b4f4 6fe0ff b8f8ff fffefd");
  const GOLD = ramp("8a520c d69a22 ffd04a fff2a6");

  function key(t, list) {
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1], b = list[i];
      if (t <= b[0]) return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
    }
    return list[list.length - 1][1];
  }
  const TILT = [[0, 0], [6, 0], [9, -0.4], [11, -0.35], [18, -0.35], [21, 0], [24, 0], [27, 0.4], [29, 0.35], [36, 0.35], [39, 0], [48, 0]];

  function button(x, y, on) {
    part(() => oval(x, y + 1, 6, 4, ball(x, y + 1, 7, 5, METAL)));
    const C = on ? LIT : BLUE, top = on ? y : y - 2;
    part(() => {
      for (let d = y; d >= top; d--) oval(x, d, 4, 2.6, C[1]);
    }, TOP[0]);
    oval(x, top, 4, 2.4, ball(x, top, 5.5, 3.6, C));
    px(x - 2, top - 1, W);
    if (on) {
      path([[x, y - 8], [x, y - 11]], LIT[1], 2);
      path([[x - 6, y - 6], [x - 8, y - 8]], LIT[1], 2);
      path([[x + 5, y - 6], [x + 7, y - 8]], LIT[1], 2);
    }
  }

  const art = (t) => {
    // 台座
    part(() => poly([[7, 50], [61, 50], [61, 58], [58, 61], [10, 61], [7, 58]], (x, y) => SIDE[y > 58 ? 0 : x < 24 ? 2 : x < 50 ? 1 : 0]));
    part(() => poly([[13, 37], [55, 37], [61, 50], [7, 50]], (x, y) => pick(TOP, 0.62 - (x - 34) / 100 - (y - 44) / 40, x, y, 0.5)));
    line(9, 50, 59, 50, TOP[4]);
    line(14, 38, 38, 38, TOP[3]);
    rect(9, 53, 51, 2, (x) => RED[x < 24 ? 3 : x < 46 ? 2 : 1]);
    const blink = Math.floor(t / 6) % 2;
    for (const [i, x] of [[0, 14], [1, 20], [2, 48], [3, 54]]) {
      const on = (i % 2) === blink;
      oval(x, 58, 1.4, 1.4, on ? GOLD[2] : GOLD[0]);
      if (on) px(x - 1, 57, GOLD[3]);
    }
    rect(30, 57, 9, 2, TOP[0]); rect(31, 57, 7, 1, GOLD[1]);
    for (const q of [[15, 40], [53, 40], [11, 48], [57, 48]]) { px(q[0], q[1], METAL[2]); px(q[0] + 1, q[1] + 1, TOP[0]); }

    // レバー
    const a = key(t, TILT), bx = 23.5 + Math.sin(a) * 23, by = 44 - Math.cos(a) * 23;
    part(() => oval(24, 45, 10, 4.4, ball(24, 45, 11, 5, METAL)));
    part(() => {
      oval(24, 43, 7, 3.4, SIDE[2]);
      oval(24, 41, 5, 2.6, SIDE[3]);
    });
    part(() => line(24, 41, bx, by, (x) => METAL[x < 24 + (bx - 24) * 0.5 ? 2 : 1], 5));
    line(23, 40, bx - 1, by + 8, METAL[3]);
    part(() => oval(bx, by, 10.5, 10.5, ball(bx, by, 11.5, 11.5, RED, 0.4)));
    oval(bx - 4, by - 4, 2.4, 2, RED[4]);
    rect(Math.round(bx) - 5, Math.round(by) - 5, 2, 2, W);
    px(bx - 2, by - 6, W);
    arc(bx, by, 8, 8, 0.25, 1.25, RED[3]);

    button(42, 45, (t >= 12 && t < 18) || (t >= 39 && t < 43));
    button(53, 45, (t >= 30 && t < 36) || (t >= 42 && t < 47));

    // 倒した瞬間のカチッ
    if (t >= 9 && t < 14) {
      path([[7, 15], [5, 13]], GOLD[1], 2);
      path([[6, 22], [4, 22]], GOLD[1], 2);
      path([[10, 9], [9, 6]], GOLD[1], 2);
    }
    if (t >= 27 && t < 32) {
      path([[44, 15], [47, 13]], GOLD[1], 2);
      path([[45, 22], [49, 22]], GOLD[1], 2);
      path([[41, 9], [42, 6]], GOLD[1], 2);
    }
    twinkle(t, 16, 24, 51, 14, 4);
    twinkle(t, 40, 47, 47, 24, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_joystick_red_16bit;
},
function(){
const med_red_cross_badge_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  const EDGE = ramp("434a74 5d6590 8a93ba b4bcdc");
  const PLATE = ramp("a8b0d6 c4cce8 dde3f6 eef1fc fffefd");
  const RED = ramp("8a0d28 c4162f e8283a ff5c52 ff9a86 ffd0c0");
  const METAL = ramp("4a4c70 7a7fa8 b0b6d4 e4e8f8");
  const BAND = new Map([[PLATE[0], rgb("#9ad4f8")], [PLATE[1], rgb("#b0e0fc")], [PLATE[2], rgb("#c4ecff")], [PLATE[3], rgb("#d4f4ff")], [PLATE[4], rgb("#d4f4ff")]]);
  const RED_BAND = shift(2, RED);

  function round(x, y, x0, y0, x1, y1, r) {
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 1;
  }
  function fillRound(x0, y0, x1, y1, r, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (round(x, y, x0, y0, x1, y1, r)) px(x, y, c);
  }

  const art = (t) => {
    const o = Math.round(Math.sin(t / 24 * Math.PI * 2));
    part(() => fillRound(9, 11 + o, 59, 60 + o, 11, (x, y) => EDGE[y > 56 + o ? 0 : x < 26 ? 3 : x < 46 ? 2 : 1]));
    part(() => fillRound(9, 7 + o, 59, 55 + o, 11, (x, y) => {
      if (!round(x, y, 11, 9 + o, 57, 53 + o, 9)) return x + y - o < 66 ? PLATE[4] : PLATE[0];
      if (!round(x, y, 14, 12 + o, 54, 50 + o, 7)) return pick(PLATE, 0.85 - (x + y - 66 - o) / 120, x, y, 0.5);
      if (!round(x, y, 15, 13 + o, 53, 49 + o, 6)) return x + y - o < 66 ? PLATE[1] : PLATE[4];
      return pick(PLATE, 0.9 - (x + y - 66 - o) / 90, x, y, 0.5);
    }));
    for (const [sx, sy] of [[15, 13], [53, 13], [15, 49], [53, 49]]) {
      part(() => oval(sx, sy + o, 1.6, 1.6, ball(sx, sy + o, 2.4, 2.4, METAL)), EDGE[0]);
      px(sx - 1, sy + 1 + o, METAL[0]); px(sx, sy + o, METAL[0]); px(sx + 1, sy - 1 + o, METAL[0]);
    }

    // 立体の赤十字（鼓動で1px膨らむ）
    const g = (t >= 27 && t < 31) || (t >= 34 && t < 38) ? 1 : 0;
    const cy = 31 + o;
    const cross = (x, y, k) => {
      const ax = Math.abs(x - 34), ay = Math.abs(y - cy);
      return (ax <= 6 + k && ay <= 16 + k && !(ax === 6 + k && ay === 16 + k)) ||
        (ay <= 6 + k && ax <= 16 + k && !(ax === 16 + k && ay === 6 + k));
    };
    part(() => {
      for (let y = cy - 18; y <= cy + 18; y++) for (let x = 16; x <= 52; x++) {
        if (!cross(x, y, g)) continue;
        let v;
        if (!cross(x - 2, y, g) || !cross(x, y - 2, g)) v = 3;
        else if (!cross(x + 2, y, g) || !cross(x, y + 2, g)) v = 1;
        else v = (x - 34) + (y - cy) < -6 ? 3 : 2;
        px(x, y, RED[v]);
      }
    }, RED[0]);
    line(30 - g, cy - 14 - g, 30 - g, cy - 8, RED[4], 2);
    line(20 - g, cy - 4 - g, 26, cy - 4 - g, RED[4]);
    px(30 - g, cy - 14 - g, W); px(20 - g, cy - 4 - g, W);

    if (t >= 5 && t <= 22) {
      const p = (t - 5) * 6 + 4;
      const band = (x, y) => {
        const d = x + y * 0.8 - p;
        return (d >= 0 && d < 8) || (d >= 11 && d < 13);
      };
      tint(BAND, band);
      tint(RED_BAND, band);
    }
    twinkle(t, 23, 33, 55, 10, 6);
    twinkle(t, 30, 40, 11, 54, 5);
    twinkle(t, 40, 47, 12, 10, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_red_cross_badge_16bit;
},
function(){
const med_ambulance_bag_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  const LEATHER = ramp("35130f 5a2414 7e3a1c a25428 c7773a e69c56 ffc47c");
  const BRASS = ramp("7a4a0c b87c16 e8ae2c ffd850 fff2a6");
  const WHITE = ramp("aab2d8 d4daf2 eef1fc fffefd");
  const RED = ramp("8a0d28 c4162f e8283a ff6a58");
  const SHINE = shift(2, LEATHER, BRASS);
  const SHADOW = rgb("#6a5a80");

  const art = (t) => {
    let hop = 0, sq = 0;
    if (t < 12) hop = Math.round(Math.sin(t / 12 * Math.PI) * 6);
    else if (t < 15) sq = t === 13 ? 2 : 1;
    else if (t >= 24 && t < 32) hop = Math.round(Math.sin((t - 24) / 8 * Math.PI) * 3);
    else if (t === 32) sq = 1;
    const y = -hop, w = sq, h = sq;
    part(() => oval(34, 60, 24 - hop, 1.6, SHADOW), 0);

    // 持ち手
    part(() => {
      path([[24, 23 + y + h], [24, 17 + y + h], [28, 13 + y + h], [40, 13 + y + h], [44, 17 + y + h], [44, 23 + y + h]], LEATHER[2], 4);
    });
    path([[23, 20 + y + h], [23, 17 + y + h], [27, 12 + y + h], [39, 12 + y + h]], LEATHER[4]);
    for (let x = 29; x <= 39; x += 3) px(x, 14 + y + h, LEATHER[5]);

    // 口金まわり
    part(() => poly([[12 - w, 29 + y + h], [18, 20 + y + h], [50, 20 + y + h], [56 + w, 29 + y + h]],
      (x, yy) => pick(LEATHER, 0.52 - (x - 34) / 90 - (yy - y - h - 24) / 24, x, yy, 0.4)));
    line(19, 21 + y + h, 47, 21 + y + h, LEATHER[5]);
    for (const x of [21, 41]) {
      part(() => rect(x, 20 + y + h, 6, 4, (xx, yy) => BRASS[yy < 22 + y + h ? 3 : 2]));
      px(x + 1, 20 + y + h, BRASS[4]);
    }

    // 本体
    const body = [[13 - w, 28 + y + h], [55 + w, 28 + y + h], [59 + w, 35 + y + h], [61 + w, 54 + y], [57 + w, 58 + y], [11 - w, 58 + y], [7 - w, 54 + y], [9 - w, 35 + y + h]];
    part(() => poly(body, (x, yy) => {
      const u = (x - 34) / 27, v = (yy - y - 28) / 30;
      return pick(LEATHER, 0.62 - u * 0.22 - v * 0.3 - Math.pow(Math.abs(u), 4) * 0.2, x, yy, 0.6);
    }));
    line(11 - w, 38 + y, 10 - w, 52 + y, LEATHER[5]);
    line(14 - w, 32 + y + h, 22, 32 + y + h, LEATHER[5]);
    // 縫い目
    for (let x = 16; x <= 52; x += 4) { line(x, 54 + y, x + 1, 54 + y, LEATHER[6]); px(x, 55 + y, LEATHER[0]); }
    for (let yy = 37; yy <= 49; yy += 4) { line(13 - w, yy + y, 13 - w, yy + 1 + y, LEATHER[6]); line(55 + w, yy + y, 55 + w, yy + 1 + y, LEATHER[4]); }
    // 真鍮の帯と角金具
    part(() => rect(12 - w, 29 + y + h, 45 + 2 * w, 2, (x, yy) => BRASS[x < 24 ? 3 : x < 46 ? 2 : 1]), LEATHER[0]);
    part(() => poly([[8 - w, 51 + y], [15 - w, 58 + y], [11 - w, 58 + y], [8 - w, 55 + y]], BRASS[2]), LEATHER[0]);
    part(() => poly([[60 + w, 51 + y], [53 + w, 58 + y], [57 + w, 58 + y], [60 + w, 55 + y]], BRASS[1]), LEATHER[0]);
    px(9 - w, 53 + y, BRASS[4]);
    // 留め金
    part(() => {
      rect(29, 25 + y + h, 11, 7, (x, yy) => BRASS[yy < 27 + y + h ? 3 : x < 36 ? 2 : 1]);
      rect(31, 32 + y + h, 7, 2, BRASS[1]);
    }, LEATHER[0]);
    rect(30, 25 + y + h, 4, 1, BRASS[4]);
    rect(33, 27 + y + h, 3, 3, LEATHER[0]); px(34, 30 + y + h, LEATHER[0]); px(33, 27 + y + h, BRASS[4]);

    // 白丸と赤十字
    const cy = 43 + y;
    part(() => oval(34, cy, 10, 10 - Math.min(1, sq), ball(34, cy, 14, 14, WHITE)), LEATHER[0]);
    part(() => {
      rect(32, cy - 7, 5, 15, (x, yy) => RED[x === 32 || yy === cy - 7 ? 3 : x === 36 ? 1 : 2]);
      rect(27, cy - 2, 15, 5, (x, yy) => RED[yy === cy - 2 || x === 27 ? 3 : yy === cy + 2 ? 1 : 2]);
    }, RED[0]);
    px(33, cy - 6, W);

    if (t >= 17 && t <= 25) {
      const p = (t - 17) * 8 + 24;
      tint(SHINE, (x, yy) => x + (yy - y) * 0.6 - p >= 0 && x + (yy - y) * 0.6 - p < 5);
    }
    twinkle(t, 19, 29, 39, 26 + y, 5);
    twinkle(t, 36, 45, 54, 16, 5);
    twinkle(t, 40, 47, 11, 22, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_ambulance_bag_16bit;
},
function(){
const med_throat_lozenge_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  const MINT = ramp("12506e 1d82a0 30aec0 55d4d4 90ece4 c8fcf4 fffefd");
  const WRAP = ramp("24558e 3f8cc8 74bce8 a8dcfa d8f2ff fffefd");
  const LEAF = ramp("0e4a30 1c7c42 38b056 74d86c c0f4a0");
  const GRAIN = rgb("#16806a");
  const SPECKS = [[18, 41], [23, 47], [30, 38], [35, 45], [27, 43], [39, 40], [21, 37], [32, 49], [15, 44], [36, 36]];

  function leaf(x, y, a, len, wide) {
    const shape = rot([[0, 0], [len * 0.25, -wide], [len * 0.65, -wide * 0.9], [len, 0], [len * 0.65, wide * 0.9], [len * 0.25, wide]], x, y, a);
    const c = Math.cos(a), s = Math.sin(a);
    part(() => poly(shape, (xx, yy) => LEAF[-(xx - x) * s + (yy - y) * c < 0 ? 3 : 2]), LEAF[0]);
    line(x, y, x + c * len * 0.85, y + s * len * 0.85, LEAF[1]);
    for (const k of [0.35, 0.6]) {
      const bx = x + c * len * k, by = y + s * len * k;
      line(bx, by, bx + Math.cos(a - 0.9) * wide * 0.7, by + Math.sin(a - 0.9) * wide * 0.7, LEAF[1]);
      line(bx, by, bx + Math.cos(a + 0.9) * wide * 0.7, by + Math.sin(a + 0.9) * wide * 0.7, LEAF[1]);
    }
  }

  function wrapper(t) {
    const cx = 43, cy = 19 + Math.round(Math.sin(t / 48 * Math.PI * 2 + 2) * 1.4);
    const a = -0.42, c = Math.cos(a), s = Math.sin(a);
    const flap = Math.sin(t / 16 * Math.PI * 2);
    for (const d of [-1, 1]) {
      const f = flap * d;
      const fan = [[9, -2], [12, -3], [18, -7 - f], [17, -3], [19, 0], [17, 3], [18, 7 - f], [12, 3], [9, 2]].map((q) => [q[0] * d, q[1]]);
      part(() => poly(rot(fan, cx, cy, a), (x, y) => {
        const ly = -(x - cx) * s + (y - cy) * c;
        return WRAP[ly < -3 ? 4 : ly < 0 ? 3 : ly < 3 ? 2 : 1];
      }), WRAP[0]);
      for (const ey of [-5, 0, 5]) {
        const p = rot([[12 * d, ey * 0.2], [17 * d, ey]], cx, cy, a);
        line(p[0][0], p[0][1], p[1][0], p[1][1], ey < 0 ? WRAP[5] : WRAP[1]);
      }
    }
    part(() => {
      for (let y = cy - 11; y <= cy + 11; y++) for (let x = cx - 13; x <= cx + 13; x++) {
        const lx = (x - cx) * c + (y - cy) * s, ly = -(x - cx) * s + (y - cy) * c;
        const d = Math.hypot(lx / 10.5, ly / 8);
        if (d > 1) continue;
        // 包み越しに飴の色が透ける
        const core = Math.hypot(lx / 7, ly / 5.2);
        if (core < 1) px(x, y, MINT[core < 0.55 ? (lx + ly < 0 ? 5 : 4) : (ly < 0 ? 3 : 2)]);
        else px(x, y, WRAP[ly < -3 ? 4 : ly < 3 ? 3 : 2]);
      }
    }, WRAP[0]);
    const l = rot([[-7, -4], [-2, -6], [3, -5], [-6, 5], [4, 4], [8, -1]], cx, cy, a);
    path([l[0], l[1], l[2]], WRAP[5]);
    line(l[3][0], l[3][1], l[1][0], l[1][1] + 5, WRAP[4]);
    line(l[4][0], l[4][1], l[5][0], l[5][1], WRAP[1]);
  }

  const art = (t) => {
    wrapper(t);
    leaf(46, 51, -0.66 + Math.sin(t / 24 * Math.PI * 2) * 0.05, 18, 6);
    leaf(46, 53, 0.2 - Math.sin(t / 24 * Math.PI * 2) * 0.04, 17, 5.5);

    // 手前のど飴
    const o = Math.round(Math.sin(t / 48 * Math.PI * 2) * 1.2), cx = 27, cy = 41 + o;
    part(() => {
      for (let d = 6; d >= 1; d--) oval(cx, cy + d, 19, 13, (x, y) => MINT[d > 4 ? 1 : x < cx - 8 ? 3 : x < cx + 9 ? 2 : 1]);
    }, MINT[0]);
    part(() => oval(cx, cy, 19, 13, (x, y) => {
      const u = (x - cx) / 19, v = (y - cy) / 13, d = Math.hypot(u, v);
      if (d > 0.88) return MINT[u + v < -0.2 ? 5 : u + v > 0.6 ? 2 : 3];
      if (d > 0.72) return MINT[u + v < 0 ? 3 : 4];
      // 反対側に光が溜まる半透明の表現
      return pick(MINT, 0.52 + (u * 0.5 + v * 0.8) * 0.3, x, y, 0.8);
    }), MINT[0]);
    SPECKS.forEach(([x, y], i) => {
      const y2 = y + o;
      if (i % 3 === 0) { rect(x, y2, 2, 2, GRAIN); px(x, y2, MINT[5]); }
      else { px(x, y2, i % 2 ? GRAIN : MINT[6]); px(x + 1, y2, i % 2 ? MINT[5] : MINT[4]); }
      if ((t + i * 11) % 24 < 3) {
        for (const q of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + q[0], y2 + q[1], W);
      }
    });
    const drift = Math.round(Math.sin(t / 48 * Math.PI * 2) * 2);
    arc(cx, cy, 14, 9, Math.PI * 1.08 + drift * 0.07, Math.PI * 1.45 + drift * 0.07, W, 2);
    rect(cx + 2 + drift, cy - 10, 2, 2, W);
    arc(cx, cy, 13, 8.6, 0.3, 0.9, MINT[5]);

    twinkle(t, 3, 13, 11, 24, 6, MINT[5], MINT[0]);
    twinkle(t, 17, 27, 56, 38, 5, MINT[5], MINT[0]);
    twinkle(t, 29, 39, 23, 14, 6, MINT[5], MINT[0]);
    twinkle(t, 40, 47, 10, 58, 3, MINT[5], MINT[0]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_throat_lozenge_16bit;
},
function(){
const med_ear_thermometer_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  const BODY = ramp("6c6e98 9a9ec4 c6cce8 e4e8f8 f6f8ff fffefd");
  const BLUE = ramp("14408a 2270c8 3ca8f0 84d8ff d8f8ff");
  const GREEN = ramp("10503a 2c7a54 3ccc6c 80ff9c dcffe4");
  const LCD = ramp("1c4c48 3c7c70 8cbcac b4e4cc dcfff0");
  const DARK = ramp("343658 4c5078 6c72a0");
  const A = [37, 28], B = [45, 51], HEAD = [36, 24];
  const LEN = Math.hypot(8, 23), DX = 8 / LEN, DY = 23 / LEN;
  const TILT = -Math.atan2(8, 23), SC = [41, 39];

  function shell(x, y) {
    const along = (x - A[0]) * DX + (y - A[1]) * DY;
    if (along < 3) return ball(HEAD[0], HEAD[1], 15, 15, BODY)(x, y);
    const side = ((x - A[0]) * DY - (y - A[1]) * DX) / 10;
    return pick(BODY, 0.72 - side * 0.34 - (along > 21 ? 0.16 : 0), x, y, 0.5);
  }
  function screenAt(x, y) { return rot([[x, y]], SC[0], SC[1], TILT)[0]; }

  const art = (t) => {
    const done = t >= 24 && t < 42;
    // 測定中の信号
    if (t < 24) {
      for (let k = 0; k < 2; k++) {
        const r = 4 + ((t + k * 4) % 8) * 0.6;
        arc(18, 14, r, r, Math.PI * 1.02, Math.PI * 1.42, BLUE[2]);
      }
    }
    // プローブ
    part(() => poly([[24, 19], [30, 13], [21, 10], [17, 16]], (x, y) => BODY[x + y < 38 ? 4 : x + y < 44 ? 3 : 2]));
    part(() => {
      oval(18, 13, 4, 4, ball(18, 13, 5, 5, BLUE));
      line(18, 13, 21, 15, (x, y) => BLUE[y < 14 ? 3 : 1], 5);
    }, BLUE[0]);
    px(16, 11, W); px(17, 11, BLUE[4]);
    // 本体
    part(() => {
      oval(HEAD[0], HEAD[1], 12.5, 12.5, shell);
      line(A[0], A[1], B[0], B[1], shell, 20);
    });
    // 先端の付け根リング
    path([[23, 20], [27, 16], [31, 12]], DARK[2], 2);
    // 側面の青いグリップ
    part(() => line(47, 33, 51, 45, (x, y) => BLUE[y < 38 ? 3 : 2], 3), BLUE[0]);
    for (let y = 36; y <= 44; y += 3) px(Math.round(47.5 + (y - 34) * 0.3), y, BLUE[1]);
    arc(HEAD[0], HEAD[1], 10, 10, Math.PI * 1.15, Math.PI * 1.5, W, 2);

    // 液晶
    part(() => poly(rot([[-6, -8], [6, -8], [6, 8], [-6, 8]], SC[0], SC[1], TILT), DARK[1]), DARK[0]);
    poly(rot([[-4.6, -6.4], [4.6, -6.4], [4.6, 6.4], [-4.6, 6.4]], SC[0], SC[1], TILT), done ? LCD[4] : LCD[2]);
    if (done) {
      const c = [screenAt(-3.2, 0), screenAt(-1, 2.5), screenAt(3.4, -3)];
      path(c, LCD[0], 2);
    } else if (t < 24) {
      const bars = Math.min(4, Math.floor(t / 5) + 1);
      for (let i = 0; i < bars; i++) {
        const p = screenAt(-3, 4.6 - i * 3), q = screenAt(-1 + i * 1.4, 4.6 - i * 3);
        line(p[0], p[1], q[0], q[1], LCD[0], 2);
      }
    } else {
      const p = screenAt(-3, 0), q = screenAt(3, 0);
      line(p[0], p[1], q[0], q[1], LCD[1]);
    }
    const g = screenAt(-3.4, -5);
    line(g[0], g[1], g[0] + 3, g[1] - 1, done ? W : LCD[3]);

    // ボタン
    part(() => oval(45, 52, 3.4, 3, ball(45, 52, 4.4, 4, BLUE)), DARK[0]);
    px(44, 51, W);
    // 完了ランプ
    const on = done && (t >= 28 || (t - 24) % 2 === 0);
    part(() => oval(35, 21, 3, 3, ball(35, 21, 4, 4, on ? [GREEN[2], GREEN[3], GREEN[4]] : [GREEN[0], GREEN[1], GREEN[2]])), DARK[0]);
    px(34, 20, W);
    if (on) {
      const p = t % 6 < 3 ? 0 : 1;
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI * 0.92 + k * Math.PI * 0.21 + 0.3;
        line(35 + Math.cos(a) * (15 + p), 22 + Math.sin(a) * (15 + p), 35 + Math.cos(a) * (18 + p), 22 + Math.sin(a) * (18 + p), GREEN[2], 2);
      }
    }
    twinkle(t, 27, 37, 14, 38, 5, GREEN[3], GREEN[0]);
    twinkle(t, 32, 42, 58, 28, 4, GREEN[3], GREEN[0]);
    twinkle(t, 42, 47, 16, 50, 3, BLUE[3], BLUE[0]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_ear_thermometer_16bit;
},
function(){
const med_bandaid_roll_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  const TAPE = ramp("5a5e8a 8e93bc bcc2e0 dce1f4 f0f3fd fffefd");
  const CARD = ramp("5c3418 8c5a2c bc8850 e0b478 f8d8a0");
  const BLUE = ramp("3c6cb8 68a0e0 a4d0f8");
  const FX = 25, FY = 30, RX = 15, RY = 20, WX = 14, WY = -4;

  const weave = (x, y) => (x * 3 + y * 5) % 7 === 0;

  const art = (t) => {
    const phase = t / 24 * Math.PI * 2;
    // そよ風
    for (let k = 0; k < 2; k++) {
      const x = 44 + ((t + k * 12) % 24) * 0.4, y = 10 + k * 9;
      path([[x - 2, y + 1], [x + 1, y], [x + 5, y], [x + 7, y - 1], [x + 6, y - 3], [x + 4, y - 2]], BLUE[1]);
    }
    // 巻きの側面
    part(() => {
      for (let i = 14; i >= 1; i--) {
        const k = i / 14;
        oval(FX + WX * k, FY + WY * k, RX, RY, (x, y) => {
          const v = (y - FY - WY * k) / RY;
          let tone = v < -0.72 ? 5 : v < -0.3 ? 4 : v < 0.3 ? 3 : v < 0.75 ? 2 : 1;
          if (weave(x, y)) tone = Math.max(0, tone - 1);
          if (i >= 6 && i <= 8) return BLUE[tone > 3 ? 2 : tone > 1 ? 1 : 0];
          return TAPE[tone];
        });
      }
    }, TAPE[0]);
    // 手前の面と芯
    part(() => oval(FX, FY, RX, RY, (x, y) => {
      const u = (x - FX) / RX, v = (y - FY) / RY, d = Math.hypot(u, v), lit = u + v < 0;
      if (d > 0.9) return TAPE[lit ? 5 : 2];
      if ((d > 0.75 && d < 0.81) || (d > 0.62 && d < 0.67)) return TAPE[lit ? 2 : 1];
      if (d > 0.54) return TAPE[lit ? 4 : 3];
      if (d > 0.38) return CARD[d > 0.48 ? (lit ? 4 : 1) : (lit ? 3 : 2)];
      return u + v < -0.15 ? CARD[0] : CARD[1];
    }), TAPE[0]);
    arc(FX, FY, RX * 0.83, RY * 0.83, Math.PI * 1.1, Math.PI * 1.45, W);
    // 芯の向こうに見える奥の穴
    oval(FX + 2, FY - 1, 3, 5, K);
    arc(FX + 2, FY - 1, 3, 5, -0.9, 1.3, CARD[2]);

    // はがれた端（そよ風で揺れる）
    const front = [], back = [];
    for (let i = 0; i <= 8; i++) {
      const s = i / 8;
      const lift = Math.round(s * s * (5 + 3.5 * Math.sin(phase - s * 3)));
      const x = FX + s * 24, y = FY + RY + s * 8 - lift;
      front.push([x, y]);
      back.push([x + WX, y + WY]);
    }
    const end = front[8], far = back[8];
    const torn = [
      [end[0] + 1.5, end[1] - 1], [end[0] + 4, end[1] + WY * 0.35],
      [end[0] + WX * 0.45, end[1] + WY * 0.6], [far[0] - 2, far[1] + 0.5]
    ];
    part(() => poly(front.concat(torn, back.slice().reverse()), (x, y) => {
      const s = Math.max(0, Math.min(1, (x - FX - 6) / 30));
      const slope = Math.sin(phase - s * 3 + 1.2);
      let tone = s < 0.2 ? 3 : slope > 0.35 ? 5 : slope > -0.4 ? 4 : 3;
      if (weave(x, y)) tone -= 1;
      return TAPE[tone];
    }), TAPE[0]);
    path(front.map((q) => [q[0] + 6, q[1] - 2]).slice(0, 8), BLUE[1], 2);
    path(front.map((q) => [q[0], q[1] - 1]), TAPE[2]);
    path(back.map((q) => [q[0], q[1] + 1]), W);

    twinkle(t, 6, 16, 10, 11, 5, BLUE[2], BLUE[0]);
    twinkle(t, 22, 32, 58, 34, 4, BLUE[2], BLUE[0]);
    twinkle(t, 36, 46, 12, 55, 4, BLUE[2], BLUE[0]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_bandaid_roll_16bit;
},
function(){
const med_stethoscope_pink_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上からの光。r は暗い順
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  // 段を k だけずらす色対応表（光の帯・落ち影用）
  function shift(k, ...ramps) {
    const m = new Map();
    for (const r of ramps) r.forEach((c, i) => m.set(c, r[Math.max(0, Math.min(r.length - 1, i + k))]));
    return m;
  }
  function tint(map, test) {
    for (let i = 0; i < N * N; i++) {
      const v = main[i] && map.get(main[i]);
      if (v && test(i % N, (i / N) | 0)) main[i] = v;
    }
  }
  function spark(x, y, r, c = rgb("#ffe45c"), edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
      px(x, y, W);
    }, edge);
  }
  // t が a から d の間だけ 0→size→0 と瞬く
  function twinkle(t, a, d, x, y, size = 4, c, edge) {
    if (t < a || t > d) return;
    spark(x, y, Math.sin((t - a + 0.5) / (d - a + 1) * Math.PI) * size, c, edge);
  }

  const PINK = ramp("6e1e50 b03c78 e8649e ff92be ffc4dc ffecf4");
  const STEEL = ramp("3e4064 686c96 9ca2c4 ccd2ea eef1fc fffefd");
  const TIP = ramp("2a1c34 46324e 6c5274");
  const HEART = ramp("8a0d38 e0285c ff6c90 ffb4c8");
  const TUBE = [[21, 35], [20, 41], [20, 48], [23, 54], [29, 57], [36, 57], [43, 53], [46, 47]];
  const LEFT = [[11, 12], [10, 18], [12, 24], [17, 29], [21, 33]];
  const RIGHT = [[31, 12], [32, 18], [30, 24], [25, 29], [21, 33]];

  const art = (t) => {
    const u = t % 24;
    const beat = [1, 2, 1, 0, 0, 0, 1, 2, 1][u] || 0;
    const cx = 47, cy = 39, r = 11 + beat * 0.8;

    // 鼓動の波紋
    if (u < 12) {
      const w = 13.5 + Math.min(2, u % 6 * 0.6);
      arc(cx, cy, w, w, -0.75, 0.3, PINK[2], u % 6 < 3 ? 2 : 1);
      arc(cx, cy, w, w, Math.PI * 1.22, Math.PI * 1.45, PINK[2], u % 6 < 3 ? 2 : 1);
      arc(cx, cy, w, w, 0.75, 1.35, PINK[2], u % 6 < 3 ? 2 : 1);
    }
    // 金属の耳管
    part(() => { path(LEFT, STEEL[2], 3); path(RIGHT, STEEL[1], 3); }, STEEL[0]);
    path(LEFT.map((q) => [q[0] - 1, q[1] - 1]), STEEL[4]);
    path([[31, 12], [31, 18], [29, 23]], STEEL[4]);
    for (const [x, d] of [[11, 1], [31, -1]]) {
      part(() => oval(x + d, 10, 3.4, 3, ball(x + d, 10, 4.4, 4, TIP)), TIP[0]);
      px(x + d - 1, 9, TIP[2]); px(x + d - 2, 9, W);
    }
    // ピンクのチューブ
    part(() => path(TUBE, PINK[2], 6), PINK[0]);
    path(TUBE.map((q) => [q[0] + 1, q[1] + 1]), PINK[1]);
    path([[19, 36], [18, 42], [18, 48], [22, 53], [28, 55], [35, 55]], PINK[4]);
    path([[19, 39], [18, 45]], PINK[5]);
    // 分岐の継ぎ手
    part(() => rect(18, 31, 7, 7, (x) => STEEL[x < 20 ? 4 : x < 23 ? 3 : 1]), STEEL[0]);
    line(18, 33, 24, 33, STEEL[1]); line(18, 36, 24, 36, PINK[3]);
    // 聴診部の首
    part(() => line(46, 47, 47, 50 - 5, STEEL[2], 7), STEEL[0]);

    // 聴診部
    part(() => oval(cx, cy, r, r, ball(cx, cy, r + 2, r + 2, STEEL, 0.4)), STEEL[0]);
    oval(cx, cy, r - 2.5, r - 2.5, STEEL[1]);
    oval(cx, cy, r - 3.4, r - 3.4, (x, y) => PINK[x + y < cx + cy - 3 ? 4 : x + y > cx + cy + 5 ? 2 : 3]);
    oval(cx, cy, r - 6, r - 6, ball(cx, cy, r - 3, r - 3, STEEL.slice(1)));
    arc(cx, cy, r - 1.4, r - 1.4, Math.PI * 1.08, Math.PI * 1.42, W);
    arc(cx, cy, r - 4.5, r - 4.5, Math.PI * 1.05, Math.PI * 1.45, PINK[5]);
    rect(cx - 3, cy - 3, 2, 2, W);
    if (beat === 2) arc(cx, cy, r - 1.2, r - 1.2, 0.2, 1.3, PINK[4]);

    // 浮かぶハート
    if (u >= 1 && u < 19) {
      const y = 20 - Math.floor(u * 0.5), s = u < 3 ? 0 : u > 15 ? 0 : 1;
      part(() => {
        oval(45 - s, y, 2 + s, 2 + s, HEART[1]);
        oval(49 + s, y, 2 + s, 2 + s, HEART[1]);
        poly([[43 - 2 * s, y + 1], [51 + 2 * s, y + 1], [47, y + 5 + 2 * s]], HEART[1]);
      }, HEART[0]);
      px(44 - s, y - 1, HEART[3]); px(45 - s, y - 1, HEART[2]); px(44 - s, y, HEART[2]);
    }
    twinkle(t, 8, 18, 57, 13, 4);
    twinkle(t, 30, 40, 9, 52, 4);
    twinkle(t, 40, 47, 36, 44, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_stethoscope_pink_16bit;
}
]);
