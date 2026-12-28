window.pixelBatch("6761-mono",[
function(){
const hibiscus_iced_tea_jar_mono = (() => {
  // 真っ赤なハイビスカスティー瓶 12fps・48コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const bob = Math.sin(T * 2) * 3;
        part(() => {
          arc(110, 84, 18, 27, -1.5, 1.5, 2, 10);
          arc(110, 84, 18, 27, -1.5, 1.5, 1, 2);
        }, 3);
        part(() => {
          rrect(34, 41, 74, 94, 16, tone(0.95));
          rect(41, 27, 60, 16, hatch(5, 0, 1, 1, 0.88));
          // Dark rich hibiscus tea liquid fill
          rrect(41, 55, 60, 73, 11, (X, Y) => {
            const v = (Y - 55) / 73;
            return v > 0.72 ? cross(4, 1, 0.25)(X, Y) : cross(5, 1, 0.42)(X, Y);
          });
          // Meniscus ripples
          for (let x = 42; x <= 100; x++) {
            const wy = 55 + Math.round(Math.sin(x * 0.11 + T * 2) * 2);
            dot(x, wy, 2); dot(x, wy + 1, 2);
          }
          // Vertical glass reflection bands
          line(45, 58, 45, 112, 2, 4.5);
          line(97, 58, 97, 112, 1, 2);
        }, 3);
        // Faceted bobbing white ice cubes
        for (const [cx, cy, ang] of [[60, 62 + bob, -0.25],[83, 69 - bob, 0.2],[69, 94 + bob * 0.6, 0.1]]) {
          part(() => {
            oval(cx, cy, 10.5, 9.5, (X, Y) => Y < cy ? 2 : stipple(0.22)(X, Y), ang);
            line(cx - 5, cy - 4, cx + 4, cy - 4, 1, 1.5);
          }, 2);
        }
        // Hibiscus flower garnish on rim
        part(() => {
          for (let i = 0; i < 5; i++) {
            const a = i * Math.PI * 2 / 5 + 0.3;
            oval(85 + Math.cos(a) * 8, 44 + Math.sin(a) * 5.5, 5.5, 4.5, hatch(4, 1, 1, 1, 0.55));
          }
          oval(85, 44, 3.5, 3.5, 2);
        }, 2);
        // Striped straw
        part(() => {
          line(66, 53, 50, 16, 2, 6);
          for (let i = 0; i < 5; i++) line(64 - i * 3, 47 - i * 7, 68 - i * 3, 47 - i * 7, 1, 2.5);
        }, 2);
        const sp = Math.round(6 * Math.max(0, Math.sin(T * 2)));
        if (sp >= 2) sparkle(51, 78, sp);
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
return hibiscus_iced_tea_jar_mono;
},
function(){
const tin_space_saucer_toy_mono = (() => {
  // 光って回るブリキの円盤玩具 12fps・48コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const bob = Math.round(Math.sin(T * 2) * 5);
        off(0, bob, () => {
          if (f % 6 < 4) {
            part(() => poly([[66,101],[90,101],[83,120 + (f % 3) * 3],[73,120 + (f % 3) * 3]], hatch(4, 0, 1, 1, 0.8)), 2);
          }
          part(() => {
            oval(78, 94, 41, 15, cross(5, 1, 0.45));
            for (const x of [50, 78, 106]) oval(x, 105, 5.5, 4, orb(0.3, 0.9));
          }, 2);
          // Translucent dome & tiny cute occupant silhouette
          part(() => {
            oval(78, 55, 30, 27, orb(0.65, 1.0));
            oval(78, 58, 9, 9, hatch(4, 1, 1, 1, 0.35));
            oval(74, 56, 1.8, 2, 1); oval(82, 56, 1.8, 2, 1);
            arc(78, 55, 24, 22, 3.3, 4.5, 2, 4);
          }, 3);
          // Saucer hull with engraved radial sheen & spinning portholes
          part(() => {
            oval(78, 78, 59, 21, (X, Y) => Y > 82 ? cross(6, 1, 0.52)(X, Y) : tone(0.92, X, Y));
            arc(78, 78, 57, 18.5, 0.08, Math.PI - 0.08, 1, 7);
            arc(78, 76, 48, 15, 3.2, 4.3, 2, 4);
            for (let i = 0; i < 6; i++) {
              const a = T * 2 + i * Math.PI / 3;
              if (Math.sin(a) > -0.15) {
                const wx = 78 + Math.cos(a) * 47, wy = 80 + Math.sin(a) * 12;
                oval(wx, wy, 6, 4.5, 2);
                oval(wx, wy, 3, 2.2, 1);
              }
            }
          }, 3);
          part(() => {
            line(78, 27, 78, 15, 1, 4);
            oval(78, 15, 6, 6, f % 8 < 4 ? 2 : hatch(4, 1, 1, 1, 0.45));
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
return tin_space_saucer_toy_mono;
},
function(){
const hanging_brass_mobile_mono = (() => {
  // 月と星が揺れる真鍮モビール 12fps・48コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const tilt = Math.sin(T) * 0.14;
        const s1 = Math.sin(T + 0.5) * 8;
        const s2 = Math.cos(T + 1.2) * 6;
        part(() => {
          arc(78, 28, 6, 5, 0, Math.PI * 2, 1, 3);
          line(78, 33, 78, 46, 1, 3.5);
        }, 2);
        const l1x = 39, l1y = 53 + Math.round(Math.sin(tilt) * 26);
        const r1x = 117, r1y = 53 - Math.round(Math.sin(tilt) * 26);
        part(() => {
          line(l1x, l1y, r1x, r1y, 1, 4.5);
          oval(78, 53, 5, 5, 2);
          oval(l1x, l1y, 4, 4, 2);
          oval(r1x, r1y, 4, 4, 2);
        }, 2);
        const mx = l1x + s1 * 0.4, my = l1y + 36;
        line(l1x, l1y + 3, mx, my - 15, 1, 2);
        part(() => {
          for (let y = -23; y <= 23; y++) {
            for (let x = -23; x <= 23; x++) {
              if (x * x + y * y <= 460 && (x - 9) * (x - 9) + (y + 3) * (y + 3) >= 310) {
                dot(mx + x, my + y, tone(0.9 - x * 0.015, mx + x, my + y));
              }
            }
          }
          oval(mx - 8, my, 2, 2, 1);
        }, 3);
        const subX = r1x, subY = r1y + 19;
        line(r1x, r1y + 3, subX, subY, 1, 2);
        const slx = subX - 15 + s2 * 0.3, sly = subY + 4 + Math.round(Math.sin(T - 0.8) * 3);
        const srx = subX + 15 - s2 * 0.3, sry = subY + 4 - Math.round(Math.sin(T - 0.8) * 3);
        part(() => {
          line(slx, sly - 2, srx, sry - 2, 1, 4);
          oval(subX, subY, 3.5, 3.5, 2);
        }, 2);
        const drawStar = (cx, cy, r) => {
          const pts = [];
          for (let i = 0; i < 10; i++) {
            const a = i * Math.PI / 5 - Math.PI / 2 + Math.sin(T + cx) * 0.16;
            const rr = i % 2 === 0 ? r : r * 0.44;
            pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
          }
          part(() => {
            poly(pts, (X, Y) => Y > cy ? hatch(4, 1, 1, 1, 0.72)(X, Y) : 2);
            dot(cx - 2, cy - 2, 2);
          }, 3);
        };
        line(slx, sly, slx, sly + 19, 1, 2);
        drawStar(slx, sly + 27, 12);
        line(srx, sry, srx, sry + 27, 1, 2);
        drawStar(srx, sry + 36, 15);
        line(78, 57, 78, 86, 1, 2);
        part(() => oval(78, 92, 6.5, 6.5, orb(0.4, 1.0)), 2);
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
return hanging_brass_mobile_mono;
},
function(){
const wooden_table_tennis_bat_mono = (() => {
  // 赤ラバーの卓球ラケットと白球 12fps・48コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const u = ((f + 10) % 24) / 24;
        const h = Math.abs(Math.sin(u * Math.PI));
        const dip = u < 0.16 ? Math.round((1 - u / 0.16) * 5) : 0;
        const by = Math.round(78 - h * 48);
        off(0, dip, () => {
          part(() => {
            oval(78, 98, 42, 25, hatch(4, 1, 1, 1, 0.55));
            oval(78, 102, 42, 24, cross(5, 1, 0.3));
          }, 3);
          part(() => {
            poly([[96,105],[112,99],[136,119],[126,133],[98,113]], (X, Y) => Math.sin((X - Y) * 0.4) < -0.6 ? 1 : tone(0.84, X, Y));
            line(103, 103, 131, 124, 2, 3.5);
          }, 3);
          part(() => {
            oval(78, 94, 41, 24, orbHatch(0.32, 0.72, 6));
            arc(78, 94, 32, 17, 3.25, 4.35, 2, 4.5);
            const sr = Math.max(4, 12 - h * 8);
            oval(76, 92, sr, sr * 0.55, cross(4, 1, 0.25));
          }, 3);
        });
        const sq = u < 0.08 ? 1.16 : 1.0;
        part(() => {
          oval(76, by, 13 * sq, 13 / sq, orb(0.7, 1.0));
          oval(71, by - 4, 3, 2.5, 2);
        }, 3);
        if (u < 0.14) {
          line(59, 85, 49, 77, 1, 2.5);
          line(94, 85, 103, 77, 1, 2.5);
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
return wooden_table_tennis_bat_mono;
},
function(){
const brass_cymbal_stand_mono = (() => {
  // きらめく真鍮のスタンドシンバル 12fps・48コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const sf = f % 24;
        const wob = sf < 18 ? Math.sin(sf * 1.45) * Math.exp(-sf * 0.16) * 0.16 : 0;
        const wu = sf < 16 ? sf / 16 : -1;
        if (wu >= 0 && wu < 1) {
          const rx = 46 + wu * 20, ry = 14 + wu * 10;
          arc(78, 54, rx, ry, -0.45, 0.45, 1, 2.5);
          arc(78, 54, rx, ry, Math.PI - 0.45, Math.PI + 0.45, 1, 2.5);
          arc(78, 50, rx * 0.72, ry * 0.75, 3.8, 5.6, 1, 2);
        }
        part(() => {
          line(78, 100, 41, 127, 1, 6);
          line(78, 100, 115, 127, 1, 6);
          line(78, 100, 78, 130, 1, 6);
          line(77, 101, 43, 126, 2, 2);
          oval(41, 129, 5, 4, 1); oval(115, 129, 5, 4, 1); oval(78, 131, 5, 3.5, 1);
          rect(73, 59, 10, 48, hatch(5, 1, 0, 1, 0.85));
          line(76, 61, 76, 105, 2, 2.5);
          rect(69, 97, 18, 9, 1);
          rect(71, 80, 14, 7, 1);
          line(60, 113, 78, 86, 1, 3);
          line(96, 113, 78, 86, 1, 3);
        }, 2);
        const cx = 78, cy = 57;
        const rot = (x, y) => [cx + (x - cx) * Math.cos(wob) - (y - cy) * Math.sin(wob), cy + (x - cx) * Math.sin(wob) + (y - cy) * Math.cos(wob)];
        part(() => {
          oval(cx, cy, 50, 17.5, (X, Y) => {
            const dx = X - cx, dy = Y - cy;
            const lx = dx * Math.cos(-wob) - dy * Math.sin(-wob);
            const ly = dx * Math.sin(-wob) + dy * Math.cos(-wob);
            const r = Math.hypot(lx / 50, ly / 17.5);
            const ringG = Math.sin(r * 36) > 0.72;
            const sheen = Math.cos(Math.atan2(ly, lx) * 2 - 0.8);
            if (ringG && sheen < 0.45) return 1;
            return tone(clamp(0.68 + sheen * 0.3), X, Y);
          }, wob);
          const bp = rot(cx, cy - 7);
          oval(bp[0], bp[1], 15, 8, orb(0.45, 0.98), wob);
          const wp = rot(cx, cy - 15);
          rect(wp[0] - 4, wp[1], 8, 5, 1);
          arc(cx, cy, 44, 15, 0.3, 1.3, 2, 2.5);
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
return brass_cymbal_stand_mono;
},
function(){
const raw_indigo_clay_lump_mono = (() => {
  // なめらかな青い陶芸粘土塊 12fps・48コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const sh = Math.sin(f * Math.PI * 2 / P) * 8;
        oval(76, 126, 51, 9, stipple(0.5));
        part(() => {
          for (let y = 37; y <= 126; y++) {
            for (let x = 20; x <= 122; x++) {
              const u = (x - 71) / 48, v = (y - 87) / 41;
              const wob = Math.sin(Math.atan2(v, u) * 3 + 0.6) * 0.08;
              const d = u * u * (y < 73 ? 1.24 : 0.96) + v * v + wob;
              if (d <= 1.0) {
                const nz = Math.sqrt(Math.max(0, 1 - d));
                const band = Math.exp(-Math.pow((x - 56 - sh) / 11, 2)) * (y < 96 ? 0.35 : 0);
                const l = clamp(0.18 + (-0.4 * u - 0.56 * v + 0.72 * nz) * 0.72 + band);
                if (l < 0.32) dot(x, y, cross(5, 1, 0.38)(x, y));
                else if (l < 0.62) dot(x, y, hatch(6, 1, -1, 1, 0.65)(x, y));
                else dot(x, y, tone(l, x, y));
              }
            }
          }
          arc(58 + sh * 0.4, 69, 16, 20, 2.7, 4.1, 2, 4.5);
          oval(48 + sh * 0.3, 64, 5, 3, 2);
          oval(67, 46, 14, 7, 2);
          arc(71, 48, 9, 4.5, 0.1, 2.8, 1, 2);
        }, 3);
        part(() => {
          poly([[96,90],[126,50],[138,57],[131,87],[112,124],[99,122]], (X, Y) => Math.sin((X * 0.4 + Y * 0.12)) < -0.6 ? 1 : tone(0.86, X, Y));
          oval(119, 78, 5, 5, 1);
          oval(105, 114, 7, 8, cross(4, 1, 0.45));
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
return raw_indigo_clay_lump_mono;
},
function(){
const woven_linen_dishcloth_mono = (() => {
  // 格子柄のふっくら麻ふきん 12fps・48コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const flt = Math.sin(f * Math.PI * 2 / P) * 3;
        oval(78, 124, 57, 9, stipple(0.45));
        part(() => {
          poly([[23,94],[133,94],[138,110],[128,122],[28,122],[18,110]], hatch(4, 0, 1, 1, 0.6));
          rect(23, 101, 110, 4, 1);
          for (let x = 32; x < 128; x += 22) rect(x, 105, 7, 15, cross(4, 1, 0.3));
        }, 3);
        part(() => {
          poly([[34,46],[122,46],[138,94 + flt],[18,94 - flt * 0.3]], (X, Y) => {
            const v = (Y - 46) / 48;
            const u = (X - 78) / (44 + v * 16);
            const sx = (u + 1) * 64;
            const sy = v * 48;
            const nx = ((sx + 2) % 22) < 7;
            const ny = ((sy + 2) % 16) < 5;
            if (nx && ny) return cross(3, 1, 0.12)(X, Y);
            if (nx || ny) return hatch(4, 1, 1, 1, 0.48)(X, Y);
            return tone(0.92 - v * 0.12, X, Y);
          });
          poly([[18,94 - flt * 0.3],[138,94 + flt],[133,106 + flt],[23,106 - flt * 0.3]], (X, Y) => (((X - 23) % 22) < 7) ? 1 : hatch(4, 0, 1, 1, 0.78)(X, Y));
          line(36, 49, 120, 49, 2, 3);
          arc(126, 103 + flt, 7, 4.5, -0.5, 1.8, 1, 2.5);
        }, 3);
        const sp = Math.round(7 * Math.max(0, Math.sin(f * Math.PI * 2 / P * 2)));
        if (sp >= 3) sparkle(44, 38, sp);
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
return woven_linen_dishcloth_mono;
},
function(){
const crimson_slash_arc_fx_mono = (() => {
  // 鋭く閃く深紅の斬撃エフェクト 12fps・36コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const sh = ((f % 18) - 9) * 0.024;
        const cx = 54, cy = 104;
        const outer = [], inner = [];
        for (let i = 0; i <= 40; i++) {
          const s = i / 40;
          const a = -2.28 + s * 2.15 + sh;
          const rO = 74 - Math.pow(s - 0.55, 2) * 38;
          const rI = rO - Math.pow(Math.sin(s * Math.PI), 1.3) * 24;
          outer.push([cx + Math.cos(a) * rO, cy + Math.sin(a) * rO]);
          inner.push([cx + Math.cos(a) * rI, cy + Math.sin(a) * rI]);
        }
        part(() => {
          poly(outer.concat(inner.slice().reverse()), hatch(4, 1, 1, 2, 0.35));
          const coreO = [], coreI = [];
          for (let i = 5; i <= 35; i++) {
            const s = i / 40;
            const a = -2.28 + s * 2.15 + sh;
            const rO = 74 - Math.pow(s - 0.55, 2) * 38 - 3;
            const rI = rO - Math.pow(Math.sin(s * Math.PI), 1.3) * 9;
            coreO.push([cx + Math.cos(a) * rO, cy + Math.sin(a) * rO]);
            coreI.push([cx + Math.cos(a) * rI, cy + Math.sin(a) * rI]);
          }
          poly(coreO.concat(coreI.slice().reverse()), 2);
        }, 3);
        const burst = (f % 18) / 18;
        for (let i = 0; i < 6; i++) {
          const ba = -2.1 + i * 0.45;
          const br = 58 + burst * 18;
          const sx = cx + Math.cos(ba) * br, sy = cy + Math.sin(ba) * br;
          if (sx > 14 && sx < 142 && sy > 14 && sy < 142) sparkle(sx, sy, 3 + (i % 2) * 2);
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
return crimson_slash_arc_fx_mono;
},
function(){
const treasure_map_pin_ui_mono = (() => {
  // 赤い旗が立つ地図ピンUI 12fps・48コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const sf = f % 24;
        const drop = sf < 6 ? Math.round((1 - sf / 6) * 28) : 0;
        const ru = sf >= 5 ? (sf - 5) / 19 : -1;
        part(() => {
          poly([[21,67],[82,55],[135,71],[128,128],[75,135],[18,119]], (X, Y) => {
            const p = stipple(0.08)(X, Y);
            return Y > 118 ? hatch(5, 1, 1, 1, 0.7)(X, Y) : p;
          });
          line(78, 57, 76, 133, 1, 2);
          line(26, 96, 128, 100, 1, 1.5);
          for (let i = 0; i < 6; i++) rect(32 + i * 8, 110 - i * 3.2, 5, 2.5, 1);
          arc(107, 83, 9, 4.5, 3.1, 6.2, 1, 2);
          arc(46, 80, 9, 4.5, 3.1, 6.2, 1, 2);
          line(73, 90, 83, 99, 1, 3); line(83, 90, 73, 99, 1, 3);
        }, 3);
        if (ru >= 0 && ru < 1) {
          arc(78, 94, 9 + ru * 34, 4 + ru * 16, 0, Math.PI * 2, 1, 2.5);
          if (ru > 0.25) arc(78, 94, 4 + (ru - 0.25) * 32, 2 + (ru - 0.25) * 14, 0, Math.PI * 2, 1, 1.5);
        }
        off(0, -drop, () => {
          part(() => {
            line(78, 94, 78, 36, 2, 5);
            line(76, 93, 76, 38, 1, 1.5);
            oval(78, 32, 7.5, 7.5, orb(0.35, 0.98));
            const wv = Math.round(Math.sin(f * Math.PI * 2 / P * 2) * 3.5);
            poly([[79,39],[119,50 + wv],[79,66]], cross(5, 1, 0.45));
            line(81, 42, 114, 51 + wv, 2, 2.5);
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
return treasure_map_pin_ui_mono;
},
function(){
const wooden_rickshaw_cart_mono = (() => {
  // 赤い幌のレトロな人力車 12fps・48コマ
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
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (tmp[i]) { buf[i] = tmp[i]; continue; }
          if (t === 1) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = 1;
          } else if (t === 2) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1]) buf[i] = 1;
          } else if (t > 0) {
            if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] || tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - 3] || tmp[i + 3] || tmp[i - S * 3] || tmp[i + S * 3] || tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1] || tmp[i - S * 2 - 2] || tmp[i - S * 2 + 2] || tmp[i + S * 2 - 2] || tmp[i + S * 2 + 2]) buf[i] = 1;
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
        const bob = Math.round(Math.abs(Math.sin(T * 2)) * 3);
        const spin = T * 2;
        off(0, -bob, () => {
          part(() => {
            line(60, 92, 16, 82, 1, 7);
            line(59, 91, 17, 81, 2, 2);
            oval(16, 82, 4.5, 4.5, 1);
          }, 2);
          oval(96, 105, 30, 30, hatch(5, 1, 1, 1, 0.4));
          part(() => {
            poly([[57,71],[119,71],[126,101],[60,105]], hatch(5, 0, 1, 1, 0.55));
            poly([[64,74],[110,74],[110,90],[64,90]], 1);
            oval(57, 73, 5.5, 7, 2);
          }, 3);
          part(() => {
            poly([[69,28],[112,30],[131,53],[126,78],[96,76],[83,46],[64,37]], cross(6, 1, 0.48));
            line(96, 74, 80, 32, 1, 2.5);
            line(96, 74, 105, 32, 1, 2.5);
            line(96, 74, 124, 51, 1, 2.5);
            line(72, 31, 110, 33, 2, 3.5);
          }, 3);
        });
        const wx = 89, wy = 105;
        part(() => {
          arc(wx, wy, 31, 31, 0, Math.PI * 2, 1, 6);
          arc(wx, wy, 26, 26, 0, Math.PI * 2, 2, 2.5);
          for (let i = 0; i < 8; i++) {
            const a = spin + i * Math.PI / 4;
            line(wx, wy, wx + Math.cos(a) * 24, wy + Math.sin(a) * 24, 1, 2);
          }
          oval(wx, wy, 6.5, 6.5, orb(0.3, 0.98));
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
return wooden_rickshaw_cart_mono;
}
]);
