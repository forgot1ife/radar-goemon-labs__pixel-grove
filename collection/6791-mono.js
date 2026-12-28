window.pixelBatch("6791-mono",[
function(){
const berry_yogurt_parfait_cup_mono = (() => {
  // 層が可愛い苺ヨーグルトドリンク 12fps・48コマ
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
        const sw = Math.sin(f * Math.PI * 2 / P) * 3.5;
        oval(78, 135, 32, 6, stipple(0.45));
        part(() => {
          line(85, 57, 103 + sw * 0.5, 16, hatch(4, 1, 1, 1, 0.65), 11);
          oval(103 + sw * 0.5, 16, 6, 3, 1);
        }, 3);
        part(() => {
          poly([[48,53],[108,53],[99,131],[57,131]], (X, Y) => {
            const v = (Y - 53) / 78;
            const s = Math.sin(X * 0.12 + v * 7.5) * 0.5 + 0.5;
            if (v > 0.72 || (s > 0.62 && v > 0.16 && v < 0.7)) return cross(4, 1, 0.35)(X, Y);
            return tone(0.95 - (X - 55) * 0.002, X, Y);
          });
          line(53, 57, 60, 124, 2, 4.5);
          oval(78, 55, 32, 9, tone(0.9));
          oval(78, 48, 26, 12.5, orb(0.75, 1.0));
          oval(78, 39, 16, 9, 2);
        }, 3);
        part(() => {
          oval(67, 37, 11, 12, cross(4, 1, 0.4));
          for (const [dx, dy] of [[-4,0],[3,-2],[0,5],[-3,6],[4,4]]) dot(67 + dx, 37 + dy, 2);
          poly([[57,25],[67,30],[76,25],[69,23],[67,18]], 1);
          oval(62, 31, 2.5, 2, 2);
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
return berry_yogurt_parfait_cup_mono;
},
function(){
const wooden_balance_bird_mono = (() => {
  // 指先で立つ木製やじろべえ鳥 12fps・48コマ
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
        const ang = Math.sin(f * Math.PI * 2 / P) * 0.22;
        part(() => {
          oval(78, 131, 27, 8, hatch(5, 1, 0, 1, 0.58));
          poly([[73,128],[83,128],[80,64],[76,64]], hatch(5, 1, 0, 1, 0.72));
          oval(78, 64, 5, 4, 2);
        }, 3);
        const px0 = 78, py0 = 62;
        const rot = (x, y) => [px0 + (x - px0) * Math.cos(ang) - (y - py0) * Math.sin(ang), py0 + (x - px0) * Math.sin(ang) + (y - py0) * Math.cos(ang)];
        part(() => {
          poly([[73,57],[53,50],[21,71],[27,80],[62,64],[76,62]].map(p => rot(p[0], p[1])), hatch(5, 1, 1, 1, 0.6));
          poly([[83,57],[103,50],[135,71],[129,80],[94,64],[80,62]].map(p => rot(p[0], p[1])), hatch(5, 1, -1, 1, 0.6));
          poly([[69,50],[78,27],[87,50]].map(p => rot(p[0], p[1])), tone(0.9));
          poly([[78,62],[67,48],[78,37],[89,48]].map(p => rot(p[0], p[1])), orbHatch(0.42, 0.9, 6));
          poly([[73,53],[83,53],[78,62]].map(p => rot(p[0], p[1])), 2);
          line(...rot(27, 73), ...rot(57, 55), 2, 2.5);
          line(...rot(129, 73), ...rot(99, 55), 2, 2.5);
          oval(...rot(72, 47), 2, 2, 1); oval(...rot(84, 47), 2, 2, 1);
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
return wooden_balance_bird_mono;
},
function(){
const glass_prism_chime_mono = (() => {
  // 虹を映すガラス風鈴飾り 12fps・48コマ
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
        const sw = Math.sin(T) * 8;
        part(() => {
          arc(78, 17, 6, 5, 0, Math.PI * 2, 1, 3);
          line(78, 22, 78, 34, 1, 2);
        }, 2);
        part(() => {
          poly([[78,32],[106,55],[78,82],[50,55]], (X, Y) => {
            const u = (X - 78) / 28, v = (Y - 57) / 25;
            if (u + v < -0.15) return 2;
            if (u + v < 0.35) return stipple(0.18)(X, Y);
            return hatch(5, 1, 1, 1, 0.65)(X, Y);
          });
          line(78, 32, 66, 57, 1, 2); line(78, 32, 90, 57, 1, 2);
          line(50, 55, 106, 55, 1, 2);
          line(66, 57, 78, 82, 1, 2); line(90, 57, 78, 82, 1, 2);
        }, 3);
        line(78, 82, 78 + sw * 0.4, 92, 1, 2);
        part(() => {
          poly([[69 + sw * 0.4, 92],[87 + sw * 0.4, 92],[92 + sw, 133],[71 + sw, 131]], hatch(6, 0, 1, 1, 0.72));
          line(73 + sw * 0.5, 96, 78 + sw * 0.9, 126, 2, 2.5);
          arc(80 + sw * 0.7, 112, 6, 3.5, 0, Math.PI, 2, 2);
        }, 3);
        for (let i = 0; i < 4; i++) {
          const rx = 78 + Math.cos(T + i * 1.6) * 48;
          const ry = 57 + Math.sin(T * 2 + i * 1.7) * 24;
          if (rx > 16 && rx < 140 && ry > 16 && ry < 140) sparkle(rx, ry, 4);
        }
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
return glass_prism_chime_mono;
},
function(){
const yellow_kayak_paddle_mono = (() => {
  // 両端にブレードのあるカヤックパドル 12fps・48コマ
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
        const ang = -0.35 + Math.sin(T * 2) * 0.36;
        const cx = 78, cy = 78;
        const rot = (x, y) => [cx + (x - cx) * Math.cos(ang) - (y - cy) * Math.sin(ang), cy + (x - cx) * Math.sin(ang) + (y - cy) * Math.cos(ang)];
        part(() => {
          const a = rot(32, 78), b = rot(124, 78);
          line(a[0], a[1], b[0], b[1], 1, 9);
          line(a[0], a[1] - 2, b[0], b[1] - 2, 2, 2.2);
          for (const rx of [48, 108]) oval(...rot(rx, 78), 4, 7, 1, ang);
        }, 2);
        const blade = (s) => {
          part(() => {
            poly([rot(78 + s * 32, 78), rot(78 + s * 48, 66), rot(78 + s * 62, 71), rot(78 + s * 62, 87), rot(78 + s * 48, 92)], hatch(5, 1, -s, 1, 0.78));
            line(...rot(78 + s * 34, 78), ...rot(78 + s * 60, 78), 1, 2.5);
            line(...rot(78 + s * 41, 71), ...rot(78 + s * 57, 73), 2, 3);
          }, 3);
        };
        blade(-1); blade(1);
        const dip = Math.sin(T * 2) > 0 ? 1 : -1;
        for (let i = 0; i < 4; i++) {
          const u = (((f % 24) + i * 5) % 24) / 24;
          const sx = 78 + dip * (41 + u * 16), sy = 103 - Math.sin(u * Math.PI) * 19;
          if (u < 0.85) part(() => oval(sx, sy, 3.8, 3.8, 2), 2);
        }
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
return yellow_kayak_paddle_mono;
},
function(){
const wooden_rainstick_tube_mono = (() => {
  // 雨音を奏でる民族レインスティック 12fps・48コマ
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
        const ang = Math.sin(T) * 0.34;
        const cx = 78, cy = 78;
        const rot = (x, y) => [cx + (x - cx) * Math.cos(ang) - (y - cy) * Math.sin(ang), cy + (x - cx) * Math.sin(ang) + (y - cy) * Math.cos(ang)];
        for (let i = 0; i < 5; i++) {
          const u = ((f + i * 9) % 36) / 36;
          const bx = 50 + i * 14 + Math.sin(T + i) * 6;
          const by = 87 + u * 36;
          if (by < 130 && u < 0.9) part(() => oval(bx, by, 2.6, 3.5, 2), 2);
        }
        part(() => {
          const p0 = rot(27, 78), p1 = rot(129, 78);
          cap(p0[0], p0[1], p1[0], p1[1], 14, 14, hatch(5, 0, 1, 1, 0.72));
          for (let i = 0; i < 5; i++) {
            const x = 41 + i * 18;
            line(...rot(x, 65), ...rot(x, 91), i % 2 ? 1 : cross(4, 1, 0.4), 7);
          }
          oval(p0[0], p0[1], 9, 14.5, cross(4, 1, 0.3), ang);
          oval(p1[0], p1[1], 9, 14.5, cross(4, 1, 0.3), ang);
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
return wooden_rainstick_tube_mono;
},
function(){
const ceramic_soap_dish_bar_mono = (() => {
  // 泡立つ丸石鹸と陶器ソープ皿 12fps・48コマ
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
        oval(78, 124, 55, 11, stipple(0.45));
        part(() => {
          oval(78, 101, 57, 25, hatch(5, 1, 1, 1, 0.52));
          oval(78, 92, 57, 23, tone(0.92));
          oval(78, 92, 46, 16, hatch(6, 0, 1, 1, 0.78));
          for (const rx of [-27, -9, 9, 27]) line(78 + rx, 82, 78 + rx, 103, 2, 4.5);
          arc(78, 92, 52, 20, 3.2, 4.7, 2, 3);
        }, 3);
        part(() => {
          oval(78, 78, 32, 17, orb(0.72, 1.0));
          arc(78, 76, 14, 7, 0, Math.PI * 2, 1, 2);
          arc(78, 76, 23, 11, 3.2, 4.5, 2, 4);
        }, 3);
        for (const [bx0, ph, br] of [[46,0,7.5],[69,12,9.5],[96,20,7],[110,32,8],[57,38,6]]) {
          const u = ((f + ph) % 48) / 48;
          const bx = bx0 + Math.sin(T * 2 + ph) * 5.5, by = 73 - u * 52;
          if (by > 18 && u < 0.92) {
            part(() => {
              oval(bx, by, br, br, 2);
              oval(bx - br * 0.35, by - br * 0.35, br * 0.25, br * 0.25, 1);
            }, 2);
          }
        }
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
return ceramic_soap_dish_bar_mono;
},
function(){
const solar_flare_halo_fx_mono = (() => {
  // 太陽のように脈打つ黄金後光 12fps・48コマ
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
        const pR = 1 + Math.sin(T * 2) * 0.08;
        part(() => {
          for (let i = 0; i < 12; i++) {
            const a = T + i * Math.PI / 6;
            const rL = (i % 2 === 0 ? 57 : 44) * pR;
            const sp = i % 2 === 0 ? 0.19 : 0.15;
            poly([
              [78 + Math.cos(a - sp) * 21, 78 + Math.sin(a - sp) * 21],
              [78 + Math.cos(a) * rL, 78 + Math.sin(a) * rL],
              [78 + Math.cos(a + sp) * 21, 78 + Math.sin(a + sp) * 21]
            ], i % 2 === 0 ? hatch(5, 1, 1, 1, 0.72) : 2);
            line(78 + Math.cos(a) * 23, 78 + Math.sin(a) * 23, 78 + Math.cos(a) * (rL - 9), 78 + Math.sin(a) * (rL - 9), 2, 2.5);
          }
          oval(78, 78, 29 * pR, 29 * pR, orbHatch(0.45, 0.95, 5));
          oval(78, 78, 17 * pR, 17 * pR, 2);
        }, 3);
        for (let i = 0; i < 6; i++) {
          const u = ((f + i * 8) % 36) / 36;
          const a = i * Math.PI / 3 + T * 0.5;
          const d = 32 + u * 31;
          const sx = 78 + Math.cos(a) * d, sy = 78 + Math.sin(a) * d;
          if (sx > 14 && sx < 142 && sy > 14 && sy < 142 && u < 0.88) sparkle(sx, sy, 3);
        }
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
return solar_flare_halo_fx_mono;
},
function(){
const coin_counter_pouch_ui_mono = (() => {
  // 金貨が増える財布カウンターUI 12fps・36コマ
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
        const u = (f % 18) / 18;
        const drop = u < 0.65 ? Math.sin(u / 0.65 * Math.PI) : 0;
        const bn = u >= 0.6 ? Math.sin((u - 0.6) / 0.4 * Math.PI) * 5.5 : 0;
        oval(71, 133, 39, 8, stipple(0.45));
        if (u < 0.68) {
          const cx = 119 - (u / 0.68) * 50, cy = 64 - drop * 37;
          part(() => {
            oval(cx, cy, 13, 13, 2);
            arc(cx, cy, 9, 9, 0, Math.PI * 2, 1, 2);
            line(cx, cy - 5, cx, cy + 5, 1, 2.5);
          }, 3);
        }
        off(0, Math.round(bn), () => {
          part(() => {
            poly([[50,43],[87,43],[80,64],[57,64]], hatch(5, 1, 0, 1, 0.7));
            oval(69, 96, 37 + bn, 34 - bn * 0.8, orbHatch(0.32, 0.78, 6));
            rect(48, 62, 41, 7, 1);
            line(57, 66, 46, 80, 1, 4); line(80, 66, 92, 80, 1, 4);
            const pts = [];
            for (let i = 0; i < 10; i++) {
              const a = i * Math.PI / 5 - Math.PI / 2;
              pts.push([69 + Math.cos(a) * (i % 2 ? 6 : 14), 96 + Math.sin(a) * (i % 2 ? 6 : 14)]);
            }
            part(() => poly(pts, 2), 2);
          }, 3);
        });
        part(() => {
          oval(110, 119, 14, 14, orb(0.55, 1.0));
          arc(110, 119, 9.5, 9.5, 0, Math.PI * 2, 1, 2);
          rect(108, 114, 4, 10, 1);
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
return coin_counter_pouch_ui_mono;
},
function(){
const vintage_milk_delivery_van_mono = (() => {
  // 丸目の可愛い白い牛乳配達車 12fps・48コマ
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
        const bob = Math.round(Math.abs(Math.sin(T * 4)) * 3);
        off(0, -bob, () => {
          part(() => {
            oval(78, 34, 10, 15, 2);
            rect(73, 18, 10, 9, 2);
            rect(71, 16, 14, 5, 1);
          }, 2);
          part(() => {
            rrect(25, 48, 101, 64, 16, tone(0.95));
            poly([[25,82],[126,82],[126,101],[115,112],[32,112],[25,103]], hatch(5, 1, 1, 1, 0.55));
            line(25, 82, 126, 82, 1, 4);
            rrect(32, 55, 27, 23, 4, cross(4, 1, 0.25));
            rrect(66, 57, 48, 21, 4, cross(4, 1, 0.25));
            line(35, 59, 51, 59, 2, 3); line(70, 61, 100, 61, 2, 3);
            oval(27, 94, 7.5, 8, 2);
            rrect(16, 103, 16, 7, 2, 2); rrect(117, 103, 14, 7, 2, 2);
            rect(82, 92, 9, 13, 2);
          }, 3);
        });
        for (const wx of [50, 103]) {
          part(() => {
            oval(wx, 115, 14, 14, 1);
            oval(wx, 115, 8.5, 8.5, 2);
            oval(wx, 115, 4, 4, 1);
            dot(wx + Math.cos(T * 4) * 6, 115 + Math.sin(T * 4) * 6, 1);
          }, 2);
        }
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
return vintage_milk_delivery_van_mono;
},
function(){
const timber_watchtower_post_mono = (() => {
  // 森を見渡す木造の見張り台 12fps・48コマ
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
        const wv = Math.sin(T * 2) * 5;
        oval(78, 134, 46, 7, stipple(0.45));
        part(() => {
          line(53, 76, 41, 134, 1, 9); line(103, 76, 115, 134, 1, 9);
          line(48, 128, 108, 82, 1, 5); line(108, 128, 48, 82, 1, 5);
          line(69, 76, 69, 134, 1, 4.5); line(87, 76, 87, 134, 1, 4.5);
          for (let y = 85; y <= 130; y += 9) line(69, y, 87, y, 1, 3);
        }, 2);
        part(() => {
          rect(37, 69, 82, 9, hatch(5, 0, 1, 1, 0.72));
          for (let x = 41; x <= 115; x += 14) line(x, 55, x, 69, 1, 4.5);
          line(39, 55, 117, 55, 1, 4.5);
        }, 2);
        part(() => {
          rect(53, 44, 50, 27, hatch(5, 0, 1, 1, 0.65));
          rect(64, 50, 27, 11, 2);
          line(78, 50, 78, 61, 1, 2.5);
        }, 3);
        part(() => {
          poly([[41,46],[78,25],[115,46]], cross(5, 1, 0.42));
          line(46, 43, 78, 28, 2, 3);
          line(78, 25, 78, 15, 1, 4.5);
        }, 3);
        part(() => {
          poly([[80,15],[112,19 + wv * 0.6],[103,26 + wv * 0.4],[112,31 + wv * 0.7],[80,31]], hatch(4, 1, 1, 2, 0.35));
        }, 2);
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
return timber_watchtower_post_mono;
}
]);
