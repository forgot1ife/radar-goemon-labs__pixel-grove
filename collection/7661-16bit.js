window.pixelBatch("7661-16bit",[
function(){
const velvet_ring_cushion_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const VELVET = ramp("2c0414 4c081c 720c26 981432 c0203c e03c4c f87468");
  const GOLD = ramp("7a4410 a86818 d49420 f5bf36 ffe066 fff6b8");
  const art = (t) => {
    const tassel = (x, y, ph, lean) => {
      const s = lean + wave(t, 24, ph) * 2;
      part(() => {
        path([[x, y], [x + s * 0.4, y + 4]], GOLD[2], 2);
        poly([[x + s * 0.4 - 1, y + 4], [x + s * 0.4 + 2, y + 4], [x + s + 4, y + 12], [x + s - 3, y + 12]], tube(x - 3 + s, x + 4 + s, GOLD));
      });
      for (let i = -2; i <= 2; i += 2) line(x + s * 0.6 + i * 0.4, y + 7, x + s + i, y + 12, GOLD[1]);
      part(() => oval(x + s * 0.4, y + 4, 2, 2, ball(x + s * 0.4, y + 4, 3, 3, GOLD)));
    };
    const shape = [[12, 30], [22, 31], [34, 29], [46, 31], [56, 30], [56, 36], [59, 43], [62, 51], [52, 52], [34, 55], [16, 52], [6, 51], [9, 43], [12, 36]];
    part(() => poly(shape.map(p => [p[0], p[1] + 3]), VELVET[1]), K, 1);
    part(() => poly(shape, (x, y) => {
      const u = (x - 34) / 28, v = (y - 41) / 13;
      const puff = Math.sqrt(Math.max(0, 1 - u * u * u * u)) * Math.sqrt(Math.max(0, 1 - v * v * v * v));
      return pick(VELVET, 0.2 + puff * 0.5 - u * 0.12 - v * 0.16, x, y, 0.8);
    }), VELVET[0]);
    path([[9, 51], [20, 54], [34, 56], [48, 54], [59, 51]], GOLD[2]);
    path([[15, 33], [24, 34], [34, 32], [40, 33]], VELVET[6]);
    path([[13, 36], [11, 46]], VELVET[5]);
    path([[13, 33], [22, 38]], VELVET[2]); path([[55, 33], [46, 38]], VELVET[2]);
    const RIB = ramp("a89cc0 d8d0ec f8f4ff ffffff");
    part(() => poly([[30, 40], [38, 40], [44, 53], [39, 51], [37, 55], [34, 43]], tube(30, 44, RIB)), VELVET[0]);
    part(() => poly([[30, 40], [38, 40], [34, 43], [31, 55], [29, 51], [24, 53]], tube(24, 38, RIB)), VELVET[0]);
    oval(34, 40, 11, 3, VELVET[2]);
    part(() => {
      for (let y = 16; y <= 42; y++) for (let x = 20; x <= 48; x++) {
        const d = Math.hypot((x - 34) / 1.05, y - 29);
        if (d <= 12.3 && d >= 7.8) px(x, y, (xx, yy) => {
          const lit = (-(xx - 34) * 0.55 - (yy - 29) * 0.75) / 11;
          const rim = Math.abs(d - 10) < 1 ? 0.2 : -0.05;
          return pick(GOLD, 0.55 + lit * 0.32 + rim, xx, yy, 0.5);
        });
      }
    });
    arc(34, 29, 10, 10, 3.4, 4.2, W);
    part(() => poly([[29, 40], [39, 40], [37, 43], [31, 43]], tube(29, 39, RIB)), VELVET[0]);
    part(() => poly([[29, 18], [39, 18], [37, 21], [31, 21]], GOLD[3]));
    const GEM = ramp("1c4c94 2c84d4 54c0f8 a8ecff");
    part(() => {
      poly([[30, 11], [38, 11], [42, 15], [34, 22], [26, 15]], (x, y) => y < 15 ? (x < 31 ? GEM[3] : x < 37 ? GEM[2] : GEM[1]) : (x < 32 ? GEM[2] : x < 37 ? GEM[1] : GEM[0]));
    });
    path([[27, 15], [41, 15]], GEM[3]);
    px(31, 13, W); px(32, 12, W); px(31, 12, W);
    path([[29, 18], [30, 20]], GOLD[4], 2); path([[39, 18], [38, 20]], GOLD[2], 2);
    tassel(12, 31, 1.2, -3);
    tassel(56, 31, 2.6, 3);
    tassel(9, 50, 0, 0);
    tassel(59, 50, 3.6, 0);
    star(39, 12, 6 * pulse(t, 8, 14, 18, 26));
    star(25, 30, 3 * pulse(t, 28, 32, 34, 40), GOLD[5]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return velvet_ring_cushion_16bit;
},
function(){
const stained_veneer_sheets_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const PALE = ramp("b08858 cca870 e4c690 f4dcac fcecc8 fff8e4");
  const HONEY = ramp("80440c a86014 cc8020 e89c34 f8bc54 ffdc84");
  const DARK = ramp("2c140c 462014 62301c 804428 a05c34 c48050");
  const art = (t) => {
    const bend = wave(t, 48) * 2.6;
    const sweep = -30 + t * 130 / 48;
    const sheet = (ang, c, k, seed) => {
      const sn = Math.sin(ang), cs = Math.cos(ang), L = 49, H = 9.5;
      part(() => {
        for (let y = 4; y <= 65; y++) for (let x = 2; x <= 65; x++) {
          const dx = x - 34, dy = y - 57;
          const s = dx * sn - dy * cs;
          const u = Math.max(0, s / L);
          const v = dx * cs + dy * sn - bend * k * u * u;
          if (s < -4 || s > L || Math.abs(v) > H - (s < 4 ? (4 - s) * 0.7 : 0)) continue;
          const ring = Math.hypot((v - seed) * 2.1, (s - 20 - seed * 2) * 0.42) + Math.sin(s * 0.23 + seed) * 1.4;
          const g = ring % 4.6;
          const band = Math.abs(x + y * 0.6 - sweep - 20);
          let l = 0.62 - v / H * 0.1 + (g < 1.1 ? -0.24 : g < 2 ? -0.08 : 0.04);
          l += band < 4 ? 0.26 : band < 7 ? 0.12 : 0;
          if (v < -H + 1.2) l = 0.92;
          if (v > H - 1.4) l = 0.18;
          px(x, y, (xx, yy) => pick(c, l, xx, yy, 0.45));
        }
      }, K, 1);
    };
    sheet(-0.58, PALE, 0.6, 3);
    sheet(0, HONEY, 1, -2);
    sheet(0.58, DARK, 1.3, 1);
    part(() => oval(34, 56, 3, 3, ball(34, 56, 4, 4, ramp("7a4410 b47820 e8b030 ffe070 fff6b8"))));
    path([[33, 57], [35, 55]], K);
    star(14, 24, 3 * pulse(t, 6, 10, 13, 18), W, PALE[0]);
    star(36, 14, 3 * pulse(t, 18, 22, 25, 30), W, HONEY[1]);
    star(55, 28, 3 * pulse(t, 30, 34, 37, 42), HONEY[5], DARK[1]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_veneer_sheets_16bit;
},
function(){
const taisho_koto_keys_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const RED = ramp("2c0c10 4c1414 701e18 942c1c b84424 d86434 f09450");
  const STEEL = ramp("5d6890 8893b6 b4c0dc e4f0ff ffffff");
  const GOLD = ramp("7a4410 b47820 e8b030 ffe070");
  const art = (t) => {
    const sk = x => Math.round((34 - x) * 0.27);
    const slab = (x0, x1, y0, y1, c) => {
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) px(x, y + sk(x), c);
    };
    const beat = Math.floor(t / 4) % 12;
    const order = [0, 2, 4, 2, 5, 7, 5, 3, 6, 4, 1, 3];
    const down = order[beat];
    const ph = t % 4;
    part(() => slab(5, 62, 24, 39, (x, y) => {
      const g = Math.sin((y - sk(x)) * 1.7 + Math.sin(x * 0.16) * 2.4) > 0.8 ? -0.12 : 0;
      return pick(RED, 0.7 - (x - 5) / 260 + g, x, y, 0.5);
    }));
    part(() => slab(5, 62, 40, 48, (x, y) => pick(RED, 0.36 - (y - sk(x) - 40) / 36, x, y, 0.6)));
    slab(6, 61, 24, 24, RED[6]); slab(6, 61, 40, 40, RED[5]); slab(6, 61, 46, 46, GOLD[1]);
    for (let x = 13; x <= 55; x += 7) { const y = 43 + sk(x); oval(x, y, 1, 1, GOLD[2]); px(x - 1, y - 1, GOLD[3]); }
    part(() => slab(3, 7, 23, 49, tube(3, 7, RED)));
    part(() => slab(60, 64, 23, 49, tube(60, 64, RED)));
    part(() => slab(8, 10, 26, 38, STEEL[2]));
    part(() => slab(55, 57, 26, 38, STEEL[2]));
    for (let i = 0; i < 4; i++) {
      const y = 28 + i * 3;
      for (let x = 11; x <= 54; x++) {
        const env = Math.sin((x - 11) / 43 * Math.PI);
        const shake = ph < 3 && i === beat % 4 ? Math.round(env * Math.sin(x * 0.8 + t * 2.3) * 1.2) : 0;
        const glint = Math.abs(x - (11 + (t * 3.6 + i * 9) % 44)) < 2;
        px(x, y + sk(x) + shake, glint ? W : STEEL[i === beat % 4 && ph < 3 ? 3 : 1]);
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = 61, y = 27 + i * 5 + sk(x);
      part(() => oval(x + 1, y, 2, 1, ball(x + 1, y, 3, 2, GOLD)));
    }
    const key = (i) => {
      const back = i % 2 === 0;
      const x = 15 + i * 5.4, base = (back ? 22 : 32) + sk(x);
      const press = i === down && ph < 3 ? 3 : 0;
      part(() => rect(x, base + press, 1, 6 - press, STEEL[1]));
      part(() => oval(x, base + press - 1, 3, 2, ball(x, base + press - 1, 4, 3, ramp("9a93b8 c4c0dc f0eefc ffffff"))));
      if (press) { px(x - 4, base - 2, GOLD[3]); px(x + 4, base - 2, GOLD[3]); px(x, base - 4, GOLD[3]); }
    };
    for (let i = 0; i < 8; i += 2) key(i);
    for (let i = 1; i < 8; i += 2) key(i);
    part(() => slab(6, 10, 50, 52, RED[1]));
    part(() => slab(57, 61, 50, 52, RED[1]));
    const n = pulse(t, 0, 4, 18, 24);
    if (n > 0) {
      const y = 16 - t * 0.35;
      part(() => { oval(50, y, 2, 1, GOLD[3]); rect(52, y - 7, 1, 7, GOLD[3]); rect(52, y - 7, 3, 2, GOLD[3]); });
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
return taisho_koto_keys_16bit;
},
function(){
const flamingo_curved_beak_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }

  const PINK = ramp("7c2850 ac3c68 d85880 f47c98 ffa4b4 ffc8d0 ffe6e8");
  const BLACK = ramp("100a18 1e1428 34283e 524460 7c6c88");
  const PALE = ramp("c88894 e8a8ac fcc8c0 ffe0d4 fff4ec");
  const art = (t) => {
    const open = [0, 1, 3, 1, 0, 2, 3, 1][t % 8] * (t < 40 ? 1 : 0);
    const bob = t % 16 < 8 ? 0 : 1;
    part(() => {
      path([[12, 62], [8, 50], [8, 38], [13, 28], [20, 24]], PINK[3], 11);
    });
    path([[8, 58], [5, 48], [5, 39], [9, 30]], PINK[5], 2);
    path([[16, 58], [13, 48], [13, 40], [17, 33]], PINK[2], 2);
    for (const f of [[9, 54], [8, 46], [10, 36], [13, 58], [12, 43]]) path([[f[0], f[1]], [f[0] + 2, f[1] + 2], [f[0] + 4, f[1]]], PINK[2]);
    part(() => oval(22, 21 + bob, 14, 13, ball(22, 21 + bob, 15, 14, PINK)));
    path([[14, 11 + bob], [18, 8 + bob], [24, 8 + bob]], PINK[6], 2);
    const o = open;
    part(() => poly([[30, 27 + bob], [41, 27 + bob], [49, 31 + bob + o], [53, 39 + bob + o], [52, 48 + bob + o], [47, 56 + bob + o], [46, 46 + bob + o], [42, 39 + bob + o], [34, 35 + bob + o * 0.5]], (x, y) => {
      const tip = y - bob - o > 43 || (x > 48 && y - bob - o > 38);
      return tip ? pick(BLACK, 0.55 - (x - 46) / 16, x, y, 0.5) : pick(PALE, 0.55 - (y - 33) / 30, x, y, 0.5);
    }));
    part(() => poly([[29, 14 + bob], [39, 15 + bob], [49, 19 + bob], [58, 27 + bob], [62, 37 + bob], [60, 47 + bob], [55, 55 + bob], [53, 47 + bob], [54, 40 + bob], [50, 32 + bob], [42, 29 + bob], [31, 28 + bob]], (x, y) => {
      const tip = x - 30 + (y - bob - 14) * 0.9 > 38;
      const edge = x - 30 + (y - bob - 14) * 0.9 > 35;
      if (tip) return pick(BLACK, 0.62 - (x - 50) / 24 - (y - 40) / 50, x, y, 0.5);
      if (edge) return pick(PINK, 0.35, x, y, 1);
      return pick(PALE, 0.82 - (y - 16 - (x - 30) * 0.4) / 18, x, y, 0.6);
    }));
    path([[33, 17 + bob], [42, 19 + bob], [50, 23 + bob]], W);
    path([[55, 30 + bob], [59, 37 + bob], [59, 43 + bob]], BLACK[4]);
    path([[31, 26 + bob], [42, 26 + bob], [49, 29 + bob], [53, 36 + bob], [54, 44 + bob]], PINK[0]);
    path([[38, 21 + bob], [43, 23 + bob]], PINK[1]);
    for (let i = 0; i < 4; i++) line(35 + i * 4, 28 + bob + i, 35 + i * 4, 29 + bob + i, PINK[1]);
    part(() => oval(27, 19 + bob, 3, 3, rgb("#ffe050")), PINK[0]);
    if (t >= 44 && t < 47) path([[24, 19 + bob], [30, 19 + bob]], K);
    else { rect(27, 18 + bob, 2, 3, K); px(27, 18 + bob, W); }
    const wx = x => 61 + Math.round(Math.sin(x * 0.45 - t * Math.PI / 8));
    part(() => {
      for (let x = 27; x <= 63; x++) for (let y = wx(x); y <= 64; y++) px(x, y, y === wx(x) ? rgb("#d0f4ff") : y < wx(x) + 2 ? rgb("#68c0f0") : rgb("#3484cc"));
    }, rgb("#1c3c74"));
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 4) % 16;
      if (k > 9) continue;
      const x = 47 + i * 3 + (i - 1.5) * k * 0.5, y = 52 + o + k * 0.9;
      part(() => rect(x, y, 1, 2, rgb("#a8e4ff")), rgb("#2c64ac"));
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
return flamingo_curved_beak_16bit;
},
function(){
const hospital_bed_table_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }

  const WOOD = ramp("6e3a20 96562c bd7a3c dca056 f2c47a fde0a4");
  const WHITE = ramp("6c7098 9498bc bcc0dc dcdff0 f4f6ff ffffff");
  const DARK = ramp("181020 2c2238 463a58 706488");
  const art = (t) => {
    const lift = Math.round(7 * (1 - Math.cos(t / 48 * Math.PI * 2)) / 2);
    const ty = 24 - lift;
    const caster = (x, y) => {
      part(() => rect(x - 2, y, 5, 3, tube(x - 2, x + 2, WHITE)));
      part(() => oval(x, y + 5, 3, 3, ball(x, y + 5, 4, 4, DARK)));
      px(x, y + 5, WHITE[3]);
    };
    caster(17, 47);
    part(() => line(17, 48, 49, 46, WHITE[2], 4));
    caster(55, 45);
    part(() => line(52, 48, 56, 44, WHITE[2], 4));
    part(() => line(53, 49, 53, ty + 8, WHITE[2], 3));
    part(() => rect(50, 34, 8, 17, tube(50, 57, WHITE)));
    rect(51, 34, 6, 2, WHITE[5]); rect(50, 38, 8, 1, WHITE[1]);
    part(() => oval(59, 36, 2, 2, ball(59, 36, 3, 3, DARK)));
    part(() => rect(52, ty + 9, 5, 34 - ty - 9 + 1, tube(52, 56, WHITE)));
    for (let y = ty + 11; y < 33; y += 3) px(56, y, WHITE[0]);
    part(() => line(52, ty + 10, 24, ty + 10, WHITE[2], 3));
    part(() => line(10, 56, 55, 52, WHITE[3], 4));
    path([[11, 55], [40, 53]], WHITE[5]);
    caster(9, 55);
    caster(43, 55);
    part(() => poly([[11, ty - 8], [59, ty - 8], [64, ty + 4], [4, ty + 4]], (x, y) => {
      const g = Math.sin((y - ty) * 1.35 + Math.sin(x * 0.14) * 2.6) > 0.72 ? -0.17 : 0;
      return pick(WOOD, 0.75 - (x - 4) / 240 + g, x, y, 0.5);
    }));
    part(() => rect(4, ty + 5, 61, 4, htube(ty + 4, ty + 10, WOOD)));
    path([[12, ty - 7], [58, ty - 7]], WOOD[5]);
    rect(5, ty + 5, 59, 1, WOOD[5]);
    oval(23, ty - 1, 7, 2, WOOD[1]);
    part(() => rect(18, ty - 10, 10, 9, tube(18, 27, ramp("1c4c94 2c74c4 4ca8e8 84d0fc c4ecff"))));
    part(() => arc(29, ty - 6, 2.5, 2.5, -1.5, 1.5, rgb("#4ca8e8"), 1));
    part(() => oval(23, ty - 10, 5, 1, WHITE[4]));
    rect(20, ty - 10, 7, 1, rgb("#8c5828"));
    rect(20, ty - 7, 1, 4, W);
    for (let k = 0; k < 7; k++) {
      if ((k + Math.floor(t / 2)) % 6 > 3) continue;
      part(() => px(23 + Math.sin(k * 0.9 - t * Math.PI / 12) * 1.5, ty - 13 - k, WHITE[4]), WHITE[1]);
    }
    part(() => poly([[37, ty - 4], [50, ty - 4], [52, ty + 1], [36, ty + 1]], rgb("#54c0a0")));
    path([[39, ty - 3], [48, ty - 3]], rgb("#b8f4dc"));
    path([[44, ty - 3], [45, ty]], rgb("#2c7c70"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hospital_bed_table_16bit;
},
function(){
const mon_candle_wax_knight_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const WAX = ramp("8c7894 b49cac dcc4bc f0dfc8 fcf0da fffcf0");
  const FLAME = ramp("c0300c f06014 ff9420 ffc434 ffe878 fffce0");
  const WOOD = ramp("6e3a20 96562c bd7a3c dca056 f2c47a");
  const RED = ramp("6e0f22 a01a2c d02c34 f04c40 ff8c6c");
  const art = (t) => {
    const bob = Math.round((1 - wave(t, 24, Math.PI / 2)) * 0.8);
    const ready = pulse(t, 22, 26, 38, 44);
    const thrust = Math.round(ready * 5);
    const sway = wave(t, 16) * 2;
    part(() => oval(32, 60, 20, 3, WAX[2]), K);
    oval(27, 59, 9, 1, WAX[4]);
    for (const s of [-1, 1]) {
      part(() => oval(32 + s * 8, 57, 5, 3, ball(32 + s * 8, 57, 6, 4, WAX)));
    }
    part(() => poly([[23, 40 + bob], [41, 40 + bob], [45, 55], [19, 55]], tube(19, 45, WAX)));
    path([[21, 52], [43, 52]], RED[2], 2);
    part(() => poly([[29, 42 + bob], [35, 42 + bob], [35, 47 + bob], [32, 50 + bob], [29, 47 + bob]], tube(29, 35, RED)));
    px(31, 44 + bob, FLAME[4]); rect(31, 45 + bob, 3, 2, FLAME[3]);
    part(() => oval(32, 30 + bob, 17, 15, ball(32, 30 + bob, 18, 16, WAX)));
    part(() => oval(32, 18 + bob, 12, 3, WAX[4]), WAX[1]);
    for (const d of [[18, 7], [23, 4], [29, 6], [38, 3], [43, 8]]) {
      const len = d[1] + (d[0] === 29 ? Math.round(pulse(t, 0, 24, 24, 48) * 3) : 0);
      part(() => { rect(d[0], 19 + bob, 3, len, WAX[4]); oval(d[0] + 1, 19 + bob + len, 1, 1, WAX[4]); }, WAX[1]);
      px(d[0], 20 + bob, W);
    }
    part(() => poly([[20, 29 + bob], [44, 29 + bob], [42, 37 + bob], [35, 39 + bob], [32, 36 + bob], [29, 39 + bob], [22, 37 + bob]], rgb("#2c1830")));
    for (const x of [25, 37]) {
      if (t % 48 > 9 && t % 48 < 13) rect(x, 33 + bob, 3, 1, FLAME[3]);
      else { rect(x, 31 + bob, 3, 5, FLAME[3]); rect(x, 31 + bob, 2, 2, FLAME[5]); }
    }
    rect(21, 37 + bob, 2, 2, RED[4]); rect(42, 37 + bob, 2, 2, RED[4]);
    path([[19, 23 + bob], [23, 19 + bob]], W, 2);
    part(() => oval(32, 16 + bob, 2, 3, WAX[3]));
    path([[32, 14 + bob], [32, 12 + bob]], K);
    const fx = 32, fy = 10 + bob;
    part(() => {
      poly([[fx + sway * 1.6, fy - 8 - (t % 8 < 4 ? 0 : 1)], [fx + 4 + sway * 0.4, fy - 1], [fx - 4 + sway * 0.4, fy - 1]], FLAME[2]);
      oval(fx + sway * 0.2, fy, 4, 3, FLAME[2]);
    }, FLAME[0], 1);
    oval(fx + sway * 0.3, fy, 2, 2, FLAME[4]);
    path([[fx + sway, fy - 4], [fx + sway * 0.4, fy - 1]], FLAME[3], 2);
    oval(fx, fy + 1, 1, 1, FLAME[5]);
    part(() => oval(17, 45 + bob, 7, 8, ball(17, 45 + bob, 8, 9, WAX)));
    oval(17, 45 + bob, 4, 5, RED[2]); oval(16, 44 + bob, 2, 2, RED[3]);
    part(() => oval(17, 45 + bob, 1, 1, FLAME[3]), RED[0]);
    const sx = 49 + thrust * 0.6, top = 17 - thrust, lean = thrust * 0.9;
    part(() => line(sx - 1, 57 - thrust, sx + 3 + lean, top + 6, WOOD[2], 3));
    path([[sx - 1, 55 - thrust], [sx + 2 + lean, top + 8]], WOOD[4]);
    part(() => oval(sx + 4 + lean, top + 2, 3, 5, ball(sx + 4 + lean, top + 2, 4, 6, RED)));
    px(sx + 3 + lean, top - 1, W);
    part(() => oval(sx, 45 + bob - thrust * 0.5, 4, 4, ball(sx, 45 + bob - thrust * 0.5, 5, 5, WAX)));
    if (ready >= 1) {
      part(() => path([[57, 7], [60, 4]], FLAME[4], 1), FLAME[1]);
      part(() => path([[61, 15], [64, 14]], FLAME[4], 1), FLAME[1]);
    }
    star(9, 24, 3 * pulse(t, 30, 34, 37, 42), FLAME[4]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_candle_wax_knight_16bit;
},
function(){
const park_hammock_posts_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const WOOD = ramp("3c1c10 5c2e18 7e4422 a05e2e c07c40 dca05c f0c484");
  const STEEL = ramp("3c4468 5d6890 8893b6 b4c0dc e4f0ff ffffff");
  const GRASS = ramp("1c5c34 2c8440 48ac48 80d058 bcf080");
  const STONE = ramp("5c5470 807894 a8a0b8 ccc6da ece8f4");
  const art = (t) => {
    const swing = wave(t, 24) * 0.46;
    const post = (x0) => {
      part(() => oval(x0 + 5, 59, 9, 3, ball(x0 + 5, 59, 10, 4, STONE)));
      part(() => rect(x0, 9, 11, 50, (x, y) => {
        const u = (x - x0) / 10;
        const g = Math.sin(x * 2.1 + Math.sin(y * 0.17 + x0) * 2) > 0.75 ? -0.16 : 0;
        return pick(WOOD, 0.82 - u * 0.66 + g, x, y, 0.5);
      }));
      oval(x0 + 6, 42, 1, 2, WOOD[0]); px(x0 + 6, 42, WOOD[3]);
      part(() => oval(x0 + 5, 8, 6, 3, ball(x0 + 5, 8, 7, 4, WOOD)));
      arc(x0 + 5, 8, 3, 1.2, 0, 6.28, WOOD[2]);
      part(() => rect(x0 - 1, 13, 13, 5, htube(13, 17, STEEL)));
      part(() => rect(x0 - 1, 49, 13, 3, htube(49, 51, STEEL)));
      px(x0 + 2, 15, K); px(x0 + 8, 15, K);
      for (const g of [[-1, 0], [2, 1], [8, 1], [11, 0]]) {
        const x = x0 + g[0], s = Math.round(wave(t, 24, x * 0.4));
        part(() => { line(x, 62, x - 2 + s, 57 + g[1], GRASS[2]); line(x, 62, x + 1 + s, 56 + g[1], GRASS[3]); line(x + 1, 62, x + 3 + s, 58 + g[1], GRASS[1]); }, GRASS[0]);
      }
    };
    post(5);
    post(52);
    const hang = (hx, side, ph) => {
      const a = side * 0.08 + wave(t, 24, ph) * 0.36;
      const hy = 17;
      part(() => rect(side > 0 ? 13 : hx - 2, 13, side > 0 ? hx - 10 : 57 - hx, 4, htube(13, 16, STEEL)));
      part(() => line(side > 0 ? 14 : 53, 26, hx - side, 17, STEEL[2], 2));
      part(() => oval(hx, hy, 3, 3, ball(hx, hy, 4, 4, STEEL)));
      for (let i = 0; i < 2; i++) {
        const lx = hx + Math.sin(a) * (5 + i * 5), ly = hy + Math.cos(a) * (5 + i * 5);
        part(() => oval(lx, ly, i ? 1 : 2, 3, STEEL[3 + i]), K);
        px(lx, ly, K); px(lx, ly - 1, K);
      }
      const cx = Math.round(hx + Math.sin(a) * 18), cy = Math.round(hy + Math.cos(a) * 18);
      part(() => {
        for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) {
          const d = Math.hypot(x, y);
          if (d > 7.4 || d < 4.2) continue;
          px(cx + x, cy + y, (xx, yy) => {
            const lit = (-x * 0.55 - y * 0.75) / 7;
            return pick(STEEL, 0.55 + lit * 0.4 + (Math.abs(d - 5.8) < 0.9 ? 0.18 : -0.08), xx, yy, 0.5);
          });
        }
      });
      arc(cx, cy, 5.8, 5.8, 3.5, 4.4, W);
    };
    hang(26, 1, 0);
    hang(42, -1, Math.PI);
    star(33, 36, 4 * pulse(t, 2, 5, 8, 11), W, STEEL[0]);
    const lx = 34 + wave(t, 48) * 7, ly = 48 + wave(t, 24) * 3;
    part(() => poly([[lx - 3, ly], [lx, ly - 2], [lx + 3, ly - 1], [lx, ly + 2]], GRASS[3]), GRASS[0]);
    path([[lx - 2, ly], [lx + 1, ly - 1]], GRASS[4]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return park_hammock_posts_16bit;
},
function(){
const brick_aqueduct_channel_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const BRICK = ramp("4c1418 74201c 9c3022 bc442c d8603c ec8458");
  const STONE = ramp("4c4464 706886 9890a8 bcb6cc dcd8ea f6f4fc");
  const WATER = ramp("14387c 1c5cac 2884d4 44acec 80d4fc c8f4ff");
  const MOSS = ramp("1c5c34 2c8440 48ac48 90d860");
  const art = (t) => {
    const arches = [19, 49];
    part(() => {
      for (let y = 29; y <= 61; y++) for (let x = 5; x <= 62; x++) {
        const hole = arches.some(c => y >= 46 ? Math.abs(x - c) <= 10 : Math.hypot(x - c, y - 46) <= 10);
        if (hole) continue;
        const ring = arches.find(c => y >= 46 ? Math.abs(x - c) <= 14 && y === 46 : Math.hypot(x - c, y - 46) <= 14.2);
        let col;
        if (ring !== undefined && y <= 46) {
          const a = Math.atan2(y - 46, x - ring);
          const seg = Math.floor((a + Math.PI) / (Math.PI / 9));
          const frac = ((a + Math.PI) / (Math.PI / 9)) % 1;
          col = frac < 0.16 ? BRICK[0] : BRICK[seg % 2 ? 4 : 3];
          if (Math.hypot(x - ring, y - 46) > 13.2) col = BRICK[1];
          else if (Math.hypot(x - ring, y - 46) < 11.2) col = BRICK[5];
        } else {
          const row = Math.floor((y - 29) / 4), ox = (x + (row & 1) * 4) % 8;
          if ((y - 29) % 4 === 3 || ox === 0) col = rgb("#e4c4a4");
          else col = BRICK[Math.max(0, 3 - (x > 56 ? 1 : 0) + ((y - 29) % 4 === 0 ? 1 : 0) - ((row * 5 + Math.floor((x + (row & 1) * 4) / 8) * 3) % 7 === 0 ? 1 : 0))];
        }
        px(x, y, col);
      }
    });
    for (const c of arches) {
      arc(c, 46, 10, 10, 3.14, 4.6, BRICK[0], 2);
      part(() => rect(c - 15, 46, 5, 3, htube(46, 48, STONE)));
      part(() => rect(c + 10, 46, 5, 3, htube(46, 48, STONE)));
    }
    part(() => rect(4, 24, 60, 7, (x, y) => {
      if ((x + 3) % 12 === 0 || y === 30) return STONE[1];
      return pick(STONE, y === 24 ? 0.95 : 0.6 - (y - 24) / 30 - (x % 12) / 80, x, y, 0.6);
    }));
    part(() => poly([[10, 11], [58, 11], [64, 23], [4, 23]], STONE[3]));
    const flow = (x, y) => {
      const w = Math.sin((x - t + y * 2.3) * Math.PI / 6) + Math.sin((x - t * 0.5) * Math.PI / 12 + y);
      let l = 0.38 + (y - 14) / 28 + w * 0.12;
      if (y < 16) l = 0.18;
      return pick(WATER, l, x, y, 0.7);
    };
    part(() => poly([[13, 14], [55, 14], [59, 22], [9, 22]], flow), STONE[1]);
    path([[11, 11], [57, 11]], STONE[5]);
    for (let i = 0; i < 6; i++) {
      const x = 12 + (i * 9 + t) % 48, y = 16 + (i * 5) % 6;
      if (x > 52) continue;
      rect(x, y, 3, 1, WATER[5]); px(x + 1, y, W);
    }
    const spark = (t % 12) / 12;
    part(() => {
      rect(3, 20, 5, 3, WATER[3]);
      for (let y = 22; y <= 57; y++) {
        const x = 3 + Math.round(Math.sin(y * 0.4 - t * Math.PI / 6) * 0.6);
        px(x, y, WATER[(y - t) % 8 < 3 ? 5 : 3]);
        px(x + 1, y, WATER[(y - t + 4) % 8 < 3 ? 4 : 2]);
        px(x + 2, y, WATER[2]);
      }
    }, WATER[0]);
    part(() => oval(6, 60, 4 + spark * 1.5, 2, WATER[4]), WATER[0]);
    rect(5, 59, 2, 1, W);
    px(10, 57 - spark * 3, WATER[4]); px(2, 56 - spark * 2, WATER[4]);
    for (const m of [[14, 30, 3], [34, 32, 4], [57, 30, 2], [33, 59, 3], [61, 59, 2]]) {
      part(() => { oval(m[0], m[1], m[2], 1, MOSS[2]); px(m[0] - 1, m[1] - 1, MOSS[3]); px(m[0] + 1, m[1] + 2, MOSS[1]); }, MOSS[0]);
    }
    star(30, 17, 3 * pulse(t, 8, 12, 14, 20), W, WATER[1]);
    star(47, 19, 3 * pulse(t, 30, 34, 36, 42), W, WATER[1]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brick_aqueduct_channel_16bit;
},
function(){
const bg_saffron_purple_field_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SKY = ramp("8c80c4 a898d4 c8b0e0 e8c8e4 fcdcdc ffeccc");
  const HILL = ramp("5c5490 746cac 908ac4 b0a8d8");
  const SOIL = ramp("3c2830 5c3c38 7c5444 9c7050");
  const LEAF = ramp("1c4c3c 2c7048 4c9854 80bc64");
  const PETAL = ramp("40207c 5c34a8 8050d0 a878ec cca8fc ecd8ff");
  const art = (t) => {
    const inside = (x, y) => {
      const dx = Math.max(0, 8 - x, x - 60), dy = Math.max(0, 11 - y, y - 57);
      return dx * dx + dy * dy <= 20;
    };
    const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (inside(x, y)) px(x, y, c); };
    const fill = (x0, x1, y0, y1, fn) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) px(x, y, fn);
    };
    part(() => {
      fill(4, 64, 7, 61, (x, y) => pick(SKY, (y - 7) / 22, x, y, 0.9));
      for (let x = 4; x <= 64; x++) {
        const h = Math.round(20 + Math.sin(x * 0.11 + 1) * 3.5 + Math.sin(x * 0.29) * 1.2);
        for (let y = h; y <= 33; y++) dot(x, y, y === h ? HILL[3] : HILL[2]);
        const g = Math.round(26 + Math.sin(x * 0.09 - 1.4) * 3 + Math.sin(x * 0.4) * 0.8);
        for (let y = g; y <= 33; y++) dot(x, y, y === g ? HILL[2] : HILL[1]);
      }
      const bands = [[30, 36, 0.05], [39, 47, -0.04], [50, 61, 0.07]];
      bands.forEach((b, i) => {
        for (let x = 4; x <= 64; x++) {
          const top = b[0] + Math.round((x - 34) * b[2]);
          for (let y = top; y <= 61; y++) {
            const d = y - top;
            dot(x, y, d === 0 ? LEAF[3] : d === 1 ? LEAF[2] : d < 6 || i === 2 ? (Math.sin(x * 1.7 + y * 2.9) > 0.4 ? LEAF[1] : SOIL[2 + (i > 1 ? 0 : 1) - (d > 3 ? 1 : 0)]) : SOIL[0]);
          }
        }
        if (i < 2) for (let x = 4; x <= 64; x++) {
          const next = bands[i + 1][0] + Math.round((x - 34) * bands[i + 1][2]);
          dot(x, next - 2, (x + i) % 5 < 2 ? STONE() : SOIL[1]);
          dot(x, next - 1, x % 5 === 0 ? SOIL[0] : SOIL[1]);
        }
      });
    }, K, 1);
    function STONE() { return SOIL[3]; }
    part(() => oval(47, 17, 4, 4, ball(47, 17, 6, 6, ramp("ffc8a0 ffe4b0 fff6d8"))), SKY[4]);
    const mist = (cy, amp, ph, speed, c, c2) => {
      for (let x = 4; x <= 64; x++) {
        const k = (x - t * speed + ph) * Math.PI / 24;
        const thick = 1.6 + Math.sin(k) * 1.8;
        const mid = cy + Math.sin(k * 2) * 1.2;
        for (let y = Math.ceil(mid - thick); y <= mid + thick; y++) {
          if (Math.abs(y - mid) < thick - 1) dot(x, y, c);
          else if ((x + y) & 1) dot(x, y, c2);
        }
      }
    };
    mist(26, 1, 0, 1, rgb("#f4e4f8"), rgb("#d8c4e8"));
    const flower = (x, y, s, ph) => {
      const sw = Math.round(wave(t, 24, ph));
      part(() => {
        dot(x, y, LEAF[2]); dot(x, y - 1, LEAF[2]);
        line(x, y, x - 3, y - 2 - s, LEAF[3]);
        line(x, y, x + 3, y - 1 - s, LEAF[2]);
      }, LEAF[0]);
      const cx = x + sw, cy = y - 3 - s;
      if (s === 0) {
        part(() => { dot(cx - 1, cy, PETAL[3]); dot(cx, cy - 1, PETAL[4]); dot(cx + 1, cy, PETAL[2]); dot(cx, cy, PETAL[3]); dot(cx, cy + 1, PETAL[1]); }, PETAL[0]);
        dot(cx, cy - 2, rgb("#ff4830"));
        return;
      }
      const r = s + 1;
      part(() => {
        poly([[cx - r - 1, cy - r + 1], [cx - 1, cy - r + 2], [cx, cy + 2], [cx - r, cy + 1]], PETAL[3]);
        poly([[cx + r + 1, cy - r + 1], [cx + 1, cy - r + 2], [cx, cy + 2], [cx + r, cy + 1]], PETAL[2]);
        poly([[cx - 2, cy - r], [cx, cy - r - 2], [cx + 2, cy - r], [cx + 1, cy + 1], [cx - 1, cy + 1]], PETAL[4]);
      }, PETAL[0]);
      dot(cx - r, cy - r + 2, PETAL[5]); dot(cx, cy - r - 1, PETAL[5]);
      dot(cx, cy - 1, rgb("#ffc830"));
      dot(cx, cy, rgb("#e82820")); dot(cx - 1, cy - 2, rgb("#ff4830")); dot(cx + 1, cy - 2, rgb("#ff4830"));
      if (s > 1) { dot(cx + 1, cy - 3, rgb("#e82820")); dot(cx - 2, cy - 3, rgb("#e82820")); }
    };
    [11, 18, 25, 32, 39, 46, 53, 59].forEach((x, i) => flower(x, 36 + Math.round((x - 34) * 0.05) - (i & 1), 0, i));
    mist(37, 1, 24, 1, rgb("#ece0f8"), rgb("#c8b4e4"));
    [13, 24, 35, 46, 56].forEach((x, i) => flower(x, 47 - Math.round((x - 34) * 0.04), 1, i * 1.9 + 1));
    [14, 31, 49].forEach((x, i) => flower(x, 58 + Math.round((x - 34) * 0.07), 3, i * 2.3));
    [23, 41, 57].forEach((x, i) => flower(x, 57 + (i & 1), 1, i * 1.3 + 2));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_saffron_purple_field_16bit;
},
function(){
const animal_bearded_reedling_16bit = (() => {
  const N = 76, O = 4;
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
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const CINN = ramp("5c2410 843814 ac5018 d06c20 ec8c30 fcac4c ffcc7c");
  const BLUE = ramp("46506c 64728c 8494ac a4b6c8 c4d6e2 e4f0f4");
  const CREAM = ramp("b49080 d8b8a0 f4dcc4 fff0e0 fffcf4");
  const BLK = ramp("120a18 241a2e 40324a");
  const REED = ramp("6c5018 9c7c28 c8a840 e8d068 fcec9c");
  const art = (t) => {
    const tilt = wave(t, 48) * 0.3;
    const puff = pulse(t, 8, 14, 18, 24) + pulse(t, 32, 38, 42, 48);
    part(() => path([[58, 63], [55, 40], [57, 20]], REED[2], 3));
    path([[57, 60], [54, 40], [56, 22]], REED[4]);
    for (let i = 0; i < 6; i++) {
      const s = Math.round(wave(t, 24, i));
      part(() => oval(57 + (i % 2 ? 3 : -2) + s, 8 + i * 3, 2, 3, ball(57 + (i % 2 ? 3 : -2) + s, 8 + i * 3, 3, 4, CINN)), CINN[0]);
    }
    part(() => path([[55, 42], [61, 32], [64, 33]], REED[1], 2), REED[0]);
    part(() => poly([[40, 42], [50, 46], [57, 60], [52, 62], [40, 52]], (x, y) => pick(CINN, 0.75 - (x - 40) / 30, x, y, 0.5)));
    path([[44, 47], [54, 60]], CINN[1]); path([[45, 46], [52, 52]], CINN[5]);
    part(() => path([[4, 57], [30, 55], [62, 52]], REED[2], 4));
    path([[5, 56], [30, 54], [56, 52]], REED[4]);
    path([[8, 60], [30, 58], [56, 55]], REED[1]);
    const rx = 18 + puff * 2, ry = 15 + puff * 1.3;
    part(() => oval(30, 39, rx, ry, ball(30, 39, rx + 1, ry + 1, CINN)), K);
    oval(24, 43, 9 + puff, 8, ball(22, 40, 14, 13, CREAM));
    for (let i = 0; i < 7; i++) {
      const a = 0.4 + i * 0.38;
      const x = 30 + Math.cos(a) * rx, y = 39 + Math.sin(a) * ry;
      if (puff > 0.4) path([[x, y], [x + Math.cos(a) * 2, y + Math.sin(a) * 2]], CINN[2]);
    }
    part(() => poly([[33, 33], [43, 34], [50, 42], [51, 49], [41, 47], [34, 42]], (x, y) => pick(CINN, 0.6 - (y - 33) / 40, x, y, 0.5)), CINN[0]);
    path([[36, 39], [42, 43], [50, 47]], BLK[0], 2);
    path([[37, 37], [44, 40], [49, 44]], W);
    path([[36, 43], [42, 46], [48, 49]], CREAM[3]);
    for (const f of [23, 35]) {
      part(() => { rect(f, 52, 2, 3, BLK[2]); path([[f - 2, 56], [f, 55], [f + 3, 56]], BLK[2]); });
    }
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const R = (x, y) => [30 + (x - 30) * cs - (y - 36) * sn, 36 + (x - 30) * sn + (y - 36) * cs];
    const hc = R(29, 23);
    part(() => oval(hc[0], hc[1], 15, 14, (x, y) => {
      const dx = x - hc[0], dy = y - hc[1];
      const ly = -dx * sn + dy * cs;
      const l = 0.62 - dx / 40 - dy / 34;
      return pick(ly > 9 ? CREAM : BLUE, l + (ly > 9 ? 0.25 : 0), x, y, 0.6);
    }), K);
    path([R(20, 13), R(24, 11), R(30, 10)], BLUE[5], 2);
    path([R(31, 9), R(34, 6)], BLUE[3], 2);
    for (const s of [-1, 1]) {
      const e = R(29 + s * 7, 21);
      part(() => poly([R(29 + s * 5, 21), R(29 + s * 9, 20), R(29 + s * 11, 28), R(29 + s * 12, 37), R(29 + s * 9, 34), R(29 + s * 6, 27)], (x, y) => BLK[y < e[1] + 4 ? 1 : 0]), BLK[2]);
      path([R(29 + s * 7, 24), R(29 + s * 9, 30)], BLK[2]);
      if (t >= 22 && t < 25) path([R(29 + s * 5, 21), R(29 + s * 9, 21)], CINN[6], 1);
      else {
        part(() => oval(e[0], e[1], 3, 3, rgb("#ffb820")), BLK[0]);
        oval(e[0], e[1], 1, 2, BLK[0]);
        px(e[0] - 1, e[1] - 1, W);
      }
    }
    part(() => poly([R(26, 23), R(29, 22), R(32, 23), R(29, 30)], (x, y) => pick(ramp("a85c08 e89010 ffc028 ffe878"), 0.85 - (y - hc[1]) / 12, x, y, 0.3)), K);
    path([R(27, 25), R(31, 25)], rgb("#a85c08"));
    const b1 = R(18, 29), b2 = R(40, 29);
    rect(b1[0] - 1, b1[1], 3, 2, rgb("#ffa0a0")); rect(b2[0] - 1, b2[1], 3, 2, rgb("#ffa0a0"));
    star(9, 16, 3 * pulse(t, 12, 16, 19, 24), REED[4]);
    star(12, 35, 2 * pulse(t, 36, 40, 43, 48), REED[4]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_bearded_reedling_16bit;
}
]);
