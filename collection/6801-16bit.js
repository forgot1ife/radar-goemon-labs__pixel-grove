window.pixelBatch("6801-16bit",[
function(){
const sunstone_crown_circlet_16bit = (() => {
  // 太陽石が輝く黄金サークレット 12fps・48コマ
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
        const GLD = R("#5e360a", "#9e6618", "#db9e2a", "#ffd452", "#fff6b0");
        const SUN = R("#6e1410", "#bd3016", "#f2651c", "#ffaa33", "#fff49e");
        const T = f * Math.PI * 2 / P;
        const bob = Math.round(Math.sin(T) * 1.4);
        off(0, bob, () => {
          // Slender curving back golden wire arc
          part(() => {
            arc(34, 38, 22, 11, Math.PI, Math.PI * 2, "#875612", 3);
            arc(34, 38, 22, 11, Math.PI + 0.3, Math.PI * 2 - 0.3, "#c48a24", 1);
          });
          // Intricate swirling gold filigree crown band
          part(() => {
            arc(34, 39, 23, 12, 0.05, Math.PI - 0.05, GLD, 4);
            // Delicate curved side wings rising toward crest
            curve([[12,37],[16,28],[24,25],[31,32]], "#ffd452", 3);
            curve([[56,37],[52,28],[44,25],[37,32]], "#ffd452", 3);
            curve([[13,35],[18,29],[24,27]], "#fff6bd", 1);
            curve([[55,35],[50,29],[44,27]], "#e0a52c", 1);
            // Small crest prongs framing sunstone
            poly([[29,29],[34,15],[39,29]], GLD);
            line(34, 16, 30, 28, "#fff8cc", 1);
            // Small amber accent beads along band
            for (const bx of [19, 24, 44, 49]) oval(bx, 46 - Math.abs(bx - 34) * 0.14, 2, 1.5, "#ff7828");
          }, "#4f2c08", 1);
          // Center blazing faceted orange sunstone oval jewel
          part(() => {
            oval(34, 36, 7.2, 9.2, sphere(31, 32, 8, 10, SUN, 0.25));
            // Faceted inner highlight diamond
            poly([[34,29],[38,35],[34,42],[30,35]], "#ff8d24");
            oval(32, 32, 2.5, 2.2, "#fff8d6");
          }, "#52140c", 1);
          // Rhythmic radiant golden cross-flash flare from sunstone!
          const fl = pulse(f % 24, 2, 8, 12, 20);
          if (fl > 0.1) {
            star(34, 35, Math.round(fl * 9), "#ffe866");
          }
          twinkle(f, 24, 20, 26, P, "#fff6bd", 2);
          twinkle(f, 38, 49, 27, P, "#fff6bd", 2);
        });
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
return sunstone_crown_circlet_16bit;
},
function(){
const sprouting_acorn_oak_16bit = (() => {
  // 小さな芽が出た元気などんぐり 12fps・48コマ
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
        const NUT = R("#4d2612", "#85441d", "#bd6c30", "#e39c56", "#f7cc8c");
        const CAP = R("#381f12", "#613a20", "#8c5934");
        const GRN = R("#1e5426", "#378532", "#65c244", "#a8ed66", "#e0ffad");
        const T = f * Math.PI * 2 / P;
        const sway = Math.sin(T * 2) * 2.5;
        oval(34, 57, 15, 3.5, "#3b2c3d");
        // Plump glossy brown acorn nut body
        part(() => {
          oval(34, 43, 13.5, 14, sphere(29, 38, 15, 15, NUT, 0.3));
          // Slight pointed base nub at bottom
          poly([[31,55],[37,55],[34,58]], "#5e2f16");
          // Glossy curved chestnut sheen highlight
          arc(32, 41, 9.5, 10, 3.1, 4.4, "#ffe0ad", 2);
          px(25, 39, "#ffffff");
        });
        // Textured cross-hatched acorn cap resting on nut top
        part(() => {
          oval(34, 33, 14.5, 7.5, CAP);
          // Crosshatch dimple pattern
          for (let y = 27; y <= 38; y += 3) {
            for (let x = 22 + (y % 2) * 2; x <= 46; x += 4) {
              if (Math.hypot((x - 34) / 14, (y - 33) / 7) < 0.92) px(x, y, "#ad7446");
            }
          }
          arc(34, 33, 13, 6.2, 3.3, 4.9, "#9e6b40", 1);
        });
        // Fresh vibrant lime-green twin sprout leaves springing upward & wobbling joyfully!
        part(() => {
          curve([[34,27],[34 + sway * 0.3,20],[34 + sway,14]], "#2d6b28", 3);
          // Left leaf
          oval(24 + sway * 0.8, 17 - Math.abs(sway) * 0.3, 8.5, 4.8, GRN, -0.45 + sway * 0.05);
          line(32 + sway * 0.6, 19, 19 + sway * 0.8, 15, "#e0ffad", 1);
          // Right leaf
          oval(44 + sway * 0.8, 16 - Math.abs(sway) * 0.3, 8.5, 4.8, GRN, 0.42 + sway * 0.05);
          line(36 + sway * 0.6, 18, 49 + sway * 0.8, 14, "#e0ffad", 1);
        }, "#1c3d1b", 1);
        twinkle(f, 12, 22, 13, P, "#e6ffb8", 3);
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
return sprouting_acorn_oak_16bit;
},
function(){
const leather_belt_punch_tool_16bit = (() => {
  // 回転刃の革用穴あけポンチ道具 12fps・48コマ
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
        const RED = R("#5e0d1d", "#9e1c2b", "#d93038", "#f76354", "#ffaa96");
        const SIL = R("#3d4861", "#6f809e", "#a8b8d4", "#e8f0fa");
        const T = f * Math.PI * 2 / P;
        const clickAng = Math.floor(f / 8) * (Math.PI / 3);
        const sqz = pulse(f % 16, 4, 8, 10, 14) * 3;
        // Red ergonomic curved plier grips extending right
        part(() => {
          curve([[30,30],[44,24 + sqz],[58,19 + sqz]], RED, 6);
          curve([[30,38],[44,44 - sqz],[58,49 - sqz]], RED, 6);
          // Crisp highlight lines along rubber handles
          curve([[34,28],[46,23 + sqz],[57,19 + sqz]], "#ffaa96", 1);
          curve([[34,39],[46,44 - sqz],[57,49 - sqz]], "#ffaa96", 1);
        });
        // Steel jaws & brass anvil block
        part(() => {
          poly([[18,22],[33,27],[33,33],[22,30]], SIL);
          poly([[18,46],[33,41],[33,35],[22,38]], SIL);
          // Small brass anvil cylinder on lower jaw
          rect(16, 37, 6, 4, "#e0a52c");
          // Central pivot screw
          oval(31, 34, 4, 4, SIL);
          oval(31, 34, 1.8, 1.8, "#3d4861");
        });
        // Revolving turret head with 6 gleaming hollow steel punch tubes clicking!
        const cx = 19, cy = 22;
        part(() => {
          oval(cx, cy, 8.5, 8.5, SIL);
          for (let i = 0; i < 6; i++) {
            const a = clickAng + i * Math.PI / 3;
            const x1 = cx + Math.cos(a) * 11, y1 = cy + Math.sin(a) * 11;
            line(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, x1, y1, "#e8f2ff", 2);
            px(x1, y1, "#251728");
          }
          oval(cx, cy, 3.2, 3.2, "#ffd452");
        });
        twinkle(f, 8, 18, 33, P, "#e6f4ff", 2);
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
return leather_belt_punch_tool_16bit;
},
function(){
const star_pillow_dreamling_16bit = (() => {
  // 星枕を抱えた眠り小雲魔物 12fps・48コマ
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
        const CLD = R("#7a99bd", "#adcbf0", "#d8ecff", "#ffffff");
        const CAP = R("#2d3d85", "#4c63c4", "#7e99f2");
        const STR = R("#a36b14", "#e0a52c", "#ffd64c", "#fff5a8");
        const T = f * Math.PI * 2 / P;
        const bob = Math.sin(T) * 2.4;
        // Soft floating shadow below
        oval(34, 57, 15 - bob * 0.5, 3, "#3b2c3d");
        off(0, Math.round(bob), () => {
          // Fluffy billowing pale-blue cloud body
          part(() => {
            oval(34, 38, 18, 13, CLD);
            oval(20, 41, 8, 7.5, CLD);
            oval(48, 41, 8, 7.5, CLD);
            oval(26, 30, 9, 8, CLD);
            oval(42, 30, 9, 8, CLD);
            oval(34, 45, 14, 7, "#9bbbe0");
            // Sleepy blissful squinted smile & rosy cheeks
            arc(28, 36, 2.5, 1.5, 0.2, 2.9, "#323d66", 1);
            arc(40, 36, 2.5, 1.5, 0.2, 2.9, "#323d66", 1);
            oval(24, 39, 2.2, 1.3, "#ffa6c2");
            oval(44, 39, 2.2, 1.3, "#ffa6c2");
            arc(34, 39, 2, 1.2, 0.1, 3.0, "#4a5478", 1);
          }, "#3d5478", 1);
          // Cute sleepy striped nightcap tipped right with white pom-pom
          part(() => {
            poly([[22,27],[38,24],[44,12],[25,18]], CAP);
            line(23, 27, 39, 24, "#ffffff", 3);
            oval(45, 13, 3.6, 3.6, "#ffffff");
          });
          // Plump golden star pillow hugged tightly against belly!
          part(() => {
            const pts = [];
            for (let i = 0; i < 10; i++) {
              const a = i * Math.PI / 5 - Math.PI / 2;
              const r = i % 2 === 0 ? 11.5 : 5.2;
              pts.push([34 + Math.cos(a) * r, 46 + Math.sin(a) * r]);
            }
            poly(pts, STR);
            oval(32, 44, 2.5, 1.8, "#fffbd6");
          }, "#613d0b", 1);
          // Tiny cloud stub arms wrapping around the pillow edges
          part(() => {
            oval(25, 45, 4, 3, CLD);
            oval(43, 45, 4, 3, CLD);
          }, "#3d5478", 1);
        });
        // Gently drifting tiny sleep bubble near cheek / sparkle
        const bf = f % 24;
        if (bf < 18) {
          glint(48 + Math.round(bf * 0.3), 26 - Math.round(bf * 0.6), "#d6f2ff");
          if (bf > 6) star(52, 22 - Math.round((bf - 6) * 0.4), 2, "#fff29e");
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
return star_pillow_dreamling_16bit;
},
function(){
const lantern_night_watchman_16bit = (() => {
  // 提灯を掲げる優しい夜回り番 12fps・48コマ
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
        const NVY = R("#161a36", "#25305c", "#3e508f", "#647abf");
        const SKN = R("#b8755c", "#e8a586", "#ffd2b8");
        const LNT = R("#873414", "#d96c1f", "#ffb038", "#fff09e");
        const T = f * Math.PI * 2 / P;
        const sway = Math.sin(T) * 2.2;
        oval(32, 59, 15, 3, "#3b2c3d");
        // Feet & navy haori coat
        part(() => {
          rect(23, 52, 5, 7, "#241d2e");
          rect(32, 52, 5, 7, "#241d2e");
          poly([[18,52],[22,31],[38,31],[42,52]], NVY);
          // Warm folded kimono scarf & belt sash
          line(23, 32, 30, 41, "#e8e2d8", 2);
          line(37, 32, 30, 41, "#e8e2d8", 2);
          rect(20, 44, 20, 4, "#9e6a32");
        });
        // Friendly round head & classic dark watchman cap
        part(() => {
          oval(30, 24, 9.5, 9, SKN);
          // Gentle warm smile & eyes
          oval(27, 25, 1.3, 1.6, "#1e1626");
          oval(34, 25, 1.3, 1.6, "#1e1626");
          arc(30.5, 28, 2.5, 1.4, 0.2, 2.9, "#7d3038", 1);
          oval(24, 27, 1.8, 1.1, "#ff99b0");
          // Navy flat visor cap
          poly([[20,19],[24,13],[36,13],[40,19]], NVY);
          rect(19, 18, 22, 3, "#141830");
          oval(30, 15, 1.8, 1.2, "#ffd45c");
        });
        // Extended right arm holding wooden pole & gently swaying glowing orange lantern!
        const lx = Math.round(50 + sway), ly = 39;
        // Soft warm amber glow halo around lantern
        oval(lx, ly, 10 + Math.sin(T * 2) * 1.2, 11 + Math.sin(T * 2) * 1.2, "#87431f");
        part(() => {
          line(38, 35, 50, 28, NVY, 4);
          oval(50, 28, 2.5, 2.5, SKN);
          // Lantern bail string
          line(50, 28, lx, ly - 7, "#3b2c3d", 1);
          // Cylindrical warm glowing paper lantern (chochin)
          oval(lx, ly, 6.2, 7.5, sphere(lx, ly, 7, 8, LNT, 0.25));
          // Dark bamboo top/bottom rims & fine horizontal ribs
          rect(lx - 4, ly - 8, 8, 2, "#251728");
          rect(lx - 4, ly + 7, 8, 2, "#251728");
          for (const ry of [-3, 0, 3]) line(lx - 5, ly + ry, lx + 5, ly + ry, "#bd5c1c", 1);
          oval(lx, ly, 2.2, 2.8, "#fff8d6");
        }, "#381c0c", 1);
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
return lantern_night_watchman_16bit;
},
function(){
const download_tray_arrow_16bit = (() => {
  // トレイへ降りるダウンロードUI 12fps・36コマ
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
        const BLU = R("#1a3e7a", "#2b6cd1", "#5ca8f5", "#b0e0ff");
        const WHT = R("#c9d6eb", "#eef4ff", "#ffffff");
        const u = (f % 36) / 36;
        // Arrow descends smoothly 0..0.55, settles + bounces, pops green completion glint 0.58..0.9
        const dy = u < 0.55 ? Math.round((u / 0.55) * 16) : u < 0.72 ? 16 - Math.round(Math.sin((u - 0.55) / 0.17 * Math.PI) * 3) : 16 - Math.round((u - 0.72) / 0.28 * 16);
        const done = u >= 0.52 && u <= 0.85;
        // Clean rounded blue download receiving tray
        part(() => {
          poly([[9,37],[17,37],[17,48],[51,48],[51,37],[59,37],[59,56],[9,56]], BLU);
          line(10, 38, 16, 38, "#c2e6ff", 1);
          line(52, 38, 58, 38, "#c2e6ff", 1);
          line(17, 49, 51, 49, "#1a3e7a", 1);
          // Status indicator LED bar along bottom front of tray
          rrect(22, 51, 24, 3, 1, done ? "#4fe87a" : "#80c8ff");
        });
        // Crisp bold white downward arrow dropping into tray
        off(0, dy, () => {
          part(() => {
            poly([[29,9],[39,9],[39,23],[47,23],[34,35],[21,23],[29,23]], done ? R("#5fe88a", "#c4ffd6", "#ffffff") : WHT);
            line(30, 10, 38, 10, "#ffffff", 1);
          }, "#1c386e", 1);
        });
        // Completion green sparkle dots flashing beside tray corners
        if (done) {
          star(14, 24, 3, "#5fe88a");
          star(54, 26, 4, "#8affad");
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
return download_tray_arrow_16bit;
},
function(){
const fennec_fox_big_ears_16bit = (() => {
  // 大きな耳を動かすフェネック狐 12fps・48コマ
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
        const CRM = R("#8c6244", "#c49468", "#e8c499", "#fae2c2", "#fff5e6");
        const EAR = R("#b87562", "#e89c8a", "#ffc4b5");
        const T = f * Math.PI * 2 / P;
        const earL = Math.sin(T * 2) * 2.5;
        const earR = Math.sin(T * 2 + 1.4) * 2.5;
        const headTilt = Math.round(Math.sin(T) * 1.2);
        oval(34, 58, 17, 3.5, "#3b2c3d");
        // Fluffy curved cream tail wrapped behind body
        part(() => {
          curve([[40,51],[53,48],[56,38],[49,33]], CRM, 6);
          oval(48, 33, 3.2, 3.2, "#4a3326"); // dark tail tip
        });
        // Seated petite desert fox body & cute paws
        part(() => {
          oval(34, 48, 10.5, 10, CRM);
          oval(34, 48, 6.5, 7, "#fff5e6");
          oval(29, 56, 3.2, 2.2, CRM);
          oval(39, 56, 3.2, 2.2, CRM);
        });
        // Huge signature triangular fennec ears twitching alternately!
        off(headTilt, 0, () => {
          part(() => {
            poly([[22,29],[9 + earL,8],[29,22]], CRM);
            poly([[21,26],[13 + earL,13],[26,22]], EAR);
            // Soft white fluffy ear fur tufts
            line(21, 25, 18, 22, "#fff5e6", 2);
          });
          part(() => {
            poly([[46,29],[59 + earR,8],[39,22]], CRM);
            poly([[47,26],[55 + earR,13],[42,22]], EAR);
            line(47, 25, 50, 22, "#fff5e6", 2);
          });
          // Adorable compact fox head with big dark sparkling eyes
          part(() => {
            oval(34, 30, 12.5, 9.5, CRM);
            oval(34, 33, 7.5, 5, "#fff5e6");
            oval(28, 30, 2.4, 2.8, "#1e1626");
            oval(40, 30, 2.4, 2.8, "#1e1626");
            px(27.5, 29, "#ffffff"); px(39.5, 29, "#ffffff");
            // Cute tiny triangular nose & sweet mouth
            oval(34, 33.5, 1.8, 1.4, "#251728");
            px(34, 35, "#5e3328");
          });
        });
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
return fennec_fox_big_ears_16bit;
},
function(){
const sesame_mochi_skewer_16bit = (() => {
  // 黒ごま香る丸い串団子 12fps・48コマ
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
        const BAM = R("#61361c", "#9c6234", "#d9a05c", "#f5d493");
        const MCH = R("#b8b2c4", "#ded8e8", "#f7f5fc", "#ffffff");
        const SES = R("#14121c", "#242230", "#3a364d", "#5e5875");
        const T = f * Math.PI * 2 / P;
        const bob = Math.sin(T * 2) * 1.1;
        off(0, Math.round(bob), () => {
          // Slender diagonal bamboo skewer
          part(() => {
            line(10, 56, 56, 12, BAM, 3);
            line(11, 55, 55, 11, "#f7dc9e", 1);
          });
          // Three plump chewy round white mochi balls glazed in rich glossy black sesame paste
          const dangoPos = [[25,42],[35,32],[45,22]];
          for (let i = 0; i < 3; i++) {
            const [cx, cy] = dangoPos[i];
            part(() => {
              // Soft plump white mochi lower half peeking under dark sesame cap
              oval(cx, cy + 1, 8.6, 8.0, sphere(cx - 2, cy - 1, 9, 9, MCH, 0.25));
              // Dripping thick glossy black sesame paste coating top & edges
              oval(cx - 0.5, cy - 2.0, 7.6, 5.2, SES);
              oval(cx - 4, cy + 1, 2.3, 3.1, SES);
              oval(cx + 3, cy + 1.5, 2.2, 2.7, SES);
              // Tiny toasted white & dark sesame seed flecks scattered over paste
              px(cx - 2, cy - 2, "#cfc9db");
              px(cx + 2, cy - 3, "#a8a1b5");
              px(cx + 1, cy + 1, "#cfc9db");
              // Crisp glossy highlight sheen sweeping smoothly!
              arc(cx - 1, cy - 1.5, 5.5, 4.2, 3.1, 4.5, "#827c99", 2);
              px(cx - 3, cy - 4, "#ffffff");
            });
          }
        });
        twinkle(f, 8, 42, 18, P, "#fff9e0", 3);
        twinkle(f, 28, 22, 38, P, "#e6eef9", 2);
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
return sesame_mochi_skewer_16bit;
},
function(){
const wink_star_eye_spark_16bit = (() => {
  // 星が弾けるキラキラの瞳 12fps・48コマ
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
        const BLU = R("#101e4a", "#1e4294", "#3278d9", "#70c4ff", "#d4f6ff");
        const SKN = R("#b8755c", "#e8a586", "#ffd4b8");
        const u = f % 48;
        const blink = (u >= 28 && u <= 35) ? Math.sin((u - 28) / 7 * Math.PI) : 0;
        const openH = Math.max(2, Math.round(16 * (1 - blink)));
        // Cute curved cheek blush below eye
        oval(18, 49, 7, 3.5, "#ff99b8");
        oval(50, 49, 7, 3.5, "#ff99b8");
        if (blink < 0.72) {
          // Big sparkling sclera white eye shape
          part(() => {
            oval(34, 34, 21, openH, "#f5f7ff");
            // Deep blue layered gradient iris
            const irH = Math.min(openH - 1, 13.5);
            oval(34, 34, 13, irH, (x, y) => {
              const v = (y - (34 - irH)) / (irH * 2 || 1);
              return pick(BLU, clamp(0.18 + v * 0.72), x, y, 0.25);
            });
            // Dark pupil core
            oval(34, 34, 5.5, Math.min(irH - 1, 6.2), "#14102b");
            // Tiny golden star glimmer reflected inside lower iris!
            if (openH > 8) {
              poly([[34,39],[35,41],[37,41],[35.5,42.5],[36,44.5],[34,43],[32,44.5],[32.5,42.5],[31,41],[33,41]], "#ffe866");
            }
            // Big glossy catchlights
            if (openH > 6) {
              oval(27, 29, 3.8, 3.4, "#ffffff");
              oval(40, 39, 2.0, 1.8, "#ffffff");
            }
          }, "#1a1524", 1);
          // Bold dark upper curved eyelash wing!
          part(() => {
            arc(34, 34, 22, openH + 1, 3.25, 6.18, "#1a1524", 4);
            // Winged lash flick right & left
            line(54, 28, 60, 23, "#1a1524", 3);
            line(14, 28, 9, 24, "#1a1524", 2);
          }, "#1a1524", 0);
        } else {
          // Adorable playful happy wink curve!
          arc(34, 38, 19, 9, 3.35, 6.08, "#1a1524", 4);
          line(52, 34, 59, 31, "#1a1524", 3);
        }
        // Bursting golden star sparks popping around wink!
        const sp = pulse(u, 28, 32, 36, 44);
        star(56, 15, Math.round(3 + sp * 4), "#ffe866");
        star(12, 18, Math.round(2 + sp * 3), "#ffd65c");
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
return wink_star_eye_spark_16bit;
},
function(){
const herbal_tea_capsule_jar_16bit = (() => {
  // 草色カプセルの白い薬小瓶 12fps・48コマ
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
        const WHT = R("#94a1ba", "#c9d4e6", "#eef3fa", "#ffffff");
        const GRN = R("#1e542a", "#37853d", "#66c25e", "#b0f296");
        const T = f * Math.PI * 2 / P;
        const roll = Math.sin(T) * 3.5;
        oval(24, 56, 14, 3.5, "#3b2c3d");
        oval(48 + roll, 55, 8, 2.5, "#3b2c3d");
        // Clean white cylindrical herbal supplement bottle
        part(() => {
          rrect(12, 23, 25, 33, 5, cylX(12, 37, WHT, 0.3));
          // Bottle neck & screw ribbed cap
          rect(16, 18, 17, 6, "#d4dce8");
          rrect(14, 10, 21, 9, 2, GRN);
          for (let x = 16; x <= 33; x += 3) line(x, 11, x, 18, "#29692f", 1);
          line(15, 11, 33, 11, "#d8ffc2", 1);
          // Herbal green wrap-around label with cute leaf emblem (no text!)
          rect(12, 33, 25, 14, "#66c25e");
          line(12, 33, 37, 33, "#37853d", 1);
          line(12, 47, 37, 47, "#37853d", 1);
          // Tiny cream oval medallion & leaf glyph
          oval(24.5, 40, 6.5, 5, "#fffcf5");
          oval(24.5, 40, 3.5, 2.2, "#37853d", -0.5);
          line(22, 41, 27, 39, "#b0f296", 1);
          // Vertical glossy plastic highlight
          line(15, 25, 15, 52, "#ffffff", 2);
        });
        // Rolling two-tone green & white herbal capsule right beside bottle!
        const cx = 49 + roll, cy = 49;
        const rotA = -0.35 + roll * 0.14;
        part(() => {
          const p1 = [cx - Math.cos(rotA) * 5, cy - Math.sin(rotA) * 5];
          const p2 = [cx + Math.cos(rotA) * 5, cy + Math.sin(rotA) * 5];
          cap(p1[0], p1[1], cx, cy, 4.8, 4.8, GRN);
          cap(cx, cy, p2[0], p2[1], 4.8, 4.8, WHT);
          // Crisp glossy highlight across capsule
          line(p1[0] - 1, p1[1] - 2.5, p2[0] - 1, p2[1] - 2.5, "#ffffff", 1);
        }, "#251728", 1);
        twinkle(f, 12, 47 + roll, 42, P, "#e0ffc4", 3);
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
return herbal_tea_capsule_jar_16bit;
}
]);
