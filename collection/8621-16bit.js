window.pixelBatch("8621-16bit",[
function(){
const sci_bernoulli_ball_funnel_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const jx = Math.round(1.3 * Math.sin(t * TAU / 8) * (0.7 + 0.3 * wave(t, 48)));
    const jy = Math.round(wave(t, 12) * 1.1);
    const GL = "#3c6ca8";
    // 息を送るゴム管
    part(() => path([...bez([8, 16], [10, 2], [24, 5], 14), ...bez([24, 5], [34, 5], [34, 12], 10)], "#e0584c", 5));
    path([...bez([8, 15], [11, 2], [24, 4], 14), ...bez([24, 4], [33, 4], [33, 10], 10)], "#ffa090");
    part(() => poly([[5, 15], [12, 15], [11, 22], [6, 22]], grad(5, 18, 12, 18, ["#fff4b0", "#e8b030", "#a86c08"], 0.3)), "#3d2204");
    // 漏斗の硝子
    const cone = [[30, 20], [38, 20], [56, 40], [12, 40]];
    part(() => {
      poly(cone, (x, y) => {
        const half = 4 + (y - 20) * 0.9, u = (x - 34) / half;
        if (u < -0.72) return u < -0.86 ? "#e8fbff" : "#b4e0f4";
        if (u > 0.8) return "#7cb4dc";
        if (u > -0.5 && u < -0.32) return "#ffffff";
        return "#d4f0fc";
      });
      rect(30, 10, 9, 11, (x) => x < 32 ? "#e8fbff" : x > 36 ? "#7cb4dc" : "#c4e8f8");
    }, GL);
    part(() => rect(29, 10, 11, 3, "#b4e0f4"), GL);
    line(31, 11, 37, 11, "#ffffff");
    path(ring(34, 40, 22, 3, 40, Math.PI, TAU), GL);
    // 下向きの気流
    const flow = (p, ph) => {
      for (let i = 0; i < p.length; i++) {
        const m = (i - t + ph + 96) % 8;
        if (m < 5) {
          const c = m < 2 ? "#9ce4ff" : "#2c8ce0";
          px(p[i][0], p[i][1], c); px(p[i][0] + 1, p[i][1], "#1c5cb8");
        }
      }
    };
    flow([...bez([33, 13], [33, 22], [28, 29], 16), ...bez([28, 29], [17, 40], [18, 47], 18), ...bez([18, 47], [18, 54], [9, 60], 14)], 0);
    flow([...bez([35, 13], [35, 22], [40, 29], 16), ...bez([40, 29], [51, 40], [50, 47], 18), ...bez([50, 47], [50, 54], [59, 60], 14)], 3);
    flow(bez([34, 14], [34, 22], [34, 28], 14), 5);
    // 吸いつくピンポン球
    const bx = 34 + jx, by = 41 + jy;
    part(() => oval(bx, by, 12, 12, ball(bx, by, 13, 13, ["#8c94bc", "#b4bcd8", "#d8deee", "#f4f6fc", "#ffffff"], 0.7)), "#2c2c54");
    path(ring(bx, by, 9, 4, 20, 0.35, 2.5), "#c4cce4");
    rect(bx - 6, by - 6, 3, 2, W); px(bx - 6, by - 4, W);
    rect(bx - 1, by + 1, 7, 2, "#f08418"); px(bx + 6, by + 2, "#f08418");
    // 手前の漏斗の口
    path(ring(34, 40, 22, 3, 48, 0, Math.PI), GL, 2);
    path(ring(34, 39, 21, 3, 40, 0.3, 2.8), "#e8fbff");
    path([[29, 21], [15, 37]], "#ffffff");
    // 震えの線と気流の矢じり
    if (t % 8 < 4) {
      path([[bx - 16, by - 2], [bx - 17, by + 3]], "#2c8ce0");
      path([[bx + 16, by - 2], [bx + 17, by + 3]], "#2c8ce0");
    } else {
      path([[bx - 15, by + 5], [bx - 14, by + 9]], "#2c8ce0");
      path([[bx + 15, by + 5], [bx + 14, by + 9]], "#2c8ce0");
    }
    for (const [x, s] of [[9, -1], [59, 1]]) part(() => poly([[x + s * 2, 61], [x - s * 5, 59], [x - s * 1, 55]], "#4cb4f4"), "#14346c");
    twinkle(t, 8, 20, 32, 3);
    twinkle(t, 30, bx + 7, by - 7, 4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_bernoulli_ball_funnel_16bit;
},
function(){
const terr_tufa_moss_waterfall_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const TUF = ["#4a3828", "#6e563c", "#947852", "#b89c70", "#dcc498"];
    const MOS = ["#103818", "#1c5c20", "#34862a", "#5cb432", "#9cdc48", "#d4f478"];
    // 岩壁
    part(() => poly([[13, 18], [20, 8], [30, 6], [45, 7], [53, 14], [57, 28], [62, 38], [63, 56], [5, 56], [6, 40], [11, 30]], (x, y) => {
      let l = 0.7 - (x - 34) / 80 - (y - 30) / 100 + (hash((x >> 1) * 17 + (y >> 2) * 93) - 0.5) * 0.35;
      if ((x + Math.floor(3 * Math.sin(y / 5))) % 7 === 0) l -= 0.25;
      return pick(TUF, l, x, y, 0.7);
    }));
    // 滝つぼ
    part(() => oval(34, 56, 29, 6, grad(34, 49, 34, 63, ["#a8ecf4", "#58c0dc", "#2c88bc", "#1c5c94"], 1)), "#0c3058");
    // 段ごとの苔の丸屋根
    const steps = [[33, 13, 15, 6], [21, 27, 11, 5], [46, 25, 11, 5], [32, 39, 13, 5.5], [14, 46, 9, 4.5], [52, 43, 10, 5]];
    function cushion(s, i) {
      const [x, y, rx, ry] = s;
      part(() => {
        poly([[x - rx, y], [x + rx, y], [x + rx - 3, y + 8], [x + 2, y + 6], [x - rx + 3, y + 9]], grad(x - rx, y, x + rx, y + 10, TUF.slice(0, 4).reverse(), 0.8));
      }, "#2c1c10");
      part(() => {
        oval(x, y, rx, ry, ball(x, y, rx + 1, ry + 1, MOS, 1));
        for (let k = -2; k <= 2; k++) {
          const cx = x + k * rx * 0.38, cy = y + 2 - Math.abs(k) * 0.3 + (hash(i * 7 + k) * 3);
          oval(cx, cy, 2.6, 2.6, ball(cx, cy - 1, 3.5, 3.5, MOS, 0.8));
        }
      }, "#0c2810");
      for (let k = 0; k < rx * 1.6; k++) {
        const qx = x + (hash(k + i * 31) - 0.5) * rx * 1.6, qy = y + (hash(k * 3 + i) - 0.65) * ry * 1.4;
        px(qx, qy, k % 3 ? "#9cdc48" : "#d4f478");
      }
    }
    // 白糸の水
    function thread(x, y0, y1, ph, wide) {
      for (let y = y0; y <= y1; y++) {
        const m = ((y - t * 2 + ph) % 12 + 12) % 12;
        const dx = Math.round(Math.sin(y * 0.3 + ph) * 0.6);
        px(x + dx, y, m < 4 ? "#ffffff" : m < 8 ? "#c8f4fc" : "#7cccdc");
        if (wide && m < 7) px(x + dx + 1, y, m < 3 ? "#e8fcff" : "#8cd4e4");
      }
    }
    steps.slice(0, 1).forEach(cushion);
    [[23, 16, 27, 0, 1], [27, 18, 39, 5, 0], [34, 18, 38, 2, 1], [40, 17, 26, 8, 0], [44, 17, 25, 3, 1]].forEach(a => thread(...a));
    cushion(steps[1], 1); cushion(steps[2], 2);
    [[15, 30, 46, 4, 1], [19, 31, 45, 9, 0], [25, 31, 39, 1, 0], [38, 29, 40, 7, 0], [44, 29, 56, 2, 1], [49, 29, 43, 10, 0], [54, 28, 43, 6, 0]].forEach(a => thread(...a));
    cushion(steps[3], 3); cushion(steps[4], 4); cushion(steps[5], 5);
    [[24, 43, 56, 3, 1], [29, 44, 55, 8, 0], [35, 44, 57, 0, 1], [41, 43, 55, 6, 0], [11, 49, 56, 2, 0], [17, 50, 57, 7, 0], [50, 47, 56, 11, 1], [56, 47, 55, 4, 0]].forEach(a => thread(...a));
    // しぶき
    for (const [i, x] of [[0, 15], [1, 25], [2, 35], [3, 45], [4, 52]]) {
      const u = (t + i * 5) % 12;
      path(ring(x, 57, 2 + u * 0.5, 1 + u * 0.15, 14), u < 6 ? "#ffffff" : "#a8ecf4");
      oval(x, 56, 2, 1, "#ffffff");
      px(x - 2 - u * 0.3, 55 - Math.sin(u / 12 * Math.PI) * 4, "#ffffff");
      px(x + 2 + u * 0.3, 55 - Math.sin(u / 12 * Math.PI) * 3, "#e8fcff");
    }
    twinkle(t, 3, 27, 10, 3, "#f8ffb0", "#1c5c20");
    twinkle(t, 19, 50, 23, 3, "#f8ffb0", "#1c5c20");
    twinkle(t, 33, 30, 37, 3, "#f8ffb0", "#1c5c20");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_tufa_moss_waterfall_16bit;
},
function(){
const bg_stained_glass_workshop_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    // 工房の壁と床
    part(() => poly([[5, 14], [8, 8], [15, 5], [53, 5], [60, 8], [63, 14], [63, 62], [5, 62]], (x, y) => {
      let l = 0.75 - Math.hypot(x - 34, y - 24) / 70;
      const row = Math.floor(y / 5);
      if (y % 5 === 0 || (x + (row & 1) * 5) % 11 === 0) l -= 0.25;
      return pick(["#2c1a28", "#46283a", "#64404a", "#88605a"], l, x, y, 0.8);
    }));
    // アーチの高窓
    part(() => poly([[15, 40], [15, 16], ...bez([15, 16], [34, 0], [53, 16], 16), [53, 40]], "#8a5a30"), "#241008");
    poly([[17, 39], [17, 17], ...bez([17, 17], [34, 3], [51, 17], 16), [51, 39]], grad(20, 8, 45, 40, ["#fffef0", "#fff2b4", "#d4eefc", "#a8d4f4"], 1));
    oval(42, 15, 3, 3, "#ffffff");
    line(34, 10, 34, 39, "#8a5a30"); line(17, 21, 51, 21, "#8a5a30");
    // 立てかけた色ガラス板
    const panes = [[11, 22, 6, 0], [18, 17, 7, 2], [26, 23, 6, 1], [33, 19, 7, 3], [41, 24, 6, 0], [48, 18, 6, 2], [55, 25, 4, 1]];
    const HUE = [["#7c0c20", "#c4202c", "#f04438", "#ff9c84"], ["#0c2878", "#1c54c4", "#3c8cf0", "#a0d0ff"], ["#a86008", "#e8a410", "#ffd42c", "#fff4a0"], ["#0c5430", "#148c48", "#34c464", "#a4f4a8"]];
    panes.forEach((p, i) => {
      const [x, y, w, h] = p;
      const gleam = (t * 1.6 + i * 3) % 76 - 6;
      part(() => rect(x, y, w, 42 - y, (qx, qy) => {
        const d = qy - y + (qx - x) * 1.6 - gleam * 0.7;
        if (d > 0 && d < 3) return HUE[h][3];
        return pick(HUE[h].slice(0, 3), 0.95 - (qx - x) / (w * 2) - (qy - y) / 50, qx, qy, 0.7);
      }), "#1c1020");
      line(x, y, x + w - 2, y, HUE[h][3]); line(x, y, x, 40, HUE[h][3]);
    });
    // 棚
    part(() => rect(9, 41, 51, 3, grad(9, 41, 9, 44, ["#e8a858", "#a86428", "#6e3a14"], 0.3)), "#241008");
    // 作業台
    part(() => poly([[10, 47], [58, 47], [62, 55], [6, 55]], (x, y) => {
      const g = Math.sin(y * 2.2 + Math.sin(x * 0.25) * 1.5);
      return pick(["#8a4e1c", "#b4702c", "#d89844", "#f0bc68"], 0.65 - (x - 34) / 130 + (g > 0.8 ? -0.25 : 0), x, y, 0.6);
    }), "#241008");
    // 虹色の影
    const sway = Math.round(2 * wave(t, 48));
    const tints = [["#f0605c", "#ff9484"], ["#ffd044", "#ffe888"], ["#58c470", "#90e89c"], ["#5498ec", "#8cc4ff"]];
    tints.forEach((c, i) => {
      for (let y = 48; y <= 54; y++) {
        const x0 = 14 + i * 10 + sway + (y - 48);
        const bright = Math.sin(t * TAU / 24 + i * 1.6) > 0;
        for (let x = x0; x < x0 + 6; x++) {
          if ((x + y) % 2 === 0 || (bright && y > 49 && y < 53)) px(x, y, c[(bright && x > x0 + 1 && x < x0 + 4) ? 1 : 0]);
        }
      }
    });
    part(() => rect(7, 55, 54, 3, "#8a4e1c"), "#241008");
    part(() => { rect(10, 58, 4, 4, "#6e3a14"); rect(54, 58, 4, 4, "#6e3a14"); }, "#241008");
    rect(20, 59, 28, 2, "#46283a");
    // 道具（はんだごてとガラス切り）
    part(() => { line(45, 53, 53, 49, "#c4ccdc", 2); line(52, 49, 57, 47, "#c4202c", 3); }, "#241008");
    part(() => { poly([[12, 50], [17, 49], [18, 52], [13, 53]], "#3c8cf0"); poly([[18, 53], [23, 52], [22, 54]], "#f04438"); }, "#241008");
    // 斜めに射す朝日
    for (let k = 0; k < 3; k++) {
      const x0 = 46 - k * 10;
      for (let i = 0; i < 34; i++) {
        const x = x0 - i * 0.55, y = 16 + i;
        if ((i + k * 3 - Math.floor(t / 3) + 48) % 4 < 2) {
          px(x + sway, y, "#fff8c8");
          if (i % 2) px(x + sway + 1, y, "#ffe890");
        }
      }
    }
    // 舞う埃
    for (let i = 0; i < 12; i++) {
      const u = ((t + hash(i) * 48) % 48) / 48;
      const x = 14 + hash(i + 3) * 40 + Math.sin(u * TAU + i) * 3, y = 44 - u * 30 + hash(i + 8) * 6;
      px(x, y, "#ffffff");
      if (u > 0.3 && u < 0.6) { px(x + 1, y, "#ffe890"); px(x, y + 1, "#ffe890"); }
    }
    twinkle(t, 2, 21, 20, 4);
    twinkle(t, 18, 51, 21, 3);
    twinkle(t, 32, 36, 23, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_stained_glass_workshop_16bit;
},
function(){
const sport_baseball_home_plate_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const DIRT = ["#6a3618", "#8c4a20", "#b0662c", "#cc8440", "#e4a45c"];
    const u = t % 24;
    const q = (u - 8) / 16;
    const air = u >= 8 ? 4 * q * (1 - q) : 0;
    const falling = u < 8;
    // 球場の土
    part(() => oval(34, 45, 29, 16, (x, y) => {
      let l = 0.68 - (x - 34) / 100 - (y - 45) / 55 + (hash(x * 13 + y * 71) - 0.5) * 0.35;
      return pick(DIRT, l, x, y, 0.7);
    }), "#3c1c08");
    for (let i = 0; i < 26; i++) {
      const x = 10 + hash(i) * 48, y = 34 + hash(i + 40) * 22;
      px(x, y, "#e4a45c"); px(x + 1, y + 1, "#6a3618");
    }
    path([[9, 39], [19, 33]], "#f4f0e8", 2); path([[49, 33], [59, 39]], "#f4f0e8", 2);
    const press = u < 3 && t >= 0 ? 1 : 0;
    // 黒い縁枠
    part(() => poly([[13, 35], [55, 35], [55, 46], [34, 59], [13, 46]], grad(13, 35, 55, 56, ["#6c6484", "#453c58", "#2a2236", "#140e1c"], 0.6)));
    line(14, 36, 54, 36, "#8c84a4");
    // 本塁の厚みと白い五角形
    part(() => poly([[17, 38], [51, 38], [51, 47], [34, 56], [17, 47]], "#a8acc8"), "#140e1c");
    part(() => poly([[17, 37 + press], [51, 37 + press], [51, 44 + press], [34, 53 + press], [17, 44 + press]], grad(20, 34, 48, 56, ["#ffffff", "#ffffff", "#f8f8fc", "#e4e6f2", "#d0d4e8"], 0.7)), "#5c5c7c");
    line(19, 38 + press, 49, 38 + press, "#ffffff");
    for (const [x, y] of [[23, 42], [40, 46], [44, 41], [29, 49]]) { px(x, y, "#d8b890"); px(x + 1, y, "#e8d0b0"); }
    // 影
    const ground = 39;
    const h = falling ? 26 * (1 - (u / 8) * (u / 8)) : 26 * air;
    const sr = 7 - h * 0.14;
    oval(34, 45, sr, sr * 0.32, "#a4a8c4");
    // 白球
    let squash = 0;
    if (u === 8 || u === 7) squash = 1;
    const bx = 34, by = ground - h + squash * 2;
    const rx = 9 + squash * 1.6, ry = 9 - squash * 1.8;
    part(() => oval(bx, by, rx, ry, ball(bx, by, rx + 1, ry + 1, ["#9ca0c0", "#c8cce0", "#e8eaf4", "#fffefd", "#ffffff"], 0.6)), K);
    const spin = falling ? 0 : Math.sin(q * TAU) * 1.5;
    for (const s of [-1, 1]) {
      const pts = bez([bx + s * 6 + spin, by - ry * 0.7], [bx + s * 2 + spin, by], [bx + s * 6 + spin, by + ry * 0.7], 10);
      path(pts, "#d8302f");
      for (let i = 1; i < pts.length; i += 3) { px(pts[i][0] - 1, pts[i][1], "#d8302f"); px(pts[i][0] + 1, pts[i][1], "#d8302f"); }
    }
    px(bx - 4, by - 5, W); px(bx - 3, by - 6, W);
    if (falling && u > 2) for (const x of [28, 34, 40]) line(x, by - 13, x, by - 11 - (x === 34 ? 3 : 0), "#8c96c4");
    // 土煙
    const d = (u - 8 + 24) % 24;
    if (d < 14) {
      for (const [s, ox, oy, r] of [[-1, 17, 46, 4.2], [1, 51, 46, 4.2], [-1, 21, 51, 3], [1, 47, 51, 3], [-1, 15, 40, 2.6], [1, 53, 40, 2.6]]) {
        const x = ox + s * d * 0.55, y = oy - d * 0.6;
        const k = r * (d < 4 ? 0.6 + d * 0.1 : 1 - (d - 4) / 12);
        if (k > 0.7) part(() => oval(x, y, k, k * 0.82, ball(x, y, k + 1, k + 1, ["#c49060", "#e0b884", "#f4d8ac", "#fff0d4"])), "#8c5a30");
      }
    }
    twinkle(t, 30, 18, 39, 3, "#fff6a0");
    twinkle(t, 42, 49, 43, 3, "#fff6a0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_baseball_home_plate_16bit;
},
function(){
const cloth_scottish_tam_glengarry_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function ring(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, a, cx, cy, dx = 0, dy = 0) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s + dx, cy + (q[0] - cx) * s + (q[1] - cy) * c + dy]);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ev = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ev;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function hash(i) {
    const s = Math.sin(i * 127.1 + 31.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const u = (t - at + 48) % 48;
    if (u < 10) star(x, y, r * Math.sin(Math.PI * (u + 1) / 11), c, edge);
  }

  const art = (t) => {
    const NAV = ["#0c1030", "#161e4c", "#22306c", "#32488c", "#4c68ac", "#7494cc"];
    const BLK = ["#0e0a14", "#201a2c", "#383048", "#585070"];
    // 後ろに垂れる二本の黒リボン
    function ribbon(x0, y0, len, ph, lean, ramp) {
      const pts = [], other = [];
      for (let i = 0; i <= 14; i++) {
        const v = i / 14;
        const x = x0 + lean * v + Math.sin(v * 4.2 - t * TAU / 24 + ph) * 3.4 * v;
        const y = y0 + len * v + Math.cos(v * 3 - t * TAU / 24 + ph) * 1.2 * v;
        pts.push([x - 2.4, y]); other.push([x + 2.4, y + 1]);
      }
      const tip = [(pts[14][0] + other[14][0]) / 2, (pts[14][1] + other[14][1]) / 2 - 4];
      part(() => poly([...pts, tip, ...other.reverse()], (x, y) => pick(ramp, 0.55 + 0.4 * Math.sin((y - y0) * 0.35 - t * TAU / 24 + ph), x, y, 0.5)), "#000000");
      path(pts.slice(1, 13).map(p => [p[0] + 1, p[1]]), ramp[3]);
    }
    ribbon(52, 39, 20, 0, 5, BLK);
    ribbon(43, 42, 20, 0.9, -1, BLK);
    // 奥の折り山
    part(() => poly([[13, 18], [24, 10], [38, 14], [52, 19], [55, 30], [30, 28]], grad(20, 10, 44, 28, NAV.slice(0, 4).reverse(), 0.6)), "#05071c");
    // 船形の本体
    const crown = [[8, 24], ...bez([8, 24], [11, 12], [22, 13], 10), ...bez([22, 13], [34, 24], [50, 22], 12), ...bez([50, 22], [59, 28], [55, 41], 8), [32, 40], [9, 45]];
    part(() => poly(crown, (x, y) => {
      let l = 0.86 - (y - 12) / 50 - (x - 8) / 110 + (hash(x * 31 + y * 57) - 0.5) * 0.12;
      return pick(NAV, l, x, y, 0.8);
    }), "#05071c");
    path(bez([10, 22], [13, 14], [22, 15], 10), "#7494cc");
    path(bez([22, 15], [34, 26], [50, 24], 14), "#4c68ac");
    path(bez([23, 18], [34, 29], [52, 28], 14), "#0c1030");
    // 赤白の市松帯
    const edge = [[9, 36], [32, 32], [55, 33], [55, 42], [32, 43], [9, 47]];
    part(() => poly(edge, (x, y) => {
      const top = x < 32 ? 36 - (x - 9) * 4 / 23 : 32 + (x - 32) / 23;
      const col = Math.floor((x - 9) / 4), row = Math.floor((y - Math.round(top)) / 3);
      if (row > 2) return "#161e4c";
      if ((col + row) % 2 === 0) return x > 44 ? "#a81420" : x < 22 ? "#f0403c" : "#d8242c";
      return x > 44 ? "#c4c8dc" : "#fffefd";
    }), "#05071c");
    path([[9, 35], [32, 31], [55, 32]], "#05071c");
    path([[9, 46], [32, 42], [55, 41]], "#4c68ac");
    // 左側の赤い房と銀の徽章
    const fl = Math.round(wave(t, 24));
    part(() => {
      const pts = [];
      for (let i = 0; i < 18; i++) {
        const a = i * TAU / 18, r = i % 2 ? 6 : 9;
        pts.push([21 + Math.cos(a) * r * 0.82 + (Math.sin(a) < -0.3 ? fl : 0), 27 + Math.sin(a) * r]);
      }
      poly(pts, ball(21, 27, 9, 10, ["#70081c", "#a81024", "#d82030", "#ff4c40", "#ff9880"], 1));
    }, "#38040c");
    part(() => oval(21, 31, 5, 5, ball(21, 31, 6, 6, ["#59648a", "#8593b2", "#b4c2da", "#e8f0fc", "#ffffff"])), "#251728");
    path(ring(21, 31, 3, 3, 16), "#59648a");
    oval(21, 31, 1.3, 1.3, "#e8b030");
    // 天辺の赤い玉房
    part(() => {
      for (let i = 0; i < 7; i++) oval(37 + Math.cos(i * TAU / 7) * 2.6, 16 + Math.sin(i * TAU / 7) * 1.8, 2.2, 2.2, ball(36, 15, 6, 5, ["#70081c", "#a81024", "#d82030", "#ff4c40", "#ff9880"], 1));
    }, "#38040c");
    // 後ろのリボン留め
    part(() => { oval(52, 39, 3, 3, ball(52, 39, 4, 4, BLK)); }, "#000000");
    px(51, 38, "#8c84a4");
    twinkle(t, 6, 19, 29, 4);
    twinkle(t, 30, 11, 20, 3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_scottish_tam_glengarry_16bit;
},
function(){
const drink_thai_pink_nom_yen_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, (l + 1) / 2 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c);
    }
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const PINK = ["#a8235c", "#cc3a74", "#e9578e", "#f977a6", "#ff9ec0", "#ffc4da"];
  const ICE = ["#8fc3df", "#b9e0f2", "#e2f6ff", "#ffffff"];
  const STRAW = ["#8c1426", "#c4202f", "#ef3b3b", "#ff7a6b"];
  function cube(x, y, s, a) {
    const c = Math.cos(a) * s, d = Math.sin(a) * s;
    part(() => {
      poly([[x - c, y - d], [x + d, y - c], [x + c, y + d], [x - d, y + c]], ICE);
      seg(x - c * 0.5, y - d * 0.5, x + d * 0.5, y - c * 0.5, "#ffffff");
      px(x + c * 0.3, y + d * 0.3 + 1, "#7fb2d8");
    }, "#4f7fa8");
  }
  function scene(f, w) {
    const sway = Math.round(Math.sin(w));
    // ストロー
    part(() => {
      cap(37, 30, 46 + sway, 7, 2.3, 2.3, STRAW);
      for (let k = 0; k < 4; k++) {
        const t = 0.12 + k * 0.24, x = 37 + (9 + sway) * t, y = 30 - 23 * t;
        seg(x - 2, y - 1, x + 2, y + 1, "#ffe3e0");
      }
      ell(46 + sway, 7, 2, 1.3, "#6e0f20", 0.4);
    });
    // グラス
    part(() => {
      poly([[17, 22], [51, 22], [46, 59], [44, 62], [24, 62], [22, 59]], ["#7fa9cc", "#a9cde6", "#d3ecfa"]);
    });
    area(19, 24, 49, 59, (x, y) => {
      const half = 15 - (y - 23) * 0.122;
      const u = (x - 34) / half;
      if (Math.abs(u) > 1) return null;
      const swirl = y + Math.sin(x * 0.33 + Math.sin(w) * 1.2) * 2.4;
      if (swirl > 52) return u < -0.55 ? "#fff6ee" : u > 0.6 ? "#eab9c4" : "#ffe4e8";
      if (swirl > 49.5) return u > 0.5 ? "#e486a4" : "#ffb8cc";
      let k = 3.6 - (u + 0.35) * (u + 0.35) * 2.2 + (swirl < 31 ? 1 : 0);
      if (swirl > 44) k -= 0.8;
      return PINK[Math.max(0, Math.min(5, Math.round(k)))];
    });
    // グラス内の氷
    for (const [x, y, s, a] of [[25, 31, 5, 0.3], [37, 29, 5, -0.5], [44, 36, 4, 0.6], [29, 41, 4, -0.2], [39, 45, 4, 0.9]]) {
      area(x - s, y - s, x + s, y + s, (i, j) => {
        const u = Math.abs((i - x) * Math.cos(a) + (j - y) * Math.sin(a)), v = Math.abs((j - y) * Math.cos(a) - (i - x) * Math.sin(a));
        const m = Math.max(u, v);
        if (m > s - 0.8) return null;
        if (m > s - 2) return i - x + j - y < 0 ? "#ffe1ee" : "#d8477f";
        return (i + j) % 2 ? "#ffa9c8" : "#ff92b9";
      });
      seg(x - 2, y - 2, x, y - 2, "#ffffff");
    }
    // 山盛りの砕き氷
    cube(22, 22, 4.6, 0.5); cube(45, 22, 4.4, -0.3); cube(29, 20, 5.2, -0.25);
    cube(38, 19, 4.6, 0.7); cube(33, 14, 4.4, 0.35); cube(25, 16, 3.4, -0.7);
    cube(33, 23, 4.2, 0.1); cube(41, 25, 3.2, 0.4);
    // 練乳とシロップ
    part(() => {
      path([[24, 19], [28, 16], [32, 18], [36, 16], [39, 18]], "#fff5ea");
      path([[28, 17], [29, 20], [29, 23]], "#fff5ea");
      path([[36, 17], [36, 21]], "#f04d86");
    }, 0);
    // 縁とガラスの反射
    arc(34, 23, 17, 3.4, 0.05, Math.PI - 0.05, "#e8f8ff");
    arc(34, 24, 16, 3.4, 0.25, Math.PI - 0.25, "#8fbcdc");
    seg(20, 28, 23, 54, "#ffffff"); seg(21, 28, 24, 52, "#fbe3f0");
    seg(46, 30, 44, 45, "#ffd6e8");
    rect(25, 60, 19, 1, "#eef9ff");
    // 水滴
    for (const [x, y0, at] of [[27, 38, 0], [43, 30, 17], [38, 48, 31]]) {
      const t = (f + at) % 48, y = y0 + Math.floor(t / 6);
      px(x, y, "#ffffff"); px(x, y + 1, "#c9ecff"); px(x, y - 1, "#ffd0e2");
    }
    // 冷気
    for (const [x, y, at] of [[12, 50, 0], [56, 44, 16], [13, 30, 32], [55, 58, 40]]) {
      const t = (f + at) % 48;
      const yy = y - t / 4, xx = x + Math.sin(t * Math.PI / 12) * 1.6;
      if (t < 40) {
        glint(xx, yy, "#e8f8ff"); glint(xx + 1, yy, "#e8f8ff"); glint(xx - 1, yy + 1, "#a9d6f0");
        if (t > 8 && t < 32) { glint(xx + 1, yy - 1, "#ffffff"); glint(xx + 2, yy - 1, "#a9d6f0"); glint(xx, yy + 1, "#c9e8fa"); }
      }
    }
    twinkle(f, 2, 29, 17, "#bfeaff");
    twinkle(f, 18, 41, 21, "#bfeaff");
    twinkle(f, 33, 33, 12, "#bfeaff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_thai_pink_nom_yen_16bit;
},
function(){
const toy_windup_tin_train_oval_16bit = (() => {
  const S = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, (l + 1) / 2 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c);
    }
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const RED = ["#7a1020", "#b01c2a", "#e03a32", "#ff7a55"];
  const BLUE = ["#182a6e", "#2446a8", "#3a72d8", "#72aaf4"];
  const GOLD = ["#8a5a10", "#c89020", "#f4c63c", "#fff09a"];
  const GREEN = ["#14502c", "#1f7a38", "#35a344", "#6fcf52", "#b4ee72"];
  function wheel(x, y, f) {
    ell(x, y, 2.3, 2.3, "#2e2a3e");
    ell(x, y, 1.2, 1.2, "#c9d2e4");
    px(x + Math.round(Math.cos(f * Math.PI / 6)), y + Math.round(Math.sin(f * Math.PI / 6)), "#ffffff");
    px(x, y, "#c89020");
  }
  // 先頭の機関車。dir は進行方向
  function engine(x, y, view, dir, f) {
    part(() => {
      if (view === "side") {
        const X = d => x + d * dir;
        poly([[X(-7), y - 11], [X(-1), y - 11], [X(-1), y - 2], [X(-7), y - 2]], BLUE);
        seg(X(-8), y - 12, X(0), y - 12, "#ffd84a"); seg(X(-8), y - 13, X(0), y - 13, "#c89020");
        rect(Math.min(X(-5), X(-3)), y - 10, 3, 3, "#bfe8ff"); px(X(-5), y - 10, "#ffffff");
        cap(X(-1), y - 5, X(5), y - 5, 3, 3, RED);
        seg(X(1), y - 8, X(1), y - 3, "#f4c63c");
        ell(X(7), y - 5, 1.6, 3, GOLD);
        rect(Math.min(X(3), X(4)), y - 12, 2, 4, "#2e2a3e"); seg(X(2), y - 12, X(5), y - 12, "#5b5474");
        seg(X(-7), y - 1, X(7), y - 1, "#c89020");
        poly([[X(7), y - 1], [X(9), y + 2], [X(5), y + 1]], "#c9d2e4");
        wheel(X(-4), y + 1, f * dir); wheel(X(3), y + 1, f * dir);
      } else if (view === "front") {
        poly([[x - 6, y - 11], [x + 6, y - 11], [x + 6, y], [x - 6, y]], BLUE);
        seg(x - 7, y - 12, x + 7, y - 12, "#ffd84a");
        ell(x, y - 4, 5, 5, RED);
        ell(x, y - 4, 2.6, 2.6, GOLD); px(x - 1, y - 5, "#ffffff");
        rect(x - 1, y - 13, 3, 4, "#2e2a3e"); seg(x - 2, y - 13, x + 2, y - 13, "#5b5474");
        rect(x - 6, y + 1, 3, 3, "#2e2a3e"); rect(x + 4, y + 1, 3, 3, "#2e2a3e");
        seg(x - 5, y + 1, x + 5, y + 1, "#c9d2e4");
      } else {
        poly([[x - 6, y - 11], [x + 6, y - 11], [x + 6, y], [x - 6, y]], BLUE);
        seg(x - 7, y - 12, x + 7, y - 12, "#ffd84a");
        rect(x - 4, y - 9, 3, 3, "#bfe8ff"); rect(x + 2, y - 9, 3, 3, "#bfe8ff");
        seg(x - 5, y - 3, x + 5, y - 3, "#f4c63c");
        rect(x - 6, y + 1, 3, 3, "#2e2a3e"); rect(x + 4, y + 1, 3, 3, "#2e2a3e");
      }
    });
    // ぜんまいの鍵
    const kx = x - (view === "side" ? 4 * dir : 0), r = Math.round(3 * Math.abs(Math.cos(f * Math.PI / 8)));
    const ky = y - (view === "side" ? 15 : 16);
    part(() => {
      rect(kx, ky + 1, 1, 2, "#c89020");
      ell(kx - r, ky, 1.2, 1.2, GOLD); ell(kx + r, ky, 1.2, 1.2, GOLD);
    });
  }
  function wagon(x, y, side, f) {
    part(() => {
      const hw = side ? 5 : 4;
      poly([[x - hw, y - 7], [x + hw, y - 7], [x + hw - 1, y], [x - hw + 1, y]], BLUE);
      seg(x - hw, y - 8, x + hw, y - 8, "#ffd84a");
      rect(x - hw + 2, y - 5, hw * 2 - 3, 2, "#e03a32");
      wheel(x - hw + 2, y + 1, f); wheel(x + hw - 2, y + 1, f);
    });
  }
  function scene(f, w) {
    const CX = 34, CY = 42, RX = 24, RY = 17;
    // 地面と線路
    part(() => ell(CX, CY, 17, 9, ["#2a6a34", "#3c8c3e", "#55ab48"]), "#1c4a2a");
    part(() => {
      for (let k = 0; k < 30; k++) {
        const a = k * Math.PI / 15;
        seg(CX + Math.cos(a) * (RX - 4), CY + Math.sin(a) * (RY - 3), CX + Math.cos(a) * (RX + 3), CY + Math.sin(a) * (RY + 3), "#8a5230");
      }
    }, "#4a2a1c");
    for (const [dr, c, h] of [[-2, "#9aa6c0", "#eef4ff"], [2, "#aab6d0", "#ffffff"]]) {
      arc(CX, CY + 1, RX + dr, RY + dr * 0.8, 0, Math.PI * 2, "#59607a");
      arc(CX, CY, RX + dr, RY + dr * 0.8, 0, Math.PI * 2, c);
      arc(CX, CY, RX + dr, RY + dr * 0.8, 3.4, 4.3, h);
      arc(CX, CY, RX + dr, RY + dr * 0.8, 0.7, 1.5, h);
    }
    const a = w + 2.25;
    const items = [[CY - 4, () => {
      // 木
      part(() => cap(27, 36, 27, 40, 1.4, 1.4, ["#4a2a1c", "#7a4a26", "#a86a34"]));
      part(() => { ell(27, 32, 5.5, 4.5, GREEN); ell(27, 27, 4, 4, GREEN); });
      px(25, 27, "#d8ff9a"); px(29, 30, "#ff6a5a"); px(24, 33, "#ff6a5a");
      // 駅舎
      part(() => poly([[36, 32], [45, 32], [45, 41], [36, 41]], ["#d8a868", "#f0cc8c", "#ffe8b8"]));
      part(() => poly([[34, 33], [38, 26], [43, 26], [47, 33]], RED));
      seg(35, 32, 46, 32, "#ffd2a0");
      rect(39, 36, 3, 5, "#7a4a26"); px(41, 38, "#ffe66d");
      rect(37, 34, 2, 2, "#8fd4ff"); rect(43, 34, 2, 2, "#8fd4ff");
    }]];
    for (const [off, isEngine] of [[0, true], [-0.72, false]]) {
      const t = a + off;
      const x = Math.round(CX + RX * Math.cos(t)), y = Math.round(CY + RY * Math.sin(t) - 1);
      const s = Math.sin(t);
      const view = Math.abs(s) > 0.42 ? "side" : Math.cos(t) > 0 ? "front" : "back";
      const dir = s > 0 ? -1 : 1;
      items.push([y, () => (isEngine ? engine(x, y, view, dir, f) : wagon(x, y, view === "side", f))]);
    }
    items.sort((p, q) => p[0] - q[0]).forEach(i => i[1]());
    // 煙
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 4) % 12) / 12, t = a - p * 0.55;
      const x = CX + RX * Math.cos(t), y = CY + RY * Math.sin(t) - 18 - p * 6;
      const r = p < 0.7 ? 1 : 0;
      for (let j = -r; j <= r; j++) { glint(x + j, y, "#f4f6ff"); glint(x, y + j, "#f4f6ff"); }
      glint(x + r, y + r, "#b8bcd8");
    }
    twinkle(f, 12, 16, 46, "#cfe4ff");
    twinkle(f, 36, 55, 40, "#cfe4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_windup_tin_train_oval_16bit;
},
function(){
const deco_glass_jellyfish_paperweight_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c);
    }
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const BELL = ["#8a6ad0", "#a995e8", "#c3c4f6", "#dceeff", "#ffffff"];
  function scene(f, w) {
    const pulse = Math.sin(w * 2), bob = Math.round(Math.sin(w) * 2);
    // ガラスドーム
    part(() => {
      area(6, 6, 62, 56, (x, y) => {
        const u = (x - 34) / 27.4, v = (y - 35) / 29;
        const d = u * u + v * v;
        if (d > 1) return null;
        if (d > 0.86) return u + v < -0.3 ? "#cdeeff" : u + v > 0.55 ? "#4d86c4" : "#8ec6ee";
        const g = Math.hypot(x - 34, (y - 30 - bob) * 1.1) + ((x + y) % 2) * 1.6;
        return g < 13 ? "#5a5fb8" : g < 19 ? "#46549e" : g < 25 ? "#38468a" : "#2c3672";
      });
    });
    // 底の厚いガラス
    part(() => {
      ell(34, 55, 23, 7, ["#3f74b0", "#63a4d8", "#98d0f2", "#cdefff"]);
    }, "#2c4a7a");
    arc(34, 54, 19, 4, 0.25, 2.9, "#eafaff");
    arc(34, 56, 17, 4, 0.5, 2.4, "#79b8e8");
    rect(17, 55, 3, 1, "#ffffff"); rect(48, 57, 4, 1, "#ffffff");
    // 触手
    const top = 29 + bob;
    for (let k = 0; k < 5; k++) {
      const x0 = 24 + k * 5;
      for (let j = 0; j < 22 - Math.abs(k - 2) * 2; j++) {
        const x = x0 + Math.sin(j * 0.42 - w * 2 + k * 1.3) * (j / 9) + (k - 2) * j * 0.09;
        const y = top + 3 + j;
        px(x, y, j < 7 ? "#e6d4ff" : j < 14 ? "#b89cf4" : "#8c78d8");
        if (j < 8 && k % 2 === 0) px(x + 1, y, "#9a7ae0");
      }
    }
    // 中央のフリル
    for (const s of [-1, 1]) {
      for (let j = 0; j < 17; j++) {
        const x = 34 + s * 3 + Math.sin(j * 0.6 - w * 2 + s) * 2.2;
        px(x, top + 2 + j, "#ffd6f4"); px(x + 1, top + 2 + j, j % 3 ? "#f29ade" : "#d670d0");
        if (j % 4 < 2 && j < 12) px(x - 1, top + 2 + j, "#f29ade");
      }
    }
    // かさ
    const rx = 15 - pulse * 1.3, ry = 12 + pulse * 1.1;
    part(() => {
      area(34 - rx - 1, top - ry - 1, 34 + rx + 1, top + 4, (x, y) => {
        const u = (x - 34) / (rx + 0.3), v = (y - top) / ry;
        const lip = top + 1.6 + Math.abs(Math.sin((x - 34) * 0.62)) * 2;
        if (y > lip || u * u + (v < 0 ? v * v : 0) > 1) return null;
        if (y > top - 1) return y > lip - 1.4 ? "#f4ecff" : "#9c82e0";
        const l = -0.5 * u - 0.55 * v + 0.55 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return BELL[Math.max(0, Math.min(4, Math.floor((l + 0.25) * 4)))];
      });
    }, "#3a2a70");
    for (const [dx, h] of [[-7, 6], [0, 8], [7, 6]]) {
      path([[34 + dx * 0.3, top - ry + 3], [34 + dx * 0.8, top - h], [34 + dx, top - 2]], "#b48cf0");
    }
    ell(34, top - 5, 4, 3, ["#c874d8", "#f098e4", "#ffc8f0"]);
    px(33, top - 6, "#ffffff");
    // 小泡
    for (const [x, y0, at, r] of [[18, 46, 0, 2], [50, 44, 20, 1], [14, 36, 34, 1], [52, 30, 8, 2], [23, 50, 26, 1]]) {
      const t = (f + at) % 48, y = y0 - t / 3, xx = x + Math.round(Math.sin(t * Math.PI / 8));
      if (r > 1) { arc(xx, y, 2, 2, 0, Math.PI * 2, "#9fd8ff"); px(xx - 1, y - 1, "#ffffff"); }
      else { px(xx, y, "#d8f4ff"); px(xx + 1, y, "#80bce8"); }
    }
    // ガラスの反射
    arc(34, 35, 23, 25, 3.35, 4.35, "#ffffff");
    arc(34, 35, 22, 24, 3.45, 4.15, "#e0f4ff");
    arc(34, 35, 23, 25, 4.55, 4.75, "#ffffff");
    arc(34, 35, 23, 25, 0.1, 0.6, "#a8dcff");
    rect(12, 39, 2, 3, "#e8f8ff");
    twinkle(f, 4, 20, 17, "#bfe8ff");
    twinkle(f, 22, 47, 22, "#f0c8ff");
    twinkle(f, 36, 29, 24 + bob, "#ffe0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_glass_jellyfish_paperweight_16bit;
},
function(){
const mat_raw_amazonite_block_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const TOP = "#8eead2", LEFT = "#43c3ab", RIGHT = "#238a86", DEEP = "#176068";
  // 面を塗り、白い格子筋と斜めに通る光を重ねる
  function face(p, base, vein, soft, f, sx, sy) {
    const sweep = f * 3.2 - 30;
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      const g = x + y * 0.7 - sweep;
      if (g > 0 && g < 3) return "#f4fffb";
      if (g >= 3 && g < 6) return vein;
      const u = x * sx + y, n = Math.floor(u / 7);
      if (((u + Math.sin(x * 0.55 + n) * 1.3) % 7 + 7) % 7 < 1 && (x * 3 + n * 5) % 17 < 13) return vein;
      const v = x * sy - y * 0.6;
      if ((v % 11 + 11) % 11 < 0.9 && (y + x) % 9 < 6) return soft;
      if ((x * 7 + y * 13) % 31 === 0) return soft;
      return base;
    });
  }
  function scene(f, w) {
    // 後ろの小結晶
    part(() => {
      face([[46, 24], [53, 17], [62, 22], [55, 29]], TOP, "#ecfff8", "#b4f4e2", f, 0.5, 0.8);
      face([[46, 24], [55, 29], [55, 47], [46, 43]], LEFT, "#c4f4e6", "#72d8c2", f, -0.5, 1.2);
      face([[55, 29], [62, 22], [62, 41], [55, 47]], RIGHT, "#8fd0c8", "#35a09a", f, 0.6, 0.7);
    });
    // 主結晶
    part(() => {
      face([[9, 22], [23, 9], [47, 13], [49, 18], [37, 29], [12, 26]], TOP, "#f4fffb", "#baf6e4", f, 0.45, 0.9);
      face([[9, 22], [12, 26], [37, 29], [37, 59], [31, 60], [11, 52], [8, 47]], LEFT, "#d4f8ec", "#6ed8c0", f, -0.45, 1.3);
      face([[37, 29], [49, 18], [52, 22], [52, 45], [42, 57], [37, 59]], RIGHT, "#9cdcd2", "#38a49c", f, 0.8, 0.6);
    });
    // 稜線のハイライトと欠け
    path([[10, 22], [13, 25], [36, 28]], "#e8fff8");
    path([[37, 30], [37, 57]], "#b8f4e4");
    path([[38, 28], [48, 19]], "#d4fff2");
    path([[10, 25], [10, 46]], "#8ae8d0");
    path([[13, 51], [30, 58]], DEEP);
    path([[43, 54], [50, 45], [50, 26]], DEEP);
    poly([[12, 45], [17, 49], [17, 55], [12, 52]], "#2ea090");
    seg(13, 45, 17, 49, "#a8f0dc");
    poly([[41, 13], [47, 13], [48, 17], [43, 19]], "#5ccab4");
    seg(41, 13, 43, 19, "#e0fff6");
    // 手前の欠片
    part(() => {
      face([[44, 52], [50, 47], [58, 50], [53, 55]], TOP, "#ecfff8", "#b4f4e2", f, 0.5, 1);
      face([[44, 52], [53, 55], [52, 62], [45, 59]], LEFT, "#c4f4e6", "#72d8c2", f, -0.6, 1);
      face([[53, 55], [58, 50], [58, 57], [52, 62]], RIGHT, "#8fd0c8", "#35a09a", f, 0.7, 0.8);
    });
    twinkle(f, 2, 20, 15, "#bfffe8");
    twinkle(f, 17, 37, 30, "#bfffe8");
    twinkle(f, 30, 57, 22, "#bfffe8");
    twinkle(f, 40, 14, 40, "#bfffe8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_raw_amazonite_block_16bit;
},
function(){
const inst_persian_tar_hourglass_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const O = (S - 68) >> 1;
  const K = "#251728";
  const cache = {};
  const post = [];
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + O; y = Math.round(y) + O;
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) cur[y * S + x] = rgb(c);
  }
  // 部品を別の層に描き、縁取りしてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : Math.floor(k)];
  }
  // 左上から光が当たる楕円。ramp は暗い順
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4 * r.length);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) hit = !hit;
    }
    return hit;
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, (1 - t) * r.length);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, (l + 1) / 2 * r.length);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c);
    }
  }
  // 光や粒子は輪郭を付けた後に重ねる
  function glint(x, y, c) { post.push(Math.round(x) + O, Math.round(y) + O, c); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
    if (r > 2) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
  }
  function twinkle(f, at, x, y, c = "#ffe66d") {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][t], c);
  }

  const WOOD = ["#4a1e14", "#6e2e18", "#98481f", "#c06c2c", "#e59a48"];
  const SKIN = ["#c8b49a", "#e2d2b8", "#f4ead6", "#fffaee"];
  const EBONY = ["#140c14", "#281822", "#3e2832", "#6a4a50"];
  function scene(f, w) {
    // 棹と糸蔵
    part(() => {
      cap(33, 35, 52, 16, 3.4, 2.6, EBONY);
      for (let k = 0; k < 6; k++) {
        const t = k / 6 + 0.08, x = 36 + 16 * t, y = 32 - 16 * t;
        seg(x - 2, y - 2, x + 2, y + 2, "#d8c49a");
      }
    });
    part(() => {
      cap(52, 16, 58, 10, 3.6, 3.2, WOOD);
      ell(59, 8, 3, 3, WOOD);
    });
    for (const [x, y, dx, dy] of [[52, 12, -5, -4], [56, 17, 5, 3], [56, 8, -4, -4], [60, 13, 3, 4]]) {
      part(() => {
        seg(x, y, x + dx * 0.6, y + dy * 0.6, "#e8d0a0");
        ell(x + dx, y + dy, 2, 2, ["#8a6a3a", "#d8b878", "#fff0c0"]);
      });
    }
    px(59, 7, "#ffe0a0");
    // 胴(大小の椀)
    part(() => {
      ell(22, 47, 15, 14, WOOD, -0.78);
      ell(33, 35, 10, 9.5, WOOD, -0.78);
      ell(28, 41, 7, 6, "#98481f", -0.78);
    });
    part(() => {
      ell(22, 47, 12, 11, SKIN, -0.78);
      ell(33, 35.5, 7, 6.5, SKIN, -0.78);
      ell(28, 41, 4, 3.4, "#eee2ca", -0.78);
    }, "#3a160e");
    arc(22, 47, 14, 13, 2.2, 4.1, "#f0b060");
    arc(33, 35, 9, 8.5, 3.3, 4.8, "#f0b060");
    arc(22, 47, 13, 12, 0.3, 1.6, "#3a160e");
    // 象嵌の点飾り
    for (let k = 0; k < 9; k++) {
      const a = 0.2 + k * 0.62;
      px(22 + Math.cos(a) * 13.3, 47 + Math.sin(a) * 12.6, "#ffe8b0");
    }
    // 駒と緒止め
    part(() => cap(14, 49, 21, 56, 1.6, 1.6, ["#8a6a3a", "#c8a460", "#f4dc9c"]));
    part(() => poly([[9, 55], [13, 55], [15, 60], [10, 60]], EBONY), "#100810");
    // 震える弦
    const amp = Math.sin(w * 6);
    for (const [o, k] of [[-2, 0], [0, 1], [2, 2]]) {
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const bend = Math.sin(t * Math.PI) * amp * (k === 1 ? -1.2 : 1.2) * (t < 0.55 ? 1 : 0.2);
        const x = 16 + o * 0.7 + (41 - o * 0.3) * t + bend * 0.7;
        const y = 53 + o * 0.7 - (42 - o * 0.3) * t + bend * 0.7;
        px(x, y, t < 0.45 ? "#8a7060" : "#f0e4c8");
      }
      seg(10, 57, 16 + o * 0.7, 53 + o * 0.7, "#a89478");
    }
    // 音の波紋
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      const r = 7 + p * 8, c = p < 0.35 ? "#fff3b0" : p < 0.7 ? "#ffc857" : "#c98a3a";
      for (let a = -0.55; a <= 0.55; a += 0.07) {
        glint(21 - Math.cos(a - 0.62) * r, 36 - Math.sin(a + 0.72) * r, c);
        glint(36 + Math.cos(a + 0.78) * r, 49 + Math.sin(a + 0.78) * r, c);
      }
    }
    // 音符
    for (const [x, y, at] of [[13, 19, 0], [51, 38, 24]]) {
      const t = (f + at) % 48;
      if (t > 34) continue;
      const ny = y - Math.floor(t / 5), nx = x + Math.round(Math.sin(t / 5));
      for (const [i, j] of [[0, 4], [1, 4], [0, 5], [1, 5], [2, 4], [2, 3], [2, 2], [2, 1], [2, 0], [3, 1], [4, 2]]) glint(nx + i, ny + j, "#3b2a78");
    }
    twinkle(f, 14, 16, 40, "#ffe9a0");
    twinkle(f, 38, 58, 9, "#ffe9a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    const edge = rgb(K);
    for (let i = S; i < S * S - S; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = edge;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = rgb(post[i + 2]);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_persian_tar_hourglass_16bit;
}
]);
