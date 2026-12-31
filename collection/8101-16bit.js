window.pixelBatch("8101-16bit",[
function(){
const bg_poppy_meadow_stone_wall_16bit = (() => {
  const N = 72, OX = 2, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  const SKY = ["#3f86d8", "#56a0e6", "#74baf0", "#9bd2f6", "#c6e8f8"];
  function inside(x, y) {
    if (x < 4 || x > 63 || y < 5 || y > 62) return false;
    const dx = Math.max(0, 7 - x, x - 60), dy = Math.max(0, 8 - y, y - 59);
    return dx * dx + dy * dy <= 10;
  }
  const clip = (fn) => (x, y) => inside(x, y) ? (typeof fn === "function" ? fn(x, y) : fn) : null;
  function cloud(cx, cy) {
    oval(cx, cy, 7, 2, clip("#fffefd"));
    oval(cx - 2, cy - 2, 4, 3, clip("#fffefd"));
    oval(cx + 3, cy - 1, 3, 2, clip("#fffefd"));
    rect(cx - 5, cy + 2, 11, 1, clip("#cfe2f6"));
  }
  function poppy(x, y, s, light) {
    const red = light ? "#ff6a3d" : "#e8262a", deep = light ? "#e8262a" : "#a9112a";
    if (s < 2) {
      rect(x, y, 2, 1, clip(red)); px(x, y + 1, clip(deep));
      return;
    }
    oval(x, y, s, s - 1, clip(red));
    rect(x - s + 1, y + s - 1, 2 * s - 1, 1, clip(deep));
    px(x - 1, y - s + 1, clip("#ffa06a"));
    px(x, y, clip(K));
    if (s > 2) { px(x + 1, y, clip(K)); px(x, y - 1, clip("#5a1730")); }
  }
  function art(t) {
    part(() => {
      scan(4, 5, 63, 62, clip(vgrad(5, 30, SKY)));
      const drift = Math.round(wave(t, 48) * 3);
      cloud(17 + drift, 14);
      cloud(47 - drift, 11);
      scan(4, 20, 63, 34, clip((x, y) => y > 27 + Math.sin(x * 0.11 + 0.6) * 3 ? (y > 29 + Math.sin(x * 0.11 + 0.6) * 3 ? "#4f9e4a" : "#86c65a") : null));
      scan(4, 29, 63, 50, clip((x, y) => {
        const edge = 31 + Math.sin(x * 0.09 + 3.4) * 2;
        if (y < edge) return null;
        const swell = Math.sin(x * 0.2 + y * 0.28 - t * Math.PI / 12);
        if (y < 37) return hash(x + Math.round(swell * 2), y) > 0.55 ? (swell > 0.3 ? "#ff6a3d" : "#d8262e") : "#5b9a42";
        return swell > 0.45 ? "#58a53f" : "#2f7a38";
      }));
      for (let row = 0; row < 4; row++) {
        const y = 36 + row * 4, step = 6 + row;
        for (let i = 0; i * step < 68; i++) {
          const bx = 5 + i * step + (row % 2) * 3 + Math.floor(hash(i, row) * 3);
          const s = Math.sin(bx * 0.2 + y * 0.28 - t * Math.PI / 12);
          const x = bx + Math.round(s * 2.2), by = y + Math.round(hash(row, i) * 2 - s);
          line(bx, y + 5, x, by, clip("#2a6a35"));
          poppy(x, by, row < 1 ? 1 : row < 3 ? 2 : 3, s > 0.45);
        }
      }
    });
    part(() => {
      scan(4, 49, 63, 62, clip("#4a3a48"));
      const stones = [[4, 49, 12, 6], [17, 50, 10, 5], [28, 49, 14, 6], [43, 50, 9, 5], [53, 49, 11, 6], [4, 56, 7, 7], [12, 56, 14, 7], [27, 56, 10, 7], [38, 56, 13, 7], [52, 56, 12, 7]];
      stones.forEach(([sx, sy, w, h], k) => {
        const base = k % 3 === 0 ? ["#7d6b70", "#a8968e", "#c9b9a6", "#e6d9c0"] : ["#6c6272", "#928995", "#b4abad", "#d8d0c8"];
        scan(sx, sy, sx + w - 1, sy + h - 1, clip((x, y) => {
          if ((x === sx || x === sx + w - 1) && (y === sy || y === sy + h - 1)) return null;
          if (y === sy) return base[3];
          if (y >= sy + h - 1 || x >= sx + w - 1) return base[0];
          return hash(x, y) > 0.86 ? base[1] : base[2];
        }));
      });
      for (const [x, y] of [[9, 50], [33, 49], [34, 50], [59, 50]]) { px(x, y, clip("#6fae4c")); px(x + 1, y, clip("#4f8e3c")); }
    }, "#33232f");
    for (const [bx, y, ph] of [[9, 45, 0], [57, 44, 2]]) {
      const x = bx + Math.round(wave(t, 24, ph) * 2);
      part(() => { line(bx, 55, x, y + 2, "#3c8a3c"); oval(x, y, 3, 2, "#ee2c2c"); px(x - 1, y - 2, "#ff9a62"); px(x, y, K); px(x + 1, y, K); rect(x - 2, y + 2, 5, 1, "#a9112a"); });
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
return bg_poppy_meadow_stone_wall_16bit;
},
function(){
const owl_facial_feathers_16bit = (() => {
  const N = 74, OX = 3, OY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  const CREAM = ["#8a5a3c", "#b88a60", "#dcb98c", "#f3dcb2", "#fff2d4"];
  const BROWN = ["#3a2029", "#5a3330", "#7d4c34", "#a56c40", "#c99356"];
  function art(t) {
    const puff = pulse(t, 6, 14, 22, 34) * 2.2;
    part(() => {
      scan(3, 3, 64, 64, (x, y) => {
        const lx = x < 34 ? x - 23 : x - 45, ly = y - 31;
        const a = Math.atan2(ly, lx), r = Math.hypot(lx, ly);
        const chin = Math.hypot((x - 34) / 1.15, y - 37);
        const tip = Math.abs(((a * 5.2) % 1 + 1) % 1 - 0.5) * 2;
        const rim = 17.5 + puff + tip * 1.6;
        const d = Math.min(r - rim, chin - (21.5 + puff + tip * 1.4));
        if (d > 0) return null;
        const light = -(x - 34) * 0.012 - (y - 34) * 0.02;
        if (d > -3.6) return pick(BROWN, 0.34 + light + (tip > 0.55 ? 0.28 : 0) - (d > -1.2 ? 0.2 : 0), x, y, 0);
        if (d > -5) return (x + y) % 3 ? "#3a2029" : "#f3dcb2";
        const ring = (r + tip * 1.8) % 4;
        const streak = hash(Math.floor(a * 11), Math.floor((r + tip * 1.8) / 4));
        let l = 0.72 + light;
        if (ring < 1.2) l -= 0.34;
        if (streak > 0.68) l -= 0.22;
        if (r < 11.5) l -= 0.2;
        return pick(CREAM, l, x, y, 0);
      });
    });
    part(() => {
      poly([[30, 10 - puff], [34, 14 - puff], [38, 10 - puff], [37, 24], [35, 34], [33, 34], [31, 24]], (x, y) => (y + Math.abs(x - 34)) % 4 < 2 ? "#7d4c34" : "#5a3330");
      line(31, 22, 20, 19, "#5a3330", 2); line(37, 22, 46, 19, "#5a3330", 2);
    }, null);
    const blink = t === 40 || t === 43 ? 1 : t === 41 || t === 42 ? 2 : 0;
    for (const cx of [23, 45]) {
      part(() => {
        oval(cx, 31, 8, 8, "#5a3330");
        oval(cx, 31, 7, 7, ball(cx, 31, 8, 8, ["#c96a12", "#ee9a14", "#ffc51f", "#ffe24a", "#fff38a"]));
        if (blink < 2) {
          const pr = puff > 1 ? 4 : 3;
          oval(cx, 31, pr, pr, K);
          rect(cx - 2, 28, 2, 2, W); px(cx + 2, 33, "#8a78a0");
        }
        if (blink) {
          const lid = blink === 1 ? 30 : 37;
          scan(cx - 8, 23, cx + 8, lid, (x, y) => Math.hypot(x - cx, y - 31) <= 7.4 ? (y === lid ? K : "#dcb98c") : null);
          if (blink === 2) line(cx - 5, 33, cx + 5, 33, "#7d4c34");
        }
      });
      part(() => path(bez([cx - 9, 25], [cx, 17], [cx + 9, 25]), "#fff2d4"), null);
    }
    part(() => {
      poly([[31, 36], [37, 36], [37, 41], [34, 47], [33, 45], [31, 41]], (x, y) => x < 34 ? (y < 40 ? "#f4e3a8" : "#d9b860") : "#a8823c");
      px(32, 38, W); px(32, 40, "#5a3330"); px(36, 40, "#5a3330");
    });
    if (puff > 0.8) {
      const k = Math.round(puff);
      part(() => {
        path([[7 - k + 2, 9], [6 - k + 2, 12], [7 - k + 2, 15]], "#8fd8f0");
        path([[60 + k - 2, 9], [61 + k - 2, 12], [60 + k - 2, 15]], "#8fd8f0");
      });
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
return owl_facial_feathers_16bit;
},
function(){
const swimming_lane_buoy_line_16bit = (() => {
  const N = 72, OX = 1, OY = -2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }

  const KINDS = [
    ["#8f1430", "#cc2030", "#ee3c34", "#ff7a5c", "#ffc0a0"],
    ["#8b93b4", "#b9c4dc", "#dfe8f4", "#f6faff", "#ffffff"],
    ["#17286e", "#1f45a8", "#2a68d6", "#4f98f0", "#a8d6ff"]
  ];
  function art(t) {
    part(() => {
      poly([[4, 40], [42, 14], [63, 27], [63, 36], [27, 62], [4, 49]], (x, y) => {
        const w = Math.sin(x * 0.55 + y * 0.9 - t * Math.PI / 6) + Math.sin(x * 0.23 - y * 0.41 + t * Math.PI / 12);
        return w > 1.25 ? "#b4ecff" : w > 0.55 ? "#55bfee" : w < -1.1 ? "#1d6cb4" : "#2f92d4";
      });
      line(5, 47, 27, 61, "#1a5590"); line(27, 61, 62, 36, "#1a5590");
    });
    part(() => line(6, 46, 63, 17, "#dfe8f4", 2), "#33406a");
    for (let i = 6; i >= 0; i--) {
      const x = 9 + i * 8, bob = Math.round(wave(t, 24, -i * 0.9));
      const y = 45 - i * 4.1 + bob, r = 8.4 - i * 0.55;
      const ramp = KINDS[i % 3];
      part(() => oval(x + 4, y + r - 1, r * 0.8, 1.6, "#1d6cb4"), null);
      part(() => {
        for (let k = 4; k >= 1; k--) oval(x + k, y - k * 0.5, r * 0.55, r, ramp[k > 2 ? 0 : 1]);
      });
      part(() => {
        oval(x, y, r * 0.55, r, ball(x, y, r * 0.55 + 1, r + 1, ramp.slice(1)));
        const spin = t * Math.PI / 24 + i * 0.5;
        for (let k = 0; k < 6; k++) {
          const a = spin + k * Math.PI / 3;
          line(x, y, x + Math.cos(a) * (r * 0.55 - 0.6), y + Math.sin(a) * (r - 1), ramp[0]);
        }
        oval(x, y, 1, 2, ramp[3]); px(x, y - 1, W);
      });
      part(() => {
        const f = ((t + i * 5) % 16);
        rect(x - 4, y + r - 1, 8, 1, "#e8fbff");
        if (f < 5) { px(x - 4 - f * 0.4, y + r - 2 - f, W); px(x + 2 + f * 0.6, y + r - 1 - f * 0.8, "#c8f2ff"); }
      }, null);
    }
    const g = (t % 24);
    if (g < 9) star(14 + Math.floor(t / 24) * 34, 55 - Math.floor(t / 24) * 36, [1, 2, 3, 4, 4, 3, 2, 1, 1][g], "#c8f2ff", "#1f45a8");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return swimming_lane_buoy_line_16bit;
},
function(){
const moroccan_babouche_slippers_16bit = (() => {
  const N = 74, OX = 4, OY = 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }

  const YEL = ["#9a4a08", "#d07a0a", "#f2a60f", "#ffc928", "#ffe46a", "#fff6b8"];
  function slipper(ox, oy, lift, t, shine) {
    const P = (list) => list.map(([x, y]) => [x + ox, y + oy - Math.round(lift * Math.max(0, 1 - Math.max(0, x) / 24))]);
    const sole = [[-4, -1], [5, 2], [16, 0], [31, 0], [42, 3], [47, 8], [46, 13], [40, 17], [29, 19], [17, 17], [8, 12], [2, 6]];
    part(() => {
      poly(P(sole.map(([x, y]) => [x, y + 4])), "#7a3f22");
      poly(P(sole.map(([x, y]) => [x, y + 3])), "#b06a30");
    });
    part(() => {
      poly(P(sole), ball(ox + 24, oy + 6, 32, 16, ["#b56508", "#e08c0c", "#f7b21a", "#ffcf38"]));
      poly(P([[23, 3], [32, 2], [41, 5], [44, 9], [43, 12], [38, 14], [29, 16], [25, 13]]), ball(ox + 34, oy + 9, 14, 9, ["#8a3c20", "#b45c28", "#d98538", "#f0a850"]));
      path(P([[37, 4], [35, 9], [37, 15]]), "#8a3c20");
      path(P([[38, 4], [36, 9], [38, 14]]), "#ffc928");
      for (const q of P([[40, 7], [41, 9], [40, 11]])) px(q[0], q[1], "#ffe46a");
    });
    const vamp = P([[-4, -1], [5, 0], [13, -4], [21, -6], [27, -3], [25, 3], [24, 9], [28, 18], [17, 17], [8, 12], [2, 6]]);
    part(() => {
      poly(vamp, ball(ox + 16, oy + 1, 20, 17, YEL));
      path(P([[27, -3], [25, 3], [24, 9], [28, 18]]), "#fff0a0");
      path(P([[25, -3], [23, 3], [22, 9], [26, 17]]), "#8a4a10");
      path(P([[-2, 0], [4, 5], [11, 7], [18, 7]]), "#b06008");
      path(P([[-3, -2], [5, -1], [13, -5]]), "#fff6b8");
    });
    part(() => {
      const c = P([[15, 4]])[0], cx = Math.round(c[0]), cy = Math.round(c[1]);
      const g = (x, y) => (x + y - t * 2 - shine + 960) % 48 < 6 ? W : "#c9820a";
      for (const [dx, dy] of [[0, -5], [-1, -4], [1, -4], [-2, -3], [2, -3], [0, -3], [-4, -1], [4, -1], [-5, 0], [5, 0], [-4, 1], [4, 1], [-2, 3], [2, 3], [-1, 4], [1, 4], [0, 5], [0, 3], [-2, 0], [2, 0], [-8, 1], [8, 0], [-9, 1], [9, 0]]) px(cx + dx, cy + dy, g);
      rect(cx - 1, cy - 1, 3, 3, g); px(cx, cy, "#d83a5a");
      for (let k = 0; k < 6; k++) { const q = P([[22 - k * 0.2 + (k > 3 ? k - 3 : 0), -2 + k * 3.4]])[0]; px(q[0], q[1], g); }
    }, null);
  }
  function art(t) {
    const a = pulse(t, 4, 9, 13, 20) * 3, b = pulse(t, 24, 29, 33, 40) * 3;
    slipper(16, 11, a, t, 0);
    slipper(5, 35, b, t, 18);
    const s = [1, 2, 3, 4, 3, 2, 1];
    if (t >= 10 && t < 17) star(30, 13, s[t - 10], "#ffe46a");
    if (t >= 32 && t < 39) star(19, 38, s[t - 32], "#ffe46a");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moroccan_babouche_slippers_16bit;
},
function(){
const ethiopian_jebena_coffee_16bit = (() => {
  const N = 72, OX = 1, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const CLAY = ["#0e0a12", "#1d1620", "#2f2634", "#4a3d52", "#74657e", "#b3a6bd"];
  function art(t) {
    part(() => {
      oval(46, 55, 15, 6, ball(46, 53, 18, 9, ["#8a5220", "#b9782c", "#dda646", "#f4cc6c"]));
      oval(46, 54, 8, 2.6, "#5a3018");
      for (let k = 0; k < 14; k++) {
        const a = k * Math.PI / 7;
        line(46 + Math.cos(a) * 9, 55 + Math.sin(a) * 3.5, 46 + Math.cos(a + 0.25) * 14, 55 + Math.sin(a + 0.25) * 5.5, k % 2 ? "#c2302c" : "#2f7a48");
      }
    });
    const oy = Math.round(wave(t, 48));
    part(() => path(bez([42, 9 + oy], [62, -1 + oy], [57, 21 + oy]), "#2f2634", 4));
    part(() => {
      poly([[41, 13 + oy], [47, 21 + oy], [24, 36 + oy], [20, 30 + oy]], (x, y) => {
        const d = (x - 41) * 0.55 + (y - 13 - oy) * 0.83;
        return d < 1.6 ? CLAY[4] : d < 3.6 ? CLAY[3] : d < 6 ? CLAY[2] : CLAY[1];
      });
    });
    part(() => {
      oval(50, 23 + oy, 12, 12, ball(50, 23 + oy, 13, 13, CLAY));
    });
    part(() => {
      path(bez([43, 17 + oy], [40, 25 + oy], [46, 32 + oy]), "#74657e");
      path(bez([37, 17 + oy], [39, 23 + oy], [43, 25 + oy]), "#c2302c", 2);
      path(bez([34, 19 + oy], [36, 25 + oy], [40, 27 + oy]), "#ffc928");
      rect(46, 15 + oy, 4, 2, "#e6dcf0"); px(45, 17 + oy, "#e6dcf0"); px(45, 18 + oy, "#b3a6bd");
      path(bez([56, 29 + oy], [53, 33 + oy], [48, 34 + oy]), "#74657e");
      line(24, 30 + oy, 40, 19 + oy, "#74657e");
    }, null);
    part(() => {
      line(18, 29 + oy, 24, 38 + oy, "#4a3d52", 4);
      line(18, 29 + oy, 20, 32 + oy, "#b3a6bd");
    });
    part(() => oval(20, 60, 14, 3, ball(20, 58, 18, 6, ["#8b93b4", "#c4cde2", "#eef2fb", "#ffffff"])));
    part(() => {
      poly([[11, 46], [29, 46], [27, 55], [24, 59], [16, 59], [13, 55]], tube(11, 29, ["#8b93b4", "#b9c4dc", "#e4ebf8", "#ffffff"]));
      oval(20, 46, 9, 3, "#eef2fb");
    });
    part(() => {
      oval(20, 46, 7, 1.8, "#4a2010");
      rect(16, 46, 8, 1, "#7a3818");
      const r = t % 8;
      rect(20 - 1 - r * 0.6, 46 + (r > 4 ? 1 : 0), 2, 1, "#d8964c");
      rect(20 + r * 0.6, 46, 2, 1, "#d8964c");
      scan(12, 51, 28, 53, (x, y) => y === 52 ? ((x + 1) % 4 < 2 ? "#c2302c" : "#e8a82c") : (x % 2 ? "#2a58a8" : null));
    }, null);
    part(() => {
      for (let y = 32 + oy; y <= 46; y++) {
        const x = 20 - Math.round(Math.max(0, 36 - y - oy) * 0.3);
        const f = (y - t * 2 + 480) % 8;
        px(x, y, f < 3 ? "#c8783a" : "#6a2c12");
        px(x + 1, y, f < 2 ? "#8a4420" : "#4a1c0c");
      }
    });
    part(() => {
      for (let s = 0; s < 2; s++) {
        for (let k = 0; k < 16; k++) {
          if ((k - Math.floor(t / 2) + s * 6 + 48) % 12 >= 8) continue;
          const x = (s ? 27 : 10) + Math.sin(k * 0.55 - t * Math.PI / 12 + s * 2) * 2;
          const y = 41 - k * (s ? 0.5 : 1.3);
          px(x, y, "#f4f6ff"); if (k < 10) px(x + 1, y, "#cfd4ee");
        }
      }
    }, "#968db3");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ethiopian_jebena_coffee_16bit;
},
function(){
const tin_clown_unicycle_wire_16bit = (() => {
  const N = 76, OX = 3, OY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }

  function art(t) {
    const ph = t * Math.PI / 24;
    const dx = Math.round(Math.sin(ph) * 7);
    const tilt = Math.round(Math.sin(ph * 2) * 4);
    const cx = 34 + dx;
    part(() => {
      for (const x of [4, 61]) { rect(x, 56, 3, 8, tube(x, x + 2, ["#7a3f22", "#b06a30", "#e09a4c"])); rect(x, 55, 3, 1, "#ffd36a"); }
    });
    part(() => {
      for (let x = 7; x <= 60; x++) {
        const sag = Math.max(0, 2 - Math.abs(x - cx) * 0.2);
        px(x, 59 + Math.round(sag), W);
      }
    }, "#6d6890");
    const spin = dx / 8;
    part(() => {
      scan(cx - 10, 41, cx + 10, 60, (x, y) => {
        const r = Math.hypot(x - cx, y - 50);
        if (r > 9.3) return null;
        if (r > 7) return r > 8.3 ? "#3d3550" : "#6d6890";
        return r > 6 ? (x + y < cx + 48 ? "#eef2fb" : "#a9b0cc") : null;
      });
      for (let k = 0; k < 4; k++) {
        const a = spin + k * Math.PI / 4;
        line(cx - Math.cos(a) * 6, 50 - Math.sin(a) * 6, cx + Math.cos(a) * 6, 50 + Math.sin(a) * 6, "#c4cde2");
      }
    });
    part(() => {
      line(cx - 1, 50, cx - 1, 38, "#c4cde2", 2);
      rect(cx - 5, 36, 10, 3, "#8a3a5a"); rect(cx - 4, 36, 7, 1, "#c4607a");
    });
    oval(cx, 50, 2, 2, "#ffd23f"); px(cx - 1, 49, W);
    for (const side of [-1, 1]) {
      const a = spin + (side > 0 ? 0 : Math.PI);
      const fx = cx + Math.cos(a) * 4, fy = 50 + Math.sin(a) * 4;
      const pant = side < 0 ? "#d8262e" : "#ffc51f";
      part(() => {
        line(cx + side * 3 - 1, 37, cx + side * 8 - 1, 42 + Math.sin(a), pant, 3);
        line(cx + side * 8 - 1, 42 + Math.sin(a), fx - 1, fy - 2, pant, 3);
      });
      part(() => { rect(fx - 3, fy - 2, 6, 3, "#5a2a1c"); rect(fx - 2, fy - 2, 3, 1, "#a05a38"); });
    }
    part(() => {
      poly([[cx - 6, 25], [cx + 6, 25], [cx + 5, 37], [cx - 5, 37]], (x, y) => x < cx ? (x < cx - 3 ? "#ff6a4a" : "#d8262e") : (x > cx + 3 ? "#d8920c" : "#ffc51f"));
      for (let y = 28; y <= 34; y += 3) { px(cx, y, "#ffc51f"); px(cx - 1, y, "#fff6b8"); }
      px(cx - 3, 30, "#ffe46a"); px(cx + 3, 33, "#d8262e");
    });
    part(() => {
      for (let i = -5; i <= 5; i++) rect(cx + i, 24 + (i & 1), 1, 2, i & 1 ? "#cfe8ff" : "#ffffff");
    });
    const lean = Math.round(tilt * 0.25);
    part(() => {
      oval(cx + lean - 7, 18, 3, 3, "#e8561f"); oval(cx + lean + 7, 18, 3, 3, "#e8561f");
      oval(cx + lean, 18, 6, 6, ball(cx + lean, 18, 7, 7, ["#d8a890", "#f4d2bc", "#fff0e2", "#ffffff"]));
    });
    part(() => {
      const x = cx + lean;
      rect(x - 3, 16, 2, 2, K); rect(x + 2, 16, 2, 2, K); px(x - 3, 16, "#6a78c0");
      oval(x, 19, 1, 1, "#e8262a"); px(x - 1, 18, "#ffa0a0");
      path([[x - 3, 21], [x - 1, 22], [x + 1, 22], [x + 3, 21]], "#c2182c");
      rect(x - 5, 19, 2, 1, "#ff9aa8"); rect(x + 4, 19, 2, 1, "#ff9aa8");
    }, null);
    part(() => {
      const x = cx + lean;
      poly([[x - 5, 13], [x + 5, 13], [x + lean + 1, 5], [x + lean - 1, 5]], (px0, y) => y >= 11 ? "#d8262e" : px0 < x ? "#ffe46a" : "#e8a60c");
      oval(x + lean, 5, 1.6, 1.6, "#ff5a4a");
    });
    const ly = 32 + tilt, ry = 32 - tilt;
    part(() => line(cx - 23, ly, cx + 23, ry, "#d99a4a", 2));
    for (const [ex, ey] of [[cx - 23, ly], [cx + 23, ry]]) part(() => { oval(ex, ey, 2.4, 2.4, ball(ex, ey, 3, 3, ["#a9112a", "#e8262a", "#ff8a6a"])); });
    for (const side of [-1, 1]) {
      const hx = cx + side * 11, hy = 32 - Math.round(side * tilt * 11 / 23);
      part(() => line(cx + side * 5, 27, hx, hy, side < 0 ? "#d8262e" : "#ffc51f", 3));
      part(() => oval(hx, hy + 1, 1.6, 1.6, "#ffffff"));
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
return tin_clown_unicycle_wire_16bit;
},
function(){
const stained_lighthouse_panel_16bit = (() => {
  const N = 72, OX = 1, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }

  const GLASS = [
    ["#2c3f8c", "#3f5cb4", "#6a8ce0"],
    ["#3a4a9c", "#5470c4", "#86a6ee"],
    ["#d89010", "#f8bc20", "#ffe878"],
    ["#c86a10", "#ee961c", "#ffc850"],
    ["#8f1430", "#cf2a34", "#ff6e58"],
    ["#aeb8d4", "#dfe8f6", "#ffffff"],
    ["#e8a00c", "#ffd634", "#fff9b0"],
    ["#0e4a7a", "#1670a8", "#3ca4d4"],
    ["#0c6a6a", "#149a8c", "#50d0b8"],
    ["#4a3448", "#6e5262", "#9a7c84"]
  ];
  function region(x, y, t) {
    const lx = x - 34, ly = y - 22;
    if (y >= 16 && y < 20 && Math.abs(lx) <= (y - 15) * 1.6) return [4, 40];
    if (y >= 20 && y < 27 && Math.abs(lx) <= 4) return [6, 41 + (lx > 0 ? 1 : 0)];
    if (y >= 27 && y < 29 && Math.abs(lx) <= 7) return [9, 43];
    const half = 4 + (y - 29) * 0.14;
    if (y >= 29 && y < 50 && Math.abs(lx) <= half) {
      const band = Math.floor((y - 29) / 5.3);
      return [band % 2 ? 5 : 4, 44 + band];
    }
    const rock = 48 + Math.abs(lx) * 0.45;
    if (y >= rock && y < 56 && Math.abs(lx) <= 13) return [9, lx < -2 ? 50 : lx < 6 ? 51 : 52];
    const s1 = 47 + Math.sin(x * 0.28) * 2.2, s2 = 54 + Math.sin(x * 0.3 + 2.4) * 2.4;
    if (y >= s1) {
      if (y >= s2) return [y >= s2 + 3 ? 7 : 8, (y >= s2 + 3 ? 60 : 62) + Math.floor((x + 3) / 15)];
      return [7, 66 + Math.floor((x - 5) / 13)];
    }
    const a = Math.atan2(ly, Math.abs(lx));
    const r = Math.hypot(lx, ly);
    const side = lx < 0 ? 0 : 8;
    if (a > -0.34 && a < 0.2) return [r > 15 ? 3 : 2, 10 + side + (r > 15 ? 1 : 0)];
    if (a <= -0.34) return [a < -0.95 ? 1 : 0, (a < -0.95 ? 20 : 22) + side + (r > 17 ? 1 : 0)];
    return [a > 0.75 ? 0 : 1, (a > 0.75 ? 30 : 32) + side];
  }
  function within(x, y) {
    if (y > 61 || x < 13 || x > 55) return false;
    return y >= 31 || Math.hypot(x - 34, y - 31) <= 21.4;
  }
  function art(t) {
    part(() => {
      for (let k = 0; k < 4; k++) {
        const y = 3 + k * 2;
        rect(33, y, 3, 2, k % 2 ? "#8b93b4" : null);
        px(33, y, "#c4cde2"); px(35, y, "#8b93b4"); px(33, y + 1, "#8b93b4"); px(35, y + 1, "#6d6890");
      }
    });
    const flash = pulse(t, 6, 12, 20, 30);
    const sweep = t * 3 - 30;
    part(() => {
      scan(11, 8, 57, 63, (x, y) => {
        const inner = within(x, y);
        if (!inner) {
          const near = within(x - 2, y) || within(x + 2, y) || within(x, y - 2) || within(x, y + 2) || within(x - 1, y - 1) || within(x + 1, y - 1) || within(x - 1, y + 1) || within(x + 1, y + 1);
          if (!near) return null;
          return within(x + 1, y + 1) || within(x + 2, y) ? "#8a849c" : "#4c455e";
        }
        const [g, id] = region(x, y, t);
        const right = region(x + 1, y, t)[1], down = region(x, y + 1, t)[1];
        if (right !== id || down !== id) return "#2e2638";
        const ramp = GLASS[g];
        let lv = 1;
        if (region(x - 1, y - 1, t)[1] !== id) lv = 2;
        else if (region(x + 2, y + 2, t)[1] !== id) lv = 0;
        if (hash(x >> 1, y >> 1) > 0.88) lv = Math.max(0, lv - 1);
        const d = x + y - 20 - sweep;
        if (d >= 0 && d < 4) lv = Math.min(2, lv + 1);
        if (flash > 0.5 && (g === 2 || g === 3 || g === 6)) lv = Math.min(2, lv + 1);
        if (d >= 1 && d < 3 && lv === 2 && (g === 6 || g === 2)) return "#ffffff";
        return ramp[lv];
      });
    });
    part(() => {
      oval(34, 9, 3, 2, "#8a849c");
      px(34, 9, "#2e2638"); px(32, 8, "#dfe8f6");
      rect(33, 12, 3, 4, "#4c455e"); px(34, 12, "#c4cde2");
    });
    if (flash > 0) {
      const r = Math.round(flash * 4);
      star(34, 23, r, "#fff9b0", null);
    }
    const g = (t + 20) % 48;
    if (g < 7) star(49, 19, [1, 2, 3, 3, 2, 1, 1][g], "#ffe878");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_lighthouse_panel_16bit;
},
function(){
const raw_dioptase_emerald_ore_16bit = (() => {
  const N = 68, OX = -1, OY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }

  const GEM = ["#04343a", "#07575a", "#0b8070", "#14ac88", "#3ad8a8", "#9af8d8"];
  function crystal(cx, cy, w, h, lean, lit) {
    const h2 = Math.round(w * 1.05);
    const top = [cx + lean, cy - h], tl = [cx - w + lean * 0.6, cy - h + h2], tr = [cx + w + lean * 0.6, cy - h + h2];
    const mid = [cx + lean * 0.5, cy - h + h2 * 2], bl = [cx - w, cy], br = [cx + w, cy];
    const up = (c) => GEM[Math.min(5, c + lit)];
    part(() => {
      poly([tl, mid, [cx, cy + 2], bl], (x, y) => up((x + y) % 9 === 0 ? 4 : y > cy - 3 ? 2 : 3));
      poly([mid, tr, br, [cx, cy + 2]], (x, y) => up(y > cy - 4 ? 0 : 1));
      poly([top, tr, mid, tl], (x, y) => up(x < mid[0] && y < mid[1] - h2 ? 4 : 3));
      line(tl[0], tl[1], mid[0], mid[1], up(5));
      line(mid[0], mid[1], tr[0], tr[1], up(2));
      line(mid[0], mid[1], cx, cy + 1, up(4));
      line(top[0], top[1], tl[0], tl[1], up(5));
      px(top[0], top[1] + 2, W);
    }, "#032026");
  }
  function art(t) {
    const ROCK = ["#6d6280", "#a69cb0", "#cfc6d2", "#ece6e8", "#fffaf2"];
    part(() => {
      poly([[5, 49], [12, 39], [24, 36], [38, 40], [51, 37], [61, 45], [63, 54], [54, 62], [37, 60], [22, 63], [9, 59]], (x, y) => {
        const cell = hash(Math.floor((x + y * 0.6) / 7), Math.floor((y - x * 0.35) / 6));
        let l = 0.95 - (y - 38) / 30 - (x - 30) / 110 + (cell - 0.5) * 0.45;
        if ((x + Math.floor(y * 0.6)) % 7 === 0 && cell > 0.4) l += 0.18;
        return pick(ROCK, l, x, y, 0.5);
      });
      path([[12, 40], [22, 47], [20, 56]], "#8a7e98"); path([[46, 47], [53, 51], [52, 60]], "#8a7e98");
      path([[13, 40], [23, 47]], "#fffaf2"); path([[47, 47], [54, 51]], "#fffaf2");
    });
    const spots = [[31, 9], [17, 26], [47, 20], [56, 37], [11, 38], [38, 33]];
    const phase = Math.floor(t / 8), f = t % 8;
    const lit = (i) => phase === i && f > 0 && f < 7 ? 1 : 0;
    crystal(19, 43, 6, 18, -3, lit(1));
    crystal(46, 41, 7, 22, 3, lit(2));
    crystal(31, 45, 9, 37, 0, lit(0));
    crystal(54, 49, 5, 13, 3, lit(3));
    crystal(12, 50, 4, 12, -2, lit(4));
    crystal(39, 50, 6, 17, 1, lit(5));
    crystal(24, 52, 5, 11, -1, 0);
    crystal(48, 55, 3, 7, 1, 0);
    part(() => {
      for (const [x, y] of [[17, 55], [31, 56], [32, 55], [57, 52]]) { rect(x, y, 2, 2, "#14ac88"); px(x, y, "#9af8d8"); }
    }, "#07575a");
    const s = [0, 1, 3, 4, 4, 3, 2, 0][f];
    const [sx, sy] = spots[phase];
    star(sx, sy, s, "#9af8d8", "#07575a");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_dioptase_emerald_ore_16bit;
},
function(){
const swiss_schwyzerorgeli_16bit = (() => {
  const N = 72, OX = 2, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const WOOD = ["#4a1f14", "#76341a", "#a85424", "#cf7a32", "#eea34c"];
  function note(x, y, c) {
    part(() => {
      oval(x, y, 2, 1.5, c);
      rect(x + 2, y - 7, 1, 8, c);
      rect(x + 3, y - 7, 2, 1, c); px(x + 4, y - 6, c); px(x + 4, y - 5, c);
    });
  }
  function art(t) {
    const open = Math.round((1 - Math.cos(t * Math.PI / 12)) * 2.6);
    const lx = 9 - open, rx = 45 + open, y0 = 22;
    part(() => path(bez([lx + 3, y0 + 2], [lx - 4, y0 - 9], [lx + 10, y0 - 3]), "#76341a", 3));
    part(() => {
      const x0 = lx + 13, x1 = rx, w = x1 - x0;
      for (let x = x0; x < x1; x++) {
        const s = (x - x0) / w * 5, k = Math.floor(s), f = s - k;
        const zig = Math.round(Math.abs(f - 0.5) * 4);
        for (let y = y0 + 3 + zig; y <= y0 + 37 - zig; y++) {
          const red = k % 2 === 0;
          const shade = f < 0.34 ? 2 : f < 0.7 ? 1 : 0;
          const c = red ? ["#8f1430", "#cf2a34", "#f45a48"][shade] : ["#b9b4cc", "#ece8f4", "#ffffff"][shade];
          px(x, y, y === y0 + 3 + zig || y === y0 + 37 - zig ? "#3a2233" : f > 0.88 ? "#5a1c34" : c);
        }
      }
    });
    for (const x of [lx, rx]) {
      part(() => {
        scan(x, y0, x + 13, y0 + 40, (i, j) => {
          if ((i === x || i === x + 13) && (j === y0 || j === y0 + 40)) return null;
          if (i === x + 1 || j === y0 + 1) return WOOD[4];
          if (i >= x + 12 || j >= y0 + 39) return WOOD[0];
          if (i === x + 3 || i === x + 10 || j === y0 + 3 || j === y0 + 37) return WOOD[1];
          return (j + Math.round(Math.sin(i * 0.9 + j * 0.15) * 2)) % 5 === 0 ? WOOD[2] : WOOD[3];
        });
        for (const j of [y0, y0 + 39]) for (const i of [x, x + 11]) { rect(i, j, 3, 2, "#d8dcea"); px(i, j, W); }
      });
    }
    const fx = lx + 6, fy = y0 + 15;
    part(() => {
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + 0.2;
        line(fx, fy, fx + Math.cos(a) * 4.6, fy + Math.sin(a) * 4.6, k % 2 ? "#ffffff" : "#e8ecd8", 2);
      }
      oval(fx + 0.5, fy + 0.5, 1.5, 1.5, "#ffd23f"); px(fx, fy, "#fff6b8"); px(fx + 1, fy + 1, "#c9820a");
    }, "#4a1f14");
    part(() => {
      path(bez([fx, fy + 6], [fx - 2, fy + 12], [fx, fy + 18]), "#4a1f14");
      for (const [dx, dy] of [[-3, 10], [-2, 11], [2, 12], [3, 11], [-2, 15], [1, 16], [2, 15]]) px(fx + dx, fy + dy, "#4a1f14");
    }, null);
    part(() => {
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 2; c++) {
          const bx = rx + 4 + c * 5 - (r % 2), by = y0 + 7 + r * 5;
          const down = (Math.floor(t / 4) * 5 + 3) % 12 === r * 2 + c;
          rect(bx, by + (down ? 1 : 0), 2, 2, down ? "#ffd23f" : "#f4f6ff");
          px(bx, by + (down ? 1 : 0), W);
        }
      }
    }, "#3a2233");
    for (let k = 0; k < 3; k++) {
      const a = (t + k * 16) % 48;
      if (a < 22) note([22, 34, 45][k] + Math.round(Math.sin(a * 0.35 + k) * 2), 19 - Math.floor(a * 0.45), ["#ffd23f", "#4fc3f7", "#ff7a9a"][k]);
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
return swiss_schwyzerorgeli_16bit;
},
function(){
const web_color_pipette_pick_16bit = (() => {
  const N = 74, OX = 4, OY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function col(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + OX, sy = y + OY;
    if (sx < 1 || sy < 1 || sx > N - 2 || sy > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[sy * N + sx] = col(v);
    if (sx < bx0) bx0 = sx;
    if (sx > bx1) bx1 = sx;
    if (sy < by0) by0 = sy;
    if (sy > by1) by1 = sy;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const line = edge ? col(edge) : 0;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = line;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }

  const DOTS = [["#4a1f8a", "#8a4ae0", "#c49cff"], ["#14468a", "#22a0e0", "#8ae4ff"], ["#106a40", "#2cc060", "#9cf49a"], ["#b07808", "#ffd022", "#fff29a"], ["#a84410", "#ff8a24", "#ffc880"], ["#8f1430", "#ee3448", "#ff9a98"]];
  function art(t) {
    const step = Math.floor(t / 16), f = t % 16;
    const order = [1, 2, 3];
    const pos = (s) => 10 + order[(s + 3) % 3] * 10;
    const move = Math.min(1, f / 5);
    const ease = move * move * (3 - 2 * move);
    const tx = Math.round(pos(step - 1) + (pos(step) - pos(step - 1)) * ease);
    const lift = f < 5 ? 5 : f < 7 ? 2 : f < 12 ? 0 : Math.min(5, (f - 11) * 2);
    const picked = f >= 8 ? order[step] : order[(step + 2) % 3];
    const ramp = DOTS[picked];
    const flash = f >= 8 && f < 11;
    part(() => oval(18, 19, 14, 14, ball(18, 19, 15, 15, ["#a9b0cc", "#d4dcf0", "#f4f7ff", "#ffffff"])));
    part(() => {
      oval(18, 19, 9, 9, ball(18, 19, 11, 11, [ramp[0], ramp[1], ramp[1], ramp[2]]));
      rect(13, 14, 3, 2, W); px(13, 16, W);
      if (flash) { path([[22, 24], [25, 21]], ramp[2]); }
    });
    if (flash) part(() => {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        line(18 + Math.cos(a) * 15.6, 19 + Math.sin(a) * 15.6, 18 + Math.cos(a) * 16, 19 + Math.sin(a) * 16, ramp[2]);
      }
    });
    DOTS.forEach((d, i) => {
      const x = 9 + i * 10, on = x - 9 === order[step] * 10 && f >= 7 && f < 12;
      part(() => {
        oval(x, 57, on ? 4.6 : 4, on ? 3.6 : 4, ball(x, 57, 5, 5, [d[0], d[1], d[1], d[2]]));
        px(x - 2, 55, W); px(x - 1, 55, W);
      });
    });
    const tipX = tx - 1, tipY = 52 - lift;
    const ux = 0.55, uy = -0.835;
    const at = (s, w) => [tipX + ux * s - uy * w, tipY + uy * s + ux * w];
    const quad = (a, b, wa, wb) => [at(a, -wa), at(b, -wb), at(b, wb), at(a, wa)];
    const shade = (pal) => (x, y) => {
      const w = (x - tipX) * -uy + (y - tipY) * ux;
      return w < -1.6 ? pal[2] : w < 1 ? pal[1] : pal[0];
    };
    part(() => {
      poly(quad(0, 8, 0.6, 2), shade(["#8b93b4", "#dfe8f6", "#ffffff"]));
      poly(quad(8, 24, 3, 3), shade(["#a9b0cc", "#eef2fb", "#ffffff"]));
      poly(quad(2, 17, 0.8, 1.4), shade([ramp[0], ramp[1], ramp[2]]));
    });
    part(() => poly(quad(23, 27, 6, 6), shade(["#2c3152", "#4c5480", "#8a94c4"])));
    part(() => {
      const c = at(33, 0);
      poly(quad(27, 32, 3, 3), shade(["#a9b0cc", "#eef2fb", "#ffffff"]));
      oval(c[0], c[1], 5, 5, ball(c[0], c[1], 6, 6, ["#8b93b4", "#c4cde2", "#eef2fb", "#ffffff"]));
    });
    if (f >= 7 && f < 11) part(() => {
      px(tx - 7, 51, ramp[2]); px(tx - 6, 50, ramp[2]); px(tx + 5, 51, ramp[2]); px(tx + 4, 50, ramp[2]);
    });
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_color_pipette_pick_16bit;
}
]);
