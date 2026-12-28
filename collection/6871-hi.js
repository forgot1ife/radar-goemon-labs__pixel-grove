window.pixelBatch("6871-hi",[
function(){
const wooden_balance_tower_hi = (() => {
  // 抜き取る木製バランス積み木塔　12fps・48コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Rich warm birch & honey-oak color ramps (10 stops each family)
  const RAMP_TOP = [
    hx("#a87542"), hx("#bc8950"), hx("#cf9c5e"), hx("#dfaF70"), hx("#ebc182"),
    hx("#f3cf94"), hx("#f9dba6"), hx("#fce5ba"), hx("#feefd0"), hx("#fff7e2")
  ];
  const RAMP_LEFT = [
    hx("#61391c"), hx("#764825"), hx("#8c582e"), hx("#a16938"), hx("#b57a44"),
    hx("#c68c52"), hx("#d69f62"), hx("#e3b276"), hx("#eec48b"), hx("#f6d5a4")
  ];
  const RAMP_RIGHT = [
    hx("#3e2212"), hx("#4e2c17"), hx("#61381e"), hx("#744526"), hx("#87532f"),
    hx("#9a6239"), hx("#ac7245"), hx("#be8353"), hx("#cf9564"), hx("#deaa79")
  ];
  const RAMP_END_L = [
    hx("#543018"), hx("#673c1f"), hx("#7c4b27"), hx("#915b31"), hx("#a56c3c"),
    hx("#b87e49"), hx("#c89159"), hx("#d7a46c"), hx("#e4b780"), hx("#efc997")
  ];
  const RAMP_END_R = [
    hx("#361d10"), hx("#442615"), hx("#55311b"), hx("#673d22"), hx("#794a2b"),
    hx("#8b5835"), hx("#9d6741"), hx("#ae774e"), hx("#bf885d"), hx("#cf9b6f")
  ];
  const INK_D = hx("#25130c");
  const INK_M = hx("#402315");
  const INK_L = hx("#633922");
  const SEAM_D = hx("#381e11");
  const SEAM_M = hx("#522f1c");
  const AO_COL = hx("#4a2916");
  const SPARK_G = hx("#ffe9a6");
  const SPARK_W = hx("#fffdf2");
  const DUST = hx("#e8c896");

  function sampleRamp(ramp, val, dither) {
    const idx = clamp(Math.floor(val * (ramp.length - 1) + (dither - 0.5) * 0.45), 0, ramp.length - 1);
    return ramp[idx];
  }

  // Isometric basis at native 164px scale (max tower ~134px tall, ~82% occupancy)
  const UX = 1.0, UY = 0.44;
  const VX = -1.0, VY = 0.44;
  const BW = 10.6;
  const BL = 31.8;
  const BH = 11.4;
  const TIERS = 9;
  const BASE_CX = 75.0;
  const BASE_CY = 123.5;

  function iso(cx, cy, u, v, z) {
    return [cx + u * UX + v * VX, cy + u * UY + v * VY - z];
  }

  // Rasterize a convex quad with exact parametric (s, t) coordinates in [0..1]
  function fillQuadST(buf, p0, p1, p2, p3, shadeFn) {
    const minY = Math.max(4, Math.floor(Math.min(p0[1], p1[1], p2[1], p3[1])));
    const maxY = Math.min(SIZE - 5, Math.ceil(Math.max(p0[1], p1[1], p2[1], p3[1])));
    // Edge basis vectors for parallelogram face (p1-p0, p3-p0)
    const ex = p1[0] - p0[0], ey = p1[1] - p0[1];
    const fx = p3[0] - p0[0], fy = p3[1] - p0[1];
    const det = ex * fy - ey * fx;
    if (Math.abs(det) < 0.001) return;
    const invDet = 1 / det;
    const minX = Math.max(4, Math.floor(Math.min(p0[0], p1[0], p2[0], p3[0])));
    const maxX = Math.min(SIZE - 5, Math.ceil(Math.max(p0[0], p1[0], p2[0], p3[0])));
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5 - p0[1];
      const row = y * SIZE;
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5 - p0[0];
        const s = (px * fy - py * fx) * invDet;
        const t = (ex * py - ey * px) * invDet;
        if (s < 0 || s > 1 || t < 0 || t > 1) continue;
        const col = shadeFn(s, t, x, y);
        if (col) buf[row + x] = col;
      }
    }
  }

  function renderBlock(buf, cx, cy, u0, u1, v0, v1, z0, z1, orient, tid, idx, showTop, isActive) {
    const p000 = iso(cx, cy, u0, v0, z0);
    const p100 = iso(cx, cy, u1, v0, z0);
    const p010 = iso(cx, cy, u0, v1, z0);
    const p110 = iso(cx, cy, u1, v1, z0);
    const p001 = iso(cx, cy, u0, v0, z1);
    const p101 = iso(cx, cy, u1, v0, z1);
    const p011 = iso(cx, cy, u0, v1, z1);
    const p111 = iso(cx, cy, u1, v1, z1);

    const seed = tid * 37.3 + idx * 71.7;
    const toneVar = (hash2(tid * 13 + idx, tid * 7 + idx * 3) - 0.5) * 0.14;
    const leftRamp = orient === 0 ? RAMP_END_L : RAMP_LEFT;
    const rightRamp = orient === 0 ? RAMP_RIGHT : RAMP_END_R;
    const isTop = tid === TIERS - 1;

    // Left-front face (p011 -> p111 -> p110 -> p010)
    fillQuadST(buf, p011, p111, p110, p010, (s, t, x, y) => {
      const b = BAYER[y & 3][x & 3] / 16;
      const edgeS = Math.min(s, 1 - s);
      const edgeT = Math.min(t, 1 - t);
      // Recessed bevel border separating individual wood blocks
      if (t > 0.90 || (s > 0.93 && orient === 0) || (s < 0.06 && orient === 0)) {
        return t > 0.93 ? SEAM_D : SEAM_M;
      }
      if (t < 0.09) {
        if (!isTop && !isActive && tid < TIERS - 1) return AO_COL;
        return SEAM_M;
      }
      let val = 0.56 + toneVar + (1 - t) * 0.14 + (0.5 - s) * 0.08;
      if (orient === 0) {
        // End grain: concentric elliptical growth rings!
        const ru = (s - 0.52) * 2.1 + Math.sin(seed) * 0.35;
        const rv = (t - 0.54) * 2.3 + Math.cos(seed) * 0.25;
        const dist = Math.hypot(ru * 1.1, rv);
        const warp = snoise(s * 6 + seed, t * 6 - seed) * 0.25;
        const ring = Math.sin((dist + warp) * 18.0);
        val -= ring > 0.55 ? 0.22 : (ring < -0.5 ? -0.07 : 0);
        if (dist < 0.18) val -= 0.18;
      } else {
        // Long side face: sweeping cathedral birch wood grain
        const warp = snoise(s * 4.5 + seed, t * 2.4) * 0.45;
        const fiber = Math.sin((t * 14.0 + Math.sin(s * 5.0 + seed) * 1.3 + warp * 5.5));
        const fine = snoise(s * 24 + seed, t * 8) * 0.08;
        val += fiber * 0.10 + fine - 0.04;
      }
      // Chamfer top catchlight & recessed lower contact shadow
      if (t >= 0.09 && t < 0.19) val += 0.17;
      if (edgeS < 0.09) val -= 0.09;
      if (t > 0.80) val -= 0.15;
      if (isActive && t < 0.28) val += 0.12;
      return sampleRamp(leftRamp, val, b);
    });

    // Right-front face (p111 -> p101 -> p100 -> p110)
    fillQuadST(buf, p111, p101, p100, p110, (s, t, x, y) => {
      const b = BAYER[y & 3][x & 3] / 16;
      const edgeS = Math.min(s, 1 - s);
      if (t > 0.90 || (s > 0.93 && orient === 1) || (s < 0.06 && orient === 1)) {
        return t > 0.93 ? SEAM_D : SEAM_M;
      }
      if (t < 0.09) {
        if (!isTop && !isActive && tid < TIERS - 1) return AO_COL;
        return SEAM_D;
      }
      let val = 0.48 + toneVar + (1 - t) * 0.15 + (1 - s) * 0.06;
      if (orient === 1) {
        // End grain rings on right face
        const ru = (s - 0.48) * 2.1 + Math.sin(seed * 1.3) * 0.35;
        const rv = (t - 0.52) * 2.3;
        const dist = Math.hypot(ru * 1.1, rv);
        const warp = snoise(s * 6 - seed, t * 6 + seed) * 0.25;
        const ring = Math.sin((dist + warp) * 18.0);
        val -= ring > 0.55 ? 0.22 : (ring < -0.5 ? -0.06 : 0);
        if (dist < 0.18) val -= 0.18;
      } else {
        // Long grain streaks on shadowed right face
        const warp = snoise(s * 4.2 + seed, t * 2.8) * 0.42;
        const fiber = Math.sin(t * 15.0 + Math.cos(s * 4.5 + seed) * 1.4 + warp * 5.0);
        const fine = snoise(s * 22, t * 9 + seed) * 0.08;
        val += fiber * 0.10 + fine - 0.03;
      }
      if (t >= 0.09 && t < 0.19) val += 0.16;
      if (edgeS < 0.08) val -= 0.10;
      if (t > 0.80) val -= 0.14;
      if (isActive && t < 0.26) val += 0.14;
      return sampleRamp(rightRamp, val, b);
    });

    // Top face (p001 -> p101 -> p111 -> p011)
    if (showTop) {
      fillQuadST(buf, p001, p101, p111, p011, (s, t, x, y) => {
        const b = BAYER[y & 3][x & 3] / 16;
        // Thin warm seam between top-tier blocks
        const onEdge = orient === 0 ? (t < 0.08 || t > 0.92) : (s < 0.08 || s > 0.92);
        if (onEdge) return SEAM_M;
        let val = 0.64 + toneVar * 0.8 + (1 - s) * 0.07 + (1 - t) * 0.07;
        const along = orient === 0 ? s : t;
        const across = orient === 0 ? t : s;
        const warp = snoise(along * 4.0 + seed, across * 6.5 - seed) * 0.42;
        const grain = Math.sin(across * 18.0 + Math.sin(along * 4.8 + seed) * 1.5 + warp * 4.0);
        val += grain * 0.11;
        // Subtle sunlit chamfer lip along front-left and front-right top edges
        if (s > 0.88 || t > 0.88) val += 0.18;
        if (s < 0.10 || t < 0.10) val += 0.10;
        return sampleRamp(RAMP_TOP, val, b);
      });
    }
  }

  // Helper to blit a pre-baked buffer into workBuf with integer dx offset
  function blitShiftX(src, dx) {
    const shift = Math.round(dx);
    for (let y = 4; y < SIZE - 4; y++) {
      const row = y * SIZE;
      for (let x = 4; x < SIZE - 4; x++) {
        const col = src[row + x];
        if (!col) continue;
        const nx = x + shift;
        if (nx >= 4 && nx < SIZE - 4) workBuf[row + nx] = col;
      }
    }
  }

  function blitShiftXY(src, dx, dy) {
    const sx = Math.round(dx), sy = Math.round(dy);
    for (let y = 4; y < SIZE - 4; y++) {
      const ny = y + sy;
      if (ny < 4 || ny >= SIZE - 4) continue;
      const srow = y * SIZE, drow = ny * SIZE;
      for (let x = 4; x < SIZE - 4; x++) {
        const col = src[srow + x];
        if (!col) continue;
        const nx = x + sx;
        if (nx >= 4 && nx < SIZE - 4) workBuf[drow + nx] = col;
      }
    }
  }

  // Pre-bake static layers at init (super fast rendering per frame!)
  const botBuf = new Uint32Array(SIZE * SIZE); // tiers 0..3
  const t4BackBuf = new Uint32Array(SIZE * SIZE); // tier 4 idx 0
  const t4PullBuf = new Uint32Array(SIZE * SIZE); // tier 4 idx 1 (pulled along +u)
  const t4FrontBuf = new Uint32Array(SIZE * SIZE); // tier 4 idx 2
  const topTiers = []; // tiers 5..8 baked individually so each wobbles cleanly!

  for (let tier = 0; tier < 4; tier++) {
    const orient = tier % 2;
    const z0 = tier * BH, z1 = z0 + BH;
    for (let idx = 0; idx < 3; idx++) {
      const u0 = orient === 0 ? -BL * 0.5 : -BL * 0.5 + idx * BW;
      const u1 = orient === 0 ? BL * 0.5 : u0 + BW;
      const v0 = orient === 0 ? -BL * 0.5 + idx * BW : -BL * 0.5;
      const v1 = orient === 0 ? v0 + BW : BL * 0.5;
      renderBlock(botBuf, BASE_CX, BASE_CY, u0, u1, v0, v1, z0, z1, orient, tier, idx, tier === 3, false);
    }
  }

  // Tier 4 (orient 0: blocks run along u; idx 1 slides out toward front-right)
  {
    const z0 = 4 * BH, z1 = z0 + BH;
    renderBlock(t4BackBuf, BASE_CX, BASE_CY, -BL * 0.5, BL * 0.5, -BL * 0.5, -BL * 0.5 + BW, z0, z1, 0, 4, 0, true, false);
    renderBlock(t4PullBuf, BASE_CX, BASE_CY, -BL * 0.5, BL * 0.5, -BL * 0.5 + BW, -BL * 0.5 + 2 * BW, z0, z1, 0, 4, 1, true, true);
    renderBlock(t4FrontBuf, BASE_CX, BASE_CY, -BL * 0.5, BL * 0.5, -BL * 0.5 + 2 * BW, BL * 0.5, z0, z1, 0, 4, 2, true, false);
  }

  // Tiers 5..8
  for (let tier = 5; tier < TIERS; tier++) {
    const tBuf = new Uint32Array(SIZE * SIZE);
    const orient = tier % 2;
    const z0 = tier * BH, z1 = z0 + BH;
    for (let idx = 0; idx < 3; idx++) {
      const u0 = orient === 0 ? -BL * 0.5 : -BL * 0.5 + idx * BW;
      const u1 = orient === 0 ? BL * 0.5 : u0 + BW;
      const v0 = orient === 0 ? -BL * 0.5 + idx * BW : -BL * 0.5;
      const v1 = orient === 0 ? v0 + BW : BL * 0.5;
      renderBlock(tBuf, BASE_CX, BASE_CY, u0, u1, v0, v1, z0, z1, orient, tier, idx, tier === TIERS - 1, false);
    }
    topTiers.push(tBuf);
  }

  // Compact pixel lists for fast blitting (much faster than scanning 26896 pixels × 8 layers!)
  function packLayer(buf) {
    const list = [];
    for (let y = 0; y < SIZE; y++) {
      const row = y * SIZE;
      for (let x = 0; x < SIZE; x++) {
        const col = buf[row + x];
        if (col) list.push(x, y, col);
      }
    }
    return new Uint32Array(list);
  }
  const pBot = packLayer(botBuf);
  const pT4Back = packLayer(t4BackBuf);
  const pT4Pull = packLayer(t4PullBuf);
  const pT4Front = packLayer(t4FrontBuf);
  const pTops = topTiers.map(packLayer);

  function blitPacked(p, dx, dy) {
    const sx = Math.round(dx), sy = Math.round(dy);
    for (let i = 0; i < p.length; i += 3) {
      const nx = p[i] + sx;
      const ny = p[i + 1] + sy;
      if (nx >= 4 && nx < SIZE - 4 && ny >= 4 && ny < SIZE - 4) {
        workBuf[ny * SIZE + nx] = p[i + 2];
      }
    }
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) {
      workBuf[yi * SIZE + xi] = col;
    }
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col);
      pset(cx, cy + d, col);
    }
    for (let d = -1; d <= 1; d++) {
      pset(cx + d, cy - d, col);
      pset(cx + d, cy + d, col);
    }
    pset(cx, cy, core);
  }

  // Selective outline + soft shadow grounding
  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        if (outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE]) {
          workBuf[i] = y > 106 || x > 105 ? INK_D : y < 44 ? INK_L : INK_M;
        }
      }
    }
    for (let y = 4; y < SIZE - 4; y++) {
      const row = y * SIZE;
      for (let x = 4; x < SIZE - 4; x++) {
        const i = row + x;
        if (!workBuf[i] && y > 110 && outSrc[i - SIZE] && !outSrc[i + SIZE]) {
          workBuf[i] = INK_D;
        }
      }
    }
  }

  // Prevent unused warnings for helper blit functions
  void blitShiftX; void blitShiftXY;

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48;

    let pull = 0;
    if (ph < 0.35) {
      const s = ph / 0.35;
      pull = s * s * (3 - 2 * s);
    } else if (ph < 0.55) {
      pull = 1;
    } else if (ph < 0.90) {
      const s = (ph - 0.55) / 0.35;
      pull = 1 - s * s * (3 - 2 * s);
    }

    const slideU = pull * 24.5;
    const wobble = Math.sin(ph * Math.PI * 6) * pull * 2.5;

    // Grounded lower tiers (0..3)
    blitPacked(pBot, 0, 0);

    // Tier 4 with middle block sliding out smoothly toward front-right
    const w4 = wobble * 0.16;
    blitPacked(pT4Back, w4, 0);
    blitPacked(pT4Pull, slideU * UX + w4, slideU * UY);
    blitPacked(pT4Front, w4, 0);

    // Upper tiers (5..8) wobble gently in sympathetic resonance
    for (let k = 0; k < pTops.length; k++) {
      blitPacked(pTops[k], wobble * ((k + 1) / 4), 0);
    }

    // Subtle wooden dust motes & warm glint sparkles when block slides far out
    if (pull > 0.42) {
      const mx = BASE_CX + BL * 0.5 * UX + slideU * UX + 9;
      const my = BASE_CY + BL * 0.5 * UY + slideU * UY - 4.5 * BH - 3;
      pset(mx, my, DUST);
      pset(mx + 1, my, SPARK_G);
      pset(mx + 2, my, DUST);
      pset(mx + 1, my + 8, DUST);
      pset(mx + 3, my + 7, SPARK_G);
    }
    if (pull > 0.72) {
      sparkle(BASE_CX + 30 + slideU * 0.42, BASE_CY - 56, 4, SPARK_G, SPARK_W);
    }
    if (Math.abs(wobble) > 1.35) {
      const side = wobble > 0 ? 1 : -1;
      const sx = BASE_CX + side * 34;
      const sy = BASE_CY - TIERS * BH + 7;
      pset(sx, sy, SPARK_G);
      pset(sx + side * 2, sy - 4, SPARK_W);
      pset(sx + side * 4, sy + 2, DUST);
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return wooden_balance_tower_hi;
},
function(){
const colored_wax_crayon_box_hi = (() => {
  // 六色のクレヨンが並ぶ小さな紙箱　12fps・36コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    const i = clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1);
    return r[i];
  }

  const INK_D = hx("#221514");
  const INK_M = hx("#3b231d");
  const INK_L = hx("#694122");
  const BAND_INK = hx("#241b1b");
  const BAND_HI = hx("#473939");
  const CREAM_D = hx("#dfd0ad");
  const CREAM_M = hx("#f3e8cb");
  const CREAM_B = hx("#fff8e3");
  const WHITE = hx("#ffffff");
  const SPARK = hx("#fff2a8");

  // Fibrous matte yellow cardboard ramp (9 stops)
  const BOX_RAMP = [
    hx("#7d4f0d"), hx("#9d6612"), hx("#bd7f18"), hx("#d69a22"), hx("#e9b432"),
    hx("#f5c948"), hx("#fbda69"), hx("#fee78f"), hx("#fff4c4")
  ];
  const BOX_IN = [hx("#472d0b"), hx("#613e11"), hx("#7d5218"), hx("#966520")];
  // Classic emerald green decorative wave stripe (8 stops)
  const GRN_RAMP = [
    hx("#104026"), hx("#185c37"), hx("#227848"), hx("#2d9458"),
    hx("#3eb06b"), hx("#5cc882"), hx("#86de9e"), hx("#b7f0c4")
  ];

  // Six vibrant glossy wax crayons (8 stops each from deep wax shade to crisp glint)
  const CRAYONS = [
    [hx("#5c0d14"), hx("#87161e"), hx("#b3222a"), hx("#d93536"), hx("#f0544d"), hx("#fa7a6e"), hx("#ffa99e"), hx("#ffd9d4")],
    [hx("#662308"), hx("#943810"), hx("#bf5016"), hx("#e06d1d"), hx("#f58d2e"), hx("#ffad52"), hx("#ffcb87"), hx("#ffe8c7")],
    [hx("#704e08"), hx("#9c700e"), hx("#c49316"), hx("#e3b522"), hx("#f5cf38"), hx("#fae05d"), hx("#fff096"), hx("#fffad1")],
    [hx("#0f401f"), hx("#18612e"), hx("#248240"), hx("#33a351"), hx("#4bc266"), hx("#73db83"), hx("#a6edab"), hx("#d8fad9")],
    [hx("#0e265c"), hx("#153d87"), hx("#1e58b3"), hx("#2b74d4"), hx("#4392eb"), hx("#6cb3fa"), hx("#9fd1ff"), hx("#d6edff")],
    [hx("#2e1252"), hx("#492078"), hx("#67309e"), hx("#8644bf"), hx("#a362db"), hx("#bf88ed"), hx("#dab3fa"), hx("#f0dcff")]
  ];

  const BOX_X = 24;
  const BOX_W = 116;
  const BOX_TOP = 78;
  const BOX_BOT = 142;

  function packLayer(buf) {
    const out = [];
    for (let y = 0; y < SIZE; y++) {
      const r = y * SIZE;
      for (let x = 0; x < SIZE; x++) {
        if (buf[r + x]) out.push(x, y, buf[r + x]);
      }
    }
    return new Uint32Array(out);
  }

  function blitPacked(p, dx, dy) {
    const sx = Math.round(dx), sy = Math.round(dy);
    for (let i = 0; i < p.length; i += 3) {
      const nx = p[i] + sx;
      const ny = p[i + 1] + sy;
      if (nx >= 4 && nx < SIZE - 4 && ny >= 4 && ny < SIZE - 4) {
        workBuf[ny * SIZE + nx] = p[i + 2];
      }
    }
  }

  // 1. Pre-bake open cardboard back flap & dark recessed interior
  const backBuf = new Uint32Array(SIZE * SIZE);
  for (let y = 44; y <= BOX_TOP + 12; y++) {
    const v = (y - 44) / (BOX_TOP + 12 - 44);
    const xL = Math.round(BOX_X + 10 - v * 9);
    const xR = Math.round(BOX_X + BOX_W - 10 + v * 9);
    for (let x = xL; x <= xR; x++) {
      const b = BAYER[y & 3][x & 3] / 16;
      const grain = (snoise(x * 0.4, y * 0.4) - 0.5) * 0.14;
      if (y < 60) {
        // Rounded flap corner taper
        const dTop = y - 44;
        if (dTop < 4 && (x < xL + 4 - dTop || x > xR - 4 + dTop)) continue;
        let val = 0.72 - (y - 44) * 0.015 + grain;
        if (y <= 47) val += 0.22;
        if (x <= xL + 4) val += 0.1;
        if (x >= xR - 4) val -= 0.14;
        backBuf[y * SIZE + x] = rampPick(BOX_RAMP, val, b);
      } else {
        // Inside recessed pocket behind crayons
        const inShadow = clamp((y - 60) / 26, 0, 1);
        const gi = clamp(Math.floor((1 - inShadow) * 2.8 + grain * 2 + (b - 0.5) * 0.6), 0, 3);
        backBuf[y * SIZE + x] = BOX_IN[gi];
      }
    }
  }
  const pBack = packLayer(backBuf);

  // 2. Pre-bake each crayon natively at 164px (centered at x=0 offset relative to slot cx, baseY=62)
  function bakeCrayon(ramp, cx, baseY) {
    const buf = new Uint32Array(SIZE * SIZE);
    const bodyHW = 8.4;
    const tipH = 20;

    // Tapered shaved wax cone tip
    for (let dy = 0; dy < tipH; dy++) {
      const t = dy / (tipH - 1);
      const half = 2.0 + Math.pow(t, 0.92) * (bodyHW - 2.0);
      const y = baseY - tipH + dy;
      const x0 = Math.floor(cx - half), x1 = Math.ceil(cx + half);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / Math.max(1, half);
        if (Math.abs(u) > 1) continue;
        const b = BAYER[y & 3][x & 3] / 16;
        const waxN = (snoise(x * 0.65, y * 0.55) - 0.5) * 0.12;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        // Glossy wax shading with curved highlight ribbon
        let val = 0.25 + nz * 0.42 - u * 0.22 + waxN;
        if (u > -0.62 && u < -0.22 && dy >= 2 && dy <= tipH - 3) val += 0.34;
        if (u > 0.62) val -= 0.18;
        if (dy === 0) val += 0.14; // rounded blunted wax nose
        buf[y * SIZE + x] = rampPick(ramp, val, b);
      }
    }
    // Blunted domed tip cap
    for (let dx = -2; dx <= 2; dx++) {
      buf[(baseY - tipH - 1) * SIZE + Math.round(cx + dx)] = ramp[dx < 0 ? 6 : dx > 1 ? 2 : 5];
    }

    // Crisp wax shoulder collar seam
    for (let dy = 0; dy < 8; dy++) {
      const y = baseY + dy;
      const x0 = Math.round(cx - bodyHW), x1 = Math.round(cx + bodyHW);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / bodyHW;
        const b = BAYER[y & 3][x & 3] / 16;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let val = 0.24 + nz * 0.46 - u * 0.24;
        if (dy === 0) val -= 0.32;
        else if (dy === 1) val += 0.16;
        else if (u > -0.58 && u < -0.24) val += 0.24;
        if (Math.abs(u) > 0.90) {
          buf[y * SIZE + x] = INK_D;
        } else {
          buf[y * SIZE + x] = rampPick(ramp, val, b);
        }
      }
    }

    // Ribbed paper wrapper body with classic twin black wavy stripe bands
    for (let dy = 8; dy < 52; dy++) {
      const y = baseY + dy;
      const x0 = Math.round(cx - bodyHW), x1 = Math.round(cx + bodyHW);
      const isBand1 = dy >= 11 && dy <= 15;
      const isBand2 = dy >= 22 && dy <= 25;
      const isStripe = dy >= 16 && dy <= 21;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / bodyHW;
        if (Math.abs(u) > 0.90) {
          buf[y * SIZE + x] = INK_D;
          continue;
        }
        const b = BAYER[y & 3][x & 3] / 16;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const wave = Math.sin(u * Math.PI * 3.0) * 0.5;
        if (isBand1 || isBand2) {
          // Subtle printed black band with specular matte catchlight on left
          buf[y * SIZE + x] = (u > -0.55 && u < -0.18 && dy % 2 === 1) ? BAND_HI : BAND_INK;
        } else if (isStripe) {
          const val = 0.52 + nz * 0.32 - u * 0.16 + wave * 0.04;
          buf[y * SIZE + x] = rampPick(ramp, val, b);
        } else {
          const paperGrain = (snoise(x * 0.8, y * 0.8) - 0.5) * 0.07;
          let val = 0.30 + nz * 0.38 - u * 0.22 + paperGrain;
          if (u > -0.55 && u < -0.22) val += 0.20;
          if (u > 0.58) val -= 0.15;
          if (dy === 8) val -= 0.20;
          // Delicate oval printed label mark midway down wrapper
          if (dy >= 31 && dy <= 41 && Math.abs(u) < 0.42 && Math.hypot(u / 0.42, (dy - 36) / 5) < 0.9) {
            val = nz * 0.28 + 0.08;
            buf[y * SIZE + x] = (u > -0.3 && u < 0.0 && Math.hypot(u + 0.1, (dy - 36) / 4) < 0.5) ? BAND_HI : BAND_INK;
            continue;
          }
          buf[y * SIZE + x] = rampPick(ramp, val, b);
        }
      }
    }
    return packLayer(buf);
  }

  const slotStep = 17.5;
  const slotStartX = BOX_X + 14.2;
  const pCrayons = CRAYONS.map((r, idx) => bakeCrayon(r, slotStartX + idx * slotStep, 63));

  // 3. Pre-bake front yellow cardboard box face with die-cut notch, green wave band, & crisp "6" badge
  const frontBuf = new Uint32Array(SIZE * SIZE);
  for (let y = BOX_TOP; y <= BOX_BOT; y++) {
    for (let x = BOX_X; x <= BOX_X + BOX_W; x++) {
      // Die-cut rounded thumb scoop in center of top front rim
      const nx = (x - (BOX_X + BOX_W * 0.5)) / 24.0;
      const rimDrop = Math.abs(nx) < 1 ? 11.5 * Math.cos(nx * Math.PI * 0.5) : 0;
      if (y < BOX_TOP + rimDrop) continue;
      // Soft rounded bottom corners
      if (y > BOX_BOT - 5) {
        if (x < BOX_X + 4 - (BOX_BOT - y) || x > BOX_X + BOX_W - 4 + (BOX_BOT - y)) continue;
      }

      const b = BAYER[y & 3][x & 3] / 16;
      const fibre = (snoise(x * 0.35, y * 0.45) - 0.5) * 0.12 + (hash2(x, y) - 0.5) * 0.05;
      const u = (x - BOX_X) / BOX_W;

      // Green decorative sine ribbon sweeping across lower front
      const gy = 113 + Math.sin(u * Math.PI * 2.0) * 5.2;
      const isGreen = y >= gy && y <= gy + 18;
      if (isGreen) {
        const gt = (y - gy) / 18;
        let val = 0.52 - gt * 0.25 + (0.45 - u) * 0.20 + fibre * 0.7;
        if (gt < 0.13) val += 0.30;
        if (gt > 0.85) val -= 0.25;
        if (x < BOX_X + 7) val += 0.12;
        if (x > BOX_X + BOX_W - 9) val -= 0.22;
        // Golden polka accents nestled inside green wave
        const d1 = Math.hypot(x - (BOX_X + 24), y - 120);
        const d2 = Math.hypot(x - (BOX_X + 92), y - 124);
        if (d1 < 3.4 || d2 < 3.4) {
          frontBuf[y * SIZE + x] = rampPick(BOX_RAMP, 0.78 - Math.min(d1, d2) * 0.06, b);
          continue;
        }
        frontBuf[y * SIZE + x] = rampPick(GRN_RAMP, val, b);
        continue;
      }

      // Matte yellow cardboard shading with crease highlights/shadows
      let val = 0.62 - (y - BOX_TOP) * 0.0032 + (0.35 - u) * 0.16 + fibre;
      if (x <= BOX_X + 6) val += 0.22 - (x - BOX_X) * 0.02; // left vertical box fold highlight
      if (x >= BOX_X + BOX_W - 9) val -= 0.28 + (x - (BOX_X + BOX_W - 9)) * 0.02; // right fold shadow
      if (y <= BOX_TOP + rimDrop + 2.8) val += 0.26; // crisp catchlight on cut cardboard lip
      if (y >= BOX_BOT - 4) val -= 0.26; // bottom bevel shadow
      if (Math.abs(y - (gy + 19)) < 1.2 || Math.abs(y - (gy - 1)) < 1.0) val -= 0.16; // crisp wave edge seam
      frontBuf[y * SIZE + x] = rampPick(BOX_RAMP, val, b);
    }
  }

  // Crisp oval cream badge with tiny rainbow dots & bold "6"
  const bx0 = BOX_X + BOX_W * 0.5, by0 = 104.5;
  for (let y = 93; y <= 116; y++) {
    for (let x = 64; x <= 100; x++) {
      const rx = (x - bx0) / 16.5;
      const ry = (y - by0) / 10.5;
      const d = Math.hypot(rx, ry);
      if (d > 1.0) continue;
      if (d > 0.87) {
        frontBuf[y * SIZE + x] = BOX_RAMP[2];
      } else if (d > 0.78) {
        frontBuf[y * SIZE + x] = CREAM_D;
      } else {
        frontBuf[y * SIZE + x] = y < by0 - 2 ? CREAM_B : CREAM_M;
      }
    }
  }
  // Six colorful mini dots underneath the "6"
  for (let i = 0; i < 6; i++) {
    const dx0 = bx0 - 10 + i * 4;
    const dy0 = 110.5;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) {
          frontBuf[Math.round(dy0 + dy) * SIZE + Math.round(dx0 + dx)] = CRAYONS[i][3];
        }
      }
    }
  }
  // Hand-drawn bold crisp "6" emblem
  const num6 = [
    "  ##### ",
    " ###  # ",
    " ##     ",
    " ###### ",
    " ##   ##",
    " ##   ##",
    " ##   ##",
    "  ##### "
  ];
  for (let r = 0; r < num6.length; r++) {
    for (let c = 0; c < num6[r].length; c++) {
      if (num6[r][c] === "#") {
        frontBuf[(97 + r) * SIZE + (78 + c)] = BAND_INK;
      }
    }
  }
  const pFront = packLayer(frontBuf);

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) workBuf[yi * SIZE + xi] = col;
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col);
      pset(cx, cy + d, col);
    }
    pset(cx, cy, core);
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        if (outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE]) {
          workBuf[i] = y > 132 ? INK_D : y < 65 ? INK_L : INK_M;
        }
      }
    }
    for (let y = 4; y < SIZE - 4; y++) {
      const row = y * SIZE;
      for (let x = 4; x < SIZE - 4; x++) {
        const i = row + x;
        if (!workBuf[i] && y > 135 && outSrc[i - SIZE] && !outSrc[i + SIZE]) {
          workBuf[i] = INK_D;
        }
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 36 + 36) % 36;

    blitPacked(pBack, 0, 0);

    // Six crayons hopping joyfully up in a staggered rainbow wave
    for (let i = 0; i < 6; i++) {
      const local = (t - i * 6 + 36) % 36;
      let lift = 0;
      if (local < 12) {
        lift = Math.sin((local / 12) * Math.PI) * 18.0;
      }
      blitPacked(pCrayons[i], 0, -lift);
      if (lift > 14.5) {
        sparkle(slotStartX + i * slotStep + 5, 36 - lift * 0.15, 3, SPARK, WHITE);
      }
    }

    blitPacked(pFront, 0, 0);
    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return colored_wax_crayon_box_hi;
},
function(){
const wooden_bedside_caddy_hi = (() => {
  // 小物が収まる木製サイドテーブル　12fps・48コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const INK_D = hx("#22140e");
  const INK_M = hx("#3d2519");
  const INK_L = hx("#69442a");
  const STEAM_INK = hx("#8fa7b0");

  // White oak top & darker walnut-oak edge/legs (9 stops)
  const OAK_TOP = [
    hx("#9e703f"), hx("#b3834f"), hx("#c69760"), hx("#d6ab72"), hx("#e4be86"),
    hx("#eed09c"), hx("#f5deb2"), hx("#fae9c8"), hx("#fff4dc")
  ];
  const OAK_SIDE = [
    hx("#472a15"), hx("#5c381e"), hx("#724827"), hx("#885832"), hx("#9d6a3e"),
    hx("#b17c4c"), hx("#c48f5c"), hx("#d4a470"), hx("#e3b986")
  ];
  const FOOT_DARK = [hx("#29170d"), hx("#3b2213"), hx("#52311c")];
  const BRASS = [hx("#6e4d12"), hx("#9c701f"), hx("#c99834"), hx("#ebc152"), hx("#ffe48c"), hx("#fff7cc")];
  const BOOK = [hx("#471217"), hx("#6b1b24"), hx("#942833"), hx("#ba3843"), hx("#d94f56"), hx("#ee7275"), hx("#f99e9b")];
  const PAGES = [hx("#b8ad99"), hx("#cfc5b2"), hx("#e3dac8"), hx("#f2ece0"), hx("#fffcf5")];
  const MUG = [hx("#2e5957"), hx("#437875"), hx("#5c9893"), hx("#7bb8b3"), hx("#9fd4cf"), hx("#c5eae6"), hx("#e6f9f7"), hx("#ffffff")];
  const COFFEE = [hx("#261209"), hx("#3b1e10"), hx("#542d19"), hx("#704026")];
  const STEAM = [hx("#cde4ea"), hx("#e8f4f7"), hx("#ffffff")];

  const CX = 82, TOP_Y = 67;

  function drawCapsule(buf, x0, y0, x1, y1, r0, r1, fn) {
    const mr = Math.max(r0, r1) + 1;
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - mr));
    const maxX = Math.min(SIZE - 5, Math.ceil(Math.max(x0, x1) + mr));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - mr));
    const maxY = Math.min(SIZE - 5, Math.ceil(Math.max(y0, y1) + mr));
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const r = r0 + (r1 - r0) * t;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const col = fn(t, side, x, y);
          if (col) buf[y * SIZE + x] = col;
        }
      }
    }
  }

  function fillPolyST(buf, p0, p1, p2, p3, fn) {
    const minX = Math.max(4, Math.floor(Math.min(p0[0], p1[0], p2[0], p3[0])));
    const maxX = Math.min(SIZE - 5, Math.ceil(Math.max(p0[0], p1[0], p2[0], p3[0])));
    const minY = Math.max(4, Math.floor(Math.min(p0[1], p1[1], p2[1], p3[1])));
    const maxY = Math.min(SIZE - 5, Math.ceil(Math.max(p0[1], p1[1], p2[1], p3[1])));
    const ex = p1[0] - p0[0], ey = p1[1] - p0[1];
    const fx = p3[0] - p0[0], fy = p3[1] - p0[1];
    const det = ex * fy - ey * fx;
    if (Math.abs(det) < 0.001) return;
    const inv = 1 / det;
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5 - p0[1];
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5 - p0[0];
        const s = (px * fy - py * fx) * inv;
        const t = (ex * py - ey * px) * inv;
        if (s < 0 || s > 1 || t < 0 || t > 1) continue;
        const col = fn(s, t, x, y);
        if (col) buf[y * SIZE + x] = col;
      }
    }
  }

  function packLayer(buf) {
    const list = [];
    for (let y = 0; y < SIZE; y++) {
      const r = y * SIZE;
      for (let x = 0; x < SIZE; x++) {
        if (buf[r + x]) list.push(x, y, buf[r + x]);
      }
    }
    return new Uint32Array(list);
  }

  // Pre-bake base wooden table (legs + brass ferrules + apron + thick oak tabletop rim)
  const baseBuf = new Uint32Array(SIZE * SIZE);
  const legShade = (t, side, x, y) => {
    const b = BAYER[y & 3][x & 3] / 16;
    if (t > 0.85 && t <= 0.94) {
      // Turned brushed brass ferrule sleeve
      const val = 0.55 - side * 0.42 + (t < 0.88 ? 0.14 : -0.06);
      return rampPick(BRASS, val, b);
    }
    if (t > 0.94) return FOOT_DARK[side < -0.25 ? 2 : side > 0.35 ? 0 : 1];
    const grain = Math.sin(t * 28.0 + side * 3.0) * 0.06 + (snoise(x * 0.3, y * 0.25) - 0.5) * 0.08;
    const shadow = t < 0.14 ? -0.26 * (1 - t / 0.14) : 0;
    const val = 0.48 - side * 0.34 + grain + shadow;
    return rampPick(OAK_SIDE, val, b);
  };

  // Back center splayed leg
  drawCapsule(baseBuf, CX + 2, TOP_Y + 12, CX + 2, 130, 5.2, 3.4, (t, side, x, y) => {
    const b = BAYER[y & 3][x & 3] / 16;
    if (t > 0.88 && t <= 0.94) return rampPick(BRASS, 0.38 - side * 0.28, b);
    if (t > 0.94) return FOOT_DARK[0];
    return rampPick(OAK_SIDE, 0.32 - side * 0.22, b);
  });
  // Front-left & front-right splayed legs
  drawCapsule(baseBuf, CX - 28, TOP_Y + 11, 44, 141, 6.2, 3.8, legShade);
  drawCapsule(baseBuf, CX + 28, TOP_Y + 11, 120, 141, 6.2, 3.8, legShade);

  // Under-table apron shadow flange
  for (let y = TOP_Y + 4; y <= TOP_Y + 28; y++) {
    for (let x = CX - 42; x <= CX + 42; x++) {
      const u = (x - CX) / 38.0, v = (y - (TOP_Y + 14)) / 14.0;
      if (u * u + v * v <= 1) {
        baseBuf[y * SIZE + x] = OAK_SIDE[v > 0.2 ? 0 : 1];
      }
    }
  }

  // Thick beveled tabletop edge wall
  for (let y = TOP_Y; y <= TOP_Y + 32; y++) {
    for (let x = CX - 56; x <= CX + 56; x++) {
      const u = (x - CX) / 55.0, v = (y - (TOP_Y + 9.0)) / 21.8;
      if (u * u + v * v <= 1) {
        const b = BAYER[y & 3][x & 3] / 16;
        const grain = (snoise(x * 0.14, y * 0.45) - 0.5) * 0.12;
        const val = 0.46 - u * 0.34 - (v > 0.72 ? 0.18 : 0) + grain;
        baseBuf[y * SIZE + x] = rampPick(OAK_SIDE, val, b);
      }
    }
  }

  // Record tabletop surface pixels for animated sweeping wood sheen!
  const topPixels = [];
  for (let y = TOP_Y - 22; y <= TOP_Y + 22; y++) {
    for (let x = CX - 56; x <= CX + 56; x++) {
      const u = (x - CX) / 55.0, v = (y - TOP_Y) / 21.2;
      if (u * u + v * v > 1) continue;
      const b = BAYER[y & 3][x & 3] / 16;
      const warp = snoise(u * 3.8 + 1.2, v * 5.2 - 0.6) * 0.55;
      const rings = Math.sin((v * 9.5 + Math.sin(u * 2.8) * 1.1 + warp) * 1.8);
      const pore = (snoise(x * 0.6, y * 0.6) - 0.5) * 0.08;
      let val = 0.54 - v * 0.16 - u * 0.10 + rings * 0.12 + pore;
      // Soft ambient edge chamfer highlight on front-top bevel
      if (Math.hypot(u, v) > 0.90) val += v > 0 ? 0.20 : 0.10;
      // Soft contact shadow pools beneath book (left) and mug (right)
      const dBook = Math.hypot((x - (CX - 19)) / 23.0, (y - (TOP_Y + 3)) / 9.0);
      const dMug = Math.hypot((x - (CX + 23)) / 15.5, (y - (TOP_Y + 4)) / 6.5);
      if (dBook < 1) val -= (1 - dBook * dBook) * 0.42;
      if (dMug < 1) val -= (1 - dMug * dMug) * 0.38;
      topPixels.push(x, y, clamp(val, 0, 1), u, v, b);
    }
  }

  // Pre-bake tilted crimson hardcover book & mint-ceramic mug on top layer
  const propsBuf = new Uint32Array(SIZE * SIZE);
  const bx = CX - 20, by = TOP_Y - 1;
  // Book bottom hardcover slab
  fillPolyST(propsBuf, [bx - 24, by - 2], [bx + 2, by - 11], [bx + 21, by + 3], [bx - 5, by + 12], (s, t, x, y) => {
    const b = BAYER[y & 3][x & 3] / 16;
    return rampPick(BOOK, 0.22 + (1 - s) * 0.18, b);
  });
  // Thick cream stacked pages (left edge & front-right edge)
  fillPolyST(propsBuf, [bx - 22, by - 8], [bx - 5, by + 5], [bx - 5, by + 10], [bx - 22, by - 3], (s, t, x, y) => {
    const line = Math.sin(t * 28.0) * 0.12;
    return rampPick(PAGES, 0.65 - t * 0.22 + line, BAYER[y & 3][x & 3] / 16);
  });
  fillPolyST(propsBuf, [bx - 5, by + 5], [bx + 19, by - 4], [bx + 19, by + 1], [bx - 5, by + 10], (s, t, x, y) => {
    const line = Math.sin(t * 28.0) * 0.12;
    return rampPick(PAGES, 0.42 - t * 0.18 + line, BAYER[y & 3][x & 3] / 16);
  });
  // Dangling gold silk bookmark ribbon
  for (let i = 0; i < 8; i++) {
    const rx = bx + 5 + Math.floor(i * 0.45);
    const ry = by + 2 + i;
    propsBuf[ry * SIZE + rx] = i < 3 ? BRASS[3] : BRASS[2];
    propsBuf[ry * SIZE + rx + 1] = i < 3 ? BRASS[4] : BRASS[3];
  }
  // Book rounded spine edge on left
  fillPolyST(propsBuf, [bx - 24, by - 10], [bx - 22, by - 8], [bx - 22, by - 3], [bx - 24, by - 5], () => BOOK[0]);
  // Crimson woven cloth top cover with gold fillet & central crest
  fillPolyST(propsBuf, [bx - 24, by - 10], [bx + 2, by - 19], [bx + 21, by - 5], [bx - 5, by + 4], (s, t, x, y) => {
    const b = BAYER[y & 3][x & 3] / 16;
    const weave = ((x + y) & 1) ? 0.03 : -0.03;
    const sheen = Math.exp(-Math.pow((s + t - 0.85) * 3.0, 2)) * 0.28;
    let val = 0.56 - t * 0.18 + s * 0.08 + weave + sheen;
    // Recessed embossed gold cover border
    const onBorder = (s > 0.10 && s < 0.90 && t > 0.10 && t < 0.90) &&
                     (Math.abs(s - 0.14) < 0.040 || Math.abs(s - 0.86) < 0.040 || Math.abs(t - 0.14) < 0.042 || Math.abs(t - 0.86) < 0.042);
    if (onBorder) return rampPick(BRASS, 0.72 + sheen * 0.5, b);
    // Tiny central diamond foil ornament
    if (Math.abs(s - 0.50) + Math.abs(t - 0.50) < 0.13) return rampPick(BRASS, 0.80, b);
    if (s < 0.05 || t < 0.05) val += 0.22;
    if (s > 0.95 || t > 0.95) val -= 0.20;
    return rampPick(BOOK, val, b);
  });

  // Cozy mint-ceramic coffee mug on right side
  const mx = CX + 23, my = TOP_Y + 2;
  // Glazed ceramic handle
  for (let a = -1.45; a <= 1.45; a += 0.06) {
    const hx1 = mx + 12 + Math.cos(a) * 7.8;
    const hy1 = my - 13.5 + Math.sin(a) * 7.5;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7.5) {
          const px = Math.round(hx1 + dx), py = Math.round(hy1 + dy);
          const v = dy / 3;
          propsBuf[py * SIZE + px] = rampPick(MUG, 0.55 - v * 0.35 - a * 0.12, BAYER[py & 3][px & 3] / 16);
        }
      }
    }
  }
  // Cylindrical ceramic body with soft specular vertical band
  for (let dy = 0; dy <= 25; dy++) {
    const y = my - dy;
    const taper = 1 - Math.max(0, 1 - dy / 6) * 0.08;
    const hw = 12.2 * taper;
    for (let x = Math.round(mx - hw); x <= Math.round(mx + hw); x++) {
      const u = (x - mx) / hw;
      const b = BAYER[y & 3][x & 3] / 16;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      let val = 0.30 + nz * 0.42 - u * 0.28;
      if (u > -0.62 && u < -0.26 && dy > 3 && dy < 23) val += 0.32;
      if (dy < 3) val -= 0.24 * (1 - dy / 3);
      if (Math.abs(dy - 4) < 1.0) val += 0.08; // faint turned ceramic ring
      propsBuf[y * SIZE + x] = rampPick(MUG, val, b);
    }
  }
  // Rounded ceramic foot lip
  for (let y = my - 2; y <= my + 4; y++) {
    for (let x = mx - 12; x <= mx + 12; x++) {
      const u = (x - mx) / 11.2, v = (y - my) / 3.8;
      if (u * u + v * v <= 1 && v >= 0) {
        propsBuf[y * SIZE + x] = rampPick(MUG, 0.32 - u * 0.22 - v * 0.18, BAYER[y & 3][x & 3] / 16);
      }
    }
  }
  // Thick rounded ceramic rim & glossy dark coffee meniscus
  const rimY = my - 25;
  for (let y = rimY - 6; y <= rimY + 6; y++) {
    for (let x = mx - 13; x <= mx + 13; x++) {
      const u = (x - mx) / 12.2, v = (y - rimY) / 5.0;
      const d2 = u * u + v * v;
      if (d2 > 1) continue;
      const b = BAYER[y & 3][x & 3] / 16;
      if (d2 > 0.56) {
        propsBuf[y * SIZE + x] = rampPick(MUG, 0.78 - v * 0.22 - u * 0.14, b);
      } else {
        // Dark roasted coffee with warm crema sheen arc on back-left
        const crema = Math.hypot(u + 0.25, v + 0.18) < 0.48 ? 0.35 : 0;
        const val = 0.28 - u * 0.22 - v * 0.14 + crema;
        propsBuf[y * SIZE + x] = COFFEE[clamp(Math.floor(val * 3.8), 0, 3)];
      }
    }
  }

  const pBase = packLayer(baseBuf);
  const pProps = packLayer(propsBuf);

  function blitPacked(p, dx, dy) {
    const sx = Math.round(dx), sy = Math.round(dy);
    for (let i = 0; i < p.length; i += 3) {
      const nx = p[i] + sx, ny = p[i + 1] + sy;
      if (nx >= 4 && nx < SIZE - 4 && ny >= 4 && ny < SIZE - 4) workBuf[ny * SIZE + nx] = p[i + 2];
    }
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        const nc = outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE];
        if (!nc) continue;
        if (nc === STEAM[0] || nc === STEAM[1] || nc === STEAM[2]) {
          workBuf[i] = STEAM_INK;
        } else {
          workBuf[i] = y > 118 ? INK_D : y < 56 ? INK_L : INK_M;
        }
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 2.4);
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const sheenU = -1.3 + (t / 48) * 2.6;

    blitPacked(pBase, sway, -bob);

    // Draw tabletop with animated sweeping warm sunlight sheen
    for (let i = 0; i < topPixels.length; i += 6) {
      const x = topPixels[i] + sway;
      const y = topPixels[i + 1] - bob;
      const baseVal = topPixels[i + 2];
      const u = topPixels[i + 3], v = topPixels[i + 4], b = topPixels[i + 5];
      const sd = Math.abs(u - sheenU + v * 0.35);
      const shine = sd < 0.28 ? (1 - sd / 0.28) * 0.28 : 0;
      workBuf[y * SIZE + x] = rampPick(OAK_TOP, baseVal + shine, b);
    }

    blitPacked(pProps, sway, -bob);

    // Delicate curling steam ribbons drifting gracefully above the mug
    for (let k = 0; k < 3; k++) {
      const p0 = ((t / 48) + k * 0.33) % 1;
      for (let s = 0; s < 22; s++) {
        const life = (p0 + s * 0.032) % 1;
        if (life > 0.90) continue;
        const sy = Math.round(rimY - bob - 5 - life * 31);
        if (sy < 12) continue;
        const sx = Math.round(mx + sway - 5 + k * 5 + Math.sin(life * Math.PI * 3 + k * 1.8 + ph) * 3.8);
        const col = life < 0.45 ? STEAM[2] : life < 0.72 ? STEAM[1] : STEAM[0];
        workBuf[sy * SIZE + sx] = col;
        if (life > 0.10 && life < 0.68) workBuf[sy * SIZE + sx + 1] = STEAM[1];
      }
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return wooden_bedside_caddy_hi;
},
function(){
const glass_liebig_condenser_hi = (() => {
  // 螺旋管を青い液が流れる冷却器　12fps・36コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.42), 0, r.length - 1)];
  }

  const INK_D = hx("#102030");
  const INK_M = hx("#203a52");
  const INK_L = hx("#3d6585");
  const GLASS = [
    hx("#3c6e91"), hx("#5892b8"), hx("#7ab4d6"), hx("#a0d2ed"),
    hx("#c6e8f7"), hx("#e3f6fc"), hx("#f3fcff"), hx("#ffffff")
  ];
  const STOP = [hx("#1d2938"), hx("#2b3c50"), hx("#3d546e"), hx("#55708f"), hx("#7693b3"), hx("#a3bdd6")];
  const COIL_EDGE = hx("#1c4161");
  const COIL_BACK = [hx("#2d5e85"), hx("#457fa8"), hx("#67a3c7")];
  const COIL_FRONT = [hx("#6aaed1"), hx("#99d7f0"), hx("#c7f0fc"), hx("#f0fcff")];
  const LIQ = [
    hx("#072a66"), hx("#0d4394"), hx("#1561bd"), hx("#2283e0"),
    hx("#3ba8f5"), hx("#68caff"), hx("#9ee3ff"), hx("#d6f7ff"), hx("#ffffff")
  ];
  const SPARK = hx("#9cf0ff");
  const WHITE = hx("#ffffff");

  const CX = 82;
  const JTOP = 44;
  const JBOT = 113;
  const JHW = 28;

  function packLayer(buf) {
    const out = [];
    for (let y = 0; y < SIZE; y++) {
      const r = y * SIZE;
      for (let x = 0; x < SIZE; x++) {
        if (buf[r + x]) out.push(x, y, buf[r + x]);
      }
    }
    return new Uint32Array(out);
  }

  function fillDisc(buf, cx, cy, r, fn) {
    const x0 = Math.max(4, Math.floor(cx - r)), x1 = Math.min(SIZE - 5, Math.ceil(cx + r));
    const y0 = Math.max(4, Math.floor(cy - r)), y1 = Math.min(SIZE - 5, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        if (u * u + v * v <= 1) {
          const col = fn(u, v, x, y);
          if (col) buf[y * SIZE + x] = col;
        }
      }
    }
  }

  // Pre-bake static glass condenser housing (nozzles, flared neck, rubber stopper, wide outer jacket, lower drip nozzle)
  const backBuf = new Uint32Array(SIZE * SIZE);

  // Side-arm inlet (lower-left) & outlet (upper-right) borosilicate nozzles
  function bakeNozzle(x0, x1, yc, rh, hasBlueCore) {
    for (let x = x0; x <= x1; x++) {
      for (let y = Math.floor(yc - rh); y <= Math.ceil(yc + rh); y++) {
        const v = (y - yc) / rh;
        if (Math.abs(v) > 1) continue;
        const b = BAYER[y & 3][x & 3] / 16;
        let val = 0.52 - v * 0.38;
        if (v > -0.78 && v < -0.45) val += 0.42;
        if (v > 0.65) val -= 0.25;
        if (hasBlueCore && Math.abs(v) < 0.42) {
          backBuf[y * SIZE + x] = rampPick(LIQ, 0.48 - v * 0.35, b);
        } else {
          backBuf[y * SIZE + x] = rampPick(GLASS, val, b);
        }
      }
    }
  }
  bakeNozzle(CX - JHW - 22, CX - JHW + 1, JBOT - 15, 6.2, true);
  bakeNozzle(CX + JHW - 1, CX + JHW + 22, JTOP + 13, 6.2, false);
  // Nozzle circular open ends
  fillDisc(backBuf, CX - JHW - 22, JBOT - 15, 6.2, (u, v, x, y) => {
    const r = Math.hypot(u, v);
    if (Math.abs(u) > 0.72) return 0;
    return r > 0.58 ? GLASS[v < 0 ? 6 : 2] : LIQ[2];
  });
  fillDisc(backBuf, CX + JHW + 22, JTOP + 13, 6.2, (u, v) => {
    if (Math.abs(u) > 0.72) return 0;
    return Math.hypot(u, v) > 0.58 ? GLASS[v < 0 ? 6 : 2] : GLASS[0];
  });

  // Upper neck + flared glass funnel mouth
  for (let y = 18; y <= JTOP; y++) {
    let hw = 11.5;
    if (y < 27) hw = 11.5 + (27 - y) * 0.78;
    for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
      const u = (x - CX) / hw;
      const b = BAYER[y & 3][x & 3] / 16;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      let val = 0.28 + nz * 0.36 - u * 0.26;
      if (u > -0.78 && u < -0.45) val += 0.38;
      if (u > 0.65) val -= 0.22;
      if (y <= 21) val += 0.25;
      backBuf[y * SIZE + x] = rampPick(GLASS, val, b);
    }
  }
  // Mouth inner ellipse
  for (let y = 15; y <= 23; y++) {
    for (let x = CX - 20; x <= CX + 20; x++) {
      const u = (x - CX) / 18.2, v = (y - 18.5) / 4.2;
      const d = Math.hypot(u, v);
      if (d > 1) continue;
      if (d > 0.72) backBuf[y * SIZE + x] = GLASS[v < 0 ? 7 : 5];
      else backBuf[y * SIZE + x] = LIQ[v < 0 ? 2 : 4];
    }
  }

  // Dark teal-slate rubber stopper sealing top neck (with molded grip rings!)
  for (let y = 34; y <= 45; y++) {
    const v = (y - 34) / 11;
    const hw = 16.5 - v * 1.6;
    for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
      const u = (x - CX) / hw;
      const b = BAYER[y & 3][x & 3] / 16;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      let val = 0.25 + nz * 0.45 - u * 0.22;
      if (y === 34 || y === 39) val += 0.24;
      if (y === 44) val -= 0.22;
      backBuf[y * SIZE + x] = rampPick(STOP, val, b);
    }
  }

  // Tapered lower drip nozzle stem
  for (let dy = 0; dy <= 16; dy++) {
    const y = JBOT + dy;
    const hw = 10.6 - dy * 0.40;
    for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
      const u = (x - CX) / hw;
      const b = BAYER[y & 3][x & 3] / 16;
      if (Math.abs(u) < 0.42 && dy > 2) {
        backBuf[y * SIZE + x] = rampPick(LIQ, 0.45 - u * 0.45, b);
      } else {
        let val = 0.44 - u * 0.36;
        if (u > -0.78 && u < -0.46) val += 0.44;
        backBuf[y * SIZE + x] = rampPick(GLASS, val, b);
      }
    }
  }

  // Outer wide cylindrical borosilicate glass jacket
  for (let y = JTOP; y <= JBOT; y++) {
    for (let x = CX - JHW; x <= CX + JHW; x++) {
      const u = (x - CX) / JHW;
      const b = BAYER[y & 3][x & 3] / 16;
      // Fresnel thick-glass walls along sides, clear pale refraction in center
      const fres = Math.pow(Math.abs(u), 2.4);
      let val = 0.40 + fres * 0.34 - u * 0.16;
      if (Math.abs(u) < 0.55) val = 0.36 - Math.abs(u) * 0.14;
      if (u > -0.88 && u < -0.72) val = 0.84;
      if (u > 0.78) val = 0.22;
      backBuf[y * SIZE + x] = rampPick(GLASS, val, b);
    }
  }
  // Curved rounded glass shoulders (top & bottom ellipses)
  for (let y = JTOP - 9; y <= JTOP + 9; y++) {
    for (let x = CX - JHW; x <= CX + JHW; x++) {
      const u = (x - CX) / JHW, v = (y - JTOP) / 8.8;
      if (u * u + v * v <= 1 && v < 0.2) {
        const b = BAYER[y & 3][x & 3] / 16;
        backBuf[y * SIZE + x] = rampPick(GLASS, 0.72 - u * 0.22 - Math.abs(v) * 0.18, b);
      }
    }
  }
  for (let y = JBOT - 9; y <= JBOT + 9; y++) {
    for (let x = CX - JHW; x <= CX + JHW; x++) {
      const u = (x - CX) / JHW, v = (y - JBOT) / 8.8;
      if (u * u + v * v <= 1 && v > -0.2) {
        const b = BAYER[y & 3][x & 3] / 16;
        backBuf[y * SIZE + x] = rampPick(GLASS, 0.42 - u * 0.22 - v * 0.20, b);
      }
    }
  }

  const pBack = packLayer(backBuf);

  // Pre-compute helical coil sample coordinates (3.5 loops, split into back and front arcs!)
  const LOOPS = 3.5;
  const SAMPLES = 240;
  const COIL_TOP = JTOP + 7;
  const COIL_BOT = JBOT - 5;
  const coilBack = [];
  const coilFront = [];
  for (let s = 0; s <= SAMPLES; s++) {
    const u = s / SAMPLES;
    const ang = u * Math.PI * 2 * LOOPS;
    const px = CX + Math.sin(ang) * 19.0;
    const py = COIL_TOP + u * (COIL_BOT - COIL_TOP);
    const entry = { px, py, u };
    if (Math.cos(ang) >= 0) coilFront.push(entry); else coilBack.push(entry);
  }

  // Pre-bake foreground glass specular reflection streaks (composited OVER coil for true depth!)
  const glassGlint = [];
  for (let y = JTOP + 4; y <= JBOT - 4; y++) {
    glassGlint.push(CX - JHW + 5, y, GLASS[7]);
    glassGlint.push(CX - JHW + 6, y, GLASS[6]);
    glassGlint.push(CX - JHW + 7, y, GLASS[5]);
    if ((y & 1) === 0) glassGlint.push(CX - JHW + 10, y, GLASS[6]);
    glassGlint.push(CX + JHW - 5, y, GLASS[1]);
    glassGlint.push(CX + JHW - 4, y, GLASS[0]);
  }
  const pGlint = new Uint32Array(glassGlint);

  function stampDisc(cx, cy, r, col) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const row = y * SIZE;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) workBuf[row + x] = col;
      }
    }
  }

  function stampTube(cx, cy, r, isFront, flow, head) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const row = y * SIZE;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const v = dy / r;
        const u = dx / r;
        let col;
        if (flow) {
          if (isFront) {
            if (head) col = v < -0.2 ? LIQ[8] : LIQ[7];
            else col = v < -0.35 ? LIQ[7] : v < 0.05 ? LIQ[5] : v < 0.45 ? LIQ[3] : LIQ[1];
          } else {
            col = v < -0.2 ? LIQ[2] : LIQ[0];
          }
        } else {
          if (isFront) col = v < -0.35 ? COIL_FRONT[3] : v < 0.05 ? COIL_FRONT[2] : v < 0.45 ? COIL_FRONT[1] : COIL_FRONT[0];
          else col = v < -0.2 ? COIL_BACK[2] : v < 0.3 ? COIL_BACK[1] : COIL_BACK[0];
        }
        if (isFront && flow && head && u < -0.1 && v < -0.1) col = WHITE;
        workBuf[row + x] = col;
      }
    }
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) workBuf[yi * SIZE + xi] = col;
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col);
      pset(cx, cy + d, col);
    }
    pset(cx, cy, core);
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        if (outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE]) {
          workBuf[i] = y > 120 ? INK_D : y < 38 ? INK_L : INK_M;
        }
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36;

    // Static borosilicate outer housing
    for (let i = 0; i < pBack.length; i += 3) {
      workBuf[pBack[i + 1] * SIZE + pBack[i]] = pBack[i + 2];
    }

    // Back helical glass coil segments
    for (let i = 0; i < coilBack.length; i++) {
      stampDisc(coilBack[i].px, coilBack[i].py, 4.9, COIL_EDGE);
    }
    for (let i = 0; i < coilBack.length; i++) {
      const s = coilBack[i];
      const d1 = (s.u - ph + 1) % 1;
      const d2 = (s.u - (ph + 0.5) + 1) % 1;
      stampTube(s.px, s.py, 3.4, false, d1 < 0.30 || d2 < 0.24, d1 < 0.08 || d2 < 0.07);
    }

    // Front helical glass coil segments
    for (let i = 0; i < coilFront.length; i++) {
      stampDisc(coilFront[i].px, coilFront[i].py, 6.0, COIL_EDGE);
    }
    for (let i = 0; i < coilFront.length; i++) {
      const s = coilFront[i];
      const d1 = (s.u - ph + 1) % 1;
      const d2 = (s.u - (ph + 0.5) + 1) % 1;
      stampTube(s.px, s.py, 4.3, true, d1 < 0.30 || d2 < 0.24, d1 < 0.08 || d2 < 0.07);
    }

    // Crisp vertical specular glass highlights on outer jacket
    for (let i = 0; i < pGlint.length; i += 3) {
      workBuf[pGlint[i + 1] * SIZE + pGlint[i]] = pGlint[i + 2];
    }

    // Glossy cyan droplet forming and dropping neatly inside margin (y <= 146)
    if (ph < 0.42) {
      const r = 2.2 + (ph / 0.42) * 3.0;
      const cy = 129 + r * 0.4;
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(CX - r); x <= Math.ceil(CX + r); x++) {
          const u = (x - CX) / r, v = (y - cy) / r;
          if (u * u + v * v <= 1) {
            const b = BAYER[y & 3][x & 3] / 16;
            const col = (u < -0.15 && v < -0.15) ? WHITE : rampPick(LIQ, 0.55 - u * 0.28 - v * 0.25, b);
            workBuf[y * SIZE + x] = col;
          }
        }
      }
    } else if (ph < 0.86) {
      const fd = (ph - 0.42) / 0.44;
      const dy = 130.5 + fd * 12.0;
      for (let y = Math.floor(dy - 5.2); y <= Math.ceil(dy + 5.2); y++) {
        for (let x = Math.floor(CX - 4.0); x <= Math.ceil(CX + 4.0); x++) {
          const u = (x - CX) / 3.8, v = (y - dy) / 5.0;
          const taper = v < 0 ? 1 + v * 0.45 : 1;
          if ((u / taper) * (u / taper) + v * v <= 1) {
            workBuf[y * SIZE + x] = (u < -0.18 && v < 0.1) ? WHITE : v > 0.35 ? LIQ[1] : LIQ[5];
          }
        }
      }
    } else {
      const sd = (ph - 0.86) / 0.14;
      pset(CX - 5 - sd * 3, 143, LIQ[5]);
      pset(CX - 4 - sd * 3, 142, LIQ[7]);
      pset(CX + 5 + sd * 3, 143, LIQ[5]);
      pset(CX + 4 + sd * 3, 142, LIQ[7]);
    }

    // Asynchronously blinking laboratory sparkle accents
    if (t < 12 || (t >= 18 && t < 28)) {
      sparkle(38, 60, (t % 12 < 5) ? 5 : 3, SPARK, WHITE);
    }
    if (t >= 10 && t < 26) {
      sparkle(126, 98, (t >= 15 && t < 21) ? 5 : 3, SPARK, WHITE);
    }
    if (t >= 26 || t < 6) {
      sparkle(117, 32, 3, LIQ[7], WHITE);
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return glass_liebig_condenser_hi;
},
function(){
const pocket_gps_tracker_tag_hi = (() => {
  // 青い波を放つ丸い紛失防止タグ　12fps・36コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.40), 0, r.length - 1)];
  }

  const INK_D = hx("#1b2236");
  const INK_M = hx("#2d3954");
  const WAVE_INK = hx("#3989c9");
  const WAVE_INK_L = hx("#69b6ed");

  // Brushed chrome/steel bezel (9 stops)
  const CHROME = [
    hx("#3c4659"), hx("#536075"), hx("#6e7e96"), hx("#8c9cb5"),
    hx("#a9b8cf"), hx("#c5d2e3"), hx("#dee7f2"), hx("#f0f5fa"), hx("#ffffff")
  ];
  // Domed pearl-white ceramic smart-tag face (8 stops)
  const PEARL = [
    hx("#9fafc4"), hx("#b8c6d9"), hx("#ced9e8"), hx("#e0e8f2"),
    hx("#ecf1f7"), hx("#f4f7fb"), hx("#fafcfe"), hx("#ffffff")
  ];
  // Vibrant sky-cobalt locator pin & signal waves (8 stops)
  const AZURE = [
    hx("#0d3c8c"), hx("#1655b5"), hx("#1e72d9"), hx("#2d90f0"),
    hx("#4db2ff"), hx("#7dcfff"), hx("#b0e6ff"), hx("#e0f7ff")
  ];
  const PULSE = [hx("#3aaef7"), hx("#69c9ff"), hx("#a1e0ff"), hx("#d6f5ff")];

  const CX = 82, CY = 82;

  // Pre-bake static tracker tag body (keyring eyelet + brushed chrome bezel + domed pearl shell)
  const tagBuf = new Uint32Array(SIZE * SIZE);

  // Small brushed-chrome top keyring eyelet loop
  for (let y = 30; y <= 52; y++) {
    for (let x = CX - 11; x <= CX + 11; x++) {
      const u = (x - CX) / 9.4, v = (y - 42) / 9.4;
      const d = Math.hypot(u, v);
      if (d > 1.0 || d < 0.44) continue;
      const b = BAYER[y & 3][x & 3] / 16;
      const val = 0.56 - u * 0.25 - v * 0.34;
      tagBuf[y * SIZE + x] = rampPick(CHROME, val, b);
    }
  }

  // Outer chamfered brushed-chrome bezel rim
  for (let y = 42; y <= 122; y++) {
    for (let x = 42; x <= 122; x++) {
      const u = (x - CX) / 37.5, v = (y - CY) / 37.5;
      const d2 = u * u + v * v;
      if (d2 > 1.0) continue;
      const d = Math.sqrt(d2);
      const b = BAYER[y & 3][x & 3] / 16;
      if (d >= 0.785) {
        // Anisotropic metallic sheen sweep around circular bezel
        const ang = Math.atan2(v, u);
        const sheen = Math.sin(ang * 2.0 - 0.9) * 0.22;
        const rimProfile = Math.sin(((d - 0.785) / 0.215) * Math.PI);
        let val = 0.46 - 0.26 * u - 0.30 * v + sheen + rimProfile * 0.16;
        // Dark crisp inner groove right where ceramic meets chrome
        if (d < 0.805) val = 0.14;
        tagBuf[y * SIZE + x] = rampPick(CHROME, val, b);
      } else {
        // Domed pearl-white ceramic face with softbox curved specular reflection
        const su = u / 0.785, sv = v / 0.785;
        const sd2 = su * su + sv * sv;
        const nz = Math.sqrt(Math.max(0, 1 - sd2));
        const lit = -0.38 * su - 0.44 * sv + 0.78 * nz;
        let val = 0.28 + lit * 0.62;
        if (sd2 > 0.82 && su + sv > 0.1) val -= 0.18;
        // Crisp glossy softbox crescent arc on upper-left quadrant
        const ang = Math.atan2(sv, su);
        if (sd2 > 0.62 && sd2 < 0.74 && ang > -2.65 && ang < -1.05) val = 1.0;
        // Subtle recessed porcelain rim shadow
        if (sd2 > 0.92 && su + sv > -0.3) val -= 0.15;
        tagBuf[y * SIZE + x] = rampPick(PEARL, val, b);
      }
    }
  }

  const pTag = (() => {
    const out = [];
    for (let y = 0; y < SIZE; y++) {
      const r = y * SIZE;
      for (let x = 0; x < SIZE; x++) {
        if (tagBuf[r + x]) out.push(x, y, tagBuf[r + x]);
      }
    }
    return new Uint32Array(out);
  })();

  function drawArc(cx, cy, r, thick, a0, a1, col) {
    const steps = Math.max(40, Math.ceil(r * 4.5));
    const hw = thick * 0.5;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let dr = -hw; dr <= hw; dr += 0.65) {
        const px = Math.round(cx + ca * (r + dr));
        const py = Math.round(cy + sa * (r + dr));
        if (px >= 4 && px < SIZE - 4 && py >= 4 && py < SIZE - 4) {
          workBuf[py * SIZE + px] = col;
        }
      }
    }
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        const nc = outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE];
        if (!nc) continue;
        if (nc === PULSE[0] || nc === PULSE[1]) workBuf[i] = WAVE_INK;
        else if (nc === PULSE[2] || nc === PULSE[3]) workBuf[i] = WAVE_INK_L;
        else workBuf[i] = y > 96 ? INK_D : INK_M;
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36;

    // Two smoothly expanding 4-quadrant sky-blue signal ripple waves (reaches ~136px = 83% occ)
    for (let k = 0; k < 2; k++) {
      const rp = (ph + k * 0.5) % 1;
      const rr = 42.5 + rp * 20.5;
      const col = rp < 0.25 ? PULSE[0] : rp < 0.55 ? PULSE[1] : rp < 0.80 ? PULSE[2] : PULSE[3];
      const thick = rp < 0.35 ? 4.4 : rp < 0.70 ? 3.2 : 2.2;
      const gap = 0.24 + rp * 0.16;
      drawArc(CX, CY, rr, thick, -Math.PI * 0.25 + gap, Math.PI * 0.25 - gap, col);
      drawArc(CX, CY, rr, thick, Math.PI * 0.25 + gap, Math.PI * 0.75 - gap, col);
      drawArc(CX, CY, rr, thick, Math.PI * 0.75 + gap, Math.PI * 1.25 - gap, col);
      drawArc(CX, CY, rr, thick, -Math.PI * 0.75 + gap, -Math.PI * 0.25 - gap, col);
    }

    // Static brushed-chrome & pearl ceramic tag
    for (let i = 0; i < pTag.length; i += 3) {
      workBuf[pTag[i + 1] * SIZE + pTag[i]] = pTag[i + 2];
    }

    // Central pulsing locator beacon ring & sculpted teardrop map pin
    const glow = Math.sin(ph * Math.PI * 2);
    const boost = glow > 0 ? glow * 0.26 : glow * 0.12;
    if (glow > 0.25) {
      drawArc(CX, CY - 1, 18.5 + glow * 2.2, 2.5, 0, Math.PI * 2, glow > 0.65 ? AZURE[5] : AZURE[4]);
    }
    // Pin lower point triangle
    for (let dy = 0; dy <= 14; dy++) {
      const hw = Math.max(0, 8.6 * Math.pow(1 - dy / 14.5, 0.92));
      const y = CY + 2 + dy;
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / Math.max(1, hw);
        workBuf[y * SIZE + x] = rampPick(AZURE, 0.42 - u * 0.25 + boost, BAYER[y & 3][x & 3] / 16);
      }
    }
    // Pin upper round head with bright pearl hole
    for (let y = CY - 16; y <= CY + 6; y++) {
      for (let x = CX - 11; x <= CX + 11; x++) {
        const u = (x - CX) / 10.2, v = (y - (CY - 5)) / 10.2;
        const d = Math.hypot(u, v);
        if (d > 1) continue;
        if (d < 0.42) {
          workBuf[y * SIZE + x] = PEARL[d < 0.25 ? 7 : 5];
        } else {
          const val = 0.48 - u * 0.28 - v * 0.28 + boost;
          workBuf[y * SIZE + x] = rampPick(AZURE, val, BAYER[y & 3][x & 3] / 16);
        }
      }
    }
    // Bottom LED status dot blinking in sync with beacon pulse
    const dotCol = glow > 0.15 ? AZURE[5] : glow > -0.35 ? AZURE[3] : CHROME[3];
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) workBuf[(CY + 20 + dy) * SIZE + (CX + dx)] = dotCol;
      }
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return pocket_gps_tracker_tag_hi;
},
function(){
const ornate_iron_bollard_hi = (() => {
  // 鎖で繋がる街角の装飾車止め柱　12fps・48コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const INK_D = hx("#0c1411");
  const INK_M = hx("#172620");
  const INK_L = hx("#2e4a3d");
  // Patinated deep-emerald wrought cast-iron (9 stops)
  const IRON = [
    hx("#0b1913"), hx("#12261e"), hx("#1a382b"), hx("#244c3b"),
    hx("#30634c"), hx("#417d60"), hx("#589a78"), hx("#7cbf9a"), hx("#b0e3c2")
  ];
  // Aged bronze-brass collar bands (7 stops)
  const BRASS = [
    hx("#47320d"), hx("#6b4c14"), hx("#946c1f"), hx("#bd9031"),
    hx("#deb54e"), hx("#f5d97a"), hx("#fff3ba")
  ];
  // Forged steel-slate interlocking chain links (8 stops)
  const CHAIN = [
    hx("#14171c"), hx("#232830"), hx("#353d4a"), hx("#4c5769"),
    hx("#68768c"), hx("#8a9ab3"), hx("#b4c4db"), hx("#e3edf7")
  ];
  const WHITE = hx("#f2f9ff");

  // Record bollard pixels with (x, y, baseVal, isBrass, u, bayer) so metallic glint sweeps swiftly!
  const bollardData = [];
  function recordBollard(cx, baseY, height, wMul) {
    // 1. Stepped octagonal base plinth
    const bw = Math.round(21.5 * wMul);
    for (let dy = 0; dy <= 11; dy++) {
      const y = baseY - dy;
      const hw = dy > 6 ? Math.round(bw * 0.88) : bw;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        const b = BAYER[y & 3][x & 3] / 16;
        const pit = (snoise(x * 0.45, y * 0.45) - 0.5) * 0.14;
        // Faceted octagonal panel steps
        const facet = Math.abs(u) < 0.36 ? 0.10 : (u < 0 ? 0.18 : -0.18);
        let val = 0.34 + facet + pit;
        if (dy === 11 || dy === 6) val += 0.22;
        if (dy === 0 || dy === 7) val -= 0.20;
        bollardData.push(x, y, clamp(val, 0, 1), 0, u, b);
      }
    }

    // 2. Flared bell-molded pedestal skirt
    for (let dy = 0; dy < 18; dy++) {
      const t = dy / 17;
      const hw = Math.round((10.2 + Math.pow(1 - t, 1.35) * 8.8) * wMul);
      const y = baseY - 12 - dy;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const b = BAYER[y & 3][x & 3] / 16;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const pit = (snoise(x * 0.5, y * 0.5) - 0.5) * 0.12;
        let val = 0.24 + nz * 0.42 - u * 0.26 + pit;
        if (dy === 17 || dy === 0) val += 0.18;
        if (Math.abs(u) < 0.55 && dy > 4 && dy < 14) val += Math.cos(u * Math.PI * 3.5) * 0.08;
        bollardData.push(x, y, clamp(val, 0, 1), 0, u, b);
      }
    }

    // 3. Tapered fluted cast-iron column shaft
    const shaftTop = baseY - height + 36;
    const shaftBot = baseY - 30;
    for (let y = shaftTop; y <= shaftBot; y++) {
      const t = (y - shaftTop) / Math.max(1, shaftBot - shaftTop);
      const hw = Math.round((7.8 + t * 3.0) * wMul);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const b = BAYER[y & 3][x & 3] / 16;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const flute = Math.cos(u * Math.PI * 3.5);
        const pit = (snoise(x * 0.55, y * 0.55) - 0.5) * 0.10;
        let val = 0.26 + nz * 0.36 - u * 0.24 + flute * 0.16 + pit;
        // Subtle verdigris patina sheen pooling in lower recessed flutes
        if (t > 0.65 && flute < -0.2) val += 0.06;
        bollardData.push(x, y, clamp(val, 0, 1), 0, u, b);
      }
    }

    // 4. Ornate turned collar rings + aged-brass medallion band
    for (const ry of [shaftTop + 5, shaftTop + 19, shaftBot - 5]) {
      const rw = Math.round(12.2 * wMul);
      for (let dy = -2; dy <= 2; dy++) {
        const y = ry + dy;
        for (let x = cx - rw; x <= cx + rw; x++) {
          const u = (x - cx) / rw;
          const b = BAYER[y & 3][x & 3] / 16;
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          let val = 0.30 + nz * 0.44 - u * 0.24 + (dy < 0 ? 0.18 : dy > 1 ? -0.22 : 0);
          bollardData.push(x, y, clamp(val, 0, 1), 0, u, b);
        }
      }
    }
    const brassY = shaftTop + 9;
    const brw = Math.round(11.4 * wMul);
    for (let dy = 0; dy <= 7; dy++) {
      const y = brassY + dy;
      for (let x = cx - brw; x <= cx + brw; x++) {
        const u = (x - cx) / brw;
        const b = BAYER[y & 3][x & 3] / 16;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const brushed = (snoise(x * 0.35, y * 1.6) - 0.5) * 0.10;
        let val = 0.36 + nz * 0.50 - u * 0.24 + brushed;
        if (dy === 0 || dy === 1) val += 0.18;
        if (dy === 7) val -= 0.18;
        bollardData.push(x, y, clamp(val, 0, 1), 1, u, b);
      }
    }

    // 5. Sculpted giboshi lotus finial orb perched on top
    const finY = shaftTop - 10;
    const frx = 12.2 * wMul, fry = 13.4 * wMul;
    for (let y = Math.floor(finY - fry); y <= Math.ceil(finY + fry); y++) {
      for (let x = Math.floor(cx - frx); x <= Math.ceil(cx + frx); x++) {
        const u = (x - cx) / frx, v = (y - finY) / fry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const b = BAYER[y & 3][x & 3] / 16;
        const lit = -0.45 * u - 0.48 * v + 0.72 * nz;
        const pit = (snoise(x * 0.55, y * 0.55) - 0.5) * 0.08;
        let val = 0.22 + lit * 0.70 + pit;
        if (v < -0.5 && u < 0 && d2 < 0.72) val += 0.12;
        bollardData.push(x, y, clamp(val, 0, 1), 0, u, b);
      }
    }
    // Pointed finial lotus crown tip
    for (let dy = 0; dy <= 7; dy++) {
      const y = Math.round(finY - fry - dy);
      const hw = Math.max(0, Math.round((3.4 - dy * 0.45) * wMul));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        bollardData.push(x, y, clamp(0.55 - u * 0.25 - dy * 0.04, 0, 1), 0, u, 0.5);
      }
    }
  }

  const LX = 38, RX = 126, BASE_Y = 140;
  recordBollard(LX, BASE_Y, 108, 1.0);
  recordBollard(RX, BASE_Y - 4, 99, 0.94);

  function drawRingLug(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d = Math.hypot(u, v);
        if (d > 1 || d < 0.35) continue;
        workBuf[y * SIZE + x] = rampPick(CHAIN, 0.50 - v * 0.38 - u * 0.15, BAYER[y & 3][x & 3] / 16);
      }
    }
  }

  function drawChainLink(px, py, rx, ry, isFlat, glBoost) {
    for (let y = Math.floor(py - ry - 1); y <= Math.ceil(py + ry + 1); y++) {
      for (let x = Math.floor(px - rx - 1); x <= Math.ceil(px + rx + 1); x++) {
        if (x < 4 || x >= SIZE - 4 || y < 4 || y >= SIZE - 4) continue;
        const u = (x - px) / rx, v = (y - py) / ry;
        const d = Math.hypot(u, v);
        if (d > 1.0) continue;
        if (isFlat && d < 0.44) continue;
        const b = BAYER[y & 3][x & 3] / 16;
        let val = 0.44 - v * 0.38 - u * 0.16 + (d < 0.65 ? -0.10 : 0.08);
        if (glBoost > 0 && v < 0.15) val += glBoost;
        workBuf[y * SIZE + x] = rampPick(CHAIN, val, b);
      }
    }
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) workBuf[yi * SIZE + xi] = col;
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col);
      pset(cx, cy + d, col);
    }
    pset(cx, cy, core);
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        if (outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE]) {
          workBuf[i] = y > 124 ? INK_D : y < 46 ? INK_L : INK_M;
        }
      }
    }
    for (let y = 4; y < SIZE - 4; y++) {
      const row = y * SIZE;
      for (let x = 4; x < SIZE - 4; x++) {
        const i = row + x;
        if (!workBuf[i] && y > 128 && outSrc[i - SIZE] && !outSrc[i + SIZE]) workBuf[i] = INK_D;
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sag = 31.0 + Math.sin(ph) * 5.2;
    const swayX = Math.sin(ph + 0.6) * 3.0;
    const glintY = 26 + (t / 48) * 118;
    const chainGlint = t / 48;

    // Bollards with smooth moving vertical metallic glint sweep
    for (let i = 0; i < bollardData.length; i += 6) {
      const x = bollardData[i];
      const y = bollardData[i + 1];
      let val = bollardData[i + 2];
      const isBrass = bollardData[i + 3];
      const u = bollardData[i + 4];
      const b = bollardData[i + 5];
      const dy = Math.abs(y - glintY);
      if (dy < 4.5 && u < 0.08 && u > -0.72) val += (1 - dy / 4.5) * 0.34;
      workBuf[y * SIZE + x] = rampPick(isBrass ? BRASS : IRON, val, b);
    }

    // Forged steel ring lugs gripping both bollards
    drawRingLug(LX + 13, 68, 5.8);
    drawRingLug(RX - 12, 70, 5.4);

    // Interlocking draped catenary wrought-iron chain swaying smoothly
    const links = 15;
    const x0 = LX + 14, y0 = 70, x1 = RX - 13, y1 = 72;
    for (let k = 0; k <= links; k++) {
      const u = k / links;
      const arch = 4 * u * (1 - u);
      const px = x0 + (x1 - x0) * u + swayX * arch;
      const py = y0 + (y1 - y0) * u + sag * arch;
      const gDist = Math.abs(u - chainGlint);
      const boost = gDist < 0.14 ? (1 - gDist / 0.14) * 0.45 : 0;
      if ((k & 1) === 0) drawChainLink(px, py, 6.2, 4.4, true, boost);
      else drawChainLink(px, py, 3.2, 5.8, false, boost);
    }

    // Crisp metallic glint sparkles on lotus finials & chain belly
    if (t >= 4 && t <= 16) sparkle(LX - 4, 36, (t >= 8 && t <= 12) ? 4 : 2, IRON[8], WHITE);
    if (t >= 26 && t <= 38) sparkle(RX - 4, 41, (t >= 30 && t <= 34) ? 4 : 2, IRON[8], WHITE);
    if (t >= 18 && t <= 28) sparkle(82 + swayX, 71 + sag - 2, 2, CHAIN[7], WHITE);

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return ornate_iron_bollard_hi;
},
function(){
const starry_alpine_lake_hi = (() => {
  // 星空を映す静かな高山湖風景　12fps・48コマ（丸角カード構図・12px透明余白）
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const baseBuf = new Uint32Array(SIZE * SIZE);
  const workBuf = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.45), 0, r.length - 1)];
  }

  // Rounded-square vignette card: 12..151 (140x140 = 85.4% occupancy, clean 12px margins)
  const CARD_R = 16;
  const CARD_HALF = 68.5;
  const CX = 81.5, CY = 81.5;
  const INNER_HALF = CARD_HALF - CARD_R;

  function inCard(x, y) {
    const dx = Math.max(0, Math.abs(x - CX) - INNER_HALF);
    const dy = Math.max(0, Math.abs(y - CY) - INNER_HALF);
    return dx * dx + dy * dy <= CARD_R * CARD_R;
  }

  function inOuter(x, y) {
    const dx = Math.max(0, Math.abs(x - CX) - INNER_HALF);
    const dy = Math.max(0, Math.abs(y - CY) - INNER_HALF);
    return dx * dx + dy * dy <= (CARD_R + 1.5) * (CARD_R + 1.5);
  }

  const INK = hx("#080c1a");
  const RIM_T = hx("#86a9db");
  const RIM_M = hx("#4e6d9e");
  const RIM_B = hx("#233357");
  const SKY = [
    hx("#070c21"), hx("#0d1536"), hx("#14224f"), hx("#1d316b"),
    hx("#29458a"), hx("#385ca6"), hx("#4d75bd"), hx("#6892d4")
  ];
  const MILKY = [hx("#284378"), hx("#3e62a3"), hx("#6188cc"), hx("#99baf0")];
  const STAR_W = hx("#ffffff");
  const STAR_B = hx("#b8e6ff");
  const STAR_G = hx("#ffe9a6");
  const MTN_FAR = [hx("#16264a"), hx("#203663"), hx("#2c497d"), hx("#3b5c96")];
  const MTN_ROCK = [hx("#0f1c36"), hx("#182b4d"), hx("#233d69"), hx("#325285"), hx("#476ca3")];
  const SNOW = [hx("#6f93c2"), hx("#8fb3de"), hx("#b0cfee"), hx("#d4e9fa"), hx("#f0f8ff")];
  const PINE_D = hx("#08121f");
  const PINE_L = hx("#142b3b");
  const LAKE = [
    hx("#081126"), hx("#0d1b38"), hx("#13284f"), hx("#1a3869"),
    hx("#244b85"), hx("#3260a1"), hx("#497aba")
  ];
  const REF_SNOW = [hx("#4c70a3"), hx("#6d94c7"), hx("#94b8e3")];
  const RIP = [hx("#6aa4de"), hx("#b3dcff"), hx("#eaf7ff")];
  const ROCK = [hx("#0d1424"), hx("#172238"), hx("#243452"), hx("#35496b"), hx("#4d658a")];

  const SHORE_Y = 92;

  // Heightmaps for crisp jagged alpine horns & distant misty peaks
  const ridgeMain = new Int16Array(SIZE);
  const ridgeFar = new Int16Array(SIZE);
  const snowSide = new Uint8Array(SIZE);
  for (let x = 0; x < SIZE; x++) {
    const crag = (snoise(x * 0.19, 1.4) - 0.5) * 4.5 + (snoise(x * 0.52, 4.1) - 0.5) * 1.8;
    const p0 = Math.max(0, 26 - Math.abs(x - 24) * 1.50);
    const p1 = Math.max(0, 52 - Math.abs(x - 48) * 1.42);
    const p2 = Math.max(0, 32 - Math.abs(x - 82) * 1.52);
    const p3 = Math.max(0, 47 - Math.abs(x - 114) * 1.38);
    const p4 = Math.max(0, 28 - Math.abs(x - 137) * 1.55);
    ridgeMain[x] = Math.round(SHORE_Y - Math.max(p0, p1, p2, p3, p4) + crag * 0.7);
    snowSide[x] = (x < 48 || (x > 71 && x < 82) || (x > 95 && x < 114) || (x > 128 && x < 137)) ? 1 : 0;

    const f1 = Math.max(0, 31 - Math.abs(x - 68) * 0.88);
    const f2 = Math.max(0, 26 - Math.abs(x - 101) * 1.05);
    ridgeFar[x] = Math.round(SHORE_Y - Math.max(f1, f2) + (snoise(x * 0.12, 7.2) - 0.5) * 3.0);
  }

  // Deterministic twinkling star catalog
  const stars = [];
  for (let i = 0; i < 68; i++) {
    const sx = 18 + Math.floor(hash2(i * 11, 3) * 128);
    const sy = 18 + Math.floor(hash2(i * 7, 19) * 58);
    if (!inCard(sx, sy) || sy >= ridgeMain[sx] - 3) continue;
    const kind = i % 9 === 0 ? 3 : i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
    stars.push({ sx, sy, kind, phase: hash2(i, 41) * Math.PI * 2 });
  }

  // Pre-bake static upper vignette: deep indigo sky + Milky Way cloud + crescent moon + mountains + pines + rocky corners
  const cardMask = new Uint8Array(SIZE * SIZE);
  for (let y = 11; y <= 152; y++) {
    for (let x = 11; x <= 152; x++) {
      if (inCard(x, y)) cardMask[y * SIZE + x] = 1;
    }
  }

  for (let y = 12; y <= SHORE_Y; y++) {
    for (let x = 12; x <= 151; x++) {
      const idx = y * SIZE + x;
      if (!cardMask[idx]) continue;
      const b = BAYER[y & 3][x & 3] / 16;
      const v = clamp((y - 14) / (SHORE_Y - 14), 0, 1);
      // Diagonal glowing Milky Way starlight dust band
      const mwDist = Math.abs((x - 80) * 0.62 + (y - 36) + (snoise(x * 0.04, y * 0.04) - 0.5) * 11);
      const mwNoise = snoise(x * 0.10, y * 0.10) * 0.65 + snoise(x * 0.28, y * 0.28) * 0.35;
      if (mwDist < 15.0 && mwNoise > 0.26 && v < 0.78) {
        const mwVal = (1 - mwDist / 15.0) * (mwNoise - 0.14) * 1.45;
        baseBuf[idx] = mwVal > 0.68 ? MILKY[3] : mwVal > 0.44 ? MILKY[2] : mwVal > 0.22 ? MILKY[1] : MILKY[0];
      } else {
        baseBuf[idx] = rampPick(SKY, v * 0.88, b);
      }
    }
  }

  // Luminous crescent moon at upper right with delicate halo glow
  const MX = 128, MY = 32;
  for (let dy = -12; dy <= 12; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const px = MX + dx, py = MY + dy;
      if (!cardMask[py * SIZE + px]) continue;
      const d1 = Math.hypot(dx, dy);
      const d2 = Math.hypot(dx - 4.0, dy - 1.9);
      if (d1 <= 7.4 && d2 >= 6.0) {
        baseBuf[py * SIZE + px] = d1 < 4.5 ? STAR_W : STAR_G;
      } else if (d1 < 11.5 && ((px + py) & 1) === 0 && d1 > 7.4) {
        baseBuf[py * SIZE + px] = SKY[6];
      }
    }
  }

  // Distant misty mountain range
  for (let x = 13; x <= 150; x++) {
    for (let y = ridgeFar[x]; y < SHORE_Y; y++) {
      const idx = y * SIZE + x;
      if (!cardMask[idx]) continue;
      const b = BAYER[y & 3][x & 3] / 16;
      const depth = (y - ridgeFar[x]) / 32;
      const side = x < 72 ? 0.22 : -0.15;
      baseBuf[idx] = rampPick(MTN_FAR, 0.72 - depth * 0.48 + side, b);
    }
  }

  // Hero sharp snow-capped alpine peaks with rock strata & shaded couloir chutes
  for (let x = 13; x <= 150; x++) {
    const top = ridgeMain[x];
    const lit = snowSide[x] === 1;
    for (let y = top; y < SHORE_Y; y++) {
      const idx = y * SIZE + x;
      if (!cardMask[idx]) continue;
      const b = BAYER[y & 3][x & 3] / 16;
      const d = y - top;
      const strata = (snoise(x * 0.16 + y * 0.12, y * 0.22) - 0.5) * 0.28;
      const snowLine = 17 + (snoise(x * 0.22, 2.3) - 0.5) * 11 + (lit ? 5 : -4);
      if (d < snowLine && (d < 5 || snoise(x * 0.25, y * 0.18) > 0.24)) {
        const val = (lit ? 0.78 : 0.34) - d * 0.012 + strata * 0.6;
        baseBuf[idx] = rampPick(SNOW, val, b);
      } else {
        const val = (lit ? 0.52 : 0.18) + strata + (1 - d / 54) * 0.24;
        baseBuf[idx] = rampPick(MTN_ROCK, val, b);
      }
    }
  }

  // Shoreline silhouette pine tree grove
  const pines = [19, 25, 31, 36, 56, 62, 68, 86, 94, 102, 123, 130, 137, 144];
  for (let i = 0; i < pines.length; i++) {
    const px = pines[i];
    const h = 10 + (i % 4) * 2.5;
    for (let dy = 0; dy < h; dy++) {
      const tier = (dy % 3.5) / 3.5;
      const hw = Math.floor((dy * 0.36) + tier * 1.4);
      for (let dx = -hw; dx <= hw; dx++) {
        const tx = px + dx, ty = Math.round(SHORE_Y - h + dy);
        if (cardMask[ty * SIZE + tx]) baseBuf[ty * SIZE + tx] = dx < 0 ? PINE_L : PINE_D;
      }
    }
  }

  // Pre-bake foreground rocky shore ledges anchoring the lower left & right corners
  const rockBuf = new Uint32Array(SIZE * SIZE);
  for (let y = 130; y <= 151; y++) {
    for (let x = 12; x <= 151; x++) {
      const idx = y * SIZE + x;
      if (!cardMask[idx]) continue;
      const edgeN = (snoise(x * 0.28, y * 0.28) - 0.5) * 4.5;
      const leftR = x < 42 - (150 - y) * 1.15 + edgeN;
      const rightR = x > 122 + (150 - y) * 1.15 - edgeN;
      if (leftR || rightR) {
        const b = BAYER[y & 3][x & 3] / 16;
        const val = 0.72 - (y - 130) * 0.032 + (snoise(x * 0.4, y * 0.4) - 0.5) * 0.24;
        rockBuf[idx] = rampPick(ROCK, val, b);
      }
    }
  }

  // Pre-bake beveled rounded-card border pixels & navy outline pixels
  const rimPixels = [];
  for (let y = 10; y <= 153; y++) {
    for (let x = 10; x <= 153; x++) {
      const idx = y * SIZE + x;
      if (cardMask[idx]) {
        if (!inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1)) {
          rimPixels.push(x, y, y < 56 ? RIM_T : y < 108 ? RIM_M : RIM_B);
        }
      } else if (inOuter(x, y)) {
        if (inCard(x - 1, y) || inCard(x + 1, y) || inCard(x, y - 1) || inCard(x, y + 1)) {
          rimPixels.push(x, y, INK);
        }
      }
    }
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 12 && xi <= 151 && yi >= 12 && yi <= 151 && cardMask[yi * SIZE + xi]) {
      workBuf[yi * SIZE + xi] = col;
    }
  }

  return function(frame = 0) {
    workBuf.set(baseBuf);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;

    // 1. Twinkling multi-scale stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = Math.sin(ph * (1 + (i % 2)) + s.phase);
      const baseCol = s.kind === 2 ? STAR_G : s.kind === 1 ? STAR_B : STAR_W;
      if (tw > 0.65 && s.kind === 3) {
        pset(s.sx, s.sy, STAR_W);
        pset(s.sx - 1, s.sy, STAR_B); pset(s.sx + 1, s.sy, STAR_B);
        pset(s.sx, s.sy - 1, STAR_B); pset(s.sx, s.sy + 1, STAR_B);
        if (tw > 0.88) {
          pset(s.sx - 2, s.sy, MILKY[2]); pset(s.sx + 2, s.sy, MILKY[2]);
          pset(s.sx, s.sy - 2, MILKY[2]); pset(s.sx, s.sy + 2, MILKY[2]);
        }
      } else if (tw > -0.35) {
        workBuf[s.sy * SIZE + s.sx] = baseCol;
      }
    }

    // 2. Fleeting shooting star crossing upper-left sky (frames 8..18)
    if (t >= 8 && t <= 18) {
      const sp = (t - 8) / 10;
      const hx1 = 30 + sp * 48;
      const hy1 = 23 + sp * 18;
      for (let k = 0; k < 12; k++) {
        const col = k < 2 ? STAR_W : k < 6 ? STAR_B : MILKY[2];
        pset(hx1 - k * 1.4, hy1 - k * 0.52, col);
      }
    }

    // 3. Mirror alpine lake with gently undulating mountain reflection & shimmering starlight ripples
    for (let y = SHORE_Y; y <= 150; y++) {
      const dist = y - SHORE_Y;
      const row = y * SIZE;
      const wave = Math.round(Math.sin(dist * 0.38 - ph * 2) * (dist < 10 ? 0.6 : 1.8));
      const ripRow = (dist >= 3 && dist % 3 === 1);
      for (let x = 13; x <= 150; x++) {
        const idx = row + x;
        if (!cardMask[idx]) continue;
        const rx = clamp(x + wave, 13, 150);
        const mDepth = Math.round((SHORE_Y - ridgeMain[rx]) * 0.86);
        const b = BAYER[y & 3][x & 3] / 16;
        let col;
        if (dist === 0) {
          col = LAKE[6];
        } else if (dist < mDepth) {
          const tip = mDepth - dist;
          if (tip < 14 && (dist & 1) === 0 && snowSide[rx]) {
            col = REF_SNOW[tip < 5 ? 2 : 1];
          } else {
            col = snowSide[rx] ? LAKE[Math.min(4, 2 + Math.floor(dist / 22))] : LAKE[Math.min(2, Math.floor(dist / 26))];
          }
        } else {
          col = rampPick(LAKE, clamp(dist / 58 + 0.14, 0, 0.85), b);
        }
        // Horizontal shimmering moon/starlight ripples
        if (ripRow) {
          const ra = Math.sin(x * 0.16 + dist * 0.62 - ph * 2);
          const rb = Math.sin(x * 0.09 - dist * 0.35 + ph);
          if (ra > 0.86 && rb > 0.08) col = RIP[dist < 26 ? 2 : 1];
          else if (ra > 0.94) col = RIP[0];
        }
        workBuf[idx] = col;
      }
    }

    // Reflected glittering star flecks dancing near lake center
    for (let i = 0; i < 12; i++) {
      const s = stars[(i * 4) % stars.length];
      const ry = SHORE_Y + Math.round((SHORE_Y - s.sy) * 0.68);
      if (ry < 148 && Math.sin(ph * 2 + s.phase) > 0.32) {
        pset(s.sx, ry, STAR_B);
        pset(s.sx + 1, ry, RIP[0]);
      }
    }

    // 4. Foreground rocky shore shelves & rounded vignette rim
    for (let i = 130 * SIZE; i < 152 * SIZE; i++) {
      if (rockBuf[i]) workBuf[i] = rockBuf[i];
    }
    for (let i = 0; i < rimPixels.length; i += 3) {
      workBuf[rimPixels[i + 1] * SIZE + rimPixels[i]] = rimPixels[i + 2];
    }

    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return starry_alpine_lake_hi;
},
function(){
const red_brick_corner_step_hi = (() => {
  // 蔦が這う赤レンガの段差足場　12fps・48コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const baseBuf = new Uint32Array(SIZE * SIZE);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const INK_D = hx("#24110f");
  const INK_M = hx("#3d1f1b");
  const INK_L = hx("#633328");
  const MORTAR_L = [hx("#b89c7f"), hx("#cfb699"), hx("#e3cfb3"), hx("#f0e1c9")];
  const MORTAR_D = [hx("#7a624c"), hx("#91775e"), hx("#a88d73")];
  // Weathered terracotta clay brick ramps (8 stops per face orientation)
  const TOP_BRICK = [
    hx("#9e3924"), hx("#b5462c"), hx("#c95636"), hx("#d96844"),
    hx("#e67c56"), hx("#f0926c"), hx("#f7ab86"), hx("#fcc7a8")
  ];
  const FRONT_BRICK = [
    hx("#611c16"), hx("#7a251c"), hx("#943023"), hx("#ad3d2a"),
    hx("#c44d35"), hx("#d66044"), hx("#e6795a"), hx("#f29674")
  ];
  const SIDE_BRICK = [
    hx("#3b1210"), hx("#4d1914"), hx("#61221b"), hx("#752c22"),
    hx("#8a372a"), hx("#9e4434"), hx("#b35542"), hx("#c76953")
  ];
  const VINE = [hx("#1f3d1d"), hx("#2e572b"), hx("#427538")];
  const LEAF = [
    hx("#173b1a"), hx("#235224"), hx("#336e2f"), hx("#468c3a"),
    hx("#5fab46"), hx("#82c957"), hx("#abe06e"), hx("#d4f598")
  ];
  const POLLEN = hx("#fff4a8");

  function fillQuadST(buf, p0, p1, p2, p3, fn) {
    const minX = Math.max(4, Math.floor(Math.min(p0[0], p1[0], p2[0], p3[0])));
    const maxX = Math.min(SIZE - 5, Math.ceil(Math.max(p0[0], p1[0], p2[0], p3[0])));
    const minY = Math.max(4, Math.floor(Math.min(p0[1], p1[1], p2[1], p3[1])));
    const maxY = Math.min(SIZE - 5, Math.ceil(Math.max(p0[1], p1[1], p2[1], p3[1])));
    const ex = p1[0] - p0[0], ey = p1[1] - p0[1];
    const fx = p3[0] - p0[0], fy = p3[1] - p0[1];
    const det = ex * fy - ey * fx;
    if (Math.abs(det) < 0.001) return;
    const inv = 1 / det;
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5 - p0[1];
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5 - p0[0];
        const s = (px * fy - py * fx) * inv;
        const t = (ex * py - ey * px) * inv;
        if (s < 0 || s > 1 || t < 0 || t > 1) continue;
        const col = fn(s, t, x, y);
        if (col) buf[y * SIZE + x] = col;
      }
    }
  }

  function bakeBrickWall(p0, p1, h, ramp, mortarRamp, cols, rows, aoTop, seed) {
    const p2 = [p1[0], p1[1] + h];
    const p3 = [p0[0], p0[1] + h];
    fillQuadST(baseBuf, p0, p1, p2, p3, (s, t, x, y) => {
      const b = BAYER[y & 3][x & 3] / 16;
      const rr = t * rows;
      const ri = Math.floor(rr);
      const rf = rr - ri;
      const cs = s * cols + ((ri & 1) ? 0.5 : 0);
      const ci = Math.floor(cs);
      const cf = cs - ci;
      // Recessed sandy mortar joints between staggered clay brick courses
      if (rf < 0.16 || cf < 0.075) {
        const mVal = 0.35 + (rf < 0.16 ? -0.15 : 0.15) + (snoise(x * 0.6, y * 0.6) - 0.5) * 0.2;
        return rampPick(mortarRamp, mVal, b);
      }
      const brickTint = (hash2(ci + seed, ri * 7 + seed) - 0.5) * 0.32;
      const clayGrain = (snoise(x * 0.48, y * 0.48) - 0.5) * 0.20 + (hash2(x, y) - 0.5) * 0.08;
      let val = 0.52 + brickTint + clayGrain;
      // Crisp lit upper brick bevel edge & darker bottom shadow edge
      if (rf < 0.28) val += 0.22;
      if (rf > 0.88) val -= 0.24;
      if (cf < 0.16) val += 0.10;
      if (aoTop && t < 0.20) val -= 0.26 * (1 - t / 0.20);
      if (t > 0.88) val -= 0.18;
      return rampPick(ramp, val, b);
    });
  }

  function bakeBrickTop(pts, cols, rows, hasUpperAO, seed) {
    fillQuadST(baseBuf, pts[0], pts[1], pts[2], pts[3], (s, t, x, y) => {
      const b = BAYER[y & 3][x & 3] / 16;
      const rr = t * rows;
      const ri = Math.floor(rr);
      const rf = rr - ri;
      const cs = s * cols + ((ri & 1) ? 0.5 : 0);
      const ci = Math.floor(cs);
      const cf = cs - ci;
      if (rf < 0.14 || cf < 0.085) {
        return rampPick(MORTAR_L, 0.55 + (snoise(x * 0.55, y * 0.55) - 0.5) * 0.2, b);
      }
      const brickTint = (hash2(ci + seed, ri * 5 + seed) - 0.5) * 0.26;
      const clay = (snoise(x * 0.42, y * 0.42) - 0.5) * 0.18;
      let val = 0.58 + brickTint + clay;
      // Catchlight along exposed front-left and front-right step lips
      if (s > 0.93 || t > 0.93) val += 0.24;
      if (s < 0.07 || t < 0.07) val += 0.10;
      // Ambient shadow tucked neatly along base of upper step block
      if (hasUpperAO && s < 0.56 && t < 0.58) val -= 0.24;
      return rampPick(TOP_BRICK, val, b);
    });
  }

  // Lower wide isometric step block (spanning x=18..146, y=30..136 -> ~128px, 78% occ)
  bakeBrickTop([[18, 92], [82, 60], [146, 92], [82, 124]], 6, 6, true, 11);
  bakeBrickWall([18, 92], [82, 124], 29, FRONT_BRICK, MORTAR_L, 3.2, 3, false, 23);
  bakeBrickWall([82, 124], [146, 92], 29, SIDE_BRICK, MORTAR_D, 3.2, 3, false, 37);

  // Upper stepped corner block seated on back-left quadrant
  bakeBrickTop([[18, 63], [82, 31], [114, 47], [50, 79]], 6, 3, false, 53);
  bakeBrickWall([18, 63], [50, 79], 29, FRONT_BRICK, MORTAR_L, 1.8, 3, false, 61);
  bakeBrickWall([50, 79], [114, 47], 29, SIDE_BRICK, MORTAR_D, 3.4, 3, false, 73);

  function drawMoss(buf, cx, cy, r) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r * 1.3); dx <= Math.ceil(r * 1.3); dx++) {
        const u = dx / (r * 1.3), v = dy / r;
        const n = snoise((cx + dx) * 0.65, (cy + dy) * 0.65);
        if (u * u + v * v + (n - 0.5) * 0.35 <= 0.92) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          buf[py * SIZE + px] = rampPick(LEAF, 0.38 - v * 0.32 + n * 0.3, BAYER[py & 3][px & 3] / 16);
        }
      }
    }
  }
  drawMoss(baseBuf, 58, 86, 5.2);
  drawMoss(baseBuf, 86, 70, 4.4);
  drawMoss(baseBuf, 30, 120, 4.5);
  drawMoss(baseBuf, 118, 108, 3.8);

  function drawHeartLeaf(cx, cy, r, flip) {
    const rad = Math.ceil(r * 1.35);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 4 || px >= SIZE - 4 || py < 4 || py >= SIZE - 4) continue;
        // Heart-shaped ivy silhouette with crisp pointed drip tip
        const u = (dx * flip) / r;
        const v = dy / r;
        const heart = (u * u + Math.pow(v - Math.sqrt(Math.abs(u)) * 0.42, 2));
        if (heart > 0.85) continue;
        const b = BAYER[py & 3][px & 3] / 16;
        const midrib = Math.abs(u) < 0.14 && v > -0.3 && v < 0.6;
        let val = 0.52 - v * 0.25 - u * 0.20 + (midrib ? 0.26 : 0);
        if (heart > 0.62) val -= 0.22;
        if (u < -0.25 && v < -0.15) val += 0.18;
        workBuf[py * SIZE + px] = rampPick(LEAF, val, b);
      }
    }
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) workBuf[yi * SIZE + xi] = col;
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        if (outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE]) {
          workBuf[i] = y > 118 ? INK_D : y < 56 ? INK_L : INK_M;
        }
      }
    }
  }

  return function(frame = 0) {
    workBuf.set(baseBuf);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 4.4;

    // Trailing ivy vine 1 cascading from upper corner down onto lower step
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const vx = 100 + Math.sin(u * 4.4) * 4.2 + sway * u * 0.58;
      const vy = 49 + u * 48;
      pset(vx, vy, VINE[0]);
      pset(vx + 1, vy, VINE[1]);
      if (s % 7 === 3) {
        drawHeartLeaf(vx + ((s % 14 === 3) ? 6 : -6), vy + 1, 5.2, (s % 14 === 3) ? 1 : -1);
      }
    }

    // Trailing ivy vine 2 draping over front-right ledge swaying gently
    for (let s = 0; s <= 48; s++) {
      const u = s / 48;
      const vx = 112 + Math.sin(u * 3.8 + 0.7) * 4.0 + sway * u * 1.1;
      const vy = 81 + u * 50;
      pset(vx, vy, VINE[0]);
      pset(vx + 1, vy, VINE[2]);
      if (s % 7 === 2) {
        drawHeartLeaf(vx + ((s % 14 === 2) ? -6.5 : 6.5), vy, 5.8, (s % 14 === 2) ? -1 : 1);
      }
    }

    // Lush crown ivy cluster anchored at upper step lip
    drawHeartLeaf(102, 48, 6.4, 1);
    drawHeartLeaf(111, 52, 5.8, -1);
    drawHeartLeaf(92, 53, 5.2, 1);

    // Sunlit pollen mote drifting gently beside trailing ivy
    const py = 58 + (t / 48) * 44;
    if (py < 112) {
      const px = 128 + Math.sin(ph) * 8;
      pset(px, py, POLLEN);
      pset(px + 1, py, POLLEN);
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return red_brick_corner_step_hi;
},
function(){
const embroidered_apron_pocket_hi = (() => {
  // 小花刺繍入りの赤いカフェエプロン　12fps・48コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const baseBuf = new Uint32Array(SIZE * SIZE);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const INK_D = hx("#2b0b13");
  const INK_M = hx("#4a1521");
  const INK_L = hx("#752635");
  // Woven deep crimson-berry linen ramp (9 stops)
  const RED = [
    hx("#470d19"), hx("#631524"), hx("#821d2f"), hx("#a12739"), hx("#bf3443"),
    hx("#d94851"), hx("#eb6367"), hx("#f58585"), hx("#fcaeb0")
  ];
  // Unbleached crisp cream cotton pocket ramp (6 stops)
  const CREAM = [hx("#aab4c4"), hx("#c4cedb"), hx("#dce3ed"), hx("#edf1f7"), hx("#f7f9fc"), hx("#ffffff")];
  const STITCH = hx("#b52d3e");
  const GOLD = [hx("#8f6014"), hx("#c99124"), hx("#f0be43"), hx("#ffe487")];
  const PINK = [hx("#d95b87"), hx("#f58cb0"), hx("#ffc7dc")];
  const LEAF = [hx("#27632d"), hx("#3f8f45"), hx("#69bd60"), hx("#a4e38d")];
  const WHITE = hx("#ffffff");

  const CX = 82;

  function drawDisc(buf, cx, cy, r, fn) {
    const x0 = Math.max(4, Math.floor(cx - r)), x1 = Math.min(SIZE - 5, Math.ceil(cx + r));
    const y0 = Math.max(4, Math.floor(cy - r)), y1 = Math.min(SIZE - 5, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        if (u * u + v * v <= 1) {
          const col = fn(u, v, x, y);
          if (col) buf[y * SIZE + x] = col;
        }
      }
    }
  }

  // Pre-bake static upper apron (curved neck strap + shaped bib + brass anchor buttons + tied waistband belt)
  // Neck strap arch
  for (let a = Math.PI; a <= Math.PI * 2; a += 0.015) {
    const sx = CX + Math.cos(a) * 19.5;
    const sy = 44 + Math.sin(a) * 24.5;
    drawDisc(baseBuf, sx, sy, 3.3, (u, v, x, y) => {
      const weave = ((x + y) & 1) ? 0.04 : -0.04;
      return rampPick(RED, 0.56 - v * 0.34 - Math.cos(a) * 0.14 + weave, BAYER[y & 3][x & 3] / 16);
    });
  }

  // Upper linen bib panel with soft curved armhole corners & diagonal linen weave
  for (let y = 40; y <= 72; y++) {
    const v = (y - 40) / 32;
    const hw = 20.5 + Math.pow(v, 1.15) * 8.5;
    for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
      const u = (x - CX) / hw;
      const b = BAYER[y & 3][x & 3] / 16;
      const weave = (((x & 1) ^ (y & 1)) ? 0.05 : -0.04) + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08;
      let val = 0.55 - u * 0.22 + weave;
      if (y <= 43) val += 0.24; // stitched top hem catchlight
      if (Math.abs(u) > 0.85) val += u < 0 ? 0.10 : -0.22;
      if (v > 0.88) val -= 0.16;
      // Subtle top-stitch dashes along bib side & top edges
      if (y === 44 && ((x & 3) < 2)) val -= 0.20;
      baseBuf[y * SIZE + x] = rampPick(RED, val, b);
    }
  }
  // Brushed brass anchor buttons holding neck strap
  for (const bx of [CX - 18.5, CX + 18.5]) {
    drawDisc(baseBuf, bx, 45.5, 3.6, (u, v) => {
      const lit = 0.62 - u * 0.36 - v * 0.38;
      return GOLD[clamp(Math.floor(lit * 3.8), 0, 3)];
    });
  }
  // Tied waistband belt
  for (let y = 69; y <= 77; y++) {
    for (let x = CX - 30; x <= CX + 30; x++) {
      const u = (x - CX) / 30;
      const b = BAYER[y & 3][x & 3] / 16;
      const weave = (((x + y) & 1) ? 0.03 : -0.03);
      let val = 0.52 - u * 0.22 + weave;
      if (y <= 70) val += 0.26;
      if (y >= 76) val -= 0.26;
      baseBuf[y * SIZE + x] = rampPick(RED, val, b);
    }
  }

  function drawRibbonTail(side, ph) {
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const fl = Math.sin(ph - u * 2.5 + (side > 0 ? 0.9 : 0)) * u * 5.2;
      const px = CX + side * (28 + u * 25) + fl * 0.55;
      const py = 74 + u * 28 + u * u * 7 + fl * 0.4;
      const r = 3.8 - u * 0.9;
      drawDisc(workBuf, px, py, r, (_uu, vv, x, y) => {
        const b = BAYER[y & 3][x & 3] / 16;
        return rampPick(RED, 0.50 - vv * 0.35 - (side > 0 ? 0.14 : -0.08) + u * 0.08, b);
      });
    }
  }

  function drawEmbroideredFlower(cx, cy, r, petalCol, centerCol) {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI * 0.5;
      drawDisc(workBuf, cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85, r * 0.56, () => petalCol);
    }
    drawDisc(workBuf, cx, cy, r * 0.52, (u, v) => v < -0.15 ? GOLD[3] : centerCol);
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) workBuf[yi * SIZE + xi] = col;
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        if (outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE]) {
          workBuf[i] = y > 120 ? INK_D : y < 52 ? INK_L : INK_M;
        }
      }
    }
  }

  return function(frame = 0) {
    workBuf.set(baseBuf);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 5.2;
    const billow = Math.cos(ph) * 2.8;

    // 1. Fluttering waist-tie ribbon tails
    drawRibbonTail(-1, ph);
    drawRibbonTail(1, ph);

    // 2. Flowing pleated flared red linen skirt (bottom reaches ~141, ~80% occ)
    for (let y = 78; y <= 142; y++) {
      const v = (y - 78) / 64;
      const shiftX = sway * v * v;
      const hw = 30.5 + v * 21.5 + billow * v * 0.45;
      const x0 = Math.round(CX - hw + shiftX);
      const x1 = Math.round(CX + hw + shiftX);
      for (let x = x0; x <= x1; x++) {
        const nu = (x - (CX + shiftX)) / Math.max(1, hw);
        const hemWave = Math.sin(nu * Math.PI * 3.5 + ph * 0.8) * 3.2 * v;
        if (y > 139 + hemWave) continue;
        const b = BAYER[y & 3][x & 3] / 16;
        // Soft natural vertical fabric pleats catching warm light
        const pleat = Math.sin(nu * Math.PI * 3.0);
        const weave = (((x & 1) ^ (y & 1)) ? 0.04 : -0.04);
        let val = 0.50 + pleat * 0.24 - nu * 0.14 + weave;
        if (y < 82) val -= 0.22 * (1 - (y - 78) / 4);
        if (y > 133 + hemWave) val -= 0.18;
        if (Math.abs(y - (132 + hemWave)) < 1.2 && ((x & 3) < 2)) val -= 0.18;
        workBuf[y * SIZE + x] = rampPick(RED, val, b);
      }
    }

    // 3. Crisp cream-white rounded patch pocket (tracks gentle skirt sway)
    const pkShift = sway * 0.26;
    const pkTop = 94, pkBot = 127;
    for (let y = pkTop; y <= pkBot; y++) {
      const v = (y - pkTop) / (pkBot - pkTop);
      const cornerCut = v > 0.72 ? Math.pow((v - 0.72) / 0.28, 1.5) * 9.5 : 0;
      const x0 = Math.round(CX - 23 + cornerCut + pkShift);
      const x1 = Math.round(CX + 23 - cornerCut + pkShift);
      for (let x = x0; x <= x1; x++) {
        const nu = (x - (CX + pkShift)) / 23;
        const b = BAYER[y & 3][x & 3] / 16;
        const weave = ((x + y) & 1) ? 0.03 : -0.03;
        let val = 0.68 - nu * 0.18 - v * 0.14 + weave;
        if (y <= pkTop + 2) val += 0.22;
        if (y === pkTop + 3) val -= 0.22;
        if (x >= x1 - 1 || y >= pkBot - 1) val -= 0.34;
        workBuf[y * SIZE + x] = rampPick(CREAM, val, b);
      }
    }
    // Red dashed top-stitching seam across pocket lip & perimeter
    for (let x = Math.round(CX - 19 + pkShift); x <= Math.round(CX + 19 + pkShift); x += 4) {
      pset(x, pkTop + 6, STITCH);
      pset(x + 1, pkTop + 6, STITCH);
    }

    // 4. Hand-stitched embroidered wildflower bouquet on white pocket
    const px = CX + pkShift;
    // Stems & satin-stitch green leaves
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      pset(px, 111 + u * 10, LEAF[0]);
      pset(px + 1, 111 + u * 10, LEAF[1]);
      pset(px - 11 + u * 8, 112 + u * 8, LEAF[1]);
      pset(px + 11 - u * 8, 112 + u * 8, LEAF[1]);
    }
    drawDisc(workBuf, px - 7, 118, 3.0, (_u, v) => v < 0 ? LEAF[3] : LEAF[1]);
    drawDisc(workBuf, px + 7, 118, 3.0, (_u, v) => v < 0 ? LEAF[3] : LEAF[1]);
    drawDisc(workBuf, px - 14, 116, 2.5, (_u, v) => v < 0 ? LEAF[2] : LEAF[0]);
    drawDisc(workBuf, px + 14, 116, 2.5, (_u, v) => v < 0 ? LEAF[2] : LEAF[0]);

    // Center white daisy, flanking pink blossoms, & tiny gold buds
    drawEmbroideredFlower(px, 108, 4.4, WHITE, GOLD[2]);
    drawEmbroideredFlower(px - 11.5, 110, 3.6, PINK[1], GOLD[2]);
    drawEmbroideredFlower(px + 11.5, 110, 3.6, PINK[1], RED[4]);
    drawDisc(workBuf, px - 5.5, 103.5, 1.8, () => GOLD[2]);
    drawDisc(workBuf, px + 5.5, 103.5, 1.8, () => GOLD[2]);

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return embroidered_apron_pocket_hi;
},
function(){
const cinnamon_apple_cider_hi = (() => {
  // シナモン棒添えの温かアップルサイダー　12fps・48コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const baseBuf = new Uint32Array(SIZE * SIZE);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const INK_D = hx("#28140f");
  const INK_M = hx("#47261a");
  const STEAM_INK = hx("#a1938a");
  const GLASS = [
    hx("#4e6d85"), hx("#7495ad"), hx("#9ebcd1"), hx("#c4dced"),
    hx("#e3f2fc"), hx("#f4fbff"), hx("#ffffff")
  ];
  // Rich warm spiced amber apple cider ramp (10 stops)
  const CIDER = [
    hx("#4a1804"), hx("#6e2708"), hx("#94390c"), hx("#b84f10"), hx("#d66816"),
    hx("#eb841e"), hx("#f7a42e"), hx("#ffc34d"), hx("#ffdf7a"), hx("#fff4b8")
  ];
  // Rolled cinnamon bark sticks (7 stops)
  const CINN = [hx("#2b1107"), hx("#471f0e"), hx("#693118"), hx("#8c4724"), hx("#ad5f32"), hx("#cc7c47"), hx("#e39d66")];
  const APPLE_PEEL = [hx("#8c1b22"), hx("#c42d33"), hx("#eb544d")];
  const APPLE_FLESH = [hx("#d9b986"), hx("#ebd2a0"), hx("#f7e7bf"), hx("#fff7de")];
  const SEED = hx("#3b190b");
  const STEAM = [hx("#dfd5cc"), hx("#f2ebe4"), hx("#ffffff")];

  const CX = 74;
  const MTOP = 62;
  const MBOT = 140;
  const MHW = 37;

  function drawCapsule(buf, x0, y0, x1, y1, r, fn) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SIZE - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SIZE - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const col = fn(t, side, x, y);
          if (col) buf[y * SIZE + x] = col;
        }
      }
    }
  }

  // 1. Pre-bake curved thick glass D-handle on the right
  for (let a = -1.46; a <= 1.46; a += 0.03) {
    const hx1 = CX + MHW + 2 + Math.cos(a) * 19.5;
    const hy1 = 102 + Math.sin(a) * 22.0;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.8) continue;
        const px = Math.round(hx1 + dx), py = Math.round(hy1 + dy);
        const v = dy / 5.8;
        let val = 0.48 - v * 0.36;
        if (v < -0.45 && d < 4.5) val += 0.34;
        if (v > 0.6) val -= 0.25;
        baseBuf[py * SIZE + px] = rampPick(GLASS, val, BAYER[py & 3][px & 3] / 16);
      }
    }
  }

  // 2. Two rolled bark-striated cinnamon sticks leaning out upper right
  function bakeCinnamon(x0, y0, x1, y1, r) {
    drawCapsule(baseBuf, x0, y0, x1, y1, r, (_t, side, x, y) => {
      const b = BAYER[y & 3][x & 3] / 16;
      const bark = (snoise(x * 0.4, y * 0.7) - 0.5) * 0.26;
      const nz = Math.sqrt(Math.max(0, 1 - side * side));
      return rampPick(CINN, 0.26 + nz * 0.42 - side * 0.28 + bark, b);
    });
    // Hollow scrolled spiral bark cross-section at tip
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const u = dx / r, v = dy / (r * 0.74);
        const d = Math.hypot(u, v);
        if (d > 1) continue;
        const px = Math.round(x1 + dx), py = Math.round(y1 + dy);
        const spiral = Math.sin(d * 10.0 + Math.atan2(v, u));
        baseBuf[py * SIZE + px] = d < 0.32 ? CINN[0] : spiral > 0.2 ? CINN[5] : CINN[2];
      }
    }
  }
  bakeCinnamon(CX + 7, MTOP + 9, CX + 39, MTOP - 30, 6.4);
  bakeCinnamon(CX + 2, MTOP + 13, CX + 22, MTOP - 25, 5.4);

  // 3. Back rim glass ellipse & thick heavy clear glass base bottom
  for (let y = MTOP - 14; y <= MTOP + 14; y++) {
    for (let x = CX - MHW; x <= CX + MHW; x++) {
      const u = (x - CX) / MHW, v = (y - MTOP) / 13.2;
      if (u * u + v * v <= 1) {
        const b = BAYER[y & 3][x & 3] / 16;
        baseBuf[y * SIZE + x] = v < 0 ? rampPick(GLASS, 0.72 - Math.abs(u) * 0.25, b) : CIDER[2];
      }
    }
  }

  // Record internal liquid pixel coordinates for smooth swirling amber cider animation!
  const liqPixels = [];
  for (let y = MTOP; y <= MBOT; y++) {
    const v = (y - MTOP) / (MBOT - MTOP);
    const hw = MHW - v * 3.6;
    for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
      const u = (x - CX) / hw;
      const b = BAYER[y & 3][x & 3] / 16;
      if (y > MBOT - 12) {
        // Thick weighted clear glass base
        const val = 0.44 - u * 0.26 - ((y - (MBOT - 12)) / 12) * 0.28;
        baseBuf[y * SIZE + x] = rampPick(GLASS, val + (u > -0.68 && u < -0.35 && y < MBOT - 3 ? 0.36 : 0), b);
      } else if (Math.abs(u) > 0.86) {
        // Thick left/right clear glass cylinder walls
        baseBuf[y * SIZE + x] = rampPick(GLASS, u < 0 ? 0.74 - Math.abs(u + 0.9) * 0.8 : 0.26, b);
      } else if (y >= MTOP + 6) {
        const gv = (y - (MTOP + 6)) / (MBOT - MTOP - 18);
        const fleck = hash2(x, y) > 0.985 && gv > 0.38 ? 1 : 0;
        liqPixels.push(x, y, u, gv, b, fleck);
      } else {
        baseBuf[y * SIZE + x] = rampPick(GLASS, 0.48 - u * 0.2, b);
      }
    }
  }
  // Curved weighted glass foot underside
  for (let y = MBOT - 6; y <= MBOT + 9; y++) {
    for (let x = CX - MHW; x <= CX + MHW; x++) {
      const u = (x - CX) / (MHW - 3.6), v = (y - (MBOT - 2)) / 9.8;
      if (u * u + v * v <= 1 && v >= 0) {
        baseBuf[y * SIZE + x] = rampPick(GLASS, 0.36 - u * 0.26 - v * 0.24, BAYER[y & 3][x & 3] / 16);
      }
    }
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) workBuf[yi * SIZE + xi] = col;
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        const nc = outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE];
        if (!nc) continue;
        if (nc === STEAM[0] || nc === STEAM[1] || nc === STEAM[2]) workBuf[i] = STEAM_INK;
        else workBuf[i] = y > 122 ? INK_D : INK_M;
      }
    }
  }

  return function(frame = 0) {
    workBuf.set(baseBuf);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const bob = Math.sin(ph) * 2.2;

    // 1. Swirling translucent spiced honey-amber cider glow inside mug
    for (let i = 0; i < liqPixels.length; i += 6) {
      const x = liqPixels[i], y = liqPixels[i + 1];
      const u = liqPixels[i + 2], gv = liqPixels[i + 3];
      const b = liqPixels[i + 4], fleck = liqPixels[i + 5];
      if (fleck) { workBuf[y * SIZE + x] = CIDER[1]; continue; }
      const swirl = Math.sin(u * 4.0 + gv * 4.8 - ph) * 0.14;
      const lum = 0.72 - Math.abs(u + 0.18) * 0.56 - gv * 0.34 + swirl;
      workBuf[y * SIZE + x] = rampPick(CIDER, lum, b);
    }

    // 2. Floating translucent apple wheel slice bobbing inside front rim
    const ay = MTOP + 17 + bob;
    const ax = CX - 11;
    for (let y = Math.floor(ay - 12); y <= Math.ceil(ay + 12); y++) {
      for (let x = Math.floor(ax - 21); x <= Math.ceil(ax + 21); x++) {
        const u = (x - ax) / 20.0, v = (y - ay) / 10.6;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        const b = BAYER[y & 3][x & 3] / 16;
        if (r > 0.80) {
          workBuf[y * SIZE + x] = APPLE_PEEL[v < 0 ? 2 : u > 0.4 ? 0 : 1];
        } else if (r < 0.24 && (Math.abs(u) > 0.08 || Math.abs(v) > 0.08)) {
          workBuf[y * SIZE + x] = SEED;
        } else {
          // Subtle radial translucent apple flesh veins
          const vein = Math.sin(Math.atan2(v, u) * 10.0) * 0.05;
          workBuf[y * SIZE + x] = rampPick(APPLE_FLESH, 0.76 - r * 0.25 - v * 0.18 + vein, b);
        }
      }
    }

    // 3. Glowing meniscus highlight line & spice bubbles along front liquid rim
    for (let x = CX - MHW + 6; x <= CX + MHW - 6; x++) {
      const u = (x - CX) / (MHW - 4);
      const my = Math.round(MTOP + 6 + Math.sqrt(Math.max(0, 1 - u * u)) * 10.2);
      const col = Math.sin(u * 5.2 + ph) > 0.35 ? CIDER[9] : CIDER[7];
      workBuf[my * SIZE + x] = col;
      workBuf[(my + 1) * SIZE + x] = CIDER[6];
    }
    for (const [bx, by, r] of [[CX + 11, MTOP + 10 + bob * 0.6, 2.5], [CX + 17, MTOP + 13, 1.8]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= r * r) pset(bx + dx, by + dy, dy < 0 ? CIDER[9] : CIDER[7]);
        }
      }
    }

    // 4. Crisp vertical glass specular reflection bars over liquid
    for (let y = MTOP + 18; y <= MBOT - 16; y++) {
      workBuf[y * SIZE + (CX - MHW + 8)] = GLASS[6];
      workBuf[y * SIZE + (CX - MHW + 9)] = GLASS[6];
      if ((y & 1) === 0) workBuf[y * SIZE + (CX - MHW + 12)] = GLASS[5];
    }

    // 5. Three fragrant curling ivory-white steam ribbons drifting overhead
    for (let k = 0; k < 3; k++) {
      const baseX = CX - 20 + k * 16;
      const p0 = ((t / 48) + k * 0.33) % 1;
      for (let s = 0; s < 30; s++) {
        const life = (p0 + s * 0.024) % 1;
        if (life > 0.88) continue;
        const sy = Math.round(MTOP - 4 - life * 45);
        if (sy < 12) continue;
        const sx = Math.round(baseX + Math.sin(life * Math.PI * 3 + k + ph) * 5.8);
        const col = life < 0.48 ? STEAM[2] : life < 0.72 ? STEAM[1] : STEAM[0];
        pset(sx, sy, col);
        pset(sx + 1, sy, col);
        if (life > 0.12 && life < 0.68) pset(sx + 2, sy, STEAM[0]);
      }
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return cinnamon_apple_cider_hi;
}
]);
