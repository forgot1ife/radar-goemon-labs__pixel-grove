window.pixelBatch("7321-hi",[
function(){
const volcanic_hot_spring_mist_hi = (() => {
  // 赤い紅葉と青い湯けむり地獄谷　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const skyR = R("#141936", "#1d2750", "#293b70", "#3a5691", "#5477b3", "#7fa0cf", "#bfd0e8");
  const sunR = R("#e8b97a", "#f7d494", "#ffe7b3", "#fff5d6", "#fffdf0");
  const cliffR = R("#2f1419", "#4a1d1f", "#6a2923", "#8d3b26", "#b25128", "#d26e2e", "#e8923d", "#f5b864");
  const soilR = R("#38181f", "#572628", "#7a362f", "#9c4a38", "#bc6340", "#d6824e");
  const boulderR = R("#2c1821", "#472526", "#69382a", "#92512f", "#bd7137", "#df9649", "#f2bd6c");
  const mapleR = R("#4d0d1d", "#751422", "#a21e26", "#cf3029", "#ed4d2f", "#ff743e", "#ffa252", "#ffd07a");
  const waterR = R("#0c2f4f", "#114c70", "#136e91", "#1994b0", "#29b8cb", "#52d5df", "#99edf0", "#dcfbfa");
  const steamR = R("#8fa0c9", "#b2c1df", "#cfdcf0", "#e3ecf8", "#f1f6fc", "#fbfdff");
  const frameOut = hex("#1b1322");
  const frameRim = hex("#453147");
  const frameHi = hex("#8e6c79");

  // Rounded-square tile mask centered at (82, 82), size 132x132 (~80.5% occ)
  const cx = 82, cy = 82, half = 66, rad = 28;
  function tileSDF(x, y) {
    const qx = Math.abs(x - cx) - (half - rad);
    const qy = Math.abs(y - cy) - (half - rad);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
  }

  const staticBuf = new Uint32Array(N * N);
  const inside = new Uint8Array(N * N);
  const waterMask = new Uint8Array(N * N);
  const poolBase = new Float32Array(N * N);

  function ridgeY(x) {
    const u = (x - cx) / half;
    return 60 - 22 * Math.abs(u) + 7 * Math.sin(x * 0.08 + 0.6) + 4 * snoise(x * 0.14, 1.3);
  }
  function leftSlopeY(x) {
    const t = clamp((x - 16) / 68, 0, 1);
    return 56 + 48 * Math.pow(t, 1.35) + 5 * snoise(x * 0.12, 4.2);
  }
  function rightSlopeY(x) {
    const t = clamp((148 - x) / 66, 0, 1);
    return 52 + 52 * Math.pow(t, 1.35) + 5 * snoise(x * 0.12, 7.1);
  }

  // Maple foliage cluster helper
  const mapleClusters = [
    [39, 39, 17, 11], [54, 43, 14, 9], [28, 52, 14, 10], [45, 51, 13, 8],
    [122, 36, 17, 11], [108, 44, 14, 9], [134, 48, 13, 9], [118, 50, 13, 8],
    [31, 69, 11, 8], [131, 65, 11, 8]
  ];
  const branchSegs = [
    [26, 67, 41, 46], [41, 46, 54, 44], [136, 62, 120, 44], [120, 44, 108, 46]
  ];

  // Corner boulders
  const boulders = [
    [33, 130, 19, 14, -0.25], [46, 135, 11, 8, 0.1],
    [128, 130, 21, 14, 0.2], [112, 135, 11, 8, -0.1]
  ];

  // Precompute integer-keyed branch/maple/boulder bounds for fast init
  const mapleBoxes = mapleClusters.map(([mx, my, rx, ry]) => [mx, my, rx, ry, mx - rx - 3, mx + rx + 3, my - ry - 3, my + ry + 3]);
  const boulderBoxes = boulders.map(([bx, by, rx, ry, tilt]) => [bx, by, rx, ry, Math.cos(tilt), Math.sin(tilt), bx - rx - 6, bx + rx + 6, by - ry - 6, by + ry + 6]);
  const branchPre = branchSegs.map(([x0, y0, x1, y1]) => {
    const dx = x1 - x0, dy = y1 - y0;
    return [x0, y0, dx, dy, dx * dx + dy * dy, Math.min(x0, x1) - 3, Math.max(x0, x1) + 3, Math.min(y0, y1) - 3, Math.max(y0, y1) + 3];
  });
  const ridgeArr = new Float32Array(N);
  const leftArr = new Float32Array(N);
  const rightArr = new Float32Array(N);
  for (let x = 12; x <= 152; x++) {
    ridgeArr[x] = ridgeY(x);
    leftArr[x] = leftSlopeY(x);
    rightArr[x] = rightSlopeY(x);
  }

  for (let y = 12; y <= 152; y++) {
    const qy = Math.abs(y - cy) - (half - rad);
    const mqy = Math.max(qy, 0);
    for (let x = 12; x <= 152; x++) {
      const qx = Math.abs(x - cx) - (half - rad);
      const d = Math.hypot(Math.max(qx, 0), mqy) + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 2.2) continue;
      const i = y * N + x;
      if (d > 0) {
        staticBuf[i] = frameOut;
        continue;
      }
      if (d > -2.4) {
        staticBuf[i] = y < 58 && x < 110 ? frameHi : frameRim;
        continue;
      }
      inside[i] = 1;

      const n1 = snoise(x * 0.08, y * 0.08);
      const n2 = snoise(x * 0.21, y * 0.21);
      const fin = hash2(x, y);

      // Base twilight sky + sun disc
      const syT = clamp((y - 18) / 56, 0, 1);
      let col = pick(skyR, syT * 0.88 + n1 * 0.14, x, y, 0.65);
      if (y < 46 && fin > 0.992) col = hex("#fff5d8");

      const sd = Math.hypot((x - 84) * 0.96, (y - 52) * 1.15);
      if (sd < 28) {
        const sv = 1 - sd / 28;
        if (sd < 12.5) col = pick(sunR, 0.45 + 0.55 * (1 - sd / 12.5), x, y, 0.4);
        else if (bayer(x, y) < sv * 0.62) col = pick(sunR, sv * 0.65, x, y, 0.35);
      }

      // Distant volcanic ridge
      const ry = ridgeArr[x];
      if (y >= ry) {
        const strata = Math.sin(y * 0.28 + n1 * 2.5) * 0.5 + 0.5;
        const lv = clamp(0.18 + strata * 0.28 + (x > 80 ? 0.08 : -0.05) - (y - ry) * 0.008, 0.05, 0.62);
        col = pick(soilR, lv, x, y, 0.5);
      }

      // Side terraced volcanic canyon slopes with glowing mineral ochre strata
      const ly = leftArr[x];
      const rsy = rightArr[x];
      const onLeft = x < 92 && y >= ly;
      const onRight = x > 72 && y >= rsy;
      if (onLeft || onRight) {
        const topEdge = onLeft && onRight ? Math.min(ly, rsy) : onLeft ? ly : rsy;
        const dyEdge = y - topEdge;
        const flow = y * 0.22 + (onLeft ? x * 0.14 : -x * 0.14) + n1 * 3.2;
        const band = Math.sin(flow * 1.3) * 0.5 + 0.5;
        const ridge = Math.abs(Math.sin(flow * 2.6 + n2 * 1.8));
        let v = 0.22 + band * 0.44 + (dyEdge < 8 ? 0.18 : 0) + (ridge > 0.85 ? -0.18 : 0);
        if (y > 82 && y < 118 && band > 0.72 && n2 > 0.48) v += 0.18;
        if (y > 106) v -= (y - 106) * 0.011;
        if (n2 > 0.80 && dyEdge > 10 && dyEdge < 42) v -= 0.22;
        if (onLeft && x < 54) v += 0.10;
        if (onRight && x > 108) v += 0.05;
        col = pick(cliffR, clamp(v, 0.02, 0.96), x, y, 0.55);
      }

      // Turquoise steaming hot spring pool basin (foreground center)
      if (y > 101) {
        const pdx = (x - 82) / 56;
        const pdy = (y - 129) / 28;
        const poolR = Math.hypot(pdx, pdy) + 0.09 * Math.sin(x * 0.15) + 0.06 * n1;
        if (poolR < 1.0 && (y > 105 + Math.abs(x - 82) * 0.18)) {
          const shore = clamp(1 - poolR, 0, 1);
          waterMask[i] = 1;
          poolBase[i] = clamp(0.28 + shore * 0.52 + (1 - (y - 104) / 48) * 0.12, 0, 1);
          col = pick(waterR, poolBase[i], x, y, 0.5);
          if (poolR > 0.87) col = pick(cliffR, 0.36 + n2 * 0.25, x, y, 0.4);
        }
      }

      if (y >= 118 && !waterMask[i]) {
        const shelfV = 0.16 + 0.26 * n1 + (y < 126 ? 0.16 : 0) + (n2 > 0.72 ? -0.10 : 0);
        col = pick(soilR, clamp(shelfV, 0.05, 0.75), x, y, 0.5);
      }

      // Branches behind maple crowns (bounding-box guarded)
      if (y >= 40 && y <= 72) {
        for (let b = 0; b < branchPre.length; b++) {
          const br = branchPre[b];
          if (x < br[5] || x > br[6] || y < br[7] || y > br[8]) continue;
          const t = clamp(((x - br[0]) * br[2] + (y - br[1]) * br[3]) / br[4], 0, 1);
          const dd = Math.hypot(x - (br[0] + br[2] * t), y - (br[1] + br[3] * t));
          if (dd < 2.3) col = dd < 1.0 ? hex("#5a2f28") : hex("#2e1518");
        }
      }

      // Autumn maple foliage crowns (bounding-box guarded)
      if (y <= 80) {
        let leafHit = -1;
        let leafLit = 0;
        for (let m = 0; m < mapleBoxes.length; m++) {
          const mb = mapleBoxes[m];
          if (x < mb[4] || x > mb[5] || y < mb[6] || y > mb[7]) continue;
          const lx = (x - mb[0]) / mb[2];
          const ly2 = (y - mb[1]) / mb[3];
          const wobble = 0.14 * Math.sin(Math.atan2(ly2, lx) * 7 + mb[0]) + 0.12 * n2;
          const ld = Math.hypot(lx, ly2) - wobble;
          if (ld < 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - ld * ld * 0.75));
            const l = clamp(0.28 + 0.42 * z - 0.34 * ly2 - 0.12 * lx + (n2 - 0.5) * 0.32, 0, 1);
            if (ld > 0.86 && leafHit < 0) leafHit = 0;
            else { leafHit = 1; leafLit = Math.max(leafLit, l); }
          }
        }
        if (leafHit === 0) col = mapleR[0];
        else if (leafHit === 1) col = pick(mapleR, clamp(leafLit, 0.12, 0.99), x, y, 0.5);
      }

      // Foreground boulders framing hot spring pool (bounding-box guarded)
      if (y >= 110) {
        for (let k = 0; k < boulderBoxes.length; k++) {
          const bb = boulderBoxes[k];
          if (x < bb[6] || x > bb[7] || y < bb[8] || y > bb[9]) continue;
          const dx = x - bb[0], dy = y - bb[1];
          const rxp = (dx * bb[4] - dy * bb[5]) / bb[2];
          const ryp = (dx * bb[5] + dy * bb[4]) / bb[3];
          const bd = Math.hypot(rxp, ryp) + 0.08 * n2;
          if (bd < 1.06) {
            if (bd > 0.93) {
              col = hex("#22101a");
            } else {
              const bz = Math.sqrt(Math.max(0, 1 - bd * bd));
              let bv = 0.14 + 0.55 * bz - 0.35 * ryp + (bb[0] < 82 ? 0.18 * rxp : -0.18 * rxp) + (n2 - 0.5) * 0.18;
              if (ryp > 0.1 && ((bb[0] < 82 && rxp > 0.45) || (bb[0] > 82 && rxp < -0.45))) {
                col = pick(waterR, 0.48 + 0.2 * bz, x, y, 0.4);
              } else {
                col = pick(boulderR, clamp(bv, 0.04, 0.96), x, y, 0.5);
              }
            }
          }
        }
      }

      staticBuf[i] = col;
    }
  }

  // Steam puff descriptors (drifting smoothly upward into sky)
  const puffs = [
    { x: 64, y0: 112, rise: 66, r0: 7, r1: 18, phase: 0.00, sway: 6 },
    { x: 82, y0: 115, rise: 72, r0: 8, r1: 20, phase: 0.18, sway: -5 },
    { x: 96, y0: 110, rise: 64, r0: 6, r1: 16, phase: 0.35, sway: 5 },
    { x: 56, y0: 108, rise: 60, r0: 6, r1: 15, phase: 0.52, sway: -6 },
    { x: 76, y0: 116, rise: 74, r0: 9, r1: 21, phase: 0.67, sway: 7 },
    { x: 103, y0: 109, rise: 62, r0: 7, r1: 16, phase: 0.83, sway: -4 },
    { x: 85, y0: 104, rise: 58, r0: 8, r1: 17, phase: 0.44, sway: -3 },
    { x: 70, y0: 102, rise: 54, r0: 7, r1: 15, phase: 0.92, sway: 4 }
  ];

  // Precompute rounded clip edge lookup
  const clipX0 = new Int16Array(N);
  const clipX1 = new Int16Array(N);
  for (let y = 0; y < N; y++) {
    let a = N, b = -1;
    for (let x = 0; x < N; x++) {
      if (inside[y * N + x]) {
        if (x < a) a = x;
        b = x;
      }
    }
    clipX0[y] = a; clipX1[y] = b;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48;
    out.set(staticBuf);

    // Animated turquoise hot spring ripples
    for (let y = 104; y < 146; y++) {
      const a = clipX0[y], b = clipX1[y];
      if (b < a) continue;
      for (let x = Math.max(a, 24); x <= Math.min(b, 140); x++) {
        const i = y * N + x;
        if (!waterMask[i]) continue;
        const dx = (x - 82) * 0.22;
        const dy = (y - 125) * 0.56;
        const rip = Math.sin(Math.hypot(dx, dy) - ph * Math.PI * 4) * 0.5 + 0.5;
        const wave2 = Math.sin(x * 0.26 + y * 0.14 + ph * Math.PI * 2) * 0.5 + 0.5;
        let v = poolBase[i] + (rip > 0.72 ? 0.26 : rip < 0.22 ? -0.10 : 0) + (wave2 > 0.85 ? 0.14 : 0);
        out[i] = pick(waterR, clamp(v, 0.05, 0.99), x, y, 0.45);
      }
    }

    // Soft rising white steam plumes with lavender-blue underside shading
    for (const p of puffs) {
      const u = (ph + p.phase) % 1;
      const py = p.y0 - u * p.rise;
      const px0 = p.x + Math.sin(u * Math.PI * 2 + p.phase * 6.28) * p.sway;
      const radP = p.r0 + (p.r1 - p.r0) * Math.pow(u, 0.78);
      const fade = u < 0.12 ? u / 0.12 : u > 0.72 ? (1 - u) / 0.28 : 1;
      if (fade <= 0.05) continue;
      const yLo = Math.max(18, Math.floor(py - radP));
      const yHi = Math.min(144, Math.ceil(py + radP));
      for (let y = yLo; y <= yHi; y++) {
        const rowA = clipX0[y], rowB = clipX1[y];
        if (rowB < rowA) continue;
        const dy = (y - py) / radP;
        const span = Math.sqrt(Math.max(0, 1 - dy * dy)) * radP * 1.12;
        const xLo = Math.max(rowA, Math.floor(px0 - span));
        const xHi = Math.min(rowB, Math.ceil(px0 + span));
        for (let x = xLo; x <= xHi; x++) {
          const dx = (x - px0) / (radP * 1.12);
          const d2 = dx * dx + dy * dy;
          if (d2 > 1) continue;
          const cov = (1 - d2) * fade * 1.35;
          if (cov < bayer(x, y)) continue;
          const lit = clamp(0.68 - dy * 0.34 - dx * 0.16 + (1 - d2) * 0.18, 0.05, 0.99);
          out[y * N + x] = pick(steamR, lit, x, y, 0.4);
        }
      }
    }

    // Subtle floating embers / warm steam sparkles
    for (let k = 0; k < 4; k++) {
      const u = (ph + k * 0.25) % 1;
      const sx = Math.round(62 + k * 14 + Math.sin(u * Math.PI * 2 + k) * 7);
      const sy = Math.round(108 - u * 54);
      if (sy >= 22 && sy <= 130 && sx >= clipX0[sy] && sx <= clipX1[sy]) {
        const i = sy * N + sx;
        out[i] = hex("#fff7d6");
        if (u > 0.2 && u < 0.7 && sy > 23) out[i - N] = hex("#ffe8ad");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_hot_spring_mist_hi;
},
function(){
const brass_towel_ring_holder_hi = (() => {
  // 壁掛けの丸い真鍮タオルリング　12fps・47コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const brassR = R("#381f10", "#5d3412", "#884e15", "#b56e18", "#d8921f", "#f0b42c", "#ffd34d", "#ffe987", "#fff7c8");
  const brassOut = hex("#2e1810");
  const brassLitOut = hex("#6e431b");
  const clothR = R("#8e9cb8", "#aebad2", "#cad3e6", "#e0e6f2", "#eef2fa", "#f8faff", "#ffffff");
  const clothOut = hex("#364261");
  const clothLitOut = hex("#697899");
  const blueTrimR = R("#1a3568", "#274e92", "#3a6bb8", "#5b8fd4", "#8db8ed");
  const goldTrimR = R("#8f5a12", "#c4841c", "#e8ad2e", "#ffd45e");

  // Back wall rosette + brass ring precomputed layer
  const backOcc = new Uint8Array(N * N);
  const backCol = new Uint32Array(N * N);
  const ringCx = 82, ringCy = 70, ringR = 39, tubeR = 8.5;

  // Draw torus ring
  for (let y = 20; y <= 122; y++) {
    for (let x = 30; x <= 134; x++) {
      const dx = x - ringCx, dy = y - ringCy;
      const dist = Math.hypot(dx, dy);
      const td = Math.abs(dist - ringR);
      if (td > tubeR + 2) continue;
      const i = y * N + x;
      if (td <= tubeR) {
        backOcc[i] = 1;
        const radial = (dist - ringR) / tubeR; // -1 inner .. +1 outer
        const z = Math.sqrt(Math.max(0, 1 - radial * radial));
        const ang = Math.atan2(dy, dx);
        // Normal points outward radially * radial + z forward
        const nx = Math.cos(ang) * radial;
        const ny = Math.sin(ang) * radial;
        // Anisotropic metallic reflection + key light top-left
        let l = 0.28 + 0.45 * z - 0.34 * nx - 0.36 * ny;
        // Crisp curved highlight ribbon around upper-left & lower-right bounce
        const env = Math.sin(ang * 2.0 + 1.2) * 0.16;
        l += env;
        if (radial > -0.15 && radial < 0.35 && ang < -0.5 && ang > -2.6) l += 0.22;
        if (y > 88 && radial < -0.3) l -= 0.18;
        backCol[i] = pick(brassR, clamp(l, 0.04, 0.99), x, y, 0.42);
      }
    }
  }

  // Brass wall rosette + collar mount holding top of ring
  const rosCx = 82, rosCy = 29, rosR = 14.5;
  for (let y = 12; y <= 50; y++) {
    for (let x = 64; x <= 100; x++) {
      const i = y * N + x;
      // Connecting pin collar
      if (y >= 34 && y <= 46 && Math.abs(x - rosCx) <= 5.5) {
        backOcc[i] = 1;
        const u = (x - rosCx) / 5.5;
        const l = 0.26 + 0.56 * Math.sqrt(Math.max(0, 1 - u * u)) - 0.22 * u;
        backCol[i] = pick(brassR, clamp(l, 0.06, 0.95), x, y, 0.4);
      }
      // Spherical knob rosette
      const dx = (x - rosCx) / rosR, dy = (y - rosCy) / (rosR * 0.95);
      const r2 = dx * dx + dy * dy;
      if (r2 <= 1.0) {
        backOcc[i] = 1;
        const z = Math.sqrt(Math.max(0, 1 - r2));
        let l = 0.24 + 0.62 * Math.max(0, -0.45 * dx - 0.52 * dy + 0.72 * z);
        if (dx > -0.52 && dx < -0.15 && dy > -0.55 && dy < -0.15) l += 0.26;
        // Subtle bevel ring groove near back edge
        if (r2 > 0.76 && r2 < 0.86) l -= 0.28;
        backCol[i] = pick(brassR, clamp(l, 0.04, 0.99), x, y, 0.38);
      }
    }
  }

  // Selective outline for brass assembly
  const backFinal = new Uint32Array(N * N);
  for (let y = 10; y < 126; y++) {
    for (let x = 28; x < 136; x++) {
      const i = y * N + x;
      if (backOcc[i]) { backFinal[i] = backCol[i]; continue; }
      if (backOcc[i - 1] || backOcc[i + 1] || backOcc[i - N] || backOcc[i + N] ||
          (y > 60 && backOcc[i - N * 2])) {
        backFinal[i] = y < 44 && x < 92 ? brassLitOut : brassOut;
      }
    }
  }

  const towelOcc = new Uint8Array(N * N);
  const towelCol = new Uint32Array(N * N);

  return function(frame = 0) {
    const t = ((frame % 47) + 47) % 47;
    const ph = t / 47;
    const sway = Math.sin(ph * Math.PI * 2);
    const ripple = Math.sin(ph * Math.PI * 2 - 0.7);
    const glintAng = -2.2 + Math.sin(ph * Math.PI * 2) * 0.6;

    main.set(backFinal);

    // Moving brass glint on upper left ring
    const gx = Math.round(ringCx + Math.cos(glintAng) * (ringR + 1));
    const gy = Math.round(ringCy + Math.sin(glintAng) * (ringR + 1));
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          const idx = (gy + dy) * N + (gx + dx);
          if (backOcc[idx]) main[idx] = hex("#fffbe0");
        }
      }
    }

    // Dynamic shadow cast onto inner-lower brass where towel drapes
    towelOcc.fill(0);
    const topY = 62, botY = 145;
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY); // 0 top fold .. 1 bottom hem
      const flex = Math.pow(v, 1.55);
      // Slight gentle flare outward and soft wind sway at hem
      const halfW = 24 + v * 15 + Math.sin(v * Math.PI) * 1.6;
      const cxRow = 82 + sway * 5.2 * flex + ripple * 1.8 * Math.sin(v * Math.PI * 2);
      const hemCurve = v > 0.90 ? Math.sin(((y - topY) / 8) * 1.5) : 0;
      const xLo = Math.floor(cxRow - halfW);
      const xHi = Math.ceil(cxRow + halfW);

      for (let x = xLo; x <= xHi; x++) {
        const u = (x - cxRow) / halfW; // -1 .. +1
        // Rounded top draped fold lip over brass bar
        if (v < 0.09) {
          const topDrop = Math.pow(Math.abs(u), 2.8) * 5.5 + (y - topY);
          if (topDrop < 2.2) continue;
        }
        // Subtle wavy bottom hem silhouette
        const botLimit = botY - Math.sin((u + 1) * 4.5 + ripple * 0.8) * 1.5 - (1 - Math.abs(u)) * 1.0 + sway * u * 2.0;
        if (y > botLimit) continue;

        const i = y * N + x;
        towelOcc[i] = 1;

        // Soft vertical cloth drapery folds (4 rounded pleats)
        const foldPhase = (u * 3.1 + ripple * 0.18 * flex);
        const fold = Math.cos(foldPhase * Math.PI) * 0.5 + 0.5;
        const slope = -Math.sin(foldPhase * Math.PI) * 0.18;

        // Waffle-weave embossed fabric grid texture
        const wx = ((x - Math.round(cxRow * 0.5)) % 4 + 4) % 4;
        const wy = ((y + Math.round(fold * 1.2)) % 4 + 4) % 4;
        const waffle = (wx === 0 || wy === 0) ? -0.14 : (wx === 2 && wy === 2) ? 0.09 : 0.0;
        const lint = (hash2(x, y) - 0.5) * 0.04;

        // Lighting: warm bright top-left highlight + shaded inner fold valleys + back layer drop
        let lum = 0.56 + 0.24 * fold + slope - 0.14 * u - 0.12 * v + waffle + lint;
        if (v < 0.14) lum += (0.14 - v) * 1.4; // sunlit fold crest
        if (v > 0.16 && v < 0.26) lum -= 0.06; // subtle fold shadow under bar
        // Cast shadow from rear hem offset
        if (Math.abs(u) > 0.84) lum -= 0.16;

        // Woven decorative trim stripes near bottom hem
        if (v >= 0.78 && v <= 0.82) {
          towelCol[i] = pick(goldTrimR, clamp(0.35 + 0.5 * fold - 0.15 * u + waffle, 0.05, 0.96), x, y, 0.35);
        } else if (v >= 0.83 && v <= 0.89) {
          // Greek key / checker woven band accent
          const pat = (((Math.floor((x - cxRow + 50) / 3)) + (y > 134 ? 1 : 0)) & 1);
          const bl = 0.38 + 0.48 * fold - 0.15 * u + (pat ? 0.14 : -0.12) + waffle * 0.6;
          towelCol[i] = pick(blueTrimR, clamp(bl, 0.04, 0.96), x, y, 0.38);
        } else if (v >= 0.90 && v <= 0.93) {
          towelCol[i] = pick(goldTrimR, clamp(0.32 + 0.52 * fold - 0.15 * u + waffle, 0.04, 0.95), x, y, 0.35);
        } else if (v > 0.93) {
          // Soft curled hem edge with stitched line
          if (y === Math.floor(botLimit) - 2 && ((x & 2) === 0)) lum -= 0.22;
          towelCol[i] = pick(clothR, clamp(lum - 0.08, 0.06, 0.98), x, y, 0.42);
        } else {
          // Front fold highlight + subtle top back-cloth fold seam around y=78
          if (v > 0.08 && v < 0.105 && Math.abs(u) < 0.92 && hemCurve === 0) lum -= 0.08;
          towelCol[i] = pick(clothR, clamp(lum, 0.08, 0.99), x, y, 0.4);
        }
      }
    }

    // Little underside shadow peeking behind bottom hem (rear towel layer)
    const backHemY = 143;
    for (let x = 50; x <= 114; x++) {
      const i = backHemY * N + x;
      if (!towelOcc[i] && (towelOcc[i - N * 2] || towelOcc[i - N * 3])) {
        main[i] = clothR[1];
      }
    }

    // Soft cast contact shadow onto brass ring edges right beside towel
    for (let y = 60; y <= 116; y++) {
      for (let x = 44; x <= 120; x++) {
        const i = y * N + x;
        if (!towelOcc[i] && backOcc[i] && (towelOcc[i - 2] || towelOcc[i + 2] || towelOcc[i - N * 2])) {
          main[i] = brassR[1];
        }
      }
    }

    // Composite towel with crisp selective indigo-slate outline
    for (let y = 58; y < 150; y++) {
      for (let x = 36; x < 128; x++) {
        const i = y * N + x;
        if (towelOcc[i]) {
          main[i] = towelCol[i];
        } else if (towelOcc[i - 1] || towelOcc[i + 1] || towelOcc[i - N] || towelOcc[i + N]) {
          main[i] = y < 74 && x < 92 ? clothLitOut : clothOut;
        }
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_towel_ring_holder_hi;
},
function(){
const painted_wooden_birdhouse_hi = (() => {
  // 花模様の小さな壁掛け巣箱飾り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.48) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const blueR = R("#2d4f73", "#406d99", "#558ec0", "#73aee0", "#9bcdf2", "#c8e6fb");
  const sideBlueR = R("#1e3552", "#2d4e73", "#3d6894", "#5182b3");
  const roofR = R("#4d1322", "#751e2c", "#a32a36", "#cb3b43", "#e65b5b", "#f7887a", "#ffbcb0");
  const woodR = R("#3d2116", "#5e351e", "#824e2b", "#a96b3d", "#cb8f59", "#e6b880", "#f5d7a8");
  const brassR = R("#5c3614", "#9e661c", "#d99d2a", "#ffd35a", "#fff3ba");
  const holeR = R("#0e0a14", "#1b1420", "#2f2230");
  const outDark = hex("#261621");
  const outMid = hex("#572c2a");

  const occ = new Uint8Array(N * N);
  const colBuf = new Uint32Array(N * N);

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    occ[i] = 1; colBuf[i] = c;
  }

  function fillPoly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) setP(x, y, fn(x, y));
      }
    }
  }

  // Brass hanging ring & finial on roof peak
  for (let y = 17; y <= 34; y++) {
    for (let x = 66; x <= 84; x++) {
      const d = Math.hypot(x - 75, y - 24);
      if (d >= 3.2 && d <= 6.8) {
        const l = clamp(0.45 - (x - 75) * 0.06 - (y - 24) * 0.06, 0.05, 0.96);
        setP(x, y, pick(brassR, l, x, y, 0.4));
      }
      if (Math.hypot(x - 75, y - 30) <= 4.5) {
        setP(x, y, pick(brassR, clamp(0.6 - (x - 75) * 0.08, 0.1, 0.95), x, y, 0.4));
      }
    }
  }

  // Scalloped decorative wooden bottom apron below base ledge
  for (let x = 44; x <= 119; x++) {
    const wave = Math.sin((x - 44) * Math.PI * 5 / 75);
    const drop = Math.round(6 + Math.max(0, wave) * 6.5);
    for (let y = 132; y <= 132 + drop; y++) {
      const l = 0.25 + (x > 96 ? -0.15 : 0.15) - (y - 132) * 0.04 + snoise(x * 0.22, y * 0.08) * 0.18;
      setP(x, y, pick(woodR, clamp(l, 0.04, 0.85), x, y, 0.45));
    }
  }

  // Front blue plank wall (trapezoid gable front)
  fillPoly([[43, 66], [76, 36], [107, 69], [107, 128], [43, 128]], (x, y) => {
    const plankSeam = ((x - 43) % 16 === 0) ? -0.22 : (((x - 43) % 16 === 1) ? 0.10 : 0);
    const grain = snoise(x * 0.55, y * 0.06) * 0.16;
    const eaveShade = (y < 60 + Math.abs(x - 75) * 0.52) ? -0.26 : 0;
    const edgeHi = (x < 48) ? 0.12 : 0;
    const l = 0.56 + plankSeam + grain + eaveShade + edgeHi - (y - 60) * 0.002;
    return pick(blueR, clamp(l, 0.08, 0.96), x, y, 0.48);
  });

  // Right shaded blue side wall (3/4 perspective)
  fillPoly([[107, 69], [126, 63], [126, 121], [107, 128]], (x, y) => {
    const plank = ((x - 107) % 10 === 0) ? -0.2 : 0;
    const grain = snoise(x * 0.45, y * 0.07) * 0.14;
    const eave = y < 78 ? -0.22 : 0;
    return pick(sideBlueR, clamp(0.55 + plank + grain + eave - (y - 65) * 0.003, 0.05, 0.92), x, y, 0.45);
  });

  // Tiny painted daisies & botanical stems on front & side walls
  function paintFlower(cx, cy, r, petalCol, centerCol) {
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 0.3;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 3.2) setP(px + dx, py + dy, petalCol);
        }
      }
    }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) setP(cx + dx, cy + dy, centerCol);
    }
  }
  // Vine stems
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    setP(51 + Math.sin(u * 4) * 2, 124 - u * 24, hex("#4f8d4e"));
    setP(97 - Math.sin(u * 3.5) * 2, 124 - u * 20, hex("#4f8d4e"));
    if (i > 4 && i < 14 && (i & 3) === 0) {
      setP(54, 124 - u * 24, hex("#75ba5e")); setP(55, 123 - u * 24, hex("#75ba5e"));
      setP(94, 124 - u * 20, hex("#75ba5e")); setP(93, 123 - u * 20, hex("#75ba5e"));
    }
  }
  paintFlower(50, 99, 3.2, hex("#ffd6e0"), hex("#ffd447"));
  paintFlower(57, 111, 2.7, hex("#fff5d4"), hex("#ff9f43"));
  paintFlower(98, 102, 3.0, hex("#fff3cc"), hex("#f27979"));
  paintFlower(91, 114, 2.5, hex("#ffd6e0"), hex("#ffd447"));
  paintFlower(116, 98, 2.4, hex("#ffe2ea"), hex("#ffca3a"));
  paintFlower(119, 110, 2.0, hex("#e8f8d8"), hex("#ff9f43"));

  // Wooden base floor ledge sticking out cleanly in 3/4 view
  fillPoly([[38, 126], [110, 126], [131, 118], [131, 125], [110, 134], [38, 134]], (x, y) => {
    const top = y < 128 && x <= 112;
    const right = x > 110;
    const grain = snoise(x * 0.14, y * 0.45) * 0.16;
    const l = (top ? 0.80 : right ? 0.30 : 0.56) + grain;
    return pick(woodR, clamp(l, 0.06, 0.96), x, y, 0.42);
  });

  // Crimson pitched roof — front left fascia board + right overhanging shingled slope
  fillPoly([[76, 29], [107, 25], [136, 61], [109, 69]], (x, y) => {
    // Shingle tile course rows sloping along the gable
    const rx = (x - 76) - (y - 29) * 0.52;
    const ry = (y - 29) * 0.95 + (x - 76) * 0.08;
    const row = Math.floor(ry / 8.5);
    const rFrac = (ry / 8.5) - row;
    const cFrac = ((rx + (row & 1) * 5) / 10) - Math.floor((rx + (row & 1) * 5) / 10);
    const seam = rFrac < 0.16 ? -0.32 : rFrac > 0.84 ? 0.12 : (cFrac < 0.12 ? -0.22 : 0);
    const tileVar = (hash2(row, Math.floor(rx / 10)) - 0.5) * 0.18;
    const ridgeHi = Math.abs(x - 86) < 6 && y < 44 ? 0.18 : 0;
    const l = 0.54 + seam + tileVar + ridgeHi - (x - 80) * 0.0025;
    return pick(roofR, clamp(l, 0.06, 0.96), x, y, 0.45);
  });
  // Left overhanging roof gable lip
  fillPoly([[33, 66], [76, 27], [112, 69], [106, 73], [76, 37], [38, 72]], (x, y) => {
    const isTop = y < (x < 76 ? 67 - (x - 33) * 0.90 : 28 + (x - 76) * 1.15);
    const l = isTop ? 0.78 - Math.abs(x - 76) * 0.003 : 0.36;
    return pick(roofR, clamp(l + snoise(x * 0.25, y * 0.25) * 0.12, 0.1, 0.98), x, y, 0.42);
  });
  // Cream painted scalloped roof trim highlight along gable ridge
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    setP(38 + u * 38, 69 - u * 34, hex("#ffd6cc"));
    setP(76 + u * 32, 35 + u * 35, hex("#ffc4b8"));
  }

  // Round entrance hole with bevelled cream-wood ring bezel
  const hx = 74, hy = 82, hr = 14.5;
  for (let y = hy - 20; y <= hy + 20; y++) {
    for (let x = hx - 20; x <= hx + 20; x++) {
      const d = Math.hypot(x - hx, y - hy);
      if (d <= hr - 2.6) {
        const innerL = clamp((y - (hy - 12)) * 0.025 + (x - hx) * 0.015, 0, 0.75);
        setP(x, y, pick(holeR, innerL, x, y, 0.35));
      } else if (d <= hr + 2.2) {
        const u = (x - hx) / hr, v = (y - hy) / hr;
        const ringL = 0.56 - u * 0.18 - v * 0.28 + (Math.abs(d - hr) < 1.2 ? 0.14 : -0.10);
        setP(x, y, pick(woodR, clamp(ringL, 0.12, 0.96), x, y, 0.4));
      }
    }
  }

  // Static selective outline buffer
  const baseFinal = new Uint32Array(N * N);
  for (let y = 14; y < 148; y++) {
    for (let x = 28; x < 140; x++) {
      const i = y * N + x;
      if (occ[i]) { baseFinal[i] = colBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseFinal[i] = y < 58 && x < 92 ? outMid : outDark;
      }
    }
  }

  function star(buf, cx, cy, r, core, edge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    for (let i = -r; i <= r; i++) {
      const p1 = cy * N + (cx + i), p2 = (cy + i) * N + cx;
      if (cx + i > 4 && cx + i < N - 4) buf[p1] = core;
      if (cy + i > 4 && cy + i < N - 4) buf[p2] = core;
    }
    if (r >= 3) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        buf[(cy + dy) * N + (cx + dx)] = Math.abs(dx) + Math.abs(dy) <= 1 ? core : edge;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48;
    layer.set(baseFinal);

    // Animated swaying little wooden perch mounted cleanly below entrance bezel
    const tilt = Math.sin(ph * Math.PI * 2) * 2.4;
    const py = 109;
    const px = 74 + tilt * 0.45;
    // Perch mounting stem starting inside bottom of bezel ring (y=94)
    for (let sy = 94; sy <= 115; sy++) {
      const u = (sy - 94) / 21;
      const sx = Math.round(74 + tilt * u * 0.5);
      for (let dx = -2; dx <= 2; dx++) {
        const l = clamp(0.65 - dx * 0.14 - u * 0.10, 0.15, 0.94);
        layer[sy * N + (sx + dx)] = Math.abs(dx) === 2 ? outDark : pick(woodR, l, sx + dx, sy, 0.35);
      }
    }
    // Rounded turned knob at perch tip
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.0) {
          const i = Math.round(py + dy + 6) * N + Math.round(px + dx);
          layer[i] = d > 4.0 ? outDark : pick(woodR, clamp(0.72 - dx * 0.08 - dy * 0.08, 0.15, 0.96), px + dx, py + dy, 0.35);
        }
      }
    }

    // Little golden/white sparkles orbiting near entrance hole
    const spList = [
      { a: 0.3, r: 22, p: 0.0, col: hex("#fff8c9"), edge: hex("#ffd166") },
      { a: 2.3, r: 24, p: 0.33, col: hex("#ffffff"), edge: hex("#a8e6ff") },
      { a: 4.5, r: 21, p: 0.66, col: hex("#ffe780"), edge: hex("#ff9f43") }
    ];
    for (const s of spList) {
      const u = (ph + s.p) % 1;
      const sz = Math.sin(u * Math.PI);
      if (sz < 0.25) continue;
      const sx = hx + Math.cos(s.a + ph * Math.PI * 2 * 0.35) * s.r;
      const sy = hy + Math.sin(s.a + ph * Math.PI * 2 * 0.35) * s.r * 0.92;
      star(layer, sx, sy, 2 + sz * 4.5, s.col, s.edge);
    }

    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return painted_wooden_birdhouse_hi;
},
function(){
const desert_solar_glider_hi = (() => {
  // 青い太陽翼が広がる無人滑空機　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const bodyR = R("#64789c", "#8ea1bf", "#b6c6de", "#d9e3f2", "#eff4fc", "#ffffff");
  const solarR = R("#0b183a", "#11285c", "#193f88", "#245ab3", "#387ad6", "#66a7f2", "#a8d3ff", "#e8f5ff");
  const silverR = R("#647999", "#9ab0cc", "#c8daee", "#f2f8ff");
  const canopyR = R("#162338", "#274166", "#4675ab", "#89bceb", "#d6edff");
  const outDark = hex("#121a30");
  const outLit = hex("#3e5982");

  function drawPoly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.max(5, Math.floor(lo)); y <= Math.min(N - 6, Math.ceil(hi)); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(5, Math.ceil(xs[i])); x <= Math.min(N - 6, Math.floor(xs[i + 1])); x++) {
          const id = y * N + x;
          const v = fn(x, y);
          if (v) { occ[id] = 1; col[id] = v; }
        }
      }
    }
  }

  // Helper to paint sapphire solar cell panel inside quad parameterized by (u along span, v across chord)
  function shadeSolar(u, v, x, y, flex, glintPos) {
    const cellsU = 11, cellsV = 2;
    const cu = (u * cellsU) % 1;
    const cv = (v * cellsV) % 1;
    const busBar = (cu < 0.09 || cv < 0.13);
    const fineTrace = (Math.abs((cu * 4) % 1) < 0.08);
    // Moving solar glare band sweeping smoothly across wings
    const glint = Math.max(0, 1 - Math.abs(u - glintPos) * 5.2);
    if (busBar) return pick(silverR, clamp(0.42 + glint * 0.55 - v * 0.25, 0.1, 0.99), x, y, 0.35);
    let lum = 0.22 + 0.34 * (1 - v) + 0.14 * flex + (u > 0.5 ? 0.06 : 0) + (fineTrace ? 0.08 : 0);
    lum += Math.pow(glint, 2.0) * 0.52;
    // Slight per-cell crystalline sheen variance
    lum += ((Math.floor(u * cellsU) + Math.floor(v * cellsV)) & 1) * 0.05;
    return pick(solarR, clamp(lum, 0.04, 0.99), x, y, 0.42);
  }

  function quadUV(p0, p1, p2, p3, u, v) {
    const ax = p0[0] + (p1[0] - p0[0]) * u;
    const ay = p0[1] + (p1[1] - p0[1]) * u;
    const bx = p3[0] + (p2[0] - p3[0]) * u;
    const by = p3[1] + (p2[1] - p3[1]) * u;
    return [ax + (bx - ax) * v, ay + (by - ay) * v];
  }

  // Inverse bilinear via small grid scan (fast & razor-clean on 164x164)
  function drawWing(p0, p1, p2, p3, isLeft, flex, glintPos) {
    // White leading/trailing edge wing frame
    drawPoly([p0, p1, p2, p3], (x, y) => {
      const dx1 = p1[0] - p0[0], dy1 = p1[1] - p0[1];
      const len2 = dx1 * dx1 + dy1 * dy1;
      const u = clamp(((x - p0[0]) * dx1 + (y - p0[1]) * dy1) / len2, 0, 1);
      // Chord interpolation using perpendicular distance
      const ax = p0[0] + dx1 * u, ay = p0[1] + dy1 * u;
      const bx = p3[0] + (p2[0] - p3[0]) * u, by = p3[1] + (p2[1] - p3[1]) * u;
      const cdx = bx - ax, cdy = by - ay;
      const v = clamp(((x - ax) * cdx + (y - ay) * cdy) / (cdx * cdx + cdy * cdy + 0.001), 0, 1);
      // Crisp white wing border bezel
      if (v < 0.14 || v > 0.87 || u < 0.03 || u > 0.96) {
        const edgeL = 0.72 - v * 0.35 + (isLeft ? 0.08 : -0.05) + flex * 0.1;
        return pick(bodyR, clamp(edgeL, 0.12, 0.99), x, y, 0.38);
      }
      return shadeSolar((u - 0.03) / 0.93, (v - 0.14) / 0.73, x, y, flex, glintPos);
    });
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48;
    const flex = Math.sin(ph * Math.PI * 2);
    const bobY = Math.round(Math.sin(ph * Math.PI * 2 - 0.6) * 2.5);
    const wingTipLift = flex * 5.2;
    const glintPos = (ph * 1.4) % 1.4 - 0.2;

    occ.fill(0);

    // Subtle sunlit tail boom & swept T-tail stabilizer (back-right)
    drawPoly([[88, 69 + bobY], [123, 52 + bobY], [129, 55 + bobY], [93, 76 + bobY]], (x, y) => {
      const top = y < 64 + bobY - (x - 90) * 0.35;
      return pick(bodyR, clamp(top ? 0.85 : 0.32, 0.1, 0.98), x, y, 0.35);
    });
    // Vertical fin
    drawPoly([[116, 56 + bobY], [125, 36 + bobY], [134, 37 + bobY], [128, 57 + bobY]], (x, y) => {
      const l = 0.76 - (x - 118) * 0.025 + (y < 43 + bobY ? 0.12 : 0);
      return pick(bodyR, clamp(l, 0.12, 0.98), x, y, 0.35);
    });
    // Horizontal tailplane with tiny solar accents
    drawPoly([[114, 38 + bobY], [144, 32 + bobY], [148, 36 + bobY], [120, 44 + bobY]], (x, y) => {
      const u = clamp((x - 114) / 34, 0, 1);
      const v = clamp((y - (38 + bobY - u * 6)) / 7, 0, 1);
      if (v > 0.2 && v < 0.8 && u > 0.08 && u < 0.92) {
        return pick(solarR, clamp(0.45 + 0.35 * (1 - v), 0.1, 0.95), x, y, 0.35);
      }
      return pick(bodyR, clamp(0.84 - v * 0.4, 0.1, 0.98), x, y, 0.35);
    });

    // Far/upper right solar wing (reaches far upper right!)
    drawWing(
      [75, 67 + bobY],
      [142, 41 + bobY - wingTipLift],
      [147, 52 + bobY - wingTipLift],
      [85, 80 + bobY],
      false, flex * 0.5, 1 - glintPos
    );

    // Near/lower left solar wing (sweeps boldly toward lower-left!)
    drawWing(
      [69, 80 + bobY],
      [16, 114 + bobY + wingTipLift],
      [25, 129 + bobY + wingTipLift],
      [85, 91 + bobY],
      true, flex, glintPos
    );

    // Streamlined white teardrop fuselage nose pointing lower-left/left
    const fPts = [
      [34, 65 + bobY], [51, 59 + bobY], [78, 66 + bobY], [98, 79 + bobY],
      [94, 88 + bobY], [72, 90 + bobY], [44, 83 + bobY], [27, 74 + bobY]
    ];
    drawPoly(fPts, (x, y) => {
      const cy = 72 + bobY + (x - 42) * 0.16;
      const v = clamp((y - cy + 12) / 24, 0, 1);
      const u = clamp((x - 27) / 71, 0, 1);
      // Dark tinted nose sensor canopy dome
      if (u < 0.22 && v < 0.68) {
        return pick(canopyR, clamp(0.90 - v * 0.85 + (u < 0.09 ? 0.12 : 0), 0.05, 0.99), x, y, 0.35);
      }
      // Curved sunlit white body shading + cool underside shadow
      let lum = 0.90 - Math.pow(v, 1.3) * 0.64 + (u < 0.45 ? 0.06 : 0);
      if (v > 0.36 && v < 0.44 && u > 0.26 && u < 0.86) lum -= 0.18;
      return pick(bodyR, clamp(lum, 0.06, 0.99), x, y, 0.38);
    });

    // Subtle tiny blue tail emblem fin stripe + fuselage glint dot
    const glintX = Math.round(52 + Math.sin(ph * Math.PI * 2) * 8);
    const glintY = 66 + bobY;
    if (occ[glintY * N + glintX]) col[glintY * N + glintX] = hex("#ffffff");
    if (occ[glintY * N + glintX + 1]) col[glintY * N + glintX + 1] = hex("#ffffff");

    // Soft blue bounce-light on lower cheek of fuselage
    for (let x = 52; x <= 78; x++) {
      const y = 84 + bobY;
      if (occ[y * N + x]) col[y * N + x] = solarR[5];
    }

    // Output with selective crisp outline
    out.fill(0);
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (occ[i]) {
          out[i] = col[i];
        } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < 68 + bobY ? outLit : outDark;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_solar_glider_hi;
},
function(){
const banded_collar_linen_hi = (() => {
  // 立ち襟の生成りリネンシャツ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const linenR = R("#6e5d4c", "#8f7d68", "#afa089", "#cbbca4", "#dfd3be", "#ede4d3", "#f7f1e6", "#fffcf5");
  const insideR = R("#46392e", "#5e4f41", "#786858");
  const pearlR = R("#8d8b96", "#c4c6cf", "#ebeaf0", "#ffffff");
  const stitch = hex("#8e7b66");
  const outDark = hex("#382b24");
  const outLit = hex("#7a6857");

  // Precomputed slubbed linen warp/weft lookup table (fast per-frame!)
  const texLUT = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const warp = Math.sin(x * 1.6 + snoise(x * 0.1, y * 0.4) * 0.6) * 0.032;
      const weft = Math.sin(y * 1.65 + snoise(x * 0.35, y * 0.08) * 0.6) * 0.032;
      const slubX = (hash2(Math.floor(x / 5), y) > 0.90) ? -0.065 : 0;
      const slubY = (hash2(x, Math.floor(y / 6)) > 0.92) ? 0.055 : 0;
      texLUT[y * N + x] = warp + weft + slubX + slubY;
    }
  }
  function linenTex(x, y) {
    return texLUT[((y & 255) < N ? y : 0) * N + ((x & 255) < N ? x : 0)];
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48;
    const breeze = Math.sin(ph * Math.PI * 2);
    const breeze2 = Math.sin(ph * Math.PI * 2 - 0.9);
    occ.fill(0);

    // 1. Inside dark neck collar opening (behind band collar)
    for (let y = 20; y <= 44; y++) {
      for (let x = 62; x <= 102; x++) {
        const dx = (x - 82) / 17;
        const dy = (y - 31) / 10;
        if (dx * dx + dy * dy <= 1.0 && y >= 22) {
          const i = y * N + x;
          occ[i] = 1;
          col[i] = pick(insideR, clamp(0.18 + (1 - Math.abs(dx)) * 0.45 + (y < 29 ? 0.2 : -0.15), 0, 1), x, y, 0.35);
        }
      }
    }

    // 2. Left & right naturally angled draped sleeves hanging gracefully away from torso
    for (const side of [-1, 1]) {
      const swayS = side === -1 ? breeze * 3.6 : breeze2 * 4.0;
      for (let y = 39; y <= 119; y++) {
        const v = (y - 39) / 80; // 0 shoulder seam .. 1 cuff
        // Graceful outward diagonal flare matching 16bit silhouette!
        const cx = 82 + side * (37 + v * 22) + swayS * Math.pow(v, 1.4);
        const halfW = 13.5 + (1 - v) * 2.5 - v * 2.2;
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          if (x < 6 || x >= N - 6) continue;
          const u = (x - cx) / halfW; // -1..1
          const i = y * N + x;
          occ[i] = 1;
          const fold = Math.sin(v * 8.0 + side * u * 2.2 + breeze * 0.4) * 0.08;
          let lum = 0.60 - (side * u * 0.22) - (side > 0 ? 0.14 : -0.06) + fold - v * 0.07 + linenTex(x, y);
          if (v < 0.08) lum -= 0.08;
          if (v > 0.87) lum -= (v > 0.90 && v < 0.92) ? 0.20 : 0.08;
          if (side * u < -0.58) lum -= 0.20;
          col[i] = pick(linenR, clamp(lum, 0.05, 0.99), x, y, 0.42);
        }
      }
      // Small pearl cuff button
      const bx = Math.round(82 + side * 56 + swayS);
      const by = 112;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 1.8) col[(by + dy) * N + (bx + dx)] = pearlR[dx < 0 ? 3 : 1];
      }
    }

    // 3. Torso body panel drawn cleanly ON TOP of inner sleeve roots with natural sloping shoulders!
    const topY = 29, botY = 144;
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const swayB = breeze * 3.5 * Math.pow(v, 1.5);
      // Clean tailored shoulder slope widening smoothly then tapering gently
      let halfW;
      if (v < 0.12) halfW = 19 + (v / 0.12) * 23;
      else if (v < 0.30) halfW = 42 - ((v - 0.12) / 0.18) * 6.5;
      else halfW = 35.5 + (v - 0.30) * 4.5;
      const cx = 82 + swayB;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const u = (x - cx) / halfW;
        const hemY = botY - Math.pow(Math.abs(u), 2.1) * 14 + breeze2 * u * 2.2;
        if (y > hemY) continue;
        // Skip small shoulder notch outside neck band
        if (v < 0.06 && Math.abs(x - 82) > 19) continue;

        const i = y * N + x;
        occ[i] = 1;

        const drape = Math.sin(u * 6.5 + breeze * 0.4 * v) * 0.08 * (0.3 + v * 0.7);
        let lum = 0.66 - 0.18 * u + drape - 0.08 * Math.pow(v, 1.5) + linenTex(x, y);
        if (Math.abs(u) > 0.72) lum -= (Math.abs(u) - 0.72) * 0.85;
        if (y >= 47 && y <= 48 && Math.abs(u) > 0.15 && Math.abs(u) < 0.94) lum -= 0.11;
        // Curved armhole stitching shadows separating body & sleeves cleanly
        if (v >= 0.09 && v <= 0.36 && Math.abs(Math.abs(u) - 0.88) < 0.045) lum -= 0.24;
        if (y > hemY - 4 && y < hemY - 2 && ((x & 2) === 0)) lum -= 0.15;

        const pxDist = Math.abs(x - cx);
        if (pxDist <= 4.2 && y > 38) {
          lum += 0.07;
          if (pxDist >= 3.2 && ((y & 3) !== 0)) lum -= 0.22;
        }

        const pocketX = cx + 10, pocketY = 66;
        if (x >= pocketX && x <= pocketX + 18 && y >= pocketY && y <= pocketY + 21) {
          const pkBot = y - pocketY;
          const pkCenter = Math.abs(x - (pocketX + 9));
          if (pkBot <= 18 + (9 - pkCenter) * 0.28) {
            if (x === Math.round(pocketX) || x === Math.round(pocketX + 18) ||
                y === pocketY || pkBot >= 17 + (9 - pkCenter) * 0.28) {
              lum -= 0.20;
            } else if (pkBot <= 4) {
              lum += 0.08;
            } else {
              lum += 0.03;
            }
          }
        }

        col[i] = pick(linenR, clamp(lum, 0.05, 0.99), x, y, 0.42);
      }
    }

    // 4. Crisp stand-up banded collar wrapping front neck
    for (let y = 26; y <= 41; y++) {
      for (let x = 61; x <= 103; x++) {
        const u = (x - 82) / 19;
        const curveY = 33 + (1 - u * u) * 5.2;
        if (Math.abs(u) <= 1.0 && Math.abs(y - curveY) <= 4.6) {
          const i = y * N + x;
          occ[i] = 1;
          const seam = Math.abs(y - curveY) > 3.6;
          const lum = (seam ? 0.34 : 0.72 - u * 0.20) + linenTex(x, y);
          col[i] = pick(linenR, clamp(lum, 0.08, 0.99), x, y, 0.38);
          if (x === 82 && Math.abs(y - curveY) < 4) col[i] = stitch;
        }
      }
    }

    // 5. Row of iridescent mother-of-pearl buttons down placket
    const btnYs = [38, 52, 69, 86, 103, 120];
    for (const by of btnYs) {
      const v = (by - topY) / (botY - topY);
      const bx = Math.round(82 + breeze * 3.5 * Math.pow(v, 1.5));
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.6) {
            const bi = (by + dy) * N + (bx + dx);
            if (d > 1.9) col[bi] = pearlR[0];
            else if (dx < 0 && dy < 0) col[bi] = pearlR[3];
            else if (Math.abs(dx) <= 0.5 && Math.abs(dy) <= 0.5) col[bi] = hex("#7a6857");
            else col[bi] = pearlR[2];
          }
        }
      }
    }

    // Output with selective warm umber-taupe outline
    out.fill(0);
    for (let y = 14; y < 152; y++) {
      for (let x = 14; x < 150; x++) {
        const i = y * N + x;
        if (occ[i]) {
          out[i] = col[i];
        } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < 56 && x < 98 ? outLit : outDark;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return banded_collar_linen_hi;
},
function(){
const ear_thermometer_cover_hi = (() => {
  // 体温計の保護カバー小箱　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.40) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const boxWhiteR = R("#9fb4cc", "#bed0e3", "#d8e4f0", "#ebf2f8", "#f7fafd", "#ffffff");
  const boxSideR = R("#5a7da1", "#7196ba", "#8eb2d4", "#aecae6");
  const bandBlueR = R("#1a5b94", "#2874b3", "#3e92d4", "#65b2ea", "#9bd1f7");
  const deepBandR = R("#143c69", "#1d518a", "#2b6eb0");
  const cavityR = R("#121f36", "#1d3252", "#2b4973");
  const tipR = R("#7ba1c7", "#a0c1e0", "#c3dbf2", "#deecf9", "#f0f7fe", "#ffffff");
  const outDark = hex("#182740");
  const outLit = hex("#4c6d94");

  function fillPoly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const id = y * N + x;
          const v = fn(x, y);
          if (v) { occ[id] = 1; col[id] = v; }
        }
      }
    }
  }

  // Draw one translucent frosted conical thermometer probe cover
  function drawCone(cx, baseY, height, baseR, topR, glintPhase) {
    for (let y = Math.floor(baseY - height); y <= Math.ceil(baseY); y++) {
      const v = clamp((baseY - y) / height, 0, 1); // 0 base .. 1 tip
      const rx = baseR + (topR - baseR) * Math.pow(v, 0.85);
      // Slight rounded dome cap at tip
      const capCurve = v > 0.88 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.88) / 0.12, 2))) : 1;
      const hw = rx * capCurve;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        if (x < 6 || x >= N - 6 || y < 6 || y >= N - 6) continue;
        const u = hw > 0.1 ? (x - cx) / hw : 0; // -1 .. +1
        const i = y * N + x;
        occ[i] = 1;
        // Translucent frosted refraction: bright edges, subtle inner cool shadow wall, vertical highlight streak
        const wall = Math.abs(u);
        let lum = 0.56 - u * 0.24 + (wall > 0.72 ? 0.18 : 0) + v * 0.16;
        // Inner translucent cavity refraction line
        if (wall > 0.30 && wall < 0.48 && v < 0.84) lum -= 0.18;
        // Crisp horizontal collar flange ring near bottom
        if (v < 0.14) lum += (v < 0.06 ? -0.18 : 0.14);
        // Glossy moving sheen sweep along left-center ridge
        const gDist = Math.abs(v - glintPhase);
        if (u > -0.58 && u < -0.18 && gDist < 0.28) {
          lum += (1 - gDist / 0.28) * 0.48;
        }
        // Dark crisp rim line at outer silhouettes
        if (wall > 0.86 || (v > 0.96 && capCurve < 0.85)) {
          col[i] = tipR[1];
        } else {
          col[i] = pick(tipR, clamp(lum, 0.06, 0.99), x, y, 0.36);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    const ph = t / 36;
    // Cheerful center cover pop-up pulse (matches 16bit rhythm 2x18)
    const popRaw = Math.sin(ph * Math.PI * 2);
    const pop = Math.max(0, popRaw);
    const lift = Math.pow(pop, 0.8) * 9.5;
    const glint = (ph * 1.6) % 1.3;

    occ.fill(0);

    // 1. Back top flap lip & dark recessed box cavity behind probe covers
    fillPoly([[36, 59], [72, 41], [134, 41], [107, 60]], (x, y) => {
      const d = (x - 82) * 0.01 + (y - 48) * 0.02;
      return pick(cavityR, clamp(0.45 - d, 0.05, 0.95), x, y, 0.35);
    });
    // Back raised cardboard lip
    fillPoly([[70, 38], [134, 38], [134, 45], [70, 45]], (x, y) => {
      return pick(boxWhiteR, clamp(0.86 - (x - 70) * 0.004, 0.2, 0.99), x, y, 0.35);
    });

    // 2. Three translucent conical thermometer covers peeking out
    drawCone(60, 62, 26, 9.5, 4.2, 0.35);
    drawCone(94, 62, 25, 9.5, 4.2, 0.25);
    // Center featured cover pops up gracefully with traveling specular glint!
    drawCone(77, 64 - lift, 34, 10.8, 4.6, glint);

    // 3. Lower foreground box — clean white front panel with scalloped thumb notch
    fillPoly([[36, 62], [107, 62], [107, 140], [36, 140]], (x, y) => {
      const u = (x - 36) / 71;
      const v = (y - 62) / 78;
      // Subtle matte cardboard micro-grain
      const gr = (hash2(x, y) - 0.5) * 0.025;
      // Thumb cutout notch at top edge center
      const ndx = (x - 72) / 14;
      const ndy = (y - 62) / 9;
      if (ndx * ndx + ndy * ndy < 1.0 && y < 70) return 0;

      // Bottom deep royal-blue footer stripe
      if (v > 0.78) {
        const dash = (v > 0.89 && v < 0.93 && ((u > 0.16 && u < 0.24) || (u > 0.30 && u < 0.56) || (u > 0.64 && u < 0.72)));
        if (dash) return hex("#d4ebff");
        return pick(deepBandR, clamp(0.65 - u * 0.28 + gr, 0.06, 0.95), x, y, 0.35);
      }
      // Mid-lower glacier-blue accent band
      if (v > 0.61) {
        return pick(bandBlueR, clamp(0.74 - u * 0.26 - (v - 0.61) * 0.5 + gr, 0.08, 0.96), x, y, 0.38);
      }
      // Crisp top crease edge & subtle diagonal light gradient across clinical white panel
      let lum = 0.88 - u * 0.16 - v * 0.08 + gr;
      if (v < 0.06) lum += 0.09;
      if (u < 0.05) lum += 0.06;
      // Slight shadow right inside top rim under raised center cone
      if (v < 0.13 && Math.abs(x - 77) < 13) lum -= 0.06;

      // Clean blue circular medical cross emblem on front left
      const cdx = x - 58, cdy = y - 92;
      const cd = Math.hypot(cdx, cdy);
      if (cd <= 12.8) {
        const inCross = (Math.abs(cdx) <= 2.9 && Math.abs(cdy) <= 7.2) ||
                        (Math.abs(cdy) <= 2.9 && Math.abs(cdx) <= 7.2);
        if (inCross) return hex("#ffffff");
        return pick(bandBlueR, clamp(0.68 - cdx * 0.015 - cdy * 0.015, 0.12, 0.98), x, y, 0.35);
      }

      // Stylized clean label text bars beside cross emblem
      if (x >= 77 && x <= 97 && y >= 85 && y <= 88) return hex("#7fb2de");
      if (x >= 77 && x <= 93 && y >= 92 && y <= 95) return hex("#a2c6e6");
      if (x >= 77 && x <= 89 && y >= 99 && y <= 101) return hex("#bcd6ed");

      return pick(boxWhiteR, clamp(lum, 0.12, 0.99), x, y, 0.38);
    });

    // Subtle specular crisp white edge crease on front-right vertical fold
    for (let y = 63; y <= 139; y++) {
      if (occ[y * N + 106]) col[y * N + 106] = y > 122 ? bandBlueR[3] : boxWhiteR[5];
      if (occ[y * N + 107]) col[y * N + 107] = y > 122 ? deepBandR[0] : boxWhiteR[1];
    }

    // 4. Right shaded 3/4 side panel with matching wrapped blue bands
    fillPoly([[107, 62], [134, 41], [134, 118], [107, 140]], (x, y) => {
      const u = (x - 107) / 27;
      const topY = 62 - u * 21;
      const v = clamp((y - topY) / 78, 0, 1);
      const gr = (hash2(x, y) - 0.5) * 0.02;
      if (v > 0.78) return pick(deepBandR, clamp(0.28 - u * 0.15 + gr, 0.02, 0.7), x, y, 0.35);
      if (v > 0.61) return pick(bandBlueR, clamp(0.32 - u * 0.16 + gr, 0.05, 0.75), x, y, 0.35);
      // Slight diagonal fold crease line near top
      const seam = v < 0.04 ? 0.12 : 0;
      return pick(boxSideR, clamp(0.68 - u * 0.25 - v * 0.14 + seam + gr, 0.08, 0.94), x, y, 0.38);
    });

    // Diagonal crease highlights between front and side top edge
    for (let i = 0; i <= 34; i++) {
      const u = i / 34;
      const px = Math.round(36 + u * 34);
      const py = Math.round(61 - u * 22);
      if (py > 6 && px > 6 && occ[py * N + px]) col[py * N + px] = boxWhiteR[5];
    }

    // Crisp twinkle glint sparkle at tip when popping highest
    if (pop > 0.55) {
      const sx = 72, sy = Math.round(30 - lift);
      const r = pop > 0.8 ? 4 : 2;
      for (let i = -r; i <= r; i++) {
        if (sy + i > 5 && sy + i < N - 5) col[(sy + i) * N + sx] = hex("#ffffff");
        if (sx + i > 5 && sx + i < N - 5) col[sy * N + (sx + i)] = hex("#ffffff");
      }
      col[sy * N + sx] = hex("#fffef0");
    }

    // Selective outline
    out.fill(0);
    for (let y = 10; y < 152; y++) {
      for (let x = 22; x < 146; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < 58 && x < 105 ? outLit : outDark;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ear_thermometer_cover_hi;
},
function(){
const kids_house_frame_bed_hi = (() => {
  // 屋根枠が可愛い家型子どもベッド　12fps・44コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const birchR = R("#614331", "#855e43", "#a87d5c", "#c99f7b", "#e3c09d", "#f3dac0", "#fcf0e1");
  const birchBackR = R("#4d3325", "#694834", "#8a6247", "#a87e5f", "#c49c7b");
  const quiltR = R("#2d5a94", "#4077ba", "#5c97d9", "#83b8ee", "#b2d6f8", "#dcf0ff");
  const pillowR = R("#a7b3cc", "#c8d2e6", "#e4eaf5", "#f5f8fd", "#ffffff");
  const outDark = hex("#2e1e1a");
  const outLit = hex("#6b4c39");

  function fillPoly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const id = y * N + x;
          const v = fn(x, y);
          if (v) { occ[id] = 1; col[id] = v; }
        }
      }
    }
  }

  function beam(x0, y0, x1, y1, halfW, ramp, horizGrain = false, shadeBias = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const p0 = [x0 + nx * halfW, y0 + ny * halfW];
    const p1 = [x1 + nx * halfW, y1 + ny * halfW];
    const p2 = [x1 - nx * halfW, y1 - ny * halfW];
    const p3 = [x0 - nx * halfW, y0 - ny * halfW];
    fillPoly([p0, p1, p2, p3], (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / halfW; // -1..1 across beam
      const t = ((x - x0) * dx + (y - y0) * dy) / (len * len);
      const grain = horizGrain
        ? snoise(x * 0.14, y * 0.65) * 0.16
        : snoise(x * 0.55, y * 0.12) * 0.16;
      // Soft bevel highlight on upper-left edge
      const bevel = (u > 0.55 ? 0.18 : u < -0.58 ? -0.22 : 0);
      // Tiny recessed dowel pin holes near joints
      let dowel = 0;
      if ((t < 0.08 || t > 0.92) && Math.abs(u) < 0.35) dowel = -0.24;
      const lum = 0.58 + bevel + grain + shadeBias + dowel;
      return pick(ramp, clamp(lum, 0.05, 0.98), x, y, 0.4);
    });
  }

  // Static frame & bed precompute
  const baseOcc = new Uint8Array(N * N);
  const baseCol = new Uint32Array(N * N);

  // Back frame posts & back roof ridge
  beam(42, 66, 42, 126, 3.8, birchBackR, false, -0.05);
  beam(118, 66, 118, 126, 3.8, birchBackR, false, -0.10);
  beam(42, 68, 80, 29, 3.8, birchBackR, false, -0.04);
  beam(80, 29, 118, 68, 3.8, birchBackR, false, -0.12);
  beam(42, 66, 118, 66, 3.4, birchBackR, true, -0.08);
  // Top roof ridge connecting front gable to back gable
  beam(80, 29, 80, 35, 3.6, birchR, true, 0.12);
  // Back slatted headboard rail
  beam(44, 96, 116, 96, 3.0, birchBackR, true, -0.06);
  for (let x = 52; x <= 108; x += 12) {
    beam(x, 96, x, 118, 2.0, birchBackR, false, -0.08);
  }

  // Mattress deck & crisp white underside
  fillPoly([[31, 108], [131, 108], [131, 126], [31, 126]], (x, y) => {
    const u = (x - 31) / 100;
    const v = (y - 108) / 18;
    const pip = (v > 0.1 && v < 0.22) ? 0.12 : 0;
    return pick(pillowR, clamp(0.76 - u * 0.16 - v * 0.26 + pip, 0.1, 0.99), x, y, 0.35);
  });

  // Soft plump pillow peeking out on left side
  for (let y = 90; y <= 114; y++) {
    for (let x = 35; x <= 68; x++) {
      const dx = (x - 52) / 16.5;
      const dy = (y - 103) / 11;
      const r2 = dx * dx + dy * dy + 0.08 * Math.sin(Math.atan2(dy, dx) * 4);
      if (r2 <= 1.0) {
        const z = Math.sqrt(Math.max(0, 1 - r2));
        let lum = 0.42 + 0.52 * z - 0.18 * dx - 0.24 * dy;
        // Cute pale pink stripe/corner tag accent
        if (dx < -0.45 && dy > -0.1 && dy < 0.45) {
          occ[y * N + x] = 1;
          col[y * N + x] = hex("#f7b2c4");
        } else {
          occ[y * N + x] = 1;
          col[y * N + x] = pick(pillowR, clamp(lum, 0.1, 0.99), x, y, 0.38);
        }
      }
    }
  }

  // Fluffy quilted sky-blue duvet blanket draped over mattress
  fillPoly([[53, 98], [76, 94], [108, 95], [130, 102], [132, 126], [56, 126], [51, 114]], (x, y) => {
    const u = (x - 52) / 80;
    const v = (y - 94) / 32;
    // Quilted diamond puff pattern across duvet
    const q1 = Math.sin((x * 0.24 + y * 0.24)) * 0.5 + 0.5;
    const q2 = Math.sin((x * 0.24 - y * 0.24)) * 0.5 + 0.5;
    const puff = Math.pow(q1 * q2, 0.42) * 0.24;
    // Folded soft cream turnover cuff along left edge near pillow
    if (u < 0.18 && y < 118) {
      const cuffL = 0.78 - u * 0.4 - v * 0.22 + puff * 0.35;
      return pick(pillowR, clamp(cuffL, 0.25, 0.99), x, y, 0.38);
    }
    // Gentle billowing blanket contour folds
    const wave = Math.sin(u * 5.2 - 0.5) * 0.12;
    let lum = 0.48 + puff + wave - u * 0.12 - Math.pow(v, 1.4) * 0.22;
    if (v > 0.72) lum -= 0.18; // vertical overhang drop shadow
    // Tiny scattered white-blue polka dots on duvet fabric
    const dot = Math.hypot(((x % 14) + 14) % 14 - 7, ((y % 12) + 12) % 12 - 6);
    if (dot < 1.3 && v < 0.75) lum += 0.26;
    return pick(quiltR, clamp(lum, 0.08, 0.99), x, y, 0.42);
  });

  // Front glossy birch lower bed rails & side panels
  beam(29, 128, 134, 128, 5.2, birchR, true, 0.08);
  // Subtle rounded bottom foot gap shadow line
  for (let x = 35; x <= 128; x++) {
    if (occ[133 * N + x]) col[133 * N + x] = birchR[1];
  }
  // Left & right foreground vertical house posts (with gentle roof overhang bevel)
  beam(29, 72, 29, 141, 4.6, birchR, false, 0.08);
  beam(134, 72, 134, 141, 4.6, birchR, false, -0.02);
  // Small slatted left side fence / headboard
  beam(29, 98, 42, 92, 3.0, birchR, true, 0.06);
  // Front pitched triangular A-frame roof rafters mitered smoothly at peak!
  beam(23, 74, 82, 24, 4.8, birchR, false, 0.14);
  beam(82, 24, 140, 74, 4.8, birchR, false, 0.0);
  // Crisp mitered peak triangular cap smoothing joint
  fillPoly([[75, 25], [82, 19], [89, 25], [82, 32]], (x, y) => {
    return pick(birchR, clamp(0.86 - (x - 75) * 0.03 - (y - 19) * 0.03, 0.25, 0.99), x, y, 0.35);
  });
  // Horizontal front eaves tie-beam behind roof gable
  beam(29, 72, 134, 72, 3.6, birchR, true, 0.04);

  // Subtle decorative round dowel bolts at corner joints
  for (const [bx, by] of [[29, 72], [134, 72], [29, 128], [134, 128], [82, 25]]) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) col[(by + dy) * N + (bx + dx)] = birchR[0];
    }
  }

  // Selective outline pass for static bed frame
  const staticFinal = new Uint32Array(N * N);
  for (let y = 14; y < 150; y++) {
    for (let x = 14; x < 150; x++) {
      const i = y * N + x;
      if (occ[i]) { staticFinal[i] = col[i]; baseOcc[i] = 1; baseCol[i] = col[i]; }
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticFinal[i] = y < 58 && x < 92 ? outLit : outDark;
      }
    }
  }

  const starColors = [
    [hex("#ff8fa3"), hex("#ffd1da")],
    [hex("#ffd447"), hex("#fff4b8")],
    [hex("#6ed6b5"), hex("#ccf7e7")],
    [hex("#79b8ff"), hex("#d4eaff")],
    [hex("#c49eff"), hex("#ede0ff")]
  ];

  function drawStar(buf, cx, cy, r, cMain, cHi) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const inside = (ax <= 1 && ay <= r) || (ay <= 1 && ax <= r) || (ax <= 2 && ay <= 2);
        const edge = !inside && ((ax <= 2 && ay <= r + 1 && Math.abs(ax) + Math.abs(ay) <= r + 2) ||
                                 (ay <= 2 && ax <= r + 1 && Math.abs(ax) + Math.abs(ay) <= r + 2));
        const px = cx + dx, py = cy + dy;
        if (px < 5 || py < 5 || px >= N - 5 || py >= N - 5) continue;
        if (inside) buf[py * N + px] = (dx <= 0 && dy <= 0) ? cHi : cMain;
        else if (edge && (ax + ay <= r + 1)) buf[py * N + px] = outDark;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const ph = t / 44;
    const sway = Math.sin(ph * Math.PI * 2);

    out.set(staticFinal);

    // Animated star garland draped gracefully beneath gable peaks
    const gx0 = 36, gx1 = 128;
    const gy0 = 66, gy1 = 66;
    const sag = 15 + sway * 1.4;
    let prevX = gx0, prevY = gy0;
    for (let i = 1; i <= 48; i++) {
      const u = i / 48;
      const sx = gx0 + (gx1 - gx0) * u;
      const sy = gy0 + Math.sin(u * Math.PI) * sag + sway * Math.sin(u * Math.PI) * 1.8;
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(sx - prevX), Math.abs(sy - prevY))));
      for (let k = 0; k <= steps; k++) {
        const px = Math.round(prevX + (sx - prevX) * k / steps);
        const py = Math.round(prevY + (sy - prevY) * k / steps);
        out[py * N + px] = hex("#4f382e");
      }
      prevX = sx; prevY = sy;
    }

    // 5 colorful miniature felt stars gently swinging along cord
    for (let k = 0; k < 5; k++) {
      const u = 0.16 + k * 0.17;
      const sx = gx0 + (gx1 - gx0) * u + sway * Math.sin(u * Math.PI) * 1.2;
      const sy = gy0 + Math.sin(u * Math.PI) * sag + 4 + sway * Math.sin(u * Math.PI) * 1.8;
      const twinkle = Math.sin(ph * Math.PI * 2 + k * 1.3);
      drawStar(out, sx, sy, 4, starColors[k][0], twinkle > 0.35 ? hex("#ffffff") : starColors[k][1]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kids_house_frame_bed_hi;
},
function(){
const brass_baritone_horn_hi = (() => {
  // 豊かな丸音の小型バリトンホルン　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.40) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const brassR = R("#381c0d", "#5e3111", "#8c4d14", "#ba6e16", "#de941c", "#f5b82c", "#ffd74d", "#ffed8a", "#fff9cc");
  const deepBellR = R("#210d0a", "#3d180e", "#632a12", "#8f4418", "#bd661e", "#e38f2b");
  const chromeR = R("#48556e", "#7687a6", "#a8b8d4", "#d9e3f5", "#ffffff");
  const outDark = hex("#29140c");
  const outLit = hex("#6b3b15");

  // Paint a gleaming tubular brass curve using max-Z depth so tubes NEVER stamp dark rings over themselves!
  const zBuf = new Float32Array(N * N);
  function drawTube(pts, ramp) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.ceil(segLen * 1.6));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const r = a[2] + (b[2] - a[2]) * u;
        const nxT = -(b[1] - a[1]) / (segLen || 1);
        const nyT = (b[0] - a[0]) / (segLen || 1);
        for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
          for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
            if (x < 5 || y < 5 || x >= N - 5 || y >= N - 5) continue;
            const d = Math.hypot(x - cx, y - cy);
            if (d > r) continue;
            const id = y * N + x;
            const dx = (x - cx) / r, dy = (y - cy) / r;
            const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
            // Keep closest frontmost tube surface so overlapping discs stay silky golden!
            if (occ[id] && z < zBuf[id] - 0.01) continue;
            occ[id] = 1;
            zBuf[id] = z;
            const lat = (dx * nxT + dy * nyT);
            let lum = 0.24 + 0.56 * z - 0.30 * dx - 0.26 * dy;
            if (lat > 0.14 && lat < 0.48 && z > 0.48) lum += 0.30;
            if (lat < -0.58) lum -= 0.16;
            col[id] = pick(ramp, clamp(lum, 0.08, 0.99), x, y, 0.36);
          }
        }
      }
    }
  }
  function resetZ() { zBuf.fill(0); }

  // Smooth cubic arc sampler helper
  function arcPts(cx, cy, rx, ry, r0, r1, a0, a1, n = 20) {
    const res = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = a0 + (a1 - a0) * u;
      res.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r0 + (r1 - r0) * u]);
    }
    return res;
  }

  // Precompute static baritone horn body & coils
  const baseOcc = new Uint8Array(N * N);
  const baseCol = new Uint32Array(N * N);

  // Back inner secondary brass return tubing coil
  resetZ();
  drawTube([
    [60, 74, 6.0], [60, 108, 6.4], ...arcPts(76, 108, 16, 16, 6.4, 6.4, Math.PI, 0, 14),
    [92, 68, 5.8], ...arcPts(82, 68, 10, 10, 5.8, 5.8, 0, -Math.PI, 12), [72, 92, 5.6]
  ], brassR);

  // Cross brace bars supporting tubes
  resetZ();
  drawTube([[56, 102, 2.8], [98, 102, 2.8]], brassR);
  drawTube([[55, 76, 2.8], [105, 76, 2.8]], brassR);

  // Main wide sweeping outer bugle bow coil (from bottom bow sweeping up to left bell throat!)
  resetZ();
  const outerBugle = [
    ...arcPts(82, 64, 24, 18, 6.0, 6.8, -0.3, -Math.PI * 0.92, 16),
    [54, 72, 7.6], [51, 98, 8.8],
    ...arcPts(78, 106, 27, 29, 9.2, 11.4, Math.PI * 0.98, 0.08, 28),
    [106, 86, 9.2], [106, 62, 7.4]
  ];
  drawTube(outerBugle, brassR);

  // Ascending bell neck sweeping boldly up-left into wide flared bell!
  resetZ();
  const bellStem = [
    [54, 96, 9.5], [51, 78, 11.2], [49, 60, 13.8], [49, 45, 19.5], [49, 36, 23.0]
  ];
  drawTube(bellStem, brassR);

  // Mouthpiece leadpipe reaching out gracefully to upper right
  resetZ();
  drawTube([[98, 82, 4.0], [116, 71, 3.6], [130, 63, 3.3]], brassR);
  resetZ();
  drawTube([[128, 64, 4.2], [137, 58, 4.6]], chromeR);

  // Flared golden brass bell rim & warm deep amber interior throat (upper-left)
  const bx = 49, by = 38, brx = 24.5, bry = 12.0;
  for (let y = by - 15; y <= by + 15; y++) {
    for (let x = bx - 27; x <= bx + 27; x++) {
      const dx = (x - bx) / brx, dy = (y - by) / bry;
      const d = Math.hypot(dx, dy);
      if (d <= 1.0) {
        const id = y * N + x;
        occ[id] = 1;
        if (d > 0.80) {
          const lum = 0.76 - dx * 0.25 - dy * 0.26;
          col[id] = pick(brassR, clamp(lum, 0.20, 0.99), x, y, 0.35);
        } else {
          const bowlL = 0.88 - Math.pow(1 - d, 0.7) * 0.82 + dy * 0.24 - dx * 0.12;
          col[id] = pick(deepBellR, clamp(bowlL, 0.03, 0.98), x, y, 0.38);
        }
      }
    }
  }

  // Three sturdy vertical brass piston valve casings clustered cleanly center-right
  const valveXs = [72, 83, 94];
  for (const vx of valveXs) {
    // Crisp dark thin separator shadow behind each casing
    for (let y = 66; y <= 111; y++) {
      occ[y * N + (vx - 5)] = 1; col[y * N + (vx - 5)] = brassR[0];
    }
    resetZ();
    drawTube([[vx, 68, 4.4], [vx, 108, 4.4]], brassR);
    // Silver bottom valve caps
    for (let dy = 0; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const id = (109 + dy) * N + (vx + dx);
        occ[id] = 1;
        col[id] = pick(chromeR, clamp(0.65 - dx * 0.12 - dy * 0.12, 0.1, 0.98), vx + dx, 109 + dy, 0.35);
      }
    }
    // Silver top screw collar cap
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const id = (67 + dy) * N + (vx + dx);
        occ[id] = 1;
        col[id] = pick(chromeR, clamp(0.75 - dx * 0.12 - dy * 0.15, 0.15, 0.99), vx + dx, 67 + dy, 0.35);
      }
    }
  }

  // Extra highlight bow reflection streak on plump lower curve
  for (let i = 0; i < 16; i++) {
    const a = 0.45 + i * 0.08;
    const sx = Math.round(78 + Math.cos(a) * 28);
    const sy = Math.round(106 + Math.sin(a) * 30);
    if (occ[sy * N + sx]) col[sy * N + sx] = brassR[8];
  }

  // Bake static outline buffer
  const staticFinal = new Uint32Array(N * N);
  for (let y = 12; y < 152; y++) {
    for (let x = 16; x < 150; x++) {
      const i = y * N + x;
      if (occ[i]) { staticFinal[i] = col[i]; baseOcc[i] = 1; baseCol[i] = col[i]; }
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticFinal[i] = y < 56 && x < 76 ? outLit : outDark;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    const ph = t / 36;
    out.set(staticFinal);

    // 1. Animate 3 alternating valve pistons pressing smoothly down & popping back up
    for (let k = 0; k < 3; k++) {
      const vx = valveXs[k];
      const pressWave = Math.sin(ph * Math.PI * 2 + k * 2.1);
      const press = Math.max(0, pressWave) * 5.2;
      const topY = Math.round(54 + press);
      // Piston rod shaft
      for (let y = topY + 2; y <= 65; y++) {
        for (let dx = -1; dx <= 1; dx++) {
          out[y * N + (vx + dx)] = dx === 0 ? chromeR[4] : chromeR[1];
        }
      }
      // Pearl/chrome round finger button cap
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.abs(dx) === 4 && Math.abs(dy) === 2) continue;
          const py = topY + dy, px = vx + dx;
          out[py * N + px] = (Math.abs(dx) === 4 || Math.abs(dy) === 2)
            ? outDark
            : pick(chromeR, clamp(0.84 - dx * 0.1 - dy * 0.18, 0.2, 0.99), px, py, 0.3);
        }
      }
    }

    // 2. Warm golden sound wave arcs pulsing gracefully upward above the bell!
    for (let w = 0; w < 2; w++) {
      const u = (ph + w * 0.5) % 1;
      const lift = u * 16;
      const fade = u < 0.18 ? u / 0.18 : 1 - Math.pow((u - 0.18) / 0.82, 1.3);
      if (fade <= 0.12) continue;
      const rx = 18 + u * 18;
      const ry = 6 + u * 5;
      const wy = 29 - lift;
      const steps = 42;
      for (let s = 0; s <= steps; s++) {
        const a = Math.PI + (s / steps) * Math.PI;
        const px = Math.round(bx + Math.cos(a) * rx);
        const py = Math.round(wy + Math.sin(a) * ry);
        if (py < 6 || px < 8 || px >= N - 8) continue;
        if (bayer(px, py) > fade * 1.15) continue;
        const c = fade > 0.65 ? hex("#fff6bf") : hex("#ffcf4d");
        out[py * N + px] = c;
        if (py + 1 < N - 6 && fade > 0.45) out[(py + 1) * N + px] = hex("#f0a824");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_baritone_horn_hi;
},
function(){
const sun_bear_crescent_hi = (() => {
  // 胸に太陽模様のマレーグマ　12fps・47コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // Velvety short black fur with rich indigo/slate-blue sheen highlights
  const furR = R("#0e101c", "#171c2e", "#222a42", "#313c59", "#465578", "#627399", "#8799bf");
  const goldR = R("#a15210", "#cf7513", "#f09e1c", "#ffc42e", "#ffe366", "#fff4ab");
  const snoutR = R("#6e432e", "#996140", "#c48458", "#e3a776", "#f5c99d", "#ffe3c2");
  const tongueR = R("#8f2446", "#c4395e", "#ea5b7c", "#ff829e", "#ffb8c7");
  const outDark = hex("#0c0d17");
  const outLit = hex("#262f47");

  // Velvety short-fur micro directional stroke bias
  function furGrain(x, y) {
    return (hash2(x, y >> 1) - 0.5) * 0.085;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= Math.floor(cy + ry + 1); y++) {
      if (y < 6 || y >= N - 6) continue;
      const dy = (y - cy) / ry;
      const hw = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        if (x < 6 || x >= N - 6) continue;
        const dx = (x - cx) / rx;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - r2));
        const v = fn(x, y, dx, dy, z);
        if (v) { occ[y * N + x] = 1; col[y * N + x] = v; }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 47) + 47) % 47;
    const ph = t / 47;
    const swayX = Math.sin(ph * Math.PI * 2) * 3.0;
    const bobY = Math.abs(Math.sin(ph * Math.PI * 2)) * 2.5;
    const headTiltX = swayX * 1.45;
    const headY = 58 - bobY;
    const tongueWag = Math.sin(ph * Math.PI * 4) * 3.2;

    occ.fill(0);

    // 1. Plump sitting bear torso body
    ell(82 + swayX * 0.45, 108 - bobY * 0.3, 33, 34, (x, y, dx, dy, z) => {
      let lum = 0.16 + 0.56 * Math.max(0, -0.35 * dx - 0.55 * dy + 0.72 * z) + furGrain(x, y);
      // Warm rim bounce on upper shoulder from golden crescent glow
      if (dy < -0.35 && Math.abs(dx) > 0.35) lum += 0.12;
      // Crisp radiant golden U-shaped sun crescent marking across chest!
      const cdx = (x - (84 + swayX * 0.45)) / 22;
      const cdy = (y - (94 - bobY * 0.3)) / 18;
      const rC = Math.hypot(cdx, cdy);
      const uRing = Math.abs(rC - 0.72);
      const inHorns = cdy > -0.22 && cdy < 0.92 && uRing < 0.25 && !(cdy < 0.08 && Math.abs(cdx) < 0.56);
      if (inHorns) {
        const core = 1 - uRing / 0.26;
        const gl = 0.50 + core * 0.46 - cdy * 0.14;
        if (uRing > 0.20 && bayer(x, y) < 0.40) {
          return pick(furR, clamp(lum + 0.08, 0.05, 0.92), x, y, 0.35);
        }
        return pick(goldR, clamp(gl, 0.14, 0.99), x, y, 0.36);
      }
      return pick(furR, clamp(lum, 0.03, 0.92), x, y, 0.40);
    });

    // 2. Stubby front arms hugging torso gently
    for (const side of [-1, 1]) {
      const ax = 82 + swayX * 0.5 + side * 26;
      const ay = 109 - bobY * 0.25;
      ell(ax, ay, 12.5, 22, (x, y, dx, dy, z) => {
        const lum = 0.18 + 0.56 * Math.max(0, -0.35 * dx - 0.52 * dy + 0.72 * z) + furGrain(x, y);
        return pick(furR, clamp(lum + (side < 0 ? 0.08 : -0.02), 0.03, 0.92), x, y, 0.40);
      });
    }

    // 3. Cute chubby seated hind feet & padded paws with little claws
    for (const side of [-1, 1]) {
      const fx = 82 + side * 20;
      const fy = 135;
      ell(fx, fy, 13.5, 9.5, (x, y, dx, dy, z) => {
        const lum = 0.20 + 0.55 * Math.max(0, -0.3 * dx - 0.5 * dy + 0.76 * z) + furGrain(x, y);
        // Cute lighter paw pad dots peeking forward
        if (side * dx > 0.15 && dy > 0.05 && Math.hypot(dx - side * 0.32, dy - 0.25) < 0.35) {
          return snoutR[2];
        }
        return pick(furR, clamp(lum, 0.04, 0.92), x, y, 0.38);
      });
      // Little pale claw tips on feet
      for (let c = -1; c <= 1; c++) {
        const cx = Math.round(fx + c * 4 + side * 2);
        const cy = fy + 6;
        if (occ[cy * N + cx]) {
          col[cy * N + cx] = hex("#c7b8a8");
          col[(cy + 1) * N + cx] = hex("#e8ddd1");
        }
      }
    }

    // 4. Small rounded ears on upper sides of head
    for (const side of [-1, 1]) {
      const ex = 82 + headTiltX + side * 25;
      const ey = headY - 22;
      ell(ex, ey, 9.5, 9.5, (x, y, dx, dy, z) => {
        const lum = 0.18 + 0.52 * Math.max(0, -0.4 * dx - 0.5 * dy + 0.72 * z) + furGrain(x, y);
        if (Math.hypot(dx, dy + 0.05) < 0.48 && dy > -0.3) return pick(snoutR, 0.30 + 0.2 * z, x, y, 0.35);
        return pick(furR, clamp(lum, 0.04, 0.90), x, y, 0.38);
      });
    }

    // 5. Round velvety sun-bear head facing slightly viewer-right
    ell(82 + headTiltX, headY, 31, 26, (x, y, dx, dy, z) => {
      let lum = 0.18 + 0.62 * Math.max(0, -0.38 * dx - 0.54 * dy + 0.72 * z) + furGrain(x, y);
      // Indigo glossy fur crown highlight on upper left forehead
      if (dy < -0.25 && dx < 0.25 && z > 0.68) lum += 0.14;
      return pick(furR, clamp(lum, 0.04, 0.96), x, y, 0.40);
    });

    // 6. Soft warm tan-ochre muzzle snout
    const mx = 84 + headTiltX;
    const my = headY + 7;
    ell(mx, my, 15.5, 11.5, (x, y, dx, dy, z) => {
      let lum = 0.36 + 0.54 * Math.max(0, -0.35 * dx - 0.52 * dy + 0.76 * z);
      // Cheek tan brow spot highlights above eyes (classic cute sun bear mark!)
      return pick(snoutR, clamp(lum, 0.12, 0.99), x, y, 0.38);
    });

    // Tiny warm tan eyebrow tufts above expressive eyes
    for (const side of [-1, 1]) {
      const bx = 83 + headTiltX + side * 12;
      const by = headY - 9;
      ell(bx, by, 4.2, 2.2, () => snoutR[3]);
    }

    // 7. Glossy button eyes with bright twinkle sparkle
    for (const side of [-1, 1]) {
      const ex = 84 + headTiltX + side * 13;
      const ey = headY - 2;
      ell(ex, ey, 4.0, 4.3, (x, y, dx, dy) => {
        if (dx < -0.1 && dy < -0.1 && Math.hypot(dx + 0.32, dy + 0.34) < 0.40) return hex("#ffffff");
        if (dx > 0.2 && dy > 0.3 && Math.hypot(dx - 0.25, dy - 0.35) < 0.25) return hex("#9cb5db");
        return hex("#090910");
      });
    }

    // 8. Cute dark button nose on upper muzzle
    ell(mx + 1, my - 3.5, 6.2, 4.2, (x, y, dx, dy, z) => {
      if (dx < 0 && dy < -0.15 && Math.hypot(dx + 0.25, dy + 0.35) < 0.38) return hex("#c2cde0");
      return pick(furR, clamp(0.08 + 0.26 * z, 0, 0.45), x, y, 0.3);
    });

    // 9. Happy long pink tongue lolling playfully out right side of mouth!
    const tBaseX = mx + 3;
    const tBaseY = my + 3;
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const tx = tBaseX + u * (8 + tongueWag * 0.7);
      const ty = tBaseY + u * 16 + Math.sin(u * Math.PI) * 2.5;
      const r = 4.6 - u * 0.7 + (u > 0.8 ? -1.1 : 0);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const px = Math.round(tx + dx), py = Math.round(ty + dy);
            const id = py * N + px;
            occ[id] = 1;
            const centerCrease = Math.abs(dx - (u * 0.5)) < 0.7 && u < 0.72;
            if (d > r - 1.1) col[id] = tongueR[0];
            else if (centerCrease) col[id] = tongueR[1];
            else col[id] = pick(tongueR, clamp(0.72 - dx * 0.12 - dy * 0.10 + (u > 0.65 ? 0.12 : 0), 0.15, 0.99), px, py, 0.32);
          }
        }
      }
    }

    // Output with selective obsidian-indigo outline
    out.fill(0);
    for (let y = 14; y < 152; y++) {
      for (let x = 22; x < 142; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < 60 && x < 92 ? outLit : outDark;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sun_bear_crescent_hi;
},
function(){
const wind_carved_hoodoo_spire_hi = (() => {
  // 赤い帽子岩の細長い尖塔地形　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const rockR = R("#2e1314", "#4f1e1a", "#752c1e", "#9e3f23", "#c45a2a", "#df7938", "#f09d52", "#f9c278", "#ffe0a3");
  const baseR = R("#261014", "#421a1a", "#632820", "#893b25", "#ad502c", "#cc6f3a");
  const sandR = R("#d4996e", "#e8bc8e", "#f7dab5", "#fff2d9");
  const scrubR = R("#2f4526", "#4b6b32", "#749643");
  const outDark = hex("#261012");
  const outLit = hex("#6e2f20");

  // 1. Desert sandstone pedestal mound at bottom
  for (let y = 122; y <= 145; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - 82) / 56;
      const v = (y - 122) / 23;
      const dome = 1.0 - Math.pow(Math.abs(u), 2.15) + 0.08 * snoise(x * 0.14, y * 0.2);
      if (v > (1.0 - dome) * 0.92 && Math.abs(u) <= 1.0) {
        // Gentle jagged desert base horizon curve
        if (y > 142 - Math.abs(u) * 3) continue;
        const i = y * N + x;
        occ[i] = 1;
        const n = snoise(x * 0.18, y * 0.25);
        const strata = Math.sin(y * 0.45 + n * 1.8) * 0.16;
        let lum = 0.62 - u * 0.22 - v * 0.34 + strata + (n - 0.5) * 0.18;
        // Shadow cast beneath the tall spire column
        if (Math.abs(u) < 0.38 && v < 0.45) lum -= 0.26;
        col[i] = pick(baseR, clamp(lum, 0.05, 0.95), x, y, 0.48);
      }
    }
  }

  // Scattered angular desert pebbles & dry green scrub tuft at lower left
  const pebbles = [[44, 134, 4.5, 2.8], [54, 139, 3.2, 2.0], [116, 136, 4.0, 2.5], [108, 140, 2.8, 1.8]];
  for (const [px, py, rx, ry] of pebbles) {
    for (let y = Math.floor(py - ry); y <= Math.ceil(py + ry); y++) {
      for (let x = Math.floor(px - rx); x <= Math.ceil(px + rx); x++) {
        if (Math.hypot((x - px) / rx, (y - py) / ry) <= 1.0) {
          occ[y * N + x] = 1;
          col[y * N + x] = pick(rockR, clamp(0.68 - (x - px) * 0.08 - (y - py) * 0.14, 0.08, 0.9), x, y, 0.4);
        }
      }
    }
  }
  // Tiny hardy desert scrub tuft on left ridge
  const tuftX = 48, tuftY = 131;
  for (let b = -3; b <= 3; b++) {
    for (let h = 0; h <= 6 - Math.abs(b); h++) {
      const px = tuftX + b * 1.4 + Math.sin(h * 0.5) * (b * 0.2);
      const py = tuftY - h;
      occ[Math.round(py) * N + Math.round(px)] = 1;
      col[Math.round(py) * N + Math.round(px)] = pick(scrubR, h / 6, px, py, 0.35);
    }
  }

  // 2. Stratified eroded sandstone spire column (tall undulating silhouette)
  function columnHalfW(y) {
    const v = clamp((y - 54) / 76, 0, 1); // 0 just under cap .. 1 pedestal flare
    // Narrow waist near top & mid, thicker bulges, wide flaring skirt foot
    const bulge = Math.sin(v * Math.PI * 3.1 + 0.5) * 4.2;
    const pinch = v < 0.20 ? (0.20 - v) * 28 : 0;
    const base = 16.5 + Math.pow(v, 2.2) * 14.5 + bulge - pinch * 0.3;
    const notch = Math.sin(y * 0.42) * 1.8 + (snoise(y * 0.18, 2.1) - 0.5) * 3.6;
    return base + notch;
  }

  for (let y = 52; y <= 130; y++) {
    const hw = columnHalfW(y);
    const cx = 82 + Math.sin(y * 0.07) * 2.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw; // -1..1
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const i = y * N + x;
      occ[i] = 1;

      const n1 = snoise(x * 0.14, y * 0.18);
      const n2 = snoise(x * 0.32, y * 0.35);
      // Horizontal sedimentary sandstone bedding layers!
      const layerCoord = y * 0.34 + Math.sin(x * 0.09) * 0.7 + n1 * 1.3;
      const strataBand = Math.sin(layerCoord * 2.2) * 0.5 + 0.5;
      const groove = Math.abs(Math.sin(layerCoord * 1.1)) < 0.16 ? -0.22 : 0;
      // Vertical canyon weathering fissure crack
      const crack = Math.abs(u - 0.12 - Math.sin(y * 0.12) * 0.08) < 0.045 && y > 72 && y < 118 ? -0.26 : 0;
      // Deep ambient overhang shadow directly beneath the wide capstone rock!
      const capShadow = y < 68 ? -0.42 * (1 - (y - 52) / 16) : 0;
      // Warm left sunlight wrapping across round desert column
      let lum = 0.24 + 0.48 * z - 0.26 * u + (strataBand - 0.5) * 0.28 + groove + crack + capShadow + (n2 - 0.5) * 0.12;
      // Ochre sandstone bright highlight stripe on lit left bands
      if (u < -0.15 && strataBand > 0.78 && y > 68) lum += 0.14;
      col[i] = pick(rockR, clamp(lum, 0.02, 0.99), x, y, 0.45);
    }
  }

  // 3. Chunky wind-sculpted harder capstone rock perched at top
  const capCx = 82, capCy = 39, capRx = 28, capRy = 18.5;
  for (let y = 18; y <= 60; y++) {
    for (let x = 50; x <= 114; x++) {
      const n = snoise(x * 0.13, y * 0.14);
      const u = (x - capCx) / capRx;
      const v = (y - capCy) / capRy;
      // Slightly flat bottom overhang & bumpy domed top crown
      const wobble = 0.12 * Math.sin(Math.atan2(v, u) * 5 + 0.6) + (n - 0.5) * 0.18;
      const d = Math.hypot(u, v > 0 ? v * 1.15 : v) - wobble;
      if (d <= 1.0) {
        const i = y * N + x;
        occ[i] = 1;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
        const strata = Math.sin(y * 0.36 + n * 2.1) * 0.16;
        const pit = snoise(x * 0.38, y * 0.38) > 0.78 ? -0.18 : 0;
        let lum = 0.30 + 0.46 * z - 0.32 * v - 0.22 * u + strata + pit;
        if (v > 0.42) lum -= 0.28; // dark overhang underside
        if (v < -0.35 && u < 0.25) lum += 0.14; // bright desert sunlit top rim
        col[i] = pick(rockR, clamp(lum, 0.04, 0.99), x, y, 0.45);
      }
    }
  }

  // Bake static hoodoo with selective sandstone-umber outline
  const staticFinal = new Uint32Array(N * N);
  for (let y = 14; y < 150; y++) {
    for (let x = 16; x < 148; x++) {
      const i = y * N + x;
      if (occ[i]) staticFinal[i] = col[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticFinal[i] = y < 48 && x < 92 ? outLit : outDark;
      }
    }
  }

  // Swirling dry desert sand ribbons (back pass + front pass wrapping around spire!)
  const ribbons = [
    { y: 74, rx: 32, tilt: 5, speed: 1, phase: 0.0, len: 1.65 },
    { y: 96, rx: 37, tilt: 6, speed: 1, phase: 0.48, len: 1.90 },
    { y: 114, rx: 41, tilt: 5, speed: 1, phase: 0.74, len: 1.45 }
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48;
    out.set(staticFinal);

    // Draw back-half swirling sand wisps first (behind column where sin < 0)
    for (const pass of [0, 1]) {
      for (const r of ribbons) {
        const baseAng = ph * Math.PI * 2 * r.speed + r.phase * Math.PI * 2;
        const steps = 38;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const a = baseAng - r.len * (1 - u);
          const isFront = Math.sin(a) >= 0;
          if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;
          const px = Math.round(82 + Math.cos(a) * r.rx);
          const py = Math.round(r.y + Math.sin(a) * r.tilt + Math.sin(a * 2 + u * 3) * 1.5);
          if (px < 8 || py < 8 || px >= N - 8 || py >= N - 8) continue;
          // Fade ends smoothly via Bayer dither
          const fade = Math.sin(u * Math.PI);
          if (fade < 0.25 && bayer(px, py) > fade * 2.5) continue;
          const isRock = occ[py * N + px] !== 0;
          if (pass === 0 && isRock) continue;
          const c = pick(sandR, clamp(0.45 + fade * 0.50, 0.1, 0.99), px, py, 0.35);
          out[py * N + px] = c;
          if (u > 0.3 && u < 0.8 && fade > 0.65 && py + 1 < N - 6 && (!isRock || pass === 1)) {
            out[(py + 1) * N + px] = sandR[1];
          }
        }
      }
      // Subtle floating wind-borne sand dust motes
      if (pass === 1) {
        for (let k = 0; k < 6; k++) {
          const a = ph * Math.PI * 2 + k * 1.15;
          const px = Math.round(82 + Math.cos(a) * (34 + (k & 1) * 11));
          const py = Math.round(68 + k * 9 + Math.sin(a * 2) * 5);
          if (px > 10 && py > 10 && px < N - 10 && py < N - 10) {
            if (Math.sin(a) >= -0.2 || !occ[py * N + px]) {
              out[py * N + px] = sandR[k % 2 ? 3 : 2];
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wind_carved_hoodoo_spire_hi;
}
]);
