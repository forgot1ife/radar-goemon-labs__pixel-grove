window.pixelBatch("9591-16bit",[
function(){
const daily_shopping_bag_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BAG = ["#26705e", "#3a9a7c", "#5cc49c", "#86e2bc", "#c4f8e0"];
  const BREAD = ["#8a4616", "#b86a22", "#dc9436", "#f4bc5c", "#ffe09a"];
  const APPLE = ["#7a1020", "#b01c2a", "#e0343a", "#ff6654", "#ffac90"];
  const LEAF = ["#1f5a24", "#358432", "#5ab044", "#96da66", "#d0f4a0"];

  function capsule(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy;
        if (ex * ex + ey * ey > r * r + 0.5) continue;
        px(x, y, pick(ramp, 0.56 - (ex * 0.8 + ey * 0.45) / r * 0.46, x, y, 0.6));
      }
    }
  }

  function art(t) {
    const sway = Math.sin(t * Math.PI / 12);
    const lean = y => Math.round(sway * 1.6 * (60 - y) / 32);
    const hop = ph => Math.round(-3 * Math.max(0, Math.sin((t + ph) * Math.PI / 12)));
    // 奥の持ち手
    move(lean(26), 0, () => part(() => path(bez([21, 34], [20, 13], [46, 13], [45, 34], 30), "#3a9a7c", 3)));
    // フランスパン
    move(lean(22), hop(0), () => {
      part(() => capsule(26, 42, 14, 12, 5.4, BREAD), "#4a2008");
      for (const [x, y] of [[14, 14], [17, 21], [20, 28]]) {
        line(x - 2, y + 3, x + 3, y - 1, "#ffecb4");
        line(x - 1, y + 4, x + 4, y, "#a8581c");
      }
    });
    // 長ねぎ
    move(lean(16), hop(16), () => {
      part(() => poly([[46, 22], [39, 10], [43, 9], [50, 19]], grad(38, 8, 50, 20, LEAF)), "#163a1c");
      part(() => poly([[50, 20], [60, 10], [61, 14], [53, 25]], grad(62, 18, 50, 12, LEAF)), "#163a1c");
      part(() => poly([[47, 21], [50, 8], [54, 7], [53, 22]], cyl(46, 57, LEAF)), "#163a1c");
      part(() => capsule(43, 40, 50, 21, 3.6, ["#8aa8a0", "#c4dcc4", "#e8f6e0", "#ffffff"]), "#28442c");
      line(47, 24, 50, 18, "#8cd060");
      line(50, 24, 52, 19, "#8cd060");
    });
    // りんご
    move(lean(26), hop(8) - 1, () => {
      part(() => {
        oval(32, 29, 7.5, 8, ball(34, 28, 12, 11, APPLE));
        oval(38, 29, 7, 8, ball(34, 28, 12, 11, APPLE));
      }, "#3a0814");
      line(35, 22, 35, 24, "#8a1422");
      part(() => path([[35, 21], [36, 18], [37, 16]], "#8a5428", 2));
      part(() => poly([[38, 19], [42, 15], [46, 16], [42, 20]], grad(46, 20, 38, 15, LEAF)), "#163a1c");
      rect(28, 25, 2, 3, "#ffd0c0"); px(30, 24, "#ffd0c0"); px(28, 25, W);
    });
    // 袋の本体
    part(() => {
      for (let y = 34; y <= 60; y++) {
        const inset = (y - 34) * 0.15 + (y > 57 ? y - 57 : 0);
        const l = 11 + inset + lean(y), r = 56 - inset + lean(y);
        for (let x = Math.round(l); x <= Math.round(r); x++) {
          const u = (x - l) / (r - l);
          let v = 0.88 - u * 0.62 - (y - 34) / 130;
          if (Math.abs(u - 0.2 - (y - 34) / 420) < 0.025) v -= 0.26;
          if (Math.abs(u - 0.8 + (y - 34) / 300) < 0.025) v -= 0.22;
          if (u < 0.06) v += 0.14;
          px(x, y, pick(BAG, v, x, y, 0.8));
        }
      }
    }, "#123c38");
    for (let x = 13; x <= 54; x++) {
      px(x + lean(37), 37, "#26705e");
      if (x % 3) px(x + lean(35), 35, "#d8fff0");
    }
    move(lean(48), 0, () => {
      path(bez([21, 37], [21, 50], [46, 50], [46, 37], 30), "#174a40", 4);
      path(bez([21, 36], [21, 49], [46, 49], [46, 36], 30), "#c4f8e0", 2);
      rect(20, 36, 4, 3, "#86e2bc"); rect(45, 36, 4, 3, "#5cc49c");
      part(() => poly([[28, 56], [29, 51], [34, 49], [40, 50], [39, 54], [33, 57]], "#f4fff8"), "#26705e");
      line(29, 56, 37, 51, "#5cc49c");
    });
  }

  function fx(t) {
    star(9, 27, 3 * pulse(t, 4, 8, 12, 17));
    star(60, 34, 3 * pulse(t, 27, 31, 35, 40));
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_shopping_bag_16bit;
},
function(){
const daily_lunch_box_red_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const RED = ["#6e0c1c", "#98141f", "#c4222a", "#e84440", "#ff7a68"];
  const LID = ["#b41c28", "#d8333a", "#ee504a", "#ff7a66", "#ffa890"];
  const BAND = ["#1c2450", "#2e3c78", "#4a5ca8", "#7a90dc"];
  const CASE = ["#b8905a", "#e0be86", "#f8e2b4", "#fff8e0"];

  function art(t) {
    const u = t % 24;
    const jump = u >= 4 && u <= 14 ? Math.round(-7 * Math.sin((u - 4) / 10 * Math.PI)) : 0;
    const squash = u === 15 || u === 16 ? 2 : u === 17 || u === 3 ? 1 : 0;
    const sweep = 6 + t * 3;
    move(0, jump, () => {
      const tier = (x0, y0, h) => (x, y) => {
        const v = (y - y0) / h;
        return pick(RED, 0.98 - (x - x0) / 66 - Math.max(0, v - 0.35) * 0.55, x, y, 0.9);
      };
      part(() => rr(12, 41, 44, 12, 5, tier(12, 41, 12)));
      part(() => rr(11, 31 + squash, 46, 11 - squash, 3, tier(11, 31 + squash, 11)));
      line(14, 33 + squash, 34, 33 + squash, "#ff9a88");
      line(15, 43, 33, 43, "#ff9a88");
      part(() => rr(10, 17 + squash, 48, 15, 6, (x, y) => {
        const d = x + (y - squash) * 0.9 - sweep;
        if (d > 0 && d < 4) return "#fff0e8";
        if (d > 5 && d < 7) return "#ffc0b0";
        if (y - squash > 27) return pick(RED, 0.95 - (x - 10) / 62, x, y, 0.8);
        return pick(LID, 1.05 - (x - 10) / 70 - (y - squash - 17) / 26, x, y, 0.9);
      }));
      line(12, 28 + squash, 55, 28 + squash, "#8a101c");
      line(14, 19 + squash, 30, 19 + squash, "#ffd4c4");
      path([[12, 25 + squash], [12, 22 + squash], [13, 21 + squash]], "#ffd4c4");
      // ゴムバンド
      part(() => rect(35, 16 + squash, 7, 38 - squash, cyl(34, 43, BAND)), "#141030");
      line(36, 27 + squash, 40, 27 + squash, "#1c2450");
      line(36, 41, 40, 41, "#1c2450");
      line(36, 17 + squash, 36, 52, "#8ca0e8");
      part(() => oval(38, 37, 2.4, 2.4, ball(38, 37, 3, 3, ["#c48a14", "#ffc82a", "#fff08a"])), "#5a3a10");
      // ふたの花飾り
      for (const [dx, dy] of [[0, -2.4], [2.4, -0.6], [1.5, 1.8], [-1.5, 1.8], [-2.4, -0.6]]) {
        oval(21 + dx, 23.5 + squash + dy, 1.4, 1.2, "#fff4f0");
      }
      rect(20, 23 + squash, 3, 2, "#ffc82a");
    });
    // 箸ケース
    part(() => rr(8, 54, 52, 7, 3, grad(30, 63, 30, 53, CASE, 0.6)), "#4a2c18");
    line(11, 55, 44, 55, "#fffdf2");
    line(46, 54, 46, 60, "#a87c48"); line(47, 55, 47, 59, "#fff8e0");
    rect(50, 56, 5, 3, "#c4222a"); px(50, 56, "#ff7a68");
    rect(13, 58, 24, 1, "#e84440");
  }

  function fx(t) {
    star(11, 15, 4 * pulse(t, 14, 18, 22, 28));
    star(58, 25, 3 * pulse(t, 36, 40, 43, 47));
    const u = t % 24;
    if (u >= 15 && u <= 19) {
      part(() => {
        const d = u - 15;
        line(9 - d * 0.4, 51, 7 - d * 0.4, 49 - d * 0.3, "#ffd84a");
        line(59 + d * 0.4, 51, 61 + d * 0.4, 49 - d * 0.3, "#ffd84a");
      }, "#a8501c");
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_lunch_box_red_16bit;
},
function(){
const daily_thermos_flask_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BLACK = ["#1c1424", "#2e2438", "#473a58", "#6c5e82", "#a092b8"];
  const SILVER = ["#4a5270", "#7a85a8", "#aab4d0", "#d4dcee", "#f8fbff"];

  function chrome(sweep) {
    return (x, y) => {
      const d = x + y * 0.42 - sweep;
      if (d >= 0 && d < 3) return W;
      if (d >= 4.5 && d < 5.8) return "#f8fbff";
      const u = (x - 19) / 29;
      const l = u < 0.08 ? 0.45 : u < 0.2 ? 0.7 : u < 0.34 ? 0.95 : u < 0.56 ? 0.68
        : u < 0.68 ? 0.3 : u < 0.76 ? 0.1 : u < 0.92 ? 0.45 : 0.75;
      return pick(SILVER, l, x, y, 0.7);
    };
  }

  function art(t) {
    const sweep = 20 + t * 2;
    // 持ち手
    part(() => path(bez([45, 23], [64, 19], [63, 48], [45, 48], 40), "#473a58", 5));
    path(bez([47, 22], [61, 20], [61, 34], [58, 39], 24), "#8a7ca4");
    // 注ぎ口
    part(() => poly([[22, 20], [13, 14], [8, 13], [8, 16], [12, 18], [20, 29]], grad(12, 26, 18, 14, SILVER)));
    line(10, 14, 20, 21, W);
    part(() => rr(19, 20, 30, 36, 8, chrome(sweep)));
    line(21, 26, 46, 26, "#7a85a8");
    line(21, 27, 46, 27, "#f8fbff");
    line(20, 50, 47, 50, "#7a85a8");
    line(20, 51, 47, 51, "#d4dcee");
    part(() => rr(22, 16, 24, 6, 2, chrome(sweep - 3)));
    part(() => rr(23, 10, 22, 8, 4, cyl(22, 46, BLACK)));
    line(26, 12, 33, 12, "#a092b8");
    part(() => rr(28, 6, 12, 5, 2, cyl(27, 41, BLACK)));
    line(30, 7, 33, 7, "#c8bcdc");
    part(() => rr(17, 54, 34, 7, 3, cyl(16, 52, BLACK)));
    line(20, 55, 33, 55, "#a092b8");
    // 正面の湯のみマーク
    part(() => poly([[28, 36], [39, 36], [37, 43], [30, 43]], cyl(27, 41, ["#14505c", "#1c7884", "#2aa4a8", "#6cdcd0"])), "#173848");
    line(29, 38, 37, 38, "#d8fff8");
  }

  function fx(t) {
    part(() => {
      for (let y = 4; y <= 10; y++) {
        const s = ((y + t) % 8 + 8) % 8;
        if (s > 4) continue;
        const x = 10 + Math.sin((y + t) * Math.PI / 4) * 2;
        px(x, y, W); px(x + 1, y, "#e4e8fc");
      }
    }, "#968db3");
    star(26, 23, 4 * pulse(t, 2, 6, 9, 14), "#d4e4ff", "#4a5270");
    star(55, 56, 3 * pulse(t, 24, 28, 31, 36), "#d4e4ff", "#4a5270");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_thermos_flask_16bit;
},
function(){
const daily_cutting_board_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WOOD = ["#a8682c", "#c4843c", "#d89c52", "#e8b46c", "#f6cc8c"];
  const METAL = ["#5a6282", "#8a94b4", "#b8c2da", "#dce4f4", "#ffffff"];
  const GRIP = ["#1e1018", "#3c2024", "#5e3430", "#8a5444"];
  const CARROT = ["#b03c0c", "#dc5a10", "#f67a18", "#ff9c30", "#ffc060"];

  function slice(cx, cy) {
    part(() => { oval(cx, cy + 3, 6, 4, cyl(cx - 6, cx + 6, CARROT)); }, "#5a1c08");
    part(() => oval(cx, cy, 6, 4, ball(cx, cy, 11, 8, CARROT)), "#8a2c08");
    oval(cx, cy, 3.4, 2, "#ffb448");
    oval(cx, cy, 1.4, 0.8, "#ffd888");
    px(cx - 4, cy - 1, "#fff0c0"); px(cx - 3, cy - 2, "#fff0c0");
  }

  function art(t) {
    // まな板
    part(() => rr(6, 20, 56, 39, 7, grad(30, 62, 30, 46, ["#6a3810", "#8a4e1c", "#a86428"], 0.5)));
    part(() => rr(6, 16, 56, 38, 7, grad(52, 66, 14, 12, WOOD, 0.9)), "#4a240c");
    for (const [y, a] of [[20, 0], [27, 2], [35, 4], [41, 1], [50, 3]]) {
      for (let x = 9; x <= 58; x++) {
        if ((x + a * 7) % 19 > 14) continue;
        px(x, y + Math.round(Math.sin(x * 0.17 + a) * 1.2), "#bc7c38");
      }
    }
    line(12, 17, 54, 17, "#ffe2ac");
    part(() => oval(11.5, 22, 2, 2, "#7a4418"), "#4a240c");
    // 三徳包丁
    part(() => poly([[40, 21], [58, 19], [60, 21], [60, 27], [58, 28], [40, 30]], grad(42, 31, 44, 19, GRIP, 0.6)));
    line(43, 22, 57, 21, "#a86c58");
    for (const x of [46, 53]) { rect(x, 24, 2, 2, "#d4dcee"); px(x, 24, W); }
    const sweep = -26 + t * 3.2;
    part(() => poly([[10, 31], [11, 27], [15, 23], [22, 21], [40, 20], [40, 34], [19, 35], [13, 34]], (x, y) => {
      const d = x - y * 0.9 - sweep;
      if (d >= 0 && d < 3) return W;
      if (y >= 31) return y >= 33 ? "#f4f8ff" : "#dce4f4";
      return pick(METAL, 0.66 - (y - 21) / 34 + (x < 22 ? 0.16 : 0), x, y, 0.7);
    }), "#2a2c48");
    line(12, 30, 39, 29, "#8a94b4");
    line(22, 22, 39, 21, "#eef4ff");
    for (let x = 18; x <= 34; x += 5) { line(x, 33, x + 2, 32, "#aab4d0"); }
    part(() => rect(39, 20, 4, 11, cyl(38, 44, METAL)), "#2a2c48");
    // にんじん
    part(() => poly([[55, 42], [61, 36], [59, 41], [62, 42], [57, 45]], "#4ca838"), "#1c4a1c");
    line(57, 42, 60, 39, "#a0e070");
    part(() => poly([[44, 39], [49, 38], [57, 41], [58, 45], [50, 49], [44, 49]], grad(52, 51, 48, 36, CARROT, 0.7)), "#5a1c08");
    line(50, 40, 51, 43, "#c4500c"); line(54, 43, 54, 46, "#c4500c");
    line(48, 39, 55, 41, "#ffc878");
    part(() => oval(44, 44, 3, 5, ball(44, 43, 6, 9, CARROT)), "#7a2808");
    oval(44, 44, 1.4, 2.8, "#ffc868"); px(44, 44, "#ffe0a0");
    const hop = t >= 30 && t <= 38 ? Math.round(-3 * Math.sin((t - 30) / 8 * Math.PI)) : 0;
    slice(17, 43);
    slice(34, 42);
    move(0, hop, () => slice(26, 48));
  }

  function fx(t) {
    star(13, 27, 5 * pulse(t, 13, 17, 20, 26), "#d4e4ff", "#3a3458");
    star(30, 39, 3 * pulse(t, 28, 31, 34, 38), "#ffe45c", "#8a3a0c");
    star(21, 44, 3 * pulse(t, 38, 41, 44, 48), "#ffe45c", "#8a3a0c");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_cutting_board_16bit;
},
function(){
const daily_frying_pan_egg_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const PAN = ["#1c1626", "#2c2438", "#423856", "#5e5476", "#8a80a4"];
  const YOLK = ["#c45a08", "#ec8410", "#ffac18", "#ffd22c", "#ffee7a"];

  function art(t) {
    // 持ち手
    part(() => line(45, 36, 52, 32, "#a6b0cc", 3), "#2a2c48");
    part(() => line(51, 33, 60, 26, "#423856", 6), "#140c1c");
    line(51, 31, 59, 25, "#8a80a4");
    px(60, 26, "#140c1c"); px(59, 27, "#140c1c"); px(60, 27, "#8a80a4");
    // 本体
    part(() => oval(28, 46, 22, 15, cyl(6, 50, PAN)), "#100a18");
    part(() => oval(28, 42, 22, 15, grad(44, 60, 12, 26, ["#4a4062", "#6a6084", "#8a80a4", "#b4aac8"], 0.6)), "#140c1c");
    oval(28, 42.5, 19, 12.4, grad(16, 28, 40, 58, ["#1c1626", "#2a2236", "#382e4a"], 0.9));
    for (let a = 0.35; a <= 1.9; a += 0.05) px(28 + Math.cos(a) * 17.6, 42.5 + Math.sin(a) * 11, "#5e5476");
    path([[11, 37], [15, 34], [20, 32]], "#4a4062");
    // 白身
    const jig = t * Math.PI / 6;
    oval(27, 43, 19, 13, (x, y) => {
      const dx = (x - 27) / 15.5, dy = (y - 43) / 9.6;
      const a = Math.atan2(dy, dx);
      const edge = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5) + 0.028 * Math.sin(a * 4 + jig);
      const d = Math.hypot(dx, dy) / edge;
      if (d > 1) return null;
      if (d > 0.9) return dy > -0.1 ? (d > 0.96 ? "#c87c28" : "#eeb454") : "#f4e4c4";
      if (d > 0.74 && dx + dy > 0.35) return "#dce0f4";
      return dx + dy < -0.55 ? "#ffffff" : "#fbf8f0";
    });
    // 黄身
    const wob = Math.round(Math.sin(t * Math.PI / 6) * 0.6);
    oval(27.5, 44, 8, 5.6, "#d8c8b8");
    part(() => oval(26 + wob, 40.5, 7.4, 6.4, ball(26 + wob, 40.5, 8.4, 7.4, YOLK)), "#b4560c");
    rect(22 + wob, 37, 3, 2, "#fffbe0"); px(23 + wob, 36, "#fffbe0"); px(22 + wob, 40, "#fffbe0");
    // 油のはぜる泡
    const pops = [[14, 45], [20, 50], [36, 50], [41, 43], [31, 34], [16, 38], [29, 51], [38, 37]];
    pops.forEach(([x, y], i) => {
      const p = (t + i * 5) % 12;
      if (p < 2) px(x, y, "#ffe8a0");
      else if (p < 5) { px(x, y - 1, W); px(x - 1, y, "#ffd868"); px(x + 1, y, "#ffd868"); px(x, y + 1, "#c8841c"); }
      else if (p === 5) { px(x - 2, y - 1, "#ffd868"); px(x + 2, y - 1, "#ffd868"); px(x, y - 2, W); }
    });
  }

  function fx(t) {
    [[17, 0, 11], [29, 6, 7], [40, 11, 12]].forEach(([x0, ph, top]) => {
      part(() => {
        for (let y = top; y <= 30; y++) {
          const s = ((y + t + ph) % 16 + 16) % 16;
          if (s > 10) continue;
          const x = x0 + Math.sin((y + t) * Math.PI / 8 + ph) * 2.4;
          px(x, y, W);
          if (s > 1 && s < 9 && y > top + 3) px(x + 1, y, "#e4e8fc");
        }
      }, "#968db3");
    });
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_frying_pan_egg_16bit;
},
function(){
const daily_kettle_whistle_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const RED = ["#5e0a1a", "#8e1022", "#bc1a28", "#e43234", "#ff6658"];
  const BLACK = ["#1c1424", "#2e2438", "#473a58", "#6c5e82", "#a092b8"];
  const SILVER = ["#5a6282", "#9aa4c4", "#d4dcee", "#ffffff"];

  function art(t) {
    const shake = t % 24 < 12 && t % 4 >= 2 ? 1 : 0;
    // 持ち手（奥の金具から弧を描く）
    move(shake, 0, () => {
      part(() => path(bez([13, 38], [8, 9], [46, 9], [42, 38], 46), "#473a58", 4), "#140c1c");
      path(bez([14, 30], [14, 16], [24, 16], [28, 16], 20), "#8a7ca4");
      part(() => rr(21, 14, 14, 7, 3, grad(28, 23, 28, 13, ["#5a2c14", "#8a4a20", "#b86c30", "#e4a058"], 0.5)), "#2a1008");
      line(23, 16, 31, 16, "#f4bc78");
      // 胴
      part(() => {
        for (let y = 31; y <= 56; y++) {
          const k = (y - 48) / 18.4;
          const half = y < 48 ? 19.5 * Math.sqrt(Math.max(0, 1 - k * k)) : 19.5 - Math.pow((y - 48) / 8, 4) * 2.4;
          for (let x = Math.ceil(28 - half); x <= 28 + half; x++) px(x, y, ball(28, 45, 23, 20, RED));
        }
      }, "#3a0610");
      const gl = Math.round(Math.sin(t * Math.PI / 24) * 2);
      path([[13 + gl, 48], [13 + gl, 43], [15 + gl, 39], [18 + gl, 36]], "#ffb0a4", 2);
      rect(20 + gl, 34, 3, 2, W);
      px(13 + gl, 51, "#ffd8d0");
      // 注ぎ口
      part(() => poly([[40, 43], [50, 29], [56, 32], [57, 36], [46, 51]], grad(54, 46, 42, 32, RED, 0.7)), "#3a0610");
      line(42, 42, 50, 31, "#ff8a7a");
      part(() => oval(53.5, 30, 3.6, 3.2, ball(53.5, 30, 4.4, 4, SILVER)), "#2a2c48");
      px(54, 29, "#3a3458"); px(55, 30, "#3a3458");
      // 花の模様
      for (const [dx, dy] of [[0, -3], [3, -1], [2, 2], [-2, 2], [-3, -1]]) oval(29 + dx, 46 + dy, 1.6, 1.6, "#fff4ec");
      oval(29, 46, 1.3, 1.3, "#ffc82a");
      part(() => rr(11, 55, 35, 5, 2, cyl(10, 46, BLACK)), "#140c1c");
      // ふた
      part(() => oval(28, 32, 11, 3.2, ball(27, 33, 14, 7, RED)), "#3a0610");
      line(21, 30, 29, 29, "#ff9a8c");
      part(() => oval(28, 26, 3.6, 3.2, ball(28, 26, 4.5, 4, BLACK)), "#140c1c");
      px(26, 25, "#d8ccec");
      // 持ち手の付け根
      for (const x of [13, 41]) { part(() => oval(x, 38, 1.8, 1.8, "#d4dcee"), "#2a2c48"); px(x - 1, 37, W); }
    });
  }

  function fx(t) {
    for (let k = 0; k < 3; k++) {
      const p = (t + k * 8) % 24;
      const x = 56 + Math.sin(p * 0.32) * 2.4, y = 25 - p * 0.72;
      const r = 1.2 + Math.min(p, 17) * 0.2 - Math.max(0, p - 18) * 0.5;
      part(() => {
        oval(x, y, r, r * 0.85, W);
        if (p > 4) {
          oval(x - r * 0.8, y + r * 0.4, r * 0.6, r * 0.55, "#eef0ff");
          oval(x + r * 0.6, y + r * 0.5, r * 0.65, r * 0.55, "#dfe2fa");
        }
      }, "#8a82ac");
    }
    if (t % 8 < 5) {
      part(() => {
        line(59, 33, 62, 33, "#ffd84a");
        line(58, 37, 61, 40, "#ffd84a");
      }, "#a8501c");
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_kettle_whistle_16bit;
},
function(){
const daily_soap_pump_white_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WHITE = ["#8a8fb4", "#b4bad8", "#d8def0", "#f0f3fc", "#ffffff"];
  const MINT = ["#4aa894", "#74ccb4", "#a4e8d4", "#d0fcee"];
  const BLUE = ["#1c5cb4", "#2c84e0", "#52b0ff", "#a8e0ff"];

  function foam(x, y, s) {
    const puffs = [[-4.6, 2.2, 3.6], [4.4, 2.4, 3.4], [0, 1, 5.2], [-2.4, -2.6, 3.6], [2.6, -2.2, 3.4], [0.2, -5, 2.4]];
    part(() => {
      for (const [dx, dy, r] of puffs) oval(x + dx * s, y + dy * s, r * s, r * s, "#d4def8");
    }, "#4c4a7c");
    for (const [dx, dy, r] of puffs) oval(x + dx * s - 0.6, y + dy * s - 0.8, r * s - 0.8, r * s - 0.9, "#ffffff");
    px(x + 2 * s, y + 2 * s, "#b8c8f0"); px(x - 3 * s, y + 3 * s, "#b8c8f0");
    px(x + 4 * s, y + s, "#d4def8"); px(x - s, y - s, "#e4ecff");
  }

  function art(t) {
    const down = Math.round(3 * pulse(t, 5, 9, 16, 22));
    const size = t < 8 ? 0.6 : t < 20 ? 0.6 + 0.4 * Math.sin((t - 8) / 12 * Math.PI / 2)
      : t < 36 ? 1 + 0.04 * Math.sin((t - 20) * Math.PI / 4) : 1 - 0.4 * (t - 36) / 12;
    // ポンプの軸
    part(() => rect(31, 20, 7, 10, cyl(30, 39, WHITE)));
    part(() => rr(27, 27, 15, 7, 2, cyl(26, 43, WHITE)), "#3a3862");
    for (let x = 29; x <= 40; x += 3) line(x, 29, x, 32, "#a2a8cc");
    // ヘッドとノズル
    move(0, down, () => {
      part(() => poly([[31, 17], [15, 17], [12, 19], [12, 23], [16, 23], [17, 21], [31, 22]], grad(22, 24, 22, 16, WHITE, 0.5)));
      part(() => rr(28, 15, 14, 9, 3, cyl(27, 43, WHITE)));
      line(30, 16, 37, 16, W);
      line(15, 18, 27, 18, W);
      line(29, 22, 40, 22, "#a2a8cc");
    });
    // ボトル
    part(() => rr(17, 32, 35, 29, 12, cyl(15, 55, WHITE)));
    path([[20, 45], [20, 40], [23, 36], [27, 34]], W, 2);
    line(21, 50, 21, 54, W);
    line(22, 58, 47, 58, "#a2a8cc");
    part(() => rr(23, 39, 23, 17, 5, grad(46, 58, 24, 38, MINT, 0.7)), "#2c7468");
    part(() => {
      poly([[34, 41], [39, 49], [30, 49]], "#2c84e0");
      oval(34.5, 49, 4.6, 4.2, ball(34, 48, 7, 7, BLUE));
    }, "#173a78");
    rect(32, 48, 1, 3, "#e4f6ff"); px(33, 46, "#e4f6ff");
    for (const [x, y, r] of [[27, 44, 1.6], [42, 52, 2], [42, 43, 1]]) {
      oval(x, y, r, r, "#ffffff"); px(x, y, "#c4f0ff");
    }
    foam(16, 17 - 5.4 * size + down, size);
  }

  function fx(t) {
    for (const [x0, y0, d, r] of [[24, 16, 0, 2], [56, 34, 16, 2.6], [10, 36, 32, 2.2]]) {
      const p = (t + d) % 48;
      if (p > 30) continue;
      const x = x0 + Math.sin(p * 0.32) * 2, y = y0 - p * 0.35;
      if (p < 27) {
        part(() => {
          oval(x, y, r, r, "#cfeaff");
          oval(x - 0.5, y - 0.5, r - 1.2, r - 1.2, "#f4fbff");
          px(x - 1, y - 1, W);
        }, "#4a78b8");
      } else {
        part(() => {
          const g = p - 25;
          px(x - g, y, "#cfeaff"); px(x + g, y, "#cfeaff"); px(x, y - g, "#cfeaff"); px(x, y + g, "#cfeaff");
        }, "#4a78b8");
      }
    }
    star(55, 20, 3 * pulse(t, 10, 14, 18, 23), "#a8e0ff", "#3a5898");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_soap_pump_white_16bit;
},
function(){
const daily_towel_folded_pink_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const TOP = ["#f07ea0", "#fc9cb8", "#ffb6cc", "#ffcede", "#ffe6ee"];
  const FRONT = ["#b8486e", "#d6628a", "#ee80a4", "#fa9cba", "#ffbcd0"];
  const LEAF = ["#3c8c58", "#5cb474", "#96dca0"];

  function pile(ramp, l, x, y) {
    const n = ((x * 37 + y * 91 + x * y * 13) % 17 + 17) % 17;
    return pick(ramp, l + (n === 0 ? 0.22 : n === 7 ? -0.2 : 0), x, y, 0.9);
  }

  function fold(y, h, dx, tone) {
    part(() => rr(8 + dx, y, 48, h, Math.floor(h / 2), (x, yy) => {
      const v = (yy - y) / (h - 1);
      return pile(FRONT, tone - v * 0.55 - (x - 8 - dx) / 200, x - dx, yy);
    }), "#5a1c3c");
    for (let x = 14 + dx; x <= 50 + dx; x += 3) px(x, y + 1, "#ffd0e0");
  }

  function flower(cx, cy, s) {
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 2 / 5 - Math.PI / 2;
        oval(cx + Math.cos(a) * 3 * s, cy + Math.sin(a) * 2.5 * s, 2 * s, 1.7 * s, "#ffffff");
      }
    }, "#b4486e");
    oval(cx, cy, 1.6 * s, 1.3 * s, "#ffc82a");
    px(cx - 1, cy - 1, "#fff0a0");
  }

  function art(t) {
    const breathe = wave(t, 24);
    const puff = Math.round(breathe * 1.4);
    const dxA = Math.round(wave(t, 48) * 1.3), dxB = Math.round(wave(t, 48, -0.9) * 1.3), dxC = Math.round(wave(t, 48, -1.8) * 1.3);
    // 三つ折りの下二段
    fold(47, 12, dxC, 0.82);
    fold(38 - Math.max(0, puff), 12 + Math.max(0, puff), dxB, 0.9);
    move(dxA, -puff, () => {
      // 上の段の厚み
      part(() => rr(8, 33, 48, 11, 5, (x, y) => pile(FRONT, 0.95 - (y - 33) / 17 - (x - 8) / 220, x, y)), "#5a1c3c");
      // 右側のふくらみ
      part(() => poly([[52, 22], [58, 20], [60, 24], [59, 34], [55, 42], [52, 40]], grad(60, 40, 52, 22, FRONT, 0.8)), "#5a1c3c");
      // 上面
      part(() => poly([[14, 19], [18, 17], [53, 17], [58, 19], [56, 26], [54, 36], [50, 39], [12, 39], [8, 36], [9, 30], [11, 23]], (x, y) =>
        pile(TOP, 1.06 - (x - 8) / 100 - (y - 17) / 42, x, y)), "#5a1c3c");
      for (let x = 17; x <= 52; x += 4) px(x, 16, "#ffd8e6");
      line(17, 18, 47, 18, "#fff0f6");
      // 織り柄の帯
      for (let y = 19; y <= 37; y++) {
        const x = Math.round(46 - (y - 19) * 0.22);
        for (let i = -3; i <= 4; i++) px(x + i, y, i === -3 || i === 4 ? "#c85078" : "#ee7ca0");
        if (y % 3) { px(x - 1, y, "#ffffff"); px(x + 2, y, "#ffffff"); }
      }
      part(() => poly([[25, 30], [31, 30], [33, 33], [28, 34]], grad(33, 34, 26, 29, LEAF)), "#2c6440");
      part(() => poly([[16, 30], [13, 34], [16, 36], [20, 32]], grad(14, 36, 20, 30, LEAF)), "#2c6440");
      flower(22, 27, 1.15);
      flower(34, 24, 0.75);
      for (const [x, y] of [[29, 21], [39, 32], [15, 23]]) { px(x, y, W); px(x + 1, y, "#fff0f6"); }
    });
  }

  function fx(t) {
    star(9, 14, 3.4 * pulse(t, 6, 11, 15, 21), "#ff9ab8", "#8a2c54");
    star(59, 12, 3 * pulse(t, 20, 25, 29, 34), "#ff9ab8", "#8a2c54");
    star(60, 52, 3 * pulse(t, 34, 39, 42, 47), "#ff9ab8", "#8a2c54");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_towel_folded_pink_16bit;
},
function(){
const daily_watering_can_green_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const GREEN = ["#10582c", "#1a7c38", "#2ca446", "#58c856", "#a8ee80"];

  function art(t) {
    const bob = t % 24 < 12 ? 0 : 1;
    move(0, bob, () => {
      // 上の持ち手
      part(() => path(bez([13, 33], [6, 8], [34, 9], [33, 33], 46), "#2ca446", 4), "#0c3420");
      path(bez([13, 27], [11, 15], [22, 14], [27, 18], 24), "#a8ee80");
      // 注ぎ口
      part(() => poly([[33, 42], [49, 22], [54, 27], [39, 55], [34, 55]], grad(50, 46, 36, 30, GREEN, 0.7)), "#0c3420");
      line(36, 42, 49, 25, "#a8ee80");
      part(() => line(35, 37, 44, 32, "#2ca446", 2), "#0c3420");
      // 胴
      part(() => rr(9, 30, 29, 29, 4, cyl(8, 40, GREEN)), "#0c3420");
      line(13, 36, 13, 53, "#c8fca0");
      line(14, 37, 14, 46, "#a8ee80");
      line(10, 52, 36, 52, "#10582c");
      line(10, 53, 36, 53, "#58c856");
      line(10, 37, 36, 37, "#10582c");
      line(10, 38, 36, 38, "#58c856");
      part(() => oval(23, 31, 14.5, 3.6, cyl(8, 38, GREEN)), "#0c3420");
      oval(23, 31, 11.5, 2.2, "#0c3c22");
      oval(24, 32, 9, 1, "#2a8cc8");
      // 正面の葉マーク
      part(() => poly([[18, 49], [19, 44], [23, 41], [29, 40], [28, 45], [24, 49]], "#eaffd8"), "#10582c");
      line(19, 49, 26, 43, "#58c856");
      // ハス口
      part(() => poly([[48, 22], [52, 16], [61, 26], [54, 29]], grad(60, 28, 50, 18, GREEN, 0.6)), "#0c3420");
      part(() => line(53, 16, 60, 25, "#d4f4b0", 2), "#10582c");
      for (let i = 0; i < 4; i++) px(54 + i * 2, 18 + i * 2.4, "#10582c");
    });
  }

  function fx(t) {
    const lanes = [[55, 17, 0.28, -0.42], [58, 20, 0.22, -0.2], [60, 24, 0.1, 0.05]];
    lanes.forEach(([x0, y0, vx, vy], k) => {
      for (let i = 0; i < 6; i++) {
        const p = (t + i * 4 + k) % 24;
        const x = x0 + vx * p, y = y0 + vy * p + p * p * 0.074;
        if (y > 58) continue;
        part(() => {
          px(x, y, "#e4fbff"); px(x, y + 1, "#6cccff");
          if (p > 5) { px(x, y + 2, "#3aa4ec"); px(x + 1, y + 1, "#6cccff"); }
        }, "#1f68b0");
      }
    });
    const s = t % 6;
    part(() => {
      px(58 - s, 61 - (s > 2 ? 5 - s : s), "#9ce0ff");
      px(60 + s * 0.6, 61 - (s > 2 ? 5 - s : s), "#9ce0ff");
      line(56, 62, 62, 62, "#6cccff");
    }, "#1f68b0");
    star(45, 12, 3 * pulse(t, 8, 12, 16, 21), "#9ce8ff", "#1f68b0");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_watering_can_green_16bit;
},
function(){
const daily_calendar_desk_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const PAPER = ["#c4c9e0", "#dce0f0", "#eef0fa", "#fbfcff", "#ffffff"];
  const STAND = ["#70749c", "#9298bc", "#b4bad6", "#d0d4ea"];
  const RING = ["#5a6282", "#9aa4c4", "#d4dcee", "#ffffff"];

  // 紙面。上端19を軸に縦を k 倍へ縮めて描く
  function page(k, flare, shade) {
    const Y = y => 19 + (y - 19) * k;
    part(() => poly([[11, 19], [50, 19], [52 + flare, Y(56)], [9 - flare, Y(56)]], shade), "#3c3862");
    if (k < 0.3) return;
    const cell = (x, y, w, h, c) => {
      const top = Math.round(Y(y));
      rect(x, top, w, Math.max(1, Math.round(Y(y + h)) - top), c);
    };
    cell(12, 21, 38, 7, "#e84a50");
    cell(12, 21, 38, 1, "#ff8a84");
    cell(12, 27, 38, 1, "#b42c40");
    for (const x of [26, 30, 34]) cell(x, 23, 2, 2, "#ffffff");
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        const x = 13 + c * 5 + (c > 3 ? 1 : 0), y = 31 + r * 5;
        const red = c === 0 || (r === 1 && c === 3) || (r === 3 && c === 2);
        cell(x, y, 3, 3, red ? "#e8363e" : c === 6 ? "#44b0f4" : "#3a68d8");
        cell(x, y, 1, 1, red ? "#ff9a94" : "#9cc8ff");
      }
    }
  }

  function art(t) {
    const p = Math.max(0, Math.min(1, (t - 12) / 24));
    const a = p * Math.PI;
    part(() => poly([[49, 17], [53, 17], [62, 53], [61, 56], [50, 59]], grad(62, 55, 50, 20, STAND, 0.6)), "#2c2848");
    line(54, 24, 60, 52, "#d0d4ea");
    part(() => poly([[8, 56], [53, 56], [52, 60], [9, 60]], grad(10, 56, 52, 61, ["#9298bc", "#b4bad6", "#d0d4ea"], 0.5)), "#2c2848");
    // めくれた紙が奥へ抜けていく
    if (p > 0.5 && p < 1) {
      const h = Math.round(9 * Math.sin((p - 0.5) * 2 * Math.PI));
      if (h > 0) part(() => poly([[13, 17], [48, 17], [50, 17 - h], [11, 17 - h]], grad(48, 17, 14, 6, STAND, 0.5)), "#3c3862");
    }
    page(1, 0, grad(52, 66, 16, 18, PAPER, 0.7));
    const today = Math.floor(t / 6) % 2 === 0;
    for (const [x, y] of [[33, 40], [34, 40], [35, 40], [32, 41], [32, 42], [32, 43], [36, 41], [36, 42], [36, 43], [33, 44], [34, 44], [35, 44]]) {
      px(x, y, today ? "#ff8a20" : "#ffc44a");
    }
    if (p > 0 && p < 0.5) {
      const k = Math.cos(a), flare = Math.round(Math.sin(a) * 3);
      page(k, flare, grad(46, 19 + 37 * k + 6, 24, 14, PAPER, 0.8));
      const edge = 19 + 37 * k;
      line(10 - flare, edge, 51 + flare, edge, "#9298bc");
      line(11 - flare, edge - 1, 50 + flare, edge - 1, "#ffffff");
      poly([[52 + flare, edge], [52 + flare - 7, edge], [52 + flare, edge - 6 * Math.sin(a)]], "#c4c9e0");
    }
    // リング
    for (let x = 14; x <= 46; x += 8) {
      oval(x + 1, 21, 1.5, 1, "#3c3862");
      part(() => rr(x, 12, 3, 10, 1, cyl(x - 1, x + 3, RING)), "#2c2848");
      px(x, 13, W);
    }
  }

  function fx(t) {
    star(59, 14, 3.4 * pulse(t, 34, 38, 41, 46));
    star(9, 26, 3 * pulse(t, 2, 6, 9, 14));
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_calendar_desk_16bit;
}
]);
