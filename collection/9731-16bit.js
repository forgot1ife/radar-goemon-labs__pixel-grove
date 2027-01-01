window.pixelBatch("9731-16bit",[
function(){
const ani_hedgehog_cute_16bit = (() => {
  const OX = 3, OY = 2;
  const N = 76, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function inE(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
    return u * u + v * v <= 1;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }
  function eye(x, y, w, h, shut, iris) {
    if (shut) {
      const m = y + Math.floor(h / 2);
      px(x, m, K); rect(x + 1, m + 1, w - 2, 1, K); px(x + w - 1, m, K);
      return;
    }
    rect(x + 1, y, w - 2, h, K);
    rect(x, y + 1, w, h - 2, K);
    if (iris) {
      rect(x + 1, y + 2, w - 2, h - 3, iris);
      rect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 3, K);
    }
    if (w > 4) {
      rect(x + 1, y + 1, 2, 2, "#ffffff");
      px(x + w - 2, y + h - 2, "#ffffff");
    } else {
      px(x + 1, y + 1, "#ffffff");
    }
  }

  // 丸いハリネズミ　12fps・48コマ
  const SPINE = ["#3a2018", "#5c3624", "#84552f", "#ae7a44", "#d8aa6c", "#fbe3b4"];
  const FACE = ["#cfa484", "#eac6a2", "#fbe0be", "#fff1da"];
  const PINK = ["#b85470", "#de7890", "#f7a0ae", "#ffc8cc"];

  function foot(x, y) {
    part(() => oval(x, y, 4, 3, ball(x, y - 1, 5, 4, PINK)));
    px(x - 3, y + 1, "#8c3a58"); px(x - 1, y + 2, "#8c3a58");
  }
  function art(t) {
    const q = t % 12;
    const bob = q < 3 || (q >= 6 && q < 9) ? 0 : -1;
    const a = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0][q];
    const b = [0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 1, 0][q];
    // 奥の足
    foot(29, 58 - b);
    foot(56, 58 - a);
    const cx = 40, cy = 38 + bob;
    // 外周の針(ギザギザの輪郭)
    part(() => {
      for (let i = 0; i < 23; i++) {
        const an = Math.PI * (0.93 + i * 0.058);
        const c = Math.cos(an), s = Math.sin(an);
        const bx = cx + c * 19, by = cy + 4 + s * 18;
        const tx = cx + c * 25 + 3, ty = cy + 4 + s * 24 + 2;
        poly([[bx - s * 4, by + c * 4], [tx, ty], [bx + s * 4, by - c * 4]], i % 2 ? "#84552f" : "#5c3624");
        line(bx + (tx - bx) * 0.55, by + (ty - by) * 0.55, tx, ty, s < -0.3 && c < 0.4 ? "#fbe3b4" : "#d8aa6c");
      }
      oval(cx, cy + 4, 21, 19, ball(cx - 2, cy, 26, 24, SPINE, 0.6));
      poly([[cx - 8, cy + 18], [cx + 22, cy + 10], [cx + 19, cy + 18], [cx + 10, cy + 20]], SPINE[1]);
    });
    // 背中の針の重なり
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 8; col++) {
        const x = cx - 17 + col * 5 + (row % 2) * 2 + ((col * 7 + row * 3) % 3 - 1);
        const y = cy - 11 + row * 5 + ((col * 5 + row) % 3 - 1);
        if (!inE(x + 3, y + 2, cx + 1, cy + 3, 19, 17)) continue;
        const light = x - cx + (y - cy) * 1.4 < -4;
        line(x, y, x + 3, y + 2, light ? "#d8aa6c" : "#5c3624");
        px(x + 4, y + 3, light ? "#fbe3b4" : "#ae7a44");
        px(x, y + 1, "#3a2018");
      }
    }
    // 顔(とがった鼻先)
    const sniff = [0, -1, 0, 1][Math.floor(t / 2) % 4] * (t % 24 < 16 ? 1 : 0);
    const hy = cy;
    const fc = ball(22, hy + 8, 20, 16, FACE, 0.3);
    part(() => {
      poly([[29, hy - 4], [20, hy], [13, hy + 7], [7, hy + 9 + sniff], [6, hy + 12 + sniff], [9, hy + 14], [17, hy + 19], [28, hy + 20], [34, hy + 14], [35, hy + 4]], fc);
      oval(25, hy + 10, 10, 10, fc);
    });
    // 耳
    part(() => oval(32, hy, 4, 5, ball(31, hy - 1, 6, 7, FACE)));
    oval(32, hy + 1, 2, 3, "#f08c98");
    // 鼻
    part(() => oval(7, hy + 10 + sniff, 2, 2, "#3a1c2c"));
    px(6, hy + 9 + sniff, "#b488a0");
    // 目と頬
    const blink = t >= 34 && t < 37;
    eye(19, hy + 4, 5, 6, blink);
    oval(27, hy + 13, 3, 2, "#ff9c9c");
    path([[10, hy + 14], [13, hy + 15], [16, hy + 14]], "#8c4a50");
    line(12, hy + 10 + sniff, 16, hy + 11, "#cfa484");
    // 手前の足
    foot(21, 61 - a);
    foot(48, 61 - b);
    rim();
    spark(10, 22, 3 * pulse(t, 8, 13, 16, 23));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_hedgehog_cute_16bit;
},
function(){
const ani_ferret_playful_16bit = (() => {
  const OX = 1, OY = 1;
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function bez(p0, p1, p2, p3, r0, r1, c) {
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = 1 - u, r = r0 + (r1 - r0) * u;
      const a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u;
      oval(a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1], r, r, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }
  function eye(x, y, w, h, shut, iris) {
    if (shut) {
      const m = y + Math.floor(h / 2);
      px(x, m, K); rect(x + 1, m + 1, w - 2, 1, K); px(x + w - 1, m, K);
      return;
    }
    rect(x + 1, y, w - 2, h, K);
    rect(x, y + 1, w, h - 2, K);
    if (iris) {
      rect(x + 1, y + 2, w - 2, h - 3, iris);
      rect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 3, K);
    }
    if (w > 4) {
      rect(x + 1, y + 1, 2, 2, "#ffffff");
      px(x + w - 2, y + h - 2, "#ffffff");
    } else {
      px(x + 1, y + 1, "#ffffff");
    }
  }

  // 白いフェレット　12fps・48コマ
  const PINK = ["#c45c7c", "#ea819a", "#ffa9b8"];
  const NEAR = ["#b3a2c6", "#d8cfe0", "#f4eff0", "#ffffff"];
  const FAR = ["#8c7aa8", "#a999be", "#c6bad2", "#d8cfe0"];

  // 丸い管状の陰影を持つしなやかな曲線
  function hose(p, r0, r1, ramp) {
    const move = d => p.map(([x, y]) => [x - d * 0.35, y - d]);
    bez(...p, r0, r1, ramp[0]);
    bez(...move(1.2), r0 - 1.1, r1 - 1.1, ramp[1]);
    bez(...move(2), r0 - 2.3, r1 - 2.3, ramp[2]);
    if (r0 > 4) bez(...move(3), r0 - 4.2, r1 - 4.2, ramp[3]);
  }
  function paw(x, y, ramp) {
    part(() => {
      oval(x, y, 4, 2, ramp[1]);
      oval(x - 1, y - 1, 2.5, 1, ramp[3]);
    });
    px(x - 3, y + 1, PINK[2]); px(x - 1, y + 2, PINK[2]); px(x + 1, y + 2, PINK[2]);
  }
  function art(t) {
    const p = (t % 24) / 24;
    // 前半で身を縮め、後半でぴょんと跳ねる
    const air = p < 0.3 ? 0 : Math.sin((p - 0.3) / 0.7 * Math.PI);
    const squat = p < 0.3 ? Math.sin(p / 0.3 * Math.PI) : 0;
    const lift = Math.round(air * 10 - squat * 1.5);
    const arch = 17 + squat * 8 - air * 9;
    const y = 49 - lift;
    const wig = wave(t, 12) * 3;
    const reach = Math.round(air * 6);
    // 太く長い尻尾
    const tip = [58 + wig * 0.4, y - 24 + Math.round(air * 4) + wig];
    part(() => hose([[50, y], [60, y + 3], [63, y - 10], tip], 4.5, 3.2, NEAR));
    // 奥の短い脚
    part(() => hose([[27, y], [27, y + 4], [27 - reach, y + 5], [26 - reach, y + 8 - reach / 2]], 3, 2.4, FAR));
    part(() => hose([[50, y], [53, y + 4], [52 + reach, y + 5], [53 + reach, y + 8 - reach / 2]], 3, 2.4, FAR));
    paw(25 - reach, y + 9 - Math.round(reach / 2), FAR);
    paw(54 + reach, y + 9 - Math.round(reach / 2), FAR);
    // 細長くしなる胴と首
    part(() => {
      hose([[22, y - 2], [29, y - arch - 2], [43, y - arch - 2], [50, y]], 6.5, 7.2, NEAR);
      hose([[24, y - 2], [18, y - 2], [17, y - 7], [19, y - 13]], 6.5, 5.5, NEAR);
    });
    // 手前の短い脚
    part(() => hose([[21, y - 1], [20, y + 4], [19 - reach, y + 6], [17 - reach, y + 9 - reach / 2]], 3.6, 2.6, NEAR));
    paw(16 - reach, y + 10 - Math.round(reach / 2), NEAR);
    part(() => hose([[46, y - 1], [42, y + 5], [46 + reach, y + 5], [45 + reach, y + 9 - reach / 2]], 5.2, 2.8, NEAR));
    paw(43 + reach, y + 10 - Math.round(reach / 2), NEAR);
    // 頭と丸い耳
    const hx = 19, hy = y - 16 - Math.round(air * 1.5) + Math.round(squat * 2);
    for (const [ex, ey] of [[-3, -8], [8, -6]]) {
      part(() => oval(hx + ex, hy + ey, 4, 4, ball(hx + ex - 1, hy + ey - 1, 6, 6, NEAR)));
      oval(hx + ex, hy + ey + 1, 2, 2, "#ff9fb0");
    }
    const skull = ball(hx - 3, hy - 1, 18, 16, NEAR, 0.3);
    part(() => {
      oval(hx + 1, hy, 9, 7.5, skull);
      poly([[hx - 2, hy - 6], [hx - 11, hy], [hx - 12, hy + 3], [hx - 8, hy + 6], [hx + 2, hy + 7]], skull);
    });
    // 顔
    const happy = p >= 0.45 && p < 0.8;
    eye(hx - 4, hy - 3, 4, 4, happy);
    eye(hx + 4, hy - 2, 4, 4, happy);
    oval(hx - 11, hy + 2, 1.6, 1.4, PINK[1]);
    px(hx - 12, hy + 1, PINK[2]);
    path([[hx - 10, hy + 4], [hx - 7, hy + 5], [hx - 4, hy + 4]], "#7c4460");
    if (air > 0.4) rect(hx - 8, hy + 6, 3, 1, PINK[0]);
    rect(hx + 1, hy + 3, 3, 2, "#ffbcc8");
    line(hx - 8, hy + 2, hx - 2, hy + 1, "#a996bc");
    line(hx - 8, hy + 3, hx - 3, hy + 6, "#a996bc");
    rim();
    spark(46, 12, 4 * pulse(t % 24, 10, 14, 17, 21));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_ferret_playful_16bit;
},
function(){
const ani_guinea_pig_tri_16bit = (() => {
  const OX = 2, OY = 2;
  const N = 74, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function inE(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
    return u * u + v * v <= 1;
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function eye(x, y, w, h, shut, iris) {
    if (shut) {
      const m = y + Math.floor(h / 2);
      px(x, m, K); rect(x + 1, m + 1, w - 2, 1, K); px(x + w - 1, m, K);
      return;
    }
    rect(x + 1, y, w - 2, h, K);
    rect(x, y + 1, w, h - 2, K);
    if (iris) {
      rect(x + 1, y + 2, w - 2, h - 3, iris);
      rect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 3, K);
    }
    if (w > 4) {
      rect(x + 1, y + 1, 2, 2, "#ffffff");
      px(x + w - 2, y + h - 2, "#ffffff");
    } else {
      px(x + 1, y + 1, "#ffffff");
    }
  }

  // 三色モルモット　12fps・48コマ
  const WHITE = ["#c3b3c4", "#e0d5da", "#f7f1ea", "#ffffff"];
  const BROWN = ["#7c3c18", "#a45622", "#cc7830", "#eea050", "#ffc478"];
  const BLACK = ["#1d1520", "#30262f", "#493a44", "#6c5864"];
  const LEAF = ["#1f6a34", "#2f9440", "#52c04c", "#98e468"];

  function art(t) {
    const chew = Math.floor(t / 3) % 2;
    const breath = t % 24 < 12 ? 0 : 1;
    const sniff = t % 8 < 2 ? -1 : 0;
    const wh = ball(36, 35, 30, 24, WHITE), br = ball(36, 35, 30, 24, BROWN, 0.4), bk = ball(36, 35, 30, 24, BLACK);
    // ころんとした体
    const coat = (x, y) => {
      const edge = Math.round(Math.sin(y * 0.55) * 1.6);
      if (x > 47 + edge) return br(x, y);
      if (x > 36 - edge + (y - 40) * 0.25 && y < 41 + edge) return bk(x, y);
      if (inE(x, y, 24, 27, 9, 10) || inE(x, y, 28, 31, 6, 6)) return br(x, y);
      if (inE(x, y, 12, 30, 9, 8)) return br(x, y);
      return wh(x, y);
    };
    part(() => {
      oval(42, 41 - breath, 22, 17 + breath, coat);
      oval(25, 39, 16, 16, coat);
      oval(16, 42, 9, 11, coat);
    });
    // お尻の毛並み
    for (const [x, y] of [[54, 33], [58, 41], [52, 47], [44, 29], [40, 35]]) {
      path([[x, y], [x + 2, y + 1], [x + 3, y + 3]], x > 47 ? "#ffc478" : "#6c5864");
    }
    arc(46, 46, 10, 10, 0.2, 1.3, "#7c3c18");
    // 垂れ耳
    const flick = t >= 38 && t < 42 ? 1 : 0;
    part(() => poly([[31, 26], [37, 25], [43, 29], [45, 36], [41, 38], [39, 32], [34, 30]], tube(30, 47, BROWN)));
    poly([[36, 28], [40, 29], [42, 33], [42, 36], [39, 31]], "#e8849a");
    part(() => poly([[18, 26], [12, 25], [6, 29 + flick], [4, 36 + flick], [8, 38 + flick], [10, 32], [15, 30]], tube(2, 19, BROWN)));
    poly([[12, 28], [8, 30 + flick], [6, 34 + flick], [7, 36 + flick], [10, 31]], "#e8849a");
    // 顔
    const blink = t >= 30 && t < 33;
    eye(14, 33, 5, 6, blink);
    eye(29, 34, 5, 6, blink);
    oval(19, 47, 8, 6, (x, y) => (y > 49 ? WHITE[2] : WHITE[3]));
    rect(17, 42 + sniff, 5, 2, "#f08098"); px(19, 44 + sniff, "#a84868"); px(17, 42 + sniff, "#ffc0c8");
    line(19, 45, 19, 46, "#8c5060");
    rect(12, 41, 3, 2, "#ffaaa8"); rect(31, 42, 4, 2, "#ffaaa8");
    if (chew) {
      oval(19, 49, 2, 1, "#8c2448");
    } else {
      path([[16, 48], [17, 49], [19, 47], [21, 49], [22, 48]], "#8c5060");
    }
    for (const s of [-1, 1]) {
      line(19 + s * 7, 45 + sniff, 19 + s * 14, 43 + sniff * 2, "#a890a8");
      line(19 + s * 7, 47, 19 + s * 14, 48 - sniff, "#a890a8");
    }
    // 足
    for (const [x, y] of [[16, 58], [33, 59], [52, 57]]) {
      part(() => oval(x, y, 5, 2, tube(x - 7, x + 5, ["#c45c74", "#e8849a", "#ffaab4", "#ffd0d0"])));
      px(x - 3, y + 2, "#8c3a58"); px(x - 1, y + 2, "#8c3a58");
    }
    // もぐもぐする葉っぱ
    const nib = chew ? 1 : 0, sw = Math.round(wave(t, 24) * 1.5);
    const lx = 20 + nib, ly = 51 - nib;
    part(() => {
      poly([[lx, ly], [lx + 8, ly - 3], [lx + 17, ly - 1 + sw], [lx + 23, ly + 5 + sw], [lx + 15, ly + 9 + sw], [lx + 6, ly + 8], [lx + 2, ly + 5]], (x, y) => pick(LEAF, 0.8 - (y - ly) / 12 + (x - lx) / 80, x, y, 0.5));
    }, "#123c24");
    path([[lx + 1, ly + 1], [lx + 9, ly + 3], [lx + 16, ly + 4 + sw], [lx + 22, ly + 5 + sw]], "#c8f48c");
    line(lx + 8, ly + 3, lx + 11, ly, "#98e468"); line(lx + 13, ly + 4, lx + 17, ly + 2 + sw, "#98e468");
    line(lx + 9, ly + 4, lx + 12, ly + 7, "#2f9440");
    // くわえる前足
    part(() => oval(23, 54 - nib, 3, 3, ball(23, 53 - nib, 5, 5, ["#e8849a", "#ffaab4", "#ffd0d0"])));
    rim();
    // 食べかす
    const c = t % 12;
    if (c < 7) {
      part(() => rect(11 - (c >> 1), 51 + c, 2, 2, "#52c04c"), "#123c24");
      part(() => px(13 + (c >> 1), 53 + (c >> 1), "#98e468"), "#123c24");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_guinea_pig_tri_16bit;
},
function(){
const ani_parakeet_yellow_16bit = (() => {
  const OX = 2, OY = 3;
  const N = 74, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function ell(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }
  function eye(x, y, w, h, shut, iris) {
    if (shut) {
      const m = y + Math.floor(h / 2);
      px(x, m, K); rect(x + 1, m + 1, w - 2, 1, K); px(x + w - 1, m, K);
      return;
    }
    rect(x + 1, y, w - 2, h, K);
    rect(x, y + 1, w, h - 2, K);
    if (iris) {
      rect(x + 1, y + 2, w - 2, h - 3, iris);
      rect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 3, K);
    }
    if (w > 4) {
      rect(x + 1, y + 1, 2, 2, "#ffffff");
      px(x + w - 2, y + h - 2, "#ffffff");
    } else {
      px(x + 1, y + 1, "#ffffff");
    }
  }

  // 黄色いインコ　12fps・48コマ
  const LEMON = ["#b87a08", "#e0a612", "#fbcb24", "#ffe748", "#fff6a0"];
  const WOOD = ["#4c2814", "#72401e", "#9c602e", "#c88a48"];

  function art(t) {
    // 首かしげ
    const tilt = 0.3 * pulse(t, 6, 10, 20, 24) - 0.26 * pulse(t, 28, 32, 40, 44);
    const flap = t % 24 >= 12 && t % 24 < 20 ? [0.35, 0.8, 0.45, 0.05][(t % 24 - 12) % 4] : 0;
    const bob = Math.round(0.6 * wave(t, 12));
    // 長い尾羽
    const sw = Math.round(wave(t, 48) * 2);
    part(() => poly([[38, 45], [46, 44], [55 + sw, 62], [51 + sw, 63]], tube(40, 58, ["#8a8a10", "#b8a818", "#e8cc22", "#fbe440"])));
    part(() => poly([[34, 47], [42, 47], [47 + sw, 63], [43 + sw, 64]], tube(34, 50, LEMON)));
    line(40, 49, 45 + sw, 61, "#b87a08");
    // 止まり木
    part(() => {
      line(7, 57, 61, 55, (x, y) => (y < 56 ? WOOD[3] : y < 58 ? WOOD[2] : WOOD[1]), 4);
      line(50, 56, 56, 50, WOOD[2], 3);
    });
    for (const x of [12, 19, 27, 52, 57]) line(x, 57, x + 3, 57, "#4c2814");
    part(() => ell(59, 48, 5, 3, -0.6, ball(58, 47, 7, 5, ["#2f7a30", "#4aa83c", "#8cd858"])), "#163c20");
    line(56, 50, 61, 46, "#c4f08c");
    // 翼(開くと外へ広がる)
    const wing = s => {
      const cx = 33 + s * (13 + flap * 4), cy = 39 + bob - flap * 6, a = -s * (0.25 + flap * 0.8);
      const c = ball(cx - 2, cy - 4, 12, 16, LEMON);
      part(() => {
        ell(cx, cy, 6.5, 12, a, c);
        const ex = cx - Math.sin(a) * 9, ey = cy + Math.cos(a) * 9;
        poly([[ex - 4, ey - 1], [ex + s * 1 - Math.sin(a) * 8, ey + 8], [ex + 4, ey - 1]], c);
      });
      for (let i = 0; i < 4; i++) {
        const oy = -5 + i * 4, ox = -Math.sin(a) * oy;
        arc(cx + ox, cy + oy, 4, 3, 0.3, 2.8, i < 2 ? "#a86808" : "#7a5008");
        px(cx + ox, cy + oy + 3, "#fff6a0");
      }
    };
    // 体
    const body = ball(31, 37 + bob, 17, 20, LEMON);
    part(() => {
      oval(33, 40 + bob, 13, 14, body);
      oval(33, 30 + bob, 12, 9, body);
    });
    for (const [x, y] of [[29, 41], [35, 44], [31, 47], [37, 39]]) arc(x, y + bob, 2, 2, 0.4, 2.7, "#e0a612");
    wing(-1);
    wing(1);
    // 足
    for (const x of [27, 39]) {
      part(() => {
        rect(x - 1, 51, 3, 4, "#e8948c");
        rect(x - 3, 54, 7, 2, "#f4aca0");
      });
      px(x - 3, 56, "#e8948c"); px(x - 1, 56, "#e8948c"); px(x + 2, 56, "#e8948c");
      px(x - 1, 54, "#ffd4c8");
    }
    // 頭(傾ける)
    const hx = 33 + Math.round(tilt * 8), hy = 22 + bob;
    const rot = (dx, dy) => [hx + dx * Math.cos(tilt) - dy * Math.sin(tilt), hy + dx * Math.sin(tilt) + dy * Math.cos(tilt)];
    part(() => oval(hx, hy, 15, 13.5, ball(hx - 2, hy - 2, 19, 17, LEMON, 0.2)));
    // 頭の冠毛
    const c0 = rot(-2, -12), c1 = rot(1, -17), c2 = rot(3, -12), c3 = rot(7, -16), c4 = rot(6, -11);
    part(() => poly([c0, c1, c2, c3, c4], "#ffe748"));
    for (const s of [-1, 1]) {
      const k = rot(s * 10, 4);
      oval(k[0], k[1], 4, 3, "#ffffff");
      const d = rot(s * 11, 7);
      oval(d[0], d[1], 1.4, 1, "#7a6ad8");
      const e = rot(s * 7.5, -2);
      const blink = t >= 45 || (t >= 24 && t < 26);
      eye(Math.round(e[0]) - 2, Math.round(e[1]) - 3, 5, 6, blink);
      const b = rot(s * 2.5, -8);
      line(b[0] - 1, b[1], b[0] + 1, b[1], "#e0a612");
    }
    // くちばしとろう膜
    const bk = [rot(-4, 1), rot(4, 1), rot(3, 5), rot(0, 10), rot(-3, 5)];
    part(() => poly(bk, (x, y) => (x + y * 0.3 < hx + hy * 0.3 ? "#ffb844" : "#e8821c")), "#7a3c08");
    const n0 = rot(0, 1);
    part(() => ell(n0[0], n0[1], 3, 1.6, tilt, "#6aa8f0"), "#28508c");
    const n1 = rot(-2, 1), n2 = rot(2, 1);
    px(n1[0], n1[1], "#24406c"); px(n2[0], n2[1], "#24406c");
    const m = rot(0, 6);
    line(m[0] - 1, m[1], m[0] + 1, m[1], "#a85010");
    rim();
    spark(10, 16, 4 * pulse(t, 8, 12, 16, 22));
    spark(57, 28, 3 * pulse(t, 30, 34, 38, 44));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_parakeet_yellow_16bit;
},
function(){
const ani_java_sparrow_white_16bit = (() => {
  const N = 70, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function ell(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }

  // 白文鳥　12fps・48コマ
  const SNOW = ["#aca0c4", "#cec5dc", "#e8e3ee", "#fbf7f5", "#ffffff"];
  const BEAK = ["#8c0c28", "#bc1832", "#e42c42", "#ff5a66", "#ff9c9a"];
  const FOOT = ["#c45470", "#ec7c90", "#ffa8b0"];

  function art(t) {
    // ぷくっと膨らんで小刻みに震える
    const swell = pulse(t, 4, 14, 30, 42);
    const jit = swell > 0.6 ? [1, 0, -1, 0][t % 4] : 0;
    const breath = t % 12 < 6 ? 0 : 1;
    const rx = 21 + swell * 3, ry = 17 + swell * 2.5 + breath * 0.5;
    const bx = 36 + jit, by = 56 - ry;
    // 尾羽
    part(() => poly([[bx + 14, by + 2], [bx + 29, by + 11], [bx + 26, by + 16], [bx + 11, by + 12]], tube(bx + 8, bx + 32, SNOW)));
    line(bx + 17, by + 7, bx + 26, by + 13, "#aca0c4");
    // 足
    for (const x of [29, 43]) {
      part(() => {
        rect(x - 1, 53, 3, 9, tube(x - 2, x + 3, FOOT));
        rect(x - 5, 61, 10, 2, "#ec7c90");
      });
      px(x - 1, 61, "#ffa8b0"); px(x - 4, 61, "#ffa8b0");
      px(x - 6, 63, "#8c3458"); px(x - 3, 63, "#8c3458"); px(x + 4, 63, "#8c3458");
    }
    // もちもちの体
    const body = ball(bx - 3, by - 3, rx + 7, ry + 8, SNOW, 0.4);
    const hx = bx - 7, hy = by - 9 - Math.round(swell);
    part(() => {
      oval(bx, by, rx, ry, body);
      oval(hx, hy, 15 + swell, 14, body);
    });
    // 頭の丸み
    arc(hx + 2, hy + 4, 12, 11, 0.5, 1.5, "#cec5dc");
    px(hx - 6, hy - 9, "#ffffff"); line(hx - 4, hy - 11, hx + 2, hy - 12, "#ffffff");
    // たたんだ翼
    const wx = bx + 7 + Math.round(swell), wy = by + 2;
    part(() => {
      ell(wx, wy, 13, 8, 0.38, ball(wx - 4, wy - 4, 18, 14, SNOW));
      poly([[wx + 6, wy + 1], [wx + 17, wy + 10], [wx + 6, wy + 8]], tube(wx, wx + 20, SNOW));
    }, "#8c7cac");
    for (let i = 0; i < 3; i++) path([[wx - 2 + i * 4, wy + 3 + i], [wx + 3 + i * 4, wy + 6 + i], [wx + 6 + i * 3, wy + 8 + i]], "#aca0c4");
    arc(wx - 2, wy, 7, 4, 0.5, 2.4, "#cec5dc");
    // 目(赤いアイリング)
    const blink = t >= 34 && t < 37;
    oval(hx + 1, hy - 2, 4, 4, "#ea3850");
    if (blink) {
      oval(hx + 1, hy - 2, 3, 3, "#fbf7f5");
      path([[hx - 1, hy - 2], [hx + 1, hy - 1], [hx + 3, hy - 2]], K);
    } else {
      oval(hx + 1, hy - 2, 2.4, 2.4, "#20101e");
      rect(hx, hy - 4, 2, 2, "#ffffff");
    }
    // 反対側の目
    oval(hx - 12, hy - 2, 1.4, 2.4, "#20101e");
    px(hx - 12, hy - 4, "#ea3850");
    // 大きな赤いくちばし
    const open = t >= 18 && t < 21 ? 1 : 0;
    const k = hx - 8, m = hy + 3;
    const beak = (x, y) => pick(BEAK, 0.92 - (y - m + 5) / 13 - Math.abs(x - k + 1) / 40, x, y, 0.4);
    part(() => poly([[k - 3, m - 5], [k + 3, m - 4], [k + 6, m], [k + 3, m + 2], [k - 5, m + 1], [k - 13, m + 1], [k - 8, m - 3]], beak), "#5c0820");
    part(() => poly([[k - 10, m + 2 + open], [k + 4, m + 3 + open], [k + 1, m + 6 + open], [k - 4, m + 6 + open]], "#bc1832"), "#5c0820");
    rect(k - 4, m - 4, 3, 1, "#ffd8d4");
    px(k - 2, m - 2, "#8c0c28");
    // ほっぺ
    oval(hx + 5, hy + 6, 3, 2, "#ffb4bc");
    rim();
    spark(58, 18, 4 * pulse(t, 12, 17, 21, 27), "#ff8fa8");
    spark(10, 50, 3 * pulse(t, 24, 29, 33, 39), "#ff8fa8");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_java_sparrow_white_16bit;
},
function(){
const ani_goldfish_ryukin_16bit = (() => {
  const OX = 4, OY = 3;
  const N = 74, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function inE(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
    return u * u + v * v <= 1;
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  // 赤い金魚(琉金)　12fps・48コマ
  const SCARLET = ["#74061a", "#a20a1c", "#c8101c", "#e62020", "#f84028", "#ff7450"];

  function art(t) {
    const bob = Math.round(1.6 * wave(t, 48));
    const y0 = bob;
    // 根元から先へ波打つヒレ
    const flow = (x, y, k = 1) => {
      const d = Math.max(0, x - 40);
      if (d) x = 40 + d * 0.86;
      return [x + Math.sin(t / 24 * Math.PI * 2 - d * 0.1 + 1.7) * d * 0.05 * k, y + y0 + Math.sin(t / 24 * Math.PI * 2 - d * 0.16) * d * 0.17 * k];
    };
    const veil = (x, y) => {
      const d = Math.hypot(x - 42, (y - y0 - 37) * 0.9);
      return pick(["#ff4a24", "#ff8a5c", "#ffc4b4", "#eee0ee", "#fbf5fa", "#ffffff"], (d - 3) / 17, x, y, 0.9);
    };
    const fin = pts => part(() => poly(pts.map(p => flow(p[0], p[1])), veil), "#8c1c34");
    // 奥の尾びれ
    fin([[42, 36], [46, 29], [52, 18], [58, 12], [60, 20], [57, 27], [50, 35]]);
    fin([[42, 40], [50, 43], [56, 52], [55, 61], [49, 60], [46, 52]]);
    // 手前の長い尾びれ
    fin([[42, 33], [49, 27], [55, 22], [64, 20], [62, 27], [66, 31], [59, 34], [52, 38], [43, 40]]);
    fin([[42, 38], [52, 37], [59, 40], [66, 46], [61, 49], [63, 58], [57, 56], [52, 60], [49, 49], [42, 44]]);
    for (const [tx, ty] of [[55, 16], [61, 23], [62, 30], [61, 45], [59, 54], [52, 56], [53, 50]]) {
      const a = flow(43, 38), m = flow((tx + 43) / 2, (ty + 38) / 2 - 1), b = flow(tx, ty);
      path([a, m, b], "#f2a0a8");
    }
    // 背びれ
    const dw = wave(t, 24, 1) * 2;
    part(() => poly([[20, 24 + y0], [27 + dw, 9 + y0], [32 + dw, 13 + y0], [37 + dw, 11 + y0], [44 + dw, 18 + y0], [43, 29 + y0], [30, 20 + y0]], (x, y) => pick(["#e42e1c", "#ff6a40", "#ffb4a0", "#fff0ee", "#ffffff"], (26 + y0 - y) / 16, x, y, 0.8)), "#8c1c34");
    for (const k of [0, 1, 2, 3]) line(25 + k * 5, 22 + y0 + k, 27 + k * 5 + dw, 13 + y0 + k * 1.5, "#ff8a6c");
    // ふっくらした体
    const shell = ball(27, 36 + y0, 23, 23, SCARLET, 0.35);
    const belly = ball(24, 38 + y0, 22, 18, ["#cc2c28", "#ec5038", "#ff8060", "#ffb498", "#ffe6da"]);
    const skin = (x, y) => (inE(x, y, 24, 50 + y0, 18, 9) ? belly(x, y) : shell(x, y));
    part(() => poly([[7, 37], [9, 33], [14, 30], [19, 23], [26, 19], [33, 19], [40, 24], [45, 32], [47, 38], [45, 42], [39, 49], [31, 53], [23, 53], [15, 49], [9, 43]].map(([x, y]) => [x, y + y0]), skin), "#5c0814");
    // うろこ
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 27 + c * 5 + (r % 2) * 2, y = 25 + r * 5 + y0;
        if (!inE(x, y, 31, 36 + y0, 12, 13)) continue;
        arc(x, y, 2.5, 2.5, -0.9, 1.4, r < 2 ? "#a80818" : "#c0141c");
        px(x + 1, y - 1, r < 3 ? "#ff6a48" : "#f84028");
      }
    }
    // えらと胸びれ
    arc(17, 37 + y0, 8, 11, -0.9, 1.1, "#a01018");
    arc(18, 37 + y0, 8, 11, -0.6, 0.7, "#ff5c38");
    const pw = wave(t, 12) * 2.5;
    part(() => poly([[24, 44 + y0], [33, 45 + y0 + pw / 2], [34, 51 + y0 + pw], [29, 52 + y0 + pw], [24, 49 + y0]], (x, y) => pick(["#ff6a40", "#ffb4a0", "#fff0ee", "#ffffff"], (x - 23) / 12, x, y, 0.8)), "#8c1c34");
    line(25, 46 + y0, 31, 50 + y0 + pw, "#ff8a6c");
    // 大きな目
    part(() => oval(16, 33 + y0, 4.5, 4.5, "#ffffff"), "#5c0814");
    oval(15, 33 + y0, 3, 3, "#1c0c1c");
    rect(13, 31 + y0, 2, 2, "#ffffff");
    px(16, 35 + y0, "#9ac8ff");
    // 口(ぱくぱく)
    const open = t % 16 < 5;
    if (open) {
      part(() => oval(8, 40 + y0, 2, 2, "#5c0814"), "#ff8a6c");
    } else {
      line(7, 40 + y0, 10, 40 + y0, "#5c0814");
    }
    rect(19, 41 + y0, 4, 2, "#ff9c84");
    path([[20, 25 + y0], [25, 22 + y0], [31, 22 + y0]], "#ff8c64");
    px(19, 27 + y0, "#ffe0d0");
    rim();
    // のぼる泡
    for (const [off, x, r] of [[0, 6, 2.4], [17, 8, 1.6], [33, 5, 1]]) {
      const p = (t + off) % 48;
      if (p > 34) continue;
      const y = 33 - p * 0.75, bx = x - p * 0.04 + Math.sin(p / 6) * 1.2;
      part(() => {
        oval(bx, y, r, r, "#c4eeff");
        px(bx - 1, y - 1, "#ffffff");
        if (r > 2) oval(bx + 0.5, y + 0.5, 1, 1, "#8accf4");
      }, "#2c64a8");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_goldfish_ryukin_16bit;
},
function(){
const ani_killer_whale_jump_16bit = (() => {
  const OX = 3, OY = 5;
  const N = 76, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function ell(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  // 跳ねるシャチ　12fps・48コマ
  const BACK = ["#0e0c1c", "#191a30", "#272c4a", "#3c4770", "#6478a8", "#a8c0e8"];
  const BELLY = ["#8ea4cc", "#bccce6", "#e6eef8", "#ffffff"];
  const SEA = ["#0c3478", "#1256a8", "#1a7ccc", "#30a4e4", "#70cef4"];

  const best = new Float32Array(80 * 80), near = new Uint8Array(80 * 80);

  // 太さの変わる背骨に沿ってシャチの体を描く
  function orcaBody(spine, radius) {
    const n = 64, pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      const [a, b, c, d] = spine;
      const x = v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0];
      const y = v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1];
      pts.push([x, y, radius(u), u]);
    }
    for (let i = 0; i <= n; i++) {
      const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n, i + 1)];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      pts[i].push((q[0] - p[0]) / len, (q[1] - p[1]) / len);
    }
    return pts;
  }
  function art(t) {
    const phase = t / 48 * Math.PI * 2;
    const rise = Math.round(Math.sin(phase) * 2.6);
    const lean = Math.sin(phase + 1.2) * 0.07;
    const turn = ([x, y]) => [35 + (x - 35) * Math.cos(lean) - (y - 34) * Math.sin(lean), 34 - rise + (x - 35) * Math.sin(lean) + (y - 34) * Math.cos(lean)];
    const spine = [[53, 52], [58, 25], [35, 17], [16, 35]].map(turn);
    const radius = u => (u < 0.55 ? 2.5 + 9.5 * Math.sin(u / 0.55 * Math.PI / 2) : 12 - 4.5 * ((u - 0.55) / 0.45) ** 2);
    const pts = orcaBody(spine, radius);
    const at = (u, side) => {
      const p = pts[Math.round(u * 64)];
      return [p[0] - p[5] * p[2] * side, p[1] + p[4] * p[2] * side];
    };
    const out = (u, k) => at(u, k);
    // side が正なら背側
    // 背びれ
    part(() => poly([at(0.64, 0.8), out(0.52, 1.95), out(0.45, 1.9), out(0.49, 1.45), at(0.44, 0.8)], (x, y) => pick(BACK, 0.34 - (x - at(0.55, 1)[0]) / 24, x, y, 0.3)));
    path([at(0.63, 0.95), out(0.53, 1.8)], BACK[4]);
    // 尾びれ
    const tail = pts[1];
    const flick = wave(t, 16) * 2;
    part(() => {
      const [x, y] = tail;
      const low = v => Math.min(57, v);
      poly([[x - 1, y - 3], [x + 7, low(y + 2)], [x + 9, low(y + 7 + flick)], [x + 3, low(y + 6)], [x, low(y + 4)], [x - 5, low(y + 7)], [x - 11, low(y + 6 - flick)], [x - 8, low(y + 1)], [x - 2, y - 2]], tube(x - 11, x + 10, BACK));
    });
    // 体(背骨の各点の周りだけを調べ、一番近い点を記録する)
    best.fill(99);
    pts.forEach((p, i) => {
      const reach = p[2] + 0.3;
      for (let y = Math.max(0, Math.ceil(p[1] - reach)); y <= Math.min(79, p[1] + reach); y++) {
        for (let x = Math.max(0, Math.ceil(p[0] - reach)); x <= Math.min(79, p[0] + reach); x++) {
          const d = Math.sqrt((x - p[0]) * (x - p[0]) + (y - p[1]) * (y - p[1])) - p[2];
          if (d < best[y * 80 + x]) { best[y * 80 + x] = d; near[y * 80 + x] = i; }
        }
      }
    });
    part(() => {
      for (let y = 0; y < 80; y++) {
        for (let x = 0; x < 80; x++) {
          if (best[y * 80 + x] > 0.3) continue;
          const hit = pts[near[y * 80 + x]];
          const [cx, cy, r, u, tx, ty] = hit;
          const s = ((y - cy) * tx - (x - cx) * ty) / r;
          const lx = (x - cx) / r, ly = (y - cy) / r;
          const light = Math.max(0, -0.45 * lx - 0.55 * ly + 0.7 * Math.sqrt(Math.max(0, 1 - lx * lx - ly * ly)));
          const white = u > 0.3 && s < -0.16 - 0.55 * Math.max(0, 0.62 - u) * 3 + (u > 0.88 ? 0.16 : 0);
          if (white) px(x, y, pick(BELLY, 0.45 + light * 0.75, x, y, 0.4));
          else if (s > 0.74 && s < 0.9 && u > 0.6 && u < 0.93) px(x, y, BACK[5]);
          else px(x, y, pick(BACK, 0.1 + light * 0.72, x, y, 0.45));
        }
      }
    });
    // 灰色の鞍型模様
    const saddle = [at(0.44, 0.62), at(0.38, 0.5), at(0.32, 0.6), at(0.36, 0.3), at(0.44, 0.3)];
    poly(saddle, "#7c8cb4");
    path([saddle[0], saddle[1], saddle[2]], "#a8b8d8");
    // 目の後ろの白斑
    const patch = at(0.81, 0.25), a = pts[52];
    ell(patch[0], patch[1], 5.5, 3, Math.atan2(a[5], a[4]), "#ffffff");
    // 目と口
    const e = at(0.9, 0.02);
    const blink = t >= 30 && t < 33;
    if (blink) {
      rect(e[0] - 1, e[1] + 1, 4, 1, "#a8c0e8");
    } else {
      oval(e[0], e[1] + 1, 2, 2, "#08060e");
      px(e[0] - 1, e[1], "#ffffff");
      px(e[0] + 1, e[1] + 2, "#6478a8");
    }
    path([at(0.995, -0.35), at(0.93, -0.3), at(0.86, -0.34), at(0.83, -0.22)], "#3c2850");
    const cheek = at(0.88, -0.56);
    rect(cheek[0] - 1, cheek[1], 3, 2, "#ffa8b8");
    // 手前の胸びれ(後ろへ流れるヘラ形)
    const paddle = Math.round(Math.sin(phase * 2) * 1.6);
    const [fx, fy] = at(0.68, -0.82);
    part(() => poly([[fx - 3, fy - 2], [fx + 4, fy - 2], [fx + 8, fy + 3 + paddle / 2], [fx + 9, fy + 9 + paddle], [fx + 7, fy + 12 + paddle], [fx + 2, fy + 11 + paddle], [fx - 2, fy + 5 + paddle / 2]], (x, y) => pick(BACK, 0.72 - (y - fy) / 24 - (x - fx) / 60, x, y, 0.35)));
    path([[fx - 1, fy], [fx + 4, fy + 4 + paddle / 2], [fx + 8, fy + 9 + paddle]], BACK[4]);
    rim();
    // 水面
    const crest = x => 55 + Math.sin(x * 0.34 + phase * 2) * 2 + Math.sin(x * 0.17 - phase) * 1;
    part(() => {
      for (let x = 5; x <= 64; x++) {
        const top = Math.round(crest(x));
        const edge = Math.abs(x - 34.5) / 30;
        const bottom = Math.round(64 - edge * edge * edge * 6);
        for (let y = top; y <= bottom; y++) px(x, y, pick(SEA, 1 - (y - top) / 10, x, y, 0.6));
      }
    });
    for (let x = 6; x <= 63; x++) {
      const top = Math.round(crest(x));
      px(x, top, "#ffffff");
      if ((x + Math.floor(t / 3)) % 7 < 3) px(x, top + 1, "#c4f0ff");
      if ((x * 3 + 60 - Math.floor(t / 4)) % 19 < 4) px(x, top + 5, "#70cef4");
    }
    // 白い泡としぶき
    for (const [x, r] of [[47, 2.5], [52, 3.5], [58, 3], [62, 1.5]]) {
      const rr = r + Math.sin(phase * 4 + x) * 0.8;
      oval(x, crest(x) - 1, rr, rr * 0.8, ball(x - 1, crest(x) - 3, rr + 2, rr + 2, ["#a8e0f8", "#e0f6ff", "#ffffff"]));
    }
    for (const [vx, vy, off, sx] of [[-1.1, 2.0, 0, 46], [0.7, 2.4, 5, 56], [0.4, 1.6, 11, 60], [-0.6, 2.7, 17, 50], [-0.9, 1.5, 9, 18], [0.3, 1.8, 2, 14]]) {
      const p = (t + off) % 24;
      if (p > 17) continue;
      const x = sx + vx * p * 0.7, y = crest(sx) - 2 - vy * p + p * p * 0.11;
      part(() => {
        oval(x, y, p < 10 ? 1.3 : 0.6, p < 10 ? 1.3 : 0.6, "#a8e4ff");
        px(x, y - 1, "#ffffff");
      }, "#14448c");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_killer_whale_jump_16bit;
},
function(){
const ani_emperor_penguin_16bit = (() => {
  const OX = 2, OY = 2;
  const N = 74, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }

  // 皇帝ペンギン　12fps・48コマ
  const INK = ["#0c0a18", "#16162a", "#232640", "#333a5c", "#4c5a84"];
  const FIN = ["#232a46", "#384468", "#53648e", "#7488b4", "#98acd0"];
  const DOWN = ["#aab6d4", "#d0d9ea", "#eef1f7", "#fffdf8", "#ffffff"];
  const GOLD = ["#d86410", "#f48a14", "#ffac1c", "#ffd03c", "#ffe87c", "#fff6bc"];
  const ICE = ["#5c9cd4", "#90c8ec", "#c4e8fa", "#ffffff"];

  function art(t) {
    const rock = wave(t, 24);
    const flap = Math.max(0, wave(t, 12, -0.5));
    // 体を左右に揺らす(足元は固定)
    const sh = y => Math.round(rock * 2.6 * (62 - y) / 50);
    const bob = Math.abs(rock) > 0.7 ? -1 : 0;
    // 氷の足場
    part(() => {
      poly([[10, 61], [15, 59], [30, 58], [50, 59], [60, 61], [57, 64], [46, 65], [22, 65], [13, 63]], (x, y) => pick(ICE, y < 61 ? 0.9 - (x - 10) / 200 : y < 63 ? 0.55 : 0.2, x, y, 0.5));
    }, "#2c5488");
    path([[15, 61], [24, 62], [30, 61]], "#ffffff");
    path([[45, 63], [50, 61], [55, 61]], "#e8f8ff");
    // 翼
    const wing = s => {
      const top = [35 + s * 13 + sh(31), 31 + bob];
      const a = 0.36 + flap * 0.5;
      const end = [top[0] + s * Math.sin(a) * 20, top[1] + Math.cos(a) * 20];
      const mid = [(top[0] + end[0]) / 2 + s * 4, (top[1] + end[1]) / 2 - 1];
      part(() => {
        poly([[top[0] - s * 2, top[1] - 1], [top[0] + s * 3, top[1]], [mid[0] + s * 1, mid[1]], [end[0] + s * 1, end[1]], [end[0] - s * 2, end[1] + 1], [mid[0] - s * 5, mid[1] + 3], [top[0] - s * 4, top[1] + 7]], (x, y) => pick(FIN, (s < 0 ? 0.8 : 0.45) - (y - top[1]) / 60, x, y, 0.4));
      });
      path([[top[0] + s * 2, top[1] + 2], [mid[0], mid[1]], [end[0], end[1] - 2]], s < 0 ? FIN[4] : FIN[3]);
    };
    // 尾
    part(() => poly([[44, 52], [55, 59], [46, 59]], INK[2]));
    // 胴体と頭(黒い背中)
    const coat = ball(30, 36, 26, 38, INK, 0.3);
    const slide = (x, y) => [x + sh(y), y + bob];
    part(() => {
      poly([[35, 7], [42, 9], [45, 14], [46, 21], [46, 27], [50, 33], [52, 43], [51, 51], [46, 57], [35, 59], [24, 57], [19, 51], [18, 43], [20, 33], [24, 27], [24, 21], [25, 14], [28, 9]].map(([x, y]) => slide(x, y)), coat);
    });
    // 白いお腹(首元は黄色のグラデーション)
    const chest = (x, y) => {
      const u = x - 35 - sh(y - bob), v = y - bob;
      const shade = Math.max(0, u) / 34;
      if (v < 39) return pick(["#f48a14", "#ffac1c", "#ffd03c", "#ffe87c", "#fff6bc", "#fffdf8"], (v - 26) / 13 + Math.abs(u) / 90, x, y, 0.9);
      return pick(DOWN, 0.95 - shade - Math.max(0, v - 49) / 20, x, y, 0.6);
    };
    poly([[30, 25], [35, 27], [40, 25], [44, 31], [48, 39], [48, 49], [44, 55], [35, 57], [26, 55], [22, 49], [22, 39], [26, 31]].map(([x, y]) => slide(x, y)), chest);
    // 首の横の黄色い模様
    for (const s of [-1, 1]) {
      const q = [[s * 11, 14], [s * 8, 18], [s * 8, 24], [s * 4, 28], [s * 7, 30], [s * 11, 25], [s * 12, 19]].map(([x, y]) => slide(35 + x, y));
      poly(q, (x, y) => pick(GOLD, (y - bob - 14) / 20, x, y, 0.8));
      px(...slide(35 + s * 11, 15), "#d86410");
    }
    // 頭のつや
    path([slide(29, 12), slide(31, 9), slide(35, 8)], "#4c5a84");
    px(...slide(30, 10), "#7488b4");
    // 目
    const blink = t >= 37 && t < 40;
    for (const [x, w] of [[29, 0], [40, 1]]) {
      const [ex, ey] = slide(x, 15);
      if (blink) {
        rect(ex - 2, ey + 1, 4, 1, "#aab6d4");
      } else {
        oval(ex, ey, 2, 2, "#e4e8f6");
        rect(ex - 2 + w, ey - 1, 3, 3, "#0c0a18");
        px(ex - 2 + w, ey - 1, "#ffffff");
      }
    }
    oval(...slide(43, 20), 2, 1, "#ff8c9c");
    // 細長いくちばし(左ななめ向き)
    part(() => poly([slide(32, 17), slide(37, 17), slide(38, 21), slide(31, 23), slide(21, 27), slide(20, 26), slide(27, 20)], (x, y) => (y - x * -0.45 - bob < 35.5 ? "#3c4468" : "#1c1c32")), "#05040c");
    path([slide(36, 20), slide(31, 22), slide(26, 24), slide(22, 26)], "#ff7a3c");
    path([slide(35, 21), slide(30, 23), slide(26, 25)], "#ffa860");
    line(...slide(27, 20), ...slide(32, 18), "#66769e");
    wing(-1);
    wing(1);
    // 足(交互に持ち上げる)
    const lf = rock > 0.35 ? Math.round(rock * 3) : 0, rf = rock < -0.35 ? Math.round(-rock * 3) : 0;
    for (const [x, lift, s] of [[28, lf, -1], [42, rf, 1]]) {
      const y = 59 - lift;
      part(() => {
        oval(x, y, 4, 2, "#4a4660");
        oval(x + s * 2, y + 1, 4, 2, "#4a4660");
      });
      line(x - 2, y - 1, x + 2, y - 1, "#7c7894");
      px(x + s * 6, y + 2, "#e8e4f0"); px(x + s * 3, y + 3, "#e8e4f0"); px(x, y + 2, "#e8e4f0");
    }
    rim();
    spark(11, 16, 4 * pulse(t, 6, 11, 15, 21), "#8ae6ff");
    spark(59, 24, 3 * pulse(t, 28, 33, 37, 43), "#8ae6ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_emperor_penguin_16bit;
},
function(){
const ani_stag_beetle_mini_16bit = (() => {
  const OX = 2, OY = 2;
  const N = 74, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function bez(p0, p1, p2, p3, r0, r1, c) {
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = 1 - u, r = r0 + (r1 - r0) * u;
      const a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u;
      oval(a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1], r, r, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }

  // コクワガタ　12fps・48コマ
  const HUSK = ["#160b12", "#291519", "#42221e", "#633627", "#8c5435", "#c48a58"];
  const JAW = ["#1c0e14", "#361c1c", "#5a3224", "#8c5838"];

  // 関節のある脚(ふともも・すね・つま先)
  function limb(a, b, c, d) {
    part(() => {
      line(a[0], a[1], b[0], b[1], HUSK[2], 3);
      line(b[0], b[1], c[0], c[1], HUSK[1], 2);
      path([c, d], HUSK[2]);
    });
    line(a[0], a[1] - 1, b[0], b[1] - 1, HUSK[4]);
    px(b[0], b[1], HUSK[5]);
    part(() => {
      const s = d[0] < c[0] ? -1 : 1;
      px(d[0] + s, d[1] - 1, HUSK[2]);
      px(d[0] + s, d[1] + 1, HUSK[2]);
    }, null);
  }
  function art(t) {
    // 三点歩行
    const gait = wave(t, 16);
    const clack = pulse(t % 24, 6, 11, 13, 17);
    const sway = Math.round(wave(t, 16, 1.2) * 0.9);
    const cx = 35 + sway;
    for (const s of [-1, 1]) {
      const g = s * gait;
      // 前脚・中脚・後脚
      limb([cx + s * 8, 30], [cx + s * 18, 28 + g * 2], [cx + s * 22, 23 + g * 3], [cx + s * 27, 20 + g * 3]);
      limb([cx + s * 9, 39], [cx + s * 20, 39 - g * 2], [cx + s * 24, 46 - g * 3], [cx + s * 28, 48 - g * 3]);
      limb([cx + s * 9, 47], [cx + s * 18, 52 + g * 2], [cx + s * 19, 60 + g * 2], [cx + s * 23, 63 + g * 2]);
    }
    // 触角
    const tw = wave(t, 12) * 1.5;
    for (const s of [-1, 1]) {
      part(() => path([[cx + s * 8, 21], [cx + s * 17, 17 + s * tw * 0.5], [cx + s * 19 + tw, 11]], HUSK[3]), "#0c060a");
      part(() => oval(cx + s * 19 + tw, 10, 1.6, 1.6, HUSK[4]));
      px(cx + s * 19 + tw - 1, 9, HUSK[5]);
    }
    // 大アゴ(カチカチ)
    for (const s of [-1, 1]) {
      const open = 1 - clack;
      const tip = [cx + s * (3 + open * 4), 7 + clack * 2];
      part(() => {
        bez([cx + s * 5, 21], [cx + s * (12 + open * 3), 15], [cx + s * (11 + open * 3), 5], tip, 1.8, 0.5, JAW[2]);
        poly([[cx + s * (9 + open * 2), 11], [cx + s * (4 + open * 3), 13], [cx + s * (9 + open * 2), 14]], JAW[2]);
      });
      bez([cx + s * 6, 19], [cx + s * (11 + open * 3), 14], [cx + s * (10 + open * 3), 7], [tip[0] + s, tip[1]], 0, 0, "#b47a4c");
    }
    // 頭
    part(() => poly([[cx - 8, 17], [cx - 3, 19], [cx + 3, 19], [cx + 8, 17], [cx + 10, 21], [cx + 8, 27], [cx - 8, 27], [cx - 10, 21]], ball(cx - 3, 20, 14, 10, HUSK)));
    for (const s of [-1, 1]) {
      part(() => oval(cx + s * 9, 22, 2, 2, "#120810"));
      px(cx + s * 9 - 1, 21, "#ffffff");
      px(cx + s * 9, 21, "#d8c4e8");
    }
    // 胸(前胸背板)
    part(() => poly([[cx - 9, 27], [cx + 9, 27], [cx + 12, 31], [cx + 11, 36], [cx + 6, 37], [cx - 6, 37], [cx - 11, 36], [cx - 12, 31]], ball(cx - 4, 29, 18, 12, HUSK)));
    line(cx - 7, 29, cx - 2, 29, HUSK[5]);
    px(cx - 8, 30, HUSK[5]);
    line(cx, 29, cx, 35, HUSK[1]);
    // 上ばね
    const shell = ball(cx - 4, 45, 17, 22, HUSK, 0.35);
    part(() => poly([[cx - 10, 38], [cx + 10, 38], [cx + 12, 43], [cx + 11, 52], [cx + 7, 59], [cx + 2, 62], [cx - 2, 62], [cx - 7, 59], [cx - 11, 52], [cx - 12, 43]], shell));
    line(cx, 39, cx, 61, "#0c060a");
    line(cx + 1, 40, cx + 1, 59, HUSK[3]);
    poly([[cx - 2, 38], [cx + 3, 38], [cx, 42]], "#160b12");
    // つやの反射(動く)
    const gl = Math.round(wave(t, 48) * 3);
    line(cx - 8, 42 + gl, cx - 8, 49 + gl, "#f8e0c8");
    line(cx - 7, 43 + gl, cx - 7, 46 + gl, "#c48a58");
    px(cx - 8, 52 + gl, "#f8e0c8");
    line(cx - 4, 41, cx - 3, 41, "#ffffff");
    line(cx + 7, 44, cx + 8, 50, HUSK[4]);
    path([[cx - 5, 44], [cx - 5, 53], [cx - 3, 58]], HUSK[1]);
    path([[cx + 5, 44], [cx + 5, 53], [cx + 3, 58]], HUSK[1]);
    rim();
    spark(14, 37, 3 * pulse(t, 2, 6, 10, 15));
    if (clack > 0.8) spark(cx, 6, 2);
    spark(58, 29, 3 * pulse(t, 28, 33, 37, 43));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_stag_beetle_mini_16bit;
},
function(){
const ani_seven_spot_ladybug_16bit = (() => {
  const OX = 3, OY = 3;
  const N = 76, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function ell(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }

  // ナナホシテントウ　12fps・48コマ
  const RUBY = ["#660418", "#940a1c", "#bc101e", "#e01c1c", "#f83422", "#ff6a44"];
  const COAL = ["#120c18", "#221a2c", "#3a3048", "#5a4e6c"];
  // 7つの星: 中央の1つと左右3つずつ(左側の座標)
  const SPOTS = [[0, -10, 4.2], [-12, -4, 3.7], [-13, 8, 4], [-6, 14, 3.5]];

  function art(t) {
    const gait = wave(t, 12);
    const open = 0.15 * pulse(t, 16, 22, 30, 38) * (1 + 0.25 * wave(t, 4));
    const cx = 35 + Math.round(wave(t, 12, 1) * 1.1);
    const cy = 39 + (t % 12 < 6 ? 0 : -1);
    // 脚
    for (const s of [-1, 1]) {
      const g = s * gait * 2.4;
      for (const [bx, by, kx, ky, fx, fy] of [[15, -10, 24, -15, 26, -21], [19, 2, 27, 1, 29, 7], [16, 13, 23, 17, 24, 24]]) {
        const k = by === 2 ? -g : g;
        part(() => {
          line(cx + s * (bx - 4), cy + by, cx + s * kx, cy + ky + k * 0.6, COAL[2], 3);
          line(cx + s * kx, cy + ky + k * 0.6, cx + s * fx, cy + fy + k, COAL[1], 2);
        });
        px(cx + s * kx, cy + ky + k * 0.6 - 1, COAL[3]);
      }
    }
    // 腹と後ろばね(羽が開くと見える)
    part(() => oval(cx, cy + 3, 14, 17, ball(cx - 4, cy - 2, 20, 24, COAL)));
    for (const s of open > 0.02 ? [-1, 1] : []) {
      part(() => ell(cx + s * (3 + open * 22), cy + 8 + open * 10, 4, 15, -s * (0.1 + open * 1.4), (x, y) => ((x + y * 2) % 7 === 0 ? "#8a7484" : pick(["#a8929c", "#c4b0b4", "#e2d4d0"], 0.9 - (y - cy) / 40, x, y, 0.6))), "#4a3448");
    }
    // 赤い上ばね(左右が付け根を軸にわずかに開く)
    const hy = cy - 17;
    for (const s of [-1, 1]) {
      const a = s * open, c = Math.cos(a), n = Math.sin(a);
      part(() => {
        for (let y = 8; y < 68; y++) {
          for (let x = 4; x < 66; x++) {
            const dx = x - cx, dy = y - hy;
            // 閉じた状態の座標へ戻す
            const u = dx * c + dy * n, v = -dx * n + dy * c + hy - cy;
            if (s * u < 0.2 || (u / 20.4) ** 2 + ((v - 1) / 20.4) ** 2 > 1 || v < -16 - Math.abs(u) * 0.05 + (Math.abs(u) / 14) ** 2 * 2) continue;
            const nx = (dx + 0) / 22, ny = (y - cy - 1) / 22;
            const light = Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
            let color = pick(RUBY, 0.1 + light * 0.85, x, y, 0.35);
            if (s * u < 1.2) color = "#440212";
            const au = -Math.abs(u);
            for (const [sx, sv, r] of SPOTS) {
              if (Math.hypot(au - sx, v - sv) <= r) color = pick(COAL, light * 0.75 - 0.05, x, y, 0.4);
            }
            px(x, y, color);
          }
        }
      }, "#2c0410");
      // 光沢
      const g = (u, v) => [cx + u * c - (v + cy - hy) * n, hy + u * n + (v + cy - hy) * c];
      if (s < 0) {
        path([g(-16, -4), g(-13, -10), g(-9, -13)], "#ffd8c8");
        px(...g(-17, -1), "#ffd8c8");
        rect(...g(-10, -11), 2, 2, "#ffffff");
      } else {
        path([g(8, -13), g(11, -11)], "#ff9466");
      }
      path([g(s * 17, 7), g(s * 13, 13), g(s * 7, 18)], "#ff5a30");
    }
    // 胸と頭
    part(() => poly([[cx - 12, cy - 15], [cx - 10, cy - 21], [cx - 5, cy - 24], [cx + 5, cy - 24], [cx + 10, cy - 21], [cx + 12, cy - 15], [cx + 6, cy - 17], [cx, cy - 16], [cx - 6, cy - 17]], ball(cx - 4, cy - 23, 17, 12, COAL)));
    for (const s of [-1, 1]) {
      oval(cx + s * 8, cy - 19, 2.6, 2.2, "#fffaf0");
      px(cx + s * 9, cy - 18, "#c8bcd8");
    }
    part(() => oval(cx, cy - 26, 7, 4, ball(cx - 2, cy - 28, 10, 7, COAL)));
    const blink = t >= 42 && t < 45;
    for (const s of [-1, 1]) {
      if (blink) rect(cx + s * 4 - 1, cy - 26, 3, 1, "#fffaf0");
      else {
        oval(cx + s * 4, cy - 26, 2, 2, "#fffaf0");
        rect(cx + s * 4 - (s < 0 ? 0 : 1), cy - 26, 2, 2, "#120c18");
      }
    }
    // 触角
    const tw = wave(t, 8);
    for (const s of [-1, 1]) {
      part(() => path([[cx + s * 4, cy - 30], [cx + s * 7, cy - 33], [cx + s * 10 + tw, cy - 34]], COAL[2]), "#0a0610");
      part(() => oval(cx + s * 11 + tw, cy - 33, 1.4, 1.4, COAL[2]));
    }
    rim();
    spark(10, 18, 3 * pulse(t, 3, 8, 12, 18));
    spark(60, 56, 3 * pulse(t, 30, 35, 39, 45));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_seven_spot_ladybug_16bit;
}
]);
