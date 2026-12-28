window.pixelBatch("6751-16bit",[
function(){
const mini_espresso_moka_16bit = (() => {
  // 香り立つ銀色のマキネッタ 12fps・48コマ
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
        const SIL = R("#3d4860", "#657490", "#95a5c0", "#c8d4e6", "#eef4ff");
        const SILD = R("#2d364a", "#4e5c78", "#7485a2", "#9eb0cc");
        const BLK = R("#1a1524", "#2e283b", "#4c465e", "#6d6682");
        const bob = Math.round(Math.sin(f * Math.PI * 2 / P) * 0.6);
        off(0, bob, () => {
          // Black curved side handle (right)
          part(() => {
            poly([[46,24],[56,24],[58,27],[56,33],[53,43],[50,43],[52,32],[53,28],[46,28]], BLK);
            line(54, 26, 56, 27, "#827a98", 1);
            line(52, 30, 51, 40, "#5c5670", 1);
          });
          // Small spout (left)
          part(() => {
            poly([[14,22],[21,21],[21,30],[17,29],[14,24]], SIL);
            line(15, 22, 20, 22, "#f4f8ff", 1);
          });
          // Lower octagonal boiler chamber
          part(() => {
            poly([[17,40],[45,40],[49,59],[13,59]], SIL);
            poly([[13,59],[22,59],[24,40],[17,40]], SILD);
            poly([[36,40],[45,40],[49,59],[38,59]], SILD);
            // Facet vertical crisp specular lines
            line(24, 41, 22, 58, "#f4f8ff", 1);
            line(25, 41, 23, 58, "#c8d4e6", 1);
            line(35, 41, 37, 58, "#4b5974", 1);
            line(14, 58, 48, 58, "#333d52", 1);
            // Brass safety valve
            oval(30, 49, 2.5, 2.5, R("#7a5116", "#c48a28", "#f7cc63"));
            px(29, 48, "#fff2ad");
          });
          // Mid collar waist band
          part(() => {
            rect(16, 36, 30, 4, "#4b5873");
            rect(16, 37, 29, 2, "#899ab8");
            rect(18, 37, 12, 1, "#dce6f5");
            // Knurled ridges
            for (let x = 18; x <= 44; x += 4) px(x, 38, "#3b465e");
          });
          // Upper octagonal carafe
          part(() => {
            poly([[14,20],[48,20],[45,36],[17,36]], SIL);
            poly([[14,20],[23,20],[24,36],[17,36]], SILD);
            poly([[38,20],[48,20],[45,36],[37,36]], SILD);
            line(23, 21, 24, 35, "#f7fbff", 2);
            line(37, 21, 36, 35, "#46546e", 1);
            line(16, 21, 46, 21, "#eef4ff", 1);
          });
          // Conical hinged lid
          part(() => {
            poly([[14,20],[26,12],[36,12],[48,20]], SIL);
            poly([[34,12],[48,20],[38,20]], SILD);
            line(16, 19, 26, 13, "#ffffff", 1);
            line(26, 13, 35, 13, "#eef4ff", 1);
            // Tiny hinge right
            rect(46, 18, 3, 4, "#3b465e");
          });
          // Black top knob
          part(() => {
            poly([[29,9],[33,9],[34,13],[28,13]], BLK);
            rect(27, 7, 8, 3, "#2e283b");
            line(28, 7, 33, 7, "#6e6886", 1);
          });
          // Steam escaping lid seam
          steam(17, 18, 12, f, 0, P);
          steam(22, 16, 10, f, 1, P);
          twinkle(f, 10, 26, 24, P, "#fff0a8", 3);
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
return mini_espresso_moka_16bit;
},
function(){
const wooden_yoyo_red_star_16bit = (() => {
  // 星模様の赤い木製ヨーヨー 12fps・48コマ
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
        const RED = R("#61101d", "#9f1d28", "#d63234", "#f45c4c", "#ff9d82");
        const RIM = R("#4d0d17", "#7d1724", "#ab2429");
        // Smooth drop down and snap back up
        const u = f / P;
        const drop = u < 0.5 ? Math.sin(u * Math.PI) : Math.sin((1 - u) * Math.PI);
        const ez = drop * drop * (3 - 2 * drop);
        const yOff = Math.round(ez * 26);
        const spin = u * Math.PI * 6;
        // Anchor loop at top
        part(() => {
          ring(34, 7, 3.2, 2.5, 1.5, "#efe8da");
          // White string
          const sLen = 14 + yOff;
          line(34, 9, 34, sLen, "#f8f4e8", 2);
          for (let y = 10; y < sLen; y += 3) px(35, y, "#c9bfa8");
        }, "#5c4d42", 1);
        off(0, yOff, () => {
          const cy = 22;
          // Yoyo side thickness edge (slightly visible 3/4)
          part(() => {
            oval(37, cy, 13, 13, RIM);
          });
          // Main glossy red face
          part(() => {
            oval(33, cy, 13, 13, sphere(30, cy - 3, 14, 14, RED, 0.35));
            // Subtle wood rim groove
            arc(33, cy, 10.5, 10.5, 0.3, 2.5, "#7d1620", 1);
            // Rotating white 5-point star drawn via inner/outer vertices
            const sPts = [];
            for (let i = 0; i < 10; i++) {
              const a = spin + i * Math.PI / 5 - Math.PI / 2;
              const rr = i % 2 === 0 ? 7.5 : 3.2;
              sPts.push([33 + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
            }
            poly(sPts, "#fffaf0");
            // Red wood axle dot
            oval(33, cy, 1.6, 1.6, "#8c1a24");
            // Glossy curved specular highlight
            arc(33, cy, 9.5, 9.5, 3.55, 4.45, "#ffd0c2", 2);
            px(25, cy - 5, "#ffffff");
            px(26, cy - 6, "#ffffff");
          });
          if (ez > 0.35 && ez < 0.95) {
            line(21, cy - 10, 21, cy - 14, "#ffd56b", 1);
            line(48, cy - 8, 48, cy - 13, "#ffd56b", 1);
          }
          twinkle(f, 18, 25, cy - 6, P, "#fff0a8", 3);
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
return wooden_yoyo_red_star_16bit;
},
function(){
const metal_hole_punch_blue_16bit = (() => {
  // 青い二つ穴の卓上パンチ 12fps・48コマ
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
        const BLU = R("#1a2d5c", "#24498a", "#326fc2", "#5ea3ea", "#a6d8ff");
        const SIL = R("#48536b", "#7786a3", "#b1bfd8", "#e8effa");
        const BLK = R("#1b1726", "#312c42", "#4e4964");
        // Press cycle: down from 6..18, release 20..30
        const press = pulse(f, 6, 13, 18, 29);
        const dropAmt = press * 7;
        // Falling white confetti chips (2 rounds)
        for (let i = 0; i < 2; i++) {
          const cf = f - 15 - i * 4;
          if (cf >= 0 && cf < 18) {
            const cx = (i === 0 ? 25 : 41) + Math.round(Math.sin(cf * 0.7 + i) * 2.5);
            const cy = 50 + Math.round(cf * 0.75);
            if (cy < 62) {
              part(() => oval(cx, cy, 2.3, 1.5, "#fffef8"), "#4f5973", 1);
            }
          }
        }
        // Dark tray base
        part(() => {
          poly([[10,43],[56,43],[58,50],[54,53],[12,53],[8,50]], BLK);
          rect(11, 49, 44, 3, "#1b1726");
          // Paper slot groove
          rect(12, 41, 40, 3, "#0d0b14");
        });
        // Steel punch pins moving down into slot
        part(() => {
          rect(23, 30 + dropAmt * 0.9, 5, 11, SIL);
          rect(39, 30 + dropAmt * 0.9, 5, 11, SIL);
          line(24, 31 + dropAmt * 0.9, 24, 40 + dropAmt * 0.9, "#f7fbff", 1);
          line(40, 31 + dropAmt * 0.9, 40, 40 + dropAmt * 0.9, "#f7fbff", 1);
        });
        // Blue metal body arch
        part(() => {
          poly([[12,35],[52,35],[56,45],[10,45]], BLU);
          rect(12, 36, 38, 2, "#8dc6ff");
          // Two subtle vertical ribs
          rect(20, 37, 2, 7, "#1e3a73");
          rect(44, 37, 2, 7, "#1e3a73");
          // Hinge pivot housing (right)
          oval(51, 31, 6, 7, BLU);
          oval(51, 31, 2.5, 2.5, SIL);
        });
        // Pivoting blue upper lever handle
        const ang = -0.26 + press * 0.25;
        const hx = 51, hy = 30;
        const rotPt = (x, y) => [hx + (x - hx) * Math.cos(ang) - (y - hy) * Math.sin(ang), hy + (x - hx) * Math.sin(ang) + (y - hy) * Math.cos(ang)];
        part(() => {
          const pts = [[10,20],[14,15],[34,15],[53,24],[53,33],[47,33],[30,26],[10,25]].map(p => rotPt(p[0], p[1]));
          poly(pts, BLU);
          // Specular ridge along top of curved lever
          const h1 = rotPt(13, 17), h2 = rotPt(33, 17), h3 = rotPt(49, 24);
          path([h1, h2, h3], "#b6e0ff", 2);
          // Embossed grip grooves
          for (let i = 0; i < 4; i++) {
            const g1 = rotPt(16 + i * 4, 20), g2 = rotPt(16 + i * 4, 23);
            line(g1[0], g1[1], g2[0], g2[1], "#1f3d75", 1);
          }
          // Silver rivet center
          const rv = rotPt(51, 30);
          oval(rv[0], rv[1], 2.2, 2.2, SIL);
        });
        // Crisp alignment guide bar sticking left
        part(() => {
          rect(7, 42, 6, 2, SIL);
          rect(6, 40, 2, 5, "#8e9db8");
        });
        twinkle(f, 24, 17, 15, P, "#d6eeff", 2);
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
return metal_hole_punch_blue_16bit;
},
function(){
const folded_wood_step_stool_16bit = (() => {
  // 折りたたみ式の木製踏み台 12fps・48コマ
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
        const PIN = R("#6e3e20", "#9e6234", "#c98b52", "#e4b277", "#f7d49c");
        const PIND = R("#542d16", "#7d4926", "#a86c3b");
        const sq = Math.sin(f * Math.PI * 2 / P * 2);
        const by = Math.round(sq * 1.4);
        const spread = sq > 0.3 ? 1 : 0;
        // Ground contact shadow
        oval(34, 59, 22, 3, "#3c2a3a");
        off(0, by, () => {
          // Back legs (darker warm pine)
          part(() => {
            poly([[36,15],[42,15],[52 + spread,57],[46 + spread,57]], PIND);
            poly([[28,15],[34,15],[22 - spread,57],[16 - spread,57]], PIND);
            // Rear horizontal brace
            rect(21, 44, 26, 4, PIND);
          });
          // Front A-frame legs (brighter warm pine)
          part(() => {
            poly([[19,17],[26,17],[18 - spread,58],[11 - spread,58]], PIN);
            poly([[42,17],[49,17],[57 + spread,58],[50 + spread,58]], PIN);
            // Wood grain stripes on legs
            line(21, 20, 14, 55, "#7d4926", 1);
            line(46, 20, 53, 55, "#7d4926", 1);
            line(23, 20, 16, 55, "#f0ca8e", 1);
            // Brass folding rivets
            for (const [rx, ry] of [[22,22],[46,22],[19,42],[49,42]]) {
              oval(rx, ry, 1.5, 1.5, "#f5cc62");
              px(rx, ry, "#7a4e12");
            }
          });
          // Lower step plank with beveled front lip & grain
          part(() => {
            poly([[16,38],[52,38],[55,44],[13,44]], PIN);
            rect(13, 44, 42, 4, PIND);
            line(16, 39, 52, 39, "#fae0ae", 1);
            line(18, 41, 49, 41, "#a66939", 1);
            line(22, 43, 42, 43, "#b67844", 1);
            // Hand-cut grip slot on step edge
            rrect(29, 40, 10, 2.2, 1, "#5c3318");
          });
          // Top wide platform plank
          part(() => {
            poly([[17,12],[51,12],[56,20],[12,20]], PIN);
            rect(12, 20, 44, 5, PIND);
            line(17, 13, 51, 13, "#ffebb8", 1);
            // Organic pine wood grain & knot
            curve([[15,16],[26,15],[39,17],[52,16]], "#9e6234", 1);
            curve([[18,18],[32,19],[48,18]], "#b87a44", 1);
            oval(42, 16, 2.4, 1.2, "#7d4926");
            // Oval carrying handle cutout
            rrect(28, 14, 12, 3.2, 1.5, "#4f2a15");
            line(29, 17, 39, 17, "#f0c98d", 1);
          });
          twinkle(f, 14, 18, 14, P, "#fff0b0", 2);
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
return folded_wood_step_stool_16bit;
},
function(){
const glass_petri_culture_16bit = (() => {
  // 色とりどり模様のガラスシャーレ 12fps・48コマ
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
        const GLS = R("#5c7496", "#8eaec9", "#c2dced", "#e8f6ff");
        const AGR = R("#7cb4b8", "#b2e0d6", "#e4f7ec");
        const T = f * Math.PI * 2 / P;
        // Shadow under glass dish
        oval(34, 54, 24, 6, "#3a2e45");
        // Lower dish wall
        part(() => {
          oval(34, 41, 25, 16, GLS);
          oval(34, 34, 25, 15, "#a6cbe0");
        });
        // Agar gel surface with swirling teal & pink colonies
        part(() => {
          oval(34, 36, 22, 13, AGR);
          // Swirling pink agar streak
          curve([[18,37],[26,30],[36,34],[46,29],[51,36]], "#f08ab0", 3);
          curve([[21,42],[30,44],[42,40],[49,42]], "#5bb8ad", 3);
          // Pulsing organic round colonies
          const cols = [
            [23,34,3.4,"#36a89c","#8ee8d4",0],
            [33,30,2.8,"#e85a8f","#ffb0cb",1.1],
            [43,35,3.8,"#2e948e","#7ce0cf",2.2],
            [29,40,3.2,"#d94f82","#ffa3c4",3.0],
            [39,42,2.5,"#f09b4a","#ffe08c",4.1],
            [48,37,2.0,"#e85a8f","#ffb8cf",5.0],
            [18,39,2.1,"#5ac2b0","#b8f5e6",1.8]
          ];
          for (const [cx, cy, br, c1, c2, ph] of cols) {
            const r = br + Math.sin(T * 2 + ph) * 0.7;
            oval(cx, cy, r * 1.15, r * 0.85, c1);
            oval(cx - 0.6, cy - 0.5, r * 0.6, r * 0.45, c2);
          }
          // Extra tiny budding spores appearing & fading smoothly
          for (let i = 0; i < 4; i++) {
            const r = Math.max(0, Math.sin(T + i * 1.6)) * 1.6;
            if (r > 0.6) oval(26 + i * 7, 36 + (i % 2 ? 4 : -4), r, r * 0.75, i % 2 ? "#ffd66b" : "#80e8da");
          }
        }, "#3c6278", 1);
        // Translucent tilted upper glass lid rim & highlights
        part(() => {
          ring(34, 30, 26, 15.5, 2.2, "#dcf2ff");
          arc(34, 30, 25, 14.5, 0.2, 2.9, "#7ea3bf", 1);
          // Crisp curved glass specular gleam
          arc(34, 30, 20, 11.5, 3.35, 4.35, "#ffffff", 2);
          arc(34, 30, 14, 8, 3.5, 4.1, "#e8f8ff", 1);
        }, "#394d66", 1);
        twinkle(f, 8, 21, 22, P, "#d6f7ff", 3);
        twinkle(f, 30, 46, 26, P, "#ffe8f2", 2);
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
return glass_petri_culture_16bit;
},
function(){
const pocket_label_maker_16bit = (() => {
  // テープが出てくる携帯ラベル機 12fps・48コマ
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
        const WHT = R("#94a1ba", "#c2cee0", "#e6ecf7", "#ffffff");
        const GRY = R("#465066", "#6c7894", "#98a6bf");
        const YEL = R("#b87c18", "#e8a828", "#ffd44c", "#fff099");
        // Yellow tape emerges smoothly from right slot, holds, resets cleanly via tear-off pulse
        const u = f / P;
        const ext = u < 0.72 ? u / 0.72 : (1 - (u - 0.72) / 0.28);
        const tapeLen = Math.round(5 + ext * 16);
        // Emerging yellow label tape (right slot)
        part(() => {
          const x0 = 40, x1 = Math.min(61, x0 + tapeLen);
          rect(x0, 16, x1 - x0, 9, YEL);
          line(x0, 17, x1 - 1, 17, "#fff4b0", 1);
          line(x0, 24, x1 - 1, 24, "#b87c18", 1);
          // Crisp tiny black label markings printed along tape
          for (let x = x0 + 2; x < x1 - 3; x += 4) {
            rect(x, 19, 2, 3, "#251728");
          }
          // Subtle zig-zag cut edge on end
          for (let y = 16; y < 25; y += 2) px(x1 - 1, y, "#e0a024");
        }, "#5e3e12", 1);
        // Main rounded white device body
        part(() => {
          rrect(9, 10, 32, 48, 6, WHT);
          // Soft bottom/right shadow bevel
          line(14, 57, 36, 57, "#8291ad", 2);
          line(40, 16, 40, 52, "#97a6c2", 2);
          // Highlight top-left
          line(14, 11, 35, 11, "#ffffff", 1);
          // Tape slot opening on right upper side
          rect(39, 15, 3, 11, "#251728");
          // Dark green/teal LCD display panel
          rrect(13, 15, 23, 11, 2, "#243b3e");
          rect(14, 16, 21, 9, "#7bb8a8");
          rect(15, 17, 19, 2, "#a6e0cc");
          // Blinking tiny LCD bars matching typing
          const blink = Math.floor(f / 4) % 4;
          for (let i = 0; i <= blink; i++) rect(16 + i * 4, 20, 3, 2, "#1f423d");
          // Blue tape cutter tab button top-left
          rrect(11, 7, 7, 4, 1.5, R("#244b8f", "#3e78d4", "#82bdff"));
          // Round tactile keyboard keys (3 rows x 4 cols)
          const rowCols = ["#f25c5c","#488ee0","#f0b844"];
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 4; c++) {
              const kx = 15 + c * 6, ky = 32 + r * 6;
              const pressed = (r === 2 && c === 3 && Math.floor(f / 6) % 2 === 0) ? 1 : 0;
              oval(kx, ky + pressed, 2.2, 2.2, c === 3 && r === 2 ? rowCols[0] : (r === 0 && c === 0 ? rowCols[1] : GRY));
              if (!pressed) px(kx - 1, ky - 1, "#ffffff");
            }
          }
          // Bottom rounded print bar button
          rrect(14, 49, 21, 5, 2, R("#244b8f", "#3e78d4", "#7ebbff"));
          line(16, 50, 33, 50, "#b8e0ff", 1);
        });
        twinkle(f, 34, 47, 13, P, "#fff0a8", 2);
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
return pocket_label_maker_16bit;
},
function(){
const vintage_red_fire_box_16bit = (() => {
  // 街角の赤いレトロ火災報知柱 12fps・48コマ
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
        const RED = R("#5e0d1e", "#941828", "#cf2d32", "#f25749", "#ff9e85");
        const BLK = R("#161321", "#2b263b", "#453f59", "#696280");
        const GLS = R("#941224", "#e62e3e", "#ff6b5c", "#ffd699", "#ffffff");
        // Rotating beacon light phase
        const ang = f * Math.PI * 2 / P * 2;
        const glow = 0.5 + 0.5 * Math.cos(ang);
        // Rays when beacon swings toward viewer
        if (glow > 0.35) {
          const rLen = Math.round(4 + glow * 5);
          for (const a of [-0.6, 0, 0.6, Math.PI, Math.PI - 0.6, Math.PI + 0.6]) {
            const x0 = 34 + Math.cos(a) * 6, y0 = 12 + Math.sin(a) * 4;
            const x1 = 34 + Math.cos(a) * (6 + rLen), y1 = 12 + Math.sin(a) * (4 + rLen * 0.7);
            line(x0, y0, x1, y1, glow > 0.72 ? "#fff09e" : "#ff8e6b", 1);
          }
        }
        // Cast ground base plate & slim black post
        part(() => {
          poly([[23,58],[45,58],[48,61],[20,61]], BLK);
          rect(25, 55, 18, 4, "#2b263b");
          rect(31, 37, 6, 19, BLK);
          line(32, 38, 32, 55, "#6b6482", 1);
          // Ornamental collar ring
          rect(29, 41, 10, 3, "#453f59");
        });
        // Vintage red iron call box housing
        part(() => {
          poly([[22,19],[46,19],[46,38],[22,38]], RED);
          // Sloped overhanging roof cap
          poly([[19,19],[25,15],[43,15],[49,19]], RED);
          line(20, 19, 48, 19, "#6e1022", 1);
          line(25, 16, 42, 16, "#ff9e85", 1);
          // Recessed front door panel
          rrect(25, 22, 18, 13, 1.5, "#871426");
          rrect(26, 23, 16, 11, 1, "#cf2d32");
          // White pull-handle circle badge inside
          oval(34, 28, 4, 4, "#fff2e0");
          rect(33, 26, 2, 4, "#941828");
          // Tiny brass corner bolts
          for (const [bx, by] of [[24,21],[44,21],[24,36],[44,36]]) px(bx, by, "#ffd466");
          // Specular left vertical edge
          line(23, 20, 23, 36, "#ff9e85", 1);
        });
        // Top rotating red glass beacon dome
        part(() => {
          rect(29, 14, 10, 3, BLK);
          oval(34, 11, 4.5, 4.5, glow > 0.65 ? "#ff5247" : "#cf2635");
          // Sweeping bright reflector core inside dome
          const rx = Math.round(Math.sin(ang) * 2.5);
          oval(34 + rx, 11, 1.8, 2.5, "#fff4b8");
          px(33 + rx, 10, "#ffffff");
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
return vintage_red_fire_box_16bit;
},
function(){
const terraced_rice_paddies_16bit = (() => {
  // 水を張った緑の棚田風景 12fps・48コマ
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
        const SKY = R("#4687d4", "#6bb1ed", "#9fd6ff", "#d8f2ff");
        const GRN = R("#1e542a", "#307a32", "#58a83b", "#8fd149", "#c8eb6e");
        const WAT = R("#3878b8", "#5ca8e0", "#95d6f5", "#e6f8ff");
        const T = f * Math.PI * 2 / P;
        // Framed scenic rounded badge card (keeps clean margin, no edge touch)
        part(() => {
          rrect(6, 7, 56, 54, 8, SKY);
          // Soft drifting white clouds in sky band (y=7..22)
          const cShift = Math.sin(T) * 3;
          oval(20 + cShift, 14, 8, 3.2, "#ffffff");
          oval(26 + cShift, 13, 5, 3, "#ffffff");
          oval(46 - cShift * 0.6, 16, 7, 2.8, "#f0f9ff");
          // Distant misty mountain ridge
          for (let x = 7; x < 61; x++) {
            const mh = 21 - Math.round(Math.sin(x * 0.14) * 3 + Math.cos(x * 0.27) * 2);
            for (let y = mh; y < 27; y++) px(x, y, y < mh + 2 ? "#709ed4" : "#4b7d94");
          }
          // 4 sweeping curved rice terrace tiers filled with sky-reflecting water & green bund walls
          const tiers = [
            { y: 24, amp: 2.2, ph: 0.2, h: 7, g: "#56a638" },
            { y: 31, amp: 2.8, ph: 1.2, h: 9, g: "#489634" },
            { y: 40, amp: 3.1, ph: 2.3, h: 10, g: "#3b852e" },
            { y: 50, amp: 2.5, ph: 0.5, h: 11, g: "#2e6e29" }
          ];
          for (let ti = 0; ti < tiers.length; ti++) {
            const tr = tiers[ti];
            for (let x = 7; x < 61; x++) {
              const wy = Math.round(tr.y + Math.sin(x * 0.11 + tr.ph) * tr.amp);
              // Water surface reflecting bright sky gradient
              for (let y = wy; y < Math.min(60, wy + tr.h); y++) {
                const insideRound = !((x < 13 || x > 54) && y > 54 && Math.hypot(x < 13 ? 13 - x : x - 54, y - 54) > 7.5);
                if (!insideRound) continue;
                const d = (y - wy) / tr.h;
                if (d < 0.22) px(x, y, tr.g);
                else if (d < 0.36) px(x, y, "#8cd14b");
                else {
                  // Subtle shimmering ripple bands
                  const rip = Math.sin(x * 0.45 + T * 2 + y * 0.9 + ti) > 0.78;
                  px(x, y, rip ? "#e8faff" : (d > 0.72 ? "#4284c4" : "#6bb6e6"));
                }
              }
              // Young green rice tufts poking from water rows
              if ((x + ti * 2) % 4 === 0) {
                const sway = Math.round(Math.sin(T * 2 + x * 0.3) * 0.6);
                const sy = wy + Math.floor(tr.h * 0.58);
                if (sy < 59 && x > 8 && x < 59) {
                  px(x + sway, sy - 1, "#8fd149");
                  px(x, sy, "#428f32");
                }
              }
            }
          }
          // Subtle inner warm wooden/sky border highlight
          arc(14, 15, 7, 7, Math.PI, Math.PI * 1.5, "#eef8ff", 1);
        }, "#251728", 1);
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
return terraced_rice_paddies_16bit;
},
function(){
const sandstone_arch_bridge_16bit = (() => {
  // 砂岩の自然なアーチ岩地形 12fps・48コマ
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
        const SND = R("#5e241b", "#8a3824", "#bd5a35", "#e0844c", "#f5b878");
        const STR = R("#6e2b1d", "#9e4429", "#cc6b3d");
        const T = f * Math.PI * 2 / P;
        // Ground desert sand bed shadow
        oval(34, 57, 25, 3, "#4d2c36");
        // Natural sandstone arch silhouette carved directly with horizontal sedimentary strata
        part(() => {
          for (let y = 12; y <= 57; y++) {
            for (let x = 7; x <= 61; x++) {
              // Outer irregular canyon ridge profile
              const nx = (x - 34) / 27;
              const topY = 16 + nx * nx * 16 + Math.sin(x * 0.25) * 1.8 - (Math.abs(x - 32) < 9 ? 2 : 0);
              // Inner hollow arch opening
              const archDx = (x - 34) / 14;
              const archDy = (y - 54) / 23;
              const inArch = archDx * archDx + archDy * archDy < 1;
              const botY = 56;
              // Taper pillars inward slightly at waist for natural erosion look
              const sideLim = 26 - Math.max(0, (y - 32) * 0.14) + Math.sin(y * 0.3) * 1.2;
              if (y >= topY && y <= botY && Math.abs(x - 34) <= sideLim && !inArch) {
                const strata = Math.sin(y * 0.55 + Math.sin(x * 0.18) * 1.4);
                const sun = (y < topY + 5) ? 0.32 : (y > 46 ? -0.22 : 0);
                const l = clamp(0.5 + strata * 0.24 + sun - nx * 0.18);
                px(x, y, pick(SND, l, x, y, 0.3));
              }
            }
          }
          // Sunlit warm rim along top & underside inner left arch highlight
          arc(34, 54, 14.5, 23.5, 3.6, 4.9, "#5e241b", 2);
          arc(34, 54, 15.5, 24.5, 3.25, 3.8, "#f0a668", 1);
          // Warm sand mounds at base of both pillars
          oval(15, 55, 8, 3, R("#a65a34", "#d98f52", "#f7cc8c"));
          oval(52, 55, 9, 3.5, R("#a65a34", "#d98f52", "#f7cc8c"));
        });
        // Drifting golden sand grains carried across the arch opening
        for (let i = 0; i < 8; i++) {
          const u = ((f + i * 6) % P) / P;
          const sx = Math.round(9 + u * 50);
          const sy = Math.round(33 + Math.sin(T * 2 + i * 1.7) * 9 + (i % 3 - 1) * 4);
          if (sx >= 8 && sx <= 60 && sy >= 14 && sy <= 56) {
            glint(sx, sy, i % 2 ? "#ffe8a6" : "#f5c27a");
            if (i % 3 === 0) glint(sx - 1, sy, "#f0ad62");
          }
        }
        twinkle(f, 12, 30, 19, P, "#fff0bd", 2);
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
return sandstone_arch_bridge_16bit;
},
function(){
const striped_rain_poncho_16bit = (() => {
  // 雨粒弾く黄色いレインポンチョ 12fps・48コマ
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
        const YEL = R("#7a4a0c", "#b87914", "#ebae1c", "#ffd638", "#fff082");
        const STR = R("#a36210", "#d48d17");
        const DRP = R("#2d63b8", "#65b0f5", "#c2ecff", "#ffffff");
        const sway = Math.sin(f * Math.PI * 2 / P) * 1.2;
        off(sway * 0.4, 0, () => {
          // Hood interior shadow (dark warm navy behind opening)
          part(() => {
            oval(34, 17, 10, 9, "#36253b");
          });
          // Wide flared waterproof poncho cape
          part(() => {
            poly([
              [22,20],[46,20],[58 + sway,51],[48 + sway,54],[34 + sway,52],[20 + sway,54],[10 + sway,51]
            ], YEL);
            // Subtle warm amber horizontal & vertical rain-gear stripes
            for (let y = 32; y <= 46; y += 7) {
              const half = 12 + (y - 20) * 0.42;
              line(34 - half + sway * 0.5, y, 34 + half + sway * 0.5, y, "#e09b16", 2);
            }
            // Flared fold highlights & deep shadows
            line(25, 22, 16 + sway, 51, "#fff090", 2);
            line(34, 24, 34 + sway, 50, "#c98512", 1);
            line(43, 22, 51 + sway, 51, "#b57410", 2);
            // Bottom curved hem bevel
            path([[11 + sway,51],[22 + sway,53],[34 + sway,51],[46 + sway,53],[57 + sway,51]], "#a86810", 2);
            // Front half-zipper placket & brass snap buttons
            rect(32, 23, 4, 16, "#f7c428");
            for (let y = 26; y <= 37; y += 4) oval(34, y, 1.3, 1.3, "#fff4c2");
          });
          // Rounded cozy hood
          part(() => {
            oval(34, 15, 11.5, 9.5, YEL);
            oval(34, 17, 7, 6.5, "#3a2840");
            // Bright hood rim catching rain light
            arc(34, 15, 10, 8, 3.2, 5.1, "#fff299", 2);
            // Drawstring cords hanging at neck
            line(30, 22, 28, 29, "#fff6cc", 1);
            line(38, 22, 40, 29, "#fff6cc", 1);
            px(28, 29, "#2d63b8"); px(40, 29, "#2d63b8");
          });
          // Round transparent raindrops rolling smoothly down the poncho & splashing off bottom
          const drops = [[22,0],[30,12],[42,6],[47,22],[18,30],[36,36]];
          for (const [dx, ph] of drops) {
            const u = ((f + ph) % 24) / 24;
            const dy = Math.round(23 + u * 31);
            const rx = Math.round(dx + (dx < 34 ? -u * 5 : u * 5));
            if (u < 0.85) {
              part(() => {
                oval(rx, dy, 1.8, 2.2, DRP);
                px(rx - 1, dy - 1, "#ffffff");
              }, "#24477d", 1);
            } else {
              // Tiny splash droplets bouncing off hem
              glint(rx - 2, dy + 1, "#9ee0ff");
              glint(rx + 2, dy + 1, "#ffffff");
            }
          }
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
return striped_rain_poncho_16bit;
}
]);
