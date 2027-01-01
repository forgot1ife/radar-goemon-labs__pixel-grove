window.pixelBatch("8901-iso",[
function(){
const ui_lock_secure_iso = (() => {
  // セキュリティ鍵　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.55 : lt;
    const D = [36, 20, 56], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.52), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#21162a"), WHITE = hx("#fffdf6"), SKY = hx("#b9ecff");
  const blueL = ramp("#3683ea", 0.54, 0.50);
  const blueR = ramp("#2257b8", 0.56, 0.42);
  const blueRim = ramp("#72cbff", 0.36, 0.62);
  const steel = ramp("#b4cae3", 0.50, 0.64);
  const steelDk = ramp("#6d84a6", 0.54, 0.44);
  const gold = ramp("#f0a629", 0.54, 0.58);
  const goldHi = ramp("#ffd861", 0.40, 0.66);
  const goldDk = ramp("#b86b18", 0.52, 0.38);
  const keyhole = flat("#281728");
  const sweepA = flat("#9fe2ff"), sweepB = flat("#f2fcff");

  // CCW convex 2D (x,z) 辺から平面配列を作成
  function yPlanes(pts, y0, y1) {
    const pl = [0, 1, 0, y1, 0, -1, 0, -y0];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez) || 1;
      const a = ez / l, b = -ex / l;
      pl.push(a, 0, b, a * p[0] + b * p[1]);
    }
    return pl;
  }

  function shieldPts(scale, zOff) {
    const s = scale, o = zOff || 0;
    return [
      [0, -23.5 * s + o],
      [11.5 * s, -15.5 * s + o],
      [18.2 * s, -3.5 * s + o],
      [19.2 * s, 14.5 * s + o],
      [11.0 * s, 17.5 * s + o],
      [0, 21.0 * s + o],
      [-11.0 * s, 17.5 * s + o],
      [-19.2 * s, 14.5 * s + o],
      [-18.2 * s, -3.5 * s + o],
      [-11.5 * s, -15.5 * s + o]
    ];
  }

  const LX = -0.26, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function polyY(pts, y0, y1, cx, cz, rad, mat, pat) {
    prims.push({ k: 0, pl: yPlanes(pts, y0, y1), cx, cy: (y0 + y1) * 0.5, cz, r: Math.hypot(rad, (y1 - y0) * 0.5), mat, pat, id: curG, h: curH });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    prims.push({ k: 1, x0, x1, y0, y1, z0, z1, cx: (x0 + x1) * 0.5, cy: (y0 + y1) * 0.5, cz: (z0 + z1) * 0.5, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5, mat, pat, id: curG, h: curH });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, pat, id: curG, h: curH });
  }
  function arch(cx, cy, cz, rOut, rIn, y0, y1, mat, pat) {
    // CSG 半円アーチ（外シリンダー - 内シリンダー）
    prims.push({ k: 3, cx, cy, cz, rOut, rIn, y0, y1, r: Math.hypot(rOut, (y1 - y0) * 0.5), mat, pat, id: curG, h: curH });
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 1) {
      let lo = -1e9, hi = 1e9, bx = 0, by = 0, bz = 0;
      const sx0 = p.x0 - ox, sx1 = p.x1 - ox, sy0 = p.y0 - oy, sy1 = p.y1 - oy, sz0 = p.z0, sz1 = p.z1;
      if (sx0 > lo) lo = sx0; if (sx1 < hi) { hi = sx1; bx = 1; by = 0; bz = 0; }
      if (sy0 > lo) lo = sy0; if (sy1 < hi) { hi = sy1; bx = 0; by = 1; bz = 0; }
      if (sz0 > lo) lo = sz0; if (sz1 < hi) { hi = sz1; bx = 0; by = 0; bz = 1; }
      if (hi < lo) return false;
      hs = hi; hnx = bx; hny = by; hnz = bz;
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 2) {
      const x = (ox - p.cx) / p.rx, y = (oy - p.cy) / p.ry, z = -p.cz / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 3) {
      // 上半分の中空リング（南京錠のアーチ）
      const ux = ox - p.cx, uz = -p.cz;
      const B = 2 * (ux + uz);
      const Do = B * B - 8 * (ux * ux + uz * uz - p.rOut * p.rOut);
      if (Do < 0) return false;
      const sqo = Math.sqrt(Do);
      const lo = Math.max((-B - sqo) * 0.25, p.y0 - oy, p.cz);
      const hi = Math.min((-B + sqo) * 0.25, p.y1 - oy);
      if (hi < lo) return false;
      const xh = ox + hi, zh = hi;
      if (Math.hypot(xh - p.cx, zh - p.cz) >= p.rIn) {
        hs = hi;
        if (Math.abs(hi - (p.y1 - oy)) < 0.01) { hnx = 0; hny = 1; hnz = 0; }
        else if (Math.abs(hi - (p.cz)) < 0.01) { hnx = 0; hny = 0; hnz = -1; }
        else { const l = Math.hypot(xh - p.cx, zh - p.cz) || 1; hnx = (xh - p.cx) / l; hny = 0; hnz = (zh - p.cz) / l; }
        hx0 = xh; hy0 = oy + hs; hz0 = zh;
        return true;
      }
      const Di = B * B - 8 * (ux * ux + uz * uz - p.rIn * p.rIn);
      if (Di < 0) return false;
      const sqi = Math.sqrt(Di), sai = (-B - sqi) * 0.25;
      if (sai >= lo && sai <= hi) {
        hs = sai; hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
        const l = Math.hypot(hx0 - p.cx, hz0 - p.cz) || 1;
        hnx = -(hx0 - p.cx) / l; hny = 0; hnz = -(hz0 - p.cz) / l;
        return true;
      }
      return false;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const outerPts = shieldPts(1.16, 0);
  const innerPts = shieldPts(0.92, 0.2);

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    const sweepPos = -36 + ph * 80;
    const bob = Math.sin(ph * Math.PI * 2) * 1.1;
    const lockPop = Math.sin(ph * Math.PI * 2) * 0.45;

    // 1. 分厚い銀鋼の盾フレーム（外縁2:1立体）
    curG = 1; curH = 1;
    polyY(outerPts, -4.6, 2.2, 0, -1, 24, steel, (x, y, z) => {
      const d = (x + z * 0.85) - sweepPos;
      if (y > 1.8 && d > -2.0 && d < 1.2) return sweepB;
      if (x > 13 && y < -0.5) return steelDk;
      return z > 15 ? steel : (x > 2 ? steelDk : steel);
    });

    // 2. 青い内部盾面（中央に縦稜線と斜めの光帯）
    curG = 2; curH = 1;
    polyY(innerPts, 1.4, 3.8, 0, 0, 20, blueL, (x, y, z) => {
      const d = (x + z * 0.85) - sweepPos;
      if (d > -1.4 && d < 1.4 && y > 3.5) return sweepB;
      if (d > -4.2 && d < 3.6 && y > 3.5) return sweepA;
      if (Math.abs(x) < 1.0 && z > -16 && z < 15.5) return blueRim;
      if (z > 12.2 && Math.abs(x) < 13) return blueRim;
      return x > 0 ? blueR : blueL;
    });

    // 3. 盾四隅のリベット鋲
    curG = 3; curH = 1;
    for (const [rx, rz] of [[-16.0, 14.2], [16.0, 14.2], [-15.2, -1.8], [15.2, -1.8], [0, -21.0]]) {
      ell(rx, 4.1, rz, 1.35, 0.9, 1.35, steel);
    }

    // 4. 南京錠の鋼U字シャックル（アーチ＋両脚）
    curG = 4; curH = 1;
    arch(0, 8.2 + lockPop, 4.2 + bob, 7.6, 3.8, 6.2 + lockPop, 10.2 + lockPop, steel, (x, y, z) => {
      const d = (x + z * 0.85) - (sweepPos + 4);
      if (y > 9.8 + lockPop && d > -1.6 && d < 1.2) return sweepB;
      return x > 3.5 ? steelDk : steel;
    });
    box(-7.6, -3.8, 6.2 + lockPop, 10.2 + lockPop, 1.2 + bob, 4.3 + bob, steel);
    box(3.8, 7.6, 6.2 + lockPop, 10.2 + lockPop, 1.2 + bob, 4.3 + bob, steelDk);

    // 5. 南京錠の黄金ボディ（段差リム＋中央鍵穴）
    curG = 5; curH = 1;
    box(-8.8, 8.8, 4.2 + lockPop, 12.0 + lockPop, -10.8 + bob, 2.0 + bob, gold, (x, y, z) => {
      const d = (x + z * 0.85) - (sweepPos + 2);
      if (y > 11.7 + lockPop && d > -1.2 && d < 1.8) return sweepB;
      if (y > 11.7 + lockPop) {
        const kx = Math.abs(x), kz = z - (-3.8 + bob);
        if (Math.hypot(kx, kz - 1.2) < 2.25) return keyhole;
        if (kx < 1.2 && kz <= 1.2 && kz > -4.0) return keyhole;
        if (z > 0.2 + bob || z < -8.6 + bob || Math.abs(x) > 7.2) return goldHi;
        if (Math.abs(x) > 5.0 && (Math.abs(z - (-1.4 + bob)) < 0.7 || Math.abs(z - (-7.2 + bob)) < 0.7)) return goldDk;
      }
      if (z > 1.7 + bob) return goldHi;
      if (x > 8.5) return goldDk;
      return gold;
    });
    // 上下の段差縁
    curG = 6; curH = 0;
    box(-9.2, 9.2, 4.0 + lockPop, 12.3 + lockPop, -11.4 + bob, -9.2 + bob, goldDk);
    box(-9.2, 9.2, 4.0 + lockPop, 12.3 + lockPop, 0.7 + bob, 2.4 + bob, goldHi);

    // きらめき星
    const tw1 = t % 18;
    if (tw1 < 7) sparks.push([56, 22, [0, 1, 2, 3, 2, 1, 0][tw1], SKY]);
    const tw2 = (t + 9) % 18;
    if (tw2 < 6) sparks.push([28, 35, [0, 1, 2, 2, 1, 0][tw2], WHITE]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.45 + 2, ry = p.r * 1.3 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx0, hy0, hz0) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5)) { c = lin[j]; break; }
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
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= rad; k++) {
        const cc = k === rad ? sc : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return ui_lock_secure_iso;
},
function(){
const ui_dark_mode_moon_iso = (() => {
  // ダークモード　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [20, 14, 42], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.52), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1c1328"), WHITE = hx("#fffdf2"), GOLD_GL = hx("#ffe97d");
  const rimMat = ramp("#4e64a3", 0.56, 0.54);
  const rimDk = ramp("#283463", 0.52, 0.36);
  const skyDish = ramp("#1a244c", 0.48, 0.30);
  const skyHi = ramp("#2c3f78", 0.35, 0.42);
  const moonMat = ramp("#ffd24a", 0.50, 0.62);
  const moonGlow = flat("#fff5b8");
  const starMat = ramp("#ffe066", 0.44, 0.66);
  const starDot = flat("#c7e2ff");

  const LX = -0.25, LY = 0.58, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function cylY(cx, cz, y0, y1, rad, mat, pat) {
    prims.push({ k: 0, cx, cy: (y0 + y1) * 0.5, cz, y0, y1, rad, r: Math.hypot(rad, (y1 - y0) * 0.5), mat, pat, id: curG, h: curH });
  }
  function ringY(cx, cz, y0, y1, rOut, rIn, mat, pat) {
    prims.push({ k: 1, cx, cy: (y0 + y1) * 0.5, cz, y0, y1, rOut, rIn, r: Math.hypot(rOut, (y1 - y0) * 0.5), mat, pat, id: curG, h: curH });
  }
  function crescentCSG(cx, cz, y0, y1, R, oxCut, ozCut, rCut, mat, pat) {
    prims.push({ k: 2, cx, cy: (y0 + y1) * 0.5, cz, y0, y1, R, oxCut, ozCut, rCut, r: Math.hypot(R, (y1 - y0) * 0.5), mat, pat, id: curG, h: curH });
  }
  function polyY(pts, y0, y1, cx, cz, rad, mat) {
    const pl = [0, 1, 0, y1, 0, -1, 0, -y0];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez) || 1;
      const a = ez / l, b = -ex / l;
      pl.push(a, 0, b, a * p[0] + b * p[1]);
    }
    prims.push({ k: 3, pl, cx, cy: (y0 + y1) * 0.5, cz, r: Math.hypot(rad, (y1 - y0) * 0.5), mat, id: curG, h: curH });
  }

  function addStar4(cx, cz, y0, y1, lenR, wR, mat) {
    polyY([[cx, cz - lenR], [cx + wR, cz], [cx, cz + lenR], [cx - wR, cz]], y0, y1, cx, cz, lenR, mat);
    polyY([[cx - lenR, cz], [cx, cz - wR], [cx + lenR, cz], [cx, cz + wR]], y0, y1, cx, cz, lenR, mat);
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    if (p.k === 0) {
      const ux = ox - p.cx, uz = -p.cz;
      const B = 2 * (ux + uz);
      const D = B * B - 8 * (ux * ux + uz * uz - p.rad * p.rad);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const lo = Math.max((-B - sq) * 0.25, p.y0 - oy);
      const hi = Math.min((-B + sq) * 0.25, p.y1 - oy);
      if (hi < lo) return false;
      hs = hi;
      if (Math.abs(hi - (p.y1 - oy)) < 0.01) { hnx = 0; hny = 1; hnz = 0; }
      else { const rx = ux + hs, rz = hs - p.cz, l = Math.hypot(rx, rz) || 1; hnx = rx / l; hny = 0; hnz = rz / l; }
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 1) {
      const ux = ox - p.cx, uz = -p.cz;
      const B = 2 * (ux + uz);
      const Do = B * B - 8 * (ux * ux + uz * uz - p.rOut * p.rOut);
      if (Do < 0) return false;
      const sqo = Math.sqrt(Do);
      const lo = Math.max((-B - sqo) * 0.25, p.y0 - oy);
      const hi = Math.min((-B + sqo) * 0.25, p.y1 - oy);
      if (hi < lo) return false;
      const xh = ox + hi, zh = hi;
      if (Math.hypot(xh - p.cx, zh - p.cz) >= p.rIn) {
        hs = hi;
        if (Math.abs(hi - (p.y1 - oy)) < 0.01) { hnx = 0; hny = 1; hnz = 0; }
        else { const l = Math.hypot(xh - p.cx, zh - p.cz) || 1; hnx = (xh - p.cx) / l; hny = 0; hnz = (zh - p.cz) / l; }
        hx0 = xh; hy0 = oy + hs; hz0 = zh;
        return true;
      }
      const Di = B * B - 8 * (ux * ux + uz * uz - p.rIn * p.rIn);
      if (Di < 0) return false;
      const sqi = Math.sqrt(Di), sai = (-B - sqi) * 0.25;
      if (sai >= lo && sai <= hi) {
        hs = sai; hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
        const l = Math.hypot(hx0 - p.cx, hz0 - p.cz) || 1;
        hnx = -(hx0 - p.cx) / l; hny = 0; hnz = -(hz0 - p.cz) / l;
        return true;
      }
      return false;
    }
    if (p.k === 2) {
      // 完全解析CSGの三日月立体（外円筒 − 内円筒）
      const ux = ox - p.cx, uz = -p.cz;
      const Bo = 2 * (ux + uz);
      const Do = Bo * Bo - 8 * (ux * ux + uz * uz - p.R * p.R);
      if (Do < 0) return false;
      const sqo = Math.sqrt(Do);
      const lo = Math.max((-Bo - sqo) * 0.25, p.y0 - oy);
      const hi = Math.min((-Bo + sqo) * 0.25, p.y1 - oy);
      if (hi < lo) return false;
      const cux = ox - (p.cx + p.oxCut), cuz = -(p.cz + p.ozCut);
      const Bc = 2 * (cux + cuz);
      const Dc = Bc * Bc - 8 * (cux * cux + cuz * cuz - p.rCut * p.rCut);
      let sPick = hi, mode = 0;
      if (Dc >= 0) {
        const sqc = Math.sqrt(Dc);
        const ca = (-Bc - sqc) * 0.25, cb = (-Bc + sqc) * 0.25;
        if (cb >= hi && ca > lo && ca <= hi) {
          sPick = ca; mode = 2; // 内側クレセント壁
        } else if (cb >= hi && ca <= lo) {
          return false; // 完全にくり抜き内
        }
      }
      hs = sPick; hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      if (mode === 2) {
        const l = Math.hypot(hx0 - (p.cx + p.oxCut), hz0 - (p.cz + p.ozCut)) || 1;
        hnx = -(hx0 - (p.cx + p.oxCut)) / l; hny = 0; hnz = -(hz0 - (p.cz + p.ozCut)) / l;
      } else if (Math.abs(hi - (p.y1 - oy)) < 0.01) {
        hnx = 0; hny = 1; hnz = 0;
      } else {
        const l = Math.hypot(hx0 - p.cx, hz0 - p.cz) || 1;
        hnx = (hx0 - p.cx) / l; hny = 0; hnz = (hz0 - p.cz) / l;
      }
      return true;
    }
    if (p.k === 3) {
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    const tilt = Math.sin(ph * Math.PI * 2) * 0.22;
    const bob = Math.sin(ph * Math.PI * 2) * 1.1;

    // 1. 紺色バッジ背面ディスク
    curG = 1; curH = 1;
    cylY(0, 0, -4.6, 2.0, 23.0, skyDish, (x, y, z) => {
      if (y < -3.6) return rimDk;
      const rr = Math.hypot(x, z);
      if (y > 1.8) {
        const hash = (Math.round(x * 1.4 + 41) * 17 + Math.round(z * 1.4 + 41) * 31) % 67;
        if (hash === 0 && rr < 18) return starDot;
        if (x < -3 && z > 2) return skyHi;
        return rr > 17.5 ? rimDk : skyDish;
      }
      return rimDk;
    });

    // 2. 分厚い外枠リングベゼル
    curG = 2; curH = 1;
    ringY(0, 0, -4.2, 4.2, 24.4, 19.6, rimMat, (x, y, z) => {
      const a = Math.atan2(z, x);
      const notch = Math.abs(Math.sin(a * 4));
      if (y > 3.7 && notch > 0.96) return starDot;
      if (y < 0.0) return rimDk;
      return rimMat;
    });

    // 3. 完全解析3D三日月（傾き＋浮遊）
    curG = 3; curH = 1;
    const cxM = -1.6, czM = 0.8 + bob;
    const cutAng = 0.42 + tilt;
    const oxCut = Math.cos(cutAng) * 7.2;
    const ozCut = Math.sin(cutAng) * 7.2;
    crescentCSG(cxM, czM, 2.0, 7.6, 13.8, oxCut, ozCut, 11.4, moonMat, (x, y, z) => {
      if (y > 7.3 && Math.hypot(x - (cxM - 6.8), z - (czM + 5.2)) < 2.6) return moonGlow;
      return moonMat;
    });

    // 4. 2つの立体黄金四芒星（交互に大小へ瞬く・月から離して視認性UP）
    const p1 = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
    const p2 = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + Math.PI);
    curG = 4; curH = 1;
    addStar4(11.6, 8.6 + bob * 0.4, 2.2, 7.6, 4.6 + p1 * 1.4, 1.75, starMat);
    curG = 5; curH = 1;
    addStar4(10.0, -5.8 - bob * 0.3, 2.2, 7.4, 3.3 + p2 * 1.2, 1.35, starMat);

    // 煌めき十字
    const t1 = t % 24;
    if (t1 < 8) sparks.push([51, 31, [0, 1, 2, 3, 3, 2, 1, 0][t1], GOLD_GL]);
    const t2 = (t + 12) % 24;
    if (t2 < 8) sparks.push([50, 44, [0, 1, 2, 3, 2, 1, 0, 0][t2], WHITE]);
    if ((t % 16) < 4) sparks.push([31, 30, 1, WHITE]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.45 + 2, ry = p.r * 1.3 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx0, hy0, hz0) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 5)) { c = lin[j]; break; }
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
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= rad; k++) {
        const cc = k === rad ? sc : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return ui_dark_mode_moon_iso;
},
function(){
const gui_party_badge_iso = (() => {
  // パーティ編成　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.56 : lt;
    const D = [36, 18, 56], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }

  const OUT = hx("#23152a"), WHITE = hx("#fffdf6"), GOLD_GL = hx("#ffe982");
  const gold = ramp("#eb9f28", 0.52, 0.58);
  const goldHi = ramp("#ffd859", 0.40, 0.65);
  const goldDk = ramp("#b46818", 0.52, 0.36);
  const blueBg = ramp("#2460c9", 0.52, 0.44);
  const blueRim = ramp("#6bc0ff", 0.34, 0.58);
  const figL = ramp("#1d366e", 0.48, 0.36);
  const figC = ramp("#16254e", 0.48, 0.36);
  const figR = ramp("#52a8f7", 0.42, 0.55);
  const figGlow = ramp("#aef2ff", 0.24, 0.72);
  const starGold = ramp("#ffc93c", 0.44, 0.68);

  function yPlanes(pts, y0, y1) {
    const pl = [0, 1, 0, y1, 0, -1, 0, -y0];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez) || 1;
      const a = ez / l, b = -ex / l;
      pl.push(a, 0, b, a * p[0] + b * p[1]);
    }
    return pl;
  }

  function crestPts(s, zo) {
    const o = zo || 0;
    return [
      [0, -23.0 * s + o],
      [12.0 * s, -15.0 * s + o],
      [19.0 * s, -2.5 * s + o],
      [20.6 * s, 14.5 * s + o],
      [11.5 * s, 18.0 * s + o],
      [0, 21.8 * s + o],
      [-11.5 * s, 18.0 * s + o],
      [-20.6 * s, 14.5 * s + o],
      [-19.0 * s, -2.5 * s + o],
      [-12.0 * s, -15.0 * s + o]
    ];
  }

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function polyY(pts, y0, y1, cx, cz, rad, mat, pat) {
    prims.push({ k: 0, pl: yPlanes(pts, y0, y1), cx, cy: (y0 + y1) * 0.5, cz, r: Math.hypot(rad, (y1 - y0) * 0.5), mat, pat, id: curG, h: curH });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 1, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, pat, id: curG, h: curH });
  }
  function tri3D(a, b, c, cx, cz, rad, mat) {
    // 3点 + 背面頂点のシャープな五芒星ファセット面（各三角形を凸四面体として登録）
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nx = ab[1] * ac[2] - ab[2] * ac[1];
    let ny = ab[2] * ac[0] - ab[0] * ac[2];
    let nz = ab[0] * ac[1] - ab[1] * ac[0];
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
    prims.push({ k: 2, a, b, c, nx, ny, nz, cx, cy: (a[1] + b[1] + c[1]) / 3, cz, r: rad, mat, id: curG, h: curH });
  }

  function addFacetStar5(cx, cy, cz, R, rIn, peak, tilt, mat) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = Math.PI * 0.5 + i * Math.PI / 5 + tilt;
      const rr = i % 2 === 0 ? R : rIn;
      pts.push([cx + Math.cos(ang) * rr, cy, cz + Math.sin(ang) * rr]);
    }
    const apex = [cx, cy + peak, cz];
    for (let i = 0; i < 10; i++) {
      const p1 = pts[i], p2 = pts[(i + 1) % 10];
      tri3D(apex, p1, p2, (cx + p1[0] + p2[0]) / 3, (cz + p1[2] + p2[2]) / 3, R * 0.65, mat);
    }
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 1) {
      const x = (ox - p.cx) / p.rx, y = (oy - p.cy) / p.ry, z = -p.cz / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 2) {
      // 三角形面と視線(1,1,1)の交差（シャープな五芒星ファセット）
      const den = p.nx + p.ny + p.nz;
      if (Math.abs(den) < 1e-6) return false;
      const dPlane = p.nx * p.a[0] + p.ny * p.a[1] + p.nz * p.a[2];
      const s = (dPlane - (p.nx * ox + p.ny * oy)) / den;
      const px0 = ox + s, py0 = oy + s, pz0 = s;
      // バリセントリック内外判定
      const e0x = p.b[0] - p.a[0], e0y = p.b[1] - p.a[1], e0z = p.b[2] - p.a[2];
      const e1x = p.c[0] - p.a[0], e1y = p.c[1] - p.a[1], e1z = p.c[2] - p.a[2];
      const vpx = px0 - p.a[0], vpy = py0 - p.a[1], vpz = pz0 - p.a[2];
      const d00 = e0x * e0x + e0y * e0y + e0z * e0z;
      const d01 = e0x * e1x + e0y * e1y + e0z * e1z;
      const d11 = e1x * e1x + e1y * e1y + e1z * e1z;
      const d20 = vpx * e0x + vpy * e0y + vpz * e0z;
      const d21 = vpx * e1x + vpy * e1y + vpz * e1z;
      const inv = 1 / (d00 * d11 - d01 * d01 || 1);
      const u = (d11 * d20 - d01 * d21) * inv;
      const v = (d00 * d21 - d01 * d20) * inv;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hs = s; hnx = p.nx; hny = p.ny; hnz = p.nz;
      hx0 = px0; hy0 = py0; hz0 = pz0;
      return true;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const outerPts = crestPts(1.16, 0);
  const innerPts = crestPts(0.94, 0.2);

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    const litIdx = Math.floor(ph * 3);
    const waveSub = (ph * 3) % 1;
    const starTilt = Math.sin(ph * Math.PI * 2) * 0.16;

    // 1. シャープな黄金の紋章盾外枠
    curG = 1; curH = 1;
    polyY(outerPts, -4.6, 2.2, 0, -1, 28, gold, (x, y, z) => {
      if (z > 16.5) return goldHi;
      if (x > 14 && y < -0.5) return goldDk;
      return gold;
    });
    // 上部の小さな黄金クラウン鋲
    ell(0, 0.8, 25.4, 3.2, 2.0, 2.5, goldHi);
    ell(-23.0, 0.8, 16.8, 2.4, 1.8, 2.4, goldHi);
    ell(23.0, 0.8, 16.8, 2.4, 1.8, 2.4, gold);

    // 2. 青い内部盾面
    curG = 2; curH = 1;
    polyY(innerPts, 1.4, 3.8, 0, 0, 23, blueBg, (x, y, z) => {
      if (z > 14.5 || Math.abs(x) > 15.2) return blueRim;
      return blueBg;
    });

    // 3. 三人の立体ミニキャラ（左→中央→右と順に光る）
    const figMat = (base, idx) => (idx === litIdx && waveSub < 0.72) ? figGlow : base;

    curG = 3; curH = 1;
    ell(-10.2, 5.2, 2.8, 4.7, 2.7, 4.7, figMat(figL, 0));
    ell(-10.4, 5.0, -5.8, 6.5, 2.7, 7.0, figMat(figL, 0));
    curG = 4; curH = 1;
    ell(10.2, 5.2, 2.8, 4.7, 2.7, 4.7, figMat(figR, 2));
    ell(10.4, 5.0, -5.8, 6.5, 2.7, 7.0, figMat(figR, 2));
    curG = 5; curH = 1;
    ell(0, 6.5, 7.6, 5.6, 3.1, 5.6, figMat(figC, 1));
    ell(0, 6.3, -2.6, 7.6, 3.1, 8.0, figMat(figC, 1));

    // 4. くっきりファセットされた黄金の五芒星（10面ピラミッド）
    curG = 6; curH = 1;
    addFacetStar5(0, 9.0, -8.8, 11.8, 5.1, 3.8, starTilt, starGold);

    const tw = t % 12;
    if (tw < 6) sparks.push([litIdx === 0 ? 29 : litIdx === 1 ? 37 : 49, litIdx === 1 ? 26 : 36, [0, 1, 2, 2, 1, 0][tw], WHITE]);
    if ((t % 18) < 6) sparks.push([35, 48, [0, 1, 2, 3, 2, 1][t % 18], GOLD_GL]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.45 + 2, ry = p.r * 1.3 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx0, hy0, hz0) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 5)) { c = lin[j]; break; }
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
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= rad; k++) {
        const cc = k === rad ? sc : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return gui_party_badge_iso;
},
function(){
const gui_guild_emblem_iso = (() => {
  // ギルド紋章　12fps・36コマ（2:1アイソメトリック立体）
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

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, l = lt === undefined ? 0.54 : lt;
    const D = [42, 16, 40], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#241422"), WHITE = hx("#fffdf6"), GOLD_GL = hx("#ffe87a");
  const wood = ramp("#9a5c32", 0.54, 0.46);
  const gold = ramp("#ebaa2c", 0.52, 0.62);
  const crimson = ramp("#b52338", 0.56, 0.46);
  const crimDark = ramp("#7d162c", 0.50, 0.35);
  const steel = ramp("#c6d6ea", 0.48, 0.70);
  const rope = ramp("#d9a959", 0.48, 0.50);
  const shine = flat("#fff8d6");

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function cylX(x0, x1, cy, cz, rad, mat) {
    prims.push({ k: 0, cx: (x0 + x1) * 0.5, cy, cz, x0, x1, rad, r: Math.hypot((x1 - x0) * 0.5, rad), mat, id: curG, h: curH });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 1, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, id: curG, h: curH });
  }
  function bar(ax, ay, az, bx, by, bz, r0, r1, mat) {
    // 解析的3Dカプセル（反復不要で超高速）
    prims.push({ k: 2, cx: (ax + bx) * 0.5, cy: (ay + by) * 0.5, cz: (az + bz) * 0.5, ax, ay, az, bx, by, bz, r0, r1, r: Math.hypot(bx - ax, by - ay, bz - az) * 0.5 + Math.max(r0, r1), mat, id: curG, h: curH });
  }
  function bannerGrid(ph) {
    // 波打つ布旗（x方向・z方向の短い板を並べる代わりに1枚の解析表面パッチ）
    prims.push({ k: 3, cx: 0, cy: 1.0, cz: -4.5, ph, r: 28, id: curG, h: curH });
  }

  function bannerY(x, z, ph) {
    const drop = Math.max(0, (13.0 - z) / 36.0);
    return 1.0 + Math.sin(drop * 5.2 - ph * Math.PI * 2 + x * 0.11) * 2.8 * drop;
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    if (p.k === 0) {
      const uy = oy - p.cy, uz = -p.cz;
      const B = 2 * (uy + uz);
      const D = B * B - 8 * (uy * uy + uz * uz - p.rad * p.rad);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const lo = Math.max((-B - sq) * 0.25, p.x0 - ox);
      const hi = Math.min((-B + sq) * 0.25, p.x1 - ox);
      if (hi < lo) return false;
      hs = hi;
      if (Math.abs(hi - (p.x1 - ox)) < 0.01) { hnx = 1; hny = 0; hnz = 0; }
      else { const ry = uy + hs, rz = hs - p.cz, l = Math.hypot(ry, rz) || 1; hnx = 0; hny = ry / l; hnz = rz / l; }
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 1) {
      const x = (ox - p.cx) / p.rx, y = (oy - p.cy) / p.ry, z = -p.cz / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 2) {
      // 高速球体ステップ（最大8回）で滑らかな剣と羽根
      const dx = p.bx - p.ax, dy = p.by - p.ay, dz = p.bz - p.az;
      const l2 = dx * dx + dy * dy + dz * dz || 1;
      const midS = ((p.ay + p.by) * 0.5 - oy);
      let s = midS + Math.max(p.r0, p.r1) + 1.8;
      const minS = midS - Math.max(p.r0, p.r1) - 1.8;
      for (let k = 0; k < 7; k++) {
        const x = ox + s, y = oy + s, z = s;
        const u = Math.max(0, Math.min(1, ((x - p.ax) * dx + (y - p.ay) * dy + (z - p.az) * dz) / l2));
        const px0 = p.ax + dx * u, py0 = p.ay + dy * u, pz0 = p.az + dz * u;
        const rx = x - px0, ry = y - py0, rz = z - pz0;
        const rr = p.r0 + (p.r1 - p.r0) * u;
        const dist = Math.hypot(rx, ry, rz);
        const d = dist - rr;
        if (d < 0.22) {
          hs = s; hx0 = x; hy0 = y; hz0 = z;
          const il = dist || 1; hnx = rx / il; hny = ry / il; hnz = rz / il;
          return true;
        }
        s -= Math.max(0.5, d * 1.0);
        if (s < minS) return false;
      }
      return false;
    }
    if (p.k === 3) {
      // 波打つ旗の前面高さをニュートン法2回で高速収束（超高速・滑らか）
      let s = 1.8 - oy;
      for (let k = 0; k < 3; k++) {
        const x = ox + s, z = s;
        s += (bannerY(x, z, p.ph) + 1.5 - (oy + s)) * 0.85;
      }
      const x = ox + s, y = oy + s, z = s;
      const hw = 16.5, topZ = 13.0;
      const botV = -22.5 + Math.max(0, 1 - Math.abs(x) / 14.0) * 8.5;
      if (Math.abs(x) > hw || z > topZ || z < botV) return false;
      const drop = Math.max(0, (13.0 - z) / 36.0);
      const arg = drop * 5.2 - p.ph * Math.PI * 2 + x * 0.11;
      const dYdX = Math.cos(arg) * 0.11 * 2.8 * drop;
      const dYdZ = -Math.cos(arg) * (5.2 / 36.0) * 2.8 * drop - Math.sin(arg) * (2.8 / 36.0);
      const nl = Math.hypot(-dYdX, 1, -dYdZ) || 1;
      hs = s; hx0 = x; hy0 = y; hz0 = z;
      hnx = -dYdX / nl; hny = 1 / nl; hnz = -dYdZ / nl;
      return true;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    const sweep = -18 + ph * 38;

    // 1. 吊り下げ紐と金リング
    curG = 1; curH = 1;
    bar(-13.5, 0.5, 16.5, 0, 0.5, 23.0, 1.0, 1.0, rope);
    bar(13.5, 0.5, 16.5, 0, 0.5, 23.0, 1.0, 1.0, rope);
    ell(0, 0.6, 23.6, 2.2, 1.7, 2.2, gold);

    // 2. 横木バー＋黄金の先端飾り
    curG = 2; curH = 1;
    cylX(-21.0, 21.0, 0.6, 15.2, 2.4, wood);
    ell(-22.2, 0.6, 15.2, 3.2, 3.2, 3.2, gold);
    ell(22.2, 0.6, 15.2, 3.2, 3.2, 3.2, gold);
    for (const rx of [-13.5, 0, 13.5]) ell(rx, 1.8, 15.2, 1.8, 2.8, 2.9, gold);

    // 3. 波打つ深紅の燕尾布旗（金縁つき）
    curG = 3; curH = 1;
    bannerGrid(ph);

    const offY = (x, z) => bannerY(x, z, ph) + 2.6;

    // 4. 洗練された金の羽根ペン（左上→右下）
    curG = 4; curH = 1;
    bar(-10.5, offY(-10.5, 7.0), 7.0, 9.2, offY(9.2, -9.2), -9.2, 0.95, 0.7, gold);
    bar(-9.2, offY(-9.2, 6.2), 6.2, -1.8, offY(-1.8, 4.0), 4.0, 2.2, 1.2, gold);
    bar(-6.2, offY(-6.2, 2.8), 2.8, 1.5, offY(1.5, 0.4), 0.4, 2.2, 1.1, gold);
    bar(-2.8, offY(-2.8, -0.6), -0.6, 4.4, offY(4.4, -3.2), -3.2, 2.0, 1.0, gold);
    bar(-7.8, offY(-7.8, 4.6), 4.6, -5.2, offY(-5.2, -1.2), -1.2, 1.9, 1.0, gold);

    // 5. 交差するシャープな鋼の剣（左下→右上）
    curG = 5; curH = 1;
    bar(-5.0, offY(-5.0, -4.4) + 1.0, -4.4, 9.6, offY(9.6, 8.2) + 1.0, 8.2, 2.15, 0.7, steel);
    bar(-8.8, offY(-8.8, -0.6) + 1.1, -0.6, -1.0, offY(-1.0, -8.4) + 1.1, -8.4, 1.35, 1.35, gold);
    bar(-5.4, offY(-5.4, -4.8) + 1.1, -4.8, -10.5, offY(-10.5, -9.5) + 1.1, -9.5, 1.35, 1.35, wood);
    ell(-10.9, offY(-10.9, -9.9) + 1.1, -9.9, 2.0, 2.0, 2.0, gold);

    const tw = t % 18;
    if (tw < 6) sparks.push([46, 36, [0, 1, 2, 3, 2, 1][tw], WHITE]);
    if (((t + 9) % 18) < 5) sparks.push([31, 30, [0, 1, 2, 1, 0][(t + 9) % 18], GOLD_GL]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.2 + 1, ry = p.r * 1.15 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.k === 3) {
            const botV = -22.5 + Math.max(0, 1 - Math.abs(hx0) / 14.0) * 8.5;
            const onBorder = Math.abs(hx0) > 13.8 || (hz0 - botV) < 2.8 || hz0 > 10.6;
            const midLine = Math.abs(hx0) < 1.1 && hz0 < -11;
            r = (onBorder || midLine) ? gold : (Math.abs(hx0) > 11.8 || (hz0 - botV) < 4.4 ? crimDark : crimson);
          } else if (p.k === 2 && Math.abs((hx0 + hz0) - sweep) < 1.6) {
            r = shine;
          }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 5)) { c = lin[j]; break; }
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
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= rad; k++) {
        const cc = k === rad ? sc : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return gui_guild_emblem_iso;
},
function(){
const gui_save_crystal_iso = (() => {
  // セーブの結晶　12fps・48コマ（2:1アイソメトリック立体）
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

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    const D = [22, 20, 56], L = [242, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1c1530"), WHITE = hx("#ffffff"), CYAN = hx("#86f0ff");
  const stone = ramp("#4a587e", 0.56, 0.44);
  const gold = ramp("#ebb03a", 0.52, 0.58);
  const crystal = ramp("#33a0ff", 0.58, 0.72);
  const crystalCore = ramp("#8be8ff", 0.35, 0.85);
  const runeGlow = flat("#7ef0ff");
  const haloCol = flat("#c7fbff");

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let prims = [], sparks = [], rings = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function cylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 0, cx, cy, cz: (z0 + z1) * 0.5, z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: curG, h: curH });
  }
  function tri3D(a, b, c, mat, pat) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nx = ab[1] * ac[2] - ab[2] * ac[1];
    let ny = ab[2] * ac[0] - ab[0] * ac[2];
    let nz = ab[0] * ac[1] - ab[1] * ac[0];
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    // 視線方向(1,1,1)へ向いている表側だけ描画
    if (nx + ny + nz <= 0.01) return;
    const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, cz = (a[2] + b[2] + c[2]) / 3;
    const r = Math.max(Math.hypot(a[0] - cx, a[1] - cy, a[2] - cz), Math.hypot(b[0] - cx, b[1] - cy, b[2] - cz), Math.hypot(c[0] - cx, c[1] - cy, c[2] - cz));
    prims.push({ k: 1, a, b, c, nx, ny, nz, cx, cy, cz, r, mat, pat, id: curG, h: curH });
  }

  function addOctaCrystal(cz, rad, hTop, hBot, ang, mat) {
    // 6角/4角ダイアモンド回転結晶（4面だと回転が最高に映える）
    const top = [0, 0, cz + hTop], bot = [0, 0, cz - hBot];
    const ring = [];
    const sides = 6;
    for (let i = 0; i < sides; i++) {
      const a = ang + i * (Math.PI * 2 / sides);
      ring.push([Math.cos(a) * rad, Math.sin(a) * rad, cz + 1.5]);
    }
    for (let i = 0; i < sides; i++) {
      const p1 = ring[i], p2 = ring[(i + 1) % sides];
      const fMat = i % 2 === 0 ? mat : crystalCore;
      tri3D(top, p1, p2, fMat);
      tri3D(bot, p2, p1, mat);
    }
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    if (p.k === 0) {
      const ux = ox - p.cx, uy = oy - p.cy, kk = p.kk;
      const w0 = p.r0 - kk * p.z0;
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, p.z0), hi = Math.min(sb, p.z1);
      if (hi < lo) return false;
      hs = hi;
      if (Math.abs(hi - p.z1) < 0.01) { hnx = 0; hny = 0; hnz = 1; }
      else {
        const rx = ux + hs, ry = uy + hs, rr = p.r0 + kk * (hs - p.z0);
        const l = Math.hypot(rx, ry, -kk * rr) || 1;
        hnx = rx / l; hny = ry / l; hnz = -kk * rr / l;
      }
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 1) {
      const den = p.nx + p.ny + p.nz;
      const dP = p.nx * p.a[0] + p.ny * p.a[1] + p.nz * p.a[2];
      const s = (dP - (p.nx * ox + p.ny * oy)) / den;
      const px0 = ox + s, py0 = oy + s, pz0 = s;
      const e0x = p.b[0] - p.a[0], e0y = p.b[1] - p.a[1], e0z = p.b[2] - p.a[2];
      const e1x = p.c[0] - p.a[0], e1y = p.c[1] - p.a[1], e1z = p.c[2] - p.a[2];
      const vpx = px0 - p.a[0], vpy = py0 - p.a[1], vpz = pz0 - p.a[2];
      const d00 = e0x * e0x + e0y * e0y + e0z * e0z;
      const d01 = e0x * e1x + e0y * e1y + e0z * e1z;
      const d11 = e1x * e1x + e1y * e1y + e1z * e1z;
      const d20 = vpx * e0x + vpy * e0y + vpz * e0z;
      const d21 = vpx * e1x + vpy * e1y + vpz * e1z;
      const inv = 1 / (d00 * d11 - d01 * d01 || 1);
      const u = (d11 * d20 - d01 * d21) * inv;
      const v = (d00 * d21 - d01 * d20) * inv;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hs = s; hnx = p.nx; hny = p.ny; hnz = p.nz;
      hx0 = px0; hy0 = py0; hz0 = pz0;
      return true;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = []; rings = [];
    const ph = t / N;
    const ang = ph * (Math.PI * 2 / 3); // 6角対称でシームレスに連続回転
    const bob = Math.sin(ph * Math.PI * 2) * 2.4;

    // 1. 重厚な石と金の台座（3段ステップ）
    curG = 1; curH = 1;
    cylZ(0, 0, -10.0, -5.0, 21.0, 19.6, stone, (x, y, z) => {
      if (z > -6.6 && z < -5.2) return gold;
      return stone;
    });
    curG = 2; curH = 1;
    cylZ(0, 0, -5.2, -1.6, 17.5, 16.0, stone, (x, y, z) => {
      const rr = Math.hypot(x, y);
      if (z > -1.7 && rr < 12.2 && rr > 9.4) return runeGlow;
      if (z > -1.7 && rr < 5.0) return runeGlow;
      return z < -3.8 ? gold : stone;
    });

    // 2. 回転する青い多面体結晶（浮遊＋各面の光輝）
    curG = 3; curH = 1;
    addOctaCrystal(18.0 + bob, 13.5, 18.0, 16.5, ang, crystal);

    // 3. 周囲を広がりながら昇る光の輪（2周期）
    for (let k = 0; k < 2; k++) {
      const u = (ph + k * 0.5) % 1;
      rings.push({ z: 1.5 + u * 11.5, rad: 12.5 + u * 9.0, c: u < 0.6 ? haloCol : runeGlow });
    }

    // 4. 周囲を舞う小さな光の星粒
    const tw1 = t % 16;
    if (tw1 < 7) sparks.push([22, 22 - Math.floor(bob), [0, 1, 2, 3, 2, 1, 0][tw1], CYAN]);
    const tw2 = (t + 8) % 16;
    if (tw2 < 7) sparks.push([58, 28 + Math.floor(bob * 0.5), [0, 1, 2, 3, 2, 1, 0][tw2], WHITE]);
    const mAng = ph * Math.PI * 2;
    const mx = OX + Math.round(Math.cos(mAng) * 19 - Math.sin(mAng) * 19 * 0.3);
    const my = OY + Math.round(Math.sin(mAng) * 6 - 16 - bob * 0.5);
    sparks.push([mx, my, 1, CYAN]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.45 + 2, ry = p.r * 1.3 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx0, hy0, hz0) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 5)) { c = lin[j]; break; }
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
    // 浮遊する光の輪を奥行判定付きで重ねる
    for (const rg of rings) {
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const wx = Math.cos(a) * rg.rad, wy = Math.sin(a) * rg.rad, wz = rg.z;
        const sx = Math.round(OX + (wx - wy));
        const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
        if (sx < 2 || sx >= size - 2 || sy < 2 || sy >= size - 2) continue;
        const i = sy * size + sx;
        const dv = wx + wy + wz;
        if (!col[i] || dv > dep[i] - 0.5) put(sx, sy, rg.c[0]);
      }
    }
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= rad; k++) {
        const cc = k === rad ? sc : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return gui_save_crystal_iso;
},
function(){
const gui_shop_coin_iso = (() => {
  // お店アイコン　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.56 : lt;
    const D = [44, 18, 38], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }

  const OUT = hx("#261522"), WHITE = hx("#fffdf6"), GOLD_GL = hx("#ffe982");
  const red = ramp("#db3b3f", 0.52, 0.48);
  const cream = ramp("#fff3df", 0.46, 0.50);
  const wood = ramp("#9a5c32", 0.54, 0.44);
  const gold = ramp("#f0a629", 0.52, 0.62);
  const goldHi = ramp("#ffd859", 0.40, 0.68);
  const goldRim = ramp("#c87818", 0.52, 0.40);

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function xPrism(x0, x1, pts, cx, cy, cz, rad, mat, pat) {
    // pts: [y, z] CCW
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ey = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ey, ez) || 1;
      const a = ez / l, b = -ey / l;
      pl.push(0, a, b, a * p[0] + b * p[1]);
    }
    prims.push({ k: 0, pl, cx, cy, cz, r: rad, mat, pat, id: curG, h: curH });
  }
  function cylX(x0, x1, cy, cz, rad, mat) {
    prims.push({ k: 1, cx: (x0 + x1) * 0.5, cy, cz, x0, x1, rad, r: Math.hypot((x1 - x0) * 0.5, rad), mat, id: curG, h: curH });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, id: curG, h: curH });
  }
  function coinRot(cx, cy, cz, rad, thick, ang, mat, pat) {
    // Z軸周りに回転する厚みのある金貨
    prims.push({ k: 3, cx, cy, cz, rad, thick, ca: Math.cos(ang), sa: Math.sin(ang), r: Math.hypot(rad, thick), mat, pat, id: curG, h: curH });
  }
  function cylY(cx, cz, y0, y1, rad, mat) {
    prims.push({ k: 4, cx, cy: (y0 + y1) * 0.5, cz, y0, y1, rad, r: Math.hypot(rad, (y1 - y0) * 0.5), mat, id: curG, h: curH });
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 1) {
      const uy = oy - p.cy, uz = -p.cz;
      const B = 2 * (uy + uz);
      const D = B * B - 8 * (uy * uy + uz * uz - p.rad * p.rad);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const lo = Math.max((-B - sq) * 0.25, p.x0 - ox), hi = Math.min((-B + sq) * 0.25, p.x1 - ox);
      if (hi < lo) return false;
      hs = hi;
      if (Math.abs(hi - (p.x1 - ox)) < 0.01) { hnx = 1; hny = 0; hnz = 0; }
      else { const ry = uy + hs, rz = hs - p.cz, l = Math.hypot(ry, rz) || 1; hnx = 0; hny = ry / l; hnz = rz / l; }
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 2) {
      const x = (ox - p.cx) / p.rx, y = (oy - p.cy) / p.ry, z = -p.cz / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 3) {
      // 回転ローカル座標へ逆変換: lx = c*dx + s*dy, ly = -s*dx + c*dy
      const c = p.ca, s = p.sa;
      const rx = ox - p.cx, ry = oy - p.cy;
      const lx0 = c * rx + s * ry, ly0 = -s * rx + c * ry, lz0 = -p.cz;
      const dlx = c + s, dly = -s + c, dlz = 1;
      const A = dlx * dlx + dlz * dlz, B = 2 * (lx0 * dlx + lz0 * dlz), C = lx0 * lx0 + lz0 * lz0 - p.rad * p.rad;
      const D = B * B - 4 * A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / (2 * A), sb = (-B + sq) / (2 * A);
      let ya = (-p.thick - ly0) / dly, yb = (p.thick - ly0) / dly;
      if (ya > yb) { const tmp = ya; ya = yb; yb = tmp; }
      const lo = Math.max(sa, ya), hi = Math.min(sb, yb);
      if (hi < lo) return false;
      hs = hi;
      if (Math.abs(hi - yb) < 0.01) {
        const sgn = dly > 0 ? 1 : -1;
        hnx = -s * sgn; hny = c * sgn; hnz = 0;
      } else {
        const ux = lx0 + hs * dlx, uz = lz0 + hs * dlz;
        const l = Math.hypot(ux, uz) || 1;
        const nlx = ux / l, nlz = uz / l;
        hnx = c * nlx; hny = s * nlx; hnz = nlz;
      }
      hx0 = lx0 + hs * dlx; hy0 = ly0 + hs * dly; hz0 = lz0 + hs * dlz;
      return true;
    }
    if (p.k === 4) {
      const ux = ox - p.cx, uz = -p.cz;
      const B = 2 * (ux + uz);
      const D = B * B - 8 * (ux * ux + uz * uz - p.rad * p.rad);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const lo = Math.max((-B - sq) * 0.25, p.y0 - oy), hi = Math.min((-B + sq) * 0.25, p.y1 - oy);
      if (hi < lo) return false;
      hs = hi;
      if (Math.abs(hi - (p.y1 - oy)) < 0.01) { hnx = 0; hny = 1; hnz = 0; }
      else { const rx = ux + hs, rz = hs - p.cz, l = Math.hypot(rx, rz) || 1; hnx = rx / l; hny = 0; hnz = rz / l; }
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    const roofBounce = Math.sin(ph * Math.PI * 4) * 1.1;
    const spin = ph * Math.PI * 2;

    // 1. 看板の横木バーと金の端飾り
    curG = 1; curH = 1;
    cylX(-22.5, 22.5, -3.5, 19.5 + roofBounce, 2.3, wood);
    ell(-23.2, -3.5, 19.5 + roofBounce, 3.0, 3.0, 3.0, gold);
    ell(23.2, -3.5, 19.5 + roofBounce, 3.0, 3.0, 3.0, gold);

    // 2. 赤白ストライプの傾斜日よけ屋根（立体ウェッジ）
    curG = 2; curH = 1;
    const zTop = 19.5 + roofBounce, zFront = 10.2 + roofBounce;
    xPrism(-20.0, 20.0, [[-4.8, zFront - 1.5], [10.8, zFront - 1.5], [10.8, zFront], [-4.8, zTop]], 0, 3.0, zFront + 4.5, 25, red, (x, y, z) => {
      const idx = Math.floor((x + 20.0) / 8.0);
      return idx % 2 === 0 ? red : cream;
    });

    // 3. 日よけ前面のまるいフリル飾り（赤白交互のスカラップ）
    curG = 3; curH = 1;
    for (let i = 0; i < 5; i++) {
      const sx = -16.0 + i * 8.0;
      const sm = i % 2 === 0 ? red : cream;
      cylY(sx, zFront - 1.9, 8.2, 11.4, 4.05, sm);
    }

    // 4. 金貨を吊る金の留め具（2本）
    curG = 4; curH = 1;
    ell(-6.0, 0.2, 5.2 + roofBounce * 0.4, 1.5, 1.5, 3.0, goldRim);
    ell(6.0, 0.2, 5.2 + roofBounce * 0.4, 1.5, 1.5, 3.0, goldRim);

    // 5. くるりと回る厚みの黄金コイン（刻印リム＋中央ひし形）
    curG = 5; curH = 1;
    const coinZ = -9.0 + Math.sin(ph * Math.PI * 2) * 1.0;
    coinRot(0, 0.6, coinZ, 13.8, 3.1, spin, gold, (lx, ly, lz) => {
      // 表裏とも刻印
      if (Math.abs(ly) > 2.65) {
        const rr = Math.hypot(lx, lz);
        if (rr > 10.6) return goldHi;
        const dm = Math.abs(lx) + Math.abs(lz);
        if (dm < 5.6 && dm > 2.4) return goldHi;
        if (dm <= 2.4) return goldRim;
        return gold;
      }
      // コイン側面のギザギザ
      return Math.abs(Math.sin(Math.atan2(lz, lx) * 12)) > 0.45 ? goldHi : goldRim;
    });

    const tw = t % 18;
    if (tw < 7) sparks.push([51, 44, [0, 1, 2, 3, 2, 1, 0][tw], WHITE]);
    const tw2 = (t + 9) % 18;
    if (tw2 < 6) sparks.push([29, 54, [0, 1, 2, 2, 1, 0][tw2], GOLD_GL]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.45 + 2, ry = p.r * 1.3 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx0, hy0, hz0) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 5)) { c = lin[j]; break; }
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
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= rad; k++) {
        const cc = k === rad ? sc : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return gui_shop_coin_iso;
},
function(){
const gui_inn_bed_iso = (() => {
  // 宿屋アイコン　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.56 : lt;
    const D = [38, 20, 48], L = [255, 250, 234];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#23162a"), WHITE = hx("#fffdf6"), SKY_GL = hx("#b6eaff"), GOLD_GL = hx("#ffe982");
  const wood = ramp("#9a5a30", 0.56, 0.44);
  const woodLt = ramp("#bf7a42", 0.52, 0.48);
  const brass = ramp("#f0b53e", 0.48, 0.62);
  const sheet = ramp("#f3f0ea", 0.40, 0.46);
  const pillow = ramp("#e8f2ff", 0.34, 0.65);
  const quilt = ramp("#3372d9", 0.52, 0.50);
  const quiltDk = ramp("#2452ad", 0.52, 0.40);
  const moonMat = ramp("#ffd859", 0.45, 0.64);
  const cuff = flat("#d9eeff");

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], motes = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    prims.push({ k: 0, x0, x1, y0, y1, z0, z1, cx: (x0 + x1) * 0.5, cy: (y0 + y1) * 0.5, cz: (z0 + z1) * 0.5, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5, mat, pat, id: curG, h: curH });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 1, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, pat, id: curG, h: curH });
  }
  function crescentCSG(cx, cz, y0, y1, R, oxCut, ozCut, rCut, mat) {
    prims.push({ k: 2, cx, cy: (y0 + y1) * 0.5, cz, y0, y1, R, oxCut, ozCut, rCut, r: Math.hypot(R, (y1 - y0) * 0.5), mat, id: curG, h: curH });
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bx = 0, by = 0, bz = 0;
      const sx0 = p.x0 - ox, sx1 = p.x1 - ox, sy0 = p.y0 - oy, sy1 = p.y1 - oy, sz0 = p.z0, sz1 = p.z1;
      if (sx0 > lo) lo = sx0; if (sx1 < hi) { hi = sx1; bx = 1; by = 0; bz = 0; }
      if (sy0 > lo) lo = sy0; if (sy1 < hi) { hi = sy1; bx = 0; by = 1; bz = 0; }
      if (sz0 > lo) lo = sz0; if (sz1 < hi) { hi = sz1; bx = 0; by = 0; bz = 1; }
      if (hi < lo) return false;
      hs = hi; hnx = bx; hny = by; hnz = bz;
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 1) {
      const x = (ox - p.cx) / p.rx, y = (oy - p.cy) / p.ry, z = -p.cz / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 2) {
      const ux = ox - p.cx, uz = -p.cz;
      const Bo = 2 * (ux + uz);
      const Do = Bo * Bo - 8 * (ux * ux + uz * uz - p.R * p.R);
      if (Do < 0) return false;
      const sqo = Math.sqrt(Do);
      const lo = Math.max((-Bo - sqo) * 0.25, p.y0 - oy), hi = Math.min((-Bo + sqo) * 0.25, p.y1 - oy);
      if (hi < lo) return false;
      const cux = ox - (p.cx + p.oxCut), cuz = -(p.cz + p.ozCut);
      const Bc = 2 * (cux + cuz);
      const Dc = Bc * Bc - 8 * (cux * cux + cuz * cuz - p.rCut * p.rCut);
      let sPick = hi, mode = 0;
      if (Dc >= 0) {
        const sqc = Math.sqrt(Dc), ca = (-Bc - sqc) * 0.25, cb = (-Bc + sqc) * 0.25;
        if (cb >= hi && ca > lo && ca <= hi) { sPick = ca; mode = 2; }
        else if (cb >= hi && ca <= lo) return false;
      }
      hs = sPick; hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      if (mode === 2) {
        const l = Math.hypot(hx0 - (p.cx + p.oxCut), hz0 - (p.cz + p.ozCut)) || 1;
        hnx = -(hx0 - (p.cx + p.oxCut)) / l; hny = 0; hnz = -(hz0 - (p.cz + p.ozCut)) / l;
      } else if (Math.abs(hi - (p.y1 - oy)) < 0.01) { hnx = 0; hny = 1; hnz = 0; }
      else { const l = Math.hypot(hx0 - p.cx, hz0 - p.cz) || 1; hnx = (hx0 - p.cx) / l; hny = 0; hnz = (hz0 - p.cz) / l; }
      return true;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = []; motes = [];
    const ph = t / N;
    const moonBob = Math.sin(ph * Math.PI * 2) * 2.2;
    const moonTilt = Math.sin(ph * Math.PI * 2) * 0.22;
    const breath = Math.sin(ph * Math.PI * 2) * 0.45;

    // 1. 木製ベッドフレーム・脚・ヘッドボード・フットボード
    curG = 1; curH = 1;
    // 下部土台フレーム
    box(-18.5, 18.5, -13.5, 13.5, -6.5, -1.5, wood);
    // 4本脚
    for (const sx of [-18.5, 14.5]) {
      for (const sy of [-13.5, 9.5]) {
        box(sx, sx + 4.0, sy, sy + 4.0, -11.5, -6.0, wood);
      }
    }
    // ヘッドボード（奥左 -x）
    box(-19.5, -15.5, -13.8, 13.8, -1.5, 13.5, wood, (x, y, z) => (Math.abs(y) < 10.5 && z > 1.5 && z < 11.2) ? woodLt : wood);
    box(-20.0, -15.2, -14.5, -10.5, -1.5, 16.5, wood);
    box(-20.0, -15.2, 10.5, 14.5, -1.5, 16.5, wood);
    ell(-17.6, -12.5, 17.8, 2.3, 2.3, 2.3, brass);
    ell(-17.6, 12.5, 17.8, 2.3, 2.3, 2.3, brass);

    // 2. ふかふかクリーム色マットレス
    curG = 2; curH = 1;
    box(-15.6, 16.2, -12.0, 12.0, -2.0, 4.0, sheet);

    // 3. 白いふわふわ枕（2つのふくらみ）
    curG = 3; curH = 1;
    ell(-9.5, -5.0, 5.2 + breath * 0.25, 5.4, 5.6, 3.0, pillow);
    ell(-9.5, 4.6, 5.2 + breath * 0.25, 5.4, 5.6, 3.0, pillow);

    // 4. 青いふっくら掛け布団＋白い折り返し襟
    curG = 4; curH = 1;
    box(-2.8, 17.6, -13.0, 13.0, -1.8, 6.2 + breath, quilt, (x, y, z) => {
      if (x < 0.8 && z > 2.2) return cuff;
      // キルティングのステッチ模様
      if (z > 5.0 + breath) {
        if ((Math.abs((x - 1) % 6.0) < 0.9) || (Math.abs((y + 12) % 6.5) < 0.8)) return quiltDk;
      }
      return Math.abs(y) > 12.2 ? quiltDk : quilt;
    });
    // 掛け布団の丸い上面盛り上がり
    ell(7.6, 0, 5.6 + breath, 10.2, 12.8, 2.4, quilt, (x, y, z) => {
      if (x < 0.4) return cuff;
      return (Math.abs((x + 18) % 6.0) < 0.9 || Math.abs((y + 12) % 6.5) < 0.8) ? quiltDk : quilt;
    });

    // 5. フットボード（手前右 +x）
    curG = 5; curH = 1;
    box(16.2, 19.8, -13.8, 13.8, -2.5, 8.2, wood, (x, y, z) => (Math.abs(y) < 10.5 && z > 0.5 && z < 6.4) ? woodLt : wood);
    box(16.0, 20.0, -14.5, -10.5, -2.5, 11.2, wood);
    box(16.0, 20.0, 10.5, 14.5, -2.5, 11.2, wood);
    ell(18.0, -12.5, 12.5, 2.2, 2.2, 2.2, brass);
    ell(18.0, 12.5, 12.5, 2.2, 2.2, 2.2, brass);

    // 6. ベッド上に浮かぶ金の三日月（上限内に収めてゆらめく）
    curG = 6; curH = 1;
    const ang = 0.55 + moonTilt;
    crescentCSG(5.0, 21.8 + moonBob * 0.85, -3.6, 0.2, 6.8, Math.cos(ang) * 3.8, Math.sin(ang) * 3.8, 5.5, moonMat);

    // 安らぎの昇る光粒と小星
    for (let k = 0; k < 3; k++) {
      const u = (ph + k * 0.33) % 1;
      const mx = 36 + k * 8 + Math.round(Math.sin(u * Math.PI * 2 + k) * 3);
      const my = 38 - Math.round(u * 22);
      motes.push([mx, my, u < 0.5 ? GOLD_GL : SKY_GL]);
    }
    const tw = t % 18;
    if (tw < 6) sparks.push([56, 17, [0, 1, 2, 2, 1, 0][tw], WHITE]);
    if (((t + 9) % 18) < 5) sparks.push([31, 22, [0, 1, 2, 1, 0][(t + 9) % 18], GOLD_GL]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.18 + 1, ry = p.r * 1.1 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx0, hy0, hz0) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 5)) { c = lin[j]; break; }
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
    for (const [mx, my, mc] of motes) { put(mx, my, mc); put(mx + 1, my, WHITE); }
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= rad; k++) {
        const cc = k === rad ? sc : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return gui_inn_bed_iso;
},
function(){
const gui_blacksmith_anvil_iso = (() => {
  // 鍛冶屋アイコン　12fps・24コマ（2:1アイソメトリック立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.58 : lt;
    const D = [24, 18, 36], L = [238, 246, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1b1322"), WHITE = hx("#fffdf6"), HOT = hx("#ff9924"), SPARK = hx("#ffe45c");
  const iron = ramp("#4b586e", 0.56, 0.52);
  const ironFace = ramp("#6d7f9c", 0.50, 0.62);
  const ironDark = ramp("#303848", 0.52, 0.36);
  const wood = ramp("#a56232", 0.54, 0.46);
  const brass = ramp("#ebae34", 0.50, 0.60);
  const hardy = flat("#1e1a29");
  const glowHot = flat("#ffe46b");

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], dots = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;
  let curM = null, curP = null, curT = null;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function setRot(M, pivot) {
    curM = M; curP = pivot;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]),
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]),
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2])
    ];
  }
  function endRot() { curM = null; curP = null; curT = null; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const c = world((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    prims.push({ k: 0, x0, x1, y0, y1, z0, z1, cx: c[0], cy: c[1], cz: c[2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5, M: curM, T: curT, mat, pat, id: curG, h: curH });
  }
  function coneY(cx, cz, y0, y1, r0, r1, mat) {
    const c = world(cx, (y0 + y1) * 0.5, cz);
    prims.push({ k: 1, lcx: cx, lcz: cz, y0, y1, r0, kk: (r1 - r0) / (y1 - y0), cx: c[0], cy: c[1], cz: c[2], r: Math.hypot(Math.max(r0, r1), (y1 - y0) * 0.5), M: curM, T: curT, mat, id: curG, h: curH });
  }
  function cylX(x0, x1, cy, cz, rad, mat) {
    const c = world((x0 + x1) * 0.5, cy, cz);
    prims.push({ k: 2, x0, x1, lcy: cy, lcz: cz, rad, cx: c[0], cy: c[1], cz: c[2], r: Math.hypot((x1 - x0) * 0.5, rad), M: curM, T: curT, mat, id: curG, h: curH });
  }

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6];
      dy = M[1] + M[4] + M[7];
      dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, nx = 0, ny = 0, nz = 0;
      let t0, t1, sgn;
      if (Math.abs(dx) < 1e-7) { if (p.x0 > ox || p.x1 < ox) return false; }
      else {
        t0 = (p.x0 - ox) / dx; t1 = (p.x1 - ox) / dx; sgn = 1;
        if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sgn = -1; }
        if (t0 > lo) lo = t0;
        if (t1 < hi) { hi = t1; nx = sgn; ny = 0; nz = 0; }
        if (hi < lo) return false;
      }
      if (Math.abs(dy) < 1e-7) { if (p.y0 > oy || p.y1 < oy) return false; }
      else {
        t0 = (p.y0 - oy) / dy; t1 = (p.y1 - oy) / dy; sgn = 1;
        if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sgn = -1; }
        if (t0 > lo) lo = t0;
        if (t1 < hi) { hi = t1; nx = 0; ny = sgn; nz = 0; }
        if (hi < lo) return false;
      }
      if (Math.abs(dz) < 1e-7) { if (p.z0 > oz || p.z1 < oz) return false; }
      else {
        t0 = (p.z0 - oz) / dz; t1 = (p.z1 - oz) / dz; sgn = 1;
        if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; sgn = -1; }
        if (t0 > lo) lo = t0;
        if (t1 < hi) { hi = t1; nx = 0; ny = 0; nz = sgn; }
        if (hi < lo) return false;
      }
      hs = hi; hnx = nx; hny = ny; hnz = nz;
      hx0 = ox + hs * dx; hy0 = oy + hs * dy; hz0 = oz + hs * dz;
      return true;
    }
    if (p.k === 1) {
      const ux = ox - p.lcx, uz = oz - p.lcz, kk = p.kk, w0 = p.r0 + kk * (oy - p.y0);
      const A = dx * dx + dz * dz - kk * kk * dy * dy;
      const B = ux * dx + uz * dz - kk * dy * w0;
      const C = ux * ux + uz * uz - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (p.y0 - oy) / dy, yb = (p.y1 - oy) / dy;
      if (ya > yb) { const tmp = ya; ya = yb; yb = tmp; }
      const lo = Math.max(sa, ya), hi = Math.min(sb, yb);
      if (hi < lo) return false;
      hs = hi;
      if (Math.abs(hi - yb) < 0.01) { hnx = 0; hny = dy > 0 ? 1 : -1; hnz = 0; }
      else {
        const rx = ux + hs * dx, rz = uz + hs * dz, rr = p.r0 + kk * (oy + hs * dy - p.y0);
        const l = Math.hypot(rx, -kk * rr, rz) || 1;
        hnx = rx / l; hny = -kk * rr / l; hnz = rz / l;
      }
      hx0 = ox + hs * dx; hy0 = oy + hs * dy; hz0 = oz + hs * dz;
      return true;
    }
    if (p.k === 2) {
      const uy = oy - p.lcy, uz = oz - p.lcz;
      const A = dy * dy + dz * dz, B = uy * dy + uz * dz, C = uy * uy + uz * uz - p.rad * p.rad;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let xa = (p.x0 - ox) / dx, xb = (p.x1 - ox) / dx;
      if (xa > xb) { const tmp = xa; xa = xb; xb = tmp; }
      const lo = Math.max(sa, xa), hi = Math.min(sb, xb);
      if (hi < lo) return false;
      hs = hi;
      if (Math.abs(hi - xb) < 0.01) { hnx = dx > 0 ? 1 : -1; hny = 0; hnz = 0; }
      else { const ry = uy + hs * dy, rz = uz + hs * dz, l = Math.hypot(ry, rz) || 1; hnx = 0; hny = ry / l; hnz = rz / l; }
      hx0 = ox + hs * dx; hy0 = oy + hs * dy; hz0 = oz + hs * dz;
      return true;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; dots = [];
    // ハンマー振り上げ→トントン叩き下ろし（24コマで気持ちいい2回リズム）
    const cyc = (t % 12) / 12;
    let swing;
    if (cyc < 0.45) swing = -0.58 + Math.sin(cyc / 0.45 * Math.PI * 0.5) * 0.08;
    else if (cyc < 0.65) swing = -0.50 + ((cyc - 0.45) / 0.20) * 0.52;
    else swing = 0.02 - ((cyc - 0.65) / 0.35) * 0.60;
    const hitFlash = (cyc >= 0.60 && cyc < 0.78);
    const impactAge = (cyc >= 0.60) ? (cyc - 0.60) / 0.40 : -1;

    // 1. 鉄の金床（広い土台 → くびれ腰 → 厚い作業面 → 前方に伸びる円すい角）
    curG = 1; curH = 1;
    // 土台フット
    box(-10.5, 10.5, -14.5, 12.5, -10.5, -5.5, ironDark);
    box(-8.5, 8.5, -12.0, 10.0, -5.5, -2.5, iron);
    // くびれウェスト
    box(-5.6, 5.6, -9.5, 7.5, -2.5, 4.2, ironDark);
    // 作業台本体＋上面の鋼面
    box(-7.5, 7.5, -15.5, 12.5, 4.2, 8.8, ironFace, (x, y, z) => {
      // かかとの四角い角穴（ハーディホール）
      if (z > 8.5 && Math.abs(x) < 2.2 && y > -13.0 && y < -8.6) return hardy;
      // 叩いた瞬間の白熱グロー
      if (hitFlash && z > 8.5 && Math.hypot(x, y - 0.5) < 4.5) return glowHot;
      return z > 8.2 ? ironFace : iron;
    });
    // 左手前(+y)へ突き出す円すい角（ホーン）
    coneY(0, 5.6, 12.0, 26.5, 4.8, 1.0, ironFace);

    // 2. 構えた木柄ハンマー（柄を長く・わかりやすく斜めに構える）
    const pivot = [-17.5, -2.5, 16.5];
    setRot(Ry(swing), pivot);
    curG = 2; curH = 1;
    // 長めの木柄（右へ伸びるヘッドへ向かう）
    box(-19.5, 1.5, -4.4, -0.6, 15.0, 18.2, wood);
    // 金具リング
    box(-1.6, 1.4, -4.8, -0.2, 14.6, 18.6, brass);
    // 鍛造鉄ハンマーヘッド
    box(0.8, 9.2, -9.2, 3.8, 10.6, 21.8, ironFace, (x, y, z) => {
      if (hitFlash && z < 11.8) return glowHot;
      return Math.abs(y + 2.7) > 4.8 ? iron : ironFace;
    });
    // ハンマー前後の打撃キャップ
    cylX(1.2, 8.8, -9.2, 16.2, 3.6, iron);
    endRot();

    // 3. 弾け飛ぶ火花（打撃瞬間〜飛散・平常時も元気な残り火）
    if (impactAge >= 0) {
      const seeds = [[-1.0, -0.8, 1.3], [0.9, -0.5, 1.5], [1.2, 0.6, 1.0], [-0.4, 1.1, 1.2], [0.3, -1.2, 1.4], [-1.3, 0.3, 0.9]];
      for (const [vx, vy, vz] of seeds) {
        const d = impactAge * 16.0;
        const wx = 2.0 + vx * d;
        const wy = 2.0 + vy * d;
        const wz = 10.0 + vz * d - impactAge * impactAge * 14.0;
        const sx = Math.round(OX + (wx - wy));
        const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
        dots.push([sx, sy, impactAge < 0.35 ? WHITE : impactAge < 0.7 ? SPARK : HOT, impactAge < 0.5]);
      }
    } else {
      dots.push([38, 30 - Math.floor(cyc * 14), SPARK, true]);
      dots.push([51, 34 - Math.floor(cyc * 12), HOT, true]);
      dots.push([46, 26 - Math.floor(cyc * 10), WHITE, false]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.2 + 2, ry = p.r * 1.15 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (p.M) {
            const m = p.M;
            nx = m[0] * hnx + m[1] * hny + m[2] * hnz;
            ny = m[3] * hnx + m[4] * hny + m[5] * hnz;
            nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          }
          const r = p.pat ? p.pat(hx0, hy0, hz0) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 5)) { c = lin[j]; break; }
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
    for (const [sx, sy, sc, big] of dots) {
      put(sx, sy, sc);
      if (big) { put(sx + 1, sy, sc); put(sx, sy + 1, WHITE); }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_blacksmith_anvil_iso;
},
function(){
const gui_quest_exclam_iso = (() => {
  // クエスト発生印　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.62 : lt;
    const D = [58, 26, 20], L = [255, 254, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#2d181e"), WHITE = hx("#fffef2"), GOLD_GL = hx("#ffe978");
  const gold = ramp("#f5b626", 0.56, 0.62);
  const goldHi = ramp("#ffe169", 0.40, 0.68);
  const shine = flat("#fffad4");
  const ringHi = hx("#ffe97a"), ringMid = hx("#d4861e"), ringDk = hx("#7d4012");

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function polyY(pts, y0, y1, cx, cz, rad, mat, pat) {
    const pl = [0, 1, 0, y1, 0, -1, 0, -y0];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez) || 1;
      const a = ez / l, b = -ex / l;
      pl.push(a, 0, b, a * p[0] + b * p[1]);
    }
    prims.push({ k: 0, pl, cx, cy: (y0 + y1) * 0.5, cz, r: Math.hypot(rad, (y1 - y0) * 0.5), mat, pat, id: curG, h: curH });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 1, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, pat, id: curG, h: curH });
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    if (p.k === 1) {
      const x = (ox - p.cx) / p.rx, y = (oy - p.cy) / p.ry, z = -p.cz / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
      return true;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    // ぽよんと弾むクエスト感嘆符（ドットが少し遅れて追従）
    const hop = Math.abs(Math.sin(ph * Math.PI * 2)) * 3.8;
    const dotHop = Math.abs(Math.sin((ph - 0.12) * Math.PI * 2)) * 2.8;
    const sweepZ = -18 + ph * 46;
    const tilt = Math.sin(ph * Math.PI * 2) * 0.16;

    // 1. 立体的な黄金の感嘆符ステム（上太・下細の面取り8角テーパー）
    curG = 1; curH = 1;
    const stemPts = [
      [-3.8, -6.2 + hop],
      [3.8, -6.2 + hop],
      [7.4, 15.6 + hop],
      [6.4, 19.2 + hop],
      [3.0, 21.0 + hop],
      [-3.0, 21.0 + hop],
      [-6.4, 19.2 + hop],
      [-7.4, 15.6 + hop]
    ];
    polyY(stemPts, -4.4, 4.4, 0, 7.5 + hop, 15, gold, (x, y, z) => {
      if (Math.abs(z - sweepZ) < 2.2 && y > 3.8) return shine;
      if (Math.abs(x) < 2.5 && z > 10 + hop && y > 3.8) return goldHi;
      return gold;
    });

    // 2. 下で跳ねる丸い黄金のドット球
    curG = 2; curH = 1;
    ell(0, 0.2, -16.8 + dotHop, 6.2, 5.2, 6.0, gold, (x, y, z) => {
      if (Math.abs(z - sweepZ) < 2.4 && y > 3.0) return shine;
      return gold;
    });

    // きらめき星
    const tw1 = t % 18;
    if (tw1 < 7) sparks.push([56, 20, [0, 1, 2, 3, 2, 1, 0][tw1], GOLD_GL]);
    const tw2 = (t + 9) % 18;
    if (tw2 < 7) sparks.push([22, 52, [0, 1, 2, 3, 2, 1, 0][tw2], WHITE]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.45 + 2, ry = p.r * 1.3 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx0, hy0, hz0) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    // 周囲を囲む3Dの傾いた黄金ハローリング（奥半分は後ろ・手前半分は前）
    const ringPts = [];
    for (let a = 0; a < Math.PI * 2; a += 0.045) {
      const R = 25.0;
      const lx = Math.cos(a) * R;
      const lz = Math.sin(a) * R;
      const wx = lx;
      const wy = Math.sin(a) * R * 0.28 + Math.cos(a) * R * tilt;
      const wz = lz * 0.96 + 1.0;
      const sx = Math.round(OX + (wx - wy));
      const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
      if (sx >= 3 && sx < size - 3 && sy >= 3 && sy < size - 3) {
        ringPts.push([sx, sy, wx + wy + wz, a]);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, dv, a] of ringPts) {
      const c = Math.sin(a - ph * Math.PI * 2) > 0.35 ? WHITE : (Math.sin(a) > 0 ? ringHi : ringMid);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) {
        const x = sx + dx, y = sy + dy, i = y * size + x;
        if (!col[i] || dv > dep[i]) {
          buf[i] = c;
          col[i] = col[i] || 1;
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (buf[i]) continue;
        if ((x > 0 && buf[i - 1] && buf[i - 1] !== OUT) ||
            (x < size - 1 && buf[i + 1] && buf[i + 1] !== OUT) ||
            (y > 0 && buf[i - size] && buf[i - size] !== OUT) ||
            (y < size - 1 && buf[i + size] && buf[i + size] !== OUT)) {
          buf[i] = OUT;
        }
      }
    }
    // 内側リング陰影ライン強化
    for (const [sx, sy, dv] of ringPts) {
      const i = (sy + 1) * size + (sx + 1);
      if (!col[i]) put(sx + 1, sy + 1, ringDk);
    }
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= rad; k++) {
        const cc = k === rad ? sc : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return gui_quest_exclam_iso;
},
function(){
const gui_quest_question_iso = (() => {
  // クエスト報告印　12fps・48コマ（2:1アイソメトリック立体）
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

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.62 : lt;
    const D = [58, 26, 20], L = [255, 254, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#2d181e"), WHITE = hx("#fffef2"), GOLD_GL = hx("#ffe978");
  const gold = ramp("#f5b626", 0.56, 0.62);
  const shine = flat("#fffad4");
  const ringCol = hx("#ffe675"), ringDk = hx("#c27b18");

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 0, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, pat, id: curG, h: curH });
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    const x = (ox - p.cx) / p.rx, y = (oy - p.cy) / p.ry, z = -p.cz / p.rz;
    const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hx0 = ox + hs; hy0 = oy + hs; hz0 = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  // なめらかな黄金「？」曲線（制御点列を補間した立体球チェーン）
  const qPts = [
    [-10.8, 12.2, 5.4], [-10.0, 16.5, 5.8], [-6.8, 20.4, 6.2], [-1.5, 22.0, 6.4],
    [4.6, 21.5, 6.4], [9.6, 18.6, 6.2], [11.8, 13.8, 6.1], [10.6, 8.6, 5.9],
    [6.6, 4.4, 5.6], [2.4, 1.4, 5.4], [0.4, -2.2, 5.3], [0.2, -5.8, 5.2]
  ];

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    const bob = Math.sin(ph * Math.PI * 2) * 2.6;
    const dotBob = Math.sin((ph - 0.14) * Math.PI * 2) * 2.0;
    const yaw = Math.sin(ph * Math.PI * 2) * 0.24;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const sweepIdx = ph * (qPts.length + 6) - 3;

    // 1. 立体「？」フック本体（わずかに左右へ揺れて厚みを主張）
    curG = 1; curH = 1;
    for (let i = 0; i < qPts.length - 1; i++) {
      const a = qPts[i], b = qPts[i + 1];
      const steps = 2;
      for (let s = 0; s < steps; s++) {
        const u = s / steps;
        const lx = a[0] + (b[0] - a[0]) * u;
        const lz = a[1] + (b[1] - a[1]) * u;
        const rr = a[2] + (b[2] - a[2]) * u;
        const wx = lx * cy;
        const wy = -lx * sy;
        const isShine = Math.abs((i + u) - sweepIdx) < 1.3;
        ell(wx, wy, lz + bob, rr, rr * 0.88, rr, isShine ? shine : gold);
      }
    }
    const last = qPts[qPts.length - 1];
    ell(last[0] * cy, -last[0] * sy, last[1] + bob, last[2], last[2] * 0.88, last[2], gold);

    // 2. 下でゆったり弾む黄金の丸ドット
    curG = 2; curH = 1;
    ell(0, 0, -16.2 + dotBob, 5.8, 5.2, 5.6, gold);

    // きらめき星
    const tw1 = t % 16;
    if (tw1 < 7) sparks.push([56, 20 - Math.round(bob * 0.5), [0, 1, 2, 3, 2, 1, 0][tw1], GOLD_GL]);
    const tw2 = (t + 8) % 16;
    if (tw2 < 7) sparks.push([22, 38 + Math.round(bob * 0.4), [0, 1, 2, 3, 2, 1, 0][tw2], WHITE]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.cx - p.cy), by = OY + (p.cx + p.cy) * 0.5 - p.cz;
      const rx = p.r * 1.45 + 2, ry = p.r * 1.3 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.9;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy0 = y + 0.5 - OY;
          const X0 = sy0 + sx * 0.5, Y0 = sy0 - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 5)) { c = lin[j]; break; }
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
    // 足元の黄金光輪リング（脈動）
    const rRing = 14.0 + Math.sin(ph * Math.PI * 2) * 2.2;
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const wx = Math.cos(a) * rRing, wy = Math.sin(a) * rRing, wz = -22.5;
      const sx = Math.round(OX + (wx - wy));
      const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
      if (sx >= 2 && sx < size - 2 && sy >= 2 && sy < size - 2) {
        const i = sy * size + sx;
        if (!col[i] || wx + wy + wz > dep[i]) put(sx, sy, Math.sin(a - ph * Math.PI * 2) > 0.2 ? ringCol : ringDk);
      }
    }
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= rad; k++) {
        const cc = k === rad ? sc : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return gui_quest_question_iso;
}
]);
