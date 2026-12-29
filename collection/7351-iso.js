window.pixelBatch("7351-iso",[
function(){
const circular_bar_cart_brass_iso = (() => {
  // 二段ガラスの真鍮丸型ワゴン　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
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
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff3b0")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 2, 1, 0][t], c); }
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
      if (Math.abs(dz) < 1e-8) {
        if (oz < q[2] || oz > q[3]) return false;
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-8) return false;
        s = (-B + Math.sqrt(D)) / A;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      } else {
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
  const brass = ramp("#d9a441", 0.56);
  const brassHi = ramp("#f4cf6a", 0.44);
  const brassDk = ramp("#9a6922", 0.62);
  const glass = ramp("#8fcde2", 0.36);
  const glassEdge = ramp("#c6eef9", 0.25);
  const gleamA = flat("#effbff");
  const gleamB = flat("#ffffff");
  const wheelTire = ramp("#3b2f3f", 0.64);
  const wheelHub = ramp("#e8bf5a", 0.45);
  const goldSpark = hx("#ffe885");

  // Bake static frame + glass surface coords once at init for ultra-fast live roll/sheen
  const gTag = new Uint8Array(len);
  const gxL = new Float32Array(len);
  const gyL = new Float32Array(len);
  const bCol = new Uint32Array(len);
  const bLin = new Uint32Array(len);
  const bDep = new Float32Array(len);
  const bOid = new Int16Array(len);
  const bHard = new Uint8Array(len);

  function captureStaticFrame() {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const R = 16.5;
    const posts = [[11.4, 11.4], [11.4, -11.4], [-11.4, 11.4], [-11.4, -11.4]];
    for (const [wx, wy] of [[10.8, 10.8], [10.8, -10.8], [-10.8, 10.8], [-10.8, -10.8]]) {
      S.grp(() => {
        S.cyl(wx, wy, 5.2, 7.6, 1.35, 1.35, brassDk);
        S.box(wx, wy - 1.5, 4.0, 1.1, 0.45, 1.7, brass);
        S.box(wx, wy + 1.5, 4.0, 1.1, 0.45, 1.7, brass);
      }, true);
    }
    const lowerTag = (x, y, z, i, nz) => {
      if (i && nz > 0.5 && z < 8.2) return glass;
      if (z > 9.2 && nz > 0.5) return brassHi;
      if (i && nz < 0.5) return brassDk;
      return brass;
    };
    const upperTag = (x, y, z, i, nz) => {
      if (i && nz > 0.5 && z < 25.8) return glass;
      if (z > 26.8 && nz > 0.5) return brassHi;
      if (i && nz < 0.5) return brassDk;
      return brass;
    };
    S.line_(() => { S.tube(0, 0, 6.8, 9.8, R, R, 1.9, 7.8, brass, lowerTag); });
    const lowTubeId = prims[prims.length - 1].id;
    S.cyl(0, 0, 6.3, 6.9, R - 0.5, R - 0.2, brassDk);
    for (const [px0, py0] of posts) {
      S.grp(() => {
        S.cyl(px0, py0, 9.5, 26.8, 1.2, 1.2, brassHi);
        S.ell(px0, py0, 10.1, 1.65, 1.65, 0.9, brass);
        S.ell(px0, py0, 26.3, 1.65, 1.65, 0.9, brass);
      });
    }
    S.line_(() => { S.tube(0, 0, 24.4, 27.4, R, R, 1.9, 25.4, brass, upperTag); });
    const upTubeId = prims[prims.length - 1].id;
    S.cyl(0, 0, 23.8, 24.5, R - 0.5, R - 0.2, brassDk);

    const railPts = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 0.58 + (i / 14) * Math.PI * 1.18;
      railPts.push([Math.cos(a) * (R - 0.5), Math.sin(a) * (R - 0.5), 31.4]);
    }
    S.line_(() => {
      S.chain(railPts, 1.05, 1.05, brassHi, null, 2.0);
      for (const idx of [0, 3, 7, 11, 14]) {
        const rp = railPts[idx];
        S.cyl(rp[0], rp[1], 27.0, 31.4, 0.85, 0.85, brass);
      }
    });
    const hL = [-11.4, 11.4, 27.0], hR = [-11.4, -11.4, 27.0];
    const handlePts = [
      hL,
      [-14.6, 10.0, 33.8],
      [-16.4, 5.2, 37.6],
      [-16.8, 0, 38.4],
      [-16.4, -5.2, 37.6],
      [-14.6, -10.0, 33.8],
      hR
    ];
    S.line_(() => { S.chain(handlePts, 1.2, 1.2, brassHi, null, 2.0); });

    bCol.fill(0); bDep.fill(-1e9); bOid.fill(0); bHard.fill(0); gTag.fill(0);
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
          const i = y * size + x;
          if (bDep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= bDep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          bDep[i] = dv; bOid[i] = p.id; bHard[i] = p.s ? 1 : 0;
          bCol[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          bLin[i] = r[0];
          if (hin && hnz > 0.5 && (p.id === lowTubeId && hlz < 8.2)) {
            gTag[i] = 1; gxL[i] = hlx; gyL[i] = hly;
          } else if (hin && hnz > 0.5 && (p.id === upTubeId && hlz < 25.8)) {
            gTag[i] = 2; gxL[i] = hlx; gyL[i] = hly;
          } else {
            gTag[i] = 0;
          }
        }
      }
    }
  }
  captureStaticFrame();

  function glassColor(tag, x, y, sh, shLow) {
    const s = tag === 1 ? shLow : sh;
    const d = (x + y * 0.65) - s;
    if (d > -1.3 && d < 0.7) return gleamB[3];
    if (d >= 0.7 && d < 2.8) return gleamA[3];
    if (d > -6.5 && d < -4.7) return glassEdge[3];
    if (x * x + y * y > 13.8 * 13.8) return glassEdge[3];
    return glass[3];
  }

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const roll = Math.sin(ph) * 2.1;
    const spin = roll / 3.4;
    const sh = ((t % 24) / 24) * 44 - 22;
    const shLow = (((t + 10) % 24) / 24) * 44 - 22;
    const sxOff = Math.round(roll);
    const syOff = Math.round(sxOff * 0.5);
    const dOff = sxOff * 1.5;

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0); lin.fill(0);
    for (let y = 2; y < size - 2; y++) {
      const ty = y + syOff;
      if (ty < 2 || ty >= size - 2) continue;
      for (let x = 2; x < size - 2; x++) {
        const si = y * size + x;
        if (!bCol[si]) continue;
        const tx = x + sxOff;
        if (tx < 2 || tx >= size - 2) continue;
        const di = ty * size + tx;
        dep[di] = bDep[si] + dOff;
        oid[di] = bOid[si];
        hard[di] = bHard[si];
        lin[di] = bLin[si];
        col[di] = gTag[si] ? glassColor(gTag[si], gxL[si], gyL[si], sh, shLow) : bCol[si];
      }
    }

    // Live spinning 3D caster wheels
    prims = []; sparks = []; curM = null; curT = null; nid = 500; gid = 0; strong = false;
    S.with([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], [sxOff, 0, 0], () => {
      for (const [wx, wy] of [[10.8, 10.8], [10.8, -10.8], [-10.8, 10.8], [-10.8, -10.8]]) {
        S.grp(() => {
          const wheelM = mul(Rx(Math.PI / 2), Rz(spin));
          S.with(wheelM, [wx, wy, 2.7], [0, 0, 0], () => {
            S.cyl(wx, wy, 2.7 - 1.15, 2.7 + 1.15, 2.8, 2.8, wheelTire, (lx, ly, lz, i, nz) => {
              const rx = lx - wx, ry = ly - wy;
              const dr = Math.hypot(rx, ry);
              if (Math.abs(nz) > 0.5 && dr < 1.25) return wheelHub;
              if (dr > 1.7 && Math.abs(Math.sin(Math.atan2(ry, rx) * 2)) < 0.35 && Math.abs(nz) > 0.5) return wheelHub;
              return wheelTire;
            });
          });
        }, true);
      }
    });
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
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
    S.with([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], [sxOff, 0, 0], () => {
      S.tw(t, 4, [13.5, 9.2, 27.8], goldSpark);
      S.tw(t, 18, [-6.0, 12.2, 25.8], hx("#ffffff"));
      S.tw(t, 30, [11.0, -8.5, 9.2], hx("#ffffff"));
      S.tw(t, 40, [-15.8, 3.0, 38.6], goldSpark);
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return circular_bar_cart_brass_iso;
},
function(){
const chelsea_elastic_boot_iso = (() => {
  // サイドゴアの黒革チェルシーブーツ　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [40, 18, 54], L = [232, 236, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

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
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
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
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#dbe7ff")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 1, 0][t], c); }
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

  const leather = ramp("#3b3a50", 0.6);
  const leatherDark = ramp("#282538", 0.64);
  const leatherHi = ramp("#5d5d7a", 0.44);
  const goreRib = ramp("#66627a", 0.46);
  const goreGroove = ramp("#2b283b", 0.6);
  const sole = ramp("#272030", 0.66);
  const welt = ramp("#5a4654", 0.5);
  const inside = ramp("#1d1624", 0.6);
  const pullTab = ramp("#5c5268", 0.52);
  const sheenA = flat("#a8b2de");
  const sheenB = flat("#eef3ff");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const toeSheen = ((t % 32) / 32) * 32 - 6;
    const tabSwing = Math.sin(ph * 2) * 0.34 + Math.sin(ph) * 0.14;

    const solePat = (x, y, z) => {
      if (z > 3.1 && z < 4.1) return welt;
      if (z < 1.9 && (Math.floor(x + 20) % 3 === 0)) return leatherDark;
      return sole;
    };
    const vampPat = (x, y, z) => {
      const d = (x + z * 0.55) - toeSheen;
      if (x > 3 && z > 4.2 && y > -4) {
        if (d > 8.6 && d < 10.1) return sheenB;
        if (d >= 10.1 && d < 12.6) return sheenA;
      }
      if (x > 10 && z > 7.4 && y > 0.5) return leatherHi;
      return leather;
    };
    const shaftPat = (x, y, z, i, nz) => {
      if (i) return z < 16 ? inside : leatherDark;
      if (z > 29.8 && nz > 0.4) return leatherHi;
      // Elastic side gore panels visible on both sides (+y and -y)
      if (Math.abs(y) > 4.2 && x > -9.8 && x < -0.5 && z > 15.0 && z < 30.8) {
        const u = x + 10.0;
        const bottomCurve = 15.0 + ((u - 4.7) * (u - 4.7)) * 0.11;
        if (z > bottomCurve) {
          return (Math.floor(x * 1.4 + 20) % 2 === 0) ? goreRib : goreGroove;
        }
      }
      if (z > 14.5 && z < 15.6 && x > -11 && x < 2) return leatherDark;
      return leather;
    };

    S.grp(() => {
      // Chunky lugged heel block
      S.box(-10.8, 0, 2.3, 6.2, 6.6, 2.3, sole, solePat);
      S.ell(-15.5, 0, 2.3, 2.6, 6.3, 2.3, sole, solePat);
      // Thin arch bridge + forefoot sole
      S.box(1.0, 0, 2.6, 6.8, 6.0, 1.5, sole, solePat);
      S.box(9.8, 0, 2.2, 7.2, 6.8, 2.2, sole, solePat);
      S.ell(16.6, 0, 2.2, 4.4, 6.2, 2.2, sole, solePat);
    }, true);

    S.grp(() => {
      // Curved heel counter & rear foot body
      S.box(-9.2, 0, 9.2, 7.0, 6.7, 5.2, leatherDark);
      S.ell(-14.6, 0, 9.6, 3.6, 6.4, 5.4, leather);
      // Smooth sloped vamp connecting ankle to toe box
      S.ypr(-6.5, 6.5, [
        [-2.0, 4.0],
        [15.8, 4.0],
        [16.2, 8.2],
        [8.6, 12.0],
        [-2.0, 15.8]
      ], leather, vampPat);
      // Glossy rounded Chelsea toe cap
      S.ell(13.2, 0, 7.2, 8.2, 6.6, 4.6, leather, vampPat);
      // Side gusset rounding over the instep
      S.ell(2.6, 0, 11.2, 7.6, 6.5, 4.4, leather, vampPat);
    });

    // Hollow ankle shaft with elastic side panels and sculpted dip at collar
    S.line_(() => {
      S.tube(-5.8, 0, 13.0, 31.8, 7.9, 8.5, 1.9, 24.5, leather, shaftPat);
    });
    // Slightly raised rear & front leather pull contours at top rim
    S.box(-12.4, 0, 32.0, 2.0, 4.0, 1.6, leather);
    S.box(0.8, 0, 31.4, 1.8, 3.6, 1.2, leatherHi);

    // Little woven heel pull-tab loop at back collar that wiggles playfully!
    S.with(Ry(tabSwing), [-13.6, 0, 31.6], [0, 0, 0], () => {
      S.line_(() => {
        S.chain([
          [-13.4, -1.3, 31.4],
          [-16.2, -1.3, 35.8],
          [-15.6, 0.0, 38.6],
          [-16.2, 1.3, 35.8],
          [-13.4, 1.3, 31.4]
        ], 1.1, 1.1, pullTab, null, 1.35);
      });
    });

    // Toe cap crisp sparkles
    S.tw(t, 6, [16.6, 3.2, 10.6], hx("#f2f6ff"));
    S.tw(t, 28, [12.0, 5.2, 11.0], hx("#c8d7ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chelsea_elastic_boot_iso;
},
function(){
const african_mbira_gourd_iso = (() => {
  // ひょうたん共鳴器付きの親指楽器　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [52, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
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
      const effM = pm ? mul(pm, M) : M;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      void effM;
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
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
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff3a6")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 7) S.star(p, [0, 1, 2, 3, 2, 1, 0][t], c); }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len);
  const sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  let staticReady = false;

  function rasterPrims() {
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
  }

  function render(t) {
    if (!staticReady) {
      prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      buildStatic(S);
      rasterPrims();
      sCol.set(col); sLin.set(lin); sDep.set(dep); sOid.set(oid); sHard.set(hard);
      staticReady = true;
    }
    prims = []; sparks = []; curM = null; curT = null; nid = 200; gid = 0; strong = false;
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    buildDyn(t, S);
    rasterPrims();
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

  const gourd = ramp("#c6782a", 0.56);
  const gourdDark = ramp("#693514", 0.65);
  const gourdRim = ramp("#e8b85c", 0.44);
  const board = ramp("#6e4430", 0.56);
  const boardGrain = ramp("#4e2c1e", 0.62);
  const hole = ramp("#241418", 0.7);
  const bridge = ramp("#8b5a3c", 0.5);
  const steel = ramp("#b4c0d2", 0.52);
  const steelGlint = flat("#f6fbff");
  const brass = ramp("#dfb04a", 0.48);

  const tineData = [
    [-7.6, 11.2],
    [-5.7, 13.8],
    [-3.8, 16.0],
    [-1.9, 17.8],
    [0.0, 19.2],
    [1.9, 17.8],
    [3.8, 16.0],
    [5.7, 13.8],
    [7.6, 11.2]
  ];

  const tilt = mul(Rx(-0.46), Ry(0.38));

  function buildStatic(S) {
    S.with(tilt, [0, 0, 2], [0, 0, 0], () => {
      S.grp(() => {
        S.ell(0, 0, -2.4, 20.0, 19.8, 9.2, gourd, (x, y, z) => {
          const band = Math.abs(Math.sin((x * 0.25 + y * 0.12) * 1.4));
          if (z < -7.5 && band < 0.22) return gourdDark;
          return gourd;
        });
        S.tube(0, 0, -2.0, 5.0, 20.0, 19.2, 2.4, -0.4, gourd, (x, y, z, i, nz) => {
          if (nz > 0.5 && !i) return gourdRim;
          if (i) return z > 1.2 ? gourdDark : hole;
          return gourd;
        });
      });

      S.line_(() => {
        S.ell(-14.2, -13.0, 4.8, 2.2, 1.4, 1.2, gourdRim);
        S.ell(-15.8, -14.8, 5.5, 1.4, 1.8, 1.1, gourdRim);
      });

      S.box(0, 1.0, 2.9, 12.6, 13.0, 2.2, board, (x, y, z, i, nz) => {
        if (nz > 0.5) {
          const hd = Math.hypot(x, y - 5.2);
          if (hd < 3.6) return hole;
          if (Math.floor(x * 1.3 + 20) % 4 === 0) return boardGrain;
        }
        return board;
      });
      S.ell(0, 13.6, 2.9, 12.0, 2.1, 2.1, board);

      S.line_(() => {
        S.box(0, -6.4, 6.6, 11.4, 1.8, 1.6, bridge);
        S.box(0, -1.6, 6.0, 10.6, 1.3, 1.0, brass);
        for (const sx0 of [-8.8, 0, 8.8]) {
          S.cyl(sx0, -6.4, 7.4, 9.0, 1.1, 1.1, brass);
        }
        for (const [bx, by] of [[-6.8, 11.4], [0, 12.8], [6.8, 11.4]]) {
          S.ell(bx, by, 5.6, 1.5, 1.3, 1.0, brass);
        }
      });

      // Seven outer static silver metal tines
      S.line_(() => {
        tineData.forEach(([tx, lenY], idx) => {
          if (idx === 3 || idx === 4) return;
          const y0 = -8.2, y1 = y0 + lenY;
          S.box(tx, (y0 + y1) / 2, 7.4, 0.72, lenY / 2, 0.62, steel, (lx, ly, lz, i, nz) => {
            if (ly > y1 - 2.6 && nz > 0.3) return steelGlint;
            return steel;
          });
          S.ell(tx, y1, 7.4, 0.85, 0.85, 0.62, steel);
        });
      });
    });
  }

  function buildDyn(t, S) {
    S.with(tilt, [0, 0, 2], [0, 0, 0], () => {
      // Two plucked vibrating center tines
      S.line_(() => {
        [3, 4].forEach((idx) => {
          const [tx, lenY] = tineData[idx];
          const p = (idx === 3 ? t : t + 9) % 18;
          let lift = 0, shine = false;
          if (p < 11) {
            const decay = Math.exp(-p * 0.28);
            lift = Math.sin(p * 2.5) * (idx === 3 ? 2.8 : 3.0) * decay;
            shine = p < 5;
          }
          const y0 = -8.2, y1 = y0 + lenY, tipZ = 7.4 + lift;
          const m = shine ? steelGlint : steel;
          S.box(tx, (y0 + y1) / 2, 7.4 + lift * 0.45, 0.72, lenY / 2, 0.62, m, (lx, ly, lz, i, nz) => {
            if (ly > y1 - 2.6 && nz > 0.3) return steelGlint;
            return m;
          });
          S.ell(tx, y1, tipZ, 0.85, 0.85, 0.62, m);
          if (shine) S.tw(t, idx === 3 ? 0 : 9, [tx, y1 - 1.0, tipZ + 2.0], hx("#fff3a6"));
        });
      });
      S.tw(t, 14, [15.0, 6.2, 5.2], hx("#ffe49e"));
      S.tw(t, 28, [-13.5, 11.2, 4.8], hx("#ffffff"));
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return african_mbira_gourd_iso;
},
function(){
const traditional_soy_brewery_iso = (() => {
  // 大きな木桶が覗く黒壁の醤油蔵　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [46, 18, 56], L = [255, 246, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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

  const sCol = new Uint32Array(len), sLin = new Uint32Array(len);
  const sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  let staticReady = false;

  function rasterPrims() {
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
  }

  function render(t) {
    if (!staticReady) {
      prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      buildStatic(S);
      rasterPrims();
      sCol.set(col); sLin.set(lin); sDep.set(dep); sOid.set(oid); sHard.set(hard);
      staticReady = true;
    }
    prims = []; sparks = []; curM = null; curT = null; nid = 200; gid = 0; strong = false;
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    buildDyn(t, S);
    rasterPrims();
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

  const stone = ramp("#7a788a", 0.56);
  const stoneDk = ramp("#565366", 0.62);
  const plaster = ramp("#ece6db", 0.36);
  const cedar = ramp("#3a303a", 0.62);
  const cedarHi = ramp("#524552", 0.54);
  const beam = ramp("#2c222d", 0.65);
  const roofTile = ramp("#3a4258", 0.58);
  const roofLight = ramp("#5e6a86", 0.44);
  const ridgeCap = ramp("#7c87a2", 0.42);
  const doorDark = ramp("#231722", 0.66);
  const barrel = ramp("#8d582e", 0.55);
  const barrelDk = ramp("#5c3518", 0.62);
  const hoop = ramp("#4a3a26", 0.6);
  const soy = ramp("#2e1812", 0.52);
  const norenRed = ramp("#c8322c", 0.52);
  const norenWhite = flat("#fbf4e6");
  const rodWood = ramp("#a87848", 0.48);

  function wallPat(x, y, z) {
    if (z < 10.6) {
      const u = (Math.abs(x) > 13.6) ? y : x;
      if (Math.floor(u + 40) % 2 === 0) return cedarHi;
      return cedar;
    }
    if (z < 11.9) return beam;
    if ((Math.abs(x) > 12.4 && Math.abs(y) > 10.6) || z > 20.6) return beam;
    return plaster;
  }

  function roofPat(x, y, z, i, nz) {
    if (z > 29.8) return ridgeCap;
    if (Math.abs(x) > 17.6 && z < 23.0) return ridgeCap;
    const ridge = Math.floor((x + 40) * 0.9) % 2 === 0;
    if (nz > 0.35 && ridge) return roofLight;
    return roofTile;
  }

  function buildStatic(S) {
    S.grp(() => {
      S.box(0, 0, 1.8, 17.5, 16.5, 1.8, stone, (x, y, z, i, nz) => {
        if (nz < 0.5 && (Math.floor((x + y + 40) / 5) % 2 === 0) && z < 2.2) return stoneDk;
        if (nz > 0.5 && (Math.abs(x % 6) < 0.5 || Math.abs(y % 6) < 0.5)) return stoneDk;
        return stone;
      });
    }, true);

    S.grp(() => {
      S.box(0, -1.8, 12.4, 14.2, 10.8, 9.0, plaster, wallPat);
      S.box(-10.4, 10.4, 12.4, 3.8, 2.2, 9.0, plaster, wallPat);
      S.box(10.4, 10.4, 12.4, 3.8, 2.2, 9.0, plaster, wallPat);
      S.box(0, 10.4, 18.8, 14.2, 2.2, 2.8, plaster, wallPat);
    });

    S.box(0, 8.6, 10.2, 6.8, 0.8, 6.4, doorDark);
    S.box(-6.4, 12.0, 9.8, 0.85, 0.9, 6.2, beam);
    S.box(6.4, 12.0, 9.8, 0.85, 0.9, 6.2, beam);
    S.box(0, 12.0, 15.8, 7.6, 1.0, 0.85, beam);

    S.box(14.3, 0, 17.6, 0.45, 3.8, 2.6, beam);
    S.box(14.5, 0, 17.6, 0.35, 3.0, 1.9, doorDark, (x, y) => {
      if (Math.abs(y) < 0.35 || Math.abs(Math.abs(y) - 1.5) < 0.32) return cedarHi;
      return doorDark;
    });

    S.line_(() => {
      S.cyl(0, 10.6, 3.5, 11.4, 4.9, 5.4, barrel, (x, y, z, i, nz) => {
        if (nz > 0.5) return Math.hypot(x, y - 10.6) < 4.5 ? soy : barrel;
        if (Math.abs(z - 5.2) < 0.65 || Math.abs(z - 8.4) < 0.65) return hoop;
        return Math.floor(Math.atan2(y - 10.6, x) * 4) % 2 === 0 ? barrel : barrelDk;
      });
    });

    S.line_(() => {
      S.cyl(12.2, 13.8, 3.5, 7.8, 2.4, 2.6, barrel, (x, y, z, i, nz) => {
        if (nz > 0.5) return barrelDk;
        if (Math.abs(z - 4.7) < 0.45 || Math.abs(z - 6.6) < 0.45) return hoop;
        return barrel;
      });
    });

    S.box(0, 13.3, 15.0, 6.8, 0.55, 0.55, rodWood);

    S.line_(() => {
      S.xpr(-18.2, 18.2, [
        [-14.2, 20.6],
        [14.2, 20.6],
        [14.2, 22.8],
        [0, 31.6],
        [-14.2, 22.8]
      ], roofTile, roofPat);
      S.box(0, 0, 31.9, 18.6, 1.65, 1.25, roofLight);
      S.ell(18.5, 0, 32.0, 1.1, 2.1, 2.0, ridgeCap);
      S.ell(-18.5, 0, 32.0, 1.1, 2.1, 2.0, ridgeCap);
      S.xpr(14.1, 14.9, [
        [-11.2, 21.6],
        [11.2, 21.6],
        [0, 29.0]
      ], plaster);
      S.box(0, 13.2, 17.6, 9.2, 2.0, 0.9, roofTile, roofPat);
    });
  }

  function buildDyn(t, S) {
    const ph = t * Math.PI * 2 / N;
    const panelX = [-4.0, 0, 4.0];
    panelX.forEach((px0, idx) => {
      const sway = Math.sin(ph + idx * 0.72) * 0.28 + Math.sin(ph * 2 + idx) * 0.08;
      S.with(Rx(sway), [px0, 13.4, 15.0], [0, 0, 0], () => {
        S.line_(() => {
          S.box(px0, 13.4, 12.2, 1.72, 0.42, 2.6, norenRed, (x, y, z) => {
            if (idx === 1 && y > 13.4) {
              const d = Math.hypot(x - px0, z - 12.1);
              if (d > 0.65 && d < 1.25) return norenWhite;
            }
            if ((idx === 0 || idx === 2) && y > 13.4 && Math.abs(z - 12.1) < 0.4 && Math.abs(x - px0) < 0.9) return norenWhite;
            return norenRed;
          });
        });
      });
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return traditional_soy_brewery_iso;
},
function(){
const spring_petal_stone_step_iso = (() => {
  // 花びらが積もる古い苔石段　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53, K = 0.92;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 20, 58], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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

  const stone = ramp("#9a9ba8", 0.5);
  const stoneLt = ramp("#b4b5c2", 0.42);
  const stoneDk = ramp("#6f707e", 0.56);
  const earth = ramp("#4a3a3d", 0.62);
  const moss = ramp("#62a846", 0.52);
  const mossHi = ramp("#8cd05a", 0.4);
  const petal = ramp("#ffb8cf", 0.25);
  const petalLt = ramp("#ffe0ea", 0.16);
  const petalDk = ramp("#ea82a7", 0.36);

  function stonePat(x, y, z, i, nz) {
    const h = Math.abs(Math.sin(x * 1.7 + y * 2.3 + z * 3.1));
    if (nz > 0.5) {
      // Gentle sakura petals dusted across step corners
      if ((x < -5 || y > 8 || (y < -8 && x < 4)) && h > 0.72) return h > 0.88 ? petalLt : petal;
      if (Math.abs(y) < 5 && h < 0.28) return stoneLt;
      if (h > 0.84) return stoneDk;
      return stone;
    }
    // Weathered vertical granite face + moss tint near base
    if (h < 0.18) return stoneDk;
    return stone;
  }

  const petals = [
    [-6, 8, 22, 0.0, 4.2, 2.2],
    [1, -5, 16, 0.22, 3.6, 2.8],
    [7, 4, 11, 0.45, 4.8, 2.0],
    [-2, 12, 20, 0.64, 3.8, 2.5],
    [10, -7, 8, 0.82, 4.5, 2.2]
  ];

  function build(t, S) {
    // Ground cutaway diorama base
    S.box(0, 0, 1.5, 17.8, 17.6, 1.5, earth);

    // Three stepped ancient weathered granite slabs descending toward +x (front-right)
    S.grp(() => {
      // Bottom step (Step 1)
      S.box(1.0, 0, 5.4, 16.2, 16.2, 2.4, stone, stonePat);
    }, true);
    S.grp(() => {
      // Middle step (Step 2)
      S.box(-4.2, 0, 10.6, 11.0, 16.2, 2.9, stone, stonePat);
    }, true);
    S.grp(() => {
      // Top step (Step 3)
      S.box(-9.4, 0, 16.4, 5.8, 16.2, 3.0, stone, stonePat);
    }, true);

    // Low weathered stone side curbs hugging the staircase on -y side
    S.grp(() => {
      S.box(-9.8, -14.8, 20.6, 5.4, 1.6, 1.4, stoneDk);
      S.box(-1.8, -14.8, 15.0, 5.4, 1.6, 1.6, stoneDk);
    });

    // Soft sculpted 3D moss cushions nestled into corners & cracks
    const mossClusters = [
      [-11.8, 11.8, 20.2, 3.6, 3.2, 2.0, moss],
      [-7.2, 14.0, 19.6, 2.6, 2.2, 1.6, mossHi],
      [-12.2, -11.4, 21.8, 3.2, 2.6, 2.0, moss],
      [-1.0, 13.0, 14.4, 3.8, 2.9, 2.1, moss],
      [3.2, 14.2, 13.8, 2.2, 2.1, 1.5, mossHi],
      [1.2, -12.6, 14.2, 3.4, 2.8, 2.0, moss],
      [9.4, 12.6, 8.8, 4.0, 3.0, 2.1, moss],
      [13.0, 10.0, 8.4, 2.5, 2.3, 1.6, mossHi],
      [10.2, -11.8, 8.6, 3.2, 2.6, 1.9, moss]
    ];
    for (const [mx, my, mz, rx, ry, rz, m] of mossClusters) {
      S.ell(mx, my, mz, rx, ry, rz, m);
    }

    // Drifts of fallen sakura pink petals pooled softly in the step corners
    const piles = [
      [-9.0, 7.6, 19.9, 2.4, 1.9, 0.9, petal],
      [-6.8, 4.8, 19.8, 2.1, 1.5, 0.8, petalLt],
      [-8.2, -7.2, 19.9, 2.3, 1.8, 0.85, petalDk],
      [-0.6, 8.0, 14.1, 2.6, 2.0, 0.9, petalLt],
      [2.8, 6.2, 14.0, 2.2, 1.6, 0.85, petal],
      [2.0, -7.6, 14.0, 2.5, 1.9, 0.85, petal],
      [10.6, 6.6, 8.4, 2.9, 2.1, 0.95, petalLt],
      [12.8, -5.8, 8.3, 2.4, 1.9, 0.85, petalDk],
      [6.4, 10.8, 8.4, 2.0, 1.6, 0.85, petal]
    ];
    for (const [px0, py0, pz0, rx, ry, rz, m] of piles) {
      S.ell(px0, py0, pz0, rx, ry, rz, m);
    }

    // Five drifting sakura petals lifting gently upward in the spring breeze
    S.line_(() => {
      petals.forEach(([x0, y0, z0, off, driftX, driftY], idx) => {
        const u = ((t / N) + off) % 1;
        const arcZ = Math.sin(u * Math.PI) * 14.0;
        const swX = Math.sin(u * Math.PI * 2 + idx) * driftX;
        const swY = Math.cos(u * Math.PI * 2 + idx * 0.7) * driftY;
        const px0 = x0 + swX - u * 3.0;
        const py0 = y0 + swY + u * 2.0;
        const pz0 = z0 + arcZ;
        const flap = Math.abs(Math.cos(u * Math.PI * 4)) * 0.7 + 0.9;
        S.ell(px0, py0, pz0, 1.65, flap, 1.15, idx % 2 === 0 ? petalLt : petal);
      });
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spring_petal_stone_step_iso;
},
function(){
const heat_conduction_wax_rod_iso = (() => {
  // 熱が伝わる銅棒とろう玉実験　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 18, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffcf56")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); }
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

  const copper = ramp("#d97c44", 0.54);
  const copperHot = ramp("#ff542e", 0.34);
  const copperGlow = flat("#ffa838");
  const copperCore = flat("#fff09c");
  const wax = ramp("#f6f0e4", 0.32);
  const waxWarm = ramp("#ffccb0", 0.28);
  const iron = ramp("#3a3a4c", 0.62);
  const steel = ramp("#8b96ad", 0.48);
  const glass = ramp("#80cff0", 0.38);
  const glassDk = ramp("#4e99c0", 0.45);
  const alcohol = ramp("#66bce6", 0.35);
  const flameOut = flat("#ff5d1f");
  const flameMid = flat("#ffbe2b");
  const flameIn = flat("#fff9cf");
  const brass = ramp("#dfb04c", 0.46);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    // Rotate the apparatus gently around Z so left end is alcohol lamp & right end is retort stand in true iso!
    S.with(Rz(-0.56), [0, 0, 0], [0, 0, 0], () => {
      // Alcohol spirit lamp on left end (x = -19.5)
      S.grp(() => {
        S.cyl(-19.5, 0, 0, 7.6, 5.8, 5.6, glass, (x, y, z) => {
          if (z < 4.5) return alcohol;
          if (z > 6.4) return glassDk;
          return glass;
        });
        S.cyl(-19.5, 0, 7.6, 11.4, 5.4, 2.7, glass);
        S.cyl(-19.5, 0, 11.4, 14.0, 2.8, 2.8, steel);
        S.cyl(-19.5, 0, 14.0, 15.8, 1.3, 1.2, brass);
      }, true);

      // Flickering flame licking the bottom-left end of the copper rod!
      const flick = Math.sin(ph * 4) * 0.9 + Math.cos(ph * 7) * 0.5;
      S.grp(() => {
        S.ell(-19.5 + flick * 0.25, 0, 19.6 + flick * 0.5, 2.7, 2.7, 4.8 + flick * 0.5, flameOut);
        S.ell(-19.5 + flick * 0.15, 0.3, 18.8 + flick * 0.3, 1.9, 1.9, 3.4, flameMid);
        S.ell(-19.5, 0.5, 17.8, 1.0, 1.0, 1.8, flameIn);
      });

      // Tiny ember spark drifting up off flame
      if (t % 12 < 6) {
        const ey = 26 + (t % 12) * 1.4;
        S.star([-18.5 + flick * 0.5, 0, ey], 1, hx("#ffcf4a"));
      }

      // Retort stand heavy iron base + vertical steel rod + clamp boss on right end (x = +19.5)
      S.grp(() => {
        S.box(19.5, 0, 1.4, 7.4, 7.2, 1.4, iron);
        S.cyl(21.4, 0, 2.8, 28.8, 1.45, 1.45, steel);
        S.ell(21.4, 0, 29.0, 1.8, 1.8, 1.0, steel);
        S.box(20.6, 0, 23.6, 2.8, 2.3, 2.0, iron);
        S.cyl(21.4, -2.5, 22.8, 24.4, 1.1, 1.1, brass);
      }, true);

      // Horizontal 3D copper rod conducting glowing red heat wave left -> right!
      const heatFront = -20 + ((t % N) / N) * 44;
      const rodMat = (lx, ly, lz) => {
        const dist = lz - heatFront;
        if (lz < 3.6) return copperCore;
        if (Math.abs(dist) < 3.2) return copperGlow;
        if (lz < heatFront) return copperHot;
        return copper;
      };
      S.line_(() => {
        // Horizontal cylinder along X via Ry(PI/2) around (-21.5, 0, 23.6)
        S.with(Ry(Math.PI / 2), [0, 0, 23.6], [0, 0, 0], () => {
          S.cyl(0, 0, 2.0, 44.6, 2.1, 2.1, copper, rodMat);
        });
      });

      // Right clamping collar gripping the rod
      S.box(17.8, 0, 23.6, 1.5, 2.6, 2.6, iron);

      // Four evenly spaced white wax balls hanging under the copper rod
      // Sequential wobble/softening as the heat wave arrives at each wax ball!
      const waxXs = [-11.5, -4.0, 3.5, 11.0];
      waxXs.forEach((wx, idx) => {
        const arrival = 7 + idx * 10;
        const dt = (t - arrival + N) % N;
        let tilt = 0, drop = 0, warm = false;
        if (dt < 12) {
          const d = dt / 12;
          tilt = Math.sin(d * Math.PI * 3) * (1 - d) * 0.42;
          drop = Math.sin(d * Math.PI) * 3.4;
          warm = dt < 6;
        }
        const m = warm ? waxWarm : wax;
        S.with(Ry(tilt), [wx, 0, 21.5], [0, 0, -drop], () => {
          S.line_(() => {
            S.cyl(wx, 0, 19.6, 22.0, 0.8, 1.2, m);
            S.ell(wx, 0, 18.2, 2.2, 2.2, 2.4, m);
          });
        });
      });
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return heat_conduction_wax_rod_iso;
},
function(){
const street_chestnut_roaster_iso = (() => {
  // 焼き栗鍋を混ぜる冬の屋台おじさん　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 18, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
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
    },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffd866")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 11 >= 6) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.55 - f * Math.PI / 12 + seed) * 1.5);
        mist.push([x, s[1] - k]);
        if (k < h - 3) mist.push([x + 1, s[1] - k]);
      }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
    for (const s of stamps) {
      const rows = s[4], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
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

  const wood = ramp("#9d6336", 0.56);
  const woodDk = ramp("#6b3f20", 0.62);
  const iron = ramp("#333142", 0.64);
  const nut = ramp("#994a1c", 0.52);
  const nutHi = ramp("#cf7028", 0.44);
  const pebble = ramp("#4a3a3e", 0.62);
  const skin = ramp("#f4cbb0", 0.36);
  const coat = ramp("#425472", 0.55);
  const scarf = ramp("#d03632", 0.5);
  const cap = ramp("#6c7182", 0.52);
  const spatula = ramp("#d8a468", 0.42);
  const facePal = { e: hx("#2b1925"), c: hx("#ea8d88"), m: hx("#7d7884") };

  const nuts = [
    [-2.5, -2.0], [2.2, -2.5], [4.5, 1.5], [1.2, 4.2], [-3.8, 3.0],
    [-5.8, -0.5], [0.0, 0.8], [5.8, -1.8], [-1.5, 5.8], [3.5, 5.2]
  ];

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const stir = Math.sin(ph * 2);
    const stirY = Math.cos(ph * 2);
    const bodyBob = Math.sin(ph * 2) * 0.65;

    // Wooden street stall counter base
    S.grp(() => {
      S.box(0, 2.2, 4.5, 14.5, 14.5, 4.5, wood, (x, y, z, i, nz) => {
        if (nz > 0.5 && Math.floor(y + 30) % 4 === 0) return woodDk;
        if (nz < 0.5 && Math.floor((x + y + 40) / 3.5) % 2 === 0) return woodDk;
        return wood;
      });
    }, true);

    // Heavy round cast-iron chestnut roasting pan resting on front of stall (+x,+y)
    S.line_(() => {
      S.tube(3.2, 5.6, 8.8, 13.8, 10.6, 11.4, 1.6, 10.2, iron, (x, y, z, i) => {
        if (i && z < 10.8) return pebble;
        return iron;
      });
      // Pan ear handles
      S.ell(3.2 + 11.4, 5.6, 12.6, 1.5, 2.4, 1.1, iron);
      S.ell(3.2 - 11.4, 5.6, 12.6, 1.5, 2.4, 1.1, iron);
    });

    // Glossy roasted chestnuts mound inside the pan (hopping gently when stirred!)
    nuts.forEach(([nx, ny], idx) => {
      const hop = Math.max(0, Math.sin(ph * 2 + idx * 1.1)) * (idx % 3 === 0 ? 1.5 : 0.4);
      const sx = nx + Math.sin(ph * 2 + idx) * 0.45;
      const sy = ny + Math.cos(ph * 2 + idx) * 0.35;
      S.ell(3.2 + sx, 5.6 + sy, 11.5 + hop, 2.1, 1.9, 1.55, idx % 2 === 0 ? nut : nutHi);
    });

    // Cute 3D uncle vendor standing behind the roasting pan (-x, -y)
    S.with([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], [0, 0, bodyBob], () => {
      // Slate-blue winter coat torso
      S.grp(() => {
        S.box(-6.8, -6.2, 14.5, 6.2, 5.4, 6.5, coat);
        S.ell(-6.8, -6.2, 20.4, 6.4, 5.6, 2.8, coat);
      }, true);

      // Crimson red knit scarf wrapped around neck + gently fluttering tail
      S.line_(() => {
        S.cyl(-6.8, -6.2, 20.0, 23.4, 5.8, 5.4, scarf);
        const wave = Math.sin(ph) * 0.25;
        S.with(Rx(wave), [-2.6, -2.0, 21.4], [0, 0, 0], () => {
          S.box(-2.2, -1.6, 18.0, 1.8, 1.2, 3.8, scarf);
        });
      });

      // Rounded head + eyes, rosy cheeks, cute grey mustache
      S.ell(-6.2, -5.6, 27.6, 5.8, 5.6, 5.4, skin);
      S.stamp([-1.6, -1.0, 27.6], [
        ".e...e.",
        "c..m..c"
      ], facePal, 22, 0, -1);

      // Classic plaid/heather hunting flat cap with forward brim
      S.grp(() => {
        S.ell(-6.8, -6.2, 32.8, 6.2, 6.0, 2.9, cap);
        S.ell(-3.0, -2.2, 31.4, 4.1, 3.9, 1.1, cap);
      }, true);

      // Vendor arms reaching forward holding the wooden spatula into the chestnuts!
      S.line_(() => {
        S.chain([[-2.2, -4.4, 18.2], [0.8 + stir * 0.9, -0.6 + stirY * 0.7, 16.5]], 2.1, 1.7, coat, null, 1.5);
        S.ell(1.4 + stir * 1.1, 0.2 + stirY * 0.9, 16.2, 1.7, 1.7, 1.6, skin);
        // Wooden spatula stirring the chestnuts
        S.chain([
          [1.6 + stir * 1.1, 0.4 + stirY * 0.9, 16.2],
          [3.6 + stir * 2.1, 4.8 + stirY * 1.8, 12.6]
        ], 0.85, 0.75, spatula, null, 1.2);
        S.box(3.8 + stir * 2.2, 5.4 + stirY * 1.9, 12.2, 1.9, 2.2, 0.55, spatula);
      });
    });

    // Billowing warm white steam rising cleanly off the front-right side of the pan
    S.steam([6.2, 9.2, 15.2], 14, t, 0);
    S.steam([10.4, 6.0, 15.2], 12, t, 2);

    // Warm golden aroma sparkles
    S.tw(t, 6, [4.6, 6.2, 22.0], hx("#ffe37e"));
    S.tw(t, 24, [0.4, 8.6, 20.4], hx("#ffffff"));
    S.tw(t, 38, [8.0, 2.8, 21.8], hx("#ffe37e"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return street_chestnut_roaster_iso;
},
function(){
const tin_acrobat_wheel_toy_iso = (() => {
  // 鉄輪の中で回るブリキの曲芸車　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.83;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [48, 18, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff39e")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); }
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
    } else if (p.k === 4) {
      // Analytic hollow cylindrical ring (through-hole!)
      const q = p.q, ux = ox - q[0], uy = oy - q[1], z0 = q[2], z1 = q[3], rO = q[4], rI = q[5];
      const A = dx * dx + dy * dy;
      if (A < 1e-8 || Math.abs(dz) < 1e-8) return false;
      const Bo = ux * dx + uy * dy, Co = ux * ux + uy * uy - rO * rO, Do = Bo * Bo - A * Co;
      if (Do < 0) return false;
      const sqO = Math.sqrt(Do), soA = (-Bo - sqO) / A, soB = (-Bo + sqO) / A;
      let za = (z0 - oz) / dz, zb = (z1 - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const tLo = Math.max(soA, za), tHi = Math.min(soB, zb);
      if (tHi < tLo) return false;
      const Ci = ux * ux + uy * uy - rI * rI, Di = Bo * Bo - A * Ci;
      let found = false, bestS = -1e9, bestType = 0;
      // Front face (outer side or cap)
      const checkPt = (ss, type) => {
        if (ss < tLo - 1e-5 || ss > tHi + 1e-5) return;
        const px0 = ux + ss * dx, py0 = uy + ss * dy, rr = px0 * px0 + py0 * py0;
        if (rr <= rO * rO + 0.08 && rr >= rI * rI - 0.08 && ss > bestS) {
          bestS = ss; bestType = type; found = true;
        }
      };
      if (Di < 0) {
        checkPt(tHi, soB < zb ? 1 : 2);
      } else {
        const sqI = Math.sqrt(Di), siA = (-Bo - sqI) / A, siB = (-Bo + sqI) / A;
        // Outside hole on front cap/outer wall
        checkPt(soB, 1);
        checkPt(zb, 2);
        // Inner curved wall facing camera (siA)
        const zi = oz + siA * dz;
        if (siA >= tLo && siA <= tHi && zi >= z0 && zi <= z1 && siA > bestS) {
          bestS = siA; bestType = 3; found = true;
        }
        // Check back side cap if viewing straight through hole rim
        if (!found) {
          const zBack = oz + siB * dz;
          if (siB >= za && siB <= zb && zBack >= z0 && zBack <= z1 && siB > bestS) {
            bestS = siB; bestType = 3; found = true;
          }
        }
      }
      if (!found) return false;
      s = bestS;
      if (bestType === 2) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else if (bestType === 1) {
        const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
        hnx = wx / l; hny = wy / l; hnz = 0;
      } else {
        hin = true;
        const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
        hnx = -wx / l; hny = -wy / l; hnz = 0;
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

  const red = ramp("#cf2c2c", 0.56);
  const redLt = ramp("#eb5842", 0.44);
  const gold = ramp("#ebb946", 0.46);
  const yellow = ramp("#f6cf32", 0.42);
  const glass = ramp("#72bde6", 0.36);
  const tire = ramp("#302636", 0.68);
  const hub = ramp("#dce2ec", 0.4);
  const light = ramp("#fff4b0", 0.15);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const gearRot = ph / 3; // rotates cleanly by 2 teeth every 48 frames (12 teeth!)
    const baseM = mul(Rz(-0.28), Rx(-Math.PI / 2 + 0.1));
    const wheelM = mul(baseM, Rz(gearRot));

    // Big red hollow toothed gear wheel standing upright in 3D isometric space
    S.with(wheelM, [0, 0, 0], [0, 0, 0], () => {
      S.grp(() => {
        S.ring(0, 0, -4.6, 4.6, 22.8, 17.6, red, (x, y, z, i) => {
          const r = Math.hypot(x, y);
          if (i || r < 19.3) return gold;
          if (r > 21.4) return redLt;
          return red;
        });
        // 12 chunky 3D beveled gear teeth encircling outer rim
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6;
          const cx = Math.cos(a) * 24.4;
          const cy = Math.sin(a) * 24.4;
          S.with(mul(wheelM, Rz(a)), [0, 0, 0], [0, 0, 0], () => {
            S.box(24.2, 0, 0, 2.7, 2.5, 4.2, k % 2 === 0 ? red : redLt);
          });
          void cx; void cy;
        }
      });
    });

    // Little yellow 3D tin acrobat car racing upright inside the bottom gold track!
    const climb = Math.sin(ph * 2) * 0.28;
    const carM = mul(baseM, Rz(climb));
    S.with(carM, [0, 0, 0], [0, 0, 0], () => {
      S.line_(() => {
        // Under Rx(-PI/2), local +y points DOWN toward bottom rim; cabin points toward -y (UP)
        const cy = 11.4;
        S.grp(() => {
          S.box(0, cy, 0, 7.4, 2.4, 3.3, yellow);
          S.ell(7.0, cy, 0, 2.2, 2.1, 3.1, yellow);
          // Cabin roof & blue windshield rising UP toward center
          S.box(-1.2, cy - 3.3, 0, 4.1, 2.2, 2.9, yellow, (x, y) => {
            if (Math.abs(x + 1.2) < 3.0 && y < cy - 2.2 && y > cy - 4.7) return glass;
            return yellow;
          });
          // Front headlight
          S.ell(8.4, cy - 0.4, 0, 0.9, 1.0, 1.2, light);
          // Four tiny dark wheels riding directly on the bottom inner gold track
          for (const [wx, wz] of [[-4.6, 3.0], [4.5, 3.0], [-4.6, -3.0], [4.5, -3.0]]) {
            S.ell(wx, cy + 2.3, wz, 2.4, 2.4, 0.95, tire);
            S.ell(wx, cy + 2.3, wz + (wz > 0 ? 0.5 : -0.5), 1.0, 1.0, 0.55, hub);
          }
        });
      });
      if (t % 8 < 4) {
        S.star([-10.2, 11.4, 1.8], 1, hx("#fff59e"));
      }
      if (t % 12 >= 6 && t % 12 < 10) {
        S.star([-12.6, 9.2, 1.8], 2, hx("#ffd85e"));
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tin_acrobat_wheel_toy_iso;
},
function(){
const woven_coaster_stack_iso = (() => {
  // 色違いが重なる布編みコースター　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [50, 18, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff3c0")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 7) S.star(p, [0, 1, 2, 2, 1, 0, 0][t], c); }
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
    const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
    const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-8) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
    if (za > zb) { const w = za; za = zb; zb = w; }
    const lo = sa > za ? sa : za;
    let s;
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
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

  function makeBraidPat(cx, cy, main, dark, stitch) {
    return (x, y, z, i, nz) => {
      const dx = x - cx, dy = y - cy;
      if (nz > 0.5) {
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const spiral = r * 0.44 + a * 0.48;
        const band = Math.sin(spiral * Math.PI * 2);
        const cross = Math.abs(Math.sin(a * 6 + r * 0.4));
        if (r > 2.2 && Math.abs(band) < 0.22 && cross > 0.86) return stitch;
        return band < -0.58 ? dark : main;
      }
      // Side rim horizontal braided cotton cord texture
      const rib = Math.sin(z * 2.1 + Math.atan2(dy, dx) * 3.0);
      return rib < -0.45 ? dark : main;
    };
  }

  const blue = ramp("#3b6ab8", 0.52);
  const blueDk = ramp("#24427a", 0.6);
  const cream = ramp("#e8dac0", 0.36);
  const creamDk = ramp("#b49e7c", 0.48);
  const red = ramp("#cb3834", 0.52);
  const redDk = ramp("#8a201e", 0.62);
  const stitchLight = ramp("#f4ece0", 0.2);
  const stitchWarm = ramp("#f6cf8a", 0.25);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const R = 17.5;

    // Bottom coaster: denim blue braided cotton rope
    S.line_(() => {
      S.cyl(2.6, 1.4, 0.0, 5.4, R - 0.5, R, blue, makeBraidPat(2.6, 1.4, blue, blueDk, stitchLight));
    });

    // Middle coaster: natural ecru cream braided rope (offset left-front)
    S.line_(() => {
      S.cyl(-2.8, 3.0, 5.4, 10.8, R - 0.5, R, cream, makeBraidPat(-2.8, 3.0, cream, creamDk, blueDk));
    });

    // Top coaster: vibrant crimson red gently floating & tilting softly upward!
    const floatZ = (1 - Math.cos(ph)) * 4.5;
    const tiltX = Math.sin(ph) * 0.08;
    const tiltY = Math.sin(ph * 2) * 0.05;
    const mTop = mul(Rx(tiltX), Ry(tiltY));
    S.with(mTop, [0.8, -1.6, 13.5], [0, 0, floatZ], () => {
      S.line_(() => {
        S.cyl(0.8, -1.6, 10.8, 16.4, R - 0.5, R, red, makeBraidPat(0.8, -1.6, red, redDk, stitchWarm));
      });
    });

    // Soft settle sparkles when the top coaster glides softly back onto the stack
    S.tw(t, 2, [13.2, 6.2, 16.5], hx("#ffe8a0"));
    S.tw(t, 26, [-9.0, -7.2, 26.8], hx("#ffffff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return woven_coaster_stack_iso;
},
function(){
const spinning_top_arena_iso = (() => {
  // 木製対戦皿のコマ対決　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [50, 18, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff06e")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); }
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
    const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
    const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-8) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
    if (za > zb) { const w = za; za = zb; zb = w; }
    const lo = sa > za ? sa : za;
    let s;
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
            hnx = -wx / l; hny = -wy / l; hnz = 0.16;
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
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

  const wood = ramp("#b4793c", 0.54);
  const woodDk = ramp("#7d4d24", 0.62);
  const woodRim = ramp("#d29a58", 0.44);
  const red = ramp("#e03838", 0.52);
  const redStripe = ramp("#ffe4a0", 0.25);
  const blue = ramp("#2878e0", 0.52);
  const blueStripe = ramp("#d0f2ff", 0.22);
  const steel = ramp("#cbd4e2", 0.42);
  const gold = ramp("#f0c450", 0.42);

  function drawTop(cx, cy, zBase, spinAng, tiltX, tiltY, main, stripe) {
    const m = mul(Rx(tiltX), Ry(tiltY));
    S.with(m, [cx, cy, zBase + 3.0], [0, 0, 0], () => {
      S.grp(() => {
        // Pointed steel tip spindle resting on wooden bowl
        S.cyl(cx, cy, zBase, zBase + 3.2, 0.7, 2.2, steel);
        // Tapered spinning cone body with painted top face & narrow gold rim
        S.cyl(cx, cy, zBase + 3.2, zBase + 8.4, 2.2, 7.6, main, (x, y, z, i, nz) => {
          const r = Math.hypot(x - cx, y - cy);
          const a = Math.atan2(y - cy, x - cx) + spinAng;
          if (nz > 0.5) {
            if (r > 6.3) return gold;
            return Math.sin(a * 3 + r * 0.45) > 0.45 ? stripe : main;
          }
          return Math.sin(a * 3 + z * 0.7) > 0.48 ? stripe : main;
        });
        // Handle stem spindle
        S.cyl(cx, cy, zBase + 8.4, zBase + 12.6, 1.35, 1.15, steel);
        S.cyl(cx, cy, zBase + 11.8, zBase + 13.0, 1.75, 1.55, main);
      }, true);
    });
  }

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;

    // Shallow hollow carved wooden arena bowl (round tray)
    S.line_(() => {
      S.tube(0, 0, 0, 7.8, 20.6, 22.8, 2.6, 2.6, wood, (x, y, z, i, nz) => {
        const r = Math.hypot(x, y);
        if (i && nz > 0.5) {
          // Concentric turned wood lathe rings on bowl floor
          if (Math.abs((r % 4.6) - 2.3) < 0.48) return woodDk;
          return wood;
        }
        if (nz > 0.5 && !i) return woodRim;
        if (z < 3.0) return woodDk;
        return wood;
      });
    });

    // Two fast-spinning tops orbiting and clashing sharply twice per loop!
    const clashCycle = Math.sin(ph * 2);
    const orbit = ph * 2;
    const sep = 8.4 + 4.4 * Math.abs(Math.sin(ph * 2));
    const nearClash = Math.abs(clashCycle) < 0.24;
    const spin = ph * 8;

    const ax = Math.cos(orbit) * sep;
    const ay = Math.sin(orbit) * sep;
    const bx = -ax;
    const by = -ay;

    drawTop(ax, ay, 2.5, spin, Math.sin(spin * 0.25) * 0.14, Math.cos(spin * 0.25) * 0.14, blue, blueStripe);
    drawTop(bx, by, 2.5, -spin, -Math.sin(spin * 0.25) * 0.14, -Math.cos(spin * 0.25) * 0.14, red, redStripe);

    // Crisp bright yellow-white collision sparks right when the tops clash!
    if (nearClash) {
      const spR = Math.abs(clashCycle) < 0.1 ? 3 : 2;
      S.star([0, 0, 13.0], spR, hx("#ffdd44"));
      if (spR >= 3) S.star([3.2, -2.0, 16.0], 1, hx("#ff9933"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spinning_top_arena_iso;
}
]);
