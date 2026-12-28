window.pixelBatch("6801-mono",[
function(){
const sunstone_crown_circlet_mono = (() => {
  // 太陽石が輝く黄金サークレット 12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const T = f * Math.PI * 2 / P;
        const bob = Math.round(Math.sin(T) * 3);
        off(0, bob, () => {
          part(() => arc(78, 87, 50, 25, Math.PI, Math.PI * 2, hatch(4, 1, 1, 1, 0.45), 6), 1);
          part(() => {
            arc(78, 89, 53, 27, 0.05, Math.PI - 0.05, 2, 8);
            arc(78, 89, 53, 27, 0.05, Math.PI - 0.05, 1, 2);
            path([[27,85],[37,64],[55,57],[71,73]], 2, 6);
            path([[128,85],[119,64],[101,57],[85,73]], 2, 6);
            poly([[66,66],[78,34],[90,66]], tone(0.9));
            line(78, 37, 69, 64, 2, 3);
          }, 2);
          part(() => {
            oval(78, 82, 16.5, 21, cross(4, 1, 0.42));
            poly([[78,66],[87,80],[78,96],[69,80]], 2);
            oval(73, 73, 5, 4.5, 2);
          }, 2);
          const fl = Math.max(0, Math.min(1, ((f % 24) - 2) / 6, (20 - (f % 24)) / 8));
          if (fl > 0.15) sparkle(78, 80, Math.round(fl * 18));
        });
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return sunstone_crown_circlet_mono;
},
function(){
const sprouting_acorn_oak_mono = (() => {
  // 小さな芽が出た元気などんぐり 12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const sw = Math.sin(f * Math.PI * 2 / P * 2) * 5.5;
        oval(78, 131, 34, 8, stipple(0.45));
        part(() => {
          oval(78, 99, 31, 32, orbHatch(0.35, 0.85, 6));
          poly([[71,126],[85,126],[78,133]], 1);
          arc(73, 94, 22, 23, 3.1, 4.4, 2, 4.5);
        }, 3);
        part(() => {
          oval(78, 76, 33, 17, cross(5, 2, 0.25));
          arc(78, 76, 30, 14, 3.3, 4.9, 2, 2.5);
        }, 3);
        part(() => {
          line(78, 62, 78 + sw, 32, 1, 6.5);
          oval(55 + sw * 0.8, 39, 19.5, 11, hatch(5, 1, 1, 1, 0.72), -0.45);
          line(73 + sw * 0.6, 43, 43 + sw * 0.8, 34, 2, 2.5);
          oval(101 + sw * 0.8, 37, 19.5, 11, tone(0.92), 0.42);
          line(82 + sw * 0.6, 41, 112 + sw * 0.8, 32, 1, 2);
        }, 3);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return sprouting_acorn_oak_mono;
},
function(){
const leather_belt_punch_tool_mono = (() => {
  // 回転刃の革用穴あけポンチ道具 12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const clickAng = Math.floor(f / 8) * (Math.PI / 3);
        const sq = Math.max(0, Math.min(1, ((f % 16) - 4) / 4, (14 - (f % 16)) / 4)) * 6;
        part(() => {
          line(69, 69, 133, 44 + sq, cross(4, 1, 0.42), 14);
          line(69, 87, 133, 112 - sq, cross(4, 1, 0.38), 14);
          line(78, 64, 130, 44 + sq, 2, 2.5);
          line(78, 90, 130, 112 - sq, 2, 2.5);
        }, 3);
        part(() => {
          poly([[41,50],[76,62],[76,76],[50,69]], tone(0.9));
          poly([[41,105],[76,94],[76,80],[50,87]], hatch(5, 1, 1, 1, 0.72));
          rect(37, 85, 14, 9, hatch(4, 1, 0, 1, 0.65));
          oval(71, 78, 9, 9, orb(0.35, 0.98));
          oval(71, 78, 4, 4, 1);
        }, 3);
        const cx = 43, cy = 50;
        part(() => {
          oval(cx, cy, 19.5, 19.5, orb(0.55, 0.98));
          for (let i = 0; i < 6; i++) {
            const a = clickAng + i * Math.PI / 3;
            line(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, cx + Math.cos(a) * 25, cy + Math.sin(a) * 25, 1, 4.5);
            oval(cx + Math.cos(a) * 25, cy + Math.sin(a) * 25, 2, 2, 2);
          }
          oval(cx, cy, 7, 7, 1);
        }, 3);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return leather_belt_punch_tool_mono;
},
function(){
const star_pillow_dreamling_mono = (() => {
  // 星枕を抱えた眠り小雲魔物 12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const T = f * Math.PI * 2 / P;
        const bob = Math.sin(T) * 5;
        oval(78, 131, 34, 7, stipple(0.42));
        off(0, Math.round(bob), () => {
          part(() => {
            oval(78, 87, 41, 30, tone(0.95));
            oval(46, 94, 18, 17, orb(0.65, 1.0));
            oval(110, 94, 18, 17, orb(0.65, 1.0));
            oval(60, 69, 21, 18, 2);
            oval(96, 69, 21, 18, 2);
            oval(78, 103, 32, 16, stipple(0.18));
            arc(64, 82, 5.5, 3.5, 0.2, 2.9, 1, 2.5);
            arc(92, 82, 5.5, 3.5, 0.2, 2.9, 1, 2.5);
            arc(78, 89, 4.5, 2.5, 0.1, 3.0, 1, 2);
          }, 3);
          part(() => {
            poly([[50,62],[87,55],[101,27],[57,41]], cross(5, 1, 0.42));
            line(53, 62, 89, 55, 2, 7);
            oval(103, 30, 8, 8, 2);
          }, 3);
          part(() => {
            const pts = [];
            for (let i = 0; i < 10; i++) {
              const a = i * Math.PI / 5 - Math.PI / 2;
              pts.push([78 + Math.cos(a) * (i % 2 ? 12 : 26), 105 + Math.sin(a) * (i % 2 ? 12 : 26)]);
            }
            poly(pts, 2);
          }, 3);
          part(() => {
            oval(57, 103, 9, 7, 2);
            oval(99, 103, 9, 7, 2);
          }, 2);
        });
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return star_pillow_dreamling_mono;
},
function(){
const lantern_night_watchman_mono = (() => {
  // 提灯を掲げる優しい夜回り番 12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const T = f * Math.PI * 2 / P;
        const sw = Math.sin(T) * 5;
        oval(73, 135, 34, 7, stipple(0.5));
        part(() => {
          rect(53, 119, 11, 16, 1); rect(73, 119, 11, 16, 1);
          poly([[41,119],[50,71],[87,71],[96,119]], cross(5, 1, 0.28));
          line(53, 73, 69, 94, 2, 4.5); line(85, 73, 69, 94, 2, 4.5);
          rect(46, 101, 46, 9, hatch(4, 1, 1, 1, 0.5));
        }, 3);
        part(() => {
          oval(69, 55, 22, 20.5, orb(0.75, 1.0));
          oval(62, 57, 3, 3.8, 1); oval(78, 57, 3, 3.8, 1);
          arc(70, 64, 5.5, 3, 0.2, 2.9, 1, 2);
          poly([[46,43],[55,30],[82,30],[92,43]], cross(4, 1, 0.25));
          rect(43, 41, 50, 7, 1);
          oval(69, 34, 4, 3, 2);
        }, 3);
        const lx = Math.round(115 + sw), ly = 89;
        arc(lx, ly, 24, 26, 0, Math.PI * 2, stipple(0.22), 3);
        part(() => {
          line(87, 80, 115, 64, 1, 9);
          oval(115, 64, 5.5, 5.5, 2);
          line(115, 64, lx, ly - 16, 1, 2.5);
          oval(lx, ly, 14, 17, 2);
          rect(lx - 9, ly - 18, 18, 5, 1);
          rect(lx - 9, ly + 16, 18, 5, 1);
          for (const ry of [-7, 0, 7]) line(lx - 12, ly + ry, lx + 12, ly + ry, 1, 1.5);
        }, 3);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return lantern_night_watchman_mono;
},
function(){
const download_tray_arrow_mono = (() => {
  // トレイへ降りるダウンロードUI 12fps・36コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 36;
  
  const _draw = (f, P) => {
        const u = (f % 36) / 36;
        const dy = u < 0.55 ? Math.round((u / 0.55) * 37) : 37 - Math.round((u - 0.55) / 0.45 * 37);
        const done = u >= 0.52 && u <= 0.85;
        part(() => {
          poly([[21,85],[39,85],[39,110],[117,110],[117,85],[135,85],[135,128],[21,128]], cross(5, 1, 0.42));
          line(23, 87, 37, 87, 2, 2.5); line(119, 87, 133, 87, 2, 2.5);
          rrect(50, 117, 55, 7, 2, done ? 2 : hatch(4, 1, 1, 1, 0.5));
        }, 3);
        off(0, dy, () => {
          part(() => {
            poly([[66,21],[89,21],[89,53],[108,53],[78,80],[48,53],[66,53]], done ? 2 : tone(0.95));
            line(69, 25, 86, 25, 1, 2);
          }, 3);
        });
        if (done) { sparkle(32, 55, 7); sparkle(124, 59, 9); }
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return download_tray_arrow_mono;
},
function(){
const fennec_fox_big_ears_mono = (() => {
  // 大きな耳を動かすフェネック狐 12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const T = f * Math.PI * 2 / P;
        const el = Math.sin(T * 2) * 5.5, er = Math.sin(T * 2 + 1.4) * 5.5;
        const ht = Math.round(Math.sin(T) * 2.5);
        oval(78, 133, 39, 8, stipple(0.45));
        part(() => {
          line(92, 117, 121, 110, 2, 13);
          line(121, 110, 128, 87, 2, 12);
          oval(110, 76, 7.5, 7.5, 1);
        }, 3);
        part(() => {
          oval(78, 110, 24, 23, tone(0.92));
          oval(78, 110, 15, 16, 2);
          oval(66, 128, 7.5, 5, 2); oval(89, 128, 7.5, 5, 2);
        }, 3);
        off(ht, 0, () => {
          part(() => {
            poly([[50,66],[21 + el,18],[66,50]], tone(0.9));
            poly([[48,59],[30 + el,30],[60,50]], hatch(4, 1, 1, 1, 0.55));
          }, 3);
          part(() => {
            poly([[105,66],[135 + er,18],[89,50]], tone(0.9));
            poly([[108,59],[126 + er,30],[96,50]], hatch(4, 1, -1, 1, 0.55));
          }, 3);
          part(() => {
            oval(78, 69, 29, 22, orb(0.75, 1.0));
            oval(78, 76, 17, 11.5, 2);
            oval(64, 69, 5.5, 6.5, 1); oval(92, 69, 5.5, 6.5, 1);
            oval(62, 67, 2, 2, 2); oval(90, 67, 2, 2, 2);
            oval(78, 77, 4, 3, 1);
          }, 3);
        });
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return fennec_fox_big_ears_mono;
},
function(){
const sesame_mochi_skewer_mono = (() => {
  // 黒ごま香る丸い串団子 12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const bob = Math.round(Math.sin(f * Math.PI * 2 / P * 2) * 2.5);
        off(0, bob, () => {
          part(() => {
            line(23, 128, 128, 27, 2, 7);
            line(25, 126, 126, 25, 1, 2);
          }, 2);
          for (const [cx, cy] of [[57,96],[80,73],[103,50]]) {
            part(() => {
              oval(cx, cy + 2, 20, 18.5, orb(0.78, 1.0));
              oval(cx - 1, cy - 4, 17.5, 12, cross(3, 2, 0.14));
              oval(cx - 9, cy + 2, 5.5, 7, 1);
              oval(cx + 7, cy + 3, 5, 6, 1);
              for (const [dx, dy] of [[-5,-5],[4,-7],[2,2],[-2,-1]]) dot(cx + dx, cy + dy, 2);
              arc(cx - 2, cy - 4, 12, 8.5, 3.1, 4.5, 2, 3.5);
            }, 3);
          }
        });
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return sesame_mochi_skewer_mono;
},
function(){
const wink_star_eye_spark_mono = (() => {
  // 星が弾けるキラキラの瞳 12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const u = f % 48;
        const blink = (u >= 28 && u <= 35) ? Math.sin((u - 28) / 7 * Math.PI) : 0;
        const openH = Math.max(4, Math.round(37 * (1 - blink)));
        oval(41, 112, 16, 8, stipple(0.28));
        oval(115, 112, 16, 8, stipple(0.28));
        if (blink < 0.72) {
          part(() => {
            oval(78, 78, 48, openH, 2);
            const ih = Math.min(openH - 2, 31);
            oval(78, 78, 30, ih, (X, Y) => {
              const v = (Y - (78 - ih)) / (ih * 2 || 1);
              return v < 0.45 ? cross(4, 2, 0.18)(X, Y) : hatch(4, 0, 1, 1, 0.48 + v * 0.3)(X, Y);
            });
            oval(78, 78, 12.5, Math.min(ih - 2, 14), 1);
            if (openH > 18) oval(62, 66, 8.5, 8, 2);
            if (openH > 14) oval(92, 89, 4.5, 4, 2);
          }, 3);
          arc(78, 78, 50, openH + 2, 3.25, 6.18, 1, 9);
          line(124, 64, 138, 53, 1, 7);
          line(32, 64, 21, 55, 1, 5);
        } else {
          arc(78, 87, 43, 21, 3.35, 6.08, 1, 9);
          line(119, 78, 135, 71, 1, 7);
        }
        const sp = Math.max(0, Math.min(1, (u - 28) / 4, (44 - u) / 8));
        sparkle(128, 34, Math.round(7 + sp * 9));
        sparkle(27, 41, Math.round(5 + sp * 7));
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return wink_star_eye_spark_mono;
},
function(){
const herbal_tea_capsule_jar_mono = (() => {
  // 草色カプセルの白い薬小瓶 12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S); // 0=clear, 1=ink, 2=paper
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = buf, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    const c = typeof v === "function" ? v(xi, yi) : v;
    if (!c) return;
    cur[yi * S + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rawDot(x, y, v) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (xi >= 4 && yi >= 4 && xi <= S - 5 && yi <= S - 5 && v) buf[yi * S + xi] = v;
  }
  // 1=ink(black), 2=paper(white). brightness t in [0..1]
  function tone(t, x, y) { return t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bayer(x, y) < t ? 2 : 1); }
  function hatch(gap, dx, dy, w, t = 0.5) {
    return (x, y) => {
      const m = (((x * dx + y * dy) % gap) + gap) % gap;
      return m < w ? 1 : (bayer(x, y) < t ? 2 : 1);
    };
  }
  function cross(gap, w, bgT = 0.8) {
    return (x, y) => {
      const a = (((x + y) % gap) + gap) % gap;
      const b = (((x - y) % gap) + gap) % gap;
      return (a < w || b < w) ? 1 : (bayer(x, y) < bgT ? 2 : 1);
    };
  }
  function stipple(den) {
    return (x, y) => hash(x, y) < den ? 1 : 2;
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), lim = Math.max(rx, ry) + 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(cy - lim); y <= Math.ceil(cy + lim); y++) {
      for (let x = Math.floor(cx - lim); x <= Math.ceil(cx + lim); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx || 1);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry || 1);
        const d = u * u + v * v;
        if (d > 1.01) continue;
        if (isNum) dot(x, y, fn);
        else if (typeof fn === "function") dot(x, y, fn(x + ox, y + oy, u, v, Math.sqrt(Math.max(0, 1 - d))));
      }
    }
  }
  function orb(lo, hi, hx = 0, hy = 0) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * (u - hx) - 0.56 * (v - hy) + 0.68 * nz + 0.25) / 1.25);
      return tone(lo + (hi - lo) * l, X, Y);
    };
  }
  function orbHatch(lo, hi, gap = 6) {
    return (X, Y, u, v, nz) => {
      const l = clamp((-0.46 * u - 0.56 * v + 0.68 * nz + 0.25) / 1.25);
      const t = lo + (hi - lo) * l;
      if (t < 0.28) return ((((X + Y) % gap) + gap) % gap < 2 || (((X - Y) % gap) + gap) % gap < 1) ? 1 : tone(t, X, Y);
      if (t < 0.56) return (((X + Y) % gap) + gap) % gap < 1 ? 1 : tone(t, X, Y);
      return tone(t, X, Y);
    };
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(i, j, fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = x + r, x1 = x + w - r, y0 = y + r, y1 = y + h - r;
    for (let j = Math.floor(y); j <= Math.ceil(y + h); j++) {
      for (let i = Math.floor(x); i <= Math.ceil(x + w); i++) {
        const dx = i < x0 ? x0 - i : i > x1 ? i - x1 : 0;
        const dy = j < y0 ? y0 - j : j > y1 ? j - y1 : 0;
        if (dx * dx + dy * dy <= r * r + 0.35) dot(i, j, fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const isNum = typeof fn === "number";
    for (let y = Math.floor(Math.min(y0, y1) - rm); y <= Math.ceil(Math.max(y0, y1) + rm); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rm); x <= Math.ceil(Math.max(x0, x1) + rm); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        if (isNum) dot(x, y, fn);
        else dot(x, y, fn(x + ox, y + oy, ex / (w || 1), ey / (w || 1), Math.sqrt(Math.max(0, 1 - d2 / (w * w || 1)))));
      }
    }
  }
  function line(x0, y0, x1, y1, c = 1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    const r = Math.max(0.5, w * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) dot(x, y, c);
      else oval(x, y, r, r, c);
    }
  }
  function path(pts, c = 1, w = 2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c = 1, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w); q = r;
    }
  }
  function part(fn, t = 2) {
    const pcur = cur, pb0 = bx0, pb1 = bx1, py0 = by0, py1 = by1;
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = pcur;
    if (bx1 >= bx0) {
      const x0 = Math.max(4, bx0 - t), x1 = Math.min(S - 5, bx1 + t);
      const y0 = Math.max(4, by0 - t), y1 = Math.min(S - 5, by1 + t);
      const tt = t * t + 0.5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t > 0) {
            let hit = false;
            for (let dy = -t; dy <= t && !hit; dy++) {
              for (let dx = -t; dx <= t; dx++) {
                if (dx * dx + dy * dy <= tt && tmp[(y + dy) * S + (x + dx)]) { hit = true; break; }
              }
            }
            if (hit) buf[i] = 1;
          }
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
    bx0 = Math.min(pb0, bx0); bx1 = Math.max(pb1, bx1);
    by0 = Math.min(py0, by0); by1 = Math.max(py1, by1);
  }
  function sparkle(cx, cy, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    for (let i = -rr - 2; i <= rr + 2; i++) {
      rawDot(cx + i, cy - 1, 1); rawDot(cx + i, cy + 1, 1);
      rawDot(cx - 1, cy + i, 1); rawDot(cx + 1, cy + i, 1);
    }
    rawDot(cx - rr - 2, cy, 1); rawDot(cx + rr + 2, cy, 1);
    rawDot(cx, cy - rr - 2, 1); rawDot(cx, cy + rr + 2, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) rawDot(cx + dx, cy + dy, 1);
    for (let i = -rr; i <= rr; i++) { rawDot(cx + i, cy, 2); rawDot(cx, cy + i, 2); }
    rawDot(cx - 1, cy - 1, 2); rawDot(cx + 1, cy + 1, 2); rawDot(cx - 1, cy + 1, 2); rawDot(cx + 1, cy - 1, 2);
  }
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        const rr = pass ? r : r + edge;
        for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
          for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.3) rawDot(x + dx, y + dy, pass ? 2 : 1);
          }
        }
      }
    }
  }
  function steam(x, y, h, f, seed, per) {
    const list = [];
    for (let k = 0; k < h; k += 2.2) {
      const ph = ((k - f * 26 / (per / 2) + seed * 11) % 24 + 24) % 24;
      if (ph >= 15) continue;
      const sx = x + Math.sin(k * 0.16 - f * Math.PI * 2 / per * 2 + seed) * 5;
      list.push([sx, y - k, k < h - 8 ? 3.5 : 2.1]);
    }
    puffs(list, 2);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    for (let i = 0; i < S * S; i++) scr[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const roll = Math.sin(f * Math.PI * 2 / P) * 8;
        oval(55, 128, 32, 8, stipple(0.45));
        oval(110 + roll, 126, 18, 6, stipple(0.45));
        part(() => {
          rrect(27, 53, 57, 76, 11, tone(0.95));
          rect(37, 41, 39, 14, hatch(5, 0, 1, 1, 0.8));
          rrect(32, 23, 48, 21, 4, hatch(4, 1, 0, 1, 0.45));
          rect(27, 76, 57, 32, cross(5, 1, 0.45));
          oval(55, 92, 15, 11.5, 2);
          oval(55, 92, 8, 5, hatch(4, 1, 1, 1, 0.45), -0.5);
          line(34, 57, 34, 119, 2, 4.5);
        }, 3);
        const cx = 112 + roll, cy = 112;
        const rotA = -0.35 + roll * 0.05;
        part(() => {
          const p1 = [cx - Math.cos(rotA) * 11, cy - Math.sin(rotA) * 11];
          const p2 = [cx + Math.cos(rotA) * 11, cy + Math.sin(rotA) * 11];
          cap(p1[0], p1[1], cx, cy, 11, 11, cross(4, 1, 0.35));
          cap(cx, cy, p2[0], p2[1], 11, 11, 2);
          line(p1[0] - 2, p1[1] - 5, p2[0] - 2, p2[1] - 5, 2, 2.5);
        }, 3);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return herbal_tea_capsule_jar_mono;
}
]);
