window.pixelBatch("9391-iso",[
function(){
const body_wink_eye_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 26], L = [255, 246, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#2b171b"), WHITE = hx("#ffffff");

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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = Math.max(1.2, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const brown = ramp("#522616", 0.56);
  const brow = ramp("#8a4b25", 0.48);
  const sclera = ramp("#f0f5fc", 0.18);
  const iris = ramp("#c2702e", 0.48);
  const pupil = flat("#2c150e");
  const irisGold = flat("#ffd57d");
  const blush = ramp("#f58ea6", 0.25);
  const blushHi = flat("#ffdde4");
  const shine = flat("#ffffff");

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.6;
    let open = 0;
    if (t >= 18 && t < 24) open = (t - 18) / 6;
    else if (t >= 24 && t < 31) open = 1;
    else if (t >= 31 && t < 37) open = 1 - (t - 31) / 6;
    open = open * open * (3 - 2 * open);

    // Orient eye motif gently in 3D isometric angle (slightly turned 3/4 view toward camera!)
    const M = mul(Rz(-Math.PI * 0.25 + 0.24), Rx(-0.78));
    rot(M, [0, 0, 0], [0, 0, bob]);

    // 1. Soft rosy 3D cheek blush pillow tucked gently beneath the eye
    ell(0, 12.2 - open * 1.0, -1.0, 11.4, 4.3, 3.0, blush, (x, y, z) => (x < -1.2 && y < 11.8 && z > 1.0) ? blushHi : blush);

    // 2. Sculpted warm-brown 3D curved eyebrow arch above
    const bLift = open * 3.8 + (1 - open) * Math.sin(ph * 2) * 1.1;
    strong = true;
    chain([
      [-13.5, -10.2 - bLift, 2.0],
      [-5.5, -14.2 - bLift, 2.8],
      [5.5, -14.0 - bLift, 2.5],
      [13.5, -10.5 - bLift, 1.6]
    ], 2.0, 1.7, brow);
    strong = false;

    // 3. Expressive eye: winking smile crescent OR blinking open glossy brown 3D eye!
    if (open > 0.25) {
      const ry = 2.8 + open * 9.0;
      ell(0, -1.0, 0.0, 16.0, ry, 4.8, sclera, (x, y, z) => {
        if (z < 0.8) return sclera;
        const dx = x / 8.5, dy = (y + 1.0) / Math.min(ry, 9.0);
        const d = Math.hypot(dx, dy);
        if (d < 1.0) {
          if (Math.hypot(x + 3.0, y + 3.0) < 2.5 && ry > 5) return shine;
          if (Math.hypot(x - 3.4, y - 1.8) < 1.4 && ry > 5) return shine;
          if (d < 0.42) return pupil;
          if (dy > 0.35 && d < 0.78) return irisGold;
          return iris;
        }
        return sclera;
      });
      strong = true;
      chain([
        [-16.8, 0.4, 2.0],
        [-9.2, -ry * 0.85, 3.1],
        [0.0, -ry * 1.05, 3.5],
        [9.2, -ry * 0.82, 3.1],
        [16.8, 0.4, 2.0]
      ], 2.4, 2.1, brown);
      chain([[12.2, -ry * 0.65, 2.8], [18.2, -ry * 1.15, 2.0]], 1.55, 0.75, brown);
      chain([[15.0, -ry * 0.2, 2.4], [20.2, -ry * 0.55, 1.6]], 1.4, 0.7, brown);
      strong = false;
    } else {
      // Adorable plump glossy warm-chocolate-brown winking smile arc in 3D!
      strong = true;
      chain([
        [-16.8, 3.0, 1.5],
        [-9.2, -4.0, 2.9],
        [0.0, -6.6, 3.6],
        [9.2, -4.0, 2.9],
        [16.8, 3.0, 1.5]
      ], 2.8, 2.8, brown);
      // Sleek tapered outer corner lashes tucked gracefully into outer wink curve!
      chain([[13.2, -2.2, 2.8], [18.2, -6.2, 2.1]], 1.5, 0.75, brown);
      chain([[15.5, 1.2, 2.3], [20.0, -0.8, 1.6]], 1.35, 0.7, brown);
      strong = false;
      ell(-4.6, -6.1, 6.2, 2.0, 0.9, 0.85, shine);
    }

    // Twinkling golden star glints!
    const sp1 = [1, 2, 3, 4, 3, 2, 1, 0][Math.floor(((t + 2) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(((t + 28) % 48) / 6)];
    if (sp1 > 0) { const s = scr(18.5, -15.5, 4.0); sparks.push([s[0], s[1], Math.min(3, sp1), hx("#ffd84d")]); }
    if (sp2 > 0) { const s = scr(-18.5, 11.5, 3.0); sparks.push([s[0], s[1], sp2, hx("#ffd84d")]); }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
return body_wink_eye_iso;
},
function(){
const body_thumbs_up_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [62, 24, 34], L = [255, 246, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#26171d"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], rays = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = Math.max(1.5, Math.min(r0, r1) * 0.68), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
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
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const skin = ramp("#f5b895", 0.46);
  const nail = ramp("#ffe6e3", 0.25);
  const jacket = ramp("#2c74cc", 0.54);
  const cuff = ramp("#e8f0f8", 0.24);
  const gold = ramp("#ffd448", 0.42);

  function render(t) {
    prims = []; sparks = []; rays = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    let lift = 0, flash = 0;
    if (t >= 10 && t < 15) lift = -((t - 10) / 5) * 2.5;
    else if (t >= 15 && t < 24) {
      const u = (t - 15) / 9;
      lift = -2.5 + Math.sin(u * Math.PI * 0.5) * 8.0;
      flash = Math.sin(u * Math.PI);
    } else if (t >= 24 && t < 36) {
      const u = (t - 24) / 12;
      lift = 5.5 * (1 - u) + Math.sin(u * Math.PI * 2) * 1.3 * (1 - u);
      flash = Math.max(0, 0.5 * (1 - u * 1.5));
    } else {
      lift = Math.sin((t / N) * Math.PI * 2) * 1.0;
    }

    const M = mul(Rz(-0.42), Ry(-0.08 + lift * 0.015));
    rot(M, [0, 0, 0], [0, 2, 1.5 + lift]);

    // 1. Blue jacket sleeve + white shirt cuff coming from left-back!
    const armM = mul(M, Ry(Math.PI * 0.5));
    rot(armM, [-14, 0, 1.5], [0, 2, 1.5 + lift]);
    strong = true;
    cyl(-14, 0, -10.0, -1.5, 11.4, 11.0, jacket);
    cyl(-14, 0, -1.5, 3.8, 10.2, 9.8, cuff);
    strong = false;
    rot(M, [0, 0, 0], [0, 2, 1.5 + lift]);
    ell(-19.5, 8.8, -5.0, 2.0, 1.8, 2.0, gold);

    // 2. Warm plump sculpted 3D palm!
    ell(1.5, 0.5, 1.5, 12.2, 8.6, 12.5, skin);

    // 3. Proud upward-pointing 3D THUMB + glossy side nail!
    strong = true;
    chain([[-1.5, 0.5, 9.5], [1.5, 0.0, 20.5], [2.5, -0.5, 28.0]], 6.2, 4.9, skin);
    ell(4.6, 2.2, 27.6, 2.1, 1.6, 3.0, nail);
    strong = false;

    // 4. Four chunky curled 3D fingers stacked cleanly along front-right side!
    const fZ = [9.5, 3.2, -3.1, -9.2];
    const fR = [4.0, 4.1, 3.9, 3.5];
    const fL = [11.5, 12.5, 11.5, 9.8];
    for (let i = 0; i < 4; i++) {
      strong = true;
      chain([[7.0, 3.6, fZ[i]], [fL[i] + 2.2, 4.6, fZ[i]]], fR[i], fR[i] - 0.3, skin);
      strong = false;
    }

    // Golden power pop rays & twinkling sparkle around thumb!
    if (flash > 0.2 || (t % 24 < 6)) {
      const top = scr(2.5, -0.5, 33.5);
      const ln = flash > 0.6 ? 6 : 4;
      const rc = flash > 0.6 ? hx("#fff5bd") : hx("#ffd94a");
      rays.push([top[0], top[1] - 2, -Math.PI * 0.5, ln, rc]);
      rays.push([top[0] - 9, top[1] + 2, -Math.PI * 0.78, ln - 1, rc]);
      rays.push([top[0] + 9, top[1] + 2, -Math.PI * 0.22, ln - 1, rc]);
    }
    const spR = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 34) % 48) / 6)];
    if (spR > 0) { const s = scr(13, -3, 29); sparks.push([s[0], s[1], spR, hx("#ffd94a")]); }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [rx, ry, ang, ln, rc] of rays) {
      for (let k = 0; k < ln; k++) {
        put(Math.round(rx + Math.cos(ang) * k), Math.round(ry + Math.sin(ang) * k), k === 0 ? WHITE : rc);
      }
    }
    for (const q of sparks) {
      const r = q[2];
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
return body_thumbs_up_iso;
},
function(){
const body_pointing_finger_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [62, 24, 34], L = [255, 246, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#26171d"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], rays = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = Math.max(1.5, Math.min(r0, r1) * 0.68), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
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
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const skin = ramp("#f5b895", 0.46);
  const nail = ramp("#ffe6e3", 0.25);
  const teal = ramp("#2c8ba3", 0.54);
  const cuff = ramp("#e8f0f8", 0.24);
  const gold = ramp("#ffd448", 0.42);

  function render(t) {
    prims = []; sparks = []; rays = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    let push = 0, tapGlow = 0;
    const bob = Math.sin(ph) * 1.1;
    if (t >= 10 && t < 18) {
      const u = (t - 10) / 8;
      push = Math.sin(u * Math.PI) * 3.8;
      tapGlow = u > 0.25 && u < 0.8 ? 1 : 0;
    } else if (t >= 20 && t < 29) {
      const u = (t - 20) / 9;
      push = Math.sin(u * Math.PI) * 4.5;
      tapGlow = u > 0.2 && u < 0.88 ? 2 : 0;
    } else {
      push = Math.sin(ph * 2) * 0.8;
    }

    // Orient hand pointing cleanly rightward across isometric view!
    const M = Rz(-Math.PI * 0.25);
    rot(M, [0, 0, 0], [-2 + push * 0.65, -push * 0.65, bob]);

    // 1. Teal jacket sleeve & white shirt cuff on left wrist
    const armM = mul(M, Ry(Math.PI * 0.5));
    rot(armM, [-11.5, 0, 0], [-2 + push * 0.65, -push * 0.65, bob]);
    strong = true;
    cyl(-11.5, 0, -6.5, -1.6, 9.6, 9.2, teal);
    cyl(-11.5, 0, -1.6, 2.2, 8.8, 8.4, cuff);
    strong = false;
    rot(M, [0, 0, 0], [-2 + push * 0.65, -push * 0.65, bob]);
    ell(-14.8, 6.8, -4.4, 1.6, 1.6, 1.6, gold);

    // 2. Plump rounded palm
    ell(-1.5, 0.5, -1.0, 9.6, 7.6, 11.2, skin);

    // 3. Long straight extended INDEX FINGER pointing crisp right!
    strong = true;
    chain([[2.2, 0.0, 5.8], [16.8, 0.0, 5.8]], 4.1, 3.6, skin);
    ell(17.9, 1.3, 7.4, 2.0, 1.4, 1.3, nail);
    strong = false;

    // 4. Three curled fingers tucked neatly underneath index finger
    const curls = [[1.8, 9.2, -1.0, 3.5], [1.4, 7.6, -6.8, 3.3], [1.0, 5.2, -11.8, 3.0]];
    for (const [x0, x1, cz, r] of curls) {
      strong = true;
      chain([[x0, 2.8, cz], [x1, 3.6, cz]], r, r - 0.3, skin);
      strong = false;
    }

    // 5. Resting thumb curled neatly over upper side of palm
    strong = true;
    chain([[-3.6, 3.8, 6.0], [1.0, 5.8, 10.2], [5.8, 6.0, 8.2]], 3.6, 3.0, skin);
    strong = false;

    // Golden double-tap pulse lines & sparkle right at pointing tip!
    const tipS = scr(21.2, 0.0, 5.8);
    if (tapGlow > 0) {
      const ln = tapGlow === 2 ? 5 : 4;
      const rc = tapGlow === 2 ? hx("#fff6bf") : hx("#ffd94a");
      rays.push([tipS[0] + 2, tipS[1], 0, ln, rc]);
      rays.push([tipS[0], tipS[1] - 7, -0.5, ln - 1, rc]);
      rays.push([tipS[0], tipS[1] + 7, 0.5, ln - 1, rc]);
      sparks.push([tipS[0] - 2, tipS[1] - 11, tapGlow === 2 ? 3 : 2, hx("#ffd94a")]);
    } else {
      const spR = [0, 1, 2, 2, 1, 0, 0, 0][Math.floor(((t + 4) % 48) / 6)];
      if (spR > 0) sparks.push([tipS[0] - 2, tipS[1] - 10, spR, hx("#ffd94a")]);
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [rx, ry, ang, ln, rc] of rays) {
      for (let k = 0; k < ln; k++) {
        put(Math.round(rx + Math.cos(ang) * k), Math.round(ry + Math.sin(ang) * k), k === 0 ? WHITE : rc);
      }
    }
    for (const q of sparks) {
      const r = q[2];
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
return body_pointing_finger_iso;
},
function(){
const body_clapping_hands_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [62, 24, 34], L = [255, 246, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#26171d"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], rays = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = Math.max(1.5, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const skinF = ramp("#f5b895", 0.45);
  const skinB = ramp("#d68e74", 0.5);

  function buildHand(mat, side) {
    // Plump wrist & rounded palm
    ell(0, 0, 5.5, 4.6, 8.4, 10.6, mat);
    // Outstretched thumb
    strong = true;
    chain([[0, -7.2 * side, 7.5], [0, -12.8 * side, 16.2]], 3.7, 2.9, mat);
    // Four fanned fingers reaching up!
    chain([[0, -5.2, 14.5], [0, -6.5, 29.0]], 2.7, 2.2, mat);
    chain([[0, -1.6, 15.8], [0, -2.0, 32.5]], 2.8, 2.3, mat);
    chain([[0, 2.1, 15.0], [0, 2.6, 30.8]], 2.6, 2.1, mat);
    chain([[0, 5.4, 13.0], [0, 6.8, 25.4]], 2.3, 1.85, mat);
    strong = false;
  }

  function render(t) {
    prims = []; sparks = []; rays = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const c = t % 16;
    let spread = 0, pop = 0;
    if (c < 5) { const u = c / 5; spread = (1 - u * u) * 0.25; pop = c >= 4 ? 1 : 0; }
    else if (c < 8) { spread = 0; pop = c === 5 || c === 6 ? 2 : 1; }
    else { const u = (c - 8) / 8; spread = Math.sin(u * Math.PI * 0.5) * 0.25; }

    const bob = Math.sin((t / N) * Math.PI * 6) * 1.1;
    const sep = spread * 8.5;
    const tilt = 0.16 + spread * 0.5;

    // 1. Rear palm (slightly back & warmer darker tone!)
    const backM = mul(Rz(-Math.PI * 0.25 + 0.14), Ry(tilt));
    rot(backM, [0, 0, 0], [3.5 + sep * 0.55, -2.0 - sep * 0.55, bob + 1.8]);
    buildHand(skinB, -1);

    // 2. Front clapping palm (angled warmly forward!)
    const frontM = mul(Rz(-Math.PI * 0.25 + 0.14), Ry(-tilt));
    rot(frontM, [0, 0, 0], [-3.2 - sep * 0.55, 2.0 + sep * 0.55, bob]);
    buildHand(skinF, 1);

    // Crisp yellow clap sound rays & sparkles!
    if (pop > 0) {
      const ln = pop === 2 ? 6 : 4;
      const rc = pop === 2 ? hx("#fff5ad") : hx("#ffd43b");
      rays.push([28, 16, -Math.PI * 0.72, ln, rc]);
      rays.push([40, 12, -Math.PI * 0.5, ln, rc]);
      rays.push([52, 16, -Math.PI * 0.28, ln, rc]);
      if (pop === 2) {
        rays.push([19, 25, -Math.PI * 0.88, 4, hx("#ffd43b")]);
        rays.push([60, 25, -Math.PI * 0.12, 4, hx("#ffd43b")]);
        sparks.push([40, 7, 2, hx("#ffd43b")]);
      }
    } else if (c > 11) {
      sparks.push([58, 16, 2, hx("#ffd43b")]);
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [rx, ry, ang, ln, rc] of rays) {
      for (let k = 0; k < ln; k++) {
        put(Math.round(rx + Math.cos(ang) * k), Math.round(ry + Math.sin(ang) * k), k === 0 ? WHITE : rc);
      }
    }
    for (const q of sparks) {
      const r = q[2];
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
return body_clapping_hands_iso;
},
function(){
const body_ear_listen_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 41, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [58, 22, 30], L = [255, 246, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#26171d");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = Math.max(1.3, Math.min(r0, r1) * 0.68), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  const skin = ramp("#f0a686", 0.46);
  const inner = ramp("#b55c4e", 0.46);
  const canal = ramp("#662828", 0.4);
  const waveHi = ramp("#62ccfa", 0.36);
  const waveMid = ramp("#2b8be0", 0.42);
  const waveLo = ramp("#1857a8", 0.42);

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const perk = Math.sin(ph * 2) * 1.1;

    const M = mul(Rz(-Math.PI * 0.25 + 0.22), Rx(-0.82));
    rot(M, [0, 0, 0], [-10, -2, perk]);

    // 1. Sculpted soft outer ear shell (cupped backing)
    ell(-2.0, -1.0, -2.5, 11.8, 17.5, 4.6, skin);
    ell(-3.0, -11.5, -1.8, 11.2, 8.8, 4.4, skin);
    // 2. Plump soft hanging earlobe sphere at bottom!
    ell(-5.5, 16.5, -0.5, 7.6, 6.8, 4.8, skin);
    // 3. Recessed warm inner concha bowl
    ell(-1.0, 2.0, 1.0, 6.8, 10.6, 2.8, inner);
    ell(0.5, 4.0, 1.8, 3.2, 3.6, 2.2, canal);

    // 4. Sculpted outer helix C-rim & inner antihelix winding fold!
    strong = true;
    chain([
      [3.5, -7.5, 1.8],
      [0.5, -16.5, 2.6],
      [-7.5, -16.0, 2.8],
      [-12.0, -6.5, 2.6],
      [-11.2, 5.5, 2.2],
      [-8.5, 14.5, 2.0]
    ], 3.1, 2.6, skin);
    chain([
      [0.5, -9.0, 2.4],
      [-5.2, -5.5, 2.8],
      [-5.5, 2.5, 2.6],
      [-2.5, 9.5, 2.2]
    ], 2.2, 1.9, skin);
    // Tragus bump near front ear canal opening
    ell(4.0, 4.0, 2.4, 2.8, 3.6, 2.4, skin);
    strong = false;

    // 5. Three curved blue 3D sound-wave arcs gliding smoothly INWARD toward ear canal!
    for (let k = 0; k < 3; k++) {
      const p = ((1 - ((t / 24) + k / 3) % 1) + 1) % 1;
      const env = Math.sin(p * Math.PI);
      if (env < 0.14) continue;
      const R = 10.5 + p * 21.0;
      const span = 0.92 + p * 0.25;
      const rad = 1.35 + env * 1.15;
      const wm = env > 0.65 ? waveHi : env > 0.35 ? waveMid : waveLo;
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const a = -span * 0.5 + (i / 6) * span;
        pts.push([3.0 + Math.cos(a) * R, 3.0 + Math.sin(a) * R, 1.5]);
      }
      strong = true;
      chain(pts, rad * 0.72, rad * 0.72, wm);
      strong = false;
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return body_ear_listen_iso;
},
function(){
const body_bicep_strong_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [62, 22, 32], L = [255, 246, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#26171d"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], rays = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = Math.max(1.5, Math.min(r0, r1) * 0.68), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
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
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const skin = ramp("#f0a884", 0.48);
  const red = ramp("#db3940", 0.52);

  function render(t) {
    prims = []; sparks = []; rays = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    let flex = 0;
    if (t >= 8 && t < 18) flex = Math.sin(((t - 8) / 10) * Math.PI * 0.5);
    else if (t >= 18 && t < 28) flex = 1.0 - Math.sin((t - 18) * 0.8) * 0.08;
    else if (t >= 28 && t < 40) { const u = (t - 28) / 12; flex = 1 - u * u * (3 - 2 * u); }

    const M = Rz(-Math.PI * 0.25);
    rot(M, [0, 0, 0], [-2, 0, -2]);

    // 1. Rolled-up red T-shirt sleeve wrapping seamlessly around left shoulder!
    rot(M, [0, 0, 0], [-2, 0, -2]);
    strong = true;
    chain([[-21.5, 0, -2.5], [-14.0, 0, -2.5]], 9.6, 9.4, red);
    ell(-13.0, 0, -2.5, 3.0, 10.6, 10.6, red);
    strong = false;

    // 2. Horizontal muscular upper arm + swelling proud BICEP peak!
    chain([[-11.5, 0, -2.5], [13.5, 0, -2.0]], 8.4, 7.6, skin);
    ell(-3.0, 0, 5.2 + flex * 1.4, 10.2, 7.8, 7.2 + flex * 2.5, skin);

    // 3. Sculpted powerful upright FOREARM angled slightly inward when flexing
    const fx = 12.5 - flex * 2.8, fz = 19.5 + flex * 1.5;
    chain([[13.5, 0, -2.0], [fx, 0, fz]], 7.8, 6.2, skin);

    // 4. Clenched sturdy FIST curled toward shoulder with 3 knuckle bumps!
    const fX = fx - 5.2, fZ = fz + 4.8;
    strong = true;
    ell(fX, 0, fZ, 7.6, 6.4, 6.8, skin);
    for (const kz of [-2.4, 0.6, 3.6]) {
      ell(fX - 5.6, 2.2, fZ + kz, 2.8, 2.4, 1.9, skin);
    }
    chain([[fX - 1.5, 4.4, fZ - 3.0], [fX + 2.8, 5.0, fZ + 0.5]], 2.7, 2.4, skin);
    strong = false;

    // Yellow power-flash spikes & stars above flexing bicep!
    if (flex > 0.42) {
      const pk = scr(-3.0, 0, 15.0 + flex * 3.5);
      const ln = flex > 0.8 ? 6 : 4;
      const rc = flex > 0.8 ? hx("#fff5bd") : hx("#ffd947");
      rays.push([pk[0], pk[1], -Math.PI * 0.5, ln, rc]);
      rays.push([pk[0] - 8, pk[1] + 4, -Math.PI * 0.78, ln - 1, rc]);
      rays.push([pk[0] + 8, pk[1] + 4, -Math.PI * 0.25, ln - 1, rc]);
      sparks.push([pk[0] - 14, pk[1] - 2, flex > 0.8 ? 3 : 2, hx("#ffd947")]);
      if (flex > 0.8) {
        const s2 = scr(fx + 5, 0, fZ + 7);
        sparks.push([s2[0], s2[1], 2, hx("#ffd947")]);
      }
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [rx, ry, ang, ln, rc] of rays) {
      for (let k = 0; k < ln; k++) {
        put(Math.round(rx + Math.cos(ang) * k), Math.round(ry + Math.sin(ang) * k), k === 0 ? WHITE : rc);
      }
    }
    for (const q of sparks) {
      const r = q[2];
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
return body_bicep_strong_iso;
},
function(){
const sci_atom_model_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 18, 48], L = [255, 250, 240];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#16192c"), WHITE = hx("#ffffff");

  let prims = [], lines = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function ell(cx, cy, cz, r, mat) {
    prims.push({ c: [cx, cy, cz], r, mat, id: gid || ++nid, s: strong, bc: [cx, cy, cz] });
  }
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  const red = ramp("#db323d", 0.5);
  const rose = ramp("#e66789", 0.46);
  const blue = ramp("#308ce6", 0.52);
  const cyan = ramp("#3cd4f2", 0.36);
  const trail1 = hx("#8eeeff");
  const trail2 = hx("#c9f4ff");

  // Three genuinely 3D orthonormal tilted orbital rings!
  function orbitPt(idx, a) {
    const R = 24.0, r = 9.0;
    const lx = Math.cos(a) * R, ly = Math.sin(a) * r;
    const roll = idx === 0 ? -0.52 : idx === 1 ? 0.52 : Math.PI * 0.5;
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const rx = lx * cr - ly * sr;
    const rz = lx * sr + ly * cr;
    // Map cleanly into 3D space with tilted depth plane so viewer sees real 3D front/back passing!
    const depth = Math.sin(a) * 12.0;
    const s = 0.7071;
    // screen right = (+s, -s, 0), screen up = (0,0,1), depth toward viewer = (+1,+1,1)
    return [rx * s + depth * 0.577, -rx * s + depth * 0.577, rz + depth * 0.577];
  }

  function render(t) {
    prims = []; lines = []; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) * 0.45;

    // 1. Clustered 3D red & rose atomic nucleus!
    gid = 1;
    ell(-3.4, 2.0, 2.2, 4.7, rose);
    ell(3.5, -1.8, 2.0, 4.6, red);
    ell(-2.4, -2.8, -3.2, 4.5, red);
    ell(2.6, 3.0, -2.8, 4.7, rose);
    ell(0.0, 0.0, 0.0, 5.4 + pulse, red);
    gid = 0;

    // 2. Three smooth 3D tilted blue orbits & glowing trailing electrons!
    const phases = [0.0, 2.1, 4.2];
    const steps = 64;
    for (let o = 0; o < 3; o++) {
      const eTheta = ph + phases[o];
      for (let i = 0; i < steps; i++) {
        const a0 = (i / steps) * Math.PI * 2;
        const a1 = ((i + 1) / steps) * Math.PI * 2;
        const p0 = orbitPt(o, a0);
        const p1 = orbitPt(o, a1);
        const diff = ((eTheta - a0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const tr = diff < 0.9 ? 1 - diff / 0.9 : 0;
        const c = tr > 0.65 ? WHITE : tr > 0.3 ? trail2 : tr > 0.06 ? trail1 : Math.sin(a0) >= 0 ? blue[2] : blue[1];
        lines.push([scr(p0[0], p0[1], p0[2]), scr(p1[0], p1[1], p1[2]), c, Math.sin(a0) >= 0 ? 1.55 : 1.25]);
      }
      // Orbiting 3D glowing cyan electron particle!
      const ep = orbitPt(o, eTheta);
      strong = true;
      ell(ep[0], ep[1], ep[2], 3.8, cyan);
      strong = false;
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const c = p.c, rad = p.r, r2 = rad * rad;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const vx = X0 - c[0], vy = Y0 - c[1], vz = -c[2];
          const B = vx + vy + vz, C = vx * vx + vy * vy + vz * vz - r2, D = B * B - 3 * C;
          if (D < 0) continue;
          const s = (-B + Math.sqrt(D)) / 3;
          const dv = X0 + Y0 + 3 * s;
          if (dv <= dep[i]) continue;
          const nx = (vx + s) / rad, ny = (vy + s) / rad, nz = (vz + s) / rad;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
        }
      }
    }
    // Depth-buffered 3D blue orbital rings!
    for (const [a, b, c, rad] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const rInt = Math.floor(rad);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const cx0 = Math.round(a[0] + (b[0] - a[0]) * u);
        const cy0 = Math.round(a[1] + (b[1] - a[1]) * u);
        const dv = a[2] + (b[2] - a[2]) * u;
        for (let dy = -rInt; dy <= rInt; dy++) {
          for (let dx = -rInt; dx <= rInt; dx++) {
            if (dx * dx + dy * dy > rad * rad) continue;
            const x = cx0 + dx, y = cy0 + dy;
            if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
            const i = y * size + x;
            if (dv > dep[i]) {
              dep[i] = dv;
              col[i] = c;
              lin[i] = blue[0];
              oid[i] = 500;
            }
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
        if (oid[i] < 500) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sci_atom_model_iso;
},
function(){
const sci_reflector_scope_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 24, 42], L = [252, 254, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#161a29"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = Math.max(1.5, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
    }
    let s;
    if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const bodyW = ramp("#e8eff5", 0.34);
  const dark = ramp("#30364c", 0.5);
  const steel = ramp("#96a8c2", 0.48);
  const mirror = ramp("#4a98db", 0.42);
  const brass = ramp("#c99430", 0.45);
  const shine = flat("#ffffff");
  const mirrorDark = flat("#182848");

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const gleam = ((t % N) / N) * 44 - 22;

    // 1. Sturdy dark charcoal 3-legged tripod standing symmetrically on ground!
    for (let i = 0; i < 3; i++) {
      const a = 0.45 + (i * Math.PI * 2) / 3;
      const fx = Math.cos(a) * 16.5, fy = Math.sin(a) * 16.5;
      chain([[0, 0, 22.5], [fx, fy, 1.5]], 1.75, 1.25, dark);
      ell(fx, fy, 1.0, 2.2, 2.2, 1.2, dark);
    }
    // Silver triangular spreader tray connecting tripod legs
    cyl(0, 0, 9.5, 11.2, 9.5, 9.5, steel);

    // 2. Equatorial mounting hub, brass knob & counterweight rod!
    strong = true;
    ell(0, 0, 24.5, 4.8, 4.8, 4.2, dark);
    chain([[0, 0, 24.5], [8.5, 6.0, 14.5]], 1.05, 1.05, steel);
    ell(6.2, 4.4, 17.5, 3.2, 3.2, 2.8, dark);
    ell(-3.5, 3.5, 23.0, 1.7, 1.7, 1.7, brass);
    strong = false;

    // 3. Chunky iconic WHITE Newtonian reflector optical tube pointing boldly up-right!
    const M = mul(Rz(-0.42), Ry(0.92));
    rot(M, [0, 0, 0], [1.5, -1.0, 31.0]);

    strong = true;
    tube(0, 0, -21.0, 21.5, 7.6, 7.6, 1.35, 17.5, bodyW, (x, y, z, i, nz) => {
      if (i) {
        if (Math.hypot(x, y) < 1.8) return mirrorDark;
        if (x < -1.0 && Math.sin(ph * 2) > 0.2) return shine;
        return mirror;
      }
      if (z < -16.8) return dark;
      if (z > 17.8) return dark;
      if ((z > -7.2 && z < -4.2) || (z > 3.2 && z < 6.2)) return dark;
      if (Math.abs(z - gleam) < 2.2 && x < 2.0) return shine;
      return bodyW;
    });
    // Side eyepiece focuser jutting out near front aperture!
    cyl(0, 8.8, 12.0, 16.0, 2.1, 2.1, dark);
    ell(0, 10.6, 14.0, 1.9, 1.9, 1.9, brass);
    // Small piggyback finder scope mounted along upper barrel!
    chain([[-9.5, 0, -11.0], [-9.5, 0, 8.0]], 1.8, 1.95, dark);
    chain([[-7.0, 0, -6.5], [-9.5, 0, -6.5]], 0.9, 0.9, dark);
    chain([[-7.0, 0, 3.5], [-9.5, 0, 3.5]], 0.9, 0.9, dark);
    strong = false;

    // Twinkling stars around skyward mirror mouth!
    const s1 = scr(0, 0, 26.0);
    const r1 = [1, 2, 3, 4, 3, 2, 1, 0][Math.floor(((t + 4) % 48) / 6)];
    const r2 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 26) % 48) / 6)];
    const r3 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(((t + 14) % 48) / 6)];
    if (r1 > 0) sparks.push([Math.min(72, s1[0] + 6), Math.max(8, s1[1] - 4), r1, hx("#ffe875")]);
    if (r2 > 0) sparks.push([14, 12, r2, hx("#fff2a6")]);
    if (r3 > 0) sparks.push([Math.min(70, s1[0] + 2), Math.min(34, s1[1] + 10), r3, hx("#d6f5ff")]);

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
return sci_reflector_scope_iso;
},
function(){
const sci_globe_earth_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 20, 44], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#171929");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, r, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [r, r, r], r, mat, pat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      const c = p.c, rx = p.r;
      const vx = ox - c[0], vy = oy - c[1], vz = oz - c[2];
      const B = vx + vy + vz, C = vx * vx + vy * vy + vz * vz - rx * rx, D = B * B - 3 * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / 3;
      hnx = (vx + s) / rx; hny = (vy + s) / rx; hnz = (vz + s) / rx;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  const wood = ramp("#914d2e", 0.54);
  const brass = ramp("#cc902d", 0.5);
  const ocean = ramp("#297cd4", 0.52);
  const land = ramp("#42ad4f", 0.48);
  const desert = ramp("#d9bc70", 0.36);
  const ice = ramp("#e8f4fc", 0.22);
  const grat = flat("#5db3f2");

  const blobs = [
    [-1.75, 0.72, 0.56, 0.36, 0], [-1.35, 0.42, 0.25, 0.22, 0], [-1.05, -0.22, 0.28, 0.42, 0],
    [0.25, 0.84, 0.42, 0.24, 0], [0.32, 0.28, 0.44, 0.28, 1], [0.42, -0.25, 0.26, 0.34, 0],
    [1.45, 0.78, 0.82, 0.34, 0], [1.32, 0.42, 0.42, 0.26, 1], [1.92, 0.36, 0.32, 0.24, 0],
    [2.38, 0.58, 0.14, 0.19, 0], [2.35, -0.45, 0.34, 0.22, 1], [-0.72, 1.18, 0.24, 0.14, 0]
  ];
  function sampleLand(lon, lat) {
    if (Math.abs(lat) > 1.24) return 2;
    let best = 0, arid = 0;
    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i];
      let dLon = lon - b[0];
      while (dLon > Math.PI) dLon -= Math.PI * 2;
      while (dLon < -Math.PI) dLon += Math.PI * 2;
      const d = Math.hypot(dLon / b[2], (lat - b[1]) / b[3]) + 0.06 * Math.sin(lon * 7 + lat * 5);
      if (d < 1.0 && 1 - d > best) { best = 1 - d; arid = b[4] && best > 0.28; }
    }
    return best > 0 ? (arid ? 3 : 1) : 0;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 0.36, ct = Math.cos(tilt), st = Math.sin(tilt);
    const cz = 27.5, R = 17.0;

    // 1. Stepped turned mahogany wooden pedestal base & brass collar!
    strong = true;
    cyl(0, 0, -5.0, -1.5, 15.5, 14.8, wood);
    cyl(0, 0, -1.5, 2.0, 10.6, 9.8, wood);
    cyl(0, 0, 2.0, 5.8, 4.9, 4.0, wood);
    cyl(0, 0, 5.8, 8.8, 3.6, 2.8, brass);
    strong = false;

    // 2. Curved antique BRASS meridian C-arm hugging the tilted globe axis!
    const arcR = R + 3.0;
    grp(() => {
      for (let i = 0; i <= 22; i++) {
        const a = -Math.PI * 0.5 + tilt + (i / 22) * Math.PI;
        const ax = Math.cos(a) * arcR;
        const az = cz + Math.sin(a) * arcR;
        ell(ax * 0.707, -ax * 0.707, az, 1.8, brass);
      }
      // Stem connecting meridian arc to brass base collar
      cyl(0, 0, 8.0, 11.4, 1.7, 1.7, brass);
    });
    // North & south brass pivot pins
    const nOff = st * (R + 3.0);
    const nZ = cz + ct * (R + 3.0);
    const sZ = cz - ct * (R + 3.0);
    ell(nOff * 0.707, -nOff * 0.707, nZ, 2.1, brass);
    ell(-nOff * 0.707, nOff * 0.707, sZ, 2.1, brass);

    // 3. Spherical rotating blue EARTH with real 3D axial tilt & continents!
    strong = true;
    ell(0, 0, cz, R, ocean, (x, y, z) => {
      // Align world vector into screen-aligned frame rotated around Y by tilt
      const sx = (x - y) * 0.7071;
      const sz = z - cz;
      const sy = (x + y) * 0.7071;
      const rx = sx * ct - sz * st;
      const rz = sx * st + sz * ct;
      const lat = Math.asin(Math.max(-1, Math.min(1, rz / R)));
      const lon = Math.atan2(rx, sy) - ph;
      const kind = sampleLand(lon, lat);
      if (kind === 2) return ice;
      if (kind === 3) return desert;
      if (kind === 1) return land;
      if (Math.abs((lat + Math.PI * 0.5) % (Math.PI / 6)) < 0.045) return grat;
      return ocean;
    });
    strong = false;

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sci_globe_earth_iso;
},
function(){
const sci_battery_bulb_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [30, 18, 38], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1d1624"), WHITE = hx("#ffffff");

  let prims = [], rays = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, r, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [r, r, r], r, mat, pat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function wire(pts, mat, sparkU) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(4, Math.ceil(tot / 1.8));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const u = j / n;
        const isSpark = Math.abs(u - sparkU) < 0.085;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, 1.55, isSpark ? sparkMat : mat);
      }
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      const c = p.c, rx = p.r;
      const vx = ox - c[0], vy = oy - c[1], vz = oz - c[2];
      const B = vx + vy + vz, C = vx * vx + vy * vy + vz * vz - rx * rx, D = B * B - 3 * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / 3;
      hnx = (vx + s) / rx; hny = (vy + s) / rx; hnz = (vz + s) / rx;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const red = ramp("#d42c37", 0.5);
  const gold = ramp("#edb63e", 0.45);
  const dark = ramp("#383447", 0.5);
  const silver = ramp("#a5b8d0", 0.42);
  const sock = ramp("#3b5475", 0.5);
  const wireR = ramp("#cf3440", 0.46);
  const wireB = ramp("#2882ab", 0.46);
  const bulbHot = ramp("#ffdf4a", 0.25);
  const bulbMid = ramp("#f5b828", 0.35);
  const bulbCore = flat("#fffbe0");
  const sparkMat = flat("#fffbe0");
  const boltC = flat("#fff085");

  function render(t) {
    prims = []; rays = []; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.55 + 0.45 * Math.sin(ph * 2);
    const pRed = (t % 24) / 24;
    const pBlue = ((t + 12) % 24) / 24;

    const bx = -11.5, by = 9.0;
    const lx = 11.5, ly = -6.5;

    // 1. Standing chunky red dry-cell battery!
    strong = true;
    cyl(bx, by, -7.0, -5.5, 8.4, 8.4, silver);
    cyl(bx, by, -5.5, 20.0, 8.2, 8.2, red, (x, y, z, i, nz) => {
      if (nz > 0.5) return Math.hypot(x - bx, y - by) < 4.0 ? silver : gold;
      if (z > 16.2) return gold;
      if (z < -1.5) return dark;
      const a = Math.atan2(y - by, x - bx);
      const da = a - 0.85;
      if (Math.abs(da) < 0.08 && z > 11.8 && z < 15.0) return boltC;
      if (Math.abs(da) < 0.22 && z > 12.9 && z < 14.0) return boltC;
      if (z > 2.5 && z < 10.5 && Math.abs(da - (z - 6.5) * 0.03) < 0.16 && (z < 6.0 || z > 7.2)) return boltC;
      if (z >= 5.8 && z <= 7.4 && Math.abs(da) < 0.34) return boltC;
      return red;
    });
    cyl(bx, by, 20.0, 23.8, 3.8, 3.8, silver);
    strong = false;

    // 2. Blue-slate porcelain socket base & brass screw terminals!
    strong = true;
    cyl(lx, ly, -7.0, -3.0, 10.2, 9.6, sock);
    cyl(lx, ly, -3.0, 2.2, 6.8, 6.4, sock);
    ell(lx - 7.0, ly + 5.2, -1.6, 2.0, gold);
    ell(lx + 7.0, ly - 5.2, -1.6, 2.0, gold);
    cyl(lx, ly, 2.2, 7.6, 4.0, 4.0, gold, (x, y, z) => (Math.floor(z * 1.4) & 1) ? dark : gold);
    strong = false;

    // 3. Bright glowing yellow miniature glass bulb (豆電球)!
    const bMat = glow > 0.5 ? bulbHot : bulbMid;
    strong = true;
    ell(lx, ly, 14.8, 8.8, bMat, (x, y, z) => {
      if (Math.hypot(x - lx, y - ly, z - 14.8) > 8.0 && z > 15.2) return bulbCore;
      if (x - lx < -1.5 && y - ly > 1.5 && z > 17.0) return bulbCore;
      if (glow > 0.65 && Math.abs(x - lx) < 2.8 && z > 12.0 && z < 17.2) return bulbCore;
      return bMat;
    });
    strong = false;

    // 4. Two smooth 3D curved insulated circuit wires with moving current sparks!
    wire([[bx, by, 23.6], [bx + 2.0, by - 3.5, 28.5], [0.0, 3.5, 26.5], [lx - 7.8, ly + 5.8, 7.5], [lx - 7.0, ly + 5.2, -1.4]], wireR, pRed);
    wire([[bx, by, -6.2], [bx + 3.5, by + 5.5, -13.0], [4.5, 4.5, -13.0], [lx + 7.8, ly - 2.8, -9.5], [lx + 7.0, ly - 5.2, -1.8]], wireB, pBlue);

    // Crisp radiating yellow light rays bursting around the lit bulb!
    const bS = scr(lx, ly, 14.8);
    const ln = glow > 0.7 ? 4 : 3;
    const rc = glow > 0.7 ? hx("#fffbe0") : hx("#fff085");
    const angles = [-Math.PI * 0.85, -Math.PI * 0.65, -Math.PI * 0.48, -Math.PI * 0.28, -Math.PI * 0.08, Math.PI * 0.12];
    for (let i = 0; i < angles.length; i++) {
      rays.push([bS[0] + Math.cos(angles[i]) * 11.2, bS[1] + Math.sin(angles[i]) * 11.2, angles[i], ln - (i & 1), rc]);
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx0 = OX + K * (p.bc[0] - p.bc[1]), by0 = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx0 - rx)), xb = Math.min(size - 4, Math.ceil(bx0 + rx));
      const ya = Math.max(3, Math.floor(by0 - ry)), yb = Math.min(size - 4, Math.ceil(by0 + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [rx, ry, ang, ln, rc] of rays) {
      for (let k = 0; k < ln; k++) {
        put(Math.round(rx + Math.cos(ang) * k), Math.round(ry + Math.sin(ang) * k), k === 0 ? WHITE : rc);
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
return sci_battery_bulb_iso;
}
]);
