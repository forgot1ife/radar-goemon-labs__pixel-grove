window.pixelBatch("6931-iso",[
function(){
const cargo_bike_front_box_iso = (() => {
  // 前荷台に花を積むカーゴ自転車　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");
  const bike = ramp("#2b7d4c", 0.54), crate = ramp("#c98f52", 0.52), crateSeam = ramp("#8f5c2d", 0.56);
  const tire = ramp("#3b3a4a", 0.55), rim = ramp("#ccd6e2", 0.42), spokeC = ramp("#f0f5fa", 0.35);
  const leather = ramp("#8c4f2a", 0.54), foliage = ramp("#3c944d", 0.52), soil = ramp("#5c3d28", 0.55);
  const fRed = ramp("#ec4058", 0.46), fYel = ramp("#f8cf3c", 0.42), fLav = ramp("#a372f0", 0.46), fPink = ramp("#ff85b5", 0.42);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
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
  function wheel(cx, cy, cz, r, spin) {
    // Rotate vertical cylinder axis onto Y so wheel stands upright parallel to X-Z plane
    rot(Rx(Math.PI / 2), [cx, cy, cz]);
    const wPat = (lx, ly, lz) => {
      const dx = lx - cx, dy = ly - cy;
      const d = Math.hypot(dx, dy);
      if (d > r * 0.72) return tire;
      if (d > r * 0.56) return rim;
      if (d < r * 0.22) return rim;
      const ang = Math.atan2(dy, dx) + spin;
      if (Math.abs(Math.sin(ang * 2)) < 0.34) return spokeC;
      return tire;
    };
    cyl(cx, cy, cz - 1.5, cz + 1.5, r, r, tire, wPat);
    end();
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const spin = a;
    const bounce = Math.sin(a * 2) * 1.45;

    // Twin front wheels under wooden crate
    wheel(9.5, -11.4, 8.2, 7.6, spin);
    wheel(9.5, 11.4, 8.2, 7.6, spin);
    // Rear bike wheel
    wheel(-15.5, 0, 9.2, 8.6, spin);

    // Front axle bar joining twin wheels
    rot(Rx(Math.PI / 2), [9.5, 0, 8.2]);
    cyl(9.5, 0, -4.0, 20.4, 1.3, 1.3, rim, null);
    end();

    // Rich forest-green tube bike frame connecting crate to rear wheel
    grp(() => {
      box(-3.0, 0, 10.6, 12.2, 1.4, 1.4, bike, null); // main lower backbone
      // Diagonal seat tube
      rot(Ry(-0.28), [-8.5, 0, 18.0]);
      cyl(-8.5, 0, 9.5, 25.5, 1.5, 1.5, bike, null);
      end();
      // Diagonal rear forks
      rot(Ry(0.42), [-11.5, 0, 16.5]);
      box(-12.5, 1.6, 16.2, 1.0, 0.8, 7.6, bike, null);
      box(-12.5, -1.6, 16.2, 1.0, 0.8, 7.6, bike, null);
      end();
      // Steering column behind wooden crate
      rot(Ry(0.22), [-0.2, 0, 21.0]);
      cyl(-0.2, 0, 11.0, 28.5, 1.45, 1.45, bike, null);
      end();
      // Curved handlebars + brown leather grips
      rot(Rx(Math.PI / 2), [-1.2, 0, 28.5]);
      cyl(-1.2, 0, 21.0, 36.0, 1.15, 1.15, rim, null);
      cyl(-1.2, 0, 19.0, 23.0, 1.5, 1.5, leather, null);
      cyl(-1.2, 0, 34.0, 38.0, 1.5, 1.5, leather, null);
      end();
      // Brown leather saddle
      ell(-9.6, 0, 26.2, 4.4, 2.8, 1.6, leather, null);
    }, true);

    // Big slatted oak wooden cargo crate on the front
    grp(() => {
      const cratePat = (x, y, z) => {
        if (Math.abs(z - Math.round(z / 3.8) * 3.8) < 0.42) return crateSeam;
        if (Math.abs(x - 9.5) > 8.0 && Math.abs(y) > 8.2) return crateSeam;
        return crate;
      };
      box(9.5, 0, 16.2 + bounce * 0.25, 9.2, 9.8, 7.2, crate, cratePat);
      // Dark potting soil bed visible at top
      box(9.5, 0, 22.8 + bounce * 0.25, 7.9, 8.5, 0.9, soil, null);
    }, true);

    // Lush overflowing colorful flower bouquet bouncing joyfully in crate!
    grp(() => {
      const fz = 24.4 + bounce;
      ell(9.0, -3.5, fz, 5.2, 4.8, 3.6, foliage, null);
      ell(10.8, 3.5, fz + 0.4, 5.0, 4.6, 3.5, foliage, null);
      ell(6.0, 1.2, fz + 1.0, 4.5, 4.4, 3.6, foliage, null);
      ell(13.2, -0.5, fz + 0.2, 4.2, 4.2, 3.2, foliage, null);
      // Vibrant blooms (red tulip, yellow daisies, lavender cluster, pink roses)
      ell(6.5, -2.5, fz + 4.4, 2.7, 2.7, 2.8, fRed, null);
      ell(12.2, 4.2, fz + 4.2, 2.8, 2.8, 2.4, fYel, null);
      ell(9.2, 0.5, fz + 6.4, 2.6, 2.6, 3.4, fLav, null);
      ell(13.6, -2.6, fz + 3.8, 2.5, 2.5, 2.3, fPink, null);
      ell(5.8, 4.2, fz + 3.6, 2.4, 2.4, 2.2, fPink, null);
      ell(10.8, -4.8, fz + 3.4, 2.3, 2.3, 2.1, fYel, null);
    }, true);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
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
return cargo_bike_front_box_iso;
},
function(){
const drop_leaf_bistro_table_iso = (() => {
  // 天板が畳める小さな折り畳み机　12fps・48コマ（アイソメトリック立体）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");
  const amber = ramp("#d1883f", 0.5), amberDark = ramp("#965622", 0.55), legWood = ramp("#8b4e22", 0.56);
  const brass = ramp("#f2c852", 0.45), shine = flat("#ffe8ad");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
    }
    return out;
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) {
    const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat: null });
  }

  function makeHalfDisk(R, stripW, side) {
    // Returns convex polygon points in CCW order for circular cap cut at |x| = stripW
    const pts = [];
    const ang0 = Math.acos(stripW / R);
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const a = -ang0 + (i / segs) * (2 * ang0);
      pts.push([side * Math.cos(a) * R, side * Math.sin(a) * R]);
    }
    return pts;
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const flap = (0.5 - 0.5 * Math.cos(phase)) * 0.72; // gentle fold down & open up (0..41 deg)
    const gleamPos = (t / N) * 44 - 22;

    const topPat = (x, y, z) => {
      if (z > 31.8) {
        if (Math.abs((x + y * 0.45) - gleamPos) < 1.6) return shine;
        if (Math.abs(y - Math.round(y / 3.8) * 3.8) < 0.35) return amberDark;
      }
      return amber;
    };

    const R = 19.5, W = 5.4, Z = 30.8;

    // Turned wooden central pedestal & 4 curved splayed tripod/quad feet
    grp(() => {
      cyl(0, 0, 10.5, 29.8, 3.6, 2.8, legWood);
      cyl(0, 0, 16.0, 19.2, 4.6, 4.6, amberDark);
      cyl(0, 0, 26.5, 29.8, 4.8, 3.4, amberDark);
      for (let i = 0; i < 4; i++) {
        const ang = i * (Math.PI / 2) + Math.PI / 4;
        rot(mul(Rz(ang), Ry(0.75)), [0, 0, 11.2]);
        box(7.8, 0, 8.8, 8.2, 1.8, 1.6, legWood, null);
        end();
      }
    });

    // Fixed central plank deck strip
    box(0, 0, Z, W, Math.sqrt(R * R - W * W), 1.35, amber, topPat);

    // Hinged right semicircular drop-leaf wing (+X)
    rot(Ry(flap), [W, 0, Z]);
    grp(() => {
      vpr(Z - 1.35, Z + 1.35, makeHalfDisk(R, W, 1), amber, topPat);
    }, true);
    end();

    // Hinged left semicircular drop-leaf wing (-X)
    rot(Ry(-flap), [-W, 0, Z]);
    grp(() => {
      vpr(Z - 1.35, Z + 1.35, makeHalfDisk(R, W, -1), amber, topPat);
    }, true);
    end();

    // Shining brass hinge plates seated along both fold seams
    for (const sx of [-W, W]) for (const sy of [-9.0, 9.0]) {
      box(sx, sy, Z + 1.25, 1.25, 1.9, 0.55, brass, null);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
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
return drop_leaf_bistro_table_iso;
},
function(){
const wooden_cribbage_board_iso = (() => {
  // 木製クリベッジの点挿し盤　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe86e");
  const walnut = ramp("#8a522e", 0.52), woodDark = ramp("#57301a", 0.56), inlay = ramp("#cfa062", 0.42);
  const hole = ramp("#2b1714", 0.4);
  const redPeg = ramp("#e83842", 0.48), bluePeg = ramp("#3084e6", 0.48);

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
    }
    return out;
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function vpr(z0, z1, pts, mat, pat) {
    const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat: null });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat: null });
  }

  // Stadium contour points for rounded walnut cribbage board
  const boardPts = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI;
    boardPts.push([11.5 + Math.cos(a) * 11.5, Math.sin(a) * 11.5]);
  }
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI;
    boardPts.push([-11.5 + Math.cos(a) * 11.5, Math.sin(a) * 11.5]);
  }

  // Precompute curved U-track hole positions
  const holes = [];
  for (let i = 0; i < 6; i++) holes.push([-11.5 + i * 4.4, 5.2]);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI / 2 - ((i + 0.5) / 5) * Math.PI;
    holes.push([12.2 + Math.cos(a) * 5.2, Math.sin(a) * 5.2]);
  }
  for (let i = 0; i < 6; i++) holes.push([10.5 - i * 4.4, -5.2]);

  function drawPeg(x, y, zBase, mat) {
    grp(() => {
      cyl(x, y, zBase, zBase + 6.8, 1.3, 1.5, mat);
      ell(x, y, zBase + 7.4, 2.0, 2.0, 1.7, mat);
    }, true);
  }

  function build(t) {
    const topZ = 8.4;
    const boardPat = (x, y, z) => {
      if (z > topZ - 0.35) {
        // Golden inlaid wood border seam
        const dx = Math.max(0, Math.abs(x) - 11.5);
        const rimDist = Math.hypot(dx, y);
        if (rimDist > 8.6 && rimDist < 9.5) return inlay;
        // Double track lane groove line
        for (const h of holes) {
          if (Math.hypot(x - h[0], y - h[1]) < 1.1) return hole;
          if (Math.hypot(x - h[0], y - (h[1] * 0.55)) < 0.9) return hole;
        }
        // Subtle walnut grain
        if (Math.sin(y * 1.45 + x * 0.25) > 0.72) return woodDark;
      }
      return Math.abs(z - 4.0) < 0.5 ? inlay : walnut;
    };

    vpr(0, topZ, boardPts, walnut, boardPat);

    // Static blue & red scoring pegs sitting firmly in track holes
    drawPeg(holes[2][0], holes[2][1], topZ, bluePeg);
    drawPeg(holes[3][0], holes[3][1] * 0.55, topZ, bluePeg);
    drawPeg(holes[1][0], holes[1][1] * 0.55, topZ, redPeg);

    // Animated red lead peg hopping playfully from hole[2] over to hole[4]!
    const u = (t % N) / N;
    let hx0 = holes[2][0], hy0 = holes[2][1] * 0.55;
    let hx1 = holes[4][0], hy1 = holes[4][1] * 0.55;
    let px0 = hx0, py0 = hy0, pz0 = topZ;
    if (u < 0.5) {
      const k = u / 0.5;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      px0 = hx0 + (hx1 - hx0) * e;
      py0 = hy0 + (hy1 - hy0) * e;
      pz0 = topZ + Math.sin(e * Math.PI) * 12.5;
    } else if (u < 0.65) {
      px0 = hx1; py0 = hy1; pz0 = topZ;
      const sp = Math.floor((u - 0.5) / 0.04);
      const r = [1, 2, 3, 2, 1][sp] || 0;
      if (r > 0) { const s = scr(px0, py0, topZ + 8.5); sparks.push([s[0], s[1], r, GOLD]); }
    } else {
      const k = (u - 0.65) / 0.35;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      px0 = hx1 + (hx0 - hx1) * e;
      py0 = hy1 + (hy0 - hy1) * e;
      pz0 = topZ + Math.sin(e * Math.PI) * 11.0;
    }
    drawPeg(px0, py0, pz0, redPeg);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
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
return wooden_cribbage_board_iso;
},
function(){
const lavender_iced_lemonade_iso = (() => {
  // 紫に輝くラベンダーレモネード　12fps・48コマ（アイソメトリック立体ガラス）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const ink = new Uint32Array(size * size);

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  const C = {
    K: hx("#251728"), W: hx("#ffffff"),
    G1: hx("#5c688c"), G2: hx("#8ea6c9"), G3: hx("#c2d7f0"), G4: hx("#e8f4ff"),
    L0: hx("#5b3a94"), L1: hx("#8058c9"), L2: hx("#a882f0"), L3: hx("#cfaeff"), L4: hx("#eddfff"),
    Y0: hx("#c9a124"), Y1: hx("#f5cf48"), Y2: hx("#ffeb85"), Y3: hx("#fff6c2"),
    I0: hx("#9fc2e6"), I1: hx("#cce6ff"), I2: hx("#f2fbff"),
    P0: hx("#532878"), P1: hx("#8b52c9"), P2: hx("#bc8cf7"), P3: hx("#e2c7ff"),
    S0: hx("#2d6e44"), S1: hx("#4da35c"), S2: hx("#84cf78"),
    R0: hx("#d63a5c"), R1: hx("#ff7898")
  };

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) dot(c, x, y);
      }
    }
  }
  // True 2:1 isometric cube (ice cube floating inside liquid)
  function iceCube(cx, cy, z, s) {
    const ox = cx, oy = cy - z;
    const p = (x, y, h) => [ox + (x - y), oy + (x + y) * 0.5 - h];
    const h = s;
    // Left-front face (mid cool)
    poly([p(-s, s, 0), p(s, s, 0), p(s, s, h), p(-s, s, h)], C.I1);
    // Right-front face (darkest cool)
    poly([p(s, -s, 0), p(s, s, 0), p(s, s, h), p(s, -s, h)], C.I0);
    // Top face (brightest)
    poly([p(-s, -s, h), p(s, -s, h), p(s, s, h), p(-s, s, h)], C.I2);
    // Crisp white upper rim dot
    dot(C.W, Math.round(ox), Math.round(oy - h * 0.6));
  }

  const cx = 38, topY = 26, botY = 64, aspect = 0.42;
  function cupRxAt(y) {
    const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 18.5 + Math.sin(q * Math.PI) * 3.8 - q * 3.2;
  }

  return function(frame = 0) {
    ink.fill(0);
    data.fill(0);
    const t = ((Math.floor(frame) % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tilt = 1.45 * Math.sin(phase * 2);
    const surfBaseY = 36;

    // Lemon wheel slice tucked on right rim (behind front lip)
    const lx = cx + 17.5, ly = topY - 1.5;
    oval(C.Y0, lx, ly, 8.2, 7.6);
    oval(C.Y3, lx - 0.5, ly - 0.5, 6.8, 6.2);
    oval(C.Y1, lx - 0.5, ly - 0.5, 5.4, 4.9);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      for (let r = 1; r <= 5; r++) dot(C.Y3, lx - 0.5 + Math.cos(a) * r, ly - 0.5 + Math.sin(a) * r);
    }

    // Thick clear glass bottom foot
    const baseR = cupRxAt(botY);
    for (let y = botY + 3; y >= botY - 2; y--) {
      oval(y >= botY + 2 ? C.G1 : y >= botY ? C.G2 : C.G3, cx, y, baseR, baseR * aspect);
    }

    // Back translucent glass upper wall
    for (let y = topY; y <= surfBaseY + 2; y++) {
      const r = cupRxAt(y);
      oval(y < topY + 3 ? C.G4 : C.G3, cx, y, r, r * aspect);
    }
    for (let y = topY; y <= surfBaseY + 1; y++) {
      const r = cupRxAt(y) - 1.6;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.72) dot(C.G2, x, y);
        else if (u < -0.18) dot(C.G4, x, y);
      }
    }

    // Lavender-to-lemonade radiant liquid body
    for (let y = surfBaseY - 2; y <= botY + 1; y++) {
      const r = cupRxAt(y);
      const rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const surfY = surfBaseY + u * tilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.2;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) {
          dot(u < -0.85 ? C.G4 : u > 0.85 ? C.G1 : C.G3, x, y);
        } else if (y > botCurve - 1.0) {
          dot(y > botCurve ? C.G1 : C.G2, x, y);
        } else {
          const depth = (y - surfY) / Math.max(1, botCurve - surfY);
          if (depth > 0.76) {
            dot(u < -0.15 ? C.Y2 : C.Y1, x, y);
          } else if (depth > 0.62) {
            dot(u < 0 ? C.L3 : C.Y2, x, y);
          } else if (u < -0.45) {
            dot(C.L3, x, y);
          } else if (u < 0.25) {
            dot(depth < 0.35 ? C.L2 : C.L1, x, y);
          } else {
            dot(C.L0, x, y);
          }
        }
      }
    }

    // Swaying isometric meniscus surface
    const surfR = cupRxAt(surfBaseY) - 1.8, surfRy = surfR * aspect;
    for (let y = Math.floor(surfBaseY - surfRy - 3); y <= Math.ceil(surfBaseY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const ly0 = surfBaseY + u * tilt;
        const v = (y - ly0) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.78) dot(v < 0 ? C.L1 : C.L4, x, y);
        else if (u < -0.18) dot(C.L4, x, y);
        else dot(C.L3, x, y);
      }
    }

    // Floating 3D isometric ice cubes bobbing gently inside meniscus
    iceCube(cx - 6.0, surfBaseY + 2.0, Math.sin(phase) * 1.6 + 2.0, 4.4);
    iceCube(cx + 5.2, surfBaseY + 4.5, Math.sin(phase + 2.1) * 1.6 + 1.2, 4.2);
    iceCube(cx + 0.2, surfBaseY + 13.0, Math.sin(phase + 4.2) * 1.1, 4.1);

    // Rising sparkling white bubbles
    for (let b = 0; b < 7; b++) {
      const u = ((t + b * 7) % N) / N;
      const by = botY - 3 - u * 26;
      const bx = cx + Math.sin(b * 2.1 + u * 5) * 9.5;
      if (by > surfBaseY + 1) {
        dot(C.W, bx, by);
        if (b % 2 === 0) dot(C.G4, bx + 1, by + 1);
      }
    }

    // Clear glass bottom arc highlight
    for (let x = Math.ceil(cx - baseR); x <= Math.floor(cx + baseR); x++) {
      const u = (x - cx) / baseR;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (baseR * aspect) + 0.6;
      dot(u < 0.1 ? C.G4 : C.G3, x, arcY);
      dot(u < -0.05 ? C.W : C.G2, x, arcY + 1);
    }

    // Lavender flower sprig rising out of the glass tilted slightly left
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const sx = cx - 4.0 - u * 10.5;
      const sy = surfBaseY + 1.0 - u * 26.0;
      dot(u < 0.4 ? C.S0 : C.S1, sx, sy);
      dot(C.S2, sx + 1, sy);
    }
    for (let k = 0; k < 5; k++) {
      const u = 0.48 + k * 0.13;
      const fx = cx - 4.0 - u * 10.5;
      const fy = surfBaseY + 1.0 - u * 26.0;
      oval(k % 2 === 0 ? C.P1 : C.P2, fx - 2.0, fy, 1.9, 1.5);
      oval(k % 2 === 0 ? C.P2 : C.P3, fx + 1.8, fy - 0.8, 1.9, 1.5);
      dot(C.P3, fx - 2.5, fy - 1.0);
    }
    // Small striped coral-pink drinking straw peeking slightly right
    for (let y = 13; y <= 35; y++) {
      const sx = cx + 4.5 + ((35 - y) / 22) * 5.0;
      const stripe = Math.floor((y + Math.sin(phase) * 0.5) / 3) % 2 === 0;
      dot(stripe ? C.R0 : C.W, sx - 1.2, y);
      dot(stripe ? C.R1 : C.W, sx, y);
      dot(stripe ? C.R0 : C.G3, sx + 1.2, y);
    }

    // Crisp glass upper rim lip
    const rimRx = cupRxAt(topY) + 0.9, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.03) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? C.G4 : C.G3, x, y - 1);
      dot(front ? (Math.cos(a) < 0.2 ? C.W : C.G3) : C.G4, x, y);
      dot(front ? C.G1 : C.G2, x, y + 1);
    }

    // Glass specular vertical sheen streaks
    for (let y = 39; y <= 59; y++) {
      const r = cupRxAt(y);
      dot(C.W, cx - r * 0.68, y);
      dot(C.G4, cx - r * 0.68 + 1, y);
      if (y < 52) dot(C.G4, cx + r * 0.72, y);
    }

    // 1px crisp dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (ink[i]) { data[i] = ink[i]; continue; }
        if ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) || (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size])) {
          data[i] = C.K;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lavender_iced_lemonade_iso;
},
function(){
const coastal_salt_terraces_iso = (() => {
  // 海辺に広がる白い塩田の朝景　12fps・48コマ（アイソメトリック立体ジオラマ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const rock = ramp("#6d687e", 0.56), sand = ramp("#c2a27c", 0.48), grass = ramp("#61a862", 0.48);
  const saltRidge = ramp("#f5f8fc", 0.28), brine = ramp("#7ecbe6", 0.42), brineHi = flat("#dff6ff"), sunGlint = flat("#fff2b2");
  const sea = ramp("#2c72b8", 0.5), seaDeep = ramp("#1d4f8c", 0.55), foam = flat("#ebf9ff");
  const wood = ramp("#965f36", 0.54), woodRoof = ramp("#b85838", 0.5), sail = ramp("#f7f2e4", 0.32);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat: null });
  }
  function tw(f, at, p) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], hx("#fff3b0")]); }
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const gleam = (t / N) * 34 - 17;

    // 1. Isometric square diorama bedrock cliff block (16 half-size = 64px wide!)
    box(0, 0, -4.5, 16.0, 16.0, 4.5, rock, (x, y, z) => (z > -2.0 ? sand : rock));

    // 2. Blue sea cutout corner along front-right edge (+x > 4 or +y > 6) with animated shoreline foam
    const seaPat = (x, y, z) => {
      if (z > 0.2) {
        if (Math.abs(x - 6.5 - Math.sin(phase + y * 0.4) * 0.7) < 0.9 || Math.abs(y - 7.5 - Math.sin(phase + x * 0.4) * 0.7) < 0.9) return foam;
        if (Math.abs((x - y) - gleam) < 1.3) return brineHi;
        return sea;
      }
      return z > -2.2 ? sea : seaDeep;
    };
    box(10.6, 0, -1.6, 5.4, 16.0, 2.2, sea, seaPat);
    box(0, 11.2, -1.6, 16.0, 4.8, 2.2, sea, seaPat);

    // 3. Lower stepped white salt terrace pans beside the sea
    const panPat = (x, y, z) => {
      if (z > 3.6) {
        // Geometric white salt crystal ridges dividing glistening brine pools
        if (Math.abs(x + 2) < 0.85 || Math.abs(x - 5.2) < 0.85 || Math.abs(y - 0.8) < 0.85 || Math.abs(y + 6.5) < 0.85) return saltRidge;
        if (Math.abs((x + y * 0.6) - gleam) < 1.8) return sunGlint;
        if (Math.sin(x * 1.4 - phase) * Math.cos(y * 1.4 + phase) > 0.65) return brineHi;
        return brine;
      }
      return saltRidge;
    };
    box(-4.2, -2.2, 2.2, 10.6, 9.6, 2.2, saltRidge, panPat);

    // 4. Upper elevated coastal terrace plateau & grass bluff corner
    box(-9.2, -9.2, 5.8, 6.8, 6.8, 4.2, saltRidge, (x, y, z) => {
      if (z > 9.4) return (x < -10.5 && y < -9.5) ? grass : saltRidge;
      return sand;
    });
    // Tiny white salt crystals heaped on terrace corner
    box(1.5, -10.5, 4.4, 3.8, 4.8, 1.4, saltRidge, (x, y, z) => z > 5.4 ? brineHi : saltRidge);
    // Little raised salt pan divider dikes sticking slightly above brine
    box(-4.2, 0.8, 4.7, 10.6, 0.65, 0.45, saltRidge, null);
    box(-2.0, -2.2, 4.7, 0.65, 9.6, 0.45, saltRidge, null);

    // 5. Miniature wooden coastal salt-pump windmill on the back plateau
    const wx = -9.6, wy = -9.8, wz = 10.0;
    grp(() => {
      cyl(wx, wy, wz, wz + 14.5, 4.0, 2.5, wood);
      cyl(wx, wy, wz + 14.5, wz + 18.0, 2.9, 0.7, woodRoof);
      // Spinning 4-blade timber & crisp white canvas sail rotor facing front-right (+x)
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2);
        rot(Rx(phase + a), [wx + 3.0, wy, wz + 13.5]);
        box(wx + 3.6, wy, wz + 19.2, 0.45, 0.65, 6.2, wood, null);
        box(wx + 4.0, wy + 1.5, wz + 20.0, 0.35, 1.75, 4.9, sail, null);
      }
      end();
    }, true);

    // Morning sunlight twinkles across water & sparkling salt pans
    tw(t, 4, [-1.5, 3.2, 5.4]);
    tw(t, 18, [8.5, 5.5, 1.8]);
    tw(t, 32, [-5.0, -5.0, 5.4]);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
return coastal_salt_terraces_iso;
},
function(){
const hand_grip_dynamometer_iso = (() => {
  // 握力を測る医療用握力計　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), RED = hx("#e83842"), GOLD = hx("#ffe86e");
  const metal = ramp("#aebdcb", 0.48), metalDark = ramp("#66768a", 0.55);
  const dialFace = flat("#f5f8fc"), tickDark = flat("#2d3c52"), zoneGreen = flat("#4cc978"), zoneRed = flat("#f05a5a");
  const grip = ramp("#2b7882", 0.52);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], lines = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat: null });
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const squeeze = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.1); // 0..1 smooth grip squeeze
    const gripLift = squeeze * 5.2;

    // Lower dual-bar medical dynamometer frame
    grp(() => {
      // Top mounting neck linking dial to handle frame
      cyl(0, 0, 0.5, 6.2, 4.4, 3.8, metalDark, null);
      // Horizontal fixed silver upper grip bar
      box(0, 0, 0.8, 17.5, 4.0, 2.3, metal, null);
      // Left & right sliding guide struts descending downward
      box(-14.6, 0, -8.5, 2.4, 3.2, 9.6, metal, null);
      box(14.6, 0, -8.5, 2.4, 3.2, 9.6, metal, null);
      // Bottom fixed base stabilizer rail
      box(0, 0, -16.8, 16.5, 3.4, 2.1, metalDark, null);
    }, true);

    // Movable dark-teal contoured rubber lower squeeze handle lifting toward top bar!
    grp(() => {
      box(0, 0, -10.8 + gripLift, 12.6, 4.4, 2.5, grip, (x, y, z) => (Math.abs(x) % 4 < 1.0 && z < -9.5 + gripLift) ? metalDark : grip);
      // Inner steel return spring guide rod between movable handle & top rail
      cyl(-6.2, 0, -8.4 + gripLift, -1.2, 1.4, 1.4, metalDark, null);
      cyl(6.2, 0, -8.4 + gripLift, -1.2, 1.4, 1.4, metalDark, null);
    }, true);

    // Upper chunky round white analog dial gauge facing front-left (+Y)
    const dcx = 0, dcy = 0, dcz = 19.2, R = 14.2;
    rot(Rx(-Math.PI / 2), [dcx, dcy, dcz]);
    const dialPat = (lx, ly, lz) => {
      // With Rx(-90), local +z maps to world +y (front-left viewer), local -y maps to world +z (up)
      if (lz > dcz + 2.9) {
        const dx = lx - dcx, dy = -(ly - dcy);
        const rad = Math.hypot(dx, dy);
        if (rad < R - 2.3) {
          const ang = Math.atan2(dy, dx);
          // Subtle color scale zones around upper dial rim
          if (rad > R - 4.7 && rad < R - 3.0) {
            if (ang > 0.7 && ang < 2.2) return zoneGreen;
            if (ang >= -0.35 && ang <= 0.7) return zoneRed;
          }
          // Crisp dark graduation tick marks
          if (rad > R - 5.2 && rad < R - 2.8) {
            const ticks = Math.abs(Math.sin(ang * 6));
            if (ticks < 0.22) return tickDark;
          }
          return dialFace;
        }
      }
      return metal;
    };
    grp(() => {
      cyl(dcx, dcy, dcz - 3.8, dcz + 3.8, R, R, metal, dialPat);
    }, true);
    end();

    // Sweeping red measurement needle on front dial face (+Y = 3.9)
    const nAng = Math.PI * 1.15 - squeeze * Math.PI * 1.35; // sweep from lower-left up clockwise to lower-right
    const p0 = scr(dcx, 4.4, dcz);
    const p1 = scr(dcx + Math.cos(nAng) * 8.8, 4.4, dcz + Math.sin(nAng) * 8.8);
    lines.push([p0, p1, RED]);
    ell(dcx, 4.1, dcz, 1.8, 1.2, 1.8, metalDark);

    // Peak squeeze celebration twinkle on upper dial bezel
    if (squeeze > 0.85) {
      const s = scr(12.2, 3.8, 28.0);
      sparks.push([s[0], s[1], squeeze > 0.94 ? 3 : 2, GOLD]);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
    for (const ln of lines) {
      const a = ln[0], b = ln[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        put(x, y, ln[2]);
        put(x + 1, y, ln[2]);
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
return hand_grip_dynamometer_iso;
},
function(){
const barometer_mercury_tube_iso = (() => {
  // 大気圧を測るトリチェリの水銀柱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");
  const wood = ramp("#8b522c", 0.54), woodDark = ramp("#5b3119", 0.56);
  const brass = ramp("#e8ba4d", 0.46), glass = ramp("#c6dff5", 0.34), glassHi = flat("#f5fbff");
  const merc = ramp("#aebad0", 0.46), mercHi = flat("#eef6ff"), scaleGold = flat("#f7d572");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat: null });
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const mercTop = 34.0 + Math.sin(phase) * 5.2; // smooth rise/fall of silver mercury column
    const glintZ = 14 + (t / N) * 38;

    // Classic mahogany wooden L-stand plinth & upright scale backboard
    box(0, 0, 2.2, 16.5, 13.5, 2.2, wood, (x, y) => ((Math.floor(x + 20) % 4 === 0) ? woodDark : wood));
    const boardPat = (x, y, z) => {
      if (y > -3.2 && z > 14 && z < 47 && x > 2.5 && x < 9.5) {
        const tick = Math.abs(z - Math.round(z / 3.5) * 3.5);
        if (tick < 0.42 && (x < (Math.round(z / 7) * 7 === Math.round(z / 3.5) * 3.5 ? 8.8 : 6.4))) return scaleGold;
      }
      return wood;
    };
    box(2.0, -5.2, 26.8, 11.2, 2.0, 23.0, wood, boardPat);
    // Decorative top finial molding on backboard
    box(2.0, -5.2, 50.2, 12.6, 2.6, 1.4, woodDark, null);

    // Wide circular glass mercury cistern dish resting on wooden base
    grp(() => {
      tube(-3.0, 2.5, 4.4, 11.8, 9.8, 10.2, 1.3, 9.2 + Math.sin(phase * 2) * 0.25, glass, (x, y, z, hin) => {
        if (hin) return z > 8.6 ? merc : glass;
        return z > 8.0 ? glass : merc;
      });
    }, true);

    // Tall slender glass barometer tube rising straight out of the mercury cistern
    grp(() => {
      const tubePat = (x, y, z) => {
        if (z <= mercTop) {
          if (Math.abs(z - mercTop) < 1.1) return mercHi;
          if (x < -4.2 && y > 3.5) return mercHi;
          return merc;
        }
        if (Math.abs(z - glintZ) < 2.2 && x < -4.2) return glassHi;
        return glass;
      };
      cyl(-3.0, 2.5, 9.2, 48.0, 3.6, 3.6, glass, tubePat);
      // Rounded vacuum dome cap at top of glass tube
      ell(-3.0, 2.5, 48.0, 3.6, 3.6, 3.4, glass);
    }, true);

    // Two gleaming brass clamp bands anchoring the tube to the wooden backboard
    for (const cz of [21.0, 39.5]) {
      grp(() => {
        cyl(-3.0, 2.5, cz - 1.5, cz + 1.5, 4.3, 4.3, brass, null);
        box(-3.0, -1.6, cz, 2.6, 3.8, 1.4, brass, null);
      }, true);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;

  function hit(p, X0, Y0) {
    let s;
    hin = false;
    if (p.k === 0) {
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin) : p.mat;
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
return barometer_mercury_tube_iso;
},
function(){
const accordion_receipt_wallet_iso = (() => {
  // じゃばら仕切りの領収書ファイル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");
  const ochre = ramp("#d9a24c", 0.5), ochreDark = ramp("#a16e28", 0.56), stitch = ramp("#f5e3b0", 0.35);
  const paper = ramp("#f0e6d2", 0.32), gold = ramp("#f7c852", 0.42);
  const tabs = [
    ramp("#eb404f", 0.48),
    ramp("#f58536", 0.46),
    ramp("#f7cf3c", 0.42),
    ramp("#42b86a", 0.48),
    ramp("#36b5e6", 0.46),
    ramp("#5b6ee6", 0.48),
    ramp("#a85ce6", 0.48)
  ];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    let sxa = 1e9, sxb = -1e9, sya = 1e9, syb = -1e9, dMax = -1e9;
    for (const dx of [-a, a]) for (const dy of [-b, b]) for (const dz of [-c, c]) {
      const w = world(cx + dx, cy + dy, cz + dz);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      const dd = w[0] + w[1] + w[2];
      if (sx < sxa) sxa = sx; if (sx > sxb) sxb = sx;
      if (sy < sya) sya = sy; if (sy > syb) syb = sy;
      if (dd > dMax) dMax = dd;
    }
    add(0, { pl, c: [cx, cy, cz], aabb: [sxa - 1, sxb + 1, sya - 1, syb + 1], far: dMax, r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat: null });
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const fan = 0.5 - 0.5 * Math.cos(phase); // 0 = snug, 1 = wide fanned open
    const count = 7;

    // Draw front-to-back so depth early-out rejects hidden interior leaves behind the opaque cover!
    // 1. Tilting front ochre hard cover with decorative stitch border & golden clasp button
    rot(Rx(0.24 + fan * 0.28), [0, 5.2 + fan * 4.0, -11.0]);
    grp(() => {
      const coverPat = (x, y, z) => {
        if (y > 6.4 + fan * 4.0) {
          const border = (Math.abs(x) > 17.6 && Math.abs(x) < 18.8) || (Math.abs(z - 1.5) > 10.6 && Math.abs(z - 1.5) < 11.8);
          if (border && (Math.floor(x + z) % 2 === 0)) return stitch;
        }
        return ochre;
      };
      box(0, 5.2 + fan * 4.0, 1.8, 20.5, 1.6, 12.6, ochre, coverPat);
      box(0, 6.8 + fan * 4.0, 7.4, 4.4, 0.9, 5.6, ochreDark, null);
      ell(0, 7.8 + fan * 4.0, 4.8, 2.6, 1.3, 2.6, gold);
    }, true);
    end();

    // 2. Bottom pleated gusset hinge base connecting back & front covers
    box(0, -0.5 + fan * 1.5, -10.5, 20.0, 7.2 + fan * 2.2, 1.6, ochreDark, null);

    // 3. Accordion cream pleated paper pockets & rainbow index tabs fanning cleanly (front -> back)
    for (let i = count - 1; i >= 0; i--) {
      const u = i / (count - 1);
      const tilt = -0.14 + u * (0.34 + fan * 0.28) + Math.sin(phase - i * 0.45) * 0.03;
      const py = -6.0 + u * (10.5 + fan * 5.2);
      const tabX = -15.6 + i * 5.2;
      const tabLift = Math.sin(phase - i * 0.5) * 1.1 + fan * 2.2;
      rot(Rx(tilt), [0, py, -11.0]);
      grp(() => {
        box(0, py, 9.6, 18.8, 0.72, 6.2, paper, null);
        box(tabX, py, 16.6 + tabLift, 2.7, 0.88, 2.8, tabs[i], null);
      }, true);
      end();
    }

    // 4. Thick rigid back cover panel standing upright
    rot(Rx(-0.18 - fan * 0.1), [0, -8.5, -11.0]);
    box(0, -8.5, 4.0, 20.5, 1.5, 14.5, ochre, (x, y, z) => (Math.abs(x) > 18.8 || z > 16.5 || z < -8.5) ? ochreDark : ochre);
    end();
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.aabb) {
        xa = Math.max(3, Math.floor(p.aabb[0])); xb = Math.min(size - 4, Math.ceil(p.aabb[1]));
        ya = Math.max(3, Math.floor(p.aabb[2])); yb = Math.min(size - 4, Math.ceil(p.aabb[3]));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        xa = Math.max(3, Math.floor(bx - rx)); xb = Math.min(size - 4, Math.ceil(bx + rx));
        ya = Math.max(3, Math.floor(by - ry)); yb = Math.min(size - 4, Math.ceil(by + ry));
      }
      const M = p.M, far = p.far !== undefined ? p.far : (p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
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
return accordion_receipt_wallet_iso;
},
function(){
const porcelain_carousel_box_iso = (() => {
  // porcelain_carousel_box 12fps 48 frames (true 2:1 iso 3D)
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 26, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLOW = hx("#ffe884");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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
  function rot(M, p, v) {
    p = p || [0, 0, 0]; v = v || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GLOW]); }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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

  // Porcelain carousel palette
  const porc = ramp("#f4f6fc", 0.42);
  const sky = ramp("#5b9ee2", 0.48);
  const royal = ramp("#3b64b8", 0.55);
  const gold = ramp("#ebb43d", 0.50);
  const brass = ramp("#c68b2e", 0.52);
  const horsePal = [
    { body: ramp("#6bb4f0", 0.48), sad: ramp("#f0c04a", 0.45), mane: ramp("#eef4ff", 0.35) },
    { body: ramp("#f08cb4", 0.48), sad: ramp("#ffe278", 0.42), mane: ramp("#fff0f6", 0.35) },
    { body: ramp("#f4ede0", 0.45), sad: ramp("#68c4d8", 0.45), mane: ramp("#eab048", 0.45) }
  ];

  function drawHorse(ang, bob, p) {
    const R = 10.6;
    const tx = Math.cos(ang) * R, ty = Math.sin(ang) * R;
    // Tangent direction facing counter-clockwise
    const yaw = ang + Math.PI * 0.5;
    rot(Rz(yaw), [0, 0, 0], [tx, ty, bob]);
    grp(() => {
      // Brass pole passing through horse
      cyl(0, 0, 2 - bob, 26 - bob, 0.9, 0.9, brass);
      // Plump body
      ell(0, 0, 12.2, 4.9, 2.7, 2.9, p.body);
      // Saddle blanket
      ell(0.2, 0, 14.0, 2.5, 2.6, 1.8, p.sad);
      // Arched neck & head
      ell(3.8, 0, 15.0, 2.0, 1.8, 3.0, p.body);
      ell(5.5, 0, 17.0, 2.6, 1.5, 1.5, p.body);
      // Tiny mane crest
      ell(2.6, 0, 16.5, 1.3, 0.9, 1.8, p.mane);
      // Tail
      ell(-4.9, 0, 11.4, 1.8, 1.0, 2.1, p.mane);
      // Tucked legs
      ell(3.0, 0, 9.2, 1.2, 2.2, 2.2, p.body);
      ell(-3.0, 0, 9.4, 1.2, 2.2, 2.1, p.body);
    }, true);
    end();
  }

  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len);
  const sOid = new Int16Array(len), sHard = new Uint8Array(len);
  let staticBuilt = false;

  function drawStaticPart() {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    cyl(0, 0, -5.5, -3.2, 18.5, 17.2, gold);
    cyl(0, 0, -3.2, 2.8, 16.5, 16.5, porc, (x, y, z) => {
      if (z > -1.0 && z < 0.7) return royal;
      const a = Math.atan2(y, x);
      if (z >= -2.1 && z <= 1.8 && Math.sin(a * 8) > 0.78) return gold;
      return porc;
    });
    cyl(0, 0, 2.8, 4.4, 17.4, 17.4, gold);
    cyl(0, 0, 4.4, 5.2, 16.0, 16.0, porc, (x, y) => {
      const r = Math.hypot(x, y);
      return r > 12.2 ? sky : r < 5.5 ? gold : porc;
    });
    cyl(0, 0, 5.0, 26.8, 2.9, 2.6, gold, (x, y, z) => {
      if (z > 13.0 && z < 15.0) return brass;
      return (Math.sin(Math.atan2(y, x) * 6) > 0.5) ? brass : gold;
    });
    ell(0, 0, 6.2, 4.6, 4.6, 1.8, gold);
    cyl(0, 0, 25.0, 28.0, 18.8, 18.2, gold, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (z < 26.3 && Math.cos(a * 12) < -0.15) return porc;
      return z < 25.8 ? brass : gold;
    });
    cyl(0, 0, 27.6, 29.2, 18.0, 17.6, porc, (x, y) => Math.cos(Math.atan2(y, x) * 6) > 0.25 ? sky : porc);
    grp(() => {
      ell(0, 0, 28.5, 17.2, 17.2, 11.4, porc, (x, y, z) => {
        if (z < 28.4) return null;
        const stripe = Math.cos(Math.atan2(y, x) * 6);
        if (z > 37.8) return gold;
        if (Math.abs(stripe) < 0.14) return gold;
        return stripe > 0 ? sky : porc;
      });
    }, true);
    cyl(0, 0, 39.2, 41.2, 4.4, 2.2, gold);
    cyl(0, 0, 41.2, 44.2, 1.5, 0.8, gold);
    ell(0, 0, 44.6, 2.3, 2.3, 2.3, gold);

    sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sHard.fill(0); sLin.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.18 + 1, ry = K * p.r * 1.06 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.6;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (sDep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= sDep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          sDep[i] = dv; sOid[i] = p.id; sHard[i] = p.s ? 1 : 0;
          sCol[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          sLin[i] = r[0];
        }
      }
    }
    staticBuilt = true;
  }

  function render(t) {
    if (!staticBuilt) drawStaticPart();
    prims = []; sparks = []; curM = null; curT = null; nid = 50; gid = 0; strong = false;

    const spin = (t / N) * Math.PI * 2;
    const ka = spin * 2;
    grp(() => {
      rot(mul(Ry(Math.PI / 2), Rz(ka)), [0, 0, 0], [19.8, 0, -0.5]);
      cyl(0, 0, -3.2, 1.6, 1.3, 1.3, brass);
      box(0, -3.0, 2.1, 0.9, 2.3, 1.8, gold);
      box(0, 3.0, 2.1, 0.9, 2.3, 1.8, gold);
      end();
    }, true);

    for (let i = 0; i < 3; i++) {
      const ang = spin + i * (Math.PI * 2 / 3);
      const bob = Math.sin(spin * 2 + i * (Math.PI * 2 / 3)) * 2.1;
      drawHorse(ang, bob, horsePal[i]);
    }

    const tw1 = t % 48;
    if (tw1 >= 4 && tw1 < 12) star([-16, -2, 37], [0, 1, 2, 3, 3, 2, 1, 0][tw1 - 4], WHITE);
    const tw2 = (t + 24) % 48;
    if (tw2 >= 6 && tw2 < 14) star([16, -2, 22], [0, 1, 2, 3, 3, 2, 1, 0][tw2 - 6], GLOW);

    col.set(sCol); dep.set(sDep); oid.set(sOid); hard.set(sHard); lin.set(sLin); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.18 + 1, ry = K * p.r * 1.06 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.6;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return porcelain_carousel_box_iso;
},
function(){
const striped_rugby_jersey_iso = (() => {
  // striped_rugby_jersey 12fps 48 frames (true 2:1 iso 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [38, 22, 52], L = [255, 252, 236];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const green = ramp("#246848", 0.56);
  const cream = ramp("#ece6d6", 0.42);
  const white = ramp("#fafcf8", 0.36);
  const inside = ramp("#183828", 0.65);
  const gold = ramp("#e8b842", 0.45);
  const button = ramp("#d8c8a8", 0.50);

  // Rotate local coordinates around vertical axis so shirt faces left-front in 2:1 iso
  const YAW = -0.22;
  const CY = Math.cos(YAW), SY = Math.sin(YAW);

  function splat(x, y, z, nx, ny, nz, r, id, st) {
    // Rotate by YAW around Z
    const wx = x * CY - y * SY, wy = x * SY + y * CY, wz = z;
    const wnx = nx * CY - ny * SY, wny = nx * SY + ny * CY, wnz = nz;
    const l = Math.hypot(wnx, wny, wnz) || 1;
    const sx = Math.round(OX + (wx - wy));
    const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx > size - 3 || sy < 2 || sy > size - 3) return;
    const i = sy * size + sx;
    const dv = wx + wy + wz;
    if (dv <= dep[i]) return;
    dep[i] = dv; oid[i] = id; hard[i] = st ? 1 : 0;
    col[i] = r[shade((wnx * LX + wny * LY + wnz * LZ) / (l * LL))];
    lin[i] = r[0];
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph) * 2.2;
    const sway = Math.sin(ph - 0.5) * 2.0;

    // 1. Sculpted 3D rugby torso (u around circumference, v from hem -14 to shoulder +15)
    for (let v = -14; v <= 15.0; v += 0.62) {
      const q = (v + 14) / 29.0; // 0 hem .. 1 shoulders
      const hemFlare = Math.max(0, 1 - q * 3.0) * (1.0 + Math.sin(ph) * 0.6);
      const shoulderPinch = q > 0.84 ? 1 - Math.pow((q - 0.84) / 0.16, 2) * 0.25 : 1;
      const rx = (11.2 + hemFlare + q * 2.4) * shoulderPinch;
      const ry = (6.6 + hemFlare * 0.4 + Math.sin(q * Math.PI) * 1.0) * shoulderPinch;
      const ripple = Math.sin(ph * 2 - q * 4.5) * 0.5;
      const ribHem = v < -12.0;

      for (let ai = 0; ai < 92; ai++) {
        const a = (ai / 92) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const fold = Math.sin(a * 4 + q * 3.0 + ph) * 0.3;
        const x = ca * (rx + fold);
        const y = sa * (ry + fold * 0.5) + ripple * (1 - q) * 0.7;
        const z = v + bounce + (ribHem ? 0 : Math.sin(a * 2 + ph) * 0.25);

        let nx = ca / rx, ny = sa / ry, nz = q > 0.86 ? (q - 0.86) * 4.5 : 0;

        const bandPhase = v + 14.0 + ripple * 0.6;
        const stripe = Math.floor((bandPhase + 1.2) / 5.5) % 2;
        let mat = stripe === 0 ? green : cream;
        let id = 1, st = 0;

        if (v < -13.4) mat = green;

        if (sa > 0.78 && Math.abs(x) < 1.8 && v > 2.2 && v < 13.8) {
          mat = white; id = 2; st = 1;
          if (Math.abs(x) < 0.75 && (Math.abs(v - 5.8) < 0.65 || Math.abs(v - 10.0) < 0.65)) {
            mat = button; id = 3;
          }
        }
        if (sa > 0.65 && x > 3.6 && x < 8.0 && v > 3.0 && v < 7.8) {
          const dx = (x - 5.8) / 2.2, dy = (v - 5.4) / 2.2;
          if (dx * dx + Math.max(0, -dy) * 0.8 < 0.9 && dy < 0.95) {
            mat = Math.abs(dx) > 0.68 || Math.abs(dy) > 0.72 ? gold : (Math.abs(dx) < 0.28 && Math.abs(dy) < 0.3 ? white : green);
            id = 4; st = 1;
          }
        }
        splat(x, y, z, nx, ny, nz, mat, id, st);
      }
    }

    // 2. Shoulder cap top closing + dark neck cavity inside collar
    for (let xi = -11.5; xi <= 11.5; xi += 0.72) {
      for (let yi = -6.5; yi <= 6.5; yi += 0.72) {
        const u = xi / 11.5, w = yi / 6.5;
        const rr = u * u + w * w;
        if (rr > 1.0) continue;
        const z = 14.5 + (1 - rr) * 1.2 + bounce;
        if ((xi / 4.8) ** 2 + (yi / 3.2) ** 2 < 1) {
          splat(xi, yi, z - 1.1, 0, -0.2, 1, inside, 5, 1);
        } else {
          splat(xi, yi, z, u * 0.3, w * 0.3, 1, green, 1, 0);
        }
      }
    }

    // 3. Sturdy folded crisp white rugby collar
    for (let ai = 0; ai < 76; ai++) {
      const a = (ai / 76) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (sa > 0.90 && Math.abs(ca) < 0.24) continue;
      const baseX = ca * 5.6, baseY = sa * 3.8;
      for (let s = 0; s <= 1.0; s += 0.14) {
        const out = Math.sin(s * Math.PI * 0.85) * 2.7;
        const up = Math.sin(s * Math.PI) * 3.1 + 1.5 - s * 1.9;
        splat(baseX + ca * out, baseY + sa * out * 0.95, 14.3 + up + bounce, ca * (0.4 + s * 0.5), sa * (0.4 + s * 0.5), 0.8 - s * 0.7, white, 6, 1);
      }
    }

    // 4. Two curved long sleeves
    for (const side of [-1, 1]) {
      const sleeveId = side < 0 ? 7 : 8;
      const swingZ = side < 0 ? sway : -sway;
      const swingY = Math.sin(ph) * 0.8 * side;
      const lenSteps = 42;
      for (let s = 0; s <= lenSteps; s++) {
        const q = s / lenSteps;
        const cx = side * (11.2 + q * 9.8 + Math.sin(q * Math.PI) * 1.2);
        const cy = -0.3 + q * 1.0 + swingY * q;
        const cz = 12.2 - q * 19.0 + swingZ * q + bounce * (1 - q * 0.35);

        const r = 4.6 - q * 1.2;
        const u1x = 0.88, u1z = side * 0.48;
        const stripe = Math.floor(q * 4.5 + 0.1) % 2;
        const isCuff = q > 0.88;
        const mat = isCuff ? white : stripe === 0 ? green : cream;

        for (let ai = 0; ai < 40; ai++) {
          const a = (ai / 40) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const nx = ca * u1x, ny = sa, nz = ca * u1z;
          splat(cx + nx * r, cy + ny * r * 0.92, cz + nz * r, nx, ny, nz, mat, isCuff ? sleeveId + 2 : sleeveId, isCuff ? 1 : 0);
        }
        if (s === lenSteps) {
          for (let ri = 0; ri < 2.8; ri += 0.65) {
            for (let ai = 0; ai < 18; ai++) {
              const a = (ai / 18) * Math.PI * 2;
              splat(cx + Math.cos(a) * u1x * ri, cy + Math.sin(a) * ri * 0.92, cz + Math.cos(a) * u1z * ri, side * 0.48, 0.04, -0.88, inside, sleeveId + 4, 1);
            }
          }
        }
      }
    }

    // Internal depth seams
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.4 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // Crisp #251728 1px outer silhouette
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return striped_rugby_jersey_iso;
}
]);
