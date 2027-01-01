window.pixelBatch("8821-iso",[
function(){
const drink_cold_brew_bottle_iso = (() => {
  // 水出しコーヒーのスリムなガラスボトル　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.84, OX = 40, OY = 65;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.5, sh = [52, 18, 58], hi = [255, 248, 224]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.46), abgr(b), mix(hi, 0.24), mix(hi, 0.55)];
  }
  const coolRamp = (h, d = 0.42) => ramp(h, d, [66, 78, 118], [255, 255, 255]);
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  let prims = [], over = [], nid = 0, gid = 0, strong = false;
  function scr(p) {
    return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.h = strong; prims.push(o); }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip });
    },
    line(p, q, c, tol = 4, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    star(p, r, c = hex("#e8f8ff")) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 2, 1, 0][u], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;

  function hit(p, X0, Y0) {
    hin = false;
    let s;
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] + q[1] + q[2], v = (q[3] - q[0] * X0 - q[1] * Y0) / den;
        if (den > 0 && v < s) { if (v < sa) return false; s = v; cut = true; }
      }
      if (cut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true;
      } else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.14;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function render(t) {
    prims = []; over = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const glass = coolRamp("#cfe8f8", 0.36);
  const glassBase = coolRamp("#a6cde6", 0.42);
  const glassGlint = flat("#f5fcff");
  const coffee = ramp("#4a2518", 0.52, [34, 14, 28], [186, 114, 72]);
  const coffeeTop = ramp("#6d3820", 0.42, [40, 18, 30], [228, 152, 92]);
  const paper = ramp("#f6efe4", 0.28, [108, 92, 98], [255, 255, 250]);
  const trim = ramp("#bfa17c", 0.34);
  const bean = ramp("#64341e", 0.48);
  const beanLine = flat("#2c1512");
  const cap = ramp("#3b3546", 0.56, [24, 16, 32], [138, 130, 158]);
  const capRib = ramp("#2c2635", 0.52, [20, 12, 26], [108, 100, 128]);

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const tiltX = Math.sin(phase) * 0.08 + Math.sin(phase * 2) * 0.025;
    const tiltY = Math.cos(phase) * 0.06;
    const sheenPos = -22 + ((t + 4) % N) / N * 64;
    const R = 12.6;

    // 1. Thick clear glass base foot
    S.grp(() => {
      S.cyl(0, 0, 0, 4.4, R - 0.7, R, glassBase, (x, y, z) => {
        if (z < 1.5) return glassBase;
        if (x < -2 && y > 3 && z > 2.2) return glassGlint;
        return glass;
      });
    });

    // 2. Main slim body with dark cold brew coffee, crisp paper label, swaying meniscus
    const labelPat = (x, y, z, nz) => {
      if (nz > 0.5) return glass;
      const waveZ = 37.8 + tiltX * x + tiltY * y;
      const u = x - y;
      const shine = Math.abs(u - sheenPos) < 1.8;
      // Wrap label cleanly across front-facing half (z=12..29)
      if (z >= 12.4 && z <= 28.6) {
        if (z < 13.5 || z > 27.5) return trim;
        // Centered minimalist coffee bean emblem facing camera (direction +1,+1)
        const dA = (x - y) * 0.707;
        const dz = z - 20.5;
        if (x + y > 4 && (dA / 3.4) ** 2 + (dz / 4.6) ** 2 < 1.0) {
          if (Math.abs(dA - dz * 0.22 + Math.sin(dz * 0.55) * 0.32) < 0.52) return beanLine;
          return bean;
        }
        return paper;
      }
      if (z > waveZ + 0.9) return shine ? glassGlint : glass;
      if (z > waveZ - 0.7) return coffeeTop;
      if (shine && u < 11) return coffeeTop;
      if (y - x > 11 && z < 36 && z > 6) return coffeeTop;
      return coffee;
    };

    S.cyl(0, 0, 4.2, 40.5, R, R, coffee, labelPat);

    // 3. Liquid swaying meniscus dome visible inside clear upper wall
    S.grp(() => {
      S.cyl(0, 0, 37.0, 41.8, R - 1.3, R - 1.3, glass, (x, y, z) => {
        const waveZ = 38.4 + tiltX * x + tiltY * y;
        if (z > waveZ) return null;
        return z > waveZ - 1.3 ? coffeeTop : coffee;
      });
    });

    // 4. Slimmer rounded clear glass shoulder tapering smoothly up to the tall neck
    S.grp(() => {
      S.cyl(0, 0, 40.2, 46.2, R, 9.8, glass, (x, y, z) => {
        const u = x - y;
        return Math.abs(u - sheenPos * 0.7) < 1.7 ? glassGlint : glass;
      });
      S.cyl(0, 0, 46.0, 50.2, 9.8, 6.8, glass, (x, y, z) => {
        const u = x - y;
        return Math.abs(u - sheenPos * 0.45) < 1.4 ? glassGlint : glass;
      });
      S.cyl(0, 0, 50.0, 54.4, 6.8, 6.8, glass);
      S.cyl(0, 0, 53.6, 55.2, 7.8, 7.8, glassBase);
    });

    // 5. Matte black ribbed screw cap
    S.ln(() => {
      S.cyl(0, 0, 55.2, 62.8, 7.8, 7.6, cap, (x, y, z, nz) => {
        if (nz > 0.6) return cap;
        if (z < 56.4) return capRib;
        const a = Math.atan2(y, x);
        return Math.sin(a * 16) > 0.25 ? cap : capRib;
      });
    });

    // Crisp left-front vertical glass specular highlights
    S.line([-7.2, 10.6, 6.5], [-7.2, 10.6, 11.6], WHITE, 14, 1);
    S.line([-7.2, 10.6, 29.6], [-7.2, 10.6, 39.2], WHITE, 14, 1);
    S.line([-6.0, 9.2, 40.8], [-3.6, 5.6, 48.0], WHITE, 14, 1);
    S.line([8.8, 8.8, 30.2], [8.8, 8.8, 37.2], hex("#dff4ff"), 12, 1);

    // Subtle sparkle twinkles on glass shoulder and base
    S.tw(t, 6, [-9, 10, 42], hex("#d8f6ff"));
    S.tw(t, 28, [7, 11, 33], hex("#ffe4a8"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_cold_brew_bottle_iso;
},
function(){
const drink_iced_tea_lemon_iso = (() => {
  // アイスレモンティー（氷・輪切りレモン・ミント葉）　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.89, OX = 39, OY = 63;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.48, sh = [52, 18, 58], hi = [255, 248, 224]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.25), mix(hi, 0.56)];
  }
  const coolRamp = (h, d = 0.4) => ramp(h, d, [66, 86, 128], [255, 255, 255]);
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    line(p, q, c, tol = 4, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol = 4) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, 1); },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 2, 1, 0][u], c); }
  };

  const LX = -0.3, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const glass = coolRamp("#cfe8f8", 0.34);
  const teaDeep = ramp("#b85318", 0.45, [62, 18, 30], [255, 206, 102]);
  const tea = ramp("#df8220", 0.38, [88, 28, 24], [255, 232, 132]);
  const teaHi = ramp("#f7ba3c", 0.25, [148, 72, 22], [255, 250, 196]);
  const ice = coolRamp("#e2f6ff", 0.28);
  const iceTint = ramp("#ffd996", 0.25, [140, 82, 42], [255, 252, 236]);
  const rind = ramp("#f6ca1e", 0.38, [120, 74, 18], [255, 250, 178]);
  const pith = ramp("#fff7dc", 0.22, [160, 140, 120], [255, 255, 250]);
  const pulp = ramp("#ffe14e", 0.28, [168, 108, 20], [255, 254, 196]);
  const mint = ramp("#40ad56", 0.45, [22, 62, 44], [184, 246, 152]);
  const mintVein = flat("#9af094");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob1 = Math.sin(ph) * 1.1;
    const bob2 = Math.cos(ph + 1.1) * 1.0;
    const sway = Math.sin(ph) * 0.06;

    // 1. Thick clear glass base
    S.cyl(0, 0, 0, 4.8, 13.5, 14.2, glass, (x, y, z) => (z < 1.5 ? glass : (x < -2 && y > 3 ? flat("#f2fcff") : glass)));

    // 2. Main amber iced tea body inside flared glass
    S.cyl(0, 0, 4.8, 42.5, 13.8, 17.6, tea, (x, y, z, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x, y);
        const shimmer = Math.sin(ph * 2 + x * 0.25 - y * 0.2) > 0.35;
        return d > 15.2 ? teaHi : (shimmer ? teaHi : tea);
      }
      // Subtle amber refraction showing translucent cubes inside glass + soft bottom depth
      const r = Math.hypot(x, y);
      const dth = (((Math.floor(x) + Math.floor(z)) & 1) === 0);
      if (z < 10.5 || (z < 13.5 && dth)) return teaDeep;
      if (z > 37.5) return teaHi;
      const inCube1 = Math.abs(x + 3.2) < 4.5 && Math.abs(y - 7.8) < 5.5 && Math.abs(z - (21.5 + bob1 * 0.5)) < 4.5;
      const inCube2 = Math.abs(x - 6.0) < 4.5 && Math.abs(y - 7.5) < 5.5 && Math.abs(z - (31.5 + bob2 * 0.5)) < 4.5;
      const inCube3 = Math.abs(x - 1.5) < 4.0 && Math.abs(y - 10.0) < 5.0 && Math.abs(z - (14.5 - bob1 * 0.3)) < 3.5;
      if (inCube1 || inCube2 || inCube3) return iceTint;
      return r > 14 && (x - y) < -6 ? teaHi : tea;
    });

    // 3. Floating crystal ice cubes poking gracefully out of top meniscus
    S.ln(() => {
      S.rot(mul(Rz(0.45 + sway), Rx(0.18)), [-4, 4, 42 + bob1]);
      S.box(-4, 4, 42 + bob1, 5.2, 5.0, 4.4, ice, (x, y, z, nz) => (nz > 0.4 || Math.abs(x + 4) > 3.9 ? ice : iceTint));
      S.end();

      S.rot(mul(Rz(-0.55 - sway * 0.8), Ry(0.22)), [-5, -5, 43.2 + bob2]);
      S.box(-5, -5, 43.2 + bob2, 4.8, 4.8, 4.2, ice);
      S.end();

      S.rot(mul(Rz(0.25), Rx(-0.15)), [5, 5, 41.2 - bob1 * 0.7]);
      S.box(5, 5, 41.2 - bob1 * 0.7, 4.6, 4.2, 3.8, ice);
      S.end();
    });

    // 4. Juicy sliced lemon wheel tilted cheerfully on the right side
    S.ln(() => {
      const lBob = Math.sin(ph + 0.8) * 0.9;
      S.rot(mul(Rz(-0.35), Ry(0.75 + sway * 0.7)), [10, -4, 46 + lBob]);
      S.cyl(10, -4, 44.5 + lBob, 47.4 + lBob, 11.4, 11.4, rind, (x, y, z, nz) => {
        if (Math.abs(nz) < 0.4) return rind;
        const dx = x - 10, dy = y + 4, d = Math.hypot(dx, dy);
        if (d > 9.4) return rind;
        if (d > 7.9 || d < 1.3) return pith;
        const a = Math.atan2(dy, dx);
        const seg = Math.abs(Math.sin(a * 4));
        return seg < 0.16 ? pith : pulp;
      });
      S.end();
    });

    // 5. Two bright green mint leaves tucked behind/left of the lemon
    S.ln(() => {
      const mSway = Math.sin(ph + 0.4) * 0.1;
      S.rot(mul(Rz(-0.4 + mSway), Rx(-0.45)), [-8, -9, 49]);
      S.ell(-8, -9, 49, 7.6, 4.2, 1.3, mint, (x, y, z) => (Math.abs(y + 9) < 0.65 && Math.abs(x + 8) < 6.4 ? mintVein : mint));
      S.end();
      S.rot(mul(Rz(0.35 - mSway), Ry(-0.5)), [-1, -11, 51]);
      S.ell(-1, -11, 51, 6.2, 3.6, 1.2, mint, (x, y, z) => (Math.abs(y + 11) < 0.6 && Math.abs(x + 1) < 5.0 ? mintVein : mint));
      S.end();
    });

    // 6. Clear flared glass upper rim arc & crisp specular vertical streaks
    const rimPts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      rimPts.push([Math.cos(a) * 18.2, Math.sin(a) * 18.2, 47.0]);
    }
    S.path(rimPts, hex("#8ab8d8"), 4);
    S.line([-12.6, 12.6, 42.5], [-12.6, 12.6, 47.0], hex("#8ab8d8"), 16, 1);
    S.line([12.6, -12.6, 42.5], [12.6, -12.6, 47.0], hex("#8ab8d8"), 16, 1);
    S.line([-9.5, 13.0, 7.5], [-11.5, 14.4, 41.0], WHITE, 14, 1);
    S.line([12.5, 9.2, 9.5], [14.2, 10.6, 38.0], hex("#fff2c8"), 12, 1);

    // 7. Sparkling amber light twinkles
    S.tw(t, 4, [-12, 9, 34], hex("#fff0a8"));
    S.tw(t, 22, [9, 10, 23], hex("#ffe48c"));
    S.tw(t, 36, [11, -5, 55], hex("#fff8c8"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_tea_lemon_iso;
},
function(){
const drink_pink_lemonade_iso = (() => {
  // ピンクレモネード（氷・レモン・ベリー・炭酸泡）　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.96, OX = 39, OY = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.46, sh = [68, 22, 62], hi = [255, 248, 242]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.46), abgr(b), mix(hi, 0.25), mix(hi, 0.56)];
  }
  const coolRamp = (h, d = 0.4) => ramp(h, d, [72, 82, 124], [255, 255, 255]);
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    line(p, q, c, tol = 4, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol = 4) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, 1); },
    bubble(p, big, tol = 18) {
      const [x, y, z] = scr(p);
      over.push(() => {
        if (!free(x, y, z + tol)) return;
        put(x, y, WHITE);
        if (big) { put(x + 1, y, hex("#ffe4f0")); put(x, y + 1, hex("#ffcadc")); }
      });
    },
    star(p, r, c = hex("#ffdfe8")) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 2, 1, 0][u], c); }
  };

  const LX = -0.3, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const glass = coolRamp("#cfe6f8", 0.36);
  const pinkDeep = ramp("#d94c7a", 0.44, [82, 22, 58], [255, 200, 222]);
  const pink = ramp("#f57ca4", 0.34, [118, 36, 72], [255, 228, 240]);
  const pinkTop = ramp("#ffb2cb", 0.24, [160, 74, 108], [255, 248, 252]);
  const ice = coolRamp("#e8f7ff", 0.26);
  const icePink = ramp("#ffdbe8", 0.22, [152, 82, 114], [255, 252, 255]);
  const berry = ramp("#d01f48", 0.48, [64, 12, 34], [255, 132, 158]);
  const berryHi = ramp("#ef3c64", 0.35, [86, 18, 42], [255, 184, 198]);
  const rind = ramp("#f8cf28", 0.36, [120, 76, 18], [255, 250, 182]);
  const pith = ramp("#fff7df", 0.2, [164, 146, 130], [255, 255, 252]);
  const pulp = ramp("#ffe456", 0.28, [168, 110, 22], [255, 254, 198]);

  const bubs = [
    [-7, 8, 0.0, 1], [3, 10, 0.22, 0], [8, 7, 0.45, 1],
    [-2, 12, 0.65, 0], [-10, 5, 0.82, 0], [6, 11, 0.33, 0],
    [-4, 11, 0.14, 1], [10, 4, 0.58, 0], [0, 13, 0.77, 1],
    [-6, 12, 0.48, 0]
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 0.9;

    // 1. Footed cafe glass pedestal base & thick stem
    S.grp(() => {
      S.cyl(0, 0, 0, 3.0, 15.2, 12.0, glass);
      S.cyl(0, 0, 2.8, 5.2, 12.0, 7.6, glass);
      S.cyl(0, 0, 5.0, 10.6, 6.8, 6.8, glass);
      S.cyl(0, 0, 10.2, 13.0, 6.8, 13.5, glass);
    });

    // 2. Pink lemonade goblet body with rosy bottom-to-top gradient & subtle ice refraction
    S.cyl(0, 0, 13.0, 42.5, 14.2, 17.6, pink, (x, y, z, nz) => {
      if (nz > 0.5) return pinkTop;
      const dth = (((Math.floor(x) + Math.floor(z)) & 1) === 0);
      if (z < 18.0 || (z < 20.5 && dth)) return pinkDeep;
      if (z > 37.5 || (z > 35.5 && dth)) return pinkTop;
      const inCube1 = Math.abs(x + 4) < 4.5 && Math.abs(y - 8) < 5.0 && Math.abs(z - (26.5 + bob * 0.5)) < 4.6;
      const inCube2 = Math.abs(x - 5.5) < 4.4 && Math.abs(y - 8) < 5.0 && Math.abs(z - (33.5 - bob * 0.4)) < 4.4;
      if (inCube1 || inCube2) return icePink;
      return pink;
    });

    // 3. Floating translucent ice cubes
    S.ln(() => {
      S.rot(mul(Rz(0.35), Rx(0.14)), [-4.5, 4.0, 42.8 + bob]);
      S.box(-4.5, 4.0, 42.8 + bob, 4.5, 4.5, 3.6, ice);
      S.end();
      S.rot(mul(Rz(-0.4), Ry(0.18)), [4.0, 6.2, 41.8 - bob * 0.7]);
      S.box(4.0, 6.2, 41.8 - bob * 0.7, 4.0, 4.0, 3.4, ice);
      S.end();
    });

    // 4. Glossy red berries perched visibly on the top surface
    S.ln(() => {
      const bOffsets = [
        [-1.0, -3.5, 45.2, 3.6, 0],
        [4.5, 0.2, 44.8, 3.2, 1.3],
        [-6.8, -1.0, 44.6, 3.0, 2.2],
        [0.8, 3.8, 44.4, 2.9, 3.1]
      ];
      for (const [bx, by, bz, br, s] of bOffsets) {
        S.ball([bx, by, bz + Math.sin(ph + s) * 0.5], br, s < 2 ? berryHi : berry);
      }
    });

    // 5. Lemon wheel perched on the back-right rim
    S.ln(() => {
      S.rot(mul(Rz(-0.5), Ry(0.8)), [10.5, -6.5, 47.2]);
      S.cyl(10.5, -6.5, 45.8, 48.6, 11.2, 11.2, rind, (x, y, z, nz) => {
        if (Math.abs(nz) < 0.4) return rind;
        const dx = x - 10.5, dy = y + 6.5, d = Math.hypot(dx, dy);
        if (d > 9.2) return rind;
        if (d > 7.7 || d < 1.3) return pith;
        return Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) < 0.16 ? pith : pulp;
      });
      S.end();
    });

    // 6. Upper clear rim arc & vertical glass highlight streaks
    const rimPts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      rimPts.push([Math.cos(a) * 18.0, Math.sin(a) * 18.0, 46.2]);
    }
    S.path(rimPts, hex("#8ab8d8"), 4);
    S.line([-12.5, 12.5, 42.5], [-12.5, 12.5, 46.2], hex("#8ab8d8"), 16, 1);
    S.line([12.5, -12.5, 42.5], [12.5, -12.5, 46.2], hex("#8ab8d8"), 16, 1);
    S.line([-9.5, 12.2, 15.0], [-11.0, 13.8, 41.0], WHITE, 14, 1);

    // 7. Rising fizzy carbonation bubbles along front liquid wall
    for (const [bx, by, off, big] of bubs) {
      const u = ((t / N) * 2 + off) % 1;
      const bz = 14.5 + u * 27.5;
      const rr = 14.2 + ((bz - 13) / 29.5) * 3.4;
      const d = Math.hypot(bx, by) || 1;
      const wx = bx / d * (rr - 0.1) + Math.sin(u * Math.PI * 4 + off * 10) * 0.9;
      const wy = by / d * (rr - 0.1);
      S.bubble([wx, wy, bz], big && u > 0.25, 22);
    }

    // 8. Popping fizz sparkle at rim
    S.tw(t, 8, [-6, 10, 46], hex("#ffe6f0"));
    S.tw(t, 30, [9, -2, 54], hex("#fff6c4"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_pink_lemonade_iso;
},
function(){
const drink_peach_juice_iso = (() => {
  // ピーチジュース（白桃くし切り・白ストロー・水滴）　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.88, OX = 39, OY = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.44, sh = [92, 42, 68], hi = [255, 250, 244]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.44), abgr(b), mix(hi, 0.25), mix(hi, 0.56)];
  }
  const coolRamp = (h, d = 0.36) => ramp(h, d, [76, 86, 126], [255, 255, 255]);
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip });
    },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    line(p, q, c, tol = 4, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol = 4) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, 1); },
    drop(p) {
      const [x, y, z] = scr(p);
      over.push(() => {
        if (!free(x, y, z + 20)) return;
        put(x, y - 1, WHITE);
        put(x, y, hex("#d6eefc"));
        put(x + 1, y, hex("#9ec6e0"));
        put(x, y + 1, hex("#b6dbf0"));
      });
    },
    star(p, r, c = hex("#ffe6ea")) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 2, 1, 0][u], c); }
  };

  const LX = -0.3, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < sa) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const glass = coolRamp("#d0e8f8", 0.34);
  const peachBot = ramp("#f09b98", 0.38, [110, 44, 68], [255, 224, 218]);
  const peach = ramp("#fcc4bc", 0.28, [142, 68, 86], [255, 246, 240]);
  const peachTop = ramp("#ffe2dc", 0.2, [176, 108, 118], [255, 255, 252]);
  const pSkin = ramp("#ea6476", 0.42, [84, 22, 48], [255, 192, 198]);
  const pFlesh = ramp("#ffe6da", 0.22, [168, 110, 112], [255, 255, 250]);
  const straw = coolRamp("#f6f7fb", 0.26);
  const strawIn = flat("#8e8aa4");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const tiltX = Math.sin(ph) * 0.06;
    const tiltY = Math.cos(ph) * 0.05;

    // 1. Thick icy glass base
    S.cyl(0, 0, 0, 5.4, 14.5, 15.0, glass, (x, y, z) => (z < 1.8 ? glass : (x < -2 && y > 4 ? flat("#f6fcff") : glass)));

    // 2. Velvety thick white-peach juice inside sturdy tumbler (smooth dithered vertical gradient)
    S.cyl(0, 0, 5.4, 38.5, 14.8, 16.8, peach, (x, y, z, nz) => {
      if (nz > 0.5) {
        const ripple = Math.sin(ph * 2 + Math.hypot(x, y) * 0.4);
        return ripple > 0.45 ? peachTop : peach;
      }
      const dth = (((Math.floor(x) + Math.floor(z)) & 1) === 0);
      const wz = 36.2 + tiltX * x + tiltY * y;
      if (z > wz || (z > wz - 1.5 && dth)) return peachTop;
      if (z < 12.0 || (z < 15.5 && dth)) return peachBot;
      return peach;
    });

    // 3. Cute crescent white-peach wedge perched cleanly on the right-front rim
    S.ln(() => {
      S.rot(mul(Rz(-0.5), Ry(0.3)), [13.5, -3.5, 41.5]);
      // Curved rosy outer skin crescent + lush pale cream inner wedge
      S.ell(13.5, -3.5, 41.5, 10.2, 4.6, 10.4, pSkin, (x, y, z) => {
        const dx = x - 13.5, dz = z - 41.5;
        if (dx < 2.5 && dz > -5.5) return pFlesh;
        if (dx < -1.0) return pFlesh;
        return pSkin;
      }, [-0.68, 0.0, 0.72, 22.8]);
      S.end();
      S.rot(mul(Rz(-0.5), Ry(0.3)), [11.6, -2.5, 41.8]);
      S.ell(11.6, -2.5, 41.8, 7.6, 3.6, 8.2, pFlesh, null, [-0.68, 0.0, 0.72, 24.4]);
      S.end();
    });

    // 4. White drinking straw rising up-left
    S.ln(() => {
      S.chain([[-2, 0, 36.5], [-5.2, 2.2, 46.5], [-8.8, 4.8, 57.5]], 2.25, 2.25, straw);
      S.ell(-8.8, 4.8, 57.7, 1.5, 1.5, 0.9, strawIn);
    });

    // 5. Clear glass rim ellipse & left specular highlight
    const rimPts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      rimPts.push([Math.cos(a) * 17.2, Math.sin(a) * 17.2, 43.2]);
    }
    S.path(rimPts, hex("#8ab8d8"), 4);
    S.line([-12.2, 12.2, 38.2], [-12.2, 12.2, 43.2], hex("#8ab8d8"), 16, 1);
    S.line([12.2, -12.2, 38.2], [12.2, -12.2, 43.2], hex("#8ab8d8"), 16, 1);
    S.line([-10.2, 12.6, 7.5], [-11.5, 14.0, 37.5], WHITE, 14, 1);

    // 6. Chilled glistening water droplets on outside of tumbler
    const slide1 = ((t / N) * 1.0) % 1;
    const d1z = 33.5 - slide1 * 18.0;
    S.drop([-4.5, 15.2, d1z]);
    S.drop([7.5, 14.0, 26.5]);
    S.drop([2.2, 15.6, 16.0]);
    S.drop([10.5, 11.4, 31.8]);
    S.drop([-8.0, 13.8, 21.0]);

    // 7. Soft sparkling glints
    S.tw(t, 10, [-5, 14, 29], hex("#ffeaf0"));
    S.tw(t, 32, [15, 0, 50], hex("#fff2e8"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_peach_juice_iso;
},
function(){
const drink_banana_shake_iso = (() => {
  // バナナシェイク（ホイップ・輪切りバナナ・黄色ストロー）　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.84, OX = 40, OY = 63;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.44, sh = [74, 42, 66], hi = [255, 252, 234]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.26), mix(hi, 0.56)];
  }
  const coolRamp = (h, d = 0.38) => ramp(h, d, [72, 82, 122], [255, 255, 255]);
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    line(p, q, c, tol = 4, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    drop(p) {
      const [x, y, z] = scr(p);
      over.push(() => {
        if (!free(x, y, z + 20)) return;
        put(x, y - 1, WHITE);
        put(x, y, hex("#d8f0fc"));
        put(x + 1, y, hex("#9ec4df"));
      });
    },
    star(p, r, c = hex("#fff0a8")) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 2, 1, 0][u], c); }
  };

  const LX = -0.3, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const glass = coolRamp("#cfe6f8", 0.36);
  const shake = ramp("#f5dc82", 0.32, [106, 68, 52], [255, 250, 214]);
  const shakeBot = ramp("#e0be62", 0.36, [88, 52, 48], [255, 240, 190]);
  const cream = ramp("#fff7e8", 0.24, [138, 118, 116], [255, 255, 255]);
  const creamShade = ramp("#eeddc8", 0.3, [120, 98, 102], [255, 250, 242]);
  const banRim = ramp("#e8bf44", 0.38, [108, 66, 26], [255, 244, 178]);
  const banIn = ramp("#fff0bd", 0.24, [146, 116, 72], [255, 255, 240]);
  const banSeed = flat("#9e6b3b");
  const straw = ramp("#f7c82c", 0.36, [122, 68, 20], [255, 250, 180]);
  const strawIn = flat("#6e4414");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const jiggle = Math.sin(ph * 2) * 1.1;
    const squash = 1 + Math.sin(ph * 2) * 0.06;
    const tipDx = Math.sin(ph * 2 - 0.6) * 1.2;

    // 1. Classic diner milkshake footed glass base & stem
    S.grp(() => {
      S.cyl(0, 0, 0, 3.2, 14.8, 11.4, glass);
      S.cyl(0, 0, 3.0, 5.4, 11.4, 6.6, glass);
      S.cyl(0, 0, 5.0, 12.2, 5.8, 5.8, glass);
      S.cyl(0, 0, 11.8, 15.2, 5.8, 12.2, glass);
    });

    // 2. Fluted milkshake tulip bowl filled with thick creamy banana shake
    S.cyl(0, 0, 15.0, 38.0, 11.8, 17.6, shake, (x, y, z) => {
      const a = Math.atan2(y, x);
      const flute = Math.sin(a * 12) > 0.55;
      if (z < 20.5) return shakeBot;
      if (flute && z > 22) return [shake[0], shake[1], shake[3], shake[4], shake[4]];
      return shake;
    });
    // Glass collar rim around top of bowl
    S.cyl(0, 0, 37.6, 40.0, 17.6, 18.2, glass);

    // 3. Soft glossy swirled whipped cream crown with lively purun jiggle
    S.ln(() => {
      const rib = (x, y, z) => (Math.sin(Math.atan2(y, x) * 7 + z * 0.35) > 0.15 ? cream : creamShade);
      S.ell(0, 0, 41.2, 14.8 * squash, 14.8 * squash, 5.4 - jiggle * 0.35, cream, rib);
      S.ell(0, 0, 45.6 + jiggle * 0.45, 11.4 * (2 - squash), 11.4 * (2 - squash), 4.8, cream, rib);
      S.ell(tipDx * 0.35, 0, 49.4 + jiggle * 0.75, 7.6, 7.6, 4.2, cream, rib);
      S.ell(0.6 + tipDx * 0.65, -0.4, 52.8 + jiggle * 1.0, 3.8, 3.8, 3.2, cream);
      S.ell(1.4 + tipDx, -0.8, 55.2 + jiggle * 1.2, 1.8, 1.8, 2.0, cream);
    });

    // 4. Cute round banana slice tucked visibly right-front into the whipped cream
    S.ln(() => {
      S.rot(mul(Rz(-0.6), Ry(0.55)), [10.5, 5.5, 45.0 + jiggle * 0.3]);
      S.cyl(10.5, 5.5, 43.6 + jiggle * 0.3, 46.6 + jiggle * 0.3, 7.4, 7.4, banRim, (x, y, z, nz) => {
        if (Math.abs(nz) < 0.42) return banRim;
        const dx = x - 10.5, dy = y - 5.5, d = Math.hypot(dx, dy);
        if (d > 6.0) return banRim;
        if (d < 1.1 || (Math.abs(dx) < 0.65 && Math.abs(dy) < 2.2) || (Math.abs(dy) < 0.65 && Math.abs(dx) < 2.2)) return banSeed;
        return banIn;
      });
      S.end();
    });

    // 5. Sunny yellow straw angled out-left from the whipped cream
    S.ln(() => {
      S.chain([[-4.0, 0.5, 41.0], [-7.8, 1.8, 50.0], [-11.8, 3.2, 59.5]], 2.15, 2.15, straw);
      S.ell(-11.8, 3.2, 59.8, 1.4, 1.4, 0.85, strawIn);
    });

    // 6. Glass vertical specular streaks & chilled sliding droplets
    const dropZ = 34.0 - ((t / N) * 14.0);
    S.line([-8.8, 12.2, 17.5], [-10.8, 14.2, 36.8], WHITE, 14, 1);
    S.drop([4.5, 14.8, dropZ]);
    S.drop([-2.2, 15.2, 22.8]);
    S.drop([9.2, 11.4, 32.4]);

    // 7. Soft sparkle twinkles on cream swirl & glass
    S.tw(t, 6, [-6, 8, 52], hex("#fff6c4"));
    S.tw(t, 28, [13, 8, 46], hex("#fff4c8"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_banana_shake_iso;
},
function(){
const ani_black_cat_iso = (() => {
  // 赤い首輪と黄金色の瞳の黒猫　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.88, OX = 45, OY = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.5, sh = [26, 16, 40], hi = [148, 138, 182]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.28), mix(hi, 0.6)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#181020"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    glint(p, c = WHITE, tol = 14) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    },
    star(p, r, c = hex("#ffe878")) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 1, 1, 0][u], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const fur = ramp("#3c354f", 0.54);
  const furDark = ramp("#2e283e", 0.5);
  const earIn = ramp("#724258", 0.42, [40, 18, 36], [198, 128, 148]);
  const collar = ramp("#d92f42", 0.48, [68, 14, 34], [255, 138, 148]);
  const gold = ramp("#f6c52e", 0.42, [110, 62, 18], [255, 250, 178]);
  const eyeGold = flat("#ffd53c");
  const eyeShade = flat("#e09c1e");
  const pupil = flat("#1e1326");
  const nose = flat("#d97f96");
  const BASE = Rz(-Math.PI / 4 + 0.25);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 6.5;
    const sway2 = Math.sin(ph - 0.9) * 8.0;
    const breath = Math.sin(ph * 2) * 0.65;
    const blink = (t >= 34 && t <= 37) ? (t === 35 || t === 36 ? 0.22 : 0.55) : 1.0;

    S.rot(BASE, [0, 0, 0]);

    // 1. Seated plump black cat torso & rounded haunches receding toward -Y
    S.grp(() => {
      S.ell(0, -4, 15.5, 11.8, 12.8, 13.8 + breath * 0.4, fur);
      S.ell(0, 1, 21.5 + breath * 0.3, 10.6, 10.2, 10.8, fur);
      // Haunches tucked neatly at sides
      S.ell(-9.5, -5.5, 10.0, 5.2, 7.6, 8.2, furDark);
      S.ell(9.5, -5.5, 10.0, 5.2, 7.6, 8.2, furDark);
    });

    // 2. Neat front paws sitting side by side
    S.ln(() => {
      S.cyl(-4.6, 7.5, 1.5, 17.5, 3.6, 4.1, fur);
      S.ell(-4.6, 8.8, 2.2, 4.1, 4.8, 2.5, furDark);
      S.cyl(4.6, 7.5, 1.5, 17.5, 3.6, 4.1, fur);
      S.ell(4.6, 8.8, 2.2, 4.1, 4.8, 2.5, furDark);
    });

    // 3. Long graceful black tail curling around the lower left hip & flicking up at the tip
    S.ln(() => {
      S.chain([
        [-7.5, -10.5, 4.5],
        [-16.5, -3.5, 4.5],
        [-20.5 + sway * 0.25, 6.0, 5.2],
        [-24.0 + sway * 0.5, 10.5, 10.5],
        [-26.5 + sway * 0.8, 12.0, 17.5],
        [-25.0 + sway2, 11.5, 22.0]
      ], 3.5, 2.5, fur);
    });

    // 4. Red collar loop & gleaming golden bell at chest
    S.ln(() => {
      S.ell(0, 2.8, 27.6 + breath * 0.5, 11.4, 10.8, 2.6, collar);
      S.ball([0, 12.6, 24.4 + breath * 0.5], 3.6, gold);
      S.glint([-1.1, 14.8, 26.2 + breath * 0.5], WHITE, 16);
    });

    // 5. Rounded cute cat head slightly bobbing
    const hz = 38.0 + breath * 0.8;
    S.ln(() => {
      S.ell(0, 2.5, hz, 14.8, 13.0, 12.2, fur);
      // Soft cheek puffs
      S.ell(-10.2, 5.5, hz - 3.5, 5.4, 4.8, 5.0, fur);
      S.ell(10.2, 5.5, hz - 3.5, 5.4, 4.8, 5.0, fur);

      // Pointed ears with warm dark-plum inner triangles
      for (const s of [-1, 1]) {
        const er = mul(BASE, mul(Rz(s * 0.2), Ry(s * 0.28)));
        S.rot(er, [s * 9.5, 0.5, hz + 9.0]);
        S.cyl(s * 9.5, 0.5, hz + 5.0, hz + 18.8, 6.2, 1.3, fur, (x, y, z) => {
          const d = Math.abs(x - s * 9.5);
          return y > 2.2 && d < 3.2 && z > hz + 7.2 && z < hz + 16.0 ? earIn : fur;
        });
        S.rot(BASE, [0, 0, 0]);
      }

      // Big round glowing golden eyes (blinking smoothly)
      for (const s of [-1, 1]) {
        const ex = s * 5.8, ey = 13.8, ez = hz + 0.5;
        S.ell(ex, ey, ez, 4.0, 2.2, 4.2 * blink, eyeGold, (x, y, z) => (z < ez - 1.8 ? eyeShade : eyeGold));
        if (blink > 0.45) {
          S.ell(ex + 0.2, ey + 1.5, ez, 1.5, 1.2, 3.0 * blink, pupil);
          S.glint([ex - 1.2, ey + 2.4, ez + 1.4], WHITE, 16);
        }
      }

      // Tiny cute nose
      S.ell(0, 15.2, hz - 3.4, 1.7, 1.3, 1.2, nose);
    });

    S.end();
    S.tw(t, 12, [10, 14, 39], hex("#ffe878"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_black_cat_iso;
},
function(){
const ani_white_cat_iso = (() => {
  // 青い瞳とピンクの耳の上品な白猫　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.88, OX = 45, OY = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.36, sh = [108, 118, 168], hi = [255, 255, 255]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.44), abgr(b), mix(hi, 0.32), mix(hi, 0.7)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#2f2a42"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat);
        }
      });
    },
    glint(p, c = WHITE, tol = 16) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    },
    star(p, r, c = hex("#bfe8ff")) {
      const [x, y] = scr(p);
      if (r <= 0) return;
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 1, 1, 0][u], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const fur = ramp("#f4f6fc", 0.36);
  const fluff = ramp("#fbfcff", 0.28);
  const earIn = ramp("#f6a4b6", 0.34, [132, 64, 96], [255, 224, 232]);
  const eyeBlue = flat("#4cb0f2");
  const eyeLight = flat("#98e0ff");
  const pupil = flat("#1e2444");
  const nose = flat("#f28ca6");
  const cheek = flat("#ffd6e0");
  const BASE = Rz(-Math.PI / 4 + 0.25);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 5.8;
    const sway2 = Math.sin(ph - 0.8) * 7.2;
    const breath = Math.sin(ph * 2) * 0.6;
    // Right ear cute double twitch
    const twitch = (t >= 14 && t <= 16) ? -0.34 : (t >= 19 && t <= 21 ? -0.28 : 0);

    S.rot(BASE, [0, 0, 0]);

    // 1. Fluffy seated body + royal chest ruff
    S.grp(() => {
      S.ell(0, -4, 15.5, 12.2, 13.0, 13.8 + breath * 0.4, fur);
      S.ell(0, 1.5, 22.0 + breath * 0.3, 11.2, 10.6, 11.0, fur);
      S.ell(0, 9.2, 24.5 + breath * 0.4, 8.6, 5.2, 6.4, fluff);
      S.ell(-9.8, -5.5, 10.0, 5.4, 7.6, 8.4, fur);
      S.ell(9.8, -5.5, 10.0, 5.4, 7.6, 8.4, fur);
    });

    // 2. Neat white paws
    S.ln(() => {
      S.cyl(-4.6, 7.5, 1.5, 17.5, 3.6, 4.1, fur);
      S.ell(-4.6, 8.8, 2.2, 4.1, 4.8, 2.5, fluff);
      S.cyl(4.6, 7.5, 1.5, 17.5, 3.6, 4.1, fur);
      S.ell(4.6, 8.8, 2.2, 4.1, 4.8, 2.5, fluff);
    });

    // 3. Plush fluffy white plume tail curling low around the left hip & floor
    S.ln(() => {
      S.chain([
        [-8.0, -10.0, 5.0],
        [-17.5, -2.5, 5.5],
        [-21.0 + sway * 0.3, 7.5, 6.5],
        [-21.5 + sway * 0.6, 13.0, 10.5],
        [-19.0 + sway2 * 0.7, 15.0, 14.5]
      ], 4.6, 3.6, fluff);
    });

    // 4. Head with soft cheeks, clear blue eyes, and twitching pink ear
    const hz = 38.0 + breath * 0.75;
    S.ln(() => {
      S.ell(0, 2.5, hz, 14.8, 13.0, 12.2, fur);
      S.ell(-10.4, 5.5, hz - 3.5, 5.6, 4.8, 5.2, fluff);
      S.ell(10.4, 5.5, hz - 3.5, 5.6, 4.8, 5.2, fluff);

      for (const s of [-1, 1]) {
        const twAngle = s === 1 ? twitch : 0;
        const er = mul(BASE, mul(Rz(s * 0.2), Ry(s * 0.28 + twAngle)));
        S.rot(er, [s * 9.5, 0.5, hz + 9.0]);
        S.cyl(s * 9.5, 0.5, hz + 5.0, hz + 18.6, 6.2, 1.4, fur, (x, y, z) => {
          const d = Math.abs(x - s * 9.5);
          return y > 2.2 && d < 3.4 && z > hz + 7.2 && z < hz + 15.8 ? earIn : fur;
        });
        S.rot(BASE, [0, 0, 0]);
      }

      // Luminous clear blue eyes
      for (const s of [-1, 1]) {
        const ex = s * 5.8, ey = 13.8, ez = hz + 0.5;
        S.ell(ex, ey, ez, 4.0, 2.2, 4.2, eyeBlue, (x, y, z) => (z < ez - 1.5 ? eyeLight : eyeBlue));
        S.ell(ex + 0.2, ey + 1.5, ez, 1.7, 1.2, 2.8, pupil);
        S.glint([ex - 1.2, ey + 2.4, ez + 1.4], WHITE, 16);
      }

      S.ell(0, 15.2, hz - 3.4, 1.7, 1.3, 1.2, nose);
      S.ell(-7.8, 12.2, hz - 4.0, 2.2, 1.1, 1.4, cheek);
      S.ell(7.8, 12.2, hz - 4.0, 2.2, 1.1, 1.4, cheek);
    });

    S.end();
    S.tw(t, 6, [13, 12, 50], hex("#bfe8ff"));
    S.tw(t, 30, [-16, 4, 30], hex("#ffe6f0"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_white_cat_iso;
},
function(){
const ani_orange_tabby_iso = (() => {
  // ふっくら縞模様の茶トラ猫　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.88, OX = 45, OY = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.48, sh = [68, 22, 42], hi = [255, 244, 212]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.25), mix(hi, 0.56)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#281722"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat ? () => pat(j / n) : null);
        }
      });
    },
    line(p, q, c, tol = 18) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (free(x, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x, y, c);
        }
      });
    },
    glint(p, c = WHITE, tol = 16) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const ginger = ramp("#f49234", 0.44);
  const stripe = ramp("#9a421e", 0.46, [44, 16, 28], [218, 134, 78]);
  const cream = ramp("#fff0d4", 0.28, [138, 96, 82], [255, 255, 248]);
  const earIn = ramp("#f4a498", 0.36);
  const eyeGreen = flat("#78c842");
  const eyeHi = flat("#bcf272");
  const pupil = flat("#221822");
  const nose = flat("#ef8484");
  const BASE = Rz(-Math.PI / 4 + 0.25);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 7.5;
    const sway2 = Math.sin(ph - 0.7) * 9.0;
    const breath = Math.sin(ph * 2) * 0.6;
    const whk = (t >= 18 && t <= 22) ? Math.sin(((t - 18) / 4) * Math.PI) * 1.4 : 0;

    S.rot(BASE, [0, 0, 0]);

    // 1. Plump striped orange tabby torso
    const bodyPat = (x, y, z) => {
      if (y > 8.0 && Math.abs(x) < 6.4 && z < 26) return cream;
      if (Math.sin(z * 0.58 + y * 0.1) > 0.58 && Math.abs(x) > 3.5) return stripe;
      return ginger;
    };
    S.grp(() => {
      S.ell(0, -4, 15.2, 12.6, 13.4, 13.8 + breath * 0.4, ginger, bodyPat);
      S.ell(0, 1.5, 21.5 + breath * 0.3, 11.4, 10.6, 10.8, ginger, bodyPat);
      S.ell(-10.0, -5.5, 9.8, 5.4, 7.6, 8.2, ginger, bodyPat);
      S.ell(10.0, -5.5, 9.8, 5.4, 7.6, 8.2, ginger, bodyPat);
    });

    // 2. Cute cream-tipped front paws
    S.ln(() => {
      for (const s of [-1, 1]) {
        S.cyl(s * 4.8, 7.6, 1.5, 17.5, 3.8, 4.2, ginger, (x, y, z) => (z < 7 ? cream : ginger));
        S.ell(s * 4.8, 8.8, 2.2, 4.2, 4.8, 2.5, cream);
      }
    });

    // 3. Cheerful ringed tabby tail sweeping low around the left hip
    S.ln(() => {
      S.chain([
        [-8.0, -10.0, 4.8],
        [-17.0, -2.0, 5.2],
        [-21.5 + sway * 0.3, 6.5, 6.0],
        [-24.5 + sway * 0.6, 10.0, 11.5],
        [-26.0 + sway2 * 0.8, 10.5, 17.5]
      ], 4.1, 3.2, ginger, u => (Math.sin(u * 20) > 0.35 ? stripe : ginger));
    });

    // 4. Striped head with iconic forehead M-mark, cream muzzle, green eyes & twitching whiskers
    const hz = 37.5 + breath * 0.7;
    S.ln(() => {
      const headPat = (x, y, z) => {
        // Forehead classic dark tabby stripes
        if (y > 4 && z > hz + 5.2 && z < hz + 11.2 && (Math.abs(x) < 1.3 || (Math.abs(Math.abs(x) - 4.4) < 1.3))) return stripe;
        // Cheek stripes
        if (Math.abs(x) > 9.5 && Math.abs(z - (hz - 2.0)) < 1.4) return stripe;
        if (Math.abs(x) > 9.5 && Math.abs(z - (hz - 5.2)) < 1.3) return stripe;
        return ginger;
      };
      S.ell(0, 2.5, hz, 15.2, 13.2, 12.2, ginger, headPat);
      // Cream fluffy muzzle pad
      S.ell(0, 12.5, hz - 4.2, 6.2, 4.4, 4.2, cream);

      // Pointed striped ears
      for (const s of [-1, 1]) {
        const er = mul(BASE, mul(Rz(s * 0.2), Ry(s * 0.28)));
        S.rot(er, [s * 9.5, 0.5, hz + 9.0]);
        S.cyl(s * 9.5, 0.5, hz + 5.0, hz + 18.6, 6.4, 1.4, ginger, (x, y, z) => {
          const d = Math.abs(x - s * 9.5);
          return y > 2.2 && d < 3.4 && z > hz + 7.2 && z < hz + 15.8 ? earIn : ginger;
        });
        S.rot(BASE, [0, 0, 0]);
      }

      // Vivid green eyes
      for (const s of [-1, 1]) {
        const ex = s * 5.8, ey = 13.9, ez = hz + 0.6;
        S.ell(ex, ey, ez, 4.0, 2.2, 4.1, eyeGreen, (x, y, z) => (z < ez - 1.5 ? eyeHi : eyeGreen));
        S.ell(ex + 0.2, ey + 1.5, ez, 1.5, 1.2, 2.9, pupil);
        S.glint([ex - 1.2, ey + 2.4, ez + 1.4], WHITE, 16);
      }

      S.ell(0, 15.8, hz - 3.2, 1.7, 1.3, 1.2, nose);

      // Twitching whiskers on both cheeks
      for (const s of [-1, 1]) {
        S.line([s * 10.5, 10.5, hz - 3.5], [s * 17.5, 11.2, hz - 2.2 + whk], INK, 20);
        S.line([s * 10.5, 10.2, hz - 5.2], [s * 17.2, 10.8, hz - 6.0 - whk * 0.5], INK, 20);
      }
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_orange_tabby_iso;
},
function(){
const ani_tuxedo_cat_iso = (() => {
  // ハチワレ模様と白い靴下のハチワレ猫　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.88, OX = 45, OY = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.5, sh = [32, 22, 48], hi = [166, 162, 198]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.46), abgr(b), mix(hi, 0.28), mix(hi, 0.6)];
  }
  const whiteRamp = (h, d = 0.34) => ramp(h, d, [110, 118, 162], [255, 255, 255]);
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#1d1626"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.65)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat ? () => pat(j / n) : null);
        }
      });
    },
    glint(p, c = WHITE, tol = 16) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const blk = ramp("#3b384e", 0.5);
  const wht = whiteRamp("#f4f6fc", 0.34);
  const earIn = ramp("#f4a4b6", 0.36);
  const eyeGreen = flat("#54c86c");
  const eyeHi = flat("#a8f09c");
  const pupil = flat("#1e1628");
  const nose = flat("#f28ca6");
  const BASE = Rz(-Math.PI / 4 + 0.25);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 7.2;
    const sway2 = Math.sin(ph - 0.8) * 8.6;
    const tilt = Math.sin(ph) * 0.14;
    const breath = Math.sin(ph * 2) * 0.55;

    S.rot(BASE, [0, 0, 0]);

    // 1. Tuxedo black coat with crisp white chest bib
    S.grp(() => {
      const chest = (x, y, z) => (y > 6.5 && Math.abs(x) < 7.2 - (z - 16) * 0.15 ? wht : blk);
      S.ell(0, -4, 15.5, 11.8, 12.8, 13.8 + breath * 0.4, blk, chest);
      S.ell(0, 1.5, 21.5 + breath * 0.3, 10.6, 10.2, 10.8, blk, chest);
      S.ell(-9.5, -5.5, 10.0, 5.2, 7.6, 8.2, blk);
      S.ell(9.5, -5.5, 10.0, 5.2, 7.6, 8.2, blk);
    });

    // 2. Neat aligned front legs with crisp white socks
    S.ln(() => {
      for (const s of [-1, 1]) {
        S.cyl(s * 3.8, 7.8, 1.5, 17.5, 3.5, 3.9, blk, (x, y, z) => (z < 8.0 ? wht : blk));
        S.ell(s * 3.8, 9.0, 2.2, 3.9, 4.6, 2.4, wht);
      }
    });

    // 3. Jaunty black tail with white fluffy tip curling cleanly around the left floor edge
    S.ln(() => {
      S.chain([
        [-7.5, -10.5, 4.6],
        [-16.5, -3.0, 4.8],
        [-20.5 + sway * 0.3, 6.5, 5.8],
        [-23.5 + sway * 0.55, 10.5, 11.0],
        [-25.5 + sway2 * 0.75, 11.5, 17.0]
      ], 3.7, 3.0, blk, u => (u > 0.72 ? wht : blk));
    });

    // 4. Gently tilting hachiware head with iconic inverted-V white forehead split
    const hz = 38.0 + breath * 0.7;
    const HM = mul(BASE, Ry(tilt));
    S.rot(HM, [0, 2.5, hz - 8]);
    S.ln(() => {
      const mask = (x, y, z) => {
        if (y > 6.5) {
          // Inverted-V "八" boundary dividing black cap from white snout/cheeks
          const peakZ = hz + 4.2;
          const halfW = (peakZ - z) * 0.92;
          if (Math.abs(x) < halfW) return wht;
        }
        return blk;
      };
      S.ell(0, 2.5, hz, 14.8, 13.0, 12.2, blk, mask);
      S.ell(0, 12.0, hz - 4.5, 5.6, 4.0, 3.8, wht);

      for (const s of [-1, 1]) {
        const er = mul(HM, mul(Rz(s * 0.2), Ry(s * 0.28)));
        S.rot(er, [s * 9.5, 0.5, hz + 9.0]);
        S.cyl(s * 9.5, 0.5, hz + 5.0, hz + 18.6, 6.2, 1.3, blk, (x, y, z) => {
          const d = Math.abs(x - s * 9.5);
          return y > 2.2 && d < 3.2 && z > hz + 7.2 && z < hz + 15.8 ? earIn : blk;
        });
        S.rot(HM, [0, 2.5, hz - 8]);
      }

      for (const s of [-1, 1]) {
        const ex = s * 5.8, ey = 13.8, ez = hz + 0.4;
        S.ell(ex, ey, ez, 4.0, 2.2, 4.1, eyeGreen, (x, y, z) => (z < ez - 1.5 ? eyeHi : eyeGreen));
        S.ell(ex + 0.2, ey + 1.5, ez, 1.6, 1.2, 2.9, pupil);
        S.glint([ex - 1.2, ey + 2.4, ez + 1.4], WHITE, 16);
      }

      S.ell(0, 15.4, hz - 3.3, 1.7, 1.3, 1.2, nose);
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_tuxedo_cat_iso;
},
function(){
const ani_corgi_dog_iso = (() => {
  // 立ち耳・短い脚・食パンお尻のコーギー犬　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, K = 0.96, OX = 40, OY = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.44, sh = [74, 28, 42], hi = [255, 248, 224]) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    return [mix(sh, d), mix(sh, d * 0.45), abgr(b), mix(hi, 0.25), mix(hi, 0.56)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#2a1a22"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    glint(p, c = WHITE, tol = 16) {
      const [x, y, z] = scr(p);
      over.push(() => { if (free(x, y, z + tol)) put(x, y, c); });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const fawn = ramp("#e89a44", 0.42);
  const toast = ramp("#c6702a", 0.46);
  const white = ramp("#fff7ea", 0.28, [132, 108, 108], [255, 255, 255]);
  const earIn = ramp("#f4a4a6", 0.34);
  const nose = flat("#2c2030");
  const eye = flat("#221626");
  const tongue = ramp("#f6748e", 0.34);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    const wag = Math.sin(ph * 2) * 5.2;
    const earBob = Math.sin(ph + 0.5) * 0.16;

    // 3/4 isometric standing pose facing +X (head forward-right, loaf butt upper-left)
    // 1. Short stubby white corgi legs
    S.ln(() => {
      for (const lx of [-11, 8]) {
        for (const ly of [-6.5, 6.5]) {
          S.cyl(lx, ly, 0, 9.0, 3.6, 4.0, white, (x, y, z) => (z > 6.5 ? fawn : white));
          S.ell(lx + 1.2, ly, 1.8, 4.2, 3.6, 2.2, white);
        }
      }
    });

    // 2. Plump golden loaf body & iconic fluffy bread butt + white chest ruff
    S.grp(() => {
      S.ell(-2, 0, 14.5 + bob, 19.5, 11.4, 9.8, fawn, (x, y, z) => {
        if (z < 9.5) return white;
        if (z > 19.5 && x < 7 && x > -14) return toast;
        if (x > 10) return white;
        return fawn;
      });
      // Fluffy white chest bib
      S.ell(14.5, 0.5, 15.0 + bob, 6.5, 8.6, 7.6, white);
      // Iconic plump loaf butt cheeks
      S.ell(-18.5, 0, 14.5 + bob, 7.2, 10.6, 8.8, fawn, (x, y, z) => (z < 12.2 ? white : fawn));
    });

    // 3. Cute briskly wagging fluffy nub tail
    S.ln(() => {
      S.ball([-24.5, wag, 17.5 + bob], 3.8, white);
    });

    // 4. Big cheerful corgi head turned slightly toward viewer (+Y)
    const HM = Rz(0.32);
    S.rot(HM, [13.5, 0, 26.5 + bob]);
    S.ln(() => {
      S.ell(13.5, 0, 26.5 + bob, 11.2, 12.4, 11.0, fawn, (x, y, z) => {
        // White muzzle blaze running up forehead
        if (x > 17 && Math.abs(y) < 2.2 + (29 - z) * 0.4) return white;
        if (z < 22.8 && x > 14) return white;
        return fawn;
      });

      // Plump smiling snout & happy pink tongue
      S.ell(23.5, 0, 23.8 + bob, 5.4, 5.2, 3.8, white);
      S.ell(28.2, 0, 25.0 + bob, 2.0, 2.2, 1.8, nose);
      S.ell(26.2, 0.8, 20.5 + bob + Math.sin(ph * 2) * 0.3, 2.6, 1.8, 2.4, tongue);

      // Large iconic upright fox-like corgi ears gently bouncing
      for (const s of [-1, 1]) {
        const er = mul(HM, mul(Rx(s * (0.28 + earBob)), Ry(-0.1)));
        S.rot(er, [10.0, s * 8.6, 34.0 + bob]);
        S.cyl(10.0, s * 8.6, 30.0 + bob, 47.0 + bob, 5.6, 1.6, fawn, (x, y, z) => {
          return x > 11.2 && Math.abs(y - s * 8.6) < 3.0 && z > 33.5 && z < 44.0 ? earIn : fawn;
        });
        S.rot(HM, [13.5, 0, 26.5 + bob]);
      }

      // Big cheerful sparkling eyes
      for (const s of [-1, 1]) {
        const ey = s * 6.2;
        S.ell(22.4, ey, 28.4 + bob, 2.0, 2.6, 2.7, eye);
        S.glint([23.8, ey + 0.6, 29.8 + bob], WHITE, 18);
      }
    });

    S.end();
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_corgi_dog_iso;
}
]);
