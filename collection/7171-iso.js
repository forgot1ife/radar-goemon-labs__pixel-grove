window.pixelBatch("7171-iso",[
function(){
const pyrite_sun_mineral_disc_iso = (() => {
  // 放射状に輝く黄鉄鉱の太陽円盤　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hex("#251728");
  const CW = hex("#ffffff");
  const CY = hex("#fff09c");
  const SHALE = ["#1e2330", "#2c3345", "#3f4860", "#55607d", "#717e9e"].map(hex);
  const GOLD = ["#472f12", "#6e4b19", "#996c21", "#c7962c", "#e6be45", "#f7dc6a", "#fff3ad", "#ffffff"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.45) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  // 結晶の36本の放射筋
  const RAYS = 36;
  const rayLen = [];
  for (let i = 0; i < RAYS; i++) {
    const s = Math.sin(i * 12.9898) * 43758.5453;
    rayLen.push(0.86 + (s - Math.floor(s)) * 0.24);
  }

  // 頁岩スラブの角張った輪郭（2D XY平面上の標本母岩）
  const rockPts = [
    [-22, -3.5], [-19.4, -14], [-10.5, -20.2], [1.8, -21.1], [13.2, -17.6],
    [21.1, -8.8], [22, 3.5], [17.6, 14], [7.9, 20.2], [-5.3, 21.1], [-15.8, 16.7], [-21.1, 7.9]
  ];
  const rockPlanes = [];
  for (let i = 0; i < rockPts.length; i++) {
    const a = rockPts[i], b = rockPts[(i + 1) % rockPts.length];
    const ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey);
    const nx = ey / l, ny = -ex / l;
    rockPlanes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
  }

  const OX = 40, OY = 44;
  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function spark(sx, sy, r, c) {
    if (r < 1) return;
    put(sx, sy, CW);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : CW;
      put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
    }
    if (r >= 3) {
      put(sx - 1, sy - 1, CW); put(sx + 1, sy - 1, CW); put(sx - 1, sy + 1, CW); put(sx + 1, sy + 1, CW);
    }
  }

  // 凸多角柱との視線交差
  function hitPoly(ox, oy, oz, dx, dy, dz, planes, z0, z1) {
    let lo = -1e9, hi = 1e9, nx = 0, ny = 0, nz = 0;
    const all = planes.concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
    for (let i = 0; i < all.length; i++) {
      const p = all[i];
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      const num = p[3] - (p[0] * ox + p[1] * oy + p[2] * oz);
      if (den > 1e-9) {
        const v = num / den;
        if (v < hi) { hi = v; nx = p[0]; ny = p[1]; nz = p[2]; }
      } else if (den < -1e-9) {
        const v = num / den;
        if (v > lo) lo = v;
      } else if (num < 0) return null;
      if (hi < lo) return null;
    }
    return [hi, nx, ny, nz, ox + hi * dx, oy + hi * dy, oz + hi * dz];
  }

  // 頁岩層と黄鉄鉱の太陽円盤を少し斜め向きに傾けて立体感と視認性を最大化する
  const TILT = -0.34;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);
  const RD = 1, LD = 1;
  const LX = -0.32, LY = 0.45, LZ = 0.84;

  // 結晶角テーブル事前計算で高速化
  const RMAX = new Float32Array(128);
  for (let i = 0; i < 128; i++) {
    const idxF = (i / 128) * RAYS;
    const i0 = Math.floor(idxF) % RAYS;
    const spike = 1 - Math.abs(idxF - Math.floor(idxF) - 0.5) * 2;
    RMAX[i] = 0.86 + 0.16 * rayLen[i0] * (0.4 + 0.6 * spike);
  }
  const COS_RIB = new Float32Array(128), SIN_RDG = new Float32Array(128);
  for (let i = 0; i < 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    COS_RIB[i] = Math.cos(a * RAYS * 0.5);
    SIN_RDG[i] = Math.sin(a * RAYS);
  }

  // 静止している母岩スラブと黄鉄鉱円盤の幾何情報を初期化時に事前計算して超高速化
  const discR = 17.2;
  const rockAll = rockPlanes.concat([[0, 0, 1, 0.0], [0, 0, -1, 5.0]]);
  const shelfAll = [
    [-1, 0, 0, 12], [1, 0, 0, 12], [0, -1, 0, 9.5], [0, 1, 0, 9.5],
    [-0.7, -0.7, 0, 14], [0.7, -0.7, 0, 14], [0, 0, 1, 2.0], [0, 0, -1, 0.0]
  ];
  const staticCol = new Uint32Array(LEN);
  const staticLin = new Uint32Array(LEN);
  const staticDep = new Float32Array(LEN);
  const staticOid = new Int16Array(LEN);
  const discPx = [];
  {
    const rBase = discR + 2.4, rBase2 = rBase * rBase;
    const dx = 1, dy = CT + ST, dz = -ST + CT;
    const aCyl = dx * dx + dy * dy;
    for (let py = 12; py < S - 10; py++) {
      const sy = py + 0.5 - OY;
      for (let px = 8; px < S - 8; px++) {
        const sx = px + 0.5 - OX;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        const oyl = oy * CT, ozl = -oy * ST;
        let bestD = -1e9, bestC = 0, bestL = 0, bestId = 0;

        let lo = -1e9, hi = 1e9, hnx = 0, hny = 0, hnz = 0, ok = true;
        for (let i = 0; i < rockAll.length; i++) {
          const p = rockAll[i], den = p[0] * dx + p[1] * dy + p[2] * dz;
          const num = p[3] - (p[0] * ox + p[1] * oyl + p[2] * ozl);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = p[0]; hny = p[1]; hnz = p[2]; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { ok = false; break; }
          if (hi < lo) { ok = false; break; }
        }
        if (ok) {
          const hx = ox + hi * dx, hy = oyl + hi * dy, hz = ozl + hi * dz;
          const wn = hnx * LX + (hny * CT - hnz * ST) * LY + (hny * ST + hnz * CT) * LZ;
          const ledge = Math.sin(hx * 0.28 + hy * 0.36) * 0.14;
          const strata = Math.abs(hz + 2.4) < 0.7 ? -0.22 : (hz < -3.2 ? -0.1 : 0);
          let l = 0.28 + wn * 0.42 + ledge + strata;
          if (hnz > 0.5) {
            const dxy = Math.hypot(hx, hy);
            if (dxy > 19.0) l += 0.08;
            if (dxy < discR + 1.6) l -= 0.24;
          }
          bestD = hi;
          bestC = pick(SHALE, Math.max(0.04, Math.min(0.95, l)), px, py, 0.55);
          bestL = SHALE[0]; bestId = 1;
        }

        lo = -1e9; hi = 1e9; ok = true;
        const oxs = ox - 4.4, oys = oyl + 6.0;
        for (let i = 0; i < shelfAll.length; i++) {
          const p = shelfAll[i], den = p[0] * dx + p[1] * dy + p[2] * dz;
          const num = p[3] - (p[0] * oxs + p[1] * oys + p[2] * ozl);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = p[0]; hny = p[1]; hnz = p[2]; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { ok = false; break; }
          if (hi < lo) { ok = false; break; }
        }
        if (ok && hi > bestD) {
          const wn = hnx * LX + (hny * CT - hnz * ST) * LY + (hny * ST + hnz * CT) * LZ;
          const l = 0.3 + wn * 0.4 + Math.sin((oxs + hi) * 0.3 + (oys + hi * dy) * 0.3) * 0.12;
          bestD = hi;
          bestC = pick(SHALE, Math.max(0.06, Math.min(0.92, l)), px, py, 0.5);
          bestL = SHALE[0]; bestId = 2;
        }

        const idx = py * S + px;
        if (bestC) { staticCol[idx] = bestC; staticLin[idx] = bestL; staticDep[idx] = bestD; staticOid[idx] = bestId; }

        const b = ox * dx + oyl * dy;
        const c = ox * ox + oyl * oyl - rBase2;
        const disc = b * b - aCyl * c;
        if (disc >= 0) {
          const sq = Math.sqrt(disc);
          const sa = (-b - sq) / aCyl, sb = (-b + sq) / aCyl;
          const za = -ozl / dz, zb = (5.8 - ozl) / dz;
          const tMin = Math.max(sa, za), tMax = Math.min(sb, zb);
          if (tMax >= tMin) {
            let hitT = -1e9, hitAng = 0, hitAi = 0, hitR = 0, hitMaxR = 0, hitDH = 0;
            const steps = 16, dt = (tMax - tMin) / steps;
            for (let k = steps; k >= 0; k--) {
              const tt = tMin + k * dt;
              const hx = ox + tt * dx, hy = oyl + tt * dy, hz = ozl + tt * dz;
              const r = Math.hypot(hx, hy);
              let ang = Math.atan2(hy, hx);
              if (ang < 0) ang += Math.PI * 2;
              const ai = ((ang / (Math.PI * 2)) * 128) & 127;
              const maxR = discR * RMAX[ai];
              if (r <= maxR) {
                const rn = r / discR;
                const rib = COS_RIB[ai];
                const domeH = 2.3 + Math.sqrt(Math.max(0, 1 - rn * rn * 0.85)) * 1.9 + rib * 0.4 * (rn > 0.15 ? 1 : 0.2) + (rn < 0.18 ? 0.6 : 0);
                if (hz >= 0.0 && hz <= domeH) {
                  hitT = tt; hitAng = ang; hitAi = ai; hitR = r; hitMaxR = maxR; hitDH = domeH;
                  break;
                }
              }
            }
            if (hitT > bestD) {
              const hx = ox + hitT * dx, hy = oyl + hitT * dy, hz = ozl + hitT * dz;
              const rn = hitR / discR;
              const rib = COS_RIB[hitAi], ridge = SIN_RDG[hitAi];
              const onSide = hz < hitDH - 0.5 && hitR > hitMaxR - 1.2;
              if (onSide) {
                const l = 0.22 + ((-hx * 0.4 + hy * 0.55) / (hitR + 1e-4)) * 0.18 + rib * 0.08 - (hitDH - hz) * 0.04;
                staticCol[idx] = pick(GOLD, Math.max(0, Math.min(1, l)), px, py, 0.4);
              } else {
                const sharp = rib > 0 ? rib * rib : 0;
                const nx = hx / discR, ny = hy / discR;
                let baseL = 0.42 - 0.22 * nx + 0.26 * ny + 0.14 * Math.sqrt(Math.max(0, 1 - rn * rn))
                  + (rib * 0.19 + ridge * 0.07) * (rn > 0.15 ? 1 : 0.25);
                if (rn < 0.25 && rn > 0.17) baseL -= 0.2;
                if (rn > 0.86) baseL -= 0.14;
                const bayerOff = (((BAYER[(py & 3) * 4 + (px & 3)] + 0.5) / 16 - 0.5) * 0.4);
                discPx.push([idx, hitAng, baseL, 0.35 + 0.65 * sharp, rn < 0.16 ? 1 : 0, bayerOff, nx, ny]);
                staticCol[idx] = 1;
              }
              staticLin[idx] = GOLD[0]; staticDep[idx] = hitT; staticOid[idx] = 3;
            }
          }
        }
      }
    }
  }

  function render(f) {
    col.set(staticCol); lin.set(staticLin); dep.set(staticDep); oid.set(staticOid); buf.fill(0);
    const sweep = (f / N) * Math.PI * 2;
    const sw2 = Math.sin(sweep * 2) * 0.08;
    for (let i = 0; i < discPx.length; i++) {
      const p = discPx[i];
      let l;
      if (p[4]) {
        l = 0.62 - 0.22 * p[6] + 0.18 * p[7] + sw2;
      } else {
        let da = p[1] - sweep;
        if (da > Math.PI) da -= Math.PI * 2;
        else if (da < -Math.PI) da += Math.PI * 2;
        const c1 = Math.cos(da), c2 = -c1;
        const b1 = c1 > 0 ? Math.pow(c1, 10) : 0;
        const b2 = c2 > 0 ? Math.pow(c2, 13) * 0.85 : 0;
        l = p[2] + (b1 > b2 ? b1 : b2) * p[3] * 0.68;
      }
      if (l > 0.96) col[p[0]] = CW;
      else {
        const gi = Math.floor(Math.max(0, Math.min(1, l)) * GOLD.length + p[5]);
        col[p[0]] = GOLD[gi < 0 ? 0 : gi >= GOLD.length ? GOLD.length - 1 : gi];
      }
    }

    // 立体境界の濃い区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.5) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    // 1pxの濃い暗色外周アウトライン
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // 回転光に合わせて順に鋭く光る結晶先端のきらめき
    for (let k = 0; k < 8; k++) {
      const at = k * 6;
      const tt = (f - at + N) % N;
      if (tt < 8) {
        const r = [0, 1, 2, 3, 3, 2, 1, 0][tt];
        const ang = (k / 8) * Math.PI * 2;
        const lx = Math.cos(ang) * 16.0;
        const ly = Math.sin(ang) * 16.0;
        const lz = 2.8;
        const wy = ly * CT - lz * ST;
        const wz = ly * ST + lz * CT;
        const [gx, gy] = scr(lx, wy, wz);
        spark(gx, gy, r, CY);
      }
    }
    const ct = (f - 18 + N) % N;
    if (ct < 7) {
      const [gx, gy] = scr(-1, 0, 5.2);
      spark(gx, gy, [0, 1, 2, 2, 2, 1, 0][ct], CY);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return pyrite_sun_mineral_disc_iso;
},
function(){
const electric_desk_mug_warmer_iso = (() => {
  // 飲み物を保つ卓上カップ保温器　12fps・48コマ（真の2:1アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mkRamp(arr) { return arr.map(hx); }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f2f7ff"), MISTL = hx("#8fa1c2");
  const WOOD = mkRamp(["#3d1f12", "#5e321d", "#854b2c", "#ab683e", "#cf8c59", "#e6b07c"]);
  const PLATE = mkRamp(["#1b1a24", "#2b2a38", "#3e3d4f", "#545269"]);
  const HEAT = mkRamp(["#63141c", "#991d22", "#d43326", "#f25f2e", "#ff9b42", "#ffdf85"]);
  const MUG = mkRamp(["#172d57", "#234a85", "#3570b8", "#579cde", "#8ec4f5", "#c9e7ff"]);
  const MUG_W = mkRamp(["#3c2647", "#5c3452", "#874353"]);
  const COFFEE = mkRamp(["#2b1510", "#452319", "#693726", "#8c5138", "#ba7e59"]);
  const CORD = mkRamp(["#1f1d29", "#373547", "#545269"]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.45) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    prims.push(o);
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, step) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const n = Math.max(1, Math.ceil(l / (step || 1.1)));
        for (let j = 0; j <= n; j++) {
          const u = j / n, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      const cyc = ((k - Math.floor(f / 2) + seed * 4) % 12 + 12) % 12;
      if (cyc >= 8) continue;
      const sx = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 1.9) * 1.8);
      mist.push([sx, s[1] - k]);
      if (k < h - 3) mist.push([sx + 1, s[1] - k]);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, ox, oy) {
    const oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const LX = -0.32, LY = 0.45, LZ = 0.84;

  function render(f) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    const t = (f / N) * Math.PI * 2;
    const heat = 0.5 + 0.5 * Math.sin(t);
    const glow = Math.min(1, heat * 0.72 + (0.5 + 0.5 * Math.sin(t * 2 + 0.6)) * 0.28);

    // 1. 電源コード（右後ろから緩やかにカーブして伸びる）
    chain([[13, -11, 1.5], [17, -15, 1.5], [19, -19, 1.5]], 1.5, 1.5, CORD, 2.2);

    // 2. 木目調の丸型ヒーターコースター（厚みのある立体円盤＋発熱リング）
    cyl(-1, 1, 0, 5.4, 20.0, 19.6, WOOD, (x, y, z, i, nz, px0, py0) => {
      const dx = x + 1, dy = y - 1, r = Math.hypot(dx, dy);
      if (nz > 0.5) {
        if (r <= 16.6) {
          const rn = r / 16.6;
          // 鮮やかな赤い加熱リング（じんわり発光）
          if (rn > 0.68 && rn < 0.96) {
            const p = glow * 0.46 + 0.44 + Math.sin(t + Math.atan2(dy, dx) * 2) * 0.08;
            return [HEAT, Math.max(0.28, Math.min(0.99, p))];
          }
          if (rn > 0.57) return [HEAT, Math.max(0.08, glow * 0.4 - (0.68 - rn) * 2.1)];
          return [PLATE, 0.24 + (1 - rn) * 0.22 + glow * 0.08];
        }
        const grain = Math.sin((x + y * 0.5) * 0.9 + Math.sin(x * 0.28) * 1.6) * 0.12;
        return [WOOD, 0.64 + grain - (dx - dy) * 0.01];
      }
      const grain = Math.sin(Math.atan2(dy, dx) * 9 + z * 0.5) * 0.09;
      return [WOOD, 0.4 + grain - (5.4 - z) * 0.03];
    });

    // 手前側面の電源LEDランプ
    ell(10.5, 17.2, 2.5, 1.8, 1.8, 1.5, PLATE, () => [HEAT, glow > 0.55 ? 0.95 : 0.72]);
    const [lx0, ly0] = scr(10.5, 17.2, 2.8);
    sparks.push([lx0 - 1, ly0 - 1, WHITE]);

    // 3. 青いマグの丸い持ち手（右奥方向へ突き出す太いC字ハンドル）
    const hPts = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI * 0.46 + (i / 10) * Math.PI * 0.92;
      const hx = 9.4 + Math.cos(a) * 7.2;
      const hz = 15.2 + Math.sin(a) * 6.8;
      hPts.push([hx, 1.0, hz]);
    }
    chain(hPts, 2.1, 2.1, MUG, 2.0);

    // 4. 青いマグ本体（中空リム・内壁・波打つ温かいコーヒー液面）
    grp(() => {
      tube(-1, 1, 5.4, 25.4, 10.9, 11.4, 2.0, 22.0, MUG, (x, y, z, i, nz, px0, py0) => {
        if (i && nz > 0.5) {
          // コーヒー液面
          const dx = x + 1, dy = y - 1, r = Math.hypot(dx, dy) / 9.4;
          const rip = Math.sin(r * 8 - t * 2) * 0.09;
          return [COFFEE, Math.max(0.06, Math.min(0.95, 0.48 - (dx - dy) * 0.025 + rip))];
        }
        if (i) return [MUG, 0.14 + (z - 22.0) * 0.08];
        if (nz > 0.5) return [MUG, 0.85];
        const dx = x + 1, dy = y - 1;
        // 下部の加熱リングからのほのかな暖色照り返し
        if (z < 9.8 && glow > 0.35 && ((px0 + py0) % 2 === 0 || (9.8 - z) * glow > 2.0)) {
          return [MUG_W, 0.48 + (dy - dx) * 0.02];
        }
        // さりげない飾りリングライン
        if (z > 18.8 && z < 20.1) return [MUG, 0.82];
        return null;
      });
    }, true);

    // レイキャスト描画
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.45 + 2, ry = p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const lit = hnx * LX + hny * LY + hnz * LZ;
          let r = p.mat, l = 0.48 + lit * 0.52;
          // 左上の光沢筋
          if (p.mat === MUG && !hin && hnz < 0.5 && lit > 0.72) l += 0.25;
          if (p.pat) {
            const res = p.pat(hlx, hly, hlz, hin, hnz, x, y);
            if (res) { r = res[0]; l = res[1]; }
          }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = pick(r, Math.max(0, Math.min(1, l)), x, y, 0.45);
          lin[i] = r[0];
        }
      }
    }

    // 立体境界の区切り線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // コーヒーのツヤ点とLEDの白点
    const [cx0, cy0] = scr(-4.5, 2.6, 22.4);
    put(cx0, cy0, COFFEE[4]); put(cx0 - 1, cy0, WHITE);
    for (const [sx, sy, sc] of sparks) put(sx, sy, sc);
    // マグ手前の白い縦ツヤ
    for (let z = 10; z <= 21; z++) {
      const [hx0, hy0] = scr(-9.5, 5.6, z);
      if (col[hy0 * size + hx0]) put(hx0, hy0, z > 14 ? WHITE : MUG[5]);
    }
    // 穏やかに昇る湯気
    steam([-4.5, 1, 27], 11, f, 0);
    steam([-1, 0, 28], 13, f, 1);
    steam([3.5, -1.5, 27], 11, f, 2);
    for (const [mx, my] of mist) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + ax, y = my + ay;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_desk_mug_warmer_iso;
},
function(){
const drag_reorder_cards_ui_iso = (() => {
  // カード順序を入れ替える二段札UI　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff"), SPK = hx("#ffe66d");
  const ARR = hx("#5e95e6"), ARR_W = hx("#c9e5ff"), SHAD = hx("#42506b");
  const RAIL = [hx("#4d6999"), hx("#79a2db"), hx("#b8dcff")];

  const BLUE = {
    top: hx("#8ac5ff"), front: hx("#3578cf"), frontHi: hx("#4f96eb"),
    frontLo: hx("#245ba8"), side: hx("#183e78"), out: hx("#122a54"),
    grip: hx("#b8dcff"), icon: hx("#ffe05c"), iconD: hx("#d49b1e"),
    bar1: hx("#eef6ff"), bar2: hx("#a8d2ff"), dot: hx("#6ef5b8")
  };
  const WHITE = {
    top: hx("#f2f6fd"), front: hx("#dce6f5"), frontHi: hx("#edf3fc"),
    frontLo: hx("#c2cfe3"), side: hx("#8597b5"), out: hx("#5a6c8c"),
    grip: hx("#7c8ead"), icon: hx("#ff728a"), iconD: hx("#c93c58"),
    bar1: hx("#4d5e7d"), bar2: hx("#99a9c4"), dot: hx("#579cde")
  };

  const OX = 40, OY = 41;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }
  function ease(u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }

  // 3D空間上の角丸スラブカード（x:長さ, y:厚み, z:高さ）
  function addCard(id, cx, cy, cz, hxLen, hyDep, hzHt, st, rad = 2.8) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rx = hxLen + hyDep + 3, ry = (hxLen + hyDep) * 0.5 + hzHt + 3;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        // 軸平行ボックス交差
        let lo = -1e9, hi = 1e9, nx = 0, ny = 0, nz = 0;
        const bds = [
          [1, 0, 0, cx + hxLen], [-1, 0, 0, -(cx - hxLen)],
          [0, 1, 0, cy + hyDep], [0, -1, 0, -(cy - hyDep)],
          [0, 0, 1, cz + hzHt], [0, 0, -1, -(cz - hzHt)]
        ];
        let ok = true;
        for (let k = 0; k < 6; k++) {
          const p = bds[k];
          const den = p[0] + p[1] + p[2];
          const num = p[3] - (p[0] * ox + p[1] * oy);
          if (den > 0) {
            const v = num / den;
            if (v < hi) { hi = v; nx = p[0]; ny = p[1]; nz = p[2]; }
          } else {
            const v = num / den;
            if (v > lo) lo = v;
          }
          if (hi < lo) { ok = false; break; }
        }
        if (!ok) continue;
        // 前面(y+面)を角丸に切り落とす
        const lx = ox + hi - cx;
        const ly = oy + hi - cy;
        const lz = hi - cz;
        const ex = Math.max(0, Math.abs(lx) - (hxLen - rad));
        const ez = Math.max(0, Math.abs(lz) - (hzHt - rad));
        if (ex * ex + ez * ez > rad * rad) continue;
        const idx = py * S + px;
        const dv = ox + oy + 3 * hi;
        if (dv <= dep[idx]) continue;

        let cc;
        if (nz > 0.5) {
          cc = Math.abs(lx) < hxLen - 2.5 && ly > hyDep - 1.3 ? CW : st.top;
        } else if (nx > 0.5) {
          cc = lz > hzHt - 2.0 ? st.front : st.side;
        } else {
          // 左前面（UI表面：グリップ6点・色アイコン・見出しバー2本・ステータス点）
          cc = lz > hzHt - 1.8 ? st.frontHi : lz < -hzHt + 1.8 ? st.frontLo : st.front;
          // 縁の光沢線
          if (lz > hzHt - 1.2 && Math.abs(lx) < hxLen - 3) cc = CW;
          // 6点グリップ（左側 u: -13..-10）
          for (const gx of [-12.6, -10.0]) {
            for (const gz of [-3.0, 0.0, 3.0]) {
              if (Math.abs(lx - gx) < 0.85 && Math.abs(lz - gz) < 0.85) cc = st.grip;
            }
          }
          // アイコン四角（u: -7.5..-1.2）
          if (lx >= -7.4 && lx <= -1.2 && Math.abs(lz) <= 3.2) {
            cc = lz > -0.2 ? st.icon : st.iconD;
            if (lx >= -6.6 && lx <= -4.4 && lz >= 1.0 && lz <= 2.4) cc = CW;
          }
          // 見出しバー2本（文字なし）
          if (lx >= 1.4 && lx <= 10.2 && lz >= 0.8 && lz <= 2.8) cc = st.bar1;
          if (lx >= 1.4 && lx <= 7.6 && lz >= -2.5 && lz <= -0.9) cc = st.bar2;
          // 右端ステータスドット
          if (lx >= 11.8 && lx <= 13.8 && Math.abs(lz) <= 1.4) cc = lz > 0.6 ? CW : st.dot;
        }
        dep[idx] = dv; col[idx] = cc; lin[idx] = st.out; oid[idx] = id;
      }
    }
  }

  function guideArrow(x, y, z, dir) {
    const [sx, sy] = scr(x, y, z);
    for (let k = -2; k <= 2; k++) {
      put(sx + k, sy + dir * Math.abs(k), ARR);
      put(sx + k, sy + dir * (Math.abs(k) - 1), ARR_W);
    }
    for (let j = 1; j <= 6; j++) put(sx, sy - dir * j, ARR);
    put(sx - 1, sy - dir * 3, OUT); put(sx + 1, sy - dir * 3, OUT);
  }

  function spark(sx, sy, r) {
    if (r < 1) return;
    put(sx, sy, CW);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? SPK : CW;
      put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
    }
  }

  function addBackBoard() {
    // 背後を繋ぐ薄いアイソメスロット支柱2本（奥の立体ガイド）
    for (const [rx, ry] of [[-18, -11], [18, -11]]) {
      for (let z = -15; z <= 18; z += 4) {
        for (let dz = 0; dz < 2; dz++) {
          const [sx, sy] = scr(rx, ry, z + dz);
          put(sx, sy, RAIL[2]); put(sx + 1, sy, RAIL[1]);
        }
      }
    }
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 入れ替え位相: 0-5停止, 5-21入替1(青が+y手前弧で下へ/白が-y奥弧で上へ), 21-29停止, 29-45逆入替, 45-48停止
    let p = 0, arcDir = 1, lift = 0;
    if (f < 5) p = 0;
    else if (f < 21) { const u = ease((f - 5) / 16); p = u; arcDir = 1; lift = Math.sin(u * Math.PI); }
    else if (f < 29) p = 1;
    else if (f < 45) { const u = ease((f - 29) / 16); p = 1 - u; arcDir = -1; lift = Math.sin(u * Math.PI); }

    const sArc = Math.sin(p * Math.PI);
    const bounce = (f >= 21 && f < 25 ? [0, -1, 1, 0][f - 21] : 0) + (f >= 45 ? [0, -1, 0][f - 45] : 0);

    const zTop = 9.5, zBot = -9.5;
    // 青カード：手前方向(+y)または奥方向(-y)へ大きく円弧を描いて3D交差
    const by = arcDir * sArc * 10.0;
    const bx = -arcDir * sArc * 2.5;
    const bz = zTop + (zBot - zTop) * p + (p > 0.5 ? bounce : -bounce);
    // 白カード：逆方向の奥行き弧で入れ替わる
    const wy = -arcDir * sArc * 8.0;
    const wx = arcDir * sArc * 2.5;
    const wz = zBot + (zTop - zBot) * p + (p > 0.5 ? -bounce : bounce);

    // 影札（浮いているカードから奥の台座面へ落とす薄い影）
    if (lift > 0.12) {
      const [sx0, sy0] = scr(bx + 2, -6, bz - 2);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -10; dx <= 10; dx++) {
        if ((dx + dy) % 2 === 0) put(sx0 + dx, sy0 + dy, SHAD);
      }
    }

    // 立体カード2枚（厚み・上面明・左前面中・右側面暗）
    addCard(1, wx, wy, wz, 16.0, 4.0, 6.8, WHITE, 2.2);
    addCard(2, bx, by, bz, 16.0, 4.2, 6.8, BLUE, 2.2);

    // 立体境界の区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.5) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    // 背後ガイド支柱（カードの外側にのみ描画）
    const tmp = [];
    for (const [rx, ry] of [[-18, -6], [18, -6]]) {
      for (let z = -13; z <= 14; z += 4) {
        const [sx, sy] = scr(rx, ry, z);
        tmp.push([sx, sy]);
      }
    }
    for (const [gx, gy] of tmp) {
      if (!buf[gy * S + gx]) put(gx, gy, RAIL[1]);
      if (!buf[gy * S + gx + 1]) put(gx + 1, gy, RAIL[2]);
    }
    // 1pxの濃い外周アウトライン
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // 入れ替え中の方向ガイド矢印
    if (lift > 0.2) {
      guideArrow(-20.0, 3, 2, arcDir > 0 ? 1 : -1);
      guideArrow(20.0, -3, 0, arcDir > 0 ? -1 : 1);
    }
    // 完了時のきらめき
    for (const [at, sx, sy] of [[21, 61, 14], [45, 16, 13]]) {
      const t = (f - at + N) % N;
      if (t < 6) spark(sx, sy, [0, 1, 2, 2, 1, 0][t]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return drag_reorder_cards_ui_iso;
},
function(){
const cast_iron_garden_bench_iso = (() => {
  // 蔦模様の白い鉄製ガーデンベンチ　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff"), MOTE = hx("#fff4b3");
  const IRON = ["#6b778f", "#8f9db5", "#b5c2d6", "#d8e2f0", "#f0f5fc", "#ffffff"].map(hx);
  const SUN = ["#ffe08a", "#fff0b3", "#fffce8"].map(hx);
  const LEAF = ["#3d6e4c", "#5ea168", "#8cd184", "#c5f2a2"].map(hx);
  const GRASS = ["#3c694a", "#5c9965", "#8fd182"].map(hx);
  const SHAD = hx("#566678");

  const OX = 41, OY = 56;
  function scr(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function plot(x, y, z, id, c, linC, rx = 0, ry = 0) {
    const [sx0, sy0] = scr(x, y, z);
    const dv = x + y + z;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const px = Math.round(sx0 + dx), py = Math.round(sy0 + dy);
        if (px < 3 || py < 3 || px >= S - 3 || py >= S - 3) continue;
        const i = py * S + px;
        if (dv >= dep[i]) {
          dep[i] = dv; col[i] = c; lin[i] = linC; oid[i] = id;
        }
      }
    }
  }
  function ironShade(x, z, baseIdx, sunX) {
    const d = Math.abs((x + (26 - z) * 0.35) - sunX);
    if (d < 4.5 && z >= 6) return SUN[2];
    if (d < 8.5 && z >= 6) return baseIdx >= 3 ? SUN[1] : SUN[0];
    return IRON[Math.max(0, Math.min(IRON.length - 1, baseIdx))];
  }
  function seg(p, q, id, r, matFn, sunX) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    const steps = Math.max(1, Math.ceil(l * 1.15));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = p[0] + (q[0] - p[0]) * u;
      const y = p[1] + (q[1] - p[1]) * u;
      const z = p[2] + (q[2] - p[2]) * u;
      const bi = matFn ? matFn(x, y, z, u) : 3;
      plot(x, y, z, id, ironShade(x, z, bi, sunX), IRON[0], r, r);
    }
  }
  function bar(x0, y0, z0, x1, y1, z1, thickY, thickZ, id, sunX) {
    // 3D直方体のスラット板（上面明・左前面中・右面暗・投影境界を厳密計算）
    let xa = S, xb = 0, ya = S, yb = 0;
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) {
      const [sx, sy] = scr(x, y, z);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    xa = Math.max(3, Math.floor(xa - 1)); xb = Math.min(S - 4, Math.ceil(xb + 1));
    ya = Math.max(3, Math.floor(ya - 1)); yb = Math.min(S - 4, Math.ceil(yb + 1));
    for (let py = ya; py <= yb; py++) {
      const sy = py + 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        let lo = -1e9, hi = 1e9, nx = 0, ny = 0, nz = 0;
        let v;
        v = x1 - ox; if (v < hi) { hi = v; nx = 1; ny = 0; nz = 0; }
        v = x0 - ox; if (v > lo) lo = v;
        v = y1 - oy; if (v < hi) { hi = v; nx = 0; ny = 1; nz = 0; }
        v = y0 - oy; if (v > lo) lo = v;
        v = z1; if (v < hi) { hi = v; nx = 0; ny = 0; nz = 1; }
        v = z0; if (v > lo) lo = v;
        if (hi < lo) continue;
        const i = py * S + px, dv = ox + oy + 3 * hi;
        if (dv <= dep[i]) continue;
        const bi = nz > 0.5 ? 5 : ny > 0.5 ? 3 : 1;
        dep[i] = dv; col[i] = ironShade(ox + hi, hi, bi, sunX); lin[i] = IRON[0]; oid[i] = id;
      }
    }
  }
  function leaf3D(x, y, z, id, cIdx) {
    plot(x, y, z, id, LEAF[cIdx], LEAF[0], 1, 1);
    plot(x - 0.8, y + 0.4, z + 0.8, id, LEAF[Math.min(3, cIdx + 1)], LEAF[0], 0, 0);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const t = (f / N) * Math.PI * 2;
    const sunX = -26 + (f / N) * 56;

    // 1. 地面のうっすらした接地影（ベンチ脚の下）
    for (let x = -22; x <= 22; x++) {
      for (let y = -11; y <= 11; y++) {
        if ((x * x) / 480 + (y * y) / 110 <= 1) {
          const [sx, sy] = scr(x, y, 0);
          const rx = Math.round(sx), ry = Math.round(sy);
          if (rx >= 3 && ry >= 3 && rx < S - 3 && ry < S - 3 && ((rx + ry) & 1) === 0) {
            const i = ry * S + rx;
            dep[i] = -100; col[i] = SHAD; lin[i] = SHAD; oid[i] = 1;
          }
        }
      }
    }
    // 脚もとの小さな草芽
    for (const [gx, gy] of [[-21, 9], [-18, 10], [20, 9], [22, 6]]) {
      plot(gx, gy, 1.5, 2, GRASS[1], GRASS[0], 0, 1);
      plot(gx - 0.5, gy, 3.2, 2, GRASS[2], GRASS[0], 0, 0);
    }

    // 2. 背もたれと後脚（y = -9 奥側）
    const idBack = 10;
    // 後脚（緩やかに外へ開く）
    seg([-20, -9, 13], [-21, -10.5, 0], 11, 1, (x, y, z) => z < 3 ? 1 : 2, sunX);
    seg([20, -9, 13], [21, -10.5, 0], 12, 1, (x, y, z) => z < 3 ? 1 : 2, sunX);
    // 足先フットキャップ
    plot(-21, -10.5, 0.5, 11, IRON[1], IRON[0], 1, 1);
    plot(21, -10.5, 0.5, 12, IRON[1], IRON[0], 1, 1);

    // アーチ背もたれ外枠（左端・右端・下枠レール・優美なアーチ上枠）
    bar(-20.5, -9.8, 12.6, 20.5, -8.2, 14.3, 1.6, 1.7, idBack, sunX);
    bar(-21.0, -9.8, 13.0, -19.1, -8.2, 27.0, 1.6, 1.7, idBack, sunX);
    bar(19.1, -9.8, 13.0, 21.0, -8.2, 27.0, 1.6, 1.7, idBack, sunX);
    let prev = null;
    for (let i = 0; i <= 28; i++) {
      const u = i / 28 * 2 - 1;
      const x = u * 20.0;
      const z = 26.8 + (1 - u * u) * 7.8;
      const pt = [x, -9.0, z];
      if (prev) seg(prev, pt, idBack, 1, () => 4, sunX);
      prev = pt;
    }

    // 背もたれ内側の蔦スクロール模様（左右対称のS字＋渦巻き）
    for (const sgn of [-1, 1]) {
      let pv = null;
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const x = sgn * (4.0 + u * 15.0);
        const z = 14.8 + Math.sin(u * Math.PI * 1.15) * 12.5 - u * 1.5;
        const pt = [x, -8.8, z];
        if (pv) seg(pv, pt, idBack, 0, () => 4, sunX);
        pv = pt;
      }
      // 渦巻きカール
      let ca = null;
      for (let i = 0; i <= 14; i++) {
        const a = i / 14 * Math.PI * 1.65;
        const pt = [sgn * 14.5 + Math.cos(a) * 3.4, -8.8, 22.8 + Math.sin(a) * 3.1];
        if (ca) seg(ca, pt, idBack, 0, () => 3, sunX);
        ca = pt;
      }
      // 白い鋳鉄の葉アクセント＋淡い生きた若草の葉
      plot(sgn * 7.5, -8.5, 25.0, idBack, ironShade(sgn * 7.5, 25, 5, sunX), IRON[0], 1, 1);
      plot(sgn * 13.0, -8.5, 26.8, idBack, ironShade(sgn * 13.0, 26.8, 4, sunX), IRON[0], 1, 1);
      leaf3D(sgn * 10.5, -8.6, 30.8, 13, 1);
    }
    // 中央のメダリオン（菱葉の紋章）
    for (let z = 19; z <= 27; z++) {
      const hw = 3.6 * Math.sqrt(Math.max(0, 1 - Math.pow((z - 23) / 4.2, 2)));
      bar(-hw, -9.4, z - 0.5, hw, -8.2, z + 0.5, 1.2, 1.0, idBack, sunX);
    }
    plot(0, -8.0, 23.0, idBack, ironShade(0, 23, 1, sunX), IRON[0], 1, 1);
    plot(0, -7.8, 23.2, idBack, ironShade(0, 23.2, 5, sunX), IRON[0], 0, 0);
    plot(0, -8.4, 30.6, idBack, ironShade(0, 30.6, 5, sunX), IRON[0], 1, 1);

    // 3. 座面のスラット4枚（奥行 y = -7.5 .. +8.5, 真の2:1アイソメ直方体板）
    const idSeat = 20;
    for (let k = 0; k < 4; k++) {
      const y0 = -6.8 + k * 3.8;
      const zTop = 12.6 - k * 0.35;
      bar(-21.2, y0, zTop - 1.5, 21.2, y0 + 2.7, zTop, 2.7, 1.5, idSeat + k, sunX);
    }

    // 4. 前脚と湾曲アームレスト＋横貫バー
    for (const sgn of [-1, 1]) {
      const ax = sgn * 20.5;
      const idArm = 30 + (sgn > 0 ? 1 : 0);
      // 湾曲アームレスト
      seg([ax, -8.5, 20.5], [ax, 0.0, 18.8], idArm, 1, () => 4, sunX);
      seg([ax, 0.0, 18.8], [ax, 7.6, 17.5], idArm, 1, () => 4, sunX);
      // 前脚（アームから地面へ優雅に降りる）
      seg([ax, 7.6, 17.5], [ax, 8.2, 9.5], idArm, 1, () => 3, sunX);
      seg([ax, 8.2, 9.5], [ax + sgn * 0.8, 9.2, 0.5], idArm, 1, () => 2, sunX);
      plot(ax + sgn * 0.8, 9.2, 0.5, idArm, IRON[1], IRON[0], 1, 1);
      // 肘掛け下の渦巻き支え
      let sp = null;
      for (let i = 0; i <= 10; i++) {
        const a = 0.2 + i / 10 * Math.PI * 1.4;
        const pt = [ax, 4.5 + Math.cos(a) * 2.5, 13.5 + Math.sin(a) * 2.4];
        if (sp) seg(sp, pt, idArm, 0, () => 3, sunX);
        sp = pt;
      }
      // サイド脚の横貫
      seg([ax, -9.8, 5.2], [ax, 8.5, 5.2], idArm, 0, () => 2, sunX);
    }
    // 左右を繋ぐ下部の横貫バー
    bar(-20.0, 7.2, 4.6, 20.0, 8.6, 5.8, 1.4, 1.2, 35, sunX);

    // 右手前のアームに絡む小さな生きた蔦の葉
    leaf3D(21.2, 4.5, 18.2, 40, 1);
    leaf3D(21.5, 7.2, 14.5, 41, 2);

    // 立体境界の区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        if (oid[i] === 1) { buf[i] = cc; continue; }
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && oid[j] !== 1 && dep[j] > dep[i] + 1.8) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    // 1pxの濃い外周アウトライン
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((col[i - 1] && oid[i - 1] !== 1) || (col[i + 1] && oid[i + 1] !== 1) ||
            (col[i - S] && oid[i - S] !== 1) || (col[i + S] && oid[i + S] !== 1)) {
          buf[i] = OUT;
        }
      }
    }

    // 陽だまりの中を漂う金の光の粒
    const [m1x, m1y] = scr(sunX - 1 + Math.sin(t) * 2, -2, 24 + Math.cos(t * 2) * 3);
    if (m1x >= 10 && m1x <= 70) {
      put(Math.round(m1x), Math.round(m1y), MOTE);
      if (f % 16 < 9) { put(Math.round(m1x) + 1, Math.round(m1y), CW); put(Math.round(m1x), Math.round(m1y) - 1, CW); }
    }
    const [m2x, m2y] = scr(sunX + 4 + Math.cos(t) * 2, 4, 15 + Math.sin(t * 2) * 2.5);
    if (m2x >= 10 && m2x <= 70 && f % 24 < 15) put(Math.round(m2x), Math.round(m2y), MOTE);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return cast_iron_garden_bench_iso;
},
function(){
const magnetic_field_filings_iso = (() => {
  // 鉄粉が描く棒磁石の磁力線　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff"), GLINT = hx("#9ce8ff");
  const BOARD = ["#97a6bd", "#b7c4d9", "#d6e0f0", "#ecf2fa", "#ffffff"].map(hx);
  const RED = ["#7a1826", "#ad2636", "#d9414a", "#fa7570"].map(hx);
  const BLUE = ["#193269", "#2852a3", "#4079d9", "#78aff5"].map(hx);
  const IRON = ["#251728", "#35374a", "#50546b", "#788099"].map(hx);
  const SEP = ["#8f9db5", "#ccd6e6", "#f2f6fc"].map(hx);
  const RED_TINT = hx("#f2d5da"), BLUE_TINT = hx("#d4e1f7");

  const OX = 40, OY = 49;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }

  function addBox(id, cx, cy, cz, hxL, hyL, hzL, rad, shadeFn, lineC) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rx = hxL + hyL + 3, ry = (hxL + hyL) * 0.5 + hzL + 3;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        let lo = -1e9, hi = 1e9, nx = 0, ny = 0, nz = 0;
        const bds = [
          [1, 0, 0, cx + hxL], [-1, 0, 0, -(cx - hxL)],
          [0, 1, 0, cy + hyL], [0, -1, 0, -(cy - hyL)],
          [0, 0, 1, cz + hzL], [0, 0, -1, -(cz - hzL)]
        ];
        let ok = true;
        for (let k = 0; k < 6; k++) {
          const p = bds[k], den = p[0] + p[1] + p[2], num = p[3] - (p[0] * ox + p[1] * oy);
          if (den > 0) { const v = num / den; if (v < hi) { hi = v; nx = p[0]; ny = p[1]; nz = p[2]; } }
          else { const v = num / den; if (v > lo) lo = v; }
          if (hi < lo) { ok = false; break; }
        }
        if (!ok) continue;
        const lx = ox + hi - cx, ly = oy + hi - cy, lz = hi - cz;
        if (rad > 0) {
          const ex = Math.max(0, Math.abs(lx) - (hxL - rad));
          const ey = Math.max(0, Math.abs(ly) - (hyL - rad));
          if (ex * ex + ey * ey > rad * rad) continue;
        }
        const i = py * S + px, dv = ox + oy + 3 * hi;
        if (dv <= dep[i]) continue;
        dep[i] = dv; col[i] = shadeFn(lx, ly, lz, nx, ny, nz); lin[i] = lineC; oid[i] = id;
      }
    }
  }

  function plotFiling(x, y, z, c, id) {
    const [sx, sy] = scr(x, y, z);
    if (sx < 3 || sy < 3 || sx >= S - 3 || sy >= S - 3) return;
    const i = sy * S + sx;
    const dv = x + y + z * 1.1 + 1.5;
    if (dv >= dep[i]) {
      dep[i] = dv; col[i] = c; lin[i] = IRON[0]; oid[i] = id;
    }
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const t = (f / N) * Math.PI * 2;
    const pulse = Math.sin(t) * 1.0;

    // 1. 下層に支える赤青棒磁石（白い観察板の下からくっきり立体で見える！）
    addBox(1, 0, 0, 2.8, 16.0, 5.6, 2.8, 0, (lx, ly, lz, nx, ny, nz) => {
      if (Math.abs(lx) < 1.1) return nz > 0.5 ? SEP[2] : ny > 0.5 ? SEP[1] : SEP[0];
      const pal = lx < 0 ? RED : BLUE;
      return nz > 0.5 ? pal[3] : ny > 0.5 ? pal[2] : pal[0];
    }, IRON[0]);

    // 2. 上に浮かぶ白い角丸観察板（縁の凹み溝＋透けて見える赤青の淡い色味）
    addBox(2, 0, 0, 7.0, 18.2, 14.8, 1.9, 2.8, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(lx) < 14.8 && Math.abs(ly) < 11.4) {
          // 観察板越しにほんのり透ける磁石の赤・青（不透明色でクリーンに表現）
          if (Math.abs(ly) < 3.9 && Math.abs(lx) < 13.0) {
            if (Math.abs(lx) < 1.0) return SEP[1];
            return lx < 0 ? RED_TINT : BLUE_TINT;
          }
          if (Math.abs(lx) > 13.9 || Math.abs(ly) > 10.6) return BOARD[1];
          if (Math.abs(lx + ly * 1.1 + 7.5) < 1.1 && lx < -3) return CW;
          return BOARD[3];
        }
        return lx - ly < -8 ? CW : BOARD[4];
      }
      return ny > 0.5 ? BOARD[2] : BOARD[0];
    }, BOARD[0]);

    // 観察板の下から覗く赤青棒磁石の側面リファイン（左右の端が赤・青にくっきり見える）
    addBox(3, -13.2, 0, 2.8, 3.0, 5.6, 2.8, 0, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? RED[3] : ny > 0.5 ? RED[2] : RED[0], RED[0]);
    addBox(4, 13.2, 0, 2.8, 3.0, 5.6, 2.8, 0, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? BLUE[3] : ny > 0.5 ? BLUE[2] : BLUE[0], BLUE[0]);

    // 3. 観察板の上に立体的にアーチを描いて浮き波打つ黒い砂鉄の磁力線！
    const pL = -10.8, pR = 10.8, zSurf = 9.0;
    const loops = [
      { spread: 5.2, arch: 2.0, n: 24 },
      { spread: 8.2, arch: 3.6, n: 30 },
      { spread: 11.2, arch: 5.2, n: 36 }
    ];
    for (const sgn of [-1, 1]) {
      for (let li = 0; li < loops.length; li++) {
        const lp = loops[li];
        const amp = lp.spread + Math.sin(t + li * 0.9) * 0.85;
        for (let k = 0; k <= lp.n; k++) {
          const u = k / lp.n;
          const bulge = Math.sin(u * Math.PI);
          const x = pL + (pR - pL) * u;
          const y = sgn * (2.6 + amp * Math.pow(bulge, 0.72) + Math.sin(u * Math.PI * 3 - t * 2 + li) * 0.45);
          const z = zSurf + Math.sin(u * Math.PI) * (lp.arch + Math.sin(t * 2 + li) * 0.4);
          const flow = ((u * 8 - f / 6 + li * 0.35) % 1 + 1) % 1;
          if (flow > 0.74) continue;
          const c = flow < 0.14 ? IRON[3] : flow < 0.34 ? IRON[2] : (k % 2 === 0 ? IRON[0] : IRON[1]);
          plotFiling(x, y, z, c, 10);
          if (li > 0 && k % 3 === 0) plotFiling(x, y + sgn * 0.9, z - 0.3, IRON[2], 10);
        }
      }
    }
    // 上空を跨ぐ立体アーチの磁力線（赤い極から青い極へ頭上をアーチで結ぶ！）
    for (const [archH, n] of [[6.8, 30], [10.2, 36]]) {
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const bulge = Math.sin(u * Math.PI);
        const x = pL + (pR - pL) * u;
        const y = Math.sin(u * Math.PI * 2 + t) * 0.6;
        const z = zSurf + bulge * (archH + pulse * 0.6);
        const flow = ((u * 7 - f / 6) % 1 + 1) % 1;
        if (flow > 0.75) continue;
        plotFiling(x, y, z, flow < 0.18 ? IRON[3] : IRON[0], 11);
      }
    }
    // 両極から外に扇状に立つ砂鉄の房・ひげ
    for (const [px0, dir] of [[pL - 0.5, -1], [pR + 0.5, 1]]) {
      for (const angDeg of [-45, -20, 0, 20, 45]) {
        const a = angDeg * Math.PI / 180;
        for (let d = 1; d <= 5.5; d += 0.7) {
          const flow = ((d / 2.8 - f / 12) % 1 + 1) % 1;
          if (flow > 0.75) continue;
          const x = px0 + dir * d * Math.cos(a);
          const y = d * Math.sin(a) * 1.1;
          const z = zSurf + d * 0.3 + Math.sin(d - t * 2) * 0.3;
          if (Math.abs(x) < 17.5 && Math.abs(y) < 13.8) plotFiling(x, y, z, flow < 0.2 ? IRON[2] : IRON[0], 12);
        }
      }
      for (let j = -3; j <= 3; j++) {
        plotFiling(px0 + dir * 0.5, j * 1.0, zSurf + 0.8 + (Math.sin(j + t) + 1) * 0.4, IRON[0], 12);
      }
    }

    // 立体境界の区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        if (oid[i] < 10) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && oid[j] < 10 && dep[j] > dep[i] + 1.5) { cc = lin[j]; break; }
          }
        }
        buf[i] = cc;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // 磁力ピークの小さな水色きらめき
    if (pulse > 0.35) {
      const [gx, gy] = scr(0, 0, zSurf + 11);
      put(gx, gy, GLINT); put(gx + 1, gy, CW);
      const [g2x, g2y] = scr(0, 12, zSurf + 1);
      put(g2x, g2y, GLINT);
    }
    if (pulse < -0.35) {
      const [gx, gy] = scr(-17, 0, zSurf + 1);
      put(gx, gy, GLINT);
      const [g2x, g2y] = scr(17, 0, zSurf + 1);
      put(g2x, g2y, GLINT);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return magnetic_field_filings_iso;
},
function(){
const wooden_darning_mushroom_iso = (() => {
  // 靴下の穴を繕うキノコ型の木具　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff");
  const CAP = ["#704728", "#9c683d", "#c48d5a", "#e3b481", "#f5d6a6", "#fcead0", "#fff7eb"].map(hx);
  const STEM = ["#5c3720", "#825232", "#ad7449", "#d19b6b", "#ebbf8f"].map(hx);
  const UNDER = ["#4d2e1b", "#6e4429", "#94603d"].map(hx);
  const STEEL = ["#465066", "#707e99", "#a3b3cc", "#d6e2f2", "#ffffff"].map(hx);
  const THREAD = ["#731426", "#b0203a", "#e33952", "#ff7585"].map(hx);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.45) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  // 2:1アイソメ空間で少し斜め横に傾け、傘の丸み・裏側・可愛い持ち手が全部見える角度にする
  const TILT_X = 0.28, TILT_Y = -0.36;
  const CX = Math.cos(TILT_X), SX = Math.sin(TILT_X);
  const CY = Math.cos(TILT_Y), SY = Math.sin(TILT_Y);
  const OX = 42, OY = 38;
  const LX = -0.32, LY = 0.46, LZ = 0.82;

  // 回転行列 M = Ry * Rx
  function toLocal(x, y, z) {
    // 逆変換 Rx^T * Ry^T
    const ax = x * CY - z * SY;
    const az = x * SY + z * CY;
    return [ax, y * CX + az * SX, -y * SX + az * CX];
  }
  function toWorld(lx, ly, lz) {
    const ry = ly * CX - lz * SX;
    const rz = ly * SX + lz * CX;
    return [lx * CY + rz * SY, ry, -lx * SY + rz * CY];
  }
  function scr(lx, ly, lz) {
    const w = toWorld(lx, ly, lz);
    return [OX + (w[0] - w[1]), OY + (w[0] + w[1]) * 0.5 - w[2]];
  }
  function plot3(lx, ly, lz, c, linC, id, r = 0) {
    const w = toWorld(lx, ly, lz);
    const sx0 = Math.round(OX + (w[0] - w[1]));
    const sy0 = Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]);
    const dv = w[0] + w[1] + w[2] + 0.8;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (r > 0 && dx * dx + dy * dy > r * r + 0.5) continue;
        const px = sx0 + dx, py = sy0 + dy;
        if (px < 3 || py < 3 || px >= S - 3 || py >= S - 3) continue;
        const i = py * S + px;
        if (dv >= dep[i]) { dep[i] = dv; col[i] = c; lin[i] = linC; oid[i] = id; }
      }
    }
  }
  function line3(a, b, c, linC, id, r = 0) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(l * 2.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      plot3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, c, linC, id, r);
    }
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }

  // 傘と柄をまとめたろくろ挽き断面の判定（ローカル座標 lx, ly, lz）
  function hitMushroom(ox, oy, oz, dx, dy, dz, px, py) {
    // 1. 傘の球体ドーム (rxy=17.5, rz=13.0, 中心 z=4, 下は z=0 で平たく切る)
    const rxC = 17.5, rzC = 13.0;
    const A_c = (dx * dx + dy * dy) / (rxC * rxC) + (dz * dz) / (rzC * rzC);
    const B_c = (ox * dx + oy * dy) / (rxC * rxC) + ((oz - 4) * dz) / (rzC * rzC);
    const C_c = (ox * ox + oy * oy) / (rxC * rxC) + ((oz - 4) * (oz - 4)) / (rzC * rzC) - 1;
    const D_c = B_c * B_c - A_c * C_c;
    let bestT = -1e9, bestId = 0, bestC = 0, bestL = 0;

    if (D_c >= 0) {
      const sq = Math.sqrt(D_c);
      const t0 = (-B_c - sq) / A_c, t1 = (-B_c + sq) / A_c;
      const zMin = 0.0;
      const Steps = 14;
      for (let k = Steps; k >= 0; k--) {
        const tt = t0 + (t1 - t0) * (k / Steps);
        const lz = oz + tt * dz;
        if (lz >= zMin) {
          const lx = ox + tt * dx, ly = oy + tt * dy;
          const nx = lx / (rxC * rxC), ny = ly / (rxC * rxC), nz = (lz - 4) / (rzC * rzC);
          const nl = Math.hypot(nx, ny, nz) || 1;
          const w = toWorld(nx / nl, ny / nl, nz / nl);
          const dot = w[0] * LX + w[1] * LY + w[2] * LZ;
          const ring = Math.sin(Math.hypot(lx * 0.9, ly * 0.9, (lz - 10) * 1.15) * 0.8) * 0.11;
          const spec = Math.exp(-Math.pow((w[0] + 0.35) * 3.5, 2) - Math.pow((w[1] - 0.45) * 3.5, 2)) * 0.28;
          let lv = 0.38 + dot * 0.5 + ring + (w[2] > 0.3 ? spec : 0);
          if (lz < 1.2) lv -= 0.14;
          bestT = tt; bestId = 1;
          bestC = pick(CAP, Math.max(0.05, Math.min(0.99, lv)), px, py, 0.45);
          bestL = CAP[0];
          break;
        }
      }
      // 傘の裏側の平らな皿面
      if (bestT < -1e8 || (oz + bestT * dz < zMin + 0.4)) {
        const tp = (zMin - oz) / dz;
        const lx = ox + tp * dx, ly = oy + tp * dy;
        const r = Math.hypot(lx, ly);
        if (r <= rxC - 0.4 && tp > bestT) {
          const l = 0.42 + (r / rxC) * 0.2 + Math.sin(lx * 0.5 + ly * 0.3) * 0.08;
          bestT = tp; bestId = 2;
          bestC = pick(UNDER, Math.max(0.06, Math.min(0.92, l)), px, py, 0.5);
          bestL = UNDER[0];
        }
      }
    }

    // 2. ろくろ挽きの可愛い持ち手（z = -24 .. 1.0）
    const rMax = 8.4;
    const Ah = dx * dx + dy * dy, Bh = ox * dx + oy * dy, Ch = ox * ox + oy * oy - rMax * rMax;
    const Dh = Bh * Bh - Ah * Ch;
    if (Dh >= 0 && Ah > 1e-6) {
      const sq = Math.sqrt(Dh);
      const t0 = (-Bh - sq) / Ah, t1 = (-Bh + sq) / Ah;
      const za = (-24.5 - oz) / dz, zb = (1.5 - oz) / dz;
      const loT = Math.max(t0, Math.min(za, zb)), hiT = Math.min(t1, Math.max(za, zb));
      if (hiT >= loT) {
        const steps = 16;
        for (let k = steps; k >= 0; k--) {
          const tt = loT + (hiT - loT) * (k / steps);
          const lx = ox + tt * dx, ly = oy + tt * dy, lz = oz + tt * dz;
          if (lz < -24.2 || lz > 1.0) continue;
          const u = (1.0 - lz) / 25.2;
          let rad = 5.0 + Math.sin(u * Math.PI * 0.92) * 3.1;
          if (lz > -3.0) rad = 5.6 + (lz + 3.0) * 0.2;
          if (lz < -19.5) rad *= Math.sqrt(Math.max(0, 1 - Math.pow((-19.5 - lz) / 4.8, 2)));
          if (lx * lx + ly * ly <= rad * rad) {
            if (tt > bestT) {
              const r = Math.hypot(lx, ly) || 1;
              const w = toWorld(lx / r, ly / r, -0.2);
              const dot = w[0] * LX + w[1] * LY + w[2] * LZ;
              const grain = Math.sin(Math.atan2(ly, lx) * 8 + lz * 0.25) * 0.08;
              const groove = (Math.abs(lz + 4.5) < 0.9 || Math.abs(lz + 18.0) < 0.9) ? -0.25 : 0;
              const lv = 0.48 + dot * 0.45 + grain + groove;
              bestT = tt; bestId = 3;
              bestC = pick(STEM, Math.max(0.05, Math.min(0.95, lv)), px, py, 0.48);
              bestL = STEM[0];
            }
            break;
          }
        }
      }
    }

    return bestT > -1e8 ? [bestT, bestId, bestC, bestL] : null;
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const t = (f / N) * Math.PI * 2;
    const stitch = f / N;

    // レイキャストで本体を描画
    const [wx0, wy0, wz0] = [0, 0, 0];
    const dW = toLocal(1, 1, 1);
    for (let py = 3; py < S - 3; py++) {
      for (let px = 3; px < S - 3; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
        const oW = toLocal(sy + sx * 0.5, sy - sx * 0.5, wz0);
        const h = hitMushroom(oW[0], oW[1], oW[2], dW[0], dW[1], dW[2], px, py);
        if (h) {
          const i = py * S + px;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * h[0];
          dep[i] = dv; oid[i] = h[1]; col[i] = h[2]; lin[i] = h[3];
        }
      }
    }

    // 傘の上に施された赤いクロスステッチ・ダーニング縫い跡
    const stitches = [[-6.5, 4.5, 14.5], [-2.5, 5.2, 15.6], [1.5, 4.8, 15.4], [5.2, 3.2, 14.3]];
    for (const [sx0, sy0, sz0] of stitches) {
      line3([sx0 - 1.5, sy0 + 1.1, sz0 + 0.2], [sx0 + 1.5, sy0 - 1.1, sz0 + 0.2], THREAD[2], THREAD[0], 4, 0);
      line3([sx0 - 1.1, sy0 - 1.1, sz0 + 0.4], [sx0 + 1.1, sy0 + 1.1, sz0 + 0.4], THREAD[3], THREAD[0], 4, 0);
    }

    // 傘の上をすっと一針通る銀の縫い針と揺れる赤い刺繍糸
    const slide = Math.sin(t) * 4.8;
    const dip = Math.sin(t * 2) * 1.2;
    const tip = [-2 + slide, 6, 17.5 + dip];
    const eye = [13.5 + slide, 1, 21.8 + dip * 0.5];

    // 赤い刺繍糸（後ろにふわりとS字にたなびく）
    let prev = eye;
    for (let k = 1; k <= 18; k++) {
      const u = k / 18;
      const nx = eye[0] + u * (11.5 - slide * 0.45) + Math.sin(u * 4.5 - t * 2) * 2.1;
      const ny = eye[1] + u * 2.0 + Math.cos(u * 3 - t) * 1.6;
      const nz = eye[2] - u * 16.0 + Math.cos(u * 3.5 - t) * 1.8;
      const p = [nx, ny, nz];
      line3(prev, p, u < 0.28 ? THREAD[3] : u < 0.7 ? THREAD[2] : THREAD[1], THREAD[0], 5, 0);
      prev = p;
    }
    if (stitch < 0.78) {
      const anc = [-2, 4.5, 16.2];
      const mid = [(anc[0] + eye[0]) / 2 - 2, 4.5, (anc[2] + eye[2]) / 2 - 1.8 + Math.sin(t) * 1.2];
      line3(anc, mid, THREAD[2], THREAD[0], 5, 0);
      line3(mid, eye, THREAD[3], THREAD[0], 5, 0);
    }

    // 銀の縫い針（ツヤ光沢つき）
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const nx = tip[0] + (eye[0] - tip[0]) * u;
      const ny = tip[1] + (eye[1] - tip[1]) * u;
      const nz = tip[2] + (eye[2] - tip[2]) * u;
      const glint = Math.abs(u - ((f % 24) / 24)) < 0.08;
      const c = glint ? CW : u < 0.15 ? CW : u > 0.88 ? STEEL[0] : STEEL[2];
      plot3(nx, ny, nz, c, STEEL[0], 6, i > 2 ? 1 : 0);
      if (i > 3 && i < steps - 1) plot3(nx, ny + 0.5, nz + 0.8, STEEL[3], STEEL[0], 6, 0);
    }
    // 針穴
    plot3(eye[0] - 0.8, eye[1], eye[2] - 0.2, OUT, OUT, 6, 0);

    // 立体境界の区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    // 外周1px暗色アウトライン
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // 傘左上のハイライト光沢帯
    for (let k = 0; k < 6; k++) {
      const [hx0, hy0] = scr(-9 + k * 1.2, 6.5, 11.5 + (k === 2 || k === 3 ? 1.0 : 0));
      put(Math.round(hx0), Math.round(hy0), k === 2 || k === 3 ? CW : CAP[6]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return wooden_darning_mushroom_iso;
},
function(){
const laser_distance_measure_iso = (() => {
  // 赤い点を照射するレーザー距離計　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff");
  const YEL = ["#7d520c", "#b87f14", "#e6ab22", "#ffd245", "#ffea8a"].map(hx);
  const RUB = ["#22232f", "#343747", "#4c5166", "#6a718a"].map(hx);
  const LCD = ["#142e30", "#1e4a47", "#327a6f", "#5ec4a7", "#a8f2d4"].map(hx);
  const BTN = ["#7d1822", "#bd2834", "#f04c54", "#ff8e8f"].map(hx);
  const LAS = ["#8a101d", "#d92230", "#ff5259", "#ffada8", "#ffffff"].map(hx);

  // 右上（-y方向）へ向かってレーザーを発射する頑丈なアイソメ距離計
  const OX = 34, OY = 49;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }
  function line2(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) put(x, y, c);
      else for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx * dx + dy * dy <= 1) put(x + dx, y + dy, c);
    }
  }

  function addBox(id, cx, cy, cz, hxL, hyL, hzL, rad, shadeFn, lineC) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rx = hxL + hyL + 3, ry = (hxL + hyL) * 0.5 + hzL + 3;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        let lo = -1e9, hi = 1e9, nx = 0, ny = 0, nz = 0;
        const bds = [
          [1, 0, 0, cx + hxL], [-1, 0, 0, -(cx - hxL)],
          [0, 1, 0, cy + hyL], [0, -1, 0, -(cy - hyL)],
          [0, 0, 1, cz + hzL], [0, 0, -1, -(cz - hzL)]
        ];
        let ok = true;
        for (let k = 0; k < 6; k++) {
          const p = bds[k], den = p[0] + p[1] + p[2], num = p[3] - (p[0] * ox + p[1] * oy);
          if (den > 0) { const v = num / den; if (v < hi) { hi = v; nx = p[0]; ny = p[1]; nz = p[2]; } }
          else { const v = num / den; if (v > lo) lo = v; }
          if (hi < lo) { ok = false; break; }
        }
        if (!ok) continue;
        const lx = ox + hi - cx, ly = oy + hi - cy, lz = hi - cz;
        if (rad > 0) {
          const ex = Math.max(0, Math.abs(lx) - (hxL - rad));
          const ey = Math.max(0, Math.abs(ly) - (hyL - rad));
          if (ex * ex + ey * ey > rad * rad) continue;
        }
        const i = py * S + px, dv = ox + oy + 3 * hi;
        if (dv <= dep[i]) continue;
        dep[i] = dv; col[i] = shadeFn(lx, ly, lz, nx, ny, nz); lin[i] = lineC; oid[i] = id;
      }
    }
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    // レーザーの位相: 0-9準備, 10-16照射伸び, 17-34点滅計測完了, 35-47収束
    let beamLen = 0, beamBright = 0, doneGlow = 0, pressed = 0;
    if (f >= 6 && f < 14) pressed = 1;
    if (f >= 9 && f < 17) { beamLen = (f - 8) / 8; beamBright = 1; }
    else if (f >= 17 && f < 34) {
      beamLen = 1;
      const blink = (f >= 21 && f <= 23) || (f >= 27 && f <= 29);
      beamBright = blink ? 0.5 : 1;
      doneGlow = f >= 24 ? 1 : 0.4;
    } else if (f >= 34 && f < 42) { beamLen = 1 - (f - 34) / 8; beamBright = 0.7; }

    // 1. 頑丈な黄色と黒の測距機器本体（y=-15 が右上レーザー先端、y=+15 が手前ストラップ側）
    addBox(1, 0, 0, 3.8, 9.0, 15.0, 3.8, 2.0, (lx, ly, lz, nx, ny, nz) => {
      const isCornerGuard = Math.abs(ly) > 12.2 || (Math.abs(lx) > 6.8 && Math.abs(ly) > 4.0);
      if (nz > 0.5) {
        if (isCornerGuard) {
          const rib = (Math.round(ly * 0.9) % 2 === 0 && Math.abs(lx) > 6.8) ? -1 : 0;
          return RUB[Math.max(1, Math.min(3, 2 + rib))];
        }
        // 液晶窓の黒い枠凹み（後部 y = +0.5 .. +10.8）
        if (Math.abs(lx) <= 5.8 && ly >= 0.4 && ly <= 10.6) {
          if (Math.abs(lx) <= 4.7 && ly >= 1.5 && ly <= 9.5) {
            // 液晶表示（文字なし：距離バー＆計測完了四角）
            const barFill = doneGlow ? 9 : Math.max(1, Math.round(beamLen * 8));
            const by = Math.floor((9.2 - ly) / 0.9);
            if (lx > -2.8 && lx < 1.5 && by >= 1 && by <= barFill) {
              return doneGlow ? LCD[4] : LCD[3];
            }
            // 完了インジケータ
            if (lx >= 2.2 && lx <= 3.8 && ly >= 6.8 && ly <= 8.5) return doneGlow ? CW : LCD[3];
            // 左上ツヤ筋
            if (lx < -3.4 && ly > 2.2 && ly < 7.2) return LCD[3];
            return ly < 3.6 ? LCD[0] : LCD[1];
          }
          return RUB[0];
        }
        return lx < -3.2 ? YEL[4] : YEL[3];
      }
      if (ny > 0.5) {
        if (isCornerGuard) return RUB[lz > 0.8 ? 2 : 1];
        if (lz < -2.2) return RUB[1];
        return YEL[lz > 0.8 ? 2 : 1];
      }
      // 右側面（黄色と黒の耐衝撃バンパーが綺麗に読める）
      if (isCornerGuard || lz < -2.3) return RUB[0];
      return YEL[lz > 0.8 ? 1 : 0];
    }, RUB[0]);

    // 2. 上面の赤い測定ボタン（押下アニメーション）
    const bZ = 7.6 + (pressed ? 0.5 : 1.4);
    addBox(2, -1.0, -5.8, bZ, 2.6, 2.6, pressed ? 0.7 : 1.2, 1.2, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) return (lx < -0.4 && ly < -0.4) ? BTN[3] : (pressed ? BTN[1] : BTN[2]);
      return ny > 0.5 ? BTN[1] : BTN[0];
    }, BTN[0]);

    // 補助ゴムボタン4個
    for (let bi = 0; bi < 4; bi++) {
      const by = [-7.6, -3.8, 3.2, 7.0][bi];
      addBox(3 + bi, 3.9, by, 7.9, 1.2, 1.2, 0.6, 0.4, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? RUB[3] : RUB[1], RUB[0]);
    }

    // 3. 右上先端のレーザー照射口（凹んだレンズリング）
    addBox(8, 0, -15.2, 3.8, 2.8, 1.0, 2.4, 1.2, (lx, ly, lz, nx, ny, nz) => {
      return (Math.hypot(lx, lz) < 1.5) ? (f >= 8 && f < 38 ? LAS[3] : LAS[0]) : RUB[1];
    }, RUB[0]);

    // 4. 手前側のストラップひも
    for (const [sx0, sy0, sz0] of [[1.5, 16.0, 3.2], [2.2, 17.8, 1.8], [1.2, 19.2, 0.8]]) {
      const [px, py] = scr(sx0, sy0, sz0);
      const i = py * S + px;
      if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3 && !col[i]) {
        col[i] = RUB[2]; lin[i] = OUT; oid[i] = 9; dep[i] = 100;
        col[i + 1] = RUB[1]; oid[i + 1] = 9; dep[i + 1] = 100;
      }
    }

    // 立体境界区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // 5. 先端から真っ直ぐ右上（-y方向）へ伸びる赤いレーザー光線と着弾点
    if (beamLen > 0.02) {
      const [s0x, s0y] = scr(0, -15.8, 3.8);
      const [tx, ty] = scr(0, -33.0, 3.8);
      const ex = s0x + (tx - s0x) * beamLen;
      const ey = s0y + (ty - s0y) * beamLen;
      line2(s0x, s0y, ex, ey, beamBright > 0.7 ? LAS[2] : LAS[1], 3);
      line2(s0x, s0y, ex, ey, beamBright > 0.7 ? CW : LAS[3], 1);
      if (beamLen > 0.85) {
        const rr = beamBright > 0.7 ? 2.4 : 1.4;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rr + 0.8) put(tx + dx, ty + dy, d <= rr - 0.6 ? LAS[2] : LAS[0]);
        }
        put(tx, ty, CW);
        if (beamBright > 0.7) {
          put(tx - 3, ty, LAS[3]); put(tx + 3, ty, LAS[3]);
          put(tx, ty - 3, LAS[3]); put(tx, ty + 3, LAS[3]);
        }
      }
    }
    // 計測完了時の確認リング
    if (f >= 24 && f < 32) {
      const [tx, ty] = scr(0, -33.0, 3.8);
      const rad = 2.4 + (f - 24) * 0.65;
      for (let a = 0; a < 8; a++) {
        const th = (a / 8) * Math.PI * 2;
        put(Math.round(tx + Math.cos(th) * rad), Math.round(ty + Math.sin(th) * rad), LAS[3]);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    // frame 0 で赤いレーザー線がぴっと伸びた印象的な瞬間が見えるよう位相調整
    render(((Math.floor(frame) + 18) % N + N) % N);
    return cv;
  };
})();
return laser_distance_measure_iso;
},
function(){
const dragonfly_compound_eye_iso = (() => {
  // 六角網目が輝く複眼　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff");
  const EMG = ["#0a3026", "#115440", "#1b7d5c", "#2db078", "#58d99a", "#9cf5bf", "#dcffe6"].map(hx);
  const SOC = ["#1f2e30", "#314a47", "#4d7066", "#789e8c"].map(hx);
  const RB = ["#ff6ba6", "#ffad52", "#fff066", "#7af59b", "#59e0ff", "#a482ff"].map(hx);

  const OX = 41, OY = 41;
  const LX = -0.35, LY = 0.5, LZ = 0.79;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }

  function spark(sx, sy, r, c) {
    if (r < 1) return;
    put(sx, sy, CW);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : CW;
      put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
    }
  }

  // 球面座標上の六角ハニカム格子
  function hexCell(u, v) {
    const s = 5.4, h = s * 0.866;
    const row = Math.round(v / h);
    let bD = 99, sD = 99, bx = 0, by = 0;
    for (let r = row - 1; r <= row + 1; r++) {
      const cy = r * h, off = (r & 1) ? s * 0.5 : 0;
      const c0 = Math.round((u - off) / s);
      for (let c = c0 - 1; c <= c0 + 1; c++) {
        const cx = c * s + off, d = Math.hypot(u - cx, v - cy);
        if (d < bD) { sD = bD; bD = d; bx = cx; by = cy; }
        else if (d < sD) sD = d;
      }
    }
    return { edge: sD - bD, cx: bx, cy: by, dist: bD };
  }

  function hitEll(ox, oy, cx, cy, cz, rx, ry, rz) {
    const dx = 1 / rx, dy = 1 / ry, dz = 1 / rz;
    const x = (ox - cx) / rx, y = (oy - cy) / ry, z = -cz / rz;
    const A = dx * dx + dy * dy + dz * dz;
    const B = x * dx + y * dy + z * dz;
    const C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return null;
    const s = (-B + Math.sqrt(D)) / A;
    const hx0 = ox + s - cx, hy0 = oy + s - cy, hz0 = s - cz;
    const nx = hx0 / (rx * rx), ny = hy0 / (ry * ry), nz = hz0 / (rz * rz);
    const l = Math.hypot(nx, ny, nz) || 1;
    return [s, nx / l, ny / l, nz / l, hx0, hy0, hz0];
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const t = (f / N) * Math.PI * 2;
    // 複眼の表面上をぐるりと巡る七色の光点（3D球面方向）
    const orbNx = Math.cos(t) * 0.72 - 0.15;
    const orbNy = Math.sin(t) * 0.62 + 0.35;
    const orbNz = 0.48 + Math.cos(t + 1.0) * 0.25;
    const ol = Math.hypot(orbNx, orbNy, orbNz) || 1;
    const onx = orbNx / ol, ony = orbNy / ol, onz = orbNz / ol;
    const rIdx = Math.floor((f / N) * RB.length * 2) % RB.length;
    const rCol = RB[rIdx], rNext = RB[(rIdx + 1) % RB.length];

    for (let py = 8; py < S - 8; py++) {
      const sy = py + 0.5 - OY;
      for (let px = 8; px < S - 8; px++) {
        const sx = px + 0.5 - OX;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        let bestD = -1e9, bestC = 0, bestL = 0, bestId = 0;

        // 1. 虫の眼窩を包む濃いキチン質の受け皿（左下・奥〜下の殻）
        const hs = hitEll(ox, oy, -3.2, 1.4, -2.2, 19.6, 19.2, 19.2);
        if (hs) {
          const [s, nx, ny, nz] = hs;
          const dot = nx * LX + ny * LY + nz * LZ;
          const lv = 0.35 + dot * 0.48;
          const dv = ox + oy + 3 * s;
          if (dv > bestD) {
            bestD = dv; bestId = 1;
            bestC = SOC[Math.max(0, Math.min(3, Math.floor(lv * 4)))];
            bestL = SOC[0];
          }
        }
        // 小さな角ばった額プレート（トンボらしい立体殻）
        const hc = hitEll(ox, oy, -10.2, 11.2, -11.6, 8.0, 6.8, 6.2);
        if (hc) {
          const [s, nx, ny, nz] = hc;
          const dv = ox + oy + 3 * s;
          if (dv > bestD) {
            const dot = nx * LX + ny * LY + nz * LZ;
            bestD = dv; bestId = 2;
            bestC = SOC[dot > 0.35 ? 2 : dot > 0 ? 1 : 0];
            bestL = SOC[0];
          }
        }

        // 2. 宝石のように大きなエメラルド色の3D複眼ドーム（六角格子が球面に沿って回り込む）
        const he = hitEll(ox, oy, 1.3, -1.3, 1.3, 20.2, 19.8, 20.4);
        if (he) {
          const [s, nx, ny, nz] = he;
          const dv = ox + oy + 3 * s;
          if (dv > bestD) {
            const phi = Math.atan2(ny + nx * 0.05, nx - ny * 0.05);
            const theta = Math.asin(Math.max(-1, Math.min(1, nz)));
            const hu = (nx - ny) * 18.0 + (phi * 0.8);
            const hv = theta * 21.0;
            const cell = hexCell(hu, hv);
            const isSeam = cell.edge < 0.88;

            const diff = Math.max(0, nx * LX + ny * LY + nz * LZ);
            const rim = (1 - Math.max(0, (nx + ny + nz) / 1.732)) * 0.35;
            let lv = 0.14 + diff * 0.72 + rim;
            if (isSeam) lv -= 0.34;
            else if (cell.dist < 1.2 && diff > 0.45) lv += 0.2;

            let cc = EMG[Math.max(0, Math.min(EMG.length - 1, Math.floor(lv * EMG.length)))];

            // 左上の大きな宝石ツヤ帯
            const spec = Math.hypot(nx + 0.3, ny - 0.38, nz - 0.84);
            if (spec < 0.3 && !isSeam) cc = spec < 0.15 ? CW : EMG[6];

            // 巡る七色の光点（格子を保って虹色に光る！）
            const dotOrb = nx * onx + ny * ony + nz * onz;
            if (!isSeam && dotOrb > 0.89) {
              if (dotOrb > 0.975) cc = CW;
              else if (dotOrb > 0.935 && cell.dist < 2.1) cc = rCol;
              else if (dotOrb > 0.905 && cell.dist < 1.8) cc = rNext;
              else cc = EMG[Math.min(6, Math.floor((lv + 0.22) * EMG.length))];
            }

            // 右下の逆光反射
            if (nx > 0.45 && nz < -0.2 && !isSeam) cc = EMG[4];

            bestD = dv; bestId = 3; bestC = cc; bestL = EMG[0];
          }
        }

        if (bestC) {
          const i = py * S + px;
          dep[i] = bestD; col[i] = bestC; lin[i] = bestL; oid[i] = bestId;
        }
      }
    }

    // 立体境界の区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // 巡る虹色の光点に連動した星型きらめき
    if (f % 16 < 8) {
      const sz = [1, 2, 3, 3, 2, 1, 0, 0][f % 16];
      const [sx, sy] = scr(1.3 + onx * 20.2, -1.3 + ony * 19.8, 1.3 + onz * 20.4);
      spark(sx, sy, sz, rCol);
    }
    const t2 = (f + 24) % N;
    if (t2 % 16 < 7) {
      spark(29, 25, [1, 2, 2, 2, 1, 1, 0][t2 % 16], EMG[6]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return dragonfly_compound_eye_iso;
},
function(){
const hot_spiced_hibiscus_mug_iso = (() => {
  // 八角が香る温かいハイビスカス茶　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff");
  const MUG = ["#828fa8", "#a8b6cf", "#ced9eb", "#edf2fa", "#ffffff"].map(hx);
  const TEA = ["#47091e", "#781131", "#b51e45", "#e63c5e", "#ff7589", "#ffb8c4"].map(hx);
  const ANISE = ["#361910", "#5e2d1b", "#8f4828", "#bf6f3a", "#e6a365"].map(hx);
  const SEED = ["#29120a", "#783a1a", "#c98544"].map(hx);
  const PETAL = ["#a8163a", "#e03657", "#ff8298"].map(hx);
  const GOLD = hx("#ffe066");
  const MIST = hx("#ffecf0"), MISTL = hx("#cf8c9e");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.45) {
    const i = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  const OX = 36, OY = 59;
  const LX = -0.32, LY = 0.45, LZ = 0.84;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }

  let prims = [], mist = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, step) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const n = Math.max(1, Math.ceil(l / (step || 1.1)));
        for (let j = 0; j <= n; j++) {
          const u = j / n, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      const cyc = ((k - Math.floor(f / 2) + seed * 4) % 12 + 12) % 12;
      if (cyc >= 8) continue;
      const sx = Math.round(s[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 1.7) * 1.9);
      mist.push([sx, s[1] - k]);
      if (k < h - 3) mist.push([sx + 1, s[1] - k]);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, ox, oy) {
    const oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; mist = []; nid = 0; gid = 0; strong = false;
    const t = (f / N) * Math.PI * 2;
    const bob = Math.sin(t) * 0.7;
    const rot = Math.sin(t * 2) * 0.08;

    // 1. ぽってり可愛い白いマグの丸持ち手（右奥へ張り出す立体ハンドル）
    const hPts = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI * 0.48 + (i / 10) * Math.PI * 0.96;
      hPts.push([17.0 + Math.cos(a) * 10.6, -1.0, 14.2 + Math.sin(a) * 9.4]);
    }
    chain(hPts, 3.0, 3.0, MUG, 2.0);

    // 2. 白い丸マグ本体（ぽってり厚み＋赤いハイビスカス液面）
    grp(() => {
      ell(0, 0, 12.6, 18.6, 18.6, 12.8, MUG);
      tube(0, 0, 12.6, 26.8, 18.6, 19.6, 2.8, 23.2, MUG, (x, y, z, i, nz) => {
        if (i && nz > 0.5) {
          const r = Math.hypot(x, y) / 16.5;
          const rip = Math.sin(r * 11 - t * 2) * 0.12;
          const glow = Math.max(0, 1 - r * 0.9) * 0.28;
          return [TEA, Math.max(0.05, Math.min(0.96, 0.44 - (x - y) * 0.015 + glow + rip))];
        }
        if (i) return [MUG, 0.25 + (z - 23.2) * 0.1];
        if (nz > 0.5) return [MUG, 0.88];
        return null;
      });
    }, true);

    // 3. 液面に浮かぶ小さな花びらの欠片2枚
    ell(-9.2, 6.0, 23.6 + Math.sin(t + 1) * 0.4, 2.2, 1.7, 0.6, PETAL);
    ell(8.6, -5.5, 23.6 - Math.sin(t) * 0.4, 2.0, 1.5, 0.6, PETAL);

    // 4. 液面中央にぷかぷか浮かぶ立体的な星形の八角（スターアニス）
    grp(() => {
      ell(0, 0, 24.0 + bob, 2.6, 2.6, 1.7, ANISE);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + rot;
        const dx = Math.cos(a), dy = Math.sin(a);
        ell(dx * 4.2, dy * 4.2, 24.1 + bob, 2.5, 2.5, 1.5, ANISE);
        ell(dx * 7.2, dy * 7.2, 23.9 + bob, 1.8, 1.8, 1.1, ANISE);
        ell(dx * 4.7, dy * 4.7, 24.9 + bob, 1.2, 1.2, 0.7, SEED);
      }
    }, true);

    // レイキャスト描画
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.45 + 2, ry = p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const lit = hnx * LX + hny * LY + hnz * LZ;
          let r = p.mat, l = 0.48 + lit * 0.52;
          if (p.mat === MUG && !hin && hnz < 0.5 && lit > 0.65) l += 0.25;
          if (p.pat) {
            const res = p.pat(hlx, hly, hlz, hin, hnz);
            if (res) { r = res[0]; l = res[1]; }
          }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = pick(r, Math.max(0, Math.min(1, l)), x, y, 0.45);
          lin[i] = r[0];
        }
      }
    }

    // 立体境界区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // マグ手前胴に描かれた小さなハイビスカス花模様（マグ面内のみ描画）
    const [fx, fy] = scr(-1.5, 18.2, 11.5);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const px = Math.round(fx + Math.cos(a) * 2.2), py = Math.round(fy + Math.sin(a) * 1.9);
      if (col[py * S + px]) put(px, py, i < 2 ? PETAL[2] : PETAL[1]);
      if (col[py * S + px + 1]) put(px + 1, py, PETAL[1]);
    }
    if (col[fy * S + fx]) put(fx, fy, GOLD);

    // 液面の宝石ツヤ弧ときらめき
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.72 + (i / 10) * Math.PI * 0.48;
      const [hx0, hy0] = scr(Math.cos(a) * 12.6, Math.sin(a) * 12.6, 23.6);
      put(hx0, hy0, i > 3 && i < 8 ? CW : TEA[5]);
    }
    const sp = f % 24;
    if (sp < 6) {
      const [sx, sy] = scr(-6.5, 8.8, 23.8);
      put(sx, sy, CW);
      if (sp === 2 || sp === 3) { put(sx - 1, sy, TEA[5]); put(sx + 1, sy, TEA[5]); put(sx, sy - 1, TEA[5]); put(sx, sy + 1, TEA[5]); }
    }
    // マグ左側の磁器縦ツヤ
    for (let z = 10; z <= 21; z++) {
      const [hx0, hy0] = scr(-15.5, 9.8, z);
      if (col[hy0 * S + hx0]) put(hx0, hy0, z > 13 ? CW : MUG[3]);
    }

    // 赤みを帯びた温かな湯気
    steam([-9, 3, 28], 13, f, 0);
    steam([0, 0, 29], 16, f, 1);
    steam([8, -3, 28], 13, f, 2);
    for (const [mx, my] of mist) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + ax, y = my + ay;
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && !buf[y * S + x]) put(x, y, MISTL);
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return hot_spiced_hibiscus_mug_iso;
},
function(){
const canal_lock_wheel_gate_iso = (() => {
  // 運河の水門を開ける手動輪っか柱　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff");
  const STONE = ["#3f4759", "#5c6780", "#7d8aa6", "#a3b0c9", "#c9d4e8"].map(hx);
  const MOSS = ["#2c5942", "#47855c", "#74b876"].map(hx);
  const BLUE = ["#142c52", "#204b85", "#3270b8", "#589ce3", "#9ccbf7"].map(hx);
  const RED = ["#59111c", "#911d2c", "#cc313f", "#f05f5d", "#ffa39b"].map(hx);
  const BRASS = ["#593e12", "#8f671e", "#c99a32", "#f0c954", "#fff09c"].map(hx);
  const STEEL = ["#41495c", "#68748f", "#99a8c4", "#d1dcf0"].map(hx);
  const WOOD = ["#4a2716", "#784124", "#ad6338", "#d9925c"].map(hx);
  const WATER = ["#1f5299", "#377fd1", "#6ebbf7", "#c4ecff"].map(hx);

  const OX = 40, OY = 55;
  const LX = -0.32, LY = 0.45, LZ = 0.84;
  function scr(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }
  function plot(x, y, z, id, c, linC, r = 0) {
    const [sx0, sy0] = scr(x, y, z);
    const dv = x + y + z;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (r > 0 && dx * dx + dy * dy > r * r + 0.5) continue;
        const px = Math.round(sx0 + dx), py = Math.round(sy0 + dy);
        if (px < 3 || py < 3 || px >= S - 3 || py >= S - 3) continue;
        const i = py * S + px;
        if (dv >= dep[i]) { dep[i] = dv; col[i] = c; lin[i] = linC; oid[i] = id; }
      }
    }
  }
  function seg(a, b, id, r, c, linC) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(l * 2.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      plot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, id, typeof c === "function" ? c(u) : c, linC, r);
    }
  }
  function addBox(id, cx, cy, cz, hxL, hyL, hzL, shadeFn, lineC) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rx = hxL + hyL + 3, ry = (hxL + hyL) * 0.5 + hzL + 3;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        let lo = -1e9, hi = 1e9, nx = 0, ny = 0, nz = 0;
        const bds = [
          [1, 0, 0, cx + hxL], [-1, 0, 0, -(cx - hxL)],
          [0, 1, 0, cy + hyL], [0, -1, 0, -(cy - hyL)],
          [0, 0, 1, cz + hzL], [0, 0, -1, -(cz - hzL)]
        ];
        let ok = true;
        for (let k = 0; k < 6; k++) {
          const p = bds[k], den = p[0] + p[1] + p[2], num = p[3] - (p[0] * ox + p[1] * oy);
          if (den > 0) { const v = num / den; if (v < hi) { hi = v; nx = p[0]; ny = p[1]; nz = p[2]; } }
          else { const v = num / den; if (v > lo) lo = v; }
          if (hi < lo) { ok = false; break; }
        }
        if (!ok) continue;
        const i = py * S + px, dv = ox + oy + 3 * hi;
        if (dv <= dep[i]) continue;
        dep[i] = dv; col[i] = shadeFn(ox + hi - cx, oy + hi - cy, hi - cz, nx, ny, nz); lin[i] = lineC; oid[i] = id;
      }
    }
  }
  function addCylZ(id, cx, cy, z0, z1, r0, r1, mat, pat) {
    const cz = (z0 + z1) * 0.5, r = Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5);
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rx = r * 1.45 + 2, ry = r * 1.25 + 2;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
    const kk = (r1 - r0) / (z1 - z0);
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        const ux = ox - cx, uy = oy - cy, w0 = r0 - kk * z0;
        const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-6) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > z0 ? sa : z0;
        let s, nx, ny, nz;
        if (sb >= z1) {
          if (z1 < lo) continue;
          s = z1; nx = 0; ny = 0; nz = 1;
        } else {
          if (sb < lo) continue;
          s = sb;
          const x = ux + s, y = uy + s, rad = r0 + kk * (s - z0), l = Math.hypot(x, y, kk * rad) || 1;
          nx = x / l; ny = y / l; nz = -kk * rad / l;
        }
        const i = py * S + px, dv = ox + oy + 3 * s;
        if (dv <= dep[i]) continue;
        const dot = nx * LX + ny * LY + nz * LZ;
        const cc = pat ? pat(ox + s - cx, oy + s - cy, s, nx, ny, nz, dot) : mat[Math.max(0, Math.min(mat.length - 1, Math.floor((0.42 + dot * 0.58) * mat.length)))];
        dep[i] = dv; col[i] = cc; lin[i] = mat[0]; oid[i] = id;
      }
    }
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const raw = (f / N) * Math.PI * 2;
    const theta = raw + 0.08 * Math.sin(raw * 6);
    const gearAng = -theta * 2;
    const rackShift = Math.sin(raw * 6) * 0.9;
    const chug = Math.sin(raw * 6) > 0.78 ? 1 : 0;

    // 1. 運河の水際（右前に少し段差で広がる青い水帯ジオラマ）
    addBox(1, 11.2, 1.5, 1.8, 7.2, 13.8, 1.8, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) {
        const rip = Math.sin((ly + lx * 0.5) * 0.7 - f * 0.25);
        if (rip > 0.75) return WATER[3];
        if (rip > 0.35) return WATER[2];
        return WATER[1];
      }
      return WATER[0];
    }, WATER[0]);

    // 2. 石堤の切り石ブロック土台（左〜奥の重い石積み）
    addBox(2, -4.0, 1.2, 3.6, 12.6, 14.2, 3.6, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) {
        if ((lx < -8.5 && ly > 8.5) || (lx > 8.5 && ly < -9.5)) return MOSS[lx < 0 ? 2 : 1];
        const seam = Math.abs(lx % 8) < 0.6 || Math.abs(ly % 7) < 0.6;
        return seam ? STONE[1] : (lx - ly < -4 ? STONE[4] : STONE[3]);
      }
      const seam = Math.abs(lz) < 0.55 || (lz > 0 ? Math.abs((ny > 0.5 ? lx : ly + 2) % 8) < 0.6 : Math.abs((ny > 0.5 ? lx + 4 : ly) % 8) < 0.6);
      if (seam) return STONE[0];
      if (ny > 0.5) return (lz < -1.8 && lx > 7) ? MOSS[1] : STONE[2];
      return STONE[1];
    }, STONE[0]);

    // 3. 青い鋳鉄の歯車支柱
    addBox(3, -4.5, 0.8, 8.3, 7.2, 7.2, 1.2, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.hypot(Math.abs(lx) - 5.2, Math.abs(ly) - 5.2) < 1.2) return STEEL[3];
        return BLUE[3];
      }
      return ny > 0.5 ? BLUE[2] : BLUE[0];
    }, BLUE[0]);
    addCylZ(4, -4.5, 0.8, 9.5, 27.6, 5.2, 4.7, BLUE, (x, y, z, nx, ny, nz, dot) => {
      if (z > 19.8 && z < 21.3) return dot > 0.35 ? BLUE[3] : BLUE[0];
      if (z > 26.0) return nz > 0.5 ? BLUE[4] : BLUE[2];
      return BLUE[Math.max(0, Math.min(4, Math.floor((0.4 + dot * 0.65) * 5)))];
    });
    addCylZ(5, -4.5, 0.8, 27.6, 30.0, 5.6, 4.0, BLUE);

    // 4. 頭上から伸びる縦ラック歯付きスチールシャフト
    const rz = rackShift;
    addCylZ(6, -4.5, 0.8, 30.0, 36.8 + rz, 1.7, 1.7, STEEL, (x, y, z, nx, ny, nz, dot) => {
      if (nz > 0.5) return STEEL[3];
      if (x > 0.7 && Math.floor((z - rz) * 0.8) % 2 === 0) return STEEL[0];
      return STEEL[Math.max(0, Math.min(3, Math.floor((0.42 + dot * 0.6) * 4)))];
    });

    // 5. 支柱の右前面で噛み合う真鍮の歯車（逆回転）
    const gx = -1.0, gy = 5.4, gz = 21.2 + chug * 0.6;
    const teeth = 8;
    for (let i = 0; i < teeth; i++) {
      const a = gearAng + (i / teeth) * Math.PI * 2;
      plot(gx + Math.cos(a) * 4.6, gy, gz + Math.sin(a) * 4.6, 7, Math.sin(a) > 0 ? BRASS[3] : BRASS[1], BRASS[0], 1);
    }
    for (let r = 0; r <= 3.8; r += 1.0) {
      const n = Math.max(1, Math.ceil(r * 6));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        plot(gx + Math.cos(a) * r, gy, gz + Math.sin(a) * r, 7, r < 1.3 ? STEEL[2] : Math.sin(a) > 0 ? BRASS[3] : BRASS[2], BRASS[0], 0);
      }
    }

    // 6. 大きな赤い鉄製ハンドル車輪
    const wx = 7.2, wy = 0.8, wz = 20.5, wr = 10.0;
    seg([-0.8, 0.8, 20.5], [wx, wy, wz], 8, 1, STEEL[2], STEEL[0]);
    for (let i = 0; i < 6; i++) {
      const a = theta + (i / 6) * Math.PI * 2;
      seg([wx, wy, wz], [wx, wy + Math.cos(a) * (wr - 1.1), wz + Math.sin(a) * (wr - 1.1)], 9, 1, Math.sin(a) > 0 ? RED[3] : RED[1], RED[0]);
    }
    for (let i = 0; i < 52; i++) {
      const a = (i / 52) * Math.PI * 2;
      const ry = wy + Math.cos(a) * wr, rz0 = wz + Math.sin(a) * wr;
      const lit = 0.65 * Math.sin(a) + 0.35 * Math.cos(a);
      const c = lit > 0.5 ? RED[4] : lit > 0.1 ? RED[3] : lit > -0.35 ? RED[2] : RED[1];
      plot(wx, ry, rz0, 9, c, RED[0], 2);
      if (lit > 0.65) plot(wx - 0.5, ry + 0.3, rz0 + 0.7, 9, CW, RED[0], 0);
    }
    plot(wx + 0.4, wy, wz, 9, RED[1], RED[0], 3);
    plot(wx + 0.9, wy, wz, 9, RED[3], RED[0], 2);
    plot(wx + 1.3, wy, wz, 9, BRASS[3], BRASS[0], 1);
    const ky = wy + Math.cos(theta) * (wr + 0.2), kz = wz + Math.sin(theta) * (wr + 0.2);
    seg([wx, ky, kz], [wx + 5.2, ky, kz], 10, 1, (u) => u > 0.65 ? WOOD[3] : WOOD[1], WOOD[0]);
    plot(wx + 5.2, ky, kz, 10, WOOD[3], WOOD[0], 1);

    // 立体境界区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // 歯車クリック瞬間のきらめき
    if (chug) {
      const [cx, cy] = scr(gx - 3, gy + 1, gz + 3);
      put(Math.round(cx), Math.round(cy), CW);
      put(Math.round(cx) - 1, Math.round(cy), BRASS[4]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return canal_lock_wheel_gate_iso;
}
]);
