window.pixelBatch("9001-iso",[
function(){
const cloth_white_tshirt_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = sh ? rgb(sh) : [52, 18, 58], L = hi ? rgb(hi) : [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const WHT = ["#8c9db8", "#b3c0d4", "#d6e0ed", "#eef3fa", "#fffefd"].map(hx);
  const INN = ["#323c54", "#465473", "#5d6e91", "#7889ad", "#94a6c9"].map(hx);
  const BLU = ramp("#2c62bd", 0.52, "#132959", "#a3d3ff");
  const BREEZE = hx("#b8d4f0"), BREEZE_L = hx("#eaf5ff");

  let prims = [], sparks = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 0][t], c); } },
    wisp(x, y, n, c) { for (let i = 0; i < n; i++) sparks.push([x + i, y, 0, c, 1]); }
  };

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const sway = Math.sin(a);
    const wave = Math.sin(a * 2);
    const bob = Math.sin(a * 2) * 0.6;

    // Torso stacked slightly rounded slabs swaying gently toward the hem
    const torsoPat = (x, y, z, i, nz) => {
      if (z < -15.6 && z > -16.6) return ((Math.round(x + y) & 1) === 0) ? [WHT[0], WHT[1], WHT[2], WHT[3], WHT[4]] : WHT;
      const ripple = Math.sin(x * 0.42 + a + z * 0.08);
      if (ripple < -0.78 && y > 4 && z < 4) return [WHT[0], WHT[0], WHT[1], WHT[2], WHT[3]];
      return WHT;
    };

    // Main chest/back torso volume: crisp smooth cotton silhouette (no horizontal ribs!)
    S.grp(() => {
      S.box(0, 0, -2.5 + bob, 11.4, 6.8, 12.2, WHT, torsoPat);
      S.cyl(-10.2, 0, -14.7 + bob, 9.7 + bob, 5.2, 5.2, WHT, torsoPat);
      S.cyl(10.2, 0, -14.7 + bob, 9.7 + bob, 5.2, 5.2, WHT, torsoPat);
      // Subtle stitched bottom hem cuff band gently swaying
      const hemDx = sway * 1.4;
      S.rot(Rz(sway * 0.045), [0, 0, -16.5 + bob], [hemDx, 0, 0]);
      S.box(0, 0, -17.2 + bob, 11.6, 7.0, 2.8, [WHT[0], WHT[1], WHT[2], WHT[3], WHT[3]]);
      S.cyl(-10.2, 0, -20.0 + bob, -14.4 + bob, 5.4, 5.3, WHT);
      S.cyl(10.2, 0, -20.0 + bob, -14.4 + bob, 5.4, 5.3, WHT);
      S.end();
    });

    // Rounded smooth shoulders cap bar
    S.grp(() => {
      S.ell(-10.2, 0, 11.6 + bob, 6.2, 6.6, 3.6, WHT);
      S.ell(10.2, 0, 11.6 + bob, 6.2, 6.6, 3.6, WHT);
      S.box(0, 0, 10.6 + bob, 11.2, 6.5, 3.2, WHT);
    });

    // Ribbed crew-neck collar ring with deep dark inner neck opening!
    S.line_(() => {
      S.tube(0, 0.2, 12.6 + bob, 16.8 + bob, 7.8, 7.6, 2.0, 13.4 + bob, WHT, (x, y, z, inn) => {
        if (inn) return INN;
        const rib = (Math.round(Math.atan2(y, x) * 10) & 1) === 0;
        return rib ? WHT : [WHT[0], WHT[1], WHT[1], WHT[2], WHT[3]];
      });
      S.ell(0, 0.2, 13.6 + bob, 5.6, 5.4, 1.0, INN);
    });

    // Left short sleeve (viewer left-back, angled clearly OUTWARD -x!)
    S.line_(() => {
      const slAngL = 0.88 + Math.sin(a - 0.8) * 0.08;
      S.rot(mul(Ry(slAngL), Rz(-0.12)), [-12.5, 0, 11.2 + bob], [0, 0, 0]);
      S.tube(-12.5, 0, -2.5 + bob, 11.2 + bob, 5.8, 6.2, 1.8, -1.0 + bob, WHT, (x, y, z, inn) => {
        if (inn) return INN;
        return z < 0.2 + bob ? [WHT[0], WHT[1], WHT[2], WHT[3], WHT[3]] : WHT;
      });
      S.end();
    });

    // Right short sleeve (viewer front-right, angled clearly OUTWARD +x!)
    S.line_(() => {
      const slAngR = -0.88 + Math.sin(a) * 0.08;
      S.rot(mul(Ry(slAngR), Rz(0.12)), [12.5, 0, 11.2 + bob], [0, 0, 0]);
      S.tube(12.5, 0, -2.5 + bob, 11.2 + bob, 5.8, 6.2, 1.8, -1.0 + bob, WHT, (x, y, z, inn) => {
        if (inn) return INN;
        return z < 0.2 + bob ? [WHT[0], WHT[1], WHT[2], WHT[3], WHT[3]] : WHT;
      });
      S.end();
    });

    // Cute small blue emblem badge on the angled front-right chest (+y face)
    S.line_(() => {
      S.ell(5.5, 7.2, 3.8 + bob, 2.5, 1.0, 2.5, BLU);
    });
    const bPal = { B: hx("#132959"), W: WHITE, L: hx("#a3d3ff") };
    S.stamp([5.5, 8.2, 4.0 + bob], [".L.", "LWL", ".B."], bPal, 4);

    // Subtle crisp breeze streak wisps dancing past the white tee
    const p1 = (t % N) / N;
    if (p1 < 0.65) {
      const wx = Math.round(54 + p1 * 14);
      if (wx < 72) S.wisp(wx, 50, 4, p1 < 0.35 ? BREEZE_L : BREEZE);
    }
    const p2 = ((t + 24) % N) / N;
    if (p2 < 0.58) {
      const wx = Math.round(8 + p2 * 13);
      if (wx < 24) S.wisp(wx, 44, 4, p2 < 0.3 ? BREEZE : BREEZE_L);
    }

    S.tw(t, 14, [5.8, 10.2, 5.2 + bob], hx("#bfe3ff"));
  }

  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[4], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { if (!buf[q[1] * size + q[0]]) put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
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
return cloth_white_tshirt_iso;
},
function(){
const cloth_blue_jeans_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 0.97;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = sh ? rgb(sh) : [20, 26, 56], L = hi ? rgb(hi) : [184, 214, 250];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const DEN = ["#172545", "#243d70", "#355c9e", "#5282c9", "#87b4ed"].map(hx);
  const DEN_F = ["#1f325c", "#30508a", "#4775ba", "#6e9ee0", "#a6ccf5"].map(hx);
  const DEN_D = ["#111930", "#192647", "#243866", "#35508c", "#4e70b5"].map(hx);
  const STITCH = ramp("#e88c30", 0.45, "#6b320c", "#ffe082");
  const BRASS = ramp("#d9a22b", 0.48, "#52320b", "#fff5a8");

  let prims = [], sparks = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c); } }
  };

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const swayL = Math.sin(a) * 1.6;
    const swayR = Math.sin(a - 0.65) * 1.6;
    const sheenZ = -26 + ((t * 1.45) % 58);

    const denimPat = (side) => (x, y, z, inn) => {
      if (inn) return DEN_D;
      // Hem stitch & cuffed bottom roll
      if (z < -20.8 && z > -21.9) return STITCH;
      if (z < -21.9) return DEN_D;
      // Moving subtle sheen band across denim thighs
      if (Math.abs(z - sheenZ) < 2.2 && y > 1) return DEN_F;
      // Stonewash thigh fade on front of leg
      const cx = side * 7.0;
      if (y > 2.2 && Math.abs(x - cx) < 3.4 && z > -14 && z < 8) return DEN_F;
      // Outseam dashed orange stitch hints
      if (Math.abs(x - side * 13.0) < 0.9 && (Math.round(z) % 3 === 0) && z > -20) return STITCH;
      // Subtle denim twill diagonal grain
      if ((Math.round(x + z) & 3) === 0) return DEN_F;
      return DEN;
    };

    // Left leg (-x)
    S.grp(() => {
      S.rot(Rz(swayL * 0.03), [-7.2, 0, 8], [swayL * 0.5, 0, 0]);
      S.cyl(-7.2, 0, -23.5, 7.5, 5.9, 7.1, DEN, denimPat(-1));
      // Rolled darker denim cuff base rim
      S.cyl(-7.2, 0, -24.5, -21.5, 6.3, 6.1, DEN, (x, y, z) => (z > -22.2 && (Math.round(x + y) & 1) === 0) ? STITCH : DEN_D);
      S.end();
    });

    // Right leg (+x)
    S.grp(() => {
      S.rot(Rz(swayR * 0.03), [7.2, 0, 8], [swayR * 0.5, 0, 0]);
      S.cyl(7.2, 0, -23.5, 7.5, 5.9, 7.1, DEN, denimPat(1));
      S.cyl(7.2, 0, -24.5, -21.5, 6.3, 6.1, DEN, (x, y, z) => (z > -22.2 && (Math.round(x + y) & 1) === 0) ? STITCH : DEN_D);
      S.end();
    });

    // Pelvis / hip block connecting legs seamlessly
    S.grp(() => {
      S.box(0, 0, 12.2, 13.5, 7.2, 6.8, DEN, (x, y, z) => {
        // Center zipper fly orange seam
        if (y > 6.5 && x > -0.8 && x < 0.8 && z > 6.8 && z < 18.2) return (Math.round(z) & 1) === 0 ? STITCH : DEN_D;
        // Front scoop pocket curve outlines (+y face)
        if (y > 6.3 && z > 10.5 && z < 19.0) {
          const dL = Math.hypot(x + 12.8, z - 18.5);
          const dR = Math.hypot(x - 12.8, z - 18.5);
          if (dL > 5.2 && dL < 6.2 || dR > 5.2 && dR < 6.2) return STITCH;
          if (dL < 5.2 || dR < 5.2) return DEN_D;
        }
        return (Math.round(x + z) & 3) === 0 ? DEN_F : DEN;
      });
      // Rounded hip sides
      S.ell(-11.0, 0, 12.5, 4.4, 7.5, 7.0, DEN, denimPat(-1));
      S.ell(11.0, 0, 12.5, 4.4, 7.5, 7.0, DEN, denimPat(1));
    });

    // Hollow Waistband top tube with dark inner back lining!
    S.line_(() => {
      S.tube(0, 0, 17.8, 22.8, 13.6, 13.6, 2.2, 18.6, DEN, (x, y, z, inn) => {
        if (inn) return DEN_D;
        if ((Math.abs(z - 18.8) < 0.5 || Math.abs(z - 21.8) < 0.5) && (Math.round(x + y) & 1) === 0) return STITCH;
        return DEN;
      });
      S.ell(0, 0, 18.8, 11.2, 6.2, 0.9, DEN_D);
    });

    // Belt loops wrapping around waistband rim
    S.line_(() => {
      for (const [lx, ly] of [[-9.8, 5.2], [-4.8, 7.6], [4.8, 7.6], [10.6, 4.5]]) {
        S.box(lx, ly, 20.3, 1.0, 1.2, 2.8, DEN_F, (x, y, z) => (z < 18.4 || z > 22.2) ? STITCH : DEN_F);
      }
      // Glossy brass front button
      S.ell(0, 8.6, 20.3, 1.9, 1.0, 1.9, BRASS);
      // Tiny copper pocket rivets
      S.ell(-7.6, 8.1, 17.2, 0.9, 0.7, 0.9, STITCH);
      S.ell(7.6, 8.1, 17.2, 0.9, 0.7, 0.9, STITCH);
    });

    // Orange curved pocket stitch lines drawn crisply on front
    const stCol = hx("#ffba54");
    S.line([-7.0, 8.4, 17.4], [-11.5, 6.8, 12.6], stCol, 4);
    S.line([7.0, 8.4, 17.4], [11.5, 6.8, 12.6], stCol, 4);
    S.tw(t, 10, [0, 9.2, 20.8], hx("#fff3a3"));
    S.tw(t, 28, [-7.2, 6.6, -2.0], hx("#b8d9ff"));
  }

  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        if ((k & 1) === 1) continue;
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4])) put(x, y, s[3]);
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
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
return cloth_blue_jeans_iso;
},
function(){
const cloth_hoodie_gray_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 0.95;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const GRY = ["#485063", "#6d778f", "#98a2b8", "#c5cddb", "#ebeff7"].map(hx);
  const GRY_D = ["#373d4d", "#555e73", "#7b859c", "#a3adc2", "#cdd5e3"].map(hx);
  const INN = ["#212636", "#31374a", "#434b63", "#58627d", "#6f7b99"].map(hx);
  const CORD = ["#9ca6bd", "#c9d2e3", "#e6ebf5", "#f5f7fc", "#fffefd"].map(hx);
  const MET = ["#59647d", "#8d9ab3", "#c2cde0", "#e6edf7", "#ffffff"].map(hx);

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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.25));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }, true);
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); } }
  };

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const swL = Math.sin(a);
    const swR = Math.sin(a + 0.85);
    const bob = Math.sin(a) * 0.55;
    const slSw = Math.sin(a - 0.5) * 0.06;

    const heath = (x, y, z, inn) => {
      if (inn) return INN;
      const f = ((Math.round(x * 7 + y * 13 + z * 19)) & 7) === 0;
      return f ? GRY_D : GRY;
    };

    // Main plump boxy sweatshirt torso
    S.grp(() => {
      S.box(0, 0, -4.5 + bob, 13.0, 8.2, 13.5, GRY, heath);
      S.ell(-11.0, 0, -4.5 + bob, 4.2, 8.6, 13.2, GRY, heath);
      S.ell(11.0, 0, -4.5 + bob, 4.2, 8.6, 13.2, GRY, heath);
      S.ell(0, -1.0, 8.2 + bob, 13.8, 8.0, 4.2, GRY, heath);
      // Thick ribbed waist hem cuff
      S.box(0, 0, -17.8 + bob, 12.6, 8.0, 2.8, GRY_D, (x, y, z) => (Math.round(x + y) & 1) === 0 ? GRY_D : GRY);
    });

    // Long cozy curved sleeves angled clearly OUTWARD from shoulders!
    for (const sd of [-1, 1]) {
      S.line_(() => {
        S.rot(mul(Ry(-sd * (0.58 + slSw * sd)), Rz(sd * 0.12)), [sd * 12.4, 0, 7.2 + bob], [0, 0, 0]);
        S.cyl(sd * 12.4, 0, -14.0 + bob, 7.2 + bob, 4.7, 5.7, GRY, heath);
        // Ribbed sleeve cuff
        S.tube(sd * 12.4, 0, -17.0 + bob, -13.6 + bob, 4.3, 4.7, 1.5, -15.8 + bob, GRY_D, (x, y, z, inn) => inn ? INN : ((Math.round(x + y) & 1) === 0 ? GRY_D : GRY));
        S.end();
      });
    }

    // Large raised front kangaroo pocket with dark angled side openings
    S.line_(() => {
      S.box(0, 8.7, -9.2 + bob, 8.2, 1.6, 5.4, GRY, heath);
      // Dark angled side hand slits
      S.box(-8.0, 8.6, -9.6 + bob, 1.0, 1.4, 3.8, INN);
      S.box(8.0, 8.6, -9.6 + bob, 1.0, 1.4, 3.8, INN);
    });

    // Chunky plump 3D hood resting atop shoulders with hollow dark neck opening!
    S.line_(() => {
      S.ell(0, -2.5, 14.2 + bob, 11.2, 9.2, 8.8, GRY, heath);
      S.tube(0, 0.5, 9.6 + bob, 18.8 + bob, 9.6, 8.6, 2.3, 10.6 + bob, GRY, (x, y, z, inn) => inn ? INN : heath(x, y, z, false));
      S.ell(0, 0.2, 10.8 + bob, 6.2, 5.8, 1.4, INN);
      // Slight cozy hood rim crest over the back
      S.ell(0, -4.8, 19.6 + bob, 8.2, 4.8, 4.0, GRY, heath);
    });

    // Metal drawstring eyelets
    S.line_(() => {
      S.ell(-3.4, 8.8, 8.2 + bob, 1.1, 0.9, 1.1, MET);
      S.ell(3.4, 8.8, 8.2 + bob, 1.1, 0.9, 1.1, MET);
    });

    // Swinging ivory drawstrings + metallic aglet tips!
    const lEnd = [-3.4 + swL * 3.1, 9.8 + Math.abs(swL) * 0.4, -3.5 + bob];
    const rEnd = [3.4 + swR * 3.2, 9.8 + Math.abs(swR) * 0.4, -4.8 + bob];
    S.chain([[-3.4, 9.3, 8.0 + bob], [-3.4 + swL * 1.1, 9.8, 2.2 + bob], lEnd], 1.15, 1.05, CORD);
    S.chain([[3.4, 9.3, 8.0 + bob], [3.4 + swR * 1.2, 9.8, 1.6 + bob], rEnd], 1.15, 1.05, CORD);
    S.line_(() => {
      S.ell(lEnd[0], lEnd[1], lEnd[2] - 1.1, 1.0, 1.0, 1.4, MET);
      S.ell(rEnd[0], rEnd[1], rEnd[2] - 1.1, 1.0, 1.0, 1.4, MET);
    });

    S.tw(t, 18, [-3.4, 10.0, 9.4 + bob], hx("#e6f0ff"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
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
return cloth_hoodie_gray_iso;
},
function(){
const cloth_knit_beanie_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 47, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const RED = ["#591224", "#8c1d33", "#c4293d", "#e85458", "#ff9d91"].map(hx);
  const RED_D = ["#450e1c", "#6e1528", "#9e1f32", "#c93844", "#f0736e"].map(hx);
  const WHT = ["#9aa6bf", "#c5cfe0", "#e3e9f2", "#f5f7fc", "#fffefd"].map(hx);
  const INN = ["#360c18", "#4d1222", "#66182c", "#7f2036", "#962a42"].map(hx);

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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c]); } }
  };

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const tilt = Math.sin(a) * 0.06;
    const pomDx = Math.sin(a) * 2.8;
    const pomDy = -Math.sin(a) * 1.4;
    const pomDz = Math.abs(Math.sin(a)) * 1.4;

    const ribPat = (freq) => (x, y, z, inn) => {
      if (inn) return INN;
      const ang = Math.atan2(y, x);
      const wave = Math.sin(ang * freq);
      const stitch = ((Math.round(z) & 1) === 0);
      if (wave < -0.25) return RED_D;
      if (wave > 0.45 && stitch) return [RED[1], RED[2], RED[3], RED[4], RED[4]];
      return RED;
    };

    S.rot(Ry(tilt), [0, 0, -4], [0, 0, 0]);
    // Main knitted red dome crown with vertical radiating knit ribs
    S.grp(() => {
      S.ell(0, 0, 4.5, 19.6, 19.6, 20.2, RED, ribPat(16));
      // Subtle gathering ridge right around crown base
      S.cyl(0, 0, -3.5, 5.5, 19.9, 19.2, RED, ribPat(16));
    });

    // Thick folded ribbed knit cuff ring wrapping around the bottom rim
    S.line_(() => {
      S.cyl(0, 0, -10.5, 1.5, 21.8, 22.2, RED, (x, y, z) => {
        if (z > 0.5 || z < -9.5) return RED_D;
        const ang = Math.atan2(y, x);
        return Math.cos(ang * 18) > 0.15 ? RED : RED_D;
      });
      // Beveled soft lower lip showing folded thickness
      S.ell(0, 0, -10.5, 21.5, 21.5, 2.2, RED_D);
    });
    S.end();

    // Fluffy scalloped white yarn pom-pom bobbing playfully on top!
    const px0 = pomDx, py0 = pomDy, pz0 = 26.8 + pomDz;
    S.line_(() => {
      S.grp(() => {
        S.ell(px0, py0, pz0, 6.2, 6.2, 5.8, WHT);
        const tufts = [
          [-4.8, 0, 0, 3.6], [4.8, 0, 0, 3.6],
          [0, -4.8, 0, 3.6], [0, 4.8, 0, 3.6],
          [-3.2, -3.2, 3.4, 3.2], [3.2, 3.2, 3.2, 3.2],
          [-3.2, 3.2, -2.5, 3.0], [3.2, -3.2, -2.5, 3.0],
          [0, 0, 4.8, 3.4]
        ];
        for (const [dx, dy, dz, r] of tufts) {
          S.ell(px0 + dx, py0 + dy, pz0 + dz, r, r, r, WHT);
        }
      });
    });

    S.tw(t, 12, [px0 - 7.5, py0 + 6.5, pz0 + 3.5], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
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
return cloth_knit_beanie_iso;
},
function(){
const cloth_striped_scarf_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 38, K = 0.91;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const RED = ["#5e1322", "#8f1e30", "#c42d3b", "#e65252", "#ff9185"].map(hx);
  const CRM = ["#9c8369", "#bfa586", "#e0cba8", "#f5e8ce", "#fff9ea"].map(hx);
  const INN = ["#3b0c16", "#541320", "#6e1b2a", "#872334", "#9e2b3e"].map(hx);
  const FRG = ["#98a3ba", "#c5cedf", "#e3e8f2", "#f5f7fc", "#fffefd"].map(hx);
  const WISP = hx("#e8f0fa");

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.4));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    wisp(x, y, n) { for (let i = 0; i < n; i++) sparks.push([x + i, y, 0, WISP, 1]); }
  };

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
    } else if (p.k === 3) {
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
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;

    // 1. Cozy thick striped neck coil (hollow donut tube!)
    S.grp(() => {
      S.tube(0, 0, 5.0, 17.5, 16.5, 16.2, 6.2, 6.2, RED, (x, y, z, inn) => {
        if (inn) return INN;
        const ang = Math.atan2(y, x) + 3.14;
        const stripe = Math.floor((ang * 3.8 + z * 0.08)) & 1;
        return stripe === 0 ? RED : CRM;
      });
      S.ell(0, 0, 6.6, 10.2, 10.2, 1.0, INN);
      // Softly rounded plush top fold ring using 12 striped segments
      for (let i = 0; i < 16; i++) {
        const th = (i / 16) * Math.PI * 2;
        const cx = Math.cos(th) * 13.0, cy = Math.sin(th) * 13.0;
        const mat = (Math.floor(i / 2) & 1) === 0 ? RED : CRM;
        S.ell(cx, cy, 17.4, 4.4, 4.4, 3.0, mat);
      }
      // Subtle folded bottom lip band
      S.tube(0, 0, 3.2, 6.0, 16.0, 16.6, 5.8, 4.0, RED, (x, y, z, inn) => {
        if (inn) return INN;
        const ang = Math.atan2(y, x) + 3.14;
        return (Math.floor(ang * 3.8) & 1) === 0 ? RED : CRM;
      });
    });

    // 2. Back hanging tail swaying softly beneath the coil
    S.grp(() => {
      const segs = 7;
      for (let j = 0; j < segs; j++) {
        const u = j / (segs - 1);
        const wave = u * u * Math.sin(a - u * 1.9 + 0.9) * 3.8;
        const z = 5.0 - u * 23.0;
        const cx = -3.8 + wave - u * 2.2;
        const cy = 12.2 + u * 2.0;
        const mat = (j & 1) === 0 ? RED : CRM;
        S.rot(Rz(u * Math.sin(a - u) * 0.14), [cx, cy, z]);
        S.box(cx, cy, z, 5.6, 2.0, 2.6, mat);
        S.end();
      }
      const bx = -6.0 + Math.sin(a - 1.9 + 0.9) * 3.8, by = 14.2;
      for (let k = -2; k <= 2; k++) {
        const fl = Math.sin(a * 2 - k * 0.8 + 0.9) * 1.6;
        S.chain([[bx + k * 2.2, by, -19.5], [bx + k * 2.2 + fl, by + 0.6, -24.5]], 1.0, 0.85, FRG);
      }
    });

    // 3. Front hanging tail (wider, bolder, fluttering cleanly forward!)
    S.line_(() => {
      S.grp(() => {
        const segs = 8;
        for (let j = 0; j < segs; j++) {
          const u = j / (segs - 1);
          const wave = u * u * Math.sin(a - u * 2.1) * 4.2;
          const z = 6.2 - u * 25.5;
          const cx = 6.5 + wave + u * 2.8;
          const cy = 13.8 + u * 1.6;
          const mat = (j & 1) === 0 ? CRM : RED;
          S.rot(Rz(u * Math.sin(a - u) * 0.16), [cx, cy, z]);
          S.box(cx, cy, z, 6.2, 2.2, 2.6, mat);
          S.end();
        }
        const fx = 9.3 + Math.sin(a - 2.1) * 4.2, fy = 15.4;
        for (let k = -2.5; k <= 2.5; k += 1.25) {
          const fl = Math.sin(a * 2 - k * 0.9) * 1.9;
          S.chain([[fx + k * 2.1, fy, -20.5], [fx + k * 2.1 + fl, fy + 0.8, -26.2]], 1.05, 0.85, FRG);
        }
      });
    });

    // 4. Chunky front wrapped overlap knot
    S.line_(() => {
      S.ell(5.4, 14.8, 7.6, 8.2, 4.4, 5.2, RED, (x) => ((Math.floor((x + 12) / 4.2) & 1) === 0) ? RED : CRM);
    });

    // Subtle crisp wind wisp
    if (t >= 8 && t < 30) {
      const wx = Math.round(55 + ((t - 8) / 22) * 14);
      if (wx < 72) S.wisp(wx, 56, 4);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      if (q[4] && !buf[q[1] * size + q[0]]) { put(q[0], q[1], q[3]); }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cloth_striped_scarf_iso;
},
function(){
const cloth_sneakers_red_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const RED = ["#591121", "#8c1b31", "#c4283b", "#e85154", "#ff968a"].map(hx);
  const RED_D = ["#450c18", "#6e1326", "#991d2f", "#c73440", "#eb6a66"].map(hx);
  const WHT = ["#8c98b3", "#b8c3d9", "#dce3f0", "#f2f5fa", "#fffefd"].map(hx);
  const GUM = ["#47332b", "#6e4e3f", "#996f56", "#bf9475", "#deb899"].map(hx);
  const INN = ["#211b2e", "#352c47", "#4b3f61", "#63557d", "#7c6d99"].map(hx);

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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.4));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    tw(f, at, p, c) { const t = (f - at + 24) % 24; if (t < 7) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0][t], c]); } }
  };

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
    } else if (p.k === 3) {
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
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function sneaker(ox, oy, oz, yaw, dark) {
    const rMat = dark ? RED_D : RED;
    S.rot(Rz(yaw), [0, 0, 0], [ox, oy, oz]);
    // 1. Gum rubber bottom outsole tread
    S.grp(() => {
      S.box(0, 0, -4.4, 14.5, 6.4, 1.3, GUM);
      S.ell(14.0, 0, -4.4, 6.2, 6.3, 1.3, GUM);
      S.ell(-13.8, 0, -4.4, 5.4, 5.7, 1.3, GUM);
    });
    // 2. Classic white thick rubber foxing midsole with red pinstripe
    S.line_(() => {
      S.grp(() => {
        const midPat = (x, y, z) => (z > -1.4 && z < -0.5) ? RED : WHT;
        S.box(0, 0, -1.6, 14.6, 6.6, 1.8, WHT, midPat);
        S.ell(14.0, 0, -1.6, 6.4, 6.4, 1.8, WHT, midPat);
        S.ell(-13.8, 0, -1.6, 5.6, 5.9, 1.8, WHT, midPat);
      });
    });
    // 3. Red canvas main upper shoe body
    S.line_(() => {
      S.grp(() => {
        S.box(-1.5, 0, 3.0, 12.2, 5.9, 3.5, rMat);
        S.ell(8.2, 0, 2.5, 7.6, 5.6, 3.4, rMat);
        S.ell(-11.8, 0, 4.0, 5.8, 5.6, 4.6, rMat);
      });
    });
    // 4. Glossy white rounded rubber toe cap
    S.line_(() => {
      S.ell(14.6, 0, 1.3, 6.1, 6.0, 3.2, WHT);
    });
    // 5. Recessed dark ankle collar cavity + shoe tongue
    S.line_(() => {
      S.tube(-9.6, 0, 4.8, 9.6, 6.2, 6.0, 1.8, 5.4, rMat, (x, y, z, inn) => inn ? INN : rMat);
      S.ell(-9.6, 0, 5.5, 4.2, 4.0, 0.8, INN);
      // Red tongue peeking up front
      S.box(-2.8, 0, 8.2, 1.4, 3.6, 2.8, rMat);
    });
    // 6. Crisp white shoelaces crisscrossing instep!
    S.line_(() => {
      for (let i = 0; i < 4; i++) {
        const lx = -0.8 + i * 3.1;
        const lz = 7.4 - i * 1.1;
        S.chain([[lx, -3.5, lz], [lx + 0.5, 0, lz + 0.7], [lx, 3.5, lz]], 1.0, 1.0, WHT);
      }
    });
    S.end();
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const stepA = Math.sin(a * 2);
    const frontZ = Math.max(0, stepA) * 5.0 + Math.min(0, stepA) * 0.8;
    const backZ = Math.max(0, -stepA) * 5.0 + Math.min(0, -stepA) * 0.8;

    // Back shoe (upper-right offset)
    sneaker(-3.5, -8.8, 3.0 + backZ, 0.36, true);
    // Front shoe (prominent front-left)
    sneaker(3.5, 7.6, -2.5 + frontZ, 0.24, false);

    S.tw(t, 8, [17.0, 8.2, 2.5 + frontZ], hx("#fff3a3"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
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
return cloth_sneakers_red_iso;
},
function(){
const cloth_baseball_cap_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 42, OY = 45, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const NVY = ["#121c38", "#1e3261", "#2e4d8f", "#4c74bd", "#8db4ed"].map(hx);
  const NVY_D = ["#0d1429", "#152345", "#213669", "#355391", "#5c82c4"].map(hx);
  const NVY_SH = ["#2a4685", "#4068b5", "#6591d9", "#9ec4f5", "#e8f3ff"].map(hx);
  const WHT = ["#a6b5cc", "#d1dbe8", "#edf2f8", "#f7f9fc", "#fffefd"].map(hx);

  function inStar(u, v) {
    let inside = false;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + i * Math.PI / 5;
      const r = (i & 1) === 0 ? 7.0 : 2.9;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    for (let i = 0, j = 9; i < 10; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c]); } }
  };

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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const tilt = Math.sin(a) * 0.08;
    const bob = Math.sin(a * 2) * 1.4;
    const sheenPos = ((t * 1.65) % 68) - 34;

    S.rot(mul(Ry(tilt), Rz(tilt * 0.7)), [0, 0, 0], [0, 0, bob]);

    // 1. 6-panel deep navy baseball cap crown hemisphere (cut cleanly at z = -4.5)
    S.grp(() => {
      S.ell(0, 0, -2.5, 18.2, 17.6, 17.8, NVY, (x, y, z) => {
        if (z < -4.2) return 0;
        // Bold crisp white 5-point star emblem mapped onto front-left panel (+y facing)!
        if (y > 8.5 && Math.abs(x) < 9.5 && z > -2.0 && z < 14.0) {
          if (inStar(x, z - 5.2)) return WHT;
        }
        // Subtle traveling sheen band across navy crown
        if (Math.abs((x + y * 0.5) - sheenPos) < 2.2) return NVY_SH;
        // 6-panel stitched seam grooves radiating from top button
        const ang = Math.atan2(y, x);
        for (let k = 0; k < 6; k++) {
          const d = Math.abs(ang - (-Math.PI + k * Math.PI / 3));
          if (d < 0.045 && Math.hypot(x, y) > 3.0) return NVY_D;
        }
        return NVY;
      });
      // Solid lower base cap so underside doesn't look hollow from side edge
      S.ell(0, 0, -4.2, 17.8, 17.2, 1.8, NVY_D);
      // Top crown fabric button
      S.ell(0, 0, 15.6, 2.7, 2.7, 1.8, NVY_SH);
    });

    // 2. Curved sweeping front visor bill extending forward-left (+y axis)!
    S.line_(() => {
      S.grp(() => {
        for (let i = 0; i <= 7; i++) {
          const u = i / 7;
          const by = 11.5 + u * 16.5;
          const bw = 13.8 * Math.sqrt(Math.max(0.28, 1 - Math.pow(u * 0.92, 2.2)));
          const bz = -3.8 - u * 2.2;
          // Arch each strip along x for authentic baseball bill curvature!
          for (let j = -3; j <= 3; j++) {
            const bx = j * (bw / 3.4);
            const drop = Math.abs(j) * 0.6;
            S.box(bx, by, bz - drop, bw / 4.2, 2.7, 1.35, NVY, (x, y, z, inn, nz) => {
              if (nz < -0.3) return NVY_D;
              if (Math.abs((x + y * 0.65) - sheenPos) < 2.2) return NVY_SH;
              if (Math.abs((Math.hypot(x, y - 6) % 3.4) - 1.7) < 0.35) return NVY_D;
              return NVY;
            });
          }
        }
      });
    });

    S.end();
    S.tw(t, 14, [-1.5, 18.0, 9.0 + bob], hx("#fff3a3"));
    S.tw(t, 32, [-1.5, 25.0, -3.5 + bob], hx("#cfe8ff"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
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
return cloth_baseball_cap_iso;
},
function(){
const cloth_rain_boots_yellow_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 0.87;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const YEL = ["#995a0e", "#cf8c17", "#f5c22c", "#ffe359", "#fff9c2"].map(hx);
  const YEL_D = ["#7d460a", "#ab7010", "#d4a01e", "#f0c93a", "#fff2a6"].map(hx);
  const NVY = ["#121b33", "#1d2e54", "#2d4980", "#496ea8", "#7ea4db"].map(hx);
  const INN = ["#291e1a", "#3d2e26", "#544035", "#6e5546", "#876a58"].map(hx);
  const DRP = ["#2d72cc", "#57a8f5", "#9ad5ff", "#d4f0ff", "#fffefd"].map(hx);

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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tw(f, at, p, c) { const t = (f - at + 24) % 24; if (t < 7) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 1, 1, 0, 0][t], c]); } }
  };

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
    } else if (p.k === 3) {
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
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function boot(ox, oy, oz, yaw, dark) {
    const ym = dark ? YEL_D : YEL;
    S.rot(Rz(yaw), [0, 0, 0], [ox, oy, oz]);
    // 1. Chunky dark navy lugged rubber sole
    S.grp(() => {
      S.box(1.5, 0, -18.5, 9.2, 6.2, 2.2, NVY);
      S.ell(10.0, 0, -18.5, 6.8, 6.1, 2.2, NVY);
      S.ell(-6.2, 0, -18.5, 5.8, 5.6, 2.2, NVY);
    });
    // 2. Glossy bulbous yellow rubber foot & rounded toe
    S.line_(() => {
      S.grp(() => {
        S.ell(7.5, 0, -13.2, 8.6, 6.1, 5.2, ym);
        S.box(0.5, 0, -13.8, 6.5, 5.6, 4.4, ym);
      });
    });
    // 3. Tall hollow waterproof yellow rubber boot shaft
    S.tube(-1.2, 0, -16.5, 11.0, 6.7, 7.6, 1.8, 6.0, ym, (x, y, z, inn) => {
      if (inn) return INN;
      // Wet vertical gloss highlight streak on front-left side
      if (y > 4.6 && x > -4.8 && x < -2.2 && z > -10 && z < 8) return [ym[3], ym[4], ym[4], ym[4], ym[4]];
      return ym;
    });
    // 4. Contrasting glossy navy collar band & pull loop tab
    S.line_(() => {
      S.tube(-1.2, 0, 10.6, 15.6, 7.9, 8.1, 1.9, 10.8, NVY, (x, y, z, inn) => inn ? INN : NVY);
      S.ell(-1.2, 0, 10.8, 6.0, 6.0, 0.9, INN);
      S.box(-9.0, 0, 15.4, 1.2, 1.6, 2.2, NVY);
    });
    S.end();
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const bob1 = Math.sin(a * 2) * 1.1;
    const bob2 = Math.sin(a * 2 + 0.9) * 1.1;

    // Back boot
    boot(-5.2, -9.8, 4.0 + bob2, 0.35, true);
    // Front boot
    boot(4.5, 7.5, -1.5 + bob1, 0.22, false);

    // Splashing glossy aqua water droplets arcing dynamically around boots!
    const drops = [
      { st: 0, p0: [15, 10, -13], v: [5, 6, 20], dur: 22, r: 2.2 },
      { st: 14, p0: [-13, -4, 6], v: [-5, -2, 16], dur: 20, r: 1.9 },
      { st: 26, p0: [10, -11, -9], v: [6, -5, 19], dur: 22, r: 2.2 },
      { st: 34, p0: [-4, 15, 4], v: [-4, 6, 15], dur: 18, r: 1.8 }
    ];
    for (const d of drops) {
      const u = ((t - d.st + N) % N) / d.dur;
      if (u >= 0 && u < 1) {
        const dx = d.p0[0] + d.v[0] * u;
        const dy = d.p0[1] + d.v[1] * u;
        const dz = d.p0[2] + d.v[2] * u - 26 * u * u;
        const sc = Math.sin(u * Math.PI) * 0.5 + 0.7;
        S.line_(() => S.ell(dx, dy, dz, d.r * sc, d.r * sc, d.r * sc * 1.25, DRP));
      }
    }

    S.tw(t, 4, [11.5, 11.0, -8.0 + bob1], hx("#d6f3ff"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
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
return cloth_rain_boots_yellow_iso;
},
function(){
const cloth_mittens_winter_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 38, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const RED = ["#5c1222", "#8f1d32", "#c42b3c", "#e85458", "#ff968a"].map(hx);
  const RED_D = ["#450c18", "#701426", "#9c1e31", "#c73440", "#ed6d68"].map(hx);
  const WHT = ["#9ca6bd", "#c7d0e0", "#e6ebf5", "#f5f7fc", "#fffefd"].map(hx);
  const CRD = ["#877360", "#b89f86", "#d9c4aa", "#f0e1cc", "#fff7eb"].map(hx);
  const INN = ["#3b0c18", "#541322", "#6e1c2e", "#87243a", "#9e2e46"].map(hx);

  let prims = [], sparks = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.4));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c]); } }
  };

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
    if (p.k === 3) {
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
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const snowPat = [
    "...W...",
    ".P.W.P.",
    "..WWW..",
    "WWWWWWW",
    "..WWW..",
    ".P.W.P.",
    "...W..."
  ];
  const sPal = { W: WHITE, P: hx("#ffd6d6") };

  function mitten(px0, py0, pz0, ang, side) {
    S.rot(Ry(ang), [0, 0, 0], [px0, py0, pz0]);
    // Plump knit red palm
    S.grp(() => {
      S.ell(0, 0, -13.5, 9.2, 6.2, 11.4, RED, (x, y, z) => ((Math.round(x + z) & 1) === 0 ? RED : RED_D));
      // Tucked thumb pointing inward
      S.ell(-side * 9.0, 0.8, -11.5, 4.0, 3.8, 5.8, RED);
    });
    // Thick fluffy cream ribbed wrist cuff (hollow opening!)
    S.line_(() => {
      S.tube(0, 0, -5.0, 2.2, 8.8, 8.6, 2.4, -4.0, WHT, (x, y, z, inn) => {
        if (inn) return INN;
        return (Math.round(Math.atan2(y, x) * 9) & 1) === 0 ? WHT : [WHT[0], WHT[0], WHT[1], WHT[2], WHT[3]];
      });
      S.ell(0, 0, -3.5, 6.2, 5.8, 0.9, INN);
    });
    S.stamp([1.2, 6.4, -13.5], snowPat, sPal, 5);
    S.end();
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const swL = Math.sin(a) * 0.14 - 0.16;
    const swR = Math.sin(a + 0.7) * 0.14 + 0.16;
    const lx = -12.0 + Math.sin(a) * 1.4, ly = -2.0;
    const rx = 12.0 + Math.sin(a + 0.7) * 1.4, ry = 3.0;
    const topZ = 21.0 + Math.sin(a * 2) * 1.8;

    // Connecting arched braided cord linking both mittens at the cuffs!
    S.chain([[lx, ly, 2.0], [lx * 0.45, ly * 0.5, 16.5], [0, 0.5, topZ], [rx * 0.45, ry * 0.5, 16.5], [rx, ry, 2.0]], 1.4, 1.4, CRD);

    mitten(lx, ly, 1.2, swL, -1);
    mitten(rx, ry, 0.4, swR, 1);

    S.tw(t, 16, [0, 1.0, topZ + 2.0], hx("#fff3ad"));
  }

  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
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
return cloth_mittens_winter_iso;
},
function(){
const cloth_knit_cardigan_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const BEI = ["#69472e", "#946a47", "#c2966a", "#e6c496", "#faebc8"].map(hx);
  const BEI_D = ["#543722", "#785335", "#a37b54", "#cca678", "#ebd2a8"].map(hx);
  const INN = ["#3b2618", "#4f3422", "#66452e", "#7d563a", "#946747"].map(hx);
  const BTN = ["#381e12", "#63361f", "#945430", "#cf8b55", "#ffcf99"].map(hx);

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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][t], c]); } }
  };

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const sway = Math.sin(a) * 1.4;
    const slSw = Math.sin(a - 0.3) * 0.06;

    // Braided cable-knit texture function
    const cable = (x, y, z, inn) => {
      if (inn) return INN;
      // Ribbed bottom waist hem
      if (z < -15.5) return (Math.round(x + y) & 1) === 0 ? BEI_D : BEI;
      // Vertical braided cable columns along front left/right panels
      if ((Math.abs(x + 7.2) < 3.0 || Math.abs(x - 7.2) < 3.0) && y > 3.5) {
        const wave = Math.sin(z * 0.72 + (x < 0 ? 0 : 1.5));
        const braid = Math.sin((x + wave * 1.1) * 1.4);
        return braid > 0.25 ? [BEI[1], BEI[2], BEI[3], BEI[4], BEI[4]] : BEI_D;
      }
      return (Math.round(x) & 1) === 0 ? BEI : BEI_D;
    };

    // Main cardigan torso body
    S.grp(() => {
      S.rot(Rz(sway * 0.03), [0, 0, 12], [sway * 0.35, 0, 0]);
      S.box(0, 0, -2.5, 13.4, 7.8, 15.2, BEI, cable);
      S.ell(-10.8, 0, -2.5, 4.4, 8.2, 14.8, BEI, cable);
      S.ell(10.8, 0, -2.5, 4.4, 8.2, 14.8, BEI, cable);
      S.ell(0, -1.0, 12.2, 13.8, 7.6, 3.8, BEI, cable);
      // Thick ribbed waist cuff hem
      S.box(0, 0, -17.8, 13.1, 7.9, 2.4, BEI_D, (x, y) => (Math.round(x + y) & 1) === 0 ? BEI_D : BEI);
      S.end();
    });

    // Long warm sleeves curving softly OUTWARD from shoulders!
    for (const sd of [-1, 1]) {
      S.line_(() => {
        S.rot(mul(Ry(-sd * (0.58 + slSw * sd)), Rz(sd * 0.12)), [sd * 12.6, 0, 11.4], [0, 0, 0]);
        S.cyl(sd * 12.6, 0, -12.5, 11.4, 4.4, 5.4, BEI, cable);
        S.tube(sd * 12.6, 0, -15.5, -12.2, 4.1, 4.5, 1.4, -14.2, BEI_D, (x, y, z, inn) => inn ? INN : ((Math.round(x + y) & 1) === 0 ? BEI_D : BEI));
        S.end();
      });
    }

    // Hollow V-neck collar opening showing cozy dark interior!
    S.line_(() => {
      S.tube(0, 0.2, 12.0, 16.5, 8.2, 8.0, 2.2, 12.8, BEI_D, (x, y, z, inn) => inn ? INN : BEI_D);
      S.ell(0, 0.2, 13.0, 5.9, 5.5, 1.1, INN);
      // Chunky ribbed V-neck placket strip down center front
      S.box(0, 8.4, -4.0, 2.4, 1.0, 13.8, BEI_D);
      S.box(-3.6, 8.0, 11.2, 1.6, 1.2, 3.6, BEI_D);
      S.box(3.6, 8.0, 11.2, 1.6, 1.2, 3.6, BEI_D);
    });

    // Glossy round wooden brown buttons down front placket!
    S.line_(() => {
      for (const bz of [5.5, -1.0, -7.5, -14.0]) {
        S.ell(0, 9.7, bz, 1.85, 0.95, 1.85, BTN);
      }
      // Cute front patch pockets on both sides!
      S.box(-7.5, 8.4, -9.2, 3.5, 1.0, 4.1, BEI_D, (x, y, z) => z > -6.0 ? BEI : BEI_D);
      S.box(7.5, 8.4, -9.2, 3.5, 1.0, 4.1, BEI_D, (x, y, z) => z > -6.0 ? BEI : BEI_D);
    });

    S.tw(t, 14, [0, 10.6, 6.0], hx("#ffcf99"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 2, ry = K * p.r * 1.2248 + 2;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((col[i - 1]) || (col[i + 1]) || (col[i - size]) || (col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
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
return cloth_knit_cardigan_iso;
}
]);
