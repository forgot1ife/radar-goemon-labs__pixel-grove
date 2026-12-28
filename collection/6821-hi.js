window.pixelBatch("6821-hi",[
function(){
const iced_matcha_float_cup_hi = (() => {
  // 白アイス乗せの冷たい抹茶フロート 12fps・48コマ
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
        const MTC = ramp(["#153819","#266127","#459134","#80c954","#c7f09a"], 10);
        const VAN = ramp(["#bfb3a1","#e3dbca","#fffdf5","#ffffff"], 8);
        const T = f * Math.PI * 2 / P;
        const bob = Math.sin(T * 2) * 3.2;
        oval(82, 142, 34, 7, "#3b2c3d");
        part(() => {
          oval(82, 135, 29, 8.5, "#cbe6f7", TX.glaze);
          poly([[51,56],[113,56],[101,133],[63,133]], MTC, TX.glaze);
          for (let x = 53; x <= 111; x++) {
            const wy = 63 + Math.round(Math.sin(x * 0.16 + T * 2) * 3);
            rect(x, 56, 1, wy - 55, "#e8f5c8");
          }
          line(56, 60, 65, 128, "#d8f5d6", 4.5);
          oval(70, 94, 8.5, 7.8, "#7ec468", TX.glaze, 0.5, 0.2);
          oval(94, 106, 7.8, 7.2, "#66ad52", TX.glaze, 0.5, -0.2);
        }, "#1c3d1e", 2);
        off(0, Math.round(bob), () => {
          part(() => {
            oval(82, 51, 23, 19.5, VAN, TX.soft, 0.3);
            oval(82, 63, 24, 7.5, "#fffcf5");
          }, "#6b5f52", 2);
          part(() => {
            oval(89, 31, 9, 8.5, ramp(["#6e101d","#d92638","#ff6b6b"]), TX.glaze, 1);
            oval(85, 27, 2.2, 2, "#ffffff");
            path([[91,24],[99,15],[110,17]], "#4a2e1c", 3);
          }, "#4d0c16", 2);
        });
        steam(41, 87, 26, f, 0.4, P);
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
return iced_matcha_float_cup_hi;
},
function(){
const wooden_clack_crocodile_hi = (() => {
  // 口をパクパク開く木製ワニ玩具 12fps・48コマ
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
        const GRN = ramp(["#153d22","#266934","#469e47","#85d160","#c7f09a"], 10);
        const WOD = ramp(["#542e16","#945a2c","#d99b59"], 8);
        const T = f * Math.PI * 2 / P;
        const snap = Math.max(0, Math.sin(T * 4)) * 0.34;
        const hop = Math.round(Math.abs(Math.sin(T * 2)) * 3.2);
        oval(84, 133, 56, 8, "#3b2c3d");
        off(0, -hop, () => {
          part(() => {
            poly([[111,101],[145,87],[140,111],[111,113]], GRN, TX.wood);
            oval(104, 104, 19, 13, GRN, TX.wood);
            oval(82, 101, 18, 14.5, GRN, TX.wood);
            for (const tx of [80, 99, 118, 133]) oval(tx, 88, 3, 2.5, "#ffe66d");
            oval(72, 123, 8.5, 8.5, WOD, TX.wood); oval(72, 123, 2.5, 2.5, "#251728");
            oval(108, 123, 8.5, 8.5, WOD, TX.wood); oval(108, 123, 2.5, 2.5, "#251728");
          }, "#1a3b20", 2);
          part(() => {
            poly([[70,104],[24,108],[26,116],[72,116]], GRN, TX.wood);
            for (const tx of [34, 43, 53]) poly([[tx,108],[tx + 3.5,102],[tx + 7,108]], "#fffdf5");
          }, "#1a3b20", 2);
          const hx = 70, hy = 99;
          const rot = (x, y) => [hx + (x - hx) * Math.cos(snap) - (y - hy) * Math.sin(snap), hy + (x - hx) * Math.sin(snap) + (y - hy) * Math.cos(snap)];
          part(() => {
            poly([[70,101],[22,101],[26,87],[58,80],[75,82]].map(p => rot(p[0], p[1])), GRN, TX.wood);
            for (const tx of [31, 41, 51]) poly([rot(tx, 101), rot(tx + 3.5, 107), rot(tx + 7, 101)], "#fffdf5");
            const e = rot(63, 80);
            oval(e[0], e[1], 8.2, 7.8, "#fffcf5"); oval(e[0] - 1, e[1], 3.8, 4.2, "#1a1524");
          }, "#1a3b20", 2);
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
return wooden_clack_crocodile_hi;
},
function(){
const porcelain_blue_vase_hi = (() => {
  // 白地に青い唐草の丸い磁器花瓶 12fps・48コマ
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
        const PRC = ramp(["#92a6c2","#c4d4e8","#ebf3fc","#ffffff"], 10);
        const BLU = ramp(["#13265c","#214596","#407ad4","#8ec2ff"], 8);
        const gs = ((f * 2.6) % 86) - 43;
        oval(82, 142, 31, 7, "#3b2c3d");
        part(() => {
          for (let y = 24; y <= 140; y++) {
            let rx;
            if (y < 34) rx = 20.5 - (y - 24);
            else if (y < 56) rx = 15;
            else if (y < 123) rx = 15 + Math.sin((y - 56) / 67 * Math.PI) * 35;
            else rx = 23 + (y > 133 ? 3.5 : 0);
            for (let x = Math.floor(82 - rx); x <= Math.ceil(82 + rx); x++) {
              const u = (x - 82) / (rx || 1);
              const shine = Math.abs(x - (72 + gs * 0.5)) < 4 ? 0.3 : 0;
              px(x, y, shade(PRC, 0.72 - u * 0.34 - Math.abs(u) * 0.14 + shine, x, y, TX.glaze));
            }
          }
          line(65, 31, 99, 31, "#214596", 5); line(67, 53, 97, 53, "#214596", 4.5); line(60, 128, 104, 128, "#214596", 5);
          path([[48,94],[63,80],[80,97],[97,77],[113,94]], BLU[1], 4.5);
          path([[51,108],[67,116],[92,101],[111,111]], "#407ad4", 2.5);
          poly([[82,72],[92,87],[82,101],[72,87]], BLU, TX.glaze);
          oval(82, 87, 5.2, 5.2, "#8ec2ff"); oval(82, 87, 2, 2, "#ffffff");
          oval(58, 101, 5.8, 4.8, "#214596"); oval(106, 99, 5.8, 4.8, "#214596");
          oval(82, 24, 15, 4.2, "#2c3a54");
          line(60, 70, 60, 113, "#ffffff", 4.5);
        }, "#2c3a57", 2);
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
return porcelain_blue_vase_hi;
},
function(){
const wooden_croquet_mallet_hi = (() => {
  // 縞模様の木製クロッケー木槌と球 12fps・48コマ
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
        const WOD = ramp(["#4f2b14","#8c5428","#d19456","#f5cf93"], 10);
        const RED = ramp(["#4f0a16","#991c2b","#e63b3e","#ff8a75"], 8);
        const BLU = ramp(["#152d66","#265eb8","#5aa8f5","#c4ebff"], 8);
        const u = f / P;
        const swing = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) * -0.4 : u < 0.45 ? Math.sin((u - 0.3) / 0.15 * Math.PI) * 0.16 : 0;
        const roll = u >= 0.36 ? Math.sin(Math.min(1, (u - 0.36) / 0.64) * Math.PI) * 24 : 0;
        oval(77, 133, 48, 7, "#3b2c3d");
        const bx = 104 + roll;
        part(() => {
          oval(bx, 118, 14.5, 14.5, BLU, TX.glaze, 0.9);
          line(bx - 10, 118, bx + 10, 118, "#e6f6ff", 3);
          oval(bx - 4, 111, 2.8, 2.2, "#ffffff");
        }, "#162e5e", 2);
        const px0 = 60, py0 = 39;
        const rot = (x, y) => [px0 + (x - px0) * Math.cos(swing) - (y - py0) * Math.sin(swing), py0 + (x - px0) * Math.sin(swing) + (y - py0) * Math.cos(swing)];
        part(() => {
          line(...rot(60, 36), ...rot(60, 113), WOD[2], 7.5);
          line(...rot(60, 36), ...rot(60, 58), RED[2], 8.5);
          cap(...rot(36, 116), ...rot(84, 116), 14.5, 14.5, WOD, TX.wood);
          for (const sx of [46, 75]) line(...rot(sx, 101), ...rot(sx, 130), RED[2], 6.5);
          oval(...rot(36, 116), 5.8, 14.5, "#6e3c1c", TX.wood, 0, swing);
        }, "#381c0e", 2);
        if (u >= 0.34 && u < 0.48) star(92, 118, 9, "#fff29e");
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
return wooden_croquet_mallet_hi;
},
function(){
const wooden_castanet_pair_hi = (() => {
  // 赤い紐で結んだ木製カスタネット 12fps・36コマ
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
        const WOD = ramp(["#33150a","#612b15","#994e22","#cf7e42","#f2b879"], 10);
        const RED = ramp(["#540c18","#991a28","#eb3b40","#ff8f7a"], 8);
        const sf = f % 18;
        const open = sf < 10 ? Math.sin(sf / 10 * Math.PI) * 0.48 : 0;
        part(() => {
          arc(41, 51, 17.5, 15, 0, Math.PI * 2, "#f03c42", 6);
          line(46, 62, 53, 77, "#e0343a", 5);
        }, "#4f0c18", 2);
        const hx = 53, hy = 84;
        part(() => {
          oval(89, 99, 39, 21.5, WOD, TX.wood, 0.4, 0.14);
          line(55, 92, 121, 99, "#2a120a", 2.5);
        }, "#33150a", 2);
        const rot = (x, y) => [hx + (x - hx) * Math.cos(-open) - (y - hy) * Math.sin(-open), hy + (x - hx) * Math.sin(-open) + (y - hy) * Math.cos(-open)];
        part(() => {
          oval(...rot(89, 82), 39, 23, WOD, TX.wood, 0.6, -open - 0.1);
          arc(...rot(75, 70), 19, 10.5, 3.1, 4.8, "#f7cfa0", 4.5);
          oval(...rot(56, 80), 5.2, 5.2, RED, TX.weave);
        }, "#33150a", 2);
        if (sf >= 9 && sf < 17) {
          oval(123, 62 - (sf - 9) * 2, 4.8, 3.6, "#ff5c6b");
          line(127, 62 - (sf - 9) * 2, 127, 46 - (sf - 9) * 2, "#ff5c6b", 2.5);
          line(127, 46 - (sf - 9) * 2, 134, 49 - (sf - 9) * 2, "#ff5c6b", 2.5);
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
return wooden_castanet_pair_hi;
},
function(){
const pressed_autumn_leaf_sheet_hi = (() => {
  // 押し花にした紅葉の和紙シート 12fps・48コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    return noise(x, y) * 0.55 + noise(x * 2.13 + 7.1, y * 2.13 - 3.4) * 0.3 + noise(x * 4.31 - 2.3, y * 4.31 + 5.7) * 0.15;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.48) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  // Rich warm-lit / cool-shaded palettes (9-10 stops each)
  const PAPER = ["#9e8168","#b5987c","#c9ae90","#dac2a3","#e8d4b7","#f2e3ca","#f9eee0","#fcf6ea","#fffcf5","#ffffff"].map(hex);
  const MAPLE = ["#380e1d","#591423","#7e1a27","#a5232b","#c9352f","#e14f34","#f2723f","#fa9852","#ffbd72","#ffdfa3"].map(hex);
  const GINKGO = ["#4a2a0b","#6e400e","#965913","#be7717","#dc971f","#eeb62b","#f7d346","#fce772","#fff3a8","#fffbe0"].map(hex);
  const SMALL = ["#4a161a","#73241e","#9c3823","#c45229","#e07134","#f29548","#faba69","#ffe09e"].map(hex);
  const FIBER_D = hex("#bda180");
  const FIBER_M = hex("#dfd0b8");
  const FIBER_L = hex("#fffaf0");
  const VEIN_R = hex("#45101b");
  const VEIN_G = hex("#6c400e");
  const SHAD = hex("#8a6e59");
  const OUT_D = hex("#2a1622");
  const OUT_M = hex("#522f24");
  const OUT_L = hex("#8a6349");
  const GOLD0 = hex("#b0781f");
  const GOLD1 = hex("#f2c849");
  const GOLD2 = hex("#fff6bd");
  const WHITE = hex("#ffffff");

  // Pre-bake flat handmade washi sheet texture (124 x 126 texels)
  const TW = 128, TH = 128;
  const tex = new Uint32Array(TW * TH);
  const texMask = new Uint8Array(TW * TH);
  const texType = new Uint8Array(TW * TH); // 0=none, 1=paper, 2=leaf, 3=flap

  function segTex(x0, y0, x1, y1, col, w = 1, onlyPaper = false) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = x0 + (x1 - x0) * t, fy = y0 + (y1 - y0) * t;
      for (let oy = -w; oy <= w; oy++) {
        for (let ox = -w; ox <= w; ox++) {
          if (ox * ox + oy * oy > w * w + 0.1) continue;
          const x = Math.round(fx + ox), y = Math.round(fy + oy);
          if (x < 0 || y < 0 || x >= TW || y >= TH) continue;
          const idx = y * TW + x;
          if (!texMask[idx]) continue;
          if (onlyPaper && texType[idx] !== 1) continue;
          tex[idx] = col;
        }
      }
    }
  }

  function deckleOffset(t, seed) {
    return (Math.sin(t * 17 + seed) * 1.4 + Math.cos(t * 37 + seed * 2.1) * 0.85 + Math.sin(t * 71 + seed * 3.7) * 0.45);
  }

  // 1) Paper silhouette with organic deckle torn edges
  for (let y = 0; y < TH; y++) {
    for (let x = 0; x < TW; x++) {
      const u = x / (TW - 1), v = y / (TH - 1);
      const lLim = 0.045 + deckleOffset(v, 0.7) / TW;
      const rLim = 0.955 + deckleOffset(v, 2.3) / TW;
      const tLim = 0.04 + deckleOffset(u, 4.1) / TH;
      const bLim = 0.96 + deckleOffset(u, 5.9) / TH;
      if (u < lLim || u > rLim || v < tLim || v > bLim) continue;
      const idx = y * TW + x;
      texMask[idx] = 1;
      texType[idx] = 1;

      const grain = fbm(x * 0.13, y * 0.13);
      const fine = hash2(x, y);
      const crease = Math.sin((u * 0.7 + v * 0.5) * Math.PI * 2 + grain * 0.8) * 0.06;
      const cornerDark = Math.max(0, u - 0.55) * Math.max(0, v - 0.55) * 0.75;
      const topLeftRim = (u - lLim < 0.032 || v - tLim < 0.032) ? 0.16 : 0;
      const edgeWear = (rLim - u < 0.025 || bLim - v < 0.025) ? -0.14 : 0;
      let val = 0.76 - u * 0.21 - v * 0.24 + (grain - 0.5) * 0.22 + (fine - 0.5) * 0.06 + crease - cornerDark + topLeftRim + edgeWear;
      // Soft curl crease shadow on top-right edge
      const trDist = (u - 0.76) + (0.24 - v);
      if (trDist > 0.02 && trDist < 0.12) val -= 0.16 * (1 - Math.abs(trDist - 0.07) / 0.05);
      tex[idx] = pick(PAPER, clamp(val, 0, 1), x, y, 0.52);
    }
  }

  // Soft pressed kozo fiber threads baked UNDER leaves
  const backFibers = [
    [14,16,38,26,FIBER_D],[80,14,108,24,FIBER_D],[15,96,42,108,FIBER_D],
    [88,88,116,104,FIBER_D],[62,12,78,25,FIBER_M],[18,62,32,78,FIBER_M],
    [45,105,68,114,FIBER_M],[98,42,114,58,FIBER_D],[28,36,44,44,FIBER_L],
    [66,80,82,91,FIBER_L],[54,48,68,36,FIBER_M],[24,80,38,71,FIBER_D],
    [86,32,96,45,FIBER_L],[72,104,92,98,FIBER_M],[38,14,52,22,FIBER_L],
    [102,68,114,82,FIBER_M],[14,42,26,54,FIBER_M],[60,112,74,118,FIBER_D]
  ];
  for (const [x0, y0, x1, y1, col] of backFibers) {
    // gentle curved 2-segment mulberry strands
    const mx = (x0 + x1) * 0.5 + (hash2(x0, y0) - 0.5) * 6;
    const my = (y0 + y1) * 0.5 + (hash2(x1, y1) - 0.5) * 6;
    segTex(x0, y0, mx, my, col, 0.65, true);
    segTex(mx, my, x1, y1, col, 0.65, true);
  }

  // Tiny shimmering gold-leaf flecks sprinkled in handmade paper
  const flecks = [
    [22,26,2.2],[95,30,2.5],[28,88,2.0],[84,100,2.6],[104,68,1.9],
    [57,22,2.1],[32,106,1.6],[110,94,1.8],[19,70,1.7],[76,18,1.5],
    [48,96,2.2],[90,52,1.6],[66,112,1.8]
  ];
  for (const [fx, fy, fr] of flecks) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx * 0.85, dy * 1.15);
        if (d > fr + (hash2(fx + dx, fy + dy) - 0.5) * 0.8) continue;
        const x = Math.round(fx + dx), y = Math.round(fy + dy);
        if (x < 0 || y < 0 || x >= TW || y >= TH) continue;
        const idx = y * TW + x;
        if (texType[idx] !== 1) continue;
        tex[idx] = dx + dy < -0.5 ? GOLD2 : dx + dy > 0.8 ? GOLD0 : GOLD1;
      }
    }
  }

  // Helper: polygon hit test
  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function stampLeaf(pts, ramp, veinCol, cx, cy, rad, stems, veins, isGinkgo) {
    let minX = TW, maxX = 0, minY = TH, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (py < minY) minY = py; if (py > maxY) maxY = py;
    }
    minX = Math.max(0, Math.floor(minX) - 2);
    maxX = Math.min(TW - 1, Math.ceil(maxX) + 2);
    minY = Math.max(0, Math.floor(minY) - 2);
    maxY = Math.min(TH - 1, Math.ceil(maxY) + 2);

    const localMask = new Uint8Array(TW * TH);
    // Stem first
    for (const [x0, y0, x1, y1] of stems) {
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
      for (let i = 0; i <= steps; i++) {
        const fx = x0 + (x1 - x0) * i / steps, fy = y0 + (y1 - y0) * i / steps;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (Math.abs(ox) + Math.abs(oy) > 1) continue;
            const x = Math.round(fx + ox), y = Math.round(fy + oy);
            if (x < 0 || y < 0 || x >= TW || y >= TH) continue;
            if (!texMask[y * TW + x]) continue;
            localMask[y * TW + x] = 2;
            tex[y * TW + x] = veinCol;
            texType[y * TW + x] = 2;
          }
        }
      }
    }

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = y * TW + x;
        if (!texMask[idx] || !inPoly(x, y, pts)) continue;
        localMask[idx] = 1;
        texType[idx] = 2;
        const dx = (x - cx) / rad, dy = (y - cy) / rad;
        const dist = Math.hypot(dx, dy);
        const organic = fbm(x * 0.16 + 11.2, y * 0.16 - 4.7);
        const cell = noise(x * 0.52, y * 0.52);
        let val;
        if (isGinkgo) {
          // Warm fan gradation: deeper amber near base, golden lemon glow along scalloped outer edge
          const rib = Math.sin(Math.atan2(dy - 0.1, dx) * 34) * 0.06;
          val = 0.42 + dist * 0.42 - dx * 0.16 - dy * 0.24 + (organic - 0.5) * 0.18 + rib + (cell - 0.5) * 0.06;
        } else {
          // Maple / autumn leaf: rich deep crimson center blending warmly to glowing orange-gold tips
          val = 0.34 + dist * 0.42 - dx * 0.22 - dy * 0.28 + (organic - 0.5) * 0.24 + (cell - 0.5) * 0.07;
          // Subtle warm autumn speckling near margins
          if (organic > 0.72 && dist > 0.45) val += 0.16;
          if (organic < 0.24 && dist > 0.55) val -= 0.18;
        }
        tex[idx] = pick(ramp, clamp(val, 0, 1), x, y, 0.44);
      }
    }

    // Pressed soft sepia edge ring around leaf inside washi + crisp subtle highlight edge
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = y * TW + x;
        if (localMask[idx]) continue;
        if (!texMask[idx]) continue;
        const hitN = (x > 0 && localMask[idx - 1] === 1) || (x < TW - 1 && localMask[idx + 1] === 1) ||
                     (y > 0 && localMask[idx - TW] === 1) || (y < TH - 1 && localMask[idx + TW] === 1);
        if (hitN) tex[idx] = veinCol;
      }
    }

    // Crisp branched leaf veins
    for (const [x0, y0, x1, y1, w] of veins) {
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const fx = x0 + (x1 - x0) * t, fy = y0 + (y1 - y0) * t;
        const r = Math.max(0, w * (1 - t * 0.65));
        const ir = Math.ceil(r);
        for (let oy = -ir; oy <= ir; oy++) {
          for (let ox = -ir; ox <= ir; ox++) {
            if (ox * ox + oy * oy > r * r + 0.2) continue;
            const x = Math.round(fx + ox), y = Math.round(fy + oy);
            if (x < 0 || y < 0 || x >= TW || y >= TH) continue;
            if (localMask[y * TW + x] !== 1) continue;
            tex[y * TW + x] = veinCol;
          }
        }
      }
    }
  }

  function rotPts(raw, cx, cy, sc, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return raw.map(([lx, ly]) => [cx + (lx * ca - ly * sa) * sc, cy + (lx * sa + ly * ca) * sc]);
  }

  // 2) Small burnt-orange autumn leaf (upper-right)
  {
    const cx = 92, cy = 33, ang = 0.72, sc = 1.0;
    const raw = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const tooth = 1 + 0.08 * Math.sin(a * 10);
      const rx = Math.sin(a) * 10.5 * (0.75 + 0.25 * Math.cos(a * 0.5)) * tooth;
      const ry = -Math.cos(a) * 16.5 * tooth;
      raw.push([rx, ry]);
    }
    const pts = rotPts(raw, cx, cy, sc, ang);
    const stem = rotPts([[0, 14], [-1.5, 22]], cx, cy, sc, ang);
    const vRaw = [
      [0, 13, 0, -13, 0.9],
      [0, 5, -6, -1, 0.4], [0, 5, 6, -1, 0.4],
      [0, -2, -5, -7, 0.4], [0, -2, 5, -7, 0.4]
    ];
    const veins = vRaw.map(([a, b, c, d, w]) => {
      const p = rotPts([[a, b], [c, d]], cx, cy, sc, ang);
      return [p[0][0], p[0][1], p[1][0], p[1][1], w];
    });
    stampLeaf(pts, SMALL, hex("#591c1a"), cx, cy, 18, [[stem[0][0], stem[0][1], stem[1][0], stem[1][1]]], veins, false);
  }

  // 3) Golden fan-shaped Ginkgo leaf (lower-right)
  {
    const cx = 82, cy = 82, ang = 0.46, sc = 1.04;
    const raw = [[0, 15]];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const a = -Math.PI * 0.88 + t * Math.PI * 0.76;
      const centerDist = Math.abs(t - 0.5);
      const notch = centerDist < 0.055 ? -9.5 * (1 - centerDist / 0.055) : 0;
      const ripple = Math.sin(t * Math.PI * 11) * 1.45;
      const r = 34.5 + notch + ripple;
      raw.push([Math.cos(a) * r, Math.sin(a) * r + 13]);
    }
    const pts = rotPts(raw, cx, cy, sc, ang);
    const st = rotPts([[0, 13], [2.2, 34]], cx, cy, sc, ang);
    const veins = [];
    for (let i = -7; i <= 7; i++) {
      if (i === 0) continue;
      const a = -Math.PI * 0.5 + i * 0.145;
      const p = rotPts([[0, 13], [Math.cos(a) * 30, Math.sin(a) * 30 + 13]], cx, cy, sc, ang);
      veins.push([p[0][0], p[0][1], p[1][0], p[1][1], 0.45]);
    }
    stampLeaf(pts, GINKGO, VEIN_G, cx, cy - 4, 34, [[st[0][0], st[0][1], st[1][0], st[1][1]]], veins, true);
  }

  // 4) Hero crimson Japanese maple (momiji) leaf (upper-left / center)
  {
    const cx = 48, cy = 54, ang = -0.34, sc = 1.02;
    const contour = [
      [0,-38],[4.2,-27],[7.6,-15],[12.5,-21],[21,-29],[26,-28],[23,-19],[15,-8],
      [26,-9],[35,-6],[30,0],[21,4],[15,4],[22,12],[26,18],[18,19],[9,12],[4,13],
      [2,19],[-2,19],[-4,13],[-9,12],[-18,19],[-26,18],[-22,12],[-15,4],
      [-21,4],[-30,0],[-35,-6],[-26,-9],[-15,-8],[-23,-19],[-26,-28],[-21,-29],
      [-12.5,-21],[-7.6,-15],[-4.2,-27]
    ];
    // Add crisp subtle serration along outer edges
    const raw = [];
    for (let i = 0; i < contour.length; i++) {
      const a = contour[i], b = contour[(i + 1) % contour.length];
      raw.push(a);
      const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len > 9) {
        const nx = (b[1] - a[1]) / len, ny = -(b[0] - a[0]) / len;
        raw.push([mx + nx * 1.15, my + ny * 1.15]);
      }
    }
    const pts = rotPts(raw, cx, cy, sc, ang);
    const st = rotPts([[0, 14], [-4.5, 36]], cx, cy, sc, ang);
    const mainTips = [
      [0,-33,1.1],[22,-25,0.9],[30,-5,0.85],[21,15,0.75],
      [-22,-25,0.9],[-30,-5,0.85],[-21,15,0.75]
    ];
    const veins = [];
    for (const [tx, ty, w] of mainTips) {
      const p = rotPts([[0, 9], [tx, ty]], cx, cy, sc, ang);
      veins.push([p[0][0], p[0][1], p[1][0], p[1][1], w]);
      // Side sub-veins
      for (const frac of [0.42, 0.68]) {
        const bx = tx * frac, by = 9 + (ty - 9) * frac;
        const len = Math.hypot(tx, ty - 9) || 1;
        const pxn = -(ty - 9) / len, pyn = tx / len;
        const l1 = rotPts([[bx, by], [bx + pxn * 5.2 + tx * 0.1, by + pyn * 5.2 + (ty - 9) * 0.1]], cx, cy, sc, ang);
        const l2 = rotPts([[bx, by], [bx - pxn * 5.2 + tx * 0.1, by - pyn * 5.2 + (ty - 9) * 0.1]], cx, cy, sc, ang);
        veins.push([l1[0][0], l1[0][1], l1[1][0], l1[1][1], 0.32]);
        veins.push([l2[0][0], l2[0][1], l2[1][0], l2[1][1], 0.32]);
      }
    }
    stampLeaf(pts, MAPLE, VEIN_R, cx, cy - 2, 37, [[st[0][0], st[0][1], st[1][0], st[1][1]]], veins, false);
  }

  // 5) Delicate translucent mulberry fibers draped OVER the pressed leaves
  const overFibers = [
    [28,58,64,68,FIBER_L],[70,74,102,64,FIBER_M],[42,36,68,45,FIBER_L],
    [72,88,96,95,FIBER_L],[24,42,40,34,FIBER_M],[52,72,74,60,FIBER_L]
  ];
  for (const [x0, y0, x1, y1, col] of overFibers) {
    const mx = (x0 + x1) * 0.5 + (hash2(x0, y0) - 0.5) * 4;
    const my = (y0 + y1) * 0.5 + (hash2(x1, y1) - 0.5) * 4;
    segTex(x0, y0, mx, my, col, 0.55, false);
    segTex(mx, my, x1, y1, col, 0.55, false);
  }

  // 6) Small turned-up bottom-right corner curl underside highlight
  for (let y = 96; y < TH; y++) {
    for (let x = 96; x < TW; x++) {
      const idx = y * TW + x;
      if (!texMask[idx]) continue;
      const d = (x - 96) + (y - 96);
      if (d > 24 && d < 28) tex[idx] = PAPER[9];
      else if (d >= 28) tex[idx] = tex[idx] ? PAPER[1] : PAPER[0];
    }
  }

  // Per-frame fast warped blit + shadow + selective outline + sparkle
  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);

  function drawStar(cx, cy, r, coreCol, tipCol) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) return;
    for (let i = -r; i <= r; i++) {
      const ad = Math.abs(i);
      const col = ad === r ? tipCol : ad > r * 0.5 ? GOLD1 : coreCol;
      if (cx + i >= 4 && cx + i < size - 4 && cy >= 4 && cy < size - 4) out[cy * size + cx + i] = col;
      if (cy + i >= 4 && cy + i < size - 4 && cx >= 4 && cx < size - 4) out[(cy + i) * size + cx] = col;
    }
    if (r >= 4) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          out[(cy + dy) * size + (cx + dx)] = coreCol;
        }
      }
      const d = Math.floor(r * 0.45);
      for (let i = 1; i <= d; i++) {
        const c = i === d ? tipCol : GOLD2;
        out[(cy - i) * size + (cx - i)] = c; out[(cy - i) * size + (cx + i)] = c;
        out[(cy + i) * size + (cx - i)] = c; out[(cy + i) * size + (cx + i)] = c;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    occ.fill(0);
    colBuf.fill(0);
    out.fill(0);

    // Slight breeze motion keeping bounding box comfortably ~128..136px inside [10..154]
    const swayAmt = Math.sin(ph) * 2.8;
    const rippleAmt = Math.sin(ph - 0.9) * 1.9;
    const curlLift = 3.2 + Math.sin(ph) * 2.2;
    const cornerLift = 2.0 + Math.cos(ph) * 1.8;

    // Inverse mapping over padded screen box for crisp hole-free rasterization
    const yStart = 12, yEnd = 152, xStart = 12, xEnd = 152;
    for (let sy = yStart; sy <= yEnd; sy++) {
      for (let sx = xStart; sx <= xEnd; sx++) {
        // Approximate inverse of gentle tilted sheet (centered at 82,82, ~118x120 base)
        const nx = (sx - 23) / 118;
        const ny = (sy - 20) / 120;
        if (nx < -0.15 || nx > 1.15 || ny < -0.15 || ny > 1.15) continue;
        // 1-step refined inverse of subtle tilt + breeze warp
        let u = nx + ny * 0.075;
        let v = ny - nx * 0.042;
        const dxW = (swayAmt * v * 0.72 + Math.sin(ph + v * 2.5) * 1.1 * (0.2 + u)) / 118;
        const dyW = (rippleAmt * (0.2 + u) * 0.72 - Math.max(0, (u - 0.55) * (0.45 - v)) * curlLift * 2.0 - Math.max(0, u - 0.35) * Math.max(0, v - 0.35) * cornerLift * 1.5) / 120;
        u -= dxW;
        v -= dyW;
        const tx = Math.round(u * (TW - 1));
        const ty = Math.round(v * (TH - 1));
        if (tx < 0 || ty < 0 || tx >= TW || ty >= TH) continue;
        const ti = ty * TW + tx;
        if (!texMask[ti]) continue;
        const si = sy * size + sx;
        occ[si] = 1;
        colBuf[si] = tex[ti];
      }
    }

    // Soft cast shadow shifted slightly bottom-right
    for (let sy = yStart + 3; sy <= yEnd + 4; sy++) {
      for (let sx = xStart + 3; sx <= xEnd + 4; sx++) {
        const si = sy * size + sx;
        if (occ[si]) continue;
        if (sy - 4 >= 0 && sx - 3 >= 0 && occ[(sy - 4) * size + (sx - 3)]) {
          out[si] = SHAD;
        }
      }
    }

    // Write pixels + selective tinted outline (warm light top-left, deep plum-umber bottom-right)
    for (let sy = 2; sy < size - 2; sy++) {
      for (let sx = 2; sx < size - 2; sx++) {
        const si = sy * size + sx;
        if (occ[si]) {
          out[si] = colBuf[si];
          continue;
        }
        const n = occ[si - 1] || occ[si + 1] || occ[si - size] || occ[si + size];
        if (n) {
          out[si] = (sy > 110 || sx > 115) ? OUT_D : (sy < 46 && sx < 95) ? OUT_L : OUT_M;
        } else if (!out[si] && sy > 96 && (occ[si - size] && !occ[si + size])) {
          out[si] = OUT_D;
        }
      }
    }
    // Clean outline around shadow rim so edge reads crisply on dark & light backgrounds
    for (let sy = 4; sy < size - 4; sy++) {
      for (let sx = 4; sx < size - 4; sx++) {
        const si = sy * size + sx;
        if (out[si]) continue;
        if (out[si - 1] === SHAD || out[si - size] === SHAD) {
          // keep subtle bottom-right edge crisp without double bloat
          if (sy > 134 || sx > 132) out[si] = OUT_D;
        }
      }
    }

    // Corner breeze sparkle twinkle near curled top-right corner
    const sk = (f + 5) % 48;
    if (sk < 12) {
      const radii = [0, 2, 4, 5, 4, 2, 2, 3, 2, 1, 0, 0];
      const r = radii[sk];
      if (r > 0) drawStar(132 + Math.round(swayAmt * 0.4), 31 - Math.round(curlLift * 0.5), r, WHITE, GOLD1);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pressed_autumn_leaf_sheet_hi;
},
function(){
const wooden_garlic_press_hi = (() => {
  // 木製すりこぎと小さな薬味鉢 (すり鉢とすりこぎ) 12fps・36コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.45) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  // Rich high-bit palettes
  const CLAY = ["#2f1415","#4a1e18","#662c1f","#833c25","#a14e2d","#bf6436","#d77e45","#e99c62","#f6bd86","#ffdbb0"].map(hex);
  const GROOVE = ["#3d2318","#573522","#73482d","#8f5e39","#ab7647","#c7915b","#deb078","#f0cfa0"].map(hex);
  const SPICE = ["#4d2b12","#70421b","#965e24","#bd7d2e","#dc9f3c","#f2bf52","#fad876","#fff0aa"].map(hex);
  const WOOD = ["#4a2815","#683a1e","#874f26","#a66830","#c4833e","#dc9f52","#edb96b","#f8d48c","#ffe8b4","#fff6d8"].map(hex);
  const HERB_D = hex("#3f6b24");
  const HERB_M = hex("#659c36");
  const HERB_L = hex("#9ad459");
  const SEED_L = hex("#fff5cc");
  const SEED_M = hex("#f0c869");
  const OUT_D = hex("#261218");
  const OUT_M = hex("#4c231b");
  const OUT_L = hex("#7a442c");

  const cx = 82;
  // Static pre-baked ceramic suribachi mortar layer
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  function mortarRxAt(y) {
    const t = clamp((y - 80) / 62, 0, 1);
    return 62 * Math.pow(1 - t * 0.56, 0.72) + Math.sin(t * Math.PI) * 3.8;
  }

  // Contact rim grounding shadow base
  for (let y = 136; y <= 148; y++) {
    for (let x = cx - 35; x <= cx + 35; x++) {
      const u = (x - cx) / 33, v = (y - 142) / 5.5;
      if (u * u + v * v <= 1) {
        const i = y * size + x;
        baseOcc[i] = 1;
        baseCol[i] = CLAY[0];
      }
    }
  }

  // Outer sculpted terracotta body with lathe wheel rings & warm ceramic glaze speckle
  for (let y = 78; y <= 142; y++) {
    const t = clamp((y - 78) / 64, 0, 1);
    const rx = mortarRxAt(y);
    for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      const u = (x - cx) / rx;
      const i = y * size + x;
      baseOcc[i] = 1;
      const wheelRib = Math.sin(y * 0.92) * 0.055 + Math.sin(y * 2.1) * 0.02;
      const clayGrain = (noise(x * 0.25, y * 0.25) - 0.5) * 0.14;
      const speck = hash2(x, y) > 0.975 ? -0.18 : 0;
      const bounce = t > 0.86 ? (0.14 - (t - 0.86) * 0.8) : 0;
      const rimGlow = t < 0.16 ? (0.16 - t) * 1.1 : 0;
      let val = 0.52 - u * 0.44 - t * 0.26 + wheelRib + clayGrain + speck + rimGlow + bounce;
      // Glazed dark lower foot band (koudai)
      if (y >= 133 && y <= 139) {
        val = (y >= 136 ? 0.18 : 0.28) - u * 0.22 + clayGrain * 0.4;
      } else if (y > 139) {
        val = 0.08 - u * 0.08;
      }
      baseCol[i] = pick(CLAY, clamp(val, 0, 1), x, y, 0.42);
    }
  }

  // Thick unglazed rounded outer ceramic lip
  for (let y = 50; y <= 108; y++) {
    for (let x = 18; x <= 146; x++) {
      const u = (x - cx) / 62.5, v = (y - 79) / 27.5;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * size + x;
      baseOcc[i] = 1;
      const grain = (noise(x * 0.32 + 3.2, y * 0.32 - 1.8) - 0.5) * 0.12;
      const bevel = Math.exp(-Math.pow((Math.sqrt(d) - 0.92) * 12, 2)) * 0.18;
      let val = 0.62 - u * 0.33 - v * 0.22 + grain + bevel;
      // Upper-left crisp specular lip arc
      if (v < -0.1 && u < 0.55 && d > 0.78 && d < 0.94) val += 0.24;
      baseCol[i] = pick(CLAY, clamp(val, 0, 1), x, y, 0.36);
    }
  }

  // Pouring spout notch sculpted on right ceramic rim
  for (let y = 70; y <= 84; y++) {
    for (let x = 128; x <= 147; x++) {
      const u = (x - 137) / 9.5, v = (y - 77) / 6.2;
      if (u * u + v * v > 1) continue;
      const i = y * size + x;
      baseOcc[i] = 1;
      const val = v < 0 ? 0.68 - u * 0.16 : 0.34 - v * 0.18;
      baseCol[i] = pick(CLAY, clamp(val, 0, 1), x, y, 0.28);
    }
  }

  // Recessed inner grinding bowl with authentic combed radial kushi-me ridges!
  for (let y = 55; y <= 103; y++) {
    for (let x = 26; x <= 138; x++) {
      const u = (x - cx) / 53.5, v = (y - 79) / 21.8;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * size + x;
      const r = Math.sqrt(d);
      const ang = Math.atan2(v, u);
      const comb = Math.sin(ang * 24 + r * 0.65);
      const clayN = (noise(x * 0.28, y * 0.28) - 0.5) * 0.1;
      // Deep shadow along upper inner back wall, lit lower front inner wall
      let val = 0.44 + u * 0.26 + v * 0.28 - (1 - r) * 0.14 + clayN;
      if (r > 0.24) {
        if (comb > 0.42) val -= 0.32;
        else if (comb < -0.52) val += 0.22;
      }
      // Subtle rim bevel line around bowl edge
      if (r > 0.94) val = v > 0 ? 0.88 - u * 0.18 : 0.16;
      baseCol[i] = pick(GROOVE, clamp(val, 0, 1), x, y, 0.34);
    }
  }

  // Build selective outline around static mortar once into staticOut
  const staticBuf = new Uint32Array(size * size);
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (baseOcc[i]) { staticBuf[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        staticBuf[i] = y > 122 ? OUT_D : y < 65 ? OUT_L : OUT_M;
      }
    }
  }

  // Working buffers for dynamic pestle
  const pOcc = new Uint8Array(size * size);
  const pCol = new Uint32Array(size * size);
  const sOcc = new Uint8Array(size * size);
  const sCol = new Uint32Array(size * size);

  function dot(buf, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) return;
    buf[y * size + x] = col;
  }

  // Seed list scattered inside ground spice mound
  const seedList = [];
  for (let i = 0; i < 42; i++) {
    seedList.push({
      ang: i * 2.39996,
      rad: 5 + (i % 7) * 3.85,
      herb: i % 6 === 0,
      bright: i % 3 === 0,
      phase: i * 0.71
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * Math.PI * 2;
    out.set(staticBuf);

    // Pestle grinding tip orbits smoothly in the fragrant paste!
    const tipX = cx + Math.cos(a) * 16.5;
    const tipY = 80.5 + Math.sin(a) * 7.2;
    const topX = cx + 14 + Math.cos(a + 0.16) * 26.5;
    const topY = 21.5 + Math.sin(a + 0.16) * 5.8;

    // 1) Fragrant ground sesame / garlic-herb pile pushed softly around tip
    sOcc.fill(0);
    sCol.fill(0);
    for (let y = 69; y <= 96; y++) {
      for (let x = 49; x <= 115; x++) {
        const u = (x - cx) / 30.5, v = (y - 82.5) / 11.4;
        const d = u * u + v * v;
        if (d > 1) continue;
        const i = y * size + x;
        sOcc[i] = 1;
        const wave = Math.sin(x * 0.34 + y * 0.55 + Math.sin(a) * 1.4) * 0.08;
        const crumb = (noise(x * 0.55, y * 0.55) - 0.5) * 0.22;
        const tipDist = Math.hypot((x - tipX) / 12, (y - tipY) / 6);
        const rimPress = tipDist < 1 ? -0.22 * (1 - tipDist) : Math.exp(-Math.pow((tipDist - 1.15) * 2.5, 2)) * 0.16;
        const val = 0.56 - u * 0.22 - v * 0.28 - d * 0.24 + wave + crumb + rimPress;
        sCol[i] = pick(SPICE, clamp(val, 0, 1), x, y, 0.5);
      }
    }
    for (let y = 68; y <= 97; y++) {
      for (let x = 48; x <= 116; x++) {
        const i = y * size + x;
        if (sOcc[i]) out[i] = sCol[i];
        else if (sOcc[i - 1] || sOcc[i + 1] || sOcc[i - size] || sOcc[i + size]) {
          out[i] = GROOVE[0];
        }
      }
    }
    // Scattered sesame seeds & crushed herb flecks gently displaced by pestle
    for (const s of seedList) {
      const sa = s.ang + Math.sin(a + s.phase) * 0.12;
      let sx = cx + Math.cos(sa) * s.rad;
      let sy = 82.5 + Math.sin(sa) * s.rad * 0.35;
      const dx = sx - tipX, dy = sy - tipY;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 13) { sx += dx / dist * 5.2; sy += dy / dist * 2.0; }
      const c = s.herb ? (s.bright ? HERB_L : HERB_M) : (s.bright ? SEED_L : SEED_M);
      dot(out, sx, sy, c);
      dot(out, sx + 1, sy, s.herb ? HERB_D : SPICE[3]);
    }

    // 2) Turned wooden surikogi (pestle) capsule with wood grain & spice-dusted tip
    pOcc.fill(0);
    pCol.fill(0);
    const dx = tipX - topX, dy = tipY - topY;
    const lenSq = dx * dx + dy * dy || 1;
    const xMin = Math.max(4, Math.floor(Math.min(topX, tipX) - 18));
    const xMax = Math.min(size - 5, Math.ceil(Math.max(topX, tipX) + 18));
    const yMin = Math.max(4, Math.floor(Math.min(topY, tipY) - 18));
    const yMax = Math.min(size - 5, Math.ceil(Math.max(topY, tipY) + 18));
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const t = clamp(((x - topX) * dx + (y - topY) * dy) / lenSq, 0, 1);
        const ex = x - topX - t * dx, ey = y - topY - t * dy;
        const w = 7.4 + t * 5.6 + Math.sin(t * Math.PI) * 0.8;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const i = y * size + x;
        pOcc[i] = 1;
        const nx = ex / w, ny = ey / w;
        const z = Math.sqrt(Math.max(0, 1 - d));
        const grain = Math.sin((nx * 6.5 + noise(x * 0.14, y * 0.14) * 2.2) + t * 2.6) * 0.11;
        const gripBand = Math.abs(t - 0.23) < 0.024 ? -0.26 : 0;
        const spec = Math.exp(-Math.pow((nx + 0.42) * 3.8, 2)) * 0.24 * (1 - t * 0.35);
        let val = 0.22 + 0.68 * Math.max(0, -0.52 * nx - 0.26 * ny + 0.64 * z) + grain + gripBand + spec - t * 0.08;
        if (t > 0.86) {
          // Toasted golden spice clinging to rounded grinding tip
          const dust = clamp((t - 0.86) / 0.14 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.4, 0, 1);
          const sv = 0.28 + (1 - nx) * 0.25 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.2;
          pCol[i] = dust > 0.45 ? pick(SPICE, clamp(sv, 0, 1), x, y, 0.4) : pick(WOOD, clamp(val, 0, 1), x, y, 0.38);
        } else {
          pCol[i] = pick(WOOD, clamp(val, 0, 1), x, y, 0.36);
        }
      }
    }
    // Chamfered flat top end of wooden pestle
    for (let y = Math.floor(topY - 7); y <= Math.ceil(topY + 7); y++) {
      for (let x = Math.floor(topX - 9); x <= Math.ceil(topX + 9); x++) {
        const u = (x - topX) / 6.8, v = (y - topY) / 4.2;
        if (u * u + v * v > 1) continue;
        const i = y * size + x;
        pOcc[i] = 1;
        const ring = Math.sin(Math.hypot(u, v) * 9.0) * 0.08;
        const val = 0.84 - v * 0.25 - u * 0.18 + ring;
        pCol[i] = pick(WOOD, clamp(val, 0, 1), x, y, 0.28);
      }
    }
    // Blit pestle with crisp selective outline
    for (let y = yMin - 2; y <= yMax + 2; y++) {
      for (let x = xMin - 2; x <= xMax + 2; x++) {
        const i = y * size + x;
        if (pOcc[i]) { out[i] = pCol[i]; continue; }
        if (pOcc[i - 1] || pOcc[i + 1] || pOcc[i - size] || pOcc[i + size]) {
          out[i] = x > (topX + tipX) * 0.5 + 4 ? OUT_D : OUT_M;
        }
      }
    }

    // 3) Fragrant dancing spice motes & hopping seeds
    for (let i = 0; i < 6; i++) {
      const k = (f + i * 6) % 36;
      const t = k / 36;
      if (t > 0.82) continue;
      const mx = cx - 24 + i * 10 + Math.sin(t * Math.PI * 2 + i * 1.1) * 5.2;
      const my = 71 - t * 34;
      const col = i === 2 || i === 4 ? HERB_L : t < 0.4 ? SEED_L : SEED_M;
      dot(out, mx, my, col);
      dot(out, mx + 1, my, col);
      if (t < 0.45) { dot(out, mx, my + 1, i === 2 ? HERB_M : SPICE[4]); }
    }
    const hopA = Math.abs(Math.sin(a * 2));
    const hopB = Math.abs(Math.cos(a * 2));
    dot(out, tipX + 12, 74 - hopA * 6.5, SEED_L); dot(out, tipX + 13, 74 - hopA * 6.5, SEED_M);
    dot(out, tipX - 13, 75 - hopB * 5.2, SEED_M); dot(out, tipX - 13, 74 - hopB * 5.2, SEED_L);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_garlic_press_hi;
},
function(){
const starlight_ribbon_trail_hi = (() => {
  // 星屑を纏う蒼いリボン軌跡 12fps・48コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.34) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const FRONT = ["#12306e","#19479c","#1f66c4","#2a88e3","#44abfa","#6dcaff","#9be0ff","#c7f1ff","#e6faff","#f5fdff","#ffffff"].map(hex);
  const BACK = ["#191642","#212063","#292d85","#3140ab","#3b57c7","#4b72de","#6894ed"].map(hex);
  const GOLD = ["#7a4812","#a86919","#d48e22","#f0b32f","#ffd44d","#ffe985","#fff6bd","#ffffff"].map(hex);
  const SKY = ["#17387a","#3d82d1","#73c9ff","#ccf0ff","#ffffff"].map(hex);
  const OUT_D = hex("#131433");
  const OUT_M = hex("#1d2b63");
  const OUT_G = hex("#6e4012");
  const WHITE = hex("#ffffff");

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  const starOcc = new Uint8Array(size * size);
  const starCol = new Uint32Array(size * size);

  // Sweeping graceful diagonal silk S-curve spanning ~[22..142] inside 164x164
  function curve(t, ph) {
    const bx = 26 + t * 108;
    const by = 132 - t * 96;
    const env = Math.pow(Math.sin(t * Math.PI), 0.78);
    const wave = Math.sin(t * Math.PI * 2.0 + 0.14) * 23.0 + Math.sin(ph - t * Math.PI * 2.0) * 3.8 * env;
    const x = bx - 0.65 * wave;
    const y = by - 0.76 * wave;
    const taper = Math.pow(Math.sin(t * Math.PI), 0.88);
    const twist = 0.70 + 0.30 * Math.sin(t * Math.PI * 2.0 + 1.05);
    const w = 1.1 + 12.2 * taper * twist;
    return [x, y, w];
  }

  function stampRibbonSlice(t0, t1, ph, isFront, markVal) {
    const steps = Math.max(48, Math.ceil((t1 - t0) * 340));
    const dt = (t1 - t0) / steps;
    for (let i = 0; i <= steps; i++) {
      const t = t0 + i * dt;
      const [x, y, w] = curve(t, ph);
      const [x2, y2] = curve(Math.min(1, t + 0.008), ph);
      const dx = x2 - x, dy = y2 - y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const r = Math.ceil(w + 1);
      const shimmer = Math.pow(Math.max(0, Math.sin(t * 9.0 - ph * 2.0)), 4.0) * 0.34;
      for (let s = -r; s <= r; s += 0.55) {
        if (Math.abs(s) > w) continue;
        const px = Math.round(x + nx * s);
        const py = Math.round(y + ny * s);
        if (px < 8 || py < 8 || px >= size - 8 || py >= size - 8) continue;
        const u = s / (w || 1);
        const idx = py * size + px;
        occ[idx] = markVal;
        // Silk weave longitudinal striations + lustrous curved edge piping
        const striation = Math.sin(u * 14.0 + Math.sin(t * 6.0) * 0.6) * 0.045;
        if (isFront) {
          const edge = 1 - Math.abs(u) * 0.66;
          const sheen = Math.exp(-Math.pow((u + 0.28) * 3.0, 2)) * 0.42;
          const selvedge = Math.abs(u) > 0.84 && Math.abs(u) < 0.96 ? 0.14 : 0;
          const l = clamp(edge * 0.56 + sheen + shimmer + striation + selvedge, 0, 1);
          colBuf[idx] = pick(FRONT, l, px, py, 0.28);
        } else {
          const foldShade = 1 - Math.abs(u) * 0.55;
          const l = clamp(foldShade * 0.72 + shimmer * 0.3 + striation, 0, 1);
          colBuf[idx] = pick(BACK, l, px, py, 0.32);
        }
      }
    }
  }

  function flushSliceToOut(rimDark, rimLight) {
    for (let y = 6; y < size - 6; y++) {
      for (let x = 6; x < size - 6; x++) {
        const i = y * size + x;
        if (occ[i] === 1) {
          out[i] = colBuf[i];
        } else if (!occ[i]) {
          if (occ[i - 1] === 1 || occ[i + 1] === 1 || occ[i - size] === 1 || occ[i + size] === 1) {
            out[i] = (y > 95 || x > 110) ? rimDark : rimLight;
          }
        }
      }
    }
  }

  function drawStar(cx, cy, r, ramp, rimCol) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    const x0 = Math.max(5, cx - r - 2), x1 = Math.min(size - 6, cx + r + 2);
    const y0 = Math.max(5, cy - r - 2), y1 = Math.min(size - 6, cy + r + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        // Smooth concave 4-point sparkle diamond curve!
        const s = (Math.pow(dx / r, 0.56) + Math.pow(dy / r, 0.56));
        if (s <= 1.0) {
          const idx = y * size + x;
          starOcc[idx] = 1;
          const lum = clamp(1 - s * 0.72, 0, 1);
          starCol[idx] = lum > 0.62 ? WHITE : pick(ramp, lum, x, y, 0.2);
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (!starOcc[idx] && (
          starOcc[idx - 1] || starOcc[idx + 1] || starOcc[idx - size] || starOcc[idx + size]
        )) {
          out[idx] = rimCol;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (starOcc[idx]) {
          out[idx] = starCol[idx];
          starOcc[idx] = 0;
        }
      }
    }
  }

  const dust = [
    [0.14,-11,-15,0,true],[0.24,13,17,6,false],[0.34,-17,-10,12,true],
    [0.44,15,16,18,false],[0.54,-15,17,24,true],[0.64,15,-15,30,false],
    [0.74,-14,-14,36,true],[0.84,11,17,42,false],[0.29,8,17,9,false],
    [0.59,-11,-17,21,true],[0.86,-13,13,3,true],[0.48,11,-17,15,false],
    [0.18,12,-10,27,false],[0.69,-12,11,39,true]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // 1) Slender companion sky-blue trailing silk thread
    occ.fill(0);
    for (let i = 0; i <= 180; i++) {
      const t = 0.08 + (i / 180) * 0.84;
      const [x, y] = curve(t, ph - 0.55);
      const ex = Math.round(x + 8.5), ey = Math.round(y + 11.5);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (Math.abs(ox) + Math.abs(oy) > 1) continue;
          const px = ex + ox, py = ey + oy;
          if (px < 10 || py < 10 || px >= size - 10 || py >= size - 10) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          colBuf[idx] = (Math.sin(t * 22 - ph * 2) > 0.35 && oy <= 0) ? FRONT[8] : FRONT[3];
        }
      }
    }
    flushSliceToOut(OUT_D, OUT_M);

    // 2) Back inner fold underside loop
    occ.fill(0);
    stampRibbonSlice(0.32, 0.62, ph, false, 1);
    flushSliceToOut(OUT_D, OUT_M);

    // 3) Main sweeping front silk ribbon wings
    occ.fill(0);
    stampRibbonSlice(0.0, 0.36, ph, true, 1);
    stampRibbonSlice(0.56, 1.0, ph, true, 1);
    flushSliceToOut(OUT_D, OUT_M);

    // 4) Crisp overlapping front S-turn segment bridging center fold
    occ.fill(0);
    stampRibbonSlice(0.34, 0.58, ph, true, 1);
    flushSliceToOut(OUT_D, OUT_M);

    // 5) Drifting golden & sky-white stardust stars
    for (let i = 0; i < dust.length; i++) {
      const [bt, ox, oy, delay, isGold] = dust[i];
      const age = ((f - delay) % 48 + 48) % 48;
      const u = age / 48;
      const [bx, by] = curve(bt, ph);
      const sx = bx + ox * (0.45 + u * 0.65);
      const sy = by + oy * 0.48 + u * 11.5 - Math.sin(u * Math.PI) * 5.0;
      const r = u < 0.14 ? 3 : u < 0.34 ? 7 : u < 0.56 ? 5 : u < 0.76 ? 3 : 0;
      if (sx < 14 || sx > size - 15 || sy < 14 || sy > size - 15) continue;
      if (r >= 3) drawStar(sx, sy, r, isGold ? GOLD : SKY, isGold ? OUT_G : OUT_M);
      else if (u >= 0.76 && u < 0.9) out[Math.round(sy) * size + Math.round(sx)] = isGold ? GOLD[5] : WHITE;
    }

    // 6) Hero twinkling starbursts framing S-bends + upper tip
    const pulseA = [5,8,10,8,5,3,3,5,6,8,6,4][Math.floor(f / 4)];
    const pulseB = [8,5,3,3,5,8,10,8,5,3,5,8][Math.floor(f / 4)];
    const [p1x, p1y] = curve(0.24, ph);
    const [p2x, p2y] = curve(0.76, ph);
    const [tx, ty] = curve(0.96, ph);
    drawStar(p1x + 17, p1y + 21, pulseA, GOLD, OUT_G);
    drawStar(p2x - 16, p2y - 14, pulseB, SKY, OUT_M);
    drawStar(tx + 2, ty - 2, 5 + (Math.sin(ph * 2) > 0 ? 2 : 0), GOLD, OUT_G);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return starlight_ribbon_trail_hi;
},
function(){
const level_up_chevron_badge_hi = (() => {
  // 三連矢印が昇るレベルアップUI 12fps・36コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.28) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const GOLD = ["#4a1e14","#6e3013","#964812","#bd6712","#dc8a17","#f0ac22","#f9c934","#ffe059","#fff08f","#fff8c7","#ffffff"].map(hex);
  const SPARK = ["#b84a1b","#f08628","#ffc247","#fff3a3","#ffffff"].map(hex);
  const OUT_D = hex("#28131d");
  const OUT_M = hex("#522514");
  const OUT_L = hex("#8f5217");
  const WHITE = hex("#ffffff");

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  const starOcc = new Uint8Array(size * size);
  const starCol = new Uint32Array(size * size);

  function inChevron(x, y, cx, tipY, halfW, drop, thick) {
    const ax = Math.abs(x - cx);
    if (ax > halfW) return -1;
    const slope = drop / halfW;
    const topEdge = tipY + ax * slope;
    const rel = y - topEdge;
    if (rel < 0 || rel > thick) return -1;
    // Chamfer inner corner slightly for crisp arrow silhouette
    if (ax > halfW - 3 && rel > thick * (0.55 + (halfW - ax) * 0.15)) return -1;
    return rel;
  }

  function renderChevron(cx, tipY, halfW, drop, thick, glowAmt) {
    occ.fill(0);
    const extrude = 5.5;
    const x0 = Math.floor(cx - halfW - 3), x1 = Math.ceil(cx + halfW + 3);
    const y0 = Math.floor(tipY - 2), y1 = Math.ceil(tipY + drop + thick + extrude + 2);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x < 6 || y < 6 || x >= size - 6 || y >= size - 6) continue;
        const idx = y * size + x;
        const rel = inChevron(x, y, cx, tipY, halfW, drop, thick);
        if (rel >= 0) {
          occ[idx] = 1;
          const leftWing = x <= cx;
          // Brushed metallic anisotropic sheen lines
          const brush = Math.sin((x - cx) * 0.18 + (y - tipY) * 0.65) * 0.035;
          const bevelTop = rel < 3.6;
          const bevelBot = rel > thick - 3.6;
          const ridgeCrease = Math.abs(x - cx) < 1.3;
          let lum = leftWing ? 0.72 : 0.56;
          if (bevelTop) lum = leftWing ? 0.90 : 0.74;
          else if (bevelBot) lum = leftWing ? 0.36 : 0.24;
          else {
            // Smooth faceted inner slope highlight
            const midCurve = Math.sin((rel / thick) * Math.PI) * 0.12;
            lum += midCurve - (Math.abs(x - cx) / halfW) * 0.12;
          }
          if (ridgeCrease && !bevelTop && !bevelBot) lum -= 0.16;
          lum += brush + glowAmt * 0.44;
          if (glowAmt > 0.84 && rel > 2 && rel < thick - 2.5) {
            colBuf[idx] = WHITE;
          } else {
            colBuf[idx] = pick(GOLD, clamp(lum, 0, 1), x, y, 0.25);
          }
          continue;
        }
        // Extruded 3D metallic underside edge thickness
        const relUnder = inChevron(x, y - extrude, cx, tipY, halfW - 1.5, drop, thick);
        if (relUnder >= thick - extrude - 1.0 && relUnder >= 0) {
          occ[idx] = 1;
          const leftWing = x <= cx;
          const lum = (leftWing ? 0.22 : 0.11) + glowAmt * 0.14;
          colBuf[idx] = pick(GOLD, clamp(lum, 0, 1), x, y, 0.2);
        }
      }
    }

    // Crisp specular edge highlights on upper arrow bevels
    for (let x = x0; x <= x1; x++) {
      const ax = Math.abs(x - cx);
      if (ax > halfW - 2) continue;
      const topY = Math.round(tipY + ax * (drop / halfW) + 1.5);
      if (topY >= 6 && topY < size - 6 && occ[topY * size + x]) {
        colBuf[topY * size + x] = (x <= cx || glowAmt > 0.45) ? WHITE : GOLD[9];
      }
    }

    // Flush chevron with selective outline
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const idx = y * size + x;
        if (occ[idx]) {
          out[idx] = colBuf[idx];
        } else if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) {
          out[idx] = (y > tipY + drop + thick - 2) ? OUT_D : (y < tipY + 6 && x < cx) ? OUT_L : OUT_M;
        }
      }
    }
  }

  function drawBurst(cx, cy, r, tipCol) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2) return;
    const x0 = Math.max(5, cx - r - 2), x1 = Math.min(size - 6, cx + r + 2);
    const y0 = Math.max(5, cy - r - 2), y1 = Math.min(size - 6, cy + r + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        const s = Math.pow(dx / r, 0.55) + Math.pow(dy / r, 0.55);
        if (s <= 1.0) {
          const idx = y * size + x;
          starOcc[idx] = 1;
          starCol[idx] = s < 0.44 ? WHITE : s < 0.72 ? SPARK[3] : tipCol;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (!starOcc[idx] && (starOcc[idx - 1] || starOcc[idx + 1] || starOcc[idx - size] || starOcc[idx + size])) {
          out[idx] = OUT_M;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (starOcc[idx]) { out[idx] = starCol[idx]; starOcc[idx] = 0; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    out.fill(0);

    const sweep = f / 26;
    const glowAt = (c) => Math.max(0, 1 - Math.abs(sweep - c) / 0.28);
    const lift = Math.round(Math.sin((f / 36) * Math.PI * 2) * 2.0);
    const cx = 82;

    // Three cleanly separated beveled 3D golden chevrons (union spans y ~ 20..146!)
    renderChevron(cx, 102 + lift, 43, 24, 14.5, glowAt(0.18));
    renderChevron(cx, 72 + lift, 47, 25, 15.0, glowAt(0.45));
    renderChevron(cx, 41 + lift, 51, 26, 15.5, glowAt(0.72));

    // Flanking ascending glowing speed motes
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const t = ((f + i * 6) % 36) / 36;
      if (t < 0.08 || t > 0.88) continue;
      const mx = Math.round(cx + side * (53 + (i >= 2 ? 6 : 0) + (i >= 4 ? 3 : 0)));
      const my = Math.round(132 - t * 88);
      if (mx < 10 || mx >= size - 10 || my < 10 || my >= size - 10) continue;
      const cTop = t > 0.48 ? GOLD[9] : SPARK[2];
      const cBot = t > 0.48 ? GOLD[6] : SPARK[1];
      out[my * size + mx] = cTop;
      out[my * size + mx + 1] = cTop;
      out[(my + 1) * size + mx] = cTop;
      out[(my + 2) * size + mx] = cBot;
      out[(my + 3) * size + mx] = SPARK[0];
    }

    // Dazzling apex starburst pop at peak of sweep!
    const burst = f >= 18 && f <= 33 ? f - 18 : -1;
    if (burst >= 0) {
      const radii = [4, 9, 12, 15, 15, 12, 9, 8, 6, 5, 4, 3, 2, 0, 0, 0];
      const r = radii[burst];
      if (r >= 2) drawBurst(cx, 31 + lift, r, burst < 6 ? GOLD[6] : SPARK[1]);
      if (burst >= 2 && burst <= 11) {
        const d = (burst - 1) * 2.2;
        const sxL = Math.round(cx - 18 - d * 0.7), sxR = Math.round(cx + 18 + d * 0.7);
        const sy = Math.round(33 + lift - d * 0.25);
        const col = burst < 6 ? WHITE : GOLD[7];
        if (sxL > 8 && sy > 8) {
          out[sy * size + sxL] = col; out[sy * size + sxL + 1] = GOLD[6];
        }
        if (sxR < size - 8 && sy > 8) {
          out[sy * size + sxR] = col; out[sy * size + sxR - 1] = GOLD[6];
        }
      }
    } else {
      const id = [3, 6, 4, 2, 0, 3][Math.floor(f / 3) % 6];
      if (id >= 2) drawBurst(cx, 33 + lift, id, GOLD[7]);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return level_up_chevron_badge_hi;
},
function(){
const wooden_ice_sailboat_hi = (() => {
  // 氷上を滑る赤い帆のアイスボート 12fps・36コマ (右向き滑走・164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.36) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const SAIL = ["#3d0d1d","#631426","#8a1c2d","#b02631","#d13838","#e85546","#f67c5c","#fda880","#ffd4b5"].map(hex);
  const CREAM = ["#c9bba6","#e6dac5","#f7efe0","#fffaf2"].map(hex);
  const WOOD = ["#2b1214","#4a2016","#69321d","#8a4725","#ad612f","#cf7d3b","#e79d52","#f6be72","#ffe0a4"].map(hex);
  const STEEL = ["#35455c","#4f6582","#6c85a6","#8ea9c9","#b4cce6","#d6e7f7","#edf6ff","#ffffff"].map(hex);
  const ICE = ["#609bc7","#8ac2e6","#b7e0f7","#def3ff","#ffffff"].map(hex);
  const BRASS = ["#6e4516","#a86e22","#d99f36","#f7cf62","#fff3b0"].map(hex);
  const OUT_D = hex("#1f1324");
  const OUT_M = hex("#451c22");
  const OUT_I = hex("#4778a1");
  const WHITE = hex("#ffffff");

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  let bx0 = size, by0 = size, bx1 = 0, by1 = 0;

  function beginPart() {
    bx0 = size; by0 = size; bx1 = 0; by1 = 0;
  }
  function put(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= size - 6 || y >= size - 6) return;
    occ[y * size + x] = 1;
    colBuf[y * size + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function flushPart(rimDark = OUT_D, rimMid = OUT_D) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(size - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(size - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (occ[idx]) { out[idx] = colBuf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) {
          out[idx] = y > 118 ? rimDark : rimMid;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const base = y * size;
      occ.fill(0, base + bx0, base + bx1 + 1);
    }
  }
  function line(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const r = Math.max(0, w - 0.5);
    const ir = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const fx = x0 + (x1 - x0) * i / n, fy = y0 + (y1 - y0) * i / n;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= r * r + 0.1) put(fx + ox, fy + oy, col);
        }
      }
    }
  }
  function fillPoly(pts, shadeFn) {
    let minY = size, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    minY = Math.max(6, Math.floor(minY));
    maxY = Math.min(size - 7, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xA = Math.max(6, Math.round(xs[i]));
        const xB = Math.min(size - 7, Math.round(xs[i + 1]));
        for (let x = xA; x <= xB; x++) put(x, y, shadeFn(x, y));
      }
    }
  }
  function fillOval(cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, shadeFn(x, y, u, v));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(a * 2) * 1.4);
    const billow = Math.sin(a * 2) * 3.1;
    out.fill(0);

    // 1) Far skate runner peeking behind fuselage
    beginPart();
    line(87, 118 + bob, 90, 131 + bob, STEEL[2], 1.8);
    fillPoly([[70, 128 + bob], [116, 128 + bob], [122, 123 + bob], [114, 134 + bob], [69, 134 + bob]],
      (x, y) => pick(STEEL, clamp(0.68 - (y - (124 + bob)) * 0.08, 0, 1), x, y, 0.25));
    flushPart(OUT_D, OUT_D);

    // Rigging stay cables behind sail
    beginPart();
    line(82, 23 + bob, 136, 108 + bob, STEEL[2], 1.0);
    line(82, 23 + bob, 32, 105 + bob, STEEL[2], 1.0);
    flushPart(OUT_D, OUT_D);

    // 2) Crisp crystalline ice spray plumes kicked up cleanly behind blades
    beginPart();
    for (let i = 0; i < 8; i++) {
      const t = ((f + i * 4.5) % 36) / 36;
      const sx = 60 - t * 38;
      const arc = Math.sin(t * Math.PI) * (5 + (i % 3) * 5.2);
      const sy = 133 - arc;
      const r = (1 - t * 0.65) * (i % 2 === 0 ? 4.4 : 3.1);
      if (sx < 15) continue;
      fillOval(sx, sy, r + 1.0, r * 0.78, (x, y, u, v) => v < -0.15 ? ICE[4] : u > 0.2 ? ICE[1] : ICE[3]);
      if (i % 2 === 0 && sx > 19) {
        fillOval(sx - 3, sy - 4.5, r * 0.55, r * 0.45, () => WHITE);
      }
    }
    flushPart(OUT_I, OUT_I);

    // 3) Varnished wooden mast pole
    beginPart();
    line(77, 25 + bob, 87, 113 + bob, WOOD[4], 3.2);
    line(76, 25 + bob, 86, 111 + bob, WOOD[7], 1.3);
    flushPart(OUT_D, OUT_M);

    // 4) Fluttering masthead crimson pennant streaming LEFT as boat glides RIGHT!
    beginPart();
    const f1 = Math.sin(a * 3) * 3.2, f2 = Math.cos(a * 3) * 3.8;
    fillPoly([
      [77, 21 + bob], [55, 19 + bob + f1], [38, 23 + bob + f2],
      [55, 29 + bob + f1], [77, 30 + bob]
    ], (x, y) => {
      const fold = Math.sin((x - 38) * 0.22 + a * 3) * 0.14;
      const l = 0.62 - (y - (21 + bob)) * 0.045 + fold;
      return pick(SAIL, clamp(l, 0, 1), x, y, 0.28);
    });
    flushPart(OUT_M, OUT_M);

    // 5) Big billowing crimson triangular mainsail with woven panel seams & cream stripes
    beginPart();
    const mTop = [77, 25 + bob];
    const mFoot = [87, 102 + bob];
    const clew = [32 + billow * 0.8, 99 + bob];
    const leach1 = [41 - billow * 1.1, 82 + bob];
    const leach2 = [50 - billow * 1.8, 63 + bob];
    const leach3 = [64 - billow * 1.3, 42 + bob];
    fillPoly([mTop, mFoot, clew, leach1, leach2, leach3], (x, y) => {
      const yt = (y - (25 + bob)) / 77;
      const mastX = 77 + yt * 10;
      const leftX = 77 - yt * 45;
      const u = clamp((x - leftX) / Math.max(1, mastX - leftX), 0, 1);
      const belly = Math.sin(u * Math.PI) * 0.28;
      const seam = (Math.abs((y - (25 + bob)) % 18) < 1.2) ? -0.14 : 0;
      const weave = (noise(x * 0.45, y * 0.45) - 0.5) * 0.08;
      const stripe = (Math.abs(y - (78 + bob)) < 3.0 || Math.abs(y - (52 + bob)) < 2.1) && u > 0.14;
      const l = clamp(0.32 + belly + (1 - yt) * 0.28 + (u - 0.5) * 0.26 + seam + weave, 0, 1);
      return stripe ? pick(CREAM, clamp(l + 0.18, 0, 1), x, y, 0.24) : pick(SAIL, l, x, y, 0.36);
    });
    // Mast sleeve cream leading edge trim
    line(77, 25 + bob, 86, 99 + bob, CREAM[3], 1.8);
    // Wooden horizontal sail boom
    line(30 + billow * 0.8, 99 + bob, 89, 102 + bob, WOOD[2], 3.0);
    line(31 + billow * 0.8, 98 + bob, 88, 101 + bob, WOOD[6], 1.2);
    flushPart(OUT_D, OUT_M);

    // 6) Forward billowing red & cream jib sail
    beginPart();
    const jt = [84, 34 + bob], jf = [136, 107 + bob], jb = [89 - billow * 0.8, 102 + bob];
    fillPoly([jt, [112 + billow * 1.3, 69 + bob], jf, jb], (x, y) => {
      const yt = (y - (34 + bob)) / 73;
      const weave = (noise(x * 0.45 + 7, y * 0.45) - 0.5) * 0.08;
      const seam = Math.abs((y - (34 + bob)) % 19) < 1.0 ? -0.14 : 0;
      const l = clamp(0.54 + (x - 102) * 0.01 - yt * 0.14 + seam + weave, 0, 1);
      if (y > 92 + bob) return pick(CREAM, clamp(l + 0.15, 0, 1), x, y, 0.25);
      return pick(SAIL, l, x, y, 0.32);
    });
    line(84, 34 + bob, 134, 105 + bob, WHITE, 1.5);
    flushPart(OUT_D, OUT_M);

    // 7) Sleek varnished mahogany hull fuselage with wood grain & brass bow fitting
    beginPart();
    fillPoly([
      [29, 110 + bob], [66, 105 + bob], [116, 106 + bob], [144, 112 + bob],
      [137, 119 + bob], [107, 124 + bob], [38, 120 + bob], [25, 114 + bob]
    ], (x, y) => {
      const v = clamp((y - (105 + bob)) / 19, 0, 1);
      const grain = Math.sin(x * 0.14 + y * 0.65 + noise(x * 0.09, y * 0.09) * 2.2) * 0.1;
      const sheen = Math.exp(-Math.pow((v - 0.18) * 6.0, 2)) * 0.22;
      const l = clamp(0.76 - v * 0.62 + (x > 110 ? 0.1 : 0) + grain + sheen, 0, 1);
      return pick(WOOD, l, x, y, 0.3);
    });
    // Cockpit recess & cream trim seat backrest
    fillPoly([[43, 107 + bob], [63, 107 + bob], [62, 112 + bob], [40, 112 + bob]], () => WOOD[0]);
    line(48, 109 + bob, 74, 107 + bob, BRASS[3], 1.3);
    line(34, 110 + bob, 134, 111 + bob, WOOD[8], 1.1);
    // Brass bow fitting cap
    fillOval(140, 113 + bob, 4.2, 2.8, (x, y, u, v) => v < -0.15 ? BRASS[4] : u > 0.2 ? BRASS[1] : BRASS[2]);
    flushPart(OUT_D, OUT_D);

    // 8) Cross-plank strut + mirror-gleaming silver steel main ice runner & rudder blade
    beginPart();
    fillPoly([[89, 117 + bob], [101, 117 + bob], [106, 134 + bob], [94, 134 + bob]],
      (x) => x < 96 ? WOOD[5] : WOOD[2]);
    // Main polished silver steel runner skate gliding right
    const gleamPos = 66 + (f / 36) * 76;
    fillPoly([
      [64, 131 + bob], [123, 131 + bob], [134, 123 + bob],
      [137, 126 + bob], [126, 137 + bob], [67, 137 + bob]
    ], (x, y) => {
      const v = (y - (124 + bob)) / 13;
      const gleam = Math.abs(x - gleamPos) < 6 ? 0.35 : 0;
      const l = clamp(0.80 - v * 0.56 + (x > 112 ? 0.16 : 0) + gleam, 0, 1);
      return pick(STEEL, l, x, y, 0.24);
    });
    line(66, 131 + bob, 125, 131 + bob, WHITE, 1.3);
    // Rear steering rudder blade
    fillPoly([
      [27, 117 + bob], [40, 117 + bob], [42, 135 + bob], [25, 135 + bob], [21, 129 + bob]
    ], (x, y) => pick(STEEL, clamp(0.45 + (y - (120 + bob)) * 0.03, 0, 1), x, y, 0.22));
    flushPart(OUT_D, OUT_D);

    // 9) Crisp gliding ice sheen dashes scrolling leftward under blades
    for (let i = 0; i < 4; i++) {
      const len = [26, 16, 28, 18][i];
      const lx = 142 - ((f * 7 + i * 38) % 108);
      const ly = 141 + (i % 2) * 3;
      if (lx - len >= 14 && lx <= 148) {
        const c = i === 1 || i === 3 ? ICE[4] : ICE[2];
        for (let x = Math.round(lx - len); x <= Math.round(lx); x++) {
          out[ly * size + x] = c;
          if (i === 0) out[(ly + 1) * size + x] = ICE[1];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_ice_sailboat_hi;
}
]);
