window.pixelBatch("7411-iso",[
function(){
const floating_lotus_root_isle_iso = (() => {
  // 根を垂らして浮かぶ小草島 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 37;
  const K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 52], L = [252, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231727"), WHITE = hx("#ffffff");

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
    o.k = k; if (o.M === undefined) o.M = curM; if (o.t === undefined) o.t = curT;
    o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex;
      out.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      const bc = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      const rm = Math.max(r0, r1);
      const ax0 = OX + K * (a[0] - a[1]), ay0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx0 = OX + K * (b[0] - b[1]), by0 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const pad = K * rm * 1.48 + 1.5;
      const bb = [Math.min(ax0, bx0) - pad, Math.max(ax0, bx0) + pad, Math.min(ay0, by0) - pad, Math.max(ay0, by0) + pad];
      const dl2 = (bx0 - ax0) * (bx0 - ax0) + (by0 - ay0) * (by0 - ay0) || 1;
      const seg = [ax0, ay0, bx0, by0, dl2, pad * pad];
      add(1, { M, t: [a[0], a[1], a[2]], c: [0, 0, L / 2], bc, bb, seg, q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(rm, L / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.bb) {
        xa = Math.max(2, Math.floor(p.bb[0])); xb = Math.min(size - 3, Math.ceil(p.bb[1]));
        ya = Math.max(2, Math.floor(p.bb[2])); yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      const M = p.M, seg = p.seg, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (seg) {
            const dx0 = seg[2] - seg[0], dy0 = seg[3] - seg[1];
            const u = Math.max(0, Math.min(1, ((x + 0.5 - seg[0]) * dx0 + (y + 0.5 - seg[1]) * dy0) / seg[4]));
            const ex0 = x + 0.5 - (seg[0] + u * dx0), ey0 = y + 0.5 - (seg[1] + u * dy0);
            if (ex0 * ex0 + ey0 * ey0 > seg[5]) continue;
          }
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const grass = ramp("#56c858", 0.52), grassHi = ramp("#8de268", 0.42), grassDk = ramp("#2e8f48", 0.5);
  const soil = ramp("#7a5038", 0.56), rock = ramp("#5c4448", 0.55), root = ramp("#8f5228", 0.55);
  const drop = ramp("#4cc3ff", 0.45), dropHi = flat("#dcf8ff"), flowerP = ramp("#ff99c2", 0.35), flowerW = ramp("#fff7e2", 0.25);
  const oct = (r, rx, ry, ang) => {
    const pts = [];
    for (let i = 0; i < 8; i++) { const a = ang + i * Math.PI / 4; pts.push([Math.cos(a) * r * rx, Math.sin(a) * r * ry]); }
    return pts;
  };
  const rootsData = [
    [[-10, 12, 0], [-14, 15, -8], [-11, 16, -16], 2.9, 1.0, 0],
    [[11, 10, 0], [15, 13, -9], [11, 14, -17], 2.6, 0.95, 1],
    [[-1, 9, -2], [-2, 11, -11], [1, 12, -20], 3.1, 1.1, 2],
    [[-15, -2, 0], [-18, -3, -8], [-16, -1, -15], 2.2, 0.85, 3],
    [[15, -4, 0], [18, -5, -7], [16, -4, -14], 2.1, 0.85, 4]
  ];

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const bob = Math.sin(ph) * 2.1;
    const oz = bob;

    // 岩と土の層が重なる島の下側（多面体カット）
    S.vpr(-3 + oz, 5 + oz, oct(18.5, 1.0, 0.98, 0.25), soil, (x, y, z) => {
      if (z > 1.8 + oz + Math.sin(x * 0.5 + y * 0.4) * 1.4) return grassDk;
      return ((Math.floor(x * 0.5 + z * 0.7) + Math.floor(y * 0.4)) & 3) === 0 ? rock : soil;
    });
    S.vpr(-9 + oz, -2.5 + oz, oct(12.8, 0.95, 1.0, 0.65), rock, (x, y, z) => {
      return z < -6.8 + oz ? soil : rock;
    });
    S.cyl(0, 0, -13 + oz, -8.5 + oz, 3.2, 8.6, rock);
    S.ell(-6, 8, -4 + oz, 5.2, 4.4, 3.6, rock);
    S.ell(8, 3, -3.5 + oz, 4.8, 4.2, 3.2, soil);

    // 垂れ下がる草の縁と丘ドーム
    const turfPat = (x, y, z, nx, ny, nz) => {
      if (nz < 0.22) {
        const w = (((Math.floor(x * 0.4 + y * 0.4)) & 1) ? 1.1 : -1.0);
        if (z < 5.0 + oz + w) return grassDk;
      }
      if (nz > 0.78 && (((Math.floor(x * 0.6) * 5 + Math.floor(y * 0.6) * 7) & 7) === 0)) return grassHi;
      return (x + y * 0.5 < -2 && nz > 0.5) ? grassHi : grass;
    };
    S.grp(() => {
      S.ell(0, 0, 8.2 + oz, 20.8, 20.0, 6.4, grass, turfPat);
      S.ell(-5.5, -3.5, 12.6 + oz, 13.0, 11.5, 6.8, grass, turfPat);
      S.ell(6.5, 2.5, 10.4 + oz, 11.6, 10.8, 5.6, grass, turfPat);
      S.ell(1.5, -6.0, 12.0 + oz, 8.5, 8.0, 5.5, grassHi, turfPat);
    });
    // 草の芽と花
    for (const [fx, fy, fz, m] of [[-8, 3, 18.2, flowerP], [5, 7, 15.2, flowerW], [-3, -9, 17.8, flowerP], [10, -1, 14.8, flowerW], [-13, 5, 13.4, grassHi]]) {
      S.ball([fx, fy, fz + oz], m === grassHi ? 1.8 : 1.5, m);
    }
    S.rod([-1, -1, 16.5 + oz], [-2.5, -2.5, 21.8 + oz], 1.1, 0.4, grassHi);
    S.rod([-1, -1, 17.5 + oz], [2.4, 0.5, 21.2 + oz], 0.9, 0.35, grass);

    // 立体的な根（5本）
    for (const r of rootsData) {
      const sw = Math.sin(ph + r[5] * 1.1) * 0.85;
      const p0 = [r[0][0], r[0][1], r[0][2] + oz];
      const p1 = [r[1][0] + sw * 0.4, r[1][1] + sw * 0.3, r[1][2] + oz];
      const p2 = [r[2][0] + sw, r[2][1] + sw * 0.6, r[2][2] + oz];
      S.grp(() => {
        S.rod(p0, p1, r[3], (r[3] + r[4]) * 0.52, root);
        S.rod(p1, p2, (r[3] + r[4]) * 0.52, r[4], root);
      }, true);
      if (r[5] < 2) {
        const dp = 1.0 + Math.sin(ph * 2 + r[5] * 2) * 0.28;
        S.ell(p2[0], p2[1], p2[2] - 1.6, 1.8 * dp, 1.8 * dp, 2.2 * dp, drop);
      }
    }

    // 中央の根先から落ちていく青い雫（1滴ずつ落下）
    const cyc = (t % 24) / 24;
    const tipZ = -20 + oz;
    if (cyc < 0.4) {
      const g = cyc / 0.4;
      S.ell(1 + Math.sin(ph + 2.2) * 0.85, 12 + Math.sin(ph + 2.2) * 0.5, tipZ - 0.8 - g * 1.8, 1.5 + g * 0.9, 1.5 + g * 0.9, 1.6 + g * 1.5, drop);
    } else {
      const f = (cyc - 0.4) / 0.6;
      const dz = tipZ - 2.6 - f * f * 15.5;
      S.ell(1, 12, dz, Math.max(1.3, 2.3 - f * 0.7), Math.max(1.3, 2.3 - f * 0.7), 2.7 + f * 0.7, drop);
      if (f < 0.7) S.glint([1, 12, dz + 1.2], dropHi[0], -1, 0);
    }
    if (t % 24 === 8 || t % 24 === 9) {
      const s = S.scr(-9, 1, 19 + oz);
      S.spark(s[0], s[1], t % 24 === 8 ? 2 : 1, dropHi[0]);
    }
    S.glint([-7, 1, 18.5 + oz], WHITE, -1, -1);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return floating_lotus_root_isle_iso;
},
function(){
const wooden_pop_toaster_toy_iso = (() => {
  // パンが跳ねる木製トースター玩具 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 51;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 24, 54], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#281a2b"), WHITE = hx("#ffffff"), GOLD = hx("#ffe27a");

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function boxBB(x0, x1, y0, y1, z0, z1) {
    return [OX + (x0 - y1) - 1, OX + (x1 - y0) + 1, OY + (x0 + y0) * 0.5 - z1 - 1, OY + (x1 + y1) * 0.5 - z0 + 1];
  }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], bb: boxBB(cx - a, cx + a, cy - b, cy + b, cz - c, cz + c), r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) {
      const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; }
      const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      const r = Math.hypot((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2);
      add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c, bb: boxBB(x0, x1, y0, y1, z0, z1), r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) {
      const cap = [[1, 0, 0, x1], [-1, 0, 0, -x0]];
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: polyPlanes(pts, 2).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ball(p, r, mat, pat) { add(2, { c: p, e: [r, r, r], r, mat, pat }); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 3), rows, pal]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GOLD]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.bb) {
        xa = Math.max(2, Math.floor(p.bb[0])); xb = Math.min(size - 3, Math.ceil(p.bb[1]));
        ya = Math.max(2, Math.floor(p.bb[2])); yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      } else {
        const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
        const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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

  const sky = ramp("#7ecbe6", 0.44), stripe = ramp("#c6eef8", 0.35), wood = ramp("#b47846", 0.52);
  const woodDk = ramp("#73452a", 0.56), slot = ramp("#2c1e2e", 0.45), coral = ramp("#f06c5e", 0.44);
  const crumb = ramp("#f8ecd0", 0.25), crust = ramp("#c67b36", 0.52);
  const facePal = { k: hx("#2d1f30"), p: hx("#f792a6"), w: hx("#ffffff") };
  const faceOpen = [
    ".k......k.",
    ".k......k.",
    "pp..kk..pp",
    "....kk...."
  ];
  const faceBlink = [
    "..........",
    "kk......kk",
    "pp..kk..pp",
    "....kk...."
  ];
  const arch = [[-16, 0], [16, 0], [18, 3], [18, 17], [13.5, 22], [-13.5, 22], [-18, 17], [-18, 3]];

  function makeToast(cy, pop, offsetX, matCrust) {
    const pts = [
      [-9.5 + offsetX, 15 + pop], [9.5 + offsetX, 15 + pop],
      [9.5 + offsetX, 24.5 + pop], [11.2 + offsetX, 26.8 + pop],
      [10.2 + offsetX, 29.8 + pop], [6.5 + offsetX, 31.8 + pop],
      [-6.5 + offsetX, 31.8 + pop], [-10.2 + offsetX, 29.8 + pop],
      [-11.2 + offsetX, 26.8 + pop], [-9.5 + offsetX, 24.5 + pop]
    ];
    S.ypr(cy - 2.0, cy + 2.0, pts, crumb, (x, y, z, nx, ny, nz) => {
      if (Math.abs(ny) < 0.5) return matCrust;
      const distTop = z - (24.5 + pop);
      if (Math.abs(x - offsetX) > 7.6 && distTop < 1.2) return matCrust;
      if (distTop > 5.4 || (distTop > 2.2 && Math.abs(x - offsetX) > 8.6)) return matCrust;
      return crumb;
    });
  }

  function build(t, S) {
    // レバーが押し下がると二枚の木製食パンがぽんと跳ね上がる
    let lever = 0, popA = 0, popB = 0;
    if (t < 10) {
      lever = t / 10;
      popA = -lever * 3.5; popB = -lever * 3.0;
    } else if (t < 15) {
      lever = 1;
      popA = -3.5; popB = -3.0;
    } else if (t < 24) {
      const k = (t - 15) / 9;
      lever = Math.max(0, 1 - k * 2.5);
      popA = -3.5 + Math.sin(k * Math.PI * 0.92) * 10.6;
      popB = -3.0 + Math.sin(Math.max(0, k - 0.08) * Math.PI * 0.92) * 9.0;
    } else {
      const k = (t - 24) / 12;
      const d = Math.exp(-k * 3.5) * Math.cos(k * Math.PI * 3);
      popA = d * 2.6; popB = d * 2.0;
    }

    // 四隅の木製丸脚
    for (const sx of [-13, 13]) for (const sy of [-8, 8]) {
      S.cyl(sx, sy, -3.2, 0.5, 2.5, 2.8, woodDk);
    }
    // 底の木製プレート
    S.box(0, 0, 1.0, 18.2, 12.2, 1.4, wood);
    // パステル水色の本体（ypr丸みシルエット＋スリット）
    const bodyPat = (x, y, z, nx, ny, nz) => {
      if (nz > 0.72) {
        if (Math.abs(x) < 11.5 && ((y > -6.5 && y < -1.5) || (y > 1.5 && y < 6.5))) return slot;
        return stripe;
      }
      if (z > 6.5 && z < 9.5) return stripe;
      return sky;
    };
    const sq = Math.abs(popA) > 4.5 && t < 20 ? -0.6 : 0;
    S.ypr(-11.5, 11.5, arch.map(p => [p[0], Math.max(0, p[1] + sq)]), sky, bodyPat);

    // 二枚の木製食パン
    S.grp(() => {
      makeToast(-4.0, popB, 3.0, crust);
      makeToast(4.0, popA, -2.5, crust);
    }, true);

    // 前面の丸い木製ダイヤルつまみ
    S.rod([-10.2, 11.2, 7.8], [-10.2, 14.0, 7.8], 3.2, 2.8, wood);
    S.ball([-10.2, 14.0, 7.8], 1.2, woodDk);

    // 右側面スロットとコーラル色の跳ね上げレバー
    const lz = 14.5 - lever * 6.8;
    S.box(18.1, 0, 11.0, 0.5, 1.5, 5.2, slot);
    S.rod([18.0, 0, lz], [23.8, 0, lz], 1.25, 1.25, woodDk);
    S.ball([24.8, 0, lz], 2.8, coral);

    // 可愛い表情スタンプ（前面+Y中央）
    const blink = t >= 29 && t <= 31;
    S.stamp([2.0, 11.8, 12.2], blink ? faceBlink : faceOpen, facePal, 4);

    if (t >= 18 && t <= 22) {
      S.spark([-8, 2, 34], t === 20 ? 2 : 1, GOLD);
      S.spark([10, -2, 32], t === 19 ? 2 : 1, WHITE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_pop_toaster_toy_iso;
},
function(){
const stencil_brush_stipple_iso = (() => {
  // ぽんぽん叩く丸筆ステンシルブラシ 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;
  const K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 24, 58], L = [252, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#24182b"), WHITE = hx("#ffffff"), SKY = hx("#7ce8ff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || SKY]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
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
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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

  const birch = ramp("#e8dcc4", 0.42), birchDk = ramp("#cbb898", 0.44);
  const metal = ramp("#9db2c4", 0.5), bristle = ramp("#ebe2ce", 0.44), bristleDk = ramp("#c8beaa", 0.44);
  const paint = ramp("#3888f0", 0.46), paintHi = ramp("#64c0ff", 0.36);

  function build(t, S) {
    // 18コマ周期でトントンッと二回軽く叩いて青い色粒が弾ける
    const sub = (t % 18) / 18;
    let bz = 0, sq = 1.0;
    if (sub < 0.25) {
      bz = Math.sin(sub / 0.25 * Math.PI * 0.5) * 6.5;
    } else if (sub < 0.5) {
      const k = (sub - 0.25) / 0.25;
      bz = 6.5 * (1 - k * k);
    } else if (sub < 0.65) {
      sq = 0.86; bz = 0;
    } else {
      const k = (sub - 0.65) / 0.35;
      bz = Math.sin(k * Math.PI) * 3.2;
      sq = 1.0 + Math.sin(k * Math.PI) * 0.04;
    }
    const base = 3.5 + bz;
    const wSpread = sq < 0.9 ? 1.1 : 1.0;

    // 周囲に弾ける青い絵の具の色粒（アイソメ平面上で放射）
    for (let i = 0; i < 6; i++) {
      const ang = i * Math.PI / 3 + (Math.floor(t / 18) * 0.55);
      const age = (sub + 0.45) % 1.0;
      if (age < 0.65) {
        const g = age / 0.65;
        const rad = 11.5 + g * 12.5;
        const dz = Math.sin(g * Math.PI) * 4.2;
        const pr = Math.max(1.1, 2.5 - g * 1.4);
        S.ell(Math.cos(ang) * rad, Math.sin(ang) * rad, 0.5 + dz, pr, pr, pr * 0.65, i % 2 === 0 ? paintHi : paint);
      }
    }
    // 接地したての青い飛沫の広がり（下地パレット）
    if (sub > 0.48 && sub < 0.82) {
      const k = (sub - 0.48) / 0.34;
      S.spark([-15, 7, 1.5], k < 0.5 ? 2 : 1, SKY);
      S.spark([14, 5, 2.5], k < 0.5 ? 2 : 1, paintHi[3]);
    }

    // 平らに揃えた豚毛の丸い筆先＋青い絵の具
    const brH = 14.5 * sq;
    const bristlePat = (x, y, z) => {
      const ang = Math.atan2(y, x);
      const wave = Math.sin(ang * 9) * 0.7 + Math.cos(ang * 5) * 0.6;
      if (z < base + 4.8 + wave) return (Math.abs(Math.sin(ang * 14)) > 0.75) ? paintHi : paint;
      return Math.abs(Math.sin(ang * 16)) > 0.72 ? bristleDk : bristle;
    };
    S.grp(() => {
      S.cyl(0, 0, base, base + brH, 13.8 * wSpread, 11.4, bristle, bristlePat);
    }, true);

    // 金属の口金（圧着リング付き）
    const f0 = base + brH - 0.5, f1 = f0 + 9.2;
    S.grp(() => {
      S.cyl(0, 0, f0, f1, 11.9, 10.6, metal, (x, y, z) => {
        if (Math.abs(z - (f0 + 1.8)) < 0.7 || Math.abs(z - (f1 - 1.6)) < 0.7) return bristle;
        return metal;
      });
    }, true);

    // 短い白木の柄（丸くくびれた持ち手）
    const h0 = f1 - 0.5;
    S.grp(() => {
      S.cyl(0, 0, h0, h0 + 7.5, 10.2, 8.2, birch, (x, y, z) => Math.abs(z - (h0 + 3.2)) < 0.55 ? birchDk : birch);
      S.cyl(0, 0, h0 + 7.2, h0 + 13.5, 8.2, 11.4, birch);
      S.ell(0, 0, h0 + 13.5, 11.5, 11.5, 7.6, birch, (x, y, z) => Math.sin(x * 0.6) > 0.85 && z < h0 + 16 ? birchDk : birch);
    }, true);
    S.spark([-6, 6, base + brH + 14], sub > 0.5 && sub < 0.7 ? 1 : 0, WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stencil_brush_stipple_iso;
},
function(){
const quick_command_bolt_ui_iso = (() => {
  // 即時実行を示す丸枠の稲妻UI 12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [62, 22, 42], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#331820"), WHITE = hx("#ffffff"), ZAP = hx("#fff9b0");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function polyPlanesY(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      const a = ez, b = -ex;
      out.push([a, 0, b, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ypr(y0, y1, pts, mat, pat) {
      const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add({ pl: polyPlanesY(pts).concat(cap).flat(), c, r, mat, pat });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || ZAP]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs; hly = oy + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { c = lin[j]; break; }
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

  const amber = ramp("#f6aa1c", 0.5), amberHi = ramp("#ffd84d", 0.36), amberEdge = ramp("#d97410", 0.52);
  const boltW = ramp("#ffffff", 0.25), boltFlash = flat("#fff8ad"), boltGlow = flat("#7ef6ff");

  function roundSquare(h, r) {
    const pts = [];
    for (const [cx, cz, sa] of [[h - r, h - r, 0], [-h + r, h - r, 1.5708], [-h + r, -h + r, 3.1416], [h - r, -h + r, 4.7124]]) {
      for (let i = 0; i <= 3; i++) {
        const a = sa + i * 0.5236;
        pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
      }
    }
    return pts;
  }
  const outerPts = roundSquare(19.5, 5.2);
  const innerPts = roundSquare(16.6, 3.8);
  const boltTop = [[-6.8, -0.6], [1.2, -0.6], [5.2, 13.0], [-1.2, 13.0]];
  const boltBot = [[-1.8, -13.2], [7.2, 2.2], [-1.6, 2.2]];

  function build(t, S) {
    // 軽く弾むボタン押下と、稲妻を上から下へ走る閃光
    const pulse = t < 6 ? Math.sin(t / 6 * Math.PI) : 0;
    const bob = Math.sin(t * Math.PI * 2 / N) * 1.1 - pulse * 1.6;
    const push = pulse * 1.8;
    const scanZ = 16.0 - ((t % 16) / 15) * 32.0;

    // 立体ベベル付きの丸角キーキャップ本体
    const basePts = outerPts.map(p => [p[0], p[1] + bob]);
    const topPts = innerPts.map(p => [p[0], p[1] + bob]);
    S.grp(() => {
      S.ypr(-6.8, 3.2 - push, basePts, amberEdge, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return amberHi;
        if (z > 10.5 + bob && ny > 0.5) return amberHi;
        if (z < -12.5 + bob && ny > 0.5) return amberEdge;
        return amber;
      });
      S.ypr(2.8 - push, 5.6 - push, topPts, amber, (x, y, z) => {
        const d = (z - bob) - (13.0 - ((t % 24) / 23) * 28);
        if (d > -2.5 && d < 1.2 && t < 14) return amberHi;
        return (z - bob > 9) ? amberHi : amber;
      });
    });

    // くっきり浮き出た白い立体稲妻マーク
    const boltPat = (x, y, z) => {
      const dz = Math.abs((z - bob) - scanZ);
      if (t < 15 && dz < 3.6) return dz < 1.5 ? boltGlow : boltFlash;
      return boltW;
    };
    const b0 = 5.2 - push, b1 = 9.0 - push;
    S.grp(() => {
      S.ypr(b0, b1, boltTop.map(p => [p[0], p[1] + bob]), boltW, boltPat);
      S.ypr(b0, b1, boltBot.map(p => [p[0], p[1] + bob]), boltW, boltPat);
    }, true);

    if (t >= 3 && t <= 7) {
      S.spark([12, 6, 13 + bob], t === 5 ? 2 : 1, WHITE);
    }
    if (t >= 10 && t <= 14) {
      S.spark([-11, 7, -10 + bob], t === 12 ? 2 : 1, boltGlow[0]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return quick_command_bolt_ui_iso;
},
function(){
const volleyball_antenna_net_iso = (() => {
  // ネットに立つ赤白縞アンテナ棒 12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 54], L = [255, 250, 238];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#23182a"), WHITE = hx("#ffffff"), GLEAM = hx("#fff4aa");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ball(p, r, mat) { add(2, { c: p, e: [r, r, r], r, mat }); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GLEAM]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { c = lin[j]; break; }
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

  const bandW = ramp("#f4f6fc", 0.36), mesh = ramp("#4e5668", 0.5), cord = ramp("#d8e0ee", 0.38);
  const red = ramp("#e8383c", 0.48), poleW = ramp("#f8f9fc", 0.3), glint = flat("#fff8d0"), sleeve = ramp("#e4e8f4", 0.35);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const bounce = Math.sin(ph) * 1.4;
    const swayY = Math.sin(ph) * 1.8;
    const whip = Math.sin(ph - 0.5) * 3.8;
    const shineZ = (t % 24) * 2.2 - 12;

    // 競技用ネットの上下の白帯と格子状の立体メッシュ
    S.box(0, swayY * 0.5, 4.2 + bounce, 25.0, 2.2, 2.6, bandW, (x, y, z) => (Math.abs(z - (4.2 + bounce)) > 1.7 ? cord : bandW));
    S.box(0, swayY * 0.4, -10.8 + bounce, 25.0, 1.8, 1.3, mesh);

    // ネットの格子網（縦・横の本物の立体コード＋奥が見える抜け穴）
    S.box(0, swayY * 0.45, -3.2 + bounce, 24.4, 1.25, 6.8, mesh, (x, y, z) => {
      const gx = ((x + 24.4) % 6.1);
      const gz = ((z - bounce + 10.0) % 4.5);
      if (gx < 1.9 || gz < 1.65) return (z - bounce > -0.5) ? mesh : mesh;
      return null;
    });
    // 左右の端の縦ポール固定ロープ
    for (const sx of [-24.5, 24.5]) {
      S.rod([sx, swayY * 0.4, -11.5 + bounce], [sx, swayY * 0.5, 6.5 + bounce], 1.3, 1.3, cord);
    }

    // アンテナを固定する白いサイドバンド留め具
    S.box(0, swayY * 0.5 + 1.5, -2.5 + bounce, 3.0, 1.8, 8.8, sleeve);

    // しなる赤白縞の競技アンテナ棒（5分割のなめらかな曲線ロッド）
    const segs = 5, zBot = -10.2 + bounce, zTop = 37.5 + bounce;
    S.grp(() => {
      for (let i = 0; i < segs; i++) {
        const k0 = i / segs, k1 = (i + 1) / segs;
        const z0 = zBot + (zTop - zBot) * k0, z1 = zBot + (zTop - zBot) * k1;
        const bend0 = k0 < 0.35 ? 0 : Math.pow((k0 - 0.35) / 0.65, 1.8);
        const bend1 = k1 < 0.35 ? 0 : Math.pow((k1 - 0.35) / 0.65, 1.8);
        const p0 = [whip * bend0 * 0.4, swayY * 0.5 + 2.8 + whip * bend0, z0];
        const p1 = [whip * bend1 * 0.4, swayY * 0.5 + 2.8 + whip * bend1, z1];
        const off = z0 - zBot;
        S.rod(p0, p1, 2.25 - k0 * 0.35, 2.25 - k1 * 0.35, red, (lx, ly, lz) => {
          const wz = off + lz;
          if (Math.abs(wz + zBot - shineZ) < 2.2) return glint;
          return (Math.floor(wz / 5.4) & 1) === 0 ? poleW : red;
        });
      }
      const tipX = whip * 0.4, tipY = swayY * 0.5 + 2.8 + whip;
      S.ball([tipX, tipY, zTop], 2.0, red);
    }, true);

    if (t >= 8 && t <= 12) {
      const tipX = whip * 0.4, tipY = swayY * 0.5 + 2.8 + whip;
      S.spark([tipX + 2.5, tipY, 34 + bounce], t === 10 ? 2 : 1, GLEAM);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return volleyball_antenna_net_iso;
},
function(){
const acoustic_echo_sonar_iso = (() => {
  // 海底を測る黄色い小型ソナー魚雷 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 38;
  const K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 54], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211a2c"), WHITE = hx("#ffffff"), WAVE_HI = hx("#b6f6ff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WAVE_HI]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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

  const hull = ramp("#f2be32", 0.48), hullHi = ramp("#ffe26a", 0.34), bandR = ramp("#df3f3a", 0.48);
  const metal = ramp("#647892", 0.52), lens = flat("#66e8ff"), waveA = flat("#42c6ff"), waveB = flat("#a8f4ff");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const bob = Math.sin(ph) * 1.8;
    const zc = 13.5 + bob;

    // 腹面からリズムよく広がる3段の立体音波リング（水色エコー）
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48;
      if (p > 0.92) continue;
      const wz = zc - 11.5 - p * 23.0;
      const wr = 5.2 + p * 11.8;
      const th = 1.65;
      const mat = p < 0.45 ? waveB : waveA;
      S.cyl(0, 0, wz - 0.8, wz + 0.8, wr, wr, mat, (x, y) => {
        const d = Math.hypot(x, y);
        return (d >= wr - th && d <= wr) ? mat : null;
      });
    }

    // 流線型の黄色いソナーポッド本体（+Yが機首、-Yが尾翼）
    S.grp(() => {
      S.rod([0, -14.5, zc], [0, 14.5, zc], 7.8, 8.6, hull, (lx, ly, lz) => {
        if (lz > 6.5 && lz < 11.2) return bandR;
        if (Math.abs(lz - 16.5) < 0.8 || Math.abs(lz - 22.5) < 0.8) return metal;
        return lz > 18 && lx < 0 ? hullHi : hull;
      });
      // 丸い先端グレーノーズと光る水色センサー
      S.ell(0, 14.5, zc, 8.5, 8.2, 8.5, metal);
      S.ell(0, 21.8, zc, 3.0, 2.0, 3.0, lens);
      // 尾部の先細りコーン
      S.rod([0, -14.0, zc], [0, -24.0, zc], 7.8, 3.2, hull, (lx, ly, lz) => lz > 6.5 ? metal : hull);
    });

    // 尾部の十字安定翼（4枚の立体フィン）
    S.grp(() => {
      S.box(0, -19.2, zc + 7.2, 1.35, 5.2, 5.0, metal);
      S.box(0, -19.2, zc - 6.8, 1.35, 4.4, 4.2, metal);
      S.box(7.8, -19.2, zc, 5.0, 5.0, 1.35, metal);
      S.box(-7.8, -19.2, zc, 5.0, 5.0, 1.35, metal);
    }, true);

    // 腹面のソナー発信トランスデューサ
    S.cyl(0, 3.5, zc - 10.6, zc - 6.5, 4.2, 4.8, metal);
    S.ball([0, 3.5, zc - 10.8], 2.0, (t % 16 < 5) ? waveB : lens);

    if (t % 16 < 3) S.spark([0, 19, zc + 6], 1, WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return acoustic_echo_sonar_iso;
},
function(){
const dried_madder_root_bundle_iso = (() => {
  // 赤い染料の茜の根の乾燥束 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40;
  const K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 18, 36], L = [255, 244, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#281620"), WHITE = hx("#ffffff"), GLINT = hx("#ffc89e");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      const rm = Math.max(r0, r1);
      const ax0 = OX + K * (a[0] - a[1]), ay0 = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx0 = OX + K * (b[0] - b[1]), by0 = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const pad = K * rm * 1.48 + 1.8;
      const bb = [Math.min(ax0, bx0) - pad, Math.max(ax0, bx0) + pad, Math.min(ay0, by0) - pad, Math.max(ay0, by0) + pad];
      const dl2 = (bx0 - ax0) * (bx0 - ax0) + (by0 - ay0) * (by0 - ay0) || 1;
      const seg = [ax0, ay0, bx0, by0, dl2, pad * pad];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], bb, seg, q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(rm, L / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GLINT]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
  const scol = new Uint32Array(len), slin = new Uint32Array(len);
  const sdep = new Float32Array(len), soid = new Int16Array(len), shard = new Uint8Array(len);
  let staticReady = false;

  function rasterPrims() {
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.bb) {
        xa = Math.max(2, Math.floor(p.bb[0])); xb = Math.min(size - 3, Math.ceil(p.bb[1]));
        ya = Math.max(2, Math.floor(p.bb[2])); yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      const M = p.M, seg = p.seg, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (seg) {
            const dx0 = seg[2] - seg[0], dy0 = seg[3] - seg[1];
            const u = Math.max(0, Math.min(1, ((x + 0.5 - seg[0]) * dx0 + (y + 0.5 - seg[1]) * dy0) / seg[4]));
            const ex0 = x + 0.5 - (seg[0] + u * dx0), ey0 = y + 0.5 - (seg[1] + u * dy0);
            if (ex0 * ex0 + ey0 * ey0 > seg[5]) continue;
          }
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function render(t) {
    if (!staticReady) {
      prims = []; nid = 0; gid = 0; strong = false;
      buildStatic(S);
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      rasterPrims();
      scol.set(col); slin.set(lin); sdep.set(dep); soid.set(oid); shard.set(hard);
      staticReady = true;
    }
    prims = []; sparks = []; nid = 50; gid = 0; strong = false;
    buildDyn(t, S);
    col.set(scol); lin.set(slin); dep.set(sdep); oid.set(soid); hard.set(shard); buf.fill(0);
    rasterPrims();
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { c = lin[j]; break; }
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

  const madderA = ramp("#b83e2a", 0.54), madderB = ramp("#942d22", 0.56), madderC = ramp("#cf5838", 0.48);
  const cut = ramp("#f0bf7a", 0.36), twine = ramp("#efe8d2", 0.38), twineDk = ramp("#ccbda2", 0.4);
  const roots = [
    [-4.2, -3.5, 2.8, 0], [0.2, -4.5, 2.6, 1], [4.5, -2.5, 2.5, 2],
    [-5.0, 1.5, 2.4, 2], [-1.0, 0.2, 2.9, 0], [3.6, 1.8, 2.5, 1],
    [-2.5, 4.4, 2.3, 1], [1.8, 4.5, 2.4, 0], [0.0, -1.2, 2.6, 2]
  ];

  function buildStatic(S) {
    // 茜の乾燥根9本を中央でぎゅっと束ねた立体配置
    const mats = [madderA, madderB, madderC];
    for (const r of roots) {
      const m = mats[r[3]];
      const mx = r[0] * 0.72, mz = r[1] * 0.72;
      const a = [mx + r[0] * 0.9, 22.0 + (r[3] - 1) * 1.6, -12.0 + mz + r[1] * 1.0];
      const b = [mx + r[0] * 1.15, -23.0 + (1 - r[3]) * 1.5, 12.0 + mz + r[1] * 1.15];
      const pat = (lx, ly, lz, nx, ny, nz) => {
        if (Math.abs(ny) > 0.45 && (lz < 1.2 || lz > 47.0)) return cut;
        return Math.sin(lz * 0.65 + r[3]) > 0.82 ? madderB : m;
      };
      S.rod(a, b, r[2], r[2] * 0.86, m, pat);
    }

    // 中央を縛る白い麻紐（3重ラップ＋結び目）
    S.grp(() => {
      S.rod([0, 3.6, -1.9], [0, -3.6, 1.9], 8.2, 8.2, twine, (lx, ly, lz) => {
        if (Math.abs(lz - 2.6) < 0.65 || Math.abs(lz - 5.4) < 0.65) return twineDk;
        return twine;
      });
      // 蝶結びの輪と中央ノット（根束の上にくっきり映える）
      S.ell(-3.4, 5.2, 7.6, 4.0, 2.6, 2.5, twine);
      S.ell(2.8, 3.8, 8.2, 3.6, 2.4, 2.4, twine);
      S.ball([-0.3, 5.0, 7.0], 2.5, twine);
    }, true);
  }

  function buildDyn(t, S) {
    const ph = t * Math.PI * 2 / N;
    const sway = Math.sin(ph) * 2.2;
    const sway2 = Math.sin(ph - 0.8) * 2.8;

    // そっと揺れる2本の麻紐の端
    S.grp(() => {
      const p0 = [-0.6, 6.2, 5.8];
      const p1 = [-3.2 + sway * 0.45, 9.2 + sway * 0.2, -2.5];
      const p2 = [-4.6 + sway, 10.8 + sway * 0.4, -10.0];
      S.rod(p0, p1, 1.65, 1.35, twine);
      S.rod(p1, p2, 1.35, 1.05, twine);

      const q0 = [0.8, 6.2, 5.8];
      const q1 = [2.8 + sway2 * 0.45, 8.8, -3.5];
      const q2 = [4.0 + sway2, 10.2 + sway2 * 0.3, -11.5];
      S.rod(q0, q1, 1.6, 1.3, twineDk);
      S.rod(q1, q2, 1.3, 1.0, twineDk);
    }, true);

    if (t >= 18 && t <= 22) S.spark([-2, -14, 10], t === 20 ? 2 : 1, GLINT);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dried_madder_root_bundle_iso;
},
function(){
const diagnostic_charger_dock_iso = (() => {
  // 充電台に立つ二連の診察ライト 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;
  const K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [38, 30, 58], L = [255, 255, 248];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#221b30"), WHITE = hx("#ffffff"), CYAN_GL = hx("#c8fbff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || CYAN_GL]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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

  const bodyW = ramp("#edf2f9", 0.38), dockRim = ramp("#c6d2e2", 0.44), well = ramp("#30384e", 0.5);
  const navy = ramp("#364564", 0.52), teal = ramp("#2cc4c8", 0.44), bulb = ramp("#96ecff", 0.28);
  const bulbGlow = flat("#e0feff"), ledOff = ramp("#266c44", 0.5), ledMid = flat("#3ee278"), ledHi = flat("#c8ffce");

  function wand(x0, y0, z0, dx, dy, glow) {
    const p1 = [x0 + dx * 0.42, y0 + dy * 0.42, z0 + 14.5];
    const p2 = [x0 + dx * 0.85, y0 + dy * 0.85, z0 + 30.5];
    const p3 = [x0 + dx, y0 + dy, z0 + 36.2];
    S.grp(() => {
      S.rod([x0, y0, z0], p1, 4.1, 3.8, navy, (lx, ly, lz) => lz > 12.2 ? bodyW : navy);
      S.rod(p1, p2, 3.8, 3.5, teal, (lx, ly, lz) => {
        if (lz > 13.8) return bodyW;
        if (Math.abs(lz - 4) < 0.7 || Math.abs(lz - 8) < 0.7) return bodyW;
        return teal;
      });
      S.rod(p2, p3, 3.5, 4.2, bodyW);
      S.ball([p3[0] + dx * 0.08, p3[1] + dy * 0.08, p3[2] + 3.2], 5.1, glow > 0.75 ? bulbGlow : bulb);
    }, true);
  }

  function build(t, S) {
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 24);
    const ledMat = glow > 0.78 ? ledHi : glow > 0.35 ? ledMid : ledOff;

    // 清潔感のある丸形充電スタンド台
    S.cyl(0, 0, -2.5, 5.2, 20.5, 19.6, bodyW, (x, y, z) => {
      if (z < 0.5) return dockRim;
      return bodyW;
    });
    S.cyl(0, 0, 5.0, 7.6, 19.6, 17.8, dockRim, (x, y, z, nx, ny, nz) => nz > 0.6 ? bodyW : dockRim);
    // 二つの差込ソケット穴のリング
    S.cyl(-9.5, 1.5, 6.2, 9.2, 6.2, 5.6, bodyW, (x, y, z, nx, ny, nz) => nz > 0.6 ? well : bodyW);
    S.cyl(9.5, -1.5, 6.2, 9.2, 6.2, 5.6, bodyW, (x, y, z, nx, ny, nz) => nz > 0.6 ? well : bodyW);

    // 前面で優しく明滅する緑の充電ランプ
    S.rod([0, 18.0, 3.0], [0, 20.2, 3.0], 2.5, 2.2, ledMat);

    // 二本の清潔な診察用ライト（少し外側に開く立体配置）
    wand(-9.5, 1.5, 8.2, -3.6, 0.8, glow);
    wand(9.5, -1.5, 8.2, 3.6, -0.8, glow);

    if (glow > 0.85) {
      S.spark([-13.5, 2.5, 50], t % 24 === 6 ? 2 : 1, WHITE);
      S.spark([13.5, -2.5, 50], t % 24 === 6 ? 2 : 1, CYAN_GL);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return diagnostic_charger_dock_iso;
},
function(){
const street_solar_beacon_stud_iso = (() => {
  // 先端が光る太陽光ロードスタッド 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [18, 16, 30], L = [220, 232, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.5)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#14121f"), WHITE = hx("#ffffff"), GLOW = hx("#ffe97d");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function polyPlanesX(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ey = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ey, ez); ey /= l; ez /= l;
      const a = ez, b = -ey;
      out.push([0, a, b, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    xpr(x0, x1, pts, mat, pat) {
      const cap = [[1, 0, 0, x1], [-1, 0, 0, -x0]];
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: polyPlanesX(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
    },
    rod(a, b, r0, r1, mat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat });
    },
    ball(p, r, mat) { add(2, { c: p, e: [r, r, r], r, mat }); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GLOW]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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

  const asphalt = ramp("#303646", 0.54), bezel = ramp("#4a5268", 0.48), solar = ramp("#203a6e", 0.48);
  const grid = flat("#6f9ee0"), solarGl = flat("#a8d4ff");
  const ledOff = ramp("#a46416", 0.5), ledOn = flat("#ffbe28"), ledMax = flat("#fff49e"), spill = flat("#8c6018");
  const prof = [[-13, -1], [13, -1], [13, 3.0], [7.8, 12.2], [-9.2, 12.2], [-13, 3.0]];

  function build(t, S) {
    // 3つの黄色いLEDが順にきらりと追尾点灯
    const active = Math.floor(t / 16) % 3;
    const sub = t % 16;
    const sweep = (t % 48) * 1.1 - 24;

    // 頑丈な黒い台形ロードスタッド本体
    S.xpr(-18.2, 18.2, prof, asphalt, (x, y, z, nx, ny, nz) => {
      if (nz > 0.85 && Math.abs(x) < 13.8 && y > -7.2 && y < 5.6) {
        if (Math.abs((x + y * 0.5) - sweep) < 2.2) return solarGl;
        if (((Math.floor(x + 20) % 5) === 0) || ((Math.floor(y + 12) % 4) === 0)) return grid;
        return solar;
      }
      if (nz < 0.85 && ny > 0.45 && z < 3.4) {
        const lx = active === 0 ? -10 : active === 1 ? 0 : 10;
        if (Math.abs(x - lx) < 4.5 && sub < 11) return spill;
      }
      return Math.abs(x) > 15.8 && z > 2 ? bezel : asphalt;
    });

    // 両端のアンカーボルト頭
    for (const bx of [-14.8, 14.8]) {
      S.cyl(bx, 10.6, 1.5, 4.4, 1.8, 1.5, bezel);
      S.cyl(bx, -10.8, 1.5, 4.4, 1.8, 1.5, bezel);
    }

    // 正面斜面に並ぶ3つの黄色い発光LEDランプ
    const xs = [-10.0, 0.0, 10.0];
    for (let i = 0; i < 3; i++) {
      const lit = i === active && sub < 12;
      const peak = i === active && sub >= 3 && sub <= 7;
      S.rod([xs[i], 10.0, 7.6], [xs[i], 11.4, 8.2], 3.3, 3.0, bezel);
      S.ball([xs[i], 11.2, 8.1], 2.7, peak ? ledMax : lit ? ledOn : ledOff);
      if (peak) S.spark([xs[i], 12.6, 8.8], sub === 5 ? 2 : 1, GLOW);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return street_solar_beacon_stud_iso;
},
function(){
const electric_scalp_massager_iso = (() => {
  // 四本爪の電動ヘッドスパ家電 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41;
  const K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [46, 30, 56], L = [255, 252, 238];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251a2e"), WHITE = hx("#ffffff"), SKY = hx("#c8f8ff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || SKY]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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

  const pearl = ramp("#f4f3f6", 0.36), gold = ramp("#d8b66c", 0.48), goldHi = ramp("#f4dfa0", 0.36);
  const claw = ramp("#5ab4f4", 0.46), clawHi = ramp("#94dcff", 0.36), btnGlow = flat("#8cf2ff");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const bob = Math.sin(ph * 2) * 1.1;

    // 4本の柔らかい青いシリコン揉み爪（立体的に円回転）
    for (let i = 0; i < 4; i++) {
      const a = ph + i * Math.PI * 0.5;
      const sway = Math.sin(ph * 2 + i * 1.57) * 2.2;
      const rx = Math.cos(a) * 12.2, ry = Math.sin(a) * 12.2;
      const kx = Math.cos(a) * (15.0 + sway * 0.4), ky = Math.sin(a) * (15.0 + sway * 0.4);
      const tx = Math.cos(a + 0.2) * (13.8 + sway * 0.6), ty = Math.sin(a + 0.2) * (13.8 + sway * 0.6);
      const dz = Math.cos(ph * 2 + i * 1.57) * 1.8;
      S.grp(() => {
        S.rod([rx, ry, -1.5 + bob], [kx, ky, -12.5 + bob + dz * 0.4], 4.4, 3.6, claw);
        S.rod([kx, ky, -12.5 + bob + dz * 0.4], [tx, ty, -21.5 + bob + dz], 3.5, 2.7, clawHi);
        S.ball([tx, ty, -22.2 + bob + dz], 3.1, claw);
      }, true);
    }

    // 下部の金縁リング＋白金ボディ
    S.cyl(0, 0, -4.2 + bob, 1.8 + bob, 15.8, 17.6, gold);
    S.cyl(0, 0, 1.8 + bob, 11.2 + bob, 18.2, 18.8, gold, (x, y, z) => z > 9.4 + bob || z < 3.4 + bob ? goldHi : gold);
    // 丸い白いエルゴノミクスドーム持ち手
    S.ell(0, 0, 11.4 + bob, 18.4, 18.4, 19.6, pearl, (x, y, z) => z < 11.0 + bob ? null : pearl);

    // 正面で光る青い電源ボタン
    S.rod([0, 16.5, 16.0 + bob], [0, 19.4, 17.2 + bob], 4.6, 4.2, goldHi);
    S.ball([0, 19.6, 17.4 + bob], 3.1, (t % 18 < 6) ? btnGlow : clawHi);

    if (t % 18 >= 2 && t % 18 <= 5) S.spark([-7, 11, 27 + bob], t % 18 === 3 ? 2 : 1, WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_scalp_massager_iso;
}
]);
