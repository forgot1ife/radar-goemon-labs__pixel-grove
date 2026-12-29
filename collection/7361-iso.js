window.pixelBatch("7361-iso",[
function(){
const rowing_coxswain_mega_iso = (() => {
  // ボートの掛け声用小型拡声器　12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 41, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [48, 18, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
    prims.push(o);
  }
  const S = {
    with(M, pivot, move, fn) {
      const pm = curM, pt = curT;
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const capZ = dz > 0 ? q[3] : q[2];
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (capZ - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.14;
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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#da3434", 0.54);
  const redDk = ramp("#7d1c22", 0.66);
  const white = ramp("#f4f6fc", 0.32);
  const cord = ramp("#e8edf8", 0.38);
  const inner = ramp("#3c141c", 0.68);
  const waveBlue = ramp("#2e88f0", 0.34);
  const waveCyan = ramp("#72caff", 0.2);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const kick = Math.max(0, Math.sin(ph)) * 1.6;
    const tilt = mul(Rz(-0.62), Ry(1.18));

    S.with(tilt, [0, 0, 0], [-kick, kick * 0.4, 0], () => {
      // Hollow conical red megaphone flaring upward along local +z toward front-right!
      S.grp(() => {
        S.tube(0, 0, -14.5, 10.5, 4.2, 13.8, 1.9, -9.5, red, (x, y, z, i, nz) => {
          if (i) return z > 1.0 ? redDk : inner;
          if (z > 8.6 || nz > 0.5) return white;
          if (z > -4.6 && z < -0.6) return white;
          if (z < -11.5) return white;
          return red;
        });
        // Small rounded white mouthpiece cap at back
        S.cyl(0, 0, -17.0, -14.5, 4.0, 4.4, white);
      });

      // Lower grip tab + looping white wrist lanyard strap hanging cleanly underneath
      S.line_(() => {
        S.cyl(-4.2, 0, -11.2, -8.2, 1.8, 1.8, white);
        const strapPts = [
          [-5.0, 0, -9.8],
          [-10.2, 0, -12.6],
          [-16.4, 0, -12.4],
          [-19.8, 0, -8.4],
          [-18.8, 0, -3.6],
          [-14.2, 0, -2.4],
          [-8.6, 0, -5.8],
          [-5.0, 0, -9.2]
        ];
        S.chain(strapPts, 1.35, 1.35, cord, null, 1.5);
      });
    });

    // Three curved bold blue rhythm sound waves pulsing rhythmically outward from the mouth!
    S.with(tilt, [0, 0, 0], [0, 0, 0], () => {
      for (let w = 0; w < 3; w++) {
        const beat = (t / N + w * 0.333) % 1;
        const wz = 14.8 + beat * 11.0;
        const rad = 7.6 + beat * 9.0;
        const rThick = beat < 0.72 ? 1.5 : 1.0;
        const mat = w % 2 === 0 ? waveBlue : waveCyan;
        const pts = [];
        for (let i = 0; i <= 6; i++) {
          const a = -0.82 + (i / 6) * 1.64;
          // Arc curves vertically around local x axis in front of the mouth
          pts.push([Math.cos(a) * rad * 0.45, Math.sin(a) * rad, wz + Math.cos(a) * 1.6]);
        }
        S.line_(() => {
          S.chain(pts, rThick, rThick, mat, null, 1.8);
        });
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rowing_coxswain_mega_iso;
},
function(){
const golden_gorse_thorny_twig_iso = (() => {
  // 黄金の小花が密集するハリエニシダ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 22, 54], L = [255, 250, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
  const S = {
    with(M, pivot, move, fn) {
      const pm = curM, pt = curT;
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff39e")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hs = s; hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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

  const bark = ramp("#5b412c", 0.56);
  const stemGreen = ramp("#2e5d34", 0.56);
  const thornGreen = ramp("#3c743a", 0.52);
  const gold = ramp("#f5b818", 0.44);
  const goldDeep = ramp("#d88612", 0.5);
  const yellowHi = ramp("#ffe044", 0.24);

  const blossoms = [
    // Upper central branch cluster
    [1.8, -1.2, 26.2], [4.2, -3.5, 29.5], [-1.0, -3.0, 24.5], [2.4, 2.2, 23.0], [5.8, -1.5, 31.8],
    [0.2, 0.5, 29.8], [3.5, -5.2, 25.0],
    // Right spray cluster
    [11.8, -7.2, 20.4], [14.5, -9.8, 22.8], [8.8, -5.0, 18.6], [13.2, -4.5, 16.5], [10.4, -10.5, 19.2],
    // Left spray cluster
    [-9.2, 5.2, 21.8], [-12.0, 7.6, 25.0], [-6.8, 3.0, 19.2], [-10.6, 9.8, 21.0], [-13.4, 4.4, 23.2],
    // Lower forward sprig
    [4.6, 6.4, 15.6], [7.8, 8.2, 13.8], [1.6, 7.8, 12.8], [-2.5, 4.8, 14.4]
  ];

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const sway = mul(Rx(Math.sin(ph) * 0.055), Ry(Math.cos(ph) * 0.065));

    S.with(sway, [-6, 12, 0], [0, 0, 0], () => {
      // Woody base stem rising into dark forest-green thorny branches
      S.chain([[-9.5, 11.2, 1.8], [-5.2, 6.4, 8.8], [-1.4, 1.8, 15.6], [1.8, -1.8, 24.0], [5.4, -4.2, 32.2]], 2.1, 1.0, bark, 1.5);
      // Right branch
      S.chain([[-1.4, 1.8, 15.6], [5.6, -2.5, 17.5], [11.6, -7.0, 20.4], [15.4, -10.6, 23.2]], 1.4, 0.85, stemGreen, 1.5);
      // Left branch
      S.chain([[-4.0, 4.6, 12.2], [-8.2, 5.8, 18.8], [-12.2, 7.4, 24.6]], 1.35, 0.85, stemGreen, 1.5);
      // Front-right spray
      S.chain([[-2.2, 2.8, 13.8], [2.4, 5.4, 14.6], [7.4, 7.8, 13.6]], 1.25, 0.8, stemGreen, 1.5);

      // Crisp dark-green protruding gorse thorns angled outward along stems
      const thorns = [
        [[-7.0, 8.5, 6.2], [-10.2, 9.6, 8.2]],
        [[-3.2, 3.6, 11.4], [-5.2, 0.8, 12.6]],
        [[4.2, -1.8, 16.5], [6.4, 0.6, 14.2]],
        [[9.8, -5.8, 19.6], [8.8, -9.2, 21.8]],
        [[-6.2, 5.2, 16.0], [-4.4, 8.4, 17.2]],
        [[0.2, 4.0, 14.0], [-1.2, 7.8, 11.2]],
        [[3.6, -3.2, 27.6], [7.2, -4.4, 27.2]],
        [[-10.4, 6.6, 22.0], [-14.0, 9.2, 21.4]]
      ];
      S.line_(() => {
        for (const [a, b] of thorns) {
          S.chain([a, b], 0.95, 0.45, thornGreen, 1.2);
        }
      });

      // Dense vivid golden-yellow pea/butterfly flower clusters bobbing softly in the spring breeze
      S.line_(() => {
        blossoms.forEach(([bx, by, bz], idx) => {
          const flutter = Math.sin(ph * 2 + idx * 0.9) * 0.42;
          const cz = bz + flutter;
          S.grp(() => {
            // Lower deep amber keel petal
            S.ell(bx, by + 0.6, cz - 0.6, 2.3, 1.9, 1.85, goldDeep);
            // Bright golden upper banner petal
            S.ell(bx - 0.4, by - 0.5, cz + 1.0, 2.75, 2.35, 1.9, idx % 3 === 0 ? yellowHi : gold);
          });
        });
      });

      // Crisp sunlit sparkles dancing across the golden blossoms
      S.tw(t, 3, [5.6, -1.2, 33.4], hx("#fff7b2"));
      S.tw(t, 16, [-12.0, 8.2, 26.8], hx("#ffffff"));
      S.tw(t, 29, [14.8, -9.2, 24.4], hx("#fff7b2"));
      S.tw(t, 40, [6.2, 8.4, 15.8], hx("#ffffff"));
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return golden_gorse_thorny_twig_iso;
},
function(){
const fluorite_banded_slice_iso = (() => {
  // 紫と緑の縞が美しい蛍石板　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 62], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
    }
    return out;
  }
  function vpr(z0, z1, pts, mat, pat) {
    const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    with(M, pivot, move, fn) {
      const pm = curM, pt = curT;
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#d2fff4")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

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
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const hVal = new Uint8Array(len), hTop = new Uint8Array(len);
  const hSweepCoord = new Float32Array(len);
  const hBaseCol = new Uint32Array(len), hOutBuf = new Uint32Array(len);
  let baked = false;

  function bakeStatic() {
    prims = []; nid = 0; gid = 0; strong = false;
    const tilt = mul(Rx(-0.42), Ry(0.38));
    const bandOnly = (x, y) => {
      const u = x * 0.85 - y * 0.52;
      if (u < -13.0) return deepPurple;
      if (u < -8.2) return violet;
      if (u < -5.2) return quartz;
      if (u < 0.8) return teal;
      if (u < 4.5) return seafoam;
      if (u < 7.2) return quartz;
      if (u < 11.4) return lilac;
      return violet;
    };
    S.with(tilt, [0, 0, 0], [0, 0, 0], () => {
      S.grp(() => {
        vpr(-6.8, 3.8, hexPts(21.6, 1.0, 1.08), violet, bandOnly);
        vpr(3.8, 6.8, hexPts(19.6, 1.0, 1.08), teal, bandOnly);
      }, true);
    });
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); hOutBuf.fill(0);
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = bandOnly(hlx, hly);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          hVal[i] = 1;
          hTop[i] = hnz > 0.5 ? 1 : 0;
          hSweepCoord[i] = hlx * 0.72 + hly * 0.68;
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
        hBaseCol[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) hOutBuf[i] = OUT;
      }
    }
    baked = true;
  }

  function render(t) {
    if (!baked) bakeStatic();
    buf.set(hOutBuf);
    const sheenPos = ((t % N) / N) * 58 - 29;
    const gleamC = gleam[0], gleamSoftC = gleamSoft[0];
    for (let i = 0; i < len; i++) {
      if (!hVal[i]) continue;
      if (hTop[i]) {
        const d = Math.abs(hSweepCoord[i] - sheenPos);
        if (d < 1.8) { buf[i] = gleamC; continue; }
        if (d < 3.8) { buf[i] = gleamSoftC; continue; }
      }
      buf[i] = hBaseCol[i];
    }
    const tilt = mul(Rx(-0.42), Ry(0.38));
    sparks = [];
    S.with(tilt, [0, 0, 0], [0, 0, 0], () => {
      S.tw(t, 6, [-9.2, 6.4, 7.6], hx("#f4e8ff"));
      S.tw(t, 22, [1.2, -3.5, 7.6], hx("#b8fff0"));
      S.tw(t, 36, [10.4, -7.8, 7.6], hx("#ffffff"));
    });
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

  const violet = ramp("#8a46c8", 0.56);
  const lilac = ramp("#c69cf0", 0.34);
  const quartz = ramp("#f0f5ff", 0.22);
  const teal = ramp("#28b4a6", 0.48);
  const seafoam = ramp("#66e0d2", 0.34);
  const deepPurple = ramp("#4e2282", 0.62);
  const gleam = flat("#ffffff");
  const gleamSoft = flat("#d8fff8");

  function hexPts(r, sx, sy) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.12;
      pts.push([Math.cos(a) * r * sx, Math.sin(a) * r * sy]);
    }
    return pts;
  }

  function build(t, S) {
    const sheenPos = ((t % N) / N) * 58 - 29;
    // Tilt top face gracefully TOWARD the camera (+1,+1,+1) so the hexagonal slice & bands pop!
    const tilt = mul(Rx(-0.42), Ry(0.38));

    const bandPat = (x, y, z, i, nz) => {
      // Crystal sheen sweeping smoothly across the mineral bands
      const sweep = (x * 0.72 + y * 0.68) - sheenPos;
      if (nz > 0.5) {
        if (Math.abs(sweep) < 1.8) return gleam;
        if (Math.abs(sweep) < 3.8) return gleamSoft;
      }
      // Straight parallel fluorite mineral layers wrapping through the slab
      const u = x * 0.85 - y * 0.52;
      if (u < -13.0) return deepPurple;
      if (u < -8.2) return violet;
      if (u < -5.2) return quartz;
      if (u < 0.8) return teal;
      if (u < 4.5) return seafoam;
      if (u < 7.2) return quartz;
      if (u < 11.4) return lilac;
      return violet;
    };

    S.with(tilt, [0, 0, 0], [0, 0, 0], () => {
      S.grp(() => {
        // Thick faceted hexagonal crystal core slab
        vpr(-6.8, 3.8, hexPts(21.6, 1.0, 1.08), violet, bandPat);
        // Slightly inset upper beveled chamfer crown
        vpr(3.8, 6.8, hexPts(19.6, 1.0, 1.08), teal, bandPat);
      }, true);

      // Slow drifting crystalline sparkles gliding along the bands
      S.tw(t, 6, [-9.2, 6.4, 7.6], hx("#f4e8ff"));
      S.tw(t, 22, [1.2, -3.5, 7.6], hx("#b8fff0"));
      S.tw(t, 36, [10.4, -7.8, 7.6], hx("#ffffff"));
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fluorite_banded_slice_iso;
},
function(){
const desktop_telegraph_printer_iso = (() => {
  // 細い紙帯を打ち出すテレタイプ機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    with(M, pivot, move, fn) {
      const pm = curM, pt = curT;
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-8) return false;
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
    build(t, S);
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const green = ramp("#2e6650", 0.56);
  const greenHi = ramp("#4a8a70", 0.44);
  const darkMetal = ramp("#243036", 0.64);
  const keyDark = ramp("#2b3634", 0.6);
  const keyCream = ramp("#e8e0cc", 0.34);
  const brass = ramp("#dfb04a", 0.46);
  const silver = ramp("#bcc8d4", 0.42);
  const paper = ramp("#f4ecd6", 0.25);
  const paperLine = ramp("#cabfa4", 0.4);
  const ink = ramp("#30383a", 0.65);
  const lampOn = flat("#ffbe44");
  const lampOff = ramp("#703628", 0.52);

  function build(t, S) {
    // Rhythmic stepping ticker motion (clatter-pause-clatter!)
    const stepIdx = Math.floor(t / 4);
    const clatter = (t % 4 === 0) ? 0.65 : 0;
    const tapeScroll = stepIdx * 1.9;
    const tapeExtend = ((stepIdx % 6) * 1.05);

    S.with([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], [0, 0, clatter], () => {
      // Four dark rubber corner feet
      for (const [fx, fy] of [[-12, 9], [10, 9], [-12, -9], [10, -9]]) {
        S.cyl(fx, fy, 0, 2.0, 2.1, 2.1, darkMetal);
      }

      // Main deep forest-green sloped metal teletype cabinet!
      S.grp(() => {
        S.xpr(-14.5, 11.5, [
          [-11.8, 2.0],
          [11.8, 2.0],
          [11.8, 7.6],
          [4.2, 11.4],
          [3.6, 17.8],
          [-2.0, 21.4],
          [-11.8, 21.4]
        ], green, (x, y, z, i, nz) => {
          if (z > 19.6 && nz > 0.5) return greenHi;
          if (y > 4.2 && y < 11.6 && z > 6.8 && z < 11.0 && Math.abs(x + 1.5) < 10.6) {
            // Sloped keyboard deck keys
            const row = Math.floor((y - 4.2) / 2.2);
            const colK = Math.floor((x + 13.0) / 2.6);
            if (Math.abs((y - 4.2) % 2.2 - 1.1) < 0.72 && Math.abs((x + 13.0) % 2.6 - 1.3) < 0.85) {
              if (row === 2 && colK > 2 && colK < 7) return keyCream;
              return keyDark;
            }
          }
          // Front indicator slit & horizontal decorative chrome trim
          if (Math.abs(z - 15.2) < 0.8 && y > 3.2) return silver;
          return green;
        });
      }, true);

      // Angled ivory/silver platen display bar & blinking printing status lamp
      S.box(-1.5, 3.8, 16.0, 9.2, 1.0, 1.3, silver);
      S.box(7.8, 3.9, 16.0, 1.4, 0.9, 1.3, (t % 8 < 4) ? lampOn : lampOff);

      // Rear paper tape supply spool spindle & thick round cream paper roll
      S.line_(() => {
        S.box(-1.5, -5.8, 22.8, 1.8, 3.4, 2.8, darkMetal);
        S.with(Rx(Math.PI / 2), [-1.5, -5.8, 27.6], [0, 0, 0], () => {
          S.cyl(-1.5, -5.8, 25.0, 30.2, 7.6, 7.6, paper, (lx, ly, lz, i, nz) => {
            const dr = Math.hypot(lx + 1.5, ly + 5.8);
            if (Math.abs(nz) > 0.5) {
              if (dr < 2.2) return darkMetal;
              if (Math.abs((dr % 2.2) - 1.1) < 0.42) return paperLine;
            }
            return paper;
          });
        });
      });

      // Right-side brass paper-cutter slot
      S.box(11.8, -1.2, 13.6, 0.9, 3.8, 2.2, brass);
    });

    // Long gracefully curling cream paper ticker tape feeding step-by-step out the right slot (+x)!
    const tapeLen = 14.5 + tapeExtend;
    S.line_(() => {
      S.box(12.2 + tapeLen * 0.45, -1.2, 13.6 - tapeExtend * 0.08, tapeLen * 0.5, 2.5, 0.45, paper, (x, y, z, i, nz) => {
        if (nz > 0.5) {
          const u = x + tapeScroll;
          // Crisp printed Morse dots & dashes scrolling along the ticker tape
          if (Math.abs(y + 1.2) < 0.65 && (Math.floor(u * 0.8) % 3 === 0)) return ink;
          if (Math.abs(y + 0.1) < 0.45 && (Math.floor(u * 0.55) % 4 === 0)) return ink;
        }
        return paper;
      });
      // Soft downward curling tip at far end of paper ribbon
      const tipX = 12.2 + tapeLen * 0.95;
      S.with(Rx(0.45), [tipX, -1.2, 13.2], [0, 0, 0], () => {
        S.box(tipX + 1.4, -1.2, 12.0, 1.8, 2.5, 0.45, paper);
      });
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return desktop_telegraph_printer_iso;
},
function(){
const spiral_coil_binding_comb_iso = (() => {
  // 製本用の青い螺旋リング綴じ具　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [36, 20, 68], L = [244, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(o) {
    o.id = gid || ++nid;
    o.bc = o.c;
    prims.push(o);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hitBall(p, X0, Y0) {
    const c = p.c, r = p.r;
    const x = X0 - c[0], y = Y0 - c[1], z = -c[2];
    const B = x + y + z, C = x * x + y * y + z * z - r * r;
    const D = B * B - 3 * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / 3;
    const inv = 1 / r;
    hs = s;
    hnx = (x + s) * inv; hny = (y + s) * inv; hnz = (z + s) * inv;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rad = K * p.r * 1.42 + 1;
      const xa = Math.max(2, Math.floor(bx - rad)), xb = Math.min(size - 3, Math.ceil(bx + rad));
      const ya = Math.max(2, Math.floor(by - rad)), yb = Math.min(size - 3, Math.ceil(by + rad));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hitBall(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = 1;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.2) { c = lin[j]; break; }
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

  const cyan = ramp("#1e98e8", 0.56);
  const cyanBright = ramp("#58ccff", 0.34);
  const whiteGlint = flat("#f6fbff");
  const sparkCol = hx("#b8f0ff");

  // True 3D diagonal helical coil binding spine (5.5 smooth glossy loops)
  const turns = 5.5;
  const steps = 112;
  const R = 9.4;
  const halfLen = 23.0;
  // Unit axis pointing diagonally from lower-left-front to upper-right-back
  const ax = 0.72, ay = -0.58, az = 0.38;
  const aLen = Math.hypot(ax, ay, az);
  const ux = ax / aLen, uy = ay / aLen, uz = az / aLen;
  // Orthonormal frame perpendicular to helix axis (u, v, w)
  let vx = -uy, vy = ux, vz = 0;
  const vLen = Math.hypot(vx, vy); vx /= vLen; vy /= vLen;
  const wx = uy * vz - uz * vy;
  const wy = uz * vx - ux * vz;
  const wz = ux * vy - uy * vx;

  function build(t) {
    const ph = t * Math.PI * 2 / N;
    const floatZ = Math.sin(ph) * 1.1;
    const sheenU = (t / N) * 1.24 - 0.12;
    let sparkPos = null;

    for (let j = 0; j <= steps; j++) {
      const u = j / steps;
      const s = (u - 0.5) * 2 * halfLen;
      const ang = u * turns * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const px0 = ux * s + (vx * ca + wx * sa) * R;
      const py0 = uy * s + (vy * ca + wy * sa) * R;
      const pz0 = uz * s + (vz * ca + wz * sa) * R + floatZ;
      gid = 1 + Math.floor(ang / Math.PI);
      const dist = Math.abs(u - sheenU);
      const m = dist < 0.045 ? whiteGlint : dist < 0.11 ? cyanBright : cyan;
      if (dist < 0.012 && !sparkPos) sparkPos = [px0, py0, pz0 + 1.8];
      add({ c: [px0, py0, pz0], r: 2.3, mat: m });
    }

    if (sparkPos) {
      const sp = scr(sparkPos[0], sparkPos[1], sparkPos[2]);
      sparks.push([sp[0], sp[1], 2, sparkCol]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spiral_coil_binding_comb_iso;
},
function(){
const hand_shadow_bird_iso = (() => {
  // 両手で作る影絵の羽ばたく鳥 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 50, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, dc = [78, 28, 38], lc = [255, 246, 228];
    return [mix(b, dc, d), mix(b, dc, d * 0.46), b, mix(b, lc, 0.25), mix(b, lc, 0.52)].map(pack);
  }
  const OUT = hx("#28141c"), WHITE = hx("#fff8f0"), CREASE = hx("#9c5244");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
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
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    cap(a, b, r0, r1, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len3 = Math.hypot(dx, dy, dz) || 1;
      const steps = Math.max(2, Math.ceil(len3 / 1.9));
      S.grp(() => {
        for (let i = 0; i <= steps; i++) {
          const u = i / steps, r = r0 + (r1 - r0) * u;
          S.ell(a[0] + dx * u, a[1] + dy * u, a[2] + dz * u, r, r, r, mat);
        }
      }, true);
    }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const skin = ramp("#eaac88", 0.54);
  const skinDeep = ramp("#d48a6a", 0.58);
  const skinWarm = ramp("#f4be9c", 0.46);
  const nail = ramp("#ffe8dc", 0.34);

  function drawWingHand(side, flap, bob) {
    // Tilt palms cleanly upward in a classic shadow-bird V-wing pose!
    const pivot = [side * 2.5, -side * 1.5, 2 + bob];
    const M = mul(Rz(side * 0.12), mul(Ry(side * flap * 0.55), Rx(-0.16)));
    S.rot(M, pivot);

    // Sculpted palm facing slightly viewer-left
    S.grp(() => {
      S.ell(side * 6.0, -side * 2.8, 3.0 + bob, 6.2, 4.0, 7.6, side < 0 ? skinWarm : skin);
      S.ell(side * 3.8, -side * 1.8, -2.5 + bob, 4.6, 3.8, 5.2, skinDeep);
    });

    // 4 distinctly separated splayed wing fingers sweeping upward & outward like feathers!
    const fingerSpecs = [
      // [angleDeg upward from outward horizontal, length, rBase, rTip, zOffset]
      [58, 17.5, 2.35, 1.85, 8.2],
      [34, 19.2, 2.35, 1.80, 5.6],
      [10, 17.8, 2.25, 1.72, 2.8],
      [-14, 14.5, 2.05, 1.55, 0.0]
    ];
    for (let i = 0; i < 4; i++) {
      const [deg, flen, rb, rt, zo] = fingerSpecs[i];
      const rad = (deg * Math.PI) / 180 + flap * (0.48 - i * 0.06);
      // Orient outward along screen-X diagonal (side * (+X, -Y))
      const kx = side * (7.2 - i * 0.6);
      const ky = -side * (3.8 - i * 0.4);
      const kz = zo + bob;
      const out = Math.cos(rad) * flen;
      const up = Math.sin(rad) * flen;
      const fx = kx + side * out * 0.72;
      const fy = ky - side * out * 0.68;
      const fz = kz + up + 1.5;
      S.cap([kx, ky, kz], [fx, fy, fz], rb, rt, i === 0 ? skinWarm : skin);
      // Tiny fingernail highlight at wing-feather tip
      S.ell(fx + side * 0.4, fy - side * 0.4, fz + 0.5, 1.35, 1.0, 1.3, nail);
    }
    S.end();
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 0.34;
    const bob = Math.cos(ph) * 2.4;

    drawWingHand(1, flap, bob);
    drawWingHand(-1, flap, bob);

    // Interlocked crossed thumbs forming the cute center heart/bird body clasp!
    S.line_(() => {
      S.grp(() => {
        S.cap([-4.2, 2.8, 2.5 + bob], [1.2, 0.8, 9.5 + bob], 2.9, 2.4, skinWarm);
        S.cap([4.2, -2.8, 2.5 + bob], [-1.2, -0.8, 9.2 + bob], 2.8, 2.3, skin);
        // Crossed lower wrist base
        S.ell(0, 0, -2.5 + bob, 5.2, 4.4, 4.8, skinDeep);
      }, true);
    });

    // Subtle crisp sparkle gliding smoothly up/down across loop for fluid animation
    const sp = t % 18;
    if (sp < 6) {
      const side = (t < 18) ? -1 : 1;
      const pt = scr(side * 16, -side * 12, 20 + bob - sp * 0.5);
      sparks.push([pt[0], pt[1], sp === 2 || sp === 3 ? 2 : 1]);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 3.2)) { c = CREASE; break; }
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
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= q[2]; k++) {
        put(q[0] - k, q[1], k === q[2] ? hx("#ffe8a4") : WHITE);
        put(q[0] + k, q[1], k === q[2] ? hx("#ffe8a4") : WHITE);
        put(q[0], q[1] - k, k === q[2] ? hx("#ffe8a4") : WHITE);
        put(q[0], q[1] + k, k === q[2] ? hx("#ffe8a4") : WHITE);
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
return hand_shadow_bird_iso;
},
function(){
const vintage_mobile_coffee_van_iso = (() => {
  // 側面窓が開く水色の珈琲ワゴン車 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 30, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1e1b2a"), WHITE = hx("#ffffff"), MIST = hx("#f8fbff"), MISTL = hx("#9eb8c8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 10 >= 6) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
        mist.push([x, s[1] - k]);
        if (k < h - 3) mist.push([x + 1, s[1] - k]);
      }
    },
    tw(f, at, p, c) { const d = (f - at + 48) % 48; if (d < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][d], c || hx("#fff3b0")]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
    } else if (p.k === 1 || p.k === 3) {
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const aqua = ramp("#4ab7cc", 0.52);
  const aquaDk = ramp("#2c8aa3", 0.55);
  const cream = ramp("#f6edd8", 0.36);
  const glass = ramp("#95d8ee", 0.40);
  const glassHi = flat("#dff6ff");
  const chrome = ramp("#cfdbe2", 0.45);
  const tire = ramp("#2c2d3a", 0.55);
  const wood = ramp("#9e623d", 0.52);
  const darkIn = ramp("#3b3544", 0.65);
  const coffee = ramp("#5b331c", 0.50);
  const cupRed = ramp("#d94c4c", 0.45);
  const lamp = flat("#ffe894");
  const awningR = ramp("#de5550", 0.45);

  function build(t) {
    const bob = (t % 12 < 6) ? 0 : 0.45;
    const z0 = 2.0 + bob;

    // 4 true 3D wheels aligned perpendicular to Y axis (rotated cylinder)
    const wheelPos = [[-13.5, 11.2], [11.5, 11.2], [-13.5, -11.2], [11.5, -11.2]];
    for (const [wx, wy] of wheelPos) {
      if (wy < 0) continue; // hidden behind main chassis in 2:1 iso view (saves raycast time!)
      S.rot(Rx(Math.PI / 2), [wx, wy, 4.5], [0, 0, 0]);
      S.grp(() => {
        S.cyl(wx, wy, 2.0, 7.0, 5.2, 5.2, tire);
        S.cyl(wx, wy, 1.5, 7.5, 2.4, 2.4, chrome);
      });
      S.end();
    }
    // Back visible rear-right corner tire silhouette edge
    S.rot(Rx(Math.PI / 2), [11.5, -11.2, 4.5], [0, 0, 0]);
    S.cyl(11.5, -11.2, 2.0, 7.0, 5.2, 5.2, tire);
    S.end();

    // Main lower aqua van body chassis
    S.grp(() => {
      S.box(-1.5, 0, z0 + 7.5, 20.5, 11.6, 6.2, aqua, (x, y, z, i, nz) => {
        if (z > z0 + 12.6) return cream;
        if (z > z0 + 11.4 && z <= z0 + 12.6) return chrome;
        if (x > 18.6 && z > z0 + 4.5 && z < z0 + 10.5 && Math.abs(y) < 5.5) return chrome; // front grille
        if (z < z0 + 3.0) return aquaDk;
        return aqua;
      });
      // Rounded lower bumpers front & back
      S.box(19.6, 0, z0 + 2.6, 1.4, 11.8, 1.5, chrome);
      S.box(-22.2, 0, z0 + 2.6, 1.2, 11.2, 1.4, chrome);
    });

    // Headlights on front (+X) face
    S.grp(() => {
      S.ell(19.0, 7.6, z0 + 7.6, 1.4, 2.1, 2.1, lamp);
      S.ell(19.0, -7.6, z0 + 7.6, 1.4, 2.1, 2.1, lamp);
    });

    // Back / upper van shell leaving open serving bay on +Y side (viewer-left bright side!)
    S.grp(() => {
      // Back wall (-Y)
      S.box(-5.5, -10.0, z0 + 20.5, 16.5, 1.6, 7.2, cream, (x, y, z) => (z > z0 + 24.5 ? aqua : cream));
      // Rear end wall (-X)
      S.box(-20.4, 0, z0 + 20.5, 1.6, 11.5, 7.2, cream, (x, y, z) => (z > z0 + 24.5 ? aqua : cream));
      // Cab front cabin (+X) sloped nose using prism along Y
      S.ypr(-11.4, 11.4, [[8.0, z0 + 13.4], [18.8, z0 + 13.4], [15.4, z0 + 27.6], [8.0, z0 + 27.6]], cream, (x, y, z, i, nz) => {
        if (x > 15.2 && z > z0 + 15.5 && z < z0 + 25.2 && Math.abs(y) < 9.2) {
          return (y > 1.5 && z > z0 + 19.5) ? glassHi : glass;
        }
        if (Math.abs(y) > 10.6 && x > 10.5 && x < 16.6 && z > z0 + 15.5 && z < z0 + 24.2) return glass;
        if (z > z0 + 25.5) return aqua;
        return cream;
      });
      // Pillar left of serving hatch
      S.box(-18.8, 10.2, z0 + 20.5, 3.0, 1.4, 7.2, cream);
      S.box(8.8, 10.2, z0 + 20.5, 2.2, 1.4, 7.2, cream);
      // Interior dark back panel behind counter
      S.box(-5.5, -6.5, z0 + 19.8, 13.2, 2.5, 6.2, darkIn);
      // Serving roof slab
      S.box(-2.8, 0, z0 + 28.0, 19.0, 11.6, 1.8, aqua);
      S.box(-2.8, 0, z0 + 29.8, 16.0, 9.4, 1.0, cream);
    });

    // Interior counter, espresso machine & coffee cup visible through the open +Y hatch!
    S.box(-5.2, 9.8, z0 + 13.6, 12.6, 3.2, 1.0, wood); // wooden serving shelf
    S.grp(() => {
      // Espresso machine on counter
      S.box(-1.5, 0.5, z0 + 17.5, 4.4, 3.8, 3.8, chrome);
      S.box(-1.5, 3.2, z0 + 19.2, 3.0, 1.2, 1.5, darkIn);
      // Cute red takeout cup sitting on outer wooden counter
      S.cyl(-9.5, 9.4, z0 + 14.6, z0 + 18.6, 1.8, 2.2, cupRed);
      S.cyl(-9.5, 9.4, z0 + 18.5, z0 + 19.4, 2.4, 2.4, cream);
      // Second cream cup on counter
      S.cyl(3.2, 8.8, z0 + 14.6, z0 + 18.2, 1.6, 1.9, cream);
      S.cyl(3.2, 8.8, z0 + 18.1, z0 + 18.9, 2.1, 2.1, wood);
    });

    // Hinged open serving hatch flap propped upward on +Y side with striped retro awning edge!
    S.rot(Rx(1.08), [-5.2, 11.2, z0 + 27.0], [0, 0, 0]);
    S.line_(() => {
      S.box(-5.2, 11.5, z0 + 21.8, 12.4, 0.9, 5.4, aqua, (x, y, z) => {
        if (z < z0 + 18.2) return (Math.floor((x + 20) / 3.2) % 2 === 0) ? awningR : cream;
        return aqua;
      });
    });
    S.end();

    // Small roof-mounted giant coffee cup ornament with saucer + steam!
    S.line_(() => {
      S.grp(() => {
        S.cyl(-5.0, 0.5, z0 + 30.8, z0 + 32.0, 6.2, 7.2, cream);
        S.tube(-5.0, 0.5, z0 + 32.0, z0 + 39.2, 3.6, 5.2, 0.9, z0 + 37.8, cream, (x, y, z, inn) => inn ? coffee : (z > z0 + 35.0 && z < z0 + 36.6 ? aqua : cream));
        // Cup handle on right
        S.ell(0.2, 0.5, z0 + 35.5, 2.0, 0.9, 2.4, cream);
      });
    });

    // Side mirror
    S.box(13.5, 13.0, z0 + 19.0, 0.8, 1.4, 1.6, chrome);

    // Rising aromatic steam from roof coffee cup
    S.steam([-5.0, 0.5, z0 + 39.8], 13, t, 0);
    S.steam([-7.2, -1.0, z0 + 39.5], 10, t, 2);

    S.tw(t, 6, [18.5, 7.5, z0 + 8.5]);
    S.tw(t, 28, [-5.0, 3.0, z0 + 38.0]);
  }

  // Render static 3D raycasted retro van body once at init (bob shift + steam + twinkles animate live per frame!)
  let staticBuf = new Uint32Array(len);
  let staticCol = new Uint32Array(len);
  let staticDep = new Float32Array(len);
  let staticReady = false;

  function render(t) {
    if (!staticReady) {
      prims = []; sparks = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      build(0);
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
      for (const p of prims) {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
        const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
        const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
        for (let y = ya; y <= yb; y++) {
          for (let x = xa; x <= xb; x++) {
            const i = y * size + x;
            if (dep[i] >= far) continue;
            const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
            const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
            if (!hit(p, X0, Y0)) continue;
            const dv = X0 + Y0 + 3 * hs;
            if (dv <= dep[i]) continue;
            let nx = hnx, ny = hny, nz = hnz;
            if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
            let r = p.mat;
            if (p.pat) { r = p.pat(hlx, hly, hlz, hin, nz); if (!r) continue; }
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
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
      staticBuf.set(buf); staticCol.set(col); staticDep.set(dep);
      staticReady = true;
    }

    // Live per-frame engine idle bob, aromatic roof steam & chrome/headlight twinkles!
    const bobPx = (t % 12 < 6) ? 0 : -1;
    buf.fill(0);
    if (bobPx === 0) {
      buf.set(staticBuf);
    } else {
      for (let y = 1; y < size - 1; y++) {
        const dst = (y + bobPx) * size;
        const src = y * size;
        for (let x = 0; x < size; x++) buf[dst + x] = staticBuf[src + x];
      }
    }
    sparks = []; mist = [];
    S.steam([-5.0, 0.5, 41.8 + (bobPx ? 1 : 0)], 13, t, 0);
    S.steam([-7.2, -1.0, 41.5 + (bobPx ? 1 : 0)], 10, t, 2);
    S.tw(t, 6, [18.5, 7.5, 10.5]);
    S.tw(t, 28, [-5.0, 3.0, 40.0]);
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= q[2]; k++) {
        const c = k === q[2] ? q[3] : WHITE;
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
return vintage_mobile_coffee_van_iso;
},
function(){
const plaza_misting_arch_gate_iso = (() => {
  // 涼しい霧が舞う公園のミスト門 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [24, 34, 62], L = [240, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c2230"), MISTW = hx("#ffffff"), MISTB = hx("#c7eeff"), MISTD = hx("#82c8ee");

  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }

  let prims = [], drops = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.22, LY = 0.50, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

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
        s = zb; hnx = 0; hny = 0; hnz = 1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const pipe = ramp("#5db8dc", 0.50);
  const pipeDk = ramp("#3c7ea6", 0.55);
  const metal = ramp("#56667c", 0.54);
  const bolt = ramp("#a5bacd", 0.38);
  const panel = flat("#b5f0ff");
  const panelOn = flat("#ffffff");
  const brass = ramp("#e8c468", 0.45);

  function build(t) {
    // True 3D arched gate spanning along X-Y diagonal (-19, +6) to (+19, -6) for strong 3D depth!
    const feet = [[-19, 5], [19, -5]];
    for (const [fx, fy] of feet) {
      S.grp(() => {
        // Bolted anchor plate base
        S.box(fx, fy, 1.4, 5.6, 5.6, 1.4, metal);
        S.box(fx, fy, 3.8, 4.4, 4.4, 1.6, metal);
        for (const sx of [-3.6, 3.6]) for (const sy of [-3.6, 3.6]) {
          S.cyl(fx + sx, fy + sy, 2.8, 3.8, 0.9, 0.9, bolt);
        }
        // Lower vertical riser pipe
        S.cyl(fx, fy, 5.0, 17.5, 3.3, 3.3, pipe);
        S.cyl(fx, fy, 15.8, 17.6, 4.0, 4.0, metal); // flange ring
      });
    }

    // Smooth curved cylindrical arch spanned by overlapping spheres along a real 3D arch curve
    const segs = 26;
    const archR = 19.4;
    const zBase = 17.5;
    S.grp(() => {
      for (let i = 0; i <= segs; i++) {
        const a = Math.PI - (i / segs) * Math.PI;
        const ax = Math.cos(a) * archR;
        const ay = -Math.cos(a) * 5.0;
        const az = zBase + Math.sin(a) * 28.0;
        const isRing = (i === 7 || i === 21);
        const rad = isRing ? 4.1 : 3.3;
        S.ell(ax, ay, az, rad, rad, rad, isRing ? metal : (i % 2 === 0 ? pipe : pipeDk));
      }
    });

    // Top control indicator box with glowing cyan panel
    const pulse = Math.sin((t / N) * Math.PI * 4) > 0.2;
    S.grp(() => {
      S.box(0, 0, zBase + 28.2, 4.8, 4.2, 3.8, pipe, (x, y, z) => {
        if ((y > 3.6 || x > 4.1) && z > zBase + 26.2 && z < zBase + 30.2 && Math.abs(x) < 3.4 && Math.abs(y) < 3.4) {
          return pulse ? panelOn : panel;
        }
        if (z > zBase + 31.0 || z < zBase + 25.4) return metal;
        return pipe;
      });
    });

    // Tiny brass misting nozzles along inner arch curve
    for (let i = 4; i <= segs - 4; i += 4) {
      const a = Math.PI - (i / segs) * Math.PI;
      const ax = Math.cos(a) * (archR - 3.6);
      const ay = -Math.cos(a) * 4.2;
      const az = zBase + Math.sin(a) * 24.4;
      S.ell(ax, ay, az, 1.0, 1.0, 1.1, brass);
    }

    // Falling shimmering white/cyan mist droplets suspended across the 3D arch interior
    for (let k = 0; k < 28; k++) {
      const phase = ((t / N) + k * 0.137 + (k % 5) * 0.04) % 1;
      const ang = Math.PI * (0.18 + ((k * 0.37) % 0.64));
      const startX = Math.cos(ang) * (archR - 3.8);
      const startY = -Math.cos(ang) * 4.0 + Math.sin(k * 1.9 + phase * 3.1) * 2.2;
      const startZ = zBase + Math.sin(ang) * 23.8;
      const z = startZ - phase * (startZ - 1.5);
      const x = startX + Math.sin(phase * 4.0 + k) * 2.4;
      const y = startY + Math.cos(phase * 3.0 + k) * 2.0;
      const sc = scr(x, y, z);
      drops.push([sc[0], sc[1], sc[2], k % 3 === 0 ? 2 : 1, phase]);
    }
  }

  function render(t) {
    prims = []; drops = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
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
    // Render crisp mist droplets respecting Z depth behind/in front of arch legs
    for (const d of drops) {
      const x = d[0], y = d[1], z = d[2], sz = d[3], ph = d[4];
      if (x < 3 || y < 3 || x > size - 4 || y > size - 4) continue;
      if (col[y * size + x] && dep[y * size + x] > z + 1) continue;
      const mc = ph < 0.35 ? MISTW : (ph < 0.72 ? MISTB : MISTD);
      put(x, y, mc);
      if (sz === 2 && ph < 0.68) {
        put(x, y + 1, MISTB);
        if (!buf[y * size + x - 1]) put(x - 1, y, MISTD);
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
return plaza_misting_arch_gate_iso;
},
function(){
const electric_soup_blender_iso = (() => {
  // 加熱調理するスリムスープ家電 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 63, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [38, 42, 66], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#232234"), WHITE = hx("#ffffff"), MIST = hx("#f8fcff"), MISTL = hx("#a5b8cc");

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 10 >= 6) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.5);
        mist.push([x, s[1] - k]);
        if (k < h - 3) mist.push([x + 1, s[1] - k]);
      }
    }
  };

  const LX = -0.24, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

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
        s = zb; hnx = 0; hny = 0; hnz = 1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const bodyW = ramp("#f4f6fa", 0.36);
  const steel = ramp("#adb9ca", 0.48);
  const steelDk = ramp("#5b6476", 0.54);
  const handleC = ramp("#d8e0eb", 0.44);
  const ledBg = flat("#2c4160");
  const ledBlue = flat("#66d1ff");
  const ledHi = flat("#dcf7ff");
  const spoutC = ramp("#cfd9e6", 0.40);

  function build(t) {
    // Blending vibration burst twice per loop
    const vib = ((t >= 8 && t < 18) || (t >= 30 && t < 40)) ? ((t % 2 === 0) ? 0.65 : -0.65) : 0;
    const ox = vib, oy = -vib * 0.5;
    const ledBright = ((t >= 8 && t < 18) || (t >= 30 && t < 40)) || (Math.sin((t / N) * Math.PI * 4) > 0.3);

    // Base stainless steel heating pad plinth
    S.grp(() => {
      S.cyl(ox, oy, 0.5, 4.8, 13.8, 13.2, steelDk);
      S.cyl(ox, oy, 4.6, 8.8, 13.0, 12.6, steel);
    });

    // Tall sleek tapered white pitcher body with subtle lower stainless collar & front LED screen
    S.cyl(ox, oy, 8.6, 36.2, 12.4, 11.4, bodyW, (x, y, z) => {
      // Lower brushed metal band
      if (z < 12.8) return steel;
      // Vertical indicator stripe on front-right edge
      if (x > 9.0 && y > -2.5 && y < 2.5 && z > 15.0 && z < 32.0) return steel;
      // Upper control bezel facing front-left (+Y/+X seam)
      if (z > 27.6 && z < 34.4 && (x > 5.0 && y > 3.5)) {
        if (z > 29.8 && z < 32.4 && x > 6.2 && y > 5.0) return ledBright ? ledHi : ledBlue;
        return ledBg;
      }
      // Subtle lower measurement tick dots
      if (x > 7.5 && y > 5.0 && (Math.abs(z - 16) < 0.8 || Math.abs(z - 20) < 0.8 || Math.abs(z - 24) < 0.8)) {
        return steelDk;
      }
      return bodyW;
    });

    // Upper stainless collar ring
    S.cyl(ox, oy, 36.0, 38.6, 11.7, 11.7, steel);

    // Angled pouring spout on upper-left (-X, +Y) side
    S.grp(() => {
      S.box(ox - 10.6, oy + 7.2, 33.8, 3.6, 2.8, 3.6, spoutC);
      S.ell(ox - 12.8, oy + 8.6, 35.4, 2.4, 2.0, 2.8, steel);
    });

    // Ergonomic tall side handle on opposite (+X, -Y) side
    S.grp(() => {
      // Upper mount
      S.box(ox + 11.2, oy - 7.8, 31.4, 3.6, 2.4, 2.2, handleC);
      // Lower mount
      S.box(ox + 11.2, oy - 7.8, 13.6, 3.6, 2.4, 2.2, handleC);
      // Vertical grip bar
      S.cyl(ox + 14.2, oy - 10.0, 12.8, 32.2, 2.2, 2.2, steelDk);
      S.ell(ox + 14.2, oy - 10.0, 32.4, 2.3, 2.3, 2.0, handleC);
      S.ell(ox + 14.2, oy - 10.0, 12.6, 2.3, 2.3, 2.0, handleC);
    });

    // Domed insulated top lid with brushed steel ring & steam vent knob
    S.grp(() => {
      S.cyl(ox, oy, 38.4, 41.2, 11.9, 10.6, bodyW);
      S.cyl(ox, oy, 41.0, 42.6, 7.6, 6.2, steel);
      // Lid handle knob
      S.box(ox, oy, 43.8, 3.4, 3.2, 1.5, steelDk);
      // Vent cap
      S.cyl(ox - 4.2, oy + 3.0, 40.8, 42.8, 2.0, 1.6, steelDk);
    });

    // Aromatic rising steam puffs from the vent and pouring spout
    S.steam([ox - 4.2, oy + 3.0, 43.6], 11, t, 0);
    S.steam([ox - 12.6, oy + 8.6, 38.0], 9, t, 3);
    if (ledBright && t % 12 < 4) {
      const sc = scr(ox + 9.0, oy + 8.0, 31.2);
      sparks.push([sc[0], sc[1], 1, hx("#b2eeff")]);
    }
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.5) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      put(q[0], q[1], WHITE);
      put(q[0] - 1, q[1], q[3]); put(q[0] + 1, q[1], q[3]);
      put(q[0], q[1] - 1, q[3]); put(q[0], q[1] + 1, q[3]);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_soup_blender_iso;
},
function(){
const mikan_daifuku_half_iso = (() => {
  // みかん丸ごとの断面フルーツ大福 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len);
  const OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.44 : dk, D = [78, 42, 62], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#361f2e"), WHITE = hx("#ffffff");

  // Half-dome sphere cut by plane n . p <= cutD (facing toward front-top-left viewer!)
  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  const mochi = ramp("#f9f6f0", 0.32);
  const mochiShade = ramp("#e8e0dc", 0.36);
  const shiroAn = ramp("#f3e3ba", 0.35);
  const pith = ramp("#fff9ea", 0.26);
  const citrus = ramp("#ff8f1a", 0.42);
  const citrusDeep = ramp("#e66410", 0.48);
  const pulpHi = flat("#ffe17c");
  const sparkleW = flat("#ffffff");

  // Plane unit normal tilted clearly up-right-left so plump back mochi dome is unmistakably 3D!
  const PNx = 0.16, PNy = 0.92, PNz = 0.36;
  const PNl = Math.hypot(PNx, PNy, PNz);
  const nxP = PNx / PNl, nyP = PNy / PNl, nzP = PNz / PNl;
  // Tangent basis (u, v) on the cut plane
  const ux0 = -nyP, uy0 = nxP, uz0 = 0;
  const ul = Math.hypot(ux0, uy0, uz0);
  const ux = ux0 / ul, uy = uy0 / ul, uz = uz0 / ul;
  const vx = nyP * uz - nzP * uy, vy = nzP * ux - nxP * uz, vz = nxP * uy - nyP * ux;

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    const ph = (t / N) * Math.PI * 2;
    // Gentle soft squish/bounce of plump mochi
    const sq = Math.sin(ph * 2) * 0.045;
    const rx = 22.8 * (1 + sq * 0.70);
    const ry = 22.8 * (1 + sq * 0.70);
    const rz = 20.5 * (1 - sq * 1.10);
    const cutD = 0.04; // slice cleanly exposing plush dome back + bright juicy cross-section!
    const czOff = -1.5 + Math.abs(Math.sin(ph)) * 1.5;
    const gleamA = ph * 2;

    col.fill(0); dep.fill(-1e9); buf.fill(0);
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez;
    const planeDen = nxP + nyP + nzP;

    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const Z0 = -czOff;

        // Intersect ray (X0+s, Y0+s, Z0+s) with ellipsoid
        const ox = X0 * ex, oy = Y0 * ey, oz = Z0 * ez;
        const B = ox * ex + oy * ey + oz * ez;
        const C = ox * ox + oy * oy + oz * oz - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const sqD = Math.sqrt(D);
        const sFar = (-B - sqD) / A;
        const sNear = (-B + sqD) / A;

        // Clip against half-space: n . (p / r) <= cutD (we keep the BACK half so the viewer sees the cross-section!)
        const pNear = (nxP * (X0 + sNear) * ex + nyP * (Y0 + sNear) * ey + nzP * (Z0 + sNear) * ez);
        const pFar = (nxP * (X0 + sFar) * ex + nyP * (Y0 + sFar) * ey + nzP * (Z0 + sFar) * ez);
        const dn = (nxP * ex + nyP * ey + nzP * ez);

        let sHit = -1e9;
        let isCut = false;
        // Ray goes from viewer (+inf) backwards (-inf). Check which side is inside.
        // We want dot(n, p/r) <= cutD.
        const nearInside = pNear <= cutD;
        const farInside = pFar <= cutD;
        if (!nearInside && !farInside) continue;

        if (nearInside) {
          sHit = sNear;
          isCut = false;
        } else {
          // Entry point through the flat cut plane!
          const sPlane = (cutD - (nxP * X0 * ex + nyP * Y0 * ey + nzP * Z0 * ez)) / dn;
          if (sPlane < sFar || sPlane > sNear) continue;
          sHit = sPlane;
          isCut = true;
        }

        const i = y * size + x;
        const dv = X0 + Y0 + 3 * sHit;
        if (dv <= dep[i]) continue;
        dep[i] = dv;

        const wx = X0 + sHit, wy = Y0 + sHit, wz = Z0 + sHit;
        if (!isCut) {
          // Curved plush mochi exterior + subtle starch dusting
          const nx = wx * ex * ex, ny = wy * ey * ey, nz = wz * ez * ez;
          const nl = Math.hypot(nx, ny, nz) || 1;
          const l = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
          const flour = ((Math.round(wx * 2) * 7 + Math.round(wy * 2) * 13 + Math.round(wz * 2) * 5) & 31) === 0;
          col[i] = (flour ? mochiShade : mochi)[shade(l)];
          lin[i] = mochi[0];
        } else {
          // Flat cross-section: radial layers!
          const u = (wx * ux + wy * uy + wz * uz) / 21.6;
          const v = (wx * vx + wy * vy + wz * vz) / 20.0;
          const rr = Math.hypot(u, v);
          const ang = Math.atan2(v, u);
          const l = (nxP * LX + nyP * LY + nzP * LZ) / LL;

          if (rr > 0.79) {
            // Outer soft white mochi ring
            col[i] = mochi[shade(l + (rr > 0.90 ? -0.05 : 0.14))];
          } else if (rr > 0.64) {
            // Creamy pale yellow-white bean paste (shiro-an)
            col[i] = shiroAn[shade(l + (rr > 0.72 ? -0.06 : 0.08))];
          } else if (rr > 0.59) {
            // Crisp deep citrus edge ring separating orange from bean paste
            col[i] = citrusDeep[0];
          } else if (rr > 0.54) {
            // Outer white mikan pith ring
            col[i] = pith[3];
          } else if (rr < 0.09) {
            // Center fluffy white core
            col[i] = pith[4];
          } else {
            // 8 radiating juicy mikan citrus segments!
            const seg = 8;
            const wedge = Math.abs(Math.sin(ang * seg * 0.5));
            if (wedge < 0.15) {
              // Crisp white membrane spoke between segments
              col[i] = pith[rr > 0.42 ? 3 : 2];
            } else {
              // Juicy orange pulp vesicles + shimmering rotating glint
              const gleam = Math.cos(ang - gleamA) * (rr > 0.22 && rr < 0.48 ? 1 : 0);
              const pulp = ((Math.round(u * 26) * 5 + Math.round(v * 26) * 9) & 7) === 0;
              if (gleam > 0.86) col[i] = sparkleW[0];
              else if (gleam > 0.58 || (pulp && rr < 0.45)) col[i] = pulpHi[0];
              else col[i] = (rr > 0.44 ? citrusDeep : citrus)[wedge > 0.55 ? 3 : 2];
            }
          }
          lin[i] = OUT;
        }
      }
    }

    // Add tiny bottom base flat resting rim + crisp 1px silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }

    // Tiny soft ambient sparkle orbiting the juicy cut
    const st = t % 24;
    if (st < 6) {
      const spx = OX + 8, spy = OY - 8;
      put(spx, spy, WHITE);
      if (st === 2 || st === 3) {
        put(spx - 1, spy, pulpHi[0]); put(spx + 1, spy, pulpHi[0]);
        put(spx, spy - 1, pulpHi[0]); put(spx, spy + 1, pulpHi[0]);
      }
    }
    const st2 = (t + 12) % 24;
    if (st2 < 5) {
      const spx = OX - 9, spy = OY + 3;
      put(spx, spy, WHITE);
      if (st2 === 2) {
        put(spx - 1, spy, WHITE); put(spx + 1, spy, WHITE);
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
return mikan_daifuku_half_iso;
}
]);
