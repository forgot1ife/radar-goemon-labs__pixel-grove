window.pixelBatch("6801-hi",[
function(){
const sunstone_crown_circlet_hi = (() => {
  // 太陽石が輝く黄金サークレット 12fps・48コマ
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
        const SUN = ramp(["#5e100c","#ab2812","#eb5c18","#ffa32e","#fff294"], 10);
        const T = f * Math.PI * 2 / P;
        const bob = Math.round(Math.sin(T) * 3.2);
        off(0, bob, () => {
          part(() => arc(82, 92, 53, 26, Math.PI, Math.PI * 2, "#875612", 7), "#422406", 1);
          part(() => {
            arc(82, 94, 55, 29, 0.05, Math.PI - 0.05, GLD[3], 9);
            path([[29,89],[39,67],[58,60],[75,77]], "#ffd452", 7);
            path([[135,89],[125,67],[106,60],[89,77]], "#ffd452", 7);
            poly([[70,70],[82,36],[94,70]], GLD, TX.metal);
            line(82, 39, 73, 67, "#fff8cc", 2.5);
          }, "#4f2c08", 2);
          part(() => {
            oval(82, 87, 17.5, 22, SUN, TX.glaze, 1);
            poly([[82,70],[91,84],[82,101],[73,84]], "#ff8d24");
            oval(77, 77, 5.5, 4.8, "#fff8d6");
          }, "#52140c", 2);
          const fl = Math.max(0, Math.min(1, ((f % 24) - 2) / 6, (20 - (f % 24)) / 8));
          if (fl > 0.12) star(82, 84, Math.round(fl * 20), "#ffe866");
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
return sunstone_crown_circlet_hi;
},
function(){
const sprouting_acorn_oak_hi = (() => {
  // 小さな芽が出た元気などんぐり 12fps・48コマ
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
        const NUT = ramp(["#42200e","#7a3c19","#b06128","#d9924c","#f5c987"], 10);
        const CAP = ramp(["#30180d","#59331a","#85522f","#ad7446"], 8);
        const GRN = ramp(["#1a4720","#30782c","#5cb83e","#9ee65e","#dcffa8"], 8);
        const sw = Math.sin(f * Math.PI * 2 / P * 2) * 5.8;
        oval(82, 138, 36, 8, "#3b2c3d");
        part(() => {
          oval(82, 104, 32.5, 34, NUT, TX.glaze, 0.7);
          poly([[75,133],[89,133],[82,140]], "#5e2f16");
          arc(77, 99, 23, 24, 3.1, 4.4, "#ffe0ad", 4.5);
        }, "#381c0e", 2);
        part(() => {
          oval(82, 80, 35, 18, CAP, TX.weave);
          for (let y = 65; y <= 92; y += 7) {
            for (let x = 53 + (y % 2) * 4; x <= 111; x += 9) {
              if (Math.hypot((x - 82) / 33, (y - 80) / 16) < 0.9) oval(x, y, 1.5, 1.5, "#ad7446");
            }
          }
        }, "#29140a", 2);
        part(() => {
          line(82, 65, 82 + sw, 34, "#2d6b28", 7);
          oval(58 + sw * 0.8, 41, 20.5, 11.5, GRN, TX.soft, 0.3, -0.45);
          line(77 + sw * 0.6, 46, 46 + sw * 0.8, 36, "#e0ffad", 2.5);
          oval(106 + sw * 0.8, 39, 20.5, 11.5, GRN, TX.soft, 0.3, 0.42);
          line(87 + sw * 0.6, 43, 118 + sw * 0.8, 34, "#e0ffad", 2.5);
        }, "#1c3d1b", 2);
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
return sprouting_acorn_oak_hi;
},
function(){
const leather_belt_punch_tool_hi = (() => {
  // 回転刃の革用穴あけポンチ道具 12fps・48コマ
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
        const RED = ramp(["#4f0a16","#8a1826","#cc2c34","#f25449","#ffa896"], 8);
        const SIL = ramp(["#343e54","#657594","#a6b8d4","#ebf2fa"], 8);
        const clickAng = Math.floor(f / 8) * (Math.PI / 3);
        const sq = Math.max(0, Math.min(1, ((f % 16) - 4) / 4, (14 - (f % 16)) / 4)) * 6.5;
        part(() => {
          line(72, 72, 140, 46 + sq, RED[2], 14.5);
          line(72, 92, 140, 118 - sq, RED[2], 14.5);
          line(82, 67, 137, 46 + sq, "#ffaa96", 2.5);
          line(82, 95, 137, 118 - sq, "#ffaa96", 2.5);
        }, "#3d0a14", 2);
        part(() => {
          poly([[43,53],[80,65],[80,80],[53,72]], SIL, TX.metal);
          poly([[43,111],[80,99],[80,84],[53,92]], SIL, TX.metal);
          rect(39, 89, 14.5, 9.5, "#e0a52c");
          oval(75, 82, 9.5, 9.5, SIL, TX.metal, 1);
          oval(75, 82, 4.2, 4.2, "#3d4861");
        }, "#283247", 2);
        const cx = 46, cy = 53;
        part(() => {
          oval(cx, cy, 20.5, 20.5, SIL, TX.metal, 0.9);
          for (let i = 0; i < 6; i++) {
            const a = clickAng + i * Math.PI / 3;
            line(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, "#e8f2ff", 5);
            oval(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 2, 2, "#251728");
          }
          oval(cx, cy, 7.5, 7.5, "#ffd452");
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
return leather_belt_punch_tool_hi;
},
function(){
const star_pillow_dreamling_hi = (() => {
  // 星枕を抱えた眠り小雲魔物 12fps・48コマ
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
        const CLD = ramp(["#7392b8","#a6c6ed","#d6ebff","#ffffff"], 8);
        const CAP = ramp(["#253478","#465bc2","#7c98f2"], 8);
        const STR = ramp(["#966110","#db9e24","#ffd64c","#fff5ad"], 8);
        const T = f * Math.PI * 2 / P;
        const bob = Math.sin(T) * 5.2;
        oval(82, 138, 36, 7, "#3b2c3d");
        off(0, Math.round(bob), () => {
          part(() => {
            oval(82, 92, 43, 31, CLD, TX.soft);
            oval(48, 99, 19, 18, CLD, TX.soft);
            oval(116, 99, 19, 18, CLD, TX.soft);
            oval(63, 72, 22, 19, CLD, TX.soft);
            oval(101, 72, 22, 19, CLD, TX.soft);
            arc(67, 87, 6, 3.6, 0.2, 2.9, "#323d66", 2.5);
            arc(97, 87, 6, 3.6, 0.2, 2.9, "#323d66", 2.5);
            oval(58, 94, 5.2, 3, "#ffa6c2"); oval(106, 94, 5.2, 3, "#ffa6c2");
          }, "#3d5478", 2);
          part(() => {
            poly([[53,65],[92,58],[106,29],[60,43]], CAP, TX.weave);
            line(56, 65, 94, 58, "#ffffff", 7.5);
            oval(108, 31, 8.5, 8.5, "#ffffff");
          }, "#23306b", 2);
          part(() => {
            const pts = [];
            for (let i = 0; i < 10; i++) {
              const a = i * Math.PI / 5 - Math.PI / 2;
              pts.push([82 + Math.cos(a) * (i % 2 ? 12.5 : 27), 111 + Math.sin(a) * (i % 2 ? 12.5 : 27)]);
            }
            poly(pts, STR, TX.soft);
            oval(77, 106, 5.5, 4, "#fffce0");
          }, "#613d0b", 2);
          part(() => { oval(60, 108, 9.5, 7.5, CLD); oval(104, 108, 9.5, 7.5, CLD); }, "#3d5478", 2);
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
return star_pillow_dreamling_hi;
},
function(){
const lantern_night_watchman_hi = (() => {
  // 提灯を掲げる優しい夜回り番 12fps・48コマ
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
        const NVY = ramp(["#11152e","#222c59","#384a87","#5e74ba"], 8);
        const SKN = ramp(["#a8644d","#db9576","#f7bfa4","#ffe6d4"], 8);
        const LNT = ramp(["#7a2b10","#cc5e18","#ffa830","#fff09e"], 8);
        const T = f * Math.PI * 2 / P;
        const sw = Math.sin(T) * 5.2;
        oval(77, 142, 36, 7, "#3b2c3d");
        part(() => {
          rect(56, 125, 12, 17, "#241d2e"); rect(77, 125, 12, 17, "#241d2e");
          poly([[43,125],[53,75],[92,75],[101,125]], NVY, TX.weave);
          line(56, 77, 72, 99, "#e8e2d8", 4.5); line(89, 77, 72, 99, "#e8e2d8", 4.5);
          rect(48, 106, 48, 9.5, "#9e6a32");
        }, "#141830", 2);
        part(() => {
          oval(72, 58, 23, 21.5, SKN, TX.soft);
          oval(65, 60, 3.2, 4, "#1e1626"); oval(82, 60, 3.2, 4, "#1e1626");
          arc(74, 67, 5.8, 3.2, 0.2, 2.9, "#7d3038", 2.2);
          oval(58, 65, 4.5, 2.6, "#ff99b0");
          poly([[48,46],[58,31],[87,31],[97,46]], NVY, TX.weave);
          rect(46, 43, 53, 7.5, "#141830");
          oval(72, 36, 4.2, 3, "#ffd45c");
        }, "#4d2f2e", 2);
        const lx = Math.round(121 + sw), ly = 94;
        oval(lx, ly, 25 + Math.sin(T * 2) * 3, 27 + Math.sin(T * 2) * 3, "#87431f");
        part(() => {
          line(92, 84, 121, 67, NVY[2], 9.5);
          oval(121, 67, 6, 6, SKN);
          line(121, 67, lx, ly - 17, "#3b2c3d", 2.5);
          oval(lx, ly, 15, 18, LNT, TX.paper, 0.5);
          rect(lx - 10, ly - 19, 20, 5, "#251728"); rect(lx - 10, ly + 17, 20, 5, "#251728");
          for (const ry of [-7, 0, 7]) line(lx - 12, ly + ry, lx + 12, ly + ry, "#bd5c1c", 2);
          oval(lx, ly, 5.5, 7, "#fff8d6");
        }, "#381c0c", 2);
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
return lantern_night_watchman_hi;
},
function(){
const download_tray_arrow_hi = (() => {
  // トレイへ降りるダウンロードUI 12fps・36コマ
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
        const BLU = ramp(["#153366","#245eb8","#529ef0","#b0e0ff"], 8);
        const u = (f % 36) / 36;
        const dy = u < 0.55 ? Math.round((u / 0.55) * 39) : 39 - Math.round((u - 0.55) / 0.45 * 39);
        const done = u >= 0.52 && u <= 0.85;
        part(() => {
          poly([[22,89],[41,89],[41,116],[123,116],[123,89],[142,89],[142,135],[22,135]], BLU, TX.metal);
          line(25, 92, 39, 92, "#c2e6ff", 2.5); line(125, 92, 139, 92, "#c2e6ff", 2.5);
          rrect(53, 123, 58, 7.5, 2.5, done ? "#4fe87a" : "#80c8ff");
        }, "#163063", 2);
        off(0, dy, () => {
          part(() => {
            poly([[70,22],[94,22],[94,56],[113,56],[82,84],[51,56],[70,56]], done ? "#a8ffc2" : "#ffffff", TX.glaze);
            line(73, 25, 91, 25, "#ffffff", 2.5);
          }, "#1c386e", 2);
        });
        if (done) { star(34, 58, 7, "#5fe88a"); star(130, 62, 9, "#8affad"); }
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
return download_tray_arrow_hi;
},
function(){
const fennec_fox_big_ears_hi = (() => {
  // 大きな耳を動かすフェネック狐 12fps・48コマ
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
        const CRM = ramp(["#7a5236","#b58458","#deb78a","#f5dab8","#fff5e6"], 10);
        const EAR = ramp(["#a86856","#db8d7b","#ffc4b5"], 8);
        const T = f * Math.PI * 2 / P;
        const el = Math.sin(T * 2) * 5.8, er = Math.sin(T * 2 + 1.4) * 5.8;
        const ht = Math.round(Math.sin(T) * 2.5);
        oval(82, 140, 41, 8, "#3b2c3d");
        part(() => {
          line(97, 123, 127, 116, CRM[3], 14);
          line(127, 116, 135, 92, CRM[3], 13);
          oval(116, 80, 7.8, 7.8, "#4a3326", TX.fur);
        }, "#4d3224", 2);
        part(() => {
          oval(82, 116, 25, 24, CRM, TX.fur);
          oval(82, 116, 16, 17, "#fff5e6", TX.fur);
          oval(70, 135, 7.8, 5.2, CRM, TX.fur); oval(94, 135, 7.8, 5.2, CRM, TX.fur);
        }, "#4d3224", 2);
        off(ht, 0, () => {
          part(() => {
            poly([[53,70],[22 + el,19],[70,53]], CRM, TX.fur);
            poly([[51,62],[31 + el,31],[63,53]], EAR, TX.soft);
          }, "#4d3224", 2);
          part(() => {
            poly([[111,70],[142 + er,19],[94,53]], CRM, TX.fur);
            poly([[113,62],[133 + er,31],[101,53]], EAR, TX.soft);
          }, "#4d3224", 2);
          part(() => {
            oval(82, 72, 30, 23, CRM, TX.fur);
            oval(82, 80, 18, 12, "#fff5e6", TX.fur);
            oval(67, 72, 5.8, 6.8, "#1e1626"); oval(97, 72, 5.8, 6.8, "#1e1626");
            oval(65, 70, 2, 2, "#ffffff"); oval(95, 70, 2, 2, "#ffffff");
            oval(82, 81, 4.2, 3.2, "#251728");
          }, "#4d3224", 2);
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
return fennec_fox_big_ears_hi;
},
function(){
const sesame_mochi_skewer_hi = (() => {
  // 黒ごま香る丸い串団子 12fps・48コマ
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
        const BAM = ramp(["#522d14","#8f582c","#cca058","#f5d796"], 8);
        const MCH = ramp(["#aba4b8","#d6cfe0","#f5f2fa","#ffffff"], 8);
        const SES = ramp(["#110f1a","#221f30","#3a364d","#615b7a"], 8);
        const bob = Math.round(Math.sin(f * Math.PI * 2 / P * 2) * 2.5);
        off(0, bob, () => {
          part(() => {
            line(24, 135, 135, 29, BAM[2], 7.5);
            line(26, 133, 133, 27, "#fae09c", 2.5);
          }, "#381c0e", 2);
          for (const [cx, cy] of [[60,101],[84,77],[108,53]]) {
            part(() => {
              oval(cx, cy + 2, 21, 19.5, MCH, TX.soft, 0.4);
              oval(cx - 1, cy - 4, 18.5, 12.5, SES, TX.glaze, 0.8);
              oval(cx - 9.5, cy + 2, 5.8, 7.5, SES[2]);
              oval(cx + 7.5, cy + 3, 5.2, 6.5, SES[2]);
              for (const [dx, dy] of [[-5,-5],[4,-7],[2,2],[-2,-1]]) oval(cx + dx, cy + dy, 1.5, 1.2, "#cfc9db");
              arc(cx - 2, cy - 4, 12.5, 8.8, 3.1, 4.5, "#8b85a3", 3.5);
            }, "#1f1c2e", 2);
          }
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
return sesame_mochi_skewer_hi;
},
function(){
const wink_star_eye_spark_hi = (() => {
  // 星が弾けるキラキラの瞳 12fps・48コマ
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
        const BLU = ramp(["#0d183d","#1a3b85","#2d70d4","#6ec2ff","#d4f6ff"], 10);
        const u = f % 48;
        const blink = (u >= 28 && u <= 35) ? Math.sin((u - 28) / 7 * Math.PI) : 0;
        const openH = Math.max(4, Math.round(39 * (1 - blink)));
        oval(43, 118, 17, 8.5, "#ff99b8"); oval(121, 118, 17, 8.5, "#ff99b8");
        if (blink < 0.72) {
          part(() => {
            oval(82, 82, 51, openH, "#f5f7ff");
            const ih = Math.min(openH - 2, 33);
            oval(82, 82, 32, ih, (X, Y) => {
              const v = (Y - (82 - ih)) / (ih * 2 || 1);
              return shade(BLU, 0.16 + v * 0.76, X, Y, TX.glaze);
            });
            oval(82, 82, 13, Math.min(ih - 2, 15), "#14102b");
            if (openH > 19) {
              const pts = [];
              for (let i = 0; i < 10; i++) {
                const a = i * Math.PI / 5 - Math.PI / 2;
                pts.push([82 + Math.cos(a) * (i % 2 ? 3.5 : 8), 99 + Math.sin(a) * (i % 2 ? 3.5 : 8)]);
              }
              poly(pts, "#ffe866");
            }
            if (openH > 14) { oval(65, 70, 9, 8.2, "#ffffff"); oval(97, 94, 4.8, 4.2, "#ffffff"); }
          }, "#1a1524", 2);
          arc(82, 82, 53, openH + 2, 3.25, 6.18, "#1a1524", 9.5);
          line(130, 67, 145, 55, "#1a1524", 7.5); line(34, 67, 22, 58, "#1a1524", 5.5);
        } else {
          arc(82, 92, 46, 22, 3.35, 6.08, "#1a1524", 9.5);
          line(125, 82, 142, 75, "#1a1524", 7.5);
        }
        const sp = Math.max(0, Math.min(1, (u - 28) / 4, (44 - u) / 8));
        star(135, 36, Math.round(7 + sp * 9), "#ffe866");
        star(29, 43, Math.round(5 + sp * 7), "#ffd65c");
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
return wink_star_eye_spark_hi;
},
function(){
const herbal_tea_capsule_jar_hi = (() => {
  // 草色カプセルの白い薬小瓶 12fps・48コマ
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
        const WHT = ramp(["#8796b3","#bccae0","#e3ebf7","#ffffff"], 8);
        const GRN = ramp(["#174220","#2b7032","#59b552","#a6eb8c"], 8);
        const roll = Math.sin(f * Math.PI * 2 / P) * 8.5;
        oval(58, 135, 34, 8, "#3b2c3d");
        oval(116 + roll, 133, 19, 6, "#3b2c3d");
        part(() => {
          rrect(29, 56, 60, 80, 12, WHT, TX.glaze);
          rect(39, 43, 41, 14.5, "#d4dce8");
          rrect(34, 24, 51, 22, 4.5, GRN, TX.soft);
          for (let x = 39; x <= 80; x += 7) line(x, 26, x, 43, "#245c2a", 2);
          rect(29, 80, 60, 34, "#66c25e");
          oval(58, 97, 15.5, 12, "#fffcf5");
          oval(58, 97, 8.5, 5.2, "#37853d", TX.soft, 0, -0.5);
          line(36, 60, 36, 125, "#ffffff", 4.5);
        }, "#2c3a54", 2);
        const cx = 118 + roll, cy = 118, rotA = -0.35 + roll * 0.05;
        part(() => {
          const p1 = [cx - Math.cos(rotA) * 12, cy - Math.sin(rotA) * 12];
          const p2 = [cx + Math.cos(rotA) * 12, cy + Math.sin(rotA) * 12];
          cap(p1[0], p1[1], cx, cy, 11.5, 11.5, GRN, TX.glaze, 0.9);
          cap(cx, cy, p2[0], p2[1], 11.5, 11.5, WHT, TX.glaze, 0.9);
          line(p1[0] - 2, p1[1] - 5, p2[0] - 2, p2[1] - 5, "#ffffff", 2.5);
        }, "#251728", 2);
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
return herbal_tea_capsule_jar_hi;
}
]);
