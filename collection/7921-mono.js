window.pixelBatch("7921-mono",[
function(){
const mesh_produce_bag_mono = (() => {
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

  return play(48, (t, p, a) => {
    const sway = Math.sin(a) * 9, stretch = 1 + Math.sin(a * 2) * 0.035;
    const P = (x, y) => [x + sway * clamp((y - 16) / 120, 0, 1.2), 16 + (y - 16) * stretch];
    const hole = list => poly(list.map(q => P(q[0], q[1])));
    const strap = (a0, a1, a2) => {
      const pts = bez(a0, a1, a2).map(q => P(q[0], q[1]));
      path(pts, 9, K); path(pts, 5, W);
      for (let i = 1; i < pts.length; i += 2) disc(pts[i][0], pts[i][1], 1, K);
    };
    part(ell(78 + sway, 140, 46, 4), 0.45, 0);
    strap([52, 56], [50, 16], [78, 19]);
    strap([104, 56], [106, 16], [78, 19]);
    part(rrect(P(66, 14)[0], 12, 24, 13, 4), cylx(P(66, 14)[0], P(90, 14)[0], 0.15, 0.7));
    const bag = hole([[50, 54], [78, 60], [106, 54], [120, 68], [132, 90], [136, 110], [126, 126], [104, 135], [78, 137], [52, 135], [30, 126], [20, 110], [24, 90], [36, 68]]);
    part(bag, 0, 1);
    const fruit = (x, y, r, apple) => {
      const q = P(x, y);
      if (apple) {
        part(uni(ell(q[0] - r * 0.3, q[1], r * 0.82, r), ell(q[0] + r * 0.3, q[1], r * 0.82, r)), ball(q[0] - 3, q[1] - 4, r * 1.2, r * 1.15, 0.45, 1.05), 3);
        path(bez([q[0], q[1] - r + 3], [q[0] + 1, q[1] - r - 5], [q[0] + 6, q[1] - r - 6]), 3, K);
        part(ell(q[0] - r * 0.4, q[1] - r * 0.45, 4, 2.6, -0.7), 0, 0);
      } else {
        part(ell(q[0], q[1], r, r), ball(q[0] - 3, q[1] - 3, r * 1.3, r * 1.3, 0, 0.36), 3);
        for (let i = 0; i < 26; i++) px(q[0] + (rnd(i + x) - 0.5) * r * 1.4, q[1] + (rnd(i + y + 9) - 0.5) * r * 1.4, K);
        disc(q[0] + 1, q[1] - r + 4, 2, K);
        disc(q[0] - r * 0.4, q[1] - r * 0.4, 1.8, W);
      }
    };
    fruit(58, 86, 19, false);
    fruit(96, 84, 20, true);
    fruit(42, 112, 18, true);
    fruit(112, 110, 19, false);
    fruit(78, 114, 21, true);
    fruit(79, 80, 12, false);
    for (let y = 56; y < 142; y++) for (let x = 10; x < 148; x++) {
      const v = 16 + (y - 16) / stretch, u = x - sway * clamp((v - 16) / 120, 0, 1.2);
      const bulge = v - (u - 78) * (u - 78) * 0.0024;
      const d1 = mod(u + bulge * 0.95, 27), d2 = mod(u - bulge * 0.95, 27);
      if ((d1 >= 2.2 && d2 >= 2.2) || !bag[4](x, y)) continue;
      if (d1 < 1.2 || d2 < 1.2) px(x, y, K);
      else px(x, y, W);
    }
    const rim = [[50, 54], [78, 60], [106, 54], [120, 68], [132, 90], [136, 110], [126, 126], [104, 135], [78, 137], [52, 135], [30, 126], [20, 110], [24, 90], [36, 68], [50, 54]].map(q => P(q[0], q[1]));
    path(rim, 3, K);
    const band = [[48, 55], [78, 61], [108, 55]].map(q => P(q[0], q[1]));
    path(band, 8, K); path(band, 4, W);
    for (let i = 52; i < 106; i += 5) { const q = P(i, 58 - Math.abs(i - 78) * 0.19); px(q[0], q[1], K); px(q[0] + 1, q[1], K); }
  });
})();
return mesh_produce_bag_mono;
},
function(){
const foot_arch_tendon_mono = (() => {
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

  return play(48, (t, p, a) => {
    const load = t < 14 ? ease(t / 14) : t < 22 ? 1 : 1 - ease((t - 22) / 8) + (t >= 30 ? -Math.sin((t - 30) / 18 * TAU * 1.5) * (1 - (t - 30) / 18) * 0.35 : 0);
    const d = load * 9;
    const sink = (x, y) => {
      const w = Math.exp(-Math.pow((x - 74) / 34, 2));
      return y + d * w * clamp((134 - y) / 30);
    };
    const P = (x, y) => [x, sink(x, y)];
    const Q = list => poly(list.map(q => P(q[0], q[1])));
    const skin = Q([[42, 44], [76, 44], [78, 68], [88, 80], [106, 92], [122, 104], [140, 114], [146, 122], [142, 131], [124, 134], [108, 130], [94, 116], [76, 108], [62, 112], [50, 130], [34, 134], [18, 130], [12, 118], [18, 102], [32, 86], [42, 70]]);
    part(rrect(10, 135, 138, 7, 2), hatch(4, 2, -1), 2);
    part(skin, (x, y, e) => e < 7 ? 0.32 : 0.06);
    const bone = (x0, y0, x1, y1, r0, r1) => {
      const u = P(x0, y0), v = P(x1, y1);
      part(cap(u[0], u[1], v[0], v[1], r0, r1), ball((u[0] + v[0]) / 2 - 3, (u[1] + v[1]) / 2 - 4, r0 * 2.2, r0 * 2, 0, 0.55), 2);
      disc(u[0] - 2, u[1] - 2, 1, K); disc(v[0] + 1, v[1] + 2, 0.8, K);
    };
    bone(58, 46, 58, 70, 9, 10);
    bone(52, 89, 32, 114, 10, 13);
    bone(58, 82, 68, 83, 10, 9);
    bone(75, 89, 82, 94, 7, 7);
    bone(68, 99, 74, 101, 5, 5);
    bone(90, 98, 116, 116, 6, 5);
    bone(86, 106, 106, 119, 4, 3.5);
    bone(122, 119, 130, 123, 5, 4);
    bone(135, 124, 141, 125, 3.5, 3);
    const h = P(34, 124), m = P(77, 106), f = P(116, 124);
    const sag = [h, [(h[0] + m[0]) / 2, m[1] + 2 - load * 3], m, [(m[0] + f[0]) / 2 + 3, m[1] + 4], f];
    const band = bez(sag[0], sag[1], sag[2]).concat(bez(sag[2], sag[3], sag[4]));
    path(band, 11, K);
    path(band, 7, W);
    for (let i = 1; i < band.length - 1; i += 2) line(band[i][0] - 2, band[i][1] + 2, band[i][0] + 2, band[i][1] - 2, 2, K);
    path(band, 1, K);
    for (const q of [h, f]) { part(ell(q[0], q[1], 7, 7), 0.9); disc(q[0] - 2, q[1] - 2, 1.5, W); }
    const ty = 10 + d * 1.1;
    part(poly([[50, ty], [68, ty], [68, ty + 15], [78, ty + 15], [59, ty + 30], [40, ty + 15], [50, ty + 15]]), cylx(40, 78, 0.35, 0.95));
    line(54, ty + 3, 54, ty + 15, 2, W);
    if (load > 0.55) {
      for (const [x, s] of [[30, -1], [90, 1]]) {
        line(x, ty + 8, x + s * 8, ty + 3, 2, K); line(x + s * 2, ty + 18, x + s * 11, ty + 18, 2, K);
      }
    }
    if (t >= 24 && t < 40) {
      const u = (t - 24) / 16;
      for (const s of [-1, 1]) {
        const x = 76 + s * (12 + u * 16);
        path([[x - 5, 128 - u * 4], [x, 123 - u * 4], [x + 5, 128 - u * 4]], 2, K);
      }
    }
  });
})();
return foot_arch_tendon_mono;
},
function(){
const rehab_pedal_exerciser_mono = (() => {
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

  const stand = layer(() => {
    part(cap(72, 92, 40, 130, 8), ramp(40, 92, 72, 130, 0.35, 0.75));
    part(cap(86, 92, 118, 130, 8), ramp(90, 92, 118, 130, 0.45, 0.9));
    part(rrect(20, 128, 44, 12, 5), cyly(128, 140, 0.25, 0.95));
    part(rrect(92, 128, 44, 12, 5), cyly(128, 140, 0.25, 0.95));
    part(rrect(48, 133, 60, 6, 2), 0.55);
  });
  const housing = layer(() => {
    part(uni(ell(79, 88, 23, 23), rrect(61, 88, 36, 22, 7)), ball(71, 79, 34, 34, 0.05, 0.8));
    part(inter(ell(79, 88, 19, 19), sub(ell(79, 88, 19, 19), ell(82, 91, 19, 19))), 0, 0);
    part(rrect(63, 52, 32, 19, 4), 0.75);
    part(rrect(67, 56, 24, 10, 1), 0.05, 1);
    for (let i = 0; i < 6; i++) line(70 + i * 4, 64, 70 + i * 4, 62 - (i * 3 % 5), 2, K);
    part(ell(79, 106, 4, 3), 0.1, 1);
  });
  return play(48, (t, p, a) => {
    const q = a * 2;
    const arm = back => {
      const th = q + (back ? Math.PI : 0);
      const x = 79 + Math.cos(th) * 39, y = 88 + Math.sin(th) * 30;
      tube([[79, 88], [x, y]], back ? 9 : 11);
      if (!back) path([[79, 88], [x, y]], 1, K);
      part(poly([[x - 17, y + 2], [x + 17, y + 2], [x + 21, y + 11], [x - 21, y + 11]]), back ? 0.55 : 0.08);
      part(rrect(x - 21, y + 9, 42, 6, 2), back ? 0.85 : 0.5);
      for (let k = -15; k <= 15; k += 6) line(x + k, y + 6, x + k + 2, y + 6, 1, K);
      const strap = bez([x - 12, y + 3], [x - 1, y - 21], [x + 13, y + 3]);
      path(strap, 7, K);
      path(strap, 3, W);
      path(strap.slice(2, 15), 1, K);
      for (const e of [-12, 13]) part(rrect(x + e - 4, y, 8, 6, 1), 0.9, 1);
    };
    blit(stand);
    arm(true);
    blit(housing);
    part(ell(79, 88, 13, 13), ball(75, 84, 17, 17, 0, 0.6));
    for (let i = 0; i < 4; i++) { const th = q + i * Math.PI / 2; disc(79 + Math.cos(th) * 8, 88 + Math.sin(th) * 8, 1.6, K); }
    arm(false);
    disc(79, 88, 4.5, K); disc(79, 88, 2, W);
    const s0 = -2.75 + mod(t, 24) / 24 * 0.5;
    const pts = [];
    for (let i = 0; i <= 14; i++) { const th = s0 + i * 0.07; pts.push([79 + Math.cos(th) * 59, 82 + Math.sin(th) * 57]); }
    path(pts, 4, K); path(pts.slice(1, 13), 1, W);
    const e = pts[14], th = s0 + 0.98, tx = -Math.sin(th), ty = Math.cos(th);
    part(poly([[e[0] + tx * 11, e[1] + ty * 11], [e[0] - ty * 7, e[1] + tx * 7], [e[0] + ty * 7, e[1] - tx * 7]]), 0.9, 1);
  });
})();
return rehab_pedal_exerciser_mono;
},
function(){
const fx_electric_arc_coil_mono = (() => {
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

  const posts = layer(() => {
    for (const x of [37, 119]) {
      part(rrect(x - 20, 128, 40, 14, 4), cylx(x - 20, x + 20, 0.3, 1));
      line(x - 15, 132, x + 12, 132, 1, W);
      part(rrect(x - 8, 70, 16, 60, 3), cylx(x - 8, x + 8, 0.2, 0.8));
      for (let y = 118; y >= 76; y -= 9) {
        part(rrect(x - 14, y, 28, 9, 4), cylx(x - 14, x + 14, 0, 0.85));
        line(x - 10, y + 3, x - 4, y + 3, 1, W);
      }
      part(rrect(x - 11, 68, 22, 8, 2), 0.9);
    }
  });
  return play(48, (t, p, a) => {
    blit(posts);
    const jag = (x0, y0, x1, y1, n, amp, seed) => {
      const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
      const pts = [[x0, y0]];
      for (let i = 1; i < n; i++) {
        const u = i / n, k = (rnd(seed + i * 7.3) * 0.7 + 0.3) * amp * (i % 2 ? 1 : -1);
        pts.push([x0 + (x1 - x0) * u + nx * k, y0 + (y1 - y0) * u + ny * k]);
      }
      pts.push([x1, y1]);
      return pts;
    };
    const bolt = (pts, w) => { path(pts, w + 4, K); path(pts, w, W); };
    const main = jag(48, 50, 108, 50, 9, 13, t * 17 + 1);
    const second = jag(46, 58, 110, 58, 7, 11, t * 29 + 5);
    bolt(second, 1);
    for (const [i, sy] of [[2, -1], [4, 1], [6, -1]]) {
      const s = main[i];
      const ex = s[0] + (rnd(t * 5 + i) - 0.5) * 30, ey = Math.max(20, s[1] + sy * (18 + rnd(t * 3 + i) * 16));
      bolt(jag(s[0], s[1], ex, ey, 4, 6, t * 11 + i * 13), 1);
    }
    bolt(main, 3);
    for (const [x, s] of [[37, -1], [119, 1]]) {
      const r = 16 + Math.sin(a * 6 + s);
      for (let i = 0; i < 16; i++) {
        const q = i / 16 * TAU + a * s / 4, l = 2 + rnd(t * 2 + i + s * 40) * 5;
        line(x + Math.cos(q) * (r + 2), 50 + Math.sin(q) * (r + 2), x + Math.cos(q) * (r + 2 + l), 50 + Math.sin(q) * (r + 2 + l), 1, K);
      }
      part(ell(x, 50, r, r), (px0, py0) => clamp((Math.hypot(px0 - x + 4, py0 - 46) - 7) / 14, 0, 0.95));
      disc(x - 6, 43, 3, W);
      bolt(jag(x, 67, x + s * 14, 84 + rnd(t + s) * 30, 4, 5, t * 13 + s * 3), 1);
    }
    for (let i = 0; i < 6; i++) {
      const x = 48 + rnd(t * 7 + i) * 60, y = 86 + rnd(t * 9 + i + 30) * 30;
      if (i < 3) spark(x, y - (i ? 0 : 66), 2 + rnd(t + i) * 3);
      else disc(x, y - 4, 1.2, K);
    }
  });
})();
return fx_electric_arc_coil_mono;
},
function(){
const ui_game_auto_sort_bag_mono = (() => {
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

  const pouch = layer(() => {
    part(poly([[60, 44], [68, 50], [74, 43], [80, 50], [86, 43], [92, 50], [98, 44], [90, 66], [66, 66]]), cylx(58, 100, 0.2, 0.75));
    for (const x of [70, 78, 86]) line(x, 52, x + (x - 78) * 0.2, 62, 1, K);
    const sack = uni(ell(78, 91, 31, 26), poly([[66, 62], [90, 62], [105, 84], [51, 84]]));
    part(sack, ball(68, 80, 44, 44, 0.12, 0.92));
    part(rrect(62, 61, 33, 9, 4), 0.1);
    for (let x = 67; x < 92; x += 6) line(x, 63, x + 2, 68, 1, K);
    tube([[90, 67], [99, 75], [97, 84]], 5);
    part(ell(97, 86, 4, 5), 0.2, 1);
    part(rrect(64, 82, 29, 23, 4), 0.25);
    for (let x = 68; x < 90; x += 5) { line(x, 85, x + 2, 85, 1, K); line(x, 101, x + 2, 101, 1, K); }
    for (let i = 0; i < 4; i++) part(rrect(70 + (i % 2) * 10, 87 + (i >> 1) * 7, 8, 5, 1), 0.95, 0);
    path(bez([56, 96], [58, 82], [66, 73]), 2, W);
  });
  return play(48, (t, p, a) => {
    const spin = ease(t / 28) * Math.PI;
    const k = t >= 28 && t < 40 ? Math.sin((t - 28) / 12 * Math.PI) : 0;
    const arrow = start => {
      const end = start + 2.25, R = 53;
      const arc = [78 - R - 8, 78 - R - 8, 78 + R + 8, 78 + R + 8, (x, y) => {
        const r = Math.hypot(x - 78, y - 78);
        return r >= R - 6.5 && r <= R + 6.5 && mod(Math.atan2(y - 78, x - 78) - start, TAU) <= end - start;
      }];
      const at = (q, r) => [78 + Math.cos(q) * r, 78 + Math.sin(q) * r];
      const head = poly([at(end - 0.03, R - 13), at(end + 0.36, R), at(end - 0.03, R + 13)]);
      part(uni(arc, head), (x, y, e) => e < 4.5 ? 0 : mod(x + y, 5) < 2 ? 0.85 : 0.2, 2);
    };
    arrow(-2.8 + spin);
    arrow(-2.8 + Math.PI + spin);
    if (k > 0) {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const sx = Math.round(78 + (x - 78) / (1 + k * 0.1)), sy = Math.round(110 + (y - 110) / (1 + k * 0.13));
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && pouch[sy * S + sx]) px(x, y, pouch[sy * S + sx]);
      }
    } else blit(pouch);
    if (t >= 29 && t < 46) {
      const u = (t - 29) / 17;
      [[44, 56], [112, 58], [42, 100], [114, 98], [78, 34]].forEach((s, i) => {
        const v = clamp(u * 1.5 - i * 0.1);
        spark(s[0], s[1], Math.sin(v * Math.PI) * 7);
      });
    }
  });
})();
return ui_game_auto_sort_bag_mono;
},
function(){
const hydrobike_water_cycle_mono = (() => {
  // 水上自転車　12fps・24コマ
  const P = 24;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function floatHull(y, x0, x1, r, lo) {
    poly([[x0, y - r], [x1 - 18, y - r], [x1 - 5, y - r + 2], [x1 + 4, y - 2], [x1 - 6, y + r - 2], [x1 - 22, y + r], [x0 + 5, y + r], [x0, y + r - 5]],
      (x, yy) => (bay(x, yy) < lo + clamp((yy - y + 2) * 1.3, 0, 8) ? 1 : 2), 2);
    line(x0 + 4, y - r + 3, x1 - 16, y - r + 3, W, 2);
    line(x0 + 2, y + 1, x1 - 6, y + 1, K, 1);
    for (let x = x0 + 16; x < x1 - 14; x += 26) line(x, y - r + 1, x, y + r - 1, K, 1);
  }
  const tubeTone = (x, y) => (bay(x, y) < 10 ? 1 : 2);
  function art(t) {
    const a = t / P * TAU;
    floatHull(101, 36, 134, 7, 9);
    // 支柱
    tube([[52, 104], [58, 118]], 3, tn(4), 2);
    tube([[110, 104], [116, 118]], 3, tn(4), 2);
    const BB = [78, 86];
    const foot = (ph, dark) => {
      const x = BB[0] + Math.cos(a + ph) * 17, y = BB[1] + Math.sin(a + ph) * 17;
      cap(BB[0], BB[1], x, y, 2, 2, dark ? tn(13) : W, 1);
      box(Math.round(x) - 7, Math.round(y) - 3, 15, 6, dark ? tn(12) : tn(3), 2);
      line(x - 5, y - 1, x + 5, y - 1, W, 1);
    };
    foot(Math.PI, true);
    // 駆動軸
    tube([[BB[0], BB[1]], [34, 112]], 2, W, 1);
    tube([[34, 112], [24, 116]], 3, tn(8), 1);
    // フレーム
    const F = [[[BB[0], BB[1]], [62, 52]], [[64, 62], [108, 56]], [[BB[0], BB[1]], [108, 58]], [[64, 62], [46, 106]], [[BB[0], BB[1]], [46, 106]], [[106, 48], [116, 106]]];
    for (const s of F) tube(s, 3.5, tubeTone, 2);
    for (const s of F) line(s[0][0], s[0][1] - 2, s[1][0], s[1][1] - 2, W, 1);
    // サドル
    poly([[47, 44], [72, 45], [76, 49], [64, 53], [54, 54], [47, 50]], tn(14), 2);
    line(50, 47, 68, 47, W, 2);
    // ハンドル
    tube([[106, 52], [103, 37]], 3, tn(5), 2);
    tube([[94, 37], [112, 35], [120, 38]], 2.5, tn(4), 2);
    cap(92, 37, 98, 37, 3.5, 3.5, tn(14), 2);
    cap(117, 37, 124, 42, 3.5, 3.5, tn(14), 2);
    line(100, 34, 112, 33, W, 1);
    // ギア
    ell(BB[0], BB[1], 12, 12, tn(3), 2);
    for (let i = 0; i < 6; i++) {
      const q = a + i * TAU / 6;
      line(BB[0], BB[1], BB[0] + Math.cos(q) * 10, BB[1] + Math.sin(q) * 10, K, 2);
    }
    ell(BB[0], BB[1], 3, 3, W, 1);
    foot(0, false);
    floatHull(125, 30, 138, 10, 2);
    // スクリュー
    for (let i = 0; i < 3; i++) {
      const q = a * 2 + i * TAU / 3;
      const x = 22 + Math.cos(q) * 7, y = 116 + Math.sin(q) * 10;
      ell((22 + x) / 2, (116 + y) / 2, 7, 3.5, i ? tn(5) : W, 2, Math.atan2(y - 116, x - 22));
    }
    ell(22, 116, 3, 3, tn(12), 1);
    // 水面と泡
    for (let k = 0; k < 5; k++) {
      const x = 34 + k * 24 - (t % 24);
      const y = 141 + (k % 2) * 2;
      if (x > 12 && x < 132) { line(x, y, x + 5, y - 2, K, 2); line(x + 5, y - 2, x + 13, y, K, 2); }
    }
    for (let k = 0; k < 8; k++) {
      const u = ((t + k * 3) % 24) / 24;
      const x = 28 - u * 17 + (k % 3), y = 135 + (k % 4) * 2 - Math.sin(u * Math.PI) * 7;
      const r = Math.round((1 - u) * 4);
      if (r >= 1) bead(x, y, r);
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return hydrobike_water_cycle_mono;
},
function(){
const mountain_funicular_shed_mono = (() => {
  // ケーブル巻き上げ舎　12fps・48コマ
  const P = 48;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const stone = (x, y) => {
    const row = (y / 9) | 0, bx = (x + (row % 2) * 8) % 17;
    if (y % 9 === 0 || bx === 0) return 1;
    if (y % 9 === 1 || bx === 1) return 2;
    return bay(x, y) < 4 + hash((x + (row % 2) * 8) / 17 | 0, row) * 4 ? 1 : 2;
  };
  const still = bake(() => {
    // 急斜面の地盤
    poly([[14, 140], [52, 110], [132, 92], [142, 96], [142, 140]], (x, y) => (bay(x, y) < 6 + (y - 100) / 12 ? 1 : 2), 2);
    for (let i = 0; i < 70; i++) {
      const x = 24 + hash(i, 3) * 112, y = 112 + hash(i, 9) * 26;
      if (y > 146 - x * 0.7) { line(x, y, x + 3, y - 1, K, 2); line(x, y - 2, x + 2, y - 3, W, 1); }
    }
    // 軌条
    tube([[15, 132], [62, 100]], 2.5, W, 1);
    tube([[27, 139], [74, 108]], 2.5, W, 1);
    for (let i = 0; i < 6; i++) line(19 + i * 8.6, 131 - i * 6, 29 + i * 8.6, 138 - i * 6, K, 3);
    // 石の土台
    poly([[50, 88], [134, 88], [134, 112], [50, 116]], stone, 2);
    box(50, 86, 85, 5, tn(3), 2);
    // 木組みの壁
    poly([[52, 86], [52, 50], [92, 20], [132, 50], [132, 86]], (x, y) => (bay(x, y) < 1.6 ? 1 : 2), 2);
    for (const s of [[54, 50, 130, 50], [54, 50, 54, 86], [130, 50, 130, 86], [92, 24, 92, 48], [72, 37, 92, 48], [112, 37, 92, 48], [112, 52, 130, 84]]) {
      line(s[0], s[1], s[2], s[3], K, 4);
      line(s[0], s[1], s[2], s[3], tn(1) === 0 ? K : K, 3);
    }
    ell(92, 38, 5, 5, tn(12), 2);
    // 屋根
    for (const s of [[[92, 10], [40, 49], [44, 57], [92, 22]], [[92, 10], [144, 49], [140, 57], [92, 22]]]) {
      poly(s, (x, y) => (((x + y * 2) % 9 < 2) || ((x - y * 2 + 512) % 13 < 1) ? 1 : bay(x, y) < 9 ? 1 : 2), 2);
    }
    path([[42, 49], [92, 12], [142, 49]], W, 2);
    // 煙突
    box(112, 16, 12, 17, stone, 2);
    box(110, 13, 16, 5, tn(12), 2);
    // 大窓
    box(56, 52, 55, 35, tn(14), 3);
    // 扉
    box(115, 62, 13, 25, (x, y) => (x % 4 === 0 ? 1 : bay(x, y) < 9 ? 1 : 2), 2);
    dot(118, 75, W); dot(119, 75, W);
  });
  function art(t) {
    over(still);
    const cx = 83, cy = 69.5, a = t / P * TAU / 6 * 2;
    // 赤い滑車輪
    shape(cx - 18, cy - 18, cx + 18, cy + 18, (x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= 17 && d >= 11; }, tn(5), 1);
    arc(cx, cy, 15.5, 15.5, 3.3, 4.8, W, 2);
    for (let i = 0; i < 12; i++) {
      const q = a + i * TAU / 12;
      line(cx + Math.cos(q) * 13, cy + Math.sin(q) * 13, cx + Math.cos(q) * 15, cy + Math.sin(q) * 15, i % 2 ? K : W, 2);
    }
    for (let i = 0; i < 6; i++) {
      const q = a + i * TAU / 6;
      cap(cx, cy, cx + Math.cos(q) * 12, cy + Math.sin(q) * 12, 1.6, 1.6, W, 0);
    }
    ell(cx, cy, 4, 4, W, 2);
    dot(cx, cy, K);
    // 窓の桟とガラスの光
    line(56, 52, 110, 52, W, 1);
    line(59, 80, 66, 58, W, 1);
    // ケーブル
    line(70, 81, 18, 118, K, 3);
    for (let i = 0; i < 9; i++) {
      const u = ((i * 8 + t) % 72) / 72;
      const x = 72 - 58 * u, y = 79 + 41 * u;
      dot(x, y, W); dot(x - 1, y + 1, W);
    }
    ell(48, 98, 4, 4, tn(8), 2);
    // 煙突の煙
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48;
      bead(118 + u * 14 + Math.sin(u * 7) * 2, 10 - u * 2 + Math.sin(u * 3), 2 + Math.round(Math.sin(u * Math.PI) * 2));
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return mountain_funicular_shed_mono;
},
function(){
const frost_crystal_rapier_mono = (() => {
  // 雪結晶のレイピア　12fps・32コマ
  const P = 32;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  const still = bake(() => {
    // 刀身（細身の氷）
    poly([[50, 100], [139, 14], [141, 17], [60, 110]], W, 2);
    poly([[56, 106], [139, 17], [60, 110]], tn(6), 0);
    line(54, 102, 134, 22, K, 1);
    line(52, 100, 128, 27, W, 1);
    for (let i = 0; i < 6; i++) {
      const x = 68 + i * 12, y = 92 - i * 11.6;
      line(x, y, x + 4, y - 1, K, 1);
      line(x + 1, y + 3, x + 3, y - 6, W, 1);
    }
    // 握りと柄頭
    cap(44, 112, 24, 132, 6, 5.5, (x, y) => ((x + y) % 7 < 3 ? (bay(x, y) < 13 ? 1 : 2) : bay(x, y) < 4 ? 1 : 2), 2);
    ell(20, 137, 7, 7, ball(20, 137, 7, 7, 1, 12), 2);
    // 雪の結晶の護拳
    const cx = 51, cy = 105;
    const arm = (x0, y0, x1, y1, r) => { addCap(x0, y0, x1, y1, r, r); };
    for (let i = 0; i < 6; i++) {
      const q = i * TAU / 6 + 0.26;
      const ux = Math.cos(q), uy = Math.sin(q);
      arm(cx, cy, cx + ux * 29, cy + uy * 29, 2);
      for (const [d, len] of [[15, 10], [23, 6]]) {
        for (const s of [-0.85, 0.85]) {
          const bx = cx + ux * d, by = cy + uy * d;
          arm(bx, by, bx + Math.cos(q + s) * len, by + Math.sin(q + s) * len, 1.4);
        }
      }
    }
    commit((x, y) => (bay(x, y) < ((x - cx) + (y - cy) > 6 ? 5 : 0) ? 1 : 2), 2);
    shape(cx - 17, cy - 17, cx + 17, cy + 17, (x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= 14 && d >= 10; }, tn(3), 2);
    tube(arcPts(36, 118, 22, 22, 0.15, 1.95, 14), 2, W, 2);
    ell(cx, cy, 6, 6, ball(cx, cy, 6, 6, 1, 11), 2);
  });
  function art(t) {
    over(still);
    // 刀身を走る光
    const u = (t / P) * 1.5;
    if (u < 1) {
      const x = 56 + u * 80, y = 100 - u * 80;
      line(x - 3, y - 3, x + 4, y + 4, W, 3);
    }
    twinkle(t, 0, 138, 16, 9, P);
    twinkle(t, 16, 51, 105, 6, P);
    twinkle(t, 9, 27, 82, 5, P);
    // 氷の粒
    for (let k = 0; k < 9; k++) {
      const s = ((t + k * 11) % 32) / 32;
      const x = 136 - hash(k, 1) * 52 * s - (k % 3) * 5 + Math.sin(s * TAU + k) * 3;
      const y = 20 + s * (30 + hash(k, 2) * 48) - (k % 4) * 2;
      const X = Math.min(142, x + 6), r = s < 0.75 ? 2 + (k % 2) : 1;
      if (k % 3 === 0) spark(X, y, r + 2);
      else bead(X, y, r);
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return frost_crystal_rapier_mono;
},
function(){
const fire_rainbow_horizon_arc_mono = (() => {
  // 環水平アーク　12fps・32コマ
  const P = 32;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function art(t) {
    const a = t / P * TAU;
    const top = x => 56 + Math.pow((x - 78) / 62, 2) * 30;
    const flick = x => Math.sin(x * 0.23 - a * 2) * 2.4 + Math.sin(x * 0.53 + a * 3) * 1.4;
    const bands = [
      (x, y) => (bay(x, y) < 13 ? 1 : 2),
      (x, y) => ((x + y) % 5 < 2 ? 1 : 2),
      (x, y) => (bay(x, y) < 1 ? 1 : 2),
      (x, y) => (bay(x, y) < 8 ? 1 : 2),
      (x, y) => ((x - y + 512) % 3 === 0 || y % 3 === 0 ? 1 : 2)
    ];
    // 下縁からゆらめく炎の舌（S字に流れる）
    for (let i = 0; i < 8; i++) {
      const x = 30 + i * 13.5;
      const y = top(x) + 43;
      const h = 17 + Math.sin(a * 2 + i * 1.9) * 5 + (i % 3) * 3;
      const b1 = Math.sin(a * 2 + i * 0.9) * 3 - 5, b2 = Math.sin(a * 2 + i * 0.9 + 2) * 4 + 3;
      poly([[x - 7, y], [x - 6 + b1, y + h * 0.4], [x - 3 + b1 * 0.3, y + h * 0.68], [x + b2, y + h],
        [x + 3 + b1 * 0.2, y + h * 0.65], [x + 1 + b1 * 0.5, y + h * 0.42], [x + 7, y]], tn(i % 2 ? 2 : 7), 1);
    }
    // 七色の帯
    shape(16, 50, 140, 140, (x, y) => {
      const y0 = top(x);
      return x >= 17 && x <= 139 && y >= y0 && y <= y0 + 46 + flick(x) - Math.pow((x - 78) / 62, 4) * 18;
    }, (x, y) => {
      const d = y - top(x) + Math.sin(x * 0.12 + a) * 1.2;
      const i = clamp(Math.floor(d / 9), 0, 4);
      const e = d - i * 9;
      if (i > 0 && e < 1.4) return 1;
      if (i > 0 && e < 2.6) return 2;
      if (hash((x + t * 4) >> 3, y >> 1) > 0.94) return 2;
      return bands[i](x, y);
    }, 2);
    // 巻雲（繊維状の筋）
    const strands = [[22, 60, 54, 44, 2, 8], [34, 48, 80, 34, 3, 10], [56, 56, 112, 36, 4, 11], [80, 50, 128, 42, 4, 8], [96, 58, 136, 62, 8, 2], [40, 62, 100, 52, 5, 7], [68, 40, 104, 24, 6, 2], [24, 46, 52, 30, 1, 4]];
    strands.forEach(([x0, y0, x1, y1, r0, r1], i) => {
      const d = Math.round(Math.sin(a + i) * 2);
      addCap(x0 + d, y0, x1 + d, y1, r0, r1);
    });
    commit((x, y) => (bay(x, y) < clamp((y - 40) / 3.4, 0, 6) ? 1 : 2), 2);
    for (const [x, y, len] of [[30, 56, 22], [46, 46, 30], [72, 50, 34], [92, 42, 26], [58, 61, 30], [98, 56, 26], [70, 36, 24]]) {
      const d = Math.round(Math.sin(a + x) * 2);
      path([[x + d, y], [x + len * 0.5 + d, y - len * 0.2], [x + len + d, y - len * 0.34]], K, 1);
    }
    for (const [x, y, len] of [[18, 30, 26], [104, 20, 30]]) {
      const d = Math.round(Math.sin(a + x) * 3);
      const q = [[x + d, y + 6], [x + len * 0.4 + d, y + 1], [x + len * 0.8 + d, y], [x + len + d, y - 3]];
      path(q, K, 4);
      path(q, W, 2);
    }
    twinkle(t, 2, 40, 80, 7, P);
    twinkle(t, 13, 92, 66, 8, P);
    twinkle(t, 23, 118, 84, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return fire_rainbow_horizon_arc_mono;
},
function(){
const sailmaker_palm_thimble_mono = (() => {
  // 帆縫いの掌当て　12fps・32コマ
  const P = 32;
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N), list = new Int32Array(N * N), discs = [];
  let g = new Uint8Array(N * N), count = 0; // 0=透明 1=黒 2=白
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 網点（d は黒の割合 0〜16）
  const tn = d => (x, y) => (bay(x, y) < d ? 1 : 2);
  // 斜線などの線ハッチング
  const hz = (gap, ax, ay, w) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  // 球の陰影（左上光源）lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z, 0, 1);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? 1 : 2;
  };
  // 円筒の陰影（横方向）
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08, 0, 1) ? 1 : 2;
  };
  const grad = (y0, y1, d0, d1) => (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0), 0, 1) ? 1 : 2);

  function add(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた面の外側に黒い輪郭を付けて塗る
  function commit(tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let j = 0; j < d.length; j += 2) {
          const X = x + d[j], Y = y + d[j + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !mask[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], v = fn ? tone(i % N, (i / N) | 0) : tone;
      if (v) g[i] = v;
      mask[i] = 0;
    }
    count = 0;
  }
  function addPoly(p) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
  }
  function addEll(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
      if (u * u + v * v <= 1) add(x, y);
    }
  }
  function addCap(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
  }
  const poly = (p, tone, lw) => { addPoly(p); commit(tone, lw === undefined ? 2 : lw); };
  const ell = (cx, cy, rx, ry, tone, lw, rot) => { addEll(cx, cy, rx, ry, rot); commit(tone, lw === undefined ? 2 : lw); };
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw) => { addCap(x0, y0, x1, y1, r0, r1); commit(tone, lw === undefined ? 2 : lw); };
  const box = (x, y, w, h, tone, lw) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  // 太い管（折れ線をまとめて一つの輪郭にする）
  function tube(p, r, tone, lw) {
    for (let i = 1; i < p.length; i++) addCap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, steps) {
    const p = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w) =>
    path(arcPts(cx, cy, rx, ry, a0, a1, Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2))), c, w);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.max(1, Math.floor(r / 3));
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (Math.abs(a) + Math.abs(b) <= k + (r > 4 ? 1 : 0)) add(x + a, y + b);
    commit(2, 1);
  }
  const twinkle = (t, at, x, y, r, P) => {
    const d = (t - at + P) % P;
    if (d < 8) spark(x, y, r * [0.45, 0.7, 0.9, 1, 1, 0.8, 0.6, 0.4][d]);
  };
  // 黒ふち付きの白い粒（湯気・泡・しぶき）
  const bead = (x, y, r, lw) => { addEll(x, y, r, r); commit(2, lw === undefined ? 1 : lw); };
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const layer = g;
    g = prev;
    return layer;
  }
  function over(layer, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < N; y++) {
      const Y = y + dy;
      if (Y < 0 || Y >= N) continue;
      for (let x = 0; x < N; x++) {
        const v = layer[y * N + x], X = x + dx;
        if (v && X >= 0 && X < N) g[Y * N + X] = v;
      }
    }
  }
  // 点 (x,y) を (cx,cy) 中心に a ラジアン回す
  const turn = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  // 任意の条件で面を作る（穴あき形状用）
  function shape(x0, y0, x1, y1, test, tone, lw) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x, y)) add(x, y);
    commit(tone, lw === undefined ? 2 : lw);
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function art(t) {
    const a = t / P * TAU, flex = Math.sin(a) * 2.5;
    const cy = 78;
    const outer = (x, y) => {
      const u = (x - 78) / 64, v = (y - cy) / (y < cy ? 46 - flex : 52);
      return Math.pow(Math.abs(u), 2.4) + Math.pow(Math.abs(v), 2.4) <= 1;
    };
    const inner = (x, y) => Math.pow((x - 82) / 43, 2) + Math.pow((y - (56 + flex * 0.4)) / (21 - flex * 0.5), 2) <= 1;
    const thumb = (x, y) => Math.pow((x - 34) / 10, 2) + Math.pow((y - 88) / 15, 2) <= 1;
    const leather = (x, y) => {
      if (hash(x >> 1, y >> 1) > 0.9) return 1;
      const lum = clamp(8 + (x - 78) / 24 + (y - 90) / 14, 4, 13);
      return bay(x, y) < lum ? 1 : 2;
    };
    shape(10, 24, 146, 134, (x, y) => outer(x, y) && !inner(x, y) && !thumb(x, y), leather, 2);
    // 内側の裏革
    shape(36, 30, 128, 66, (x, y) => inner(x, y) && !inner(x, y - 11) && y < 56, (x, y) => (bay(x, y) < 12.5 ? 1 : 2), 1);
    // 縫い目
    const stitch = (cx0, cy0, rx, ry, a0, a1, n) => {
      for (let i = 0; i < n; i++) {
        const q = a0 + (a1 - a0) * i / n;
        const p = arcPts(cx0, cy0, rx, ry, q, q + (a1 - a0) / n * 0.55, 2);
        path(p, K, 4);
        path(p, W, 2);
      }
    };
    stitch(78, cy, 57, 45, -0.15, Math.PI + 0.15, 22);
    stitch(82, 56 + flex * 0.4, 49, 27 - flex * 0.5, 0.15, Math.PI - 0.15, 13);
    stitch(34, 88, 15, 20, 0, TAU, 11);
    // 折り目
    arc(78, 40, 56, 40, 0.75, 1.35, K, 1);
    arc(96, 66, 36, 40, 0.1, 0.7, K, 1);
    // 真鍮の針押し円盤
    const dx = 86, dy = 101;
    ell(dx, dy, 27, 24, ball(dx, dy, 27, 24, 2, 14), 3);
    ell(dx, dy, 21, 18, ball(dx - 2, dy - 2, 24, 22, 0, 5), 1);
    for (let row = -2; row <= 2; row++) {
      for (let col = -3; col <= 3; col++) {
        const x = dx + col * 8 + (row & 1 ? 4 : 0), y = dy + row * 7;
        if (Math.pow((x - dx) / 18, 2) + Math.pow((y - dy) / 15.5, 2) > 1) continue;
        ell(x, y, 2.5, 2.3, tn(14), 0);
        line(x - 1, y + 2, x + 2, y + 1, W, 1);
      }
    }
    for (const q of [0.8, 2.35, 3.9, 5.5]) ell(dx + Math.cos(q) * 24, dy + Math.sin(q) * 21, 2, 2, W, 1);
    arc(dx, dy, 23.5, 20.5, 3.5, 4.5, W, 2);
    const s = t / P * 1.6;
    if (s < 1) line(dx - 24 + s * 40, dy + 8, dx - 8 + s * 40, dy - 14, W, 2);
    twinkle(t, 4, 73, 88, 9, P);
    twinkle(t, 20, 101, 111, 6, P);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % P) + P) % P);
  };
})();
return sailmaker_palm_thimble_mono;
}
]);
