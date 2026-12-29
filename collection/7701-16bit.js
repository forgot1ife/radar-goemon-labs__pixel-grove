window.pixelBatch("7701-16bit",[
function(){
const under_desk_panel_heater_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const FAB = H("8a684c a9855f c6a47a dcc095 eed8af fbeccb");
  const SIDE = H("6e5040 8a684c a9855f c6a47a dcc095");
  const RIM = H("4a2c24 6b4030 8f5a3c b57c50");
  const GLOW = H("d96a32 f28a3c ffab55 ffc978 ffe3a8");
  function weave(ramp, x0, y0, x1, y1) {
    const f = lit(x0, y0, x1, y1, ramp, 1.2);
    return (x, y) => ((x + y * 2) % 5 === 0 ? ramp[1] : f(x, y));
  }
  function warm(cx, cy, rx, ry, amt) {
    oval(cx, cy, rx, ry, (x, y) => {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      const l = (1 - d) * 1.3 + amt;
      if (l < 0.3 && (x + y) % 2) return 0;
      return pick(GLOW, l, x, y, 1);
    });
  }
  function art(t) {
    const amt = 0.08 * wave(t, 24);
    part(() => poly([[18, 26], [49, 26], [49, 51], [18, 51]], weave(FAB, 18, 26, 50, 52)));
    warm(33.5, 39, 12, 10, amt);
    part(() => rect(17, 23, 34, 4, lit(17, 23, 51, 27, RIM)));
    part(() => poly([[5, 33], [17, 24], [17, 52], [5, 61]], weave(SIDE, 4, 24, 26, 60)));
    part(() => poly([[50, 24], [62, 33], [62, 61], [50, 52]], weave(FAB, 46, 24, 68, 62)));
    for (const [cx, s] of [[11, 1], [56, -1]]) {
      poly([[cx - 3, 39 + 2 * s], [cx + 3, 39 - 2 * s], [cx + 3, 49 - 2 * s], [cx - 3, 49 + 2 * s]], (x, y) => pick(GLOW, 0.45 + amt - Math.abs(x - cx) * 0.1, x, y, 1.4));
    }
    line(5, 33, 17, 24, RIM[3], 2); line(50, 24, 62, 33, RIM[2], 2);
    line(17, 27, 17, 52, RIM[1]); line(50, 27, 50, 52, RIM[1]);
    for (const y of [29, 46]) { rect(17, y, 2, 3, rgb("d9d3e0")); rect(49, y, 2, 3, rgb("d9d3e0")); }
    part(() => { rect(55, 53, 5, 4, rgb("f4ead8")); px(59, 56, rgb("a9855f")); });
    px(56, 54, t % 24 < 18 ? rgb("ff4b32") : rgb("ffb04a"));
    part(() => { rect(7, 60, 4, 2, RIM[1]); rect(56, 60, 4, 2, RIM[1]); rect(22, 52, 4, 3, RIM[2]); rect(42, 52, 4, 3, RIM[1]); });
    [24, 34, 44].forEach((x0, k) => {
      const p = ((t + k * 8) % 24) / 24;
      const base = 37 - p * 12, len = 6 + 14 * Math.sin(p * Math.PI);
      part(() => {
        for (let i = 0; i <= len; i++) {
          const y = base - i;
          const x = x0 + Math.sin(y * 0.45 + k * 2) * 2.4;
          const c = i < len * 0.35 ? GLOW[1] : i < len * 0.7 ? GLOW[2] : GLOW[4];
          px(x, y, c);
          if (i > 2 && i < len - 2) px(x + 1, y, c);
        }
      }, rgb("a84a2a"));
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
return under_desk_panel_heater_16bit;
},
function(){
const rotary_wheel_cutter_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const YEL = H("a8660c d08c10 f2b51c ffd63a ffec7a fff8c4");
  const RUB = H("2e2638 4a4258 6a627a 8c86a0");
  const STL = H("5a5e78 7d849c a5adc2 ccd4e2 eef3fa ffffff");
  const PAP = H("c9c2d8 e2deec f4f2f8 ffffff");
  function capsule(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - dx * k, ey = y - y0 - dy * k;
        if (ex * ex + ey * ey <= r * r + 0.5) px(x, y, pick(ramp, 0.55 - (0.6 * ex + 0.8 * ey) / r * 0.5, x, y, 0.6));
      }
    }
  }
  function art(t) {
    const open = pulse(t, 8, 16, 32, 42);
    const spin = t / 48 * TAU * 3;
    part(() => poly([[30, 44], [62, 34], [61, 54], [34, 62]], lit(30, 34, 62, 62, PAP, 0.6)), rgb("5a5070"));
    line(40, 47, 46, 45, rgb("b4acc8")); line(49, 49, 56, 47, rgb("b4acc8")); line(42, 54, 54, 50, rgb("b4acc8"));
    line(43, 40, 62, 52, rgb("6a5f86"));
    part(() => capsule(34, 35, 44, 25, 4, STL));
    part(() => oval(44, 25, 15, 15, (x, y) => {
      const dx = x - 44, dy = y - 25, d = Math.hypot(dx, dy);
      if (d > 13.4) return STL[Math.sin(Math.atan2(dy, dx) - spin) > 0.4 ? 5 : 4];
      const s = Math.cos(2 * (Math.atan2(dy, dx) - spin));
      return pick(STL, 0.45 + 0.4 * s - (dx + dy) * 0.008, x, y, 0.8);
    }));
    arc(44, 25, 9, 9, spin, spin + 1.3, STL[5]);
    arc(44, 25, 9, 9, spin + Math.PI, spin + Math.PI + 1.3, STL[1]);
    part(() => oval(44, 25, 4, 4, ball(44, 25, 5, 5, STL)));
    line(44 - Math.cos(spin) * 2, 25 - Math.sin(spin) * 2, 44 + Math.cos(spin) * 2, 25 + Math.sin(spin) * 2, K);
    const a0 = 2.9 - open * 0.85, a1 = 4.75 - open * 0.85;
    part(() => { arc(44, 25, 15, 15, a0, a1, YEL[3], 4); }, K);
    arc(44, 25, 16, 16, a0 + 0.15, a1 - 0.15, YEL[4]);
    part(() => capsule(11, 56, 32, 37, 6, YEL));
    part(() => capsule(13, 54, 23, 45, 5, RUB));
    for (let i = 0; i < 4; i++) line(12 + i * 3, 51 - i * 3, 17 + i * 3, 55 - i * 3, RUB[0]);
    line(25, 41, 30, 37, YEL[5]);
    part(() => oval(32, 38, 3, 3, ball(32, 38, 4, 4, STL)));
    oval(8, 59, 1, 1, K);
    spark(54, 15, 4 * pulse(t % 24, 2, 7, 9, 15));
    spark(56, 35, 3 * pulse(t % 24, 12, 16, 18, 23), YEL[5]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rotary_wheel_cutter_16bit;
},
function(){
const japanese_kagamidai_mirror_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const S = 72, O = (S - N) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const RED = H("4e0c16 7a121e a81c26 d0342e ee5a42 ff8c66");
  const GOLD = H("7a4a10 a87018 d89c28 ffcc48 fff09a");
  const GLS = H("6d86a8 8faac8 b4cce0 d8eaf4 f2fbff");
  function art(t) {
    const tilt = wave(t, 48);
    const cy = 23 + Math.round(tilt), ry = 15 - Math.abs(tilt) * 2.4;
    part(() => { rect(12, 22, 4, 22, tube(12, 15, RED)); rect(52, 22, 4, 22, tube(52, 55, RED)); });
    rect(12, 36, 4, 2, GOLD[3]); rect(52, 36, 4, 2, GOLD[2]);
    part(() => oval(34, cy, 18, ry + 2, lit(16, cy - ry, 52, cy + ry, RED)));
    oval(34, cy, 15.5, ry - 0.5, GOLD[2]);
    arc(34, cy, 15.5, ry - 0.5, 3.0, 4.8, GOLD[4]);
    const sweep = (t % 48) * 1.5 - 14;
    oval(34, cy, 14, ry - 2, (x, y) => {
      const s = (x - 20) + (y - cy) * 0.7 - sweep;
      if (s > 0 && s < 5) return GLS[4];
      if (s > 7 && s < 9) return GLS[4];
      return pick(GLS, 0.75 - (y - cy + ry) / (ry * 2) * 0.55 + (x < 30 ? 0.1 : 0), x, y, 1);
    });
    arc(34, cy, 11, ry - 4, 3.4, 4.3, W);
    part(() => { oval(14, 23, 3, 3, ball(14, 23, 4, 4, GOLD)); oval(54, 23, 3, 3, ball(54, 23, 4, 4, GOLD)); });
    part(() => oval(34, cy - ry - 3, 3, 2, ball(34, cy - ry - 3, 4, 3, GOLD)));
    part(() => poly([[10, 43], [58, 43], [60, 47], [8, 47]], lit(8, 42, 60, 48, RED.slice(2))));
    part(() => rect(10, 48, 48, 12, lit(4, 40, 66, 62, RED.slice(0, 5))));
    line(10, 53, 57, 53, K); line(33, 48, 33, 59, K);
    for (const x of [12, 35]) {
      rect(x, 49, 20, 1, RED[4]); rect(x, 55, 20, 1, RED[3]);
    }
    for (const [x, y] of [[22, 50], [45, 50], [22, 56], [45, 56]]) {
      rect(x - 2, y, 5, 1, GOLD[3]); px(x - 2, y + 1, GOLD[2]); px(x + 2, y + 1, GOLD[1]); px(x, y, GOLD[4]);
    }
    for (const [x, sx] of [[10, 1], [57, -1]]) {
      for (const [y, sy] of [[48, 1], [59, -1]]) {
        px(x, y, GOLD[4]); px(x + sx, y, GOLD[3]); px(x + sx * 2, y, GOLD[2]); px(x, y + sy, GOLD[3]);
      }
    }
    part(() => { rect(11, 61, 6, 2, RED[1]); rect(51, 61, 6, 2, RED[1]); });
    spark(45, cy - 8, 3 * pulse(t, 18, 23, 27, 33), W, 0);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + O) * S + O);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_kagamidai_mirror_16bit;
},
function(){
const guitar_clip_tuner_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const BODY = H("14101c 241e30 383048 524a66 706886");
  const SCR = H("0c1a22 12262e 1a343a");
  const MET = H("6a6e88 989eb6 c8cede f4f7ff");
  function art(t) {
    let a;
    if (t < 24) a = 0.95 * Math.cos(t / 24 * TAU * 2) * (1 - t / 24);
    else if (t < 40) a = 0;
    else a = 0.95 * (t - 40) / 8;
    const ok = t >= 22 && t < 41;
    part(() => poly([[27, 40], [34, 44], [25, 55], [23, 62], [16, 61], [18, 53]], lit(14, 40, 34, 62, BODY.slice(1))));
    part(() => poly([[41, 40], [34, 44], [43, 55], [45, 62], [52, 61], [50, 53]], lit(34, 40, 56, 62, BODY.slice(0, 4))));
    part(() => { rect(23, 56, 4, 6, rgb("8c86a0")); rect(41, 56, 4, 6, rgb("6a627a")); });
    part(() => { oval(34, 46, 6, 5, ball(34, 46, 7, 6, MET)); });
    arc(34, 46, 4, 3, 0, TAU, MET[0]); oval(34, 46, 1, 1, K);
    path([[30, 47], [26, 54]], MET[1]); path([[38, 47], [42, 54]], MET[0]);
    part(() => {
      oval(34, 31, 27, 24, (x, y) => (y <= 31 ? pick(BODY, 0.95 - (x - 7) / 90 - (y - 7) / 36, x, y, 0.8) : 0));
      poly([[7, 30], [61, 30], [58, 39], [50, 42], [18, 42], [10, 39]], lit(7, 24, 61, 46, BODY.slice(0, 4)));
    });
    arc(34, 31, 25, 22, 3.45, 4.5, BODY[4]);
    oval(34, 33, 22, 20, (x, y) => (y <= 34 ? (ok ? pick(H("0e3a2a 16563a 217a4a"), 1 - Math.hypot(x - 34, y - 33) / 24, x, y, 1.2) : pick(SCR, (y - 12) / 24, x, y, 1)) : 0));
    for (let i = -4; i <= 4; i++) {
      const g = i * 0.24, s = Math.sin(g), c = Math.cos(g);
      const col = i === 0 ? rgb("5cff86") : Math.abs(i) > 2 ? rgb("ff6b5a") : rgb("ffe066");
      line(34 + s * 19, 33 - c * 17, 34 + s * (i === 0 ? 14 : 16.5), 33 - c * (i === 0 ? 12 : 14.5), col, i === 0 ? 2 : 1);
    }
    const nc = ok ? rgb("8cffa8") : rgb("fff4ea");
    line(34, 34, 34 + Math.sin(a) * 17, 34 - Math.cos(a) * 16, nc, 2);
    part(() => oval(34, 34, 3, 2, ok ? rgb("5cff86") : MET[2]));
    const led = (x, on, c, off) => { part(() => oval(x, 38, 2, 1, on ? rgb(c) : rgb(off))); if (on) px(x - 1, 37, W); };
    led(20, !ok && a < -0.15, "ff5a48", "5c2430");
    led(34, ok, "5cff86", "1e4a34");
    led(48, !ok && a > 0.15, "ff5a48", "5c2430");
    if (ok) {
      const r = 3 * pulse(t, 23, 27, 34, 40);
      spark(10, 10, r, rgb("8cffa8"));
      spark(58, 10, r, rgb("8cffa8"));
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
return guitar_clip_tuner_16bit;
},
function(){
const homopolar_copper_motor_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const COP = H("8a3a18 c05a24 ee8a3c ffc47a");
  const CELL = H("10222e 16404e 1f6470 2e8c8c 5cc0ac a6ead0");
  const CAP = H("7a5610 b88a1c e8bc30 ffe468 fff8b8");
  const SIL = H("4e546c 737a94 9ea6bc c8d0de f0f5fc ffffff");
  const RIGHT = [[0, 15], [3, 10], [8, 7], [14, 8], [19, 13], [21, 21], [20, 31], [16, 42], [13, 50], [12, 56]];
  function art(t) {
    const th = t / 24 * TAU;
    const wires = [1, -1].map((s) => ({
      s, z: s * Math.sin(th),
      p: RIGHT.map(([u, y]) => [34 + u * s * Math.cos(th), y + u * s * Math.sin(th) * 0.12])
    }));
    const draw = (w, dim) => part(() => {
      path(w.p, dim ? COP[1] : COP[2], 2);
      if (!dim) path(w.p.map((q) => [q[0], q[1]]), COP[3], 1);
    }, rgb("4a1c10"));
    for (const w of wires) if (w.z < 0) draw(w, true);
    part(() => rect(25, 20, 19, 33, tube(25, 43, CELL)));
    part(() => rect(25, 20, 19, 8, tube(25, 43, CAP)));
    rect(25, 28, 19, 1, K);
    rect(25, 50, 19, 3, tube(25, 43, SIL));
    rect(32, 33, 5, 1, CAP[4]); rect(34, 31, 1, 5, CAP[4]);
    rect(32, 44, 5, 1, CELL[5]);
    rect(28, 30, 2, 18, CELL[4]);
    part(() => oval(34, 20, 9, 2, lit(25, 18, 43, 23, SIL)));
    part(() => rect(31, 16, 7, 3, tube(31, 37, SIL)));
    part(() => {
      oval(34, 59, 13, 3, tube(21, 47, SIL.slice(0, 4)));
      rect(21, 55, 27, 5, tube(21, 47, SIL.slice(0, 5)));
      oval(34, 55, 13, 3, lit(21, 52, 47, 58, SIL.slice(2)));
    });
    arc(34, 55, 8, 1.5, 3.3, 5.2, SIL[5]);
    for (const w of wires) if (w.z >= 0) draw(w, false);
    part(() => oval(34, 14, 1.5, 1.5, COP[3]), rgb("4a1c10"));
    for (const w of wires) {
      const q = w.p[w.p.length - 1];
      part(() => oval(q[0], q[1], 1.5, 1.5, w.z >= 0 ? COP[2] : COP[1]), rgb("4a1c10"));
    }
    const q = t % 12;
    spark(34, 9, [3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2][q], CAP[3]);
    const a = th;
    arc(34, 33, 27, 8, a, a + 0.8, rgb("ffe9a0"));
    arc(34, 33, 27, 8, a + Math.PI, a + Math.PI + 0.8, rgb("ffe9a0"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return homopolar_copper_motor_16bit;
},
function(){
const pangolin_scale_plate_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const AMB = H("4a2014 74381a 9e5620 c57c2a e4a640 ffd677 fff0b8");
  function art(t) {
    part(() => oval(34, 36, 25, 23, ball(34, 36, 27, 25, AMB.slice(0, 3))));
    const sheen = t * 2.2 - 16;
    for (let row = 6; row >= 0; row--) {
      const phase = Math.max(0, wave(t - row * 3, 24));
      const lift = Math.round(2 * phase);
      const y = 11 + row * 7;
      for (let col = -3; col <= 3; col++) {
        const x = 34 + col * 11 + (row & 1 ? 5.5 : 0);
        if (Math.hypot((x - 34) / 26, (y + 6 - 36) / 23) > 1.02) continue;
        const g = 0.75 - (x - 34) / 80 - (y - 30) / 85;
        const top = y - lift;
        part(() => poly([[x - 5, top], [x + 5, top], [x + 6, top + 5], [x + 3, top + 9], [x, top + 12], [x - 3, top + 9], [x - 6, top + 5]], (i, j) => {
          const side = i - x, down = j - top;
          let l = g - 0.12 + down * 0.028 - (side > 1 ? 0.14 : 0) - (down < 3 ? 0.25 : 0);
          const s = i + j * 0.8 - sheen * 1.6;
          if (s > 0 && s < 7) l += 0.3;
          return pick(AMB, l, i, j, 0.5);
        }), rgb("2e120e"));
        line(x - 1, top + 3, x - 1, top + 9, pick(AMB, g + 0.22, 0, 0));
        line(x - 4, top + 5, x - 3, top + 7, pick(AMB, g - 0.18, 0, 0));
        line(x + 3, top + 4, x + 2, top + 7, pick(AMB, g - 0.3, 0, 0));
        px(x, top + 11, AMB[6]); px(x - 1, top + 10, AMB[5]);
      }
    }
    spark(20 + 2 * Math.round(wave(t, 48)), 16, 3 * pulse(t, 6, 11, 14, 20), AMB[6]);
    spark(45, 30, 3 * pulse(t, 28, 33, 36, 43), AMB[6]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pangolin_scale_plate_16bit;
},
function(){
const surgical_skin_stapler_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const PL = H("7c7c9c a2a4c0 c6c9dc e2e5f0 f6f7fc ffffff");
  const STL = H("4a506a 6c7490 98a2ba c2cbdc e8eef8 ffffff");
  const TEAL = H("12605c 1c8a80 34b8a4 7ce4cc");
  function art(t) {
    const s = pulse(t, 6, 14, 24, 34);
    const d = Math.round(5 * s);
    part(() => poly([[30, 36], [40, 34 - d * 0.3], [50, 40 - d], [58, 50 - d], [62, 59 - d], [56, 61 - d], [50, 52 - d], [42, 45 - d], [30, 43]], lit(30, 32, 62, 60, PL.slice(0, 5))));
    line(44, 41 - d * 0.6, 54, 51 - d, PL[5]);
    for (let i = 0; i < 3; i++) line(51 + i * 3, 52 + i * 2 - d, 49 + i * 3, 55 + i * 2 - d, PL[1]);
    part(() => poly([[12, 30], [20, 20], [34, 13], [48, 9], [57, 11], [61, 17], [59, 24], [50, 25], [40, 27], [33, 34], [30, 44], [18, 40]], lit(12, 8, 58, 44, PL.slice(1))));
    path([[21, 22], [34, 15], [48, 11], [56, 12]], W);
    path([[31, 37], [34, 32], [41, 28], [50, 26], [58, 24]], PL[0]);
    part(() => poly([[34, 19], [47, 15], [52, 18], [39, 24]], lit(34, 15, 52, 24, TEAL)));
    line(38, 19, 46, 17, TEAL[3]);
    for (let i = 0; i < 3; i++) line(53 + i * 2, 15 + i, 51 + i * 2, 21 + i, PL[1]);
    part(() => poly([[11, 31], [30, 40], [23, 52], [15, 56], [6, 51]], lit(6, 30, 30, 56, STL)));
    part(() => poly([[13, 36], [25, 42], [20, 49], [9, 44]], lit(9, 36, 25, 49, H("7ac8d8 b4e8f0 e4fcff"))));
    for (let i = 0; i < 4; i++) {
      const x = 13 + i * 3 - Math.round(s), y = 40 + i;
      line(x, y, x - 3, y + 5, STL[0]);
    }
    line(12, 33, 27, 40, STL[5]);
    part(() => oval(31, 39, 4, 4, ball(31, 39, 5, 5, STL)));
    oval(31, 39, 1, 1, TEAL[1]);
    const out = Math.round(4 * pulse(t, 11, 15, 22, 30));
    part(() => {
      const x = 9 - out * 0.3, y = 54 + out;
      path([[x - 2, y - 2], [x, y + 1], [x + 6, y + 3], [x + 7, y]], STL[4]);
    });
    spark(8, 46, 4 * pulse(t, 12, 17, 21, 28));
    spark(20, 58, 3 * pulse(t, 16, 20, 23, 29), STL[4]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return surgical_skin_stapler_16bit;
},
function(){
const mon_moss_bell_golem_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const S = 72, O = (S - N) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const BR = H("1c3a3a 24584e 33786a 4a9c80 73c098 aee0b4");
  const BZ = H("5a3418 8a5622 bc8632 e8bc58");
  const MOSS = H("2c5418 437a1e 66a428 9ccc3c d4ee6c");
  const STN = H("3a3848 58566a 7a788c 9e9cac c4c2cc");
  const clump = (x, y, r) => {
    part(() => { oval(x, y, r, r * 0.65, ball(x, y, r + 1, r, MOSS, 1.4)); oval(x - r * 0.7, y + 1, r * 0.5, r * 0.45, MOSS[2]); oval(x + r * 0.7, y + 1, r * 0.55, r * 0.5, MOSS[1]); }, rgb("1c3010"));
    px(x - 1, y - 1, MOSS[4]);
  };
  function art(t) {
    const ph = t / 24 * TAU;
    const sway = Math.round(1.8 * Math.sin(ph));
    const bob = -Math.round(Math.abs(Math.cos(ph)) * 1.6);
    const lf = Math.max(0, Math.round(3 * Math.sin(ph))), rf = Math.max(0, Math.round(-3 * Math.sin(ph)));
    const stone = (cx, cy, rx, ry) => part(() => oval(cx, cy, rx, ry, ball(cx, cy, rx + 1, ry + 1, STN, 0.9)));
    stone(25, 58 - lf, 6, 4); stone(43, 58 - rf, 6, 4);
    stone(34 + sway, 48 + bob, 13, 8);
    stone(17 + sway, 46 + bob - rf, 5, 6); stone(12 + sway, 53 + bob - rf, 5, 5);
    stone(51 + sway, 46 + bob - lf, 5, 6); stone(56 + sway, 53 + bob - lf, 5, 5);
    const x = 34 + sway, y = bob;
    oval(x, 41 + y, 16, 5, rgb("140c18"));
    part(() => {
      oval(x, 9 + y, 5, 4, lit(x - 5, 5 + y, x + 5, 13 + y, BZ));
    });
    oval(x, 9 + y, 2, 1, K);
    part(() => poly([[x - 7, 11 + y], [x + 7, 11 + y], [x + 13, 15 + y], [x + 16, 22 + y], [x + 17, 33 + y], [x + 21, 38 + y], [x + 20, 41 + y], [x + 10, 39 + y], [x, 38 + y], [x - 10, 39 + y], [x - 20, 41 + y], [x - 21, 38 + y], [x - 17, 33 + y], [x - 16, 22 + y], [x - 13, 15 + y]], (i, j) => {
      const u = (i - x) / 21;
      return pick(BR, 0.74 - u * 0.48 - u * u * 0.3 - (j - y - 10) / 110, i, j, 0.9);
    }));
    path([[x - 15, 22 + y], [x, 24 + y], [x + 15, 22 + y]], BR[1]);
    path([[x - 15, 21 + y], [x, 23 + y]], BR[4]);
    path([[x - 18, 34 + y], [x, 32 + y], [x + 18, 34 + y]], BZ[1]);
    path([[x - 18, 33 + y], [x, 31 + y], [x + 4, 31 + y]], BZ[3]);
    path([[x - 20, 39 + y], [x - 10, 37 + y], [x, 36 + y], [x + 10, 37 + y], [x + 20, 39 + y]], BR[1]);
    for (const [dx, dy] of [[-9, 26], [-4, 27], [1, 27], [6, 26], [-8, 18], [8, 18]]) {
      px(x + dx, dy + y, BZ[3]); px(x + dx + 1, dy + y, BZ[2]); px(x + dx, dy + y + 1, BZ[1]); px(x + dx + 1, dy + y + 1, BZ[0]);
    }
    path([[x + 2, 14 + y], [x + 4, 18 + y], [x + 2, 21 + y]], BR[0]);
    oval(x + 11, 29 + y, 2, 2, BZ[1]); px(x + 10, 28 + y, BZ[2]);
    clump(x - 8, 13 + y, 6); clump(x - 14, 29 + y, 4); clump(x + 12, 17 + y, 3);
    line(x - 16, 31 + y, x - 16, 35 + y, MOSS[2]); px(x - 6, 17 + y, MOSS[2]); line(x - 10, 16 + y, x - 10, 19 + y, MOSS[1]);
    const blink = t === 36 || t === 37;
    for (const e of [-7, 7]) {
      if (blink) rect(x + e - 2, 43 + y, 5, 1, rgb("ffcf40"));
      else {
        oval(x + e, 43 + y, 3, 3, rgb("7a3c10"));
        oval(x + e, 43 + y, 2, 2, rgb("ffcf40"));
        rect(x + e - 1, 42 + y, 2, 2, rgb("fffbd0"));
      }
    }
    line(x - 2, 49 + y, x + 2, 49 + y, STN[0]);
    const p = (t % 12) / 12;
    const r = 2 + p * 8, c = pick(H("fff6c0 ffdc70 d8a83c"), p, 0, 0);
    if (p < 0.85) {
      arc(12, 30, r, r + 1, Math.PI - 0.8, Math.PI + 0.8, c);
      arc(56, 30, r, r + 1, -0.8, 0.8, c);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + O) * S + O);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_moss_bell_golem_16bit;
},
function(){
const carpet_beater_rattan_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const RAT = H("7a3c14 a8601c d48c2c f0b446 ffd87a fff0b4");
  function art(t) {
    let a;
    if (t < 14) a = -0.09 * Math.sin(t / 14 * Math.PI / 2);
    else if (t < 20) a = -0.09 + 0.4 * Math.pow((t - 14) / 6, 2);
    else if (t < 26) a = 0.31 - 0.05 * Math.sin((t - 20) / 6 * Math.PI);
    else a = 0.31 * (1 + Math.cos((t - 26) / 22 * Math.PI)) / 2;
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [27 + u * c + v * s, 60 + u * s - v * c];
    const cane = (pts, w, col, hi) => {
      const q = pts.map((p) => P(p[0], p[1]));
      part(() => path(q, col, w), rgb("3a1a10"));
      if (hi) path(q.map((p) => [p[0] - 0.6, p[1] - 0.6]), hi, 1);
    };
    const spiral = (cx, cy, dir) => {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const k = i / 18, g = Math.PI / 2 - dir * k * TAU * 1.35, r = 6.2 * (1 - k * 0.8);
        pts.push([cx + Math.cos(g) * r * dir * dir, cy + Math.sin(g) * r]);
      }
      cane(pts, 2, RAT[2], RAT[4]);
    };
    cane([[-2, 22], [0, 30], [2, 38], [0, 46]], 2, RAT[2], RAT[3]);
    spiral(-8, 39, -1); spiral(8, 39, 1);
    cane([[0, 21], [-9, 27], [-15, 34], [-17, 42], [-14, 49], [-8, 52], [-3, 50], [0, 45], [3, 50], [8, 52], [14, 49], [17, 42], [15, 34], [9, 27], [0, 21]], 3, RAT[3], RAT[4]);
    for (let i = 0; i < 26; i++) {
      const v = P(Math.sin(i * 2.4) * 2, 24 + i);
      if (i % 5 === 0) px(v[0], v[1], RAT[0]);
    }
    cane([[0, 2], [0, 22]], 5, RAT[2]);
    cane([[-1, 3], [-1, 21]], 2, RAT[3], RAT[4]);
    for (const v of [2, 5, 8, 18, 21]) {
      const l = P(-2, v), r = P(2, v + 1);
      line(l[0], l[1], r[0], r[1], v > 12 ? rgb("c0342c") : RAT[0], 2);
    }
    const loop = P(0, 0);
    part(() => arc(loop[0], loop[1] + 2, 2, 2, 0, TAU, rgb("c0342c")));
    const hit = pulse(t, 18, 20, 24, 32);
    if (hit > 0) {
      const k = (t - 18) / 14;
      for (const [bx, by, r] of [[53, 24, 3], [56, 37, 4], [51, 47, 2]]) {
        part(() => oval(bx + k * 4, by - k * 3, r * hit, r * hit, H("e8e0d4 fff8ec")[1]), rgb("9a8a7c"));
      }
    }
    if (t > 12 && t < 21) { arc(27, 60, 50, 50, -1.62 + a, -1.3 + a, rgb("fff0b4")); }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return carpet_beater_rattan_16bit;
},
function(){
const fx_music_clef_wave_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const S = 72, O = (S - N) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const GLD = H("a86410 e09c1c ffd23c fff2a0");
  const NOTE = [H("a8205c e8468a ff86b4 ffd0e2"), H("10688c 1ea6cc 58d8ee c4f6ff"), H("a87008 e8ac10 ffd93c fff6b0")];
  function art(t) {
    const ph = t / 48 * TAU;
    const Y = (x) => 23 + Math.sin(x * 0.13 - ph) * 5;
    for (let i = 0; i < 5; i++) {
      part(() => {
        for (let x = 5; x <= 62; x++) {
          const glint = ((x - t * 2 - i * 7) % 48 + 48) % 48;
          px(x, Y(x) + i * 6, glint < 5 ? GLD[3] : glint < 10 ? GLD[2] : GLD[1]);
        }
      }, rgb("7a3c18"));
    }
    const gy = Math.round(Y(13)) + 12;
    const clef = [[10, 20], [13, 22], [15, 19], [14, 10], [12, 0], [11, -11], [12, -16], [15, -18], [17, -14], [16, -8], [11, -3], [7, 2], [7, 8], [11, 12], [16, 11], [18, 7], [16, 3], [12, 3], [11, 7], [13, 9]].map((p) => [p[0], gy + p[1]]);
    part(() => path(clef, GLD[2], 2), K);
    path(clef.slice(5, 9), GLD[3]);
    part(() => oval(11, gy + 20, 2, 2, GLD[2]));
    for (let i = 0; i < 4; i++) {
      const x = 22 + ((i * 10 + t * 40 / 48) % 40);
      const edge = Math.min(1, (x - 21) / 4, (62 - x) / 4);
      const hop = Math.abs(Math.sin((t + i * 7) / 12 * Math.PI)) * 4;
      const y = Y(x) + [13, 25, 7, 19][i] - hop;
      const ramp = NOTE[[0, 1, 2, 0][i]];
      if (edge < 0.7) { spark(x, y, 2, ramp[2]); continue; }
      if (i === 1) {
        part(() => {
          oval(x - 4, y + 1, 3, 2, ball(x - 4, y + 1, 4, 3, ramp));
          oval(x + 4, y - 1, 3, 2, ball(x + 4, y - 1, 4, 3, ramp));
          rect(x - 2, y - 9, 2, 10, ramp[2]); rect(x + 6, y - 11, 2, 10, ramp[1]);
          line(x - 2, y - 9, x + 6, y - 11, ramp[2], 2); line(x - 2, y - 7, x + 6, y - 9, ramp[1]);
        });
        px(x - 5, y, ramp[3]); px(x + 3, y - 2, ramp[3]);
      } else {
        part(() => {
          oval(x, y, 3, 2.6, ball(x, y, 4, 4, ramp));
          rect(x + 2, y - 11, 2, 11, ramp[1]);
          path([[x + 3, y - 11], [x + 6, y - 8], [x + 6, y - 5]], ramp[2], 2);
        });
        rect(x - 2, y - 1, 2, 1, ramp[3]);
      }
    }
    spark(30, 8, 3 * pulse(t, 4, 9, 12, 18), GLD[3]);
    spark(52, 57, 3 * pulse(t, 22, 27, 30, 36), NOTE[1][2]);
    spark(31, 58, 3 * pulse(t, 33, 38, 41, 47), NOTE[0][2]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + O) * S + O);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_music_clef_wave_16bit;
}
]);
