window.pixelBatch("7881-16bit",[
function(){
const ui_game_combo_fever_gauge_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cylY(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const GOLD = R("7a3c0c b86c12 e8a018 ffd030 fff490");
  const HUE = R("ff4858 ff9428 ffe030 4cdc58 34c8f4 5468f0 b458ec");
  const HI = R("ffa4a8 ffcc88 fff8a0 b0f8a8 a8ecff a8b8ff e8b8ff");
  const LO = R("b01c40 c4580c c89c08 148c48 0c74b4 2830a8 74249c");
  function art(t) {
    const P = t * Math.PI / 24;
    const hop = -Math.round(Math.abs(Math.sin(P * 2)) * 3);
    part(() => { oval(25, 37, 6, 11, cylY(26, 48, GOLD)); rect(25, 26, 32, 23, cylY(26, 48, GOLD)); oval(56, 37, 7, 11, cylY(26, 48, GOLD)); });
    part(() => {
      rect(26, 29, 31, 17, col("#251440")); oval(56, 37, 4, 8, col("#251440"));
      for (let y = 30; y <= 44; y++) {
        for (let x = 27; x <= 60; x++) {
          if (x > 56 && ((x - 56) / 4.3) ** 2 + ((y - 37) / 8.3) ** 2 > 1) continue;
          const w = x + Math.abs(y - 37) * 0.8 + Math.sin(y * 0.55 + P * 4) * 1.6 - t * 42 / 48;
          const k = ((Math.floor(w / 6) % 7) + 7) % 7;
          px(x, y, y < 33 ? HI[k] : y > 41 ? LO[k] : HUE[k]);
        }
      }
    }, K);
    line(29, 31, 54, 31, col("#ffffff"));
    line(27, 27, 56, 27, GOLD[4]);
    for (let x = 31; x < 56; x += 9) { line(x, 28, x, 28, GOLD[1]); line(x, 46, x, 46, GOLD[0]); }
    const rot = -Math.PI / 2 + (t % 24) / 24 * Math.PI * 2 / 5;
    const sq = 1 + 0.08 * Math.max(0, Math.cos(P * 4));
    const cx = 19, cy = 37 + hop;
    const star5 = (ro, ri) => {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? ri : ro, a = rot + i * Math.PI / 5;
        p.push([cx + Math.cos(a) * r * sq, cy + Math.sin(a) * r / sq]);
      }
      return p;
    };
    part(() => poly(star5(15.5, 7.6), ball(cx, cy, 17, 17, GOLD)));
    part(() => poly(star5(9, 4.8), ball(cx - 2, cy - 2, 12, 12, GOLD.slice(2))), GOLD[1]);
    rect(16, 35 + hop, 2, 4, K); rect(21, 35 + hop, 2, 4, K); px(16, 35 + hop, col("#ffffff")); px(21, 35 + hop, col("#ffffff"));
    line(18, 40 + hop, 20, 40 + hop, col("#8c2448"));
    for (let i = 0; i < 5; i++) {
      const a = (t + i * 10) % 24, x = 34 + i * 6, y = 23 - a * 0.6;
      const h = Math.max(0, 6 - a * 0.28);
      if (h > 1.5) part(() => {
        poly([[x - 2, y], [x + Math.sin(a * 0.6 + i), y - h], [x + 2, y], [x, y + 2]], HUE[(i + Math.floor(t / 8)) % 3]);
        px(x, y, HUE[2]);
      });
      const b = (t + i * 13) % 24;
      if (b < 14) part(() => rect(31 + i * 7, 52 + Math.floor(b * 0.5), 2, 2, HI[(i * 2) % 7]));
    }
    star(12, 15, 5 * pulse(t, 2, 8, 12, 20), GOLD[3]);
    star(60, 18, 4 * pulse(t, 24, 30, 34, 42), col("#a8ecff"));
    star(12, 57, 3 * pulse(t, 30, 35, 40, 46), col("#ffb8e8"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_combo_fever_gauge_16bit;
},
function(){
const pedicab_canopy_cycle_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vg(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, d);
  }

  const RED = R("801830 b82434 e83c3c ff7060");
  const CREAM = R("a89080 dcc8ac f8ecd0 ffffff");
  const TEAL = R("104850 18707c 22a0a4 6cd8cc");
  const STEEL = R("38405c 6c7890 a8b4c8 e8f0ff");
  const WOOD = R("542818 8c4824 c07838 e8ac60");
  function art(t) {
    const P = t * Math.PI / 24, bob = Math.round(Math.sin(P * 4) * 0.6);
    const wheel = (x, y, r) => {
      part(() => arc(x, y, r, r, 0, 6.3, col("#322c40"), 2));
      arc(x, y, r - 2, r - 2, 0, 6.3, STEEL[2]);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 - (t % 16) / 16 * Math.PI / 3;
        line(x, y, x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3), STEEL[i % 2 ? 1 : 2]);
      }
      part(() => oval(x, y, 2, 2, ball(x, y, 3, 3, STEEL)));
      px(x - r + 2, y - 4, col("#ffffff"));
    };
    wheel(56, 47, 8);
    oy = bob;
    part(() => { line(37, 22, 37, 45, STEEL[2], 2); line(57, 22, 58, 44, STEEL[2], 2); });
    part(() => {
      poly([[53, 27], [58, 27], [57, 43], [52, 43]], cyl(52, 59, RED));
      rect(39, 38, 18, 5, vg(38, 42, TEAL));
    });
    line(40, 38, 55, 38, TEAL[3]); line(54, 29, 53, 39, RED[3]);
    part(() => { poly([[35, 43], [59, 43], [57, 50], [38, 50]], vg(43, 50, RED)); });
    line(37, 45, 58, 45, col("#ffd050")); rect(41, 47, 3, 2, col("#ffd050"));
    oy = 0;
    part(() => { path([[14, 49], [20, 32], [18, 28]], TEAL[2], 2); path([[19, 36], [30, 51], [40, 48]], TEAL[1], 2); path([[27, 36], [30, 51]], TEAL[2], 2); line(20, 37, 38, 45, TEAL[2], 2); });
    part(() => { line(14, 28, 20, 27, K, 2); rect(13, 29, 3, 2, col("#282030")); oval(22, 28, 2, 2, col("#ffcc40")); });
    part(() => { rect(23, 33, 10, 3, WOOD[1]); line(24, 33, 31, 33, WOOD[3]); });
    wheel(14, 50, 10);
    wheel(48, 50, 11);
    part(() => arc(14, 50, 12, 12, 3.6, 5.5, RED[2], 2));
    const pa = P * 2, qx = Math.cos(pa) * 5, qy = Math.sin(pa) * 5;
    part(() => {
      line(30, 51, 30 + qx, 51 + qy, STEEL[2]); line(30, 51, 30 - qx, 51 - qy, STEEL[1]);
      rect(28 + qx, 50 + qy, 5, 2, col("#4a3850")); rect(28 - qx, 50 - qy, 5, 2, col("#4a3850"));
    });
    part(() => oval(30, 51, 2, 2, STEEL[3]));
    oy = bob;
    const stripe = (x) => (Math.floor((x - 30) / 5) % 2 === 0 ? RED : CREAM);
    part(() => {
      for (let x = 30; x <= 63; x++) {
        const u = (x - 46.5) / 17, top = Math.round(8 + u * u * 9), bot = 21;
        for (let y = top; y <= bot; y++) {
          const l = y < top + 3 ? 3 : y > bot - 3 ? 1 : 2;
          px(x, y, stripe(x)[Math.max(0, l - (u > 0.65 ? 1 : 0))]);
        }
      }
    });
    part(() => {
      for (let x = 30; x <= 62; x++) {
        const d = ((x - 30) % 5), wave = Math.round(Math.sin(x * 0.45 - P * 3));
        const h = [1, 3, 4, 3, 1][d] + wave;
        for (let y = 22; y < 22 + h; y++) px(x, y, stripe(x)[y > 23 ? 1 : 2]);
      }
    });
    line(31, 21, 61, 21, col("#ffd050"));
    const f = Math.round(Math.sin(P * 3) * 1.5);
    part(() => { line(46, 7, 46, 5, STEEL[3]); poly([[47, 4], [55, 5 + f], [47, 7]], col("#ffd050")); });
    oy = 0;
    for (let i = 0; i < 3; i++) {
      const a = (t + i * 8) % 24;
      if (a < 14) part(() => rect(61 - (i % 2) * 2, 57 - i * 3 - (a > 7 ? 1 : 0), 3 - Math.floor(a / 7), 1, col("#b8c8e8")), 0);
    }
    for (let x = 6; x < 61; x += 1) if ((x + t) % 12 < 6) px(x, 63, col("#8a86a0"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pedicab_canopy_cycle_16bit;
},
function(){
const cider_press_orchard_barn_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function cylY(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }

  const WOOD = R("4c2014 743420 9c4a28 c46c38 e49454");
  const ROOF = R("3c1c28 6c2c30 984034 c45c40");
  const TIMBER = R("5a3418 8c5828 bc8440 e4b468 fcdc98");
  const STONE = R("514a60 7c7688 aca4ac d8d0c8");
  const APPLE = R("7c1028 bc1c2c ec3834 ff7c60 ffc4a0");
  const LEAF = R("1c5030 38843c 7cc048");
  function art(t) {
    const P = t * Math.PI / 24;
    const apple = (x, y) => {
      part(() => oval(x, y, 2.6, 2.4, ball(x, y, 3.4, 3.2, APPLE)), col("#4c0c20"));
      px(x - 1, y - 1, APPLE[4]);
    };
    part(() => { rect(44, 10, 8, 14, cyl(44, 51, STONE)); rect(43, 9, 10, 3, STONE[2]); line(45, 15, 50, 15, STONE[0]); line(48, 18, 48, 20, STONE[0]); });
    part(() => {
      poly([[9, 30], [31, 14], [55, 30], [55, 57], [9, 57]], (x, y) => {
        if (x % 5 === 0) return WOOD[0];
        return WOOD[(x % 5 === 1 ? 3 : 2) - (y < 34 ? 1 : 0) - (x > 45 ? 1 : 0) + ((x * 7 + y) % 23 === 0 ? 1 : 0)] || WOOD[1];
      });
    });
    part(() => {
      poly([[31, 11], [60, 31], [56, 35], [31, 18], [8, 35], [4, 31]], (x, y) => {
        const k = (x < 31 ? 2 : 1) + ((y % 4 === 0) ? -1 : 0) + (((x + (y >> 2) * 3) % 6 === 0) ? -1 : 0);
        return ROOF[Math.max(0, k + 1)];
      });
    });
    path([[6, 30], [31, 12], [58, 30]], ROOF[3]);
    part(() => { oval(31, 26, 4, 4, TIMBER[2]); oval(31, 26, 2, 2, col("#ffd870")); line(31, 24, 31, 28, TIMBER[0]); line(29, 26, 33, 26, TIMBER[0]); });
    part(() => { rect(18, 37, 17, 20, col("#2c1418")); rect(16, 35, 21, 3, TIMBER[2]); rect(16, 38, 3, 19, TIMBER[1]); rect(34, 38, 3, 19, TIMBER[1]); });
    rect(21, 41, 11, 16, col("#4a241c")); line(26, 41, 26, 56, col("#2c1418")); px(24, 49, col("#ffd870")); px(28, 49, col("#ffd870"));
    line(9, 36, 55, 36, TIMBER[0]);
    for (let i = 0; i < 8; i++) {
      const x = 12 + i * 6, sway = Math.round(Math.sin(P * 2 - i * 0.8));
      line(x - 3, 36, x, 37, TIMBER[1]);
      if (i % 2) apple(x + sway, 40);
      else part(() => poly([[x - 2, 38], [x + 2, 38], [x + sway, 43]], col("#ffc83c")));
    }
    part(() => { rect(39, 36, 3, 24, cyl(39, 42, TIMBER)); rect(58, 36, 3, 24, cyl(58, 61, TIMBER)); rect(38, 35, 24, 4, cylY(35, 39, TIMBER)); });
    const down = Math.round((1 - Math.cos(P)) * 1.5);
    part(() => { rect(49, 39, 3, 7 + down, (x, y) => (y + Math.floor(t / 3)) % 3 ? col("#8c94ac") : col("#d8e0f0")); line(43, 40 + down, 56, 40 + down, TIMBER[1], 2); });
    part(() => rect(44, 45 + down, 13, 3, TIMBER[3]));
    part(() => {
      rect(43, 48, 15, 10, (x, y) => {
        if (y === 50 || y === 55) return STONE[x < 49 ? 2 : 1];
        return x % 3 === 0 ? WOOD[1] : cyl(43, 57, TIMBER)(x, y);
      });
    });
    part(() => { rect(40, 58, 21, 3, TIMBER[1]); line(41, 58, 59, 58, TIMBER[3]); });
    const drip = t % 12;
    line(56, 57, 56, 58, col("#ffb830")); px(56, 59 + Math.floor(drip / 4), col("#ffd860"));
    const basket = (x, y) => {
      for (const [dx, dy] of [[3, 0], [8, -1], [12, 1], [6, -3], [10, -3]]) apple(x + dx, y + dy);
      part(() => {
        poly([[x, y + 2], [x + 15, y + 2], [x + 13, y + 9], [x + 2, y + 9]], (a, b) => ((a >> 1) + (b >> 1)) % 2 ? TIMBER[2] : TIMBER[1]);
        rect(x, y + 1, 16, 2, TIMBER[3]);
      });
    };
    basket(13, 46); basket(4, 53); basket(21, 53);
    for (let i = 0; i < 5; i++) {
      const a = ((t + i * 48 / 5) % 48) / 48;
      const x = 48 - a * 12 + Math.sin(a * 7) * 2, y = 8 - a * 3, r = 1.2 + Math.sin(a * Math.PI) * 2.2;
      part(() => oval(x, y, r, r * 0.8, ball(x, y, r + 1, r + 1, R("c4bcd4 e4dcec fff8f0"))), col("#8880a0"));
    }
    apple(60, 61);
    px(60, 58, LEAF[2]); px(61, 58, LEAF[1]);
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cider_press_orchard_barn_16bit;
},
function(){
const celestial_compass_pauldrons_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const NAVY = R("0c1038 18205c 283684 4054ac 6c88dc");
  const SILVER = R("49507c 7884a8 aab6d0 d8e4f4 ffffff");
  const GOLD = R("7c440c b87414 ecac20 ffd848 fff8b8");
  function art(t) {
    const P = t * Math.PI / 24, fl = Math.round(Math.sin(P));
    const star8 = (x, y, long, short) => {
      const p = [];
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? short * 0.55 : (i % 4 ? short : long), a = i * Math.PI / 8 - Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
      return p;
    };
    const side = (s) => {
      const m = (d) => 34 + s * d;
      const lit = (ramp) => (x, y) => pick(ramp, Math.max(0, Math.min(0.99, 0.95 - (y - 20) / 46 - (x - m(17)) / 40)), x, y);
      for (const [dy, inset] of [[14, 6], [7, 3]]) {
        part(() => poly([[m(4 + inset * 0.3), 32 + dy], [m(16), 29 + dy], [m(30 - inset * 0.5), 34 + dy], [m(27 - inset * 0.6), 42 + dy], [m(16), 39 + dy], [m(6 + inset * 0.5), 42 + dy]], lit(NAVY)));
        path([[m(6 + inset * 0.5), 41 + dy], [m(16), 38 + dy], [m(27 - inset * 0.6), 41 + dy]], lit(SILVER), 2);
        px(m(16), 34 + dy, GOLD[3]); px(m(23 - inset * 0.4), 36 + dy, SILVER[3]); px(m(9 + inset * 0.4), 36 + dy, SILVER[3]);
      }
      part(() => poly([[m(3), 33], [m(5), 22], [m(11), 15], [m(19), 13], [m(26), 17], [m(30), 25], [m(31), 38], [m(23), 34], [m(16), 33], [m(9), 36]], lit(SILVER)));
      part(() => poly([[m(7), 31], [m(9), 23], [m(13), 19], [m(19), 17], [m(24), 20], [m(27), 26], [m(28), 33], [m(22), 30], [m(16), 29], [m(10), 32]], ball(m(17), 25, 14, 13, NAVY)), NAVY[0]);
      part(() => poly([[m(25), 17], [m(30), 8 + fl], [m(29), 22]], lit(SILVER)));
      part(() => poly(star8(m(18), 24, 6.5, 3.6), SILVER[3]), NAVY[0]);
      px(m(18), 24, GOLD[3]); px(m(18), 23, SILVER[4]);
      path([[m(10), 20], [m(14), 17], [m(19), 15]], SILVER[4]);
    };
    side(-1); side(1);
    for (let i = -5; i <= 5; i++) if (Math.abs(i) > 2) part(() => oval(34 + i * 1.8, 38 - Math.abs(i) * 1.2 + (i % 2 ? 0 : 1), 1, 1, GOLD[2]));
    const glow = pulse(t, 8, 18, 24, 34);
    part(() => oval(34, 36, 7.5, 7.5, ball(34, 36, 9, 9, GOLD)));
    oval(34, 36, 5, 5, ball(34, 36, 7, 7, NAVY));
    part(() => poly(star8(34, 36, 10.5 + 2 * glow, 5), ball(33, 34, 11, 11, GOLD.slice(1))));
    line(34, 36 - 8, 34, 36 + 7, GOLD[4]); oval(34, 36, 1.5, 1.5, col("#ffffff"));
    star(34, 36, 7 * glow, GOLD[4], 0);
    for (const [x, y, o] of [[34, 10, 0], [10, 8, 12], [59, 58, 24], [9, 59, 36], [34, 58, 18], [56, 7, 30]]) {
      const a = (t - o + 48) % 48;
      if (a < 10) star(x, y, a < 5 ? a * 0.8 : (10 - a) * 0.8, col("#a8dcff"));
      else px(x, y, col("#5474c8"));
    }
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return celestial_compass_pauldrons_16bit;
},
function(){
const night_blooming_jasmine_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(p, rad, shade) {
    const seg = [];
    let total = 0, x0 = N, y0 = N, x1 = 0, y1 = 0, big = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      seg.push([a[0], a[1], dx, dy, len, total]);
      total += len;
    }
    for (let i = 0; i <= 12; i++) big = Math.max(big, rad(i / 12, 1), rad(i / 12, -1));
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0 - big - 1); y <= y1 + big + 1; y++) {
      for (let x = Math.floor(x0 - big - 1); x <= x1 + big + 1; x++) {
        let best = Infinity, u = 0, nx = 0, ny = 0, side = 1;
        for (const s of seg) {
          const h = Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4])));
          const ex = x - s[0] - s[2] * h, ey = y - s[1] - s[3] * h, dist = ex * ex + ey * ey;
          if (dist < best) {
            best = dist; u = (s[5] + s[4] * h) / total; nx = ex; ny = ey;
            side = s[2] * ey - s[3] * ex < 0 ? -1 : 1;
          }
        }
        const d = Math.sqrt(best), r = rad(u, side);
        if (d > r) continue;
        const k = 1 / Math.max(1, r), z = Math.sqrt(Math.max(0, 1 - d * d * k * k));
        const lit = 0.12 + 0.88 * Math.max(0, -0.5 * nx * k - 0.6 * ny * k + 0.62 * z);
        px(x, y, shade(lit, u, side * d * k, x, y));
      }
    }
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }

  const BARK = R("3c2420 66402c 946440 bc8c58");
  const LEAF = R("0c3628 145234 1e7440 349c4c 74cc64");
  const PETAL = R("6c9454 a8cc70 d4ec94 f0fcbc fffff0");
  function art(t) {
    const P = t * Math.PI / 24;
    const bloom = 0.5 - 0.5 * Math.cos(P);
    part(() => {
      tube([[8, 61], [18, 50], [27, 45], [36, 34], [48, 24], [57, 12]], (u) => 3 - 2 * u, (l, u, s, x, y) => pick(BARK, l, x, y));
      tube([[27, 45], [42, 48], [54, 44]], (u) => 2 - u, (l, u, s, x, y) => pick(BARK, l, x, y));
      tube([[36, 34], [24, 27], [15, 17]], (u) => 2 - u, (l, u, s, x, y) => pick(BARK, l, x, y));
    });
    const leaf = (x, y, ang, len, w, i) => {
      const a = ang + Math.sin(P + i) * 0.07, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
      const at = (l, s) => [x + ux * l + vx * s, y + uy * l + vy * s];
      part(() => poly([at(0, 0), at(len * 0.25, -w * 0.85), at(len * 0.55, -w), at(len * 0.8, -w * 0.55), at(len, 0), at(len * 0.75, w * 0.7), at(len * 0.45, w), at(len * 0.2, w * 0.7)], (px0, py0) => {
        const s = (px0 - x) * vx + (py0 - y) * vy, l = (px0 - x) * ux + (py0 - y) * uy;
        const k = (s * (vy < 0 ? 1 : -1) > 0 ? 3 : 2) - (l < len * 0.25 ? 1 : 0) - (Math.abs(s) > w * 0.65 ? 1 : 0);
        return LEAF[Math.max(0, k)];
      }));
      path([at(1, 0), at(len * 0.75, 0)], LEAF[4]);
      path([at(len * 0.35, 0), at(len * 0.55, -w * 0.55)], LEAF[1]);
      px(...at(len * 0.6, w * 0.35), col("#d8fcc0"));
    };
    leaf(17, 52, 3.45, 13, 5, 0); leaf(19, 51, 0.55, 17, 6, 1); leaf(31, 41, 3.05, 17, 6, 2);
    leaf(39, 31, 0.15, 19, 6.5, 3); leaf(48, 24, -2.35, 15, 5.5, 4); leaf(42, 48, 1.0, 14, 5, 5);
    leaf(24, 27, 2.6, 16, 5.5, 6); leaf(53, 17, -0.2, 9, 3.5, 7);
    const flower = (bx, by, x, y, r, rot) => {
      part(() => { line(bx, by, x, y, PETAL[1], 2); line(bx, by, (bx + x) / 2, (by + y) / 2, PETAL[0], 2); });
      const size = r * (0.62 + 0.45 * bloom), p = [];
      for (let i = 0; i < 10; i++) {
        const a = rot + i * Math.PI / 5 + bloom * 0.25, d = i % 2 ? size * 0.38 : size;
        p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
      }
      part(() => poly(p, ball(x, y, size + 1, size + 1, PETAL.slice(1))), col("#2c5438"));
      for (let i = 0; i < 10; i += 2) line(x, y, (x + p[i][0]) / 2, (y + p[i][1]) / 2, PETAL[1]);
      px(x, y, col("#ffb828")); px(x + 1, y, col("#ffe060"));
    };
    flower(16, 18, 10, 9, 6, -1.9); flower(16, 18, 22, 11, 6.5, -1.3); flower(17, 20, 8, 22, 5.5, 2.9);
    flower(52, 19, 46, 9, 6, -2.0); flower(54, 17, 58, 8, 5.5, -0.8); flower(53, 18, 57, 27, 6, 0.5);
    flower(51, 45, 59, 40, 5.5, -0.5); flower(50, 46, 53, 56, 6.5, 1.4); flower(36, 36, 33, 21, 7, -1.6);
    for (let i = 0; i < 9; i++) {
      const a = ((t + i * 16) % 48) / 48;
      const x = [16, 35, 55, 45, 58, 28, 8, 40, 62][i] + Math.sin(a * 6.28 + i) * 3, y = [14, 24, 36, 58, 20, 10, 36, 14, 52][i] - a * 9;
      if (a > 0.08 && a < 0.85) {
        if (a > 0.3 && a < 0.6) star(x, y, 1, col("#f4ffc0"), col("#88a860"));
        else part(() => px(x, y, col("#f4ffc0")), col("#88a860"));
      }
    }
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return night_blooming_jasmine_16bit;
},
function(){
const watchmaker_case_knife_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(p, rad, shade) {
    const seg = [];
    let total = 0, x0 = N, y0 = N, x1 = 0, y1 = 0, big = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      seg.push([a[0], a[1], dx, dy, len, total]);
      total += len;
    }
    for (let i = 0; i <= 12; i++) big = Math.max(big, rad(i / 12, 1), rad(i / 12, -1));
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0 - big - 1); y <= y1 + big + 1; y++) {
      for (let x = Math.floor(x0 - big - 1); x <= x1 + big + 1; x++) {
        let best = Infinity, u = 0, nx = 0, ny = 0, side = 1;
        for (const s of seg) {
          const h = Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4])));
          const ex = x - s[0] - s[2] * h, ey = y - s[1] - s[3] * h, dist = ex * ex + ey * ey;
          if (dist < best) {
            best = dist; u = (s[5] + s[4] * h) / total; nx = ex; ny = ey;
            side = s[2] * ey - s[3] * ex < 0 ? -1 : 1;
          }
        }
        const d = Math.sqrt(best), r = rad(u, side);
        if (d > r) continue;
        const k = 1 / Math.max(1, r), z = Math.sqrt(Math.max(0, 1 - d * d * k * k));
        const lit = 0.12 + 0.88 * Math.max(0, -0.5 * nx * k - 0.6 * ny * k + 0.62 * z);
        px(x, y, shade(lit, u, side * d * k, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, d) {
    tube([[x0, y0], [x1, y1]], (u) => r0 + (r1 - r0) * u, (l, u, s, x, y) => pick(ramp, l, x, y, d));
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const RED = R("5c0c24 901430 c42034 ec4040 ff8c74");
  const STEEL = R("333c5c 5c6884 909cb4 c8d4e4 f8fcff");
  const BRASS = R("744810 ac7c18 e0b030 ffdc60 fff4b8");
  function art(t) {
    const P = t * Math.PI / 24, bob = Math.round(Math.sin(P) * 1.4);
    const ux = 0.7071, uy = -0.7071;
    const at = (l, s) => [13 + ux * l + 0.7071 * s, 54 + uy * l + 0.7071 * s];
    oy = bob;
    part(() => {
      tube([at(0, 0), at(8, 0), at(19, 0), at(27, 0)], (u) => u < 0.55 ? 8.6 - Math.abs(u - 0.2) * 3 : 7.55 - (u - 0.55) * 9, (l, u, s, x, y) => pick(RED, l, x, y));
    });
    line(...at(4, -4), ...at(12, -5), col("#ffc0ac"), 2); px(...at(17, -4), col("#ffc0ac")); px(...at(20, -3), col("#ffc0ac"));
    for (const k of [7, 11]) line(...at(k, 1), ...at(k, 6), RED[0]);
    part(() => cap(...at(27, 0), ...at(34, 0), 5, 5, BRASS));
    line(...at(29, -5), ...at(29, 5), BRASS[0]); line(...at(33, -5), ...at(33, 5), BRASS[1]);
    const blade = [at(34, -3.4), at(42, -3), at(47, -5.5), at(54, -6), at(59, -4), at(61, 0), at(59, 4), at(54, 6), at(47, 5.5), at(42, 3), at(34, 3.4)];
    part(() => poly(blade, (x, y) => {
      const l = (x - 13) * ux + (y - 54) * uy, s = (x - 13) * 0.7071 + (y - 54) * 0.7071;
      const d = l + s * 0.7 - (30 + ((t * 1.6) % 48));
      if (d >= 0 && d < 3.5) return col("#ffffff");
      if (d >= 5 && d < 6.5) return col("#eef8ff");
      return STEEL[s < -3 ? 3 : s < 0 ? 2 : s < 2.5 ? 1 : 2];
    }));
    line(...at(36, -1), ...at(49, -1), STEEL[3]); line(...at(36, 0), ...at(49, 0), STEEL[0]);
    path([at(55, -4), at(58, -2), at(59, 0), at(58, 2)], STEEL[4]);
    oy = 0;
    const wx = 47, wy = 48;
    part(() => { oval(wx, wy - 13, 3, 2.5, BRASS[2]); });
    px(wx, wy - 13, K);
    part(() => oval(wx, wy, 11, 11, ball(wx, wy, 13, 13, BRASS)));
    arc(wx, wy, 8, 8, 0, 6.3, BRASS[1]);
    oval(wx, wy, 6, 6, ball(wx, wy, 8, 8, STEEL));
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + (t / 48) * Math.PI / 2;
      px(wx + Math.cos(a) * 4, wy + Math.sin(a) * 4, i % 2 ? STEEL[0] : BRASS[3]);
    }
    oval(wx, wy, 1.5, 1.5, RED[3]); px(wx - 7, wy - 6, col("#ffffff")); px(wx - 6, wy - 7, col("#ffffff"));
    star(56, 8 + bob, 6 * pulse(t, 18, 23, 26, 34), col("#d8f0ff"));
    star(14, 14, 3 * pulse(t, 34, 39, 42, 47), col("#fff0a0"));
    star(61, 36, 3 * pulse(t, 4, 9, 12, 20), col("#fff0a0"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return watchmaker_case_knife_16bit;
},
function(){
const mon_marimo_moss_sprite_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rng(seed) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  }

  const MOSS = R("0a2c24 11482c 1c6834 30883c 54ac44 90d458");
  const LEAF = R("2c7430 58b038 a4e450 e4fc90");
  const BUB = R("5c9cc8 a4dcf4 e4faff ffffff");
  function art(t) {
    const P = t * Math.PI / 24;
    const bob = Math.round(Math.sin(P) * 3), sq = Math.cos(P) * 0.7;
    const cx = 34, cy = 37 + bob, rx = 22 - sq, ry = 21 + sq;
    part(() => {
      const p = [];
      for (let i = 0; i < 64; i++) {
        const a = i / 64 * Math.PI * 2, k = i % 2 ? 0.95 : 1.07 + 0.025 * Math.sin(P * 2 + i);
        p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
      }
      poly(p, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const h = ((x * 5 + y * 3) % 7 === 0 ? 0.17 : 0) - ((x * 3 + y * 7) % 11 === 0 ? 0.17 : 0);
        return pick(MOSS, 0.14 + 0.82 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z) + h, x, y, 1.1);
      });
    }, col("#08201c"));
    const r = rng(77);
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 0.9, x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry;
      const c = MOSS[y < cy - 6 ? 5 : y < cy + 8 ? 4 : 2];
      px(x, y, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c);
    }
    const blink = t >= 33 && t <= 35;
    for (const ex of [25, 39]) {
      if (blink) { path([[ex - 1, cy], [ex + 1, cy + 2], [ex + 4, cy]], K, 1); continue; }
      part(() => oval(ex + 1.5, cy + 0.5, 3, 4.2, K), col("#b4ec70"));
      rect(ex, cy - 2, 2, 3, col("#ffffff")); px(ex + 3, cy + 3, col("#a8e8ff")); px(ex + 2, cy + 3, col("#3c6478"));
    }
    oval(20, cy + 7, 3, 1.6, col("#ff8c94")); oval(48, cy + 7, 3, 1.6, col("#ff8c94"));
    px(19, cy + 6, col("#ffc4c4")); px(47, cy + 6, col("#ffc4c4"));
    part(() => poly([[31, cy + 7], [37, cy + 7], [36, cy + 10], [34, cy + 11], [32, cy + 10]], col("#6c1438")), K);
    line(33, cy + 10, 35, cy + 10, col("#ff7484"));
    const sw = Math.round(Math.sin(P * 2) * 1.6), top = cy - ry;
    part(() => path([[34, top + 2], [34, top - 3], [35 + sw / 2, top - 6]], LEAF[1], 2));
    part(() => poly([[35 + sw / 2, top - 5], [39 + sw, top - 11], [47 + sw, top - 12], [45 + sw, top - 6], [40 + sw / 2, top - 3]], (x, y) => y < top - 8 ? LEAF[2] : LEAF[1]));
    line(36 + sw / 2, top - 5, 44 + sw, top - 10, LEAF[3]);
    const bubble = (x, y, s) => {
      part(() => oval(x, y, s, s, ball(x, y, s + 1, s + 1, BUB)), col("#2c5c80"));
      px(x - Math.floor(s / 2), y - Math.floor(s / 2), BUB[3]);
    };
    bubble(48, cy - 11, 3); bubble(52, cy - 4, 1.6); bubble(17, cy - 6, 2); bubble(44, cy + 14, 1.6); bubble(23, cy + 13, 2.4);
    for (let i = 0; i < 4; i++) {
      const a = ((t + i * 12) % 48) / 48;
      const x = [8, 60, 10, 58][i] + Math.sin(a * 12 + i) * 1.6, y = [52, 46, 30, 22][i] - a * 18;
      bubble(x, y, a > 0.85 ? 1 : [2.6, 2, 1.6, 2.2][i]);
    }
    for (let i = -2; i <= 2; i++) part(() => line(34 + i * 8 - 2, 63 - Math.abs(i % 2), 34 + i * 8 + 2, 63 - Math.abs(i % 2), BUB[1]), 0);
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_marimo_moss_sprite_16bit;
},
function(){
const bus_shelter_glass_bench_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vg(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const BLUE = R("101c48 1c3070 2c4ca0 4878d0 90bcf4");
  const GLASS = R("78b4d4 9cd0e8 bce4f4 dcf4fc ffffff");
  const WOOD = R("5c2c14 94501c c87c30 f0ac54 ffd890");
  const PAVE = R("58526c 807a90 aca6b4 d4d0d4");
  function art(t) {
    const P = t * Math.PI / 24, glow = 0.5 - 0.5 * Math.cos(P * 2);
    part(() => { poly([[6, 55], [61, 55], [63, 62], [4, 62]], (x, y) => y < 57 ? PAVE[3] : (x + (y > 59 ? 4 : 0)) % 9 === 0 ? PAVE[0] : PAVE[y > 59 ? 1 : 2]); });
    const pane = (x, y) => {
      const d = (x + y - 24 + 48) % 24;
      if (d < 3) return GLASS[3];
      if (d === 5) return GLASS[4];
      return GLASS[y < 28 ? 2 : y > 44 ? 0 : 1];
    };
    part(() => rect(10, 18, 32, 35, pane));
    part(() => { rect(9, 17, 2, 39, BLUE[2]); rect(25, 17, 2, 36, BLUE[2]); rect(41, 17, 3, 39, cyl(41, 44, BLUE)); rect(9, 36, 33, 1, BLUE[3]); });
    part(() => {
      for (let x = 5; x <= 62; x++) {
        const u = (x - 33.5) / 29, top = Math.round(8 + u * u * 7);
        for (let y = top; y <= top + 7; y++) {
          const k = y - top;
          const d = (x - ((t * 2) % 96) + 14 + 96) % 96;
          px(x, y, k < 2 ? BLUE[k ? 2 : 4] : k > 5 ? BLUE[k > 6 ? 0 : 1] : d < 5 + (4 - k) && d > 4 - k ? GLASS[4] : GLASS[k < 4 ? 2 : 1]);
        }
      }
      for (let x = 14; x < 60; x += 11) {
        const u = (x - 33.5) / 29, top = Math.round(8 + u * u * 7);
        line(x, top + 2, x, top + 5, BLUE[3]);
      }
    });
    part(() => { rect(46, 19, 14, 30, cyl(46, 59, BLUE)); rect(51, 49, 4, 8, cyl(51, 54, BLUE)); });
    const lamp = glow > 0.5 ? col("#fffcd8") : col("#fff0b0");
    part(() => rect(48, 22, 10, 23, lamp), BLUE[0]);
    path([[50, 24], [50, 30], [55, 35], [55, 42]], col("#e83c48"));
    path([[56, 24], [56, 28], [50, 36], [50, 42]], col("#24a464"));
    line(49, 33, 57, 33, col("#3474e0"));
    for (const [x, y, c] of [[50, 24, "#e83c48"], [55, 35, "#e83c48"], [55, 42, "#e83c48"], [56, 24, "#24a464"], [50, 42, "#24a464"], [52, 33, "#3474e0"]]) rect(x - 1, y - 1, 2, 2, col(c));
    const dot = Math.floor(t / 4) % 6;
    rect(49 + dot, 32, 2, 2, K);
    if (glow > 0.45) {
      for (const [x, y] of [[62, 26], [62, 33], [62, 40]]) part(() => line(x, y, x + 1, y, col("#ffe878")), 0);
      line(45, 24, 45, 44, col("#fff4b0"));
    }
    part(() => { line(16, 45, 16, 57, BLUE[1], 2); line(36, 45, 36, 57, BLUE[1], 2); });
    part(() => { for (let i = 0; i < 2; i++) rect(12, 38 + i * 4, 28, 3, vg(38 + i * 4, 40 + i * 4, WOOD.slice(1), 0)); });
    part(() => { poly([[12, 46], [40, 46], [42, 50], [10, 50]], WOOD[3]); rect(10, 50, 33, 2, WOOD[1]); });
    line(12, 47, 39, 47, WOOD[4]); line(13, 49, 40, 49, WOOD[2]);
    part(() => { rect(29, 42, 6, 6, col("#e8485c")); rect(30, 40, 4, 2, col("#8c2038")); rect(31, 43, 1, 4, col("#ff9ca0")); });
    star(12, 9, 4 * pulse(t, 2, 7, 10, 18), col("#e8f8ff"));
    star(58, 56, 2.6 * pulse(t, 26, 30, 34, 40), col("#fff0a0"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bus_shelter_glass_bench_16bit;
},
function(){
const boulder_scree_slope_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function rng(seed) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  }

  const GREY = R("2e2838 4c4454 726870 9c9090 c8bcb0");
  const BROWN = R("34202a 54343a 7c5048 a87460 d0a080");
  const TAN = R("443030 685044 90745c b89c78 dcc8a0");
  const DUST = R("a89484 ccbcA4 ecdcc4");
  const SLOPE = [[12, 54], [16, 49], [20, 44], [28, 37], [36, 31], [44, 23], [51, 16], [57, 8]];
  function art(t) {
    const P = t * Math.PI / 24;
    part(() => poly([[5, 56], [12, 48], [20, 42], [28, 35], [36, 29], [44, 21], [51, 14], [57, 7], [61, 12], [62, 60], [5, 61]], (x, y) => BROWN[(x * 7 + y * 3) % 13 === 0 ? 2 : y > 54 ? 0 : 1]));
    const rock = (x, y, s, ramp, r, spin = 0) => {
      const p = [], n = 6;
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + spin + (r() - 0.5) * 0.7, d = s * (0.78 + r() * 0.45);
        p.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85]);
      }
      const ax = x - s * 0.15, ay = y - s * 0.2;
      part(() => {
        for (let i = 0; i < n; i++) {
          const a = p[i], b = p[(i + 1) % n];
          const mx = (a[0] + b[0]) / 2 - x, my = (a[1] + b[1]) / 2 - y, m = Math.hypot(mx, my) || 1;
          const l = (-0.5 * mx - 0.85 * my) / m;
          poly([[ax, ay], a, b], ramp[l > 0.6 ? 4 : l > 0.15 ? 3 : l > -0.45 ? 2 : 1]);
        }
        if (s > 4) { px(x + s * 0.3, y + 1, ramp[1]); px(x - 1, y + s * 0.35, ramp[1]); px(x - s * 0.3, y - s * 0.3, ramp[4]); }
      }, ramp[0]);
    };
    const r = rng(4129);
    const list = [
      [55, 14, 5, GREY], [48, 20, 4, TAN], [60, 22, 4, BROWN], [52, 28, 7, GREY], [41, 28, 4.5, BROWN], [59, 34, 5, TAN],
      [45, 37, 6, TAN], [33, 36, 5, GREY], [55, 43, 7.5, BROWN], [37, 45, 7, GREY], [25, 43, 4.5, TAN], [47, 47, 4, GREY],
      [59, 53, 5.5, GREY], [28, 51, 6.5, BROWN], [17, 50, 5, GREY], [48, 56, 7, TAN], [37, 57, 5.5, BROWN], [10, 57, 5.5, TAN], [20, 58, 5, GREY]
    ];
    for (const [x, y, s, ramp] of list) rock(x < 15 ? x + 2 : x > 54 ? x - 2 : x, y > 53 ? y - 2 : y, s, ramp, r);
    for (let i = 0; i < 30; i++) {
      const x = 8 + r() * 52, low = 60 - x, y = Math.max(low + 6, 14 + r() * 48);
      if (y < 62) { px(x, y, TAN[3]); px(x + 1, y, TAN[2]); px(x, y + 1, TAN[0]); }
    }
    const tuft = (x, y, s) => {
      const w = Math.round(Math.sin(P * 2 + x));
      part(() => { line(x, y, x - 3 + w, y - 4, col("#6c9438")); line(x, y, x + w, y - s, col("#98c04c")); line(x, y, x + 3 + w, y - 3, col("#6c9438")); });
      part(() => { rect(x + w - 1, y - s - 2, 3, 1, col("#f4ecff")); line(x + w, y - s - 3, x + w, y - s - 1, col("#f4ecff")); px(x + w, y - s - 2, col("#ffcc30")); });
    };
    tuft(14, 46, 6); tuft(33, 30, 5); tuft(56, 60, 4);
    const u = Math.min(1, (t % 48) / 40), n = SLOPE.length - 1;
    const pos = (v) => {
      const k = (1 - v) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i;
      return [SLOPE[i][0] + (SLOPE[i + 1][0] - SLOPE[i][0]) * f - 3, SLOPE[i][1] + (SLOPE[i + 1][1] - SLOPE[i][1]) * f - 4];
    };
    for (let k = 0; k < 4; k++) {
      const born = k * 10 + 4, age = (t - born + 48) % 48;
      if (age < 10) {
        const q = pos(born / 40), s = 1 + Math.sin(age / 10 * Math.PI) * 2.4;
        for (const d of [-1, 1]) part(() => oval(q[0] + d * (1 + age * 0.45), q[1] + 4 - age * 0.3, s * 0.8, s * 0.65, ball(q[0] + d * age * 0.45, q[1] + 3, s + 1, s + 1, DUST)), col("#685460"));
      }
    }
    if (t < 42) {
      const q = pos(u), hop = Math.abs(Math.sin(u * Math.PI * 4)) * 5 * (1 - u * 0.4);
      rock(q[0], q[1] - hop, t < 3 ? 2 + t * 0.6 : 4.2, GREY.slice(1).concat(col("#f0e4d4")), rng(11), -t * Math.PI / 8);
    }
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return boulder_scree_slope_16bit;
},
function(){
const bg_papermaking_stream_yard_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vg(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const SKY = R("7cbcec a4d4f4 c8e8f8 ecf8fc");
  const HILL = R("3c6c6c 548c70 78a870");
  const GRASS = R("2c5c2c 448430 6cac38 a0d048");
  const WATER = R("185890 2484bc 40acd8 8cdcf0 ffffff");
  const PAPER = R("c4c0d4 e4e0e8 fcf8ee ffffff");
  const WOOD = R("4c2c1c 7c4c2c ac7844 d8ac70");
  const ROCK = R("4c485c 787484 a8a4a8 d4d0c8");
  function art(t) {
    const P = t * Math.PI / 24;
    part(() => {
      const frameShape = [[9, 6], [58, 6], [62, 10], [63, 57], [58, 62], [9, 62], [4, 57], [4, 11]];
      poly(frameShape, vg(6, 30, SKY.slice().reverse()));
      poly([[4, 25], [13, 15], [21, 22], [28, 17], [41, 29], [4, 30]], HILL[0]);
      poly([[24, 29], [44, 13], [54, 22], [63, 17], [63, 30]], HILL[1]);
      poly([[4, 29], [18, 25], [33, 29], [50, 24], [63, 28], [63, 35], [4, 35]], HILL[2]);
      rect(4, 33, 60, 18, (x, y) => GRASS[y < 35 ? 3 : (x * 5 + y * 3) % 17 === 0 ? 3 : y > 47 ? 1 : 2]);
    });
    const cloud = Math.round(Math.sin(P) * 3);
    oval(20 + cloud, 11, 6, 2, PAPER[3]); oval(24 + cloud, 9, 3, 2, PAPER[3]);
    oval(53, 11, 3, 3, col("#fff4a0"));
    const tree = (x, y, s) => {
      part(() => { rect(x - 1, y, 2, 6, WOOD[1]); });
      part(() => { oval(x, y - 2, s, s, ball(x, y - 2, s + 1, s + 1, GRASS)); oval(x - 2, y + 1, s * 0.7, s * 0.6, ball(x - 2, y + 1, s, s, GRASS)); }, col("#1c3c28"));
    };
    tree(9, 27, 4.5); tree(58, 30, 4.5); tree(36, 26, 3);
    part(() => { poly([[14, 29], [21, 23], [30, 29]], col("#8c6838")); rect(16, 29, 12, 6, col("#f4e4c4")); rect(20, 30, 4, 5, WOOD[1]); });
    line(16, 27, 27, 27, col("#c8a058"));
    const board = (x, y, i) => {
      part(() => { line(x + 1, y + 4, x - 2, y + 18, WOOD[1], 2); line(x + 9, y + 4, x + 12, y + 18, WOOD[1], 2); });
      part(() => poly([[x, y], [x + 12, y], [x + 14, y + 15], [x - 2, y + 15]], WOOD[2]));
      part(() => poly([[x + 1, y + 2], [x + 11, y + 2], [x + 12, y + 13], [x, y + 13]], (a, b) => {
        const d = (a + b * 0.6 - t * 1.6 - i * 6 + 192) % 48;
        if (d < 4) return PAPER[3];
        return PAPER[(a * 3 + b * 7) % 19 === 0 ? 1 : b > y + 11 ? 1 : 2];
      }), PAPER[0]);
      line(x, y + 1, x + 12, y + 1, WOOD[3]);
    };
    board(8, 34, 0); board(27, 32, 1); board(46, 34, 2);
    part(() => {
      poly([[4, 51], [16, 52], [30, 50], [45, 53], [63, 50], [63, 58], [58, 62], [9, 62], [4, 57]], (x, y) => {
        const flow = (x - t + (y % 3) * 5 + 96) % 16;
        if (y % 3 === 0 && flow < 5) return WATER[flow < 2 ? 4 : 3];
        return WATER[y < 54 ? 2 : y > 58 ? 0 : 1];
      });
    }, col("#e4dcc0"));
    const stone = (x, y, s) => part(() => oval(x, y, s, s * 0.7, ball(x, y, s + 1, s, ROCK)), col("#2c2c48"));
    stone(10, 53, 3.5); stone(22, 51, 2); stone(56, 59, 4); stone(49, 61, 2.5); stone(39, 51, 2);
    star(18, 57, 2.6 * pulse(t, 2, 6, 9, 14), col("#d8f8ff"), 0);
    star(34, 59, 2.6 * pulse(t, 18, 22, 25, 30), col("#d8f8ff"), 0);
    star(46, 55, 2.6 * pulse(t, 33, 37, 40, 45), col("#d8f8ff"), 0);
    star(15, 37, 3 * pulse(t, 8, 12, 15, 20), col("#fffbe0"), 0);
    star(53, 37, 3 * pulse(t, 28, 32, 35, 40), col("#fffbe0"), 0);
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_papermaking_stream_yard_16bit;
}
]);
