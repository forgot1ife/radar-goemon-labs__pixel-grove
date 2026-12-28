window.pixelBatch("6811-hi",[
function(){
const desk_ultrasonic_mist_hi = (() => {
  // 柔らかな霧を出す卓上加湿器 12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const WHT = ramp(["#8796b3","#bccae0","#e3ebf7","#ffffff"], 10);
        const WOD = ramp(["#59351a","#8f5b2e","#c98f52","#f2ce91"], 8);
        oval(82, 140, 41, 8, "#3b2c3d");
        part(() => {
          oval(82, 130, 36, 12, WOD, TX.wood);
          oval(82, 99, 41, 41, WHT, TX.glaze, 0.8);
          arc(82, 108, 39, 10.5, 0.1, Math.PI - 0.1, (Math.sin(f * Math.PI * 2 / P * 2) > 0) ? "#99e4ff" : "#5cb8f5", 4.5);
          oval(82, 60, 15, 6.8, "#c2cee0");
          oval(82, 60, 8.5, 3.6, "#3b465e");
          oval(82, 121, 3.8, 3.8, "#42a8f5");
          arc(77, 94, 31, 31, 3.1, 4.5, "#ffffff", 4.5);
        }, "#33425c", 2);
        steam(82, 55, 36, f, 0, P);
        steam(76, 49, 28, f, 2.2, P);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return desk_ultrasonic_mist_hi;
},
function(){
const wooden_marbles_maze_hi = (() => {
  // 玉が転がる木製迷路ゲーム板 12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const WOD = ramp(["#542e16","#8a5428","#c78c4f","#ebbf7d","#fff0be"], 8);
        const SIL = ramp(["#2e3852","#6b7c9c","#b8c7de","#ffffff"], 8);
        const u = f / P;
        const tilt = Math.round(Math.sin(u * Math.PI * 2) * 4.8);
        oval(82, 140, 60, 9, "#3b2c3d");
        part(() => {
          poly([[22,121 + tilt],[142,121 - tilt],[142,135 - tilt],[22,135 + tilt]], "#704220", TX.wood);
          poly([[22,34 + tilt],[142,34 - tilt],[142,121 - tilt],[22,121 + tilt]], WOD, TX.wood);
          poly([[31,43 + tilt],[133,43 - tilt],[133,111 - tilt],[31,111 + tilt]], "#ebd49e", TX.wood);
          line(31, 65 + tilt * 0.5, 101, 65 - tilt * 0.2, "#7d4924", 7.5);
          line(63, 89 + tilt * 0.2, 133, 89 - tilt * 0.5, "#7d4924", 7.5);
          oval(121, 53 - tilt * 0.4, 7, 7, "#251728");
          oval(41, 101 + tilt * 0.4, 7, 7, "#251728");
          oval(116, 101 - tilt * 0.4, 7.8, 6.8, "#ffd44c");
          let mx, my;
          if (u < 0.33) { const k = u / 0.33; mx = 41 + k * 72; my = 53; }
          else if (u < 0.66) { const k = (u - 0.33) / 0.33; mx = 113 - k * 67; my = 77; }
          else { const k = (u - 0.66) / 0.34; mx = 46 + k * 63; my = 101; }
          oval(mx, my + 2, 8.5, 7.5, "#876238");
          oval(mx, my, 8.8, 8.8, SIL, TX.metal, 1);
          oval(mx - 2.5, my - 2.5, 2.2, 2.2, "#ffffff");
        }, "#381c0e", 2);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return wooden_marbles_maze_hi;
},
function(){
const pastel_binder_clip_set_hi = (() => {
  // パステル色のダブルクリップ 12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const MNT = ramp(["#17453d","#297566","#4eb39a","#8ee3c9","#d8fff2"], 10);
        const SIL = ramp(["#3c4761","#6d7e9e","#abbcd6","#f2f7ff"], 8);
        const flip = Math.max(0, Math.sin(f * Math.PI * 2 / P * 2));
        const bob = Math.round(flip * 4.5);
        oval(82, 138, 48, 8, "#3b2c3d");
        off(0, -bob, () => {
          part(() => {
            const hy = 27 + Math.round((1 - flip) * 19);
            path([[65,77],[60,hy],[104,hy],[99,77]], "#7788a8", 7.5);
            path([[65,77],[60,hy],[104,hy]], "#e8f0fa", 2.5);
          }, "#2c364c", 1);
          part(() => {
            poly([[36,125],[63,67],[101,67],[128,125]], MNT, TX.metal);
            rect(34, 118, 96, 14.5, MNT[2]);
            line(38, 121, 126, 121, "#e6fff7", 2.5);
            oval(60, 70, 7.8, 8.5, "#328a79"); oval(104, 70, 7.8, 8.5, "#328a79");
            line(60, 82, 51, 116, "#d4fff0", 4.5);
          }, "#173d36", 2);
          part(() => {
            const fy = 36 + Math.round(flip * 48);
            path([[63,72],[56,fy],[108,fy],[101,72]], SIL[2], 7.5);
            line(58, fy, 106, fy, "#ffffff", 2.5);
          }, "#2c364c", 1);
        });
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return pastel_binder_clip_set_hi;
},
function(){
const woven_wicker_laundry_hi = (() => {
  // 蓋付きの丸い籐編みバスケット 12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const WKR = ramp(["#4f2c12","#854e22","#bd7d3e","#e0ab63","#f7d9a3"], 10);
        const open = Math.max(0, Math.min(1, (f - 10) / 10, (38 - f) / 10)) * 0.28;
        oval(82, 140, 46, 9, "#3b2c3d");
        oval(82, 63, 41, 13, "#301d12");
        part(() => {
          poly([[34,63],[130,63],[121,135],[43,135]], (X, Y) => {
            const row = Math.floor(Y / 10);
            const cell = ((X + (row & 1) * 7.5) % 15 < 2.2) || (Y % 10 < 2.2);
            const u = (X - 82) / 48;
            return shade(WKR, 0.56 - Math.abs(u) * 0.2 - u * 0.14 + (cell ? -0.25 : 0.08), X, Y, TX.weave);
          });
          oval(82, 63, 51, 12, "#945a29", TX.weave);
          arc(82, 63, 48, 10.5, 0.1, Math.PI - 0.1, "#f5d493", 4.5);
          arc(31, 84, 8.5, 11, 1.3, 5.0, "#7d4a22", 5);
          arc(133, 84, 8.5, 11, -1.8, 1.8, "#7d4a22", 5);
        }, "#381c0e", 2);
        const hx = 34, hy = 58;
        const rot = (x, y) => [hx + (x - hx) * Math.cos(-open) - (y - hy) * Math.sin(-open), hy + (x - hx) * Math.sin(-open) + (y - hy) * Math.cos(-open)];
        part(() => {
          oval(...rot(82, 56), 51, 15, WKR, TX.weave, 0.2, -open);
          arc(...rot(82, 41), 7.8, 6, 0, Math.PI * 2, "#784620", 4.5);
        }, "#381c0e", 2);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return woven_wicker_laundry_hi;
},
function(){
const magnetic_compass_needle_hi = (() => {
  // 赤白針が回る透明コンパス 12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const GLD = ramp(["#543008","#945c14","#cf9224","#f7c844","#fff4a8"], 10);
        const RED = ramp(["#5e0c18","#ab1e2c","#f03c42","#ff877a"], 8);
        const T = f * Math.PI * 2 / P;
        const ang = -Math.PI / 2 + Math.sin(T) * 0.45 + Math.sin(T * 3) * 0.14;
        part(() => {
          arc(82, 22, 10.5, 9.5, 0, Math.PI * 2, GLD[3], 4);
          rect(75, 29, 14.5, 9.5, GLD[2]);
        }, "#4d2f0a", 2);
        part(() => {
          oval(82, 89, 55, 55, GLD, TX.metal, 0.9);
          oval(82, 89, 44, 44, "#f5f0e2", TX.paper);
          for (let i = 0; i < 12; i++) {
            const a = i * Math.PI / 6;
            const r0 = i % 3 === 0 ? 31 : 36;
            line(82 + Math.cos(a) * r0, 89 + Math.sin(a) * r0, 82 + Math.cos(a) * 42, 89 + Math.sin(a) * 42, i === 9 ? "#d93038" : "#2e283b", i % 3 === 0 ? 4.5 : 2.2);
          }
          arc(82, 89, 24, 24, 0, Math.PI * 2, "#c7bfa8", 2);
          const nx = Math.cos(ang), ny = Math.sin(ang);
          const px0 = -ny, py0 = nx;
          poly([[82 + nx * 36, 89 + ny * 36],[82 + px0 * 9, 89 + py0 * 9],[82 - px0 * 9, 89 - py0 * 9]], RED, TX.glaze);
          poly([[82 - nx * 36, 89 - ny * 36],[82 + px0 * 9, 89 + py0 * 9],[82 - px0 * 9, 89 - py0 * 9]], "#d8e0ed");
          oval(82, 89, 6.2, 6.2, GLD, TX.metal, 1);
          arc(82, 89, 37, 37, 3.25, 4.45, "#ffffff", 4.5);
        }, "#4d2f0a", 2);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return magnetic_compass_needle_hi;
},
function(){
const pocket_voice_recorder_hi = (() => {
  // 赤い録音灯が点く小型録音機 12fps・36コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 36;
  
  const _draw = (f, P) => {
        const SIL = ramp(["#343e54","#657594","#a6b8d4","#dbe6f5","#ffffff"], 10);
        const GRY = ramp(["#1c2030","#353c54","#5e6a87"], 8);
        const rec = (f % 12) < 7;
        oval(82, 142, 36, 7, "#3b2c3d");
        part(() => {
          rrect(53, 17, 58, 22, 7.5, GRY, TX.metal);
          for (let x = 60; x <= 104; x += 7.5) { oval(x, 24, 1.8, 1.8, "#9eb0cc"); oval(x, 29, 1.8, 1.8, "#7586a3"); }
        }, "#1c2030", 2);
        part(() => {
          rrect(48, 34, 67, 108, 12, SIL, TX.metal);
          rrect(58, 48, 48, 34, 4.5, "#1a2433");
          for (let i = 0; i < 6; i++) {
            const h = 5 + Math.round(Math.abs(Math.sin(f * 0.55 + i * 1.1)) * 19);
            rect(63 + i * 7.2, 65 - Math.floor(h / 2), 4.8, h, i === 2 || i === 3 ? "#80f0ff" : "#40b8e8");
          }
          oval(101, 41, 5.2, 5.2, rec ? "#ff3b47" : "#6e1824");
          if (rec) oval(99.5, 39.5, 1.8, 1.8, "#fff0cc");
          oval(82, 99, 11, 11, "#c92e36");
          oval(82, 99, 4.5, 4.5, "#ff9e85");
          for (const bx of [63, 101]) oval(bx, 99, 5.2, 5.2, GRY[1]);
          for (let y = 118; y <= 132; y += 5) for (let x = 60; x <= 104; x += 7.5) oval(x, y, 1.3, 1.3, "#3a455e");
          line(53, 41, 53, 132, "#ffffff", 2.5);
        }, "#283247", 2);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return pocket_voice_recorder_hi;
},
function(){
const stone_drinking_fountain_hi = (() => {
  // ライオン口の古い石造り水場 12fps・36コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 36;
  
  const _draw = (f, P) => {
        const STN = ramp(["#3a354a","#615b75","#8f88a3","#c2bad1","#ece6f5"], 10);
        const T = f * Math.PI * 2 / P;
        part(() => {
          rrect(39, 19, 86, 86, 34, STN, TX.stone);
          rrect(46, 27, 72, 72, 26, "#7d7694", TX.stone);
          oval(82, 53, 23, 23, STN, TX.stone);
          for (let i = 0; i < 10; i++) {
            const a = i * Math.PI / 5;
            oval(82 + Math.cos(a) * 19, 53 + Math.sin(a) * 19, 5.8, 5.2, "#a8a1bd", TX.stone);
          }
          oval(82, 53, 13, 13, "#d8d2e6", TX.stone);
          oval(77, 48, 2.2, 2.2, "#3b354d"); oval(87, 48, 2.2, 2.2, "#3b354d");
          oval(82, 60, 6, 5.2, "#20243b");
          oval(46, 39, 6, 4.5, "#4b9638", TX.soft);
        }, "#2c283b", 2);
        part(() => {
          oval(82, 116, 55, 24, "#5c5670", TX.stone);
          oval(82, 104, 55, 20.5, STN, TX.stone);
          oval(82, 104, 45, 15, "#2d75bd");
          const r1 = 7 + ((f % 18) / 18) * 34;
          const r2 = 7 + (((f + 9) % 18) / 18) * 34;
          arc(82, 104, r1, r1 * 0.34, 0, Math.PI * 2, "#b8f0ff", 2.5);
          arc(82, 104, r2, r2 * 0.34, 0, Math.PI * 2, "#75ccf7", 2);
          rect(58, 130, 48, 12, "#6b6580");
        }, "#2c283b", 2);
        part(() => {
          for (let y = 60; y <= 104; y++) {
            const wb = Math.sin(y * 0.25 - T * 4) * 1.6;
            const c = ((y - Math.floor(f * 2)) % 10 + 10) % 10 < 5 ? "#ffffff" : "#80d8ff";
            rect(78.5 + wb, y, 7, 1, c);
          }
          oval(82, 104, 8.5, 4.2, "#ffffff");
        }, "#24477d", 1);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return stone_drinking_fountain_hi;
},
function(){
const bamboo_forest_path_hi = (() => {
  // 青竹が連なる静かな小径風景 12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const T = f * Math.PI * 2 / P;
        const sw = Math.sin(T) * 3.8;
        part(() => {
          rrect(15, 17, 134, 130, 19, "#295932");
          for (let y = 19; y <= 145; y++) {
            const v = (y - 19) / 126;
            const c = v < 0.35 ? "#a6e09e" : v < 0.7 ? "#5ca652" : "#2e6331";
            for (let x = 17; x <= 146; x++) {
              const inR = !((x < 33 || x > 130) && ((y < 35 && Math.hypot(x < 33 ? 33 - x : x - 130, 35 - y) > 18) || (y > 130 && Math.hypot(x < 33 ? 33 - x : x - 130, y - 130) > 18)));
              if (inR) px(x, y, c);
            }
          }
          poly([[67,80],[97,80],[127,144],[36,144]], "#9e988c", TX.stone);
          for (const [sy, w] of [[89,17],[101,22],[116,29],[132,36]]) oval(82, sy, w, 6, "#d8d1c2", TX.stone);
          oval(75 + swayVal(sw), 111, 12, 4.8, "#f7f0bd");
          for (const [sx, w] of [[26,12],[41,9.5],[55,7.5],[108,7.5],[123,9.5],[137,12]]) {
            const c = w < 8 ? "#4b8c38" : w < 10 ? "#68b546" : "#8fd95c";
            for (let y = 19; y < 142; y++) {
              const inR = !((sx < 33 || sx > 130) && ((y < 35 && Math.hypot(sx < 33 ? 33 - sx : sx - 130, 35 - y) > 18) || (y > 130 && Math.hypot(sx < 33 ? 33 - sx : sx - 130, y - 130) > 18)));
              if (!inR) continue;
              const xo = Math.round(sw * (142 - y) / 123 * 0.5);
              rect(sx - w / 2 + xo, y, w, 1, c);
              if (y % 26 === 0) rect(sx - w / 2 + xo - 2, y, w + 4, 3, "#2a5c24");
            }
          }
          for (const [lx, ly] of [[31,36],[53,31],[106,29],[130,41],[72,27],[92,34]]) {
            line(lx + sw, ly, lx + sw - 12, ly + 9.5, "#b8f26d", 4.5);
            line(lx + sw, ly, lx + sw + 9.5, ly + 12, "#69ba42", 4.5);
          }
        }, "#251728", 2);
        function swayVal(v) { return v; }
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return bamboo_forest_path_hi;
},
function(){
const wooden_suspension_plank_hi = (() => {
  // ロープで繋がる吊り橋の木板足場 12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const WOD = ramp(["#42220e","#7a4220","#b56f36","#e3a668"], 8);
        const ROP = ramp(["#5e4622","#9e783d","#d9b470","#f7e0ad"], 8);
        const sw = Math.sin(f * Math.PI * 2 / P) * 5.8;
        part(() => {
          path([[17,48],[53,67 + sw * 0.7],[111,67 + sw * 0.7],[147,48]], ROP[2], 7.5);
          path([[19,46],[53,65 + sw * 0.7],[111,65 + sw * 0.7],[145,46]], "#fff0c4", 2.5);
          path([[17,92],[53,116 + sw],[111,116 + sw],[147,92]], ROP[2], 7.5);
        }, "#453016", 2);
        for (let i = 0; i < 3; i++) {
          const px0 = [46, 82, 118][i];
          const py0 = Math.round(106 + sw * (i === 1 ? 1.1 : 0.75));
          line(px0 - 9.5, 67 + sw * 0.7, px0 - 9.5, py0, "#b88f4c", 2.5);
          line(px0 + 9.5, 67 + sw * 0.7, px0 + 9.5, py0, "#b88f4c", 2.5);
          part(() => {
            poly([[px0 - 15, py0],[px0 + 15, py0],[px0 + 15, py0 + 19],[px0 - 15, py0 + 19]], WOD, TX.wood);
            line(px0 - 12, py0 + 3, px0 + 12, py0 + 3, "#f5cc90", 2.5);
            rect(px0 - 13, py0, 4.5, 19, "#d9b470"); rect(px0 + 8, py0, 4.5, 19, "#d9b470");
          }, "#381c0e", 2);
        }
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return wooden_suspension_plank_hi;
},
function(){
const ribbed_knit_leg_warmer_hi = (() => {
  // あたたかリブ編みの毛糸レッグウォーマー 12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(Math.round(ar + ((b & 255) - ar) * t), Math.round(ag + (((b >> 8) & 255) - ag) * t), Math.round(ab + (((b >> 16) & 255) - ab) * t));
  }
  function ramp(list, steps = 10) {
    const src = list.map(rgb);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const K = rgb("#251728");
  const W = rgb("#fffef7");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.08,
    metal: (x, y) => Math.sin((x + y * 0.25) * 0.28) * 0.06 + (noise(x * 0.12, y * 0.55) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.45 + noise(x * 0.05, y * 0.12) * 3.8; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.26 ? -0.14 : 0.025) + (noise(x * 0.11, y * 0.65) - 0.5) * 0.08; },
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    weave: (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? -0.06 : 0.04) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.06,
    fur: (x, y) => (noise(x * 0.65 + y * 0.15, y * 0.25) - 0.5) * 0.22,
    glaze: (x, y) => { const w = noise(x * 0.12 + 2, y * 0.3); return w > 0.66 ? (w - 0.66) * 0.6 : 0; },
    paper: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.08 : 0)
  };
  function shade(r, t, x, y, tex) {
    const v = t + (tex ? tex(x, y) : 0) + (bayer(x, y) - 0.5) * 0.09;
    const i = Math.round(clamp(v) * (r.length - 1));
    return r[i];
  }
  let cur = main, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * S + xi] = typeof v === "number" ? v : rgb(v);
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function rrect(x, y, w, h, r, c, tex = TX.soft) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    const isRamp = c instanceof Uint32Array;
    const flat = isRamp ? 0 : (typeof c === "function" ? 0 : rgb(c));
    const rr = r * r + 0.35;
    const ix0 = Math.max(6, Math.floor(x) + ox), ix1 = Math.min(S - 7, Math.ceil(x + w) + ox);
    const iy0 = Math.max(6, Math.floor(y) + oy), iy1 = Math.min(S - 7, Math.ceil(y + h) + oy);
    const invW = 1 / (w || 1), invH = 1 / (h || 1);
    for (let Y = iy0; Y <= iy1; Y++) {
      const j = Y - oy;
      const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
      const dy2 = dy * dy;
      const row = Y * S;
      const ty = (j - y) * invH;
      for (let X = ix0; X <= ix1; X++) {
        const i = X - ox;
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        if (dx * dx + dy2 <= rr) {
          if (isRamp) {
            const tx = (i - x) * invW;
            const t = 1 - (tx * 0.42 + ty * 0.58);
            const v = t + (tex ? tex(X, Y) : 0) + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 0.08;
            const k = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * (c.length - 1));
            cur[row + X] = c[k];
          } else if (flat) {
            cur[row + X] = flat;
          } else {
            const v = c(X, Y);
            if (v) cur[row + X] = typeof v === "number" ? v : rgb(v);
          }
          if (X < bx0) bx0 = X;
          if (X > bx1) bx1 = X;
          if (Y < by0) by0 = Y;
          if (Y > by1) by1 = Y;
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, r, tex = TX.soft, spec = 0, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isRamp = r instanceof Uint32Array;
    const isFn = typeof r === "function";
    for (let j = Math.floor(cy - lim); j <= Math.ceil(cy + lim); j++) {
      for (let i = Math.floor(cx - lim); i <= Math.ceil(cx + lim); i++) {
        const u = ((i - cx) * ca + (j - cy) * sa) / (rx || 1);
        const v = ((j - cy) * ca - (i - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (isRamp) {
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.42 * nx - 0.52 * ny + 0.74 * nz + 0.35) / 1.35;
          if (ny > 0.48 && d > 0.65) t += 0.1;
          if (spec) { const sp = -0.35 * nx - 0.45 * ny + 0.82 * nz; if (sp > 0.9) t += (sp - 0.9) * 5 * spec; }
          px(i, j, shade(r, t, i + ox, j + oy, tex));
        } else if (isFn) px(i, j, r(i + ox, j + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
        else px(i, j, r);
      }
    }
  }
  function poly(pts, r, tex = TX.soft) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; if (p[0] < lx) lx = p[0]; if (p[0] > rx) rx = p[0]; }
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          if (isRamp) {
            const t = 1 - ((x - lx) / (rx - lx || 1) * 0.4 + (y - lo) / (hi - lo || 1) * 0.6);
            px(x, y, shade(r, t, x + ox, y + oy, tex));
          } else px(x, y, r);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, tex = TX.soft, spec = 0) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isRamp = r instanceof Uint32Array;
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w || 1);
        if (d > 1.02) continue;
        if (isRamp) {
          const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - d));
          let t = (-0.42 * nx - 0.55 * ny + 0.72 * nz + 0.32) / 1.32;
          if (spec) { const sp = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (sp > 0.91) t += (sp - 0.91) * 5 * spec; }
          px(x, y, shade(r, t, x + ox, y + oy, tex));
        } else px(x, y, r);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) px(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, edge = "#251728", t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = temp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const ec = edge ? rgb(edge) : 0;
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (ec) {
            if (t === 1) {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S]) main[i] = ec;
            } else {
              if (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S] || temp[i - 2] || temp[i + 2] || temp[i - S * 2] || temp[i + S * 2] || temp[i - S - 1] || temp[i - S + 1] || temp[i + S - 1] || temp[i + S + 1]) main[i] = ec;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function star(cx, cy, r, col = "#ffe66d") {
    const rr = Math.round(r);
    if (rr < 2) return;
    const cc = rgb(col);
    post.push([Math.round(cx) + ox, Math.round(cy) + oy, W]);
    for (let k = 1; k <= rr; k++) {
      const v = k > rr * 0.55 ? cc : W;
      const X = Math.round(cx) + ox, Y = Math.round(cy) + oy;
      post.push([X - k, Y, v], [X + k, Y, v], [X, Y - k, v], [X, Y + k, v]);
      if (k <= 2) post.push([X - k, Y - 1, v], [X + k, Y + 1, v]);
    }
  }
  function steam(x, y, h, f, seed, per) {
    const cf = rgb("#f6f8ff"), cd = rgb("#d4dcf4"), ce = rgb("#8f8ab2");
    for (let k = 0; k < h; k += 1.6) {
      const ph = ((k - f * 26 / (per / 2) + seed * 12) % 26 + 26) % 26;
      if (ph >= 17) continue;
      const r = (1.6 + 2.8 * Math.sin(ph / 17 * Math.PI)) * (k > h - 8 ? 0.65 : 1);
      const sx = x + Math.sin(k * 0.14 - f * Math.PI * 2 / per * 2 + seed) * 5.2 + ox;
      const sy = y - k + oy;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= (r + 1.1) * (r + 1.1)) {
            const X = Math.round(sx + dx), Y = Math.round(sy + dy);
            if (X >= 4 && Y >= 4 && X <= S - 5 && Y <= S - 5) {
              post.push([X, Y, d2 <= r * r ? (dx + dy < 0 ? cf : cd) : ce]);
            }
          }
        }
      }
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = "#251728") {
    scr.set(main);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const i = y * S + x;
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const CRM = ramp(["#ada08e","#d4c6b2","#f5ece0","#fffaf5"], 8);
        const RED = ramp(["#540c18","#941a28","#d63038","#ff7566"], 8);
        const T = f * Math.PI * 2 / P;
        const b1 = Math.round(Math.sin(T * 2) * 3.2), b2 = Math.round(Math.sin(T * 2 + 1.1) * 3.2);
        const one = (cx, dy) => {
          off(0, dy, () => {
            part(() => {
              poly([[cx - 24,27],[cx + 24,27],[cx + 28,133],[cx - 28,133]], (X, Y) => {
                const v = (Y - 27) / 106;
                const rib = (X % 7 < 2) ? -0.14 : 0.08;
                if (v < 0.2 || v > 0.8) return shade(CRM, 0.78 + rib, X, Y, TX.weave);
                if (v > 0.36 && v < 0.64) {
                  const pat = ((Math.abs(X - cx) + Math.floor(Y / 5)) % 9 < 3) || (v > 0.45 && v < 0.55);
                  return pat ? shade(RED, 0.58 + rib, X, Y, TX.weave) : shade(CRM, 0.82 + rib, X, Y, TX.weave);
                }
                return shade(RED, 0.56 + rib, X, Y, TX.weave);
              });
              oval(cx, 27, 24, 6, "#6e6152", TX.weave);
            }, "#3d0a14", 2);
          });
        };
        one(55, b1); one(109, b2);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return ribbed_knit_leg_warmer_hi;
}
]);
