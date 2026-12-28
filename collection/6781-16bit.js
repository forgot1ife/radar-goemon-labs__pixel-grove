window.pixelBatch("6781-16bit",[
function(){
const amber_ointment_tin_16bit = (() => {
  // レトロな赤い軟膏の丸缶 12fps・48コマ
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
        const RED = R("#5e0d1d", "#991b2b", "#d93038", "#f75c4c", "#ff9e85");
        const TIN = R("#595266", "#8c869e", "#c9c4d6", "#f2f0f7");
        const BLM = R("#c9b08e", "#e8d8b8", "#f7efe0", "#ffffff");
        const T = f * Math.PI * 2 / P;
        const slide = Math.round((0.5 + 0.5 * Math.sin(T)) * 6);
        oval(34, 53, 23, 6, "#3b2c3d");
        // Lower silver/red base tin filled with glossy white soothing balm
        part(() => {
          oval(31, 44, 21, 10, RED);
          oval(31, 38, 21, 10, TIN);
          oval(31, 38, 17, 7.5, BLM);
          // Smooth creamy swirl ridge on ointment surface
          arc(31, 38, 10, 4.2, 0.2, 3.6, "#ffffff", 2);
          oval(26, 36, 3.5, 1.8, "#ffffff");
          // Tin rim specular
          arc(31, 44, 20, 9, 0.2, 1.8, "#ff9e85", 1);
        });
        // Tilted round red lid with crisp white cross floating/sliding off slightly
        off(slide, -Math.round(slide * 0.4), () => {
          part(() => {
            oval(34, 29, 21, 10.5, "#941828");
            oval(34, 25, 21, 10, sphere(28, 21, 22, 11, RED, 0.25));
            // Classic retro gold trim ring
            ring(34, 25, 17.5, 8.2, 1.4, "#ffd466");
            // Crisp white medical cross emblem centered on lid
            rect(30, 19, 8, 12, "#fffcf5");
            rect(26, 22, 16, 6, "#fffcf5");
            // Soft highlight along upper-left edge of red lid
            arc(34, 25, 19.5, 9, 3.3, 4.4, "#ffb8a6", 1);
          });
        });
        twinkle(f, 10, 22, 36, P, "#fffbe0", 3);
        twinkle(f, 32, 46, 23, P, "#fff4d6", 2);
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
return amber_ointment_tin_16bit;
},
function(){
const mini_electric_hand_mixer_16bit = (() => {
  // 泡立て器回る小型ハンドミキサー 12fps・36コマ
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
        const YEL = R("#946214", "#cf911e", "#f7c438", "#ffe46e", "#fff7b8");
        const SIL = R("#424d66", "#70809e", "#a8b8d4", "#e6eef9");
        const T = f * Math.PI * 2 / P;
        const vib = (f % 2 === 0) ? 0 : 1;
        // Two spinning twin silver wire beaters descending from bottom front
        for (const bx of [21, 35]) {
          part(() => {
            rect(bx - 1, 36, 3, 7, SIL);
            // Rapid spinning wire loops simulating high-speed blur!
            const w1 = Math.max(1.2, Math.abs(Math.cos(T * 6 + bx)) * 5.2);
            const w2 = Math.max(1.2, Math.abs(Math.sin(T * 6 + bx)) * 5.2);
            oval(bx, 50, w1, 8, "#cfd9eb");
            oval(bx, 50, Math.max(0.8, w1 - 1.5), 6.5, "#3b4761");
            ring(bx, 50, w2, 8.2, 1.3, "#f7fbff");
            // Beater base tip knob
            oval(bx, 58, 1.8, 1.5, "#a8b8d4");
          }, "#2b344a", 1);
        }
        // Cute popping tiny foam bubbles around beaters
        for (let i = 0; i < 6; i++) {
          const bf = (f + i * 6) % 24;
          const bpx = 16 + i * 5 + Math.round(Math.sin(bf * 0.5 + i) * 2);
          const bpy = 55 - Math.round(bf * 0.5);
          if (bf < 16) {
            part(() => {
              oval(bpx, bpy, 2.2 - bf * 0.08, 2.2 - bf * 0.08, "#ffffff");
              px(bpx - 1, bpy - 1, "#c8eeff");
            }, "#6f8ab0", 1);
          }
        }
        // Pastel yellow rounded mixer motor body + open ergonomic arch handle
        off(0, vib * 0.5, () => {
          part(() => {
            // Arch handle curving across top-right
            poly([[15,21],[24,11],[48,11],[56,22],[52,27],[45,17],[26,17],[20,25]], YEL);
            line(25, 12, 46, 12, "#fff9cc", 2);
            // Main chunky rounded body
            rrect(11, 22, 43, 19, 8, YEL);
            // Cooling air vent slots along side
            for (let x = 35; x <= 47; x += 4) rect(x, 27, 2, 9, "#a36e14");
            // Speed switch slider button on top
            rrect(27, 11, 7, 4, 1.5, "#d94538");
            // Glossy cream body highlight band
            line(16, 24, 46, 24, "#fff8bd", 2);
            // Front silver collar bevel
            rect(14, 38, 28, 3, SIL);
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
return mini_electric_hand_mixer_16bit;
},
function(){
const painted_wooden_diabolo_16bit = (() => {
  // 紐の上を走る赤い中国ゴマ 12fps・48コマ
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
        const RED = R("#5e0d1d", "#991b2b", "#d93038", "#f75c4c", "#ff9e85");
        const GLD = R("#a36b14", "#e0a52c", "#ffd65c");
        const WOD = R("#61361c", "#9c6234", "#d99d62");
        const u = (f % 24) / 24;
        const hop = Math.max(0, Math.sin((u - 0.15) / 0.7 * Math.PI)) * (u >= 0.15 && u <= 0.85 ? 1 : 0);
        const dy = -Math.round(hop * 18);
        const stringSag = hop < 0.05 ? 5 : 2 - Math.round(hop * 2);
        // Two wooden handsticks left & right
        part(() => {
          line(8, 24 + hop * 2, 19, 44, WOD, 3);
          line(60, 24 + hop * 2, 49, 44, WOD, 3);
          oval(8, 24 + hop * 2, 2.5, 2.5, "#d93038");
          oval(60, 24 + hop * 2, 2.5, 2.5, "#d93038");
        });
        // Taut white string connecting stick tips beneath diabolo
        curve([[19,44],[34,47 + stringSag],[49,44]], "#fffcf2", 2);
        // Bouncing spinning red hourglass wooden diabolo!
        off(0, dy, () => {
          part(() => {
            // Left cup cone
            poly([[19,29],[32,37],[32,42],[19,49]], RED);
            oval(19, 39, 3.8, 10, "#751220");
            oval(18, 39, 2.2, 8.2, "#ab1d2e");
            // Right cup cone
            poly([[36,37],[49,29],[49,49],[36,42]], RED);
            oval(49, 39, 3.8, 10, "#ff8775");
            // Spinning gold accent stripe rings flashing around cups
            const sh = (f % 4) < 2 ? "#fff4b0" : "#ffd65c";
            line(25, 33, 25, 45, sh, 2);
            line(43, 33, 43, 45, sh, 2);
            // Central silver axle spool
            rect(31, 37, 6, 5, "#b8c7de");
            line(32, 37, 36, 37, "#ffffff", 1);
            // Crisp specular ridges
            line(21, 31, 31, 38, "#ffb8a6", 1);
            line(37, 38, 47, 31, "#ffb8a6", 1);
          });
        });
        if (hop > 0.6) {
          glint(22, 32 + dy, "#fff4b0");
          glint(46, 32 + dy, "#fff4b0");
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
return painted_wooden_diabolo_16bit;
},
function(){
const brass_book_weight_bar_16bit = (() => {
  // ページを押さえる真鍮文鎮バー 12fps・48コマ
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
        const BRS = R("#4f2f08", "#875612", "#c48a24", "#edc047", "#fff09c");
        const T = f * Math.PI * 2 / P;
        const sheenPos = 8 + ((f * 1.4) % 58);
        // Ground contact shadow beneath bar
        oval(34, 46, 26, 4.5, "#3b2c3d");
        // Angled heavy solid brass bar paperweight
        part(() => {
          // 3D beveled side wall
          poly([[8,35],[52,23],[60,29],[60,36],[16,49],[8,42]], "#6e460e");
          // Main broad top polished face
          poly([[8,35],[52,22],[60,28],[16,41]], (x, y) => {
            const d = Math.abs((x + y * 0.55) - sheenPos - 14);
            const gloss = d < 3 ? 0.55 : d < 6 ? 0.28 : 0;
            const l = clamp(0.45 + (34 - y) * 0.025 + gloss);
            return pick(BRS, l, x, y, 0.2);
          });
          // Rounded end cap knobs (classic Japanese bar weight finials)
          oval(11, 38, 4, 4, BRS);
          oval(56, 26, 4, 4, BRS);
          // Crisp gleaming edge chamfers
          line(10, 35, 52, 23, "#fff9cc", 1);
          line(16, 41, 59, 28, "#8c5912", 1);
          line(16, 48, 59, 35, "#3b2205", 1);
        }, "#382106", 1);
        // Small crisp engraved geometric center diamond ornament
        poly([[31,32],[34,30],[37,32],[34,34]], "#875612");
        twinkle(f, 16, 36, 28, P, "#fffad6", 3);
        twinkle(f, 34, 18, 35, P, "#fff4b0", 2);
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
return brass_book_weight_bar_16bit;
},
function(){
const ceramic_umbrella_stand_16bit = (() => {
  // 青い絵付けの陶器傘立て 12fps・48コマ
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
        const PRC = R("#94a1ba", "#c7d3e6", "#ebf1fa", "#ffffff");
        const BLU = R("#1a3878", "#2d5eb8", "#659ae8");
        const RED = R("#5e0d1d", "#9e1c2b", "#d93038", "#f75c4c");
        const WOD = R("#5c3318", "#945a2e", "#cf8c4f");
        const T = f * Math.PI * 2 / P;
        const sway = Math.sin(T) * 1.4;
        oval(34, 59, 17, 3.5, "#3b2c3d");
        // Red folding umbrella tucked inside tilting slightly
        off(sway * 0.5, 0, () => {
          part(() => {
            // Rolled crimson fabric cone
            poly([[33,29],[41,11],[49,14],[41,30]], RED);
            line(38, 28, 44, 13, "#ff9e85", 1);
            // Velcro closure strap
            line(37, 22, 46, 24, "#ffd466", 2);
            // Curved wooden J-handle hooked atop
            line(44, 12, 46, 8, WOD, 3);
            arc(49, 9, 3.5, 3.5, Math.PI, 0.2, WOD, 3);
          });
        });
        // Tall white porcelain cylinder stand with cobalt blue floral motifs
        part(() => {
          rrect(19, 25, 30, 34, 4, cylX(19, 49, PRC, 0.35));
          // Rolled porcelain lip rim at top & base foot ring
          oval(34, 26, 16, 4.5, PRC);
          oval(34, 26, 12.5, 3.0, "#3a455e");
          // Cobalt blue painted decorative collar bands
          rect(20, 30, 28, 2, "#2d5eb8");
          rect(20, 54, 28, 2, "#2d5eb8");
          // Delicate painted cobalt floral petals around belly
          for (const [fx, fy] of [[27,42],[40,39],[35,49]]) {
            for (let i = 0; i < 5; i++) {
              const a = i * Math.PI * 2 / 5;
              oval(fx + Math.cos(a) * 3, fy + Math.sin(a) * 2.5, 1.8, 1.5, BLU);
            }
            px(fx, fy, "#8dc2ff");
          }
          // Vine stems connecting flowers
          curve([[24,45],[32,44],[39,40],[45,45]], "#2d5eb8", 1);
          // Vertical ceramic glaze sheen
          line(23, 30, 23, 55, "#ffffff", 2);
        });
        // Tiny glistening water droplet bead on umbrella tip / side rim
        const df = f % 24;
        if (df < 14) {
          glint(46, 20 + Math.round(df * 0.4), "#9be4ff");
        }
        twinkle(f, 8, 24, 34, P, "#e6f6ff", 2);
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
return ceramic_umbrella_stand_16bit;
},
function(){
const copper_tuning_fork_box_16bit = (() => {
  // 共鳴箱付きの銀色音叉 12fps・36コマ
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
        const WOD = R("#61361c", "#9c6234", "#cf9154", "#edc282", "#fae0ae");
        const SIL = R("#46506b", "#7788a8", "#b2c2db", "#f0f5fc");
        const sf = f % 18;
        const vib = sf < 14 ? Math.sin(sf * 2.1) * Math.exp(-sf * 0.14) * 2.0 : 0;
        const waveU = sf < 15 ? sf / 15 : -1;
        // Expanding cyan acoustic rings radiating from prongs
        if (waveU >= 0 && waveU < 1) {
          const r = 6 + waveU * 14;
          arc(25, 18, r, r * 0.9, 2.2, 4.1, waveU < 0.5 ? "#b0f2ff" : "#5cc8f5", 1);
          arc(43, 18, r, r * 0.9, -0.9, 1.0, waveU < 0.5 ? "#b0f2ff" : "#5cc8f5", 1);
        }
        oval(34, 57, 24, 3.5, "#3b2c3d");
        // Warm hollow wooden resonance box
        part(() => {
          // Left open sound chamber face
          poly([[10,41],[44,41],[44,56],[10,56]], WOD);
          poly([[44,41],[58,36],[58,50],[44,56]], R("#593018", "#875029", "#b3703d"));
          poly([[10,41],[24,36],[58,36],[44,41]], R("#9e6434", "#cf9154", "#f5d093"));
          // Recessed dark opening rectangle on right/front face
          rect(16, 45, 22, 8, "#381c0d");
          line(16, 45, 38, 45, "#251728", 1);
          // Wood grain streaks
          line(12, 43, 42, 43, "#fce4b6", 1);
          line(46, 44, 56, 40, "#c7894c", 1);
          // Rubber feet under box
          rect(13, 56, 5, 2, "#251728");
          rect(40, 56, 5, 2, "#251728");
        });
        // Silver Y-shaped tuning fork anchored at box top, prongs vibrating symmetrically!
        part(() => {
          // Stem base socket
          oval(34, 39, 3.5, 1.8, "#596882");
          line(34, 39, 34, 29, SIL, 4);
          // Curved U-yoke
          arc(34, 23, 6.5, 6.5, 0.1, Math.PI - 0.1, "#9aaac4", 3);
          // Left & right vibrating metal prongs
          line(27.5 - vib, 24, 27.5 - vib, 10, SIL, 3);
          line(40.5 + vib, 24, 40.5 + vib, 10, SIL, 3);
          // Bright crisp metallic glint edges
          line(27 - vib, 11, 27 - vib, 23, "#ffffff", 1);
          line(40 + vib, 11, 40 + vib, 23, "#ffffff", 1);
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
return copper_tuning_fork_box_16bit;
},
function(){
const ornate_bus_stop_sign_16bit = (() => {
  // 丸い看板のレトロバス停柱 12fps・48コマ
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
        const RED = R("#5e0d1d", "#991b2b", "#d93038", "#f75c4c", "#ff9e85");
        const BLU = R("#1a3878", "#2d67c4", "#65a9f5", "#b8e0ff");
        const GLD = R("#7a5116", "#cf9428", "#ffd45c");
        const T = f * Math.PI * 2 / P;
        const sway = Math.sin(T) * 0.9;
        // Cast base plate & slender vintage red iron post
        part(() => {
          poly([[23,55],[45,55],[47,58],[21,58]], "#3a3548");
          oval(34, 54, 7, 3, RED);
          rect(32, 29, 4, 26, RED);
          line(33, 30, 33, 53, "#ff9e85", 1);
          rect(30, 33, 8, 2, GLD);
          rect(30, 49, 8, 2, GLD);
        });
        part(() => {
          rrect(24, 37, 20, 11, 2, RED);
          rect(26, 39, 16, 7, "#fff9ec");
          for (let y = 40; y <= 44; y += 2) line(28, y, 40, y, "#4f5c78", 1);
          const sx = 26 + Math.round(((f * 0.9) % 16));
          line(sx, 39, sx, 45, "#ffe896", 1);
        });
        off(sway, 0, () => {
          part(() => {
            oval(34, 21, 11.5, 11.5, GLD);
            oval(34, 21, 9.8, 9.8, BLU);
            rect(25, 18, 18, 6, "#fffcf5");
            rrect(29, 18.5, 10, 5, 1, "#2d67c4");
            rect(30, 19.5, 3, 2, "#b8e0ff");
            rect(34, 19.5, 3, 2, "#b8e0ff");
            oval(31, 23.5, 1.2, 1.2, "#1a1524");
            oval(37, 23.5, 1.2, 1.2, "#1a1524");
            oval(34, 9, 2.0, 2.0, GLD);
            arc(34, 21, 8, 8, 3.3, 4.4, "#dceeff", 1);
          });
        });
        twinkle(f, 12, 26, 15, P, "#fff4b0", 2);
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
return ornate_bus_stop_sign_16bit;
},
function(){
const lantern_canal_twilight_16bit = (() => {
  // 提灯が水面に映る夕暮れ運河 12fps・48コマ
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
        const T = f * Math.PI * 2 / P;
        // Framed scenic rounded twilight canal card (zero edge touch!)
        part(() => {
          rrect(6, 7, 56, 54, 8, "#1c244f");
          // Twilight sky gradient indigo -> warm plum/peach horizon
          for (let y = 8; y <= 34; y++) {
            const u = (y - 8) / 26;
            const col = u < 0.4 ? "#1d275c" : u < 0.7 ? "#3a3673" : u < 0.88 ? "#7a4468" : "#bd5c58";
            for (let x = 7; x <= 60; x++) {
              const inTop = !((x < 13 || x > 54) && y < 14 && Math.hypot(x < 13 ? 13 - x : x - 54, 14 - y) > 7.5);
              if (inTop) px(x, y, col);
            }
          }
          // Tiny twinkling evening stars & slim crescent moon
          for (const [sx, sy] of [[15,13],[28,11],[48,14],[52,20]]) {
            px(sx, sy, ((f + sx) % 24 < 12) ? "#fff4b0" : "#99b0e8");
          }
          oval(17, 17, 3.2, 3.2, "#ffe896");
          oval(18.5, 16, 2.7, 2.7, "#242c61");
          // Dark town silhouette roofs & distant stone arch bridge
          poly([[7,34],[7,24],[15,24],[18,20],[23,24],[23,34]], "#1a1733");
          poly([[45,34],[45,22],[52,19],[60,23],[60,34]], "#1a1733");
          // Stone curved canal bridge spanning middle
          for (let x = 7; x <= 60; x++) {
            const bh = 30 + Math.pow((x - 34) / 26, 2) * 5;
            const inArch = Math.hypot((x - 34) / 9, 0) < 1;
            for (let y = Math.round(bh); y <= 40; y++) {
              const archCut = Math.hypot((x - 34) / 10, (y - 40) / 7) < 1;
              if (!archCut) px(x, y, y < bh + 2 ? "#70688a" : "#3a3552");
            }
          }
          // Canal dark shimmering water reflecting warm orange lantern glow
          for (let y = 40; y <= 60; y++) {
            for (let x = 7; x <= 60; x++) {
              const inBot = !((x < 13 || x > 54) && y > 54 && Math.hypot(x < 13 ? 13 - x : x - 54, y - 54) > 7.5);
              if (!inBot) continue;
              const d = (y - 40) / 20;
              let col = d < 0.35 ? "#263063" : d < 0.7 ? "#1d244d" : "#151a38";
              // Shimmering vertical warm lantern reflection ribbons
              for (const lx of [16, 26, 42, 52]) {
                const wob = Math.sin(y * 0.8 + T * 2 + lx) * 1.4;
                if (Math.abs(x - (lx + wob)) < 1.8 - d * 0.6) {
                  col = (Math.sin(y * 0.9 - T * 2) > 0.2) ? "#ffcf5c" : "#e87834";
                }
              }
              px(x, y, col);
            }
          }
          // Row of glowing warm orange lanterns along stone bridge railing!
          for (let i = 0; i < 4; i++) {
            const lx = [16, 26, 42, 52][i];
            const ly = Math.round(28 + Math.pow((lx - 34) / 26, 2) * 5 + Math.sin(T * 2 + i) * 0.4);
            // Soft outer halo pulse
            oval(lx, ly, 3.2, 3.2, "#cc5828");
            oval(lx, ly, 2.2, 2.6, "#ff9d3b");
            px(lx, ly, "#fff6c2");
            px(lx, ly - 3, "#1a1733");
          }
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
return lantern_canal_twilight_16bit;
},
function(){
const crystal_geode_ledge_16bit = (() => {
  // 紫水晶が覗く丸岩の足場 12fps・48コマ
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
        const ROK = R("#3c3b4f", "#5e5c78", "#8884a3", "#b5b0cc");
        const PRP = R("#321452", "#622596", "#9942db", "#d180ff", "#f5d6ff");
        // Ground shadow
        oval(34, 57, 24, 4, "#3b2c3d");
        // Flat top rock platform ledge silhouette
        part(() => {
          poly([[8,31],[15,24],[52,24],[60,31],[57,49],[44,57],[22,57],[10,48]], ROK);
          // Flat sunlit rock upper rim
          poly([[9,31],[16,25],[52,25],[59,31],[53,35],[15,35]], R("#767294", "#a39ec0", "#d4cfe8"));
          // Faceted dark cave alcove inside rock face
          oval(34, 43, 18, 11, "#2a1242");
          // Sparkling jagged amethyst crystal cluster erupting from inside!
          const shards = [
            [[22,49],[19,35],[25,38],[27,49]],
            [[27,51],[26,31],[32,33],[33,51]],
            [[33,52],[35,29],[41,34],[39,51]],
            [[40,50],[43,35],[48,38],[45,49]],
            [[28,53],[34,42],[40,53]]
          ];
          for (const s of shards) {
            poly(s, PRP);
            line(s[0][0] + 1, s[0][1] - 1, s[1][0] + 1, s[1][1] + 1, "#ffffff", 1);
          }
          // Stone ledge moss tuft accents
          oval(14, 29, 4, 2, "#5fa842");
          oval(52, 29, 4, 2, "#5fa842");
          // Rock crack lines on exterior
          line(12, 38, 16, 44, "#3b394d", 1);
          line(55, 37, 52, 46, "#3b394d", 1);
        });
        twinkle(f, 4, 28, 34, P, "#f5d6ff", 3);
        twinkle(f, 20, 38, 31, P, "#ffffff", 4);
        twinkle(f, 36, 45, 40, P, "#d180ff", 3);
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
return crystal_geode_ledge_16bit;
},
function(){
const wool_beret_leaf_pin_16bit = (() => {
  // 葉っぱピン付きの深緑ベレー帽 12fps・48コマ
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
        const GRN = R("#143326", "#1f5438", "#2f7a4d", "#51a66a", "#8ad697");
        const GLD = R("#6e430e", "#b5781b", "#ebb634", "#ffe875", "#fff9c4");
        const T = f * Math.PI * 2 / P;
        const sq = Math.sin(T * 2);
        const dy = Math.round(sq * 1.4);
        oval(34, 53, 21, 3.5, "#3b2c3d");
        off(0, dy, () => {
          // Soft dark wool headband cuff bottom
          part(() => {
            oval(34, 43, 18, 6, "#143326");
            arc(34, 43, 17, 5, 0.15, Math.PI - 0.15, "#28613f", 2);
          });
          // Plump tilted wool felt beret crown
          part(() => {
            oval(34, 32, 24, 15 - sq * 0.4, sphere(27, 25, 25, 16, GRN, 0.45), -0.14);
            // Soft radial felt creases / texture speckles
            for (let i = 0; i < 18; i++) {
              const px0 = 15 + hash(i, 2) * 38;
              const py0 = 22 + hash(3, i) * 20;
              if (Math.hypot((px0 - 34) / 22, (py0 - 32) / 13) < 0.9) px(px0, py0, i % 2 ? "#1c4a32" : "#62b879");
            }
            // Iconic center tiny wool stalk stem atop beret
            line(35, 18, 37, 13, "#1f5438", 3);
            px(37, 13, "#51a66a");
            // Warm highlight crescent on upper left curve
            arc(33, 30, 19, 10, 3.3, 4.7, "#8fd69c", 2);
          });
          // Gleaming gold leaf brooch pin on front-right rim
          part(() => {
            poly([[42,35],[51,31],[49,40],[42,42]], GLD);
            line(42, 41, 49, 32, "#7a4e10", 1);
            px(46, 35, "#fffbe0");
          }, "#4f2e0a", 1);
        });
        twinkle(f, 16, 49, 32 + dy, P, "#fff9cc", 3);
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
return wool_beret_leaf_pin_16bit;
}
]);
