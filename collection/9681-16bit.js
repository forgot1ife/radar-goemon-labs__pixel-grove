window.pixelBatch("9681-16bit",[
function(){
const play_billiard_8ball_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const a = t / 48 * TAU;
    const ox = Math.round(3 * Math.sin(a));
    const cx = 34 + ox, cy = 32, R = 24;
    const lon = 0.1 + ox * 0.17, lat = -0.02 + 0.16 * Math.cos(a);
    const wx = Math.sin(lon) * Math.cos(lat), wy = Math.sin(lat), wz = Math.cos(lon) * Math.cos(lat);
    const sweep = -1.7 + Math.max(0, Math.min(1, (t - 16) / 24)) * 3.4;
    part(() => oval(34 + ox, 59, 19 - Math.abs(ox), 3, (x, y) => (y < 59 ? "#2f2342" : "#5a4a70")), null);
    part(() => oval(cx, cy, R, R, (x, y) => {
      const u = (x - cx) / (R + 0.5), v = (y - cy) / (R + 0.5);
      const rr = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - rr));
      const l = Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
      const dot = u * wx + v * wy + z * wz;
      if (dot > 0.868) return pick(["#8d86ab", "#b9b4d0", "#dddbea", "#f4f3fa", "#ffffff"], 0.22 + l * 0.85, x, y, 0.7);
      if (dot > 0.842) return "#6a618c";
      const band = Math.abs(u * 0.8 + v * 0.6 - sweep) < 0.1;
      if (rr > 0.7 && rr < 0.9 && u * 0.6 + v * 0.75 > 0.55) return band ? "#a9a0d8" : "#6d63a0";
      return pick(["#0b0712", "#140f21", "#201934", "#31284c", "#493d6c"], l * 0.95 + 0.04 + (band ? 0.28 : 0), x, y, 0.7);
    }), OL, 2);
    const hx = Math.round(-ox * 0.6), hy = Math.round(Math.cos(a));
    arc(cx + hx, cy + hy, 19, 19, 3.5, 4.35, "#e9e6ff", 2);
    arc(cx + hx, cy + hy, 16, 16, 3.65, 4.15, "#7f74b4", 1);
    rect(cx - 17 + hx, cy - 3 + hy, 2, 3, "#c9c2f0");
    rect(cx - 9 + hx, cy - 16 + hy, 3, 2, "#ffffff");
    spark(56 + ox, 12, 4 * bump(t, 28, 44), "#cfe9ff");
    spark(10, 46, 3 * bump(t, 4, 18), "#cfe9ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_billiard_8ball_16bit;
},
function(){
const play_pinball_bumper_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const k0 = (t + 10) % 48;
    const since = Math.min((k0 - 12 + 48) % 48, (k0 - 36 + 48) % 48);
    const flash = since < 9 ? 1 - since / 9 : 0;
    const hot = flash > 0.3;
    const push = since < 4 ? 2 : 0;
    const where = f => {
      const s = ((f % 48) + 48) % 48;
      if (s >= 12 && s < 36) { const q = (s - 12) / 24; return [52 - 36 * q, 20 - 10 * Math.sin(Math.PI * q)]; }
      const q = ((s - 36 + 48) % 48) / 24;
      return [16 + 36 * q, 20 - 10 * Math.sin(Math.PI * q)];
    };
    part(() => oval(34, 51, 25, 10, (x, y) => pick(["#4a4c72", "#7a7ea6", "#aab0d0", "#e2e6f6"], (60 - y) / 18 + (34 - x) / 90, x, y, 1)));
    oval(34, 50, 20, 8, hot ? "#ffd75a" : "#5d4a78");
    const side = (x, y) => pick(["#5a0c22", "#8d1630", "#c92838", "#f24a48", "#ff9480"], Math.max(0, Math.cos(((x - 34) / 18 + 0.45) * 1.2)), x, y, 0.8);
    part(() => { rect(17, 36, 35, 14, side); oval(34, 49, 17, 7, side); });
    for (let k = 0; k < 4; k++) {
      const x = 20 + k * 9, y = k === 1 || k === 2 ? 49 : 47;
      const on = hot || (k + Math.floor(t / 6)) % 2 === 0;
      part(() => rect(x, y, 2, 4, on ? "#fff3a0" : "#b4601c"), "#4a0a1c");
    }
    part(() => { arc(34, 42, 18, 7, 0.02, Math.PI - 0.02, (x, y) => pick(["#6a6e98", "#b4bada", "#ffffff"], 1 - (x - 14) / 40, x, y, 1), 2); });
    part(() => oval(34, 36 + push, 21, 13, (x, y) => (x < 24 ? "#d8343c" : x < 46 ? "#a81c30" : "#70102a")));
    part(() => oval(34, 32 + push, 21, 13, ball(29, 28 + push, 30, 20, ["#8d1630", "#c22436", "#ee3b40", "#ff6a5c", "#ffa590"])), "#4a0a1c");
    for (let k = 0; k < 8; k++) {
      const g = k / 8 * TAU + 0.39;
      const x = Math.round(33.5 + Math.cos(g) * 17), y = Math.round(31.5 + push + Math.sin(g) * 10.5);
      const on = hot || (k + Math.floor(t / 4)) % 2 === 0;
      part(() => rect(x, y, 2, 2, on ? "#fff8c0" : "#ffad2e"), "#6a1020");
    }
    part(() => oval(34, 31 + push, 13, 8, ball(31, 28 + push, 17, 12, hot
      ? ["#f0a020", "#ffd23c", "#ffec70", "#fff8b8", "#ffffff"]
      : ["#b85a10", "#e88a18", "#ffbc28", "#ffdd48", "#fff29a"])), "#7a2410");
    const star = [];
    for (let k = 0; k < 10; k++) {
      const g = k / 10 * TAU - Math.PI / 2, r = k % 2 ? 3.2 : 7.4;
      star.push([34 + Math.cos(g) * r, 31.5 + push + Math.sin(g) * r * 0.72]);
    }
    part(() => poly(star, hot ? "#ffffff" : "#e8333c"), hot ? "#e8861c" : "#7a1020");
    if (!hot) rect(33, 29 + push, 2, 2, "#ff8a7a");
    if (flash > 0) {
      const reach = Math.round((1 - flash) * 2);
      for (const [x, y, dx, dy] of [[12, 27, -1, -0.3], [12, 40, -1, 0.3], [56, 27, 1, -0.3], [56, 40, 1, 0.3]]) {
        part(() => line(x + dx * reach, y + dy * reach, x + dx * (reach + 3 + flash * 2), y + dy * (reach + 3 + flash * 2), "#ffe45c", 2), "#b8561c");
      }
    }
    const [bx, by] = where(k0);
    for (const lag of [4, 2]) {
      const [qx, qy] = where(k0 - lag);
      if (Math.abs(qx - bx) > 2) part(() => rect(Math.round(qx) - 1, Math.round(qy) - 1, lag === 2 ? 3 : 2, lag === 2 ? 3 : 2, "#cdd6f4"), "#7c86b4");
    }
    const x = Math.round(bx), y = Math.round(by);
    part(() => oval(x, y, 6, 6, (i, j) => {
      const u = (i - x) / 6.5, v = (j - y) / 6.5;
      if (u * u + v * v > 0.62 && u * 0.6 + v * 0.8 > 0.55) return "#c9a4c8";
      return pick(["#353860", "#545887", "#7b80ad", "#a7aed3", "#d3daf2", "#f4f6ff"], 0.56 - u * 0.34 - v * 0.52, i, j, 0.6);
    }));
    rect(x - 3, y - 3, 2, 2, "#ffffff");
    px(x - 1, y - 4, "#ffffff");
    spark(x < 34 ? x + 5 : x - 5, y + 4, since < 5 ? 4 - since * 0.6 : 0, "#fff06a", "#c8641c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_pinball_bumper_16bit;
},
function(){
const play_gachapon_capsule_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const a = t / 48 * TAU;
    const th = 0.2 * Math.sin(2 * a);
    const cx = 34 + Math.round(21 * th), cy = 33, R = 24;
    const cs = Math.cos(th), sn = Math.sin(th);
    const at = (u, v) => [cx + u * cs - v * sn, cy + u * sn + v * cs];
    part(() => oval(cx, 60, 18, 2.5, "#5a4a70"), null);
    part(() => oval(cx, cy, R, R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
      const nx = dx / (R + 0.5), ny = dy / (R + 0.5);
      const rr = nx * nx + ny * ny, z = Math.sqrt(Math.max(0, 1 - rr));
      const l = Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * z);
      const seam = 1 + 5 * Math.sqrt(Math.max(0, 1 - (u / R) * (u / R)));
      if (v > seam + 2.5) {
        if (rr > 0.76 && nx * 0.6 + ny * 0.8 > 0.6) return "#ff7db4";
        return pick(["#7c0f4c", "#ab1a63", "#dc2f7e", "#fb4f98", "#ff7fb6", "#ffb4d5"], l * 0.96 + 0.06, x, y, 0.7);
      }
      if (v > seam + 1.5) return "#6a0f44";
      if (v > seam - 1.5) return pick(["#c24886", "#f27ab0", "#ffb3d4", "#ffe3f0"], l + 0.1, x, y, 0.5);
      if (v > seam - 2.5) return "#8a4a84";
      const ix = u / (R - 3), iy = (v - seam + 2) / 9;
      if (ix * ix + iy * iy < 1) return iy < -0.7 ? "#fdeaf6" : pick(["#e79cc8", "#f3b8da", "#fbd3ea"], 0.5 - ix * 0.4 + iy * 0.3, x, y, 0.8);
      if (rr > 0.84) return ny < -0.2 && nx < 0.3 ? "#a8d8f4" : "#77b0dc";
      return pick(["#9ccdee", "#b6dff8", "#cfeeff", "#e6f8ff"], l * 0.75 + 0.2, x, y, 1);
    }), OL, 2);
    const bob = Math.round(1.2 * Math.sin(4 * a));
    const [sx, sy] = at(0, -8 + bob);
    const star = [];
    for (let k = 0; k < 10; k++) {
      const g = k / 10 * TAU - Math.PI / 2 + th * 1.8, r = k % 2 ? 6 : 11.5;
      star.push([sx + Math.cos(g) * r, sy + Math.sin(g) * r]);
    }
    const lit = t % 24 >= 6 && t % 24 < 14;
    part(() => poly(star, (x, y) => {
      const k = (x - sx) * 0.6 + (y - sy);
      return k < -5 ? "#fffbc4" : k < 1 ? (lit ? "#fff06a" : "#ffdf3a") : k < 5 ? "#ffc421" : "#f09412";
    }), "#8a430c");
    const ex = Math.round(sx), ey = Math.round(sy);
    rect(ex - 4, ey - 1, 2, 3, "#3a1a18"); rect(ex + 2, ey - 1, 2, 3, "#3a1a18");
    px(ex - 4, ey - 1, "#ffffff"); px(ex + 2, ey - 1, "#ffffff");
    rect(ex - 6, ey + 2, 2, 1, "#ff8a5c"); rect(ex + 4, ey + 2, 2, 1, "#ff8a5c");
    px(ex - 1, ey + 2, "#8a2c14"); px(ex, ey + 3, "#8a2c14"); px(ex + 1, ey + 2, "#8a2c14");
    arc(cx, cy, 19.5, 19.5, 3.45 + th, 4.45 + th, "#ffffff", 2);
    arc(cx, cy, 19.5, 19.5, 4.65 + th, 4.85 + th, "#ffffff", 2);
    const [gx, gy] = at(-12, 13);
    part(() => oval(gx, gy, 3, 2, "#ffd9ea"), "#ff7fb6");
    for (const u of [8, 13]) {
      const [hx, hy] = at(u, 16);
      rect(Math.round(hx), Math.round(hy), 2, 2, "#6a0f44");
      px(Math.round(hx) + 1, Math.round(hy) + 2, "#ff9cc6");
    }
    spark(sx + 14, sy - 6, 3 * bump(t, 6, 18), "#fff06a", "#c8741c");
    spark(sx - 15, sy + 3, 3 * bump(t, 28, 40), "#fff06a", "#c8741c");
    spark(cx + 18, cy - 21, 3 * bump(t, 34, 48), "#cfe9ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_gachapon_capsule_16bit;
},
function(){
const play_confetti_popper_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function clamp(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function art(t) {
    const k = (t + 14) % 48;
    const p = 1 - Math.pow(1 - clamp((k - 3) / 11), 2);
    const fall = clamp((k - 22) / 24);
    const kick = k >= 2 && k < 7 ? 2 : 0;
    const ax = 10 - kick, ay = 59 + kick, mx = 28 - kick, my = 41 + kick;
    const len = Math.hypot(mx - ax, my - ay), half = 13;
    path([[ax, ay], [ax + 2, ay + 4], [ax + 6, ay + 4], [ax + 9, ay + 1], [ax + 12, ay + 3]], OL, 3);
    path([[ax, ay], [ax + 2, ay + 4], [ax + 6, ay + 4], [ax + 9, ay + 1], [ax + 12, ay + 3]], "#ffd84a", 1);
    part(() => field(ax - 6, my - 14, mx + 14, ay + 6, (x, y) => {
      const q = ((x - ax) - (y - ay)) * 0.7071, s = ((x - ax) + (y - ay)) * 0.7071;
      if (q < -0.5 || q > len) return null;
      const w = half * q / len + 0.7;
      if (Math.abs(s) > w) return null;
      const u = s / w, l = Math.max(0, Math.cos((u + 0.45) * 1.2));
      const band = q + u * u * 3;
      if ((band > 10 && band < 14) || (band > 21 && band < 25) || q < 3) return pick(["#a85a10", "#e89a1c", "#ffcc34", "#fff09a"], l, x, y, 0.8);
      if ((Math.round(q) % 8 === 2) && Math.abs(Math.round(s) % 6) === 2) return "#ffd9d0";
      return pick(["#650d24", "#9c1630", "#d42a38", "#f9504a", "#ff9a86"], l, x, y, 0.8);
    }), OL, 1);
    const mouth = (ra, rb, c) => field(mx - 15, my - 15, mx + 15, my + 15, (x, y) => {
      const m = ((x - mx) + (y - my)) * 0.7071, n = ((x - mx) - (y - my)) * 0.7071;
      return (m / ra) * (m / ra) + (n / rb) * (n / rb) <= 1 ? (typeof c === "function" ? c(x, y, m, n) : c) : null;
    });
    part(() => mouth(14, 6, (x, y, m) => (m < -5 ? "#fff6a8" : m < 4 ? "#ffcc34" : "#d8871a")));
    part(() => mouth(11, 3.8, (x, y, m, n) => (n > 0.8 ? "#8a1a30" : "#46091e")), "#8a430c");
    const s0 = clamp((k - 34) / 13);
    if (k > 3) {
      const ends = [[12, 12, "#2cc8f0", "#bff4ff"], [34, 11, "#ffd42c", "#fff6a0"], [55, 19, "#ff5ea8", "#ffc4e0"], [57, 43, "#4ccc4a", "#c2f59a"]];
      ends.forEach(([ex, ey, c, hi], i) => {
        const sx = mx + 3, sy = my - 3, dx = ex - sx, dy = ey - sy, d = Math.hypot(dx, dy);
        const pts = [];
        for (let n = 0; n <= 20; n++) {
          const s = s0 + (p - s0) * n / 20;
          const wave = 3.2 * Math.sin(s * 11 - k * 0.55 + i * 2) * Math.min(1, s * 3);
          pts.push([sx + dx * s - dy / d * wave, sy + dy * s + dx / d * wave + fall * fall * 7 * s]);
        }
        if (p - s0 < 0.04) return;
        part(() => {
          for (let n = 1; n <= 20; n++) line(pts[n - 1][0], pts[n - 1][1], pts[n][0], pts[n][1], (n + i) % 6 < 3 ? c : hi, 2);
        });
      });
      const bits = ["#ff5ea8", "#ffd42c", "#2cc8f0", "#8a6cff", "#ff7a3c", "#4ccc4a"];
      for (let i = 0; i < 11; i++) {
        const g = -2.05 + i * 0.205, d = (17 + (i * 11) % 19) * p;
        const x = Math.round(mx + 3 + Math.cos(g) * d + Math.sin(k * 0.4 + i) * fall * 2);
        const y = Math.round(my - 3 + Math.sin(g) * d + fall * fall * 12);
        if (k > 43 && (i + k) % 2) continue;
        const flip = (i + Math.floor(k / 3)) % 3;
        part(() => rect(x, y, flip === 0 ? 3 : 2, flip === 1 ? 3 : 2, bits[i % 6]));
      }
      const shrink = 1 - clamp((k - 36) / 11);
      [[21, 19, "#ffe45c", 5], [47, 13, "#8ae4ff", 4], [53, 31, "#ff9ccc", 5]].forEach(([ex, ey, c, r], i) => {
        const x = mx + (ex - mx) * p, y = my + (ey - my) * p + fall * fall * 8;
        const size = r * shrink * (0.4 + 0.6 * p);
        if (size < 1.2) return;
        const pts = [];
        for (let n = 0; n < 10; n++) {
          const g = n / 10 * TAU - Math.PI / 2 + Math.sin(k * 0.26 + i) * 0.4, q = n % 2 ? size * 0.55 : size * 1.1;
          pts.push([x + Math.cos(g) * q, y + Math.sin(g) * q]);
        }
        part(() => poly(pts, c));
        px(x - 1, y - 1, "#ffffff");
      });
    }
    if (k >= 2 && k < 8) spark(mx + 6, my - 6, 7 - Math.abs(k - 4) * 1.5, "#ffe45c", "#e8741c");
    if (k < 3 || k > 45) spark(mx + 7, my - 7, 2, "#ffe45c", "#e8741c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_confetti_popper_16bit;
},
function(){
const med_hospital_bed_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }

  function art(t) {
    const a = t / 48 * TAU;
    const steel = ["#4a4e76", "#777da6", "#a9b0d2", "#dce2f4", "#ffffff"];
    const tube = (pts, w = 3) => part(() => {
      for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], "#a9b0d2", w);
      for (let i = 1; i < pts.length; i++) line(pts[i - 1][0] - 1, pts[i - 1][1] - 1, pts[i][0] - 1, pts[i][1] - 1, "#eef1fc", 1);
    });
    const wheel = (x, y, r) => {
      part(() => oval(x, y, r, r, "#3b3550"));
      oval(x, y, r - 2, r - 2, "#b9bfd9");
      px(x - 1, y - 2, "#8a86a8");
    };
    tube([[18, 46], [18, 56]]); tube([[63, 46], [63, 55]]);
    wheel(18, 58, 3); wheel(63, 57, 3);
    tube([[17, 40], [17, 15]]); tube([[64, 40], [64, 27]]);
    part(() => poly([[9, 24], [16, 17], [16, 35], [9, 42]], (x, y) => pick(["#9fb4da", "#bccdea", "#d8e4f7", "#eef4ff"], 1 - (y - 16) / 28 + 0.1, x, y, 1)));
    tube([[9, 23], [17, 15]]);
    rect(11, 27, 3, 7, "#e8343f"); rect(10, 29, 5, 3, "#e8343f");
    tube([[30, 36], [30, 25], [33, 23], [51, 23], [54, 25], [54, 36]], 2);
    tube([[36, 24], [36, 34]], 2); tube([[42, 24], [42, 34]], 2); tube([[48, 24], [48, 34]], 2);
    part(() => poly([[10, 42], [57, 42], [57, 49], [10, 49]], (x, y) => (y < 44 ? "#f4f5ff" : y < 47 ? "#d9daee" : "#b7b7d6")));
    part(() => poly([[57, 42], [63, 34], [63, 42], [57, 49]], (x, y) => (y < 42 ? "#c3c3de" : "#9f9fc4")));
    part(() => poly([[16, 34], [63, 34], [57, 42], [10, 42]], (x, y) => (y < 36 ? "#dfe1f4" : y < 40 ? "#f6f7ff" : "#ffffff")), "#6a648c");
    const hem = x => 52 + Math.round(1.6 * Math.sin(x * 0.45 - a * 2));
    const crest = x => 31 - Math.round(2 * Math.max(0, Math.sin((x - 29) / 34 * Math.PI)) + 0.8 * Math.sin(x * 0.3 - a * 2));
    solid(() => poly([[17, 28], [22, 29], [29, 27], [31, 30], [29, 34], [28, 39], [22, 38], [13, 40], [12, 37], [16, 33]], "#ffffff"),
      ["#4e7fbd", "#6fa4da", "#92c6f0", "#b9e1fb", "#def3ff", "#ffffff"], 5, "#2c3f6e");
    path([[17, 33], [20, 35], [25, 34]], "#6fa4da", 1);
    part(() => rect(9, 49, 50, 4, (x, y) => steel[y === 49 ? 3 : y === 50 ? 2 : y === 51 ? 1 : 0]));
    part(() => poly([[57, 49], [64, 40], [64, 44], [58, 53]], "#777da6"));
    part(() => {
      field(26, 25, 64, 56, (x, y) => {
        const left = y < 42 ? 27 + (42 - y) * 0.55 : 27;
        const right = y < 34 ? 63 : y < 43 ? 63 - (y - 34) * 0.7 : 57;
        if (x < left || x > right || y < crest(x) || y > hem(x)) return null;
        const wave = Math.sin((x + (y - 32) * 0.7) * 0.42 - a * 2);
        if (x < left + 5) return y < 42 ? (wave > 0.4 ? "#ffffff" : "#eef0fc") : "#c7cbe8";
        if (x < left + 6) return "#7f8cbc";
        if (y === 42 || y === 43) return "#b4e2ff";
        const l = (y < 42 ? 0.6 : 0.3) + wave * 0.2 - (x > 56 ? 0.1 : 0) - (y >= hem(x) - 1 ? 0.22 : 0);
        return pick(["#27508e", "#356cb0", "#4789cf", "#62a8e8", "#8ac6f6", "#bce4ff"], l, x, y, 0.8);
      });
    }, "#1f2c56");
    tube([[9, 61], [9, 23]]); tube([[58, 61], [58, 35]]);
    wheel(9, 62, 4); wheel(58, 62, 4);
    part(() => poly([[58, 36], [63, 30], [63, 43], [58, 49]], (x, y) => (y - (58 - x) < 34 ? "#eef4ff" : y - (58 - x) < 39 ? "#cfdcf4" : "#aabfe4")));
    tube([[58, 35], [64, 27]]);
    spark(32, 16, 4 * bump(t, 2, 20), "#ffe45c", "#c8741c");
    spark(47, 22, 3 * bump(t, 18, 34), "#8ae4ff", "#2c6fb0");
    spark(55, 13, 4 * bump(t, 30, 48), "#ffe45c", "#c8741c");
    spark(41, 12, 2 * bump((t + 24) % 48, 14, 38), "#ff9ccc", "#a83c74");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_hospital_bed_16bit;
},
function(){
const med_tablet_sheet_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const q = (t + 10) % 48;
    const hop = q < 26 ? Math.sin(Math.PI * q / 26) : 0;
    const card = (x0, y0, x1, y1, c) => field(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + 5 - x, 0, x - x1 + 5), dy = Math.max(y0 + 5 - y, 0, y - y1 + 5);
      return dx * dx + dy * dy <= 28 ? (typeof c === "function" ? c(x, y) : c) : null;
    });
    part(() => card(13, 11, 52, 63, "#6d709a"));
    const sweep = t * 3.4 - 14;
    part(() => card(10, 9, 49, 61, (x, y) => {
      if (x === 11 || y === 10) return "#ffffff";
      if (x >= 48 || y >= 60) return "#9093b8";
      const band = x + y - sweep;
      if (band > 0 && band < 6) return "#ffffff";
      if (band > 9 && band < 12) return "#f1f4ff";
      if (x % 3 === 0 && y % 3 === 0) return "#9a9fc4";
      const g = 0.5 + 0.34 * Math.sin((x - y * 0.45) * 0.19) - (y - 9) / 220;
      return pick(["#a3a8cc", "#b7bcdc", "#cbd0ea", "#dfe3f6"], g, x, y, 1);
    }));
    for (let x = 13; x < 47; x += 4) { rect(x, 26, 2, 1, "#70749e"); rect(x, 27, 2, 1, "#f4f6ff"); rect(x, 43, 2, 1, "#70749e"); rect(x, 44, 2, 1, "#f4f6ff"); }
    for (let y = 12; y < 59; y += 4) { rect(29, y, 1, 2, "#70749e"); rect(30, y, 1, 2, "#f4f6ff"); }
    const pill = (x, y, r) => {
      part(() => oval(x, y, r, r, ball(x - 1, y - 1, r + 2, r + 2, ["#a9a8c8", "#cccce2", "#e6e7f4", "#fafaff", "#ffffff"], 0.5)), "#4a4470");
      line(x - 3, y + 2, x + 2, y - 3, "#b4b3d0", 1);
      line(x - 2, y + 2, x + 3, y - 3, "#ffffff", 1);
    };
    [[20, 18], [39, 18], [20, 35], [39, 35], [20, 52], [39, 52]].forEach(([x, y], i) => {
      const open = i === 1 && hop > 0.2;
      part(() => oval(x, y, 7.6, 7.6, (px0, py0) => {
        const d = (px0 - x) + (py0 - y);
        return d < -5 ? "#8f93bc" : d > 5 ? "#f6f8ff" : "#cdd3ee";
      }), "#6d709a");
      if (open) {
        part(() => oval(x, y, 4.6, 4.6, (i0, j0) => (j0 < y - 1 ? "#2e2846" : "#4c446a")), "#8388b0");
        poly([[x - 5, y - 1], [x - 1, y + 1], [x - 4, y + 3]], "#f4f6ff");
        poly([[x + 5, y - 2], [x + 2, y + 1], [x + 5, y + 3]], "#b4b9dc");
        poly([[x - 2, y + 5], [x + 1, y + 2], [x + 3, y + 5]], "#dfe3f6");
        return;
      }
      pill(x, y, 5);
      arc(x, y, 6.5, 6.5, 3.4, 4.5, "#ffffff", 1);
      px(x + 4, y + 4, "#ffffff");
    });
    if (hop > 0.2) {
      const x = Math.round(39 + 14 * hop), y = Math.round(18 - 7 * hop);
      pill(x, y, 6);
      rect(x - 3, y - 3, 2, 2, "#ffffff");
    }
    if (q > 2 && q < 12) {
      const d = Math.min(4, q - 2);
      for (const [x0, y0, x1, y1] of [[50, 24, 53, 27], [55, 22, 59, 23], [46, 9, 45, 7]]) {
        part(() => line(x0 + (x1 - x0) * d / 8, y0 + (y1 - y0) * d / 8, x1 + (x1 - x0) * d / 8, y1 + (y1 - y0) * d / 8, "#8ae4ff", 1), "#2c6fb0");
      }
    }
    spark(56, 48, 4 * bump(t, 18, 34), "#cfe9ff");
    spark(8, 8, 3 * bump(t, 34, 48), "#cfe9ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_tablet_sheet_16bit;
},
function(){
const med_gauze_roll_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }

  function art(t) {
    const a = t / 48 * TAU;
    const top = ["#8b8db4", "#b3b6d4", "#d2d5ea", "#ebedf8", "#fdfdff", "#ffffff"];
    const mid = s => 46 + 8 * Math.sin(s * 2.3) + 3 * s * Math.sin(s * 5.6 - 2 * a);
    const halfW = s => 6 + 2.6 * s;
    part(() => {
      for (let x = 27; x <= 61; x++) {
        const s = (x - 27) / 34, m = mid(s), h = halfW(s);
        const slope = mid(Math.min(1, s + 0.06)) - mid(Math.max(0, s - 0.06));
        for (let y = Math.round(m - h); y <= Math.round(m + h); y++) {
          const edge = y - (m - h) < 1.4 || (m + h) - y < 1.4;
          let l = 0.72 - slope * 0.13 - (y - m) / (h * 7);
          if (edge) l -= 0.2;
          if ((x + y) % 3 === 0 && y % 2 === 0) l -= 0.16;
          px(x, y, Math.abs(y - m - h * 0.55) < 0.8 ? "#a9cdf2" : pick(top, l, x, y, 0.7));
        }
      }
      for (let i = 0; i < 6; i++) {
        const m = mid(1), y = Math.round(m - halfW(1) + 2 + i * 2.8);
        const len = i % 2 ? 1 : 3;
        rect(61, y, len, 1, i % 2 ? "#d2d5ea" : "#fdfdff");
      }
    });
    const cx0 = 18, cx1 = 44, cy = 27, rx = 10, ry = 17;
    part(() => field(cx0, cy - ry, cx1 + rx, cy + ry, (x, y) => {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) return null;
      const bulge = rx * Math.sqrt(1 - v * v);
      if (x > cx1 + bulge) return null;
      let l = 0.1 + 0.92 * Math.max(0, Math.cos((v + 0.45) * 1.15));
      if ((x + y) % 3 === 0 && y % 2 === 0) l -= 0.13;
      const lap = x - bulge * 0.95;
      if (Math.abs(lap - 23) < 0.7 || Math.abs(lap - 36) < 0.7) l -= 0.28;
      if (Math.abs(lap - 24.4) < 0.7 || Math.abs(lap - 37.4) < 0.7) l += 0.14;
      if (Math.abs(v - 0.5) < 0.05) return x % 4 === 0 ? "#86aede" : "#a9cdf2";
      return pick(top, l, x, y, 0.7);
    }), OL, 2);
    part(() => oval(cx0, cy, rx, ry, (x, y) => {
      const u = (x - cx0) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      const r = Math.hypot(u, v), g = Math.atan2(v, u) / TAU + 0.5;
      const turn = (r * 4.6 - g) % 1;
      if (r < 0.2) return r < 0.11 ? "#4c4a74" : "#77769e";
      if (((turn + 1) % 1) < 0.2) return "#9598bf";
      return pick(["#c3c6e0", "#dde0f1", "#f1f2fb", "#ffffff"], 0.62 - u * 0.25 - v * 0.35, x, y, 0.8);
    }), "#5a557e");
    line(29, 13, 41, 13, "#ffffff", 1);
    line(31, 14, 36, 14, "#ffffff", 1);
    spark(56, 13, 4 * bump(t, 4, 22), "#8ae4ff", "#2c6fb0");
    spark(10, 53, 3 * bump(t, 26, 42), "#8ae4ff", "#2c6fb0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_gauze_roll_16bit;
},
function(){
const med_hot_water_bottle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }

  function art(t) {
    const a = t / 48 * TAU;
    const s = 1.7 * Math.sin(2 * a);
    const lean = y => Math.round(s * (60 - y) / 30);
    const red = ["#5c0b22", "#87102a", "#b51b30", "#de2f38", "#f8554a", "#ff8a70", "#ffbca4"];
    const shape = (y0, y1, wid, c) => {
      for (let y = y0; y <= y1; y++) {
        const w = wid(y), o = 34 + lean(y);
        for (let x = Math.round(o - w); x <= Math.round(o + w); x++) px(x, y, c);
      }
    };
    part(() => shape(60, 64, y => (y < 62 ? 6 : 5), (x, y) => (y < 62 ? "#de2f38" : "#87102a")));
    rect(32 + lean(62), 62, 5, 1, "#3c0a1c");
    solid(() => {
      shape(16, 25, y => 6 + Math.pow(Math.max(0, y - 18) / 7, 2) * 9, "#ffffff");
      shape(24, 61, y => {
        if (y < 33) return 19 * Math.sqrt(Math.max(0, 1 - Math.pow((33 - y) / 11, 2))) + 0.4;
        if (y > 51) return 19 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 51) / 11.5, 2))) + 0.4;
        return 19.4 - Math.sin((y - 33) / 18 * Math.PI) * 1.2;
      }, "#ffffff");
    }, red, 9, OL, 0.6, -0.02);
    for (let y = 29; y <= 56; y++) {
      const o = 34 + lean(y);
      for (let u = -14; u <= 14; u++) {
        const corner = Math.max(0, Math.abs(u) - 9) + Math.max(0, Math.abs(y - 42.5) - 9);
        if (corner > 9) continue;
        const g1 = ((u + y) % 8 + 8) % 8, g2 = ((u - y) % 8 + 8) % 8;
        if (g1 === 0 || g2 === 0) px(o + u, y, u + y * 0.3 < 10 ? "#8a0f28" : "#6a0c24");
        else if (g1 === 1 || g2 === 7) px(o + u, y, u * 0.7 + (y - 42) < -6 ? "#ff8a70" : "#ee4440");
      }
    }
    const hx = 34 + lean(42), hy = 41;
    part(() => {
      oval(hx - 3.5, hy - 1, 4, 4, "#fff0e4"); oval(hx + 3.5, hy - 1, 4, 4, "#fff0e4");
      poly([[hx - 7, hy + 1], [hx + 7, hy + 1], [hx, hy + 8]], "#fff0e4");
    }, "#6a0c24");
    line(hx + 2, hy + 5, hx + 6, hy + 1, "#ffc4bc", 2);
    px(hx - 5, hy - 2, "#ffffff"); px(hx - 4, hy - 3, "#ffffff");
    const brass = ["#8a4c14", "#c57c1c", "#f0ac30", "#ffd65c", "#fff2a8"];
    const cyl = o => (x, y) => pick(brass, Math.max(0, Math.cos(((x - o) / 8 + 0.4) * 1.25)), x, y, 0.6);
    const n = 34 + lean(10);
    part(() => shape(14, 16, () => 9.5, cyl(34 + lean(15))), "#4a200c");
    part(() => shape(7, 13, y => (y === 7 ? 5 : 6.4), cyl(n)), "#4a200c");
    for (let x = -4; x <= 4; x += 3) rect(n + x, 9, 1, 4, "#a8621a");
    line(34 + lean(30) - 12, 33, 34 + lean(30) - 8, 29, "#ffd0bc", 2);
    rect(34 + lean(40) - 15, 37, 2, 6, "#ff9c84");
    [[9, 0], [59, 12], [12, 24], [57, 36]].forEach(([x, off], i) => {
      const p = ((t + off) % 48) / 48;
      const y = Math.round(54 - p * 40), dx = Math.round(Math.sin(p * 9 + i) * 2);
      const r = p < 0.15 ? 1 : p > 0.82 ? 1 : 2;
      part(() => { rect(x + dx - r, y, r * 2 + 1, 1, "#ffbe3c"); rect(x + dx, y - r, 1, r * 2 + 1, "#ffbe3c"); px(x + dx, y, "#fff6c0"); }, "#c05a1c");
    });
    [[13, 1], [55, -1]].forEach(([x, dir], i) => {
      const off = Math.round(t / 4) % 2;
      part(() => {
        for (let k = 0; k < 13; k++) {
          const y = 22 - k - off;
          if ((k + Math.floor(t / 3) * 1) % 12 > 8) continue;
          const sx = x + Math.round(Math.sin(k * 0.55 - a * 4 + i * 2) * 2);
          rect(sx, y, 2, 1, "#ffe2d4");
        }
      }, "#d0646c");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_hot_water_bottle_16bit;
},
function(){
const med_cotton_balls_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const a = t / 48 * TAU;
    const inShape = (x, y, cy, grow) => {
      const u = (x - 34) / (28 + grow), v = (y - cy) / (14 + grow);
      if (u * u + v * v > 1) return false;
      const du = (x - 34) / (11 - grow), dv = (y - cy - 16) / (8 - grow);
      return du * du + dv * dv >= 1;
    };
    const steel = ["#474a72", "#6b70a0", "#9ba2c8", "#c9d0ea", "#eef2ff", "#ffffff"];
    part(() => field(4, 40, 64, 66, (x, y) => {
      for (let k = 7; k >= 1; k--) if (inShape(x, y - k, 43, 0)) {
        const u = (x - 34) / 28;
        return pick(steel, 0.52 - u * 0.3 + 0.28 * Math.exp(-Math.pow((u + 0.55) * 7, 2)) + 0.2 * Math.exp(-Math.pow((u - 0.4) * 9, 2)) - (inShape(x, y - 1, 43, 0) ? 0.14 : 0), x, y, 0.8);
      }
      return null;
    }));
    part(() => field(4, 27, 64, 59, (x, y) => (inShape(x, y, 43, 0) ? pick(steel, 0.92 - (y - 29) / 70 - (x - 6) / 260, x, y, 0.8) : null)));
    part(() => field(6, 30, 62, 56, (x, y) => (inShape(x, y, 43, -3.2) ? pick(steel, 0.18 + (y - 32) / 40 + (x - 34) / 200, x, y, 1) : null)), "#5b5f8c");
    const glint = Math.round(t * 2.4 - 20);
    field(6, 30, 62, 62, (x, y) => {
      const d = x + y - 40 - glint;
      return d >= 0 && d < 3 && inShape(x, y, 43, 0) && !inShape(x, y, 43, -3.2) ? "#ffffff" : null;
    });
    const puff = (cx, cy, r, ph) => {
      const dy = Math.round(1.2 * Math.sin(2 * a + ph)), breathe = 0.3 * Math.sin(4 * a + ph);
      const y = cy + dy;
      part(() => oval(cx + 1, cy + r - 1, r - 1, 3, "#565a86"), null);
      solid(() => {
        oval(cx, y, r - 2 + breathe, r - 3, "#ffffff");
        for (let k = 0; k < 8; k++) {
          const g = k / 8 * TAU + ph;
          oval(cx + Math.cos(g) * (r - 4), y + Math.sin(g) * (r - 5), 4 + breathe, 4 + breathe, "#ffffff");
        }
      }, ["#8e8ab4", "#b4b2d2", "#d4d3ea", "#ecedf9", "#fbfbff", "#ffffff"], 8, "#4a3f68", 1.1, 0.03);
      for (const [ux, uy, g] of [[-3, -3, 3.6], [3, 1, 0.4], [-2, 4, 0.9], [4, -4, 4.2]]) {
        arc(cx + ux, y + uy, 3, 3, g, g + 1.5, "#c6c4e0", 1);
      }
      px(cx - 4, y - 5, "#ffffff"); rect(cx - 6, y - 4, 2, 2, "#ffffff");
    };
    puff(20, 34, 11, 0.4);
    puff(48, 35, 11, 4.4);
    puff(34, 30, 13, 2.3);
    spark(9, 44, 4 * bump(t, 6, 22), "#cfe9ff");
    spark(57, 52, 3 * bump(t, 28, 44), "#cfe9ff");
    spark(55, 14, 4 * bump(t, 18, 36), "#8ae4ff", "#2c6fb0");
    spark(11, 17, 3 * bump((t + 24) % 48, 14, 34), "#8ae4ff", "#2c6fb0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_cotton_balls_16bit;
},
function(){
const med_health_heart_cross_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const k = t % 24;
    const s = 1 + 0.09 * bump(k, 1, 8) + 0.055 * bump(k, 8, 14);
    const cx = 34, cy = 36, R = 21.7 * s;
    solid(() => field(4, 3, 64, 64, (x, y) => {
      const X = (x - cx) / R, Y = -(y - cy) / R;
      const q = X * X + Y * Y - 1;
      return q * q * q - X * X * Y * Y * Y <= 0 ? "#ffffff" : null;
    }), ["#5e0724", "#8c0d2b", "#bb1532", "#e32a3c", "#fc4a4c", "#ff7a6e", "#ffaa9c"], 12, OL, 0.7, -0.03);
    arc(cx - 12 * s, cy - 11 * s, 8 * s, 8 * s, 3.2, 4.6, "#ffc2b8", 2);
    rect(Math.round(cx - 21 * s), Math.round(cy - 7 * s), 2, 3, "#ff9c90");
    const m = v => cx + v * s, n = v => cy - 2 + v * s;
    const plus = [[m(-4), n(-13)], [m(4), n(-13)], [m(4), n(-4)], [m(13), n(-4)], [m(13), n(4)], [m(4), n(4)], [m(4), n(13)], [m(-4), n(13)], [m(-4), n(4)], [m(-13), n(4)], [m(-13), n(-4)], [m(-4), n(-4)]];
    const shine = t * 2.6 - 40;
    part(() => poly(plus, (x, y) => {
      const d = (x - cx) + (y - cy) - shine + 20;
      if (d > 0 && d < 4) return "#fff8b4";
      const l = (x - cx) * 0.5 + (y - cy + 2);
      return l < -6 ? "#ffffff" : l < 6 ? "#f8f4ff" : l < 13 ? "#e2dcf2" : "#c8bfe2";
    }), "#76081f", 2);
    line(m(-2), n(-11), m(-2), n(-4), "#ffffff", 1);
    const beat = bump(k, 5, 17);
    if (beat > 0.25) {
      const reach = Math.round((k - 5) / 12);
      for (const [x0, y0, dx, dy] of [[10, 15, -0.8, -1], [58, 15, 0.8, -1], [10, 47, -1, 0.5], [58, 47, 1, 0.5]]) {
        part(() => line(x0 + dx * reach, y0 + dy * reach, x0 + dx * (reach + 3 * beat), y0 + dy * (reach + 3 * beat), "#ff7a6e", 2), "#8c0d2b");
      }
    }
    spark(Math.round(m(10)), Math.round(n(-10)), 4 * bump(t, 2, 18), "#ffe45c", "#a8561c");
    spark(34, 9, 3 * bump(t, 18, 32), "#ffe45c", "#a8561c");
    spark(56, 55, 4 * bump(t, 26, 44), "#ff9ccc", "#8c1d54");
    spark(11, 57, 3 * bump((t + 24) % 48, 16, 36), "#ff9ccc", "#8c1d54");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_health_heart_cross_16bit;
}
]);
