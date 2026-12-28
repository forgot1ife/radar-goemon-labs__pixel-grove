window.pixelBatch("6761-hi",[
function(){
const hibiscus_iced_tea_jar_hi = (() => {
  // 真っ赤なハイビスカスティー瓶 12fps・48コマ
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
        const RUB = ramp(["#420616","#780d28","#b51838","#e33452","#ff6b7d","#ffadba"], 10);
        const GLS = ramp(["#475f80","#789ab8","#b5d4eb","#e3f4ff","#ffffff"], 8);
        const ICE = ramp(["#6cb0de","#a6dcfa","#dcf4ff","#ffffff"], 8);
        const T = f * Math.PI * 2 / P;
        const bob = Math.sin(T * 2) * 3.2;
        part(() => {
          arc(116, 88, 19, 29, -1.5, 1.5, "#b5d4eb", 11);
          arc(116, 88, 19, 29, -1.2, 1.1, "#f5fcff", 3);
        }, "#3a4f6b", 2);
        part(() => {
          rrect(36, 43, 78, 99, 17, GLS, TX.glaze);
          rect(43, 29, 63, 17, "#b5d4eb");
          line(42, 32, 107, 32, "#ffffff", 3);
          rrect(43, 58, 63, 77, 12, RUB, TX.glaze);
          for (let x = 44; x <= 105; x++) {
            const wy = 58 + Math.round(Math.sin(x * 0.11 + T * 2) * 2);
            rect(x, wy, 1, 3, "#ff99a8");
          }
          oval(75, 126, 26, 7, "#6b0a22");
          line(47, 61, 47, 118, "#ffb8c2", 4.5);
          line(102, 61, 102, 120, "#6b0d26", 2.5);
          line(48, 138, 99, 138, "#d4ecfa", 4);
        }, "#304866", 2);
        for (const [cx, cy, ang] of [[63, 65 + bob, -0.25],[87, 72 - bob, 0.2],[73, 99 + bob * 0.6, 0.1]]) {
          part(() => {
            oval(cx, cy, 11, 10, ICE, TX.glaze, 0.9, ang);
            line(cx - 5, cy - 4, cx + 4, cy - 4, "#ffffff", 2);
          }, "#8f1938", 1);
        }
        part(() => {
          for (let i = 0; i < 5; i++) {
            const a = i * Math.PI * 2 / 5 + 0.3;
            oval(89 + Math.cos(a) * 8.5, 46 + Math.sin(a) * 6, 5.8, 4.8, "#e82c58");
          }
          oval(89, 46, 3.6, 3.6, "#ffd954");
        }, "#5c0c24", 1);
        part(() => {
          line(69, 56, 53, 17, "#fff4eb", 7);
          for (let i = 0; i < 5; i++) line(67 - i * 3.2, 50 - i * 7.5, 71 - i * 3.2, 50 - i * 7.5, "#ff5c78", 2.5);
        }, "#4f2e2e", 1);
        const sp = Math.round(7 * Math.max(0, Math.sin(T * 2)));
        if (sp >= 3) star(53, 82, sp, "#ffe6ec");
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
return hibiscus_iced_tea_jar_hi;
},
function(){
const tin_space_saucer_toy_hi = (() => {
  // 光って回るブリキの円盤玩具 12fps・48コマ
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
        const SIL = ramp(["#2c354a","#51617d","#8394b3","#b8c8e0","#e3ecf7","#ffffff"], 10);
        const YEL = ramp(["#9e5e0e","#de9a1f","#ffd84c","#fff8c2"], 8);
        const T = f * Math.PI * 2 / P;
        const bob = Math.round(Math.sin(T * 2) * 5.2);
        off(0, bob, () => {
          if (f % 6 < 4) {
            poly([[69,106],[95,106],[87,126 + (f % 3) * 3],[77,126 + (f % 3) * 3]], f % 4 < 2 ? "#ffe866" : "#66e8ff");
          }
          part(() => {
            oval(82, 99, 43, 15.5, SIL, TX.metal);
            for (const x of [53, 82, 111]) oval(x, 111, 5.5, 4.2, SIL, TX.metal, 0.8);
          }, "#2c354a", 2);
          part(() => {
            oval(82, 58, 31, 29, YEL, TX.glaze, 0.6);
            oval(82, 61, 9.5, 9.5, "#3b9c5c");
            oval(77, 58, 2, 2.2, "#15261e"); oval(87, 58, 2, 2.2, "#15261e");
            arc(82, 58, 26, 24, 3.3, 4.5, "#ffffff", 4.5);
          }, "#3c4b66", 2);
          part(() => {
            oval(82, 82, 62, 22, SIL, TX.metal, 0.9);
            arc(82, 82, 60, 19.5, 0.06, Math.PI - 0.06, "#d93238", 7);
            line(24, 82, 140, 82, "#ff8775", 2.5);
            arc(82, 80, 50, 15.5, 3.2, 4.25, "#ffffff", 4.5);
            for (let i = 0; i < 6; i++) {
              const a = T * 2 + i * Math.PI / 3;
              if (Math.sin(a) > -0.15) {
                const wx = 82 + Math.cos(a) * 49, wy = 84 + Math.sin(a) * 12.5;
                oval(wx, wy, 6.2, 4.8, "#fff29e");
                oval(wx, wy, 3.4, 2.6, "#ff4c4c");
                px(wx - 1.5, wy - 1.5, "#ffffff");
              }
            }
          }, "#242e45", 2);
          part(() => {
            line(82, 29, 82, 16, "#b8c8e0", 4.5);
            oval(82, 16, 6.2, 6.2, f % 8 < 4 ? "#ff6b5c" : "#d93238");
            oval(80, 14, 2, 2, "#fff5cc");
          }, "#3b0a14", 2);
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
return tin_space_saucer_toy_hi;
},
function(){
const hanging_brass_mobile_hi = (() => {
  // 月と星が揺れる真鍮モビール 12fps・48コマ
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
        const GLD = ramp(["#593409","#965e14","#cf9224","#f2c244","#ffe680","#fffbd1"], 10);
        const T = f * Math.PI * 2 / P;
        const tilt = Math.sin(T) * 0.14;
        const s1 = Math.sin(T + 0.5) * 8, s2 = Math.cos(T + 1.2) * 6;
        part(() => {
          arc(82, 29, 6.2, 5, 0, Math.PI * 2, GLD[3], 3);
          line(82, 34, 82, 48, "#e0a52c", 4);
        }, "#4f2e0a", 1);
        const l1x = 42, l1y = 56 + Math.round(Math.sin(tilt) * 26);
        const r1x = 122, r1y = 56 - Math.round(Math.sin(tilt) * 26);
        part(() => {
          line(l1x, l1y, r1x, r1y, "#ffd65c", 4.5);
          oval(82, 56, 5.2, 5.2, GLD, TX.metal, 1);
          oval(l1x, l1y, 4, 4, GLD, TX.metal, 1);
          oval(r1x, r1y, 4, 4, GLD, TX.metal, 1);
        }, "#4f2e0a", 1);
        const mx = l1x + s1 * 0.4, my = l1y + 38;
        line(l1x, l1y + 3, mx, my - 15, "#ab6e18", 2.2);
        part(() => {
          for (let y = -24; y <= 24; y++) {
            for (let x = -24; x <= 24; x++) {
              if (x * x + y * y <= 490 && (x - 9) * (x - 9) + (y + 3) * (y + 3) >= 325) {
                px(mx + x, my + y, shade(GLD, 0.72 - x * 0.015 - y * 0.01, mx + x, my + y, TX.metal));
              }
            }
          }
          oval(mx - 8, my, 2, 2, "#5c360b");
        }, "#4f2e0a", 2);
        const subX = r1x, subY = r1y + 20;
        line(r1x, r1y + 3, subX, subY, "#ab6e18", 2.2);
        const slx = subX - 15 + s2 * 0.3, sly = subY + 4 + Math.round(Math.sin(T - 0.8) * 3);
        const srx = subX + 15 - s2 * 0.3, sry = subY + 4 - Math.round(Math.sin(T - 0.8) * 3);
        part(() => {
          line(slx, sly - 2, srx, sry - 2, "#ffd65c", 4);
          oval(subX, subY, 3.8, 3.8, GLD, TX.metal, 1);
        }, "#4f2e0a", 1);
        const drawStar = (cx, cy, r) => {
          const pts = [];
          for (let i = 0; i < 10; i++) {
            const a = i * Math.PI / 5 - Math.PI / 2 + Math.sin(T + cx) * 0.16;
            const rr = i % 2 === 0 ? r : r * 0.44;
            pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
          }
          part(() => { poly(pts, GLD, TX.metal); oval(cx - 2, cy - 2, 2.2, 2, "#fffce0"); }, "#4f2e0a", 2);
        };
        line(slx, sly, slx, sly + 19, "#ab6e18", 2.2);
        drawStar(slx, sly + 28, 12);
        line(srx, sry, srx, sry + 28, "#ab6e18", 2.2);
        drawStar(srx, sry + 37, 15);
        line(82, 60, 82, 90, "#ab6e18", 2.2);
        part(() => oval(82, 97, 7, 7, GLD, TX.metal, 1), "#4f2e0a", 2);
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
return hanging_brass_mobile_hi;
},
function(){
const wooden_table_tennis_bat_hi = (() => {
  // 赤ラバーの卓球ラケットと白球 12fps・48コマ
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
        const RED = ramp(["#4d0a16","#851424","#bf262d","#e8453f","#ff7866","#ffb8a8"], 10);
        const WOD = ramp(["#4a2712","#784220","#ab6835","#d4985a","#f2ca8f"], 8);
        const BAL = ramp(["#9aa3b8","#cfd8e8","#edf2fa","#ffffff"], 8);
        const u = ((f + 10) % 24) / 24;
        const h = Math.abs(Math.sin(u * Math.PI));
        const dip = u < 0.16 ? Math.round((1 - u / 0.16) * 5) : 0;
        const by = Math.round(82 - h * 50);
        off(0, dip, () => {
          part(() => {
            oval(82, 103, 44, 26, "#d99d62", TX.wood);
            oval(82, 108, 44, 25, "#7d4924", TX.wood);
          }, "#3d2110", 2);
          part(() => {
            poly([[101,110],[118,104],[143,125],[132,140],[103,119]], WOD, TX.wood);
            line(109, 108, 138, 130, "#f5d49c", 3.5);
            line(115, 107, 140, 127, "#3b8a84", 2.5);
          }, "#3d2110", 2);
          part(() => {
            oval(82, 99, 43, 25, RED, TX.soft, 0.25);
            arc(82, 99, 34, 18, 3.25, 4.35, "#ffb8a6", 4.5);
            const sr = Math.max(4.5, 13 - h * 8.5);
            oval(80, 97, sr, sr * 0.55, "#871424");
          }, "#3b0a14", 2);
        });
        const sq = u < 0.08 ? 1.16 : 1.0;
        part(() => {
          oval(80, by, 13.5 * sq, 13.5 / sq, BAL, TX.soft, 0.8);
          oval(75, by - 4, 3.2, 2.5, "#ffffff");
        }, "#3a384c", 2);
        if (u < 0.14) {
          line(62, 89, 52, 81, "#ffe680", 2.5);
          line(99, 89, 109, 81, "#ffe680", 2.5);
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
return wooden_table_tennis_bat_hi;
},
function(){
const brass_cymbal_stand_hi = (() => {
  // きらめく真鍮のスタンドシンバル 12fps・48コマ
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
        const BRS = ramp(["#543308","#8f5a12","#c98f22","#f0be3c","#ffe375","#fffad1"], 10);
        const SIL = ramp(["#343e54","#62718f","#99a9c4","#d8e4f5","#ffffff"], 8);
        const sf = f % 24;
        const wob = sf < 18 ? Math.sin(sf * 1.45) * Math.exp(-sf * 0.16) * 0.16 : 0;
        const wu = sf < 16 ? sf / 16 : -1;
        if (wu >= 0 && wu < 1) {
          const rx = 48 + wu * 21, ry = 15 + wu * 11;
          arc(82, 58, rx, ry, -0.45, 0.45, wu < 0.5 ? "#fff09e" : "#e8b434", 2.5);
          arc(82, 58, rx, ry, Math.PI - 0.45, Math.PI + 0.45, wu < 0.5 ? "#fff09e" : "#e8b434", 2.5);
        }
        part(() => {
          line(82, 105, 43, 133, "#7e8eab", 7);
          line(82, 105, 121, 133, "#56637d", 7);
          line(82, 105, 82, 136, "#a8b8d4", 7);
          oval(43, 136, 5.5, 4.2, "#241f33"); oval(121, 136, 5.5, 4.2, "#241f33"); oval(82, 138, 5.5, 3.8, "#241f33");
          rect(77, 62, 10, 50, SIL[2]);
          line(80, 64, 80, 110, "#ffffff", 2.5);
          rect(72, 102, 20, 9, "#3b4459");
          rect(74, 84, 16, 7, "#4e5c78");
          line(63, 119, 82, 90, "#a8b8d4", 3);
          line(101, 119, 82, 90, "#707f9e", 3);
        }, "#242c40", 2);
        const cx = 82, cy = 60;
        const rot = (x, y) => [cx + (x - cx) * Math.cos(wob) - (y - cy) * Math.sin(wob), cy + (x - cx) * Math.sin(wob) + (y - cy) * Math.cos(wob)];
        part(() => {
          oval(cx, cy, 53, 18.5, (X, Y) => {
            const dx = X - cx, dy = Y - cy;
            const lx = dx * Math.cos(-wob) - dy * Math.sin(-wob);
            const ly = dx * Math.sin(-wob) + dy * Math.cos(-wob);
            const r = Math.hypot(lx / 53, ly / 18.5);
            const sheen = Math.cos(Math.atan2(ly, lx) * 2 - 0.8);
            const groove = Math.sin(r * 38) * 0.08;
            return shade(BRS, 0.58 + sheen * 0.28 + groove - ly * 0.012, X, Y, TX.metal);
          }, TX.metal, 0, wob);
          oval(...rot(cx, cy - 7), 16, 8.5, BRS, TX.metal, 1, wob);
          const wp = rot(cx, cy - 16);
          rect(wp[0] - 4, wp[1], 8, 5, "#dce7f5");
          arc(cx, cy, 46, 16, 0.3, 1.3, "#fff8cc", 2.5);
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
return brass_cymbal_stand_hi;
},
function(){
const raw_indigo_clay_lump_hi = (() => {
  // なめらかな青い陶芸粘土塊 12fps・48コマ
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
        const CLY = ramp(["#22304a","#384e73","#54719c","#7899c4","#a8c7e6","#dcf0ff"], 10);
        const WOD = ramp(["#4f2c16","#854c26","#bd7d42","#ebd09c"], 8);
        const sh = Math.sin(f * Math.PI * 2 / P) * 8.5;
        oval(80, 132, 54, 10, "#3b2c3d");
        part(() => {
          for (let y = 39; y <= 132; y++) {
            for (let x = 21; x <= 128; x++) {
              const u = (x - 75) / 50, v = (y - 91) / 43;
              const wob = Math.sin(Math.atan2(v, u) * 3 + 0.6) * 0.08 + Math.cos(u * 4) * 0.04;
              const d = u * u * (y < 77 ? 1.24 : 0.96) + v * v + wob;
              if (d <= 1.0) {
                const nz = Math.sqrt(Math.max(0, 1 - d));
                const band = Math.exp(-Math.pow((x - 59 - sh) / 12, 2)) * (y < 101 ? 0.25 : 0);
                px(x, y, shade(CLY, 0.2 + (-0.42 * u - 0.56 * v + 0.72 * nz) * 0.78 + band, x, y, TX.glaze));
              }
            }
          }
          arc(61 + sh * 0.4, 72, 17, 21, 2.7, 4.1, "#edf8ff", 4.5);
          oval(51 + sh * 0.3, 67, 5, 3.2, "#ffffff");
          oval(70, 48, 14.5, 7.5, "#a8c7e6");
        }, "#1e2a40", 2);
        part(() => {
          poly([[101,94],[133,53],[145,60],[138,91],[118,130],[104,128]], WOD, TX.wood);
          line(108, 124, 132, 62, "#f5d79c", 2.5);
          oval(125, 82, 5.2, 5.2, "#3d2110");
          oval(110, 120, 7.5, 8.5, "#6785ad");
        }, "#381e0e", 2);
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
return raw_indigo_clay_lump_hi;
},
function(){
const woven_linen_dishcloth_hi = (() => {
  // 格子柄のふっくら麻ふきん 12fps・48コマ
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
        const CRM = ramp(["#a89d8b","#ccc2ae","#e8e0cc","#fffdf5"], 8);
        const NVY = ramp(["#152142","#263c6e","#3e5c99","#6382c2"], 8);
        const flt = Math.sin(f * Math.PI * 2 / P) * 3.2;
        oval(82, 130, 60, 10, "#3b2c3d");
        part(() => {
          poly([[24,99],[140,99],[145,116],[135,128],[29,128],[19,116]], "#c4baaa", TX.weave);
          rect(24, 106, 116, 4.5, "#948a7a");
          for (let x = 34; x < 134; x += 24) rect(x, 110, 7.5, 16, "#263b69");
        }, "#332a36", 2);
        part(() => {
          poly([[36,48],[128,48],[145,99 + flt],[19,99 - flt * 0.3]], (X, Y) => {
            const v = (Y - 48) / 51;
            const u = (X - 82) / (46 + v * 17);
            const sx = (u + 1) * 67, sy = v * 51;
            const nx = ((sx + 2) % 24) < 7.5, ny = ((sy + 2) % 17) < 5.2;
            if (nx && ny) return shade(NVY, 0.2 - v * 0.1, X, Y, TX.weave);
            if (nx || ny) return shade(NVY, 0.65 - v * 0.12, X, Y, TX.weave);
            return shade(CRM, 0.85 - v * 0.18, X, Y, TX.weave);
          });
          poly([[19,99 - flt * 0.3],[145,99 + flt],[140,111 + flt],[24,111 - flt * 0.3]], (X, Y) => (((X - 24) % 24) < 7.5) ? "#233763" : "#e3dac8");
          line(38, 51, 126, 51, "#ffffff", 3);
          arc(132, 108 + flt, 7.5, 5, -0.5, 1.8, "#d94f5c", 2.5);
        }, "#2c2430", 2);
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
return woven_linen_dishcloth_hi;
},
function(){
const crimson_slash_arc_fx_hi = (() => {
  // 鋭く閃く深紅の斬撃エフェクト 12fps・36コマ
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
        const sh = ((f % 18) - 9) * 0.024;
        const cx = 56, cy = 110;
        const o1 = [], i1 = [], o2 = [], i2 = [], o3 = [], i3 = [];
        for (let i = 0; i <= 42; i++) {
          const s = i / 42;
          const a = -2.28 + s * 2.15 + sh;
          const rO = 78 - Math.pow(s - 0.55, 2) * 40;
          const w = Math.pow(Math.sin(s * Math.PI), 1.3) * 26;
          o1.push([cx + Math.cos(a) * rO, cy + Math.sin(a) * rO]);
          i1.push([cx + Math.cos(a) * (rO - w), cy + Math.sin(a) * (rO - w)]);
          o2.push([cx + Math.cos(a) * (rO - 2), cy + Math.sin(a) * (rO - 2)]);
          i2.push([cx + Math.cos(a) * (rO - w * 0.65), cy + Math.sin(a) * (rO - w * 0.65)]);
          o3.push([cx + Math.cos(a) * (rO - 3), cy + Math.sin(a) * (rO - 3)]);
          i3.push([cx + Math.cos(a) * (rO - w * 0.3), cy + Math.sin(a) * (rO - w * 0.3)]);
        }
        part(() => {
          poly(o1.concat(i1.slice().reverse()), "#9e0f2d");
          poly(o2.concat(i2.slice().reverse()), "#f02c4d");
          poly(o3.concat(i3.slice().reverse()), "#fff5eb");
        }, "#3d081c", 2);
        const burst = (f % 18) / 18;
        for (let i = 0; i < 6; i++) {
          const ba = -2.1 + i * 0.45, br = 62 + burst * 18;
          const sx = cx + Math.cos(ba) * br, sy = cy + Math.sin(ba) * br;
          if (sx > 14 && sx < 150 && sy > 14 && sy < 150) star(sx, sy, 4 + (i % 2) * 2, i % 2 ? "#ffe8a0" : "#ff6b6b");
        }
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    main.fill(0); post.length = 0;
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush("#3d081c");
    return canvas;
  };
})();
return crimson_slash_arc_fx_hi;
},
function(){
const treasure_map_pin_ui_hi = (() => {
  // 赤い旗が立つ地図ピンUI 12fps・48コマ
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
        const PAP = ramp(["#78542a","#ab8046","#d6b170","#edd095","#fff3d4"], 10);
        const RED = ramp(["#4f0c18","#8a1826","#c92c34","#f2524c","#ffa896"], 8);
        const sf = f % 24;
        const drop = sf < 6 ? Math.round((1 - sf / 6) * 30) : 0;
        const ru = sf >= 5 ? (sf - 5) / 19 : -1;
        part(() => {
          poly([[22,70],[86,58],[142,75],[135,135],[79,142],[19,125]], PAP, TX.paper);
          line(82, 60, 80, 140, "#a67d44", 2.5);
          line(27, 101, 135, 105, "#b88e52", 2);
          for (let i = 0; i < 6; i++) rect(34 + i * 8.5, 116 - i * 3.4, 5, 2.5, "#8c3c28");
          arc(113, 87, 9.5, 5, 3.1, 6.2, "#9e723d", 2);
          arc(48, 84, 9.5, 5, 3.1, 6.2, "#9e723d", 2);
          line(77, 94, 87, 104, "#b8242e", 3); line(87, 94, 77, 104, "#b8242e", 3);
          line(24, 73, 84, 60, "#fff8e6", 2.5);
        }, "#4d351b", 2);
        if (ru >= 0 && ru < 1) {
          arc(82, 99, 10 + ru * 36, 4.5 + ru * 17, 0, Math.PI * 2, ru < 0.5 ? "#ffe866" : "#e0a52c", 3);
        }
        off(0, -drop, () => {
          part(() => {
            line(82, 99, 82, 38, "#dce6f5", 5);
            line(80, 97, 80, 40, "#ffffff", 2);
            oval(82, 34, 8, 8, ramp(["#6e4710","#c48d24","#ffe680"]), TX.metal, 1);
            const wv = Math.round(Math.sin(f * Math.PI * 2 / P * 2) * 3.8);
            poly([[83,41],[125,53 + wv],[83,70]], RED, TX.weave);
            line(85, 44, 120, 54 + wv, "#ffb8a6", 2.5);
          }, "#3d0b14", 2);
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
return treasure_map_pin_ui_hi;
},
function(){
const wooden_rickshaw_cart_hi = (() => {
  // 赤い幌のレトロな人力車 12fps・48コマ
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
        const RED = ramp(["#4d0a16","#8a1826","#cc2c34","#f25449","#ff9e85"], 10);
        const WOD = ramp(["#3d1e0e","#6e3c1c","#a36230","#d49252","#f2c98d"], 8);
        const T = f * Math.PI * 2 / P;
        const bob = Math.round(Math.abs(Math.sin(T * 2)) * 3.2);
        const spin = T * 2;
        off(0, -bob, () => {
          part(() => {
            line(63, 97, 17, 86, "#854c24", 7.5);
            line(62, 95, 18, 84, "#f0c888", 2.5);
            oval(17, 86, 4.5, 4.5, "#312b40");
          }, "#2b1710", 2);
          oval(101, 111, 31, 31, "#3b354d");
          part(() => {
            poly([[60,75],[125,75],[133,106],[63,111]], WOD, TX.wood);
            poly([[68,78],[116,78],[116,95],[68,95]], "#2b2538");
            oval(60, 77, 6, 7.5, "#ffd45c");
          }, "#2e1a10", 2);
          part(() => {
            poly([[72,29],[118,31],[138,56],[133,82],[101,80],[87,48],[68,39]], RED, TX.weave);
            line(101, 78, 84, 34, "#7a1424", 2.5);
            line(101, 78, 110, 34, "#7a1424", 2.5);
            line(101, 78, 130, 54, "#7a1424", 2.5);
            line(76, 33, 116, 35, "#ffb8a6", 3.5);
          }, "#3d0a14", 2);
        });
        const wx = 94, wy = 111;
        part(() => {
          arc(wx, wy, 32, 32, 0, Math.PI * 2, "#241f33", 6.5);
          arc(wx, wy, 27, 27, 0, Math.PI * 2, "#b57a42", 3);
          for (let i = 0; i < 8; i++) {
            const a = spin + i * Math.PI / 4;
            line(wx, wy, wx + Math.cos(a) * 25, wy + Math.sin(a) * 25, i % 2 ? "#d9a062" : "#854c24", 2.2);
          }
          oval(wx, wy, 7, 7, ramp(["#6e4710","#d69b2c","#fff2a3"]), TX.metal, 1);
        }, "#1c1826", 2);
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
return wooden_rickshaw_cart_hi;
}
]);
