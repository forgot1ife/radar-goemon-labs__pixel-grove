window.pixelBatch("8911-iso",[
function(){
const gui_boss_skull_iso = (() => {
  // 強敵ボスマーク　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [30, 14, 48], L = [255, 250, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1c1028"), WHITE = hx("#fffdf8"), MAG = hx("#d966ff");
  const bone = ramp("#eee7f2", 0.50, 0.55);
  const horn = ramp("#c2a88c", 0.54, 0.48);
  const gold = ramp("#f0aa26", 0.52, 0.62);
  const aura = ramp("#6e24a8", 0.52, 0.46);
  const auraHi = ramp("#a13ce0", 0.40, 0.55);
  const socket = flat("#1e1226");
  const eyeDim = flat("#d9243c");
  const eyeHot = flat("#ff5c6f");
  const eyeCore = flat("#fff0eb");
  const gemRed = flat("#ff365e");
  const gemPur = flat("#cf5eff");

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 0, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, pat, id: curG, h: curH });
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat) {
    prims.push({ k: 1, cx, cy, cz: (z0 + z1) * 0.5, z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, id: curG, h: curH });
  }
  function box(x0, x1, y0, y1, z0, z1, mat) {
    prims.push({ k: 2, x0, x1, y0, y1, z0, z1, cx: (x0 + x1) * 0.5, cy: (y0 + y1) * 0.5, cz: (z0 + z1) * 0.5, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5, mat, id: curG, h: curH });
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    if (p.k === 0) {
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
    if (p.k === 1) {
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
    if (p.k === 2) {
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
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    const bob = Math.sin(ph * Math.PI * 2) * 1.4;
    const eyePulse = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);

    // 1. 背後にゆらめく紫オーラの炎雲（王冠の棘を避けて左右外側に配置）
    curG = 1; curH = 1;
    const flameOff = (k) => Math.sin(ph * Math.PI * 2 + k * 1.4) * 2.0;
    ell(0, -10.5, -2.5 + bob * 0.4, 21.0, 9.0, 18.0, aura);
    ell(-17.2, -7.8, 3.0 + flameOff(0), 7.8, 6.2, 11.5, auraHi);
    ell(17.2, -7.8, 3.0 + flameOff(2), 7.8, 6.2, 11.5, auraHi);
    ell(-16.5, -9.2, 12.0 + flameOff(1), 4.8, 4.6, 7.6, aura);
    ell(16.5, -9.2, 12.0 + flameOff(3), 4.8, 4.6, 7.6, aura);
    ell(0, -9.2, -17.0 - flameOff(0) * 0.5, 13.0, 6.0, 6.5, auraHi);

    // 2. 白い立体ドクロ本体（丸い頭蓋＋張った頬骨＋上顎と歯）
    curG = 2; curH = 1;
    ell(0, 1.5, 2.2 + bob, 13.5, 11.8, 12.6, bone);
    // 頬骨の張り出し
    ell(-8.8, 5.0, -3.5 + bob, 5.8, 6.2, 5.2, bone);
    ell(8.8, 5.0, -3.5 + bob, 5.8, 6.2, 5.2, bone);
    // 顎ライン（白い歯の並び）
    box(-7.2, 7.2, 4.2, 10.6, -12.6 + bob, -6.5 + bob, bone);
    curG = 3; curH = 0;
    for (const tx of [-5.2, -1.8, 1.8, 5.2]) {
      box(tx - 1.3, tx + 1.3, 9.2, 11.5, -13.0 + bob, -8.5 + bob, bone);
    }

    // 3. 暗い眼窩と鼻腔＋怪しく光る赤い瞳
    curG = 4; curH = 1;
    ell(-5.4, 11.6, 1.6 + bob, 4.0, 2.4, 4.4, socket);
    ell(5.4, 11.6, 1.6 + bob, 4.0, 2.4, 4.4, socket);
    ell(0, 12.2, -4.4 + bob, 2.1, 2.0, 2.8, socket);
    curG = 5; curH = 0;
    const em = eyePulse > 0.65 ? eyeCore : (eyePulse > 0.25 ? eyeHot : eyeDim);
    ell(-5.2, 13.6, 1.2 + bob, 1.7 + eyePulse * 0.4, 1.0, 1.7 + eyePulse * 0.4, em);
    ell(5.2, 13.6, 1.2 + bob, 1.7 + eyePulse * 0.4, 1.0, 1.7 + eyePulse * 0.4, em);

    // 4. 両脇へ大きく反り上がる2本の角（左右対称のシルエット）
    curG = 6; curH = 1;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        const hx = s * (12.8 + u * 8.4);
        const hy = 2.6 - u * 1.2;
        const hz = 10.2 + bob + u * 12.6 + u * u * 1.8;
        const rr = 3.8 * (1 - u * 0.66);
        ell(hx, hy, hz, rr, rr, rr * 1.2, horn);
      }
    }

    // 5. 豪華な金の王冠（土台バンド＋鋭い5本棘＋宝石）
    curG = 7; curH = 1;
    cylZ(0, 1.5, 11.2 + bob, 16.5 + bob, 10.6, 11.6, gold);
    for (let i = 0; i < 5; i++) {
      const a = -0.80 + i * 0.80;
      const px0 = Math.sin(a) * 10.2;
      const py0 = 1.5 + Math.cos(a) * 10.2;
      cylZ(px0, py0, 16.0 + bob, 24.4 + bob + (i === 2 ? 2.6 : 0), 3.1, 0.7, gold);
    }
    // 正面の王冠宝石
    curG = 8; curH = 0;
    ell(0, 12.6, 13.8 + bob, 2.0, 1.4, 2.0, eyePulse > 0.5 ? gemRed : gemPur);
    ell(-6.8, 10.4, 13.6 + bob, 1.5, 1.2, 1.5, gemPur);
    ell(6.8, 10.4, 13.6 + bob, 1.5, 1.2, 1.5, gemPur);

    // 昇る紫の火の粉
    for (let k = 0; k < 3; k++) {
      const u = (ph + k * 0.33) % 1;
      sparks.push([21 + k * 19 + Math.round(Math.sin(u * Math.PI * 2 + k) * 3), 52 - Math.round(u * 26), u < 0.6 ? 1 : 0, MAG]);
    }
    if ((t % 18) < 5) sparks.push([38, 16, 1, WHITE]);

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
    for (const [sx, sy, rad, sc] of sparks) {
      if (rad <= 0) continue;
      put(sx, sy, sc);
      put(sx - 1, sy, sc); put(sx + 1, sy, sc); put(sx, sy - 1, sc); put(sx, sy + 1, sc);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_boss_skull_iso;
},
function(){
const gui_treasure_radar_iso = (() => {
  // 宝の地図印　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, l = lt === undefined ? 0.54 : lt;
    const D = [58, 30, 32], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#2b181f"), WHITE = hx("#fffdf6"), GOLD_GL = hx("#ffe978");
  const wood = ramp("#9a5c32", 0.56, 0.44);
  const brass = ramp("#ebae34", 0.48, 0.62);
  const paper = ramp("#efd29e", 0.44, 0.46);
  const paperEdge = ramp("#c89e64", 0.48, 0.36);
  const sea = ramp("#4a96d4", 0.46, 0.48);
  const grass = ramp("#6ca84c", 0.46, 0.42);
  const trail = flat("#9e3e28");
  const trailLit = flat("#ff5d47");
  const markX = ramp("#e02b3a", 0.50, 0.62);
  const markXHot = flat("#ff6970");
  const radarRing = flat("#ffd954");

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
  function scrollSheet(ph) {
    prims.push({ k: 2, cx: 0, cy: 1.0, cz: 0, ph, r: 28, id: curG, h: curH });
  }
  function bar(ax, ay, az, bx, by, bz, r0, r1, mat) {
    prims.push({ k: 3, cx: (ax + bx) * 0.5, cy: (ay + by) * 0.5, cz: (az + bz) * 0.5, ax, ay, az, bx, by, bz, r0, r1, r: Math.hypot(bx - ax, by - ay, bz - az) * 0.5 + Math.max(r0, r1), mat, id: curG, h: curH });
  }

  function mapY(x, z, ph) {
    return 1.2 + Math.sin(z * 0.16 - ph * Math.PI * 2) * 1.45;
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    if (p.k === 0) {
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
      let s = 2.0 - oy;
      for (let k = 0; k < 3; k++) {
        s += (mapY(ox + s, s, p.ph) + 1.2 - (oy + s)) * 0.85;
      }
      const x = ox + s, y = oy + s, z = s;
      const notch = (Math.abs(x) > 15.8 && Math.abs(z - 1.5) < 3.0);
      if (Math.abs(x) > 17.5 || Math.abs(z) > 16.5 || notch) return false;
      const dYdZ = Math.cos(z * 0.16 - p.ph * Math.PI * 2) * 0.16 * 1.45;
      const nl = Math.hypot(1, -dYdZ) || 1;
      hs = s; hx0 = x; hy0 = y; hz0 = z;
      hnx = 0; hny = 1 / nl; hnz = -dYdZ / nl;
      return true;
    }
    if (p.k === 3) {
      const dx = p.bx - p.ax, dy = p.by - p.ay, dz = p.bz - p.az;
      const l2 = dx * dx + dy * dy + dz * dz || 1;
      const midS = ((p.ay + p.by) * 0.5 - oy);
      let s = midS + Math.max(p.r0, p.r1) + 1.5;
      const minS = midS - Math.max(p.r0, p.r1) - 1.5;
      for (let k = 0; k < 10; k++) {
        const x = ox + s, y = oy + s, z = s;
        const u = Math.max(0, Math.min(1, ((x - p.ax) * dx + (y - p.ay) * dy + (z - p.az) * dz) / l2));
        const rx = x - (p.ax + dx * u), ry = y - (p.ay + dy * u), rz = z - (p.az + dz * u);
        const rr = p.r0 + (p.r1 - p.r0) * u;
        const dist = Math.hypot(rx, ry, rz);
        const d = dist - rr;
        if (d < 0.15) {
          hs = s; hx0 = x; hy0 = y; hz0 = z;
          const il = dist || 1; hnx = rx / il; hny = ry / il; hnz = rz / il;
          return true;
        }
        s -= Math.max(0.45, d * 0.9);
        if (s < minS) return false;
      }
      return false;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const trailDots = [[-11.5, -10.5], [-7.5, -7.2], [-3.2, -5.0], [-1.0, -0.8], [1.8, 3.0]];

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    const bob = Math.sin(ph * Math.PI * 2) * 1.1;
    const pulse = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
    const radarR = 3.5 + ((ph * 2) % 1) * 11.5;
    const activeDot = Math.floor(((ph * 2) % 1) * trailDots.length);

    // 1. 上下の巻物ローラー（羊皮紙ロール＋木軸＋金キャップ）
    curG = 1; curH = 1;
    cylX(-18.5, 18.5, 0.8, 17.5 + bob, 3.6, paperEdge);
    cylX(-21.2, 21.2, 0.8, 17.5 + bob, 2.2, wood);
    ell(-21.8, 0.8, 17.5 + bob, 2.5, 2.8, 2.8, brass);
    ell(21.8, 0.8, 17.5 + bob, 2.5, 2.8, 2.8, brass);

    curG = 2; curH = 1;
    cylX(-18.5, 18.5, 1.4, -17.5 + bob, 3.6, paperEdge);
    cylX(-21.2, 21.2, 1.4, -17.5 + bob, 2.2, wood);
    ell(-21.8, 1.4, -17.5 + bob, 2.5, 2.8, 2.8, brass);
    ell(21.8, 1.4, -17.5 + bob, 2.5, 2.8, 2.8, brass);

    // 2. 波打つ羊皮紙マップ本体
    curG = 3; curH = 1;
    scrollSheet(ph);

    // 3. 浮き上がった立体赤い「×」マーク（脈動して光る）
    const xc = 5.4, zc = 5.4 + bob;
    const xs = 5.0 + pulse * 1.1;
    const xy = mapY(xc, zc, ph) + 3.0;
    curG = 4; curH = 1;
    const xm = pulse > 0.72 ? markXHot : markX;
    bar(xc - xs, xy, zc - xs, xc + xs, xy, zc + xs, 2.0, 2.0, xm);
    bar(xc - xs, xy, zc + xs, xc + xs, xy, zc - xs, 2.0, 2.0, xm);

    const tw = t % 18;
    if (tw < 6) sparks.push([46, 31, [0, 1, 2, 3, 2, 1][tw], WHITE]);
    if (((t + 9) % 18) < 5) sparks.push([38, 42, [0, 1, 2, 1, 0][(t + 9) % 18], GOLD_GL]);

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
          let r = p.mat;
          if (p.k === 2) {
            const x = hx0, z = hz0 - bob;
            // 地図表面の海・島・点線ルート・レーダー波紋
            const dRadar = Math.hypot(x - xc, z - (zc - bob));
            if (Math.abs(dRadar - radarR) < 0.9 && radarR < 13.0) r = radarRing;
            else if (trailDots.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 1.45)) {
              const hitIdx = trailDots.findIndex(([tx, tz]) => Math.hypot(x - tx, z - tz) < 1.45);
              r = hitIdx === activeDot ? trailLit : trail;
            } else if (x > 6.5 && z < -6.5) r = sea;
            else if (x < -8.0 && z > 6.5) r = sea;
            else if (Math.hypot(x + 9.0, z + 8.5) < 4.8) r = grass;
            else if (Math.hypot(x - 10.0, z - 8.5) < 3.6) r = grass;
            else if (Math.abs(x) > 15.0 || Math.abs(z) > 14.2) r = paperEdge;
            else r = paper;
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
return gui_treasure_radar_iso;
},
function(){
const gui_exp_orb_iso = (() => {
  // 経験値オーブ　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.68 : lt;
    const D = [14, 48, 36], L = [246, 255, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#162c22"), WHITE = hx("#fffff4"), LIME = hx("#d6ff75");
  const orb = ramp("#66e042", 0.54, 0.72);
  const tail = ramp("#289c46", 0.54, 0.52);
  const tailTip = ramp("#1d733e", 0.52, 0.36);
  const core = flat("#f2ffc9");
  const shine = flat("#ffffff");
  const mote = flat("#d8ff80");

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

  function render(t) {
    prims = []; sparks = [];
    const ph = t / N;
    const bob = Math.sin(ph * Math.PI * 2) * 2.0;
    const pulse = Math.sin(ph * Math.PI * 4) * 1.1;

    // 1. ゆらめく緑の光の尾（左下から右上オーブへ向けて滑らかに太る）
    curG = 1; curH = 1;
    const ox0 = 8.2, oz0 = 8.0 + bob;
    for (let i = 0; i < 12; i++) {
      const u = i / 11;
      const wave = Math.sin(u * 4.2 - ph * Math.PI * 2) * (1 - u) * 3.0;
      const wx = -20.5 + u * (ox0 + 20.5);
      const wy = 4.0 - u * 4.0 + wave * 0.45;
      const wz = -14.5 + u * (oz0 + 14.5) + wave * 0.7;
      const rr = 2.6 + Math.pow(u, 0.72) * 9.6;
      ell(wx, wy, wz, rr, rr * 0.85, rr, u < 0.35 ? tailTip : (u < 0.72 ? tail : orb));
    }

    // 2. 透き通る黄緑のメインオーブ（ぷるんと脈打つ＋輝く核＋ツヤ）
    curG = 2; curH = 1;
    const rOrb = 15.2 + pulse * 0.85;
    ell(ox0, 0.5, oz0, rOrb, rOrb * 0.96, rOrb - pulse * 0.3, orb, (x, y, z) => {
      const uView = (x - ox0) - (y - 0.5);
      const dFront = (x - ox0) + (y - 0.5);
      const dCore = Math.hypot(uView * 0.55 + 3.2, z - (oz0 + 3.4));
      if (dFront > 6.0 && dCore < 2.8 + pulse * 0.3) return shine;
      if (dFront > 3.5 && dCore < 6.2 + pulse * 0.4) return core;
      if (dFront > 4.0 && z < oz0 - 8.5 && Math.abs(uView) < 9.0) return core;
      return orb;
    });

    // 3. オーブの周りを巡る光粒（奥・手前を奥行判定）
    for (let k = 0; k < 4; k++) {
      const a = ph * Math.PI * 2 + k * (Math.PI * 0.5);
      const mx = ox0 + Math.cos(a) * 20.0;
      const my = 0.5 + Math.sin(a) * 16.0;
      const mz = oz0 + Math.sin(a * 1.0) * 8.5 - 1.0;
      curG = 3 + k; curH = 0;
      ell(mx, my, mz, 2.5, 2.5, 2.5, mote);
    }

    // 尾の近くの小さな煌めき
    const tw1 = t % 16;
    if (tw1 < 7) sparks.push([22, 54, [0, 1, 2, 3, 2, 1, 0][tw1], LIME]);
    const tw2 = (t + 8) % 16;
    if (tw2 < 6) sparks.push([58, 22, [0, 1, 2, 2, 1, 0][tw2], WHITE]);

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
return gui_exp_orb_iso;
},
function(){
const gui_level_star_iso = (() => {
  // ランク星メダル　12fps・48コマ（2:1アイソメトリック立体）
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

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.62 : lt;
    const D = [48, 18, 32], L = [255, 252, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#281422"), WHITE = hx("#fffdf4"), GOLD_GL = hx("#ffe97a");
  const gold = ramp("#f4b62b", 0.54, 0.62);
  const goldHi = ramp("#ffe169", 0.40, 0.68);
  const crimson = ramp("#cf293b", 0.54, 0.46);
  const shine = flat("#fffad6");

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
  function box(x0, x1, y0, y1, z0, z1, mat) {
    prims.push({ k: 1, x0, x1, y0, y1, z0, z1, cx: (x0 + x1) * 0.5, cy: (y0 + y1) * 0.5, cz: (z0 + z1) * 0.5, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5, mat, id: curG, h: curH });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, id: curG, h: curH });
  }
  function tri3D(a, b, c, mat, pat) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nx = ab[1] * ac[2] - ab[2] * ac[1];
    let ny = ab[2] * ac[0] - ab[0] * ac[2];
    let nz = ab[0] * ac[1] - ab[1] * ac[0];
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    // 両面の正しい表向き判定は呼び出し側で制御し、ここでは常に視線向きへ揃える
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, cz = (a[2] + b[2] + c[2]) / 3;
    const r = Math.max(Math.hypot(a[0] - cx, a[1] - cy, a[2] - cz), Math.hypot(b[0] - cx, b[1] - cy, b[2] - cz), Math.hypot(c[0] - cx, c[1] - cy, c[2] - cz));
    prims.push({ k: 3, a, b, c, nx, ny, nz, cx, cy, cz, r, mat, pat, id: curG, h: curH });
  }

  function addSolidStar5(cx, cy, cz, R, rIn, depth, tilt, mat, pat) {
    const ptsF = [], ptsB = [];
    for (let i = 0; i < 10; i++) {
      const ang = Math.PI * 0.5 + i * Math.PI / 5 + tilt;
      const rr = i % 2 === 0 ? R : rIn;
      const px0 = cx + Math.cos(ang) * rr;
      const pz0 = cz + Math.sin(ang) * rr;
      ptsF.push([px0, cy + 1.8, pz0]);
      ptsB.push([px0, cy - 3.6, pz0]);
    }
    const apexF = [cx, cy + depth + 1.8, cz];
    for (let i = 0; i < 10; i++) {
      const p1 = ptsF[i], p2 = ptsF[(i + 1) % 10];
      const b1 = ptsB[i], b2 = ptsB[(i + 1) % 10];
      tri3D(apexF, p1, p2, mat, pat);
      tri3D(p1, b1, b2, goldHi);
      tri3D(p1, b2, p2, goldHi);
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
    prims = []; sparks = [];
    const ph = t / N;
    const tilt = Math.sin(ph * Math.PI * 2) * 0.14;
    const sweep = -26 + ph * 56;

    // 1. 赤と金のV字リボンストラップ（2本）
    curG = 1; curH = 1;
    const leftRib = [[-4.8, 9.0], [1.8, 9.0], [-7.5, 23.0], [-14.8, 21.8]];
    const rightRib = [[-1.8, 9.0], [4.8, 9.0], [14.8, 21.8], [7.5, 23.0]];
    polyY(leftRib, -2.8, 1.8, -6.5, 16.0, 12.0, crimson, (x, y, z) => {
      // 外縁に沿う金のライン
      const mid = -3.0 - (z - 9.0) * 0.65;
      return Math.abs(x - mid) > 2.3 ? goldHi : crimson;
    });
    curG = 2; curH = 1;
    polyY(rightRib, -2.8, 1.8, 6.5, 16.0, 12.0, crimson, (x, y, z) => {
      const mid = 3.0 + (z - 9.0) * 0.65;
      return Math.abs(x - mid) > 2.3 ? goldHi : crimson;
    });

    // 2. 金の留め具バー＋接続リング
    curG = 3; curH = 1;
    box(-7.5, 7.5, -2.6, 2.6, 7.2, 10.6, gold);
    ell(0, 0.2, 5.6, 2.6, 2.2, 2.6, goldHi);

    // 3. わずかに傾いて光る立体黄金の五芒星メダル
    curG = 4; curH = 1;
    addSolidStar5(0, 0.0, -7.2, 17.5, 7.6, 5.6, tilt, gold, (x, y, z) => {
      const d = (x + z * 0.8) - sweep;
      if (d > -2.0 && d < 1.8) return shine;
      return gold;
    });

    const tw1 = t % 16;
    if (tw1 < 7) sparks.push([54, 42, [0, 1, 2, 3, 2, 1, 0][tw1], WHITE]);
    const tw2 = (t + 8) % 16;
    if (tw2 < 6) sparks.push([24, 54, [0, 1, 2, 2, 1, 0][tw2], GOLD_GL]);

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
return gui_level_star_iso;
},
function(){
const gui_hp_heart_full_iso = (() => {
  // 満タンハート　12fps・28コマ（2:1アイソメトリック立体）
  const size = 80, N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.62 : lt;
    const D = [62, 14, 34], L = [255, 224, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }

  const OUT = hx("#2e111e"), WHITE = hx("#fff9fa"), PINK = hx("#ff99b6");
  const heart = ramp("#e82c44", 0.56, 0.60);
  const gloss = hx("#fff0f3");

  const LX = -0.28, LY = 0.58, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  // 2つの丸い山と滑らかな下先端の2Dハート距離場（内側は負）
  function heart2D(u, v) {
    const ax = Math.abs(u);
    if (ax + v > 1.0) {
      return Math.hypot(ax - 0.25, v - 0.75) - 0.35355339;
    }
    const q = Math.max(0, 0.5 * (ax + v));
    const dTop = Math.hypot(ax, v - 1.0);
    const dSide = Math.hypot(ax - q, v - q);
    return Math.min(dTop, dSide) * (ax - v >= 0 ? 1 : -1);
  }

  // ぷっくり丸みのある3D厚み付きハート立体距離
  function heartSDF(x, y, z, sc) {
    const u = x / sc;
    const v = z / sc + 0.56;
    const d2 = heart2D(u, v);
    const ay = Math.abs(y / sc);
    if (d2 >= 0) return Math.hypot(d2, ay) * sc;
    const bulge = Math.sqrt(Math.max(0, Math.min(1, -d2 / 0.33))) * 0.34;
    return (ay - bulge) * sc;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    const ph = t / N;
    const beat1 = Math.max(0, Math.sin(ph * Math.PI * 2 * 2));
    const beat = (ph < 0.5 ? Math.pow(beat1, 4) * 0.11 : (ph < 0.85 ? Math.pow(Math.max(0, Math.sin((ph - 0.5) * Math.PI * 4)), 3) * 0.08 : 0));
    const sc = 41.0 * (1 + beat);
    const bob = Math.sin(ph * Math.PI * 2) * 0.8;

    col.fill(0); buf.fill(0);
    for (let y = 8; y < size - 8; y++) {
      for (let x = 8; x < size - 8; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let s = 20.0 - Y0;
        const sMin = -20.0 - Y0;
        let hit = false, hx0 = 0, hy0 = 0, hz0 = 0;
        for (let k = 0; k < 20; k++) {
          const px0 = X0 + s, py0 = Y0 + s, pz0 = s - bob;
          const d = heartSDF(px0, py0, pz0, sc);
          if (d < 0.16) { hit = true; hx0 = px0; hy0 = py0; hz0 = pz0; break; }
          s -= Math.max(0.55, d * 0.82);
          if (s < sMin) break;
        }
        if (!hit) continue;
        const e = 0.35;
        const gx = heartSDF(hx0 + e, hy0, hz0, sc) - heartSDF(hx0 - e, hy0, hz0, sc);
        const gy = heartSDF(hx0, hy0 + e, hz0, sc) - heartSDF(hx0, hy0 - e, hz0, sc);
        const gz = heartSDF(hx0, hy0, hz0 + e, sc) - heartSDF(hx0, hy0, hz0 - e, sc);
        const gl = Math.hypot(gx, gy, gz) || 1;
        const nl = ((gx * LX + gy * LY + gz * LZ) / gl) / LL;
        let c = heart[shade(nl)];
        // 左上ロブの艶やかな2点ハイライト
        const uView = hx0 - hy0;
        const dGl1 = Math.hypot((uView + 14.0) / sc, (hz0 - 11.0) / sc);
        const dGl2 = Math.hypot((uView + 20.0) / sc, (hz0 - 4.0) / sc);
        if (hx0 + hy0 > 4.0 && (dGl1 < 0.085 + beat * 0.10 || dGl2 < 0.045)) c = gloss;
        else if (hx0 + hy0 > 4.0 && dGl1 < 0.125 + beat * 0.08) c = WHITE;
        col[y * size + x] = c;
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    if (beat > 0.04) {
      const sp = beat > 0.08 ? 3 : 2;
      for (const [sx, sy] of [[20, 17], [60, 26]]) {
        put(sx, sy, WHITE);
        for (let k = 1; k <= sp; k++) {
          const cc = k === sp ? PINK : WHITE;
          put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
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
return gui_hp_heart_full_iso;
},
function(){
const gui_mp_mana_drop_iso = (() => {
  // 魔力しずく　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.58 : dk, l = lt === undefined ? 0.66 : lt;
    const D = [16, 22, 70], L = [228, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }

  const OUT = hx("#18183a"), WHITE = hx("#ffffff"), AQUA = hx("#8eeeff"), CORE = hx("#cffcff");
  const drop = ramp("#2496f5", 0.58, 0.66);

  const LX = -0.28, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  // すっきり背の高い回転体のしずく形状（丸い底＋優雅に細まる先端）
  function dropRad(z) {
    const zMin = -27.5, zMax = 38.5;
    if (z <= zMin || z >= zMax) return 0;
    const u = (z - zMin) / (zMax - zMin);
    return 26.5 * Math.sin(Math.pow(u, 0.54) * Math.PI) * Math.pow(1 - u, 0.40);
  }
  function dropSDF(x, y, z) {
    const r = Math.hypot(x, y);
    if (z < -27.5) return Math.hypot(r, -27.5 - z);
    if (z > 38.5) return Math.hypot(r, z - 38.5);
    return r - dropRad(z);
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    const ph = t / N;
    const bob = Math.sin(ph * Math.PI * 2) * 2.0;
    const innerZ = -13.0 + Math.sin(ph * Math.PI * 2) * 7.5;

    col.fill(0); buf.fill(0);
    for (let y = 2; y < size - 2; y++) {
      for (let x = 8; x < size - 8; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - (OY + 5);
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let s = 40.0 + bob;
        const sMin = -29.0 + bob;
        let hit = false, hx0 = 0, hy0 = 0, hz0 = 0;
        for (let k = 0; k < 24; k++) {
          const px0 = X0 + s, py0 = Y0 + s, pz0 = s - bob;
          const d = dropSDF(px0, py0, pz0);
          if (d < 0.14) { hit = true; hx0 = px0; hy0 = py0; hz0 = pz0; break; }
          s -= Math.max(0.55, d * 0.8);
          if (s < sMin) break;
        }
        if (!hit) continue;
        const e = 0.35;
        const gx = dropSDF(hx0 + e, hy0, hz0) - dropSDF(hx0 - e, hy0, hz0);
        const gy = dropSDF(hx0, hy0 + e, hz0) - dropSDF(hx0, hy0 - e, hz0);
        const gz = dropSDF(hx0, hy0, hz0 + e) - dropSDF(hx0, hy0, hz0 - e);
        const gl = Math.hypot(gx, gy, gz) || 1;
        const nl = ((gx * LX + gy * LY + gz * LZ) / gl) / LL;
        let c = drop[shade(nl)];
        // 正面左のつややかな白ハイライト帯と内部の揺らぐ魔力コア
        const uView = hx0 - hy0;
        const dFront = hx0 + hy0;
        const dCore = Math.hypot(uView * 0.55 + 1.5, hz0 - innerZ);
        if (dFront > -3.0 && dCore < 5.6 && hz0 < 12.0) c = AQUA;
        if (dFront > -6.0 && uView < -3.0 && uView > -15.5 && hz0 > -15.0 && hz0 < 11.0 && Math.abs(uView + 9.2 - hz0 * 0.18) < 2.2) {
          c = WHITE;
        }
        if (hz0 < -15.0 && dFront > -1.0 && Math.abs(uView) < 9.0) c = CORE;
        col[y * size + x] = c;
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    const tw1 = t % 16;
    if (tw1 < 7) {
      const sp = [0, 1, 2, 3, 2, 1, 0][tw1];
      const sx = 54, sy = 25 - Math.round(bob * 0.5);
      put(sx, sy, WHITE);
      for (let k = 1; k <= sp; k++) {
        const cc = k === sp ? AQUA : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    const tw2 = (t + 8) % 16;
    if (tw2 < 6) {
      const sp = [0, 1, 2, 2, 1, 0][tw2];
      const sx = 24, sy = 50 + Math.round(bob * 0.4);
      put(sx, sy, WHITE);
      for (let k = 1; k <= sp; k++) {
        const cc = k === sp ? AQUA : WHITE;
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
return gui_mp_mana_drop_iso;
},
function(){
const fx_sparkle_gold_iso = (() => {
  // 金のきらめき　12fps・36コマ（2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.72 : lt;
    const D = [68, 34, 18], L = [255, 255, 236];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, l * 0.52), mix(b, L, l)].map(pack);
  }

  const OUT = hx("#341c18"), WHITE = hx("#fffef4"), GOLD_GL = hx("#ffe978");
  const gold = ramp("#ffd240", 0.54, 0.72);
  const goldBright = ramp("#fff096", 0.36, 0.80);

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let prims = [], dots = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0;

  function tri3D(a, b, c, mat) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nx = ab[1] * ac[2] - ab[2] * ac[1];
    let ny = ab[2] * ac[0] - ab[0] * ac[2];
    let nz = ab[0] * ac[1] - ab[1] * ac[0];
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, cz = (a[2] + b[2] + c[2]) / 3;
    const r = Math.max(Math.hypot(a[0] - cx, a[1] - cy, a[2] - cz), Math.hypot(b[0] - cx, b[1] - cy, b[2] - cz), Math.hypot(c[0] - cx, c[1] - cy, c[2] - cz));
    prims.push({ a, b, c, nx, ny, nz, cx, cy, cz, r, mat, id: curG, h: curH });
  }

  function addStar4Facet(cx, cy, cz, R, rIn, peak, mat) {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * 0.5 + i * Math.PI * 0.25;
      const rr = i % 2 === 0 ? R : rIn;
      pts.push([cx + Math.cos(a) * rr, cy, cz + Math.sin(a) * rr]);
    }
    const apexF = [cx, cy + peak, cz];
    for (let i = 0; i < 8; i++) {
      tri3D(apexF, pts[i], pts[(i + 1) % 8], mat);
    }
  }

  function hit(p, X0, Y0) {
    const den = p.nx + p.ny + p.nz;
    if (Math.abs(den) < 1e-6) return false;
    const dP = p.nx * p.a[0] + p.ny * p.a[1] + p.nz * p.a[2];
    const s = (dP - (p.nx * X0 + p.ny * Y0)) / den;
    const px0 = X0 + s, py0 = Y0 + s, pz0 = s;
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
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; dots = [];
    const ph = t / N;
    const sC = 17.5 + Math.sin(ph * Math.PI * 2) * 3.0;
    const pA = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
    const pB = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + Math.PI);

    // 1. 中央の大きな立体黄金四芒星
    curG = 1; curH = 1;
    addStar4Facet(0, 0, -1.0, sC, sC * 0.28, 6.2, sC > 18.8 ? goldBright : gold);

    // 2. 四方に交互へ大小きらめく4つの子星
    curG = 2; curH = 1;
    addStar4Facet(18.0, 2.0, 15.5, 6.8 + pA * 3.8, 2.1 + pA * 0.8, 3.6, pA > 0.65 ? goldBright : gold);
    curG = 3; curH = 1;
    addStar4Facet(-18.5, -1.0, 12.0, 6.2 + pB * 3.6, 1.9 + pB * 0.8, 3.4, pB > 0.65 ? goldBright : gold);
    curG = 4; curH = 1;
    addStar4Facet(16.5, 1.5, -14.5, 5.8 + pB * 3.5, 1.9 + pB * 0.8, 3.2, pB > 0.65 ? goldBright : gold);
    curG = 5; curH = 1;
    addStar4Facet(-16.0, 2.0, -16.5, 6.0 + pA * 3.4, 1.9 + pA * 0.8, 3.2, pA > 0.65 ? goldBright : gold);

    // 舞い散る黄金の光粒
    for (let k = 0; k < 6; k++) {
      const a = ph * Math.PI * 2 + k * (Math.PI / 3);
      const rad = 18.0 + Math.sin(ph * Math.PI * 4 + k) * 6.0;
      dots.push([Math.round(OX + Math.cos(a) * rad), Math.round(OY + Math.sin(a) * rad * 0.85), k % 2 === 0 ? WHITE : GOLD_GL]);
    }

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
    for (const [dx, dy, dc] of dots) put(dx, dy, dc);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_sparkle_gold_iso;
},
function(){
const fx_heal_hearts_iso = (() => {
  // 回復ハート波　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), dep = new Float32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, l = lt === undefined ? 0.65 : lt;
    const D = [72, 18, 44], L = [255, 236, 242];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }

  const OUT = hx("#361224"), WHITE = hx("#ffffff"), PGL = hx("#ffd6e6");
  const rose = ramp("#ff5e8c", 0.52, 0.64);
  const coral = ramp("#ff85a8", 0.48, 0.66);
  const ruby = ramp("#e83360", 0.54, 0.60);

  const LX = -0.28, LY = 0.58, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  function heart2D(u, v) {
    const ax = Math.abs(u);
    if (ax + v > 1.0) return Math.hypot(ax - 0.25, v - 0.75) - 0.35355339;
    const q = Math.max(0, 0.5 * (ax + v));
    return Math.min(Math.hypot(ax, v - 1.0), Math.hypot(ax - q, v - q)) * (ax - v >= 0 ? 1 : -1);
  }
  function hSDF(x, y, z, cx, cy, cz, sc) {
    const u = (x - cx) / sc, v = (z - cz) / sc + 0.55;
    const d2 = heart2D(u, v);
    const ay = Math.abs((y - cy) / sc);
    if (d2 >= 0) return Math.hypot(d2, ay) * sc;
    return (ay - Math.sqrt(Math.max(0, Math.min(1, -d2 / 0.33))) * 0.36) * sc;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    const ph = t / N;
    const hearts = [
      { cx: -11.5, cy: 1.5, cz: 7.5 + Math.sin(ph * Math.PI * 2) * 3.2, sc: 17.5 + Math.sin(ph * Math.PI * 4) * 1.4, mat: rose },
      { cx: 12.5, cy: 3.0, cz: -5.5 + Math.sin(ph * Math.PI * 2 + 1.8) * 3.0, sc: 18.0 + Math.sin(ph * Math.PI * 4 + 1.2) * 1.4, mat: ruby },
      { cx: 5.5, cy: -1.5, cz: 15.5 + Math.sin(ph * Math.PI * 2 + 3.4) * 2.5, sc: 13.0 + Math.cos(ph * Math.PI * 2) * 1.2, mat: coral },
      { cx: -7.5, cy: 2.0, cz: -14.5 + Math.sin(ph * Math.PI * 2 + 4.8) * 2.8, sc: 12.2 + Math.sin(ph * Math.PI * 2 + 2.0) * 1.2, mat: coral }
    ];

    col.fill(0); dep.fill(-1e9); buf.fill(0);
    for (const h of hearts) {
      const bx = OX + (h.cx - h.cy), by = OY + (h.cx + h.cy) * 0.5 - h.cz;
      const rad = h.sc * 0.95 + 2;
      const xa = Math.max(3, Math.floor(bx - rad)), xb = Math.min(size - 4, Math.ceil(bx + rad));
      const ya = Math.max(3, Math.floor(by - rad)), yb = Math.min(size - 4, Math.ceil(by + rad));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let s = h.cy + h.sc * 0.45 - Y0;
          const sMin = h.cy - h.sc * 0.45 - Y0;
          let hit = false, hx0 = 0, hy0 = 0, hz0 = 0;
          for (let k = 0; k < 14; k++) {
            const px0 = X0 + s, py0 = Y0 + s, pz0 = s;
            const d = hSDF(px0, py0, pz0, h.cx, h.cy, h.cz, h.sc);
            if (d < 0.16) { hit = true; hx0 = px0; hy0 = py0; hz0 = pz0; break; }
            s -= Math.max(0.5, d * 0.85);
            if (s < sMin) break;
          }
          if (!hit) continue;
          const dv = X0 + Y0 + 3 * s;
          const i = y * size + x;
          if (dv <= dep[i]) continue;
          const e = 0.3;
          const gx = hSDF(hx0 + e, hy0, hz0, h.cx, h.cy, h.cz, h.sc) - hSDF(hx0 - e, hy0, hz0, h.cx, h.cy, h.cz, h.sc);
          const gy = hSDF(hx0, hy0 + e, hz0, h.cx, h.cy, h.cz, h.sc) - hSDF(hx0, hy0 - e, hz0, h.cx, h.cy, h.cz, h.sc);
          const gz = hSDF(hx0, hy0, hz0 + e, h.cx, h.cy, h.cz, h.sc) - hSDF(hx0, hy0, hz0 - e, h.cx, h.cy, h.cz, h.sc);
          const gl = Math.hypot(gx, gy, gz) || 1;
          let c = h.mat[shade(((gx * LX + gy * LY + gz * LZ) / gl) / LL)];
          if (hy0 - h.cy > 2.0 && Math.hypot((hx0 - h.cx) + h.sc * 0.24, (hz0 - h.cz) - h.sc * 0.26) < h.sc * 0.11) c = WHITE;
          dep[i] = dv; col[i] = c;
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    // 柔らかな白い光粒が昇る
    for (let k = 0; k < 4; k++) {
      const u = (ph + k * 0.25) % 1;
      const sx = 18 + k * 14 + Math.round(Math.sin(u * Math.PI * 2 + k) * 3);
      const sy = 62 - Math.round(u * 46);
      put(sx, sy, WHITE);
      if (k % 2 === 0) { put(sx - 1, sy, PGL); put(sx + 1, sy, PGL); put(sx, sy - 1, PGL); put(sx, sy + 1, PGL); }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_heal_hearts_iso;
},
function(){
const fx_poison_bubbles_iso = (() => {
  // 毒の泡　12fps・48コマ（2:1アイソメトリック立体）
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
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.62 : lt;
    const D = [30, 12, 52], L = [228, 255, 198];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1c0d2b"), WHITE = hx("#f8ffe8"), LIME = hx("#b6ff3b");
  const poolMat = ramp("#5b1f8c", 0.54, 0.42);
  const poolAcid = flat("#8bf02e");
  const bubPur = ramp("#7d2ec4", 0.54, 0.56);
  const bubCore = ramp("#96eb36", 0.42, 0.65);
  const gloss = flat("#f2d6ff");

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], bursts = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx0 = 0, hy0 = 0, hz0 = 0;

  function cylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 0, cx, cy, cz: (z0 + z1) * 0.5, z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: curG, h: curH });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 1, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, pat, id: curG, h: curH });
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

  function addBubble(cx, cy, cz, rad, id) {
    curG = id; curH = 1;
    ell(cx, cy, cz, rad, rad, rad * 0.96, bubPur, (x, y, z) => {
      const uView = (x - cx) - (y - cy);
      const dFront = (x - cx) + (y - cy);
      const lz = z - cz;
      if (dFront > rad * 0.35 && Math.hypot(uView * 0.55 + rad * 0.36, lz - rad * 0.36) < rad * 0.24) return gloss;
      if (dFront > 0 && lz < -rad * 0.14 && Math.hypot(uView * 0.5, lz + rad * 0.38) < rad * 0.62) return bubCore;
      return bubPur;
    });
  }

  function render(t) {
    prims = []; bursts = [];
    const ph = t / N;
    const ripple = 5.0 + ((ph * 2) % 1) * 14.0;

    // 1. 怪しい紫と黄緑の毒だまり（アイソメ円盤）
    curG = 1; curH = 1;
    cylZ(0, 0, -16.0, -12.6, 20.5, 19.8, poolMat, (x, y, z) => {
      const rr = Math.hypot(x, y);
      if (z > -12.8 && Math.abs(rr - ripple) < 1.3) return poolAcid;
      if (z > -12.8 && rr < 9.5) return poolAcid;
      return poolMat;
    });

    // 2. 常に存在感たっぷりに昇って膨らむ毒泡たち
    const bob1 = Math.sin(ph * Math.PI * 2) * 3.2;
    const r1 = 10.6 + Math.sin(ph * Math.PI * 4) * 1.4;
    addBubble(-7.5, -1.0, 9.0 + bob1, r1, 2);

    const bob2 = Math.sin(ph * Math.PI * 2 + 2.1) * 3.0;
    const r2 = 9.4 + Math.cos(ph * Math.PI * 4) * 1.2;
    addBubble(9.5, 2.5, 1.5 + bob2, r2, 3);

    const bob3 = Math.sin(ph * Math.PI * 2 + 4.0) * 2.8;
    addBubble(-1.5, 8.0, -4.5 + bob3, 7.6 + Math.sin(ph * Math.PI * 4 + 1.0) * 1.1, 4);

    // 弾け飛ぶ小泡サイクル（2つ）
    for (let k = 0; k < 2; k++) {
      const u = (ph + k * 0.5) % 1;
      const sx = k === 0 ? 11.5 : -13.5;
      const sy = k === 0 ? -4.5 : 5.5;
      const sz = -6.0 + u * 29.0;
      if (u < 0.78) {
        addBubble(sx, sy, sz, 3.2 + Math.sin(u * Math.PI) * 3.0, 5 + k);
      } else {
        // 弾けた瞬間の飛沫リング
        const b = (u - 0.78) / 0.22;
        const bx = Math.round(OX + (sx - sy)), by = Math.round(OY + (sx + sy) * 0.5 - sz);
        bursts.push([bx, by, Math.round(3 + b * 6)]);
      }
    }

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
    for (const [bx, by, rad] of bursts) {
      for (let k = 0; k < 6; k++) {
        const a = k * (Math.PI / 3);
        const px0 = bx + Math.round(Math.cos(a) * rad);
        const py0 = by + Math.round(Math.sin(a) * rad);
        put(px0, py0, k % 2 === 0 ? LIME : WHITE);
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
return fx_poison_bubbles_iso;
},
function(){
const fx_sleep_zzz_iso = (() => {
  // 眠りの泡雲　12fps・48コマ（2:1アイソメトリック立体・文字なし）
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, l = lt === undefined ? 0.68 : lt;
    const D = [44, 58, 108], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }

  const OUT = hx("#222b4d"), WHITE = hx("#ffffff"), GOLD_GL = hx("#ffe982");
  const cloud = ramp("#c2e4ff", 0.44, 0.72);
  const cloudLow = ramp("#94bef0", 0.46, 0.55);
  const moonMat = ramp("#ffd859", 0.48, 0.62);

  const LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curG = 0, curH = 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0;

  function ell(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 0, cx, cy, cz, rx, ry, rz, r: Math.max(rx, ry, rz), mat, id: curG, h: curH });
  }
  function crescentCSG(cx, cz, y0, y1, R, oxCut, ozCut, rCut, mat) {
    prims.push({ k: 1, cx, cy: (y0 + y1) * 0.5, cz, y0, y1, R, oxCut, ozCut, rCut, r: Math.hypot(R, (y1 - y0) * 0.5), mat, id: curG, h: curH });
  }

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    if (p.k === 0) {
      const x = (ox - p.cx) / p.rx, y = (oy - p.cy) / p.ry, z = -p.cz / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      return true;
    }
    if (p.k === 1) {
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
      hs = sPick;
      const hx0 = ox + hs, hz0 = hs;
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
    prims = []; sparks = [];
    const ph = t / N;
    const b1 = Math.sin(ph * Math.PI * 2);
    const b2 = Math.sin(ph * Math.PI * 2 + 1.8);
    const b3 = Math.sin(ph * Math.PI * 2 + 3.4);

    // 1. 左下の小さな眠りの雲粒
    curG = 1; curH = 1;
    ell(-19.5, 1.5, -18.0 + b1 * 1.6, 5.2 + b1 * 0.5, 4.6, 4.8 + b1 * 0.5, cloudLow);

    // 2. 中段の泡雲粒
    curG = 2; curH = 1;
    ell(-11.0, 1.0, -7.0 + b2 * 1.8, 7.2 + b2 * 0.6, 6.0, 6.8 + b2 * 0.6, cloud);

    // 3. 右上にふわりと広がる大きな夢雲（多重ロブ立体）
    curG = 3; curH = 1;
    const cx = 6.5, cz = 8.5 + b3 * 1.8, sw = b3 * 0.8;
    ell(cx - 8.5, 1.0, cz - 1.5, 8.8 + sw * 0.5, 7.2, 8.0 + sw * 0.5, cloudLow);
    ell(cx + 8.5, 0.5, cz - 1.8, 9.2 + sw * 0.5, 7.5, 8.2 + sw * 0.5, cloudLow);
    ell(cx - 1.5, 1.5, cz + 6.5, 10.6 + sw, 8.2, 9.8 + sw, cloud);
    ell(cx + 1.0, 2.5, cz - 3.5, 11.4 + sw * 0.6, 8.0, 7.4, cloudLow);
    ell(cx + 10.0, 2.0, cz + 4.5, 6.8, 6.0, 6.4, cloud);

    // 4. 雲の左上に寄り添う小さな金の三日月
    curG = 4; curH = 1;
    const ang = 0.5 + b1 * 0.2;
    crescentCSG(-12.5, 12.5 + b1 * 1.4, -0.5, 4.2, 8.8, Math.cos(ang) * 4.8, Math.sin(ang) * 4.8, 7.2, moonMat);

    const tw1 = t % 16;
    if (tw1 < 7) sparks.push([22, 19, [0, 1, 2, 3, 2, 1, 0][tw1], GOLD_GL]);
    const tw2 = (t + 8) % 16;
    if (tw2 < 6) sparks.push([60, 44, [0, 1, 2, 2, 1, 0][tw2], WHITE]);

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
return fx_sleep_zzz_iso;
}
]);
