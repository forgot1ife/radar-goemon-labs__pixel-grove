window.pixelBatch("9131-iso",[
function(){
const ani_scottish_fold_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 62, K = 1.40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [66, 36, 44], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#2c1d24");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const dz = Math.max(0.001, z1 - z0);
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.2, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (sb < (sa > za ? sa : za)) return false;
      if (sb >= zb) {
        if (zb < (sa > za ? sa : za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  const cream = ramp("#efd0a2", 0.44);
  const stripe = ramp("#b47644", 0.48);
  const whiteW = ramp("#fff9f0", 0.30);
  const facePal = { K: hx("#26181c"), A: hx("#f0ae32"), W: hx("#fffef8"), P: hx("#f49aa8") };
  const eyeR = [
    ".KKK.",
    "KAAWK",
    "KAKAK",
    "KAAAK",
    ".KKK."
  ];
  const blinkR = ["K...K", ".KKK."];
  const noseR = ["PPP", ".K."];
  const cheekR = ["PP"];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = 0.45 * Math.sin(ph);
    const sway = 0.25 * Math.sin(ph * 2);

    // 1. Plush ringed tabby tail gently swaying at back (-y)
    S.rot(Rz(sway), [0, -10.0, 6.0], [0, 0, 0]);
    S.chain([
      [0, -10.0, 5.5],
      [-5.5, -14.5, 9.5],
      [-8.5, -16.2, 16.5],
      [-7.2, -15.5, 22.8]
    ], 2.7, 2.3, (u) => (Math.floor(u * 7) % 2 === 1 ? stripe : cream), 1.7);
    S.end();

    // 2. Round cozy Scottish Fold seated body with tabby stripes & white chest bib
    S.grp(() => {
      S.ell(0, -1.0, 11.2 + breath * 0.4, 10.6 + breath * 0.3, 11.6, 9.8, cream, (x, y, z) => {
        if (y > 4.2 && Math.abs(x) < 6.5 && z < 17.5) return whiteW;
        if (Math.sin(y * 0.65) > 0.35 && y < 3.5 && z > 6.5) return stripe;
        return cream;
      });
    }, true);

    // 3. Neatly tucked round white mitten paws side by side
    S.grp(() => {
      S.ell(-7.6, -2.5, 6.0, 4.4, 5.4, 4.6, cream, (x, y, z) => (Math.sin(y * 0.8) > 0.35 ? stripe : cream));
      S.ell(7.6, -2.5, 6.0, 4.4, 5.4, 4.6, cream, (x, y, z) => (Math.sin(y * 0.8) > 0.35 ? stripe : cream));
      S.cyl(-3.6, 6.8, 1.5, 10.2, 2.6, 3.0, cream, (x, y, z) => (z < 5.0 ? whiteW : cream));
      S.ell(-3.6, 7.8, 2.2, 2.9, 3.6, 2.1, whiteW);
      S.cyl(3.6, 6.8, 1.5, 10.2, 2.6, 3.0, cream, (x, y, z) => (z < 5.0 ? whiteW : cream));
      S.ell(3.6, 7.8, 2.2, 2.9, 3.6, 2.1, whiteW);
    }, true);

    // 4. Owl-like super round head + iconic forward-folded small ears!
    S.rot(Ry(0.06 * Math.sin(ph)), [0, 2.5, 18.0], [0, 0, breath * 0.6]);
    S.grp(() => {
      S.ell(0, 2.8, 23.6, 11.4, 10.4, 9.6, cream, (x, y, z) => {
        if (y > 8.0 && z < 23.0 && Math.abs(x) < 5.8) return whiteW;
        if (z > 28.5 && Math.abs(x) < 5.2 && Math.cos(x * 1.15) > 0.25 && y > 3.0) return stripe;
        if (Math.abs(x) > 7.2 && Math.sin(z * 0.9) > 0.35 && y > 1.0) return stripe;
        return cream;
      });
      // Soft little forward-folded ears pressed neatly down at temples
      S.ell(-8.8, 4.8, 31.2, 3.8, 3.6, 2.7, stripe);
      S.ell(8.8, 4.8, 31.2, 3.8, 3.6, 2.7, stripe);
      // Cute puffy white muzzle
      S.ell(0, 11.8, 20.8, 4.5, 2.8, 2.8, whiteW);
    }, true);

    const blink = (t === 20 || t === 21 || t === 22);
    S.stamp([-3.8, 12.6, 24.4], blink ? blinkR : eyeR, facePal, 8);
    S.stamp([4.4, 12.6, 24.4], blink ? blinkR : eyeR, facePal, 8);
    S.stamp([0, 14.2, 21.8], noseR, facePal, 8);
    S.stamp([-7.6, 11.4, 21.8], cheekR, facePal, 7);
    S.stamp([7.6, 11.4, 21.8], cheekR, facePal, 7);
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_scottish_fold_iso;
},
function(){
const ani_russian_blue_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 62, K = 1.15;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 44, 72], L = [228, 240, 255];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#222034");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const dz = Math.max(0.001, z1 - z0);
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.2, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c]); }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (sb < (sa > za ? sa : za)) return false;
      if (sb >= zb) {
        if (zb < (sa > za ? sa : za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  const silver = ramp("#8f9cb6", 0.48);
  const silverLt = ramp("#becae0", 0.36);
  const earIn = ramp("#b2a8c0", 0.42);
  const facePal = { K: hx("#1c202a"), E: hx("#26cc78"), G: hx("#96ffbe"), W: hx("#fffef8") };
  const eyeR = [
    ".KKK.",
    "KGEGK",
    "KEKEK",
    ".KKK."
  ];
  const blinkR = ["KKKK"];
  const noseR = ["KK", ".K"];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = 0.4 * Math.sin(ph);
    const sway = Math.sin(ph * 2);

    // 1. Long sleek sweeping Russian Blue tail floating gracefully upward
    S.rot(Rz(sway * 0.22), [0, -10.5, 6.0], [0, 0, 0]);
    S.chain([
      [0, -10.0, 5.5],
      [-4.8, -14.5, 11.5],
      [-7.2 + sway * 1.4, -17.0, 21.5],
      [-5.2 + sway * 2.2, -16.8, 30.8],
      [-2.5 + sway * 2.6, -15.5, 36.2]
    ], 2.1, 1.3, silver, 1.6);
    S.end();

    // 2. Slender aristocratic seated body & long neck
    S.grp(() => {
      S.ell(0, -1.8, 13.0 + breath * 0.3, 8.2, 9.8, 12.2, silver);
      S.cyl(0, 3.2, 20.0 + breath * 0.3, 29.8 + breath * 0.3, 5.8, 4.8, silverLt);
    }, true);

    // 3. Slim folded haunches & sleek straight front legs
    S.grp(() => {
      S.ell(-6.8, -3.8, 6.8, 3.8, 5.6, 5.0, silver);
      S.ell(6.8, -3.8, 6.8, 3.8, 5.6, 5.0, silver);
      S.cyl(-3.4, 5.8, 1.5, 17.5, 2.0, 2.4, silver);
      S.ell(-3.4, 6.8, 2.0, 2.3, 3.0, 1.8, silverLt);
      S.cyl(3.4, 5.8, 1.5, 17.5, 2.0, 2.4, silver);
      S.ell(3.4, 6.8, 2.0, 2.3, 3.0, 1.8, silverLt);
    }, true);

    // 4. Elegant wedge head + tall crisp pointed ears + subtle Russian smile
    S.rot(Rx(-0.04 * Math.sin(ph)), [0, 3.2, 27.5], [0, 0, breath * 0.5]);
    S.grp(() => {
      S.ell(0, 4.0, 31.8, 8.4, 8.2, 7.6, silverLt);
      S.ell(0, 10.6, 29.4, 4.0, 3.6, 3.0, silverLt);
      S.cyl(-5.8, 2.5, 36.2, 46.8, 3.4, 0.85, silver, (x, y, z) => (y > 3.2 && z > 37.5 && z < 43.2 && Math.abs(x + 5.8) < 1.3 ? earIn : silver));
      S.cyl(5.8, 2.5, 36.2, 46.8, 3.4, 0.85, silver, (x, y, z) => (y > 3.2 && z > 37.5 && z < 43.2 && Math.abs(x - 5.8) < 1.3 ? earIn : silver));
    }, true);

    const blink = (t === 14 || t === 15 || t === 38);
    S.stamp([-3.8, 11.4, 33.2], blink ? blinkR : eyeR, facePal, 8);
    S.stamp([3.8, 11.4, 33.2], blink ? blinkR : eyeR, facePal, 8);
    S.stamp([0, 13.8, 30.2], noseR, facePal, 8);
    S.end();

    // Subtle luminous emerald shimmer sparkle near eyes
    S.tw(t, 6, [10.5, 11.0, 38.0], hx("#9effc4"));
    S.tw(t, 30, [-10.0, -8.0, 40.0], hx("#d8f0ff"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    const WHITE = hx("#fffef8");
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      const put = (px0, py0, cc) => { if (px0 >= 2 && py0 >= 2 && px0 < SIZ - 2 && py0 < SIZ - 2) outBuf[py0 * SIZ + px0] = cc; };
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_russian_blue_iso;
},
function(){
const ani_lop_eared_rabbit_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 61, K = 1.42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [62, 34, 42], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#281920");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const tanFur = ramp("#ca8c5e", 0.48);
  const whiteFur = ramp("#fff9f2", 0.30);
  const earFur = ramp("#b47448", 0.48);
  const facePal = { K: hx("#22161c"), W: hx("#fffef8"), P: hx("#f28ca0") };
  const eyeR = [".KKK.", "KWKKK", "KKKKK", ".KKK."];
  const noseR = ["P.P", ".P."];
  const cheekR = ["PP"];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = 0.65 * Math.sin(ph * 2);
    const earSwing = 0.16 * Math.sin(ph * 2 - 0.5);
    const noseTwitch = (t % 8 < 2) ? 0.45 : 0;

    // 1. Puffy snow-white round cotton tail
    S.ell(0, -13.8, 7.6 + bob * 0.4, 4.6, 4.6, 4.4, whiteFur);

    // 2. Plump rounded brown-and-white torso
    S.grp(() => {
      S.ell(0, -1.5, 11.2 + bob * 0.5, 11.8, 12.6, 10.2, tanFur, (x, y, z) => {
        if (y > 4.2 && Math.abs(x) < 7.8) return whiteFur;
        if (z < 5.5) return whiteFur;
        return tanFur;
      });
    }, true);

    // 3. Cozy tucked haunches & white bunny paws
    S.grp(() => {
      S.ell(-9.0, -3.0, 5.8, 5.0, 6.2, 4.6, tanFur, (x, y, z) => (z < 3.6 ? whiteFur : tanFur));
      S.ell(9.0, -3.0, 5.8, 5.0, 6.2, 4.6, tanFur, (x, y, z) => (z < 3.6 ? whiteFur : tanFur));
      S.ell(-4.4, 7.8, 2.2, 3.0, 4.2, 2.1, whiteFur);
      S.ell(4.4, 7.8, 2.2, 3.0, 4.2, 2.1, whiteFur);
    }, true);

    // 4. Round fluffy head + white nose blaze + iconic long drooping lop ears!
    S.rot(Rx(-0.04 * Math.sin(ph * 2)), [0, 2.5, 18.0], [0, 0, bob]);
    S.grp(() => {
      S.ell(0, 2.8, 23.4, 10.6, 10.0, 9.6, whiteFur, (x, y, z) => {
        if (z > 27.2 && Math.abs(x) > 1.8) return tanFur;
        if (y < 3.8 && z > 20.5) return tanFur;
        return whiteFur;
      });
      // Soft cheek tufts
      S.ell(-8.4, 4.4, 21.0, 3.8, 3.8, 3.4, whiteFur);
      S.ell(8.4, 4.4, 21.0, 3.8, 3.8, 3.4, whiteFur);
    }, true);

    // Left long plush floppy lop ear swinging softly
    S.rot(mul(Ry(-0.22 - earSwing), Rx(0.08)), [-8.2, 2.5, 29.8], [0, 0, bob]);
    S.grp(() => {
      S.ell(-11.4, 3.2, 19.2, 3.8, 4.6, 11.4, earFur);
    }, true);

    // Right long plush floppy lop ear swinging softly out of phase
    S.rot(mul(Ry(0.22 - earSwing * 0.8), Rx(-0.05)), [8.2, 2.5, 29.8], [0, 0, bob]);
    S.grp(() => {
      S.ell(11.4, 3.2, 19.2, 3.8, 4.6, 11.4, earFur);
    }, true);

    S.rot(Rx(-0.04 * Math.sin(ph * 2)), [0, 2.5, 18.0], [0, 0, bob]);
    S.stamp([-4.4, 12.2, 24.4], eyeR, facePal, 8);
    S.stamp([4.4, 12.2, 24.4], eyeR, facePal, 8);
    S.stamp([0, 13.0, 21.8 + noseTwitch], noseR, facePal, 8);
    S.stamp([-7.2, 11.2, 21.4], cheekR, facePal, 7);
    S.stamp([7.2, 11.2, 21.4], cheekR, facePal, 7);
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_lop_eared_rabbit_iso;
},
function(){
const ani_djungarian_hamster_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 60, K = 1.48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk, D = [46, 40, 62], L = [255, 252, 248];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#241c2c");

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  const grayFur = ramp("#a4a8bc", 0.44);
  const stripeD = ramp("#4a485a", 0.50);
  const whiteFur = ramp("#fcfaf6", 0.28);
  const pinkP = ramp("#f4a2b4", 0.34);
  const seedD = ramp("#3a3038", 0.48);
  const seedW = ramp("#dedad2", 0.26);
  const facePal = { K: hx("#1e1624"), W: hx("#fffef8"), P: hx("#ff9cb2") };
  const eyeR = [".KK.", "KWKK", "KKKK"];
  const noseR = ["PP"];
  const cheekR = ["PP", "PP"];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const nibble = Math.sin(ph * 8);
    const cheekPuff = 0.55 * Math.sin(ph * 8 + 1.2);
    const bob = 0.35 * Math.sin(ph * 2);

    // 1. Tiny cute stubby white hamster tail in back (-y)
    S.ell(0, -11.8, 5.2, 2.2, 2.2, 2.0, whiteFur);

    // 2. Plump egg-shaped dwarf hamster body with pearl-gray back, snow-white belly & iconic dark dorsal stripe!
    S.grp(() => {
      S.ell(0, 0, 14.2 + bob, 11.4, 11.2, 13.8, grayFur, (x, y, z) => {
        // Distinct dark dorsal stripe down the spine from crown to tail
        if (Math.abs(x) < 2.2 && y < 5.5 && z > 8.5) return stripeD;
        // Creamy snow-white underside, front belly & rounded face
        if (y > 3.2 && z < 23.0) return whiteFur;
        if (z < 7.0) return whiteFur;
        return grayFur;
      });
      // Adorable plump stuffed cheeks
      S.ell(-7.6 - cheekPuff * 0.4, 6.2, 19.2 + bob, 4.8 + cheekPuff * 0.5, 4.4, 4.0, whiteFur);
      S.ell(7.6 + cheekPuff * 0.4, 6.2, 19.2 + bob, 4.8 + cheekPuff * 0.5, 4.4, 4.0, whiteFur);
      // Tiny round pink-lined ears perched atop crown
      S.ell(-6.8, -0.5, 27.6 + bob, 3.0, 2.2, 3.0, grayFur, (x, y, z) => (y > 0.2 ? pinkP : grayFur));
      S.ell(6.8, -0.5, 27.6 + bob, 3.0, 2.2, 3.0, grayFur, (x, y, z) => (y > 0.2 ? pinkP : grayFur));
    }, true);

    // 3. Tiny pink hind feet resting below round belly
    S.grp(() => {
      S.ell(-5.0, 5.0, 1.8, 2.8, 3.6, 1.6, pinkP);
      S.ell(5.0, 5.0, 1.8, 2.8, 3.6, 1.6, pinkP);
    }, true);

    // 4. Striped teardrop sunflower seed held tightly in front paws, bobbing as it nibbles!
    const sz = 14.2 + bob + nibble * 0.85;
    S.grp(() => {
      S.ell(0, 12.2, sz, 2.6, 1.8, 4.6, seedD, (x, y, z) => {
        if (Math.abs(x) < 0.7 || Math.abs(Math.abs(x) - 1.9) < 0.35) return seedW;
        return seedD;
      });
    }, true);
    S.grp(() => {
      S.ell(-3.4, 11.4, sz - 0.5, 1.8, 1.9, 1.6, pinkP);
      S.ell(3.4, 11.4, sz - 0.5, 1.8, 1.9, 1.6, pinkP);
    }, true);

    // 5. Bulging glossy bead eyes, rosy cheeks & tiny twitching pink nose
    S.stamp([-5.0, 10.6, 22.8 + bob], eyeR, facePal, 8);
    S.stamp([5.0, 10.6, 22.8 + bob], eyeR, facePal, 8);
    S.stamp([0, 12.2, 19.6 + bob], noseR, facePal, 8);
    S.stamp([-8.2, 9.6, 19.4 + bob], cheekR, facePal, 7);
    S.stamp([8.2, 9.6, 19.4 + bob], cheekR, facePal, 7);
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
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

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_djungarian_hamster_iso;
},
function(){
const ani_lovebird_green_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 57, K = 1.28;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [38, 28, 48], L = [255, 252, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#221b28");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const dz = Math.max(0.001, z1 - z0);
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.2, Math.min(r0, r1) * 0.75), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (sb < (sa > za ? sa : za)) return false;
      if (sb >= zb) {
        if (zb < (sa > za ? sa : za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  const limeG = ramp("#66d436", 0.48);
  const wingG = ramp("#44ab24", 0.48);
  const redF = ramp("#f4483e", 0.44);
  const peachT = ramp("#ff886a", 0.36);
  const blueT = ramp("#2c70de", 0.46);
  const beakR = ramp("#f8c8a0", 0.34);
  const barkR = ramp("#7a5232", 0.50);
  const leafG = ramp("#56b834", 0.44);
  const toeR = ramp("#7e8ca2", 0.42);
  const facePal = { K: hx("#1c1622"), W: hx("#fffef8") };
  const eyeR = [".WWW.", "WKKKW", "WKWWW", "WKKKW", ".WWW."];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph * 4) * 0.28;
    const headTilt = 0.22 * Math.sin(ph);
    const tailFlick = 0.16 * Math.sin(ph * 2);

    // 1. Textured natural wood perch twig running diagonally + tiny leaf sprout
    S.chain([
      [-18.0, 2.0, 4.0],
      [-6.0, 0.5, 4.8],
      [6.0, -1.0, 5.2],
      [18.0, -2.5, 4.2]
    ], 2.2, 1.8, barkR, 1.6);
    S.ell(14.5, -2.0, 7.6, 2.8, 1.6, 1.3, leafG);

    // 2. Cute gripping gray-blue bird toes wrapped tightly around perch
    S.grp(() => {
      S.ell(-3.2, 1.5, 6.8, 1.5, 2.4, 1.4, toeR);
      S.ell(3.2, 0.5, 6.8, 1.5, 2.4, 1.4, toeR);
    }, true);

    // 3. Vibrant cobalt-blue rump & tail feathers peeking back (-y)
    S.rot(Rx(tailFlick), [0, -6.5, 11.5], [0, 0, 0]);
    S.grp(() => {
      S.ell(0, -11.5, 10.2, 4.2, 6.4, 3.2, blueT);
      S.ell(-1.6, -13.0, 8.2, 2.4, 5.0, 2.0, blueT);
      S.ell(1.6, -13.0, 8.2, 2.4, 5.0, 2.0, blueT);
    }, true);
    S.end();

    // 4. Plump round lime-green lovebird torso blending into peach-red throat
    S.grp(() => {
      S.ell(0, 0, 15.8, 8.6, 9.2, 9.8, limeG, (x, y, z) => {
        if (y > 4.6 && z > 18.8) return peachT;
        if (y < -4.2 && z < 14.5) return blueT;
        return limeG;
      });
    }, true);

    // 5. Left & right fluttering emerald wings
    S.rot(mul(Ry(-0.18 - Math.abs(flap)), Rx(flap * 0.4)), [-7.6, -1.0, 19.5], [0, 0, 0]);
    S.grp(() => {
      S.ell(-9.6, -2.5, 15.2, 2.6, 7.6, 5.4, wingG);
    }, true);
    S.rot(mul(Ry(0.18 + Math.abs(flap)), Rx(flap * 0.4)), [7.6, -1.0, 19.5], [0, 0, 0]);
    S.grp(() => {
      S.ell(9.6, -2.5, 15.2, 2.6, 7.6, 5.4, wingG);
    }, true);
    S.end();

    // 6. Vivid coral-red lovebird head + pale peach hooked beak + crisp white eye-ring
    S.rot(mul(Ry(headTilt), Rx(-0.06 * Math.cos(ph * 2))), [0, 1.8, 22.5], [0, 0, 0]);
    S.grp(() => {
      S.ell(0, 2.4, 27.6, 7.8, 7.8, 7.4, redF, (x, y, z) => {
        if (y < -1.5 && z < 26.8) return limeG;
        if (y > 3.5 && z < 24.5) return peachT;
        return redF;
      });
      // Hooked peach-ivory parrot beak
      S.cyl(0, 10.6, 25.0, 28.4, 2.8, 0.85, beakR);
      S.ell(0, 11.9, 25.3, 2.0, 2.8, 2.2, beakR);
    }, true);

    S.stamp([-3.8, 9.0, 28.8], eyeR, facePal, 8);
    S.stamp([4.4, 9.0, 28.8], eyeR, facePal, 8);
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_lovebird_green_iso;
},
function(){
const ani_moon_jellyfish_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const gcol = new Uint32Array(len), gdep = new Float32Array(len), galpha = new Float32Array(len);
  const OX = 40, OY = 40, K = 1.15;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function mixU(u1, u2, k) {
    const r1 = u1 & 255, g1 = (u1 >> 8) & 255, b1 = (u1 >> 16) & 255;
    const r2 = u2 & 255, g2 = (u2 >> 8) & 255, b2 = (u2 >> 16) & 255;
    return (0xff000000 | (Math.round(b1 + (b2 - b1) * k) << 16) | (Math.round(g1 + (g2 - g1) * k) << 8) | Math.round(r1 + (r2 - r1) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [44, 52, 118], L = [242, 254, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#1e2850"), WHITE = hx("#f8ffff");
  const B_HI = hx("#f0fcff"), B_LT = hx("#a8e4ff"), B_MD = hx("#6cc0f2"), B_DK = hx("#4084cc");

  let prims = [], bellPrims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function push(list, o) {
    o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    list.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, glass) {
      push(glass ? bellPrims : prims, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.3, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    bubble(p, r) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hitEll(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  const gonadR = ramp("#e884dc", 0.36);
  const gonadRim = ramp("#ffb8f4", 0.24);
  const armR = ramp("#9ad8f8", 0.42);
  const armL = ramp("#d0f2ff", 0.30);
  const tentR = ramp("#70b6ee", 0.44);
  const rimR = ramp("#b4ecff", 0.32);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2);
    const lift = 2.6 * Math.cos(ph * 2 - 0.5);
    const rBell = 16.4 - pulse * 2.2;
    const hBell = 11.4 + pulse * 1.6;
    const bz = 11.5 + lift;

    // 1. Graceful trailing translucent oral arms (4 wavy ribbons)
    const armAngles = [0.6, 2.1, 3.7, 5.2];
    for (let a = 0; a < 4; a++) {
      const ang = armAngles[a], bx = Math.cos(ang) * 4.5, by = Math.sin(ang) * 4.5;
      const pts = [];
      for (let j = 0; j < 4; j++) {
        const z = bz - 3.5 - j * 7.8;
        const sw = Math.sin(ph * 2 - j * 0.9 + a * 1.4) * (1.5 + j * 0.7);
        pts.push([bx + sw * 0.8, by + sw * 0.5, z]);
      }
      S.chain(pts, 2.4, 0.95, (u) => (u < 0.45 ? armL : armR), 2.2);
    }

    // 2. Delicate outer silk tentacles hanging off scalloped bell margin
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 + 0.3;
      const bx = Math.cos(ang) * (rBell - 1.2), by = Math.sin(ang) * (rBell - 1.2);
      const pts = [];
      for (let j = 0; j < 3; j++) {
        const z = bz - 2.0 - j * 8.6;
        const sw = Math.sin(ph * 2 - j * 1.1 + k * 1.1) * (1.4 + j * 1.0);
        pts.push([bx + sw, by + sw * 0.4, z]);
      }
      S.chain(pts, 1.05, 0.75, tentR, 2.6);
    }

    // 3. Glowing iconic 4-leaf clover lavender-pink gonads suspended INSIDE the translucent bell!
    S.grp(() => {
      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * Math.PI * 2 + Math.PI / 4;
        const gx = Math.cos(ang) * 4.4 * (1 - pulse * 0.08);
        const gy = Math.sin(ang) * 4.4 * (1 - pulse * 0.08);
        S.ell(gx, gy, bz + 4.4, 3.8, 3.8, 2.1, gonadR, (x, y, z) => {
          const d = Math.hypot(x - gx, y - gy);
          return d < 1.6 ? gonadRim : gonadR;
        });
      }
    }, true);

    // 4. Translucent glowing umbrella bell (2-pass raycasted!)
    S.ell(0, 0, bz + 2.0, rBell, rBell, hBell, rimR, null, true);

    // 5. Three tiny rising crystal aqua bubbles around the jellyfish
    const b1 = ((t / N) * 28) % 28;
    const b2 = (((t + 16) / N) * 32) % 32;
    const b3 = (((t + 32) / N) * 26) % 26;
    S.bubble([-18.5, 4.0, -10.0 + b1], 2);
    S.bubble([18.5, -2.0, -12.0 + b2], 2);
    S.bubble([9.0, 12.0, -14.0 + b3], 1);
  }

  function render(t) {
    prims = []; bellPrims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    gcol.fill(0); gdep.fill(-1e9); galpha.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hitEll(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    // Translucent bell pass (cut softly below bell base so skirt opens gracefully!)
    for (const p of bellPrims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const zCut = p.c[2] - 0.8;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hitEll(p, X0, Y0)) continue;
        if (hlz < zCut) continue;
        const dv = X0 + Y0 + 3 * hs;
        const ndv = Math.abs(hnx + hny + hnz) / 1.732;
        const skirt = hlz < zCut + 2.2;
        const uLeft = (hlx - hly) / p.e[0];
        const shine = (hlz > p.c[2] + 3.0 && uLeft > -0.7 && uLeft < -0.15 && hnz > 0.45);
        gdep[i] = dv;
        if (shine) {
          gcol[i] = B_HI; galpha[i] = 0.88;
        } else if (skirt || ndv < 0.34) {
          gcol[i] = (uLeft < 0.1) ? B_LT : B_DK;
          galpha[i] = col[i] ? 0.58 : 1.0;
        } else if (!col[i]) {
          gcol[i] = (hnz > 0.45 ? B_LT : B_MD);
          galpha[i] = 1.0;
        } else {
          gcol[i] = B_LT;
          galpha[i] = 0.24;
        }
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      if (gcol[i]) c = c ? mixU(c, gcol[i], galpha[i]) : gcol[i];
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }

    // Crisp floating bubbles
    const put = (px0, py0, cc) => { if (px0 >= 3 && py0 >= 3 && px0 < SIZ - 3 && py0 < SIZ - 3) outBuf[py0 * SIZ + px0] = cc; };
    for (const [bx, by, r] of sparks) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 0.35 && d >= r - 0.65) put(bx + dx, by + dy, OUT);
        else if (d < r - 0.65) put(bx + dx, by + dy, B_LT);
      }
      put(bx - (r > 1 ? 1 : 0), by - (r > 1 ? 1 : 0), WHITE);
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_moon_jellyfish_iso;
},
function(){
const ani_spiny_lobster_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 48, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [52, 16, 26], L = [255, 224, 178];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#28121a");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.5, Math.min(r0, r1) * 0.9), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hitEll(p, X0, Y0) {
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
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const shellR = ramp("#d63a1e", 0.54);
  const shellDk = ramp("#9a2014", 0.52);
  const goldAcc = ramp("#f6c470", 0.36);
  const legR = ramp("#e85826", 0.48);
  const eyePal = { K: hx("#181018"), W: hx("#fff8f0") };

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const antW = Math.sin(ph * 2);
    const tailF = 0.20 * Math.sin(ph * 2 - 0.5);

    // 1. Regal broad vermilion carapace facing +y (down-left)
    S.grp(() => {
      S.ell(0, 7.0, 5.2, 7.6, 10.2, 6.2, shellR, (x, y, z) => {
        if (Math.abs(x) < 1.1 && z > 8.8 && Math.sin(y * 1.1) > 0.4) return goldAcc;
        if (z > 6.5 && z < 8.5 && Math.abs(Math.sin(y * 0.9)) > 0.72 && Math.abs(x) > 4.2) return goldAcc;
        return shellR;
      });
      // Bold frontal spiny horns beside eyes
      S.ell(-4.5, 16.5, 9.2, 1.8, 3.2, 1.5, goldAcc);
      S.ell(4.5, 16.5, 9.2, 1.8, 3.2, 1.5, goldAcc);
    }, true);

    // 2. Five overlapping arched abdominal tail plates curving toward -y
    S.grp(() => {
      for (let k = 0; k < 5; k++) {
        const y = -2.0 - k * 4.4;
        const z = 5.4 - k * 0.65;
        const w = 6.8 - k * 0.65;
        S.ell(0, y, z, w, 3.6, 4.8 - k * 0.35, k % 2 === 0 ? shellR : shellDk, (px0, py0, pz0) => (py0 < y - 1.5 && pz0 > z - 1.0 ? goldAcc : (k % 2 === 0 ? shellR : shellDk)));
      }
    }, true);

    // 3. Flared 5-blade fan tail flexing rhythmically!
    S.rot(Rx(tailF), [0, -21.0, 2.2], [0, 0, 0]);
    S.grp(() => {
      S.ell(0, -26.5, 1.4, 3.2, 5.2, 1.2, shellR, (x, y, z) => (y < -29.2 ? goldAcc : shellR));
      S.ell(-5.0, -25.2, 1.0, 2.8, 4.6, 1.1, shellDk);
      S.ell(5.0, -25.2, 1.0, 2.8, 4.6, 1.1, shellDk);
    }, true);
    S.end();

    // 4. Four pairs of jointed crimson-amber walking legs tucked under thorax
    const ls = 0.8 * Math.sin(ph * 4);
    for (let k = 0; k < 4; k++) {
      const ly = 11.0 - k * 5.0;
      const dx = k % 2 === 0 ? ls : -ls;
      S.chain([[-6.5, ly, 3.2], [-12.5, ly + dx, 1.2], [-15.2, ly + dx + 1.5, -4.5]], 1.45, 0.95, legR, 3.8);
      S.chain([[6.5, ly, 3.2], [12.5, ly - dx, 1.2], [15.2, ly - dx + 1.5, -4.5]], 1.45, 0.95, legR, 3.8);
    }

    // 5. Two clearly separated sweeping spiny lobster whip antennae arching cleanly above carapace!
    S.chain([
      [-3.5, 16.0, 8.2],
      [-12.0 + antW * 1.4, 15.0, 17.5],
      [-18.0 + antW * 2.2, 2.0, 22.0],
      [-18.5 + antW * 2.6, -12.0, 20.0 + antW * 1.2]
    ], 1.65, 0.8, (u) => (u > 0.35 && u < 0.72 ? goldAcc : legR), 4.0);

    S.chain([
      [3.5, 16.0, 8.2],
      [9.5 - antW * 1.2, 18.0, 20.0],
      [14.5 - antW * 2.0, 10.0, 29.0],
      [16.0 - antW * 2.4, -3.5, 34.5 - antW * 1.2]
    ], 1.65, 0.8, (u) => (u > 0.35 && u < 0.72 ? goldAcc : legR), 4.0);

    // Glossy black stalked eyes
    S.stamp([-4.2, 15.6, 8.2], ["KK", "KW"], eyePal, 8);
    S.stamp([4.2, 15.6, 8.2], ["KK", "KW"], eyePal, 8);
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hitEll(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_spiny_lobster_iso;
},
function(){
const ani_rainbow_trout_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 40, K = 1.24;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk, D = [36, 48, 72], L = [244, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#1e2438"), WHITE = hx("#f8ffff"), BUB = hx("#b4e6ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], stamps = [], bubbles = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push([0, a, b, d]);
    }
    return out;
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    finX(x0, x1, pts, mat, pat) {
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      push(0, { pl: polyPlanes(pts).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]).flat(), c, r, mat, pat });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    bubble(p, r) { const s = scr(p[0], p[1], p[2]); bubbles.push([s[0], s[1], r]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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

  const backB = ramp("#56829e", 0.48);
  const silver = ramp("#dde8f2", 0.34);
  const bellyW = ramp("#f8fcff", 0.24);
  const rainbow = ramp("#f066a2", 0.34);
  const rainbowHi = ramp("#ff9ed0", 0.22);
  const spotD = ramp("#2c3444", 0.44);
  const finR = ramp("#8cb2c6", 0.44);
  const gillR = ramp("#3c5e74", 0.44);
  const eyePal = { K: hx("#1c1826"), G: hx("#f8e06c"), W: hx("#fffef8") };
  const eyeR = [".GG.", "GKKG", "KWKG", ".GG."];

  function troutPat(x, y, z) {
    // Crisp black speckles along upper dorsal back & upper flank
    if (z > 2.2 && ((Math.round(y * 1.4) + Math.round(z * 1.9) * 5) % 13 === 0)) return spotD;
    // Gill cover arch near front (+y)
    if (y > 6.6 && y < 7.6 && z > -4.0 && z < 4.5 && Math.abs(x) > 2.5) return gillR;
    // Vibrant rose-magenta rainbow lateral band sweeping smoothly along flank!
    const bandZ = -0.3 + Math.sin(y * 0.12) * 0.7;
    if (y < 7.0 && y > -15.0 && Math.abs(z - bandZ) < 1.9) {
      return Math.abs(z - bandZ) < 0.75 ? rainbowHi : rainbow;
    }
    if (z > 2.2) return backB;
    if (z < -3.0) return bellyW;
    return silver;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const swim = Math.sin(ph * 2);
    const bob = 1.6 * Math.sin(ph);

    // 1. Streamlined Rainbow Trout facing +x (broad left flank facing camera along +y!)
    // Actually align fish spine along Y (head at +y, tail at -y) so flank faces +x (right-shaded)
    // Better: align fish spine along X (head at +x down-right, broad sunlit flank facing +y camera-left!)
    // Wait: keep Y-axis or X-axis — X-axis shows the ENTIRE gleaming sunlit rainbow side!
    S.rot(Rz(0.06 * swim), [0, 0, bob], [0, 0, bob]);
    S.grp(() => {
      // Main fusiform trout body aligned along X -> swap troutPat mapping!
      S.ell(0, 0, 0, 17.5, 5.2, 7.6, silver, (x, y, z) => {
        if (z > 2.2 && ((Math.round(x * 1.1) + Math.round(z * 1.6) * 5) % 11 === 0)) return spotD;
        if (x > 6.4 && x < 7.4 && z > -4.0 && z < 4.0) return gillR;
        const bandZ = -0.2 + Math.sin(x * 0.12) * 0.7;
        if (x < 6.8 && x > -15.8 && Math.abs(z - bandZ) < 1.95) {
          return Math.abs(z - bandZ) < 0.75 ? rainbowHi : rainbow;
        }
        if (z > 2.0) return backB;
        if (z < -3.0) return bellyW;
        return silver;
      });
    }, true);

    // Dorsal fin (speckled) & tiny rear adipose fin on top (+z)
    S.grp(() => {
      S.finX(-2.5, 4.5, [[0, 6.2], [5.5, 11.4], [-3.8, 12.2]], finR, (x, y, z) => (((Math.round(x) + Math.round(z) * 3) % 7 === 0) ? spotD : finR));
    }, true);
    // Swapping axes cleanly for finX -> dorsal fin needs Y thickness! Use fin along Y with thin ell!
    S.end();

    // Actually let's use crisp flat ellipsoids angled cleanly for dorsal, pectoral, pelvic & forked tail!
    S.rot(Rz(0.06 * swim), [0, 0, bob], [0, 0, bob]);
    prims.length = 1; // replace finX cleanly with Y-aligned fins!
    S.grp(() => {
      S.ell(0.5, 0, 8.6, 5.2, 1.0, 3.8, finR, (x, y, z) => (((Math.round(x) + Math.round(z) * 3) % 6 === 0) ? spotD : finR));
      S.ell(-9.5, 0, 5.8, 2.0, 0.85, 2.1, finR);
      S.ell(-4.5, 0, -6.8, 3.2, 0.85, 2.8, finR);
      // Fluttering pectoral fin on near sunlit flank (+y)
      S.rot(Rx(0.28 * Math.sin(ph * 4)), [6.5, 4.6, -2.5], [0, 0, bob]);
      S.ell(5.5, 6.2, -3.2, 4.2, 2.2, 1.3, rainbowHi);
    }, true);

    // Articulated swaying forked rainbow caudal tail fin (-x)
    S.rot(Rz(0.32 * swim), [-15.2, 0, 0], [0, 0, bob]);
    S.grp(() => {
      S.ell(-16.2, 0, 0, 4.8, 2.4, 3.8, silver, (x, y, z) => (Math.abs(z) < 1.3 ? rainbow : (z > 1.2 ? backB : silver)));
      S.ell(-20.8, 0, 3.8, 4.2, 1.0, 3.2, finR, (x, y, z) => (((Math.round(x) + Math.round(z)) % 5 === 0) ? spotD : finR));
      S.ell(-20.8, 0, -3.8, 4.2, 1.0, 3.2, finR, (x, y, z) => (((Math.round(x) + Math.round(z)) % 5 === 0) ? spotD : finR));
    }, true);

    // Trout eye & bright snout glint anchored to head transform
    S.rot(Rz(0.06 * swim), [0, 0, bob], [0, 0, bob]);
    S.stamp([11.8, 4.8, 1.4], eyeR, eyePal, 8);
    S.end();

    // Crisp rising river bubbles
    const u1 = ((t / N) * 26) % 26;
    const u2 = (((t + 16) / N) * 28) % 28;
    const u3 = (((t + 32) / N) * 24) % 24;
    S.bubble([18.0, 3.0, -8.0 + u1], 2);
    S.bubble([-8.0, 6.0, -4.0 + u2], 2);
    S.bubble([4.0, -8.0, 2.0 + u3], 1);
  }

  function render(t) {
    prims = []; stamps = []; bubbles = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    const put = (px0, py0, cc) => { if (px0 >= 3 && py0 >= 3 && px0 < SIZ - 3 && py0 < SIZ - 3) outBuf[py0 * SIZ + px0] = cc; };
    for (const [bx, by, r] of bubbles) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 0.35 && d >= r - 0.65) put(bx + dx, by + dy, OUT);
        else if (d < r - 0.65) put(bx + dx, by + dy, BUB);
      }
      put(bx - (r > 1 ? 1 : 0), by - (r > 1 ? 1 : 0), WHITE);
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_rainbow_trout_iso;
},
function(){
const ani_cabbage_butterfly_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.44 : dk, D = [62, 66, 98], L = [255, 255, 250];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#262438"), WHITE = hx("#fffdf8");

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
  function push(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.2, Math.min(r0, r1) * 0.9), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c]); }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hitEll(p, X0, Y0) {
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
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const wingW = ramp("#fffef8", 0.24);
  const wingCream = ramp("#eef2e4", 0.26);
  const wingSpot = ramp("#2e2c3e", 0.44);
  const wingVein = ramp("#d8dde8", 0.22);
  const bodyG = ramp("#4a4e62", 0.50);
  const bodyLt = ramp("#6c7288", 0.42);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Two smooth graceful fluttering wingbeats per 48f loop
    const flap = 0.14 + 0.38 * Math.sin(ph * 2);
    const hoverZ = -2.2 * Math.sin(ph * 2 - 0.5);
    // Diagonal orientation so both white wings spread boldly toward the viewer
    const bodyRz = 0.55;

    // 1. Slender charcoal-gray segmented butterfly body hovering diagonally toward viewer
    S.rot(mul(Rz(bodyRz), Rx(0.08 * Math.cos(ph * 2))), [0, 0, 0], [0, 0, hoverZ]);
    S.grp(() => {
      S.ell(0, 9.2, 2.0, 2.4, 2.4, 2.4, bodyG);
      S.ell(0, 3.0, 1.0, 2.8, 4.8, 2.6, bodyLt);
      S.ell(0, -5.8, -0.6, 2.0, 6.2, 2.0, bodyG, (x, y, z) => (Math.sin(y * 1.4) > 0.55 ? bodyLt : bodyG));
    }, true);

    // Slender clubbed antennae curving forward & upward
    S.chain([[1.2, 11.2, 3.2], [3.5, 16.0, 6.8], [4.8, 19.2, 8.6]], 0.75, 1.15, bodyG, 2.4);
    S.chain([[-1.2, 11.2, 3.2], [-3.5, 16.0, 6.8], [-4.8, 19.2, 8.6]], 0.75, 1.15, bodyG, 2.4);
    S.end();

    // 2. Four articulated TRUE 3D hinged wings pivoting smoothly around thorax!
    for (const side of [-1, 1]) {
      S.rot(mul(Rz(bodyRz), mul(Ry(side * flap), Rx(0.08 * Math.cos(ph * 2)))), [side * 2.0, 2.5, 1.5], [0, 0, hoverZ]);
      S.grp(() => {
        // Broad rounded forewing with charcoal apical tip + two iconic black dots!
        S.ell(side * 12.2, 5.5, 1.6, 11.2, 8.8, 0.9, wingW, (x, y, z) => {
          const ax = side * x;
          // Crisp black wingtip patch on outer front corner
          if (ax > 16.8 && y > 6.5) return wingSpot;
          // Iconic two round black cabbage-white spots!
          if (Math.hypot(ax - 12.4, y - 5.2) < 2.2) return wingSpot;
          if (Math.hypot(ax - 10.6, y - 0.8) < 1.9) return wingSpot;
          // Delicate wing base shading & subtle radiating veins
          if (ax < 6.0) return wingCream;
          if (Math.abs((y - 2.5) * 0.65 - (ax - 2.0) * 0.12) < 0.35 && ax < 18.0) return wingVein;
          return wingW;
        });
        // Rounded overlapping hindwing with tiny subtle dark costal spot
        S.ell(side * 9.8, -5.2, 0.9, 8.8, 8.0, 0.85, wingW, (x, y, z) => {
          const ax = side * x;
          if (Math.hypot(ax - 12.2, y + 1.8) < 1.55) return wingSpot;
          if (ax < 5.5) return wingCream;
          return wingW;
        });
      }, true);
    }
    S.end();

    // Playful tiny golden pollen sparkles floating gently around the fluttering wings
    S.tw(t, 4, [18.0, 12.0, 10.0], hx("#ffe882"));
    S.tw(t, 28, [-18.0, -6.0, 8.0], hx("#ffe882"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hitEll(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    const put = (px0, py0, cc) => { if (px0 >= 3 && py0 >= 3 && px0 < SIZ - 3 && py0 < SIZ - 3) outBuf[py0 * SIZ + px0] = cc; };
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_cabbage_butterfly_iso;
},
function(){
const ani_sawtooth_stag_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 46, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [40, 14, 20], L = [255, 202, 160];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#220e16");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.4, Math.min(r0, r1) * 0.85), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hitEll(p, X0, Y0) {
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
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const elytraR = ramp("#a0381e", 0.56);
  const seamDk = ramp("#3a120e", 0.50);
  const pronR = ramp("#802818", 0.56);
  const jawR = ramp("#681e14", 0.54);
  const legR = ramp("#4a1a18", 0.50);
  const sheen = ramp("#ffaa76", 0.24);
  const eyePal = { K: hx("#180c12"), W: hx("#ffe4cc") };

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Commanding sawtooth mandible squeeze-open-snap cycle twice per 48f
    const jaw = 0.24 + 0.28 * (0.5 - 0.5 * Math.cos(ph * 2));
    const sway = 0.04 * Math.sin(ph);
    const sheenU = Math.sin(ph) * 5.0;

    // 1. Glossy domed reddish-mahogany split elytra (wing covers)
    S.rot(Ry(sway), [0, -2.0, 2.0], [0, 0, 0]);
    S.grp(() => {
      S.ell(0, -10.5, 4.2, 8.6, 11.4, 5.8, elytraR, (x, y, z) => {
        if (Math.abs(x) < 0.7 && z > 5.0) return seamDk;
        // Glossy moving lacquer highlight ribbon across curved elytra!
        if (z > 6.6 && Math.abs((x + y * 0.3) - (-2.5 + sheenU * 0.6)) < 1.35) return sheen;
        return elytraR;
      });
    }, true);

    // 2. Sculpted broad pronotum (thorax shield) & armored head plate
    S.grp(() => {
      S.ell(0, 2.2, 4.8, 9.2, 5.4, 4.8, pronR, (x, y, z) => (z > 8.6 && x < -1.5 ? sheen : pronR));
      S.ell(0, 8.8, 4.2, 7.0, 4.0, 3.6, jawR);
    }, true);

    // 3. Six articulated angular beetle legs planted left & right
    const legSpecs = [
      [3.5, 1.0, 10.5, 5.5, 14.5, 8.5],
      [-2.0, 1.2, 13.5, 0.5, 16.5, -2.5],
      [-9.5, 1.5, 13.8, -8.5, 16.2, -14.5]
    ];
    for (const side of [-1, 1]) {
      for (const [y0, z0, x1, y1, x2, y2] of legSpecs) {
        S.chain([
          [side * 7.2, y0, z0],
          [side * x1, y1, 2.6],
          [side * x2, y2, -4.2]
        ], 1.35, 0.85, legR, 3.4);
      }
    }

    // 4. Tiny elbowed beetle antennae
    S.chain([[-6.5, 10.0, 4.0], [-10.8, 12.2, 5.0], [-11.5, 15.8, 4.8]], 0.75, 0.7, legR, 2.6);
    S.chain([[6.5, 10.0, 4.0], [10.8, 12.2, 5.0], [11.5, 15.8, 4.8]], 0.75, 0.7, legR, 2.6);

    // 5. Massive iconic S-curved buffalo-horn sawtooth mandibles framing an open heroic crescent!
    for (const side of [-1, 1]) {
      S.rot(mul(Ry(sway), Rz(side * jaw)), [side * 5.0, 11.4, 4.8], [0, 0, 0]);
      S.chain([
        [side * 5.0, 11.4, 4.8],
        [side * 12.2, 17.0, 6.2],
        [side * 11.4, 23.6, 8.0],
        [side * 6.0, 27.4, 9.0],
        [side * 2.2, 28.0, 8.6]
      ], 1.95, 0.95, jawR, 2.8);
      // Signature sharp inner saw-teeth along mandible arc
      S.grp(() => {
        S.ell(side * 9.0, 18.8, 6.8, 1.35, 1.0, 1.0, jawR);
        S.ell(side * 8.4, 22.8, 8.0, 1.25, 0.95, 0.95, jawR);
        S.ell(side * 5.2, 25.6, 8.7, 1.15, 0.9, 0.9, jawR);
      });
    }

    S.rot(Ry(sway), [0, -2.0, 2.0], [0, 0, 0]);
    S.stamp([-6.6, 9.8, 5.0], ["KK", "KW"], eyePal, 8);
    S.stamp([6.6, 9.8, 5.0], ["KK", "KW"], eyePal, 8);
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hitEll(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_sawtooth_stag_iso;
}
]);
