window.pixelBatch("9781-16bit",[
function(){
const tool_map_open_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const map = (x, y) => {
      const amp = Math.max(0, (Math.abs(x - 33.5) - 11) / 16) * 2.3;
      const dy = Math.round(amp * wave(t, 2, (x < 34 ? 0 : 2.4) + (y - 34) * 0.05));
      return [x, y - dy];
    };
    part(() => {
      poly([[7, 15], [18, 13], [26, 15], [34, 14], [42, 13], [50, 15], [60, 13], [59, 25], [61, 35], [59, 45], [60, 53], [50, 55], [42, 53], [34, 54], [26, 55], [18, 53], [7, 55], [8, 45], [6, 35], [8, 25]],
        (x, y) => y > 51 ? "#cfa35f" : x < 25 ? "#eed096" : x < 43 ? "#fbe6b0" : "#e6c384");
      rrect(11, 18, 46, 33, 3, "#8a5a33");
      rrect(12, 19, 44, 31, 2, (x, y) => {
        const low = y > 43 ? 1 : 0;
        return (x < 25 ? ["#4a9bd6", "#3784c2"] : x < 43 ? ["#62b6ea", "#4a9bd6"] : ["#4494d0", "#317ab6"])[low];
      });
      for (const [x, y] of [[26, 21], [14, 45], [30, 48], [52, 32], [41, 34], [14, 34], [50, 20]]) {
        path([[x, y], [x + 1, y - 1], [x + 2, y], [x + 3, y]], "#b4e4fb");
      }
      const land = p => {
        poly(p.map(q => [q[0], q[1] + 1]), "#1f5c6e");
        poly(p, (x, y) => (x + y) % 11 < 3 ? "#4fa844" : "#74c64c");
        for (let i = 0; i < p.length; i++) {
          const a = p[i], b = p[(i + 1) % p.length];
          line(a[0], a[1], b[0], b[1], b[0] > a[0] ? "#b3e868" : "#2f7a3a");
        }
      };
      land([[14, 21], [20, 20], [24, 22], [22, 27], [18, 28], [20, 31], [24, 34], [22, 42], [19, 43], [18, 36], [15, 30], [13, 25]]);
      land([[29, 21], [35, 20], [39, 22], [46, 21], [53, 24], [50, 29], [45, 28], [42, 31], [38, 28], [32, 29], [28, 25]]);
      land([[30, 33], [36, 31], [39, 35], [36, 38], [35, 43], [32, 42], [32, 38], [29, 36]]);
      land([[44, 35], [49, 34], [52, 37], [49, 39], [44, 38]]);
      for (const [x, y] of [[33, 25], [44, 25], [17, 25]]) {
        poly([[x - 2, y + 1], [x, y - 2], [x + 2, y + 1]], "#8a5a33");
        px(x, y - 2, W); px(x - 1, y, "#c98d4e");
      }
      const route = [[20, 24], [27, 28], [27, 36], [24, 43], [27, 47], [34, 46], [39, 42], [46, 37]];
      let n = 0;
      for (let i = 1; i < route.length; i++) {
        const [a, b] = [route[i - 1], route[i]], len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k < len; k++, n++) {
          if ((n - Math.floor(t / 4)) % 3 !== 2) rect(Math.round(a[0] + (b[0] - a[0]) * k / len), Math.round(a[1] + (b[1] - a[1]) * k / len), 1, 1, "#ff3d4d");
        }
      }
      rect(19, 23, 3, 3, "#ff3d4d"); px(20, 24, W);
      for (let i = -2; i <= 2; i++) { px(47 + i, 37 + i, "#c4132e"); px(47 + i, 37 - i, "#c4132e"); }
      oval(50, 44, 5, 5, "#8a5a33"); oval(50, 44, 4, 4, "#fdf0c4");
      poly([[50, 39], [52, 44], [48, 44]], "#d8243c");
      poly([[50, 49], [52, 44], [48, 44]], "#4b3a63");
      poly([[45, 44], [50, 43], [50, 45]], "#8a6aa0");
      poly([[55, 44], [50, 43], [50, 45]], "#8a6aa0");
      px(50, 44, "#ffd84a");
      line(25, 15, 25, 17, "#a87a44"); line(26, 15, 26, 17, "#fff6d2");
      line(43, 15, 43, 17, "#a87a44"); line(44, 15, 44, 17, "#fff6d2");
      line(25, 52, 25, 53, "#a87a44"); line(43, 52, 43, 53, "#a87a44");
      for (let y = 19; y < 50; y += 2) { px(25, y, "#2f6fa8"); px(43, y, "#2f6fa8"); px(26, y + 1, "#8ed0f5"); px(44, y + 1, "#8ed0f5"); }
      poly([[51, 14], [60, 13], [59, 22], [53, 20]], "#fff6d4");
      line(53, 20, 59, 22, "#b98c52"); line(51, 14, 53, 20, "#b98c52");
      poly([[7, 47], [13, 49], [15, 55], [7, 55]], "#fff1c6");
      line(8, 47, 13, 49, "#b98c52"); line(13, 49, 15, 54, "#b98c52");
    }, K, map);
    seal();
    twinkle(t, 6, 55, 39, "#ffe45c");
    twinkle(t, 30, 14, 14, "#bfeaff");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_map_open_16bit;
},
function(){
const tool_sleeping_bag_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const k = t % 24;
    const lift = [0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0, 0][k] || 0;
    const sq = [0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 1][k] || 0;
    const sx = 1 + sq * 0.025, sy = 1 - sq * 0.035;
    const map = (x, y) => [34 + (x - 34) / sx, 55 + (y + lift - 55) / sy];
    const ORANGE = ["#97301a", "#c94a16", "#ee6c1c", "#ff922c", "#ffba50", "#ffdc86"];
    const BLUE = ["#16306c", "#1f4ba0", "#2a70d4", "#3f96ee", "#6fbcff", "#b6e2ff"];
    const fabric = (x, y) => {
      const v = Math.max(-1, Math.min(1, (y - 37) / 17.3));
      let l = 0.12 - 0.55 * v + 0.55 * Math.sqrt(1 - v * v);
      const bend = Math.round(4 * Math.sqrt(1 - v * v));
      const seam = [29, 38, 46].some(s => y === s + (x > 30 && x < 45 ? 1 : 0));
      if (seam) l -= 0.28;
      else if ([30, 31, 39, 40, 47].includes(y)) l += 0.1;
      const u = x - bend;
      return pick(u > 43 ? BLUE : ORANGE, l);
    };
    part(() => {
      path([[29, 21], [32, 15], [36, 13], [43, 13], [47, 15], [49, 21]], "#39304a");
      path([[30, 21], [33, 16], [36, 14], [43, 14], [46, 16], [48, 21]], "#5f5776");
      path([[31, 21], [34, 17], [37, 15], [42, 15], [45, 17], [47, 21]], "#2b2438");
    }, K, map);
    part(() => {
      area(19, 20, 59, 54, (x, y) => x >= 19 && (x <= 52 ? Math.abs(y - 37) <= 17 : ((x - 52) / 7.3) ** 2 + ((y - 37) / 17.3) ** 2 <= 1), fabric);
      for (const [x, y] of [[21, 24], [22, 24], [23, 24], [36, 23], [37, 23], [38, 23], [50, 24], [51, 24]]) px(x, y, "#fff0c0");
      path([[55, 27], [57, 32], [57, 40], [55, 45]], "#a83a14");
      line(56, 37, 58, 37, "#a83a14");
    }, K, map);
    part(() => {
      for (const x0 of [23, 42]) {
        for (let y = 19; y <= 55; y++) {
          const v = (y - 37) / 18.5, b = Math.round(4 * Math.sqrt(Math.max(0, 1 - v * v)));
          rect(x0 + b, y, 5, 1, y < 25 ? "#6d6488" : y < 45 ? "#3b3350" : "#251c36");
          px(x0 + b, y, y < 40 ? "#8b82a8" : "#52496a");
        }
        rrect(x0 + 2, 31, 9, 8, 1, "#c9cfe4");
        rect(x0 + 4, 33, 5, 4, "#4a4264");
        rect(x0 + 4, 34, 5, 2, "#e9ecfa");
        line(x0 + 3, 31, x0 + 8, 31, W);
        line(x0 + 3, 38, x0 + 9, 38, "#7f86a8");
      }
    }, K, map);
    part(() => {
      area(10, 20, 28, 54, (x, y) => ((x - 19) / 9.3) ** 2 + ((y - 37) / 17.3) ** 2 <= 1, (x, y) => {
        const u = (x - 19) / 9.3, v = (y - 37) / 17.3, r = Math.hypot(u, v);
        const s = r * 3.4 - (Math.atan2(v, u) / (Math.PI * 2) + 0.5);
        const ring = Math.floor(s), f = s - ring, lit = -u * 0.6 - v > -0.1;
        if (r > 0.86) return lit ? "#ffa63a" : "#d4541a";
        if (f < 0.24) return "#56233a";
        if (ring % 2) return lit ? "#8fd0ff" : "#2f7fe0";
        return lit ? "#ffd27a" : "#f5821f";
      });
      oval(19, 37, 1, 2, "#451b30");
    }, K, map);
    seal();
    twinkle(t, 2, 55, 15, "#ffe45c");
    twinkle(t, 26, 13, 18, "#bfeaff");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_sleeping_bag_16bit;
},
function(){
const tool_axe_woodcutter_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const bob = Math.round(wave(t, 2));
    const P = [[15, 57], [28, 51], [29, 32], [45, 14]];
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const s = i / 32, r = 1 - s;
      const w = [r * r * r, 3 * r * r * s, 3 * r * s * s, s * s * s];
      pts.push([w[0] * P[0][0] + w[1] * P[1][0] + w[2] * P[2][0] + w[3] * P[3][0], w[0] * P[0][1] + w[1] * P[1][1] + w[2] * P[2][1] + w[3] * P[3][1] + bob]);
    }
    const near = (x, y) => {
      let best = 1e9, at = 0;
      for (let i = 0; i < pts.length; i++) {
        const ex = x - pts[i][0], ey = y - pts[i][1], d = ex * ex + ey * ey;
        if (d < best) { best = d; at = i; }
      }
      const a = pts[Math.max(0, at - 1)], b = pts[Math.min(32, at + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      const side = ((x - pts[at][0]) * dy - (y - pts[at][1]) * dx) / len;
      return { d: Math.sqrt(best), i: at * 1.5, side };
    };
    part(() => {
      let n;
      area(8, 8, 52, 63, (x, y) => {
        n = near(x, y);
        return n.d <= (n.i < 5 ? 4.2 - n.i * 0.22 : 2.9);
      }, (x, y) => {
        if (n.i >= 6 && n.i <= 16) {
          if ((x + y * 2) % 5 === 0) return "#e8b070";
          return n.side < -1 ? "#a8503c" : n.side > 1 ? "#4a1a24" : "#7a2e2c";
        }
        if (n.i === 4.5 || n.i === 18) return "#e8b84a";
        if (n.i > 20 && n.i < 42 && Math.abs(n.side - 0.6) < 0.6 && n.i % 9 > 2) return "#9a5426";
        return n.side < -1.6 ? "#f8c474" : n.side < -0.2 ? "#de9648" : n.side < 1.4 ? "#b86c30" : "#7c4020";
      });
    });
    const loc = (a, b) => [42 + 0.66 * a + 0.75 * b, 18 - 0.75 * a + 0.66 * b + bob];
    part(() => {
      cap(43, 14 + bob, 46, 10 + bob, 2.4, (x, y) => x + y - bob < 56 ? "#f8c474" : "#b86c30");
      line(44, 9 + bob, 47, 12 + bob, "#8a90ac");
    });
    const A = (x, y) => (x - 42) * 0.66 - (y - bob - 18) * 0.75;
    const B = (x, y) => (x - 42) * 0.75 + (y - bob - 18) * 0.66;
    part(() => {
      poly([loc(-5, -8), loc(5, -8), loc(5, -2), loc(6, 4), loc(9, 9), loc(11, 14), loc(5, 17), loc(-3, 17.5), loc(-10, 16), loc(-13, 12.5), loc(-7, 7), loc(-5, 2)], (x, y) => {
        const a = A(x, y), b = B(x, y), edge = 17.2 - 0.028 * (a + 2) ** 2;
        if (b > edge - 2) return "#f2f6ff";
        if (b > edge - 4.6) return a > -1 ? "#cdd6ee" : "#9aa4c6";
        if (b > edge - 5.6) return "#1c182a";
        if (b < -5) return a > 0 ? "#6c6a90" : "#44415e";
        const l = a * 0.055 - b * 0.012 + 0.48;
        return pick(["#1e1a2c", "#2c2840", "#3d3956", "#55527a", "#7876a0"], l);
      });
      path([loc(3, -6), loc(3, 0), loc(5, 6), loc(7, 9)], "#9d9cc4");
      path([loc(-3, -7), loc(-3, 2), loc(-5, 6)], "#201b2e");
      const r = loc(0, -1);
      oval(r[0], r[1], 2, 2, "#b9bfd8"); px(r[0] - 1, r[1] - 1, W); px(r[0] + 1, r[1] + 1, "#5a5a7a");
    });
    const g = (t % 24) * 2.2 - 18;
    recolor((x, y) => Math.abs(A(x, y) - g) < 2.4 && B(x, y) > 9, { "#cdd6ee": "#ffffff", "#9aa4c6": "#eef4ff", "#f2f6ff": "#fff6a8" });
    seal();
    twinkle(t, 9, 57, 21 + bob, "#ffe45c");
    twinkle(t, 33, 47, 35 + bob, "#bfeaff");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_axe_woodcutter_16bit;
},
function(){
const tool_handsaw_wood_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const slide = 1.4 * wave(t, 4);
    const c = 0.927, s = 0.375, ox = 7 + slide * c, oy = 47 - slide * s;
    const P = (u, v) => [ox + u * c + v * s, oy - u * s + v * c];
    const U = (x, y) => (x - ox) * c - (y - oy) * s;
    const V = (x, y) => (x - ox) * s + (y - oy) * c;
    part(() => {
      poly([P(0, -4), P(34, -10), P(36, 9), P(1, 3)], (x, y) => {
        const u = U(x, y), v = V(x, y), top = -4 - u * 6 / 34, bot = 3 + u * 6 / 35;
        const k = (v - top) / (bot - top);
        return k < 0.16 ? "#7d86aa" : k < 0.26 ? "#f4f8ff" : k < 0.55 ? "#cfd8ee" : k < 0.82 ? "#b3bddc" : "#959fc2";
      });
      for (let u = 1; u < 31; u += 4) {
        const v = 3 + u * 6 / 35;
        poly([P(u, v - 1), P(u + 4, v - 0.4), P(u + 1, v + 4.2)], (x, y) => U(x, y) < u + 1.6 ? "#f4f8ff" : "#8b94ba");
      }
      const h = P(4, -1.5);
      oval(h[0], h[1], 1, 1, "#5d6590");
    });
    const g = (t % 24) * 2.4 - 8;
    recolor((x, y) => {
      const d = U(x, y) - V(x, y) * 0.5 - g;
      return (d > 0 && d < 3.2) || (d > 5 && d < 6.2);
    }, { "#cfd8ee": "#ffffff", "#b3bddc": "#eef3ff", "#959fc2": "#dbe4fa", "#8b94ba": "#ffffff", "#7d86aa": "#b9c3e0" });
    part(() => {
      poly([P(30, -12), P(38, -13.5), P(46, -12), P(49, -8), P(47.5, -1), P(51, 6), P(49, 12), P(43, 13), P(39, 9), P(35, 11), P(30, 9), P(32, 2)], (x, y) => {
        const u = U(x, y), v = V(x, y);
        if (v < -10.5) return "#f5bd6e";
        if (v > 9 || u > 48) return "#7c3c1e";
        if (Math.abs(v - Math.sin(u * 0.4) * 2 + 8) < 0.7 || Math.abs(v - Math.sin(u * 0.35) * 2 - 8) < 0.6) return "#8e461f";
        return v < -3 ? "#e09748" : v < 5 ? "#c2742f" : "#a25a27";
      });
      poly([P(37, -5), P(42, -6), P(45, -3), P(44, 4), P(41, 6), P(38, 4), P(37, -1)], "none");
    });
    part(() => {
      path([P(36.5, -5.5), P(42, -7), P(46, -4)], "#f8c878");
      path([P(38, 5.5), P(42, 7), P(45.5, 4), P(46, -2)], "#7c3c1e");
    }, null);
    for (const [u, v] of [[33.5, -7], [33.5, 4], [43, 9.5]]) {
      const q = P(u, v);
      part(() => { oval(q[0], q[1], 1.6, 1.6, "#e8b23a"); px(q[0] - 1, q[1] - 1, "#fff6b0"); px(q[0], q[1], "#9a6a1c"); });
    }
    seal();
    for (let i = 0; i < 3; i++) {
      const d = (t + i * 8) % 24;
      if (d > 17) continue;
      const x = 24 + i * 7 + Math.round(d * (i - 1) * 0.15), y = 52 - i * 3 + Math.round(d * 0.42);
      part(() => rect(x, y, d < 9 ? 2 : 1, 1, i === 1 ? "#ffd38a" : "#e09748"));
    }
    twinkle(t, 14, 13, 33, "#bfeaff");
    twinkle(t, 38, 39, 17, "#ffe45c");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_handsaw_wood_16bit;
},
function(){
const tool_magnifying_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const bob = Math.round(wave(t, 2));
    const cx = 27, cy = 27 + bob;
    part(() => {
      const along = (x, y) => (x - cx + y - cy) / Math.SQRT2;
      cap(42, 42 + bob, 54, 54 + bob, 4.6, (x, y) => {
        const q = (y - bob - x) / Math.SQRT2, a = along(x, y);
        if (Math.round(a) % 5 === 0 && a > 23) return q < 0 ? "#c4c2dc" : "#908cb0";
        return q < -2 ? "#ffffff" : q < 0.6 ? "#eceaf8" : q < 2.6 ? "#c9c6e0" : "#9b96bc";
      });
      cap(55, 55 + bob, 56, 56 + bob, 4.8, ball(55, 55 + bob, 6, 6, ["#16306c", "#2450b8", "#3a7ae8", "#8ac4ff"]));
    });
    part(() => {
      cap(40, 40 + bob, 43, 43 + bob, 5.4, (x, y) => {
        const q = (y - bob - x) / Math.SQRT2;
        return q < -2.5 ? "#ffffff" : q < 1 ? "#b9c4e4" : "#6b74a8";
      });
    });
    part(() => {
      oval(cx, cy, 20, 20, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r <= 14.6) {
          if (r > 13 && dx + dy < 4) return "#6fb2de";
          const d = (dx + dy) / 28 + ((x + y) % 2 ? 0.05 : -0.05);
          return d < -0.3 ? "#ecfaff" : d < 0.05 ? "#cfeefd" : d < 0.4 ? "#b4e0fa" : "#99d0f4";
        }
        const n = -(dx * 0.6 + dy * 0.8) / r, m = (r - 17.6) / 3;
        if (r < 15.8) return n < -0.2 ? "#8ac4ff" : "#16306c";
        const l = 0.45 + 0.42 * n - Math.abs(m + 0.15) * 0.3;
        return pick(["#152c70", "#1f48ae", "#2b68de", "#479cf8", "#9cd2ff"], l + 0.12);
      });
      path([[cx - 10, cy - 2], [cx - 9, cy - 6], [cx - 6, cy - 9], [cx - 2, cy - 10]], W);
      path([[cx - 9, cy - 3], [cx - 8, cy - 6], [cx - 6, cy - 8], [cx - 3, cy - 9]], W);
      rect(cx - 10, cy + 1, 2, 2, W);
      path([[cx + 3, cy + 10], [cx + 7, cy + 8], [cx + 10, cy + 4]], "#e4f7ff");
      path([[cx - 17, cy - 3], [cx - 15, cy - 9], [cx - 10, cy - 15], [cx - 4, cy - 17]], "#c8e8ff");
    });
    const g = 24 + (t % 24) * 3;
    recolor((x, y) => {
      const d = x + y - bob - g;
      return Math.hypot(x - cx, y - cy) < 14.8 && ((d >= 0 && d < 5) || (d >= 7 && d < 9));
    }, { "#ecfaff": "#ffffff", "#cfeefd": "#ffffff", "#b4e0fa": "#f2fcff", "#99d0f4": "#e8f8ff", "#6fb2de": "#d6f2ff" });
    seal();
    twinkle(t, 4, 48, 14, "#ffe45c");
    twinkle(t, 28, 13, 48, "#bfeaff");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_magnifying_blue_16bit;
},
function(){
const tool_brass_candlestick_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const BRASS = ["#6a3b12", "#9c6418", "#d09424", "#f4bc34", "#ffdc62", "#fff2ac"];
    const cyl = (x0, x1, ramp) => (x) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)));
    };
    part(() => {
      oval(52, 46, 7.5, 8, ball(52, 46, 9, 9, BRASS));
      oval(52, 46, 3.5, 4, "none");
    });
    part(() => oval(30, 53, 21, 7, cyl(9, 51, BRASS.slice(0, 4))));
    part(() => {
      oval(30, 50, 22, 7, cyl(8, 52, BRASS.slice(1)));
      oval(30, 50, 18, 4.6, cyl(12, 48, ["#8a5416", "#a86e1a", "#c4881f", "#dca42c"]));
      path([[9, 49], [12, 46], [18, 44], [25, 43]], "#fff6c4");
      path([[18, 55], [28, 56], [38, 55], [46, 53]], "#ffdc62");
      path([[13, 50], [16, 52], [22, 53]], "#6a3b12");
      px(15, 47, W); px(16, 47, W);
    });
    part(() => {
      rrect(21, 43, 19, 9, 3, cyl(21, 39, BRASS));
      oval(30, 43, 10, 2.6, cyl(20, 40, BRASS.slice(2)));
      line(23, 48, 37, 48, "#8a5416"); line(24, 49, 36, 49, "#ffe47a");
    });
    part(() => {
      rect(24, 25, 13, 18, cyl(24, 36, ["#c4ae90", "#dccbaa", "#f0e3c6", "#fffaea"]));
      oval(30, 25, 6, 2.4, "#fffaea");
      oval(30, 25, 3.5, 1.4, "#f3d9a4");
      cap(26, 26, 26, 33, 1.5, "#fffdf2"); px(25, 33, "#fffdf2");
      cap(34, 26, 34, 30, 1.2, "#e8d8b8");
      px(27, 34, "#d8c4a0"); line(33, 32, 35, 32, "#c4ae90");
      line(24, 41, 36, 41, "#c4ae90"); line(24, 42, 36, 42, "#a8906e");
    }, "#6e4a3a");
    line(30, 24, 30, 21, K); px(31, 21, K);
    const sway = 1.7 * wave(t, 3) + 0.7 * wave(t, 8, 1.3);
    const tip = Math.round(7.5 + 1.3 * wave(t, 4, 0.6) + 0.8 * wave(t, 7));
    const flame = (top, base, wide, color) => {
      const h = base - top;
      for (let y = top; y <= base; y++) {
        const k = (y - top) / h;
        const w = wide * (k < 0.66 ? Math.pow(k / 0.66, 0.85) : Math.sqrt(Math.max(0, 1 - ((k - 0.66) / 0.4) ** 2)));
        const x = 30.3 + sway * (1 - k) ** 1.4;
        for (let i = Math.round(x - w); i <= Math.round(x + w); i++) px(i, y, color);
      }
    };
    part(() => {
      flame(tip, 22, 6.2, "#ff6a18");
      flame(tip + 3, 21, 4.6, "#ff9a22");
      flame(tip + 6, 21, 3.2, "#ffd23a");
      flame(tip + 9, 20, 1.9, "#fff6a0");
      flame(tip + 12, 19, 0.9, W);
      px(29, 22, "#6a9cff"); px(30, 22, "#9cc4ff"); px(31, 22, "#6a9cff");
    }, "#8c2410");
    px(30, 23, K); px(30, 21, "#8c4a20");
    recolor((x, y) => y < 29, { "#fffaea": "#fff0b8", "#f0e3c6": "#ffe4a0" });
    seal();
    for (let i = 0; i < 3; i++) {
      const d = (t + i * 16) % 48;
      if (d > 23) continue;
      const x = [17, 43, 20][i] + Math.round(Math.sin(d * 0.4 + i) * 2), y = [27, 23, 17][i] - Math.round(d * 0.55);
      part(() => { px(x, y, "#ffd23a"); if (d < 14) px(x, y + 1, "#ff8a20"); }, "#8c2410");
    }
    twinkle(t, 20, 13, 46, "#ffe45c");
    twinkle(t, 42, 54, 39, "#ffe45c");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_brass_candlestick_16bit;
},
function(){
const tool_stopwatch_red_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const k = (t + 8) % 12;
    const press = k < 2 ? 2 : k < 4 ? 1 : 0;
    const RED = ["#6e0f28", "#a31530", "#d92434", "#f64a40", "#ff8c74", "#ffc2a8"];
    const METAL = ["#5a5a80", "#8e92b4", "#c4c9e2", "#f4f7ff"];
    part(() => {
      cap(17, 23, 14, 20, 2.6, ball(14, 20, 5, 5, RED));
      cap(49, 23, 52, 20, 2.6, ball(52, 20, 5, 5, RED));
    });
    part(() => {
      rect(30, 12 + press, 7, 7 - press, (x) => METAL[x < 32 ? 3 : x < 34 ? 2 : x < 36 ? 1 : 0]);
    });
    part(() => {
      rrect(26, 7 + press, 15, 6, 2, (x, y) => y === 7 + press ? "#ff8c74" : x < 30 ? "#f64a40" : x < 37 ? "#d92434" : "#a31530");
      for (let x = 29; x < 39; x += 3) line(x, 9 + press, x, 11 + press, "#a31530");
    });
    part(() => oval(33, 39, 22, 22, ball(33, 39, 23, 23, RED)));
    part(() => {
      oval(33, 39, 17, 17, (x, y) => (x - 33) * 0.6 + (y - 39) * 0.8 > 0 ? "#ff8c74" : "#7c1028");
    });
    part(() => {
      oval(33, 39, 15, 15, (x, y) => {
        const dx = x - 33, dy = y - 39;
        return Math.hypot(dx, dy) > 13 && dx + dy < 0 ? "#cfd2ea" : dx + dy > 14 ? "#eeeefa" : W;
      });
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, sn = Math.sin(a), cs = -Math.cos(a), big = i % 3 === 0;
        line(33 + sn * (big ? 11 : 12.4), 39 + cs * (big ? 11 : 12.4), 33 + sn * 13.4, 39 + cs * 13.4, big ? "#2b2340" : "#8581a8");
      }
      oval(33, 46, 4, 4, "#8581a8"); oval(33, 46, 3, 3, "#eceafa");
      const b = t * Math.PI / 6;
      line(33, 46, 33 + Math.sin(b) * 2.6, 46 - Math.cos(b) * 2.6, "#d92434");
    }, "#4a1530");
    const step = Math.floor(t / 4) + 2;
    const a = step * Math.PI / 6 + (t % 4 === 0 ? 0.12 : 0);
    part(() => {
      cap(33 - Math.sin(a) * 4, 39 + Math.cos(a) * 4, 33 + Math.sin(a) * 11, 39 - Math.cos(a) * 11, 0.8, "#1c1428");
    }, null);
    part(() => { oval(33, 39, 2.4, 2.4, "#1c1428"); px(33, 39, "#ff5a4a"); px(32, 38, W); }, null);
    path([[14, 37], [15, 31], [19, 26], [23, 23]], "#ffc2a8");
    path([[15, 37], [16, 32], [19, 28]], "#ffc2a8");
    rect(14, 40, 2, 2, W);
    const g = 20 + (t % 24) * 3.4;
    recolor((x, y) => x + y - g >= 0 && x + y - g < 4, { "#ffffff": "#fff6b8", "#fffefd": "#fff6b8", "#d92434": "#f64a40", "#f64a40": "#ff8c74", "#a31530": "#d92434" });
    seal();
    if (press) {
      part(() => {
        line(21, 10, 18, 9, "#ffd23a"); line(22, 6, 20, 4, "#ffd23a");
        line(46, 10, 49, 9, "#ffd23a"); line(45, 6, 47, 4, "#ffd23a");
      });
    }
    twinkle(t, 16, 51, 53, "#ffe45c");
    twinkle(t, 40, 13, 52, "#ffc2a8");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_stopwatch_red_16bit;
},
function(){
const tool_mail_letter_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const bob = Math.round(2 * wave(t, 2));
    const tilt = 0.05 * wave(t, 2, 1.6);
    const map = (x, y) => [x, y - bob - Math.round((x - 33.5) * tilt)];
    const RED = ["#64091f", "#940f28", "#c51c30", "#e83c38", "#ff7a62", "#ffb49a"];
    part(() => {
      rrect(7, 18, 54, 34, 3, "#f3e0b4");
      poly([[8, 20], [31, 35], [8, 50]], (x, y) => y < 35 ? "#e4c992" : "#eed8a8");
      poly([[59, 20], [36, 35], [59, 50]], (x, y) => y < 35 ? "#d9bb82" : "#e2c78f");
      line(8, 21, 30, 35, "#c3a068"); line(59, 21, 37, 35, "#b8935c");
    }, K, map);
    part(() => {
      poly([[10, 50], [29, 34], [33, 32], [37, 34], [57, 50]], (x, y) => y > 47 ? "#eed7a4" : x < 33 ? "#fdf0cc" : "#f8e6bc");
      line(10, 49, 29, 34, "#fffaea");
    }, "#a67c4c", map);
    part(() => {
      poly([[8, 19], [59, 19], [37, 38], [33, 40], [30, 38]], "#c9a36a");
    }, null, map);
    part(() => {
      poly([[8, 19], [59, 19], [36, 36], [33, 37], [31, 36]], (x, y) => y < 22 ? "#fffbe8" : x + y < 52 ? "#fff4d6" : x - y > 24 ? "#eed7a4" : "#fbe9c0");
      line(11, 21, 25, 31, "#fffbe8");
    }, "#a67c4c", map);
    part(() => {
      area(22, 26, 45, 49, (x, y) => {
        const dx = x - 33.5, dy = y - 37, a = Math.atan2(dy, dx);
        return Math.hypot(dx, dy) <= 9.6 + 0.9 * Math.sin(a * 3 + 1) + 0.6 * Math.sin(a * 7);
      }, ball(33.5, 37, 12, 12, RED));
      cap(27, 44, 27, 46, 1.8, "#940f28");
    }, "#3e0716", map);
    part(() => {
      oval(33.5, 37, 6.4, 6.4, (x, y) => (x - 33.5) + (y - 37) < 0 ? "#7a0b24" : "#ff7a62");
      oval(33.5, 37, 5.2, 5.2, ball(32, 35, 9, 9, RED.slice(1, 5)));
      const s = [[33.5, 32.5], [35, 35.5], [38, 37], [35, 38.5], [33.5, 41.5], [32, 38.5], [29, 37], [32, 35.5]];
      poly(s.map(p => [p[0] + 1, p[1] + 1]), "#6e0820");
      poly(s, "#ff9a82");
      px(33, 36, "#ffd8c4"); px(33, 37, "#ffd8c4");
      px(28, 32, "#ffb49a"); px(29, 31, W); px(30, 31, "#ffb49a");
    }, null, map);
    const g = 40 + (t % 24) * 2.6;
    recolor((x, y) => x + y - g >= 0 && x + y - g < 3, { "#c51c30": "#ff7a62", "#e83c38": "#ffb49a", "#940f28": "#e83c38", "#ff9a82": "#ffffff", "#7a0b24": "#c51c30" });
    seal();
    twinkle(t, 8, 40, 31 + bob, "#ffe45c");
    twinkle(t, 26, 53, 11, "#ffd0dc");
    twinkle(t, 40, 13, 57, "#bfeaff");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_mail_letter_16bit;
},
function(){
const ui_search_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const bob = Math.round(1.3 * wave(t, 2));
    const cx = 29, cy = 29 + bob;
    const BLUE = ["#1a3f9e", "#2463d8", "#2f7df6", "#5aa2ff", "#a6d2ff"];
    part(() => {
      cap(42, 42 + bob, 45, 45 + bob, 3.6, "#2463d8");
      cap(46, 46 + bob, 55, 55 + bob, 5.4, (x, y) => {
        const q = (y - bob - x) / Math.SQRT2;
        return q < -3 ? "#a6d2ff" : q < -0.8 ? "#5aa2ff" : q < 2.4 ? "#2f7df6" : "#1a3f9e";
      });
      line(45, 43 + bob, 50, 48 + bob, "#c9e6ff");
    });
    part(() => {
      oval(cx, cy, 21, 21, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), n = -(dx * 0.6 + dy * 0.8) / r;
        if (r > 19.4) return n > 0.3 ? BLUE[3] : n < -0.3 ? BLUE[0] : BLUE[1];
        if (r < 15.6) return n > 0.2 ? BLUE[0] : BLUE[3];
        return n > 0.82 ? BLUE[4] : n > 0.35 ? BLUE[3] : n > -0.5 ? BLUE[2] : BLUE[1];
      });
    });
    part(() => {
      oval(cx, cy, 13.5, 13.5, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > 110 && dx + dy < -2) return "#9ccbf4";
        return dx + dy > 9 ? "#bfe0fc" : dx + dy > -4 ? "#d8eeff" : "#e8f6ff";
      });
    });
    const g = -22 + (t % 24) * 2.6;
    recolor((x, y) => {
      const dx = x - cx, dy = y - cy, d = dx + dy - g;
      return dx * dx + dy * dy < 185 && ((d >= 0 && d < 5) || (d >= 8 && d < 10));
    }, { "#e8f6ff": "#ffffff", "#d8eeff": "#ffffff", "#bfe0fc": "#f0f9ff", "#9ccbf4": "#d8eeff" });
    part(() => {
      path([[cx - 9, cy - 1], [cx - 8, cy - 5], [cx - 5, cy - 8], [cx - 1, cy - 9]], W);
      rect(cx - 9, cy + 2, 2, 2, W);
    }, null);
    seal();
    twinkle(t, 3, 52, 13, "#ffe45c");
    twinkle(t, 21, 12, 51, "#8cc8ff");
    twinkle(t, 34, 56, 29, "#8cc8ff");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_search_blue_16bit;
},
function(){
const ui_menu_hamburger_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const k = t % 24;
    const curve = [1, 2, 3, 3, 2, 1, 0, -1];
    for (let i = 0; i < 3; i++) {
      const d = (k - i * 5 + 24) % 24;
      const lift = curve[d] || 0, on = d < 6;
      const grow = lift > 1 ? 2 : lift > 0 ? 1 : lift < 0 ? 1 : 0;
      const y = 11 + i * 18 - Math.max(0, lift) + (lift < 0 ? 1 : 0);
      const x = 11 - grow, w = 46 + grow * 2, h = lift < 0 ? 10 : 11;
      const R = on ? ["#c9ecff", "#80c6ff", "#4a9cff", "#2b6fe8"] : ["#8cc4ff", "#4d97ff", "#2f74ea", "#1f50bc"];
      part(() => {
        rrect(x, y, w, h, 5, (px0, py) => {
          const v = py - y;
          if (v >= h - 2) return R[3];
          if (v >= h - 5) return R[2];
          return v <= 1 ? R[0] : R[1];
        });
        line(x + 6, y + 2, x + 16, y + 2, W);
        rect(x + 4, y + 3, 2, 2, W);
        line(x + 19, y + 2, x + 21, y + 2, W);
        line(x + 8, y + h - 2, x + w - 9, y + h - 2, R[2]);
        px(x + w - 5, y + 4, R[0]); px(x + w - 5, y + 5, R[0]);
      });
      const g = x + d * 11 - 4;
      if (d < 7) {
        recolor((qx, qy) => qy >= y && qy < y + h && qx + qy - y - g >= 0 && qx + qy - y - g < 6,
          { [R[1]]: R[0], [R[2]]: R[1], [R[3]]: R[2], [R[0]]: "#ffffff" });
      }
    }
    seal();
    for (let i = 0; i < 3; i++) {
      const d = (k - i * 5 + 24) % 24;
      if (d < 6) star(58, 9 + i * 18, [2, 3, 4, 3, 2, 1][d], "#ffe45c");
    }
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_menu_hamburger_16bit;
}
]);
