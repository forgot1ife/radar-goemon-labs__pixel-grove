window.pixelBatch("6771-16bit",[
function(){
const cobblestone_bell_arch_16bit = (() => {
  // 小さな鐘が吊るされた石造り門 12fps・48コマ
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
        const STN = R("#4d465c", "#736b82", "#9e94ad", "#c9c0d6", "#ece6f2");
        const MOS = R("#215229", "#378038", "#65b346", "#9be05a");
        const BRZ = R("#4f3314", "#825824", "#ba883b", "#e8c068", "#fff0a8");
        const T = f * Math.PI * 2 / P;
        const swing = Math.sin(T * 2) * 0.26;
        // Shadow base
        oval(34, 59, 25, 3, "#3b2c3d");
        // Stone cobblestone arch pillars & curved voussoir top
        part(() => {
          for (let y = 10; y <= 58; y++) {
            for (let x = 8; x <= 60; x++) {
              const nx = (x - 34) / 26;
              const topY = 10 + nx * nx * 13;
              const innerDx = (x - 34) / 14;
              const innerDy = (y - 36) / 14;
              const inArch = (y >= 36 && Math.abs(x - 34) < 14) || (y < 36 && innerDx * innerDx + innerDy * innerDy < 1);
              if (y >= topY && !inArch) {
                const row = Math.floor(y / 6);
                const mortar = (y % 6 === 0) || (((x + (row & 1) * 5) % 10) === 0);
                if (mortar) px(x, y, "#423c52");
                else {
                  const stnTone = 0.35 + hash(Math.floor((x + (row & 1) * 5) / 10), row) * 0.42 - nx * 0.14;
                  px(x, y, pick(STN, clamp(stnTone), x, y, 0.2));
                }
              }
            }
          }
          // Wider foot plinth blocks
          rect(8, 53, 13, 6, STN);
          rect(47, 53, 13, 6, STN);
          // Warm keystone accent at top arch apex
          poly([[30,10],[38,10],[36,19],[32,19]], "#cfc7dc");
          // Winding leafy vines draping across both pillars
          curve([[12,24],[18,30],[14,40],[17,49]], "#2c6b31", 2);
          curve([[55,22],[49,29],[54,39],[51,50]], "#2c6b31", 2);
          for (const [lx, ly] of [[11,23],[19,28],[13,35],[18,43],[14,50],[56,21],[48,28],[55,35],[50,43],[54,50]]) {
            oval(lx, ly, 2.7, 2.0, MOS);
            px(lx - 1, ly - 1, "#b4eb6d");
          }
        });
        // Small hanging bronze bell suspended from apex swinging gently
        const px0 = 34, py0 = 20;
        const bx = px0 + Math.sin(swing) * 8, by = py0 + Math.cos(swing) * 8;
        part(() => {
          line(px0, py0, bx, by - 4, "#3b2c3d", 2);
          // Bell body silhouette
          poly([[bx - 4, by - 4],[bx + 4, by - 4],[bx + 7, by + 5],[bx - 7, by + 5]], BRZ);
          oval(bx, by + 5, 7, 2.2, "#4f3314");
          // Swinging clapper ball inside lip
          oval(bx + Math.sin(swing) * 3, by + 6.5, 2, 2, "#ffd970");
          line(bx - 3, by - 3, bx - 5, by + 4, "#fff2ad", 1);
        }, "#38220d", 1);
        // Gentle floating musical notes
        const nf = f % 24;
        if (nf < 18) note(42 + Math.round(nf * 0.4), 24 - Math.round(nf * 0.5), "#ffe475");
        if (nf >= 8 && nf < 24) note(22 - Math.round((nf - 8) * 0.35), 25 - Math.round((nf - 8) * 0.45), "#fff2b0");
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
return cobblestone_bell_arch_16bit;
},
function(){
const frost_crystal_gauntlet_16bit = (() => {
  // 氷晶を宿した蒼銀の籠手装備 12fps・48コマ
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
        const ARM = R("#2d3e63", "#506b99", "#83a6d4", "#bfd8f2", "#eef7ff");
        const ICE = R("#1e62a8", "#3aa2e8", "#80dcff", "#d4f6ff", "#ffffff");
        const GLD = R("#5e431c", "#9c7634", "#d6ad52", "#ffe896");
        const T = f * Math.PI * 2 / P;
        const bob = Math.round(Math.sin(T) * 1.4);
        off(0, bob, () => {
          // Armored forearm cuff & flared elbow guard
          part(() => {
            poly([[12,42],[30,30],[45,45],[29,59],[18,54]], ARM);
            // Gold trim plates around wrist & cuff rim
            path([[13,43],[29,31],[44,45]], GLD, 2);
            path([[19,54],[29,58],[43,46]], GLD, 2);
            // Articulated armor ridge lines
            line(20, 38, 35, 52, "#39527d", 2);
            line(24, 35, 39, 49, "#dff0ff", 1);
          });
          // Articulated armored hand & fingers slightly clenched
          part(() => {
            poly([[30,30],[42,18],[53,23],[55,34],[44,44]], ARM);
            // Individual finger plates
            for (let i = 0; i < 4; i++) {
              const fx = 38 + i * 3.8, fy = 20 + i * 3.2;
              oval(fx + 5, fy - 2, 4.2, 2.5, ARM, -0.6);
              px(fx + 5, fy - 3, "#ffffff");
            }
            // Armored thumb
            oval(34, 24, 4.5, 3, ARM, -1.0);
          });
          // Jagged radiant ice crystal cluster bursting from back of hand
          part(() => {
            poly([[30,34],[22,12],[34,26]], ICE);
            poly([[33,31],[36,8],[42,27]], ICE);
            poly([[25,36],[13,25],[30,35]], ICE);
            // Sharp crisp crystal facet white ridges
            line(22, 13, 30, 32, "#ffffff", 1);
            line(36, 9, 37, 29, "#ffffff", 1);
            line(14, 25, 28, 35, "#d8f8ff", 1);
          }, "#19386b", 1);
        });
        // Drifting delicate frost crystal particles
        for (let i = 0; i < 6; i++) {
          const u = ((f + i * 8) % P) / P;
          const fx = Math.round(16 + ((i * 11) % 40) + Math.sin(T + i) * 2);
          const fy = Math.round(52 - u * 44);
          if (fx >= 6 && fx <= 61 && fy >= 6 && fy <= 61) {
            glint(fx, fy, i % 2 ? "#ffffff" : "#8ee8ff");
            if (i % 3 === 0) {
              glint(fx - 1, fy, "#8ee8ff"); glint(fx + 1, fy, "#8ee8ff");
              glint(fx, fy - 1, "#8ee8ff"); glint(fx, fy + 1, "#8ee8ff");
            }
          }
        }
        twinkle(f, 12, 36, 12, P, "#d6faff", 4);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    mist.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush("#192647");
    return canvas;
  };
})();
return frost_crystal_gauntlet_16bit;
},
function(){
const dandelion_puff_breeze_16bit = (() => {
  // 綿毛が飛ぶ白いタンポポ 12fps・48コマ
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
        const GRN = R("#1e4d26", "#357834", "#5fa83e", "#9be05a");
        const PUF = R("#adb7c9", "#d6deeb", "#eef3fa", "#ffffff");
        const T = f * Math.PI * 2 / P;
        const sway = Math.sin(T) * 2;
        // Curved green stem & serrated basal leaves
        part(() => {
          curve([[30,58],[28,46],[27 + sway * 0.4,35],[28 + sway,26]], "#3b8236", 3);
          curve([[29,57],[27,46],[26 + sway * 0.4,35]], "#84cf50", 1);
          // Basal leaves at bottom
          poly([[28,57],[14,52],[18,56],[12,59],[29,59]], GRN);
          poly([[30,57],[44,53],[39,57],[46,59],[29,59]], GRN);
          // Receptacle collar under seed head
          oval(28 + sway, 27, 4, 2.5, "#357834");
        });
        // Fluffy round white dandelion seed puff
        const hx = 28 + sway, hy = 22;
        part(() => {
          oval(hx, hy, 12.5, 12, sphere(hx - 3, hy - 4, 13, 13, PUF, 0.4));
          // Radial delicate seed rays & fluffy tips
          for (let i = 0; i < 16; i++) {
            const a = i * Math.PI / 8 + sway * 0.03;
            const r1 = 4, r2 = (i % 2 ? 13 : 11.5);
            line(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1, hx + Math.cos(a) * r2, hy + Math.sin(a) * r2, "#b8c4d9", 1);
            px(hx + Math.cos(a) * r2, hy + Math.sin(a) * r2, "#ffffff");
          }
          // Darker seed core center dot
          oval(hx, hy + 1, 3.2, 2.8, "#8c6d42");
          px(hx - 1, hy, "#e8c488");
        }, "#525e78", 1);
        // 3 escaping floating parachute seeds drifting gracefully right & up
        for (let i = 0; i < 3; i++) {
          const u = ((f + i * 16) % P) / P;
          const sx = Math.round(hx + 8 + u * 27);
          const sy = Math.round(hy - 2 - u * 13 + Math.sin(u * Math.PI * 3 + i) * 3.5);
          if (sx >= 6 && sx <= 61 && sy >= 6 && sy <= 61) {
            // Tiny brown seed hanging beneath white umbrella tuft
            line(sx, sy + 2, sx - 2, sy + 6, "#8c7a62", 1);
            px(sx - 2, sy + 6, "#5c4228");
            line(sx - 3, sy, sx + 3, sy, "#ffffff", 1);
            line(sx - 2, sy - 2, sx + 2, sy - 2, "#e8f0ff", 1);
            px(sx, sy - 3, "#ffffff");
          }
        }
        twinkle(f, 18, 48, 16, P, "#fffbe8", 2);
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
return dandelion_puff_breeze_16bit;
},
function(){
const brass_caliper_gauge_16bit = (() => {
  // 精密に測る真鍮のノギス道具 12fps・48コマ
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
        const BRS = R("#5e390b", "#9c6618", "#d69a29", "#ffd152", "#fff4b0");
        const BRSD = R("#472a08", "#784c12", "#b07c20");
        const T = f * Math.PI * 2 / P;
        const slide = Math.round((0.5 + 0.5 * Math.sin(T)) * 18);
        // Fixed long ruler beam & left fixed jaw
        part(() => {
          // Left fixed measuring jaw (downward beak + upward inside jaw)
          poly([[9,26],[17,26],[17,52],[11,48],[9,42]], BRS);
          poly([[10,20],[13,13],[16,20],[16,27],[10,27]], BRS);
          // Main horizontal brass beam
          rect(10, 26, 51, 9, BRS);
          line(11, 27, 60, 27, "#fff4b0", 1);
          line(11, 34, 60, 34, "#754b10", 1);
          // Fine engraved metric tick marks along beam
          for (let x = 18; x < 59; x += 3) {
            line(x, 28, x, x % 6 === 0 ? 32 : 30, "#4f2e08", 1);
          }
        });
        // Sliding vernier carriage & right movable jaw
        off(slide, 0, () => {
          part(() => {
            // Right movable jaw
            poly([[22,35],[30,35],[30,42],[28,48],[22,52]], BRS);
            poly([[22,20],[25,13],[28,20],[28,26],[22,26]], BRS);
            // Carriage sleeve wrapping the main beam
            rect(20, 24, 15, 13, BRSD);
            rect(21, 25, 13, 11, BRS);
            line(21, 25, 33, 25, "#fff4b0", 1);
            // Cutout reading slot showing tick scale
            rect(23, 29, 9, 4, "#472a08");
            for (let x = 24; x < 31; x += 2) px(x, 30, "#ffd966");
            // Knurled locking thumb screw on top
            rect(26, 20, 4, 4, "#9c6618");
            oval(28, 19, 3.2, 2, BRS);
          });
        });
        // Diagonal glint sweeping across ruler beam
        const gx = 12 + (f % 24) * 2;
        if (gx < 59) {
          glint(gx, 28, "#ffffff");
          glint(gx + 1, 29, "#fff4b0");
        }
        twinkle(f, 22, 16 + slide, 44, P, "#fff6c2", 2);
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
return brass_caliper_gauge_16bit;
},
function(){
const paper_crane_spirit_16bit = (() => {
  // 折り紙の鶴から生まれた小精霊 12fps・48コマ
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
        const RED = R("#5e0d1d", "#9e1c2b", "#d9323a", "#f76354", "#ffaa96");
        const WHT = R("#c9c2d4", "#f0ebf5", "#ffffff");
        const GLD = R("#e0a52c", "#ffd65c");
        const T = f * Math.PI * 2 / P;
        const flap = Math.sin(T * 2);
        const bob = Math.round(-flap * 2.8);
        off(0, bob, () => {
          // Far wing (behind body)
          part(() => {
            const wy = 19 - Math.round(flap * 9);
            poly([[32,33],[44,wy],[53,wy + 7],[40,36]], R("#781424", "#ab2232", "#d93842"));
            line(35, 32, 44, wy + 1, "#ff9e85", 1);
          });
          // Pointed origami tail rising right
          part(() => {
            poly([[41,37],[57,21],[52,36],[43,43]], RED);
            line(43, 39, 55, 24, "#ffd65c", 1);
          });
          // Folded triangular origami body
          part(() => {
            poly([[21,36],[34,29],[47,36],[38,47],[28,46]], RED);
            // White & gold washi blossom pattern dots
            for (const [dx, dy] of [[31,37],[39,34],[35,42],[42,40]]) {
              px(dx, dy, "#fff4d6");
              px(dx + 1, dy, "#ffd65c");
            }
            // Crisp central paper fold crease
            line(23, 36, 46, 36, "#8c1726", 1);
          });
          // Graceful curved origami neck & cute spirited head facing left
          part(() => {
            poly([[23,37],[16,22],[22,19],[29,34]], RED);
            // Head + folded crisp beak
            poly([[15,21],[19,17],[23,20],[18,24]], RED);
            poly([[15,21],[9,23],[16,24]], "#f7c24c");
            // Cute glowing spirit eye!
            oval(18, 20, 1.5, 1.7, "#1a1324");
            px(17.5, 19.5, "#ffffff");
          });
          // Near flapping wide origami wing
          part(() => {
            const wy = 17 - Math.round(flap * 12);
            poly([[27,36],[38,wy],[48,wy + 10],[35,41]], RED);
            // Crisp washi gold border trim on wing tip
            line(38, wy, 48, wy + 10, "#ffd65c", 1);
            line(29, 35, 38, wy + 2, "#ffa896", 1);
            // White sakura petal flecks on wing
            px(35, wy + 7, "#fff4e0");
            px(40, wy + 10, "#fff4e0");
          });
        });
        twinkle(f, 6, 14, 15, P, "#ffe899", 3);
        twinkle(f, 26, 52, 42, P, "#ffd6e0", 2);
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
return paper_crane_spirit_16bit;
},
function(){
const violin_street_busker_16bit = (() => {
  // 街角で弾く赤いベレーの楽士 12fps・48コマ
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
        const RED = R("#5e0d1d", "#9e1c2b", "#d93238", "#f76354");
        const SKN = R("#b8755c", "#e8a586", "#ffd2b8", "#ffeadc");
        const HAR = R("#2e1c21", "#59352b", "#8a563f");
        const VLN = R("#4d1c10", "#873818", "#bd5c24", "#e38c3d");
        const T = f * Math.PI * 2 / P;
        const bob = Math.round(Math.abs(Math.sin(T * 2)) * 1.4);
        const bow = Math.sin(T * 2) * 5;
        // Ground shadow
        oval(34, 59, 14, 3, "#3b2c3d");
        // Legs & neat dark shoes
        part(() => {
          rect(27, 47, 5, 10, "#2f3a59");
          rect(35, 47, 5, 10, "#26304a");
          oval(28, 58, 4, 2.2, "#382428");
          oval(37, 58, 4, 2.2, "#382428");
        });
        off(0, -bob, () => {
          // Torso: white shirt + red vest + cute bow tie
          part(() => {
            rrect(25, 32, 17, 17, 4, "#fff6eb");
            poly([[25,33],[32,33],[34,42],[25,47]], RED);
            poly([[35,33],[42,33],[42,47],[34,42]], RED);
            // Tiny brass vest buttons
            px(34, 43, "#ffd45c"); px(34, 46, "#ffd45c");
            // Small dark bow tie
            rect(32, 33, 4, 2, "#292238");
          });
          // Back arm holding violin neck left
          part(() => {
            line(26, 36, 17, 34, "#fff6eb", 4);
            oval(16, 34, 2.3, 2.3, SKN);
          });
          // Charming round head & smiling face
          part(() => {
            oval(34, 24, 9.5, 9, SKN);
            oval(27, 22, 4, 5, HAR);
            oval(41, 22, 4, 5, HAR);
            // Eyes happily blinking/smiling
            oval(31, 25, 1.4, 1.8, "#1e1626");
            oval(38, 25, 1.4, 1.8, "#1e1626");
            px(30.5, 24.5, "#ffffff"); px(37.5, 24.5, "#ffffff");
            oval(28, 28, 2, 1.2, "#ff8fa8");
            oval(41, 28, 2, 1.2, "#ff8fa8");
            arc(34.5, 27.5, 2.2, 1.5, 0.2, 2.8, "#7d2e38", 1);
          });
          // Iconic plush red beret cap with tiny stem
          part(() => {
            oval(34, 15, 12.5, 6, RED, -0.14);
            px(35, 9, "#781424"); px(35, 10, "#9e1c2b");
            arc(33, 14, 9, 4, 3.3, 4.8, "#ff9e85", 1);
          });
          // Warm wooden violin nestled under chin
          part(() => {
            oval(29, 34, 5.5, 4, VLN, -0.22);
            oval(22, 35, 4, 3.2, VLN, -0.22);
            line(19, 34, 11, 32, "#421e14", 2);
            // Strings & golden scroll
            line(12, 32, 31, 34, "#fff2c2", 1);
            px(10, 32, "#ffd45c");
          });
          // Animated bow hand gliding diagonally across violin strings!
          part(() => {
            line(26 + bow * 0.5, 25 + bow * 0.7, 30 + bow * 0.5, 43 + bow * 0.7, "#8a522a", 2);
            line(27 + bow * 0.5, 26 + bow * 0.7, 31 + bow * 0.5, 42 + bow * 0.7, "#f7f0e0", 1);
            // Right sleeve & hand holding bow frog
            line(42, 36, 36 + bow * 0.5, 40 + bow * 0.6, "#fff6eb", 4);
            oval(33 + bow * 0.5, 41 + bow * 0.6, 2.4, 2.2, SKN);
          });
        });
        // Drifting musical notes floating upward
        const nf = f % 24;
        note(50, 26 - Math.round(nf * 0.55), "#ffd45c");
        note(46 - Math.round(((f + 12) % 24) * 0.25), 22 - Math.round(((f + 12) % 24) * 0.5), "#ff7ea8");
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
return violin_street_busker_16bit;
},
function(){
const volume_wave_speaker_16bit = (() => {
  // 音波が広がるスピーカーUI 12fps・36コマ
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
        const GRY = R("#222536", "#3d445c", "#626d8a", "#93a0bd", "#cfd8e8");
        const BLU = R("#1a4d94", "#2e7de0", "#69c2ff", "#d4f4ff");
        const step = Math.floor((f % 36) / 9); // 0, 1, 2, 3 cycle
        const pulseAmt = step === 3 ? 1 : 0;
        // Speaker rounded cabinet + flared acoustic horn
        off(-pulseAmt * 0.5, 0, () => {
          part(() => {
            // Rectangular left box
            rrect(9, 24, 15, 20, 3, GRY);
            // Flared conical speaker horn
            poly([[21,24],[34,13],[36,13],[36,55],[34,55],[21,44]], GRY);
            // Top-left bevel highlight
            line(11, 25, 22, 25, "#e0e8f5", 1);
            line(23, 24, 34, 14, "#e0e8f5", 2);
            // Recessed center metallic ring cone detail
            oval(36, 34, 2.5, 16, "#2c3245");
            // Subtle bottom shadow bevel
            line(11, 43, 22, 43, "#2a2f42", 1);
            line(23, 44, 34, 54, "#2a2f42", 2);
          });
        });
        // Three crisp rhythmically lighting blue sound wave arcs on the right
        const arcs = [
          { r: 10, a: 0.72, on: step >= 0 },
          { r: 17, a: 0.80, on: step >= 1 },
          { r: 24, a: 0.86, on: step >= 2 }
        ];
        for (let i = 0; i < arcs.length; i++) {
          const ar = arcs[i];
          const bright = step === i || step === 3;
          part(() => {
            arc(35, 34, ar.r, ar.r * 0.95, -ar.a, ar.a, bright ? "#75cbff" : (ar.on ? "#3686e8" : "#9baec9"), 4);
            if (bright) {
              arc(34.5, 34, ar.r, ar.r * 0.95, -ar.a * 0.75, ar.a * 0.75, "#e6f8ff", 1);
            }
          }, bright ? "#1a3c73" : "#3a455e", 1);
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
return volume_wave_speaker_16bit;
},
function(){
const capybara_yuzu_soak_16bit = (() => {
  // ゆず湯につかるのんびりカピバラ 12fps・48コマ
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
        const CAP = R("#4d2c1b", "#7d4e2d", "#ad7444", "#d49b66", "#ecc08c");
        const WOD = R("#4f2814", "#824522", "#b86b35", "#e09c5a");
        const WAT = R("#3885b8", "#65b5e0", "#a6e0f7", "#e8faff");
        const YUZ = R("#9e6b12", "#e0a51f", "#ffd938", "#fff39e");
        const T = f * Math.PI * 2 / P;
        const bob = Math.sin(T) * 1.1;
        // Back curved rim of hinoki wood soaking tub
        part(() => {
          oval(34, 36, 26, 11, WOD);
          oval(34, 38, 23, 9, WAT);
        });
        // Relaxed soaking capybara rising gently in warm water
        off(0, bob, () => {
          part(() => {
            // Chubby brown rounded back/shoulders
            oval(32, 37, 15, 11, CAP);
            // Tiny ears tucked back
            oval(22, 23, 3.2, 2.5, "#6b4226");
            oval(33, 21, 3.2, 2.5, "#6b4226");
            // Signature boxy-round capybara head & muzzle
            oval(28, 29, 10.5, 8.5, CAP);
            oval(21, 32, 6, 4.5, "#613a21");
            // Cute nostrils & sleepy squinted blissful eyes!
            px(17, 31, "#251728"); px(20, 32, "#251728");
            const squint = (f % 48) > 10 && (f % 48) < 40;
            line(25, 27, 29, 27, "#251728", 1);
            if (!squint) px(27, 28, "#251728");
            line(33, 26, 36, 26, "#251728", 1);
            // Bright rosy bliss cheek
            oval(30, 31, 2.2, 1.3, "#e88a96");
          });
          // Iconic round bright yellow yuzu fruit balanced atop head!
          part(() => {
            oval(28, 17, 5.2, 4.6, sphere(26, 15, 5.5, 5, YUZ, 0.25));
            px(28, 12, "#3b7a2c"); px(29, 12, "#5fa83e");
            px(26, 15, "#fffad6");
          });
        });
        // Floating second yuzu bobbing peacefully right
        part(() => {
          oval(48, 39 - bob * 0.8, 3.6, 3.0, YUZ);
          px(48, 36 - bob * 0.8, "#4b8c32");
        }, "#5c3f0e", 1);
        // Front water ripple arcs & wooden hinoki tub exterior slats
        part(() => {
          poly([[8,39],[60,39],[56,55],[46,59],[22,59],[12,55]], WOD);
          // Vertical wooden stave grooves
          for (const x of [16, 24, 34, 44, 52]) line(x, 40, x + (x - 34) * -0.06, 57, "#592e16", 1);
          // Two copper barrel hoops wrapping around tub
          arc(34, 45, 25, 5, 0.15, Math.PI - 0.15, "#4a4354", 2);
          arc(34, 53, 22, 4.5, 0.2, Math.PI - 0.2, "#4a4354", 2);
          // Rippling bright water crest spilling right inside lip
          arc(34, 39, 23, 3.2, 0.1, Math.PI - 0.1, "#c4f0ff", 2);
        });
        // Rising curling white hot-spring steam
        steam(18, 22, 11, f, 0, P);
        steam(44, 30, 14, f, 1.5, P);
        steam(36, 19, 10, f, 2.8, P);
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
return capybara_yuzu_soak_16bit;
},
function(){
const braided_pretzel_salt_16bit = (() => {
  // 岩塩きらめく焼きたてプレッツェル 12fps・48コマ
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
        const BRD = R("#4d1d0c", "#823814", "#ba5c20", "#de8a38", "#f7be63");
        const SAL = R("#cfd6e6", "#eef3fa", "#ffffff");
        const T = f * Math.PI * 2 / P;
        const bob = Math.round(Math.sin(T) * 1.1);
        off(0, bob, () => {
          // Outer heart-shaped plump pretzel loop (baked lye crust brown)
          part(() => {
            const pts = [];
            for (let i = 0; i <= 40; i++) {
              const a = i * Math.PI * 2 / 40;
              const x = 34 + Math.sin(a) * 23 * (0.85 + 0.15 * Math.cos(a));
              const y = 37 - Math.cos(a) * 16 + Math.abs(Math.sin(a)) * 4;
              pts.push([x, y]);
            }
            for (let i = 0; i < pts.length - 1; i++) {
              const w = 5.4 - Math.sin(i / pts.length * Math.PI) * 1.0;
              cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, w, BRD);
            }
            // Diagonal braided crossing arms tucked through the middle
            cap(15, 29, 49, 47, 5.2, 4.4, BRD);
            cap(53, 29, 19, 47, 5.2, 4.4, BRD);
            // Crisp glossy baked highlight bands along upper arches
            arc(23, 27, 9, 7, 3.0, 5.0, "#ffd485", 2);
            arc(45, 27, 9, 7, 4.2, 6.2, "#ffd485", 2);
            line(26, 36, 40, 42, "#ffd98c", 1);
            // Deep caramelized shadow creases around crossover twist
            line(31, 39, 36, 34, "#4d1d0c", 1);
          }, "#361409", 1);
          // Sparkling coarse white sea salt crystals dotted on crust
          const salts = [
            [18,24],[25,21],[43,22],[51,26],[14,37],[54,37],[28,37],[40,39],[34,47],[23,46],[45,45]
          ];
          for (const [sx, sy] of salts) {
            rect(sx, sy, 2, 2, "#ffffff");
            px(sx + 1, sy + 1, "#d8e0ed");
          }
        });
        // Warm rising bakery steam curls
        steam(24, 19, 11, f, 0.2, P);
        steam(42, 18, 12, f, 1.9, P);
        twinkle(f, 8, 25, 21, P, "#fff6d6", 2);
        twinkle(f, 28, 44, 24, P, "#fff6d6", 2);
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
return braided_pretzel_salt_16bit;
},
function(){
const listening_cupped_ear_16bit = (() => {
  // 音に耳を澄ます丸い耳元 12fps・36コマ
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
        const SKN = R("#b86e5c", "#e09579", "#f7bfa4", "#ffe1cf");
        const INR = R("#944c45", "#bf6e62", "#e09582");
        const WAV = R("#2667ba", "#54b2ff", "#c4eeff");
        const step = Math.floor((f % 36) / 9);
        const tilt = step === 0 ? 1 : 0;
        off(-tilt, 0, () => {
          // Cute rounded ear anatomy (warm peach skin)
          part(() => {
            oval(28, 33, 14, 19, sphere(24, 26, 15, 20, SKN, 0.35), -0.1);
            // Outer curved helix highlight
            arc(27, 31, 10.5, 14.5, 3.0, 5.4, "#fff0e3", 2);
            // Inner dark recessed ear spiral
            arc(28, 32, 8.5, 11.5, 3.2, 5.8, INR, 3);
            oval(27, 36, 4.5, 6.5, "#87423c");
            // Cute inner ridge & soft earlobe
            oval(22, 34, 3.2, 4, SKN);
            oval(29, 48, 6.5, 5, SKN);
            arc(29, 49, 5, 3.5, 0.2, 2.5, "#f7e3d4", 1);
          });
          // Small cupped hand tucked gently behind/under ear
          part(() => {
            poly([[15,35],[18,52],[26,58],[31,55],[24,49],[21,36]], SKN);
            // Soft finger lines
            line(18, 41, 22, 41, "#bd725e", 1);
            line(19, 46, 23, 46, "#bd725e", 1);
            line(16, 37, 19, 51, "#ffe8d9", 1);
          });
        });
        // Incoming blue sound wave arcs travelling LEFT toward the ear!
        const rList = [
          { x: 46, r: 10, on: step === 2 || step === 3 },
          { x: 52, r: 15, on: step === 1 || step === 2 },
          { x: 58, r: 20, on: step === 0 || step === 1 }
        ];
        for (const w of rList) {
          part(() => {
            arc(w.x, 32, w.r * 0.55, w.r * 0.72, 2.35, 3.93, w.on ? "#66c2ff" : "#9db5d4", 3);
            if (w.on) arc(w.x, 32, w.r * 0.55, w.r * 0.72, 2.55, 3.73, "#e6f8ff", 1);
          }, w.on ? "#1f4880" : "#445470", 1);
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
return listening_cupped_ear_16bit;
}
]);
