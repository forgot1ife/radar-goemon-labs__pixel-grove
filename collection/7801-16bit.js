window.pixelBatch("7801-16bit",[
function(){
const foursquare_court_bounce_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  const RED = ["#8e1c32", "#c32f3b", "#e8483f", "#ff7a5c"];
  const PADS = [
    ["#b52a38", "#e0443e", "#ff8a6c"],
    ["#22539c", "#2f7ad0", "#73bdf4"],
    ["#217a48", "#35a857", "#86dc7c"],
    ["#c98a18", "#f2bc2c", "#ffe57a"]
  ];
  const Q = [
    [[15, 24], [33, 24], [33, 38], [11, 38]],
    [[35, 24], [53, 24], [57, 38], [35, 38]],
    [[35, 40], [57, 40], [61, 54], [35, 54]],
    [[11, 40], [33, 40], [33, 54], [7, 54]]
  ];
  const SPOT = [[23, 32], [45, 32], [48, 48], [20, 48]];
  function art(t) {
    const hop = Math.floor(t / 12), u = (t % 12) / 12;
    part(() => {
      poly([[6, 55], [62, 55], [61, 61], [7, 61]], "#6d5a78");
      rect(8, 56, 53, 1, "#9b8aa8");
      rect(8, 59, 53, 2, "#4d3d5c");
    });
    part(() => poly([[13, 22], [55, 22], [63, 55], [5, 55]], "#f4efe2"));
    for (let i = 0; i < 4; i++) {
      const lit = i === hop && u < 0.34, c = PADS[i];
      poly(Q[i], lit ? c[2] : c[1]);
      line(Q[i][3][0] + 1, Q[i][3][1], Q[i][2][0] - 1, Q[i][2][1], c[0], 1);
      line(Q[i][0][0] + 1, Q[i][0][1], Q[i][1][0] - 1, Q[i][1][1], c[2], 1);
      for (let k = 0; k < 9; k++) px(SPOT[i][0] - 7 + (k * 5) % 15, SPOT[i][1] - 4 + (k * 7) % 9, lit ? W : c[2]);
    }
    const a = SPOT[hop], b = SPOT[(hop + 1) % 4];
    const x = a[0] + (b[0] - a[0]) * u, gy = a[1] + (b[1] - a[1]) * u;
    const h = Math.sin(u * Math.PI) * 15;
    const squash = u === 0 ? 2 : (t % 12 === 1 || t % 12 === 11 ? 1 : 0);
    oval(x, gy + 2, 7 - h / 5, 3 - h / 12, "#4a2b4e");
    const rx = 8 + squash, ry = 8 - squash, cy = gy - 6 - h + squash;
    part(() => {
      oval(x, cy, rx, ry, ball(x, cy, rx, ry, RED));
      arc(x + 1, cy, rx - 3, ry - 1, -1.2, 1.3, "#a8243a");
      rect(x - 4, cy - 4, 3, 2, W); px(x - 5, cy - 2, "#ffd0c0");
      rect(x - 2, cy, 1, 2, K); rect(x + 3, cy, 1, 2, K);
      px(x, cy + 3, K); px(x + 1, cy + 3, K);
      px(x - 4, cy + 2, "#ff9f94"); px(x + 5, cy + 2, "#ff9f94");
    });
    if (u < 0.25) {
      const d = 9 + u * 16;
      line(x - d, gy - 1, x - d - 2, gy - 3, W); line(x + d, gy - 1, x + d + 2, gy - 3, W);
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
return foursquare_court_bounce_16bit;
},
function(){
const smart_water_leak_sensor_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const BODY = ["#8b93b5", "#b4bdd8", "#d9e0f0", "#eef2fb", "#fffefd"];
  const BLUE = ["#173e8c", "#1f65c8", "#2e96ee", "#6cc8ff", "#c5f0ff"];
  const RING = ["#c8ecff", "#7fd0fa", "#43a4ea", "#2a74c4"];
  function art(t) {
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 12) % 24) / 24;
      const rx = 22 + u * 8, ry = 13 + u * 6, c = RING[Math.floor(u * 4)];
      arc(34, 46, rx, ry, 0, TAU, c, u < 0.55 ? 2 : 1);
    }
    part(() => {
      oval(34, 46, 21, 12, "#8b93b5");
      rect(13, 38, 43, 9, tube(13, 55, BODY));
      oval(34, 47, 19, 10, tube(15, 53, BODY));
    });
    for (const x of [19, 49]) { rect(x - 1, 53, 4, 3, "#e8b84a"); px(x - 1, 53, "#fff0a0"); rect(x - 1, 55, 4, 1, "#9a6a20"); }
    part(() => oval(34, 38, 21, 12, ball(30, 34, 28, 18, BODY)));
    arc(34, 38, 17, 9, 0, TAU, "#aab3d0");
    arc(34, 37, 17, 9, 0.3, 2.8, "#fffefd");
    const on = (t % 24) < 12;
    part(() => oval(34, 38, 11, 6, on ? "#4fc4ff" : "#5a6c99"), "#4a5478");
    const by = 28 + Math.round(wave(t, 24) * 1.2);
    part(() => {
      poly([[34, by - 14], [39, by - 6], [42, by], [34, by + 2], [26, by], [29, by - 6]], ball(34, by - 2, 10, 12, BLUE));
      oval(34, by + 1, 8, 7, ball(34, by - 1, 10, 11, BLUE));
    }, "#16265c");
    rect(30, by - 3, 2, 5, W); px(31, by - 5, W); px(32, by + 4, "#c5f0ff");
    rect(33, by + 1, 1, 2, K); rect(38, by + 1, 1, 2, K); px(35, by + 3, K); px(36, by + 3, K);
    const f = (t % 24) / 24;
    if (f < 0.6) {
      const d = 12 + f * 8, c = f < 0.3 ? "#2e96ee" : "#6cc8ff";
      for (const s of [-1, 1]) arc(34, by - 2, d + 2, d, s > 0 ? -0.55 : Math.PI - 0.1, s > 0 ? 0.1 : Math.PI + 0.55, c, 2);
    }
    star(47, 12, 4 * pulse(t, 6, 10, 13, 18), "#8fe0ff");
    star(19, 16, 3 * pulse(t, 28, 32, 35, 40), "#8fe0ff");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return smart_water_leak_sensor_16bit;
},
function(){
const brass_pen_nib_holder_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const EBONY = ["#171019", "#2a1c2c", "#43304a", "#6d5478", "#b49ac4"];
  const GOLD = ["#8a5212", "#c4831c", "#f0b72c", "#ffdd60", "#fff6b8"];
  function art(t) {
    const swing = wave(t, 48) * 0.09, ang = -Math.PI * 0.75 + swing;
    const dx = Math.cos(ang), dy = Math.sin(ang), ox = 56, oy = 56;
    const P = (u, v) => [ox + dx * u - dy * v, oy + dy * u + dx * v];
    const quad = (p, c) => poly(p.map(q => P(q[0], q[1])), c);
    const shade = (ramp, half, mid) => (x, y) => {
      const v = -(x - ox) * dy + (y - oy) * dx - mid;
      return pick(ramp, 0.5 + v / half * 0.45 + (Math.abs(v / half - 0.35) < 0.2 ? 0.3 : 0), x, y, 0.3);
    };
    const ink = Math.round((((t + 36) % 48) / 48) * 30);
    part(() => {
      for (let i = 0; i <= 25; i++) {
        const x = 9 + i, y = 57 + Math.round(Math.sin(i / 4) * 3 * (1 - i / 40));
        if (i <= ink) { px(x, y, "#3a3f9a"); px(x, y + 1, "#242668"); }
      }
    }, "#14123a");
    part(() => {
      quad([[-4, -1], [2, -3], [20, -5], [32, -5], [42, -3], [42, 3], [32, 5], [20, 5], [2, 3], [-4, 1]], shade(EBONY, 5, 0));
    });
    line(...P(3, 1), ...P(30, 3), "#b49ac4");
    part(() => quad([[30, -6], [34, -6], [34, 6], [30, 6]], shade(GOLD, 6, 0)));
    part(() => quad([[40, -4], [48, -4], [48, 4], [40, 4]], shade(GOLD, 4, 0)));
    part(() => quad([[40, 2], [46, 2], [50, 13], [45, 15], [43, 9]], shade(GOLD, 11, 7)));
    const n = [[44, 11], [50, 8], [60, 10], [70, 15], [59, 19], [49, 18]];
    part(() => quad(n, shade(GOLD, 6, 13)), "#4a2a0c");
    line(...P(55, 14), ...P(68, 15), "#6a3c08");
    const hole = P(54, 14);
    oval(hole[0], hole[1], 1, 1, "#4a2a0c");
    part(() => quad([[45, 10], [51, 11], [51, 16], [45, 15]], shade(GOLD, 4, 13)), "#6a3c08");
    const g = P(47 + (t % 24), 12);
    if (t % 24 < 22) { rect(g[0], g[1], 2, 2, W); }
    const tip = P(69, 15);
    part(() => oval(tip[0], tip[1], 1, 1, "#34368c"), null);
    const s = P(62, 10);
    star(s[0] + 3, s[1] - 2, 5 * pulse(t, 8, 13, 17, 24));
    star(46, 15, 4 * pulse(t, 26, 31, 34, 41));
    star(58, 33, 3 * pulse(t, 36, 39, 42, 47));
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_pen_nib_holder_16bit;
},
function(){
const rolling_library_ladder_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const WOOD = ["#4a2318", "#73391f", "#9c5528", "#c47a34", "#e8a552"];
  const BRASS = ["#7a4a14", "#b57c1e", "#e8b838", "#ffe678"];
  function art(t) {
    const off = Math.round(wave(t, 48) * 8);
    part(() => rect(5, 14, 58, 4, htube(14, 18, BRASS)), "#3d240e");
    for (const x of [6, 59]) part(() => { rect(x, 10, 3, 11, tube(x, x + 3, BRASS)); rect(x, 9, 3, 1, "#ffe678"); });
    const c = 34 + off;
    const L = y => c - 9 - (y - 14) * 0.13, R = y => c + 9 + (y - 14) * 0.13;
    for (let i = 0; i < 6; i++) {
      const y = 22 + i * 6 + (i > 2 ? 1 : 0);
      part(() => {
        poly([[L(y), y], [R(y), y], [R(y) + 1, y + 2], [L(y) - 1, y + 2]], "#c47a34");
        rect(L(y), y, R(y) - L(y), 1, "#f2bc68");
        rect(L(y), y + 2, R(y) - L(y), 1, "#73391f");
      });
    }
    for (const F of [L, R]) {
      part(() => {
        poly([[F(16) - 2, 16], [F(16) + 2, 16], [F(56) + 2, 56], [F(56) - 2, 56]], (x, y) => {
          const d = x - F(y);
          return d < -0.8 ? "#e8a552" : d < 0.6 ? ((x * 3 + Math.floor(y / 3)) % 7 === 0 ? "#9c5528" : "#c47a34") : "#73391f";
        });
      });
      const hx = F(16);
      part(() => {
        arc(hx, 12, 4, 5, Math.PI * 0.95, TAU + 0.3, tube(hx - 5, hx + 5, BRASS), 2);
        rect(hx - 1, 17, 3, 5, "#e8b838"); px(hx, 18, "#ffe678"); px(hx, 21, "#7a4a14");
      }, "#3d240e");
    }
    for (const F of [L, R]) {
      const x = F(56), a = off * 0.5;
      part(() => rect(x - 2, 53, 5, 4, tube(x - 2, x + 3, BRASS)), "#3d240e");
      part(() => oval(x, 57, 4, 4, ball(x, 57, 5, 5, ["#2b2238", "#4d4466", "#837aa0", "#c4bedc"])));
      line(x - Math.cos(a) * 2, 57 - Math.sin(a) * 2, x + Math.cos(a) * 2, 57 + Math.sin(a) * 2, "#ffe678");
      px(x, 57, K);
    }
    if (off !== 0) {
      const d = wave(t + 12, 48) > 0 ? -1 : 1, e = d < 0 ? L(40) : R(40);
      if (Math.abs(off) < 8) for (let i = 0; i < 3; i++) line(e + d * 4, 34 + i * 7, e + d * (7 + (i % 2) * 2), 34 + i * 7, "#c9bfe0");
    }
    star(13 + ((t * 2) % 48 < 24 ? 0 : 40), 15, 3 * pulse(t % 24, 2, 6, 8, 12));
    star(c - 8, 9, 3 * pulse(t, 30, 34, 36, 42));
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rolling_library_ladder_16bit;
},
function(){
const marine_epirb_beacon_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const YEL = ["#a85a0c", "#da8c10", "#ffbe1c", "#ffdf40", "#fff59a"];
  const SEA = ["#163c7c", "#2062ae", "#2f8ed4", "#7cccf2"];
  function art(t) {
    const bob = Math.round(wave(t, 24) * 1.2);
    const flash = (t % 12) < 6, red = (t % 24) < 12;
    const lamp = flash ? (red ? "#ff4a4a" : "#ffffff") : "#8b2238";
    if (flash) {
      const u = (t % 12) / 6, c = red ? ["#ff6a5a", "#e0304a"] : ["#ffffff", "#a8c8ff"];
      for (let k = 0; k < 2; k++) {
        const r = 10 + u * 5 + k * 6;
        arc(30, 17 + bob, r, r * 0.85, Math.PI - 0.55, Math.PI + 0.55, c[k], 2);
        arc(30, 17 + bob, r, r * 0.85, -0.55, 0.35, c[k], 2);
      }
    }
    part(() => { line(43, 31 + bob, 49, 27 + bob, "#8f97b8", 3); line(49, 27 + bob, 52, 6 + bob, "#eef2fb", 2); });
    part(() => oval(52, 5 + bob, 2, 2, "#ff5a48"));
    part(() => {
      poly([[20, 30 + bob], [23, 27 + bob], [39, 27 + bob], [42, 30 + bob], [45, 39 + bob], [43, 55 + bob], [19, 55 + bob], [17, 39 + bob]], tube(17, 45, YEL));
    });
    rect(18, 43 + bob, 27, 7, tube(17, 45, ["#171426", "#242038", "#3a3450", "#5c5478"]));
    for (let x = 20; x < 43; x += 6) poly([[x, 43 + bob], [x + 3, 43 + bob], [x, 49 + bob], [x - 2, 49 + bob]], "#eef2fb");
    rect(27, 33 + bob, 9, 6, "#e0343c"); rect(28, 34 + bob, 7, 1, "#ff9a8a"); rect(31, 34 + bob, 1, 4, W); rect(29, 36 + bob, 5, 1, W);
    rect(22, 31 + bob, 2, 10, "#fff59a");
    part(() => rect(22, 23 + bob, 18, 5, tube(22, 40, ["#2b2840", "#4c4868", "#7d789c", "#c2bedd"])));
    part(() => {
      oval(31, 18 + bob, 7, 7, ball(31, 18 + bob, 8, 8, flash && red ? ["#a0182c", "#e8303c", "#ff6a5a", "#ffd0c0"] : ["#6c82b0", "#9cb8dc", "#cfe4f8", "#ffffff"]));
      rect(25, 20 + bob, 13, 3, "#e6f2ff");
      oval(31, 18 + bob, 3, 4, lamp);
    });
    rect(27, 13 + bob, 2, 3, W);
    if (flash) star(31, 17 + bob, red ? 4 : 6, red ? "#ff9a7a" : "#cfe0ff");
    part(() => {
      for (let x = 6; x <= 61; x++) {
        const y = 53 + Math.round(Math.sin(x / 4.5 + t / 24 * TAU) * 2);
        const bottom = 61 - Math.round(Math.pow(Math.abs(x - 33.5) / 28, 4) * 5);
        for (let j = y; j <= bottom; j++) px(x, j, j - y < 1 ? "#e8fbff" : j - y < 3 ? SEA[3] : j - y < 6 ? SEA[2] : SEA[1]);
      }
    }, "#10204c");
    for (let i = 0; i < 4; i++) {
      const x = 12 + ((i * 13 + t) % 48);
      rect(x, 58 + (i % 2), 3, 1, SEA[3]);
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
return marine_epirb_beacon_16bit;
},
function(){
const ciliate_stentor_trumpet_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const TEAL = ["#0f5a68", "#178684", "#27b09c", "#5fd6b4", "#b4f4d4"];
  function art(t) {
    const sway = wave(t, 48) * 2.4;
    const cx = y => 33 + sway * (58 - y) / 36;
    const hw = y => 4 + 17 * Math.pow(Math.max(0, (50 - y) / 28), 2.2) + (y > 50 ? (y - 50) * 0.35 : 0);
    const top = cx(21), rx = 20, ry = 8, cy = 21;
    part(() => {
      for (const d of [-6, -2, 3, 7]) line(cx(58), 57, cx(58) + d, 60 + (Math.abs(d) < 4 ? 1 : 0), "#178684", 2);
    }, "#0a2c40");
    const L = [], R = [];
    for (let y = 21; y <= 58; y += 2) { L.push([cx(y) - hw(y), y]); R.push([cx(y) + hw(y), y]); }
    L.push([cx(59) - 6, 59]); R.push([cx(59) + 6, 59]);
    part(() => {
      poly(L.concat(R.reverse()), (x, y) => {
        const u = (x - cx(y)) / (hw(y) + 1);
        return pick(TEAL, 0.62 - u * 0.4 + (Math.abs(u) > 0.78 ? 0.25 : 0), x, y, 0.7);
      });
    }, "#0a2c40");
    for (let k = -3; k <= 3; k += 2) {
      const p = [];
      for (let y = 26; y <= 54; y += 4) p.push([cx(y) + hw(y) * k / 4.2, y]);
      path(p, k < 0 ? "#8ce8c4" : "#178684");
    }
    for (let i = 0; i < 6; i++) {
      const y = 31 + i * 4, x = cx(y) + Math.sin(i * 1.3 + 0.6) * 3.5;
      part(() => oval(x, y, 2, 2, ball(x, y, 3, 3, ["#4a2e8c", "#7a54c4", "#b890f0", "#ecd8ff"])), "#14505c");
    }
    for (let i = 0; i < 9; i++) px(cx(30 + i * 3) + ((i * 7) % 11) - 5, 29 + i * 3, "#e8ffc0");
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * TAU, w = Math.sin(t / 12 * TAU - i * 1.25);
      const x = top + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, b = a + w * 0.45;
      part(() => line(x, y, x + Math.cos(b) * (4 + w), y + Math.sin(b) * (4 + w * 0.5), i % 2 ? "#d4fff0" : "#7ee8cc"), "#0a2c40");
    }
    part(() => oval(top, cy, rx, ry, "#5fd6b4"), "#0a2c40");
    oval(top, cy, rx - 3, ry - 2, "#178684");
    oval(top + 2, cy + 1, rx - 8, ry - 4, "#0f5a68");
    oval(top + 3, cy + 2, 5, 2, "#0a2c40");
    arc(top, cy, rx - 1, ry - 1, Math.PI * 0.9, Math.PI * 1.6, "#e4fff4");
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 6) % 24) / 24, a = u * 5 + i * Math.PI / 2;
      const r = (1 - u) * 17 + 2;
      const x = top + Math.cos(a) * r * 1.3, y = 19 + Math.sin(a) * r * 0.45 - (1 - u) * 4;
      part(() => rect(x, y, u < 0.7 ? 2 : 1, u < 0.7 ? 2 : 1, "#c8f4ff"), "#2a78a8");
    }
    const e = (t % 48) > 43 ? 1 : 0;
    for (const s of [-4, 5]) { rect(cx(34) + s, 34 + e, 2, 3 - e * 2, K); if (!e) px(cx(34) + s, 34, W); }
    px(cx(38), 38, K); px(cx(38) + 1, 39, K); px(cx(38) + 2, 38, K);
    star(12, 46, 4 * pulse(t, 10, 15, 18, 25), "#8fffe0");
    star(56, 52, 3 * pulse(t, 30, 34, 36, 42), "#8fffe0");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ciliate_stentor_trumpet_16bit;
},
function(){
const key_finder_tray_leather_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const HIDE = ["#5a2c16", "#85421e", "#ae5e28", "#cc7c34", "#e8a050"];
  const GOLD = ["#8a5212", "#c4831c", "#f0b72c", "#ffdd60", "#fff6b8"];
  function art(t) {
    part(() => poly([[11, 17], [57, 17], [63, 52], [63, 55], [59, 59], [9, 59], [5, 55], [5, 52]], "#ae5e28"), "#2e140c");
    poly([[5, 52], [63, 52], [63, 55], [59, 59], [9, 59], [5, 55]], htube(48, 62, HIDE));
    poly([[11, 17], [57, 17], [63, 52], [5, 52]], "#cc7c34");
    line(11, 17, 57, 17, "#f4b868"); line(5, 52, 63, 52, "#f4b868");
    poly([[16, 23], [52, 23], [56, 46], [12, 46]], vgrad(23, 46, ["#85421e", "#9a4e22", "#ae5e28", "#b86830"]));
    poly([[11, 18], [16, 23], [12, 46], [6, 51]], "#85421e");
    poly([[57, 18], [52, 23], [56, 46], [62, 51]], "#e09448");
    poly([[13, 18], [55, 18], [52, 23], [16, 23]], "#96481f");
    line(16, 23, 52, 23, "#4a2210"); line(16, 23, 12, 46, "#4a2210"); line(52, 23, 56, 46, "#5a2c16"); line(12, 46, 56, 46, "#e8a050");
    for (let x = 17; x < 52; x += 4) { line(x, 20, x + 1, 20, "#ffe2a8"); line(x, 49, x + 1, 49, "#ffe2a8"); }
    for (let y = 27; y < 44; y += 4) {
      const k = (y - 17) / 35 * 6;
      line(13 - k * 0.75, y, 13 - k * 0.75, y + 1, "#ffe2a8"); line(55 + k * 0.75, y, 55 + k * 0.75, y + 1, "#ffe2a8");
    }
    for (let x = 14; x < 56; x += 5) line(x, 55, x + 2, 55, "#e8b470");
    for (const [x, y] of [[13, 20], [55, 20], [10, 49], [58, 49]]) {
      part(() => oval(x, y, 3, 2, ball(x, y, 4, 3, GOLD)), "#2e140c");
      px(x, y, "#8a5212");
    }
    oval(23, 40, 8, 6, "#6a3218"); line(29, 40, 48, 36, "#6a3218", 4);
    part(() => {
      oval(23, 36, 8, 7, ball(23, 36, 10, 9, GOLD));
      line(29, 36, 47, 32, "#f0b72c", 3);
      line(42, 33, 43, 39, "#f0b72c", 2); line(46, 32, 47, 36, "#c4831c", 2);
      line(31, 33, 31, 37, "#ffdd60", 2);
    }, "#4a2408");
    oval(22, 36, 3, 3, "#85421e"); arc(22, 36, 4, 4, 0.2, 2.5, "#fff6b8"); arc(22, 36, 4, 4, 3.3, 5.6, "#8a5212");
    line(31, 34, 45, 31, "#fff6b8");
    part(() => oval(44, 43, 5, 3, ball(44, 42, 7, 5, ["#62688c", "#98a0c0", "#d0d8ec", "#ffffff"])), "#2a2440");
    arc(44, 43, 3, 1, 0, TAU, "#98a0c0");
    part(() => oval(36, 43, 4, 2, ball(36, 42, 6, 4, ["#7a3418", "#b4582c", "#e08850", "#ffc08c"])), "#3a1808");
    const g = 25 + (t % 48);
    if (g < 46) { const y = 36 - (g - 29) * 4 / 18; rect(g, y - 2, 2, 2, W); px(g + 1, y, "#fff6b8"); }
    star(19, 31, 5 * pulse(t, 22, 27, 30, 37));
    star(47, 31, 4 * pulse(t, 34, 38, 41, 46));
    star(55, 19, 3 * pulse(t, 6, 10, 12, 18));
    star(46, 41, 3 * pulse(t, 12, 16, 19, 24), "#c8e0ff");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return key_finder_tray_leather_16bit;
},
function(){
const fx_emerald_bamboo_slash_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const LEAF = ["#0c5a36", "#168648", "#35b84e", "#8ee060", "#e0ff98"];
  function art(t) {
    const u = (t + 14) % 48;
    const head = u < 8 ? 10 + (u + 1) * 6.25 : 60;
    const thick = u < 8 ? 5.5 : u < 24 ? 5.5 - (u - 8) * 0.09 : u < 40 ? 4 - (u - 24) * 0.19 : 1;
    const tail = u < 28 ? 8 : 8 + (u - 28) * 1.6;
    const Y = x => 37 - (x - 34) * 0.12 - Math.sin((x - 8) / 52 * Math.PI) * 2;
    const blade = (k, c, lift) => {
      if (head - tail < 3) return;
      const a = [], b = [];
      for (let i = 0; i <= 20; i++) {
        const x = tail + (head - tail) * i / 20;
        const w = thick * k * 2.6 * Math.pow(i / 20, 1.8) * Math.pow(1 - i / 20, 0.7);
        a.push([x, Y(x) - w + lift]); b.push([x, Y(x) + w * 0.8 + lift]);
      }
      poly(a.concat(b.reverse()), c);
    };
    part(() => { blade(1, "#12a860", 0); if (head - tail > 3) line(tail, Y(tail), head, Y(head), "#8cf4c0"); }, "#05432c");
    blade(0.72, "#3fe08a", -1);
    blade(0.48, "#c4ffdc", -1);
    blade(0.24, "#ffffff", -1);
    for (let i = 0; i < 3; i++) {
      const x = 12 + ((i * 17 + u * 2) % 40), side = i % 2 ? 1 : -1;
      const y = Y(x) + side * (thick + 4 + (i % 3));
      if (thick > 2) part(() => line(x, y, x + 7 - (i % 3), y - 1.6, i % 2 ? "#8cf4c0" : "#e8fff4"), "#0c7a4c");
    }
    const leaf = (x, y, a, len, wid) => {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (p, q) => [x + c * p - s * q, y + s * p + c * q];
      part(() => {
        poly([P(-len, 0), P(-len * 0.5, -wid * 0.8), P(0, -wid), P(len, 0), P(0, wid), P(-len * 0.5, wid * 0.8)], (i, j) => {
          const v = -(i - x) * s + (j - y) * c, p = (i - x) * c + (j - y) * s;
          return v < 0 ? (p > len * 0.2 ? LEAF[4] : LEAF[3]) : (p < -len * 0.3 ? LEAF[1] : LEAF[2]);
        });
        line(...P(-len - 2, 0), ...P(len * 0.6, 0), LEAF[0]);
      }, "#06301f");
    };
    const L = [[19, 19, 0.6, 9], [41, 14, -0.5, 8], [49, 48, 0.9, 9], [28, 52, -0.35, 9], [16, 48, 1.9, 6], [51, 19, 2.4, 6]];
    for (let i = 0; i < L.length; i++) {
      const [x, y, a, n] = L[i], ph = i * 1.7;
      const spin = a + wave(t, 48, ph) * 0.9;
      const flip = 0.35 + 0.65 * Math.abs(Math.cos(t / 48 * TAU + ph));
      leaf(x + wave(t, 48, ph + 1) * 2.5, y + wave(t, 24, ph) * 2, spin, n, Math.max(1.4, n * 0.38 * flip));
    }
    for (let i = 0; i < 8; i++) {
      const v = (u + i * 5) % 24;
      if (v < 12) { const x = 12 + (i * 17) % 46, y = Y(x) + (i % 2 ? 1 : -1) * (6 + v); part(() => rect(x, y, v < 6 ? 2 : 1, v < 6 ? 2 : 1, "#c4ffdc"), "#0c7a4c"); }
    }
    if (u < 22) star(head - 1, Y(head - 1), u < 8 ? 5 : 5 - (u - 8) * 0.38, "#8cffc0");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_emerald_bamboo_slash_16bit;
},
function(){
const person_weather_observer_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  const COAT = ["#a86208", "#da900c", "#ffc41c", "#ffe24a", "#fff6a4"];
  const WHITE = ["#8a92b4", "#b8c0da", "#e4e9f6", "#fffefd"];
  function art(t) {
    for (const x of [8, 25]) part(() => rect(x, 44, 3, 18, tube(x, x + 3, WHITE)));
    part(() => rect(8, 54, 20, 2, "#b8c0da"));
    part(() => rect(7, 27, 22, 19, "#e4e9f6"));
    for (let y = 30; y < 44; y += 3) { rect(9, y, 18, 1, "#fffefd"); rect(9, y + 1, 18, 1, "#8a92b4"); }
    rect(17, 29, 2, 16, "#c8cfe6"); px(19, 37, "#e8b838"); px(19, 38, "#9a6a20");
    part(() => { poly([[4, 27], [18, 20], [32, 27]], "#e4e9f6"); line(5, 26, 18, 20, "#fffefd", 2); rect(5, 26, 27, 2, "#b8c0da"); });
    for (const x of [34, 44]) part(() => { rect(x, 54, 7, 8, "#31589c"); rect(x, 54, 2, 7, "#5a8cd0"); rect(x - 1, 60, 9, 2, "#233e70"); });
    part(() => poly([[35, 39], [48, 39], [52, 56], [31, 56]], tube(31, 53, COAT)), "#4a2408");
    line(41, 40, 41, 55, "#a86208");
    for (const y of [43, 48, 53]) { px(43, y, K); px(43, y - 1, W); }
    rect(33, 50, 6, 1, "#a86208");
    part(() => { line(36, 41, 33, 47, "#da900c", 4); });
    part(() => oval(33, 49, 2, 2, "#ffcca8"));
    part(() => oval(42, 32, 9, 9, ball(40, 30, 13, 13, ["#d8846c", "#f4ae8c", "#ffcca8", "#ffe4d0"])));
    rect(34, 29, 3, 8, "#6a3420"); rect(35, 36, 2, 2, "#6a3420");
    const blink = (t % 48) > 43;
    for (const x of [41, 47]) { if (blink) rect(x, 31, 3, 1, K); else { rect(x, 29, 2, 4, K); px(x, 29, W); } }
    rect(38, 34, 3, 2, "#ff8c94"); rect(48, 34, 3, 1, "#ff8c94");
    rect(44, 36, 3, 2, "#a83848");
    part(() => {
      oval(40, 23, 9, 6, ball(37, 21, 12, 9, COAT));
      poly([[30, 27], [33, 23], [50, 22], [55, 26], [46, 26], [34, 29]], "#ffc41c");
      line(33, 24, 50, 23, "#da900c");
    }, "#4a2408");
    rect(35, 19, 3, 2, "#fff6a4");
    part(() => { line(47, 41, 54, 36, "#ffc41c", 4); line(54, 36, 52, 28, "#ffe24a", 4); }, "#4a2408");
    part(() => line(52, 27, 52, 13, "#98a0c0", 2));
    part(() => oval(52, 27, 3, 3, ball(51, 26, 4, 4, ["#d8846c", "#f4ae8c", "#ffcca8", "#ffe4d0"])));
    const spin = t / 16 * TAU;
    const cups = [0, 1, 2].map(i => spin + i * TAU / 3).sort((a, b) => Math.sin(a) - Math.sin(b));
    const draw = a => {
      const x = 50.5 + Math.cos(a) * 8, y = 12 + Math.sin(a) * 4;
      part(() => line(51, 12, x, y, "#c4cce4"));
      part(() => {
        oval(x, y, 3, 3, ball(x - 1, y - 1, 4, 4, ["#8c1c30", "#d02c3c", "#ff5c50", "#ffb090"]));
        if (Math.cos(a) > 0.4) oval(x - 1, y, 1, 2, "#5c1024");
        if (Math.cos(a) < -0.4) oval(x + 1, y, 1, 2, "#5c1024");
      });
    };
    cups.filter(a => Math.sin(a) < 0).forEach(draw);
    part(() => rect(51, 9, 3, 4, "#e4e9f6"));
    cups.filter(a => Math.sin(a) >= 0).forEach(draw);
    for (let i = 0; i < 2; i++) {
      const x = 6 + ((t * 1 + i * 24) % 48) * 0.6, y = 11 + i * 6;
      part(() => { line(x, y, x + 7, y, "#e8f6ff"); px(x + 8, y - 1, "#e8f6ff"); px(x + 7, y - 2, "#e8f6ff"); }, "#5a86c0");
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
return person_weather_observer_16bit;
},
function(){
const pedestrian_bollard_retract_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), HEX = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(s) {
    let v = HEX[s];
    if (v === undefined) {
      const n = parseInt(s.slice(1), 16);
      v = HEX[s] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const s = typeof c === "function" ? c(x, y) : c;
    if (!s) return;
    cur[y * N + x] = rgb(s);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else {
        const ox = Math.round(x - (w - 1) / 2), oy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          px(ox + a, oy + b, c);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const STEEL = ["#4a5070", "#737a9c", "#a8b0cc", "#d8def0", "#ffffff"];
  function art(t) {
    const u = (t + 14) % 48;
    const k = u < 16 ? u / 16 : u < 34 ? 1 : u < 44 ? 1 - (u - 34) / 10 : 0;
    const s = k * k * (3 - 2 * k), h = Math.round(5 + s * 36);
    part(() => poly([[13, 40], [55, 40], [63, 56], [5, 56]], "#8c88a0"), "#2c2440");
    part(() => poly([[5, 56], [63, 56], [63, 60], [5, 60]], "#5c5876"), "#2c2440");
    for (const y of [45, 51]) line(10, y, 58, y, "#706c88");
    for (const [x, y] of [[20, 41], [34, 41], [48, 41], [14, 46], [55, 46], [20, 52], [47, 52]]) line(x, y, x - 1, y + 3, "#706c88");
    line(14, 40, 54, 40, "#b8b4cc");
    part(() => oval(34, 50, 19, 7, ball(30, 48, 24, 11, STEEL)), "#2c2440");
    oval(34, 50, 15, 5, "#4a5070");
    oval(34, 50, 13, 4, "#1c1830");
    for (const x of [18, 50]) { px(x, 50, "#2c2440"); px(x, 49, "#ffffff"); }
    const top = 50 - h;
    part(() => {
      rect(23, top, 23, h + 1, tube(23, 46, STEEL));
      oval(34, 50, 11, 3, tube(23, 46, STEEL));
    });
    if (h > 14) {
      rect(23, top + 10, 23, 5, tube(23, 46, ["#8a5212", "#d8981c", "#ffc928", "#ffe468", "#fff8c0"]));
      for (let x = 24; x < 45; x += 6) poly([[x + 2, top + 10], [x + 4, top + 10], [x + 2, top + 14], [x, top + 14]], "#2c2440");
    }
    if (h > 24) rect(23, top + 19, 23, 1, "#4a5070");
    if (h > 24) rect(23, top + 20, 23, 1, "#ffffff");
    const on = (t % 12) < 6;
    part(() => {
      rect(22, top - 2, 25, 6, tube(22, 47, on ? ["#a01830", "#e82838", "#ff5448", "#ff9478", "#ffe0d0"] : ["#481028", "#701830", "#98283c", "#bc4450", "#d87880"]));
    });
    part(() => oval(34, top - 4, 11, 3, ball(30, top - 6, 14, 6, STEEL)));
    rect(28, top - 5, 6, 1, W);
    part(() => rect(32, top - 6, 5, 3, on ? "#ff6a58" : "#98283c"));
    if (on) {
      for (const d of [-1, 1]) {
        part(() => { line(34 + d * 15, top, 34 + d * 19, top, "#ff5448", 2); line(34 + d * 14, top - 5, 34 + d * 17, top - 8, "#ff5448", 2); }, "#6a0c20");
      }
    }
    arc(34, 50, 12, 4, 0.15, Math.PI - 0.15, "#d8def0");
    const moving = (u < 16) || (u >= 34 && u < 44);
    if (moving) {
      const d = u < 16 ? -1 : 1, y = 34 + ((u % 4) * d);
      for (const x of [11, 57]) part(() => { poly([[x - 4, y], [x, y + 5 * d], [x + 4, y]], "#ffd434"); rect(x - 1, d < 0 ? y : y - 4, 3, 5, "#ffd434"); });
    }
    star(26, top + 5, 3 * pulse(u, 18, 22, 25, 30), "#c8e0ff");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pedestrian_bollard_retract_16bit;
}
]);
