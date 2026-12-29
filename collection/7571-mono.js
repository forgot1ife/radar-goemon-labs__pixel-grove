window.pixelBatch("7571-mono",[
function(){
const beaver_flat_tail_mono = (() => {
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const K = 2, W = 1;
  const TAU = Math.PI * 2;
  const cur = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dith = (x, y, d) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W;
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  // primitives: [x0, y0, x1, y1, hitTest]
  function P(pts) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.007 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }, y => {
      const r = [], yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy)) r.push((b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]);
      }
      return r.sort((m, n) => m - n);
    }];
  }
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return [cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function L(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / len, 0, 1);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, r = r0 + (r1 - r0) * t + 0.3;
      return ex * ex + ey * ey <= r * r;
    }];
  }
  function R(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      const ex = Math.max(x0 + r - x, 0, x - x1 + r), ey = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && ex * ex + ey * ey <= r * r + r * 0.6;
    }];
  }
  function tube(pts, r0, r1 = r0) {
    const a = [], n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      a.push(L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    }
    return a;
  }
  function bez(a, b, c, d, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const spin = (pts, cx, cy, a, sy = 1) => pts.map(([x, y]) => [
    cx + (x * Math.cos(a) - y * Math.sin(a)),
    cy + (x * Math.sin(a) + y * Math.cos(a)) * sy
  ]);

  // union of primitives, inner ink outline of width ow, then tone (density or function)
  function shape(prims, tone, ow = 2, holes) {
    const list = [];
    const add = a => { if (typeof a[0] === "number") list.push(a); else a.forEach(add); };
    add(prims);
    let ax = S, ay = S, bx = 0, by = 0;
    for (const p of list) {
      ax = Math.min(ax, p[0]); ay = Math.min(ay, p[1]); bx = Math.max(bx, p[2]); by = Math.max(by, p[3]);
    }
    ax = clamp(Math.floor(ax), 0, S - 1); ay = clamp(Math.floor(ay), 0, S - 1);
    bx = clamp(Math.ceil(bx), 0, S - 1); by = clamp(Math.ceil(by), 0, S - 1);
    for (let y = Math.max(0, ay - 2); y <= Math.min(S - 1, by + 2); y++) {
      mask.fill(0, y * S + Math.max(0, ax - 2), y * S + Math.min(S - 1, bx + 2) + 1);
    }
    for (const p of list) {
      const x1 = Math.min(bx, Math.ceil(p[2])), y1 = Math.min(by, Math.ceil(p[3]));
      if (p[5]) {
        for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
          const xs = p[5](y);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const e = Math.min(bx + 1, Math.ceil(xs[k + 1] - 0.007));
            for (let x = Math.max(ax, Math.ceil(xs[k] - 0.007)); x < e; x++) mask[y * S + x] = 1;
          }
        }
        continue;
      }
      for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
        for (let x = Math.max(ax, Math.floor(p[0])); x <= x1; x++) {
          if (!mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 1;
        }
      }
    }
    if (holes) {
      for (const p of holes) {
        for (let y = ay; y <= by; y++) {
          for (let x = ax; x <= bx; x++) if (mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 0;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        let edge = false;
        if (ow > 0) edge = !mask[i - 1] || !mask[i + 1] || !mask[i - S] || !mask[i + S];
        if (!edge && ow > 1) {
          edge = !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * S] || !mask[i + 2 * S] ||
            !mask[i - S - 1] || !mask[i - S + 1] || !mask[i + S - 1] || !mask[i + S + 1];
        }
        cur[i] = edge ? K : dith(x, y, fn ? tone(x, y) : tone);
      }
    }
  }

  // tones
  const sph = (cx, cy, r, lo = 0, hi = 0.85) => (x, y) => {
    const nx = (x - cx) / r, ny = (y - cy) / r;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const l = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    return lo + (hi - lo) * Math.pow(clamp(1 - l, 0, 1), 1.4);
  };
  const cyl = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0);
    return lo + (hi - lo) * Math.pow(clamp(Math.abs(u - 0.32) / 0.68, 0, 1), 1.6);
  };
  const ramp = (a, b, lo, hi, vertical = true) => (x, y) => lo + (hi - lo) * clamp(((vertical ? y : x) - a) / (b - a), 0, 1);

  function line(x0, y0, x1, y1, c = K, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) px(x + k - o, y + j - o, c);
    }
  }
  function path(pts, c = K, th = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, th);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const d = Math.max(1, Math.round(r / 3));
    shape([P([[x, y - r - 2], [x + d + 1, y - d - 1], [x + r + 2, y], [x + d + 1, y + d + 1], [x, y + r + 2], [x - d - 1, y + d + 1], [x - r - 2, y], [x - d - 1, y - d - 1]])], 0, 1);
    px(x, y, K);
  }

  // draw fn as a group and ring it with a solid border so it separates from busy areas
  const keep = new Uint8Array(S * S);
  function halo(fn, c = K, r = 2) {
    keep.set(cur);
    cur.fill(0);
    fn();
    for (let i = 0; i < cur.length; i++) {
      const v = cur[i];
      if (!v) continue;
      keep[i] = v;
      if (cur[i - 1] && cur[i + 1] && cur[i - S] && cur[i + S]) continue;
      for (let j = -r; j <= r; j++) {
        for (let k = -r; k <= r; k++) {
          const n = i + j * S + k;
          if (Math.abs(j) + Math.abs(k) <= r + 1 && keep[n] && !cur[n]) keep[n] = c;
        }
      }
    }
    cur.set(keep);
  }
  function layer(fn) {
    cur.fill(0);
    fn();
    return cur.slice();
  }
  function stamp(l, dx = 0, dy = 0) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const v = l[y * S + x];
        if (v) px(x + dx, y + dy, v);
      }
    }
  }
  function flush() {
    for (let i = 0; i < cur.length; i++) out[i] = cur[i] === K ? BLACK : cur[i] === W ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  const N = 24;
  function draw(t, p) {
    // slap cycle: raise slowly, strike quickly
    const lift = t < 14 ? Math.sin(t / 14 * Math.PI / 2) : t < 18 ? 1 - (t - 14) / 4 : 0;
    const bounce = t >= 18 ? Math.sin((t - 18) / 6 * Math.PI) * 0.09 : 0;
    const a = 0.66 - lift * 0.34 - bounce;
    const ox = 34, oy = 50;
    const q = pts => spin(pts, ox, oy, a);
    // water surface
    shape([P([[10, 136], [40, 133], [80, 136], [120, 133], [146, 136], [142, 145], [80, 148], [14, 145]])], (x, y) => (y % 4 === 0 && (x + t * 2 + y * 3) % 22 < 11) ? 0.95 : y > 141 ? 0.45 : 0.12, 2);
    const outline = q([[17, -12], [34, -23], [56, -29], [80, -30], [99, -23], [109, -9], [110, 7], [101, 21], [82, 29], [58, 28], [36, 22], [18, 12]]);
    shape([P(outline)], (x, y) => {
      const dx = x - ox, dy = y - oy;
      const u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a);
      const s1 = ((u + v * 1.15) % 11 + 11) % 11, s2 = ((u - v * 1.15) % 11 + 11) % 11;
      if (s1 < 1.6 || s2 < 1.6) return 0.97;
      const scale = s1 < 4 || s2 < 4 ? 0.12 : 0.45;
      return clamp(scale + v / 80 + (u > 92 ? 0.15 : 0), 0, 0.85);
    }, 3);
    path(q([[24, -13], [44, -22], [66, -26], [86, -24], [98, -17]]), W, 2);
    // tail stem, hind foot and furry hip
    const stem = q([[24, 0]])[0];
    shape([L(36, 48, stem[0], stem[1], 11, 12)], (x, y) => (x + y) % 5 === 0 ? 0.3 : 0.85, 2);
    shape([L(30, 66, 34, 80, 6), P([[30, 76], [58, 90], [48, 92], [50, 99], [38, 93], [34, 100], [26, 86]])], (x, y) => y > 86 ? 0.45 : 0.7, 2);
    path([[35, 82], [51, 90]], W);
    path([[32, 83], [44, 94]], W);
    const fur = [E(34, 44, 24, 28, -0.3)];
    for (let i = 0; i < 9; i++) {
      const r = Math.PI * (0.2 + i / 9 * 1.5);
      const c = Math.cos(r), s = Math.sin(r);
      fur.push(P([[34 + c * 19 - s * 6, 44 + s * 22 + c * 6], [34 + c * 25 - s * 5, 44 + s * 31 + c * 2], [34 + c * 19 + s * 6, 44 + s * 22 - c * 6]]));
    }
    shape(fur, sph(30, 40, 34, 0.15, 0.95), 2);
    for (let i = 0; i < 70; i++) {
      const x = 14 + rnd(i, 3) * 40, y = 20 + rnd(i, 7) * 50;
      if (Math.hypot(x - 34, y - 44) < 20) path([[x, y], [x + 3, y + 2], [x + 5, y + 5]], x + y < 74 ? W : K);
    }
    if (t >= 17) {
      const u = (t - 17) / 7;
      for (const [sx, dir] of [[82, -1], [96, -0.5], [128, 0.6], [138, 1]]) {
        const x = sx + dir * u * 7, y = 133 - Math.sin(u * Math.PI * 0.9) * (sx > 100 ? 30 : 16);
        shape([E(x, y, 3.2, 4), P([[x - 2, y - 2], [x - dir * 2, y - 8], [x + 2, y - 2]])], 0.06, 1);
      }
    } else if (t < 6) {
      const r = 24 + t * 6;
      for (const s of [-1, 1]) shape([E(96 + s * r * 0.7, 138, 5, 2)], 0, 1);
    }
    if (t >= 9 && t < 15) spark(126, 34, 6 - Math.abs(12 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return beaver_flat_tail_mono;
},
function(){
const medical_specimen_jar_mono = (() => {
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const K = 2, W = 1;
  const TAU = Math.PI * 2;
  const cur = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dith = (x, y, d) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W;
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  // primitives: [x0, y0, x1, y1, hitTest]
  function P(pts) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.007 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }, y => {
      const r = [], yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy)) r.push((b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]);
      }
      return r.sort((m, n) => m - n);
    }];
  }
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return [cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function L(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / len, 0, 1);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, r = r0 + (r1 - r0) * t + 0.3;
      return ex * ex + ey * ey <= r * r;
    }];
  }
  function R(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      const ex = Math.max(x0 + r - x, 0, x - x1 + r), ey = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && ex * ex + ey * ey <= r * r + r * 0.6;
    }];
  }
  function tube(pts, r0, r1 = r0) {
    const a = [], n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      a.push(L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    }
    return a;
  }
  function bez(a, b, c, d, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const spin = (pts, cx, cy, a, sy = 1) => pts.map(([x, y]) => [
    cx + (x * Math.cos(a) - y * Math.sin(a)),
    cy + (x * Math.sin(a) + y * Math.cos(a)) * sy
  ]);

  // union of primitives, inner ink outline of width ow, then tone (density or function)
  function shape(prims, tone, ow = 2, holes) {
    const list = [];
    const add = a => { if (typeof a[0] === "number") list.push(a); else a.forEach(add); };
    add(prims);
    let ax = S, ay = S, bx = 0, by = 0;
    for (const p of list) {
      ax = Math.min(ax, p[0]); ay = Math.min(ay, p[1]); bx = Math.max(bx, p[2]); by = Math.max(by, p[3]);
    }
    ax = clamp(Math.floor(ax), 0, S - 1); ay = clamp(Math.floor(ay), 0, S - 1);
    bx = clamp(Math.ceil(bx), 0, S - 1); by = clamp(Math.ceil(by), 0, S - 1);
    for (let y = Math.max(0, ay - 2); y <= Math.min(S - 1, by + 2); y++) {
      mask.fill(0, y * S + Math.max(0, ax - 2), y * S + Math.min(S - 1, bx + 2) + 1);
    }
    for (const p of list) {
      const x1 = Math.min(bx, Math.ceil(p[2])), y1 = Math.min(by, Math.ceil(p[3]));
      if (p[5]) {
        for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
          const xs = p[5](y);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const e = Math.min(bx + 1, Math.ceil(xs[k + 1] - 0.007));
            for (let x = Math.max(ax, Math.ceil(xs[k] - 0.007)); x < e; x++) mask[y * S + x] = 1;
          }
        }
        continue;
      }
      for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
        for (let x = Math.max(ax, Math.floor(p[0])); x <= x1; x++) {
          if (!mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 1;
        }
      }
    }
    if (holes) {
      for (const p of holes) {
        for (let y = ay; y <= by; y++) {
          for (let x = ax; x <= bx; x++) if (mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 0;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        let edge = false;
        if (ow > 0) edge = !mask[i - 1] || !mask[i + 1] || !mask[i - S] || !mask[i + S];
        if (!edge && ow > 1) {
          edge = !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * S] || !mask[i + 2 * S] ||
            !mask[i - S - 1] || !mask[i - S + 1] || !mask[i + S - 1] || !mask[i + S + 1];
        }
        cur[i] = edge ? K : dith(x, y, fn ? tone(x, y) : tone);
      }
    }
  }

  // tones
  const sph = (cx, cy, r, lo = 0, hi = 0.85) => (x, y) => {
    const nx = (x - cx) / r, ny = (y - cy) / r;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const l = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    return lo + (hi - lo) * Math.pow(clamp(1 - l, 0, 1), 1.4);
  };
  const cyl = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0);
    return lo + (hi - lo) * Math.pow(clamp(Math.abs(u - 0.32) / 0.68, 0, 1), 1.6);
  };
  const ramp = (a, b, lo, hi, vertical = true) => (x, y) => lo + (hi - lo) * clamp(((vertical ? y : x) - a) / (b - a), 0, 1);

  function line(x0, y0, x1, y1, c = K, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) px(x + k - o, y + j - o, c);
    }
  }
  function path(pts, c = K, th = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, th);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const d = Math.max(1, Math.round(r / 3));
    shape([P([[x, y - r - 2], [x + d + 1, y - d - 1], [x + r + 2, y], [x + d + 1, y + d + 1], [x, y + r + 2], [x - d - 1, y + d + 1], [x - r - 2, y], [x - d - 1, y - d - 1]])], 0, 1);
    px(x, y, K);
  }

  // draw fn as a group and ring it with a solid border so it separates from busy areas
  const keep = new Uint8Array(S * S);
  function halo(fn, c = K, r = 2) {
    keep.set(cur);
    cur.fill(0);
    fn();
    for (let i = 0; i < cur.length; i++) {
      const v = cur[i];
      if (!v) continue;
      keep[i] = v;
      if (cur[i - 1] && cur[i + 1] && cur[i - S] && cur[i + S]) continue;
      for (let j = -r; j <= r; j++) {
        for (let k = -r; k <= r; k++) {
          const n = i + j * S + k;
          if (Math.abs(j) + Math.abs(k) <= r + 1 && keep[n] && !cur[n]) keep[n] = c;
        }
      }
    }
    cur.set(keep);
  }
  function layer(fn) {
    cur.fill(0);
    fn();
    return cur.slice();
  }
  function stamp(l, dx = 0, dy = 0) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const v = l[y * S + x];
        if (v) px(x + dx, y + dy, v);
      }
    }
  }
  function flush() {
    for (let i = 0; i < cur.length; i++) out[i] = cur[i] === K ? BLACK : cur[i] === W ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const base = layer(() => {
    shape([E(78, 142, 46, 6)], (x, y) => (x + y) % 2 ? 0.9 : 0.1, 0);
    // translucent cup body
    shape([P([[34, 52], [122, 52], [114, 136], [42, 136]]), E(78, 136, 36, 8)], (x, y) => {
      const u = (x - 34) / 88;
      if (u < 0.09) return 0.45;
      if (u > 0.88) return 0.55;
      if (u > 0.76) return 0.25;
      return 0;
    }, 3);
    // liquid
    shape([P([[41, 104], [115, 104], [112, 133], [44, 133]]), E(78, 133, 34, 7)], (x) => cyl(41, 115, 0.18, 0.75)(x), 2);
    shape([E(78, 104, 37, 5)], 0.1, 1);
    // graduations
    for (let i = 0; i < 8; i++) {
      const y = 62 + i * 9;
      line(43 + i * 0.6, y, i % 2 ? 49 : 55, y, K, i % 2 ? 1 : 2);
    }
    // label
    shape([R(64, 66, 44, 42, 4)], 0, 2);
    shape([R(68, 70, 36, 8, 1)], 0.82, 1);
    for (const [y, w] of [[83, 34], [89, 26], [95, 30]]) line(70, y, 70 + w - 2, y, K, 2);
    shape([R(91, 98, 11, 5), R(94, 95, 5, 11)], 0.9, 0);
    shape([R(36, 46, 84, 10, 3)], cyl(36, 120, 0.02, 0.6), 2);
  });
  function draw(t, p) {
    stamp(base);
    // cap loosens, lifts, then tightens again
    const k = 0.5 - 0.5 * Math.cos(p * TAU);
    const lift = Math.round(k * 9);
    const turn = k * 30;
    const top = 26 - lift;
    if (lift > 1) {
      for (let y = 46 - lift; y < 47; y += 3) {
        line(44, y + 1, 112, y + 1, K);
      }
    }
    shape([R(30, top, 97, 22, 3), E(78, top + 20, 48, 4)], (x) => {
      const u = (x - 78) / 49;
      const a = Math.asin(clamp(u, -1, 1));
      const rib = ((a * 30 + turn) % 6 + 6) % 6 < 2.4;
      return clamp((rib ? 0.95 : 0.42) + (u > 0.5 ? 0.2 : u < -0.35 && u > -0.7 ? -0.35 : 0), 0, 1);
    }, 2);
    shape([E(78, top, 48, 8)], sph(60, top - 4, 56, 0.2, 0.8), 2);
    shape([E(78, top, 30, 4)], 0.3, 1);
    // moving reflection
    const sx = 46 + ((t * 2) % 96);
    for (let y = 60; y < 130; y++) {
      for (let dx = 0; dx < 7; dx++) {
        const x = sx + dx - Math.round((y - 60) * 0.25);
        if (x < 40 || x > 112 || dx === 3 || dx === 4) continue;
        if (y >= 64 && y < 110 && x >= 62 && x < 110) continue;
        if (cur[y * S + x] === K && y > 106) px(x, y, W);
        else if (y < 104 && (dx === 0 || dx === 6) && y % 2 === 0) px(x, y, K);
      }
    }
    if (t >= 20 && t < 30) spark(46, top + 6, 7 - Math.abs(25 - t));
    if (t >= 40 && t < 48) spark(130, 70, 5 - Math.abs(44 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return medical_specimen_jar_mono;
},
function(){
const tin_carousel_top_mono = (() => {
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const K = 2, W = 1;
  const TAU = Math.PI * 2;
  const cur = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dith = (x, y, d) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W;
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  // primitives: [x0, y0, x1, y1, hitTest]
  function P(pts) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.007 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }, y => {
      const r = [], yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy)) r.push((b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]);
      }
      return r.sort((m, n) => m - n);
    }];
  }
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return [cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function L(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / len, 0, 1);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, r = r0 + (r1 - r0) * t + 0.3;
      return ex * ex + ey * ey <= r * r;
    }];
  }
  function R(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      const ex = Math.max(x0 + r - x, 0, x - x1 + r), ey = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && ex * ex + ey * ey <= r * r + r * 0.6;
    }];
  }
  function tube(pts, r0, r1 = r0) {
    const a = [], n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      a.push(L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    }
    return a;
  }
  function bez(a, b, c, d, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const spin = (pts, cx, cy, a, sy = 1) => pts.map(([x, y]) => [
    cx + (x * Math.cos(a) - y * Math.sin(a)),
    cy + (x * Math.sin(a) + y * Math.cos(a)) * sy
  ]);

  // union of primitives, inner ink outline of width ow, then tone (density or function)
  function shape(prims, tone, ow = 2, holes) {
    const list = [];
    const add = a => { if (typeof a[0] === "number") list.push(a); else a.forEach(add); };
    add(prims);
    let ax = S, ay = S, bx = 0, by = 0;
    for (const p of list) {
      ax = Math.min(ax, p[0]); ay = Math.min(ay, p[1]); bx = Math.max(bx, p[2]); by = Math.max(by, p[3]);
    }
    ax = clamp(Math.floor(ax), 0, S - 1); ay = clamp(Math.floor(ay), 0, S - 1);
    bx = clamp(Math.ceil(bx), 0, S - 1); by = clamp(Math.ceil(by), 0, S - 1);
    for (let y = Math.max(0, ay - 2); y <= Math.min(S - 1, by + 2); y++) {
      mask.fill(0, y * S + Math.max(0, ax - 2), y * S + Math.min(S - 1, bx + 2) + 1);
    }
    for (const p of list) {
      const x1 = Math.min(bx, Math.ceil(p[2])), y1 = Math.min(by, Math.ceil(p[3]));
      if (p[5]) {
        for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
          const xs = p[5](y);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const e = Math.min(bx + 1, Math.ceil(xs[k + 1] - 0.007));
            for (let x = Math.max(ax, Math.ceil(xs[k] - 0.007)); x < e; x++) mask[y * S + x] = 1;
          }
        }
        continue;
      }
      for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
        for (let x = Math.max(ax, Math.floor(p[0])); x <= x1; x++) {
          if (!mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 1;
        }
      }
    }
    if (holes) {
      for (const p of holes) {
        for (let y = ay; y <= by; y++) {
          for (let x = ax; x <= bx; x++) if (mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 0;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        let edge = false;
        if (ow > 0) edge = !mask[i - 1] || !mask[i + 1] || !mask[i - S] || !mask[i + S];
        if (!edge && ow > 1) {
          edge = !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * S] || !mask[i + 2 * S] ||
            !mask[i - S - 1] || !mask[i - S + 1] || !mask[i + S - 1] || !mask[i + S + 1];
        }
        cur[i] = edge ? K : dith(x, y, fn ? tone(x, y) : tone);
      }
    }
  }

  // tones
  const sph = (cx, cy, r, lo = 0, hi = 0.85) => (x, y) => {
    const nx = (x - cx) / r, ny = (y - cy) / r;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const l = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    return lo + (hi - lo) * Math.pow(clamp(1 - l, 0, 1), 1.4);
  };
  const cyl = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0);
    return lo + (hi - lo) * Math.pow(clamp(Math.abs(u - 0.32) / 0.68, 0, 1), 1.6);
  };
  const ramp = (a, b, lo, hi, vertical = true) => (x, y) => lo + (hi - lo) * clamp(((vertical ? y : x) - a) / (b - a), 0, 1);

  function line(x0, y0, x1, y1, c = K, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) px(x + k - o, y + j - o, c);
    }
  }
  function path(pts, c = K, th = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, th);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const d = Math.max(1, Math.round(r / 3));
    shape([P([[x, y - r - 2], [x + d + 1, y - d - 1], [x + r + 2, y], [x + d + 1, y + d + 1], [x, y + r + 2], [x - d - 1, y + d + 1], [x - r - 2, y], [x - d - 1, y - d - 1]])], 0, 1);
    px(x, y, K);
  }

  // draw fn as a group and ring it with a solid border so it separates from busy areas
  const keep = new Uint8Array(S * S);
  function halo(fn, c = K, r = 2) {
    keep.set(cur);
    cur.fill(0);
    fn();
    for (let i = 0; i < cur.length; i++) {
      const v = cur[i];
      if (!v) continue;
      keep[i] = v;
      if (cur[i - 1] && cur[i + 1] && cur[i - S] && cur[i + S]) continue;
      for (let j = -r; j <= r; j++) {
        for (let k = -r; k <= r; k++) {
          const n = i + j * S + k;
          if (Math.abs(j) + Math.abs(k) <= r + 1 && keep[n] && !cur[n]) keep[n] = c;
        }
      }
    }
    cur.set(keep);
  }
  function layer(fn) {
    cur.fill(0);
    fn();
    return cur.slice();
  }
  function stamp(l, dx = 0, dy = 0) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const v = l[y * S + x];
        if (v) px(x + dx, y + dy, v);
      }
    }
  }
  function flush() {
    for (let i = 0; i < cur.length; i++) out[i] = cur[i] === K ? BLACK : cur[i] === W ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  const N = 36;
  const body = layer(() => {
    // spinning-top cone base and drum
    shape([P([[32, 112], [124, 112], [88, 138], [68, 138]])], 0.3, 2);
    shape([E(78, 141, 8, 5)], sph(78, 141, 9, 0, 0.9), 2);
    shape([R(18, 100, 121, 14, 3), E(78, 113, 60, 7)], 0.1, 2);
    shape([E(78, 100, 60, 11)], (x, y) => y < 99 ? 0.3 : 0.08, 2);
  });
  function horse(x, y, s, dir, dark) {
    const q = pts => pts.map(([a, b]) => [x + a * s * dir, y + b * s]);
    const tone = dark ? 0.96 : 0.02;
    halo(() => {
      shape([L(x, y - 22 * s, x, y + 18 * s, 1.5)], 0.4, 1);
      for (const leg of [[[-7, 4], [-11, 12], [-9, 17]], [[-3, 5], [-3, 13], [-6, 16]], [[6, 4], [11, 9], [9, 15]], [[9, 2], [15, 5], [15, 11]]]) {
        const m = q(leg);
        shape(tube(m, 2.2 * s, 1.6 * s), tone, 1);
      }
      const hb = q([[-2, 1]])[0];
      shape([E(hb[0], hb[1], 11 * s, 7 * s), P(q([[3, -2], [8, -16], [13, -17], [19, -10], [16, -7], [12, -9], [10, 2]])), P(q([[9, -15], [10, -21], [13, -16]]))], tone, 1);
      path(q([[8, -15], [4, -9], [3, -3]]), dark ? W : K, 2);
      shape(tube(q([[-11, -1], [-16, 1], [-17, 9]]), 3 * s, 1.5 * s), dark ? 0.3 : 0.75, 1);
      shape([R(x - 6 * s, y - 5 * s, 9 * s, 6 * s, 2)], dark ? 0.1 : 0.7, 1);
      const eye = q([[13, -13]])[0];
      px(eye[0], eye[1], dark ? W : K);
    }, dark ? W : K, 2);
  }
  // horses are drawn once per size, facing and coat, then placed each frame
  const herd = {};
  for (let k = 0; k < 3; k++) {
    for (const dir of [-1, 1]) {
      for (const dark of [false, true]) herd[k + "/" + dir + "/" + dark] = layer(() => horse(78, 78, 0.74 + k * 0.15, dir, dark));
    }
  }
  function place(l, x, y) {
    for (let j = 50; j < 107; j++) {
      for (let i = 52; i < 105; i++) {
        const v = l[j * S + i];
        if (v) px(i + x - 78, j + y - 78, v);
      }
    }
  }
  function draw(t, p) {
    stamp(body);
    for (let i = 0; i < 16; i++) {
      const u = (i / 16 + p) % 1;
      const a = u * Math.PI;
      const x = 78 - Math.cos(a) * 59, w = Math.sin(a) * 9;
      if (i % 2 === 0 && w > 1.5) {
        shape([P([[x - w / 2, 105], [x + w / 2, 105], [x + w / 2, 117], [x - w / 2, 117]])], 0.92, 1);
      }
    }
    // dome
    shape([E(78, 98, 59, 68), R(19, 98, 119, 2)], (x, y) => { const d = Math.hypot((x - 78) / 59, (y - 98) / 68); return d > 0.9 ? (x > 78 ? 0.75 : 0.12) : 0.12 + d * 0.2; }, 2, [R(14, 101, 130, 70)]);
    shape([R(75, 32, 7, 64)], cyl(75, 82, 0, 0.8), 1);
    const horses = [];
    for (let i = 0; i < 4; i++) horses.push({ a: i * TAU / 4 + p * Math.PI + 0.45, dark: i % 2 === 0 });
    horses.sort((m, n) => Math.sin(m.a) - Math.sin(n.a));
    for (const h of horses) {
      const d = Math.sin(h.a);
      const x = 78 + Math.cos(h.a) * 34;
      const y = 76 + d * 7 + Math.sin(h.a * 4) * 3;
      const size = d < -0.45 ? 0 : d < 0.45 ? 1 : 2;
      place(herd[size + "/" + (d >= 0 ? -1 : 1) + "/" + h.dark], Math.round(x), Math.round(y));
    }
    shape([E(78, 34, 27, 6)], (x) => (x % 6 < 3 ? 0.85 : 0.05), 2);
    const gl = [];
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (1.04 + i / 12 * 0.28);
      gl.push([78 + Math.cos(a) * 52, 98 + Math.sin(a) * 61]);
    }
    path(gl, W, 3);
    path(gl.slice(3, 9).map(([x, y]) => [x + 5, y + 3]), W);
    // plunger
    const push = Math.round((0.5 - 0.5 * Math.cos(p * TAU * 2)) * 7);
    const py = 15 + push;
    shape([R(74, py + 5, 9, 24 - push)], (x, y) => ((x + y) % 6 < 2 ? 0.9 : 0.1), 1);
    shape([R(70, 28, 17, 7, 2)], 0.5, 2);
    shape([E(78, py, 15, 7), R(64, py - 1, 29, 5, 2)], sph(72, py - 3, 20, 0.35, 0.95), 2);
    line(70, py - 3, 77, py - 4, W, 2);
    if (t >= 6 && t < 14) spark(122, 46, 6 - Math.abs(10 - t));
    if (t >= 24 && t < 32) spark(36, 54, 6 - Math.abs(28 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return tin_carousel_top_mono;
},
function(){
const golf_sand_bunker_flag_mono = (() => {
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const K = 2, W = 1;
  const TAU = Math.PI * 2;
  const cur = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dith = (x, y, d) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W;
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  // primitives: [x0, y0, x1, y1, hitTest]
  function P(pts) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.007 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }, y => {
      const r = [], yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy)) r.push((b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]);
      }
      return r.sort((m, n) => m - n);
    }];
  }
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return [cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function L(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / len, 0, 1);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, r = r0 + (r1 - r0) * t + 0.3;
      return ex * ex + ey * ey <= r * r;
    }];
  }
  function R(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      const ex = Math.max(x0 + r - x, 0, x - x1 + r), ey = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && ex * ex + ey * ey <= r * r + r * 0.6;
    }];
  }
  function tube(pts, r0, r1 = r0) {
    const a = [], n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      a.push(L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    }
    return a;
  }
  function bez(a, b, c, d, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const spin = (pts, cx, cy, a, sy = 1) => pts.map(([x, y]) => [
    cx + (x * Math.cos(a) - y * Math.sin(a)),
    cy + (x * Math.sin(a) + y * Math.cos(a)) * sy
  ]);

  // union of primitives, inner ink outline of width ow, then tone (density or function)
  function shape(prims, tone, ow = 2, holes) {
    const list = [];
    const add = a => { if (typeof a[0] === "number") list.push(a); else a.forEach(add); };
    add(prims);
    let ax = S, ay = S, bx = 0, by = 0;
    for (const p of list) {
      ax = Math.min(ax, p[0]); ay = Math.min(ay, p[1]); bx = Math.max(bx, p[2]); by = Math.max(by, p[3]);
    }
    ax = clamp(Math.floor(ax), 0, S - 1); ay = clamp(Math.floor(ay), 0, S - 1);
    bx = clamp(Math.ceil(bx), 0, S - 1); by = clamp(Math.ceil(by), 0, S - 1);
    for (let y = Math.max(0, ay - 2); y <= Math.min(S - 1, by + 2); y++) {
      mask.fill(0, y * S + Math.max(0, ax - 2), y * S + Math.min(S - 1, bx + 2) + 1);
    }
    for (const p of list) {
      const x1 = Math.min(bx, Math.ceil(p[2])), y1 = Math.min(by, Math.ceil(p[3]));
      if (p[5]) {
        for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
          const xs = p[5](y);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const e = Math.min(bx + 1, Math.ceil(xs[k + 1] - 0.007));
            for (let x = Math.max(ax, Math.ceil(xs[k] - 0.007)); x < e; x++) mask[y * S + x] = 1;
          }
        }
        continue;
      }
      for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
        for (let x = Math.max(ax, Math.floor(p[0])); x <= x1; x++) {
          if (!mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 1;
        }
      }
    }
    if (holes) {
      for (const p of holes) {
        for (let y = ay; y <= by; y++) {
          for (let x = ax; x <= bx; x++) if (mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 0;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        let edge = false;
        if (ow > 0) edge = !mask[i - 1] || !mask[i + 1] || !mask[i - S] || !mask[i + S];
        if (!edge && ow > 1) {
          edge = !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * S] || !mask[i + 2 * S] ||
            !mask[i - S - 1] || !mask[i - S + 1] || !mask[i + S - 1] || !mask[i + S + 1];
        }
        cur[i] = edge ? K : dith(x, y, fn ? tone(x, y) : tone);
      }
    }
  }

  // tones
  const sph = (cx, cy, r, lo = 0, hi = 0.85) => (x, y) => {
    const nx = (x - cx) / r, ny = (y - cy) / r;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const l = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    return lo + (hi - lo) * Math.pow(clamp(1 - l, 0, 1), 1.4);
  };
  const cyl = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0);
    return lo + (hi - lo) * Math.pow(clamp(Math.abs(u - 0.32) / 0.68, 0, 1), 1.6);
  };
  const ramp = (a, b, lo, hi, vertical = true) => (x, y) => lo + (hi - lo) * clamp(((vertical ? y : x) - a) / (b - a), 0, 1);

  function line(x0, y0, x1, y1, c = K, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) px(x + k - o, y + j - o, c);
    }
  }
  function path(pts, c = K, th = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, th);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const d = Math.max(1, Math.round(r / 3));
    shape([P([[x, y - r - 2], [x + d + 1, y - d - 1], [x + r + 2, y], [x + d + 1, y + d + 1], [x, y + r + 2], [x - d - 1, y + d + 1], [x - r - 2, y], [x - d - 1, y - d - 1]])], 0, 1);
    px(x, y, K);
  }

  // draw fn as a group and ring it with a solid border so it separates from busy areas
  const keep = new Uint8Array(S * S);
  function halo(fn, c = K, r = 2) {
    keep.set(cur);
    cur.fill(0);
    fn();
    for (let i = 0; i < cur.length; i++) {
      const v = cur[i];
      if (!v) continue;
      keep[i] = v;
      if (cur[i - 1] && cur[i + 1] && cur[i - S] && cur[i + S]) continue;
      for (let j = -r; j <= r; j++) {
        for (let k = -r; k <= r; k++) {
          const n = i + j * S + k;
          if (Math.abs(j) + Math.abs(k) <= r + 1 && keep[n] && !cur[n]) keep[n] = c;
        }
      }
    }
    cur.set(keep);
  }
  function layer(fn) {
    cur.fill(0);
    fn();
    return cur.slice();
  }
  function stamp(l, dx = 0, dy = 0) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const v = l[y * S + x];
        if (v) px(x + dx, y + dy, v);
      }
    }
  }
  function flush() {
    for (let i = 0; i < cur.length; i++) out[i] = cur[i] === K ? BLACK : cur[i] === W ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const course = layer(() => {
    // island slab
    shape([E(78, 120, 69, 27), E(78, 109, 69, 27), R(9, 109, 139, 12)], (x, y) => (y % 7 === 0 ? 0.95 : 0.6 + (x > 110 ? 0.2 : 0)), 2);
    shape([E(78, 108, 69, 27)], (x, y) => (x % 5 === 0 && y % 4 === 0) || (x % 5 === 1 && y % 4 === 1) ? 1 : 0.25, 2);
    // rolling hill behind
    shape([E(54, 93, 34, 14), E(108, 90, 36, 17)], sph(92, 82, 52, 0.25, 0.8), 2, [R(0, 100, 156, 56)]);
    shape([E(108, 103, 34, 12)], (x, y) => ((x - y + 200) % 8 < 4 ? 0.3 : 0.12), 1);
    // bunker
    shape([E(52, 119, 34, 13), E(34, 114, 19, 10), E(72, 123, 21, 10)], (x, y) => rnd(x, y) > 0.88 ? 1 : 0, 2);
    for (let i = 0; i < 3; i++) path(bez([28 + i * 6, 113 + i * 6], [42 + i * 6, 109 + i * 6], [56 + i * 6, 119 + i * 5], [70 + i * 5, 116 + i * 5], 10), K);
    shape([E(108, 105, 10, 4)], 1, 0);
  });
  function ball(x, y, r, a) {
    shape([E(x, y, r, r)], sph(x, y, r + 1, 0, 0.6), 2);
    for (let i = 0; i < 4; i++) px(x + Math.cos(a + i * TAU / 4) * r * 0.45, y + Math.sin(a + i * TAU / 4) * r * 0.45, K);
  }
  function draw(t, p) {
    stamp(course);
    shape([R(106, 24, 5, 81)], (x, y) => (y % 16 < 8 ? 0.9 : 0), 1);
    shape([E(108, 22, 4, 4)], 0.1, 2);
    const top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const w = Math.sin(u * 5 - p * TAU * 3) * 5 * u;
      top.push([111 + u * 34, 27 + u * 13 + w]);
      bot.push([111 + u * 34, 55 - u * 13 + w]);
    }
    shape([P(top.concat(bot.reverse()))], (x) => {
      const u = (x - 111) / 34;
      return Math.cos(u * 5 - p * TAU * 3) > 0.2 ? 0.55 : 0.92;
    }, 2);
    shape([E(122, 41 + Math.sin(2 - p * TAU * 3) * 2, 4, 4)], 0, 1);
    if (t < 30) {
      const u = 1 - Math.pow(1 - t / 30, 1.6);
      const x = 44 + u * 62, y = 103 + Math.sin(u * Math.PI) * -3 + u * 1;
      ball(Math.round(x), Math.round(y), 8, u * 14);
    } else if (t < 34) {
      ball(108, 105 + (t - 30), 8 - (t - 30) * 1.5, 14);
    } else if (t < 42) {
      const r = 8 + (t - 34) * 2.5;
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * (1.08 + i / 5 * 0.84);
        line(108 + Math.cos(a) * r, 103 + Math.sin(a) * r * 0.8, 108 + Math.cos(a) * (r + 5), 103 + Math.sin(a) * (r + 5) * 0.8, K, 2);
      }
    } else {
      ball(44, 103, Math.min(8, (t - 41) * 1.4), 0);
    }
    for (const [x, y] of [[20, 101], [134, 112], [96, 126]]) {
      const s = Math.round(Math.sin(p * TAU * 2 + x) * 1.5);
      line(x, y, x - 3 + s, y - 7, K, 2); line(x, y, x + s, y - 9, K, 2); line(x, y, x + 4 + s, y - 6, K, 2);
    }
    if (t >= 36 && t < 46) spark(90, 60, 7 - Math.abs(41 - t));
    if (t >= 10 && t < 20) spark(34, 56, 6 - Math.abs(15 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return golf_sand_bunker_flag_mono;
},
function(){
const japanese_waraji_sandals_mono = (() => {
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const K = 2, W = 1;
  const TAU = Math.PI * 2;
  const cur = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dith = (x, y, d) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W;
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  // primitives: [x0, y0, x1, y1, hitTest]
  function P(pts) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      const yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.007 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }, y => {
      const r = [], yy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > yy) !== (b[1] > yy)) r.push((b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]);
      }
      return r.sort((m, n) => m - n);
    }];
  }
  function E(cx, cy, rx, ry = rx, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return [cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function L(x0, y0, x1, y1, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / len, 0, 1);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, r = r0 + (r1 - r0) * t + 0.3;
      return ex * ex + ey * ey <= r * r;
    }];
  }
  function R(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      const ex = Math.max(x0 + r - x, 0, x - x1 + r), ey = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5 && ex * ex + ey * ey <= r * r + r * 0.6;
    }];
  }
  function tube(pts, r0, r1 = r0) {
    const a = [], n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      a.push(L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n));
    }
    return a;
  }
  function bez(a, b, c, d, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  const spin = (pts, cx, cy, a, sy = 1) => pts.map(([x, y]) => [
    cx + (x * Math.cos(a) - y * Math.sin(a)),
    cy + (x * Math.sin(a) + y * Math.cos(a)) * sy
  ]);

  // union of primitives, inner ink outline of width ow, then tone (density or function)
  function shape(prims, tone, ow = 2, holes) {
    const list = [];
    const add = a => { if (typeof a[0] === "number") list.push(a); else a.forEach(add); };
    add(prims);
    let ax = S, ay = S, bx = 0, by = 0;
    for (const p of list) {
      ax = Math.min(ax, p[0]); ay = Math.min(ay, p[1]); bx = Math.max(bx, p[2]); by = Math.max(by, p[3]);
    }
    ax = clamp(Math.floor(ax), 0, S - 1); ay = clamp(Math.floor(ay), 0, S - 1);
    bx = clamp(Math.ceil(bx), 0, S - 1); by = clamp(Math.ceil(by), 0, S - 1);
    for (let y = Math.max(0, ay - 2); y <= Math.min(S - 1, by + 2); y++) {
      mask.fill(0, y * S + Math.max(0, ax - 2), y * S + Math.min(S - 1, bx + 2) + 1);
    }
    for (const p of list) {
      const x1 = Math.min(bx, Math.ceil(p[2])), y1 = Math.min(by, Math.ceil(p[3]));
      if (p[5]) {
        for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
          const xs = p[5](y);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const e = Math.min(bx + 1, Math.ceil(xs[k + 1] - 0.007));
            for (let x = Math.max(ax, Math.ceil(xs[k] - 0.007)); x < e; x++) mask[y * S + x] = 1;
          }
        }
        continue;
      }
      for (let y = Math.max(ay, Math.floor(p[1])); y <= y1; y++) {
        for (let x = Math.max(ax, Math.floor(p[0])); x <= x1; x++) {
          if (!mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 1;
        }
      }
    }
    if (holes) {
      for (const p of holes) {
        for (let y = ay; y <= by; y++) {
          for (let x = ax; x <= bx; x++) if (mask[y * S + x] && p[4](x, y)) mask[y * S + x] = 0;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (!mask[i]) continue;
        let edge = false;
        if (ow > 0) edge = !mask[i - 1] || !mask[i + 1] || !mask[i - S] || !mask[i + S];
        if (!edge && ow > 1) {
          edge = !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * S] || !mask[i + 2 * S] ||
            !mask[i - S - 1] || !mask[i - S + 1] || !mask[i + S - 1] || !mask[i + S + 1];
        }
        cur[i] = edge ? K : dith(x, y, fn ? tone(x, y) : tone);
      }
    }
  }

  // tones
  const sph = (cx, cy, r, lo = 0, hi = 0.85) => (x, y) => {
    const nx = (x - cx) / r, ny = (y - cy) / r;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const l = -0.5 * nx - 0.6 * ny + 0.62 * nz;
    return lo + (hi - lo) * Math.pow(clamp(1 - l, 0, 1), 1.4);
  };
  const cyl = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0);
    return lo + (hi - lo) * Math.pow(clamp(Math.abs(u - 0.32) / 0.68, 0, 1), 1.6);
  };
  const ramp = (a, b, lo, hi, vertical = true) => (x, y) => lo + (hi - lo) * clamp(((vertical ? y : x) - a) / (b - a), 0, 1);

  function line(x0, y0, x1, y1, c = K, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) px(x + k - o, y + j - o, c);
    }
  }
  function path(pts, c = K, th = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, th);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const d = Math.max(1, Math.round(r / 3));
    shape([P([[x, y - r - 2], [x + d + 1, y - d - 1], [x + r + 2, y], [x + d + 1, y + d + 1], [x, y + r + 2], [x - d - 1, y + d + 1], [x - r - 2, y], [x - d - 1, y - d - 1]])], 0, 1);
    px(x, y, K);
  }

  // draw fn as a group and ring it with a solid border so it separates from busy areas
  const keep = new Uint8Array(S * S);
  function halo(fn, c = K, r = 2) {
    keep.set(cur);
    cur.fill(0);
    fn();
    for (let i = 0; i < cur.length; i++) {
      const v = cur[i];
      if (!v) continue;
      keep[i] = v;
      if (cur[i - 1] && cur[i + 1] && cur[i - S] && cur[i + S]) continue;
      for (let j = -r; j <= r; j++) {
        for (let k = -r; k <= r; k++) {
          const n = i + j * S + k;
          if (Math.abs(j) + Math.abs(k) <= r + 1 && keep[n] && !cur[n]) keep[n] = c;
        }
      }
    }
    cur.set(keep);
  }
  function layer(fn) {
    cur.fill(0);
    fn();
    return cur.slice();
  }
  function stamp(l, dx = 0, dy = 0) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const v = l[y * S + x];
        if (v) px(x + dx, y + dy, v);
      }
    }
  }
  function flush() {
    for (let i = 0; i < cur.length; i++) out[i] = cur[i] === K ? BLACK : cur[i] === W ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  const N = 24;
  const straw = (cx, top, bot) => (x, y) => {
    const row = Math.floor((y - top) / 6);
    const v = (y - top) % 6;
    const u = x - cx + 40;
    const weave = (u + (row % 2) * 6) % 12;
    if (v === 0) return 0.95;
    if (weave === 0) return 0.9;
    const dome = Math.abs(x - cx) / 27;
    return clamp((v > 3 ? 0.38 : 0.04) + (weave > 8 ? 0.2 : 0) + dome * dome * 0.4, 0, 0.85);
  };
  function cord(pts, r) {
    shape(tube(pts, r), 0.72, 1);
    for (let i = 1; i < pts.length - 1; i += 2) {
      const [x, y] = pts[i];
      line(x - 2, y + 1, x + 1, y - 2, W);
    }
  }
  function sole(cx) {
    const top = 16, bot = 134;
    const outline = [
      ...bez([cx, top], [cx + 31, top], [cx + 33, top + 30], [cx + 27, top + 58], 10),
      ...bez([cx + 27, top + 58], [cx + 23, top + 78], [cx + 30, bot], [cx, bot], 10),
      ...bez([cx, bot], [cx - 30, bot], [cx - 23, top + 78], [cx - 27, top + 58], 10),
      ...bez([cx - 27, top + 58], [cx - 33, top + 30], [cx - 31, top], [cx, top], 10)
    ];
    const rim = [];
    for (let y = top + 9; y < bot - 6; y += 8) {
      const u = (y - top) / (bot - top);
      const w = u < 0.45 ? 27 + Math.sin(u / 0.45 * Math.PI) * 2 : 23 + Math.abs(u - 0.7) * 6;
      rim.push(E(cx - w, y, 4, 4), E(cx + w, y, 4, 4));
    }
    shape(rim, 0.3, 1);
    shape([P(outline)], straw(cx, top, bot), 2);
    path([[cx, top + 4], [cx, bot - 4]], K);
    // side loops
    for (const side of [-1, 1]) shape([E(cx + side * 26, top + 61, 6, 8)], 0.25, 2, [E(cx + side * 26, top + 61, 2.4, 3.5)]);
  }
  const soles = [layer(() => sole(42)), layer(() => sole(114))];
  function cords(cx, dy, s, p, phase) {
    const top = 16 + dy, bot = 134 + dy;
    const flutter = Math.sin(p * TAU + phase) * 4;
    const toe = [cx + s * 2, top + 27];
    cord(bez(toe, [cx - 12, top + 34], [cx - 26, top + 45 + flutter * 0.4], [cx - 25, top + 61], 12), 3);
    cord(bez(toe, [cx + 12, top + 34], [cx + 26, top + 45 - flutter * 0.4], [cx + 25, top + 61], 12), 3);
    cord(bez([cx - 24, top + 64], [cx - 6, top + 76], [cx + 6, top + 92], [cx + 14, bot - 14], 12), 2.2);
    cord(bez([cx + 24, top + 64], [cx + 6, top + 76], [cx - 6, top + 92], [cx - 14, bot - 14], 12), 2.2);
    const knot = [cx, top + 82];
    for (const side of [-1, 1]) {
      cord(bez(knot, [knot[0] + side * 9, knot[1] + 6], [knot[0] + side * (6 + flutter), knot[1] + 16], [knot[0] + side * (12 + flutter * 1.4), knot[1] + 25], 10), 2.4);
    }
    shape([E(knot[0], knot[1], 5.5, 5)], sph(knot[0], knot[1], 6, 0.2, 0.95), 2);
    shape([E(toe[0], toe[1], 5, 5)], sph(toe[0], toe[1], 6, 0.2, 0.95), 2);
  }
  function draw(t, p) {
    const a = Math.round(Math.sin(p * TAU) * 4);
    stamp(soles[0], 0, a);
    stamp(soles[1], 0, -a);
    halo(() => cords(42, a, 1, p, 0), K, 1);
    halo(() => cords(114, -a, -1, p, Math.PI), K, 1);
    for (const [x, k] of [[42, a], [114, -a]]) shape([E(x, 147, 20 + k, 2)], 0.6, 0);
    if (t >= 4 && t < 12) spark(78, 36, 6 - Math.abs(8 - t));
    if (t >= 16 && t < 22) spark(78, 112, 5 - Math.abs(19 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return japanese_waraji_sandals_mono;
},
function(){
const cortado_amber_glass_mono = (() => {
  // 珈琲と温乳が半々で重なるコルタド杯　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const half = y => 42 - (y - 62) * 0.085;
  function coaster() {
    ell(78, 133, 58, 12, 0, 1);
    ell(78, 130, 57, 11, ball(62, 126, 70, 18, 0.2, 0.75), 1);
    ell(78, 130, 46, 8, hatch(4, 1, 2, 0, 0.8), 1);
  }
  function glass(t) {
    const wave = x => 93 + Math.sin(x * 0.13 + t * TAU / 48) * 3 + Math.sin(x * 0.31 - t * TAU / 24) * 1.6;
    const body = [[36, 62], [120, 62], [114, 126], [108, 132], [94, 136], [62, 136], [48, 132], [42, 126]];
    poly(body, (x, y) => {
      const u = (x - 78) / half(y);
      const shade = Math.abs(u + 0.35);
      const w = wave(x);
      if (y > 127) return y > 130 && Math.abs(u) < 0.7 ? 0.9 - Math.abs(u + 0.3) : 0.3;
      if (y > w + 7) return clamp(0.3 - shade * 0.3 + (y > 120 ? 0.12 : 0));
      if (y > w - 5) return clamp(0.62 - (y - w) * 0.05 - shade * 0.15);
      return clamp(1.02 - shade * 0.2 - (y > w - 14 ? 0.1 : 0));
    }, 2);
    // 縦の溝
    for (const a of [-1.05, -0.62, -0.2, 0.24, 0.66, 1.08]) {
      const u = Math.sin(a);
      line(78 + u * 40, 74, 78 + u * 35, 124, 0, 1.4);
      line(78 + u * 40 + 2, 75, 78 + u * 35 + 2, 123, 1, 1.4);
    }
    line(45, 70, 50, 120, 1, 3.4);
  }
  function rim(t) {
    ell(78, 61, 42, 12, 1, 2);
    ell(78, 61, 38, 9, 0.55, 1);
    ell(78, 63, 36, 8, ball(70, 60, 50, 14, 0.75, 1.2), 1);
    const s = 1 + Math.sin(t * TAU / 24) * 0.05;
    const heart = [[78, 69], [69, 64], [65, 60], [67, 57], [72, 57], [78, 60], [84, 57], [89, 57], [91, 60], [87, 64]];
    poly(heart.map(p => [78 + (p[0] - 78) * s, 63 + (p[1] - 63) * s]), 1, 2);
    ell(55, 63, 2, 1.4, 1, 1);
    ell(101, 65, 1.5, 1, 1, 1);
  }
  const art = t => {
    bake("coaster", coaster);
    glass(t);
    rim(t);
    steam(60, 44, 26, t, 0);
    steam(80, 42, 31, t, 1);
    steam(98, 45, 24, t, 2);
    twinkle(t, 6, 47, 80, 6);
    twinkle(t, 30, 110, 62, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cortado_amber_glass_mono;
},
function(){
const woven_wall_basket_sun_mono = (() => {
  // 太陽模様に編まれた丸いアフリカ壁飾り籠　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 78, CY = 82;
  function weave(x, y) {
    const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const u = mod(a / TAU, 1);
    if (r > 54) {
      const k = mod(u * 44 + r * 0.16, 1);
      const edge = Math.abs(r - 58) / 5;
      return k < 0.14 ? 0 : k < 0.55 ? 0.95 - edge * 0.4 : 0.42 - edge * 0.2;
    }
    if (r > 51.5) return 0;
    if (r > 37) {
      // 渦巻きの帯
      const k = mod(u * 14 + (r - 37) / 13, 1);
      const stitch = mod(r, 3.6) < 1;
      if (k < 0.34) return stitch ? 0.35 : 0;
      if (k < 0.66) return stitch ? 0.3 : 0.6;
      return stitch ? 0.55 : 1;
    }
    if (r > 34.5) return 0;
    if (r > 17) {
      // 太陽の光条
      const k = Math.abs(mod(u * 12, 1) - 0.5) * 2;
      const reach = 34 - k * 17;
      if (r < reach - 1.6) return mod(r, 4) < 1 ? 0.45 : 0.98;
      if (r < reach + 0.8) return 0;
      return mod(x + y, 4) < 1 || mod(x - y, 4) < 1 ? 0 : 0.3;
    }
    if (r > 14.5) return 0;
    if (r > 8) return mod(u * 16, 1) < 0.5 ? 0.12 : 0.9;
    if (r > 6) return 0;
    return clamp(0.95 - Math.hypot(dx + 2, dy + 2) * 0.1);
  }
  function disk() {
    const ring = [];
    for (let i = 0; i <= 20; i++) ring.push([CX + Math.cos(i / 20 * TAU) * 6, 17 + Math.sin(i / 20 * TAU) * 6]);
    path(ring, 3, 0.6, 1);
    const rimPts = [];
    for (let i = 0; i < 88; i++) {
      const a = i / 88 * TAU, r = 62 + (i % 2 ? 0 : 1.2);
      rimPts.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]);
    }
    poly(rimPts, weave, 2);
  }
  const art = t => {
    bake("disk", disk);
    // 中心から外へ広がる織り目の光
    const R = (t % 48) / 48 * 80 - 6;
    for (let y = 20; y < 145; y++) {
      for (let x = 16; x < 141; x++) {
        const d = R - Math.hypot(x - CX, y - CY);
        if (d < 0 || d > 9) continue;
        const i = y * S + x;
        if (g[i] !== 1 || Math.hypot(x - CX, y - CY) > 60) continue;
        if (th(x, y) < 0.55 - Math.abs(d - 4) * 0.09) g[i] = 2;
      }
    }
    twinkle(t, 4, 56, 54, 6);
    twinkle(t, 18, 104, 66, 6);
    twinkle(t, 32, 92, 122, 6);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_wall_basket_sun_mono;
},
function(){
const vermiculite_gold_flakes_mono = (() => {
  // 金色にきらめく園芸用の蛭石ひるいし粒　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  // 蛇腹状の鉱物粒
  function flake(cx, cy, w, h, a, lum, shine) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const n = 4, top = [], bot = [];
    for (let i = 0; i <= n * 2; i++) {
      const u = -w + i * w / n, z = i % 2 ? 1.8 : 0;
      top.push(P(u, -h - z + (i === 0 || i === n * 2 ? 2 : 0)));
      bot.push(P(u, h - z + 1.8 - (i === 0 || i === n * 2 ? 2 : 0)));
    }
    poly(top.concat(bot.reverse()), (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      if (mod(u + w, w / n * 2) < 1.5) return 0;
      const fold = mod(u + w, w / n * 2) < w / n ? 0.22 : -0.12;
      if (v < -h * 0.35) return clamp(lum + fold + 0.38 + shine);
      return clamp(lum + fold - v / h * 0.18 + shine);
    }, 2);
  }
  const PILE = [
    [78, 46, 9, 6, -0.2, 0.55], [68, 58, 11, 6, 0.5, 0.35], [89, 57, 11, 7, -0.6, 0.7], [78, 68, 12, 7, 0.1, 0.5],
    [56, 72, 11, 7, -0.4, 0.65], [100, 72, 11, 6, 0.45, 0.3], [66, 82, 12, 7, 0.6, 0.45], [90, 82, 12, 7, -0.35, 0.6],
    [44, 89, 11, 6, 0.3, 0.4], [112, 88, 11, 7, -0.55, 0.55], [77, 93, 13, 7, -0.05, 0.75], [54, 98, 12, 7, -0.7, 0.55],
    [101, 99, 12, 7, 0.55, 0.42], [33, 106, 11, 7, -0.25, 0.62], [123, 105, 11, 6, 0.35, 0.65], [66, 108, 13, 7, 0.35, 0.3],
    [89, 109, 13, 7, -0.45, 0.62], [45, 115, 12, 7, 0.55, 0.45], [111, 116, 12, 7, -0.2, 0.3], [78, 121, 13, 8, 0.15, 0.5],
    [26, 122, 11, 6, 0.4, 0.35], [131, 121, 10, 6, -0.45, 0.45], [57, 126, 12, 7, -0.15, 0.7], [99, 127, 13, 7, 0.4, 0.68],
    [38, 130, 12, 7, -0.55, 0.3], [119, 130, 11, 7, 0.15, 0.55], [72, 134, 12, 6, -0.4, 0.38], [90, 135, 11, 6, 0.1, 0.45]
  ];
  function mound() {
    ell(78, 137, 62, 6, hatch(3, 1, 1, 0, 0.35), 0);
    for (const f of PILE) flake(...f, 0);
  }
  const art = t => {
    bake("mound", mound);
    const lit = Math.floor(t / 6);
    for (const k of [[2, 10], [16, 24], [7, 19], [22, 4], [27, 12], [13, 8], [10, 26], [20, 1]][lit]) flake(...PILE[k], 0.3);
    // 舞い上がる薄片
    for (const [x, y, p] of [[34, 52, 0], [122, 46, 2.2], [104, 30, 4.1]]) {
      const b = Math.sin(t * TAU / 48 + p);
      flake(x, y + b * 4, 5 + Math.abs(Math.cos(t * TAU / 24 + p)) * 2, 3, b * 0.6 + p, 0.65, 0);
    }
    twinkle(t, 0, 78, 44, 8);
    twinkle(t, 8, 45, 86, 7);
    twinkle(t, 15, 112, 84, 7);
    twinkle(t, 23, 76, 92, 8);
    twinkle(t, 31, 34, 103, 6);
    twinkle(t, 38, 101, 122, 7);
    twinkle(t, 42, 123, 45, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vermiculite_gold_flakes_mono;
},
function(){
const yangqin_butterfly_harp_mono = (() => {
  // 蝶の形をした中国の打弦楽器ヤンチン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function box() {
    for (const x of [28, 118]) {
      poly([[x, 126], [x + 12, 126], [x + 9, 134], [x + 11, 142], [x + 1, 142], [x + 3, 134]], cyl(x, x + 12, 0, 0.8), 2);
    }
    poly([[12, 108], [144, 108], [140, 128], [16, 128]], (x, y) => {
      const grain = Math.sin(x * 0.11 + Math.sin(y * 0.7) * 2 + y * 0.5);
      return grain > 0.75 ? 0.05 : 0.34 - (y - 108) * 0.008;
    }, 2);
    line(14, 111, 142, 111, 1, 1.4);
    line(18, 124, 138, 124, 1, 1);
    for (let x = 30; x <= 126; x += 24) poly([[x, 114], [x + 5, 118], [x, 122], [x - 5, 118]], 1, 1);
    poly([[40, 60], [116, 60], [144, 107], [12, 107]], (x, y) => {
      const grain = Math.sin(y * 0.9 + Math.sin(x * 0.09) * 2.4);
      return grain > 0.82 ? 0.3 : 0.86 - (x - 20) * 0.0022;
    }, 2);
    poly([[42, 63], [114, 63], [139, 104], [17, 104]], () => -1, 0);
    // 弦
    for (let y = 66; y <= 102; y += 4) {
      const h = 33 + (y - 60) * 0.58;
      line(78 - h, y, 78 + h, y, 0, 1);
    }
    // 二列の駒
    for (let i = 0; i < 8; i++) {
      const y = 68 + i * 4.6;
      for (const x of [60 - i * 2.4, 98 + i * 1.8]) ell(x, y, 2.6, 2, 0.1, 1);
    }
    for (const x of [43, 118]) { ell(x, 95, 6, 4, 0, 1); ell(x, 95, 3.6, 2.2, hatch(3, 1, 1, 0, 1), 0); }
  }
  function beater(t, at, side) {
    const s = mod(t - at, 24);
    const lift = s < 3 ? s * 5 : s < 18 ? 15 + Math.sin((s - 3) / 15 * Math.PI) * 6 : (23 - s) * 3;
    const hx = 78 + side * 17, hy = 80 - lift;
    const tx = 78 + side * 58, ty = 30 - lift * 0.45;
    path([[tx, ty], [(tx + hx) / 2 + side * 3, (ty + hy) / 2 - 4], [hx, hy]], 3.6, 0.8, 2, 2);
    line(tx, ty, tx - side * 10, ty + 9, 0.25, 5, 1);
    ell(hx - side * 2, hy + 1, 5, 3.4, 0, 1, side * 0.6);
    line(hx - side * 5, hy, hx, hy - 1, 1, 1);
  }
  function ring(t, at, x, y) {
    const s = mod(t - at - 1, 24);
    if (s > 7) return;
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.2, r0 = 6 + s * 1.6, r1 = r0 + 7 - s * 0.6;
      line(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.6, x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.6, 1, 2, 1);
    }
    spark(x, y, 6 - s * 0.7);
  }
  function note(x, y) {
    line(x + 3, y, x + 3, y - 12, 1, 2, 1);
    path([[x + 3, y - 12], [x + 8, y - 9], [x + 8, y - 6]], 2, 1, 1);
    ell(x, y, 3.6, 2.8, 1, 2, -0.3);
  }
  const art = t => {
    bake("box", box);
    ring(t, 0, 61, 82);
    ring(t, 12, 95, 82);
    beater(t, 0, -1);
    beater(t, 12, 1);
    note(62 + Math.sin(t * TAU / 24) * 3, 44 - (t % 24));
    note(90 - Math.sin(t * TAU / 24) * 3, 48 - ((t + 12) % 24));
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return yangqin_butterfly_harp_mono;
},
function(){
const dice_cup_leather_mono = (() => {
  // サイコロを振る革張りのダイスカップ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function cup(a, dx, dy) {
    const R = p => turn(p, 56, 122, a).map(q => [q[0] + dx, q[1] + dy]);
    const body = R([[26, 36], [86, 36], [82, 118], [74, 124], [56, 127], [38, 124], [30, 118]]);
    const c = Math.cos(a), s = Math.sin(a);
    const local = (x, y) => {
      const px = x - dx - 56, py = y - dy - 122;
      return [56 + px * c + py * s, 122 - px * s + py * c];
    };
    poly(body, (x, y) => {
      const [u, v] = local(x, y);
      const lum = cyl(26, 86, 0.08, 0.72)(u, v);
      const bend = Math.pow((u - 56) / 30, 2) * -5;
      const vv = v - bend;
      if ((vv > 50 && vv < 52.5) || (vv > 103 && vv < 105.5)) return 0;
      if ((vv > 46 && vv < 48.5) || (vv > 55.5 && vv < 58) || (vv > 99 && vv < 101.5) || (vv > 108 && vv < 110.5)) {
        return mod(u, 7) < 4 ? 1 : 0;
      }
      if (hash(Math.round(u / 2), Math.round(v / 2)) > 0.9) return lum - 0.25;
      return lum;
    }, 2);
    const mouth = [], inner = [];
    for (let i = 0; i < 28; i++) {
      const k = i / 28 * TAU;
      mouth.push([56 + Math.cos(k) * 31, 36 + Math.sin(k) * 10]);
      inner.push([56 + Math.cos(k) * 25, 36 + Math.sin(k) * 7]);
    }
    poly(R(mouth), 0.78, 2);
    poly(R(inner), (x, y) => (local(x, y)[1] > 38 ? 0.25 : 0), 1);
  }
  function die(cx, cy, r, a, pips) {
    const c = Math.cos(a), s = Math.sin(a), h = r * 1.05;
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const T = P(0, -h), TL = P(-r, -h * 0.55), TR = P(r, -h * 0.55), M = P(0, -h * 0.1);
    const BL = P(-r, h * 0.55), BR = P(r, h * 0.55), B = P(0, h);
    poly([T, TR, BR, B, BL, TL], 1, 2);
    poly([TL, M, B, BL], 0.82, 1);
    poly([M, TR, BR, B], 0.52, 1);
    const pip = (u, v, rx, ry) => { const q = P(u, v); ell(q[0], q[1], rx, ry, 0, 0); };
    if (pips) {
      pip(0, -h * 0.55, r * 0.22, r * 0.14);
      pip(-r * 0.75, -h * 0.12, 2, 2.4); pip(-r * 0.28, h * 0.54, 2, 2.4);
      pip(r * 0.28, h * 0.12, 2, 2.4); pip(r * 0.52, h * 0.26, 2, 2.4); pip(r * 0.76, h * 0.4, 2, 2.4);
    } else {
      pip(-r * 0.35, -h * 0.63, 2.4, 1.7); pip(r * 0.35, -h * 0.47, 2.4, 1.7);
      pip(-r * 0.5, h * 0.2, 2.4, 2.8);
      pip(r * 0.25, h * 0.45, 2, 2.4); pip(r * 0.52, h * 0.22, 2, 2.4); pip(r * 0.78, h * 0, 2, 2.4);
    }
    line(TL[0], TL[1], M[0], M[1], 0, 1);
  }
  const art = t => {
    const w = t * TAU / 12;
    const power = t < 30 ? Math.sin(t / 30 * Math.PI) : 0;
    const a = Math.sin(w) * 0.2 * power;
    ell(60, 134, 40, 6, hatch(3, 1, 1, 0, 0.4), 0);
    const hop1 = Math.abs(Math.sin(t * TAU / 24)) * 15;
    const hop2 = Math.abs(Math.sin(t * TAU / 24 + 1.5)) * 11;
    ell(104, 137, 13 - hop1 * 0.3, 3.5, 0.15, 0);
    ell(131, 129, 11 - hop2 * 0.3, 3, 0.15, 0);
    cup(a, Math.sin(w) * 5 * power, -Math.abs(Math.cos(w)) * 3 * power);
    die(129, 108 - hop2, 13, -Math.sin(t * TAU / 24 + 1.5) * 0.22, false);
    die(103, 114 - hop1, 16, Math.sin(t * TAU / 24) * 0.25, true);
    if (power > 0.25) {
      const d = (t % 6) * 0.8;
      path(bez([16 - d, 44], [11 - d, 56], [11 - d, 64], [14 - d, 76], 8), 3, 1, 2);
      path(bez([101 + d, 36], [108 + d, 48], [108 + d, 56], [103 + d, 68], 8), 3, 1, 2);
    }
    twinkle(t, 34, 40, 66, 7);
    twinkle(t, 40, 112, 92, 6);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dice_cup_leather_mono;
}
]);
