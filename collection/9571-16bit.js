window.pixelBatch("9571-16bit",[
function(){
const bg_harbor_sea_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function cyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < 54; j++) {
    const d = Math.min(j, 53 - j);
    const cut = d < 6 ? Math.round(6 - Math.sqrt(36 - (5.5 - d) * (5.5 - d))) : 0;
    for (let i = cut; i < 58 - cut; i++) mask[(7 + j) * N + 5 + i] = 1;
  }
  function border() {
    for (let i = N; i < N * N - N; i++) {
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) main[i] = K;
    }
  }

  const SKY = ["#1668c8", "#2484dc", "#40a0ea", "#68bcf4", "#9cd8fa", "#d4f2ff"];
  const SEA = ["#7cd4e8", "#48b4dc", "#2894cc", "#1c78b4", "#155c98", "#10457c"];

  function cloud(x, y, s) {
    const puffs = [[-5, 1, 3.6], [0, -1.5, 5], [5, 0, 4], [9, 1.5, 2.6]];
    part(() => {
      for (const [dx, dy, r] of puffs) oval(x + dx * s, y + dy * s, r * s, r * s * 0.8, "#b4d8f8");
      for (const [dx, dy, r] of puffs) oval(x + dx * s - 0.4, y + dy * s - 0.9, r * s * 0.85, r * s * 0.62, "#ffffff");
    }, null);
  }

  function gull(x, y, flap, big) {
    const w = big ? [[1, 0], [2, -1], [3, -1], [4, 0]] : [[1, 0], [2, -1], [3, 0]];
    for (const [dx, dy] of w) {
      const wy = y + Math.round(dy * flap + (flap < 0 ? dx * 0.4 : 0));
      for (const s of [-1, 1]) {
        px(x + dx * s, wy, "#ffffff");
        px(x + dx * s, wy + 1, "#2c3c64");
      }
    }
    px(x, y, "#ffffff"); px(x, y + 1, "#ffffff"); px(x, y + 2, "#2c3c64");
    if (big) px(x, y - 1, "#f4a030");
  }

  function art(t) {
    const a = t * TAU / 48;
    for (let y = 7; y < 36; y++) {
      for (let x = 5; x < 63; x++) px(x, y, pick(SKY, (y - 7) / 28, x, y, 0.85));
    }
    for (let k = -1; k < 3; k++) {
      const x = 5 + t + k * 48;
      cloud(x - 2, 17, 1);
      cloud(x + 24, 28, 0.6);
    }
    // 遠くの岬
    poly([[34, 35], [41, 31], [47, 32], [54, 27], [59, 29], [63, 27], [63, 36], [34, 36]], "#4c8ca4");
    path([[34, 35], [41, 31], [47, 32], [54, 27], [59, 29], [63, 27]], "#84c4bc");

    // 海
    for (let y = 36; y < 61; y++) {
      for (let x = 5; x < 63; x++) px(x, y, pick(SEA, (y - 36) / 25, x, y, 0.9));
    }
    rect(5, 36, 58, 1, "#d8f8ff");
    for (let i = 0; i < 24; i++) {
      const y = 38 + (i * 5) % 22;
      let x = ((i * 23) % 58 + (i % 2 ? t : -t) * 58 / 48 * (i % 3 === 0 ? 1 : 0) + Math.sin(a + i) * 2 + 116) % 58;
      const len = 2 + (y > 46 ? 2 : 0) + i % 2;
      for (let k = 0; k < len; k++) px(5 + x + k, y, y < 45 ? "#b0eaf4" : "#58b0dc");
    }
    // 波光
    for (let i = 0; i < 16; i++) {
      const x = 15 + (i * 11) % 21 + (i % 3), y = 38 + (i * 7) % 15;
      const k = (t + i * 9) % 16;
      if (k < 8) {
        px(x, y, "#ffffff");
        if (k > 2 && k < 6) { px(x - 1, y, "#e0fcff"); px(x + 1, y, "#e0fcff"); }
        if (k === 4) { px(x, y - 1, "#ffffff"); px(x, y + 1, "#c0f0f8"); }
      }
    }
    // 水平線の白い灯台と防波堤
    part(() => poly([[44, 37], [47, 34], [55, 34], [59, 37], [63, 37], [63, 38], [44, 38]], "#8c8ca4"), "#2a3050");
    rect(47, 35, 3, 1, "#c4c4d4"); rect(55, 36, 3, 1, "#c4c4d4");
    part(() => {
      poly([[49, 34], [50, 25], [53, 25], [54, 34]], cyl(49, 54, ["#9cacd4", "#c8d4f0", "#eef4ff", "#ffffff"], 0.4));
      rect(49, 24, 6, 1, "#e8ecfa");
      rect(50, 22, 4, 2, "#3c4c6c");
      poly([[49, 21], [51.5, 19], [54, 21]], "#d8483c");
    }, "#1e2c50");
    rect(50, 29, 4, 1, "#d8483c"); rect(51, 32, 2, 2, "#3c4c6c");
    const lit = (t % 24) < 12;
    rect(51, 22, 2, 2, lit ? "#fff6a0" : "#ffc848");
    if (lit) {
      const r = 2 + Math.floor((t % 24) / 2);
      for (let i = 2; i < 2 + r; i++) { tint(50 - i, 22, "#fffcc0", 0.85 - i * 0.08); tint(53 + i, 22, "#fffcc0", 0.85 - i * 0.08); }
    }

    gull(17 + Math.round(Math.sin(a) * 3), 14 + Math.round(Math.cos(a) * 2), Math.sin(a * 4), true);
    gull(33 + Math.round(Math.sin(a + 2) * 3), 24 + Math.round(Math.sin(a * 2)), Math.sin(a * 4 + 2), false);
    gull(58 + Math.round(Math.cos(a + 1) * 2), 11 + Math.round(Math.sin(a) * 1.5), Math.sin(a * 4 + 4), false);

    // 小さな帆船
    const bob = Math.round(Math.sin(a * 2));
    part(() => {
      poly([[34, 49 + bob], [47, 49 + bob], [44, 53 + bob], [37, 53 + bob]], "#f4f0e8");
      poly([[40, 40 + bob], [40, 47 + bob], [34, 47 + bob]], "#ffffff");
      poly([[42, 42 + bob], [46, 47 + bob], [42, 47 + bob]], "#ff8c70");
      rect(41, 39 + bob, 1, 11, "#7a5030");
    }, "#182c50");
    rect(36, 51 + bob, 10, 1, "#d8483c");
    for (let x = 32; x < 50; x++) if ((x + Math.floor(t / 3)) % 5 < 3) px(x, 55 + bob, "#c8f4fc");

    // 桟橋
    part(() => {
      poly([[5, 49], [21, 49], [28, 61], [5, 61]], grad(10, 49, 16, 61, ["#dcac74", "#bc8450", "#946038"], 0.8));
    }, "#3a2030");
    for (const y of [52, 55, 58]) line(5, y, 21 + (y - 49) * 0.6, y, "#7a4a30");
    line(6, 50, 20, 50, "#f8d8a0");
    part(() => { rect(14, 45, 4, 8, "#3c4464"); rect(13, 44, 6, 2, "#566084"); });
    rect(14, 46, 1, 6, "#8c98bc"); rect(14, 49, 4, 2, "#e8d4a0"); px(16, 50, "#b09060");
    part(() => rect(23, 50, 3, 10, "#8a5838"), "#2a1828");
    rect(23, 50, 3, 1, "#e8c088");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0; clip = mask;
    art(t);
    border();
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_harbor_sea_16bit;
},
function(){
const bg_festival_night_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  const mask = new Uint8Array(N * N);
  for (let j = 0; j < 54; j++) {
    const d = Math.min(j, 53 - j);
    const cut = d < 6 ? Math.round(6 - Math.sqrt(36 - (5.5 - d) * (5.5 - d))) : 0;
    for (let i = cut; i < 58 - cut; i++) mask[(7 + j) * N + 5 + i] = 1;
  }
  function border() {
    for (let i = N; i < N * N - N; i++) {
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) main[i] = K;
    }
  }

  const SKY = ["#0b0c28", "#121440", "#201e56", "#342a6a", "#52387a", "#784a80"];

  function firework(cx, cy, k, size, core, mid, tail) {
    if (k < 8) {
      for (let i = 0; i < 4; i++) px(cx, cy + (8 - k) * 2 + i, i === 0 ? "#fff6d0" : "#b88c80");
      return;
    }
    const u = (k - 8) / 32;
    if (u > 1) return;
    const r = size * (1 - (1 - u) * (1 - u));
    const fade = u > 0.72;
    const drop = u * u * 3;
    for (let i = 0; i < 14; i++) {
      const g = i * TAU / 14;
      if (fade && (i + k) % 2) continue;
      for (let j = 0; j < 3; j++) {
        const rr = r - j * 1.6;
        if (rr < 1) continue;
        px(cx + Math.cos(g) * rr, cy + Math.sin(g) * rr + drop, fade ? tail : j === 0 ? core : j === 1 ? mid : tail);
      }
      if (i % 2 === 0 && r > 5) px(cx + Math.cos(g + 0.22) * r * 0.45, cy + Math.sin(g + 0.22) * r * 0.45 + drop, fade ? tail : mid);
    }
    if (u < 0.2) { oval(cx, cy, 2, 2, core); px(cx, cy, "#ffffff"); }
  }

  function lantern(x, y, red, t, ph) {
    const s = Math.round(Math.sin(t * TAU / 24 + ph) * 1.3);
    const cx = x + s;
    for (let j = -6; j <= 6; j++) {
      for (let i = -6; i <= 6; i++) {
        const d = Math.hypot(i, j);
        if (d < 6.2) tint(cx + i, y + 5 + j, red ? "#ff6a48" : "#ffd890", d < 4.6 ? 0.38 : 0.18);
      }
    }
    line(x, y, cx, y + 2, "#181024");
    part(() => {
      oval(cx, y + 6, 3, 3.6, red ? "#d42c34" : "#f8ecd8");
      rect(cx - 2, y + 2, 5, 1, "#2a1a28");
      rect(cx - 2, y + 10, 5, 1, "#2a1a28");
    }, "#180c20");
    rect(cx - 1, y + 4, 3, 5, red ? "#ff6448" : "#fffbe8");
    rect(cx, y + 5, 1, 3, red ? "#ffb060" : "#ffffff");
    rect(cx - 3, y + 5, 7, 1, red ? "#9c1c34" : "#d8b898");
    rect(cx - 3, y + 8, 7, 1, red ? "#9c1c34" : "#d8b898");
    px(cx, y + 11, "#f4b848"); px(cx, y + 12, red ? "#d42c34" : "#e8c868");
  }

  function stall(x, w, c1) {
    part(() => {
      rect(x, 46, w, 15, "#4a2838");
      rect(x + 1, 47, w - 2, 8, "#ffb850");
      rect(x + 1, 55, w - 2, 6, "#8c4c34");
    }, "#140a1c");
    rect(x + 2, 47, w - 4, 4, "#ffdc80");
    rect(x + 1, 55, w - 2, 1, "#d89050");
    for (let i = 3; i < w - 2; i += 4) {
      px(x + i, 53, "#d42c34"); px(x + i + 1, 53, "#d42c34"); px(x + i, 54, "#ff8868");
      px(x + i, 52, "#f8f0e0");
    }
    part(() => {
      for (let i = -1; i <= w; i++) {
        const stripe = Math.floor((i + 1) / 3) % 2 ? "#f4ecdc" : c1;
        for (let y = 41; y < 46; y++) if (i >= (43 - y) && i < w - (43 - y)) px(x + i, y, stripe);
        px(x + i, 46, stripe);
        if ((i + 1) % 3 === 1) px(x + i, 47, stripe);
      }
    }, "#140a1c");
  }

  function person(x, y, body, hair, bob) {
    part(() => {
      poly([[x - 3, 61], [x - 2, y + 4 + bob], [x + 2, y + 4 + bob], [x + 3, 61]], body);
      oval(x, y + bob, 2.6, 2.6, hair);
    }, "#0c0818");
    rect(x - 2, y + 9 + bob, 5, 1, "#f4c858");
    px(x - 2, y - 1 + bob, "#8c5c58"); px(x - 1, y - 2 + bob, "#8c5c58");
  }

  function art(t) {
    for (let y = 7; y < 61; y++) {
      for (let x = 5; x < 63; x++) px(x, y, pick(SKY, (y - 7) / 44, x, y, 0.9));
    }
    for (let i = 0; i < 26; i++) {
      const x = 6 + (i * 37) % 56, y = 8 + (i * 13) % 28;
      const k = (t + i * 7) % 24;
      px(x, y, k < 4 ? "#ffffff" : k < 14 ? "#9c98d0" : "#5c5898");
    }
    firework(20, 29, (t + 24) % 48, 10, "#fff0c0", "#ff78b0", "#a0408c");
    firework(47, 30, t, 9, "#f0fff8", "#58e8d0", "#3478b0");
    firework(33, 34, (t + 36) % 48, 6, "#fff8c0", "#ffc848", "#c0603c");

    // 遠くの屋根
    poly([[5, 45], [12, 41], [18, 44], [24, 40], [30, 45], [38, 45], [44, 40], [50, 44], [57, 39], [63, 43], [63, 50], [5, 50]], "#1a1034");
    for (const [x, y] of [[13, 45], [24, 43], [28, 47], [40, 47], [45, 43], [55, 43]]) rect(x, y, 2, 2, "#e89c50");

    // 石畳の参道
    poly([[29, 46], [39, 46], [58, 61], [10, 61]], grad(34, 46, 34, 61, ["#4c3458", "#74485c", "#a0685c"], 0.9));
    for (const y of [49, 52, 56]) {
      line(34 - (y - 43) * 1.3, y, 34 + (y - 43) * 1.3, y, "#3c2444");
    }
    line(34, 46, 30, 61, "#3c2444"); line(35, 46, 43, 61, "#3c2444");

    stall(6, 17, "#d42c34");
    stall(45, 17, "#2c6cb0");
    person(28, 50, "#3c5ca4", "#24142c", (t % 16) < 8 ? 0 : 1);
    person(40, 52, "#d85878", "#3c1c20", (t % 16) < 8 ? 1 : 0);

    // 提灯を吊るす綱
    for (let x = 5; x < 63; x++) {
      const u = (x - 5) / 57;
      px(x, Math.round(9 + Math.sin(u * Math.PI) * 5), "#181024");
    }
    [[9, 0], [18, 1], [27, 0], [36, 1], [45, 0], [54, 1]].forEach(([x, k], i) => {
      const u = (x + 1 - 5) / 57;
      lantern(x + 1, Math.round(9 + Math.sin(u * Math.PI) * 5), k === 0, t, i * 0.9);
    });
    for (let x = 22; x <= 46; x++) {
      px(x, Math.round(34 + Math.sin((x - 22) / 24 * Math.PI) * 3), "#181024");
    }
    [25, 30, 34, 39, 43].forEach((x, i) => {
      const s = Math.round(Math.sin(t * TAU / 24 + i * 1.4) * 0.8);
      const y = Math.round(34 + Math.sin((x - 22) / 24 * Math.PI) * 3) + 2;
      for (let j = -2; j <= 3; j++) for (let k = -3; k <= 3; k++) tint(x + s + k, y + j, "#ffa050", 0.2);
      part(() => oval(x + s, y + 0.5, 1.2, 1.7, i % 2 ? "#f4e4cc" : "#e43c38"), "#180c20");
      px(x + s, y, i % 2 ? "#ffffff" : "#ffa060");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0; clip = mask;
    art(t);
    border();
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_festival_night_16bit;
},
function(){
const furn_wooden_chair_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function cyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }

  const WOOD = ["#6c3620", "#8e4c26", "#b06a32", "#d08c46", "#eab062", "#ffd68c"];
  const DARK = ["#4c2418", "#6c3620", "#8e4c26", "#a86030"];

  function leg(x0, y0, x1, y1, ramp) {
    part(() => poly([[x0, y0], [x0 + 4, y0], [x1 + 3, y1], [x1, y1]], cyl(Math.min(x0, x1), Math.min(x0, x1) + 5, ramp, 0.5)));
  }

  function art(t) {
    const k = t % 24;
    const hop = k >= 6 && k <= 16 ? Math.round(Math.sin((k - 6) / 10 * Math.PI) * 3) : 0;
    const squash = k === 4 || k === 5 || k === 17 || k === 18 ? 1 : 0;

    oy = -hop;
    // 後ろ脚
    leg(20, 47, 20, 56, DARK);
    leg(43, 47, 43, 56, DARK);
    part(() => rect(21, 51, 25, 2, DARK[2]));

    // 背もたれ（沈み込むときは上半分が下がる）
    oy = -hop + squash;
    for (const x of [26, 32, 38]) {
      part(() => rect(x, 17, 4, 22, cyl(x, x + 3, WOOD, 0.5)));
    }
    part(() => rrect(17, 11, 5, 31, 2, cyl(17, 22, WOOD, 0.6)));
    part(() => rrect(46, 11, 5, 31, 2, cyl(46, 51, WOOD, 0.6)));
    part(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 8 - 1;
        top.push([34 + u * 19, Math.round(7 + u * u * 4)]);
        bot.push([34 + u * 19, 19 + u * u * 1]);
      }
      poly(top.concat(bot.reverse()), grad(20, 6, 30, 21, ["#ffd68c", "#eab062", "#d08c46", "#b06a32"], 0.8));
    });
    line(24, 10, 31, 8, "#ffeab4"); line(32, 8, 40, 8, "#ffeab4");
    path([[19, 15], [25, 13], [28, 13]], "#b06a32");
    path([[40, 16], [45, 15], [50, 16]], "#b06a32");
    path([[20, 17], [24, 17]], "#d08c46");
    // ハートの抜き飾り
    part(() => {
      oval(32, 12.5, 1.8, 1.8, "#5a2a1c");
      oval(36, 12.5, 1.8, 1.8, "#5a2a1c");
      poly([[30, 13], [38, 13], [34, 17]], "#5a2a1c");
    }, "#ffd68c");

    // 前脚と貫
    oy = -hop;
    part(() => rect(16, 53, 36, 3, grad(16, 53, 16, 56, ["#d08c46", "#b06a32", "#8e4c26"], 0.3)));
    leg(12, 45, 11, 61, WOOD);
    leg(51, 45, 52, 61, WOOD);

    // 座面
    oy = -hop + squash;
    part(() => {
      poly([[16, 37], [18, 36], [50, 36], [52, 37], [58, 44], [56, 46], [12, 46], [10, 44]], grad(16, 34, 44, 50, ["#ffd68c", "#f4c074", "#eab062", "#d89850"], 0.9));
      rrect(10, 44, 49, 7, 3, grad(10, 44, 10, 51, ["#d08c46", "#b06a32", "#8e4c26"], 0.6));
    });
    line(11, 45, 57, 45, "#ffdc98");
    path([[19, 39], [28, 39], [33, 40], [44, 40]], "#c8843c");
    path([[15, 42], [23, 42], [27, 43], [36, 43]], "#d49448");
    path([[40, 37], [48, 38]], "#c8843c");
    oval(46, 42, 2, 1, "#c8843c"); px(46, 42, "#a86030");
    line(19, 37, 30, 37, "#ffeab4");
    line(15, 48, 27, 48, "#c07c3c"); line(38, 49, 52, 49, "#76401f");
    oy = 0;

    // 木肌を走る温かい光
    const s = t * 4 - 40;
    for (let y = 1; y < 67; y++) {
      for (let x = 1; x < 67; x++) {
        const d = x + y - s;
        if (d >= 0 && d < 8) tint(x, y, "#fff4c4", d > 1 && d < 6 ? 0.5 : 0.25);
      }
    }
    twinkle(t, 10, 50, 10 - hop, "#ffd050");
    twinkle(t, 32, 14, 34 - hop, "#ffd050", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(t);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wooden_chair_16bit;
},
function(){
const furn_study_lamp_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function cyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }

  const WHITE = ["#7c80a8", "#a8aeca", "#d0d6e8", "#eef2fc", "#ffffff"];

  function arm(x0, y0, x1, y1) {
    part(() => line(x0, y0, x1, y1, "#d0d6e8", 4));
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "#ffffff");
    line(x0 + 1, y0, x1 + 1, y1, "#9096bc");
  }

  function joint(x, y) {
    part(() => oval(x, y, 3, 3, ball(x, y, 3, 3, ["#585c88", "#8288ac", "#b4bcd4", "#e8ecf8"])));
    px(x, y, "#3c3c60"); px(x - 1, y - 1, "#ffffff");
  }

  function art(t) {
    const a = t * TAU / 48;
    const nod = Math.round(Math.sin(a) * 1.2);
    const glow = 0.5 + 0.5 * Math.sin(a * 2);
    const rimY = 27 + nod;

    // 読書光の帯（点描）
    for (let y = rimY + 2; y < 59; y++) {
      const u = (y - rimY) / (58 - rimY);
      const l = Math.round(35 - u * 7), r = Math.round(55 + u * 7);
      for (let x = l; x <= r; x++) {
        const c = Math.abs(x - (l + r) / 2) / ((r - l) / 2);
        const on = c < 0.55 ? (x + y) % 2 === 0 : c < 0.82 ? x % 2 === 0 && y % 2 === 0 : x % 3 === 0 && (y + x / 3) % 2 === 0;
        if (on) px(x, y, c < 0.3 && glow > 0.4 ? "#fff8d0" : c < 0.6 ? "#ffeeac" : "#ffdc80");
      }
    }
    // 机に落ちる明かり
    const g = glow > 0.55 ? 1 : 0;
    oval(45, 58, 17 + g, 4.5, "#ffdc7c");
    oval(45, 57.5, 13 + g, 3.4, "#ffeeac");
    oval(45, 57, 8 + g, 2.2, "#fffbe0");

    // 開いた本
    part(() => {
      poly([[34, 55], [44, 53], [45, 58], [33, 59]], "#ffffff");
      poly([[46, 53], [55, 55], [57, 59], [46, 58]], "#f4f0e4");
      poly([[33, 59], [45, 58], [46, 58], [57, 59], [57, 61], [46, 60], [44, 60], [33, 61]], "#3c78c0");
    }, "#4a3450");
    for (let i = 0; i < 3; i++) {
      line(36, 55 + i * 1.4, 43, 54 + i * 1.4, "#a0a8c8");
      line(48, 54 + i * 1.4, 53, 55 + i * 1.4, "#a0a8c8");
    }
    line(45, 53, 46, 59, "#c8b898");

    // 台座
    part(() => {
      oval(19, 58, 12, 4, "#a8aeca");
      rect(7, 55, 25, 3, cyl(7, 31, WHITE));
      oval(19, 55, 12, 3.6, grad(9, 51, 28, 60, ["#ffffff", "#eef2fc", "#d0d6e8"], 0.7));
    });
    rect(23, 58, 3, 2, glow > 0.5 ? "#7ce4ff" : "#48a8e0");
    line(11, 54, 18, 52, "#ffffff");

    // アーム
    arm(18, 53, 10, 33);
    arm(10, 33, 31, 14 + nod);
    part(() => rrect(15, 51, 8, 5, 2, cyl(15, 22, WHITE)));
    joint(10, 33);
    joint(18, 52);
    line(14, 49, 9, 37, "#585c88");

    // シェード
    oy = nod;
    part(() => {
      poly([[31, 12], [35, 9], [42, 9], [49, 12], [54, 18], [57, 27], [55, 29], [35, 28], [33, 27], [32, 20]], ball(45, 24, 17, 19, WHITE, 0.7));
    });
    part(() => oval(45, 27, 11.5, 3.4, "#c4a860"), "#5a5480");
    oval(45, 27.5, 9.5, 2.4, glow > 0.6 ? "#fffef0" : "#fff4b8");
    oval(45, 28, 5.5, 1.4, "#ffffff");
    path([[34, 16], [37, 12], [42, 11]], "#ffffff");
    line(35, 19, 35, 22, "#ffffff");
    path([[49, 15], [52, 20], [54, 25]], "#9096bc");
    oy = 0;
    joint(31, 14 + nod);

    // 光の中のほこり
    for (const [x, ph] of [[40, 0], [50, 13], [45, 29], [55, 37], [36, 21]]) {
      const k = (t + ph) % 48;
      px(x + Math.sin(k * TAU / 24) * 2, 32 + k * 0.45, k % 12 < 6 ? "#ffffff" : "#ffd860");
    }
    twinkle(t, 6, 38, 13 + nod, "#b4e4ff", 2);
    twinkle(t, 30, 25, 55, "#b4e4ff", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(t);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_study_lamp_16bit;
},
function(){
const furn_rug_round_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }

  // 色は [暗, 中, 明]
  const BEIGE = ["#b08c64", "#d8b88c", "#f0d8ae"];
  const BLUE = ["#5898c0", "#84c0e0", "#b4e0f4"];
  const WHITE = ["#c8c4d4", "#f0ecf0", "#ffffff"];
  const BANDS = [[0.87, BEIGE], [0.73, WHITE], [0.57, BLUE], [0.42, WHITE], [0.27, BEIGE], [0.12, BLUE], [0, WHITE]];
  const CX = 34, CY = 34, RX = 25.5, RY = 18;

  function art(t) {
    const a = t * TAU / 24;
    const edge = g => 1 + Math.sin(g * 7 - a) * 0.028 + Math.sin(g * 3 + a) * 0.012;

    function outline(dy, c) {
      const p = [];
      for (let i = 0; i < 64; i++) {
        const g = i * TAU / 64, k = edge(g);
        p.push([CX + Math.cos(g) * RX * k, CY + dy + Math.sin(g) * RY * k]);
      }
      poly(p, c);
    }

    const tufts = [];
    for (let i = 0; i < 20; i++) {
      const g = i * TAU / 20, k = edge(g);
      const sway = Math.sin(a + i * 1.7) * 0.8;
      tufts.push([
        CX + Math.cos(g) * (RX + 0.6) * k + sway * -Math.sin(g),
        CY + 1.5 + Math.sin(g) * 1.5 + Math.sin(g) * (RY + 0.6) * k + sway * Math.cos(g),
        i % 2 ? BLUE : BEIGE, g
      ]);
    }
    tufts.sort((p, q) => p[1] - q[1]);
    const tuft = ([x, y, c]) => {
      part(() => oval(x, y, 2.6, 2.4, ball(x, y, 2.6, 2.4, [c[0], c[1], c[2], "#ffffff"], 0.5)), "#5c3c48");
      px(x + 1, y + 1, c[0]);
    };

    part(() => outline(4, "#9c7454"));
    outline(3, "#b89470");
    part(() => {
      for (let y = CY - RY - 2; y <= CY + RY + 2; y++) {
        for (let x = CX - RX - 2; x <= CX + RX + 2; x++) {
          const u = (x - CX) / RX, v = (y - CY) / RY;
          const g = Math.atan2(v, u);
          const d = Math.hypot(u, v) / edge(g);
          if (d > 1) continue;
          let b = 0;
          while (d < BANDS[b][0]) b++;
          const ramp = BANDS[b][1];
          const mid = (BANDS[b][0] + (b ? BANDS[b - 1][0] : 1)) / 2;
          // 編み目：帯ごとに斜めの目を互い違いに並べる
          const n = Math.max(5, Math.round(mid * 30));
          const s = ((g + Math.PI) / TAU * n + (d - mid) * 5 + b * 0.5 + 100) % 1;
          const light = -u * 0.5 - v * 0.75;
          let tone = 1;
          if (s < 0.2) tone = 0;
          else if (s < 0.62 && light > -0.25) tone = 2;
          if (d - BANDS[b][0] < 0.03 && d > 0.1) tone = 0;
          if (light < -0.55 && tone === 2) tone = 1;
          px(x, y, ramp[tone]);
        }
      }
    });
    for (let i = 0; i < 9; i++) px(17 + i, 24 - Math.round(Math.sin(i / 8 * Math.PI) * 3) - Math.floor(i / 3), "#ffffff");
    for (const f of tufts) tuft(f);

    // 中央の花刺繍
    const bloom = Math.round(Math.sin(a) * 0.6);
    part(() => {
      for (let i = 0; i < 5; i++) {
        const g = -Math.PI / 2 + i * TAU / 5;
        oval(CX + Math.cos(g) * (3.4 + bloom * 0.5), CY + Math.sin(g) * (2.5 + bloom * 0.3), 1.8, 1.4, "#ff9c9c");
      }
    }, "#a8506c");
    oval(CX, CY, 1.6, 1.2, "#ffd858");
    px(CX - 1, CY - 1, "#fff6b0");

    twinkle(t, 4, 50, 20, "#ffd858", 2);
    twinkle(t, 20, 16, 40, "#ffd858", 2);
    twinkle(t, 36, 46, 48, "#ffd858", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(t);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_rug_round_16bit;
},
function(){
const furn_wall_shelf_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function cyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }

  const WOOD = ["#6c3620", "#94502a", "#ba7436", "#da984c", "#f4bc6c", "#ffdc98"];
  const LEAF = ["#2c6c58", "#44947a", "#68bc94", "#9cdcb0", "#d4f4cc"];

  function leaf(x0, y0, x1, y1, w, tip) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * w, ny = dx / len * w;
    const mx = x0 + dx * 0.55, my = y0 + dy * 0.55;
    part(() => poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], grad(x0 - 5, y1 - 2, x0 + 6, y0 + 2, [LEAF[3], LEAF[2], LEAF[1]], 0.7)), "#173c38");
    line(x0, y0 - 1, x0 + dx * 0.6, y0 + dy * 0.6, LEAF[4]);
    px(x1, y1, tip); px(x1 - dx / len, y1 - dy / len, tip);
  }

  function book(x, y, w, c, hi, lo) {
    part(() => rrect(x, y, w, 42 - y, 1, c));
    rect(x, y + 1, 1, 40 - y, hi);
    rect(x + w - 1, y + 1, 1, 40 - y, lo);
    rect(x, y + 3, w, 2, "#ffd868"); rect(x, y + 3, 1, 2, "#fff4b0");
    rect(x, 37, w, 1, "#ffd868");
    rect(x + 2, y + 8, w - 4, 7, "#fff4e0");
    for (let j = 0; j < 3; j++) rect(x + 2, y + 9 + j * 2, w - 4, 1, lo);
  }

  function art(t) {
    const a = t * TAU / 24;
    const sw = k => Math.round(Math.sin(a + k) * 1.3);

    // 支え金具
    for (const x of [12, 49]) {
      part(() => {
        poly([[x, 49], [x + 7, 49], [x + 7, 51], [x + 3, 53], [x + 3, 61], [x, 61]], "#4c4868");
      });
      rect(x, 49, 1, 12, "#8c88ac");
      line(x + 2, 58, x + 7, 50, "#6c6890");
      px(x + 1, 59, "#c4c0e0"); px(x + 6, 50, "#c4c0e0");
    }
    // 棚板
    part(() => {
      poly([[8, 40], [60, 40], [63, 43], [5, 43]], grad(8, 39, 60, 45, ["#ffdc98", "#f4bc6c", "#e4a458"], 0.8));
      rect(5, 43, 59, 7, grad(5, 43, 5, 50, ["#da984c", "#ba7436", "#94502a"], 0.6));
    });
    rect(5, 43, 59, 1, "#ffdc98");
    rect(5, 49, 59, 1, "#6c3620");
    path([[9, 46], [20, 46], [24, 47], [33, 47]], "#94502a");
    path([[36, 45], [47, 45], [51, 46], [61, 46]], "#94502a");
    oval(30, 45, 2, 1, "#94502a"); px(30, 45, "#6c3620");
    line(10, 41, 24, 41, "#ffeab4");

    // 多肉植物
    const top = 29;
    leaf(16, 33, 8 + sw(0), 26, 3, "#ff8ca0");
    leaf(16, 33, 24 + sw(1), 26, 3, "#ff8ca0");
    leaf(16, 33, 11 + sw(2), 21, 2.8, "#ff8ca0");
    leaf(16, 33, 22 + sw(3), 20, 2.8, "#ff8ca0");
    leaf(16, 33, 16 + sw(4), 17, 3.2, "#ff8ca0");
    leaf(15, 34, 8 + sw(5) * 0.6, 32, 2.4, "#ff8ca0");
    leaf(17, 34, 24 + sw(2) * 0.6, 32, 2.4, "#ff8ca0");
    leaf(16, 34, 13 + sw(1), top - 2, 2.6, "#ffb0b8");
    leaf(16, 34, 19 + sw(3), top - 3, 2.6, "#ffb0b8");
    part(() => {
      poly([[9, 34], [23, 34], [21, 42], [11, 42]], cyl(9, 23, ["#8c3c30", "#b45438", "#d87448", "#f49c68"]));
      rect(8, 33, 17, 3, cyl(8, 24, ["#a04834", "#c8643c", "#ec8c58", "#ffbc88"]));
    });
    rect(9, 36, 15, 1, "#8c3c30");
    for (const x of [13, 16, 19]) px(x, 39, "#fff0d8");

    // 本
    book(27, 18, 7, "#d44c50", "#ff847c", "#8c2838");
    book(35, 21, 7, "#3c78bc", "#70b0e8", "#264c84");

    // 白いマグカップ
    part(() => {
      for (let y = 29; y < 39; y++) for (let x = 54; x < 61; x++) {
        const d = Math.hypot((x - 55) / 5, (y - 33.5) / 4.5);
        if (d <= 1.05 && d > 0.5) px(x, y, x > 57 ? "#d0d4ec" : "#f4f6ff");
      }
    });
    part(() => {
      rrect(44, 28, 12, 14, 3, cyl(44, 55, ["#a4a8cc", "#ccd2ea", "#eef2ff", "#ffffff"], 0.5));
    });
    oval(49.5, 28.5, 5, 1.2, "#8c90b8");
    oval(49.5, 29, 4, 0.7, "#8c5030");
    // ハート模様
    oval(48, 34, 1.2, 1.2, "#f45c78"); oval(51, 34, 1.2, 1.2, "#f45c78");
    poly([[47, 35], [52, 35], [49.5, 38]], "#f45c78");
    px(47, 33, "#ffb0c0");
    line(45, 31, 45, 38, "#ffffff");

    // 湯気
    for (let k = 0; k < 11; k++) {
      if ((k - Math.floor(t / 2) + 24) % 8 >= 5) continue;
      const y = 25 - k;
      px(48 + Math.sin(k * 0.7 - a) * 1.4, y, k < 7 ? "#b4bce0" : "#c8d0ec");
      if (k < 6) px(52 + Math.sin(k * 0.7 - a + 2.4) * 1.3, y, "#c8d0ec");
    }
    twinkle(t, 8, 54, 30, "#ffe66d", 2);
    twinkle(t, 30, 31, 19, "#ffe66d", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(t);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wall_shelf_16bit;
},
function(){
const furn_floor_cushion_mint_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }

  const MINT = ["#2e7470", "#449488", "#64b8a4", "#8cd8c0", "#b4ecd6", "#dcfcec"];

  function art(t) {
    const k = t % 24;
    const s = k === 0 ? 0 : Math.sin(k * TAU / 12) * Math.exp(-k / 9);
    const w = 27 * (1 + 0.09 * s), h = 35 * (1 - 0.17 * s);
    const CX = 34, BOT = 58;
    const hb = h * 0.36, ht = h - hb, cy = BOT - hb;
    const P = (u, v) => [CX + u * w, cy + v * (v < 0 ? ht : hb)];

    const body = [];
    for (let i = 0; i < 72; i++) {
      const g = i * TAU / 72, c = Math.cos(g), n = Math.sin(g);
      const e = n < 0 ? 0.74 : 0.55;
      const u = Math.sign(c) * Math.pow(Math.abs(c), e);
      let v = Math.sign(n) * Math.pow(Math.abs(n), e);
      // 座ったあとのようなくぼみと、横のふくらみ
      if (v < 0) v *= 1 - 0.08 * Math.exp(-u * u / 0.12);
      body.push(P(u * (1 - 0.035 * Math.exp(-((v + 0.2) ** 2) / 0.05)), v));
    }
    const top = P(0, -0.58);

    // 床の影
    oval(CX, BOT + 1, w * 0.86, 3, "#8c94b8");

    part(() => poly(body.map(([x, y]) => [x, Math.round(y)]), (x, y) => {
      const u = (x - CX) / w, v = (y - cy) / (y < cy ? ht : hb);
      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
      return pick(MINT, 0.14 + 0.86 * Math.max(0, -0.42 * u - 0.58 * v + 0.6 * z), x, y, 0.55);
    }));

    // 縫い目
    function seam(pts) {
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        line(x0, y0, x1, y1, "#3c8c80");
        line(x0 + 1, y0, x1 + 1, y1, "#c4f4e0");
      }
    }
    const curve = (a, b, c) => {
      const p = [];
      for (let i = 0; i <= 10; i++) {
        const q = i / 10, r = 1 - q;
        p.push([r * r * a[0] + 2 * r * q * b[0] + q * q * c[0], r * r * a[1] + 2 * r * q * b[1] + q * q * c[1]]);
      }
      return p;
    };
    seam(curve(top, P(-0.62, -0.55), P(-0.86, 0.34)));
    seam(curve(top, P(0.62, -0.55), P(0.84, 0.34)));
    seam(curve(top, P(-0.28, -0.12), P(-0.38, 0.86)));
    seam(curve(top, P(0.32, -0.12), P(0.4, 0.86)));
    // ぐるりと回るパイピング
    const pipe = curve(P(-0.97, 0.12), P(0, 0.74), P(0.97, 0.12));
    for (let i = 1; i < pipe.length; i++) {
      line(pipe[i - 1][0], pipe[i - 1][1] + 1, pipe[i][0], pipe[i][1] + 1, "#2e7470");
      line(pipe[i - 1][0], pipe[i - 1][1], pipe[i][0], pipe[i][1], "#e8fff4");
    }

    // くぼみの陰、くるみボタン、しわ
    const [bx, by] = top;
    oval(bx, by, 8, 3.6, "#64b8a4");
    oval(bx, by + 1, 6, 2.4, "#8cd8c0");
    for (const [dx, dy] of [[-10, -1], [-8, 4], [9, 4], [11, -1], [-1, 7]]) {
      line(bx + dx * 0.5, by + dy * 0.5, bx + dx, by + dy, "#449488");
      line(bx + dx * 0.5, by + dy * 0.5 + 1, bx + dx, by + dy + 1, "#b4ecd6");
    }
    part(() => oval(bx, by + 0.5, 3.4, 2.4, ball(bx, by + 0.5, 3.4, 2.4, ["#449488", "#64b8a4", "#b4ecd6", "#ffffff"])), "#2a6664");
    px(bx - 1, by, "#2e7470"); px(bx + 1, by, "#2e7470");
    // 底の近くのたるみ
    for (const [u, d] of [[-0.62, 1], [-0.12, 0], [0.55, -1]]) {
      const [fx, fy] = P(u, 0.62);
      path([[fx - 4, fy - d], [fx, fy + 1], [fx + 4, fy + d]], "#2e7470");
    }

    // つやと小さなタグ
    const [gx, gy] = P(-0.64, -0.48);
    line(gx, gy + 3, gx + 3, gy - 1, "#ffffff", 2);
    px(gx + 6, gy - 3, "#ffffff"); px(gx + 7, gy - 3, "#ffffff");
    const [tx, ty] = P(0.68, 0.3);
    part(() => rect(tx, ty, 5, 7, "#fffaf0"), "#3c6c70");
    px(tx + 2, ty + 2, "#f47c8c"); px(tx + 1, ty + 2, "#f47c8c"); px(tx + 3, ty + 2, "#f47c8c"); px(tx + 2, ty + 3, "#f47c8c");
    rect(tx + 1, ty + 5, 3, 1, "#a4accc");

    // ぽよんと弾むときの効果線
    if (k >= 2 && k <= 6) {
      const d = k - 2;
      for (const side of [-1, 1]) {
        line(CX + side * (17 + d), 20 - d, CX + side * (20 + d), 16 - d, "#44a898", 2);
        line(CX + side * (22 + d), 25 - d, CX + side * (25 + d), 23 - d, "#44a898");
      }
    }
    twinkle(t, 14, 54, 20, "#7cdcc4");
    twinkle(t, 36, 13, 24, "#7cdcc4", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(t);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_floor_cushion_mint_16bit;
},
function(){
const furn_kitchen_cabinet_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function cyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }

  const WHITE = ["#8c8cb4", "#bcc0dc", "#e0e4f4", "#f6f8ff", "#ffffff"];

  function mug(x, y, body, hi) {
    part(() => {
      rect(x, y, 5, 6, body);
      px(x + 5, y + 1, body); px(x + 6, y + 2, body); px(x + 6, y + 3, body); px(x + 5, y + 4, body);
    }, "#3a2c50");
    rect(x, y, 1, 6, hi);
    rect(x + 1, y, 3, 1, "#5c4464");
  }

  function plate(x) {
    part(() => oval(x, 17.5, 4, 5.5, ball(x, 17.5, 4, 5.5, ["#bcc0dc", "#e0e4f4", "#ffffff"])), "#4c4874");
    oval(x, 18, 2, 3.2, "#7cb8e8");
    oval(x, 18, 1, 2, "#ffffff");
  }

  function knob(x, y) {
    part(() => rect(x, y, 2, 2, "#e8b448"), "#6c4828");
    px(x, y, "#fff4a8");
  }

  function art(t) {
    // 脚
    for (const x of [14, 50]) {
      part(() => poly([[x, 57], [x + 4, 57], [x + 3, 63], [x + 1, 63]], cyl(x, x + 4, WHITE)));
    }
    // 本体と天飾り
    part(() => rect(13, 9, 43, 50, cyl(5, 62, WHITE, 0.4)));
    part(() => {
      rect(10, 5, 49, 3, grad(10, 5, 58, 8, ["#ffffff", "#f6f8ff", "#e0e4f4"]));
      rect(12, 8, 45, 3, "#e0e4f4");
    });
    rect(12, 10, 45, 1, "#bcc0dc");

    // ガラス戸の中
    for (const x of [16, 36]) {
      part(() => rect(x, 13, 17, 25, grad(x, 13, x, 38, ["#8ca0c8", "#a8bcdc", "#c4d8ec"], 0.8)), "#4c4874");
      rect(x, 13, 17, 1, "#6c7ca8");
      rect(x, 24, 17, 2, "#f6f8ff"); rect(x, 26, 17, 1, "#7c88b0");
    }
    plate(21); plate(28); plate(41); plate(48);
    mug(17, 31, "#e4545c", "#ff948c");
    mug(25, 31, "#f4c440", "#ffec90");
    mug(37, 31, "#54c0a4", "#a4ecd0");
    mug(45, 31, "#5c90e0", "#a4ccff");
    rect(16, 37, 17, 1, "#e0e4f4"); rect(36, 37, 17, 1, "#e0e4f4");

    // ガラスを滑る光沢
    const s = t * 2 + 14;
    for (let y = 13; y < 38; y++) {
      for (let x = 16; x < 53; x++) {
        if (x >= 33 && x < 36) continue;
        const d = (x + y * 0.8 - s + 96) % 48;
        if (d < 4) tint(x, y, "#ffffff", 0.72);
        else if (d >= 7 && d < 9) tint(x, y, "#ffffff", 0.45);
      }
    }
    // 戸の枠と取っ手
    for (const x of [15, 35]) {
      rect(x, 12, 19, 1, "#ffffff");
      rect(x, 12, 1, 27, "#f6f8ff");
      rect(x, 38, 19, 1, "#bcc0dc");
      rect(x + 18, 13, 1, 26, "#bcc0dc");
    }
    knob(31, 26); knob(36, 26);

    // 中段のカウンター
    part(() => {
      rect(11, 40, 47, 2, "#f4c47c");
      rect(11, 42, 47, 1, "#c88c4c");
    });
    rect(11, 40, 47, 1, "#ffe4ac");

    // 引き出し
    for (const x of [15, 36]) {
      part(() => rect(x, 44, 18, 4, "#f6f8ff"), "#6c6c98");
      rect(x, 47, 18, 1, "#bcc0dc");
      knob(x + 8, 45);
    }
    // 下の扉
    for (const x of [15, 36]) {
      part(() => rect(x, 50, 18, 8, "#eef0fc"), "#6c6c98");
      rect(x + 2, 52, 14, 4, "#d4d8ec");
      rect(x + 2, 52, 14, 1, "#a8acd0"); rect(x + 2, 55, 14, 1, "#ffffff");
      rect(x, 50, 18, 1, "#ffffff");
    }
    knob(30, 52); knob(37, 52);

    twinkle(t, 6, 18, 14, "#9cd4ff");
    twinkle(t, 22, 50, 7, "#9cd4ff", 2);
    twinkle(t, 34, 44, 17, "#9cd4ff", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(t);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_kitchen_cabinet_16bit;
},
function(){
const furn_mirror_vanity_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function cyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }

  const WHITE = ["#8c88b0", "#bcbcd8", "#e0e2f2", "#f8f8ff", "#ffffff"];
  const PINK = ["#b83c74", "#e0609c", "#f88cbc", "#ffbcd8", "#ffe4f0"];

  function leg(x, dir) {
    part(() => {
      for (let y = 47; y <= 61; y++) {
        const u = (y - 47) / 14;
        const bend = Math.round(Math.sin(u * Math.PI) * 2 * dir);
        const w = u < 0.3 ? 4 : u > 0.9 ? 4 : 3;
        rect(x + bend - (w > 3 && dir < 0 ? 1 : 0), y, w, 1, cyl(x + bend - 1, x + bend + 3, WHITE, 0.4));
      }
    });
  }

  function knob(x, y) {
    part(() => rect(x - 2, y - 1, 4, 2, "#e8b448"), "#6c4828");
    px(x - 2, y - 1, "#fff4a8"); px(x - 1, y - 1, "#fff4a8");
  }

  function art(t) {
    const a = t * TAU / 48;

    // 鏡の支柱
    part(() => {
      rect(17, 20, 3, 15, cyl(17, 20, WHITE));
      rect(48, 20, 3, 15, cyl(48, 51, WHITE));
    });
    // 丸い鏡
    part(() => oval(34, 20, 15, 15, ball(34, 20, 15, 15, WHITE, 0.6)));
    part(() => oval(34, 20, 12, 12, "#e8b448"), "#8c6830");
    oval(34, 20, 11, 11, grad(28, 10, 40, 32, ["#e4f6ff", "#c0e4fc", "#9cccf4", "#80b0e8"], 0.8));
    // 鏡に走る反射
    const s = t * 2 - 24;
    for (let y = 9; y <= 31; y++) {
      for (let x = 23; x <= 45; x++) {
        if ((x - 34) ** 2 + (y - 20) ** 2 > 125) continue;
        const d = x + y - 54;
        if ((d > -10 && d < -6) || (d > -4 && d < -2)) tint(x, y, "#ffffff", 0.6);
        const e = d - s;
        if (e >= 0 && e < 5) tint(x, y, "#ffffff", e > 0 && e < 4 ? 0.85 : 0.45);
      }
    }
    path([[26, 15], [29, 11], [33, 10]], "#ffffff");
    part(() => {
      oval(19, 20, 1.5, 1.5, "#e8b448");
      oval(49, 20, 1.5, 1.5, "#e8b448");
    });
    // 上の小さなリボン
    part(() => {
      poly([[34, 6], [28, 4], [28, 9]], PINK[2]);
      poly([[34, 6], [40, 4], [40, 9]], PINK[2]);
      oval(34, 6, 2, 2, PINK[1]);
    });
    px(29, 5, PINK[4]); px(39, 5, PINK[3]); px(33, 5, PINK[3]);

    // 脚と天板と引き出し
    leg(13, -1);
    leg(52, 1);
    part(() => rect(12, 36, 44, 12, cyl(4, 62, WHITE, 0.4)));
    part(() => {
      rect(9, 34, 50, 2, "#ffffff");
      rect(9, 36, 50, 2, "#e0e2f2");
    });
    rect(9, 37, 50, 1, "#bcbcd8");
    for (const x of [14, 36]) {
      part(() => rect(x, 40, 18, 6, "#f8f8ff"), "#7c78a8");
      rect(x, 45, 18, 1, "#bcbcd8");
      rect(x + 2, 42, 14, 1, "#e0e2f2");
      knob(x + 9, 43);
    }

    // 香水瓶
    part(() => {
      oval(14, 29, 2.6, 2.6, PINK[2]);
      oval(18, 29, 2.6, 2.6, PINK[2]);
      poly([[11.5, 30], [20.5, 30], [17, 33], [15, 33]], PINK[2]);
      rect(15, 24, 3, 3, "#e8b448");
    });
    rect(12, 30, 8, 1, PINK[1]); rect(15, 32, 3, 1, PINK[0]);
    px(13, 28, "#ffffff"); px(13, 29, PINK[4]); px(15, 24, "#fff4a8");
    part(() => {
      rrect(46, 23, 7, 11, 2, cyl(46, 52, ["#6c4cac", "#8c6ccc", "#b498ec", "#dcc8ff"], 0.4));
      rect(48, 20, 3, 3, "#f4cc60");
      oval(49, 18.5, 1.6, 1.6, "#f4cc60");
    });
    rect(47, 25, 1, 7, "#f0e4ff"); rect(47, 29, 6, 2, "#fff4e0"); px(48, 18, "#fff8c0");
    part(() => {
      rrect(54, 29, 5, 5, 1, "#8cd4cc");
      rect(54, 28, 5, 2, "#e8b448");
    });
    px(55, 31, "#e4fffc");

    // ピンクの丸い椅子
    part(() => {
      for (const [x0, x1] of [[26, 24], [40, 42]]) line(x0, 54, x1, 61, "#f8f8ff", 3);
      line(33, 55, 33, 60, "#bcbcd8", 3);
    });
    part(() => {
      rrect(22, 49, 24, 8, 3, cyl(20, 47, PINK.slice(0, 4), 0.6));
      oval(34, 50, 11.5, 3.2, PINK[3]);
    });
    oval(32, 49.5, 7, 1.6, PINK[4]);
    rect(23, 53, 22, 1, PINK[0]);
    for (let x = 24; x < 45; x += 4) px(x, 55, PINK[4]);

    // きらめき
    twinkle(t, 2, 41, 13, "#ffe66d");
    twinkle(t, 16, 13, 27, "#ffb0d8", 2);
    twinkle(t, 30, 51, 24, "#dcc8ff", 2);
    if (Math.sin(a * 2) > 0) { px(20, 25, PINK[2]); px(44, 22, "#b498ec"); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(t);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_mirror_vanity_16bit;
},
function(){
const furn_umbrella_stand_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cache = {};
  let cur = main, clip = null, ox = 0, oy = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const K = rgb("#251728");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x - ox, y - oy);
    if (!c) return;
    cur[i] = typeof c === "number" ? c : rgb(c);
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
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a - h, y + b - h, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  function part(fn, edge = K) {
    const prev = cur, layer = pool.pop() || new Uint32Array(N * N);
    cur = layer;
    fn();
    cur = prev;
    if (edge) {
      const e = typeof edge === "number" ? edge : rgb(edge);
      for (let i = N; i < N * N - N; i++) {
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) && (!clip || clip[i])) prev[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
    pool.push(layer);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function cyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || cur[i] === K || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], rgb(c), k > 1 ? 1 : k);
  }
  function twinkle(t, at, x, y, c = "#ffe66d", big = 3) {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = Math.min(big, [0, 1, 2, 3, 3, 2, 1, 0][k]);
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
  }

  const WHITE = ["#8488b0", "#b4bcd8", "#dce2f4", "#f4f7ff", "#ffffff"];
  const RED = ["#8c1c34", "#c42c3c", "#e84c48", "#ff7c68", "#ffb4a0"];
  const BLUE = ["#1c3474", "#2854a8", "#3c7cd4", "#64a8f0", "#acd8ff"];

  // 下端 (bx, by) から上端 (tx, ty) へ向かう、たたんだ傘
  function umbrella(bx, by, tx, ty, ramp, dir) {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const P = (u, w) => [bx + dx * u + nx * w, by + dy * u + ny * w];
    // 持ち手
    part(() => {
      const top = P(1.17, 0);
      const hook = [P(0.92, 0), top, [top[0] + dir * 2, top[1] - 3], [top[0] + dir * 6, top[1] - 3], [top[0] + dir * 8, top[1]], [top[0] + dir * 8, top[1] + 3]];
      path(hook, "#b47438", 3);
    }, "#3c1c18");
    const h = P(1.17, 0);
    path([[h[0] - 1, h[1]], [h[0] + dir * 2 - 1, h[1] - 3], [h[0] + dir * 5, h[1] - 4]], "#f0bc74");
    const c = P(1.02, 0);
    part(() => oval(c[0], c[1], 1.8, 1.8, "#c8d0e4"));
    // 布
    part(() => poly([P(0, 1.5), P(0.35, 4), P(0.72, 6), P(0.93, 3), P(0.98, 1.2), P(0.98, -1.2), P(0.93, -3), P(0.72, -6), P(0.35, -4), P(0, -1.5)], (x, y) => {
      const w = (x - bx) * nx + (y - by) * ny, u = ((x - bx) * dx + (y - by) * dy) / (len * len);
      const span = u < 0.72 ? 1.5 + u / 0.72 * 4.5 : 6 - (u - 0.72) * 20;
      const v = w / Math.max(1.5, span);
      const side = v * (nx < 0 ? -1 : 1);
      return side < -0.55 ? ramp[3] : side < -0.12 ? ramp[2] : side < 0.2 ? ramp[1] : side < 0.6 ? ramp[2] : ramp[0];
    }));
    const fold = (a, b, col) => line(a[0], a[1], b[0], b[1], col);
    fold(P(0.08, 0), P(0.86, 1.2), ramp[0]);
    fold(P(0.45, -1.5), P(0.9, -0.8), ramp[0]);
    fold(P(0.5, -3.4), P(0.82, -3.8), ramp[4]);
    // 留めひも
    fold(P(0.64, -5.6), P(0.64, 5.6), ramp[0]);
    fold(P(0.67, -5.4), P(0.67, 5.4), ramp[4]);
    const b = P(0.655, -1.5 * dir);
    oval(b[0], b[1], 1, 1, "#ffe070");
  }

  function art(t) {
    const a = t * TAU / 24;
    const s1 = Math.sin(a) * 1.4, s2 = Math.sin(a + 2.2) * 1.4;

    // 筒の口の奥
    part(() => oval(34, 39, 15, 4.5, "#b4bcd8"));
    oval(34, 39.5, 13, 3.4, "#4c4c74");

    umbrella(37, 43, 21 + s1, 16, RED, -1);
    umbrella(31, 43, 46 + s2, 17, BLUE, 1);

    // 白い筒
    part(() => {
      for (let y = 39; y <= 60; y++) {
        for (let x = 19; x <= 49; x++) {
          const rim = 39 + Math.sqrt(Math.max(0, 1 - ((x - 34) / 15.4) ** 2)) * 4.4;
          if (y >= rim) px(x, y, cyl(19, 49, WHITE));
        }
      }
      oval(34, 59, 15, 4, cyl(19, 49, WHITE));
    });
    for (let x = 19; x <= 49; x++) {
      const curve = Math.sqrt(Math.max(0, 1 - ((x - 34) / 15.4) ** 2));
      px(x, 39 + curve * 4.4, "#ffffff");
      px(x, 40 + curve * 4.4, "#dce2f4");
      for (let j = 0; j < 3; j++) px(x, 49 + j + curve * 3, cyl(19, 49, ["#54709c", "#6c94c4", "#8cbce4", "#bce0fc"]));
      px(x, 57 + curve * 3, "#b4bcd8");
    }
    // 小さな猫の飾り
    part(() => {
      oval(34, 53, 3.2, 2.6, "#fff0d0");
      poly([[31, 52], [31, 49], [33, 51]], "#fff0d0");
      poly([[37, 52], [37, 49], [35, 51]], "#fff0d0");
    }, "#4c5078");
    const blink = t % 48 > 40 && t % 48 < 44;
    px(33, 53, "#251728"); px(35, 53, "#251728");
    if (blink) { px(33, 53, "#c89c80"); px(35, 53, "#c89c80"); px(32, 53, "#251728"); px(36, 53, "#251728"); }
    px(34, 54, "#f47c8c");

    // 光沢
    const g = t * 2 - 10;
    for (let y = 4; y < 64; y++) {
      for (let x = 4; x < 64; x++) {
        const d = x + y * 0.6 - g - 12;
        if (d >= 0 && d < 3) tint(x, y, "#ffffff", 0.6);
        else if (d >= 5 && d < 6) tint(x, y, "#ffffff", 0.4);
      }
    }
    twinkle(t, 10, 23, 46, "#9cd4ff", 2);
    twinkle(t, 26, 55, 30, "#9cd4ff");
    twinkle(t, 40, 12, 31, "#ffd070", 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(t);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_umbrella_stand_16bit;
}
]);
