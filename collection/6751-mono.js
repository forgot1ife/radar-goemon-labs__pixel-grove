window.pixelBatch("6751-mono",[
function(){
const mini_espresso_moka_mono = (() => {
  // 香り立つ銀色のマキネッタ 12fps・48コマ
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
        const bob = Math.round(Math.sin(f * Math.PI * 2 / P) * 1.5);
        off(0, bob, () => {
          // Curved dark bakelite handle (right) with crisp white highlight rib
          part(() => {
            poly([[106,54],[129,54],[134,63],[128,82],[122,108],[113,107],[119,78],[121,64],[105,64]], 1);
            path([[126,59],[129,64],[121,100]], 2, 2.2);
          }, 2);
          // Pour spout left
          part(() => {
            poly([[30,49],[49,47],[48,69],[39,65],[31,55]], (X, Y) => Y < 54 ? 2 : tone(0.55, X, Y));
            line(33, 52, 46, 50, 2, 2.2);
          }, 2);
          // Lower octagonal boiler facets (left mid, front bright paper, right crosshatched dark!)
          part(() => {
            poly([[39,94],[103,94],[113,136],[29,136]], (X, Y) => {
              if (X < 54) return hatch(6, 1, -1, 1, 0.72)(X, Y);
              if (X > 85) return cross(6, 1, 0.56)(X, Y);
              return tone(0.92 - (Y - 94) * 0.004, X, Y);
            });
            // Crisp metallic facet seams
            line(54, 94, 49, 136, 1, 2.4);
            line(84, 94, 89, 136, 1, 2.4);
            line(58, 96, 53, 134, 2, 3.0);
            // Brass safety valve engraved disc
            oval(69, 114, 6, 6, orb(0.3, 0.98));
            oval(69, 114, 2.2, 2.2, 1);
          }, 3);
          // Knurled central waist band
          part(() => {
            rect(36, 84, 70, 10, (X, Y) => (X % 7 < 2) ? 1 : (Y < 88 ? 2 : tone(0.45, X, Y)));
            line(37, 86, 104, 86, 2, 2);
          }, 2);
          // Upper octagonal carafe
          part(() => {
            poly([[31,45],[111,45],[103,84],[39,84]], (X, Y) => {
              if (X < 53) return hatch(7, 1, -1, 1, 0.78)(X, Y);
              if (X > 87) return cross(6, 1, 0.52)(X, Y);
              return tone(0.95 - (Y - 45) * 0.005, X, Y);
            });
            line(52, 46, 56, 83, 1, 2.4);
            line(88, 46, 84, 83, 1, 2.4);
            line(56, 47, 59, 82, 2, 3.4);
          }, 3);
          // Conical hinged lid with engraving rays
          part(() => {
            poly([[31,45],[58,28],[84,28],[111,45]], (X, Y) => X > 78 ? hatch(5, 1, 1, 1, 0.55)(X, Y) : tone(0.92, X, Y));
            line(58, 29, 49, 44, 1, 2.2);
            line(84, 29, 92, 44, 1, 2.2);
            rect(107, 41, 6, 9, 1);
          }, 2);
          // Black top finial knob
          part(() => {
            poly([[66,22],[76,22],[78,29],[64,29]], 1);
            rrect(60, 15, 22, 8, 2, 1);
            line(63, 18, 79, 18, 2, 2);
          }, 2);
          steam(38, 41, 28, f, 0, P);
          steam(49, 36, 22, f, 1.8, P);
          const sp = Math.round(7 * Math.max(0, Math.sin(f * Math.PI * 2 / P * 2)));
          if (sp >= 3) sparkle(63, 55, sp);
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
return mini_espresso_moka_mono;
},
function(){
const wooden_yoyo_red_star_mono = (() => {
  // 星模様の赤い木製ヨーヨー 12fps・48コマ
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
        const u = f / P;
        const drop = u < 0.5 ? Math.sin(u * Math.PI) : Math.sin((1 - u) * Math.PI);
        const yOff = Math.round(drop * 54);
        const spin = u * Math.PI * 6;
        // Braided white-and-ink finger loop & cord
        part(() => {
          arc(78, 17, 7, 6, 0, Math.PI * 2, 2, 4);
          line(78, 22, 78, 48 + yOff, 2, 4);
          for (let y = 24; y < 48 + yOff; y += 7) line(76, y, 80, y + 3, 1, 1.5);
        }, 2);
        off(0, yOff, () => {
          const cy = 54;
          // Thick wood rim side showing depth
          part(() => {
            oval(85, cy, 31, 31, hatch(5, 1, 1, 2, 0.35));
          }, 3);
          // Front domed glossy body with engraved crosshatch shadow & gleaming star
          part(() => {
            oval(75, cy, 31, 31, orbHatch(0.24, 0.72, 6));
            arc(75, cy, 26, 26, 0.4, 2.4, 1, 2.5);
            // Rotating 5-point crisp white paper star!
            const pts = [];
            for (let i = 0; i < 10; i++) {
              const a = spin + i * Math.PI / 5 - Math.PI / 2;
              const r = i % 2 === 0 ? 19 : 8;
              pts.push([75 + Math.cos(a) * r, cy + Math.sin(a) * r]);
            }
            part(() => poly(pts, 2), 2);
            oval(75, cy, 4, 4, 1);
            // Specular highlight arc
            arc(75, cy, 22, 22, 3.45, 4.45, 2, 4.5);
          }, 3);
          if (drop > 0.3 && drop < 0.9) {
            line(41, cy - 22, 41, cy - 35, 1, 2.2);
            line(118, cy - 18, 118, cy - 31, 1, 2.2);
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
return wooden_yoyo_red_star_mono;
},
function(){
const metal_hole_punch_blue_mono = (() => {
  // 青い二つ穴の卓上パンチ 12fps・48コマ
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
        const press = Math.max(0, Math.min(1, (f - 6) / 7, (29 - f) / 11));
        const dp = press * 17;
        for (let i = 0; i < 2; i++) {
          const cf = f - 15 - i * 4;
          if (cf >= 0 && cf < 18) {
            const cx = (i === 0 ? 58 : 96) + Math.round(Math.sin(cf * 0.7 + i) * 5);
            const cy = 114 + Math.round(cf * 1.6);
            if (cy < 144) part(() => oval(cx, cy, 5.5, 3.5, 2), 2);
          }
        }
        // Dark ribbed base tray
        part(() => {
          poly([[22,99],[131,99],[136,115],[126,124],[27,124],[18,115]], cross(6, 1, 0.35));
          rect(24, 94, 96, 6, 1);
          line(26, 116, 127, 116, 2, 1.5);
        }, 3);
        // Steel pins
        part(() => {
          rect(52, 70 + dp * 0.9, 11, 24, hatch(5, 1, 0, 1, 0.85));
          rect(90, 70 + dp * 0.9, 11, 24, hatch(5, 1, 0, 1, 0.85));
          line(55, 72 + dp * 0.9, 55, 92 + dp * 0.9, 2, 2);
          line(93, 72 + dp * 0.9, 93, 92 + dp * 0.9, 2, 2);
        }, 2);
        // Lower housing body
        part(() => {
          poly([[26,80],[121,80],[131,103],[22,103]], (X, Y) => tone(0.55 - (Y - 80) * 0.012, X, Y));
          line(29, 83, 116, 83, 2, 3);
          rect(45, 86, 4, 15, 1);
          rect(103, 86, 4, 15, 1);
          oval(118, 72, 14, 16, orbHatch(0.35, 0.85, 6));
          oval(118, 72, 6, 6, 2);
          oval(118, 72, 2.5, 2.5, 1);
        }, 3);
        // Hinged lever handle
        const ang = -0.26 + press * 0.25;
        const hx = 118, hy = 69;
        const rot = (x, y) => [hx + (x - hx) * Math.cos(ang) - (y - hy) * Math.sin(ang), hy + (x - hx) * Math.sin(ang) + (y - hy) * Math.cos(ang)];
        part(() => {
          const pts = [[23,44],[32,33],[80,33],[123,54],[123,76],[109,76],[69,59],[23,56]].map(p => rot(p[0], p[1]));
          poly(pts, hatch(6, 1, -1, 1, 0.56));
          path([rot(30, 38), rot(78, 38), rot(113, 55)], 2, 4);
          for (let i = 0; i < 4; i++) {
            line(...rot(38 + i * 9, 44), ...rot(38 + i * 9, 52), 1, 2.5);
          }
          const rv = rot(118, 69);
          oval(rv[0], rv[1], 5, 5, 2);
        }, 3);
        // Guide tab
        part(() => {
          rect(15, 96, 13, 5, 2);
          rect(13, 91, 4, 12, 1);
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
return metal_hole_punch_blue_mono;
},
function(){
const folded_wood_step_stool_mono = (() => {
  // 折りたたみ式の木製踏み台 12fps・48コマ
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
        const sq = Math.sin(f * Math.PI * 2 / P * 2);
        const by = Math.round(sq * 3);
        const sp = sq > 0.3 ? 2 : 0;
        oval(78, 136, 52, 6, stipple(0.55));
        off(0, by, () => {
          // Back legs shaded with diagonal cross-hatching
          part(() => {
            poly([[84,34],[98,34],[121 + sp,132],[107 + sp,132]], hatch(5, 1, 1, 2, 0.45));
            poly([[64,34],[78,34],[51 - sp,132],[37 - sp,132]], hatch(5, 1, 1, 2, 0.45));
            rect(49, 102, 58, 9, hatch(5, 0, 1, 1, 0.42));
          }, 2);
          // Front A-frame legs with crisp pine wood grain lines
          part(() => {
            poly([[43,39],[60,39],[41 - sp,134],[24 - sp,134]], (X, Y) => tone(0.84 - (Y - 39) * 0.002, X, Y));
            poly([[96,39],[113,39],[132 + sp,134],[115 + sp,134]], (X, Y) => tone(0.76 - (Y - 39) * 0.002, X, Y));
            line(49, 44, 31, 128, 1, 1.5);
            line(54, 44, 36, 128, 1, 1);
            line(106, 44, 124, 128, 1, 1.5);
            for (const [rx, ry] of [[50,51],[106,51],[43,97],[113,97]]) {
              oval(rx, ry, 3.8, 3.8, 1);
              oval(rx - 0.8, ry - 0.8, 1.3, 1.3, 2);
            }
          }, 3);
          // Lower step plank with carved hand slot
          part(() => {
            poly([[36,88],[120,88],[127,102],[29,102]], (X, Y) => {
              const g = Math.sin(Y * 0.75 + Math.sin(X * 0.08) * 2.5);
              return g < -0.65 ? 1 : tone(0.86, X, Y);
            });
            rect(29, 102, 98, 9, hatch(4, 1, 0, 1, 0.52));
            rrect(66, 92, 24, 6, 2, 1);
          }, 3);
          // Top wide plank with wood knot & grip hole
          part(() => {
            poly([[39,27],[117,27],[129,46],[27,46]], (X, Y) => {
              const g = Math.sin(Y * 0.7 + Math.cos(X * 0.07) * 2.6);
              return g < -0.7 ? 1 : tone(0.92, X, Y);
            });
            rect(27, 46, 102, 11, hatch(5, 1, 0, 1, 0.45));
            oval(98, 37, 6, 3, 1);
            oval(98, 37, 3, 1.5, 2);
            rrect(64, 32, 28, 8, 3, 1);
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
return folded_wood_step_stool_mono;
},
function(){
const glass_petri_culture_mono = (() => {
  // 色とりどり模様のガラスシャーレ 12fps・48コマ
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
        oval(78, 124, 56, 14, stipple(0.45));
        // Dish wall
        part(() => {
          oval(78, 95, 58, 37, hatch(5, 1, 1, 1, 0.65));
          oval(78, 79, 58, 34, 2);
        }, 2);
        // Agar gel culture interior with organic patterned colonies
        part(() => {
          oval(78, 83, 51, 30, stipple(0.14));
          arc(78, 83, 44, 25, 0.2, 3.0, 1, 1.5);
          for (let i = 0; i <= 20; i++) {
            const s = i / 20;
            const x = 40 + s * 78;
            const y = 80 + Math.sin(s * Math.PI * 2.2) * 14;
            oval(x, y, 5, 3.5, cross(4, 1, 0.65));
          }
          const cols = [
            [52,79,8.5,0,0],[76,69,7.0,1,1.1],[101,80,9.5,2,2.2],
            [66,93,7.5,1,3.0],[91,98,6.2,0,4.1],[112,86,5.2,2,5.0]
          ];
          for (const [cx, cy, br, k, ph] of cols) {
            const r = br + Math.sin(T * 2 + ph) * 1.8;
            oval(cx, cy, r * 1.15 + 1.5, r * 0.85 + 1.5, 1);
            oval(cx, cy, r * 1.15, r * 0.85, k === 0 ? cross(4, 1, 0.55) : k === 1 ? stipple(0.55) : hatch(4, 1, 1, 1, 0.6));
            oval(cx - 1.5, cy - 1, r * 0.45, r * 0.35, 2);
          }
        }, 1);
        // Upper lid rim glass reflections (fast direct arc strokes)
        part(() => {
          arc(78, 69, 60, 35, 0, Math.PI * 2, 2, 4);
          arc(78, 69, 46, 26, 3.3, 4.4, 2, 3.5);
        }, 1);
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
return glass_petri_culture_mono;
},
function(){
const pocket_label_maker_mono = (() => {
  // テープが出てくる携帯ラベル機 12fps・48コマ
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
        const u = f / P;
        const ext = u < 0.72 ? u / 0.72 : (1 - (u - 0.72) / 0.28);
        const len = Math.round(12 + ext * 37);
        // Emerging striped tape
        part(() => {
          rect(91, 38, Math.min(48, len), 21, (X, Y) => Y < 43 ? 2 : (Y > 54 ? hatch(4, 1, 1, 1, 0.5) : 2));
          for (let x = 96; x < Math.min(134, 91 + len) - 4; x += 9) rect(x, 45, 5, 7, 1);
          for (let y = 39; y < 58; y += 4) dot(Math.min(139, 91 + len) - 1, y, 1);
        }, 2);
        // Device housing
        part(() => {
          rrect(21, 23, 74, 111, 14, (X, Y) => X > 86 ? hatch(5, 1, 1, 2, 0.35) : tone(0.94 - (Y - 23) * 0.0018, X, Y));
          line(32, 130, 84, 130, 1, 3.5);
          rect(90, 35, 7, 26, 1);
          // Screen panel
          rrect(30, 34, 53, 25, 4, 1);
          rect(34, 38, 45, 17, stipple(0.18));
          const blink = Math.floor(f / 4) % 4;
          for (let i = 0; i <= blink; i++) rect(38 + i * 9, 44, 6, 5, 1);
          // Top cutter button
          rrect(25, 15, 18, 10, 3, cross(5, 1, 0.45));
          // 3x4 round engraved keys
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 4; c++) {
              const kx = 35 + c * 14, ky = 74 + r * 14;
              const pr = (r === 2 && c === 3 && Math.floor(f / 6) % 2 === 0);
              part(() => oval(kx, ky + (pr ? 2 : 0), 5, 5, pr ? 1 : (r === 0 && c === 0 ? hatch(4, 1, 1, 1, 0.4) : 2)), 2);
              if (!pr) dot(kx - 2, ky - 2, 2);
            }
          }
          // Bottom print bar
          rrect(33, 113, 48, 12, 4, hatch(5, 1, -1, 1, 0.4));
          line(38, 116, 76, 116, 2, 2);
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
return pocket_label_maker_mono;
},
function(){
const vintage_red_fire_box_mono = (() => {
  // 街角の赤いレトロ火災報知柱 12fps・48コマ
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
        const ang = f * Math.PI * 2 / P * 2;
        const glow = 0.5 + 0.5 * Math.cos(ang);
        if (glow > 0.3) {
          const rLen = Math.round(12 + glow * 16);
          for (const a of [-0.55, 0, 0.55, Math.PI - 0.55, Math.PI, Math.PI + 0.55]) {
            line(78 + Math.cos(a) * 16, 28 + Math.sin(a) * 10, 78 + Math.cos(a) * (16 + rLen), 28 + Math.sin(a) * (10 + rLen * 0.7), 1, 2.5);
          }
        }
        // Pedestal base & post
        part(() => {
          poly([[53,133],[103,133],[110,141],[46,141]], 1);
          rect(57, 126, 42, 9, hatch(5, 1, 0, 1, 0.3));
          rect(71, 86, 14, 42, (X) => X < 75 ? 2 : 1);
          rect(66, 95, 24, 7, hatch(4, 1, 1, 1, 0.5));
        }, 2);
        // Fire call box with woodcut cross-hatching
        part(() => {
          rect(51, 44, 54, 44, (X, Y) => X > 82 ? cross(5, 1, 0.4) : hatch(6, 1, -1, 1, 0.58)(X, Y));
          poly([[44,44],[58,34],[98,34],[112,44]], 1);
          line(59, 37, 97, 37, 2, 2.5);
          rrect(58, 51, 40, 30, 3, 2);
          rrect(61, 54, 34, 24, 2, hatch(5, 1, 1, 1, 0.65));
          part(() => {
            oval(78, 66, 9, 9, 2);
            rect(76, 61, 4, 10, 1);
          }, 2);
          for (const [bx, by] of [[55,48],[101,48],[55,83],[101,83]]) oval(bx, by, 2, 2, 2);
        }, 3);
        // Rotating beacon glass dome
        part(() => {
          rect(67, 32, 22, 6, 1);
          oval(78, 26, 10.5, 10.5, glow > 0.6 ? 2 : hatch(4, 1, 1, 1, 0.72));
          const rx = Math.round(Math.sin(ang) * 5);
          oval(78 + rx, 26, 3.5, 5, 1);
          oval(78 + rx - 1, 24, 1.5, 2, 2);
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
return vintage_red_fire_box_mono;
},
function(){
const terraced_rice_paddies_mono = (() => {
  // 水を張った緑の棚田風景 12fps・48コマ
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
        part(() => {
          rrect(14, 16, 128, 124, 18, (X, Y) => Y < 50 ? hatch(6, 0, 1, 1, 0.92)(X, Y) : 2);
          // Fluffy white woodblock clouds
          const cs = Math.sin(T) * 7;
          part(() => {
            oval(46 + cs, 32, 18, 7, 2);
            oval(60 + cs, 30, 12, 7, 2);
            oval(105 - cs * 0.6, 37, 16, 6, 2);
          }, 2);
          // Distant mountain ridge
          for (let x = 16; x < 140; x++) {
            const mh = 49 - Math.round(Math.sin(x * 0.06) * 7 + Math.cos(x * 0.12) * 4);
            for (let y = mh; y < 64; y++) dot(x, y, y < mh + 3 ? 1 : hatch(5, 1, 1, 1, 0.45)(x, y));
          }
          // Curved cascading rice terrace pools with woodcut ripple lines!
          const tiers = [
            { y: 55, a: 5, p: 0.2, h: 17 },
            { y: 72, a: 6, p: 1.3, h: 20 },
            { y: 92, a: 7, p: 2.3, h: 22 },
            { y: 114, a: 6, p: 0.5, h: 24 }
          ];
          for (let ti = 0; ti < tiers.length; ti++) {
            const tr = tiers[ti];
            for (let x = 16; x < 140; x++) {
              const wy = Math.round(tr.y + Math.sin(x * 0.05 + tr.p) * tr.a);
              for (let y = wy; y < Math.min(138, wy + tr.h); y++) {
                const inR = !((x < 30 || x > 125) && y > 123 && Math.hypot(x < 30 ? 30 - x : x - 125, y - 123) > 17);
                if (!inR) continue;
                const d = (y - wy) / tr.h;
                if (d < 0.24) dot(x, y, cross(4, 1, 0.35)(x, y));
                else if (d < 0.33) dot(x, y, 1);
                else {
                  const rip = Math.sin(x * 0.19 + T * 2 + y * 0.4 + ti) > 0.72;
                  dot(x, y, rip ? 2 : tone(0.84 - d * 0.26, x, y));
                }
              }
              if ((x + ti * 5) % 9 === 0) {
                const sw = Math.round(Math.sin(T * 2 + x * 0.14) * 1.4);
                const sy = wy + Math.floor(tr.h * 0.62);
                if (sy < 135 && x > 22 && x < 134) {
                  line(x, sy, x + sw, sy - 4, 1, 1.5);
                  line(x, sy, x - 2 + sw, sy - 3, 1, 1.2);
                }
              }
            }
          }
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
return terraced_rice_paddies_mono;
},
function(){
const sandstone_arch_bridge_mono = (() => {
  // 砂岩の自然なアーチ岩地形 12fps・48コマ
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
        oval(78, 131, 58, 7, stipple(0.55));
        part(() => {
          for (let y = 28; y <= 130; y++) {
            for (let x = 16; x <= 140; x++) {
              const nx = (x - 78) / 62;
              const topY = 36 + nx * nx * 36 + Math.sin(x * 0.11) * 4 - (Math.abs(x - 74) < 20 ? 5 : 0);
              const inArch = ((x - 78) / 32) ** 2 + ((y - 124) / 53) ** 2 < 1;
              const sideLim = 60 - Math.max(0, (y - 72) * 0.14) + Math.sin(y * 0.14) * 2.5;
              if (y >= topY && Math.abs(x - 78) <= sideLim && !inArch) {
                const strata = Math.sin(y * 0.25 + Math.sin(x * 0.08) * 1.5);
                if (strata < -0.78) dot(x, y, 1);
                else if (y < topY + 11) dot(x, y, tone(0.92, x, y));
                else if (nx > 0.28) dot(x, y, cross(6, 1, 0.45)(x, y));
                else dot(x, y, hatch(5, 0, 1, 1, 0.65 + strata * 0.18)(x, y));
              }
            }
          }
          arc(78, 124, 33, 54, 3.55, 5.0, 1, 4);
          // Stippled sand drifts at pillar bases
          oval(34, 126, 18, 7, stipple(0.28));
          oval(119, 126, 20, 8, stipple(0.28));
        }, 3);
        for (let i = 0; i < 10; i++) {
          const u = ((f + i * 5) % P) / P;
          const sx = Math.round(20 + u * 116);
          const sy = Math.round(76 + Math.sin(T * 2 + i * 1.7) * 20 + (i % 3 - 1) * 9);
          if (sx >= 16 && sx <= 140 && sy >= 30 && sy <= 128) {
            rawDot(sx, sy, 1); rawDot(sx + 1, sy, 1); rawDot(sx, sy + 1, 1);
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
return sandstone_arch_bridge_mono;
},
function(){
const striped_rain_poncho_mono = (() => {
  // 雨粒弾く黄色いレインポンチョ 12fps・48コマ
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
        const sw = Math.sin(f * Math.PI * 2 / P) * 2.5;
        off(sw * 0.4, 0, () => {
          part(() => oval(78, 39, 23, 21, cross(4, 2, 0.25)), 2);
          part(() => {
            poly([[50,46],[106,46],[134 + sw,117],[110 + sw,124],[78 + sw,119],[46 + sw,124],[22 + sw,117]], (X, Y) => {
              const stripe = ((Y - 46) % 16) < 5;
              const shade = (X > 98) ? 0.55 : (X < 58 ? 0.94 : 0.8);
              return stripe ? hatch(5, 1, 1, 1, shade * 0.72)(X, Y) : tone(shade, X, Y);
            });
            line(57, 50, 37 + sw, 117, 2, 4.5);
            line(78, 55, 78 + sw, 115, 1, 2.5);
            line(98, 50, 117 + sw, 117, 1, 3.5);
            rect(74, 52, 9, 36, 2);
            for (let y = 59; y <= 84; y += 9) oval(78, y, 2.8, 2.8, 1);
          }, 3);
          part(() => {
            oval(78, 34, 26, 22, orb(0.45, 0.98));
            oval(78, 39, 16, 15, cross(4, 2, 0.2));
            arc(78, 34, 22, 18, 3.2, 5.1, 2, 4);
            line(69, 50, 64, 67, 1, 2.5);
            line(87, 50, 92, 67, 1, 2.5);
          }, 3);
          const drops = [[50,0],[69,12],[96,6],[108,22],[41,30],[83,36]];
          for (const [dx, ph] of drops) {
            const u = ((f + ph) % 24) / 24;
            const dy = Math.round(52 + u * 72);
            const rx = Math.round(dx + (dx < 78 ? -u * 12 : u * 12));
            if (u < 0.86) {
              part(() => {
                oval(rx, dy, 4.2, 5.2, 2);
                dot(rx - 1, dy - 2, 1);
              }, 2);
            } else {
              rawDot(rx - 4, dy + 2, 1); rawDot(rx + 4, dy + 2, 1);
            }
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
return striped_rain_poncho_mono;
}
]);
