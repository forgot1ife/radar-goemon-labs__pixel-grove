window.pixelBatch("8881-iso",[
function(){
const tool_silver_key_iso = (() => {
  // 銀の鍵　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 40, K = 1.0, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SP = hx("#fff3a8"), ICE_SP = hx("#8ee8ff");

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
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }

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

  const silver = ramp(["#3a4663", "#5c6d91", "#8ea3c4", "#c9daf0", "#f4f9ff"]);
  const brightSilver = ramp(["#6c9ed1", "#9ec6eb", "#d4e8fc", "#ffffff", "#ffffff"]);
  const silverRim = ramp(["#2c364f", "#4f6082", "#7c92b8", "#b2c8e6", "#e6f2ff"]);

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.sin(phase) * 1.4;
    const sweep = -28 + (t / N) * 82;
    // Upright diagonal showcase angle so the hollow oval bow & all 3 teeth shine crisply!
    const M = mul(Rx(-0.18), Ry(0.56 + Math.sin(phase) * 0.04));
    rot(M, [0, 0, 0], [-1.5, 0, 2.0 + bob]);

    const sheen = (x, _y, z) => {
      const d = (x + z * 0.45) - sweep;
      return Math.abs(d) < 4.2 ? brightSilver : silver;
    };

    // Oval bow standing vertically in x-z plane with wide crystal-clear center cutout hole
    const segs = 14, bowCx = -15.5, rxO = 12.6, rzO = 11.2, rxI = 7.4, rzI = 6.2;
    grp(() => {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2 - 0.05;
        const a1 = ((i + 1) / segs) * Math.PI * 2 + 0.05;
        const pts = [
          [bowCx + Math.cos(a1) * rxI, Math.sin(a1) * rzI],
          [bowCx + Math.cos(a0) * rxI, Math.sin(a0) * rzI],
          [bowCx + Math.cos(a0) * rxO, Math.sin(a0) * rzO],
          [bowCx + Math.cos(a1) * rxO, Math.sin(a1) * rzO]
        ];
        prism(1, -2.2, 2.2, pts, silver, sheen);
      }
    }, true);

    // Decorative pommel finial at tail of bow
    ell(-28.4, 0, 0, 2.3, 2.6, 2.6, silverRim, sheen);

    // Chunky sculpted collar rings joining bow to shaft
    grp(() => {
      box(-2.8, 0, 0, 1.9, 3.8, 5.2, silverRim, sheen);
      box(0.0, 0, 0, 1.2, 3.2, 4.1, silver, sheen);
    }, true);

    // Long chunky beveled silver shaft extending right (+x)
    grp(() => {
      box(12.2, 0, 0, 13.0, 2.9, 3.1, silver, sheen);
      ell(25.2, 0, 0, 2.5, 2.8, 3.0, silverRim, sheen);
      // Small ridge band near tip
      box(21.4, 0, 0, 1.0, 3.4, 3.7, silverRim, sheen);
    }, true);

    // Three unmistakable stepped bitting teeth hanging cleanly down (-z)
    grp(() => {
      // Tooth 1 (inner, short)
      box(8.8, 0, -5.8, 2.1, 2.2, 4.2, silver, sheen);
      // Tooth 2 (middle, tall)
      box(14.8, 0, -7.8, 2.2, 2.2, 6.2, silver, sheen);
      // Tooth 3 (outer, stepped medium-tall)
      box(20.6, 0, -6.9, 2.1, 2.2, 5.3, silver, sheen);
    }, true);

    // Crisp traveling sparkles
    const s1 = (t + 2) % N;
    if (s1 < 10) star([-22, 4.5, 9.5], [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][s1], GOLD_SP);
    const s2 = (t + 16) % N;
    if (s2 < 10) star([17.5, 4.5, -12.5], [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][s2], ICE_SP);
    const s3 = (t + 27) % N;
    if (s3 < 8) star([2.5, 4.5, 5.5], [0, 1, 2, 3, 2, 1, 0, 0][s3], WHITE);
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
          const r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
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
return tool_silver_key_iso;
},
function(){
const tool_scroll_magic_iso = (() => {
  // 魔法の巻物　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 44, K = 0.88, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), RUNE_C = hx("#52c7ff"), RUNE_B = hx("#aef0ff"), RUNE_D = hx("#2668cc");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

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
  const LX = -0.26, LY = 0.5, LZ = 0.82, INV_LL = 1 / Math.hypot(LX, LY, LZ);
  const HALF_INVK = 0.5 * INVK;
  function shade(l) { return l > 0.88 ? 4 : l > 0.55 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (ax === 0) verts.push([p[0], p[1], u0], [p[0], p[1], u1]);
      else if (ax === 1) verts.push([p[0], u0, p[1]], [p[0], u1, p[1]]);
      else verts.push([u0, p[0], p[1]], [u1, p[0], p[1]]);
    }
    addPrismWorld(polyPlanes(pts, ax).concat(cap).flat(), verts, mat, pat);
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
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    const bc = world(cx, cy, cz), r = Math.max(rx, ry, rz);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const sr = K * r * 1.38 + 2, sry = K * r * 1.2 + 2;
    const M = curM;
    const dx = M ? M[0] + M[3] + M[6] : 1, dy = M ? M[1] + M[4] + M[7] : 1, dz = M ? M[2] + M[5] + M[8] : 1;
    prims.push({
      k: 2, c: [cx, cy, cz], e: [rx, ry, rz], dx, dy, dz,
      M, t: curT, mat, pat, id: gid || ++nid, s: strong ? 1 : 0,
      far: bc[0] + bc[1] + bc[2] + r * 1.75,
      xa: Math.max(2, Math.floor(bx - sr)), xb: Math.min(size - 3, Math.ceil(bx + sr)),
      ya: Math.max(2, Math.floor(by - sry)), yb: Math.min(size - 3, Math.ceil(by + sry))
    });
  }
  function cylY(cx, cz, y0, y1, r, segs, mat, pat) {
    const pts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    prism(1, y0, y1, pts, mat, pat);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const paper = ramp(["#8a6642", "#b88d5c", "#dbba86", "#f0d9ae", "#fff4d9"]);
  const paperEdge = ramp(["#5e3e24", "#8a6642", "#b88d5c", "#dbba86", "#f0d9ae"]);
  const wood = ramp(["#45251a", "#6f3c25", "#9d5c35", "#c8844c", "#e5ab70"]);
  const gold = ramp(["#7a4b14", "#b87c22", "#e0a932", "#f7d458", "#fff3a6"]);
  const runeHi = ramp(["#2c7be0", "#4da6ff", "#7ee8ff", "#d4f7ff", "#ffffff"]);
  const runeMid = ramp(["#194c9e", "#2668cc", "#459cff", "#82d4ff", "#c4f0ff"]);
  const ribbon = ramp(["#5c162b", "#96243d", "#cc3b52", "#ee6472", "#ff9ea3"]);

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(phase);
    const wave = Math.sin(phase * 2) * 1.1;
    const rollM = mul(Rz(-0.12), Rx(-0.14));
    rot(rollM, [0, 0, 0], [0, 0, 1]);

    // Left and right rolled parchment cylinders + wooden handles & gold finials
    for (const rx of [-15.2, 15.2]) {
      const sway = rx < 0 ? wave * 0.4 : -wave * 0.4;
      grp(() => {
        cylY(rx, 2.5 + sway, -14.8, 14.8, 5.2, 12, paper, (x, y, z) => {
          if (Math.abs(y) > 14.1) {
            const d = Math.hypot(x - rx, z - (2.5 + sway));
            return (Math.floor(d * 1.15) % 2 === 0 && d > 1.7) ? paperEdge : paper;
          }
          if (Math.abs(y) > 11.4 && Math.abs(y) < 13.0) return ribbon;
          return (Math.sin(y * 0.4) > 0.72) ? paperEdge : paper;
        });
      }, true);
      grp(() => {
        cylY(rx, 2.5 + sway, -19.2, 19.2, 2.3, 8, wood);
        ell(rx, -19.6, 2.5 + sway, 3.3, 2.3, 3.3, gold);
        ell(rx, 19.6, 2.5 + sway, 3.3, 2.3, 3.3, gold);
      }, true);
    }

    // Open curved parchment sheet (7 optimized convex prism strips)
    const segs = 7;
    const runeMat = glow > 0.55 ? runeHi : runeMid;
    grp(() => {
      for (let i = 0; i < segs; i++) {
        const u0 = i / segs, u1 = (i + 1) / segs;
        const x0 = -12.6 + u0 * 25.2, x1 = -12.6 + u1 * 25.2;
        const sag0 = -1.6 * Math.sin(u0 * Math.PI) + wave * 0.35 * Math.sin(u0 * Math.PI * 2);
        const sag1 = -1.6 * Math.sin(u1 * Math.PI) + wave * 0.35 * Math.sin(u1 * Math.PI * 2);
        const pts = [[x0, sag0 - 0.9], [x1, sag1 - 0.9], [x1, sag1 + 0.9], [x0, sag0 + 0.9]];
        prism(1, -13.6, 13.6, pts, paper, (x, y, _z, nz) => {
          if (Math.abs(y) > 12.6) return paperEdge;
          if (Math.abs(y) > 10.6 && Math.abs(y) < 11.4) return ribbon;
          if (nz > 0.4) {
            const r = Math.hypot(x, y);
            if (Math.abs(r - 7.4) < 0.85 || Math.abs(r - 3.6) < 0.72) return runeMat;
            if (r < 7.2 && Math.abs(Math.abs(x) + Math.abs(y) - 6.8) < 0.75) return runeMat;
            if (r < 3.2 && (Math.abs(x) < 0.75 || Math.abs(y) < 0.75)) return runeHi;
            if (Math.abs(y) > 9.4 && Math.abs(x) < 8.5 && Math.abs(x) % 2.8 < 1.5) return paperEdge;
          }
          return paper;
        });
      }
    }, true);

    // Floating hovering glowing blue arcane crystal above sigil (CCW winding in x-z)
    const floatZ = 12.5 + Math.sin(phase) * 2.2;
    rot(mul(rollM, Rz(phase)), [0, 0, floatZ], [0, 0, 1]);
    prism(1, -1.8, 1.8, [[-3.8, floatZ], [0, floatZ - 5.2], [3.8, floatZ], [0, floatZ + 5.2]], glow > 0.45 ? runeHi : runeMid);

    rot(rollM, [0, 0, 0], [0, 0, 1]);
    const st1 = (t + 4) % N;
    if (st1 < 18) {
      const p = st1 / 18;
      star([-5 + p * 2, 4, 8 + p * 9], [0, 1, 2, 2, 3, 2, 2, 1, 1, 0][Math.floor(p * 10)], RUNE_B);
    }
    const st2 = (t + 20) % N;
    if (st2 < 18) {
      const p = st2 / 18;
      star([6 - p * 1.5, -5, 7 + p * 10], [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][Math.floor(p * 10)], RUNE_C);
    }
    const st3 = (t + 36) % N;
    if (st3 < 14) {
      const p = st3 / 14;
      star([0.5, -1, 15 + p * 6], [0, 1, 2, 3, 2, 1, 0][Math.floor(p * 7)], RUNE_D);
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
              r = pat(hlx, hly, hlz, P[bi + 2]);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.5 : 6)) { c = lin[j]; break; }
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
return tool_scroll_magic_iso;
},
function(){
const tool_wooden_chest_iso = (() => {
  // 木の宝箱　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.03, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SP = hx("#ffe978"), GLOW = hx("#ffcf4d");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], stamps = [], sparks = [], rays = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
  function shade(l) { return l > 0.88 ? 4 : l > 0.55 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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

  const wood = ramp(["#421e14", "#6b331c", "#995029", "#c47139", "#e39b56"]);
  const woodDark = ramp(["#2e130c", "#4f2414", "#70371c", "#944d28", "#b86b38"]);
  const iron = ramp(["#252a3d", "#454e6b", "#6f7e9e", "#a2b3cf", "#dce8f7"]);
  const gold = ramp(["#784210", "#b8751d", "#e3a329", "#f7cc4a", "#fff2a3"]);
  const glowR = ramp(["#f29b18", "#ffbf29", "#ffe066", "#fff2a3", "#ffffff"]);

  const W = 17.5, D = 12.2, H = 13.5;
  const segs = 7;
  const lidPts = [];
  for (let i = 0; i <= segs; i++) {
    const a = Math.PI * (i / segs);
    lidPts.push([Math.cos(a) * (D + 0.5), H + Math.sin(a) * 10.8 + 1.0]);
  }
  lidPts.push([-D - 0.5, H], [D + 0.5, H]);

  function build(t) {
    // Two energetic lid rattles + subtle continuous hover shimmer on all frames
    let open = 0, hop = 0;
    if (t >= 3 && t <= 12) {
      const u = Math.sin(((t - 3) / 9) * Math.PI);
      open = u * 0.25; hop = u * 1.4;
    } else if (t >= 16 && t <= 28) {
      const u = Math.sin(((t - 16) / 12) * Math.PI);
      open = u * 0.36; hop = u * 2.0;
    } else {
      hop = Math.sin((t / N) * Math.PI * 2) * 0.35;
    }

    curM = null;
    curT = [0, 0, -4 + hop * 0.5];

    // Base wooden box with rich oak planks on BOTH front (+y) AND side (+x) faces + crisp iron borders!
    const bodyPat = (x, y, z, nz) => {
      if (nz > 0.5) return open > 0.04 ? glowR : woodDark;
      // Bottom & top iron rim bands
      if (z < 2.2 || z > H - 1.9) {
        if ((Math.abs(Math.abs(x) - 10) < 0.9 || Math.abs(Math.abs(y) - 5.2) < 0.9) && z < 1.8) return gold;
        return iron;
      }
      // Corner iron vertical straps framing oak wood side & front panels
      if (Math.abs(x) > W - 2.3 && Math.abs(y) > D - 2.4) return iron;
      // Center vertical iron band on front (+y) face
      if (Math.abs(x) < 1.6 && Math.abs(y) > D - 0.5) return iron;
      // Horizontal plank seams wrapping cleanly around wood panels
      if (Math.abs(z - 4.8) < 0.55 || Math.abs(z - 9.0) < 0.55) return woodDark;
      // Subtle iron rivets along corner bands
      if (Math.abs(x) > W - 0.5 && Math.abs(y) > D - 1.8 && Math.abs(z - 6.8) < 0.85) return gold;
      return wood;
    };
    box(0, 0, H / 2, W, D, H / 2, wood, bodyPat);

    if (open > 0.04) {
      box(0, 0, H + 0.4, W - 2.2, D - 2.2, 1.0, glowR);
    }

    // Hinged arched barrel lid with rich wood end-grain & 3 curved iron arch bands
    rot(Rx(-open), [0, -D, H], [0, 0, -4 + hop * 0.8]);
    prism(2, -W - 0.3, W + 0.3, lidPts, wood, (x, y, z) => {
      // Side rim & center iron arched bands
      if (Math.abs(x) > W - 2.2 || Math.abs(x) < 1.7) {
        const ang = Math.atan2(z - (H + 1.0), y);
        if (Math.abs(ang - 0.55) < 0.1 || Math.abs(ang - 1.57) < 0.1 || Math.abs(ang - 2.6) < 0.1) {
          if (Math.abs(x) < 1.1 || Math.abs(x) > W - 1.6) return gold;
        }
        return iron;
      }
      if (z < H + 2.0) return iron;
      const ang = Math.atan2(z - (H + 1.0), y);
      if (Math.abs((ang * 4.5) % 1 - 0.5) > 0.43) return woodDark;
      return wood;
    });
    // Upper gold latch hasp overhanging onto lower lock
    box(0, D + 0.9, H + 0.9, 3.0, 0.9, 2.2, gold);

    // Classic chunky golden front lock plate on viewer-left (+y) face
    curM = null;
    curT = [0, 0, -4 + hop * 0.5];
    grp(() => {
      box(0, D + 0.9, H - 1.6, 4.4, 1.2, 4.6, gold);
      const kp = scr(0, D + 2.1, H - 1.6);
      stamps.push([kp[0], kp[1], kp[2] + 3, [".K.", "KKK", ".K.", ".K."], { K: OUT }]);
    }, true);

    if (open > 0.08) {
      rays.push([scr(-7, D + 1.5, H + 0.5), scr(-11, D + 4.5, H + 6.5)]);
      rays.push([scr(6, D + 1.5, H + 0.5), scr(10, D + 4.0, H + 7.2)]);
      rays.push([scr(W + 1.2, 4, H + 0.5), scr(W + 6.5, 6, H + 5.8)]);
      star([0, D + 3.5, H + 6.2], open > 0.28 ? 3 : 2, GOLD_SP);
      star([-11, D + 3.0, H + 4.5], open > 0.25 ? 2 : 1, WHITE);
    } else {
      const sh = t % 12;
      if (sh < 7) star([-3, D + 2.5, H + 0.5], [0, 1, 2, 3, 2, 1, 0][sh], GOLD_SP);
    }
    curM = curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; stamps = []; sparks = []; rays = []; curM = curT = null; nid = gid = 0; strong = false;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
      }
    }
    for (const [a, b] of rays) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (!col[y * size + x]) put(x, y, k < n * 0.5 ? GOLD_SP : GLOW);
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
return tool_wooden_chest_iso;
},
function(){
const tool_iron_pickaxe_iso = (() => {
  // 鉄のつるはし　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ICE_SP = hx("#9be8ff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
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

  const wood = ramp(["#452316", "#6e3a20", "#9d5a32", "#c9824b", "#e8ae74"]);
  const leather = ramp(["#301d26", "#54333a", "#7c4f4d", "#a66d66", "#cf958a"]);
  const steel = ramp(["#2b3347", "#495675", "#7386ab", "#a8bdd9", "#dce9fa"]);
  const steelHi = ramp(["#6b82ab", "#9db4d6", "#d2e2f7", "#ffffff", "#ffffff"]);

  function build(t) {
    // Smooth anticipation lift and downward mining swing tilt
    const ph = (t / N) * Math.PI * 2;
    const swing = -0.14 + Math.sin(ph - 0.5) * 0.14 + (t > 16 && t < 24 ? Math.sin(((t - 16) / 8) * Math.PI) * 0.16 : 0);
    const glintX = -24 + ((t % N) / N) * 52;
    const M = mul(Rz(-0.18), Ry(swing));
    rot(M, [0, 0, -14], [2, 2, -2]);

    // Sturdy chunky wooden handle with leather grip wrap + pommel cap
    grp(() => {
      box(0, 0, 5.5, 2.7, 2.7, 22.5, wood, (x, y, z) => {
        if (z < -6 && z > -14.5) {
          return (Math.abs((z * 0.75 + x * 0.2) % 2.4) < 0.45) ? wood : leather;
        }
        if ((Math.floor(z * 0.35 + x * 0.9) % 5) === 0) return leather;
        return wood;
      });
      // Slight flared pommel end
      box(0, 0, -16.8, 3.3, 3.3, 1.8, leather);
      // Wood tenon peeking out top of steel eye socket
      box(0, 0, 29.0, 2.2, 2.1, 1.6, wood);
    }, true);

    // Steel center eye socket block wrapping top of handle
    grp(() => {
      box(0, 0, 24.4, 5.2, 4.4, 4.4, steel, (x, y, z) => {
        if (Math.abs(x - glintX) < 3.0) return steelHi;
        if (Math.abs(z - 24.4) < 1.0 && Math.abs(x) < 1.0 && Math.abs(y) > 3.8) return steelHi;
        return steel;
      });
      // Raised collar ring underneath socket
      box(0, 0, 19.6, 3.6, 3.6, 1.2, steel);
    }, true);

    // Twin curved tapered steel pick blades along +-x
    const sheen = (x) => Math.abs(x - glintX) < 3.8 ? steelHi : steel;
    for (const dir of [-1, 1]) {
      grp(() => {
        const segs = 7;
        for (let i = 0; i < segs; i++) {
          const u0 = i / segs, u1 = (i + 1) / segs;
          const x0 = dir * (4.4 + u0 * 20.4), x1 = dir * (4.4 + u1 * 20.4);
          const zMid0 = 25.0 - u0 * u0 * 11.2, zMid1 = 25.0 - u1 * u1 * 11.2;
          const h0 = 3.8 * (1 - u0 * 0.84) + 0.5, h1 = 3.8 * (1 - u1 * 0.84) + 0.5;
          const w = Math.max(0.8, 3.0 * (1 - (u0 + u1) * 0.38));
          const pts = dir > 0
            ? [[x0, zMid0 - h0], [x1, zMid1 - h1 * 0.7], [x1, zMid1 + h1 * 0.7], [x0, zMid0 + h0]]
            : [[x1, zMid1 - h1 * 0.7], [x0, zMid0 - h0], [x0, zMid0 + h0], [x1, zMid1 + h1 * 0.7]];
          prism(1, -w, w, pts, steel, (x, y, z) => {
            if (Math.abs(x) > 19.5) return Math.abs(x - glintX) < 5 ? steelHi : steel;
            return sheen(x);
          });
        }
      }, true);
    }

    // Crisp glint stars at steel tips
    const s1 = (t + 6) % N;
    if (s1 < 9) star([-23.5, 0, 14.5], [0, 1, 2, 3, 2, 1, 1, 0, 0][s1], ICE_SP);
    const s2 = (t + 22) % N;
    if (s2 < 9) star([23.5, 0, 14.5], [0, 1, 2, 3, 2, 1, 1, 0, 0][s2], WHITE);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.5)) { c = lin[j]; break; }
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
return tool_iron_pickaxe_iso;
},
function(){
const tool_wood_torch_iso = (() => {
  // 木のたいまつ　12fps・32コマ（2:1アイソメトリック立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1.04, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK_Y = hx("#ffe96b"), SPARK_O = hx("#ff8a24");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], embers = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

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

  const wood = ramp(["#3d1f14", "#66341f", "#944f2c", "#c2723c", "#e6a05a"]);
  const cloth = ramp(["#362622", "#5e4236", "#8c654d", "#bd926c", "#deb88f"]);
  const iron = ramp(["#2b2d3f", "#454a63", "#646d87", "#8a95ad", "#bcc6d9"]);
  const charred = ramp(["#1e1318", "#3b1c17", "#6e2114", "#a8331a", "#e65e20"]);
  const fireRed = flat("#c72d16");
  const fireOrg = flat("#ff7314");
  const fireYel = flat("#ffdc40");
  const fireWht = flat("#fff8c4");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway1 = Math.sin(ph) * 2.2;
    const sway2 = Math.cos(ph * 2) * 1.4;
    const lift = Math.sin(ph * 2 + 0.5) * 1.8;

    rot(Ry(0.14), [0, 0, -4], [0, 0, -2]);

    // Tapered wooden handle + iron clamp + criss-cross cloth torch head
    grp(() => {
      cyl(0, 0, -18, 5, 3.6, 5.2, wood, (x, y, z) => {
        const a = Math.atan2(y, x);
        return (Math.abs((a * 2.2) % 1) < 0.22 && z < 2) ? charred : wood;
      });
      ell(0, 0, -18, 3.6, 3.6, 2.2, wood);
    }, true);
    cyl(0, 0, 2.5, 5.4, 6.2, 6.5, iron);
    cyl(0, 0, 5.2, 13.8, 6.8, 8.2, cloth, (x, y, z) => {
      if (z > 12.1) return charred;
      const a = Math.atan2(y, x);
      return Math.abs(Math.sin(z * 1.05 + a * 1.4)) > 0.85 ? charred : cloth;
    });
    ell(0, 0, 14.0, 6.6, 6.6, 2.4, charred);

    // Dynamic sculpted 3-tongue fiery flame (vivid orange, bright yellow & crisp white heart!)
    grp(() => {
      // Base outer blazing cup
      cyl(sway1 * 0.1, sway2 * 0.1, 14.2, 22.8, 7.6, 5.8, fireRed, (x, y, z) => {
        const d = Math.hypot(x - sway1 * 0.1, y - sway2 * 0.1);
        if (z < 19.6 && (x < 0 || y > 2)) return fireOrg;
        if (d < 4.5 && z < 18.8) return fireYel;
        return fireRed;
      });
      // Main tall flickering center tongue (cone tapering to a sharp animated tip!)
      cyl(sway1 * 0.45, sway2 * 0.25, 19.0, 32.8 + lift, 6.2, 0.7, fireOrg, (x, _y, z) => {
        return z > 27.5 ? fireRed : z < 23.0 && Math.abs(x - sway1 * 0.3) < 3.0 ? fireYel : fireOrg;
      });
      // Left curling flame tongue
      cyl(-4.4 + sway2 * 0.5, 2.0, 16.0, 26.8 - lift * 0.7, 3.8, 0.6, fireOrg, (_x, _y, z) => z > 23.0 ? fireRed : fireOrg);
      // Right curling flame tongue
      cyl(4.6 + sway1 * 0.4, -1.6, 16.2, 25.0 + lift * 0.7, 3.4, 0.6, fireRed, (_x, _y, z) => z < 21.0 ? fireOrg : fireRed);
      // Bright yellow-white blazing front heart on viewer side
      ell(sway1 * 0.22, 3.8, 19.2, 4.4, 3.6, 4.8, fireYel);
      ell(sway1 * 0.18, 5.6, 17.6, 2.4, 2.1, 2.8, fireWht);
      ell(sway1 * 0.35, 3.4, 23.2, 2.6, 2.2, 3.6, fireYel);
    }, false);

    // Rising glowing ember sparks drifting smoothly upward
    const defs = [
      [0, -4.5, 2.5, 20, 15, SPARK_Y],
      [10, 4.2, -1.5, 22, 16, SPARK_O],
      [21, 0.5, 4.0, 23, 16, SPARK_Y],
      [27, -2.5, -3.5, 21, 14, WHITE]
    ];
    for (const [off, sx, sy, z0, dz, c] of defs) {
      const u = ((t + off) % N) / N;
      const z = z0 + u * dz;
      const x = sx + Math.sin(u * Math.PI * 3 + off) * 3.0;
      const y = sy + Math.cos(u * Math.PI * 2 + off) * 1.8;
      if (u < 0.85) embers.push([scr(x, y, z), u < 0.42 ? 1 : 0, c]);
    }
    curM = curT = null;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; embers = []; curM = curT = null; nid = gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4 + 2, ry = K * p.r * 1.22 + 2;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.5)) { c = lin[j]; break; }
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
    for (const [[ex, ey], big, c] of embers) {
      if (big) {
        put(ex, ey, c); put(ex + 1, ey, SPARK_O); put(ex, ey + 1, SPARK_O); put(ex + 1, ey + 1, c);
      } else {
        put(ex, ey, c);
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
return tool_wood_torch_iso;
},
function(){
const tool_camp_lantern_iso = (() => {
  // キャンプランタン　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1.04, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLOW_SP = hx("#ffe885");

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
  function chain(pts, r, mat, stepMul = 1.25) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * stepMul)));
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

  const red = ramp(["#59101a", "#8f1c25", "#c7302c", "#eb5942", "#ff9675"]);
  const metal = ramp(["#2e3447", "#596480", "#8291ab", "#a8bad4", "#dce7f7"]);
  const brass = ramp(["#6e4312", "#a86d1c", "#de9e2a", "#f7cc54", "#fff2a8"]);
  const glass = ramp(["#5c7c9e", "#8eb0cf", "#c4dcf2", "#e8f5ff", "#ffffff"]);
  const glassHi = ramp(["#e8f5ff", "#f5fbff", "#ffffff", "#ffffff", "#ffffff"]);
  const warmGlow = flat("#ff9e2b");
  const warmCore = flat("#ffdf5c");
  const warmHot = flat("#fffbe0");
  const warmEdge = flat("#e06820");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const sway = Math.sin(ph) * 0.24;

    // Lower flared red lantern fuel tank base
    grp(() => {
      cyl(0, 0, -14.5, -11.5, 13.8, 12.6, red);
      cyl(0, 0, -11.5, -5.2, 12.6, 10.6, red, (_x, _y, z) => Math.abs(z + 8.4) < 0.7 ? metal : red);
      cyl(0, 0, -5.2, -3.2, 11.4, 9.8, metal);
    }, true);

    ell(-6.2, 10.6, -8.2, 2.0, 2.0, 2.0, brass);
    ell(10.8, 2.8, -6.5, 1.8, 1.8, 1.8, brass);

    // Clear glass globe glowing warmly amber-orange inside!
    ell(0, 0, 5.2, 9.8, 9.8, 10.0, glass, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (a > 1.85 && a < 2.22 && z > 1.0 && z < 11.5) return glassHi;
      const dist = Math.hypot(x * 0.85, y * 0.85, (z - 4.4) * 0.82);
      if (dist < 3.6 + pulse * 1.1 && y > -3) return warmHot;
      if (dist < 6.4 + pulse * 1.2 && z < 10.2) return warmCore;
      if (dist < 9.5 + pulse * 1.0 && z < 12.2) return warmGlow;
      if (z < -0.5) return warmEdge;
      return glass;
    });

    // Four sleek red vertical cage bars (using lean cylinders/chains)
    grp(() => {
      for (const a of [0.15, 1.72, 3.29, 4.86]) {
        const cx = Math.cos(a) * 10.8, cy = Math.sin(a) * 10.8;
        cyl(cx, cy, -4.5, 15.0, 1.25, 1.25, red);
      }
      const ring = [];
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ring.push([Math.cos(a) * 11.4, Math.sin(a) * 11.4, 5.2]);
      }
      chain(ring, 0.9, metal, 1.9);
    }, true);

    // Domed vented red top chimney cap + upper collar ring
    grp(() => {
      cyl(0, 0, 14.0, 16.0, 11.2, 11.6, metal);
      cyl(0, 0, 16.0, 20.6, 11.2, 6.2, red, (x, y, z) => {
        const a = Math.atan2(y, x);
        return (z > 17.6 && z < 19.6 && Math.cos(a * 6) > 0.6) ? metal : red;
      });
      cyl(0, 0, 20.6, 23.6, 6.4, 5.2, red);
      cyl(0, 0, 23.6, 25.0, 5.8, 4.4, metal);
    }, true);

    ell(-10.8, 0, 15.8, 1.8, 1.8, 1.8, metal);
    ell(10.8, 0, 15.8, 1.8, 1.8, 1.8, metal);

    rot(Rx(sway), [0, 0, 15.8], [0, 0, 0]);
    const bail = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (i / 10);
      bail.push([Math.cos(a) * 11.4, 0, 15.8 + Math.sin(a) * 15.5]);
    }
    chain(bail, 1.15, metal, 1.6);
    curM = curT = null;

    if (pulse > 0.65) {
      star([-9.5, 11.0, 5.8], pulse > 0.85 ? 2 : 1, GLOW_SP);
      star([11.2, 7.5, 7.2], pulse > 0.9 ? 2 : 1, WHITE);
    }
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
          const r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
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
return tool_camp_lantern_iso;
},
function(){
const tool_coin_pouch_iso = (() => {
  // 金貨の巾着　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 48, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SP = hx("#fff29e");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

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
        const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.7)));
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

  const leather = ramp(["#401e16", "#6b341f", "#9c532e", "#c97942", "#e8a768"]);
  const leatherDark = ramp(["#2c140f", "#4f2516", "#733a20", "#9c532e", "#bd6d39"]);
  const cord = ramp(["#69411b", "#96652c", "#c99442", "#ecc268", "#fff0b3"]);
  const gold = ramp(["#78400c", "#ba7214", "#f0b526", "#ffe359", "#fff9c4"]);
  const goldEdge = ramp(["#592e08", "#8f540c", "#c98b18", "#f0bc30", "#ffe66d"]);

  function build(t) {
    // Cute bouncy hop once per 36-frame loop
    let hop = 0, sqX = 1, sqZ = 1;
    if (t >= 8 && t <= 22) {
      const u = (t - 8) / 14;
      hop = Math.sin(u * Math.PI) * 5.0;
      sqZ = 1 + Math.sin(u * Math.PI) * 0.1;
      sqX = 1 - Math.sin(u * Math.PI) * 0.06;
    } else if (t >= 6 && t < 8) {
      sqZ = 0.92; sqX = 1.06;
    } else if (t > 22 && t <= 25) {
      sqZ = 0.94; sqX = 1.05;
    }

    rot(Rx(0), [0, 0, 0], [-2, -1, hop]);

    // Plump stitched brown leather sack body with gathered creases
    grp(() => {
      ell(0, 0, -2.2, 13.8 * sqX, 13.2 * sqX, 10.6 * sqZ, leather, (x, y, z) => {
        const a = Math.atan2(y, x);
        if (z > 0.5 && Math.sin(a * 6) > 0.72) return leatherDark;
        if (z < -6.5 && z > -8.0) return leatherDark;
        return leather;
      });
      // Slight rounded leather shoulder swell
      cyl(0, 0, 4.2 * sqZ, 8.8 * sqZ, 10.6 * sqX, 7.6 * sqX, leather, (x, y) => {
        const a = Math.atan2(y, x);
        return Math.sin(a * 7) > 0.68 ? leatherDark : leather;
      });
    }, true);

    // Ruffled pleated upper pouch mouth flaring outward
    grp(() => {
      const petals = 8;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        const px = Math.cos(a) * 8.2 * sqX, py = Math.sin(a) * 8.2 * sqX;
        ell(px, py, 13.2 * sqZ, 4.0, 3.6, 4.2 * sqZ, i % 2 === 0 ? leather : leatherDark);
      }
      // Dark interior recess cavity
      cyl(0, 0, 10.5 * sqZ, 13.6 * sqZ, 7.6 * sqX, 8.4 * sqX, leatherDark);
    }, true);

    // Cinched tan drawstring cord wrapped around pouch neck + dangling bow ends
    grp(() => {
      const ring = [];
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        ring.push([Math.cos(a) * 8.3 * sqX, Math.sin(a) * 8.3 * sqX, 9.2 * sqZ]);
      }
      chain(ring, 1.45, cord);
      // Knot and dangling drawstring tails on viewer-left (+y)
      ell(0.5, 9.2 * sqX, 9.0 * sqZ, 2.2, 2.1, 2.0, cord);
      chain([[0.5, 9.2 * sqX, 9.0 * sqZ], [-2.5, 11.4 * sqX, 5.4 * sqZ], [-4.2, 12.6 * sqX, 2.4 * sqZ]], 1.25, cord);
      chain([[0.5, 9.2 * sqX, 9.0 * sqZ], [3.4, 11.0 * sqX, 5.8 * sqZ], [5.4, 12.2 * sqX, 2.8 * sqZ]], 1.25, cord);
      ell(-4.4, 12.8 * sqX, 2.1 * sqZ, 1.6, 1.6, 1.6, cord);
      ell(5.5, 12.4 * sqX, 2.5 * sqZ, 1.6, 1.6, 1.6, cord);
    }, true);

    // Overflowing gleaming gold coins peeking out of the open pouch top
    const topCoins = [
      [-2.2, -1.8, 15.8 * sqZ, 0.35, -0.35],
      [2.6, 1.4, 16.4 * sqZ, -0.4, 0.25],
      [-0.2, 3.6, 15.2 * sqZ, 0.55, 0.1],
      [2.2, -2.5, 17.4 * sqZ, 0.22, 0.45],
      [-3.5, 1.8, 14.8 * sqZ, -0.2, -0.45]
    ];
    for (const [cx, cy, cz, rx, ry] of topCoins) {
      rot(mul(Rx(rx), Ry(ry)), [cx, cy, cz], [-2, -1, hop]);
      cyl(cx, cy, cz - 1.1, cz + 1.1, 4.4, 4.4, gold, (x, y, z, _i, nz) => {
        if (Math.abs(nz) < 0.4) return goldEdge;
        const r = Math.hypot(x - cx, y - cy);
        if (r > 3.2 && r < 4.0) return goldEdge;
        if (Math.abs(x - cx) < 0.9 && Math.abs(y - cy) < 1.9) return goldEdge;
        return gold;
      });
    }

    // Spilled stacked chunky gold coins resting on the isometric ground beside pouch
    rot(Rx(0), [0, 0, 0], [0, 0, 0]);
    const floorCoins = [
      [11.2, 9.8, -10.8, 0, 0],
      [11.2, 9.8, -8.5, 0, 0],
      [15.2, 3.8, -10.8, 0, 0],
      [5.2, 13.8, -10.8, 0, 0],
      [9.4, 13.5, -9.8, 0.28, -0.18]
    ];
    for (const [cx, cy, cz, rx, ry] of floorCoins) {
      rot(mul(Rx(rx), Ry(ry)), [cx, cy, cz], [0, 0, 0]);
      cyl(cx, cy, cz - 1.0, cz + 1.0, 4.8, 4.8, gold, (x, y, z, _i, nz) => {
        if (Math.abs(nz) < 0.4) return goldEdge;
        const r = Math.hypot(x - cx, y - cy);
        if (r > 3.6 && r < 4.4) return goldEdge;
        return gold;
      });
    }

    curM = curT = null;
    // Sparkling gold glints alternating between pouch mouth & spilled coins
    const s1 = (t + 2) % N;
    if (s1 < 10) star([0.5, -2.5, 19.5 + hop], [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][s1], GOLD_SP);
    const s2 = (t + 18) % N;
    if (s2 < 10) star([14.5, 11.5, -6.5], [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s2], WHITE);
    const s3 = (t + 29) % N;
    if (s3 < 8) star([6.5, 17.5, -8.5], [0, 1, 2, 3, 2, 1, 0, 0][s3], GOLD_SP);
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
return tool_coin_pouch_iso;
},
function(){
const tool_compass_classic_iso = (() => {
  // 丸い方位磁針　12fps・48コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42, K = 1.04, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SP = hx("#fff099");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    } else if (p.k === 1) {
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

  const brass = ramp(["#5e3610", "#945e1a", "#cc9028", "#f5c749", "#fff099"]);
  const dial = ramp(["#96a6c2", "#c2cee0", "#e3eaf5", "#f4f7fc", "#ffffff"]);
  const dialTick = ramp(["#4f5b78", "#707e9e", "#94a3c2", "#bac7de", "#dce4f2"]);
  const red = ramp(["#6e1420", "#a61e26", "#d63031", "#f55a51", "#ff9e8f"]);
  const whiteTip = ramp(["#8896b0", "#b8c4d9", "#dce4f2", "#f2f6fc", "#ffffff"]);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Slight wobble of magnetized red needle settling toward north
    const needleAng = -0.78 + Math.sin(ph * 2) * 0.28 * (0.65 + 0.35 * Math.cos(ph));
    const glintPos = -24 + (t / N) * 48;

    const baseM = mul(Rx(-0.46), Ry(-0.14));
    rot(baseM, [0, 0, 0], [0, 0, -1]);

    // Ornate round brass pocket compass case with thick stepped side rim
    grp(() => {
      cyl(0, 0, -5.8, -4.0, 19.6, 21.0, brass);
      cyl(0, 0, -4.0, 3.0, 21.0, 21.0, brass, (x, y, z) => {
        const a = Math.atan2(y, x);
        if (Math.abs(z) < 0.7 && Math.sin(a * 16) > 0.7) return whiteTip;
        return brass;
      });
      cyl(0, 0, 3.0, 5.2, 21.0, 19.6, brass);
    }, true);

    // Top recessed ivory-white dial with cardinal pips & minute ticks (NO letters)
    cyl(0, 0, 4.4, 5.5, 16.8, 16.8, dial, (x, y, z, _i, nz) => {
      if (nz < 0.5) return dialTick;
      const r = Math.hypot(x, y);
      // Outer crisp brass inner rim ring
      if (r > 15.8) return brass;
      // Subtle diagonal glass specular reflection glint sweeping across dial
      if (Math.abs((x + y) - glintPos) < 2.2) return whiteTip;
      // Cardinal diamond pips (north pip red, others dark bronze)
      const a = Math.atan2(y, x);
      const daN = Math.abs(((a - (-0.78) + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (r > 11.4 && r < 15.2 && daN < 0.14) return red;
      if (r > 12.2 && r < 15.2) {
        const step = Math.abs(((a - (-0.78) + Math.PI * 4) % (Math.PI / 2)));
        if (step < 0.08 || step > Math.PI / 2 - 0.08) return brass;
      }
      if (r > 13.0 && r < 15.1) {
        const tick = Math.abs(((a + Math.PI * 4) % (Math.PI / 6)));
        if (tick < 0.045 || tick > Math.PI / 6 - 0.045) return dialTick;
      }
      // Subtle inner compass rose cross hairlines
      if (r < 10.5 && (Math.abs(x * Math.cos(0.78) - y * Math.sin(0.78)) < 0.55 || Math.abs(x * Math.sin(0.78) + y * Math.cos(0.78)) < 0.55)) return dialTick;
      return dial;
    });

    // Brass winding crown + open wire hanging bail ring at north-back edge
    grp(() => {
      cyl(-16.5, -16.5, -2.0, 2.5, 4.2, 4.2, brass);
      const loop = [];
      for (let i = 0; i <= 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        loop.push([-20.2 + Math.cos(a) * 4.5, -20.2 + Math.cos(a) * 4.5, 0.2 + Math.sin(a) * 4.5]);
      }
      chain(loop, 1.35, brass);
    }, true);

    // 3D faceted red/white magnetized diamond needle oscillating smoothly
    const nM = mul(baseM, Rz(needleAng));
    rot(nM, [0, 0, 6.2], [0, 0, -2]);
    grp(() => {
      prism(0, 5.8, 7.6, [[0, -3.5], [13.5, 0], [0, 3.5]], red);
      prism(0, 5.8, 7.6, [[0, 3.5], [-13.5, 0], [0, -3.5]], whiteTip);
    }, true);
    // Center brass pivot pin cap
    rot(baseM, [0, 0, 0], [0, 0, -2]);
    ell(0, 0, 7.8, 2.6, 2.6, 1.6, brass);

    const s1 = (t + 6) % N;
    if (s1 < 10) star([11.5, -12.5, 8.2], [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s1], GOLD_SP);
    const s2 = (t + 28) % N;
    if (s2 < 8) star([-13.5, 11.5, 8.0], [0, 1, 2, 3, 2, 1, 0, 0][s2], WHITE);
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
          const r = p.pat ? p.pat(hlx, hly, hlz, 0, nz) : p.mat;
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
return tool_compass_classic_iso;
},
function(){
const ui_mail_unread_iso = (() => {
  // 未読メール　12fps・36コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), PINK_SP = hx("#ffd4cf");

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
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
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

  const paper = ramp(["#7a8aa8", "#aebcd4", "#dbe5f5", "#f2f7ff", "#ffffff"]);
  const seam = ramp(["#5b6c8c", "#8396b8", "#aabbd4", "#cdd9eb", "#edf2fa"]);
  const red = ramp(["#6b0f1f", "#b81c2e", "#e83535", "#ff6d63", "#ffd4cf"]);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.08;
    const bob = Math.sin(ph * 2) * 1.2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const badgeR = 7.4 + pulse * 1.3;

    const M = mul(Rx(-0.18), Ry(sway));
    rot(M, [0, 0, 0], [-2, 1, bob - 1]);

    // Thick tactile 3D white envelope body standing angled toward viewer-left
    grp(() => {
      box(0, 0, 0, 19.5, 4.6, 13.5, paper, (x, y, z) => {
        // Subtle lower diagonal fold seams on viewer-left (+y) front face
        if (y > 4.1) {
          const lineL = Math.abs((z + 13.5) - (x + 19.5) * 0.62);
          const lineR = Math.abs((z + 13.5) - (19.5 - x) * 0.62);
          if (z < 2 && (lineL < 0.85 || lineR < 0.85)) return seam;
        }
        return paper;
      });
    }, true);

    // Sculpted slightly-raised triangular front envelope flap
    grp(() => {
      const flapPts = [[-19.2, 13.4], [0, -1.6], [19.2, 13.4]];
      prism(1, 4.5, 5.8, flapPts, paper, (x, y, z) => {
        if (Math.abs(z - 13.4) < 0.5) return paper;
        // Subtle crisp bevel edge along V seam
        const d = Math.abs((z + 1.6) - Math.abs(x) * (15.0 / 19.2));
        if (d < 1.1) return seam;
        return paper;
      });
    }, true);

    // Vibrant glossy red spherical unread notification badge sitting cleanly on upper-right corner
    ell(15.2, 3.8, 11.8, badgeR * 0.9, badgeR * 0.68, badgeR * 0.9, red, (x, y, z) => {
      const dx = x - 13.0, dz = z - 14.0;
      if (dx * dx + dz * dz < 4.0 && y > 3.2) return ramp(["#ffd4cf", "#ffe8e5", "#ffffff", "#ffffff", "#ffffff"]);
      return red;
    });

    if (pulse > 0.72) {
      star([20.5, 6.5, 18.0], pulse > 0.9 ? 2 : 1, PINK_SP);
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
return ui_mail_unread_iso;
},
function(){
const ui_mail_open_iso = (() => {
  // 開封済みメール　12fps・48コマ（2:1アイソメトリック立体・文字なし）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1.03, INVK = 1 / K;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(stops) { return stops.map(hx); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SKY_SP = hx("#9ecaff");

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
  const LX = -0.25, LY = 0.5, LZ = 0.82, INV_LL = 1 / Math.hypot(LX, LY, LZ);
  const HALF_INVK = 0.5 * INVK;
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  function buildWorldPrim(localPlanes, pts, mat, pat) {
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
      const den = nx + ny + nz;
      wpl[wi++] = nx;
      wpl[wi++] = ny;
      wpl[wi++] = nz;
      wpl[wi++] = d;
      wpl[wi++] = den;
      wpl[wi++] = shade((nx * LX + ny * LY + nz * LZ) * INV_LL);
    }
    prims.push({
      pl: wpl, M, t, mat, pat,
      id: gid || ++nid, s: strong ? 1 : 0, far,
      xa: Math.max(2, Math.floor(xa - 1)), xb: Math.min(size - 3, Math.ceil(xb + 1)),
      ya: Math.max(2, Math.floor(ya - 1)), yb: Math.min(size - 3, Math.ceil(yb + 1))
    });
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const verts = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (ax === 0) { verts.push([p[0], p[1], u0], [p[0], p[1], u1]); }
      else if (ax === 1) { verts.push([p[0], u0, p[1]], [p[0], u1, p[1]]); }
      else { verts.push([u0, p[0], p[1]], [u1, p[0], p[1]]); }
    }
    buildWorldPrim(polyPlanes(pts, ax).concat(cap).flat(), verts, mat, pat);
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
    buildWorldPrim(pl, verts, mat, pat);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const paper = ramp(["#7a8aa8", "#aebcd4", "#dbe5f5", "#f2f7ff", "#ffffff"]);
  const inner = ramp(["#4e6d94", "#6b8fb8", "#8cb4e0", "#b8d5f2", "#e3f0ff"]);
  const blueLine = ramp(["#1e52a3", "#2966bf", "#4895f0", "#7fbaff", "#c2e0ff"]);
  const letter = ramp(["#8c9cb8", "#c4d0e3", "#e6edf7", "#f7faff", "#ffffff"]);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const lift = 3.2 + Math.sin(ph) * 4.2;
    const flapLean = 0.22 + Math.sin(ph) * 0.06;
    const baseM = Rx(-0.1);

    rot(baseM, [0, 0, 0], [0, 0, -2]);
    grp(() => {
      box(0, -3.2, -1.0, 18.8, 1.6, 12.6, paper, (_x, y) => y > -2.0 ? inner : paper);
      box(-17.8, 0.6, -1.0, 1.1, 4.5, 12.6, paper);
      box(17.8, 0.6, -1.0, 1.1, 4.5, 12.6, paper);
      box(0, 0.6, -12.6, 18.8, 4.5, 1.1, paper);
    }, true);

    rot(Rx(-0.1 + flapLean), [0, -3.2, 11.6], [0, 0, -2]);
    prism(1, -4.4, -2.0, [[-18.6, 11.4], [18.6, 11.4], [0, 27.2]], paper, (_x, y) => y > -2.9 ? inner : paper);

    rot(baseM, [0, 0, 0], [0, 0, -2]);
    box(0, 0.2, 4.8 + lift, 14.0, 1.1, 13.8, letter, (x, y, z) => {
      const lz = z - (4.8 + lift);
      if (y > 0.9 && Math.abs(x) < 10.6) {
        if (lz > 7.8 && lz < 10.2 && x < 2.2) return blueLine;
        if (lz > 4.2 && lz < 5.6) return blueLine;
        if (lz > 1.0 && lz < 2.4 && x < 8.0) return blueLine;
        if (lz > -2.2 && lz < -0.8) return blueLine;
        if (lz > -5.4 && lz < -4.0 && x < 5.2) return blueLine;
      }
      return letter;
    });

    grp(() => {
      const fpat = (x, y, z) => {
        if (y > 4.8 && z < 1) {
          const dL = Math.abs((z + 13.6) - (x + 18.8) * 0.56);
          const dR = Math.abs((z + 13.6) - (18.8 - x) * 0.56);
          if (z < 1 && (dL < 0.85 || dR < 0.85)) return inner;
        }
        return paper;
      };
      prism(1, 3.2, 5.2, [[-18.8, -13.6], [0, -13.6], [0, 0.8], [-18.8, 10.4]], paper, fpat);
      prism(1, 3.2, 5.2, [[0, -13.6], [18.8, -13.6], [18.8, 10.4], [0, 0.8]], paper, fpat);
    }, true);

    const s1 = (t + 4) % N;
    if (s1 < 12 && lift > 2.5) star([-11.5, 2.5, 20.0 + lift * 0.6], [0, 1, 2, 3, 2, 1, 0][Math.floor((s1 / 12) * 7)], SKY_SP);
    const s2 = (t + 22) % N;
    if (s2 < 10) star([15.0, 4.5, 16.5], [0, 1, 2, 3, 2, 1, 0][Math.floor((s2 / 10) * 7)], WHITE);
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
      const P = p.pl, plen = P.length, M = p.M, tr = p.t, pat = p.pat, mat = p.mat;
      const pid = p.id, ps = p.s, far = p.far;
      const xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      const sxStart = (xa + 0.5 - OX) * INVK * 0.5;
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
return ui_mail_open_iso;
}
]);
