window.pixelBatch("9871-16bit",[
function(){
const bg_cyber_city_neon_16bit = (() => {
  // ネオンの未来都市　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const clip = new Uint8Array(N * N);
  for (let y = 7; y <= 64; y++) {
    for (let x = 5; x <= 66; x++) {
      const dx = Math.max(0, 10 - x, x - 61), dy = Math.max(0, 12 - y, y - 59);
      if (dx * dx + dy * dy <= 27) clip[y * N + x] = 1;
    }
  }
  function panel(draw) {
    mask = clip; draw(); mask = null;
    const k = col(K), s = col("#5b4a6e");
    for (let i = N; i < N * N - N; i++) {
      if (!clip[i] && (clip[i - 1] || clip[i + 1] || clip[i - N] || clip[i + N])) main[i] = k;
    }
    for (let i = 66 * N; i < 67 * N; i++) if (!main[i] && main[i - N] === k) main[i] = s;
  }

  function tower(x, y, w, body, side, edge, seed, t, lit) {
    part(() => {
      rect(x, y, w, 60 - y, body);
      rect(x + w - 3, y, 3, 60 - y, side);
      rect(x, y, w, 1, edge);
    }, "#0c0620");
    for (let j = y + 3; j < 55; j += 3) {
      for (let i = x + 1; i < x + w - 1; i += 2) {
        const n = noise(i + seed, j);
        if (n < lit) px(i, j, n < lit * 0.4 ? "#ffe87a" : n < lit * 0.7 ? "#5af0ff" : "#ff6ad0");
        else if (n > 0.93 && wave(t, 24, n * 90) > 0.3) px(i, j, "#c8faff");
      }
    }
  }
  function neon(x, y, w, h, hot, core, on) {
    if (on) rect(x - 2, y - 2, w + 4, h + 4, (u, v) => bayer(u, v) < 0.4 ? hot : null);
    part(() => { rect(x, y, w, h, "#180a30"); }, on ? core : hot);
  }
  function art(t) {
    panel(() => {
      rect(5, 7, 62, 58, vgrad(7, 52, ["#120828", "#1f0d46", "#351464", "#57207c", "#86298a", "#c0408e"], 1.1));
      for (const [x, y] of [[9, 12], [22, 9], [31, 15], [63, 10], [40, 8], [14, 20]]) px(x, y, wave(t, 16, x) > 0 ? "#ffffff" : "#8a78c8");
      oval(48, 18, 9, 9, (x, y) => (y > 18 && (y % 3 === 0)) ? null : pick(["#d0408e", "#f25a9a", "#ff86a8", "#ffb4b0", "#ffe0b8"], (27 - y) / 18, x, y, 1));

      for (let x = 5, i = 0; x < 66; x += 6, i++) {
        const y = 30 + Math.floor(noise(i, 2) * 14);
        rect(x, y, 5, 60 - y, "#4a1c6e");
        line(x, y, x + 4, y, "#8a3a9a");
        for (let j = y + 2; j < 52; j += 3) if (noise(x, j) < 0.35) px(x + 1 + (j % 2) * 2, j, noise(j, x) < 0.5 ? "#40d8f0" : "#ff5ac0");
      }
      const p = wave(t, 24) > -0.1, q = wave(t, 24, Math.PI) > -0.1, r = wave(t, 16, 1) > -0.3;
      line(14, 14, 14, 22, "#6a58a0"); px(14, 13, wave(t, 12) > 0 ? "#ff3a5c" : "#6a1830");
      line(57, 20, 57, 28, "#6a58a0"); px(57, 19, wave(t, 12, 3.14) > 0 ? "#ff3a5c" : "#6a1830");
      tower(7, 22, 16, "#2a1858", "#170c38", p ? "#6affff" : "#2a90b8", 3, t, 0.42);
      tower(49, 28, 16, "#2c165c", "#180a3a", q ? "#ff8ae0" : "#a8308c", 11, t, 0.42);
      tower(25, 34, 12, "#1e1248", "#120a30", "#8a60d8", 23, t, 0.5);
      tower(38, 26, 11, "#34196c", "#200e4c", r ? "#6affff" : "#2a90b8", 37, t, 0.45);
      for (const [x, y, w] of [[24, 45, 14], [36, 49, 15], [6, 51, 18], [47, 50, 19]]) {
        part(() => rect(x, y, w, 56 - y, "#140a34"), "#080414");
        line(x, y, x + w - 1, y, "#7a3aa8");
        for (let i = x + 2; i < x + w - 2; i += 3) px(i, y + 2 + (i % 2), noise(i, y) < 0.5 ? "#5af0ff" : "#ff6ad0");
      }

      line(8, 23, 8, 55, p ? "#4af4ff" : "#1f7aa0"); line(63, 29, 63, 55, q ? "#ff5ac8" : "#8a2478");
      if (p) { line(7, 23, 7, 55, "#2a6a9a"); line(9, 23, 9, 55, "#2a6a9a"); }
      if (q) { line(62, 29, 62, 55, "#86207a"); line(64, 29, 64, 55, "#86207a"); }

      neon(13, 27, 7, 19, "#c8208c", "#ff6ad4", p);
      const pk = p ? "#ffe0f6" : "#ff5ac0";
      const glyphs = [["#####", "..#..", ".###.", "#.#.#", "..#.."], ["#.###", "..#.#", "#.###", "..#.#", "#.#.#"], ["..#..", "#####", "#...#", ".###.", "#####"]];
      glyphs.forEach((g, n) => g.forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === "#") px(14 + i, 28 + n * 6 + j, pk); }));
      neon(51, 33, 10, 10, "#1480c8", "#5af4ff", q);
      const cy = q ? "#e4ffff" : "#3ad0f0";
      for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; px(56 + Math.cos(a) * 3, 38 + Math.sin(a) * 3, cy); }
      line(54, 38, 58, 38, cy); line(56, 36, 56, 40, "#ff86d8");
      neon(27, 39, 7, 5, "#c89a10", "#ffe45a", r);
      for (let i = 0; i < 3; i++) line(28 + i * 2, 40, 28 + i * 2, 42, r ? "#fff8c0" : "#e8b830");
      neon(39, 31, 8, 4, "#c8208c", "#ff7ad8", !r);
      for (let i = 0; i < 6; i++) px(40 + i, 32 + ((i + Math.floor(t / 4)) % 2), "#8affff");

      const cx = wrap(t * 2 + 44, 96) - 14, fy = 18 + Math.round(wave(t, 24));
      for (let i = 1; i < 12; i++) if (i < 6 || i % 2) px(cx - i - 2, fy + 1, i < 5 ? "#ffd0f4" : "#c850c0");
      part(() => {
        poly([[cx - 3, fy], [cx + 1, fy - 2], [cx + 5, fy - 1], [cx + 8, fy + 1], [cx + 6, fy + 3], [cx - 3, fy + 3]], (x, y) => y <= fy ? "#d8e8ff" : "#6a7ac0");
        rect(cx + 1, fy - 1, 3, 2, "#48e8ff"); px(cx - 3, fy + 2, "#ff4a7a"); px(cx + 7, fy + 2, "#fff48a");
      }, "#14082c");

      rect(5, 55, 62, 10, vgrad(55, 64, ["#160a34", "#0f0826", "#0a051a"], 1));
      line(5, 55, 66, 55, "#7a48b0");
      const streaks = [[8, p ? "#4af4ff" : "#1f7aa0", 1], [16, "#ff5ac8", 2], [30, r ? "#ffe45a" : "#a87a20", 2], [43, "#48e8ff", 3], [56, q ? "#5af4ff" : "#2a80b0", 2], [63, q ? "#ff5ac8" : "#8a2478", 1]];
      for (const [x, c, w] of streaks) {
        for (let y = 57; y < 65; y += 2) {
          const d = Math.round(wave(t, 12, y + x) * 1.2);
          rect(x - w + d, y, w * 2 + 1 - (y > 61 ? 1 : 0), 1, c);
        }
      }
      for (let x = -6; x < 72; x += 12) rect(x + wrap(t / 2, 12), 60, 4, 1, "#d8c8ff");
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
return bg_cyber_city_neon_16bit;
},
function(){
const bg_cozy_bedroom_16bit = (() => {
  // 温かな夜の寝室　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  const clip = new Uint8Array(N * N);
  for (let y = 7; y <= 64; y++) {
    for (let x = 5; x <= 66; x++) {
      const dx = Math.max(0, 10 - x, x - 61), dy = Math.max(0, 12 - y, y - 59);
      if (dx * dx + dy * dy <= 27) clip[y * N + x] = 1;
    }
  }
  function panel(draw) {
    mask = clip; draw(); mask = null;
    const k = col(K), s = col("#5b4a6e");
    for (let i = N; i < N * N - N; i++) {
      if (!clip[i] && (clip[i - 1] || clip[i + 1] || clip[i - N] || clip[i + N])) main[i] = k;
    }
    for (let i = 66 * N; i < 67 * N; i++) if (!main[i] && main[i - N] === k) main[i] = s;
  }

  const WOOD = ["#4a2430", "#6e3834", "#94523a", "#bd7546", "#df9c5c"];
  function art(t) {
    panel(() => {
      const f = wave(t, 12) * 0.6 + wave(t, 16, 2) * 0.4;
      rect(5, 7, 62, 45, (x, y) => {
        const d = Math.hypot(x - 15, y - 41) + bayer(x, y) * 4 - f * 1.4;
        if (d < 13) return "#c07a5e";
        if (d < 19) return "#94596a";
        if (d < 26) return "#6e466a";
        return x % 8 === 0 ? "#41325c" : "#4d3b66";
      });
      for (let y = 11; y < 48; y += 8) for (let x = 9; x < 66; x += 8) px(x + (y % 16 === 3 ? 4 : 0), y, "#7a5c8a");

      part(() => rect(23, 11, 25, 22, "#d8b48a"), "#2a1428");
      rect(25, 13, 21, 18, vgrad(13, 30, ["#0c123c", "#141d54", "#22306e"], 1));
      line(35, 13, 35, 30, "#d8b48a"); line(25, 22, 45, 22, "#d8b48a");
      oval(39.5, 17.5, 3.4, 3.4, "#ffe88a");
      oval(41.3, 16.4, 2.9, 2.9, "#141d54");
      px(37, 18, "#fff8cc"); px(38, 20, "#fff8cc");
      for (const [x, y, ph] of [[29, 16, 0], [31, 26, 2], [40, 27, 4], [32, 19, 1], [43, 25, 3]]) {
        if (wave(t, 24, ph * 1.3) > 0.4) spark(x, y, 1, "#ffffff", "#8a9ce0"); else px(x, y, "#b4c0f0");
      }
      part(() => rect(22, 33, 27, 2, "#eccb9c"), "#2a1428");
      const s = Math.round(wave(t, 48) * 0.7);
      for (const d of [1, -1]) {
        const x = d > 0 ? 20 : 51;
        part(() => {
          poly([[x, 10], [x + d * 7, 10], [x + d * 6, 18], [x + d * 3, 25], [x + d * (6 + s * d), 32], [x, 34], [x + d, 25]], (u) => u % 3 === 0 ? "#a83c52" : u % 3 === 1 ? "#d85a64" : "#ee7c74");
          rect(d > 0 ? x : x - 4, 25, 5, 1, "#ffd25a");
        }, "#4a1830");
      }
      part(() => line(19, 9, 51, 9, "#e8b44a"), "#2a1428");

      rect(5, 51, 62, 14, vgrad(51, 64, ["#6a3a3a", "#84493c", "#9a5a40"], 1));
      line(5, 51, 66, 51, "#3a1e2c");
      for (let y = 55; y < 65; y += 4) line(5, y, 66, y, "#5a302e");
      for (let x = 12; x < 66; x += 13) { line(x, 52, x, 54, "#5a302e"); line(x - 6, 56, x - 6, 58, "#5a302e"); line(x, 60, x, 62, "#5a302e"); }
      oval(27, 61, 17, 3.2, (x, y) => (x + y) % 4 === 0 ? "#f0b858" : "#c8784a");

      part(() => {
        rect(61, 31, 4, 31, tube(61, 65, WOOD));
        rect(25, 43, 3, 19, tube(25, 28, WOOD));
        rect(27, 53, 35, 6, vgrad(53, 59, [WOOD[3], WOOD[2], WOOD[1]], 0.6));
      }, "#2a1020");
      const br = wave(t, 24) > 0 ? 1 : 0;
      part(() => { oval(55, 43, 6.5, 4, ball(55, 43, 7.5, 5, ["#a8a4d0", "#d4d2ee", "#f4f2fc", "#ffffff"])); }, "#2a1c48");
      part(() => {
        poly([[28, 47], [34, 45], [50, 45], [52, 48], [61, 48], [61, 55], [28, 55]], vgrad(45, 55, ["#7ad0c0", "#52b0aa", "#3a8a94", "#2c6a80"], 1));
      }, "#14283c");
      line(29, 47, 50, 46, "#b8f0dc");
      for (let x = 32; x < 60; x += 7) { line(x, 48, x + 3, 54, "#86d4c4"); line(x + 4, 48, x + 1, 54, "#2c6a80"); }
      part(() => poly([[46, 45], [50, 45], [53, 55], [49, 55]], "#fff2dc"), "#14283c");

      part(() => {
        oval(39, 43 - br, 7, 3.4 + br * 0.5, ball(39, 43 - br, 8, 5, ["#b86030", "#e08a3c", "#f8b058", "#ffd488"]));
        oval(34, 43, 3.6, 3.2, ball(34, 43, 4, 4, ["#c87034", "#f29e48", "#ffc470", "#ffe0a4"]));
        poly([[31, 42], [31, 38], [34, 40]], "#f29e48"); poly([[35, 40], [38, 38], [37, 43]], "#e08a3c");
        line(42, 45, 47, 44, "#e08a3c", 2);
      }, "#4a1c20");
      line(32, 43, 33, 43, "#4a1c20"); line(36, 43, 37, 43, "#4a1c20"); px(34, 45, "#ff8a8a");
      line(39, 40 - br, 40, 42 - br, "#b86030"); line(43, 40 - br, 44, 42 - br, "#b86030");
      const z = wrap(t, 24);
      if (z < 18) {
        const zx = 34 - z * 0.15, zy = 36 - z * 0.35;
        line(zx, zy, zx + 2, zy, "#fff4d8"); px(zx + 1, zy + 1, "#fff4d8"); line(zx, zy + 2, zx + 2, zy + 2, "#fff4d8");
      }

      part(() => {
        rect(7, 49, 17, 3, vgrad(49, 51, [WOOD[4], WOOD[3]], 0));
        rect(8, 52, 15, 9, WOOD[2]); rect(8, 61, 2, 3, WOOD[1]); rect(21, 61, 2, 3, WOOD[1]);
      }, "#2a1020");
      line(10, 55, 21, 55, WOOD[1]); line(10, 56, 21, 56, WOOD[3]); rect(14, 57, 3, 2, "#ffd25a");
      part(() => {
        oval(15, 47, 3.4, 2, ball(15, 47, 4, 3, ["#8a4a6a", "#c0688a", "#e890a8", "#ffc0cc"]));
        rect(14, 43, 3, 3, "#e8b44a");
      }, "#2a1020");
      part(() => poly([[11, 34], [19, 34], [23, 43], [7, 43]], (x, y) => y > 41 ? "#ffb44a" : x < 13 ? "#fff8d0" : x < 19 ? (f > 0.2 ? "#fff0a8" : "#ffe484") : "#ffcc5c"), "#6a2c28");
      line(13, 35, 11, 41, "#fffbe4");
      line(9, 44, 21, 44, f > 0 ? "#fff2b0" : "#ffd878");

      part(() => rect(53, 14, 10, 12, "#e8b44a"), "#2a1428");
      rect(55, 16, 6, 8, "#8ac8f0"); poly([[55, 23], [58, 19], [60, 23]], "#4a9a5a"); px(59, 17, "#fff0a0");
      line(55, 22, 60, 22, "#3a7a48"); line(55, 23, 60, 23, "#3a7a48");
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
return bg_cozy_bedroom_16bit;
},
function(){
const furn_study_desk_set_16bit = (() => {
  // 机と椅子のセット　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const OAK = ["#6a3424", "#955030", "#bd7540", "#dc9c58", "#f2c27a", "#ffe0a2"];
  function board(pts, c) { part(() => poly(pts, c), "#3a1a1c"); }
  function post(x, y0, y1, w, base) {
    part(() => rect(x, y0, w, y1 - y0 + 1, (u) => u === x ? OAK[base + 1] : u === x + w - 1 ? OAK[base - 1] : OAK[base]), "#3a1a1c");
  }
  function art(t) {
    oval(44, 62, 22, 2, "#bcaec4");
    post(27, 39, 55, 3, 1); post(57, 39, 55, 3, 1);
    board([[25, 29], [63, 29], [66, 36], [19, 36]], (x, y) => noise(x >> 3, y) < 0.22 && y % 2 ? OAK[3] : y < 32 ? OAK[4] : x < 30 ? OAK[5] : OAK[4]);
    line(25, 29, 62, 29, OAK[5]);
    board([[19, 37], [66, 37], [66, 40], [19, 40]], (x, y) => y === 37 ? OAK[3] : OAK[2]);
    board([[45, 41], [62, 41], [62, 55], [45, 55]], (x, y) => y < 43 ? OAK[1] : x < 47 ? OAK[3] : OAK[2]);
    line(46, 48, 61, 48, OAK[0]); line(46, 49, 61, 49, OAK[3]);
    for (const y of [44, 51]) { rect(51, y, 5, 2, "#ffe58a"); rect(51, y + 1, 5, 1, "#b87a24"); }
    post(20, 41, 61, 4, 2); post(62, 41, 61, 4, 2);

    part(() => rect(51, 19, 8, 12, tube(51, 58, ["#1f5c7a", "#2c84a0", "#48b0c0", "#86dcd8", "#d0fff2"])), "#123044");
    oval(54.5, 19, 3.5, 1, "#0f3448");
    rect(51, 24, 8, 2, "#fff0c0");
    part(() => { line(53, 19, 51, 10, "#ffd23c", 2); line(51, 9, 51, 8, "#f08a90", 2); }, "#5a2c18");
    part(() => { line(55, 19, 57, 11, "#e8483c", 2); px(57, 10, "#ffe0b0"); }, "#4a1420");
    part(() => { line(58, 19, 62, 13, "#4a8ce0", 2); px(63, 12, "#ffe0b0"); }, "#182a5c");
    part(() => { oval(62, 32, 2.6, 2.4, ball(62, 32, 3.6, 3, ["#a01c34", "#d83444", "#ff6a60", "#ffb0a0"])); }, "#4a0c1c");
    line(62, 29, 63, 27, "#5a2c18"); px(64, 27, "#6cbc4a"); px(65, 26, "#6cbc4a");

    part(() => poly([[28, 27], [38, 26], [40, 28], [49, 27], [51, 35], [41, 36], [39, 35], [26, 36]], "#3a62b8"), "#152458");
    poly([[29, 26], [37, 25], [40, 28], [40, 34], [37, 33], [27, 34]], (x, y) => x > 37 ? "#d8d8ec" : "#fffdf6");
    poly([[41, 28], [43, 26], [48, 26], [50, 34], [43, 33], [40, 34]], (x, y) => x < 43 ? "#d8d8ec" : "#fffdf6");
    for (const y of [28, 30]) { line(30, y, 36, y, "#8aa0d0"); line(43, y, 47, y, "#8aa0d0"); }
    line(30, 32, 34, 32, "#8aa0d0"); line(43, 32, 46, 32, "#e86a78");
    line(40, 28, 40, 35, "#8a8ab0");
    const lift = (wave(t, 24) + 1) * 0.5, tipx = 49 - lift * 6, tipy = 27 - lift * 9;
    part(() => poly([[40, 28], [43, 26 - lift * 5], [tipx, tipy], [tipx + 2, tipy + 5], [40, 34]], (x, y) => x < 42 ? "#cfd0e8" : "#ffffff"), "#585a88");
    line(42, 30 - lift * 3, tipx - 1, tipy + 3, "#a8b8e0");

    board([[8, 50], [11, 50], [11, 60], [8, 60]], OAK[1]);
    board([[5, 28], [8, 27], [10, 30], [10, 50], [11, 65], [7, 65], [6, 50]], (x, y) => x < 7 ? OAK[4] : x < 9 ? OAK[3] : OAK[1]);
    board([[10, 31], [13, 32], [13, 36], [10, 36]], OAK[3]);
    board([[10, 40], [13, 40], [13, 43], [10, 43]], OAK[3]);
    board([[22, 53], [25, 53], [26, 65], [23, 65]], (x, y) => x < 24 ? OAK[3] : OAK[1]);
    line(10, 59, 23, 59, OAK[2], 2);
    board([[7, 49], [27, 49], [27, 52], [7, 52]], (x, y) => y < 50 ? OAK[5] : OAK[2]);
    part(() => poly([[10, 45], [23, 45], [26, 47], [25, 49], [10, 49], [9, 47]], (x, y) => y < 47 ? "#ff8a70" : "#d4443c"), "#4a0c18");
    line(11, 46, 22, 46, "#ffc0a0");
    twinkle(t, 8, 16, 22, 2, "#a8641c"); twinkle(t, 30, 38, 14, 2, "#a8641c");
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
return furn_study_desk_set_16bit;
},
function(){
const furn_sofa_blue_16bit = (() => {
  // 青い二人掛けソファ　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const DENIM = ["#1d2c58", "#294582", "#3a64a8", "#5486c6", "#7cacdf", "#aed2f2"];
  function cushionBox(x, y, w, h, top) {
    part(() => poly([[x + 2, y], [x + w - 3, y], [x + w - 1, y + 2], [x + w - 1, y + h - 1], [x, y + h - 1], [x, y + 2]], (u, v) => {
      if (v < y + top) return DENIM[4];
      if (u < x + 2) return DENIM[4];
      if (u > x + w - 3 || v > y + h - 3) return DENIM[2];
      return noise(u, v) < 0.16 ? DENIM[4] : noise(u, v) > 0.86 ? DENIM[2] : DENIM[3];
    }), "#121c3c");
  }
  function stitch(x0, y0, x1, y1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) if (i % 3 !== 2) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, "#f0dca8");
  }
  function pillow(cx, t, ph) {
    const b = wave(t, 24, ph), squash = Math.max(0, -b), up = Math.max(0, b);
    const rx = 8 + squash * 1.6 - up * 0.5, ry = 7.6 - squash * 1.5 + up * 0.5;
    const cy = 47 - ry - Math.round(up * 2);
    part(() => oval(cx, cy, rx, ry, ball(cx, cy, rx + 1, ry + 1, ["#a4a2cc", "#c6c6e6", "#e4e6f8", "#f8f9ff", "#ffffff"], 0.8)), "#242a58");
    part(() => { oval(cx, cy, 1.5, 1.3, "#c0c0e4"); }, null);
    px(cx, cy, "#8f8fc0");
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      px(cx + a * 3, cy + c * 3, "#c6c6e6"); px(cx + a * 4, cy + c * 4, "#c6c6e6");
    }
    px(cx - rx * 0.5, cy - ry * 0.55, "#ffffff"); px(cx - rx * 0.5 + 1, cy - ry * 0.55, "#ffffff");
  }
  function art(t) {
    const LEG = ["#5a2c20", "#8a4c2c", "#c07c42", "#eab066"];
    for (const x of [10, 58]) part(() => poly([[x, 58], [x + 4, 58], [x + 3, 64], [x + 1, 64]], tube(x, x + 4, LEG)), "#2a1012");
    cushionBox(12, 17, 24, 28, 3); cushionBox(36, 17, 24, 28, 3);
    stitch(15, 20, 32, 20); stitch(39, 20, 56, 20);
    stitch(15, 20, 15, 40); stitch(56, 20, 56, 40);
    cushionBox(13, 45, 23, 8, 3); cushionBox(36, 45, 23, 8, 3);
    stitch(16, 49, 33, 49); stitch(39, 49, 55, 49);
    part(() => rect(12, 53, 48, 6, vgrad(53, 58, [DENIM[3], DENIM[2], DENIM[1]], 0.8)), "#121c3c");
    stitch(14, 55, 57, 55);
    for (const x of [6, 55]) {
      part(() => {
        rect(x + 1, 37, 10, 22, (u) => u < x + 3 ? DENIM[4] : u > x + 8 ? DENIM[1] : DENIM[2]);
        oval(x + 5.5, 37, 5.5, 4.5, ball(x + 5.5, 37, 7, 6, DENIM, 0.6));
      }, "#121c3c");
      part(() => oval(x + 5.5, 39, 3.2, 3.2, ball(x + 5.5, 39, 4, 4, [DENIM[2], DENIM[3], DENIM[4], DENIM[5]])), DENIM[1]);
      px(x + 5, 39, "#f0dca8"); px(x + 6, 39, "#c8a060");
      stitch(x + 3, 45, x + 3, 56); stitch(x + 8, 45, x + 8, 56);
    }
    pillow(23, t, 0); pillow(49, t, Math.PI);
    twinkle(t, 5, 9, 24, 2, "#3a64a8"); twinkle(t, 29, 62, 21, 2, "#3a64a8");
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
return furn_sofa_blue_16bit;
},
function(){
const furn_dining_set_16bit = (() => {
  // 小さな食卓セット　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const WAL = ["#4e241e", "#773a28", "#a35832", "#c87c42", "#e8a45c", "#ffd08a"];
  function chair(d, x) {
    const X = k => x + k * d;
    const solid = (pts, c) => part(() => poly(pts, c), "#2c1014");
    solid([[X(3), 45], [X(5), 45], [X(5), 59], [X(3), 59]], WAL[1]);
    solid([[X(0), 18], [X(3), 18], [X(5), 44], [X(4), 64], [X(1), 64], [X(2), 44]], (u, v) => (u - x) * d < 2 ? WAL[4] : WAL[2]);
    part(() => oval(X(1.5), 18, 2.4, 2, ball(X(1.5), 18, 3, 3, WAL)), "#2c1014");
    part(() => poly([[X(3), 23], [X(5), 23], [X(7), 26], [X(7), 35], [X(5), 37], [X(4), 36]], (u, v) => v < 27 ? "#ff8a70" : v > 33 ? "#a82c30" : "#d4443c"), "#4a0c18");
    line(X(5), 26, X(5), 31, "#ffc0a0");
    solid([[X(2), 44], [X(18), 44], [X(18), 47], [X(2), 47]], (u, v) => v < 45 ? WAL[4] : WAL[2]);
    solid([[X(14), 48], [X(17), 48], [X(18), 64], [X(15), 64]], (u, v) => (u - x) * d < 16 ? WAL[3] : WAL[1]);
    line(X(4), 55, X(15), 55, WAL[2], 1);
    part(() => poly([[X(4), 40], [X(15), 40], [X(18), 42], [X(17), 44], [X(4), 44], [X(3), 42]], (u, v) => v < 42 ? "#ff8a70" : "#d4443c"), "#4a0c18");
    line(X(5), 41, X(14), 41, "#ffc0a0");
  }
  function art(t) {
    oval(36, 63, 17, 2, "#b9a7b8");
    chair(1, 6); chair(-1, 65);
    part(() => poly([[33, 42], [39, 42], [38, 56], [40, 60], [32, 60], [34, 56]], tube(32, 40, WAL)), "#2c1014");
    part(() => poly([[34, 59], [38, 59], [48, 63], [46, 65], [36, 62], [26, 65], [24, 63]], (u, v) => v < 61 ? WAL[3] : WAL[2]), "#2c1014");
    part(() => oval(36, 40, 18, 5.5, (u, v) => v > 42 ? WAL[1] : WAL[2]), "#2c1014");
    part(() => oval(36, 37, 18, 5.5, (u, v) => {
      const e = ((u - 36) / 18.4) ** 2 + ((v - 37) / 5.9) ** 2;
      if (e > 0.72) return v < 37 ? WAL[3] : WAL[4];
      return pick([WAL[3], WAL[4], WAL[4], WAL[5]], 1 - (u - 20 + (v - 32) * 2) / 44, u, v, 0.9);
    }), "#2c1014");
    const sweep = t * 1.5 - 12;
    for (let y = 32; y <= 42; y++) {
      for (let k = 0; k < 4; k++) {
        const x = Math.round(18 + sweep - (y - 32) * 0.8) + k;
        if (((x - 36) / 16) ** 2 + ((y - 37) / 4.4) ** 2 < 1) px(x, y, k === 1 || k === 2 ? "#fff4c8" : "#ffe09a");
      }
    }
    oval(30, 39, 5, 1.6, "#c87c42"); oval(45, 39, 5, 1.6, "#c87c42");
    for (const [x, c] of [[25, 0], [43, 1]]) {
      part(() => oval(x + 2, 38, 5, 1.5, "#f4f2fa"), "#5a3a48");
      part(() => {
        poly([[x, 33], [x + 5, 33], [x + 4, 38], [x + 1, 38]], tube(x, x + 5, c ? ["#1f6070", "#2c8c94", "#4cbcb4", "#90e8d4", "#d8fff0"] : ["#8a1c3a", "#c02c48", "#ee5460", "#ff9488", "#ffd0c0"]));
        px(c ? x - 1 : x + 6, 34, c ? "#2c8c94" : "#c02c48"); px(c ? x - 1 : x + 6, 35, c ? "#2c8c94" : "#c02c48");
      }, "#3a1420");
      line(x + 1, 33, x + 4, 33, "#5a2a18");
      for (let k = 0; k < 7; k++) {
        if (wrap(k - Math.floor(t / 2) + c * 3, 8) >= 5) continue;
        const sx = x + 2 + Math.round(wave(t, 24, k * 0.9 + c * 2) * 1.2);
        part(() => px(sx, 31 - k, "#ffffff"), "#b8a8c8");
      }
    }
    part(() => poly([[34, 30], [39, 30], [40, 35], [38, 38], [35, 38], [33, 35]], tube(33, 40, ["#2a3c90", "#3c5cc0", "#6088e4", "#9cc0ff", "#e0f0ff"])), "#14184a");
    const s = Math.round(wave(t, 24));
    line(36, 30, 35 + s, 22, "#3a8a34"); line(37, 30, 41 + s, 24, "#3a8a34");
    part(() => { oval(33 + s, 27, 2, 1, "#6cc048"); oval(39 + s, 28, 2, 1, "#8cd858"); }, "#1c4a24");
    for (const [x, y, r, c] of [[35 + s, 20, 3.2, "#ff86b4"], [42 + s, 23, 2.4, "#ffd23c"]]) {
      part(() => { oval(x - r * 0.6, y, r * 0.6, r * 0.6, c); oval(x + r * 0.6, y, r * 0.6, r * 0.6, c); oval(x, y - r * 0.65, r * 0.6, r * 0.6, c); oval(x, y + r * 0.65, r * 0.6, r * 0.6, c); }, "#6a1c40");
      rect(x, y, 2, 2, c === "#ffd23c" ? "#a85420" : "#fff09a");
    }
    twinkle(t, 10, 22, 36, 2); twinkle(t, 34, 50, 39, 2);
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
return furn_dining_set_16bit;
},
function(){
const furn_bed_pink_16bit = (() => {
  // ピンクのシングルベッド　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const PINK = ["#a84078", "#d66298", "#f386b4", "#ffaaca", "#ffcadd", "#ffe6f0"];
  const FRAME = ["#8c86b0", "#b6b2d2", "#dcdaee", "#f4f3fc", "#ffffff"];
  function white(x, y0, y1, w) {
    part(() => rect(x, y0, w, y1 - y0 + 1, tube(x, x + w - 1, FRAME)), "#37284c");
    part(() => oval(x + (w - 1) / 2, y0 - 1.5, w / 2 + 0.3, 2.2, ball(x + (w - 1) / 2, y0 - 1.5, w / 2 + 1, 3, FRAME)), "#37284c");
  }
  function art(t) {
    const puff = (wave(t, 48) + 1) * 0.5;
    oval(36, 63, 29, 2.5, "#bcaec4");
    part(() => {
      poly([[8, 20], [11, 14], [17, 11], [23, 13], [27, 19], [28, 48], [8, 48]], (x, y) => x < 10 ? FRAME[4] : x > 24 ? FRAME[1] : FRAME[3]);
    }, "#37284c");
    part(() => {
      [".##...##.", "####.####", "#########", "#########", ".#######.", "..#####..", "...###...", "....#...."].forEach((row, v) => {
        for (let u = 0; u < row.length; u++) if (row[u] === "#") px(13 + u, 15 + v, v > 4 ? "#d66298" : "#f386b4");
      });
    }, "#a84078");
    px(14, 16, "#ffe6f0"); px(15, 16, "#ffcadd"); px(14, 17, "#ffcadd");
    white(6, 20, 62, 4);
    part(() => poly([[10, 36], [62, 36], [62, 50], [10, 50]], vgrad(36, 49, ["#ffffff", "#e8e6f6", "#d0cce6"], 0.8)), "#37284c");
    part(() => {
      oval(18, 35, 9, 7, ball(18, 35, 11, 9, ["#b8b4da", "#d8d6ee", "#f0f0fc", "#ffffff", "#ffffff"], 0.8));
      oval(11.5, 30, 2.4, 2.4, "#ffffff"); oval(11.5, 40, 2.4, 2.4, "#f0f0fc"); oval(25, 30, 2.4, 2.4, "#ffffff"); oval(25, 40, 2.4, 2.4, "#d8d6ee");
    }, "#5c4c80");
    line(14, 37, 22, 38, "#d8d6ee"); line(13, 33, 16, 32, "#d8d6ee");

    const by = 31 - Math.round(puff);
    part(() => {
      oval(23, by, 5, 4.5, ball(23, by, 6, 6, ["#8a4c30", "#b06c40", "#d49258", "#f0bc80"]));
      oval(19, by - 4, 2, 2, "#d49258"); oval(27, by - 4, 2, 2, "#b06c40");
    }, "#3c1a1c");
    oval(23, by + 2, 2.4, 1.8, "#ffe0b8"); px(23, by + 1, "#3c1a1c"); rect(20, by - 1, 1, 2, "#3c1a1c"); rect(26, by - 1, 1, 2, "#3c1a1c");
    px(19, by - 4, "#ffa8b4"); px(27, by - 4, "#ffa8b4"); px(19, by + 1, "#ff9a9a"); px(27, by + 1, "#ff9a9a");

    const top = [];
    for (let x = 25; x <= 61; x += 3) {
      const u = (x - 25) / 36;
      top.push([x, 35 - Math.sin(u * Math.PI) * (2 + puff * 3) - Math.abs(Math.sin(u * Math.PI * 3)) * (1 + puff)]);
    }
    const front = y => y > 46;
    part(() => poly(top.concat([[62, 37], [63, 55], [58, 57], [52, 54], [45, 57], [38, 54], [31, 57], [26, 55], [24, 46]]), (x, y) => {
      const u = Math.max(0, Math.min(1, (x - 25) / 36)), crest = 35 - Math.sin(u * Math.PI) * (2 + puff * 3);
      if (y < crest + 2) return PINK[5];
      if (y < crest + 5) return PINK[4];
      if (y === 46) return PINK[4];
      if (y === 47) return PINK[1];
      if (front(y)) return x % 8 < 3 ? PINK[1] : PINK[2];
      return x % 12 < 2 ? PINK[2] : PINK[3];
    }), "#6a1c50");
    for (const [x, y] of [[37, 40], [47, 37], [55, 42], [35, 51], [48, 51], [58, 51]]) {
      const yy = y - Math.round(puff * (y < 46 ? 1.4 : 0));
      px(x - 1, yy - 1, "#fff4f8"); px(x + 1, yy - 1, "#fff4f8"); rect(x - 1, yy, 3, 1, "#fff4f8"); px(x, yy + 1, "#fff4f8");
    }
    part(() => poly([[29, 35 - puff * 2], [35, 33 - puff * 3], [30, 46], [30, 55], [24, 54], [24, 46]], (x, y) => y > 46 ? (y === 47 ? "#b6b2d2" : "#dcdaee") : "#ffffff"), "#5c4c80");
    line(33, 35 - puff * 2, 28, 45, "#f386b4"); line(28, 48, 28, 53, "#f386b4");
    white(61, 30, 62, 4);
    part(() => rect(10, 55, 51, 4, vgrad(55, 58, ["#ffffff", "#e8e6f6", "#b6b2d2"], 0.6)), "#37284c");
    twinkle(t, 4, 44, 21, 2, "#d66298"); twinkle(t, 20, 35, 16, 2, "#d66298"); twinkle(t, 36, 56, 24, 2, "#d66298");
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
return furn_bed_pink_16bit;
},
function(){
const furn_tall_lamp_16bit = (() => {
  // 白いスタンドライト　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const POLE = ["#7d78a0", "#aaa6c6", "#d6d4e8", "#f6f5fd", "#ffffff"];
  function art(t) {
    const s = (wave(t, 24, -Math.PI / 2) + 1) * 0.5, lv = s > 0.66 ? 2 : s > 0.33 ? 1 : 0;
    const ramp = [["#b07850", "#d8a066", "#f0c884", "#fbe2a8", "#fff1cc"], ["#c08650", "#eab466", "#ffd888", "#ffedb4", "#fff8da"], ["#d09450", "#f8c464", "#ffe48a", "#fff4bc", "#fffdea"]][lv];
    oval(36, 63, 17, 2.4, ["#d8c0a8", "#ecd09c", "#fbe09a"][lv]);
    part(() => oval(36, 61.5, 11, 3, (x, y) => y > 62 ? POLE[1] : x < 33 ? POLE[4] : x < 41 ? POLE[3] : POLE[2]), "#2e2446");
    oval(36, 60, 6, 1.2, POLE[2]); line(31, 60, 37, 60, POLE[4]);
    part(() => rect(34, 30, 4, 30, tube(34, 37, POLE)), "#2e2446");
    part(() => { rect(33, 45, 6, 3, tube(33, 38, POLE)); rect(33, 56, 6, 3, tube(33, 38, POLE)); }, "#2e2446");

    const sw = Math.round(wave(t, 24) * 1.4);
    line(44, 31, 44 + sw, 41, "#6a5878");
    part(() => oval(44 + sw, 43, 1.5, 2, ball(44 + sw, 43, 2.5, 3, ["#a86a18", "#e0a028", "#ffd050", "#fff4b0"])), "#4a2410");

    const half = y => 19 * Math.sqrt(Math.max(0, 1 - ((y - 21) / 15.5) ** 2));
    part(() => {
      for (let y = 9; y <= 32; y++) {
        const h = Math.round(half(y));
        for (let x = 36 - h; x <= 36 + h; x++) {
          const u = (x - 36) / 19, v = (y - 23) / 15;
          const glow = 1 - Math.hypot(u, v) * 0.72;
          px(x, y, pick(ramp, glow * 0.95 + 0.08 - u * 0.12 - v * 0.04, x, y, 1));
        }
      }
    }, "#5a3040");
    for (const k of [-0.82, -0.5, -0.17, 0.17, 0.5, 0.82]) {
      for (let y = 11; y <= 30; y++) {
        const x = 36 + k * half(y);
        px(x, y, Math.abs(k) > 0.6 ? ramp[0] : Math.abs(k) > 0.3 ? ramp[1] : ramp[2]);
      }
    }
    part(() => rect(28, 8, 17, 3, (x, y) => y === 8 ? "#f6d8a0" : "#c89058"), "#5a3040");
    part(() => rect(25, 31, 23, 3, (x, y) => y === 31 ? "#f6d8a0" : x < 31 ? "#e0aa68" : x > 42 ? "#a86c44" : "#c89058"), "#5a3040");
    oval(36, 35, 8, 1, ramp[4]);
    rect(27, 14, 2, 6, ramp[4]); rect(30, 11, 3, 2, ramp[4]);

    const r = 1 + lv;
    for (const [x, y, ph] of [[11, 14, 0], [61, 16, 1], [13, 33, 2], [59, 35, 0]]) part(() => spark(x, y, ph === 2 ? Math.max(0, r - 1) : r), "#c07a1c");
    for (const [x, y] of [[10, 24], [62, 26], [19, 42], [54, 45]]) {
      if (lv) part(() => { px(x, y, "#ffe06a"); px(x + 1, y, "#fff6c0"); }, "#c07a1c");
    }
    twinkle(t, 26, 24, 50, 1, "#c07a1c"); twinkle(t, 38, 49, 55, 1, "#c07a1c");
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
return furn_tall_lamp_16bit;
},
function(){
const furn_bookshelf_tall_16bit = (() => {
  // 背の高い本棚　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const NUT = ["#2c1210", "#4a2018", "#6c3222", "#8e482c", "#b0663a", "#cc8a50"];
  const BOOKS = [["#8e1830", "#d02c40", "#f86a62"], ["#1c4488", "#2f70c4", "#6cb0f0"], ["#1c6a44", "#30a060", "#78d890"], ["#a8600c", "#e49c1c", "#ffd658"], ["#5a2a80", "#8a48b8", "#c488e8"], ["#a8a090", "#dcd4bc", "#fffaea"], ["#14687a", "#249ca8", "#66dcd4"], ["#a83c10", "#e46420", "#ffa458"]];
  function book(x, base, w, h, c) {
    const [d, m, l] = BOOKS[c];
    rect(x, base - h + 1, w, h, m);
    rect(x, base - h + 1, 1, h, l);
    if (w > 2) rect(x + w - 1, base - h + 1, 1, h, d);
    rect(x, base - h + 3, w, 1, c === 3 || c === 5 ? d : "#ffe07a");
    rect(x, base - 1, w, 1, d);
    px(x, base - h + 1, "#ffffff");
    rect(x + w, base - h + 1, 1, h, NUT[0]);
  }
  function row(base, list, x) {
    for (const [w, h, c] of list) { book(x, base, w, h, c); x += w + 1; }
  }
  function art(t) {
    part(() => {
      rect(15, 10, 43, 54, NUT[3]);
      rect(13, 6, 47, 5, (x, y) => y < 7 ? NUT[5] : y < 9 ? NUT[4] : NUT[3]);
      rect(14, 62, 45, 4, (x, y) => y < 63 ? NUT[4] : NUT[2]);
    }, "#1c0a0c");
    line(14, 10, 58, 10, NUT[1]);
    rect(18, 11, 37, 51, NUT[1]);
    for (const x of [15, 55]) { rect(x, 11, 1, 51, NUT[4]); rect(x + 2, 11, 1, 51, NUT[2]); }
    for (let i = 0; i < 5; i++) {
      const y = 11 + i * 10;
      rect(18, y, 37, 2, NUT[0]);
      if (i) { rect(16, y - 1, 41, 1, NUT[5]); rect(16, y, 41, 1, NUT[3]); }
    }
    row(19, [[3, 7, 0], [2, 8, 1], [3, 6, 3], [2, 7, 2], [4, 8, 4], [2, 6, 5], [3, 7, 6]], 19);
    part(() => poly([[50, 13], [53, 13], [54, 19], [51, 19]], "#2f70c4"), NUT[0]); line(51, 15, 53, 15, "#ffe07a");

    row(29, [[4, 7, 5], [2, 8, 7], [3, 8, 2]], 19);
    part(() => poly([[33, 22], [36, 21], [39, 29], [36, 30]], "#d02c40"), NUT[0]); line(34, 23, 37, 22, "#ffe07a");
    row(29, [[3, 6, 1], [2, 8, 3], [3, 7, 4], [2, 8, 0]], 41);

    row(39, [[3, 8, 6], [3, 7, 4], [2, 8, 5], [3, 6, 0]], 19);
    const gx = 45.5, gy = 33;
    part(() => { rect(45, 37, 2, 2, "#e8b43c"); rect(42, 39, 8, 1, "#ffd860"); }, NUT[0]);
    part(() => oval(gx, gy, 4.6, 4.6, (x, y) => {
      const u = (x - gx) / 5, v = (y - gy) / 5;
      const lon = Math.asin(Math.max(-1, Math.min(1, u / Math.sqrt(Math.max(0.05, 1 - v * v))))) + t / 48 * Math.PI * 2;
      const land = Math.sin(lon * 3 + v * 2.5) + Math.sin(lon * 2 - v * 6 + 1.3) > 0.55;
      const lit = -u - v;
      if (land) return lit > 0.3 ? "#b6ee6c" : lit > -0.5 ? "#5cb84c" : "#2c7a40";
      return lit > 0.5 ? "#a8ecff" : lit > -0.4 ? "#3c9ee0" : "#1e5ca8";
    }), "#0c1c3c");
    for (let a = -1.9; a < 1.6; a += 0.14) px(gx + Math.cos(a) * 6, gy + Math.sin(a) * 5.8, "#ffd860");
    px(gx - 2, gy - 2, "#ffffff");
    twinkle(t, 14, 43, 31, 2);

    part(() => { rect(20, 47, 8, 2, "#2f70c4"); rect(19, 45, 9, 2, "#e49c1c"); rect(21, 43, 7, 2, "#30a060"); }, NUT[0]);
    rect(20, 48, 8, 1, "#fffaea"); rect(19, 46, 9, 1, "#fffaea"); rect(21, 44, 7, 1, "#fffaea");
    row(49, [[3, 8, 7], [2, 7, 1], [3, 8, 0], [2, 6, 5], [4, 7, 2], [2, 8, 4], [3, 7, 3]], 30);

    row(59, [[4, 8, 1], [3, 7, 0], [3, 8, 2], [2, 6, 3]], 19);
    part(() => rect(36, 53, 8, 7, (x, y) => (x + y) % 3 === 0 ? "#a8703c" : y < 55 ? "#eeb86a" : "#cf9048"), NUT[0]);
    rect(38, 55, 4, 2, "#fff0c8");
    row(59, [[2, 8, 6], [3, 7, 4], [2, 8, 7]], 46);
    part(() => { oval(21, 5.5, 0.1, 0.1, NUT[3]); }, null);
    twinkle(t, 2, 22, 13, 1); twinkle(t, 26, 48, 22, 1); twinkle(t, 38, 31, 53, 1);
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
return furn_bookshelf_tall_16bit;
},
function(){
const furn_drawer_white_16bit = (() => {
  // 白い整理タンス　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const LACQ = ["#8e8ab0", "#b9b6d2", "#dddbec", "#f3f2fa", "#ffffff"];
  function art(t) {
    oval(36, 64, 27, 2, "#bcb0c8");
    for (const x of [14, 54]) part(() => poly([[x, 60], [x + 5, 60], [x + 3, 65], [x + 1, 65]], tube(x, x + 4, ["#5c2c20", "#8c4c2c", "#c07c40", "#eeb46a"])), "#2c1418");
    part(() => rect(11, 29, 50, 32, (x, y) => x < 14 ? LACQ[3] : x > 57 ? LACQ[1] : LACQ[2]), "#342a50");
    part(() => poly([[12, 24], [60, 24], [64, 28], [8, 28]], (x, y) => x < 30 ? LACQ[4] : LACQ[3]), "#342a50");
    part(() => rect(8, 29, 57, 2, (x, y) => y === 29 ? LACQ[2] : LACQ[1]), "#342a50");
    for (let i = 0; i < 4; i++) {
      const y = 32 + i * 7;
      part(() => rect(14, y, 44, 6, (x, v) => v === y ? LACQ[4] : v === y + 5 ? LACQ[1] : x > 54 ? LACQ[2] : LACQ[3]), "#6a6292");
      for (const x of i === 0 ? [24, 47] : [35.5]) {
        line(x - 1, y + 5, x + 3, y + 5, LACQ[0]);
        part(() => oval(x + 0.5, y + 2.5, 2.1, 2, ball(x + 0.5, y + 2.5, 3, 3, ["#6a3420", "#a4622e", "#d49444", "#f8c870", "#fff0c0"])), "#3a1a14");
      }
      if (i === 0) line(35, 33, 35, 36, LACQ[0]);
    }

    part(() => poly([[17, 8], [37, 8], [37, 25], [17, 25]], (x, y) => x < 19 || y < 10 ? "#f4b860" : x > 34 || y > 22 ? "#9a5426" : "#d08838"), "#3a1c14");
    rect(20, 11, 14, 12, vgrad(11, 22, ["#5aa8ec", "#86c6f6", "#c0e6fc"], 1));
    oval(30, 14, 1.8, 1.8, "#fff09a");
    poly([[20, 22], [25, 15], [29, 20], [31, 18], [33, 22]], "#5c74ac");
    poly([[23, 18], [25, 15], [27, 18], [25, 17]], "#ffffff");
    rect(20, 20, 14, 3, "#5cb050"); line(20, 20, 33, 20, "#8cd464");
    const g = t * 1.5 - 12;
    if (t < 24) {
      for (let y = 11; y <= 22; y++) {
        for (let k = 0; k < 3; k++) {
          const x = Math.round(20 + g - (y - 11) * 0.6) + k * (k === 2 ? 2 : 1);
          if (x >= 20 && x <= 33) px(x, y, "#ffffff");
        }
      }
    }
    twinkle(t, 20, 34, 11, 3, "#6a7ac0");

    const s = Math.round(wave(t, 24));
    part(() => {
      for (const [x, y, rx, ry, d] of [[50, 13, 3, 4, s], [45, 16, 4, 2.5, 0], [55, 16, 4, 2.5, 0], [47, 11, 2.4, 3.4, s], [54, 11, 2.4, 3.2, s], [50, 18, 3.4, 2.6, 0]]) {
        oval(x + d, y, rx, ry, ball(x + d, y, rx + 1, ry + 1, ["#1f6038", "#338c44", "#58b84c", "#96dc60", "#d0f48a"]));
      }
    }, "#12341f");
    line(50, 20, 50 + s, 11, "#2a7a3c");
    part(() => poly([[44, 19], [57, 19], [54, 27], [47, 27]], tube(44, 57, ["#8a3424", "#bc5430", "#e47c44", "#ffaa68", "#ffd4a0"])), "#3c1414");
    part(() => rect(43, 18, 15, 2, tube(43, 57, ["#8a3424", "#bc5430", "#e47c44", "#ffaa68", "#ffd4a0"])), "#3c1414");
    twinkle(t, 34, 13, 34, 2, "#6a6292"); twinkle(t, 44, 61, 46, 2, "#6a6292");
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
return furn_drawer_white_16bit;
},
function(){
const furn_carpet_green_16bit = (() => {
  // 緑の四角ラグ　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const PILE = ["#1e6a30", "#2c8a36", "#46a83a", "#68c440", "#92dc4c", "#c4f26a", "#eaff9c"];
  function art(t) {
    const y0 = 21, y1 = 53;
    const edge = y => { const k = (y - y0) / (y1 - y0); return [15 - 8 * k, 56 + 8 * k]; };
    const body = [[15, y0], [56, y0], [64, y1], [7, y1]];
    oval(36, 60, 29, 2.5, "#c2b4cc");
    part(() => {
      poly([[7, y1], [64, y1], [63, y1 + 5], [8, y1 + 5]], (x, y) => noise(x, y) < 0.35 ? PILE[2] : y > y1 + 2 ? PILE[0] : PILE[1]);
      poly(body, PILE[3]);
      for (let x = 16; x <= 55; x += 2) { px(x, y0 - 1 - (noise(x, 1) < 0.4 ? 1 : 0), PILE[3]); px(x, y0 - 1, PILE[3]); }
      for (let y = y0 + 1; y < y1; y += 2) {
        const [a, b] = edge(y), s = noise(y, 7) < 0.5 ? 1 : 2;
        for (let k = 1; k <= s; k++) { px(a - k, y, PILE[2]); px(b + k, y, PILE[2]); }
      }
      for (let x = 9; x <= 62; x += 2) {
        const d = Math.round(wave(t, 24, x * 0.4) * 0.6);
        line(x, y1 + 5, x + d, y1 + 6 + Math.floor(noise(x, 3) * 2), noise(x, 5) < 0.5 ? PILE[1] : PILE[2]);
      }
    }, "#0e3420");
    const band = t / 48 * 88 - 14;
    const inside = (x, y) => { const [a, b] = edge(y); return x >= a && x <= b && y >= y0 && y <= y1; };
    for (let y = y0; y <= y1; y++) {
      for (let x = 6; x <= 65; x++) {
        if (!inside(x, y)) continue;
        const [a, b] = edge(y);
        const border = Math.min(x - a, b - x, (y - y0) * 1.4, (y1 - y) * 1.4);
        const n = noise(x, y);
        const motif = Math.abs(x - 35.5) / 11 + Math.abs(y - 37) / 9;
        let lv = border < 3.5 ? 2 : border < 6.5 ? 5 : border < 8.5 ? 1 : motif < 0.5 ? 5 : motif < 0.78 ? 2 : motif < 1 ? 4 : 3;
        if (n < 0.2) lv -= 1; else if (n > 0.82) lv += 1;
        let d = Math.abs(x + (y - y0) * 0.55 - band);
        d = Math.min(d, Math.abs(x + (y - y0) * 0.55 - band - 88), Math.abs(x + (y - y0) * 0.55 - band + 88));
        if (d < 3 + bayer(x, y) * 2) lv += 2; else if (d < 7 + bayer(x, y) * 4) lv += 1;
        px(x, y, PILE[Math.max(0, Math.min(6, lv))]);
      }
    }
    for (let y = y0 + 2; y < y1; y += 4) {
      for (let x = 9 + ((y >> 2) % 2) * 3; x < 64; x += 6) {
        const jx = x + Math.floor(noise(x, y) * 3) - 1, jy = y + Math.floor(noise(y, x) * 2);
        if (!inside(jx - 1, jy) || !inside(jx + 1, jy + 1)) continue;
        const s = wave(t, 24, jx * 0.25 + jy * 0.12) > 0.3 ? 1 : 0;
        px(jx + s, jy - 1, PILE[5]); px(jx, jy, PILE[4]); px(jx - 1, jy + 1, PILE[1]); px(jx + 1, jy, PILE[1]); px(jx, jy + 1, PILE[0]);
      }
    }
    line(16, y0, 55, y0, PILE[4]);
    twinkle(t, 6, 22, 29, 2); twinkle(t, 20, 45, 44, 2); twinkle(t, 33, 55, 30, 2); twinkle(t, 42, 18, 47, 2);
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
return furn_carpet_green_16bit;
}
]);
