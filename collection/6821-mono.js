window.pixelBatch("6821-mono",[
function(){
const iced_matcha_float_cup_mono = (() => {
  // 白アイス乗せの冷たい抹茶フロート 12fps・48コマ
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
        const bob = Math.sin(T * 2) * 3;
        oval(78, 135, 32, 6, stipple(0.45));
        part(() => {
          oval(78, 128, 27, 8, hatch(5, 1, 0, 1, 0.72));
          poly([[48,53],[108,53],[96,126],[60,126]], cross(5, 1, 0.42));
          for (let x = 50; x <= 105; x++) {
            const wy = 60 + Math.round(Math.sin(x * 0.16 + T * 2) * 3);
            rect(x, 53, 1, wy - 52, 2);
          }
          line(53, 57, 62, 122, 2, 4.5);
        }, 3);
        off(0, Math.round(bob), () => {
          part(() => {
            oval(78, 48, 22, 18.5, orb(0.75, 1.0));
            oval(78, 60, 23, 7, 2);
          }, 3);
          part(() => {
            oval(85, 30, 8.5, 8, cross(4, 1, 0.3));
            oval(81, 26, 2.2, 2, 2);
            path([[87,23],[94,14],[105,16]], 1, 3);
          }, 2);
        });
        steam(39, 82, 25, f, 0.4, P);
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
return iced_matcha_float_cup_mono;
},
function(){
const wooden_clack_crocodile_mono = (() => {
  // 口をパクパク開く木製ワニ玩具 12fps・48コマ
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
        const snap = Math.max(0, Math.sin(T * 4)) * 0.34;
        const hop = Math.round(Math.abs(Math.sin(T * 2)) * 3);
        oval(80, 126, 53, 8, stipple(0.45));
        off(0, -hop, () => {
          part(() => {
            poly([[105,96],[138,82],[133,105],[105,108]], hatch(5, 1, 1, 1, 0.58));
            oval(99, 99, 18, 12.5, orbHatch(0.35, 0.85, 5));
            oval(78, 96, 17, 14, orbHatch(0.35, 0.85, 5));
            for (const tx of [76, 94, 112, 126]) oval(tx, 83, 3, 2.5, 2);
            oval(69, 117, 8, 8, 2); oval(69, 117, 2.5, 2.5, 1);
            oval(103, 117, 8, 8, 2); oval(103, 117, 2.5, 2.5, 1);
          }, 3);
          part(() => {
            poly([[66,99],[23,103],[25,110],[69,110]], hatch(5, 0, 1, 1, 0.65));
            for (const tx of [32, 41, 50]) poly([[tx,103],[tx + 3.5,97],[tx + 7,103]], 2);
          }, 3);
          const hx = 66, hy = 94;
          const rot = (x, y) => [hx + (x - hx) * Math.cos(snap) - (y - hy) * Math.sin(snap), hy + (x - hx) * Math.sin(snap) + (y - hy) * Math.cos(snap)];
          part(() => {
            poly([[66,96],[21,96],[25,82],[55,76],[71,78]].map(p => rot(p[0], p[1])), orbHatch(0.45, 0.9, 6));
            for (const tx of [30, 39, 48]) poly([rot(tx, 96), rot(tx + 3.5, 102), rot(tx + 7, 96)], 2);
            const e = rot(60, 76);
            oval(e[0], e[1], 8, 7.5, 2); oval(e[0] - 1, e[1], 3.5, 4, 1);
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
return wooden_clack_crocodile_mono;
},
function(){
const porcelain_blue_vase_mono = (() => {
  // 白地に青い唐草の丸い磁器花瓶 12fps・48コマ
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
        const gs = ((f * 2.5) % 82) - 41;
        oval(78, 135, 30, 7, stipple(0.45));
        part(() => {
          for (let y = 23; y <= 133; y++) {
            let rx;
            if (y < 32) rx = 19.5 - (y - 23);
            else if (y < 53) rx = 14;
            else if (y < 117) rx = 14 + Math.sin((y - 53) / 64 * Math.PI) * 33;
            else rx = 22 + (y > 126 ? 3.5 : 0);
            for (let x = Math.floor(78 - rx); x <= Math.ceil(78 + rx); x++) {
              const u = (x - 78) / (rx || 1);
              const shine = Math.abs(x - (69 + gs * 0.5)) < 4 && y > 55 && y < 110;
              dot(x, y, shine ? 2 : tone(clamp(0.86 - u * 0.25 - Math.abs(u) * 0.14), x, y));
            }
          }
          line(62, 30, 94, 30, 1, 5); line(64, 50, 92, 50, 1, 4.5); line(57, 122, 99, 122, 1, 5);
          path([[46,89],[60,76],[76,92],[92,73],[108,89]], 1, 4.5);
          path([[48,103],[64,110],[87,96],[105,105]], 1, 2.5);
          poly([[78,69],[87,82],[78,96],[69,82]], cross(4, 1, 0.3));
          oval(78, 82, 5, 5, 2);
          oval(55, 96, 5.5, 4.5, 1); oval(101, 94, 5.5, 4.5, 1);
          oval(78, 23, 14, 4, 1);
          line(57, 66, 57, 108, 2, 4.5);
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
return porcelain_blue_vase_mono;
},
function(){
const wooden_croquet_mallet_mono = (() => {
  // 縞模様の木製クロッケー木槌と球 12fps・48コマ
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
        const u = f / P;
        const swing = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) * -0.4 : u < 0.45 ? Math.sin((u - 0.3) / 0.15 * Math.PI) * 0.16 : 0;
        const roll = u >= 0.36 ? Math.sin(Math.min(1, (u - 0.36) / 0.64) * Math.PI) * 23 : 0;
        oval(73, 126, 46, 7, stipple(0.45));
        const bx = 99 + roll;
        part(() => {
          oval(bx, 112, 14, 14, orbHatch(0.35, 0.85, 6));
          line(bx - 10, 112, bx + 10, 112, 2, 3.5);
          oval(bx - 4, 105, 2.5, 2, 2);
        }, 3);
        const px0 = 57, py0 = 37;
        const rot = (x, y) => [px0 + (x - px0) * Math.cos(swing) - (y - py0) * Math.sin(swing), py0 + (x - px0) * Math.sin(swing) + (y - py0) * Math.cos(swing)];
        part(() => {
          line(...rot(57, 34), ...rot(57, 108), tone(0.86), 7.5);
          line(...rot(57, 34), ...rot(57, 55), cross(4, 1, 0.35), 8.5);
          cap(...rot(34, 110), ...rot(80, 110), 14, 14, hatch(5, 0, 1, 1, 0.72));
          for (const sx of [43, 71]) line(...rot(sx, 96), ...rot(sx, 124), 1, 6);
          oval(...rot(34, 110), 5.5, 14, cross(4, 1, 0.35), swing);
        }, 3);
        if (u >= 0.34 && u < 0.48) sparkle(87, 112, 9);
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
return wooden_croquet_mallet_mono;
},
function(){
const wooden_castanet_pair_mono = (() => {
  // 赤い紐で結んだ木製カスタネット 12fps・36コマ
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
        const sf = f % 18;
        const open = sf < 10 ? Math.sin(sf / 10 * Math.PI) * 0.48 : 0;
        part(() => {
          arc(39, 48, 16.5, 14, 0, Math.PI * 2, 1, 5.5);
          line(43, 59, 50, 73, 1, 5);
        }, 2);
        const hx = 50, hy = 80;
        part(() => {
          oval(85, 94, 37, 20.5, cross(5, 1, 0.35), 0.14);
          line(53, 87, 115, 94, 1, 2.5);
        }, 3);
        const rot = (x, y) => [hx + (x - hx) * Math.cos(-open) - (y - hy) * Math.sin(-open), hy + (x - hx) * Math.sin(-open) + (y - hy) * Math.cos(-open)];
        part(() => {
          const p = rot(85, 78);
          oval(p[0], p[1], 37, 22, orbHatch(0.32, 0.82, 6), -open - 0.1);
          arc(...rot(71, 66), 18, 10, 3.1, 4.8, 2, 4);
          oval(...rot(53, 76), 5, 5, 2);
        }, 3);
        if (sf >= 9 && sf < 17) {
          oval(117, 59 - (sf - 9) * 2, 4.5, 3.5, 1);
          line(121, 59 - (sf - 9) * 2, 121, 44 - (sf - 9) * 2, 1, 2.5);
          line(121, 44 - (sf - 9) * 2, 128, 47 - (sf - 9) * 2, 1, 2.5);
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
return wooden_castanet_pair_mono;
},
function(){
const pressed_autumn_leaf_sheet_mono = (() => {
  // 押し花にした紅葉の和紙シート 1-bit木版調 12fps・48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S); // 0透明 1白 2黒
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1, targetTmp = true) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) {
        if (targetTmp) tset(Math.round(x), Math.round(y), v);
        else {
          const xi = Math.round(x), yi = Math.round(y);
          if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) grid[yi * S + xi] = v;
        }
      } else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.4) {
            if (targetTmp) tset(Math.round(x + dx), Math.round(y + dy), v);
            else {
              const xi = Math.round(x + dx), yi = Math.round(y + dy);
              if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) grid[yi * S + xi] = v;
            }
          }
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.round(xs[k])), xb = Math.min(S - 5, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }

  function deckle(u, seed) {
    return Math.sin(u * 15 + seed) * 1.65 + Math.cos(u * 33 + seed * 1.8) * 0.85;
  }

  // Smoothly swaying handmade washi sheet in 156x156 canvas (~76%-80% occupancy)
  function warp(u, v, ph) {
    const sway = Math.sin(ph) * 4.0;
    const ripple = Math.sin(ph - 0.8 + u * 2.2) * 2.1;
    const corner = Math.max(0, u - 0.25) * Math.max(0, v - 0.2);
    const curl = Math.max(0, (u - 0.54) * (0.44 - v));
    const bx = 26 + u * 102 - v * 7.5;
    const by = 22 + v * 105 + u * 4.2;
    const dx = sway * v * 0.85 + Math.sin(ph + v * 2.6) * 1.3 * (0.25 + u);
    const dy = ripple * (0.22 + u) * 0.65 - curl * (5.2 + Math.sin(ph) * 3.0) - corner * (2.6 + Math.cos(ph) * 2.2);
    return [bx + dx, by + dy];
  }

  function drawMaple(ph) {
    const cx = 56, cy = 63, sc = 2.25, ang = -0.34;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (lx, ly) => {
      const rx = lx * sc, ry = ly * sc;
      const sx = cx + rx * ca - ry * sa;
      const sy = cy + rx * sa + ry * ca;
      return warp((sx - 26) / 102, (sy - 22) / 105, ph);
    };
    const lobes = [
      [0, -14.8], [2.8, -5.6], [9.6, -11.0], [5.5, -2.9],
      [13.2, -2.2], [5.9, 1.6], [9.8, 7.4], [3.2, 4.5],
      [0.8, 8.0], [-0.8, 8.0], [-3.2, 4.5], [-9.8, 7.4],
      [-5.9, 1.6], [-13.2, -2.2], [-5.5, -2.9], [-9.6, -11.0], [-2.8, -5.6]
    ];
    const pts = lobes.map(([x, y]) => T(x, y));
    // Petiole stem
    const st0 = T(0, 6.4), st1 = T(-1.8, 14.5);
    line(st0[0], st0[1], st1[0], st1[1], 2, 2.5, true);
    commit(0);

    fillPoly(pts, (x, y) => {
      const lit = ((-0.52 * (x - cx) - 0.65 * (y - cy)) / 36) + 0.45;
      // Rich dark autumn maple with diagonal engraving hatching + Bayer gradient
      const hatch = ((x + y) % 4 === 0) ? 0.24 : 0;
      const cross = (lit < 0.25 && (x - y) % 5 === 0) ? 0.22 : 0;
      const dens = clamp(0.66 - lit * 0.42 + hatch + cross, 0.16, 0.92);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Crisp white inner vein channels with dark ink core ribs
    const origin = T(0, 3.0);
    const tips = [[0, -12.0], [7.8, -8.8], [10.6, -1.8], [7.4, 5.4], [-7.8, -8.8], [-10.6, -1.8], [-7.4, 5.4]];
    for (let i = 0; i < tips.length; i++) {
      const e = T(tips[i][0], tips[i][1]);
      line(origin[0], origin[1], e[0], e[1], 1, 2.2, true);
      line(origin[0], origin[1], e[0], e[1], 2, 1.0, true);
    }
    // Delicate upper-left specular glint strokes on sunlit lobes
    const h0 = T(-4.5, -5.5), h1 = T(-1.2, -10.8);
    line(h0[0], h0[1], h1[0], h1[1], 1, 1.8, true);
    commit(2.2);
  }

  function drawGinkgo(ph) {
    const cx = 94, cy = 89, sc = 2.08, ang = 0.44;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (lx, ly) => {
      const rx = lx * sc, ry = ly * sc;
      const sx = cx + rx * ca - ry * sa;
      const sy = cy + rx * sa + ry * ca;
      return warp((sx - 26) / 102, (sy - 22) / 105, ph);
    };
    const pts = [T(0, 5.6)];
    for (let i = 0; i <= 18; i++) {
      const a = -Math.PI * 0.89 + (i / 18) * Math.PI * 0.78;
      const notch = i === 9 ? -3.6 : (i === 8 || i === 10) ? -1.2 : 0;
      const r = 13.0 + notch + Math.sin(i * 1.9) * 0.65;
      pts.push(T(Math.cos(a) * r, Math.sin(a) * r + 4.4));
    }
    const s0 = T(0, 4.6), s1 = T(1.0, 12.6);
    line(s0[0], s0[1], s1[0], s1[1], 2, 2.2, true);
    commit(0);

    // Brighter golden ginkgo translated to airy light woodcut tone so it contrasts the dark maple!
    fillPoly(pts, (x, y) => {
      const dx = x - cx, dy = y - (cy - 10);
      const r = Math.hypot(dx, dy);
      const dens = clamp(0.10 + (r / 42) * 0.16 + ((dy + 12) / 48) * 0.18, 0.04, 0.45);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Fine engraved radiating ginkgo ribs
    const o = T(0, 4.6);
    for (let i = -5; i <= 5; i++) {
      if (i === 0) continue;
      const a = -Math.PI * 0.5 + i * 0.19;
      const e = T(Math.cos(a) * 11.2, Math.sin(a) * 11.2 + 4.4);
      line(o[0], o[1], e[0], e[1], 2, 1.0, true);
    }
    // Bright sunlit edge highlight near top-left rim
    const g0 = T(-9, -2.5), g1 = T(-2.5, -7.2);
    line(g0[0], g0[1], g1[0], g1[1], 1, 2.0, true);
    commit(2.0);
  }

  function drawSmallLeaf(ph) {
    const cx = 104, cy = 48, ang = 0.72, sc = 2.15;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (lx, ly) => warp((cx + (lx * ca - ly * sa) * sc - 26) / 102, (cy + (lx * sa + ly * ca) * sc - 22) / 105, ph);
    const pts = [T(0, -5.2), T(3.4, -2.1), T(2.8, 2.2), T(0, 5.2), T(-2.8, 2.2), T(-3.4, -2.1)];
    fillPoly(pts, (x, y) => {
      const hatch = ((x - y) % 3 === 0) ? 0.25 : 0;
      const d = clamp(0.32 + (y - cy) * 0.015 + hatch, 0.12, 0.75);
      return bayer(x, y, d) ? 2 : 1;
    });
    const a = T(0, -3.8), b = T(0, 4.2);
    line(a[0], a[1], b[0], b[1], 1, 1.6, true);
    commit(1.8);
  }

  const fibers = [
    [0.10, 0.10, 0.26, 0.19, 2], [0.68, 0.12, 0.85, 0.17, 2],
    [0.10, 0.79, 0.30, 0.88, 2], [0.74, 0.73, 0.90, 0.84, 2],
    [0.48, 0.08, 0.62, 0.15, 2], [0.13, 0.50, 0.24, 0.62, 2],
    [0.37, 0.86, 0.56, 0.92, 2], [0.80, 0.36, 0.92, 0.44, 2],
    [0.21, 0.27, 0.34, 0.33, 2], [0.54, 0.66, 0.68, 0.74, 2],
    [0.18, 0.68, 0.26, 0.75, 2], [0.60, 0.28, 0.70, 0.34, 2]
  ];
  const goldFlecks = [
    [0.19, 0.22], [0.76, 0.26], [0.24, 0.72], [0.68, 0.79],
    [0.81, 0.55], [0.46, 0.18], [0.14, 0.38], [0.52, 0.84]
  ];

  function sparkle(cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(d) === 1 && Math.abs(i) === r + 1) continue;
        const ax = x0 + i, ay = y0 + d;
        const bx = x0 + d, by = y0 + i;
        if (ax >= 4 && ax < S - 4 && ay >= 4 && ay < S - 4) grid[ay * S + ax] = 2;
        if (bx >= 4 && bx < S - 4 && by >= 4 && by < S - 4) grid[by * S + bx] = 2;
      }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (Math.abs(i) + Math.abs(j) <= 2) {
        const ax = x0 + i, ay = y0 + j;
        if (ax >= 4 && ax < S - 4 && ay >= 4 && ay < S - 4) grid[ay * S + ax] = 2;
      }
    }
    for (let i = -r; i <= r; i++) {
      if (x0 + i >= 4 && x0 + i < S - 4) grid[y0 * S + x0 + i] = 1;
      if (y0 + i >= 4 && y0 + i < S - 4) grid[(y0 + i) * S + x0] = 1;
    }
    grid[(y0 - 1) * S + x0 - 1] = 1;
    grid[(y0 + 1) * S + x0 + 1] = 1;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * TAU;
    grid.fill(0);

    // Build deckle-edged sheet polygon
    const sheetPts = [];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, p = warp(u, 0, ph);
      sheetPts.push([p[0], p[1] + deckle(u, 0.4)]);
    }
    for (let i = 1; i <= steps; i++) {
      const v = i / steps, p = warp(1, v, ph);
      sheetPts.push([p[0] + deckle(v, 2.1), p[1]]);
    }
    for (let i = steps - 1; i >= 0; i--) {
      const u = i / steps, p = warp(u, 1, ph);
      sheetPts.push([p[0], p[1] + deckle(u, 4.3)]);
    }
    for (let i = steps - 1; i > 0; i--) {
      const v = i / steps, p = warp(0, v, ph);
      sheetPts.push([p[0] + deckle(v, 5.7), p[1]]);
    }

    // Cast hatched paper drop shadow underneath right & bottom edges
    const shadowPts = sheetPts.map(([x, y]) => [x + 3.5, y + 4.5]);
    fillPoly(shadowPts, (x, y) => ((x - y) % 3 === 0 || bayer(x, y, 0.55)) ? 2 : 1);
    commit(1.5);

    // Main snowy washi sheet with delicate fiber stipple & edge shading
    fillPoly(sheetPts, (x, y) => {
      const wave = Math.sin(x * 0.09 - y * 0.06 + ph) * 0.04;
      const edgeDark = Math.max(0, (x - 90) / 48) * Math.max(0, (y - 84) / 50) * 0.24;
      const n = hash2(x >> 1, y >> 1);
      const grain = n > 0.94 ? 0.14 : 0;
      const d = clamp(0.02 + ((x + y - 55) / 260) * 0.09 + wave + edgeDark + grain, 0, 0.36);
      return bayer(x, y, d) ? 2 : 1;
    });
    // Scattered dark washi pulp fibers
    for (let i = 0; i < fibers.length; i++) {
      const [u0, v0, u1, v1, col] = fibers[i];
      const p0 = warp(u0, v0, ph), p1 = warp(u1, v1, ph);
      line(p0[0], p0[1], p1[0], p1[1], col, 1.0, true);
    }
    // Small framed ink diamond specks simulating gold leaf flecks
    for (let i = 0; i < goldFlecks.length; i++) {
      const p = warp(goldFlecks[i][0], goldFlecks[i][1], ph);
      const gx = Math.round(p[0]), gy = Math.round(p[1]);
      tset(gx, gy, 2); tset(gx + 2, gy, 2); tset(gx + 1, gy - 1, 2); tset(gx + 1, gy + 1, 2);
      tset(gx + 1, gy, 1);
    }
    // Top-right curled paper underside crease lines
    const cu0 = warp(0.76, 0.03, ph), cu1 = warp(0.96, 0.24, ph);
    line(cu0[0], cu0[1] + 4, cu1[0] - 4, cu1[1], 2, 1.0, true);
    commit(2.6);

    // Pressed autumn leaves sandwiched inside washi
    drawSmallLeaf(ph);
    drawGinkgo(ph);
    drawMaple(ph);

    // Thin translucent white fiber wisps crossing gracefully OVER pressed leaves
    const over = [[0.20, 0.37, 0.42, 0.42], [0.50, 0.52, 0.67, 0.48], [0.33, 0.22, 0.48, 0.27]];
    for (let i = 0; i < over.length; i++) {
      const p0 = warp(over[i][0], over[i][1], ph), p1 = warp(over[i][2], over[i][3], ph);
      line(p0[0], p0[1], p1[0], p1[1], 1, 1.5, false);
    }

    // Curled bottom-right paper corner flap
    const f0 = warp(0.78, 0.99, ph), f1 = warp(0.99, 0.77, ph), f2 = warp(0.94, 0.94, ph);
    fillPoly([f0, f1, f2], (x, y) => ((x + y) % 2 === 0 ? 2 : 1));
    line(f0[0], f0[1] - 1, f1[0] - 1, f1[1], 1, 1.6, true);
    commit(2.4);

    // Crisp black-halo sparkle near the rippling upper-right corner
    const sk = (f + 4) % 48;
    if (sk < 14) {
      const sp = warp(0.91, 0.14, ph);
      const r = [0, 2, 4, 5, 4, 3, 3, 4, 3, 2, 2, 1, 0, 0][sk];
      if (r >= 2) sparkle(sp[0] + 4, sp[1] - 3, r);
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pressed_autumn_leaf_sheet_mono;
},
function(){
const wooden_garlic_press_mono = (() => {
  // 木製すりこぎと小さな薬味鉢（すり鉢とすりこぎ） 1-bit木版調 12fps・36コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S); // Pre-baked static mortar
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) dest[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d = u * u + v * v;
        if (d <= 1) tset(x, y, fn(x, y, u, v, d));
      }
    }
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(Math.round(x), Math.round(y), v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(Math.round(x + dx), Math.round(y + dy), v);
        }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const xA = Math.max(4, Math.floor(Math.min(x0, x1) - R)), xB = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + R));
    const yA = Math.max(4, Math.floor(Math.min(y0, y1) - R)), yB = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + R));
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) tset(x, y, fn(x, y, t, ex / w, ey / w, d));
      }
    }
  }

  // Pre-bake static ceramic mortar (suribachi) with radial comb-grooves (kushi-me)
  const cx = 77;
  // Grounded woodcut contact shadow ellipse beneath bowl foot ring
  oval(cx, 134, 38, 7.5, (x, y, u, v, d) => ((y % 2 === 0 && d < 0.85) || bayer(x, y, 0.45)) ? 2 : 1);
  commit(base, 0);

  // Outer terracotta mortar body
  for (let y = 73; y <= 133; y++) {
    const t = (y - 73) / 60;
    const rx = 58 * Math.pow(1 - t * 0.56, 0.72) + Math.sin(t * Math.PI) * 3.8;
    for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      const u = (x - cx) / rx;
      // Lathe-turned horizontal clay wheel ridges + woodcut shading
      const ring = Math.sin(y * 0.85) > 0.65 ? 0.14 : 0;
      const hatch = (u > 0.2 && ((x + y) % 4 === 0)) ? 0.22 : 0;
      const cross = (u > 0.48 && ((x - y) % 4 === 0)) ? 0.2 : 0;
      const dens = clamp(0.18 + u * 0.34 + t * 0.26 + ring + hatch + cross, 0.05, 0.94);
      tset(x, y, bayer(x, y, dens) ? 2 : 1);
    }
  }
  // Glazed foot ring band near base
  for (let x = cx - 28; x <= cx + 28; x++) {
    const u = (x - cx) / 28;
    tset(x, 126, 2); tset(x, 127, 2);
    tset(x, 128, u < -0.1 ? 1 : 2);
    tset(x, 129, u < -0.25 ? 1 : (bayer(x, 129, 0.5) ? 2 : 1));
    tset(x, 130, 2); tset(x, 131, 2);
  }
  // Thick unglazed clay outer lip + right-side pouring spout notch
  oval(cx, 74, 58, 25.5, (x, y, u, v) => {
    const dens = clamp(0.12 + u * 0.24 + v * 0.18, 0.02, 0.55);
    return bayer(x, y, dens) ? 2 : 1;
  });
  // Crisp white rim highlight arc on upper-left edge
  for (let i = 0; i < 42; i++) {
    const th = Math.PI + i * 0.068;
    const rx = cx + Math.cos(th) * 54.5, ry = 73 + Math.sin(th) * 23.0;
    tset(Math.round(rx), Math.round(ry), 1);
    tset(Math.round(rx), Math.round(ry + 1), 1);
  }
  // Pouring spout lip on right rim
  oval(cx + 52, 72, 9.5, 6.2, (x, y, u, v) => v < 0 ? 1 : (bayer(x, y, 0.35) ? 2 : 1));
  commit(base, 2.8);

  // Inner ridged grinding bowl (classic kushi-me radial engraving grooves!)
  oval(cx, 74, 49.5, 20.8, (x, y, u, v, d) => {
    const ang = Math.atan2(v, u);
    const wave = Math.sin(ang * 22);
    if (d > 0.14 && wave > 0.42) return 2; // crisp black radial comb groove
    if (d > 0.18 && wave < -0.62) return 1; // bright ridge highlight
    const dens = clamp(0.28 - u * 0.22 - v * 0.22 + (1 - d) * 0.16, 0.08, 0.72);
    return bayer(x, y, dens) ? 2 : 1;
  });
  // Bright inner lower rim bevel
  for (let i = 0; i < 48; i++) {
    const th = 0.2 + i * 0.056;
    const rx = cx + Math.cos(th) * 47.2, ry = 74 + Math.sin(th) * 19.2;
    tset(Math.round(rx), Math.round(ry), 1);
    tset(Math.round(rx), Math.round(ry - 1), 1);
  }
  commit(base, 2.2);

  function drawSpiceDot(x, y, dark) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || yi < 5 || xi >= S - 5 || yi >= S - 5) return;
    if (dark) {
      grid[yi * S + xi] = 2;
      grid[yi * S + xi + 1] = 2;
      grid[(yi - 1) * S + xi] = 1;
    } else {
      grid[(yi - 1) * S + xi] = 2; grid[(yi + 1) * S + xi] = 2;
      grid[yi * S + xi - 1] = 2; grid[yi * S + xi + 1] = 2;
      grid[yi * S + xi] = 1;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * TAU;
    grid.set(base);

    const tipX = cx + Math.cos(a) * 15.5;
    const tipY = 75 + Math.sin(a) * 6.8;

    // Ground toasted sesame / spice pile displaced gently by circling pestle tip
    oval(cx, 77.5, 28, 10.6, (x, y, u, v, d) => {
      const grain = hash2(x >> 1, y >> 1);
      const dens = clamp(0.18 + u * 0.14 + v * 0.22 + d * 0.18 + (grain > 0.72 ? 0.35 : -0.1), 0.04, 0.85);
      return bayer(x, y, dens) ? 2 : 1;
    });
    for (let i = 0; i < 24; i++) {
      const sa = i * 2.3999 + Math.sin(a + i) * 0.2;
      const sr = 6.5 + (i % 5) * 4.4;
      let sx = cx + Math.cos(sa) * sr;
      let sy = 77.5 + Math.sin(sa) * sr * 0.38;
      const dx = sx - tipX, dy = sy - tipY;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 11) { sx += (dx / dist) * 5.0; sy += (dy / dist) * 2.1; }
      tset(Math.round(sx), Math.round(sy), i % 2 === 0 ? 1 : 2);
      tset(Math.round(sx + 1), Math.round(sy), 2);
    }
    commit(grid, 2.0);

    // Wooden pestle (surikogi) circling smoothly in grinding orbit
    const topX = cx + 14 + Math.cos(a + 0.18) * 25.5;
    const topY = 23 + Math.sin(a + 0.18) * 5.2;
    capsule(topX, topY, tipX, tipY, 7.0, 12.2, (x, y, t, nx, ny) => {
      // Spice-dusted stippled tip at bottom of pestle
      if (t > 0.85) {
        const dust = hash2(x, y) > 0.45 ? 0.22 : -0.1;
        return bayer(x, y, clamp(0.28 + nx * 0.32 + dust, 0.06, 0.85)) ? 2 : 1;
      }
      // Classic parallel wood-grain engraving lines curving along shaft
      const grainPos = (nx + 1) * 4.2 + Math.sin(t * 7.5) * 0.25;
      const grainLine = Math.abs(grainPos - Math.round(grainPos)) < 0.12;
      if (nx < -0.35 && nx > -0.78) return 1; // bright crisp paper-white highlight shaft edge
      if (grainLine && nx > -0.35) return 2;
      const dens = clamp(0.14 + (nx + 0.4) * 0.42 + (ny + 0.3) * 0.15 + t * 0.12, 0.04, 0.88);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Chamfered top end-grain face with concentric wood growth rings
    oval(topX, topY, 6.4, 4.1, (x, y, u, v, d) => {
      if (d > 0.42 && d < 0.62) return 2;
      if (v < -0.15) return 1;
      return bayer(x, y, 0.22) ? 2 : 1;
    });
    // Turned decorative grip ring band near handle
    const r0x = topX + (tipX - topX) * 0.24, r0y = topY + (tipY - topY) * 0.24;
    line(r0x - 7, r0y, r0x + 7, r0y, 2, 1.8);
    line(r0x - 6, r0y + 2, r0x + 6, r0y + 2, 1, 1.0);
    commit(grid, 2.8);

    // Floating fragrant spice motes dancing up as pestle grinds
    for (let i = 0; i < 5; i++) {
      const k = (f + i * 7) % 36;
      const t = k / 36;
      if (t >= 0.78) continue;
      const mx = cx - 24 + i * 13 + Math.sin(t * TAU + i) * 4.5;
      const my = 66 - t * 32;
      drawSpiceDot(mx, my, i % 3 === 1);
    }
    // Two hopping sesame grains near rim contact
    drawSpiceDot(tipX + 12, 68 - Math.abs(Math.sin(a * 2)) * 6, false);
    drawSpiceDot(tipX - 13, 69 - Math.abs(Math.cos(a * 2)) * 5, false);

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_garlic_press_mono;
},
function(){
const starlight_ribbon_trail_mono = (() => {
  // 星屑を纏う蒼いリボン軌跡 1-bit木版調 12fps・48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || yi < 5 || xi >= S - 5 || yi >= S - 5) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(5, bx0 - pad), xB = Math.min(S - 6, bx1 + pad);
    const yA = Math.max(5, by0 - pad), yB = Math.min(S - 6, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 5 || ny >= S - 5) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 5 || nx >= S - 5) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }

  // Graceful sweeping diagonal S-curve ribbon staying cleanly inside 14..142
  function curve(t, ph) {
    const bx = 26 + t * 102;
    const by = 122 - t * 88;
    const env = Math.pow(Math.sin(t * Math.PI), 0.78);
    const wave = Math.sin(t * TAU + 0.15) * 20.5 + Math.sin(ph - t * TAU) * 3.2 * env;
    const x = bx - 0.65 * wave;
    const y = by - 0.76 * wave;
    const taper = Math.pow(Math.sin(t * Math.PI), 0.90);
    const twist = 0.72 + 0.28 * Math.sin(t * TAU + 1.1);
    const w = 1.2 + 11.4 * taper * twist;
    return [x, y, w];
  }

  function ribbonSlice(t0, t1, ph, isFront) {
    const steps = 160;
    const dt = (t1 - t0) / steps;
    for (let i = 0; i <= steps; i++) {
      const t = t0 + i * dt;
      const [cx, cy, w] = curve(t, ph);
      const [nxPt, nyPt] = curve(Math.min(1, t + 0.008), ph);
      const dx = nxPt - cx, dy = nyPt - cy;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const rad = Math.ceil(w + 0.5);
      for (let s = -rad; s <= rad; s += 0.65) {
        if (Math.abs(s) > w) continue;
        const px = Math.round(cx + nx * s), py = Math.round(cy + ny * s);
        const u = s / (w || 1);
        const pulse = Math.pow(Math.max(0, Math.sin(t * 9 - ph * 2)), 4) * 0.34;
        if (isFront) {
          // Flowing woodcut silk ribbon: luminous center highlight stripe + fine longitudinal sheen lines
          const ridge = Math.exp(-Math.pow((u + 0.22) * 2.8, 2));
          if (ridge > 0.72 && Math.abs(s) < w - 1.5) { tset(px, py, 1); continue; }
          if (Math.abs(Math.abs(u) - 0.58) < 0.08) { tset(px, py, 2); continue; }
          const dens = clamp(0.46 - ridge * 0.42 + Math.abs(u) * 0.28 - pulse, 0.03, 0.78);
          tset(px, py, bayer(px, py, dens) ? 2 : 1);
        } else {
          // Dark cross-hatched inner back fold under S-twist for unmistakable 3D depth!
          const cross = ((px + py) % 3 === 0 || (px - py) % 5 === 0) ? 0.32 : 0;
          const dens = clamp(0.56 + cross - Math.abs(u) * 0.12 - pulse * 0.3, 0.35, 0.94);
          tset(px, py, bayer(px, py, dens) ? 2 : 1);
        }
      }
    }
  }

  function star(cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (r < 2) return;
    // Black halo outline framing crisp white 4-point star
    for (let i = -r; i <= r; i++) {
      for (let d = -2; d <= 2; d++) {
        if (Math.abs(d) === 2 && Math.abs(i) > 2) continue;
        tset(x0 + i, y0 + d, 2);
        tset(x0 + d, y0 + i, 2);
      }
    }
    const core = Math.max(2, Math.floor(r * 0.38));
    for (let dy = -core; dy <= core; dy++) for (let dx = -core; dx <= core; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= core) tset(x0 + dx, y0 + dy, 1);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      tset(x0 + i, y0, 1);
      tset(x0, y0 + i, 1);
    }
    if (r >= 6) {
      tset(x0 + 2, y0 + 2, 1); tset(x0 - 2, y0 + 2, 1);
      tset(x0 + 2, y0 - 2, 1); tset(x0 - 2, y0 - 2, 1);
    }
    commit(1.5);
  }

  const dustSeeds = [
    [0.14, -9, -14, 0], [0.24, 12, 16, 6], [0.34, -15, -10, 12],
    [0.44, 13, 14, 18], [0.54, -14, 15, 24], [0.64, 14, -14, 30],
    [0.74, -14, -14, 36], [0.84, 10, 15, 42], [0.29, 8, 16, 9],
    [0.59, -9, -16, 21], [0.86, -12, 12, 3], [0.48, 10, -16, 15]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * TAU;
    grid.fill(0);

    // Slender companion trailing ribbonlet echoing the S-curve
    for (let i = 0; i <= 110; i++) {
      const t = 0.08 + i * 0.0076;
      const [x, y] = curve(t, ph - 0.55);
      const ex = Math.round(x + 8), ey = Math.round(y + 11);
      tset(ex, ey, i % 3 === 0 ? 1 : 2);
      tset(ex + 1, ey, 2);
      if (t > 0.18 && t < 0.82 && i % 2 === 0) tset(ex, ey + 1, 1);
    }
    commit(1.8);

    // Dark hatched back twist fold
    ribbonSlice(0.32, 0.62, ph, false);
    commit(2.6);

    // Main luminous sweeping S-curve silk ribbon
    ribbonSlice(0.0, 0.36, ph, true);
    ribbonSlice(0.56, 1.0, ph, true);
    commit(2.6);

    // Overlapping crisp front S-turn segment bridging center fold
    ribbonSlice(0.34, 0.58, ph, true);
    commit(2.6);

    // Drifting stardust 4-point sparkles with crisp black halos
    for (let i = 0; i < dustSeeds.length; i++) {
      const [bt, ox, oy, delay] = dustSeeds[i];
      const age = ((f - delay) % 48 + 48) % 48;
      const u = age / 48;
      const [bx, by] = curve(bt, ph);
      const sx = bx + ox * (0.45 + u * 0.68);
      const sy = by + oy * 0.48 + u * 11 - Math.sin(u * Math.PI) * 4.5;
      const r = u < 0.14 ? 3 : u < 0.34 ? 7 : u < 0.56 ? 5 : u < 0.76 ? 3 : 0;
      if (r >= 3 && sx >= 12 && sx <= S - 12 && sy >= 12 && sy <= S - 12) {
        star(sx, sy, r);
      } else if (u >= 0.76 && u < 0.9 && sx >= 12 && sx <= S - 12 && sy >= 12 && sy <= S - 12) {
        tset(sx, sy, 1);
        commit(1.6);
      }
    }

    // Hero pulsing stars framing bends & tip
    const pulseA = [5, 7, 9, 7, 5, 3, 3, 5, 5, 7, 5, 3][Math.floor(f / 4)];
    const pulseB = [7, 5, 3, 3, 5, 7, 9, 7, 5, 3, 5, 7][Math.floor(f / 4)];
    const [p1x, p1y] = curve(0.24, ph);
    const [p2x, p2y] = curve(0.76, ph);
    star(p1x + 16, p1y + 20, pulseA);
    star(p2x - 16, p2y - 14, pulseB);
    const [tx, ty] = curve(0.96, ph);
    star(tx, ty, 5 + (Math.sin(ph * 2) > 0 ? 2 : 0));

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starlight_ribbon_trail_mono;
},
function(){
const level_up_chevron_badge_mono = (() => {
  // 三連矢印が昇るレベルアップUI 1-bit木版調 12fps・36コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || yi < 5 || xi >= S - 5 || yi >= S - 5) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(5, bx0 - pad), xB = Math.min(S - 6, bx1 + pad);
    const yA = Math.max(5, by0 - pad), yB = Math.min(S - 6, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 5 || ny >= S - 5) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 5 || nx >= S - 5) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(x, y, v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(x + dx, y + dy, v);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(5, Math.floor(minY)), y1 = Math.min(S - 6, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(5, Math.round(xs[k])), xb = Math.min(S - 6, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }

  function chevron(cx, tipY, halfW, thick, bevel, glowAmt) {
    const drop = 24;
    // Extruded 3D dark underside rim giving crisp metallic depth
    const under = [
      [cx, tipY + thick + 2],
      [cx + halfW - 2, tipY + drop + thick + 2],
      [cx + halfW - 2, tipY + drop + thick + 7],
      [cx, tipY + thick + 7],
      [cx - halfW + 2, tipY + drop + thick + 7],
      [cx - halfW + 2, tipY + drop + thick + 2]
    ];
    fillPoly(under, (x, y) => {
      const dens = x < cx ? 0.72 : 0.90;
      return bayer(x, y, dens) ? 2 : 1;
    });
    commit(2.6);

    // Main beveled chevron face with woodcut engraving shading + animated upward shine wave!
    const face = [
      [cx, tipY],
      [cx + halfW, tipY + drop],
      [cx + halfW - 2, tipY + drop + thick],
      [cx, tipY + thick],
      [cx - halfW + 2, tipY + drop + thick],
      [cx - halfW, tipY + drop]
    ];
    fillPoly(face, (x, y) => {
      const relY = y - tipY - Math.abs(x - cx) * (drop / halfW);
      if (glowAmt > 0.78 && relY >= 2 && relY <= thick - 3) return 1;
      const topFacet = relY < bevel;
      const botFacet = relY > thick - 4.2;
      const leftWing = x <= cx;
      let dens = leftWing ? 0.16 : 0.42;
      if (topFacet) dens = leftWing ? 0.0 : 0.14;
      if (botFacet) dens = leftWing ? 0.48 : 0.68;
      // Fine parallel engraving lines on right shaded wing
      if (!leftWing && !topFacet && ((x + y) % 4 === 0)) dens += 0.22;
      if (glowAmt > 0.22) dens -= glowAmt * 0.52;
      return bayer(x, y, clamp(dens, 0, 0.92)) ? 2 : 1;
    });
    // Crisp sunlit top bevel edge lines
    line(cx - 1, tipY + 2.5, cx - halfW + 5, tipY + drop + 2.5, 1, 2.2);
    line(cx, tipY + 2.5, cx + halfW - 6, tipY + drop + 2.5, glowAmt > 0.35 ? 1 : 2, 1.4);
    // Center ridge crease splitting light & shade wings
    line(cx, tipY + 2, cx, tipY + thick - 2, glowAmt > 0.65 ? 1 : 2, 1.6);
    commit(2.8);
  }

  function starburst(cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (r < 2) return;
    // Bold black halo behind radiating white star
    for (let i = -r - 2; i <= r + 2; i++) {
      for (let d = -2; d <= 2; d++) {
        if (Math.abs(d) === 2 && Math.abs(i) > 3) continue;
        tset(x0 + i, y0 + d, 2);
        tset(x0 + d, y0 + i, 2);
      }
    }
    const diag = Math.floor(r * 0.56);
    for (let i = -diag; i <= diag; i++) {
      tset(x0 + i, y0 + i, 2); tset(x0 + i + 1, y0 + i, 2); tset(x0 + i - 1, y0 + i, 2);
      tset(x0 + i, y0 - i, 2); tset(x0 + i + 1, y0 - i, 2); tset(x0 + i - 1, y0 - i, 2);
    }
    for (let i = -r; i <= r; i++) {
      tset(x0 + i, y0, 1); tset(x0, y0 + i, 1);
    }
    for (let i = -diag + 1; i <= diag - 1; i++) {
      tset(x0 + i, y0 + i, 1); tset(x0 + i, y0 - i, 1);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) tset(x0 + dx, y0 + dy, 1);
    }
    commit(1.2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    grid.fill(0);

    const sweep = f / 26;
    const glowAt = center => Math.max(0, 1 - Math.abs(sweep - center) / 0.28);
    const lift = Math.round(Math.sin((f / 36) * TAU) * 2.0);
    const cx = 78;

    // Three cleanly separated ascending beveled chevrons (~124px total with apex star)
    chevron(cx, 97 + lift, 41, 13.5, 4.5, glowAt(0.18));
    chevron(cx, 69 + lift, 44.5, 14.0, 4.8, glowAt(0.45));
    chevron(cx, 41 + lift, 48, 14.5, 5.0, glowAt(0.72));

    // Flanking ascending speed dashes
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const t = ((f + i * 9) % 36) / 36;
      if (t <= 0.08 || t >= 0.88) continue;
      const mx = cx + side * (51 + (i >= 2 ? 5 : 0));
      const my = 128 - t * 82;
      line(mx, my, mx, my + 7, 1, 2.0);
      commit(1.8);
    }

    // Apex starburst popping cleanly at top peak (~y=27)
    const burst = f >= 18 && f <= 33 ? f - 18 : -1;
    if (burst >= 0) {
      const sizes = [3, 7, 10, 12, 12, 10, 8, 7, 5, 4, 3, 2, 0, 0, 0, 0];
      const sr = sizes[burst];
      if (sr >= 2) starburst(cx, 28 + lift, sr);
      if (burst >= 2 && burst <= 10) {
        const d = (burst - 1) * 1.4;
        tset(cx - 17 - d, 30 + lift - d * 0.4, 1);
        tset(cx + 17 + d, 30 + lift - d * 0.4, 1);
        commit(1.8);
      }
    } else {
      const sr = [3, 5, 3, 0, 0, 3][Math.floor(f / 3) % 6];
      if (sr >= 2) starburst(cx, 30 + lift, sr);
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return level_up_chevron_badge_mono;
},
function(){
const wooden_ice_sailboat_mono = (() => {
  // 氷上を滑る赤い帆のアイスボート 1-bit木版調 12fps・36コマ（右向き滑走）
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1, toGrid = false) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      const p = w <= 1.2 ? 0 : Math.ceil(rad);
      for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
        if (p && dx * dx + dy * dy > rad * rad + 0.35) continue;
        const xi = Math.round(x + dx), yi = Math.round(y + dy);
        if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) continue;
        if (toGrid) grid[yi * S + xi] = v;
        else tset(xi, yi, v);
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.round(xs[k])), xb = Math.min(S - 5, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) tset(x, y, fn(x, y, u, v));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * TAU;
    const bob = Math.round(Math.sin(a * 2) * 1.4);
    const billow = Math.sin(a * 2) * 3.0;
    const baseY = 127;
    grid.fill(0);

    // Back skate runner peeking behind hull
    line(82, 113 + bob, 84, 125 + bob, 2, 2.2);
    fillPoly([[66, 122 + bob], [112, 122 + bob], [116, 117 + bob], [109, 127 + bob], [66, 127 + bob]],
      (x, y) => (y <= 123 + bob ? 1 : 2));
    commit(2.2);

    // Rigging cables behind sails
    line(76, 22 + bob, 130, 102 + bob, 2, 1.4, true);
    line(76, 22 + bob, 30, 99 + bob, 2, 1.4, true);

    // Puffy snow/ice spray plumes kicking up cleanly behind blades
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 9) % 36) / 36;
      const sx = 54 - t * 32;
      const sy = 124 - Math.sin(t * Math.PI) * (6 + (i % 2) * 5);
      const r = t < 0.25 ? 6.0 : t < 0.6 ? 5.0 : 3.2;
      if (sx >= 12) {
        oval(sx, sy, r, r * 0.82, (x, y, u, v) => (v > 0.35 && bayer(x, y, 0.35)) ? 2 : 1);
      }
    }
    commit(2.0);

    // Slender varnished wooden mast
    line(72, 24 + bob, 82, 109 + bob, 2, 4.2);
    line(71, 24 + bob, 80, 105 + bob, 1, 1.8);
    commit(2.2);

    // Fluttering masthead pennant streaming left
    const f1 = Math.sin(a * 3) * 3.0, f2 = Math.cos(a * 3) * 3.5;
    fillPoly([
      [72, 20 + bob], [51, 18 + bob + f1], [37, 23 + bob + f2],
      [51, 28 + bob + f1], [72, 29 + bob]
    ], (x, y) => {
      const dens = y < 23 + bob + f1 ? 0.55 : 0.82;
      return bayer(x, y, dens) ? 2 : 1;
    });
    line(54, 21 + bob + f1 * 0.5, 68, 22 + bob, 1, 1.2);
    commit(2.2);

    // Big billowing crimson mainsail (classic rich engraved dark tone + crisp white horizontal sail stripes!)
    const mTop = [72, 24 + bob];
    const mFoot = [82, 98 + bob];
    const clew = [30 + billow * 0.8, 95 + bob];
    const botL = [37 - billow * 1.1, 78 + bob];
    const midL = [47 - billow * 2.2, 59 + bob];
    const topL = [61 - billow * 1.5, 41 + bob];
    fillPoly([mTop, [81, 97 + bob], mFoot, clew, botL, midL, topL], (x, y) => {
      const stripe = Math.abs(y - (74 + bob)) < 3.0 || Math.abs(y - (49 + bob)) < 2.2;
      if (stripe && x > 40 + (1 - (y - 24) / 76) * 16) return 1;
      const belly = Math.sin(clamp((x - 33) / 48, 0, 1) * Math.PI) * 0.25;
      const hatch = ((y % 4 === 0) && x < 68) ? 0.20 : 0;
      const dens = clamp(0.66 - belly - (1 - (y - 24) / 76) * 0.16 + hatch, 0.34, 0.90);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Crisp white mast sleeve leading edge trim
    line(72, 24 + bob, 80, 95 + bob, 1, 2.2);
    // Wooden sail boom rod along bottom edge
    line(28 + billow * 0.8, 95 + bob, 84, 97 + bob, 2, 4.4);
    line(31 + billow * 0.8, 94.5 + bob, 82, 96.5 + bob, 1, 1.5);
    commit(2.6);

    // Forward smaller lighter jib sail balancing dark mainsail
    fillPoly([[80, 34 + bob], [107 + billow * 1.3, 67 + bob], [130, 102 + bob], [84 - billow * 0.9, 97 + bob]],
      (x, y) => {
        if (y > 88 + bob) return 1;
        const seam = ((y - 34) % 9 === 0) && x > 86;
        if (seam) return 2;
        const dens = clamp(0.32 - (x - 90) * 0.008 + (y - 40) * 0.004, 0.08, 0.56);
        return bayer(x, y, dens) ? 2 : 1;
      });
    line(80, 34 + bob, 128, 100 + bob, 1, 2.2);
    commit(2.6);

    // Sleek mahogany wooden hull fuselage
    fillPoly([
      [28, 103 + bob], [64, 99 + bob], [111, 101 + bob], [138, 106 + bob],
      [130, 113 + bob], [102, 118 + bob], [36, 113 + bob], [23, 108 + bob]
    ], (x, y) => {
      const v = (y - (99 + bob)) / 18;
      // Wood plank grain lines running cleanly fore-to-aft
      if (Math.abs((y - bob) % 5) === 0 && v > 0.25 && v < 0.85) return 2;
      const dens = clamp(0.18 + v * 0.55, 0.08, 0.88);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Cockpit backrest & bright deck rim
    fillPoly([[40, 101 + bob], [59, 101 + bob], [59, 106 + bob], [38, 106 + bob]], () => 2);
    line(33, 104 + bob, 129, 106 + bob, 1, 2.0);
    // Bow brass cap highlight
    tset(134, 106 + bob, 1); tset(135, 106 + bob, 1);
    commit(2.6);

    // Front wooden cross-plank + gleaming silver ice blade
    fillPoly([[85, 111 + bob], [97, 111 + bob], [102, 126 + bob], [90, 126 + bob]],
      (x, y) => (x < 92 ? (bayer(x, y, 0.22) ? 2 : 1) : 2));
    fillPoly([
      [62, 124 + bob], [118, 124 + bob], [128, 117 + bob],
      [130, 120 + bob], [120, 129 + bob], [64, 129 + bob]
    ], (x, y) => {
      if (y <= 125 + bob) return 1;
      const dens = (y >= 128 + bob) ? 0.8 : 0.25;
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Rear steering rudder blade
    fillPoly([[26, 111 + bob], [38, 111 + bob], [40, 127 + bob], [24, 127 + bob], [19, 122 + bob]],
      (x, y) => (y < 120 + bob ? 1 : (bayer(x, y, 0.45) ? 2 : 1)));
    commit(2.6);

    // Crisp horizontal ice sheen speed lines gliding leftward underneath blades
    for (let i = 0; i < 3; i++) {
      const len = [24, 16, 28][i];
      const lx = 136 - ((f * 7 + i * 44) % 104);
      const ly = baseY + 6 + (i % 2) * 3;
      if (lx - len >= 12 && lx <= 144) {
        line(lx - len, ly, lx, ly, 1, 2.2);
        line(lx - len + 1, ly + 1, lx - 1, ly + 1, 2, 1.0);
        commit(1.2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_ice_sailboat_mono;
}
]);
