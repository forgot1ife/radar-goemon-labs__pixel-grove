window.pixelBatch("9761-hi",[
function(){
const mon_baby_dragon_gold_hi = (() => {
  // 黄金の子竜　12fps・48コマ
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

  const GOLD = R("5c2a0a 8a4310 b8650c de8c10 f6ae19 ffca2a ffe04c fff08e fffbd2");
  const BELLY = R("8e4c22 bc7c36 e2ac56 f6d282 ffe8b0 fff8da");
  const WEB = R("46082a 70102f a21a34 cc2e38 e84c3e f87850 ffa678");
  const HORN = R("6e5044 9c7c5e c8aa82 e8d2a8 fbeccc fffbee");
  const LINE = rgb("#3a1408"), LINEW = rgb("#32061a");

  function scales(s, x0, y0, x1, y1, step) {
    for (let row = 0, y = y0; y <= y1; y += step * 0.72, row++) {
      for (let x = x0 + (row & 1) * step / 2; x <= x1; x += step) {
        const X = Math.round(x), Y = Math.round(y);
        if (!s.has(X - 5, Y) || !s.has(X + 5, Y) || !s.has(X, Y + 5) || !s.has(X, Y - 4)) continue;
        trace([[X - 3, Y - 1], [X - 2, Y + 1], [X, Y + 2], [X + 2, Y + 1], [X + 3, Y - 1]], LINE, 0.3);
        trace([[X - 1, Y - 1], [X + 1, Y - 1]], WHITE, 0.38);
      }
    }
  }
  function claw(x, y, dx, dy) {
    fill(poly([[x - dy * 0.35, y + dx * 0.35], [x + dx, y + dy], [x + dy * 0.35, y - dx * 0.35]]), HORN[4], LINE);
  }
  function wing(sx, sy, a, k, far) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [sx + (u * ca - v * sa) * k, sy + (u * sa + v * ca) * k];
    const elbow = P(-15, -30), tip = P(-55, -41), f2 = P(-54, -10), f3 = P(-34, 8), f4 = P(-8, 15);
    const edge = spline([tip, P(-46, -24), f2]).concat(spline([f2, P(-37, -8), f3]), spline([f3, P(-20, 2), f4]));
    const web = poly([P(4, 6), elbow].concat(edge));
    const ramp = far ? WEB.slice(0, 5) : WEB;
    solid(web, ramp, {
      r: 6, line: LINEW, amb: 0.3, k: 0.52,
      add: (x, y) => {
        const d = Math.hypot(x - elbow[0], y - elbow[1]) / (46 * k);
        return 0.2 - d * 0.3 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.1;
      }
    });
    for (const f of [f2, f3, f4]) {
      solid(tube([elbow, [(elbow[0] + f[0]) / 2 + 1, (elbow[1] + f[1]) / 2 - 2], f], [3.2 * k, 2.2 * k, 1.2]), far ? GOLD.slice(0, 5) : GOLD.slice(1, 7), { line: LINEW });
      trace([elbow, f].map(p => [p[0] + 2, p[1] + 4]), LINEW, 0.3);
    }
    solid(tube([P(5, 4), P(-8, -18), elbow, P(-34, -40), tip], [7 * k, 5.6 * k, 4.8 * k, 3.4 * k, 1.4]), far ? GOLD.slice(0, 6) : GOLD, { line: LINE });
    claw(elbow[0], elbow[1] - 3 * k, -3 * k, -9 * k);
    for (const f of [f2, f3]) px(f[0], f[1], HORN[4]);
  }
  function tail(w) {
    const pts = spline([[64, 122], [48, 137], [32, 141], [19, 132], [17 + w * 0.5, 118], [23 + w, 106]]);
    const body = tube(pts, pts.map((q, i) => 13 - 9.5 * i / (pts.length - 1)));
    solid(body, GOLD, { line: LINE });
    scales(body, 20, 112, 62, 146, 8);
    for (let i = 4; i < pts.length - 6; i += 4) {
      const a = pts[i - 1], b = pts[i + 1], q = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = 13 - 9.5 * i / (pts.length - 1);
      trace([[q[0] + nx * r * 0.2, q[1] + ny * r * 0.2], [q[0] + nx * r * 0.95, q[1] + ny * r * 0.95]], LINE, 0.35);
    }
    const bx = 23 + w, by = 106;
    solid(poly([[bx - 1, by - 22], [bx + 5, by - 12], [bx + 11, by - 7], [bx + 4, by - 4], [bx + 1, by + 4], [bx - 3, by - 4], [bx - 9, by - 6], [bx - 5, by - 13]]), WEB, { r: 5, line: LINEW });
    trace([[bx - 1, by - 18], [bx, by - 2]], WHITE, 0.4);
  }
  function body() {
    const far = tube([[100, 104], [112, 122], [115, 136]], [10, 8, 7]);
    solid(far, GOLD.slice(0, 6), { line: LINE });
    solid(oval(119, 141, 11, 7), GOLD.slice(0, 6), { line: LINE });
    claw(128, 141, 6, 4); claw(123, 145, 3, 5);
    const trunk = blob([[46, 108], [52, 90], [68, 78], [84, 70], [98, 76], [104, 94], [104, 116], [94, 132], [74, 136], [56, 130]]);
    solid(trunk, GOLD, { r: 24, line: LINE });
    scales(trunk, 48, 82, 92, 132, 10);
    const belly = blob([[86, 76], [102, 86], [110, 103], [108, 122], [96, 135], [84, 133], [90, 116], [90, 98], [82, 84]]);
    solid(belly, BELLY, { r: 11, line: rgb("#7a3a14") });
    for (let y = 90; y <= 128; y += 9) {
      const seam = [[80, y - 3], [92, y + 2], [110, y - 3]].map(p => p);
      for (const q of spline(seam)) if (belly.has(q[0], q[1])) { tint(q[0], q[1], LINE, 0.42); if (belly.has(q[0], q[1] + 1)) tint(q[0], q[1] + 1, WHITE, 0.45); }
    }
    const thigh = oval(62, 120, 21, 18, -0.35);
    solid(thigh, GOLD, { line: LINE });
    scales(thigh, 46, 106, 78, 134, 9);
    const foot = blob([[58, 140], [66, 133], [80, 135], [88, 141], [86, 147], [70, 149], [58, 147]]);
    solid(foot, GOLD, { r: 6, line: LINE });
    trace([[77, 140], [80, 147]], LINE, 0.55); trace([[70, 140], [72, 148]], LINE, 0.55);
    claw(86, 143, 7, 3); claw(79, 147, 3, 5);
    solid(tube([[80, 100], [85, 116], [84, 130], [87, 138]], [10.5, 8.5, 7, 7]), GOLD, { line: LINE });
    solid(blob([[78, 138], [85, 133], [95, 137], [100, 143], [95, 148], [83, 149], [77, 145]]), GOLD, { r: 6, line: LINE });
    trace([[87, 141], [88, 148]], LINE, 0.55); trace([[93, 140], [95, 147]], LINE, 0.55);
    claw(99, 144, 6, 3); claw(91, 147, 3, 5);
    trace([[81, 108], [86, 112]], LINE, 0.4); trace([[79, 112], [83, 115]], LINE, 0.4);
  }
  function head() {
    solid(poly([[82, 36], [72, 24], [65, 11], [77, 16], [88, 26], [93, 34]]), HORN, { r: 6, line: LINE });
    for (const [a, b] of [[[72, 26], [80, 20]], [[77, 31], [86, 25]], [[69, 20], [74, 16]]]) trace([a, b], LINE, 0.4);
    const frill = poly([[80, 54], [57, 46], [66, 58], [52, 64], [67, 68], [57, 80], [72, 77], [84, 72]]);
    solid(frill, WEB, { r: 5, line: LINEW });
    trace([[78, 60], [58, 47]], GOLD[6], 0.75); trace([[78, 64], [54, 64]], GOLD[6], 0.75); trace([[78, 68], [59, 79]], GOLD[6], 0.75);
    const skull = blob([[72, 62], [74, 43], [87, 31], [104, 30], [117, 38], [123, 50], [134, 54], [143, 62], [143, 72], [134, 81], [120, 86], [104, 88], [88, 85], [76, 76]]);
    solid(skull, GOLD, { r: 20, line: LINE });
    scales(skull, 78, 38, 98, 80, 9);
    const jaw = blob([[108, 80], [122, 79], [135, 77], [141, 73], [136, 82], [123, 87], [109, 88], [99, 84]]);
    solid(jaw, BELLY, { r: 4, line: 0 });
    curve([[143, 71], [134, 77], [121, 79], [110, 79], [103, 74]], LINE, 2);
    trace(spline([[140, 70], [128, 74], [112, 75]]), WHITE, 0.4);
    fill(poly([[130, 77], [136, 76], [133, 83]]), WHITE, LINE);
    fill(oval(135, 62, 2.6, 2, -0.4), LINE);
    trace([[132, 59], [138, 60]], WHITE, 0.6);
    trace(spline([[121, 52], [126, 57], [134, 56], [140, 61]]), WHITE, 0.45);
    for (let y = 68; y <= 76; y++) for (let x = 108; x <= 122; x++) if ((x + y) % 2 === 0 && (x - 115) * (x - 115) / 49 + (y - 72) * (y - 72) / 16 <= 1) tint(x, y, rgb("#ff4a38"), 0.62);
    solid(poly([[100, 33], [100, 20], [106, 8], [110, 20], [113, 35]]), HORN, { r: 6, line: LINE });
    for (const y of [19, 25, 30]) trace([[100, y + 1], [105, y + 2], [111, y - 1]], LINE, 0.38);
    curve([[95, 51], [101, 44], [110, 43], [117, 48]], LINE, 2);
    trace(spline([[94, 47], [101, 40], [112, 39], [119, 44]]), WHITE, 0.45);
    for (const [x, y] of [[88, 40], [92, 35], [97, 38]]) { dot(x, y, 2, GOLD[6]); trace([[x - 2, y + 3], [x + 2, y + 3]], LINE, 0.3); }
  }
  function eye(dy, shut) {
    if (shut) {
      curve([[99, 57 + dy], [106, 61 + dy], [113, 56 + dy]], LINE, 2);
      return;
    }
    fill(oval(107, 57 + dy, 6.5, 8.5), rgb("#2a0a12"), LINE);
    fill(oval(107, 60 + dy, 4.5, 5), rgb("#9a2c10"));
    fill(oval(108, 62 + dy, 3, 2), rgb("#f08a1c"));
    fill(oval(108, 56 + dy, 2.6, 4), rgb("#16040a"));
    fill(oval(104.5, 53 + dy, 2, 2.4), WHITE);
    px(110, 61 + dy, WHITE); px(111, 61 + dy, WHITE);
  }
  function scene(t) {
    const flap = Math.round(3 * Math.sin(TAU * t / 16));
    const bob = Math.round(Math.sin(TAU * t / 24 - 1.2));
    const w = Math.round(3 * Math.sin(TAU * t / 48));
    blit(lay("far" + flap, () => wing(83, 80, 0.55 + flap * 0.07, 0.95, true)), 0, bob);
    blit(lay("tail" + w, () => tail(w)));
    blit(lay("body", body));
    blit(lay("near" + flap, () => wing(69, 93, -0.06 + flap * 0.08, 0.9, false)), 0, bob);
    blit(lay("head", head), 0, bob);
    eye(bob, t === 38 || t === 39);
    for (let i = 0; i < 5; i++) {
      const p = ((t + i * 9.6) % 48) / 48;
      const x = 142 + p * 6 + Math.sin(p * 9 + i * 2) * 2, y = 73 - p * 56;
      spark(x, y + bob, p < 0.12 ? 1 : p < 0.62 ? 2 + i % 2 : p < 0.85 ? 2 : 1, GOLD[5], rgb("#8a4a08"));
      px(x - 6 + p * 4, y + 9, GOLD[4]);
    }
    spark(46, 112, tw(t, 10, 12, 5), GOLD[6], rgb("#8a4a08"));
    spark(124, 24 + bob, tw(t, 30, 12, 5), GOLD[6], rgb("#8a4a08"));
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
return mon_baby_dragon_gold_hi;
},
function(){
const mon_plant_chomp_hi = (() => {
  // パックン草　12fps・48コマ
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

  const RED = R("4a0820 760e26 a8182a d22c2c ee4a34 ff7048 ff9c6a ffc592");
  const GREEN = R("08281f 0e4a2a 166a2c 2a942e 4cb834 7ed83e b4ec60 e2fa96");
  const DEEP = R("061c1c 0b3426 114a28 1c662a 2e862e 4aa838");
  const MOUTH = R("1c030e 32071a 4c0b26 6a1232 861c3c");
  const TONGUE = R("6e1236 a0264e cc4a6c ee748a ffa2ac ffc8c8");
  const TOOTH = R("8c82a4 bcb4ce e4deee fbf8ff ffffff");
  const PETAL = R("762608 aa480c da7010 fa9e1a ffcc38 ffea7a fff8b8");
  const LINE = rgb("#2c0618"), LINEG = rgb("#082018");
  const HX = 58, HY = 74;

  function jaw(a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return (u, v) => [HX + u * ca - v * sa, HY + u * sa + v * ca];
  }
  function fang(P, u, v, len, w) {
    const tri = poly([P(u - w, v), P(u + w, v), P(u + w * 0.35, v + len)]);
    fill(tri, (x, y) => tone(TOOTH, 0.95 - Math.max(0, (x - P(u, v)[0]) * 0.11) - ((x + y) & 1) * 0.03, x, y), LINE);
  }
  function dapple(shape, P, list) {
    for (const [u, v, rx, ry] of list) {
      const [cx, cy] = P(u, v);
      for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
        for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
          const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.55;
          if (d <= 1 && shape.has(x, y)) tint(x, y, rgb(y < cy ? "#fff0a8" : "#ffc45c"), 0.82);
          else if (d <= 1.4 && shape.has(x, y)) tint(x, y, rgb("#8a1020"), 0.3);
        }
      }
    }
  }
  function petal(a, len, w) {
    const bx = HX + 8, by = HY - 6;
    const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len;
    const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    const mx = bx + Math.cos(a) * len * 0.6, my = by + Math.sin(a) * len * 0.6;
    const shape = poly(spline([[bx + nx * 0.5, by + ny * 0.5], [mx + nx, my + ny], [tx, ty]]).concat(spline([[tx, ty], [mx - nx, my - ny], [bx - nx * 0.5, by - ny * 0.5]])));
    solid(shape, PETAL, { r: w * 0.8, line: rgb("#4a1406"), add: (x, y) => Math.hypot(x - bx, y - by) / len * 0.3 - 0.14 });
    trace([[bx, by], [mx, my], [tx - Math.cos(a) * 4, ty - Math.sin(a) * 4]], rgb("#8a2a06"), 0.45);
  }
  function headLayer(open) {
    const up = jaw(-open), low = jaw(open * 0.72);
    petal(-1.95, 52, 11); petal(-2.55, 48, 11); petal(3.1, 44, 10); petal(2.55, 36, 9); petal(-1.38, 48, 9);
    const throat = [up(-6, 0), up(8, 6), up(28, 1), up(50, 0), up(70, -4), up(80, -3), [HX + 69, HY - 3], low(78, 4), low(68, 1), low(50, 3), low(28, 3), low(6, 6)];
    solid(poly(throat), MOUTH, { r: 14, line: LINE, amb: 0.15, k: 0.1, add: (x, y) => Math.hypot(x - HX - 6, y - HY) / 80 * 0.72 });
    for (const [u, v, len] of [[30, 2, 6], [46, 2, 7], [62, 0, 6]]) fang(low, u, v - 1, -len, 2.6);
    const tg = blob([low(4, 2), low(22, -7), low(42, -10), low(60, -6), low(66, 0), low(50, 6), low(24, 8)]);
    solid(tg, TONGUE, { r: 8, line: LINE });
    curve([low(12, -2), low(28, -5), low(44, -5), low(58, -4)], TONGUE[1], 1);
    trace([low(20, -8), low(34, -9)], WHITE, 0.6);
    const lower = blob([low(-12, 0), low(4, 6), low(28, 4), low(52, 4), low(70, 1), low(81, 4), low(76, 18), low(60, 32), low(38, 40), low(16, 37), low(-4, 27), low(-14, 13)]);
    solid(lower, RED, { r: 18, line: LINE, amb: 0.2, k: 0.66 });
    dapple(lower, low, [[2, 20, 5, 4.5], [24, 29, 7, 4.5], [47, 23, 5.5, 4], [64, 14, 4, 3.5], [22, 14, 3, 2.5], [40, 34, 3, 2]]);
    curve([low(0, 7), low(28, 8), low(52, 8), low(77, 6)], RED[5], 2);
    trace(spline([low(0, 9), low(28, 11), low(52, 11), low(74, 9)]), LINE, 0.35);
    for (const [u, len] of [[18, 9], [36, 12], [56, 11], [73, 9]]) fang(low, u, 6, -len, 4);
    const upper = blob([up(-14, 6), up(-17, -14), up(-6, -32), up(14, -43), up(38, -45), up(60, -37), up(77, -23), up(85, -9), up(82, -1), up(68, -3), up(48, 1), up(26, 3), up(4, 8)]);
    solid(upper, RED, { r: 22, line: LINE, amb: 0.2, k: 0.7 });
    dapple(upper, up, [[-4, -20, 6, 6], [12, -34, 6, 4.5], [68, -18, 6, 4.5], [20, -12, 5, 3.5], [46, -10, 3.5, 2.5], [-5, -3, 3.5, 3], [59, -30, 3, 2.5]]);
    curve([up(2, 3), up(26, -2), up(48, -4), up(68, -8), up(81, -5)], RED[5], 2);
    trace(spline([up(6, 0), up(26, -5), up(48, -7), up(68, -11), up(80, -9)]), LINE, 0.3);
    for (const [u, v, len] of [[17, 2, 10], [34, 0, 13], [54, -2, 12], [72, -5, 11]]) fang(up, u, v, len, 4.2);
    for (const [u, v, r] of [[32, -28, 8], [52, -27, 7]]) {
      const [x, y] = up(u, v);
      solid(oval(x, y, r, r + 1), TOOTH, { line: LINE, amb: 0.42, k: 0.6 });
      fill(oval(x + 2, y + 1, r * 0.48, r * 0.62), rgb("#1c0814"));
      px(x + 1, y - 1, WHITE); px(x + 2, y - 1, WHITE); px(x + 1, y - 2, WHITE); px(x + 2, y - 2, WHITE);
    }
    fill(poly([up(20, -43), up(42, -34), up(41, -30), up(20, -36)]), RED[1], LINE);
    fill(poly([up(62, -35), up(45, -33), up(46, -29), up(63, -30)]), RED[1], LINE);
    trace([up(22, -42), up(40, -34)], WHITE, 0.3);
    dot(...up(76, -13), 1.6, LINE); dot(...up(79, -8), 1.3, LINE);
    trace(spline([up(8, -38), up(24, -42), up(36, -43)]), WHITE, 0.6);
  }
  function stemLayer(dx) {
    const pts = spline([[HX + dx - 2, HY + 6], [47 + dx * 0.6, 96], [56 + dx * 0.3, 114], [71, 126], [72, 142]]);
    for (const [i, s] of [[6, -1], [12, 1], [19, -1]]) {
      const q = pts[i], n = s * 1;
      fill(poly([[q[0] + n * 6, q[1] - 4], [q[0] + n * 15, q[1] - 1], [q[0] + n * 7, q[1] + 3]]), GREEN[5], LINEG);
    }
    const stem = tube(pts, pts.map((q, i) => 8 + 2.5 * i / (pts.length - 1)));
    solid(stem, GREEN, { line: LINEG });
    trace(pts.map(p => [p[0] + 2, p[1]]), LINEG, 0.25);
    trace(pts.map(p => [p[0] - 4, p[1]]), WHITE, 0.25);
    for (let i = 3; i < pts.length - 2; i += 4) { dot(pts[i][0] + 3, pts[i][1], 1.2, DEEP[1]); px(pts[i][0] + 2, pts[i][1] - 2, GREEN[7]); }
    leaf(HX + dx - 6, HY + 13, 16 + dx, 88, 8, GREEN, LINEG, 3);
    leaf(HX + dx + 2, HY + 16, 86 + dx, 109, 8, GREEN, LINEG, -3);
  }
  function base() {
    leaf(62, 138, 20, 112, 10, DEEP, LINEG, 5);
    leaf(80, 138, 118, 100, 9, DEEP, LINEG, -5);
    const pts = [[76, 140], [102, 141], [124, 130], [137, 113], [131, 103], [122, 107], [124, 116], [131, 115]];
    solid(tube(spline(pts), 2.4), GREEN, { line: LINEG });
    leaf(70, 142, 13, 132, 14, GREEN, LINEG, 4);
    leaf(74, 143, 142, 132, 15, GREEN, LINEG, -4);
    solid(oval(72, 143, 14, 8), DEEP, { line: LINEG });
    for (const x of [66, 72, 78]) trace([[x, 138], [x + 1, 147]], LINEG, 0.45);
  }
  function scene(t) {
    const c = t % 24;
    let open = c < 12 ? 0.1 + 0.3 * Math.sin(c / 11 * Math.PI / 2) : c < 16 ? 0.4 : c === 16 ? 0.26 : c < 22 ? 0.04 : 0.08;
    const q = Math.round(open / 0.07);
    const hx = Math.round(2 * Math.sin(TAU * t / 48));
    const hy = Math.round(1.5 * Math.sin(TAU * t / 24)) + (c >= 17 && c <= 18 ? 2 : 0);
    blit(lay("base", base));
    blit(lay("stem" + hx, () => stemLayer(hx)));
    blit(lay("head" + q, () => headLayer(0.03 + q * 0.07)), hx, hy);
    if (c >= 17 && c <= 20) {
      const k = c - 17;
      for (const [x, y, ax, ay] of [[147, 60, 1, -1], [150, 76, 1, 0], [147, 92, 1, 1]]) {
        seg(x + ax * k, y + ay * k, x + ax * (k + 5), y + ay * (k + 5), rgb("#c8401c"), 2);
      }
    }
    if (c >= 6 && c < 16) {
      const d = c - 6, y = HY + 24 + d * d * 0.5;
      if (y < 120) spark(128 + hx, y, 2, rgb("#8ad8ff"), rgb("#1c5a9a"));
    }
    spark(20, 34, tw(t, 4, 12, 5), rgb("#b4ec60"), LINEG);
    spark(142, 30, tw(t, 28, 12, 4), rgb("#ffcc38"), rgb("#8a3a08"));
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
return mon_plant_chomp_hi;
},
function(){
const mon_snow_slime_hi = (() => {
  // 雪だるまスライム　12fps・48コマ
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

  const SNOW = R("565a98 7478b2 989ece bcc6e8 d6e2f6 eaf3fd f8fcff ffffff");
  const SCARF = R("4c0820 7a0e24 aa1a2a d42e2c ee4c38 ff7a54 ffa878");
  const TIN = R("1c2448 2e3e68 48608c 6884ac 90acca bcd2e6 e2eef8 ffffff");
  const LINE = rgb("#262a5c"), LINES = rgb("#380618"), LINET = rgb("#141a38");
  const SY = [1, 0.96, 0.9, 0.85, 1, 1.08, 1.1, 1.08, 1.05, 1.02, 1, 1, 1.02, 1.05, 1.08, 1.05, 0.85, 0.85, 0.9, 0.96, 1.02, 1.02, 1, 1];
  const HOP = [0, 0, 0, 0, 2, 7, 12, 15, 17, 18, 18, 17, 15, 12, 8, 3, 0, 0, 0, 0, 0, 0, 0, 0];

  function flake(x, y, r, edge) {
    x = Math.round(x); y = Math.round(y);
    const pts = [[x, y]];
    for (let k = 1; k <= r; k++) pts.push([x - k, y], [x + k, y], [x, y - k], [x, y + k]);
    if (r >= 3) pts.push([x - 2, y - 2], [x + 2, y - 2], [x - 2, y + 2], [x + 2, y + 2], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    for (const [a, b] of pts) { px(a - 1, b, edge); px(a + 1, b, edge); px(a, b - 1, edge); px(a, b + 1, edge); }
    for (const [a, b] of pts) px(a, b, WHITE);
  }
  function slime(sy) {
    const sx = 1 + (1 - sy) * 0.7;
    const P = (x, y) => [80 + x * sx, 145 + y * sy];
    const body = blob([[-58, -14], [-56, -38], [-45, -62], [-26, -79], [0, -86], [26, -79], [45, -62], [56, -38], [58, -14], [48, -1], [22, 3], [-22, 3], [-48, -1]].map(p => P(p[0], p[1])));
    const cy = 145 - 36 * sy;
    solid(body, SNOW, {
      line: LINE, amb: 0.34, k: 0.64, bounce: 0.2, spec: 0.08,
      normal: (x, y) => {
        const u = (x - 80) / (65 * sx), v = (y - cy) / (55 * sy);
        const z = Math.sqrt(Math.max(0.03, 1 - u * u - v * v)), l = Math.sqrt(u * u + v * v + z * z);
        return [u / l, v / l, z / l];
      },
      add: (x, y) => (noise(x * 0.11 + 3, y * 0.11) - 0.5) * 0.14 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.05
    });
    for (let i = 0; i < 70; i++) {
      const x = 26 + hash(i, 5) * 108, y = 145 - (8 + hash(9, i) * 70) * sy;
      if (!body.has(x - 3, y) || !body.has(x + 3, y) || !body.has(x, y - 3)) continue;
      px(x, y, i % 3 ? WHITE : SNOW[3]);
      if (i % 9 === 0) { px(x - 1, y, WHITE); px(x + 1, y, WHITE); px(x, y - 1, WHITE); px(x, y + 1, WHITE); }
    }
    for (const [x, y, r] of [[36, -38, 4], [44, -30, 2.2], [-41, -22, 2.6], [30, -62, 2.2]]) {
      const [bx, by] = P(x, y);
      for (let a = 0; a < TAU; a += 0.25) tint(bx + Math.cos(a) * r, by + Math.sin(a) * r, a > 2.4 && a < 5.4 ? WHITE : SNOW[1], 0.6);
      px(bx - r * 0.4, by - r * 0.4, WHITE);
    }
    curve([P(-46, -42), P(-40, -59), P(-30, -70), P(-18, -76)], WHITE, 4);
    dot(...P(-48, -31), 2.2, WHITE);
    for (const x of [-16, 14]) {
      const [ex, ey] = P(x, -44);
      fill(oval(ex, ey, 5.2, 7.2 * sy), rgb("#241438"), rgb("#5a5c96"));
      fill(oval(ex, ey + 3.5 * sy, 3.2, 2.4), rgb("#4a3a72"));
      fill(oval(ex - 1.6, ey - 2.8 * sy, 1.9, 2.2), WHITE);
      px(ex + 2, ey + 3, rgb("#c8d0ff"));
    }
    curve([P(-9, -34), P(-5, -31), P(-1, -34), P(3, -31), P(7, -34)], rgb("#321a44"), 2);
    for (const x of [-31, 29]) {
      const [bx, by] = P(x, -33);
      for (let y = -5; y <= 5; y++) {
        for (let i = -8; i <= 8; i++) {
          const q = (i / 8) ** 2 + (y / 5) ** 2;
          if (q <= 1 && (q < 0.4 || ((i + y) & 1) === 0)) tint(bx + i, by + y, rgb("#ff6e92"), q < 0.4 ? 0.62 : 0.5);
        }
      }
      trace([[bx - 3, by - 1], [bx - 5, by + 2]], WHITE, 0.55); trace([[bx + 2, by - 1], [bx, by + 2]], WHITE, 0.55);
    }
    const band = blob([P(-59, -28), P(-32, -22), P(0, -20), P(32, -22), P(58, -30), P(60, -15), P(42, -7), P(16, -3), P(-16, -3), P(-42, -6), P(-60, -14)]);
    const knit = (x, y) => (((x + Math.floor(Math.abs(y - 140) / 2)) % 5) < 2 ? -0.13 : 0.05);
    solid(band, SCARF, { r: 7, line: LINES, add: (x, y) => knit(x, y) + (80 - x) / 420 });
    for (const off of [0, 6]) {
      const pts = spline([P(-58, -24 + off), P(-32, -18 + off), P(0, -16 + off), P(32, -18 + off), P(58, -26 + off)]);
      for (const q of pts) if (off && band.has(q[0], q[1] + 1)) { tint(q[0], q[1], rgb("#fff0d8"), 0.72); tint(q[0], q[1] + 1, rgb("#fff0d8"), 0.72); }
    }
    const tail = poly([P(24, -14), P(40, -15), P(52, -1), P(50, 3), P(34, 4), P(30, -3)]);
    solid(tail, SCARF, { r: 5, line: LINES, add: knit });
    trace([P(34, -6), P(49, -2)], rgb("#fff0d8"), 0.72); trace([P(35, -5), P(50, -1)], rgb("#fff0d8"), 0.72);
    for (let i = 0; i < 5; i++) seg(...P(35 + i * 3.6, 3), ...P(36 + i * 3.8, 8), i % 2 ? SCARF[4] : SCARF[2], 2);
    solid(oval(...P(30, -15), 9, 8, 0.3), SCARF, { line: LINES, spec: 0.12 });
    trace([P(26, -20), P(31, -15), P(29, -9)], LINES, 0.45);
  }
  function hat(lx, ly) {
    const a = -0.17, ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [lx + u * ca - v * sa, ly + u * sa + v * ca];
    const U = (x, y) => (x - lx) * ca + (y - ly) * sa, V = (x, y) => (y - ly) * ca - (x - lx) * sa;
    const cyl = (x, y) => {
      const half = 25 + V(x, y) * 0.24, u = clamp(U(x, y) / half, -0.98, 0.98);
      const z = Math.sqrt(1 - u * u);
      return [u * ca, u * sa - 0.12, z];
    };
    solid(oval(...P(0, 1), 31, 8.5, a), TIN, { line: LINET, add: (x, y) => -V(x, y) * 0.012 });
    solid(poly([P(-24, 0), P(-18, -28), P(18, -28), P(24, 0), P(12, 5), P(-12, 5)]), TIN, { line: LINET, normal: cyl, spec: 0.3, shin: 14 });
    for (const v of [-7, -21]) {
      const half = 24.5 + v * 0.22;
      trace(spline([P(-half + 1, v - 2), P(-half * 0.5, v + 2), P(0, v + 3), P(half * 0.5, v + 2), P(half - 1, v - 2)]), LINET, 0.5);
      trace(spline([P(-half + 1, v), P(-half * 0.5, v + 4), P(0, v + 5), P(half * 0.5, v + 4), P(half - 1, v)]), WHITE, 0.5);
    }
    solid(oval(...P(0, -28), 18.5, 5.5, a), TIN, { line: LINET, add: (x, y) => 0.08 - U(x, y) * 0.006 });
    trace(spline([P(-12, -29), P(0, -31), P(11, -29)]), WHITE, 0.5);
    trace([P(-12, -16), P(-10, -4)], WHITE, 0.55); trace([P(-9, -15), P(-8, -10)], WHITE, 0.55);
    curve([P(-22, -13), P(-16, -3), P(-2, 1), P(13, -2), P(21, -13)], TIN[1], 2);
    curve([P(-15, -5), P(-2, 0), P(11, -3)], TIN[6], 1);
    for (const u of [-22, 21]) { dot(...P(u, -13), 3, TIN[1]); dot(...P(u, -13), 1.6, TIN[5]); }
  }
  function scene(t) {
    const c = t % 24, sy = SY[c], h = HOP[c];
    for (let i = 0; i < 6; i++) {
      const x = [20, 143, 32, 132, 17, 146][i] + Math.sin(TAU * t / 48 + i * 1.7) * 3;
      const y = 14 + ((t * 2.5 + i * 41) % 120);
      flake(x, y, i < 2 ? 3 : i < 4 ? 2 : 1, rgb("#6a74b8"));
    }
    const key = Math.round(sy * 100);
    blit(lay("body" + key, () => slime(sy)), 0, -h);
    const lift = c >= 5 && c <= 14 ? -2 : c >= 16 && c <= 18 ? 2 : 0;
    const hy = Math.round(145 - 79 * sy);
    blit(lay("hat" + hy, () => hat(87, hy)), 0, -h + lift);
    if (c >= 17) {
      const k = c - 16;
      for (let i = 0; i < 3; i++) {
        const d = 66 + i * 2 + k * (0.9 - i * 0.2), y = 136 - i * 11 - k * (4.6 - i * 0.6);
        for (const s of [-1, 1]) flake(clamp(80 + s * d, 12, 151), y, k < 5 && i < 2 ? 2 : 1, rgb("#6a74b8"));
      }
    }
    spark(132, 40, tw(t, 8, 12, 5), rgb("#a8d8ff"), rgb("#2c4c94"));
    spark(27, 56, tw(t, 30, 12, 4), rgb("#a8d8ff"), rgb("#2c4c94"));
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
return mon_snow_slime_hi;
},
function(){
const mon_mini_griffin_hi = (() => {
  // 子グリフォン　12fps・48コマ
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

  const FUR = R("4a2008 753608 a2560e ca7c16 e8a026 fabe3a ffda68 ffeea2 fffad4");
  const WHT = R("504c7c 74729e 9c9ec2 c4c6e0 e0e4f4 f2f5fd ffffff");
  const BEAK = R("6e2e06 a45008 da7a0c faa616 ffca36 ffe876 fff8c4");
  const TUFT = R("361206 5e2608 8a420e b66418 dc8a2a f4b050");
  const LINE = rgb("#38190a"), LINEW = rgb("#2a2650");

  function feather(a, b, w, ramp, tip) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
    const at = (k, s) => [a[0] + dx * k + nx * s, a[1] + dy * k + ny * s];
    const shape = poly(spline([at(0, 0.5), at(0.45, 1), at(0.82, 0.85), at(1, 0)], false, 5).concat(spline([at(1, 0), at(0.82, -0.75), at(0.45, -0.9), at(0, -0.5)], false, 5)));
    const side = nx * -0.5 + ny * -0.62 > 0 ? 1 : -1;
    solid(shape, ramp, {
      r: w, line: LINEW, amb: 0.32, k: 0.56,
      add: (x, y) => {
        const s = ((x - a[0]) * nx + (y - a[1]) * ny) / (w * w) * side;
        return s > 0 ? 0.1 : -0.1;
      }
    });
    trace([at(0.08, 0), at(0.86, 0)], LINEW, 0.34);
    trace([at(0.12, 0.2 * side), at(0.8, 0.2 * side)], WHITE, 0.55);
    if (tip) for (let k = 0.72; k < 1; k += 0.035) for (let s = -0.7; s <= 0.7; s += 0.2) {
      const q = at(k, s);
      if (shape.has(q[0], q[1])) tint(q[0], q[1], tip, 0.34);
    }
  }
  function wing(sx, sy, a, k, far) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [sx + (u * ca - v * sa) * k, sy + (u * sa + v * ca) * k];
    const ramp = far ? WHT.slice(0, 5) : WHT, tip = far ? rgb("#b06a18") : rgb("#f0a020");
    for (const [bx, by, tx, ty, w] of [[-20, -32, -48, -66, 7], [-21, -28, -62, -54, 7.5], [-20, -24, -65, -39, 7.5], [-18, -20, -60, -25, 7.5], [-15, -16, -52, -12, 7.5]]) feather(P(bx, by), P(tx, ty), w * k, ramp, tip);
    for (const [bx, by, tx, ty] of [[-13, -15, -42, -1], [-9, -10, -32, 8], [-4, -5, -21, 13], [1, 0, -9, 15]]) feather(P(bx, by), P(tx, ty), 7 * k, ramp, 0);
    const cov = blob([P(8, 0), P(1, -16), P(-12, -32), P(-22, -42), P(-30, -36), P(-26, -22), P(-14, -8), P(-2, 6), P(7, 8)]);
    solid(cov, ramp, { r: 9, line: LINEW, amb: 0.32, k: 0.6 });
    for (const [u, v] of [[-22, -32], [-16, -25], [-20, -21], [-10, -18], [-14, -13], [-4, -10], [-8, -5], [1, -2]]) {
      trace(spline([P(u - 4, v - 1), P(u - 2, v + 3), P(u + 2, v + 3), P(u + 3, v)]), LINEW, 0.34);
    }
    solid(tube([P(4, -4), P(-8, -23), P(-22, -38)], [4.5 * k, 3.8 * k, 2.6 * k]), ramp, { line: LINEW });
  }
  function tail(w) {
    const pts = spline([[50, 128], [36, 140], [23, 137], [15, 126], [16, 115], [21 + w * 0.7, 106]]);
    solid(tube(pts, pts.map((q, i) => 6.5 - 3 * i / (pts.length - 1))), FUR, { line: LINE });
    const bx = 21 + w, by = 106;
    const tuft = blob([[bx - 2, by + 6], [bx - 10, by - 2], [bx - 9, by - 12], [bx - 1, by - 20], [bx + 8, by - 28], [bx + 8, by - 16], [bx + 13, by - 12], [bx + 9, by], [bx + 3, by + 5]]);
    solid(tuft, TUFT, { r: 9, line: LINE });
    for (const [x, y] of [[-5, -2], [0, -7], [4, -2], [-3, -11], [3, -15], [7, -9]]) {
      trace([[bx + x - 1, by + y + 5], [bx + x + 1, by + y], [bx + x + 3, by + y - 4]], TUFT[5], 0.7);
    }
  }
  function strokes(shape, x0, y0, x1, y1) {
    for (let y = y0; y < y1; y += 6) for (let x = x0 + (y % 12 ? 0 : 4); x < x1; x += 8) {
      const X = Math.round(x + hash(x, y) * 4 - 2), Y = Math.round(y + hash(y, x) * 3 - 1);
      if (!shape.has(X - 5, Y + 5) || !shape.has(X + 5, Y - 3) || !shape.has(X - 4, Y - 3)) continue;
      trace([[X + 2, Y - 1], [X - 1, Y + 2]], LINE, 0.28);
      trace([[X, Y - 2], [X - 2, Y]], WHITE, 0.3);
    }
  }
  function talon(x, y, ramp) {
    for (const [dx, dy] of [[-9, 5], [11, 2], [5, 7]]) {
      solid(tube([[x, y], [x + dx * 0.6, y + dy * 0.45], [x + dx, y + dy]], [4.6, 3.8, 3]), ramp, { line: LINE });
      fill(poly([[x + dx + 1, y + dy - 3], [x + dx + 6, y + dy], [x + dx + 5, y + dy + 5], [x + dx + 3, y + dy + 1], [x + dx - 1, y + dy + 2]]), rgb("#5a4868"), LINE);
      px(x + dx + 2, y + dy - 1, rgb("#d8d0f0"));
    }
    solid(oval(x, y - 1, 6.5, 5), ramp, { line: LINE });
    for (const k of [-4, 0]) trace([[x - 4, y + k - 3], [x, y + k - 1], [x + 4, y + k - 3]], LINE, 0.4);
  }
  function body() {
    solid(tube([[100, 110], [113, 123], [114, 134]], [9, 7, 6]), FUR.slice(0, 7), { line: LINE });
    talon(116, 138, BEAK.slice(0, 5));
    const trunk = blob([[46, 114], [50, 96], [64, 86], [82, 80], [100, 86], [110, 100], [106, 120], [92, 132], [70, 136], [52, 130]]);
    solid(trunk, FUR, { r: 24, line: LINE });
    strokes(trunk, 54, 92, 104, 132);
    const thigh = oval(60, 123, 20, 18, -0.3);
    solid(thigh, FUR, { line: LINE });
    strokes(thigh, 46, 110, 76, 138);
    const paw = blob([[57, 142], [65, 135], [79, 136], [88, 142], [86, 149], [70, 151], [57, 149]]);
    solid(paw, FUR, { r: 6, line: LINE });
    for (const x of [71, 78]) trace([[x, 142], [x + 1, 150]], LINE, 0.6);
    for (const [x, y] of [[86, 147], [79, 150]]) fill(poly([[x - 2, y - 3], [x + 5, y], [x, y + 2]]), WHT[5], LINE);
    solid(tube([[89, 104], [94, 122], [93, 134]], [11, 8, 7]), FUR, { line: LINE });
    trace([[84, 124], [88, 130], [88, 136]], WHITE, 0.3);
    talon(94, 140, BEAK);
  }
  function head() {
    feather([92, 36], [62, 13], 7.5, WHT, rgb("#e89018"));
    feather([90, 46], [66, 36], 6, WHT, rgb("#e89018"));
    for (const [a, b] of [[[88, 60], [66, 85]], [[92, 64], [74, 99]], [[99, 68], [87, 106]], [[106, 70], [101, 106]], [[112, 68], [115, 98]]]) feather(a, b, 6, WHT, rgb("#e8a030"));
    for (const [a, b] of [[[86, 52], [68, 68]], [[88, 60], [74, 81]], [[96, 66], [86, 90]], [[104, 68], [100, 91]], [[113, 66], [115, 83]]]) feather(a, b, 5.5, WHT, 0);
    feather([104, 30], [92, 8], 6, WHT, rgb("#e89018"));
    const skull = blob([[80, 52], [83, 37], [94, 27], [108, 25], [121, 31], [127, 42], [126, 60], [117, 72], [102, 77], [88, 70]]);
    solid(skull, WHT, { r: 22, line: LINEW, amb: 0.3, k: 0.66 });
    for (const [x, y] of [[90, 47], [93, 58], [101, 66], [87, 58], [98, 36]]) trace([[x - 3, y - 2], [x - 1, y + 2], [x + 3, y + 3]], LINEW, 0.26);
    const jawL = blob([[116, 60], [131, 62], [140, 66], [132, 73], [122, 72]]);
    solid(jawL, BEAK.slice(0, 5), { r: 4, line: LINE });
    const bill = blob([[115, 41], [127, 38], [141, 44], [149, 54], [150, 66], [145, 74], [141, 70], [139, 63], [130, 60], [118, 62], [113, 52]]);
    solid(bill, BEAK, { r: 10, line: LINE, spec: 0.3 });
    curve([[117, 61], [128, 59], [138, 61], [142, 68]], LINE, 2);
    curve([[120, 43], [131, 43], [141, 49], [145, 57]], BEAK[6], 2);
    fill(oval(127, 49, 2.6, 1.8, 0.5), LINE);
    trace([[124, 46], [129, 46]], WHITE, 0.6);
    curve([[95, 39], [105, 35], [115, 38]], rgb("#7c7eac"), 3);
    trace(spline([[94, 36], [105, 32], [117, 35]]), WHITE, 0.6);
    for (let y = 57; y <= 65; y++) for (let x = 98; x <= 112; x++) if ((x + y) % 2 === 0 && ((x - 105) / 7) ** 2 + ((y - 61) / 4) ** 2 <= 1) tint(x, y, rgb("#ff7890"), 0.55);
  }
  function eye(dy, shut) {
    if (shut) {
      curve([[100, 49 + dy], [107, 52 + dy], [114, 48 + dy]], LINEW, 2);
      return;
    }
    fill(oval(107, 48 + dy, 7, 8), BEAK[3], LINE);
    fill(oval(108, 49 + dy, 4.6, 5.8), rgb("#2a1008"));
    fill(oval(108, 52 + dy, 3, 2), rgb("#8a3c10"));
    fill(oval(106, 46 + dy, 1.9, 2.2), WHITE);
    px(110, 52 + dy, WHITE);
  }
  function scene(t) {
    const flap = Math.round(3 * Math.sin(TAU * t / 16));
    const bob = Math.round(Math.sin(TAU * t / 24 - 1.4));
    const w = Math.round(3 * Math.sin(TAU * t / 48));
    blit(lay("far" + flap, () => wing(90, 86, 0.55 + flap * 0.065, 0.88, true)), 0, bob);
    blit(lay("tail" + w, () => tail(w)));
    blit(lay("body", body));
    blit(lay("near" + flap, () => wing(74, 95, 0.12 + flap * 0.075, 0.85, false)), 0, bob);
    blit(lay("head", head), 0, bob);
    eye(bob, t === 34 || t === 35);
    const fy = 96 + ((t + 8) % 48) * 1.05, fx = 137 + Math.sin(TAU * t / 24) * 5;
    if (fy < 144) {
      const s = Math.cos(TAU * t / 24) * 0.7;
      feather([fx - 8, fy + s * 5], [fx + 9, fy - s * 6], 3.4, WHT, rgb("#f0a020"));
      seg(fx - 12, fy + s * 7.5, fx - 7, fy + s * 4.4, LINEW);
    }
    spark(134, 24 + bob, tw(t, 6, 12, 5), BEAK[5], rgb("#8a4a08"));
    spark(46, 74, tw(t, 27, 12, 4), BEAK[5], rgb("#8a4a08"));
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
return mon_mini_griffin_hi;
},
function(){
const equip_wooden_sword_hi = (() => {
  // 木の訓練剣　12fps・48コマ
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

  const WOOD = R("3a1a0a 5c2c10 84461a ac6826 cc8834 e2a44c f0c06e fadc98 fff2c6");
  const DARKW = R("2a1208 441e0c 643014 884820 ac6830 c88848 e0a864");
  const LEATHER = R("220e0a 3a180e 582814 783a1c 985028 b46a38 d08a50");
  const BRONZE = R("3a2008 62380c 906014 bc8a24 e0b440 f8da6c fff4b0");
  const LINE = rgb("#2a1008");

  function sword(a) {
    const gx = 47, gy = 117;
    const A = axis(gx - 30 * Math.cos(a), gy - 30 * Math.sin(a), a);
    const U = A.U, V = A.V;
    const blade = A.poly([[50, -12.5], [96, -12], [142, -12], [153, -9], [159, -4], [161, 0], [159, 4], [153, 9], [142, 12], [96, 12], [50, 12.5]]);
    fill(blade, (x, y) => {
      const u = U(x, y), v = V(x, y);
      let k = v < 0 ? 0.68 : 0.47;
      const warp = noise(u * 0.045, v * 0.16) * 9;
      const g = Math.sin(v * 0.85 + warp);
      if (g > 0.78) k -= 0.17; else if (g > 0.5) k -= 0.07; else if (g < -0.86) k += 0.1;
      k += (noise(u * 0.5, v * 1.4) - 0.5) * 0.1;
      if (v < -8.6) k += 0.2;
      else if (v > 8.6) k -= 0.19;
      if (Math.abs(v) < 1.1) k += 0.17;
      else if (v >= 1.1 && v < 2.6) k -= 0.14;
      k += (u - 100) / 620;
      return tone(WOOD, k, x, y);
    }, LINE);
    for (const [u, v, r] of [[84, 5.5, 3.6], [119, -5.5, 2.8]]) {
      const [cx, cy] = A.P(u, v);
      fill(oval(cx, cy, r + 0.8, r * 0.6, a), WOOD[2]);
      fill(oval(cx, cy, r * 0.5, r * 0.3, a), WOOD[0]);
      for (const s of [-1, 1]) trace(spline([A.P(u - r - 5, v + s), A.P(u, v + s * (r * 0.9)), A.P(u + r + 5, v + s)]), LINE, 0.35);
    }
    for (const [u, s] of [[72, 1], [131, -1], [104, 1]]) {
      fill(poly([A.P(u - 2, 12 * s), A.P(u + 1, 9.5 * s), A.P(u + 2, 12 * s)]), WOOD[s < 0 ? 2 : 1]);
      trace([A.P(u - 2, 11 * s), A.P(u + 1, 8 * s)], WHITE, 0.45);
    }
    trace([A.P(62, -7), A.P(72, -5)], WHITE, 0.4); trace([A.P(108, 6), A.P(116, 4)], WHITE, 0.3);
    solid(tube([A.P(13, 0), A.P(46, 0)], 7), LEATHER, { line: LINE });
    for (let u = 17; u < 46; u += 6.4) {
      trace([A.P(u, -7), A.P(u + 4.4, 7)], LINE, 0.62);
      trace([A.P(u + 1.8, -6), A.P(u + 5.8, 5)], WHITE, 0.24);
    }
    const guard = A.poly([[43, -28], [47, -31], [54, -29], [56, -24], [54, -13], [58, 0], [54, 13], [56, 24], [54, 29], [47, 31], [43, 28], [45, 12], [42, 0], [45, -12]]);
    solid(guard, DARKW, { r: 6, line: LINE, amb: 0.3, k: 0.66, add: (x, y) => (Math.sin(U(x, y) * 1.3 + noise(U(x, y) * 0.3, V(x, y) * 0.08) * 6) > 0.6 ? -0.14 : 0.03) });
    for (const v of [-23.5, 23.5]) {
      solid(oval(...A.P(49.5, v), 3.8, 3.8), BRONZE, { line: LINE, spec: 0.4 });
    }
    for (const [p, q] of [[[43, -8], [57, 8]], [[43, 8], [57, -8]]]) {
      solid(tube([A.P(p[0], p[1]), A.P(q[0], q[1])], 2.6), LEATHER.slice(2), { line: LINE });
    }
    solid(tube([A.P(15, -7.5), A.P(15, 7.5)], 2.6), BRONZE, { line: LINE });
    solid(oval(...A.P(6, 0), 10.5, 10.5), WOOD.slice(0, 8), { line: LINE, spec: 0.25, add: (x, y) => (Math.sin(Math.hypot(x - A.P(6, 0)[0] + 3, y - A.P(6, 0)[1] + 3) * 1.5) > 0.7 ? -0.12 : 0) });
    dot(...A.P(3, 0), 2.6, BRONZE[4]); px(...A.P(3.6, -1.2), BRONZE[6]);
  }
  function scene(t) {
    const k = Math.round(4 * Math.sin(TAU * t / 48));
    const a = -Math.PI / 4 + k * 0.011;
    const L = lay("s" + k, () => sword(a));
    blit(L);
    if (t >= 20 && t < 42) shine(L, -112 + (t - 20) * 10, 14, 0.62, 0, 0, -1);
    const A = axis(47 - 30 * Math.cos(a), 117 - 30 * Math.sin(a), a);
    spark(...A.P(155, -5), tw(t, 6, 14, 8), rgb("#ffd860"), rgb("#8a4c10"));
    spark(...A.P(104, -13), tw(t, 26, 10, 4), rgb("#ffd860"), rgb("#8a4c10"));
    spark(...A.P(52, 30), tw(t, 38, 10, 4), rgb("#ffd860"), rgb("#8a4c10"));
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48;
      const x = [52, 116, 138][i] + Math.sin(TAU * p + i) * 4, y = [52, 122, 88][i] - p * 26;
      spark(x, y, p < 0.2 || p > 0.85 ? 1 : 2, rgb("#ffcc50"), rgb("#8a4c10"));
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
return equip_wooden_sword_hi;
},
function(){
const equip_iron_broad_hi = (() => {
  // 鉄のブロード剣　12fps・48コマ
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

  const STEEL = R("1e2240 343c5c 50597a 737c9a 99a1ba bcc5da dbe3f0 f4f8ff ffffff");
  const IRON = R("14141f 262838 3c4056 585e78 787f9a 9ca3bc c4cade eef2fc");
  const GRIP = R("0e1230 1a2250 283272 3a4894 5262b4 7486d0");
  const GEM = R("3a0414 6e0a20 a81428 dc2c34 ff5c4c ffa490 ffe8e0");
  const LINE = rgb("#131428");

  function sword(A) {
    const U = A.U, V = A.V;
    const blade = A.poly([[52, -19], [62, -17], [100, -16.5], [140, -16], [153, -10], [164, 0], [153, 10], [140, 16], [100, 16.5], [62, 17], [52, 19]]);
    fill(blade, (x, y) => {
      const u = U(x, y), v = V(x, y), tip = u > 140 ? (u - 140) / 24 : 0;
      const half = 16.6 * (1 - tip * 0.98);
      let k = v < 0 ? 0.66 : 0.4;
      if (Math.abs(v) > half - 3.6) k = v < 0 ? 0.86 : 0.55;
      if (Math.abs(v) > half - 1.3) k = v < 0 ? 0.99 : 0.74;
      if (u < 130 && Math.abs(v) < 4.6) k = v < -2.6 ? 0.24 : v < 2.4 ? 0.42 + (v + 2.6) * 0.04 : 0.84;
      else if (u >= 130 && Math.abs(v) < 1.2) k = 0.95;
      k += (noise(u * 0.035, v * 0.9) - 0.5) * 0.17 + (noise(u * 0.4, v * 2.1) - 0.5) * 0.05;
      k += Math.max(0, 1 - Math.abs(u - 112 - v) / 16) * 0.14 + (u - 108) / 900;
      return tone(STEEL, k, x, y, 0.75);
    }, LINE);
    trace([A.P(68, -9), A.P(94, -9)], WHITE, 0.55);
    trace([A.P(76, 10), A.P(90, 9)], LINE, 0.28);
    for (const [u, v] of [[86, 16], [118, -16]]) {
      fill(poly([A.P(u - 2, v * 0.99), A.P(u, v * 0.84), A.P(u + 1.5, v * 0.99)]), STEEL[v < 0 ? 3 : 1]);
    }
    for (const u of [62, 70, 78]) {
      trace([A.P(u, -3), A.P(u + 4, 0), A.P(u, 3)], LINE, 0.55);
      trace([A.P(u + 1.6, -3), A.P(u + 5.6, 0), A.P(u + 1.6, 3)], WHITE, 0.4);
    }
    solid(tube([A.P(13, 0), A.P(44, 0)], 7), GRIP, { line: LINE });
    for (let u = 17; u < 44; u += 6) {
      trace([A.P(u, -7), A.P(u + 4.6, 7)], LINE, 0.62);
      trace([A.P(u + 4.6, -7), A.P(u, 7)], LINE, 0.45);
      trace([A.P(u + 2.4, -5), A.P(u + 3.4, -2)], WHITE, 0.4);
    }
    const guard = A.poly([[36, -34], [43, -39], [51, -37], [54, -32], [50, -28], [53, -14], [58, -8], [60, 0], [58, 8], [53, 14], [50, 28], [54, 32], [51, 37], [43, 39], [36, 34], [42, 27], [43, 12], [39, 0], [43, -12], [42, -27]]);
    solid(guard, IRON, { r: 6, line: LINE, amb: 0.28, k: 0.68, spec: 0.3, add: (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.1 });
    trace(spline([A.P(45, -33), A.P(48, -18), A.P(52, -8)]), WHITE, 0.45);
    trace(spline([A.P(45, 33), A.P(48, 18), A.P(52, 8)]), WHITE, 0.25);
    for (const v of [-31, 31]) solid(oval(...A.P(46, v), 3, 3), IRON.slice(2), { line: LINE, spec: 0.5 });
    solid(oval(...A.P(49, 0), 8.6, 8.6), IRON, { line: LINE, spec: 0.3 });
    solid(oval(...A.P(49, 0), 5.4, 5.4), GEM, { line: LINE, spec: 0.7, shin: 14, amb: 0.3 });
    px(...A.P(50.5, -3), WHITE); px(...A.P(50.5, -2), WHITE);
    solid(tube([A.P(14, -8), A.P(14, 8)], 2.8), IRON.slice(2), { line: LINE, spec: 0.3 });
    solid(oval(...A.P(5, 0), 11, 11), IRON, { line: LINE, spec: 0.55, shin: 16 });
    const [px0, py0] = A.P(5, 0);
    for (let t = 0; t < TAU; t += 0.14) tint(px0 + Math.cos(t) * 6, py0 + Math.sin(t) * 6, t > 2.6 && t < 5.6 ? WHITE : LINE, 0.4);
    solid(oval(px0, py0, 2.8, 2.8), STEEL.slice(2), { line: LINE });
  }
  function scene(t) {
    const bob = Math.round(2 * Math.sin(TAU * t / 48));
    const A = axis(26, 139, -Math.PI / 4);
    const L = lay("s", () => sword(A));
    blit(L, 0, bob);
    if (t >= 4 && t < 28) shine(L, -122 + (t - 4) * 9, 18, 0.9, 0, bob, -1);
    if (t >= 30 && t < 44) shine(L, -80 + (t - 30) * 11, 8, 0.7, 0, bob, -1);
    const [tx, ty] = A.P(158, -3);
    spark(tx, ty + bob, tw(t, 22, 14, 8), rgb("#b8d8ff"), rgb("#283c80"));
    const [gx, gy] = A.P(88, -18);
    spark(gx, gy + bob, tw(t, 40, 10, 5), rgb("#b8d8ff"), rgb("#283c80"));
    spark(124, 106 + bob, tw(t, 14, 10, 4), rgb("#b8d8ff"), rgb("#283c80"));
    spark(36, 56 + bob, tw(t, 32, 12, 4), rgb("#b8d8ff"), rgb("#283c80"));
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
return equip_iron_broad_hi;
},
function(){
const equip_crystal_sword_hi = (() => {
  // 水晶の魔剣　12fps・48コマ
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

  const ICE = R("0c3474 14589e 1c82c8 30aee2 62d0f2 9ae8fc ccf8ff eefeff ffffff");
  const SILVER = R("24264a 424870 666e96 8e96b6 b6bed6 d8e0f0 f4f8ff ffffff");
  const WRAP = R("10184a 1c2c78 2c44a6 4264cc 648ee4");
  const LINE = rgb("#0c1446"), LINES = rgb("#181a3a");

  function facet(A, pts, v, grad) {
    fill(A.poly(pts), (x, y) => {
      const u = A.U(x, y);
      return tone(ICE, v + (u - 110) * grad + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12, x, y, 0.8);
    });
  }
  function sword(A) {
    const outline = [[52, -11], [66, -14], [84, -19], [96, -14], [134, -14], [168, 0], [134, 14], [96, 14], [84, 19], [66, 14], [52, 11]];
    fill(A.poly(outline), ICE[3], LINE);
    facet(A, [[52, -11], [66, -14], [84, -19], [76, -6], [56, 0]], 0.86, 0.001);
    facet(A, [[56, 0], [76, -6], [100, 0]], 0.62, 0.002);
    facet(A, [[76, -6], [84, -19], [96, -14], [100, 0]], 0.73, 0);
    facet(A, [[96, -14], [134, -14], [122, -5], [100, 0]], 0.9, -0.002);
    facet(A, [[100, 0], [122, -5], [142, 0]], 0.66, 0.002);
    facet(A, [[122, -5], [134, -14], [168, 0], [142, 0]], 0.79, 0.001);
    facet(A, [[52, 11], [66, 14], [84, 19], [78, 7], [56, 0]], 0.5, 0.001);
    facet(A, [[56, 0], [78, 7], [106, 0]], 0.34, 0.002);
    facet(A, [[78, 7], [84, 19], [96, 14], [106, 0]], 0.25, 0.001);
    facet(A, [[96, 14], [134, 14], [120, 6], [106, 0]], 0.46, -0.003);
    facet(A, [[106, 0], [120, 6], [148, 0]], 0.3, 0.003);
    facet(A, [[120, 6], [134, 14], [168, 0], [148, 0]], 0.42, 0.001);
    for (const q of [[[56, 0], [76, -6], [100, 0], [122, -5], [142, 0]], [[84, -19], [76, -6], [66, -14]], [[96, -14], [100, 0]], [[134, -14], [122, -5]]]) trace(q.map(p => A.P(p[0], p[1])), WHITE, 0.5);
    for (const q of [[[56, 0], [78, 7], [106, 0], [120, 6], [148, 0]], [[84, 19], [78, 7]], [[96, 14], [106, 0]], [[134, 14], [120, 6]]]) trace(q.map(p => A.P(p[0], p[1])), ICE[7], 0.38);
    path([A.P(57, 0), A.P(165, 0)], ICE[6], 1);
    path([A.P(60, 1.4), A.P(150, 1.4)], ICE[2], 1);
    path([A.P(54, -9.4), A.P(66, -12.4), A.P(83, -17), A.P(96, -12.4), A.P(133, -12.4), A.P(163, -1)], ICE[8], 2);
    path([A.P(66, 12.6), A.P(84, 17), A.P(96, 12.4), A.P(133, 12.4), A.P(160, 2.4)], ICE[5], 1);
    trace([A.P(110, -11), A.P(126, -8)], WHITE, 0.8); trace([A.P(88, -12), A.P(93, -9)], WHITE, 0.8);
    solid(tube([A.P(14, 0), A.P(44, 0)], 6.5), SILVER, { line: LINES, spec: 0.3 });
    for (let u = 18; u < 42; u += 7) {
      solid(tube([A.P(u, -5.4), A.P(u + 3.4, 5.4)], 2.1), WRAP, { line: LINES });
    }
    const wing = s => [[46, 0], [44, 14 * s], [46, 25 * s], [53, 33 * s], [62, 33 * s], [63, 27 * s], [57, 26 * s]];
    for (const s of [-1, 1]) {
      const pts = spline(wing(s).map(p => A.P(p[0], p[1])));
      solid(tube(pts, pts.map((q, i) => 6.4 - 4 * i / (pts.length - 1))), SILVER, { line: LINES, spec: 0.4, shin: 14 });
      solid(tube([A.P(48, 8 * s), A.P(37, 19 * s), A.P(39, 25 * s)], [4, 2.6, 1.6]), SILVER.slice(0, 7), { line: LINES, spec: 0.3 });
      trace([A.P(47, 11 * s), A.P(48, 22 * s), A.P(54, 29 * s)], WHITE, 0.55);
    }
    solid(A.poly([[37, 0], [47, -12], [61, 0], [47, 12]]), SILVER, { r: 5, line: LINES, spec: 0.3 });
    const [gx, gy] = A.P(48, 0);
    solid(oval(gx, gy, 6.8, 6.8), ICE.slice(0, 7), { line: LINES, spec: 0.8, shin: 12, amb: 0.25, add: (x, y) => Math.max(0, (x - gx + y - gy) * 0.05) });
    px(gx - 3, gy - 3, WHITE); px(gx - 2, gy - 3, WHITE); px(gx - 3, gy - 2, WHITE);
    solid(tube([A.P(14, -7), A.P(14, 7)], 2.6), SILVER, { line: LINES, spec: 0.4 });
    solid(A.poly([[-3, 0], [6, -10], [14, 0], [6, 10]]), ICE.slice(1), { r: 6, line: LINE, spec: 0.7, shin: 10 });
    trace([A.P(0, 0), A.P(12, 0)], WHITE, 0.5); trace([A.P(6, -8), A.P(6, 8)], WHITE, 0.35);
    for (const v of [-7, 7]) solid(tube([A.P(13, v), A.P(6, v * 1.35)], [2.8, 1]), SILVER, { line: LINES });
  }
  function scene(t) {
    const bob = Math.round(2 * Math.sin(TAU * t / 48));
    const A = axis(27, 138, -Math.PI / 4);
    const L = lay("s", () => sword(A));
    blit(L, 0, bob);
    const center = (t * 4) % 192 + 20, hues = R("ff8ad0 ffc478 fff28a a2ffa8 8ae8ff c4a0ff");
    for (let i = 0; i < L.idx.length; i++) {
      const x = L.idx[i] % N, y = L.idx[i] / N | 0;
      const u = A.U(x, y), v = A.V(x, y), d = u - center + v * 0.6;
      if (u < 55 || Math.abs(v) > 19.5 || d < -15 || d >= 15) continue;
      const c = L.col[i];
      if ((c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) < 180) continue;
      T[(y + bob) * N + x] = mix(c, hues[Math.floor((d + 15) / 5)], 0.62 - Math.abs(d) * 0.022);
    }
    const star = (u, v, start, max) => {
      const [x, y] = A.P(u, v);
      spark(x, y + bob, tw(t, start, 14, max), rgb("#7ee0ff"), rgb("#1a3c8c"));
    };
    star(160, -2, 2, 8);
    star(84, -18, 18, 6);
    star(108, 16, 32, 5);
    star(8, -16, 40, 4);
    for (let i = 0; i < 5; i++) {
      const p = ((t + i * 19) % 48) / 48;
      const x = [44, 66, 132, 146, 104][i] + Math.sin(TAU * p + i * 2) * 3, y = [76, 44, 92, 52, 130][i] - p * 18;
      const r = Math.round(3 * Math.sin(Math.PI * p));
      spark(x, y, r, i % 2 ? rgb("#c4a0ff") : rgb("#7ee0ff"), rgb("#1a3c8c"));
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
return equip_crystal_sword_hi;
},
function(){
const equip_wooden_buckler_hi = (() => {
  // 小さな革盾　12fps・48コマ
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

  const WOOD = R("321408 4e240c 723810 985218 ba7028 d48e3c e8ac58 f6cc80 ffe8b0");
  const HIDE = R("2a0e08 45180c 642612 88381a a84c22 c2662e d8843e eaa45a f8c884");
  const BRASS = R("4a2606 764208 a6660e d09218 ecba28 ffdc4c fff08a fffbd4 ffffff");
  const LINE = rgb("#240e08");
  const CX = 82, CY = 82;

  function rivet(x, y, r) {
    dot(x + 1.2, y + 1.6, r + 0.4, mix(WOOD[0], INK, 0.3));
    solid(oval(x, y, r, r), BRASS, { line: LINE, spec: 0.5, shin: 12, amb: 0.22 });
    px(x - r * 0.4, y - r * 0.4, WHITE);
  }
  function shield() {
    const outer = oval(CX, CY, 66, 66), field = oval(CX, CY, 52, 52);
    solid(minus(outer, field), WOOD, {
      line: LINE, amb: 0.2, k: 0.72,
      normal: (x, y) => {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy) || 1;
        const e = clamp((r - 59.5) / 8.2, -0.94, 0.94) * 0.9, nz = Math.sqrt(1 - e * e);
        return [dx / r * e, dy / r * e, nz];
      },
      add: (x, y) => {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        const g = Math.sin(r * 1.55 + noise(a * 9, r * 0.12) * 5.5);
        const plank = Math.floor((a + Math.PI) / (TAU / 6) + 0.5) % 6;
        return (g > 0.7 ? -0.14 : g < -0.85 ? 0.07 : 0) + (noise(a * 22, r * 0.5) - 0.5) * 0.12 + (hash(plank, 7) - 0.5) * 0.13;
      }
    });
    for (let i = 0; i < 6; i++) {
      const a = (i + 0.5) * TAU / 6, c = Math.cos(a), s = Math.sin(a);
      seg(CX + c * 53, CY + s * 53, CX + c * 65, CY + s * 65, LINE, 1);
      trace([[CX + c * 53 - s * 1.5, CY + s * 53 + c * 1.5], [CX + c * 65 - s * 1.5, CY + s * 65 + c * 1.5]], WHITE, 0.3);
    }
    solid(field, HIDE, {
      line: LINE, amb: 0.2, k: 0.7, dith: 0.75,
      normal: (x, y) => {
        const u = (x - CX) / 72, v = (y - CY) / 72, z = Math.sqrt(Math.max(0.1, 1 - u * u - v * v));
        return [u, v, z];
      },
      add: (x, y) => {
        const r = Math.hypot(x - CX, y - CY);
        let k = (noise(x * 0.16, y * 0.16) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
        if (hash(x, y) > 0.95) k -= 0.1;
        if (r > 49 && x - CX + y - CY < 0) k -= (r - 49) * 0.09;
        if (r > 49 && x - CX + y - CY > 0) k += (r - 49) * 0.06;
        return k - 0.04;
      }
    });
    for (let r = 0; r < 2; r++) for (let a = 0; a < TAU; a += TAU / 42) {
      const q = 45.5 - r * 17, b = a + r * 0.07;
      if (r && Math.floor(a / (TAU / 42)) % 2) continue;
      const p1 = [CX + Math.cos(b) * q, CY + Math.sin(b) * q], p2 = [CX + Math.cos(b + 0.085) * q, CY + Math.sin(b + 0.085) * q];
      seg(p1[0] + 1, p1[1] + 1, p2[0] + 1, p2[1] + 1, mix(HIDE[0], INK, 0.3));
      seg(p1[0], p1[1], p2[0], p2[1], rgb(r ? "#d89850" : "#f8d490"));
    }
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6, c = Math.cos(a), s = Math.sin(a);
      trace([[CX + c * 29, CY + s * 29], [CX + c * 44, CY + s * 44]], LINE, 0.42);
      trace([[CX + c * 29 + 1, CY + s * 29 + 1], [CX + c * 44 + 1, CY + s * 44 + 1]], WHITE, 0.2);
    }
    for (const [p, k] of [[[[48, 62], [57, 55], [62, 54]], 1], [[[100, 112], [111, 104]], 1], [[[104, 56], [112, 66]], 1], [[[52, 104], [60, 108]], 1]]) {
      trace(p, WHITE, 0.3 * k); trace(p.map(q => [q[0], q[1] + 1]), LINE, 0.35);
    }
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + 0.02;
      rivet(CX + Math.cos(a) * 59.5, CY + Math.sin(a) * 59.5, 3);
    }
    dot(CX + 2.5, CY + 4, 27, mix(HIDE[0], INK, 0.25));
    solid(oval(CX, CY, 26, 26), BRASS, { line: LINE, r: 5, dome: true, spec: 0.3, amb: 0.24, k: 0.62 });
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + TAU / 16;
      rivet(CX + Math.cos(a) * 22.2, CY + Math.sin(a) * 22.2, 2);
    }
    for (let a = 0; a < TAU; a += 0.04) tint(CX + Math.cos(a) * 19, CY + Math.sin(a) * 19, a > 3.2 && a < 5.8 ? LINE : WHITE, 0.45);
    solid(oval(CX, CY, 18, 18), BRASS, {
      line: LINE, spec: 0.55, shin: 18, amb: 0.14, k: 0.68,
      add: (x, y, nx, ny) => (ny > 0.62 ? 0.24 : ny > 0.4 ? -0.08 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.06
    });
    curve([[CX - 11, CY - 3], [CX - 9, CY - 9], [CX - 3, CY - 12]], BRASS[7], 3);
    px(CX - 6, CY - 7, WHITE); px(CX - 7, CY - 7, WHITE); px(CX - 6, CY - 8, WHITE); px(CX - 7, CY - 8, WHITE);
  }
  function scene(t) {
    const bob = Math.round(2 * Math.sin(TAU * t / 48));
    const L = lay("s", shield);
    blit(L, 0, bob);
    if (t >= 8 && t < 32) shine(L, 20 + (t - 8) * 11, 20, 0.6, 0, bob);
    const a = -2.3 + 1.1 * Math.sin(TAU * t / 48 * 2);
    const gx = Math.round(CX + Math.cos(a) * 13), gy = Math.round(CY + Math.sin(a) * 13) + bob;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4) tint(gx + x, gy + y, WHITE, x * x + y * y <= 1 ? 0.95 : 0.6);
    spark(CX - 9, CY - 9 + bob, tw(t, 16, 16, 9), rgb("#ffdc4c"), rgb("#8a4a08"));
    spark(CX + 42, CY - 42 + bob, tw(t, 34, 12, 5), rgb("#ffdc4c"), rgb("#8a4a08"));
    spark(CX - 56, CY + 52 + bob, tw(t, 0, 12, 4), rgb("#ffdc4c"), rgb("#8a4a08"));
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
return equip_wooden_buckler_hi;
},
function(){
const equip_magic_shield_hi = (() => {
  // 蒼光の魔法盾　12fps・48コマ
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

  const SILVER = R("262a4e 464e76 6a74a0 929cc0 b8c2da dae2f2 f4f8ff ffffff");
  const AZURE = R("081458 0e248a 1440b4 1a62d4 248ae8 3cb4f6 6cd8ff aaf0ff e4fcff");
  const GEM = R("081c6a 1038a8 1c68d8 34a4f4 78dcff d4fbff");
  const LINE = rgb("#14163a");
  const CX = 82, CY = 77;
  const S = p => [82 + (p[0] - 82) * 0.9, 80 + (p[1] - 81) * 0.9];
  let OUT = spline([[22, 21], [52, 17], [82, 14], [112, 17], [142, 21]], false, 5).concat(spline([[142, 21], [144, 55], [138, 90], [123, 119], [103, 140], [82, 153]], false, 5), spline([[82, 153], [61, 140], [41, 119], [26, 90], [20, 55], [22, 21]], false, 5));
  let IN = spline([[35, 33], [58, 29], [82, 28], [106, 29], [129, 33]], false, 5).concat(spline([[129, 33], [130, 57], [125, 85], [113, 108], [98, 125], [82, 136]], false, 5), spline([[82, 136], [66, 125], [51, 108], [39, 85], [34, 57], [35, 33]], false, 5));
  OUT = OUT.map(S); IN = IN.map(S);
  let field = null;

  function gem(gx, gy, rx, ry) {
    const [x, y] = S([gx, gy]);
    solid(oval(x, y, rx + 2.6, ry + 2.6), SILVER, { line: LINE, spec: 0.4 });
    solid(oval(x, y, rx, ry), GEM, { line: LINE, spec: 0.9, shin: 12, amb: 0.2, add: (a, b) => clamp((a - x + b - y) / (rx + ry), 0, 1) * 0.4 });
    px(x - rx * 0.45, y - ry * 0.45, WHITE); px(x - rx * 0.45 + 1, y - ry * 0.45, WHITE); px(x - rx * 0.45, y - ry * 0.45 + 1, WHITE);
  }
  function frame() {
    solid(minus(poly(OUT), poly(IN)), SILVER, {
      r: 6, line: LINE, amb: 0.3, k: 0.62, spec: 0.3, shin: 14,
      add: (x, y) => (noise((x + y) * 0.08, (x - y) * 0.5) - 0.5) * 0.14 + (82 - x) / 900
    });
    for (const s of [-1, 1]) {
      const M = p => S([82 + s * (p[0] - 82), p[1]]);
      for (const q of [
        [[30, 40], [29, 52], [31, 62], [34, 63], [34, 58], [31, 58]],
        [[31, 68], [34, 82], [40, 95], [44, 95], [43, 90], [39, 91]],
        [[45, 103], [53, 116], [62, 126], [66, 123], [62, 120], [60, 123]],
        [[40, 26], [50, 24], [60, 23], [62, 26], [58, 27], [57, 24]]
      ]) {
        const p = spline(q.map(M));
        trace(p, LINE, 0.55);
        trace(p.map(v => [v[0], v[1] + 1]), WHITE, 0.7);
      }
      for (const v of [[28, 46], [30, 75], [37, 90], [48, 110], [57, 122], [70, 134], [45, 23], [68, 21]]) {
        const [x, y] = M(v);
        dot(x, y, 1.3, SILVER[1]); px(x - 1, y - 1, WHITE);
      }
    }
    gem(29, 28, 5, 5);
    gem(135, 28, 5, 5);
    solid(poly([[68, 16], [74, 14], [78, 6], [82, 3], [86, 6], [90, 14], [96, 16], [90, 28], [82, 34], [74, 28]].map(S)), SILVER, { r: 5, line: LINE, spec: 0.4 });
    trace([[72, 18], [76, 27], [82, 31]].map(S), WHITE, 0.6); trace([[92, 18], [88, 27]].map(S), LINE, 0.4);
    gem(82, 20, 6, 7);
    solid(poly([[72, 140], [82, 133], [92, 140], [88, 149], [82, 159], [76, 149]].map(S)), SILVER, { r: 5, line: LINE, spec: 0.4 });
    gem(82, 143, 3.6, 4.6);
  }
  function prepare() {
    const inner = poly(IN), list = [];
    for (let y = 28; y < 136; y++) {
      for (let x = 36; x < 129; x++) {
        if (!inner.has(x, y)) continue;
        const d = Math.hypot(x - CX, y - CY);
        let v = 0.5 - d / 190 + (82 - x + 72 - y) / 520;
        const q = y / 9, r = x / 10.4 + (Math.floor(q) & 1) * 0.5;
        const fx = Math.abs(r - Math.floor(r) - 0.5), fy = q - Math.floor(q);
        const hex = fx > 0.43 ? 1 : fy < 0.12 + fx * 0.22 ? 1 : 0;
        if (hex) v += 0.1;
        const edge = !inner.has(x - 4, y - 4) ? -0.18 : !inner.has(x + 3, y + 3) ? 0.17 : 0;
        const gloss = x + y - 96;
        if (gloss >= 0 && gloss < 9) v += 0.14;
        else if (gloss >= 13 && gloss < 17) v += 0.1;
        list.push([x, y, d, v + edge, hex]);
      }
    }
    return list;
  }
  function star4(r, w, c, line) {
    const p = [];
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 - TAU / 4, q = i % 2 ? w : i % 4 === 0 ? r : r * 0.72;
      p.push([CX + Math.cos(a) * q, CY + Math.sin(a) * q]);
    }
    fill(poly(p), c, line);
  }
  function scene(t) {
    const bob = Math.round(2 * Math.sin(TAU * t / 48));
    if (!field) field = prepare();
    const sx = Math.cos(TAU * t / 48) * 2.2, sy = Math.sin(TAU * t / 48) * 2.2;
    for (const [x, y, d, base, hex] of field) {
      let v = base + (noise(x * 0.09 + sx, y * 0.09 + sy) - 0.5) * 0.24;
      const w = ((d - t * 1.5) % 36 + 36) % 36;
      if (w < 3) v += hex ? 0.36 : 0.24;
      else if (w < 6) v += hex ? 0.18 : 0.1;
      else if (w > 33) v += 0.08;
      T[(y + bob) * N + x] = tone(AZURE, v, x, y, 0.85);
    }
    const L = lay("f", frame);
    const pulse = Math.round(2 * Math.sin(TAU * t / 24));
    const ry = CY + bob;
    for (let a = 0; a < TAU; a += 0.02) {
      const c = Math.cos(a), s = Math.sin(a);
      tint(CX + c * 29, ry + s * 29, AZURE[8], 0.55);
      tint(CX + c * 33, ry + s * 33, AZURE[8], (Math.floor((a + t * TAU / 96) / (TAU / 16)) & 1) ? 0.6 : 0.1);
    }
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + t * TAU / 96, x = CX + Math.cos(a) * 29, y = ry + Math.sin(a) * 29;
      dot(x, y, 2.4, AZURE[7]); px(x, y, WHITE);
    }
    T = fb;
    const oy = CY;
    const shift = bob;
    const draw = (r, w, c, line) => {
      const p = [];
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 - TAU / 4, q = i % 2 ? w : i % 4 === 0 ? r : r * 0.74;
        p.push([CX + Math.cos(a) * q, oy + shift + Math.sin(a) * q]);
      }
      fill(poly(p), c, line);
    };
    draw(27 + pulse, 7, AZURE[7], AZURE[1]);
    draw(19 + pulse, 4.5, AZURE[8], 0);
    dot(CX, ry, 6 + pulse * 0.5, AZURE[8]);
    dot(CX, ry, 3.5, WHITE);
    blit(L, 0, bob);
    spark(41, 32 + bob, tw(t, 6, 14, 7), AZURE[6], rgb("#1a2a78"));
    spark(128, 108 + bob, tw(t, 24, 14, 6), AZURE[6], rgb("#1a2a78"));
    spark(146, 68 + bob, tw(t, 36, 12, 5), AZURE[6], rgb("#1a2a78"));
    spark(18, 96 + bob, tw(t, 16, 12, 5), AZURE[6], rgb("#1a2a78"));
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const x = [48, 112, 62, 102][i] + Math.sin(TAU * p * 2 + i) * 3, y = 116 - p * 70 + bob;
      if (p > 0.08 && p < 0.92) { px(x, y, WHITE); px(x - 1, y, AZURE[7]); px(x + 1, y, AZURE[7]); px(x, y - 1, AZURE[7]); px(x, y + 1, AZURE[7]); }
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
return equip_magic_shield_hi;
},
function(){
const equip_steel_spear_hi = (() => {
  // 鋼の騎士槍　12fps・48コマ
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

  const STEEL = R("20264a 3a4468 5a668c 808cae a8b4d0 ccd6ea ebf1fc ffffff");
  const SHAFT = R("1c0e10 30181a 4a2624 683830 864c3a a46848 c2885c");
  const BLUE = R("081250 101e7a 1a34a8 2654d0 3a7cea 60a8fa 9cd2ff d8f0ff");
  const GOLD = R("4a2a06 7a4c0a ac7612 d8a41e f6cc38 ffea74 fff8c8");
  const LINE = rgb("#14142c"), LINEB = rgb("#06103c");

  function spear(A) {
    const U = A.U, V = A.V;
    solid(tube([A.P(10, 0), A.P(122, 0)], 5), SHAFT, {
      line: LINE,
      add: (x, y) => (Math.sin(V(x, y) * 2.1 + noise(U(x, y) * 0.08, V(x, y) * 0.5) * 5) > 0.72 ? -0.15 : 0)
    });
    solid(A.poly([[-2, 0], [7, -6.5], [15, -7], [15, 7], [7, 6.5]]), STEEL, { r: 5, line: LINE, spec: 0.3 });
    trace([A.P(3, -1), A.P(14, -3)], WHITE, 0.6);
    for (const u of [17, 73, 97]) {
      solid(A.poly([[u, -7], [u + 5, -7], [u + 5, 7], [u, 7]]), STEEL, { r: 4, line: LINE, spec: 0.35 });
      trace([A.P(u + 2.5, -5), A.P(u + 2.5, 5)], LINE, 0.3);
    }
    solid(tube([A.P(33, 0), A.P(66, 0)], 6.2), BLUE.slice(0, 6), { line: LINE });
    for (let u = 36; u < 66; u += 5.5) {
      trace([A.P(u, -6), A.P(u + 4, 6)], LINEB, 0.65);
      trace([A.P(u + 1.8, -5), A.P(u + 4.6, 3)], WHITE, 0.24);
    }
    for (const u of [31, 66]) solid(A.poly([[u, -7.6], [u + 3.4, -7.6], [u + 3.4, 7.6], [u, 7.6]]), GOLD, { r: 3, line: LINE, spec: 0.4 });
    solid(A.poly([[110, -6.5], [119, -9], [136, -8], [139, 0], [136, 8], [119, 9], [110, 6.5]]), STEEL, { r: 7, line: LINE, spec: 0.35, amb: 0.24 });
    for (const s of [-1, 1]) {
      solid(A.poly([[128, 6 * s], [127, 16 * s], [122, 23 * s], [131, 20 * s], [138, 13 * s], [139, 5 * s]]), STEEL, { r: 5, line: LINE, spec: 0.3, amb: 0.3 });
      trace([A.P(131, 9 * s), A.P(127, 19 * s)], WHITE, 0.55);
    }
    for (const u of [116, 122]) { trace([A.P(u, -8), A.P(u, 8)], LINE, 0.5); trace([A.P(u + 1.6, -7), A.P(u + 1.6, 6)], WHITE, 0.45); }
    const head = A.poly([[137, -6], [143, -13], [149, -17.5], [157, -16], [168, -9], [181, 0], [168, 9], [157, 16], [149, 17.5], [143, 13], [137, 6]]);
    fill(head, (x, y) => {
      const u = U(x, y), v = V(x, y);
      const half = u < 150 ? 6 + (u - 137) * 0.9 : 17.5 * Math.max(0, (181 - u) / 31);
      let k = v < 0 ? 0.7 : 0.42;
      if (Math.abs(v) > half - 3.6) k = v < 0 ? 0.9 : 0.57;
      if (Math.abs(v) < 3.4) k = v < 0 ? 0.95 : 0.24;
      if (v >= 3.4 && v < 5) k = 0.56;
      k += (noise(u * 0.06, v * 0.7) - 0.5) * 0.12 + Math.max(0, 1 - Math.abs(u - 158 - v * 0.5) / 7) * 0.16;
      return tone(STEEL, k, x, y, 0.75);
    }, LINE);
    path([A.P(141, 0), A.P(178, 0)], WHITE, 1);
    solid(oval(...A.P(130, 0), 4.6, 4.6), BLUE, { line: LINE, spec: 0.7, shin: 12 });
    px(...A.P(131, -1.6), WHITE);
  }
  function tassel(sway) {
    const A = axis(20, 145, -Math.PI / 4);
    const [ax, ay] = A.P(108, 6);
    const ends = [[-19, 30], [-12, 40], [-3, 46], [7, 48], [16, 43], [23, 36], [29, 27]];
    const order = [0, 6, 1, 5, 2, 4, 3];
    for (const i of order) {
      const [ex, ey] = ends[i], s = sway * (0.6 + (i % 3) * 0.25);
      const pts = spline([[ax, ay], [ax + ex * 0.25 + 3, ay + ey * 0.28], [ax + ex * 0.65 + s * 0.6, ay + ey * 0.64], [ax + ex + s * 1.6, ay + ey]]);
      const ramp = i === 0 || i === 6 ? BLUE.slice(0, 5) : i % 2 ? BLUE.slice(1, 7) : BLUE;
      solid(tube(pts, pts.map((q, k) => { const f = k / (pts.length - 1); return f < 0.8 ? 2.6 + f * 3.2 : 5.2 - (f - 0.8) * 21; })), ramp, { line: LINEB });
      trace(pts.slice(5, pts.length - 4).map(p => [p[0] - 1, p[1]]), WHITE, 0.34);
      trace(pts.slice(8).map(p => [p[0] + 2, p[1]]), LINEB, 0.3);
    }
    solid(oval(ax + 1, ay + 5, 9, 7, 0.4), BLUE, { line: LINEB, spec: 0.25 });
    solid(tube([[ax - 7, ay + 8], [ax + 1, ay + 12], [ax + 10, ay + 9]], 2.8), GOLD, { line: LINEB, spec: 0.3 });
    solid(oval(ax, ay, 4, 4), GOLD, { line: LINEB, spec: 0.4 });
  }
  function scene(t) {
    const bob = Math.round(1.6 * Math.sin(TAU * t / 48));
    const A = axis(20, 145, -Math.PI / 4);
    const L = lay("s", () => spear(A));
    blit(L, 0, bob);
    const sway = Math.round(4 * Math.sin(TAU * t / 24) + Math.sin(TAU * t / 16));
    blit(lay("t" + sway, () => tassel(sway)), 0, bob);
    if (t >= 6 && t < 24) shine(L, -150 + (t - 6) * 11, 14, 0.8, 0, bob, -1);
    const [tx, ty] = A.P(176, 0);
    spark(tx - 1, ty + 1 + bob, tw(t, 20, 16, 9), rgb("#a8d4ff"), rgb("#1c2c78"));
    const [gx, gy] = A.P(152, -19);
    spark(gx, gy + bob, tw(t, 40, 12, 5), rgb("#a8d4ff"), rgb("#1c2c78"));
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48;
      const y = 92 + i * 18 - p * 12 + bob, x = 112 + i * 8 + p * 24;
      spark(x, y, Math.round(3 * Math.sin(Math.PI * p)), rgb("#60a8fa"), rgb("#1c2c78"));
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
return equip_steel_spear_hi;
}
]);
