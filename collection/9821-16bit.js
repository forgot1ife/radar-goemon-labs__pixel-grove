window.pixelBatch("9821-16bit",[
function(){
const fx_coin_shower_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rot(p, cx, cy, a, sx = 1, sy = 1) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * sx * c - q[1] * sy * s, cy + q[0] * sx * s + q[1] * sy * c]);
  }
  function spark(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  const OUTER = K;
  const EMBLEM = [[0, -4.6], [1.3, -1.5], [4.4, -1.4], [2, 0.8], [2.8, 4], [0, 2.2], [-2.8, 4], [-2, 0.8], [-4.4, -1.4], [-1.3, -1.5]];
  function coin(cx, cy, r, ang) {
    cx = Math.round(cx); cy = Math.round(cy);
    const c = Math.cos(ang), s = Math.sin(ang);
    const w = Math.max(1, Math.round(r * Math.abs(c)));
    const depth = Math.round(Math.abs(s) * 2), dir = s * c >= 0 ? 1 : -1;
    part(() => {
      for (let k = depth; k >= 1; k--) ell(cx + k * dir, cy, w, r, k % 2 ? "#b96a0e" : "#93500a");
      ell(cx, cy, w, r, ball(cx, cy, w + 1, r + 1, ["#d9820f", "#f6a416", "#ffc424", "#ffdc48", "#fff39c"]));
      if (w >= 4) {
        ell(cx, cy, w - 2, r - 2, "#c26c0a");
        ell(cx + 0.4, cy + 0.4, w - 2.8, r - 2.8, ball(cx, cy, w, r, ["#e28a0e", "#f8ac18", "#ffca2c", "#ffe258"]));
        const k = (r - 3) / 4.6, sq = w / r;
        poly(rot(EMBLEM, cx + 1, cy + 1, 0, sq * k, k), "#b7640a");
        poly(rot(EMBLEM, cx, cy, 0, sq * k, k), "#fff2a6");
        px(cx - w + 2, cy - 2, "#ffffff"); px(cx - w + 2, cy - 1, "#ffffff"); px(cx - w + 3, cy - 3, "#ffffff");
      } else if (w >= 2) {
        rect(cx - 1, cy - r + 2, 1, r * 2 - 3, "#fff2a6");
      }
    }, "#5c2a08");
  }
  const COINS = [[15, 0, 8, 1], [29, 7, 6, 3], [41, 15, 8, 5], [53, 18, 7, 0], [17, 12, 6, 4], [40, 3, 5, 2], [52, 9, 6, 1]];
  function art(t) {
    COINS.forEach((k, i) => {
      const [x, ph, r, turn] = k;
      const u = ((t + ph) % 24) / 24;
      const y = 12 + u * 42;
      if (u > 0.9) {
        spark(x, y - 1, 4 - (u - 0.9) * 30, "#ffe45c", "#8a4a08");
        return;
      }
      const rr = u < 0.1 ? r * (0.55 + u * 4.5) : r;
      coin(x, y, Math.round(rr), ((t % 12) / 12 + turn / 6) * TAU);
    });
    const tw = [[9, 30, 0], [58, 12, 8], [33, 47, 16], [9, 52, 5], [59, 40, 19]];
    for (const [x, y, ph] of tw) {
      const v = (t + ph) % 24;
      if (v < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][v], "#fff3a0", "#9a5a0c");
    }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return fx_coin_shower_16bit;
},
function(){
const fx_star_burst_yellow_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
  function spark(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  // 面ごとに明暗を分けた立体的な五芒星
  function star5(cx, cy, R, a, edge = "#7a3a08", ramp = ["#e8850a", "#ffb414", "#ffd528", "#ffee62", "#fffbc4"]) {
    if (R < 1) return;
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.5 : R;
      p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
    }
    part(() => {
      for (let i = 0; i < 10; i++) {
        const u = p[i], v = p[(i + 1) % 10];
        const m = a - Math.PI / 2 + (i + 0.5) * Math.PI / 5;
        const lit = -0.6 * Math.cos(m) - 0.8 * Math.sin(m);
        const tone = Math.max(0, Math.min(3, Math.round((lit + 1) * 1.1) + (i % 2 ? 1 : 0)));
        poly([[cx, cy], u, v], ramp[tone]);
      }
      if (R >= 5) {
        ell(cx - R * 0.16, cy - R * 0.2, R * 0.16, R * 0.12, ramp[4]);
        px(cx - R * 0.16, cy - R * 0.2, "#ffffff");
      }
    }, edge);
  }
  const OUTER = K;
  function art(t) {
    const u0 = (t + 9) % 24, cx = 34, cy = 34;
    if (u0 < 6) {
      const r0 = 8 + u0 * 3.4;
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8 + TAU / 16;
        const at = (d, o) => [cx + Math.cos(q + o) * d, cy + Math.sin(q + o) * d];
        part(() => poly([at(r0, -0.13), at(r0 + 9 - u0, 0), at(r0, 0.13)], "#fff6b0"), "#c47a0a");
      }
    }
    function ring(off, n, base, reach, R) {
      const u = ((u0 + off) % 24) / 24;
      const ease = 1 - (1 - u) * (1 - u);
      const grow = u < 0.25 ? 0.5 + u * 2 : 1 - Math.max(0, u - 0.62) * 2.1;
      const d = 9 + ease * reach;
      for (let k = 0; k < n; k++) {
        const q = base + k * TAU / n + u * 0.25;
        const x = cx + Math.cos(q) * d, y = cy + Math.sin(q) * d;
        star5(x, y, R * grow, u * TAU * 0.4 + k);
      }
    }
    ring(12, 6, -TAU / 12, 15, 4.4);
    ring(0, 5, -TAU / 4 + TAU / 10, 15, 7);
    const pop = u0 < 5 ? 6 + u0 * 1.6 : u0 < 8 ? 13 - (u0 - 4) * 0.8 : 10 + Math.sin((u0 - 8) / 16 * TAU);
    star5(cx, cy + 1, pop, Math.sin(t / 24 * TAU) * 0.18);
    for (const [x, y, ph] of [[10, 11, 2], [57, 16, 10], [13, 55, 16], [55, 54, 22]]) {
      const v = (t + ph) % 24;
      if (v < 7) spark(x, y, [1, 2, 3, 4, 3, 2, 1][v], "#fff3a0", "#a8640a");
    }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return fx_star_burst_yellow_16bit;
},
function(){
const fx_sleep_bubble_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const OUTER = K;
  function zed(x, y, s) {
    part(() => {
      rect(x, y, s + 1, 2, "#ffffff");
      for (let i = 0; i < s; i++) rect(x + s - 1 - i, y + 1 + i, 2, 1, "#e4e8ff");
      rect(x, y + s + 1, s + 1, 2, "#cfd6ff");
    }, "#3d4690");
  }
  function art(t) {
    const b = (1 - Math.cos(t / 48 * TAU)) / 2;
    const r = Math.round((16.5 + 6 * b) * 2) / 2, wob = wave(t, 16);
    const rx = r + wob * 0.5, ry = r - wob * 0.5;
    const cx = 12 + 0.76 * (r + 3.5), cy = 57 - 0.65 * (r + 3.5);
    part(() => {
      poly([[10, 59], [12, 55], [cx - rx * 0.86, cy + ry * 0.35], [cx - rx * 0.3, cy + ry * 0.9]], "#9edcf8");
      ell(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = Math.sqrt(u * u + v * v);
        const bay = ((x + y) & 1) ? 0.03 : -0.03;
        if (d + bay > 0.9) return u + v > 0.5 ? "#4f9fe0" : "#6fc0f2";
        if (d > 0.72 && d < 0.84 && u + v > 0.35 && u - v < 0.8 && u - v > -0.8) return "#f2fcff";
        if (d + bay > 0.74 - (u + v) * 0.08) return "#99dbfa";
        if (d + bay > 0.46) return u + v > 0.2 ? "#b4e7fd" : "#c8effe";
        return u + v > 0.25 ? "#d6f4ff" : "#e6f9ff";
      });
      ell(cx - rx * 0.42, cy - ry * 0.46, rx * 0.22, ry * 0.15, "#ffffff");
      ell(cx - rx * 0.6, cy - ry * 0.16, 1.2, 2, "#ffffff");
      ell(cx - rx * 0.12, cy - ry * 0.62, 1, 1, "#ffffff");
      px(11, 57, "#ffffff"); px(12, 57, "#ffffff");
    }, "#27548f");
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16 + 6) % 48) / 48;
      const s = 3 + Math.floor(u * 3);
      zed(Math.round(44 + u * 12), Math.round(34 - u * 28), s);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return fx_sleep_bubble_16bit;
},
function(){
const fx_dizzy_stars_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
  function spark(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  // 面ごとに明暗を分けた立体的な五芒星
  function star5(cx, cy, R, a, edge = "#7a3a08", ramp = ["#e8850a", "#ffb414", "#ffd528", "#ffee62", "#fffbc4"]) {
    if (R < 1) return;
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.5 : R;
      p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
    }
    part(() => {
      for (let i = 0; i < 10; i++) {
        const u = p[i], v = p[(i + 1) % 10];
        const m = a - Math.PI / 2 + (i + 0.5) * Math.PI / 5;
        const lit = -0.6 * Math.cos(m) - 0.8 * Math.sin(m);
        const tone = Math.max(0, Math.min(3, Math.round((lit + 1) * 1.1) + (i % 2 ? 1 : 0)));
        poly([[cx, cy], u, v], ramp[tone]);
      }
      if (R >= 5) {
        ell(cx - R * 0.16, cy - R * 0.2, R * 0.16, R * 0.12, ramp[4]);
        px(cx - R * 0.16, cy - R * 0.2, "#ffffff");
      }
    }, edge);
  }
  const OUTER = K;
  function art(t) {
    const cx = 34, cy = 29, RX = 21, RY = 9;
    const stars = [0, 1, 2].map(k => t / 48 * TAU * 2 + k * TAU / 3 + 0.55);
    function one(a) {
      const s = Math.sin(a), R = 7.4 + s * 1.6;
      const x = cx + Math.cos(a) * RX, y = cy + s * RY;
      const ramp = s < 0 ? ["#c97808", "#e89a0c", "#f7b818", "#ffd23a", "#ffe98c"] : undefined;
      for (let j = 1; j <= 3; j++) {
        const q = a - 0.28 - j * 0.16;
        px(cx + Math.cos(q) * RX, cy + Math.sin(q) * RY - (j % 2) * 2, j < 3 ? "#fff3a0" : "#ffd23a");
      }
      star5(x, y, R, t / 24 * TAU * (2 / 5) + a * 0.2, "#6e3606", ramp);
    }
    function orbit(from, to, c, c2) {
      part(() => {
        for (let a = from; a <= to; a += 0.025) {
          const x = cx + Math.cos(a) * RX, y = cy + Math.sin(a) * RY;
          px(x, y, c); px(x, y + 1, c2);
        }
      }, "#5b5f99");
    }
    orbit(Math.PI, TAU, "#f2f4ff", "#c3c8ee");
    stars.filter(a => Math.sin(a) < 0).forEach(one);
    part(() => {
      const spin = -t / 24 * TAU;
      for (let i = 0; i <= 90; i++) {
        const u = i / 90, a = u * TAU * 2.1 + spin;
        const x = cx + Math.cos(a) * u * 10, y = 49 + Math.sin(a) * u * 7.5;
        rect(Math.round(x), Math.round(y), 2, 2, u < 0.35 ? "#ffffff" : u < 0.7 ? "#d9ccff" : "#a995f0");
      }
    }, "#3f2f75");
    orbit(0, Math.PI, "#ffffff", "#d5d9f7");
    stars.filter(a => Math.sin(a) >= 0).sort((a, b) => Math.sin(a) - Math.sin(b)).forEach(one);
    for (const [x, y, ph] of [[13, 13, 0], [35, 9, 8], [56, 15, 16], [13, 49, 12], [56, 50, 4]]) {
      const v = (t + ph) % 24;
      if (v < 7) spark(x, y, [1, 2, 3, 3, 2, 2, 1][v], "#fff3a0", "#5b4a9a");
    }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return fx_dizzy_stars_16bit;
},
function(){
const fx_water_rings_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  const OUTER = null;
  function art(t) {
    const cx = 34, cy = 43, tt = (t + 5) % 48;
    const rings = [0, 1].map(k => ((tt + k * 24) % 48) / 48).sort((a, b) => b - a);
    function ring(u, rx, cut) {
      const ry = rx * 0.52, th = u < 0.45 ? 5 : Math.max(2, 5 - (u - 0.45) * 6.5);
      if (rx < 3) return;
      part(() => {
        for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
          for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
            const dx = x - cx, dy = y - cy;
            const o = Math.hypot(dx / (rx + 0.35), dy / (ry + 0.35));
            const i = Math.hypot(dx / Math.max(0.5, rx - th), dy / Math.max(0.5, ry - th * 0.68));
            if (o > 1 || i < 1) continue;
            const a = (Math.atan2(dy / ry, dx / rx) / TAU + 1.03) % 1;
            if (cut > 0 && (a * 10) % 1 < cut) continue;
            const mid = (i - 1) / Math.max(0.001, i - o);
            const lit = dy < 0;
            px(x, y, mid > 0.66 ? (lit ? "#ffffff" : "#e6f8ff") : mid > 0.3 ? (lit ? "#a8e6ff" : "#7fd0fb") : (lit ? "#5cbcf2" : "#2f8fd8"));
          }
        }
      }, "#1c4c86");
    }
    for (const u of rings) {
      const cut = u > 0.72 ? (u - 0.72) * 2.6 : 0;
      ring(u, 5 + u * 23.5, cut);
    }
    const d = tt % 24;
    if (d >= 13) {
      const v = (d - 13) / 10, y = 11 + v * v * 27;
      part(() => {
        const shade = ball(cx, y, 4.5, 5, ["#2f86d4", "#4fb0ee", "#86d6ff", "#c9f0ff"]);
        poly([[cx, y - 9], [cx + 3.6, y - 1.5], [cx - 3.6, y - 1.5]], shade);
        ell(cx, y, 3.8, 3.8, shade);
        px(cx - 2, y - 1, "#ffffff"); px(cx - 2, y, "#ffffff"); px(cx - 1, y - 3, "#ffffff");
      }, "#1c4c86");
    } else {
      const v = d / 13, h = Math.sin(Math.min(1, v * 1.6) * Math.PI);
      if (h > 0.08) {
        part(() => {
          poly([[cx - 4, cy + 1], [cx - 1.5, cy - 11 * h], [cx + 1.5, cy - 11 * h], [cx + 4, cy + 1]], vg(cy - 12, cy + 1, ["#f2fcff", "#a8e6ff", "#5cbcf2"]));
          ell(cx, cy - 11 * h - 2, 2.4 * (1 - v) + 0.6, 2.4 * (1 - v) + 0.6, "#c9f0ff");
        }, "#1c4c86");
      }
      for (const [sx, up] of [[-16, 15], [-8, 21], [9, 19], [17, 13]]) {
        const x = cx + sx * (0.2 + v * 0.85), y = cy - 2 - Math.sin(v * Math.PI * 0.92) * up;
        part(() => { ell(x, y, 1.7 - v * 0.5, 1.7 - v * 0.5, "#a8e6ff"); px(x - 1, y - 1, "#ffffff"); }, "#1c4c86");
      }
    }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return fx_water_rings_16bit;
},
function(){
const fx_cherry_petals_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  function rot(p, cx, cy, a, sx = 1, sy = 1) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * sx * c - q[1] * sy * s, cy + q[0] * sx * s + q[1] * sy * c]);
  }
  const OUTER = K;
  const PETAL = [[0, 8], [-3.6, 5], [-6, 0], [-5.8, -4.5], [-3, -7.6], [0, -4.4], [3, -7.6], [5.8, -4.5], [6, 0], [3.6, 5]];
  function petal(x, y, k, a, flip) {
    const front = Math.cos(flip) >= 0;
    const sx = Math.max(0.28, Math.abs(Math.cos(flip))) * k;
    const p = rot(PETAL, x, y, a, sx, k);
    const map = (u, v) => rot([[u, v]], x, y, a, sx, k)[0];
    part(() => {
      poly(p, front ? "#ffc4da" : "#ff99bc");
      poly(rot(PETAL, ...map(-1, -0.6), a, sx * 0.72, k * 0.72), front ? "#ffdcea" : "#ffaecb");
      poly([map(0, 7), map(-2.6, 3.4), map(0, 1), map(2.6, 3.4)], front ? "#ff8fb6" : "#ee6f9c");
      const v0 = map(0, 5), v1 = map(0, -1.5);
      line(v0[0], v0[1], v1[0], v1[1], front ? "#ff86ae" : "#e0618f");
      if (k > 0.6) {
        const h0 = map(-3.4, -3.6), h1 = map(-3.8, -0.6);
        line(h0[0], h0[1], h1[0], h1[1], front ? "#ffffff" : "#ffd3e3");
      }
    }, "#8e2a55");
  }
  // 全花びらが同じ風で流れるので、格子状に置けば重ならない
  const SPAN = 46;
  function drift(k, ox, oy, t) {
    const x = 11 + (ox + t / 48 * SPAN) % SPAN, y = 11 + (oy + t / 48 * SPAN) % SPAN;
    return [x, y, Math.min(x - 11, 57 - x, y - 11, 57 - y)];
  }
  function art(t) {
    for (const [ox, oy] of [[4, 33], [32, 42], [41, 12]]) {
      const [x, y, e] = drift(0, ox, oy, t);
      if (e < 1) continue;
      part(() => { rect(Math.round(x), Math.round(y), 2, 2, "#ffc4da"); px(x + (Math.sin((t + ox) / 12 * TAU) > 0 ? 2 : -1), y + 1, "#ff99bc"); }, "#8e2a55");
    }
    for (let i = 0; i < 5; i++) {
      const [x, y, e] = drift(i, 2 + i * SPAN / 5, 5 + (i * 2 % 5) * SPAN / 5, t);
      const q = t / 48 * TAU;
      const k = Math.min(1, 0.3 + e / 8) * (i % 2 ? 0.92 : 1.04);
      petal(x + Math.sin(q * 2 + i * 1.9) * 1.5, y + Math.cos(q * 2 + i) * 1.2, k,
        -0.7 + Math.sin(q * 2 + i * 1.7) * 0.9 + i * 0.5, q * 2 + i * 1.3);
    }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return fx_cherry_petals_16bit;
},
function(){
const bld_red_roof_house_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const OUTER = K;
  const LEAF = ["#1f5a34", "#2f8440", "#52ac48", "#8cd45a"];
  function bush(x, y, r) {
    part(() => {
      ell(x - r * 0.6, y + 1, r * 0.75, r * 0.65, ball(x - r * 0.6, y + 1, r * 0.75, r * 0.65, LEAF, 0.5));
      ell(x + r * 0.6, y + 1, r * 0.75, r * 0.65, ball(x + r * 0.6, y + 1, r * 0.75, r * 0.65, LEAF, 0.5));
      ell(x, y - r * 0.25, r * 0.85, r * 0.8, ball(x, y - r * 0.25, r * 0.85, r * 0.8, LEAF, 0.5));
    });
  }
  function art(t) {
    for (let k = 2; k >= 0; k--) {
      const u = ((t + k * 16) % 48) / 48;
      const x = 47 + u * 9 + Math.sin(u * TAU) * 1.5, y = 13 - u * 5, r = 1.4 + Math.sin(u * Math.PI * 0.85) * 2.2;
      part(() => ell(x, y, r, r * 0.85, ball(x, y, r + 0.5, r + 0.5, ["#b9bdd6", "#dfe2f0", "#ffffff"])), "#5a5478");
    }
    // 側面の壁と屋根
    part(() => {
      poly([[34, 39], [57, 39], [57, 58], [34, 60]], vg(39, 59, ["#b4b0ce", "#d2cfe6", "#e4e2f2", "#dcd9ec"]));
      rect(55, 40, 2, 18, "#8e5a3c");
    });
    part(() => {
      const x = 43;
      poly([[x, 16], [x + 7, 16], [x + 7, 31], [x, 31]], (i, j) => (j % 4 === 0 || (i + (Math.floor(j / 4) % 2) * 3) % 5 === 0) ? "#7c3826" : i < x + 3 ? "#e08a58" : "#b85c3a");
    });
    part(() => {
      rect(42, 14, 9, 3, "#c9c3d6");
      rect(42, 14, 9, 1, "#f2eef8");
    });
    part(() => {
      poly([[23, 22], [49, 22], [61, 40], [36, 40]], (x, y) => {
        const r = (y - 22) % 5, row = Math.floor((y - 22) / 5);
        if (r === 4) return "#8e1526";
        if ((x - y + row * 3 + 60) % 6 === 0) return "#a81c2e";
        return r === 0 ? "#f86450" : x < 40 ? "#e83c3e" : "#d22a38";
      });
      line(23, 22, 48, 22, "#ff9a78", 2);
    });
    // 正面の切妻
    part(() => {
      poly([[10, 38], [23, 24], [36, 38], [36, 60], [10, 60]], (x, y) => y < 38 - (13 - Math.abs(x - 23)) * 0.55 + 2 ? "#d5d1e8" : x < 14 ? "#ffffff" : x > 32 ? "#ece9f7" : "#fdfbf4");
      rect(10, 55, 27, 1, "#cfc8de");
    });
    part(() => {
      poly([[7, 40], [23, 21], [39, 40], [35, 42], [23, 28], [11, 42]], "#d8303a");
      line(8, 39, 23, 22, "#ff7a5c", 2);
      line(24, 24, 37, 40, "#9a1a2c", 2);
    });
    // 丸窓
    part(() => ell(23, 37, 5, 5, ball(23, 37, 6, 6, ["#7a3e22", "#a85c30", "#d08448"])));
    part(() => {
      ell(23, 37, 3.2, 3.2, vg(34, 40, ["#c8f0ff", "#7cc8f4", "#4a98d8"]));
      rect(23, 33, 1, 9, "#fff4e0"); rect(19, 37, 9, 1, "#fff4e0");
      px(21, 35, "#ffffff");
    }, "#5a2a18");
    // 青いドア
    part(() => {
      ell(23, 50, 5.4, 4.6, "#3a7ee0");
      rect(18, 50, 11, 10, "#3a7ee0");
      rect(18, 50, 2, 10, "#6fb4fa");
      rect(23, 47, 1, 13, "#2458aa");
      rect(27, 49, 2, 11, "#2a64c0");
      px(21, 47, "#a8d8ff"); px(20, 48, "#a8d8ff");
      rect(25, 53, 2, 2, "#ffe04a"); px(25, 53, "#fff8c0");
    }, "#1a2a5c");
    part(() => { rect(15, 60, 17, 2, "#b8b2c8"); rect(15, 60, 17, 1, "#e4e0ee"); });
    // 側面の窓
    const shine = (t % 24) - 4;
    part(() => {
      rect(40, 44, 13, 11, "#b06c38");
      rect(40, 44, 13, 1, "#dc9a5c");
    });
    part(() => {
      rect(42, 46, 9, 7, vg(46, 53, ["#b8ecff", "#74c2f2", "#4a90d4"]));
      for (let j = 0; j < 7; j++) px(42 + shine - j * 0.6, 46 + j, shine - j * 0.6 >= 0 && shine - j * 0.6 < 9 ? "#ffffff" : null);
      rect(46, 46, 1, 7, "#fff4e0"); rect(42, 49, 9, 1, "#fff4e0");
    }, "#5a2a18");
    part(() => { rect(39, 55, 15, 3, "#9a5a30"); rect(39, 55, 15, 1, "#c88048"); });
    const sw = Math.round(wave(t, 24));
    for (const [x, c] of [[42, "#ff5a78"], [46, "#ffe04a"], [50, "#ff8ac0"]]) {
      part(() => { px(x + sw - 1, 54, c); px(x + sw + 1, 54, c); px(x + sw, 53, c); px(x + sw, 55, c); px(x + sw, 54, "#fff8d0"); }, "#2f6a34");
    }
    bush(11, 57, 4);
    bush(55, 57, 4.5);
    for (const [x, y] of [[9, 56], [13, 58], [56, 55]]) { px(x, y, "#ffd0e0"); px(x + 1, y, "#ff8ab0"); }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_red_roof_house_16bit;
},
function(){
const bld_blue_roof_house_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const OUTER = K;
  const BLOOM = ["#ff5a78", "#ffd23a", "#ff9ac8", "#ff7a3a", "#f2f4ff"];
  function pane(x, glow) {
    for (const sx of [x - 4, x + 10]) {
      part(() => {
        rect(sx, 40, 3, 11, "#3f86d0");
        rect(sx, 40, 1, 11, "#6fb4f0");
        for (let y = 42; y < 50; y += 2) rect(sx, y, 3, 1, "#2a62a8");
      });
    }
    part(() => rect(x, 40, 9, 11, "#fffaf0"));
    part(() => {
      const ramp = glow > 0.5 ? ["#fff8d0", "#ffea90", "#ffce50"] : glow > -0.4 ? ["#ffefac", "#ffd868", "#f8b83c"] : ["#ffe290", "#fcc650", "#e89c2c"];
      rect(x + 2, 42, 5, 7, vg(42, 49, ramp));
      rect(x + 4, 42, 1, 7, "#b0703a"); rect(x + 2, 45, 5, 1, "#b0703a");
      px(x + 2, 42, "#ffffff");
    }, "#8a5a3a");
  }
  function flowerBox(x, t) {
    part(() => {
      rect(x - 2, 52, 13, 4, "#a8622e");
      rect(x - 2, 52, 13, 1, "#d8924c");
      rect(x, 54, 1, 2, "#7a421c"); rect(x + 4, 54, 1, 2, "#7a421c"); rect(x + 8, 54, 1, 2, "#7a421c");
    });
    part(() => { for (let i = -1; i < 11; i++) { px(x + i, 51, "#3f9a44"); if (i % 2) px(x + i, 50, "#6cc458"); } }, "#1f4a2c");
    for (let i = 0; i < 4; i++) {
      const sw = Math.round(wave(t, 24, i * 1.3) * 1.2);
      const bx = x + i * 3 + sw, by = 49 - (i % 2);
      part(() => {
        rect(bx - 1, by, 3, 1, BLOOM[(i + x) % 5]);
        rect(bx, by - 1, 1, 3, BLOOM[(i + x) % 5]);
        px(bx, by, (i + x) % 5 === 1 ? "#a8521c" : "#fff4a8");
      }, "#4a2a4a");
    }
  }
  function art(t) {
    part(() => {
      rect(9, 35, 51, 23, (x, y) => y < 38 ? "#e8c480" : x > 55 ? "#f2d593" : x < 12 ? "#fffbe4" : (x * 7 + y * 13) % 41 === 0 ? "#f6dfa4" : "#ffedbc");
    });
    part(() => {
      rect(8, 57, 53, 5, "#a8a2bc");
      for (let x = 8; x < 61; x += 1) {
        px(x, 57, "#d8d4e6");
        if ((x % 8) === 3) rect(x, 58, 1, 2, "#6c6688");
        if ((x % 8) === 7) rect(x, 60, 1, 2, "#6c6688");
      }
      rect(8, 59, 53, 1, "#8a84a4");
    });
    // 青い屋根
    part(() => {
      poly([[17, 18], [52, 18], [62, 36], [7, 36]], (x, y) => {
        const r = (y - 18) % 5, row = Math.floor((y - 18) / 5);
        if (r === 4) return "#1c3f86";
        if ((x + row * 3) % 6 === 0) return "#2450a0";
        if (r === 0) return x < 30 ? "#8cc8ff" : "#64a8f0";
        return x < 24 ? "#4e94ea" : x > 50 ? "#2a62bc" : "#3a7cd8";
      });
      rect(17, 17, 36, 2, "#a8d8ff");
    });
    part(() => { rect(7, 36, 56, 2, "#fff4d8"); rect(7, 37, 56, 1, "#c89c60"); });
    // 屋根窓
    part(() => poly([[27, 27], [34, 20], [42, 27], [42, 34], [27, 34]], (x) => x > 39 ? "#f0d290" : "#ffefc0"));
    part(() => {
      poly([[23, 29], [34, 17], [46, 29], [43, 31], [34, 22], [26, 31]], "#3a7cd8");
      line(24, 28, 34, 18, "#9cd0ff", 1);
      line(35, 19, 44, 28, "#2450a0", 2);
    });
    part(() => {
      const g = wave(t, 24, 2);
      ell(34, 28, 3, 3, g > 0 ? "#ffe680" : "#ffcc50");
      rect(34, 25, 1, 7, "#b0703a"); rect(31, 28, 7, 1, "#b0703a");
      px(32, 26, "#fffbe0");
    }, "#6a3a24");
    // ドア
    part(() => { ell(34.5, 45, 6, 5, "#fffaf0"); rect(28, 45, 14, 13, "#fffaf0"); });
    part(() => {
      ell(34.5, 46, 4, 4, "#c47a3c");
      rect(30, 46, 10, 12, "#c47a3c");
      rect(30, 45, 2, 13, "#e8a45c");
      rect(34, 43, 1, 15, "#8a4e24"); rect(37, 45, 1, 13, "#9c5a2a");
      ell(34.5, 46, 1.6, 1.6, "#a8e0ff");
      rect(38, 51, 2, 2, "#ffe04a");
    }, "#4a2414");
    part(() => { rect(27, 58, 16, 2, "#d8d4e6"); rect(26, 60, 18, 2, "#bcb6d0"); });
    const g = wave(t, 24);
    pane(16, g); pane(45, wave(t, 24, Math.PI));
    flowerBox(16, t); flowerBox(45, t);
    // 屋根のカモメ
    const bob = (t % 24) < 12 ? 0 : 1, peck = t >= 30 && t < 38 ? 2 : 0;
    part(() => { rect(46, 16, 1, 2, "#ff9c2a"); rect(49, 16, 1, 2, "#ff9c2a"); }, "#7a3a10");
    part(() => {
      ell(47, 13 + bob, 4.4, 3, ball(47, 13, 5, 4, ["#b8bcd8", "#e4e8f6", "#ffffff", "#ffffff"]));
      poly([[40, 11 + bob], [45, 12 + bob], [44, 15 + bob]], "#8088a8");
      ell(50, 10 + bob + peck, 2.6, 2.6, "#ffffff");
      line(44, 13 + bob, 49, 14 + bob, "#a8aecc");
    });
    part(() => { rect(53, 10 + bob + peck, 3, 1, "#ffb02a"); px(53, 11 + bob + peck, "#e8801c"); }, "#7a3a10");
    px(51, 9 + bob + peck, K);
    part(() => {
      ell(10, 60, 3, 2, ball(10, 60, 4, 3, ["#2f8440", "#52ac48", "#8cd45a"]));
      ell(58, 60, 3, 2, ball(58, 60, 4, 3, ["#2f8440", "#52ac48", "#8cd45a"]));
    });
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_blue_roof_house_16bit;
},
function(){
const bld_wooden_windmill_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上光源の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / (rx || 1), v = (y - cy) / (ry || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 上から下へ ramp の順に変化
  function vg(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rot(p, cx, cy, a, sx = 1, sy = 1) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + q[0] * sx * c - q[1] * sy * s, cy + q[0] * sx * s + q[1] * sy * c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  const OUTER = K;
  const WOOD = ["#4e2a18", "#74401f", "#9c5a2a", "#c47c3a", "#e4a456"];
  function wheelBig(cx, cy, a) {
    for (let k = 0; k < 8; k++) {
      const q = a + k * TAU / 8;
      const p = rot([[11, -2.6], [17, -2.6], [17, 2.6], [11, 2.6]], cx, cy, q);
      part(() => {
        poly(p, Math.sin(q) > 0.45 ? "#8a5a34" : Math.sin(q) < -0.45 ? "#d89448" : "#b47234");
        const e = rot([[12, -1.8], [16, -1.8]], cx, cy, q);
        line(e[0][0], e[0][1], e[1][0], e[1][1], Math.sin(q) > 0.45 ? "#5c9ad0" : "#f0b868");
      }, "#33180c");
    }
    part(() => {
      for (let y = cy - 14; y <= cy + 14; y++) {
        for (let x = cx - 14; x <= cx + 14; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d > 13.6 || d < 9.8) continue;
          const lit = -(x - cx) * 0.6 - (y - cy) * 0.8;
          px(x, y, d > 12.6 ? (lit > 4 ? "#e4a456" : "#74401f") : d < 10.8 ? "#74401f" : lit > 5 ? "#c47c3a" : "#9c5a2a");
        }
      }
    }, "#33180c");
    part(() => ell(cx, cy, 9.6, 9.6, ball(cx + 3, cy + 4, 14, 14, ["#2c160c", "#3c2012", "#55301a"])), null);
    for (let k = 0; k < 8; k++) {
      const q = a + k * TAU / 8 + TAU / 16;
      part(() => line(cx - 1, cy - 1, cx - 1 + Math.cos(q) * 10.5, cy - 1 + Math.sin(q) * 10.5, Math.sin(q) < 0 ? "#dc9c50" : "#a86430", 2), "#33180c");
    }
    part(() => ell(cx, cy, 3.8, 3.8, ball(cx, cy, 5, 5, ["#3c3a52", "#6a6884", "#a4a6c0", "#e4e6f4"])), "#1c1420");
    px(cx - 1, cy - 1, "#ffffff"); px(cx + 1, cy + 1, "#2a2438");
  }
  function art(t) {
    const cx = 45, cy = 42;
    part(() => {
      rect(11, 35, 27, 22, (x, y) => {
        const p = (x - 11) % 5;
        if (p === 0) return "#5c3018";
        if (p === 1) return "#d08c44";
        return (x * 5 + y * 3) % 23 === 0 ? "#8a4c22" : x > 32 ? "#93542a" : "#b06c32";
      });
      rect(11, 49, 27, 2, "#74401f");
      poly([[11, 36], [23, 22], [37, 36]], (x, y) => y % 4 === 0 ? "#74401f" : "#a8662e");
    });
    part(() => { rect(9, 54, 31, 4, "#9a95ac"); for (let x = 9; x < 40; x++) { px(x, 54, "#cbc7da"); if (x % 7 === 2) rect(x, 55, 1, 3, "#5e5878"); } });
    part(() => {
      poly([[7, 36], [23, 17], [40, 36], [37, 39], [23, 23], [10, 39]], (x, y) => y % 4 === 3 ? "#2c4a2c" : x < 23 ? ((x + y) % 5 === 0 ? "#5a8a40" : "#7cae4c") : ((x - y + 60) % 5 === 0 ? "#3a6434" : "#54823c"));
      line(8, 35, 23, 18, "#b4dc6c", 2);
    });
    part(() => ell(23, 29, 2.8, 2.8, "#3a2038"), "#d89448");
    part(() => { ell(18, 46, 4.6, 3.6, "#5c3018"); rect(14, 46, 10, 11, "#5c3018"); }, "#2a1208");
    part(() => {
      rect(15, 46, 8, 11, "#8a4e24"); rect(16, 44, 6, 2, "#8a4e24");
      rect(18, 44, 1, 13, "#5c3018"); rect(15, 49, 8, 1, "#c0bcd0"); rect(15, 54, 8, 1, "#c0bcd0");
      px(21, 51, "#ffe04a"); px(21, 52, "#d89820");
    }, null);
    part(() => rect(27, 39, 9, 10, "#c47c3a"));
    part(() => {
      const g = wave(t, 24);
      rect(29, 41, 5, 6, vg(41, 47, g > 0 ? ["#fff8c8", "#ffe070", "#ffb838"] : ["#ffec9c", "#ffc850", "#f09828"]));
      rect(31, 41, 1, 6, "#74401f"); rect(29, 43, 5, 1, "#74401f");
    }, "#4e2a18");
    part(() => { rect(33, 40, 13, 4, "#9c5a2a"); rect(33, 40, 13, 1, "#e4a456"); }, "#33180c");
    wheelBig(cx, cy, t / 48 * TAU / 2);
    // 水流
    part(() => {
      for (let x = 7; x <= 61; x++) {
        const top = 56 + Math.round(wave(x * 2 + t * 2, 24) * 0.8) + (x < 10 || x > 58 ? 1 : 0);
        for (let y = top; y <= 62; y++) {
          const flow = (x + t / 2 + (y % 3) * 4) % 12;
          px(x, y, y === top ? "#dff8ff" : flow < 3 && y % 2 ? "#a8e4ff" : y > 60 ? "#2468b8" : y > 58 ? "#348cd8" : "#54b4f0");
        }
      }
    }, "#16396c");
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 2) % 12) / 12, dir = i % 2 ? 1 : -1;
      const x = cx + dir * (3 + u * (6 + i)), y = 56 - Math.sin(u * Math.PI) * (6 + (i % 3) * 2);
      part(() => { rect(Math.round(x), Math.round(y), u < 0.6 ? 2 : 1, u < 0.6 ? 2 : 1, "#e8fbff"); }, "#2468b8");
    }
    part(() => {
      ell(10, 58, 4.5, 3.5, ball(10, 58, 5, 4, ["#55506c", "#7e7896", "#aaa6be", "#d4d1e2"]));
      ell(16, 60, 3, 2.4, ball(16, 60, 4, 3, ["#55506c", "#7e7896", "#aaa6be", "#d4d1e2"]));
    });
    const sw = Math.round(wave(t, 24));
    part(() => { line(8, 55, 7 + sw, 49, "#6cc458"); line(10, 55, 11 + sw, 50, "#3f9a44"); line(12, 56, 14 + sw, 52, "#8cd45a"); }, "#1f4a2c");
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_wooden_windmill_16bit;
},
function(){
const bld_stone_castle_mini_16bit = (() => {
  const N = 68, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main;
  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
  }
  function finish(edge, late, t) {
    screen.set(main);
    if (edge) {
      const e = rgb(edge);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = e;
        }
      }
    }
    if (late) {
      cur = screen;
      late(t);
      cur = main;
    }
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 縦置き円柱の陰影（ramp は暗い順）
  function cyl(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.12)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  const OUTER = K;
  const STONE = ["#8d93b6", "#b4bad4", "#dadeee", "#f6f8ff", "#ffffff"];
  const BLUE = ["#1e3a82", "#2c59b0", "#447fd8", "#74acf4", "#b8dcff"];
  function bricks(x, y, w, h, shade) {
    part(() => rect(x, y, w, h, (i, j) => {
      const row = Math.floor((j - y) / 4);
      if ((j - y) % 4 === 3) return "#c2c7de";
      if ((i + row * 3) % 7 === 0) return "#c2c7de";
      return shade ? shade(i, j) : i < x + 3 ? "#ffffff" : i > x + w - 4 ? "#d3d7ea" : "#eef0fa";
    }));
  }
  function tower(x, y, w, h) {
    const sh = cyl(x, x + w - 1, STONE);
    part(() => rect(x, y, w, h, (i, j) => ((j - y) % 5 === 4 && (i + j) % 3) || ((i - x + Math.floor((j - y) / 5) * 3) % 6 === 0 && (j - y) % 5 > 1) ? "#b4bad4" : sh(i, j)));
    part(() => rect(x - 1, y, w + 2, 3, cyl(x - 1, x + w, STONE)));
  }
  function cone(cx, top, base, half) {
    const sh = cyl(cx - half, cx + half, BLUE);
    part(() => {
      poly([[cx, top], [cx + half, base], [cx - half, base]], (i, j) => (j - top) % 4 === 3 ? "#26489a" : sh(i, j));
      rect(cx - half, base, half * 2 + 1, 2, sh);
    });
  }
  function flag(x, y, t, ph) {
    part(() => rect(x, y, 1, 10, "#e8b83c"), "#5a3a12");
    part(() => {
      for (let i = 0; i < 9; i++) {
        const dy = Math.round(wave(t * 2 - i * 3, 24, ph) * Math.min(1.4, i * 0.3));
        const h = 6 - Math.floor(i / 2);
        for (let j = 0; j < h; j++) px(x + 1 + i, y + 1 + Math.floor((6 - h) / 2) + j + dy, j === 0 ? "#ff8a78" : dy > 0 ? "#b81c30" : "#ee3440");
      }
    }, "#5a0c1c");
    px(x, y - 1, "#fff6a8");
  }
  function slit(x, y, t, ph) {
    part(() => {
      rect(x, y + 1, 3, 5, wave(t, 24, ph) > 0.4 ? "#ffe27a" : "#5c86c8");
      px(x + 1, y, "#5c86c8"); px(x, y + 1, "#a8d4ff");
    }, "#4a4e74");
  }
  function art(t) {
    flag(34, 4, t, 0);
    tower(27, 24, 15, 22);
    cone(34, 11, 23, 10);
    slit(33, 28, t, 1);
    flag(13, 10, t, 2); flag(53, 10, t, 4);
    tower(8, 31, 12, 28); tower(49, 31, 12, 28);
    cone(13, 17, 29, 7); cone(54, 17, 29, 7);
    slit(12, 37, t, 3); slit(54, 37, t, 5); slit(12, 47, t, 0); slit(54, 47, t, 2);
    part(() => { for (let i = 0; i < 5; i++) rect(20 + i * 6, 35, 4, 5, i < 1 ? "#ffffff" : "#e8ebf8"); });
    bricks(19, 40, 31, 19);
    part(() => { ell(34, 50, 7, 6, "#a8adc8"); rect(27, 50, 15, 9, "#a8adc8"); rect(27, 50, 2, 9, "#d6daec"); });
    part(() => {
      ell(34, 51, 5, 4, "#8a4e26"); rect(29, 51, 11, 8, "#8a4e26");
      for (let x = 31; x < 40; x += 3) rect(x, 48, 1, 11, "#5c3018");
      rect(29, 52, 11, 1, "#4a4a66"); rect(29, 57, 11, 1, "#4a4a66");
      px(32, 55, "#ffd84a"); px(36, 55, "#ffd84a");
    }, "#2a1420");
    part(() => { ell(34, 43, 2.6, 2.6, "#ffcc3a"); ell(34, 43, 1, 1, "#e83440"); px(33, 42, "#fff6b0"); }, "#7a4a10");
    part(() => {
      rect(6, 58, 57, 3, "#62b848"); rect(6, 58, 57, 1, "#a4e468");
      for (let x = 7; x < 62; x += 5) px(x, 60, "#3a8436");
    });
    for (const [x, y, ph] of [[13, 24, 4], [36, 16, 20], [55, 23, 36]]) {
      const v = (t + 48 - ph) % 48;
      if (v < 7) spark(x, y, [1, 2, 3, 4, 3, 2, 1][v], "#ffffff", "#2c59b0");
    }
  }
  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    art(t);
    finish(OUTER);
    return canvas;
  };
})();
return bld_stone_castle_mini_16bit;
}
]);
