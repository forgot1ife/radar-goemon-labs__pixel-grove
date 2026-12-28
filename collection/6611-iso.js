window.pixelBatch("6611-iso",[
function(){
const quilted_down_mitten_iso = (() => {
  // もこもこキルトの赤い手袋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 16, 44], L = [255, 240, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), SNOW = hx("#f4fbff"), SNOW_RIM = hx("#7fb8d8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], flakes = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.4));
          for (let j = 0; j < steps; j++) {
            const u = j / steps;
            S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
          }
        }
        const last = pts[pts.length - 1];
        S.ell(last[0], last[1], last[2], r, r, r, mat);
      });
    },
    flake(x, y, r) { flakes.push([Math.round(x), Math.round(y), r]); }
  };

  const LX = -0.25, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const red = ramp("#df4652", 0.50);
  const redSeam = ramp("#9e2336", 0.48);
  const boa = ramp("#f4f0e8", 0.28);
  const cord = ramp("#961e32", 0.45);

  function mitten(ox, oy, oz, side, tiltZ, bob) {
    const M = mul(Rz(-0.28), Ry(side * -0.18 + tiltZ));
    S.rot(M, [0, 0, 0], [ox, oy, oz + bob]);

    // Puffy quilted down body (3 horizontal stitched baffle puffs)
    const quiltPat = (x, y, z) => {
      if (Math.abs(z - 12.2) < 0.7 || Math.abs(z - 5.2) < 0.7) return redSeam;
      if (Math.abs(x) < 0.7 && z > 2.0 && z < 16.0) return redSeam;
      return red;
    };
    S.grp(() => {
      S.ell(0, 0, 14.2, 8.2, 6.2, 6.2, red, quiltPat);
      S.ell(0, 0, 8.8, 9.2, 6.9, 5.2, red, quiltPat);
      S.ell(0, 0, 3.6, 8.6, 6.4, 4.8, red, quiltPat);
    });

    // Plump opposing thumb puff
    S.grp(() => {
      S.ell(side * -7.8, 2.8, 5.8, 4.6, 4.2, 5.4, red);
    }, true);

    // Fluffy cloud-like white boa cuff ring around wrist
    S.grp(() => {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        S.ell(Math.cos(a) * 6.4, Math.sin(a) * 4.4, -2.5, 4.2, 3.8, 4.2, boa);
      }
      S.ell(0, 0, -2.5, 7.6, 5.4, 4.0, boa);
    }, true);

    S.end();
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const b1 = Math.sin(ph * 2) * 1.4;
    const b2 = Math.sin(ph * 2 + 1.4) * 1.4;
    const sway = Math.sin(ph) * 0.05;

    // Red knitted joining cord looping between wrists
    S.chain([
      [-10.5, -2.5, -5.8 + b1], [-5.5, -1.5, -12.0 + b1 * 0.5],
      [0.0, -0.5, -14.5], [5.5, 0.8, -11.8 + b2 * 0.5], [11.0, 2.2, -5.6 + b2]
    ], 1.25, cord);

    // Left & right cozy quilted mittens facing viewer
    mitten(-12.2, 2.5, 2.2, -1, sway, b1);
    mitten(12.2, -2.3, 2.2, 1, -sway, b2);

    // Gently drifting snowflakes dancing around the mittens
    const sf1 = ((t * 1.1) % 60) + 10;
    const sf2 = (((t + 16) * 1.0) % 58) + 10;
    const sf3 = (((t + 32) * 1.05) % 56) + 12;
    S.flake(14 + Math.sin(ph * 2) * 2.5, sf1, 2);
    S.flake(66 + Math.cos(ph * 2) * 2.5, sf2, 2);
    S.flake(40 + Math.sin(ph) * 4.0, (sf3 - 4), 1);
  }

  function render(t) {
    prims = []; flakes = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [fx, fy, r] of flakes) {
      if (fx < 5 || fy < 5 || fx > size - 6 || fy > size - 6) continue;
      for (let k = -r; k <= r; k++) {
        put(fx + k, fy, k === 0 ? SNOW : SNOW_RIM);
        put(fx, fy + k, k === 0 ? SNOW : SNOW_RIM);
      }
      if (r >= 2) {
        put(fx - 1, fy - 1, SNOW_RIM); put(fx + 1, fy - 1, SNOW_RIM);
        put(fx - 1, fy + 1, SNOW_RIM); put(fx + 1, fy + 1, SNOW_RIM);
        put(fx, fy, SNOW);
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
return quilted_down_mitten_iso;
},
function(){
const matcha_bamboo_whisk_cup_iso = (() => {
  // 泡立つ抹茶の黒い茶碗　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 56, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [30, 18, 38], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), MIST = hx("#f6faec"), MISTL = hx("#9eb898");

  let prims = [], mist = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.4));
          for (let j = 0; j < steps; j++) {
            const u = j / steps, r = r0 + (r1 - r0) * ((i + u) / (pts.length - 1));
            S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
          }
        }
      });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 6 + 48) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.52 - f * Math.PI / 12 + seed) * 1.5);
        mist.push([x, s[1] - k]);
      }
    }
  };

  const LX = -0.25, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              hs = wall;
              const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const raku = ramp("#423d46", 0.50);
  const rakuGlaze = ramp("#7d503a", 0.44);
  const rakuFoot = ramp("#2e2630", 0.44);
  const teaDeep = ramp("#4b9226", 0.42);
  const tea = ramp("#6db83a", 0.36);
  const foam = ramp("#b4e86a", 0.24);
  const foamHi = ramp("#dcfa9a", 0.16);
  const bamboo = ramp("#d2ab64", 0.44);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const swirl = Math.sin(ph) * 0.45;
    const wob = Math.sin(ph * 2) * 0.8;

    // 1. Thick carved clay foot ring
    S.cyl(0, 0, 0, 4.2, 11.4, 13.6, rakuFoot);

    // 2. Sturdy rounded Black Raku tea bowl (hollow tube!) with warm russet kiln glaze
    const bowlPat = (x, y, z, inner) => {
      if (inner && z < 23.0) {
        const r = Math.hypot(x, y);
        const a = Math.atan2(y, x) + swirl;
        if (r > 13.6) return teaDeep;
        if (Math.sin(r * 1.15 - a * 1.0 - ph * 2) > 0.58) return foamHi;
        if (Math.sin(r * 0.72 + a * 2.0 + ph) > 0.22) return foam;
        return tea;
      }
      if (inner) return raku;
      // Subtle organic rust-brown kiln glaze splash on lower front belly
      const patch = Math.hypot(x - 10.0, y - 6.0, z - 12.0);
      if (patch < 9.5) return rakuGlaze;
      // Horizontal handcrafted throwing ridges
      if (Math.floor(z * 0.55) % 4 === 0 && z < 21.0) return rakuFoot;
      return raku;
    };
    S.grp(() => {
      S.tube(0, 0, 3.6, 11.5, 13.2, 19.2, 2.8, 22.0, raku, bowlPat);
      S.tube(0, 0, 10.8, 25.0, 19.0, 20.6, 3.0, 22.0, raku, bowlPat);
    });

    // 3. Bamboo tea scoop / whisk handle resting diagonally on right rim
    S.chain([
      [6.5, -4.5, 22.4], [11.5 + wob * 0.4, -7.8, 26.8], [16.5 + wob * 0.6, -11.0, 33.0]
    ], 1.75, 2.25, bamboo);

    // 4. Delicate curling wisps of warm matcha steam
    S.steam([-5, -2, 28], 13, t, 0);
    S.steam([2, 3, 27], 11, t, 2);
  }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0; strong = false;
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + ox, y = m[1] + oy;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return matcha_bamboo_whisk_cup_iso;
},
function(){
const clockwork_tin_duck_iso = (() => {
  // ねじ巻きブリキの黄色いアヒル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 56, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 24, 48], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  };

  const LX = -0.25, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const yel = ramp("#f5c638", 0.46);
  const orange = ramp("#e86c28", 0.46);
  const wingBlue = ramp("#4a96cf", 0.42);
  const tinRed = ramp("#dc4b42", 0.42);
  const silver = ramp("#cfdbe8", 0.46);
  const keyDark = ramp("#566272", 0.44);
  const eyeInk = flat("#251728");
  const white = flat("#ffffff");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const step = Math.sin(ph * 4);
    const bob = Math.abs(step) * 1.8;
    const waddle = Math.sin(ph * 4) * 0.08;
    const walkX = Math.sin(ph * 2) * 1.8;
    const keyAng = ph * 4;

    const M = mul(Rz(-0.22), Rx(waddle));
    S.rot(M, [0, 0, 12], [walkX, 0, bob]);

    // 1. Orange waddling webbed feet alternating forward & back
    S.grp(() => {
      const f1 = step * 3.8;
      const f2 = -step * 3.8;
      S.box(1.5 + f1, 5.2, 2.2, 5.0, 3.2, 1.8, orange);
      S.box(1.5 + f2, -5.2, 2.2, 5.0, 3.2, 1.8, orange);
      S.cyl(0.5 + f1 * 0.4, 5.2, 3.6, 8.2, 1.7, 1.7, orange);
      S.cyl(0.5 + f2 * 0.4, -5.2, 3.6, 8.2, 1.7, 1.7, orange);
    });

    // 2. Plump retro yellow tin duck body + upturned tail tuft
    S.grp(() => {
      S.ell(-1.0, 0, 14.5, 13.8, 10.6, 9.6, yel);
      S.ell(-12.5, 0, 19.2, 5.5, 5.0, 5.2, yel);
    });

    // 3. Cute painted vintage tin wings on both sides
    const wingPat = (x, y, z) => (z < 12.2 ? tinRed : z < 15.0 ? wingBlue : yel);
    S.grp(() => {
      S.ell(-1.5, 10.6, 14.8, 7.6, 2.5, 5.2, yel, wingPat);
      S.ell(-1.5, -10.6, 14.8, 7.6, 2.5, 5.2, yel, wingPat);
    }, true);

    // 4. Cheerful round yellow head + orange bill + dark glossy button eyes
    const headPat = (x, y, z) => {
      if (Math.hypot(x - 10.8, y - 6.8, z - 28.4) < 2.25) {
        if (Math.hypot(x - 11.4, y - 7.6, z - 29.2) < 0.8) return white;
        return eyeInk;
      }
      if (Math.hypot(x - 10.8, y + 6.8, z - 28.4) < 2.25) return eyeInk;
      return yel;
    };
    S.grp(() => {
      S.ball([6.6, 0, 27.2], 8.6, yel, headPat);
      // Little tuft on crown
      S.ell(4.5, 0, 35.6, 2.8, 2.2, 2.8, yel);
      // Rounded orange duck bill extending forward (+x)
      S.ell(16.2, 0, 25.0, 5.4, 4.6, 2.2, orange);
    }, true);

    // 5. Spinning silver metal wind-up key emerging from back (-x)!
    const keyM = mul(M, Ry(-0.85));
    S.rot(mul(keyM, Rz(keyAng)), [-14.0, 0, 17.5], [walkX, 0, bob]);
    S.grp(() => {
      // Shaft
      S.cyl(-14.0, 0, 17.5, 25.0, 1.55, 1.55, silver);
      // Twin flat bow ears spinning in 3D!
      S.ell(-18.2, 0, 26.8, 4.4, 1.15, 4.0, silver, (x, y, z) => (Math.hypot(x + 18.2, z - 26.8) < 1.8 ? keyDark : silver));
      S.ell(-9.8, 0, 26.8, 4.4, 1.15, 4.0, silver, (x, y, z) => (Math.hypot(x + 9.8, z - 26.8) < 1.8 ? keyDark : silver));
    }, true);

    S.end();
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
return clockwork_tin_duck_iso;
},
function(){
const stained_glass_suncatcher_iso = (() => {
  // ステンドグラスの青い小鳥飾り　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [32, 18, 48], L = [255, 255, 250];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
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
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 10) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 3, 2, 2, 1, 0, 0][t], c]); }
    }
  };

  const LX = -0.25, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const lead = ramp("#302c3d", 0.48);
  const silver = ramp("#cfd8e6", 0.42);
  const royal = ramp("#2864c4", 0.44);
  const sky = ramp("#4ea6ec", 0.34);
  const cyan = ramp("#76e4f2", 0.24);
  const teal = ramp("#2c8ca8", 0.40);
  const beak = ramp("#f0b848", 0.34);
  const crystal = ramp("#d89cf8", 0.24);
  const eye = ramp("#1d1624", 0.40);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const swing = Math.sin(ph) * 0.24; // gentle graceful pendulum sway!
    const bob = Math.sin(ph * 2) * 0.8;
    const M = mul(Rz(-0.32 + swing), Ry(swing * 0.28));

    S.rot(M, [0, 0, 26], [0, 0, bob]);

    // 1. Silver hanging ring & thin suspension stem attached cleanly to top wing ridge
    S.grp(() => {
      S.ell(-2.5, 0, 26.8, 3.6, 1.4, 3.6, silver, (x, y, z) => (Math.hypot(x + 2.5, z - 26.8) < 1.8 ? null : silver));
      S.cyl(-2.5, 0, 17.5, 23.6, 0.85, 0.85, silver);
    });

    // 2. Faceted stained-glass bluebird body (with dark lead came seams!)
    const birdPts = [
      [-12, -3], [-2, -9], [10, -4], [14, 5], [9, 12], [2, 10], [-7, 2]
    ];
    const bodyPat = (x, y, z) => {
      if (Math.abs(x - 0.5) < 0.7 || Math.abs(z - 1.5) < 0.65) return lead;
      if (z > 4.0 && x > 4.0) return royal;
      if (x < -1.0 && z < 0.0) return teal;
      if (x > 2.0 && z < 2.0) return sky;
      return royal;
    };
    S.ypr(-1.8, 1.8, birdPts, lead, bodyPat);

    // Dark glass eye bead + golden triangular beak
    S.ell(9.5, 2.0, 7.6, 1.4, 0.9, 1.4, eye);
    S.ypr(-1.2, 1.2, [[13.5, 5.2], [19.8, 6.2], [13.5, 8.4]], beak);

    // 3. Sweeping faceted stained-glass tail fan
    const tailPts = [[-21, -11], [-9, -8], [-11, -1], [-20, -2]];
    S.ypr(-1.4, 1.4, tailPts, teal, (x, y, z) => (Math.abs(z + 5.5) < 0.65 ? lead : x < -15 ? cyan : sky));

    // 4. Elevated translucent stained-glass wings catching the sunlight! (CCW winding!)
    const wingPts = [[-4, 2], [4, 12], [-5, 20], [-18, 14]];
    const wPat = (x, y, z) => {
      if (Math.abs(x + z * 0.58 - 0.5) < 0.7) return lead;
      if (z > 13.5) return cyan;
      if (x < -10.5) return sky;
      return royal;
    };
    S.ypr(-3.8, -0.4, wingPts, sky, wPat);
    S.ypr(0.4, 3.8, [[-4, 2], [5, 9], [-2, 15], [-12, 9]], cyan, wPat);

    // 5. Dangling faceted lavender-pink prism teardrop hanging cleanly below belly (CCW winding!)
    S.cyl(-1.0, 0, -14.2, -7.8, 0.85, 0.85, silver);
    S.grp(() => {
      S.ypr(-2.0, 2.0, [[-1, -24.8], [3.5, -19.5], [-1, -13.5], [-5.5, -19.5]], crystal, (x, y, z) => (x < -1 ? cyan : crystal));
    }, true);

    // 6. Rainbow light motes scattering outward as it catches sunbeams!
    S.tw(t, 0, [-20, 4, 18], hx("#ff9ed6"));
    S.tw(t, 12, [19, -2, 14], hx("#ffe86a"));
    S.tw(t, 24, [-16, 2, -16], hx("#7cf2ff"));
    S.tw(t, 36, [15, 2, -14], hx("#cfa0ff"));

    S.end();
  }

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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
return stained_glass_suncatcher_iso;
},
function(){
const wooden_bocce_ball_set_iso = (() => {
  // 芝生に転がる木製ボッチャ球　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 48], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe98a");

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
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    tw(f, at, p) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t]]); }
    }
  };

  const LX = -0.25, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const soil = ramp("#64422e", 0.50);
  const grass = ramp("#52a23b", 0.44);
  const grassHi = ramp("#6ec04e", 0.36);
  const grassSh = ramp("#3a7830", 0.42);
  const redBall = ramp("#d83c3c", 0.48);
  const blueBall = ramp("#3272c8", 0.48);
  const stripe = ramp("#f4d678", 0.32);
  const jack = ramp("#f6f2eb", 0.30);

  function build(t) {
    // Smooth roll & stop next to the white jack ball!
    let rollU = 0;
    if (t < 24) {
      const u = t / 24;
      rollU = 1 - (1 - u) * (1 - u); // smooth deceleration!
    } else if (t < 38) {
      rollU = 1.0; // stops snugly beside pallino!
    } else {
      const u = (t - 38) / 10;
      rollU = 1.0 - u * u;
    }
    const redX = -15.5 + rollU * 11.5;
    const redY = 2.0 - rollU * 0.5;
    const redRot = rollU * Math.PI * 1.45; // genuine rolling stripe spin!

    // 1. Lush rounded isometric grass turf slab with earthy rim
    const grassPat = (x, y, z, i, nz) => {
      if (nz < 0.7) return soil;
      // Soft dark contact shadow discs under the three spheres
      if (Math.hypot(x - redX - 0.8, y - redY - 0.8) < 6.4) return grassSh;
      if (Math.hypot(x - 10.2, y + 6.4) < 6.2) return grassSh;
      if (Math.hypot(x - 5.2, y - 5.4) < 3.4) return grassSh;
      // Mowed lawn stripes + subtle blade variation
      return ((Math.floor((x + y) * 0.14) & 1) === 0) ? grass : grassHi;
    };
    S.cyl(0, 0, -5.0, 0.0, 23.8, 25.0, soil, grassPat);

    // 2. Blue striped wooden bocce ball resting on far right-back lawn
    S.rot(mul(Rz(0.5), Ry(0.35)), [9.4, -7.2, 6.2]);
    S.ball([9.4, -7.2, 6.2], 6.3, blueBall, (x, y, z) => {
      const u = y + 7.2;
      if (Math.abs(u) < 1.1 || Math.abs(Math.abs(u) - 3.6) < 0.7) return stripe;
      return blueBall;
    });
    S.end();

    // 3. Small white pallino (jack ball) resting right-front
    S.ball([4.4, 4.6, 3.0], 3.1, jack);

    // 4. Rolling red striped wooden bocce ball spinning toward pallino!
    S.rot(Ry(redRot), [0, 0, 6.3], [redX, redY, 0]);
    S.ball([0, 0, 6.3], 6.4, redBall, (x, y, z) => {
      if (Math.abs(x) < 1.1 || Math.abs(Math.abs(x) - 3.8) < 0.75) return stripe;
      return redBall;
    });
    S.end();

    // Small happy sparkle right when red ball settles beside pallino!
    S.tw(t, 24, [1.2, 2.8, 12.2]);
  }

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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.8) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? GOLD : WHITE;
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
return wooden_bocce_ball_set_iso;
},
function(){
const wooden_kalimba_thumb_iso = (() => {
  // 親指で弾く木製カリンバ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 44;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [46, 18, 52], L = [255, 246, 222];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const mahog = ramp("#91482c", 0.55);
  const mahogDark = ramp("#5f2b1f", 0.58);
  const cedar = ramp("#b86b3b", 0.48);
  const holeDark = ramp("#2c141d", 0.65);
  const rosette = ramp("#e8bd5e", 0.42);
  const bridge = ramp("#5e3124", 0.55);
  const steel = ramp("#606782", 0.5);
  const tineMat = ramp("#c6d6e8", 0.44);
  const tineHi = flat("#fff4c4");
  const noteGold = hx("#ffe275");
  const noteWarm = hx("#f7ab42");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };

  let prims = [], sparks = [], dots = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [
        p[0] - (M[0]*p[0]+M[1]*p[1]+M[2]*p[2]) + v[0],
        p[1] - (M[3]*p[0]+M[4]*p[1]+M[5]*p[2]) + v[1],
        p[2] - (M[6]*p[0]+M[7]*p[1]+M[8]*p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1,0,0,cx+a,-1,0,0,-(cx-a),0,1,0,cy+b,0,-1,0,-(cy-b),0,0,1,cz+c,0,0,-1,-(cz-c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || noteGold]); },
    note(x, y, c) { dots.push([Math.round(x), Math.round(y), c]); },
    scr
  };

  // Rounded corner mahogany body + carved sound hole + oscillating silver tines
  const tineY = [-12, -9, -6, -3, 0, 3, 6, 9, 12];
  const tineLen = [13.5, 16, 18.5, 20.8, 22.8, 20.8, 18.5, 16, 13.5];
  const tineHit = [4, 16, 28, 8, 0, 20, 34, 12, 40];

  const bodyPat = (x, y, z, nz) => {
    if (nz > 0.5) {
      const dist = Math.hypot(x - 5.5, y);
      if (dist < 4.9) return holeDark;
      if (dist < 6.1) return rosette;
      if (dist < 6.8) return mahogDark;
      // subtle top wood grain running along X
      const g = Math.sin(y * 1.15 + Math.sin(x * 0.28) * 1.2);
      if (Math.abs(x) > 13.8 || Math.abs(y) > 14.2) return cedar;
      return g > 0.55 ? cedar : g < -0.68 ? mahogDark : mahog;
    }
    // Side walls: warm decorative brass inlay stripe & subtle wood streaks
    if (z > -2.2 && z < -0.9) return rosette;
    if (z > -4.6 && z < -3.8) return mahogDark;
    return ((Math.sin(x * 0.4 + y * 0.4) > 0.6) ? cedar : mahog);
  };

  function build(t) {
    const bob = Math.sin(t * Math.PI * 2 / 48) * 0.4;
    // Chamfered wooden sound box with rounded corners
    S.grp(() => {
      S.box(0, 0, -2 + bob, 14.5, 15.2, 6.2, mahog, bodyPat);
      for (const sx of [-13.5, 13.5]) {
        for (const sy of [-14.2, 14.2]) {
          S.cyl(sx, sy, -8.2 + bob, 4.2 + bob, 2.0, 2.0, mahogDark, bodyPat);
        }
      }
    });

    // Darker recessed interior ring floor inside the sound hole
    S.cyl(5.5, 0, -7.8 + bob, 4.28 + bob, 4.6, 4.6, holeDark);
    // Crisp wooden bottom edge trim & decorative keyhole sides
    S.box(0, 15.8, -5.6 + bob, 10.5, 0.7, 1.3, mahogDark);
    S.box(15.2, 0, -5.6 + bob, 0.7, 11.5, 1.3, mahogDark);

    // Dual wooden bridge rails + steel pressure bar across the upper end
    S.line_(() => {
      S.box(-10.8, 0, 5.2 + bob, 1.5, 13.8, 1.1, bridge);
      S.box(-5.2, 0, 5.4 + bob, 1.1, 13.6, 1.0, bridge);
      S.box(-8.0, 0, 5.9 + bob, 1.0, 14.2, 0.9, steel);
      // Small bridge screws on each end
      for (const sy of [-12.5, 12.5]) {
        S.cyl(-8.0, sy, 6.2 + bob, 7.6 + bob, 0.9, 0.9, rosette);
      }
    });

    // 9 gleaming silver metal tines flexing & vibrating in sequence
    S.line_(() => {
      for (let i = 0; i < 9; i++) {
        const dt = (t - tineHit[i] + 48) % 48;
        const vib = dt < 14 ? Math.sin(dt * 2.4) * Math.exp(-dt * 0.2) * 0.19 : 0;
        const gl = dt < 6;
        const yy = tineY[i], tl = tineLen[i];
        S.rot(Ry(vib), [-7.5, yy, 6.2 + bob]);
        const mat = gl ? tineHi : tineMat;
        S.box(-7.5 + tl * 0.45, yy, 6.3 + bob, tl * 0.48, 0.92, 0.48, mat);
        // Rounded curved tip dipped slightly toward sound hole
        S.ell(-7.5 + tl * 0.94, yy, 6.0 + bob, 1.25, 0.95, 0.55, gl ? tineHi : rosette);
        S.end();

        // Floating golden musical droplets/notes popping from freshly plucked tines
        if (dt > 0 && dt < 16) {
          const p = S.scr(-7.5 + tl * 0.92, yy, 7.5 + bob);
          const u = dt / 16;
          const nx = p[0] + Math.sin(u * 4 + i) * 2.5;
          const ny = p[1] - u * 16;
          if (dt < 5) S.star([-7.5 + tl * 0.92, yy, 7.5 + bob + u * 8], dt < 3 ? 2 : 1, noteGold);
          else {
            const nc = dt < 10 ? noteGold : noteWarm;
            S.note(nx, ny, nc);
            S.note(nx + 1, ny, nc);
            S.note(nx + 1, ny - 1, nc);
            S.note(nx + 1, ny - 2, nc);
            S.note(nx + 2, ny - 2, nc);
          }
        }
      }
    });

    // Periodic ambient sparkles over rosette
    const sp = (t + 20) % 48;
    if (sp < 8) S.star([5.5, -2.5, 5.5 + bob], [0, 1, 2, 3, 2, 1, 0, 0][sp], noteGold);
    const sp2 = (t + 4) % 48;
    if (sp2 < 7) S.star([8.5, 2.5, 5.2 + bob], [0, 1, 2, 2, 1, 0, 0][sp2], WHITE);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk * (oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; sparks = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      for (let k = 0; k < 4; k++) {
        const nx = d[0] + (k === 0 ? -1 : k === 1 ? 1 : 0), ny = d[1] + (k === 2 ? -1 : k === 3 ? 1 : 0);
        if (nx >= 2 && ny >= 2 && nx < size - 2 && ny < size - 2 && !buf[ny * size + nx]) buf[ny * size + nx] = OUT;
      }
    }
    for (const d of dots) put(d[0], d[1], d[2]);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return wooden_kalimba_thumb_iso;
},
function(){
const iridescent_abalone_shell_iso = (() => {
  // 虹色に輝くアワビの貝殻素材　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [44, 18, 56], L = [245, 252, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const outerShell = ramp("#5d4d61", 0.58);
  const outerRidge = ramp("#806360", 0.52);
  const rimPearl = ramp("#b9afc0", 0.42);
  const poreDark = ramp("#27162b", 0.72);
  const nacreCyan = ramp("#38e4ed", 0.34);
  const nacreTeal = ramp("#1e9ca8", 0.42);
  const nacreBlue = ramp("#3e72e3", 0.42);
  const nacreViolet = ramp("#8c54eb", 0.44);
  const nacrePink = ramp("#ee6cb9", 0.36);
  const nacreMint = ramp("#94fad4", 0.28);
  const nacreBands = [nacreTeal, nacreCyan, nacreMint, nacrePink, nacreViolet, nacreBlue];
  const sheenHi = flat("#f2ffff");
  const sheenPink = flat("#ffe0f6");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  };

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    tw(f, at, p, c) {
      const dt = (f - at + 48) % 48;
      if (dt < 8) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][dt], c || WHITE]);
      }
    }
  };

  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    const tilt = Math.sin(ph) * 0.04;
    const M = mul(Rx(0.24 + tilt), Ry(-0.18 + Math.cos(ph) * 0.03));

    S.rot(M, [0, 0, 0]);

    // Thick stony fluted abalone underside + raised pearl lip with breathing holes
    const bowlPat = (lx, ly, lz, hnz) => {
      const ang = Math.atan2(ly / 18.8, lx / 24.4);
      const sr = 1 + 0.1 * Math.cos(ang - 0.5) + 0.06 * Math.sin(ang * 2 + 0.35);
      const u = Math.hypot(lx / (24.4 * sr), ly / (18.8 * sr));
      if (u > 1.0) return null;

      if (lz > -0.2 && hnz > 0.25) {
        // Outer pearlescent rim with row of 5 iconic breathing pores along front-left edge
        if (u > 0.78) {
          for (let h = 0; h < 5; h++) {
            const ha = 1.1 + h * 0.3;
            const hr = 1 + 0.1 * Math.cos(ha - 0.5) + 0.06 * Math.sin(ha * 2 + 0.35);
            const hx3 = Math.cos(ha) * 24.4 * hr * 0.89;
            const hy3 = Math.sin(ha) * 18.8 * hr * 0.89;
            if (Math.hypot(lx - hx3, ly - hy3) < 1.85) return poreDark;
          }
          return rimPearl;
        }
        // Rich swirling iridescent mother-of-pearl bands gliding smoothly across the shell!
        const dist = Math.hypot(lx + 10.5, ly + 4.5);
        const wave = dist * 0.22 + Math.sin(ang * 2.2 + u * 3.2) * 0.7 - ph * 2.0;
        const sheen = Math.sin(lx * 0.16 - ly * 0.24 - ph * 2.0);
        if (sheen > 0.82 && u < 0.74) return (t % 24 < 12) ? sheenHi : sheenPink;
        const idx = (((Math.floor(wave * 1.45) % 6) + 6) % 6);
        if (Math.abs(Math.sin(wave * Math.PI)) < 0.16 && u > 0.16) return nacreMint;
        return nacreBands[idx];
      }

      // Stony ribbed outer walls (fluted brown-purple exterior)
      const ridge = Math.sin(ang * 14);
      return ridge > 0.32 ? outerRidge : outerShell;
    };

    // Sculpted solid oval-ear shell dish
    S.grp(() => {
      S.ell(0, 0, -2.5, 28.0, 21.6, 8.2, outerShell, bowlPat);
    });

    // Raised spiral whorl (umbo) ridge curving gracefully from back-left
    S.line_(() => {
      S.ell(-15.5, -6.5, 2.2, 7.2, 6.2, 4.4, outerRidge, (lx, ly) => {
        const sp = Math.sin(Math.hypot(lx + 16.5, ly + 7.2) * 1.45 + Math.atan2(ly + 7.2, lx + 16.5));
        return sp > 0.38 ? rimPearl : outerRidge;
      });
    });

    // Crisp rim sparkle dots & travelling nacre glints
    S.tw(t, 0, [8.5, 4.0, 5.2], WHITE);
    S.tw(t, 16, [-4.5, -2.0, 5.0], hx("#c8fff7"));
    S.tw(t, 32, [2.0, 8.5, 4.8], hx("#ffdbf5"));

    S.end();
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    hlx = ox + hs*dx; hly = oy + hs*dy; hlz = oz + hs*dz;
    const nx = (x + hs*ex) / rx, ny = (y + hs*ey) / ry, nz = (z + hs*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.44 + 2, ry = p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          // Give concave nacre interior subtle inverted dish shading for genuine bowl depth
          if (p.id === 1 && hlz > -1.2 && hnz > 0.35 && Math.hypot(hlx / 24, hly / 18.5) < 0.8) {
            nx = -hlx / 28; ny = -hly / 22; nz = 0.88;
            const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
          }
          if (M) { const tx = nx, ty = ny, tz = nz; nx = M[0]*tx+M[1]*ty+M[2]*tz; ny = M[3]*tx+M[4]*ty+M[5]*tz; nz = M[6]*tx+M[7]*ty+M[8]*tz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return iridescent_abalone_shell_iso;
},
function(){
const cedar_bath_stool_iso = (() => {
  // ひのき香る木製風呂椅子　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.48) => {
    const b = rgb(h), D = [58, 28, 48], L = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  };
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f9ff"), MISTL = hx("#9ba8c4");
  const DROP = ramp("#9ee8ff", 0.35), DROP_HI = hx("#f0fcff");

  const hinoki = ramp("#e8c38d", 0.48);
  const hinokiWarm = ramp("#d6a36a", 0.5);
  const hinokiDark = ramp("#9f6b41", 0.55);
  const dowel = ramp("#7d4d2c", 0.58);
  const innerDark = ramp("#5b3324", 0.65);

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const scr = (x, y, z) => [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)];
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1,0,0,cx+a,-1,0,0,-(cx-a),0,1,0,cy+b,0,-1,0,-(cy-b),0,0,1,cz+c,0,0,-1,-(cz-c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    tw(f, at, p) {
      const dt = (f - at + 48) % 48;
      if (dt < 8) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][dt], DROP_HI]);
      }
    }
  };

  // Top seat plank with central finger oval cutout + natural pale cypress grain
  const seatPat = (x, y, z, nz) => {
    if (Math.hypot(x * 0.9, y * 1.15) < 3.6) return null;
    if (nz > 0.5) {
      const g = Math.sin(y * 0.72 + Math.sin(x * 0.25) * 0.9);
      if (Math.abs(x) > 12.2 || Math.abs(y) > 14.0) return hinokiWarm;
      if (g > 0.72) return hinokiWarm;
      if (g < -0.78) return hinokiDark;
      return hinoki;
    }
    return z < 11.4 ? hinokiWarm : hinoki;
  };

  // Side leg wall with graceful round arch cutout on front-right (+x) and front-left (+y) panels
  const archWallX = (x, y, z) => {
    if (z < 7.2 && Math.hypot(y / 6.8, (z + 8.5) / 14.2) < 1.0) return null;
    const g = Math.sin(z * 0.85 + Math.sin(y * 0.35));
    if (Math.abs(y) > 10.6 && (Math.abs(z - 8.2) < 1.1 || Math.abs(z - 0.2) < 1.1)) return dowel;
    return g > 0.65 ? hinokiWarm : g < -0.78 ? hinokiDark : hinoki;
  };
  const archWallY = (x, y, z) => {
    if (z < 7.2 && Math.hypot(x / 6.4, (z + 8.5) / 14.2) < 1.0) return null;
    const g = Math.sin(z * 0.82 + Math.sin(x * 0.35));
    if (Math.abs(x) > 9.4 && (Math.abs(z - 8.2) < 1.1 || Math.abs(z - 0.2) < 1.1)) return dowel;
    return g > 0.62 ? hinokiWarm : g < -0.78 ? hinokiDark : hinoki;
  };

  function build(t) {
    // 4 sturdy chamfered hinoki leg panels with real 3D arched cutouts
    S.grp(() => {
      S.box(-10.8, 0, 1.5, 2.2, 13.0, 9.5, hinoki, archWallX);
      S.box(10.8, 0, 1.5, 2.2, 13.0, 9.5, hinoki, archWallX);
      S.box(0, -11.4, 1.5, 11.4, 1.9, 9.5, hinokiWarm, archWallY);
      S.box(0, 11.4, 1.5, 11.4, 1.9, 9.5, hinokiWarm, archWallY);
    });

    // Subtle dark shadow plate glimpsed through the seat's finger hole
    S.box(0, 0, 8.8, 5.2, 5.2, 0.5, innerDark);

    // Lower interior cross-brace visible under the front archways
    S.box(0, -1.5, -3.5, 9.2, 1.4, 1.3, hinokiDark);
    S.box(-1.5, 0, -3.5, 1.4, 9.6, 1.3, hinokiDark);

    // Thick overhanging white-cedar seat plank with real central grip hole
    S.line_(() => {
      S.box(0, 0, 12.6, 14.0, 15.8, 2.2, hinoki, seatPat);
    });

    // Subtle sparkling water droplets clinging to the hinoki seat and leg lip
    const dropBob = Math.sin(t * Math.PI * 2 / 48) * 0.15;
    S.ell(-6.5, 8.2, 15.1, 1.25, 1.25, 0.9, DROP);
    S.ell(8.2, 4.5, 15.1, 1.1, 1.1, 0.85, DROP);
    S.ell(13.2, -5.0, 12.1 - dropBob, 0.9, 0.9, 1.1, DROP);
    S.ell(5.5, 13.4, 12.2, 0.95, 0.95, 1.0, DROP);

    // Soft rising hinoki bath steam wisps drifting upward from seat
    S.steam([-7, 5, 17], 15, t, 0);
    S.steam([1, -2, 17], 18, t, 2);
    S.steam([8, -7, 17], 14, t, 4);

    // Periodic crisp glints on water droplets
    S.tw(t, 4, [-6.5, 8.2, 15.6]);
    S.tw(t, 22, [8.2, 4.5, 15.6]);
    S.tw(t, 38, [5.5, 13.4, 12.5]);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i+1] + P[i+2];
        const num = P[i+3] - (P[i]*X0 + P[i+1]*Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx*LX + hny*LY + hnz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (let k = 0; k < 4; k++) {
        const mx = m[0] + (k === 0 ? 1 : k === 1 ? -1 : 0), my = m[1] + (k === 2 ? 1 : k === 3 ? -1 : 0);
        if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return cedar_bath_stool_iso;
},
function(){
const golden_petal_spiral_iso = (() => {
  // 舞い散る黄金花びらの渦　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 42;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.44) => {
    const b = rgb(h), D = [82, 28, 62], L = [255, 250, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  };
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const gold = ramp("#ffd859", 0.42);
  const amber = ramp("#f2a038", 0.46);
  const pink = ramp("#ffb8cc", 0.42);
  const rose = ramp("#eb6e98", 0.48);
  const orbGold = ramp("#ffeb8a", 0.3);
  const trailGold = hx("#ffd26a"), trailPink = hx("#ffc2d4"), trailCream = hx("#fff4bd");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  };

  let prims = [], sparks = [], dots = [], curM = null, curT = null, nid = 0;
  const scr = (x, y, z) => [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)];
  const addEll = (cx, cy, cz, rx, ry, rz, mat, pat, M) => {
    const t = M ? [
      cx - (M[0]*cx+M[1]*cy+M[2]*cz),
      cy - (M[3]*cx+M[4]*cy+M[5]*cz),
      cz - (M[6]*cx+M[7]*cy+M[8]*cz)
    ] : null;
    prims.push({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), M, t, id: ++nid, bc: [cx, cy, cz], mat, pat });
  };

  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    // Twin ascending helical wind ribbons forming a clear magical vortex
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < 42; i++) {
        const u = i / 41;
        const a = u * Math.PI * 3.0 + s * Math.PI - ph;
        const rad = 5.4 + Math.sin(u * Math.PI) * 8.6;
        const zz = -18 + u * 36;
        const p = scr(Math.cos(a) * rad, Math.sin(a) * rad, zz);
        const c = s === 0 ? trailGold : trailPink;
        dots.push([p[0], p[1], c]);
        dots.push([p[0] + 1, p[1], c]);
      }
    }

    // 18 sculpted 3D tumbling petals arranged cleanly along the ascending double helix
    for (let i = 0; i < 18; i++) {
      const strand = i % 2;
      const baseU = (i / 18 + t / 48) % 1;
      const a = baseU * Math.PI * 3.1 + strand * Math.PI - ph * 1.0;
      const rad = 5.2 + Math.sin(baseU * Math.PI) * 8.8 + (i % 3 - 1) * 1.1;
      const px3 = Math.cos(a) * rad;
      const py3 = Math.sin(a) * rad;
      const pz3 = -17 + baseU * 35 + Math.sin(ph * 2 + i) * 0.8;

      const scale = 0.72 + Math.sin(baseU * Math.PI) * 0.45;
      const M = mul(Rz(a + Math.sin(ph + i) * 0.4), mul(Ry(0.42 + Math.cos(ph * 2 + i) * 0.35), Rx(0.32 + Math.sin(ph + i * 1.3) * 0.35)));
      const mat = strand === 0 ? (i % 4 === 0 ? amber : gold) : (i % 4 === 1 ? rose : pink);
      addEll(px3, py3, pz3, 4.9 * scale, 2.8 * scale, 1.0 * scale, mat, null, M);
    }

    // Luminous floating golden pollen orbs swirling along the vortex core
    for (let j = 0; j < 7; j++) {
      const u = ((j / 7) + t / 48) % 1;
      const a = u * Math.PI * 3.8 + ph;
      const rad = 2.8 + Math.sin(u * Math.PI) * 7.2;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad, z = -15 + u * 31;
      addEll(x, y, z, 1.45, 1.45, 1.45, orbGold, null, null);
    }

    // Twinkling 4-point light sparkles catching the breeze
    const spSeq = [[0, 10, 14, 0], [9, -4, 3, 12], [-8, 5, -6, 24], [-3, -9, 10, 36], [4, 6, -10, 6]];
    for (const sp of spSeq) {
      const dt = (t - sp[3] + 48) % 48;
      if (dt < 10) {
        const s = scr(sp[0], sp[1], sp[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][dt], trailCream]);
      }
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs*ex) / rx, ny = (y + hs*ey) / ry, nz = (z + hs*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.88 ? 4 : l > 0.55 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; sparks = []; dots = []; nid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = p.mat[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    // Delicate wind ribbon dots placed behind/around empty pixels
    for (const d of dots) {
      if (d[0] >= 3 && d[1] >= 3 && d[0] < size - 3 && d[1] < size - 3 && !buf[d[1] * size + d[0]]) {
        put(d[0], d[1], d[2]);
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return golden_petal_spiral_iso;
},
function(){
const health_bar_gem_frame_iso = (() => {
  // 宝石付き体力ゲージ枠　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 43, OY = 41;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [48, 20, 52], L = [255, 250, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const gold = ramp("#efb943", 0.52);
  const bronze = ramp("#b57828", 0.56);
  const trough = ramp("#332c45", 0.55);
  const glassHi = ramp("#5c5475", 0.42);
  const green = ramp("#39db67", 0.45);
  const greenHi = flat("#c7ffcb");
  const greenMid = ramp("#24a858", 0.48);
  const ruby = ramp("#eb3052", 0.52);
  const rubyHi = flat("#ffbdcf");
  const gemBezel = ramp("#d99a32", 0.55);

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  };

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1,0,0,cx+a,-1,0,0,-(cx-a),0,1,0,cy+b,0,-1,0,-(cy-b),0,0,1,cz+c,0,0,-1,-(cz-c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    prismY(y0, y1, pts, mat, pat) {
      const pl = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        const ex = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ex, ez);
        const a = ez / l, b = -ex / l;
        pl.push(a, 0, b, a * p[0] + b * p[1]);
      }
      pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
      add(0, { pl, c: [pts[0][0], (y0+y1)/2, 0], r: 10, mat, pat });
    },
    tw(f, at, p, c) {
      const dt = (f - at + 48) % 48;
      if (dt < 8) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][dt], c || WHITE]);
      }
    }
  };

  function build(t) {
    // Smooth fill cycle: starts lush (~68%), surges to 100%, holds brightly, dips & refills
    const fill = 0.72 + 0.28 * Math.sin(t * Math.PI * 2 / 48);
    const fillX = -13.0 + fill * 35.0;
    const sheenX = -16 + (t % 24) * 2.1;
    const bob = Math.sin(t * Math.PI * 2 / 48) * 0.5;

    // Gold outer frame bevel housing oriented along iso X axis
    const framePat = (x, y, z) => {
      if (z > 5.0 || z < -5.0) return gold;
      if (x > 19.5 && Math.abs(z) < 2.6) return bronze;
      return (Math.abs(x + 11.5) < 1.1 || Math.abs(x - 19.5) < 1.1 || Math.abs(x - 4.0) < 0.65) ? bronze : gold;
    };

    S.grp(() => {
      // Main thick gold bezel frame with recessed cavity on the +Y (left-front) viewer face
      S.box(3.5, -1.2, bob, 19.5, 4.9, 6.4, gold, framePat);
      // Top and bottom overhanging ornate gold rails framing the glowing bar
      S.box(3.5, 4.1, 5.9 + bob, 19.2, 1.8, 1.6, gold);
      S.box(3.5, 4.1, -5.9 + bob, 19.2, 1.8, 1.6, gold);
      // Right-end gold finial bumper cap
      S.box(23.5, 0.2, bob, 1.7, 4.3, 4.3, bronze);
      S.ell(25.6, 0.2, bob, 1.8, 2.6, 2.6, gold);
      // Decorative rivets along top & front rails
      for (const rx of [-5, 4, 13, 21.5]) {
        S.ell(rx, 5.3, 6.1 + bob, 1.15, 0.85, 1.15, bronze);
        S.ell(rx, 5.3, -6.1 + bob, 1.15, 0.85, 1.15, bronze);
      }
    });

    // Recessed slate glass trough + animated vibrant green HP bar inside front face
    const barPat = (x, y, z) => {
      if (x > fillX) {
        return (z > 2.4 && (x % 4.5 + 4.5) % 4.5 < 1.2) ? glassHi : trough;
      }
      // Diagonal travelling highlight across green HP liquid
      const d = x + z * 0.7 - sheenX;
      if (x > fillX - 1.6) return greenHi;
      if (d > -1.4 && d < 1.1) return greenHi;
      return z < -1.1 ? greenMid : green;
    };
    S.line_(() => {
      S.box(4.2, 4.2, bob, 17.5, 1.25, 4.2, trough, barPat);
    });

    // Ornate gold cradle bezel around the heart gem on the left-front end
    S.grp(() => {
      S.rot(mul(Ry(0.16), Rx(0.08)), [-18.2, 2.4, 1.2 + bob]);
      S.ell(-18.6, 1.6, 1.4 + bob, 8.8, 4.0, 9.4, gemBezel);
      S.end();
    });

    // Faceted 3D crimson heart gemstone protruding slightly toward viewer
    const gemPat = (x, y, z) => {
      const f = (x + 20.0) * 0.35 + (z - 3.5) * 0.45;
      if (fill > 0.9 && Math.abs(f - (t % 12) * 0.7 + 1.5) < 1.2) return rubyHi;
      if (x < -20.5 && z > 2.8) return rubyHi;
      return ruby;
    };
    S.line_(() => {
      S.grp(() => {
        // Two plump upper heart lobes + sculpted tapered lower diamond tip
        S.ell(-22.2, 4.8, 4.4 + bob, 4.8, 3.1, 4.9, ruby, gemPat);
        S.ell(-15.8, 4.8, 4.4 + bob, 4.8, 3.1, 4.9, ruby, gemPat);
        S.prismY(2.0, 7.0, [[-26.6, 3.2 + bob], [-19.0, -7.2 + bob], [-11.4, 3.2 + bob]], ruby, gemPat);
        S.ell(-19.0, 5.2, 0.4 + bob, 5.2, 2.6, 4.8, ruby, gemPat);
      });
    });

    // Twinkling gem & full-HP bar glints
    S.tw(t, 12, [-23.0, 7.4, 7.0 + bob], WHITE);
    S.tw(t, 16, [18.5, 5.8, 4.2 + bob], hx("#e5ffe8"));
    S.tw(t, 36, [-17.5, 7.4, 4.0 + bob], hx("#ffd4e0"));
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk * (oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.44 + 2, ry = p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return health_bar_gem_frame_iso;
}
]);
