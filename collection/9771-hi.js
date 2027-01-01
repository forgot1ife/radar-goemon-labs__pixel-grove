window.pixelBatch("9771-hi",[
function(){
const equip_short_bow_hi = (() => {
  // 小さな短弓　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function dot(x, y, r, c) { fill(oval(x, y, r, r), c); }

  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tw(t, start, len, max) {
    const d = (t - start + 48) % 48;
    return d < len ? Math.round(max * Math.sin(Math.PI * (d + 0.5) / len)) : 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const WOOD = R("321206 50200a 74340e 9c4c16 be6822 d88834 eaa84e f6c874 ffe4a8");
  const HIDE = R("2c0a0c 4a1210 6e1c16 942a1c b43e24 cc5a32 e07c46");
  const BONE = R("6a5048 947464 bca088 dcc6a8 f2e4c8 fffaea");
  const GOLD = R("4a2a06 7a4c0a ac7612 d8a41e f6cc38 ffea74 fff8c8");
  const LINE = rgb("#260e06"), SLINE = rgb("#3a3c6c");

  function bowFrame(flex) {
    const A = axis(82, 85, -0.96);
    const vAt = u => {
      const k = u / 74, end = Math.max(0, (Math.abs(u) - 57) / 17);
      return 34 * (1 - k * k) - flex * k * k - 7 * end * end;
    };
    return { A, vAt, P: (u, o = 0) => A.P(u, vAt(u) + o) };
  }
  function bow(flex) {
    const B = bowFrame(flex), P = B.P;
    for (const s of [-1, 1]) {
      const pts = [], rad = [];
      for (let i = 0; i <= 18; i++) {
        const u = s * (10 + i * 64 / 18);
        pts.push(P(u));
        rad.push(i > 16 ? 3 : 7.6 - i * 0.27);
      }
      solid(tube(pts, rad), WOOD, {
        line: LINE, spec: 0.22,
        add: (x, y) => {
          const u = B.A.U(x, y), v = B.A.V(x, y) - B.vAt(u);
          const g = Math.sin(v * 1.7 + noise(u * 0.09, v * 0.3) * 4);
          return g > 0.7 ? -0.16 : g < -0.88 ? 0.09 : 0;
        }
      });
      const ridge = [];
      for (let i = 1; i < 16; i++) ridge.push(P(s * (12 + i * 3.6), 2.4 - i * 0.07));
      trace(ridge, rgb("#ffe4a8"), 0.55);
      for (const u of [38, 43]) {
        solid(tube([P(s * u, -6.6), P(s * u, 6.6)], 2.1), HIDE, { line: LINE });
      }
      solid(tube([P(s * 40.5, -6), P(s * 40.5, 6)], 1.2), GOLD, { line: 0 });
      const tip = P(s * 74), before = P(s * 66);
      solid(tube([before, tip, [tip[0] + (tip[0] - before[0]) * 0.6, tip[1] + (tip[1] - before[1]) * 0.6]], [3.6, 3.8, 1.4]), BONE, { line: LINE, spec: 0.3 });
      trace([P(s * 70, -3.6), P(s * 70, 3.6)], LINE, 0.55);
      trace([P(s * 66.5, -3.6), P(s * 66.5, 3.6)], LINE, 0.4);
    }
    const grip = [];
    for (let u = -15; u <= 15; u += 5) grip.push(P(u));
    solid(tube(grip, 9.2), HIDE, { line: LINE, spec: 0.18, add: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.14 });
    for (let u = -14; u <= 12; u += 6.4) {
      trace([P(u, -9), P(u + 4.6, 9)], LINE, 0.62);
      trace([P(u + 2, -8), P(u + 5.6, 5)], WHITE, 0.24);
    }
    for (const s of [-1, 1]) {
      solid(tube([P(s * 16.5, -9), P(s * 16.5, 9)], 2.4), GOLD, { line: LINE, spec: 0.4 });
      trace([P(s * 16.5, -6), P(s * 16.5, -2)], WHITE, 0.6);
    }
    solid(oval(...P(0, 5), 3.6, 3.6), GOLD, { line: LINE, spec: 0.6 });
    px(...P(1.2, 3.6), WHITE);
  }
  function string(B, pull, vib) {
    const top = B.A.P(70, B.vAt(70) - 3.5), bot = B.A.P(-70, B.vAt(-70) - 3.5);
    const mid = B.A.P(0, B.vAt(70) - 3.5 - pull + vib);
    const pts = Math.abs(vib) > 0.5 && !pull ? spline([top, B.A.P(36, B.vAt(70) - 3.5 + vib * 0.85), mid, B.A.P(-36, B.vAt(70) - 3.5 + vib * 0.85), bot]) : [top, mid, bot];
    path(pts, SLINE, 4);
    path(pts, rgb("#f4f6ff"), 2);
    for (const e of [top, bot]) { dot(e[0], e[1], 2.6, SLINE); dot(e[0], e[1], 1.4, rgb("#f4f6ff")); }
    if (pull > 6) {
      solid(oval(mid[0], mid[1], 4.6, 6.6, -0.96), BONE.slice(1), { line: LINE });
      for (const o of [-2, 2]) trace([[mid[0] - 3, mid[1] + o - 1], [mid[0] + 3, mid[1] + o + 1]], LINE, 0.4);
    }
    return mid;
  }
  function scene(t) {
    let pull = 0, vib = 0;
    if (t >= 8 && t < 22) pull = 24 * (0.5 - 0.5 * Math.cos(Math.PI * (t - 8) / 14));
    else if (t >= 22 && t < 27) pull = 24;
    else if (t >= 27 && t < 44) vib = 10 * Math.exp(-(t - 27) / 5) * Math.cos((t - 27) * 2.2);
    const flex = Math.round(pull / 6);
    const bob = t >= 27 && t < 31 ? [2, -1, 1, 0][t - 27] : Math.round(Math.sin(TAU * t / 48));
    const L = lay("b" + flex, () => bow(flex));
    blit(L, bob, bob);
    const B = bowFrame(flex);
    const moved = { A: axis(82 + bob, 85 + bob, -0.96), vAt: B.vAt };
    const mid = string(moved, Math.round(pull), vib);
    if (t >= 27 && t < 33) {
      const k = t - 27;
      for (const u of [-28, 0, 28]) {
        const a = moved.A.P(u, -8 - k * 2), b = moved.A.P(u + (u ? u * 0.12 : 0), -17 - k * 2.4);
        seg(a[0], a[1], b[0], b[1], rgb(k < 3 ? "#5a74c8" : "#90a4dc"), 2);
      }
    }
    spark(mid[0] - 3, mid[1] - 4, t >= 19 && t < 27 ? [1, 2, 3, 5, 6, 5, 3, 2][t - 19] : 0, rgb("#ffea74"), rgb("#8a4a08"));
    const [tx, ty] = moved.A.P(75, B.vAt(75));
    spark(tx + 3, ty, tw(t, 36, 12, 6), rgb("#ffea74"), rgb("#8a4a08"));
    spark(130, 120, tw(t, 2, 12, 5), rgb("#ffea74"), rgb("#8a4a08"));
    spark(36, 40, tw(t, 14, 12, 4), rgb("#ffea74"), rgb("#8a4a08"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_short_bow_hi;
},
function(){
const equip_iron_mace_hi = (() => {
  // 鉄のメイス　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function dot(x, y, r, c) { fill(oval(x, y, r, r), c); }

  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const IRON = R("12121e 222436 363a52 525872 737a96 989fba c2c9de eef2fc ffffff");
  const WOOD = R("240e06 3c1a0a 5a2c10 7c4018 a05a24 c07a34 da9c4e");
  const LEATHER = R("220c0a 3a1610 582416 78361c 984c24 b66834 d48a4c");
  const BRASS = R("3e2206 6c400a a26a10 d09820 eec434 ffe466 fff6b4");
  const LINE = rgb("#12101e");
  const BX = 112, BR = 29;

  function cone(cx, cy, a, base, from, len) {
    const c = Math.cos(a), s = Math.sin(a);
    const tip = [cx + c * (from + len), cy + s * (from + len)];
    const l = [cx + c * from - s * base, cy + s * from + c * base], r = [cx + c * from + s * base, cy + s * from - c * base];
    const lit = (p, q) => Math.max(0, -0.5 * p - 0.66 * q);
    const k1 = 0.3 + 0.62 * lit(c * 0.5 - s * 0.86, s * 0.5 + c * 0.86), k2 = 0.3 + 0.62 * lit(c * 0.5 + s * 0.86, s * 0.5 - c * 0.86);
    const mid = [cx + c * from, cy + s * from];
    fill(poly([l, tip, r]), IRON[2], LINE);
    fill(poly([l, tip, mid]), (x, y) => tone(IRON, k1 + Math.hypot(x - mid[0], y - mid[1]) / len * 0.18, x, y, 0.7));
    fill(poly([mid, tip, r]), (x, y) => tone(IRON, k2 + Math.hypot(x - mid[0], y - mid[1]) / len * 0.18, x, y, 0.7));
    trace([mid, tip], WHITE, 0.38);
    return tip;
  }
  function geometry(a) {
    const gx = 49, gy = 119;
    const A = axis(gx - 36 * Math.cos(a), gy - 36 * Math.sin(a), a);
    const [cx, cy] = A.P(BX, 0);
    const tips = [];
    for (let i = 0; i < 8; i++) {
      const q = i * TAU / 8 - Math.PI / 2;
      tips.push([cx + Math.cos(q) * (BR + 17), cy + Math.sin(q) * (BR + 17)]);
    }
    return { A, cx, cy, tips };
  }
  function mace(a) {
    const G = geometry(a), A = G.A, cx = G.cx, cy = G.cy;
    solid(tube([A.P(8, 0), A.P(80, 0)], 6), WOOD, {
      line: LINE,
      add: (x, y) => (Math.sin(A.V(x, y) * 1.8 + noise(A.U(x, y) * 0.09, A.V(x, y) * 0.4) * 5) > 0.7 ? -0.16 : 0)
    });
    solid(tube([A.P(12, 0), A.P(48, 0)], 7.6), LEATHER, { line: LINE, add: (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 });
    for (let u = 14; u < 46; u += 6.6) {
      trace([A.P(u, -8), A.P(u + 5, 8)], LINE, 0.65);
      trace([A.P(u + 2, -7), A.P(u + 6, 5)], WHITE, 0.22);
    }
    for (const u of [49, 62]) solid(A.poly([[u, -8], [u + 4, -8], [u + 4, 8], [u, 8]]), BRASS, { r: 3.5, line: LINE, spec: 0.4 });
    solid(A.poly([[-2, -6], [3, -10], [10, -9], [12, 0], [10, 9], [3, 10], [-2, 6]]), IRON, { r: 6, line: LINE, spec: 0.4 });
    trace([A.P(3, -7), A.P(3, 7)], LINE, 0.4);
    solid(A.poly([[72, -7], [79, -12], [86, -13], [88, 0], [86, 13], [79, 12], [72, 7]]), IRON, { r: 6, line: LINE, spec: 0.4, amb: 0.26 });
    trace([A.P(78, -10), A.P(78, 10)], LINE, 0.45); trace([A.P(79.6, -10), A.P(79.6, 9)], WHITE, 0.35);
    for (let i = 0; i < 8; i++) cone(cx, cy, i * TAU / 8 - Math.PI / 2, 8, BR - 3, 20);
    solid(oval(cx, cy, BR, BR), IRON.slice(0, 8), {
      line: LINE, spec: 0.5, shin: 16, amb: 0.14, k: 0.7, bounce: 0.18,
      add: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.11 + (hash(x, y) > 0.96 ? -0.1 : 0)
    });
    const band = (k, c, q) => {
      for (let s = -1; s <= 1; s += 0.02) {
        const x = s * BR, y = Math.sqrt(1 - s * s) * BR * k;
        tint(cx + (x - y * -0.7) * 0.707 + 0, cy + (-x + y * 0.7) * 0.707, c, q);
      }
    };
    band(0.34, LINE, 0.5);
    for (let i = 0; i < 6; i++) {
      const q = i * TAU / 6 + 0.35, x = cx + Math.cos(q) * 22, y = cy + Math.sin(q) * 22;
      dot(x, y, 2.2, IRON[2]); px(x - 1, y - 1, IRON[7]); px(x, y - 1, IRON[6]);
    }
    for (const [dx, dy, r] of [[-9, -9, 8], [13, -5, 6.5], [-5, 12, 6.5], [13, 13, 5.5]]) {
      const x = cx + dx, y = cy + dy, ang = Math.atan2(dy, dx);
      solid(oval(x, y, r, r), IRON.slice(1), { line: LINE, spec: 0.3, amb: 0.2 });
      cone(x, y, ang, r * 0.55, -1, r + 4);
      px(x + Math.cos(ang) * (r + 1), y + Math.sin(ang) * (r + 1), WHITE);
    }
    curve([[cx - 22, cy - 6], [cx - 19, cy - 16], [cx - 11, cy - 22]], IRON[6], 2);
  }
  function scene(t) {
    const k = Math.round(2 * Math.sin(TAU * t / 48));
    const a = -Math.PI / 4 + k * 0.022;
    const L = lay("m" + k, () => mace(a));
    blit(L);
    const G = geometry(a);
    const order = [7, 0, 1, 2, 3, 4, 5, 6];
    const i = Math.floor(t / 6), d = t % 6;
    const [tx, ty] = G.tips[order[i]];
    spark(tx, ty, [3, 6, 8, 6, 4, 2][d], rgb("#b8d4ff"), rgb("#28347c"));
    const [ux, uy] = G.tips[order[(i + 7) % 8]];
    if (d < 2) spark(ux, uy, 2 - d, rgb("#b8d4ff"), rgb("#28347c"));
    if (t >= 30 && t < 44) shine(L, -100 + (t - 30) * 11, 14, 0.55, 0, 0, -1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_iron_mace_hi;
},
function(){
const equip_leather_helmet_hi = (() => {
  // 革の冒険帽　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  const blob = p => poly(spline(p, true));
  const minus = (a, b) => ({ box: a.box, has: (x, y) => a.has(x, y) && !b.has(x, y) });

  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function dot(x, y, r, c) { fill(oval(x, y, r, r), c); }

  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tw(t, start, len, max) {
    const d = (t - start + 48) % 48;
    return d < len ? Math.round(max * Math.sin(Math.PI * (d + 0.5) / len)) : 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const HIDE = R("2c100a 4a1c0e 6c2e12 90441a b25c22 d07832 e89a4a f8bc6e ffdc9a");
  const BAND = R("200c0a 36150e 522214 72321a 92481f b06230 ca8246");
  const FLEECE = R("8a6450 b08c70 d2b494 ead4b4 faecd2 fffaf0");
  const BRASS = R("3e2206 6c400a a26a10 d09820 eec434 ffe466 fff6b4 ffffff");
  const LINE = rgb("#28100a");
  const grain = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.17 + (noise(x * 0.75, y * 0.75) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0);

  function stitches(pts, light) {
    const p = spline(pts, false, 12);
    let run = 0;
    for (let i = 1; i < p.length; i++) {
      run += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      if (run % 6 < 3.2) {
        px(p[i][0] + 1, p[i][1] + 1, mix(HIDE[0], INK, 0.3));
        px(p[i][0], p[i][1], light);
      }
    }
  }
  function flap(s) {
    const M = p => [82 + s * p[0], p[1]];
    const outline = [[-54, 95], [-30, 101], [-23, 116], [-27, 134], [-37, 147], [-48, 142], [-56, 122]].map(M);
    const fur = [];
    for (let i = 0; i <= 34; i++) {
      const p = spline([M([-55, 108]), M([-56, 124]), M([-48, 142]), M([-37, 148]), M([-27, 135]), M([-22, 117]), M([-28, 103])], false, 6);
      fur.push(p[Math.floor(i / 34 * (p.length - 1))]);
    }
    fur.forEach((p, i) => {
      solid(oval(p[0], p[1], 4.6 + hash(i, 3) * 1.6, 4.4 + hash(i, 9) * 1.4), FLEECE, { line: rgb("#5a3a2c"), amb: 0.36, k: 0.6, add: (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.22 });
    });
    solid(blob(outline), HIDE, { r: 8, line: LINE, add: (x, y) => grain(x, y) - (y < 108 ? (108 - y) * 0.022 : 0) });
    stitches([M([-50, 103]), M([-51, 122]), M([-45, 137]), M([-37, 142]), M([-30, 132]), M([-27, 117]), M([-33, 106])], rgb("#f8cc80"));
    solid(tube([M([-38, 138]), M([-37, 147]), M([-35, 152])], [4, 3.6, 3.4]), BAND, { line: LINE });
    solid(oval(...M([-35, 149]), 6, 5), BRASS, { line: LINE, spec: 0.5, shin: 12 });
    fill(oval(...M([-35, 149]), 2.4, 1.8), BAND[0]);
    px(...M([-37, 147]), WHITE);
    solid(oval(...M([-40, 124]), 4.6, 4.6), BRASS, { line: LINE, spec: 0.5 });
    dot(...M([-40, 124]), 1.6, BRASS[1]); px(...M([-42, 122]), WHITE);
  }
  function crown() {
    const shape = blob([[24, 92], [26, 66], [38, 45], [58, 30], [82, 25], [106, 30], [126, 45], [138, 66], [140, 92], [112, 99], [82, 102], [52, 99]]);
    solid(shape, HIDE, {
      line: LINE, amb: 0.16, k: 0.72, spec: 0.3, shin: 12,
      normal: (x, y) => {
        const u = (x - 82) / 63, v = (y - 88) / 68, z = Math.sqrt(Math.max(0.05, 1 - u * u - v * v)), l = Math.sqrt(u * u + v * v + z * z);
        return [u / l, v / l, z / l];
      },
      add: (x, y) => grain(x, y)
    });
    for (const [seam, dir] of [[[[82, 27], [62, 40], [49, 62], [45, 90]], 1], [[[82, 27], [102, 40], [115, 62], [119, 90]], -1], [[[82, 27], [82, 50], [82, 74], [82, 94]], 1]]) {
      const p = spline(seam, false, 12);
      trace(p, LINE, 0.55);
      trace(p.map(q => [q[0] + dir * 1.4, q[1]]), LINE, 0.25);
      trace(p.map(q => [q[0] + dir * 2.6, q[1]]), WHITE, 0.22);
      stitches(seam.map(q => [q[0] - dir * 3.6, q[1] + 2]), rgb("#ffd088"));
      stitches(seam.map(q => [q[0] + dir * 5.4, q[1] + 2]), rgb("#f4b870"));
    }
    for (const p of [[[34, 68], [40, 63], [44, 66]], [[96, 76], [103, 72]], [[66, 52], [72, 47]], [[125, 74], [130, 80]]]) {
      trace(p, WHITE, 0.3); trace(p.map(q => [q[0], q[1] + 1]), LINE, 0.35);
    }
    curve([[40, 58], [48, 45], [60, 37]], HIDE[7], 3);
    trace(spline([[44, 52], [52, 43], [58, 39]]), WHITE, 0.55);
    solid(oval(82, 25, 10, 6.5), BAND, { line: LINE, spec: 0.3 });
    solid(oval(82, 21, 6, 5.5), BRASS, { line: LINE, spec: 0.6, shin: 12 });
    px(80, 19, WHITE); px(81, 19, WHITE); px(80, 20, WHITE);
  }
  function brim() {
    const band = poly(spline([[22, 85], [44, 91], [82, 95], [120, 91], [142, 85]]).concat(spline([[143, 103], [122, 109], [82, 113], [42, 109], [21, 103]])));
    solid(band, BAND, {
      r: 7, line: LINE, amb: 0.24, k: 0.7,
      add: (x, y) => grain(x, y) + (82 - x) / 280
    });
    stitches([[24, 89], [46, 95], [82, 99], [118, 95], [140, 89]], rgb("#f0b860"));
    stitches([[24, 100], [46, 105], [82, 108], [118, 105], [140, 100]], rgb("#f0b860"));
    for (const [x, y] of [[36, 98], [54, 101], [110, 101], [128, 98]]) {
      solid(oval(x, y, 3.2, 3.2), BRASS, { line: LINE, spec: 0.5 }); px(x - 1, y - 1, WHITE);
    }
    solid(poly([[92, 97], [106, 96], [110, 102], [106, 108], [92, 109]]), BAND.slice(1), { r: 5, line: LINE });
    for (const x of [97, 102]) dot(x, 102.5, 1.2, BAND[0]);
    const out = poly([[68, 94], [71, 91], [93, 91], [96, 94], [96, 113], [93, 116], [71, 116], [68, 113]]);
    const hole = poly([[74, 97], [90, 97], [90, 110], [74, 110]]);
    solid(minus(out, hole), BRASS, { r: 4, line: LINE, amb: 0.24, k: 0.72, spec: 0.5, shin: 12 });
    fill(hole, (x, y) => tone(BAND, 0.3 + (110 - y) * 0.012 + grain(x, y), x, y));
    solid(tube([[75, 103], [88, 103], [95, 103]], [2.4, 2.4, 1.6]), BRASS, { line: LINE, spec: 0.5 });
    trace([[71, 93], [91, 93]], WHITE, 0.7); trace([[70, 95], [70, 108]], WHITE, 0.5);
  }
  function scene(t) {
    const bob = Math.round(1.5 * Math.sin(TAU * t / 24)) - 5;
    const sw = Math.round(2.5 * Math.sin(TAU * t / 48 * 2 - 1));
    for (const s of [-1, 1]) {
      const L = lay("f" + s, () => flap(s));
      for (let i = 0; i < L.idx.length; i++) {
        const x = L.idx[i] % N, y = (L.idx[i] / N | 0);
        const k = clamp((y - 104) / 44, 0, 1);
        px(x + Math.round(sw * k), y + bob, L.col[i]);
      }
    }
    const C = lay("c", crown), B = lay("b", brim);
    blit(C, 0, bob);
    blit(B, 0, bob);
    if (t >= 6 && t < 32) {
      shine(C, 36 + (t - 6) * 8, 18, 0.34, 0, bob);
      shine(B, 36 + (t - 6) * 8, 18, 0.34, 0, bob);
    }
    spark(72, 93 + bob, tw(t, 22, 14, 7), rgb("#ffdc4c"), rgb("#8a4a08"));
    spark(132, 40 + bob, tw(t, 36, 12, 5), rgb("#ffdc4c"), rgb("#8a4a08"));
    spark(30, 44 + bob, tw(t, 4, 12, 4), rgb("#ffdc4c"), rgb("#8a4a08"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_leather_helmet_hi;
},
function(){
const equip_gold_armor_hi = (() => {
  // 黄金の騎士鎧　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  const blob = p => poly(spline(p, true));
  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function dot(x, y, r, c) { fill(oval(x, y, r, r), c); }

  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tw(t, start, len, max) {
    const d = (t - start + 48) % 48;
    return d < len ? Math.round(max * Math.sin(Math.PI * (d + 0.5) / len)) : 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const GOLD = R("4a2004 7a3a06 aa5c08 d4860c f0ae16 ffd02a ffe656 fff498 fffde2");
  const CAPE = R("30040e 560816 82101e ac1a24 d22a2a ec4a36 ff7a52");
  const BELT = R("220c08 3a160c 582412 76361a 964c24 b06632");
  const GEM = R("3a0414 700a20 aa1428 de2c34 ff5c4c ffa690 ffe8e0");
  const LINE = rgb("#341404"), LINEC = rgb("#22020a");

  function cape(sw) {
    const hem = [[150, 148], [132, 142], [116, 151], [99, 142], [82, 150], [65, 142], [48, 151], [32, 142], [14, 148]];
    const moved = hem.map((p, i) => [p[0] + sw * (1 + (i % 2) * 0.5), p[1] + (i % 2 ? sw * 0.5 : -sw * 0.4)]);
    const shape = poly([[42, 36], [122, 36], [138, 60], [145, 100]].concat(moved, [[19, 100], [26, 60]]));
    solid(shape, CAPE, {
      r: 7, line: LINEC, amb: 0.24, k: 0.5,
      add: (x, y) => {
        const k = clamp((y - 60) / 90, 0, 1);
        const f = (x - 82) * (1 - k * 0.22) * 0.27 + sw * k * 0.9;
        return Math.sin(f) * 0.2 * (0.35 + k) + Math.sin(f * 2.1 + 1) * 0.05 - (y < 70 ? 0.1 : 0) + (noise(x * 0.6, y * 0.6) - 0.5) * 0.07;
      }
    });
    trace(spline(moved.map(p => [p[0], p[1] - 4])), rgb("#ffcc30"), 0.9);
    trace(spline(moved.map(p => [p[0], p[1] - 3])), LINEC, 0.35);
  }
  function chestNormal(x, y) {
    const h = (a, b) => {
      const u = (a - 82) / 40;
      return 24 * Math.sqrt(Math.max(0.02, 1 - u * u * 0.95)) + 9 * Math.exp(-((a - 66) ** 2 / 190 + (b - 66) ** 2 / 150)) + 9 * Math.exp(-((a - 98) ** 2 / 190 + (b - 66) ** 2 / 150)) + 3.5 * Math.exp(-((a - 82) ** 2) / 14) - ((b - 66) ** 2) / 240;
    };
    const gx = (h(x + 1, y) - h(x - 1, y)) / 2, gy = (h(x, y + 1) - h(x, y - 1)) / 2, l = Math.sqrt(gx * gx + gy * gy + 1);
    return [-gx / l, -gy / l, 1 / l];
  }
  function engrave(pts) {
    const p = spline(pts, false, 10);
    trace(p, LINE, 0.55);
    trace(p.map(q => [q[0], q[1] + 1.4]), WHITE, 0.5);
  }
  function gem(x, y, rx, ry) {
    solid(oval(x, y, rx + 3, ry + 3), GOLD, { line: LINE, spec: 0.5, shin: 12 });
    const p = [];
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + TAU / 16;
      p.push([x + Math.cos(a) * (rx + 0.5), y + Math.sin(a) * (ry + 0.5)]);
    }
    fill(poly(p), GEM[3], LINE);
    const tones = [0.2, 0.3, 0.45, 0.72, 0.9, 0.74, 0.52, 0.32];
    for (let i = 0; i < 8; i++) fill(poly([[x, y], p[i], p[(i + 1) % 8]]), (a, b) => tone(GEM, tones[(i + 1) % 8], a, b));
    const inner = p.map(q => [x + (q[0] - x) * 0.52, y + (q[1] - y) * 0.52]);
    fill(poly(inner), (a, b) => tone(GEM, 0.55 - (a - x + b - y) * 0.035, a, b), GEM[5]);
    px(x - rx * 0.35, y - ry * 0.4, WHITE); px(x - rx * 0.35 - 1, y - ry * 0.4, WHITE); px(x - rx * 0.35, y - ry * 0.4 - 1, WHITE);
  }
  function armor() {
    for (const s of [-1, 1]) {
      solid(poly([[82 + s * 26, 38], [82 + s * 38, 40], [82 + s * 36, 70], [82 + s * 28, 82]]), GOLD.slice(0, 6), { r: 5, line: LINE });
    }
    const torso = poly(spline([[50, 39], [62, 35], [68, 44], [82, 48], [96, 44], [102, 35], [114, 39]]).concat(spline([[114, 39], [112, 58], [120, 70], [116, 90], [108, 102], [110, 112]]), spline([[54, 112], [56, 102], [48, 90], [44, 70], [52, 58], [50, 39]])));
    solid(torso, GOLD, { line: LINE, normal: chestNormal, amb: 0.14, k: 0.72, spec: 0.5, shin: 18, add: (x, y) => (y > 96 ? -(y - 96) * 0.008 : 0) });
    engrave([[49, 74], [56, 84], [68, 86], [79, 79]]);
    engrave([[115, 74], [108, 84], [96, 86], [85, 79]]);
    engrave([[82, 80], [82, 94], [82, 108]]);
    engrave([[56, 96], [68, 100], [80, 98]]);
    engrave([[108, 96], [96, 100], [84, 98]]);
    engrave([[53, 44], [58, 54], [56, 64], [49, 68]]);
    engrave([[111, 44], [106, 54], [108, 64], [115, 68]]);
    const neck = blob([[66, 37], [74, 33], [90, 33], [98, 37], [92, 45], [82, 48], [72, 45]]);
    fill(neck, (x, y) => tone(BELT, 0.05 + (y - 33) * 0.018, x, y), LINE);
    solid(tube(spline([[63, 35], [70, 45], [82, 50], [94, 45], [101, 35]]), 3.4), GOLD, { line: LINE, spec: 0.5 });
    trace(spline([[66, 40], [74, 46], [82, 48]]), WHITE, 0.55);
    const fauld = (y, h, a, b) => {
      const p = poly(spline([[82 - a, y], [82, y + 3], [82 + a, y]]).concat(spline([[82 + b, y + h], [82, y + h + 4], [82 - b, y + h]])));
      solid(p, GOLD, { r: 5, line: LINE, spec: 0.3, add: (x) => (82 - x) / 150 });
      trace(spline([[82 - b + 2, y + h - 2], [82, y + h + 2], [82 + b - 2, y + h - 2]]), LINE, 0.3);
    };
    fauld(130, 9, 31, 34);
    fauld(122, 8, 30, 32);
    for (const s of [-1, 1]) {
      const M = p => [82 + s * p[0], p[1]];
      solid(poly([M([6, 128]), M([33, 126]), M([35, 142]), M([22, 150]), M([9, 143])]), GOLD, { r: 6, line: LINE, spec: 0.3, add: (x) => (82 - x) / 180 });
      engrave([M([11, 133]), M([21, 141]), M([31, 132])]);
      dot(...M([21, 133]), 2.4, GOLD[2]); px(...M([22, 132]), GOLD[8]);
    }
    const belt = poly(spline([[54, 108], [82, 111], [110, 108]]).concat(spline([[112, 121], [82, 125], [52, 121]])));
    solid(belt, BELT, { r: 5, line: LINE, add: (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.15 });
    for (const x of [58, 65, 99, 106]) { dot(x, 116, 2.2, GOLD[4]); px(x - 1, 115, GOLD[8]); }
    const buckle = poly([[72, 108], [92, 108], [95, 116], [92, 126], [72, 126], [69, 116]]);
    solid(buckle, GOLD, { r: 6, line: LINE, spec: 0.5, shin: 12 });
    fill(poly([[76, 113], [88, 113], [88, 121], [76, 121]]), (x, y) => tone(GOLD, 0.18 + (y - 113) * 0.05, x, y), LINE);
    seg(81, 112, 81, 122, GOLD[7], 2);
    for (const s of [-1, 1]) {
      const M = p => [82 + s * p[0], p[1]];
      solid(blob([M([28, 60]), M([48, 66]), M([66, 62]), M([66, 80]), M([52, 90]), M([34, 80])]), GOLD, { r: 8, line: LINE, spec: 0.3 });
      solid(blob([M([26, 52]), M([46, 58]), M([70, 52]), M([68, 70]), M([52, 76]), M([30, 70])]), GOLD, { r: 8, line: LINE, spec: 0.3 });
      const dome = blob([M([23, 40]), M([36, 30]), M([56, 30]), M([70, 42]), M([70, 56]), M([52, 64]), M([28, 60]), M([22, 50])]);
      solid(dome, GOLD, {
        line: LINE, spec: 0.55, shin: 16, amb: 0.16, k: 0.74,
        normal: (x, y) => {
          const u = (x - 82 - s * 45) / 30, v = (y - 50) / 24, z = Math.sqrt(Math.max(0.05, 1 - u * u - v * v)), l = Math.sqrt(u * u + v * v + z * z);
          return [u / l, v / l, z / l];
        }
      });
      engrave([M([28, 53]), M([46, 57]), M([66, 50])]);
      engrave([M([30, 68]), M([48, 70]), M([65, 65])]);
      for (const p of [[33, 55], [62, 55], [34, 73], [61, 73]]) { dot(...M(p), 2, GOLD[2]); px(82 + s * p[0] - 1, p[1] - 1, GOLD[8]); }
      gem(82 + s * 27, 43, 4.2, 4.2);
    }
    gem(82, 68, 8.5, 9.5);
    for (const s of [-1, 1]) {
      engrave([[82 + s * 12, 62], [82 + s * 20, 58], [82 + s * 25, 62], [82 + s * 22, 66], [82 + s * 19, 63]]);
      engrave([[82 + s * 11, 76], [82 + s * 16, 80], [82 + s * 22, 77]]);
    }
  }
  function scene(t) {
    const bob = Math.round(1.5 * Math.sin(TAU * t / 24));
    const sw = Math.round(3 * Math.sin(TAU * t / 48 * 2));
    blit(lay("c" + sw, () => cape(sw)), 0, bob > 0 ? 0 : bob);
    const L = lay("a", armor);
    blit(L, 0, bob);
    if (t >= 14 && t < 36) shine(L, 50 + (t - 14) * 9, 17, 0.7, 0, bob);
    spark(64, 57 + bob, tw(t, 4, 18, 10), rgb("#ffd830"), rgb("#8a4006"));
    spark(127, 36 + bob, tw(t, 24, 12, 6), rgb("#ffd830"), rgb("#8a4006"));
    spark(100, 116 + bob, tw(t, 36, 12, 5), rgb("#ffd830"), rgb("#8a4006"));
    spark(146, 24, tw(t, 12, 14, 5), rgb("#ffd830"), rgb("#8a4006"));
    spark(18, 26, tw(t, 34, 14, 4), rgb("#ffd830"), rgb("#8a4006"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_gold_armor_hi;
},
function(){
const equip_magic_ring_red_hi = (() => {
  // 炎のルビー指輪　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function dot(x, y, r, c) { fill(oval(x, y, r, r), c); }

  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tw(t, start, len, max) {
    const d = (t - start + 48) % 48;
    return d < len ? Math.round(max * Math.sin(Math.PI * (d + 0.5) / len)) : 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const GOLD = R("4a2004 7a3a06 aa5c08 d4860c f0ae16 ffd02a ffe656 fff498 fffde2");
  const RUBY = R("2c0212 540622 860c2a b81430 e02434 fc4a42 ff8264 ffbc9c fff0e6");
  const FLAME = R("9a1408 d42c08 f85c0c ff9418 ffc428 ffe860 fffbc8");
  const LINE = rgb("#341404"), LINER = rgb("#22020c");
  const GX = 82, GY = 57;
  const tubeR = a => 10.5 + 3 * Math.sin(a);

  function band() {
    const shape = torus(82, 104, 44, 33, tubeR);
    solid(shape, GOLD, { line: LINE, spec: 0.55, shin: 16, amb: 0.17, k: 0.72, bounce: 0.2 });
    const arc = (a0, a1, off, c, q) => {
      const p = [];
      for (let a = a0; a <= a1; a += 0.04) p.push([82 + (44 + off * Math.cos(a)) * Math.cos(a), 104 + (33 + off) * Math.sin(a)]);
      trace(p, c, q);
    };
    arc(0.12, 3.02, -5.5, LINE, 0.45);
    arc(0.12, 3.02, -4.5, WHITE, 0.4);
    arc(0.2, 2.94, 5.5, LINE, 0.4);
    for (let a = 0.34; a < 2.9; a += 0.32) {
      const r = tubeR(a), x = 82 + 44 * Math.cos(a), y = 104 + 33 * Math.sin(a);
      fill(poly([[x - 3.4, y], [x, y - r * 0.3], [x + 3.4, y], [x, y + r * 0.3]]), (i, j) => tone(GOLD, j < y ? 0.3 : 0.55, i, j), LINE);
      px(x, y + 1, GOLD[8]);
      dot(82 + 44 * Math.cos(a + 0.16), 104 + 33 * Math.sin(a + 0.16), 1.2, GOLD[7]);
    }
    for (const s of [-1, 1]) {
      const M = p => [82 + s * p[0], p[1]];
      const shoulder = spline([M([31, 82]), M([25, 77]), M([18, 77]), M([16, 81]), M([19, 84]), M([22, 82])]);
      solid(tube(shoulder, shoulder.map((q, i) => 3 - 1.8 * i / (shoulder.length - 1))), GOLD, { line: LINE, spec: 0.4 });
    }
  }
  function setting() {
    const basket = poly([[60, 63], [104, 63], [99, 72], [94, 80], [70, 80], [65, 72]]);
    solid(basket, GOLD, { r: 7, line: LINE, spec: 0.4, add: (x) => (82 - x) / 130 });
    for (const x of [72, 82, 92]) {
      fill(oval(x, 73, 3, 4.6), GOLD[1], LINE);
      fill(oval(x, 73.6, 1.6, 2.8), RUBY[4]); px(x - 1, 72, RUBY[7]);
    }
    solid(tube([[65, 79], [82, 82], [99, 79]], 3.6), GOLD, { line: LINE, spec: 0.5 });
    const out = [[68, 36], [96, 36], [108, 49], [108, 62], [96, 73], [68, 73], [56, 62], [56, 49]];
    const tab = [[73, 45], [91, 45], [97, 51], [97, 58], [91, 63], [73, 63], [67, 58], [67, 51]];
    fill(poly(out), RUBY[3], LINER);
    const tones = [0.78, 0.5, 0.36, 0.2, 0.44, 0.34, 0.62, 0.88];
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      fill(poly([out[i], out[j], tab[j], tab[i]]), (x, y) => tone(RUBY, tones[i] + (noise(x * 0.18, y * 0.18) - 0.5) * 0.16, x, y));
      trace([out[i], tab[i]], WHITE, 0.3);
    }
    fill(poly(tab), (x, y) => {
      let v = 0.56 - (x - 82 + y - 54) * 0.012;
      if (x - y > 24 && x - y < 34) v += 0.16;
      if (y > 57 && x > 82) v += 0.12;
      return tone(RUBY, v, x, y);
    });
    trace(tab.concat([tab[0]]), WHITE, 0.42);
    path([[71, 49], [73, 47], [80, 47]], RUBY[8], 2);
    px(75, 51, WHITE); px(76, 51, WHITE); px(75, 52, WHITE);
    path([[88, 68], [96, 68], [103, 61]], RUBY[6], 1);
    for (const [x, y, dx, dy] of [[59, 45, 8, 7], [105, 45, -8, 7], [59, 67, 8, -7], [105, 67, -8, -7]]) {
      solid(tube([[x, y], [x + dx * 0.8, y + dy * 0.8]], [3.4, 1.7]), GOLD, { line: LINE, spec: 0.5 });
      px(x - 1, y - 1, GOLD[8]);
    }
  }
  function flame(x, y, w, h, phase, t) {
    const a = Math.sin(TAU * t / 12 + phase), b = Math.sin(TAU * t / 8 + phase * 2);
    const tall = h * (1 + 0.14 * b);
    const shape = (k, c, line) => {
      const hh = tall * k, ww = w * (0.35 + k * 0.65);
      const pts = spline([[x - ww * 0.7, y], [x - ww, y - hh * 0.28], [x - ww * 0.45 + a * 1.5, y - hh * 0.55], [x + a * 3, y - hh], [x + ww * 0.25 + b * 1.5, y - hh * 0.6], [x + ww * 0.9 - b, y - hh * 0.4], [x + ww * 0.7, y]], false, 5);
      fill(poly(pts), c, line);
    };
    shape(1, FLAME[1], FLAME[0]);
    shape(0.76, FLAME[3], 0);
    shape(0.54, FLAME[4], 0);
    shape(0.32, FLAME[6], 0);
  }
  function scene(t) {
    const bob = Math.round(1.5 * Math.sin(TAU * t / 48));
    const glow = Math.sin(TAU * t / 24);
    flame(65, 48 + bob, 9, 27, 1.2, t);
    flame(99, 47 + bob, 9, 25, 3.6, t);
    flame(82, 42 + bob, 11, 28, 0, t);
    const B = lay("b", band), S = lay("s", setting);
    blit(B, 0, bob);
    blit(S, 0, bob);
    for (let y = -10; y <= 10; y++) {
      for (let x = -14; x <= 14; x++) {
        const q = (x * x) / 196 + (y * y) / 100;
        if (q < 1) tint(GX + x, GY - 3 + bob + y, FLAME[5], (1 - q) * 0.16 * (1 + glow));
      }
    }
    if (t >= 10 && t < 34) shine(B, 90 + (t - 10) * 7, 15, 0.75, 0, bob);
    if (t >= 16 && t < 30) shine(S, 90 + (t - 16) * 7, 9, 0.6, 0, bob);
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 24) / 24;
      const x = [56, 108, 70, 96, 48, 114][i] + Math.sin(TAU * p + i) * 4, y = [44, 44, 26, 22, 56, 58][i] - p * 22 + bob;
      const r = p < 0.15 ? 1 : p < 0.55 ? 2 : p < 0.8 ? 1 : 0;
      spark(x, clamp(y, 10, 150), r, FLAME[3], FLAME[0]);
    }
    spark(70, 48 + bob, tw(t, 4, 12, 7), rgb("#ffb0a0"), rgb("#86101c"));
    spark(46, 108 + bob, tw(t, 22, 12, 6), rgb("#ffd830"), rgb("#8a4006"));
    spark(126, 126 + bob, tw(t, 36, 12, 5), rgb("#ffd830"), rgb("#8a4006"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_magic_ring_red_hi;
},
function(){
const equip_silver_bracelet_hi = (() => {
  // 白銀の腕輪　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  const minus = (a, b) => ({ box: a.box, has: (x, y) => a.has(x, y) && !b.has(x, y) });

  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function dot(x, y, r, c) { fill(oval(x, y, r, r), c); }

  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tw(t, start, len, max) {
    const d = (t - start + 48) % 48;
    return d < len ? Math.round(max * Math.sin(Math.PI * (d + 0.5) / len)) : 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const SILVER = R("1e2242 363c62 565e88 7e87aa a6b0cc cad3e6 e6edf9 f8fbff ffffff");
  const GEM = R("062058 0a3890 1460c4 289ae8 60d0fc c8f6ff");
  const LINE = rgb("#141630");
  const CX = 82, CY = 70, RX = 66, RY = 39, IX = 55, IY = 29, H = 32;

  const ry1 = x => RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2));
  function bangle() {
    const top = oval(CX, CY, RX, RY), hole = oval(CX, CY, IX, IY), low = oval(CX, CY + H, IX, IY);
    const inner = minus(hole, low);
    solid(inner, SILVER, {
      line: LINE, amb: 0.14, k: 0.5, bounce: 0.04,
      normal: (x, y) => {
        const u = clamp((x - CX) / IX, -0.95, 0.95);
        return [-u * 0.9, 0.18, Math.sqrt(1 - u * u * 0.81)];
      },
      add: (x, y) => {
        const depth = y - (CY - IY * Math.sqrt(Math.max(0, 1 - ((x - CX) / IX) ** 2)));
        return -0.08 + depth * 0.008 + (noise(x * 0.06, y * 0.8) - 0.5) * 0.14 + (Math.abs(depth - 6) < 1 ? 0.2 : 0) + (Math.abs(depth - 8) < 1 ? -0.14 : 0);
      }
    });
    const wall = {
      box: [CX - RX, CY, CX + RX, CY + RY + H],
      has: (x, y) => Math.abs(x - CX) <= RX && y >= CY + ry1(x) - 1 && y <= CY + H + ry1(x)
    };
    solid(wall, SILVER, {
      line: LINE, amb: 0.17, k: 0.72, spec: 0.45, shin: 10,
      normal: (x, y) => {
        const u = clamp((x - CX) / RX, -0.98, 0.98), d = y - CY - ry1(x);
        const v = d < 5 ? -(5 - d) * 0.13 : d > H - 5 ? (d - H + 5) * 0.15 : 0;
        const z = Math.sqrt(Math.max(0.05, 1 - u * u * 0.9)), l = Math.sqrt(u * u * 0.9 + v * v + z * z);
        return [u * 0.95 / l, v / l, z / l];
      },
      add: (x, y) => (noise(x * 0.5, y * 0.06) - 0.5) * 0.1 + (Math.abs(x - 50) < 5 ? 0.14 : 0) + (Math.abs(x - 126) < 3 ? 0.1 : 0)
    });
    solid(minus(top, hole), SILVER, {
      line: LINE, amb: 0.34, k: 0.56, spec: 0.3,
      normal: (x, y) => {
        const a = Math.atan2((y - CY) / RY, (x - CX) / RX);
        const q = Math.hypot((x - CX) / RX, (y - CY) / RY);
        const e = clamp((q - 0.9) / 0.12, -0.8, 0.8);
        const nx = Math.cos(a) * e, ny = Math.sin(a) * e, nz = Math.sqrt(1 - e * e);
        return [nx, ny, nz];
      },
      add: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.07
    });
    const at = (a, h) => [CX + RX * Math.cos(a), CY + RY * Math.sin(a) + h];
    const line = (h, c, q) => {
      const p = [];
      for (let a = 0.06; a <= Math.PI - 0.05; a += 0.04) p.push(at(a, h));
      trace(p, c, q);
    };
    line(5, LINE, 0.55); line(6, WHITE, 0.5); line(H - 6, LINE, 0.55); line(H - 5, WHITE, 0.45);
    const vine = [];
    for (let a = 0.18; a <= Math.PI - 0.17; a += 0.025) vine.push(at(a, 16 + 5.2 * Math.sin(a * 13)));
    trace(vine, LINE, 0.6);
    trace(vine.map(p => [p[0], p[1] + 1]), WHITE, 0.6);
    for (let i = 1; i < 13; i++) {
      const a = (i + 0.5) * Math.PI / 13;
      if (a < 0.25 || a > 2.9 || Math.abs(a - Math.PI / 2) < 0.19) continue;
      const up = Math.sin(a * 13) > 0 ? -1 : 1, b = at(a, 16 + 5.2 * Math.sin(a * 13));
      const sq = clamp(Math.sin(a) * 1.2, 0.45, 1);
      const curl = [[0, 0], [3, 4 * up], [1, 7 * up], [-3, 6 * up], [-3, 3 * up], [-1, 3 * up]].map(q => [b[0] + q[0] * sq, b[1] + q[1]]);
      const p = spline(curl);
      trace(p, LINE, 0.55);
      trace(p.map(q => [q[0] + 1, q[1]]), WHITE, 0.45);
      dot(b[0] + 6 * sq, b[1] + 5 * up, 1.3, SILVER[2]); px(b[0] + 6 * sq - 1, b[1] + 5 * up - 1, WHITE);
    }
    const gx = CX, gy = CY + RY + H / 2;
    for (const s of [-1, 1]) solid(tube([[gx + s * 10, gy], [gx + s * 17, gy - 3], [gx + s * 19, gy + 2], [gx + s * 15, gy + 4]], [3.4, 2.6, 1.8, 1.2]), SILVER, { line: LINE, spec: 0.5 });
    solid(oval(gx, gy, 11, 11.5), SILVER, { line: LINE, spec: 0.5, shin: 12 });
    solid(oval(gx, gy, 7, 7.5), GEM, { line: LINE, spec: 0.9, shin: 12, amb: 0.2, add: (x, y) => clamp((x - gx + y - gy) / 12, 0, 1) * 0.4 });
    px(gx - 3, gy - 4, WHITE); px(gx - 2, gy - 4, WHITE); px(gx - 3, gy - 3, WHITE); px(gx - 4, gy - 3, WHITE);
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + TAU / 8;
      px(gx + Math.cos(a) * 9.4, gy + Math.sin(a) * 9.4, WHITE);
    }
  }
  function scene(t) {
    const bob = Math.round(2 * Math.sin(TAU * t / 48));
    const L = lay("r", bangle);
    blit(L, 0, bob);
    const a0 = t * TAU / 48 + 1.9;
    for (let i = 0; i < L.idx.length; i++) {
      const x = L.idx[i] % N, y = L.idx[i] / N | 0;
      const c = L.col[i];
      if ((c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < 210) continue;
      const front = y > CY + ry1(x) - 1;
      const inside = !front && ((x - CX) / IX) ** 2 + ((y - CY) / IY) ** 2 < 1;
      const a = front ? Math.acos(clamp((x - CX) / RX, -1, 1)) : inside ? -Math.acos(clamp((x - CX) / IX, -1, 1)) : Math.atan2((y - CY) / RY, (x - CX) / RX);
      let d = ((a - a0) % TAU + TAU * 1.5) % TAU - Math.PI;
      d = Math.abs(d);
      if (d > 0.34) continue;
      const q = (d < 0.1 ? 0.9 : d < 0.21 ? 0.62 : 0.3) * (inside ? 0.42 : 1);
      T[(y + bob) * N + x] = mix(c, d < 0.21 ? WHITE : rgb("#c8f0ff"), q);
    }
    const s = Math.sin(a0);
    const hx = CX + RX * 0.92 * Math.cos(a0), hy = CY + bob + RY * 0.94 * s + (s > 0 ? 5 : 0);
    spark(hx, hy, 4 + Math.round(2 * Math.sin(TAU * t / 8)), rgb("#98d8ff"), rgb("#283478"));
    spark(22, 36 + bob, tw(t, 4, 14, 6), rgb("#98d8ff"), rgb("#283478"));
    spark(146, 130 + bob, tw(t, 22, 14, 6), rgb("#98d8ff"), rgb("#283478"));
    spark(134, 24 + bob, tw(t, 34, 14, 7), rgb("#98d8ff"), rgb("#283478"));
    spark(30, 134 + bob, tw(t, 16, 12, 4), rgb("#98d8ff"), rgb("#283478"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_silver_bracelet_hi;
},
function(){
const tool_herb_bundle_hi = (() => {
  // 緑の薬草束　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const BACK = R("06221e 0a362c 0e4e36 166a3a 248638 40a23c 68be48");
  const GREEN = R("0a2e1a 104a26 1a6a2c 2c8e30 4ab234 76d03c aae852 dcf880");
  const LIME = R("123818 1e5a20 2e7e26 4aa22a 70c230 9cdc40 ccf064 f0fc9c");
  const HEMP = R("4a2a0e 6e4418 946226 b88236 d6a44c ecc470 fce29c");
  const PETAL = R("8c86b4 c2bedc ecebf8 ffffff");
  const LINE = rgb("#062016"), LINEH = rgb("#2e1806");
  const TX = 82, TY = 112;

  function sprig(deg, len, w, ramp, bend) {
    const a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
    const base = [TX + s * len * 0.22, TY - c * len * 0.22], tip = [TX + s * len, TY - c * len];
    const stem = [[TX + s * 2, TY], [TX + s * len * 0.14, TY - c * len * 0.16], base];
    solid(tube(spline(stem), 2.4), GREEN.slice(1, 7), { line: LINE });
    leaf(base[0], base[1], tip[0], tip[1], w, ramp, LINE, bend);
  }
  function backLeaves(k) {
    const d = k * 1.3;
    sprig(-52 + d, 82, 13, BACK, -3);
    sprig(-18 - d, 94, 12.5, BACK, -2);
    sprig(16 + d, 96, 12.5, BACK, 2);
    sprig(50 - d, 84, 13, BACK, 3);
  }
  function frontLeaves(k) {
    const d = k * 1.6;
    sprig(-74 + d, 70, 11.5, GREEN, 4);
    sprig(74 - d, 70, 11.5, GREEN, -4);
    sprig(-36 - d, 80, 14, GREEN, -3);
    sprig(35 + d, 80, 14, GREEN, 3);
    sprig(-1 + d * 0.8, 94, 15.5, LIME, 1.5);
    sprig(-58 + d, 46, 9, LIME, -2);
    sprig(58 - d, 46, 9, LIME, 2);
  }
  function flower(x, y, r) {
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - TAU / 4;
      solid(oval(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, r * 0.62, a), PETAL, { line: rgb("#3c4470"), amb: 0.45, k: 0.6 });
    }
    solid(oval(x, y, r * 0.55, r * 0.55), R("a86008 e89c10 ffcc28 fff08c"), { line: rgb("#6a3404") });
  }
  function stems() {
    const ends = [[-22, 31], [20, 32], [-12, 35], [11, 36], [0, 34]];
    ends.forEach(([x, y], i) => {
      const p = spline([[TX + x * 0.15, TY - 4], [TX + x * 0.35, TY + y * 0.45], [TX + x, TY + y]]);
      solid(tube(p, 4), i % 2 ? GREEN.slice(1, 6) : GREEN.slice(2, 7), { line: LINE });
      trace(p.slice(4), WHITE, 0.25);
      solid(oval(TX + x, TY + y, 4.4, 2.8, -x * 0.012), LIME.slice(3), { line: LINE });
    });
  }
  function rope() {
    for (const [y, half] of [[104, 12.5], [110.5, 12], [117, 12.5]]) {
      const p = spline([[TX - half, y - 1], [TX, y + 3], [TX + half, y - 1]]);
      solid(tube(p, 3.6), HEMP, {
        line: LINEH,
        add: (x, yy) => (((x + yy) % 5 + 5) % 5 < 2 ? -0.18 : 0.06) + (hash(x, yy) - 0.5) * 0.1
      });
    }
    const knot = [TX + 9, 112];
    for (const loop of [
      [knot, [103, 100], [116, 102], [113, 112], [100, 114], knot],
      [knot, [105, 117], [117, 124], [106, 128], [97, 119], knot]
    ]) {
      const p = spline(loop);
      solid(tube(p, 2.7), HEMP, { line: LINEH, add: (x, y) => ((x + y) % 4 === 0 ? -0.16 : 0.03) });
    }
    for (const tail of [[knot, [94, 125], [99, 135], [96, 143]], [knot, [101, 122], [110, 130], [114, 139]]]) {
      const p = spline(tail);
      solid(tube(p, 2.5), HEMP, { line: LINEH, add: (x, y) => ((x - y) % 4 === 0 ? -0.16 : 0.03) });
      const e = tail[tail.length - 1];
      for (const dx of [-3, 0, 3]) seg(e[0], e[1], e[0] + dx, e[1] + 5, HEMP[dx ? 2 : 4], 1);
    }
    solid(oval(knot[0], knot[1], 5.4, 5), HEMP, { line: LINEH, spec: 0.15 });
    trace([[knot[0] - 3, knot[1] - 2], [knot[0] + 2, knot[1] + 3]], LINEH, 0.45);
  }
  function scene(t) {
    const k1 = Math.round(2 * Math.sin(TAU * t / 48));
    const k2 = Math.round(2 * Math.sin(TAU * t / 48 - 1.3));
    blit(lay("stems", stems));
    blit(lay("back" + k1, () => backLeaves(k1)));
    blit(lay("front" + k2, () => frontLeaves(k2)));
    const fx = [[47, 61], [112, 50], [64, 88], [105, 87]];
    fx.forEach(([x, y], i) => {
      const sway = Math.round((i < 2 ? k1 : k2) * (i % 2 ? -0.8 : 0.8));
      blit(lay("fl" + i, () => flower(x, y, i < 2 ? 5 : 4.2)), sway, 0);
    });
    blit(lay("rope", rope));
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 48) / 48;
      const x = [22, 138, 40, 128, 143, 19][i] + Math.sin(TAU * p + i) * 4, y = [100, 112, 46, 42, 70, 62][i] - p * 28;
      const r = Math.round((i < 2 ? 6 : 5) * Math.sin(Math.PI * p));
      spark(x, y, r, rgb("#9cf46c"), rgb("#14622c"));
    }
    if (t >= 10 && t < 40) {
      const y = 130 - (t - 10) * 3.4;
      for (const x of [56, 110]) { px(x, y, WHITE); px(x, y - 1, rgb("#d4ffb0")); px(x, y + 1, rgb("#d4ffb0")); px(x - 1, y, rgb("#d4ffb0")); px(x + 1, y, rgb("#d4ffb0")); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_herb_bundle_hi;
},
function(){
const tool_antidote_leaf_hi = (() => {
  // 解毒の青い実　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function dot(x, y, r, c) { fill(oval(x, y, r, r), c); }

  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tw(t, start, len, max) {
    const d = (t - start + 48) % 48;
    return d < len ? Math.round(max * Math.sin(Math.PI * (d + 0.5) / len)) : 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const BERRY = R("080e46 0e1e74 1634a8 1e52d0 2c78ec 46a0fa 74c6ff b4e6ff e8faff");
  const GREEN = R("0a2c1c 10482a 186a2e 288e32 46b236 72d03e a8e854 daf884");
  const DEEP = R("06221e 0a362c 0e4e36 166a3a 248638 40a23c 68be48");
  const TWIG = R("241006 3e200a 5e3412 80501e a27032 c4924a");
  const LINE = rgb("#04101c"), LINEB = rgb("#050a34");

  function leaves(k) {
    const d = k * 1.2;
    leaf(84, 62, 40 - d, 20 + d, 14, DEEP, LINE, -3);
    leaf(82, 60, 98 + d * 1.5, 9 + Math.abs(d) * 0.4, 16, GREEN, LINE, 4);
    leaf(76, 64, 11 + Math.abs(d) * 0.3, 50 + d * 1.8, 21, GREEN, LINE, -6);
    leaf(90, 64, 153 - Math.abs(d) * 0.3, 54 - d * 1.8, 21, GREEN, LINE, 6);
    leaf(70, 92, 20 - d, 122 + d, 12, DEEP, LINE, 4);
    leaf(96, 92, 146 + d, 122 - d, 12, DEEP, LINE, -4);
  }
  function stems() {
    const main = spline([[92, 30], [86, 44], [82, 60]]);
    solid(tube(main, main.map((q, i) => 3 + 1.8 * i / (main.length - 1))), TWIG, { line: LINE, spec: 0.2 });
    trace(main.map(p => [p[0] - 1, p[1]]), WHITE, 0.25);
    solid(oval(92, 29, 3.6, 2.6, -0.6), TWIG.slice(2), { line: LINE });
    for (const s of [[[82, 58], [66, 62], [56, 76]], [[82, 58], [100, 62], [110, 76]], [[82, 58], [86, 78], [83, 96]]]) {
      const p = spline(s);
      solid(tube(p, 2.8), TWIG, { line: LINE });
      trace(p.slice(2, p.length - 2).map(q => [q[0], q[1] - 1]), WHITE, 0.25);
    }
    solid(oval(82, 59, 6, 5.5), TWIG, { line: LINE });
  }
  function berry(cx, cy, r) {
    solid(oval(cx, cy, r, r * 0.97), BERRY, {
      line: LINEB, amb: 0.14, k: 0.6, spec: 0.35, shin: 14, bounce: 0.2,
      add: (x, y) => {
        const glow = Math.exp(-(((x - cx - r * 0.3) ** 2 + (y - cy - r * 0.42) ** 2) / (r * r * 0.14)));
        return glow * 0.3 + (noise(x * 0.14 + cx, y * 0.14) - 0.5) * 0.14 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.05;
      }
    });
    for (let a = 0.35; a < 2.3; a += 0.03) {
      const x = cx + Math.cos(a) * (r - 3.6), y = cy + Math.sin(a) * (r - 3.6);
      tint(x, y, rgb("#9ce8ff"), a > 0.7 && a < 1.8 ? 0.72 : 0.36);
    }
    for (const [u, v] of [[0.28, 0.3], [-0.05, 0.5], [0.46, 0.04]]) {
      const x = cx + u * r, y = cy + v * r;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 4) tint(x + i, y + j, rgb("#0c1c78"), 0.24);
      px(x - 1, y - 1, BERRY[6]);
    }
    fill(oval(cx - r * 0.38, cy - r * 0.4, r * 0.25, r * 0.16, -0.7), WHITE);
    fill(oval(cx - r * 0.56, cy - r * 0.12, r * 0.08, r * 0.1), BERRY[8]);
    px(cx + r * 0.42, cy + r * 0.58, WHITE); px(cx + r * 0.42 + 1, cy + r * 0.58 - 1, WHITE);
    const tx = cx + (82 - cx) * 0.14, ty = cy - r * 0.74;
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - TAU / 4 + 0.2, q = i % 2 ? 3.4 : r * 0.36;
      star.push([tx + Math.cos(a) * q, ty + Math.sin(a) * q * 0.55]);
    }
    solid(poly(star), GREEN, { r: 3, line: LINE, amb: 0.3 });
    dot(tx, ty, 2.2, TWIG[2]); px(tx - 1, ty - 1, TWIG[5]);
  }
  function scene(t) {
    const k = Math.round(2 * Math.sin(TAU * t / 48));
    blit(lay("l" + k, () => leaves(k)));
    blit(lay("s", stems));
    const b1 = Math.round(1.3 * Math.sin(TAU * t / 24)), b2 = Math.round(1.3 * Math.sin(TAU * t / 24 + 2.1)), b3 = Math.round(1.3 * Math.sin(TAU * t / 24 + 4.2));
    blit(lay("b1", () => berry(56, 97, 28)), 0, b1);
    blit(lay("b2", () => berry(109, 98, 28)), 0, b2);
    blit(lay("b3", () => berry(83, 119, 30)), 0, b3);
    spark(45, 86 + b1, tw(t, 2, 14, 8), rgb("#84d4ff"), rgb("#12247c"));
    spark(98, 87 + b2, tw(t, 18, 14, 7), rgb("#84d4ff"), rgb("#12247c"));
    spark(72, 107 + b3, tw(t, 32, 14, 8), rgb("#84d4ff"), rgb("#12247c"));
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const x = [18, 142, 34, 132][i] + Math.sin(TAU * p + i) * 3, y = [108, 100, 140, 36][i] - p * 24;
      spark(x, y, Math.round(4 * Math.sin(Math.PI * p)), rgb("#a4f478"), rgb("#14622c"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_antidote_leaf_hi;
},
function(){
const tool_golden_chest_hi = (() => {
  // 黄金の宝箱　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function dot(x, y, r, c) { fill(oval(x, y, r, r), c); }

  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tw(t, start, len, max) {
    const d = (t - start + 48) % 48;
    return d < len ? Math.round(max * Math.sin(Math.PI * (d + 0.5) / len)) : 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const GOLD = R("4e2404 7e4006 b0640a da900e f6b616 ffd22c ffe75a fff6a0 fffde6");
  const DEEP = R("2e1004 4a2006 6c3408 90500a b46e0e d28e14 e8ac22 f8c844");
  const RUBY = R("3a0214 700820 ac1228 e02432 ff544a ffa08a ffe8e0");
  const GLOW = R("e07808 ffb41c ffe04c fff6a8 ffffff");
  const LINE = rgb("#2e1002");

  const bevel = (pts, ramp, o) => solid(poly(pts), ramp, Object.assign({ r: 4, line: LINE, amb: 0.22, k: 0.7 }, o || {}));
  function rivet(x, y) {
    solid(oval(x, y, 2.6, 2.6), GOLD, { line: LINE, spec: 0.6, shin: 10 });
    px(x - 1, y - 1, WHITE);
  }
  const brush = (x, y) => (noise(x * 0.09, y * 0.7) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.08 : 0);
  function body() {
    bevel([[112, 86], [140, 68], [140, 125], [112, 144]], DEEP, { amb: 0.08, k: 0.46, add: (x, y) => brush(x, y) - (x - 112) * 0.004 });
    bevel([[22, 86], [112, 86], [112, 144], [22, 144]], DEEP, { add: (x, y) => brush(x, y) + (82 - x - (y - 110)) / 420 });
    for (const [x0, x1] of [[36, 52], [82, 98]]) {
      const cx = (x0 + x1) / 2;
      for (const q of [[[x0, 99], [x1, 99], [x1, 131], [x0, 131], [x0, 99]], [[cx, 103], [x1 - 3, 115], [cx, 127], [x0 + 3, 115], [cx, 103]]]) {
        trace(q, LINE, 0.55);
        trace(q.map(p => [p[0] + 1, p[1] + 1]), GOLD[7], 0.6);
      }
      solid(oval(cx, 115, 3.6, 3.6), GOLD, { line: LINE, spec: 0.5 });
    }
    for (const y0 of [86, 134]) {
      bevel([[22, y0], [112, y0], [112, y0 + 10], [22, y0 + 10]], GOLD, { add: (x, y) => brush(x, y) + (82 - x) / 600 });
      bevel([[112, y0], [140, y0 - 18], [140, y0 - 9], [112, y0 + 10]], GOLD.slice(0, 7), { amb: 0.14, k: 0.5 });
    }
    for (const x of [22, 102]) {
      bevel([[x, 86], [x + 11, 86], [x + 11, 144], [x, 144]], GOLD, { add: brush });
      for (const y of [91, 107, 123, 139]) rivet(x + 5.5, y);
    }
    bevel([[131, 74], [140, 68], [140, 125], [131, 131]], GOLD.slice(0, 7), { amb: 0.14, k: 0.5 });
    for (const y of [82, 100, 118]) rivet(135.5, y);
    for (const x of [20, 100]) {
      bevel([[x, 134], [x + 15, 134], [x + 15, 147], [x, 147]], GOLD, { r: 5, spec: 0.4 });
      rivet(x + 7.5, 140.5);
    }
    for (const x of [46, 62, 80]) { rivet(x, 91); rivet(x, 139); }
    trace([[24, 97], [100, 97]], LINE, 0.35);
  }
  function lock() {
    bevel([[52, 87], [82, 87], [85, 101], [77, 112], [67, 117], [57, 112], [49, 101]], GOLD, { r: 6, spec: 0.4 });
    trace([[55, 90], [79, 90], [81, 101], [75, 109], [67, 113], [59, 109], [53, 101], [55, 90]], LINE, 0.4);
    const p = [[62, 91], [72, 91], [77, 96], [77, 101], [72, 106], [62, 106], [57, 101], [57, 96]];
    fill(poly(p), RUBY[3], LINE);
    const tones = [0.9, 0.7, 0.5, 0.3, 0.22, 0.36, 0.56, 0.74];
    for (let i = 0; i < 8; i++) fill(poly([[67, 98.5], p[i], p[(i + 1) % 8]]), (x, y) => tone(RUBY, tones[i], x, y));
    fill(poly([[63, 95], [71, 95], [73, 98], [71, 102], [63, 102], [61, 98]]), (x, y) => tone(RUBY, 0.6 - (x - 67 + y - 98) * 0.04, x, y));
    px(63, 96, WHITE); px(64, 96, WHITE); px(63, 97, WHITE); px(73, 103, RUBY[5]);
    dot(67, 111, 1.8, LINE); seg(67, 111, 67, 114, LINE, 2);
  }
  function lid() {
    const surface = [[22, 82], [22, 68], [26, 57], [34, 49], [44, 46], [134, 46], [124, 49], [116, 57], [112, 68], [112, 82]];
    const curve3 = (x, y) => {
      const v = y < 68 ? -(68 - y) / 24 : (y - 68) / 80;
      const z = Math.sqrt(Math.max(0.1, 1 - v * v));
      return [(x - 82) / 420, v, z];
    };
    solid(poly(surface), DEEP, { line: LINE, normal: curve3, amb: 0.26, k: 0.7, add: brush });
    bevel([[112, 82], [112, 68], [116, 57], [124, 49], [134, 46], [139, 52], [140, 66]], DEEP, { amb: 0.08, k: 0.46 });
    trace([[117, 75], [119, 62], [125, 54], [133, 51], [135, 62], [117, 75]], LINE, 0.55);
    trace([[118, 76], [134, 65]], GOLD[6], 0.6);
    for (const [s, w] of [[22, 11], [62, 10], [101, 11]]) {
      const band = [[s, 82], [s, 68], [s + 4, 57], [s + 12, 49], [s + 22, 46], [s + 22 + w, 46], [s + 12 + w, 49], [s + 4 + w, 57], [s + w, 68], [s + w, 82]];
      solid(poly(band), GOLD, { line: LINE, normal: curve3, amb: 0.3, k: 0.72, spec: 0.35, shin: 8, add: brush });
      trace([[s + 2, 80], [s + 2, 69], [s + 6, 58], [s + 13, 51], [s + 22, 48]], WHITE, 0.45);
      for (const [x, y] of [[s + w / 2, 76], [s + w / 2 + 3, 61], [s + w / 2 + 14, 49]]) rivet(x, y);
    }
    bevel([[22, 74], [112, 74], [112, 83], [22, 83]], GOLD, { add: (x, y) => brush(x, y) + (82 - x) / 600 });
    bevel([[112, 74], [140, 57], [140, 66], [112, 83]], GOLD.slice(0, 7), { amb: 0.14, k: 0.5 });
    for (const x of [38, 52, 82, 96]) rivet(x, 78.5);
    trace([[45, 53], [58, 53]], GOLD[8], 0.7); trace([[78, 52], [98, 52]], GOLD[8], 0.6);
    bevel([[59, 72], [75, 72], [73, 87], [67, 92], [61, 87]], GOLD, { r: 5, spec: 0.5 });
    solid(oval(67, 80, 4, 4), RUBY, { line: LINE, spec: 0.8, shin: 10, amb: 0.3 });
    px(65, 78, WHITE);
  }
  function ray(x, y, ax, ay, from, len, c) {
    for (let k = from; k < from + len; k++) {
      if ((k - from) % 7 > 4) continue;
      const X = x + ax * k, Y = y + ay * k;
      px(X + 1, Y + 1, GLOW[0]); px(X, Y, c); px(X - 1, Y, c);
    }
  }
  function scene(t) {
    const open = Math.round(3 + 3 * Math.sin(TAU * t / 48));
    const flick = Math.round(2 * Math.sin(TAU * t / 8));
    for (const [x, y, ax, ay, len, i] of [[24, 82, -0.86, -0.5, 14, 0], [24, 78, -0.55, -0.83, 18, 1], [138, 64, 0.72, -0.7, 13, 2], [139, 68, 0.98, -0.18, 6, 3], [23, 85, -1, 0.04, 6, 4]]) {
      ray(x, y, ax, ay, 4 + ((t + i * 5) % 12) / 3, len * (0.45 + open / 11), GLOW[i % 2 ? 2 : 1]);
    }
    blit(lay("b", body));
    const top = 87 - open - 4;
    fill(poly([[23, top], [112, top], [139, top - 17], [139, 70], [112, 87], [23, 87]]), (x, y) => {
      const d = x > 112 ? y - (87 - (x - 112) * 0.63) : y - 87;
      const k = 0.9 + d * 0.06 + (noise(x * 0.22 + t * 0.26, t * 0.13) - 0.5) * 0.5 - (x > 112 ? 0.15 : 0);
      return tone(GLOW, k, x, y, 0.8);
    }, LINE);
    blit(lay("p", lid), 0, -open);
    blit(lay("k", lock));
    if (open >= 2) {
      for (const x of [34, 48, 88, 100]) {
        const h = 2 + ((x + t) % 3);
        for (let k = 0; k < h; k++) px(x + flick * (k > 1 ? 1 : 0), 86 - open - k, GLOW[4 - Math.min(2, k)]);
      }
    }
    if (t >= 4 && t < 30) {
      shine(lay("p", lid), 30 + (t - 4) * 9, 15, 0.5, 0, -open, 1, 320);
      shine(lay("b", body), 30 + (t - 4) * 9, 15, 0.5, 0, 0, 1, 320);
    }
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 48) / 48;
      const x = [38, 92, 124, 62, 141, 22][i] + Math.sin(TAU * p + i) * 4, y = [42, 40, 34, 36, 58, 66][i] - p * 24;
      spark(x, y, Math.round((i < 3 ? 6 : 4) * Math.sin(Math.PI * p)), rgb("#ffd830"), rgb("#8a4006"));
    }
    spark(61, 95, tw(t, 20, 12, 6), rgb("#ffb0a0"), rgb("#86101c"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_golden_chest_hi;
},
function(){
const tool_copper_key_hi = (() => {
  // 銅の古い鍵　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => rgb("#" + h)); }
  function mix(a, b, k) {
    const r = a & 255, g = a >>> 8 & 255, bl = a >>> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >>> 16 & 255) - bl) * k) << 16) | (Math.round(g + ((b >>> 8 & 255) - g) * k) << 8) | Math.round(r + ((b & 255) - r) * k)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), INK = rgb("#1c0c22");
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(v * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }

  function oval(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry), rz = Math.min(rx, ry);
    return {
      box: [cx - m, cy - m, cx + m, cy + m],
      has(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return u * u + v * v <= 1.02;
      },
      normal(x, y) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const nu = u / rx, nv = v / ry, nz = z / rz;
        const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function tube(p, radii) {
    const rad = i => Array.isArray(radii) ? radii[i] : radii;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    p.forEach((q, i) => {
      const r = rad(i);
      x0 = Math.min(x0, q[0] - r); y0 = Math.min(y0, q[1] - r);
      x1 = Math.max(x1, q[0] + r); y1 = Math.max(y1, q[1] + r);
    });
    function near(x, y) {
      let best = 1e9, ex = 0, ey = 0, rr = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const r = rad(i - 1) + (rad(i) - rad(i - 1)) * k;
        const d = Math.sqrt(qx * qx + qy * qy) - r;
        if (d < best) { best = d; ex = qx; ey = qy; rr = r; }
      }
      return [best, ex, ey, rr];
    }
    let hit = null;
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const best = new Float32Array(w * h).fill(1e9), ex = new Float32Array(w * h), ey = new Float32Array(w * h);
        for (let i = 1; i < p.length; i++) {
          const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = dx * dx + dy * dy || 1;
          const r0 = rad(i - 1), r1 = rad(i), rm = Math.max(r0, r1) + 1;
          const xa = Math.max(0, Math.floor(Math.min(ax, p[i][0]) - rm) - bx), xb = Math.min(w - 1, Math.ceil(Math.max(ax, p[i][0]) + rm) - bx);
          const ya = Math.max(0, Math.floor(Math.min(ay, p[i][1]) - rm) - by), yb = Math.min(h - 1, Math.ceil(Math.max(ay, p[i][1]) + rm) - by);
          for (let y = ya; y <= yb; y++) {
            for (let x = xa; x <= xb; x++) {
              const X = bx + x - ax, Y = by + y - ay, j = y * w + x;
              let k = (X * dx + Y * dy) / len;
              k = k < 0 ? 0 : k > 1 ? 1 : k;
              const qx = X - k * dx, qy = Y - k * dy, r = r0 + (r1 - r0) * k, d = Math.sqrt(qx * qx + qy * qy) - r;
              if (d < best[j]) { best[j] = d; ex[j] = qx / r; ey[j] = qy / r; if (d <= 0.2) m[j] = 1; }
            }
          }
        }
        hit = { ex, ey, bx, by, w };
      },
      has: (x, y) => near(x, y)[0] <= 0.2,
      normal(x, y) {
        let nx, ny;
        if (hit) { const j = (y - hit.by) * hit.w + x - hit.bx; nx = hit.ex[j]; ny = hit.ey[j]; }
        else { const q = near(x, y); nx = q[1] / q[3]; ny = q[2] / q[3]; }
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function poly(p) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    return {
      box: [x0, y0, x1, y1],
      raster(m, bx, by, w, h) {
        const xs = [];
        for (let y = 0; y < h; y++) {
          const yy = by + y + 0.017;
          xs.length = 0;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
            if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const a = Math.max(0, Math.ceil(xs[k] - 0.011) - bx), b = Math.min(w, Math.ceil(xs[k + 1] - 0.011) - bx);
            if (b > a) m.fill(1, y * w + a, y * w + b);
          }
        }
      },
      has(x, y) {
        let c = false;
        const xx = x + 0.011, yy = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) c = !c;
        }
        return c;
      }
    };
  }
  function spline(p, closed = false, n = 7) {
    const out = [], len = p.length;
    const at = i => closed ? p[(i + len) % len] : p[clamp(i, 0, len - 1)];
    for (let i = 0; i < (closed ? len : len - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out.push(p[len - 1]);
    return out;
  }
  function mask(s, bx, by, w, h) {
    const m = new Uint8Array(w * h);
    if (s.raster) s.raster(m, bx, by, w, h);
    else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.has(bx + x, by + y)) m[y * w + x] = 1;
    for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
    for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;
    return m;
  }
  function edges(m, bx, by, w, h, c) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (!m[i] && ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]))) px(bx + x, by + y, c);
      }
    }
  }
  function solid(s, ramp, o = {}) {
    const bx = Math.max(1, Math.floor(s.box[0]) - 1), by = Math.max(1, Math.floor(s.box[1]) - 1);
    const w = Math.min(N - 2, Math.ceil(s.box[2]) + 1) - bx + 1, h = Math.min(N - 2, Math.ceil(s.box[3]) + 1) - by + 1;
    if (w < 3 || h < 3) return;
    const m = mask(s, bx, by, w, h), d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) d[i] = 999;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (m[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    for (let y = h - 2; y > 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) if (m[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    let H = null;
    const normal = o.normal || (o.dome ? null : s.normal);
    if (!normal) {
      const rr = o.r || 7;
      H = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) if (m[i]) { const k = Math.min(1, d[i] / rr); H[i] = Math.sqrt(k * (2 - k)) * rr * 0.85; }
      for (let pass = 0; pass < 2; pass++) {
        const src = H.slice();
        for (let i = w + 1; i < w * h - w - 1; i++) if (m[i]) H[i] = (src[i] * 4 + src[i - 1] + src[i + 1] + src[i - w] + src[i + w]) / 8;
      }
    }
    const amb = o.amb ?? 0.2, key = o.k ?? 0.76, bounce = o.bounce ?? 0.13, dith = o.dith ?? 0.6;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i]) continue;
        const X = bx + x, Y = by + y;
        let nx, ny, nz;
        if (normal) [nx, ny, nz] = normal(X, Y);
        else {
          const gx = (H[i + 1] - H[i - 1]) * 0.62, gy = (H[i + w] - H[i - w]) * 0.62, l = Math.sqrt(gx * gx + gy * gy + 1);
          nx = -gx / l; ny = -gy / l; nz = 1 / l;
        }
        let v = amb + key * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
        if (o.spec) v += Math.pow(Math.max(0, -0.3 * nx - 0.38 * ny + 0.875 * nz), o.shin || 26) * o.spec;
        if (d[i] < 2.6 && 0.6 * nx + 0.8 * ny > 0.25) v += bounce;
        if (o.add) v += o.add(X, Y, nx, ny, d[i]);
        px(X, Y, tone(ramp, v, X, Y, dith));
      }
    }
    if (o.line !== 0) edges(m, bx, by, w, h, o.line || mix(ramp[0], INK, 0.5));
  }
  function fill(s, c, line) {
    const bx = Math.floor(s.box[0]) - 2, by = Math.floor(s.box[1]) - 2;
    const w = Math.ceil(s.box[2]) + 3 - bx, h = Math.ceil(s.box[3]) + 3 - by;
    const m = mask(s, bx, by, w, h), fn = typeof c === "function" ? c : null;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) if (m[i]) px(bx + x, by + y, fn ? fn(bx + x, by + y) : c);
    if (line) edges(m, bx, by, w, h, line);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + j, b + k, c);
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function dot(x, y, r, c) { fill(oval(x, y, r, r), c); }

  function bake(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    let n = 0;
    for (let i = 0; i < N * N; i++) if (buf[i]) n++;
    const idx = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, j = 0; i < N * N; i++) if (buf[i]) { idx[j] = i; col[j++] = buf[i]; }
    return { idx, col };
  }
  const cache = new Map();
  function lay(key, draw) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(draw));
    return L;
  }
  function blit(L, dx = 0, dy = 0) {
    const idx = L.idx, col = L.col, d = dy * N + dx;
    for (let i = 0; i < idx.length; i++) {
      if (dx || dy) {
        const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      }
      T[idx[i] + d] = col[i];
    }
  }
  function shine(L, pos, width, k = 0.6, dx = 0, dy = 0, slope = 1, floor = 170) {
    const idx = L.idx, col = L.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N + dx, y = (idx[i] / N | 0) + dy;
      const q = x * slope + y - pos;
      if (q < 0 || q >= width) continue;
      const j = y * N + x, c = col[i];
      if (T[j] !== c || (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < floor) continue;
      T[j] = mix(c, WHITE, q > width * 0.25 && q < width * 0.6 ? k : k * 0.45);
    }
  }
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    if (r >= 6) pts.push([x - 2, y - 1], [x + 2, y - 1], [x - 1, y - 2], [x + 1, y - 2], [x - 2, y + 1], [x + 2, y + 1], [x - 1, y + 2], [x + 1, y + 2]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    const core = Math.max(1, Math.round(r * 0.55));
    for (const [a, b] of pts) px(a, b, Math.abs(a - x) + Math.abs(b - y) <= core ? WHITE : c);
  }
  function tw(t, start, len, max) {
    const d = (t - start + 48) % 48;
    return d < len ? Math.round(max * Math.sin(Math.PI * (d + 0.5) / len)) : 0;
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && T[y * N + x]) T[y * N + x] = mix(T[y * N + x], c, k);
  }
  function trace(p, c, k) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) tint(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, c, k);
    }
  }
  function axis(ox, oy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    return {
      P,
      U: (x, y) => (x - ox) * ca + (y - oy) * sa,
      V: (x, y) => (y - oy) * ca - (x - ox) * sa,
      poly: q => poly(q.map(p => P(p[0], p[1])))
    };
  }
  function torus(cx, cy, rx, ry, rad) {
    const rr = typeof rad === "function" ? rad : () => rad;
    const m = rr(Math.PI / 2) + rr(0) + 2;
    function near(x, y) {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      for (let k = 0; k < 3; k++) {
        const c = Math.cos(a), s = Math.sin(a);
        const ex = cx + rx * c - x, ey = cy + ry * s - y, tx = -rx * s, ty = ry * c;
        const den = tx * tx + ty * ty - ex * rx * c - ey * ry * s;
        a -= (ex * tx + ey * ty) / (Math.abs(den) < 1 ? 1 : den);
      }
      const ex = x - cx - rx * Math.cos(a), ey = y - cy - ry * Math.sin(a);
      return [Math.sqrt(ex * ex + ey * ey), ex, ey, rr(a), a];
    }
    return {
      box: [cx - rx - m, cy - ry - m, cx + rx + m, cy + ry + m],
      has(x, y) { const q = near(x, y); return q[0] <= q[3]; },
      normal(x, y) {
        const q = near(x, y), nx = q[1] / q[3], ny = q[2] / q[3];
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)), l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / l, ny / l, nz / l];
      }
    };
  }
  function leaf(bx, by, tx, ty, w, ramp, line, bend = 0) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const at = (k, s) => { const c = bend * 4 * k * (1 - k) + w * s; return [bx + dx * k + nx * c, by + dy * k + ny * c]; };
    const A = spline([at(0, 0.12), at(0.2, 0.78), at(0.46, 1), at(0.74, 0.72), at(1, 0)], false, 5);
    const B = spline([at(1, 0), at(0.74, -0.72), at(0.46, -1), at(0.2, -0.78), at(0, -0.12)], false, 5);
    const sign = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(poly(A.concat(B)), ramp, {
      r: w * 0.9, line, amb: 0.22, k: 0.62,
      add: (x, y) => {
        const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
        const s = ((x - bx) * nx + (y - by) * ny - bend * 4 * k * (1 - k)) * sign;
        return (s > 0 ? 0.13 : -0.08) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12;
      }
    });
    const rib = [0, 0.2, 0.4, 0.6, 0.8, 0.9].map(k => at(k, 0));
    trace(rib, WHITE, 0.42);
    for (let k = 0.14; k < 0.74; k += 0.14) {
      for (const s of [1, -1]) {
        const v = [at(k, 0.06 * s), at(k + 0.07, 0.42 * s), at(k + 0.17, 0.72 * s)];
        trace(v, ramp[0], 0.42);
        trace(v.map(p => [p[0], p[1] + 1]), WHITE, 0.16);
      }
    }
  }

  const COPPER = R("2e0c0c 501812 7a2a18 a44220 c85e2a e47e3c f6a25a ffc686 ffe6bc");
  const PATINA = R("0e3c3a 1c6258 348a74 5cb494 98dcb8");
  const LINE = rgb("#2a0c08");
  const OX = 46, OY = 41;
  const age = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? -0.14 : 0);

  function patina(x, y, r, q) {
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        const d = (i * i + j * j) / (r * r) + (noise((x + i) * 0.6, (y + j) * 0.6) - 0.5) * 1.3;
        if (d < 1) tint(x + i, y + j, PATINA[d < 0.35 ? 3 : 2], q);
      }
    }
  }
  function key(a) {
    const A = axis(OX, OY, a), U = A.U, V = A.V;
    for (const [u, v] of [[-31, 0], [0, -31], [0, 31]]) {
      const [x, y] = A.P(u, v);
      solid(oval(x, y, 9, 9), COPPER, { line: LINE, spec: 0.45, shin: 12, add: age });
      dot(x, y, 3.2, COPPER[1]); dot(x + 0.6, y + 0.8, 1.8, COPPER[3]); px(x - 3, y - 4, COPPER[8]);
    }
    solid(torus(OX, OY, 24, 24, 8.6), COPPER, { line: LINE, spec: 0.5, shin: 14, amb: 0.17, k: 0.72, bounce: 0.2, add: age });
    for (let q = 0; q < TAU; q += 0.04) {
      tint(OX + Math.cos(q) * 24, OY + Math.sin(q) * 24, LINE, 0.36);
      tint(OX + Math.cos(q) * 25.2, OY + Math.sin(q) * 25.2, WHITE, q > 2.4 && q < 5.4 ? 0.3 : 0.1);
    }
    for (let i = 0; i < 12; i++) {
      const q = i * TAU / 12 + 0.26, x = OX + Math.cos(q) * 24, y = OY + Math.sin(q) * 24;
      dot(x, y, 1.6, COPPER[2]); px(x - 1, y - 1, COPPER[8]);
    }
    for (let i = 0; i < 4; i++) {
      const q = i * TAU / 4, c = Math.cos(q), s = Math.sin(q);
      solid(tube([A.P(c * 18, s * 18), A.P(c * 9.5, s * 9.5)], [4.6, 1.8]), COPPER, { line: LINE, spec: 0.3 });
      dot(...A.P(c * 9.5, s * 9.5), 2.6, COPPER[3]); px(...A.P(c * 9.5 - 1.4, s * 9.5), COPPER[8]);
    }
    const bit = A.poly([[92, 2], [92, 29], [98, 32], [102, 29], [102, 19], [107, 19], [107, 25], [112, 25], [112, 16], [116, 16], [116, 29], [120, 32], [124, 27], [124, 2]]);
    solid(bit, COPPER, { r: 4.5, line: LINE, amb: 0.24, k: 0.68, spec: 0.3, add: age });
    for (const q of [[[96, 9], [120, 9]], [[96, 13], [109, 13]], [[96, 9], [96, 27]], [[120, 9], [120, 25]]]) {
      trace(q.map(p => A.P(p[0], p[1])), LINE, 0.45);
      trace(q.map(p => A.P(p[0] + 1.2, p[1] + 1.2)), WHITE, 0.3);
    }
    solid(tube([A.P(28, 0), A.P(125, 0)], 7), COPPER, {
      line: LINE, spec: 0.6, shin: 14, amb: 0.17, k: 0.72,
      add: (x, y) => (noise(U(x, y) * 0.07, V(x, y) * 0.8) - 0.5) * 0.18 + age(x, y) * 0.5
    });
    path([A.P(52, -2.6), A.P(90, -2.6)], COPPER[7], 1);
    for (const u of [68, 73, 78]) { trace([A.P(u, -6.5), A.P(u + 3, 6.5)], LINE, 0.55); trace([A.P(u + 1.6, -6), A.P(u + 4.4, 5)], WHITE, 0.3); }
    for (const [u, w, h] of [[32, 7, 12], [43, 4, 10], [90, 4, 10]]) {
      solid(A.poly([[u, -h + 2], [u + 2, -h], [u + w - 1, -h], [u + w + 1, -h + 2], [u + w + 1, h - 2], [u + w - 1, h], [u + 2, h], [u, h - 2]]), COPPER, { r: 4, line: LINE, spec: 0.45, shin: 10, add: age });
      trace([A.P(u + w / 2 + 0.5, -h + 2), A.P(u + w / 2 + 0.5, h - 2)], LINE, 0.34);
    }
    solid(oval(...A.P(129, 0), 8, 8), COPPER, { line: LINE, spec: 0.6, shin: 12, add: age });
    solid(oval(...A.P(137, 0), 3.4, 3.4), COPPER.slice(1), { line: LINE, spec: 0.5 });
    for (const [u, v, r, q] of [[41, 7, 4, 0.75], [96, 6, 4, 0.7], [123, 6, 3, 0.65], [12, 24, 4, 0.55], [30, -5, 3, 0.6], [119, 26, 3, 0.6], [-22, 18, 3, 0.55]]) {
      const [x, y] = A.P(u, v);
      patina(Math.round(x), Math.round(y), r, q);
    }
    for (const q of [[[56, 3], [60, 1], [65, 3]], [[83, 2], [88, 4]], [[104, 5], [108, 6]]]) trace(q.map(p => A.P(p[0], p[1])), LINE, 0.4);
  }
  function scene(t) {
    const k = Math.round(4 * Math.sin(TAU * t / 48));
    const a = Math.PI / 4 + k * 0.017;
    const L = lay("k" + k, () => key(a));
    blit(L);
    if (t >= 10 && t < 34) shine(L, 30 + (t - 10) * 11, 17, 0.68);
    const A = axis(OX, OY, a);
    const star = (u, v, start, max) => {
      const [x, y] = A.P(u, v);
      spark(x, y, tw(t, start, 14, max), rgb("#ffb060"), rgb("#7a2408"));
    };
    star(-12, -25, 4, 8);
    star(68, -8, 20, 6);
    star(127, -7, 33, 7);
    spark(124, 32, tw(t, 12, 14, 6), rgb("#ffb060"), rgb("#7a2408"));
    spark(36, 128, tw(t, 30, 14, 6), rgb("#ffb060"), rgb("#7a2408"));
    spark(68, 112, tw(t, 40, 12, 4), rgb("#ffb060"), rgb("#7a2408"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(t);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_copper_key_hi;
}
]);
