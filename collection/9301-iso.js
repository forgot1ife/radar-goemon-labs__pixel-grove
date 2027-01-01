window.pixelBatch("9301-iso",[
function(){
const cloth_polo_shirt_iso = (() => {
  // 青いポロシャツ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [22, 24, 58], L = [228, 244, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1b162a"), W = hx("#ffffff"), GLEAM = hx("#bfe2ff");
  const blue = ramp("#316fc2", 0.58);
  const cuff = ramp("#24549c", 0.56);
  const deep = ramp("#19396e", 0.6);
  const colB = ramp("#3e82db", 0.52);
  const btn = ramp("#f4f8ff", 0.34);
  const tag = flat("#ecc268");
  const tagD = flat("#b5852e");
  const hole = flat("#152c57");
  const sheenR = ramp("#76b8ff", 0.25);

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  // 3D z-buffered surface plotter using true 2:1 isometric projection
  // x: down-right, y: down-left, z: up; camera views from (+1,+1,+1)
  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d;
    oid[i] = id;
    hard[i] = h;
    col[i] = r[shade(lv)];
    lin[i] = r[0];
  }

  // Oriented 3D box (local u, v, w axes) with thick crisp normals
  function plotEllipShell(cx, cy, cz, rx, ry, rz, id, matFn, zMin, zMax) {
    for (let z = zMin; z <= zMax; z += 0.45) {
      const zn = (z - cz) / rz;
      if (Math.abs(zn) > 1) continue;
      const sc = Math.sqrt(Math.max(0, 1 - zn * zn));
      const n = Math.max(24, Math.ceil(Math.max(rx, ry) * sc * 12));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = cx + ca * rx * sc, y = cy + sa * ry * sc;
        const nx = ca / rx, ny = sa / ry, nz = zn / rz;
        plot(x, y, z, nx, ny, nz, matFn(a, z, x, y), id);
      }
    }
  }

  // 3D tube sleeve along a segment from p0 to p1
  function plotSleeve(p0, p1, r0, r1, id, ph, sideSign) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const lenSeg = Math.hypot(dx, dy, dz) || 1;
    const ax = dx / lenSeg, ay = dy / lenSeg, az = dz / lenSeg;
    // Build orthonormal basis around sleeve axis
    const upx = 0, upy = 0, upz = 1;
    let ux = ay * upz - az * upy, uy = az * upx - ax * upz, uz = ax * upy - ay * upx;
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;

    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const rad = r0 + (r1 - r0) * t;
      const sway = Math.sin(ph - sideSign * 0.5) * t * t * 1.1;
      const cx = p0[0] + dx * t + sway * 0.6;
      const cy = p0[1] + dy * t + sway * 0.6;
      const cz = p0[2] + dz * t;
      const ringN = 36;
      for (let k = 0; k < ringN; k++) {
        const a = (k / ringN) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ux * ca + vx * sa;
        const ny = uy * ca + vy * sa;
        const nz = uz * ca + vz * sa;
        if (nx + ny + nz < -0.25) continue;
        const isCuff = t > 0.78;
        const rib = isCuff && (k & 1) === 0;
        const mat = isCuff ? (t < 0.82 ? deep : (rib ? cuff : colB)) : blue;
        plot(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, mat, id);
      }
      // Dark cuff interior wall visible at sleeve mouth
      if (s === steps) {
        for (let rr = rad * 0.25; rr < rad * 0.92; rr += 0.45) {
          for (let k = 0; k < 44; k++) {
            const a = (k / 44) * Math.PI * 2;
            const nx = ux * Math.cos(a) + vx * Math.sin(a);
            const ny = uy * Math.cos(a) + vy * Math.sin(a);
            const nz = uz * Math.cos(a) + vz * Math.sin(a);
            plot(cx + nx * rr - ax * 0.5, cy + ny * rr - ay * 0.5, cz + nz * rr - az * 0.5, -ax, -ay, -az, hole, id + 50);
          }
        }
      }
    }
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.15;
    const sheenPos = -24 + (t / P) * 62;

    // 1. Torso 3D barrel (slight waist taper + fluttering bottom hem)
    // Oriented so chest faces left-front (+y direction) and right side faces (+x)
    const zBot = -1, zTop = 33;
    for (let z = zBot; z <= zTop; z += 0.52) {
      const h = (z - zBot) / (zTop - zBot);
      const flare = h < 0.4 ? (0.4 - h) * 2.2 : 0;
      const shoulder = h > 0.78 ? 1 - Math.pow((h - 0.78) / 0.22, 1.8) * 0.48 : 1;
      const rx = (13.4 + flare) * shoulder;
      const ry = (8.8 + flare * 0.45) * (h > 0.8 ? 1 - Math.pow((h - 0.8) / 0.2, 1.8) * 0.32 : 1);
      const shiftX = sway * Math.max(0, 0.75 - h) * 1.1;
      const shiftY = sway * Math.max(0, 0.75 - h) * 0.45;
      const ringN = Math.ceil((rx + ry) * 4.4);

      for (let k = 0; k < ringN; k++) {
        const a = (k / ringN) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let nx = ca / rx, ny = sa / ry;
        let nz = h > 0.8 ? (h - 0.8) * 3.8 : 0.05;
        if (nx * 10 + ny * 10 + nz < -0.3) continue;
        // Gentle hem flutter wave around bottom edge
        const hemWave = Math.sin(ph + a * 2) * 1.15 * Math.pow(Math.max(0, 1 - h * 2.2), 1.6);
        const fold = Math.sin(a * 5 + ph * 0.8) * 0.45 * Math.max(0, 0.6 - h);
        const rrX = rx + fold;
        const rrY = ry + fold * 0.55;
        const x = ca * rrX + shiftX;
        const y = sa * rrY + shiftY;
        const zz = z + hemWave;
        if (zz < -1.8) continue;

        let nx2 = ca / rx, ny2 = sa / ry;
        let nz2 = h > 0.8 ? (h - 0.8) * 3.8 : 0.05;
        void nx2; void ny2; void nz2;
        // Skip interior of collar neck opening
        if (h > 0.90 && Math.abs(x) < 5.8 && Math.abs(y) < 4.5) continue;

        // Bottom ribbed hem trim
        let mat = blue;
        if (zz < 1.2 + hemWave) {
          mat = ((Math.round(k / 3)) & 1) ? cuff : colB;
        } else if (zz < 2.2 + hemWave) {
          mat = deep;
        }
        // Subtle knit micro-texture & moving diagonal sheen
        const diag = x + y * 0.8 + z * 0.55;
        if (Math.abs(diag - sheenPos) < 2.4 && h > 0.25 && h < 0.88 && sa > 0.1) {
          mat = sheenR;
        }
        // Tiny woven chest dot emblem on wearer's left (+x, +y front chest)
        if (z > 19.5 && z < 22.0 && x > 4.2 && x < 6.4 && y > 5.0) {
          mat = btn;
        }
        // Shadow crease tucked under collar flaps
        if (z > 25 && z < 29.5 && Math.abs(x) < 7.2 && y > 3.5) {
          mat = deep;
        }
        plot(x, y, zz, nx, ny, nz, mat, 1);
      }
    }

    // Bottom dark hollow underside of hem (slightly visible when front waves up)
    for (let x = -11; x <= 11; x += 0.65) {
      for (let y = -7; y <= 7; y += 0.65) {
        if ((x / 12.2) ** 2 + (y / 8.0) ** 2 <= 1) {
          plot(x + sway * 0.8, y + sway * 0.35, -0.5, 0, 0, -1, hole, 2);
        }
      }
    }

    // 2. Shoulder caps connecting torso seamlessly to sleeves
    plotEllipShell(-12.2, 0.2, 26.8, 5.2, 6.2, 5.4, 3, () => blue, 21, 32.2);
    plotEllipShell(12.2, -0.2, 26.8, 5.2, 6.2, 5.4, 4, () => blue, 21, 32.2);

    // 3. Left and Right angled 3D short sleeves with ribbed cuffs
    plotSleeve([-13.5, 0.6, 26.5], [-21.5, 4.2, 12.0], 5.6, 5.1, 5, ph, -1);
    plotSleeve([13.5, -0.4, 26.5], [20.5, -2.5, 11.8], 5.6, 5.1, 6, ph, 1);

    // 4. Inner hollow neck well + tiny gold collar brand tag
    for (let z = 25.5; z <= 33.2; z += 0.45) {
      for (let k = 0; k < 56; k++) {
        const a = (k / 56) * Math.PI * 2;
        const x = Math.cos(a) * 6.4, y = Math.sin(a) * 5.0;
        const isBack = Math.sin(a) < -0.15;
        let mat = isBack ? deep : hole;
        if (isBack && z >= 29.2 && z <= 31.6 && Math.abs(x) < 1.9) {
          mat = z < 30.1 ? tagD : tag;
        }
        plot(x, y, z, -Math.cos(a), -Math.sin(a), 0.15, mat, 7);
      }
    }
    // Inner dark bottom floor of neck cavity
    for (let x = -5.8; x <= 5.8; x += 0.55) {
      for (let y = -4.2; y <= 4.2; y += 0.55) {
        if ((x / 6.1) ** 2 + (y / 4.6) ** 2 <= 1) plot(x, y, 26.2, 0, 0, 1, hole, 7);
      }
    }

    // 5. Front button placket strip + 2 glossy white 3D buttons (facing +y front chest)
    for (let z = 16.5; z <= 28.5; z += 0.45) {
      const h = (z - zBot) / (zTop - zBot);
      const ryBase = (8.8 + (h < 0.4 ? (0.4 - h) * 1.8 : 0)) * (h > 0.8 ? 1 - Math.pow((h - 0.8) / 0.2, 1.8) * 0.32 : 1);
      for (let x = -2.4; x <= 2.4; x += 0.42) {
        const pxEdge = Math.abs(x) > 1.9 || z < 17.0;
        const seam = Math.abs(x) < 0.25 && ((Math.round(z) & 1) === 0);
        const mat = pxEdge ? deep : (seam ? cuff : colB);
        plot(x, ryBase + 1.05, z, x * 0.08, 1, 0.15, mat, 8, 1);
      }
    }
    // Two crisp 3D white buttons
    for (const bz of [19.8, 24.4]) {
      for (let dy = -1.25; dy <= 1.25; dy += 0.36) {
        for (let dx = -1.25; dx <= 1.25; dx += 0.36) {
          const r2 = dx * dx + dy * dy;
          if (r2 > 1.55) continue;
          const bmat = r2 < 0.16 ? deep : btn;
          plot(dx, 10.65 + Math.sqrt(Math.max(0, 1.55 - r2)) * 0.35, bz + dy, dx * 0.35, 1, dy * 0.35, bmat, 8, 1);
        }
      }
    }

    // 6. Sculpted folded 3D polo collar band & left/right flaps fluttering gently
    const flapLift = Math.sin(ph + 0.4) * 0.55;
    for (let k = 0; k <= 70; k++) {
      const a = (k / 70) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (sa > 0.70 && Math.abs(ca) < 0.48) continue;
      for (let t = 0; t <= 1; t += 0.1) {
        const innerR = 6.2, outerR = sa > 0 ? 10.6 : 9.6;
        const r = innerR + (outerR - innerR) * t;
        const rise = 33.8 - t * (sa > 0 ? 4.8 : 2.9) + (sa > 0.2 ? t * flapLift * 0.65 : 0);
        const tipDrop = sa > 0.2 ? Math.pow(sa, 2) * t * 1.9 : 0;
        const x = ca * r * 1.12;
        const y = sa * r * 0.85;
        const z = rise - tipDrop;
        plot(x, y, z, ca * 0.35, sa * 0.35, 0.9, t > 0.86 ? deep : (t < 0.18 ? colB : blue), 10, 1);
        if (t > 0.86) {
          plot(x, y, z - 0.9, ca * 0.7, sa * 0.7, 0.0, deep, 10, 1);
        }
      }
    }

    // Crisp sun glint on left shoulder top when sheen crosses
    const gT = (t + 10) % P;
    if (gT < 10) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][gT];
      if (r > 0) {
        const sx = Math.round(OX + K * (-11 - 2));
        const sy = Math.round(OY + K * ((-11 + 2) * 0.5 - 32));
        for (let i = -r; i <= r; i++) {
          if (sx + i >= 2 && sx + i < S - 2) buf[sy * S + sx + i] = i === 0 ? W : GLEAM;
          if (sy + i >= 2 && sy + i < S - 2) buf[(sy + i) * S + sx] = i === 0 ? W : GLEAM;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    // Internal object crease lines
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 1px dark silhouette outline
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Small sparkling accent above shoulder
    const gT = (t + 10) % P;
    if (gT < 10) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][gT];
      if (r > 0) {
        const sx = 24, sy = 16;
        buf[sy * S + sx] = W;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? GLEAM : W;
          buf[sy * S + sx - k] = c; buf[sy * S + sx + k] = c;
          buf[(sy - k) * S + sx] = c; buf[(sy + k) * S + sx] = c;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_polo_shirt_iso;
},
function(){
const cloth_pleated_skirt_iso = (() => {
  // チェックのスカート　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 54, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [28, 16, 40], L = [255, 240, 218];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1b1322"), W = hx("#ffffff"), SPARK = hx("#ffe26e");
  const red = ramp("#c92c38", 0.58);
  const redDeep = ramp("#8f1c2b", 0.6);
  const navy = ramp("#24335c", 0.6);
  const navyHi = ramp("#374d85", 0.5);
  const gold = ramp("#ebb938", 0.44);
  const cream = ramp("#f0e6d2", 0.36);
  const darkIn = flat("#181529");
  const btn = ramp("#f4cf62", 0.35);

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d;
    oid[i] = id;
    col[i] = r[shade(lv)];
    lin[i] = r[0];
  }

  // Tartan cloth shader mapped continuously around angle & vertical height
  function tartanRamp(u, v) {
    const mu = ((u % 10) + 10) % 10;
    const mv = ((v % 9) + 9) % 9;
    const nU = mu < 3.4, nV = mv < 3.4;
    const gU = mu > 6.3 && mu < 7.3, gV = mv > 5.8 && mv < 6.8;
    const cU = mu > 1.3 && mu < 2.0, cV = mv > 1.3 && mv < 2.0;
    if (gU && gV) return cream;
    if (gU || gV) return gold;
    if (nU && nV) return (cU && cV) ? navyHi : navy;
    if (nU || nV) return ((cU && nU) || (cV && nV)) ? navyHi : redDeep;
    return red;
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const PLEATS = 14;
    const zBot = -1, zWaist = 24.5;

    // 1. Fluted 3D knife-pleated conical skirt body
    for (let z = zBot; z <= zWaist; z += 0.50) {
      const h = (z - zBot) / (zWaist - zBot);
      const baseR = 22.8 - h * 8.2;
      const swayX = Math.sin(ph - h * 1.2) * (1 - h) * (1 - h) * 1.9;
      const swayY = Math.cos(ph - h * 1.0) * (1 - h) * (1 - h) * 1.1;
      const ringN = 180;

      for (let k = 0; k < ringN; k++) {
        const a = (k / ringN) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.55) continue;
        const pPos = (a / (Math.PI * 2)) * PLEATS;
        const pIdx = Math.floor(pPos);
        const pFrac = pPos - pIdx;
        // Sharp asymmetric knife-pleat radial wave
        const pleatShape = pFrac < 0.16 ? (pFrac / 0.16) * 2 - 1 : 1 - ((pFrac - 0.16) / 0.84) * 2;
        const pleatAmp = (1.65 + (1 - h) * 2.15);
        const r = baseR + pleatShape * pleatAmp;

        // Individual pleat hemline gently fluttering in breeze
        const hemWave = Math.sin(ph + pIdx * 0.75 + pFrac * 0.5) * 1.9 * Math.pow(1 - h, 1.8);
        const zz = z + hemWave;
        if (zz < -2.4) continue;

        const x = Math.cos(a) * r + swayX;
        const y = Math.sin(a) * r * 0.94 + swayY;
        // Normal tilted strongly per knife-pleat panel for crisp light/shadow ridges!
        const tangentTwist = pFrac < 0.16 ? -0.95 : 0.42;
        const nx = ca - sa * tangentTwist;
        const ny = sa + ca * tangentTwist;
        const nz = 0.28 + (pFrac < 0.16 ? -0.15 : 0.08);

        // Map tartan continuously across the skirt's circumference & drop
        const u = pIdx * 10 + pFrac * 10;
        const v = (zWaist - z) * 0.92;
        let mat = tartanRamp(u, v);
        // Dark crisp inner crease inside each pleat fold
        if (pFrac < 0.09) mat = navy;
        else if (zz < 0.4 + hemWave) mat = redDeep;
        // Subtle shadow directly under waistband
        if (z > zWaist - 2.0) mat = (pFrac < 0.3 ? navy : redDeep);

        plot(x, y, zz, nx, ny, nz, mat, 1 + (pIdx & 1));
      }
    }

    // 2. Dark underside interior shadow of skirt opening
    for (let r = 8; r <= 20; r += 0.9) {
      const n = Math.ceil(r * 7);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        plot(Math.cos(a) * r + Math.sin(ph) * 1.2, Math.sin(a) * r * 0.92, -0.2, 0, 0, -1, darkIn, 9);
      }
    }

    // 3. Fitted cylindrical navy waistband with red/gold trim & belt loops
    for (let z = 24.0; z <= 32.0; z += 0.48) {
      const h = (z - 24.0) / 8.0;
      const r = 14.8 - h * 0.45;
      const n = 110;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.35) continue;
        const x = ca * r, y = sa * r * 0.94;
        let mat = navy;
        if (z > 30.8) mat = navyHi;
        else if (z > 27.6 && z <= 28.7) mat = red;
        else if (z > 26.6 && z <= 27.6) mat = gold;
        else if (z < 24.8) mat = darkIn;

        // Vertical belt loop accents evenly spaced around waist
        const loopPos = ((a + Math.PI * 2) % (Math.PI / 3));
        const isLoop = loopPos < 0.14 && z > 24.6 && z < 31.4;
        if (isLoop) {
          plot(x * 1.05, y * 1.05, z, ca, sa, 0.15, navyHi, 10);
        } else {
          plot(x, y, z, ca, sa, 0.15, mat, 5);
        }
      }
    }

    // Thick inner rim & hollow dark waist opening
    for (let r = 13.0; r <= 14.6; r += 0.4) {
      const n = 120;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        plot(Math.cos(a) * r, Math.sin(a) * r * 0.94, 32.1, 0, 0, 1, navyHi, 5);
      }
    }
    for (let z = 25.0; z <= 31.9; z += 0.5) {
      for (let k = 0; k < 100; k++) {
        const a = (k / 100) * Math.PI * 2;
        plot(Math.cos(a) * 13.0, Math.sin(a) * 13.0 * 0.94, z, -Math.cos(a), -Math.sin(a), 0.15, darkIn, 12);
      }
    }

    // 4. Shiny gold clasp button on front-left waistband
    const ba = Math.PI * 0.46;
    const bx = Math.cos(ba) * 15.2, by = Math.sin(ba) * 14.3, bz = 28.0;
    for (let dy = -1.6; dy <= 1.6; dy += 0.35) {
      for (let dx = -1.6; dx <= 1.6; dx += 0.35) {
        if (dx * dx + dy * dy > 2.6) continue;
        plot(bx + dx * 0.9, by + 0.6, bz + dy, dx * 0.3, 1, dy * 0.3, btn, 15);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Small sparkling accent on sunlit pleat crest
    const gt = (t + 6) % P;
    if (gt < 10) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][gt];
      if (r > 0) {
        const sx = 24, sy = 48;
        buf[sy * S + sx] = W;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? SPARK : W;
          buf[sy * S + sx - k] = c; buf[sy * S + sx + k] = c;
          buf[(sy - k) * S + sx] = c; buf[(sy + k) * S + sx] = c;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_pleated_skirt_iso;
},
function(){
const cloth_trench_coat_iso = (() => {
  // ベージュのコート　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [44, 28, 30], L = [255, 245, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#23191e");
  const tan = ramp("#cfa97f", 0.56);
  const tanD = ramp("#ab845c", 0.58);
  const tanL = ramp("#e6ca9f", 0.46);
  const liner = ramp("#664231", 0.62);
  const btn = ramp("#4a2d20", 0.56);
  const btnHi = flat("#fae087");
  const gold = ramp("#d9a947", 0.45);
  const hole = flat("#2e1f19");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function sleeve(p0, p1, r0, r1, id, sway) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const ls = Math.hypot(dx, dy, dz) || 1;
    const ax = dx / ls, ay = dy / ls, az = dz / ls;
    let ux = ay, uy = -ax, uz = 0;
    const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    for (let s = 0; s <= 36; s++) {
      const t = s / 36;
      const rad = r0 + (r1 - r0) * t;
      const sw = sway * t * t;
      const cx = p0[0] + dx * t + sw * 0.5, cy = p0[1] + dy * t + sw * 0.35, cz = p0[2] + dz * t;
      const isStrap = t > 0.78 && t < 0.87;
      for (let k = 0; k < 38; k++) {
        const a = (k / 38) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ux * ca + vx * sa, ny = uy * ca + vy * sa, nz = uz * ca + vz * sa;
        if (nx + ny + nz < -0.25) continue;
        const rr = isStrap ? rad + 0.55 : rad;
        let mat = isStrap ? tanD : tan;
        if (isStrap && ny > 0.65 && Math.abs(nx) < 0.35) mat = gold;
        plot(cx + nx * rr, cy + ny * rr, cz + nz * rr, nx, ny, nz, mat, id);
      }
      if (s === 36) {
        for (let rr = 0.8; rr < rad * 0.9; rr += 0.5) {
          for (let k = 0; k < 40; k++) {
            const a = (k / 40) * Math.PI * 2;
            const nx = ux * Math.cos(a) + vx * Math.sin(a);
            const ny = uy * Math.cos(a) + vy * Math.sin(a);
            const nz = uz * Math.cos(a) + vz * Math.sin(a);
            plot(cx + nx * rr - ax * 0.4, cy + ny * rr - ay * 0.4, cz + nz * rr - az * 0.4, -ax, -ay, -az, hole, id + 20);
          }
        }
      }
    }
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const hemSway = Math.sin(ph) * 2.1;
    const tail1 = Math.sin(ph - 0.6) * 2.4;
    const tail2 = Math.sin(ph - 1.1) * 2.8;

    // 1. Long A-line trench body (z: -5..43)
    const zBot = -5, zTop = 43, zBelt = 22;
    for (let z = zBot; z <= zTop; z += 0.50) {
      let rx, ry, swX = 0, swY = 0;
      if (z < zBelt) {
        const u = (zBelt - z) / (zBelt - zBot);
        rx = 10.6 + u * 6.8;
        ry = 7.2 + u * 4.4;
        swX = hemSway * u * u;
        swY = hemSway * 0.45 * u * u;
      } else {
        const u = (z - zBelt) / (zTop - zBelt);
        rx = 10.6 + u * 2.8;
        ry = 7.2 + u * 1.1;
        if (u > 0.78) {
          const sh = Math.pow((u - 0.78) / 0.22, 1.8);
          rx *= (1 - sh * 0.46);
          ry *= (1 - sh * 0.34);
        }
      }
      const ringN = Math.ceil((rx + ry) * 4.4);
      for (let k = 0; k < ringN; k++) {
        const a = (k / ringN) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nz = z > 38.5 ? 0.85 : 0.1;
        if (ca + sa + nz * 0.5 < -0.35) continue;
        const wave = z < zBelt ? Math.sin(ph + a * 2) * 1.2 * Math.pow((zBelt - z) / (zBelt - zBot), 1.6) : 0;
        const fold = z < zBelt ? Math.sin(a * 6 + ph * 0.7) * 0.55 * ((zBelt - z) / (zBelt - zBot)) : 0;
        const x = ca * (rx + fold) + swX;
        const y = sa * (ry + fold * 0.6) + swY;
        const zz = z + wave;
        if (z > 39 && Math.abs(x) < 5.2 && Math.abs(y) < 4.2) continue;

        let mat = tan;
        // Overlapping front coat placket line
        if (sa > 0.65 && Math.abs(x - (swX * 0.75 + 1.0)) < 0.55 && z < 31) mat = tanD;
        // Under-belt cast shadow
        if (z > zBelt - 3.6 && z < zBelt - 0.8) mat = tanD;
        // Hem stitch trim
        if (zz < zBot + 1.8 + wave) mat = ((k & 3) === 0) ? tanD : tan;
        // Storm flap on front-left chest
        if (z >= 33 && z <= 35.5 && sa > 0.55 && x < -1.5) mat = z < 34 ? tanD : tanL;
        // Side welt pockets
        if (z >= 13 && z <= 14.8 && sa > 0.45 && Math.abs(x) > 5.0 && Math.abs(x) < 10.5) mat = z < 13.7 ? tanD : tanL;
        plot(x, y, zz, ca / rx, sa / ry, nz, mat, 1);
      }
    }

    // Dark brown inner lining visible beneath flared front hem
    for (let x = -14; x <= 14; x += 0.7) {
      for (let y = -9; y <= 9; y += 0.7) {
        if ((x / 15.6) ** 2 + (y / 10.0) ** 2 <= 1) {
          plot(x + hemSway, y + hemSway * 0.4, zBot + 0.8, 0, 0, -1, liner, 2);
        }
      }
    }

    // 2. Two long tapered sleeves with cuff straps & buckles
    sleeve([-11.8, 0.2, 36.2], [-19.5, 4.0, 12.0], 4.8, 3.8, 3, Math.sin(ph - 0.5) * 1.1);
    sleeve([11.8, -0.2, 36.2], [18.5, -2.5, 11.8], 4.8, 3.8, 4, Math.sin(ph - 0.9) * 1.1);

    // Shoulder epaulets with dark buttons
    for (const s of [-1, 1]) {
      for (let t = 0; t <= 1; t += 0.08) {
        for (let w = -1.7; w <= 1.7; w += 0.45) {
          const ex = s * (6.2 + t * 6.8), ey = w, ez = 41.2 - t * 2.2;
          plot(ex, ey, ez, s * 0.25, 0, 1, t > 0.75 ? tanL : tan, 5 + s, 1);
        }
      }
      plot(s * 7.2, 0, 41.6, 0, 0, 1, btn, 6 + s, 1);
    }

    // 3. Standing collar ring & dark inner neck lining
    for (let z = 34; z <= 45.2; z += 0.42) {
      for (let k = 0; k < 64; k++) {
        const a = (k / 64) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const isBack = sa < 0.25;
        if (!isBack && z > 42.5) continue;
        const rx = 5.4, ry = 4.5;
        plot(ca * rx, sa * ry, z, -ca, -sa, 0.2, z > 43.2 ? tan : liner, 7);
        if (isBack && z > 40.5) plot(ca * (rx + 1.0), sa * (ry + 0.9), z, ca, sa, 0.25, tan, 8, 1);
      }
    }

    // 4. Wide notched 3D lapels curving down the front chest
    for (const s of [-1, 1]) {
      for (let u = 0; u <= 1; u += 0.06) {
        const z = 43.2 - u * 13.0;
        const wMax = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 4.8 + 1.2;
        for (let v = 0; v <= 1; v += 0.12) {
          const x = s * (1.2 + v * wMax) + (s < 0 ? 0 : 0.4);
          const notch = (u > 0.22 && u < 0.34 && v > 0.72);
          if (notch) continue;
          const y = 7.6 + (1 - u) * 0.6 + v * 1.4;
          plot(x, y, z, s * 0.3, 0.92, 0.25, v > 0.84 ? tanD : tanL, 9 + s, 1);
        }
      }
    }

    // 5. Wraparound waist belt with shiny gold rectangular buckle
    for (let z = zBelt - 2.0; z <= zBelt + 2.0; z += 0.42) {
      for (let k = 0; k < 100; k++) {
        const a = (k / 100) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.3) continue;
        const rx = 11.4, ry = 8.1;
        const x = ca * rx, y = sa * ry;
        const inBuckle = sa > 0.74 && Math.abs(x + 0.4) < 3.0;
        let mat = z > zBelt + 1.3 ? tanL : (z < zBelt - 1.3 ? tanD : tan);
        if (inBuckle) {
          const rim = Math.abs(x + 0.4) > 2.0 || z > zBelt + 1.15 || z < zBelt - 1.15 || Math.abs(x + 0.4) < 0.38;
          mat = rim ? gold : tanD;
        }
        plot(x, y, z, ca, sa, 0.18, mat, 12, 1);
      }
    }

    // Dangling swaying belt tails offset cleanly below left side of buckle
    for (let side = 0; side < 2; side++) {
      const tailSw = side === 0 ? tail1 : tail2;
      const lenTail = side === 0 ? 11.0 : 12.8;
      const baseX = side === 0 ? -4.8 : -1.5;
      for (let t = 0; t <= 1; t += 0.05) {
        const tx = baseX + tailSw * t * 1.1 + (side === 0 ? -t * 2.2 : t * 0.6);
        const ty = 8.6 + t * 2.4;
        const tz = zBelt - 2.2 - t * lenTail;
        for (let w = -1.35; w <= 1.35; w += 0.48) {
          plot(tx + w, ty, tz, 0.1, 0.95, 0.15, side === 0 ? tan : tanD, 14 + side, 1);
        }
      }
    }

    // 6. Double-breasted glossy buttons (2 x 3)
    for (const bz of [28.0, 24.5, 16.5]) {
      const sh = bz < zBelt ? hemSway * ((zBelt - bz) / (zBelt - zBot)) * 0.45 : 0;
      const ryB = bz < zBelt ? 7.2 + ((zBelt - bz) / (zBelt - zBot)) * 4.4 : 7.8;
      for (const bx of [-3.6, 3.8]) {
        for (let dy = -1.2; dy <= 1.2; dy += 0.38) {
          for (let dx = -1.2; dx <= 1.2; dx += 0.38) {
            if (dx * dx + dy * dy > 1.5) continue;
            const bm = (dx < -0.2 && dy > 0.2) ? btnHi : btn;
            plot(bx + sh + dx, ryB + 0.8 + sh * 0.15, bz + dy, dx * 0.4, 1, dy * 0.4, bm, 18, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_trench_coat_iso;
},
function(){
const cloth_pajamas_blue_iso = (() => {
  // 水色のパジャマ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.48) {
    const b = rgb(h), D = [44, 62, 108], L = [248, 252, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#20243d"), W = hx("#ffffff"), STAR_Y = hx("#fff2b2");
  const sky = ramp("#9ac8eb", 0.50);
  const skyD = ramp("#72a6cf", 0.52);
  const pipe = ramp("#f4f9ff", 0.25);
  const hole = flat("#3d5f8a");
  const starR = flat("#ffffff");
  const starG = flat("#fff5bd");
  const btn = ramp("#eef5ff", 0.28);

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function starPattern(u, v, centers, f) {
    for (let i = 0; i < centers.length; i++) {
      const [cu, cv, ph0] = centers[i];
      const du = u - cu, dv = v - cv;
      if (Math.abs(du) < 1.3 && Math.abs(dv) < 1.3 && (Math.abs(du) < 0.55 || Math.abs(dv) < 0.55)) {
        const tw = Math.sin((f / P) * Math.PI * 2 + ph0);
        return tw > 0.55 ? starG : starR;
      }
    }
    return null;
  }

  function sleeve(p0, p1, r0, r1, id, f, phOff, sway) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const ls = Math.hypot(dx, dy, dz) || 1;
    const ax = dx / ls, ay = dy / ls, az = dz / ls;
    let ux = ay, uy = -ax, uz = 0;
    const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    for (let s = 0; s <= 32; s++) {
      const t = s / 32;
      const rad = r0 + (r1 - r0) * t;
      const sw = sway * t * t;
      const cx = p0[0] + dx * t + sw * 0.45, cy = p0[1] + dy * t + sw * 0.35, cz = p0[2] + dz * t;
      for (let k = 0; k < 36; k++) {
        const a = (k / 36) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ux * ca + vx * sa, ny = uy * ca + vy * sa, nz = uz * ca + vz * sa;
        if (nx + ny + nz < -0.25) continue;
        let mat = t > 0.88 ? pipe : (t > 0.82 ? skyD : sky);
        if (t > 0.3 && t < 0.7 && sa > 0.3) {
          const st = starPattern(t * 10, a * 3, [[5.0, 2.2, phOff]], f);
          if (st) mat = st;
        }
        plot(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, mat, id);
      }
      if (s === 32) {
        for (let rr = 0.7; rr < rad * 0.88; rr += 0.5) {
          for (let k = 0; k < 36; k++) {
            const a = (k / 36) * Math.PI * 2;
            const nx = ux * Math.cos(a) + vx * Math.sin(a);
            const ny = uy * Math.cos(a) + vy * Math.sin(a);
            const nz = uz * Math.cos(a) + vz * Math.sin(a);
            plot(cx + nx * rr - ax * 0.4, cy + ny * rr - ay * 0.4, cz + nz * rr - az * 0.4, -ax, -ay, -az, hole, id + 20);
          }
        }
      }
    }
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const sw = Math.sin(ph) * 1.15;
    const legSw = Math.sin(ph - 0.7) * 1.45;

    // 1. Matching 3D pajama pants legs (z: -5..22)
    for (const side of [-1, 1]) {
      const cx0 = side * 6.0;
      for (let z = -5; z <= 22; z += 0.52) {
        const u = (22 - z) / 27;
        const r = 4.9 + u * 0.85;
        const lx = cx0 + side * u * 1.4 + legSw * u * u;
        const ly = legSw * u * u * 0.35;
        for (let k = 0; k < 38; k++) {
          const a = (k / 38) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.3) continue;
          let mat = z < -2.6 ? pipe : (z < -1.4 ? skyD : sky);
          const st = starPattern(z, a * 4, [[4.5, side > 0 ? 5.8 : 6.4, side > 0 ? 1.8 : 0.4], [12.0, side > 0 ? 7.2 : 5.2, side > 0 ? 3.5 : 2.1]], t);
          if (st && z > -1 && z < 16 && sa > 0.25) mat = st;
          plot(lx + ca * r, ly + sa * r, z, ca, sa, 0.1, mat, 1 + (side > 0 ? 1 : 0));
        }
      }
      // Dark leg openings underneath
      for (let r = 0.8; r < 4.8; r += 0.65) {
        for (let k = 0; k < 32; k++) {
          const a = (k / 32) * Math.PI * 2;
          plot(cx0 + side * 1.4 + legSw + Math.cos(a) * r, legSw * 0.35 + Math.sin(a) * r, -5.0, 0, 0, -1, hole, 3);
        }
      }
    }

    // 2. Cozy loose pajama jacket top overlapping pants (z: 17..41)
    const zBot = 17, zTop = 41;
    for (let z = zBot; z <= zTop; z += 0.48) {
      const h = (z - zBot) / (zTop - zBot);
      const shoulder = h > 0.8 ? 1 - Math.pow((h - 0.8) / 0.2, 1.8) * 0.45 : 1;
      const rx = (12.8 - h * 0.6) * shoulder;
      const ry = (8.8 - h * 0.6) * (h > 0.8 ? 1 - Math.pow((h - 0.8) / 0.2, 1.8) * 0.32 : 1);
      const swX = sw * Math.max(0, 0.7 - h) * 1.1;
      const ringN = Math.ceil((rx + ry) * 4.5);
      for (let k = 0; k < ringN; k++) {
        const a = (k / ringN) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa + (h > 0.82 ? 0.6 : 0) < -0.32) continue;
        const hemWave = Math.sin(ph + a * 2) * 0.7 * Math.max(0, 1 - h * 2.5);
        const zz = z + hemWave;
        if (h > 0.90 && Math.abs(ca * rx) < 5.0 && Math.abs(sa * ry) < 4.0) continue;
        let mat = sky;
        if (zz < zBot + 1.4 + hemWave) mat = pipe;
        else if (zz < zBot + 2.3 + hemWave) mat = skyD;
        else if (sa > 0.3) {
          const st = starPattern(z, ca * 12, [[22.5, -5.8, 0.7], [28.5, -6.5, 2.5], [23.0, 5.8, 4.1]], t);
          if (st) mat = st;
        }
        plot(ca * rx + swX, sa * ry + swX * 0.2, zz, ca / rx, sa / ry, h > 0.82 ? 0.8 : 0.12, mat, 5);
      }
    }

    // 3. Long flowing pajama sleeves with white cuffs
    sleeve([-11.5, 0.2, 35.5], [-19.5, 4.2, 15.0], 4.9, 4.2, 6, t, 2.2, Math.sin(ph - 0.5) * 1.2);
    sleeve([11.5, -0.2, 35.5], [18.5, -2.5, 14.8], 4.9, 4.2, 7, t, 5.0, Math.sin(ph - 0.9) * 1.2);

    // 4. Inner hollow neck well
    for (let z = 34.5; z <= 41.2; z += 0.45) {
      for (let k = 0; k < 56; k++) {
        const a = (k / 56) * Math.PI * 2;
        plot(Math.cos(a) * 5.2, Math.sin(a) * 4.2, z, -Math.cos(a), -Math.sin(a), 0.15, hole, 8);
      }
    }

    // 5. White-piped front placket + 3 pearlescent buttons
    for (let z = 18.6; z <= 35.2; z += 0.38) {
      const swX = sw * Math.max(0, 0.7 - (z - zBot) / (zTop - zBot)) * 1.1;
      for (let x = -1.9; x <= 1.9; x += 0.38) {
        const mat = Math.abs(x) > 1.3 ? pipe : sky;
        plot(x + swX, 8.75, z, 0, 1, 0.15, mat, 9, 1);
      }
    }
    for (const bz of [21.5, 26.2, 30.8]) {
      for (let dy = -1.0; dy <= 1.0; dy += 0.35) {
        for (let dx = -1.0; dx <= 1.0; dx += 0.35) {
          if (dx * dx + dy * dy > 1.1) continue;
          plot(dx + sw * 0.2, 9.25, bz + dy, dx * 0.35, 1, dy * 0.35, btn, 10, 1);
        }
      }
    }

    // 6. Breast pocket with white piping trim (viewer right)
    for (let z = 25.5; z <= 30.8; z += 0.38) {
      for (let x = 4.2; x <= 8.5; x += 0.38) {
        const mat = z > 29.8 ? pipe : (z > 29.1 ? skyD : (x < 4.6 || x > 8.1 || z < 26.0 ? skyD : sky));
        plot(x + sw * 0.2, 8.45, z, 0.2, 0.96, 0.15, mat, 11, 1);
      }
    }

    // 7. Rounded notched pajama collar with white piping edge
    for (let k = 0; k <= 76; k++) {
      const a = (k / 76) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (sa > 0.72 && Math.abs(ca) < 0.42) continue;
      for (let u = 0; u <= 1; u += 0.08) {
        const r = 5.0 + u * (sa > 0 ? 4.2 : 3.2);
        const x = ca * r * 1.1, y = sa * r * 0.88;
        const z = 41.2 - u * (sa > 0 ? 4.8 : 2.6) - (sa > 0.2 ? sa * u * 1.2 : 0);
        plot(x, y, z, ca * 0.3, sa * 0.3, 0.92, u > 0.80 ? pipe : (u < 0.16 ? skyD : sky), 12, 1);
        if (u > 0.85) plot(x, y, z - 0.8, ca * 0.7, sa * 0.7, 0.0, skyD, 12, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Floating cozy sparkle glints outside top left & bottom right
    const s1 = (t + 4) % P;
    if (s1 < 12) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0][s1];
      if (r > 0) {
        buf[14 * S + 16] = STAR_Y;
        for (let k = 1; k <= r; k++) {
          buf[14 * S + 16 - k] = W; buf[14 * S + 16 + k] = W;
          buf[(14 - k) * S + 16] = W; buf[(14 + k) * S + 16] = W;
        }
      }
    }
    const s2 = (t + 28) % P;
    if (s2 < 12) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0][s2];
      if (r > 0) {
        buf[52 * S + 62] = STAR_Y;
        for (let k = 1; k <= r; k++) {
          buf[52 * S + 62 - k] = W; buf[52 * S + 62 + k] = W;
          buf[(52 - k) * S + 62] = W; buf[(52 + k) * S + 62] = W;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_pajamas_blue_iso;
},
function(){
const cloth_swim_trunks_iso = (() => {
  // 海パン水着　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [14, 42, 74], L = [225, 250, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#182234"), W = hx("#ffffff"), SPARK = hx("#c4f4ff");
  const aqua = ramp("#1ca8d4", 0.56);
  const aquaD = ramp("#0f7a9e", 0.58);
  const white = ramp("#f0faff", 0.28);
  const red = ramp("#e63946", 0.50);
  const hole = flat("#07364d");
  const eye = flat("#182234");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const swL = Math.sin(ph) * 1.4;
    const swR = Math.sin(ph - 0.5) * 1.4;
    const dt1 = Math.sin(ph - 0.3) * 3.6;
    const dt2 = Math.sin(ph - 0.9) * 4.2;

    // 1. Gathered elastic waistband cylinder + dark hollow interior (z: 22..30)
    for (let z = 22.0; z <= 30.2; z += 0.48) {
      const rX = 18.2, rY = 10.6;
      for (let k = 0; k < 120; k++) {
        const a = (k / 120) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.35) continue;
        const gather = Math.sin(a * 22) * 0.38;
        const x = ca * (rX + gather), y = sa * (rY + gather * 0.7);
        let mat = z < 22.8 ? aquaD : aqua;
        plot(x, y, z, ca / rX, sa / rY, 0.22, mat, 1);
      }
    }
    // Thick waistband top rim & inner dark well
    for (let z = 22.0; z <= 30.2; z += 0.5) {
      for (let k = 0; k < 120; k++) {
        const a = (k / 120) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        plot(ca * 16.5, sa * 9.0, z, -ca, -sa, 0.1, hole, 2);
      }
    }
    for (let r = 0.0; r <= 1.0; r += 0.22) {
      for (let k = 0; k < 130; k++) {
        const a = (k / 130) * Math.PI * 2;
        const rx = 16.5 + r * 1.7, ry = 9.0 + r * 1.6;
        plot(Math.cos(a) * rx, Math.sin(a) * ry, 30.3, 0, 0, 1, aqua, 1);
      }
    }

    // 2. Hip band joining waistband cleanly to split legs (z: 12..22.5)
    for (let z = 12.0; z <= 22.5; z += 0.48) {
      const h = (22.5 - z) / 10.5;
      const rX = 18.2 + h * 1.4, rY = 10.6 + h * 0.8;
      const sw = (swL + swR) * 0.2 * h;
      for (let k = 0; k < 130; k++) {
        const a = (k / 130) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.35) continue;
        const x = ca * rX + sw, y = sa * rY + sw * 0.3;
        let mat = aqua;
        // White piping along outer sides
        if (Math.abs(sa) < 0.14) mat = white;
        // Faux-fly vertical crease on front (+y)
        else if (sa > 0.85 && Math.abs(x) < 0.65 && z > 15) mat = aquaD;
        // Curved wave band
        else if (Math.abs(z - (15.5 + Math.sin(a * 5) * 1.6)) < 1.25 && z < 20.5) mat = white;
        plot(x, y, z, ca / rX, sa / rY, 0.05, mat, 3);
      }
    }

    // 3. Two hollow flared 3D swim legs (z: 0..13)
    for (const side of [-1, 1]) {
      const sw = side < 0 ? swL : swR;
      const cx0 = side * 9.8;
      for (let z = -1.5; z <= 13.0; z += 0.48) {
        const u = (13.0 - z) / 14.5;
        const rX = 9.0 + u * 1.7;
        const rY = 9.2 + u * 1.2;
        const lx = cx0 + side * u * 1.5 + sw * u * u;
        const ly = sw * u * u * 0.35;
        for (let k = 0; k < 80; k++) {
          const a = (k / 80) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (ca + sa < -0.38) continue;
          const waveHem = Math.sin(ph + a * 2 + (side > 0 ? 0.6 : 0)) * 1.0 * u * u;
          const zz = z + waveHem;
          if (zz < -1.8) continue;
          const x = lx + ca * rX, y = ly + sa * rY;
          let mat = aqua;
          // Crisp outer side white piping stripe
          if (side * ca > 0.88 && Math.abs(sa) < 0.2) mat = white;
          // Hem white trim
          else if (zz < -0.1 + waveHem) mat = white;
          else if (zz < 0.8 + waveHem) mat = aquaD;
          // Playful ocean wave stripe wrapping all the way around each 3D leg
          else if (Math.abs(z - (6.8 + Math.sin(a * 4 + side) * 1.6)) < 1.3) mat = white;
          else if (Math.abs(z - (6.8 + Math.sin(a * 4 + side) * 1.6)) < 2.0) mat = aquaD;
          plot(x, y, zz, ca, sa, 0.05, mat, side < 0 ? 4 : 5);
        }
      }
      // Hollow dark inside leg opening
      for (let r = 1.0; r <= 8.5; r += 0.9) {
        for (let k = 0; k < 56; k++) {
          const a = (k / 56) * Math.PI * 2;
          plot(cx0 + side * 1.5 + sw + Math.cos(a) * r, sw * 0.35 + Math.sin(a) * r, -0.6, 0, 0, -1, hole, 6);
        }
      }
    }

    // 4. Red drawstring grommets, bow knot & fluttering tails with white aglet tips
    for (const gx of [-2.4, 2.4]) {
      for (let dz = -0.9; dz <= 0.9; dz += 0.35) {
        for (let dx = -0.9; dx <= 0.9; dx += 0.35) {
          plot(gx + dx, 11.2, 26.2 + dz, 0, 1, 0, dx * dx + dz * dz < 0.4 ? eye : white, 7, 1);
        }
      }
    }
    // Center red knot + bow loops
    for (let dy = -1.6; dy <= 1.6; dy += 0.38) {
      for (let dx = -2.2; dx <= 2.2; dx += 0.38) {
        if (Math.abs(dx) > 1.0 && Math.abs(dy) > 1.1) continue;
        plot(dx, 11.9, 26.2 + dy, dx * 0.25, 1, dy * 0.3, red, 8, 1);
      }
    }
    // Two fluttering red drawstring cords with white aglets
    for (const [side, dt, lenC] of [[-1, dt1, 13], [1, dt2, 15]]) {
      for (let s = 0; s <= 40; s++) {
        const u = s / 40;
        const cx = side * 1.6 + side * u * 3.8 + dt * u * 1.05;
        const cy = 12.1 + u * 2.2 + Math.sin(u * Math.PI) * 1.4;
        const cz = 25.4 - u * lenC;
        const isTip = u > 0.90;
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          const r = 0.85;
          plot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz, Math.cos(a), Math.sin(a), 0.1, isTip ? white : red, 9 + (side > 0 ? 1 : 0), 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Sunlit sparkle dot on aqua fabric
    const sp = (t + 10) % P;
    if (sp < 10) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0, 0, 0][sp];
      if (r > 0) {
        buf[34 * S + 24] = W;
        for (let i = 1; i <= r; i++) {
          buf[34 * S + 24 - i] = SPARK; buf[34 * S + 24 + i] = SPARK;
          buf[(34 - i) * S + 24] = SPARK; buf[(34 + i) * S + 24] = SPARK;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_swim_trunks_iso;
},
function(){
const cloth_socks_striped_iso = (() => {
  // 縞模様の靴下　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 56, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [28, 20, 46], L = [255, 248, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1e1629"), W = hx("#ffffff"), SPARK = hx("#ffe373");
  const red = ramp("#e3424a", 0.52);
  const white = ramp("#f0f3fa", 0.30);
  const navy = ramp("#283c75", 0.56);
  const hole = flat("#422a38");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function stripeMat(pos) {
    const b = ((Math.floor(pos / 4.0) % 3) + 3) % 3;
    return b === 0 ? red : (b === 1 ? white : navy);
  }

  // Draw one chunky 3D crew sock pivoted around its heel anchor
  function drawSock(ox, oy, oz, yaw, tapAngle, id) {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const ca = Math.cos(tapAngle), sa = Math.sin(tapAngle);
    const putLocal = (lx, ly, lz, nx, ny, nz, mat) => {
      // Pitch around local X axis (heel pivot at 0,0,0 -> toe extends along +ly)
      const py = ly * ca - lz * sa;
      const pz = ly * sa + lz * ca;
      const npy = ny * ca - nz * sa;
      const npz = ny * sa + nz * ca;
      // Rotate by yaw around Z
      const wx = ox + lx * cyaw - py * syaw;
      const wy = oy + lx * syaw + py * cyaw;
      const wz = oz + pz;
      const wnx = nx * cyaw - npy * syaw;
      const wny = nx * syaw + npy * cyaw;
      plot(wx, wy, wz, wnx, wny, npz, mat, id);
    };

    // 1. Vertical cylindrical ribbed ankle cuff & leg (lz: 4..28)
    for (let lz = 4.0; lz <= 28.0; lz += 0.36) {
      const r = lz > 22 ? 6.0 : 5.7;
      for (let k = 0; k < 66; k++) {
        const a = (k / 66) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        let mat;
        if (lz > 22.8) {
          // Ribbed sporty cuff trim bands
          const rib = (k & 3) < 2;
          mat = lz > 26.2 ? (rib ? white : navy) : (lz > 24.4 ? red : navy);
        } else {
          mat = stripeMat(lz + 2);
        }
        putLocal(ca0 * r, sa0 * r, lz, ca0, sa0, 0.08, mat);
      }
    }
    // Cuff rim & hollow opening interior
    for (let r = 4.4; r <= 6.0; r += 0.4) {
      for (let k = 0; k < 56; k++) {
        const a = (k / 56) * Math.PI * 2;
        putLocal(Math.cos(a) * r, Math.sin(a) * r, 28.1, 0, 0, 1, white);
      }
    }
    for (let lz = 22.0; lz <= 27.9; lz += 0.5) {
      for (let k = 0; k < 44; k++) {
        const a = (k / 44) * Math.PI * 2;
        putLocal(Math.cos(a) * 4.4, Math.sin(a) * 4.4, lz, -Math.cos(a), -Math.sin(a), 0.1, hole);
      }
    }

    // 2. Plump rounded navy heel sphere
    for (let phi = 0; phi <= Math.PI; phi += 0.08) {
      const sp = Math.sin(phi), cp = Math.cos(phi);
      const n = Math.max(12, Math.ceil(sp * 56));
      for (let k = 0; k < n; k++) {
        const th = (k / n) * Math.PI * 2;
        const nx = sp * Math.cos(th), ny = sp * Math.sin(th), nz = cp;
        const lx = nx * 5.9, ly = -0.5 + ny * 6.4, lz = 4.2 + nz * 5.6;
        if (ly > 2.2 && lz > 3.5) continue;
        putLocal(lx, ly, lz, nx, ny, nz, navy);
      }
    }

    // 3. Rounded horizontal foot tube extending forward along +ly
    for (let ly = 0.0; ly <= 14.0; ly += 0.36) {
      const t = ly / 14.0;
      const rx = 5.6 + Math.sin(t * Math.PI) * 0.4;
      const rz = 5.2 - t * 0.35;
      for (let k = 0; k < 62; k++) {
        const a = (k / 62) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        const mat = stripeMat(ly + 1.5);
        putLocal(ca0 * rx, ly, 3.8 + sa0 * rz, ca0, 0.05, sa0, mat);
      }
    }

    // 4. Chunky bright-red rounded toe cap
    for (let phi = 0; phi <= Math.PI * 0.55; phi += 0.07) {
      const sp = Math.sin(phi), cp = Math.cos(phi);
      const n = Math.max(10, Math.ceil(sp * 56));
      for (let k = 0; k < n; k++) {
        const th = (k / n) * Math.PI * 2;
        const nx = sp * Math.cos(th), nz = sp * Math.sin(th), ny = cp;
        putLocal(nx * 5.5, 13.6 + ny * 5.4, 3.5 + nz * 4.8, nx, ny, nz, red);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    const ph = (t / P) * Math.PI * 2;
    const beatL = Math.max(0, Math.sin(ph * 2));
    const beatR = Math.max(0, Math.sin(ph * 2 + Math.PI));

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    // Back-right sock pointing left-forward
    drawSock(12.5, -5.5, Math.round(beatR * 3.5), -0.32, beatR * 0.34, 1);
    // Front-left sock pointing right-forward
    drawSock(-5.5, 4.5, Math.round(beatL * 3.5), -0.82, beatL * 0.34, 2);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Playful tap accent sparks when toes bounce down
    if (beatL < 0.22) {
      buf[64 * S + 44] = SPARK; buf[65 * S + 45] = W;
      buf[66 * S + 43] = SPARK;
    }
    if (beatR < 0.22) {
      buf[55 * S + 63] = SPARK; buf[56 * S + 64] = W;
    }
    const s1 = (t + 4) % 24;
    if (s1 < 7) {
      const r = [0, 1, 2, 2, 1, 0, 0][s1];
      if (r > 0) {
        buf[16 * S + 18] = SPARK;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? SPARK : W;
          buf[16 * S + 18 - k] = c; buf[16 * S + 18 + k] = c;
          buf[(16 - k) * S + 18] = c; buf[(16 + k) * S + 18] = c;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_socks_striped_iso;
},
function(){
const cloth_leather_loafers_iso = (() => {
  // 茶色のローファー　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [30, 14, 18], L = [255, 224, 190];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.30), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1e1214"), W = hx("#ffffff"), GL = hx("#f2e4dc");
  const leather = ramp("#7d3b24", 0.62);
  const leatherD = ramp("#4f2216", 0.60);
  const leatherL = ramp("#b5643b", 0.48);
  const sole = ramp("#332222", 0.58);
  const stitch = flat("#c29064");
  const inside = flat("#291211");
  const sheenW = flat("#fff8f4");
  const sheenG = flat("#e8c3a6");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  // Sculpted 3D penny loafer oriented along local +ly (heel at -14, toe at +17)
  function drawLoafer(ox, oy, oz, sheen, id) {
    const put = (lx, ly, lz, nx, ny, nz, mat, h = 0) => {
      // Slight yaw so toes face gracefully toward front-left (+y, slight +x)
      const ca = 0.94, sa = -0.34;
      const wx = ox + lx * ca - ly * sa;
      const wy = oy + lx * sa + ly * ca;
      plot(wx, wy, oz + lz, nx * ca - ny * sa, nx * sa + ny * ca, nz, mat, id, h);
    };

    // Footprint width along shoe length ly (-14.5 .. 17.5)
    const widthAt = (ly) => {
      if (ly < -11.5) return 5.2 * Math.sqrt(Math.max(0.05, 1 - ((ly + 11.5) / 3.2) ** 2));
      if (ly > 11.0) return 5.9 * Math.sqrt(Math.max(0.04, 1 - ((ly - 11.0) / 6.6) ** 2));
      return 5.2 + ((ly + 11.5) / 22.5) * 0.9 - Math.sin((ly + 4) * 0.25) * 0.45;
    };

    // 1. Stacked rubber heel block, recessed arch, & front sole
    for (let ly = -14.5; ly <= 17.4; ly += 0.36) {
      const hw = widthAt(ly);
      const isHeel = ly <= -5.5;
      const isFront = ly >= 1.5;
      const zBot = isHeel ? -3.4 : (isFront ? -2.1 : -0.6);
      const zTop = 0.0;
      for (let lz = zBot; lz <= zTop; lz += 0.36) {
        for (const s of [-1, 1]) {
          const mat = (lz > -0.6 && ((Math.round(ly * 1.3) & 1) === 0)) ? stitch : sole;
          put(s * (hw + 0.35), ly, lz, s, 0.1 * (ly > 10 ? 1 : 0), 0.1, mat, 1);
        }
      }
      // Solid sole underside rim near arch/front
      if (isHeel || isFront) {
        for (let lx = -hw; lx <= hw; lx += 0.9) put(lx, ly, zBot, 0, 0, -1, sole, 1);
      }
      // Close rounded front toe tip & rear heel wall vertically
      if (ly > 15.8 || ly < -13.4) {
        for (let lz = zBot; lz <= zTop; lz += 0.36) {
          for (let lx = -hw; lx <= hw; lx += 0.5) {
            put(lx, ly, lz, 0, ly > 0 ? 1 : -1, 0, sole, 1);
          }
        }
      }
    }

    // 2. Leather upper body: heel counter, ankle collar, high instep & rounded toe vamp
    for (let ly = -14.5; ly <= 17.4; ly += 0.32) {
      const hw = widthAt(ly);
      // Sidewall height curve from heel to toe tip
      let hTop;
      if (ly < -9.5) hTop = 8.4 - Math.max(0, (-12.5 - ly)) * 1.2;
      else if (ly < -1.0) hTop = 6.2 + Math.pow((ly + 5.2) / 4.4, 2) * 2.2;
      else if (ly < 6.0) hTop = 9.4 - Math.pow((ly - 2.6) / 4.2, 2) * 1.2;
      else hTop = Math.max(0.8, 8.2 * Math.sqrt(Math.max(0.02, 1 - ((ly - 6.0) / 11.6) ** 1.7)));

      // Hollow ankle collar opening between ly: -11.5 .. 0.0
      const openAnkle = ly > -11.2 && ly < -0.6;
      const numU = openAnkle ? 14 : 30;

      if (!openAnkle) {
        // Closed vamp, toe dome & rear heel wall
        for (let k = 0; k <= numU; k++) {
          const a = (k / numU) * Math.PI;
          const ca = Math.cos(a), sa = Math.sin(a);
          const lx = ca * hw;
          const lz = sa * hTop;
          let mat = leather;
          // Penny-loafer saddle strap wrapping cleanly over instep (ly: 0.5 .. 5.2)
          const inStrap = ly >= 0.4 && ly <= 5.2 && lz > 1.8;
          if (inStrap) {
            if (ly < 1.0 || ly > 4.6) mat = leatherD;
            else if (Math.abs(lx) < 1.7 && ly > 1.7 && ly < 3.9 && Math.abs(lx) > 0.7 && sa > 0.85) mat = leatherD;
            else mat = leatherL;
          }
          // Moc-toe apron stitched ridge across vamp
          if (ly >= 6.0 && ly <= 13.5) {
            const apronR = 4.0 * Math.sqrt(Math.max(0, 1 - ((ly - 6.0) / 7.8) ** 2));
            if (Math.abs(Math.abs(lx) - apronR) < 0.45 && sa > 0.45) {
              mat = ((Math.round(ly * 1.5) & 1) === 0) ? stitch : leatherD;
            }
          }
          // Smooth glossy white specular highlight sweeping across top vamp/toe
          const dS = Math.abs(ly - sheen);
          if (ly >= 5.2 && ly <= 15.2 && sa > 0.72 && Math.abs(lx) < 3.6 && !inStrap) {
            if (dS < 0.85) mat = sheenW;
            else if (dS < 1.85) mat = sheenG;
          }
          const ny = ly > 10 ? (ly - 10) / 7.5 : (ly < -11 ? -0.7 : 0);
          put(lx, ly, lz, ca, ny, sa, mat, inStrap ? 1 : 0);
        }
      } else {
        // Sidewalls around ankle collar + dark concave interior
        for (const s of [-1, 1]) {
          for (let lz = 0.0; lz <= hTop; lz += 0.34) {
            put(s * hw, ly, lz, s, 0, 0.2, leather, 0);
            put(s * (hw - 1.15), ly, lz, -s, 0, 0.15, inside, 0);
          }
          // Smooth leather collar top lip
          put(s * (hw - 0.55), ly, hTop + 0.15, s * 0.2, 0, 1, leatherL, 1);
        }
        // Dark insole floor inside ankle opening
        for (let lx = -hw + 1.2; lx <= hw - 1.2; lx += 0.7) {
          put(lx, ly, 1.0, 0, 0, 1, inside, 0);
        }
      }
    }
    // Fill back inner curve of ankle collar
    for (let k = 0; k <= 24; k++) {
      const a = Math.PI + (k / 24) * Math.PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let lz = 1.0; lz <= 8.1; lz += 0.45) {
        put(ca * 4.2, -11.0 + sa * 2.2, lz, -ca, -sa, 0.15, inside, 0);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    const sh1 = 0 + ((t + 18) % P) / P * 20;
    const sh2 = 0 + (t / P) * 20;

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // Back-right loafer
    drawLoafer(11.0, -9.5, 4.0, sh1, 1);
    // Front-left loafer
    drawLoafer(-5.5, 2.5, -2.5, sh2, 2);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Crisp shine twinkle when specular crosses toe boxes
    const g1 = (t + 26) % P;
    if (g1 < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][g1];
      if (r > 0) {
        buf[34 * S + 56] = W;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? GL : W;
          buf[34 * S + 56 - k] = c; buf[34 * S + 56 + k] = c;
          buf[(34 - k) * S + 56] = c; buf[(34 + k) * S + 56] = c;
        }
      }
    }
    const g2 = (t + 10) % P;
    if (g2 < 9) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][g2];
      if (r > 0) {
        buf[50 * S + 27] = W;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? GL : W;
          buf[50 * S + 27 - k] = c; buf[50 * S + 27 + k] = c;
          buf[(50 - k) * S + 27] = c; buf[(50 + k) * S + 27] = c;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_leather_loafers_iso;
},
function(){
const cloth_blue_sandals_iso = (() => {
  // 青いスポーツサンダル　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [20, 26, 56], L = [235, 248, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.60)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#16192c");
  const blue = ramp("#2b6ee6", 0.56);
  const white = ramp("#edf3fb", 0.30);
  const dark = ramp("#364254", 0.58);
  const acc = ramp("#ff9640", 0.38);
  const drop0 = hx("#3cc4f5"), drop1 = hx("#9ce8ff"), drop2 = hx("#f2fbff");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function archStrap(put, y0, y1, zFoot, hArch, hw, id, hasBuckle) {
    const STEPS_A = 40;
    for (let s = 0; s <= STEPS_A; s++) {
      const a = (s / STEPS_A) * Math.PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lx = ca * (hw + 0.65);
      const lz = zFoot + sa * hArch;
      for (let t = 0; t <= 1; t += 0.12) {
        const ly = y0 + (y1 - y0) * t;
        const edge = t < 0.08 || t > 0.92;
        let mat = blue;
        if (hasBuckle && Math.abs(ca) < 0.25 && sa > 0.88 && t > 0.2 && t < 0.8) {
          mat = (t > 0.35 && t < 0.65 && Math.abs(ca) < 0.12) ? acc : dark;
        } else if (edge && (s & 1) === 0) {
          mat = dark;
        }
        // Thick 3D strap band
        for (let th = 0; th <= 1.25; th += 0.45) {
          put(lx + ca * th, ly, lz + sa * th, ca, (t - 0.5) * 0.2, sa, mat, 1, id);
        }
      }
    }
  }

  function drawSandal(ox, oy, oz, tilt, id) {
    const caT = Math.cos(tilt), saT = Math.sin(tilt);
    const yawC = 0.94, yawS = -0.34;
    const put = (lx, ly, lz, nx, ny, nz, mat, h = 0, partOff = 0) => {
      const py = ly * caT - lz * saT;
      const pz = ly * saT + lz * caT;
      const npy = ny * caT - nz * saT;
      const npz = ny * saT + nz * caT;
      const wx = ox + lx * yawC - py * yawS;
      const wy = oy + lx * yawS + py * yawC;
      plot(wx, wy, oz + pz, nx * yawC - npy * yawS, nx * yawS + npy * yawC, npz, mat, id + partOff, h);
    };

    const widthAt = (ly) => {
      if (ly < -11.5) return 5.8 * Math.sqrt(Math.max(0.05, 1 - ((ly + 11.5) / 3.8) ** 2));
      if (ly > 11.0) return 6.4 * Math.sqrt(Math.max(0.05, 1 - ((ly - 11.0) / 5.8) ** 2));
      return 5.8 + ((ly + 11.5) / 22.5) * 0.65;
    };

    // 1. Thick sporty white platform midsole + dark treaded outsole + dark footbed
    for (let ly = -15.0; ly <= 16.5; ly += 0.36) {
      const hw = widthAt(ly);
      const tread = (Math.floor((ly + 20) * 0.7) & 1) === 0 ? 0.25 : 0;
      const toeLift = ly > 10 ? (ly - 10) * 0.24 : 0;
      // Footbed top surface
      for (let lx = -hw; lx <= hw; lx += 0.55) {
        const rim = Math.abs(lx) > hw - 0.9;
        put(lx, ly, (rim ? 4.3 : 3.6) + toeLift, 0, 0, 1, dark, 0, 0);
      }
      // Platform side walls (dark tread bottom, chunky white midsole upper)
      for (let lz = toeLift - tread; lz <= 4.3 + toeLift; lz += 0.36) {
        const mat = lz < 1.35 + toeLift ? dark : white;
        for (const s of [-1, 1]) {
          put(s * hw, ly, lz, s, ly > 10 ? 0.5 : (ly < -11 ? -0.5 : 0), 0.1, mat, 0, 0);
        }
        // Close front toe bumper & rear heel curve vertically so midsole is completely solid
        if (ly > 14.0 || ly < -13.0) {
          for (let lx = -hw; lx <= hw; lx += 0.45) {
            put(lx, ly, lz, 0, ly > 0 ? 1 : -1, 0.1, mat, 0, 0);
          }
        }
      }
    }

    // 2. Royal-blue arched toe strap, diagonal midfoot strap, & ankle strap w/ orange tab
    archStrap(put, 6.2, 10.6, 3.8, 5.2, widthAt(8.4), 10, false);
    archStrap(put, -2.8, 1.4, 3.6, 7.6, widthAt(-0.7), 12, false);
    archStrap(put, -12.6, -8.2, 3.6, 10.8, widthAt(-10.4), 14, true);

    // 3. Diagonal side connecting strap from ankle post to midfoot
    for (const s of [-1, 1]) {
      for (let t = 0; t <= 1; t += 0.04) {
        const ly = -10.4 + t * 10.0;
        const lz = 11.4 - t * 4.8;
        const lx = s * (widthAt(ly) + 0.5);
        for (let w = -1.2; w <= 1.2; w += 0.45) {
          put(lx, ly, lz + w, s, 0.15, 0.2, blue, 1, 16);
        }
      }
      // Vertical heel support post + orange pull tab
      for (let lz = 3.8; lz <= 11.6; lz += 0.4) {
        const isTab = lz > 9.8 && s < 0;
        put(s * 5.7, -12.0, lz, s, -0.5, 0.2, isTab ? acc : blue, 1, 18);
      }
    }
    // Rear heel strap curve with bright orange pull loop
    for (let s = 0; s <= 24; s++) {
      const a = Math.PI + (s / 24) * Math.PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let lz = 7.4; lz <= 11.0; lz += 0.45) {
        const isTab = Math.abs(ca) < 0.22 && lz > 9.6;
        put(ca * 5.8, -11.5 + sa * 3.0, lz, ca, sa, 0.15, isTab ? acc : blue, 1, 20);
      }
    }
  }

  function droplet(cx, cy, size) {
    const x = Math.round(cx), y = Math.round(cy);
    if (x < 4 || x > S - 5 || y < 4 || y > S - 5) return;
    buf[y * S + x] = drop2;
    buf[(y + 1) * S + x] = drop1;
    buf[y * S + x - 1] = drop0;
    buf[y * S + x + 1] = drop0;
    buf[(y + 1) * S + x - 1] = drop0;
    buf[(y + 1) * S + x + 1] = drop0;
    buf[(y + 2) * S + x] = drop0;
    if (size > 1) {
      buf[(y - 1) * S + x] = drop1;
      buf[(y - 2) * S + x] = drop0;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    const ph = (t / P) * Math.PI * 2;
    const hop1 = Math.max(0, Math.sin(ph * 2));
    const hop2 = Math.max(0, Math.sin(ph * 2 + Math.PI));

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // Back-right sandal
    drawSandal(10.5, -10.5, 2.5 + hop1 * 4.0, -0.10 * hop1, 1);
    // Front-left sandal
    drawSandal(-5.5, 2.5, -4.0 + hop2 * 4.0, -0.10 * hop2, 30);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Glistening water droplets arcing off hops
    const t1 = t % 24;
    if (t1 >= 2 && t1 <= 15) {
      const p = (t1 - 2) / 13;
      droplet(60 + p * 5, 23 - Math.sin(p * Math.PI) * 8, p < 0.7 ? 2 : 1);
      droplet(32 - p * 4, 18 - Math.sin(p * Math.PI) * 5, 1);
    }
    const t2 = (t + 12) % 24;
    if (t2 >= 2 && t2 <= 15) {
      const p = (t2 - 2) / 13;
      droplet(48 + p * 4, 48 - Math.sin(p * Math.PI) * 7, p < 0.65 ? 2 : 1);
      droplet(15 - p * 4, 42 - Math.sin(p * Math.PI) * 6, 1);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_blue_sandals_iso;
},
function(){
const cloth_sun_hat_iso = (() => {
  // 白い日よけ帽　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 0.81;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.44) {
    const b = rgb(h), D = [64, 66, 98], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#252336"), W = hx("#ffffff"), GLINT = hx("#fff7c2");
  const cloth = ramp("#e8e9f2", 0.44);
  const stitch = ramp("#c6c8dc", 0.42);
  const under = ramp("#a5a7c2", 0.48);
  const ribbon = ramp("#3b92d6", 0.52);
  const ribHi = ramp("#72c2fa", 0.38);

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const bob = Math.sin(ph * 2 - 0.5) * 0.8;
    const tailW1 = Math.sin(ph - 0.4) * 2.5;
    const tailW2 = Math.sin(ph - 1.0) * 3.1;

    // 1. Wide wavy 3D cloth brim (r: 11..28.5) with concentric sewn stitch rings
    for (let r = 10.6; r <= 28.5; r += 0.42) {
      const u = (r - 10.6) / 17.9;
      const n = Math.max(72, Math.ceil(r * 6.0));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const wave = Math.sin(a * 3 + ph) * 2.3 * Math.pow(u, 1.35);
        const droop = -Math.pow(u, 1.65) * 4.2 + bob;
        const x = ca * r, y = sa * r, z = droop + wave;
        // Normal tilted by wave slope and brim droop
        const dzdr = -1.65 * 4.2 * Math.pow(u, 0.65) / 17.9;
        const dzda = Math.cos(a * 3 + ph) * 3 * 2.3 * Math.pow(u, 1.35) / r;
        const nx = -dzdr * ca + dzda * sa;
        const ny = -dzdr * sa - dzda * ca;
        const isStitch = Math.abs(u - 0.45) < 0.032 || Math.abs(u - 0.78) < 0.030 || u > 0.96;
        const mat = isStitch ? stitch : cloth;
        // Upper cloth surface + thin cool lavender-gray underside lip
        plot(x, y, z, nx, ny, 1.0, mat, 1);
        plot(x, y, z - 1.15, ca * 0.25, sa * 0.25, -0.95, under, 2);
      }
    }

    // 2. Rounded woven white dome crown (r: ~12.4, z: 0..19.5)
    for (let phi = 0; phi <= Math.PI * 0.52; phi += 0.042) {
      const sp = Math.sin(phi), cp = Math.cos(phi);
      const rBase = 12.2 + Math.pow(Math.max(0, 1 - cp * 1.4), 1.5) * 1.2;
      const r = sp * rBase;
      const z = bob + (cp * 17.2) + 2.0;
      const n = Math.max(20, Math.ceil(r * 6.8));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const stitchRing = Math.abs(phi - 0.65) < 0.025 || Math.abs(phi - 1.05) < 0.025;
        plot(ca * r, sa * r, z, ca * sp, sa * sp, cp, stitchRing ? stitch : cloth, 3);
      }
    }
    // Lower vertical skirt of crown + sky-blue ribbon band wrapping 360 deg
    for (let z = -0.2; z <= 8.5; z += 0.34) {
      const u = z / 8.5;
      const r = 13.0 - u * 0.7;
      for (let k = 0; k < 150; k++) {
        const a = (k / 150) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const isRib = z < 5.6;
        const mat = isRib ? (z > 4.6 ? ribHi : ribbon) : cloth;
        const rr = isRib ? r + 0.55 : r;
        plot(ca * rr, sa * rr, z + bob, ca, sa, 0.12, mat, isRib ? 4 : 3, isRib ? 1 : 0);
      }
    }

    // 3. Sculpted 3D sky-blue bow loops & fluttering forked tails at front-right corner (+x, +y*0.3)
    const ba = 0.28;
    const bcx = Math.cos(ba) * 13.8, bcy = Math.sin(ba) * 13.8, bcz = 2.8 + bob;
    // Bow knot center
    for (let dz = -2.2; dz <= 2.2; dz += 0.4) {
      for (let du = -1.8; du <= 1.8; du += 0.4) {
        const x = bcx - Math.sin(ba) * du, y = bcy + Math.cos(ba) * du;
        plot(x + Math.cos(ba) * 1.1, y + Math.sin(ba) * 1.1, bcz + dz, Math.cos(ba), Math.sin(ba), dz * 0.2, ribbon, 6, 1);
      }
    }
    // Two plump bow loops curving outward along tangent
    for (const s of [-1, 1]) {
      for (let u = 0; u <= Math.PI; u += 0.08) {
        const loopR = Math.sin(u) * 6.5;
        const hR = Math.sin(u) * 2.8;
        const dist = s * (1.2 + (1 - Math.cos(u)) * 3.8);
        for (let v = -1; v <= 1; v += 0.28) {
          const x = bcx - Math.sin(ba) * dist + Math.cos(ba) * (loopR * 0.35 + 1.1);
          const y = bcy + Math.cos(ba) * dist + Math.sin(ba) * (loopR * 0.35 + 1.1);
          const z = bcz + v * hR;
          plot(x, y, z, Math.cos(ba) * 0.8 - Math.sin(ba) * s * 0.3, Math.sin(ba) * 0.8 + Math.cos(ba) * s * 0.3, v * 0.5, v > 0.4 ? ribHi : ribbon, 7 + s, 1);
        }
      }
    }
    // Two forked fluttering ribbon tails draping across wavy brim
    for (const [angOff, tw, lenT] of [[-0.22, tailW1, 12.5], [0.28, tailW2, 13.8]]) {
      const ta = ba + angOff;
      for (let s = 0; s <= 40; s++) {
        const u = s / 40;
        const r = 13.5 + u * lenT;
        const wave = Math.sin((ta) * 3 + ph) * 2.3 * Math.pow((r - 10.6) / 17.9, 1.35);
        const droop = -Math.pow((r - 10.6) / 17.9, 1.65) * 4.2 + bob;
        const sw = tw * u * 0.12;
        for (let w = -1.7; w <= 1.7; w += 0.45) {
          // Forked notch at ribbon tail tip
          if (u > 0.84 && Math.abs(w) < (u - 0.84) * 9.0) continue;
          const a = ta + sw + w / r;
          plot(Math.cos(a) * r, Math.sin(a) * r, droop + wave + 0.85, Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.95, w < -0.5 ? ribHi : ribbon, 9, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Sunlight sparkle on white crown top
    const sp = (t + 8) % P;
    if (sp < 10) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][sp];
      if (r > 0) {
        buf[26 * S + 32] = GLINT;
        for (let k = 1; k <= r; k++) {
          buf[26 * S + 32 - k] = W; buf[26 * S + 32 + k] = W;
          buf[(26 - k) * S + 32] = W; buf[(26 + k) * S + 32] = W;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_sun_hat_iso;
},
function(){
const cloth_apron_green_iso = (() => {
  // 緑のエプロン　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [18, 42, 34], L = [235, 255, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#18241d");
  const green = ramp("#369e5d", 0.56);
  const greenD = ramp("#206b40", 0.56);
  const greenL = ramp("#60c77e", 0.46);
  const white = ramp("#eff5f2", 0.28);
  const stitch = flat("#d4edd9");
  const rivet = flat("#e0b254");
  const leaf = flat("#bef5c4");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const sw = Math.sin(ph) * 1.9;
    const tieL = Math.sin(ph - 0.6) * 2.8;
    const tieR = Math.sin(ph - 1.1) * 3.0;
    const neckSw = Math.sin(ph + 0.5) * 0.5;

    // 1. Curved 3D torso-hugging apron shell (front arc facing +y, wrapping gracefully around sides)
    const zBot = -4, zWaist = 20, zTop = 34.5;
    for (let z = zBot; z <= zTop; z += 0.34) {
      let halfAng, rx, ry, shiftX = 0;
      if (z < zWaist) {
        const u = (zWaist - z) / (zWaist - zBot);
        halfAng = 1.48 + u * 0.28;
        rx = 15.2 + u * 4.0;
        ry = 11.2 + u * 3.0;
        shiftX = sw * u * u;
      } else {
        const u = (z - zWaist) / (zTop - zWaist);
        halfAng = 1.48 - Math.pow(u, 0.72) * 0.85;
        rx = 15.2 - u * 1.2;
        ry = 11.2 - u * 0.8;
      }
      const steps = 110;
      for (let k = 0; k <= steps; k++) {
        const u = (k / steps) * 2 - 1;
        const a = Math.PI * 0.5 + u * halfAng;
        const ca = Math.cos(a), sa = Math.sin(a);
        const fold = z < zWaist ? Math.sin(u * Math.PI * 3.2 + ph * 0.7) * 0.85 * ((zWaist - z) / (zWaist - zBot)) : 0;
        const hemWave = z < zWaist ? Math.sin(ph + u * 2.5) * 1.2 * Math.pow((zWaist - z) / (zWaist - zBot), 1.6) : 0;
        const x = ca * (rx + fold) + shiftX;
        const y = sa * (ry + fold * 0.65);
        const zz = z + hemWave;
        if (zz < -5.2) continue;

        let mat = green;
        // Bottom hem stitch & top bib trim
        if (zz < zBot + 1.8 + hemWave && zz > zBot + 0.8 + hemWave && ((k & 3) === 0)) mat = stitch;
        else if (zz < zBot + 0.9 + hemWave) mat = greenD;
        else if (z > zTop - 1.2) mat = greenL;
        // Subtle stitched green leaf emblem on upper bib center
        const lx = Math.abs(u * 10);
        if (z > 25.5 && z < 30.0 && lx < 1.8 && Math.abs(z - 27.8) < 1.9 - lx * 0.85) mat = leaf;
        if (z > 24.4 && z <= 25.5 && lx < 0.35) mat = greenD;

        plot(x, y, zz, ca / rx, sa / ry, 0.1, mat, 1);
        // Inner thickness edge visible along back rim
        plot(x * 0.94, y * 0.94, zz, -ca, -sa, -0.05, greenD, 2);
      }
    }

    // Brass rivets on top bib corners
    for (const s of [-1, 1]) {
      const a = Math.PI * 0.5 + s * 0.55;
      plot(Math.cos(a) * 14.6, Math.sin(a) * 10.9, 32.8, Math.cos(a), Math.sin(a), 0.2, rivet, 3, 1);
    }

    // 2. Large divided stitched front pocket hugging the curved skirt
    for (let z = 6.0; z <= 15.6; z += 0.34) {
      const uH = (zWaist - z) / (zWaist - zBot);
      const rx = 15.2 + uH * 4.0 + 0.85;
      const ry = 11.2 + uH * 3.0 + 0.85;
      const shiftX = sw * uH * uH * 0.85;
      const rounding = z < 7.5 ? (7.5 - z) * 0.12 : 0;
      const pSpan = 0.78 - rounding;
      for (let k = 0; k <= 64; k++) {
        const u = (k / 64) * 2 - 1;
        const a = Math.PI * 0.5 + u * pSpan;
        const ca = Math.cos(a), sa = Math.sin(a);
        const fold = Math.sin(u * Math.PI * 2 + ph * 0.7) * 0.35 * uH;
        let mat = green;
        if (z > 14.7) mat = greenL;
        else if (z > 13.8 && (k & 3) === 0) mat = stitch;
        else if (z < 6.7 || Math.abs(u) > 0.94) mat = greenD;
        else if (Math.abs(u) < 0.03) mat = ((Math.round(z) & 1) === 0) ? stitch : greenD;
        plot(ca * (rx + fold) + shiftX, sa * (ry + fold * 0.65), z, ca, sa, 0.15, mat, 4, 1);
      }
    }

    // 3. White arching 3D neck loop strap rising out of top bib corners
    for (let s = 0; s <= 56; s++) {
      const u = s / 56;
      const a = Math.PI * u;
      const sx = Math.cos(a) * 8.2 + neckSw * Math.sin(a);
      const sy = 8.4 - Math.sin(a) * 12.5;
      const sz = 33.4 + Math.sin(a) * 9.8;
      for (let w = -1.45; w <= 1.45; w += 0.42) {
        plot(sx + w * 0.65, sy + w * 0.25, sz + w * 0.45, Math.cos(a) * 0.25, -Math.sin(a) * 0.3, 0.92, white, 5, 1);
      }
    }

    // 4. Crisp white wraparound waist sash & cute side loops + flowing tie tails!
    for (let z = zWaist - 1.3; z <= zWaist + 1.3; z += 0.34) {
      for (let k = 0; k <= 120; k++) {
        const u = (k / 120) * 2 - 1;
        const a = Math.PI * 0.5 + u * 1.65;
        const ca = Math.cos(a), sa = Math.sin(a);
        plot(ca * 16.0, sa * 12.0, z, ca, sa, 0.18, white, 6, 1);
      }
    }
    // Flowing white waist-tie ribbons extending outward & swaying behind waist
    for (const [side, tw] of [[-1, tieL], [1, tieR]]) {
      const ba = Math.PI * 0.5 + side * 1.56;
      const x0 = Math.cos(ba) * 16.0, y0 = Math.sin(ba) * 12.0;
      for (let s = 0; s <= 44; s++) {
        const u = s / 44;
        const tx = x0 + side * u * 8.8 + tw * u * 0.9;
        const ty = y0 - u * 5.2 + tw * u * 0.35;
        const tz = zWaist - u * 11.2 - Math.sin(u * Math.PI) * 1.5;
        for (let w = -1.55; w <= 1.55; w += 0.42) {
          plot(tx, ty + w * 0.5, tz + w * 0.75, side * 0.4, 0.8, 0.4, white, 7 + (side > 0 ? 1 : 0), 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_apron_green_iso;
}
]);
