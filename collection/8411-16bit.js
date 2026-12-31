window.pixelBatch("8411-16bit",[
function(){
const ui_coop_revive_heart_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const GR = ["#14703a", "#22a447", "#52d84e", "#a8f766", "#eaffb8"];
  const PK = ["#8a1650", "#c8286a", "#f24c88", "#ff7eaa", "#ffb0cc", "#ffe0ec"];
  function heart(cx, cy, s) {
    const f = (u, v) => Math.pow(u * u + v * v - 1, 3) - u * u * v * v * v <= 0;
    for (let y = Math.floor(cy - s * 1.3); y <= cy + s * 1.3; y++) {
      for (let x = Math.floor(cx - s * 1.3); x <= cx + s * 1.3; x++) {
        const u = (x - cx) / s * 1.02, v = -(y - cy) / s + 0.12;
        if (!f(u, v)) continue;
        const l = 0.62 - u * 0.25 + v * 0.3 - (u * u + v * v) * 0.12;
        px(x, y, pick(PK.slice(0, 5), l, x, y, 0.7));
      }
    }
  }
  function art(t) {
    const q = (t + 24) % 48;
    const prog = Math.min(1, (q + 1) / 36);
    const full = q >= 35 && q < 44;
    const top = -Math.PI / 2;
    const ringPx = (ro, ri, fn) => {
      for (let y = -30; y <= 30; y++) for (let x = -30; x <= 30; x++) {
        const d = Math.hypot(x, y);
        if (d > ro || d < ri) continue;
        let a = (Math.atan2(y, x) - top) / (Math.PI * 2);
        if (a < 0) a += 1;
        const c = fn(a, d, x, y);
        if (c) px(34 + x, 34 + y, c);
      }
    };
    part(() => ringPx(28.3, 21.2, (a, d, x, y) => pick(["#2a2442", "#3a3458", "#514a76"], 0.5 + (x + y) / 80 + (d < 23 ? 0.3 : 0), 34 + x, 34 + y, 0.5)));
    ringPx(27.2, 22.3, (a, d, x, y) => {
      if (a > prog) return null;
      if (full && q % 4 < 2) return d > 25 ? "#eaffb8" : "#a8f766";
      return pick(GR.slice(0, 4), 0.55 - (x + y) / 85 + (d > 25.4 ? 0.2 : d < 23.6 ? -0.25 : 0), 34 + x, 34 + y, 0.4);
    });
    for (let k = 0; k < 12; k++) {
      const a = top + k * Math.PI / 6;
      if (k / 12 > prog) px(34 + Math.cos(a) * 25, 34 + Math.sin(a) * 25, "#8a82b4");
    }
    if (prog < 1) {
      const a = top + prog * Math.PI * 2;
      const hx = 34 + Math.cos(a) * 24.7, hy = 34 + Math.sin(a) * 24.7;
      part(() => O(hx, hy, 3, 3, ball(hx, hy, 3, 3, ["#a8f766", "#eaffb8", "#ffffff"])), "#14703a");
      spark(hx, hy, 2 + (t % 4 < 2 ? 1 : 0), "#a8f766");
    }
    const jump = q >= 35 && q < 45 ? [2, 4, 5, 4, 2, 0, 1, 2, 1, 0][q - 35] : 0;
    const beat = q % 12 < 2 ? 0.7 : 0;
    const s = 13 + beat + jump * 0.45;
    const hy = 34 - Math.round(jump * 0.5);
    part(() => heart(34, hy, s), "#4a0c30");
    R(26, hy - 8, 4, 2, "#ffe0ec"); R(25, hy - 6, 2, 3, "#ffe0ec");
    px(31, hy - 8, W);
    part(() => { R(32, hy - 4, 5, 13, "#fffefd"); R(28, hy, 13, 5, "#fffefd"); }, "#8a1650");
    R(32, hy + 7, 5, 2, "#ffc8dc"); R(28, hy + 3, 4, 2, "#ffc8dc"); R(37, hy + 3, 4, 2, "#ffc8dc");
    if (q >= 36 && q < 46) {
      const d = 10 + (q - 36) * 2.4;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.39;
        spark(34 + Math.cos(a) * Math.min(d, 29), 34 + Math.sin(a) * Math.min(d, 29), q < 42 ? 2 : 1, "#ffb0cc");
      }
    }
    for (let k = 0; k < 3; k++) {
      const u = (t + k * 16) % 48;
      if (u < 14) {
        const x = [16, 53, 45][k], y = [44, 40, 20][k] - Math.floor(u / 2);
        G(x - 1, y, "#ff7eaa"); G(x + 1, y, "#ff7eaa"); R(0, 0, 0, 0, K); G(x, y + 1, "#ff7eaa");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_coop_revive_heart_16bit;
},
function(){
const airport_follow_me_car_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const YL = ["#9a6204", "#d49408", "#ffc414", "#ffe040", "#fff6a0"];
  const BK = ["#100c18", "#201a2c", "#342c44", "#524866"];
  const GL = ["#1c4a78", "#2e78b0", "#58b0dc", "#a8e4f8", "#e8fcff"];
  const BL = ["#0c2a90", "#1c58e0", "#3c9cff", "#90dcff", "#eaffff"];
  const SV = ["#4d5573", "#8791ad", "#c2cbe0", "#f2f6ff"];
  function wheel(x, y, t) {
    part(() => O(x, y, 8, 8, ball(x, y, 8, 8, BK)));
    part(() => O(x, y, 4, 4, ball(x, y, 4, 4, SV)), "#100c18");
    for (let k = 0; k < 3; k++) {
      const a = t / 12 * Math.PI * 2 / 3 + k * Math.PI * 2 / 3;
      L(x, y, x + Math.cos(a) * 3.5, y + Math.sin(a) * 3.5, "#4d5573");
    }
    px(x, y, W);
    for (let k = 0; k < 4; k++) {
      const a = t / 12 * Math.PI / 2 + k * Math.PI / 2;
      px(x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5, "#8791ad");
    }
  }
  function art(t) {
    const b = t % 8 < 4 ? 0 : 1;
    const k = t % 12;
    const lit = Math.floor(t / 6) % 2;
    // 屋根の案内板と回転灯
    part(() => { R(21, 20 + b, 2, 6, SV[1]); R(39, 20 + b, 2, 6, SV[1]); });
    part(() => R(14, 13 + b, 34, 10, grad(13, 23, ["#2c2440", "#201a2c"])));
    R(15, 14 + b, 32, 1, "#ffd530"); R(15, 21 + b, 32, 1, "#ffd530");
    for (let i = 0; i < 3; i++) {
      const x = 20 + i * 9, on = Math.floor(t / 4) % 3 === i;
      const c = on ? "#fff6a0" : "#c48a0c";
      R(x, 17 + b, 5, 2, c); L(x + 3, 15 + b, x + 6, 17 + b, c, 1); L(x + 3, 20 + b, x + 6, 18 + b, c, 1); px(x + 5, 17 + b, c); px(x + 5, 18 + b, c);
    }
    part(() => R(26, 11 + b, 11, 2, SV[2]));
    part(() => { R(27, 6 + b, 9, 5, vcyl(27, 36, BL)); O(31, 6 + b, 4, 3, ball(31, 6 + b, 4, 3, BL)); }, "#0a1650");
    const face = Math.round(31 + Math.cos(t / 12 * Math.PI * 2) * 3);
    R(face, 5 + b, 2, 5, "#eaffff");
    const dir = Math.cos(t / 12 * Math.PI * 2);
    if (Math.abs(dir) > 0.4) {
      const s = dir > 0 ? 1 : -1, x = 31 + s * 7;
      L(x, 7 + b, x + s * 7, 7 + b, "#90dcff"); L(x, 5 + b, x + s * 5, 3 + b, "#3c9cff"); L(x, 10 + b, x + s * 5, 11 + b, "#3c9cff");
    } else spark(31, 7 + b, 3, "#90dcff");
    // 車体
    part(() => P([[16, 25 + b], [43, 25 + b], [52, 37 + b], [13, 37 + b]], grad(25, 37, ["#fff6a0", "#ffe040", "#ffc414"])));
    part(() => { P([[18, 28 + b], [28, 28 + b], [28, 36 + b], [16, 36 + b]], grad(28, 36, GL.slice(1, 4).reverse())); P([[31, 28 + b], [42, 28 + b], [48, 36 + b], [31, 36 + b]], grad(28, 36, GL.slice(1, 4).reverse())); });
    L(21, 34 + b, 26, 29 + b, "#e8fcff"); L(35, 34 + b, 40, 29 + b, "#e8fcff");
    part(() => P([[8, 37 + b], [53, 37 + b], [62, 41 + b], [62, 52 + b], [7, 52 + b], [6, 40 + b]], grad(37, 53, ["#ffe040", "#ffc414", "#ffc414", "#d49408"])));
    for (let y = 41; y < 51; y += 5) for (let x = 7; x < 62; x += 5) {
      if (((x - 7) / 5 + (y - 41) / 5) % 2 === 0) R(x, y + b, Math.min(5, 62 - x), 5, y < 45 ? "#342c44" : "#201a2c");
    }
    L(8, 38 + b, 53, 38 + b, "#fff6a0"); L(54, 39 + b, 60, 41 + b, "#fff6a0");
    L(29, 39 + b, 29, 50 + b, "#9a6204");
    R(24, 39 + b, 3, 1, "#f2f6ff");
    part(() => { R(57, 42 + b, 5, 4, lit ? "#ffffff" : "#ffe8a0"); R(6, 42 + b, 3, 4, "#ff4a48"); });
    part(() => R(6, 49 + b, 57, 3, hcyl(48, 53, SV)));
    part(() => { AR(18, 53, 10, 10, Math.PI, Math.PI * 2, BK[2], 2); AR(49, 53, 10, 10, Math.PI, Math.PI * 2, BK[2], 2); });
    wheel(18, 53, t); wheel(49, 53, t);
    if (t % 6 < 3) { G(7, 57, "#c2cbe0"); G(6, 58, "#c2cbe0"); } else { G(8, 60, "#c2cbe0"); G(6, 61, "#c2cbe0"); }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return airport_follow_me_car_16bit;
},
function(){
const portuguese_azulejo_chapel_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WL = ["#8b93b0", "#bcc5dc", "#e4eaf6", "#ffffff"];
  const CO = ["#0e1e70", "#1c3cb4", "#2e66e0", "#74a8ff"];
  const RF = ["#7a2418", "#ac3c20", "#da6030", "#f8944c"];
  const SG = ["#6a6478", "#948e9e", "#bcb6c0", "#dcd8dc"];
  function tile(x, y, kind) {
    R(x, y, 7, 7, "#eef4ff");
    R(x + 6, y, 1, 7, "#b4c4e8"); R(x, y + 6, 7, 1, "#b4c4e8");
    if (kind) {
      for (const [a, b] of [[2, 0], [3, 0], [0, 2], [0, 3], [5, 2], [5, 3], [2, 5], [3, 5]]) px(x + a, y + b, "#2e66e0");
      R(x + 2, y + 2, 2, 2, "#0e1e70");
      for (const [a, b] of [[1, 1], [4, 1], [1, 4], [4, 4]]) px(x + a, y + b, "#1c3cb4");
    } else {
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [5, 0], [4, 0], [5, 1], [0, 5], [1, 5], [0, 4], [5, 5], [4, 5], [5, 4]]) px(x + a, y + b, "#1c3cb4");
      R(x + 2, y + 1, 2, 4, "#2e66e0"); R(x + 1, y + 2, 4, 2, "#2e66e0"); R(x + 2, y + 2, 2, 2, "#eef4ff");
    }
  }
  function art(t) {
    part(() => { R(32, 4, 3, 8, "#ffd45c"); R(29, 6, 9, 2, "#ffd45c"); }, "#6a4008");
    part(() => R(25, 15, 17, 13, vcyl(25, 42, WL)));
    part(() => P([[23, 16], [33, 10], [34, 10], [44, 16]], grad(10, 16, RF.slice().reverse())));
    part(() => { O(33, 20, 5, 4, "#2a2448"); R(28, 20, 11, 7, "#2a2448"); });
    const sw = Math.round(wave(t, 24) * 2);
    part(() => { L(33, 17, 33 + sw / 2, 20, "#b9781c"); P([[32 + sw / 2, 19], [34 + sw / 2, 19], [36 + sw, 24], [30 + sw, 24]], vcyl(30 + sw, 36 + sw, ["#7a4a10", "#c8861e", "#ffd45c", "#fff4b0"])); R(29 + sw, 24, 9, 1, "#e0a42c"); }, "#2a1804");
    px(33 + sw * 2 / 1.5, 26, "#ffd45c");
    // 屋根と壁
    part(() => P([[7, 33], [23, 24], [44, 24], [60, 33]], grad(24, 33, ["#f8944c", "#da6030", "#ac3c20"])));
    for (let y = 27; y < 33; y += 3) for (let x = 12 + (y % 2) * 2; x < 56; x += 4) if (x > 23 - (y - 24) * 1.7 && x < 44 + (y - 24) * 1.7) px(x, y, "#7a2418");
    part(() => R(9, 33, 49, 27, "#ffffff"));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) tile(13 + i * 7, 33 + j * 7 - (j === 3 ? 1 : 0), (i + j) % 2);
    part(() => { R(9, 33, 4, 27, vcyl(9, 13, WL)); R(55, 33, 3, 27, vcyl(54, 58, WL)); });
    part(() => R(7, 32, 53, 3, hcyl(31, 36, WL)));
    // 扉
    part(() => { O(34, 46, 8, 7, "#f2f6ff"); R(26, 46, 17, 14, "#f2f6ff"); });
    part(() => { O(34, 47, 6, 6, vcyl(28, 40, ["#3e2014", "#613420", "#8a502c", "#b4743c"])); R(28, 47, 13, 13, vcyl(28, 40, ["#3e2014", "#613420", "#8a502c", "#b4743c"])); });
    L(34, 42, 34, 59, "#3e2014"); L(31, 45, 31, 59, "#613420"); L(37, 45, 37, 59, "#613420");
    px(32, 52, "#ffd45c"); px(36, 52, "#ffd45c");
    part(() => { O(34, 37, 3, 3, "#ffd45c"); }, "#0e1e70");
    O(34, 37, 1, 1, "#2e66e0");
    part(() => { R(5, 60, 57, 3, hcyl(59, 64, SG)); });
    for (let x = 9; x < 62; x += 8) px(x, 61, SG[0]);
    const sweep = t * 4 - 40;
    for (let y = 35; y < 60; y++) {
      const x = Math.round(sweep + (60 - y) * 0.7);
      for (let d = 0; d < 2; d++) if (x + d > 13 && x + d < 55 && (x + d < 26 || x + d > 42)) G(x + d, y, d ? "#c8e4ff" : "#ffffff");
    }
    twinkle(t, 6, 16, 37, "#74a8ff");
    twinkle(t, 18, 51, 44, "#74a8ff");
    twinkle(t, 30, 19, 55, "#74a8ff");
    twinkle(t, 40, 45, 28);
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return portuguese_azulejo_chapel_16bit;
},
function(){
const spore_moss_blowgun_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BM = ["#4a3410", "#7a5a18", "#a88a28", "#d4b844", "#f2e27c"];
  const MS = ["#163c22", "#24622a", "#3c9432", "#6cc43c", "#b4ec5c"];
  const JD = ["#08524a", "#0f8a70", "#28c49a", "#7cf0c4", "#e0fff0"];
  function art(t) {
    const kick = t % 48 >= 8 && t % 48 < 12 ? 1 : 0;
    const a = [9 - kick, 58 + kick], b = [45 - kick, 25 + kick];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    const nx = -dy / d, ny = dx / d;
    const at = (s, o = 0) => [a[0] + dx * s + nx * o, a[1] + dy * s + ny * o];
    part(() => P([at(0, -4), at(1, -4), at(1, 4), at(0, 4)], (x, y) => {
      const v = ((x - a[0]) * nx + (y - a[1]) * ny) / 4.5;
      return pick(BM, Math.max(0, Math.cos((v - 0.45) * 1.15)), x, y, 0.6);
    }));
    for (const s of [0.22, 0.52, 0.8]) {
      part(() => L(...at(s, -4), ...at(s, 4), BM[3], 2), "#3a2808");
    }
    L(...at(0.05, 2), ...at(0.95, 2), "#f2e27c");
    part(() => L(...at(0, -3), ...at(0, 3), "#613420", 4));
    const m = at(1);
    part(() => O(m[0], m[1], 4, 4, ball(m[0], m[1], 4, 4, BM)));
    O(m[0] + 1, m[1] - 1, 2, 2, "#2a1c06");
    // 絡みつく苔と赤い実
    for (const [s, o, r] of [[0.12, 2, 4], [0.19, -3, 3], [0.38, 3, 3], [0.45, -2, 4], [0.55, -3, 3], [0.68, 3, 4], [0.73, 0, 3], [0.9, -3, 3]]) {
      const p = at(s, o);
      part(() => { O(p[0], p[1], r, r - 1, ball(p[0], p[1], r, r - 1, MS, 1)); for (let k = 0; k < 5; k++) px(p[0] + Math.cos(k * 1.3 + s * 9) * r, p[1] + Math.sin(k * 1.3 + s * 9) * r, MS[2 + k % 2]); }, "#0e2816");
      px(p[0] - 1, p[1] - 1, MS[4]);
    }
    PA([at(0.1, -2), at(0.3, 3), at(0.5, -3), at(0.7, 3), at(0.88, -2)], "#3c9432");
    for (const [s, o] of [[0.15, -5], [0.34, 5], [0.6, -5], [0.64, 6], [0.93, 4]]) {
      const p = at(s, o);
      part(() => O(p[0], p[1], 2, 2, ball(p[0], p[1], 2, 2, ["#6e0f24", "#b81830", "#f04438", "#ff9a80"])), "#3a0610");
      G(p[0] - 1, p[1] - 1, "#ffe0d8");
    }
    // 翡翠の矢羽
    const tie = at(0.86, 3);
    const sw = wave(t, 24);
    for (const [i, len] of [[0, 17], [1, 13]]) {
      const ex = tie[0] + 4 + i * 8 + sw * 1.5, ey = tie[1] + len - i * 2;
      part(() => {
        const mx = (tie[0] + ex) / 2, my = (tie[1] + ey) / 2;
        L(...tie, mx, my, JD[1]);
        P([[mx - 1, my - 3], [mx + 4, my], [ex + 1, ey + 2], [mx - 2, my + 6], [mx - 4, my + 1]], (x, y) => pick(JD.slice(1), 0.8 - (x - mx + 4) / 14 - (y - my) / 30, x, y, 0.7));
        L(mx, my - 1, ex, ey + 1, "#e0fff0");
      }, "#053028");
      if ((t + i * 12) % 24 < 8) spark((tie[0] + ex) / 2 - 2, (tie[1] + ey) / 2 + 2, 2, "#7cf0c4");
    }
    part(() => O(tie[0], tie[1], 2, 2, "#d42a35"));
    // 胞子粒
    for (let i = 0; i < 3; i++) {
      const s = ((t - 8 - i * 5 + 48) % 48) / 30;
      if (s > 1) continue;
      const x = 48 + s * [4, 9, 11][i] + wave(s * 24 + i * 5, 12), y = 21 - s * [13, 10, 2][i];
      const r = s < 0.75 ? 2 : 1;
      part(() => O(x, y, r, r, ball(x, y, r, r, ["#62d84c", "#b8ff78", "#f4ffd8"])), "#1c6a2c");
      for (let k = 0; k < 4; k++) G(x + [r + 2, -r - 2, 0, 0][k], y + [0, 0, r + 2, -r - 2][k], "#8cf060");
    }
    if (t % 48 >= 6 && t % 48 < 14) spark(48, 21, [1, 2, 3, 4, 3, 2, 2, 1][t % 48 - 6], "#b8ff78");
    else { G(47, 21, "#b8ff78"); if (t % 8 < 4) G(49, 19, "#b8ff78"); }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return spore_moss_blowgun_16bit;
},
function(){
const star_moss_dew_cushion_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const MS = ["#12402a", "#1e6630", "#349434", "#5cc03a", "#94e44a", "#d4fc7c"];
  const DW = ["#2a7ea0", "#56b4cc", "#96e0e8", "#d4fcf4", "#ffffff"];
  const SO = ["#2e1a14", "#4c2c1c", "#6e442a", "#94643c"];
  function star5(x, y, r, c, hi) {
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * Math.PI * 2 / 5 + (x * 7 + y) % 3 * 0.3;
      L(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, c);
      px(x + Math.cos(a) * r, y + Math.sin(a) * r, hi);
    }
    R(x - 1, y - 1, 2, 2, hi);
  }
  function art(t) {
    part(() => { O(34, 55, 28, 7, ball(34, 53, 30, 10, SO)); });
    for (let i = 0; i < 18; i++) px(10 + (i * 29) % 48, 55 + (i * 5) % 7, i % 3 ? "#b88a58" : "#1e100a");
    part(() => {
      O(34, 42, 26, 16, ball(34, 40, 28, 19, MS.slice(0, 5), 1));
      O(18, 48, 12, 9, ball(18, 46, 13, 11, MS.slice(0, 5), 1));
      O(50, 48, 12, 9, ball(50, 46, 13, 11, MS.slice(0, 5), 1));
      O(27, 35, 11, 9, ball(27, 34, 13, 11, MS.slice(1, 5), 1));
      O(45, 37, 10, 8, ball(45, 36, 12, 10, MS.slice(1, 5), 1));
      for (let k = 0; k < 34; k++) {
        const a = k / 34 * Math.PI * 2;
        const x = 34 + Math.cos(a) * 25, y = 45 + Math.sin(a) * (Math.sin(a) < 0 ? 18 : 12);
        star5(Math.round(x), Math.round(y), 3, MS[2], MS[Math.sin(a) < 0 ? 4 : 2]);
      }
    }, "#082416");
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 7; i++) {
        const x = 11 + i * 8 + (row % 2) * 4, y = 31 + row * 6 + (i % 2);
        const u = (x - 34) / 26, v = (y - 44) / 17;
        if (u * u + v * v > 1) continue;
        const k = Math.max(2, Math.min(4, 3 - Math.round(u + v * 1.4)));
        for (const [dx, dy] of [[1, 1], [0, 2], [2, 0]]) star5(x + dx, y + dy, 4, MS[0], MS[0]);
        star5(x, y, 4, MS[k], MS[k + 1]);
        px(x, y - 1, "#f4ffc0");
      }
    }
    // 胞子の柄
    const sw = Math.round(wave(t, 48));
    for (const [x, y, h] of [[12, 42, 10], [57, 42, 12], [44, 30, 11], [23, 31, 8]]) {
      part(() => { L(x, y, x + sw, y - h, "#c46a28"); O(x + sw, y - h - 2, 1, 2, "#ff9c40"); }, "#4a1c08");
      px(x + sw - 1, y - h - 3, "#ffd07a");
    }
    // 朝露
    const drops = [[19, 35, 6], [35, 27, 7], [50, 37, 6]];
    drops.forEach(([x, y, r], i) => {
      const k = (t - i * 16 + 48) % 48;
      const q = k < 10 ? [1, 2, 1, -1, -1, 0, 1, 0, -1, 0][k] : 0;
      const rx = r + (q > 0 ? 1 : 0) - (q < 0 ? 1 : 0), ry = r - (q > 1 ? 1 : 0) + (q < 0 ? 1 : 0) - 1;
      const cy = y + r - ry - 1;
      O(x + 1, y + r - 1, r, 2, MS[0]);
      part(() => O(x, cy, rx, ry, (a, b) => {
        const u = (a - x) / rx, v = (b - cy) / ry;
        return pick(DW.slice(0, 4), 0.35 + u * 0.28 + v * 0.5, a, b, 0.6);
      }), "#14546c");
      R(x - 3, cy - 3, 3, 2, W); px(x - 3, cy - 1, W);
      px(x + 2, cy + 3, "#eaffe0"); px(x + 3, cy + 2, "#eaffe0");
      if (k < 10) spark(x - 3, cy - 4, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][k], "#d4fcf4");
    });
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 12) % 48;
      if (u < 24) G([8, 60, 27, 46][i] + Math.round(wave(u, 16)), [34, 30, 20, 18][i] - u / 4, u % 6 < 3 ? "#f4ffb0" : "#b4ec5c");
    }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return star_moss_dew_cushion_16bit;
},
function(){
const mon_hourglass_sand_cat_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SD = ["#7a4410", "#b06c14", "#dc9a1e", "#f8c434", "#ffe270", "#fff8c0"];
  const speck = (ramp, base) => (x, y) => {
    const h = (x * 37 + y * 91 + x * y * 7) % 29;
    const c = base(x, y);
    const i = ramp.indexOf(c);
    if (h === 0) return ramp[Math.min(ramp.length - 1, i + 2)];
    if (h === 7) return ramp[Math.max(0, i - 1)];
    return c;
  };
  function sand(cx, cy, rx, ry) { return speck(SD, ball(cx, cy, rx, ry, SD.slice(1, 5), 0.8)); }
  function art(t) {
    const bob = Math.round(wave(t, 48));
    const tw = t % 24 >= 4 && t % 24 < 12 ? [1, 2, 0, -1, 2, 1, -1, 0][t % 24 - 4] : 0;
    // 砂だまり
    part(() => { P([[8, 62], [14, 59], [26, 57], [42, 57], [54, 60], [58, 62]], speck(SD, grad(57, 64, ["#f8c434", "#dc9a1e", "#b06c14"]))); }, "#4a2408");
    // 渦巻く尻尾
    const sw = wave(t, 24) * 2;
    const tail = [[36, 52], [46, 55], [54, 50], [57, 42], [54 + sw / 2, 35], [50 + sw, 31]];
    part(() => {
      for (let i = 1; i < tail.length; i++) {
        const w = 9 - i;
        L(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], i > 3 ? SD[4] : SD[2], w);
      }
      PA(tail, SD[4], 1);
    }, "#4a2408");
    // 胴と足
    part(() => O(29, 47, 13, 12, sand(29, 46, 15, 14)), "#4a2408");
    part(() => { O(19, 55, 7, 5, sand(19, 54, 8, 7)); O(40, 55, 6, 5, sand(40, 54, 7, 7)); }, "#4a2408");
    part(() => { R(23, 47, 5, 11, sand(24, 49, 6, 12)); R(31, 47, 5, 11, sand(32, 49, 6, 12)); O(24, 58, 3, 2, SD[4]); O(34, 58, 3, 2, SD[4]); }, "#4a2408");
    for (const x of [23, 25, 33, 35]) px(x, 59, SD[1]);
    // 胸の砂時計
    part(() => { P([[26, 41], [33, 41], [30, 45], [33, 49], [26, 49], [29, 45]], "#d8fcff"); }, "#6e3808");
    R(26, 40, 8, 1, "#8a4a10"); R(26, 50, 8, 1, "#8a4a10");
    R(28, 42, 4, 1, SD[3]); R(29, 43, 2, 1, SD[3]); px(29 + (t % 4 < 2), 45 + Math.floor(t / 4) % 3, SD[2]); R(28, 48, 4, 1, SD[3]);
    // 耳
    part(() => {
      P([[14, 24 + bob], [8 - tw, 5 + bob + Math.abs(tw)], [26, 16 + bob]], sand(15, 14, 12, 14));
      P([[34, 15 + bob], [50 + tw, 5 + bob + Math.abs(tw)], [45, 25 + bob]], sand(42, 14, 12, 14));
    }, "#4a2408");
    part(() => {
      P([[15, 21 + bob], [11 - tw, 9 + bob + Math.abs(tw)], [22, 17 + bob]], "#e8806a");
      P([[38, 16 + bob], [47 + tw, 9 + bob + Math.abs(tw)], [43, 21 + bob]], "#e8806a");
    }, 0);
    // 頭
    part(() => {
      O(30, 28 + bob, 18, 14, sand(30, 27 + bob, 21, 17));
      P([[13, 29 + bob], [8, 35 + bob], [18, 39 + bob]], SD[3]);
      P([[47, 29 + bob], [52, 35 + bob], [42, 39 + bob]], SD[2]);
    }, "#4a2408");
    O(30, 35 + bob, 8, 5, speck(SD, () => SD[5]));
    const blink = t >= 36 && t < 39;
    for (const x of [21, 39]) {
      if (blink) { AR(x, 27 + bob, 4, 3, 0.2, 2.9, "#4a2408", 2); continue; }
      part(() => O(x, 29 + bob, 4, 5, grad(24 + bob, 34 + bob, ["#0c4a3a", "#0f7a5a", "#28c48a", "#8cf8c0"])), "#2a1408");
      R(x - 1, 26 + bob, 2, 7, "#10281c");
      R(x - 3, 26 + bob, 3, 2, W); px(x + 2, 32 + bob, "#e0fff0");
    }
    R(29, 33 + bob, 3, 2, "#c8505a"); px(30, 35 + bob, "#6e2a10");
    PA([[26, 36 + bob], [28, 38 + bob], [30, 36 + bob], [32, 38 + bob], [34, 36 + bob]], "#6e2a10");
    R(15, 35 + bob, 4, 2, "#ff9a7a"); R(42, 35 + bob, 4, 2, "#ff9a7a");
    for (const [x0, y0, x1, y1] of [[13, 34, 5, 32], [13, 37, 5, 39], [47, 34, 55, 32], [47, 37, 55, 39]]) L(x0, y0 + bob, x1, y1 + bob, "#8a4a10");
    part(() => { P([[30, 17 + bob], [33, 21 + bob], [30, 25 + bob], [27, 21 + bob]], "#4ae0e8"); }, "#6e3808");
    px(29, 20 + bob, W);
    // 尻尾先の金砂の渦
    for (let i = 0; i < 16; i++) {
      const s = ((t + i * 3) % 24) / 24;
      const a = i * 0.9 + t / 24 * Math.PI * 2;
      const r = 3 + s * 8;
      const x = 50 + sw + Math.cos(a) * r, y = 30 + Math.sin(a) * r * 0.6 - s * 4 + (i % 3) * s * 12;
      G(x, y, i % 3 ? "#f8c434" : "#ffe270");
      if (i % 2 === 0 && s < 0.6) { G(x + 1, y, "#dc9a1e"); G(x, y + 1, "#b06c14"); }
    }
    for (let i = 0; i < 6; i++) {
      const s = (t + i * 8) % 24;
      G(58 + (i % 3) * 2 + Math.round(wave(s + i * 4, 12)), 36 + s, s < 12 ? "#dc9a1e" : "#b06c14");
    }
    twinkle(t, 2, 57, 17);
    twinkle(t, 26, 8, 48);
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_hourglass_sand_cat_16bit;
},
function(){
const japanese_shichirin_grill_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const CL = ["#8a6244", "#b08a64", "#d4b48a", "#ecd6ac", "#fcefcc"];
  const BR = ["#6e4410", "#a8741c", "#e0ac34", "#ffe278", "#fff8c8"];
  const SV = ["#4d5573", "#8791ad", "#c2cbe0", "#f2f6ff"];
  function art(t) {
    const p = (Math.sin(t / 24 * Math.PI * 2) + 1) / 2;
    part(() => { R(12, 58, 10, 5, CL[1]); R(46, 58, 10, 5, CL[0]); });
    const body = vcyl(5, 63, CL, 0.7);
    part(() => { P([[6, 30], [62, 30], [61, 45], [57, 58], [52, 61], [16, 61], [11, 58], [7, 45]], body); });
    for (let i = 0; i < 50; i++) {
      const x = 10 + (i * 31) % 48, y = 40 + (i * 13) % 19;
      px(x, y, x > 40 ? CL[0] : x > 22 ? CL[1] : CL[2]);
    }
    for (const y of [40, 55]) {
      part(() => { for (let x = 7; x <= 61; x++) { const u = (x - 34) / 28; const yy = y + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 3); if (y === 55 && (x < 12 || x > 56)) continue; R(x, yy, 1, 3, vcyl(5, 63, BR)); } }, "#4a2a08");
    }
    // 通気口
    part(() => { R(24, 46, 21, 11, vcyl(24, 45, BR)); });
    part(() => { R(26, 48, 17, 7, "#2a0c10"); });
    for (let x = 27; x < 42; x += 2) {
      const h = 2 + Math.round((Math.sin(x * 1.7 + t / 12 * Math.PI) + 1) * 1.2);
      R(x, 55 - h, 2, h, "#c42818"); R(x, 55 - Math.max(1, h - 2), 1, Math.max(1, h - 2), p > 0.5 ? "#ffc43a" : "#ff7a1c");
    }
    R(34, 47, 1, 9, BR[2]); px(34, 46, BR[4]);
    part(() => O(44, 51, 2, 2, ball(44, 51, 2, 2, BR)), "#4a2a08");
    // 口と炭
    part(() => O(34, 30, 28, 10, vcyl(6, 62, CL.slice(1))), "#4a2a18");
    O(34, 30, 24, 8, "#8a6244");
    O(34, 31, 23, 7, "#2a0c10");
    O(34, 32, 16 + Math.round(p * 3), 5, p > 0.6 ? "#a42010" : "#741410");
    const coals = [[18, 31, 0], [28, 28, 5], [41, 28, 11], [50, 31, 3], [23, 34, 14], [35, 33, 8], [45, 34, 19]];
    for (const [x, y, ph] of coals) {
      const g = (Math.sin((t + ph) / 24 * Math.PI * 2) + 1) / 2;
      part(() => P([[x - 6, y], [x - 3, y - 3], [x + 4, y - 3], [x + 6, y + 1], [x + 2, y + 3], [x - 4, y + 2]], ball(x, y, 7, 4, ["#1c1020", "#342238", "#54384c"])), "#12060c");
      L(x - 4, y + 1, x + 3, y + 2, g > 0.35 ? "#ff5a1c" : "#c42818", 2);
      L(x - 1, y - 1, x + 2, y, g > 0.55 ? "#ffc43a" : "#e8481c");
      if (g > 0.75) px(x, y, "#fff4a0");
    }
    // 焼き網
    for (let x = 15; x <= 53; x += 6) {
      const u = (x - 34) / 24, h = Math.round(Math.sqrt(1 - u * u) * 8);
      L(x, 29 - h, x, 29 + h, x < 30 ? SV[3] : SV[2]);
      L(x + 1, 29 - h, x + 1, 29 + h, SV[0]);
    }
    for (const y of [25, 29, 33]) {
      const u = (y - 29) / 8.6, w = Math.round(Math.sqrt(1 - u * u) * 25);
      L(34 - w, y, 34 + w, y, SV[2]);
    }
    part(() => AR(34, 29, 25, 9, 0, Math.PI * 2, (x, y) => vcyl(9, 59, SV)(x, y), 2), "#2a2a44");
    // 熱気と火の粉
    for (let i = 0; i < 9; i++) {
      const s = ((t + i * 16 / 3) % 24) / 24;
      const x = 17 + (i * 17) % 35 + Math.round(wave(s * 24 + i * 5, 16) * 2), y = 27 - s * (16 + (i * 7) % 8);
      if (s < 0.35) { G(x, y, "#fff4a0"); G(x + 1, y, "#ffc43a"); G(x, y + 1, "#ff7a1c"); G(x - 1, y, "#ffc43a"); G(x, y - 1, "#ffc43a"); }
      else if (s < 0.7) { G(x, y, "#ffc43a"); G(x, y + 1, "#ff5a1c"); }
      else G(x, y, "#e8481c");
    }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_shichirin_grill_16bit;
},
function(){
const fx_peacock_feather_fan_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const TL = ["#063a44", "#0a6660", "#12946c", "#2ec470", "#8cf08c"];
  const GD = ["#8a5408", "#c88a10", "#f4c428", "#fff07a"];
  const HUE = ["#ff5a78", "#ff9c3a", "#ffe23c", "#6cf06c", "#3ce0f0", "#5a8cff", "#c47aff"];
  function feather(a, len, i, t) {
    const sx = Math.sin(a), cy = -Math.cos(a);
    const nx = -cy, ny = sx;
    const bx = 34, by = 58;
    const at = (d, o) => [bx + sx * d + nx * o, by + cy * d + ny * o];
    const ex = at(len, 0);
    part(() => {
      P([at(6, -1), at(len * 0.55, -4), at(len - 3, -7), at(len + 6, -4), at(len + 8, 0), at(len + 6, 4), at(len - 3, 7), at(len * 0.55, 4), at(6, 1)], (x, y) => {
        const d = (x - bx) * sx + (y - by) * cy, o = (x - bx) * nx + (y - by) * ny;
        const barb = Math.floor((d - Math.abs(o) * 1.2) / 2.2) & 1;
        const l = Math.max(0, Math.min(4, Math.floor(d / len * 3) + barb + (o < 0 ? 1 : 0)));
        return TL[l];
      });
    }, "#042430");
    L(...at(2, 0), ...at(len - 4, 0), "#e8d478");
    part(() => O(ex[0], ex[1], 5, 5, ball(ex[0], ex[1], 5, 5, GD)), "#0a4a3a");
    const c = at(len - 1, 0);
    O(c[0], c[1], 3, 3, HUE[(i + Math.floor(t / 4)) % 7]);
    const c2 = at(len - 2, 0);
    O(c2[0], c2[1], 2, 2, "#14186a");
    px(c2[0] - 1, c2[1] - 1, "#ffffff");
  }
  function art(t) {
    // 0-27 全開, 28-35 閉じる, 36-47 ぱっと開く
    const spread = t < 28 ? 1 : t < 36 ? 1 - (t - 27) / 8 * 0.72 : [0.28, 0.28, 0.45, 0.72, 0.95, 1.04, 1.05, 1.03, 1.0, 0.96, 0.98, 1][t - 36];
    const lenK = spread < 1 ? 0.86 + 0.14 * spread : 1;
    const sway = wave(t, 24) * 0.02;
    for (const i of [0, 6, 1, 5, 2, 4, 3]) {
      const a = (i - 3) * 0.34 * spread + sway;
      const len = (38 - Math.abs(i - 3) * 4.6) * lenK;
      feather(a, len, i, t);
      if (t >= 38 && t < 44) {
        for (let k = 0; k < 3; k++) G(34 + Math.sin(a) * (len + 9 - k * 2 - (t - 38)), 58 - Math.cos(a) * (len + 9 - k * 2 - (t - 38)), k ? "#8cf0ff" : "#ffffff");
      }
    }
    part(() => O(34, 57, 6, 5, ball(34, 56, 7, 7, GD)), "#4a2a04");
    part(() => O(34, 57, 3, 2, ball(34, 57, 3, 2, ["#063a44", "#12946c", "#8cf08c"])), "#4a2a04");
    px(32, 55, W);
    for (let i = 0; i < 14; i++) {
      const s = (t + i * 7) % 48;
      const x = 8 + (i * 23) % 53 + Math.round(wave(s + i, 24) * 2), y = 54 - (i * 11) % 44 - s % 24 / 3;
      const c = HUE[(i + Math.floor(t / 6)) % 7];
      if (s % 24 < 6) { G(x, y, "#ffffff"); G(x + 1, y, c); G(x - 1, y, c); G(x, y + 1, c); G(x, y - 1, c); }
      else if (s % 24 < 16) G(x, y, c);
    }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_peacock_feather_fan_16bit;
},
function(){
const medical_suture_scissors_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const ST = ["#3c4668", "#636f94", "#97a4c4", "#cad6ea", "#ffffff"];
  function art(t) {
    const k = t % 24;
    const open = k < 6 ? 0.38 : k < 9 ? 0.38 - (k - 5) * 0.1 : k < 14 ? 0.06 : k < 20 ? 0.06 + (k - 13) * 0.05 : 0.38;
    const px0 = 33, py0 = 33, base = -Math.PI * 0.75;
    const half = s => {
      const ab = base + s * open, ux = Math.cos(ab), uy = Math.sin(ab);
      const nx = -uy * s, ny = ux * s;
      const at = (d, o) => [px0 + ux * d + nx * o, py0 + uy * d + ny * o];
      // 持ち手
      const ring = [px0 - ux * 20 - nx * 6, py0 - uy * 20 - ny * 6];
      part(() => {
        PA([[px0, py0], [px0 - ux * 8 - nx * 1.5, py0 - uy * 8 - ny * 1.5], [px0 - ux * 14 - nx * 3.5, py0 - uy * 14 - ny * 3.5]], ST[2], 4);
        O(ring[0], ring[1], 6.5, 6.5, (x, y) => Math.hypot(x - ring[0], y - ring[1]) < 3.3 ? null : ball(ring[0], ring[1], 7.5, 7.5, ST, 0.5)(x, y));
      });
      AR(ring[0], ring[1], 5, 5, 3.4, 4.8, "#ffffff");
      // 刃
      part(() => {
        P([at(-2, -3), at(15, -3), at(28, -1), at(29, 1), at(22, 3), at(-2, 3)], (x, y) => {
          const o = (x - px0) * nx + (y - py0) * ny, d = (x - px0) * ux + (y - py0) * uy;
          if (s < 0 && Math.hypot(d - 22, o - 3.2) < 2.7) return null;
          const lit = (x - px0) * -0.6 + (y - py0) * -0.8;
          const oo = (nx * -0.6 + ny * -0.8) * o;
          return ST[Math.max(0, Math.min(4, Math.round(2.4 + oo * 0.55 + (lit > 30 ? 0.6 : 0))))];
        });
      });
      L(...at(2, -0.5), ...at(24, -0.5), s < 0 ? "#ffffff" : "#cad6ea");
      return at;
    };
    half(1);
    const hook = half(-1);
    part(() => O(px0, py0, 3, 3, ball(px0, py0, 3, 3, ST)));
    L(px0 - 1, py0 + 1, px0 + 1, py0 - 1, ST[0]);
    // 掬った糸
    const h = hook(22, 3);
    const hx = Math.round(h[0]), hy = Math.round(h[1]);
    const sag = Math.round(wave(t, 24) * 2);
    part(() => PA([[hx - 6, hy + 14 + sag], [hx - 5, hy + 7], [hx, hy], [hx + 6, hy - 1], [hx + 13, hy + 4 - sag], [hx + 18, hy + 3]], "#3c7cf0"), "#142a6a");
    PA([[hx - 5, hy + 7], [hx, hy]], "#9ccaff");
    if (k >= 10 && k < 18) spark(hx, hy, [2, 3, 4, 5, 4, 3, 2, 1][k - 10], "#8cf0ff");
    if (k >= 8 && k < 11) { const tip = hook(29, -4); L(tip[0] - 4, tip[1] + 1, tip[0] - 2, tip[1] - 2, "#5a9cff"); G(tip[0] + 2, tip[1] - 4, "#5a9cff"); G(tip[0] - 5, tip[1] + 5, "#5a9cff"); }
    twinkle(t, 2, 20, 20, "#8cf0ff");
    twinkle(t, 28, 51, 55, "#8cf0ff");
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_suture_scissors_16bit;
},
function(){
const camel_cushioned_foot_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const FUR = ["#6e4018", "#9a6024", "#c68a38", "#e4b05a", "#f8d68a"];
  const PAD = ["#5a3a34", "#83584a", "#ac7c64", "#cfa488"];
  const SAND = ["#b0742c", "#d69c44", "#f0c468", "#ffe29c"];
  function art(t) {
    const k = t % 24;
    const lift = [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 4, 6, 8, 9, 9, 9, 8, 7, 5, 3, 1, 0, 0, 0][k];
    const sq = [3, 4, 3, 2, 1, 0, 0, 0, 0, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 0, 0, 1, 2, 3][(k + 23) % 24];
    const s = Math.max(0, sq);
    const fy = 52 - lift;
    // 砂地
    part(() => P([[5, 58], [16, 56], [34, 57], [52, 56], [62, 58], [62, 62], [5, 62]], grad(56, 63, ["#ffe29c", "#f0c468", "#d69c44"])), "#6e4410");
    for (let i = 0; i < 24; i++) px(7 + (i * 19) % 54, 59 + i % 3, i % 2 ? SAND[0] : SAND[3]);
    O(34, 59, 20 - lift + s, 2, "#b0742c");
    // 脚
    part(() => {
      P([[24, 4], [43, 4], [40, 18], [39, 28], [44, fy - 13], [23, fy - 13], [28, 28], [27, 18]], vcyl(22, 45, FUR, 0.8));
    });
    part(() => O(33, 24, 8, 6, ball(33, 23, 9, 8, FUR.slice(1))), "#6e4018");
    for (let i = 0; i < 22; i++) {
      const x = 27 + (i * 11) % 14, y = 6 + (i * 7) % Math.max(10, fy - 22);
      L(x, y, x - 1, y + 2, x > 36 ? FUR[1] : FUR[4]);
    }
    for (let x = 25; x <= 41; x += 4) P([[x - 2, 4], [x + 2, 4], [x, 9 + (x % 3)]], FUR[1]);
    // 足裏クッション
    part(() => O(34, fy + 2, 24 + s, 6 - Math.floor(s / 2), ball(34, fy - 1, 28 + s, 10, ["#4a2a28", "#7a4c40", "#a8705a", "#d09a7c", "#e8bc9c"])), "#2a1414");
    AR(34, fy + 2, 20 + s, 4 - Math.floor(s / 2), 0.5, 2.6, "#4a2a28");
    // 二本の指
    for (const [cx, sign] of [[24 - Math.ceil(s / 2), -1], [44 + Math.ceil(s / 2), 1]]) {
      part(() => O(cx, fy - 7, 10, 7, ball(cx, fy - 8, 12, 10, FUR)), "#3e2008");
      part(() => { P([[cx - 3 + sign * 3, fy - 3], [cx + 3 + sign * 3, fy - 3], [cx + 2 + sign * 4, fy + 1], [cx - 1 + sign * 4, fy + 1]], grad(fy - 3, fy + 1, ["#8a7078", "#5a444e", "#33222c"])); }, "#1c1018");
      px(cx - 1 + sign * 3, fy - 2, "#e8d8d8");
      for (let i = 0; i < 4; i++) L(cx - 6 + i * 4, fy - 12 + (i % 2), cx - 7 + i * 4, fy - 9 + (i % 2), FUR[4]);
    }
    L(34, fy - 10, 34, fy, "#3e2008", 2);
    part(() => { O(34, fy - 14, 10, 4, ball(34, fy - 15, 12, 6, FUR)); }, 0);
    for (let x = 25; x <= 43; x += 3) L(x, fy - 14, x + 1, fy - 11 + (x % 2), x > 34 ? FUR[1] : FUR[4]);
    // 着地の砂煙
    const d = (k - 21 + 24) % 24;
    if (d < 10) {
      for (const sign of [-1, 1]) {
        const x = 34 + sign * (22 + d * 0.45), y = 57 - d * 0.6;
        const r = d < 3 ? 3 : d < 7 ? 2 : 1;
        part(() => O(x, y, r, r, ball(x, y, r, r, SAND.slice(1))), "#9a6820");
        G(x + sign * 2, y - r - 2 - d / 3, SAND[2]); G(x - sign * 3, y - r - 3, SAND[1]);
      }
    }
    twinkle(t, 8, 11, 48);
    twinkle(t, 32, 57, 42);
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return camel_cushioned_foot_16bit;
}
]);
