window.pixelBatch("7551-mono",[
function(){
const hospital_privacy_screen_mono = (() => {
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
  function caster(x, y, a) {
    shape([R(x - 2, y - 8, 5, 8)], 0.45, 1);
    shape([E(x, y + 4, 7, 7)], 0.85, 2);
    shape([E(x, y + 4, 2.6, 2.6)], 0, 1);
    px(x + Math.cos(a) * 4, y + 4 + Math.sin(a) * 4, W);
  }
  function panel(xa, ta, ba, xb, tb, bb, shade, phase) {
    const lx = Math.min(xa, xb), w = Math.abs(xb - xa);
    const top = x => ta + (tb - ta) * (x - xa) / (xb - xa);
    const bot = x => ba + (bb - ba) * (x - xa) / (xb - xa);
    shape([P([[xa, ta + 3], [xb, tb + 3], [xb, bb - 3], [xa, ba - 3]])], (x, y) => {
      const u = (x - lx) / w;
      const fold = Math.sin(u * TAU * 3.5 + phase);
      const hem = y > bot(x) - 14 && y < bot(x) - 11 ? 0.5 : 0;
      const gather = y < top(x) + 12 && ((x + 1) % 6) < 2 ? 0.35 : 0;
      return shade + Math.max(0, fold) * 0.3 + (fold > 0.93 ? 0.2 : 0) + hem + gather;
    }, 2);
    for (let i = 0; i < 6; i++) {
      const x = xa + (xb - xa) * (i + 0.5) / 6;
      shape([E(x, top(x) + 4, 2.2, 3)], 0, 1);
    }
    shape([L(xa, ta, xb, tb, 3), L(xa, ba, xb, bb, 3), L(xa, ta - 2, xa, ba + 3, 3), L(xb, tb - 2, xb, bb + 3, 3)], 0.12, 1);
    line(xa, ta, xb, tb, W);
    line(xa - 1, ta + 3, xa - 1, ba - 3, W);
  }
  function draw(t, p) {
    const sw = Math.round(5 * Math.sin(p * TAU));
    const phase = Math.sin(p * TAU) * 1.3;
    const lo = 20 + sw, ro = 136 - sw;
    panel(lo, 30 - (sw >> 2), 128 + (sw >> 2), 52, 20, 118, 0.16, phase);
    panel(104, 20, 118, ro, 30 - (sw >> 2), 128 + (sw >> 2), 0.3, -phase);
    panel(52, 20, 118, 104, 20, 118, 0.02, phase * 0.5);
    shape([E(78, 62, 15, 15)], 0, 2);
    shape([R(74, 52, 9, 21), R(68, 58, 21, 9)], (x, y) => (x + y) % 3 === 0 ? 0.3 : 1, 1);
    const roll = Math.sin(p * TAU) * 3;
    caster(lo, 137, roll);
    caster(52, 128, 1.2);
    caster(104, 128, 2);
    caster(ro, 137, -roll);
    for (const x of [30, 78, 126]) line(x - 12, 146, x + 12, 146, K);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return hospital_privacy_screen_mono;
},
function(){
const ui_web_font_size_scale_mono = (() => {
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
    shape([R(10, 14, 136, 128, 16)], (x, y) => 0.55 + (y - 14) / 420, 3);
    path([[24, 18], [130, 18]], W);
    for (let i = 0; i < 3; i++) shape([E(28 + i * 12, 27, 4, 4)], i === 0 ? 0.9 : i === 1 ? 0.4 : 0, 1);
    shape([R(70, 23, 62, 9, 4)], 0.08, 1);
    shape([R(19, 37, 118, 97, 7)], (x, y) => y > 102 ? (((x + y * 2) % 8 === 0) ? 1 : 0.02) : 0, 2);
    path([[24, 103], [132, 103]], K);
    shape([R(27, 115, 102, 9, 4)], 0.3, 2);
    for (let i = 0; i <= 8; i++) line(34 + i * 11, 127, 34 + i * 11, 130, K);
    line(131, 119, 135, 119, K); line(133, 117, 133, 121, K);
  });
  function peak(cx, baseY, s) {
    const h = s, w = s * 0.82;
    const top = baseY - h;
    shape([P([[cx - w, baseY], [cx, top], [cx + w, baseY]])], (x, y) => x > cx + (y - top) * 0.12 ? 0.92 : 0.5, 2);
    const k = top + h * 0.36;
    shape([P([[cx, top], [cx + w * 0.36, k], [cx + w * 0.14, k - h * 0.08], [cx, k + h * 0.05], [cx - w * 0.14, k - h * 0.07], [cx - w * 0.36, k]])], (x) => x > cx + 1 ? 0.2 : 0, 2);
  }
  function draw(t, p) {
    stamp(base);
    const k = Math.sin(p * TAU);
    const s = Math.round(35 + 16 * k);
    peak(47, 99, 27);
    peak(98, 99, s);
    const kx = Math.round(78 + 36 * k);
    for (let x = 31; x < kx; x++) { px(x, 118, K); px(x, 119, K); px(x, 120, K); }
    shape([E(kx, 119, 10, 10)], sph(kx, 119, 11, 0, 0.7), 2);
    shape([E(kx, 119, 3, 3)], 0.9, 1);
    const yTop = 99 - s;
    for (let x = 118; x <= 128; x++) { px(x, yTop, K); px(x, 99, K); }
    line(123, yTop, 123, 99, K);
    line(123, yTop + 1, 120, yTop + 4, K); line(123, yTop + 1, 126, yTop + 4, K);
    line(123, 98, 120, 95, K); line(123, 98, 126, 95, K);
    if (t >= 10 && t < 18) spark(126, 47, 6 - Math.abs(14 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return ui_web_font_size_scale_mono;
},
function(){
const sugar_tongs_silver_mono = (() => {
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
  const ease = u => u * u * (3 - 2 * u);
  function cube(y) {
    const c = 78;
    shape([P([[c, y - 22], [c + 24, y - 11], [c, y], [c - 24, y - 11]])], (x, yy) => rnd(x, yy - y) > 0.93 ? 1 : 0, 2);
    shape([P([[c - 24, y - 11], [c, y], [c, y + 26], [c - 24, y + 14]])], (x, yy) => rnd(x, yy - y) > 0.9 ? 0.8 : 0.18, 2);
    shape([P([[c, y], [c + 24, y - 11], [c + 24, y + 14], [c, y + 26]])], (x, yy) => rnd(x, yy - y) > 0.9 ? 0.15 : 0.5, 2);
    line(c - 22, y - 9, c - 2, y + 1, W);
  }
  function arm(side, lift, grip) {
    const s = side;
    const pts = bez([78, 17], [78 + s * 46, 13], [78 + s * 56, 40], [78 + s * (43 + grip), 68], 16)
      .concat(bez([78 + s * (43 + grip), 68], [78 + s * (38 + grip), 80], [78 + s * (40 + grip), 86], [78 + s * (37 + grip), 94], 6));
    const m = pts.map(([x, y]) => [x, y + lift]);
    shape(tube(m, 5.5, 4.5), (x, y) => (s < 0 ? 0.12 : 0.34) + ((x * s + y) % 11 === 0 ? 0.1 : 0), 2);
    for (let i = 3; i < m.length - 3; i += 4) {
      const [x, y] = m[i];
      path([[x - 2, y], [x - 1, y - 2], [x + 1, y - 2], [x + 2, y], [x + 1, y + 1], [x, y]], K);
    }
    const cx = 78 + s * (34 + grip), cy = 105 + lift;
    const lobes = [E(cx, cy, 11, 13)];
    for (let i = -2; i <= 2; i++) lobes.push(E(cx + i * 4.6, cy + 10 - Math.abs(i) * 1.6, 3.2, 3.2));
    shape(lobes, sph(cx, cy, 15, 0.02, 0.75), 2);
    for (let i = -2; i <= 2; i++) path([[cx, cy - 10], [cx + i * 3, cy - 1], [cx + i * 4.4, cy + 9]], K);
    shape([R(cx - 6, cy - 14, 13, 6, 2)], 0.45, 1);
  }
  function draw(t, p) {
    let up = 0, grip = 7;
    if (t < 6) grip = 9;
    else if (t < 12) { grip = 9 - 9 * ease((t - 6) / 6); }
    else if (t < 26) { grip = 0; up = ease((t - 12) / 14); }
    else if (t < 32) { grip = 0; up = 1; }
    else if (t < 42) { grip = 0; up = 1 - ease((t - 32) / 10); }
    else grip = 9 * ease((t - 42) / 6);
    grip = Math.round(grip);
    const lift = 6 - Math.round(up * 8);
    const sw = Math.round(28 - up * 9);
    shape([E(78, 142, sw, 4)], 0.55, 0);
    cube(116 - Math.round(up * 8));
    arm(-1, lift, grip);
    arm(1, lift, grip);
    shape([E(78, 17 + lift, 9, 7)], sph(78, 17 + lift, 10, 0, 0.6), 2);
    if (t >= 27 && t < 35) spark(96, 79, 8 - Math.abs(31 - t) * 1.6);
    if (t >= 14 && t < 20) spark(30, 40 + lift, 6 - Math.abs(17 - t) * 1.5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return sugar_tongs_silver_mono;
},
function(){
const fx_paper_seal_orbit_mono = (() => {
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

  const N = 40;
  function card(x, y, w, h, tilt, front) {
    const q = pts => spin(pts, x, y, tilt);
    const body = q([[-w, -h], [w, -h], [w, h], [w * 0.4, h - 4], [0, h + 1], [-w * 0.4, h - 4], [-w, h]]);
    shape([P(body)], (a, b) => (front ? 0 : 0.2) + (rnd(a, b) > 0.95 ? 0.6 : 0) + (a - x > w * 0.45 ? 0.2 : 0), 2);
    path(q([[-w + 3, -h + 3], [w - 3, -h + 3], [w - 3, h - 6]]).concat([]), K);
    path(q([[0, -h + 6], [0, h - 7]]), K, front ? 2 : 1);
    path(q([[-w * 0.55, -h * 0.35], [0, -h * 0.55], [w * 0.55, -h * 0.35], [0, -h * 0.12], [-w * 0.55, -h * 0.35]]), K, front ? 2 : 1);
    path(q([[-w * 0.5, h * 0.14], [w * 0.5, h * 0.14]]), K, 2);
    path(q([[-w * 0.5, h * 0.48], [0, h * 0.3], [w * 0.5, h * 0.48]]), K);
    shape([P(q([[0, -h - 4], [4, -h], [0, -h + 4], [-4, -h]]))], 0.9, 1);
  }
  function core(p) {
    const k = Math.sin(p * TAU * 2);
    const r = 17 + 4 * k;
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + p * TAU / 4;
      shape([L(78 + Math.cos(a) * (r + 3), 76 + Math.sin(a) * (r + 3), 78 + Math.cos(a) * (r + 8 + 3 * k), 76 + Math.sin(a) * (r + 8 + 3 * k), 2, 1)], 1, 0);
    }
    shape([P([[78, 76 - r - 4], [78 + r - 2, 76], [78, 76 + r + 4], [78 - r + 2, 76]])], (x, y) => ((Math.abs(x - 78) + Math.abs(y - 76)) | 0) % 5 < 2 ? 0.9 : 0.25, 2);
    shape([E(78, 76, 7 + k * 2, 7 + k * 2)], 0, 2);
    shape([P([[78, 71], [83, 76], [78, 81], [73, 76]])], 1, 0);
  }
  function orbitPos(a) {
    const u = Math.cos(a) * 54, v = Math.sin(a) * 34, tl = -0.22;
    return [78 + u * Math.cos(tl) - v * Math.sin(tl), 76 + u * Math.sin(tl) + v * Math.cos(tl)];
  }
  function draw(t, p) {
    const cards = [];
    for (let i = 0; i < 5; i++) cards.push(i * TAU / 5 + p * TAU * 2 / 5 + 0.3);
    for (let i = 0; i < 70; i++) {
      const [x, y] = orbitPos(i * TAU / 70 + p * TAU / 70 * 4);
      if (i % 2 === 0) shape([R(x - 1, y - 1, 3, 3)], 1, 0);
    }
    cards.sort((a, b) => Math.sin(a) - Math.sin(b));
    let drawn = false;
    for (const a of cards) {
      const d = Math.sin(a);
      if (d >= 0 && !drawn) { core(p); drawn = true; }
      const [x, y] = orbitPos(a);
      card(x, y, Math.round(10 + 2.5 * d), Math.round(18 + 4 * d), Math.cos(a) * 0.22, d >= 0);
    }
    if (!drawn) core(p);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return fx_paper_seal_orbit_mono;
},
function(){
const origami_fortune_wheel_mono = (() => {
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
  const SY = 0.84;
  function blade(a, len, wid, tone, cy) {
    const tip = [len, 0], l = [len * 0.42, -wid], r = [len * 0.34, wid * 0.62];
    const half1 = spin([[0, 0], l, tip], 78, cy, a, SY);
    const half2 = spin([[0, 0], tip, r], 78, cy, a, SY);
    shape([P(half1)], tone[0], 2);
    shape([P(half2)], tone[1], 2);
  }
  const dense = [(x, y) => 0.72, (x, y) => 1 - ((x + y) % 4 === 0 ? 0 : 0.06)];
  const striped = [(x, y) => ((x - y + 400) % 5 < 2 ? 1 : 0), (x, y) => ((x - y + 400) % 4 < 2 ? 1 : 0.25)];
  const pale = [(x, y) => (x % 4 === 0 && y % 4 === 0 ? 1 : 0), (x, y) => 0.25];
  function draw(t, p) {
    const rot = p * Math.PI / 2;
    for (let i = 0; i < 3; i++) {
      const a = rot * 1 + i * TAU / 3 + p * (TAU / 3 - Math.PI / 2);
      const arc = [];
      for (let k = 0; k <= 8; k++) arc.push([78 + Math.cos(a + k * 0.08) * 66, 80 + Math.sin(a + k * 0.08) * 66 * SY]);
      shape(tube(arc, 0.6, 2.4), 1, 0);
    }
    for (let i = 0; i < 4; i++) blade(rot + i * TAU / 4 + Math.PI / 4, 52, 27, pale, 86);
    for (let i = 0; i < 4; i++) blade(rot + i * TAU / 4, 65, 25, i % 2 ? striped : dense, 80);
    const oct = [];
    for (let i = 0; i < 8; i++) oct.push([Math.cos(rot + i * TAU / 8) * 20, Math.sin(rot + i * TAU / 8) * 20]);
    shape([P(oct.map(([x, y]) => [78 + x, 80 + y * SY]))], 0, 2);
    for (let i = 0; i < 4; i++) {
      const a = rot + i * TAU / 4;
      shape([P(spin([[0, 0], [17, 0], [9, 9]], 78, 80, a, SY))], i % 2 ? 0.3 : 0.75, 1);
    }
    shape([E(78, 80, 8, 7)], 1, 0);
    shape([R(73, 34, 11, 46, 3)], cyl(73, 83, 0.05, 0.85), 2);
    for (let y = 40; y < 74; y += 7) line(75, y + 2, 81, y, K);
    shape([E(78, 29, 11, 10)], sph(78, 29, 12, 0.25, 1), 2);
    px(74, 25, W); px(75, 24, W); px(74, 24, W);
    shape([E(78, 79, 9, 4)], 0.3, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return origami_fortune_wheel_mono;
},
function(){
const electric_tortilla_maker_mono = (() => {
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
  const ease = u => u * u * (3 - 2 * u);
  const base = layer(() => {
    shape([R(22, 141, 14, 7, 3), R(100, 141, 14, 7, 3)], 0.8, 1);
    shape([E(70, 126, 58, 20), R(12, 108, 117, 19), E(70, 108, 58, 20)], cyl(12, 128, 0.02, 0.85), 2);
    shape([E(70, 108, 58, 20)], ramp(90, 128, 0.35, 0.05), 2);
    shape([E(70, 108, 49, 15)], (x, y) => 0.55 - (y - 94) / 80, 2);
    shape([R(56, 126, 28, 12, 4)], 0.3, 2);
    shape([E(63, 132, 3, 3)], 1, 0);
    shape([E(77, 132, 3, 3)], 0, 1);
    shape([R(58, 85, 24, 9, 3)], 0.6, 2);
  });
  function puff(x, y, r) {
    if (r < 2) return;
    shape([E(x, y, r, r), E(x + r * 0.8, y + r * 0.5, r * 0.7), E(x - r * 0.6, y + r * 0.8, r * 0.6)], (a, b) => (a > x + 1 && b > y ? 0.2 : 0), 1);
  }
  function draw(t, p) {
    let o = 0;
    if (t >= 8 && t < 18) o = ease((t - 8) / 10);
    else if (t >= 18 && t < 36) o = 1;
    else if (t >= 36 && t < 46) o = 1 - ease((t - 36) / 10);
    stamp(base);
    const cy = Math.round(96 - o * 44), ry = 19 + o * 18;
    if (o > 0.05) {
      shape([R(60, Math.round(cy + ry * 0.7), 20, Math.max(4, Math.round(98 - cy - ry * 0.7)), 2)], 0.6, 2);
      shape([E(70, 108, 43, 13)], (x, y) => Math.hypot((x - 70) / 43, (y - 108) / 13) > 0.83 ? 0.45 : 0.1, 2);
      for (const [sx, sy, sr] of [[48, 106, 5], [66, 112, 4], [80, 103, 6], [96, 110, 4], [62, 102, 3]]) {
        shape([E(sx, sy, sr, sr * 0.5)], 0.6, 0);
      }
    }
    // hinge and lid
    shape([E(70, cy - 5, 56, ry), E(70, cy + 3, 56, ry)], cyl(14, 126, 0.05, 0.9), 2);
    if (o < 0.45) {
      shape([E(70, cy - 5, 56, ry)], sph(56, cy - 14, 66, 0, 0.6), 2);
      shape([E(70, cy - 6, 34, ry * 0.55)], (x, y) => 0.12 + (x - 36) / 200, 1);
      shape([E(70, cy - 7, 14, ry * 0.28)], 0.75, 2);
    } else {
      shape([E(70, cy + 2, 49, ry - 6)], (x, y) => {
        const d = Math.hypot((x - 70) / 49, (y - cy - 2) / (ry - 6));
        return (d * 7 | 0) % 2 ? 0.55 : 0.2;
      }, 2);
      line(40, cy - ry * 0.3, 54, cy - ry * 0.55, W, 2);
    }
    // long black grip
    const hy = Math.round(112 - o * 0);
    shape(tube([[118, hy + 6], [130, hy + 15], [142, hy + 26]], 6, 6), 0.92, 2);
    line(121, hy + 5, 138, hy + 19, W);
    shape([E(119, hy + 6, 7, 7)], 0.4, 2);
    const gy = cy + ry + 2 - o * 6;
    shape([R(56, Math.round(gy), 28, 8, 3)], 0.9, 2);
    line(60, Math.round(gy) + 2, 78, Math.round(gy) + 2, W);
    if (t >= 16 && t < 40) {
      for (let i = 0; i < 3; i++) {
        const u = ((t - 16) / 14 + i / 3) % 1;
        const x = 36 + i * 34 + Math.sin(u * TAU + i) * 5;
        const y = 98 - u * 46;
        puff(Math.round(x), Math.round(y), Math.round(Math.sin(u * Math.PI) * 6));
      }
    }
    if (t < 8 || t >= 46) {
      for (let i = 0; i < 2; i++) {
        const u = ((t + 2) % 10) / 10;
        puff(20 + i * 104, Math.round(80 - u * 22), Math.round(Math.sin(u * Math.PI) * 5));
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
return electric_tortilla_maker_mono;
},
function(){
const book_dart_brass_tin_mono = (() => {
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
  function dart(cx, cy, a, s, tone) {
    const q = pts => spin(pts.map(([x, y]) => [x * s, y * s]), cx, cy, a);
    shape([P(q([[0, -20], [6, -9], [11, -3], [5, -5], [7, 15], [0, 9], [-7, 15], [-5, -5], [-11, -3], [-6, -9]]))], tone, s > 1.1 ? 2 : 1);
    path(q([[0, -13], [0, 4]]), K);
    path(q([[-3, -11], [-3, 8]]), W);
  }
  const lid = layer(() => {
    shape([E(108, 74, 36, 40, 0.4)], sph(96, 60, 52, 0.05, 0.85), 2);
    shape([E(106, 76, 28, 32, 0.4)], (x, y) => 0.6 - (x - 80 + y - 50) / 150, 2);
    shape([E(106, 76, 18, 21, 0.4)], (x, y) => 0.35 - (x - 90 + y - 60) / 120, 1);
    line(88, 56, 98, 48, W, 2);
    // tin body
    shape([E(72, 126, 62, 20), R(10, 110, 125, 17), E(72, 110, 62, 20)], cyl(10, 134, 0.02, 0.85), 2);
    for (let x = 16; x < 130; x += 7) line(x, 128 + Math.sin((x - 10) / 125 * Math.PI) * 10, x, 133 + Math.sin((x - 10) / 125 * Math.PI) * 10, K);
    shape([E(72, 109, 62, 21)], 0.1, 2);
    shape([E(72, 109, 54, 16)], 0.85, 2);
  });
  const pile = layer(() => {
    const list = [[40, 103, -0.6], [56, 99, 0.25], [73, 101, -0.15], [91, 99, 0.5], [105, 104, 0.95], [34, 110, -1.3], [49, 110, -0.3], [66, 108, 0.6], [83, 110, -0.55], [98, 112, 0.2], [56, 116, 1.45], [78, 118, -1.45], [94, 117, 1.2]];
    list.forEach(([x, y, a], i) => dart(x, y, a, 0.9, i % 3 === 0 ? 0.3 : i % 3 === 1 ? 0.08 : 0.55));
    const lip = [];
    for (let i = 0; i <= 24; i++) {
      const a = i / 24 * Math.PI;
      lip.push([72 + Math.cos(a) * 58, 111 + Math.sin(a) * 18.5]);
    }
    shape(tube(lip, 3.4), 0.1, 1);
  });
  function draw(t, p) {
    stamp(lid);
    stamp(pile);
    const k = Math.sin(p * TAU);
    const y = Math.round(50 - 12 * (0.5 - 0.5 * Math.cos(p * TAU)));
    shape([E(62, 96, 14 - (50 - y) / 2, 3)], 0.9, 0);
    dart(62, y + 6, k * 0.22, 1.75, (x, yy) => {
      const g = ((x + yy - p * 96) % 48 + 48) % 48;
      return g < 7 ? 0 : x > 62 ? 0.55 : 0.2;
    });
    if (t >= 16 && t < 30) spark(82, y - 16, 8 - Math.abs(23 - t));
    if (t >= 36 && t < 46) spark(40, y + 18, 6 - Math.abs(41 - t));
    if (t < 8) spark(116, 52, 5 - Math.abs(4 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return book_dart_brass_tin_mono;
},
function(){
const corner_china_cabinet_mono = (() => {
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
  function plate(x, y, r) {
    shape([E(x, y, r, r)], 0, 2);
    shape([E(x, y, r - 3, r - 3)], (a, b) => (a - x) + (b - y) > 2 ? 0.25 : 0.02, 1);
    for (let i = 0; i < 8; i++) px(x + Math.cos(i * TAU / 8) * (r - 2), y + Math.sin(i * TAU / 8) * (r - 2), K);
    shape([E(x, y, 2, 2)], 1, 0);
  }
  const base = layer(() => {
    shape([R(20, 136, 9, 11), R(127, 136, 9, 11), R(42, 138, 9, 10), R(105, 138, 9, 10)], 0.75, 2);
    const grain = (d) => (x, y) => d + (((x + Math.round(Math.sin(y / 9) * 2)) % 7 === 0) ? 0.3 : 0);
    shape([P([[18, 28], [42, 24], [42, 140], [18, 132]])], grain(0.35), 2);
    shape([P([[114, 24], [138, 28], [138, 132], [114, 140]])], grain(0.65), 2);
    shape([P([[23, 40], [36, 38], [36, 124], [23, 118]])], grain(0.5), 2);
    shape([P([[120, 38], [133, 40], [133, 118], [120, 124]])], grain(0.8), 2);
    shape([R(40, 22, 77, 119)], grain(0.3), 2);
    shape([P([[10, 23], [40, 10], [116, 10], [146, 23], [138, 29], [116, 26], [40, 26], [18, 29]])], (x, y) => y < 17 ? 0.15 : 0.55, 2);
    line(42, 14, 114, 14, W);
    shape([R(46, 29, 65, 66, 2)], 0.82, 2);
    line(48, 62, 108, 62, W);
    line(48, 92, 108, 92, W);
    plate(63, 47, 13); plate(93, 47, 13);
    plate(63, 78, 13); plate(93, 78, 13);
    for (const x of [46, 76, 107]) shape([R(x, 29, 4, 66)], 0.2, 1);
    for (const y of [29, 61, 92]) shape([R(46, y, 65, 4)], 0.2, 1);
    shape([R(40, 97, 77, 6)], 0.1, 2);
    shape([R(46, 107, 31, 28, 1), R(80, 107, 31, 28, 1)], grain(0.45), 2);
    shape([R(51, 112, 21, 18), R(85, 112, 21, 18)], grain(0.2), 1);
    shape([E(71, 120, 3, 3), E(86, 120, 3, 3)], 0, 2);
  });
  function draw(t, p) {
    stamp(base);
    const s = -20 + p * 190;
    for (let y = 33; y < 92; y++) {
      for (let x = 50; x < 107; x++) {
        const d = x + (y - 33) * 0.6 - s;
        if ((d > 0 && d < 5) || (d > 9 && d < 11)) {
          const v = cur[y * S + x];
          if (v === K) px(x, y, dith(x, y, 0.3));
          else if ((x + y) % 4 === 0) px(x, y, K);
        }
      }
    }
    if (t >= 4 && t < 14) spark(53, 36, 6 - Math.abs(9 - t));
    if (t >= 28 && t < 38) spark(101, 70, 6 - Math.abs(33 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return corner_china_cabinet_mono;
},
function(){
const barograph_brass_recorder_mono = (() => {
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
  const f = u => Math.round(66 + 9 * Math.sin(u / 48 * TAU) + 4 * Math.sin(u / 48 * TAU * 3 + 1));
  const base = layer(() => {
    shape([R(12, 122, 132, 22, 4)], (x, y) => 0.45 + ((y + Math.round(Math.sin(x / 11) * 2)) % 6 === 0 ? 0.35 : 0), 2);
    shape([R(18, 115, 120, 9, 2)], 0.12, 2);
    shape([R(56, 128, 44, 10, 2)], 0.08, 2);
    for (let x = 62; x <= 94; x += 8) line(x, 133, x + 3, 133, K);
    shape([R(16, 144, 16, 5, 2), R(124, 144, 16, 5, 2)], 0.9, 1);
    // glass case
    shape([R(18, 17, 120, 100)], 0, 2);
    shape([R(15, 13, 126, 8, 2)], 0.35, 2);
    shape([R(68, 8, 20, 7, 2)], 0.2, 2);
    line(22, 22, 22, 113, K); line(134, 22, 134, 113, K);
    line(120, 24, 130, 34, K); line(114, 24, 130, 40, K);
    // pen column and aneroid stack
    for (let i = 0; i < 4; i++) shape([E(116, 108 - i * 9, 15, 6)], cyl(101, 131, 0.05, 0.85), 2);
    shape([R(113, 52, 6, 24)], cyl(113, 119, 0, 0.8), 1);
    shape([E(116, 52, 6, 6)], sph(116, 52, 7, 0, 0.9), 2);
    shape([R(28, 105, 66, 10, 3)], cyl(28, 94, 0.2, 0.9), 2);
  });
  function draw(t, p) {
    stamp(base);
    shape([R(26, 39, 70, 68, 3)], (x) => {
      const u = (x - 26) / 70;
      return u < 0.07 ? 0.5 : u > 0.88 ? 0.55 : u > 0.76 ? 0.25 : 0;
    }, 2);
    shape([E(61, 39, 35, 8)], 0.3, 2);
    shape([E(61, 37, 9, 3)], 0.85, 1);
    for (let x = 29; x < 94; x++) {
      if ((x + t) % 12 === 0) for (let y = 49; y < 104; y += 2) px(x, y, K);
    }
    for (const y of [54, 68, 82, 96]) for (let x = 29; x < 94; x += 3) px(x, y, K);
    let prev = f(29 - 90 + t);
    for (let x = 30; x <= 90; x++) {
      const y = f(x - 90 + t);
      line(x - 1, prev, x, y, K, 2);
      prev = y;
    }
    const tip = f(t);
    shape([L(116, 55, 92, tip, 3, 1.6)], 0.2, 1);
    shape([P([[88, tip], [97, tip - 5], [97, tip + 5]])], 1, 0);
    shape([E(116, 54, 4, 4)], 0.8, 1);
    px(90, tip, W);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return barograph_brass_recorder_mono;
},
function(){
const polar_aurora_terrella_mono = (() => {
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
  const base = layer(() => {
    shape([R(26, 132, 104, 15, 6)], (x, y) => 0.4 + ((x + y * 3) % 13 === 0 ? 0.4 : 0), 2);
    shape([R(48, 122, 60, 13, 3)], cyl(48, 108, 0, 0.85), 2);
    shape([E(34, 139, 3, 3), E(121, 139, 3, 3)], 0, 1);
    shape([E(78, 70, 62, 61)], (x, y) => {
      const d = Math.hypot(x - 78, y - 70) / 61;
      return d > 0.9 ? 0.4 : 0.9 - 0.12 * (1 - d);
    }, 3);
    shape([R(64, 116, 28, 11, 3)], cyl(64, 92, 0, 0.8), 2);
    shape([R(75, 100, 7, 18)], 0.2, 1);
  });
  function aurora(cy, dir, p, back) {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const a = (back ? Math.PI : 0) + i / 40 * Math.PI;
      const wave = Math.sin(a * 6 + p * TAU * dir * 2) * 2.5;
      pts.push([78 + Math.cos(a) * 30, cy + Math.sin(a) * 9 + wave]);
    }
    for (let i = 1; i < 40; i += 3) {
      const [x, y] = pts[i];
      const h = 9 + 9 * (0.5 + 0.5 * Math.sin(i * 1.7 + p * TAU * 2));
      line(x, y, x + (x - 78) * 0.12, y - dir * h, W);
      px(x + (x - 78) * 0.15, y - dir * (h + 3), W);
    }
    shape(tube(pts, 2.4), (x, y) => ((x + y + Math.round(p * 16 * dir)) % 8 < 3 ? 0.35 : 0), 1);
  }
  function draw(t, p) {
    stamp(base);
    aurora(47, 1, p, true);
    aurora(94, -1, p, true);
    shape([E(78, 70, 24, 24)], sph(78, 70, 26, 0, 0.9), 2);
    for (let i = -1; i <= 1; i += 2) {
      const pts = [];
      for (let k = -8; k <= 8; k++) {
        const v = k / 8 * 1.25;
        pts.push([78 + i * Math.cos(v) * 12, 70 + Math.sin(v) * 23]);
      }
      path(pts, K);
    }
    line(55, 70, 101, 70, K);
    shape([E(68, 58, 4, 3, -0.6)], 0, 0);
    aurora(47, 1, p, false);
    aurora(94, -1, p, false);
    const gl = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * (1.05 + i / 14 * 0.34);
      gl.push([78 + Math.cos(a) * 53, 70 + Math.sin(a) * 52]);
    }
    shape(tube(gl, 1, 3), 0, 0);
    shape([E(122, 92, 2.5, 5, 0.5)], 0, 0);
    if (t >= 8 && t < 18) spark(32, 92, 6 - Math.abs(13 - t));
    if (t >= 22 && t < 30) spark(112, 34, 5 - Math.abs(26 - t));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    cur.fill(0);
    draw(t, t / N);
    flush();
    return canvas;
  };
})();
return polar_aurora_terrella_mono;
}
]);
