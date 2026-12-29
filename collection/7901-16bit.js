window.pixelBatch("7901-16bit",[
function(){
const peak_flow_meter_16bit = (() => {
  // ピークフロー計　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }

  const art = (t) => {
    const body = R("#8d8fb0 #b9bdd4 #dde2ee #f2f4fa #fffefd");
    const blue = R("#23456e #35699a #4f95c4 #87c4e6 #cdeeff");
    let p = 0;
    if (t >= 6 && t < 12) p = 1 - Math.pow(1 - (t - 6) / 6, 3);
    else if (t >= 12 && t < 30) p = 1 + 0.08 * Math.exp(-(t - 12) / 3) * Math.sin((t - 12) * 1.4);
    else if (t >= 30 && t < 45) { const u = (t - 30) / 15; p = 1 - u * u * (3 - 2 * u); }
    const bob = t >= 6 && t < 10 ? 1 : 0;
    // 下の握り手
    part(() => { rr(27, 44 + bob, 15, 17, 4, tube(27, 42, blue)); });
    for (let k = 0; k < 3; k++) { rect(29, 49 + bob + k * 3, 11, 1, blue[1]); rect(29, 50 + bob + k * 3, 9, 1, blue[3]); }
    // 吹き口
    part(() => { rr(6, 29 + bob, 11, 13, 2, htube(29, 42, blue)); });
    rect(7, 31 + bob, 2, 9, blue[0]); rect(9, 31 + bob, 1, 9, blue[3]);
    part(() => { rect(14, 26 + bob, 4, 19, htube(26, 45, blue)); });
    // 本体
    part(() => { rr(18, 22 + bob, 43, 25, 7, htube(22, 47, body)); });
    part(() => { rr(57, 24 + bob, 6, 21, 3, htube(24, 45, blue)); });
    for (let k = 0; k < 4; k++) rect(59, 29 + bob + k * 4, 2, 2, blue[0]);
    // 目盛り窓
    part(() => { rr(21, 27 + bob, 34, 15, 2, rgb("#e9ecf6")); });
    rect(23, 34 + bob, 10, 6, rgb("#e8455a")); rect(33, 34 + bob, 10, 6, rgb("#ffcb3d")); rect(43, 34 + bob, 10, 6, rgb("#3fbf6a"));
    rect(23, 34 + bob, 10, 2, rgb("#ff8a8f")); rect(33, 34 + bob, 10, 2, rgb("#ffe58a")); rect(43, 34 + bob, 10, 2, rgb("#8ae59b"));
    for (let k = 0; k <= 15; k++) rect(23 + k * 2, 30 + bob + (k % 5 ? 1 : 0), 1, k % 5 ? 2 : 3, rgb("#59587b"));
    // 赤い指標ピン
    const x = Math.round(25 + 27 * p);
    rect(x - 1, 33 + bob, 3, 8, K);
    part(() => { poly([[x - 4, 17 + bob], [x + 4, 17 + bob], [x + 4, 21 + bob], [x, 27 + bob], [x - 4, 21 + bob]], rgb("#e82f46")); rect(x, 27 + bob, 1, 13, rgb("#e82f46")); });
    rect(x - 2, 18 + bob, 3, 2, rgb("#ff9ca0"));
    rect(24, 24 + bob, 28, 1, W);
    // 息
    if (t >= 3 && t < 18) {
      const q = (t - 3) / 15;
      part(() => { oval(7 + q * 5, 22 - q * 9, 2.5 - q, 2.5 - q, rgb("#d9f4ff")); }, blue[2]);
      part(() => { oval(8 + q * 3, 50 + q * 8, 2.5 - q, 2.5 - q, rgb("#d9f4ff")); }, blue[2]);
    }
    if (t >= 13 && t < 27) { const r = 4 * pulse(t, 12, 16, 20, 27); star(59, 13, r, rgb("#ffe45c")); }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return peak_flow_meter_16bit;
},
function(){
const toy_cloth_activity_cube_16bit = (() => {
  // 布の知育キューブ　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
    const red = R("#8e1f3c #c42f48 #ea4b55 #ff7a6e #ffa892");
    const yel = R("#b96a1c #e39a26 #ffc437 #ffe066 #fff3ae");
    const blu = R("#232f7a #2f4bb0 #3f73dc #62a2f5 #a4d2ff");
    const s = Math.round(3 * Math.max(0, wave(t, 24)));
    const squash = wave(t, 24) < -0.4 ? 2 : 0;
    const x0 = 13 - squash / 2, x1 = 43 + squash / 2, y1 = 60 - s, y0 = 28 - s + squash;
    const dx = 12, dy = -11;
    const flap = Math.round(2 * wave(t, 12));
    function tag(x, y, vx, vy, col, ph) {
      const f = Math.round(1.6 * wave(t, 16, ph));
      const ex = x + vx + (vy ? f : 0), ey = y + vy + (vx ? f : 0);
      part(() => { line(x, y, ex, ey, rgb(col), 4); });
      px(ex, ey, W); px(ex + 1, ey + 1, W);
    }
    tag(20, y0 - 3, -5, -5, "#48c774", 0);
    tag(38, y0 - 9, 2, -6, "#ff8fc0", 2);
    tag(x0, y0 + 9, -5, 0, "#ffc437", 1);
    tag(x0, y0 + 22, -5, 1, "#9b6bf0", 3);
    tag(x1 + dx - 1, y0 + 4, 4, -1, "#48c774", 4);
    tag(x1 + dx - 1, y0 + 16, 4, 1, "#ff8a3d", 5);
    part(() => { poly([[x0, y0 + 1], [x0 + dx, y0 + dy], [x1 + dx - 1, y0 + dy], [x1, y0 + 1]], vgrad(y0 + dy, y0, [yel[3], yel[3], yel[2]])); });
    part(() => { poly([[x1, y0 + 1], [x1 + dx, y0 + dy + 1], [x1 + dx, y1 + dy - 2], [x1, y1 - 1]], vgrad(y0 - 8, y1, [blu[2], blu[1], blu[1]])); });
    part(() => { rr(x0, y0, x1 - x0 + 1, y1 - y0 + 1, 5, ball(x0 + 13, y0 + 12, 30, 30, red.slice(1))); });
    // 縫い目
    for (let i = x0 + 4; i < x1 - 3; i += 4) { rect(i, y0 + 3, 2, 1, red[4]); rect(i, y1 - 3, 2, 1, red[4]); }
    for (let j = y0 + 4; j < y1 - 4; j += 4) { rect(x0 + 3, j, 1, 2, red[4]); rect(x1 - 3, j, 1, 2, red[4]); }
    // 安全鏡
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    part(() => { oval(mx, my, 11, 11 - squash / 2, ball(mx, my, 12, 12, yel.slice(1))); });
    part(() => { oval(mx, my, 8, 8 - squash / 2, vgrad(my - 8, my + 8, R("#f4fbff #cfe6f5 #9fbcd8 #8aa4c6"))); });
    const g = Math.round(3 * wave(t, 48));
    line(mx - 5 + g, my + 2, mx + 1 + g, my - 5, W, 2); line(mx + g + 1, my + 4, mx + g + 4, my + 1, W);
    // 上面の花アップリケと側面の丸
    const tx = (x0 + x1) / 2 + 6, ty = y0 - 5;
    part(() => { oval(tx - 4, ty, 3, 2, rgb("#ff8fc0")); oval(tx + 4, ty, 3, 2, rgb("#ff8fc0")); oval(tx, ty - 2, 3, 1.5, rgb("#ff8fc0")); oval(tx, ty + 2, 3, 1.5, rgb("#ff8fc0")); });
    oval(tx, ty, 2, 1.5, W);
    part(() => { poly([[x1 + 6, y0 + 3], [x1 + 10, y0 + 13], [x1 + 3, y0 + 15]], rgb("#7ee08a")); });
    part(() => { oval(x1 + 6, y1 - 14 , 3, 4, rgb("#ffe066")); });
    tag(24, y1, -1 + flap / 2, 4, "#3f73dc", 2);
    tag(x0 + 4, y0, -4, -4, "#62e0e0", 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_cloth_activity_cube_16bit;
},
function(){
const canoe_polo_helmet_16bit = (() => {
  // カヌーポロヘルメット　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
    const blue = R("#14225c #1d3a94 #2560cc #3b8cf0 #6fbcff #c8eaff");
    const ox = Math.round(wave(t, 48)) - 2, oy = Math.round(wave(t, 24));
    // あごひも
    part(() => { path([[18 + ox, 44 + oy], [27 + ox, 56 + oy], [42 + ox, 55 + oy], [48 + ox, 50 + oy]], rgb("#3a3550"), 3); });
    part(() => { rr(32 + ox, 54 + oy, 8, 5, 2, rgb("#59587b")); });
    // 殻
    part(() => {
      const c = ball(30 + ox, 28 + oy, 28, 26, blue);
      poly([[8, 34], [8, 26], [11, 18], [17, 12], [25, 9], [35, 9], [43, 12], [49, 18], [52, 26], [53, 31], [42, 32], [37, 37], [36, 47], [31, 50], [27, 44], [20, 44], [12, 42]].map(q => [q[0] + ox, q[1] + oy]), c);
    });
    // 通気孔
    for (const v of [[17, 20, 6], [27, 15, 7], [39, 17, 5]]) {
      line(v[0] + ox, v[1] + oy + 3, v[0] + v[2] + ox, v[1] + oy, K, 2);
      line(v[0] + ox + 1, v[1] + oy + 5, v[0] + v[2] + ox + 1, v[1] + oy + 2, blue[4]);
    }
    arc(30 + ox, 30 + oy, 18, 17, 3.5, 4.3, blue[5], 2);
    path([[9 + ox, 33 + oy], [22 + ox, 30 + oy], [40 + ox, 29 + oy], [51 + ox, 28 + oy]], W, 2);
    path([[9 + ox, 35 + oy], [22 + ox, 32 + oy], [40 + ox, 31 + oy], [51 + ox, 30 + oy]], blue[1]);
    // 耳当て
    part(() => { oval(26 + ox, 39 + oy, 7, 8, ball(24 + ox, 36 + oy, 10, 10, blue.slice(1))); });
    part(() => { oval(26 + ox, 39 + oy, 2, 3, K); });
    for (const q of [[22, 39], [30, 39], [26, 34], [26, 44]]) px(q[0] + ox, q[1] + oy, blue[0]);
    // 顔面ガード
    const wire = R("#8a90ae #c8cfe0 #fffefd");
    const bars = [
      [[44, 31], [55, 33], [60, 38]],
      [[38, 40], [51, 42], [61, 41]],
      [[35, 47], [48, 51], [59, 47]],
      [[44, 30], [50, 40], [49, 52]],
      [[52, 30], [59, 39], [57, 50]],
      [[36, 48], [44, 54], [52, 53], [58, 49], [62, 40], [58, 32], [51, 29]]
    ];
    for (const b of bars) part(() => { path(b.map(q => [q[0] + ox, q[1] + oy]), vgrad(29, 55, [wire[2], wire[2], wire[1]], 0), 2); });
    part(() => { oval(46 + ox, 31 + oy, 2, 2, ball(45 + ox, 30 + oy, 3, 3, wire)); });
    part(() => { oval(36 + ox, 46 + oy, 2, 2, ball(35 + ox, 45 + oy, 3, 3, wire)); });
    // 水しぶき
    const drop = rgb("#9fe6ff");
    for (const d of [[14, 16, -0.8, -0.8, 0], [43, 12, 0.6, -0.8, 16], [11, 41, -0.4, 0.8, 32], [54, 25, 0.7, -0.8, 8], [53, 52, 0.6, 0.6, 24], [28, 10, -0.3, -0.6, 38]]) {
      const q = ((t + d[4]) % 24) / 24;
      if (q > 0.8) continue;
      const x = d[0] + d[2] * q * 7, y = d[1] + d[3] * q * 7 + q * q * 5;
      part(() => { oval(x, y, q < 0.5 ? 1.5 : 1, q < 0.5 ? 1.5 : 1, drop); }, blue[2]);
      px(x, y - 1, W);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return canoe_polo_helmet_16bit;
},
function(){
const ski_bib_salopette_16bit = (() => {
  // スキー用サロペット　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // 描き終えた画素を明るく（k>0）または指定色へ寄せる
  function lighten(x, y, k, to = W) {
    x = Math.round(x); y = Math.round(y);
    const i = y * N + x, v = main[i];
    if (!v || v === K) return;
    let o = 0xff000000;
    for (let s = 0; s < 24; s += 8) {
      const a = (v >>> s) & 255, b = (to >>> s) & 255;
      o |= Math.round(a + (b - a) * k) << s;
    }
    main[i] = o >>> 0;
  }

  const art = (t) => {
    const tq = R("#0b4f68 #0f7d94 #16b0bd #3fd8d4 #9ff5ea");
    const wh = R("#9aa6c8 #c9d4ea #eef4ff #fffefd");
    const bk = R("#1d1a2e #34304a #55516f #8480a0");
    const sw = Math.round(wave(t, 48));
    // 肩ひも
    for (const side of [-1, 1]) {
      part(() => { path([[34 + side * 9, 26], [34 + side * 13 + sw, 13], [34 + side * 9 + sw, 8], [34 + side * 5 + sw, 10]], bk[1], 3); });
      path([[34 + side * 9 - 1, 24], [34 + side * 13 - 1 + sw, 13], [34 + side * 9 + sw, 9]], bk[3]);
    }
    // 脚
    part(() => { poly([[18, 33], [33, 33], [33, 43], [30, 59], [17, 59], [16, 45]], tube(14, 36, tq)); });
    part(() => { poly([[35, 33], [50, 33], [52, 45], [51, 59], [38, 59], [35, 43]], tube(32, 55, tq)); });
    rect(32, 35, 4, 9, tq[1]);
    // 膝あてと裾
    part(() => { rr(19, 44, 10, 8, 3, tube(19, 29, wh)); });
    part(() => { rr(39, 44, 10, 8, 3, tube(39, 49, wh)); });
    part(() => { rr(16, 57, 15, 6, 2, tube(16, 31, bk)); });
    part(() => { rr(37, 57, 15, 6, 2, tube(37, 52, bk)); });
    rect(18, 57, 11, 1, rgb("#ff9c32")); rect(39, 57, 11, 1, rgb("#ff9c32"));
    // 胸当てと腰
    part(() => { poly([[24, 19], [44, 19], [46, 30], [51, 32], [51, 38], [17, 38], [17, 32], [22, 30]], ball(28, 24, 28, 24, tq)); });
    poly([[18, 33], [23, 31], [22, 37], [18, 37]], wh[1]); poly([[45, 31], [50, 33], [50, 37], [46, 37]], wh[0]);
    rect(19, 36, 31, 2, bk[1]); rect(19, 36, 31, 1, bk[2]);
    part(() => { rr(31, 35, 7, 4, 1, rgb("#d8dcea")); });
    rect(33, 36, 3, 2, bk[1]);
    rect(24, 20, 21, 2, wh[3]); rect(24, 22, 21, 1, wh[1]);
    part(() => { rr(27, 25, 15, 8, 2, tube(27, 42, tq)); });
    rect(29, 27, 11, 1, bk[1]); rect(38, 27, 2, 3, rgb("#ff9c32"));
    line(34, 33, 34, 45, bk[2]); rect(33, 34, 1, 2, W);
    for (const side of [-1, 1]) {
      part(() => { rr(33 + side * 9 - 1, 21, 5, 5, 1, rgb("#c8cfe0")); });
      rect(33 + side * 9, 22, 3, 2, bk[1]);
    }
    // 生地の光
    const gx = (t * 3) % 96;
    for (let y = 19; y < 57; y++) for (let k = 0; k < 3; k++) lighten(gx - 24 + (58 - y) / 2 + k, y, 0.3);
    // 雪の結晶
    for (const f of [[12, 14, 0], [55, 18, 14], [11, 34, 28], [56, 36, 40], [52, 9, 24]]) {
      const q = ((t + f[2]) % 48) / 48;
      const x = Math.round(f[0] + 2 * wave(t + f[2], 24)), y = Math.round(f[1] + q * 16);
      const r = q < 0.12 || q > 0.85 ? 1 : 2;
      part(() => {
        for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
        if (r > 1) { px(x - 1, y - 1, wh[1]); px(x + 1, y - 1, wh[1]); px(x - 1, y + 1, wh[1]); px(x + 1, y + 1, wh[1]); }
      }, tq[1]);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ski_bib_salopette_16bit;
},
function(){
const cucumber_lime_tonic_16bit = (() => {
  // きゅうりライムトニック　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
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
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }

  const art = (t) => {
    const water = R("#7fbfb4 #a3dccb #c2eeda #ddf8e8");
    const cu = R("#2c6b2e #4c9a37 #8fce4f #d3f08f #eefcc4");
    const lime = R("#3d7d20 #6cb52b #a9dc3c #e4f788");
    // グラス
    part(() => { poly([[17, 13], [50, 13], [46, 58], [43, 61], [24, 61], [21, 58]], rgb("#e4f7fb")); });
    poly([[19, 20], [48, 20], [45, 56], [42, 57], [25, 57], [22, 56]], vgrad(20, 57, [water[3], water[2], water[2], water[1], water[0]]));
    rect(19, 20, 30, 1, W);
    // きゅうりのリボン
    const ribbon = [];
    for (let y = 17; y <= 54; y++) ribbon.push([33 + Math.sin(y * 0.27 - t * Math.PI / 24) * 8, y]);
    part(() => { for (const q of ribbon) { const w = 3 + Math.round(2 * Math.abs(Math.cos(q[1] * 0.27 - t * Math.PI / 24))); rect(Math.round(q[0]) - w, q[1], w * 2 + 1, 1, cu[3]); } }, cu[0]);
    for (const q of ribbon) {
      const x = Math.round(q[0]), w = 3 + Math.round(2 * Math.abs(Math.cos(q[1] * 0.27 - t * Math.PI / 24)));
      rect(x - w, q[1], 2, 1, cu[1]); rect(x + w - 1, q[1], 2, 1, cu[2]);
      if (q[1] % 4 === 0) { px(x - 1, q[1], cu[2]); px(x + 1, q[1] + 1, cu[4]); }
    }
    // 氷
    for (const ice of [[21, 23, 0], [35, 33, 2], [23, 43, 4]]) {
      const y = ice[1] + Math.round(1.5 * wave(t, 24, ice[2])), x = ice[0];
      part(() => { rr(x, y, 11, 10, 3, vgrad(y, y + 10, R("#f4ffff #d4f4f4 #a8dde4"))); }, rgb("#4f98a8"));
      line(x + 2, y + 2, x + 6, y + 2, W); line(x + 2, y + 2, x + 2, y + 6, W);
      line(x + 4, y + 7, x + 8, y + 4, rgb("#8ccbd6"));
    }
    // 泡
    for (let k = 0; k < 12; k++) {
      const q = ((t * (k % 3 + 1) / 48) + k * 0.37) % 1;
      const x = 23 + (k * 17) % 22 + Math.round(wave(t + k * 5, 16)), y = 55 - q * 33;
      px(x, y, W);
      if (k % 3 === 0) { px(x + 1, y, W); px(x, y - 1, W); px(x + 1, y - 1, rgb("#5fae9e")); }
    }
    // 硝子の反射と底
    line(22, 17, 25, 53, W, 2); line(45, 24, 43, 46, W);
    rect(24, 58, 20, 2, rgb("#b9e4ee")); rect(26, 58, 8, 1, W);
    rect(17, 13, 34, 1, W); rect(18, 15, 32, 1, rgb("#9fd0dc"));
    // ライム輪切り
    const lx = 49, ly = 15 + Math.round(0.7 * wave(t, 24));
    part(() => { oval(lx, ly, 11, 11, ball(lx, ly, 13, 13, lime)); });
    oval(lx, ly, 8, 8, rgb("#f4fccf")); oval(lx, ly, 7, 7, lime[2]);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; line(lx, ly, lx + Math.cos(a) * 7, ly + Math.sin(a) * 7, rgb("#f4fccf")); px(lx + Math.cos(a + 0.4) * 4, ly + Math.sin(a + 0.4) * 4, lime[3]); }
    oval(lx, ly, 1, 1, rgb("#f4fccf"));
    star(10, 24, 4 * pulse(t, 2, 8, 12, 20), rgb("#e9ffb0"), lime[0]);
    star(55, 43, 3 * pulse(t, 24, 30, 34, 42), W, rgb("#4f98a8"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cucumber_lime_tonic_16bit;
},
function(){
const tin_shadow_box_moon_16bit = (() => {
  // 月と星の切り絵灯箱　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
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
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }

  const art = (t) => {
    const g = 0.5 + 0.5 * wave(t, 48, -1.57);
    const wood = R("#12183a #1d2858 #2c3d7c #44599e #6c82c0");
    part(() => { rr(7, 7, 54, 54, 4, ball(24, 20, 56, 56, wood.slice(1))); });
    rect(10, 9, 46, 1, wood[4]); rect(9, 11, 1, 44, wood[4]);
    for (const q of [[10, 10], [56, 10], [10, 56], [56, 56]]) { rect(q[0], q[1], 2, 2, rgb("#ffcf6a")); px(q[0], q[1], W); }
    part(() => { rect(13, 13, 42, 42, rgb("#16204a")); });
    // 奥からの光
    const sky = R("#1b2a5e #2b3f7e #4a5c9c #8a7ea6 #d99c84 #ffc979 #ffe9a8");
    rect(14, 14, 40, 40, (x, y) => {
      const d = Math.hypot(x - 36, y - 29);
      return pick(sky, 1.02 + g * 0.2 - d / (25 + g * 8), x, y, 0.9);
    });
    // 星の吊り糸
    for (const s of [[19, 24, 0], [48, 21, 2], [45, 39, 4]]) {
      const sx = s[0] + Math.round(wave(t, 48, s[2])), sy = s[1];
      line(s[0], 14, sx, sy - 3, rgb("#c9a05c"));
      part(() => { rect(sx - 1, sy - 3, 3, 7, rgb("#ffe45c")); rect(sx - 3, sy - 1, 7, 3, rgb("#ffe45c")); }, rgb("#8a4a22"));
      rect(sx - 1, sy - 1, 2, 2, W);
    }
    // 三日月
    const moon = R("#c9781f #efa52e #ffd050 #ffe98a #fffbd8");
    part(() => {
      const cx = 31, cy = 27;
      for (let y = cy - 12; y <= cy + 12; y++) for (let x = cx - 12; x <= cx + 12; x++) {
        if (Math.hypot(x - cx, y - cy) <= 11.4 && Math.hypot(x - cx - 6, y - cy + 4) > 9.6) px(x, y, ball(cx - 2, cy + 1, 13, 13, moon));
      }
    }, rgb("#7a3a20"));
    rect(23, 26, 1, 5, W);
    // 切り絵の雲 三層
    function cloud(list, ramp, base, dx) {
      part(() => {
        for (const c of list) oval(c[0] + dx, c[1], c[2], c[2], vgrad(c[1] - c[2], c[1] + c[2] + 3, ramp));
        rect(14, base, 40, 54 - base, ramp[ramp.length - 1]);
      }, rgb("#27336a"));
    }
    const d = Math.round(1.4 * wave(t, 48));
    cloud([[19, 39, 4], [28, 42, 4], [44, 39, 5], [50, 42, 3]], R("#c3c9ea #9aa3d0 #7c86b8"), 43, d);
    cloud([[22, 45, 4], [34, 46, 5], [47, 46, 4]], R("#e8ebfa #c8cdec #a9b0da"), 47, -d);
    cloud([[17, 51, 3], [26, 50, 4], [41, 52, 4], [50, 50, 3]], R("#fffefd #eef0fc #cfd4f0"), 51, d);
    // 雲がはみ出した分は内枠で整える
    rect(12, 14, 2, 41, wood[0]); rect(54, 14, 2, 41, wood[0]);
    rect(13, 54, 42, 2, wood[3]); rect(13, 12, 42, 2, K);
    line(11, 13, 11, 55, wood[1]); line(56, 13, 56, 55, wood[1]);
    // ガラス面のきらめき
    line(17, 24, 24, 17, rgb("#aebbe8")); px(17, 27, W);
    star(50, 32, 2.6 * pulse(t, 16, 22, 28, 34), W, rgb("#8a4a22"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tin_shadow_box_moon_16bit;
},
function(){
const coconut_coir_fiber_16bit = (() => {
  // 椰子の繊維束　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
    const fib = R("#4a2418 #6e3620 #96502a #bd7436 #dc9c52 #f2c57c");
    const sw = wave(t, 24);
    // 束の下地
    for (const side of [-1, 1]) {
      const b = Math.round(1.5 * wave(t, 24, side > 0 ? 0 : 1.8));
      part(() => {
        poly([[34, 29], [34 + side * 12, 24 + b], [34 + side * 22, 18 + b], [34 + side * 21, 26 + b], [34 + side * 27, 27 + b], [34 + side * 23, 33 + b], [34 + side * 28, 39 + b], [34 + side * 22, 41 + b], [34 + side * 25, 49 + b], [34 + side * 14, 46 + b], [34, 41]],
          ball(30, 28, 34, 24, fib.slice(1, 5)));
      }, fib[0]);
    }
    // 一本ずつの繊維
    for (let i = 0; i < 52; i++) {
      const side = i % 2 ? 1 : -1;
      const u = hash(i, 1), v = hash(i, 2);
      const bend = 1.6 * wave(t, 24, (side > 0 ? 0 : 1.8) + u * 1.2);
      const ex = 34 + side * (19 + v * 9), ey = 15 + u * 39 + bend;
      const mx = 34 + side * (9 + v * 5), my = 33 + (u - 0.5) * 22 + bend * 0.4 + (v - 0.5) * 6;
      const sx = 34 + side * 3, sy = 30 + u * 10;
      const col = fib[1 + Math.floor(hash(i, 3) * 4) + (u < 0.35 ? 1 : 0)];
      const tip = Math.abs(ey - 35) > 11;
      if (tip) part(() => { line(mx, my, ex, ey, col); }, fib[0]);
      else line(mx, my, ex, ey, col);
      line(sx, sy, mx, my, col);
      if (i % 5 === 0) line(sx, sy, mx, my + 1, fib[0]);
    }
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1, y = 22 + hash(i, 7) * 24, x = 34 + side * (7 + hash(i, 8) * 12);
      line(x, y, x + side * 4, y + (y - 35) * 0.18 + sw * 0.6, fib[5]);
    }
    // 結び紐
    const cord = R("#8a6434 #c49a58 #e9cb8a #fff0c4");
    part(() => { rr(28, 25, 13, 20, 4, tube(28, 41, cord)); });
    for (let y = 27; y < 44; y += 3) { line(29, y + 1, 39, y - 1, cord[0]); line(29, y + 2, 39, y, cord[3]); }
    part(() => { path([[34, 40], [30, 49 + sw], [27, 55 + sw]], cord[1], 2); });
    part(() => { path([[35, 40], [40, 48 - sw], [41, 56 - sw]], cord[2], 2); });
    part(() => { oval(34.5, 40, 3.5, 3, ball(33, 39, 5, 4, cord)); });
    // こぼれる繊維くず
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48, x = 15 + k * 13 + wave(t + k * 9, 24) * 2, y = 49 + q * 11;
      part(() => { line(x, y, x + 2, y + (k % 2 ? 1 : -1), fib[4]); }, fib[0]);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return coconut_coir_fiber_16bit;
},
function(){
const rebec_medieval_fiddle_16bit = (() => {
  // 中世の弓楽器レベック　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
    const wood = R("#4a2114 #743618 #a4561f #cc7c2c #eaa847 #ffd27e");
    const eb = R("#24141c #46283a #6c4458");
    // 胴
    part(() => {
      poly([[30, 20], [36, 20], [37, 26], [41, 33], [45, 41], [46, 49], [43, 56], [38, 60], [33, 61], [28, 60], [23, 56], [20, 49], [21, 41], [25, 33], [29, 26]], ball(27, 40, 22, 29, wood));
    });
    path([[26, 34], [23, 41], [22, 49], [25, 55]], wood[5]);
    path([[41, 36], [44, 43], [44, 50], [41, 56]], wood[1]);
    line(30, 57, 33, 58, wood[1]);
    // 指板とネック
    part(() => { poly([[30, 15], [36, 15], [37, 36], [29, 36]], tube(29, 37, eb)); });
    // 糸巻き箱
    part(() => { oval(33, 12, 5, 5, ball(31, 10, 7, 7, wood.slice(1))); });
    for (const q of [[-1, 8], [1, 10], [-1, 13]]) {
      part(() => { line(33 + q[0] * 4, q[1], 33 + q[0] * 9, q[1], wood[4]); oval(33 + q[0] * 10, q[1], 2, 2, ball(32 + q[0] * 10, q[1] - 1, 3, 3, wood.slice(2))); });
    }
    oval(33, 11, 2, 3, eb[0]); px(32, 9, wood[5]);
    // 響き穴
    for (const s of [-1, 1]) { arc(33 + s * 7, 42, 2.5, 5, s > 0 ? -1.6 : 1.6, s > 0 ? 1.6 : 4.7, K, 2); px(33 + s * 7, 36, K); px(33 + s * 7, 48, K); }
    // 緒止め板と駒
    part(() => { poly([[29, 51], [37, 51], [35, 59], [31, 59]], tube(29, 38, eb)); });
    part(() => { rect(27, 47, 13, 2, rgb("#fff0cc")); });
    // 三本の弦
    const move = wave(t, 24);
    for (let k = -1; k <= 1; k++) {
      for (let y = 11; y <= 52; y++) {
        const v = y > 20 && y < 46 && Math.abs(Math.cos(t * Math.PI / 12)) > 0.5 && k === 0 ? Math.round(Math.sin(y * 0.8 + t * 2.2) * 0.6) : 0;
        px(33 + k * 2 + v, y, y < 36 ? rgb("#d8d4e8") : W);
      }
    }
    // 弓（左右に往復）
    const bx = Math.round(move * 7), by = 41 + Math.round(move);
    part(() => { line(14 + bx, by, 53 + bx, by - 2, rgb("#f4f0ff")); });
    part(() => { path([[14 + bx, by], [16 + bx, by - 4], [24 + bx, by - 6], [38 + bx, by - 7], [49 + bx, by - 5], [53 + bx, by - 2]], wood[3], 2); });
    part(() => { rect(12 + bx, by - 2, 4, 4, eb[1]); });
    px(14 + bx, by - 1, W);
    // 音符
    for (const n of [[14, 26, 0, "#ff6f8b"], [53, 24, 24, "#4f95c4"], [52, 52, 12, "#48a868"]]) {
      const q = ((t + n[2]) % 48) / 48;
      if (q > 0.85) continue;
      const x = Math.round(n[0] + wave(t + n[2], 24) * 2), y = Math.round(n[1] - q * 12), c = rgb(n[3]);
      part(() => { oval(x, y, 2, 1.5, c); rect(x + 2, y - 7, 1, 7, c); rect(x + 3, y - 7, 2, 2, c); });
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rebec_medieval_fiddle_16bit;
},
function(){
const animal_sea_bunny_slug_16bit = (() => {
  // ゴマフビロードウミウシ　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
    const fur = R("#8f98c4 #b7bfe0 #dbe0f4 #f1f3fd #fffefd");
    const dark = R("#1c1426 #352a46 #5a4a6c #8a7896");
    const crawl = wave(t, 48), st = Math.round(1.5 * crawl), dx = Math.round(wave(t, 48, -1.2));
    // 影と粘液の跡
    oval(33 + dx, 57, 25 + st, 2, rgb("#8fb4d8"));
    rect(13 + dx, 56, 10, 1, rgb("#d4efff"));
    // 後ろの花えら
    for (let k = 0; k < 6; k++) {
      const a = -2.9 + k * 0.45, r = 10 + Math.round(wave(t, 16, k));
      const x = 15 + dx - st + Math.cos(a) * r, y = 38 + Math.sin(a) * r;
      part(() => { line(15 + dx - st, 39, x, y, fur[3], 3); oval(x, y, 2, 2, ball(x - 1, y - 1, 3, 3, fur.slice(1))); });
      px(x, y, dark[1]); px(x + 1, y - 2, dark[2]);
    }
    // 体
    part(() => {
      const c = ball(29 + dx, 39, 34, 23, fur);
      oval(33 + dx, 45, 22 + st, 11, c);
      oval(42 + dx + st, 41, 14, 13, c);
      oval(22 + dx - st, 44, 12, 11, c);
      for (let k = 0; k < 30; k++) {
        const a = k / 30 * Math.PI * 2;
        const x = 33 + dx + Math.cos(a) * (22 + st), y = 44 + Math.sin(a) * 11 - (Math.cos(a) > 0.3 && Math.sin(a) < 0 ? 4 : 0);
        oval(x, y, 1.5, 1.5, c);
      }
    }, rgb("#4a4470"));
    // ごま模様
    for (const q of [[17, 41], [22, 36], [27, 40], [20, 49], [28, 49], [33, 36], [15, 47], [36, 52], [45, 52], [25, 44], [51, 48], [12, 43], [32, 45], [39, 31], [52, 34], [23, 53]]) {
      const x = q[0] + dx + (q[0] < 33 ? -st : st) / 2;
      rect(Math.round(x), q[1], 2, 2, dark[2]); px(x, q[1], dark[0]);
    }
    for (let k = 0; k < 34; k++) {
      const x = 15 + hash(k, 4) * 37 + dx, y = 37 + hash(k, 5) * 17;
      if (main[Math.round(y) * N + Math.round(x)] !== K) { px(x, y, fur[1]); px(x, y - 1, fur[4]); }
    }
    // 黒い耳の触角
    for (const e of [[37, -1, 0], [50, 1, 2.4]]) {
      const tw = Math.round(2 * wave(t, 24, e[2]) * (0.4 + 0.6 * pulse(t % 24, 2, 6, 14, 20)));
      const bx = e[0] + dx + st, tipx = bx + e[1] * 4 + tw, tipy = 13;
      part(() => {
        const c = tube(bx + e[1] * 2 - 4, bx + e[1] * 2 + 4, dark);
        poly([[bx - 2, 33], [bx + e[1] * 1 - 4 + tw / 2, 24], [tipx - 3, tipy + 3], [tipx, tipy], [tipx + 3, tipy + 3], [bx + e[1] * 1 + 4 + tw / 2, 24], [bx + 3, 33]], c);
      }, rgb("#120b1c"));
      line(tipx - 1, tipy + 4, bx + e[1] * 2 - 1 + tw / 2, 27, dark[3]);
      part(() => { oval(bx, 33, 4, 2, fur[3]); }, fur[0]);
    }
    // 顔
    const blink = t >= 34 && t < 37;
    for (const x of [40, 50]) {
      const X = x + dx + st;
      if (blink) rect(X - 1, 43, 4, 1, K);
      else { rr(X - 1, 40, 4, 5, 1, K); rect(X, 41, 2, 2, W); }
    }
    const pink = rgb("#ffabc0");
    rect(36 + dx + st, 46, 4, 2, pink); rect(53 + dx + st, 45, 3, 2, pink);
    path([[45 + dx + st, 46], [46 + dx + st, 47], [47 + dx + st, 46], [48 + dx + st, 47]], dark[1]);
    // 泡
    for (const b of [[10, 24, 0], [59, 18, 20], [57, 30, 36]]) {
      const q = ((t + b[2]) % 48) / 48, y = Math.round(b[1] - q * 9), x = Math.round(b[0] + wave(t + b[2], 16));
      part(() => { oval(x, y, 1.5, 1.5, rgb("#cdeeff")); }, rgb("#3f73b0"));
      px(x - 1, y - 1, W);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_sea_bunny_slug_16bit;
},
function(){
const food_yakisoba_roll_bun_16bit = (() => {
  // 焼きそばパン　12fps・48コマ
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // 描き終えた画素を明るく（k>0）または指定色へ寄せる
  function lighten(x, y, k, to = W) {
    x = Math.round(x); y = Math.round(y);
    const i = y * N + x, v = main[i];
    if (!v || v === K) return;
    let o = 0xff000000;
    for (let s = 0; s < 24; s += 8) {
      const a = (v >>> s) & 255, b = (to >>> s) & 255;
      o |= Math.round(a + (b - a) * k) << s;
    }
    main[i] = o >>> 0;
  }
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
    const bun = R("#8a3e1a #b4601f #d8862c #efae47 #ffd27a #ffeab0");
    const nood = R("#5a2a14 #8c4a1c #b86e28 #dc9a3e #f4c46a");
    const red = R("#8e1638 #d0264a #ff5c6e #ffa0a4");
    const b = Math.round(0.6 * wave(t, 24));
    // 奥のパン
    part(() => { poly([[6, 40], [8, 32], [13, 27], [22, 26], [44, 24], [54, 24], [60, 28], [63, 36], [55, 45], [13, 45]], ball(27, 33, 34, 18, bun)); });
    poly([[12, 38], [18, 33], [50, 33], [56, 38], [50, 44], [18, 44]], rgb("#ffe6ae"));
    // 焼きそばの山
    part(() => {
      oval(34, 37 + b, 23, 8, nood[1]);
      oval(27, 33 + b, 12, 7, nood[1]); oval(43, 33 + b, 11, 6, nood[1]);
    }, nood[0]);
    for (let k = 0; k < 17; k++) {
      const x0 = 12 + hash(k, 1) * 32, y0 = 29 + hash(k, 2) * 13 + b, ph = hash(k, 3) * 6;
      const q = [];
      for (let i = 0; i <= 12; i++) q.push([x0 + i, y0 + Math.sin(i * 0.55 + ph) * 2.6 + (hash(k, 4) - 0.5) * i * 0.4]);
      part(() => { path(q, nood[2 + (k % 2)], 2); }, nood[0]);
      path(q.slice(2, 9).map(p => [p[0], p[1]]), nood[3 + (k % 2)]);
    }
    // 艶
    const gx = (t * 2) % 72 - 4;
    for (let y = 26; y < 44; y++) for (let k = 0; k < 4; k++) if (((y + k) & 1) === 0 || k > 0 && k < 3) lighten(gx + (44 - y) / 2 + k, y, 0.45, rgb("#fff0b0"));
    // 紅しょうが
    for (const s of [[28, 32, 37, 28], [31, 30, 35, 36], [33, 33, 43, 31], [27, 34, 36, 34], [36, 28, 41, 35], [30, 28, 34, 27]]) {
      part(() => { line(s[0], s[1] + b, s[2], s[3] + b, red[1], 2); }, red[0]);
      line(s[0], s[1] + b, (s[0] + s[2]) / 2, (s[1] + s[3]) / 2 + b, red[2]);
      px(s[0] + 1, s[1] + b, red[3]);
    }
    // 青のり
    for (let k = 0; k < 22; k++) {
      const x = 17 + hash(k, 11) * 34, y = 29 + hash(k, 12) * 11 + b;
      rect(Math.round(x), Math.round(y), k % 3 ? 1 : 2, 1, k % 2 ? rgb("#2f7a34") : rgb("#6cbc45"));
    }
    // 手前のパン（両端が丸くせり上がるコッペ形）
    const crumb = rgb("#fff0c4");
    part(() => {
      poly([[6, 40], [7, 33], [11, 29], [15, 30], [18, 37], [24, 42], [32, 44], [42, 43], [49, 39], [53, 31], [57, 28], [61, 31], [63, 38], [61, 46], [55, 52], [44, 56], [24, 56], [13, 52], [7, 47]], ball(27, 41, 34, 18, bun));
    });
    path([[11, 30], [15, 31], [18, 37], [24, 42], [32, 44], [42, 43], [49, 39], [53, 32], [57, 29]], crumb, 2);
    path([[18, 40], [25, 45], [33, 47], [42, 46], [50, 42]], bun[5]);
    path([[13, 49], [24, 53], [43, 53], [55, 48]], bun[1]);
    path([[9, 34], [11, 32]], bun[5], 2); path([[56, 32], [59, 32]], bun[5], 2);
    rect(17, 48, 7, 2, bun[4]); rect(18, 48, 3, 1, bun[5]);
    for (const q of [[29, 50], [37, 49], [47, 48], [33, 52], [42, 51], [12, 43], [57, 41]]) px(q[0], q[1], bun[1]);
    // 湯気
    for (const s of [[20, 0], [34, 16], [47, 32]]) {
      const q = ((t + s[1]) % 48) / 48;
      if (q > 0.88) continue;
      const y = 23 - q * 11;
      const pts = [];
      for (let i = 0; i < 9; i++) pts.push([s[0] + Math.sin(i * 0.75 + t * Math.PI / 12) * 2.2, y - i]);
      part(() => { path(pts.slice(0, q < 0.15 || q > 0.65 ? 5 : 9), W, q < 0.65 ? 2 : 1); }, rgb("#a8a0c0"));
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_yakisoba_roll_bun_16bit;
}
]);
