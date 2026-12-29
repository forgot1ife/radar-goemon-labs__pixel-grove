window.pixelBatch("7321-iso",[
function(){
const volcanic_hot_spring_mist_iso = (() => {
  // 赤い紅葉と青い湯けむり地獄谷　12fps・48コマ（浮遊アイソメ3Dジオラマ島）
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
  const OX = 40, OY = 50, K = 0.87;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 18, 52], L = [255, 244, 218];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6faff"), MIST2 = hx("#dceafa"), MISTL = hx("#7d98b8");

  let prims = [], sparks = [], mist = [], nid = 0, gid = 0, strong = false;
  let curM = null, curT = null;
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
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) {
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1], n = 4;
          for (let j = 0; j <= n; j++) {
            const k = j / n, u = (i + k) / (pts.length - 1);
            const r = r0 + (r1 - r0) * u;
            S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
          }
        }
      });
    }
  };

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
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
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  function hash(x, y, z) {
    const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
    return n - Math.floor(n);
  }

  const rockDark = ramp("#552626", 0.58), rockMid = ramp("#863a2a", 0.52), rockWarm = ramp("#be5d32", 0.45);
  const rockTop = ramp("#79322c", 0.46), ledge = ramp("#a84d31", 0.45), emberRock = ramp("#d9783e", 0.35);
  const trunk = ramp("#4a251c", 0.55);
  const leafDeep = ramp("#8d1b28", 0.52), leafRed = ramp("#d62b2c", 0.44), leafOrg = ramp("#f2622b", 0.35), leafGold = ramp("#ffae4a", 0.24);
  const waterRim = flat("#96f6ff"), waterBright = flat("#49dce8"), waterMid = flat("#18a0c2"), waterDeep = flat("#0f658c"), waterHi = flat("#e0ffff");

  // 静的な浮遊ジオラマ島を初期化時に1回ベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  const rockPat = (x, y, z, nx, ny, nz) => {
    if (nz > 0.55) {
      const n = hash(Math.floor(x * 0.7), Math.floor(y * 0.7), 1);
      if (n > 0.87) return leafOrg;
      if (n > 0.78) return leafRed;
      if (Math.hypot(x - 1, y - 2) < 12.5) return emberRock;
      return (x + y > 6) ? rockTop : rockMid;
    }
    const band = z + Math.sin(x * 0.32 + y * 0.25) * 1.1;
    if (band < -9.5) return rockDark;
    if (band < -5.8) return rockMid;
    if (band < -2.0) return rockWarm;
    return ledge;
  };

  // 下部カットアウェイの逆ピラミッド風岩層（浮島の断面）
  S.grp(() => {
    S.vpr(-15, -10.5, [[-9, -9], [9, -9], [9, 9], [-9, 9]], rockDark, rockPat);
    S.vpr(-11, -5.8, [[-14.5, -14.5], [14.5, -14.5], [14.5, 14.5], [-14.5, 14.5]], rockMid, rockPat);
    S.vpr(-6.2, -1.6, [[-17.8, -17.8], [17.8, -17.8], [17.8, 17.8], [-17.8, 17.8]], rockWarm, rockPat);
  });

  // 上面テラス（中央前方の温泉プールを掘り込むように4方向から岩縁を配置）
  const rimPat = (x, y, z, nx, ny, nz) => {
    if (nz > 0.55) {
      const d = Math.hypot(x - 1, y - 2);
      const n = hash(Math.floor(x * 0.85), Math.floor(y * 0.85), 3);
      if (d < 10.6 && d > 8.6) return emberRock;
      if (n > 0.89) return leafGold;
      if (n > 0.81) return leafRed;
      return rockTop;
    }
    return z < 0.2 ? rockDark : rockWarm;
  };

  S.grp(() => {
    // 奥側テラス（右奥・左奥を高く段差構成）
    S.box(-12.2, -4.5, 0.2, 6.2, 14.0, 2.2, rockMid, rimPat);
    S.box(4.0, -12.6, 0.2, 14.2, 5.6, 2.2, rockMid, rimPat);
    // 手前の岩棚（温泉を広く見せる低めの縁）
    S.box(2.2, 14.8, -0.8, 15.8, 3.2, 1.2, rockMid, rimPat);
    S.box(14.8, 2.8, -0.8, 3.2, 12.8, 1.2, rockMid, rimPat);
  });

  // 岩盤の段差クリフ（左奥と右奥）
  S.line_(() => {
    S.box(-12.8, -11.8, 3.8, 5.6, 6.0, 2.6, rockWarm, rockPat);
    S.box(-12.6, 5.2, 2.8, 4.4, 4.8, 1.8, rockMid, rockPat);
    S.box(11.0, -12.4, 3.5, 5.8, 5.2, 2.3, rockWarm, rockPat);
  });

  // 池まわりの赤い火山岩ボルダー
  S.line_(() => {
    S.ell(-7.2, 11.4, 1.4, 3.8, 3.0, 2.2, rockWarm);
    S.ell(10.6, 12.2, 1.1, 3.4, 2.8, 1.9, emberRock);
    S.ell(14.2, 4.8, 1.4, 2.8, 3.2, 2.0, rockMid);
    S.ell(-3.0, -8.2, 2.2, 3.4, 2.8, 2.2, rockWarm);
    S.ell(6.2, -7.2, 2.0, 2.8, 2.6, 1.9, rockMid);
    S.ell(12.8, -5.8, 2.4, 3.0, 2.6, 2.0, rockWarm);
  });

  // 紅葉の幹と多層の紅葉クラスター（3本の鮮やかな赤いカエデ）
  const leafPat = (x, y, z, nx, ny, nz) => {
    const h = z + hash(Math.floor(x * 0.9), Math.floor(y * 0.9), Math.floor(z * 0.9)) * 2.2;
    if (nz > 0.3 && h > 16.5) return leafGold;
    if (h > 13.8) return leafOrg;
    if (h > 10.6) return leafRed;
    return leafDeep;
  };
  const leafLowPat = (x, y, z, nx, ny, nz) => {
    const h = z + hash(Math.floor(x * 0.9), Math.floor(y * 0.9), Math.floor(z * 0.9)) * 2.0;
    if (nz > 0.3 && h > 11.8) return leafGold;
    if (h > 9.4) return leafOrg;
    if (h > 7.2) return leafRed;
    return leafDeep;
  };

  // 左奥メインの紅葉ツリー
  S.chain([[-12.2, -10.2, 5.5], [-11.5, -9.8, 9.2], [-10.0, -8.5, 12.6]], 1.4, 0.9, trunk);
  S.line_(() => {
    S.grp(() => {
      S.ell(-11.2, -9.8, 13.8, 6.2, 5.4, 3.2, leafRed, leafPat);
      S.ell(-7.6, -7.2, 12.2, 4.4, 3.8, 2.6, leafOrg, leafPat);
      S.ell(-14.2, -11.5, 15.8, 4.0, 3.8, 2.4, leafOrg, leafPat);
      S.ell(-9.5, -12.0, 16.4, 3.8, 3.4, 2.2, leafGold, leafPat);
    });
  });

  // 右奥の紅葉ツリー
  S.chain([[10.8, -11.8, 5.2], [10.4, -10.5, 8.8], [9.2, -9.2, 11.8]], 1.3, 0.8, trunk);
  S.line_(() => {
    S.grp(() => {
      S.ell(10.0, -10.2, 12.8, 5.6, 5.0, 3.0, leafRed, leafPat);
      S.ell(6.8, -8.2, 11.4, 4.0, 3.6, 2.4, leafOrg, leafPat);
      S.ell(12.8, -11.8, 14.4, 3.8, 3.4, 2.2, leafGold, leafPat);
    });
  });

  // 左手前テラスの小紅葉
  S.chain([[-11.6, 4.2, 4.6], [-10.6, 4.6, 7.6]], 1.1, 0.7, trunk);
  S.line_(() => {
    S.grp(() => {
      S.ell(-11.4, 4.2, 9.2, 4.8, 4.4, 2.6, leafRed, leafLowPat);
      S.ell(-8.4, 6.2, 8.4, 3.4, 3.0, 2.0, leafOrg, leafLowPat);
      S.ell(-12.6, 2.2, 10.8, 3.2, 3.0, 1.9, leafGold, leafLowPat);
    });
  });

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);
  const staticPrimsEndId = nid;

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function addPlume(p, h, f, seed, width) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      const q = k / h;
      const sway = Math.sin(k * 0.28 - f * Math.PI * 2 / N + seed) * (1.2 + q * 2.2);
      const wave = Math.sin(k * 0.42 - f * Math.PI * 4 / N + seed * 1.7);
      const cx = s[0] + sway;
      const cy = s[1] - k;
      if (cy < 5) continue;
      const r = Math.max(0.9, width * (1.0 - q * 0.35) + wave * 0.55);
      // 下から上へ途切れながら立ち昇るもくもく湯気
      const phase = ((k * 0.9 - f * 0.9 + seed * 6) % 16 + 16) % 16;
      if (phase > 12.2 && q > 0.2) continue;
      const x0 = Math.round(cx - r), x1 = Math.round(cx + r);
      for (let x = x0; x <= x1; x++) {
        mist.push([x, cy, q > 0.65 ? MIST2 : MIST]);
      }
      if (k % 3 === 0) {
        mist.push([Math.round(cx + Math.cos(f * Math.PI * 2 / N + k * 0.5) * r), cy - 1, MIST]);
      }
    }
  }

  function addPuff(p, dx, dy, r) {
    const s = scr(p[0], p[1], p[2]);
    const cx = s[0] + dx, cy = s[1] + dy;
    if (cy - r < 4 || cy + r > size - 4) return;
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (i * i + j * j <= r * r + 0.4) {
          mist.push([cx + i, cy + j, (i + j > r * 0.55) ? MIST2 : MIST]);
        }
      }
    }
  }

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0); sparks = []; mist = [];
    prims = []; nid = staticPrimsEndId; gid = 0; strong = false;

    // ゆらめく青い温泉水面（広く鮮やかに露出）
    const ph = t * Math.PI * 2 / N;
    const waterPat = (x, y) => {
      const dx = x - 2.0, dy = y - 2.4;
      const dist = Math.hypot(dx, dy);
      const rip = Math.sin(dist * 0.85 - ph * 2) * 0.5 + 0.5;
      const sw = Math.sin(dx * 0.45 + ph) * Math.cos(dy * 0.45 - ph);
      if (dist > 10.6) return waterRim;
      if (dist < 4.0 && rip > 0.62) return waterHi;
      if (rip > 0.68 || sw > 0.68) return waterBright;
      if (dist > 7.8) return waterDeep;
      return waterMid;
    };
    S.box(2.2, 2.6, -1.25, 13.0, 12.6, 0.9, waterMid, waterPat);
    rasterPrims(prims, col, dep, oid, lin, hard);

    // 立体どうしの境目に濃い線を入れる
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

    // 1pxの濃い外周アウトライン
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) {
          buf[i] = OUT;
        }
      }
    }

    // 青い水面を遮らないよう、池の奥側・脇からふわっと立ち昇る湯気
    addPlume([-6.0, -4.5, 5.2], 19, t, 0.2, 1.8);
    addPlume([4.8, -6.2, 5.6], 21, t, 2.1, 2.0);
    addPlume([9.6, -0.5, 4.2], 16, t, 4.0, 1.6);
    // ゆっくり浮かんで消える湯気の丸玉
    for (let k = 0; k < 3; k++) {
      const u = ((t / N) + k * 0.33) % 1;
      const sx = Math.round(Math.sin(u * Math.PI * 3 + k * 2.2) * 5.0 + (k - 1) * 5.5);
      const sy = -Math.round(u * 18);
      const rr = u < 0.25 ? 2 : u < 0.7 ? 3 : 2;
      if (u < 0.86) addPuff([1.8, -6.2, 7.2], sx, sy, rr);
    }

    // 湯気の縁取り（淡い青灰でくっきり分離）
    const mistMask = new Uint8Array(len);
    for (const m of mist) {
      const x = m[0], y = m[1];
      if (x >= 2 && x < size - 2 && y >= 2 && y < size - 2) mistMask[y * size + x] = 1;
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        if (!mistMask[y * size + x]) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (!mistMask[ny * size + nx]) put(nx, ny, MISTL);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);

    // 水面と湯気の小さなきらめき
    for (let k = 0; k < 3; k++) {
      const tt = (t + k * 16) % N;
      if (tt < 10) {
        const p = scr([-1 + k * 2.6, 2.2 - k * 1.1, 0.2][0], [-1 + k * 2.6, 2.2 - k * 1.1, 0.2][1], 0.4);
        sparks.push([p[0], p[1], tt < 4 ? 1 : 0]);
      }
    }
    for (const q of sparks) {
      put(q[0], q[1], WHITE);
      if (q[2]) {
        put(q[0] - 1, q[1], MIST2); put(q[0] + 1, q[1], MIST2);
        put(q[0], q[1] - 1, MIST2); put(q[0], q[1] + 1, MIST2);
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
return volcanic_hot_spring_mist_iso;
},
function(){
const brass_towel_ring_holder_iso = (() => {
  // 壁掛けの丸い真鍮タオルリング　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 41, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [50, 22, 48], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_HI = hx("#fff4b2");

  const brass = ramp("#dfb03e", 0.55), brassDark = ramp("#b47d24", 0.55);
  const plateWall = ramp("#8b5a23", 0.5);
  const towel = ramp("#e8eef8", 0.36), towelShade = ramp("#c6d2e6", 0.38);
  const stripeBlue = ramp("#4a77b5", 0.45), stripeGold = ramp("#e2b444", 0.42);

  let prims = [], nid = 0, gid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cylX(x0, x1, cy, cz, r, mat) {
      // x軸方向円柱を簡易の球チェーンではなく回転円柱(k=1)で描画
      add(1, { c: [(x0 + x1) / 2, cy, cz], q: [cy, cz, x0, x1, r, 0], ax: 1, r: Math.hypot(r, (x1 - x0) / 2), mat });
    }
  };

  const LX = -0.3, LY = 0.5, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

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
      const q = p.q, uy = oy - q[0], uz = oz - q[1], r = q[4];
      const A = dy * dy + dz * dz, B = uy * dy + uz * dz, C = uy * uy + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let xa = (q[2] - ox) / dx, xb = (q[3] - ox) / dx;
      if (xa > xb) { const w = xa; xa = xb; xb = w; }
      const lo = sa > xa ? sa : xa;
      if (sb >= xb) {
        if (xb < lo) return false;
        s = xb; hnx = dx > 0 ? 1 : -1; hny = 0; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const wy = uy + s * dy, wz = uz + s * dz, l = Math.hypot(wy, wz) || 1;
        hnx = 0; hny = wy / l; hnz = wz / l;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  // 静的な真鍮ウォールプレート＋支柱＋丸い真鍮リングをベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  // 左奥に固定された真鍮ロゼット台座
  S.grp(() => {
    S.cylX(-9.0, -5.2, -1.0, 17.5, 6.8, brassDark);
    S.cylX(-5.4, -3.2, -1.0, 17.5, 5.2, brass);
    S.cylX(-3.2, 2.2, -1.0, 17.5, 2.5, plateWall);
  });
  // 台座の留め具＋前面ノブ球
  S.line_(() => {
    S.ell(2.6, -1.0, 17.5, 4.6, 4.6, 4.6, brass);
    // 丸い真鍮のタオルリング（YZ平面上に斜め配置で立体感を最大化）
    S.grp(() => {
      const RC = 14.2, cy = -1.0, cz = 4.6, x0 = 2.4;
      for (let i = 0; i < 64; i++) {
        const a = i * Math.PI * 2 / 64;
        const py = cy + Math.cos(a) * RC;
        const pz = cz + Math.sin(a) * RC;
        S.ell(x0, py, pz, 2.75, 2.75, 2.75, brass);
      }
    });
  });

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);
  const staticId = nid;

  const towelPat = (x, y, z, nx) => {
    const fold = Math.sin(y * 0.55) * 0.5;
    if (z < -20.8 && z > -23.0) return stripeGold;
    if (z <= -19.2 && z >= -20.8) return stripeBlue;
    if (z < -23.5) return towelShade;
    // ワッフル織り格子パターン
    const gx = Math.floor(y + 40) & 3;
    const gz = Math.floor(z + 40) & 3;
    if (gx === 0 || gz === 0) return towelShade;
    return fold > 0.25 && nx < 0.2 ? towelShade : towel;
  };

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0); prims = []; nid = staticId; gid = 0; strong = false;

    // そよ風でふわりと揺れる白いワッフル織りハンドタオル
    const sway = Math.sin(t * Math.PI * 2 / N) * 0.14;
    const pivot = [2.4, -1.0, -7.8];
    const rotM = Rz(sway * 0.22);
    const tiltM = Rx(0.06 + Math.sin(t * Math.PI * 4 / N) * 0.04);
    const M = [
      rotM[0] * tiltM[0] + rotM[1] * tiltM[3] + rotM[2] * tiltM[6],
      rotM[0] * tiltM[1] + rotM[1] * tiltM[4] + rotM[2] * tiltM[7],
      rotM[0] * tiltM[2] + rotM[1] * tiltM[5] + rotM[2] * tiltM[8],
      rotM[3] * tiltM[0] + rotM[4] * tiltM[3] + rotM[5] * tiltM[6],
      rotM[3] * tiltM[1] + rotM[4] * tiltM[4] + rotM[5] * tiltM[7],
      rotM[3] * tiltM[2] + rotM[4] * tiltM[5] + rotM[5] * tiltM[8],
      rotM[6] * tiltM[0] + rotM[7] * tiltM[3] + rotM[8] * tiltM[6],
      rotM[6] * tiltM[1] + rotM[7] * tiltM[4] + rotM[8] * tiltM[7],
      rotM[6] * tiltM[2] + rotM[7] * tiltM[5] + rotM[8] * tiltM[8]
    ];

    S.rot(M, pivot);
    S.line_(() => {
      S.grp(() => {
        // リングに掛けた上部の折り返しロール
        S.box(2.4, -1.0, -7.4, 4.8, 9.6, 3.0, towel, (x, y, z) => ((Math.floor(y + 40) & 3) === 0 || (Math.floor(z + 40) & 3) === 0) ? towelShade : towel);
        // 前後に垂れる二枚の布面
        S.box(5.0, -1.0, -17.2, 2.2, 10.6, 9.6, towel, towelPat);
        S.box(-0.2, -1.0, -16.4, 2.0, 9.8, 8.8, towelShade, towelPat);
        // ふんわり波打つ裾の丸み
        S.ell(5.2, -7.5, -26.0, 2.3, 4.2, 2.2, towel, towelPat);
        S.ell(5.2, -1.0, -26.3, 2.5, 4.4, 2.2, towel, towelPat);
        S.ell(5.2, 5.5, -26.0, 2.3, 4.2, 2.2, towel, towelPat);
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

    // 真鍮リングを走る金の光沢スパークル
    const sa = (t / N) * Math.PI * 2 + 0.9;
    if (Math.sin(sa) > -0.2) {
      const g = scr(3.8, -1.0 + Math.cos(sa) * 14.2, 4.6 + Math.sin(sa) * 14.2);
      put(g[0], g[1], WHITE);
      if (t % 12 < 6) {
        put(g[0] - 1, g[1], GOLD_HI); put(g[0] + 1, g[1], GOLD_HI);
        put(g[0], g[1] - 1, GOLD_HI); put(g[0], g[1] + 1, GOLD_HI);
      }
    }
    // ノブ球の艶点
    const kb = scr(5.5, -1.0, 20.5);
    put(kb[0] - 1, kb[1] - 1, WHITE);
    put(kb[0], kb[1] - 1, GOLD_HI);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_towel_ring_holder_iso;
},
function(){
const painted_wooden_birdhouse_iso = (() => {
  // 花模様の小さな壁掛け巣箱飾り　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 51, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 54], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), STAR = hx("#ffe97a"), STAR_P = hx("#ffd0d8");

  const skyWall = ramp("#7bb9e0", 0.46), skySeam = ramp("#568cb8", 0.48);
  const roofRed = ramp("#cf424a", 0.52), roofDark = ramp("#9a2b37", 0.54);
  const wood = ramp("#9e6234", 0.52), woodLight = ramp("#cf8c4e", 0.44);
  const brass = ramp("#e8b842", 0.5), holeDark = flat("#241521"), rimBrown = ramp("#7a4522", 0.55);
  const flowerPink = flat("#f58ab4"), flowerYel = flat("#ffe066"), leaf = flat("#59b066"), cream = ramp("#f4ece0", 0.35);

  let prims = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) {
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c, r, mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cylY(cx, cz, y0, y1, r, mat, pat) {
      add(1, { c: [cx, (y0 + y1) / 2, cz], q: [cx, cz, y0, y1, r, 0], r: Math.hypot(r, (y1 - y0) / 2), mat, pat });
    }
  };
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
      const q = p.q, ux = X0 - q[0], uz = -q[1], r = q[4];
      const A = 2, B = ux + uz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const ya = q[2] - Y0, yb = q[3] - Y0;
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        s = yb; hnx = 0; hny = 1; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const wx = ux + s, wz = uz + s, l = Math.hypot(wx, wz) || 1;
        hnx = wx / l; hny = 0; hnz = wz / l;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  // スカラップ付きの木製土台
  S.grp(() => {
    S.box(0, 0, -9.8, 14.2, 13.8, 2.0, wood);
    for (let u = -10; u <= 10; u += 5) {
      S.ell(u, 13.8, -11.4, 2.2, 1.5, 1.7, woodLight);
      S.ell(14.2, u, -11.4, 1.5, 2.2, 1.7, wood);
    }
  });

  // 水色に塗られた巣箱本体＋描かれた小花と板目
  const wallPat = (x, y, z, nx, ny) => {
    if (ny > 0.5) {
      // 正面左壁：丸穴の周辺と小花模様
      const dHole = Math.hypot(x, z - 7.8);
      if (dHole < 5.0) return holeDark;
      if (dHole < 6.4) return rimBrown;
      if (Math.hypot(x + 7.2, z - 0.8) < 1.8) return flowerPink;
      if (Math.hypot(x + 7.2, z - 0.8) < 2.6) return leaf;
      if (Math.hypot(x - 7.2, z + 0.5) < 1.7) return flowerYel;
      if (Math.abs(x + 7.2) < 0.7 && z < -0.5 && z > -5.5) return leaf;
      if (Math.abs(x - 7.2) < 0.7 && z < -0.5 && z > -5.5) return leaf;
      return (Math.abs(x) % 5 < 0.65) ? skySeam : skyWall;
    }
    if (nx > 0.5) {
      // 右側面：小花ブーケ
      if (Math.hypot(y - 3.0, z - 1.5) < 2.0) return flowerPink;
      if (Math.hypot(y + 4.0, z - 3.5) < 1.8) return flowerYel;
      if (Math.hypot(y - 0.2, z + 2.5) < 1.5) return leaf;
      if (Math.abs(y - 3.0) < 0.7 && z < 0.2 && z > -5.5) return leaf;
      if (Math.abs(y + 4.0) < 0.7 && z < 2.0 && z > -5.2) return leaf;
      return (Math.abs(y) % 5 < 0.65) ? skySeam : skyWall;
    }
    return skyWall;
  };
  S.ypr(-10.5, 10.5, [[-11.8, -7.8], [11.8, -7.8], [11.8, 13.8], [0, 24.5], [-11.8, 13.8]], skyWall, wallPat);

  // 三角の赤い屋根（左右の傾斜屋根＋軒のクリーム縁取り）
  const roofPat = (x, y, z) => (Math.floor(y + 20) % 4 === 0) ? roofDark : roofRed;
  S.line_(() => {
    S.grp(() => {
      S.ypr(-14.2, 14.2, [[-15.8, 10.8], [0, 25.0], [0, 29.2], [-17.4, 13.8]], roofRed, roofPat);
      S.ypr(-14.2, 14.2, [[0, 25.0], [15.8, 10.8], [17.4, 13.8], [0, 29.2]], roofRed, roofPat);
    });
    // 棟飾りの真鍮キャップと吊り輪
    S.box(0, 0, 28.6, 2.2, 14.6, 1.4, cream);
    S.ell(0, 0, 31.6, 2.8, 2.8, 2.6, brass);
    S.ell(0, 0, 35.0, 1.9, 1.9, 1.6, brass);
  });

  // 正面丸穴の下の飾り板
  S.box(0, 11.4, -4.5, 3.0, 1.2, 3.0, cream);

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);
  const staticId = nid;

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0); prims = []; nid = staticId; gid = 0; strong = false;

    // 軽く上下に揺れる止まり木ペグ
    const bob = Math.sin(t * Math.PI * 2 / N * 2) * 0.65;
    S.line_(() => {
      S.cylY(0, 0.2 + bob, 10.2, 19.6, 1.65, woodLight);
      S.ell(0, 19.8, 0.2 + bob, 1.8, 1.6, 1.8, wood);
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

    // 丸穴の周りを舞う小さな星光
    for (let k = 0; k < 3; k++) {
      const a = t * Math.PI * 2 / N + k * 2.09;
      const sx = Math.cos(a) * 6.8;
      const sz = 7.8 + Math.sin(a) * 5.2;
      const pt = scr(sx, 12.8, sz);
      const pulse = Math.floor((t + k * 16) % 24);
      const c = k === 1 ? STAR_P : STAR;
      if (pulse < 16) {
        put(pt[0], pt[1], WHITE);
        if (pulse > 3 && pulse < 11) {
          put(pt[0] - 1, pt[1], c); put(pt[0] + 1, pt[1], c);
          put(pt[0], pt[1] - 1, c); put(pt[0], pt[1] + 1, c);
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
return painted_wooden_birdhouse_iso;
},
function(){
const desert_solar_glider_iso = (() => {
  // 青い太陽翼が広がる無人滑空機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 54], L = [255, 252, 240];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLINT = hx("#d4f4ff");

  const body = ramp("#edf3fc", 0.44), wingEdge = ramp("#dce6f5", 0.42);
  const solar = ramp("#285db8", 0.52), solarLight = ramp("#4a8be8", 0.35), solarGrid = ramp("#9ad0ff", 0.25);
  const canopy = ramp("#3a69b0", 0.5), sheenA = flat("#b8e8ff"), sheenB = flat("#ffffff");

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
    rot(M, p, v) {
      const mv = v || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + mv[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + mv[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + mv[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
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

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false; curM = null; curT = null;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    const ph = t * Math.PI * 2 / N;
    const bob = Math.sin(ph) * 2.0;
    const flex = Math.sin(ph * 2) * 0.085;
    const sweep = ((t % 24) / 24) * 56 - 28;

    const solarPat = (x, y, z, nx, ny, nz) => {
      if (nz < 0.45) return wingEdge;
      const dist = (x + y * 0.35) - sweep;
      if (dist > -1.2 && dist < 1.2) return sheenB;
      if (dist >= 1.2 && dist < 3.0) return sheenA;
      if (Math.abs(x) % 5 < 0.7 || Math.abs(y) < 0.5) return solarGrid;
      return (Math.floor((x + 40) / 5) & 1) ? solarLight : solar;
    };

    // 細長い真っ白な胴体と機首センサー、尾翼（奥行きに沿って斜めに滑空）
    curM = null; curT = null;
    S.line_(() => {
      S.grp(() => {
        S.ell(-2.0, 4.0, bob + 0.2, 3.2, 16.5, 2.7, body);
        S.ell(-2.0, 17.0, bob - 0.1, 2.1, 5.2, 1.9, body);
        S.ell(-2.0, 14.5, bob + 1.4, 1.7, 3.8, 1.5, canopy);
        S.ell(-2.0, -10.5, bob + 0.6, 1.8, 8.8, 1.8, body);
      });
      // V字尾翼＋水平尾翼
      S.rot(Ry(-0.55), [-2.0, -17.5, bob + 1.2]);
      S.box(-2.0, -17.2, bob + 4.8, 0.7, 2.8, 4.4, wingEdge, (x, y, z) => z > bob + 3.5 && Math.abs(y + 17.2) < 1.6 ? solar : wingEdge);
      S.end();
      S.rot(Ry(0.55), [-2.0, -17.5, bob + 1.2]);
      S.box(-2.0, -17.2, bob + 4.8, 0.7, 2.8, 4.4, wingEdge, (x, y, z) => z > bob + 3.5 && Math.abs(y + 17.2) < 1.6 ? solar : wingEdge);
      S.end();
      S.box(-2.0, -17.8, bob + 1.0, 6.2, 2.1, 0.6, wingEdge, solarPat);
    });

    // 左右に長く伸びる青いソーラーパネル主翼（しなやかに上下しなる）
    S.line_(() => {
      S.rot(Ry(-0.10 - flex), [-2.0, 2.0, bob + 1.0]);
      S.box(-14.2, 2.2, bob + 1.2, 13.0, 3.9, 0.85, wingEdge, solarPat);
      S.box(-27.2, 1.4, bob + 2.2, 2.6, 2.6, 0.7, body);
      S.end();

      S.rot(Ry(0.10 + flex), [-2.0, 2.0, bob + 1.0]);
      S.box(10.2, 2.2, bob + 1.2, 13.0, 3.9, 0.85, wingEdge, solarPat);
      S.box(23.2, 1.4, bob + 2.2, 2.6, 2.6, 0.7, body);
      S.end();
    });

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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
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

    // 太陽光反射のきらめき星（主翼の上を移動）
    const gx = Math.max(-20, Math.min(20, sweep * 0.8));
    if (t % 24 < 12) {
      const sp = scr(gx, 2.2, bob + 3.0);
      put(sp[0], sp[1], WHITE);
      if (t % 24 > 2 && t % 24 < 9) {
        put(sp[0] - 1, sp[1], GLINT); put(sp[0] + 1, sp[1], GLINT);
        put(sp[0], sp[1] - 1, GLINT); put(sp[0], sp[1] + 1, GLINT);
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
return desert_solar_glider_iso;
},
function(){
const banded_collar_linen_iso = (() => {
  // 立ち襟の生成りリネンシャツ　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 42, K = 1.24;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [58, 38, 42], L = [255, 252, 244];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728");

  const linen = ramp("#efe6d4", 0.38), linenWeave = ramp("#dfd2bc", 0.42);
  const placket = ramp("#e6dac4", 0.42), neckIn = ramp("#766351", 0.54);
  const button = ramp("#fbf7ee", 0.32), btnDot = ramp("#9a8b78", 0.45), tagTan = ramp("#b58958", 0.45);

  let prims = [], nid = 0, gid = 0, strong = false, curM = null, curT = null;
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    }
  };

  const LX = -0.28, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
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
    } else if (p.k === 3) {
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
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  const weavePat = (x, y, z) => ((Math.floor(x + 40) + Math.floor(z * 2 + 40)) % 5 === 0) ? linenWeave : linen;

  // 静的な胴体上半身・立ち襟・胸ポケット・貝ボタン
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  S.grp(() => {
    // すっきり薄手で自然な立体フォルムのリネン胴体
    S.box(0, 0, 1.5, 11.2, 5.2, 13.8, linen, (x, y, z) => {
      if (y > 3.6 && Math.abs(x) < 1.9) return placket;
      return weavePat(x, y, z);
    });
    // 肩のなだらかな傾斜ヨーク
    S.ell(0, 0, 13.8, 13.2, 5.6, 5.2, linen, weavePat);
  });

  // 立ち襟（バンドカラー）＋内側のタグ
  S.line_(() => {
    S.tube(0, 0, 17.0, 21.8, 6.6, 6.2, 1.4, 18.2, linen, (x, y, z, inn) => {
      if (!inn) return linen;
      if (Math.abs(x) < 2.2 && y < -1.8 && z > 18.4) return tagTan;
      return neckIn;
    });
  });

  // 前立ての貝ボタン（縦並び4個）と左胸ポケット
  S.line_(() => {
    for (const bz of [13.2, 6.8, 0.4, -6.0]) {
      S.ell(0, 5.6, bz, 1.35, 0.8, 1.35, button);
      S.ell(0, 6.3, bz, 0.45, 0.35, 0.45, btnDot);
    }
    S.box(5.8, 4.9, 5.5, 3.3, 0.9, 4.0, linen, (x, y, z) => z > 8.6 ? linenWeave : weavePat(x, y, z));
  });

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);
  const staticId = nid;

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0); prims = []; nid = staticId; gid = 0; strong = false;

    const ph = t * Math.PI * 2 / N;
    const sw = Math.sin(ph) * 0.08;
    const sw2 = Math.cos(ph) * 0.06;

    // 爽やかな夏風で揺れる左右の袖と丸いシャツ裾
    S.line_(() => {
      S.rot(Ry(-0.42 - sw), [-11.5, 0, 13.0]);
      S.box(-15.5, 0, 5.2, 3.8, 4.2, 8.4, linen, weavePat);
      S.box(-15.8, 0, -2.5, 4.1, 4.4, 1.4, linenWeave);
      S.ell(-15.8, 0, -3.5, 3.1, 3.2, 1.0, neckIn);
      S.end();

      S.rot(Ry(0.42 + sw), [11.5, 0, 13.0]);
      S.box(15.5, 0, 5.2, 3.8, 4.2, 8.4, linen, weavePat);
      S.box(15.8, 0, -2.5, 4.1, 4.4, 1.4, linenWeave);
      S.ell(15.8, 0, -3.5, 3.1, 3.2, 1.0, neckIn);
      S.end();

      S.rot(Rx(sw2 * 0.8), [0, 0, -10.0]);
      S.ell(0, 0, -12.6, 11.4, 5.2, 4.6, linen, (x, y, z) => {
        if (y > 3.5 && Math.abs(x) < 1.9) return placket;
        if (Math.abs(x - Math.sin(ph) * 2.5) < 1.6 && z < -13) return linenWeave;
        return weavePat(x, y, z);
      });
      S.end();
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
return banded_collar_linen_iso;
},
function(){
const ear_thermometer_cover_iso = (() => {
  // 体温計の保護カバー小箱　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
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
  const OX = 40, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 26, 56], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ICE = hx("#c8f0ff");

  const boxWhite = ramp("#f0f5fc", 0.36), boxBlue = ramp("#5ba8e6", 0.46), boxNavy = ramp("#2e6db2", 0.48);
  const cavity = ramp("#233b60", 0.58), flapWhite = ramp("#e2ecf8", 0.40);
  const lineBlue = ramp("#9bc8eb", 0.38), crossWhite = flat("#ffffff");
  const coneMat = ramp("#d9f3ff", 0.36), coneRim = ramp("#8fc9ec", 0.42), sheen = flat("#ffffff");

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
    }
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  // 箱の外壁パターン（白と水色の清潔な医療デザイン＋プラス印マーク）
  const boxPat = (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return boxWhite;
    if (z < -12.0) return boxNavy;
    if (z < -7.5) return boxBlue;
    if (ny > 0.5) {
      // 正面左面：青い丸に白い十字＋情報ライン
      const d = Math.hypot(x + 4.8, z - 0.5);
      if (d < 5.0) {
        if ((Math.abs(x + 4.8) < 1.3 && Math.abs(z - 0.5) < 3.4) || (Math.abs(x + 4.8) < 3.4 && Math.abs(z - 0.5) < 1.3)) return crossWhite;
        return boxBlue;
      }
      if (x > 2.2 && x < 10.6 && ((z > 1.8 && z < 3.2) || (z > -2.2 && z < -0.8))) return lineBlue;
      if (z > 6.5) return boxBlue;
      return boxWhite;
    }
    if (nx > 0.5) {
      // 右側面：クリーンな横帯ライン
      if (z > 6.5) return boxBlue;
      if (Math.abs(y) < 5.5 && z > -2.5 && z < 0.0) return lineBlue;
      return boxWhite;
    }
    return boxWhite;
  };

  // 静的な箱本体・内部の暗い空洞・開いた側面フラップをベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  // 奥・底の暗い空洞ベース
  S.box(0, 0, -4.5, 13.5, 10.5, 10.2, cavity);
  // 4面の厚紙外壁（上部を開放して保護カバーが顔を出す構造）
  S.grp(() => {
    S.box(0, 9.8, -2.5, 14.2, 1.3, 12.6, boxWhite, boxPat);
    S.box(0, -9.8, -2.5, 14.2, 1.3, 12.6, boxWhite, boxPat);
    S.box(13.2, 0, -2.5, 1.3, 10.6, 12.6, boxWhite, boxPat);
    S.box(-13.2, 0, -2.5, 1.3, 10.6, 12.6, boxWhite, boxPat);
  });

  // 上部の開いたフラップ蓋
  S.line_(() => {
    S.rot(Ry(-0.55), [-13.5, 0, 10.0]);
    S.box(-16.2, 0, 12.5, 1.0, 9.6, 3.6, flapWhite);
    S.end();
    S.rot(Ry(0.55), [13.5, 0, 10.0]);
    S.box(16.2, 0, 12.5, 1.0, 9.6, 3.6, flapWhite);
    S.end();
    S.rot(Rx(-0.45), [0, -10.0, 10.0]);
    S.box(0, -12.6, 13.8, 12.2, 1.0, 4.4, boxBlue);
    S.end();
  });

  // 左と右に並んだ固定の透明円錐カバー2本
  S.line_(() => {
    S.cyl(-6.8, -0.5, 2.0, 21.8, 4.4, 1.4, coneMat, (x, y, z) => z < 8.5 ? coneRim : coneMat);
    S.cyl(6.8, -0.5, 2.0, 21.8, 4.4, 1.4, coneMat, (x, y, z) => z < 8.5 ? coneRim : coneMat);
  });

  rasterPrims(prims, sCol, sDep, sOid, sLin, sHard);
  const staticId = nid;

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    col.set(sCol); dep.set(sDep); oid.set(sOid); lin.set(sLin); hard.set(sHard);
    buf.fill(0); prims = []; nid = staticId; gid = 0; strong = false;

    // 中央の透明チップカバーがぴょこんと1つせり出して光沢が走る
    const u = t / N;
    let lift = 0;
    if (u < 0.25) {
      const k = u / 0.25;
      lift = Math.sin(k * Math.PI * 0.5) * 6.8;
    } else if (u < 0.5) {
      lift = 6.8;
    } else if (u < 0.78) {
      const k = (u - 0.5) / 0.28;
      lift = (1 - k * k) * 6.8;
    }
    const sheenZ = 6.0 + ((t % 18) / 18) * 18.0 + lift * 0.4;

    S.line_(() => {
      S.cyl(0, 1.2, 2.0 + lift, 22.8 + lift, 4.6, 1.4, coneMat, (x, y, z) => {
        if (Math.abs(z - sheenZ) < 1.8 && y > -0.5) return sheen;
        if (z < 7.8 + lift) return coneRim;
        return coneMat;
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

    // せり出したカバー先端のクリーンなきらめき
    if (lift > 3.5) {
      const p = scr(-0.8, 1.2, 22.8 + lift);
      put(p[0], p[1] - 1, WHITE);
      if (t % 12 < 6) {
        put(p[0] - 1, p[1] - 1, ICE); put(p[0] + 1, p[1] - 1, ICE);
        put(p[0], p[1] - 2, ICE); put(p[0], p[1], ICE);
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
return ear_thermometer_cover_iso;
},
function(){
const kids_house_frame_bed_iso = (() => {
  // 屋根枠が可愛い家型子どもベッド　12fps・44コマ（アイソメトリック立体）
  const size = 80, N = 44;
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
  const OX = 40, OY = 49, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 24, 52], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CORD = hx("#69524c");
  const birch = ramp("#dfc09a", 0.46), birchGrain = ramp("#c59f76", 0.48);
  const duvet = ramp("#72b2e0", 0.46), duvetLight = ramp("#a5d4f6", 0.36);
  const mattress = ramp("#f4f6fb", 0.34), pillow = ramp("#fff7f2", 0.32), cheekPink = ramp("#f5b6c2", 0.38);
  const starColors = [hx("#ffd966"), hx("#ff99b8"), hx("#8be4f5"), hx("#fff0a8"), hx("#b8a8ff")];

  let prims = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) {
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]).flat(), c, r, mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  const woodPat = (x, y, z) => (Math.floor(x * 0.8 + y * 0.8 + z * 0.4 + 40) % 7 === 0) ? birchGrain : birch;

  // 白木の家型ベッドフレーム＋マットレス＋水色のふっくら布団をベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  // マットレス＆枕＆水色のふっくらキルト布団
  S.box(0, 0, -4.5, 16.0, 10.6, 2.8, mattress);
  S.line_(() => {
    // 枕（奥側ヘッドボード寄り）
    S.ell(-10.8, -0.5, 0.2, 4.2, 6.8, 2.2, pillow, (x, y) => Math.hypot(x + 11.2, y - 2.2) < 2.1 ? cheekPink : pillow);
    // ふっくら水色布団（波打つキルティング模様）
    const quiltPat = (x, y, z) => {
      if (x < -4.2) return mattress;
      const q = Math.sin(x * 0.55) + Math.sin(y * 0.55);
      return q > 0.7 ? duvetLight : duvet;
    };
    S.box(4.8, 0, -0.4, 10.6, 10.4, 2.7, duvet, quiltPat);
    S.ell(4.8, 0, 1.4, 10.8, 10.5, 1.9, duvet, quiltPat);
    // 折り返し白い縁
    S.box(-4.8, 0, 1.8, 1.9, 10.4, 1.6, mattress);
  });

  // 4本の白木コーナー支柱＋床枠
  S.line_(() => {
    const px = 17.5, py = 12.0;
    // 奥側2本
    S.box(-px, -py, 3.0, 1.45, 1.45, 11.6, birch, woodPat);
    S.box(px, -py, 3.0, 1.45, 1.45, 11.6, birch, woodPat);
    // 下側の横枠レール
    S.box(0, -py, -7.2, px, 1.25, 1.6, birch, woodPat);
    S.box(-px, 0, -7.2, 1.25, py, 1.6, birch, woodPat);
    S.box(px, 0, -7.2, 1.25, py, 1.6, birch, woodPat);
    // ヘッドボードとフットボードの三角屋根枠（Aフレーム切妻）
    for (const ex of [-px, px]) {
      S.xpr(ex - 1.35, ex + 1.35, [[-py - 0.8, 13.5], [0, 27.6], [0, 30.8], [-py - 1.6, 16.0]], birch, woodPat);
      S.xpr(ex - 1.35, ex + 1.35, [[0, 27.6], [py + 0.8, 13.5], [py + 1.6, 16.0], [0, 30.8]], birch, woodPat);
    }
    // 頂上の棟ビーム＆奥側軒ビーム
    S.box(0, 0, 29.0, px + 1.6, 1.45, 1.45, birch, woodPat);
    S.box(0, -py, 14.0, px + 1.2, 1.25, 1.25, birch, woodPat);
    // 手前2本支柱と手前レール
    S.box(-px, py, 3.0, 1.45, 1.45, 11.6, birch, woodPat);
    S.box(px, py, 3.0, 1.45, 1.45, 11.6, birch, woodPat);
    S.box(0, py, -7.2, px, 1.25, 1.6, birch, woodPat);
    S.box(0, py, 14.0, px + 1.2, 1.25, 1.25, birch, woodPat);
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

    // 屋根の手前軒下に揺れる小さな星ガーランド（5個の星チャーム）
    const ph = t * Math.PI * 2 / N;
    const sway = Math.sin(ph) * 1.1;
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const x = -16.5 + u * 33.0;
      const sag = Math.sin(u * Math.PI) * 5.2;
      const p = scr(x, 12.2 + Math.sin(ph + u * 2.5) * 0.4, 14.0 - sag + sway * Math.sin(u * Math.PI) * 0.35);
      pts.push(p);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), CORD);
      }
    }
    for (let k = 0; k < 5; k++) {
      const idx = 2 + k * 3;
      const sp = pts[idx];
      const sc = starColors[k];
      const bx = sp[0], by = sp[1] + 2;
      const glint = (t + k * 9) % 22 < 5;
      put(bx, by - 1, OUT); put(bx, by + 3, OUT);
      put(bx - 2, by + 1, OUT); put(bx + 2, by + 1, OUT);
      put(bx - 1, by, sc); put(bx, by, glint ? WHITE : sc); put(bx + 1, by, sc);
      put(bx - 1, by + 1, sc); put(bx, by + 1, WHITE); put(bx + 1, by + 1, sc);
      put(bx, by + 2, sc);
      put(bx, by - 1, CORD);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kids_house_frame_bed_iso;
},
function(){
const brass_baritone_horn_iso = (() => {
  // 豊かな丸音の小型バリトンホルン　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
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
  const OX = 40, OY = 43, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [54, 24, 34], L = [255, 250, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), WAVE_A = hx("#ffe87a"), WAVE_B = hx("#ffb836");

  const brass = ramp("#e0ac34", 0.56), brassDeep = ramp("#b47920", 0.58);
  const bellIn = ramp("#7a3e10", 0.55), pearl = ramp("#f4f6fc", 0.34), silver = ramp("#c6d0e0", 0.46);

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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1], n = 5;
          for (let j = 0; j <= n; j++) {
            const k = j / n, u = (i + k) / (pts.length - 1);
            const r = r0 + (r1 - r0) * u;
            S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
          }
        }
      });
    }
  };
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }

  const LX = -0.3, LY = 0.5, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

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
            else {
              s = wall;
              const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.25;
            }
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  // 静的な黄金のバリトンホルン本体・大きく開いたベル・マウスピースをベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  // 太く巻かれた底のU字管ループ（奥側から手前側へ大きくうねる立体コイル）
  S.line_(() => {
    S.chain([
      [-10.2, 2.0, 9.5], [-11.2, 2.0, -4.5], [-8.8, 1.5, -15.5], [-1.5, 0.5, -20.5],
      [6.5, -1.0, -17.5], [10.6, -2.5, -7.8], [10.2, -2.5, 4.5], [7.2, -2.2, 11.2]
    ], 4.8, 3.6, brass);
    // 内側の補助U字巻管
    S.chain([
      [-5.2, -2.8, 8.2], [-6.0, -3.5, -3.5], [-2.0, -3.2, -10.8], [4.0, -2.8, -8.5], [6.2, -2.2, 1.2]
    ], 2.4, 2.4, brassDeep);
  });

  // 上向きに開く大きな黄金ベル（中空の内側が見える真の3Dラッパ型）
  S.line_(() => {
    S.tube(-8.8, 1.8, 7.5, 19.2, 4.6, 10.6, 1.4, 11.2, brass, (x, y, z, inn) => inn ? bellIn : brass);
  });

  // 右へ伸びるリードパイプ＋銀色のマウスピース
  S.line_(() => {
    S.chain([[5.8, 1.5, 1.0], [11.2, 1.8, 3.2], [16.4, 1.8, 6.2]], 1.45, 1.25, brass);
    S.ell(17.5, 1.8, 6.8, 2.4, 2.4, 2.0, silver);
  });

  // 3つのピストンケーシング（シリンダー筒）
  S.line_(() => {
    S.grp(() => {
      S.cyl(-1.8, 3.8, -5.8, 6.5, 2.25, 2.25, brassDeep);
      S.cyl(2.0, 2.8, -5.8, 6.5, 2.25, 2.25, brassDeep);
      S.cyl(5.8, 1.8, -5.8, 6.5, 2.25, 2.25, brassDeep);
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

    // 3つのピストンが交互に上下に動く
    const pos = [[-1.8, 3.8], [2.0, 2.8], [5.8, 1.8]];
    S.line_(() => {
      for (let k = 0; k < 3; k++) {
        const wave = Math.sin((t / N) * Math.PI * 2 * 2 - k * 1.45);
        const press = wave > 0.25 ? (wave - 0.25) * 3.1 : 0;
        const px = pos[k][0], py = pos[k][1];
        S.cyl(px, py, 6.4, 10.6 - press, 0.95, 0.95, silver);
        S.cyl(px, py, 10.4 - press, 11.9 - press, 1.85, 1.85, pearl);
      }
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

    // ベルから昇る温かな金の音波アーク
    const bc = scr(-8.8, 1.8, 22.0);
    for (let k = 0; k < 2; k++) {
      const u = ((t / N) + k * 0.5) % 1;
      const ay = bc[1] - Math.round(u * 11);
      const rx = 6 + u * 6.5;
      if (ay < 5 || u > 0.88) continue;
      const wc = u < 0.45 ? WAVE_A : WAVE_B;
      for (let a = -1.1; a <= 1.1; a += 0.14) {
        const wx = Math.round(bc[0] + Math.sin(a) * rx);
        const wy = Math.round(ay + (1 - Math.cos(a)) * 3.0);
        put(wx, wy, wc);
      }
    }
    // ベルの縁のきらめき
    if (t % 12 < 6) {
      const g = scr(-14.5, 4.0, 19.2);
      put(g[0], g[1], WHITE);
      put(g[0] - 1, g[1], WAVE_A); put(g[0] + 1, g[1], WAVE_A);
      put(g[0], g[1] - 1, WAVE_A); put(g[0], g[1] + 1, WAVE_A);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_baritone_horn_iso;
},
function(){
const sun_bear_crescent_iso = (() => {
  // 胸に太陽模様のマレーグマ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [24, 16, 36], L = [235, 240, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.5)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), EYE = hx("#14121d");

  const fur = ramp("#383e5a", 0.56), furDark = ramp("#262a40", 0.56);
  const crescent = ramp("#f5c230", 0.35), crescentWarm = flat("#ffe776");
  const muzzle = ramp("#cf9e74", 0.45), nose = ramp("#1d1a26", 0.4);
  const tongue = ramp("#f07f98", 0.42), pad = ramp("#d9a282", 0.38);

  let prims = [], nid = 0, gid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    }
  };

  const LX = -0.28, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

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
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false; curM = null; curT = null;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    const ph = t * Math.PI * 2 / N;
    const sway = Math.sin(ph) * 0.085;
    const wag = Math.sin(ph * 2) * 1.4;

    // ちょこんと座った両後足（固定土台）
    S.line_(() => {
      S.ell(-9.2, 6.2, -13.2, 5.2, 6.2, 4.6, furDark, (x, y, z) => (y > 9.8 && z < -12.0 && Math.hypot(x + 9.2, z + 13.6) < 2.6) ? pad : furDark);
      S.ell(8.6, 5.2, -13.2, 5.2, 6.2, 4.6, furDark, (x, y, z) => (y > 9.0 && z < -12.0 && Math.hypot(x - 8.6, z + 13.6) < 2.6) ? pad : furDark);
      // おしりベース
      S.ell(0, -1.5, -11.5, 11.2, 9.2, 6.8, furDark);
    });

    // 嬉しそうに揺れる胴体・胸の黄金三日月模様・丸頭・耳・長い舌
    S.rot(Ry(sway), [0, 0, -11.5]);
    S.line_(() => {
      // 胸の黄金U字三日月 bib を持つふくよかな胴体（正面+y方向へくっきり見せる）
      S.ell(0, 0, -2.5, 12.2, 9.6, 11.8, fur, (x, y, z) => {
        if (y > 4.5) {
          const u = x / 7.4;
          const v = (z - 2.6 + u * u * 3.8);
          if (Math.abs(x) < 7.6 && v > -4.8 && v < -0.4) return (v > -2.5 ? crescentWarm : crescent);
        }
        return fur;
      });
      // 前足（ちょこんとお腹に添える）
      S.ell(-10.2, 3.6, -2.5, 4.2, 4.8, 7.6, fur);
      S.ell(10.2, 2.8, -2.5, 4.2, 4.8, 7.6, fur);

      // 丸っこい頭＋耳
      S.ell(0, 1.8, 12.8, 11.2, 9.8, 9.8, fur);
      S.ell(-8.8, 0.2, 20.6, 3.6, 3.0, 3.6, fur, (x, y) => y > 1.2 ? muzzle : fur);
      S.ell(8.8, 0.2, 20.6, 3.6, 3.0, 3.6, fur, (x, y) => y > 1.2 ? muzzle : fur);

      // 明るい黄褐色のマズル（鼻口部）＋黒いつや鼻
      S.ell(0, 10.6, 10.8, 5.4, 4.2, 4.1, muzzle);
      S.ell(0, 14.5, 12.2, 2.0, 1.6, 1.5, nose);
    });

    // ちょろりと揺れる長いピンクの舌
    S.rot(Rz(wag * 0.14), [0, 13.0, 9.0]);
    S.line_(() => {
      S.grp(() => {
        S.ell(wag * 0.4, 14.4, 7.4, 2.2, 1.8, 2.2, tongue);
        S.ell(wag * 0.9, 15.0, 4.6, 2.0, 1.6, 2.3, tongue);
        S.ell(wag * 1.2, 15.2, 2.4, 1.7, 1.3, 1.8, tongue);
      });
    });
    S.end();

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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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

    // くりくりした瞳と白い光点（マズルの左右上へ均等配置）
    S.rot(Ry(sway), [0, 0, -11.5]);
    for (const [ex, ey] of [[-4.8, 9.2], [4.6, 9.0]]) {
      const e = scr(ex, ey, 15.8);
      put(e[0], e[1], EYE); put(e[0] + 1, e[1], EYE);
      put(e[0], e[1] + 1, EYE); put(e[0] + 1, e[1] + 1, EYE);
      put(e[0], e[1], WHITE);
    }
    S.end();

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sun_bear_crescent_iso;
},
function(){
const wind_carved_hoodoo_spire_iso = (() => {
  // 赤い帽子岩の細長い尖塔地形　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 49, K = 1.03;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [52, 18, 42], L = [255, 240, 206];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), DUST_A = hx("#ffcf9e"), DUST_B = hx("#f59c62"), DUST_C = hx("#fff0d4");

  const baseDark = ramp("#7d3324", 0.56), baseMid = ramp("#a8482e", 0.5);
  const bandWarm = ramp("#d9723c", 0.42), bandPale = ramp("#eb9f5c", 0.36), bandRed = ramp("#b44a2f", 0.52);
  const capRock = ramp("#a64028", 0.5), capTop = ramp("#d46d3a", 0.44);

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }

  const LX = -0.28, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 1) {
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }

  const strataPat = (x, y, z) => {
    const w = z + Math.sin(x * 0.35 + y * 0.3) * 0.9;
    const b = ((Math.floor(w * 0.72) % 4) + 4) % 4;
    if (b === 0) return bandRed;
    if (b === 1) return bandWarm;
    if (b === 2) return bandPale;
    return baseMid;
  };

  // 赤褐色の砂漠フーデュー奇岩をベイク
  prims = []; nid = 0; gid = 0; strong = false;
  sCol.fill(0); sDep.fill(-1e9); sOid.fill(0); sLin.fill(0); sHard.fill(0);

  // 岩盤マウンド土台＋小石
  S.grp(() => {
    S.cyl(0, 0, -14.8, -10.5, 19.5, 14.5, baseDark, strataPat);
    S.ell(0, 0, -10.2, 14.0, 13.0, 4.2, baseMid, strataPat);
    S.ell(-11.2, 7.2, -10.4, 3.0, 2.5, 1.8, bandWarm);
    S.ell(9.8, 5.2, -10.8, 2.6, 2.2, 1.6, baseDark);
  });

  // 浸食でくびれた細長い赤褐色の砂岩柱
  S.grp(() => {
    S.cyl(0, 0, -10.0, 2.0, 9.2, 6.2, bandWarm, strataPat);
    S.cyl(0, 0, 1.5, 12.2, 6.4, 7.4, bandPale, strataPat);
    S.cyl(0, 0, 11.5, 19.2, 6.6, 4.2, bandRed, strataPat);
  });

  // 細い首の上にバランスよく載った丸い硬岩の帽子岩
  S.line_(() => {
    S.grp(() => {
      S.ell(0.2, -0.2, 23.6, 11.2, 10.6, 6.0, capRock, (x, y, z, nz) => nz > 0.45 ? capTop : strataPat(x, y, z));
      S.ell(-2.0, 1.2, 26.8, 7.2, 6.6, 3.2, capTop);
      S.ell(4.0, -2.0, 25.4, 5.2, 4.6, 2.8, capRock);
    });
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

    // 柱の周りを立体的に旋回する赤い砂埃（深度バッファで前後を自動判定）
    const ph = t * Math.PI * 2 / N;
    for (let s = 0; s < 3; s++) {
      const zBase = -3.0 + s * 8.5;
      const rad = 11.2 - s * 1.4;
      for (let k = 0; k < 14; k++) {
        const a = ph + s * 2.1 + k * 0.22;
        const dx = Math.cos(a) * rad, dy = Math.sin(a) * rad;
        const dz = zBase + Math.sin(a * 2 + s) * 1.6;
        const p = scr(dx, dy, dz);
        if (p[0] >= 2 && p[0] < size - 2 && p[1] >= 2 && p[1] < size - 2) {
          const idx = p[1] * size + p[0];
          if (!col[idx] || p[2] > dep[idx] - 1.0) {
            put(p[0], p[1], k < 4 ? DUST_C : k < 9 ? DUST_A : DUST_B);
          }
        }
      }
    }
    // 舞い散る砂粒のスパーク
    for (let k = 0; k < 5; k++) {
      const a = -ph + k * 1.25;
      const p = scr(Math.cos(a) * 14.2, Math.sin(a) * 14.2, -5.0 + ((t + k * 9) % 24));
      if (p[0] >= 2 && p[0] < size - 2 && p[1] >= 2 && p[1] < size - 2) {
        const idx = p[1] * size + p[0];
        if (!col[idx] || p[2] > dep[idx]) put(p[0], p[1], k % 2 ? DUST_C : DUST_A);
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
return wind_carved_hoodoo_spire_iso;
}
]);
