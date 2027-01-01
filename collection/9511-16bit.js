window.pixelBatch("9511-16bit",[
function(){
const gui_trophy_rank_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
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
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function shine(s, from, to) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const d = x + (y - 34) * 0.5 - s;
        if (d > -2 && d < 1.5 && from.includes(cur[y * N + x])) cur[y * N + x] = to;
      }
    }
  }
  const GOLD = R(["#6e3410", "#a85a14", "#d8861c", "#f4b02a", "#ffd648", "#fff4b0"]);
  const WOOD = R(["#35182c", "#5a2a3a", "#804048", "#aa6256"]);
  const RED = R(["#85142e", "#d02c40", "#ff7c70"]);
  const RIM = C("#7a3c10");

  function art(t) {
    const hop = t >= 30 && t < 36 ? [1, 2, 3, 3, 2, 1][t - 30] : 0;
    const d = -hop;
    const width = v => (v <= 21 ? 17 : 17 * Math.sqrt(Math.max(0, 1 - ((v - 21) / 17.4) ** 2)));

    part(() => {
      for (const side of [-1, 1]) {
        const hx = 34 + side * 17;
        area(hx - 11, 13 + d, hx + 11, 36 + d, (x, y) => {
          const u = (x - hx) / 10, v = (y - 23 - d) / 10.5, r = Math.hypot(u, v);
          if (r > 1 || r < 0.5 || (x - 34) * side < 14) return 0;
          return pick(GOLD, r > 0.84 ? (v < 0 ? 0.85 : 0.3) : r < 0.66 ? 0.2 : 0.62 - v * 0.2);
        });
      }
    }, K, 2);

    part(() => {
      rect(31, 37 + d, 7, 9, x => pick(GOLD, x < 33 ? 0.86 : x < 36 ? 0.55 : 0.22));
      oval(34, 41 + d, 6, 2.5, ball(32, 40 + d, 8, 4, GOLD));
    });
    part(() => poly([[30, 44 + d], [38, 44 + d], [43, 49 + d], [43, 51 + d], [25, 51 + d], [25, 49 + d]], (x, y) => {
      if (y >= 50 + d) return x < 34 ? GOLD[2] : GOLD[1];
      return pick(GOLD, 0.95 - (x - 25) / 20 * 0.7);
    }));

    part(() => area(15, 14 + d, 53, 38 + d, (x, y) => {
      const v = y - d, w = width(v), u = (x - 34) / w;
      if (Math.abs(u) > 1.01) return 0;
      let l = 0.22 + 0.62 * Math.max(0, Math.cos((u + 0.4) * 1.3));
      if (u > -0.7 && u < -0.46) l = 0.99;
      if (u > 0.46 && u < 0.68) l = 0.24;
      if (u > 0.82) l = 0.55;
      if (v > 33) l -= 0.14;
      if (v === 19) l = 0.2;
      if (v === 20 && u < 0.3) l = 0.99;
      return pick(GOLD, l);
    }), K, 2);

    part(() => oval(34, 14 + d, 18, 4, (x, y) => (x < 40 ? GOLD[5] : y < 14 + d ? GOLD[4] : GOLD[2])));
    oval(34, 14 + d, 15, 2.2, (x, y) => (y < 14 + d ? GOLD[0] : x < 30 ? GOLD[1] : GOLD[2]));

    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.4 : 7.5;
      pts.push([34 + Math.cos(a) * r, 28 + d + Math.sin(a) * r]);
    }
    part(() => {
      poly(pts, RED[1]);
      for (let i = 0; i < 10; i += 2) poly([[34, 28 + d], pts[i], pts[(i + 9) % 10]], RED[2]);
      px(34, 28 + d, W);
    }, GOLD[0]);

    part(() => {
      poly([[23, 51 + d], [45, 51 + d], [48, 60 + d], [20, 60 + d]], (x, y) => {
        if (y <= 52 + d) return WOOD[3];
        return x < 29 ? WOOD[2] : x < 42 ? WOOD[1] : WOOD[0];
      });
      rect(20, 59 + d, 29, 2, WOOD[0]);
    }, K, 1);
    rect(27, 54 + d, 15, 5, GOLD[3]);
    rect(27, 54 + d, 15, 1, GOLD[5]);
    rect(27, 58 + d, 15, 1, GOLD[1]);
    for (const x of [29, 34, 39]) { px(x, 56 + d, GOLD[0]); px(x, 55 + d, GOLD[5]); }

    const s = (t + 40) % 48;
    if (s < 14) shine(10 + s * 4, [GOLD[1], GOLD[2], GOLD[3], GOLD[4]], GOLD[5]);
    const stars = [[11, 41, 0, 0], [57, 8, 1, 2.1], [57, 45, 0, 4.2]];
    for (const [x, y, big, ph] of stars) {
      spark(x, y, 2 + big + (1.8 + big * 0.5) * Math.sin(t / 24 * Math.PI * 2 + ph), GOLD[4], RIM);
    }
    if (s >= 4 && s < 12) spark(23, 17 + d, [1, 2, 3, 4, 3, 2, 2, 1][s - 4], GOLD[5], RIM);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_trophy_rank_16bit;
},
function(){
const gui_book_encyclopedia_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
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
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function bayer(x, y) {
    return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const BLUE = R(["#141a50", "#1e2c7c", "#2a46a8", "#3c66d0", "#6894ec", "#a8ccff"]);
  const GOLD = R(["#7a3c10", "#c87c18", "#f4b02a", "#ffd648", "#fff1a4"]);
  const PAGE = R(["#a88c70", "#d4bc98", "#f2e4c4", "#fffaea"]);
  const TAPE = R(["#8c94bc", "#c8d0ec", "#ffffff"]);
  const LIGHT = R(["#ffd648", "#fff1a4"]);

  function art(t) {
    const o = 0.5 - 0.5 * Math.cos((t + 8) / 48 * Math.PI * 2);
    const sway = Math.sin(t / 24 * Math.PI * 2);

    part(() => poly([[15, 13], [54, 13], [57, 16], [57, 55], [55, 57], [16, 57], [13, 54]], (x, y) => (x > 54 || y > 55 ? BLUE[1] : BLUE[2])), K, 1);
    part(() => {
      rect(15, 11, 40, 43, (x, y) => {
        if (y > 49) return y % 2 ? PAGE[1] : x > 50 ? PAGE[1] : PAGE[3];
        if (x > 46) return x % 2 ? PAGE[1] : PAGE[3];
        return PAGE[2];
      });
      rect(15, 53, 40, 1, PAGE[0]);
      rect(54, 11, 1, 43, PAGE[0]);
    }, K, 1);
    if (o > 0.25) {
      const w = Math.round(9 * o);
      rect(52 - w, 11, w, 38, (x, y) => (bayer(x, y) < (x - (52 - w)) / (w || 1) ? LIGHT[1] : LIGHT[0]));
    }

    const ribbon = y => Math.round(sway * Math.max(0, y - 52) / 5);
    part(() => {
      for (let y = 50; y <= 63; y++) {
        for (let x = 36; x <= 44; x++) {
          if (y > 59 && Math.abs(x - 40) < y - 59) continue;
          px(x + ribbon(y), y, x < 39 ? TAPE[2] : x < 43 ? TAPE[1] : TAPE[0]);
        }
      }
    }, K, 1);

    const sx = 1 - 0.2 * o, lift = 4 * o;
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 9.2;
      star.push([22.5 + Math.cos(a) * r, 21 + Math.sin(a) * r]);
    }
    part(() => area(11, 3, 53, 56, (x, y) => {
      const u = (x - 11) / sx, v = y - 9 + u / 40 * lift;
      if (u < 0 || u > 40 || v < 0 || v > 43) return 0;
      if (u > 37.5 && Math.max(0, u - 37.5) ** 2 + Math.max(0, 2.5 - v, v - 40.5) ** 2 > 7.5) return 0;
      if (u < 7) {
        if ((v > 5 && v < 8.5) || (v > 34.5 && v < 38)) return u < 2.5 ? GOLD[4] : u < 5 ? GOLD[2] : GOLD[1];
        return u < 1.2 ? BLUE[2] : u < 3 ? BLUE[3] : u < 5 ? BLUE[1] : BLUE[0];
      }
      if (u < 8.4) return BLUE[4];
      if (u > 30 && (40 - u) + v < 9) return (40 - u) + v < 7.6 ? (v < 2 ? GOLD[4] : GOLD[2]) : GOLD[0];
      if (u > 30 && (40 - u) + (43 - v) < 9) return (40 - u) + (43 - v) < 7.6 ? GOLD[2] : GOLD[0];
      let inside = false;
      for (let i = 0, j = 9; i < 10; j = i++) {
        const a = star[i], b = star[j];
        if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      const du = u - 22.5, dv = v - 21, r = Math.hypot(du, dv);
      if (inside) {
        let k = (Math.atan2(dv, du) + Math.PI / 2) / (Math.PI / 5);
        k = Math.floor((k + 20) % 10);
        const lit = k % 2 === 0;
        if (r < 1.5) return GOLD[4];
        return lit ? (du + dv < 2 ? GOLD[3] : GOLD[2]) : (du + dv < 2 ? GOLD[4] : GOLD[3]);
      }
      if (r > 11.2 && r < 13) return du + dv < 0 ? GOLD[3] : GOLD[1];
      if (r >= 9 && r <= 11.2) return BLUE[1];
      const bu = Math.min(u - 10.5, 36 - u), bv = Math.min(v - 3, 40 - v);
      if (Math.min(bu, bv) >= 0 && Math.min(bu, bv) < 1.2) return v < 22 ? GOLD[2] : GOLD[1];
      if (v < 1.4) return BLUE[4];
      if (v > 41.5 || u > 38.5) return BLUE[1];
      return pick(BLUE, 0.68 - (u - 8) / 110 - v / 150);
    }), K, 2);

    const tw = (t + 34) % 48;
    if (tw < 12) spark(11 + 27 * sx, 9 + 16 - 27 / 40 * lift, [1, 2, 3, 4, 5, 4, 4, 3, 2, 2, 1, 1][tw], GOLD[4], GOLD[0]);
    spark(58, 10, 2.8 * Math.sin(t / 24 * Math.PI * 2), GOLD[3], GOLD[0]);
    spark(9, 59, 2.6 * Math.sin(t / 24 * Math.PI * 2 + Math.PI), GOLD[3], GOLD[0]);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_book_encyclopedia_16bit;
},
function(){
const gui_chat_guild_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const BLUE = R(["#1c2c80", "#2a52bc", "#3c7ce4", "#5aa4fa", "#8ccaff", "#d4f0ff"]);
  const YELL = R(["#8a4408", "#d8861a", "#f8b424", "#ffd438", "#ffe870", "#fff8c8"]);
  const INK = C("#7a3808");

  function art(t) {
    const bubble = (cx, cy, hw, hh, side, ramp, time, dotA, dotB, dotEdge) => {
      const on = time < 18;
      const w = on ? Math.sin(time / 18 * Math.PI * 3) * (1 - time / 18) : 0;
      const hop = time < 9 ? Math.round(3 * Math.sin(Math.PI * time / 9)) : 0;
      const a = hw * (1 + 0.14 * w), b = hh * (1 - 0.14 * w);
      const y0 = cy - hop + (hh - b) / 2;
      const tail = [
        [cx + side * a * 0.62, y0 + b - 4],
        [cx + side * a * 0.78, y0 + b + 7],
        [cx + side * a * 0.12, y0 + b - 2]
      ];
      const shade = (x, y) => {
        const u = (x - cx) / a, v = (y - y0) / b;
        const m = u * u * u * u + v * v * v * v;
        if (m > 0.62 && v > 0.45 && u > -0.75) return ramp[1];
        if (m > 0.6 && v < -0.5 && u < 0.6) return ramp[4];
        if (m > 0.7 && u < -0.7) return ramp[3];
        return v < -0.15 ? ramp[3] : v < 0.45 ? ramp[2] : ramp[2];
      };
      part(() => {
        poly(tail, ramp[1]);
        area(cx - a, y0 - b, cx + a, y0 + b, (x, y) => {
          const u = (x - cx) / a, v = (y - y0) / b;
          return u * u * u * u + v * v * v * v <= 1.04 ? shade(x, y) : 0;
        });
      }, K, 2);
      line(cx - a * 0.72, y0 - b * 0.6, cx - a * 0.42, y0 - b * 0.74, ramp[5]);
      line(cx - a * 0.72, y0 - b * 0.6 + 1, cx - a * 0.6, y0 - b * 0.66 + 1, W);
      for (let i = 0; i < 3; i++) {
        const k = (t * 1 + 24 - i * 3) % 16;
        const jump = k < 6 ? [1, 2, 3, 3, 2, 1][k] : 0;
        const x = cx + (i - 1) * 9, y = y0 + 1 - jump;
        part(() => oval(x, y, 2.6, 2.6, ball(x - 0.5, y - 0.5, 3.6, 3.6, [dotA, dotB, dotB, dotB])), dotEdge);
      }
      if (on && time < 12) {
        const r = 1.5 + time / 8;
        for (const [ox, oy] of [[1, -0.15], [0.75, -0.75], [0.15, -1]]) {
          const x = cx + side * (a - 5), y = y0 - b + 1;
          line(x + side * ox * r, y + oy * r, x + side * ox * (r + 2), y + oy * (r + 2), ramp[1]);
        }
      }
    };
    bubble(27, 24, 17, 12.5, -1, BLUE, t, BLUE[4], W, BLUE[0]);
    bubble(41, 42, 16.5, 13, 1, YELL, (t + 24) % 48, INK, YELL[1], YELL[0]);
    spark(56, 14, 2.8 * Math.sin(t / 24 * Math.PI * 2), YELL[3], YELL[0]);
    spark(11, 53, 2.8 * Math.sin(t / 24 * Math.PI * 2 + Math.PI), BLUE[4], BLUE[0]);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_chat_guild_16bit;
},
function(){
const gui_settings_gear_ui_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const SILVER = R(["#3a4064", "#5c6890", "#8590b6", "#adb9da", "#d4def4", "#ffffff"]);
  const GOLD = R(["#7a3c10", "#b86c14", "#e8a022", "#ffc834", "#ffe566", "#fff8c4"]);

  function art(t) {
    const TAU = Math.PI * 2;
    const gear = (cx, cy, Ro, Rr, teeth, hole, holes, holeR, holeD, angle, ramp) => {
      part(() => area(cx - Ro, cy - Ro, cx + Ro, cy + Ro, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r > Ro + 0.3 || r < hole) return 0;
        const th = Math.atan2(dy, dx) - angle;
        const k = th * teeth / TAU, off = Math.abs(k - Math.round(k));
        const edge = off < 0.2 ? Ro : off > 0.33 ? Rr : Ro - (Ro - Rr) * (off - 0.2) / 0.13;
        if (r > edge + 0.3) return 0;
        const m = th * holes / TAU, gap = (m - Math.round(m)) * TAU / holes;
        const hd = Math.hypot(r * Math.cos(gap) - holeD, r * Math.sin(gap));
        if (hd < holeR) return 0;
        const facing = -(dx * 0.6 + dy * 0.8) / (r || 1);
        let l = 0.6 - (dx * 0.6 + dy * 0.8) / Ro * 0.22;
        if (r > edge - 1.8) l = 0.62 + facing * 0.45;
        else if (r < hole + 1.6) l = 0.5 - facing * 0.42;
        else if (r < hole + 3.4) l = 0.66 + facing * 0.34;
        else if (r < hole + 4.4) l = 0.3;
        else if (hd < holeR + 1.4) {
          const nx = (r * Math.cos(gap) - holeD) / hd, ny = r * Math.sin(gap) / hd;
          const na = Math.atan2(ny, nx) + Math.atan2(dy, dx) - gap;
          l = 0.55 + 0.4 * (Math.cos(na) * 0.6 + Math.sin(na) * 0.8);
        } else if (r > Rr - 3.2 && r <= Rr - 2.2) l = 0.34;
        return pick(ramp, l);
      }), K, 2);
    };
    const phi = -Math.PI / 4;
    const spin = t / 48 * TAU * 0.4;
    gear(26, 40, 21, 16.2, 10, 4.6, 5, 3.3, 11.2, phi + spin, SILVER);
    gear(47.5, 18.5, 13.4, 9.2, 6, 3, 3, 0, 0, Math.PI * 7 / 12 - spin * 10 / 6, GOLD);
    for (let i = 0; i < 3; i++) {
      const a = Math.PI * 7 / 12 - spin * 10 / 6 + i * TAU / 3 + TAU / 6;
      const x = 47.5 + Math.cos(a) * 6.8, y = 18.5 + Math.sin(a) * 6.8;
      oval(x, y, 1, 1, GOLD[1]);
      px(x, y + 1, GOLD[5]);
    }
    const g = (t + 30) % 48;
    if (g < 12) spark(16, 27, [1, 2, 3, 4, 5, 4, 3, 3, 2, 2, 1, 1][g], SILVER[4], SILVER[0]);
    spark(57, 49, 3 * Math.sin(t / 24 * Math.PI * 2), GOLD[4], GOLD[0]);
    spark(12, 11, 2.6 * Math.sin(t / 24 * Math.PI * 2 + Math.PI), SILVER[4], SILVER[0]);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_settings_gear_ui_16bit;
},
function(){
const gui_pause_button_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function shine(s, from, to) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const d = x + (y - 34) * 0.5 - s;
        if (d > -2 && d < 1.5 && from.includes(cur[y * N + x])) cur[y * N + x] = to;
      }
    }
  }
  const BLUE = R(["#101c58", "#1a3090", "#2450c4", "#2f74e8", "#4c9cfa", "#86c8ff", "#d0efff"]);
  const BAR = R(["#94b4ee", "#c4dcff", "#ecf5ff", "#ffffff"]);
  const GLINT = C("#fff29a");

  function art(t) {
    const q = t - 24;
    const w = q >= 0 && q < 18 ? Math.sin(q / 18 * Math.PI * 4) * (1 - q / 18) : 0;
    const rx = 24.5 * (1 + 0.09 * w), ry = 24 * (1 - 0.05 * w) + (w > 0 ? 1.2 * w : 0);
    const cy = 33;

    part(() => {
      oval(34, cy + 4, rx, ry, (x, y) => (x < 24 ? BLUE[1] : x < 46 ? BLUE[1] : BLUE[0]));
      oval(34, cy, rx, ry, (x, y) => {
        const u = (x - 34) / rx, v = (y - cy) / ry;
        return pick(BLUE, 0.52 - u * 0.26 - v * 0.42);
      });
    }, K, 2);
    const ix = rx - 4.5, iy = ry - 4.5;
    oval(34, cy, ix + 1.2, iy + 1.2, (x, y) => ((x - 34) * 0.6 + (y - cy) < 0 ? BLUE[1] : BLUE[5]));
    oval(34, cy, ix, iy, (x, y) => {
      const u = (x - 34) / ix, v = (y - cy) / iy;
      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.8 - v * v * 0.8));
      return pick(BLUE, 0.2 + 0.42 * z - u * 0.14 - v * 0.24);
    });
    area(34 - ix, cy - iy, 34 + ix, cy + iy, (x, y) => {
      const u = (x - 34) / ix, v = (y - cy) / iy, r = Math.hypot(u, v), a = Math.atan2(v, u);
      if (r > 0.72 && r < 0.89 && a > -2.75 && a < -1.75) return a > -2.5 && a < -2.05 && r < 0.84 ? BLUE[6] : BLUE[5];
      if (r > 0.76 && r < 0.88 && a > 0.55 && a < 1.25) return BLUE[4];
      return 0;
    });

    const bw = 7, bh = Math.round(23 * (1 - 0.1 * w)), top = cy - Math.floor(bh / 2);
    const gap = Math.round(3.5 + 2 * w);
    const bars = [34 - gap - bw + 1, 34 + gap];
    for (const x of bars) {
      for (let j = 0; j < bh; j++) {
        for (let i = 0; i < bw; i++) {
          if ((i === 0 || i === bw - 1) && (j === 0 || j === bh - 1)) continue;
          px(x + i + 2, top + j + 2, BLUE[1]);
        }
      }
    }
    for (const x of bars) {
      part(() => {
        for (let j = 0; j < bh; j++) {
          for (let i = 0; i < bw; i++) {
            if ((i === 0 || i === bw - 1) && (j === 0 || j === bh - 1)) continue;
            let c = j > bh - 4 ? BAR[1] : BAR[2];
            if (i === 1 && j > 1 && j < bh - 3) c = BAR[3];
            if (i >= bw - 2) c = BAR[1];
            if (j === bh - 1 || i === bw - 1) c = BAR[0];
            px(x + i, top + j, c);
          }
        }
      }, BLUE[0]);
    }
    const s = (t + 42) % 48;
    if (s < 12) shine(17 + s * 3, [BAR[0], BAR[1], BAR[2], BAR[3]], GLINT);
    if (s >= 6 && s < 14) spark(bars[1] + 5, top + 2, [1, 2, 3, 4, 3, 2, 2, 1][s - 6], GLINT, BLUE[1]);

    if (q >= 2 && q < 14) {
      const d = q < 6 ? 0 : q < 10 ? 1 : 2;
      for (const a of [-2.55, -0.6, 0.6, 2.55]) {
        for (let k = d; k < 4; k++) {
          const r = 28 + k * 0.7;
          px(34 + Math.cos(a) * r, cy + Math.sin(a) * r, k < 2 ? BLUE[3] : BLUE[5]);
          px(34 + Math.cos(a) * r + 1, cy + Math.sin(a) * r, BLUE[2]);
        }
      }
    }
    spark(10, 11, 2.6 * Math.sin(t / 24 * Math.PI * 2), BLUE[5], BLUE[1]);
    spark(58, 57, 2.6 * Math.sin(t / 24 * Math.PI * 2 + Math.PI), BLUE[5], BLUE[1]);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_pause_button_16bit;
},
function(){
const gui_play_triangle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function shine(s, from, to) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const d = x + (y - 34) * 0.5 - s;
        if (d > -2 && d < 1.5 && from.includes(cur[y * N + x])) cur[y * N + x] = to;
      }
    }
  }
  const GREEN = R(["#08381e", "#0f5a2a", "#178a34", "#28b83c", "#54da48", "#9cf264", "#e0ffb4"]);
  const ICON = R(["#8cd49c", "#d4f8cc", "#ffffff"]);
  const GOLD = R(["#8a4a10", "#f0a822", "#ffe048", "#fff6b0"]);

  function art(t) {
    const u = t % 24;
    const beat = [0, 1.6, 2.4, 1.4, 0, -0.8, 0, 1, 1.6, 0.8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][u];
    const r = 22 + beat, cx = 34, cy = 33;

    if (u >= 2 && u < 18) {
      const rr = 25.5 + (u - 2) * 0.28;
      area(3, 2, 65, 64, (x, y) => {
        const dx = x - cx, dy = y - (cy + 1), d = Math.hypot(dx, dy);
        if (d < rr - 0.8 || d > rr + 0.8) return 0;
        const a = Math.atan2(dy, dx) / (Math.PI * 2) * 16;
        if (a - Math.floor(a) > 0.75 - u * 0.03) return 0;
        return u < 9 ? GREEN[4] : GREEN[3];
      });
    }
    part(() => {
      oval(cx, cy + 4, r, r, (x, y) => (x < cx + 8 ? GREEN[1] : GREEN[0]));
      oval(cx, cy, r, r, (x, y) => pick(GREEN, 0.54 - (x - cx) / r * 0.26 - (y - cy) / r * 0.42));
    }, K, 2);
    const ir = r - 4;
    oval(cx, cy, ir + 1.2, ir + 1.2, (x, y) => ((x - cx) * 0.6 + (y - cy) < 0 ? GREEN[1] : GREEN[5]));
    oval(cx, cy, ir, ir, (x, y) => {
      const a = (x - cx) / ir, b = (y - cy) / ir;
      const z = Math.sqrt(Math.max(0, 1 - 0.8 * (a * a + b * b)));
      return pick(GREEN, 0.22 + 0.44 * z - a * 0.14 - b * 0.22);
    });
    area(cx - ir, cy - ir, cx + ir, cy + ir, (x, y) => {
      const a = (x - cx) / ir, b = (y - cy) / ir, d = Math.hypot(a, b), ang = Math.atan2(b, a);
      if (d > 0.72 && d < 0.9 && ang > -2.8 && ang < -1.7) return ang > -2.55 && ang < -2.05 && d < 0.84 ? GREEN[6] : GREEN[5];
      return 0;
    });

    const k = r / 22;
    const tri = (dx, dy) => [[-7, -11], [-5, -12], [12, -1], [12, 1], [-5, 12], [-7, 11]].map(p => [cx + dx + p[0] * k, cy + dy + p[1] * k]);
    poly(tri(2, 2), GREEN[1]);
    part(() => {
      poly(tri(0, 0), (x, y) => (y > cy + 5 ? ICON[1] : ICON[2]));
      line(cx - 6 * k, cy + 11 * k, cx + 11 * k, cy + 1, ICON[0]);
      line(cx - 7 * k, cy + 10 * k, cx - 7 * k + 1, cy + 11 * k - 1, ICON[0]);
      line(cx - 5 * k, cy + 10 * k, cx + 8 * k, cy + 2, ICON[1]);
    }, GREEN[0]);
    if (u >= 8 && u < 20) shine(18 + (u - 8) * 3, [ICON[1], ICON[2]], GOLD[3]);
    if (u >= 10 && u < 19) spark(cx + 12 * k, cy - 1, [1, 2, 3, 4, 5, 4, 3, 2, 1][u - 10], GOLD[2], GOLD[0]);
    spark(10, 10, 1.3 + 2 * Math.sin(t / 24 * Math.PI * 2 + 1), GOLD[2], GOLD[0]);
    spark(58, 56, 1.3 + 2 * Math.sin(t / 24 * Math.PI * 2 + 4), GOLD[2], GOLD[0]);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_play_triangle_16bit;
},
function(){
const fx_explosion_cartoon_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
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
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const FIRE = R(["#c01c28", "#f4561c", "#ff9a1e", "#ffd83a", "#fffbe0"]);
  const SMOKE = R(["#8a7ca4", "#b2a6c8", "#d8d2e8", "#f4f2fc", "#ffffff"]);
  const EMBER = C("#5c0c1c"), DUSK = C("#3c2850");

  function art(t) {
    const c = (t + 7) % 24;
    const blast = [9, 17, 22, 25, 27, 28, 28.5, 28, 27, 25, 23, 21, 19, 17, 15, 12, 9, 6, 0, 0, 0, 0, 5, 7][c];
    const jag = (R0, inner, n, rot) => {
      const p = [];
      for (let i = 0; i < n * 2; i++) {
        const a = i / (n * 2) * Math.PI * 2 + rot;
        const r = R0 * (i % 2 ? inner : 0.9 + 0.1 * Math.sin(i * 2.3 + rot * 7));
        p.push([34 + Math.cos(a) * r, 34 + Math.sin(a) * r]);
      }
      return p;
    };
    const puff = (x, y, r) => {
      if (r < 1) return;
      part(() => {
        oval(x, y, r, r, ball(x - r * 0.15, y - r * 0.2, r * 1.25, r * 1.25, SMOKE));
        if (r > 3) oval(x - r * 0.62, y + r * 0.3, r * 0.55, r * 0.55, ball(x - r * 0.7, y + r * 0.2, r * 0.8, r * 0.8, SMOKE));
      }, DUSK);
      if (r > 3) px(x - r * 0.4, y - r * 0.45, W);
    };
    const smokeR = i => {
      const base = [0, 0, 0, 0, 2, 3.5, 4.5, 5.5, 6.2, 6.8, 7, 7, 7, 6.8, 6.4, 6, 5.5, 5, 4.4, 3.8, 3, 2.3, 1.5, 0][c];
      return base ? Math.max(0, Math.min(7.6, base + Math.sin(i * 2.6) * (c > 12 ? 2.2 : 1.1))) : 0;
    };
    const dist = c < 4 ? 8 : Math.min(21.5, 11 + 11 * (1 - Math.pow(1 - (c - 4) / 19, 2)));
    const puffs = [];
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + 0.3 + c * 0.012;
      const d = Math.min(22, dist + Math.sin(i * 1.9 + 1) * (c > 12 ? 3.4 : 1.4));
      puffs.push({ x: 34 + Math.cos(a) * d, y: 34 + Math.sin(a) * d - (c > 14 ? (c - 14) * 0.25 : 0), r: smokeR(i), back: i % 2 === 0 || c < 10 });
    }
    if (c >= 13) puffs.forEach((p, i) => {
      if (i % 2 === 0) puffs.push({ x: p.x + Math.cos(i * 2.1) * p.r * 0.9, y: p.y + Math.sin(i * 2.1) * p.r * 0.7, r: p.r * 0.66, back: false });
    });
    puffs.filter(p => p.back).forEach(p => puff(p.x, p.y, p.r));
    if (blast > 0) {
      part(() => {
        poly(jag(blast, 0.64, 11, c * 0.05), FIRE[0]);
        poly(jag(blast * 0.8, 0.66, 10, 0.3 - c * 0.04), FIRE[1]);
        poly(jag(blast * 0.62, 0.7, 9, c * 0.07), FIRE[2]);
        poly(jag(blast * 0.43, 0.74, 8, 0.5 - c * 0.06), FIRE[3]);
        poly(jag(blast * 0.24, 0.8, 7, c * 0.1), FIRE[4]);
      }, EMBER);
      if (c >= 11 && c < 18) puff(34 + Math.sin(c) * 1.5, 33 - (c - 11) * 0.6, (c - 10) * 1.1 + 2);
    }
    puffs.filter(p => !p.back).forEach(p => puff(p.x, p.y, p.r));
    if (c >= 16 && c < 22) {
      puff(29, 33 - (c - 16), 8 - (c - 16) * 1.1);
      puff(40, 37 - (c - 16) * 0.5, 6 - (c - 16));
    }
    if (c >= 2 && c < 20) {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + 0.62;
        const d = Math.min(28, 14 + (c - 2) * 1.5 + (i % 3) * 2);
        const x = 34 + Math.cos(a) * d, y = 34 + Math.sin(a) * d + (c > 10 ? (c - 10) * (c - 10) * 0.03 : 0);
        const tail = c < 13 ? 3 : 1;
        part(() => {
          for (let k = 0; k < tail; k++) px(x - Math.cos(a) * k, y - Math.sin(a) * k, k ? FIRE[2] : FIRE[3]);
          if (c < 15) { px(x + 1, y, FIRE[3]); px(x, y + 1, FIRE[2]); }
        }, EMBER);
      }
    }
    if (c < 3) spark(34, 34, [8, 6, 4][c], FIRE[3], EMBER);
    if (c >= 19 && c < 22) spark(34, 34, [2, 3, 3][c - 19], FIRE[3], EMBER);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_explosion_cartoon_16bit;
},
function(){
const fx_slash_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ease(u) {
    const v = Math.max(0, Math.min(1, u));
    return v * v * (3 - 2 * v);
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const ICE = R(["#1c3aa8", "#2a86f0", "#46d4ff", "#c4fbff", "#ffffff"]);
  const RIM = C("#0e1a4c");

  function art(t) {
    const c = (t + 8) % 24;
    const OX = 19, OY = 50, RO = 38, A0 = -1.86, A1 = 0.22;
    const head = ease((c - 1) / 6);
    const tail = ease((c - 9) / 11);
    const at = (s, r) => {
      const a = A0 + (A1 - A0) * s;
      return [OX + Math.cos(a) * r, OY + Math.sin(a) * r];
    };
    const blade = (rad, wide, from, to, ramp) => {
      if (to - from < 0.04) return;
      part(() => area(5, 5, 63, 62, (x, y) => {
        const dx = x - OX, dy = y - OY, r = Math.hypot(dx, dy);
        if (r > rad + 0.4 || r < rad - wide - 1) return 0;
        const s = (Math.atan2(dy, dx) - A0) / (A1 - A0);
        if (s < from || s > to) return 0;
        const k = (s - from) / (to - from);
        const w = wide * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(k, 1.25))), 0.85);
        const q = (rad - r) / (w || 1);
        if (w < 0.5 || q > 1) return 0;
        return ramp[Math.min(ramp.length - 1, Math.floor(Math.max(0, q) * ramp.length))];
      }), RIM);
    };

    blade(RO, 16 * (1 - tail * 0.45), tail, head, [ICE[4], ICE[4], ICE[3], ICE[2], ICE[2], ICE[1], ICE[0]]);
    blade(RO + 4, 2.4, Math.max(0.16, tail + 0.14), head * 0.82, [ICE[3], ICE[2]]);
    if (head - tail > 0.5) {
      for (let k = 0; k < 4; k++) {
        const s = tail + (head - tail) * (0.3 + k * 0.13);
        const a = at(s, RO - 5 - (k % 2) * 3), b = at(s + 0.09, RO - 5 - (k % 2) * 3);
        line(a[0], a[1], b[0], b[1], k % 2 ? ICE[3] : ICE[4]);
      }
    }

    const age = (c + 24 - 7) % 24;
    for (let i = 0; i < 9; i++) {
      if (age < 4 && i % 2 === 0) continue;
      const s = 0.14 + i * 0.09;
      const speed = 0.45 + (i * 5 % 4) * 0.16;
      const rad = RO + (i % 2 ? -1 : 1) * Math.min(5, age * speed) - (i % 2 ? 8 : 0);
      const [x, y] = at(s + age * 0.004, rad);
      const size = age < 4 ? 1 : age < 9 ? 2 : age < 16 ? 1.4 : 1;
      if (age > 19 && i % 2) continue;
      spark(x, y + age * age * 0.008, i % 3 === 0 ? size + 0.6 : size, ICE[2], RIM);
    }

    if (c >= 6 && c < 14) {
      const size = [4, 7, 9, 8, 6, 4, 3, 2][c - 6];
      const [x, y] = at(0.56, RO - 3);
      const fx = Math.round(x), fy = Math.round(y);
      part(() => {
        for (let k = -size; k <= size; k++) {
          const col = Math.abs(k) > size * 0.65 ? ICE[2] : W;
          px(fx + k, fy, col); px(fx, fy + k, col);
          if (Math.abs(k) <= size * 0.55) { px(fx + k, fy + k, ICE[3]); px(fx + k, fy - k, ICE[3]); }
        }
        oval(fx, fy, size * 0.3, size * 0.3, W);
      }, ICE[0]);
    }
    if (c < 6) {
      const [x, y] = at(Math.max(0.04, head), RO - 2);
      spark(x, y, 2 + (c % 3), ICE[3], RIM);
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
return fx_slash_blue_16bit;
},
function(){
const fx_slash_red_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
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
  function ease(u) {
    const v = Math.max(0, Math.min(1, u));
    return v * v * (3 - 2 * v);
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const BLOOD = R(["#8e0a26", "#d81434", "#ff3c4c", "#ffc4c4", "#ffffff"]);
  const FIRE = R(["#e02c30", "#ff8a24", "#ffd83a", "#fff8c0"]);
  const RIM = C("#34040f");

  function art(t) {
    const c = (t + 10) % 24;
    const slash = (x0, y0, x1, y1, bend, from, to, wide) => {
      if (to - from < 0.05) return;
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len;
      part(() => area(3, 3, 65, 65, (x, y) => {
        const s = ((x - x0) * ux + (y - y0) * uy) / len;
        if (s < from || s > to) return 0;
        const off = (x - x0) * -uy + (y - y0) * ux - bend * Math.sin(Math.PI * s);
        const k = (s - from) / (to - from);
        const w = wide * Math.pow(Math.max(0, Math.sin(Math.PI * k)), 0.7);
        const q = Math.abs(off) / (w || 1);
        if (w < 0.45 || q > 1) return 0;
        return q < 0.24 ? BLOOD[4] : q < 0.42 ? BLOOD[3] : q < 0.72 ? BLOOD[2] : off > 0 ? BLOOD[0] : BLOOD[1];
      }), RIM);
    };
    const h1 = ease((c - 1) / 4), t1 = ease((c - 15) / 7);
    const h2 = ease((c - 5) / 4), t2 = ease((c - 17) / 7);
    const flare = c === 5 || c === 9 ? 1.2 : 0;

    slash(9, 6, 49, 46, -4, Math.max(0.1, t1), h1 * 0.92, 2);
    slash(7, 9, 61, 59, 4, t1, h1, 6.2 * (1 - t1 * 0.4) + (c === 5 ? flare : 0));
    slash(59, 6, 19, 46, 4, Math.max(0.1, t2), h2 * 0.92, 2);
    slash(61, 9, 7, 59, -4, t2, h2, 6.2 * (1 - t2 * 0.4) + (c === 9 ? flare : 0));

    const age = (c + 24 - 8) % 24;
    if (age < 19) {
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2 + (i % 2 ? 0.14 : -0.14);
        const speed = i % 2 ? 1.5 : 1.15;
        const d = Math.min(27, 6 + age * speed);
        const x = 34 + Math.cos(a) * d, y = 34 + Math.sin(a) * d + age * age * 0.016;
        const tail = age < 7 ? 4 : age < 13 ? 2 : 1;
        part(() => {
          for (let k = 0; k < tail; k++) px(x - Math.cos(a) * k, y - Math.sin(a) * k, age < 6 ? FIRE[3 - Math.min(k, 2)] : age < 12 ? FIRE[2 - Math.min(k, 1)] : FIRE[i % 2]);
          if (age < 10 && i % 3 === 0) { px(x + 1, y, FIRE[2]); px(x, y + 1, FIRE[1]); }
        }, RIM);
      }
    }
    if (c >= 7 && c < 15) {
      const size = [7, 12, 14, 12, 10, 7, 5, 3][c - 7];
      const burst = (r, inner, rot) => {
        const p = [];
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8 + rot;
          const rr = i % 2 ? r * inner : i % 4 === 0 ? r : r * 0.68;
          p.push([34 + Math.cos(a) * rr, 34 + Math.sin(a) * rr]);
        }
        return p;
      };
      part(() => {
        poly(burst(size, 0.34, 0), FIRE[1]);
        poly(burst(size * 0.76, 0.38, 0), FIRE[2]);
        poly(burst(size * 0.5, 0.45, 0), FIRE[3]);
        oval(34, 34, size * 0.17, size * 0.17, W);
      }, BLOOD[0]);
    }
    if (c >= 3 && c < 7) spark(56, 55, c - 1, FIRE[2], RIM);
    if (c >= 7 && c < 11) spark(12, 55, 11 - c + 1, FIRE[2], RIM);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_slash_red_16bit;
},
function(){
const fx_magic_circle_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = C("#251728"), W = C("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K, t = 1) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (temp[i]) continue;
          for (let k = 1; k <= t; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function R(list) { return list.map(C); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const v = fn(x, y);
        if (v) px(x, y, v);
      }
    }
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bayer(x, y) {
    return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function spark(x, y, s, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); s = Math.round(s);
    if (s <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= s; k++) {
        const v = k === s ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (s >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  const ARC = R(["#1e48b4", "#3290ee", "#70d4ff", "#c8f4ff", "#ffffff"]);
  const RIM = C("#101e60"), DEEP = C("#1c3c9c"), DEEP2 = C("#2656c0");

  function art(t) {
    const TAU = Math.PI * 2;
    const cx = 34, cy = 44, k = 0.6;
    const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r * k];
    const ring = (r, c) => {
      for (let i = 0; i < 160; i++) {
        const p = at(i / 160 * TAU, r);
        px(p[0], p[1], c);
      }
    };
    const seg = (a, ra, b, rb, c) => {
      const p = at(a, ra), q = at(b, rb);
      line(p[0], p[1], q[0], q[1], c);
    };
    const pulse = 0.5 + 0.5 * Math.sin(t / 16 * TAU);
    const spin = t / 48 * TAU / 6;

    area(6, 26, 62, 62, (x, y) => {
      const r = Math.hypot(x - cx, (y - cy) / k);
      if (r > 27.5 || (x % 2 === 0 && y % 2 === 0)) return 0;
      if (r < 7 + 4 * pulse && bayer(x, y) < 0.6) return ARC[1];
      return r > 23 ? DEEP2 : DEEP;
    });
    for (let i = 0; i < 8; i++) {
      const x = Math.round(10 + i * 6.85);
      const edge = Math.sqrt(Math.max(0, 1 - ((x - cx) / 28) ** 2)) * 28 * k;
      const base = Math.round(cy - edge) - 2;
      const h = 6 + Math.round(4 * Math.sin(t / 24 * TAU + i * 2.2));
      for (let j = 0; j < h; j++) if (j < h * 0.5 || (j + t) % 2 === 0) px(x, base - j, j < h * 0.35 ? ARC[2] : ARC[1]);
    }

    part(() => {
      ring(28, ARC[3]);
      ring(27.2, ARC[2]);
    }, RIM);
    ring(23, ARC[2]);
    for (let i = 0; i < 12; i++) {
      const p = at(-spin * 2 + i * TAU / 12, 25.4);
      const x = Math.round(p[0]), y = Math.round(p[1]);
      const c = (i + Math.floor(t / 4)) % 4 === 0 ? ARC[4] : ARC[3];
      px(x, y, c); px(x + 1, y, c);
    }
    part(() => {
      for (let s = 0; s < 2; s++) {
        for (let i = 0; i < 3; i++) {
          const a = spin - Math.PI / 2 + s * Math.PI / 3 + i * TAU / 3;
          const p = at(a, 22), q = at(a + TAU / 3, 22);
          const c = s ? ARC[3] : ARC[4];
          line(p[0], p[1], q[0], q[1], c);
          line(p[0], p[1] + 1, q[0], q[1] + 1, s ? ARC[2] : ARC[3]);
        }
      }
    }, RIM);
    for (let i = 0; i < 6; i++) {
      const p = at(spin - Math.PI / 2 + i * TAU / 6, 22);
      part(() => oval(p[0], p[1], 2, 1.4, (i + Math.floor(t / 4)) % 2 ? ARC[2] : ARC[4]), RIM);
    }
    part(() => poly([[cx, cy - 6 - pulse], [cx + 5, cy - 1], [cx, cy + 3], [cx - 5, cy - 1]], (x, y) => (x < cx && y <= cy - 1 ? ARC[4] : x >= cx && y <= cy - 1 ? ARC[3] : x < cx ? ARC[2] : ARC[1])), RIM);
    px(cx - 1, cy - 3, W);

    for (let i = 0; i < 8; i++) {
      const age = (t + i * 17) % 48;
      if (age > 40) continue;
      const a = i * 2.399;
      const r = 5 + (i * 7) % 20;
      const x = cx + Math.cos(a) * r + Math.sin(age / 5 + i) * 1.6;
      const y = Math.max(8, cy + Math.sin(a) * r * k - age * 0.9);
      const size = age < 4 ? 1 : age < 26 ? (i % 3 === 0 ? 3 : 2) : 1;
      spark(x, y, size, ARC[2], RIM);
    }
    spark(cx, 15 - Math.round(2 * pulse), 2 + 2 * pulse, ARC[2], RIM);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_magic_circle_blue_16bit;
}
]);
