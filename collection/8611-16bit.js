window.pixelBatch("8611-16bit",[
function(){
const gui_ship_wind_compass_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const BRASS = ["#5a3308", "#8a540e", "#bd8218", "#e8b030", "#ffd95c", "#fff4b0"];
    const TEAL = ["#0b5a68", "#0f8a92", "#19bcb6", "#59e6d2", "#c4fff0"];
    // 巡る追い風の矢印
    const spin = t / 48 * TAU;
    for (let i = 0; i < 4; i++) {
      const a0 = spin + i * TAU / 4;
      const hot = Math.round(2 + Math.sin(spin * 2 + i * TAU / 4));
      part(() => {
        const outer = ring(34, 34, 27, 27, 12, a0, a0 + 0.9);
        const inner = ring(34, 34, 22.5, 22.5, 12, a0 + 0.9, a0);
        poly([...outer, ...inner], TEAL[hot]);
        const am = a0 + 0.86;
        poly([[34 + Math.cos(am) * 28.5, 34 + Math.sin(am) * 28.5], [34 + Math.cos(a0 + 1.34) * 25, 34 + Math.sin(a0 + 1.34) * 25], [34 + Math.cos(am) * 20.5, 34 + Math.sin(am) * 20.5]], TEAL[Math.min(4, hot + 1)]);
      }, "#082c40");
      path(ring(34, 34, 25.6, 25.6, 12, a0 + 0.08, a0 + 0.8), TEAL[Math.min(4, hot + 2)]);
      for (let k = 1; k < 4; k++) px(34 + Math.cos(a0 - k * 0.13) * 25, 34 + Math.sin(a0 - k * 0.13) * 25, TEAL[3 - (k >> 1)]);
    }
    // 真鍮の丸枠
    part(() => oval(34, 34, 20, 20, (x, y) => {
      const d = Math.hypot(x - 34, y - 34);
      const l = (-(x - 34) - (y - 34)) / 28;
      return pick(BRASS, d > 17.5 ? 0.55 + l * 0.6 : 0.55 - l * 0.6, x, y, 0.6);
    }));
    part(() => oval(34, 34, 15, 15, grad(34, 19, 34, 49, ["#8fd4f6", "#62b4ea", "#3c86cc", "#2862a8"], 1)), "#3d2204");
    for (let i = 0; i < 8; i++) {
      const x = 34 + Math.cos(i * TAU / 8) * 17.8, y = 34 + Math.sin(i * TAU / 8) * 17.8;
      px(x, y, "#fff4b0"); px(x + 1, y + 1, "#5a3308");
    }
    // 海
    for (let y = 40; y <= 48; y++) {
      for (let x = 20; x <= 48; x++) {
        if ((x - 34) ** 2 + (y - 34) ** 2 > 220) continue;
        const w = y - 41 - Math.round(Math.sin((x + t * 0.5) * TAU / 8));
        if (w < 0) continue;
        px(x, y, w === 0 ? "#e8fbff" : w < 3 ? "#1f5ea8" : "#163f7c");
      }
    }
    // 帆船
    const b = Math.round(wave(t, 24)), belly = wave(t, 24, 1);
    const sail = (p) => poly(p, grad(27, 22, 42, 38, ["#ffffff", "#f4f8ff", "#cfdcf0", "#a9bcdc"], 0.5));
    line(29, 22 + b, 29, 39 + b, "#3d2204");
    line(38, 24 + b, 38, 39 + b, "#3d2204");
    part(() => sail([[28, 24 + b], ...bez([24, 25 + b], [30 + belly, 30 + b], [23, 36 + b], 8), [31, 36 + b]]), "#1c3a68");
    part(() => sail([[37, 26 + b], ...bez([33, 27 + b], [38 + belly, 31 + b], [32, 36 + b], 8), [42, 36 + b], ...bez([42, 35 + b], [45 + belly, 30 + b], [39, 26 + b], 8)]), "#1c3a68");
    part(() => poly([[22, 38 + b], [30, 40 + b], [40, 40 + b], [46, 36 + b], [43, 44 + b], [27, 44 + b]], grad(34, 37, 34, 45, ["#e0a052", "#a86428", "#6e3a14"], 0.5)), "#2c1404");
    line(25, 41 + b, 43, 41 + b, "#fff0c0");
    part(() => poly([[29, 21 + b], [35, 22 + b + Math.round(wave(t, 12))], [29, 24 + b]], "#f04a3c"), "#5a1010");
    // 北の指針と硝子の反射
    part(() => poly([[34, 10], [38, 17], [34, 16], [30, 17]], "#f04a3c"), "#3d0c0c");
    px(34, 13, "#ffb0a0");
    path(ring(34, 34, 13, 13, 16, 3.4, 4.4), "#e8fbff");
    twinkle(t, 6, 21, 21, 4, "#fff6b0");
    twinkle(t, 30, 47, 47, 3, "#fff6b0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_ship_wind_compass_16bit;
},
function(){
const veh_grape_harvest_tractor_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const hop = Math.round(1.2 * wave(t, 16) + 0.3) + 1;
    const RED = ["#5a0c18", "#8c1420", "#c22428", "#ea4034", "#ff7a58"];
    const LEAF = ["#14401c", "#1f6428", "#349030", "#58b83c", "#96da52"];
    function wheel(x, y, r, dim) {
      part(() => oval(x, y, r - 1, r, ball(x, y, r, r + 1, dim ? ["#15101c", "#231c2c", "#342c40"] : ["#1a1424", "#30283c", "#4a425a", "#6c647e"])));
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12 + t * TAU / 48 * 2;
        const c = Math.cos(a), s = Math.sin(a);
        line(x + c * (r - 2.6), y + s * (r - 1.6), x + c * (r - 1), y + s * r, dim ? "#4a425a" : "#8a829c");
      }
      part(() => oval(x, y, r * 0.48, r * 0.52, ball(x, y, r * 0.6, r * 0.6, dim ? ["#7a5410", "#a87814", "#c89420"] : ["#a86c08", "#e0a414", "#ffd02c", "#fff088"])));
      for (let i = 0; i < 4; i++) {
        const a = i * TAU / 4 + t * TAU / 48 * 2;
        px(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, "#6a4404");
      }
      rect(Math.round(x), Math.round(y), 2, 2, "#fff6c0");
    }
    const leg = (x0, y0, x1, y1, ramp) => {
      part(() => poly([[x0 - 3, y0], [x0 + 3, y0], [x1 + 2, y1], [x1 - 2, y1]], tube(Math.min(x0, x1) - 3, Math.max(x0, x1) + 3, ramp, 0.4)));
    };
    // 奥側の車輪と脚
    leg(27, 24 + hop, 25, 48, ["#4a0a14", "#6e101c", "#8c1420", "#a81c24"]);
    leg(51, 24 + hop, 54, 48, ["#4a0a14", "#6e101c", "#8c1420", "#a81c24"]);
    wheel(25, 49, 7, true);
    wheel(54, 49, 7, true);
    // またぐ葡萄の垣根
    for (const x of [16, 33, 48]) part(() => rect(x, 36, 2, 20, "#a8703a"), "#3d2208");
    line(11, 42, 55, 42, "#8a5a2a"); line(11, 50, 55, 50, "#8a5a2a");
    const clumps = [[13, 45, 4], [20, 42, 5], [28, 45, 5], [36, 42, 5.5], [44, 45, 5], [51, 43, 5], [55, 46, 3.5]];
    clumps.forEach((c, i) => {
      const sw = Math.round(0.6 * wave(t, 24, i));
      part(() => oval(c[0] + sw, c[1], c[2], c[2] * 0.82, ball(c[0] + sw, c[1], c[2] + 1, c[2], LEAF, 0.9)), "#0c2810");
      px(c[0] + sw - 2, c[1] - 2, "#c8f47a"); px(c[0] + sw - 1, c[1] - 3, "#c8f47a");
    });
    for (const [x, y] of [[21, 46], [36, 47], [49, 47]]) {
      for (const [dx, dy] of [[-2, 0], [1, 0], [0, 2], [3, 2], [-1, 4], [2, 4], [1, 6]]) {
        part(() => { rect(x + dx, y + dy, 2, 2, "#7c36b0"); px(x + dx, y + dy, "#d49af4"); }, "#2e0c48");
      }
    }
    // 手前の脚と車輪
    leg(15, 26 + hop, 13, 50, RED);
    leg(40, 26 + hop, 42, 50, RED);
    wheel(14, 52, 8.6, false);
    wheel(43, 52, 9, false);
    // 上部の車台と運転席
    const y = hop;
    part(() => poly([[11, 23 + y], [45, 23 + y], [57, 19 + y], [57, 25 + y], [45, 30 + y], [11, 30 + y]], grad(20, 22 + y, 24, 31 + y, RED.slice().reverse(), 0.5)));
    line(12, 24 + y, 44, 24 + y, "#ff9c78");
    for (let x = 15; x < 42; x += 5) rect(x, 27 + y, 3, 1, "#5a0c18");
    part(() => poly([[19, 9 + y], [41, 9 + y], [43, 23 + y], [17, 23 + y]], grad(18, 8 + y, 40, 24 + y, RED.slice().reverse(), 0.5)));
    part(() => poly([[41, 9 + y], [50, 7 + y], [53, 19 + y], [43, 23 + y]], "#8c1420"));
    const glass = grad(20, 10 + y, 36, 22 + y, ["#e8fbff", "#a4dcf6", "#64acdc", "#3c78b0"], 0.7);
    part(() => poly([[21, 11 + y], [39, 11 + y], [40, 21 + y], [20, 21 + y]], glass));
    part(() => poly([[43, 11 + y], [48, 10 + y], [50, 18 + y], [44, 20 + y]], glass));
    line(30, 11 + y, 30, 21 + y, "#5a0c18");
    line(23, 19 + y, 29, 13 + y, "#ffffff"); line(33, 20 + y, 36, 17 + y, "#ffffff");
    // 運転手
    part(() => oval(34, 16 + y, 2.4, 2.4, "#ffc9a0"), "#4a2410");
    rect(32, 13 + y, 5, 2, "#ffd02c"); px(33, 16 + y, K); px(35, 16 + y, K);
    rect(32, 19 + y, 6, 2, "#2862a8");
    part(() => poly([[17, 6 + y], [42, 6 + y], [52, 5 + y], [52, 8 + y], [43, 10 + y], [17, 10 + y]], grad(30, 5 + y, 30, 10 + y, ["#ffffff", "#e4eaf4", "#a8b4cc"], 0.3)));
    part(() => rect(24, 3 + y, 4, 3, (t % 12) < 6 ? "#ffd02c" : "#f08418"), "#5a3308");
    if (t % 12 < 6) { px(22, 4 + y, "#f0a818"); px(29, 4 + y, "#f0a818"); }
    part(() => oval(14, 25 + y, 2, 2, "#fff088"), "#5a3308");
    // 土けむり
    for (let i = 0; i < 2; i++) {
      const u = (t + i * 12) % 24;
      if (u < 14) part(() => oval(52 + u * 0.4, 59 - u * 0.35, 2.6 - u * 0.14, 2.2 - u * 0.12, "#d8b888"), "#8a6840");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_grape_harvest_tractor_16bit;
},
function(){
const med_sterile_tray_wrap_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const BLU = ["#1c4478", "#2c64a0", "#428cc4", "#66b4de", "#94d4f0", "#c8eefc"];
    const puff = Math.round(0.8 * wave(t, 48));
    const TL = [20, 12 - puff], TR = [59, 17 - puff], BR = [46, 40], BL = [6, 33];
    // 側面
    part(() => poly([BL, BR, [46, 55], [27, 57], [8, 47]], grad(8, 32, 38, 58, [BLU[3], BLU[3], BLU[2], BLU[2], BLU[1]], 0.6)));
    part(() => poly([BR, TR, [59, 32], [46, 55]], grad(46, 30, 60, 46, [BLU[2], BLU[1], BLU[1], BLU[0]], 0.6)));
    // 上面
    part(() => poly([...bez(TL, [40, 11 - puff], TR, 10), ...bez(TR, [55, 30], BR, 10), ...bez(BR, [25, 40], BL, 10), ...bez(BL, [10, 20 - puff], TL, 10)], (x, y) => {
      let l = 0.95 - (x + y - 30) / 110;
      l += (hash(x * 7 + y * 131) - 0.5) * 0.08;
      return pick(BLU, l, x, y, 0.8);
    }));
    // 封筒折りの重なり
    part(() => poly([TL, [32, 26], [30, 29], BL, [10, 27]], grad(8, 18, 30, 32, [BLU[5], BLU[4], BLU[3]], 0.8)), BLU[1]);
    part(() => poly([TR, [37, 27], [39, 30], BR, [54, 29]], grad(38, 20, 56, 36, [BLU[4], BLU[3], BLU[2]], 0.8)), BLU[0]);
    path([BL, [30, 46], BR], BLU[1]);
    path([[8, 36], [30, 48], [46, 41]], BLU[4]);
    path([[27, 57], [30, 46]], BLU[0]);
    path([[59, 19], [50, 35], [46, 55]], BLU[0]);
    path(bez([21, 13 - puff], [40, 12 - puff], [57, 17 - puff], 16), "#e8faff");
    // 白い封テープ
    const tape = [[34, 13 - puff], [45, 15 - puff], [33, 39], [22, 37]];
    const sweep = (t * 2) % 72 - 12;
    const gloss = (base, dark) => (x, y) => {
      const d = (x + y) - 30 - sweep;
      if (d >= 0 && d < 4) return "#ffffff";
      if (d >= 4 && d < 8) return "#fffce8";
      return pick(dark, base - (x + y - 40) / 90, x, y, 0.6);
    };
    part(() => poly(tape, gloss(0.75, ["#c4ccdc", "#dce2ee", "#eef2f8", "#f8fafc"])), "#3c5c8c");
    part(() => poly([[22, 37], [33, 39], [33, 56], [22, 53]], gloss(0.5, ["#a4aec4", "#c4ccdc", "#dce2ee"])), "#3c5c8c");
    for (let i = 0; i < 4; i++) {
      const x = 37 - i * 3, y = 17 + i * 6;
      line(x, y, x + 5, y + 2, i % 2 ? "#a4aec4" : "#8c96b0");
    }
    // 緑の滅菌確認印
    part(() => poly([[32, 24], [39, 25], [37, 31], [30, 30]], grad(30, 24, 39, 31, ["#8cf0a4", "#2cb454", "#157a38"], 0.4)), "#0c4420");
    path([[32, 27], [34, 29], [37, 26]], "#ffffff");
    rect(25, 45, 5, 3, "#2cb454"); px(25, 45, "#8cf0a4");
    twinkle(t, 4, 24, 16, 4);
    twinkle(t, 22, 55, 19, 3);
    twinkle(t, 36, 11, 33, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_sterile_tray_wrap_16bit;
},
function(){
const body_duck_serrated_bill_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const open = pulse(t % 24, 2, 8, 12, 18);
    const ang = 0.04 + 0.36 * open;
    const ORG = ["#9c3c08", "#cc5c0c", "#ee8412", "#ffaa1c", "#ffcc3c", "#ffe884"];
    const WH = ["#8c94bc", "#b8c0dc", "#dce4f4", "#f8faff", "#ffffff"];
    // 羽毛の頭
    part(() => poly([[7, 56], [8, 40], [12, 46], [22, 44], [28, 52], [24, 56], [20, 54], [15, 59], [12, 54]], grad(8, 40, 22, 60, WH.slice().reverse(), 0.6)), "#3c3c6c");
    part(() => oval(19, 27, 13, 18.5, ball(19, 27, 15, 20, WH)), "#3c3c6c");
    for (const [x, y] of [[10, 35], [14, 41], [9, 25], [18, 46], [23, 42]]) path([[x, y], [x + 2, y + 2], [x + 4, y + 1]], "#b8c0dc");
    part(() => poly([[13, 10], [12, 4], [17, 8], [20, 3], [21, 9]], "#f8faff"), "#3c3c6c");
    // 目
    if (t >= 34 && t < 37) line(16, 21, 22, 21, K, 2);
    else {
      part(() => oval(19, 20, 3, 4, K), "#8c94bc");
      rect(17, 17, 2, 3, W); px(20, 22, "#b8c0dc");
    }
    oval(16, 28, 3, 1.6, "#ffb4bc");
    // 口の中
    const R = (p) => rot(p, ang, 27, 36);
    part(() => poly([[25, 32], [56, 35], ...R([[56, 37], [28, 42]])], grad(28, 30, 50, 52, ["#b4284c", "#8c1438", "#5c0828"], 0.6)));
    if (open > 0.4) part(() => poly(R([[29, 37], [38, 33], [47, 35], [48, 38], [32, 40]]), "#f8708c"), "#8c1438");
    // 下くちばし
    const low = [[26, 36], [55, 37], ...bez([59, 37], [59, 42], [51, 43], 6), ...bez([52, 43], [36, 48], [24, 42], 8)];
    part(() => poly(R(low), grad(30, 34, 38, 52, ORG.slice(0, 5).reverse(), 0.6)));
    path(R(bez([29, 43], [40, 45], [55, 41])), "#ffcc3c");
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 3;
      part(() => poly(R([[x, 37.5], [x + 2, 37.5], [x + 1, 34.5]]), "#fff4cc"), "#9c3c08");
    }
    // 上くちばし
    const up = [[24, 20], ...bez([29, 19], [36, 27], [48, 26], 8), ...bez([48, 26], [61, 26], [61, 34], 8), ...bez([61, 34], [61, 38], [55, 37], 6), [28, 35], [24, 37]];
    part(() => poly(up, (x, y) => {
      let l = 1.0 - (y - 20) / 22 - (x - 28) / 200;
      return pick(ORG, l, x, y, 0.7);
    }));
    path(bez([30, 23], [38, 30], [49, 29]), "#ffe884");
    path(bez([49, 29], [55, 29], [58, 32]), "#fff4b8");
    path([[28, 33], [56, 35]], "#cc5c0c");
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 3;
      part(() => poly([[x, 36], [x + 2, 36], [x + 1, 39]], "#fff8dc"), "#9c3c08");
    }
    part(() => oval(39, 27, 3, 1.3, "#8c3008"), "#ffcc3c");
    part(() => poly([[56, 30], [60, 32], [60, 36], [56, 36]], "#cc5c0c"), "#9c3c08");
    // しずく
    const u = (t + 10) % 24;
    const dy = u < 10 ? 0 : (u - 10) * (u - 10) * 0.13;
    const size = u < 10 ? u / 10 : 1;
    if (u < 22) {
      const y = 41 + dy;
      part(() => {
        oval(56, y + 1, 1 + size, 1 + size, ball(56, y + 1, 3, 3, ["#2c8cd0", "#64c4f4", "#c8f0ff", "#ffffff"]));
        px(56, y - 1 - size, "#c8f0ff"); px(56, y - 2 - size, "#c8f0ff");
      }, "#1c4c8c");
      px(55, y, W);
    }
    twinkle(t, 14, 50, 29, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_duck_serrated_bill_16bit;
},
function(){
const play_japanese_karuta_fly_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    // 畳
    part(() => poly([[13, 36], [55, 36], [63, 57], [5, 57]], (x, y) => {
      const v = (y - 36) / 21;
      const u = (x - 34) / (21 + 8 * v);
      let c = pick(["#4c7428", "#648c30", "#7ca83c", "#98c050"], 0.7 - u * 0.25 - v * 0.2, x, y, 0.7);
      if (y % 2 === 0 && Math.floor((u + 2) * 14 + (y >> 1)) % 3 === 0) c = "#b4d468";
      return c;
    }), "#1c2c10");
    part(() => poly([[5, 57], [63, 57], [62, 61], [6, 61]], (x) => (x % 4 < 2 ? "#1c3c34" : "#2c5448")), "#0c1c18");
    line(6, 57, 62, 57, "#d8b860");
    function card(cx, cy, w, h, ang, sx, sy, kind, back) {
      const map = (u, v) => {
        const x = u * sx, y = v * sy;
        return [cx + x * Math.cos(ang) - y * Math.sin(ang), cy + x * Math.sin(ang) + y * Math.cos(ang)];
      };
      const box = (hw, hh) => [map(-hw, -hh), map(hw, -hh), map(hw, hh), map(-hw, hh)];
      part(() => poly(box(w / 2, h / 2), back ? "#1f7a48" : "#e0342c"));
      poly(box(w / 2 - 2, h / 2 - 2), back ? "#2c9c5c" : "#fff4dc");
      if (back) {
        path([...box(w / 2 - 3, h / 2 - 3), map(-w / 2 + 3, -h / 2 + 3)], "#ffd858");
        return;
      }
      if (Math.abs(sx) < 0.3) return;
      const blob = (u, v, r, c) => poly(ring(0, 0, r, r, 10).map(q => map(u + q[0], v + q[1])), c);
      const big = h > 15;
      if (kind === 0) {
        for (let i = 0; i < 5; i++) blob(Math.cos(i * TAU / 5) * (big ? 3 : 1.4), -2 + Math.sin(i * TAU / 5) * (big ? 3 : 1.4), big ? 2.2 : 1.2, "#f46c94");
        blob(0, -2, big ? 1.6 : 1, "#ffd030");
        if (big) { poly([map(-5, 8), map(-1, 3), map(1, 8)], "#2c8c54"); poly([map(0, 8), map(4, 4), map(5, 8)], "#1f6c40"); }
      } else if (kind === 1) {
        blob(0, -1, 2.6, "#e0342c");
        poly([map(-4, 5), map(0, 1), map(4, 5)], "#2862a8");
      } else {
        poly([map(-4, 4), map(0, -4), map(4, 4)], "#2862a8");
        poly([map(-1.5, -1), map(0, -4), map(1.5, -1)], "#ffffff");
      }
      for (let i = 0; i < 3; i++) px(...map(w / 2 - 3, -h / 2 + 3 + i * 2), K);
    }
    card(20, 43, 12, 14, -0.22, 1, 0.75, 2, false);
    card(49, 43, 12, 14, 0.24, 1, 0.75, 1, false);
    card(27, 51, 12, 14, 0.08, 1, 0.72, 1, false);
    card(46, 52, 12, 14, -0.12, 1, 0.72, 2, false);
    // 弾かれて飛ぶ札
    const k = Math.max(0, Math.min(1, (t - 8) / 34));
    const up = Math.sin(Math.PI * k);
    const cx = 35 + 9 * up, cy = 46 - 29 * up;
    const ang = k * TAU;
    const flip = Math.cos(k * TAU * 2);
    const sx = Math.abs(flip) < 0.18 ? 0.18 : Math.abs(flip);
    const sy = 0.74 + 0.26 * up;
    if (up > 0.05) part(() => oval(35 + 4 * up, 47, 7 - 3 * up, 3 - 1.4 * up, "#3c5c20"), null);
    card(cx, cy, 14 + Math.round(2 * up), 18 + Math.round(2 * up), ang, sx, sy, 0, flip < 0);
    // 払う勢いの線
    if (t >= 8 && t < 24) {
      const f = t - 8;
      for (let i = 0; i < 3; i++) {
        const r = 12 + i * 4;
        path(ring(36, 46, r + 4, r + 8, 16, 3.5 + f * 0.05, 3.5 + f * 0.05 + 1.1 - f * 0.05), i === 1 ? "#ffd858" : "#f09c28", i === 1 ? 2 : 1);
      }
      for (let i = 0; i < 6; i++) {
        const a = 3.4 + i * 0.5, d = 7 + f * 1.1;
        if (f < 10) star(35 + Math.cos(a) * d, 46 + Math.sin(a) * d * 0.7, f < 5 ? 2 : 1, "#fff6a0");
      }
    }
    twinkle(t, 28, 56, 14, 4, "#fff6a0");
    twinkle(t, 40, 14, 22, 3, "#fff6a0");
    twinkle(t, 0, 12, 26, 3, "#fff6a0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_japanese_karuta_fly_16bit;
},
function(){
const appl_electric_samovar_urn_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const SIL = ["#353c5c", "#59648a", "#8593b2", "#b4c2da", "#dce8f6", "#ffffff"];
    const BLK = ["#140e1c", "#2a2236", "#453c58", "#6c6484"];
    const chrome = (x0, x1) => (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let l = u < 0.1 ? 0.5 : u < 0.22 ? 0.82 : u < 0.34 ? 1 : u < 0.5 ? 0.7 : u < 0.64 ? 0.45 : u < 0.76 ? 0.2 : u < 0.9 ? 0.55 : 0.85;
      return pick(SIL, l, x, y, 0.7);
    };
    // 取っ手
    for (const s of [-1, 1]) {
      part(() => path(bez([34 + s * 15, 32], [34 + s * 24, 33], [34 + s * 18, 41], 10), "#8593b2", 3));
      part(() => oval(34 + s * 20, 34, 2.6, 2.6, ball(34 + s * 20, 34, 3, 3, BLK)));
    }
    // 脚と台座
    part(() => { poly([[20, 56], [26, 56], [23, 61], [17, 61]], chrome(17, 26)); poly([[42, 56], [48, 56], [51, 61], [45, 61]], chrome(42, 51)); });
    part(() => poly([[23, 51], [45, 51], [50, 57], [18, 57]], chrome(18, 50)));
    // 胴
    part(() => poly([[21, 27], [47, 27], [51, 31], [52, 40], [48, 49], [43, 53], [25, 53], [20, 49], [16, 40], [17, 31]], chrome(16, 52)));
    part(() => poly([[18, 26], [50, 26], [50, 30], [18, 30]], chrome(18, 50)));
    line(19, 33, 49, 33, "#59648a"); line(19, 34, 49, 34, "#ffffff");
    line(23, 50, 45, 50, "#59648a");
    path(bez([21, 37], [21, 46], [27, 50], 8), "#ffffff");
    // 首と急須受け
    part(() => poly([[27, 21], [41, 21], [44, 26], [24, 26]], chrome(24, 44)));
    // 小さな茶壺
    const POT = ["#8c1c30", "#b82c38", "#e04840", "#ff7c60", "#ffb498"];
    part(() => path(bez([42, 13], [50, 11], [44, 20], 10), "#b82c38", 3));
    part(() => poly([[27, 15], [23, 14], [20, 9], [23, 9], [25, 12], [28, 12]], "#e04840"));
    part(() => oval(34, 16, 10, 6, ball(34, 16, 11, 7, POT)));
    part(() => oval(34, 10, 5, 2, ball(34, 10, 6, 3, POT)));
    part(() => oval(34, 7, 2, 1.6, ["#e8b030"][0]));
    line(26, 17, 42, 17, "#ffd95c");
    for (const x of [28, 34, 40]) { px(x, 19, "#fff8e0"); px(x - 1, 20, "#fff8e0"); px(x + 1, 20, "#fff8e0"); }
    // 注ぎ口とレバー
    part(() => { rect(31, 42, 7, 6, tube(31, 38, ["#8593b2", "#b4c2da", "#ffffff"])); rect(33, 48, 3, 4, "#b4c2da"); });
    const lever = Math.round(pulse(t, 8, 12, 30, 34) * 2);
    part(() => { rect(33, 37 + lever, 3, 6, "#2a2236"); poly([[28, 36 + lever], [41, 36 + lever], [39, 39 + lever], [30, 39 + lever]], grad(30, 36 + lever, 30, 40 + lever, BLK.slice().reverse(), 0.3)); });
    line(30, 37 + lever, 36, 37 + lever, "#a49cbc");
    // 受け皿と湯
    part(() => { rect(29, 58, 11, 3, chrome(29, 40)); }, "#251728");
    line(30, 58, 38, 58, "#e8883c");
    if (t >= 12 && t < 34) {
      for (let y = 53; y < 58; y++) { px(34, y, (y + t) % 3 ? "#8fd8ff" : "#ffffff"); px(33, y, "#4ca8e0"); }
      px(32, 57, "#c8f0ff"); px(36, 57 - (t % 2), "#c8f0ff");
    }
    // 赤い保温灯
    const on = wave(t, 24) > -0.3;
    part(() => oval(44, 45, 2, 2, on ? "#ff3c2c" : "#8c1420"), "#353c5c");
    if (on) { px(43, 44, "#ffd0c0"); for (const [x, y] of [[44, 41], [44, 49], [40, 45], [48, 45]]) px(x, y, "#ff9078"); }
    // 湯気
    for (const [bx, by, dir, ph] of [[20, 13, -1, 0], [47, 14, 1, 24]]) {
      const u = ((t + ph) % 48) / 48;
      part(() => {
        for (let k = 0; k < 9; k++) {
          const v = k / 8;
          if (u < 0.3 && v > u * 3.3) continue;
          if (u > 0.72 && v < (u - 0.72) * 3.4) continue;
          const x = bx + dir * v * 2 + Math.sin(v * 5 - t * TAU / 24 + ph) * 2.2;
          const y = by - v * 8;
          const q = 0.8 + Math.sin(v * Math.PI) * 1.1;
          oval(x, y, q, q, k % 3 ? "#ffffff" : "#e4eaff");
        }
      }, "#7880a8");
    }
    twinkle(t, 2, 23, 36, 3);
    twinkle(t, 26, 47, 29, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return appl_electric_samovar_urn_16bit;
},
function(){
const stat_slide_index_card_box_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const WD = ["#3c1c0c", "#5e3014", "#86481c", "#ad6428", "#d0883a", "#eeb05c"];
    const grain = (base, sk) => (x, y) => {
      let l = base - (x - 34) / 120;
      const g = Math.sin((y + x * sk) * 1.1 + Math.sin(x * 0.2) * 2);
      if (g > 0.8) l -= 0.22; else if (g < -0.92) l += 0.14;
      return pick(WD, l, x, y, 0.5);
    };
    // 開いた蓋
    part(() => poly([[15, 5], [61, 5], [57, 29], [11, 29]], grain(0.62, 0)));
    part(() => poly([[18, 8], [57, 8], [54, 27], [15, 27]], grain(0.36, 0)));
    line(19, 9, 55, 9, "#3c1c0c");
    for (const x of [20, 50]) part(() => rect(x, 27, 6, 3, "#e8b030"), "#5a3308");
    // 箱の内側と右側面
    part(() => poly([[11, 30], [57, 30], [52, 45], [6, 45]], "#4a2410"));
    // 索引カード（奥から手前へ）
    const lift = Math.round(9 * pulse(t, 6, 18, 30, 42));
    const tabs = [["#e8443c", "#ff8c70"], ["#f8c428", "#ffe880"], ["#e8443c", "#ff8c70"], ["#2c78d8", "#70b8f8"], ["#f8c428", "#ffe880"], ["#e8443c", "#ff8c70"]];
    tabs.forEach((c, i) => {
      const y = 19 + i * 4 - (i === 3 ? lift : 0), x = 14 - i * 0.6;
      const tx = x + [3, 16, 28, 14, 4, 24][i];
      const bottom = i === 3 ? 44 - lift : 44;
      part(() => {
        poly([[x, y], [x + 38, y], [x + 38, bottom], [x, bottom]], grad(x, y, x + 30, y + 20, ["#ffffff", "#fffcf0", "#f0e8d4", "#d8ccb4"], 0.6));
        poly([[tx, y], [tx + 2, y - 4], [tx + 10, y - 4], [tx + 12, y]], c[0]);
      }, "#3c2c3c");
      line(tx + 3, y - 3, tx + 9, y - 3, c[1]);
      line(x + 1, y + 1, x + 37, y + 1, c[0]);
      line(x + 4, y + 3, x + 24, y + 3, "#8ca0c4");
      if (i === 3 && lift > 3) { line(x + 4, y + 6, x + 32, y + 6, "#8ca0c4"); line(x + 4, y + 9, x + 28, y + 9, "#8ca0c4"); }
    });
    // 右側面
    part(() => poly([[52, 42], [61, 31], [59, 49], [52, 60]], grain(0.3, -0.8)));
    // 前板
    part(() => poly([[6, 42], [52, 42], [52, 60], [7, 60]], grain(0.72, 0)));
    line(7, 43, 51, 43, "#ffd088");
    line(8, 57, 51, 57, "#5e3014");
    part(() => rect(20, 47, 18, 9, grad(20, 47, 36, 56, ["#fff4b0", "#ffd95c", "#e8b030", "#bd8218"], 0.6)), "#3c1c0c");
    rect(23, 49, 12, 5, "#fffcf0");
    line(24, 50, 33, 50, "#4c5c8c"); line(25, 52, 31, 52, "#4c5c8c");
    px(21, 51, "#5a3308"); px(36, 51, "#5a3308");
    for (const [x, y] of [[9, 45], [49, 45], [9, 56], [49, 56]]) { rect(x, y, 2, 2, "#e8b030"); px(x, y, "#fff4b0"); }
    if (lift >= 9) { star(9, 17, 3, "#fff6a0"); }
    twinkle(t, 34, 35, 48, 3);
    twinkle(t, 16, 55, 15, 4, "#fff6a0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_slide_index_card_box_16bit;
},
function(){
const furn_iron_bed_frame_brass_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const IRON = ["#8c94b8", "#c0c8e0", "#e8eefc", "#ffffff"];
    const BRS = ["#7a4808", "#c4861a", "#f2b92c", "#ffe27a", "#fffbd0"];
    const br = Math.round(1.1 * Math.max(0, wave(t, 24)));
    const pipe = (p, w = 3) => {
      part(() => path(p, "#e8eefc", w), "#3c3c64");
      path(p.map(q => [q[0] + 1, q[1] + (w > 2 ? 0 : 0)]), "#c0c8e0");
    };
    const knob = (x, y, r) => {
      part(() => { oval(x, y, r, r, ball(x, y, r + 0.6, r + 0.6, BRS)); rect(x - 1, y + r, 3, 2, "#c4861a"); }, "#3d2204");
      px(x - 1, y - 1, "#ffffff");
    };
    // ヘッドボード
    pipe(bez([13, 18], [34, 0], [55, 18], 24));
    pipe([[13, 25], [55, 25]], 2);
    for (const x of [21, 27, 34, 41, 47]) {
      const top = 18 - 18 * (1 - Math.pow((x - 34) / 21, 2)) / 2;
      pipe([[x, top + 1], [x, 40]], 2);
    }
    pipe(ring(34, 18, 4, 4, 16), 2);
    pipe([[12, 15], [12, 45]], 4);
    pipe([[56, 15], [56, 45]], 4);
    knob(12, 11, 3.4); knob(56, 11, 3.4); knob(27, 9, 2.6); knob(41, 9, 2.6);
    // マットレス
    part(() => poly([[13, 32], [55, 32], [60, 47], [60, 57], [8, 57], [8, 47]], "#f0ecf8"), "#3c3c64");
    // 枕
    part(() => poly([[18, 30 - br], [25, 28 - br], [34, 30 - br], [43, 28 - br], [50, 30 - br], [52, 37], [46, 39], [22, 39], [16, 37]], (x, y) => pick(["#b0b8dc", "#d8def4", "#f8faff", "#ffffff"], 0.95 - (y - 28 + br) / 16 - (x - 34) / 80, x, y, 0.7)), "#3c3c64");
    path([[27, 33 - br], [30, 35 - br], [34, 34 - br]], "#b0b8dc");
    // 格子布団
    part(() => poly([[14, 38 - br], [30, 36 - br], [54, 38 - br], [60, 48], [61, 58], [7, 58], [8, 48]], (x, y) => {
      const persp = (x - 34) / (1 + (y - 37) / 45);
      const cx = Math.floor((persp + 60) / 6), cy = Math.floor((y + br - 37) / 5);
      const chk = (cx & 1) + (cy & 1);
      const r = chk === 2 ? ["#14287c", "#1c3ca0", "#2c58c4"] : chk === 1 ? ["#2c58c4", "#4480e0", "#64a0f0"] : ["#7cb4f4", "#a8d4fc", "#d4ecff"];
      let l = 0.95 - (x - 7) / 90;
      if (y > 52) l -= 0.4;
      return pick(r, l, x, y, 0.5);
    }), "#101c50");
    path([[9, 52], [34, 53], [59, 52]], "#a8d4fc");
    path(bez([14, 39 - br], [34, 35 - br], [54, 39 - br], 16), "#ffffff", 2);
    // フットボード
    pipe(bez([9, 54], [34, 47], [59, 54], 24), 3);
    for (const x of [18, 26, 34, 42, 50]) pipe([[x, 53], [x, 59]], 2);
    pipe([[9, 59], [59, 59]], 2);
    pipe([[9, 51], [9, 61]], 4);
    pipe([[59, 51], [59, 61]], 4);
    knob(9, 48, 2.8); knob(59, 48, 2.8);
    knob(34, 50, 1.8);
    twinkle(t, 2, 11, 10, 4, "#fff6a0");
    twinkle(t, 14, 26, 8, 3, "#fff6a0");
    twinkle(t, 26, 55, 10, 4, "#fff6a0");
    twinkle(t, 38, 40, 8, 3, "#fff6a0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_iron_bed_frame_brass_16bit;
},
function(){
const dev_spring_reverb_tank_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const MET = ["#38405c", "#5a6480", "#828ea8", "#aebbd0", "#d8e4f0", "#ffffff"];
    // 開口ケース
    part(() => poly([[12, 13], [62, 13], [57, 45], [6, 45]], grad(10, 13, 40, 45, MET.slice(1).reverse(), 0.6)));
    part(() => poly([[15, 16], [58, 16], [54, 42], [10, 42]], grad(34, 16, 34, 42, ["#0e101c", "#1c2032", "#2c3248"], 0.8)), "#38405c");
    part(() => poly([[57, 45], [62, 13], [62, 24], [57, 55]], "#5a6480"));
    // 端の取付板
    for (const x of [13, 49]) part(() => rect(x, 17, 5, 24, tube(x, x + 5, MET)));
    // 二本の長いばね
    const kick = 0.6 + 2.4 * pulse(t % 24, -1, 2, 6, 22);
    function spring(y0, ph) {
      const yy = (x) => y0 + kick * Math.sin((x - 20) / 28 * Math.PI) * Math.sin(t * TAU / 8 + ph);
      for (let x = 22; x <= 46; x += 3) {
        const y = yy(x);
        path(ring(x, y, 1.6, 4, 10, Math.PI * 0.5, Math.PI * 1.5), "#4a5270");
      }
      const phase = (t * 2 + ph * 5) % 40;
      for (let x = 22; x <= 46; x += 3) {
        const y = yy(x);
        const hot = Math.abs((x - 20) - phase) < 5;
        line(x - 1, y - 4, x + 2, y + 4, hot ? "#ffffff" : "#aebbd0");
        px(x - 1, y - 4, "#ffffff"); px(x + 2, y + 4, hot ? "#d8e4f0" : "#828ea8");
        if (hot) px(x, y - 2, "#8ff4ff");
      }
      line(18, y0, 21, yy(21), "#d8e4f0"); line(46, yy(46), 50, y0, "#d8e4f0");
    }
    spring(23, 0);
    spring(34, 2.4);
    // 赤いコイル
    for (const x of [15, 48]) {
      for (const y of [23, 34]) {
        part(() => rect(x, y - 3, 6, 7, grad(x, y - 3, x, y + 4, ["#ff8468", "#e0302c", "#b01424", "#7c0c1c"], 0.4)), "#38040c");
        for (let i = 1; i < 6; i += 2) line(x + i, y - 3, x + i, y + 3, "#b01424");
        px(x + 1, y - 2, "#ffd0c0");
        rect(x + 2, y - 5, 2, 2, "#e8b030");
      }
    }
    // 前面の板
    part(() => poly([[6, 45], [57, 45], [57, 55], [6, 55]], grad(10, 45, 24, 58, MET.slice().reverse(), 0.6)));
    line(7, 46, 56, 46, "#ffffff");
    for (const [x, c] of [[12, "#e0302c"], [47, "#f4f4f8"]]) {
      part(() => oval(x, 50, 3, 3, ball(x, 50, 4, 4, ["#7a4808", "#c4861a", "#f2b92c", "#fff0a0"])), "#251728");
      oval(x, 50, 1.5, 1.5, c); px(x, 50, K);
    }
    rect(20, 48, 20, 5, "#28304c");
    for (let i = 0; i < 8; i++) {
      const h = Math.max(1, Math.round(kick * (0.5 + 0.5 * Math.abs(Math.sin(t * 0.9 + i * 1.7)))));
      rect(22 + i * 2, 52 - h, 1, h, h > 2 ? "#fff06c" : "#5cf0a8");
    }
    for (const [x, y] of [[9, 48], [54, 48], [14, 15], [58, 15]]) { px(x, y, "#38405c"); px(x - 1, y - 1, "#ffffff"); }
    // 響きの波
    const u = t % 24;
    if (u < 18) {
      for (const [y, amp, c] of [[8, 2.6, "#38d0f8"], [60, 2, "#38d0f8"]]) {
        const w = 8 + u * 0.8, a = amp * (1 - u / 24);
        const pts = [];
        for (let x = 34 - w; x <= 34 + w; x++) pts.push([x, y + a * Math.sin((x - u * 2) * TAU / 8) * (1 - Math.abs(x - 34) / (w + 4))]);
        part(() => path(pts, c), "#14346c");
      }
    }
    twinkle(t, 6, 19, 43, 3);
    twinkle(t, 30, 52, 17, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_spring_reverb_tank_16bit;
},
function(){
const street_european_morris_column_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const GRN = ["#082018", "#10382a", "#1a5840", "#2a7c54", "#48a86c", "#8cd8a0"];
    const body = tube(18, 50, GRN);
    // 石畳の足元
    part(() => oval(34, 57, 20, 3.5, grad(16, 54, 50, 61, ["#d8d4e4", "#aca8bc", "#7c7890"], 0.8)));
    for (let x = 18; x < 52; x += 6) line(x, 57, x + 2, 59, "#5c5870");
    // 台座
    part(() => poly([[20, 51], [48, 51], [50, 56], [44, 59], [24, 59], [18, 56]], body));
    line(20, 54, 48, 54, "#48a86c");
    // 円柱
    part(() => rect(21, 24, 27, 28, body));
    const shade = (ramp) => (x, y) => tube(19, 49, ramp, 0.4)(x, y);
    const RED = ["#7c101c", "#a81c24", "#dc3430", "#ff6850"];
    const BLU = ["#14286c", "#1c44a0", "#2c6cd0", "#64a4f0"];
    const YEL = ["#a86408", "#d89414", "#ffc62c", "#ffe880"];
    part(() => rect(22, 27, 9, 22, shade(RED)), "#3c0810");
    part(() => rect(33, 27, 10, 14, shade(YEL)), "#5a3004");
    part(() => rect(45, 27, 3, 22, shade(BLU)), "#081440");
    part(() => rect(33, 43, 10, 7, shade(BLU)), "#081440");
    // ポスターの絵柄
    oval(26, 33, 3, 3, "#ffe880"); oval(26, 33, 1, 1, "#ff6850");
    poly([[23, 45], [26, 38], [30, 45]], "#fff4e0"); line(23, 47, 29, 47, "#ffc62c");
    poly([[38, 29], [40, 32], [43, 33], [40, 35], [39, 39], [37, 35], [34, 34], [37, 32]], "#dc3430");
    px(38, 33, "#fff4e0"); px(39, 33, "#fff4e0");
    for (const [x, y] of [[35, 45], [38, 47], [40, 45]]) oval(x, y, 1.2, 1.2, "#ffffff");
    line(35, 49, 41, 49, "#ffc62c");
    px(46, 32, "#ffffff"); line(46, 36, 46, 44, "#ffc62c");
    // 軒飾り
    part(() => poly([[18, 20], [50, 20], [50, 25], [18, 25]], body));
    for (let x = 19; x <= 47; x += 4) part(() => oval(x + 1, 25, 1.4, 1.4, "#2a7c54"), "#082018");
    line(19, 22, 49, 22, "#ffd95c");
    part(() => poly([[15, 17], [53, 17], [51, 20], [17, 20]], body));
    // 丸屋根
    const dome = [...bez([18, 17], [19, 9], [30, 8], 10), ...bez([30, 8], [34, 5], [38, 8], 6), ...bez([38, 8], [49, 9], [50, 17], 10)];
    part(() => poly(dome, ball(34, 16, 18, 12, GRN, 0.7)));
    for (const s of [-1, -0.45, 0.45, 1]) path(bez([34, 8], [34 + s * 13, 9], [34 + s * 15, 16], 10), "#10382a");
    const gl = (t % 24) / 24;
    path(ring(34, 17, 13, 8, 24, 3.4 + gl * 1.8, 3.9 + gl * 1.8), "#c4f8d0");
    for (let x = 17; x <= 51; x += 5) part(() => { px(x, 16, "#48a86c"); px(x, 15, "#8cd8a0"); });
    // 頂部の飾り
    part(() => { rect(32, 6, 5, 2, "#d89414"); oval(34, 5.5, 1.8, 1.8, ball(34, 5, 3, 3, YEL)); px(34, 3, "#ffe880"); }, "#3d2204");
    // 街灯の光沢と舞う落ち葉
    path([[24, 28], [24, 47]], "#ff9c80");
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48;
      const x = (i ? 56 : 12) + Math.sin(u * TAU * 2) * 3, y = 20 + u * 39;
      const f = Math.sin(u * TAU * 3);
      part(() => poly([[x - 3, y], [x, y - 1 - f], [x + 3, y], [x, y + 1 + f]], i ? "#f29c1c" : "#e0601c"), "#5c2004");
    }
    twinkle(t, 0, 33, 6, 3, "#fff6a0");
    twinkle(t, 16, 49, 22, 3, "#fff6a0");
    twinkle(t, 32, 20, 18, 3, "#fff6a0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_european_morris_column_16bit;
}
]);
