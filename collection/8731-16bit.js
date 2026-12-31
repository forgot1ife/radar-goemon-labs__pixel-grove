window.pixelBatch("8731-16bit",[
function(){
const gui_magic_scroll_slot_16bit = (() => {
  // 巻物を装備して構える紫枠の呪文スロットUI　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const GOLD = ["#6b3a12", "#9c5f18", "#d0901f", "#f3bd34", "#ffe170", "#fff6c0"];
  const PAPER = ["#8a5b34", "#b98a54", "#ddb67a", "#f2d9a4", "#fff0cc"];
  const BLUE = ["#172660", "#23419a", "#356ad0", "#62a0f2", "#aed6ff"];
  const WOODK = ["#3a1a14", "#632c1c", "#8e4526", "#bd6c38"];

  // 枠の外周を一周する座標
  function rim(u) {
    u = ((u % 192) + 192) % 192;
    if (u < 48) return [10 + u, 9, 1, 0];
    if (u < 96) return [58, 9 + u - 48, 0, 1];
    if (u < 144) return [58 - (u - 96), 57, 1, 0];
    return [10, 57 - (u - 144), 0, 1];
  }
  function art(t) {
    // 金枠
    part(() => {
      poly([[9, 5], [59, 5], [62, 8], [62, 58], [59, 61], [9, 61], [6, 58], [6, 8]], (x, y) => {
        const e = Math.min(x - 6, y - 5, 62 - x, 61 - y);
        const lit = x - 6 < 62 - x ? x - 6 === e : false;
        const top = y - 5 === e || lit;
        if (e === 0) return top ? GOLD[5] : GOLD[2];
        if (e === 1) return top ? GOLD[4] : GOLD[1];
        if (e < 5) return pick(GOLD, 0.75 - (x + y - 20) / 220, x, y, 1);
        if (e === 5) return top ? GOLD[0] : GOLD[4];
        return null;
      });
    });
    // 内側
    rect(12, 11, 45, 45, (x, y) => {
      const d = Math.hypot(x - 34, y - 33) / 28 - wave(t, 24) * 0.05;
      return pick(["#6d3fa8", "#54308a", "#3d236a", "#2b1950", "#1e1238"], d, x, y, 1);
    });
    line(12, 11, 56, 11, "#120a26"); line(12, 11, 12, 55, "#120a26");
    // 魔力の輪
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + t * Math.PI / 120;
      px(34 + Math.cos(a) * 19, 33 + Math.sin(a) * 19, i % 2 ? "#8a5cc8" : "#b48ce8");
    }
    // 巻物
    const f = Math.round(wave(t, 48) * 1.4);
    const ux = 0.707, uy = -0.707;
    const at = (s, d) => [34 + ux * s + 0.707 * d, 33 + f + uy * s + 0.707 * d];
    part(() => {
      for (const s of [-1, 1]) {
        const a = at(s * 16, 0), b = at(s * 21, 0);
        cap(a[0], a[1], b[0], b[1], 2, 2, WOODK);
        oval(b[0], b[1], 2.4, 2.4, ball(b[0], b[1], 3, 3, GOLD));
      }
    });
    part(() => {
      for (let y = 8; y < 58; y++) {
        for (let x = 10; x < 58; x++) {
          const s = (x - 34) * ux + (y - 33 - f) * uy, d = (x - 34) * 0.707 + (y - 33 - f) * 0.707;
          if (Math.abs(s) > 16 || Math.abs(d) > 8.2) continue;
          let c = pick(PAPER, Math.max(0, Math.cos((d / 8.2 + 0.4) * 1.2)), x, y, 0.7);
          if (Math.abs(s) > 13.5) c = d < 0 ? PAPER[4] : PAPER[2];
          if (Math.abs(Math.abs(s) - 13) < 0.6) c = PAPER[1];
          px(x, y, c);
        }
      }
    }, "#3b1d12");
    // 青い封帯
    part(() => {
      for (let y = 14; y < 54; y++) {
        for (let x = 14; x < 54; x++) {
          const s = (x - 34) * ux + (y - 33 - f) * uy, d = (x - 34) * 0.707 + (y - 33 - f) * 0.707;
          if (Math.abs(s) > 4.2 || Math.abs(d) > 9) continue;
          px(x, y, Math.abs(s) > 3 ? GOLD[3] : pick(BLUE, Math.max(0, Math.cos((d / 9 + 0.4) * 1.2)), x, y, 0.6));
        }
      }
    }, "#0f1640");
    part(() => oval(34, 33 + f, 3, 3, ball(34, 33 + f, 3.5, 3.5, ["#8a1830", "#c82a3c", "#ee5a5a", "#ffa090"])), "#3d0e1c");
    px(33, 32 + f, "#ffe170"); px(34, 33 + f, "#ffe170"); px(35, 32 + f, "#ffe170");
    // 四隅の飾り
    for (const [x, y] of [[10, 9], [58, 9], [10, 57], [58, 57]]) {
      part(() => poly([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], ball(x, y, 4.5, 4.5, GOLD)), "#4a2408");
      oval(x, y, 1.6, 1.6, "#9a5ad8"); px(x - 1, y - 1, "#eed8ff");
    }
    // 金縁を巡る紫の光
    for (const off of [0, 96]) {
      for (let k = 0; k < 26; k++) {
        const [x, y, h, v] = rim(t * 4 + off - k);
        const c = k < 3 ? "#ffffff" : k < 8 ? "#efd4ff" : k < 16 ? "#c58cff" : "#9457e0";
        const w = k < 14 ? 1 : 0;
        for (let j = -w; j <= w; j++) px(x + j * v, y + j * h, c);
      }
    }
    star(47, 18, 5 * pulse(t, 4, 12, 16, 26));
    star(20, 46, 4 * pulse(t, 24, 30, 34, 44), "#e8c8ff");
    star(22, 19, 2.6 * pulse(t, 34, 38, 42, 47), "#fff6c0");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_magic_scroll_slot_16bit;
},
function(){
const veh_kayak_sail_trimaran_16bit = (() => {
  // 左右に細い浮き胴と三角帆が付く三胴カヤック　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const YEL = ["#a85a10", "#da8c14", "#ffc21f", "#ffe04c", "#fff59c"];
  const WHT = ["#8f98bc", "#bcc6e0", "#e4ebf8", "#ffffff"];
  const REDS = ["#8a1630", "#bd2434", "#e8423c", "#ff7a5c"];
  const POLE = ["#3a3d52", "#5d637c", "#9198ae", "#d4daea"];
  const SEA = ["#1c4880", "#2b6cae", "#45a0d4", "#8fd8ee", "#eafcff"];

  function art(t) {
    const b = Math.round(wave(t, 24));
    const puff = wave(t, 48) * 2.5;
    // 奥の浮き胴
    part(() => {
      cap(22, 43 + b, 24, 45 + b, 1.2, 1.2, POLE);
      cap(46, 43 + b, 44, 45 + b, 1.2, 1.2, POLE);
      poly([[13, 40 + b], [20, 38 + b], [44, 38 + b], [55, 40 + b], [47, 43 + b], [18, 43 + b]], vgrad(38 + b, 43 + b, [WHT[2], WHT[1], WHT[0]]));
    });
    // マストと帆
    part(() => cap(31, 6 + b, 31, 46 + b, 1.1, 1.3, POLE));
    const lee = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      lee.push([33 + u * 21 + Math.sin(u * Math.PI) * (5 + puff), 8 + u * 30 + b]);
    }
    part(() => {
      poly([[33, 8 + b]].concat(lee, [[33, 39 + b]]), (x, y) => {
        const band = Math.floor((y - b - 8 - (x - 33) * 0.12) / 6);
        const l = Math.max(0, Math.min(0.99, 0.75 - (x - 33) / 55 + Math.sin((x - 33) / (8 + puff)) * 0.22));
        return pick(band % 2 ? WHT : REDS, l, x, y, 0.8);
      });
    }, "#4a0f24");
    path([[33, 9 + b], [40 + puff, 22 + b], [50 + puff * 0.5, 36 + b]], "#ffd0c0");
    // 前帆
    part(() => {
      poly([[29, 12 + b], [29, 39 + b], [10, 39 + b], [17 - puff * 0.6, 29 + b]], (x, y) =>
        pick(y - b > 31 ? REDS : WHT, 0.35 + (x - 8) / 34, x, y, 0.8));
    }, "#3a2850");
    part(() => cap(31, 40 + b, 56, 40 + b, 1, 1, POLE));
    const flag = Math.round(wave(t, 12));
    part(() => poly([[30, 3 + b], [22, 4 + b + flag], [30, 8 + b]], vgrad(3, 8, [REDS[3], REDS[2]])), "#4a0f24");
    // こぎ手
    part(() => poly([[20, 38 + b], [27, 38 + b], [28, 47 + b], [19, 47 + b]], tube(18, 29, ["#155a52", "#1f8a72", "#35b890", "#80e4bc"])));
    part(() => oval(23, 33 + b, 4.5, 4.5, ball(23, 33 + b, 5.5, 5.5, ["#a5583c", "#cc7c54", "#eaa577", "#ffcb9c"])));
    part(() => { poly([[18, 32 + b], [19, 29 + b], [23, 27 + b], [27, 29 + b], [28, 31 + b], [18, 33 + b]], ball(22, 29 + b, 6, 5, REDS)); });
    rect(25, 33 + b, 1, 2, K); px(25, 36 + b, "#f08a78");
    part(() => cap(23, 40 + b, 30, 43 + b, 2, 1.5, ["#155a52", "#1f8a72", "#35b890", "#80e4bc"]));
    // 本体の黄色いカヤック
    part(() => {
      poly([[5, 43 + b], [12, 46 + b], [44, 46 + b], [55, 45 + b], [63, 42 + b], [58, 49 + b], [50, 53 + b], [16, 53 + b], [9, 50 + b]], vgrad(43 + b, 53 + b, [YEL[4], YEL[3], YEL[2], YEL[2], YEL[1], YEL[0]]));
    }, "#4a2008");
    line(12, 47 + b, 55, 46 + b, YEL[4]);
    line(11, 50 + b, 55, 49 + b, "#e8423c");
    oval(25, 46 + b, 7, 1, "#4a2a18");
    rect(36, 45 + b, 7, 1, "#4a2a18");
    // 手前の腕と浮き胴
    part(() => { cap(19, 49 + b, 17, 55 + b, 1.3, 1.3, POLE); cap(42, 49 + b, 45, 55 + b, 1.3, 1.3, POLE); });
    part(() => {
      poly([[9, 55 + b], [15, 53 + b], [46, 53 + b], [58, 54 + b], [50, 58 + b], [15, 58 + b]], vgrad(53 + b, 58 + b, [WHT[3], WHT[2], WHT[1], WHT[0]]));
    }, "#2c3560");
    line(14, 56 + b, 50, 56 + b, "#e8423c");
    // 水面と波紋
    part(() => {
      for (let x = 4; x <= 63; x++) {
        const y = Math.round(59 + Math.sin(x * 0.45 + t * Math.PI / 6) * 1.1);
        for (let j = y; j <= 62; j++) px(x, j, j === y ? SEA[4] : j === y + 1 ? SEA[3] : j === 62 ? SEA[1] : SEA[2]);
      }
    }, SEA[0]);
    for (let k = 0; k < 2; k++) {
      const a = (t + k * 12) % 24;
      part(() => {
        const x = 60 - a * 0.5;
        path([[x - 5 - a * 0.3, 58], [x, 56 - (a < 12 ? 1 : 0)], [x + 2, 58]], a < 14 ? "#ffffff" : SEA[3]);
      }, a < 14 ? SEA[0] : null);
    }
    star(56, 14, 3.4 * pulse(t, 10, 16, 20, 28));
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_kayak_sail_trimaran_16bit;
},
function(){
const med_ophthalmic_prism_bar_16bit = (() => {
  // 斜視を測る階段状の透明プリズム棒　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const GLASS = ["#4c7fae", "#6da6cf", "#92c9e6", "#bbe4f5", "#e0f6ff"];
  const SIDE = ["#2f5580", "#42709c", "#5a90ba"];
  const GRIP = ["#8a90ac", "#b6bdd4", "#dfe4f2", "#ffffff"];
  const RAY = ["#ff4a5c", "#ff9a2e", "#ffe436", "#3fd86a", "#38a8ff", "#9a62ff"];

  function art(t) {
    const base = 47;
    const lit = Math.floor(t / 6);
    // 入射する白い光
    part(() => {
      for (let x = 3; x <= 11; x++) {
        const y = 48 - (x - 3) * 0.55;
        const c = (x + 48 - t) % 6 < 3 ? "#ffffff" : "#fff2a8";
        px(x, y, c); px(x, y + 1, c);
      }
    }, "#8a7230");
    // 持ち手
    part(() => {
      poly([[10, base], [18, base], [17, 59], [15, 62], [12, 62], [10, 59]], tube(9, 19, GRIP));
    });
    oval(14, 57, 1.5, 1.5, "#4a5070"); px(13, 56, "#ffffff");
    line(12, 50, 12, 53, "#ffffff");
    // 階段状のプリズム列（右ほど厚い）
    for (let i = 0; i < 7; i++) {
      const x = 9 + i * 7, top = 34 - i * 4, on = lit === i;
      // 側面と上面
      part(() => {
        poly([[x, top], [x + 4, top - 4], [x + 11, top - 4], [x + 7, top]], on ? "#ffffff" : GLASS[4]);
        poly([[x + 7, top], [x + 11, top - 4], [x + 11, base - 4], [x + 7, base]], vgrad(top, base, [SIDE[2], SIDE[1], SIDE[0]]));
      }, "#173258");
      part(() => {
        rect(x, top, 7, base - top + 1, (px1, py) => {
          const q = (px1 - x) / 7 + (py - top) / (base - top);
          const k = q < 0.75 ? 3 : q < 1.25 ? 2 : 1;
          return GLASS[Math.min(4, k + (on ? 1 : 0))];
        });
      }, "#173258");
      line(x, top + 1, x, base - 1, on ? "#ffffff" : GLASS[4]);
      line(x + 1, base - 2, x + 6, top + 4, on ? "#ffffff" : GLASS[3]);
      line(x + 1, base, x + 6, base, GLASS[0]);
      px(x + 2, top + 2, "#ffffff"); px(x + 2, top + 3, "#ffffff"); px(x + 3, top + 2, "#ffffff");
      // 度数の目盛り点
      for (let k = 0; k <= i % 3; k++) px(x + 2 + k * 2, base - 3, "#24406a");
    }
    // 抜けていく虹色光線
    const reach = 11 + Math.min(48, ((t + 20) % 48) * 2.6);
    for (let c = 0; c < 6; c++) {
      for (let x = 11; x <= reach; x++) {
        const u = (x - 11) / 48;
        const y = 44 - u * 24 + c * (0.5 + u * 1.15);
        const flow = (x - t * 2 + c * 3 + 96) % 16;
        if (flow < 11 || x > 55) px(x, y, RAY[c]);
        else px(x, y, "#ffffff");
      }
    }
    // 抜けた光
    part(() => {
      for (let c = 0; c < 6; c++) {
        for (let x = 56; x <= 63; x++) {
          if ((x - t + c + 96) % 8 < 5) px(x, 24 + c * 2 + (x - 56) * (c - 2.5) * 0.18 - (x - 56) * 0.3, RAY[c]);
        }
      }
    }, "#2a2450");
    star(19 + lit * 6, 26 - lit * 3.4, 3.2 * pulse(t % 6, -1, 2, 3, 6), "#dff6ff", "#2c5488");
    star(14, 14, 4 * pulse(t, 14, 20, 24, 32), "#dff6ff");
    star(56, 53, 3.4 * pulse(t, 30, 36, 40, 47));
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_ophthalmic_prism_bar_16bit;
},
function(){
const body_bird_hollow_bone_16bit = (() => {
  // 格子柱が組まれた鳥の軽い中空骨　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const BONE = ["#8c6a58", "#b4927a", "#d6bc9c", "#ecdcbc", "#fbf2da", "#ffffff"];
  const HOLE = ["#2a1420", "#45202c", "#66333a"];

  function art(t) {
    const u = 0.707;
    const bob = Math.round(wave(t, 48));
    const sweep = -12 + (t % 48) * 1.9;
    const pos = (s, d) => [13 + u * s + u * d, 53 + bob - u * s + u * d];
    const shade = (l, x, y, s) => {
      let k = Math.floor(l * 5 + ((x + y) % 2 ? 0.25 : -0.25));
      k = Math.max(0, Math.min(4, k));
      const g = Math.abs(s - sweep);
      if (g < 2) k = Math.min(5, k + 2); else if (g < 4) k = Math.min(5, k + 1);
      return BONE[k];
    };
    // 下端の関節
    part(() => {
      for (const [s, d, r] of [[0, -5, 7], [-1, 5.5, 6]]) {
        const [cx, cy] = pos(s, d);
        oval(cx, cy, r, r, (x, y) => {
          const a = (x - cx) / r, b = (y - cy) / r;
          const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
          return shade(0.2 - 0.45 * a - 0.5 * b + 0.55 * z, x, y, s);
        });
      }
    }, "#3d2420");
    // 骨幹
    part(() => {
      for (let y = 4; y < 64; y++) {
        for (let x = 4; x < 64; x++) {
          const s = (x - 13) * u - (y - 53 - bob) * u, d = (x - 13) * u + (y - 53 - bob) * u;
          if (s < 1 || s > 49) continue;
          const r = 9.6 + Math.max(0, 9 - s) * 0.45 + Math.max(0, s - 40) * 0.22;
          if (Math.abs(d) > r) continue;
          px(x, y, shade(Math.max(0, Math.cos((d / r + 0.45) * 1.25)) * 0.95 + 0.05, x, y, s));
        }
      }
    }, "#3d2420");
    // 切り開いた内部と網目の支柱
    for (let y = 4; y < 64; y++) {
      for (let x = 4; x < 64; x++) {
        const s = (x - 13) * u - (y - 53 - bob) * u, d = (x - 13) * u + (y - 53 - bob) * u;
        const end = Math.max(0, Math.max(14 - s, s - 45));
        if (s < 10 || s > 49 || Math.abs(d) > 6.8 - end * 0.9) continue;
        let c = HOLE[d < -3.5 ? 0 : d < 2 ? 1 : 2];
        // 交差する斜め支柱（奥）
        const back = Math.abs(((s + d * 0.8 + 3) % 6 + 6) % 6 - 3);
        if (back > 2.35) c = BONE[0];
        // 手前の支柱（ジグザグ）
        const zig = Math.abs(((s % 11) + 11) % 11 - 5.5) / 5.5 * 12 - 6;
        const df = d - zig;
        if (Math.abs(df) < 1.5) c = df < 0 ? BONE[4] : BONE[2];
        if (Math.abs(((s + 5.5) % 11) - 5.5) < 0.75) c = d < 0 ? BONE[3] : BONE[1];
        if (Math.abs(d) > 5.8 - end * 0.9) c = d < 0 ? BONE[1] : BONE[4];
        if (Math.abs(s - sweep) < 2 && c !== HOLE[0] && c !== HOLE[1] && c !== HOLE[2]) c = BONE[5];
        px(x, y, c);
      }
    }
    // 斜めの切り口
    const [ex, ey] = pos(49, 0);
    const ring = (s, d) => Math.hypot(d / 11.8, s / 6);
    part(() => {
      for (let y = 2; y < 40; y++) {
        for (let x = 28; x < 66; x++) {
          const s = (x - ex) * u - (y - ey) * u, d = (x - ex) * u + (y - ey) * u;
          const q = ring(s, d);
          if (q > 1) continue;
          let c;
          if (q > 0.72) c = d + s * 1.5 < 0 ? BONE[5] : q > 0.88 ? BONE[2] : BONE[4];
          else {
            c = s > 0 ? HOLE[1] : HOLE[0];
            const g1 = ((Math.round(d + s * 1.7) % 5) + 5) % 5, g2 = ((Math.round(d - s * 1.7) % 5) + 5) % 5;
            if (g1 === 0 || g2 === 0) c = s < 0 ? BONE[3] : BONE[1];
          }
          px(x, y, c);
        }
      }
    }, "#3d2420");
    for (const [s, d] of [[6, -6], [9, -8], [4, 2], [46, 6]]) { const [x, y] = pos(s, d); px(x, y, BONE[1]); }
    star(17, 17 + bob, 4 * pulse(t, 6, 12, 16, 24), "#bfe8ff");
    star(51, 48, 3.5 * pulse(t, 26, 31, 35, 43));
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_bird_hollow_bone_16bit;
},
function(){
const play_alquerque_board_16bit = (() => {
  // 斜め線と格子が並ぶ古盤アルケルク　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const PARCH = ["#a9743c", "#c8965a", "#e0b776", "#f0d294", "#fae6b4"];
  const FRAME = ["#4a2413", "#6e381a", "#955224", "#bd7634", "#e09c50"];
  const DARK = ["#140e1c", "#261d30", "#40344e", "#665878", "#9a8cac"];
  const LIGHT = ["#a89478", "#d0bc9c", "#ecdfc4", "#fbf5e4", "#ffffff"];
  const BLACK = [[0, 0], [1, 0], [2, 0], [4, 0], [0, 1], [2, 1], [4, 1], [0, 2]];
  const WHITE = [[4, 2], [4, 3], [2, 3], [0, 3], [0, 4], [2, 4], [3, 4], [4, 4]];

  const node = (i, j) => [17 - 2.2 * j + (34 + 4.4 * j) * i / 4, 13 + j * 9.4];
  function piece(x, y, ramp, lift, s = 1) {
    if (s <= 0.2) return;
    x = Math.round(x); y = Math.round(y);
    // 接地影
    oval(x + 1, y + 2, 3.4 * s, 1.6 * s, PARCH[0]);
    const yy = y - Math.round(lift);
    part(() => {
      oval(x, yy + 1, 3.6 * s, 2.4 * s, ramp[1]);
      oval(x, yy - 1, 3.6 * s, 2.6 * s, ball(x - 1, yy - 2, 5 * s, 4 * s, ramp));
    }, "#1d1018");
    if (s > 0.8) { px(x - 2, yy - 2, ramp[4]); px(x - 1, yy - 2, ramp[4]); }
  }
  function art(t) {
    // 盤
    part(() => {
      poly([[10, 7], [58, 7], [63, 56], [5, 56]], (x, y) => pick(FRAME, 0.85 - (x + y) / 200, x, y, 1));
      poly([[5, 56], [63, 56], [63, 61], [5, 61]], vgrad(56, 61, [FRAME[2], FRAME[1], FRAME[0]]));
    }, "#2a120c");
    line(10, 7, 58, 7, FRAME[4]); line(6, 56, 62, 56, FRAME[4]);
    part(() => {
      poly([[13, 9], [55, 9], [60, 54], [8, 54]], (x, y) => pick(PARCH, 0.95 - ((x - 8) + (y - 9)) / 170 + Math.sin(x * 0.7 + y * 0.3) * 0.04, x, y, 1));
    }, "#3d1d10");
    const L = "#7a4a24";
    const seg = (a, b, c, d) => { const p = node(a, b), q = node(c, d); line(p[0], p[1], q[0], q[1], L); };
    for (let k = 0; k < 5; k++) { seg(0, k, 4, k); seg(k, 0, k, 4); }
    seg(0, 0, 4, 4); seg(4, 0, 0, 4);
    seg(2, 0, 4, 2); seg(4, 2, 2, 4); seg(2, 4, 0, 2); seg(0, 2, 2, 0);
    // 白駒が (1,3) → 黒駒 (2,2) を越えて (3,1) へ。あとで戻る
    const from = node(1, 3), mid = node(2, 2), to = node(3, 1);
    let u = 0, lift = 0;
    if (t >= 8 && t < 22) { u = (t - 8) / 14; lift = Math.sin(u * Math.PI) * 11; }
    else if (t >= 22 && t < 34) u = 1;
    else if (t >= 34 && t < 46) { u = 1 - (t - 34) / 12; lift = Math.sin(u * Math.PI) * 8; }
    const hop = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u];
    const taken = t >= 20 && t < 40;
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        const p = node(i, j);
        if (BLACK.some(q => q[0] === i && q[1] === j)) piece(p[0], p[1], DARK, 0);
        if (WHITE.some(q => q[0] === i && q[1] === j)) piece(p[0], p[1], LIGHT, 0);
      }
      if (j === 2) {
        if (!taken) piece(mid[0], mid[1], DARK, 0, t >= 40 && t < 45 ? (t - 39) / 6 : 1);
      }
    }
    if (t >= 20 && t < 30) piece(mid[0] + (t - 20) * 1.5, mid[1] - (t - 20) * 0.6, DARK, Math.sin((t - 20) / 10 * Math.PI) * 9, 1 - (t - 20) / 12);
    piece(hop[0], hop[1], LIGHT, lift);
    if (t >= 20 && t < 28) {
      const d = t - 20;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        part(() => { px(mid[0] + a * (3 + d), mid[1] + b * (3 + d * 0.7), "#ffffff"); px(mid[0] + a * (4 + d), mid[1] + b * (4 + d * 0.7), "#ffe66d"); }, "#8a3d12");
      }
    }
    const h = node(3, 1);
    star(h[0] + 5, h[1] - 7, 3.4 * pulse(t, 21, 25, 28, 33));
    star(from[0] - 4, from[1] - 7, 3 * pulse(t, 0, 3, 5, 9));
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_alquerque_board_16bit;
},
function(){
const appl_electric_bath_heater_bar_16bit = (() => {
  // 浴槽の水を温め直す投げ込み湯沸かし棒　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function bar(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const PLAS = ["#8890b0", "#b5bdd6", "#dde3f2", "#f5f7ff", "#ffffff"];
  const STEEL = ["#3f455e", "#656e8a", "#939dB8", "#c3ccde", "#eef3fb"];
  const HOT = ["#a82818", "#e0521c", "#ff8a24", "#ffc04a"];
  const CORD = ["#20303c", "#344a5a", "#4f6b7c", "#7a99a8"];

  function bubble(x, y, r) {
    if (r < 1.5) {
      part(() => { rect(x, y, 2, 2, "#d8f4ff"); px(x, y, "#ffffff"); }, "#3f7fb4");
      return;
    }
    part(() => oval(x, y, r, r, (i, j) => {
      const d = Math.hypot(i - x, j - y);
      return d > r - 0.9 ? (i + j > x + y ? "#8fd0f0" : "#e4f8ff") : null;
    }), "#3f7fb4");
    px(x - 1, y - 1, "#ffffff");
  }
  function art(t) {
    // 奥の泡
    for (let i = 0; i < 5; i++) {
      const a = (t + i * 19) % 48;
      bubble(Math.round((i % 2 ? 46 : 20) + Math.sin(a / 5 + i) * 2), Math.round(59 - a * 0.85), a < 16 ? 1 : 2);
    }
    // コード
    part(() => {
      const s = Math.round(wave(t, 48));
      const p = [[34, 10], [33, 5], [27, 3], [19, 4], [13 + s, 9], [11 + s, 17], [8, 23], [7, 30]];
      for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 1.3, 1.3, CORD);
    }, "#0e1620");
    part(() => { rect(5, 30, 6, 6, tube(4, 11, PLAS)); rect(6, 36, 1, 3, STEEL[3]); rect(9, 36, 1, 3, STEEL[3]); }, "#232840");
    // 首
    part(() => poly([[31, 24], [39, 24], [38, 30], [32, 30]], tube(30, 41, STEEL)));
    // 発熱管（U字）
    part(() => {
      rect(30, 29, 3, 24, bar(0, 90, HOT, 1));
      rect(37, 29, 3, 24, bar(0, 90, HOT, 1));
      for (let x = 30; x <= 39; x++) {
        const dy = Math.round(Math.sqrt(Math.max(0, 25 - (x - 34.5) ** 2)) * 0.8);
        rect(x, 51, 1, dy, HOT[1]);
      }
      for (let y = 30; y < 53; y++) {
        const c = (y - t + 96) % 8 < 3 ? HOT[3] : HOT[2];
        px(30, y, c); px(37, y, c);
      }
    }, "#4a100c");
    // 保護カバー
    part(() => {
      for (const x of [25, 29, 34, 40, 44]) {
        const inset = x === 25 || x === 44 ? 3 : 0;
        cap(x, 31 + inset, x, 56 - inset, 0.8, 0.8, x === 34 ? STEEL[2] : STEEL);
        line(x, 31 + inset, x, 56 - inset, x < 34 ? STEEL[4] : x === 34 ? STEEL[3] : STEEL[2]);
      }
      for (const [y, w] of [[30, 8], [42, 11], [57, 9]]) {
        for (let x = 34.5 - w; x <= 34.5 + w; x++) {
          const k = Math.sqrt(Math.max(0, 1 - ((x - 34.5) / w) ** 2));
          const c = pick(STEEL, 0.85 - (x - 34.5 + w) / (w * 3), Math.round(x), y, 0.8);
          px(x, y + Math.round(k * 2), c); px(x, y + Math.round(k * 2) + 1, STEEL[1]);
        }
      }
    }, "#1c2038");
    part(() => oval(34.5, 60, 4, 1.5, STEEL[2]), "#1c2038");
    // 白いグリップ
    part(() => {
      poly([[28, 9], [41, 9], [44, 12], [43, 20], [46, 24], [44, 27], [25, 27], [23, 24], [26, 20], [25, 12]], tube(23, 48, PLAS, 0.5));
    }, "#232840");
    part(() => rect(30, 8, 9, 2, tube(29, 40, CORD)), "#0e1620");
    line(25, 24, 44, 24, "#4a8ac8"); line(25, 25, 44, 25, "#2f66a0");
    for (const y of [13, 15, 17]) { line(27, y, 29, y, PLAS[0]); line(27, y + 1, 29, y + 1, PLAS[4]); }
    // 赤い電源灯
    const on = wave(t, 24) > -0.3;
    part(() => oval(36, 16, 3, 3, ball(36, 16, 3.5, 3.5, on ? ["#d01828", "#ff3a3a", "#ff7a66", "#ffc8b8"] : ["#6a1020", "#961828", "#bc2834", "#e05050"])), "#232840");
    px(35, 15, "#ffffff");
    if (on) for (const [x, y] of [[36, 11], [31, 16], [41, 16], [36, 21]]) px(x, y, "#ff9a90");
    // 手前の泡
    for (let i = 0; i < 7; i++) {
      const a = (t + i * 7) % 48;
      const side = i % 2 ? 1 : -1;
      const x = Math.round(34.5 + side * (12 + (i % 3) * 3 + a * 0.06) + Math.sin(a / 4 + i) * 1.5);
      bubble(x, Math.round(58 - a * 0.7), a < 10 ? 1 : a < 30 ? 2 : 2.6 - (i % 2));
    }
    star(53, 14, 3.4 * pulse(t, 14, 19, 22, 29), "#bfe8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return appl_electric_bath_heater_bar_16bit;
},
function(){
const stat_arch_lever_binder_16bit = (() => {
  // 金属のアーチ金具が開く厚手レバーファイル　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const GRN = ["#0c2a22", "#124034", "#1b5a46", "#27785a", "#449a72"];
  const STEEL = ["#3f455e", "#656e8a", "#98a2bc", "#ccd5e6", "#f6faff"];
  const REDS = ["#7a1224", "#b01c2c", "#e03a36", "#ff7460", "#ffc0a8"];
  const PAGE = ["#b8b4c4", "#dcd8e2", "#f4f2f6", "#ffffff"];

  function tubeline(p, r) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, STEEL);
  }
  function arch(ox, oy, open) {
    // 固定の支柱と、開く側の半円
    part(() => {
      const fixed = [[25 + ox, 46 + oy], [25 + ox, 28 + oy], [27 + ox, 23 + oy], [31 + ox, 20 + oy], [34 + ox, 20 + oy]];
      tubeline(fixed, 1.4);
    }, "#191c30");
    part(() => {
      const a = open * 0.55, cx = 43 + ox, cy = 46 + oy;
      const pts = [[34, 20], [38, 21], [41, 24], [43, 29], [43, 46]].map(([x, y]) => {
        const dx = x + ox - cx, dy = y + oy - cy;
        return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
      });
      tubeline(pts, 1.4);
    }, "#191c30");
  }
  function art(t) {
    const k = pulse(t, 8, 18, 30, 40);
    const open = k * k * (3 - 2 * k);
    // 立てた表紙と背
    part(() => poly([[10, 10], [33, 4], [33, 39], [10, 50]], (x, y) => pick(GRN, 0.8 - (x - 10) / 60 - (y - 4) / 130, x, y, 1)), "#06140f");
    part(() => poly([[5, 13], [10, 10], [10, 50], [5, 55]], tube(3, 13, GRN)), "#06140f");
    path([[13, 13], [30, 8], [30, 36], [13, 44], [13, 13]], GRN[4]);
    part(() => poly([[6, 22], [9, 20], [9, 40], [6, 42]], PAGE[2]), "#06140f");
    oval(7, 46, 1.4, 1.6, STEEL[3]); px(7, 46, K);
    // 寝かせた表紙
    part(() => {
      poly([[10, 50], [33, 39], [63, 46], [42, 60]], (x, y) => pick(GRN, 0.9 - (x + y - 60) / 90, x, y, 1));
      poly([[10, 50], [42, 60], [42, 63], [10, 53]], GRN[1]);
      poly([[42, 60], [63, 46], [63, 49], [42, 63]], GRN[0]);
      poly([[5, 55], [10, 50], [10, 53]], GRN[2]);
    }, "#06140f");
    line(11, 50, 42, 60, GRN[4]);
    // 紙の束
    part(() => {
      poly([[30, 49], [46, 43], [59, 47], [43, 56]], PAGE[2]);
      poly([[30, 49], [43, 56], [43, 58], [30, 51]], PAGE[1]);
      poly([[43, 56], [59, 47], [59, 49], [43, 58]], PAGE[0]);
    }, "#2a2440");
    for (let i = 0; i < 3; i++) line(41 + i * 3, 46 + i * 2, 49 + i * 2, 43 + i * 2 + 1, PAGE[0]);
    oval(36, 49, 1, 1, "#6a647c"); oval(42, 53, 1, 1, "#6a647c");
    // 金具の台座
    part(() => {
      poly([[18, 45], [33, 41], [50, 50], [35, 55]], (x, y) => pick(STEEL, 0.85 - (x + y - 62) / 60, x, y, 0.8));
      poly([[18, 45], [35, 55], [35, 57], [18, 47]], STEEL[1]);
    }, "#191c30");
    arch(-4, -2, open);
    arch(5, 5, open);
    for (const [x, y] of [[21, 44], [39, 44], [30, 51], [48, 51]]) {
      part(() => oval(x, y, 2.2, 1.4, ball(x, y, 2.5, 2, STEEL)), "#191c30");
    }
    // 赤いレバー
    const ang = -1.35 + open * 1.45;
    const lx = 50, ly = 48, tx = lx + Math.cos(ang) * 11, ty = ly + Math.sin(ang) * 11;
    part(() => cap(lx, ly, tx, ty, 1.6, 1.6, STEEL), "#191c30");
    part(() => cap(lx + Math.cos(ang) * 6, ly + Math.sin(ang) * 6, tx + Math.cos(ang) * 2, ty + Math.sin(ang) * 2, 3, 3.2, REDS), "#3a0814");
    px(tx - 1, ty - 2, "#ffffff");
    part(() => oval(lx, ly, 2.8, 2.4, ball(lx, ly, 3.5, 3, STEEL)), "#191c30");
    star(31, 16, 4 * pulse(t, 17, 22, 25, 33));
    star(52, 24, 3 * pulse(t, 25, 29, 32, 39), "#bfe8ff");
    star(23, 27, 2.6 * pulse(t, 40, 43, 45, 48), "#ffffff");
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_arch_lever_binder_16bit;
},
function(){
const furn_milk_glass_pendant_lamp_16bit = (() => {
  // ひだ模様の乳白硝子が灯る吊り下げ照明　12fps・48コマ
  const N = 74, OFF = 3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  // 太さの変わる丸棒。左上からの光で塗り分ける
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y, 0.4));
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const MILK = ["#a893a8", "#cdbcc4", "#e8dcd6", "#f8f0e4", "#ffffff"];
  const BRASS = ["#5a3410", "#8f5a18", "#c48a28", "#eeba48", "#ffe58c"];
  const HONEY = ["#e07a14", "#ffa61f", "#ffce3c", "#ffe87c", "#fffbd8"];

  function art(t) {
    const sway = wave(t, 48) * 3.2;
    shear = (y) => Math.round(sway * (y - 3) / 56);
    const glow = wave(t, 24);
    // 灯りの放射
    for (let i = 0; i < 7; i++) {
      const a = 0.25 + i * (Math.PI - 0.5) / 6;
      const r0 = 14 + ((t + i * 4) % 8) * 0.3, len = 3 + (glow > 0 ? 1 : 0) + (i % 2);
      part(() => line(34 + Math.cos(a) * r0 * 1.35, 45 + Math.sin(a) * r0, 34 + Math.cos(a) * (r0 + len) * 1.35, 45 + Math.sin(a) * (r0 + len), i % 2 ? "#ffd44a" : "#fff0a0"), "#9a5a14");
    }
    // 鎖コード
    for (let y = 4; y < 14; y += 4) {
      part(() => { oval(34, y + 1, 1.6, 2.2, (x, yy) => (x === 34 && yy !== y - 1 && yy !== y + 3 ? null : x < 34 ? BRASS[3] : BRASS[2])); }, "#2e1808");
    }
    // 天の金具
    part(() => {
      poly([[30, 14], [38, 14], [41, 19], [27, 19]], tube(26, 43, BRASS));
      cap(27, 20, 41, 20, 1.2, 1.2, tube(26, 43, BRASS));
    }, "#2e1808");
    px(31, 16, "#fff6c8");
    // 電球
    part(() => oval(34, 47, 6.5, 7, (x, y) => {
      const d = Math.hypot(x - 33, y - 48) / 8.5 + glow * 0.07;
      return pick([HONEY[4], HONEY[3], HONEY[2], HONEY[1], HONEY[0]], d, x, y, 0.8);
    }), "#a0500c");
    path([[31, 46], [33, 49], [34, 46], [35, 49], [37, 46]], "#ffffff");
    // 花びら形の笠
    const prof = [[21, 7.5], [24, 12], [28, 16.5], [33, 19], [37, 21], [40, 24], [43, 26]];
    const half = (y) => {
      for (let i = 1; i < prof.length; i++) {
        if (y <= prof[i][0]) return prof[i - 1][1] + (prof[i][1] - prof[i - 1][1]) * (y - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]);
      }
      return 26;
    };
    part(() => {
      for (let x = 8; x <= 60; x++) {
        const hem = 41 + Math.round(Math.abs(Math.sin((x - 8) * Math.PI / 8.6)) * 4);
        for (let y = 21; y <= hem; y++) {
          const w = half(y);
          if (Math.abs(x - 34) > w) continue;
          const q = (x - 34) / (w + 0.5);
          const pleat = Math.cos(Math.asin(Math.max(-1, Math.min(1, q))) * 9);
          let l = 0.68 - q * 0.28 + pleat * 0.24;
          let c = pick(MILK, l, x, y, 0.7);
          const warm = (y - 30) / 14 - Math.abs(q) * 0.5 + glow * 0.08;
          if (warm > 0.15) c = l > 0.72 ? "#fff6cc" : l > 0.45 ? "#ffe29a" : "#f2bc68";
          if (y >= hem - 1) c = y === hem ? "#e8a850" : "#fffdf0";
          px(x, y, c);
        }
      }
    }, "#4a2c3c");
    path([[28, 23], [23, 28], [19, 34]], "#ffffff");
    path([[30, 23], [27, 26]], "#ffffff");
    // ゆれる引き紐
    const s2 = Math.round(wave(t, 24, 1) * 1.5);
    path([[47, 44], [47 + s2, 55]], BRASS[2]);
    part(() => oval(47 + s2, 57, 2, 2.4, ball(47 + s2, 57, 2.5, 3, BRASS)), "#2e1808");
    // ただよう光の粒
    for (let i = 0; i < 5; i++) {
      const a = (t + i * 10) % 48;
      const x = 14 + i * 10 + Math.round(Math.sin(a / 6 + i) * 2), y = 62 - Math.round(a * 0.25);
      if (a > 4 && a < 40) part(() => { px(x, y, "#fff0a0"); if (a > 14 && a < 30) px(x, y - 1, "#ffffff"); }, "#c07818");
    }
    shear = null;
    star(56, 20, 4 * pulse(t, 6, 12, 16, 24));
    star(10, 26, 3 * pulse(t, 28, 33, 37, 45));
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_milk_glass_pendant_lamp_16bit;
},
function(){
const dev_digital_torque_wrench_16bit = (() => {
  // 締め付け力を光で知らせる電子トルクレンチ　12fps・48コマ
  const N = 72, OFF = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const STEEL = ["#3a405a", "#626c88", "#929cb6", "#c3ccde", "#eaf0fa", "#ffffff"];
  const RUBBER = ["#14141e", "#24242f", "#3a3a4a", "#57576c"];
  const BODY = ["#1b2c50", "#294576", "#3b649c", "#5b8cc2"];

  function art(t) {
    const th = 2.36 + wave(t, 24) * 0.055;
    const PX = 47, PY = 20;
    const ax = Math.cos(th), ay = Math.sin(th);
    let nx = ay, ny = -ax;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    const at = (s, d) => [PX + ax * s + nx * d, PY + ay * s + ny * d];
    // 柄の座標 (s: 頭からの距離, d: 左上が負)
    const region = (s0, s1, hw, color) => {
      for (let y = 2; y < 66; y++) {
        for (let x = 2; x < 66; x++) {
          const s = (x - PX) * ax + (y - PY) * ay, d = -((x - PX) * nx + (y - PY) * ny) * -1;
          if (s < s0 || s > s1) continue;
          const w = typeof hw === "function" ? hw(s) : hw;
          if (Math.abs(d) > w) continue;
          px(x, y, color(s, d / w, x, y));
        }
      }
    };
    const metal = (s, q, x, y) => pick(STEEL, Math.max(0, Math.cos((-q + 0.45 - 0.9) * 1.25)) * 0.95, x, y, 0.5);
    const lit = (ramp) => (s, q, x, y) => pick(ramp, Math.max(0, Math.cos((q - 0.45) * 1.2)), x, y, 0.6);
    // 金属の軸
    part(() => region(5, 39, 3.6, lit(STEEL)), "#1a1c2e");
    // 握り
    part(() => region(37, 52, (s) => (s > 49 ? 5.2 - (s - 49) * 0.5 : s < 39 ? 4 : 5.2), lit(RUBBER)), "#0a0a12");
    part(() => region(52, 54.5, 4, lit(STEEL)), "#1a1c2e");
    for (let s = 41; s <= 49; s += 3) {
      for (let d = -3.5; d <= 3.5; d += 0.5) { const [x, y] = at(s, d); px(x, y, d > 0 ? RUBBER[3] : RUBBER[0]); }
    }
    // ラチェット頭
    part(() => {
      oval(PX + 2, PY - 2, 10.5, 10.5, ball(PX + 2, PY - 2, 11.5, 11.5, STEEL, 0.5));
    }, "#1a1c2e");
    oval(PX + 2, PY - 2, 7, 7, STEEL[1]);
    oval(PX + 2, PY - 2, 6, 6, ball(PX + 3, PY - 1, 8, 8, [STEEL[2], STEEL[3], STEEL[4]]));
    part(() => {
      const a = t >= 36 && t < 40 ? 0.35 : 0;
      const c = Math.cos(a), s = Math.sin(a);
      poly([[-3.5, -3.5], [3.5, -3.5], [3.5, 3.5], [-3.5, 3.5]].map(([x, y]) => [PX + 2 + x * c - y * s, PY - 2 + x * s + y * c]), vgrad(PY - 6, PY + 2, [STEEL[1], STEEL[0]]));
    }, "#1a1c2e");
    px(PX, PY - 4, STEEL[4]); px(PX + 1, PY - 4, STEEL[4]);
    // 表示部の箱
    part(() => region(13, 34, (s) => (s < 15 || s > 32 ? 6 : 8), lit(BODY)), "#0c1228");
    // 液晶
    part(() => region(15, 24, 4.6, (s, q) => (q < -0.65 ? "#4f9a7a" : "#9ee8b8")), "#0c1228");
    const lv = t < 12 ? 1 : t < 24 ? 2 : t < 36 ? 3 : t < 46 ? 4 : 0;
    // 液晶内の目盛り
    for (let i = 0; i < 4; i++) {
      for (let d = -2; d <= -2 + i; d++) {
        const [x, y] = at(22.5 - i * 1.9, -d * 1.2 - 0.5);
        if (i < lv) rect(Math.round(x), Math.round(y), 2, 1, "#175040");
      }
    }
    // LED 3灯
    const leds = [["#1c5a2c", "#38e860", "#c8ffd0", 2], ["#6a5410", "#ffd21f", "#fff7b0", 3], ["#661824", "#ff3838", "#ffc0b0", 4]];
    leds.forEach(([off, on, hi, need], i) => {
      const [x, y] = at(32 - i * 3.6, 0);
      const lx = Math.round(x), ly = Math.round(y);
      const active = lv >= need - 1 && (need < 4 || lv >= 3) && (i === 0 ? lv >= 1 : i === 1 ? lv >= 2 : lv >= 4);
      part(() => oval(lx, ly, 2, 2, active ? on : off), "#0c1228");
      px(lx - 1, ly - 1, active ? hi : "#8892b0");
      if (active) for (const [u, v] of [[-4, -4], [-3, -3]]) px(lx + u, ly + v, on);
    });
    // 締結の知らせ
    if (t >= 36 && t < 46) {
      const d = (t - 36) % 5;
      for (const a of [-2.6, -1.9, -1.2, -0.5, 0.2]) {
        part(() => line(PX + 2 + Math.cos(a) * (12 + d * 0.6), PY - 2 + Math.sin(a) * (12 + d * 0.6), PX + 2 + Math.cos(a) * (14 + d * 0.6), PY - 2 + Math.sin(a) * (14 + d * 0.6), "#fff06a"), "#a04810");
      }
    }
    star(13, 20, 4 * pulse(t, 12, 17, 20, 27), "#bfe8ff");
    star(48, 52, 3.4 * pulse(t, 26, 31, 34, 41));
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_digital_torque_wrench_16bit;
},
function(){
const street_city_bottle_reverse_kiosk_16bit = (() => {
  // 空き瓶を入れると音が鳴る街角の回収機　12fps・48コマ
  const N = 68, OFF = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const CC = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, shear = null;

  function col(h) {
    let v = CC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = CC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (shear) x += shear(y);
    x += OFF; y += OFF;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = e ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // ramp は暗い順。d はディザの強さ
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function bar(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const GRN = ["#0f4a34", "#177048", "#22985a", "#46c272", "#96e89c"];
  const WHT = ["#9aa0bc", "#c2c8dc", "#e6eaf4", "#ffffff"];
  const BOT = ["#0e5a3a", "#1a8a50", "#38b86a", "#86e49a", "#e0ffe0"];

  function bottle(x, y, s, clipX) {
    const P = (u, v) => [x + u * s, y + v * s];
    const keep = (ramp) => (i, j) => (i >= clipX ? ramp(i, j) : null);
    part(() => {
      // 口 → 首 → 胴（左向き）
      poly([P(0, -2.5), P(3, -2.5), P(3, 2.5), P(0, 2.5)], keep(() => "#ffd23a"));
      poly([P(3, -2), P(7, -2), P(10, -5), P(21, -5), P(22, -3), P(22, 3), P(21, 5), P(10, 5), P(7, 2), P(3, 2)], keep(bar(y - 6 * s, y + 6 * s, BOT)));
    }, "#06281c");
    part(() => poly([P(13, -4), P(18, -4), P(18, 4), P(13, 4)], keep(bar(y - 6 * s, y + 6 * s, ["#b0a890", "#ded8c0", "#fffbe8"]))), null);
    for (let i = 9; i < 21; i++) if (x + i * s >= clipX) px(x + i * s, y - 3 * s, i > 12 && i < 19 ? "#ffffff" : BOT[4]);
  }
  function art(t) {
    const done = t >= 26 && t < 42;
    // 台座と筐体の側面
    part(() => poly([[44, 12], [50, 8], [50, 56], [44, 60]], vgrad(8, 60, [GRN[1], GRN[0]])), "#062418");
    part(() => poly([[8, 12], [14, 8], [50, 8], [44, 12]], GRN[3]), "#062418");
    part(() => poly([[8, 12], [44, 12], [44, 60], [8, 60]], tube(4, 52, WHT, 0.5)), "#1c2440");
    part(() => { rect(10, 60, 5, 3, "#4a526c"); rect(37, 60, 5, 3, "#4a526c"); }, "#1c2440");
    // 上部の緑看板
    rect(9, 13, 35, 12, bar(2, 46, GRN));
    line(9, 25, 43, 25, GRN[0]);
    // 循環の矢印マーク
    for (let i = 0; i < 3; i++) {
      const a0 = i * 2.094 + t * Math.PI / 72;
      for (let a = a0; a < a0 + 1.45; a += 0.18) {
        const x = 19 + Math.cos(a) * 4.2, y = 18.5 + Math.sin(a) * 4.2;
        rect(Math.round(x), Math.round(y), 2, 2, "#ffffff");
      }
      const e = a0 + 1.6;
      px(19.5 + Math.cos(e) * 3, 19 + Math.sin(e) * 3, "#ffffff");
      px(19.5 + Math.cos(e) * 6, 19 + Math.sin(e) * 6, "#ffffff");
      px(19.5 + Math.cos(e) * 4.5, 19 + Math.sin(e) * 4.5, "#ffffff");
    }
    // 完了ランプ
    part(() => oval(35, 19, 4, 4, ball(35, 19, 4.5, 4.5, done ? ["#20c048", "#52f070", "#b0ffb8", "#ffffff"] : ["#0c3c28", "#155a38", "#22784a", "#4aa870"])), "#062418");
    px(33, 17, "#ffffff");
    // 投入口
    part(() => oval(24, 37, 10, 10, ball(24, 37, 11, 11, ["#6a7290", "#9ca4c0", "#cdd4e6", "#ffffff"])), "#1c2440");
    oval(24, 37, 7.5, 7.5, "#141a2c");
    oval(25, 38, 5.5, 5.5, "#070a16");
    if (t >= 8 && t < 28) for (let a = 2.4; a < 4.4; a += 0.2) px(24 + Math.cos(a) * 6.5, 37 + Math.sin(a) * 6.5, "#62f088");
    // 受け口と格子
    part(() => { rect(14, 50, 24, 7, vgrad(50, 56, [GRN[2], GRN[1]])); }, "#062418");
    for (let x = 17; x <= 34; x += 4) rect(x, 52, 2, 3, "#0a2e20");
    line(14, 50, 37, 50, GRN[4]);
    // ビン
    if (t < 26) {
      const u = t < 8 ? 0 : (t - 8) / 18;
      const bx = 38 - u * u * 36;
      bottle(Math.round(bx), 37 + Math.round(t < 8 ? wave(t, 8) : 0), 1 - u * 0.12, t < 6 ? 0 : 23);
    } else if (t >= 40) {
      const k = (t - 39) / 9;
      bottle(Math.round(38 + (1 - k) * 8), 37, 0.55 + 0.45 * Math.min(1, k), 0);
    }
    // 吸い込みの風
    if (t >= 10 && t < 26) {
      for (const [dy, o] of [[-9, 0], [9, 3]]) {
        const x = 52 - ((t * 3 + o) % 18);
        part(() => line(x, 37 + dy, x + 5, 37 + dy, "#d8fff0"), "#2a9a6a");
      }
    }
    if (done) {
      star(35, 19, 6 * pulse(t, 25, 29, 33, 42), "#b0ff9a", "#1a7a40");
      star(55, 22, 4 * pulse(t, 29, 33, 36, 42), "#ffe66d");
      star(53, 50, 3 * pulse(t, 32, 35, 37, 42), "#b0ff9a", "#1a7a40");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    shear = null;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_city_bottle_reverse_kiosk_16bit;
}
]);
