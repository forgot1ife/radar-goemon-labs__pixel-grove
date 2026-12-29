window.pixelBatch("7821-16bit",[
function(){
const aircraft_black_box_16bit = (() => {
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
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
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
  const ORG = ["#8a2408", "#c4400c", "#f06414", "#ff8c24", "#ffbc60"];
  const SIL = ["#4a5070", "#848cac", "#c4cce0", "#ffffff"];
  function art(t) {
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 12) % 24) / 24, r = 5 + u * 8;
      const c = u < 0.4 ? "#c8f4ff" : u < 0.7 ? "#4cc8ff" : "#2a7cd0";
      part(() => arc(49, 49, r, r, -1.05, 0.75, c, u < 0.6 ? 2 : 1), "#14386c");
    }
    part(() => {
      poly([[5, 28], [16, 17], [53, 17], [42, 28]], "#ff8c24");
      poly([[42, 28], [53, 17], [53, 44], [42, 57]], "#c4400c");
      poly([[5, 28], [42, 28], [42, 57], [5, 57]], vgrad(28, 57, [ORG[3], ORG[2], ORG[2], ORG[1]], 0.8));
    }, "#3c1004");
    line(5, 28, 42, 28, "#ffbc60"); line(42, 28, 53, 17, "#ffbc60"); line(42, 28, 42, 57, "#8a2408"); line(16, 17, 53, 17, "#ffbc60");
    for (const x of [10, 29]) {
      poly([[x, 28], [x + 6, 28], [x + 6, 57], [x, 57]], "#eef2fb");
      poly([[x, 28], [x + 11, 17], [x + 17, 17], [x + 6, 28]], "#ffffff");
      rect(x + 5, 29, 2, 28, "#b4bcd8");
      const g = 30 + ((t * 1.25 + (x > 20 ? 8 : 0)) % 48);
      if (g < 52) { line(x + 1, g + 3, x + 4, g, "#8ff0ff", 2); }
    }
    for (const [x, y] of [[7, 30], [39, 30], [7, 54], [39, 54]]) { rect(x, y, 2, 2, "#5a1c08"); px(x, y, "#ffd8a0"); }
    part(() => { poly([[17, 14], [20, 11], [40, 11], [37, 14]], "#5c587c"); rect(17, 14, 21, 6, tube(17, 38, ["#171426", "#2c2844", "#4c4870", "#7c78a4"])); }, "#171426");
    part(() => rect(17, 36, 11, 12, "#ff8c24"), "#8a2408");
    for (const x of [19, 24]) { rect(x, 39, 2, 3, K); px(x, 39, W); }
    rect(21, 44, 3, 1, K); rect(17, 43, 2, 1, "#ffbc60"); rect(26, 43, 2, 1, "#ffbc60");
    part(() => rect(31, 14, 4, 3, (t % 24) < 12 ? "#6cf08c" : "#1e7c4c"), "#171426");
    for (const x of [15, 33]) part(() => rect(x, 57, 6, 4, tube(x, x + 6, SIL)), "#171426");
    part(() => { rect(38, 45, 12, 10, htube(45, 55, SIL)); }, "#171426");
    part(() => oval(50, 49.5, 3, 5, htube(44, 55, SIL)), "#171426");
    oval(50, 49.5, 1, 3, "#4cc8ff");
    part(() => { rect(40, 44, 3, 12, "#2c2844"); rect(40, 44, 1, 12, "#7c78a4"); }, "#171426");
    rect(44, 47, 5, 1, W);
    star(49, 22, 4 * pulse(t, 8, 12, 15, 21));
    star(9, 16, 3 * pulse(t, 28, 32, 35, 40), "#8fe8ff");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return aircraft_black_box_16bit;
},
function(){
const diatom_radiolarian_star_16bit = (() => {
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const GLASS = ["#4a78b4", "#74b0e0", "#a8dcf8", "#daf4ff", "#ffffff"];
  const DIRS = [];
  for (const [x, y, z] of [[1, 0.1, 0.15], [-1, -0.1, -0.15], [0.05, 1, 0.1], [-0.05, -1, -0.1], [0.62, 0.62, -0.5], [-0.62, -0.62, 0.5], [0.62, -0.62, 0.5], [-0.62, 0.62, -0.5], [0.15, 0.05, 1], [-0.15, -0.05, -1], [-0.55, 0.3, 0.75], [0.55, -0.3, -0.75]]) {
    const m = Math.hypot(x, y, z); DIRS.push([x / m, y / m, z / m]);
  }
  const PORES = [];
  for (let i = 0; i < 34; i++) {
    const y = 1 - (i + 0.5) / 17, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    PORES.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  function art(t) {
    const a = t / 48 * TAU, ca = Math.cos(a), sa = Math.sin(a), R = 17;
    const spines = DIRS.map(([x, y, z]) => [x * ca + z * sa, y, -x * sa + z * ca]);
    const spine = ([x, y, z]) => {
      const x0 = 34 + x * 13, y0 = 34 + y * 13, x1 = 34 + x * 28, y1 = 34 + y * 28;
      const front = z >= 0;
      part(() => {
        line(x0, y0, x1, y1, front ? "#daf4ff" : "#74b0e0", 1);
        line(x0, y0, 34 + x * 21, 34 + y * 21, front ? "#a8dcf8" : "#4a78b4", 2);
        rect(x1 - 1, y1 - 1, 2, 2, front ? "#ffffff" : "#a8dcf8");
      }, front ? "#1c3060" : "#2c4478");
    };
    spines.filter(s => s[2] < 0).forEach(spine);
    part(() => {
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const u = i / (R + 0.3), v = j / (R + 0.3), q = 1 - u * u - v * v;
        if (q < 0) continue;
        const z = Math.sqrt(q), x = u * ca - z * sa, zz = u * sa + z * ca;
        let d1 = 9, d2 = 9;
        for (const p of PORES) {
          const d = (p[0] - x) * (p[0] - x) + (p[1] - v) * (p[1] - v) + (p[2] - zz) * (p[2] - zz);
          if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
        }
        const edge = Math.sqrt(d2) - Math.sqrt(d1), light = Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
        let c;
        if (edge < 0.11 || q < 0.13) c = pick(GLASS, 0.2 + light * 0.85, i + 34, j + 34, 0.6);
        else if (edge < 0.18) c = "#3c68a8";
        else c = pick(["#14244c", "#1c3c6c", "#24688c", "#34a0ac"], Math.max(0, 1 - Math.hypot(u, v) * 1.15), i + 34, j + 34, 0.9);
        px(34 + i, 34 + j, c);
      }
    }, "#14244c");
    part(() => oval(34, 34, 5, 5, ball(33, 33, 7, 7, ["#24688c", "#34a0ac", "#6ce0d0", "#c8fff0"])), "#14244c");
    for (const x of [32, 36]) { rect(x, 33, 1, 2, K); }
    px(34, 36, K);
    rect(24, 24, 3, 2, "#ffffff"); px(23, 27, "#ffffff");
    spines.filter(s => s[2] >= 0).forEach(spine);
    star(12, 14, 4 * pulse(t, 4, 9, 12, 19), "#8fe8ff");
    star(54, 52, 4 * pulse(t, 24, 29, 32, 39), "#8fe8ff");
    star(52, 13, 3 * pulse(t, 36, 40, 42, 47), "#8fe8ff");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return diatom_radiolarian_star_16bit;
},
function(){
const climbing_cam_device_16bit = (() => {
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fff27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  const BLUE = ["#14307c", "#1e52b8", "#2c80e8", "#54b0ff", "#b4e4ff"];
  const DARK = ["#0e1c54", "#14307c", "#1e48a0", "#2c68c4"];
  const SIL = ["#4a5070", "#848cac", "#c4cce0", "#ffffff"];
  function art(t) {
    const pull = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 28 ? 1 : t < 34 ? 1 - (t - 28) / 6 : 0;
    const k = pull * pull * (3 - 2 * pull), ty = 42 + Math.round(k * 6);
    const AX = 34, AY = 24;
    const lobe = (side, a0, a1, ramp, r0, r1) => {
      const ox = AX + side * 1;
      const P = (a, r) => [ox - side * Math.cos(a) * r, AY - Math.sin(a) * r];
      const rot = -k * 0.75;
      const pts = [[ox + side * 0, AY + 4]];
      pts.push([ox - side * 3, AY - 3]);
      for (let i = 0; i <= 8; i++) pts.push(P(a1 + rot + (a0 - a1) * i / 8, r1 + (r0 - r1) * i / 8));
      part(() => poly(pts, (x, y) => {
        const d = Math.hypot(x - ox, y - AY);
        return pick(ramp, 0.85 - (y - AY + 14) / 40 - (d < 9 ? 0.15 : 0), x, y, 0.6);
      }), "#08103c");
      for (let i = 0; i < 6; i++) {
        const a = a0 + rot + (a1 - a0) * (i + 0.5) / 6, r = r0 + (r1 - r0) * (i + 0.5) / 6;
        line(...P(a, r - 1), ...P(a, r - 3), ramp[ramp.length - 1]);
        line(...P(a + 0.08, r - 1), ...P(a + 0.08, r - 3), ramp[0]);
      }
      const h = P((a0 + a1) / 2 + rot, 13);
      part(() => oval(h[0], h[1], 3, 2, "#171426"), ramp[ramp.length - 1]);
      return P((a0 + a1) / 2 + rot - 0.3, 11);
    };
    lobe(1, 0.5, 1.3, DARK, 19, 21); lobe(-1, 0.5, 1.3, DARK, 19, 21);
    const wl = lobe(1, -0.6, 0.3, BLUE, 21, 26), wr = lobe(-1, -0.6, 0.3, BLUE, 21, 26);
    part(() => { line(wl[0], wl[1], 28, ty, "#c4cce0"); line(wr[0], wr[1], 40, ty, "#c4cce0"); }, "#171426");
    part(() => rect(31, AY, 7, 29, tube(31, 38, SIL)), "#171426");
    for (let y = 29; y < 50; y += 3) line(32, y + 1, 36, y, "#848cac");
    part(() => oval(AX, AY, 6, 6, ball(AX - 1, AY - 1, 8, 8, SIL)), "#171426");
    oval(AX, AY, 2, 2, "#4a5070"); px(AX - 1, AY - 1, W);
    part(() => {
      rect(23, ty, 23, 5, htube(ty, ty + 5, ["#8a1428", "#c82434", "#f4444c", "#ff8c80", "#ffd0c8"]));
      oval(23, ty + 2, 2, 3, "#f4444c"); oval(45, ty + 2, 2, 3, "#c82434");
    }, "#3c0814");
    part(() => rect(30, 52, 9, 4, tube(30, 39, SIL)), "#171426");
    part(() => { arc(34, 58, 6, 4, 0, TAU, htube(54, 62, ["#a8660c", "#e49c14", "#ffca2c", "#fff090"]), 2); }, "#3c2008");
    if (pull > 0 && t < 28) for (const x of [17, 51]) part(() => { line(x, ty - 2, x, ty + 6, "#ffd434"); poly([[x - 3, ty + 4], [x, ty + 8], [x + 3, ty + 4]], "#ffd434"); }, "#8a3a0c");
    if (t >= 34 && t < 42) for (const x of [8, 60]) { const d = x < 34 ? -1 : 1, o = (t - 34) * 0.3; part(() => { line(x - d * 2, 14 - o, x + d * o * 0.4, 11 - o, "#ffd434"); }, "#8a3a0c"); }
    star(16, 14, 4 * pulse(t, 35, 38, 41, 47));
    star(52, 49, 3 * pulse(t, 2, 6, 9, 15), "#c8e8ff");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return climbing_cam_device_16bit;
},
function(){
const chinese_tang_jacket_16bit = (() => {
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
  const RED = ["#5c0a20", "#8c1028", "#bc1c30", "#dc2c38", "#f8584c"];
  const GOLD = ["#8a5212", "#c4831c", "#f0b72c", "#ffdd60", "#fff6b8"];
  function art(t) {
    const sw = Math.round(wave(t, 48) * 1);
    for (const s of [-1, 1]) {
      const X = d => 34 + s * d;
      part(() => poly([[X(10), 14], [X(17), 17], [X(27), 40 + sw * s], [X(19), 45 + sw * s], [X(11), 30]], (x, y) => pick(RED, 0.6 - (x - 34) / 90 - (y - 30) / 110, x, y, 0.7)), "#2a0410");
      line(X(13), 22, X(22), 37, "#8c1028"); line(X(16), 19, X(25), 34, s < 0 ? "#f8584c" : "#dc2c38");
      part(() => poly([[X(27), 39 + sw * s], [X(19), 44 + sw * s], [X(21), 49 + sw * s], [X(28), 45 + sw * s]], "#fff4e4"), "#2a0410");
      line(X(27), 39 + sw * s, X(19), 44 + sw * s, "#f0b72c");
    }
    part(() => poly([[24, 13], [44, 13], [49, 18], [47, 32], [51, 59], [37, 61], [34, 57], [31, 61], [17, 59], [21, 32], [19, 18]], (x, y) => {
      return pick(RED, 0.66 - (x - 34) / 55 - (y - 34) / 130, x, y, 0.7);
    }), "#2a0410");
    const shine = 8 + ((t * 2) % 96);
    for (let y = 15; y < 58; y++) { const x = shine + (58 - y) * 0.35 - 8; if (x > 22 && x < 46) rect(x, y, 2, 1, RED[4]); }
    for (const [x, y] of [[26, 26], [43, 35], [25, 46], [43, 52]]) {
      arc(x, y, 3, 3, 0, TAU, "#e4783c");
      px(x, y, "#ffdd60"); px(x - 1, y, "#e4783c"); px(x + 1, y, "#e4783c"); px(x, y - 1, "#e4783c"); px(x, y + 1, "#e4783c");
    }
    path([[20, 56], [31, 58], [34, 54], [37, 58], [48, 56]], "#f0b72c");
    line(34, 15, 34, 54, "#5c0a20"); line(35, 15, 35, 54, "#f0b72c");
    part(() => { poly([[26, 8], [33, 9], [33, 16], [27, 15], [24, 13]], "#bc1c30"); poly([[42, 8], [35, 9], [35, 16], [41, 15], [44, 13]], "#8c1028"); }, "#2a0410");
    path([[25, 12], [27, 8], [32, 9], [32, 15]], "#ffdd60"); path([[43, 12], [41, 8], [36, 9], [36, 15]], "#f0b72c");
    const lit = Math.floor(t / 7);
    for (let i = 0; i < 5; i++) {
      const y = 20 + i * 8, on = lit === i;
      part(() => {
        for (const s of [-1, 1]) {
          line(34, y, 34 + s * 5, y, on ? "#ffdd60" : "#f0b72c");
          arc(34 + s * 7, y, 2, 2, 0, TAU, on ? "#fff6b8" : "#f0b72c");
        }
      }, "#3c0a10");
      part(() => oval(34, y, 2, 2, ball(33, y - 1, 3, 3, on ? GOLD.slice(2) : GOLD.slice(1, 4))), "#3c0a10");
      px(33, y - 1, W);
    }
    for (let i = 0; i < 5; i++) star(34 + (i % 2 ? -7 : 7), 19 + i * 8, 4 * pulse(t, i * 7 - 1, i * 7 + 2, i * 7 + 4, i * 7 + 9));
    star(34, 20, 5 * pulse(t, 36, 39, 42, 47)); star(53, 12, 4 * pulse(t, 38, 41, 43, 48)); star(12, 54, 4 * pulse(t, 40, 43, 45, 48));
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chinese_tang_jacket_16bit;
},
function(){
const blueberry_milk_swirl_16bit = (() => {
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
  const BERRY = ["#1c1450", "#30248c", "#4c44c4", "#7478ec", "#b8c4ff"];
  function art(t) {
    const hw = y => 22 - (y - 20) * 0.14;
    part(() => poly([[10, 19], [58, 19], [54, 57], [50, 61], [18, 61], [14, 57]], "#cfe8fa"), "#24386c");
    const a = t / 48 * TAU;
    for (let y = 24; y <= 56; y++) {
      const w = hw(y) - 2;
      for (let x = Math.ceil(34 - w); x <= 34 + w; x++) {
        const dx = (x - 34) / 18, dy = (y - 42) / 15, r = Math.hypot(dx, dy);
        const v = Math.sin(Math.atan2(dy, dx) * 2 + r * 7 - a * 2) + Math.sin(dy * 3 + a) * 0.35 + Math.max(0, dy - 0.45) * 2.2;
        const side = Math.abs(x - 34) / w;
        let c;
        if (v > 0.95) c = side > 0.8 ? "#3c1c70" : "#54248c";
        else if (v > 0.55) c = "#8844bc";
        else if (v > 0.2) c = "#c494e4";
        else if (v > 0.02) c = "#e8d4f8";
        else c = side > 0.82 ? "#d8dcf0" : x > 42 ? "#eef0fc" : "#fffefd";
        px(x, y, c);
      }
    }
    oval(34, 57, 16, 3, "#54248c");
    oval(34, 22, 22, 5, "#e4f4ff"); oval(34, 23, 20, 4, "#f4f0ff");
    const bob = k => Math.round(Math.abs(wave(t, 24, k)) * 3);
    const ice = (x, y, a0) => {
      const c = Math.cos(a0), s = Math.sin(a0), P = (p, q) => [x + c * p - s * q, y + s * p + c * q];
      part(() => {
        poly([P(-6, -5), P(5, -6), P(6, 4), P(-5, 5)], "#c4e8ff");
        poly([P(-5, -4), P(4, -5), P(3, -2), P(-4, -1)], "#ffffff");
        line(...P(5, -4), ...P(5, 3), "#80b8e8"); line(...P(-4, 4), ...P(4, 3), "#80b8e8");
      }, "#2c5490");
    };
    ice(22, 22 - Math.round(wave(t, 48)), -0.25); ice(46, 21 + Math.round(wave(t, 48)), 0.3);
    arc(34, 21, 23, 5, 0.05, Math.PI - 0.05, "#ffffff", 2);
    arc(34, 22, 23, 5, 0.25, Math.PI - 0.25, "#80a8d8");
    const berry = (x, y, face) => {
      part(() => oval(x, y, 7, 7, ball(x, y, 8, 8, BERRY)), "#0c0830");
      for (const [i, j] of [[0, -5], [-2, -4], [2, -4], [-1, -3], [1, -3]]) px(x + i, y + j, "#150e3c");
      px(x, y - 4, "#8c94f0");
      rect(x - 4, y - 2, 2, 2, "#d8e0ff");
      if (face) { rect(x - 2, y, 1, 2, "#fffefd"); rect(x + 3, y, 1, 2, "#fffefd"); px(x, y + 3, "#fffefd"); px(x + 1, y + 3, "#fffefd"); px(x - 4, y + 2, "#e070b0"); px(x + 5, y + 2, "#e070b0"); }
    };
    berry(26, 16 - bob(0), true);
    berry(42, 15 - bob(Math.PI / 2), true);
    part(() => { const y = 16 - bob(0); poly([[33, y - 2], [37, y - 8], [41, y - 8], [37, y - 3]], "#46cc58"); line(34, y - 3, 39, y - 7, "#1e7c4c"); }, "#08281c");
    line(14, 26, 17, 55, "#ffffff", 2); line(19, 30, 20, 38, "#ffffff");
    line(53, 27, 50, 53, "#b4d4f4");
    for (const [x, y, d] of [[52, 46, 0], [50, 36, 17], [22, 51, 31]]) if ((t + d) % 48 < 30) { px(x, y, "#ffffff"); px(x, y + 1, "#a8c8f0"); }
    star(56, 11, 4 * pulse(t, 6, 10, 13, 19), "#d0b0ff");
    star(10, 12, 3 * pulse(t, 28, 32, 35, 41), "#d0b0ff");
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return blueberry_milk_swirl_16bit;
},
function(){
const japanese_suiban_stone_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const POT = ["#140f1c", "#241c30", "#3a2e48", "#5a4a6a", "#8a7a9c"];
  const SAND = ["#c9c3b4", "#e2ded0", "#f3f0e6", "#ffffff"];
  const ROCK = ["#1d1b26", "#2e2c3a", "#45434f", "#66646c", "#908e90"];
  const MOSS = ["#2c4a1c", "#47702a", "#6e9a38", "#a6c656"];
  function scene(f, a) {
    part(() => { ell(34, 49, 28, 12, POT); rect(14, 58, 8, 4, POT[1]); rect(46, 58, 8, 4, POT[1]); });
    part(() => ell(34, 44, 29, 13, ["#241c30", "#3a2e48", "#5a4a6a", "#8a7a9c", "#b4a6c4"]));
    part(() => ell(34, 44, 26, 11, SAND), "#1a1222");
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 90; i++) {
        const t = i / 90 * Math.PI * 2;
        const x = Math.round(30 + Math.cos(t) * (14 + k * 5)), y = Math.round(45 + Math.sin(t) * (4 + k * 2.6));
        const u = (x - 34) / 25, v = (y - 44) / 10;
        if (u * u + v * v < 1) { px(x, y, "#b4ac9c"); px(x, y + 1, "#ffffff"); }
      }
    }
    const sweep = f * 2 - 14;
    for (let y = 33; y <= 55; y++) {
      for (let i = 0; i < 4; i++) {
        const x = sweep + Math.round((55 - y) * 0.6) + i;
        const u = (x - 34) / 25, v = (y - 44) / 10;
        if (u * u + v * v < 0.94) px(x, y, i === 1 || i === 2 ? "#fff3a8" : "#fbeccb");
      }
    }
    part(() => {
      poly([[17, 46], [19, 35], [23, 30], [25, 19], [30, 13], [34, 17], [36, 27], [41, 31], [44, 45], [36, 49], [25, 49]], ROCK);
      poly([[30, 14], [34, 18], [35, 28], [31, 33], [29, 24]], ROCK[1]);
      seg(25, 20, 29, 15, ROCK[4]); seg(23, 31, 24, 24, ROCK[4]);
      seg(28, 26, 26, 37, ROCK[1]); seg(36, 30, 34, 42, ROCK[1]); seg(20, 37, 24, 34, ROCK[3]);
    });
    part(() => {
      ell(22, 45, 6, 3.4, MOSS); ell(29, 47, 5, 2.8, MOSS); ell(38, 45, 6, 3, MOSS);
      ell(36, 29, 4, 2.2, MOSS); ell(25, 29, 3, 1.8, MOSS);
      for (const p of [[20, 44], [27, 46], [37, 44], [35, 28]]) px(p[0], p[1], "#d8ee80");
    }, "#1c2e14");
    part(() => { ell(49, 46, 5.5, 3.8, ROCK); ell(48, 43, 2.5, 1.4, MOSS); });
    twinkle(f, 6, 29, 17, "#cfe0ff");
    twinkle(f, 30, 50, 39);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return japanese_suiban_stone_16bit;
},
function(){
const turmeric_dye_roots_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = ["#4a2410", "#70391a", "#985624", "#c07a34", "#dda255"];
  const CUT = ["#c2550a", "#e87a08", "#ff9f10", "#ffc41c", "#ffe050"];
  const DUST = ["#b86a08", "#dc8c0c", "#f6ae14", "#ffcc28", "#ffe766"];
  function knob(x0, y0, x1, y1, r) {
    part(() => {
      cap(x0, y0, x1, y1, r, r - 1, SKIN);
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
      for (let t = 0.22; t < 0.95; t += 0.22) {
        const x = x0 + dx * t, y = y0 + dy * t, nx = -dy / L * (r - 1), ny = dx / L * (r - 1);
        seg(x - nx, y - ny, x + nx * 0.3, y + ny * 0.3, SKIN[1]);
        seg(x - nx + dx / L, y - ny + dy / L, x + dx / L, y + dy / L, SKIN[4]);
      }
    });
  }
  function slice(x, y, rx, ry, ang) {
    part(() => {
      ell(x, y, rx, ry, SKIN[2], ang);
      ell(x, y, rx - 1.5, ry - 1.5, CUT, ang);
      ell(x, y, rx * 0.4, ry * 0.4, "#d8660a", ang);
      ell(x, y, rx * 0.22, ry * 0.22, "#ffb414", ang);
      px(x - 2, y - 2, "#fff4a0"); px(x - 1, y - 2, "#fff4a0");
    });
  }
  function scene(f, a) {
    knob(34, 38, 16, 14, 5); knob(22, 22, 11, 23, 3.6); knob(19, 17, 24, 9, 3);
    knob(36, 38, 50, 15, 5); knob(45, 23, 57, 24, 3.6); knob(47, 18, 44, 9, 3);
    knob(33, 46, 32, 14, 5.5); knob(32, 24, 37, 17, 3.2);
    slice(32, 12, 6, 4.2, 0);
    slice(15, 13, 4.6, 3.6, -0.7);
    slice(51, 14, 4.6, 3.6, 0.7);
    knob(30, 44, 14, 34, 4.6); knob(38, 44, 54, 35, 4.6);
    part(() => {
      poly([[22, 34], [45, 34], [44, 40], [23, 40]], ["#8a6a3a", "#b8945a", "#e2c488"]);
      for (let x = 23; x < 45; x += 3) seg(x, 39, x + 2, 35, "#7a5a2c");
      ell(45, 39, 3, 2.6, ["#8a6a3a", "#b8945a", "#e2c488"]);
      path([[45, 40], [49, 45], [48, 48]], "#c8a466"); path([[44, 41], [45, 47]], "#c8a466");
    });
    part(() => {
      poly([[8, 61], [14, 55], [22, 49], [28, 45], [33, 47], [40, 49], [50, 55], [59, 61], [52, 63], [15, 63]], DUST);
      for (let i = 0; i < 46; i++) {
        const x = 14 + (i * 23) % 40, y = 52 + (i * 7) % 10;
        px(x, y, i % 3 === 0 ? "#fff29a" : i % 3 === 1 ? "#d07c08" : "#ffc41c");
      }
      seg(28, 46, 18, 55, "#fff29a");
    }, "#6a3404");
    slice(51, 54, 6.5, 5, -0.3);
    for (let i = 0; i < 9; i++) {
      const t = ((f + i * 16 / 3) % 48) / 48;
      const x = 8 + (i * 19) % 52 + Math.sin(t * Math.PI * 2 + i) * 2.5;
      const y = 52 - t * 30 - (i % 3) * 3;
      glint(x, y, i % 2 ? "#ffb400" : "#ffd83a");
      if (t > 0.15 && t < 0.75) { glint(x + 1, y, "#e88e00"); glint(x, y - 1, "#fff29a"); }
    }
    twinkle(f, 4, 30, 10);
    twinkle(f, 26, 52, 52);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return turmeric_dye_roots_16bit;
},
function(){
const marimbula_bass_box_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1;
      const c = tone(r, Math.floor(Math.max(0, Math.cos((u + 0.4) * 1.15)) * r.length));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function note(x, y, c) {
    part(() => {
      ell(x, y + 5, 2.2, 1.7, c);
      rect(x + 2, y - 1, 1, 6, c);
      rect(x + 3, y - 1, 2, 2, c);
      px(x + 4, y + 1, c);
    });
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ["#5a2c12", "#85461c", "#ab642a", "#cd8a42", "#eab468"];
  const METAL = ["#4c5a70", "#7c8ca4", "#aebccc", "#dce8f0", "#ffffff"];
  function scene(f, a) {
    part(() => { rect(12, 58, 7, 5, WOOD[0]); rect(49, 58, 7, 5, WOOD[0]); });
    part(() => poly([[13, 9], [55, 9], [60, 18], [8, 18]], ["#85461c", "#cd8a42", "#eab468", "#f8d08c"]));
    part(() => {
      poly([[8, 18], [61, 18], [61, 60], [8, 60]], ["#85461c", "#ab642a", "#bc7634", "#cd8a42"]);
      for (let y = 23; y < 58; y += 7) {
        for (let x = 9; x < 60; x++) if ((x * 7 + y * 3) % 23 < 15) px(x, y + Math.round(Math.sin(x * 0.17 + y) * 1.4), "#8e4c1e");
      }
      rect(8, 18, 53, 2, WOOD[4]); rect(8, 58, 53, 2, WOOD[1]);
      for (const p of [[11, 22], [57, 22], [11, 55], [57, 55]]) { rect(p[0], p[1], 2, 2, "#d8c070"); px(p[0], p[1], "#fff4b0"); }
    });
    part(() => ell(34, 42, 13, 13, ["#d89c50", "#f4c878"]));
    part(() => { ell(34, 42, 10.5, 10.5, "#2a1210"); ell(34, 44, 9, 8, "#3c1c14"); });
    const active = Math.floor(f / 8), t = f % 8;
    const len = [23, 26, 29, 27, 24, 21];
    for (let i = 0; i < 6; i++) {
      const x = 18 + i * 6.4, hit = i === active;
      const bend = hit ? [4, -3, 3, -2, 2, -1, 1, 0][t] : 0;
      const x0 = Math.round(x), end = 25 + len[i] + bend;
      part(() => {
        cyl(x0, 22, 4, end - 22, METAL);
        rect(x0 + 1, end, 2, 1, METAL[2]);
        rect(x0, end - 4, 4, 2, hit && t < 5 ? "#ffe66d" : METAL[3]);
        px(x0 + 1, end - 7, W);
      });
      if (hit && t < 6) {
        const d = 2 + (t >> 1);
        for (let k = -1; k <= 1; k++) { glint(x0 - d + Math.abs(k), end - 2 + k * 2, "#fff29a"); glint(x0 + 3 + d - Math.abs(k), end - 2 + k * 2, "#fff29a"); }
      }
    }
    part(() => {
      poly([[14, 26], [55, 26], [55, 32], [14, 32]], ["#4a2410", "#6a3616", "#8e4c1e"]);
      rect(15, 27, 39, 1, "#b87a3a");
      for (let x = 17; x < 55; x += 8) { rect(x, 29, 2, 2, "#e8c45c"); px(x, 29, "#fff4b0"); }
    });
    const ny = 9 - Math.round(t * 0.5);
    if (t < 7) note(active % 2 ? 56 : 10, ny, active % 2 ? "#ff7a9a" : "#5ac8e8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return marimbula_bass_box_16bit;
},
function(){
const umbrella_drip_sleeve_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1;
      const c = tone(r, Math.floor(Math.max(0, Math.cos((u + 0.4) * 1.15)) * r.length));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function tube(p, r0, r1, r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r);
    }
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const NAVY = ["#101a48", "#1b2a66", "#263c88", "#3654a8", "#5478c8"];
  const PILE = ["#b0b8cc", "#d4dcea", "#f0f4fc", "#ffffff"];
  const HANDLE = ["#6a3414", "#9a5424", "#c87c38", "#eaa85c"];
  function scene(f, a) {
    part(() => {
      tube(bez([34, 24], [34, 17], [34, 16], 4), 2.6, 2.6, HANDLE);
      tube(bez([34, 16], [34, 7], [42, 8], 10), 2.6, 2.6, HANDLE);
      tube(bez([42, 8], [48, 10], [46, 15], 8), 2.6, 2.6, HANDLE);
    });
    part(() => ell(34, 23, 15, 5.5, ["#8890ac", "#b0b8cc", "#d4dcea"]));
    part(() => cyl(32, 15, 5, 11, ["#59607c", "#8a94b0", "#c0cade", "#eef4ff"]));
    part(() => {
      poly([[19, 25], [49, 25], [46, 54], [43, 60], [38, 63], [30, 63], [25, 60], [22, 54]], NAVY);
      for (let y = 25; y < 63; y++) {
        for (let x = 19; x < 50; x++) {
          const i = y * S + x;
          if (!g[i]) continue;
          const u = (x - 34) / 15;
          const k = u < -0.72 ? 1 : u < -0.45 ? 4 : u < -0.1 ? 3 : u < 0.35 ? 2 : u < 0.7 ? 1 : 0;
          g[i] = NAVY[k];
          const row = Math.floor((y - 28) / 8), dx = ((x - (row % 2 ? 21 : 26)) % 10 + 10) % 10, dy = ((y - 28) % 8 + 8) % 8;
          const d = Math.hypot(dx - 2, dy - 2);
          if (d < 2.2) g[i] = u > 0.55 ? "#aab8e0" : d < 1.2 && u < 0.1 ? "#ffffff" : "#e4ecff";
        }
      }
      seg(25, 59, 43, 59, "#0c1438");
    });
    part(() => {
      for (let i = 0; i <= 9; i++) {
        const t = i / 9 * Math.PI;
        ell(34 - Math.cos(t) * 15, 24 + Math.sin(t) * 5, 3.4, 3, PILE);
      }
      for (let x = 22; x < 48; x += 4) px(x, 28 + ((x >> 2) % 2), "#8890ac");
    });
    part(() => {
      tube(bez([20, 27], [6, 26], [10, 40], 14), 2, 2, ["#1b2a66", "#3654a8", "#6e92dc"]);
      tube(bez([10, 40], [13, 49], [23, 42], 14), 2, 2, ["#1b2a66", "#3654a8", "#6e92dc"]);
    });
    part(() => { ell(22, 41, 3, 3, ["#c8a83c", "#ecd060", "#fff2a0"]); px(22, 41, "#8a6a14"); });
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      const x = [44, 30, 39][i], y0 = [31, 36, 30][i];
      if (t < 30) {
        const y = y0 + Math.round(t * t / 36);
        part(() => {
          ell(x, y + 1, 2, 2.2, ["#4aa8e8", "#8ad4ff", "#d8f4ff"]);
          px(x, y - 2, "#8ad4ff"); px(x - 1, y, W);
        }, "#12306a");
      } else if (t < 38) star(x, y0 + 26, [2, 3, 3, 2, 2, 1, 1, 0][t - 30], "#8ad4ff");
    }
    twinkle(f, 10, 26, 34, "#8ad4ff");
    twinkle(f, 34, 52, 24, "#8ad4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return umbrella_drip_sleeve_16bit;
},
function(){
const fx_volcanic_ash_plume_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const ASH = ["#1a161c", "#2b262e", "#413a43", "#5b535b", "#7a7076", "#9c9092"];
  const HOT = ["#2a1418", "#4a1e1c", "#6e2c20", "#98441e", "#c86420"];
  function puff(x, y, r, hot, seed) {
    part(() => {
      const ramp = hot ? HOT : ASH;
      ell(x, y, r, r * 0.88, ramp);
      ell(x - r * 0.62, y + r * 0.2, r * 0.55, r * 0.52, ramp);
      ell(x + r * 0.62, y + r * 0.12, r * 0.55, r * 0.55, ramp);
      ell(x - r * 0.2 + (seed % 3), y - r * 0.55, r * 0.55, r * 0.5, ramp);
      if (r > 6) {
        const cx = x + (seed % 2 ? 2 : -3), cy = y + 2;
        path([[cx - 3, cy], [cx - 1, cy + 2], [cx + 2, cy + 1]], "#ff7a18");
        px(cx - 1, cy + 2, "#ffd040");
      }
      for (const q of [[-0.55, -0.35], [-0.35, -0.55], [-0.15, -0.95], [-0.85, 0.05]]) {
        const qx = x + q[0] * r, qy = y + q[1] * r;
        rect(qx, qy, 2, 1, ramp[hot ? 4 : 5]);
      }
    }, hot ? "#2a1418" : "#2b262e");
  }
  function scene(f, a) {
    const list = [];
    for (let i = 0; i < 6; i++) list.push({ t: ((f / 48 + i / 6) % 1), i });
    list.sort((p, q) => q.t - p.t);
    part(() => poly([[22, 63], [28, 48], [40, 48], [46, 63]], HOT));
    for (const p of list) {
      const t = p.t;
      const r = t < 0.8 ? 6.5 + t * 8 : 12.9 - (t - 0.8) * 30;
      const x = 34 + Math.sin(p.i * 2.4 + t * 3) * (2 + t * 7);
      const y = 54 - t * 40;
      puff(x, y, r, t < 0.17, p.i);
    }
    part(() => {
      poly([[14, 63], [23, 55], [29, 58], [34, 56], [40, 59], [46, 55], [55, 63]], ["#1d1418", "#35222a", "#52343a"]);
      path([[24, 56], [27, 60], [26, 62]], "#ff6a10"); path([[45, 56], [42, 60], [44, 62]], "#ff6a10");
      path([[30, 59], [34, 58], [39, 60]], "#ffb428");
    });
    for (let i = 0; i < 20; i++) {
      const t = ((f + i * 12 / 5) % 48) / 48;
      const side = i % 2 ? 1 : -1;
      const x = 34 + side * (3 + ((i * 7) % 20) * t) + Math.sin(t * Math.PI * 4 + i) * 2.5;
      const y = 56 - t * (30 + (i * 11) % 22);
      const c = t < 0.35 ? "#ffe45c" : t < 0.7 ? "#ff8a18" : "#e8381c";
      glint(x, y, c);
      if (i % 3 === 0 && t < 0.8) { glint(x + 1, y, "#ff6a10"); glint(x, y + 1, "#c8281c"); glint(x + 1, y + 1, "#c8281c"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fx_volcanic_ash_plume_16bit;
}
]);
