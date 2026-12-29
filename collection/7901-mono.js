window.pixelBatch("7901-mono",[
function(){
const peak_flow_meter_mono = (() => {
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
    part(rrect(52, 92, 30, 46, 7), cylx(52, 82, 0.05, 0.75));
    for (let y = 104; y <= 128; y += 6) { line(57, y, 77, y, 2, K); line(57, y + 2, 77, y + 2, 1, W); }
    part(rrect(48, 90, 38, 9, 3), cylx(48, 86, 0.2, 0.85));
    part(rrect(122, 62, 18, 30, 3), cyly(62, 92, 0, 0.6));
    part(rrect(136, 58, 11, 38, 4), cyly(58, 96, 0.1, 0.8));
    part(rrect(22, 50, 106, 46, 12), cyly(50, 96, 0, 0.7));
    part(rrect(12, 54, 18, 38, 6), cyly(54, 92, 0.2, 0.9));
    line(18, 60, 18, 86, 1, W); line(23, 60, 23, 86, 1, K);
    part(rrect(32, 62, 86, 24, 4), 0);
    part(rrect(36, 71, 27, 11), hatch(3, 1), 1);
    part(rrect(62, 71, 27, 11), 0.5, 1);
    part(rrect(88, 71, 26, 11), (x, y) => (x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? 0 : 1, 1);
    for (let i = 0; i <= 16; i++) line(36 + i * 4.9, 65, 36 + i * 4.9, i % 4 ? 67 : 69, 1, K);
    line(34, 55, 112, 55, 2, W);
    part(rrect(34, 46, 86, 7, 2), 0.9, 1);
  });
  return play(48, (t) => {
    blit(base);
    const k = t < 6 ? 0 : t < 13 ? 1 - Math.pow(1 - (t - 6) / 7, 3) : t < 26 ? 1 : 1 - ease((t - 26) / 18);
    const x = Math.round(42 + k * 68);
    part(poly([[x - 9, 22], [x + 9, 22], [x + 9, 34], [x, 48], [x - 9, 34]]), (a, b) => a < x - 3 && b < 31 ? 0.15 : 0.85);
    line(x - 5, 26, x + 3, 26, 2, W);
    line(x, 49, x, 70, 3, K); line(x, 49, x, 69, 1, W);
    if (t >= 4 && t < 16) {
      for (let j = 0; j < 3; j++) {
        const u = mod(t - 4 + j * 4, 12) / 12;
        const sy = 46 + j * 30;
        line(151 - u * 6, sy + (j - 1) * 2, 146 - u * 7, sy + (j === 1 ? 0 : (1 - j) * 3), 2, K);
      }
    }
    if (t >= 13 && t < 22) spark(x + 17, 26, 5 - Math.abs(t - 17));
  });
})();
return peak_flow_meter_mono;
},
function(){
const toy_cloth_activity_cube_mono = (() => {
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

  const stitch = (a, b, c = W) => {
    const n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.2) / n, v = (i + 0.7) / n;
      line(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, 1, c);
    }
  };
  return play(48, (t, p, a) => {
    const s = Math.sin(a * 2);
    const sx = 1 + s * 0.045, sy = 1 - s * 0.065;
    const P = (x, y) => [78 + (x - 78) * sx, 134 + (y - 134) * sy];
    const Q = list => poly(list.map(q => P(q[0], q[1])));
    const tag = (x, y, dx, dy, tone, ph) => {
      const q = P(x, y), w = Math.sin(a * 3 + ph) * 3;
      const ex = q[0] + dx + (dy ? w : 0), ey = q[1] + dy + (dx ? w : 0);
      part(cap(q[0], q[1], ex, ey, 5.5, 6.5), tone);
      line(q[0] + dx * 0.55, q[1] + dy * 0.55, ex, ey, 2, tone > 0.5 ? W : K);
    };
    tag(31, 70, -14, 0, 0.15, 0); tag(30, 104, -13, 0, 0.85, 2);
    tag(70, 40, -2, -14, 0.45, 1); tag(112, 40, 4, -14, 0.9, 3);
    tag(127, 66, 13, 0, 0.1, 4); tag(128, 98, 13, 0, 0.55, 5);
    const sh = 56 + s * 6;
    part(ell(78, 140, sh, 6), 0.5, 0);
    part(Q([[28, 54], [54, 30], [72, 26], [126, 32], [100, 58], [64, 54]]), ramp(40, 56, 110, 28, 0.02, 0.22));
    part(Q([[98, 58], [126, 31], [132, 66], [128, 110], [100, 133], [96, 96]]), ramp(98, 60, 134, 110, 0.6, 0.85));
    part(Q([[30, 52], [66, 50], [100, 56], [104, 92], [100, 132], [64, 135], [31, 128], [25, 92]]), ball(P(58, 86)[0], P(58, 86)[1], 56 * sx, 56 * sy, 0.12, 0.62));
    stitch(P(36, 60), P(94, 64)); stitch(P(94, 64), P(95, 125), K); stitch(P(95, 125), P(37, 121)); stitch(P(37, 121), P(36, 60));
    stitch(P(56, 35), P(115, 35), K); stitch(P(106, 62), P(123, 45)); stitch(P(123, 45), P(123, 103));
    const m = P(65, 92);
    part(ell(m[0], m[1], 24 * sx, 24 * sy), ball(m[0] - 6, m[1] - 8, 40, 40, 0, 0.6));
    part(ell(m[0], m[1], 17 * sx, 17 * sy), ramp(m[0] - 14, m[1] - 14, m[0] + 14, m[1] + 14, 0, 0.5));
    const g = mod(t, 24) - 12;
    line(m[0] - 9 + g * 0.5, m[1] + 1, m[0] + 1 + g * 0.5, m[1] - 10, 3, W);
    line(m[0] + 2, m[1] + 8, m[0] + 8, m[1] + 2, 1, W);
    for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; disc(m[0] + Math.cos(q) * 21 * sx, m[1] + Math.sin(q) * 21 * sy, 1, K); }
    part(Q([[114, 54], [122, 76], [106, 80]]), 0);
    part(ell(P(116, 98)[0], P(116, 98)[1], 8, 11 * sy, -0.2), 0.12);
    part(Q([[78, 33], [87, 40], [101, 39], [92, 45], [96, 52], [84, 47], [70, 51], [76, 43], [66, 38], [78, 39]]), 0.55, 1);
  });
})();
return toy_cloth_activity_cube_mono;
},
function(){
const canoe_polo_helmet_mono = (() => {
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

  const shell = layer(() => {
    part(cap(44, 92, 74, 134, 4), 0.85);
    part(cap(98, 112, 74, 134, 4), 0.85);
    part(rrect(64, 128, 20, 12, 4), 0.6);
    const dome = inter(ell(72, 72, 55, 52), poly([[0, 0], [156, 0], [156, 66], [104, 74], [86, 98], [58, 108], [20, 100], [0, 80]]));
    part(dome, ball(66, 66, 58, 56, 0.08, 0.92));
    part(inter(ell(72, 72, 46, 43), sub(ell(72, 72, 46, 43), ell(75, 78, 46, 43))), 0, 0);
    for (let i = 0; i < 3; i++) {
      part(ell(50 + i * 22, 37 + i * 3, 4, 11, 0.9 + i * 0.1), 1, 0);
      line(47 + i * 22, 46 + i * 3, 58 + i * 22, 38 + i * 3, 1, W);
    }
    path(bez([20, 80], [54, 62], [122, 60]), 4, K);
    path(bez([22, 80], [54, 63], [120, 61]), 2, W);
    part(ell(52, 88, 17, 19), ball(48, 82, 22, 24, 0.05, 0.75));
    part(ell(52, 88, 7, 8), 0.9);
    for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; disc(52 + Math.cos(q) * 12, 88 + Math.sin(q) * 13, 1.2, K); }
    disc(29, 70, 2, W); disc(115, 62, 2, W);
    part(ell(46, 46, 9, 4, -0.7), 0, 0);
    disc(37, 58, 2, W);
  });
  const cage = layer(() => {
    for (const q of [[[92, 74], [136, 70], [134, 98]], [[86, 90], [140, 90], [128, 114]], [[80, 104], [128, 116], [116, 128]]]) tube(bez(q[0], q[1], q[2]), 5);
    tube(bez([99, 73], [108, 102], [94, 116]), 4);
    tube(bez([113, 72], [132, 98], [106, 125]), 4);
    tube(bez([126, 75], [146, 100], [116, 129]), 5);
    tube(bez([80, 104], [94, 122], [116, 129]), 5);
    part(ell(96, 76, 6, 6), 0.3); disc(96, 76, 1.5, K);
  });
  return play(48, (t, p, a) => {
    const dx = Math.sin(a) * 2 + 2, dy = Math.sin(a * 2) * 2;
    blit(shell, dx, dy);
    blit(cage, dx, dy);
    const drops = [[30, 38, -1, -1], [72, 18, 0, -1], [122, 38, 1, -1], [134, 122, 0.6, 0.3], [28, 116, -1, 0.3], [108, 24, 0.6, -1]];
    drops.forEach((d, i) => {
      const u = mod(t + i * 8, 24) / 24;
      const x = d[0] + d[2] * u * 9, y = d[1] + d[3] * u * 9 + u * u * 8;
      const r = 4.6 * Math.sin(u * Math.PI);
      if (r > 1.2) {
        part(uni(ell(x, y, r, r), poly([[x - r * 0.8, y - r * 0.4], [x - d[2] * 2, y - r * 2.1], [x + r * 0.8, y - r * 0.4]])), 0.12, 1);
      }
      if (u > 0.55 && u < 0.85) { disc(x + 6, y - 4, 1.2, K); disc(x - 6, y + 3, 1, K); }
    });
  });
})();
return canoe_polo_helmet_mono;
},
function(){
const ski_bib_salopette_mono = (() => {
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

  const suit = layer(() => {
    const legL = poly([[50, 76], [79, 80], [74, 100], [72, 136], [44, 136], [46, 104]]);
    const legR = poly([[77, 80], [106, 76], [110, 104], [112, 136], [84, 136], [82, 100]]);
    part(legL, cylx(44, 78, 0.18, 0.82));
    part(legR, cylx(80, 114, 0.18, 0.82));
    for (const x of [46, 86]) {
      part(rrect(x, 94, 24, 22, 7), cylx(x - 4, x + 28, 0, 0.45));
      line(x + 4, 100, x + 20, 100, 1, K); line(x + 4, 110, x + 20, 110, 1, K);
    }
    part(rrect(41, 130, 34, 12, 3), cylx(41, 75, 0.45, 1));
    part(rrect(81, 130, 34, 12, 3), cylx(81, 115, 0.45, 1));
    part(poly([[54, 44], [102, 44], [106, 80], [78, 86], [50, 80]]), cylx(46, 110, 0.12, 0.78));
    part(poly([[58, 50], [98, 50], [95, 58], [78, 62], [61, 58]]), cylx(56, 102, 0, 0.4), 1);
    part(rrect(62, 62, 32, 16, 4), cylx(58, 98, 0.05, 0.6));
    line(65, 67, 91, 67, 2, K);
    for (let x = 66; x < 91; x += 4) px(x, 66, W);
    line(91, 66, 92, 73, 2, K);
    path([[50, 79], [78, 86], [106, 79]], 6, K);
    path([[52, 79], [78, 85], [104, 79]], 1, W);
    line(78, 87, 78, 100, 1, K); line(80, 88, 80, 98, 1, W);
    for (const s of [-1, 1]) {
      const m = x => 78 + s * (x - 78);
      tube([[m(61), 48], [m(58), 34], [m(58), 24], [m(66), 17], [m(72), 20]], 8, K);
      path([[m(60), 45], [m(57), 33], [m(58), 25]], 1, W);
      part(rrect(m(61) - 7, 42, 14, 14, 3), 0.1);
      part(rrect(m(61) - 3, 46, 6, 6, 1), 1, 0);
    }
  });
  const flake = (x, y, r) => {
    if (r < 1.5) return;
    for (let i = 0; i < 3; i++) {
      const q = i / 3 * Math.PI + Math.PI / 2, c = Math.cos(q) * r, s = Math.sin(q) * r;
      line(x - c, y - s, x + c, y + s, 3, K);
    }
    disc(x, y, r * 0.38 + 0.8, K);
    disc(x, y, r * 0.3 - 0.4, W);
    for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + Math.PI / 2; disc(x + Math.cos(q) * (r + 2), y + Math.sin(q) * (r + 2), 0.8, K); }
  };
  return play(48, (t, p, a) => {
    blit(suit, 0, Math.sin(a) > 0.5 ? -1 : 0);
    const F = [[30, 38, -1], [126, 30, 1], [24, 80, -1], [132, 74, 1], [28, 114, -1], [130, 118, 1]];
    F.forEach((f, i) => {
      const u = mod(t + i * 11, 48) / 48;
      flake(f[0] + f[2] * u * 6 + Math.sin(u * TAU) * 2, f[1] - 6 + u * 20, 7 * Math.sin(u * Math.PI));
    });
    const g = mod(t, 24);
    if (g < 8) spark(62 + (t < 24 ? 0 : 30), t < 24 ? 88 : 56, 4 - Math.abs(g - 4));
  });
})();
return ski_bib_salopette_mono;
},
function(){
const cucumber_lime_tonic_mono = (() => {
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

  const glass = poly([[42, 40], [108, 40], [101, 138], [96, 142], [54, 142], [49, 138]]);
  const liquid = poly([[46, 54], [104, 54], [98, 130], [52, 130]]);
  const lime = (x, y, r, rot) => {
    part(ell(x, y, r, r), 0.8);
    part(ell(x, y, r - 4, r - 4), 0, 1);
    for (let i = 0; i < 8; i++) {
      const q = i / 8 * TAU + rot, w = 0.3;
      part(poly([[x + Math.cos(q) * 3, y + Math.sin(q) * 3], [x + Math.cos(q - w) * (r - 6), y + Math.sin(q - w) * (r - 6)], [x + Math.cos(q + w) * (r - 6), y + Math.sin(q + w) * (r - 6)]]), 0.3, 0);
    }
  };
  const ice = (x, y, s, q) => {
    const c = Math.cos(q) * s, n = Math.sin(q) * s;
    part(poly([[x - c, y - n], [x + n, y - c], [x + c, y + n], [x - n, y + c]]), ramp(x - s, y - s, x + s, y + s, 0, 0.45), 1);
    line(x - c * 0.45, y - n * 0.45, x + n * 0.45, y - c * 0.45, 2, W);
    line(x + c * 0.5 - n * 0.2, y + n * 0.5 + c * 0.2, x - n * 0.55, y + c * 0.55, 1, K);
  };
  return play(48, (t, p, a) => {
    part(glass, (x) => x < 52 || x > 98 ? 0.18 : 0.02);
    part(liquid, ramp(78, 54, 78, 130, 0.14, 0.5), 0);
    lime(84, 112 + Math.sin(a + 2) * 2, 16, 0.3);
    ice(85, 68 + Math.sin(a) * 3, 12, 0.3 + Math.sin(a) * 0.12);
    ice(88, 91 + Math.sin(a + 2.2) * 3, 10, -0.35 + Math.sin(a + 1) * 0.12);
    ice(64, 119 + Math.sin(a + 4) * 2, 9, 0.55);
    const pts = [];
    for (let y = 56; y <= 114; y += 2) pts.push([65 + Math.sin(y * 0.095 + Math.sin(a) * 0.8) * 7, y]);
    const rib = poly([...pts.map(q => [q[0] - 9, q[1]]), ...pts.slice().reverse().map(q => [q[0] + 9, q[1]])]);
    part(rib, (x, y, d) => d < 5.5 ? 0.9 : 0, 2);
    for (let k = 2; k < pts.length - 2; k += 3) {
      disc(pts[k][0] - 1.5, pts[k][1], 1.2, K);
      disc(pts[k][0] + 2.5, pts[k][1] + 2, 1.2, K);
    }
    for (let i = 0; i < 16; i++) {
      const u = mod(t / 48 * (1 + (i % 2)) + rnd(i), 1);
      bubble(54 + rnd(i + 40) * 42 + Math.sin(u * TAU * 2 + i) * 2, 128 - u * 70, 1.4 + rnd(i + 9) * 1.8);
    }
    path(bez([46, 54], [75, 60], [104, 54]), 2, K);
    path(bez([42, 40], [75, 32], [108, 40]), 2, K);
    path(bez([42, 40], [75, 48], [108, 40]), 2, K);
    line(49, 60, 53, 122, 3, W); line(56, 60, 57, 76, 1, W);
    part(poly([[52, 131], [98, 131], [97, 138], [94, 141], [56, 141], [53, 138]]), cylx(52, 98, 0.1, 0.7), 1);
    line(60, 135, 76, 135, 2, W);
    lime(108, 36, 23, 0.1);
    line(96, 46, 104, 40, 2, K);
    const g = mod(t - 8, 48);
    if (g < 10) spark(32, 50, 7 - Math.abs(g - 5) * 1.3);
    const g2 = mod(t - 30, 48);
    if (g2 < 10) spark(122, 92, 6 - Math.abs(g2 - 5) * 1.2);
  });
})();
return cucumber_lime_tonic_mono;
},
function(){
const tin_shadow_box_moon_mono = (() => {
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

  const frame = layer(() => {
    part(rrect(14, 14, 128, 128, 7), ramp(14, 14, 142, 142, 0.4, 0.9));
    part(poly([[23, 23], [133, 23], [119, 37], [37, 37]]), 0.92, 1);
    part(poly([[23, 23], [37, 37], [37, 119], [23, 133]]), 0.75, 1);
    part(poly([[133, 23], [133, 133], [119, 119], [119, 37]]), 0.4, 1);
    part(poly([[23, 133], [37, 119], [119, 119], [133, 133]]), 0.18, 1);
    line(18, 18, 136, 18, 2, W); line(18, 18, 18, 134, 2, W);
    for (const [x, y] of [[20, 20], [136, 20], [20, 136], [136, 136]]) { disc(x, y, 3, K); disc(x, y, 2, W); px(x + 1, y + 1, K); }
  });
  const cloud = (list, tone) => {
    const shp = uni(...list.map(c => ell(c[0], c[1], c[2], c[2])));
    part(inter(shp, rrect(37, 37, 82, 82)), tone);
  };
  const star = (x, y, r) => {
    const pts = [];
    for (let i = 0; i < 10; i++) { const q = i / 10 * TAU - Math.PI / 2, d = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(q) * d, y + Math.sin(q) * d]); }
    part(poly(pts), 0.05, 1);
  };
  return play(48, (t, p, a) => {
    blit(frame);
    const glow = 34 + Math.sin(a) * 9;
    part(rrect(37, 37, 82, 82), (x, y) => clamp((Math.hypot(x - 72, y - 66) - glow * 0.55) / glow, 0.04, 0.9), 2);
    for (let i = 0; i < 12; i++) {
      const q = i / 12 * TAU + 0.13, r0 = 27 + Math.sin(a) * 3;
      for (let r = r0; r < r0 + 7; r += 3) if (r < 36) px(72 + Math.cos(q) * r, 66 + Math.sin(q) * r, W);
    }
    const moon = sub(ell(70, 67, 23, 23), ell(81, 59, 20, 20));
    part(moon, ball(62, 72, 28, 28, 0, 0.45), 2);
    disc(56, 70, 2, K); disc(56, 70, 1, W); disc(65, 83, 1.5, K);
    const s1 = Math.sin(a + 1) * 2, s2 = Math.sin(a + 3) * 2;
    line(98, 37, 98 + s1, 56, 1, W); line(98 + s1 + 1, 38, 98 + s1 + 1, 56, 1, K);
    star(98 + s1, 63, 9);
    line(108, 37, 108 + s2, 76, 1, W); star(108 + s2, 81, 6);
    line(50, 37, 50 + s2, 45, 1, W); star(50 + s2, 49, 6);
    for (const [x, y, ph] of [[68, 42, 0], [87, 45, 16], [46, 74, 30], [112, 52, 8]]) {
      const g = mod(t + ph, 48);
      const r = g < 12 ? 3 - Math.abs(g - 6) / 2 : 0;
      px(x, y, W);
      if (r > 0) { line(x - r, y, x + r, y, 1, W); line(x, y - r, x, y + r, 1, W); }
    }
    const d = Math.sin(a) * 2;
    cloud([[46 + d, 99, 11], [61 + d, 93, 13], [78 + d, 100, 11], [96 + d, 92, 12], [112 + d, 99, 11]], (x, y) => (x + y) % 3 === 0 ? 0.5 : 0.25);
    cloud([[40 - d, 114, 12], [55 - d, 108, 12], [70 - d, 115, 11], [86 - d, 110, 13], [104 - d, 116, 12], [118 - d, 106, 9]], ramp(78, 98, 78, 120, 0, 0.3));
    path(bez([47 - d, 108], [55 - d, 102], [63 - d, 107]), 1, K);
    path(bez([77 - d, 111], [86 - d, 103], [95 - d, 110]), 1, K);
    part(rrect(48, 122, 60, 7, 2), 0, 1);
    for (let x = 54; x < 104; x += 8) disc(x, 125, 1, K);
  });
})();
return tin_shadow_box_moon_mono;
},
function(){
const coconut_coir_fiber_mono = (() => {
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

  const strands = [];
  for (let i = 0; i < 150; i++) {
    const side = i % 2 ? 1 : -1, r = rnd(i * 3 + 1), q = rnd(i * 3 + 2);
    strands.push({
      side, ex: 78 + side * (48 + rnd(i * 3 + 3) * 16), ey: 36 + r * 82,
      my: 78 + (r - 0.5) * 34 + (q - 0.5) * 16, sy: 70 + r * 18,
      kind: i % 7, ph: r * 3 + (side > 0 ? 1.6 : 0)
    });
  }
  return play(48, (t, p, a) => {
    for (const side of [-1, 1]) {
      const w = Math.sin(a + (side > 0 ? 1.6 : 0)) * 3;
      const m = x => 78 + side * x;
      part(poly([[m(2), 68], [m(30), 60 + w * 0.3], [m(56), 42 + w], [m(48), 62 + w], [m(62), 72 + w], [m(50), 84 + w], [m(58), 108 + w], [m(30), 94 + w * 0.3], [m(2), 90]]), ramp(78, 50, 78, 106, 0.45, 0.85), 1);
    }
    for (const s of strands) {
      const w = Math.sin(a + s.ph) * 3.2;
      const pts = bez([78 + s.side * 5, s.sy], [78 + s.side * 30, s.my], [s.ex, s.ey + w], 14);
      if (s.kind === 0) path(pts, 2, K);
      else if (s.kind < 3) { path(pts, 3, K); path(pts.slice(3, 13), 1, W); }
      else if (s.kind === 3) { path(pts, 4, K); path(pts.slice(1, 13), 2, W); }
      else path(pts, 1, s.kind === 4 ? W : K);
    }
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1, w = Math.sin(a + i) * 3;
      path(bez([78 + side * 14, 72 + i * 3], [78 + side * 40, 30 + i * 22], [78 + side * (56 + i), 32 + i * 17 + w]), 1, K);
    }
    part(rrect(64, 62, 28, 34, 6), cylx(62, 94, 0, 0.65));
    for (let y = 67; y < 93; y += 5) { path(bez([65, y], [78, y + 6], [91, y]), 1, K); path(bez([66, y + 2], [78, y + 8], [90, y + 2]), 1, K); }
    const sw = Math.sin(a) * 2;
    tube(bez([76, 80], [66, 108], [58 + sw, 128]), 5);
    tube(bez([80, 80], [94, 104], [90 + sw, 132]), 5);
    part(ell(78, 79, 8, 7), ball(75, 76, 11, 10, 0, 0.6));
    path([[73, 76], [83, 82]], 1, K);
    for (const [x, y] of [[58 + sw, 128], [90 + sw, 132]]) for (let k = -2; k <= 2; k++) line(x, y, x + k * 2.5, y + 7, 1, K);
  });
})();
return coconut_coir_fiber_mono;
},
function(){
const rebec_medieval_fiddle_mono = (() => {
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

  const body = layer(() => {
    part(cap(78, 24, 78, 52, 7, 8), cylx(70, 86, 0.3, 0.9));
    for (const [y, s] of [[22, -1], [30, 1], [38, -1]]) {
      part(rrect(78 + s * 7 - (s < 0 ? 11 : 0), y - 2, 11, 5, 1), 0.4, 1);
      part(ell(78 + s * 21, y, 6, 6), ball(78 + s * 21 - 2, y - 2, 8, 8, 0, 0.8));
    }
    part(ell(78, 14, 6, 6), 0.55); disc(78, 14, 2, K);
    const pear = poly([[70, 46], [86, 46], [89, 60], [96, 74], [105, 92], [108, 108], [103, 124], [92, 134], [78, 138], [64, 134], [53, 124], [48, 108], [51, 92], [60, 74], [67, 60]]);
    part(pear, ball(68, 96, 46, 56, 0.15, 0.95));
    const top = poly([[72, 56], [84, 56], [86, 66], [92, 78], [99, 94], [101, 108], [96, 121], [88, 129], [78, 132], [68, 129], [60, 121], [55, 108], [57, 94], [64, 78], [70, 66]]);
    part(top, (x, y) => mod(x + Math.sin(y * 0.09) * 2, 7) < 1 ? 0.7 : ball(70, 92, 40, 52, 0.02, 0.42)(x, y), 1);
    part(poly([[73, 40], [83, 40], [84, 84], [72, 84]]), 0.95, 1);
    for (const s of [-1, 1]) {
      path(bez([78 + s * 13, 90], [78 + s * 23, 99], [78 + s * 14, 108]), 3, K);
      disc(78 + s * 12, 90, 2.2, K); disc(78 + s * 13, 108, 2.2, K);
    }
    part(ell(78, 80, 6, 4), 0.2, 1);
    part(rrect(66, 112, 24, 5, 1), 0.1, 1);
    part(poly([[72, 121], [84, 121], [81, 134], [75, 134]]), 0.9, 1);
    for (const x of [74, 78, 82]) { line(x + 1, 26, x + 1, 122, 1, K); line(x, 26, x, 122, 1, W); }
  });
  return play(48, (t, p, a) => {
    blit(body);
    const x = Math.round(Math.sin(a * 2) * 13), y = 100 + Math.round(Math.cos(a * 4) * 1);
    path(bez([30 + x, y - 4], [76 + x, y - 24], [122 + x, y - 4]), 5, K);
    path(bez([31 + x, y - 4], [76 + x, y - 23], [121 + x, y - 4]), 1, W);
    line(30 + x, y, 122 + x, y, 3, K);
    for (let i = 33; i < 120; i += 2) px(i + x, y, W);
    part(rrect(117 + x, y - 7, 12, 11, 2), 0.75, 1);
    part(rrect(27 + x, y - 6, 7, 9, 2), 0.2, 1);
    [[24, 62, 0], [126, 48, 16], [30, 30, 32], [122, 124, 8]].forEach(n => {
      const u = mod(t + n[2], 48) / 48;
      if (u < 0.75) note(n[0] + Math.sin(u * TAU) * 3, n[1] - u * 16);
    });
  });
})();
return rebec_medieval_fiddle_mono;
},
function(){
const animal_sea_bunny_slug_mono = (() => {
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

  const tufts = [];
  for (let i = 0; i < 30; i++) {
    const q = i / 30 * TAU;
    tufts.push([76 + Math.cos(q) * 44, 96 + Math.sin(q) * 24, 7]);
  }
  return play(48, (t, p, a) => {
    part(ell(78, 128, 60, 9), (x, y) => (x + y * 2) % 7 === 0 ? 0.9 : 0.18, 1);
    for (let i = 0; i < 9; i++) {
      const x = 22 + mod(i * 13 + t * 13 / 12, 112);
      part(ell(x, 129 + (i % 3) * 2.5, 3.5, 2), 0.6, 1);
    }
    const dx = Math.sin(a) * 3, st = Math.sin(a * 2) * 2, dy = Math.sin(a * 2 + 1) * 1.5;
    const ear = (bx, by, tx, ty, ph) => {
      const tw = Math.max(0, Math.sin(a * 3 + ph)) * Math.sin(a * 12) * 3 + Math.sin(a * 2 + ph) * 2;
      const e = cap(bx + dx, by + dy, tx + dx + tw, ty + dy, 8, 9);
      part(e, ball(tx + dx + tw - 2, ty + dy + 6, 18, 34, 0.55, 1.05));
      for (let i = 0; i < 9; i++) {
        const u = 0.2 + rnd(i + ph * 7) * 0.75;
        disc(bx + dx + (tx + tw - bx) * u + (rnd(i * 5 + ph) - 0.5) * 9, by + dy + (ty - by) * u, 0.9, W);
      }
      line(bx + dx - 3, by + dy - 8, tx + dx + tw - 4, ty + dy + 2, 1, W);
    };
    const gill = (x, y) => {
      for (let i = 0; i < 6; i++) {
        const q = -2.7 + i * 0.36 + Math.sin(a * 2 + i) * 0.07;
        const ex = x + Math.cos(q) * 24, ey = y + Math.sin(q) * 24;
        tube([[x, y], [ex, ey]], 5);
        disc(ex, ey, 3.6, K); disc(ex, ey, 2, W);
        for (let k = 0.45; k < 0.85; k += 0.2) { line(x + (ex - x) * k - 3, y + (ey - y) * k, x + (ex - x) * k + 3, y + (ey - y) * k - 2, 1, K); }
      }
    };
    gill(44 + dx - st, 86 + dy);
    const bodyShape = uni(ell(76 + dx, 96 + dy, 46 + st, 27 - st * 0.5), ...tufts.map(q => ell(76 + dx + (q[0] - 76) * (1 + st / 46), q[1] + dy, q[2], q[2])));
    part(bodyShape, ball(68 + dx, 84 + dy, 64, 46, 0, 0.55));
    for (let i = 0; i < 70; i++) {
      const q = rnd(i) * TAU, r = Math.sqrt(rnd(i + 100));
      const x = 76 + dx + Math.cos(q) * r * (46 + st), y = 96 + dy + Math.sin(q) * r * 26;
      if (x > 92 + dx && y > 86 + dy && y < 112 + dy) continue;
      disc(x, y, i % 4 === 0 ? 2 : 0.8, K);
      if (i % 3 === 0) path([[x - 2, y - 3], [x, y - 5], [x + 2, y - 3]], 1, K);
    }
    ear(92, 80, 86, 29, 0);
    ear(108, 82, 122, 34, 2.1);
    for (const x of [100, 118]) {
      if (mod(t, 48) > 43) line(x + dx - 3, 98 + dy, x + dx + 3, 98 + dy, 2, K);
      else { disc(x + dx, 98 + dy, 3.5, K); px(x + dx - 1, 97 + dy, W); px(x + dx - 2, 97 + dy, W); }
      for (let k = 0; k < 3; k++) line(x + dx - 5 + k * 4, 107 + dy, x + dx - 7 + k * 4, 104 + dy, 1, K);
    }
    path(bez([106 + dx, 102 + dy], [109 + dx, 106 + dy], [112 + dx, 102 + dy]), 2, K);
    for (let i = 0; i < 4; i++) {
      const u = mod(t + i * 12, 48) / 48;
      bubble(138 - i % 2 * 8 + Math.sin(u * TAU * 2) * 2, 84 - u * 54, 2 + (i % 3));
    }
  });
})();
return animal_sea_bunny_slug_mono;
},
function(){
const food_yakisoba_roll_bun_mono = (() => {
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

  const bun = uni(cap(46, 94, 110, 94, 30, 30), ell(78, 98, 60, 28));
  const gap = poly([[22, 80], [36, 68], [58, 61], [80, 59], [104, 62], [124, 70], [136, 82], [112, 94], [80, 99], [46, 94]]);
  const noodles = [];
  for (let i = 0; i < 34; i++) {
    const x = 30 + rnd(i) * 84, y = 62 + rnd(i + 50) * 26;
    noodles.push([[x, y + 4], [x + 8 + rnd(i + 3) * 8, y - 10 + rnd(i + 4) * 14], [x + 18 + rnd(i + 5) * 10, y + rnd(i + 6) * 10]]);
  }
  const base = layer(() => {
    part(bun, ball(68, 80, 76, 50, 0.08, 0.88));
    part(inter(gap, bun), 0.82);
    CLIP = (x, y) => gap[4](x, y + 9) || gap[4](x, y);
    noodles.forEach((n, i) => {
      const pts = bez(n[0], n[1], n[2], 12);
      path(pts, 4, K); path(pts, 2, W);
      if (i % 3 === 0) for (let k = 2; k < 11; k += 3) px(pts[k][0], pts[k][1], K);
    });
    CLIP = null;
    const lip = poly([[18, 84], [24, 80], [46, 94], [80, 99], [112, 94], [136, 82], [140, 90], [118, 106], [80, 112], [40, 107], [20, 94]]);
    part(lip, ramp(78, 94, 78, 114, 0, 0.32));
    for (let i = 0; i < 40; i++) {
      const x = 30 + rnd(i + 200) * 96, y = 106 + rnd(i + 300) * 14;
      px(x, y, K); px(x + 1, y, K);
    }
    for (const x of [40, 66, 94, 118]) path(bez([x, 117], [x + 4, 110], [x + 11, 111]), 2, W);
    [[52, 70, -0.5], [61, 66, 0.3], [70, 73, -0.2], [83, 68, 0.6], [92, 74, -0.6], [77, 63, 1], [66, 80, 0.8], [88, 82, 0.1], [101, 72, 0.5]].forEach(g => {
      const ex = Math.cos(g[2]) * 8, ey = Math.sin(g[2]) * 8;
      line(g[0] - ex, g[1] - ey, g[0] + ex, g[1] + ey, 6, W);
      line(g[0] - ex, g[1] - ey, g[0] + ex, g[1] + ey, 4, K);
      line(g[0] - ex * 0.5, g[1] - ey * 0.5 - 1, g[0] + ex * 0.3, g[1] + ey * 0.3 - 1, 1, W);
    });
    for (let i = 0; i < 30; i++) {
      const x = 38 + rnd(i + 400) * 80, y = 64 + rnd(i + 500) * 26;
      disc(x, y, 2, W); disc(x, y, 1, K);
    }
  });
  return play(48, (t, p, a) => {
    part(ell(78, 124, 56, 7), 0.55, 0);
    blit(base);
    for (let j = 0; j < 3; j++) {
      const u = mod(t + j * 16, 48) / 48, x0 = 50 + j * 27;
      const y0 = 54 - u * 18, len = 22 * Math.sin(u * Math.PI);
      if (len > 5) {
        const pts = [];
        for (let k = 0; k <= len; k++) pts.push([x0 + Math.sin(k * 0.3 + a * 2 + j) * 4, y0 - k]);
        path(pts, 4, K); path(pts, 2, W);
      }
    }
    for (const [x, y, ph] of [[46, 76, 0], [96, 66, 16], [78, 88, 32]]) {
      const g = mod(t + ph, 48);
      if (g < 10) spark(x, y, 6 - Math.abs(g - 5) * 1.1);
    }
  });
})();
return food_yakisoba_roll_bun_mono;
}
]);
