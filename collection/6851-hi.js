window.pixelBatch("6851-hi",[
function(){
const wooden_train_whistle_hi = (() => {
  // 四音鳴る木製の汽車笛おもちゃ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const WOOD = [
    hex("#6e4729"), hex("#8c5e38"), hex("#ab784b"), hex("#c79665"),
    hex("#dfb583"), hex("#f0cfa0"), hex("#fae4be"), hex("#fff3d9")
  ];
  const RED = [hex("#590f1b"), hex("#7d1828"), hex("#a62235"), hex("#cc3342"), hex("#e84f58"), hex("#ff8a8a"), hex("#ffbab8")];
  const HOLE = [hex("#140b0a"), hex("#261512"), hex("#3b231e")];
  const STEAM = [hex("#b8cedb"), hex("#d1e1eb"), hex("#e8f2f8"), hex("#f6fbff"), hex("#ffffff")];
  const NOTE_A = [hex("#b0202b"), hex("#e03843"), hex("#ff7d7d"), hex("#ffbaba")];
  const NOTE_B = [hex("#ab6b10"), hex("#d98d1c"), hex("#f7bd3e"), hex("#ffe88a")];
  const OUT_DARK = hex("#2e1a15");
  const OUT_STEAM = hex("#8aa0b2");
  const OUT_NOTE = hex("#45181e");

  function sample(ramp, val, x, y, amt = 0.36) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function fillDisc(cx, cy, r, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - r - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + r + 1));
    const y0 = Math.max(5, Math.floor(cy - r - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + r + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / r, v = (y + 0.5 - cy) / r;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, col, grp, w = 1.0) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      if (w <= 1.1) pset(x0 + dx * q, y0 + dy * q, col, grp);
      else fillDisc(x0 + dx * q, y0 + dy * q, w * 0.5, () => col, grp);
    }
  }
  function fillPoly(pts, fn, grp) {
    let minY = size, maxY = 0, minX = size, maxX = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.max(5, Math.floor(minY)); y <= Math.min(size - 6, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(5, Math.ceil(xs[k])); x <= Math.min(size - 6, Math.floor(xs[k + 1])); x++) {
          const col = fn(x, y, (x - minX) / w, (y - minY) / h);
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }

  // Pre-bake static wooden whistle body centered around vertical offset 0
  const bodyBuf = new Uint32Array(size * size);
  const bodyGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    const oy = 7;
    const pTop = (s, w) => [38 + s * 84 + w * 25.5, 69 + s * 35 - w * 16.0 + oy];
    const pBot = (s, w) => [38 + s * 84 + w * 25.5, 95 + s * 35 - w * 16.0 + oy];

    // Beveled wooden mouthpiece tip jutting upper-left
    fillPoly([
      [23, 72 + oy], [49, 60 + oy], [64, 69 + oy], [38, 83 + oy]
    ], (x, y, u) => {
      const grain = Math.sin(x * 0.14 - y * 0.25) * 0.06;
      return sample(WOOD, clamp(0.88 - u * 0.14 + grain, 0, 1), x, y, 0.34);
    }, 1);
    fillPoly([
      [23, 72 + oy], [38, 83 + oy], [38, 95 + oy], [23, 81 + oy]
    ], (x, y, u, v) => sample(WOOD, clamp(0.38 - v * 0.12 + u * 0.06, 0, 1), x, y, 0.32), 1);
    // Dark recessed air slot inside mouthpiece tip
    drawLine(27, 74 + oy, 36, 80 + oy, HOLE[0], 1, 2.2);

    // Main sunlit birch top face with 4 carved sound chamber slots & red painted waist band
    fillPoly([pTop(0, 0), pTop(1, 0), pTop(1, 1), pTop(0, 1)], (x, y) => {
      const s = ((x - 38) * 84 + (y - 69 - oy) * 35) / (84 * 84 + 35 * 35);
      if (s > 0.40 && s < 0.57) {
        const edge = s < 0.425 || s > 0.545;
        return sample(RED, edge ? 0.88 : 0.62 - (s - 0.485) * 0.4, x, y, 0.32);
      }
      const n = smoothNoise(x * 0.09, y * 0.24);
      const grain = Math.sin((x * 0.12 - y * 0.32) + n * 2.4) * 0.075;
      let sh = 0.80 + grain + (s < 0.08 ? 0.12 : 0) - s * 0.08;
      return sample(WOOD, clamp(sh, 0.48, 1), x, y, 0.36);
    }, 1);

    // Long front-left wooden side face (warm shade + red band)
    fillPoly([pTop(0, 0), pTop(1, 0), pBot(1, 0), pBot(0, 0)], (x, y, u, v) => {
      const s = (x - 38) / 84.0;
      if (s > 0.40 && s < 0.57) {
        let rSh = 0.44 - v * 0.22;
        if (v < 0.12) rSh += 0.26;
        else if (v > 0.86) rSh -= 0.18;
        return sample(RED, clamp(rSh, 0, 1), x, y, 0.32);
      }
      const grain = Math.sin(y * 0.48 + smoothNoise(x * 0.08, y * 0.2) * 2.2) * 0.085;
      let sh = 0.42 - v * 0.14 + grain + (v < 0.10 ? 0.22 : 0);
      return sample(WOOD, clamp(sh, 0.12, 0.72), x, y, 0.36);
    }, 1);

    // Right blocked end-cap face with chamfer & brass pin dots
    fillPoly([pTop(1, 0), pTop(1, 1), pBot(1, 1), pBot(1, 0)], (x, y, u, v) => {
      let sh = 0.32 + (u < 0.14 || v < 0.14 ? 0.18 : 0) - (u > 0.86 || v > 0.86 ? 0.14 : 0);
      sh += (smoothNoise(x * 0.25, y * 0.25) - 0.5) * 0.08;
      return sample(WOOD, clamp(sh, 0, 1), x, y, 0.34);
    }, 1);
    fillDisc(138, 102 + oy, 1.9, () => WOOD[0], 1);
    fillDisc(129, 111 + oy, 1.9, () => WOOD[0], 1);

    // Four crisp carved rectangular windway sound holes (4 tones!)
    const holePairs = [[0.14, 0.205], [0.26, 0.325], [0.64, 0.705], [0.76, 0.825]];
    for (const [s0, s1] of holePairs) {
      fillPoly([pTop(s0, 0.22), pTop(s1, 0.22), pTop(s1, 0.78), pTop(s0, 0.78)], (x, y, u, v) => {
        return v < 0.28 ? HOLE[2] : (v < 0.55 ? HOLE[1] : HOLE[0]);
      }, 1);
      const a0 = pTop(s0, 0.22), a1 = pTop(s0, 0.78);
      drawLine(a0[0] - 1, a0[1], a1[0] - 1, a1[1], WOOD[7], 1, 1.2);
    }

    // Crisp beveled edge along front ridge between top & side faces
    const c0 = pTop(0, 0), c1 = pTop(1, 0);
    drawLine(c0[0], c0[1], c1[0], c1[1], WOOD[7], 1, 1.3);
    drawLine(c0[0], c0[1] + 2, c1[0], c1[1] + 2, WOOD[0], 1, 1.1);
    bodyBuf.set(cBuf);
    bodyGrp.set(gBuf);
  }

  function drawNote(cx, cy, pal, isDouble) {
    const x = Math.round(cx), y = Math.round(cy);
    fillDisc(x, y, 4.0, (px, py, u, v) => sample(pal, clamp(0.62 - u * 0.3 - v * 0.3, 0, 1), px, py, 0.25), 8);
    drawLine(x + 3.2, y, x + 3.2, y - 13, pal[1], 8, 2.2);
    if (isDouble) {
      fillDisc(x + 11.5, y - 2.5, 4.0, (px, py, u, v) => sample(pal, clamp(0.62 - u * 0.3 - v * 0.3, 0, 1), px, py, 0.25), 8);
      drawLine(x + 14.8, y - 2.5, x + 14.8, y - 15.5, pal[1], 8, 2.2);
      drawLine(x + 3.0, y - 12.5, x + 14.8, y - 15.0, pal[1], 8, 3.0);
      drawLine(x + 3.0, y - 13.0, x + 14.8, y - 15.5, pal[3], 8, 1.2);
    } else {
      drawLine(x + 3.2, y - 12.5, x + 9.8, y - 9.2, pal[1], 8, 2.4);
      drawLine(x + 3.2, y - 13.0, x + 9.8, y - 9.7, pal[3], 8, 1.1);
    }
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 40 + 40) % 40;
    const ph = t / 40 * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.45 ? -2 : 0;

    // 1. Copy pre-baked wooden whistle body with playful tooting bob
    for (let y = 55; y <= 145; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= size) continue;
      const dstRow = y * size;
      const srcRow = sy * size;
      for (let x = 18; x <= 152; x++) {
        if (bodyBuf[srcRow + x]) {
          cBuf[dstRow + x] = bodyBuf[srcRow + x];
          gBuf[dstRow + x] = bodyGrp[srcRow + x];
        }
      }
    }

    // 2. Cute billowing white train steam puffs drifting upper-left ("po-ppo!")
    for (let k = 0; k < 2; k++) {
      const sp = (t / 40 + k * 0.5) % 1;
      const sx = 41 - sp * 9.0 + Math.sin(sp * Math.PI * 2 + k) * 5.8 + k * 12.0;
      const sy = 58 - sp * 32.0;
      const sr = sp < 0.3 ? 5.2 + sp * 16.0 : sp < 0.75 ? 10.0 + (sp - 0.3) * 3.0 : Math.max(2.6, 11.4 - (sp - 0.75) * 30.0);
      if (sr >= 2.6) {
        const puff = (px, py, rad) => {
          fillDisc(px, py, rad, (x, y, u, v, d) => {
            const nz = Math.sqrt(Math.max(0, 1 - d * d));
            return sample(STEAM, clamp(0.56 - 0.35 * v - 0.16 * u + 0.36 * nz, 0, 1), x, y, 0.32);
          }, 9);
        };
        puff(sx, sy, sr);
        if (sr > 6.2) {
          puff(sx + sr * 0.52, sy + 1.8, sr * 0.62);
          puff(sx - sr * 0.45, sy + 2.4, sr * 0.55);
        }
      }
    }

    // 3. Two bouncy colorful musical notes popping joyfully upward
    const np1 = (t / 40) % 1;
    if (np1 < 0.90) {
      drawNote(78 + np1 * 13 + Math.sin(np1 * Math.PI * 2) * 4.5, 60 - np1 * 31, NOTE_A, false);
    }
    const np2 = (t / 40 + 0.45) % 1;
    if (np2 < 0.88) {
      drawNote(105 + np2 * 11 - Math.cos(np2 * Math.PI * 2) * 4.5, 69 - np2 * 36, NOTE_B, true);
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) {
          out[i] = ng === 9 ? OUT_STEAM : (ng === 8 ? OUT_NOTE : OUT_DARK);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_train_whistle_hi;
},
function(){
const brass_wall_sun_crest_hi = (() => {
  // 太陽顔のアンティーク真鍮レリーフ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const BRASS = [
    hex("#3b2007"), hex("#54300c"), hex("#734510"), hex("#945d17"),
    hex("#b5771e"), hex("#cf9229"), hex("#e3b03b"), hex("#f2cb57"),
    hex("#fae27d"), hex("#fff4b8"), hex("#ffffff")
  ];
  const CARVE_D = hex("#381d07");
  const CARVE_M = hex("#59320c");
  const OUT_DARK = hex("#2e1a0a");
  const OUT_SPARK = hex("#a67119");

  function sampleBrass(val, x, y, amt = 0.42) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return BRASS[clamp(Math.floor(val * (BRASS.length - 1) + d * amt), 0, BRASS.length - 1)];
  }

  const cx = 81.5, cy = 81.5;

  // Pre-bake ray metadata & central medallion static hammered brass base
  const rayMask = new Int8Array(size * size).fill(-1);
  const rayShade = new Float32Array(size * size);
  const rayLitSide = new Uint8Array(size * size);
  const rayTip = new Float32Array(size * size);
  const hammerN = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      hammerN[y * size + x] = (smoothNoise(x * 0.24, y * 0.24) - 0.5) * 0.14;
    }
  }

  for (let rIdx = 0; rIdx < 16; rIdx++) {
    const baseAng = rIdx * Math.PI / 8;
    const isStraight = (rIdx & 1) === 0;
    const rayLen = isStraight ? 66.5 : 63.0;
    const steps = 110;
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const rad = 26.0 + p * (rayLen - 26.0);
      const waveOff = isStraight ? 0 : Math.sin(p * Math.PI * 2.5) * (0.14 * (1 - p * 0.45));
      const ang = baseAng + waveOff;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const tx = -sa, ty = ca;
      const halfW = (1 - p) * (isStraight ? 8.2 : 7.4) + 0.9;
      for (let w = -halfW; w <= halfW; w += 0.48) {
        const px = Math.round(cx + ca * rad + tx * w);
        const py = Math.round(cy + sa * rad + ty * w);
        if (px < 5 || px >= size - 5 || py < 5 || py >= size - 5) continue;
        const i = py * size + px;
        const sideLit = w < -0.25 ? 1 : 0;
        const edge = Math.abs(w) > halfW - 1.6;
        let sh = sideLit ? 0.68 : 0.34;
        if (edge) sh = sideLit ? 0.56 : 0.14;
        else if (Math.abs(w) < 0.9) sh = 0.80; // embossed central ridge
        rayMask[i] = rIdx;
        rayShade[i] = sh + hammerN[i] * 0.65;
        rayLitSide[i] = sideLit;
        rayTip[i] = p;
      }
    }
  }

  // Pre-bake central domed antique hammered brass medallion + sculpted classical sun face
  const faceBuf = new Uint32Array(size * size);
  const faceMask = new Uint8Array(size * size);
  {
    const R = 32.8;
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const u = (x - cx) / R, v = (y - cy) / R;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const i = y * size + x;
          faceMask[i] = 1;
          const d = Math.sqrt(d2);
          const nz = Math.sqrt(Math.max(0, 1 - d2));
          let sh = 0.24 - 0.38 * u - 0.44 * v + 0.62 * nz + hammerN[i];
          if (d > 0.90) {
            sh = u + v < 0 ? 0.78 : 0.14;
          } else if (d > 0.79) {
            const bead = Math.sin(Math.atan2(v, u) * 16.0);
            sh = bead > 0 ? 0.74 : 0.22;
          } else {
            // Subtle raised cheek glow inside sculpted face
            const cL = Math.hypot((x - (cx - 13.0)) / 7.2, (y - (cy + 5.2)) / 5.4);
            const cR = Math.hypot((x - (cx + 13.0)) / 7.2, (y - (cy + 5.2)) / 5.4);
            if (cL < 1.0) sh += (1 - cL) * 0.16;
            if (cR < 1.0) sh += (1 - cR) * 0.12;
          }
          faceBuf[i] = sampleBrass(clamp(sh, 0, 1), x, y, 0.42);
        }
      }
    }

    function putFace(px, py, col) {
      const xi = Math.round(px), yi = Math.round(py);
      if (faceMask[yi * size + xi]) faceBuf[yi * size + xi] = col;
    }

    // Serene arched brow ridges
    for (let dx = -7; dx <= 7; dx += 0.5) {
      const by = cy - 9.2 + (dx * dx) * 0.065;
      putFace(cx - 11.2 + dx, by, CARVE_D);
      putFace(cx - 11.2 + dx, by + 1, CARVE_M);
      putFace(cx - 11.2 + dx, by - 1.8, BRASS[8]);
      putFace(cx + 11.2 + dx, by, CARVE_D);
      putFace(cx + 11.2 + dx, by + 1, CARVE_M);
      putFace(cx + 11.2 + dx, by - 1.4, BRASS[7]);
    }
    // Calm half-closed smiling eyes
    for (let dx = -5; dx <= 5; dx += 0.5) {
      const ey = cy - 2.6 + Math.abs(dx) * 0.25;
      putFace(cx - 11.2 + dx, ey, CARVE_D);
      putFace(cx - 11.2 + dx, ey + 1, CARVE_M);
      putFace(cx - 11.2 + dx, ey + 2.2, BRASS[8]);
      putFace(cx + 11.2 + dx, ey, CARVE_D);
      putFace(cx + 11.2 + dx, ey + 1, CARVE_M);
      putFace(cx + 11.2 + dx, ey + 2.0, BRASS[7]);
    }
    putFace(cx - 11.2, cy - 0.3, BRASS[9]);
    putFace(cx + 11.2, cy - 0.3, BRASS[8]);

    // Sculpted classical nose bridge & tip glint
    for (let dy = -7; dy <= 5.5; dy += 0.5) {
      const w = dy > 2 ? 2.2 : 1.4;
      for (let dx = -w; dx <= w; dx += 0.5) {
        const col = dx < 0.2 ? (dy < 2 ? BRASS[9] : BRASS[8]) : (dx > 1.2 ? CARVE_D : BRASS[3]);
        putFace(cx + dx, cy + dy, col);
      }
    }
    putFace(cx - 2.6, cy + 5.2, BRASS[4]);
    putFace(cx + 2.6, cy + 5.5, CARVE_D);
    putFace(cx, cy + 7.0, CARVE_M);

    // Peaceful warm subtle smile
    for (let dx = -7.5; dx <= 7.5; dx += 0.5) {
      const my = cy + 14.8 - (dx * dx) * 0.056;
      putFace(cx + dx, my, CARVE_D);
      putFace(cx + dx, my + 1, CARVE_M);
      if (Math.abs(dx) <= 5.2) putFace(cx + dx, my + 2.4, BRASS[8]);
    }
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function drawStar(scx, scy, r, col, core) {
    const xi = Math.round(scx), yi = Math.round(scy);
    for (let d = -r; d <= r; d++) {
      if (xi + d >= 5 && xi + d < size - 5) {
        const i = yi * size + (xi + d);
        cBuf[i] = Math.abs(d) <= 1 ? core : col;
        gBuf[i] = 9;
      }
      if (yi + d >= 5 && yi + d < size - 5) {
        const i = (yi + d) * size + xi;
        cBuf[i] = Math.abs(d) <= 1 ? core : col;
        gBuf[i] = 9;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const gleamAng = (t / 40) * Math.PI * 2;
    cBuf.fill(0);
    gBuf.fill(0);

    // Precompute gleam boost per ray
    const boost = new Float32Array(16);
    for (let r = 0; r < 16; r++) {
      const dAng = Math.cos(r * Math.PI / 8 - gleamAng);
      boost[r] = dAng > 0.65 ? 0.28 : (dAng > 0.15 ? 0.14 : 0);
    }

    // 1. Paint 16 sculpted alternating rays with sweeping rotating sheen
    for (let y = 10; y < size - 10; y++) {
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const i = row + x;
        const rIdx = rayMask[i];
        if (rIdx >= 0) {
          let sh = rayShade[i] + boost[rIdx] * (rayLitSide[i] ? 1.0 : 0.72);
          if (rayTip[i] > 0.85 && rayLitSide[i]) sh += 0.12;
          cBuf[i] = sampleBrass(clamp(sh, 0, 1), x, y, 0.36);
          gBuf[i] = 1;
        }
        if (faceMask[i]) {
          cBuf[i] = faceBuf[i];
          gBuf[i] = 2;
        }
      }
    }

    // 2. Crisp alternating golden sparkles twinkling at ray tips
    const sparkIdxA = Math.floor(t / 5) % 8;
    const angA = sparkIdxA * Math.PI / 4;
    drawStar(cx + Math.cos(angA) * 61.0, cy + Math.sin(angA) * 61.0, (t % 5 < 3) ? 5 : 3, BRASS[8], BRASS[10]);

    const sparkIdxB = (sparkIdxA + 4) % 8;
    const angB = sparkIdxB * Math.PI / 4 + Math.PI / 8;
    drawStar(cx + Math.cos(angB) * 57.5, cy + Math.sin(angB) * 57.5, ((t + 2) % 5 < 3) ? 5 : 3, BRASS[8], BRASS[10]);

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) out[i] = ng === 9 ? OUT_SPARK : OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_wall_sun_crest_hi;
},
function(){
const wooden_bongo_drum_pair_hi = (() => {
  // 大小二連の温かな木製ボンゴ　12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const WOOD = [
    hex("#3b1c0b"), hex("#572c15"), hex("#78401f"), hex("#99582c"),
    hex("#b87039"), hex("#d18c4d"), hex("#e6a965"), hex("#f2c88a"), hex("#fae0b1")
  ];
  const HEAD = [hex("#9e8f75"), hex("#b8a98e"), hex("#d1c4aa"), hex("#e6dac2"), hex("#f5eee0"), hex("#fffbf2")];
  const STEEL = [hex("#303642"), hex("#485161"), hex("#657082"), hex("#8792a3"), hex("#abb6c7"), hex("#d1dbe8"), hex("#f2f7fc")];
  const POP = [hex("#b83d11"), hex("#d9531e"), hex("#ff862e"), hex("#ffd166")];
  const OUT_DARK = hex("#261610");

  function sample(ramp, val, x, y, amt = 0.4) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function fillEllipse(cx, cy, rx, ry, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, col, grp, w = 1.0) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      if (w <= 1.1) pset(x0 + dx * q, y0 + dy * q, col, grp);
      else fillEllipse(x0 + dx * q, y0 + dy * q, w * 0.5, w * 0.5, () => col, grp);
    }
  }

  function drawDrum(cx, cyTop, rTop, rBot, h, hit, grpBody) {
    const sq = hit * 3.2;
    const topY = cyTop + sq * 0.55;
    const botY = cyTop + h;

    // 1. Curved stave-joined warm honey-oak wooden drum shell
    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const p = (y - topY) / Math.max(1, botY - topY);
      const bulge = Math.sin(p * Math.PI) * 2.5;
      const hw = rTop + (rBot - rTop) * p + bulge;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const stave = Math.abs(Math.sin(u * Math.PI * 3.0)) < 0.055;
        if (stave && p > 0.14 && p < 0.90) {
          pset(x, y, WOOD[1], grpBody);
        } else {
          const grain = Math.sin(y * 0.35 + u * 8.0 + smoothNoise(x * 0.12, y * 0.12) * 2.5) * 0.085;
          let sh = 0.58 - u * 0.44 + grain - Math.max(0, p - 0.8) * 0.65;
          if (u < -0.55) sh += 0.18;
          pset(x, y, sample(WOOD, clamp(sh, 0.08, 1), x, y, 0.42), grpBody);
        }
      }
    }
    // Base edge cap rim
    fillEllipse(cx, botY, rBot, 6.4, (x, y, u, v) => sample(WOOD, clamp(0.24 - u * 0.18 - v * 0.16, 0, 1), x, y, 0.35), grpBody);

    // 2. Vertical brushed steel tension lug rods & hex nuts
    for (let a = -0.82; a <= 0.82; a += 0.54) {
      const lxTop = cx + Math.sin(a) * (rTop + 1.4);
      const lxBot = cx + Math.sin(a) * (rBot + 2.2);
      drawLine(lxTop, topY + 4.5, lxBot, botY - 9.0, STEEL[2], grpBody, 2.2);
      drawLine(lxTop - 0.7, topY + 6.5, lxBot - 0.7, botY - 12.0, STEEL[5], grpBody, 1.0);
      fillEllipse(lxBot, botY - 9.0, 3.0, 3.0, (x, y, u, v, d) => {
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        return sample(STEEL, clamp(0.42 - 0.3 * u - 0.4 * v + 0.5 * nz, 0, 1), x, y, 0.3);
      }, grpBody);
    }

    // 3. Gleaming rounded chrome counter-hoop rim wrapping drum top
    fillEllipse(cx, topY + 4.0, rTop + 3.0, rTop * 0.42 + 2.4, (x, y, u, v) => {
      let sh = v < -0.2 ? 0.62 : 0.48 - u * 0.42;
      if (u < -0.4 && v > -0.1) sh += 0.25;
      return sample(STEEL, clamp(sh, 0.1, 1), x, y, 0.34);
    }, grpBody + 2);
    fillEllipse(cx, topY, rTop + 2.4, rTop * 0.40, (x, y, u, v) => {
      return sample(STEEL, clamp(0.58 - u * 0.26 - v * 0.30, 0.15, 1), x, y, 0.3);
    }, grpBody + 2);

    // 4. Taut natural ivory-white rawhide drumhead (bounces downward when struck!)
    fillEllipse(cx, topY - 0.5 + sq * 0.5, rTop - 2.6, rTop * 0.34, (x, y, u, v, d) => {
      if (hit > 0.15 && d < 0.72 && d > 0.46) return POP[3];
      const mottling = (smoothNoise(x * 0.18, y * 0.18) - 0.5) * 0.10;
      let sh = 0.72 - u * 0.24 - v * 0.26 + mottling;
      if (d > 0.85) sh = 0.14;
      return sample(HEAD, clamp(sh, 0, 1), x, y, 0.38);
    }, grpBody + 4);
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 32 + 32) % 32;
    const leftHit = t < 8 ? Math.sin(t / 8 * Math.PI) : 0;
    const rightHit = (t >= 16 && t < 24) ? Math.sin((t - 16) / 8 * Math.PI) : 0;

    // 1. Central carved wooden connecting bridge block & bolt
    for (let y = 90; y <= 113; y++) {
      const p = (y - 90) / 23;
      for (let x = 61; x <= 95; x++) {
        pset(x, y, sample(WOOD, clamp(0.76 - p * 0.62, 0, 1), x, y, 0.32), 1);
      }
    }
    fillEllipse(78, 101.5, 4.2, 4.2, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      return sample(STEEL, clamp(0.45 - 0.32 * u - 0.4 * v + 0.5 * nz, 0, 1), x, y, 0.3);
    }, 1);

    // 2. Right drum (larger hembra) & Left drum (smaller macho)
    drawDrum(111.5, 73.0, 32.5, 26.2, 56.0, rightHit, 10);
    drawDrum(48.5, 78.5, 25.8, 20.2, 50.5, leftHit, 20);

    // 3. Lively warm orange sound burst pips ("pon! pon!")
    function drawPop(sx, sy, p, scale) {
      for (let k = -1; k <= 1; k++) {
        const ang = -Math.PI * 0.5 + k * 0.72;
        const rad = (14.5 + p * 26.0) * scale;
        const bx = sx + Math.cos(ang) * rad;
        const by = sy + Math.sin(ang) * rad;
        const r = p < 0.55 ? 3.5 : 2.3;
        fillEllipse(bx, by, r, r, () => k === 0 ? POP[3] : POP[2], 9);
      }
    }
    if (t < 13) {
      const p = t / 12;
      drawPop(48.5, 61.5, p, 1.0);
      if (t < 7) {
        fillEllipse(37 - p * 4.5, 57 - p * 4.5, 1.7, 1.7, () => POP[1], 9);
        fillEllipse(60 + p * 4.5, 57 - p * 4.5, 1.7, 1.7, () => POP[1], 9);
      }
    }
    if (t >= 16 && t < 29) {
      const p = (t - 16) / 12;
      drawPop(111.5, 56.0, p, 1.06);
      if (t < 23) {
        fillEllipse(98 - p * 4.5, 51 - p * 4.5, 1.8, 1.8, () => POP[1], 9);
        fillEllipse(125 + p * 4.5, 51 - p * 4.5, 1.8, 1.8, () => POP[1], 9);
      }
    }

    // Creases cleanly separating left drum from right drum
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        if ((sg[i] === 20 || sg[i] === 22) && (sg[i - 1] === 10 || sg[i + 1] === 10 || sg[i - 1] === 12 || sg[i + 1] === 12)) {
          cBuf[i] = OUT_DARK;
        }
      }
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) out[i] = ng === 9 ? POP[0] : OUT_DARK;
      }
    }
    for (let y = 132; y < size - 2; y++) {
      const row = y * size;
      for (let x = 22; x < 142; x++) {
        const i = row + x;
        if (!out[i] && gBuf[i - size] && gBuf[i - size] !== 9 && !gBuf[i + size]) out[i] = OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_bongo_drum_pair_hi;
},
function(){
const woven_reed_mat_roll_hi = (() => {
  // い草香る丸めたゴザ素材　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const REED = [
    hex("#113d36"), hex("#1b594d"), hex("#267867"), hex("#36967f"),
    hex("#4db397"), hex("#6ecba9"), hex("#96dec2"), hex("#c4f2de"), hex("#ebfff5")
  ];
  const CORE = [hex("#705c3d"), hex("#968059"), hex("#bfaa7f"), hex("#ded0a9"), hex("#f2e7cb")];
  const HERI = [hex("#4d0d1a"), hex("#731526"), hex("#9c1f33"), hex("#c22f40"), hex("#de4c57"), hex("#f78585")];
  const OUT_DARK = hex("#132622");
  const OUT_SPARK = hex("#3f8571");

  function sample(ramp, val, x, y, amt = 0.42) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function drawStar(scx, scy, r, col, core) {
    const xi = Math.round(scx), yi = Math.round(scy);
    for (let d = -r; d <= r; d++) {
      if (xi + d >= 5 && xi + d < size - 5) pset(xi + d, yi, Math.abs(d) <= 1 ? core : col, 9);
      if (yi + d >= 5 && yi + d < size - 5) pset(xi, yi + d, Math.abs(d) <= 1 ? core : col, 9);
    }
  }

  // Geometry constants for diagonal rolled igusa rush cylinder
  const ax = 40.0, ay = 104.5;
  const bx = 124.5, by = 51.0;
  const dx = bx - ax, dy = by - ay;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;
  const R = 28.8;

  // Pre-bake static open roll concentric spiral cross-section cap
  const capBuf = new Uint32Array(size * size);
  const capGrp = new Uint8Array(size * size);
  {
    const ecx = 40.0, ecy = 104.5;
    for (let j = -31; j <= 31; j++) {
      for (let i = -26; i <= 26; i++) {
        const u = i / 23.6, v = j / 28.8;
        const r = Math.hypot(u, v);
        if (r <= 1.0) {
          const px = Math.round(ecx + i), py = Math.round(ecy + j);
          const ang = Math.atan2(v, u);
          const sp = ((r * 4.6 + ang / (Math.PI * 2)) % 1 + 1) % 1;
          let col;
          if (r > 0.85) col = sample(HERI, clamp(0.55 - v * 0.25, 0.2, 0.8), px, py, 0.35);
          else if (r < 0.24) col = r < 0.11 ? OUT_DARK : CORE[0];
          else if (sp < 0.24) col = sample(REED, 0.16 + (hash2(px, py) - 0.5) * 0.12, px, py, 0.32);
          else if (sp < 0.56) col = sample(CORE, clamp(0.45 - v * 0.2 + (sp - 0.24) * 0.5, 0, 1), px, py, 0.35);
          else col = v < 0 ? sample(CORE, 0.78, px, py, 0.3) : sample(REED, 0.38, px, py, 0.32);
          const idx = py * size + px;
          capBuf[idx] = col;
          capGrp[idx] = 3;
        }
      }
    }
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const sheenPos = -18 + (t / 35) * 145;
    const bounce = Math.sin(ph * 2) * 3.8;

    // 1. Short loosely unfurled mat flap resting on bottom-right, gently springing
    for (let u = 0; u <= 62; u += 0.5) {
      const p = u / 62;
      const fx = 64 + u * 1.05;
      const fyBase = 113.5 + u * 0.28 - Math.sin(p * Math.PI) * 2.8 + p * p * bounce;
      for (let v = 0; v <= 28; v += 0.5) {
        const px = fx + v * 0.74;
        const py = fyBase - v * 0.68;
        const isBorder = v <= 5.2 || u >= 54.0;
        let col;
        if (isBorder) {
          const diam = ((Math.round(u + v) % 7 === 0) || (Math.round(u - v) % 7 === 0));
          let hSh = v < 1.2 ? 0.90 : (u >= 59.5 ? 0.16 : (diam ? 0.34 : 0.62));
          col = sample(HERI, clamp(hSh, 0, 1), px | 0, py | 0, 0.32);
        } else {
          const rib = ((Math.round(v) % 3) === 0 ? 0.08 : -0.04);
          const weave = (((Math.round(u * 0.5) + Math.round(v * 0.5)) & 1) ? 0.05 : -0.05);
          let rSh = (p < 0.2 ? 0.16 : 0.52) + rib + weave;
          if (Math.abs((u + v) - sheenPos * 0.62) < 8.5) rSh += 0.24;
          col = sample(REED, clamp(rSh, 0, 1), px | 0, py | 0, 0.38);
        }
        pset(px, py, col, 1);
        if (v === 0 || u === 62) {
          pset(px, py + 2.0, isBorder ? HERI[0] : REED[1], 1);
          pset(px, py + 3.5, isBorder ? HERI[0] : REED[0], 1);
        }
      }
    }

    // 2. Diagonal rolled woven igusa rush cylinder with fine woven ribs & crimson brocade heri bands
    for (let s = 0; s <= len; s += 0.55) {
      const p = s / len;
      const isLeftHeri = p < 0.13;
      const isRightHeri = p > 0.87;
      const dSheen = Math.abs(s - sheenPos);
      const inSheen = dSheen < 11.5;
      const inCore = dSheen < 4.5;
      for (let w = -R; w <= R; w += 0.55) {
        const px = ax + ux * s + nx * w;
        const py = ay + uy * s + ny * w;
        const nw = w / R;
        let col;
        if (isLeftHeri || isRightHeri) {
          const seam = Math.abs(s - len * 0.13) < 1.6 || Math.abs(s - len * 0.87) < 1.6;
          if (seam) col = HERI[0];
          else {
            const pat = ((Math.round(w * 0.7) + Math.round(s * 0.5)) % 4 === 0);
            let hSh = 0.50 - nw * 0.44 + (pat ? -0.14 : 0.06);
            col = sample(HERI, clamp(hSh, 0, 1), px | 0, py | 0, 0.35);
          }
        } else {
          const rib = Math.sin(w * 1.15) * 0.095;
          const weave = (((Math.round(s * 0.45) + Math.round(w * 0.55)) & 1) ? 0.055 : -0.055);
          let sh = 0.46 - nw * 0.42 + rib + weave + (hash2(px | 0, py | 0) - 0.5) * 0.04;
          if (inCore && nw < 0.16) sh += 0.40;
          else if (inSheen && nw < 0.36) sh += 0.18;
          col = sample(REED, clamp(sh, 0.05, 1), px | 0, py | 0, 0.4);
        }
        pset(px, py, col, 2);
      }
    }

    // 3. Composite pre-baked spiral cross-section cap on front-left open roll end
    for (let i = 0; i < size * size; i++) {
      if (capBuf[i]) {
        cBuf[i] = capBuf[i];
        gBuf[i] = capGrp[i];
      }
    }

    // Crisp dark crease separating cylinder & bottom unfurled flap
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        if (sg[i] === 2 && (sg[i - 1] === 1 || sg[i + 1] === 1 || sg[i - size] === 1 || sg[i + size] === 1)) {
          cBuf[i] = OUT_DARK;
        }
      }
    }

    // Fresh woven rush sheen sparkles
    if (t >= 18 && t <= 30) {
      drawStar(121, 32, (t >= 22 && t <= 26) ? 6 : 4, REED[6], REED[8]);
    }
    if (t >= 6 && t <= 16) {
      drawStar(59, 50, 4, REED[6], REED[8]);
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) out[i] = ng === 9 ? OUT_SPARK : OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woven_reed_mat_roll_hi;
},
function(){
const wooden_shoe_brush_tin_hi = (() => {
  // 靴磨きブラシと丸い黒ワックス缶　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const WOOD = [
    hex("#3b2010"), hex("#57311a"), hex("#784726"), hex("#965b31"),
    hex("#b5733e"), hex("#cf8f52"), hex("#e6af72"), hex("#f2cca0"), hex("#fce6c5")
  ];
  const HAIR = [hex("#161011"), hex("#241b1c"), hex("#382a29"), hex("#523d39"), hex("#6e544d"), hex("#8c7065")];
  const TIN = [hex("#3d3320"), hex("#615338"), hex("#877145"), hex("#ab9156"), hex("#cfaf63"), hex("#e6cb7a"), hex("#f7e3a3"), hex("#fff8de")];
  const LID_NAVY = [hex("#131d30"), hex("#1f2e4a"), hex("#2e4469"), hex("#44608f"), hex("#6582b5")];
  const WAX = [hex("#0a0a0f"), hex("#13141c"), hex("#1f212e"), hex("#32364a"), hex("#576178"), hex("#91a0ba"), hex("#e8f0fc")];
  const RED_BAND = hex("#c73842");
  const OUT_DARK = hex("#1f1617");
  const OUT_SPARK = hex("#596880");

  function sample(ramp, val, x, y, amt = 0.38) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function fillEllipse(cx, cy, rx, ry, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function drawStar(scx, scy, r, col, core) {
    const xi = Math.round(scx), yi = Math.round(scy);
    for (let d = -r; d <= r; d++) {
      if (xi + d >= 5 && xi + d < size - 5) pset(xi + d, yi, Math.abs(d) <= 1 ? core : col, 9);
      if (yi + d >= 5 && yi + d < size - 5) pset(xi, yi + d, Math.abs(d) <= 1 ? core : col, 9);
    }
  }

  const tcx = 97.5, tcy = 114.5;

  // Pre-bake static propped-open vintage brass & navy lid + round brass polish tin base
  const tinBuf = new Uint32Array(size * size);
  const tinGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    // Vintage propped-open round tin lid behind-left
    fillEllipse(51.0, 102.5, 28.0, 26.2, (x, y, u, v, d) => {
      if (d > 0.87) return sample(TIN, clamp(0.56 - (u + v) * 0.34, 0, 1), x, y, 0.34);
      if (d > 0.74) return sample(TIN, clamp(0.76 - (u + v) * 0.34, 0, 1), x, y, 0.34);
      if (Math.abs(v) < 0.24) return v < -0.14 ? hex("#e05a63") : RED_BAND;
      return sample(LID_NAVY, clamp(0.56 - u * 0.30 - v * 0.22 + (hash2(x, y) - 0.5) * 0.05, 0, 1), x, y, 0.35);
    }, 1);
    // Crisp vintage cream label emblem band across lid center
    for (let y = 100; y <= 105; y++) {
      for (let x = 35; x <= 67; x++) pset(x, y, y === 100 ? TIN[7] : TIN[6], 1);
    }
    // Shallow round brass polish tin base walls
    for (let y = 114; y <= 131; y++) {
      const p = (y - 114) / 17;
      fillEllipse(tcx, y, 38.0, 17.4 - p * 0.9, (x, y, u) => {
        let sh = 0.48 - u * 0.46 + (hash2(x, y) - 0.5) * 0.04;
        if (y === 128 || y === 129) sh -= 0.14;
        return sample(TIN, clamp(sh, 0.08, 1), x, y, 0.36);
      }, 2);
    }
    // Rolled brass rim lip around open top of tin
    fillEllipse(tcx, tcy, 38.6, 18.0, (x, y, u, v) => {
      const sh = v < 0 ? 0.88 - u * 0.20 : 0.60 - u * 0.32;
      return sample(TIN, clamp(sh, 0.18, 1), x, y, 0.32);
    }, 2);
    tinBuf.set(cBuf);
    tinGrp.set(gBuf);
  }

  return function(frame = 0) {
    cBuf.set(tinBuf);
    gBuf.set(tinGrp);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const glide = Math.sin(ph) * 11.8;
    const glintPos = -1.0 + (t / 35) * 2.2;

    // 1. Mirror-glossy obsidian black shoe wax inside the tin with sweeping sheen glint
    fillEllipse(tcx, tcy + 0.9, 32.2, 13.8, (x, y, u, v) => {
      const dSheen = Math.abs((u * 0.9 + v * 0.5) - glintPos);
      let sh = 0.24 - u * 0.14 - v * 0.16 + (smoothNoise(x * 0.2, y * 0.2) - 0.5) * 0.05;
      if (dSheen < 0.12) sh = 0.98;
      else if (dSheen < 0.24) sh = 0.72;
      else if (dSheen < 0.36) sh = 0.45;
      return sample(WAX, clamp(sh, 0, 1), x, y, 0.34);
    }, 3);

    // 2. Contoured ergonomic beechwood horsehair shoe brush gliding rhythmically left & right
    const bx = 81.5 + glide;
    const by = 56.0 + Math.abs(Math.cos(ph)) * 2.5;

    // Dense finely combed dark horsehair bristle tufts flexing subtly during stroke
    for (let i = -37; i <= 37; i++) {
      const p = i / 37;
      const tuftLen = 20.5;
      const wobble = Math.cos(ph) * (p * 1.4);
      for (let k = 0; k <= tuftLen; k++) {
        const px = bx + i + wobble * (k / tuftLen);
        const py = by + 17.0 + k;
        const stripe = ((i & 1) === 0 ? 0.15 : -0.05) + (((i * 3) & 3) === 0 ? 0.06 : 0);
        let sh = 0.56 - p * 0.26 + stripe;
        if (k < 4) sh -= 0.26;
        else if (k > tuftLen - 5) sh += 0.22;
        pset(px, py, sample(HAIR, clamp(sh, 0, 1), px | 0, py | 0, 0.32), 4);
      }
    }

    // Contoured rounded beechwood brush handle block with finger grip groove
    for (let y = -16; y <= 16; y++) {
      const v = y / 16.0;
      const hw = 43.2 - Math.abs(v) * 3.2 - (y >= 0 && y <= 7 ? 2.8 : 0);
      for (let x = Math.round(-hw); x <= Math.round(hw); x++) {
        const u = x / hw;
        const grain = Math.sin(x * 0.18 + smoothNoise((bx + x) * 0.1, (by + y) * 0.22) * 2.6) * 0.10;
        let sh = 0.56 - u * 0.24 - v * 0.16 + grain;
        if (y >= 9) sh = 0.16 - u * 0.08;
        else if (y >= 3 && y <= 7) sh -= 0.24; // recessed finger groove
        else if (y <= -9) sh += 0.22;
        pset(bx + x, by + y, sample(WOOD, clamp(sh, 0, 1), Math.round(bx + x), Math.round(by + y), 0.38), 5);
      }
    }
    // Crisp top bevel specular highlight along wooden brush crown
    for (let x = -28; x <= 19; x++) {
      pset(bx + x, by - 12.5, WOOD[8], 5);
      pset(bx + x, by - 11.5, WOOD[7], 5);
    }

    // 3. Crisp wax sparkles & brisk polish swoosh ticks
    if (t >= 12 && t <= 24) {
      drawStar(tcx + 9, tcy + 1, (t >= 16 && t <= 20) ? 6 : 4, WAX[5], WAX[6]);
    }
    if (t >= 26 && t <= 34) {
      drawStar(tcx - 11, tcy - 1, 4, WAX[5], WAX[6]);
    }
    const dir = Math.cos(ph) >= 0 ? -1 : 1;
    fillEllipse(bx + dir * 45, by + 29, 2.2, 1.4, () => TIN[7], 9);
    fillEllipse(bx + dir * 50, by + 26.5, 1.8, 1.2, () => TIN[6], 9);

    // Subtle creases separating brush handle, bristles, tin rim, lid & glossy black wax
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        const g = sg[i];
        if (g === 5 && (sg[i - 1] === 4 || sg[i + 1] === 4 || sg[i - size] === 4 || sg[i + size] === 4)) cBuf[i] = OUT_DARK;
        if (g === 2 && (sg[i - 1] === 1 || sg[i + 1] === 1 || sg[i - size] === 1 || sg[i + size] === 1)) cBuf[i] = OUT_DARK;
        if (g === 3 && (sg[i - 1] === 2 || sg[i + 1] === 2 || sg[i - size] === 2 || sg[i + size] === 2)) cBuf[i] = OUT_DARK;
      }
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) out[i] = ng === 9 ? OUT_SPARK : OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_shoe_brush_tin_hi;
},
function(){
const emerald_wind_dash_fx_hi = (() => {
  // 疾走する翡翠色の風加速ライン　12fps・24コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // 10-stop hue-shifted emerald jade slipstream ramp (deep teal -> seafoam -> mint -> white-jade)
  const RAMP = [
    hex("#093840"),
    hex("#0c5454"),
    hex("#107568"),
    hex("#17997e"),
    hex("#24bd96"),
    hex("#42dea8"),
    hex("#76f0c5"),
    hex("#affae0"),
    hex("#dcfff2"),
    hex("#f7fffc")
  ];
  const OUT_DEEP = hex("#082933");
  const OUT_MID = hex("#0f4a52");
  const OUT_SOFT = hex("#1e6e6c");
  const OUT_MINT = hex("#3b968a");

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  // Precomputed noise ribbon field for silky air striations
  const noiseLUT = new Float32Array(sz * sz);
  for (let y = 0; y < sz; y++) {
    for (let x = 0; x < sz; x++) {
      noiseLUT[y * sz + x] = smoothNoise(x * 0.085, y * 0.16);
    }
  }

  const levelBuf = new Uint8Array(sz * sz);
  const colBuf = new Uint32Array(sz * sz);

  function psetMax(x, y, lvl) {
    if (x < 10 || x >= sz - 10 || y < 18 || y >= sz - 18) return;
    const i = y * sz + x;
    if (lvl > levelBuf[i]) {
      levelBuf[i] = lvl;
      colBuf[i] = RAMP[lvl - 1];
    }
  }

  function stampRibbon(pts, maxW, uPow, uShift, phase, fineMode) {
    const p0x = pts[0], p0y = pts[1];
    const p1x = pts[2], p1y = pts[3];
    const p2x = pts[4], p2y = pts[5];
    const p3x = pts[6], p3y = pts[7];
    const steps = 112;
    const minW = 0.65;

    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const m = 1 - u;
      const m2 = m * m, u2 = u * u;
      const x = m2 * m * p0x + 3 * m2 * u * p1x + 3 * m * u2 * p2x + u2 * u * p3x;
      const y = m2 * m * p0y + 3 * m2 * u * p1y + 3 * m * u2 * p2y + u2 * u * p3y;
      const dx = 3 * m2 * (p1x - p0x) + 6 * m * u * (p2x - p1x) + 3 * u2 * (p3x - p2x);
      const dy = 3 * m2 * (p1y - p0y) + 6 * m * u * (p2y - p1y) + 3 * u2 * (p3y - p2y);
      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len, ty = dy / len;
      const nx = -ty, ny = tx;

      // Tapered aerodynamic blade envelope: sleek sharp tail -> lush mid belly -> razor leading tip
      const env = Math.sin(Math.pow(u, uPow) * Math.PI);
      const hw = env * maxW;
      if (hw < minW) continue;

      const rr = Math.ceil(hw + 0.5);
      const cx = Math.round(x), cy = Math.round(y);
      const wave = Math.sin(u * 8.0 - phase * 2.0 + uShift);
      const leadingGlow = Math.pow(u, 1.35) * 0.55;

      for (let oy = -rr; oy <= rr; oy++) {
        const yi = cy + oy;
        if (yi < 18 || yi >= sz - 18) continue;
        const rowOff = yi * sz;
        for (let ox = -rr; ox <= rr; ox++) {
          const xi = cx + ox;
          if (xi < 10 || xi >= sz - 10) continue;
          const across = ox * nx + oy * ny;
          const along = ox * tx + oy * ty;
          if (along < -1.8 || along > 1.8) continue;
          const ad = Math.abs(across) / hw;
          if (ad > 1.0) continue;

          // Silky wind-strand striations curving seamlessly along ribbon cross-section
          const strand = Math.cos(across * (fineMode ? 1.55 : 0.95) + wave * 0.45) * 0.11;
          const core = Math.pow(1 - ad, 0.72);
          const nVal = noiseLUT[rowOff + xi] - 0.5;
          // Bright top-leading wind crest, deeper cool jade underside wake
          const topBias = across < -0.15 * hw ? 0.11 : across > 0.35 * hw ? -0.11 : 0.0;
          const dither = (bayer[((yi & 3) << 2) | (xi & 3)] - 7.5) * 0.018;

          let energy = 0.08 + core * 0.46 + leadingGlow + wave * 0.12 + strand + topBias + nVal * 0.09 + dither;
          if (u > 0.76 && ad < 0.42) energy += 0.16;
          // Crisp razor white-mint centerline vein along fast slipstream
          if (ad < 0.24 && u > 0.22) energy += 0.14;
          // Tapered dark-teal tail tip for readable contrast
          if (u < 0.16) energy -= (0.16 - u) * 1.4;

          const lvl = clamp(Math.floor(energy * 9.5) + 1, 1, 10);
          const idx = rowOff + xi;
          if (lvl > levelBuf[idx]) {
            levelBuf[idx] = lvl;
            colBuf[idx] = RAMP[lvl - 1];
          }
        }
      }
    }
  }

  function drawStreak(sx, sy, len, thickness, lvlBase, phSeed) {
    const x0 = Math.round(sx);
    const y0 = Math.round(sy);
    for (let i = 0; i < len; i++) {
      const u = i / Math.max(1, len - 1);
      const xi = x0 + i;
      if (xi < 14 || xi >= sz - 14) continue;
      const lvl = clamp(Math.round(lvlBase * (0.25 + 0.75 * u) + (u > 0.8 ? 1 : 0)), 1, 10);
      psetMax(xi, y0, lvl);
      if (thickness >= 2 && u > 0.32 && u < 0.94) {
        const yOff = Math.sin(u * Math.PI + phSeed) > 0.2 ? -1 : 1;
        psetMax(xi, y0 + yOff, clamp(lvl - 1, 1, 10));
      }
      if (thickness >= 3 && u > 0.48 && u < 0.86) {
        psetMax(xi, y0 - 1, clamp(lvl, 1, 10));
        psetMax(xi, y0 + 1, clamp(lvl - 2, 1, 10));
      }
    }
  }

  function drawSparkle(cx, cy, r, lvlRim, lvlCore) {
    const xi = Math.round(cx), yi = Math.round(cy);
    if (xi < 15 || xi >= sz - 15 || yi < 22 || yi >= sz - 22) return;
    for (let d = -r; d <= r; d++) {
      const ad = Math.abs(d);
      const lv = ad === 0 ? lvlCore : ad <= 1 ? lvlCore - 1 : ad <= r * 0.5 ? lvlRim : lvlRim - 2;
      psetMax(xi + d, yi, clamp(lv, 2, 10));
      psetMax(xi, yi + d, clamp(lv, 2, 10));
    }
    if (r >= 4) {
      const dr = Math.round(r * 0.45);
      for (let d = -dr; d <= dr; d++) {
        psetMax(xi + d, yi + d, clamp(lvlRim - 2, 2, 9));
        psetMax(xi + d, yi - d, clamp(lvlRim - 2, 2, 9));
      }
    }
    psetMax(xi, yi, lvlCore);
  }

  function drawSoftDisc(cx, cy, r, lvl) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) psetMax(x, y, d < r * 0.45 ? clamp(lvl + 1, 1, 10) : lvl);
      }
    }
  }

  function applyOutline() {
    for (let y = 17; y < sz - 17; y++) {
      const row = y * sz;
      for (let x = 9; x < sz - 9; x++) {
        const i = row + x;
        if (levelBuf[i]) continue;
        const n1 = levelBuf[i - 1], n2 = levelBuf[i + 1];
        const n3 = levelBuf[i - sz], n4 = levelBuf[i + sz];
        const mx = Math.max(n1, n2, n3, n4);
        if (!mx) continue;
        if (mx >= 9) colBuf[i] = OUT_MINT;
        else if (mx >= 6) colBuf[i] = OUT_SOFT;
        else if (mx >= 3) colBuf[i] = OUT_MID;
        else colBuf[i] = OUT_DEEP;
      }
    }
  }

  const streaks = [
    { y: 38, len: 24, th: 2, spd: 1, off: 0.04, lvl: 8 },
    { y: 58, len: 30, th: 3, spd: 2, off: 0.34, lvl: 9 },
    { y: 79, len: 36, th: 3, spd: 1, off: 0.61, lvl: 10 },
    { y: 101, len: 28, th: 2, spd: 2, off: 0.19, lvl: 9 },
    { y: 120, len: 22, th: 2, spd: 1, off: 0.78, lvl: 7 },
    { y: 69, len: 18, th: 1, spd: 2, off: 0.85, lvl: 8 },
    { y: 92, len: 20, th: 1, spd: 1, off: 0.45, lvl: 8 }
  ];

  const sparks = [
    { off: 0.08, y: 39, r: 5, big: true },
    { off: 0.47, y: 54, r: 2, big: false },
    { off: 0.25, y: 112, r: 5, big: true },
    { off: 0.72, y: 124, r: 2, big: false },
    { off: 0.56, y: 74, r: 4, big: true },
    { off: 0.88, y: 98, r: 2, big: false }
  ];

  return function(frame = 0) {
    levelBuf.fill(0);
    colBuf.fill(0);

    const f = ((frame % 24) + 24) % 24;
    const t = f / 24;
    const ph = t * Math.PI * 2;
    const bob1 = Math.sin(ph) * 4.2;
    const bob2 = Math.sin(ph + 2.094) * 3.4;
    const bob3 = Math.sin(ph + 4.188) * 3.0;
    const surge = Math.sin(ph) * 3.2;

    // Upper sweeping sleek slipstream ribbon
    stampRibbon([
      19, 63 + bob2,
      54, 34 + bob1,
      99, 41 + bob3,
      137 + surge * 0.45, 49 + bob2 * 0.45
    ], 7.4, 0.80, 0.4, ph, false);

    // Secondary delicate high wake filament
    stampRibbon([
      34, 49 + bob3 * 0.6,
      64, 32 + bob2 * 0.5,
      102, 34 + bob1 * 0.4,
      128 + surge * 0.35, 38 + bob3 * 0.3
    ], 3.1, 0.90, 2.2, ph, true);

    // Lower curling emerald gust ribbon
    stampRibbon([
      22, 114 + bob3,
      60, 129 + bob2,
      103, 105 + bob1,
      141 - surge * 0.35, 95 + bob3 * 0.45
    ], 8.2, 0.78, 1.8, ph, false);

    // Hero central broad sweeping wind blade
    stampRibbon([
      16, 91 + bob1 * 0.7,
      54, 71 + bob2 * 0.75,
      99, 85 - bob1 * 0.6,
      146 + surge * 0.25, 67 + bob2 * 0.35
    ], 11.4, 0.74, 0.0, ph, false);

    // Inner bright jade accent crest slicing upward-right
    stampRibbon([
      42, 103 - bob2 * 0.4,
      74, 83 + bob3 * 0.5,
      106, 59 - bob1 * 0.5,
      142, 47 + bob2 * 0.3
    ], 5.1, 0.88, 2.7, ph, true);

    // Subtle trailing horizontal speed streaks gliding briskly rightward
    for (let i = 0; i < streaks.length; i++) {
      const st = streaks[i];
      const p = (t * st.spd + st.off) % 1;
      const sx = 18 + p * (sz - 36 - st.len);
      const sy = st.y + Math.sin(ph + st.off * 6.28) * 2.2;
      drawStreak(sx, sy, st.len, st.th, st.lvl, st.off * 5.0);
    }

    // Crisp luminous wind sparkles & mist droplets gliding right
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const p = (t + sp.off) % 1;
      if (p < 0.08 || p > 0.92) continue;
      const x = 22 + p * 120;
      const y = sp.y + Math.sin(ph * 2 + i * 1.1) * 3.2;
      if (sp.big && p > 0.14 && p < 0.86) {
        const pulse = Math.sin(p * Math.PI);
        const rr = pulse > 0.75 ? sp.r : Math.max(2, sp.r - 2);
        drawSparkle(x, y, rr, 8, 10);
      } else {
        drawSoftDisc(x, y, p > 0.5 ? 2.1 : 1.6, p > 0.55 ? 9 : 7);
      }
    }

    applyOutline();
    data.set(colBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emerald_wind_dash_fx_hi;
},
function(){
const mini_map_radar_frame_hi = (() => {
  // 走査線が回る丸いレーダーUI　12fps・36コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // 10-stop brushed steel bezel ramp (cool slate shadow -> bright silver chrome)
  const STEEL = [
    hex("#1f2536"),
    hex("#2f384f"),
    hex("#435069"),
    hex("#5a6a87"),
    hex("#7687a6"),
    hex("#96a7c4"),
    hex("#b8c7de"),
    hex("#d6e2f2"),
    hex("#edf3fc"),
    hex("#ffffff")
  ];
  const BRASS_ACC = [hex("#5e431a"), hex("#9c7228"), hex("#d9aa43"), hex("#ffe58a")];
  const OUT_D = hex("#141524");
  const OUT_M = hex("#26293d");
  const OUT_L = hex("#47516b");

  // Phosphor CRT screen ramps
  const G_BG = [hex("#03100b"), hex("#061a12"), hex("#082419"), hex("#0b2f20"), hex("#103b28")];
  const G_GRID = [hex("#164a30"), hex("#1f6942"), hex("#2b8753")];
  const G_SWEEP = [
    hex("#0e3823"),
    hex("#165231"),
    hex("#217543"),
    hex("#329e58"),
    hex("#4cc771"),
    hex("#7be895"),
    hex("#b8faca"),
    hex("#e8ffed")
  ];
  const G_BLIP = [hex("#1d6e3c"), hex("#35b864"), hex("#78f29f"), hex("#e2ffe8")];
  const R_BLIP = [hex("#66141e"), hex("#a61f2f"), hex("#e03843"), hex("#ff6e66"), hex("#ffc2b8"), hex("#fff2f0")];
  const LENS = [hex("#7cc4c4"), hex("#b5ebe6"), hex("#e6fffb")];

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const cx = 81.5, cy = 85.0;
  const rOut = 59.0;
  const rBezelStep = 53.5;
  const rInnerLip = 48.2;
  const rIn = 46.2;

  const base = new Uint32Array(sz * sz);
  const occ = new Uint8Array(sz * sz);
  const screenMask = new Uint8Array(sz * sz);
  const lipGlowMask = new Uint8Array(sz * sz);
  const dxArr = new Float32Array(sz * sz);
  const dyArr = new Float32Array(sz * sz);
  const rArr = new Float32Array(sz * sz);
  const angArr = new Float32Array(sz * sz);
  const baseScreenCol = new Uint32Array(sz * sz);

  // Build brushed steel bezel & screen LUTs
  for (let y = 0; y < sz; y++) {
    for (let x = 0; x < sz; x++) {
      const i = y * sz + x;
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const r = Math.hypot(dx, dy);
      dxArr[i] = dx;
      dyArr[i] = dy;
      rArr[i] = r;
      let a = Math.atan2(dy, dx);
      if (a < 0) a += Math.PI * 2;
      angArr[i] = a;

      if (r <= rOut) {
        occ[i] = 1;
        if (r > rIn) {
          const nx = dx / r, ny = dy / r;
          const sun = -0.58 * nx - 0.68 * ny;
          const rimSpec = Math.pow(Math.max(0, -0.52 * nx - 0.78 * ny), 4.0) * 0.45;
          const brush = (Math.sin(r * 2.6 + hash2(x, y) * 0.35) * 0.045) + (hash2(x, y) - 0.5) * 0.04;
          let stepBias = 0;
          if (r > rOut - 2.4) stepBias = -0.34;
          else if (r > rBezelStep + 1.0) stepBias = 0.14;
          else if (Math.abs(r - rBezelStep) <= 1.0) stepBias = -0.36;
          else if (r > rInnerLip) stepBias = -0.10;
          else {
            stepBias = -0.46;
            lipGlowMask[i] = 1;
          }
          // Subtle directional degree notches carved along outer bezel ring
          const degTick = Math.abs(Math.sin(a * 18)) < 0.045 && r > rBezelStep + 1.2 && r < rOut - 2.2;
          if (degTick) stepBias -= 0.18;
          // Crisp brushed silver top-left rim bevel highlight
          if (r > rInnerLip && r < rInnerLip + 1.4 && sun > 0.15) stepBias += 0.25;

          const v = clamp(0.46 + sun * 0.44 + rimSpec + stepBias + brush, 0, 1);
          const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.025;
          const ci = clamp(Math.floor((v + dth) * 9.5), 0, 9);
          base[i] = STEEL[ci];
        } else {
          screenMask[i] = 1;
          // Pre-bake base CRT phosphor grid & scanline substrate
          const scan = (y & 1) === 0 ? 0 : 1;
          const vBase = r > 39.5 ? 0 : r > 27 ? 1 : r > 14 ? 2 : 3;
          let col = G_BG[clamp(vBase + scan - (r > 36 ? 1 : 0), 0, 4)];

          // Concentric range circles & crosshairs
          const dR1 = Math.abs(r - 15.2);
          const dR2 = Math.abs(r - 30.2);
          const dR3 = Math.abs(r - 42.5);
          if (dR1 < 0.62 || dR2 < 0.62) col = G_GRID[1];
          else if (dR1 < 1.2 || dR2 < 1.2) col = G_GRID[0];

          if (Math.abs(dx) < 0.58 || Math.abs(dy) < 0.58) {
            col = r < 43 ? G_GRID[1] : G_GRID[2];
          }
          // Subtle diagonal secondary axes
          const diag = Math.min(Math.abs(dx - dy), Math.abs(dx + dy)) * 0.7071;
          if (diag < 0.55 && r > 10 && r < 42.5 && ((x + y) & 3) === 0) {
            col = G_GRID[0];
          }
          // Fine perimeter compass degree ticks
          if (r > 40.5 && r < 45.2) {
            const major = Math.abs(Math.sin(a * 6)) < 0.025;
            const minor = Math.abs(Math.sin(a * 24)) < 0.045;
            if (major) col = G_GRID[2];
            else if (minor && r > 42.5) col = G_GRID[1];
          } else if (dR3 < 0.55) {
            col = G_GRID[0];
          }
          baseScreenCol[i] = col;
        }
      }
    }
  }

  // Top rugged mounting lug / strap loop (y=15..27)
  for (let y = 15; y <= 28; y++) {
    for (let x = 68; x <= 95; x++) {
      const dx = x - 81.5;
      if (y === 15 && Math.abs(dx) > 10) continue;
      if (y === 16 && Math.abs(dx) > 12) continue;
      // Inner rounded aperture cutout
      if (y >= 19 && y <= 22 && Math.abs(dx) <= 7.5) {
        if (!(y === 19 && Math.abs(dx) > 6.5)) continue;
      }
      const i = y * sz + x;
      occ[i] = 1;
      const nx = dx / 13.5;
      let ci = nx < -0.5 ? 7 : nx < -0.1 ? 6 : nx < 0.35 ? 4 : 2;
      if (y === 15 || y === 16) ci = clamp(ci + 2, 0, 9);
      else if (y === 23 && Math.abs(dx) < 8.5) ci = clamp(ci + 1, 0, 9);
      else if (y >= 26) ci = clamp(ci - 2, 0, 9);
      base[i] = STEEL[ci];
    }
  }

  // Left & Right knurled compass adjustment knobs
  for (const side of [-1, 1]) {
    const xStart = side < 0 ? 15 : 140;
    const xEnd = side < 0 ? 24 : 149;
    for (let y = 76; y <= 94; y++) {
      const dy = (y - 85) / 9.0;
      for (let x = xStart; x <= xEnd; x++) {
        const edgeX = side < 0 ? x === 15 : x === 149;
        if (edgeX && Math.abs(dy) > 0.78) continue;
        const i = y * sz + x;
        occ[i] = 1;
        const knurl = ((y & 1) === 0) ? 1 : -1;
        const nx = side * (x - (side < 0 ? 24 : 140)) / 9.0;
        let ci = dy < -0.45 ? 7 : dy < -0.05 ? 5 : dy < 0.4 ? 3 : 1;
        ci += knurl > 0 ? 1 : -1;
        if (nx > 0.75) ci -= 1;
        base[i] = STEEL[clamp(ci, 0, 9)];
      }
    }
    // Thin dark collar ring where knob meets bezel
    const cxCollar = side < 0 ? 23 : 141;
    for (let y = 77; y <= 93; y++) {
      base[y * sz + cxCollar] = STEEL[1];
    }
  }

  // 4 cardinal domed slotted rivets on the outer silver bezel
  const rivets = [
    [81.5, 31.2, 0.2],
    [81.5, 138.8, -0.35],
    [27.8, 85.0, 0.75],
    [135.2, 85.0, -0.8]
  ];
  for (const [rx, ry, slotAng] of rivets) {
    const ca = Math.cos(slotAng), sa = Math.sin(slotAng);
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        const px = Math.round(rx + ox), py = Math.round(ry + oy);
        const dx = px + 0.5 - rx, dy = py + 0.5 - ry;
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        const i = py * sz + px;
        occ[i] = 1;
        if (d > 3.3) {
          base[i] = STEEL[0];
          continue;
        }
        const perp = Math.abs(-dx * sa + dy * ca);
        if (perp < 0.65 && d < 2.6) {
          base[i] = STEEL[0];
        } else {
          const l = -0.55 * (dx / 3.4) - 0.6 * (dy / 3.4);
          let ci = l > 0.55 ? 9 : l > 0.25 ? 7 : l > -0.1 ? 5 : l > -0.45 ? 3 : 1;
          base[i] = STEEL[ci];
        }
      }
    }
  }
  // Small amber/brass calibration indicator screw at bottom-right bezel diagonal
  for (let oy = -3; oy <= 3; oy++) {
    for (let ox = -3; ox <= 3; ox++) {
      const px = Math.round(121 + ox), py = Math.round(121 + oy);
      const d = Math.hypot(ox, oy);
      if (d <= 2.3) {
        base[py * sz + px] = d < 0.9 ? BRASS_ACC[3] : (ox + oy < 0 ? BRASS_ACC[2] : BRASS_ACC[0]);
      }
    }
  }

  // Selective tinted outer silhouette outline
  for (let y = 1; y < sz - 1; y++) {
    for (let x = 1; x < sz - 1; x++) {
      const i = y * sz + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - sz] || occ[i + sz]) {
        const dy = y - cy, dx = x - cx;
        base[i] = dy < -28 && dx < 28 ? OUT_L : dy > 24 || dx > 30 ? OUT_D : OUT_M;
      }
    }
  }
  // Firm 2px bottom shadow rim on underside arc
  for (let y = 2; y < sz - 2; y++) {
    for (let x = 2; x < sz - 2; x++) {
      const i = y * sz + x;
      if (!base[i] && y > 118 && occ[i - sz] && !occ[i + sz]) base[i] = OUT_D;
    }
  }

  const greenBlips = [
    { x: 61, y: 105 },
    { x: 107, y: 100 },
    { x: 56, y: 69 }
  ];
  const greenAngs = greenBlips.map((bl) => {
    let a = Math.atan2(bl.y + 0.5 - cy, bl.x + 0.5 - cx);
    if (a < 0) a += Math.PI * 2;
    return a;
  });
  const hero = { x: 104, y: 64 };
  let heroAng = Math.atan2(hero.y + 0.5 - cy, hero.x + 0.5 - cx);
  if (heroAng < 0) heroAng += Math.PI * 2;

  function normDiff(sweep, ang) {
    let d = sweep - ang;
    if (d < 0) d += Math.PI * 2;
    if (d >= Math.PI * 2) d -= Math.PI * 2;
    return d;
  }

  function psetIn(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= sz || yi < 0 || yi >= sz) return;
    const i = yi * sz + xi;
    if (screenMask[i]) data[i] = c;
  }

  function discIn(cx0, cy0, rad, col) {
    const x0 = Math.floor(cx0 - rad), x1 = Math.ceil(cx0 + rad);
    const y0 = Math.floor(cy0 - rad), y1 = Math.ceil(cy0 + rad);
    const r2 = rad * rad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx0, dy = y - cy0;
        if (dx * dx + dy * dy <= r2) psetIn(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    data.set(base);
    const f = ((frame % 36) + 36) % 36;
    const sweep = (f / 36) * Math.PI * 2 - Math.PI * 0.5;
    const tailLen = Math.PI * 0.68;

    // Render phosphor screen & subtle green reflection on inner chamfer lip
    for (let y = 36; y <= 134; y++) {
      const row = y * sz;
      for (let x = 32; x <= 131; x++) {
        const i = row + x;
        if (!screenMask[i]) {
          if (lipGlowMask[i]) {
            const dLip = normDiff(sweep, angArr[i]);
            if (dLip < 0.24) data[i] = G_SWEEP[5];
            else if (dLip < 0.55) data[i] = G_SWEEP[2];
          }
          continue;
        }
        const r = rArr[i];
        const dAng = normDiff(sweep, angArr[i]);
        let col = baseScreenCol[i];

        if (dAng < tailLen && r < rIn - 0.5) {
          const k = 1 - dAng / tailLen;
          const thr = (bayer[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
          if (dAng < 0.045) col = r < 43 ? G_SWEEP[7] : G_SWEEP[6];
          else if (dAng < 0.11) col = G_SWEEP[6];
          else if (dAng < 0.20) col = G_SWEEP[5];
          else {
            const boost = k * 1.12 - thr * 0.14;
            if (boost > 0.72) col = G_SWEEP[4];
            else if (boost > 0.52) col = G_SWEEP[3];
            else if (boost > 0.34) col = G_SWEEP[2];
            else if (boost > 0.16) col = G_SWEEP[1];
            else if (boost > 0.02) col = G_SWEEP[0];
          }
        }

        // Curved glass lens sheen arcing gracefully across upper-left quadrant
        const dx = dxArr[i], dy = dyArr[i];
        if (dx < -4 && dy < -6 && r > 30.0 && r < 43.2) {
          const arcSum = dx + dy;
          if (Math.abs(r - 36.8) < 2.2 && arcSum < -36) {
            col = Math.abs(r - 36.8) < 0.9 && arcSum < -43 ? LENS[2] : LENS[1];
          } else if (Math.abs(r - 33.4) < 0.9 && arcSum < -38 && ((x + y) & 1) === 0) {
            col = LENS[0];
          }
        }
        data[i] = col;
      }
    }

    // Glowing center crosshair hub diamond
    discIn(81.5, 85.0, 3.6, G_SWEEP[2]);
    discIn(81.5, 85.0, 2.2, G_SWEEP[5]);
    psetIn(81, 85, G_SWEEP[7]);
    psetIn(82, 85, G_SWEEP[7]);

    // Friendly green phosphor blips with fade after sweep passes
    for (let k = 0; k < greenBlips.length; k++) {
      const bl = greenBlips[k];
      const bd = normDiff(sweep, greenAngs[k]);
      const hot = bd < 1.8 ? 1 - bd / 1.8 : 0;
      if (hot > 0.45) discIn(bl.x, bl.y, 3.2, G_BLIP[1]);
      discIn(bl.x, bl.y, 2.2, hot > 0.65 ? G_BLIP[2] : hot > 0.25 ? G_BLIP[1] : G_BLIP[0]);
      if (hot > 0.25) psetIn(bl.x - 1, bl.y - 1, G_BLIP[3]);
      if (hot > 0.7) psetIn(bl.x, bl.y, G_BLIP[3]);
    }

    // Priority red target blip with expanding sonar ping ring
    const tDiff = normDiff(sweep, heroAng);
    const tNorm = tDiff / (Math.PI * 2);
    const ping = tNorm < 0.46 ? 1 - tNorm / 0.46 : 0;
    if (ping > 0.06) {
      const ringR = 4.5 + (1 - ping) * 12.2;
      const ri = Math.ceil(ringR + 1.2);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          const d = Math.hypot(ox, oy);
          if (Math.abs(d - ringR) < 1.05) {
            if (ping > 0.35 || ((ox + oy + f) & 1) === 0) {
              psetIn(hero.x + ox, hero.y + oy, ping > 0.7 ? R_BLIP[3] : ping > 0.4 ? R_BLIP[2] : R_BLIP[1]);
            }
          }
        }
      }
    }
    discIn(hero.x, hero.y, ping > 0.6 ? 4.4 : 3.4, ping > 0.5 ? R_BLIP[2] : R_BLIP[0]);
    discIn(hero.x, hero.y, 2.4, ping > 0.55 ? R_BLIP[4] : ping > 0.2 ? R_BLIP[3] : R_BLIP[2]);
    discIn(hero.x - 0.5, hero.y - 0.5, 1.1, R_BLIP[5]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_map_radar_frame_hi;
},
function(){
const wooden_tandem_bicycle_hi = (() => {
  // 二人乗りの赤いレトロ自転車　12fps・24コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_D = hex("#220e1b");
  const OUT_M = hex("#3b1a22");
  const OUT_L = hex("#612e2a");

  // 9-stop glossy vintage crimson enamel ramp
  const RED = [
    hex("#3b0a17"), hex("#5e1021"), hex("#871627"),
    hex("#b51f2d"), hex("#d63138"), hex("#ed534a"),
    hex("#ff8066"), hex("#ffb399"), hex("#ffe0d1")
  ];
  const TIRE = [hex("#14131c"), hex("#22212e"), hex("#323142"), hex("#47465c"), hex("#63627a")];
  const WALL = [hex("#a3957a"), hex("#c7b99e"), hex("#e3d8c1"), hex("#f5eedf"), hex("#fffcf2")];
  const STEEL = [
    hex("#2d3345"), hex("#464f66"), hex("#68748f"),
    hex("#8f9db8"), hex("#b9c6db"), hex("#dee7f5"), hex("#ffffff")
  ];
  const LEATHER = [
    hex("#2e150b"), hex("#4a2414"), hex("#6e381d"),
    hex("#944f29"), hex("#bd6e3a"), hex("#de9254"), hex("#f5be82")
  ];
  const WOOD = [
    hex("#3d1f0f"), hex("#633519"), hex("#8c4f24"),
    hex("#b87035"), hex("#db9751"), hex("#f2bf7e")
  ];
  const BRASS = [
    hex("#4d2e0c"), hex("#7d4f14"), hex("#b57b1f"),
    hex("#e3ab36"), hex("#ffd466"), hex("#fff4b3")
  ];
  const LAMP = [hex("#f5be3b"), hex("#ffe36e"), hex("#fff6bd"), hex("#ffffff")];
  const CHAIN = [hex("#202330"), hex("#3a4054"), hex("#707a94")];

  const rWx = 39.5, fWx = 124.5, wy = 104.5;
  const rOuter = 23.6, rWall = 19.6, rRim = 16.5, rIn = 14.1;
  const rBBx = 63.5, fBBx = 97.5, bby = 101.0;
  const rTopX = 57.5, rTopY = 67.5;
  const fTopX = 91.5, fTopY = 67.5;
  const headTx = 115.0, headTy = 61.5;
  const headBx = 118.5, headBy = 76.5;

  // Scratch canvas buffers for pre-baking static chassis & tire ring
  const chassisBuf = new Uint32Array(sz * sz);
  const chassisOcc = new Uint8Array(sz * sz);
  const workBuf = new Uint32Array(sz * sz);
  const workOcc = new Uint8Array(sz * sz);

  let targetBuf = chassisBuf;
  let targetOcc = chassisOcc;

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !col) return;
    const i = yi * sz + xi;
    targetBuf[i] = col;
    targetOcc[i] = 1;
  }

  function disc(cx, cy, r, fn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(dx / r, dy / r, d / r) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      pset(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, typeof col === "function" ? col(t) : col);
    }
  }

  function tube(x0, y0, x1, y1, r, ramp, pinGold = false) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const n = ramp.length - 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        t = clamp(t, 0, 1);
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const s = ((py - qy) * 0.78 + (px - qx) * 0.34) / Math.max(0.5, r);
          const lit = clamp(0.55 - s * 0.55, 0, 1);
          let col = ramp[clamp(Math.floor(lit * n + 0.4), 0, n)];
          // Glossy specular pinstripe along upper enamel ridge
          if (s > -0.58 && s < -0.32 && d < r * 0.85) col = ramp[n];
          // Vintage brass lug collar trim near joint ends
          if (pinGold && ((t > 0.06 && t < 0.11) || (t > 0.89 && t < 0.94))) {
            col = s < 0.1 ? BRASS[4] : BRASS[1];
          }
          pset(x, y, col);
        }
      }
    }
  }

  function drawFender(wx, wy0, startDeg, endDeg) {
    for (let deg = startDeg; deg <= endDeg; deg += 1.4) {
      const a = (deg * Math.PI) / 180;
      const ca = Math.cos(a), sa = Math.sin(a);
      const topBias = -sa * 0.65 - ca * 0.25;
      for (let dr = 25.0; dr <= 28.4; dr += 0.65) {
        const edge = (dr - 25.0) / 3.4;
        let ci = clamp(Math.floor(3.5 + topBias * 2.5 + (edge > 0.6 ? 1 : -1)), 0, 8);
        if (Math.abs(dr - 26.7) < 0.42) ci = topBias > 0.1 ? 8 : 4; // crisp cream/pink enameled stripe
        pset(wx + ca * dr, wy0 + sa * dr, Math.abs(dr - 26.7) < 0.38 && topBias > 0 ? WALL[3] : RED[ci]);
      }
    }
  }

  function drawSaddle(sx, sy) {
    // Coiled chrome suspension springs underneath saddle
    for (const ox of [-7.5, 4.5]) {
      for (let oy = 4; oy <= 9; oy += 2) {
        disc(sx + ox, sy + oy, 1.35, (_u, v) => v < 0 ? STEEL[5] : STEEL[1]);
      }
    }
    // Contoured stitched brown leather cruiser saddle
    for (let oy = -5.5; oy <= 5.5; oy++) {
      const t = (oy + 5.5) / 11.0;
      const wL = -13.5 + Math.pow(t, 1.7) * 5.2;
      const wR = 11.5 - Math.pow(t, 1.2) * 3.0;
      for (let ox = Math.floor(wL); ox <= Math.ceil(wR); ox++) {
        if (oy < -3.2 && ox > 5) continue;
        if (oy > 3.2 && (ox < -7 || ox > 5)) continue;
        const vn = (oy + 5.5) / 11.0;
        const un = (ox - wL) / Math.max(1, wR - wL);
        let ci;
        if (vn < 0.22) ci = un < 0.55 ? 6 : 5;
        else if (vn < 0.45) ci = un < 0.4 ? 5 : 4;
        else if (vn < 0.72) ci = un < 0.5 ? 3 : 2;
        else ci = 1;
        if (oy > 4.2) ci = 0;
        // Saddle stitching border
        if (Math.abs(oy - 2.0) < 0.6 && ((ox & 3) === 0)) ci = 6;
        pset(sx + ox, sy + oy, LEATHER[ci]);
      }
    }
    // Rear antique brass rivets
    for (const ry of [-2.2, 0.8, 3.0]) {
      disc(sx - 11.2, sy + ry, 1.2, (_u, v) => v < 0 ? BRASS[5] : BRASS[2]);
    }
  }

  // Pre-bake static chassis (frame, fenders, wooden rear rack, saddles, handlebars, bell, headlamp)
  // Rear & front curved painted enamel fenders
  drawFender(rWx, wy, 178, 318);
  drawFender(fWx, wy, 204, 326);
  // Chrome fender stay rods
  line(rWx - 1, wy, 17, 94, STEEL[3]);
  line(rWx - 1, wy, 28, 80, STEEL[2]);
  line(fWx, wy, 149, 92, STEEL[3]);

  // Vintage wooden-slat rear cargo rack
  line(31, 74, rWx, wy, STEEL[2]);
  line(47, 74, rWx + 2, wy, STEEL[1]);
  for (let i = 0; i < 3; i++) {
    const sy = 71.5 + i * 2.1;
    for (let x = 25; x <= 51; x++) {
      const grain = ((x * 7 + i * 13) & 15) > 10 ? 1 : 0;
      pset(x, sy, WOOD[clamp(3 - i + grain, 1, 5)]);
      pset(x, sy + 1, WOOD[clamp(2 - i, 0, 4)]);
    }
  }
  tube(24, 72.5, 52, 72.5, 1.4, STEEL, false);

  // Double-diamond red enamel tandem frame with brass lug collars!
  tube(rWx, wy, rTopX, rTopY, 2.35, RED, true);
  tube(rWx, wy, rBBx, bby, 2.35, RED, true);
  tube(rBBx, bby, rTopX, rTopY, 2.85, RED, true);
  tube(fBBx, bby, fTopX, fTopY, 2.85, RED, true);
  tube(rTopX, rTopY, fTopX, fTopY, 2.85, RED, true);
  tube(rTopX + 1.5, rTopY + 3.0, fBBx, bby, 2.6, RED, true);
  tube(rBBx, bby, fBBx, bby, 2.85, RED, true);
  tube(fTopX, fTopY, headTx, headTy + 2.0, 2.85, RED, true);
  tube(fBBx, bby, headBx, headBy, 2.85, RED, true);
  tube(headTx, headTy, headBx, headBy, 3.3, RED, true);
  tube(headBx, headBy, fWx, wy, 2.6, RED, false);

  // Seat posts & stitched leather cruiser saddles
  tube(rTopX, rTopY, rTopX - 3.0, rTopY - 12.0, 2.1, STEEL, false);
  tube(fTopX, fTopY, fTopX - 2.6, fTopY - 12.0, 2.1, STEEL, false);
  drawSaddle(rTopX - 3.4, rTopY - 14.0);
  drawSaddle(fTopX - 2.8, fTopY - 14.0);

  // Swept vintage rear stoker & front cruiser handlebars with stitched leather grips
  tube(fTopX, fTopY, fTopX - 5.2, fTopY - 8.5, 1.9, STEEL, false);
  tube(fTopX - 5.2, fTopY - 8.5, fTopX - 14.5, fTopY - 9.2, 2.0, STEEL, false);
  tube(fTopX - 13.5, fTopY - 9.2, fTopX - 20.0, fTopY - 8.2, 2.55, LEATHER, false);

  tube(headTx, headTy, headTx - 1.5, headTy - 13.2, 2.2, STEEL, false);
  tube(headTx - 1.5, headTy - 13.2, headTx - 13.5, headTy - 14.0, 2.2, STEEL, false);
  tube(headTx - 11.8, headTy - 14.0, headTx - 19.5, headTy - 10.2, 2.7, LEATHER, false);
  // Subtle leather grip wrapping ridges
  for (let i = 0; i < 4; i++) {
    pset(headTx - 12.5 - i * 1.9, headTy - 13.5 + i * 0.9, LEATHER[0]);
    pset(fTopX - 14.2 - i * 1.6, fTopY - 8.9 + i * 0.3, LEATHER[0]);
  }

  // Polished brass bell on front handlebar stem
  disc(headTx + 2.4, headTy - 14.8, 3.6, (u, v) => {
    const l = -0.45 * u - 0.65 * v;
    return BRASS[clamp(Math.floor(2.6 + l * 2.6), 0, 5)];
  });

  // Vintage brass & glass headlamp housing ahead of head tube
  disc(headTx + 9.2, headTy + 3.8, 5.4, (u, v) => {
    if (u > 0.35) return v < -0.2 ? LAMP[3] : LAMP[1];
    const l = -0.4 * u - 0.65 * v;
    return BRASS[clamp(Math.floor(2.2 + l * 2.6), 0, 5)];
  });
  // Headlamp mounting bracket
  tube(headTx + 1.0, headTy + 5.5, headTx + 6.0, headTy + 5.5, 1.3, STEEL, false);

  // Rear ruby reflector tail lamp
  disc(23.2, 77.2, 3.4, (u, v) => {
    const l = -0.4 * u - 0.6 * v;
    return RED[clamp(Math.floor(5.0 + l * 3.0), 1, 8)];
  });
  pset(22, 76, WALL[4]);

  // Pre-bake reusable wheel tire + whitewall + chrome rim stamp
  const wSize = 54;
  const wHalf = 27;
  const tireStamp = new Uint32Array(wSize * wSize);
  for (let y = 0; y < wSize; y++) {
    for (let x = 0; x < wSize; x++) {
      const dx = x + 0.5 - wHalf, dy = y + 0.5 - wHalf;
      const d = Math.hypot(dx, dy);
      if (d <= rOuter && d >= rIn) {
        const ang = Math.atan2(dy, dx);
        const tread = (Math.round((ang + Math.PI) * 14) & 1) === 0;
        const top = dy < -4;
        if (d > rWall) {
          let ti = top ? (tread ? 4 : 3) : dy > 10 ? 0 : tread ? 2 : 1;
          tireStamp[y * wSize + x] = TIRE[ti];
        } else if (d > rRim) {
          let wi = top ? 4 : dy > 9 ? 0 : dy > 2 ? 1 : dy < -10 ? 3 : 2;
          if (Math.abs(d - rWall) < 0.7) wi = Math.max(0, wi - 1);
          tireStamp[y * wSize + x] = WALL[wi];
        } else {
          let si = top ? 6 : dy > 8 ? 0 : dy > 0 ? 2 : 4;
          if (Math.abs(d - rIn) < 0.65) si = Math.max(0, si - 1);
          tireStamp[y * wSize + x] = STEEL[si];
        }
      }
    }
  }

  function drawWheel(wx, wy0, ang) {
    // Spinning 12 chrome spokes behind rim
    for (let k = 0; k < 12; k++) {
      const a = ang + (k * Math.PI) / 6;
      const sx = wx + Math.cos(a) * (rIn + 0.5);
      const sy = wy0 + Math.sin(a) * (rIn + 0.5);
      line(wx, wy0, sx, sy, (k & 1) ? STEEL[4] : STEEL[2]);
    }
    // Blit pre-baked tire/whitewall/rim stamp
    const ox = Math.round(wx - wHalf), oy = Math.round(wy0 - wHalf);
    for (let y = 0; y < wSize; y++) {
      const dy = oy + y;
      const row = dy * sz;
      const sRow = y * wSize;
      for (let x = 0; x < wSize; x++) {
        const c = tireStamp[sRow + x];
        if (c) {
          const i = row + ox + x;
          workBuf[i] = c;
          workOcc[i] = 1;
        }
      }
    }
    // Rotating brass spoke valve reflector bead on rim
    const vx = wx + Math.cos(ang) * 15.2;
    const vy = wy0 + Math.sin(ang) * 15.2;
    disc(vx, vy, 2.2, (_u, v) => v < 0 ? BRASS[5] : BRASS[3]);
    // Hub flange
    disc(wx, wy0, 4.6, (u, v, d) => {
      if (d < 0.4) return STEEL[0];
      return v < -0.2 ? STEEL[6] : v > 0.35 ? STEEL[1] : STEEL[3];
    });
  }

  function drawCrank(cx, cy, ang, isFront) {
    // Toothed chrome chainring sprocket
    disc(cx, cy, isFront ? 7.4 : 8.2, (u, v, d) => {
      const a = Math.atan2(v, u);
      if (d > 0.78) return (Math.round(a * 8) & 1) ? STEEL[5] : STEEL[2];
      if (d > 0.42 && d < 0.68 && Math.abs(Math.sin(a * 2.5)) < 0.35) return 0;
      if (d < 0.3) return STEEL[6];
      return v < 0 ? STEEL[3] : STEEL[1];
    });
    // Crank arm & flat horizontal pedal with brass end-caps
    const px = cx + Math.cos(ang) * 12.2;
    const py = cy + Math.sin(ang) * 12.2;
    tube(cx, cy, px, py, 1.9, STEEL, false);
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        let c = oy < 0 ? TIRE[3] : oy > 0 ? TIRE[0] : TIRE[1];
        if (Math.abs(ox) >= 4) c = oy < 0 ? BRASS[4] : BRASS[2];
        pset(px + ox, py + oy, c);
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    workOcc.fill(0);
    targetBuf = workBuf;
    targetOcc = workOcc;

    const f = ((frame % 24) + 24) % 24;
    const ang = (f / 24) * Math.PI * 2;
    const bob = Math.round(Math.sin(ang * 2) * 1.1);

    // Draw both spinning wheels
    drawWheel(rWx, wy, ang);
    drawWheel(fWx, wy, ang);

    // Timing & drive chains with moving glint links
    for (let x = Math.round(rWx + 4); x <= Math.round(fBBx); x++) {
      const topY = bby + bob * 0.4 - 6.8;
      const botY = bby + bob * 0.4 + 6.8;
      const tick = ((x - Math.round(f * 2.1)) & 7) < 2;
      if (x >= rBBx - 2) {
        pset(x, topY, tick ? CHAIN[2] : CHAIN[0]);
        pset(x, topY + 1, CHAIN[1]);
        pset(x, botY, tick ? CHAIN[2] : CHAIN[0]);
        pset(x, botY - 1, CHAIN[1]);
      } else {
        const t = (x - rWx) / Math.max(1, rBBx - rWx);
        pset(x, wy - 3.0 + (topY - (wy - 3.0)) * t, tick ? CHAIN[2] : CHAIN[0]);
        pset(x, wy + 3.0 + (botY - (wy + 3.0)) * t, CHAIN[1]);
      }
    }

    // Blit pre-baked static tandem chassis shifted cleanly by road bob
    for (let y = 10; y < sz - 10; y++) {
      const sy = y - bob;
      if (sy < 10 || sy >= sz - 10) continue;
      const srcRow = sy * sz;
      const dstRow = y * sz;
      for (let x = 10; x < sz - 10; x++) {
        const c = chassisBuf[srcRow + x];
        if (c) {
          workBuf[dstRow + x] = c;
          workOcc[dstRow + x] = 1;
        }
      }
    }

    // Animated warm headlamp sparkle ticks ahead of lens
    const gl = (f % 12) < 6;
    const lx = headTx + 18.0;
    const ly = headTy + 3.8 + bob;
    disc(lx, ly, gl ? 2.1 : 1.4, gl ? LAMP[3] : LAMP[1]);
    if (gl) {
      line(lx - 1, ly - 5.5, lx + 1.5, ly - 7.5, LAMP[2]);
      line(lx - 1, ly + 5.5, lx + 1.5, ly + 7.5, LAMP[1]);
    }

    // Synchronized rotating cranks & pedals
    drawCrank(rBBx, bby + bob * 0.4, ang, false);
    drawCrank(fBBx, bby + bob * 0.4, ang, true);

    // Selective dark-plum tinted outline
    data.set(workBuf);
    for (let y = 1; y < sz - 1; y++) {
      const row = y * sz;
      for (let x = 1; x < sz - 1; x++) {
        const i = row + x;
        if (workOcc[i]) continue;
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - sz] || workOcc[i + sz]) {
          data[i] = y > 118 ? OUT_D : y < 60 ? OUT_L : OUT_M;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_tandem_bicycle_hi;
},
function(){
const stone_lighthouse_cottage_hi = (() => {
  // 赤白縞の小さな灯台と番人小屋　12fps・48コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const OUT_SOLID = hex("#211626");
  const OUT_TOP = hex("#453340");
  const OUT_BEAM = hex("#ab7d1a");
  const OUT_SMOKE = hex("#7f8ba3");

  const ROCK = [
    hex("#222736"), hex("#32394c"), hex("#475066"),
    hex("#606b85"), hex("#7c87a3"), hex("#9ca7bf"), hex("#c2cbe0")
  ];
  const GRASS = [
    hex("#163d28"), hex("#215c36"), hex("#307d44"),
    hex("#4aa34e"), hex("#72c95e"), hex("#a4e678"), hex("#d2f7a1")
  ];
  const WALL = [
    hex("#7a7064"), hex("#998f81"), hex("#b8ae9e"),
    hex("#d4cbb9"), hex("#ebe4d5"), hex("#f7f2e6"), hex("#fffdf5")
  ];
  const RED = [
    hex("#4f121e"), hex("#731a27"), hex("#9c2330"),
    hex("#c72f37"), hex("#e34b4b"), hex("#f77268"), hex("#ffa699")
  ];
  const BLUE = [
    hex("#112242"), hex("#18335e"), hex("#224980"),
    hex("#2f63a6"), hex("#4581c9"), hex("#6ca6e3"), hex("#a6d1fa")
  ];
  const WOOD = [hex("#2e1810"), hex("#4d2a1b"), hex("#704026"), hex("#965b36"), hex("#bd7c4d")];
  const IRON = [hex("#1f2433"), hex("#333a4f"), hex("#4f5873"), hex("#707b99"), hex("#9ba7c2")];
  const BEAM = [
    hex("#b5851f"), hex("#d4a42c"), hex("#edc742"),
    hex("#ffe169"), hex("#fff19c"), hex("#fffad4"), hex("#ffffff")
  ];
  const WIN = [hex("#b5731a"), hex("#e3a334"), hex("#ffd866"), hex("#fff5b8"), hex("#ffffff")];
  const SMOKE = [hex("#b0bacf"), hex("#ccd5e6"), hex("#e6ecf7"), hex("#f7faff")];

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const base = new Uint32Array(sz * sz);
  const baseGrp = new Uint8Array(sz * sz); // 1=solid, 2=beam, 3=smoke
  const work = new Uint32Array(sz * sz);
  const workGrp = new Uint8Array(sz * sz);

  function psetB(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !c) return;
    const i = yi * sz + xi;
    base[i] = c;
    baseGrp[i] = 1;
  }
  function rectB(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) psetB(x + i, y + j, c);
  }
  function polyB(pts, fn) {
    let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const px = x + 0.5, py = y + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) psetB(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }

  // Shift whole island slightly left so eastward rotating beam stays nicely centered
  const ox = -4;

  // Rugged layered coastal granite cliff island (y=110..146)
  polyB([
    [22 + ox, 138], [26 + ox, 121], [43 + ox, 113],
    [74 + ox, 110], [104 + ox, 111], [129 + ox, 119],
    [136 + ox, 136], [128 + ox, 146], [30 + ox, 146]
  ], (x, y) => {
    const n1 = smoothNoise(x * 0.08, y * 0.14);
    const n2 = smoothNoise(x * 0.22 + 5.1, y * 0.26 - 2.3);
    const strata = Math.sin(y * 0.28 + n1 * 2.2);
    const topLit = (128 - y) * 0.025;
    const rightSh = (x > 96 + ox) ? -0.22 : (x < 46 + ox ? 0.12 : 0);
    const crack = (Math.abs(strata) < 0.08 && n2 > 0.55) || y >= 142;
    if (crack) return ROCK[0];
    const v = clamp(0.38 + n1 * 0.34 + n2 * 0.16 + topLit + rightSh, 0, 1);
    const dth = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.025;
    return ROCK[clamp(Math.floor((v + dth) * 6.5), 0, 6)];
  });

  // Lush overhanging coastal turf & tiny wildflower specks
  for (let x = 25 + ox; x <= 129 + ox; x++) {
    const topY = 112 + Math.round(Math.sin((x - ox) * 0.075) * 2.3);
    const drop = (x > 34 + ox && x < 120 + ox) ? 8 : 5;
    const clump = Math.round(smoothNoise(x * 0.18, 2.4) * 5);
    for (let j = 0; j < drop + clump; j++) {
      const y = topY + j;
      const blade = smoothNoise(x * 0.45, y * 0.25);
      let ci;
      if (j === 0) ci = blade > 0.4 ? 6 : 5;
      else if (j <= 2) ci = blade > 0.5 ? 5 : 4;
      else if (j <= 5) ci = blade > 0.45 ? 3 : 2;
      else ci = j === drop + clump - 1 ? 0 : 1;
      if (x > 105 + ox) ci = clamp(ci - 1, 0, 6);
      psetB(x, y, GRASS[ci]);
    }
    if ((x === 42 + ox || x === 78 + ox || x === 112 + ox)) {
      psetB(x, topY - 1, WIN[3]);
      psetB(x + 1, topY - 1, RED[5]);
    }
  }

  // Stone chimney behind pitched cottage roof
  for (let y = 70; y <= 94; y++) {
    for (let x = 44 + ox; x <= 53 + ox; x++) {
      const mortar = (y % 5 === 0) || (((x + ((y / 5) | 0) * 3) % 6) === 0);
      const ci = mortar ? 1 : (x < 48 + ox ? 4 : x < 51 + ox ? 3 : 2);
      psetB(x, y, WALL[ci]);
    }
  }
  rectB(42 + ox, 68, 14, 3, ROCK[4]);
  rectB(42 + ox, 68, 8, 1, ROCK[5]);
  rectB(42 + ox, 70, 14, 2, ROCK[1]);

  // Cream stone keeper's cottage walls with subtle ashlar blocks & wear
  for (let y = 92; y <= 114; y++) {
    for (let x = 39 + ox; x <= 82 + ox; x++) {
      const mortarH = (y % 6 === 0);
      const mortarV = (((x + (((y / 6) | 0) % 2) * 5) % 10) === 0);
      const wear = (smoothNoise(x * 0.16, y * 0.16) - 0.5) * 0.18;
      let baseL = x < 47 + ox ? 0.85 : x < 68 + ox ? 0.65 : x < 76 + ox ? 0.42 : 0.25;
      if (y <= 94) baseL -= 0.35; // deep eave shadow
      if (y >= 112) baseL -= 0.25;
      if (mortarH || mortarV) baseL -= 0.16;
      const ci = clamp(Math.floor((baseL + wear) * 6.5), 0, 6);
      psetB(x, y, WALL[ci]);
    }
  }
  // Wooden arched cottage door with plank seams & brass doorknob
  for (let y = 100; y <= 115; y++) {
    for (let x = 62 + ox; x <= 73 + ox; x++) {
      if (y === 100 && (x === 62 + ox || x === 73 + ox)) continue;
      const plank = ((x - ox) % 3 === 0);
      let ci = plank ? 0 : (x < 66 + ox ? 3 : x < 70 + ox ? 2 : 1);
      if (y === 100 || y === 101) ci = clamp(ci - 1, 0, 4);
      psetB(x, y, WOOD[ci]);
    }
  }
  rectB(69 + ox, 108, 2, 2, BEAM[4]);
  // Stone cottage doorstep
  rectB(60 + ox, 114, 16, 2, ROCK[4]);
  rectB(60 + ox, 115, 16, 1, ROCK[2]);

  // Cottage multi-pane glowing casement frame & flower box
  rectB(45 + ox, 98, 12, 11, WOOD[0]);
  rectB(46 + ox, 99, 10, 9, WIN[2]);
  rectB(46 + ox, 99, 4, 4, WIN[3]);
  psetB(47 + ox, 100, WIN[4]);
  rectB(51 + ox, 99, 1, 9, WOOD[0]);
  rectB(46 + ox, 103, 10, 1, WOOD[0]);
  rectB(44 + ox, 109, 14, 2, WALL[5]);
  rectB(45 + ox, 108, 12, 1, GRASS[4]);
  psetB(47 + ox, 107, RED[5]);
  psetB(51 + ox, 107, WIN[3]);
  psetB(54 + ox, 107, RED[4]);

  // Pitched blue slate-tiled cottage roof with individual overlapping shingles!
  polyB([
    [30 + ox, 94], [47 + ox, 76], [83 + ox, 76], [90 + ox, 94]
  ], (x, y) => {
    const row = (y - 76) >> 2;
    const shift = (row & 1) * 3;
    const tileEdgeH = ((y - 76) & 3) === 3;
    const tileEdgeV = ((x + shift) % 6) === 0;
    const tint = hash2((x + shift) / 6 | 0, row) * 0.25 - 0.1;
    let l = x < 47 + ox ? 0.72 : x > 76 + ox ? 0.22 : 0.48;
    if (y <= 78) l += 0.24;
    if (y >= 92) l -= 0.28;
    if (tileEdgeH || tileEdgeV) l -= 0.24;
    return BLUE[clamp(Math.floor((l + tint) * 6.5), 0, 6)];
  });
  // Crisp ridge cap along roof peak
  rectB(46 + ox, 75, 38, 2, BLUE[6]);
  rectB(46 + ox, 77, 38, 1, BLUE[2]);

  // Red & white striped tapered cylindrical lighthouse tower
  const lcx = 104.5 + ox;
  for (let y = 55; y <= 115; y++) {
    const t = (y - 55) / 60;
    const hw = 10.6 + t * 7.2;
    const stripe = Math.floor((y - 55) / 10.2);
    const ramp = (stripe & 1) === 0 ? RED : WALL;
    const stripePos = ((y - 55) / 10.2) % 1;
    for (let x = Math.floor(lcx - hw); x <= Math.ceil(lcx + hw); x++) {
      const nx = (x + 0.5 - lcx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      // Cylindrical warm-lit left / cool-shaded right
      const cyl = clamp(0.58 - nx * 0.52 - nx * nx * 0.18, 0, 1);
      const tex = (smoothNoise(x * 0.24, y * 0.20) - 0.5) * 0.12;
      let val = cyl + tex;
      if (y < 59) val -= 0.26; // deck overhang shadow
      if (stripePos < 0.08) val -= 0.10; // crisp stripe seam
      psetB(x, y, ramp[clamp(Math.floor(val * 6.5), 0, 6)]);
    }
  }

  // Tower arched doorway & stacked recessed portholes
  for (let y = 105; y <= 115; y++) {
    for (let x = Math.round(lcx - 3.5); x <= Math.round(lcx + 3.5); x++) {
      if (y === 105 && Math.abs(x - lcx) > 2.2) continue;
      psetB(x, y, x < lcx ? WOOD[2] : WOOD[0]);
    }
  }
  for (const wy0 of [72, 88]) {
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox2 = -2; ox2 <= 2; ox2++) {
        const d = Math.hypot(ox2, oy);
        if (d <= 2.3) psetB(Math.round(lcx) + ox2, wy0 + oy, d > 1.4 ? IRON[0] : (oy < 0 ? WIN[3] : WIN[1]));
      }
    }
  }

  // Wrought-iron cantilevered gallery deck & railings
  rectB(Math.round(lcx - 16), 51, 33, 4, IRON[2]);
  rectB(Math.round(lcx - 15), 51, 29, 1, IRON[4]);
  rectB(Math.round(lcx - 16), 54, 33, 2, IRON[0]);
  for (let x = Math.round(lcx - 15); x <= Math.round(lcx + 15); x += 5) {
    rectB(x, 45, 2, 6, IRON[3]);
    psetB(x, 45, IRON[4]);
  }
  rectB(Math.round(lcx - 15), 45, 31, 2, IRON[3]);
  rectB(Math.round(lcx - 15), 45, 26, 1, IRON[4]);

  // Red dome lantern roof & ornate brass weathervane finial
  for (let y = 26; y <= 37; y++) {
    const t = (y - 26) / 11;
    const hw = 12.2 * Math.sqrt(Math.max(0.05, 1 - Math.pow(1 - t, 2)));
    for (let x = Math.floor(lcx - hw); x <= Math.ceil(lcx + hw); x++) {
      const nx = (x + 0.5 - lcx) / Math.max(1, hw);
      const rib = Math.abs(Math.sin(nx * 5)) < 0.14 ? -0.14 : 0;
      const val = clamp(0.62 - nx * 0.45 + rib - (y > 35 ? 0.2 : 0), 0, 1);
      psetB(x, y, RED[clamp(Math.floor(val * 6.5), 0, 6)]);
    }
  }
  rectB(Math.round(lcx - 2), 20, 4, 6, BEAM[2]);
  rectB(Math.round(lcx - 1), 17, 2, 9, BEAM[4]);
  psetB(Math.round(lcx - 1), 17, BEAM[6]);

  const lRoomY = 42.5;

  function drawBeam(ang) {
    const dx = Math.cos(ang);
    const depth = Math.sin(ang);
    const absX = Math.abs(dx);
    if (absX < 0.14) return;
    // Clamp rightward reach so total bounding box stays comfortably <= 148px
    const maxLen = dx > 0 ? Math.min(48, 148 - lcx) : Math.min(48, lcx - 18);
    const len = 14 + absX * (maxLen - 14);
    const spread = 0.19 + (1 - absX) * 0.11;
    const dir = dx >= 0 ? 1 : -1;
    for (let s = 8; s <= len; s++) {
      const u = s / len;
      const hw = 3.2 + s * spread;
      const px = lcx + dir * s;
      const yi0 = Math.floor(lRoomY - hw), yi1 = Math.ceil(lRoomY + hw);
      const xi = Math.round(px);
      if (xi < 16 || xi >= sz - 14) continue;
      for (let yi = yi0; yi <= yi1; yi++) {
        if (yi < 14 || yi >= sz - 14) continue;
        const v = Math.abs(yi - lRoomY) / hw;
        if (v > 1) continue;
        const str = (1 - u * 0.72) * (1 - v * 0.62) * (depth > -0.25 ? 1.0 : 0.76);
        const thr = (bayer[((yi & 3) << 2) | (xi & 3)] - 7.5) * 0.022;
        if (str + thr < 0.24) continue;
        const i = yi * sz + xi;
        if (depth < 0 && baseGrp[i] === 1) continue;
        const ci = clamp(Math.floor((str + thr) * 6.5), 0, 6);
        work[i] = BEAM[ci];
        workGrp[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    work.set(base);
    workGrp.set(baseGrp);

    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const ang = t * Math.PI * 2;
    const depth = Math.sin(ang);

    // Subtle warm flickering lantern glow inside cottage casement
    const winPulse = Math.sin(ang * 3) > 0.35;
    if (winPulse) {
      work[100 * sz + (48 + ox)] = WIN[4];
      work[105 * sz + (54 + ox)] = WIN[3];
    }

    if (depth < 0) drawBeam(ang);

    // Lantern glass room & rotating Fresnel bulb lens
    const lx0 = Math.round(lcx - 9), lx1 = Math.round(lcx + 9);
    for (let y = 37; y <= 46; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * sz + x;
        const isMullion = x === lx0 || x === lx1 || x === lx0 + 5 || x === lx1 - 5;
        if (isMullion) {
          work[i] = IRON[x < lcx ? 2 : 0];
        } else {
          work[i] = depth > 0.3 ? BEAM[5] : BEAM[4];
        }
        workGrp[i] = 1;
      }
    }
    const fx = Math.round(lcx + Math.cos(ang) * 4.5);
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox2 = -3; ox2 <= 3; ox2++) {
        const d = Math.hypot(ox2, oy);
        if (d <= 3.1) {
          const i = (42 + oy) * sz + (fx + ox2);
          work[i] = d < 1.7 ? BEAM[6] : BEAM[5];
        }
      }
    }

    if (depth >= 0) drawBeam(ang);

    // Forward lens burst cross-glint when beam points toward viewer
    if (depth > 0.62) {
      const rSpan = depth > 0.88 ? 11 : 6;
      const cx0 = Math.round(lcx);
      for (let d = -rSpan; d <= rSpan; d++) {
        const col = Math.abs(d) <= 3 ? BEAM[6] : Math.abs(d) <= 6 ? BEAM[5] : BEAM[3];
        work[42 * sz + cx0 + d] = col;
        workGrp[42 * sz + cx0 + d] = 2;
        work[(42 + d) * sz + cx0] = col;
        workGrp[(42 + d) * sz + cx0] = 2;
      }
    }

    // Soft rising stone chimney smoke puffs with gentle slate outline
    for (let s = 0; s < 4; s++) {
      const p = (t * 2 + s * 0.25) % 1;
      const sx = 47 + ox - p * 14 + Math.sin(p * Math.PI * 2 + s) * 2.6;
      const sy = 64 - p * 27;
      const rad = 3.2 + Math.sin(p * Math.PI) * 2.4;
      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
        for (let ox2 = -Math.ceil(rad); ox2 <= Math.ceil(rad); ox2++) {
          const d = Math.hypot(ox2, oy);
          if (d <= rad) {
            const xi = Math.round(sx + ox2), yi = Math.round(sy + oy);
            if (xi > 10 && xi < sz - 10 && yi > 14 && yi < sz - 10) {
              const i = yi * sz + xi;
              if (workGrp[i] !== 1) {
                work[i] = d < rad * 0.5 && p < 0.5 ? SMOKE[3] : p < 0.4 ? SMOKE[2] : p < 0.72 ? SMOKE[1] : SMOKE[0];
                workGrp[i] = 3;
              }
            }
          }
        }
      }
    }

    // Selective tinted outlines: dark plum for building/cliff, amber for beam, slate for smoke
    data.set(work);
    for (let y = 1; y < sz - 1; y++) {
      const row = y * sz;
      for (let x = 1; x < sz - 1; x++) {
        const i = row + x;
        if (workGrp[i]) continue;
        const g1 = workGrp[i - 1], g2 = workGrp[i + 1], g3 = workGrp[i - sz], g4 = workGrp[i + sz];
        if (!g1 && !g2 && !g3 && !g4) continue;
        if (g1 === 1 || g2 === 1 || g3 === 1 || g4 === 1) {
          data[i] = y < 48 ? OUT_TOP : OUT_SOLID;
        } else if (g1 === 2 || g2 === 2 || g3 === 2 || g4 === 2) {
          data[i] = OUT_BEAM;
        } else {
          data[i] = OUT_SMOKE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_lighthouse_cottage_hi;
},
function(){
const opal_tear_pendant_eq_hi = (() => {
  // 遊色輝くオパールの雫ペンダント　12fps・36コマ
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_D = hex("#1f162b");
  const OUT_L = hex("#453d5c");

  // 10-stop sterling silver bezel & scrollwork ramp
  const S = [
    hex("#262b3d"), hex("#3a4159"), hex("#525d78"),
    hex("#6f7d9c"), hex("#91a0bf"), hex("#b3c1db"),
    hex("#d2ddf0"), hex("#e8effc"), hex("#f5f9ff"), hex("#ffffff")
  ];
  // 8-stop milky pearl opal cabochon base
  const OPAL = [
    hex("#8fa1bd"), hex("#a8b9d4"), hex("#bfcfe6"),
    hex("#d4e0f2"), hex("#e3ebf7"), hex("#eef4fc"),
    hex("#f7faff"), hex("#ffffff")
  ];
  // Vibrant play-of-color iridescent ramps
  const BLUE = [hex("#196cc7"), hex("#309bf0"), hex("#6fd4ff"), hex("#c7f3ff")];
  const PINK = [hex("#bf3b8a"), hex("#e665b0"), hex("#ff9cd6"), hex("#ffdbf2")];
  const GREEN = [hex("#1da373"), hex("#3ad195"), hex("#7ff5c1"), hex("#ccffe8")];
  const GOLD = [hex("#e0a63a"), hex("#ffdc75"), hex("#fff6c4")];

  const bayer = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const base = new Uint32Array(sz * sz);
  const occ = new Uint8Array(sz * sz);
  const opalMask = new Uint8Array(sz * sz);
  const opalU = new Float32Array(sz * sz);
  const opalV = new Float32Array(sz * sz);
  const opalR2 = new Float32Array(sz * sz);

  const cx = 81.5;

  function psetB(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= sz - 6 || yi < 6 || yi >= sz - 6 || !c) return;
    const i = yi * sz + xi;
    base[i] = c;
    occ[i] = 1;
  }
  function discB(cx0, cy0, r, fn) {
    const x0 = Math.floor(cx0 - r - 1), x1 = Math.ceil(cx0 + r + 1);
    const y0 = Math.floor(cy0 - r - 1), y1 = Math.ceil(cy0 + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx0, dy = y + 0.5 - cy0;
        const d = Math.hypot(dx, dy);
        if (d <= r) psetB(x, y, typeof fn === "function" ? fn(dx / r, dy / r, d / r) : fn);
      }
    }
  }

  function tearHalfWidth(y, topY, botY) {
    if (y < topY || y > botY) return -1;
    const t = (y - topY) / (botY - topY);
    return Math.pow(t, 0.86) * Math.sqrt(Math.max(0, 1 - t)) * 75.5;
  }

  // Delicate twisted silver chain links rising smoothly from bail
  for (let y = 16; y <= 39; y++) {
    const t = (y - 16) / 23;
    const spread = Math.sin(t * Math.PI) * 12.2 + 5.2;
    const link = ((y >> 1) & 1) === 0 ? 1 : -1;
    for (const side of [-1, 1]) {
      const lx = cx + side * spread;
      discB(lx, y, 2.35, (u, v) => {
        const lit = -0.4 * u - 0.55 * v + link * 0.14;
        return S[clamp(Math.floor(5.2 + lit * 4.2), 0, 9)];
      });
    }
  }

  // Sculpted bail collar cap & pale-blue accent cabochon stone
  discB(cx, 38.0, 9.6, (u, v) => {
    const lit = -0.48 * u - 0.62 * v;
    return S[clamp(Math.floor(4.5 + lit * 4.8), 0, 9)];
  });
  discB(cx, 38.0, 4.9, (u, v, d) => {
    if (d > 0.82) return S[0];
    return u + v < -0.25 ? BLUE[3] : u + v < 0.25 ? BLUE[2] : BLUE[0];
  });

  // Ornate curved silver scrollwork wings cradling upper sides of pendant
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 48; s++) {
      const t = s / 48;
      const sx = cx + side * (16.5 + Math.sin(t * Math.PI * 1.15) * 26.8);
      const sy = 50.0 + t * 34.0 + Math.cos(t * Math.PI * 1.4) * 3.4;
      const r = 3.5 - t * 0.8;
      discB(sx, sy, r, (u, v) => {
        const l = -0.45 * u * side - 0.6 * v;
        return S[clamp(Math.floor(4.6 + l * 4.4), 0, 9)];
      });
    }
    // Curled leaf finial bead
    discB(cx + side * 39.2, 74.0, 5.1, (u, v) => {
      const l = -0.5 * u - 0.62 * v;
      return S[clamp(Math.floor(5.0 + l * 4.6), 0, 9)];
    });
  }

  // Sculpted scalloped silver bezel housing the teardrop opal (y=44..140)
  for (let y = 44; y <= 141; y++) {
    const hwOut = tearHalfWidth(y, 44.0, 140.5) + 7.2;
    const hwIn = tearHalfWidth(y, 50.8, 133.5);
    if (hwOut <= 0) continue;
    for (let x = Math.floor(cx - hwOut - 1); x <= Math.ceil(cx + hwOut + 1); x++) {
      const dx = x + 0.5 - cx;
      const adx = Math.abs(dx);
      if (adx <= hwOut) {
        if (hwIn > 0 && adx <= hwIn) {
          const i = y * sz + x;
          occ[i] = 1;
          opalMask[i] = 1;
          const u = dx / Math.max(1, hwIn);
          const v = (y - 92.2) / 41.5;
          opalU[i] = u;
          opalV[i] = v;
          opalR2[i] = u * u + v * v * 0.72;
        } else {
          const edge = adx / Math.max(0.5, hwOut);
          const nx = dx / Math.max(0.5, hwOut);
          const ny = (y - 91.5) / 47.0;
          // Fine milgrain beading around the middle bevel of the silver setting
          const grain = (edge > 0.68 && edge < 0.88) ? Math.sin(y * 1.45 + Math.abs(dx) * 0.45) * 0.16 : 0;
          const groove = edge < 0.48 ? -0.22 : edge > 0.90 ? -0.28 : 0.18;
          const l = clamp(0.52 - 0.36 * nx - 0.42 * ny + groove + grain, 0, 1);
          psetB(x, y, S[clamp(Math.floor(l * 9.5), 0, 9)]);
        }
      }
    }
  }

  // Four silver domed claw prongs gripping the opal cabochon
  const prongs = [
    [53.2, 81.8, -1],
    [109.8, 81.8, 1],
    [52.0, 113.5, -1],
    [111.0, 113.5, 1]
  ];
  for (const [px, py, sx] of prongs) {
    discB(px, py, 4.9, (u, v) => {
      const l = -0.4 * u * sx - 0.6 * v;
      return S[clamp(Math.floor(4.8 + l * 4.7), 0, 9)];
    });
  }

  // Bottom teardrop silver charm bead dangling below bezel (bottom ~148px)
  discB(cx, 143.5, 5.2, (u, v) => {
    const l = -0.48 * u - 0.65 * v;
    return S[clamp(Math.floor(4.9 + l * 4.6), 0, 9)];
  });

  // Pre-bake selective outline around silver frame
  for (let y = 1; y < sz - 1; y++) {
    const row = y * sz;
    for (let x = 1; x < sz - 1; x++) {
      const i = row + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - sz] || occ[i + sz]) {
        base[i] = y < 56 ? OUT_L : OUT_D;
      }
    }
  }

  function drawStar(cx0, cy0, r, colRim, colMid) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    for (let d = -r; d <= r; d++) {
      const c = Math.abs(d) <= 1 ? S[9] : Math.abs(d) <= 3 ? colMid : colRim;
      data[yi * sz + xi + d] = c;
      data[(yi + d) * sz + xi] = c;
    }
    data[yi * sz + xi] = S[9];
  }

  return function(frame = 0) {
    data.set(base);
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const sp = Math.sin(ph), cp = Math.cos(ph);

    // Swirling iridescent play-of-color fire inside the milky cabochon dome
    for (let y = 51; y <= 133; y++) {
      const row = y * sz;
      for (let x = 44; x <= 119; x++) {
        const i = row + x;
        if (!opalMask[i]) continue;
        const u = opalU[i];
        const v = opalV[i];
        const r2 = opalR2[i];
        const thr = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 0.018;

        // Milky pearl dome base lighting
        const lit = clamp(0.62 - 0.30 * u - 0.44 * v - r2 * 0.38, 0, 1);
        let col = OPAL[clamp(Math.floor((lit + thr) * 7.4), 0, 7)];

        // Organic layered play-of-color interference patches
        const edgeFade = Math.max(0, 1 - r2 * 0.62);
        const wBlue = Math.sin(u * 3.3 + v * 2.3 - ph) * Math.cos(v * 2.7 + u * 1.6 + ph * 0.5) * edgeFade;
        const wPink = Math.sin(u * 2.8 - v * 3.0 + ph + 1.8) * Math.cos(u * 1.9 + v * 2.2) * edgeFade;
        const wGreen = Math.sin(u * 2.6 + v * 3.6 + ph + 4.0) * Math.cos(v * 1.7 - u * 2.4 - ph * 0.5) * edgeFade;
        const wGold = Math.sin(u * 4.8 - v * 4.1 - ph * 2 + 0.7) * Math.cos(u * 2.2 + v * 2.8);

        if (wBlue > 0.20 + thr * 1.8) {
          col = wBlue > 0.56 ? BLUE[3] : wBlue > 0.40 ? BLUE[2] : wBlue > 0.28 ? BLUE[1] : BLUE[0];
        } else if (wPink > 0.20 + thr * 1.8) {
          col = wPink > 0.54 ? PINK[3] : wPink > 0.39 ? PINK[2] : wPink > 0.28 ? PINK[1] : PINK[0];
        } else if (wGreen > 0.22 + thr * 1.8) {
          col = wGreen > 0.55 ? GREEN[3] : wGreen > 0.40 ? GREEN[2] : wGreen > 0.30 ? GREEN[1] : GREEN[0];
        } else if (wGold > 0.70 && r2 < 0.72) {
          col = wGold > 0.86 ? GOLD[2] : wGold > 0.78 ? GOLD[1] : GOLD[0];
        }

        // Crisp double wet-dome specular reflection arc on upper-left shoulder
        if (u > -0.74 && u < -0.10 && v > -0.66 && v < 0.28) {
          const arcD = Math.abs(Math.hypot(u + 0.04, v * 0.85 + 0.08) - 0.54);
          if (arcD < 0.085) col = S[9];
          else if (arcD < 0.135) col = OPAL[6];
        }
        // Subtle lower-right cool azure bounce light from bezel cup
        if (u > 0.28 && v > 0.40 && v < 0.82 && Math.hypot(u * 0.85, v * 0.82) > 0.62) {
          col = ((x + y) & 1) === 0 ? BLUE[2] : col;
        }
        // Soft inner ambient shadow along bezel rim wall
        if (r2 > 0.86) col = OPAL[0];

        data[i] = col;
      }
    }

    // Staggered delicate jewel sparkles around wings & dome
    const s1 = sp;
    const s2 = Math.sin(ph + 2.1);
    const s3 = Math.sin(ph + 4.2);
    if (s1 > 0.3) drawStar(39 + cp * 0.5, 58, s1 > 0.78 ? 6 : 4, BLUE[1], BLUE[2]);
    if (s2 > 0.3) drawStar(124, 91, s2 > 0.78 ? 6 : 4, PINK[1], PINK[2]);
    if (s3 > 0.32) drawStar(71, 75, s3 > 0.78 ? 5 : 3, GREEN[1], GREEN[2]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opal_tear_pendant_eq_hi;
}
]);
