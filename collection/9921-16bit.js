window.pixelBatch("9921-16bit",[
function(){
const dev_ultrawide_monitor_16bit = (() => {
  // ワイド液晶モニター　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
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
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const bend = x => 1 - ((x - 35.5) / 31) ** 2;
    const top = x => 14 + Math.round(3.4 * bend(x));
    const bot = x => 48 - Math.round(3 * bend(x));
    part(() => ell(35.5, 61, 18, 3.4, grad(22, 58, 48, 65, ["#eef2fc", "#c3cae2", "#8f96b6", "#666b90"])));
    part(() => poly([[31, 42], [40, 42], [42, 60], [29, 60]], cyl(29, 42, ["#4f5275", "#7c82a2", "#aab1cc", "#e4e9f6"])));
    rect(30, 59, 12, 1, "#5d6288");
    part(() => {
      for (let x = 5; x <= 66; x++) {
        const y0 = top(x), y1 = bot(x);
        for (let y = y0; y <= y1; y++) {
          px(x, y, y === y0 ? "#8a88ae" : y === y0 + 1 || x <= 6 ? "#57547a" : y >= y1 - 1 ? "#1b1828" : "#302c46");
        }
      }
    });
    for (let x = 8; x <= 63; x++) {
      const y0 = top(x) + 3, y1 = bot(x) - 4;
      for (let y = y0; y <= y1; y++) {
        const v = y - y0;
        const glow = Math.sin(x * 0.11 + v * 0.17 - a) + Math.sin(x * 0.06 - v * 0.2 + a);
        px(x, y, pick(["#16245a", "#1d3678", "#264e98", "#3270b4", "#48a4cc"], 0.4 + glow * 0.2 + v * 0.006, x, y, 0.9));
      }
    }
    const S = (x, v, c) => px(x, top(x) + 3 + v, c);
    const box = (x0, v0, w, h, c) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) S(x0 + i, v0 + j, c); };
    // 棒グラフの窓
    box(9, 1, 17, 18, "#0d1030");
    box(10, 2, 15, 16, "#eef3ff");
    box(10, 2, 15, 3, "#3f7df0");
    S(11, 3, "#ff6b6b"); S(13, 3, "#ffd24a"); S(15, 3, "#6be58a");
    ["#ff5d7c", "#ffa51f", "#2fbf6c", "#4a7cf5"].forEach((c, k) => {
      const h = Math.round(5.5 + k * 0.6 + 3 * Math.sin(a + k * 1.7));
      box(11 + [0, 3, 7, 10][k], 16 - h, 3, h, c);
      box(11 + [0, 3, 7, 10][k], 16 - h, 3, 1, "#c9d6ff");
    });
    box(10, 16, 15, 1, "#8b98c0");
    // 折れ線グラフの窓
    box(27, 0, 19, 20, "#0d1030");
    box(28, 1, 17, 18, "#201c40");
    box(28, 1, 17, 3, "#8e5cf0");
    S(29, 2, "#ffffff"); S(31, 2, "#e0d0ff"); S(33, 2, "#e0d0ff");
    for (let v = 7; v <= 15; v += 4) for (let x = 29; x < 45; x += 2) S(x, v, "#3d3872");
    let prev = null;
    for (let x = 29; x <= 43; x++) {
      const v = Math.round(11 - 3.4 * Math.sin(x * 0.5 - a * 2) - 1.6 * Math.sin(x * 0.27 + a));
      for (let j = v + 1; j <= 17; j++) S(x, j, j < v + 3 ? "#23909a" : "#1d5570");
      const p = prev === null ? v : prev;
      for (let j = Math.min(p, v); j <= Math.max(p, v); j++) S(x, j, "#6bffd8");
      prev = v;
    }
    box(43, prev - 1, 2, 2, "#ffffff");
    // 円グラフの窓
    box(47, 2, 16, 17, "#0d1030");
    box(48, 3, 14, 15, "#fff7ec");
    box(48, 3, 14, 3, "#ff8a3d");
    S(49, 4, "#ffffff"); S(51, 4, "#ffe0c0");
    for (let x = 49; x <= 60; x++) {
      for (let v = 7; v <= 16; v++) {
        const dx = x - 54.5, dy = v - 11.5, d = Math.hypot(dx, dy);
        if (d > 5 || d < 1.6) continue;
        const q = (Math.atan2(dy, dx) - a + Math.PI * 4) % (Math.PI * 2);
        S(x, v, q < 2.3 ? "#ff4f87" : q < 4.2 ? "#3d9dff" : "#ffc12e");
      }
    }
    for (let x = 8; x <= 63; x++) { px(x, bot(x) - 5, "#101838"); px(x, bot(x) - 4, "#101838"); }
    ["#ff6b81", "#ffd24a", "#6be58a", "#5ac8ff", "#c08bff", "#ffffff"].forEach((c, k) => {
      const x = 25 + k * 4;
      for (let i = 0; i < 2; i++) { px(x + i, bot(x) - 5, c); px(x + i, bot(x) - 4, c); }
    });
    const pos = t / 48 * 100 - 12;
    for (let x = 8; x <= 63; x++) {
      for (let y = top(x) + 3; y <= bot(x) - 4; y++) {
        const d = x + (y - 30) * 0.7 - pos;
        if (d >= 0 && d < 6) main[y * N + x] = light(main[y * N + x], d < 3 ? 0.34 : 0.17);
      }
    }
    const lv = (1 - Math.cos(a * 2)) / 2, ly = bot(35) - 2;
    rect(34, ly, 4, 2, lv > 0.66 ? "#d4ffe8" : lv > 0.33 ? "#4dffa0" : "#1fbf72");
    if (lv > 0.66) { rect(32, ly, 2, 2, "#2f8a66"); rect(38, ly, 2, 2, "#2f8a66"); }
    outline();
    twinkle(t, 20, 60, 16, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_ultrawide_monitor_16bit;
},
function(){
const dev_mouse_pad_set_16bit = (() => {
  // マウスとマウスパッド　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const top = 18, bot = 58;
    const L = y => 13 - (y - top) * 8 / (bot - top);
    const R = y => 58 + (y - top) * 8 / (bot - top);
    const inset = y => {
      const d = Math.max(0, top + 6 - y, y - (bot - 6));
      return d ? Math.round(6 - Math.sqrt(Math.max(0, 36 - d * d))) : 0;
    };
    const row = (y, dy, c) => { for (let x = Math.round(L(y)) + inset(y); x <= Math.round(R(y)) - inset(y); x++) px(x, y + dy, c); };
    part(() => { for (let y = bot - 10; y <= bot; y++) row(y, 5, y > bot - 2 ? "#172a6c" : "#223f94"); });
    part(() => { for (let y = top; y <= bot; y++) row(y, 0, grad(8, 18, 60, 62, ["#72baff", "#559ef6", "#3f83e6", "#336cd0", "#2a58b6"])); }, C("#1a2f72"));
    for (let x = L(top) + 7; x < R(top) - 6; x++) { px(x, top + 1, "#a8d8ff"); if (Math.round(x) % 4 < 2) px(x, top + 4, "#b4ddff"); }
    for (let x = 11; x <= 60; x++) if (x % 4 < 2) px(x, bot - 3, "#b4ddff");
    for (let y = top + 7; y < bot - 5; y++) {
      if (y % 4 < 2) { px(L(y) + 4, y, "#b4ddff"); px(R(y) - 4, y, "#b4ddff"); }
    }
    const mx = 39 + Math.round(6 * Math.sin(a)), my = 35 + Math.round(2 * Math.sin(a * 2));
    const ox = v => mx + v * 0.22;
    const width = v => 10.8 * Math.pow(Math.max(0, 1 - (v / 16.4) ** 2), 0.4) * (v < 0 ? 0.92 : 1);
    const body = (dx, dy, c) => {
      for (let v = -16; v <= 16; v++) {
        for (let x = Math.round(ox(v) - width(v)); x <= Math.round(ox(v) + width(v)); x++) px(x + dx, my + v + dy, c);
      }
    };
    body(4, 5, "#1f4298");
    part(() => body(0, 3, cyl(mx - 12, mx + 12, ["#7b83aa", "#969ec2", "#b8bfdc", "#d3d8ee"])));
    part(() => body(0, 0, ball(mx - 1, my - 1, 15, 20, ["#a7aed2", "#bfc5e2", "#d5daf0", "#e7eaf8", "#f6f7fd"], 0.8)), C("#6e749c"));
    for (let v = -15; v <= -3; v++) { px(ox(v), my + v, "#737aa6"); px(ox(v) + 1, my + v, "#fbfcff"); }
    for (let i = -9; i <= 9; i++) px(mx - 0.5 + i, my - 1 - Math.round(3.4 * (i / 10) ** 2), "#939ac2");
    part(() => rrect(Math.round(ox(-9)) - 1, my - 12, 4, 7, 2, "#46456a"), C("#6e749c"));
    for (let j = 0; j < 5; j++) if ((j + Math.floor(t / 2)) % 3 === 0) rect(Math.round(ox(-9)), my - 11 + j, 2, 1, "#b7bbdc");
    ell(mx + 2, my + 8, 2, 2, "#3f86ee");
    px(mx + 1, my + 7, "#bfe2ff");
    const pos = (t % 24) * 2.8 - 30;
    for (let v = -14; v <= 14; v++) {
      for (let x = Math.round(ox(v) - width(v)) + 1; x < Math.round(ox(v) + width(v)); x++) {
        const d = (x - mx) + v * 0.8 - pos;
        if (d >= 0 && d < 4) px(x, my + v, d < 2 ? "#ffffff" : "#eaf8ff");
      }
    }
    const speed = Math.cos(a);
    if (Math.abs(speed) > 0.6) {
      const s = speed > 0 ? -1 : 1, len = Math.abs(speed) > 0.9 ? 6 : 3;
      for (let i = 0; i < len; i++) { px(mx + s * (14 + i), my - 4, "#ffffff"); px(mx + s * (15 + i), my + 5, "#dff0ff"); }
    }
    outline();
    twinkle(t, 6, 58, 16, "#8fdcff");
    twinkle(t, 30, 11, 24, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_mouse_pad_set_16bit;
},
function(){
const dev_usb_hub_silver_16bit = (() => {
  // 銀のUSBハブ　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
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
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  function cubic(a, b, c, d, u) {
    const v = 1 - u, p = v * v * v, q = 3 * v * v * u, r = 3 * v * u * u, s = u * u * u;
    return [p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]];
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const S = ["#5d6488", "#858daf", "#aab2ce", "#ced5ea", "#f0f3fd"];
    const cab = u => cubic([16, 40], [2, 40], [1, 62], [24, 57], u);
    part(() => { for (let i = 0; i <= 70; i++) { const p = cab(i / 70); ell(p[0], p[1], 1.7, 1.7, "#55527a"); } });
    for (let i = 0; i <= 70; i++) { const p = cab(i / 70); px(p[0], p[1] - 1, i % 4 < 3 ? "#a19ec4" : "#77739c"); }
    part(() => rrect(22, 51, 16, 12, 4, grad(22, 51, 30, 63, S.slice().reverse())));
    rect(25, 53, 2, 8, "#767da2"); rect(29, 53, 2, 8, "#767da2");
    part(() => rect(38, 53, 11, 8, grad(38, 53, 38, 61, ["#ffffff", "#d8ddf0", "#b2b9d6", "#8b92b4"])));
    rect(41, 55, 2, 2, "#35304e"); rect(45, 55, 2, 2, "#35304e");
    part(() => poly([[13, 34], [55, 34], [65, 21], [23, 21]], grad(24, 21, 52, 36, ["#ffffff", "#f2f5fd", "#dde2f3", "#c7ceE6", "#b6bddb"])));
    for (let i = 0; i < 26; i++) {
      const y = 23 + (i * 5) % 10, x = 24 - (y - 23) * 0.7 + (i * 13) % 32;
      rect(Math.round(x), y, 3 + i % 3, 1, i % 2 ? "#ffffff" : "#bac1de");
    }
    part(() => poly([[55, 34], [65, 21], [65, 35], [55, 48]], grad(55, 34, 65, 40, ["#858cb0", "#6d7398", "#565b82"])));
    part(() => rect(13, 34, 43, 15, grad(0, 34, 0, 49, ["#d6dcef", "#b6bdda", "#9aa2c4", "#838baf", "#666c92"], 0.5)));
    rect(14, 34, 41, 1, "#f6f8ff");
    for (let k = 0; k < 4; k++) {
      const x = 15 + k * 10;
      rect(x, 37, 9, 9, "#555b82");
      rect(x + 1, 38, 7, 7, "#1b1732");
      rect(x + 1, 41, 7, 3, "#2e78e8");
      rect(x + 1, 41, 7, 1, "#8fd4ff");
      px(x + 2, 43, "#ffd76a"); px(x + 4, 43, "#ffd76a"); px(x + 6, 43, "#ffd76a");
      rect(x, 46, 9, 1, "#dfe4f6");
    }
    // USB マーク
    line(27, 29, 40, 27, "#6f76a0");
    poly([[40, 25], [44, 27], [40, 29]], "#6f76a0");
    line(30, 29, 33, 25, "#6f76a0"); rect(33, 24, 3, 2, "#6f76a0");
    line(33, 28, 35, 31, "#6f76a0"); ell(36.5, 31, 1, 1, "#6f76a0");
    ell(26, 29, 1.4, 1.4, "#6f76a0");
    const v = (1 - Math.cos(a * 2)) / 2;
    const glow = v > 0.7 ? "#dcf6ff" : v > 0.35 ? "#4fc3ff" : "#1f6ed6";
    rrect(51, 24, 8, 5, 2, "#4d5278");
    rect(53, 25, 4, 3, glow);
    px(53, 25, "#ffffff");
    if (v > 0.35) {
      for (const q of [[50, 26], [60, 26], [54, 22], [55, 22], [53, 30], [54, 30]]) px(q[0], q[1], v > 0.7 ? "#46bdff" : "#a8ddff");
      if (v > 0.7) for (const q of [[49, 26], [61, 26], [50, 23], [59, 30]]) px(q[0], q[1], "#8fd6ff");
    }
    sheen(13, 21, 65, 48, t / 48 * 120 - 4, 8, 0.5);
    const p = cab(1 - (t % 24) / 24);
    ell(p[0], p[1], 1.4, 1.4, "#46d8ff");
    px(p[0], p[1], "#ffffff");
    outline();
    twinkle(t, 10, 60, 16, "#8fdcff");
    twinkle(t, 34, 14, 28, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_usb_hub_silver_16bit;
},
function(){
const dev_wifi_extender_16bit = (() => {
  // コンセントWi-Fi中継機　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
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
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  // 空いている画素だけに描く（背後の光や波紋）
  function under(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 5 && y >= 5 && x <= N - 6 && y <= N - 6 && !main[y * N + x]) main[y * N + x] = C(c);
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }

  function scene(t, a) {
    const W = ["#aab1d0", "#c8cde6", "#e1e5f4", "#f4f6fd", "#ffffff"];
    const prong = y => {
      part(() => rect(52, y, 12, 5, grad(52, y, 52, y + 5, ["#ffffff", "#dfe3f2", "#a7aecb", "#757ca0"])));
      rect(59, y + 2, 2, 1, "#4b4f72");
    };
    prong(39); prong(51);
    part(() => poly([[44, 31], [52, 28], [55, 31], [55, 59], [52, 62], [44, 66]], grad(46, 30, 55, 60, ["#c3c9e3", "#a9b0d0", "#8d94b8"])));
    const ant = (bx, by, tx, ty) => {
      part(() => line(bx, by, tx, ty, "#eef0fb", 3));
      line(bx + 1, by, tx + 1, ty + 1, "#a3aacb");
      part(() => ell(tx, ty, 2.6, 2.6, ball(tx, ty, 2.6, 2.6, ["#9aa2c6", "#d6dbef", "#ffffff"])));
      part(() => ell(bx, by, 3.2, 3.2, ball(bx, by, 3.2, 3.2, ["#6e759c", "#9ea5c6", "#d6dbef"])));
    };
    ant(24, 32, 18, 18);
    ant(47, 30, 53, 17);
    part(() => rrect(19, 30, 29, 36, 7, grad(21, 30, 44, 66, W.slice().reverse())));
    rect(24, 31, 19, 1, "#ffffff");
    // 電波インジケーター
    rrect(22, 35, 23, 19, 4, "#d4d9ee");
    rrect(23, 36, 21, 17, 3, "#2d3256");
    const level = Math.floor(t / 12);
    const on = "#3ef07e", off = "#5a628c";
    rect(32, 49, 3, 3, on);
    px(32, 49, "#c6ffda");
    [4.5, 8, 11.5].forEach((r, k) => {
      for (let d = -0.82; d <= 0.82; d += 0.05) {
        const x = 33 + Math.sin(d) * r, y = 50 - Math.cos(d) * r;
        px(x, y, k < level ? on : off);
        px(x, y + 1, k < level ? "#1fae58" : "#434a74");
      }
    });
    for (let k = 0; k < 3; k++) {
      const lit = (Math.floor(t / 4) + 3 - k) % 3 === 0;
      rect(25 + k * 5, 56, 3, 2, lit ? "#52f08c" : "#5f9a7c");
    }
    ell(41, 57, 2, 2, "#9aa1c4"); px(40, 56, "#ffffff");
    for (let x = 25; x <= 38; x += 3) rect(x, 60, 2, 3, "#aab1d0");
    sheen(19, 30, 47, 65, t / 48 * 130 - 8, 7, 0.55);
    outline();
    const wave = (ox, oy, dir) => {
      for (let k = 0; k < 2; k++) {
        const p = (t + k * 12) % 24, r = 4.5 + p * 0.34;
        for (let d = -0.85; d <= 0.85; d += 0.04) {
          const x = ox + Math.cos(dir + d) * r, y = oy + Math.sin(dir + d) * r;
          under(x, y, p < 15 ? "#2fc4ff" : "#90e0ff");
          if (p < 19) under(x, y + 1, p < 15 ? "#157cc4" : "#3faee6");
        }
      }
    };
    wave(18, 18, -2.3);
    wave(53, 17, -0.84);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_wifi_extender_16bit;
},
function(){
const dev_printer_home_16bit = (() => {
  // 家庭用プリンター　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    part(() => poly([[22, 9], [50, 9], [52, 27], [20, 27]], grad(24, 9, 48, 27, ["#ffffff", "#f3f5fc", "#dfe4f3"])));
    for (let y = 13; y < 21; y += 3) for (let x = 26; x < 46 - (y > 16 ? 6 : 0); x++) px(x, y, "#c3cbe4");
    part(() => poly([[17, 16], [21, 16], [22, 27], [17, 27]], cyl(17, 22, ["#656b90", "#8c93b4", "#b8bed9"])));
    part(() => poly([[51, 16], [55, 16], [55, 27], [50, 27]], cyl(50, 55, ["#656b90", "#8c93b4", "#b8bed9"])));
    part(() => poly([[12, 22], [60, 22], [66, 31], [6, 31]], grad(22, 21, 46, 34, ["#ffffff", "#f0f2fb", "#d9dff0", "#c3cae2"])));
    line(13, 25, 59, 25, "#b9c1dc"); line(13, 26, 59, 26, "#ffffff");
    part(() => rrect(7, 31, 59, 22, 4, grad(0, 31, 0, 53, ["#ffffff", "#f3f5fc", "#e4e8f5", "#c9cfe5", "#a6adca"], 0.6)));
    rect(8, 34, 57, 1, "#b3bad6");
    const v = (1 - Math.cos(a * 3)) / 2;
    rect(10, 37, 5, 4, "#59607f");
    rect(11, 38, 3, 2, v > 0.5 ? "#8dffb0" : "#22b35c");
    if (v > 0.75) { px(11, 36, "#8dffb0"); px(13, 36, "#8dffb0"); px(16, 38, "#8dffb0"); px(16, 39, "#8dffb0"); }
    ["#22c8f0", "#ff3f9a", "#ffd21f", "#33304a"].forEach((c, k) => rect(9 + k * 2, 45, 2, 4, c));
    const H = 19, Y = 45;
    const s = (t + 26) % 48;
    const ease = q => q * q * (3 - 2 * q);
    const len = s < 24 ? Math.round(H * ease(s / 24)) : H;
    const drop = s < 38 ? 0 : Math.round(H * ease((s - 38) / 10));
    rrect(49, 36, 14, 8, 1, "#555c80");
    rect(50, 37, 12, 6, "#17234a");
    rect(51, 40, 10, 2, "#31406e");
    rect(51, 40, s < 24 ? Math.max(1, Math.round(10 * s / 24)) : 10, 2, s < 24 ? "#48e0ff" : "#6dff9c");
    rect(51, 38, 2, 1, "#ffffff"); rect(54, 38, 4, 1, "#7a8ac0");
    rect(52, 47, 2, 2, "#8e95b8"); rect(56, 47, 2, 2, "#3f86ee"); rect(60, 47, 2, 2, "#ff8a3d");
    part(() => poly([[17, 51], [49, 51], [55, 65], [11, 65]], grad(0, 51, 0, 66, ["#c0c6df", "#a2a9c8", "#868dae", "#666c90"])));
    rrect(17, 42, 33, 5, 2, "#2a2742");
    rect(19, 42, 29, 1, "#5c587a");
    const photo = (c, r) => {
      if (c < 2 || c > 22 || r < 2 || r > 16) return "#fdfdff";
      const hill = 11 + Math.round(1.6 * Math.sin(c * 0.33 + 1));
      if (r >= hill) {
        if ((c * 7 + r * 3) % 13 === 0) return "#ff4f86";
        if ((c * 5 + r * 7) % 17 === 0) return "#ffe14d";
        return r > hill + 2 ? "#2c9a48" : "#4cc65e";
      }
      if ((c - 18) ** 2 + (r - 5) ** 2 <= 6) return "#ffd11f";
      const peak = 4 + Math.abs(c - 9) * 0.8;
      if (r >= peak) return r < peak + 2 && r < 7 ? "#ffffff" : c < 10 ? "#7d80dc" : "#585aac";
      return r < 5 ? "#3fa6ff" : r < 8 ? "#6cc4ff" : "#a8e2ff";
    };
    const head = Y + drop, tail = Math.min(63, head + len - 1);
    part(() => {
      for (let y = head; y <= tail; y++) for (let c = 0; c < 25; c++) px(21 + c, y, photo(c, H - len + y - head));
    }, C("#3b3654"));
    part(() => rect(12, 64, 43, 2, grad(0, 64, 0, 66, ["#a2a9c8", "#666c90"])));
    rect(19, 44, 29, 1, "#181430");
    sheen(6, 22, 66, 33, t / 48 * 130 - 6, 7, 0.6);
    outline();
    twinkle(t, 0, 47, 49);
    twinkle(t, 12, 60, 17, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_printer_home_16bit;
},
function(){
const dev_portable_charger_16bit = (() => {
  // 携帯充電アダプター　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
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
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    part(() => poly([[12, 29], [49, 29], [60, 19], [23, 19]], grad(22, 18, 48, 31, ["#ffffff", "#f3f5fd", "#dfe4f4"])));
    const prong = x => {
      rrect(x - 2, 22, 11, 4, 2, "#aab1ce");
      part(() => poly([[x, 10], [x + 3, 7], [x + 7, 7], [x + 7, 22], [x + 3, 25], [x, 25]], cyl(x - 1, x + 8, ["#6c7396", "#969ebf", "#c6cce4", "#edf0fb", "#ffffff"])));
      line(x + 5, 8, x + 5, 23, "#7d84a8");
      ell(x + 2.5, 13, 1.5, 1.8, "#3a3558");
    };
    prong(24); prong(42);
    part(() => poly([[49, 30], [60, 19], [60, 54], [49, 65]], grad(50, 28, 60, 50, ["#cbd0e8", "#b0b7d6", "#969ec0", "#7e86aa"])));
    part(() => rrect(12, 29, 38, 36, 6, grad(16, 29, 44, 66, ["#ffffff", "#fafbff", "#eceffa", "#d8ddf0", "#bdc4de"])));
    rect(17, 30, 28, 1, "#ffffff");
    const v = (1 - Math.cos(a * 2)) / 2;
    poly([[33, 31], [25, 39], [30, 39], [28, 44], [37, 36], [32, 36]], v > 0.6 ? "#46b8ff" : "#2f7ee6");
    line(31, 33, 28, 37, "#bfe6ff");
    const halo = v > 0.75 ? "#35b4ff" : v > 0.4 ? "#9ed8ff" : null;
    if (halo) { rrect(19, 45, 24, 7, 3, halo); rrect(17, 53, 28, 11, 3, halo); }
    rrect(20, 46, 22, 5, 2, "#575e84");
    rrect(22, 47, 18, 3, 1, "#181430");
    rect(26, 48, 10, 1, v > 0.4 ? "#7fe0ff" : "#2f8dff");
    rect(19, 54, 24, 9, "#575e84");
    rect(20, 55, 22, 7, "#181430");
    rect(22, 58, 18, 3, "#1f78f0");
    rect(22, 58, 18, 1, v > 0.4 ? "#a8ecff" : "#4fb4ff");
    for (let x = 24; x < 39; x += 4) rect(x, 60, 2, 1, "#ffd76a");
    sheen(12, 19, 60, 64, t / 48 * 140 - 10, 8, 0.65);
    outline();
    twinkle(t, 10, 41, 54, "#5fd0ff");
    twinkle(t, 34, 22, 48, "#5fd0ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_portable_charger_16bit;
},
function(){
const dev_digital_camera_16bit = (() => {
  // コンパクトデジカメ　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function cubic(a, b, c, d, u) {
    const v = 1 - u, p = v * v * v, q = 3 * v * v * u, r = 3 * v * u * u, s = u * u * u;
    return [p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]];
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const S = ["#6a7196", "#8a92b5", "#abb3d0", "#cad1e8", "#e6eaf8", "#ffffff"];
    const sw = 1.6 * Math.sin(a);
    const strap = (p, q, r, s, c) => { for (let i = 0; i <= 50; i++) { const o = cubic(p, q, r, s, i / 50); rect(Math.round(o[0]), Math.round(o[1]), 2, 2, c); } };
    part(() => {
      strap([59, 31], [67, 32], [65 + sw, 45], [62 + sw, 58], "#d83c55");
      strap([59, 36], [62, 40], [58 + sw, 50], [61 + sw, 58], "#a8243e");
    });
    part(() => rrect(Math.round(59 + sw), 56, 7, 8, 2, "#3a3556"));
    rect(Math.round(60 + sw), 58, 5, 1, "#8a86ac");
    part(() => rrect(43, 16, 12, 8, 3, grad(0, 16, 0, 23, S.slice().reverse())));
    rrect(13, 18, 14, 6, 2, "#8a92b5");
    part(() => rrect(13, 18, 14, 6, 2, "#aab2cf"));
    for (let x = 15; x < 26; x += 2) rect(x, 19, 1, 4, "#5f668c");
    part(() => rrect(6, 22, 55, 40, 6, grad(0, 22, 0, 62, ["#ffffff", "#e6eaf8", "#cfd5eb", "#c2c9e2", "#a3abca", "#828ab0"])));
    rect(9, 23, 49, 1, "#ffffff");
    rect(7, 32, 53, 1, "#7f87ac"); rect(7, 33, 53, 1, "#eef1fc");
    part(() => rrect(50, 36, 9, 22, 3, cyl(50, 59, ["#4a4f74", "#676d94", "#8890b4", "#aab2d0"])), C("#5a6086"));
    for (let y = 39; y < 56; y += 3) for (let x = 52; x < 58; x += 3) { px(x, y, "#3c4064"); px(x + 1, y + 1, "#b9c0dc"); }
    const flash = t >= 22 && t < 31;
    rrect(10, 24, 13, 7, 2, "#6a7196");
    rect(11, 25, 11, 5, flash ? "#ffffff" : "#ffe9a8");
    for (let x = 13; x < 21; x += 3) rect(x, 25, 1, 5, flash ? "#fff6b0" : "#e0b858");
    rrect(28, 24, 8, 6, 1, "#6a7196"); rect(29, 25, 6, 4, "#1c2250"); rect(30, 26, 2, 1, "#8fd0ff");
    const v = (1 - Math.cos(a * 2)) / 2;
    rect(52, 26, 4, 3, "#4d5278");
    rect(53, 27, 2, 2, v > 0.5 ? "#a8ecff" : "#2470e0");
    if (v > 0.6) { px(53, 25, "#4fc3ff"); px(54, 25, "#4fc3ff"); px(51, 27, "#4fc3ff"); px(56, 27, "#4fc3ff"); }
    const cx = 30, cy = 46;
    ell(cx + 2, cy + 2, 15.5, 15.5, "#5a6086");
    part(() => ell(cx, cy, 15, 15, ball(cx, cy, 17, 17, S, 0.8)));
    part(() => ell(cx, cy, 11.8, 11.8, ball(cx, cy, 12, 12, ["#151230", "#24213e", "#35324f", "#524e70"])));
    for (let k = 0; k < 10; k++) { const q = k * Math.PI / 5 + 0.35 * Math.sin(a); px(cx + Math.cos(q) * 10.4, cy + Math.sin(q) * 10.4, "#d5daf0"); }
    ell(cx, cy, 8.6, 8.6, ball(cx, cy, 9, 9, ["#777ea4", "#9aa2c4", "#c5cbe4", "#eef1fc"]));
    ell(cx, cy, 7, 7, ball(cx + 2, cy + 3, 10, 10, ["#0d1440", "#162a70", "#2148ac", "#3a78de", "#62a8f4"]));
    ell(cx, cy, 3, 3, "#0a0d2a");
    const q = -2.35 + 0.7 * Math.sin(a);
    for (let d = -0.5; d <= 0.5; d += 0.1) px(cx + Math.cos(q + d) * 5.3, cy + Math.sin(q + d) * 5.3, "#e6f8ff");
    rect(Math.round(cx + Math.cos(q) * 4) - 1, Math.round(cy + Math.sin(q) * 4) - 1, 2, 2, "#ffffff");
    rect(Math.round(cx - Math.cos(q) * 4.5), Math.round(cy - Math.sin(q) * 4.5), 1, 1, "#9fdcff");
    sheen(6, 22, 60, 61, t / 48 * 140 - 8, 6, 0.45);
    outline();
    if (flash) {
      const r = [3, 5, 7, 9, 9, 7, 6, 4, 2][t - 22];
      for (let i = 2; i <= r - 3; i++) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) part(() => px(16 + d[0] * i, 27 + d[1] * i, "#fff3a0"), K, true);
      spark(16, 27, r);
    }
    twinkle(t, 6, 39, 39, "#8fdcff");
    twinkle(t, 36, 23, 53, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_digital_camera_16bit;
},
function(){
const dev_microphone_usb_16bit = (() => {
  // 配信用コンデンサマイク　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  function cubic(a, b, c, d, u) {
    const v = 1 - u, p = v * v * v, q = 3 * v * v * u, r = 3 * v * u * u, s = u * u * u;
    return [p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]];
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  // 空いている画素だけに描く（背後の光や波紋）
  function under(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 5 && y >= 5 && x <= N - 6 && y <= N - 6 && !main[y * N + x]) main[y * N + x] = C(c);
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const M = ["#2e2a46", "#4e4a6c", "#77739a", "#a5a2c4", "#dddcf0"];
    part(() => ell(37, 61, 18, 4.4, "#2a2640"));
    part(() => ell(37, 59, 18, 4.4, grad(22, 54, 50, 64, M.slice().reverse())));
    part(() => rect(34, 44, 6, 16, cyl(34, 39, M)));
    part(() => {
      const p = [[25, 22], [25, 36], [29, 43], [37, 46], [45, 43], [49, 36], [49, 22]];
      for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], "#807ca4", 3);
    });
    const mesh = (x, y) => {
      const u = (x - 37) / 11, w = y < 16 ? (y - 16) / 11 : 0;
      const l = Math.max(0, -0.55 * u - 0.5 * w + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - w * w)));
      const wire = (x + y) % 3 === 0 || (x - y + 72) % 3 === 0;
      return pick(wire ? ["#46425f", "#6a668c", "#918db2", "#bfbcda", "#eeedfa"] : ["#120e22", "#1c1830", "#28233e", "#353050", "#453f62"], l, x, y, 0);
    };
    part(() => {
      for (let y = 6; y <= 28; y++) {
        const w = y < 16 ? 10.4 * Math.sqrt(Math.max(0, 1 - ((16 - y) / 10.6) ** 2)) : 10.4;
        for (let x = Math.round(36.6 - w); x <= Math.round(37.4 + w); x++) px(x, y, mesh);
      }
    });
    part(() => rect(26, 27, 23, 4, cyl(26, 48, ["#8a5a14", "#c08a24", "#ecc04a", "#ffe58a", "#fff8d0"])));
    part(() => rrect(27, 31, 21, 12, 5, cyl(27, 47, ["#100d20", "#1e1a32", "#322d4a", "#514b70", "#8a86ac"])));
    const v = (1 - Math.cos(a * 3)) / 2;
    rect(36, 33, 3, 2, v > 0.5 ? "#ff8a90" : "#e0243c");
    if (v > 0.75) { px(35, 33, "#9a2a48"); px(39, 33, "#9a2a48"); }
    ell(37, 38.5, 2.6, 2.6, ball(37, 38.5, 2.6, 2.6, M));
    px(36, 37, "#ffffff");
    for (const x of [25, 49]) { part(() => ell(x, 23, 3, 3, ball(x, 23, 3, 3, M))); px(x - 1, 22, "#ffffff"); }
    // ポップガードのアーム
    const arm = u => cubic([20, 44], [17, 55], [27, 47], [35, 53], u);
    part(() => { for (let i = 0; i <= 40; i++) { const p = arm(i / 40); rect(Math.round(p[0]), Math.round(p[1]), 2, 2, i % 5 < 3 ? "#807ca4" : "#5a5678"); } });
    part(() => rrect(32, 51, 10, 5, 2, grad(32, 51, 42, 56, M.slice().reverse())));
    const ring = (x, y) => {
      const d = Math.hypot(x - 20, y - 35);
      if (d > 10.4 || d < 7.8) return null;
      return x + y < 50 ? "#a5a2c4" : x + y < 60 ? "#6a668c" : "#45415f";
    };
    part(() => { for (let y = 24; y <= 46; y++) for (let x = 9; x <= 31; x++) px(x, y, ring); });
    sheen(26, 6, 48, 43, t / 48 * 100 + 6, 5, 0.4);
    outline();
    for (let y = 27; y <= 43; y++) {
      for (let x = 12; x <= 28; x++) {
        if ((x - 20) ** 2 + (y - 35) ** 2 < 58 && (x + y) % 2 === 0) px(x, y, x + y < 52 ? "#6f6b90" : "#453f60");
      }
    }
    for (let i = 0; i < 5; i++) { px(15 + i, 33 - i, "#d5d3ec"); }
    for (let k = 0; k < 3; k++) {
      const p = (t + k * 8) % 24, r = 16.5 + p * 0.5;
      for (let d = -0.52; d <= 0.46; d += 0.02) {
        const rr = r + 0.9 * Math.sin(d * 10 + a * 2);
        for (const s of [-1, 1]) {
          const x = 37 + s * Math.cos(d) * rr, y = 20 + Math.sin(d) * rr;
          if (p > 18 && Math.round(y) % 3 === 0) continue;
          under(x, y, p < 16 ? "#36a8ff" : "#93d4ff");
          under(x - s, y, p < 16 ? "#1c62c8" : "#4f9ee8");
        }
      }
    }
    twinkle(t, 14, 42, 11, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_microphone_usb_16bit;
},
function(){
const street_bus_shelter_16bit = (() => {
  // 屋根付きバス停　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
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
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const W = ["#8d95b8", "#b9c0da", "#dde1f1", "#f6f7fd", "#ffffff"];
    const WOOD = ["#7a3f1c", "#a75c28", "#cf7f36", "#eda452", "#ffc878"];
    part(() => poly([[9, 58], [62, 58], [66, 65], [5, 65]], grad(0, 58, 0, 66, ["#e2e5f0", "#c9cddd", "#a8adc6", "#8b90ac"])));
    for (const x of [16, 31, 46]) line(x, 60, x - 2, 64, "#8b90ac");
    part(() => rect(12, 17, 47, 37, (x, y) => {
      const d = (x + y) % 23;
      return d < 3 ? "#eefcff" : d < 5 ? "#d2f3ff" : pick(["#82c8f0", "#9bd7f6", "#b4e4fa"], (y - 17) / 38, x, y, 0.9);
    }), C("#5b6a94"));
    rect(36, 18, 2, 35, "#ffffff"); rect(38, 18, 1, 35, "#7fa6cc");
    rect(12, 53, 47, 2, "#f0f3fc");
    // 路線図
    part(() => rect(15, 22, 13, 15, "#ffffff"), C("#5b6a94"));
    rect(16, 23, 11, 13, "#fff3d2");
    line(17, 25, 21, 29, "#f2485c"); line(21, 29, 25, 33, "#f2485c");
    line(17, 33, 22, 30, "#2fbd6c"); line(22, 30, 25, 25, "#2fbd6c");
    for (const q of [[17, 25], [21, 29], [25, 33], [25, 25]]) { rect(q[0], q[1], 2, 2, "#3a3558"); }
    for (const x of [9, 58]) part(() => rect(x, 15, 4, 47, cyl(x, x + 3, W)));
    // ベンチ
    for (const x of [22, 47]) part(() => rect(x, 39, 3, 14, "#55516e"));
    for (const y of [39, 44]) {
      part(() => rect(19, y, 34, 4, grad(0, y, 0, y + 4, WOOD.slice().reverse())));
      for (let x = 23; x < 50; x += 9) rect(x, y + 2, 4, 1, "#a75c28");
    }
    for (const x of [20, 49]) part(() => rect(x, 55, 3, 7, cyl(x, x + 2, ["#35314e", "#55516e", "#8a87a8"])));
    part(() => poly([[19, 49], [53, 49], [55, 53], [17, 53]], grad(20, 49, 50, 54, ["#ffd690", "#f4b260", "#dd9040"])));
    part(() => rect(17, 53, 39, 3, grad(0, 53, 0, 56, ["#a75c28", "#7a3f1c"])));
    rect(24, 51, 18, 1, "#c87a34");
    // 屋根
    part(() => {
      for (let x = 5; x <= 66; x++) {
        const y = 8 + Math.round(5 * ((x - 35.5) / 31) ** 2);
        const glass = (x + 5) % 12 === 0 ? ["#e6fbff", "#d4f4ff", "#bfeaff", "#a4dcfa", "#86c8f0"] : ["#b4eeff", "#80dafd", "#55c2f6", "#3aa6e8", "#2a88d2"];
        px(x, y, "#ffffff"); px(x, y + 1, "#dfe4f6");
        for (let j = 0; j < 5; j++) px(x, y + 2 + j, glass[j]);
        px(x, y + 7, "#ffffff"); px(x, y + 8, "#a9b1d2");
      }
    });
    // バス停の丸看板
    part(() => ell(58, 33, 7.4, 7.4, "#ffffff"));
    ell(58, 33, 6, 6, ball(58, 33, 7, 7, ["#16449c", "#2262c4", "#327ee0", "#52a0f4"]));
    rrect(53, 30, 11, 6, 2, "#ffffff");
    for (const x of [55, 58, 61]) rect(x, 31, 2, 2, "#1c52ac");
    rect(54, 34, 9, 1, "#ffc52e");
    rect(55, 36, 2, 2, "#251728"); rect(60, 36, 2, 2, "#251728");
    sheen(5, 8, 66, 57, t / 48 * 150 - 30, 9, 0.6);
    outline();
    twinkle(t, 8, 18, 11, "#8fdcff");
    twinkle(t, 26, 48, 10, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_bus_shelter_16bit;
},
function(){
const street_zebra_sign_16bit = (() => {
  // 横断旗ボックス　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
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
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const Y = ["#a86a08", "#d4920e", "#f4b818", "#ffd72e", "#ffef80"];
    part(() => rect(12, 5, 13, 62, cyl(12, 24, ["#65688a", "#85889f", "#a9acbf", "#cdd0dc", "#eaecf3"])));
    for (let i = 0; i < 46; i++) px(14 + (i * 5) % 10, 7 + (i * 17) % 58, i % 2 ? "#8a8ea8" : "#dfe2ec");
    rect(13, 24, 11, 1, "#7a7e9c"); rect(13, 25, 11, 1, "#dfe2ec");
    part(() => poly([[23, 46], [46, 46], [53, 40], [30, 40]], "#ffe356"));
    poly([[27, 45], [44, 45], [49, 42], [32, 42]], "#6a4308");
    for (const s of [[31, 45, 27, 9], [40, 45, 48, 15]]) {
      part(() => line(s[0], s[1], s[2], s[3], "#d89a58", 2));
    }
    const flag = (x0, y0, w, h, ph) => part(() => {
      for (let i = 0; i < w; i++) {
        const q = i * 0.55 - a * 3 + ph;
        const dy = Math.round(2.4 * Math.min(1, i / 7) * Math.sin(q));
        const c = Math.cos(q);
        for (let j = 0; j < h; j++) {
          px(x0 + i, y0 + dy + j, j === 0 ? "#fff6a8" : j === h - 1 ? "#d08e08" : c > 0.45 ? "#ffee5c" : c > -0.4 ? "#ffd418" : "#eaa60a");
        }
      }
    });
    flag(29, 9, 18, 13, 0);
    flag(50, 15, 16, 12, 2);
    for (const q of [[27.5, 8], [48.5, 14]]) {
      part(() => ell(q[0], q[1], 2, 2, ball(q[0], q[1], 2, 2, ["#b01c30", "#f0414e", "#ffa0a4"])), K, true);
    }
    part(() => poly([[46, 46], [53, 40], [53, 59], [46, 65]], grad(46, 44, 53, 58, ["#e0a012", "#c4860c", "#9c6806"])));
    part(() => rrect(23, 46, 24, 20, 3, grad(25, 46, 44, 66, Y.slice().reverse())));
    rect(25, 47, 20, 1, "#fff8b0");
    part(() => rrect(27, 49, 16, 14, 3, "#fffdf2"), C("#8a5a08"));
    ell(36, 51.5, 1.4, 1.4, "#251728");
    line(35, 54, 34, 57, "#251728", 2);
    line(34, 55, 31, 56, "#251728"); line(36, 55, 39, 56, "#251728");
    line(34, 58, 32, 60, "#251728"); line(35, 58, 38, 60, "#251728");
    for (let x = 29; x < 42; x += 4) rect(x, 61, 2, 2, "#33304a");
    for (const y of [44, 60]) {
      part(() => rect(11, y, y < 46 ? 15 : 13, 3, grad(11, y, 24, y + 3, ["#eef1fb", "#b9c0da", "#7a80a2"])));
      px(15, y + 1, "#3a3558");
    }
    sheen(23, 40, 53, 65, t / 48 * 140 + 10, 6, 0.55);
    outline();
    twinkle(t, 4, 57, 47);
    twinkle(t, 28, 38, 28);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_zebra_sign_16bit;
}
]);
