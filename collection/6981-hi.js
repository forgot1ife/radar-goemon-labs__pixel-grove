window.pixelBatch("6981-hi",[
function(){
const marbles_shooting_ring_hi = (() => {
  // 地面の円陣ビー玉はじき　12fps・40コマ
  const N = 164;
  const P = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const groundBuf = new Uint32Array(N * N);
  const groundOcc = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.4) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // Warm sunlit playground sand mound ramp (9 stops)
  const SAND = [
    hex("#3f2618"), hex("#5e3920"), hex("#7e512c"), hex("#9e6c3d"),
    hex("#be8951"), hex("#d8a66b"), hex("#ebc089"), hex("#f5d7ab"),
    hex("#fff0d4")
  ];
  const CHALK = [hex("#c9b08e"), hex("#e6d8c3"), hex("#f6efe4"), hex("#ffffff")];
  const SHADOW_SAND = hex("#6c4526");
  const OUT_D = hex("#261510"), OUT_M = hex("#472a18");

  // Translucent glass marble ramps with bright inner cat's-eye core & crisp white glint
  const M_BLUE = [hex("#0b1a45"), hex("#12317a"), hex("#1c52b8"), hex("#2e7de8"), hex("#5cb0ff"), hex("#9ed8ff"), hex("#eef9ff")];
  const M_RED = [hex("#450c1d"), hex("#78172b"), hex("#b5283a"), hex("#e54a52"), hex("#ff7f7a"), hex("#ffbfae"), hex("#fff4f0")];
  const M_GOLD = [hex("#4a260a"), hex("#7a4412"), hex("#b36d19"), hex("#e39d24"), hex("#ffcc47"), hex("#ffe88a"), hex("#fffbe0")];
  const M_GREEN = [hex("#0c3322"), hex("#155936"), hex("#22874c"), hex("#38b865"), hex("#6ce387"), hex("#aff5b5"), hex("#edfff0")];
  const M_VIOLET = [hex("#241145"), hex("#411e75"), hex("#6532ab"), hex("#8e52d9"), hex("#b882f5"), hex("#dcbaff"), hex("#f8f0ff")];
  const M_CORAL = [hex("#4a1816"), hex("#802d20"), hex("#bd4d30"), hex("#e87546"), hex("#ff9e68"), hex("#ffcba3"), hex("#fff4eb")];

  // Precompute tilted oval sandy ring ground patch with rich gravel & chalk circle
  const gcx = 82, gcy = 86, grx = 64, gry = 44, thick = 11;
  for (let y = 38; y <= 146; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = (x - gcx) / grx;
      const dyTop = (y - gcy) / gry;
      const dyBot = (y - (gcy + thick)) / gry;
      const inTop = dx * dx + dyTop * dyTop <= 1.0;
      const inSide = Math.abs(dx) <= 1.0 && y >= gcy && (y <= gcy + thick || dx * dx + dyBot * dyBot <= 1.0);
      if (!inTop && !inSide) continue;
      const idx = y * N + x;
      if (inTop) {
        const n1 = smoothNoise(x * 0.14, y * 0.14);
        const n2 = hash2(x, y);
        const peb = n2 > 0.965 ? 0.16 : n2 < 0.04 ? -0.18 : 0;
        const rimShade = (dx * dx + dyTop * dyTop) > 0.85 ? -0.14 : 0;
        const lum = clamp(0.64 - dx * 0.10 - dyTop * 0.16 + (n1 - 0.5) * 0.18 + peb + rimShade, 0.15, 0.94);
        groundBuf[idx] = pick(SAND, lum, x, y, 0.45);
        // Chalk circle drawn on sand with organic powdery grain breakups
        const ringR = Math.hypot((x - gcx) / 42, (y - (gcy - 3)) / 27);
        const chalkNoise = smoothNoise(x * 0.35, y * 0.35);
        if (Math.abs(ringR - 1.0) < 0.068 && chalkNoise > 0.24) {
          const cLum = clamp(0.55 + (1 - Math.abs(ringR - 1.0) / 0.068) * 0.45 - (1 - chalkNoise) * 0.35, 0.1, 0.99);
          groundBuf[idx] = pick(CHALK, cLum, x, y, 0.35);
        }
        // Subtle recessed dusty groove just outside the chalk line
        if (ringR > 1.06 && ringR < 1.12 && n1 < 0.5) groundBuf[idx] = SAND[3];
      } else {
        const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
        const strata = Math.sin(y * 0.75 + Math.sin(x * 0.12) * 1.6) * 0.08;
        const n2 = (hash2(x, y) - 0.5) * 0.10;
        const lum = clamp(0.18 + cyl * 0.28 - dx * 0.18 - (y - gcy) / thick * 0.16 + strata + n2, 0.02, 0.72);
        groundBuf[idx] = pick(SAND, lum, x, y, 0.42);
      }
      groundOcc[idx] = 1;
    }
  }

  // Draw a crisp glossy translucent glass marble with internal cat's-eye ribbon & cast shadow
  function drawMarble(cx, cy, r, ramp, spin) {
    // Contact shadow offset toward bottom-right
    for (let y = Math.floor(cy + r * 0.35); y <= Math.ceil(cy + r + 3); y++) {
      for (let x = Math.floor(cx - r * 0.6); x <= Math.ceil(cx + r * 1.25); x++) {
        if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) continue;
        const sx = (x - (cx + r * 0.28)) / (r * 0.95);
        const sy = (y - (cy + r * 0.72)) / (r * 0.45);
        if (sx * sx + sy * sy <= 1.0 && groundOcc[y * N + x]) {
          layer[y * N + x] = SHADOW_SAND;
        }
      }
    }
    // Sphere shading with refracted internal caustic glow & swirling cat's-eye vane
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) continue;
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(1 - d2);
        // Glass rim border darkens slightly then glows bottom-right via internal refraction!
        const lit = 0.14 + 0.56 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
        const caustic = Math.exp(-Math.pow((u - 0.30) * 2.2, 2) - Math.pow((v - 0.36) * 2.6, 2)) * 0.52;
        const swirl = Math.sin((u * Math.cos(spin) + v * Math.sin(spin)) * 4.8 + z * 2.2);
        const vane = d2 < 0.60 && Math.abs(swirl) < 0.28 ? 0.28 : 0;
        const rimDark = d2 > 0.80 ? -0.24 : 0;
        const lum = clamp(lit + caustic + vane + rimDark, 0.04, 0.97);
        const idx = y * N + x;
        if (d2 > 0.86) layer[idx] = ramp[0];
        else layer[idx] = pick(ramp, lum, x, y, 0.3);
        occ[idx] = 1;
      }
    }
    // Crisp white specular sky reflection at upper-left
    const hx = Math.round(cx - r * 0.34), hy = Math.round(cy - r * 0.36);
    layer[hy * N + hx] = ramp[6];
    if (r >= 8) {
      layer[hy * N + hx + 1] = ramp[6];
      layer[(hy + 1) * N + hx] = ramp[6];
      layer[(hy - 1) * N + hx + 1] = ramp[5];
    }
    if (r >= 10) {
      layer[(hy + 2) * N + hx + 2] = ramp[6];
      layer[Math.round(cy + r * 0.42) * N + Math.round(cx + r * 0.36)] = ramp[5];
    }
  }

  // Colored marbles resting in the chalk ring
  const targets = [
    { x0: 71, y0: 74, dx: -16, dy: -9, r: 8.5, ramp: M_RED },
    { x0: 88, y0: 70, dx: 7, dy: -11, r: 8.2, ramp: M_GOLD },
    { x0: 101, y0: 80, dx: 15, dy: -2, r: 8.4, ramp: M_GREEN },
    { x0: 78, y0: 86, dx: -9, dy: 4, r: 8.6, ramp: M_CORAL },
    { x0: 93, y0: 91, dx: 12, dy: 10, r: 8.2, ramp: M_VIOLET }
  ];

  function drawBurst(cx, cy, size, col) {
    if (size < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const s = Math.round(size);
    for (let i = -s; i <= s; i++) {
      if (cx + i > 4 && cx + i < N - 5) { layer[cy * N + cx + i] = col; occ[cy * N + cx + i] = 1; }
      if (cy + i > 4 && cy + i < N - 5) { layer[(cy + i) * N + cx] = col; occ[(cy + i) * N + cx] = 1; }
    }
  }

  function renderFrame(t) {
    layer.set(groundBuf);
    occ.fill(0);

    // Phase: 0..14 blue shooter rolls in, 14..18 crisp impact & scatter, 18..32 settle, 32..40 return/loop
    let shootT = 0, scatter = 0;
    if (t < 14) {
      shootT = t / 14;
      shootT = shootT * shootT * (3 - 2 * shootT);
    } else if (t < 24) {
      shootT = 1.0 - (t - 14) * 0.01;
      scatter = Math.sin(((t - 14) / 10) * Math.PI * 0.5);
    } else if (t < 33) {
      shootT = 0.9 - ((t - 24) / 9) * 0.45;
      scatter = 1.0 - ((t - 24) / 9);
    } else {
      shootT = 0.45 * (1 - (t - 33) / 7);
      scatter = 0;
    }

    const shooterX = 48 + shootT * 26;
    const shooterY = 114 - shootT * 26;
    const spin = t * 0.42;

    // Sort all marbles back-to-front by Y for natural overlap
    const drawList = targets.map((m, idx) => {
      const bounce = t >= 14 && t < 24 ? Math.sin(((t - 14) / 10) * Math.PI) * (idx % 2 ? 3.5 : 2.2) : 0;
      return {
        x: m.x0 + m.dx * scatter,
        y: m.y0 + m.dy * scatter - bounce,
        r: m.r,
        ramp: m.ramp,
        spin: scatter * 2.4 + idx * 1.1
      };
    });
    drawList.push({ x: shooterX, y: shooterY, r: 10.6, ramp: M_BLUE, spin });
    drawList.sort((a, b) => a.y - b.y);

    // Subtle puff dust specks near impact moment
    if (t >= 14 && t <= 22) {
      const p = (t - 14) / 8;
      for (let k = 0; k < 5; k++) {
        const ang = k * 1.25 + 0.3;
        const px = Math.round(74 + Math.cos(ang) * (8 + p * 18));
        const py = Math.round(88 + Math.sin(ang) * (5 + p * 11));
        if (px > 6 && px < N - 6 && py > 6 && py < N - 6) {
          layer[py * N + px] = CHALK[3];
          layer[py * N + px + 1] = CHALK[2];
        }
      }
      if (t <= 17) drawBurst(75, 86, (1 - (t - 14) / 3.5) * 9, M_GOLD[6]);
    }

    for (const m of drawList) {
      drawMarble(m.x, m.y, m.r, m.ramp, m.spin);
    }

    // Apply selective crisp dark outline around ground mound
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (groundOcc[i] || occ[i]) {
          out[i] = layer[i];
        } else if (groundOcc[i - 1] || groundOcc[i + 1] || groundOcc[i - N] || groundOcc[i + N]) {
          out[i] = y > 92 ? OUT_D : OUT_M;
        }
      }
    }
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!out[i] && y > 106 && groundOcc[i - N] && !groundOcc[i + N]) out[i] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % P) + P) % P);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marbles_shooting_ring_hi;
},
function(){
const raindrop_water_mochi_hi = (() => {
  // 透き通る雫型の水信玄餅　12fps・45コマ
  const N = 164;
  const P = 45;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const leafBuf = new Uint32Array(N * N);
  const leafOcc = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const allOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.35) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // Deep cool-jade bamboo leaf ramp (9 stops)
  const LEAF = [
    hex("#0b241d"), hex("#11362b"), hex("#184a3c"), hex("#20614f"),
    hex("#2d7a64"), hex("#3e947a"), hex("#57ad92"), hex("#7ec4ad"),
    hex("#aedbd0")
  ];
  // Crystal clear water mochi optical refraction ramp (10 stops: deep teal -> aquamarine -> pure crystal white)
  const WATER = [
    hex("#164754"), hex("#226878"), hex("#348c9c"), hex("#4eb0bf"),
    hex("#72ccd8"), hex("#9ae0e8"), hex("#bcecf2"), hex("#d8f6fa"),
    hex("#edfbff"), hex("#ffffff")
  ];
  // Roasted golden kinako soybean powder mound ramp (8 stops)
  const KINAKO = [
    hex("#4f2d14"), hex("#70441f"), hex("#94602e"), hex("#b57e42"),
    hex("#d19c5c"), hex("#e6b87c"), hex("#f5d49e"), hex("#ffebc4")
  ];
  // Glossy dark amber kuromitsu brown sugar syrup puddle ramp (7 stops)
  const SYRUP = [
    hex("#1a0c0a"), hex("#2e150e"), hex("#4a2212"), hex("#6e3315"),
    hex("#994a19"), hex("#c76e2a"), hex("#ffe8c2")
  ];
  const OUT_D = hex("#0a1c17"), OUT_M = hex("#183b32");

  // Precompute broad lush bamboo leaf with crisp parallel longitudinal veins
  function getLeafLum(x, y) {
    const cx = 82, cy = 104;
    const dx = x - cx, dy = y - cy;
    // Gently tilted curved bamboo boat leaf sweeping left-bottom to right-top slightly
    const rx = dx * 0.99 - dy * 0.14;
    const ry = dx * 0.14 + dy * 0.99;
    const normX = rx / 66;
    const normY = ry / 32;
    const taper = Math.max(0.08, 1 - normX * normX * 0.85);
    const edge = Math.abs(normY) / taper;
    if (edge > 1.0 || Math.abs(normX) > 1.0) return -1;
    // Crisp curved central midrib + parallel side veins
    const curve = normX * normX * 4;
    const veinDist = Math.abs(ry - curve);
    const midrib = veinDist < 1.8 ? 0.22 : veinDist < 3.2 ? -0.10 : 0;
    const sideVein = Math.sin((ry - curve) * 0.95) * 0.08;
    const fold = -Math.abs(ry - curve) * 0.008;
    const rimLight = edge > 0.84 && normY < 0 ? 0.16 : 0;
    const grad = 0.44 - normX * 0.14 - normY * 0.16;
    return clamp(grad + midrib + sideVein + fold + rimLight, 0.04, 0.94);
  }

  for (let y = 62; y <= 146; y++) {
    for (let x = 12; x <= 152; x++) {
      const lum = getLeafLum(x, y);
      if (lum < 0) continue;
      const idx = y * N + x;
      leafBuf[idx] = pick(LEAF, lum, x, y, 0.42);
      leafOcc[idx] = 1;
    }
  }

  // Kinako roasted powder mound tucked on left of the bamboo leaf
  function drawKinako() {
    const cx = 42, cy = 109;
    for (let y = 90; y <= 122; y++) {
      for (let x = 22; x <= 62; x++) {
        const dx = (x - cx) / 18;
        const dy = (y - cy) / 14;
        // Soft conical mound silhouette
        const moundTop = 109 - Math.max(0, 1 - Math.abs(dx) * 1.15) * 17;
        const botOk = dx * dx + Math.pow((y - 110) / 8.5, 2) <= 1.0;
        if (!(y >= moundTop && y <= 112) && !botOk) continue;
        if (y < moundTop) continue;
        const g = (hash2(x, y) - 0.5) * 0.18;
        const slope = -dx * 0.30 - (y - moundTop) * 0.02;
        const lum = clamp(0.62 + slope + g, 0.08, 0.98);
        const idx = y * N + x;
        layer[idx] = pick(KINAKO, lum, x, y, 0.55);
        allOcc[idx] = 1;
      }
    }
    // Stray dusty powder specks around the mound
    for (let k = 0; k < 14; k++) {
      const sx = 25 + Math.floor(hash2(k, 11) * 36);
      const sy = 107 + Math.floor(hash2(k, 23) * 12);
      if (leafOcc[sy * N + sx]) layer[sy * N + sx] = k % 2 ? KINAKO[5] : KINAKO[4];
    }
  }

  // Glossy dark brown kuromitsu syrup puddle pooling on right side of the leaf
  function drawSyrup(t) {
    const cx = 123, cy = 104;
    const wob = Math.sin((t / P) * Math.PI * 2) * 0.8;
    for (let y = 92; y <= 118; y++) {
      for (let x = 104; x <= 142; x++) {
        const dx = (x - cx) / 16.5;
        const dy = (y - cy) / 9.2;
        const lump = Math.sin(x * 0.3 + 0.5) * 0.12 + Math.cos(y * 0.4) * 0.08;
        const d = dx * dx + dy * dy + lump;
        if (d > 1.0) continue;
        const idx = y * N + x;
        if (d > 0.84) {
          layer[idx] = SYRUP[0];
        } else {
          const lum = clamp(0.32 - dx * 0.25 - dy * 0.30 + (d < 0.25 ? 0.16 : 0), 0.04, 0.85);
          layer[idx] = pick(SYRUP, lum, x, y, 0.28);
        }
        allOcc[idx] = 1;
      }
    }
    // Crisp glossy wet highlight arcs on syrup pool
    const hx = Math.round(117 + wob), hy = 100;
    layer[hy * N + hx] = SYRUP[6];
    layer[hy * N + hx + 1] = SYRUP[6];
    layer[(hy + 1) * N + hx - 1] = SYRUP[6];
    layer[107 * N + 131] = SYRUP[5];
    layer[107 * N + 132] = SYRUP[5];
  }

  // Crystal-clear jiggling water drop mochi dome using crisp opaque optical refraction!
  function drawWaterDome(t) {
    const ph = (t / P) * Math.PI * 2;
    const jigX = Math.sin(ph) * 2.2 + Math.sin(ph * 2 + 0.5) * 1.1;
    const jigY = Math.cos(ph * 2) * 1.8;
    const cx = 82, baseY = 107;
    const rx = 38 + jigX, ry = 43 - jigY;

    // Soft dark-teal cast shadow & luminous aqua caustic focus beneath the crystal dome
    for (let y = 98; y <= 122; y++) {
      for (let x = 44; x <= 126; x++) {
        const dx = (x - (cx + 4)) / 36;
        const dy = (y - 109) / 11;
        const d = dx * dx + dy * dy;
        if (d > 1.0 || !leafOcc[y * N + x]) continue;
        const idx = y * N + x;
        if (d < 0.36 && x > 80) layer[idx] = WATER[5]; // glowing refracted focal caustic patch!
        else if (d < 0.82) layer[idx] = LEAF[1];
      }
    }

    // Dome volume: plump raindrop flattened smoothly along bottom seat
    for (let y = Math.floor(baseY - ry * 1.75); y <= baseY + 6; y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) continue;
        const sy = y - (baseY - ry * 0.72);
        const u = (x - cx) / rx;
        const v = sy / ry;
        // Subtle tear-drop wobble shifting horizontally with height
        const heightF = clamp((baseY - y) / (ry * 1.5), 0, 1);
        const uShift = u - (jigX * 0.015) * heightF;
        // Slightly fuller cheeks near bottom for authentic plump mochi cushion
        const bulge = 1 + 0.14 * Math.exp(-Math.pow((v - 0.35) * 2.2, 2));
        const r2 = (uShift / bulge) * (uShift / bulge) + (v > 0.65 ? Math.pow((v - 0.65) * 1.55, 2) + 0.42 : v * v);
        if (r2 > 1.0 || v > 0.84) continue;
        const z = Math.sqrt(Math.max(0, 1 - r2));
        const idx = y * N + x;

        // Refracted bamboo leaf background visible magnfied inside lower half of crystal dome!
        const refX = Math.round(x - uShift * 14 * (1 - z));
        const refY = Math.round(y + 18 - v * 12);
        const refLeaf = refY > 60 && refY < 146 && refX > 10 && refX < 154 ? getLeafLum(refX, refY) : -1;

        let lum = 0.56 + z * 0.14;
        if (r2 > 0.82) {
          // Crisp refractive Fresnel glass meniscus outline
          lum = uShift < 0 && v < 0 ? 0.90 : 0.12 + (v > 0.4 ? 0.35 : 0);
        } else if (v > 0.25 && refLeaf >= 0) {
          // Shifted magnified teal leaf veins gleaming inside bottom dome
          lum = 0.26 + refLeaf * 0.48;
          // Bright aqua bounce caustic crescent just above bottom edge
          const arcB = Math.abs(Math.hypot(uShift * 0.92, v - 0.18) - 0.62);
          if (arcB < 0.12 && v > 0.25) lum = clamp(lum + (0.12 - arcB) * 3.8, 0, 0.96);
        } else {
          // Airy upper crystal lens dome reflecting cool sky-cyan tint
          lum = 0.64 + (1 - z) * 0.24 - uShift * 0.14 - v * 0.14;
        }
        // Dark horizontal internal meniscus refraction line like pure spring water
        if (Math.abs(v - 0.22 - uShift * uShift * 0.18) < 0.045) lum -= 0.28;
        // Soft curved sky light reflection on upper-left lens face
        const winDist = Math.hypot((uShift + 0.36) * 1.4, (v + 0.32) * 1.1);
        if (winDist < 0.28) lum = 0.98;
        else if (winDist < 0.38 && uShift < -0.1) lum = 0.88;
        // Secondary crisp crescent highlight at lower-right rim bounce
        const rimBounce = Math.abs(Math.hypot(uShift - 0.15, v - 0.15) - 0.68);
        if (rimBounce < 0.08 && uShift > 0.15 && v > 0.1) lum = 0.94;
        // Tiny pinpoint spark near top crown
        if (Math.abs(x - (cx + 12)) <= 1 && Math.abs(y - (baseY - ry * 1.32)) <= 1) lum = 1.0;

        layer[idx] = pick(WATER, clamp(lum, 0.02, 0.99), x, y, 0.28);
        allOcc[idx] = 1;
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      if (cx + i > 3 && cx + i < N - 4) { layer[cy * N + cx + i] = WATER[9]; allOcc[cy * N + cx + i] = 1; }
      if (cy + i > 3 && cy + i < N - 4) { layer[(cy + i) * N + cx] = WATER[9]; allOcc[(cy + i) * N + cx] = 1; }
    }
  }

  function renderFrame(t) {
    layer.set(leafBuf);
    allOcc.set(leafOcc);
    drawKinako();
    drawSyrup(t);
    drawWaterDome(t);

    // Dewy twinkling sparkle stars drifting near upper dome curve
    if (t >= 8 && t <= 22) sparkle(62, 50, (1 - Math.abs(t - 15) / 7.2) * 7.5);
    if (t >= 26 && t <= 40) sparkle(108, 60, (1 - Math.abs(t - 33) / 7.2) * 6.0);

    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (allOcc[i]) out[i] = layer[i];
        else if (allOcc[i - 1] || allOcc[i + 1] || allOcc[i - N] || allOcc[i + N]) {
          out[i] = y > 96 ? OUT_D : OUT_M;
        }
      }
    }
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!out[i] && y > 106 && allOcc[i - N] && !allOcc[i + N]) out[i] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % P) + P) % P);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raindrop_water_mochi_hi;
},
function(){
const caption_language_bubble_hi = (() => {
  // 多言語切替を示す二重吹き出しUI　12fps・44コマ（文字なし）
  const N = 164;
  const P = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.35) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // Glossy crisp UI ramps (zero text/letters!)
  const BLUE = [
    hex("#0b1d47"), hex("#123175"), hex("#194aa8"), hex("#2468d6"),
    hex("#3888f5"), hex("#5ca8ff"), hex("#8ac6ff"), hex("#bce0ff"),
    hex("#eaf5ff")
  ];
  const TEAL = [
    hex("#092d27"), hex("#104d40"), hex("#187059"), hex("#229674"),
    hex("#33ba8e"), hex("#54d9aa"), hex("#82edb8"), hex("#b8f7d9"),
    hex("#e8fff3")
  ];
  const GOLD = [
    hex("#59320a"), hex("#9c5b11"), hex("#db8d1a"), hex("#ffbf30"),
    hex("#ffe166"), hex("#fff7bd"), hex("#ffffff")
  ];
  const WHITE = hex("#f7fbff");
  const SHADOW_DOT_B = hex("#1b4f9e");
  const SHADOW_DOT_G = hex("#1a7558");
  const OUT_B = hex("#0a1633"), OUT_G = hex("#0a261f"), OUT_GOLD = hex("#452708");

  // Rounded-rect SDF with integrated speech tail triangle
  function drawBubble(cx, cy, hw, hh, rad, tailDir, ramp, outCol, isBlue, scaleX, scaleY) {
    const tmp = new Uint8Array(N * N);
    const minX = Math.max(6, Math.floor(cx - hw * scaleX - 18));
    const maxX = Math.min(N - 7, Math.ceil(cx + hw * scaleX + 18));
    const minY = Math.max(6, Math.floor(cy - hh * scaleY - 12));
    const maxY = Math.min(N - 7, Math.ceil(cy + hh * scaleY + 26));
    const shw = hw * scaleX, shh = hh * scaleY, sr = rad * scaleX;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const qx = Math.abs(dx) - (shw - sr);
        const qy = Math.abs(dy) - (shh - sr);
        const dist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - sr;
        let inside = dist <= 0;
        // Curved speech tail on bottom-left (blue) or bottom-right (green)
        if (!inside && dy > shh - 8 && dy < shh + 18) {
          const td = (dy - (shh - 6)) / 24;
          const tipX = tailDir * (shw * 0.62 + td * 4);
          const span = (1 - td) * 14;
          const center = tailDir * (shw * 0.42) * (1 - td) + tipX * td;
          if (Math.abs(dx - center) <= span * 0.65) inside = true;
        }
        if (!inside) continue;

        const ny = dy / shh, nx = dx / shw;
        // Crisp 3D glassy button shading: top bevel highlight, deep glossy underside cushion
        const topRim = dist > -3.5 && ny < -0.25 ? 0.24 : 0;
        const botRim = dist > -5.5 && ny > 0.45 ? -0.26 : 0;
        const specBand = ny > -0.78 && ny < -0.44 && Math.abs(nx) < 0.72 ? 0.14 : 0;
        const lum = clamp(0.62 - ny * 0.30 - nx * 0.12 + topRim + botRim + specBand, 0.06, 0.96);
        const idx = y * N + x;
        layer[idx] = pick(ramp, lum, x, y, 0.3);
        tmp[idx] = 1;
        occ[idx] = 1;
      }
    }

    // Crisp individual colored outline around each bubble so overlap pops unmistakably!
    for (let y = minY - 2; y <= maxY + 2; y++) {
      for (let x = minX - 2; x <= maxX + 2; x++) {
        if (x < 3 || x >= N - 3 || y < 3 || y >= N - 3) continue;
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          layer[i] = outCol;
          occ[i] = 1;
        }
      }
    }
    // Reinforced 2px bottom shadow edge on each bubble
    for (let y = minY; y <= maxY + 3; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (!tmp[i] && layer[i] !== outCol && y > cy && tmp[i - N]) {
          layer[i] = outCol;
          occ[i] = 1;
        }
      }
    }

    // Pure abstract rounded dots/bars (ZERO letters/text!) representing caption speech rhythm
    if (isBlue) {
      // Three plump glowing abstract dots
      for (const ox of [-16, 0, 16]) {
        const dcx = cx + ox * scaleX, dcy = cy + 1;
        for (let y = Math.floor(dcy - 6); y <= Math.ceil(dcy + 6); y++) {
          for (let x = Math.floor(dcx - 6); x <= Math.ceil(dcx + 6); x++) {
            const d2 = Math.pow(x - dcx, 2) + Math.pow(y - dcy, 2);
            if (d2 <= 28) layer[y * N + x] = WHITE;
            else if (d2 <= 40 && y >= dcy) layer[y * N + x] = SHADOW_DOT_B;
          }
        }
      }
    } else {
      // Two clean abstract rounded capsule bars (no characters!)
      const bars = [[-16, -7, 26], [-16, 7, 16]];
      for (const [bx, by, len] of bars) {
        for (let y = Math.floor(cy + by - 4); y <= Math.ceil(cy + by + 4); y++) {
          for (let x = Math.floor(cx + bx - 3); x <= Math.ceil(cx + bx + len + 3); x++) {
            const qx = clamp(x, cx + bx, cx + bx + len);
            const d2 = Math.pow(x - qx, 2) + Math.pow(y - (cy + by), 2);
            if (d2 <= 13) layer[y * N + x] = WHITE;
            else if (d2 <= 22 && y > cy + by) layer[y * N + x] = SHADOW_DOT_G;
          }
        }
      }
    }
  }

  // Smooth luminous curved arrow arc flying left-to-right between the two bubbles
  function drawSwitchArrow(prog) {
    // Arc sweeps gracefully from above blue bubble across to emerald bubble
    const ax = 48 + prog * 68;
    const ay = 36 - Math.sin(prog * Math.PI) * 14;
    // Glowing comet tail dots behind the arrowhead
    for (let k = 1; k <= 10; k++) {
      const tp = prog - k * 0.045;
      if (tp < 0 || tp > 1) continue;
      const tx = Math.round(48 + tp * 68);
      const ty = Math.round(36 - Math.sin(tp * Math.PI) * 14);
      const rad = k < 4 ? 3 : k < 7 ? 2 : 1;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (dx * dx + dy * dy <= rad * rad && tx + dx > 5 && tx + dx < N - 6 && ty + dy > 5 && ty + dy < N - 6) {
            const col = k < 3 ? GOLD[6] : k < 6 ? GOLD[4] : GOLD[3];
            layer[(ty + dy) * N + (tx + dx)] = col;
            occ[(ty + dy) * N + (tx + dx)] = 1;
          }
        }
      }
    }
    // Crisp solid outlined golden chevron arrowhead pointing right
    const tmp = new Uint8Array(N * N);
    const ix = Math.round(ax), iy = Math.round(ay);
    const slope = Math.cos(prog * Math.PI) * 0.35;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -12; dx <= 10; dx++) {
        const px = ix + dx, py = iy + dy;
        if (px < 5 || px >= N - 5 || py < 5 || py >= N - 5) continue;
        // Rotate slight tangent along arc
        const rx = dx - dy * slope;
        const ry = dy + dx * slope;
        const inHead = rx >= -4 && rx <= 9 && Math.abs(ry) <= (9 - rx) * 0.72;
        const inShaft = rx >= -11 && rx <= -3 && Math.abs(ry) <= 3.2;
        if (inHead || inShaft) {
          const lum = clamp(0.75 - ry * 0.08 + rx * 0.02, 0.3, 0.99);
          layer[py * N + px] = pick(GOLD, lum, px, py, 0.25);
          tmp[py * N + px] = 1;
          occ[py * N + px] = 1;
        }
      }
    }
    // Dark outline around arrow head
    for (let y = Math.max(4, iy - 13); y <= Math.min(N - 5, iy + 13); y++) {
      for (let x = Math.max(4, ix - 14); x <= Math.min(N - 5, ix + 13); x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          layer[i] = OUT_GOLD;
          occ[i] = 1;
        }
      }
    }
  }

  function renderFrame(t) {
    layer.fill(0);
    occ.fill(0);
    const ph = (t / P) * Math.PI * 2;
    // Bubbles pop & bounce alternately with playful squash-stretch
    const popB = Math.max(0, Math.sin(ph));
    const popG = Math.max(0, Math.sin(ph + Math.PI));

    const bx = 56, by = 92 - popB * 8;
    const gx = 108, gy = 74 - popG * 8;
    const bSX = 1 + popB * 0.04, bSY = 1 - popB * 0.02 + popB * 0.04;
    const gSX = 1 + popG * 0.04, gSY = 1 - popG * 0.02 + popG * 0.04;

    // Subtle soft overlap drop shadow under front bubble when overlapping
    if (popB >= popG) {
      drawBubble(gx, gy, 36, 27, 13, 1, TEAL, OUT_G, false, gSX, gSY);
      drawBubble(bx, by, 37, 28, 13, -1, BLUE, OUT_B, true, bSX, bSY);
    } else {
      drawBubble(bx, by, 37, 28, 13, -1, BLUE, OUT_B, true, bSX, bSY);
      drawBubble(gx, gy, 36, 27, 13, 1, TEAL, OUT_G, false, gSX, gSY);
    }

    // Smooth traveling arrow swooping left -> right continuously
    const arrowProg = (t / P);
    drawSwitchArrow(arrowProg);

    out.set(layer);
  }

  return function(frame = 0) {
    renderFrame(((frame % P) + P) % P);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return caption_language_bubble_hi;
},
function(){
const curved_wooden_screen_hi = (() => {
  // 波打つ木格子の曲面板仕切り　12fps・43コマ
  const N = 164;
  const P = 43;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const slatIdBuf = new Int16Array(N * N);
  const normBuf = new Float32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // 11-stop warm honey oak / pale ash wood ramp
  const WOOD = [
    hex("#24140d"), hex("#382013"), hex("#52301b"), hex("#6e4324"),
    hex("#8c5830"), hex("#ab7140"), hex("#c78b52"), hex("#dca66b"),
    hex("#ecc18a"), hex("#f6dbb0"), hex("#fff2d6")
  ];
  const OUT_D = hex("#1b0f0a"), OUT_M = hex("#361f13");

  function pick(t, x, y, d = 0.34) {
    return WOOD[clamp(Math.floor(t * (WOOD.length - 1) + (bayer(x, y) - 0.5) * d), 0, WOOD.length - 1)];
  }

  // S-curve architectural parametric path (u: 0 left -> 1 right)
  const NUM_SLATS = 26;
  function curveAt(u) {
    const x = 22 + u * 120;
    // Graceful S-wave undulating in depth (z) shifting vertical projection & perspective height
    const z = Math.sin(u * Math.PI * 2.0 + 0.55); // +1 forward/lower, -1 receding/higher
    const yBot = 129 + z * 11;
    const yTop = 36 + z * 11;
    // Tangent slope for directional normal lighting across the wave!
    const dz = Math.cos(u * Math.PI * 2.0 + 0.55) * Math.PI * 2.0;
    return { x, z, yTop, yBot, nx: -dz * 0.16 };
  }

  // Precompute static screen geometry with back-to-front depth sorting & crisp wood grain
  const slats = [];
  for (let i = 0; i < NUM_SLATS; i++) {
    const u = i / (NUM_SLATS - 1);
    slats.push({ i, u, ...curveAt(u) });
  }
  // Draw receding slats first so front-curved slats overlap naturally with shadows!
  slats.sort((a, b) => a.z - b.z);

  // Subtle recessed dark gap backdrop behind slats along curve ribbon
  for (const s of slats) {
    const x0 = Math.round(s.x);
    for (let y = Math.round(s.yTop + 2); y <= Math.round(s.yBot - 2); y++) {
      for (let dx = -2; dx <= 2; dx++) {
        const px = x0 + dx;
        if (px < 18 || px > 146) continue;
        const idx = y * N + px;
        if (!occ[idx]) {
          baseBuf[idx] = WOOD[1];
          slatIdBuf[idx] = -2;
          occ[idx] = 1;
        }
      }
    }
  }

  // Short tapered wooden support feet under both ends and midpoint curve
  const footU = [0.06, 0.50, 0.94];
  for (const fu of footU) {
    const fc = curveAt(fu);
    for (let y = Math.round(fc.yBot - 2); y <= Math.round(fc.yBot + 8); y++) {
      const f = (y - (fc.yBot - 2)) / 10;
      const hw = 4.2 * (1 - f * 0.25);
      for (let x = Math.round(fc.x - hw); x <= Math.round(fc.x + hw); x++) {
        const idx = y * N + x;
        const lat = (x - fc.x) / hw;
        const lum = clamp(0.42 - lat * 0.22 - f * 0.16, 0.08, 0.78);
        baseBuf[idx] = pick(lum, x, y, 0.35);
        normBuf[idx] = 0.25;
        slatIdBuf[idx] = -3;
        occ[idx] = 1;
      }
    }
  }

  // Render every vertical chamfered wood slat with directional face lighting & vertical wood grain
  for (const s of slats) {
    const cx = s.x;
    const hw = 2.0 + s.z * 0.32;
    const minX = Math.floor(cx - hw), maxX = Math.ceil(cx + hw);
    for (let y = Math.round(s.yTop); y <= Math.round(s.yBot); y++) {
      const v = (y - s.yTop) / (s.yBot - s.yTop);
      const grain = Math.sin(y * 0.42 + s.i * 2.1 + Math.sin(y * 0.09) * 2.0) * 0.06;
      const speck = (hash2(s.i, y) - 0.5) * 0.05;
      // Top & bottom AO under contoured wooden rails
      const endAO = v < 0.08 ? (0.08 - v) * 2.0 : v > 0.92 ? (v - 0.92) * 2.2 : 0;
      const waveLight = clamp(0.54 + s.nx * 0.36 + s.z * 0.08, 0.22, 0.88);
      for (let x = minX; x <= maxX; x++) {
        if (x < 16 || x > 148) continue;
        const lat = (x - cx) / hw;
        const bevel = lat < -0.55 ? 0.16 : lat > 0.55 ? -0.24 : 0;
        const lum = clamp(waveLight + bevel + grain + speck - endAO - v * 0.08, 0.06, 0.94);
        const idx = y * N + x;
        baseBuf[idx] = pick(lum, x, y, 0.32);
        normBuf[idx] = clamp(0.2 + s.u * 0.8, 0, 1); // store u for smooth light wave sweep!
        slatIdBuf[idx] = s.i + 1;
        occ[idx] = 1;
      }
    }
  }

  // Smooth contoured upper & lower S-curve wooden rails binding the slats
  for (let pass = 0; pass < 2; pass++) {
    const isTop = pass === 0;
    for (let step = 0; step <= 260; step++) {
      const u = step / 260;
      const c = curveAt(u);
      const cy = isTop ? c.yTop : c.yBot;
      const thick = isTop ? 5.2 : 6.0;
      const waveL = clamp(0.62 + c.nx * 0.28 + (isTop ? 0.14 : -0.10), 0.2, 0.96);
      for (let dy = -Math.ceil(thick * 0.5); dy <= Math.ceil(thick * 0.5); dy++) {
        const y = Math.round(cy + dy);
        const x = Math.round(c.x);
        const railV = (dy + thick * 0.5) / thick;
        const grain = Math.sin(u * 40 + dy * 1.4) * 0.05;
        const lum = clamp(waveL + (isTop ? (1 - railV) * 0.20 : -railV * 0.22) + grain, 0.08, 0.98);
        const idx = y * N + x;
        baseBuf[idx] = pick(lum, x, y, 0.3);
        normBuf[idx] = clamp(0.2 + u * 0.8, 0, 1);
        slatIdBuf[idx] = -1;
        occ[idx] = 1;
      }
    }
  }

  // Precompute selective crisp dark outer silhouette
  const staticOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) staticOut[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticOut[i] = y > 98 ? OUT_D : OUT_M;
      }
    }
  }
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!staticOut[i] && y > 120 && occ[i - N] && !occ[i + N]) staticOut[i] = OUT_D;
    }
  }

  // Pre-build lookup table for brightening colors smoothly by ramp index
  const colorToIdx = new Map();
  WOOD.forEach((c, i) => colorToIdx.set(c, i));

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    out.set(staticOut);
    // Warm sunlit highlight band gliding continuously left-to-right across all 43 unique frames!
    const sweep = (t / P) * 1.15;
    for (let y = 22; y < 146; y++) {
      for (let x = 18; x < 146; x++) {
        const i = y * N + x;
        const sid = slatIdBuf[i];
        if (sid === 0 || sid === -2) continue;
        const uPos = normBuf[i];
        const rawD = Math.abs(uPos - sweep);
        const dist = Math.min(rawD, Math.abs(rawD - 1.15));
        if (dist > 0.14) continue;
        const boost = dist < 0.045 ? 2 : dist < 0.10 ? 1 : (bayer(x, y) > 0.45 ? 1 : 0);
        const curIdx = colorToIdx.get(staticOut[i]);
        if (curIdx !== undefined) {
          out[i] = WOOD[Math.min(WOOD.length - 1, curIdx + boost)];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curved_wooden_screen_hi;
},
function(){
const metal_book_daruma_pin_hi = (() => {
  // 厚みのある本を挟む大口クリップ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.34) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // Rich glossy painted crimson-red enamel steel ramp (10 stops)
  const RED = [
    hex("#300a19"), hex("#520e20"), hex("#781526"), hex("#a11e2b"),
    hex("#c72a30"), hex("#e33d3b"), hex("#f55d52"), hex("#ff8473"),
    hex("#ffb2a1"), hex("#ffe4dc")
  ];
  // Gleaming chrome-plated coil wire spring & barrel steel ramp (10 stops)
  const STEEL = [
    hex("#1c2230"), hex("#2c3448"), hex("#414c63"), hex("#5b6982"),
    hex("#7888a3"), hex("#98a9c2"), hex("#bac9de"), hex("#d8e3f0"),
    hex("#eef4fa"), hex("#ffffff")
  ];
  const OUT_D = hex("#1f0c18"), OUT_M = hex("#451624");

  function renderFrame(t) {
    layer.fill(0);
    occ.fill(0);
    const ph = (t / P) * Math.PI * 2;
    // Rhythmic crisp bite/snap opening & closing of the jaw
    let open = 0;
    if (t >= 10 && t < 18) open = Math.sin(((t - 10) / 8) * Math.PI * 0.5);
    else if (t >= 18 && t < 24) open = 1.0;
    else if (t >= 24 && t < 31) open = Math.pow(1 - (t - 24) / 7, 1.8);
    const jawDrop = open * 7.5;
    const gleam = (t / P);

    // 1. Rear rounded fan/daruma enameled handle plate with stamped hanging hole
    const hcx = 82, hcy = 56;
    for (let y = 20; y <= 84; y++) {
      for (let x = 44; x <= 120; x++) {
        // Fan / bell shape: rounded upper crown widening slightly toward hinge shoulders
        const f = clamp((y - 22) / 56, 0, 1);
        const rx = 28 + Math.sin(f * Math.PI * 0.72) * 14;
        const dx = (x - hcx) / rx;
        const dy = (y - hcy) / 34;
        const inCrown = y < 56 ? dx * dx + dy * dy <= 1.0 : Math.abs(dx) <= 1.0;
        if (!inCrown) continue;
        // Circular stamped punched hanging hole near top center!
        const hd = Math.hypot(x - hcx, y - 40);
        if (hd < 8.5) continue;
        const idx = y * N + x;
        // Raised embossed bevel rim around hole and outer plate perimeter
        const holeRim = hd < 11.2 ? (y < 40 ? -0.24 : 0.22) : 0;
        const edgeX = 1 - Math.abs(dx);
        const edgeBevel = edgeX < 0.14 ? (dx < 0 ? 0.18 : -0.24) : 0;
        const sweep = Math.exp(-Math.pow((f - gleam) * 4.5, 2)) * 0.22;
        const backAO = y > 68 ? -(y - 68) * 0.025 : 0;
        const lum = clamp(0.46 - dx * 0.16 - f * 0.18 + holeRim + edgeBevel + sweep + backAO, 0.04, 0.96);
        // Dark chrome rim lining inside hanging hole for metallic stamped thickness
        if (hd < 9.8 && y >= 40) layer[idx] = STEEL[5];
        else if (hd < 9.8 && y < 40) layer[idx] = RED[0];
        else layer[idx] = pick(RED, lum, x, y, 0.32);
        occ[idx] = 1;
      }
    }

    // 2. Central folded dark-red/steel hinge barrel + gleaming chrome coil spring loops
    const barrelY = 81;
    // Steel wire axle pins sticking slightly out left & right
    for (let y = 76; y <= 92; y++) {
      for (let x = 35; x <= 129; x++) {
        const dy = (y - (barrelY + 3)) / 8.5;
        if (Math.abs(dy) > 1.0) continue;
        const cyl = Math.sqrt(1 - dy * dy);
        const idx = y * N + x;
        // Coiled steel spring windings packed visibly across the barrel center!
        if (x >= 48 && x <= 116) {
          const coilPhase = (x - 48) / 5.2;
          const frac = coilPhase - Math.floor(coilPhase);
          const inGap = frac < 0.22;
          const sweep = Math.exp(-Math.pow(((x - 48) / 68 - gleam) * 5.0, 2)) * 0.38;
          if (inGap) {
            layer[idx] = STEEL[0];
          } else {
            const coilCyl = Math.sin(((frac - 0.22) / 0.78) * Math.PI);
            const lum = clamp(0.18 + cyl * 0.44 + coilCyl * 0.24 - dy * 0.18 + sweep, 0.04, 0.99);
            layer[idx] = pick(STEEL, lum, x, y, 0.25);
          }
          occ[idx] = 1;
        } else if (x >= 36 && x <= 128) {
          // Rolled hinge axle cap ends
          const lum = clamp(0.22 + cyl * 0.46 - dy * 0.24, 0.04, 0.92);
          layer[idx] = pick(STEEL, lum, x, y, 0.3);
          occ[idx] = 1;
        }
      }
    }

    // 3. Dark inner mouth shadow cavity revealed when front jaw opens slightly
    const mouthTop = 90;
    const mouthBot = Math.round(100 + jawDrop);
    for (let y = mouthTop; y <= mouthBot; y++) {
      for (let x = 44; x <= 120; x++) {
        const idx = y * N + x;
        layer[idx] = y < mouthTop + 3 ? STEEL[0] : RED[0];
        occ[idx] = 1;
      }
    }

    // 4. Lower rear stationary steel tooth lip (subtle silver glint inside open mouth)
    for (let y = Math.round(102 + jawDrop * 0.35); y <= Math.round(107 + jawDrop * 0.35); y++) {
      for (let x = 40; x <= 124; x++) {
        const tooth = ((x - 40) % 6) < 2 ? -0.18 : 0;
        const lum = clamp(0.45 + tooth + (y === Math.round(102 + jawDrop * 0.35) ? 0.25 : -0.15), 0.1, 0.92);
        layer[y * N + x] = pick(STEEL, lum, x, y, 0.25);
        occ[y * N + x] = 1;
      }
    }

    // 5. Front painted crimson clamping jaw angled forward with crisp chrome lower lip
    const jawTop = Math.round(92 + jawDrop * 0.4);
    const jawBot = Math.round(134 + jawDrop);
    for (let y = jawTop; y <= jawBot; y++) {
      const f = (y - jawTop) / Math.max(1, jawBot - jawTop);
      // Slight perspective trapezoid flaring wide near bottom clamping edge
      const hw = 43 + f * 12;
      for (let x = Math.round(hcx - hw); x <= Math.round(hcx + hw); x++) {
        const dx = (x - hcx) / hw;
        // Rounded lower outer jaw corners
        if (f > 0.85 && Math.abs(dx) > 1.0 - (f - 0.85) * 0.7) continue;
        const idx = y * N + x;
        const sweep = Math.exp(-Math.pow((dx * 0.5 + 0.5 - gleam) * 4.2, 2)) * 0.26;
        // Curved enameled body highlight band across upper slope
        const glossBand = f > 0.14 && f < 0.36 ? 0.24 : 0;
        // Subtle twin stamped grip ribs on clamping plate
        const rib = (Math.abs(f - 0.56) < 0.04 || Math.abs(f - 0.70) < 0.04) && Math.abs(dx) < 0.82 ? -0.18 : 0;
        const edgeRim = Math.abs(dx) > 0.88 ? (dx < 0 ? 0.16 : -0.22) : 0;
        const lum = clamp(0.58 - f * 0.30 - dx * 0.10 + glossBand + rib + sweep + edgeRim, 0.06, 0.98);
        if (f > 0.90) {
          // Crisp gleaming steel clamping nose lip along bottom edge
          layer[idx] = pick(STEEL, clamp(0.42 + (f > 0.94 ? 0.35 : 0.1) + sweep, 0.15, 0.98), x, y, 0.25);
        } else {
          layer[idx] = pick(RED, lum, x, y, 0.32);
        }
        occ[idx] = 1;
      }
    }

    // Crisp bright glint star on steel spring coil right as jaw snaps shut
    if (t >= 30 && t <= 40) {
      const sp = Math.round((1 - Math.abs(t - 35) / 5.2) * 8);
      const sx = 66 + Math.round((t - 30) * 3.5), sy = 80;
      for (let i = -sp; i <= sp; i++) {
        if (sx + i > 4 && sx + i < N - 5) { layer[sy * N + sx + i] = STEEL[9]; occ[sy * N + sx + i] = 1; }
        if (sy + i > 4 && sy + i < N - 5) { layer[(sy + i) * N + sx] = STEEL[9]; occ[(sy + i) * N + sx] = 1; }
      }
    }

    // Slight gentle bob for liveliness without ever touching borders
    const bob = Math.round(Math.sin(ph) * 1.2);
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      const sy = y - bob;
      if (sy < 2 || sy >= N - 2) continue;
      for (let x = 2; x < N - 2; x++) {
        const si = sy * N + x;
        const di = y * N + x;
        if (occ[si]) out[di] = layer[si];
        else if (occ[si - 1] || occ[si + 1] || occ[si - N] || occ[si + N]) {
          out[di] = sy > 88 ? OUT_D : OUT_M;
        }
      }
    }
    for (let y = 3; y < N - 3; y++) {
      const sy = y - bob;
      if (sy < 3 || sy >= N - 3) continue;
      for (let x = 3; x < N - 3; x++) {
        const di = y * N + x;
        const si = sy * N + x;
        if (!out[di] && sy > 110 && occ[si - N] && !occ[si + N]) out[di] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % P) + P) % P);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return metal_book_daruma_pin_hi;
},
function(){
const cactus_blossom_golem_hi = (() => {
  // 頭の花が咲く丸いサボテン小人　12fps・38コマ
  const N = 164;
  const P = 38;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.35) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // 10-stop rich botanical cactus jade-green to sunlit lime ramp
  const CACTUS = [
    hex("#0c2419"), hex("#123b26"), hex("#1b5734"), hex("#267540"),
    hex("#35944a"), hex("#4ab354"), hex("#69cf63"), hex("#92e67c"),
    hex("#bcf79e"), hex("#e6ffd4")
  ];
  // 9-stop velvety crimson-rose cactus blossom ramp
  const FLOWER = [
    hex("#380a1c"), hex("#5e1128"), hex("#8c1a34"), hex("#bd2640"),
    hex("#e33b52"), hex("#f75e70"), hex("#ff8a96"), hex("#ffb8be"),
    hex("#ffe6e8")
  ];
  const GOLD = [hex("#6b3f0b"), hex("#b57315"), hex("#ebb028"), hex("#ffdc5c"), hex("#fff7c2")];
  const SPINE = hex("#f7f4e8");
  const SPINE_SH = hex("#c7bfab");
  const CHEEK = hex("#ff8ca1");
  const EYE = hex("#18211d");
  const OUT_D = hex("#0d1f15"), OUT_M = hex("#1a3826");

  function drawFeet(cx, footY, liftL, liftR, sx) {
    for (const [side, lift] of [[-1, liftL], [1, liftR]]) {
      const fx = cx + side * 20 * sx;
      const fy = footY - lift;
      for (let y = Math.floor(fy - 10); y <= Math.ceil(fy + 8); y++) {
        for (let x = Math.floor(fx - 11); x <= Math.ceil(fx + 11); x++) {
          const u = (x - fx) / 10.5, v = (y - fy) / 8.5;
          if (u * u + v * v > 1.0 || v > 0.72) continue;
          const lum = clamp(0.45 - u * 0.25 - v * 0.35 + (u * u + v * v < 0.25 ? 0.12 : 0), 0.05, 0.85);
          const idx = y * N + x;
          layer[idx] = pick(CACTUS, lum, x, y, 0.35);
          occ[idx] = 1;
        }
      }
    }
  }

  function drawArm(cx, cy, side, ang, len) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let step = 0; step <= len; step++) {
      const f = step / len;
      // Plump upturned little cactus bud arm
      const bx = cx + side * (step * 0.85 * ca);
      const by = cy + step * sa - Math.pow(f, 2) * 8;
      const r = 8.2 - f * 2.2;
      for (let y = Math.floor(by - r); y <= Math.ceil(by + r); y++) {
        for (let x = Math.floor(bx - r); x <= Math.ceil(bx + r); x++) {
          const u = (x - bx) / r, v = (y - by) / r;
          const d2 = u * u + v * v;
          if (d2 > 1.0) continue;
          const z = Math.sqrt(1 - d2);
          const rib = Math.sin(u * 4.5) * 0.08;
          const lum = clamp(0.24 + z * 0.48 - u * 0.20 - v * 0.25 + rib, 0.05, 0.92);
          const idx = y * N + x;
          layer[idx] = pick(CACTUS, lum, x, y, 0.35);
          occ[idx] = 1;
        }
      }
    }
    // Tiny white arm spines
    const tx = Math.round(cx + side * (len * 0.85 * ca));
    const ty = Math.round(cy + len * sa - 8);
    layer[(ty - 6) * N + tx + side * 2] = SPINE;
    layer[(ty - 7) * N + tx + side * 3] = SPINE;
    layer[(ty - 2) * N + tx + side * 6] = SPINE;
  }

  function drawBlossom(cx, cy, sway, bob) {
    const fx = cx + sway, fy = cy + bob;
    // Layered outer petals (5 plump velvety crimson petals!)
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI * 0.5 + sway * 0.03;
      const px = fx + Math.cos(a) * 14;
      const py = fy + Math.sin(a) * 8.5;
      const pr = 12.5;
      for (let y = Math.floor(py - pr); y <= Math.ceil(py + pr); y++) {
        for (let x = Math.floor(px - pr); x <= Math.ceil(px + pr); x++) {
          const u = (x - px) / pr, v = (y - py) / (pr * 0.78);
          const d2 = u * u + v * v;
          if (d2 > 1.0) continue;
          const vein = Math.sin(Math.atan2(v, u) * 7) * 0.07;
          const rim = d2 > 0.72 && v < 0 ? 0.18 : 0;
          const lum = clamp(0.62 - v * 0.30 - u * 0.18 + vein + rim - (1 - Math.sqrt(1 - d2)) * 0.25, 0.06, 0.96);
          const idx = y * N + x;
          layer[idx] = pick(FLOWER, lum, x, y, 0.32);
          occ[idx] = 1;
        }
      }
    }
    // Inner upright ruffled petals for 3D botanical fullness
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2 + 0.4 + sway * 0.025;
      const px = fx + Math.cos(a) * 8;
      const py = fy - 2 + Math.sin(a) * 5;
      for (let y = Math.floor(py - 8); y <= Math.ceil(py + 8); y++) {
        for (let x = Math.floor(px - 8); x <= Math.ceil(px + 8); x++) {
          const u = (x - px) / 8, v = (y - py) / 6.5;
          if (u * u + v * v > 1.0) continue;
          const lum = clamp(0.76 - v * 0.28 - u * 0.14, 0.15, 0.99);
          const idx = y * N + x;
          layer[idx] = pick(FLOWER, lum, x, y, 0.28);
          occ[idx] = 1;
        }
      }
    }
    // Warm golden stamen pollen cluster in center
    for (let y = Math.floor(fy - 7); y <= Math.ceil(fy + 5); y++) {
      for (let x = Math.floor(fx - 7); x <= Math.ceil(fx + 7); x++) {
        const d2 = Math.pow((x - fx) / 6.8, 2) + Math.pow((y - (fy - 1)) / 5.2, 2);
        if (d2 > 1.0) continue;
        const spec = (hash2(x, y) - 0.5) * 0.22;
        const lum = clamp(0.72 - d2 * 0.35 + spec, 0.15, 0.99);
        const idx = y * N + x;
        layer[idx] = pick(GOLD, lum, x, y, 0.3);
        occ[idx] = 1;
      }
    }
  }

  function renderFrame(t) {
    layer.fill(0);
    occ.fill(0);
    const ph = (t / P) * Math.PI * 2;
    // Playful bouncing hop cycle with crisp squash & stretch!
    const hopSin = Math.sin(ph);
    const hop = Math.max(0, hopSin) * 11;
    const squash = hopSin < 0 ? -hopSin * 0.08 : -hopSin * 0.05;
    const sx = 1 + squash;
    const sy = 1 - squash;
    const cx = 82;
    const cy = 94 - hop + squash * 22;
    const rx = 44 * sx, ry = 42 * sy;

    const liftL = Math.max(0, hopSin) * 8 + Math.max(0, Math.sin(ph + 0.4)) * 2;
    const liftR = Math.max(0, hopSin) * 8 + Math.max(0, Math.sin(ph - 0.4)) * 2;
    drawFeet(cx, 138, liftL, liftR, sx);

    // Side cactus arms waving merrily during hop
    const armWave = Math.sin(ph * 2) * 0.14;
    drawArm(cx - rx + 4, cy + 4, -1, -0.35 + armWave, 15);
    drawArm(cx + rx - 4, cy + 4, 1, -0.35 - armWave, 15);

    // Main plump fluted ribbed sphere cactus body
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(1 - r2);
        // Sculpted longitudinal cactus ribs fanning out from crown
        const ribAngle = Math.asin(clamp(u / Math.max(0.25, Math.sqrt(Math.max(0.06, 1 - v * v))), -1, 1));
        const ribWave = Math.cos(ribAngle * 6.0);
        const isRidge = ribWave > 0.65;
        const grooveDark = ribWave < -0.52 ? -0.32 : ribWave * 0.20;
        // Soft dimpled botanical skin micro-speckles
        const skinGrain = (hash2(x, y) - 0.5) * 0.05;
        const baseL = 0.22 + z * 0.52 - u * 0.20 - v * 0.24;
        const lum = clamp(baseL + grooveDark + skinGrain + (isRidge && u < 0 ? 0.06 : 0), 0.03, 0.96);
        const idx = y * N + x;
        layer[idx] = pick(CACTUS, lum, x, y, 0.38);
        occ[idx] = 1;
      }
    }

    // Crisp tiny white needle spine tufts along the outer cactus ribs!
    const spineCoords = [
      [-0.78, -0.35], [-0.82, 0.08], [-0.66, 0.48],
      [0.78, -0.35], [0.82, 0.08], [0.66, 0.48],
      [-0.46, -0.62], [0.46, -0.62],
      [-0.48, 0.56], [0.48, 0.56]
    ];
    for (const [su, sv] of spineCoords) {
      const px = Math.round(cx + su * rx);
      const py = Math.round(cy + sv * ry);
      const dir = su < 0 ? -1 : 1;
      layer[py * N + px] = SPINE_SH;
      layer[(py - 2) * N + px + dir * 2] = SPINE;
      layer[(py - 1) * N + px + dir * 1] = SPINE;
      layer[py * N + px + dir * 3] = SPINE;
      layer[(py - 3) * N + px] = SPINE;
      occ[py * N + px + dir * 3] = 1;
      occ[(py - 2) * N + px + dir * 2] = 1;
      occ[(py - 3) * N + px] = 1;
    }

    // Adorable friendly golem face (glossy dark eyes, rosy cheeks, tiny smile)
    const blink = (t >= 31 && t <= 33);
    for (const side of [-1, 1]) {
      const ex = Math.round(cx + side * 14);
      const ey = Math.round(cy + 4);
      if (blink) {
        for (let dx = -3; dx <= 3; dx++) layer[ey * N + ex + dx] = EYE;
      } else {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx / 9 + dy * dy / 16 <= 1.0) layer[(ey + dy) * N + ex + dx] = EYE;
          }
        }
        // Crisp glossy white eye catchlight
        layer[(ey - 2) * N + ex - 1] = SPINE;
        layer[(ey - 1) * N + ex - 1] = SPINE;
      }
      // Rosy blush cheek oval
      const chx = Math.round(cx + side * 22), chy = Math.round(cy + 12);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx / 16 + dy * dy / 4.5 <= 1.0) layer[(chy + dy) * N + chx + dx] = CHEEK;
        }
      }
    }
    // Cute tiny rounded smile mouth
    const my = Math.round(cy + 12);
    layer[my * N + cx - 3] = EYE;
    layer[(my + 1) * N + cx - 2] = EYE;
    layer[(my + 2) * N + cx - 1] = EYE;
    layer[(my + 2) * N + cx] = EYE;
    layer[(my + 2) * N + cx + 1] = EYE;
    layer[(my + 1) * N + cx + 2] = EYE;
    layer[my * N + cx + 3] = EYE;

    // Vibrant crimson flower bouncing exuberantly atop the crown!
    const sway = Math.sin(ph - 0.5) * 4.5;
    const fBob = Math.cos(ph * 2) * 1.8;
    drawBlossom(cx, cy - ry + 2, sway, fBob);

    // Apply selective crisp dark botanical outline
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 96 ? OUT_D : OUT_M;
        }
      }
    }
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!out[i] && y > 108 && occ[i - N] && !occ[i + N]) out[i] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % P) + P) % P);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cactus_blossom_golem_hi;
},
function(){
const melon_ball_fizz_glass_hi = (() => {
  // 丸メロン球が浮かぶメロンフィズ　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.34) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // Vibrant translucent emerald melon soda ramp (10 stops)
  const SODA = [
    hex("#0b2e1e"), hex("#124f31"), hex("#1a7542"), hex("#249e52"),
    hex("#36c462"), hex("#5ce076"), hex("#8df296"), hex("#bdfab8"),
    hex("#e3ffdd"), hex("#f5fff2")
  ];
  // Clear sparkling glass tumbler ramp (8 stops)
  const GLASS = [
    hex("#21384a"), hex("#3a5d73"), hex("#5e88a1"), hex("#8ab3c9"),
    hex("#b8d7e6"), hex("#dceef7"), hex("#f0f8fc"), hex("#ffffff")
  ];
  // Carved ripe golden-cantaloupe orange melon ball ramp (9 stops)
  const MELON = [
    hex("#5c2410"), hex("#8a3914"), hex("#b85318"), hex("#de721d"),
    hex("#f5942c"), hex("#ffb547"), hex("#ffd16e"), hex("#ffe6a3"),
    hex("#fff7d6")
  ];
  const ICE = [hex("#5cd186"), hex("#98ebb2"), hex("#cbf7d8"), hex("#f2fff6")];
  const OUT_D = hex("#10242c"), OUT_M = hex("#264854");

  // Sculpted juicy melon ball sphere floating at top with dimpled fruit texture
  function drawMelonBall(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(1 - d2);
        // Juicy porous melon flesh micro-dimples
        const dimp = (hash2(x, y) - 0.5) * 0.08 + Math.sin(u * 9 + v * 5) * 0.03;
        const rimBounce = d2 > 0.72 && v > 0.25 ? 0.14 : 0; // emerald soda bounce glow? keep warm orange lift
        const lum = clamp(0.18 + z * 0.58 - u * 0.26 - v * 0.28 + dimp + rimBounce, 0.06, 0.96);
        const idx = y * N + x;
        if (d2 > 0.86) layer[idx] = MELON[1];
        else layer[idx] = pick(MELON, lum, x, y, 0.36);
        occ[idx] = 1;
      }
    }
    // Crisp wet juicy highlight dot
    const hx = Math.round(cx - r * 0.35), hy = Math.round(cy - r * 0.36);
    layer[hy * N + hx] = MELON[8];
    layer[hy * N + hx + 1] = MELON[8];
    layer[(hy + 1) * N + hx] = MELON[7];
  }

  // Translucent refracting ice cube floating inside green soda
  function drawIceCube(cx, cy, s, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -s; dy <= s; dy++) {
      for (let dx = -s; dx <= s; dx++) {
        const rx = dx * ca - dy * sa;
        const ry = dx * sa + dy * ca;
        if (Math.abs(rx) > s * 0.78 || Math.abs(ry) > s * 0.78) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 52 || x > 112 || y < 56 || y > 130) continue;
        const edge = Math.max(Math.abs(rx), Math.abs(ry)) / (s * 0.78);
        const col = edge > 0.82 ? (ry < 0 ? ICE[3] : ICE[1]) : (rx < -1 && ry < -1 ? ICE[2] : ICE[0]);
        layer[y * N + x] = col;
      }
    }
  }

  // Rising fizz bubble particles (strictly deterministic for seamless loop)
  const bubbles = [];
  for (let i = 0; i < 22; i++) {
    bubbles.push({
      xBase: 58 + hash2(i, 7) * 48,
      yPhase: hash2(i, 19),
      r: hash2(i, 31) > 0.65 ? 2 : 1,
      speed: hash2(i, 41) > 0.5 ? 2 : 1,
      wobPhase: hash2(i, 53) * Math.PI * 2
    });
  }

  // Condensation beads along outer glass walls
  const drops = [
    [51, 74, 2], [53, 98, 1.5], [111, 86, 2], [110, 114, 1.5], [55, 118, 1.5], [108, 66, 1.5]
  ];

  function renderFrame(t) {
    layer.fill(0);
    occ.fill(0);
    const ph = (t / P) * Math.PI * 2;
    const cx = 82;
    const topY = 48, botY = 142;

    // 1. Floating melon balls bobbing gently atop the rim & fizzy liquid meniscus
    const b1 = Math.sin(ph) * 2.2;
    const b2 = Math.sin(ph + 2.1) * 2.5;
    const b3 = Math.sin(ph + 4.2) * 2.0;
    // Draw back melon slightly first, then left/right foreground melon spheres
    drawMelonBall(82, 34 + b2, 13.0);
    drawMelonBall(68, 41 + b1, 13.5);
    drawMelonBall(96, 42 + b3, 13.2);

    // 2. Slender slightly tapered glass tumbler silhouette
    for (let y = topY; y <= botY; y++) {
      const f = (y - topY) / (botY - topY); // 0 top -> 1 bottom
      const hw = 34 - f * 4.5;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = (x - cx) / hw;
        const idx = y * N + x;
        occ[idx] = 1;

        // Heavy crystal clear glass base bottom block
        if (y >= botY - 12) {
          const bf = (y - (botY - 12)) / 12;
          const baseRefl = Math.abs(dx) < 0.72 && bf > 0.2 && bf < 0.55 ? 0.22 : 0;
          const rimDark = Math.abs(dx) > 0.85 || bf > 0.85 ? -0.25 : 0;
          const lum = clamp(0.46 + baseRefl + rimDark - dx * 0.16, 0.08, 0.96);
          layer[idx] = pick(GLASS, lum, x, y, 0.3);
          continue;
        }

        // Glass side thickness walls showing refracted emerald edge glow
        if (Math.abs(dx) > 0.84) {
          const isLeft = dx < 0;
          const glLum = isLeft ? (Math.abs(dx) < 0.92 ? 0.88 : 0.42) : (Math.abs(dx) < 0.92 ? 0.32 : 0.68);
          layer[idx] = pick(GLASS, glLum, x, y, 0.25);
          continue;
        }

        // Upper frothy soda foam meniscus band just below rim
        const liquidTop = 50 + Math.sin(dx * Math.PI * 2 + ph) * 1.2;
        if (y < liquidTop + 6) {
          const foam = hash2(Math.floor(x / 2), Math.floor(y / 2)) > 0.45 ? 0.18 : 0;
          layer[idx] = pick(SODA, clamp(0.84 + foam - Math.abs(dx) * 0.14, 0.5, 0.99), x, y, 0.35);
          continue;
        }

        // Vibrant jewel emerald-lime melon soda liquid gradient (darker rich base -> bright neon mid -> crisp top)
        const cyl = Math.sqrt(Math.max(0, 1 - dx * dx * 0.65));
        const liqLum = clamp(0.28 + cyl * 0.44 - f * 0.28 + (dx < -0.2 ? 0.10 : 0), 0.08, 0.92);
        layer[idx] = pick(SODA, liqLum, x, y, 0.38);
      }
    }

    // 3. Refracting translucent ice cubes suspended inside the melon fizz
    drawIceCube(72, 74 + Math.sin(ph) * 1.5, 11, 0.22 + Math.sin(ph) * 0.06);
    drawIceCube(92, 92 + Math.cos(ph) * 1.5, 10, -0.32 + Math.cos(ph) * 0.05);
    drawIceCube(76, 112 + Math.sin(ph + 1.5) * 1.2, 9, 0.45);

    // 4. Effervescent fizz bubbles rising continuously to the surface
    for (const b of bubbles) {
      const prog = ((t / P) * b.speed + b.yPhase) % 1;
      const by = Math.round(126 - prog * 74);
      const bx = Math.round(b.xBase + Math.sin(ph * 2 + b.wobPhase) * 2.5);
      if (bx < 56 || bx > 108 || by < 52 || by > 128) continue;
      if (b.r === 1) {
        layer[by * N + bx] = SODA[9];
      } else {
        layer[by * N + bx] = SODA[8];
        layer[(by - 1) * N + bx] = SODA[9];
        layer[by * N + bx - 1] = SODA[9];
        layer[(by + 1) * N + bx] = SODA[6];
        layer[by * N + bx + 1] = SODA[7];
      }
    }

    // 5. Crisp tall vertical skylight reflection strips down front glass surface
    for (let y = 54; y <= 136; y++) {
      const f = (y - 54) / 82;
      const leftStripX = Math.round(58 + f * 3);
      layer[y * N + leftStripX] = GLASS[7];
      layer[y * N + leftStripX + 1] = GLASS[6];
      if (y % 4 !== 0) layer[y * N + leftStripX + 3] = GLASS[5];
      const rightRimX = Math.round(106 - f * 3.5);
      if (y % 2 === 0 || y < 110) layer[y * N + rightRimX] = GLASS[5];
    }

    // Rounded elliptical rim highlight front lip
    for (let x = 49; x <= 115; x++) {
      const dx = (x - cx) / 33;
      const ry = Math.round(topY + Math.sqrt(Math.max(0, 1 - dx * dx)) * 4);
      layer[ry * N + x] = GLASS[7];
      layer[(ry + 1) * N + x] = SODA[8];
    }

    // Tiny glittering condensation droplets on glass exterior
    for (const [dx, dy, dr] of drops) {
      const ix = Math.round(dx), iy = Math.round(dy);
      layer[iy * N + ix] = GLASS[7];
      if (dr >= 2) layer[(iy + 1) * N + ix] = GLASS[4];
    }

    // Sparkling fizz pop stars above rim
    const popT = (t % 24) / 24;
    if (popT < 0.4) {
      const py = Math.round(30 - popT * 24);
      layer[py * N + 79] = GLASS[7];
      layer[(py - 1) * N + 79] = SODA[9];
      layer[(py + 4) * N + 86] = SODA[8];
    }

    // Apply selective crisp dark glass outline
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 98 ? OUT_D : OUT_M;
        }
      }
    }
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!out[i] && y > 136 && occ[i - N] && !occ[i + N]) out[i] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % P) + P) % P);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return melon_ball_fizz_glass_hi;
},
function(){
const orrery_gear_planetary_hi = (() => {
  // 歯車で回る真鍮の太陽月地球儀　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.34) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // 10-stop rich antique Victorian brass ramp
  const BRASS = [
    hex("#2b190d"), hex("#472a12"), hex("#694017"), hex("#8c5a1f"),
    hex("#b07829"), hex("#d19838"), hex("#ebb94d"), hex("#fcd672"),
    hex("#ffeaa3"), hex("#fff8d6")
  ];
  // 8-stop mahogany wood pedestal ramp
  const MAHOG = [
    hex("#1f0f0f"), hex("#361814"), hex("#52251a"), hex("#703421"),
    hex("#8f472a"), hex("#b06036"), hex("#cf7e48"), hex("#e89f64")
  ];
  // Radiant molten golden Sun ramp
  const SUN = [
    hex("#7a2a0a"), hex("#b54810"), hex("#e37218"), hex("#fa9f20"),
    hex("#ffc938"), hex("#ffe46e"), hex("#fff4ad"), hex("#ffffff")
  ];
  // Swirling ocean-blue & continent-green Earth ramp
  const OCEAN = [hex("#0c2459"), hex("#143f8f"), hex("#1e62bf"), hex("#368be3"), hex("#6bb8fa"), hex("#b8e2ff")];
  const LAND = [hex("#1f592e"), hex("#38853f"), hex("#63b053"), hex("#9ed175")];
  const MOON = [hex("#4d5669"), hex("#7b8599"), hex("#aeb7c7"), hex("#dce3ed"), hex("#f7faff")];
  const OUT_D = hex("#1f120b"), OUT_M = hex("#3d2513");

  // Draw an authentic spoked toothed brass cogwheel rotating smoothly!
  function drawGear(cx, cy, rOuter, rInner, teeth, angle, isFront) {
    const rMin = rOuter - 5.5;
    for (let y = Math.floor(cy - rOuter - 2); y <= Math.ceil(cy + rOuter + 2); y++) {
      for (let x = Math.floor(cx - rOuter - 2); x <= Math.ceil(cx + rOuter + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rOuter + 0.5 || d < rInner) continue;
        const ang = Math.atan2(dy, dx) - angle;
        // Trapezoidal involute gear teeth profile
        const toothWave = Math.cos(ang * teeth);
        const rimR = toothWave > 0.15 ? rOuter : rMin;
        if (d > rimR) continue;
        // Cut out 5 crisp clockwork spokes between hub and rim!
        if (d > rInner + 4.0 && d < rMin - 4.0) {
          const spokeWave = Math.abs(Math.sin(ang * 2.5));
          if (spokeWave > 0.36) continue;
        }
        const bevel = d > rMin - 2 && d < rMin + 0.5 ? -0.22 : (d < rInner + 2.5 ? 0.18 : 0);
        const sheen = Math.cos(ang * 2 + 1.2) * 0.14;
        const lum = clamp((isFront ? 0.54 : 0.36) - dy / (rOuter * 2.2) - dx / (rOuter * 3.0) + bevel + sheen, 0.08, 0.98);
        const idx = y * N + x;
        layer[idx] = pick(BRASS, lum, x, y, 0.32);
        occ[idx] = 1;
      }
    }
    // Central steel/brass hub pin
    for (let y = Math.floor(cy - rInner); y <= Math.ceil(cy + rInner); y++) {
      for (let x = Math.floor(cx - rInner); x <= Math.ceil(cx + rInner); x++) {
        const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d2 > rInner * rInner) continue;
        const lum = clamp(0.75 - (y - cy) / rInner * 0.3 - (x - cx) / rInner * 0.25, 0.15, 0.99);
        layer[y * N + x] = pick(BRASS, lum, x, y, 0.25);
        occ[y * N + x] = 1;
      }
    }
  }

  // Thick polished brass tube segment
  function drawTube(ax, ay, bx, by, r, ramp) {
    const vx = bx - ax, vy = by - ay;
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len, uy = vy / len, nx = -uy, ny = ux;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const px = x - ax, py = y - ay;
        const proj = clamp(px * ux + py * uy, 0, len);
        const cx = ax + ux * proj, cy = ay + uy * proj;
        if (Math.hypot(x - cx, y - cy) > r) continue;
        const lat = ((x - cx) * nx + (y - cy) * ny) / r;
        const cyl = Math.sqrt(Math.max(0, 1 - lat * lat));
        const lum = clamp(0.22 + cyl * 0.56 - lat * 0.24, 0.06, 0.99);
        layer[y * N + x] = pick(ramp, lum, x, y, 0.3);
        occ[y * N + x] = 1;
      }
    }
  }

  // Sculpted spherical miniature Earth with swirling oceans, continents & clouds
  function drawEarth(cx, cy, r, spin) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(1 - d2);
        const lon = Math.atan2(u, z) + spin;
        const cont = Math.sin(lon * 2.1 + v * 1.4) + Math.cos(v * 3.8 - lon * 1.2) * 0.65;
        const lit = clamp(0.18 + Math.max(0, -0.5 * u - 0.35 * v + 0.78 * z) * 0.86, 0.06, 0.98);
        const isLand = cont > 0.42 && Math.abs(v) < 0.78;
        const isPole = Math.abs(v) > 0.80 && cont > -0.4;
        const idx = y * N + x;
        if (isPole) layer[idx] = MOON[lit > 0.45 ? 4 : 3];
        else if (isLand) layer[idx] = pick(LAND, lit, x, y, 0.3);
        else layer[idx] = pick(OCEAN, lit, x, y, 0.3);
        occ[idx] = 1;
      }
    }
  }

  // Radiant golden Sun sphere with warm animated surface solar granulation
  function drawSun(cx, cy, r, ph) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(1 - d2);
        const gran = Math.sin(u * 8 + ph) * Math.cos(v * 8 - ph) * 0.08;
        const lum = clamp(0.24 + z * 0.72 - u * 0.14 - v * 0.18 + gran, 0.08, 0.99);
        const idx = y * N + x;
        layer[idx] = pick(SUN, lum, x, y, 0.34);
        occ[idx] = 1;
      }
    }
  }

  // Crisp tiny white Moon sphere orbiting Earth
  function drawMoon(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(1 - d2);
        const crater = hash2(Math.floor(x), Math.floor(y)) > 0.85 ? -0.18 : 0;
        const lum = clamp(0.25 + z * 0.72 - u * 0.2 - v * 0.25 + crater, 0.05, 0.99);
        layer[y * N + x] = pick(MOON, lum, x, y, 0.25);
        occ[y * N + x] = 1;
      }
    }
  }

  // Heavy turned mahogany & brass pedestal base housing the interlocking gears
  function drawPedestal() {
    // Broad oval wood plinth base
    for (let y = 122; y <= 146; y++) {
      const f = (y - 122) / 24;
      const rx = 50 + Math.sin(f * Math.PI * 0.65) * 6;
      for (let x = Math.round(82 - rx); x <= Math.round(82 + rx); x++) {
        const dx = (x - 82) / rx;
        const dyTop = (y - 125) / 11;
        if (y < 130 && dx * dx + dyTop * dyTop > 1.0) continue;
        if (y > 136 && dx * dx + Math.pow((y - 135) / 11, 2) > 1.0) continue;
        const idx = y * N + x;
        const isBrassTrim = Math.abs(f - 0.35) < 0.09 || Math.abs(f - 0.82) < 0.08;
        const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
        const lum = clamp(0.22 + cyl * 0.44 - dx * 0.22 + (hash2(x, y) - 0.5) * 0.06, 0.05, 0.92);
        layer[idx] = isBrassTrim ? pick(BRASS, lum + 0.14, x, y, 0.3) : pick(MAHOG, lum, x, y, 0.36);
        occ[idx] = 1;
      }
    }
    // Vertical brass gear housing frame plate behind the three interlocking cogwheels
    for (let y = 84; y <= 126; y++) {
      for (let x = 44; x <= 120; x++) {
        const dx = (x - 82) / 38;
        if (y < 92 && Math.abs(dx) > 0.88) continue;
        const idx = y * N + x;
        const edge = Math.abs(dx) > 0.88 || y < 87 ? 0.15 : -0.18;
        layer[idx] = pick(MAHOG, clamp(0.32 + edge - dx * 0.15, 0.08, 0.78), x, y, 0.38);
        occ[idx] = 1;
      }
    }
  }

  function renderFrame(t) {
    layer.fill(0);
    occ.fill(0);
    const ph = (t / P) * Math.PI * 2;
    const sunX = 82, sunY = 42;

    // Subtle dotted brass elliptical planetary orbit ring halo around the Sun
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * Math.PI * 2 + ph * 0.25;
      const ox = Math.round(sunX + Math.cos(a) * 50);
      const oy = Math.round(sunY + 8 + Math.sin(a) * 16);
      if (ox > 8 && ox < N - 8 && oy > 8 && oy < N - 8 && k % 2 === 0) {
        layer[oy * N + ox] = BRASS[6];
        occ[oy * N + ox] = 1;
      }
    }

    drawPedestal();

    // Central brass support column rising from base to golden Sun
    drawTube(82, 124, 82, 54, 4.8, BRASS);
    // Decorative brass collar bearing ring
    drawTube(74, 72, 90, 72, 4.2, BRASS);

    // Three genuinely meshing alternating brass cogwheels across the pedestal!
    drawGear(82, 108, 20, 4.5, 10, ph, true);             // Center drive gear
    drawGear(52, 111, 15, 3.8, 8, -ph * 1.25 + 0.38, false); // Left meshing gear
    drawGear(112, 111, 15, 3.8, 8, -ph * 1.25 + 0.38, false);// Right meshing gear

    // Compute orbiting Earth position on tilted elliptical ecliptic path!
    const earthAng = ph + 0.35;
    const ex = sunX + Math.cos(earthAng) * 44;
    const ey = sunY + 6 + Math.sin(earthAng) * 13;
    const earthFront = Math.sin(earthAng) >= 0;

    // Tiny white Moon orbiting Earth twice per Earth orbit!
    const moonAng = ph * 2.0;
    const mx = ex + Math.cos(moonAng) * 16;
    const my = ey + Math.sin(moonAng) * 6;
    const moonFront = Math.sin(moonAng) >= 0;

    // Helper draws brass bent arm + Earth + Moon in proper depth order
    function drawEarthSystem() {
      // Sweeping articulated brass arm from central collar to Earth
      drawTube(82, 72, ex, 72, 2.8, BRASS);
      drawTube(ex, 72, ex, ey + 9, 2.2, BRASS);
      if (!moonFront) drawMoon(mx, my, 4.0);
      drawEarth(ex, ey, 9.8, ph * 2);
      if (moonFront) drawMoon(mx, my, 4.4);
    }

    if (!earthFront) {
      drawEarthSystem();
      drawSun(sunX, sunY, 18.5, ph * 2);
    } else {
      drawSun(sunX, sunY, 18.5, ph * 2);
      drawEarthSystem();
    }

    // Crisp sun ray glints pulsing subtly around the golden Sun
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI * 0.5 + ph * 0.5;
      const rx = Math.round(sunX + Math.cos(a) * 23);
      const ry = Math.round(sunY + Math.sin(a) * 23);
      if (rx > 5 && rx < N - 6 && ry > 5 && ry < N - 6) {
        layer[ry * N + rx] = SUN[7];
        occ[ry * N + rx] = 1;
      }
    }

    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 98 ? OUT_D : OUT_M;
        }
      }
    }
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!out[i] && y > 134 && occ[i - N] && !occ[i + N]) out[i] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % P) + P) % P);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orrery_gear_planetary_hi;
},
function(){
const emerald_vine_lash_fx_hi = (() => {
  // 鋭く走る翡翠の蔦ムチ軌跡　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.3) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const VINE = [
    hex("#082418"), hex("#0d4027"), hex("#146338"), hex("#1d8a4b"),
    hex("#2cb35d"), hex("#47d970"), hex("#78f28d"), hex("#b2ffba"),
    hex("#e0ffe2"), hex("#ffffff")
  ];
  const LEAF_DARK = [hex("#0a291a"), hex("#144d2d"), hex("#227a43"), hex("#3cb05e"), hex("#78e382")];
  const LEAF_LIME = [hex("#164a22"), hex("#2b7d31"), hex("#4db844"), hex("#8ae663"), hex("#d4ff9e")];
  const OUT_D = hex("#071f15");

  // Graceful sweeping whip S-curve left-to-right (u: 0..1), keeps ~82-85% occupancy
  function splinePt(u) {
    const x = 22 + u * 114;
    const y = 92 + Math.sin(u * Math.PI * 2.0 + 0.25) * 28 * (1 - 0.12 * u) - u * 26;
    return [x, y];
  }

  // Slender wind-swept pointed botanical leaf with glowing center vein
  function drawLeaf(cx, cy, ang, len, wid, ramp) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const maxR = Math.ceil(len + 1);
    for (let dy = -maxR; dy <= maxR; dy++) {
      const py = Math.round(cy + dy);
      if (py < 4 || py >= N - 4) continue;
      const row = py * N;
      for (let dx = -maxR; dx <= maxR; dx++) {
        const px = Math.round(cx + dx);
        if (px < 4 || px >= N - 4) continue;
        const u = dx * ca + dy * sa;
        if (u < 0 || u > len) continue;
        const v = -dx * sa + dy * ca;
        const f = u / len;
        const hw = wid * Math.sin(Math.pow(f, 0.65) * Math.PI);
        if (Math.abs(v) > hw) continue;
        const midrib = Math.abs(v) < 0.75 ? 0.36 : 0;
        const lum = clamp(0.45 + (1 - Math.abs(v) / Math.max(0.5, hw)) * 0.26 + (v < 0 ? 0.14 : -0.14) + midrib - f * 0.12, 0.08, 0.99);
        layer[row + px] = pick(ramp, lum, px, py, 0.25);
        occ[row + px] = 1;
      }
    }
  }

  function drawFlashBurst(cx, cy, scale) {
    if (scale <= 0.05) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const rLong = Math.round(21 * scale);
    const rDiag = Math.round(10 * scale);
    const rCore = Math.round(5.5 * scale);
    for (let i = -rLong; i <= rLong; i++) {
      const f = Math.abs(i) / Math.max(1, rLong);
      const halfW = Math.max(0, Math.round((1 - f) * 3.2 * scale));
      const col = f < 0.45 ? VINE[9] : f < 0.75 ? VINE[8] : VINE[6];
      for (let d = -halfW; d <= halfW; d++) {
        if (cx + i > 3 && cx + i < N - 4 && cy + d > 3 && cy + d < N - 4) {
          layer[(cy + d) * N + cx + i] = Math.abs(d) < halfW * 0.6 ? col : VINE[5];
          occ[(cy + d) * N + cx + i] = 1;
        }
        if (cx + d > 3 && cx + d < N - 4 && cy + i > 3 && cy + i < N - 4) {
          layer[(cy + i) * N + cx + d] = Math.abs(d) < halfW * 0.6 ? col : VINE[5];
          occ[(cy + i) * N + cx + d] = 1;
        }
      }
    }
    for (let i = -rDiag; i <= rDiag; i++) {
      const col = Math.abs(i) < rDiag * 0.5 ? VINE[8] : VINE[6];
      for (const s of [-1, 1]) {
        const px = cx + i, py = cy + i * s;
        if (px > 3 && px < N - 4 && py > 3 && py < N - 4) {
          layer[py * N + px] = col; occ[py * N + px] = 1;
        }
      }
    }
    for (let dy = -rCore; dy <= rCore; dy++) {
      for (let dx = -rCore; dx <= rCore; dx++) {
        if (dx * dx + dy * dy <= rCore * rCore) {
          const px = cx + dx, py = cy + dy;
          if (px > 3 && px < N - 4 && py > 3 && py < N - 4) {
            layer[py * N + px] = VINE[9]; occ[py * N + px] = 1;
          }
        }
      }
    }
  }

  const flyingLeaves = [
    { u: 0.16, ox: -8, oy: -16, ang: -2.4, len: 13, wid: 4.0, bright: false },
    { u: 0.34, ox: 4, oy: 19, ang: 2.3, len: 15, wid: 4.2, bright: true },
    { u: 0.52, ox: -6, oy: -18, ang: -2.6, len: 14, wid: 4.1, bright: true },
    { u: 0.70, ox: 8, oy: 17, ang: 2.5, len: 13, wid: 3.9, bright: false },
    { u: 0.84, ox: -10, oy: -15, ang: -2.3, len: 12, wid: 3.6, bright: true }
  ];

  // Fast stamp-based whip curve renderer (<1.2ms per frame!)
  const STEPS = 72;
  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    layer.fill(0);
    occ.fill(0);
    const ph = (t / P) * Math.PI * 2;
    const head = t / P;

    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS;
      const [px, py0] = splinePt(u);
      const py = py0 + Math.sin(u * 5.8 - ph) * 3.0;
      const taper = 1.6 + Math.pow(u, 0.5) * Math.sin(u * Math.PI * 0.96) * 7.8;
      const distHead = Math.min(Math.abs(u - head), 1 - Math.abs(u - head));
      const energy = Math.exp(-distHead * distHead * 18);
      const r = taper + energy * 3.0;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        const yy = Math.round(py + dy);
        if (yy < 6 || yy >= N - 6) continue;
        const row = yy * N;
        for (let dx = -ir; dx <= ir; dx++) {
          const xx = Math.round(px + dx);
          if (xx < 6 || xx >= N - 6) continue;
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const frac = 1 - d / r;
          const idx = row + xx;
          if (frac > 0.66 && u > 0.16) layer[idx] = VINE[9];
          else if (frac > 0.48) layer[idx] = pick(VINE, clamp(0.65 + frac * 0.30 + energy * 0.25, 0.5, 0.99), xx, yy, 0.2);
          else layer[idx] = pick(VINE, clamp(0.18 + frac * 0.65 + energy * 0.25, 0.04, 0.95), xx, yy, 0.28);
          occ[idx] = 1;
        }
      }
    }

    // Wind-swept pointed leaves trailing gracefully back along the lash!
    for (let k = 0; k < 5; k++) {
      const u = 0.18 + k * 0.155;
      const [px, py] = splinePt(u);
      const sDir = k % 2 === 0 ? -1 : 1;
      const sway = Math.sin(ph + k * 0.9) * 0.2;
      drawLeaf(px, py + sDir * 2, (sDir < 0 ? -2.35 : 2.35) + sway, 16, 4.4, k % 2 === 0 ? LEAF_LIME : LEAF_DARK);
    }

    for (let k = 0; k < flyingLeaves.length; k++) {
      const fl = flyingLeaves[k];
      const [px, py] = splinePt(fl.u);
      const drift = Math.sin(ph + k * 1.25);
      drawLeaf(px + fl.ox + drift * 5, py + fl.oy + Math.cos(ph + k * 1.1) * 4, fl.ang + drift * 0.3, fl.len, fl.wid, fl.bright ? LEAF_LIME : LEAF_DARK);
    }

    for (let s = 0; s < 9; s++) {
      const su = (head + s * 0.11) % 1;
      const [sx0, sy0] = splinePt(su);
      const side = (s % 2 === 0 ? -1 : 1) * (9 + (s % 3) * 5);
      const sx = Math.round(sx0 + side * 0.35), sy = Math.round(sy0 + side);
      if (sx > 6 && sx < N - 7 && sy > 6 && sy < N - 7) {
        layer[sy * N + sx] = VINE[9];
        layer[sy * N + sx + 1] = VINE[7];
        layer[(sy - 1) * N + sx] = VINE[8];
        occ[sy * N + sx] = 1;
      }
    }

    const [tipX, tipY] = splinePt(1.0);
    const burstScale = 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(ph * 2 - 0.5));
    drawFlashBurst(tipX - 5, tipY + Math.sin(ph) * 1.5, burstScale);

    out.fill(0);
    for (let y = 12; y < N - 12; y++) {
      const row = y * N;
      for (let x = 10; x < N - 10; x++) {
        const i = row + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = OUT_D;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emerald_vine_lash_fx_hi;
},
function(){
const stone_olive_grove_noon_hi = (() => {
  // 地中海のオリーブ畑と白い石塀　12fps・48コマ（角丸ディオラマ背景）
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticScene = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const foliageFlag = new Uint8Array(N * N); // marks olive leaf pixels for breezy silver shimmer

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.38) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // Sun-drenched Mediterranean color ramps
  const SKY = [
    hex("#3d82cf"), hex("#549be0"), hex("#70b5ed"), hex("#91cdf5"),
    hex("#b8e2fa"), hex("#d9f1fc"), hex("#eef9fe")
  ];
  const CLOUD = [hex("#b2cde0"), hex("#d2e4f0"), hex("#ecf4fa"), hex("#ffffff")];
  const HILL = [
    hex("#7d623b"), hex("#997a49"), hex("#b5945b"), hex("#cfb072"),
    hex("#e3ca8f"), hex("#f0ddae")
  ];
  const TRUNK = [hex("#2e211b"), hex("#4a372a"), hex("#69503d"), hex("#8a6e54"), hex("#ad9174")];
  // Richer deep sage-olive to silvery-green olive foliage so breeze sparkles pop crisply!
  const OLIVE = [
    hex("#1c2b1b"), hex("#263b24"), hex("#354f30"), hex("#47663e"),
    hex("#5c7d4e"), hex("#749464"), hex("#8eab7e"), hex("#acc29e"),
    hex("#cddbc2"), hex("#ecf2e6")
  ];
  // Warm Mediterranean cream limestone masonry wall ramp (9 stops!)
  const STONE = [
    hex("#52453b"), hex("#6e5f50"), hex("#8c7c68"), hex("#ab9b84"),
    hex("#c7b89f"), hex("#dfd2b8"), hex("#efe5cf"), hex("#f7f1e1"),
    hex("#fffcf2")
  ];
  const MORTAR = hex("#594b3e");
  const BORDER = hex("#261f22");
  const BORDER_HI = hex("#5e4d42");

  // Rounded-rectangle miniature diorama clip mask: 12px margin all around => 140/164 = 85.4% occupancy!
  const x0 = 12, y0 = 12, x1 = 151, y1 = 151, rad = 20;
  function insideDiorama(x, y) {
    const cx = clamp(x, x0 + rad, x1 - rad);
    const cy = clamp(y, y0 + rad, y1 - rad);
    return Math.hypot(x - cx, y - cy) <= rad;
  }

  // Helper to paint textured rounded olive tree canopy clusters
  function paintOliveTree(tx, ty, scale, isBack) {
    const trunkW = 8.5 * scale;
    // Gnarled twisted Mediterranean olive trunk & diverging branches
    for (let y = Math.round(ty - 20 * scale); y <= Math.round(ty + 34 * scale); y++) {
      const f = (y - (ty - 20 * scale)) / (54 * scale);
      const twist = Math.sin(f * 3.8 + tx * 0.1) * 4.5 * scale;
      const hw = trunkW * (0.45 + f * 0.55);
      for (let x = Math.round(tx + twist - hw); x <= Math.round(tx + twist + hw); x++) {
        if (!mask[y * N + x]) continue;
        const lat = (x - (tx + twist)) / hw;
        const bark = Math.sin(y * 0.65 + lat * 4) * 0.12;
        const lum = clamp(0.45 - lat * 0.28 + bark - (isBack ? 0.12 : 0), 0.08, 0.92);
        staticScene[y * N + x] = pick(TRUNK, lum, x, y, 0.35);
      }
    }
    // Layered rounded fluffy olive leaf boughs
    const puffs = [
      [-22, -16, 20, 14, -0.08], [22, -14, 19, 13, 0.04],
      [-10, -28, 22, 16, 0.10], [12, -26, 21, 15, 0.08],
      [0, -18, 24, 15, 0.02]
    ];
    for (const [ox, oy, rx0, ry0, bias] of puffs) {
      const px = tx + ox * scale, py = ty + oy * scale;
      const rx = rx0 * scale, ry = ry0 * scale;
      for (let y = Math.floor(py - ry - 2); y <= Math.ceil(py + ry + 2); y++) {
        for (let x = Math.floor(px - rx - 2); x <= Math.ceil(px + rx + 2); x++) {
          if (x < x0 || x > x1 || y < y0 || y > y1 || !mask[y * N + x]) continue;
          const u = (x - px) / rx, v = (y - py) / ry;
          const ruff = (smoothNoise(x * 0.22, y * 0.22) - 0.5) * 0.42;
          const d = u * u + v * v + ruff;
          if (d > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
          // Crisp dappled small silver-green olive leaf cluster texture!
          const leafDap = (hash2(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.22;
          const lum = clamp(0.46 + z * 0.36 - u * 0.18 - v * 0.26 + bias + leafDap - (isBack ? 0.08 : 0), 0.05, 0.96);
          const idx = y * N + x;
          staticScene[idx] = pick(OLIVE, lum, x, y, 0.36);
          foliageFlag[idx] = 1;
        }
      }
    }
  }

  // Build static diorama layers inside rounded rect
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!insideDiorama(x, y)) continue;
      const idx = y * N + x;
      mask[idx] = 1;

      // 1. Bright cerulean noon Mediterranean sky gradient
      const skyF = clamp((y - y0) / 76, 0, 1);
      staticScene[idx] = pick(SKY, skyF, x, y, 0.45);

      // 2. Rolling sunlit golden dry hills in midground
      const hillLine = 84 + Math.sin(x * 0.035 + 0.6) * 8 + Math.cos(x * 0.08) * 3;
      const hillBack = 77 + Math.sin(x * 0.045 + 2.4) * 6;
      if (y >= hillBack && y < hillLine) {
        const lum = clamp(0.55 - (y - hillBack) * 0.02 + (smoothNoise(x * 0.12, y * 0.12) - 0.5) * 0.16, 0.2, 0.85);
        staticScene[idx] = pick(HILL, lum, x, y, 0.4);
      } else if (y >= hillLine) {
        const gNoise = (smoothNoise(x * 0.16, y * 0.18) - 0.5) * 0.24;
        const lum = clamp(0.68 - (y - hillLine) * 0.015 + gNoise, 0.18, 0.94);
        staticScene[idx] = pick(HILL, lum, x, y, 0.42);
      }
    }
  }

  // 3. Soft Mediterranean sunlit olive trees (distant small tree + two hero gnarled trees!)
  paintOliveTree(128, 79, 0.65, true);
  paintOliveTree(54, 83, 1.05, false);
  paintOliveTree(104, 88, 0.95, false);

  // 4. Foreground low warm white-limestone masonry dry-stone wall running horizontally
  const wallTop = 101;
  const courseH = 12;
  for (let y = wallTop; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const idx = y * N + x;
      if (!mask[idx]) continue;

      if (y < wallTop + 7) {
        // Broad sunlit top limestone coping slab row!
        const slabX = (x + 8) % 28;
        const inMortar = slabX < 2;
        const grain = (smoothNoise(x * 0.24, y * 0.28) - 0.5) * 0.14;
        const f = (y - wallTop) / 7;
        const lum = clamp(0.88 - f * 0.22 + grain, 0.35, 0.98);
        staticScene[idx] = inMortar ? MORTAR : pick(STONE, lum, x, y, 0.35);
      } else {
        // Running-bond coursed ashlar limestone masonry blocks!
        const wy = y - (wallTop + 7);
        const course = Math.floor(wy / courseH);
        const localY = wy % courseH;
        const blockW = 24;
        const offsetX = (course % 2) * 12 + (course * 7);
        const bx = (x + offsetX) % blockW;
        const blockId = Math.floor((x + offsetX) / blockW) + course * 31;
        const isMortar = localY === 0 || bx === 0 || bx === 1;
        if (isMortar) {
          staticScene[idx] = MORTAR;
        } else {
          const tint = (hash2(blockId, course) - 0.5) * 0.20;
          const topLit = localY < 3 ? 0.16 : 0;
          const botShade = localY > courseH - 3 ? -0.18 : 0;
          const grit = (smoothNoise(x * 0.3, y * 0.3) - 0.5) * 0.12;
          // Dappled soft leaf shadow cast across top-left wall stones
          const leafShade = (x > 26 && x < 76 && wy < 20 && Math.sin(x * 0.2 + wy * 0.3) > 0) ? -0.16 : 0;
          const depthGrad = -(wy / 46) * 0.18;
          const lum = clamp(0.72 + tint + topLit + botShade + grit + leafShade + depthGrad, 0.15, 0.98);
          staticScene[idx] = pick(STONE, lum, x, y, 0.35);
        }
      }
      foliageFlag[idx] = 0;
    }
  }

  // Tiny wild olive-meadow grass tufts & tiny pebbles peeking along stone wall base
  for (let x = x0 + 6; x <= x1 - 6; x += 9) {
    const h = 3 + Math.floor(hash2(x, 77) * 5);
    for (let dy = 0; dy < h; dy++) {
      const py = wallTop + 44 - dy;
      const px = x + (dy % 2);
      if (mask[py * N + px] && py > 134 && py < 149) {
        staticScene[py * N + px] = dy > h * 0.5 ? OLIVE[5] : OLIVE[2];
      }
    }
  }

  // Puffy Mediterranean cumulus clouds drifting smoothly across cerulean sky!
  const cloudPuffs = [
    [28, 30, 18, 9], [46, 26, 22, 11], [62, 32, 15, 8],
    [118, 38, 16, 8], [134, 34, 20, 10], [148, 39, 14, 7]
  ];

  // Crisp double-bevel miniature diorama frame border
  const borderBuf = new Uint32Array(N * N);
  const borderMask = new Uint8Array(N * N);
  for (let y = y0 - 2; y <= y1 + 2; y++) {
    for (let x = x0 - 2; x <= x1 + 2; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
          mask[i - 2] || mask[i + 2] || mask[i - 2 * N] || mask[i + 2 * N]) {
        borderBuf[i] = y < 56 ? BORDER_HI : BORDER;
        borderMask[i] = 1;
      }
    }
  }

  // Pre-build ramp index map for fast breezy olive silver shimmer
  const oliveIdxMap = new Map();
  OLIVE.forEach((c, i) => oliveIdxMap.set(c, i));

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const ph = (t / P) * Math.PI * 2;
    out.set(staticScene);

    // 1. Slow drifting cumulus clouds clipped strictly inside rounded diorama sky
    const drift = (t / P) * 140;
    for (const [cx0, cy0, rx, ry] of cloudPuffs) {
      let cx = ((cx0 + drift) % 168) - 2;
      for (let y = Math.floor(cy0 - ry); y <= Math.ceil(cy0 + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          if (x < x0 || x > x1 || y < y0 || y > 76) continue;
          const idx = y * N + x;
          if (!mask[idx] || foliageFlag[idx]) continue;
          // Ensure clouds sit strictly behind trees & sky only
          if (staticScene[idx] !== SKY[0] && staticScene[idx] !== SKY[1] && staticScene[idx] !== SKY[2] &&
              staticScene[idx] !== SKY[3] && staticScene[idx] !== SKY[4] && staticScene[idx] !== SKY[5]) continue;
          const u = (x - cx) / rx, v = (y - cy0) / ry;
          if (u * u + v * v > 1.0) continue;
          const lum = clamp(0.86 - v * 0.34 - (u * u + v * v) * 0.22, 0.08, 0.99);
          out[idx] = pick(CLOUD, lum, x, y, 0.35);
        }
      }
    }

    // 2. Dry Mediterranean noon breeze rippling silver highlights across olive leaves!
    const gustWave = (t / P) * 160;
    for (let y = 34; y <= 104; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!foliageFlag[i]) continue;
        const w = Math.sin((x - gustWave) * 0.14 + y * 0.18 + Math.sin(ph) * 0.6);
        if (w > 0.62) {
          const cur = oliveIdxMap.get(staticScene[i]);
          if (cur !== undefined) {
            out[i] = OLIVE[Math.min(OLIVE.length - 1, cur + (w > 0.85 ? 2 : 1))];
          }
        }
      }
    }

    // 3. Apply crisp outer rounded-rect diorama frame border
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const i = y * N + x;
        if (borderMask[i]) out[i] = borderBuf[i];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_olive_grove_noon_hi;
}
]);
