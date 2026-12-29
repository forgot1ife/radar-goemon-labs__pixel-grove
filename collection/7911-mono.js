window.pixelBatch("7911-mono",[
function(){
const marina_power_pedestal_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const base = layer(() => {
    part(rrect(14, 124, 128, 14, 2), ramp(14, 124, 14, 138, 0.15, 0.55));
    for (let x = 32; x < 140; x += 18) { line(x, 125, x, 136, 2, K); px(x - 4, 128, K); px(x + 4, 128, K); }
    part(rrect(46, 114, 56, 13, 3), 0.85);
    part(poly([[52, 44], [86, 44], [88, 116], [50, 116]]), cylx(46, 94, 0, 0.35));
    part(poly([[84, 44], [96, 49], [99, 112], [86, 116]]), 0.6);
    part(rrect(46, 38, 54, 10, 3), 0.92);
    line(50, 41, 94, 41, 1, W);
    part(poly([[51, 50], [86, 50], [86, 60], [51, 60]]), 0.92, 1);
    part(poly([[50, 100], [88, 100], [88, 110], [50, 110]]), 0.92, 1);
    for (let x = 55; x < 84; x += 8) line(x, 107, x + 5, 102, 2, W);
    part(ell(68, 75, 12, 12), 0.45);
    part(ell(68, 75, 7, 7), 0, 1);
    disc(65, 74, 1.5, K); disc(71, 74, 1.5, K); disc(68, 79, 1.5, K);
    part(rrect(60, 90, 16, 6, 1), 0.2, 1);
    part(rrect(37, 82, 14, 7, 1), cyly(82, 89, 0.1, 0.8), 1);
    part(rrect(35, 86, 6, 10, 1), 0.3, 1);
    part(rrect(40, 74, 6, 9, 1), 0.5, 1); line(37, 74, 49, 74, 3, K);
    for (let i = 0; i < 4; i++) {
      const cy = 76 + i * 6;
      path(bez([92, cy], [132, cy - 8], [126, cy + 16]), 6, K);
      path(bez([92, cy], [132, cy - 8], [126, cy + 16]), 3, W);
      path(bez([126, cy + 16], [114, cy + 30], [94, cy + 14]), 6, K);
      path(bez([126, cy + 16], [114, cy + 30], [94, cy + 14]), 3, W);
      for (let k = 100; k < 124; k += 6) px(k, cy - 3 + Math.floor((k - 100) / 12), K);
    }
    part(rrect(92, 70, 10, 9, 2), 0.9);
    tube([[118, 106], [122, 118], [110, 121]], 5);
    part(rrect(104, 117, 10, 9, 2), 0.85, 1);
  });
  return play(48, (t, p, a) => {
    const g = 0.5 - 0.5 * Math.cos(a * 2);
    blit(base);
    for (let i = 0; i < 9; i++) {
      const q = Math.PI + i / 8 * Math.PI, r0 = 20, r1 = r0 + 2 + g * 4;
      line(73 + Math.cos(q) * r0, 32 + Math.sin(q) * r0, 73 + Math.cos(q) * r1, 32 + Math.sin(q) * r1, i % 2 ? 2 : 3, K);
    }
    part(inter(ell(73, 33, 18, 19), rrect(52, 10, 44, 28)), (x, y) => clamp((Math.hypot(x - 68, y - 26) - 4 - g * 10) / 14, 0, 0.8));
    part(rrect(54, 33, 38, 6, 2), 0.7, 1);
    line(63, 22, 68, 18, 3, W);
    for (let j = 0; j < 3; j++) {
      const y = 141 + (j === 1 ? 2 : 0);
      for (let x = 16 + j * 44; x < 40 + j * 44; x++) px(x + Math.sin(a) * 4, y + Math.round(Math.sin(x * 0.35 + a * 2)), K);
    }
  });
})();
return marina_power_pedestal_mono;
},
function(){
const submerged_ruin_steps_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const steps = layer(() => {
    part(rrect(24, 22, 14, 44, 1), cylx(22, 40, 0, 0.7));
    part(rrect(20, 18, 22, 7, 1), 0.3);
    part(rrect(48, 34, 13, 26, 1), cylx(46, 63, 0, 0.7));
    part(poly([[46, 35], [50, 28], [54, 33], [58, 26], [63, 35]]), 0.25);
    for (const x of [28, 33, 52, 57]) line(x, 27, x, 56, 1, K);
    for (let i = 0; i < 5; i++) {
      const x = 16 + i * 23, y = 58 + i * 15;
      const front = poly([[x, y], [x + 25, y], [x + 25, 138], [x, 138]]);
      part(front, ramp(78, y, 78, 138, 0.04 + i * 0.03, 0.42 + i * 0.04));
      part(poly([[x, y], [x + 10, y - 10], [x + 35, y - 10], [x + 25, y]]), 0);
      line(x + 2, y + 2, x + 23, y + 2, 2, W);
      line(x + 2, y + 5, x + 23, y + 5, 1, K);
      for (let by = y + 14; by < 134; by += 13) {
        line(x + 2, by, x + 23, by, 1, K); line(x + 2, by + 1, x + 23, by + 1, 1, W);
        line(x + (by % 2 ? 9 : 17), by - 11, x + (by % 2 ? 9 : 17), by - 1, 1, K);
      }
      part(uni(ell(x + 5, y, 5, 3), ell(x + 11, y + 1, 4, 4), ell(x + 16, y - 1, 5, 3)), (a, b) => rnd(a * 3 + b * 7) > 0.45 ? 1 : 0, 1);
      if (i === 1) { const cx = x + 13, cy = y + 24; const sp = []; for (let k = 0; k < 24; k++) { const q = k * 0.45, r = 1 + k * 0.28; sp.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } path(sp, 3, W); path(sp, 1, K); }
    }
    line(131, 118, 142, 108, 2, K); line(142, 108, 142, 134, 2, K);
  });
  return play(48, (t, p, a) => {
    const surf = x => 46 + Math.sin(x * 0.11 + a * 2) * 2.4;
    for (let y = 46; y < 140; y++) for (let x = 14; x < 143; x++) if (y > surf(x)) px(x, y, dith(x, y, 0.36 + (y - 46) / 230));
    blit(steps);
    const net = (x, y) => {
      const u = Math.sin(x * 0.21 + Math.sin(y * 0.17 + a) * 2) + Math.sin(y * 0.27 + Math.sin(x * 0.13 - a) * 2);
      return Math.abs(u) < 0.19;
    };
    for (let y = 50; y < 136; y++) for (let x = 16; x < 141; x++) {
      if (y <= surf(x) + 2 || !net(x, y)) continue;
      const k = y * S + x;
      if (!steps[k]) G[k] = W;
      else {
        const n = Math.floor((x - 16) / 23), top = 58 + n * 15;
        if (n >= 0 && n < 5 && y > top - 8 && y < top - 1 && steps[k] === W) G[k] = K;
      }
    }
    for (let x = 12; x <= 144; x++) {
      const y = Math.round(surf(x));
      px(x, y - 1, K); px(x, y, K); px(x, y + 1, W); px(x, y + 2, mod(x + t, 12) < 6 ? W : K);
    }
    for (let y = surf(12); y <= 140; y++) { px(12, y, K); px(13, y, K); px(143, y, K); px(144, y, K); }
    line(12, 140, 144, 140, 2, K);
    const fx = 112 + Math.sin(a) * 14, d = Math.cos(a) >= 0 ? 1 : -1, fy = 68 + Math.sin(a * 2) * 3;
    part(uni(ell(fx, fy, 10, 6), poly([[fx - d * 7, fy], [fx - d * 17, fy - 7], [fx - d * 15, fy], [fx - d * 17, fy + 7]])), ramp(fx, fy - 6, fx, fy + 6, 0.9, 0.05), 2);
    disc(fx + d * 5, fy - 1, 2, W); px(fx + d * 5, fy - 1, K); line(fx - d, fy - 3, fx - d, fy + 3, 1, W);
    for (let i = 0; i < 4; i++) {
      const u = mod(t + i * 12, 48) / 48;
      bubble(96 + i * 11 + Math.sin(u * TAU * 2) * 2, 96 - u * 44, 1.6 + i % 2 * 1.4);
    }
    for (const [x, y, ph] of [[82, 39, 0], [112, 37, 20], [134, 42, 34]]) {
      const g = mod(t + ph, 48);
      if (g < 12) spark(x, y, 5 - Math.abs(g - 6) * 0.8);
    }
  });
})();
return submerged_ruin_steps_mono;
},
function(){
const bg_alpine_meadow_haystacks_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const view = rrect(14, 20, 128, 116, 9);
  const inside = (x, y) => x >= 17 && x <= 139 && y >= 23 && y <= 133;
  const sky = layer(() => {
    part(view, (x, y) => y % 3 === 0 ? clamp(0.75 - (y - 20) / 62) : (x + y) % 4 === 0 && y < 42 ? 0.5 : 0, 0);
  });
  const land = layer(() => {
    CLIP = inside;
    const peak = (x, y, w, h) => {
      part(poly([[x - w, y + h], [x, y], [x + w, y + h]]), 0.62);
      part(poly([[x - w, y + h], [x, y], [x - w * 0.05, y + h * 0.4], [x + w * 0.12, y + h]]), 0.2, 1);
      part(poly([[x - w * 0.42, y + h * 0.42], [x, y], [x + w * 0.42, y + h * 0.42], [x + w * 0.2, y + h * 0.33], [x + w * 0.05, y + h * 0.52], [x - w * 0.12, y + h * 0.34], [x - w * 0.26, y + h * 0.48]]), 0, 1);
    };
    peak(48, 40, 36, 44);
    peak(112, 46, 34, 40);
    peak(82, 56, 26, 30);
    part(poly([[14, 76], [36, 70], [58, 80], [88, 74], [116, 82], [142, 72], [142, 136], [14, 136]]), (x, y) => x % 4 === 0 && y % 2 === 0 ? 0.7 : 0.22);
    for (let x = 22; x < 138; x += 14) {
      const y = 78 + Math.round(Math.sin(x * 0.11) * 4) + (x % 3) * 2;
      part(poly([[x - 4, y + 7], [x, y - 4], [x + 4, y + 7]]), 0.8, 1);
    }
    part(poly([[14, 100], [40, 90], [76, 94], [110, 88], [142, 98], [142, 136], [14, 136]]), ramp(78, 90, 78, 136, 0.04, 0.4));
    const stack = (x, y, w, h) => {
      part(ell(x + 6, y + 1, w + 3, 5), 0.85, 0);
      const dome = uni(poly([[x - w, y - h * 0.16], [x - w * 0.72, y - h * 0.5], [x - 3, y - h], [x + 3, y - h], [x + w * 0.72, y - h * 0.5], [x + w, y - h * 0.16]]), ell(x, y - h * 0.16, w, h * 0.17));
      part(dome, ball(x - w * 0.3, y - h * 0.5, w * 1.5, h, 0, 0.3), 3);
      CLIP = (a, b) => inside(a, b) && dome[4](a, b) && dome[4](a - 2, b) && dome[4](a + 2, b) && dome[4](a, b + 2);
      for (let row = 0; row < 7; row++) {
        const yy = y - h + 9 + row * h * 0.135;
        for (let k = -w; k <= w; k += 5) {
          const xx = x + k + (row % 2) * 2 + rnd(row * 31 + k) * 2;
          line(xx, yy + rnd(k + row) * 3, xx + (xx - x) * 0.14, yy + 5 + rnd(k * 3 + row) * 2, 1, K);
        }
      }
      CLIP = inside;
      for (const f of [0.6, 0.32]) {
        const half = w * (1 - f) * 1.12;
        for (let k = -half; k <= half; k += 1) px(x + k, y - h * f + Math.abs(mod(k, 6) - 3), K);
      }
      line(x, y - h - 8, x, y - h + 2, 3, K); px(x, y - h - 6, W); px(x, y - h - 5, W);
    };
    stack(106, 110, 17, 34);
    stack(46, 122, 22, 44);
    stack(84, 100, 10, 20);
    CLIP = null;
  });
  return play(48, (t, p, a) => {
    blit(sky);
    CLIP = inside;
    for (let i = -1; i < 2; i++) {
      const x = 46 + i * 128 + p * 128;
      part(uni(ell(x, 36, 12, 8), ell(x + 11, 32, 10, 9), ell(x + 22, 37, 11, 7), rrect(x - 6, 37, 32, 7, 3)), ramp(x, 30, x, 46, 0, 0.3), 1);
      part(uni(ell(x + 68, 46, 9, 5), ell(x + 77, 43, 8, 6), ell(x + 86, 47, 8, 4)), 0.05, 1);
    }
    blit(land);
    CLIP = inside;
    for (let i = 0; i < 18; i++) {
      const x = 19 + i * 6.8 + rnd(i) * 3, y = 128 + rnd(i + 20) * 7, w = Math.sin(a * 2 - x * 0.07) * 3;
      line(x, y, x + w, y - 8 - rnd(i + 8) * 4, 1, K);
      line(x, y, x - 2 + w * 0.6, y - 5, 1, K);
      line(x + 1, y, x + 1 + w, y - 7, 1, W);
    }
    for (const [x, y] of [[72, 124], [112, 122], [128, 112], [24, 108], [96, 130]]) {
      const w = Math.round(Math.sin(a * 2 - x * 0.07) * 1.5);
      disc(x + w, y, 3.5, K); disc(x + w, y, 2.2, W); px(x + w, y, K);
    }
    CLIP = null;
    path([[23, 20], [133, 20]], 3, K);
    part(sub(view, rrect(19, 25, 118, 106, 5)), 0, 1);
    part(sub(rrect(16, 22, 124, 112, 7), rrect(19, 25, 118, 106, 5)), 0.5, 0);
  });
})();
return bg_alpine_meadow_haystacks_mono;
},
function(){
const person_bird_bander_ranger_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const boots = layer(() => {
    part(poly([[56, 108], [77, 108], [75, 134], [57, 134]]), cylx(56, 77, 0.3, 0.85));
    part(poly([[81, 108], [102, 108], [101, 134], [83, 134]]), cylx(81, 102, 0.3, 0.85));
    part(uni(rrect(48, 130, 29, 12, 5), rrect(58, 126, 18, 8, 2)), ball(56, 132, 20, 12, 0.45, 1));
    part(uni(rrect(81, 130, 29, 12, 5), rrect(82, 126, 18, 8, 2)), ball(89, 132, 20, 12, 0.45, 1));
    line(51, 139, 74, 139, 1, W); line(84, 139, 107, 139, 1, W);
  });
  return play(48, (t, p, a) => {
    const lift = Math.round(ease((Math.sin(a) + 0.4) * 1.3) * -4);
    const br = Math.sin(a * 2) > 0.3 ? -1 : 0;
    blit(boots);
    part(poly([[58, 72 + br], [99, 72 + br], [106, 112], [52, 112]]), cylx(50, 108, 0.05, 0.45));
    part(poly([[60, 72 + br], [72, 72 + br], [76, 92], [76, 113], [54, 113]]), cylx(46, 90, 0.35, 0.75));
    part(poly([[97, 72 + br], [85, 72 + br], [81, 92], [81, 113], [104, 113]]), cylx(70, 112, 0.35, 0.8));
    for (const x of [57, 84]) { part(rrect(x, 97, 16, 11, 2), 0.4, 1); line(x + 1, 100, x + 15, 100, 1, K); px(x + 8, 102, W); }
    part(rrect(60, 88, 11, 14, 1), 0, 1);
    for (let y = 92; y < 101; y += 3) line(62, y, 68, y, 1, K);
    line(65, 82, 63, 90, 2, K);
    part(rrect(58, 108, 42, 7, 1), 0.92, 1);
    part(rrect(74, 108, 9, 7, 1), 0, 1);
    part(ell(78, 56 + br, 24, 22), ball(72, 52, 36, 34, 0, 0.18));
    for (const s of [-1, 1]) {
      part(ell(78 + s * 24, 58 + br, 5, 7), 0.15);
      part(poly([[78 + s * 25, 40], [78 + s * 25, 54], [78 + s * 21, 50], [78 + s * 18, 44]]), 0.85, 1);
    }
    path(bez([73, 71 + br], [78, 75 + br], [83, 71 + br]), 2, K);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) px(78 + s * 17 + k * 2, 67 + br - k, K);
    for (const s of [-1, 1]) {
      const x = 78 + s * 12;
      part(cap(x, 56 + lift, x, 64 + lift, 10, 11), cylx(x - 11, x + 11, 0.2, 0.8));
      part(ell(x, 64 + lift, 9, 8), 0.5);
      part(ell(x, 64 + lift, 6, 5.5), ramp(x - 6, 59 + lift, x + 6, 69 + lift, 0.1, 0.8), 1);
      line(x - 3, 63 + lift, x, 61 + lift, 2, W);
      tube([[78 + s * 24, 80 + br], [78 + s * 32, 92], [78 + s * 22, 72 + lift]], 10);
      line(78 + s * 33, 87, 78 + s * 27, 95, 2, K);
      part(ell(78 + s * 22, 68 + lift, 6, 8, s * 0.4), 0.08);
      line(78 + s * 24, 67 + lift, 78 + s * 17, 66 + lift, 1, K);
      line(78 + s * 24, 71 + lift, 78 + s * 18, 71 + lift, 1, K);
    }
    part(rrect(73, 55 + lift, 10, 6, 1), 0.7, 1);
    part(ell(78, 29 + br, 25, 18), ball(70, 26, 34, 26, 0.08, 0.8));
    part(inter(ell(78, 29 + br, 25, 18), rrect(52, 30 + br, 52, 8)), 0.95, 1);
    part(ell(78, 39 + br, 42, 7), ramp(36, 36, 120, 44, 0.02, 0.45));
    path(bez([42, 39 + br], [78, 45 + br], [114, 39 + br]), 1, K);
    const sw = Math.sin(a * 2) * 3;
    line(100, 80 + br, 108 + sw * 0.5, 70 + br, 3, K);
    for (const [s, len] of [[-1, 9], [1, 11]]) {
      const x = 108 + sw * 0.5, y = 70 + br;
      const lf = poly([[x, y], [x + s * len * 0.4 + sw, y - 8], [x + s * len * 1.3 + sw, y - 9], [x + s * len * 0.8 + sw, y - 1]]);
      part(lf, s < 0 ? 0.3 : 0.55, 1);
      line(x, y, x + s * len + sw, y - 7, 1, K);
    }
    const bx = 121 + Math.sin(a) * 4, by = 22 + Math.sin(a * 2) * 4, fl = Math.sin(a * 6);
    part(poly([[bx + 8, by], [bx + 21, by - 4], [bx + 18, by + 3], [bx + 7, by + 5]]), 0.8, 1);
    part(ell(bx, by + 2, 11, 8), ball(bx - 3, by - 2, 15, 12, 0, 0.6));
    part(ell(bx - 7, by - 3, 7, 6.5), 0.75);
    disc(bx - 9, by - 4, 1.8, W); px(bx - 9, by - 4, K);
    part(poly([[bx - 13, by - 4], [bx - 20, by - 1], [bx - 13, by]]), 0, 1);
    part(poly([[bx - 2, by], [bx + 10, by - 1], [bx + 8, by - fl * 13], [bx + 2, by - fl * 8]]), 0.45);
    [[30, 62, 0], [24, 92, 24]].forEach(n => {
      const u = mod(t + n[2], 48) / 48;
      if (u < 0.7) note(n[0] + Math.sin(u * TAU) * 3, n[1] - u * 16);
    });
  });
})();
return person_bird_bander_ranger_mono;
},
function(){
const pachisi_cross_cloth_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const M = (u, v) => [78 + u + v * 0.04 * u / 60, 94 + v * 0.66];
  const quad = (u0, v0, u1, v1) => poly([M(u0, v0), M(u1, v0), M(u1, v1), M(u0, v1)]);
  const cloth = layer(() => {
    const cross = d => poly([[-21 + d, -61 + d], [21 - d, -61 + d], [21 - d, -21 + d], [61 - d, -21 + d], [61 - d, 21 - d], [21 - d, 21 - d], [21 - d, 61 - d], [-21 + d, 61 - d], [-21 + d, 21 - d], [-61 + d, 21 - d], [-61 + d, -21 + d], [-21 + d, -21 + d]].map(q => M(q[0], q[1])));
    const full = cross(0);
    const low = poly([[-21, -55], [21, -55], [21, -15], [61, -15], [61, 27], [21, 27], [21, 67], [-21, 67], [-21, 27], [-61, 27], [-61, -15], [-21, -15]].map(q => M(q[0], q[1])));
    part(low, 0.9);
    part(full, 0.55);
    part(cross(4), 0.05, 1);
    const cell = (u, v, k) => {
      const tone = k === 1 ? 0.55 : 0.04;
      part(quad(u, v, u + 11, v + 10), tone, 1);
    };
    for (let c = 0; c < 3; c++) for (let r = 0; r < 4; r++) {
      const u = -17 + c * 11.5, mark = c === 1 ? 1 : 0;
      cell(u, -57 + r * 9.6, r === 1 && c !== 1 ? 1 : mark);
      cell(u, 19 + r * 9.6, r === 2 && c !== 1 ? 1 : mark);
    }
    for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) {
      const v = -17 + r * 11.5, mark = r === 1 ? 1 : 0;
      cell(-56 + c * 9.6, v, c === 1 && r !== 1 ? 1 : mark);
      cell(19 + c * 9.6, v, c === 2 && r !== 1 ? 1 : mark);
    }
    part(quad(-17, -17, 17, 17), 0.9, 1);
    part(poly([M(0, -15), M(15, 0), M(0, 15), M(-15, 0)]), 0, 1);
    part(poly([M(0, -8), M(8, 0), M(0, 8), M(-8, 0)]), 0.6, 1);
    for (const [u, v] of [[-19, -59], [19, -59], [-19, 59], [19, 59], [-59, -19], [-59, 19], [59, -19], [59, 19]]) {
      const q = M(u, v); disc(q[0], q[1], 3, K); disc(q[0], q[1], 1.2, W);
      for (let k = -3; k <= 3; k += 3) line(q[0] + k, q[1] + 4, q[0] + k, q[1] + 8, 1, K);
    }
  });
  const pawn = (x, y, tone) => {
    part(ell(x + 4, y + 1, 12, 4), 0.85, 0);
    part(uni(poly([[x - 10, y - 2], [x - 4, y - 25], [x + 4, y - 25], [x + 10, y - 2]]), ell(x, y - 2, 10, 4.5)), (a, b) => clamp(cylx(x - 10, x + 10, 0, 0.5)(a) + tone));
    part(ell(x, y - 27, 7, 7), ball(x - 2, y - 30, 9, 9, tone * 0.8, clamp(tone + 0.6)));
    line(x - 3, y - 30, x - 2, y - 31, 2, W);
    path([[x - 6, y - 7], [x, y - 5], [x + 6, y - 7]], 1, tone > 0.5 ? W : K);
  };
  const cowrie = (x, y, rot) => {
    part(ell(x, y, 11, 8, rot), ball(x - 3, y - 3, 14, 11, 0, 0.45));
    const c = Math.cos(rot), s = Math.sin(rot);
    line(x - c * 8, y - s * 8, x + c * 8, y + s * 8, 3, K);
    for (let k = -6; k <= 6; k += 3) line(x + c * k + s * 3, y + s * k - c * 3, x + c * k - s * 3, y + s * k + c * 3, 1, K);
  };
  return play(48, (t, p, a) => {
    blit(cloth);
    pawn(78, 66, 0.55);
    pawn(36, 98, 0.85);
    pawn(122, 98, 0.02);
    const u = clamp((t - 8) / 14), back = clamp((t - 32) / 14);
    const step = ease(u) - ease(back);
    const hop = Math.sin(u * Math.PI) * 11 + Math.sin(back * Math.PI) * 11;
    pawn(78, 138 - step * 15 - hop, 0.3);
    const b = mod(t, 24) / 24;
    const jump = b < 0.6 ? Math.sin(b / 0.6 * Math.PI) * 16 : 0;
    part(ell(36, 130, 10 - jump * 0.2, 3), 0.6, 0);
    cowrie(36, 125 - jump, b < 0.6 ? ease(b / 0.6) * Math.PI - 0.3 : -0.3 + Math.PI);
    cowrie(120, 126, 0.5);
    cowrie(133, 115, -0.8);
    if (mod(t, 24) >= 14 && mod(t, 24) < 20) { line(20, 130, 14, 132, 2, K); line(52, 130, 58, 132, 2, K); line(22, 122, 17, 118, 2, K); }
  });
})();
return pachisi_cross_cloth_mono;
},
function(){
const electric_multi_cooker_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const pot = layer(() => {
    part(rrect(12, 76, 26, 14, 5), 0.85);
    part(rrect(118, 76, 26, 14, 5), 0.85);
    part(rrect(38, 128, 18, 13, 3), 0.95); part(rrect(100, 128, 18, 13, 3), 0.95);
    part(rrect(26, 66, 104, 68, 18), cylx(26, 130, 0, 0.82));
    part(rrect(26, 114, 104, 20, 9), cylx(26, 130, 0.55, 1));
    for (const x of [38, 41, 114]) line(x, 74, x, 110, 1, W);
    part(rrect(22, 62, 112, 11, 5), cylx(22, 134, 0.05, 0.7));
    part(inter(ell(78, 63, 52, 26), rrect(20, 30, 116, 33)), ball(64, 46, 64, 32, 0.5, 1));
    path(bez([36, 54], [46, 42], [66, 40]), 2, W);
    path(bez([34, 59], [78, 63], [122, 59]), 2, W);
    part(rrect(58, 27, 40, 8, 3), 0.9);
    part(rrect(62, 32, 7, 9, 1), 0.8); part(rrect(87, 32, 7, 9, 1), 0.8);
    line(62, 29, 92, 29, 1, W);
    part(rrect(52, 78, 52, 48, 7), 0.92);
    part(rrect(59, 83, 38, 15, 2), 0.08, 1);
    part(ell(78, 112, 10, 10), 0.4);
    part(ell(78, 112, 6, 6), 0.08, 1);
    disc(76, 110, 1.6, W);
    for (const [x, y] of [[60, 107], [60, 118], [96, 107], [96, 118]]) { disc(x, y, 3.4, W); disc(x, y, 1.2, K); }
  });
  return play(48, (t, p, a) => {
    part(ell(78, 141, 58, 5), 0.45, 0);
    blit(pot);
    for (let i = 0; i < 6; i++) {
      const h = 2 + Math.abs(Math.sin(a * 2 + i * 0.9)) * 7;
      line(64 + i * 5, 95, 64 + i * 5, 95 - h, 3, K);
    }
    if (mod(t, 16) < 10) disc(92, 87, 1.6, K);
    const wob = Math.round(Math.sin(a * 8) * 1.6);
    part(rrect(102, 34, 10, 14, 2), 0.3);
    part(rrect(96 + wob, 27, 22, 10, 4), hatch(3, 2), 2);
    line(100 + wob, 30, 110 + wob, 30, 1, W);
    for (let i = 0; i < 5; i++) {
      const u = mod(t + i * 48 / 5, 48) / 48;
      const x = 114 + u * 16 + Math.sin(u * TAU * 2 + i) * 3, y = 27 - Math.sqrt(u) * 13, r = 2 + Math.sin(u * Math.PI) * 9;
      if (u < 0.93) part(uni(ell(x, y, r, r * 0.85), ell(x + r * 0.7, y + r * 0.3, r * 0.6, r * 0.6), ell(x - r * 0.6, y + r * 0.4, r * 0.55, r * 0.55)), ramp(x, y, x + r, y + r, 0, 0.3), 1);
    }
    if (mod(t, 24) < 9) {
      const k = mod(t, 24);
      line(94 - k, 25 - k, 89 - k, 21 - k, 2, K);
      line(96, 21 - k, 94, 15 - k * 0.4, 2, K);
    }
  });
})();
return electric_multi_cooker_mono;
},
function(){
const alphabet_letter_stamps_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const lid = layer(() => {
    part(poly([[30, 34], [126, 34], [132, 84], [24, 84]]), cylx(24, 132, 0.25, 0.7));
    part(poly([[36, 40], [120, 40], [124, 78], [32, 78]]), 0.32, 1);
    for (const y of [52, 65]) { path([[40, y], [62, y - 2], [88, y + 1], [116, y - 1]], 1, K); }
    part(poly([[16, 84], [140, 84], [142, 118], [14, 118]]), 0.4);
    for (let i = 1; i < 4; i++) { line(16 + i * 31, 86, 14 + i * 32, 116, 5, K); line(16 + i * 31, 86, 14 + i * 32, 116, 3, W); }
    line(18, 101, 138, 101, 4, K); line(18, 101, 138, 101, 2, W);
  });
  const front = layer(() => {
    part(rrect(14, 114, 128, 24, 4), ramp(14, 114, 14, 138, 0.12, 0.55));
    for (const y of [121, 129]) path(bez([18, y], [70, y + 4], [138, y - 1]), 1, K);
    part(rrect(68, 118, 20, 12, 3), 0.85);
    part(ell(78, 124, 4, 3), 0, 1);
    for (const x of [18, 130]) part(rrect(x, 116, 8, 20, 1), 0.65, 1);
  });
  const stamp = (x, y, sym) => {
    part(rrect(x - 11, y - 8, 22, 9, 2), 0.95);
    line(x - 7, y - 6, x + 6, y - 6, 1, W);
    part(rrect(x - 11, y - 20, 22, 14, 3), cylx(x - 11, x + 11, 0.02, 0.6));
    disc(x, y - 13, 3, K);
    if (sym % 2) disc(x, y - 13, 1.2, W);
    part(poly([[x - 5, y - 19], [x - 3, y - 28], [x + 3, y - 28], [x + 5, y - 19]]), cylx(x - 5, x + 5, 0.1, 0.8), 1);
    part(ell(x, y - 32, 8.5, 8), ball(x - 2, y - 35, 11, 10, 0, 0.75));
    disc(x - 3, y - 35, 1.5, W);
  };
  return play(48, (t, p, a) => {
    blit(lid);
    for (let i = 0; i < 4; i++) stamp(33 + i * 30, 94, i);
    const u = clamp((t - 6) / 30);
    const up = t >= 6 && t < 36 ? Math.sin(u * Math.PI) * 30 : 0;
    const bounce = t >= 36 && t < 42 ? Math.sin((t - 36) / 6 * Math.PI) * 4 : 0;
    stamp(33, 115, 1); stamp(63, 115, 0); stamp(123, 115, 1);
    part(rrect(83, 108, 22, 9, 1), 0.9, 1);
    stamp(93, 115 - up - bounce, 0);
    if (up > 14) {
      part(rrect(83, 115 - up - 2, 22, 6, 2), 0.2, 2);
      for (const dx of [-7, 0, 7]) line(93 + dx, 122 - up, 93 + dx * 1.3, 127 - up, 1, K);
    }
    blit(front);
    if (t >= 36 && t < 44) { spark(79, 82, 5 - Math.abs(t - 40)); spark(109, 92, 4 - Math.abs(t - 40)); }
    const g = mod(t - 10, 48);
    if (g < 10) spark(132, 30, 6 - Math.abs(g - 5));
  });
})();
return alphabet_letter_stamps_mono;
},
function(){
const apothecary_scale_counter_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const cabinet = layer(() => {
    part(rrect(30, 130, 16, 12, 3), 0.9); part(rrect(110, 130, 16, 12, 3), 0.9);
    part(rrect(24, 24, 108, 110, 3), cylx(24, 132, 0.45, 0.92));
    part(rrect(18, 15, 120, 11, 3), cyly(15, 26, 0.1, 0.75));
    part(rrect(22, 25, 112, 6, 1), 0.3, 1);
    for (let x = 27; x < 130; x += 6) px(x, 28, K);
    for (const x0 of [30, 80]) {
      part(rrect(x0, 34, 46, 68, 2), 0.06);
      for (let y = 38; y < 98; y++) for (let x = x0 + 4; x < x0 + 42; x++) if ((x + y * 2) % 8 === 0 && y % 2 === 0) px(x, y, K);
    }
    const bottle = (x, y, w, h, kind, tone) => {
      part(rrect(x - 3, y - h - 6, 6, 8, 1), tone, 1);
      part(rrect(x - 4, y - h - 9, 8, 4, 1), 0.85, 1);
      const sh = kind === 1 ? ell(x, y - h / 2, w / 2 + 1, h / 2) : rrect(x - w / 2, y - h, w, h, kind === 2 ? 1 : 4);
      part(sh, cylx(x - w / 2, x + w / 2, tone * 0.5, Math.min(1, tone + 0.35)), 1);
      part(rrect(x - w / 2 + 2, y - h * 0.62, w - 4, h * 0.36, 1), 0, 1);
      line(x - w / 2 + 3, y - h * 0.44, x + w / 2 - 3, y - h * 0.44, 1, K);
      line(x - w / 2 + 2, y - h + 3, x - w / 2 + 2, y - h * 0.68, 1, W);
    };
    for (const x0 of [30, 80]) {
      const f = x0 > 50;
      bottle(x0 + 11, 63, 12, 18, 0, f ? 0.4 : 0.85);
      bottle(x0 + 24, 63, 10, 14, 2, f ? 0.9 : 0.25);
      bottle(x0 + 36, 63, 12, 16, 1, f ? 0.3 : 0.6);
      bottle(x0 + 12, 97, 14, 16, 1, f ? 0.75 : 0.35);
      bottle(x0 + 28, 97, 10, 21, 0, f ? 0.25 : 0.9);
      bottle(x0 + 39, 97, 9, 13, 2, f ? 0.85 : 0.4);
      part(rrect(x0 + 2, 63, 42, 5, 1), 0.75, 1);
      part(rrect(x0 + 2, 96, 42, 5, 1), 0.75, 1);
    }
    part(rrect(73, 34, 10, 68, 1), cylx(73, 83, 0.25, 0.8), 1);
    disc(73, 70, 3, K); disc(73, 70, 1.5, W); disc(84, 70, 3, K); disc(84, 70, 1.5, W);
    part(rrect(22, 104, 112, 6, 1), 0.15, 1);
    for (const x0 of [30, 80]) {
      part(rrect(x0, 112, 46, 19, 2), 0.5);
      part(rrect(x0 + 4, 115, 38, 13, 1), 0.7, 1);
      part(ell(x0 + 23, 121, 6, 4), 0, 1);
      line(x0 + 20, 121, x0 + 26, 121, 1, K);
    }
  });
  return play(48, (t) => {
    blit(cabinet);
    const s = t * 4.2 - 30;
    for (let y = 36; y < 100; y++) for (let x = 32; x < 124; x++) {
      if (x > 71 && x < 85) continue;
      const d = x + y * 0.55 - s - 40;
      if ((d >= 0 && d < 7) || (d >= 11 && d < 14)) {
        if (G[y * S + x] === K) px(x, y, (x + y) % 2 ? W : K);
        else px(x, y, W);
      }
      if (d === Math.floor(d) && d >= -2 && d < 0 && y % 2) px(x, y, K);
    }
    if (t >= 30 && t < 40) spark(118, 40, 6 - Math.abs(t - 35));
    if (t >= 8 && t < 18) spark(36, 44, 5 - Math.abs(t - 13));
  });
})();
return apothecary_scale_counter_mono;
},
function(){
const usb_midi_breath_pipe_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const ax = 44, ay = 112, bx = 118, by = 38;
  const at = (u, v) => [ax + (bx - ax) * u + v * 0.707, ay + (by - ay) * u + v * 0.707];
  const pipe = layer(() => {
    const c0 = at(0, 0), c1 = at(1, 0);
    path(bez([c0[0], c0[1]], [20, 134], [46, 136]), 7, K);
    path(bez([46, 136], [72, 138], [62, 122]), 7, K);
    path(bez([c0[0], c0[1]], [20, 134], [46, 136]), 2, W);
    path(bez([46, 136], [72, 138], [62, 122]), 2, W);
    part(poly([[56, 112], [66, 108], [72, 122], [62, 127]]), 0.85);
    part(poly([[56, 112], [66, 108], [61, 99], [52, 103]]), 0.1);
    line(56, 104, 58, 108, 2, K); line(61, 102, 63, 105, 2, K);
    part(cap(c0[0], c0[1], c1[0], c1[1], 13, 12), (x, y) => {
      const v = ((x - ax) + (y - ay)) * 0.707;
      return clamp(v < -3 ? 0.05 + (-v - 9) * 0.04 : (v + 3) / 14);
    });
    for (const [u, w] of [[0.02, 0.1], [0.85, 0.93]]) {
      part(poly([at(u, -14), at(w, -14), at(w, 14), at(u, 14)]), (x, y) => clamp(0.65 + ((x - ax) + (y - ay)) * 0.02), 2);
    }
    const s0 = at(0.14, -2), s1 = at(0.82, -2);
    part(cap(s0[0], s0[1], s1[0], s1[1], 4.5), 1, 1);
    for (let i = 0; i < 6; i++) {
      const q = at(0.19 + i * 0.118, 9);
      part(ell(q[0], q[1], 4.6, 4.6), ball(q[0] - 1.5, q[1] - 1.5, 6, 6, 0, 0.8), 1);
    }
    const m0 = at(0.98, 0), m1 = at(1.13, 0), m2 = at(1.2, 7);
    part(cap(m0[0], m0[1], m1[0], m1[1], 9, 6), ball(m0[0], m0[1], 14, 14, 0.5, 1));
    part(cap(m1[0], m1[1], m2[0], m2[1], 5, 3.5), 0.9);
    line(m0[0] - 3, m0[1] - 6, m1[0] - 3, m1[1] - 3, 2, W);
    const h0 = at(0.1, -9), h1 = at(0.83, -9);
    line(h0[0], h0[1], h1[0], h1[1], 1, W);
  });
  return play(48, (t, p, a) => {
    blit(pipe);
    for (let i = 0; i < 40; i++) {
      const u = 0.15 + i / 39 * 0.66;
      const wave = Math.sin(u * 20 - a * 3);
      const q = at(u, -2 + wave * 1.6);
      if (wave > -0.45) disc(q[0], q[1], wave > 0.6 ? 2.2 : 0.8, W);
    }
    for (let i = 0; i < 3; i++) {
      const u = mod(t + i * 16, 48) / 48, r = 5 + u * 9;
      if (u < 0.7) for (let q = -1.5; q <= -0.1; q += 0.07) {
        const x = 128 + Math.cos(q) * r, y = 24 + Math.sin(q) * r;
        px(x, y, K); px(x + 1, y, K);
      }
    }
    [[38, 58, 0], [62, 32, 20], [116, 100, 34], [128, 74, 10]].forEach(n => {
      const u = mod(t + n[2], 48) / 48;
      if (u < 0.75) note(n[0] + Math.sin(u * TAU) * 3, n[1] - u * 17);
    });
  });
})();
return usb_midi_breath_pipe_mono;
},
function(){
const seismic_shake_table_mono = (() => {
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const W = 1, K = 2, TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DT = new Uint16Array(S * S);
  let G = new Uint8Array(S * S);
  let CLIP = null;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dith = (x, y, d) => d * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !CLIP(x, y))) return;
    G[y * S + x] = c;
  }

  const ell = (cx, cy, rx, ry, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    return [cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return u * u / (rx * rx) + v * v / (ry * ry) <= 1;
    }];
  };
  const poly = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    }];
  };
  const rrect = (x, y, w, h, r = 0) => [x, y, x + w, y + h, (a, b) => {
    if (a < x || a > x + w || b < y || b > y + h) return false;
    const dx = Math.max(x + r - a, 0, a - (x + w - r)), dy = Math.max(y + r - b, 0, b - (y + h - r));
    return dx * dx + dy * dy <= r * r + 0.5;
  }];
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, r = Math.max(r0, r1);
    return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / l);
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, q = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= q * q;
    }];
  };
  const uni = (...s) => [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])), (x, y) => s.some(a => a[4](x, y))];
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3]), (x, y) => a[4](x, y) && b[4](x, y)];
  const sub = (a, b) => [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)];

  function part(sh, tone = 0, ol = 2) {
    const x0 = Math.max(0, Math.floor(sh[0]) - 1), y0 = Math.max(0, Math.floor(sh[1]) - 1);
    const x1 = Math.min(S - 1, Math.ceil(sh[2]) + 1), y1 = Math.min(S - 1, Math.ceil(sh[3]) + 1);
    const test = sh[4];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) DT[y * S + x] = test(x, y) ? 999 : 0;
    const at = (x, y) => x < x0 || y < y0 || x > x1 || y > y1 ? 0 : DT[y * S + x];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (DT[i]) DT[i] = Math.min(DT[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (!DT[i]) continue;
      DT[i] = Math.min(DT[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
      if (CLIP && !CLIP(x, y)) continue;
      G[i] = DT[i] <= ol * 3 ? K : dith(x, y, typeof tone === "number" ? tone : tone(x, y, DT[i] / 3));
    }
  }

  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return hi - (hi - lo) * clamp((-nx * 0.5 - ny * 0.6 + nz * 0.62) * 1.12);
  };
  const cylx = (a, b, lo = 0, hi = 0.75) => x => {
    const u = (x - a) / (b - a);
    return lo + (hi - lo) * clamp(u < 0.3 ? (0.3 - u) * 1.5 : (u - 0.36) * 1.6);
  };
  const cyly = (a, b, lo = 0, hi = 0.75) => { const f = cylx(a, b, lo, hi); return (x, y) => f(y); };
  const ramp = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / l);
  };
  const mod = (v, m) => ((v % m) + m) % m;
  const hatch = (gap = 4, w = 1, dir = 1) => (x, y) => mod(x + dir * y, gap) < w ? 1 : 0;

  function disc(cx, cy, r, c = K) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6) px(x, y, c);
  }
  function line(x0, y0, x1, y1, w = 1, c = K) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        px(x + k, y + j, c);
      }
    }
  }
  function path(pts, w = 1, c = K) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function tube(pts, w, c = W) { path(pts, w + 2, K); path(pts, Math.max(1, w - 2), c); }
  const bez = (a, b, c, n = 16) => {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return r;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    line(x - r - 1, y, x + r + 1, y, 3, K);
    line(x, y - r - 1, x, y + r + 1, 3, K);
    disc(x, y, Math.max(1, r * 0.45) + 1, K);
    line(x - r, y, x + r, y, 1, W);
    line(x, y - r, x, y + r, 1, W);
    disc(x, y, Math.max(0, r * 0.45 - 0.5), W);
  }
  function bubble(x, y, r) {
    disc(x, y, r, K);
    if (r > 1.4) disc(x, y, r - 1.4, W);
    if (r > 3) px(x + r * 0.35, y + r * 0.35, K);
  }
  function note(x, y) {
    disc(x, y + 9, 3.5, W); disc(x, y + 9, 2.6, K);
    line(x + 3, y + 9, x + 3, y - 2, 2, K);
    path([[x + 3, y - 2], [x + 8, y + 1], [x + 8, y + 5]], 2, K);
  }

  function layer(fn) {
    const keep = G;
    G = new Uint8Array(S * S);
    fn();
    const r = G;
    G = keep;
    return r;
  }
  function blit(src, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = src[y * S + x];
      if (v) px(x + dx, y + dy, v);
    }
  }
  function play(period, render) {
    const cache = new Array(period);
    return function (frame = 0) {
      const t = mod(Math.floor(frame), period);
      let f = cache[t];
      if (!f) {
        G = new Uint8Array(S * S);
        render(t, t / period, t / period * TAU);
        f = cache[t] = new Uint32Array(S * S);
        for (let i = 0; i < f.length; i++) f[i] = G[i] === K ? 0xff1a1010 : G[i] === W ? 0xfffbffff : 0;
      }
      out.set(f);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const floor = layer(() => {
    part(rrect(20, 128, 116, 13, 3), ramp(20, 128, 20, 141, 0.45, 0.95));
    line(24, 131, 132, 131, 1, W);
    for (let x = 28; x < 134; x += 20) disc(x, 136, 2, W);
  });
  return play(48, (t, p, a) => {
    const dx = Math.sin(a * 4) * 5;
    const tall = Math.sin(a * 4 - 1.7) * 9, short = Math.sin(a * 8 + 0.6) * 4;
    blit(floor);
    for (const x of [36, 78, 120]) {
      const pts = [[x, 128]];
      for (let i = 1; i < 6; i++) pts.push([x + dx * i / 6 + (i % 2 ? 9 : -9), 128 - i * 3.2]);
      pts.push([x + dx, 108]);
      path(pts, 4, K); path(pts, 1, W);
    }
    part(rrect(20 + dx, 98, 116, 13, 3), cyly(98, 111, 0.1, 0.7));
    for (let x = 29; x < 130; x += 14) { disc(x + dx, 105, 2.4, K); px(x + dx - 1, 104, W); }
    const tower = (x0, w, h, floors, sway) => {
      const off = y => dx + sway * Math.pow(Math.max(0, 98 - y) / h, 1.8);
      const q = (x, y) => [x + off(y), y];
      const strip = (xa, xb, ya, yb) => {
        const L = [], R = [];
        for (let i = 0; i <= 6; i++) { const y = ya + (yb - ya) * i / 6; L.push(q(xa, y)); R.unshift(q(xb, y)); }
        return poly([...L, ...R]);
      };
      part(strip(x0, x0 + w, 98 - h, 100), 0.03);
      part(strip(x0 + w * 0.7, x0 + w, 98 - h, 100), 0.55);
      const fh = h / floors;
      for (let i = 0; i < floors; i++) {
        const y = 98 - h + i * fh + 4;
        for (let k = 0; k < 2; k++) part(strip(x0 + 4 + k * w * 0.32, x0 + 4 + k * w * 0.32 + w * 0.22, y, y + fh - 6), 0.95, 0);
        part(strip(x0 + w * 0.76, x0 + w * 0.92, y, y + fh - 6), 0.95, 0);
        path([q(x0, y + fh - 4), q(x0 + w, y + fh - 4)], 1, K);
      }
      part(strip(x0 - 3, x0 + w + 3, 98 - h - 7, 98 - h), 0.6);
    };
    tower(36, 32, 72, 6, tall);
    tower(92, 36, 36, 3, short);
    line(52 + dx + tall, 19, 52 + dx + tall * 1.08, 14, 2, K);
    part(poly([[53 + dx + tall, 13], [65 + dx + tall, 16], [53 + dx + tall, 19]]), 0.5, 1);
    const hard = Math.abs(Math.cos(a * 4)) > 0.6;
    if (hard) {
      const s = Math.cos(a * 4) > 0 ? -1 : 1, x = 78 + dx + s * 60;
      line(x, 92, x + s * 3, 88, 2, K); line(x + s, 104, x + s * 4, 104, 2, K); line(x, 116, x + s * 3, 120, 2, K);
    }
    for (let i = 0; i < 3; i++) {
      const x = 110 + i * 9, y = 36 + (i % 2) * 6 + Math.sin(a * 4 + i) * 2;
      path([[x, y], [x + 3, y - 5], [x, y - 10], [x + 3, y - 15]], 2, K);
    }
  });
})();
return seismic_shake_table_mono;
}
]);
