window.pixelBatch("7561-mono",[
function(){
const pedestrian_underpass_arch_mono = (() => {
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
  const arch = (cx, top, hw, bottom) => [E(cx, top + hw, hw, hw), R(cx - hw, top + hw, hw * 2 + 1, bottom - top - hw)];
  const tiles = (x, y) => {
    const row = Math.floor(y / 9);
    if (y % 9 === 0 || (x + (row % 2) * 7) % 14 === 0) return 0.85;
    return rnd(Math.floor((x + (row % 2) * 7) / 14), row) > 0.65 ? 0.16 : 0;
  };
  const base = layer(() => {
    shape([R(8, 132, 140, 14, 2)], (x, y) => (x % 23 === 0 || y === 138) ? 0.9 : 0.3, 2);
    shape([R(15, 41, 126, 93)], tiles, 2);
    shape([R(10, 30, 136, 13, 3)], (x, y) => y < 35 ? 0.2 : 0.65, 2);
    line(14, 33, 141, 33, W);
    shape(arch(78, 48, 38, 134), 0.15, 2);
    for (let a = 0; a <= 8; a++) {
      const t = Math.PI + a / 8 * Math.PI;
      line(78 + Math.cos(t) * 30, 86 + Math.sin(t) * 30, 78 + Math.cos(t) * 37, 86 + Math.sin(t) * 37, K);
    }
    shape(arch(78, 56, 30, 134), (x, y) => 0.95 - Math.max(0, y - 90) / 120, 2);
    for (let i = 0; i < 6; i++) {
      const y = 98 + i * 6, hw = 16 + i * 2.6;
      shape([R(Math.round(78 - hw), y, Math.round(hw * 2), 7)], (a, b) => b < y + 3 ? 0.05 : 0.6, 1);
    }
    shape([R(76, 18, 5, 14)], cyl(76, 81, 0, 0.8), 1);
  });
  const rails = layer(() => {
    for (const s of [-1, 1]) {
      shape([L(78 + s * 19, 92, 78 + s * 36, 126, 3.5), L(78 + s * 36, 126, 78 + s * 36, 138, 3.5), L(78 + s * 20, 94, 78 + s * 20, 106, 2)], 0.6, 1);
      line(78 + s * 19, 91, 78 + s * 34, 122, W);
    }
  });
  function lamp(x, y, r, k) {
    shape([E(x, y, r, r)], (a, b) => Math.hypot(a - x + 2, b - y + 2) < r * (0.55 + 0.3 * k) ? 0 : 0.35, 2);
  }
  function draw(t, p) {
    stamp(base);
    const k = 0.5 + 0.5 * Math.sin(p * TAU);
    for (let i = 0; i < 6; i++) {
      const y = 98 + i * 6, hw = 16 + i * 2.6;
      if (k * 6 > i) line(78 - hw * 0.55, y + 1, 78 + hw * 0.55, y + 1, W);
    }
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i / 6 * 0.84);
      const r0 = 11, r1 = 15 + 7 * k;
      line(78 + Math.cos(a) * r0, 69 + Math.sin(a) * r0, 78 + Math.cos(a) * r1, 69 + Math.sin(a) * r1, W, i % 2 ? 1 : 2);
    }
    shape([E(78, 66, 11, 6)], 0, 2);
    shape([R(70, 58, 17, 6, 2)], 0.45, 1);
    stamp(rails);
    lamp(78, 22, 9, k);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      if (Math.sin(a) > 0.8) continue;
      shape([L(78 + Math.cos(a) * 12, 22 + Math.sin(a) * 12, 78 + Math.cos(a) * (14 + 2 * k), 22 + Math.sin(a) * (14 + 2 * k), 1.6)], 1, 0);
    }
    lamp(27, 62, 7, k);
    lamp(129, 62, 7, k);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return pedestrian_underpass_arch_mono;
},
function(){
const karst_limestone_pavement_mono = (() => {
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
  const blocks = [
    [[36, 48], [60, 46], [64, 62], [54, 68], [31, 65]],
    [[65, 46], [92, 49], [88, 63], [69, 61]],
    [[97, 49], [122, 50], [128, 66], [106, 70], [93, 63]],
    [[29, 71], [52, 73], [57, 88], [43, 94], [21, 89]],
    [[58, 70], [69, 66], [88, 69], [93, 85], [79, 93], [62, 87]],
    [[96, 72], [129, 71], [135, 86], [114, 93], [99, 87]],
    [[19, 95], [41, 99], [49, 92], [57, 94], [54, 111], [14, 109]],
    [[61, 93], [78, 98], [92, 91], [99, 111], [59, 112]],
    [[97, 92], [113, 98], [138, 91], [143, 108], [104, 112]]
  ];
  const base = layer(() => {
    shape([P([[31, 43], [126, 45], [149, 112], [8, 112]])], 0.97, 2);
    shape([P([[8, 112], [149, 112], [146, 130], [128, 141], [94, 137], [62, 143], [28, 138], [11, 128]])], (x, y) => {
      const strata = (y + Math.round(Math.sin(x / 9) * 2)) % 8 === 0;
      return strata ? 0.95 : 0.3 + (y - 112) / 55 + (x % 27 < 3 ? 0.35 : 0);
    }, 2);
    blocks.forEach((b, i) => {
      shape([P(b)], (x, y) => {
        const r = rnd(x, y);
        return r > 0.96 ? 1 : (x + y * 2) % 13 === 0 && rnd(i, x >> 3) > 0.6 ? 0.55 : 0;
      }, 1);
      const low = b.filter(q => q[1] > b.reduce((s, v) => s + v[1], 0) / b.length);
      low.sort((u, v) => u[0] - v[0]);
      for (let k = 1; k < low.length; k++) {
        for (let d = 2; d <= 4; d++) line(low[k - 1][0] + 1, low[k - 1][1] - d, low[k][0] - 1, low[k][1] - d, d === 4 ? W : K);
      }
    });
    for (const [x, y] of [[46, 56], [106, 57], [78, 79], [118, 101]]) {
      shape([E(x, y, 6, 3)], 0.55, 1);
      line(x - 4, y - 1, x + 3, y - 1, K);
    }
  });
  function frond(x, y, ang, len, p, phase) {
    const a = ang + Math.sin(p * TAU + phase) * 0.16;
    const bend = ang < -Math.PI / 2 ? -1 : 1;
    const end = [x + Math.cos(a) * len, y + Math.sin(a) * len];
    const pts = bez([x, y], [x + Math.cos(a - bend * 0.3) * len * 0.4, y + Math.sin(a - bend * 0.3) * len * 0.4], [x + Math.cos(a) * len * 0.8, y + Math.sin(a) * len * 0.8 - 4], [end[0] + bend * 3, end[1] + 2], 12);
    halo(() => {
      for (let i = 2; i < 12; i += 3) {
        const [ax, ay] = pts[i];
        const s = 9.5 * (1 - i / 22);
        for (const side of [-1, 1]) {
          const la = a + side * 1.05;
          shape([E(ax + Math.cos(la) * s, ay + Math.sin(la) * s, s, s * 0.46, la)], side < 0 ? 0.45 : 0.85, 1);
          line(ax, ay, ax + Math.cos(la) * s * 1.4, ay + Math.sin(la) * s * 1.4, W);
        }
      }
      shape([E(pts[12][0], pts[12][1], 5, 2.8, a)], 0.45, 1);
      path(pts, K, 2);
    }, W, 2);
  }
  function draw(t, p) {
    stamp(base);
    frond(61, 67, -1.95, 46, p, 0);
    frond(63, 68, -1.05, 36, p, 1.4);
    frond(94, 90, -0.8, 40, p, 2.6);
    frond(55, 93, -2.55, 36, p, 4.4);
    shape([E(62, 68, 6, 3), E(94, 91, 6, 3), E(55, 93, 5, 3)], 0.8, 1);
    if (t >= 6 && t < 16) spark(116, 58, 6 - Math.abs(11 - t));
    if (t >= 22 && t < 30) spark(34, 104, 5 - Math.abs(26 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return karst_limestone_pavement_mono;
},
function(){
const bg_music_box_workshop_mono = (() => {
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
  function gear(cx, cy, r, teeth, a, spokes, tone) {
    const pts = [];
    for (let i = 0; i < teeth; i++) {
      for (const [o, rr] of [[0, r - 5], [0.12, r], [0.42, r], [0.55, r - 5]]) {
        const q = a + (i + o) * TAU / teeth;
        pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]);
      }
    }
    shape([P(pts)], tone, 2);
    shape([E(cx, cy, r - 8, r - 8)], 0.75, 2);
    for (let i = 0; i < spokes; i++) {
      const q = a + i * TAU / spokes;
      shape([L(cx, cy, cx + Math.cos(q) * (r - 8), cy + Math.sin(q) * (r - 8), 3)], 0, 1);
    }
    shape([E(cx, cy, 6, 6)], sph(cx, cy, 7, 0, 0.8), 2);
  }
  function box(x, y, w, h, kind) {
    const tone = kind === 0 ? (a, b) => ((a + b) % 6 < 3 ? 0.8 : 0.15) : kind === 1 ? (a, b) => (a % 6 < 2 && b % 6 < 2 ? 1 : 0.05) : kind === 2 ? 0.55 : (a) => (a % 5 < 2 ? 0.75 : 0.1);
    shape([R(x, y, w, h, 1)], tone, 2);
    shape([R(x - 1, y, w + 2, 6, 2)], 0.08, 2);
    shape([R(x + (w >> 1) - 3, y + 4, 6, 6, 1)], 0, 1);
    px(x + (w >> 1), y + 6, K);
  }
  const wall = layer(() => {
    shape([R(10, 10, 136, 136, 8)], (x, y) => (x % 17 === 0 ? 1 : 0.68 + ((x + y * 3) % 23 === 0 ? 0.25 : 0) - Math.max(0, 1 - Math.hypot(x - 44, y - 48) / 56) * 0.4), 3);
    shape([E(43, 40, 22, 22), R(21, 40, 45, 38)], 0.45, 2);
    shape([E(43, 40, 17, 17), R(26, 40, 35, 33)], (x, y) => (x - y + 200) % 19 < 4 ? 0.2 : 0, 2);
    shape([R(41, 23, 4, 50), R(26, 46, 35, 4)], 0.45, 1);
    shape([R(19, 75, 50, 6, 2)], 0.15, 2);
  });
  const front = layer(() => {
    shape([R(13, 113, 130, 8, 2)], (x, y) => y < 116 ? 0.1 : 0.5, 2);
    box(20, 91, 26, 22, 0);
    box(50, 97, 23, 16, 1);
    box(77, 88, 28, 25, 2);
    box(109, 94, 26, 19, 3);
    box(24, 126, 34, 14, 3);
    box(64, 124, 28, 16, 0);
    box(98, 128, 36, 12, 1);
    shape([R(13, 139, 130, 6, 1)], 0.35, 2);
    shape([E(91, 85, 7, 4)], 0.1, 2);
    shape([L(91, 81, 91, 74, 2)], 0.3, 1);
    shape([E(91, 72, 5, 5)], sph(91, 72, 6, 0, 0.8), 2);
  });
  function note(x, y) {
    shape([E(x, y, 5, 4, -0.4), R(x + 2, y - 16, 4, 17), L(x + 4, y - 15, x + 10, y - 9, 2)], 0, 2);
  }
  function draw(t, p) {
    stamp(wall);
    halo(() => gear(104, 46, 32, 12, p * TAU / 6, 6, (x, y) => Math.max(0, (x - 104 + y - 46) / 110)), K, 2);
    halo(() => gear(72, 70, 16, 8, -p * TAU / 4 + 0.2, 4, 0.12), K, 2);
    stamp(front);
    for (let i = 0; i < 3; i++) {
      const u = (p + i / 3) % 1;
      if (u > 0.06 && u < 0.94) {
        halo(() => note(Math.round([34, 59, 120][i] + Math.sin(u * TAU) * 5), Math.round(88 - u * 52)), K, 2);
      }
    }
    if (t >= 10 && t < 20) spark(36, 33, 6 - Math.abs(15 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return bg_music_box_workshop_mono;
},
function(){
const ui_game_pet_whistle_mono = (() => {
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
  const base = layer(() => {
    shape([E(78, 80, 67, 66)], sph(60, 62, 92, 0.15, 0.85), 3);
    shape([E(78, 78, 59, 58)], 0.2, 2);
    shape([E(78, 78, 53, 52)], (x, y) => {
      const g = Math.floor((Math.atan2(y - 80, x - 78) / TAU + 1) * 20) % 2;
      const d = Math.hypot(x - 78, y - 78) / 53;
      return d > 0.86 ? 0.55 : g ? 0.5 : 0.25;
    }, 2);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      shape([E(78 + Math.cos(a) * 63, 79 + Math.sin(a) * 62, 2.2, 2.2)], 0, 1);
    }
  });
  function paw(x, y, s) {
    if (s < 0.55) return;
    shape([E(x, y + 5 * s, 9 * s, 7.5 * s)], 0, 2);
    for (const [dx, dy] of [[-11, -5], [-4, -11], [5, -11], [12, -5]]) shape([E(x + dx * s, y + dy * s, 3.8 * s, 4.6 * s)], 0, 2);
    shape([E(x, y + 6 * s, 4 * s, 3 * s)], 0.45, 0);
  }
  function note(x, y, s) {
    if (s < 0.55) return;
    shape([E(x - 6 * s, y + 8 * s, 5 * s, 4 * s), E(x + 9 * s, y + 5 * s, 5 * s, 4 * s), L(x - 2 * s, y + 7 * s, x - 2 * s, y - 10 * s, 2 * s), L(x + 13 * s, y + 4 * s, x + 13 * s, y - 13 * s, 2 * s), L(x - 2 * s, y - 10 * s, x + 13 * s, y - 13 * s, 3 * s)], 0, 2);
  }
  function draw(t, p) {
    stamp(base);
    const a = Math.sin(p * TAU * 2) * 0.11 - 0.3;
    const q = pts => spin(pts, 72, 92, a);
    const c = q([[-8, 3]])[0];
    halo(() => {
    shape([P(q([[-6, -18], [44, -18], [46, -4], [4, 1]])), E(c[0], c[1], 23, 23)], (x, y) => {
      const d = (x - c[0]) * 0.5 + (y - c[1]) * 0.8;
      return d > 12 ? 0.65 : d > 3 ? 0.3 : d > -12 ? 0.08 : 0;
    }, 2);
    shape([E(c[0], c[1], 11, 11)], sph(c[0] + 2, c[1] + 2, 16, 0.1, 0.9), 2);
    shape([E(c[0] - 3, c[1] - 3, 3, 2, -0.6)], 0, 0);
    shape([P(q([[8, -18], [24, -18], [22, -12], [10, -12]]))], 1, 1);
    shape([P(q([[38, -18], [44, -18], [46, -4], [39, -3]]))], 0.45, 1);
    const ring = q([[-28, -8]])[0];
    shape([E(ring[0], ring[1], 9, 9)], 0.1, 2, [E(ring[0], ring[1], 4, 4)]);
    }, K, 3);
    const pop = u => u < 0.2 ? u / 0.2 * 1.2 : u < 0.3 ? 1.2 - (u - 0.2) * 2 : u < 0.82 ? 1 : 1 - (u - 0.82) / 0.18;
    const u1 = (p + 0.3) % 1, u2 = (p + 0.8) % 1;
    halo(() => paw(Math.round(52 - u1 * 4), Math.round(54 - u1 * 9), pop(u1)), K, 3);
    halo(() => note(Math.round(100 + u2 * 3), Math.round(52 - u2 * 9), pop(u2)), K, 3);
    for (let i = 0; i < 3; i++) {
      const g = (p * 3 + i / 3) % 1;
      const ang = -0.75 + i * 0.45;
      const r0 = 6 + g * 8;
      line(114 + Math.cos(ang) * r0, 76 + Math.sin(ang) * r0, 114 + Math.cos(ang) * (r0 + 5), 76 + Math.sin(ang) * (r0 + 5), W, 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return ui_game_pet_whistle_mono;
},
function(){
const snow_groomer_tracks_mono = (() => {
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
    // snow bed
    shape([P([[10, 132], [28, 128], [70, 131], [120, 127], [146, 133], [146, 144], [120, 148], [40, 147], [10, 142]])], (x, y) => y > 136 && (x - y + t * 2 + 480) % 8 < 2 && x > 60 ? 0.6 : y > 142 ? 0.3 : 0, 2);
    // tiller behind
    shape([L(108, 112, 130, 118, 4)], 0.7, 2);
    shape([R(119, 112, 25, 14, 5)], cyl(119, 144, 0.1, 0.8), 2);
    for (let x = 123; x < 142; x += 5) line(x + (t % 5) - 1, 114, x + (t % 5) - 3, 123, K);
    shape([R(118, 124, 27, 8, 2)], (x) => (x + t) % 4 < 2 ? 0.9 : 0.1, 1);
    // body deck
    shape([P([[36, 80], [118, 80], [126, 90], [126, 106], [34, 106]])], (x, y) => y < 85 ? 0.3 : 0.78, 2);
    line(40, 87, 122, 87, W);
    for (let x = 98; x < 118; x += 4) line(x, 91, x, 101, W);
    // cab
    shape([P([[42, 81], [47, 37], [96, 37], [102, 81]])], 0.75, 2);
    shape([P([[50, 72], [53, 45], [72, 45], [72, 72]])], (x, y) => ((x + y) % 24 < 5 ? 0 : 0.28 - (y - 45) / 200), 2);
    shape([P([[77, 45], [91, 45], [95, 72], [77, 72]])], (x, y) => ((x + y) % 24 < 5 ? 0 : 0.4), 2);
    line(54, 70, 64, 57, K);
    shape([R(42, 31, 61, 9, 3)], 0.4, 2);
    shape([R(108, 56, 8, 26, 2)], cyl(108, 116, 0.2, 0.95), 2);
    for (let i = 0; i < 3; i++) {
      const u = (p + i / 3) % 1;
      const r = 2 + u * 3.5;
      shape([E(114 + u * 14, 49 - u * 24, r, r)], u * 0.3, 1);
    }
    // beacon
    const a = p * TAU;
    const c = Math.cos(a);
    shape([E(72, 25, 8, 9), R(64, 25, 17, 6)], (x) => Math.abs(x - 72 - c * 6) < 3 ? 0 : 0.55, 2);
    for (const s of [-1, 1]) {
      const k = Math.max(0, s * Math.sin(a));
      for (const dy of [-7, 0, 7]) if (k > 0.2) line(72 + s * 12, 24 + dy * 0.5, 72 + s * (14 + 14 * k), 24 + dy * (0.6 + k * 0.5), K, 2);
    }
    if (c > 0.7) spark(72, 24, 6);
    // track
    shape([R(28, 98, 98, 36, 18)], 0.95, 2);
    for (let i = 0; i < 26; i++) {
      const x = 46 + ((i * 8 - t) % 64 + 64) % 64;
      if (i < 8) {
        line(x, 99, x, 103, W, 2);
        line(110 - (x - 46), 129, 110 - (x - 46), 132, W, 2);
      }
    }
    for (let i = 0; i < 4; i++) {
      const off = ((i + (t % 8) / 8) / 4);
      for (const [cx, start] of [[46, Math.PI / 2], [108, -Math.PI / 2]]) {
        const q = start + off * Math.PI;
        line(cx + Math.cos(q) * 12, 116 + Math.sin(q) * 12, cx + Math.cos(q) * 16, 116 + Math.sin(q) * 16, W, 2);
      }
    }
    for (const [x, r] of [[46, 11], [69, 9], [88, 9], [108, 11]]) {
      shape([E(x, 116, r, r)], sph(x, 116, r + 1, 0, 0.75), 2);
      for (let k = 0; k < 3; k++) {
        const q = p * TAU + k * TAU / 3;
        line(x, 116, x + Math.cos(q) * (r - 3), 116 + Math.sin(q) * (r - 3), K);
      }
      shape([E(x, 116, 3, 3)], 1, 0);
    }
    // front blade
    shape([L(37, 108, 26, 114, 4)], 0.6, 2);
    const blade = bez([26, 90], [16, 100], [16, 120], [25, 131], 10);
    shape(tube(blade, 7), (x, y) => (x < 19 ? 0.05 : 0.45), 2);
    line(25, 90, 23, 128, K);
    for (let i = 0; i < 5; i++) {
      const u = (p * 2 + i / 5) % 1;
      shape([E(21 + i * 2 - u * 5, 131 - Math.sin(u * Math.PI) * (6 + i), 3, 2.5)], 0, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return snow_groomer_tracks_mono;
},
function(){
const japanese_indigo_dye_house_mono = (() => {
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
  const base = layer(() => {
    shape([R(10, 134, 136, 12, 3)], (x, y) => (y === 139 || (x + (y > 139 ? 9 : 0)) % 19 === 0) ? 0.95 : 0.28, 2);
    // walls
    shape([R(16, 62, 72, 73)], (x) => x % 9 === 0 ? 0.2 : 0.86, 2);
    shape([R(16, 62, 72, 7)], 0.3, 1);
    shape([R(27, 79, 50, 56)], 0.97, 2);
    shape([R(33, 112, 38, 6, 2)], 0.3, 1);
    shape([E(52, 124, 18, 9), R(34, 124, 37, 10)], cyl(34, 70, 0.1, 0.85), 2);
    shape([E(52, 123, 14, 5)], 0.85, 1);
    line(36, 130, 68, 130, K);
    // tiled roof
    shape([P([[10, 64], [21, 32], [85, 32], [96, 64]])], (x, y) => {
      const u = ((x - 52) * 64 / (y + 4) + 52 + 800) % 9;
      return u < 3 ? 0.95 : u < 5 ? 0.15 : 0.6;
    }, 2);
    for (let x = 13; x < 96; x += 9) shape([E(x + 1, 64, 4, 4)], sph(x + 1, 64, 5, 0.1, 0.9), 1);
    shape([R(17, 25, 70, 9, 3)], (x, y) => y < 29 ? 0.1 : 0.6, 2);
    shape([E(19, 28, 5, 6), E(85, 28, 5, 6)], 0.75, 2);
    // drying frame
    shape([R(95, 22, 5, 113), R(139, 22, 5, 113)], 0.3, 1);
    shape([R(91, 20, 56, 6, 2)], 0.15, 2);
  });
  function cloth(x0, w, top, len, p, phase, tone, crest) {
    const L1 = [], R1 = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const dx = Math.sin(p * TAU - u * 3.4 + phase) * 4.5 * u;
      L1.push([x0 + dx, top + len * u]);
      R1.push([x0 + w + dx, top + len * u]);
    }
    shape([P(L1.concat(R1.slice().reverse()))], (x, y) => {
      const u = clamp((y - top) / len, 0, 1);
      const dx = Math.sin(p * TAU - u * 3.4 + phase) * 4.5 * u;
      const v = x - x0 - dx;
      const fold = Math.cos(p * TAU - u * 3.4 + phase) > 0.4 ? -0.18 : 0;
      const motif = crest(v, y - top);
      return motif !== null ? motif : tone + fold + (v > w - 4 ? 0.15 : 0);
    }, 2);
  }
  function draw(t, p) {
    stamp(base);
    cloth(101, 11, 24, 96, p, 0, 0.82, (v, y) => (y % 22 < 9 && Math.abs(v - 6) + Math.abs(y % 22 - 4) < 4.5) ? 0 : null);
    cloth(115, 11, 24, 108, p, 1.3, 0.62, (v, y) => ((v + y) % 14 < 2 && y > 8) ? 0.05 : null);
    cloth(129, 11, 24, 88, p, 2.6, 0.9, (v, y) => (y % 12 < 2 && y > 6) ? 0.1 : null);
    // noren
    for (let i = 0; i < 3; i++) {
      cloth(27 + i * 17, 16, 79, 28, p, i * 0.9 + 1, 0.75, (v, y) => {
        const d = Math.hypot(v - 8 + (i - 1) * 17, y - 14);
        return (d > 8 && d < 11.5) || d < 3.5 ? 0 : null;
      });
    }
    shape([R(24, 76, 56, 5, 2)], 0.1, 1);
    if (t >= 8 && t < 18) spark(90, 14, 6 - Math.abs(13 - t));
    if (t >= 24 && t < 32) spark(136, 126, 5 - Math.abs(28 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return japanese_indigo_dye_house_mono;
},
function(){
const origami_crane_talisman_fan_mono = (() => {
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
  const cx = 78, cy = 114;
  const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  function sector(a0, a1, r0, r1) {
    const pts = [];
    for (let i = 0; i <= 26; i++) pts.push(at(a0 + (a1 - a0) * i / 26, r1));
    for (let i = 26; i >= 0; i--) pts.push(at(a0 + (a1 - a0) * i / 26, r0));
    return P(pts);
  }
  function cloud(x, y, s) {
    shape([E(x, y, 7 * s, 5 * s), E(x + 7 * s, y + 2 * s, 5 * s, 4 * s), E(x - 7 * s, y + 2 * s, 5 * s, 3.5 * s), R(x - 10 * s, y + 2 * s, 20 * s, 4 * s, 2)], 0.08, 1);
  }
  function draw(t, p) {
    const open = Math.sin(p * TAU);
    const a0 = Math.PI * 1.02 - open * 0.09, a1 = Math.PI * 1.98 + open * 0.09;
    shape([sector(a0, a1, 31, 63)], (x, y) => {
      const a = Math.atan2(y - cy, x - cx);
      const u = ((a - a0) / (a1 - a0) * 14) % 2;
      return u < 1 ? 0.86 : 0.7;
    }, 2);
    for (const [r, c] of [[59, W], [35, W]]) {
      const pts = [];
      for (let i = 0; i <= 40; i++) pts.push(at(a0 + 0.03 + (a1 - a0 - 0.06) * i / 40, r));
      path(pts, c);
    }
    for (let i = 0; i <= 10; i++) {
      const a = a0 + (a1 - a0) * i / 10;
      shape([L(cx, cy, at(a, 32)[0], at(a, 32)[1], 2.2, 1.6)], 0.05, 1);
      if (i > 0 && i < 10) line(at(a, 35)[0], at(a, 35)[1], at(a, 58)[0], at(a, 58)[1], K);
    }
    cloud(39, 86, 1);
    cloud(117, 87, 1);
    // golden origami crane
    const flap = Math.round(Math.sin(p * TAU * 2) * 2);
    halo(() => {
      shape([P([[74, 77], [89, 78], [99, 54 + flap]])], 0.42, 1);
      shape([P([[89, 79], [83, 74], [112, 63]])], 0.12, 1);
      shape([P([[67, 79], [74, 74], [55, 59], [50, 62]])], 0.05, 1);
      shape([P([[56, 59], [50, 60], [42, 70], [53, 66]])], 0, 1);
      shape([P([[65, 79], [78, 72], [91, 79], [78, 88]])], (x) => x < 78 ? 0.04 : 0.3, 1);
      shape([P([[66, 78], [84, 78], [70, 51 + flap]])], (x) => x < 73 ? 0 : 0.18, 1);
      line(70, 53 + flap, 75, 77, K);
      line(98, 56 + flap, 86, 76, K);
      line(68, 80, 78, 86, K);
      line(78, 86, 89, 80, K);
    }, K, 2);
    // iron guard sticks
    for (const a of [a0, a1]) {
      shape([L(cx, cy, at(a, 65)[0], at(a, 65)[1], 4.5, 3.5)], 0.9, 2);
      line(at(a, 16)[0], at(a, 16)[1] - 1, at(a, 62)[0], at(a, 62)[1] - 1, W);
    }
    // rivet and tassel
    const sw = Math.sin(p * TAU + 1) * 7;
    path(bez([cx, cy], [cx, cy + 9], [cx + sw * 0.6, cy + 10], [cx + sw, cy + 16], 8), K, 2);
    const tx = cx + sw, ty = cy + 18;
    shape([P([[tx - 4, ty + 2], [tx + 4, ty + 2], [tx + 8 + sw * 0.3, ty + 17], [tx - 8 + sw * 0.3, ty + 17]])], (x) => (x | 0) % 3 === 0 ? 0.95 : 0.3, 2);
    shape([E(tx, ty, 5, 5)], sph(tx, ty, 6, 0, 0.8), 2);
    shape([E(cx, cy, 8, 8)], sph(cx, cy, 9, 0.1, 0.95), 2);
    px(cx - 2, cy - 2, W); px(cx - 3, cy - 2, W);
    const sparks = [[42, 57, 2], [112, 62, 14], [78, 48, 25]];
    for (const [x, y, s] of sparks) if (t >= s && t < s + 9) spark(x, y, 7 - Math.abs(t - s - 4) * 1.4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return origami_crane_talisman_fan_mono;
},
function(){
const snow_berry_white_twig_mono = (() => {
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
  function leaf(x, y, a, len, sway, tone) {
    const q = pts => spin(pts, x, y, a + sway);
    shape([P(q([[0, 0], [len * 0.2, -len * 0.27], [len * 0.55, -len * 0.33], [len * 0.85, -len * 0.2], [len, 0], [len * 0.82, len * 0.23], [len * 0.5, len * 0.32], [len * 0.18, len * 0.22]]))], (px1, py) => {
      const side = (px1 - x) * -Math.sin(a + sway) + (py - y) * Math.cos(a + sway);
      return side > 0 ? tone + 0.2 : tone - 0.12;
    }, 2);
    path(q([[2, 0], [len * 0.82, 0]]), W);
    for (let i = 1; i <= 3; i++) {
      const u = len * i * 0.2;
      path(q([[u, 0], [u + len * 0.12, -len * 0.18]]), W);
      path(q([[u, 0], [u + len * 0.12, len * 0.18]]), K);
    }
  }
  function berry(x, y, r) {
    shape([E(x, y, r, r)], sph(x, y, r + 0.5, 0, 0.7), 2);
    px(x - r * 0.4, y - r * 0.4, W); px(x - r * 0.4 + 1, y - r * 0.4, W);
    px(x + r * 0.25, y + r * 0.45, K); px(x + r * 0.25 + 1, y + r * 0.45, K);
  }
  function draw(t, p) {
    const s = Math.sin(p * TAU);
    const sway = (x, y) => {
      const u = clamp(Math.hypot(x - 20, y - 140) / 150, 0, 1);
      return [Math.round(x + s * 4 * u), Math.round(y + s * 2.5 * u)];
    };
    const stem = bez([20, 142], [50, 116], [70, 88], [118, 30], 18).map(q => sway(q[0], q[1]));
    const twig = (a, b) => {
      const A = sway(a[0], a[1]), B = sway(b[0], b[1]);
      shape([L(A[0], A[1], B[0], B[1], 3, 2)], 0.7, 1);
    };
    twig([56, 107], [30, 82]);
    twig([74, 86], [116, 92]);
    twig([93, 62], [66, 40]);
    twig([64, 98], [96, 122]);
    const leaves = [[36, 88, -2.9, 26], [34, 84, -1.7, 27], [68, 42, -2.75, 30], [72, 44, -1.6, 27], [112, 92, -0.35, 32], [108, 94, 0.75, 27], [96, 120, 0.25, 33], [90, 122, 1.6, 22], [116, 33, -0.95, 27], [114, 36, 0.25, 28], [52, 112, 2.75, 24]];
    leaves.forEach(([x, y, a, len], i) => {
      const [lx, ly] = sway(x, y);
      leaf(lx, ly, a, len, Math.sin(p * TAU + i) * 0.07, 0.62);
    });
    shape(tube(stem, 4.2, 2.4), 0.66, 1);
    path(stem.slice(0, 15).map(([x, y]) => [x - 1, y - 1]), W);
    const berries = [[40, 90, 8.5], [51, 86, 7], [46, 100, 7.5], [78, 49, 8], [89, 55, 7], [101, 87, 9], [88, 94, 7.5], [97, 100, 7], [72, 101, 8.5], [78, 113, 7.5], [67, 112, 6.5], [110, 46, 8], [101, 40, 6]];
    for (const [x, y, r] of berries) {
      const [bx, by] = sway(x, y);
      berry(bx, by, r);
    }
    const glints = [[46, 84, 0], [105, 82, 12], [77, 96, 24]];
    for (const [x, y, st] of glints) {
      if (t >= st && t < st + 9) {
        const [bx, by] = sway(x, y);
        spark(bx - 4, by, 7 - Math.abs(t - st - 4) * 1.4);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return snow_berry_white_twig_mono;
},
function(){
const stained_glass_grozer_mono = (() => {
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

  const N = 32;
  function draw(t, p) {
    const k = 0.5 - 0.5 * Math.cos(p * TAU * 2);
    const gap = Math.round(1 + 8 * k);
    const sp = Math.round(k * 5);
    // glass shard held at the upper left
    const shard = [[10, 24], [44, 14], [88, 26], [84, 46], [74, 44], [70, 52], [62, 48], [30, 56], [8, 46]];
    shape([P(shard)], (x, y) => {
      const d = (x + y * 1.4 + 200) % 46;
      return d < 6 ? 0.04 : d < 10 ? 0.3 : 0.55 + (y - 14) / 160;
    }, 2);
    path([[13, 27], [44, 18], [84, 28]], W);
    path([[13, 45], [30, 52], [60, 45]], K);
    // handles
    const grips = [[-1, [[80, 92], [66, 108], [58 - sp, 122], [57 - sp, 142]]], [1, [[92, 92], [106, 108], [114 + sp, 122], [115 + sp, 142]]]];
    for (const [s, g] of grips) {
      shape([L(86 - s * 4, 80, g[0][0], g[0][1], 5.5)], 0.35, 2);
      const curve = bez(g[0], g[1], g[2], g[3], 14);
      shape(tube(curve, 6, 8), (x) => (s < 0 ? 0.55 : 0.75), 2);
      path(curve.slice(1, 13).map(([x, y]) => [x - 3, y]), W, 2);
      for (let i = 7; i <= 11; i += 2) {
        const [x, y] = curve[i];
        line(x - 3, y + 2, x + 4, y + s, K, 2);
      }
    }
    // jaws: left side flat, right side curved
    shape([P([[86 - gap - 13, 24], [86 - gap, 24], [86 - gap, 58], [84, 70], [88, 82], [78, 84], [86 - gap - 13, 58]])], (x) => x < 80 - gap ? 0.08 : 0.3, 2);
    const jr = bez([86 + gap, 24], [110 + gap, 22], [108 + gap, 56], [94, 84], 16);
    shape([P(jr.concat([[84, 82], [88, 70], [86 + gap, 58]]))], (x) => x > 98 + gap ? 0.6 : 0.26, 2);
    line(86 - gap - 3, 27, 86 - gap - 3, 56, K);
    line(86 - gap - 10, 27, 86 - gap - 10, 55, W);
    for (let y = 28; y < 56; y += 4) {
      line(86 - gap - 6, y, 86 - gap - 2, y, K);
      line(86 + gap + 2, y, 86 + gap + 6, y, K);
    }
    path(bez([90 + gap, 28], [102 + gap, 30], [101 + gap, 50], [94, 70], 10), W);
    shape([E(86, 80, 10, 10)], sph(86, 80, 11, 0, 0.8), 2);
    shape([E(86, 80, 4, 4)], 0.85, 1);
    line(84, 82, 88, 78, W);
    // nibbled chips
    for (let i = 0; i < 4; i++) {
      const u = (p * 2 + i / 4) % 1;
      const x = 66 - u * (26 + i * 7), y = 58 + u * u * (50 + i * 8);
      const a = u * 6 + i;
      shape([P(spin([[-5, -3], [5, -1], [-1, 5]], x, y, a))], i % 2 ? 0.55 : 0.12, 1);
    }
    if (t >= 5 && t < 13) spark(30, 30, 7 - Math.abs(9 - t) * 1.4);
    if (t >= 20 && t < 28) spark(122, 34, 6 - Math.abs(24 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return stained_glass_grozer_mono;
},
function(){
const mon_cuckoo_bird_spirit_mono = (() => {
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
  const ease = u => u * u * (3 - 2 * u);
  const house = layer(() => {
    shape([R(34, 44, 89, 76)], (x, y) => (x % 11 === 0 ? 0.8 : 0.3 + (rnd(x >> 1, y >> 3) > 0.7 ? 0.14 : 0)), 2);
    shape([P([[40, 45], [78, 16], [117, 45]])], 0.3, 1);
    for (const s of [-1, 1]) {
      shape([P([[78, 9], [78 + s * 67, 50], [78 + s * 62, 62], [78, 24]])], (x, y) => {
        const row = Math.floor((y - Math.abs(x - 78) * 0.62) / 6);
        return (x + row * 4) % 9 === 0 || (y - Math.round(Math.abs(x - 78) * 0.62) + 600) % 6 === 0 ? 0.95 : s < 0 ? 0.35 : 0.65;
      }, 2);
      line(78 + s * 2, 12, 78 + s * 63, 50, W);
    }
    shape([E(78, 13, 6, 6)], sph(78, 13, 7, 0, 0.8), 2);
    shape([R(28, 116, 101, 9, 3)], (x, y) => y < 119 ? 0.1 : 0.6, 2);
    shape([R(56, 42, 45, 45, 14)], 0.15, 2);
    shape([R(61, 47, 35, 37, 10)], 0.96, 2);
    shape([E(78, 101, 13, 13)], 0.04, 2);
    for (let i = 0; i < 12; i++) px(78 + Math.cos(i * TAU / 12) * 10, 101 + Math.sin(i * TAU / 12) * 10, K);
    line(78, 101, 78, 93, K, 2); line(78, 101, 84, 104, K);
    for (const x of [42, 115]) shape([E(x, 100, 5, 8)], 0.75, 2);
  });
  function gearWing(x, y, a, s) {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const q = i / 24 * TAU;
      const r = (i % 3 === 0 || i % 3 === 1) ? 15 : 10.5;
      pts.push([Math.cos(q) * r * 1.15, Math.sin(q) * r * 0.85]);
    }
    const c = spin([[s * 13, -3]], x, y, a * s)[0];
    halo(() => {
      shape([P(spin(pts, c[0], c[1], a * s))], 0.25, 2);
      shape([E(c[0], c[1], 5, 4)], 0.9, 1);
      shape([E(c[0], c[1], 2, 2)], 0, 0);
    }, K, 1);
  }
  function draw(t, p) {
    stamp(house);
    const sw = Math.sin(p * TAU) * 14;
    line(78, 122, 78 + sw, 133, K, 3);
    shape([E(78 + sw, 137, 8, 8)], sph(78 + sw, 137, 9, 0, 0.9), 2);
    for (const [x, len] of [[44, 129], [112, 133]]) {
      const l = len + Math.round(Math.sin(p * TAU + x) * 2);
      line(x, 125, x, l - 8, K);
      shape([E(x, l, 6, 10)], (a, b) => ((a + b) % 5 < 2 || (a - b + 200) % 5 === 0) ? 0.95 : 0.15, 2);
    }
    let out = 0;
    if (t >= 4 && t < 12) out = ease((t - 4) / 8);
    else if (t >= 12 && t < 28) out = 1;
    else if (t >= 28 && t < 34) out = 1 - ease((t - 28) / 6);
    const bob = out === 1 ? Math.round(Math.sin((t - 12) / 16 * TAU * 2) * 2) : 0;
    const bx = 78, by = Math.round(73 - out * 4) + bob;
    const flap = Math.sin(t / 36 * TAU * 6) * 0.45 * out;
    // shutters
    const open = Math.round(out * 12);
    for (const s of [-1, 1]) {
      const inner = 78 + s * open, outer = 78 + s * (18 + open);
      shape([P([[inner, 48], [outer, 48 + open / 3], [outer, 83 - open / 3], [inner, 83]])], (x) => (x % 4 === 0 ? 0.85 : 0.2), 2);
    }
    if (out > 0.05) {
      const r = 8 + out * 9;
      if (out > 0.35) {
        gearWing(bx - 9, by, flap, -1);
        gearWing(bx + 9, by, flap, 1);
      }
      halo(() => {
        shape([E(bx, by, r, r + 1), P([[bx - 4, by - r + 2], [bx - 2, by - r - 8], [bx + 2, by - r - 1], [bx + 7, by - r - 6], [bx + 5, by - r + 3]])], sph(bx - 2, by - 3, r + 6, 0, 0.6), 2);
      }, K, 1);
      shape([E(bx, by + r * 0.55, r * 0.6, r * 0.4)], 0.04, 1);
      for (const s of [-1, 1]) {
        const ex = bx + s * r * 0.4, ey = by - r * 0.18;
        if (t === 20 || t === 21) line(ex - 2, ey, ex + 2, ey, K);
        else {
          shape([E(ex, ey, 3, 3.4)], 1, 0);
          px(ex - 1, ey - 1, W);
        }
      }
      shape([P([[bx - 4, by + 1], [bx + 4, by + 1], [bx, by + 8]])], 0.55, 1);
    }
    shape([R(58, 84, 41, 5, 2)], 0.1, 1);
    if (t >= 12 && t < 22) { spark(38, 34, 6 - Math.abs(17 - t)); spark(120, 90, 5 - Math.abs(16 - t)); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return mon_cuckoo_bird_spirit_mono;
}
]);
