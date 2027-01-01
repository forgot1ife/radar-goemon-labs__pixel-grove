window.pixelBatch("8951-iso",[
function(){
const nat_red_tulip_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54, lt = 0.52) {
    const b = rgb(h), D = [44, 14, 48], L = [255, 240, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    const n = 10;
    grp(() => {
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const idx = u * (pts.length - 1);
        const k = Math.min(pts.length - 2, Math.floor(idx));
        const f = idx - k;
        const a = pts[k], b = pts[k + 1];
        const r = r0 + (r1 - r0) * u;
        ell(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, r, r, r, mat);
      }
    });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const petalRed = ramp("#e02c3d", 0.56, 0.5);
  const petalCoral = ramp("#f55852", 0.44, 0.56);
  const petalDark = ramp("#a31934", 0.54, 0.36);
  const stemGreen = ramp("#2e8f42", 0.52, 0.48);
  const leafMid = ramp("#3ea84d", 0.48, 0.52);
  const leafBright = ramp("#6ad45b", 0.4, 0.52);
  const soil = ramp("#633b2a", 0.54, 0.34);
  const moss = ramp("#418a43", 0.5, 0.44);
  const dew = ramp("#9ce6ff", 0.25, 0.72);
  const pollen = ramp("#ffd94a", 0.35, 0.55);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.13;

    // 1. Cozy soil & moss base pad
    grp(() => {
      cyl(0, 0, -4.5, -1.6, 13.5, 14.0, soil);
      cyl(0, 0, -1.6, 0.2, 14.0, 13.0, moss);
    });

    // 2. Swaying tulip stem, two curved cradling leaves & plump 6-petal flower cup
    rot(mul(Ry(sway), Rx(sway * 0.45)), [0, 0, 0]);

    // Slightly curving stem
    chain([[0, 0, 0], [-1.2, 0.5, 11], [-0.4, 0.2, 22], [0, 0, 29]], 2.15, 1.85, stemGreen);

    // Left broad cupped curved leaf
    grp(() => {
      const steps = 9;
      for (let i = 0; i < steps; i++) {
        const u = i / (steps - 1);
        const w = Math.sin(u * Math.PI) * 5.2 + 1.2;
        const x = -2.2 - u * 11.8 + u * u * 2.5;
        const y = 1.6 + u * 6.4;
        const z = 2.0 + u * 20.5 - u * u * 3.0;
        ell(x, y, z, w, 1.35, 2.8, i > 5 ? leafBright : leafMid, (lx, ly, lz) => {
          return Math.abs(lx - x) < 0.7 ? leafBright : (u < 0.3 ? stemGreen : leafMid);
        });
      }
    }, true);

    // Right broad cupped curved leaf
    grp(() => {
      const steps = 9;
      for (let i = 0; i < steps; i++) {
        const u = i / (steps - 1);
        const w = Math.sin(u * Math.PI) * 5.0 + 1.2;
        const x = 2.2 + u * 11.2 - u * u * 2.2;
        const y = -1.6 - u * 5.8;
        const z = 2.2 + u * 19.0 - u * u * 3.2;
        ell(x, y, z, w, 1.3, 2.6, i > 5 ? leafBright : leafMid);
      }
    }, true);

    // Sparkling cyan-white dewdrop resting on front-left leaf
    ell(-9.0, 6.2, 16.0, 1.45, 1.45, 1.45, dew);

    // Plump cup-shaped ruby tulip flower head (6 overlapping curved petals)
    const headBaseZ = 28.5;
    // Inner dark wine throat & golden stamen dot
    grp(() => {
      ell(0, 0, headBaseZ + 6.8, 5.2, 5.2, 6.2, petalDark);
      ell(0, 0, headBaseZ + 12.2, 2.2, 2.2, 1.8, pollen);
    });
    // Back outer petals
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI * 2 / 3) + 0.55;
      grp(() => {
        rot(mul(mul(Ry(sway), Rx(sway * 0.45)), Rz(a)), [0, 0, 0]);
        ell(4.6, 0, headBaseZ + 8.6, 4.4, 6.6, 9.6, petalRed);
        ell(3.8, 0, headBaseZ + 14.5, 2.8, 4.4, 4.2, petalCoral);
      }, true);
    }
    // Front inner cupped petals
    rot(mul(Ry(sway), Rx(sway * 0.45)), [0, 0, 0]);
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI * 2 / 3) - 0.5;
      const px0 = Math.cos(a) * 4.4, py0 = Math.sin(a) * 4.4;
      grp(() => {
        ell(px0, py0, headBaseZ + 7.2, 5.6, 5.6, 8.6, i === 1 ? petalCoral : petalRed);
        ell(px0 * 0.85, py0 * 0.85, headBaseZ + 13.0, 4.0, 4.0, 3.8, petalCoral);
      }, true);
    }
    // Cupped green calyx base cradling petals
    ell(0, 0, headBaseZ + 0.5, 4.6, 4.6, 3.0, stemGreen);

    // Dewdrop twinkle
    const s1 = (t + 4) % 24;
    if (s1 < 7) star([-9.8, 7.2, 17.5], [0, 1, 2, 2, 1, 0, 0][s1], hx("#dff9ff"));
    end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return nat_red_tulip_iso;
},
function(){
const nat_yellow_sunflower_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54, lt = 0.52) {
    const b = rgb(h), D = [44, 20, 42], L = [255, 250, 214];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const petalGold = ramp("#ffc824", 0.42, 0.52);
  const petalBack = ramp("#e89a1c", 0.5, 0.45);
  const seedDark = ramp("#572c1c", 0.55, 0.34);
  const seedWarm = ramp("#854b27", 0.48, 0.42);
  const stemGreen = ramp("#2e8a40", 0.54, 0.48);
  const leafMid = ramp("#40a64c", 0.48, 0.52);
  const leafLight = ramp("#72d459", 0.4, 0.52);
  const soil = ramp("#633c29", 0.54, 0.34);
  const moss = ramp("#428c42", 0.5, 0.44);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.1;

    // 1. Isometric earth & moss base
    grp(() => {
      cyl(0, 0, -4.5, -1.6, 13.5, 14.0, soil);
      cyl(0, 0, -1.6, 0.2, 14.0, 13.0, moss);
    });

    // 2. Sturdy stem with gentle breeze tilt
    const baseRot = mul(Ry(sway), Rx(sway * 0.4));
    rot(baseRot, [0, 0, 0]);
    cyl(0, 0, 0, 29.0, 2.5, 1.9, stemGreen);

    // Broad opposite veined green leaves
    grp(() => {
      ell(-8.8, 5.2, 12.2, 7.6, 4.4, 1.4, leafMid, (x, y) => Math.abs(y - 5.2) < 0.65 ? leafLight : leafMid);
      ell(-13.8, 7.6, 11.2, 3.6, 2.5, 1.1, leafLight);
      ell(8.5, -5.2, 14.5, 7.2, 4.2, 1.3, leafMid, (x, y) => Math.abs(y + 5.2) < 0.65 ? leafLight : leafMid);
      ell(13.2, -7.8, 13.4, 3.2, 2.2, 1.0, leafLight);
    }, true);

    // 3. Large proud sunflower head facing straight toward viewer (+X, +Y, +Z)
    const hx0 = 0, hy0 = 0, hz0 = 27.5;
    const headTilt = mul(mul(baseRot, Rz(Math.PI * 0.25)), Ry(1.02 + Math.sin(ph) * 0.05));
    // Rear green calyx cup
    rot(headTilt, [hx0, hy0, hz0]);
    ell(hx0, hy0, hz0 - 2.4, 8.8, 8.8, 3.2, stemGreen);

    // Staggered back ring of 8 golden-amber petals
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      rot(mul(headTilt, Rz(a)), [hx0, hy0, hz0]);
      ell(hx0 + 11.4, hy0, hz0 - 0.6, 6.4, 2.9, 1.2, petalBack);
    }

    // Staggered front ring of 8 bright sunny-yellow petals
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      rot(mul(headTilt, Rz(a)), [hx0, hy0, hz0]);
      grp(() => ell(hx0 + 11.8, hy0, hz0 + 0.4, 6.8, 3.1, 1.3, petalGold), true);
    }

    // Thick domed chocolate-brown seed center with spiral stipple
    rot(headTilt, [hx0, hy0, hz0]);
    grp(() => {
      ell(hx0, hy0, hz0 + 1.0, 8.6, 8.6, 3.8, seedDark, (x, y) => {
        const u = Math.sin((x + y) * 1.45) * Math.cos((x - y) * 1.45);
        return u > 0.38 ? seedWarm : seedDark;
      });
    }, true);

    // Warm sunlight twinkle sparkle near golden crown
    const s1 = (t + 5) % 24;
    if (s1 < 7) star([hx0 + 2.5, hy0 - 14.5, hz0 + 9.0], [0, 1, 2, 2, 1, 0, 0][s1], hx("#fff6a8"));
    end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return nat_yellow_sunflower_iso;
},
function(){
const nat_white_daisy_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.44, lt = 0.54) {
    const b = rgb(h), D = [46, 52, 92], L = [255, 255, 248];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const petalWhite = ramp("#eef4fc", 0.34, 0.56);
  const petalShade = ramp("#d5e2f5", 0.38, 0.48);
  const pollenYel = ramp("#ffcb30", 0.4, 0.56);
  const pollenWarm = ramp("#e89a1c", 0.46, 0.46);
  const stemGreen = ramp("#389c4c", 0.52, 0.46);
  const leafBright = ramp("#6ad65e", 0.42, 0.52);
  const moss = ramp("#469447", 0.5, 0.44);
  const soil = ramp("#613b2b", 0.54, 0.32);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.12;

    // 1. Small green grass tuft mound base
    grp(() => {
      cyl(0, 0, -4.5, -1.6, 13.0, 13.5, soil);
      cyl(0, 0, -1.6, 0.2, 13.5, 12.6, moss);
    });

    // 2. Delicate swaying stem & notched daisy leaves
    const baseRot = mul(Ry(sway), Rx(sway * 0.5));
    rot(baseRot, [0, 0, 0]);
    cyl(0, 0, 0, 29.0, 1.9, 1.45, stemGreen);

    // Lower sprig leaf pairs
    grp(() => {
      ell(-7.0, 4.2, 9.5, 5.8, 2.5, 1.2, stemGreen);
      ell(-10.8, 6.4, 10.6, 3.2, 1.8, 1.0, leafBright);
      ell(6.8, -4.2, 12.0, 5.6, 2.4, 1.2, stemGreen);
      ell(10.5, -6.4, 12.8, 3.0, 1.7, 1.0, leafBright);
    }, true);

    // 3. Cheerful marguerite flower head facing straight toward viewer
    const hz0 = 28.0;
    const headTilt = mul(mul(baseRot, Rz(Math.PI * 0.25)), Ry(0.98 + Math.cos(ph) * 0.05));
    rot(headTilt, [0, 0, hz0]);
    ell(0, 0, hz0 - 2.0, 6.2, 6.2, 2.6, stemGreen);

    // 12 elongated crisp pure-white petals (slight alternating height for 3D depth)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const zOff = (i & 1) === 0 ? 0.45 : -0.35;
      rot(mul(headTilt, Rz(a)), [0, 0, hz0]);
      grp(() => ell(11.4, 0, hz0 + zOff, 7.6, 2.45, 1.2, (i & 1) === 0 ? petalWhite : petalShade), true);
    }

    // Plump domed bright yellow pollen cushion center
    rot(headTilt, [0, 0, hz0]);
    grp(() => {
      ell(0, 0, hz0 + 1.2, 6.8, 6.8, 3.6, pollenYel, (x, y) => {
        return Math.sin(x * 1.9 + y * 1.7) * Math.cos(x * 1.6 - y * 2.1) > 0.35 ? pollenWarm : pollenYel;
      });
    }, true);

    // Soft bright breeze twinkle
    const s1 = (t + 7) % 24;
    if (s1 < 7) star([2.5, -13.5, hz0 + 9.0], [0, 1, 2, 2, 1, 0, 0][s1], hx("#fffbd4"));
    end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return nat_white_daisy_iso;
},
function(){
const nat_four_leaf_clover_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52, lt = 0.54) {
    const b = rgb(h), D = [22, 54, 40], L = [244, 255, 198];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const leafGreen = ramp("#3fb34d", 0.5, 0.52);
  const leafMint = ramp("#9ef08f", 0.3, 0.54);
  const stemGreen = ramp("#2c8c42", 0.54, 0.44);
  const soil = ramp("#663d2b", 0.54, 0.34);
  const moss = ramp("#479145", 0.5, 0.44);
  const gold = hx("#ffe259");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.1;

    // 1. Small cozy spring moss mound base
    grp(() => {
      cyl(0, 0, -4.5, -1.6, 12.5, 13.0, soil);
      cyl(0, 0, -1.6, 0.2, 13.0, 12.0, moss);
    });

    // 2. Arched slender bright green stem swaying in breeze
    const baseRot = mul(Ry(sway), Rx(sway * 0.45));
    rot(baseRot, [0, 0, 0]);
    cyl(0, 0, 0, 22.0, 2.0, 1.5, stemGreen);

    // 3. Four plump heart-shaped clover leaflets facing toward viewer so every heart reads crisply!
    const hz0 = 22.8;
    const headTilt = mul(mul(baseRot, Rz(Math.PI * 0.25)), Ry(0.76 + Math.sin(ph * 2) * 0.04));

    const leafPat = (x, y) => {
      const chevr = Math.abs(x - 10.6 + Math.abs(y) * 0.55);
      if (chevr < 1.2 && x > 6.8 && x < 14.0) return leafMint;
      return leafGreen;
    };

    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) + Math.PI / 4;
      const m = mul(headTilt, Rz(a));
      rot(m, [0, 0, hz0]);
      grp(() => {
        // Pointed base tapering into two plump side lobes -> unmistakable heart leaflet!
        ell(6.0, 0, hz0 + 0.2, 5.4, 3.8, 1.9, leafGreen, leafPat);
        ell(12.2, -4.6, hz0 + 1.0, 7.0, 5.9, 2.25, leafGreen, leafPat);
        ell(12.2, 4.6, hz0 + 1.0, 7.0, 5.9, 2.25, leafGreen, leafPat);
      }, true);
    }

    // Center knot where the four heart stems meet
    rot(headTilt, [0, 0, hz0]);
    ell(0, 0, hz0 + 1.3, 2.8, 2.8, 2.0, stemGreen);

    // 4. Lucky golden sparkles twinkling sequentially around the four leaves!
    for (let i = 0; i < 4; i++) {
      const lt = (t - i * 12 + 48) % 48;
      if (lt < 9) {
        const r = [0, 1, 2, 3, 2, 2, 1, 1, 0][lt];
        const a = i * (Math.PI / 2) + Math.PI / 4;
        rot(mul(headTilt, Rz(a)), [0, 0, hz0]);
        if (r > 0) star([18.5, 0, hz0 + 3.2], r, gold);
      }
    }
    end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return nat_four_leaf_clover_iso;
},
function(){
const nat_red_mushroom_iso = (() => {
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
  function ramp(h, dk = 0.54, lt = 0.52) {
    const b = rgb(h), D = [46, 16, 46], L = [255, 246, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const capRed = ramp("#e02c35", 0.56, 0.5);
  const dotCream = ramp("#f7efe4", 0.3, 0.56);
  const stemCream = ramp("#ede0d1", 0.42, 0.52);
  const gillCream = ramp("#cbb5a3", 0.48, 0.38);
  const moss = ramp("#4a9c46", 0.52, 0.46);
  const mossHi = ramp("#7ed457", 0.4, 0.5);
  const soil = ramp("#5e3928", 0.54, 0.32);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 2);
    const sq = bounce * 1.15;
    const lift = Math.max(0, bounce) * 1.5;

    // 1. Cozy mossy forest pad base
    grp(() => {
      cyl(0, 0, -4.8, -1.8, 17.5, 18.0, soil);
      cyl(0, 0, -1.8, 0.2, 18.0, 17.0, moss, (x, y) => {
        const cx = Math.floor(x * 0.75), cy = Math.floor(y * 0.75);
        const h = Math.sin(cx * 18.3 + cy * 41.9) * 43758.5;
        return (h - Math.floor(h)) > 0.72 ? mossHi : moss;
      });
    });

    // 2. Plump creamy stem + skirt collar (slightly squishes on bounce!)
    grp(() => {
      cyl(0, 0, -0.5, 18.5 + lift - sq * 0.4, 8.2 + sq * 0.45, 5.6, stemCream);
      ell(0, 0, 13.8 + lift * 0.7, 7.6, 7.6, 1.9, dotCream);
    }, true);

    // 3. Cream gill underside disc
    const capZ = 19.2 + lift - sq * 0.5;
    const capR = 19.2 + sq * 0.85;
    cyl(0, 0, capZ - 1.5, capZ + 1.2, capR - 0.8, capR - 0.8, gillCream, (x, y) => {
      return Math.sin(Math.atan2(y, x) * 18) > 0.2 ? dotCream : gillCream;
    });

    // 4. Iconic crimson domed toadstool cap with curved 3D cream polka dots!
    const spots = [
      [0, 0, 14.2, 4.6],
      [11.5, 3.0, 7.2, 4.2],
      [-10.8, 5.8, 7.6, 4.1],
      [2.2, 12.2, 6.2, 3.9],
      [-8.5, -9.0, 7.8, 3.9],
      [10.0, -7.8, 8.4, 3.7],
      [13.8, -1.5, 2.5, 3.1],
      [-4.2, 14.2, 2.0, 3.2],
      [6.8, 12.4, 4.0, 3.1],
      [11.8, 9.0, 4.8, 3.0]
    ];
    grp(() => {
      ell(0, 0, capZ + 1.6, capR, capR, 14.0 - sq * 0.65, capRed, (x, y, z) => {
        const dz = z - (capZ + 1.6);
        if (dz < -1.0) return null; // trims bottom of sphere cleanly above gills!
        for (const s of spots) {
          if (Math.hypot(x - s[0], y - s[1], dz - s[2] * 0.95) < s[3]) return dotCream;
        }
        return capRed;
      });
    }, true);

    // 5. Cute tiny baby sprout mushroom hugging mossy base
    const bx = 11.2, by = 7.2;
    grp(() => {
      cyl(bx, by, 0, 5.8, 2.2, 1.7, stemCream);
      ell(bx, by, 6.2, 4.6, 4.6, 3.6, capRed, (x, y, z) => {
        if (z < 5.0) return null;
        if (Math.hypot(x - bx + 1.2, y - by - 1.5, z - 8.2) < 1.5) return dotCream;
        return capRed;
      });
    }, true);

    // 6. Floating fairy spore sparkles drifting upward
    const s1 = (t + 2) % 24;
    if (s1 < 8) star([-15, 7, 15 + (s1 * 1.1)], [0, 1, 2, 2, 1, 1, 0, 0][s1], hx("#fff6a8"));
    const s2 = (t + 14) % 24;
    if (s2 < 7) star([14, -10, 22 + (s2 * 1.0)], [0, 1, 2, 1, 1, 0, 0][s2], hx("#ffe49e"));
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return nat_red_mushroom_iso;
},
function(){
const nat_crystal_cluster_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52, lt = 0.56) {
    const b = rgb(h), D = [22, 26, 68], L = [238, 252, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.5), mix(b, L, lt)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyHexCrystal(rad, hBody, hTip, mat, pat) {
    const planes = [];
    const midZ = hBody * 0.45;
    for (let i = 0; i < 6; i++) {
      const a0 = i * (Math.PI / 3), a1 = (i + 1) * (Math.PI / 3);
      const x0 = Math.cos(a0) * rad, y0 = Math.sin(a0) * rad;
      const x1 = Math.cos(a1) * rad, y1 = Math.sin(a1) * rad;
      let nx = y1 - y0, ny = -(x1 - x0);
      const l = Math.hypot(nx, ny) || 1;
      nx /= l; ny /= l;
      if (nx * (-x0) + ny * (-y0) > 0) { nx = -nx; ny = -ny; }
      planes.push(nx, ny, 0, nx * x0 + ny * y0);
      // Pyramidal sloped facet plane connecting edge (x0,y0,hBody)-(x1,y1,hBody) to tip (0,0,hBody+hTip)
      const ux = x1 - x0, uy = y1 - y0, uz = 0;
      const vx = -x0, vy = -y0, vz = hTip;
      let px0 = uy * vz - uz * vy, py0 = uz * vx - ux * vz, pz0 = ux * vy - uy * vx;
      const pl = Math.hypot(px0, py0, pz0) || 1;
      px0 /= pl; py0 /= pl; pz0 /= pl;
      if (px0 * (-x0) + py0 * (-y0) + pz0 * (midZ - hBody) > 0) { px0 = -px0; py0 = -py0; pz0 = -pz0; }
      planes.push(px0, py0, pz0, px0 * x0 + py0 * y0 + pz0 * hBody);
    }
    planes.push(0, 0, -1, 0);
    const totalH = hBody + hTip;
    add(0, { pl: planes, c: [0, 0, totalH * 0.45], r: Math.hypot(rad, totalH * 0.6), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const rockBase = ramp("#564c6b", 0.54, 0.36);
  const rockDark = ramp("#38314a", 0.52, 0.28);
  const cryMain = ramp("#3daee3", 0.52, 0.62);
  const cryDeep = ramp("#2878c7", 0.52, 0.52);
  const cryIce = ramp("#8ae2ff", 0.3, 0.72);
  const glintW = flat("#ffffff");

  function build(t) {
    const waveZ = (t / N) * 56 - 10;

    // 1. Rugged slate-purple rock matrix base
    grp(() => {
      ell(0, 0, 0, 17.5, 16.5, 6.2, rockBase, (x, y, z) => {
        return Math.sin(x * 0.7 + y * 0.5 + z * 0.9) > 0.45 ? rockDark : rockBase;
      });
      ell(-9.5, 6.5, -1.5, 8.8, 7.6, 4.5, rockDark);
      ell(9.2, -5.5, -1.2, 8.4, 7.4, 4.2, rockBase);
      ell(4.5, 9.5, -1.6, 7.2, 6.8, 3.8, rockDark);
    });

    // 2. Seven sharp radiating translucent hexagonal quartz crystals
    const shards = [
      // [x, y, z, rad, hBody, hTip, rx, ry, rz, mat, glintDelay]
      [0, 0, 1.5, 6.8, 25.0, 14.0, 0.08, -0.06, 0.2, cryMain, 0],
      [-8.2, 3.8, 0.5, 5.2, 18.0, 11.0, 0.22, -0.46, 0.6, cryIce, 7],
      [7.8, -3.5, 0.5, 5.0, 17.0, 10.5, -0.2, 0.48, -0.4, cryDeep, 14],
      [-1.5, 8.5, 0.2, 4.4, 14.0, 9.0, 0.52, -0.1, 0.9, cryMain, 21],
      [6.2, 6.8, 0.0, 4.2, 12.0, 8.2, 0.35, 0.42, 0.1, cryIce, 28],
      [-7.2, -6.2, 0.2, 4.6, 15.0, 9.5, -0.44, -0.28, 0.5, cryDeep, 35],
      [1.8, -9.2, 0.0, 4.0, 11.5, 7.5, -0.5, 0.15, -0.3, cryMain, 42]
    ];

    for (let idx = 0; idx < shards.length; idx++) {
      const s = shards[idx];
      const M = mul(Rz(s[8]), mul(Ry(s[7]), Rx(s[6])));
      rot(M, [0, 0, 0], [s[0], s[1], s[2]]);
      grp(() => {
        polyHexCrystal(s[3], s[4], s[5], s[9], (lx, ly, lz) => {
          const band = Math.abs(lz - ((waveZ + idx * 7) % 44));
          if (band < 2.2) return glintW;
          if (lz > s[4] * 0.85) return cryIce;
          if (band < 4.5) return cryIce;
          return s[9];
        });
      }, true);
      // Sequential crystalline tip twinkle
      const dt = (t - s[10] + 48) % 48;
      if (dt < 8) {
        const r = [0, 1, 2, 3, 2, 1, 1, 0][dt];
        if (r > 0) star([0, 0, s[4] + s[5] + 0.8], r, hx("#d6f9ff"));
      }
      end();
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
return nat_crystal_cluster_iso;
},
function(){
const terr_grass_island_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 34, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54, lt = 0.52) {
    const b = rgb(h), D = [36, 20, 48], L = [250, 255, 212];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  const grassTop = ramp("#4ab84a", 0.48, 0.54);
  const grassEdge = ramp("#339140", 0.52, 0.45);
  const soil = ramp("#8f5534", 0.54, 0.42);
  const rock = ramp("#5f4238", 0.56, 0.34);
  const stone = ramp("#7a728a", 0.52, 0.38);
  const flowerW = ramp("#f5f8ff", 0.25, 0.58);
  const flowerY = ramp("#ffd94a", 0.35, 0.55);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.5;
    const pb1 = Math.sin(ph - 1.0) * 3.0;
    const pb2 = Math.sin(ph + 1.2) * 2.8;

    // 1. Floating craggy underside bedrock spires
    grp(() => {
      // Main tapering inverted rock cone
      cyl(0, 0, -25.5 + bob, -1.5 + bob, 2.0, 17.8, rock, (x, y, z) => {
        const dz = z - bob;
        const cx = Math.floor(x * 0.45), cy = Math.floor(y * 0.45), cz = Math.floor(dz * 0.45);
        const h = Math.sin(cx * 17.3 + cy * 31.7 + cz * 13.1) * 43758.5;
        const f = h - Math.floor(h);
        if (dz > -7.2) return f > 0.72 ? stone : soil;
        return f > 0.68 ? stone : rock;
      });
      // Flanking secondary crag chunks clinging beneath cliff rim
      cyl(-9.2, 4.2, -17.5 + bob, -3.0 + bob, 1.4, 7.4, rock);
      cyl(8.6, -4.5, -16.0 + bob, -3.0 + bob, 1.2, 7.0, soil);
      cyl(2.8, 8.4, -19.5 + bob, -2.5 + bob, 1.0, 6.2, stone);
    });

    // 2. Tiny orbiting detached rock pebbles hovering underneath
    ell(-12.5, 11.5, -18.5 + pb1, 3.0, 2.6, 2.4, rock);
    ell(11.8, 7.0, -17.0 + pb2, 2.4, 2.2, 2.0, stone);

    // 3. Thick overhanging emerald grass plateau cap
    grp(() => {
      cyl(0, 0, -2.2 + bob, 3.8 + bob, 19.6, 18.8, grassTop, (x, y, z, _, nz) => {
        if (nz > 0.5) {
          const cx = Math.floor(x * 0.65), cy = Math.floor(y * 0.65);
          const h = Math.sin(cx * 19.7 + cy * 43.3) * 43758.5;
          return (h - Math.floor(h)) > 0.7 ? grassEdge : grassTop;
        }
        // Jagged dripping turf edge over brown soil rim
        const drip = Math.sin(Math.atan2(y, x) * 10) * 1.4;
        return z - bob < -0.2 + drip ? soil : grassEdge;
      });
    }, true);

    // 4. Dangling tiny green vine trailing down front-right lip
    for (let i = 0; i < 4; i++) {
      const vx = 15.8 + Math.sin(ph * 2 + i * 0.8) * 0.7;
      ell(vx, 7.6, -1.2 - i * 2.5 + bob, 1.15, 1.15, 1.4, grassEdge);
    }

    // 5. Charming tiny white wildflowers & bright grass tufts + mossy stone
    const flws = [[-7.2, 3.8], [6.5, -6.2], [2.2, 8.2], [-3.8, -8.5], [8.5, 2.2]];
    for (const [fx, fy] of flws) {
      grp(() => {
        ell(fx, fy, 4.6 + bob, 2.1, 2.1, 1.1, flowerW);
        ell(fx, fy, 5.3 + bob, 0.9, 0.9, 0.8, flowerY);
      });
    }
    // Small grass tufts & mossy pebble
    for (const [gx, gy] of [[-10, -2], [3.5, -1], [-1, 4.5]]) {
      box(gx, gy, 5.2 + bob, 0.7, 0.7, 1.8, grassTop);
      box(gx + 1.1, gy - 0.5, 4.8 + bob, 0.6, 0.6, 1.3, grassEdge);
    }
    ell(-8.0, -4.2, 4.5 + bob, 3.4, 2.6, 2.1, stone);
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return terr_grass_island_iso;
},
function(){
const terr_sandy_beach_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5, lt = 0.52) {
    const b = rgb(h), D = [44, 24, 52], L = [255, 252, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function wedgeBeach(a, b, zBot, zBack, zFront, mat, pat) {
    // Sloped top sand plane: z <= zFront + (zBack - zFront) * ((a - x)/(2a))
    const slope = (zBack - zFront) / (2 * a);
    const nx = slope, nz = 1, nl = Math.hypot(nx, nz);
    const dTop = (nx * (-a) + nz * zBack) / nl;
    const pl = [
      1, 0, 0, a, -1, 0, 0, a,
      0, 1, 0, b, 0, -1, 0, b,
      0, 0, -1, -zBot,
      nx / nl, 0, nz / nl, dTop
    ];
    add(0, { pl, c: [0, 0, (zBot + zBack) * 0.4], r: Math.hypot(a, b, (zBack - zBot) * 0.6), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const sandGold = ramp("#f0c05a", 0.44, 0.52);
  const sandWet = ramp("#c28540", 0.5, 0.4);
  const sandSide = ramp("#a86d35", 0.54, 0.34);
  const sandSpeck = ramp("#ffd97d", 0.35, 0.55);
  const seaShallow = ramp("#4ecce8", 0.36, 0.55);
  const seaMid = ramp("#2294d4", 0.44, 0.5);
  const seaDeep = ramp("#14629c", 0.5, 0.42);
  const foam = flat("#f5fdff");
  const shellPeach = ramp("#f58d78", 0.44, 0.54);
  const shellCream = ramp("#ffe8d4", 0.32, 0.56);
  const starCoral = ramp("#e8513c", 0.48, 0.5);
  const pebble = ramp("#8f8799", 0.5, 0.4);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const tide = Math.sin(ph) * 5.2;
    const waveEdge = 2.0 - tide;

    // 1. Sloped golden sandy beach terrain cutaway block
    grp(() => {
      wedgeBeach(20.0, 17.5, -13.5, 4.0, -7.8, sandGold, (x, y, z, _, nz) => {
        if (nz > 0.5) {
          if (x > waveEdge - 3.6) return sandWet;
          const cx = Math.floor(x * 1.1), cy = Math.floor(y * 1.1);
          const h = Math.sin(cx * 23.1 + cy * 57.7) * 43758.5;
          return (h - Math.floor(h)) > 0.82 ? sandSpeck : sandGold;
        }
        return z < -9.5 ? sandSide : sandWet;
      });
    }, true);

    // 2. Clear tropical turquoise ocean slice with animated rolling foam edge
    const wx0 = Math.max(-6.5, waveEdge);
    const wCenter = (wx0 + 20.0) * 0.5;
    const wHalf = Math.max(2.0, (20.0 - wx0) * 0.5);
    grp(() => {
      box(wCenter, 0, -5.8, wHalf, 17.5, 2.75, seaMid, (x, y, z, _, nz) => {
        const edge = waveEdge + Math.sin(y * 0.28 + ph * 2) * 1.4;
        if (nz > 0.5) {
          const dist = x - edge;
          if (dist < 1.9 && dist > -0.6) return foam;
          if (dist < 4.5) return seaShallow;
          // Secondary rolling ripple crest
          const rip = Math.abs(x - (edge + 8.5 + Math.cos(y * 0.25 - ph) * 1.2));
          if (rip < 0.9) return foam;
          return dist > 12.0 ? seaDeep : seaMid;
        }
        if (z > -3.8) return foam;
        return z < -6.4 ? seaDeep : seaShallow;
      });
    });

    // 3. Cute spiral conch seashell resting on dry golden sand
    grp(() => {
      ell(-10.5, 5.2, 2.4, 3.6, 2.8, 2.6, shellPeach, (x, y) => {
        return Math.sin((x + y) * 1.5) > 0.35 ? shellCream : shellPeach;
      });
      ell(-13.8, 6.2, 1.9, 2.2, 1.8, 1.8, shellCream);
      ell(-8.2, 4.6, 1.8, 1.6, 1.5, 1.4, shellPeach);
    }, true);

    // 4. Tiny coral starfish peeking near tide edge
    grp(() => {
      const sx0 = -6.8, sy0 = -7.5, sz0 = -0.3;
      ell(sx0, sy0, sz0, 1.8, 1.8, 1.1, starCoral);
      for (let i = 0; i < 5; i++) {
        const a = i * (Math.PI * 2 / 5) + 0.3;
        ell(sx0 + Math.cos(a) * 2.5, sy0 + Math.sin(a) * 2.5, sz0 - 0.3, 1.45, 1.1, 0.75, starCoral);
      }
    }, true);

    // Smooth beach pebble
    ell(-13.2, -3.5, 1.8, 2.2, 1.8, 1.1, pebble);

    // 5. Sparkling ocean sunlight glints
    const s1 = (t + 3) % 24;
    if (s1 < 8) star([12.5, 6.5, -2.2], [0, 1, 2, 2, 1, 1, 0, 0][s1], hx("#e0fbff"));
    const s2 = (t + 15) % 24;
    if (s2 < 7) star([8.0, -9.0, -2.2], [0, 1, 2, 1, 1, 0, 0][s2], hx("#ffffff"));
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return terr_sandy_beach_iso;
},
function(){
const terr_snowy_peak_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52, lt = 0.52) {
    const b = rgb(h), D = [28, 30, 62], L = [248, 252, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728"), DRIFT = hx("#eef6ff"), DRIFTL = hx("#9eb8de");

  let prims = [], drift = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function pyramid(cx, cy, z0, z1, basePts, mat, pat) {
    const planes = [];
    const apex = [cx, cy, z1];
    const mid = [cx, cy, z0 + (z1 - z0) * 0.3];
    for (let i = 0; i < basePts.length; i++) {
      const p = basePts[i], q = basePts[(i + 1) % basePts.length];
      const ux = q[0] - p[0], uy = q[1] - p[1], uz = 0;
      const vx = apex[0] - p[0], vy = apex[1] - p[1], vz = apex[2] - z0;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (nx * (mid[0] - p[0]) + ny * (mid[1] - p[1]) + nz * (mid[2] - z0) > 0) { nx = -nx; ny = -ny; nz = -nz; }
      planes.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * z0);
    }
    planes.push(0, 0, -1, -z0);
    let r = z1 - mid[2];
    for (const p of basePts) r = Math.max(r, Math.hypot(p[0] - mid[0], p[1] - mid[1], z0 - mid[2]));
    add(0, { pl: planes, c: mid, r, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) drift.push([Math.round(x) + i, Math.round(y) + j]); }

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const rock = ramp("#525e80", 0.54, 0.36);
  const rockDark = ramp("#3a425e", 0.52, 0.28);
  const snow = ramp("#dbe8fa", 0.34, 0.58);
  const pine = ramp("#2c6b54", 0.54, 0.42);

  function snowCapPat(lineZ) {
    return (x, y, z) => {
      const n = Math.sin(Math.atan2(y, x) * 5 + x * 0.15) * 3.8 + Math.cos(x * 0.35 - y * 0.25) * 2.0;
      if (z > lineZ + n) return snow;
      return Math.sin(x * 0.7 + z * 0.45) > 0.55 ? rockDark : rock;
    };
  }

  function build(t) {
    // 1. Sturdy alpine rocky plinth base
    grp(() => {
      box(0, 0, -2.5, 19.5, 19.5, 2.5, rockDark, (x, y, z, _, nz) => {
        if (nz > 0.5) {
          const cx = Math.floor(x * 0.55), cy = Math.floor(y * 0.55);
          const h = Math.sin(cx * 17.9 + cy * 39.3) * 43758.5;
          return (h - Math.floor(h)) > 0.42 ? snow : rock;
        }
        return z > -1.2 ? snow : rockDark;
      });
    });

    // 2. Steep faceted primary snowy massif peak
    const mainPts = [
      [-17, -11], [-4, -17], [12, -13], [16, 2], [9, 15], [-9, 17], [-18, 5]
    ];
    grp(() => {
      pyramid(-1.5, -1.0, -0.5, 39.5, mainPts, rock, snowCapPat(17.0));
    }, true);

    // 3. Secondary shoulder alpine ridge peak
    const subPts = [[-16, -2], [-6, -13], [6, -6], [2, 8], [-12, 10]];
    grp(() => {
      pyramid(-9.5, 8.5, -0.5, 25.5, subPts.map(p => [p[0] - 1.5, p[1] + 5.5]), rock, snowCapPat(12.5));
    }, true);

    // 4. Tiny snow-dusted evergreen pine silhouettes on lower ledge for epic scale!
    for (const [px0, py0, h] of [[11.5, 11.0, 6.2], [14.0, 6.5, 5.0], [7.5, 14.0, 4.8]]) {
      cyl(px0, py0, 0.0, h, 2.6, 0.4, pine);
      cyl(px0, py0, h * 0.52, h + 0.5, 1.5, 0.2, snow);
    }

    // 5. Animated spindrift snow smoke streaming off the sharp summit ridge!
    for (let j = 0; j < 10; j++) {
      const u = ((t + j * 4.8) % 48) / 48;
      const dx = -1.2 + u * 18.0;
      const dy = -1.0 - u * 4.5 + Math.sin(u * Math.PI * 3 + j * 0.4) * 1.1;
      const dz = 38.6 - u * 4.6 + Math.sin(u * Math.PI * 2) * 1.3;
      const p = scr(dx, dy, dz);
      puff(p[0], p[1], u < 0.18 ? 1 : (u < 0.65 ? 2 : 1));
    }
  }

  function render(t) {
    prims = []; drift = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const m of drift) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = DRIFTL;
      }
    }
    for (const m of drift) put(m[0], m[1], DRIFT);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return terr_snowy_peak_iso;
},
function(){
const terr_volcano_mini_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54, lt = 0.44) {
    const b = rgb(h), D = [30, 18, 36], L = [255, 226, 200];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), ASH_DK = hx("#695d70"), ASH_MD = hx("#a59cad"), ASH_LT = hx("#dcd4e3"), ASH_GLOW = hx("#e89a7a");

  let prims = [], smokes = [], embers = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function craterTube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else {
            s = wall;
            const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
            hnx = -wx / l; hny = -wy / l; hnz = 0.2;
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const basalt = ramp("#523937", 0.54, 0.36);
  const basaltDark = ramp("#362529", 0.54, 0.28);
  const rimGlow = ramp("#b84725", 0.48, 0.42);
  const lavaDeep = flat("#c7261e");
  const lavaMid = flat("#ff6d21");
  const lavaHot = flat("#ffc836");
  const lavaCore = flat("#fff8a8");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const flowPhase = (t / N) * Math.PI * 4;

    // 1. Rugged charred-rock square cutaway plinth
    grp(() => {
      box(0, 0, -2.6, 19.8, 19.8, 2.6, basaltDark, (x, y, z, _, nz) => {
        if (nz > 0.5 && x > 14 && Math.abs(y - 2) < 2.2) return pulse > 0.5 ? lavaHot : lavaMid;
        return Math.sin(x * 0.6 + y * 0.8 + z) > 0.4 ? basalt : basaltDark;
      });
    });

    // 2. Dark basalt volcanic cone with recessed pulsing molten crater!
    grp(() => {
      craterTube(0, 0, -0.5, 22.8, 20.5, 8.6, 2.2, 19.2 + pulse * 0.9, basalt, (x, y, z, inside, nz) => {
        // Inside crater magma pool
        if (inside && nz > 0.5) {
          const r = Math.hypot(x, y);
          if (r < 2.2 + pulse * 1.3) return lavaCore;
          if (r < 4.2 + pulse * 0.8) return lavaHot;
          return pulse > 0.35 ? lavaMid : lavaDeep;
        }
        // Reflected warm orange rim-lighting on inner crater walls
        if (inside) return z > 21.0 ? rimGlow : lavaDeep;
        // Glowing outer crater rim notches
        if (z > 21.4) {
          return Math.sin(Math.atan2(y, x) * 5) > 0.35 ? rimGlow : basaltDark;
        }
        // Two winding animated lava streams flowing down front slopes!
        const a = Math.atan2(y, x);
        const s1 = Math.abs(a - (0.28 + Math.sin(z * 0.35) * 0.14));
        const s2 = Math.abs(a - (1.35 + Math.cos(z * 0.3) * 0.14));
        if (s1 < 0.19 || (s2 < 0.16 && z > 6.5)) {
          const wave = Math.sin(z * 0.65 + flowPhase);
          if (wave > 0.58) return lavaCore;
          if (wave > 0.15) return lavaHot;
          return wave > -0.35 ? lavaMid : lavaDeep;
        }
        // Craggy rocky cone slopes
        return Math.sin(a * 9 + z * 0.35) > 0.45 ? basaltDark : basalt;
      });
    }, true);

    // 3. Billowing volcanic ash smoke puffs drifting smoothly upward
    for (let j = 0; j < 6; j++) {
      const u = ((t + j * 8) % 48) / 48;
      const sx = Math.sin(u * Math.PI * 2 + j) * 2.8 + u * 6.5;
      const sy = Math.cos(u * Math.PI * 2 + j) * 2.0 - u * 3.0;
      const sz = 23.0 + u * 18.0;
      const p = scr(sx, sy, sz);
      const r = u < 0.25 ? 2 : (u < 0.62 ? 4 : (u < 0.85 ? 3 : 2));
      smokes.push([p[0], p[1], r, u < 0.28]);
    }

    // 4. Tiny rising orange ember sparks popping out of crater
    for (let j = 0; j < 3; j++) {
      const u = ((t + j * 16) % 24) / 24;
      const p = scr(Math.sin(j * 2.3 + u * 5) * 4.5, Math.cos(j * 1.9 + u * 4) * 4.5, 22.0 + u * 11.0);
      if (u < 0.75) embers.push([p[0], p[1], u < 0.4 ? lavaCore[0] : lavaMid[0]]);
    }
  }

  function render(t) {
    prims = []; smokes = []; embers = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    // Draw billowing smoke puffs with dark outline & warm bottom glow
    for (const s of smokes) {
      const r = s[2];
      for (let dy = -r - 1; dy <= r + 1; dy++) {
        for (let dx = -r - 1; dx <= r + 1; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= (r + 0.8) * (r + 0.8) && d > r * r) {
            const x = s[0] + dx, y = s[1] + dy;
            if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = OUT;
          }
        }
      }
    }
    for (const s of smokes) {
      const r = s[2];
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const c = (s[3] && dy > 0) ? ASH_GLOW : (dy < -r * 0.3 && dx < r * 0.3 ? ASH_LT : (dy > r * 0.35 ? ASH_DK : ASH_MD));
            put(s[0] + dx, s[1] + dy, c);
          }
        }
      }
    }
    for (const e of embers) put(e[0], e[1], e[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return terr_volcano_mini_iso;
}
]);
