window.pixelBatch("7451-iso",[
function(){
const bird_feather_quill_iso = (() => {
  // 羽枝が整う鳥の風切り羽　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 41;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, hi) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [18, 22, 46], L = hi || [210, 232, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#16192e"), WHITE = hx("#fffefd"), SHEEN = hx("#c2f0ff");
  const navy = ramp("#2e5194", 0.52);
  const whiteVane = ramp("#e6edf7", 0.34, [255, 254, 253]);
  const shaftMat = ramp("#f0f5fc", 0.36, [255, 254, 253]);
  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.55 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotBlob(cx, cy, cz, rx, ry, rz, c, edgeC, id) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rm = Math.max(rx, ry, rz) + 1;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    const ax = 1 / rx, ay = 1 / ry, az = 1 / rz;
    const A = ax * ax + ay * ay + az * az;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ex = (X0 - cx) / rx, ey = (Y0 - cy) / ry, ez = -cz / rz;
        const B = ex * ax + ey * ay + ez * az;
        const C = ex * ex + ey * ey + ez * ez - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        dep[i] = dv; oid[i] = id;
        col[i] = c; lin[i] = edgeC;
      }
    }
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    const flex = Math.sin(ph) * 2.4;
    const sheenPos = -0.15 + (t / N) * 1.35;
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 3D curved flight feather arcing diagonally along isometric space (calamus bottom-left -> tip top-right)
    const spine = (u) => {
      const arch = Math.sin(u * Math.PI) * 5.4;
      const fx = u * u * flex;
      return [
        -15.5 + u * 31.5 - arch * 0.35 + fx * 0.42,
        13.5 - u * 27.0 - arch * 0.35 - fx * 0.32,
        -12.5 + u * 26.5 + arch * 0.65 + fx * 0.50
      ];
    };

    // 1. Cambered asymmetric 3D feather vanes built from aligned angled barbs
    const steps = 62;
    for (let i = 0; i <= steps; i++) {
      const u = 0.16 + (i / steps) * 0.84;
      const p0 = spine(u);
      const p1 = spine(Math.min(1, u + 0.015));
      const tx = p1[0] - p0[0], ty = p1[1] - p0[1], tz = p1[2] - p0[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      const ux = tx / tl, uy = ty / tl, uz = tz / tl;
      // Side normal lying cleanly across feather plane (perpendicular to spine & tilted slightly in 3D)
      let nx = -uy * 0.85 + uz * 0.35, ny = ux * 0.85, nz = -ux * 0.35;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;

      const vu = (u - 0.16) / 0.84;
      const leadW = Math.pow(Math.sin(vu * Math.PI), 0.76) * 7.4 * (1 - vu * 0.22);
      const trailW = Math.pow(Math.sin(vu * Math.PI), 0.64) * 16.5 * (0.96 - vu * 0.10);
      const notch = (Math.abs(vu - 0.24) < 0.024 || Math.abs(vu - 0.50) < 0.024 || Math.abs(vu - 0.73) < 0.02) ? 0.78 : 1.0;
      const fluff = vu < 0.14 ? (0.82 + 0.22 * Math.sin(vu * 46)) : 1.0;

      for (const [dir, maxW, isTrail] of [[1, leadW, false], [-1, trailW * notch, true]]) {
        const w = maxW * fluff;
        const bCount = Math.max(2, Math.ceil(w / 1.55));
        for (let j = 1; j <= bCount; j++) {
          const frac = j / bCount;
          const d = frac * w;
          // 3D aerodynamic camber: barbs curve downward slightly away from central rachis
          const camber = -frac * frac * (isTrail ? 3.2 : 1.4);
          const bx = p0[0] + nx * dir * d + ux * d * 0.42;
          const by = p0[1] + ny * dir * d + uy * d * 0.42;
          const bz = p0[2] + nz * dir * d + uz * d * 0.42 + camber;

          const whiteBase = vu < 0.26 - frac * 0.08;
          const whiteBand = (isTrail && vu > 0.62 && vu < 0.74 && frac > 0.48) || (vu > 0.88 && frac > 0.55);
          const whiteEdge = isTrail && frac > 0.82 && vu > 0.18 && vu < 0.85;
          const isWhite = whiteBase || whiteBand || whiteEdge;

          const groove = (i % 3 === 0) ? -0.18 : 0.0;
          const l = (isTrail ? 0.35 - frac * 0.48 : 0.62 - frac * 0.25) + groove + camber * 0.08;
          const gDist = Math.abs((vu - frac * 0.14) - sheenPos);
          let c;
          if (isWhite) {
            c = gDist < 0.06 ? WHITE : whiteVane[shade(l + 0.2)];
          } else {
            c = gDist < 0.055 ? SHEEN : gDist < 0.105 ? navy[4] : navy[shade(l)];
          }
          plotBlob(bx, by, bz, 1.35, 1.35, 0.95, c, isWhite ? whiteVane[0] : navy[0], isTrail ? 2 : 3);
        }
      }
    }

    // 2. Crisp pearl-white curved central rachis & hollow bare quill calamus barrel
    for (let i = 0; i <= 54; i++) {
      const u = i / 54;
      const p = spine(u);
      const r = Math.max(0.65, 1.85 * (1 - u * 0.72));
      const c = u < 0.16 ? shaftMat[3] : WHITE;
      plotBlob(p[0], p[1], p[2] + 0.6, r, r, r, c, shaftMat[0], 10);
    }

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.2) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Crisp traveling iridescent shimmer glints
    const sp1 = 0.5 + 0.5 * Math.sin(ph);
    const sp2 = Math.max(0, Math.sin(ph + 2.5));
    const pts = [
      [spine(0.95), sp1 > 0.55 ? 1 + Math.round((sp1 - 0.55) * 4.5) : 0],
      [spine(0.55), sp2 > 0.65 ? 1 + Math.round((sp2 - 0.65) * 4.0) : 0]
    ];
    for (const [wp, r] of pts) {
      if (r < 1) continue;
      const s = proj(wp[0], wp[1], wp[2] + 2.5);
      const sx = Math.round(s[0]), sy = Math.round(s[1]);
      if (sx > 4 && sy > 4 && sx < S - 5 && sy < S - 5) {
        buf[sy * S + sx] = WHITE;
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? SHEEN : WHITE;
          buf[sy * S + sx - k] = cc; buf[sy * S + sx + k] = cc;
          buf[(sy - k) * S + sx] = cc; buf[(sy + k) * S + sx] = cc;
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
return bird_feather_quill_iso;
},
function(){
const dental_amalgam_lamp_iso = (() => {
  // 歯の詰め物を固める青色照射器　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 42, OY = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [30, 38, 62], L = [255, 254, 252];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#1d243b"), WHITE = hx("#fffefd");
  const bodyW = ramp("#dce5f2", 0.44);
  const metal = ramp("#7d8da8", 0.52);
  const glass = ramp("#8cc7f0", 0.44);
  const blueFX = [hx("#1342a8"), hx("#1d72eb"), hx("#3cb6ff"), hx("#8ce3ff"), hx("#d1f8ff")];
  const btn = hx("#3b95f0"), led = hx("#6bf0a4"), beamOut = hx("#1342a8");
  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotSphere(cx, cy, cz, r, mat, id, pat) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rm = r + 1;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ex = X0 - cx, ey = Y0 - cy, ez = -cz;
        const B = ex + ey + ez, C = ex * ex + ey * ey + ez * ez - r * r;
        const D = B * B - 3 * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / 3;
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const nx = (ex + s) / r, ny = (ey + s) / r, nz = (ez + s) / r;
        const l = (nx * LX + ny * LY + nz * LZ) / LL;
        dep[i] = dv; oid[i] = id;
        col[i] = pat ? pat(nx, ny, nz, l, x, y) : mat[shade(l)];
        lin[i] = mat[0];
      }
    }
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 1. Vibrant pulsing 3D volumetric blue curing light cone projecting down-left from bent glass rod tip!
    const tip = [-6.5, 4.5, 11.5];
    const dir = [-0.52, 0.42, -0.74];
    const lenCone = 20.5 + pulse * 2.5;
    const slices = 30;
    for (let k = slices; k >= 0; k--) {
      const u = k / slices;
      const cx = tip[0] + dir[0] * u * lenCone;
      const cy = tip[1] + dir[1] * u * lenCone;
      const cz = tip[2] + dir[2] * u * lenCone;
      const rad = 2.6 + u * (8.6 + pulse * 1.4);
      const wave = Math.sin(u * 11.0 - ph * 4.0) * 0.16;
      plotSphere(cx, cy, cz, rad, blueFX, 1, (nx, ny, nz, l, sx, sy) => {
        const core = Math.max(0, (nx + ny + nz) / 1.732);
        const energy = (1 - u * 0.55) * (0.45 + core * 0.55) + wave + (BAYER[(sy & 3) * 4 + (sx & 3)] / 16 - 0.5) * 0.14;
        if (u < 0.12 && core > 0.5) return WHITE;
        if (energy > 0.78) return WHITE;
        if (energy > 0.56) return blueFX[4];
        if (energy > 0.36) return blueFX[3];
        if (energy > 0.18) return blueFX[2];
        if (energy > 0.04) return blueFX[1];
        return blueFX[0];
      });
    }

    // 2. Curved transparent optical glass light-guide rod arching up then bending cleanly down-left!
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const p0 = [5.5, -1.5, 11.0], p1 = [0.2, -2.5, 25.6], p2 = tip;
      const gx = (1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0];
      const gy = (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1];
      const gz = (1 - u) * (1 - u) * p0[2] + 2 * (1 - u) * u * p1[2] + u * u * p2[2];
      const r = 3.3 - u * 0.25;
      plotSphere(gx, gy, gz, r, glass, 10, (nx, ny, nz, l) => {
        if (u > 0.78) return l > 0.18 ? WHITE : blueFX[3];
        if (Math.abs(nx + ny) < 0.55 && u > 0.42) return pulse > 0.45 ? blueFX[4] : blueFX[3];
        if (l > 0.72) return WHITE;
        return glass[shade(l)];
      });
    }

    // 3. Brushed dark metal swivel ferrule & chrome trim collar connecting rod to handpiece
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      const fx = 5.5 + u * 2.2, fy = -1.5 + u * 0.5, fz = 11.0 - u * 3.8;
      plotSphere(fx, fy, fz, 4.1 + u * 0.4, i === 4 ? bodyW : metal, 15);
    }

    // 4. Slender ergonomic white cordless handpiece body angling down-right
    const hSteps = 22;
    for (let i = 0; i <= hSteps; i++) {
      const u = i / hSteps;
      const hx0 = 7.7 + u * 10.5, hy0 = -1.0 + u * 2.0, hz0 = 7.2 - u * 22.0;
      const r = 4.4 + u * 0.7;
      plotSphere(hx0, hy0, hz0, r, bodyW, 20, (nx, ny, nz, l) => {
        // Rubberized side grip ribs near tail
        if (u > 0.55 && u < 0.85 && nx > 0.25 && Math.sin(u * 42) > 0.3) return metal[1];
        // Molded blue power & mode buttons + tiny glowing green LED dot
        if (u > 0.14 && u < 0.30 && ny > 0.45 && Math.abs(nx) < 0.45) return btn;
        if (u > 0.36 && u < 0.46 && ny > 0.5 && Math.abs(nx) < 0.35) return blueFX[3];
        if (u > 0.04 && u < 0.12 && ny > 0.55 && nx < 0.2) return pulse > 0.3 ? led : metal[1];
        return bodyW[shade(l)];
      });
    }
    // Rounded glossy chrome rear charging base cap
    plotSphere(18.5, 1.2, -15.5, 4.5, metal, 22);

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) {
          // Soft cobalt blue edge around light cone, crisp dark ink around handpiece!
          let isBeam = true;
          for (const d of [-1, 1, -S, S]) if (oid[i + d] && oid[i + d] !== 1) isBeam = false;
          buf[i] = isBeam ? beamOut : OUT;
        }
      }
    }
    // Subtle floating blue light sparkle particles near beam edge
    const sp1 = 0.5 + 0.5 * Math.sin(ph * 2 + 0.3);
    const sp2 = 0.5 + 0.5 * Math.sin(ph * 2 + 2.4);
    for (const [wp, amp] of [[[-18, 12, -2], sp1], [[-10, 16, -12], sp2]]) {
      if (amp <= 0.25) continue;
      const s = proj(wp[0], wp[1], wp[2]);
      const sx = Math.round(s[0]), sy = Math.round(s[1]), r = 1 + Math.round(amp * 1.6);
      if (sx > 4 && sy > 4 && sx < S - 5 && sy < S - 5) {
        buf[sy * S + sx] = WHITE;
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? blueFX[3] : WHITE;
          buf[sy * S + sx - k] = cc; buf[sy * S + sx + k] = cc;
          buf[(sy - k) * S + sx] = cc; buf[(sy + k) * S + sx] = cc;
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
return dental_amalgam_lamp_iso;
},
function(){
const go_stone_bowls_iso = (() => {
  // 碁石が収まる木製の丸い碁笥一対　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 46;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, hi) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 18, 18], L = hi || [255, 224, 178];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#241418"), WHITE = hx("#fffefd"), INNER = hx("#2b120e"), GLINT = hx("#fff4c9");
  const wood = ramp("#994c24", 0.56);
  const blkStone = ramp("#2a2d42", 0.52, [200, 212, 240]);
  const whtStone = ramp("#e6ecf5", 0.32, [255, 254, 253]);
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  function plotEll(cx, cy, cz, rx, ry, rz, M, mat, id, pat) {
    const rm = Math.max(rx, ry, rz) + 1;
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let ox = X0 - cx, oy = Y0 - cy, oz = -cz, dx = 1, dy = 1, dz = 1;
        if (M) {
          const ax = ox, ay = oy, az = oz;
          ox = M[0] * ax + M[3] * ay + M[6] * az;
          oy = M[1] * ax + M[4] * ay + M[7] * az;
          oz = M[2] * ax + M[5] * ay + M[8] * az;
          dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
        }
        const ex = ox / rx, ey = oy / ry, ez = oz / rz;
        const gx = dx / rx, gy = dy / ry, gz = dz / rz;
        const A = gx * gx + gy * gy + gz * gz, B = ex * gx + ey * gy + ez * gz, C = ex * ex + ey * ey + ez * ez - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        let nx = (ex + s * gx) / rx, ny = (ey + s * gy) / ry, nz = (ez + s * gz) / rz;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const lx = ox + s * dx, ly = oy + s * dy, lz = oz + s * dz;
        if (M) {
          const tx = nx, ty = ny, tz = nz;
          nx = M[0] * tx + M[1] * ty + M[2] * tz;
          ny = M[3] * tx + M[4] * ty + M[5] * tz;
          nz = M[6] * tx + M[7] * ty + M[8] * tz;
        }
        const l = (nx * LX + ny * LY + nz * LZ) / LL;
        const c = pat ? pat(lx, ly, lz, nx, ny, nz, l) : mat[shade(l)];
        if (!c) continue;
        dep[i] = dv; oid[i] = id;
        col[i] = c; lin[i] = mat[0];
      }
    }
  }

  // Packed mound of biconvex 3D Go stones nested cleanly inside the open wooden rim!
  const STONES = [
    [-6.2, -2.8, 0], [0.2, -5.8, 0.2], [6.0, -2.5, 0],
    [-5.4, 3.6, 0.1], [0.4, 5.8, 0], [5.6, 3.4, 0.2],
    [-2.7, -0.9, 1.5], [3.1, -0.7, 1.4], [0.2, 2.5, 1.6],
    [0.0, -3.2, 1.3], [0.0, 0.2, 2.4]
  ];

  function drawBowl(cx, cy, cz, isWhite, shimmerX, id) {
    // Plump lathe-turned chestnut wood bowl belly with flat top opening cut!
    plotEll(cx, cy, cz, 13.8, 13.8, 12.0, null, wood, id, (lx, ly, lz, nx, ny, nz, l) => {
      if (lz > 4.8) return 0; // open mouth cut away cleanly
      const grain = Math.sin(lz * 1.4 + Math.hypot(lx, ly) * 0.45) * 0.14;
      const spec = (nx < -0.35 && ny > 0.2 && lz > -3 && lz < 4.0) ? 0.28 : 0;
      return wood[shade(l + grain + spec)];
    });
    // Thick wooden rim lip + dark recessed inner bowl hollow
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      plotEll(cx + Math.cos(a) * 11.8, cy + Math.sin(a) * 11.8, cz + 5.0, 2.1, 2.1, 1.5, null, wood, id + 1);
    }
    plotEll(cx, cy, cz + 3.2, 10.8, 10.8, 1.8, null, [INNER, INNER, INNER, INNER, INNER], id + 2);

    // Glossy biconvex Go stones inside opening
    for (let k = 0; k < STONES.length; k++) {
      const [ox, oy, oz] = STONES[k];
      plotEll(cx + ox, cy + oy, cz + 4.3 + oz, 3.4, 3.4, 1.8, null, isWhite ? whtStone : blkStone, id + 3, (lx, ly, lz, nx, ny, nz, l) => {
        if (isWhite) {
          const sx = cx + ox + lx;
          if (Math.abs(sx - shimmerX) < 1.9) return WHITE;
          if (l > 0.72) return WHITE;
          return whtStone[shade(l)];
        }
        return l > 0.78 ? blkStone[4] : blkStone[shade(l)];
      });
    }
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    const lidLift = 8.4 + Math.sin(ph) * 2.8;
    const lidTilt = -0.32 - Math.sin(ph) * 0.12;
    const shimmerX = 0 + (t / N) * 32;
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 1. Tucked chestnut lid leaning upright behind left black-stone bowl
    plotEll(-19.5, -8.5, 4.5, 11.0, 11.0, 3.6, Ry(1.08), wood, 1, (lx, ly, lz, nx, ny, nz, l) => {
      if (lz < -0.5) return 0;
      const grain = Math.sin(lx * 0.8 + ly * 0.3) * 0.12;
      return wood[shade(l + grain)];
    });

    // 2. Left chestnut Go bowl packed with obsidian-black slate stones (slightly back-left)
    drawBowl(-11.8, -2.8, -3.5, false, -99, 10);

    // 3. Right chestnut Go bowl packed with gleaming pearl-white shell stones (foreground!)
    drawBowl(11.8, 5.2, -4.5, true, shimmerX, 20);

    // 4. Floating / gently lifted domed chestnut wooden lid hovering above right white-stone bowl
    plotEll(13.2, 3.6, 8.2 + lidLift, 12.6, 12.6, 4.8, Rx(lidTilt), wood, 30, (lx, ly, lz, nx, ny, nz, l) => {
      if (lz < -0.8) return 0;
      const grain = Math.sin(lx * 0.7 + ly * 0.35) * 0.12;
      const spec = (nx < -0.3 && ny > 0.25 && nz > 0.5) ? 0.30 : 0;
      return wood[shade(l + grain + spec)];
    });

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Warm gleaming sparkles dancing off the pearl-white Go stones
    const sp1 = 0.5 + 0.5 * Math.sin(ph * 2 + 0.5);
    const sp2 = 0.5 + 0.5 * Math.sin(ph * 2 + 3.0);
    for (const [wp, amp, cc] of [[[8.5, 5.5, 4.0], sp1, GLINT], [[14.5, 3.0, 3.5], sp2, whtStone[2]]]) {
      if (amp <= 0.35) continue;
      const s = proj(wp[0], wp[1], wp[2]);
      const sx = Math.round(s[0]), sy = Math.round(s[1]), r = 1 + Math.round(amp * 2.0);
      if (sx > 4 && sy > 4 && sx < S - 5 && sy < S - 5) {
        buf[sy * S + sx] = WHITE;
        for (let k = 1; k <= r; k++) {
          const ccc = k === r ? cc : WHITE;
          buf[sy * S + sx - k] = ccc; buf[sy * S + sx + k] = ccc;
          buf[(sy - k) * S + sx] = ccc; buf[(sy + k) * S + sx] = ccc;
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
return go_stone_bowls_iso;
},
function(){
const capsule_coffee_pod_machine_iso = (() => {
  // 小カプセルを落とす濃縮珈琲抽出機　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 49;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 18, 28], L = [255, 248, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.66)].map(pack);
  }

  const OUT = hx("#24151e"), WHITE = hx("#fffefd"), MIST = hx("#f4f2fc"), MIST_L = hx("#a8a0bd");
  const red = ramp("#cf2d38", 0.54);
  const blk = ramp("#323447", 0.52);
  const metal = ramp("#a4b0c7", 0.48);
  const cupW = ramp("#e6ecf5", 0.36);
  const coffee = ramp("#592b15", 0.50);
  const crema = hx("#cc7d3d");
  const pod = ramp("#e0a13e", 0.48);
  const led = hx("#6ef0a4");
  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], mist = [];
  function box(cx, cy, cz, a, b, c, mat, id, M, pat) {
    prims.push({ k: 0, t: [cx, cy, cz], a, b, h: c, mat, id, M, pat, r: Math.hypot(a, b, c) + 0.4 });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, id, pat) {
    prims.push({ k: 1, t: [cx, cy, (z0 + z1) * 0.5], z0: -(z1 - z0) * 0.5, z1: (z1 - z0) * 0.5, r0, r1, mat, id, pat, r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5) + 0.4 });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, id) {
    prims.push({ k: 2, t: [cx, cy, cz], rx, ry, rz, mat, id, r: Math.max(rx, ry, rz) + 0.4 });
  }

  function addSteam(p, h, ph, seed) {
    const s = proj(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      const u = k / h;
      const cyc = (u - ph + 10) % 1;
      if (cyc > 0.78) continue;
      const x = Math.round(s[0] + Math.sin(u * 5.8 - ph * Math.PI * 2 + seed) * 1.8);
      mist.push([x, Math.round(s[1] - k)]);
      if (k < h - 4) mist.push([x + 1, Math.round(s[1] - k)]);
    }
  }

  function render(t) {
    const ph = t / N;
    const wave = Math.sin(ph * Math.PI * 2);
    prims = []; mist = [];

    // 1. Rear translucent charcoal water reservoir tank with silver water-level band
    box(9.5, -6.5, 4.0, 5.2, 6.8, 13.5, blk, 1, null, (lx, ly, lz, nx, ny, nz, l) => {
      if (lz > 3.2 && lz < 4.8 && (nx > 0.5 || ny > 0.5)) return metal[2];
      return blk[shade(l)];
    });

    // 2. Lower matte charcoal drip tray base platform extending forward-left under cup
    box(-1.5, 1.5, -10.8, 14.5, 11.2, 2.2, blk, 2, null, (lx, ly, lz, nx, ny, nz, l) => {
      if (nz > 0.5 && lx < 1.5) return ((Math.round(lx + ly) % 3) === 0) ? blk[0] : metal[3];
      return blk[shade(l)];
    });

    // 3. Glossy enamel crimson-red curved C-shaped machine chassis!
    box(4.0, -0.5, 4.0, 5.5, 7.6, 13.5, red, 10);
    box(-4.2, 2.2, 11.8, 7.8, 7.0, 5.2, red, 10, null, (lx, ly, lz, nx, ny, nz, l) => {
      if (ny > 0.5 && lx > -3.5 && lx < -1.0 && Math.abs(lz) < 1.4) return led; // green status LED
      return red[shade(l)];
    });
    // Rounded glossy crimson nose curve overhanging the espresso cup
    ell(-11.5, 2.2, 11.8, 3.8, 6.9, 5.1, red, 10);
    // Lower curved crimson accent collar at spine base
    box(3.5, 0.2, -5.8, 6.2, 7.8, 3.2, red, 10);

    // 4. Capsule hatch, dropping copper-gold pod & hinged chrome silver lever on top!
    box(-2.5, 1.2, 17.5, 4.2, 3.8, 1.2, blk, 15);
    const podDrop = Math.max(0, wave) * 2.2;
    cyl(-2.5, 1.2, 16.5 - podDrop, 20.4 - podDrop, 2.6, 2.9, pod, 16);
    box(-1.5, 1.2, 20.8 + wave * 1.1, 6.4, 1.8, 1.0, metal, 17, Ry(wave * 0.14));

    // 5. Chrome & black brew nozzle spout beneath overhanging red head
    cyl(-7.8, 3.8, 4.2, 6.8, 1.8, 2.2, metal, 20);
    cyl(-7.8, 3.8, 2.6, 4.2, 1.1, 1.6, blk, 21);

    // 6. Flowing animated dark espresso stream pouring cleanly into white cup
    for (let z = -2.2; z <= 2.4; z += 0.9) {
      const ripple = Math.abs(Math.sin(z * 1.8 + t * 0.9)) > 0.72;
      ell(-7.8, 3.8, z, 0.95, 0.95, 0.95, ripple ? [crema, crema, crema, crema, WHITE] : coffee, 25);
    }

    // 7. Small white porcelain demitasse cup resting on drip tray with dark coffee & golden crema!
    cyl(-7.8, 3.8, -8.8, -1.6, 4.4, 5.4, cupW, 30, (lx, ly, lz, nx, ny, nz, l) => {
      if (nz > 0.5) {
        const r = Math.hypot(lx, ly);
        if (r < 4.2) return r < 1.8 ? crema : coffee[shade(l + 0.1)];
        return WHITE;
      }
      return cupW[shade(l)];
    });
    // Cute curved white porcelain cup handle on right side
    for (let i = 0; i < 8; i++) {
      const a = -1.2 + (i / 7) * 2.4;
      ell(-2.5 + Math.cos(a) * 2.4, 3.8 + Math.cos(a) * 1.2, -5.2 + Math.sin(a) * 2.4, 0.9, 0.9, 0.9, cupW, 31);
    }

    // 8. Cute spare metallic copper-gold espresso pod resting beside base on right!
    cyl(11.8, 11.2, -10.8, -6.2, 3.1, 2.6, pod, 40);
    cyl(11.8, 11.2, -11.2, -10.4, 3.8, 3.8, metal, 41);

    // Warm curling steam wisps drifting gently up from the espresso cup
    addSteam([-10.2, 5.5, 0.5], 13, ph, 0.2);
    addSteam([-5.2, 2.0, 0.5], 14, (ph + 0.5) % 1, 1.8);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.t[0] - p.t[1]), by = OY + (p.t[0] + p.t[1]) * 0.5 - p.t[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(S - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(S - 4, Math.ceil(by + ry));
      const far = p.t[0] + p.t[1] + p.t[2] + p.r * 1.75;
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let ox = X0 - p.t[0], oy = Y0 - p.t[1], oz = -p.t[2], dx = 1, dy = 1, dz = 1;
          if (M) {
            const ax = ox, ay = oy, az = oz;
            ox = M[0] * ax + M[3] * ay + M[6] * az;
            oy = M[1] * ax + M[4] * ay + M[7] * az;
            oz = M[2] * ax + M[5] * ay + M[8] * az;
            dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
          }
          let s, nx, ny, nz;
          if (p.k === 0) {
            const a = p.a, b = p.b, c = p.h;
            const pl = [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c];
            let lo = -1e9, hi = 1e9, bi = -1;
            for (let k = 0; k < 24; k += 4) {
              const den = pl[k] * dx + pl[k + 1] * dy + pl[k + 2] * dz;
              const num = pl[k + 3] - (pl[k] * ox + pl[k + 1] * oy + pl[k + 2] * oz);
              if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
              else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
              else if (num < 0) { bi = -1; break; }
              if (hi < lo) { bi = -1; break; }
            }
            if (bi < 0) continue;
            s = hi; nx = pl[bi]; ny = pl[bi + 1]; nz = pl[bi + 2];
          } else if (p.k === 1) {
            const kk = (p.r1 - p.r0) / (p.z1 - p.z0), w0 = p.r0 + kk * (oz - p.z0);
            const A = 2 - kk * kk, B = ox + oy - kk * w0, C = ox * ox + oy * oy - w0 * w0;
            const D = B * B - A * C;
            if (D < 0 || A < 1e-9) continue;
            const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
            const za = p.z0 - oz, zb = p.z1 - oz;
            const lo = sa > za ? sa : za;
            if (sb >= zb) {
              if (zb < lo) continue;
              s = zb; nx = 0; ny = 0; nz = 1;
            } else {
              if (sb < lo) continue;
              s = sb;
              const wx = ox + s, wy = oy + s, r = p.r0 + kk * (oz + s - p.z0);
              const l = Math.hypot(wx, wy, kk * r) || 1;
              nx = wx / l; ny = wy / l; nz = -kk * r / l;
            }
          } else {
            const ex = ox / p.rx, ey = oy / p.ry, ez = oz / p.rz;
            const gx = dx / p.rx, gy = dy / p.ry, gz = dz / p.rz;
            const A = gx * gx + gy * gy + gz * gz, B = ex * gx + ey * gy + ez * gz, C = ex * ex + ey * ey + ez * ez - 1;
            const D = B * B - A * C;
            if (D < 0) continue;
            s = (-B + Math.sqrt(D)) / A;
            nx = (ex + s * gx) / p.rx; ny = (ey + s * gy) / p.ry; nz = (ez + s * gz) / p.rz;
            const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          }
          const dv = X0 + Y0 + 3 * s;
          if (dv <= dep[i]) continue;
          const lx = ox + s * dx, ly = oy + s * dy, lz = oz + s * dz;
          let wnx = nx, wny = ny, wnz = nz;
          if (M) {
            wnx = M[0] * nx + M[1] * ny + M[2] * nz;
            wny = M[3] * nx + M[4] * ny + M[5] * nz;
            wnz = M[6] * nx + M[7] * ny + M[8] * nz;
          }
          const l = (wnx * LX + wny * LY + wnz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.pat ? p.pat(lx, ly, lz, nx, ny, nz, l) : p.mat[shade(l)];
          lin[i] = p.mat[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.4) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + dx, y = my + dy;
        if (x > 2 && y > 2 && x < S - 3 && y < S - 3 && !buf[y * S + x]) buf[y * S + x] = MIST_L;
      }
    }
    for (const [mx, my] of mist) {
      if (mx > 3 && my > 3 && mx < S - 4 && my < S - 4) buf[my * S + mx] = MIST;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return capsule_coffee_pod_machine_iso;
},
function(){
const calligraphy_ruling_pen_iso = (() => {
  // 線の太さをネジで調える烏口製図ペン　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, hi) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 20, 32], L = hi || [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }

  const OUT = hx("#201724"), WHITE = hx("#fffefd");
  const wood = ramp("#a15532", 0.54);
  const steel = ramp("#a8b8d4", 0.50, [250, 252, 255]);
  const brass = ramp("#e0b243", 0.48, [255, 245, 194]);
  const ink = ramp("#3070e0", 0.52, [190, 232, 255]);
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotEll(cx, cy, cz, rx, ry, rz, mat, id, pat) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rm = Math.max(rx, ry, rz) + 1;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    const ax = 1 / rx, ay = 1 / ry, az = 1 / rz;
    const A = ax * ax + ay * ay + az * az;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ex = (X0 - cx) / rx, ey = (Y0 - cy) / ry, ez = -cz / rz;
        const B = ex * ax + ey * ay + ez * az;
        const C = ex * ex + ey * ey + ez * ez - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const nx0 = (ex + s * ax) / rx, ny0 = (ey + s * ay) / ry, nz0 = (ez + s * az) / rz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const l = (nx0 * LX + ny0 * LY + nz0 * LZ) / (nl * LL);
        dep[i] = dv; oid[i] = id;
        col[i] = pat ? pat(nx0 / nl, ny0 / nl, nz0 / nl, l) : mat[shade(l)];
        lin[i] = mat[0];
      }
    }
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    const spread = 1.65 + Math.sin(ph) * 0.95;
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // Axis runs diagonally in 3D from upper-right wood tail (17.5, -12, 15.5) down-left to ink nib (-15.5, 10.5, -14)
    const pStart = [17.5, -12, 15.5], pEnd = [-15.5, 10.5, -14];
    const dVec = [pEnd[0] - pStart[0], pEnd[1] - pStart[1], pEnd[2] - pStart[2]];
    const dLen = Math.hypot(dVec[0], dVec[1], dVec[2]);
    const dir = [dVec[0] / dLen, dVec[1] / dLen, dVec[2] / dLen];
    // Perpendicular blade-split axis oriented nicely across screen width
    let sx = -0.58, sy = -0.56, sz = 0.59;
    const sl = Math.hypot(sx, sy, sz); sx /= sl; sy /= sl; sz /= sl;

    const at = (u, off) => [
      pStart[0] + dVec[0] * u + sx * off,
      pStart[1] + dVec[1] * u + sy * off,
      pStart[2] + dVec[2] * u + sz * off
    ];

    // 1. Turned lacquered rosewood/walnut handle (u = 0..0.52)
    for (let i = 0; i <= 26; i++) {
      const f = i / 26;
      const u = f * 0.52;
      const p = at(u, 0);
      const r = 2.3 + f * 1.6;
      const groove = (Math.abs(f - 0.80) < 0.04 || Math.abs(f - 0.89) < 0.04);
      plotEll(p[0], p[1], p[2], r, r, r, wood, 1, (nx, ny, nz, l) => groove ? wood[0] : wood[shade(l)]);
    }

    // 2. Knurled silver ferrule socket collar (u = 0.50..0.63)
    for (let i = 0; i <= 8; i++) {
      const f = i / 8;
      const u = 0.50 + f * 0.13;
      const p = at(u, 0);
      const r = 4.0 - f * 0.4;
      const knurl = f > 0.25 && f < 0.65 && (i & 1);
      plotEll(p[0], p[1], p[2], r, r, r, steel, 5, (nx, ny, nz, l) => knurl ? steel[1] : steel[shade(l)]);
    }

    // 3. Two curved spring-steel leaf-shaped ruling blades with a real hollow slot splitting them!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 22; i++) {
        const v = i / 22;
        const u = 0.62 + v * 0.36;
        const bulge = Math.sin(v * Math.PI) * 2.2;
        const gap = (0.9 + v * spread) * side;
        const p = at(u, side * bulge + gap);
        const r = 1.65 - v * 0.6;
        plotEll(p[0], p[1], p[2], r, r, r, steel, side < 0 ? 10 : 11);
      }
    }

    // 4. Threaded brass shaft passing across both blades (u = 0.76) + knurled brass thumbscrew wheel!
    const screwSpan = 6.2 + spread * 0.45;
    for (let i = -8; i <= 8; i++) {
      const off = (i / 8) * screwSpan;
      const p = at(0.76, off);
      const thread = ((i + Math.round(ph * 4)) & 1) ? brass[3] : brass[1];
      plotEll(p[0], p[1], p[2], 1.35, 1.35, 1.35, brass, 20, () => thread);
    }
    // Knurled round brass thumbscrew wheel head on upper-left flank
    const knob = at(0.76, screwSpan + 1.2);
    plotEll(knob[0], knob[1], knob[2], 4.2, 4.2, 2.2, brass, 21, (nx, ny, nz, l) => {
      const ang = Math.atan2(ny, nx);
      const tooth = Math.sin(ang * 10 + ph * 4) > 0.2;
      return tooth ? brass[shade(l + 0.2)] : brass[shade(l - 0.15)];
    });
    // Opposite brass retaining nut dot
    const nut = at(0.76, -screwSpan - 0.6);
    plotEll(nut[0], nut[1], nut[2], 1.9, 1.9, 1.9, brass, 22);

    // 5. Jewellike cobalt-blue ink droplet nestled right between the split steel blade tips!
    const inkP = at(0.955, 0);
    const inkR = 3.1 + (spread - 1.2) * 0.55;
    plotEll(inkP[0], inkP[1], inkP[2], inkR, inkR, inkR * 1.15, ink, 30, (nx, ny, nz, l) => {
      if (l > 0.78) return WHITE;
      return ink[shade(l)];
    });
    // Tiny blue ink reservoir sliver inside the blade channel
    for (let i = 0; i <= 6; i++) {
      const p = at(0.80 + i * 0.022, 0);
      plotEll(p[0], p[1], p[2], 1.0, 1.0, 1.0, ink, 31);
    }

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.4) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Crisp glints near wet cobalt-blue ink drop and turning brass screw
    const sp1 = 0.5 + 0.5 * Math.sin(ph * 2);
    const sp2 = 0.5 + 0.5 * Math.sin(ph * 2 + 2.8);
    for (const [wp, amp, cc] of [[at(0.99, -5.0), sp1, ink[4]], [at(0.76, screwSpan + 5.6), sp2, brass[4]]]) {
      if (amp <= 0.35) continue;
      const s = proj(wp[0], wp[1], wp[2]);
      const sx0 = Math.round(s[0]), sy0 = Math.round(s[1]), r = 1 + Math.round(amp * 1.8);
      if (sx0 > 4 && sy0 > 4 && sx0 < S - 5 && sy0 < S - 5) {
        buf[sy0 * S + sx0] = WHITE;
        for (let k = 1; k <= r; k++) {
          const ccc = k === r ? cc : WHITE;
          buf[sy0 * S + sx0 - k] = ccc; buf[sy0 * S + sx0 + k] = ccc;
          buf[(sy0 - k) * S + sx0] = ccc; buf[(sy0 + k) * S + sx0] = ccc;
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
return calligraphy_ruling_pen_iso;
},
function(){
const valet_suit_stand_iso = (() => {
  // バレットスタンド（紳士用背広掛け）　12fps・48コマ（真2:1アイソメ3D）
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 14, 34], L = [255, 244, 218];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231420"), WHITE = hx("#fffdf6");

  function basisZ(ux, uy, uz) {
    let ax = Math.abs(uz) < 0.9 ? 0 : 1, ay = 0, az = Math.abs(uz) < 0.9 ? 1 : 0;
    let xx = ay * uz - az * uy, xy = az * ux - ax * uz, xz = ax * uy - ay * ux;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = uy * xz - uz * xy, yy = uz * xx - ux * xz, yz = ux * xy - uy * xx;
    return [xx, yx, ux, xy, yy, uy, xz, yz, uz];
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = Math.hypot(dx, dy, dz);
      if (L < 0.01) return;
      const M = basisZ(dx / L, dy / L, dz / L);
      const pm = curM, pt = curT;
      curM = M; curT = [a[0], a[1], a[2]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = pm; curT = pt;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    star(p, r, c) {
      const s = scr(p[0], p[1], p[2]);
      sparks.push([s[0], s[1], r, c || hx("#ffe780")]);
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const mah = ramp("#8f3422", 0.60), mahHi = flat("#de7e56"), mahShine = flat("#f2a880");
  const gold = ramp("#d49a28", 0.52), goldHi = flat("#fff8d0");
  const velvet = ramp("#24584a", 0.52), velvetLt = flat("#3e7c6a");
  const wool = ramp("#3a4560", 0.56), woolHi = flat("#6c7ca0"), woolDk = flat("#1e2436");
  const silk = ramp("#9c2238", 0.55), dial = flat("#f2f0f8"), dialSh = flat("#d4d0e0");
  const inkHand = hx("#231420");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sh = -14 + 28 * (0.5 - 0.5 * Math.cos(ph));
    const glossPat = (x, y, z) => {
      const w = Math.abs(x * 0.8 + y * 0.4 + z * 0.25 - sh);
      if (w < 1.3) return mahShine;
      if (w < 2.8) return mahHi;
      return mah;
    };

    // 4-leg arched mahogany pedestal with brass leveling feet (rear hidden foot still present in 3D silhouette)
    const fastP = (x, y, z) => (Math.abs(x * 0.8 + y * 0.4 + z * 0.25 - sh) < 1.3) ? mahShine : mah;
    S.grp(() => {
      const feet = [[14, 0], [-14, 0], [0, 14], [0, -14]];
      for (const [fx, fy] of feet) {
        S.rod([0, 0, 9], [fx * 0.62, fy * 0.62, 3.2], 2.5, 2.0, mah, fastP);
        S.rod([fx * 0.62, fy * 0.62, 3.2], [fx, fy, 1.4], 2.0, 1.5, mah);
        S.cyl(fx, fy, 0, 1.7, 1.8, 1.5, gold);
      }
      // Sculpted octagonal plinth hub
      S.cyl(0, 0, 3.5, 11.5, 5.2, 3.8, mah);
      S.cyl(0, 0, 10.5, 12.0, 4.4, 4.2, gold);
    });

    // Central turned mahogany column with lathe rings & brass bands
    S.line_(() => {
      S.cyl(0, 0, 11.5, 42.5, 2.7, 2.5, mah, glossPat);
      for (const rz of [18, 28, 39]) {
        S.cyl(0, 0, rz, rz + 1.8, 3.8, 3.8, mah);
      }
      S.cyl(0, 0, 20, 21.1, 3.4, 3.4, gold);
      S.cyl(0, 0, 36.5, 37.6, 3.4, 3.4, gold);
    });

    // Lower trouser bar (aligned along X axis with forward offset for depth)
    S.line_(() => {
      S.rod([-15, 7, 24.5], [15, 7, 24.5], 1.55, 1.55, mah, glossPat);
      S.rod([0, 0, 24.5], [0, 7, 24.5], 1.45, 1.45, mah);
      S.ball([-15.8, 7, 24.5], 2.2, gold);
      S.ball([15.8, 7, 24.5], 2.2, gold);
    });

    // Tailored charcoal-navy trousers draped cleanly over the lower rail
    S.line_(() => {
      const trPat = (x, y, z) => {
        if (Math.abs(x + 2.5) < 0.8 || Math.abs(x - 4.8) < 0.8) return woolHi;
        if (Math.abs(x - 1.1) < 0.65 && z < 23.0) return woolDk;
        if (z < 10.5) return woolDk;
        return wool;
      };
      // Rounded draped fold wrapping over bar
      S.rod([-9.5, 7, 25.0], [8.5, 7, 25.0], 2.25, 2.25, wool, trPat);
      // Left leg hanging panel
      S.box(-5.0, 7.0, 17.0, 4.1, 1.9, 8.2, wool, trPat);
      // Right leg hanging panel
      S.box(4.0, 7.0, 17.0, 4.1, 1.9, 8.2, wool, trPat);
      // Neat cuff hems at bottom
      S.box(-5.0, 7.0, 9.8, 4.3, 2.1, 1.1, wool);
      S.box(4.0, 7.0, 9.8, 4.3, 2.1, 1.1, wool);
    });

    // Burgundy silk necktie draped beside trousers on right end of rail
    S.grp(() => {
      S.rod([11.2, 7, 25.2], [11.2, 7.6, 21.0], 1.15, 1.25, silk);
      S.box(11.2, 8.1, 16.5, 1.65, 0.7, 4.5, silk, (x, y, z) => (((Math.round(z) % 4) === 0 && Math.abs(x - 11.2) < 0.7) ? gold : silk));
      S.rod([11.2, 8.1, 12.2], [11.2, 8.1, 9.8], 1.6, 0.3, silk);
    });

    // Mid-level mahogany accessory tray with recessed emerald velvet liner
    S.line_(() => {
      // Support bracket under tray
      S.rod([0, 0, 29.0], [0, -3.5, 33.0], 1.4, 1.4, mah);
      S.box(0, -1.5, 32.8, 12.2, 6.8, 1.1, mah, glossPat);
      // Outer tray walls
      S.box(0, -7.5, 34.4, 12.2, 0.9, 1.3, mah);
      S.box(0, 4.5, 34.4, 12.2, 0.9, 1.3, mah, glossPat);
      S.box(-11.4, -1.5, 34.4, 0.9, 6.8, 1.3, mah);
      S.box(11.4, -1.5, 34.4, 0.9, 6.8, 1.3, mah);
      // Velvet liner
      S.box(0, -1.5, 33.7, 10.6, 5.2, 0.35, velvet, (x, y) => ((Math.round(x + y) % 3 === 0) ? velvetLt : velvet));
    });

    // Gold pocket watch resting in velvet tray + delicate dangling fob chain
    S.line_(() => {
      const wg = (Math.floor(t / 12) % 2 === 0);
      // Tilted watch case standing gently against rear tray edge
      S.rod([-5.2, -3.8, 36.2], [-5.2, -2.0, 35.6], 3.8, 3.8, gold, (x, y, z) => (wg && x < -1.0 && z > 1.2) ? goldHi : gold);
      // Crisp white watch face
      S.rod([-5.2, -2.1, 35.6], [-5.2, -1.65, 35.5], 2.75, 2.75, dial, (x, y, z) => z < -0.5 ? dialSh : dial);
      // Watch crown & bow loop
      S.ball([-5.2, -3.0, 40.5], 1.15, gold);
      // Dangling gold chain draping over front tray rim
      const pts = [[-5.2, -1.0, 34.6], [-6.0, 2.5, 35.2], [-5.4, 5.2, 34.5], [-3.8, 5.6, 31.2], [-1.8, 5.2, 30.8], [-0.4, 4.6, 34.0]];
      for (let i = 1; i < pts.length; i++) S.rod(pts[i - 1], pts[i], 0.55, 0.55, gold);
      // Pair of small brass cufflinks on right side of tray
      S.ball([5.0, -2.2, 34.9], 1.35, gold);
      S.ball([7.8, 0.4, 34.9], 1.2, gold);
    });
    // Tiny dark clock hands on watch dial
    const wc = [-5.2, -1.5, 35.6];
    S.line(wc, [-5.2, -1.5, 37.5], inkHand, 4);
    S.line(wc, [-3.6, -1.5, 36.0], inkHand, 4);

    // Top contoured mahogany coat-hanger shoulder wing bar
    S.line_(() => {
      S.rod([0, 0, 43.0], [-9.0, 0, 41.2], 2.4, 2.1, mah, glossPat);
      S.rod([-9.0, 0, 41.2], [-18.2, 0, 36.2], 2.1, 1.8, mah, glossPat);
      S.ball([-19.0, 0, 35.8], 2.3, mah);
      S.rod([0, 0, 43.0], [9.0, 0, 41.2], 2.4, 2.1, mah, glossPat);
      S.rod([9.0, 0, 41.2], [18.2, 0, 36.2], 2.1, 1.8, mah, glossPat);
      S.ball([19.0, 0, 35.8], 2.3, mah);
      // Center sculpted brass finial collar & knob
      S.cyl(0, 0, 43.0, 46.2, 2.7, 1.9, gold);
      S.ball([0, 0, 47.4], 2.2, gold);
    });

    // Subtle specular sparkles on pocket watch & top brass knob
    S.tw(t, 6, [-7.2, -1.0, 39.2], hx("#ffe780"));
    S.tw(t, 28, [1.8, -0.5, 49.4], hx("#fff8d0"));
  }

  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.15 + 1, ry = K * p.r * 1.02 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = row + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) buf[i] = s[3];
        }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return valet_suit_stand_iso;
},
function(){
const photo_enlarger_darkroom_iso = (() => {
  // 暗室用写真引き伸ばし機　12fps・48コマ（真2:1アイソメ3D）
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [24, 18, 36], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1e1624"), WHITE = hx("#fffefd");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function basisZ(ux, uy, uz) {
    let ax = Math.abs(uz) < 0.9 ? 0 : 1, ay = 0, az = Math.abs(uz) < 0.9 ? 1 : 0;
    let xx = ay * uz - az * uy, xy = az * ux - ax * uz, xz = ax * uy - ay * ux;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = uy * xz - uz * xy, yy = uz * xx - ux * xz, yz = ux * xy - uy * xx;
    return [xx, yx, ux, xy, yy, uy, xz, yz, uz];
  }

  let prims = [], stamps = [], cones = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
      if (L < 0.01) return;
      const pm = curM, pt = curT;
      curM = basisZ(dx / L, dy / L, dz / L); curT = [a[0], a[1], a[2]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = pm; curT = pt;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      const P = p.pl, plen = P.length;
      if (M) {
        for (let i = 0; i < plen; i += 4) {
          const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
      } else {
        for (let i = 0; i < plen; i += 4) {
          const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
          if (hi < lo) return false;
        }
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  const wood = ramp("#9a5c36", 0.56), woodDk = ramp("#723f24", 0.52);
  const steel = ramp("#384256", 0.56), chrome = ramp("#b4c2d8", 0.52);
  const bellows = ramp("#28293a", 0.58);
  const red = ramp("#df3c3a", 0.45), redGlow = flat("#ff8a6e"), redDeep = flat("#a81e2c"), redCore = flat("#ffc8b4");
  const expGlow = flat("#fff4c4"), expMid = flat("#f2d06b"), expCore = flat("#ffffff"), expRim = flat("#bfa05a");
  const paperW = flat("#f6f2df"), paperW2 = flat("#fffef0"), paperR = flat("#e68880"), paperR2 = flat("#ffc8bc");
  const mountW = flat("#928674"), mountR = flat("#824448");
  const film = flat("#543a2c");

  function build(t) {
    const wave = Math.sin((t / N) * Math.PI * 2);
    const whitePhase = t < 24;
    const strength = 0.28 + 0.72 * Math.abs(wave);

    // 1. Thick walnut wooden baseboard + 4 rubber feet (2 rear hidden feet skipped)
    const woodPat = (x, y, z, _, nz) => {
      if (nz > 0.5 && (Math.floor(x + y * 0.4) % 7 === 0)) return woodDk;
      return wood;
    };
    S.grp(() => {
      S.box(0, 0, 3.6, 17.5, 14.5, 2.5, wood, woodPat);
      S.cyl(-14, 11, 0, 1.4, 2.2, 2.2, bellows);
      S.cyl(14, 11, 0, 1.4, 2.2, 2.2, bellows);
      S.cyl(14, -11, 0, 1.4, 2.2, 2.2, bellows);
    });

    // 2. Metal easel frame & latent photo print paper on front-left of baseboard
    const px0 = -5.0, py0 = 1.8;
    S.line_(() => {
      S.box(px0, py0, 6.7, 9.5, 8.2, 0.7, steel);
      S.box(px0, py0, 7.1, 8.1, 6.8, 0.45, paperW, (x, y) => {
        const d = Math.hypot(x - px0, y - py0);
        const m1 = (y > py0 - 1.5) && (Math.abs(x - (px0 - 2.0)) < (y - (py0 - 1.5)) * 0.7);
        const m2 = (y > py0 - 0.5) && (Math.abs(x - (px0 + 2.2)) < (y - (py0 - 0.5)) * 0.8);
        if (whitePhase) return (m1 || m2) ? mountW : (d < 4.5 + strength * 2.5 ? paperW2 : paperW);
        return (m1 || m2) ? mountR : (d < 4.0 + strength * 2.5 ? paperR2 : paperR);
      });
      // Crisp silver masking blades (front & right + outer frame)
      S.box(px0, py0 - 6.8, 7.55, 8.4, 0.45, 0.25, chrome);
      S.box(px0, py0 + 6.8, 7.55, 8.4, 0.45, 0.25, chrome);
    });

    // 3. Heavy rear-right flange & tilted upright steel girder column
    S.line_(() => {
      S.box(10.2, -7.2, 7.0, 4.6, 4.2, 1.3, steel);
      S.ball([7.8, -5.0, 8.4], 0.9, chrome);
      S.ball([12.6, -9.2, 8.4], 0.9, chrome);
      // Glowing pilot indicator dot on base flange
      S.ball([8.8, -3.8, 8.2], 1.1, whitePhase ? expGlow : redGlow);
      // Main slanted steel column rising toward upper rear-right (with chrome gear-rack teeth stripe in pat)
      S.rod([10.5, -7.5, 7.8], [13.2, -10.0, 48.0], 2.9, 2.7, steel, (lx, ly, lz) => {
        if (lx < -1.1 && lz > 3.5 && lz < 37.5 && ((lz % 4.6) < 1.2)) return chrome;
        return steel;
      });
      // Top cap on column
      S.cyl(13.2, -10.0, 47.6, 49.4, 3.2, 3.0, chrome);
    });

    // 4. Carriage clamp, chrome crank knobs & twin cantilevered arms
    const hx = -5.0, hy = 1.8;
    S.line_(() => {
      S.box(11.6, -8.5, 36.5, 3.6, 3.4, 3.6, steel);
      // Twin cantilevered support arms reaching forward-left to head
      S.rod([10.5, -7.5, 38.2], [hx + 3.2, hy - 2.8, 36.5], 1.5, 1.3, steel);
      S.rod([10.5, -7.5, 33.8], [hx + 3.2, hy - 2.8, 31.8], 1.25, 1.15, steel);
      // Chrome height-locking crank knob on right
      S.rod([14.5, -8.5, 36.5], [17.4, -8.5, 36.5], 0.9, 0.9, chrome);
      S.cyl(17.4, -8.5, 34.6, 38.4, 1.9, 1.9, chrome);
      // Chrome focus knob near head carriage
      S.rod([1.5, -2.5, 29.8], [4.0, -0.5, 29.8], 0.75, 0.75, chrome);
      S.ball([4.6, 0.0, 29.8], 1.9, chrome);
    });

    // 5. Enlarger head: domed lamp house, negative carrier, bellows, lens
    const slitMat = whitePhase ? (strength > 0.45 ? expGlow : expMid) : (strength > 0.45 ? redGlow : red);
    S.line_(() => {
      // Domed lamp house with glowing louvered cooling vents
      S.cyl(hx, hy, 36.5, 42.2, 6.8, 5.2, steel, (x, y, z) => {
        if ((z > 37.5 && z < 38.3) || (z > 39.4 && z < 40.2) || (z > 41.2 && z < 41.9)) return slitMat;
        return steel;
      });
      S.ell(hx, hy, 42.2, 5.2, 5.2, 4.0, steel);
      // Horizontal negative carrier stage + film strip peeking out left
      S.box(hx, hy, 35.6, 7.6, 6.8, 1.2, steel, (x, y, z) => (z > 35.1 && z < 35.9) ? (whitePhase ? expCore : redGlow) : steel);
      S.box(hx - 9.2, hy + 0.5, 35.6, 2.2, 3.0, 0.35, film);
      // Ribbed accordion bellows (stacked bevelled tiers)
      S.box(hx, hy, 33.4, 5.6, 5.6, 0.92, bellows);
      S.box(hx, hy, 31.5, 4.6, 4.6, 0.92, bellows);
      S.box(hx, hy, 29.6, 5.6, 5.6, 0.92, bellows);
      S.box(hx, hy, 27.8, 4.6, 4.6, 0.92, bellows);
      // Chrome enlarger lens barrel & glowing bottom glass face
      S.cyl(hx, hy, 24.4, 27.6, 3.3, 3.6, chrome);
      S.cyl(hx, hy, 23.8, 24.5, 2.6, 2.6, whitePhase ? expCore : redCore);
    });

    // 6. Swing-out red safelight filter disc (swings under lens on red phase!)
    S.line_(() => {
      if (whitePhase) {
        S.rod([hx - 2.8, hy + 2.8, 26.2], [hx - 7.8, hy + 6.8, 25.0], 0.65, 0.65, chrome);
        S.cyl(hx - 8.2, hy + 7.2, 23.0, 26.2, 2.4, 2.4, red);
      } else {
        S.rod([hx - 2.8, hy + 2.8, 26.2], [hx - 1.8, hy + 1.8, 22.8], 0.65, 0.65, chrome);
        S.cyl(hx, hy, 22.0, 23.1, 3.5, 3.5, red, () => redGlow);
      }
    });

    // Pass projected light cone parameters for crisp Bayer-dithered opaque beam!
    const topP = scr(hx, hy, 23.2), botP = scr(px0, py0, 7.6);
    cones.push({ topP, botP, whitePhase, strength });
  }

  function render(t) {
    prims = []; stamps = []; cones = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.12 + 1, ry = K * p.r * 1.00 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = row + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, 0, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // Crisp opaque Bayer-dithered exposure light cone (NO alpha!)
    const fOdd = t & 1;
    for (const c of cones) {
      const y0 = c.topP[1], y1 = c.botP[1] + 2, cx = c.topP[0];
      const dTop = c.topP[2];
      for (let y = y0; y <= y1; y++) {
        if (y < 3 || y >= size - 3) continue;
        const q = (y - y0) / Math.max(1, y1 - y0);
        const hw = 2.6 + q * 9.8;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          if (x < 3 || x >= size - 3) continue;
          const u = Math.abs(x - cx) / hw;
          const b = BAYER[((y & 3) << 2) | ((x + fOdd) & 3)] / 16;
          const keep = u < 0.56 || b < (1.0 - u) * 2.0 * (0.45 + c.strength * 0.5);
          if (!keep) continue;
          const i = y * size + x;
          // Allow cone to softly veil easel paper while staying behind lens/head
          if (col[i] && dep[i] > dTop + 2.5) continue;
          if (q > 0.78 && b > 0.35 + c.strength * 0.45 && col[i]) continue;
          if (c.whitePhase) {
            buf[i] = u < 0.25 && c.strength > 0.38 ? expCore[0] : (u < 0.58 ? (b < 0.45 ? expGlow[0] : expMid[0]) : expRim[0]);
          } else {
            buf[i] = u < 0.25 && c.strength > 0.38 ? redCore[0] : (u < 0.58 ? (b < 0.45 ? redGlow[0] : red[2]) : redDeep[0]);
          }
          if (!col[i]) col[i] = buf[i];
        }
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return photo_enlarger_darkroom_iso;
},
function(){
const doppler_wave_rings_iso = (() => {
  // ドップラー効果・波紋模型　12fps・36コマ（真2:1アイソメ3Dトーラス群）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [20, 22, 54], L = [235, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#181a30"), WAVEO = hx("#1c2b5c"), WHITE = hx("#ffffff");
  const red = ramp("#dc383c", 0.55);
  const blueDeep = ramp("#264ea0", 0.50), blueMid = ramp("#2e7ce0", 0.42), blueHi = ramp("#5cd0ff", 0.32), blueIce = ramp("#b4f4ff", 0.25);
  const arrow = ramp("#e84848", 0.48), axisMat = ramp("#4a64a4", 0.45);
  const slab = ramp("#2c3862", 0.50), slabHi = ramp("#3c5088", 0.42);

  function basisZ(ux, uy, uz) {
    let ax = Math.abs(uz) < 0.9 ? 0 : 1, ay = 0, az = Math.abs(uz) < 0.9 ? 1 : 0;
    let xx = ay * uz - az * uy, xy = az * ux - ax * uz, xz = ax * uy - ay * ux;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = uy * xz - uz * xy, yy = uz * xx - ux * xz, yz = ux * xy - uy * xx;
    return [xx, yx, ux, xy, yy, uy, xz, yz, uz];
  }

  let prims = [], nid = 0, gid = 0;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid;
    prims.push(o);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
    if (L < 0.01) return;
    add(1, { M: basisZ(dx / L, dy / L, dz / L), t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat });
  }
  // True 3D isometric torus wave ring placed horizontally in XY plane at height z
  function ring3D(cx, cy, cz, R, tubeR, age, frontAng) {
    const segs = Math.max(24, Math.round(R * 2.9));
    gid = ++nid;
    const fadeSkip = age > 0.88;
    for (let i = 0; i < segs; i++) {
      if (fadeSkip && (i % 4 === 1)) continue;
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = cx + ca * R, py0 = cy + sa * R;
      // Front direction is screen-right (+x, -y) -> dot with (0.707, -0.707)
      const front = (ca * 0.707 - sa * 0.707) * 0.5 + 0.5;
      let mat;
      if (age < 0.25) mat = front > 0.45 ? blueIce : blueHi;
      else if (age < 0.58) mat = front > 0.60 ? blueIce : (front > 0.28 ? blueHi : blueMid);
      else mat = front > 0.66 ? blueHi : (front > 0.34 ? blueMid : blueDeep);
      // Slight crest height boost on compressed leading front!
      const hz = cz + front * (1.2 - age * 0.8);
      const rr = tubeR * (0.9 + front * 0.32);
      ell(px0, py0, hz, rr, rr, rr * 0.82, mat);
    }
    gid = 0;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
    hs = s;
    return true;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0;
    const cycle = (t % N) / N;
    const numRings = 5;
    // Direction of source motion: screen-right (+x, -y) in true isometric horizontal plane!
    const ux = 0.7071, uy = -0.7071;
    const srcD = 6.2; // source sits right-of-center so rings stretch clearly trailing left!
    const sx = srcD * ux, sy = srcD * uy;

    for (let k = 0; k < numRings; k++) {
      const age = (k + (cycle * numRings) % 1) / numRings;
      const d = srcD - age * 12.2;
      const cx = d * ux, cy = d * uy;
      const r = 2.8 + age * 14.5;
      const tubeR = age < 0.3 ? 1.4 : (age < 0.65 ? 1.2 : 1.0);
      ring3D(cx, cy, -1.0, r, tubeR, age, 0);
      // Tiny emitter trail marker bead on the axis line
      if (age > 0.16) {
        ell(cx, cy, -0.5, 1.25, 1.25, 0.95, k % 2 ? axisMat : slabHi);
      }
    }

    // Crisp red 3D velocity arrow pointing forward-right from moving source
    const bob = Math.sin((t / N) * Math.PI * 2) * 0.8;
    const a0 = [sx + ux * 4.8, sy + uy * 4.8, 0.2];
    const a1 = [sx + ux * (9.2 + bob), sy + uy * (9.2 + bob), 0.2];
    const a2 = [sx + ux * (13.4 + bob), sy + uy * (13.4 + bob), 0.2];
    gid = ++nid;
    rod(a0, a1, 1.15, 1.15, arrow);
    rod(a1, a2, 3.0, 0.25, arrow);
    gid = 0;

    // Compressed wave crest highlight arc hugging just in front of source
    const pulse = (t % 18) < 9 ? 1.0 : 0.0;
    for (let k = -2; k <= 2; k++) {
      const ang = k * 0.28;
      const dx = Math.cos(ang) * ux - Math.sin(ang) * uy;
      const dy = Math.sin(ang) * ux + Math.cos(ang) * uy;
      ell(sx + dx * (6.2 + pulse * 0.6), sy + dy * (6.2 + pulse * 0.6), 0.4, 0.95, 0.95, 0.95, blueIce);
    }

    // Glossy pulsing 3D red emitting sphere sitting cleanly above the rings!
    const sr = 4.6 + 0.35 * Math.sin((t / 18) * Math.PI * 2);
    ell(sx, sy, 1.2, sr, sr, sr, red);

    // Subtle floating blue highlight base ring connecting source center to wave plane
    ell(sx, sy, -1.6, 2.2, 2.2, 0.9, slab);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bc = p.bc || p.c;
      const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = bc[0] + bc[1] + bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sxp = (x + 0.5 - OX) / K, syp = (y + 0.5 - OY) / K;
          const X0 = syp + sxp * 0.5, Y0 = syp - sxp * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // Clean dark outline around sphere & arrow, deep navy outline around rings
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        const j = col[i - 1] ? i - 1 : col[i + 1] ? i + 1 : col[i - size] ? i - size : col[i + size] ? i + size : 0;
        if (j) buf[i] = (lin[j] === red[0] || lin[j] === arrow[0]) ? OUT : WAVEO;
      }
    }
    // Crisp specular pinpoint on red emitter sphere
    const gx = Math.round(OX + (sx - sy) - 1.5), gy = Math.round(OY + (sx + sy) * 0.5 - 3.0);
    if (gx >= 3 && gy >= 3 && gx < size - 3 && gy < size - 3) buf[gy * size + gx] = WHITE;
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return doppler_wave_rings_iso;
},
function(){
const subway_ventilation_grate_iso = (() => {
  // 地下鉄換気グレーチング格子と舞い上がる落ち葉　12fps・48コマ（真2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [22, 20, 38], L = [235, 245, 255];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#201c2a"), WINDL = hx("#6c90b2"), WINDM = hx("#b8e2fa"), WINDW = hx("#f2fbff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ribbons = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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

  const stone = ramp("#7d849a", 0.50), stoneDk = flat("#3b3f52"), stoneHi = ramp("#a4acbe", 0.35);
  const iron = ramp("#424a62", 0.58), ironLt = flat("#8b97b4");
  const shaft = flat("#121626"), glow1 = flat("#2b4662"), glow2 = flat("#4e789c");
  const moss = ramp("#4f8446", 0.45);
  const leaf = ramp("#eef2fa", 0.34), leafVein = flat("#9aa2ba");

  function addWind(bx, by, bz, h, f, seed) {
    const p0 = scr(bx, by, bz);
    for (let k = 0; k < h; k++) {
      const prog = ((k / h) + (f / N) + seed * 0.27) % 1;
      if (prog < 0.14 || prog > 0.78) continue;
      const sway = Math.sin(k * 0.35 - f * Math.PI / 12 + seed * 2.1) * (1.2 + k * 0.04);
      ribbons.push([Math.round(p0[0] + sway), p0[1] - k, prog > 0.28 && prog < 0.62 ? WINDW : WINDM]);
    }
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Thick isometric cobblestone sidewalk curb block with recessed subway shaft
    const cobblePat = (x, y, z, _, nz) => {
      if (nz > 0.5) {
        const row = Math.floor((y + 18) / 5.5);
        const shift = (row % 2) * 4.5;
        const mH = Math.abs(((y + 18) % 5.5) - 0) < 0.55;
        const mV = Math.abs(((x + 18 + shift) % 9.0) - 0) < 0.55;
        if (mH || mV) return stoneDk;
        if ((Math.round(x * 3 + y * 5) % 13) === 0) return stoneHi;
        return stone;
      }
      if (z < 1.2) return stoneDk;
      if (Math.abs(x % 9.5) < 0.6 || Math.abs(y % 9.5) < 0.6) return stoneDk;
      return stone;
    };
    const shaftPat = (x, y, z, _, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x, y);
        if (d < (pulse > 0.45 ? 7.5 : 5.0)) return ((Math.round(x + t * 0.5) & 3) === 0) ? glow2 : glow1;
        return shaft;
      }
      return shaft;
    };

    // Base slab beneath shaft + 4 thick sidewalk curb borders framing the recessed grate!
    S.grp(() => {
      S.box(0, 0, 1.4, 15.6, 14.2, 1.4, stone, shaftPat);
      S.box(0, -11.6, 4.8, 15.6, 2.6, 3.4, stone, cobblePat);
      S.box(0, 11.6, 4.8, 15.6, 2.6, 3.4, stone, cobblePat);
      S.box(-12.8, 0, 4.8, 2.8, 9.2, 3.4, stone, cobblePat);
      S.box(12.8, 0, 4.8, 2.8, 9.2, 3.4, stone, cobblePat);
      // Small moss tufts in sidewalk stone joints
      S.ball([-10.2, 9.8, 8.4], 1.1, moss);
      S.ball([9.5, -9.8, 8.4], 1.0, moss);
    });

    // 2. Heavy dark cast-iron ventilation grate collar & raised 3D bars
    S.line_(() => {
      // Heavy iron perimeter rim seated cleanly around recess
      S.box(0, -8.4, 7.6, 10.2, 0.95, 1.0, iron);
      S.box(0, 8.4, 7.6, 10.2, 0.95, 1.0, iron);
      S.box(-9.4, 0, 7.6, 0.95, 7.6, 1.0, iron);
      S.box(9.4, 0, 7.6, 0.95, 7.6, 1.0, iron);
      // Corner bolt rivets
      for (const rx of [-8.8, 8.8]) for (const ry of [-8.4, 8.4]) {
        S.ball([rx, ry, 8.8], 0.65, ironLt);
      }
      // Thick longitudinal X-bars and cross Y-bars showing dark shaft between them!
      for (let k = -1; k <= 1; k++) {
        S.box(0, k * 3.8, 7.7, 8.6, 0.55, 0.7, iron);
      }
      for (let k = -2; k <= 2; k++) {
        S.box(k * 3.2, 0, 7.55, 0.52, 7.6, 0.8, iron);
      }
    });

    // 3. Updraft wind ribbons ascending out of the grate slots!
    addWind(-5.5, -2.5, 9, 25, t, 0.0);
    addWind(0, 0, 10, 17, t, 0.4);
    addWind(5.5, -1, 9, 23, t, 0.75);
    addWind(-2, 4, 9, 19, t, 1.15);

    // 4. Single cupped 3D white fallen leaf fluttering gracefully upward on the wind!
    const lx = Math.sin(ph) * 4.5;
    const ly = Math.cos(ph * 1.5) * 2.2 - 0.8;
    const lz = 24.5 + Math.cos(ph * 2) * 3.5;
    const rot = mul(Rz(Math.sin(ph) * 0.6 + 0.35), Rx(-0.55 + Math.sin(ph * 2) * 0.25));
    S.line_(() => {
      S.rot(rot, [0, 0, 0], [lx, ly, lz]);
      // Sculpted organic white leaf blade with midrib vein & curved stem
      S.ell(0, 0, 0, 6.2, 3.6, 0.85, leaf, (x, y) => {
        const taper = 1.0 - Math.max(0, x) * 0.08;
        if (Math.abs(y) > 3.6 * taper) return null;
        if (Math.abs(y) < 0.55 && x > -4.5 && x < 4.5) return leafVein;
        if (Math.abs(Math.abs(y) - (x * 0.45 + 1.5)) < 0.35 && Math.abs(y) < 2.8) return leafVein;
        return leaf;
      });
      S.ell(4.5, 0, 0.2, 2.8, 1.8, 0.7, leaf);
      S.box(-6.8, 0.2, 0.1, 1.9, 0.45, 0.45, leafVein);
      S.end();
    });
  }

  function render(t) {
    prims = []; ribbons = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.24 + 1, ry = K * p.r * 1.1 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = row + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, 0, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Crisp solid updraft wind ribbons + subtle slate edge
    for (const [rx, ry, c] of ribbons) {
      if (rx < 4 || ry < 4 || rx >= size - 4 || ry >= size - 4) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0]]) {
        const j = ry * size + rx + dx;
        if (!buf[j]) buf[j] = WINDL;
      }
      buf[ry * size + rx] = c;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return subway_ventilation_grate_iso;
},
function(){
const glacier_blue_serac_iso = (() => {
  // 蒼白い氷河のセラック氷塔　12fps・48コマ（真2:1アイソメ3D地形ブロック）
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
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [16, 30, 74], L = [235, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#18203c"), WHITE = hx("#ffffff"), ICESPK = hx("#b4ebff");

  let prims = [], sparks = [], motes = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ pl, bc: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  // Sharp faceted crystal pyramid spire with n angled planes + flat bottom cap
  function spire(cx, cy, z0, z1, rx, ry, sides, rotOff, mat, pat) {
    const h = z1 - z0;
    const pls = [0, 0, -1, -z0];
    for (let i = 0; i < sides; i++) {
      const a0 = rotOff + (i / sides) * Math.PI * 2;
      const a1 = rotOff + ((i + 1) / sides) * Math.PI * 2;
      const x0 = cx + Math.cos(a0) * rx, y0 = cy + Math.sin(a0) * ry;
      const x1 = cx + Math.cos(a1) * rx, y1 = cy + Math.sin(a1) * ry;
      const tx = cx + 0.1 * (x0 - cx), ty = cy + 0.1 * (y0 - cy);
      // Outward normal via cross product (p1-p0) x (peak - p0)
      const ux = x1 - x0, uy = y1 - y0, uz = 0;
      const vx = cx - x0, vy = cy - y0, vz = h;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * x0 + ny * y0 + nz * z0;
      pls.push(nx, ny, nz, d);
    }
    const r = Math.hypot(Math.max(rx, ry), h * 0.65);
    add({ pl: pls, bc: [cx, cy, z0 + h * 0.4], r, mat, pat });
  }
  function star(p, r) {
    const s = scr(p[0], p[1], p[2]);
    sparks.push([s[0], s[1], r]);
  }
  function tw(f, at, p) { const t = (f - at + N) % N; if (t < 8) star(p, [0, 1, 2, 2, 2, 1, 0, 0][t]); }

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.34 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const ice = ramp("#459ce0", 0.58), iceLt = ramp("#78ccfa", 0.44), snow = ramp("#e8f7ff", 0.25);
  const glintA = flat("#e4f9ff"), glintW = flat("#ffffff"), crev = flat("#101e40");

  function render(t) {
    prims = []; sparks = []; motes = []; nid = 0; gid = 0; strong = false;
    const ph = (t / N);
    const sweep1 = -24 + ph * 64;
    const sweep2 = -24 + ((ph + 0.5) % 1) * 64;

    const icePat = (sw, base) => (x, y, z, nz) => {
      const d = Math.abs((x * 0.55 - y * 0.45 + z * 0.72) - sw);
      if (d < 1.2 && z > 10) return glintW;
      if (d < 2.6 && z > 9) return glintA;
      if (z > 28) return iceLt;
      return base;
    };
    const blockPat = (x, y, z, nz) => {
      if (nz > 0.5) return ((Math.round(x * 3 + y * 5) % 11 === 0) ? iceLt : snow);
      const d = Math.abs((x * 0.55 - y * 0.45 + z * 0.72) - sweep1);
      if (d < 1.5) return glintA;
      if (z < 2.2) return crev;
      if (Math.abs(z - 5.2) < 0.7) return iceLt;
      return ice;
    };

    // 1. Thick isometric glacier terrain block split by deep blue crevasse fissure!
    strong = true;
    box(-8.5, 0, 5.2, 8.2, 16.0, 5.2, ice, blockPat);
    box(8.8, 0, 5.2, 7.2, 16.0, 5.2, ice, blockPat);
    // Deep recessed dark-blue glacier crevasse bridge floor
    box(0.5, -1.0, 2.5, 2.6, 15.2, 2.5, crev);

    // 2. Jagged towering multi-faceted serac crystal spires!
    // Central heroic tall serac spire
    spire(-4.5, -3.5, 9.0, 48.0, 8.8, 7.8, 5, 0.35, iceLt, icePat(sweep1, iceLt));
    // Rear-right sharp spire
    spire(8.5, -7.5, 9.0, 38.0, 7.2, 6.8, 5, 0.9, ice, icePat(sweep2, ice));
    // Left sharp crystal flank
    spire(-10.5, 4.5, 9.0, 31.0, 6.2, 5.6, 4, 0.2, iceLt, icePat(sweep1 - 6, iceLt));
    // Front-right flanking shard across crevasse
    spire(9.2, 5.2, 9.0, 27.5, 6.2, 5.8, 5, 1.1, ice, icePat(sweep2 + 5, ice));
    // Back-left supporting needle
    spire(-8.0, -10.5, 9.0, 33.5, 5.2, 4.8, 4, 0.6, ice, icePat(sweep2 - 4, ice));
    // Small jagged foreground crystal tooth jutting over crevasse
    spire(2.8, 10.5, 9.0, 20.5, 3.6, 3.2, 4, 0.4, iceLt, icePat(sweep1 + 8, iceLt));
    spire(-4.2, 10.2, 9.0, 18.0, 3.4, 3.0, 4, 0.85, iceLt, icePat(sweep1 + 4, iceLt));

    // Crisp cold sparkles winking near sharp spire tips
    tw(t, 4, [-4.5, -3.5, 49.0]);
    tw(t, 22, [8.5, -7.5, 39.2]);
    tw(t, 36, [-10.5, 4.5, 32.0]);

    // Subtle drifting icy diamond-dust motes
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % N;
      const sx = Math.round(14 + ((i * 15 + Math.sin(k * 0.25) * 3) % 48));
      const sy = Math.round(11 + k * 0.68);
      if (sx >= 5 && sx < size - 5 && sy >= 5 && sy < 48) motes.push([sx, sy, k % 2 ? ICESPK : WHITE]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 1, ry = K * p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          if (p.pat) r = p.pat(hlx, hly, hlz, hnz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [mx, my, c] of motes) if (!buf[my * size + mx]) buf[my * size + mx] = c;
    for (const [sx, sy, r] of sparks) {
      if (sx >= 2 && sy >= 2 && sx < size - 2 && sy < size - 2) buf[sy * size + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const c = k === r ? ICESPK : WHITE;
        if (sx - k >= 2) buf[sy * size + sx - k] = c;
        if (sx + k < size - 2) buf[sy * size + sx + k] = c;
        if (sy - k >= 2) buf[(sy - k) * size + sx] = c;
        if (sy + k < size - 2) buf[(sy + k) * size + sx] = c;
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
return glacier_blue_serac_iso;
}
]);
