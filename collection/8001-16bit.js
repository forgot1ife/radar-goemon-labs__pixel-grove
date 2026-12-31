window.pixelBatch("8001-16bit",[
function(){
const hip_ball_socket_joint_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const BONE = ["#8a7688", "#b9a8a6", "#ddd0c2", "#f4ecdd", "#fffdf6"];
  const hx = 34, hy = 27, a = 0.26 * Math.sin(t), ca = Math.cos(a), sa = Math.sin(a);
  const r = (x, y) => [hx + x * ca - y * sa, hy + x * sa + y * ca];
  part(() => {
    poly([[10, 9], [18, 5], [29, 5], [40, 9], [46, 16], [47, 25], [43, 32], [40, 23], [34, 18], [27, 20], [23, 27], [23, 34], [17, 36], [15, 28], [8, 22], [7, 15]], ball(24, 16, 24, 20, BONE));
  });
  arc(24, 24, 17, 17, 3.6, 4.9, "#b9a8a6", 2);
  ell(14, 17, 3, 4, "#ddd0c2"); ell(14, 18, 2, 2, "#b9a8a6");
  ell(19, 31, 2, 2, "#5a4660");
  part(() => ell(hx, hy, 11, 11, ball(hx + 5, hy + 7, 17, 17, ["#4c3654", "#6d5570", "#8f7988", "#b9a8a6"])));
  part(() => {
    const neck = [r(2, 0), r(11, 7)];
    line(neck[0][0], neck[0][1], neck[1][0], neck[1][1], ball(hx + 4, hy + 2, 14, 14, BONE), 7);
  });
  part(() => {
    poly([r(8, 3), r(14, 2), r(16, 8), r(13, 13), r(8, 26), r(8, 29), r(12, 33), r(9, 35), r(4, 33), r(0, 35), r(-4, 32), r(1, 27), r(2, 16), r(5, 9)], cyl(hx - 1, hx + 15, BONE));
  });
  const k0 = r(4, 30), k1 = r(4, 33);
  line(k0[0], k0[1], k1[0], k1[1], "#b9a8a6");
  const s0 = r(7, 13), s1 = r(4, 27);
  line(s0[0], s0[1], s1[0], s1[1], "#fffdf6");
  part(() => ell(hx, hy, 8, 8, ball(hx, hy, 9, 9, BONE)));
  rect(hx - 4, hy - 5, 2, 2, W);
  part(() => arc(hx, hy, 11, 11, 3.35, 6.1, ball(hx, hy - 8, 16, 10, BONE), 4));
  arc(hx, hy, 9, 9, 3.6, 5.8, "#8a7688");
  const g = (f % 24) - 4;
  if (g >= 0 && g < 8) spark(48, 16, [1, 2, 3, 4, 3, 2, 1, 0][g], "#8fd8ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return hip_ball_socket_joint_16bit;
},
function(){
const hospital_iv_warmer_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const WH = ["#8d8fb0", "#b9bfd6", "#dce3ee", "#f3f7fb", "#ffffff"];
  const pipe = [[44, 4], [44, 12], [38, 17], [38, 21], [52, 27], [52, 31], [38, 37], [38, 41], [50, 47], [50, 52], [44, 56], [44, 63]];
  part(() => { rect(5, 25, 6, 18, cyl(5, 11, ["#4b5070", "#7a82a6", "#aab4d0"])); });
  part(() => poly([[13, 10], [55, 10], [59, 14], [59, 53], [55, 57], [13, 57], [9, 53], [9, 14]], grad(8, 62, ["#ffffff", "#f3f7fb", "#dce3ee", "#b9bfd6"])));
  rect(11, 52, 47, 2, "#b9bfd6"); rect(12, 12, 44, 1, "#ffffff");
  part(() => rect(34, 13, 22, 42, "#5d78c9"), "#33407a");
  rect(35, 14, 20, 40, "#2e4a9a");
  path(pipe, "#132455", 5);
  part(() => rect(13, 15, 18, 15, grad(15, 29, ["#d8fbff", "#9be8f5", "#5cc8e6"])), "#24507a");
  const n = Math.floor(f / 6) % 8;
  for (let i = 0; i < 6; i++) rect(15 + i * 2.5, 27 - i, 2, i + 1, i <= Math.min(n, 7 - n) + 2 ? "#1c6e98" : "#86d4e8");
  ell(17, 19, 2, 2, "#ff8a4a"); rect(16, 16, 2, 3, "#ff8a4a"); px(16, 18, "#ffd2a0");
  rect(14, 16, 1, 6, W);
  const p = 0.5 - 0.5 * Math.cos(t * 3);
  const lamp = p > 0.66 ? "#ffcf4a" : p > 0.33 ? "#f79a2a" : "#b8561c";
  part(() => ell(17, 38, 3, 3, lamp));
  px(16, 37, p > 0.66 ? W : "#ffd27a");
  if (p > 0.66) fx(() => { for (const [x, y] of [[17, 32], [12, 38], [22, 38], [13, 34], [21, 34]]) px(x, y, "#ffb02e"); });
  part(() => ell(27, 38, 2, 2, "#6fd6a0"));
  part(() => rect(13, 44, 6, 5, "#7aa6ee")); rect(14, 45, 4, 1, "#cfe2ff");
  part(() => rect(23, 44, 7, 5, "#c3cbe0")); rect(24, 45, 5, 1, "#ffffff");
  const heat = ["#8fd3ff", "#a8e6ee", "#d8f0c8", "#ffe2a0", "#ffbe82", "#ff9c7a"];
  const dense = [];
  for (let i = 1; i < pipe.length; i++) {
    const [ax, ay] = pipe[i - 1], [bx, by] = pipe[i];
    const m = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let j = 0; j < m; j++) dense.push([ax + (bx - ax) * j / m, ay + (by - ay) * j / m]);
  }
  part(() => dense.forEach(([x, y], i) => {
    rect(x - 1, y - 1, 3, 3, heat[Math.min(5, Math.floor(i / dense.length * 6 + p * 0.9))]);
  }), "#27498a");
  dense.forEach(([x, y], i) => {
    const q = ((i - f) % 12 + 12) % 12;
    if (q < 2) px(x, y, W);
  });
  part(() => { rect(41, 4, 7, 3, "#5d9ae0"); });
  rect(42, 5, 5, 1, "#b8dcff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return hospital_iv_warmer_16bit;
},
function(){
const tosenkyo_fan_target_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const WOOD = ["#8a5a3c", "#b98256", "#d9a875", "#efcb99", "#fbe2b8"];
  part(() => poly([[36, 40], [42, 36], [62, 36], [56, 40]], grad(36, 40, ["#fdecc8", "#efcb99"])));
  part(() => poly([[36, 40], [56, 40], [56, 62], [36, 62]], cyl(32, 62, WOOD, 0.3)));
  part(() => poly([[56, 40], [62, 36], [62, 57], [56, 62]], "#9a6844"));
  for (const x of [39, 43, 50, 53]) path([[x, 42], [x + 1, 48], [x, 54], [x, 60]], "#b98256");
  rect(36, 49, 20, 4, "#7b3fa0"); rect(36, 49, 20, 1, "#a96cd0");
  line(56, 50, 62, 46, "#5a2878", 3);
  part(() => { ell(43, 51, 3, 2, "#a96cd0"); ell(49, 51, 3, 2, "#a96cd0"); ell(46, 51, 1.5, 1.5, "#e2b64a"); });
  path([[45, 53], [43, 58]], "#7b3fa0", 2); path([[47, 53], [49, 58]], "#7b3fa0", 2);
  const p = 0.5 - 0.5 * Math.cos(t);
  const jig = p > 0.8 ? (Math.floor(f / 2) % 2 ? 1 : -1) : 0;
  const bx = 48 + jig, by = 30;
  part(() => { rect(45, 35, 8, 3, "#c22f3a"); });
  rect(46, 35, 6, 1, "#ef6a5a");
  for (const s of [-1, 1]) {
    part(() => poly([[bx, by + 2], [bx + s * 4, by - 7 - jig * s], [bx + s * 11, by - 8 - jig * s], [bx + s * 12, by - 2], [bx + s * 8, by + 2], [bx + s * 10, by + 5], [bx + s * 4, by + 6]], grad(by - 8, by + 6, ["#fff4d0", "#ffd45a", "#f0a030"])));
    ell(bx + s * 8, by - 3, 2, 2, "#d93545"); px(bx + s * 8 - 1, by - 4, "#ff9a8a");
    ell(bx + s * 6, by + 3, 1, 1, "#3f9ad0");
    line(bx, by, bx + s * 9, by - 6 - jig * s, "#c98a20");
    path([[bx + s * 11, by - 1], [bx + s * 12 - jig, by + 3]], "#c22f3a");
    part(() => ell(bx + s * 12 - jig, by + 5, 1.5, 1.5, "#ffd45a"));
  }
  part(() => { ell(bx, by + 1, 2, 4, "#c22f3a"); ell(bx, by - 4, 2, 2, "#8a1f3a"); });
  px(bx - 1, by - 1, "#ff9a8a");
  path([[bx - 1, by - 6], [bx - 3, by - 10], [bx - 5, by - 11]], K);
  path([[bx + 1, by - 6], [bx + 3, by - 10], [bx + 5, by - 11]], K);
  const fx0 = 17 + 9 * p, fy0 = 35 - 10 * p - 5 * Math.sin(p * Math.PI), rot = -0.45 + 0.85 * p;
  const at = (a, r) => [fx0 + Math.sin(a + rot) * r, fy0 - Math.cos(a + rot) * r];
  const sector = (r0, r1, a0, a1) => {
    const q = [];
    for (let i = 0; i <= 6; i++) q.push(at(a0 + (a1 - a0) * i / 6, r1));
    for (let i = 6; i >= 0; i--) q.push(at(a0 + (a1 - a0) * i / 6, r0));
    return q;
  };
  part(() => poly(sector(1, 9, -1.15, 1.15), "#e8b478"), "#4a2418");
  for (let i = 1; i < 6; i++) { const a = -1.15 + i * 0.3833, q0 = at(a, 3), q1 = at(a, 9); line(q0[0], q0[1], q1[0], q1[1], "#8a4a28"); }
  part(() => poly(sector(9, 19, -1.15, 1.15), "#d42f3c"));
  for (let i = 0; i < 8; i += 2) poly(sector(10, 18, -1.15 + i * 0.2875, -1.15 + (i + 1) * 0.2875), "#a81e34");
  poly(sector(16, 19, -1.15, 1.15), "#f5b730");
  path(sector(18, 18, -1.0, 1.0).slice(0, 7), "#ffe878");
  const m = at(0, 13); ell(m[0], m[1], 2.5, 2.5, "#ffd45a"); px(m[0] - 1, m[1] - 1, "#fff6c0");
  part(() => ell(fx0, fy0, 2, 2, "#f5b730"));
  if (p > 0.15 && p < 0.9) fx(() => {
    for (let i = 0; i < 3; i++) rect(fx0 - 13 - i * 2 + (f % 3), fy0 + 2 + i * 4, 4 - i, 1, "#9fb0d8");
  });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return tosenkyo_fan_target_16bit;
},
function(){
const electric_empanada_press_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const CRM = ["#a9855f", "#d6b88a", "#efd9ac", "#fdeeca", "#fffbe8"];
  part(() => poly([[13, 9], [55, 9], [60, 30], [8, 30]], grad(7, 34, ["#fffbe8", "#fdeeca", "#efd9ac", "#d6b88a"])));
  part(() => poly([[16, 13], [52, 13], [55, 27], [13, 27]], grad(13, 27, ["#3a3346", "#51495e", "#6a627a"])));
  for (const x of [22, 34, 46]) { arc(x, 23, 5, 6, Math.PI, TAU, "#8d86a0"); rect(x - 5, 23, 11, 1, "#8d86a0"); }
  rect(20, 10, 28, 1, "#ffffff");
  part(() => rect(27, 4, 14, 4, cyl(27, 41, ["#4b3a48", "#6e596a", "#a58c9c"])));
  part(() => rect(14, 29, 40, 4, "#8a7a90"));
  part(() => poly([[9, 34], [59, 34], [64, 49], [4, 49]], grad(34, 49, ["#efd9ac", "#d6b88a"])));
  part(() => poly([[12, 36], [56, 36], [60, 47], [8, 47]], "#55495c"));
  [19, 34, 49].forEach((x, i) => {
    part(() => poly([[x - 7, 45], [x - 7, 42], [x - 5, 39], [x - 2, 37], [x + 2, 37], [x + 5, 39], [x + 7, 42], [x + 7, 45]], "#e8a038"), "#6a2e14");
    ell(x, 43, 4, 3, ball(x, 43, 6, 5, ["#d97f22", "#ee9f30", "#fbc24a", "#ffdf7a"]));
    rect(x - 7, 45, 15, 1, "#a5501a");
    for (let k = 0; k <= 12; k++) {
      const a = Math.PI + k * Math.PI / 12;
      px(x + Math.cos(a) * 6, 45 + Math.sin(a) * 7, k % 2 ? "#a5501a" : "#ffe890");
    }
    px(x - 2, 41, "#fff6c8"); px(x - 1, 41, "#fff6c8");
    for (let k = 0; k < 2; k++) {
      const q = ((f + k * 24 + i * 8) % 48) / 48;
      const h = 3 + Math.round(Math.sin(q * Math.PI) * 7);
      const sx = x + (i - 1) * q * 4, sy = 33 - q * (i === 1 ? 19 : 15), p = [];
      for (let j = 0; j <= h; j++) p.push([sx + Math.sin(j * 0.75 - q * TAU * 3 + i) * 1.8, sy - j]);
      part(() => path(p, "#f4f6ff", h > 6 ? 2 : 1), "#8e88b0");
    }
  });
  part(() => poly([[4, 49], [64, 49], [61, 58], [7, 58]], grad(48, 60, CRM.slice(0, 4).reverse())));
  rect(7, 50, 54, 1, "#fffbe8");
  const on = Math.floor(f / 8) % 2 === 0;
  part(() => ell(34, 54, 3, 2, on ? "#ff4438" : "#d0242c"));
  px(33, 53, on ? "#ffd0b0" : "#ff8a78");
  if (on) { rect(29, 54, 1, 1, "#ff6a50"); rect(39, 54, 1, 1, "#ff6a50"); }
  for (let x = 12; x <= 22; x += 3) rect(x, 53, 1, 3, "#a9855f");
  part(() => ell(51, 54, 2, 2, "#a9855f")); px(50, 53, "#fffbe8");
  part(() => { rect(10, 59, 7, 3, "#5a4650"); rect(51, 59, 7, 3, "#5a4650"); });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return electric_empanada_press_16bit;
},
function(){
const photo_corner_album_sheet_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const lift = Math.round(1.5 + 1.5 * Math.sin(t * 2));
  part(() => poly([[8, 7], [59, 7], [61, 52 - lift], [57 + lift, 60 - lift], [50, 61], [8, 61]], grad(2, 75, ["#fffaea", "#fbf0d4", "#eedcb6", "#d9c293"])));
  rect(11, 8, 1, 52, "#d9c293");
  for (const y of [13, 33, 54]) { ell(9, y, 1.5, 1.5, K); px(10, y + 1, "#b09870"); }
  part(() => poly([[61, 52 - lift], [57 + lift, 60 - lift], [50, 61], [52 - lift, 53 - lift]], grad(50, 62, ["#d9c293", "#fff6dc"])));
  part(() => rect(15, 14, 40, 34, W), "#8a7660");
  rect(17, 16, 36, 30, grad(16, 35, ["#3f86d8", "#5fa8ee", "#8ecbf8", "#c8ecff"]));
  ell(44, 22, 3, 3, "#ffe45c"); px(43, 21, W);
  const c = Math.round(2 * Math.sin(t));
  ell(24 + c, 21, 4, 1.5, W); ell(27 + c, 20, 2, 2, W);
  poly([[17, 37], [29, 23], [41, 37]], "#5a6aa8"); poly([[29, 23], [41, 37], [31, 37]], "#424c86");
  poly([[24, 29], [29, 23], [34, 29], [31, 28], [29, 31], [27, 28]], W);
  poly([[33, 37], [44, 27], [52, 36], [52, 37]], "#7888c4"); poly([[40, 31], [44, 27], [48, 31], [44, 30]], W);
  poly([[17, 35], [26, 33], [38, 37], [52, 35], [52, 38], [17, 38]], "#3f9a5a");
  rect(17, 38, 36, 8, grad(38, 45, ["#8fd8ee", "#4aa8d8", "#2e78b8"]));
  for (let i = 0; i < 5; i++) rect(20 + i * 7 + ((i + Math.floor(f / 8)) % 3), 39 + (i * 3) % 5, 3, 1, "#d8f8ff");
  poly([[17, 40], [23, 39], [30, 46], [17, 46]], "#2e7a44");
  for (const [x, y] of [[20, 33], [24, 36], [49, 34]]) {
    poly([[x, y], [x - 3, y + 7], [x + 3, y + 7]], "#1f5a3c"); line(x, y + 1, x - 1, y + 5, "#4aa860");
  }
  const cs = [[14, 13, 1, 1], [56, 13, -1, 1], [56, 49, -1, -1], [14, 49, 1, -1]];
  cs.forEach(([x, y, a, b]) => {
    part(() => poly([[x, y], [x + a * 11, y], [x, y + b * 11]], "#33283f"), "#120a18");
    line(x + a, y + b * 8, x + a * 8, y + b, "#6a5a80");
    px(x + a * 2, y + b * 2, "#9a8ab0");
  });
  const i = Math.floor(f / 12), q = f % 12;
  if (q < 9) spark(cs[i][0] + cs[i][2] * 3, cs[i][1] + cs[i][3] * 3, [1, 2, 3, 4, 5, 4, 3, 2, 1][q]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return photo_corner_album_sheet_16bit;
},
function(){
const butcher_block_island_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const LEG = ["#4a2418", "#6e381e", "#98552a", "#c07a3a", "#dea055"];
  part(() => { rect(17, 36, 5, 20, "#6e381e"); rect(47, 36, 5, 20, "#6e381e"); });
  part(() => rect(9, 35, 50, 5, grad(34, 40, ["#a8642e", "#7e441f"])));
  for (const x of [10, 53]) {
    part(() => rect(x, 37, 6, 24, cyl(x, x + 5, LEG)));
    rect(x + 1, 58, 4, 1, "#4a2418");
  }
  part(() => poly([[15, 45], [53, 45], [57, 53], [11, 53]], "#a8642e"));
  for (let y = 46; y <= 52; y++) for (let x = 13; x <= 55; x++) {
    if (seen(main, x, y) === col("#a8642e") && ((x + y) % 6 < 2 || (x - y + 60) % 6 < 2)) px(x, y, "#e0a458");
    else if (seen(main, x, y) === col("#a8642e")) px(x, y, "#3c1e1a");
  }
  part(() => rect(11, 53, 46, 3, grad(53, 55, ["#dea055", "#98552a"])));
  const sheen = (f % 48) * 2 - 20;
  const block = (u, v, x, y, front) => {
    const odd = (Math.floor(u) + Math.floor(v)) & 1;
    const du = u - Math.floor(u) - 0.5, dv = v - Math.floor(v) - 0.5;
    const ring = Math.floor(Math.hypot(du + 0.3, dv + 0.2) * 5) & 1;
    let ramp = odd ? ["#8a4a22", "#9e5a2a"] : ["#e2a65a", "#f0bc6c"];
    if (front) ramp = odd ? ["#6a3418", "#7c3f1c"] : ["#bc7c3a", "#cc8c46"];
    if (!front && Math.abs(x + y - sheen - 14) < 2) return odd ? "#c8843c" : "#ffe6a8";
    return ramp[ring];
  };
  part(() => poly([[12, 10], [56, 10], [63, 25], [5, 25]], (x, y) => {
    const k = (y - 10) / 15, l = 12 - 7 * k, w = 44 + 14 * k;
    return block(Math.min(7.99, Math.max(0, (x - l) / w * 8)), (y - 10) / 5.1, x, y, false);
  }));
  part(() => poly([[5, 26], [63, 26], [63, 34], [5, 34]], (x, y) => block(Math.min(7.99, (x - 5) / 7.3), (y - 26) / 4.6, x, y, true)));
  rect(5, 25, 59, 1, "#ffdc98"); rect(5, 34, 59, 1, "#4a2418");
  const sw = Math.round(2.4 * Math.sin(t * 2));
  for (const [x, k] of [[60, 1], [8, -1]]) {
    part(() => { rect(x - 1, 36, 3, 2, "#f0c04a"); });
    const e = x + sw * k;
    path([[x, 38], [e, 44], [e + 2, 45], [e + 2, 43]], "#f0c04a");
    px(x, 39, "#fff2a0");
    if (k > 0) {
      path([[e, 45], [e, 49]], "#c89030");
      part(() => ell(e, 52, 3, 3, ball(e, 52, 4, 4, ["#8a5a20", "#c89030", "#f0c04a", "#fff2a0"])));
    }
  }
  if (f % 24 < 7) spark(20 + (f >= 24 ? 27 : 0), 14, [1, 2, 3, 4, 3, 2, 1][f % 24]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return butcher_block_island_16bit;
},
function(){
const drum_machine_step_grid_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  part(() => poly([[10, 6], [58, 6], [61, 9], [61, 58], [7, 58], [7, 9]], grad(2, 62, ["#72718a", "#5c5b74", "#48465e", "#39374e"])));
  part(() => poly([[7, 58], [61, 58], [59, 62], [9, 62]], "#2a2740"));
  rect(9, 7, 50, 1, "#a4a3bc"); rect(8, 9, 1, 48, "#8a89a4");
  part(() => rect(11, 10, 22, 8, "#123a3c"), "#0e0a18");
  const step = Math.floor(f / 3);
  for (let i = 0; i < 10; i++) {
    const h = 1 + Math.floor(2.6 + 2.6 * Math.sin(i * 1.7 + step * Math.PI / 4));
    rect(12 + i * 2, 17 - Math.min(6, h), 1, Math.min(6, h), h > 4 ? "#d8ff8a" : "#4ae0a8");
  }
  for (const [x, c, a] of [[40, "#ff8a3a", Math.sin(t) * 1.6 - 1.57], [52, "#3ac8e8", -Math.sin(t) * 1.2 - 2.2]]) {
    part(() => ell(x, 14, 4, 4, ball(x, 14, 5, 5, ["#2a2740", "#5a5874", "#9a98b4", "#d8d6e8"])), "#0e0a18");
    line(x, 14, x + Math.cos(a) * 3, 14 + Math.sin(a) * 3, c, 2);
  }
  const hues = [["#6a2c44", "#a84060", "#ff5a7a", "#ffd0d8"], ["#6e4a22", "#a8702a", "#ffb02e", "#fff0b0"], ["#1f5a52", "#2e8a78", "#3ae8b8", "#d0fff0"], ["#2a3c74", "#3c5cb0", "#5a96ff", "#d8e8ff"]];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const i = r * 4 + c, x = 11 + c * 12, y = 21 + r * 9, h = hues[r];
    const on = i === step, tail = i === (step + 15) % 16;
    part(() => poly([[x + 1, y], [x + 9, y], [x + 10, y + 1], [x + 10, y + 6], [x + 9, y + 7], [x + 1, y + 7], [x, y + 6], [x, y + 1]], on ? h[2] : tail ? h[1] : h[0]), on ? "#fffefa" : "#141022");
    if (on) { rect(x + 2, y + 2, 7, 4, h[3]); rect(x + 3, y + 3, 4, 2, W); }
    else { rect(x + 1, y + 1, 9, 1, tail ? h[2] : h[1]); rect(x + 2, y + 2, 2, 1, tail ? h[3] : h[2]); rect(x + 2, y + 6, 8, 1, "#241c34"); }
  }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return drum_machine_step_grid_16bit;
},
function(){
const cast_iron_horse_hitch_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const FE = ["#1b1826", "#2e2c3e", "#474a5e", "#6c7288", "#aab4c8"];
  part(() => rect(27, 30, 8, 24, cyl(27, 34, FE)));
  for (const y of [33, 48]) part(() => rect(25, y, 12, 3, cyl(25, 36, FE)));
  rect(29, 37, 1, 10, "#8c94aa"); rect(32, 37, 1, 10, "#1b1826");
  part(() => poly([[25, 53], [37, 53], [40, 58], [22, 58]], cyl(22, 40, FE)));
  part(() => rect(19, 58, 25, 4, cyl(19, 43, FE)));
  rect(22, 59, 2, 1, "#aab4c8"); rect(39, 59, 2, 1, "#aab4c8");
  part(() => poly([[24, 31], [23, 24], [19, 20], [20, 13], [26, 9], [28, 4], [31, 9], [33, 4], [36, 10], [40, 14], [47, 20], [50, 24], [49, 28], [45, 29], [40, 25], [35, 24], [36, 28], [38, 31]], ball(31, 16, 22, 22, FE)));
  part(() => poly([[26, 9], [21, 9], [18, 13], [14, 14], [17, 17], [12, 21], [17, 22], [13, 27], [19, 27], [17, 32], [24, 31], [23, 24], [20, 19], [21, 13]], cyl(12, 26, FE)));
  path([[24, 11], [19, 15], [17, 16]], "#8c94aa"); path([[21, 19], [16, 21]], "#8c94aa"); path([[21, 24], [17, 26]], "#8c94aa");
  path([[29, 6], [29, 10]], "#aab4c8"); path([[34, 6], [34, 10]], "#8c94aa");
  rect(34, 14, 4, 3, "#0e0a18"); px(34, 14, "#e8f0ff"); path([[33, 13], [37, 12], [39, 15]], "#aab4c8");
  rect(46, 23, 2, 2, "#0e0a18"); px(45, 22, "#aab4c8");
  path([[37, 22], [41, 23], [45, 27], [48, 26]], "#0e0a18");
  path([[31, 27], [28, 20], [31, 13]], "#8c94aa"); path([[40, 16], [46, 21]], "#aab4c8");
  rect(24, 29, 14, 3, "#474a5e"); rect(24, 29, 14, 1, "#aab4c8");
  const s = Math.sin(t * 2), sx = Math.round(3 * s);
  part(() => {
    const cx = 46 + sx, cy = 36 - Math.abs(sx) * 0.3;
    for (let a = 0; a < 64; a++) {
      const q = a / 64 * TAU;
      rect(cx + Math.cos(q) * 7 - 1 + Math.sin(q) * sx * -0.3, cy + Math.sin(q) * 8 - 1, 3, 3, ball(cx, cy, 9, 10, ["#474a5e", "#6c7288", "#98a2ba", "#dce6f8"]));
    }
  });
  part(() => ell(46, 28, 2, 2, "#6c7288")); px(45, 27, "#e8f0ff");
  const g = f % 24;
  if (g < 9) spark([22, 29, 44, 29][0] + (f < 24 ? 8 : 0), f < 24 ? 39 : 13, [1, 2, 3, 3, 4, 3, 2, 1, 0][g], "#aad8ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return cast_iron_horse_hitch_16bit;
},
function(){
const calcite_double_refraction_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  part(() => poly([[8, 10], [63, 14], [59, 59], [4, 55]], grad(4, 70, ["#fffdf4", "#f6efdc", "#e6dbbf"])));
  path([[5, 56], [58, 60]], "#c4b595");
  const lineY = x => 32 + (x - 34) * 0.07;
  line(6, lineY(6), 61, lineY(61), "#181020", 2);
  const k = Math.round(1.6 * Math.sin(t));
  const A = [22 + k, 14], B = [54 + k, 18], C = [47, 39], D = [14, 35], Cb = [48 - k, 51], Bb = [55, 31], Db = [16 - k, 47];
  const gap = 6 + 3 * Math.sin(t);
  const lines = (dy) => {
    for (let x = 4; x < 64; x++) {
      const y = lineY(x) + dy;
      const a = Math.round(y - gap / 2), b = Math.round(y + gap / 2);
      for (const [yy, c] of [[a, "#2c3060"], [a + 1, "#4a5488"], [b, "#181838"], [b + 1, "#2c3060"]]) {
        if (seen(temp, x, yy)) px(x, yy, c);
      }
    }
  };
  part(() => {
    poly([A, B, C, D], grad(10, 46, ["#eafcff", "#d2f2fc", "#bce6f6", "#a8d8f0"]));
    lines(0);
  }, "#2a4a72");
  part(() => {
    poly([D, C, Cb, Db], grad(34, 52, ["#9ccce8", "#84b4da", "#6c98c6"]));
    lines(9);
  }, "#2a4a72");
  part(() => {
    poly([B, Bb, Cb, C], grad(18, 52, ["#c8ecf8", "#a4cce8", "#7ea6d0"]));
    lines(3);
  }, "#2a4a72");
  path([A, B], W); path([A, D], W); path([D, C], "#f0fcff"); path([C, Cb], "#e0f6ff"); path([C, B], "#f0fcff");
  path([[A[0] + 3, A[1] + 3], [A[0] + 11, A[1] + 4]], W);
  path([[A[0] + 2, A[1] + 5], [A[0] - 2, A[1] + 11]], W);
  path([[50, 34], [52, 28]], "#ffc8e8"); path([[51, 38], [53, 33]], "#c8ffd8");
  path([[20, 42], [28, 46]], "#d8c8ff");
  const g = (f + 4) % 24;
  if (g < 9) spark(f < 24 ? 48 : 20, f < 24 ? 18 : 37, [1, 2, 3, 4, 4, 3, 2, 1, 0][g], "#9adcff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return calcite_double_refraction_16bit;
},
function(){
const glacial_kettle_pond_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const cx = 34;
  part(() => { poly([[5, 30], [63, 30], [61, 45], [53, 55], [40, 60], [26, 59], [13, 52], [7, 43]], grad(30, 62, ["#a8744a", "#8a5a3a", "#6a402e", "#4c2c26"])); });
  for (const [x, y, rx] of [[12, 44, 3], [22, 52, 4], [36, 55, 3], [49, 50, 4], [57, 43, 2], [30, 49, 2], [43, 48, 2]]) {
    ell(x, y, rx, rx - 1, ball(x, y, rx + 1, rx, ["#55506a", "#7c7890", "#aaa6ba", "#d6d2e0"]));
  }
  part(() => ell(cx, 30, 29, 19, grad(11, 50, ["#a8e060", "#7cc44c", "#58a444", "#3f863e"])), "#1f3c28");
  for (let x = 7; x <= 61; x += 3) {
    const u = (x - cx) / 29.4, y = 30 + 19.4 * Math.sqrt(Math.max(0, 1 - u * u));
    rect(x, y - 1, 2, 2 + (x % 2) * 2, "#3f863e");
  }
  part(() => ell(cx, 31, 23, 14, grad(17, 45, ["#2e5a32", "#47742e", "#76a83e", "#a4d058"])), "#2c5030");
  part(() => ell(cx, 33, 18, 10, grad(23, 44, ["#146a86", "#1c8ca0", "#2eb4b8", "#64d8c8"])), "#0e4a5e");
  for (const p of [0, 16, 32]) {
    const r = ((f + p) % 48) / 48 * 17 + 1;
    const c = r < 9 ? "#d8fff4" : "#8ceadc";
    arc(cx - 1, 33, r, r * 0.52, 0, TAU, c);
  }
  path([[21, 30], [26, 27], [31, 26]], "#bff4ea");
  const stones = [[13, 29, 3], [17, 40, 4], [27, 45, 3], [45, 44, 4], [53, 36, 3], [52, 24, 3], [22, 20, 2], [37, 18, 3]];
  for (const [x, y, r] of stones) {
    part(() => ell(x, y, r, r * 0.75, ball(x, y, r + 1, r, ["#5c5870", "#8a86a0", "#bcb8cc", "#ece8f0"])), "#3a3448");
  }
  for (const [x, y, s] of [[14, 18, 1], [50, 15, 1], [43, 13, 0]]) {
    part(() => {
      poly([[x, y - 11 + s], [x - 4, y - 3], [x + 4, y - 3]], "#2e7a48");
      poly([[x, y - 7], [x - 5, y + 2], [x + 5, y + 2]], "#24663e");
    }, "#10301e");
    line(x - 1, y - 8, x - 3, y - 4, "#6cc070"); line(x - 1, y - 3, x - 4, y + 1, "#4ca05a");
    rect(x, y + 3, 2, 2, "#6a402e");
  }
  for (const [x, y] of [[10, 35], [33, 47], [57, 29], [31, 15], [40, 46]]) {
    path([[x, y], [x - 1, y - 3]], "#c8f07a"); path([[x + 1, y], [x + 2, y - 2]], "#a8e060");
  }
  px(10, 24, "#ffe45c"); px(58, 34, W); px(21, 45, "#ffb8d8");
  if (f % 24 < 7) spark(f < 24 ? 27 : 42, f < 24 ? 31 : 36, [1, 1, 2, 3, 2, 1, 0][f % 24], "#a0fff0");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return glacial_kettle_pond_16bit;
}
]);
