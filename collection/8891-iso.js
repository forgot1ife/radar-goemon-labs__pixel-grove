window.pixelBatch("8891-iso",[
function(){
const ui_wifi_signal_iso = (() => {
  // Wi-Fi電波　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.03, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CYAN_SP = hx("#96dbff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      out.push([ey, 0, -ex, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  function prismY(y0, y1, pts, mat) {
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl: polyPlanes(pts).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c, r, mat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  const dimBlue = ramp(["#1e4280", "#2f61b0", "#4985d9", "#72b0f2", "#a8d6ff"]);
  const litBlue = ramp(["#17428f", "#236cd4", "#3b9eff", "#82d4ff", "#e8f8ff"]);
  const peakBlue = ramp(["#2c75e3", "#4cb0ff", "#8fe0ff", "#def7ff", "#ffffff"]);

  function arcBand(rIn, rOut, halfSpan, segs, depth, mat) {
    const rMid = (rIn + rOut) * 0.5, capR = (rOut - rIn) * 0.5;
    grp(() => {
      for (let i = 0; i < segs; i++) {
        const a0 = Math.PI / 2 - halfSpan + (i / segs) * (halfSpan * 2) - 0.03;
        const a1 = Math.PI / 2 - halfSpan + ((i + 1) / segs) * (halfSpan * 2) + 0.03;
        prismY(-depth, depth, [
          [Math.cos(a1) * rIn, Math.sin(a1) * rIn],
          [Math.cos(a0) * rIn, Math.sin(a0) * rIn],
          [Math.cos(a0) * rOut, Math.sin(a0) * rOut],
          [Math.cos(a1) * rOut, Math.sin(a1) * rOut]
        ], mat);
      }
      for (const sgn of [-1, 1]) {
        const a = Math.PI / 2 + sgn * halfSpan;
        ell(Math.cos(a) * rMid, 0, Math.sin(a) * rMid, capR, depth, capR, mat);
      }
    }, true);
  }

  function levelMat(u, idx) {
    // Shift phase so frame 0 opens with vibrant glowing dot & bar 1!
    const w = ((u + 0.28) % 1);
    const active = Math.max(0, Math.min(1, w * 5.0 - idx * 0.92));
    const fadeOut = w > 0.8 ? Math.max(0, 1 - (w - 0.8) / 0.2) : 1;
    const lvl = active * fadeOut;
    if (lvl > 0.7) return peakBlue;
    if (lvl > 0.24) return litBlue;
    return dimBlue;
  }

  function build(t) {
    const u = t / N;
    const bob = Math.sin(u * Math.PI * 2) * 1.1;
    curM = Rx(-0.12);
    curT = [0, 12 * (1 - curM[4]) + 0, 12 * (-curM[7]) - 5 + bob];
    const p = [0, 0, 12];
    curT = [
      p[0] - (curM[0] * p[0] + curM[1] * p[1] + curM[2] * p[2]),
      p[1] - (curM[3] * p[0] + curM[4] * p[1] + curM[5] * p[2]),
      p[2] - (curM[6] * p[0] + curM[7] * p[1] + curM[8] * p[2]) - 4 + bob
    ];

    ell(0, 0, 0.2, 4.9, 4.2, 4.9, levelMat(u, 0));
    arcBand(11.4, 16.2, 0.72, 7, 3.6, levelMat(u, 1));
    arcBand(21.0, 25.8, 0.72, 9, 3.6, levelMat(u, 2));
    arcBand(30.6, 35.4, 0.72, 11, 3.6, levelMat(u, 3));

    const w = ((u + 0.28) % 1);
    if (w >= 0.56 && w <= 0.82) {
      const s = Math.sin(((w - 0.56) / 0.26) * Math.PI);
      star([12.5, 4.0, 38.0], s > 0.65 ? 3 : s > 0.3 ? 2 : 1, CYAN_SP);
      star([-11.5, 3.8, 36.5], s > 0.75 ? 2 : 1, WHITE);
    }
    curM = curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = curT = null; nid = gid = 0; strong = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.38 + 2, ry = K * p.r * 1.2 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * INVK;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const idx = row + x;
          if (dep[idx] >= far) continue;
          const sx = (x + 0.5 - OX) * INVK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.mat;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_wifi_signal_iso;
},
function(){
const ui_battery_low_iso = (() => {
  // 電池残量低下　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 41, K = 1.04, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), WARN_SP = hx("#ff9e91");

  let prims = [], sparks = [], curT = null, nid = 0, gid = 0, strong = false;

  function scr(x, y, z) {
    const wx = x + (curT ? curT[0] : 0), wy = y + (curT ? curT[1] : 0), wz = z + (curT ? curT[2] : 0);
    return [Math.round(OX + K * (wx - wy)), Math.round(OY + K * ((wx + wy) * 0.5 - wz))];
  }
  function add(k, o) {
    o.k = k; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = curT ? [o.c[0] + curT[0], o.c[1] + curT[1], o.c[2] + curT[2]] : o.c;
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    add(0, { x0: cx - a, x1: cx + a, y0: cy - b, y1: cy + b, z0: cz - c, z1: cz + c, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = curT ? X0 - p.t[0] : X0, oy = curT ? Y0 - p.t[1] : Y0, oz = curT ? -p.t[2] : 0;
    if (p.k === 0) {
      let lo = p.x0 - ox, hi = p.x1 - ox, bi = 0;
      const ly0 = p.y0 - oy, ly1 = p.y1 - oy;
      if (ly0 > lo) lo = ly0;
      if (ly1 < hi) { hi = ly1; bi = 1; }
      const lz0 = p.z0 - oz, lz1 = p.z1 - oz;
      if (lz0 > lo) lo = lz0;
      if (lz1 < hi) { hi = lz1; bi = 2; }
      if (hi < lo) return false;
      hs = hi;
      hnx = bi === 0 ? 1 : 0; hny = bi === 1 ? 1 : 0; hnz = bi === 2 ? 1 : 0;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  const shell = ramp(["#364059", "#5e6d8c", "#94a6c4", "#ced9eb", "#f2f7ff"]);
  const cavity = ramp(["#141522", "#1f2236", "#2b2f47", "#3d4261", "#525878"]);
  const redDim = ramp(["#6b0f1f", "#a61c29", "#d43335", "#f05a52", "#ff968a"]);
  const redLit = ramp(["#8f1827", "#d42c34", "#ff524d", "#ffa89c", "#fff0ed"]);
  const redHi = ramp(["#ff8e80", "#ffb8ad", "#ffe6e0", "#ffffff", "#ffffff"]);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const barMat = pulse > 0.45 ? redLit : redDim;
    const shake = pulse > 0.85 ? Math.sin(t * 2.4) * 0.7 : 0;

    curT = [-1.5 + shake, 0, -1];
    grp(() => {
      box(-1.5, -4.0, 0, 20.5, 1.4, 11.4, shell);
      box(-1.5, -2.5, 0, 18.2, 0.4, 8.8, cavity);
      box(-1.5, 0.2, 10.2, 20.5, 5.4, 1.7, shell);
      box(-1.5, 0.2, -10.2, 20.5, 5.4, 1.7, shell);
      box(-20.6, 0.2, 0, 1.8, 5.4, 10.5, shell);
      box(17.6, 0.2, 0, 1.8, 5.4, 10.5, shell);
      for (const sx of [-20.5, 17.5]) for (const sz of [-10.0, 10.0]) ell(sx, 0.2, sz, 2.2, 5.4, 2.2, shell);
      box(21.4, 0.2, 0, 2.6, 3.6, 5.0, shell);
    }, true);

    for (const bx of [-5.6, 2.6, 10.8]) box(bx, -1.6, 0, 2.8, 0.8, 6.4, cavity);
    box(-13.8, 1.2 + pulse * 0.5, 0, 3.5, 3.4, 7.0, barMat, (_x, y, z) => (y > 3.6 && z > 2.2 && pulse > 0.4) ? redHi : barMat);

    if (pulse > 0.78) {
      star([-13.8, 6.2, 13.5], pulse > 0.92 ? 3 : 2, WARN_SP);
      star([-19.5, 4.5, 12.0], pulse > 0.9 ? 2 : 1, WHITE);
    }
    curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curT = null; nid = gid = 0; strong = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.38 + 2, ry = K * p.r * 1.2 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * INVK;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const idx = row + x;
          if (dep[idx] >= far) continue;
          const sx = (x + 0.5 - OX) * INVK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_battery_low_iso;
},
function(){
const ui_battery_full_iso = (() => {
  // 満充電バッテリー　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 41, K = 1.04, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MINT_SP = hx("#c9ffab");

  let prims = [], sparks = [], curT = null, nid = 0, gid = 0, strong = false;

  function scr(x, y, z) {
    const wx = x + (curT ? curT[0] : 0), wy = y + (curT ? curT[1] : 0), wz = z + (curT ? curT[2] : 0);
    return [Math.round(OX + K * (wx - wy)), Math.round(OY + K * ((wx + wy) * 0.5 - wz))];
  }
  function add(k, o) {
    o.k = k; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = curT ? [o.c[0] + curT[0], o.c[1] + curT[1], o.c[2] + curT[2]] : o.c;
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    add(0, { x0: cx - a, x1: cx + a, y0: cy - b, y1: cy + b, z0: cz - c, z1: cz + c, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = curT ? X0 - p.t[0] : X0, oy = curT ? Y0 - p.t[1] : Y0, oz = curT ? -p.t[2] : 0;
    if (p.k === 0) {
      let lo = p.x0 - ox, hi = p.x1 - ox, bi = 0;
      const ly0 = p.y0 - oy, ly1 = p.y1 - oy;
      if (ly0 > lo) lo = ly0;
      if (ly1 < hi) { hi = ly1; bi = 1; }
      const lz0 = p.z0 - oz, lz1 = p.z1 - oz;
      if (lz0 > lo) lo = lz0;
      if (lz1 < hi) { hi = lz1; bi = 2; }
      if (hi < lo) return false;
      hs = hi;
      hnx = bi === 0 ? 1 : 0; hny = bi === 1 ? 1 : 0; hnz = bi === 2 ? 1 : 0;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  const shell = ramp(["#364059", "#5e6d8c", "#94a6c4", "#ced9eb", "#f2f7ff"]);
  const cavity = ramp(["#162124", "#223338", "#2d444a", "#3f5d63", "#52767d"]);
  const green = ramp(["#14522e", "#208742", "#3ec254", "#7ee86f", "#c9ffab"]);
  const greenSheen = ramp(["#3ec254", "#7ee86f", "#c9ffab", "#f2ffea", "#ffffff"]);

  function build(t) {
    const u = t / N;
    const sweep = -26 + u * 54;
    const bob = Math.sin(u * Math.PI * 2) * 1.0;

    curT = [-1.5, 0, -1 + bob];
    grp(() => {
      box(-1.5, -4.0, 0, 20.5, 1.4, 11.4, shell);
      box(-1.5, -2.5, 0, 18.2, 0.4, 8.8, cavity);
      box(-1.5, 0.2, 10.2, 20.5, 5.4, 1.7, shell);
      box(-1.5, 0.2, -10.2, 20.5, 5.4, 1.7, shell);
      box(-20.6, 0.2, 0, 1.8, 5.4, 10.5, shell);
      box(17.6, 0.2, 0, 1.8, 5.4, 10.5, shell);
      for (const sx of [-20.5, 17.5]) for (const sz of [-10.0, 10.0]) ell(sx, 0.2, sz, 2.2, 5.4, 2.2, shell);
      box(21.4, 0.2, 0, 2.6, 3.6, 5.0, shell);
    }, true);

    const xs = [-13.8, -5.6, 2.6, 10.8];
    for (let i = 0; i < 4; i++) {
      const bx = xs[i];
      const waveDist = Math.abs(bx - sweep);
      const bump = waveDist < 6 ? Math.cos((waveDist / 6) * Math.PI * 0.5) * 1.0 : 0;
      box(bx, 1.1 + bump, 0, 3.2, 3.4, 7.0, green, (x, _y, z) => Math.abs((x + z * 0.35) - sweep) < 3.6 ? greenSheen : green);
    }

    if (u > 0.62 && u < 0.88) {
      const s = Math.sin(((u - 0.62) / 0.26) * Math.PI);
      star([13.0, 6.2, 13.5], s > 0.65 ? 3 : s > 0.3 ? 2 : 1, MINT_SP);
      star([22.0, 4.0, 8.0], s > 0.72 ? 2 : 1, WHITE);
    }
    curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curT = null; nid = gid = 0; strong = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.38 + 2, ry = K * p.r * 1.2 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * INVK;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const idx = row + x;
          if (dep[idx] >= far) continue;
          const sx = (x + 0.5 - OX) * INVK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_battery_full_iso;
},
function(){
const ui_bell_alert_iso = (() => {
  // お知らせベル　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SP = hx("#ffea80"), PINK_SP = hx("#ffd9d4");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= steps; j++) {
          const u = j / steps;
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const gold = ramp(["#6e390e", "#a86216", "#de9826", "#f7c845", "#ffea80"]);
  const goldDark = ramp(["#45210a", "#6e390e", "#9e5914", "#cc821e", "#f0b438"]);
  const red = ramp(["#6b0f1f", "#b81c2e", "#e83535", "#ff7066", "#ffd9d4"]);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Cheerful ringing swing decaying softly through loop
    const env = 0.55 + 0.45 * Math.cos(ph);
    const swing = Math.sin(ph * 3) * 0.24 * env;
    const clap = Math.sin(ph * 3 - 0.8) * 0.34 * env;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Clapper ball hanging inside & swinging slightly out-of-phase
    rot(Ry(clap), [0, 0, 20], [0, 0, -2]);
    ell(0, 0, -10.5, 5.2, 5.2, 5.0, goldDark);

    // Golden bell swinging smoothly around top suspension mount
    rot(Ry(swing), [0, 0, 22], [0, 0, -2]);
    grp(() => {
      // Flared skirt & thick rounded bell lip
      cyl(0, 0, -7.8, -4.6, 18.2, 16.2, gold);
      cyl(0, 0, -4.6, 4.0, 15.8, 13.0, gold, (x, y) => {
        const a = Math.atan2(y, x);
        if (a > 1.7 && a < 2.15) return ramp(["#f7c845", "#ffea80", "#fff7cc", "#ffffff", "#ffffff"]);
        return gold;
      });
      // Rounded shoulder dome
      cyl(0, 0, 4.0, 14.2, 13.0, 8.6, gold, (x, y) => {
        const a = Math.atan2(y, x);
        if (a > 1.7 && a < 2.15) return ramp(["#f7c845", "#ffea80", "#fff7cc", "#ffffff", "#ffffff"]);
        return gold;
      });
      ell(0, 0, 14.2, 8.6, 8.6, 6.2, gold);
      // Dark recess band peeking just under rim lip
      cyl(0, 0, -8.8, -7.6, 14.6, 16.5, goldDark);
      // Top mounting crown & suspension ring
      cyl(0, 0, 19.6, 22.0, 3.6, 3.2, goldDark);
      const ring = [];
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ring.push([Math.cos(a) * 3.8, 0, 25.0 + Math.sin(a) * 3.8]);
      }
      chain(ring, 1.35, gold);
    }, true);

    // Fixed hovering ruby-red alert notification badge pulsing cleanly at upper-right shoulder
    curM = curT = null;
    const dotR = 5.8 + pulse * 1.1;
    ell(13.2, 0.8, 16.5, dotR, dotR * 0.85, dotR, red, (x, y, z) => {
      if (Math.hypot(x - 11.2, z - 18.2) < 2.0 && y > 0.8) return ramp(["#ffd9d4", "#ffecea", "#ffffff", "#ffffff", "#ffffff"]);
      return red;
    });

    if (Math.abs(swing) > 0.12) {
      star([-21.0, 2.0, 2.0], Math.abs(swing) > 0.19 ? 2 : 1, GOLD_SP);
      star([20.0, -2.0, 1.0], Math.abs(swing) > 0.19 ? 2 : 1, GOLD_SP);
    }
    if (pulse > 0.78) {
      star([19.2, 2.0, 23.0], 2, PINK_SP);
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = curT = null; nid = gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz, 0, nz) : p.mat;
          if (!r) continue;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_bell_alert_iso;
},
function(){
const ui_search_clear_iso = (() => {
  // 検索クリア　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 41, K = 1.04, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SKY_SP = hx("#bde4ff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      out.push([ey, 0, -ex, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  function prismY(y0, y1, pts, mat, pat) {
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl: polyPlanes(pts).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c, r, mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hlz = oz + hs * dz;
    return true;
  }

  const blue = ramp(["#142f6e", "#1e4fa3", "#3080de", "#63b6ff", "#bde4ff"]);
  const lens = ramp(["#1c56a8", "#2d78d6", "#4da3f5", "#7ec5ff", "#bce3ff"]);
  const lensHi = ramp(["#6ebdff", "#a6d9ff", "#d4eeff", "#f2faff", "#ffffff"]);
  const white = ramp(["#dce8ff", "#eef5ff", "#ffffff", "#ffffff", "#ffffff"]);

  const cx = -3.0, cz = 4.0, rIn = 11.4, rOut = 16.4;
  const ringSegs = 12;
  const discPts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    discPts.push([cx + Math.cos(a) * (rIn + 0.5), cz + Math.sin(a) * (rIn + 0.5)]);
  }

  function build(t) {
    const u = t / N;
    const sweep = -26 + u * 54;
    const bounce = t >= 10 && t <= 22 ? Math.sin(((t - 10) / 12) * Math.PI) * 0.22 : 0;
    const bob = Math.sin(u * Math.PI * 2) * 1.1;

    const baseM = Rx(-0.16);
    rot(baseM, [0, 0, 0], [-2.5, 0, 2.5 + bob]);

    grp(() => {
      for (let i = 0; i < ringSegs; i++) {
        const a0 = (i / ringSegs) * Math.PI * 2 - 0.05;
        const a1 = ((i + 1) / ringSegs) * Math.PI * 2 + 0.05;
        prismY(-3.6, 3.6, [
          [cx + Math.cos(a1) * rIn, cz + Math.sin(a1) * rIn],
          [cx + Math.cos(a0) * rIn, cz + Math.sin(a0) * rIn],
          [cx + Math.cos(a0) * rOut, cz + Math.sin(a0) * rOut],
          [cx + Math.cos(a1) * rOut, cz + Math.sin(a1) * rOut]
        ], blue);
      }
    }, true);

    // Glossy sky-blue lens disc with bold crisp white diagonal X mark
    const xR = 7.4 * (1 + bounce);
    const xW = 2.2 * (1 + bounce * 0.5);
    prismY(-1.8, 2.0, discPts, lens, (x, z) => {
      const lx = x - cx, lz = z - cz;
      const u1 = lx * 0.62 + lz * 0.78, v1 = -lx * 0.78 + lz * 0.62;
      const u2 = lx * 0.62 - lz * 0.78, v2 = lx * 0.78 + lz * 0.62;
      if ((Math.abs(u1) < xR && Math.abs(v1) < xW) || (Math.abs(u2) < xR && Math.abs(v2) < xW)) return white;
      const d = (x + z * 0.7) - sweep;
      if (Math.abs(d) < 2.6) return lensHi;
      return lens;
    });

    rot(mul(baseM, Ry(0.76)), [cx, 0, cz], [-2.5, 0, 2.5 + bob]);
    grp(() => {
      box(cx + 18.8, 0, cz, 2.8, 3.2, 3.2, white);
      box(cx + 28.4, 0, cz, 8.2, 3.6, 3.6, blue);
      ell(cx + 36.2, 0, cz, 3.6, 3.6, 3.6, blue);
    }, true);

    rot(baseM, [0, 0, 0], [-2.5, 0, 2.5 + bob]);
    if (u > 0.36 && u < 0.62) {
      const s = Math.sin(((u - 0.36) / 0.26) * Math.PI);
      star([cx - 8.5, 5.2, cz + 10.5], s > 0.65 ? 3 : s > 0.3 ? 2 : 1, SKY_SP);
      star([cx + 6.5, 4.8, cz - 7.5], s > 0.7 ? 2 : 1, WHITE);
    }
    curM = curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = curT = null; nid = gid = 0; strong = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.38 + 2, ry = K * p.r * 1.2 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * INVK;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const idx = row + x;
          if (dep[idx] >= far) continue;
          const sx = (x + 0.5 - OX) * INVK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hlz) : p.mat;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_search_clear_iso;
},
function(){
const ui_sort_asc_iso = (() => {
  // 昇順並び替え　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 46, K = 1.15;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CYAN_SP = hx("#8fe0ff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const barBlue = ramp(["#133375", "#1d56b8", "#3589ed", "#78c3ff", "#d1ecff"]);
  const barGlow = ramp(["#1c76c2", "#38b0ff", "#8fe0ff", "#dff7ff", "#ffffff"]);
  const arrowCyan = ramp(["#2273b0", "#38a8f2", "#7cd8ff", "#d4f6ff", "#ffffff"]);

  function barMat(u, idx) {
    const wave = Math.sin((u * 4.5 - idx * 0.7) * Math.PI);
    return wave > 0.55 ? barGlow : barBlue;
  }

  function build(t) {
    const u = t / N;
    const arrowRise = Math.sin(u * Math.PI * 2) * 3.8;
    rot(Rx(-0.08), [0, 0, 0], [0, 0, 0]);

    // Three ascending blue 3D bar columns (short -> medium -> tall)
    const bars = [
      [-17.5, 13.0, 0],
      [-7.5, 24.0, 1],
      [2.5, 35.0, 2]
    ];
    for (const [bx, h, idx] of bars) {
      const m = barMat(u, idx);
      const bump = m === barGlow ? 1.2 : 0;
      box(bx, 0, -15.5 + (h + bump) * 0.5, 3.6, 4.0, (h + bump) * 0.5, m);
    }

    // Thick crisp cyan-white 3D upward arrow clearly spaced beside the bars (CCW winding in x-z)
    grp(() => {
      const az = arrowRise;
      box(17.5, 0, -2.5 + az, 2.1, 2.6, 9.8, arrowCyan);
      prism(1, -2.6, 2.6, [[8.6, 6.8 + az], [26.4, 6.8 + az], [17.5, 22.8 + az]], arrowCyan);
    }, true);

    if (arrowRise > 2.2) {
      star([17.5, 3.5, 25.0 + arrowRise * 0.4], arrowRise > 3.2 ? 3 : 2, CYAN_SP);
      star([2.5, 4.2, 22.5], 2, WHITE);
    }
    curM = curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = curT = null; nid = gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz, 0, nz) : p.mat;
          if (!r) continue;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_sort_asc_iso;
},
function(){
const ui_sort_desc_iso = (() => {
  // 降順並び替え　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CYAN_SP = hx("#8fe0ff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const barBlue = ramp(["#133375", "#1d56b8", "#3589ed", "#78c3ff", "#d1ecff"]);
  const barGlow = ramp(["#1c76c2", "#38b0ff", "#8fe0ff", "#dff7ff", "#ffffff"]);
  const arrowCyan = ramp(["#2273b0", "#38a8f2", "#7cd8ff", "#d4f6ff", "#ffffff"]);

  function barMat(u, idx) {
    const wave = Math.sin((u * 4.5 - idx * 0.7) * Math.PI);
    return wave > 0.55 ? barGlow : barBlue;
  }

  function build(t) {
    const u = t / N;
    const arrowDrop = -Math.sin(u * Math.PI * 2) * 3.8;
    rot(Rx(-0.08), [0, 0, 0], [0, 0, 0]);

    // Three descending blue 3D bar columns (tall -> medium -> short)
    const bars = [
      [-17.5, 33.0, 0],
      [-7.5, 23.0, 1],
      [2.5, 13.0, 2]
    ];
    for (const [bx, h, idx] of bars) {
      const m = barMat(u, idx);
      const bump = m === barGlow ? 1.2 : 0;
      box(bx, 0, -15.0 + (h + bump) * 0.5, 3.6, 4.0, (h + bump) * 0.5, m);
    }

    // Thick crisp cyan-white 3D downward arrow clearly spaced beside the bars (CCW winding in x-z)
    grp(() => {
      const az = arrowDrop;
      box(17.5, 0, 9.8 + az, 2.1, 2.6, 9.8, arrowCyan);
      prism(1, -2.6, 2.6, [[8.6, 0.2 + az], [17.5, -15.8 + az], [26.4, 0.2 + az]], arrowCyan);
    }, true);

    if (arrowDrop < -2.2) {
      star([17.5, 3.5, -18.5 + arrowDrop * 0.4], arrowDrop < -3.2 ? 3 : 2, CYAN_SP);
      star([-17.5, 4.2, 21.5], 2, WHITE);
    }
    curM = curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = curT = null; nid = gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz, 0, nz) : p.mat;
          if (!r) continue;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_sort_desc_iso;
},
function(){
const ui_pie_chart_iso = (() => {
  // 円グラフ　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42, K = 0.96, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SKY_SP = hx("#bde4ff");

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
    }
    return out;
  }
  function wedge(cx, cy, z0, z1, r, a0, a1, mat, pat) {
    const segs = Math.max(3, Math.ceil((a1 - a0) / 0.48));
    grp(() => {
      for (let i = 0; i < segs; i++) {
        const t0 = a0 + (a1 - a0) * (i / segs);
        const t1 = a0 + (a1 - a0) * ((i + 1) / segs);
        const pts = [
          [cx, cy],
          [cx + Math.cos(t0) * r, cy + Math.sin(t0) * r],
          [cx + Math.cos(t1) * r, cy + Math.sin(t1) * r]
        ];
        const [c, rad] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
        add(0, { pl: polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c, r: rad, mat, pat });
      }
    }, true);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const blue = ramp(["#133475", "#1f5bb8", "#358ef2", "#7dc7ff", "#dff4ff"]);
  const blueHi = ramp(["#1f5bb8", "#358ef2", "#7dc7ff", "#c7ebff", "#ffffff"]);
  const green = ramp(["#14522e", "#208742", "#3ec254", "#7ee86f", "#c9ffab"]);
  const yellow = ramp(["#7d4d0e", "#bd8118", "#f2bc2c", "#ffe066", "#fff7b8"]);
  const red = ramp(["#691220", "#a8222f", "#e64642", "#ff8e7a", "#ffd9cf"]);

  function build(t) {
    const u = t / N;
    // Largest blue wedge slides smoothly out and back in along its bisector angle
    const pop = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
    const outDist = 1.6 + pop * 6.8;
    const sweep = -20 + u * 48;

    const R = 21.0, z0 = -5.5, z1 = 5.5;

    // Three fixed wedges: green, yellow, red
    wedge(0, 0, z0, z1, R, 0.85, 2.28, green);
    wedge(0, 0, z0, z1, R, 2.34, 3.60, yellow);
    wedge(0, 0, z0, z1, R, 3.66, 4.90, red);

    // Hero largest blue wedge popping smoothly outward in viewer-right-front direction
    const bMid = (4.98 + Math.PI * 2 + 0.77) * 0.5;
    const ox = Math.cos(bMid) * outDist, oy = Math.sin(bMid) * outDist;
    wedge(ox, oy, z0 + pop * 0.8, z1 + pop * 2.2, R, 4.98, Math.PI * 2 + 0.77, blue, (x, y, z, _i, nz) => {
      if (nz > 0.5 && Math.abs((x + y * 0.6) - sweep) < 3.6 && pop > 0.25) return blueHi;
      return blue;
    });

    if (pop > 0.68) {
      star([ox + Math.cos(bMid) * 14, oy + Math.sin(bMid) * 14, z1 + 5.5], pop > 0.86 ? 3 : 2, SKY_SP);
      star([ox + Math.cos(bMid + 0.35) * 18, oy + Math.sin(bMid + 0.35) * 18, z1 + 2.0], 1, WHITE);
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = gid = 0; strong = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.38 + 2, ry = K * p.r * 1.2 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * INVK;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const idx = row + x;
          if (dep[idx] >= far) continue;
          const sx = (x + 0.5 - OX) * INVK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, 0, hnz) : p.mat;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_pie_chart_iso;
},
function(){
const ui_line_chart_up_iso = (() => {
  // 上昇折れ線グラフ　12fps・48コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41, K = 1.04, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MINT_SP = hx("#dcffd4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      out.push([ey, 0, -ex, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  const LX = -0.25, LY = 0.5, LZ = 0.82, INV_LL = 1 / Math.hypot(LX, LY, LZ);
  const HALF_INVK = 0.5 * INVK;
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  function addPrismWorld(localPlanes, pts, mat, pat) {
    const M = curM, t = curT;
    let xa = size, xb = 0, ya = size, yb = 0, far = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      let wx = q[0], wy = q[1], wz = q[2];
      if (M) {
        wx = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0];
        wy = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1];
        wz = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2];
      }
      const sx = OX + K * (wx - wy), sy = OY + K * ((wx + wy) * 0.5 - wz), d = wx + wy + wz;
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (d > far) far = d;
    }
    const wpl = new Array((localPlanes.length >> 2) * 6);
    let wi = 0;
    for (let i = 0; i < localPlanes.length; i += 4) {
      let nx = localPlanes[i], ny = localPlanes[i + 1], nz = localPlanes[i + 2], d = localPlanes[i + 3];
      if (M) {
        const lx = nx, ly = ny, lz = nz;
        nx = M[0] * lx + M[1] * ly + M[2] * lz;
        ny = M[3] * lx + M[4] * ly + M[5] * lz;
        nz = M[6] * lx + M[7] * ly + M[8] * lz;
        d += nx * t[0] + ny * t[1] + nz * t[2];
      }
      wpl[wi++] = nx;
      wpl[wi++] = ny;
      wpl[wi++] = nz;
      wpl[wi++] = d;
      wpl[wi++] = nx + ny + nz;
      wpl[wi++] = shade((nx * LX + ny * LY + nz * LZ) * INV_LL);
    }
    prims.push({
      k: 0, pl: wpl, M, t, mat, pat,
      id: gid || ++nid, s: strong ? 1 : 0, far,
      xa: Math.max(2, Math.floor(xa - 1)), xb: Math.min(size - 3, Math.ceil(xb + 1)),
      ya: Math.max(2, Math.floor(ya - 1)), yb: Math.min(size - 3, Math.ceil(yb + 1))
    });
  }
  function prismY(y0, y1, pts, mat, pat) {
    const verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      verts.push([p[0], y0, p[1]], [p[0], y1, p[1]]);
    }
    addPrismWorld(polyPlanes(pts).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), verts, mat, pat);
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const x0 = cx - a, x1 = cx + a, y0 = cy - b, y1 = cy + b, z0 = cz - c, z1 = cz + c;
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const verts = [
      [x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0],
      [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]
    ];
    addPrismWorld(pl, verts, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    const bc = world(cx, cy, cz), r = Math.max(rx, ry, rz);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const sr = K * r * 1.38 + 2, sry = K * r * 1.2 + 2;
    const M = curM;
    const dx = M ? M[0] + M[3] + M[6] : 1, dy = M ? M[1] + M[4] + M[7] : 1, dz = M ? M[2] + M[5] + M[8] : 1;
    prims.push({
      k: 2, c: [cx, cy, cz], e: [rx, ry, rz], dx, dy, dz,
      M, t: curT, mat, id: gid || ++nid, s: strong ? 1 : 0,
      far: bc[0] + bc[1] + bc[2] + r * 1.75,
      xa: Math.max(2, Math.floor(bx - sr)), xb: Math.min(size - 3, Math.ceil(bx + sr)),
      ya: Math.max(2, Math.floor(by - sry)), yb: Math.min(size - 3, Math.ceil(by + sry))
    });
  }
  function segBar(a, b, halfW, y0, y1, mat) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    const nx = (-dz / l) * halfW, nz = (dx / l) * halfW;
    prismY(y0, y1, [[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], mat);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const frameWhite = ramp(["#7c8ca8", "#b5c3db", "#dfe8f5", "#f5f9ff", "#ffffff"]);
  const gridTint = ramp(["#b5c3db", "#ced8e8", "#e1e9f5", "#edf3fa", "#f7faff"]);
  const mintFill = ramp(["#a8deb0", "#c2edc7", "#dbf7df", "#ebffed", "#f7fff8"]);
  const green = ramp(["#13522e", "#208f43", "#42cc58", "#8ef282", "#dcffd4"]);
  const greenGlow = ramp(["#208f43", "#42cc58", "#8ef282", "#dcffd4", "#ffffff"]);

  function build(t) {
    const u = t / N;
    const sweepX = -18 + u * 40;
    const peakBounce = u > 0.6 && u < 0.9 ? Math.sin(((u - 0.6) / 0.3) * Math.PI) * 1.4 : 0;

    rot(Rx(-0.14), [0, 0, 0], [0, 0, -1]);

    grp(() => {
      box(0, -1.8, 0, 20.5, 2.2, 16.5, frameWhite);
      box(0, 0.2, 0, 17.8, 0.5, 13.8, frameWhite, (x, y, z) => {
        if (y > 0.5) {
          let lineZ = -8.5;
          if (x < -4.5) lineZ = -8.5 + (x + 14.5) * 0.8;
          else if (x < 2.5) lineZ = -0.5 - (x + 4.5) * 0.65;
          else lineZ = -5.0 + (x - 2.5) * 1.5;
          if (x > -14.5 && x < 10.5 && z < lineZ && z > -12.0) return mintFill;
          if (Math.abs((z + 12.0) % 6.0) < 0.45 || Math.abs((x + 15.0) % 7.5) < 0.45) return gridTint;
        }
        return frameWhite;
      });
      box(0, 1.4, 15.2, 20.5, 2.0, 1.6, frameWhite);
      box(0, 1.4, -15.2, 20.5, 2.0, 1.6, frameWhite);
      box(-19.2, 1.4, 0, 1.6, 2.0, 15.2, frameWhite);
      box(19.2, 1.4, 0, 1.6, 2.0, 15.2, frameWhite);
    }, true);

    // Razor-sharp straight 3D emerald-green rising polyline segments!
    const pts = [[-14.2, -8.8], [-4.8, -0.8], [2.2, -5.2], [9.8, 5.2]];
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const midX = (pts[i][0] + pts[i + 1][0]) * 0.5;
        segBar(pts[i], pts[i + 1], 1.7, 1.4, 3.8, Math.abs(midX - sweepX) < 6.5 ? greenGlow : green);
      }
      // Crisp enlarged green upward-right arrowhead tip (CCW winding in x-z)
      const ap = peakBounce * 0.7;
      prismY(1.4, 4.4, [
        [5.8, 9.6 + ap],
        [12.8, 2.4 + ap],
        [15.8, 12.6 + ap]
      ], peakBounce > 0.2 ? greenGlow : green);
    }, true);

    // Crisp vertex dots (lower nodes neat & small, top node bouncing cheerfully!)
    for (let i = 0; i < pts.length; i++) {
      const [px, pz] = pts[i];
      const r = i === 3 ? 2.6 + peakBounce * 0.6 : 2.3;
      const m = Math.abs(px - sweepX) < 4.5 || (i === 3 && peakBounce > 0.3) ? greenGlow : green;
      ell(px, 3.2, pz, r, 1.8, r, m);
    }

    if (peakBounce > 0.45) {
      star([17.5, 5.0, 16.5], peakBounce > 0.9 ? 3 : 2, MINT_SP);
      star([9.0, 5.5, 16.0], 1, WHITE);
    }
    curM = curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = curT = null; nid = gid = 0; strong = false;
    build(t);
    prims.sort((a, b) => b.far - a.far);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const M = p.M, tr = p.t, pat = p.pat, mat = p.mat, pid = p.id, ps = p.s, far = p.far;
      const xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      const sxStart = (xa + 0.5 - OX) * INVK * 0.5;
      if (p.k === 0) {
        const P = p.pl, plen = P.length;
        for (let y = ya; y <= yb; y++) {
          const sy = (y + 0.5 - OY) * INVK;
          let X0 = sy + sxStart, Y0 = sy - sxStart;
          let idx = y * size + xa;
          for (let x = xa; x <= xb; x++, idx++, X0 += HALF_INVK, Y0 -= HALF_INVK) {
            if (dep[idx] >= far) continue;
            let lo = -1e9, hi = 1e9, bi = -1;
            for (let i = 0; i < plen; i += 6) {
              const den = P[i + 4], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
              if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
              else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
              else if (num < 0) { bi = -1; break; }
              if (hi < lo) { bi = -1; break; }
            }
            if (bi < 0) continue;
            const dv = X0 + Y0 + 3 * hi;
            if (dv <= dep[idx]) continue;
            let r = mat;
            if (pat) {
              let hlx = X0 + hi, hly = Y0 + hi, hlz = hi;
              if (M) {
                const ax = hlx - tr[0], ay = hly - tr[1], az = hlz - tr[2];
                hlx = M[0] * ax + M[3] * ay + M[6] * az;
                hly = M[1] * ax + M[4] * ay + M[7] * az;
                hlz = M[2] * ax + M[5] * ay + M[8] * az;
              }
              r = pat(hlx, hly, hlz);
            }
            dep[idx] = dv; oid[idx] = pid; hard[idx] = ps;
            col[idx] = r[P[bi + 5]];
            lin[idx] = r[0];
          }
        }
      } else {
        const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
        const ex = p.dx / rx, ey = p.dy / ry, ez = p.dz / rz;
        const A = ex * ex + ey * ey + ez * ez;
        for (let y = ya; y <= yb; y++) {
          const sy = (y + 0.5 - OY) * INVK;
          let X0 = sy + sxStart, Y0 = sy - sxStart;
          let idx = y * size + xa;
          for (let x = xa; x <= xb; x++, idx++, X0 += HALF_INVK, Y0 -= HALF_INVK) {
            if (dep[idx] >= far) continue;
            let ox = X0, oy = Y0, oz = 0;
            if (M) {
              const ax = X0 - tr[0], ay = Y0 - tr[1], az = -tr[2];
              ox = M[0] * ax + M[3] * ay + M[6] * az;
              oy = M[1] * ax + M[4] * ay + M[7] * az;
              oz = M[2] * ax + M[5] * ay + M[8] * az;
            }
            const px0 = (ox - c[0]) / rx, py0 = (oy - c[1]) / ry, pz0 = (oz - c[2]) / rz;
            const B = px0 * ex + py0 * ey + pz0 * ez, C = px0 * px0 + py0 * py0 + pz0 * pz0 - 1, D = B * B - A * C;
            if (D < 0) continue;
            const s = (-B + Math.sqrt(D)) / A;
            const dv = X0 + Y0 + 3 * s;
            if (dv <= dep[idx]) continue;
            const hnx0 = (px0 + s * ex) / rx, hny0 = (py0 + s * ey) / ry, hnz0 = (pz0 + s * ez) / rz;
            const l = Math.hypot(hnx0, hny0, hnz0) || 1;
            let nx = hnx0 / l, ny = hny0 / l, nz = hnz0 / l;
            if (M) {
              const lx = nx, ly = ny, lz = nz;
              nx = M[0] * lx + M[1] * ly + M[2] * lz;
              ny = M[3] * lx + M[4] * ly + M[5] * lz;
              nz = M[6] * lx + M[7] * ly + M[8] * lz;
            }
            dep[idx] = dv; oid[idx] = pid; hard[idx] = ps;
            col[idx] = mat[shade((nx * LX + ny * LY + nz * LZ) * INV_LL)];
            lin[idx] = mat[0];
          }
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_line_chart_up_iso;
},
function(){
const ui_cloud_error_iso = (() => {
  // クラウド同期エラー　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), WARN_SP = hx("#ffd6d1");

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.t) { ox -= p.t[0]; oy -= p.t[1]; oz -= p.t[2]; }
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const cloudWhite = ramp(["#7b8ead", "#adc0dc", "#d6e2f5", "#f2f7ff", "#ffffff"]);
  const red = ramp(["#6b0f1f", "#b51c2e", "#e83535", "#ff7066", "#ffd6d1"]);
  const redLit = ramp(["#96192a", "#d92b36", "#ff524d", "#ff968a", "#fff0ed"]);
  const markWhite = ramp(["#c7d4e8", "#e3ebf7", "#f5f9ff", "#ffffff", "#ffffff"]);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Brief subtle error shiver twice per loop + pulsing red warning medallion
    let shake = 0;
    if ((t >= 6 && t <= 12) || (t >= 22 && t <= 28)) {
      shake = Math.sin(t * 2.8) * 1.4;
    }
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const badgeMat = pulse > 0.62 ? redLit : red;
    const badgeR = 8.4 + pulse * 1.1;

    curT = [shake, 0, Math.sin(ph) * 0.9];

    // Plump fluffy 3D isometric white cloud built from overlapping rounded lobes
    grp(() => {
      // Lower flat-bottom rounded cloud cushion
      box(0, 0, -4.5, 16.5, 9.2, 5.2, cloudWhite);
      // Left puffy lobe
      ell(-14.0, 0, -2.0, 9.6, 9.0, 8.6, cloudWhite);
      // Right puffy lobe
      ell(14.5, 0, -1.6, 9.2, 8.8, 8.4, cloudWhite);
      // Upper-left high crown puff
      ell(-4.5, -0.5, 5.8, 10.6, 9.8, 10.0, cloudWhite);
      // Upper-right secondary puff
      ell(7.5, -0.8, 3.8, 8.6, 8.5, 8.2, cloudWhite);
    }, true);

    // Glossy ruby-red circular warning badge + crisp exclamation mark (!) on viewer-left front face
    curT = [shake * 0.5, 0, Math.sin(ph) * 0.9];
    grp(() => {
      ell(0.5, 10.2, -0.5, badgeR * 1.05, 3.0, badgeR * 1.05, badgeMat, (x, y, z) => {
        if (y < 11.2) return badgeMat;
        const lx = x - 0.5, lz = z + 0.5;
        // Crisp centered pure white exclamation mark (!) on badge face
        if (Math.abs(lx) < 1.85 && lz > -1.0 && lz < 5.6) return markWhite;
        if (Math.hypot(lx, lz + 4.2) < 1.95) return markWhite;
        if (Math.hypot(x + 4.2, z - 3.6) < 1.8) return markWhite;
        return badgeMat;
      });
    }, true);

    if (pulse > 0.78) {
      star([-11.5, 12.5, 9.5], pulse > 0.92 ? 2 : 1, WARN_SP);
      star([12.5, 11.5, 8.5], pulse > 0.92 ? 2 : 1, WHITE);
    }
    curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = curT = null; nid = gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, 0, hnz) : p.mat;
          if (!r) continue;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_cloud_error_iso;
}
]);
