window.pixelBatch("9991-16bit",[
function(){
const body_smile_face_sun_16bit = (() => {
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

  const FACE = ramp("c8700e e8981a ffbc1c ffd62c ffe85c fff6b0");
  const CHEEK = ramp("f0686c ff8e8c ffb8ac");
  const RAY = ramp("e8861a ffb824 ffe45c");
  const MOUTH = rgb("#8c1e3c"), TONGUE = rgb("#ff6f7c"), INK = rgb("#4a2018");
  // 弾みの1周期（上下, つぶれ）
  const HOP = [[0, 2], [0, 1], [-1, -1], [-3, -1], [-4, -1], [-5, 0], [-5, 0], [-4, 0], [-3, -1], [-1, -1], [0, 1], [0, 2], [0, 1]];

  const art = (t) => {
    const [dy, sq] = HOP[t % 24] || [0, [0, 0, 1, 1, 0, 0, -1, -1, 0, 0, 0][t % 24 - 13] || 0];
    // 光の筋（ゆっくり回る）
    const turn = t * Math.PI / 96;
    for (let k = 0; k < 8; k++) {
      const a = turn + k * Math.PI / 4 + Math.PI / 8, long = k % 2 === 0;
      const glow = (t + k * 12) % 24 < 6;
      const tip = long ? 28.5 : 27;
      const p = [[24, -2.6], [tip, 0], [24, 2.6]];
      part(() => poly(rot(p, 34, 34, a), RAY[glow ? 2 : long ? 1 : 0]), INK);
    }
    const rx = 21 + sq, ry = 21 - sq, cy = 34 + dy + sq;
    part(() => oval(34, cy, rx, ry, ball(34, cy, rx + 2, ry + 2, FACE, 0.5)), K);
    arc(34, cy, rx - 2, ry - 2, 0.35, 1.25, FACE[3]);
    arc(34, cy, rx - 3, ry - 3, Math.PI * 1.1, Math.PI * 1.4, FACE[5], 2);
    rect(21, cy - 13, 2, 2, W);

    // 目
    const shut = t >= 36 && t < 39;
    for (const x of [26, 42]) {
      if (shut) { line(x - 4, cy - 4, x + 4, cy - 4, INK, 2); continue; }
      arc(x, cy - 2, 4, 5, Math.PI * 1.08, Math.PI * 1.92, INK, 2);
      px(x + (x < 34 ? -5 : 6), cy - 4, INK);
    }
    // ほっぺ
    for (const x of [19, 49]) {
      oval(x, cy + 3, 4, 2.6, CHEEK[1]);
      line(x - 2, cy + 2, x - 1, cy + 2, CHEEK[2]);
      px(x + 2, cy + 4, CHEEK[0]);
    }
    // 大きな笑顔
    const top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 5 - 1;
      top.push([34 + u * 12, cy + 4 + (1 - u * u) * 2]);
      bot.push([34 + u * 12, cy + 4 + Math.sqrt(1 - u * u) * (12 - sq)]);
    }
    part(() => poly(top.concat(bot.slice().reverse()), MOUTH), INK);
    part(() => poly([[25, cy + 6], [34, cy + 7], [43, cy + 6], [41, cy + 8], [34, cy + 9], [27, cy + 8]], W), 0);
    oval(34, cy + 13 - sq, 6, 2, TONGUE);
    px(31, cy + 12 - sq, CHEEK[2]);
    line(22, cy + 3, 22, cy + 5, INK); line(46, cy + 3, 46, cy + 5, INK);

    twinkle(t, 13, 23, 57, 11, 4, W, RAY[0]);
    twinkle(t, 38, 47, 11, 56, 4, W, RAY[0]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_smile_face_sun_16bit;
},
function(){
const body_raised_hand_16bit = (() => {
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

  const SKIN = ramp("a84c3c d4745a ee9872 ffbc94 ffd8bc ffede0");
  const SLEEVE = ramp("14327c 2058bc 3484e8 6cb4ff b8e0ff");
  const CUFF = ramp("b4bcdc dfe4f6 fffefd");
  const GOLD = ramp("c07a10 ffc030 ffe878");
  const FINGERS = [[20.5, 22], [27.5, 15], [34.8, 12.5], [42, 16]];
  const HOP = [0, 0, -2, -3, -4, -5, -5, -5, -4, -3, -1, 0, 1, 1, 0];

  const art = (t) => {
    const u = t % 24, dy = HOP[u] || 0;

    // 袖（下は固定、手だけが弾む）
    part(() => poly([[21, 55 + dy], [43, 55 + dy], [48, 61], [16, 61]], (x, y) => {
      return SLEEVE[x < 24 ? 3 : x < 36 ? 2 : x < 42 ? 1 : 0];
    }));
    line(27, 57 + dy, 25, 61, SLEEVE[1]);
    line(38, 57 + dy, 40, 60, SLEEVE[0]);
    line(20, 59, 23, 56 + dy, SLEEVE[4]);

    // 手（ひとまとまりの輪郭）
    part(() => {
      const skin = (cx) => (x, y) => {
        const s = (x - cx) / 3.5;
        return SKIN[s < -0.55 ? 4 : s < 0.45 ? 3 : 2];
      };
      line(44, 42 + dy, 54, 31 + dy, (x, y) => SKIN[x - 44 + (y - 42 - dy) > 1 ? 2 : 3], 9);
      FINGERS.forEach(([x, y]) => line(x, y + dy, x, 36 + dy, skin(x), 8));
      poly([[17, 32 + dy], [46, 32 + dy], [46, 40 + dy], [44, 46 + dy], [40, 51 + dy], [24, 51 + dy], [20, 47 + dy], [17, 39 + dy]],
        (x, y) => pick(SKIN, 0.68 - (x - 31) / 76 - (y - dy - 40) / 60, x, y, 0.4));
      poly([[40, 38 + dy], [48, 37 + dy], [50, 40 + dy], [44, 47 + dy]], SKIN[3]);
    });
    // 指の分かれ目
    [[24, 23], [31, 18], [38.5, 19]].forEach(([x, y]) => {
      line(x, y + dy, x, 32 + dy, SKIN[0]);
      line(x - 1, y + 3 + dy, x - 1, 30 + dy, SKIN[2]);
    });
    // 指の腹と手のしわ
    FINGERS.forEach(([x, y]) => {
      rect(x - 2, y - 1 + dy, 2, 2, SKIN[5]);
      line(x - 1.5, 30 + dy, x + 1.5, 30 + dy, SKIN[2]);
    });
    path([[40, 51 + dy], [38, 44 + dy], [40, 39 + dy], [45, 37 + dy]], SKIN[1]);
    path([[19, 37 + dy], [25, 39 + dy], [31, 38 + dy], [35, 36 + dy]], SKIN[1]);
    path([[20, 42 + dy], [25, 43 + dy], [30, 43 + dy]], SKIN[2]);
    line(51, 31 + dy, 53, 30 + dy, SKIN[5], 2);

    part(() => rect(21, 52 + dy, 23, 4, (x, y) => CUFF[y === 52 + dy || x < 28 ? 2 : x < 38 ? 1 : 0]));
    part(() => oval(38, 54 + dy, 1.4, 1.4, GOLD[1]), SLEEVE[0]);
    px(37, 53 + dy, GOLD[2]);

    // 勢いの線
    if (u >= 2 && u <= 6) {
      for (const [x, y] of [[10, 40], [61, 44]]) {
        line(x, y + (u - 2), x, y + 8 + (u - 2), SLEEVE[2], 2);
      }
      line(13, 47 + u, 13, 50 + u, SLEEVE[3], 2);
    }
    if (u >= 5 && u <= 11) {
      const o = Math.floor((u - 5) / 3);
      path([[13 - o, 17 - o], [9 - o, 14 - o]], GOLD[1], 2);
      path([[14 - o, 24], [9 - o, 24]], GOLD[1], 2);
      path([[50 + o, 12 - o], [53 + o, 8 - o]], GOLD[1], 2);
      path([[53 + o, 19], [58 + o, 17]], GOLD[1], 2);
    }
    twinkle(t, 14, 23, 56, 13, 5);
    twinkle(t, 38, 47, 10, 30, 5);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_raised_hand_16bit;
},
function(){
const body_wave_hand_16bit = (() => {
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

  const SKIN = ramp("a04a42 cc705c ea9876 fcbc96 ffd6ba ffeede");
  const SLEEVE = ramp("9c3010 d85418 ff8a24 ffbc54 ffe0a0");
  const CUFF = ramp("b4bcdc dfe4f6 fffefd");
  const ARC = ramp("2c58a8 5490e0 9cd0ff");
  const PX = 34, PY = 51;
  const TIPS = [[-8.6, -36], [-2.9, -40], [2.9, -39], [8.6, -34]];

  const art = (t) => {
    const phase = t / 16 * Math.PI * 2;
    const a = 0.34 * Math.sin(phase), vel = Math.cos(phase);
    const at = (x, y) => rot([[x, y]], PX, PY, a)[0];
    const localX = (x, y) => (x - PX) * Math.cos(a) + (y - PY) * Math.sin(a);
    const localY = (x, y) => -(x - PX) * Math.sin(a) + (y - PY) * Math.cos(a);
    const seg = (p, q, c, w) => { const m = at(p[0], p[1]), n = at(q[0], q[1]); line(m[0], m[1], n[0], n[1], c, w); };

    // 動きの弧（振り抜いた側を濃く）
    for (const [side, mid] of [[-1, Math.PI], [1, 0]]) {
      const trailing = vel * side < 0;
      arc(34, 31, 22.5, 22.5, mid - 0.34, mid + 0.34, ARC[1], 2);
      if (trailing) {
        arc(34, 31, 26.5, 26.5, mid - 0.46, mid + 0.46, ARC[1], 2);
        arc(34, 31, 26.5, 26.5, mid - 0.24, mid + 0.14, ARC[2]);
      }
    }
    // 腕と袖
    part(() => poly(rot([[-9, -5], [9, -5], [11, 7], [-11, 7]], PX, PY, a), (x, y) => {
      const lx = localX(x, y);
      return SLEEVE[lx < -6 ? 3 : lx < 3 ? 2 : lx < 8 ? 1 : 0];
    }));
    seg([-4, 2], [-5, 6], SLEEVE[1], 1);
    seg([5, 1], [7, 6], SLEEVE[0], 1);
    // そろえた指の手のひら
    part(() => {
      seg([8, -11], [16.5, -22], SKIN[3], 8);
      for (const [x, y] of TIPS) {
        seg([x, y], [x, -20], (xx, yy) => {
          const s = (localX(xx, yy) - x) / 3.2;
          return SKIN[s < -0.5 ? 4 : s < 0.45 ? 3 : 2];
        }, 7);
      }
      poly(rot([[-11.8, -23], [11.8, -23], [11.8, -13], [8, -5], [-7, -5], [-11.5, -12]], PX, PY, a),
        (x, y) => pick(SKIN, 0.68 - localX(x, y) / 52 - (localY(x, y) + 16) / 70, x, y, 0.4));
    });
    for (const [x, y] of [[-5.7, -33], [0, -36], [5.8, -31]]) {
      seg([x, y], [x, -22], SKIN[0], 1);
      seg([x - 1, y + 3], [x - 1, -24], SKIN[2], 1);
    }
    for (const [x, y] of TIPS) { const p = at(x - 1.5, y); rect(Math.round(p[0]), Math.round(p[1]), 2, 2, SKIN[5]); }
    seg([9, -6], [6, -13], SKIN[1], 1); seg([6, -13], [8, -19], SKIN[1], 1);
    seg([-9, -18], [-2, -16], SKIN[1], 1); seg([-2, -16], [4, -18], SKIN[1], 1);
    seg([-8, -12], [-1, -11], SKIN[2], 1);

    part(() => poly(rot([[-10, -7], [10, -7], [10, -2], [-10, -2]], PX, PY, a), (x, y) => {
      const lx = localX(x, y);
      return CUFF[lx < -3 ? 2 : lx < 5 ? 1 : 0];
    }));
    twinkle(t, 5, 13, 55, 55, 5);
    twinkle(t, 21, 29, 12, 55, 5);
    twinkle(t, 37, 45, 57, 52, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_wave_hand_16bit;
},
function(){
const body_heart_beat_line_16bit = (() => {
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

  const HEART = ramp("6e0a28 a00e30 cc1a3a ee3446 ff6468 ff9c94 ffd0c4");
  const LINE_DIM = rgb("#ff9ca0"), GLOW = rgb("#ffe45c"), HOT = rgb("#fff6a8"), EDGE = rgb("#5a0620");
  const ECG = [[8, 34], [17, 34], [21, 29], [25, 34], [29, 34], [32, 40], [36, 18], [41, 47], [45, 34], [48, 34], [52, 28], [55, 34], [60, 34]];
  const STEPS = [];
  for (let i = 1; i < ECG.length; i++) {
    const a = ECG[i - 1], b = ECG[i];
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) STEPS.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
  }
  const SHAPE = [];
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * Math.PI * 2;
    SHAPE.push([16 * Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) - 2.5]);
  }

  const art = (t) => {
    const u = t % 24;
    const beat = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.08, 0.1, 0.05, 0, 0.04, 0.06, 0.02][u] || 0;
    const s = 1.64 + beat;
    const heart = SHAPE.map((q) => [34 + q[0] * s, 32 + q[1] * s]);
    part(() => poly(heart, (x, y) => {
      const a = (x - 34) / (17 * s), b = (y - 30) / (16 * s);
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b * 0.9));
      let l = 0.1 + 0.85 * Math.max(0, -0.42 * a - 0.55 * b + 0.62 * z);
      if (!inside(heart, x + 2.5, y + 2.5) && inside(heart, x + 1, y + 1)) l += 0.22;
      return pick(HEART.slice(0, 6), l, x, y, 0.6);
    }), K, 2);
    // つや
    arc(22, 22, 8 * s / 1.64, 7, Math.PI * 1.02, Math.PI * 1.5, HEART[6], 2);
    rect(17, 24, 2, 2, W);
    arc(45, 22, 7, 6, Math.PI * 1.45, Math.PI * 1.72, HEART[5]);

    // 心電図の線：左から右へ光が走る
    const head = Math.min(STEPS.length - 1, Math.floor(u / 19 * (STEPS.length - 1)));
    for (const [x, y] of STEPS) rect(x - 1, y - 1, 4, 4, EDGE);
    STEPS.forEach(([x, y], i) => {
      let c = i <= head ? W : LINE_DIM;
      if (u < 20 && i <= head && i > head - 12) c = i > head - 5 ? GLOW : HOT;
      rect(x, y, 2, 2, c);
    });
    if (u < 20) {
      const [x, y] = STEPS[head];
      part(() => {
        oval(x + 0.5, y + 0.5, 2.2, 2.2, HOT);
        px(x - 3, y, GLOW); px(x + 4, y + 1, GLOW); px(x, y - 3, GLOW); px(x + 1, y + 4, GLOW);
      }, 0);
      rect(x, y, 2, 2, W);
    }
    // 鼓動の波
    if (u >= 10 && u < 17) {
      const o = Math.floor((u - 10) / 3);
      for (const [x, y, dx, dy] of [[11, 10, -1, -1], [58, 10, 1, -1], [13, 52, -1, 1], [56, 52, 1, 1]]) {
        path([[x + dx * o, y + dy * o], [x + dx * (o + 3), y + dy * (o + 3)]], HEART[3], 2);
      }
    }
    twinkle(t, 19, 27, 57, 12, 4);
    twinkle(t, 42, 47, 10, 50, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_heart_beat_line_16bit;
},
function(){
const body_strong_tooth_16bit = (() => {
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

  const TOOTH = ramp("8c94c4 b0bce0 d2def4 e8f2ff f6fbff fffefd");
  const BLUE = ramp("12307c 1f55c4 3488f2 74c4ff ccf0ff");
  const BRISTLE = ramp("6c9cd8 bce4ff fffefd");
  const FOAM = ramp("a8d4f4 d8f0ff fffefd");
  const FOAM_EDGE = rgb("#4a70b4"), CHEEK = rgb("#ff9cb0"), INK = rgb("#3a2448");
  const SHAPE = [[9, 28], [10, 23], [14, 19], [19, 18], [23, 20], [26, 22], [30, 20], [35, 18], [40, 19], [43, 23], [44, 29], [43, 36], [40, 43], [38, 53], [35, 59], [32, 59], [30, 53], [28, 46], [26, 44], [24, 46], [22, 53], [20, 59], [17, 59], [14, 53], [13, 43], [10, 36]];
  const BUBBLES = [[14, 21, 2.8, 0], [19, 24, 1.8, 5], [31, 23, 1.8, 11], [39, 22, 2.8, 3], [44, 26, 1.8, 8], [11, 26, 1.6, 13]];

  function bubble(x, y, r) {
    part(() => oval(x, y, r, r, ball(x, y, r + 1, r + 1, FOAM)), FOAM_EDGE);
    px(x - Math.round(r * 0.4), y - Math.round(r * 0.4), W);
  }

  const art = (t) => {
    const swing = Math.sin(t / 12 * Math.PI * 2), dx = Math.round(swing * 4);

    // 歯
    part(() => poly(SHAPE, (x, y) => {
      const u = (x - 25) / 21, v = (y - 34) / 30;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(TOOTH, 0.22 + 0.78 * Math.max(0, -0.46 * u - 0.5 * v + 0.72 * z), x, y, 0.5);
    }), K, 2);
    path([[13, 27], [13, 34], [16, 41]], W, 2);
    path([[17, 47], [19, 55]], TOOTH[4], 2);
    path([[33, 55], [36, 47], [38, 41]], TOOTH[1]);
    // かわいい顔
    const fy = 36;
    for (const x of [19, 33]) arc(x, fy - 1, 3, 3, Math.PI * 1.05, Math.PI * 1.95, INK, 2);
    arc(26, fy + 3, 4, 4, 0.25, Math.PI - 0.25, INK, 2);
    oval(15, fy + 5, 2.6, 1.6, CHEEK);
    oval(38, fy + 5, 2.6, 1.6, CHEEK);

    // 歯ブラシ
    part(() => path([[40 + dx, 10], [46 + dx, 11], [51 + dx, 15], [55 + dx, 23], [56 + dx, 29]], BLUE[2], 6), BLUE[0]);
    path([[41 + dx, 9], [46 + dx, 9], [51 + dx, 13], [55 + dx, 20]], BLUE[3]);
    path([[44 + dx, 13], [50 + dx, 17], [54 + dx, 27]], BLUE[1]);
    for (let i = 0; i < 3; i++) rect(53 + dx, 20 + i * 3, 2, 1, BLUE[4]);
    for (let i = 0; i < 7; i++) {
      const x = 18 + dx + i * 3;
      const bend = Math.round(-Math.cos(t / 12 * Math.PI * 2));
      part(() => {
        rect(x, 12, 2, 4, BRISTLE[i % 2 ? 2 : 1]);
        rect(x + bend, 16, 2, 3, BRISTLE[i % 2 ? 2 : 1]);
      }, BRISTLE[0]);
    }
    part(() => {
      rect(18 + dx, 7, 22, 5, (x, y) => BLUE[y === 7 ? 4 : y < 10 ? 3 : 2]);
      rect(17 + dx, 8, 24, 3, (x, y) => BLUE[y < 10 ? 3 : 2]);
    }, BLUE[0]);
    line(20 + dx, 8, 28 + dx, 8, W);

    // 泡
    for (const [x, y, r, ph] of BUBBLES) {
      bubble(x + Math.round(swing * (ph % 3 - 1)), y, r + Math.sin((t + ph * 2) / 16 * Math.PI * 2) * 0.7);
    }
    for (const [x, y0, ph] of [[9, 22, 0], [48, 34, 9], [9, 44, 17]]) {
      const k = (t + ph) % 24;
      if (k < 18) {
        const y = y0 - Math.floor(k * 0.5);
        bubble(x + Math.round(Math.sin(k / 3)), y, k < 12 ? 2 : 1.2);
      }
    }
    twinkle(t, 5, 16, 52, 45, 6, W, BLUE[1]);
    twinkle(t, 18, 29, 55, 55, 4, W, BLUE[1]);
    twinkle(t, 30, 41, 47, 54, 5, W, BLUE[1]);
    twinkle(t, 38, 47, 19, 28, 3, W, BLUE[2]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_strong_tooth_16bit;
},
function(){
const body_foot_steps_16bit = (() => {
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

  const ON = ramp("10388c 1c62d4 2c92ff 5cc4ff a4ecff e4fcff");
  const OFF = ramp("161e52 233070 31468e 4660a8 6c88c4 98b0dc");
  const MID_ON = ramp("9cb4e8 dcecff fffefd");
  const MID_OFF = ramp("7478a4 a4a8c8 ccd0e4");
  const DUST = ramp("8c88b0 c4c4dc eeeef8");
  const GOLD = ramp("c07a10 ffbc24 ffe45c");

  // 靴底の形（mir は左右反転）
  function within(x, y, grow) {
    const heel = Math.pow(x / (7.2 + grow), 2) + Math.pow((y - 12) / (8 + grow), 2) <= 1;
    const toe = Math.pow((x + 0.6) / (9.2 + grow), 2) + Math.pow((y + 8) / (11.6 + grow), 2) <= 1;
    const pinch = Math.max(0, 1 - Math.pow((y - 3.5) / 8, 2));
    const waist = y >= -8 && y <= 12 && x >= -8.4 - grow + (y + 8) * 0.08 && x <= 8 + grow - pinch * 4.4 - Math.max(0, y - 6) * 0.2;
    return heel || toe || waist;
  }

  function sole(cx, cy, a, mir, lit) {
    const C = lit ? ON : OFF, M = lit ? MID_ON : MID_OFF;
    const c = Math.cos(a), s = Math.sin(a);
    part(() => {
      for (let y = cy - 23; y <= cy + 23; y++) for (let x = cx - 15; x <= cx + 15; x++) {
        const lx = ((x - cx) * c + (y - cy) * s) * mir, ly = -(x - cx) * s + (y - cy) * c;
        if (!within(lx, ly, 0)) continue;
        const side = (x - cx) + (y - cy) * 0.5;
        if (!within(lx, ly, -2)) { px(x, y, M[side < -3 ? 2 : side < 6 ? 1 : 0]); continue; }
        if (!within(lx, ly, -3)) { px(x, y, C[0]); continue; }
        let v = side < -4 ? 3 : side < 5 ? 2 : 1;
        const zig = Math.abs((((lx + 20) % 6) + 6) % 6 - 3);
        if (ly < -3 && ((Math.round(ly + zig * 0.8) % 5) + 5) % 5 === 0) v = 0;
        if (ly > 10 && Math.round(ly) % 4 === 0) v = 0;
        if (ly >= -3 && ly <= 6) v = Math.min(3, v + 1);
        if (Math.abs(ly - 7.5) < 1) v = 0;
        px(x, y, C[v]);
      }
    });
    const dot = rot([[0.5 * mir, 1.5]], cx, cy, a)[0];
    part(() => oval(dot[0], dot[1], 2.6, 2.6, M[1]), C[0]);
    px(dot[0], dot[1], C[3]); px(dot[0] - 1, dot[1] - 1, M[2]);
    const hi = rot([[-6 * mir, -10], [-4 * mir, -15], [-1 * mir, -17]], cx, cy, a);
    path(hi, C[lit ? 5 : 4]);
  }

  const art = (t) => {
    const u = t % 24, left = t < 24;
    const pop = [-2, -4, -5, -5, -3, -1, 1, 0][u] || 0;
    const L = [22, 39 + (left ? pop : 0)], R = [46, 32 + (left ? 0 : pop)];
    const lx = left ? L : R;
    sole(L[0], L[1], -0.14, 1, left);
    sole(R[0], R[1], 0.14, -1, !left);

    // 光っている足の輝き
    const glow = u % 8 < 4 ? 0 : 1;
    if (left) {
      for (const [x, y, dx, dy] of [[10, 22, -1, -1], [8, 35, -1, 0], [22, 14, 0, -1]]) {
        path([[x + dx * glow, y + Math.round(pop / 2) + dy * glow], [x + dx * (glow + 3), y + Math.round(pop / 2) + dy * (glow + 3)]], GOLD[1], 2);
      }
    } else {
      for (const [x, y, dx, dy] of [[57, 18, 1, -1], [58, 30, 1, 0], [45, 9, 0, -1]]) {
        path([[x + dx * glow, y + Math.round(pop / 2) + dy * glow], [x + dx * (glow + 3), y + Math.round(pop / 2) + dy * (glow + 3)]], GOLD[1], 2);
      }
    }
    // 着地の砂ぼこり
    if (u >= 6 && u < 13) {
      const k = u - 6, r = k < 4 ? 2.6 : 1.6, base = lx[1] + 19;
      for (const d of [-1, 1]) {
        const x = lx[0] + d * (9 + k);
        part(() => oval(x, base - (k >> 1), r, r * 0.8, DUST[1]), 0);
        oval(x - 1, base - 1 - (k >> 1), r * 0.5, r * 0.4, DUST[2]);
        px(x + d * 3, base - 3 - (k >> 1), DUST[0]);
      }
    }
    // 歩数の点
    for (let i = 0; i < 3; i++) {
      const on = Math.floor(t / 8) % 3 === i;
      part(() => oval(44 + i * 7, 57, on ? 2 : 1.4, on ? 2 : 1.4, on ? GOLD[2] : MID_OFF[2]), on ? GOLD[0] : MID_OFF[0]);
    }
    twinkle(t, 10, 19, 11, 11, 4);
    twinkle(t, 34, 43, 58, 44, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_foot_steps_16bit;
},
function(){
const sci_volcano_model_16bit = (() => {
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

  const GREEN = ramp("0c4030 176838 2c8c44 50b04c 88d45c c0ec80");
  const WOOD = ramp("4a2414 7a3e1e a8602c d48c48 f0b56c");
  const ROCK = [ramp("6c4430 8e5c3c b07a50"), ramp("a0744a c49660 e4bc84"), ramp("543444 74485a 926070"), ramp("b08a60 d8b47c f4d8a0")];
  const LAVA = ramp("8e1614 d4341a ff6a18 ffa51e ffdc3c fff6a0");
  const SMOKE = ramp("8c88aa bcbad2 e4e4f2 fffefd");
  const SMOKE_EDGE = rgb("#5a5478"), SKIN_EDGE = rgb("#2c1424");
  const HILL = [[7, 55], [14, 47], [21, 35], [26, 25], [29, 19], [33, 22], [40, 22], [44, 19], [48, 25], [53, 36], [58, 47], [61, 55]];
  const TREES = [[25, 34], [20, 43], [26, 45], [14, 50], [21, 51], [27, 52]];

  function edgeX(y) {
    return y < 25 ? 44 + (y - 19) * 0.66 : y < 36 ? 48 + (y - 25) * 0.46 : y < 47 ? 53 + (y - 36) * 0.46 : 58 + (y - 47) * 0.38;
  }

  const art = (t) => {
    // 噴煙
    for (let k = 2; k >= 0; k--) {
      const u = (t + k * 16) % 48;
      const r = 2 + 3.6 * Math.sin(Math.PI * u / 54);
      const x = 36 + Math.sin(u / 7) * 2.5 + u * 0.22, y = 18 - u * 0.22;
      part(() => {
        oval(x, y, r, r, ball(x, y, r + 1, r + 1, SMOKE));
        if (r > 3.5) oval(x - r * 0.8, y + 1, r * 0.55, r * 0.55, SMOKE[1]);
      }, SMOKE_EDGE);
    }
    // 山（左は緑の外観、右は断面）
    part(() => poly(HILL, (x, y) => {
      if (x < 30) {
        const ridge = Math.sin((x - 31 + (y - 20) * 0.62) * 0.75);
        return pick(GREEN, 0.66 - (x - 18) / 60 - (y - 38) / 110 + ridge * 0.15, x, y, 0.6);
      }
      if (edgeX(y) - x < 1.5) return GREEN[x < 47 && y < 34 ? 3 : 2];
      if (y > 52) return ROCK[2][(x * 7 + y * 3) % 11 === 0 ? 2 : 0];
      const d = y - (x - 31) * 0.4;
      const layer = ROCK[((Math.floor(d / 6) % 4) + 4) % 4];
      let v = ((Math.floor(d) % 6) + 6) % 6 === 0 ? 0 : 1;
      if ((x * 5 + y * 11) % 17 === 0) v = 2;
      return layer[v];
    }), SKIN_EDGE, 2);
    line(30, 23, 30, 54, SKIN_EDGE);
    for (const [x, y] of TREES) {
      part(() => poly([[x, y - 5], [x + 3, y + 1], [x - 3, y + 1]], (xx) => GREEN[xx < x ? 2 : 1]), GREEN[0]);
      px(x - 1, y - 2, GREEN[4]); px(x - 2, y, GREEN[3]);
      px(x, y + 2, WOOD[1]);
    }
    // 雪ではなく火口の岩
    path([[27, 25], [29, 21], [33, 23]], ROCK[0][2], 2);

    // マグマ溜まりと火道
    const beat = Math.sin(t / 12 * Math.PI * 2);
    const flow = (x, y) => {
      const v = (((y + t) % 8) + 8) % 8;
      return LAVA[v < 2 ? 4 : v < 4 ? 3 : v < 6 ? 2 : 3];
    };
    part(() => {
      poly([[37, 47], [35, 38], [37, 30], [35, 22], [41, 22], [41, 31], [39, 38], [42, 47]], flow);
      line(39, 40, 46, 37, flow, 2);
      oval(39, 50, 8 + beat * 0.8, 3.6 + beat * 0.5, LAVA[2]);
    }, LAVA[0]);
    oval(39, 50, 6 + beat, 2.4 + beat * 0.5, LAVA[3]);
    oval(38, 50, 3.4 + beat, 1.4, LAVA[4]);
    line(36, 49, 39, 49, LAVA[5]);
    for (const [x, ph] of [[34, 0], [43, 7], [39, 3]]) {
      if ((t + ph) % 12 < 5) rect(x, 51 - ((t + ph) % 12 >> 1), 2, 2, LAVA[5]);
    }
    // 火口
    part(() => oval(37, 22, 6, 1.8 + (beat > 0.3 ? 0.6 : 0), LAVA[3]), LAVA[0]);
    line(35, 22, 39, 22, LAVA[4]);
    // 緑の斜面へ流れる溶岩
    const len = 3 + Math.floor((t % 24) / 4);
    const stream = [[31, 22], [29, 23], [28, 25], [28, 27], [27, 29], [26, 31], [26, 33], [25, 35]];
    for (let i = 0; i < len; i++) {
      rect(stream[i][0], stream[i][1], 2, 2, LAVA[i === len - 1 ? 4 : (i + 24 - t % 24) % 4 < 2 ? 2 : 3]);
    }
    // 飛び散る火の粉
    for (const [vx, ph] of [[-7, 0], [8, 8], [-3, 16]]) {
      const u = (t + ph) % 24;
      if (u < 11) {
        const k = u / 10;
        const x = 36 + vx * k, y = 19 - Math.sin(k * Math.PI * 0.8) * 10;
        part(() => rect(x, y, 2, 2, LAVA[u < 6 ? 4 : 2]), LAVA[0]);
      }
    }
    // 展示台
    part(() => poly([[8, 55], [60, 55], [61, 57], [61, 61], [7, 61], [7, 57]], (x, y) => WOOD[y < 57 ? 4 : y < 58 ? 3 : x < 24 ? 2 : x < 50 ? 1 : 0]));
    line(10, 59, 24, 59, WOOD[1]); line(44, 60, 56, 60, WOOD[2]);
    rect(29, 58, 10, 3, WOOD[4]); rect(31, 59, 6, 1, WOOD[1]);
    twinkle(t, 20, 30, 11, 14, 4);
    twinkle(t, 38, 47, 58, 30, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_volcano_model_16bit;
},
function(){
const sci_weather_vane_16bit = (() => {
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

  const IRON = ramp("1c1628 302c46 4a486c 7478a8 b0b8e0");
  const GOLD = ramp("8a520c d69a22 ffd04a fff2a6");
  const TILE = ramp("6c1420 a42428 d0402c ee6c3c ffa464");
  const WIND = ramp("4a88cc 8cc4f4 d4efff");
  const LINE = rgb("#150d1c");

  function knob(x, y, r) {
    part(() => oval(x, y, r, r, ball(x, y, r + 1, r + 1, GOLD)), LINE);
    px(x - 1, y - 1, GOLD[3]);
  }

  const art = (t) => {
    // 風の筋
    for (const [y, off, len] of [[10, 0, 8], [22, 20, 6], [38, 34, 7]]) {
      const x = 5 + (t * 2 + off) % 48;
      line(x, y, x + len, y, WIND[1], 2);
      line(x + 2, y, x + len - 1, y, WIND[2]);
      path([[x + len + 1, y], [x + len + 2, y - 1], [x + len + 1, y - 3], [x + len - 1, y - 3]], WIND[1]);
      line(x - 5, y + 3, x - 1, y + 3, WIND[0]);
    }
    // 屋根
    part(() => poly([[12, 62], [34, 50], [56, 62]], (x, y) => {
      const row = Math.floor((y - 50) / 3), seam = (x + row * 3) % 6 === 0;
      if ((y - 50) % 3 === 2) return TILE[1];
      return TILE[seam ? 1 : x < 34 ? 3 : 2];
    }));
    part(() => path([[13, 61], [34, 50], [55, 61]], TILE[4], 2), TILE[0]);
    path([[35, 52], [54, 62]], TILE[2]);
    // 支柱
    part(() => rect(33, 32, 3, 20, (x) => IRON[x === 33 ? 3 : x === 34 ? 2 : 1]), LINE);
    part(() => poly([[31, 49], [37, 49], [39, 53], [29, 53]], IRON[2]), LINE);
    line(31, 50, 33, 50, IRON[4]);

    // 東西南北の十字（奥行きの棒は斜めに）
    part(() => line(26, 47, 42, 39, IRON[1], 2), LINE);
    knob(43, 38, 2);
    part(() => rect(15, 42, 39, 2, (x, y) => IRON[y === 42 ? 3 : 1]), LINE);
    for (const [x, d] of [[13, -1], [55, 1]]) {
      part(() => poly([[x - 3, 43], [x, 39], [x + 3, 43], [x, 47]], (xx, y) => GOLD[xx + y < x + 42 ? 3 : xx < x + 1 ? 2 : 1]), LINE);
    }
    knob(25, 48, 2.4);
    knob(34, 43, 2.6);

    // 回る矢と風見鶏
    const phi = Math.PI / 2 - 1.3 * Math.cos(t / 48 * Math.PI * 2);
    const raw = Math.cos(phi), s = (raw < 0 ? -1 : 1) * Math.max(0.34, Math.abs(raw));
    const lean = Math.sin(phi) * 0.1;
    const to = (p) => p.map(([x, y]) => [34 + x * s, 32 + y + x * lean]);
    const seg = (a, b, c, w) => { const p = to([a, b]); line(p[0][0], p[0][1], p[1][0], p[1][1], c, w); };
    const blob = (x, y, rx, ry, c) => {
      const p = to([[x, y]])[0];
      oval(p[0], p[1], Math.max(1, rx * Math.abs(s)), ry, c);
    };
    // 矢
    part(() => {
      seg([-20, 0], [19, 0], IRON[2], 3);
      poly(to([[17, -5], [27, 0], [17, 5]]), IRON[2]);
      poly(to([[-17, 0], [-21, -6], [-27, -6], [-23, 0], [-27, 6], [-21, 6]]), IRON[2]);
    }, LINE);
    seg([-18, -1], [18, -1], IRON[4], 1);
    seg([19, -3], [24, -1], IRON[3], 1);
    seg([-25, -5], [-21, -1], IRON[3], 1);
    // 尾羽
    part(() => {
      path(to([[-4, -10], [-7, -17], [-11, -20], [-14, -18]]), IRON[2], 3);
      path(to([[-5, -9], [-10, -15], [-14, -15], [-16, -11]]), IRON[2], 3);
      path(to([[-5, -8], [-10, -11], [-14, -8], [-14, -5]]), IRON[2], 3);
    }, LINE);
    path(to([[-5, -12], [-8, -17], [-11, -19]]), IRON[4]);
    path(to([[-7, -12], [-10, -14], [-14, -14]]), IRON[3]);
    path(to([[-7, -9], [-11, -10], [-13, -8]]), IRON[3]);
    // 脚
    part(() => { seg([-1, -5], [-2, -2], IRON[2], 2); seg([4, -5], [5, -2], IRON[2], 2); }, LINE);
    seg([-4, -2], [1, -2], IRON[1], 1); seg([3, -2], [8, -2], IRON[1], 1);
    // 胴と首と頭
    part(() => {
      blob(1, -10, 8, 5.4, IRON[2]);
      blob(5, -12, 4.6, 5, IRON[2]);
      poly(to([[2, -13], [6, -20], [11, -19], [10, -11]]), IRON[2]);
      blob(8, -20, 3.6, 3.4, IRON[2]);
      blob(5.6, -23, 1.6, 1.8, IRON[2]);
      blob(8.4, -24, 1.7, 2, IRON[2]);
      blob(11, -23, 1.4, 1.6, IRON[2]);
      poly(to([[10, -22], [16, -19], [10, -18]]), GOLD[1]);
      blob(10.4, -16, 1.4, 1.8, IRON[2]);
    }, LINE);
    path(to([[-4, -11], [0, -13], [4, -10], [1, -8], [-4, -9]]), IRON[3]);
    seg([-3, -8], [1, -7], IRON[4], 1);
    path(to([[4, -15], [6, -20], [9, -22]]), IRON[3]);
    const eye = to([[9, -21]])[0];
    rect(Math.round(eye[0]), Math.round(eye[1]), 1, 1, GOLD[3]);
    knob(34, 32, 2.2);

    twinkle(t, 2, 11, 58, 53, 4);
    twinkle(t, 26, 35, 10, 52, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_weather_vane_16bit;
},
function(){
const sci_rain_gauge_16bit = (() => {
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

  const GLASS = ramp("5c84b8 88b0dc a8ccee c4e0f8 e4f4ff fffefd");
  const WATER = ramp("0e3a8c 1660c4 2a88ec 58b4ff a4e0ff e0f8ff");
  const BASE = ramp("363c60 525a84 7881ac a4aed4 d0d8f0");
  const EDGE = rgb("#2a2c58");
  const DROPS = [[28, 0], [40, 5], [34, 11]];

  function drop(x, y) {
    part(() => {
      poly([[x, y - 5], [x + 2, y - 1], [x - 2, y - 1]], WATER[3]);
      oval(x, y, 2.2, 2.2, WATER[3]);
    }, WATER[0]);
    px(x - 1, y - 1, WATER[5]); px(x + 1, y + 1, WATER[2]);
  }

  const art = (t) => {
    const level = 36 - Math.round(Math.sin(t / 48 * Math.PI * 2) * 2);
    // 台座
    part(() => { for (let d = 3; d >= 0; d--) oval(34, 55 + d, 20, 4.4, (x) => BASE[x < 22 ? 3 : x < 40 ? 2 : 1]); });
    part(() => oval(34, 55, 20, 4.4, (x, y) => BASE[x + y * 2 < 140 ? 4 : 3]), BASE[1]);

    // ガラス筒
    part(() => {
      rect(20, 16, 29, 38, (x, y) => {
        const u = (x - 34) / 14;
        if (y >= level) return pick(WATER.slice(1, 5), 0.6 - u * 0.3 - (y - level) / 46 + (u < -0.45 && u > -0.75 ? 0.32 : 0) - (Math.abs(u) > 0.84 ? 0.25 : 0), x, y, 0.5);
        return GLASS[Math.abs(u) > 0.86 ? 1 : u > -0.72 && u < -0.5 ? 4 : u > 0.6 ? 2 : 3];
      });
      oval(34, 54, 14, 3, (x, y) => WATER[x < 30 ? 2 : 1]);
    }, EDGE);
    // 水面
    oval(34, level, 13.6, 2.8, WATER[3]);
    oval(34, level - 0.6, 11, 1.6, WATER[4]);
    const sway = Math.round(Math.sin(t / 12 * Math.PI * 2) * 3);
    line(25 + sway, level - 1, 30 + sway, level - 1, WATER[5]);
    line(37 - sway, level + 1, 42 - sway, level + 1, WATER[5]);
    arc(34, level, 14, 2.8, 0.1, Math.PI - 0.1, WATER[5]);
    // 泡
    for (const [x, ph] of [[26, 0], [41, 9], [31, 17]]) {
      const y = 52 - ((t + ph) % 24) * 0.6;
      if (y > level + 3) {
        const bx = x + Math.round(Math.sin((t + ph) % 24 / 4));
        rect(bx, y, 2, 2, WATER[4]); px(bx, y, W);
      }
    }
    // 白い目盛り
    for (let i = 0; i < 9; i++) {
      const y = 22 + i * 4, long = i % 2 === 0;
      line(long ? 39 : 42, y, 46, y, W);
      line(long ? 39 : 42, y + 1, 46, y + 1, y >= level ? WATER[0] : GLASS[0]);
    }
    // ガラスのつや
    line(23, 20, 23, 44, W); line(23, 48, 23, 51, W);
    line(26, 19, 26, 27, GLASS[5]);
    // 口の縁
    part(() => oval(34, 16, 15.4, 3.6, (x, y) => GLASS[y < 16 ? 4 : 5]), EDGE);
    oval(34, 16, 12.6, 2.2, (x, y) => GLASS[y < 16 ? 1 : 2]);
    line(24, 18, 31, 19, W);

    // 雨粒と波紋
    for (const [x, ph] of DROPS) {
      const u = (t + ph) % 16;
      if (u < 10) drop(x, 10 + Math.round((level - 12) * Math.pow(u / 10, 1.4)));
      else {
        const k = u - 10;
        arc(x, level, 2 + k, 0.8 + k * 0.3, 0, Math.PI * 2, k < 3 ? W : WATER[5]);
        if (k < 3) {
          for (const d of [-1, 1]) part(() => rect(x + d * (3 + k), level - 4 - k, 2, 2, WATER[4]), WATER[0]);
        }
      }
    }
    // 外に降る雨
    for (const [x, ph, len] of [[11, 0, 5], [57, 7, 5], [8, 13, 4], [61, 18, 4], [55, 2, 3], [14, 9, 3]]) {
      const y = 6 + (t * 2 + ph * 2) % 48;
      line(x, y, x - 1, y + len, WATER[2]);
      px(x, y, WATER[4]);
    }
    twinkle(t, 12, 21, 52, 15, 4, W, WATER[1]);
    twinkle(t, 36, 45, 16, 30, 4, W, WATER[1]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_rain_gauge_16bit;
},
function(){
const sci_planet_saturn_16bit = (() => {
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

  const BANDS = [
    ramp("5c3230 8e5a3c c89458 f0c878 ffe4a4 fff4cc"),
    ramp("4c2830 74443a b07844 d8a050 f4c470 ffe09c"),
    ramp("6c4038 9c6a48 dcae6e ffdc98 ffeec0 fffae4")
  ];
  const ORDER = [2, 0, 2, 1, 0, 2, 0, 1, 0, 2, 1, 0];
  const RING = ramp("5c3c44 8c6658 b8906c e0bc88 fce0a8 fff0cc fffefd");
  const STARS = ramp("b07818 ffd848 fff4b0");
  const MOON = ramp("4c4c70 7c7ea4 b4b8d4 e8eaf6");
  const R = 17.5, A = 29;

  const art = (t) => {
    const w = t / 48 * Math.PI * 2;
    const tilt = -0.38 + 0.1 * Math.sin(w), B = 9 + 1.6 * Math.cos(w);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const U = (x, y) => (x - 34) * c + (y - 34) * s;
    const V = (x, y) => -(x - 34) * s + (y - 34) * c;
    const ringAt = (u, v) => {
      const p = Math.hypot(u / A, v / B);
      if (p > 1 || p < 0.6) return 0;
      if (p > 0.95) return 4;
      if (p > 0.86) return 5;
      if (p > 0.82) return 2;
      if (p > 0.72) return 6;
      if (p > 0.67) return 4;
      return 3;
    };
    const ring = (front) => {
      part(() => {
        for (let y = 12; y <= 56; y++) for (let x = 4; x <= 63; x++) {
          const u = U(x, y), v = V(x, y);
          if ((v >= 0) !== front) continue;
          let k = ringAt(u, v);
          if (k <= 0) continue;
          // 奥の輪に落ちる本体の影
          if (!front && u > 6 && Math.hypot(u - 4, v) < R + 3) k = Math.max(1, k - 2);
          if (u < -18 && k < 6) k += 1;
          px(x, y, RING[k]);
        }
      }, RING[0]);
    };

    // 星空のきらめきと小さな衛星
    twinkle(t, 0, 11, 11, 12, 4);
    twinkle(t, 13, 24, 55, 55, 5);
    twinkle(t, 24, 35, 16, 57, 3);
    twinkle(t, 34, 45, 38, 8, 4);
    const my = 13 + Math.round(Math.sin(w) * 2);
    part(() => oval(55, my, 3.4, 3.4, ball(55, my, 4.4, 4.4, MOON)));
    px(56, my + 1, MOON[0]); px(54, my - 1, MOON[3]);

    ring(false);
    // 本体（縞は輪の傾きに沿う）
    part(() => oval(34, 34, R, R, (x, y) => {
      const u = U(x, y), v = V(x, y);
      const wave = Math.sin(u * 0.42 - w * 3) * 0.7;
      const lat = v - u * u / 62 + wave;
      const band = BANDS[ORDER[Math.max(0, Math.min(11, Math.floor((lat + 21) / 3.4)))]];
      const a = (x - 34) / (R + 1), b = (y - 34) / (R + 1);
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      let l = 0.24 + 0.76 * Math.max(0, -0.46 * a - 0.5 * b + 0.72 * z);
      if (v > -2 && ringAt(u, v - 3) > 0) l -= 0.17;
      return pick(band, l, x, y, 0.8);
    }));
    ring(true);
    // 輪の上を流れる光
    for (const off of [0, Math.PI]) {
      const q = w + off, k = Math.sin(q);
      if (k > 0.15) {
        const p = rot([[Math.cos(q) * A * 0.8, k * B * 0.8]], 34, 34, tilt)[0];
        spark(p[0], p[1], 1 + k * 3.4, W, RING[1]);
      }
    }
    arc(34, 34, R - 2.5, R - 2.5, Math.PI * 1.18, Math.PI * 1.36, BANDS[2][5]);
    rect(26, 23, 2, 2, W);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_planet_saturn_16bit;
}
]);
