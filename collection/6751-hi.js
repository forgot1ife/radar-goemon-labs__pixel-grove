window.pixelBatch("6751-hi",[
function(){
const mini_espresso_moka_hi = (() => {
  // 香り立つ銀色のマキネッタ 12fps・48コマ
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
        const SIL = ramp(["#2c364c","#51617d","#7e91b0","#b2c4de","#dce7f5","#f7fbff"], 10);
        const SILD = ramp(["#1e2538","#3a4661","#5f708f","#8ea1bd"], 8);
        const BLK = ramp(["#14101f","#282138","#443c59","#68607f"], 8);
        const BRS = ramp(["#6b4410","#ad741c","#e6b03c","#fff09e"], 8);
        const bob = Math.round(Math.sin(f * Math.PI * 2 / P) * 1.4);
        off(0, bob, () => {
          part(() => {
            poly([[112,56],[136,56],[141,66],[135,85],[128,113],[119,112],[125,82],[127,67],[111,67]], BLK, TX.soft);
            path([[131,61],[136,66],[127,104]], "#867da0", 2.5);
          }, "#1a1426", 2);
          part(() => {
            poly([[32,51],[52,49],[51,72],[41,68],[33,57]], SIL, TX.metal);
            line(35, 54, 49, 52, "#ffffff", 2.5);
          }, "#2b354d", 2);
          // Lower octagonal boiler with 3 distinct facet planes
          part(() => {
            poly([[41,98],[109,98],[119,142],[31,142]], SIL, TX.metal);
            poly([[31,142],[53,142],[58,98],[41,98]], SILD, TX.metal);
            poly([[90,98],[109,98],[119,142],[94,142]], SILD, TX.metal);
            line(58, 99, 54, 141, "#f7fbff", 4);
            line(61, 99, 57, 141, "#b8cbe3", 2);
            line(88, 99, 93, 141, "#3b4761", 2.5);
            oval(73, 119, 6.2, 6.2, BRS, TX.metal, 1);
            px(71, 117, "#fffbd6");
          }, "#242c40", 2);
          // Knurled collar ring
          part(() => {
            rect(38, 88, 74, 10, SILD[2]);
            rect(38, 90, 74, 5, "#8da0bd");
            line(41, 91, 98, 91, "#edf4ff", 2);
            for (let x = 44; x <= 104; x += 8) rect(x, 89, 2.5, 8, "#313c54");
          }, "#242c40", 2);
          // Upper carafe
          part(() => {
            poly([[33,47],[117,47],[109,88],[41,88]], SIL, TX.metal);
            poly([[33,47],[55,47],[58,88],[41,88]], SILD, TX.metal);
            poly([[92,47],[117,47],[109,88],[90,88]], SILD, TX.metal);
            line(56, 48, 59, 86, "#ffffff", 4.5);
            line(91, 48, 88, 86, "#3a4661", 2.5);
            line(36, 49, 113, 49, "#f5f9ff", 2);
          }, "#242c40", 2);
          // Conical lid & finial knob
          part(() => {
            poly([[33,47],[61,29],[89,29],[117,47]], SIL, TX.metal);
            poly([[84,29],[117,47],[93,47]], SILD, TX.metal);
            line(38, 45, 61, 31, "#ffffff", 3);
            rect(112, 43, 7, 9, "#3d4963");
          }, "#242c40", 2);
          part(() => {
            poly([[69,22],[81,22],[83,30],[67,30]], BLK, TX.soft);
            rrect(63, 15, 24, 9, 2.5, BLK, TX.soft);
            line(66, 17, 84, 17, "#82799c", 2.5);
          }, "#1a1426", 2);
          steam(40, 42, 30, f, 0, P);
          steam(51, 37, 24, f, 1.8, P);
          const sp = Math.round(7 * Math.max(0, Math.sin(f * Math.PI * 2 / P * 2)));
          if (sp >= 3) star(64, 58, sp, "#fff3ad");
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
return mini_espresso_moka_hi;
},
function(){
const wooden_yoyo_red_star_hi = (() => {
  // 星模様の赤い木製ヨーヨー 12fps・48コマ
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
        const RED = ramp(["#4a0814","#7d1120","#b51e2c","#e33b3b","#f76854","#ffb399"], 10);
        const WOD = ramp(["#3d0a12","#66131f","#991e2b","#c93238"], 8);
        const u = f / P;
        const drop = u < 0.5 ? Math.sin(u * Math.PI) : Math.sin((1 - u) * Math.PI);
        const ez = drop * drop * (3 - 2 * drop);
        const yOff = Math.round(ez * 58);
        const spin = u * Math.PI * 6;
        part(() => {
          arc(82, 18, 7.5, 6.2, 0, Math.PI * 2, "#f0e8d8", 4);
          line(82, 23, 82, 50 + yOff, "#fffaf0", 4.5);
          for (let y = 26; y < 50 + yOff; y += 8) line(80, y, 84, y + 3, "#c4b69e", 1.5);
        }, "#5c4d42", 1);
        off(0, yOff, () => {
          const cy = 56;
          part(() => oval(89, cy, 32, 32, WOD, TX.wood), "#380812", 2);
          part(() => {
            oval(79, cy, 32, 32, RED, TX.glaze, 1);
            arc(79, cy, 27, 27, 0.35, 2.5, "#6b101d", 2.5);
            const pts = [];
            for (let i = 0; i < 10; i++) {
              const a = spin + i * Math.PI / 5 - Math.PI / 2;
              const r = i % 2 === 0 ? 19.5 : 8.2;
              pts.push([79 + Math.cos(a) * r, cy + Math.sin(a) * r]);
            }
            poly(pts, "#fffcf5");
            oval(79, cy, 4.2, 4.2, "#7d1320");
            arc(79, cy, 23, 23, 3.45, 4.5, "#ffd8cc", 4.5);
            oval(62, cy - 12, 4.5, 3, "#ffffff");
          }, "#380812", 2);
          if (ez > 0.3 && ez < 0.92) {
            line(46, cy - 23, 46, cy - 36, "#ffd66b", 2.5);
            line(124, cy - 19, 124, cy - 32, "#ffd66b", 2.5);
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
return wooden_yoyo_red_star_hi;
},
function(){
const metal_hole_punch_blue_hi = (() => {
  // 青い二つ穴の卓上パンチ 12fps・48コマ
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
        const BLU = ramp(["#112047","#1d3975","#2a5ca8","#4588d9","#7dbfff","#cfeaff"], 10);
        const SIL = ramp(["#343e54","#5e6d8a","#95a6c2","#cfd9eb","#f7fbff"], 8);
        const BLK = ramp(["#14111f","#272236","#403a54","#5c5473"], 8);
        const press = Math.max(0, Math.min(1, (f - 6) / 7, (29 - f) / 11));
        const dp = press * 18;
        for (let i = 0; i < 2; i++) {
          const cf = f - 15 - i * 4;
          if (cf >= 0 && cf < 18) {
            const cx = (i === 0 ? 60 : 100) + Math.round(Math.sin(cf * 0.7 + i) * 5);
            const cy = 119 + Math.round(cf * 1.7);
            if (cy < 150) part(() => oval(cx, cy, 5.5, 3.6, "#fffef8"), "#4f5973", 1);
          }
        }
        part(() => {
          poly([[23,104],[138,104],[143,121],[133,130],[28,130],[19,121]], BLK, TX.soft);
          rect(26, 99, 100, 6, "#0d0a14");
        }, "#14111f", 2);
        part(() => {
          rect(55, 73 + dp * 0.9, 12, 26, "#a6b6d1");
          rect(94, 73 + dp * 0.9, 12, 26, "#a6b6d1");
          line(58, 75 + dp * 0.9, 58, 97 + dp * 0.9, "#ffffff", 2.5);
          line(97, 75 + dp * 0.9, 97, 97 + dp * 0.9, "#ffffff", 2.5);
        }, "#283247", 2);
        part(() => {
          poly([[27,84],[127,84],[138,108],[23,108]], BLU, TX.metal);
          line(31, 87, 121, 87, "#b0ddff", 3.5);
          rect(47, 90, 5, 16, "#1b366e");
          rect(108, 90, 5, 16, "#1b366e");
          oval(124, 76, 15, 17, BLU, TX.metal, 0.8);
          oval(124, 76, 6.2, 6.2, SIL, TX.metal, 1);
        }, "#182852", 2);
        const ang = -0.26 + press * 0.25;
        const hx = 124, hy = 72;
        const rot = (x, y) => [hx + (x - hx) * Math.cos(ang) - (y - hy) * Math.sin(ang), hy + (x - hx) * Math.sin(ang) + (y - hy) * Math.cos(ang)];
        part(() => {
          const pts = [[24,46],[34,35],[84,35],[129,57],[129,80],[114,80],[72,62],[24,59]].map(p => rot(p[0], p[1]));
          poly(pts, BLU, TX.glaze);
          path([rot(31, 40), rot(82, 40), rot(118, 58)], "#d6efff", 4.5);
          for (let i = 0; i < 4; i++) line(...rot(40 + i * 9, 46), ...rot(40 + i * 9, 55), "#1b366e", 2.5);
          oval(...rot(124, 72), 5.5, 5.5, SIL, TX.metal, 1);
        }, "#182852", 2);
        part(() => {
          rect(16, 101, 14, 5, "#c4d1e6");
          rect(14, 96, 4.5, 12, "#8c9db8");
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
return metal_hole_punch_blue_hi;
},
function(){
const folded_wood_step_stool_hi = (() => {
  // 折りたたみ式の木製踏み台 12fps・48コマ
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
        const PIN = ramp(["#593016","#8c5428","#bd7d42","#deb06f","#f2cf94","#ffebb8"], 10);
        const PIND = ramp(["#3f200e","#693b1c","#94582d","#bd7b44"], 8);
        const sq = Math.sin(f * Math.PI * 2 / P * 2);
        const by = Math.round(sq * 3.2);
        const sp = sq > 0.3 ? 2 : 0;
        oval(82, 143, 54, 7, "#3c2a3a");
        off(0, by, () => {
          part(() => {
            poly([[88,36],[103,36],[127 + sp,138],[112 + sp,138]], PIND, TX.wood);
            poly([[67,36],[82,36],[54 - sp,138],[39 - sp,138]], PIND, TX.wood);
            rect(51, 107, 62, 10, "#754322");
          }, "#381e0e", 2);
          part(() => {
            poly([[45,41],[63,41],[43 - sp,141],[25 - sp,141]], PIN, TX.wood);
            poly([[101,41],[119,41],[139 + sp,141],[121 + sp,141]], PIN, TX.wood);
            line(54, 46, 35, 136, "#fae2b4", 2);
            line(109, 46, 128, 136, "#754322", 2);
            for (const [rx, ry] of [[53,54],[111,54],[45,102],[119,102]]) {
              oval(rx, ry, 4, 4, "#f5cc62");
              oval(rx, ry, 1.5, 1.5, "#6b430e");
            }
          }, "#3d2110", 2);
          part(() => {
            poly([[38,92],[126,92],[133,107],[31,107]], PIN, TX.wood);
            rect(31, 107, 102, 10, "#854c24");
            line(40, 95, 124, 95, "#fff0c4", 2.5);
            rrect(69, 97, 26, 6.5, 2.5, "#4a2712");
          }, "#3d2110", 2);
          part(() => {
            poly([[41,28],[123,28],[135,48],[29,48]], PIN, TX.wood);
            rect(29, 48, 106, 12, "#854c24");
            line(42, 31, 122, 31, "#fff6d1", 3);
            oval(103, 39, 6, 3, "#6b3d1e");
            rrect(67, 34, 30, 8.5, 3, "#4a2712");
            line(69, 43, 95, 43, "#f7d49c", 2);
          }, "#3d2110", 2);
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
return folded_wood_step_stool_hi;
},
function(){
const glass_petri_culture_hi = (() => {
  // 色とりどり模様のガラスシャーレ 12fps・48コマ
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
        const GLS = ramp(["#425b7d","#7094b8","#a6cce6","#d8f0fc","#ffffff"], 10);
        const AGR = ramp(["#5a9999","#8fd1c4","#c9ede0","#f0fcf5"], 8);
        const T = f * Math.PI * 2 / P;
        oval(82, 130, 58, 14, "#3a2e45");
        part(() => {
          oval(82, 100, 61, 39, GLS, TX.glaze, 0.7);
          oval(82, 83, 61, 36, "#a6cde0");
        }, "#304866", 2);
        part(() => {
          oval(82, 87, 54, 32, AGR, TX.soft);
          for (let i = 0; i <= 26; i++) {
            const s = i / 26;
            const x = 42 + s * 80;
            const y = 84 + Math.sin(s * Math.PI * 2.2) * 15;
            oval(x, y, 5.8, 4.2, "#f08ab0");
          }
          const cols = [
            [55,83,9.0,"#2a998c","#99f2e0",0],[80,73,7.5,"#e04a85","#ffb8d4",1.1],
            [106,84,10,"#24857e","#87ebd8",2.2],[70,98,8.0,"#cf4076","#ffa8c9",3.0],
            [96,103,6.8,"#eb8e3a","#ffe694",4.1],[118,90,5.5,"#e04a85","#ffc4db",5.0]
          ];
          for (const [cx, cy, br, c1, c2, ph] of cols) {
            const r = br + Math.sin(T * 2 + ph) * 1.9;
            oval(cx, cy, r * 1.15, r * 0.85, c1);
            oval(cx - 1.5, cy - 1.2, r * 0.58, r * 0.45, c2);
          }
        }, "#355e73", 1);
        part(() => {
          arc(82, 73, 63, 37, 0, Math.PI * 2, "#dff4ff", 5.5);
          arc(82, 73, 61, 35, 0.2, 2.9, "#7ba3bf", 2.5);
          arc(82, 73, 49, 28, 3.35, 4.4, "#ffffff", 5);
          arc(82, 73, 34, 19, 3.5, 4.1, "#e8f8ff", 2.5);
        }, "#334d69", 1);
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
return glass_petri_culture_hi;
},
function(){
const pocket_label_maker_hi = (() => {
  // テープが出てくる携帯ラベル機 12fps・48コマ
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
        const WHT = ramp(["#7e8da8","#a6b6d1","#cfd9eb","#ebf0f7","#ffffff"], 10);
        const YEL = ramp(["#9c640e","#d6961a","#fcc838","#fff099"], 8);
        const GRY = ramp(["#343e54","#5c6b8a","#8e9eb8","#c4d1e6"], 8);
        const u = f / P;
        const ext = u < 0.72 ? u / 0.72 : (1 - (u - 0.72) / 0.28);
        const tapeLen = Math.round(12 + ext * 39);
        part(() => {
          const x0 = 96, x1 = Math.min(148, x0 + tapeLen);
          rect(x0, 40, x1 - x0, 22, YEL[2]);
          line(x0, 42, x1 - 1, 42, "#fff7bd", 3);
          line(x0, 59, x1 - 1, 59, "#a3680e", 2.5);
          for (let x = x0 + 6; x < x1 - 6; x += 10) rect(x, 47, 5, 8, "#251728");
        }, "#5e3e12", 2);
        part(() => {
          rrect(22, 24, 78, 117, 15, WHT, TX.soft);
          line(34, 138, 88, 138, "#7e8da8", 4);
          line(97, 36, 97, 128, "#8ea0bd", 4);
          line(33, 27, 87, 27, "#ffffff", 3);
          rect(94, 37, 8, 27, "#251728");
          rrect(31, 36, 56, 26, 4.5, "#1e3336");
          rect(35, 40, 48, 18, "#7bb8a8");
          line(37, 43, 81, 43, "#b2ebda", 3);
          const blink = Math.floor(f / 4) % 4;
          for (let i = 0; i <= blink; i++) rect(40 + i * 10, 48, 6.5, 5, "#1d3d38");
          rrect(27, 16, 19, 10, 3, "#3b75cf");
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 4; c++) {
              const kx = 37 + c * 14.5, ky = 78 + r * 14.5;
              const pr = (r === 2 && c === 3 && Math.floor(f / 6) % 2 === 0) ? 2 : 0;
              oval(kx, ky + pr, 5.2, 5.2, r === 2 && c === 3 ? "#f05454" : (r === 0 && c === 0 ? "#4285de" : GRY[2]));
              if (!pr) oval(kx - 1.5, ky - 1.5, 1.5, 1.2, "#ffffff");
            }
          }
          rrect(34, 118, 52, 13, 4.5, "#3b75cf");
          line(39, 121, 80, 121, "#a6d8ff", 2.5);
        }, "#2c3852", 2);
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
return pocket_label_maker_hi;
},
function(){
const vintage_red_fire_box_hi = (() => {
  // 街角の赤いレトロ火災報知柱 12fps・48コマ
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
        const RED = ramp(["#470816","#781122","#b8202c","#e33b3b","#ff6e54","#ffb39c"], 10);
        const BLK = ramp(["#110f1c","#241f33","#3f3954","#665f80"], 8);
        const ang = f * Math.PI * 2 / P * 2;
        const glow = 0.5 + 0.5 * Math.cos(ang);
        if (glow > 0.3) {
          const rL = Math.round(12 + glow * 15);
          for (const a of [-0.55, 0, 0.55, Math.PI - 0.55, Math.PI, Math.PI + 0.55]) {
            line(82 + Math.cos(a) * 16, 29 + Math.sin(a) * 10, 82 + Math.cos(a) * (16 + rL), 29 + Math.sin(a) * (10 + rL * 0.7), glow > 0.7 ? "#fff49e" : "#ff876b", 2.5);
          }
        }
        part(() => {
          poly([[55,140],[109,140],[115,148],[49,148]], BLK, TX.metal);
          rect(60, 132, 44, 10, "#241f33");
          rect(75, 90, 14, 44, "#292438");
          line(78, 92, 78, 132, "#787094", 2.5);
          rect(69, 99, 26, 7.5, "#423c57");
        }, "#161224", 2);
        part(() => {
          poly([[54,46],[110,46],[110,92],[54,92]], RED, TX.glaze);
          poly([[46,46],[61,36],[103,36],[118,46]], RED, TX.metal);
          line(61, 39, 101, 39, "#ffab94", 2.5);
          rrect(61, 53, 42, 31, 3.5, "#781122");
          rrect(64, 56, 36, 25, 2.5, "#cf2d32");
          oval(82, 68, 9.5, 9.5, "#fff4e0");
          rect(80, 63, 4, 10, "#8f1826");
          for (const [bx, by] of [[58,50],[106,50],[58,86],[106,86]]) oval(bx, by, 2, 2, "#ffd466");
          line(57, 49, 57, 88, "#ffa894", 2.5);
        }, "#3b0a14", 2);
        part(() => {
          rect(70, 34, 24, 6, "#241f33");
          oval(82, 27, 11, 11, glow > 0.6 ? "#ff5247" : "#cf2635");
          const rx = Math.round(Math.sin(ang) * 5.5);
          oval(82 + rx, 27, 4, 5.5, "#fff6c2");
          oval(80 + rx, 25, 2, 2, "#ffffff");
        }, "#470816", 2);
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
return vintage_red_fire_box_hi;
},
function(){
const terraced_rice_paddies_hi = (() => {
  // 水を張った緑の棚田風景 12fps・48コマ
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
        const SKY = ramp(["#3c7ed1","#68b0ed","#9fd8ff","#e3f5ff"], 10);
        const T = f * Math.PI * 2 / P;
        const cM1 = rgb("#6ea0d4"), cM2 = rgb("#44788f"), cG1 = rgb("#8ed149"), cRip = rgb("#ebfbff"), cW1 = rgb("#4284c4"), cW2 = rgb("#6bb6e6");
        const cSw1 = rgb("#a8e654"), cSw2 = rgb("#397d29");
        part(() => {
          rrect(15, 17, 134, 130, 19, SKY, TX.soft);
          const cs = Math.sin(T) * 7.5;
          oval(48 + cs, 34, 19, 7.5, "#ffffff");
          oval(62 + cs, 31, 12, 7.5, "#f5fcff");
          oval(111 - cs * 0.6, 39, 17, 6.5, "#ffffff");
          for (let x = 17; x < 147; x++) {
            const mh = 51 - Math.round(Math.sin(x * 0.06) * 7 + Math.cos(x * 0.12) * 4);
            for (let y = mh; y < 68; y++) cur[y * S + x] = y < mh + 5 ? cM1 : cM2;
          }
          const tiers = [
            { y: 58, a: 5.5, p: 0.2, h: 17, g: rgb("#4da332") },
            { y: 75, a: 6.5, p: 1.3, h: 22, g: rgb("#3f8f2c") },
            { y: 97, a: 7.5, p: 2.3, h: 24, g: rgb("#347d26") },
            { y: 121, a: 6.0, p: 0.5, h: 25, g: rgb("#276621") }
          ];
          for (let ti = 0; ti < tiers.length; ti++) {
            const tr = tiers[ti], invH = 1 / tr.h;
            for (let x = 17; x < 147; x++) {
              const wy = Math.round(tr.y + Math.sin(x * 0.05 + tr.p) * tr.a);
              const yMax = Math.min(145, wy + tr.h);
              const outsideX = x < 33 || x > 130;
              const dxEdge = x < 33 ? 33 - x : x - 130;
              for (let y = wy; y < yMax; y++) {
                if (outsideX && y > 130 && dxEdge * dxEdge + (y - 130) * (y - 130) > 324) continue;
                const d = (y - wy) * invH;
                cur[y * S + x] = d < 0.22 ? tr.g : (d < 0.34 ? cG1 : (Math.sin(x * 0.19 + T * 2 + y * 0.38 + ti) > 0.78 ? cRip : (d > 0.72 ? cW1 : cW2)));
              }
              if ((x + ti * 5) % 9 === 0) {
                const sw = Math.round(Math.sin(T * 2 + x * 0.14) * 1.4);
                const sy = wy + ((tr.h * 3) / 5 | 0);
                if (sy < 141 && x > 23 && x < 140) {
                  cur[(sy - 4) * S + x + sw] = cSw1; cur[(sy - 3) * S + x + sw] = cSw1; cur[(sy - 2) * S + x] = cSw1; cur[sy * S + x] = cSw2;
                }
              }
            }
          }
          arc(34, 36, 17, 17, Math.PI, Math.PI * 1.5, "#eef8ff", 2.5);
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
return terraced_rice_paddies_hi;
},
function(){
const sandstone_arch_bridge_hi = (() => {
  // 砂岩の自然なアーチ岩地形 12fps・48コマ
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
        const SND = ramp(["#471a14","#732c1d","#a34628","#cf6d39","#eba05b","#fad091"], 10);
        const T = f * Math.PI * 2 / P;
        oval(82, 138, 60, 7, "#4d2c36");
        part(() => {
          for (let y = 29; y <= 137; y++) {
            for (let x = 17; x <= 147; x++) {
              const nx = (x - 82) / 65;
              const topY = 38 + nx * nx * 38 + Math.sin(x * 0.1) * 4 - (Math.abs(x - 78) < 21 ? 5 : 0);
              const inArch = ((x - 82) / 34) ** 2 + ((y - 130) / 55) ** 2 < 1;
              const sideLim = 63 - Math.max(0, (y - 76) * 0.14) + Math.sin(y * 0.13) * 2.5;
              if (y >= topY && Math.abs(x - 82) <= sideLim && !inArch) {
                const strata = Math.sin(y * 0.23 + Math.sin(x * 0.08) * 1.4);
                const sun = (y < topY + 12) ? 0.3 : (y > 112 ? -0.22 : 0);
                px(x, y, shade(SND, 0.5 + strata * 0.24 + sun - nx * 0.18, x, y, TX.stone));
              }
            }
          }
          arc(82, 130, 35, 56, 3.55, 5.0, "#4f1e15", 4);
          arc(82, 130, 37, 58, 3.25, 3.8, "#f5b878", 2.5);
          oval(36, 133, 19, 7.5, ramp(["#964e2a","#cc8247","#fad293"]), TX.stone);
          oval(125, 133, 21, 8.5, ramp(["#964e2a","#cc8247","#fad293"]), TX.stone);
        }, "#3d1812", 2);
        for (let i = 0; i < 10; i++) {
          const u = ((f + i * 5) % P) / P;
          const sx = Math.round(21 + u * 122);
          const sy = Math.round(79 + Math.sin(T * 2 + i * 1.7) * 21 + (i % 3 - 1) * 9);
          if (sx > 18 && sx < 146 && sy > 32 && sy < 134) {
            rect(sx, sy, 2.5, 2.5, i % 2 ? "#ffeaa8" : "#f5c27a");
          }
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
return sandstone_arch_bridge_hi;
},
function(){
const striped_rain_poncho_hi = (() => {
  // 雨粒弾く黄色いレインポンチョ 12fps・48コマ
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
        const YEL = ramp(["#693d08","#a36810","#db9a18","#f7c828","#ffe454","#fff59e"], 10);
        const DRP = ramp(["#23529c","#55a6f0","#a8e0ff","#ffffff"], 8);
        const sw = Math.sin(f * Math.PI * 2 / P) * 2.8;
        off(sw * 0.4, 0, () => {
          part(() => oval(82, 41, 24, 22, "#36253b"), "#251728", 2);
          part(() => {
            poly([[53,48],[111,48],[141 + sw,123],[116 + sw,130],[82 + sw,125],[48 + sw,130],[23 + sw,123]], YEL, TX.weave);
            for (let y = 76; y <= 112; y += 16) {
              const half = 29 + (y - 48) * 0.42;
              line(82 - half + sw * 0.5, y, 82 + half + sw * 0.5, y, "#d48d17", 4.5);
            }
            line(60, 52, 39 + sw, 123, "#fff6ad", 4.5);
            line(82, 57, 82 + sw, 121, "#c47d10", 2.5);
            line(103, 52, 123 + sw, 123, "#ad6c0e", 4);
            rect(78, 55, 9, 39, "#ffd438");
            for (let y = 62; y <= 88; y += 10) oval(82.5, y, 3, 3, "#fff8d6");
          }, "#4f2e08", 2);
          part(() => {
            oval(82, 36, 27, 23, YEL, TX.soft, 0.4);
            oval(82, 41, 17, 16, "#3a2840");
            arc(82, 36, 23, 19, 3.2, 5.1, "#fff5aa", 4);
            line(72, 53, 67, 70, "#fff8d6", 2.5);
            line(92, 53, 97, 70, "#fff8d6", 2.5);
          }, "#4f2e08", 2);
          for (const [dx, ph] of [[52,0],[72,12],[101,6],[114,22],[43,30],[87,36]]) {
            const u = ((f + ph) % 24) / 24;
            const dy = Math.round(55 + u * 75);
            const rx = Math.round(dx + (dx < 82 ? -u * 12 : u * 12));
            if (u < 0.86) {
              part(() => {
                oval(rx, dy, 4.4, 5.4, DRP, TX.glaze, 1);
                oval(rx - 1.2, dy - 1.8, 1.4, 1.4, "#ffffff");
              }, "#234a85", 1);
            }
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
return striped_rain_poncho_hi;
}
]);
