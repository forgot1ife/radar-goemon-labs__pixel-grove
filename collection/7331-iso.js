window.pixelBatch("7331-iso",[
function(){
const plush_mushroom_house_toy_iso = (() => {
  // 扉が開く布製キノコのおうち玩具　12fps・30コマ（アイソメトリック立体）
  const size = 80, N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len);
  const sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const OX = 40, OY = 50, K = 1.13;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 22, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLOW_A = hx("#ffe88a"), GLOW_B = hx("#ffba4a");

  const stalk = ramp("#efe3cf", 0.4), gill = ramp("#dcc8aa", 0.48);
  const capRed = ramp("#cf3a40", 0.52), spot = ramp("#faf2e4", 0.26);
  const moss = ramp("#649f4c", 0.5), doorFelt = ramp("#8c5634", 0.5), doorTrim = ramp("#62371e", 0.52);
  const knobGold = ramp("#f0c248", 0.4), glowCore = flat("#fff8d6"), glowWarm = flat("#ffcf62");
  const stitch = ramp("#baa68b", 0.45);

  let prims = [], nid = 0, gid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterPrims(list, cArr, dArr, oArr, lArr, hArr) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dArr[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  // 静的なキノコ本体（クリーム色の軸＋赤い水玉傘＋草苔＋小窓＋温かい出入り口の奥）
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  // クリーム色の丸い布製キノコ軸＋ステッチ＆温かい丸窓＆光る扉の開口部
  const stalkPat = (x, y, z) => {
    if (y > 8.5 && Math.abs(x + 1.0) < 4.4 && z < 3.6 && z > -10.5) {
      return (Math.hypot(x + 1.0, z + 3.5) < 4.0) ? glowCore : glowWarm;
    }
    if (x > 8.5 && Math.hypot(y - 1.5, z + 0.5) < 3.4) {
      if (Math.abs(y - 1.5) < 0.55 || Math.abs(z + 0.5) < 0.55) return doorTrim;
      return glowCore;
    }
    if (x > 8.5 && Math.hypot(y - 1.5, z + 0.5) < 4.3) return doorTrim;
    if (Math.floor(z + 20) % 5 === 0 && (Math.floor(x + y + 40) & 3) === 0) return stitch;
    return stalk;
  };
  S.cyl(0, 0, -11.8, 10.5, 13.8, 11.4, stalk, stalkPat);

  // 扉枠の木枠飾り（出入り口をくっきり見せる）
  S.box(-1.0, 12.2, -10.2, 5.2, 1.4, 1.2, doorTrim);

  // 足元のふわふわ緑のフェルト苔
  S.line_(() => {
    S.grp(() => {
      S.ell(-11.2, 8.2, -10.5, 4.4, 3.6, 2.8, moss);
      S.ell(9.8, 9.2, -10.4, 4.2, 3.4, 2.6, moss);
      S.ell(11.8, -4.5, -10.5, 4.0, 3.8, 2.5, moss);
      S.ell(-11.5, -6.5, -10.8, 3.6, 3.2, 2.2, moss);
    });
  });

  // ふっくら赤い水玉キノコの傘屋根
  const capPat = (x, y, z, nz) => {
    if (nz < -0.15) return gill;
    // 均等配置の可愛いクリーム水玉
    const spots = [
      [-1.0, 0.0, 26.2, 4.8], [-9.2, 11.8, 17.8, 4.4], [9.8, 12.6, 17.2, 4.2],
      [-15.2, 2.0, 14.5, 3.8], [14.6, -1.8, 15.8, 4.0], [-1.8, 16.5, 13.0, 3.8],
      [-8.5, -8.5, 18.5, 3.8], [8.5, -8.8, 18.8, 3.8]
    ];
    for (const s of spots) {
      if (Math.hypot(x - s[0], y - s[1], z - s[2]) < s[3]) return spot;
    }
    return capRed;
  };
  S.line_(() => {
    S.grp(() => {
      S.ell(0, 0, 12.2, 18.8, 18.8, 14.8, capRed, capPat);
      S.ell(0, 0, 9.2, 18.4, 18.4, 3.4, gill);
    });
  });

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);
  const staticId = nid;

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0); prims = []; nid = staticId; gid = 0; strong = false;

    // ふわっと開いて閉じる茶色い布の扉（左蝶番を中心に旋回）
    const ph = t * Math.PI * 2 / N;
    const open = (0.5 - 0.5 * Math.cos(ph)) * 1.32;
    const hinge = [-5.4, 12.6, -3.5];

    S.rot(Rz(-open), hinge);
    S.line_(() => {
      S.grp(() => {
        S.box(-1.0, 12.8, -3.8, 4.4, 0.9, 6.2, doorFelt, (x, y, z) => {
          if (Math.abs(x + 1.0) > 3.5 || z > 1.5 || z < -9.2) return doorTrim;
          return doorFelt;
        });
        S.ell(-1.0, 12.8, 2.2, 4.3, 0.9, 2.2, doorFelt);
        S.ell(2.0, 13.9, -3.2, 0.9, 0.7, 0.9, knobGold);
      });
    });
    S.end();

    rasterPrims(prims, col, dep, oid, lin, hard);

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

    // 扉が開いたときに覗く温かな光のきらめき
    if (open > 0.45) {
      const p = scr(-0.2, 13.5, -2.5);
      put(p[0], p[1], WHITE);
      if (open > 0.85) {
        put(p[0] - 1, p[1], GLOW_A); put(p[0] + 1, p[1], GLOW_A);
        put(p[0], p[1] - 1, GLOW_A); put(p[0], p[1] + 1, GLOW_A);
        const q = scr(1.6, 15.2, -5.8);
        put(q[0], q[1], GLOW_B);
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
return plush_mushroom_house_toy_iso;
},
function(){
const capillary_rainbow_cups_iso = (() => {
  // 色水を繋ぐ虹のキッチン紙実験　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len);
  const sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 52], L = [255, 255, 246];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK_A = hx("#ffe878"), SPARK_B = hx("#7cf5c4");

  const glass = ramp("#c6dcf2", 0.42), glassHi = ramp("#eef7ff", 0.24);
  const liqRed = ramp("#e83d54", 0.48), liqYel = ramp("#f5c226", 0.42), liqBlue = ramp("#337de0", 0.48);
  const bridgeRed = ramp("#ee4e5c", 0.36), bridgeOrg = ramp("#f59436", 0.36), bridgeYel = ramp("#f6d244", 0.32);
  const bridgeGrn = ramp("#4cc47c", 0.38), bridgeBlue = ramp("#468ef0", 0.38), paper = ramp("#f4f6fa", 0.28);

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }

  const LX = -0.28, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    hin = false;
    let s;
    if (p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else {
            s = wall;
            const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1;
            hnx = -wx / l; hny = -wy / l; hnz = 0.2;
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(list, cArr, dArr, oArr, lArr, hArr) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dArr[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  // 3つの透明カップを斜め横並びに配置（左=赤、中央=黄、右=青）
  const cups = [
    [-14.2, 9.8, liqRed],
    [0.0, 0.0, liqYel],
    [14.2, -9.8, liqBlue]
  ];

  // 静的な3つの透明ガラスカップと色水をベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  for (const [cx, cy, liq] of cups) {
    S.line_(() => {
      S.tube(cx, cy, -10.5, 10.5, 6.2, 7.6, 1.3, 4.2, glass, (x, y, z, inn, nz) => {
        if (inn) return nz > 0.5 ? liq : glass;
        if (z < -8.0) return glassHi;
        if (z > 9.0) return glassHi;
        if (z < 4.4) {
          // ガラス越しの縦ハイライト筋
          const lx = x - cx, ly = y - cy;
          if (lx < -3.0 && ly > 2.2) return glassHi;
          return liq;
        }
        return glass;
      });
    });
  }

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);
  const staticId = nid;

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0); prims = []; nid = staticId; gid = 0; strong = false;

    // 2つの虹色キッチンペーパーの橋（赤→橙→黄、黄→緑→青）がじんわり脈動
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.sin(ph) * 0.14;

    S.line_(() => {
      // 左橋：赤カップ(-14.2, 9.8) -> 黄カップ(0, 0)
      S.grp(() => {
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          const x = -13.0 + u * 11.8;
          const y = 8.9 - u * 8.0;
          const z = 4.6 + Math.sin(u * Math.PI) * 14.8;
          const c = u + pulse < 0.34 ? bridgeRed : u + pulse < 0.62 ? bridgeOrg : u + pulse < 0.88 ? bridgeYel : paper;
          S.ell(x, y, z, 2.2, 2.2, 1.9, c);
        }
      });
      // 右橋：黄カップ(0, 0) -> 青カップ(14.2, -9.8)
      S.grp(() => {
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          const x = 1.2 + u * 11.8;
          const y = -0.9 - u * 8.0;
          const z = 4.6 + Math.sin(u * Math.PI) * 14.8;
          const c = u + pulse < 0.32 ? bridgeYel : u + pulse < 0.62 ? bridgeGrn : u + pulse < 0.88 ? bridgeBlue : paper;
          S.ell(x, y, z, 2.2, 2.2, 1.9, c);
        }
      });
    });

    rasterPrims(prims, col, dep, oid, lin, hard);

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

    // 虹の混色アーチ頂点できらめく小さな星光
    for (let k = 0; k < 2; k++) {
      const tt = (t + k * 24) % N;
      if (tt < 16) {
        const pt = k === 0 ? scr(-6.2, 5.6, 22.8) : scr(6.2, -5.6, 22.8);
        const sc = k === 0 ? SPARK_A : SPARK_B;
        put(pt[0], pt[1], WHITE);
        if (tt > 3 && tt < 11) {
          put(pt[0] - 1, pt[1], sc); put(pt[0] + 1, pt[1], sc);
          put(pt[0], pt[1] - 1, sc); put(pt[0], pt[1] + 1, sc);
        }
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
return capillary_rainbow_cups_iso;
},
function(){
const fencing_piste_reel_iso = (() => {
  // 剣線を巻き取るフェンシングリール　12fps・42コマ（アイソメトリック立体）
  const size = 80, N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len);
  const sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const OX = 32, OY = 41, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 26, 52], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728");

  const body = ramp("#e3ebf5", 0.44), bodyShade = ramp("#b4c0d4", 0.46);
  const base = ramp("#4a5368", 0.56), hub = ramp("#7d89a0", 0.5);
  const red = ramp("#dc3b46", 0.5), redCord = ramp("#f04d54", 0.46), plug = ramp("#383f52", 0.56);

  let prims = [], nid = 0, gid = 0, strong = false, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cylY(cx, cz, y0, y1, r, mat, pat) {
      add(1, { c: [cx, (y0 + y1) / 2, cz], q: [cx, cz, y0, y1, r, 0], ax: 1, r: Math.hypot(r, (y1 - y0) / 2), mat, pat });
    },
    cylX(x0, x1, cy, cz, r, mat, pat) {
      add(1, { c: [(x0 + x1) / 2, cy, cz], q: [cy, cz, x0, x1, r, 0], ax: 0, r: Math.hypot(r, (x1 - x0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, r = q[4];
      if (p.ax === 1) {
        const ux = X0 - q[0], uz = -q[1];
        const A = 2, B = ux + uz, C = ux * ux + uz * uz - r * r;
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const ya = q[2] - Y0, yb = q[3] - Y0;
        const lo = sa > ya ? sa : ya;
        if (sb >= yb) { if (yb < lo) return false; s = yb; hnx = 0; hny = 1; hnz = 0; }
        else { if (sb < lo) return false; s = sb; const wx = ux + s, wz = uz + s, l = Math.hypot(wx, wz) || 1; hnx = wx / l; hny = 0; hnz = wz / l; }
      } else {
        const uy = Y0 - q[0], uz = -q[1];
        const A = 2, B = uy + uz, C = uy * uy + uz * uz - r * r;
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const xa = q[2] - X0, xb = q[3] - X0;
        const lo = sa > xa ? sa : xa;
        if (sb >= xb) { if (xb < lo) return false; s = xb; hnx = 1; hny = 0; hnz = 0; }
        else { if (sb < lo) return false; s = sb; const wy = uy + s, wz = uz + s, l = Math.hypot(wy, wz) || 1; hnx = 0; hny = wy / l; hnz = wz / l; }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(list, cArr, dArr, oArr, lArr, hArr) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dArr[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hny); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  // 静的な丸型白リールケース・台座・赤いガイドノズルをベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  // ダークグレーの設置台座
  S.box(-6.0, 0, -14.8, 12.2, 8.2, 2.2, base);
  // 白い丸型ドラム本体（赤い目盛りリング模様）
  S.line_(() => {
    S.cylY(-6.0, 2.0, -7.2, 7.2, 16.5, body, (x, y, z, ny) => {
      if (ny > 0.5) {
        const d = Math.hypot(x + 6.0, z - 2.0);
        if (d > 11.8 && d < 13.4) return red;
        if (d > 6.5 && d < 11.2) {
          const a = Math.atan2(z - 2.0, x + 6.0);
          if (Math.abs((a + Math.PI) % 0.785 - 0.39) < 0.08 && d > 9.0) return red;
        }
        return d < 11.8 ? bodyShade : body;
      }
      return Math.abs(y) < 2.2 ? bodyShade : body;
    });
    // 右側面から突出する赤いコードガイドノズル
    S.cylX(8.8, 15.2, 0.0, 2.0, 3.2, red);
    S.cylX(15.0, 17.5, 0.0, 2.0, 2.4, base);
  });

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);
  const staticId = nid;

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0); prims = []; nid = staticId; gid = 0; strong = false;

    // 赤いコードが引き出されてシュルッと巻き戻る動き＋ハブ回転
    const u = t / N;
    let ext = 0;
    if (u < 0.42) {
      const k = u / 0.42;
      ext = (1 - (1 - k) * (1 - k)) * 13.0;
    } else if (u < 0.56) {
      ext = 13.0;
    } else if (u < 0.88) {
      const k = (u - 0.56) / 0.32;
      ext = (1 - k * k) * 13.0;
    }
    const rotA = ext * 0.28;

    S.line_(() => {
      // 回転する中央ハブとインジケータ針
      S.cylY(-6.0, 2.0, 6.8, 9.2, 4.4, hub, (x, y, z, ny) => {
        if (ny > 0.5) {
          const dx = x + 6.0, dz = z - 2.0;
          const proj = dx * Math.cos(rotA) + dz * Math.sin(rotA);
          const perp = -dx * Math.sin(rotA) + dz * Math.cos(rotA);
          if (proj > 0.4 && Math.abs(perp) < 1.1) return red;
        }
        return hub;
      });
      // 伸び縮みする赤いコード
      const cordEnd = 17.4 + ext;
      S.cylX(17.2, cordEnd, 0.0, 2.0, 1.05, redCord);
      // 先端の3ピン・コネクタプラグ
      S.box(cordEnd + 2.8, 0.0, 2.0, 2.8, 2.4, 2.2, plug);
      S.box(cordEnd + 6.2, -1.0, 2.6, 1.1, 0.5, 0.5, hub);
      S.box(cordEnd + 6.2, 0.0, 1.3, 1.1, 0.5, 0.5, hub);
      S.box(cordEnd + 6.2, 1.0, 2.6, 1.1, 0.5, 0.5, hub);
    });

    rasterPrims(prims, col, dep, oid, lin, hard);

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
return fencing_piste_reel_iso;
},
function(){
const brass_rivet_assortment_iso = (() => {
  // 真鍮の丸頭リベット小粒セット　12fps・40コマ（アイソメトリック立体）
  const size = 80, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len);
  const sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [54, 24, 34], L = [255, 252, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_HI = hx("#fff2a8");

  const brass = ramp("#e8b63c", 0.56), brassDark = ramp("#b37820", 0.58), washerHole = ramp("#563218", 0.55);

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.55 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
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
            else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb; const x = ux + s, y = uy + s, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(list, cArr, dArr, oArr, lArr, hArr) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dArr[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  // 左→右の順にきらめかせる5つの丸頭真鍮リベット配置
  const rivets = [
    [-11.8, 12.2, -3.5, 5.6, 5.0],
    [-10.2, 2.0, 2.0, 6.8, 5.8],
    [0.0, -3.0, 5.0, 9.6, 8.2],
    [6.8, 6.2, -4.5, 5.4, 4.6],
    [13.0, -6.5, 1.5, 6.4, 5.4]
  ];

  // 大小5つの真鍮丸頭リベットと2つのワッシャー輪をベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  for (const [rx, ry, rz, rad, h] of rivets) {
    S.line_(() => {
      S.grp(() => {
        S.cyl(rx, ry, rz - 2.6, rz - 0.6, rad * 1.06, rad * 1.06, brassDark);
        S.ell(rx, ry, rz, rad, rad, h, brass);
      });
    });
  }
  // 小さな真鍮ワッシャー輪2枚（中空の立体リング）
  S.line_(() => {
    S.tube(-1.2, 11.2, -9.0, -7.2, 6.2, 6.2, 2.1, -9.0, brass, (x, y, z, inn) => inn ? washerHole : brass);
    S.tube(10.8, 1.8, -5.6, -3.9, 4.8, 4.8, 1.7, -5.6, brassDark, (x, y, z, inn) => inn ? washerHole : brassDark);
  });

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0);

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

    // 頭頂部に鋭い白い光点が左から右へ順にきらめく
    const order = [0, 1, 2, 3, 4];
    for (let idx = 0; idx < 5; idx++) {
      const r = rivets[order[idx]];
      const pt = scr(r[0] - r[3] * 0.28, r[1] + r[3] * 0.28, r[2] + r[4] * 0.85);
      const dt = (t - idx * 7 + N) % N;
      if (dt < 8) {
        const rad = [1, 2, 3, 3, 2, 1, 1, 0][dt];
        put(pt[0], pt[1], WHITE);
        for (let k = 1; k <= rad; k++) {
          const c = k === rad ? GOLD_HI : WHITE;
          put(pt[0] - k, pt[1], c); put(pt[0] + k, pt[1], c);
          put(pt[0], pt[1] - k, c); put(pt[0], pt[1] + k, c);
        }
      } else {
        put(pt[0], pt[1], GOLD_HI);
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
return brass_rivet_assortment_iso;
},
function(){
const wooden_bowling_mini_iso = (() => {
  // 卓上ミニ木製ボウリング盤　12fps・40コマ（アイソメトリック立体）
  const size = 80, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len);
  const sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [50, 22, 46], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe776");

  const oak = ramp("#d29b5a", 0.46), oakLine = ramp("#b47a3e", 0.48);
  const rail = ramp("#8f5228", 0.54), gutter = ramp("#5f321c", 0.56);
  const foulRed = flat("#d93c46");
  const pinWhite = ramp("#f4f2ec", 0.36), pinRed = ramp("#db3b42", 0.45);
  const ballBlue = ramp("#2e72d8", 0.52), holeDark = flat("#18254a");

  let prims = [], nid = 0, gid = 0, strong = false, curM = null, curT = null;
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterPrims(list, cArr, dArr, oArr, lArr, hArr) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dArr[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  // 静的なオーク木製の卓上ボウリング盤（左下→右上の2:1アイソメ配置）をベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  const deckPat = (x, y, z, nz) => {
    if (nz > 0.5) {
      if (Math.abs(x) > 8.6) return gutter;
      if (Math.abs(x) < 0.7 && y > -4.0 && y < 18.0) return foulRed;
      return (Math.floor(x + 20) % 3 === 0) ? oakLine : oak;
    }
    return rail;
  };
  S.box(0, 0, -4.0, 12.6, 22.8, 3.0, rail, deckPat);
  // 左右の木製ガター縁レールと奥のピンバック壁
  S.line_(() => {
    S.box(-11.4, 0, -0.4, 1.35, 22.8, 1.5, rail);
    S.box(11.4, 0, -0.4, 1.35, 22.8, 1.5, rail);
    S.box(0, -21.8, 1.6, 12.6, 1.35, 3.6, rail);
  });

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);
  const staticId = nid;

  // 6本の白木ピン（3-2-1三角配置）
  const pins = [
    [0.0, -5.2, 0.0, 0.0],
    [-3.4, -10.4, -0.32, -0.18],
    [3.4, -10.4, 0.32, -0.18],
    [-6.6, -15.6, -0.45, -0.25],
    [0.0, -15.6, 0.08, -0.35],
    [6.6, -15.6, 0.45, -0.25]
  ];

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0); prims = []; nid = staticId; gid = 0; strong = false;

    const u = t / N;
    // 球が転がりピンを弾き、ピンが元気に起き上がる
    let ballY = 17.5, hitAmt = 0, showHit = false;
    if (u < 0.30) {
      const k = u / 0.30;
      ballY = 17.5 - k * 21.0;
    } else if (u < 0.50) {
      const k = (u - 0.30) / 0.20;
      ballY = -3.5 - k * 4.5;
      hitAmt = Math.sin(k * Math.PI * 0.5);
      showHit = k < 0.55;
    } else if (u < 0.80) {
      const k = (u - 0.50) / 0.30;
      ballY = 17.5;
      hitAmt = Math.cos(k * Math.PI * 0.5);
      if (hitAmt < 0) hitAmt = 0;
    }

    // 6本の白木ピン（赤い首輪帯付き）
    S.line_(() => {
      for (let idx = 0; idx < pins.length; idx++) {
        const [px, py, tx, ty] = pins[idx];
        const delay = idx === 0 ? 1.0 : idx < 3 ? 0.85 : 0.72;
        const tilt = hitAmt * delay;
        const rxA = ty * 1.65 * tilt - 0.45 * tilt * (idx === 0 ? 1 : 0.4);
        const ryA = tx * 1.65 * tilt;
        const M1 = Rx(rxA), M2 = Ry(ryA);
        const M = [
          M1[0] * M2[0] + M1[1] * M2[3] + M1[2] * M2[6],
          M1[0] * M2[1] + M1[1] * M2[4] + M1[2] * M2[7],
          M1[0] * M2[2] + M1[1] * M2[5] + M1[2] * M2[8],
          M1[3] * M2[0] + M1[4] * M2[3] + M1[5] * M2[6],
          M1[3] * M2[1] + M1[4] * M2[4] + M1[5] * M2[7],
          M1[3] * M2[2] + M1[4] * M2[5] + M1[5] * M2[8],
          M1[6] * M2[0] + M1[7] * M2[3] + M1[8] * M2[6],
          M1[6] * M2[1] + M1[7] * M2[4] + M1[8] * M2[7],
          M1[6] * M2[2] + M1[7] * M2[5] + M1[8] * M2[8]
        ];
        S.rot(M, [px, py, -1.0]);
        S.grp(() => {
          S.cyl(px, py, -1.0, 5.2, 2.05, 1.35, pinWhite);
          S.ell(px, py, 2.2, 2.15, 2.15, 2.6, pinWhite);
          S.cyl(px, py, 4.8, 7.6, 1.15, 1.55, pinWhite, (x, y, z) => (z > 5.2 && z < 6.4) ? pinRed : pinWhite);
          S.ell(px, py, 8.4, 1.75, 1.75, 1.9, pinWhite);
        });
        S.end();
      }
    });

    // 手元から転がる青い木球
    S.line_(() => {
      S.ell(0.0, ballY, 2.6, 3.85, 3.85, 3.85, ballBlue, (x, y, z) => {
        if (Math.hypot(x + 1.0, y - ballY - 1.2, z - 4.4) < 0.9) return holeDark;
        if (Math.hypot(x - 0.9, y - ballY - 1.0, z - 4.5) < 0.9) return holeDark;
        return ballBlue;
      });
    });

    rasterPrims(prims, col, dep, oid, lin, hard);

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

    // ヒット時のぱちっという小さな金色スパーク
    if (showHit) {
      const sp = scr(0.0, -5.2, 6.2);
      put(sp[0], sp[1], WHITE);
      put(sp[0] - 2, sp[1] - 1, SPARK); put(sp[0] + 2, sp[1] - 1, SPARK);
      put(sp[0], sp[1] - 2, SPARK); put(sp[0] - 1, sp[1] + 1, SPARK);
      put(sp[0] + 1, sp[1] + 1, SPARK);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_bowling_mini_iso;
},
function(){
const rainbow_prism_spark_fx_iso = (() => {
  // 七色の菱形閃光が弾ける祝福光　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。中央の純白立体十字星から放射状に広がる七色の八面体プリズム。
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
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [48, 18, 56], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.36), mix(b, L, 0.74)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ICE = hx("#e2ecff");

  // Screen-aligned orthonormal 3D frame: +X right, +Y up, +Z toward viewer
  const S2 = 1 / Math.SQRT2, S6 = 1 / Math.sqrt(6), S3 = 1 / Math.sqrt(3);
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const VIEW_M = [
     S2, -S6, S3,
    -S2, -S6, S3,
      0, 2 * S6, S3
  ];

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
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function setRot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function endRot() { curM = null; curT = null; }
  function octa(cx, cy, cz, rx, ry, rz, mat) {
    const pl = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const a = sx / rx, b = sy / ry, c = sz / rz;
      pl.push(a, b, c, a * cx + b * cy + c * cz + 1);
    }
    add({ pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat });
  }
  function spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    return true;
  }

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const coreMat = ramp("#f4f8ff", 0.30);
  const coreTip = ramp("#dce8ff", 0.32);
  // 8 primary rainbow octahedron gems arranged in a gorgeous balanced radial 3D halo
  const gems = [
    [0.00, 15.6,  2.5, 3.8, 5.2, 3.8, "#ff3868", "#ffb3c6", 0],   // Top ruby
    [0.78, 16.0, -2.0, 3.6, 5.0, 3.6, "#ff992e", "#ffe0a3", 6],   // Orange
    [1.57, 15.6,  2.5, 3.8, 5.0, 3.8, "#ffd82a", "#fff6b0", 12],  // Gold yellow
    [2.36, 16.0, -2.0, 3.6, 5.0, 3.6, "#3fe05d", "#b8ffbe", 18],  // Green
    [3.14, 15.6,  2.5, 3.8, 5.2, 3.8, "#1cd3d6", "#a8fbff", 24],  // Teal cyan
    [3.93, 16.0, -2.0, 3.6, 5.0, 3.6, "#3a9aff", "#b5dcff", 30],  // Azure blue
    [4.71, 15.6,  2.5, 3.8, 5.0, 3.8, "#9a4dff", "#dfbeff", 36],  // Amethyst
    [5.50, 16.0, -2.0, 3.6, 5.0, 3.6, "#f042c8", "#ffb5ee", 42]   // Magenta
  ];
  const minis = [
    [0.40, 21.0,  3.5, 2.2, 2.8, 2.2, "#ff6b8a", "#ffd6df", 4],
    [1.98, 20.5, -3.5, 2.2, 2.8, 2.2, "#80f04a", "#dbffc9", 16],
    [3.55, 21.0,  3.5, 2.2, 2.8, 2.2, "#4c88ff", "#c4d2ff", 28],
    [5.10, 20.5, -3.5, 2.2, 2.8, 2.2, "#ffe44d", "#fff8cc", 40]
  ];
  const gemRamps = gems.map(g => ramp(g[6], 0.44));
  const gemGlints = gems.map(g => hx(g[7]));
  const miniRamps = minis.map(g => ramp(g[6], 0.42));
  const miniGlints = minis.map(g => hx(g[7]));

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const breathe = 1 + 0.12 * Math.sin(ph * 2);

    // Central gleaming white 3D 6-point stellated cross star facing viewer
    gid = 1; strong = true;
    setRot(mul(VIEW_M, Rz(0.10 * Math.sin(ph))), [0, 0, 0]);
    octa(0, 0, 0, 13.0 * breathe, 3.5, 3.5, coreMat);
    octa(0, 0, 0, 3.5, 13.0 * breathe, 3.5, coreMat);
    octa(0, 0, 0, 3.6, 3.6, 11.5 * breathe, coreTip);
    octa(0, 0, 0, 5.6 * breathe, 5.6 * breathe, 5.6 * breathe, coreMat);
    endRot();
    gid = 0; strong = false;

    // Subtle crisp central halo spark
    if (Math.sin(ph * 2) > 0.2) spark(OX, OY, 3, WHITE);

    // Radiating halo of rainbow faceted 3D diamonds
    const all = [
      ...gems.map((g, i) => [g, gemRamps[i], gemGlints[i], true]),
      ...minis.map((g, i) => [g, miniRamps[i], miniGlints[i], false])
    ];
    for (let i = 0; i < all.length; i++) {
      const [g, mat, glint, primary] = all[i];
      const localPh = ((t - g[8] + N) % N) / N * Math.PI * 2;
      const pulse = 0.85 + 0.25 * (0.5 + 0.5 * Math.sin(localPh * 2));
      const ang = g[0] + (primary ? 0.18 : -0.18) * Math.sin(ph);
      const rad = g[1] + (primary ? 1.8 : 1.3) * Math.sin(localPh);
      // Place in viewer-facing radial plane (with Z depth oscillation!)
      const lx = Math.sin(ang) * rad;
      const ly = Math.cos(ang) * rad;
      const lz = g[2] + 3.0 * Math.sin(ph + i);
      const wm = VIEW_M;
      const wx = wm[0] * lx + wm[1] * ly + wm[2] * lz;
      const wy = wm[3] * lx + wm[4] * ly + wm[5] * lz;
      const wz = wm[6] * lx + wm[7] * ly + wm[8] * lz;

      const gm = mul(VIEW_M, mul(Rz(-ang), Rx(0.25 * Math.sin(ph + i))));
      strong = true;
      setRot(gm, [0, 0, 0], [wx, wy, wz]);
      octa(0, 0, 0, g[3] * pulse, g[4] * pulse, g[5] * pulse, mat);
      const tip = scr(0, 0, g[5] * pulse + 0.5);
      endRot();
      strong = false;

      const tw = (t - g[8] + N) % N;
      if (tw < 6) {
        spark(tip[0], tip[1], tw >= 2 && tw <= 4 ? (primary ? 2 : 1) : 1, glint);
      } else if (primary && tw >= 24 && tw < 27) {
        spark(tip[0], tip[1], 1, WHITE);
      }
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    put(OX, OY, WHITE); put(OX - 1, OY, ICE); put(OX + 1, OY, ICE); put(OX, OY - 1, ICE); put(OX, OY + 1, ICE);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return rainbow_prism_spark_fx_iso;
},
function(){
const smart_plant_soil_probe_iso = (() => {
  // 土に挿す二本針の水分センサー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。丸い白ヘッドに紺の受光パネルとしずく型青LED、二本の銀色測定針。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 58], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // Viewer-facing orthonormal basis tilted upward slightly so round sensor face meets camera
  const S2 = 1 / Math.SQRT2, TILT = 0.24, CT = Math.cos(TILT), ST = Math.sin(TILT);
  const HEAD_M = [
     S2, -ST * S2, CT * S2,
    -S2, -ST * S2, CT * S2,
      0,       CT,      ST
  ];

  let prims = [], stamps = [], arcs = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.35, LY = 0.55, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const shell = ramp("#eaf0f6", 0.36);
  const rim = ramp("#8daab8", 0.46);
  const bezel = ramp("#203a52", 0.52);
  const screenDark = ramp("#13283d", 0.45);
  const probe = ramp("#b4c5d8", 0.48);
  const probeTip = ramp("#dce8f2", 0.35);
  const collar = ramp("#5b7485", 0.52);
  const greenDot = flat("#49e3a8");
  const cyanLow = hx("#2f8de6"), cyanMid = hx("#3ec8ff"), cyanHi = hx("#a8f4ff");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    strong = true;
    // Lower sensor neck block holding the twin silver probes
    box(0, 0, 2.5, 7.6, 5.2, 4.0, rim);
    box(0, 0, 6.0, 8.8, 5.8, 2.0, shell);

    // Twin metallic soil-moisture probes extending straight down
    for (const d of [-5.8, 5.8]) {
      const px0 = d * S2, py0 = -d * S2;
      gid = d < 0 ? 10 : 11;
      cyl(px0, py0, -2.5, 0.8, 3.0, 3.2, collar);
      cyl(px0, py0, -17.5, -2.5, 1.9, 2.55, probe, (x, y) => {
        return (x - y < -0.5) ? probeTip : probe;
      });
      cyl(px0, py0, -24.5, -17.5, 0.35, 1.9, probeTip);
      gid = 0;
    }

    // Thick rounded white ceramic smart-sensor puck head facing viewer
    rot(HEAD_M, [0, 0, 0], [0, 0, 17.2]);
    gid = 20;
    cyl(0, 0, -5.8, 3.6, 13.8, 13.8, shell, (x, y, z) => {
      if (z < -2.6) return rim;
      return shell;
    });
    cyl(0, 0, 3.4, 5.6, 13.4, 12.6, shell);
    // Tiny mint status indicator pinhole on chin bezel
    box(0, -11.2, 5.0, 1.8, 0.9, 1.0, greenDot);
    // Recessed circular dark navy sensor panel facing viewer
    gid = 21;
    cyl(0, 0, 4.6, 6.2, 9.6, 9.6, bezel, (x, y, z, i, nz) => {
      if (nz > 0.5 && Math.hypot(x, y) < 8.1) return screenDark;
      return bezel;
    });
    // Small top waterproof cap ridge
    box(0, 13.2, -1.0, 3.4, 1.8, 3.2, rim);
    const dropFace = scr(0, 0.4, 6.6);
    const pTopRight = scr(13.2, 11.2, 2.0);
    end();
    gid = 0;

    // Glowing blue water droplet lamp stamped crisply onto the sensor face
    const dc = glow > 0.72 ? cyanHi : glow > 0.35 ? cyanMid : cyanLow;
    const dh = glow > 0.4 ? WHITE : cyanHi;
    const dRows = [
      "...a...",
      "..aaa..",
      "..aha..",
      ".aahaa.",
      ".ahbba.",
      "abbhbba",
      "abbbbba",
      ".abbba.",
      "..aaa.."
    ];
    stamps.push([dropFace[0], dropFace[1], dRows, {
      a: glow > 0.65 ? cyanHi : cyanMid,
      b: dc,
      h: dh
    }]);

    // Animated wireless moisture-pulse signal arcs off top-right
    const arcPhase = (t % 24) / 24;
    for (let k = 0; k < 2; k++) {
      const aPh = (arcPhase + k * 0.5) % 1;
      const rad = 3 + Math.round(aPh * 9);
      const colArc = aPh < 0.45 ? WHITE : aPh < 0.75 ? cyanHi : cyanMid;
      arcs.push([pTopRight[0] + 1, pTopRight[1] - 1, rad, colArc]);
    }
  }

  function render(t) {
    prims = []; stamps = []; arcs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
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
    for (const s of stamps) {
      const rows = s[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && col[y * size + x]) buf[y * size + x] = s[3][ch];
      }
    }
    for (const a of arcs) {
      const [cx, cy, r, c] = a;
      for (let ang = -Math.PI * 0.65; ang <= -Math.PI * 0.08; ang += 0.14) {
        put(Math.round(cx + Math.cos(ang) * r), Math.round(cy + Math.sin(ang) * r), c);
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
return smart_plant_soil_probe_iso;
},
function(){
const desktop_paper_spike_iso = (() => {
  // 伝票を刺す真鍮の伝票差し　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。丸い真鍮台座と銀の針、重なる白伝票の上へ一枚がふわっと降りて刺さる。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 24, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const brass = ramp("#d69a2e", 0.55);
  const brassHi = ramp("#f3cd68", 0.36);
  const steel = ramp("#c2cad6", 0.45);
  const paper = ramp("#f6f0e4", 0.28);
  const paperWarm = ramp("#efe5d3", 0.32);
  const inkLine = ramp("#5f6070", 0.35);
  const redStamp = ramp("#cf4646", 0.38);
  const pinhole = flat("#3e2b36");

  function receiptPat(seed) {
    return (x, y, z, i, nz) => {
      if (nz < 0.45) return paperWarm;
      // Dark pinhole right around center needle
      if (Math.hypot(x, y) < 1.9) return pinhole;
      // Tiny red circular receipt stamp corner
      if (Math.hypot(x - 6.8, y + 3.2) < 1.8) return redStamp;
      // Fine printed text lines
      const row = Math.round(y + 10);
      if (Math.abs(x) < 10.5 && Math.abs(y) < 7.2 && row % 3 === 0) {
        if (Math.abs(y) < 2.2 && Math.abs(x) < 3.0) return paper;
        if (x < -1.5 || ((x + seed * 3) | 0) % 4 !== 0) return inkLine;
      }
      return paper;
    };
  }

  function build(t) {
    const u = t / N;
    const ph = u * Math.PI * 2;

    // Weighted round stepped antique brass base
    strong = true;
    cyl(0, 0, -2.5, 1.5, 17.6, 17.0, brass);
    cyl(0, 0, 1.5, 5.2, 16.4, 13.8, brassHi);
    cyl(0, 0, 5.2, 7.2, 13.4, 9.6, brass);
    // Needle mounting brass collar
    cyl(0, 0, 7.2, 9.6, 3.8, 3.2, brassHi);

    // Tall crisp vertical silver steel spike needle rising dead-center
    gid = 1;
    cyl(0, 0, 9.4, 41.5, 1.75, 1.35, steel);
    cyl(0, 0, 41.5, 45.8, 1.35, 0.25, steel);
    gid = 0;

    // Subtle specular glint on the brass rim
    const gl = scr(-11, -7, 4.5);
    if (t % 24 < 6) sparks.push([gl[0], gl[1], t % 24 < 3 ? 1 : 0, WHITE]);

    // 3 skewered receipts resting in a staggered fan pile
    const stackSpecs = [
      // [z, rotZ, tiltX, tiltY, seed]
      [11.2, -0.34,  0.04, -0.02, 1],
      [15.4,  0.48, -0.03,  0.04, 2],
      [19.8, -0.18,  0.03,  0.03, 3]
    ];
    // Soft settle bounce when the floating sheet lands
    const impact = (u >= 0.56 && u <= 0.72) ? Math.sin(((u - 0.56) / 0.16) * Math.PI) * 1.1 : 0;

    for (let i = 0; i < stackSpecs.length; i++) {
      const [zb, rz, tx, ty, sd] = stackSpecs[i];
      const dz = zb - impact * (i + 1) * 0.35;
      rot(mul(Rz(rz), mul(Rx(tx), Ry(ty))), [0, 0, dz]);
      box(0, 0, dz, 13.6, 9.8, 1.0, paper, receiptPat(sd));
      end();
    }

    // 4th receipt fluttering down gracefully onto the stack & threading over needle tip
    let fz, frz, ftx, fty, scale = 1;
    if (u < 0.62) {
      const k = u / 0.62;
      const ease = 1 - Math.pow(1 - k, 1.8);
      fz = 41.5 - ease * 17.5;
      ftx = 0.20 * (1 - ease) * Math.sin(ph * 2.5);
      fty = 0.16 * (1 - ease) * Math.cos(ph * 2.5);
      frz = 0.28 + 0.34 * ease + 0.12 * (1 - ease) * Math.sin(ph * 2);
      if (u < 0.08) scale = 0.68 + (u / 0.08) * 0.32;
    } else if (u < 0.84) {
      const b = u < 0.72 ? Math.sin(((u - 0.62) / 0.10) * Math.PI) * 0.9 : 0;
      fz = 24.0 - b;
      ftx = 0.02;
      fty = -0.02;
      frz = 0.62;
    } else {
      const k = (u - 0.84) / 0.16;
      fz = 24.0 + k * 17.5;
      frz = 0.62 - k * 0.34;
      ftx = 0.16 * k;
      fty = -0.14 * k;
      scale = 1 - k * 0.32;
    }
    rot(mul(Rz(frz), mul(Rx(ftx), Ry(fty))), [0, 0, fz]);
    box(0, 0, fz, 13.4 * scale, 9.6 * scale, 1.0, paper, receiptPat(4));
    end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        put(q[0] - k, q[1], q[3]); put(q[0] + k, q[1], q[3]);
        put(q[0], q[1] - k, q[3]); put(q[0], q[1] + k, q[3]);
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
return desktop_paper_spike_iso;
},
function(){
const town_bell_fire_post_iso = (() => {
  // 軒下の小さな半鐘付き通報柱　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。赤い小屋根の下に黒鉄の半鐘と木槌。鐘を打つと金の音波が弾ける。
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 18, 52], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fff9dc"), GOLD = hx("#ffd755"), AMBER = hx("#ffad2e");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], waves = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function ypr(y0, y1, pts, mat, pat) {
    const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c, r, mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const stone = ramp("#7d8594", 0.52);
  const wood = ramp("#8b4a2b", 0.56);
  const woodDk = ramp("#5f2f1c", 0.56);
  const roofRed = ramp("#cf3e32", 0.48);
  const roofStripe = ramp("#9a261f", 0.54);
  const gold = ramp("#efc14b", 0.42);
  const iron = ramp("#3a4254", 0.56);
  const ironHi = ramp("#5f6b82", 0.44);
  const alarm = ramp("#db3b37", 0.45);
  const cream = flat("#fff4e8");

  function build(t) {
    // 48-frame strike rhythm: wind back (0..13), swing strike (13..18), rebound ring (18..48)
    let malletAng, bellAng = 0;
    if (t < 13) {
      malletAng = -0.58 * Math.sin((t / 13) * Math.PI * 0.5);
    } else if (t < 18) {
      const k = (t - 13) / 5;
      malletAng = -0.58 + k * 0.92;
    } else {
      const k = (t - 18) / 30;
      malletAng = 0.34 * (1 - k) * Math.cos(k * Math.PI * 1.4);
      bellAng = 0.22 * Math.exp(-k * 3.5) * Math.sin(k * Math.PI * 5);
    }

    strong = true;
    // Chunky stone plinth base
    box(-7.5, 0, -0.5, 8.2, 8.2, 3.0, stone);
    box(-7.5, 0, 3.0, 6.2, 6.2, 1.5, stone);

    // Main vertical timber post (left side)
    box(-7.5, 0, 19.5, 3.2, 3.2, 16.0, wood);

    // Crossbeam extending right to hold the bell
    box(2.5, 0, 33.5, 13.5, 3.0, 2.3, wood);
    // Diagonal timber support brace
    rot(Ry(-0.78), [-3.5, 0, 24.5]);
    box(-3.5, 0, 28.0, 1.8, 1.8, 6.8, woodDk);
    end();

    // Red fire-alarm call box mounted on front-right face of the timber post
    box(-7.5, 4.2, 14.2, 4.4, 2.6, 5.2, alarm, (x, y, z) => {
      if (y > 6.3 && Math.abs(x + 7.5) < 2.2 && Math.abs(z - 14.2) < 2.6) {
        return (Math.abs(x + 7.5) < 1.0 && Math.abs(z - 14.2) < 1.2) ? alarm : cream;
      }
      return alarm;
    });

    // Charming red gabled corrugated mini-roof over the beam
    gid = 5;
    ypr(-10.5, 10.5, [
      [-15.5, 34.5],
      [ 16.8, 34.5],
      [ 11.2, 43.2],
      [ -9.8, 43.2]
    ], roofRed, (x, y, z, i, nz) => {
      if (nz > 0.35 && ((Math.round(x + 20) % 4) === 0)) return roofStripe;
      return roofRed;
    });
    // Roof underside eaves dark wood trim
    box(0.5, 0, 34.4, 14.8, 9.6, 0.9, woodDk);
    // Golden ridge ornament bar crowning the roof
    box(0.5, 0, 44.6, 7.6, 2.2, 1.8, gold);
    box(-5.8, 0, 45.6, 1.6, 1.8, 1.8, gold);
    box( 6.8, 0, 45.6, 1.6, 1.8, 1.8, gold);
    gid = 0;

    // Hanging cast-iron fire bell (pivoted cleanly beneath crossbeam)
    rot(Ry(bellAng), [4.8, 0, 32.0]);
    gid = 12;
    // Hanging iron yoke loop
    box(4.8, 0, 30.8, 1.6, 1.6, 2.2, ironHi);
    // Bell crown dome
    ell(4.8, 0, 27.6, 5.2, 5.2, 3.6, iron);
    // Bell body skirt (flaring slightly down)
    cyl(4.8, 0, 17.5, 27.5, 7.2, 4.9, iron, (x, y, z) => {
      if (z > 20.5 && z < 22.0) return ironHi;
      if (z < 18.8) return ironHi;
      return iron;
    });
    // Flared lower lip ring
    cyl(4.8, 0, 15.8, 17.6, 8.2, 7.2, ironHi);
    // Iron clapper bead underneath
    ell(4.8, 0, 14.8, 2.0, 2.0, 2.0, gold);
    end();
    gid = 0;

    // Swinging wooden mallet arm suspended clearly right of the bell
    rot(Ry(malletAng), [15.4, 0, 31.8]);
    gid = 16;
    box(15.4, 0, 26.2, 1.1, 1.1, 6.2, woodDk);
    // Chunky striker head facing left toward bell skirt
    box(14.6, 0, 20.0, 3.2, 2.2, 2.1, wood);
    end();
    gid = 0;

    // Golden expanding acoustic soundwave rings after mallet impact
    if (t >= 17 && t <= 42) {
      const k = (t - 17) / 25;
      const hitPt = scr(12.2, 0.0, 19.6);
      const r1 = 3 + Math.round(k * 12);
      waves.push([hitPt[0] + 1, hitPt[1], r1, k < 0.35 ? WHITE : GOLD]);
      if (t >= 22) {
        const k2 = (t - 22) / 25;
        const r2 = 2 + Math.round(k2 * 9);
        waves.push([hitPt[0] + 1, hitPt[1], r2, k2 < 0.4 ? GOLD : AMBER]);
      }
      if (t <= 22) {
        // Impact flash burst
        waves.push([-hitPt[0], hitPt[1], 1, WHITE]);
      }
    }
  }

  function render(t) {
    prims = []; waves = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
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

    // Crisp golden soundwave arcs expanding outward
    for (const w of waves) {
      if (w[0] < 0) {
        const fx = -w[0], fy = w[1];
        put(fx, fy, WHITE); put(fx - 2, fy, WHITE); put(fx + 2, fy, WHITE);
        put(fx, fy - 2, WHITE); put(fx, fy + 2, WHITE);
        continue;
      }
      const [cx, cy, r, c] = w;
      for (let a = -Math.PI * 0.42; a <= Math.PI * 0.42; a += 0.16) {
        const rx = Math.round(cx + Math.cos(a) * r);
        const ry = Math.round(cy + Math.sin(a) * r);
        put(rx, ry, c);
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
return town_bell_fire_post_iso;
},
function(){
const gecko_sticky_toepad_iso = (() => {
  // 細かな溝が並ぶヤモリの足裏　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。扇状に広がる黄緑の五本指と白い吸盤ひだ。ガラスに張り付くように順に開く。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 46, 42], L = [252, 255, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#1e2420"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], glints = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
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
  function end() { curM = null; curT = null; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }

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

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const lime = ramp("#81c94c", 0.48);
  const moss = ramp("#4ea138", 0.52);
  const lamLight = ramp("#f4fae8", 0.22);
  const lamGroove = ramp("#86b576", 0.36);

  // Tilt foot so viewer looks cleanly at the splayed WHITE lamellar ridges facing camera!
  const S2 = 1 / Math.SQRT2, TILT = 0.24, CT = Math.cos(TILT), ST = Math.sin(TILT);
  const footPose = [
     S2, -ST * S2, CT * S2,
    -S2, -ST * S2, CT * S2,
      0,       CT,      ST
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Foot wrist & rounded palm
    rot(footPose, [0, 0, 0], [0, 0, 0]);
    strong = true;
    gid = 1;
    ell(0, -14.0, -1.5, 7.2, 8.2, 4.8, moss);
    ell(0, -7.8, 0.2, 8.4, 6.8, 5.2, lime);
    // Soft underside pale palm cushion facing viewer (+Z)
    ell(0, -5.2, 3.2, 7.4, 4.8, 2.8, lamLight, (x, y) => {
      return ((Math.round(y + 10) % 3) === 0) ? lamGroove : lamLight;
    });
    gid = 0;

    // 5 fanned gecko toes with flared crisp white lamellar adhesive pads facing camera!
    const toes = [
      // [angleRad, length, padW, padL]
      [-1.02, 16.5, 4.9, 8.2],
      [-0.50, 20.5, 5.4, 9.2],
      [ 0.00, 22.8, 5.8, 9.8],
      [ 0.52, 20.2, 5.4, 9.0],
      [ 1.04, 16.2, 4.9, 8.0]
    ];
    for (let i = 0; i < toes.length; i++) {
      const [baseAng, lenT, pw, pl] = toes[i];
      const wave = Math.sin(ph - i * 0.72);
      const flare = 1 + 0.14 * Math.max(0, wave);
      const ang = baseAng + wave * 0.08;
      const lift = 1.4 * (1 - Math.max(0, wave));

      const M = mul(footPose, Rz(-ang));
      rot(M, [0, 0, 0], [0, 0, 0]);
      gid = 10 + i;
      // Muscular yellow-green proximal toe stalk (connecting palm to pad)
      ell(0, lenT * 0.30, 0.8, 2.7, lenT * 0.36, 2.8, lime);
      // Green dorsal flared rim around pad
      ell(0, lenT * 0.74, 0.5 + lift * 0.4, pw * flare, pl * 0.88, 2.6, lime);
      // Crisp bright white adhesive lamellae cushion facing directly toward viewer (+Z)
      ell(0, lenT * 0.75, 2.6 + lift * 0.4, pw * 0.84 * flare, pl * 0.76, 1.8, lamLight, (x, y) => {
        const chevron = y - Math.abs(x) * 0.52;
        const stripe = Math.floor(chevron * 0.82 + 20) % 2;
        return stripe === 0 ? lamGroove : lamLight;
      });
      if (wave > 0.35) {
        const gPt = scr(0, lenT * 0.90, 4.6);
        glints.push([gPt[0], gPt[1]]);
      }
      gid = 0;
    }
    end();
  }

  function render(t) {
    prims = []; glints = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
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
    for (const g of glints) {
      put(g[0], g[1], WHITE);
      put(g[0] - 1, g[1], WHITE);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gecko_sticky_toepad_iso;
}
]);
