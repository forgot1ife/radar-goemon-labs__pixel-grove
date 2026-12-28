window.pixelBatch("6821-16bit",[
function(){
const iced_matcha_float_cup_16bit = (() => {
  // 白アイス乗せの冷たい抹茶フロート 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const mist = [];
  const rgbCache = Object.create(null);
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1, OUT = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  OUT = K;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function R(...cols) { return cols.map(rgb); }
  function pick(ramp, l, x, y, d = 0) {
    const t = l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0);
    const i = Math.floor(t);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 3 || yi < 3 || xi > N - 4 || yi > N - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    const col = typeof v === "number" ? v : rgb(v);
    cur[yi * N + xi] = col;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const lim = Math.max(rx, ry) + 1;
    const isArr = Array.isArray(c);
    for (let j = Math.ceil(cy - lim); j <= Math.floor(cy + lim); j++) {
      for (let i = Math.ceil(cx - lim); i <= Math.floor(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.04) continue;
        if (isArr) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const l = clamp(0.18 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * nz));
          px(i, j, pick(c, l, i + ox, j + oy, 0.35));
        } else px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    const o = Math.max(rx, ry) + th + 1;
    for (let j = Math.floor(cy - o); j <= Math.ceil(cy + o); j++) {
      for (let i = Math.floor(cx - o); i <= Math.ceil(cx + o); i++) {
        const d = Math.hypot((i - cx) / rx, (j - cy) / ry);
        const ir = 1 - th / Math.max(rx, ry);
        if (d <= 1.03 && d >= ir) px(i, j, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const isArr = Array.isArray(c);
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isArr) {
            const t = 1 - ((x - minX) / (maxX - minX || 1) * 0.42 + (y - lo) / (hi - lo || 1) * 0.58);
            px(x, y, pick(c, clamp(t), x + ox, y + oy, 0.35));
          } else px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const rm = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isArr = Array.isArray(c);
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isArr) {
          const nw = Math.max(0.5, w);
          const l = clamp(0.48 + (-0.55 * ex - 0.8 * ey) / nw * 0.52);
          px(x, y, pick(c, l, x + ox, y + oy, 0.25));
        } else px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 0.6) / 2, (w - 0.6) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function curve(pts, c, w = 1) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 6; s++) {
        const t = s / 6, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    path(out, c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(fn, edge = K, t = 1) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(2, bx0 - t), x1 = Math.min(N - 3, bx1 + t);
      const y0 = Math.max(2, by0 - t), y1 = Math.min(N - 3, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function sphere(cx, cy, rx, ry, ramp, d = 0.45) {
    return (x, y) => {
      const u = (x - ox - cx) / rx, v = (y - oy - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, clamp(0.14 + 0.88 * Math.max(0, -0.48 * u - 0.56 * v + 0.68 * z)), x, y, d);
    };
  }
  function cylX(x0, x1, ramp, d = 0.35) {
    return (x, y) => {
      const u = ((x - ox) - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((u + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function cylY(y0, y1, ramp, d = 0.35) {
    return (x, y) => {
      const v = ((y - oy) - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((v + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((y - oy) - y0) / (y1 - y0 || 1)), x, y, d);
  }
  function hgrad(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((x - ox) - x0) / (x1 - x0 || 1)), x, y, d);
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, rgb(c || W)]); }
  function star(x, y, r, c) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const ec = rgb(c || "#ffe66d");
    glint(x, y, W);
    for (let k = 1; k <= rr; k++) {
      const col = k === rr ? ec : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, per, c, maxR = 3) {
    const t = ((f - at) % per + per) % per;
    if (t < 8) {
      const r = Math.round([0, 1, 2, 3, 3, 2, 1, 0][t] * maxR / 3);
      if (r > 0) star(x, y, r, c);
    }
  }
  function steam(x, y, h, f, seed, per, col = "#f4f6ff", edge = "#9388b0") {
    const cf = rgb(col), ce = rgb(edge);
    for (let k = 0; k < h; k++) {
      const ph = ((k - f * 12 / per * 1.5 + seed * 5) % 10 + 10) % 10;
      if (ph >= 6.8) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI * 2 / per * 2 + seed) * 1.7) + ox;
      const sy = Math.round(y - k) + oy;
      mist.push([sx, sy, cf, ce]);
      if (k < h - 4 && ph > 1 && ph < 5.5) mist.push([sx + 1, sy, cf, ce]);
    }
  }
  function note(x, y, c) {
    const ec = rgb(c || "#ffcf58");
    const ok = (a, b) => a >= 3 && b >= 3 && a < N - 3 && b < N - 3;
    const pts = [[0,0],[1,0],[0,-1],[1,-1],[1,-2],[1,-3],[1,-4],[2,-4],[3,-3]];
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) {
        post.push([px0 - 1, py0, K], [px0 + 1, py0, K], [px0, py0 - 1, K], [px0, py0 + 1, K]);
      }
    }
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) post.push([px0, py0, ec]);
    }
  }
  function pulse(t, a, b, c, d) { return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = OUT) {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, , ce] = mist[i];
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
      if (!scr[y * N + x - 1]) scr[y * N + x - 1] = ce;
      if (!scr[y * N + x + 1]) scr[y * N + x + 1] = ce;
      if (!scr[(y - 1) * N + x]) scr[(y - 1) * N + x] = ce;
      if (!scr[(y + 1) * N + x]) scr[(y + 1) * N + x] = ce;
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, cf] = mist[i];
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) scr[y * N + x] = cf;
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) scr[y * N + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const MTC = R("#1a421e", "#2d6e2e", "#4d9e38", "#88cf5c", "#c9f09c");
        const VAN = R("#c4b8a6", "#e8e0cf", "#fffdf5", "#ffffff");
        const GLS = R("#5c7496", "#8eaec9", "#cbe6f7");
        const T = f * Math.PI * 2 / P;
        const bob = Math.sin(T * 2) * 1.4;
        oval(34, 59, 14, 3, "#3b2c3d");
        // Clear tall parfait glass & deep green matcha tea
        part(() => {
          // Foot base
          oval(34, 56, 12, 3.5, GLS);
          poly([[21,23],[47,23],[42,55],[26,55]], MTC);
          // Milk cream swirl near top border where ice cream melts
          for (let x = 22; x <= 46; x++) {
            const wy = 26 + Math.round(Math.sin(x * 0.4 + T * 2) * 1.2);
            rect(x, 23, 1, wy - 22, "#e8f5c8");
          }
          // Glass thick side walls & gloss streak
          line(23, 25, 27, 53, "#d8f5d6", 2);
          line(43, 25, 39, 53, "#9bd199", 1);
          // Floating dark translucent ice cubes inside matcha
          oval(29, 39, 3.5, 3.2, "#7ec468", 0.2);
          oval(39, 44, 3.2, 3.0, "#66ad52", -0.2);
        });
        // Bobbing round creamy white vanilla ice cream scoop + bright red cherry!
        off(0, Math.round(bob), () => {
          part(() => {
            oval(34, 21, 9.5, 8, sphere(31, 18, 10, 9, VAN, 0.25));
            // Subtle fluted melted scoop skirt collar
            oval(34, 26, 10.2, 3, "#fffcf5");
          }, "#6b5f52", 1);
          part(() => {
            // Glossy red cherry & graceful curving stem
            oval(37, 13, 3.8, 3.5, R("#6e101d", "#d92638", "#ff6b6b"));
            px(35.5, 11.5, "#ffffff");
            curve([[38,10],[41,6],[46,7]], "#4a2e1c", 1);
          });
        });
        // Chilly crisp minty cold-air wisps drifting off glass!
        steam(17, 36, 11, f, 0.4, P, "#e6faff", "#85b5d4");
        steam(50, 32, 10, f, 2.0, P, "#e6faff", "#85b5d4");
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    mist.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return iced_matcha_float_cup_16bit;
},
function(){
const wooden_clack_crocodile_16bit = (() => {
  // 口をパクパク開く木製ワニ玩具 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const mist = [];
  const rgbCache = Object.create(null);
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1, OUT = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  OUT = K;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function R(...cols) { return cols.map(rgb); }
  function pick(ramp, l, x, y, d = 0) {
    const t = l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0);
    const i = Math.floor(t);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 3 || yi < 3 || xi > N - 4 || yi > N - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    const col = typeof v === "number" ? v : rgb(v);
    cur[yi * N + xi] = col;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const lim = Math.max(rx, ry) + 1;
    const isArr = Array.isArray(c);
    for (let j = Math.ceil(cy - lim); j <= Math.floor(cy + lim); j++) {
      for (let i = Math.ceil(cx - lim); i <= Math.floor(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.04) continue;
        if (isArr) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const l = clamp(0.18 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * nz));
          px(i, j, pick(c, l, i + ox, j + oy, 0.35));
        } else px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    const o = Math.max(rx, ry) + th + 1;
    for (let j = Math.floor(cy - o); j <= Math.ceil(cy + o); j++) {
      for (let i = Math.floor(cx - o); i <= Math.ceil(cx + o); i++) {
        const d = Math.hypot((i - cx) / rx, (j - cy) / ry);
        const ir = 1 - th / Math.max(rx, ry);
        if (d <= 1.03 && d >= ir) px(i, j, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const isArr = Array.isArray(c);
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isArr) {
            const t = 1 - ((x - minX) / (maxX - minX || 1) * 0.42 + (y - lo) / (hi - lo || 1) * 0.58);
            px(x, y, pick(c, clamp(t), x + ox, y + oy, 0.35));
          } else px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const rm = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isArr = Array.isArray(c);
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isArr) {
          const nw = Math.max(0.5, w);
          const l = clamp(0.48 + (-0.55 * ex - 0.8 * ey) / nw * 0.52);
          px(x, y, pick(c, l, x + ox, y + oy, 0.25));
        } else px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 0.6) / 2, (w - 0.6) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function curve(pts, c, w = 1) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 6; s++) {
        const t = s / 6, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    path(out, c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(fn, edge = K, t = 1) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(2, bx0 - t), x1 = Math.min(N - 3, bx1 + t);
      const y0 = Math.max(2, by0 - t), y1 = Math.min(N - 3, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function sphere(cx, cy, rx, ry, ramp, d = 0.45) {
    return (x, y) => {
      const u = (x - ox - cx) / rx, v = (y - oy - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, clamp(0.14 + 0.88 * Math.max(0, -0.48 * u - 0.56 * v + 0.68 * z)), x, y, d);
    };
  }
  function cylX(x0, x1, ramp, d = 0.35) {
    return (x, y) => {
      const u = ((x - ox) - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((u + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function cylY(y0, y1, ramp, d = 0.35) {
    return (x, y) => {
      const v = ((y - oy) - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((v + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((y - oy) - y0) / (y1 - y0 || 1)), x, y, d);
  }
  function hgrad(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((x - ox) - x0) / (x1 - x0 || 1)), x, y, d);
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, rgb(c || W)]); }
  function star(x, y, r, c) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const ec = rgb(c || "#ffe66d");
    glint(x, y, W);
    for (let k = 1; k <= rr; k++) {
      const col = k === rr ? ec : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, per, c, maxR = 3) {
    const t = ((f - at) % per + per) % per;
    if (t < 8) {
      const r = Math.round([0, 1, 2, 3, 3, 2, 1, 0][t] * maxR / 3);
      if (r > 0) star(x, y, r, c);
    }
  }
  function steam(x, y, h, f, seed, per, col = "#f4f6ff", edge = "#9388b0") {
    const cf = rgb(col), ce = rgb(edge);
    for (let k = 0; k < h; k++) {
      const ph = ((k - f * 12 / per * 1.5 + seed * 5) % 10 + 10) % 10;
      if (ph >= 6.8) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI * 2 / per * 2 + seed) * 1.7) + ox;
      const sy = Math.round(y - k) + oy;
      mist.push([sx, sy, cf, ce]);
      if (k < h - 4 && ph > 1 && ph < 5.5) mist.push([sx + 1, sy, cf, ce]);
    }
  }
  function note(x, y, c) {
    const ec = rgb(c || "#ffcf58");
    const ok = (a, b) => a >= 3 && b >= 3 && a < N - 3 && b < N - 3;
    const pts = [[0,0],[1,0],[0,-1],[1,-1],[1,-2],[1,-3],[1,-4],[2,-4],[3,-3]];
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) {
        post.push([px0 - 1, py0, K], [px0 + 1, py0, K], [px0, py0 - 1, K], [px0, py0 + 1, K]);
      }
    }
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) post.push([px0, py0, ec]);
    }
  }
  function pulse(t, a, b, c, d) { return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = OUT) {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, , ce] = mist[i];
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
      if (!scr[y * N + x - 1]) scr[y * N + x - 1] = ce;
      if (!scr[y * N + x + 1]) scr[y * N + x + 1] = ce;
      if (!scr[(y - 1) * N + x]) scr[(y - 1) * N + x] = ce;
      if (!scr[(y + 1) * N + x]) scr[(y + 1) * N + x] = ce;
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, cf] = mist[i];
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) scr[y * N + x] = cf;
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) scr[y * N + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const GRN = R("#1a472a", "#2b753b", "#4ca84c", "#8ad665", "#c8f09c");
        const WOD = R("#61361c", "#9c6234", "#e0a563");
        const T = f * Math.PI * 2 / P;
        const snap = Math.max(0, Math.sin(T * 4)) * 0.34;
        const hop = Math.round(Math.abs(Math.sin(T * 2)) * 1.4);
        // Ground shadow
        oval(35, 55, 23, 3.5, "#3b2c3d");
        off(0, -hop, () => {
          // Articulated wooden segmented tail & back body with dowel joints
          part(() => {
            poly([[46,42],[60,36],[58,46],[46,47]], GRN);
            oval(43, 43, 8, 5.5, GRN);
            oval(34, 42, 7.5, 6, GRN);
            // Tiny wood-painted yellow dorsal ridges
            for (const tx of [33, 41, 49, 55]) px(tx, 36 + (tx > 46 ? 1 : 0), "#ffe66d");
            // Cute stub wooden peg wheel feet!
            oval(30, 51, 3.5, 3.5, WOD);
            oval(45, 51, 3.5, 3.5, WOD);
            px(30, 51, "#251728"); px(45, 51, "#251728");
          });
          // Lower fixed wooden jaw with tiny white saw teeth
          part(() => {
            poly([[29,43],[10,45],[11,48],[30,48]], GRN);
            for (const tx of [14, 18, 22]) poly([[tx,45],[tx + 1.5,42.5],[tx + 3,45]], "#fffdf5");
          });
          // Hinged upper crocodile head & snapping snout!
          const hx = 29, hy = 41;
          const rot = (x, y) => [hx + (x - hx) * Math.cos(snap) - (y - hy) * Math.sin(snap), hy + (x - hx) * Math.sin(snap) + (y - hy) * Math.cos(snap)];
          part(() => {
            const p = [[29,42],[9,42],[11,36],[24,33],[31,34]].map(q => rot(q[0], q[1]));
            poly(p, GRN);
            // Snapping white teeth along upper jaw
            for (const tx of [13, 17, 21]) {
              const t1 = rot(tx, 42), t2 = rot(tx + 1.5, 44.5), t3 = rot(tx + 3, 42);
              poly([t1, t2, t3], "#fffdf5");
            }
            // Cute bumped wooden eye socket + smiling pupil
            const e = rot(26, 33);
            oval(e[0], e[1], 3.4, 3.2, "#fffcf5");
            oval(e[0] - 0.5, e[1], 1.5, 1.8, "#1a1524");
          });
        });
        // Small playful pull-cord ring at nose
        line(9, 44, 5, 46, "#d9383a", 1);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    mist.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return wooden_clack_crocodile_16bit;
},
function(){
const porcelain_blue_vase_16bit = (() => {
  // 白地に青い唐草の丸い磁器花瓶 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const mist = [];
  const rgbCache = Object.create(null);
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1, OUT = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  OUT = K;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function R(...cols) { return cols.map(rgb); }
  function pick(ramp, l, x, y, d = 0) {
    const t = l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0);
    const i = Math.floor(t);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 3 || yi < 3 || xi > N - 4 || yi > N - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    const col = typeof v === "number" ? v : rgb(v);
    cur[yi * N + xi] = col;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const lim = Math.max(rx, ry) + 1;
    const isArr = Array.isArray(c);
    for (let j = Math.ceil(cy - lim); j <= Math.floor(cy + lim); j++) {
      for (let i = Math.ceil(cx - lim); i <= Math.floor(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.04) continue;
        if (isArr) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const l = clamp(0.18 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * nz));
          px(i, j, pick(c, l, i + ox, j + oy, 0.35));
        } else px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    const o = Math.max(rx, ry) + th + 1;
    for (let j = Math.floor(cy - o); j <= Math.ceil(cy + o); j++) {
      for (let i = Math.floor(cx - o); i <= Math.ceil(cx + o); i++) {
        const d = Math.hypot((i - cx) / rx, (j - cy) / ry);
        const ir = 1 - th / Math.max(rx, ry);
        if (d <= 1.03 && d >= ir) px(i, j, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const isArr = Array.isArray(c);
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isArr) {
            const t = 1 - ((x - minX) / (maxX - minX || 1) * 0.42 + (y - lo) / (hi - lo || 1) * 0.58);
            px(x, y, pick(c, clamp(t), x + ox, y + oy, 0.35));
          } else px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const rm = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isArr = Array.isArray(c);
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isArr) {
          const nw = Math.max(0.5, w);
          const l = clamp(0.48 + (-0.55 * ex - 0.8 * ey) / nw * 0.52);
          px(x, y, pick(c, l, x + ox, y + oy, 0.25));
        } else px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 0.6) / 2, (w - 0.6) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function curve(pts, c, w = 1) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 6; s++) {
        const t = s / 6, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    path(out, c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(fn, edge = K, t = 1) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(2, bx0 - t), x1 = Math.min(N - 3, bx1 + t);
      const y0 = Math.max(2, by0 - t), y1 = Math.min(N - 3, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function sphere(cx, cy, rx, ry, ramp, d = 0.45) {
    return (x, y) => {
      const u = (x - ox - cx) / rx, v = (y - oy - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, clamp(0.14 + 0.88 * Math.max(0, -0.48 * u - 0.56 * v + 0.68 * z)), x, y, d);
    };
  }
  function cylX(x0, x1, ramp, d = 0.35) {
    return (x, y) => {
      const u = ((x - ox) - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((u + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function cylY(y0, y1, ramp, d = 0.35) {
    return (x, y) => {
      const v = ((y - oy) - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((v + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((y - oy) - y0) / (y1 - y0 || 1)), x, y, d);
  }
  function hgrad(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((x - ox) - x0) / (x1 - x0 || 1)), x, y, d);
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, rgb(c || W)]); }
  function star(x, y, r, c) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const ec = rgb(c || "#ffe66d");
    glint(x, y, W);
    for (let k = 1; k <= rr; k++) {
      const col = k === rr ? ec : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, per, c, maxR = 3) {
    const t = ((f - at) % per + per) % per;
    if (t < 8) {
      const r = Math.round([0, 1, 2, 3, 3, 2, 1, 0][t] * maxR / 3);
      if (r > 0) star(x, y, r, c);
    }
  }
  function steam(x, y, h, f, seed, per, col = "#f4f6ff", edge = "#9388b0") {
    const cf = rgb(col), ce = rgb(edge);
    for (let k = 0; k < h; k++) {
      const ph = ((k - f * 12 / per * 1.5 + seed * 5) % 10 + 10) % 10;
      if (ph >= 6.8) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI * 2 / per * 2 + seed) * 1.7) + ox;
      const sy = Math.round(y - k) + oy;
      mist.push([sx, sy, cf, ce]);
      if (k < h - 4 && ph > 1 && ph < 5.5) mist.push([sx + 1, sy, cf, ce]);
    }
  }
  function note(x, y, c) {
    const ec = rgb(c || "#ffcf58");
    const ok = (a, b) => a >= 3 && b >= 3 && a < N - 3 && b < N - 3;
    const pts = [[0,0],[1,0],[0,-1],[1,-1],[1,-2],[1,-3],[1,-4],[2,-4],[3,-3]];
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) {
        post.push([px0 - 1, py0, K], [px0 + 1, py0, K], [px0, py0 - 1, K], [px0, py0 + 1, K]);
      }
    }
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) post.push([px0, py0, ec]);
    }
  }
  function pulse(t, a, b, c, d) { return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = OUT) {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, , ce] = mist[i];
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
      if (!scr[y * N + x - 1]) scr[y * N + x - 1] = ce;
      if (!scr[y * N + x + 1]) scr[y * N + x + 1] = ce;
      if (!scr[(y - 1) * N + x]) scr[(y - 1) * N + x] = ce;
      if (!scr[(y + 1) * N + x]) scr[(y + 1) * N + x] = ce;
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, cf] = mist[i];
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) scr[y * N + x] = cf;
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) scr[y * N + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const PRC = R("#9eb0c9", "#ccd9eb", "#eef4fc", "#ffffff");
        const BLU = R("#162c66", "#234a9e", "#4680d9", "#8ec2ff");
        const glShift = ((f * 1.1) % 36) - 18;
        oval(34, 59, 13, 3, "#3b2c3d");
        part(() => {
          // Slender tall neck, plump round belly, delicate foot base
          for (let y = 10; y <= 58; y++) {
            let rx;
            if (y < 14) rx = 8.5 - (y - 10) * 0.5;
            else if (y < 23) rx = 6.2;
            else if (y < 51) rx = 6.2 + Math.sin((y - 23) / 28 * Math.PI) * 14.5;
            else rx = 9.5 + (y > 55 ? 1.5 : 0);
            for (let x = Math.floor(34 - rx); x <= Math.ceil(34 + rx); x++) {
              const u = (x - 34) / (rx || 1);
              const l = clamp(0.68 - u * 0.34 - Math.abs(u) * 0.14);
              const shine = Math.abs(x - (30 + glShift * 0.6)) < 1.6 && y > 24 && y < 48 ? 0.3 : 0;
              px(x, y, pick(PRC, clamp(l + shine), x, y, 0.18));
            }
          }
          // Cobalt blue collar bands on rim, neck & foot
          line(27, 13, 41, 13, "#234a9e", 2);
          line(28, 22, 40, 22, "#234a9e", 2);
          line(25, 53, 43, 53, "#234a9e", 2);
          // Delicate swirling cobalt arabesque vines & lotus blossoms (staggered)
          curve([[20,39],[26,33],[33,40],[40,32],[47,39]], BLU, 2);
          curve([[21,45],[28,48],[38,42],[46,46]], "#4680d9", 1);
          // Single central cobalt lotus medallion + staggered smaller side buds
          poly([[34,30],[38,36],[34,42],[30,36]], "#234a9e");
          oval(34, 36, 2.2, 2.2, "#8ec2ff");
          px(34, 36, "#ffffff");
          oval(24, 42, 2.3, 2.0, "#234a9e");
          oval(44, 41, 2.3, 2.0, "#234a9e");
          oval(28, 29, 1.8, 1.6, "#4680d9");
          oval(41, 47, 1.8, 1.6, "#4680d9");
          // Dark hollow rim mouth inside lip
          oval(34, 10, 6.2, 1.8, "#2c3a54");
          // Crisp glaze vertical highlight left curve
          line(25, 29, 25, 47, "#ffffff", 2);
        });
        twinkle(f, 12, 24, 30, P, "#e6f6ff", 3);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    mist.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return porcelain_blue_vase_16bit;
},
function(){
const wooden_croquet_mallet_16bit = (() => {
  // 縞模様の木製クロッケー木槌と球 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const mist = [];
  const rgbCache = Object.create(null);
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1, OUT = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  OUT = K;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function R(...cols) { return cols.map(rgb); }
  function pick(ramp, l, x, y, d = 0) {
    const t = l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0);
    const i = Math.floor(t);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 3 || yi < 3 || xi > N - 4 || yi > N - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    const col = typeof v === "number" ? v : rgb(v);
    cur[yi * N + xi] = col;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const lim = Math.max(rx, ry) + 1;
    const isArr = Array.isArray(c);
    for (let j = Math.ceil(cy - lim); j <= Math.floor(cy + lim); j++) {
      for (let i = Math.ceil(cx - lim); i <= Math.floor(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.04) continue;
        if (isArr) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const l = clamp(0.18 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * nz));
          px(i, j, pick(c, l, i + ox, j + oy, 0.35));
        } else px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    const o = Math.max(rx, ry) + th + 1;
    for (let j = Math.floor(cy - o); j <= Math.ceil(cy + o); j++) {
      for (let i = Math.floor(cx - o); i <= Math.ceil(cx + o); i++) {
        const d = Math.hypot((i - cx) / rx, (j - cy) / ry);
        const ir = 1 - th / Math.max(rx, ry);
        if (d <= 1.03 && d >= ir) px(i, j, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const isArr = Array.isArray(c);
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isArr) {
            const t = 1 - ((x - minX) / (maxX - minX || 1) * 0.42 + (y - lo) / (hi - lo || 1) * 0.58);
            px(x, y, pick(c, clamp(t), x + ox, y + oy, 0.35));
          } else px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const rm = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isArr = Array.isArray(c);
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isArr) {
          const nw = Math.max(0.5, w);
          const l = clamp(0.48 + (-0.55 * ex - 0.8 * ey) / nw * 0.52);
          px(x, y, pick(c, l, x + ox, y + oy, 0.25));
        } else px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 0.6) / 2, (w - 0.6) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function curve(pts, c, w = 1) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 6; s++) {
        const t = s / 6, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    path(out, c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(fn, edge = K, t = 1) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(2, bx0 - t), x1 = Math.min(N - 3, bx1 + t);
      const y0 = Math.max(2, by0 - t), y1 = Math.min(N - 3, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function sphere(cx, cy, rx, ry, ramp, d = 0.45) {
    return (x, y) => {
      const u = (x - ox - cx) / rx, v = (y - oy - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, clamp(0.14 + 0.88 * Math.max(0, -0.48 * u - 0.56 * v + 0.68 * z)), x, y, d);
    };
  }
  function cylX(x0, x1, ramp, d = 0.35) {
    return (x, y) => {
      const u = ((x - ox) - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((u + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function cylY(y0, y1, ramp, d = 0.35) {
    return (x, y) => {
      const v = ((y - oy) - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((v + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((y - oy) - y0) / (y1 - y0 || 1)), x, y, d);
  }
  function hgrad(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((x - ox) - x0) / (x1 - x0 || 1)), x, y, d);
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, rgb(c || W)]); }
  function star(x, y, r, c) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const ec = rgb(c || "#ffe66d");
    glint(x, y, W);
    for (let k = 1; k <= rr; k++) {
      const col = k === rr ? ec : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, per, c, maxR = 3) {
    const t = ((f - at) % per + per) % per;
    if (t < 8) {
      const r = Math.round([0, 1, 2, 3, 3, 2, 1, 0][t] * maxR / 3);
      if (r > 0) star(x, y, r, c);
    }
  }
  function steam(x, y, h, f, seed, per, col = "#f4f6ff", edge = "#9388b0") {
    const cf = rgb(col), ce = rgb(edge);
    for (let k = 0; k < h; k++) {
      const ph = ((k - f * 12 / per * 1.5 + seed * 5) % 10 + 10) % 10;
      if (ph >= 6.8) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI * 2 / per * 2 + seed) * 1.7) + ox;
      const sy = Math.round(y - k) + oy;
      mist.push([sx, sy, cf, ce]);
      if (k < h - 4 && ph > 1 && ph < 5.5) mist.push([sx + 1, sy, cf, ce]);
    }
  }
  function note(x, y, c) {
    const ec = rgb(c || "#ffcf58");
    const ok = (a, b) => a >= 3 && b >= 3 && a < N - 3 && b < N - 3;
    const pts = [[0,0],[1,0],[0,-1],[1,-1],[1,-2],[1,-3],[1,-4],[2,-4],[3,-3]];
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) {
        post.push([px0 - 1, py0, K], [px0 + 1, py0, K], [px0, py0 - 1, K], [px0, py0 + 1, K]);
      }
    }
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) post.push([px0, py0, ec]);
    }
  }
  function pulse(t, a, b, c, d) { return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = OUT) {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, , ce] = mist[i];
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
      if (!scr[y * N + x - 1]) scr[y * N + x - 1] = ce;
      if (!scr[y * N + x + 1]) scr[y * N + x + 1] = ce;
      if (!scr[(y - 1) * N + x]) scr[(y - 1) * N + x] = ce;
      if (!scr[(y + 1) * N + x]) scr[(y + 1) * N + x] = ce;
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, cf] = mist[i];
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) scr[y * N + x] = cf;
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) scr[y * N + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const WOD = R("#5e3318", "#9c6234", "#d99d62", "#f5cf93");
        const RED = R("#61101d", "#a8202c", "#e63b3e", "#ff8a75");
        const BLU = R("#1a3878", "#2d67c4", "#65b0f5", "#c4ebff");
        const u = f / P;
        const swing = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) * -0.4 : u < 0.45 ? Math.sin((u - 0.3) / 0.15 * Math.PI) * 0.16 : 0;
        const ballRoll = u >= 0.36 ? Math.sin(Math.min(1, (u - 0.36) / 0.64) * Math.PI) * 10 : 0;
        // Grassy ground base shadow
        oval(32, 55, 20, 3, "#3b2c3d");
        // Blue wooden croquet ball rolling right on hit!
        const bx = Math.round(43 + ballRoll);
        part(() => {
          oval(bx, 49, 6.0, 6.0, sphere(bx - 2, 47, 7, 7, BLU, 0.25));
          const stOff = Math.round(ballRoll * 0.6) % 6 - 3;
          line(bx - 4, 49 + stOff * 0.4, bx + 4, 49 - stOff * 0.4, "#e6f6ff", 1);
          px(bx - 2, 46, "#ffffff");
        });
        // Striped wooden croquet mallet pivoting from upper grip (25, 16)!
        const px0 = 25, py0 = 16;
        const rot = (x, y) => [px0 + (x - px0) * Math.cos(swing) - (y - py0) * Math.sin(swing), py0 + (x - px0) * Math.sin(swing) + (y - py0) * Math.cos(swing)];
        part(() => {
          const s1 = rot(25, 15), s2 = rot(25, 47);
          line(s1[0], s1[1], s2[0], s2[1], WOD, 3);
          const g1 = rot(25, 15), g2 = rot(25, 24);
          line(g1[0], g1[1], g2[0], g2[1], RED, 3.5);
          const m1 = rot(15, 48), m2 = rot(35, 48);
          cap(m1[0], m1[1], m2[0], m2[1], 6.0, 6.0, WOD);
          for (const sx of [19, 31]) {
            const st1 = rot(sx, 42), st2 = rot(sx, 54);
            line(st1[0], st1[1], st2[0], st2[1], RED, 2.5);
          }
          oval(m1[0], m1[1], 2.5, 6.0, "#6e3c1c", swing);
          oval(m2[0], m2[1], 2.5, 6.0, "#f5d493", swing);
        });
        if (u >= 0.34 && u < 0.48) {
          star(38, 49, 4, "#fff29e");
        }
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    mist.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return wooden_croquet_mallet_16bit;
},
function(){
const wooden_castanet_pair_16bit = (() => {
  // 赤い紐で結んだ木製カスタネット 12fps・36コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const mist = [];
  const rgbCache = Object.create(null);
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1, OUT = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  OUT = K;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function R(...cols) { return cols.map(rgb); }
  function pick(ramp, l, x, y, d = 0) {
    const t = l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0);
    const i = Math.floor(t);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 3 || yi < 3 || xi > N - 4 || yi > N - 4) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    const col = typeof v === "number" ? v : rgb(v);
    cur[yi * N + xi] = col;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const lim = Math.max(rx, ry) + 1;
    const isArr = Array.isArray(c);
    for (let j = Math.ceil(cy - lim); j <= Math.floor(cy + lim); j++) {
      for (let i = Math.ceil(cx - lim); i <= Math.floor(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.04) continue;
        if (isArr) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const l = clamp(0.18 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * nz));
          px(i, j, pick(c, l, i + ox, j + oy, 0.35));
        } else px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    const o = Math.max(rx, ry) + th + 1;
    for (let j = Math.floor(cy - o); j <= Math.ceil(cy + o); j++) {
      for (let i = Math.floor(cx - o); i <= Math.ceil(cx + o); i++) {
        const d = Math.hypot((i - cx) / rx, (j - cy) / ry);
        const ir = 1 - th / Math.max(rx, ry);
        if (d <= 1.03 && d >= ir) px(i, j, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const isArr = Array.isArray(c);
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isArr) {
            const t = 1 - ((x - minX) / (maxX - minX || 1) * 0.42 + (y - lo) / (hi - lo || 1) * 0.58);
            px(x, y, pick(c, clamp(t), x + ox, y + oy, 0.35));
          } else px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const rm = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isArr = Array.isArray(c);
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isArr) {
          const nw = Math.max(0.5, w);
          const l = clamp(0.48 + (-0.55 * ex - 0.8 * ey) / nw * 0.52);
          px(x, y, pick(c, l, x + ox, y + oy, 0.25));
        } else px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 0.6) / 2, (w - 0.6) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function curve(pts, c, w = 1) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 6; s++) {
        const t = s / 6, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    path(out, c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(fn, edge = K, t = 1) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(2, bx0 - t), x1 = Math.min(N - 3, bx1 + t);
      const y0 = Math.max(2, by0 - t), y1 = Math.min(N - 3, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function sphere(cx, cy, rx, ry, ramp, d = 0.45) {
    return (x, y) => {
      const u = (x - ox - cx) / rx, v = (y - oy - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, clamp(0.14 + 0.88 * Math.max(0, -0.48 * u - 0.56 * v + 0.68 * z)), x, y, d);
    };
  }
  function cylX(x0, x1, ramp, d = 0.35) {
    return (x, y) => {
      const u = ((x - ox) - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((u + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function cylY(y0, y1, ramp, d = 0.35) {
    return (x, y) => {
      const v = ((y - oy) - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, clamp(Math.cos((v + 0.35) * 1.15) * 0.9 + 0.12), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((y - oy) - y0) / (y1 - y0 || 1)), x, y, d);
  }
  function hgrad(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, clamp(((x - ox) - x0) / (x1 - x0 || 1)), x, y, d);
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, rgb(c || W)]); }
  function star(x, y, r, c) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const ec = rgb(c || "#ffe66d");
    glint(x, y, W);
    for (let k = 1; k <= rr; k++) {
      const col = k === rr ? ec : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, per, c, maxR = 3) {
    const t = ((f - at) % per + per) % per;
    if (t < 8) {
      const r = Math.round([0, 1, 2, 3, 3, 2, 1, 0][t] * maxR / 3);
      if (r > 0) star(x, y, r, c);
    }
  }
  function steam(x, y, h, f, seed, per, col = "#f4f6ff", edge = "#9388b0") {
    const cf = rgb(col), ce = rgb(edge);
    for (let k = 0; k < h; k++) {
      const ph = ((k - f * 12 / per * 1.5 + seed * 5) % 10 + 10) % 10;
      if (ph >= 6.8) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI * 2 / per * 2 + seed) * 1.7) + ox;
      const sy = Math.round(y - k) + oy;
      mist.push([sx, sy, cf, ce]);
      if (k < h - 4 && ph > 1 && ph < 5.5) mist.push([sx + 1, sy, cf, ce]);
    }
  }
  function note(x, y, c) {
    const ec = rgb(c || "#ffcf58");
    const ok = (a, b) => a >= 3 && b >= 3 && a < N - 3 && b < N - 3;
    const pts = [[0,0],[1,0],[0,-1],[1,-1],[1,-2],[1,-3],[1,-4],[2,-4],[3,-3]];
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) {
        post.push([px0 - 1, py0, K], [px0 + 1, py0, K], [px0, py0 - 1, K], [px0, py0 + 1, K]);
      }
    }
    for (const [dx, dy] of pts) {
      const px0 = Math.round(x + dx) + ox, py0 = Math.round(y + dy) + oy;
      if (ok(px0, py0)) post.push([px0, py0, ec]);
    }
  }
  function pulse(t, a, b, c, d) { return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = OUT) {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const i = y * N + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, , ce] = mist[i];
      if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
      if (!scr[y * N + x - 1]) scr[y * N + x - 1] = ce;
      if (!scr[y * N + x + 1]) scr[y * N + x + 1] = ce;
      if (!scr[(y - 1) * N + x]) scr[(y - 1) * N + x] = ce;
      if (!scr[(y + 1) * N + x]) scr[(y + 1) * N + x] = ce;
    }
    for (let i = 0; i < mist.length; i++) {
      const [x, y, cf] = mist[i];
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) scr[y * N + x] = cf;
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) scr[y * N + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 36;
  
  const _draw = (f, P) => {
        const WOD = R("#3d1c10", "#6e341c", "#a35629", "#d4864a", "#f2b879");
        const RED = R("#61101d", "#a8202c", "#e63b3e", "#ff8a75");
        // Playful clapping rhythm twice per 36 frames
        const sf = f % 18;
        const open = sf < 10 ? Math.sin(sf / 10 * Math.PI) * 0.48 : 0;
        // Looping bright crimson finger cord strung neatly from top hinge
        part(() => {
          ring(17, 21, 7.2, 6.2, 2.2, "#f03c42");
          arc(17, 21, 7.2, 6.2, 3.2, 4.8, "#ff9e85", 1);
          line(19, 26, 22, 32, "#e0343a", 2);
        }, "#4f0c18", 1);
        const hx = 22, hy = 35;
        // Lower fixed brown shell
        part(() => {
          oval(37, 41, 16, 9, sphere(33, 39, 17, 10, WOD, 0.3), 0.14);
          // Concave dark inner lip peek
          line(23, 38, 50, 41, "#2a120a", 1);
        });
        // Upper clapping wooden shell opening smoothly!
        const rot = (x, y) => [hx + (x - hx) * Math.cos(-open) - (y - hy) * Math.sin(-open), hy + (x - hx) * Math.sin(-open) + (y - hy) * Math.cos(-open)];
        part(() => {
          const p = rot(37, 34);
          oval(p[0], p[1], 16, 9.5, sphere(p[0] - 4, p[1] - 4, 17, 10, WOD, 0.3), -open - 0.1);
          // Glossy mahogany polish highlight
          const h = rot(31, 29);
          arc(h[0], h[1], 8, 4.5, 3.1, 4.8, "#f7cfa0", 2);
          // Tiny red hinge cord knot dots on shell ear
          const k = rot(23, 33);
          oval(k[0], k[1], 2.2, 2.2, RED);
        });
        // Bright red music notes popping out upon clack!
        if (sf >= 9 && sf < 17) {
          note(51, 26 - (sf - 9), "#ff5c6b");
          note(44, 18 - (sf - 9), "#ffd452");
        }
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    mist.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return wooden_castanet_pair_16bit;
},
function(){
const pressed_autumn_leaf_sheet_16bit = (() => {
  // 押し花にした紅葉の和紙シート 12fps・48コマ
  const N = 68;
  const P = {
    K: "#251728",
    W: "#fffdf6",
    P0: "#c4ab8a", P1: "#dac4a3", P2: "#ebd9bd", P3: "#f5e8d1", P4: "#fcf4e4",
    F0: "#b89c78", F1: "#e6d2b1", F2: "#fffaf0",
    SH: "#a3876c",
    R0: "#4a121f", R1: "#7f1928", R2: "#b4282b", R3: "#da4732", R4: "#f27441", R5: "#ffa360",
    G0: "#633c0f", G1: "#9e6214", G2: "#ce8e1a", G3: "#ebb92d", G4: "#fae062", G5: "#fff4a8",
    B0: "#542a1b", B1: "#7d4026",
    V0: "#8c3b20", V1: "#d65d38"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const PAPER = [C.P0, C.P1, C.P2, C.P3, C.P4];
  const MAPLE = [C.R1, C.R2, C.R3, C.R4, C.R5];
  const GINKGO = [C.G1, C.G2, C.G3, C.G4, C.G5];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + b * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function deckle(u, s) {
    return Math.sin(u * 13 + s) * 0.75 + Math.cos(u * 29 + s * 1.7) * 0.4;
  }

  function warp(u, v, ph) {
    const sway = Math.sin(ph) * 2.1;
    const ripple = Math.sin(ph - 0.8 + u * 2.2) * 1.1;
    const corner = Math.max(0, u - 0.25) * Math.max(0, v - 0.2);
    const curl = Math.max(0, (u - 0.52) * (0.45 - v));
    // Slight tilted sheet centered around (34,34)
    const bx = 13 + u * 41 - v * 3.2;
    const by = 12 + v * 42 + u * 1.8;
    const dx = sway * v * 0.9 + Math.sin(ph + v * 2.6) * 0.65 * (0.2 + u);
    const dy = ripple * (0.2 + u) * 0.65 - curl * (2.6 + Math.sin(ph) * 1.8) - corner * (1.5 + Math.cos(ph) * 1.3);
    return [bx + dx, by + dy];
  }

  function drawMaple(cx, cy, sc, ang, ph) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (lx, ly) => {
      const rx = lx * sc, ry = ly * sc;
      const sx = cx + rx * ca - ry * sa;
      const sy = cy + rx * sa + ry * ca;
      return warp((sx - 13) / 41, (sy - 12) / 42, ph);
    };
    const lobes = [
      [0, -14.2], [2.7, -5.6], [9.4, -10.8], [5.4, -2.8],
      [12.8, -2.2], [5.8, 1.5], [9.6, 7.2], [3.2, 4.4],
      [0.8, 7.8], [-0.8, 7.8], [-3.2, 4.4], [-9.6, 7.2],
      [-5.8, 1.5], [-12.8, -2.2], [-5.4, -2.8], [-9.4, -10.8], [-2.7, -5.6]
    ];
    const pts = lobes.map(([x, y]) => T(x, y));
    part(() => {
      const stem0 = T(0, 6.5), stem1 = T(-1.5, 13.5);
      seg(stem0[0], stem0[1], stem1[0], stem1[1], C.R0, 1);
      poly(pts, (x, y) => {
        const d = ((x - cx) * -0.55 + (y - cy) * -0.65) / (15 * sc);
        const l = 0.58 + d * 0.48 + Math.sin(x * 0.55 + y * 0.38) * 0.04;
        return pick(MAPLE, l, x, y, 0.45);
      });
      const o = T(0, 3.2);
      for (const [vx, vy] of [[0, -11.5], [7.2, -8.5], [10.2, -1.8], [7.2, 5.2], [-7.2, -8.5], [-10.2, -1.8], [-7.2, 5.2]]) {
        const e = T(vx, vy);
        seg(o[0], o[1], e[0], e[1], C.R0, 1);
      }
      const hi = T(-3.0, -5.2), hi2 = T(0.2, -10.5);
      px(hi[0], hi[1], C.R5); px(hi[0] + 1, hi[1] + 1, C.R5);
      px(hi2[0], hi2[1], C.R5); px(hi2[0] - 1, hi2[1] + 1, C.R4);
    }, C.R0, 1);
  }

  function drawGinkgo(cx, cy, sc, ang, ph) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (lx, ly) => {
      const rx = lx * sc, ry = ly * sc;
      const sx = cx + rx * ca - ry * sa;
      const sy = cy + rx * sa + ry * ca;
      return warp((sx - 13) / 41, (sy - 12) / 42, ph);
    };
    const pts = [T(0, 5.5)];
    for (let i = 0; i <= 16; i++) {
      const a = -Math.PI * 0.88 + (i / 16) * Math.PI * 0.76;
      const notch = Math.abs(i - 8) === 0 ? -3.4 : Math.abs(i - 8) === 1 ? -1.1 : 0;
      const wave = Math.sin(i * 1.9) * 0.65;
      const r = 12.6 + notch + wave;
      pts.push(T(Math.cos(a) * r, Math.sin(a) * r + 4.5));
    }
    part(() => {
      const s0 = T(0, 4.5), s1 = T(0.8, 12.2);
      seg(s0[0], s0[1], s1[0], s1[1], C.G0, 1);
      poly(pts, (x, y) => {
        const l = 0.62 - ((y - (cy - 4)) / (18 * sc)) * 0.55 - ((x - cx) / (26 * sc)) * 0.18;
        return pick(GINKGO, l, x, y, 0.45);
      });
      const o = T(0, 4.5);
      for (let i = -4; i <= 4; i++) {
        if (i === 0) continue;
        const a = -Math.PI * 0.5 + i * 0.22;
        const e = T(Math.cos(a) * 10.6, Math.sin(a) * 10.6 + 4.5);
        seg(o[0], o[1], e[0], e[1], C.G1, 1);
      }
      const hi = T(-4.2, -3.5);
      px(hi[0], hi[1], C.W); px(hi[0] + 1, hi[1] - 1, C.G5);
    }, C.G0, 1);
  }

  function drawSmallLeaf(cx, cy, ang, ramp, edge, ph) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (lx, ly) => warp((cx + lx * ca - ly * sa - 13) / 41, (cy + lx * sa + ly * ca - 12) / 42, ph);
    const pts = [T(0, -5), T(3.2, -2), T(2.6, 2.2), T(0, 5), T(-2.6, 2.2), T(-3.2, -2)];
    part(() => {
      poly(pts, (x, y) => pick(ramp, 0.65 - (y - cy) * 0.08, x, y, 0.3));
      const a = T(0, -3.5), b = T(0, 4);
      seg(a[0], a[1], b[0], b[1], edge, 1);
    }, edge, 1);
  }

  const fibers = [
    [0.14, 0.12, 0.29, 0.21, C.F0], [0.68, 0.14, 0.84, 0.19, C.F0],
    [0.12, 0.78, 0.32, 0.86, C.F0], [0.76, 0.71, 0.90, 0.83, C.F0],
    [0.52, 0.09, 0.63, 0.17, C.F1], [0.16, 0.51, 0.26, 0.63, C.F1],
    [0.39, 0.85, 0.56, 0.91, C.F1], [0.80, 0.36, 0.91, 0.45, C.F0],
    [0.24, 0.29, 0.35, 0.34, C.F2], [0.55, 0.66, 0.66, 0.73, C.F2]
  ];

  function drawSheet(f) {
    const ph = (f / 48) * Math.PI * 2;
    const grid = [];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const p = warp(u, 0, ph);
      grid.push([p[0], p[1] + deckle(u, 0.4)]);
    }
    for (let i = 1; i <= steps; i++) {
      const v = i / steps;
      const p = warp(1, v, ph);
      grid.push([p[0] + deckle(v, 2.1), p[1]]);
    }
    for (let i = steps - 1; i >= 0; i--) {
      const u = i / steps;
      const p = warp(u, 1, ph);
      grid.push([p[0], p[1] + deckle(u, 4.3)]);
    }
    for (let i = steps - 1; i > 0; i--) {
      const v = i / steps;
      const p = warp(0, v, ph);
      grid.push([p[0] + deckle(v, 5.7), p[1]]);
    }

    // Soft cast shadow edge underneath bottom-right corner
    part(() => {
      const sh = grid.map(([x, y]) => [x + 1, y + 2]);
      poly(sh, () => C.SH);
    }, C.K, 1);

    // Main handmade washi sheet
    part(() => {
      poly(grid, (x, y) => {
        const wave = Math.sin(x * 0.22 - y * 0.14 + ph) * 0.14;
        const corner = Math.max(0, (x - 36) / 20) * Math.max(0, (y - 36) / 20);
        const l = 0.76 - ((x - 14) / 48) * 0.22 - ((y - 12) / 50) * 0.24 + wave - corner * 0.25;
        return pick(PAPER, l, x, y, 0.55);
      });
      // Deckle inner highlight on top/left
      for (let i = 1; i < 12; i++) {
        const a = warp(i / 14, 0.04, ph);
        px(a[0], a[1], C.W);
      }
      for (let i = 1; i < 12; i++) {
        const a = warp(0.04, i / 14, ph);
        px(a[0], a[1], C.W);
      }
      // Subtle translucent back fiber flecks
      for (const [u0, v0, u1, v1, col] of fibers) {
        const p0 = warp(u0, v0, ph), p1 = warp(u1, v1, ph);
        seg(p0[0], p0[1], p1[0], p1[1], col, 1);
      }
      // Gold leaf flecks sprinkled into washi
      for (const [u, v] of [[0.19, 0.22], [0.76, 0.26], [0.24, 0.72], [0.68, 0.79], [0.81, 0.55], [0.46, 0.18]]) {
        const p = warp(u, v, ph);
        px(p[0], p[1], C.G4); px(p[0] + 1, p[1], C.G2);
      }
      // Top-right corner curl underside crease
      const c0 = warp(0.75, 0.03, ph), c1 = warp(0.96, 0.25, ph);
      seg(c0[0], c0[1] + 2, c1[0] - 2, c1[1], C.P1, 1);
    }, C.K, 1);

    // Pressed autumn leaves sandwiched inside the washi
    drawSmallLeaf(46, 22, 0.72, [C.V0, C.R3, C.R4, C.R5], C.R0, ph);
    drawGinkgo(41, 39, 0.96, 0.44, ph);
    drawMaple(27, 29, 1.06, -0.34, ph);

    // Delicate thin washi fiber threads layered lightly OVER the pressed leaves
    for (const [u0, v0, u1, v1] of [[0.22, 0.37, 0.41, 0.42], [0.51, 0.52, 0.67, 0.48], [0.34, 0.23, 0.47, 0.27]]) {
      const p0 = warp(u0, v0, ph), p1 = warp(u1, v1, ph);
      seg(p0[0], p0[1], p1[0], p1[1], C.P4, 1);
    }

    // Subtle curled paper flap highlight at bottom-right corner
    const flap = [warp(0.79, 0.99, ph), warp(0.99, 0.78, ph), warp(0.95, 0.95, ph)];
    part(() => {
      poly(flap, () => C.P0);
      const t0 = warp(0.82, 0.96, ph), t1 = warp(0.96, 0.82, ph);
      seg(t0[0], t0[1], t1[0], t1[1], C.W, 1);
    }, C.B0, 1);

    // Delicate breeze sparkle near moving corner
    const sk = (f + 4) % 48;
    if (sk < 10) {
      const sp = warp(0.92, 0.16, ph);
      const sx = Math.round(sp[0] + 1), sy = Math.round(sp[1] - 2);
      const r = [0, 1, 2, 2, 1, 1, 2, 1, 0, 0][sk];
      if (r > 0) {
        px(sx, sy, C.W);
        for (let i = 1; i <= r; i++) {
          px(sx - i, sy, i === r ? C.G4 : C.W); px(sx + i, sy, i === r ? C.G4 : C.W);
          px(sx, sy - i, i === r ? C.G4 : C.W); px(sx, sy + i, i === r ? C.G4 : C.W);
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawSheet(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pressed_autumn_leaf_sheet_16bit;
},
function(){
const wooden_garlic_press_16bit = (() => {
  // 木製すりこぎと小さな薬味鉢 12fps・36コマ
  const N = 68;
  const P = {
    K: "#251728",
    W: "#fffdf4",
    C0: "#472119", C1: "#6b3222", C2: "#91482c", C3: "#b8643c", C4: "#d68454", C5: "#eba878",
    I0: "#5b3b24", I1: "#7f5434", I2: "#a67144", I3: "#c9925a", I4: "#e0b07a",
    G0: "#6a4224", G1: "#a66c33", G2: "#d8a048", G3: "#f0c86d", G4: "#fce8a4",
    S0: "#825420", S1: "#b98034", S2: "#e0aa4f", S3: "#f7d47c", S4: "#fff1bd",
    W0: "#7a4a24", W1: "#a36732", W2: "#cc8c4b", W3: "#e4b26e", W4: "#f5d398", W5: "#fff0cb",
    HR: "#5c8c38", HL: "#8dc252"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CLAY = [C.C0, C.C1, C.C2, C.C3, C.C4, C.C5];
  const WOOD = [C.W0, C.W1, C.W2, C.W3, C.W4, C.W5];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, fn(x, y, u, v, d));
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) px(x, y, fn(x, y, t, ex / w, ey / w, d));
      }
    }
  }

  function drawScene(f) {
    const a = (f / 36) * Math.PI * 2;
    const cx = 34, cy = 37;
    // Grounding soft contact base rim
    part(() => {
      oval(cx, 57.2, 13.5, 3.2, () => C.C0);
    }, C.K, 1);

    // Outer terracotta mortar (suribachi) body
    part(() => {
      for (let y = 32; y <= 57; y++) {
        const t = (y - 32) / 25;
        const rx = 25 * Math.pow(1 - t * 0.56, 0.72) + Math.sin(t * Math.PI) * 1.6;
        for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
          const u = (x - cx) / rx;
          const rib = Math.sin(y * 1.35) > 0.4 ? -0.08 : 0.04;
          const l = 0.52 - u * 0.46 - t * 0.25 + rib + (t < 0.14 ? 0.18 : 0);
          px(x, y, pick(CLAY, l, x, y, 0.45));
        }
      }
      // Subtle lower glazed foot ring
      for (let x = cx - 12; x <= cx + 12; x++) {
        px(x, 54, C.C1); px(x, 55, x < cx ? C.C3 : C.C1); px(x, 56, C.C0);
      }
      // Thick unglazed clay outer lip
      oval(cx, 33, 25, 11.4, (x, y, u, v) => {
        const l = 0.62 - u * 0.35 - v * 0.22;
        return pick(CLAY, l, x, y, 0.3);
      });
      // Highlight rim arc on upper-left edge
      for (let i = 0; i < 24; i++) {
        const th = Math.PI + i * 0.095;
        px(cx + Math.cos(th) * 23.5, 32.5 + Math.sin(th) * 10.2, i < 14 ? C.C5 : C.C4);
      }
      // Small clay pouring spout notch on right lip
      oval(cx + 22, 32, 4.2, 2.8, (x, y, u, v) => v < 0 ? C.C4 : C.C2);
    }, C.K, 1);

    // Ridged inner grinding bowl (kushi-me grooves!)
    part(() => {
      oval(cx, 33, 21.3, 9.1, (x, y, u, v, d) => {
        const ang = Math.atan2(v, u);
        const groove = Math.sin(ang * 20) > 0.28 ? -1 : Math.sin(ang * 20) < -0.55 ? 1 : 0;
        const baseL = 0.44 + u * 0.24 + v * 0.24 - (1 - d) * 0.14;
        if (groove < 0 && d > 0.16) return baseL > 0.5 ? C.I1 : C.I0;
        if (groove > 0 && d > 0.22) return C.I4;
        return pick([C.I0, C.I1, C.I2, C.I3, C.I4], baseL, x, y, 0.25);
      });
      // Warm rim bevel highlight along lower inner front wall
      for (let i = 0; i < 28; i++) {
        const th = 0.18 + i * 0.095;
        px(cx + Math.cos(th) * 20.6, 33 + Math.sin(th) * 8.6, C.I4);
      }
    }, C.C0, 1);

    // Fragrant ground spice / toasted sesame pile inside bowl
    const tipX = cx + Math.cos(a) * 6.8;
    const tipY = 33.4 + Math.sin(a) * 3.1;
    part(() => {
      oval(cx, 34.4, 12.2, 4.6, (x, y, u, v, d) => {
        const wave = Math.sin(x * 1.1 + y * 1.7 + Math.sin(a) * 1.2) * 0.12;
        return pick([C.G0, C.G1, C.G2, C.G3, C.G4], 0.56 - u * 0.2 - v * 0.3 - d * 0.25 + wave, x, y, 0.55);
      });
      // Tiny sesame seeds & herb flecks gently pushed away from pestle tip
      for (let i = 0; i < 16; i++) {
        const sa = i * 2.3999 + Math.sin(a + i) * 0.22;
        const sr = 2.6 + (i % 5) * 1.85;
        let sx = cx + Math.cos(sa) * sr;
        let sy = 34.4 + Math.sin(sa) * sr * 0.38;
        const dx = sx - tipX, dy = sy - tipY;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 4.8) { sx += dx / dist * 2.2; sy += dy / dist * 0.9; }
        px(sx, sy, i % 5 === 0 ? C.HR : i % 3 === 0 ? C.S4 : i % 2 === 0 ? C.S3 : C.S1);
      }
    }, C.I0, 1);

    // Wooden pestle (surikogi) circling smoothly in grinding orbit
    const topX = cx + 6 + Math.cos(a + 0.18) * 11.2;
    const topY = 10.5 + Math.sin(a + 0.18) * 2.4;
    part(() => {
      cap(topX, topY, tipX, tipY, 3.0, 5.2, (x, y, t, nx, ny) => {
        // Wood grain lengthwise + cylindrical shading from upper-left
        const grain = Math.sin((nx * 5.2 + t * 2.1)) * 0.08;
        const l = 0.58 - nx * 0.44 - ny * 0.25 + grain - t * 0.1;
        if (t > 0.87) {
          // Ground spice dusting clinging to rounded tip
          return l < 0.35 ? C.G1 : C.G2;
        }
        return pick(WOOD, l, x, y, 0.35);
      });
      // Top flat chamfered end of wooden pestle
      oval(topX, topY, 2.7, 1.8, (x, y, u, v) => v < -0.2 ? C.W5 : C.W3);
      // Bark / turned ring detail near grip
      seg(topX + (tipX - topX) * 0.24 - 2.6, topY + (tipY - topY) * 0.24,
          topX + (tipX - topX) * 0.24 + 2.6, topY + (tipY - topY) * 0.24, C.W1);
      // Crisp bright wood highlight line along left shaft edge
      seg(topX + (tipX - topX) * 0.08 - 1.5, topY + (tipY - topY) * 0.08,
          topX + (tipX - topX) * 0.72 - 2.3, topY + (tipY - topY) * 0.72, C.W5);
    }, C.K, 1);

    // Floating fragrant spice motes dancing up as pestle grinds
    for (let i = 0; i < 4; i++) {
      const k = (f + i * 9) % 36;
      const t = k / 36;
      const mx = cx - 10 + i * 7 + Math.sin(t * Math.PI * 2 + i) * 2.2;
      const my = 29 - t * 14;
      if (t < 0.78) {
        const col = i === 2 ? C.HL : (t < 0.4 ? C.S4 : C.S3);
        px(mx, my, col);
        if (t < 0.35 && i % 2 === 0) px(mx + 1, my, C.S2);
      }
    }
    // Two hopping tiny golden grains near the pestle rim contact
    const hop = Math.abs(Math.sin(a * 2));
    px(tipX + 4.8, 30.8 - hop * 2.4, C.S4);
    px(tipX - 5.2, 31.2 - Math.abs(Math.cos(a * 2)) * 1.9, C.S3);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 36) + 36) % 36);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_garlic_press_16bit;
},
function(){
const starlight_ribbon_trail_16bit = (() => {
  // 星屑を纏う蒼いリボン軌跡 12fps・48コマ
  const N = 68;
  const P = {
    K: "#1b1c3a",
    W: "#ffffff",
    B0: "#173170", B1: "#1f54ab", B2: "#2884de", B3: "#48baff", B4: "#8ce2ff", B5: "#d1f5ff",
    V0: "#2e2e78", V1: "#5050bd",
    G0: "#9c6218", G1: "#e3a62b", G2: "#ffdc5c", G3: "#fff3a8",
    S0: "#78cfff", S1: "#c7f0ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const BACK_RAMP = [C.V0, C.B0, C.V1, C.B1];
  const FRONT_RAMP = [C.B1, C.B2, C.B3, C.B4, C.B5, C.W];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l, x, y, d = 0.3) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function star(x, y, r, col, rim) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    part(() => {
      px(x, y, C.W);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? col : C.W;
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      if (r >= 3) {
        px(x - 1, y - 1, C.W); px(x + 1, y - 1, C.W); px(x - 1, y + 1, C.W); px(x + 1, y + 1, C.W);
      }
    }, rim, 1);
  }

  // Graceful sweeping diagonal S-curve silk ribbon with tapered pointed ends!
  function curve(t, ph) {
    const bx = 13 + t * 42;
    const by = 52 - t * 36;
    const env = Math.pow(Math.sin(t * Math.PI), 0.78);
    // Gentle perpendicular S-wave (swings gracefully without making sharp pipe bends)
    const wave = Math.sin(t * Math.PI * 2.0 + 0.15) * 9.0 + Math.sin(ph - t * 6.283) * 1.45 * env;
    const x = bx - 0.65 * wave;
    const y = by - 0.76 * wave;
    // Taper delicately to crisp silky points at t=0 and t=1
    const taper = Math.pow(Math.sin(t * Math.PI), 0.92);
    const twist = 0.72 + 0.28 * Math.sin(t * Math.PI * 2.0 + 1.1);
    const w = 0.45 + 4.9 * taper * twist;
    return [x, y, w];
  }

  function drawRibbonSlice(t0, t1, ph, isFront) {
    const steps = 110;
    const dt = (t1 - t0) / steps;
    for (let i = 0; i <= steps; i++) {
      const t = t0 + i * dt;
      const [x, y, w] = curve(t, ph);
      const [x2, y2] = curve(Math.min(1, t + 0.01), ph);
      const dx = x2 - x, dy = y2 - y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const r = Math.ceil(w + 1);
      for (let s = -r; s <= r; s += 0.5) {
        if (Math.abs(s) > w) continue;
        const pxX = Math.round(x + nx * s), pxY = Math.round(y + ny * s);
        const u = s / (w || 1);
        const pulse = Math.pow(Math.max(0, Math.sin(t * 8 - ph * 2)), 4) * 0.28;
        if (isFront) {
          const edge = 1 - Math.abs(u) * 0.72;
          const sheen = Math.exp(-Math.pow((u + 0.25) * 3.0, 2)) * 0.42;
          const l = edge * 0.62 + sheen + pulse;
          px(pxX, pxY, pick(FRONT_RAMP, l, pxX, pxY, 0.26));
        } else {
          const l = (1 - Math.abs(u) * 0.65) * 0.78 + pulse * 0.4;
          px(pxX, pxY, pick(BACK_RAMP, l, pxX, pxY, 0.28));
        }
      }
    }
  }

  const dustSeeds = [
    [0.14, -4, -6, 0, true], [0.24, 5, 7, 6, false], [0.34, -7, -4, 12, true],
    [0.44, 6, 6, 18, false], [0.54, -6, 7, 24, true], [0.64, 6, -6, 30, false],
    [0.74, -6, -6, 36, true], [0.84, 4, 7, 42, false], [0.29, 3, 7, 9, false],
    [0.59, -4, -7, 21, true], [0.86, -5, 5, 3, true], [0.48, 4, -7, 15, false]
  ];

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;

    // Slender companion luminous sky-blue ribbonlet trailing behind
    part(() => {
      for (let i = 0; i <= 85; i++) {
        const t = 0.08 + i * 0.0098;
        const [x, y] = curve(t, ph - 0.55);
        const ex = x + 3.2, ey = y + 4.4;
        px(ex, ey, i % 3 === 0 ? C.B4 : C.B2);
        if (i % 5 === 0 && t > 0.2 && t < 0.82) px(ex, ey + 1, C.B1);
      }
    }, C.B0, 1);

    // Back inner fold shadow curve under middle twist
    part(() => {
      drawRibbonSlice(0.32, 0.62, ph, false);
    }, C.K, 1);

    // Main bright sweeping S-curve sky-blue silk ribbon
    part(() => {
      drawRibbonSlice(0.0, 0.36, ph, true);
      drawRibbonSlice(0.56, 1.0, ph, true);
      for (let i = 0; i <= 85; i++) {
        const t = i / 85;
        if (t > 0.35 && t < 0.57 || t < 0.06 || t > 0.94) continue;
        const [x, y] = curve(t, ph);
        const wave = Math.sin(t * 10 - ph * 2);
        if (wave > -0.25) px(x - 0.4, y - 0.7, wave > 0.5 ? C.W : C.B5);
      }
    }, C.K, 1);

    // Crisp overlapping front S-turn segment bridging center fold
    part(() => {
      drawRibbonSlice(0.34, 0.58, ph, true);
      for (let i = 0; i <= 24; i++) {
        const t = 0.35 + (i / 24) * 0.22;
        const [x, y] = curve(t, ph);
        px(x - 0.4, y - 0.7, i > 6 && i < 18 ? C.W : C.B5);
      }
    }, C.K, 1);

    // Sparkling white & golden stardust stars drifting smoothly from ribbon
    for (let i = 0; i < dustSeeds.length; i++) {
      const [bt, ox, oy, delay, isGold] = dustSeeds[i];
      const age = ((f - delay) % 48 + 48) % 48;
      const u = age / 48;
      const [bx, by] = curve(bt, ph);
      const sx = bx + ox * (0.45 + u * 0.68);
      const sy = by + oy * 0.48 + u * 5.0 - Math.sin(u * Math.PI) * 2.0;
      const size = u < 0.14 ? 1 : u < 0.34 ? 3 : u < 0.56 ? 2 : u < 0.76 ? 1 : 0;
      if (size > 0 && sx >= 9 && sx <= N - 10 && sy >= 9 && sy <= N - 10) {
        star(sx, sy, size, isGold ? C.G2 : C.S1, isGold ? C.G0 : C.B0);
      } else if (u >= 0.76 && u < 0.9 && sx >= 9 && sx <= N - 10 && sy >= 9 && sy <= N - 10) {
        px(sx, sy, isGold ? C.G3 : C.W);
      }
    }

    // Hero twinkling white & golden stars framing the graceful S-bends
    const pulseA = [2, 3, 4, 3, 2, 1, 1, 2, 2, 3, 2, 1][Math.floor((f % 48) / 4)];
    const pulseB = [3, 2, 1, 1, 2, 3, 4, 3, 2, 1, 2, 3][Math.floor((f % 48) / 4)];
    const [p1x, p1y] = curve(0.24, ph);
    const [p2x, p2y] = curve(0.76, ph);
    star(p1x + 7, p1y + 9, pulseA, C.G2, C.G0);
    star(p2x - 7, p2y - 6, pulseB, C.B4, C.K);
    const [tx, ty] = curve(0.96, ph);
    star(tx, ty, 2 + (Math.sin(ph * 2) > 0 ? 1 : 0), C.G3, C.G0);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starlight_ribbon_trail_16bit;
},
function(){
const level_up_chevron_badge_16bit = (() => {
  // 三連矢印が昇るレベルアップUI 12fps・36コマ
  const N = 68;
  const P = {
    K: "#251728",
    W: "#ffffff",
    G0: "#592814", G1: "#944914", G2: "#c97914", G3: "#e8a81e", G4: "#f9d238", G5: "#fff078",
    Y0: "#fff8bd",
    R0: "#f08c2b"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const GOLD = [C.G0, C.G1, C.G2, C.G3, C.G4, C.G5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function star(x, y, r, rayCol) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    part(() => {
      px(x, y, C.W);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? rayCol : C.W;
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      if (r >= 3) {
        const d = Math.floor(r * 0.56);
        for (let i = 1; i <= d; i++) {
          const c = i === d ? rayCol : C.Y0;
          px(x - i, y - i, c); px(x + i, y - i, c); px(x - i, y + i, c); px(x + i, y + i, c);
        }
        px(x - 1, y, C.W); px(x + 1, y, C.W); px(x, y - 1, C.W); px(x, y + 1, C.W);
      }
    }, C.G1, 1);
  }

  function chevron(cx, tipY, halfW, thick, bevel, glowAmt) {
    const drop = 9.8;
    // Compact extruded 3D underside edge for crisp metallic depth with visible air gap between arrows
    const under = [
      [cx, tipY + thick + 1],
      [cx + halfW - 1, tipY + drop + thick + 1],
      [cx + halfW - 1, tipY + drop + thick + 2.8],
      [cx, tipY + thick + 2.8],
      [cx - halfW + 1, tipY + drop + thick + 2.8],
      [cx - halfW + 1, tipY + drop + thick + 1]
    ];
    part(() => {
      poly(under, (x) => (x < cx ? C.G1 : C.G0));
    }, C.K, 1);

    // Main beveled golden chevron face
    const pts = [
      [cx, tipY],
      [cx + halfW, tipY + drop],
      [cx + halfW - 1, tipY + drop + thick],
      [cx, tipY + thick],
      [cx - halfW + 1, tipY + drop + thick],
      [cx - halfW, tipY + drop]
    ];
    part(() => {
      poly(pts, (x, y) => {
        const relY = y - tipY - Math.abs(x - cx) * (drop / halfW);
        const topEdge = relY < bevel;
        const botEdge = relY > thick - 1.8;
        const leftWing = x <= cx;
        let idx = leftWing ? 4 : 3;
        if (topEdge) idx = leftWing ? 5 : 4;
        if (botEdge) idx = leftWing ? 2 : 1;
        if (glowAmt > 0.25) {
          idx += glowAmt > 0.7 ? 3 : glowAmt > 0.42 ? 2 : 1;
        }
        if (glowAmt > 0.85 && relY >= 1 && relY <= thick - 1.5) return C.W;
        if (glowAmt > 0.58 && relY >= 0 && relY <= thick - 1) return C.Y0;
        return GOLD[idx < 0 ? 0 : idx > 5 ? 5 : idx];
      });
      seg(cx - 1, tipY + 1, cx - halfW + 2, tipY + drop + 1, glowAmt > 0.5 ? C.W : C.Y0);
      seg(cx, tipY + 1, cx + halfW - 3, tipY + drop + 1, glowAmt > 0.35 ? C.Y0 : C.G5);
      seg(cx, tipY + 1, cx, tipY + thick - 1, glowAmt > 0.7 ? C.Y0 : C.G2);
    }, C.K, 1);
  }

  function drawScene(f) {
    // Light wave sweeps bottom -> mid -> top -> apex starburst pop!
    const sweep = f / 26;
    const glowAt = (center) => Math.max(0, 1 - Math.abs(sweep - center) / 0.28);
    const lift = Math.round(Math.sin((f / 36) * Math.PI * 2) * 0.75);

    // Three cleanly separated stacked upward golden chevrons (y union strictly inside ~8..59!)
    chevron(34, 42 + lift, 17, 5.2, 1.8, glowAt(0.18));
    chevron(34, 30 + lift, 18.5, 5.4, 1.9, glowAt(0.45));
    chevron(34, 18 + lift, 20, 5.6, 2.0, glowAt(0.72));

    // Tiny ascending speed motes flanking the stack (stay cleanly inside x=11..57, y=12..56)
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const t = ((f + i * 9) % 36) / 36;
      const mx = 34 + side * (21 + (i >= 2 ? 2 : 0));
      const my = 54 - t * 34;
      if (t > 0.08 && t < 0.88) {
        px(mx, my, t > 0.45 ? C.G5 : C.R0);
        px(mx, my + 1, C.G3);
      }
    }

    // Dazzling apex starburst at y=13, capped cleanly at r=5 so total height stays ~50-53px (78% occ!)
    const burst = f >= 18 && f <= 33 ? f - 18 : -1;
    if (burst >= 0) {
      const sizes = [1, 3, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 0, 0, 0];
      star(34, 13 + lift, sizes[burst], burst < 6 ? C.G4 : C.R0);
      if (burst >= 2 && burst <= 10) {
        const d = burst - 1;
        px(34 - 7 - d * 0.5, 14 + lift - d * 0.2, burst < 6 ? C.W : C.G4);
        px(34 + 7 + d * 0.5, 14 + lift - d * 0.2, burst < 6 ? C.W : C.G4);
      }
    } else {
      const id = [1, 2, 1, 0, 0, 1][Math.floor(f / 3) % 6];
      if (id > 0) star(34, 14 + lift, id, C.G5);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 36) + 36) % 36);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return level_up_chevron_badge_16bit;
},
function(){
const wooden_ice_sailboat_16bit = (() => {
  // 氷上を滑る赤い帆のアイスボート 12fps・36コマ（右向き滑走）
  const N = 68;
  const P = {
    K: "#251728",
    W: "#ffffff",
    R0: "#541323", R1: "#8a1b2b", R2: "#bd2a33", R3: "#df483f", R4: "#f5765c",
    CR: "#f5ead4",
    M0: "#3e1d15", M1: "#6b3220", M2: "#984d2a", M3: "#c4713a", M4: "#e59d5c",
    S0: "#485970", S1: "#728aa8", S2: "#a4bed9", S3: "#d4e6f7", S4: "#f0f7ff",
    I0: "#85b9db", I1: "#b8e0f5", I2: "#e3f5ff",
    B0: "#a87028", B1: "#e6b34a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const SAIL = [C.R0, C.R1, C.R2, C.R3, C.R4];
  const WOOD = [C.M0, C.M1, C.M2, C.M3, C.M4];
  const STEEL = [C.S0, C.S1, C.S2, C.S3, C.S4];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.4) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x, y + 1, c); }
    }
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }

  function drawScene(f) {
    const a = (f / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(a * 2) * 0.65);
    const billow = Math.sin(a * 2) * 1.3;
    const baseY = 55;

    // Back skate runner peeking further behind fuselage
    part(() => {
      seg(36, 49 + bob, 37, 54 + bob, C.S1, 1);
      poly([[29, 53 + bob], [48, 53 + bob], [50, 51 + bob], [47, 55 + bob], [29, 55 + bob]],
           (x, y) => y <= 53 + bob ? C.S2 : C.S0);
    }, C.K, 1);

    // Rigging stay cables behind sail
    seg(34, 10 + bob, 56, 44 + bob, C.S1);
    seg(34, 10 + bob, 14, 43 + bob, C.S1);

    // Small rear ice spray plumes kicked up cleanly behind blades
    part(() => {
      for (let i = 0; i < 4; i++) {
        const t = ((f + i * 9) % 36) / 36;
        const sx = 24 - t * 15;
        const sy = 54 - Math.sin(t * Math.PI) * (2.6 + (i % 2) * 2.1);
        const r = t < 0.25 ? 2.4 : t < 0.6 ? 2.0 : 1.2;
        if (sx >= 6) {
          oval(sx, sy, r + 0.6, r * 0.85, i % 2 === 0 ? C.W : C.I2);
          px(sx, sy + 1, C.I1);
        }
      }
    }, C.I0, 1);

    // Front wooden cross-plank runner beam + gleaming silver ice blade
    // Drawn after far runner, before hull main lip
    part(() => {
      // Mast pole (slender varnished wood)
      seg(32, 11 + bob, 36, 47 + bob, C.M2, 2);
      seg(32, 11 + bob, 35, 45 + bob, C.M4, 1);
    }, C.K, 1);

    // Fluttering little pennant at masthead (flying left as boat glides right!)
    part(() => {
      const f1 = Math.sin(a * 3) * 1.4, f2 = Math.cos(a * 3) * 1.6;
      poly([[32, 9 + bob], [23, 8 + bob + f1], [17, 10 + bob + f2], [23, 12 + bob + f1], [32, 13 + bob]],
           (x, y) => y < 10 + bob + f1 ? C.R4 : C.R2);
    }, C.K, 1);

    // Big billowing crimson triangular mainsail (facing right!)
    part(() => {
      const mTop = [32, 11 + bob];
      const mFoot = [36, 42 + bob];
      const clew = [14 + billow * 0.4, 41 + bob];
      const midLeach = [21 - billow, 26 + bob];
      const topLeach = [27 - billow * 0.7, 18 + bob];
      const botLeach = [17 - billow * 0.5, 34 + bob];
      poly([mTop, [35.5, 42 + bob], mFoot, clew, botLeach, midLeach, topLeach], (x, y) => {
        const belly = Math.sin(((x - 15) / 21) * Math.PI) * 0.25;
        const heightL = (1 - (y - 11) / 34) * 0.35;
        const stripe = Math.abs(y - (32 + bob)) < 1.2 || Math.abs(y - (21 + bob)) < 0.8;
        if (stripe && x > 18 + (1 - (y - 11) / 34) * 7) return C.CR;
        const l = 0.38 + belly + heightL + (x < 24 ? -0.14 : 0.14);
        return pick(SAIL, l, x, y, 0.38);
      });
      // Sail boom rod along bottom edge
      seg(13 + billow * 0.4, 41 + bob, 37, 42 + bob, C.M1, 2);
      seg(14 + billow * 0.4, 41 + bob, 36, 42 + bob, C.M3, 1);
      // Crisp white leading edge trim along mast sleeve
      seg(32, 11 + bob, 35, 41 + bob, C.CR, 1);
    }, C.K, 1);

    // Forward smaller white-edged red jib sail
    part(() => {
      const jt = [35, 15 + bob], jf = [56, 44 + bob], jb = [37 - billow * 0.4, 42 + bob];
      poly([jt, [46 + billow * 0.6, 29 + bob], jf, jb], (x, y) => {
        const l = 0.5 + (x - 42) * 0.025 - (y - 25) * 0.012;
        if (y > 38 + bob) return C.CR;
        return pick(SAIL, l, x, y, 0.32);
      });
      seg(35, 15 + bob, 55, 43 + bob, C.W, 1);
    }, C.K, 1);

    // Sleek mahogany wooden ice-boat hull fuselage
    part(() => {
      poly([
        [13, 45 + bob], [28, 43 + bob], [48, 44 + bob], [59, 46 + bob],
        [56, 49 + bob], [44, 51 + bob], [16, 49 + bob], [11, 47 + bob]
      ], (x, y) => {
        const v = (y - (43 + bob)) / 8;
        const grain = Math.sin(x * 0.4 + y * 0.9) * 0.06;
        return pick(WOOD, 0.78 - v * 0.65 + (x > 46 ? 0.12 : 0) + grain, x, y, 0.3);
      });
      // Cockpit backrest recess & cozy cream seat trim
      poly([[18, 44 + bob], [26, 44 + bob], [26, 46 + bob], [17, 46 + bob]], () => C.M0);
      seg(21, 45 + bob, 31, 44 + bob, C.B1);
      // Warm wood specular highlight along hull deck edge
      seg(15, 45 + bob, 55, 46 + bob, C.M4);
      // Brass bow fitting
      px(57, 46 + bob, C.B1); px(58, 46 + bob, C.W); px(56, 47 + bob, C.B0);
    }, C.K, 1);

    // Horizontal front skate plank & crisp gleaming main silver ice blade!
    part(() => {
      poly([[37, 48 + bob], [42, 48 + bob], [44, 55 + bob], [39, 55 + bob]],
           (x) => x < 40 ? C.M3 : C.M1);
      // Polished silver runner skate gliding right
      poly([
        [27, 54 + bob], [51, 54 + bob], [55, 51 + bob],
        [56, 52 + bob], [52, 56 + bob], [28, 56 + bob]
      ], (x, y) => {
        const l = 0.72 - ((y - (52 + bob)) / 4) * 0.55 + (x > 46 ? 0.2 : 0);
        return pick(STEEL, l, x, y, 0.25);
      });
      seg(28, 54 + bob, 52, 54 + bob, C.W);
      // Rear steering rudder blade
      poly([[12, 48 + bob], [17, 48 + bob], [18, 55 + bob], [11, 55 + bob], [9, 53 + bob]],
           (x, y) => y < 52 + bob ? C.S2 : C.S4);
    }, C.K, 1);

    // Crisp subtle horizontal ice sheen lines gliding leftward under blades
    for (let i = 0; i < 3; i++) {
      const len = [10, 7, 12][i];
      const lx = 58 - ((f * 3 + i * 19) % 44);
      const ly = baseY + 2 + (i % 2);
      if (lx - len >= 6 && lx <= 61) seg(lx - len, ly, lx, ly, i === 1 ? C.W : C.I1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 36) + 36) % 36);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_ice_sailboat_16bit;
}
]);
