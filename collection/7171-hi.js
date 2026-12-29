window.pixelBatch("7171-hi",[
function(){
const pyrite_sun_mineral_disc_hi = (() => {
  // 放射状に輝く黄鉄鉱の太陽円盤　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.52) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + b * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const SHALE = R("#141926", "#1d2436", "#273047", "#34405c", "#445373", "#56678c", "#6c7fa6", "#879bc2");
  const GOLD = R("#38230b", "#543612", "#754e17", "#996a1f", "#bd8a26", "#d9aa34", "#edc64b", "#f7dd6f", "#fff09c", "#fff8cc", "#ffffff");
  const BRONZE = R("#2d1e0f", "#452d14", "#61401a", "#825722", "#a8732d");
  const OUT_ROCK = hex("#181524");
  const OUT_ROCK_HI = hex("#3a4259");
  const OUT_GOLD_D = hex("#36200d");
  const OUT_GOLD_M = hex("#593714");
  const CW = hex("#ffffff");
  const CY = hex("#fff3ad");
  const QUARTZ = hex("#9bb0cf");

  const cx = 82, cy = 82;
  const rockBuf = new Uint32Array(N * N);
  const rockMask = new Uint8Array(N * N);

  // Build layered fractured dark slate shale matrix slab behind the pyrite disc
  const rockPoly = [
    [22, 74], [26, 51], [36, 33], [49, 25], [65, 20], [84, 18],
    [106, 21], [122, 28], [134, 42], [142, 62], [144, 82], [141, 104],
    [131, 124], [114, 136], [93, 141], [72, 143], [52, 138], [36, 127],
    [26, 111], [21, 92]
  ];
  function inPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const nEdge = (snoise(x * 0.085, y * 0.085) - 0.5) * 6.5;
      const wx = x + nEdge * 0.6;
      const wy = y + nEdge;
      if (!inPoly(wx, wy, rockPoly)) continue;
      const idx = y * N + x;
      rockMask[idx] = 1;
      const u = (x - cx) / 68;
      const v = (y - cy) / 68;
      const strata = Math.sin(y * 0.16 + x * 0.05 + snoise(x * 0.07, y * 0.07) * 2.6);
      const step = Math.floor((strata + 1) * 2.4) / 4.8;
      const fine = hash2(x, y) * 0.14;
      const flake = snoise(x * 0.24, y * 0.24) * 0.18;
      // Cleavage shelf ridges on left/upper and shadow bottom-right
      let l = 0.42 - 0.26 * u - 0.30 * v + (step - 0.5) * 0.28 + flake + fine - 0.10;
      if (Math.abs(strata - 0.55) < 0.11) l += 0.18;
      if (Math.abs(strata + 0.62) < 0.09) l -= 0.18;
      // Rim depth bevel on lower/right shale slab thickness
      if (y > 128 || x > 134) l -= 0.20;
      // Tiny quartz micro-inclusions in shale
      const qv = snoise(x * 0.22 + 9.2, y * 0.09 - 3.1);
      if (qv > 0.87 && flake > 0.11 && (x < 40 || x > 124 || y < 34 || y > 130)) {
        rockBuf[idx] = QUARTZ;
      } else {
        rockBuf[idx] = pick(SHALE, l, x, y, 0.58);
      }
    }
  }

  // Add subtle lower shale stepped terrace shadow directly behind the pyrite sun
  for (let y = 84; y < 142; y++) {
    for (let x = 22; x < 142; x++) {
      const idx = y * N + x;
      if (!rockMask[idx]) continue;
      const dx = (x - cx) / 61;
      const dy = (y - (cy + 5.5)) / 54;
      const d = Math.hypot(dx, dy);
      if (d > 0.88 && d < 1.04 && dy > -0.1) {
        rockBuf[idx] = pick(SHALE, 0.12 + hash2(x, y) * 0.08, x, y, 0.4);
      }
    }
  }

  // Selective rock outline
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (rockMask[i]) continue;
      if (rockMask[i - 1] === 1 || rockMask[i + 1] === 1 || rockMask[i - N] === 1 || rockMask[i + N] === 1) {
        rockBuf[i] = y < 52 && x < 110 ? OUT_ROCK_HI : OUT_ROCK;
        rockMask[i] = 2;
      }
    }
  }

  // Precompute 56 radiating metallic pyrite crystal blades
  const RAYS = 56;
  const rayLen = new Float32Array(RAYS);
  const rayWidth = new Float32Array(RAYS);
  const rayTilt = new Float32Array(RAYS);
  for (let i = 0; i < RAYS; i++) {
    const r1 = hash2(i, 17);
    const r2 = hash2(i, 53);
    const r3 = hash2(i, 97);
    rayLen[i] = 0.86 + r1 * 0.21;
    rayWidth[i] = 0.78 + r2 * 0.34;
    rayTilt[i] = (r3 - 0.5) * 0.45;
  }

  // Flat-domed pyrite disc mask + underside thickness edge
  const discRx = 58.5, discRy = 51.5;
  const sideMask = new Uint8Array(N * N);
  const discPixels = [];
  const baseDiscBuf = new Uint32Array(N * N);
  const discMask = new Uint8Array(N * N);

  // Underside thickness band of the pyrite sun disc (3D relief seated on shale)
  for (let y = Math.floor(cy + 6); y <= Math.ceil(cy + discRy + 12); y++) {
    for (let x = Math.floor(cx - discRx - 6); x <= Math.ceil(cx + discRx + 6); x++) {
      const dx = x - cx;
      const dy = (y - (cy + 5.8)) * (discRx / discRy);
      const dist = Math.hypot(dx, dy);
      let ang = Math.atan2(dy, dx);
      if (ang < 0) ang += Math.PI * 2;
      if (ang < 0.08 || ang > Math.PI - 0.08) continue;
      const idxF = (ang / (Math.PI * 2)) * RAYS;
      const i0 = Math.floor(idxF) % RAYS;
      const frac = idxF - Math.floor(idxF);
      const tooth = 1 - Math.abs(frac - 0.5) * 2;
      const maxR = discRx * (0.85 + 0.145 * rayLen[i0] * (0.45 + 0.55 * tooth));
      if (dist <= maxR && dist >= maxR - 9.5) {
        const i = y * N + x;
        sideMask[i] = 1;
        const rib = Math.cos(ang * RAYS * 0.5);
        const l = clamp(0.28 - (dx / discRx) * 0.24 + rib * 0.16, 0, 1);
        baseDiscBuf[i] = pick(BRONZE, l, x, y, 0.45);
      }
    }
  }

  // Main disc static geometry & base lighting + flat typed arrays for fast per-frame shimmer
  const discMax = 14000;
  const dIdx = new Uint32Array(discMax);
  const dAng = new Float32Array(discMax);
  const dBaseL = new Float32Array(discMax);
  const dCrest = new Float32Array(discMax);
  const dValley = new Uint8Array(discMax);
  const dCore = new Uint8Array(discMax);
  const dB = new Float32Array(discMax);
  let dCount = 0;

  for (let y = Math.floor(cy - discRy - 9); y <= Math.ceil(cy + discRy + 9); y++) {
    for (let x = Math.floor(cx - discRx - 9); x <= Math.ceil(cx + discRx + 9); x++) {
      const dx = x - cx;
      const dy = (y - cy) * (discRx / discRy);
      const dist = Math.hypot(dx, dy);
      let ang = Math.atan2(dy, dx);
      if (ang < 0) ang += Math.PI * 2;

      const idxF = (ang / (Math.PI * 2)) * RAYS;
      const i0 = Math.floor(idxF) % RAYS;
      const frac = idxF - Math.floor(idxF);
      const ridgePos = frac - 0.5;
      const spike = 1 - Math.abs(ridgePos) * 2;
      const maxR = discRx * (0.85 + 0.145 * rayLen[i0] * (0.38 + 0.62 * Math.pow(spike, 0.85)));
      if (dist > maxR) continue;

      const i = y * N + x;
      discMask[i] = 1;
      const rn = dist / discRx;
      const side = ridgePos < 0 ? -1 : 1;
      const facetSlope = side * (0.28 + rayTilt[i0] * 0.2);
      const crestSharp = Math.pow(spike, 2.6);
      const microStr = Math.sin(rn * 54 + i0 * 1.9) * 0.045;
      const grain = (hash2(x, y) - 0.5) * 0.055;
      const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, rn * rn * 0.94)));
      const nx = dx / discRx, ny = dy / discRx;

      let baseL = 0.36 - 0.22 * nx - 0.26 * ny + 0.16 * dome + facetSlope * 0.42 * (rn > 0.12 ? 1 : 0.25);
      baseL += crestSharp * 0.18 + microStr + grain;
      if (Math.abs(ridgePos) > 0.43 && rn > 0.16) baseL -= 0.28;
      if (rn > 0.22 && rn < 0.275) baseL -= 0.15;
      if (rn > 0.56 && rn < 0.60) baseL -= 0.06;
      if (rn > 0.86) baseL -= 0.14 * ((rn - 0.86) / 0.16);
      if (rn < 0.20) {
        const coreB = Math.cos(rn / 0.20 * Math.PI * 0.5);
        baseL = 0.50 - 0.24 * nx - 0.24 * ny + coreB * 0.26 + Math.cos(ang * 12) * 0.06;
      }
      dIdx[dCount] = i;
      dAng[dCount] = ang;
      dBaseL[dCount] = baseL;
      dCrest[dCount] = 0.28 + 0.72 * crestSharp;
      dValley[dCount] = Math.abs(ridgePos) > 0.43 && rn > 0.16 ? 1 : 0;
      dCore[dCount] = rn < 0.19 ? 1 : 0;
      dB[dCount] = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
      dCount++;
    }
  }
  const LUT_N = 256;
  const beamLut = new Float32Array(LUT_N);
  for (let k = 0; k < LUT_N; k++) {
    const a = (k / LUT_N) * Math.PI * 2;
    const ca = Math.cos(a);
    const b1 = Math.pow(Math.max(0, ca), 14);
    const b2 = Math.pow(Math.max(0, -ca), 18) * 0.85;
    beamLut[k] = b1 > b2 ? b1 : b2;
  }
  const goldLen = GOLD.length;

  // Build static composite background (rock + bronze disc rim + selective dark outline around disc)
  const staticBg = new Uint32Array(N * N);
  staticBg.set(rockBuf);
  for (let i = 0; i < N * N; i++) {
    if (sideMask[i]) staticBg[i] = baseDiscBuf[i];
  }
  const discOut = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (discMask[i]) continue;
      if (discMask[i - 1] || discMask[i + 1] || discMask[i - N] || discMask[i + N]) {
        staticBg[i] = y > 95 ? OUT_GOLD_D : OUT_GOLD_M;
        discOut[i] = 1;
      } else if (!sideMask[i] && (sideMask[i - 1] || sideMask[i + 1] || sideMask[i - N] || sideMask[i + N])) {
        staticBg[i] = OUT_GOLD_D;
      }
    }
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < N - 3 && y < N - 3) out[y * N + x] = c;
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    // Crisp dark halo for high contrast on gold
    for (let k = -r; k <= r; k++) {
      px(x + k, y - 1, OUT_GOLD_M); px(x + k, y + 1, OUT_GOLD_M);
      px(x - 1, y + k, OUT_GOLD_M); px(x + 1, y + k, OUT_GOLD_M);
    }
    px(x, y, CW);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? col : CW;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
    if (r >= 4) {
      px(x - 1, y - 1, CW); px(x + 1, y - 1, CW);
      px(x - 1, y + 1, CW); px(x + 1, y + 1, CW);
      px(x - 2, y - 2, col); px(x + 2, y - 2, col);
      px(x - 2, y + 2, col); px(x + 2, y + 2, col);
    }
  }

  const glints = [
    [0, 128, 72, 6], [6, 114, 114, 5], [12, 81, 127, 6],
    [18, 43, 110, 5], [24, 33, 76, 6], [30, 52, 42, 5],
    [36, 86, 36, 6], [42, 120, 48, 5], [16, 76, 78, 4], [40, 88, 84, 4]
  ];

  function drawRayHighlight(ang, r0, r1, c) {
    const steps = Math.ceil((r1 - r0));
    const ca = Math.cos(ang), sa = Math.sin(ang) * (discRy / discRx);
    for (let k = 0; k <= steps; k++) {
      const rr = r0 + k;
      px(cx + ca * rr, cy + sa * rr, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sweep = (f / 48) * Math.PI * 2;
    const coreMod = Math.sin(sweep * 2) * 0.06;
    const sweepLutOff = Math.round((f / 48) * LUT_N);
    const invTau = LUT_N / (Math.PI * 2);
    out.set(staticBg);

    for (let p = 0; p < dCount; p++) {
      const li = ((Math.floor(dAng[p] * invTau) - sweepLutOff) & 255);
      const sw = beamLut[li] * dCrest[p];
      let l = dBaseL[p] + sw * (dValley[p] ? 0.25 : 0.74);
      if (dCore[p]) l += coreMod;
      if (l > 0.96) {
        out[dIdx[p]] = CW;
      } else {
        const ci = Math.floor((l < 0 ? 0 : l > 0.999 ? 0.999 : l) * goldLen + dB[p]);
        out[dIdx[p]] = GOLD[ci < 0 ? 0 : ci >= goldLen ? goldLen - 1 : ci];
      }
    }

    // Crisp sequential golden streak glints shooting out along crystal ridges
    for (let i = 0; i < RAYS; i += 2) {
      const ang = ((i + 0.5) / RAYS) * Math.PI * 2;
      let da = ang - sweep;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      const hit = Math.max(
        Math.pow(Math.max(0, Math.cos(da)), 18),
        Math.pow(Math.max(0, Math.cos(da - Math.PI)), 22)
      );
      if (hit > 0.42) {
        const rMax = discRx * (0.85 + 0.14 * rayLen[i]);
        const rStart = 12 + (1 - hit) * 14;
        drawRayHighlight(ang, rStart, rMax - 1, hit > 0.76 ? CW : CY);
      }
    }

    // Center crystal nucleus gleam
    px(cx - 3, cy - 3, CW); px(cx - 2, cy - 3, CW);
    px(cx - 3, cy - 2, CY); px(cx + 1, cy - 2, CY);

    // Sequential sharp star sparkles at crystal tips
    for (const [at, gx, gy, mr] of glints) {
      const dt = (f - at + 48) % 48;
      if (dt < 8) {
        const r = [0, 2, 4, mr, mr, 4, 2, 0][dt];
        if (r > 0) star(gx, gy, r, CY);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pyrite_sun_mineral_disc_hi;
},
function(){
const electric_desk_mug_warmer_hi = (() => {
  // 飲み物を保つ卓上カップ保温器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayerVal(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.52) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayerVal(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const CK = hex("#221728");
  const OUT_W = hex("#321a12");
  const OUT_B = hex("#162340");
  const CW = hex("#ffffff");
  const WOOD = R("#31170c", "#472313", "#61321b", "#7d4324", "#9c5932", "#ba7444", "#d69460", "#ebb885", "#f7d4aa");
  const PLATE = R("#14131c", "#1e1d29", "#2a2838", "#38364a", "#4a485f", "#605e78");
  const HEAT = R("#4d0d16", "#78131d", "#ab1c22", "#d93026", "#f25329", "#ff8338", "#ffb347", "#ffe07d", "#fff5c2");
  const MUG = R("#0f1f40", "#173161", "#204785", "#2d62ab", "#4180cc", "#5da1e8", "#87c1f7", "#b7dcff", "#e0f2ff", "#ffffff");
  const MUG_WARM = R("#2d1936", "#4a2442", "#6e3147", "#99424b", "#c45a4f");
  const COFFEE = R("#1c0d09", "#2e1610", "#452218", "#613121", "#82452d", "#a66241", "#cc8a60", "#e6b88e");
  const CORD = R("#14131c", "#242230", "#363447", "#4d4a63", "#696682");
  const MIST_C = hex("#f4f8ff");
  const MIST_M = hex("#d8e6f7");
  const MIST_E = hex("#8ca2c4");

  const staticBuf = new Uint32Array(N * N);
  const heatPixels = [];
  const mugWarmPixels = [];
  const coffeePixels = [];
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function setTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(edge, thick = 1) {
    if (bx1 < bx0) return;
    for (let y = by0 - thick; y <= by1 + thick; y++) {
      for (let x = bx0 - thick; x <= bx1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) { staticBuf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) staticBuf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Braided dark power cord curling out right-rear from the wooden base
  for (let s = 0; s <= 120; s++) {
    const u = s / 120;
    const cxC = 114 + u * 35;
    const cyC = 122 + Math.sin(u * Math.PI * 1.15 - 0.15) * 9.5 + u * 3;
    const r = 3.6;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          const braid = Math.sin(s * 0.48 + dx * 0.5) * 0.16;
          const l = 0.52 - dy * 0.12 - dx * 0.04 + braid;
          setTmp(cxC + dx, cyC + dy, pick(CORD, l, Math.round(cxC + dx), Math.round(cyC + dy), 0.45));
        }
      }
    }
  }
  commit(CK, 2);

  // 2. Round walnut wooden coaster base (thick beveled disk with fine wavy wood grain)
  const wcx = 76, wcy = 118, wrx = 58, wry = 23;
  // Side cylinder wall
  for (let dy = 16; dy >= 0; dy--) {
    const taper = 1 - Math.max(0, (dy - 12) * 0.015);
    const rx = wrx * taper, ry = wry * taper;
    for (let y = Math.ceil(wcy + dy - ry); y <= Math.floor(wcy + dy + ry); y++) {
      const v = (y - (wcy + dy)) / ry;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(wcx - sx); x <= Math.floor(wcx + sx); x++) {
        const u = (x - wcx) / rx;
        const grain = Math.sin(y * 0.42 + snoise(x * 0.08, y * 0.18) * 3.8) * 0.12;
        const pore = (hash2(x, y) - 0.5) * 0.06;
        const bevel = dy < 3 ? 0.12 : dy > 13 ? -0.18 : 0;
        const l = 0.40 - u * 0.24 - dy * 0.016 + grain + pore + bevel;
        setTmp(x, y, pick(WOOD, l, x, y, 0.5));
      }
    }
  }
  // Top face of walnut wood rim
  for (let y = Math.ceil(wcy - wry); y <= Math.floor(wcy + wry); y++) {
    const v = (y - wcy) / wry;
    const sx = wrx * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(wcx - sx); x <= Math.floor(wcx + sx); x++) {
      const u = (x - wcx) / wrx;
      const ring = Math.sin((y - wcy) * 0.55 + Math.sin(x * 0.08) * 3.4 + snoise(x * 0.07, y * 0.07) * 2.5);
      const grain = ring * 0.11 + (hash2(x, y) - 0.5) * 0.05;
      const l = 0.64 - 0.20 * u - 0.24 * v + grain;
      setTmp(x, y, pick(WOOD, l, x, y, 0.5));
    }
  }
  // Front brass bezel ring recess around power LED
  for (let y = 138; y <= 146; y++) {
    for (let x = 70; x <= 82; x++) {
      const d = Math.hypot((x - 76) / 5.5, (y - 142) / 3.4);
      if (d <= 1) setTmp(x, y, d > 0.72 ? PLATE[3] : PLATE[0]);
    }
  }
  // Heating glass-ceramic plate + glowing ember ring metadata
  const prx = 48.5, pry = 18.5;
  for (let y = Math.ceil(wcy - 1 - pry); y <= Math.floor(wcy - 1 + pry); y++) {
    const v = (y - (wcy - 1)) / pry;
    const sx = prx * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(wcx - sx); x <= Math.floor(wcx + sx); x++) {
      const u = (x - wcx) / prx;
      const r = Math.hypot(u, v);
      const brushed = (hash2(x, y) - 0.5) * 0.06;
      setTmp(x, y, pick(PLATE, 0.26 - u * 0.10 - v * 0.14 + (1 - r) * 0.18 + brushed, x, y, 0.45));
      if (r > 0.60 && r <= 0.99) {
        heatPixels.push({ i: y * N + x, x, y, r, ang: Math.atan2(v, u) });
      }
    }
  }
  commit(OUT_W, 2);

  // 3. Curved glazed blue ceramic mug handle (right side)
  for (let s = 0; s <= 180; s++) {
    const a = -Math.PI * 0.48 + (s / 180) * Math.PI * 0.96;
    const hx = 100 + Math.cos(a) * 20.5;
    const hy = 86 + Math.sin(a) * 20.0;
    const hr = 6.2;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= hr * hr) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (hr * hr)));
          const l = 0.24 + 0.64 * Math.max(0, -0.35 * (dx / hr) - 0.62 * (dy / hr) + 0.7 * nz);
          setTmp(hx + dx, hy + dy, pick(MUG, l, Math.round(hx + dx), Math.round(hy + dy), 0.45));
        }
      }
    }
  }
  // Crisp highlight strip along top curve of handle
  for (let s = 18; s <= 62; s++) {
    const a = -Math.PI * 0.46 + (s / 180) * Math.PI * 0.96;
    setTmp(100 + Math.cos(a) * 21.8, 84 + Math.sin(a) * 19.6, MUG[8]);
  }
  commit(OUT_B, 2);

  // 4. Plump blue glazed ceramic mug body seated on plate
  const mcx = 76, yTop = 62, yBot = 113, mrx = 31.5;
  for (let y = yBot; y >= yTop; y--) {
    const hRatio = (y - yTop) / (yBot - yTop);
    const bulge = 1 + Math.sin(hRatio * Math.PI * 0.85) * 0.04 - Math.pow(hRatio, 4.5) * 0.08;
    const rx = mrx * bulge;
    const ry = 10.6 + hRatio * 1.6;
    for (let py = Math.ceil(y - ry); py <= Math.floor(y + ry); py++) {
      const v = (py - y) / ry;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let px0 = Math.ceil(mcx - sx); px0 <= Math.floor(mcx + sx); px0++) {
        const u = (px0 - mcx) / rx;
        const spec = Math.exp(-Math.pow((u + 0.46) * 4.8, 2)) * 0.44;
        const wheel = Math.sin(hRatio * 34) * 0.032;
        const speckle = hash2(px0, py) > 0.965 ? -0.10 : (hash2(px0, py) - 0.5) * 0.03;
        let l = 0.43 - 0.32 * u + spec - hRatio * 0.14 + wheel + speckle;
        // Decorative recessed ceramic band around upper body
        if (Math.abs(hRatio - 0.28) < 0.045) l += u < 0 ? 0.16 : -0.12;
        if (Math.abs(hRatio - 0.34) < 0.025) l -= 0.18;
        setTmp(px0, py, pick(MUG, l, px0, py, 0.48));
      }
    }
  }
  // Collect lower-front mug pixels that receive warm pulsing glow from heating ring
  for (let y = 98; y <= 122; y++) {
    for (let x = 44; x <= 108; x++) {
      const i = y * N + x;
      if (!tmp[i]) continue;
      const u = (x - mcx) / mrx;
      if (Math.abs(u) <= 0.95 && y > 103) {
        const fz = clamp((y - 103) / 18, 0, 1);
        mugWarmPixels.push({ i, x, y, u, strength: fz * (1 - Math.abs(u) * 0.45) });
      }
    }
  }

  // Thick glossy ceramic left-side highlight ribbon
  for (let y = 73; y <= 108; y++) {
    const u = Math.sin((y - 73) / 35 * Math.PI);
    setTmp(56, y, y < 95 ? CW : MUG[8]);
    setTmp(57, y, u > 0.2 ? MUG[8] : MUG[7]);
    setTmp(58, y, MUG[7]);
  }
  // Rounded thick ceramic drinking lip rim
  for (let y = Math.ceil(yTop - 12.2); y <= Math.floor(yTop + 12.2); y++) {
    const v = (y - yTop) / 12.2;
    const sx = (mrx + 1.2) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(mcx - sx); x <= Math.floor(mcx + sx); x++) {
      const u = (x - mcx) / (mrx + 1.2);
      setTmp(x, y, pick(MUG, 0.72 - 0.16 * u - 0.16 * v, x, y, 0.35));
    }
  }
  // Shaded inner ceramic wall
  for (let y = Math.ceil(yTop + 0.5 - 8.8); y <= Math.floor(yTop + 0.5 + 8.8); y++) {
    const v = (y - (yTop + 0.5)) / 8.8;
    const sx = (mrx - 4.8) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(mcx - sx); x <= Math.floor(mcx + sx); x++) {
      setTmp(x, y, pick(MUG, 0.18 + v * 0.24, x, y, 0.4));
    }
  }
  // Coffee liquid area coordinates
  const lcx = mcx, lcy = yTop + 2.8, lrx = mrx - 5.6, lry = 7.4;
  for (let y = Math.ceil(lcy - lry); y <= Math.floor(lcy + lry); y++) {
    const v = (y - lcy) / lry;
    const sx = lrx * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(lcx - sx); x <= Math.floor(lcx + sx); x++) {
      const u = (x - lcx) / lrx;
      const r = Math.hypot(u, v);
      coffeePixels.push({ i: y * N + x, x, y, u, v, r });
    }
  }
  // Front rim specular crest
  for (let x = 55; x <= 90; x++) {
    const u = (x - mcx) / mrx;
    setTmp(x, Math.round(yTop + Math.sqrt(Math.max(0, 1 - u * u)) * 10.6), MUG[8]);
  }
  commit(OUT_B, 2);

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < N - 3 && y < N - 3) out[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const glow = clamp(0.54 + 0.34 * Math.sin(t) + 0.14 * Math.sin(t * 2 + 0.6), 0, 1);

    out.set(staticBuf);

    // Heating ring glowing smoothly in rich ember red-orange-yellow
    for (let k = 0; k < heatPixels.length; k++) {
      const p = heatPixels[k];
      if (p.r >= 0.72 && p.r <= 0.96) {
        const ringProfile = 1 - Math.abs((p.r - 0.84) / 0.12);
        const pulse = 0.42 + glow * 0.44 + ringProfile * 0.18 + Math.sin(t + p.ang * 2) * 0.06;
        out[p.i] = pick(HEAT, pulse, p.x, p.y, 0.34);
      } else if (p.r < 0.72) {
        const spill = (p.r - 0.60) / 0.12 * glow * 0.56;
        if (spill > 0.12) out[p.i] = pick(HEAT, spill, p.x, p.y, 0.45);
      } else {
        const rimGlow = (1 - (p.r - 0.96) / 0.04) * glow * 0.45;
        if (rimGlow > 0.1) out[p.i] = pick(HEAT, rimGlow, p.x, p.y, 0.4);
      }
    }

    // Power indicator LED on front rim
    const ledBase = glow > 0.65 ? HEAT[7] : glow > 0.42 ? HEAT[5] : HEAT[3];
    for (let y = 140; y <= 144; y++) {
      for (let x = 73; x <= 79; x++) {
        if (Math.hypot((x - 76) / 3.2, (y - 142) / 2.2) <= 1) out[y * N + x] = ledBase;
      }
    }
    out[141 * N + 74] = CW; out[141 * N + 75] = HEAT[8];

    // Warm bounce reflection cast onto lower curved mug base
    if (glow > 0.30) {
      for (let k = 0; k < mugWarmPixels.length; k++) {
        const p = mugWarmPixels[k];
        const amt = p.strength * (glow - 0.25) * 1.15;
        if (amt > bayerVal(p.x, p.y) * 0.95) {
          out[p.i] = pick(MUG_WARM, 0.32 + amt * 0.48, p.x, p.y, 0.38);
        }
      }
    }

    // Rich dark coffee surface with gentle concentric ripples & crema rim
    for (let k = 0; k < coffeePixels.length; k++) {
      const p = coffeePixels[k];
      const ripple = Math.sin(p.r * 13 - t * 2) * 0.10;
      const crema = p.r > 0.78 ? (p.r - 0.78) * 1.45 : 0;
      const l = 0.38 - 0.18 * p.u - 0.18 * p.v + ripple + crema;
      out[p.i] = pick(COFFEE, l, p.x, p.y, 0.42);
    }
    // Coffee surface specular gleam
    for (let x = 58; x <= 68; x++) putPx(x, 63 + (x > 64 ? 1 : 0), COFFEE[7]);
    putPx(59, 64, CW); putPx(60, 64, CW);

    // 3 soft billowing opaque steam plumes rising gracefully (well inside top margin)
    const plumes = [
      { bx: 61, by: 54, h: 30, ph: 0 },
      { bx: 76, by: 51, h: 37, ph: 1.9 },
      { bx: 92, by: 55, h: 29, ph: 3.7 }
    ];
    const mistMask = [];
    for (const pl of plumes) {
      for (let k = 0; k < pl.h; k++) {
        const u = k / pl.h;
        const cycle = ((k * 0.42 - f * 0.5 + pl.ph * 2) % 12 + 12) % 12;
        if (cycle >= 8.2) continue;
        const sx = pl.bx + Math.sin(k * 0.19 - t * 2 + pl.ph) * (3.2 + u * 3.8);
        const sy = pl.by - k;
        const w = Math.max(1, Math.round((1.6 + Math.sin(u * Math.PI) * 2.2) * (1 - u * 0.3)));
        for (let dx = -w; dx <= w; dx++) {
          mistMask.push([Math.round(sx + dx), Math.round(sy), Math.abs(dx) < w ? 1 : 0]);
        }
      }
    }
    for (const [mx, my] of mistMask) {
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + ox, y = my + oy;
        if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && !out[y * N + x]) out[y * N + x] = MIST_E;
      }
    }
    for (const [mx, my, core] of mistMask) {
      if (mx >= 4 && my >= 4 && mx < N - 4 && my < N - 4) out[my * N + mx] = core ? MIST_C : MIST_M;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_desk_mug_warmer_hi;
},
function(){
const drag_reorder_cards_ui_hi = (() => {
  // カード順序を入れ替える二段札UI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const CK = hex("#202438");
  const CW = hex("#ffffff");
  const SHADOW = hex("#3b4966");
  const TRACK = hex("#7ba3db");
  const TRACK_HI = hex("#cce2ff");
  const ARR = R("#28559e", "#3e78cc", "#64a0ed", "#a8d2ff");
  const SPK = R("#ffca3a", "#ffe978", "#ffffff");

  const CARD_W = 94, CARD_H = 42, CARD_R = 11;

  function buildCard(cfg) {
    const w = CARD_W + 6, h = CARD_H + 10;
    const buf = new Uint32Array(w * h);
    const mask = new Uint8Array(w * h);
    const ox = 3, oy = 3;

    function put(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 0 && y >= 0 && x < w && y < h && c) { buf[y * w + x] = c; mask[y * w + x] = 1; }
    }
    function rrect(x0, y0, rw, rh, rad, fn) {
      for (let j = 0; j < rh; j++) {
        for (let i = 0; i < rw; i++) {
          const dx = i < rad ? rad - i - 0.5 : i >= rw - rad ? i - (rw - rad) + 0.5 : 0;
          const dy = j < rad ? rad - j - 0.5 : j >= rh - rad ? j - (rh - rad) + 0.5 : 0;
          if (dx * dx + dy * dy <= rad * rad) put(x0 + i, y0 + j, typeof fn === "function" ? fn(i, j, rw, rh) : fn);
        }
      }
    }
    function circ(cx, cy, r, fn) {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) put(cx + dx, cy + dy, typeof fn === "function" ? fn(dx, dy, d) : fn);
        }
      }
    }

    // Thick bottom 3D bevel lip
    rrect(ox, oy + 5, CARD_W, CARD_H, CARD_R, (i, j) => {
      return i < 20 ? cfg.lip[1] : i > CARD_W - 22 ? cfg.lip[0] : cfg.lip[0];
    });
    // Main card body with smooth satin diagonal sheen & micro-grain
    rrect(ox, oy, CARD_W, CARD_H - 1, CARD_R, (i, j) => {
      if (j === 0) return cfg.body[cfg.body.length - 1];
      if (j === 1 && i > 6 && i < CARD_W - 7) return cfg.topRim;
      if (j >= CARD_H - 4) return cfg.body[0];
      const u = i / CARD_W, v = j / CARD_H;
      const sheen = Math.exp(-Math.pow((u * 0.8 + v * 0.5 - 0.42) * 5.2, 2)) * 0.24;
      const l = 0.78 - v * 0.56 - u * 0.14 + sheen;
      return pick(cfg.body, l, i, j, 0.36);
    });
    // Subtle inner highlight border on top-left corner
    for (let i = 10; i < CARD_W - 14; i++) put(ox + i, oy + 2, CW);

    // Recessed 6-dot tactile drag grip handle on left
    for (let gy = 0; gy < 3; gy++) {
      for (let gx = 0; gx < 2; gx++) {
        const px = ox + 13 + gx * 8;
        const py = oy + 12 + gy * 10;
        circ(px, py + 1, 2.5, cfg.gripShadow);
        circ(px, py, 2.3, (dx, dy) => dy < -0.5 ? cfg.gripHi : cfg.grip);
      }
    }
    // Crisp recessed badge icon square (gold diamond or coral heart)
    rrect(ox + 29, oy + 10, 23, 23, 6, cfg.badgeWell);
    rrect(ox + 30, oy + 11, 21, 20, 5, (i, j) => {
      const l = 0.86 - j * 0.032 - i * 0.015;
      return pick(cfg.icon, l, i, j, 0.34);
    });
    // Inner simple crisp geometric emblem (zero text)
    if (cfg.emblem === "diamond") {
      for (let dy = -5; dy <= 5; dy++) {
        const w = Math.max(0, 5 - Math.abs(dy));
        for (let dx = -w; dx <= w; dx++) {
          put(ox + 40 + dx, oy + 20 + dy, (dy < 0 && dx <= 0) ? CW : (dy + dx > 3) ? hex("#fff0a8") : hex("#fff8d1"));
        }
      }
    } else {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const ax = Math.abs(dx), y = dy;
          const ok = (ax + y < 6) && ((y <= 0 && Math.hypot(ax - 2.3, y + 1.5) < 2.8) || (y > 0 && ax <= 5 - y));
          if (ok) put(ox + 40 + dx, oy + 20 + dy, dy < -1 ? CW : hex("#ffdbe2"));
        }
      }
    }

    // Rounded textless placeholder bars (clean UI hierarchy)
    rrect(ox + 57, oy + 11, 22, 7, 3, (i, j) => j < 2 ? cfg.bar1Hi : cfg.bar1);
    rrect(ox + 57, oy + 23, 16, 6, 3, (i, j) => j < 2 ? cfg.bar2Hi : cfg.bar2);

    // Right status gem pill with bevel ring & specular dot
    circ(ox + 85, oy + 20, 4.4, cfg.dotWell);
    circ(ox + 85, oy + 20, 3.4, (dx, dy) => pick(cfg.dot, 0.72 - dx * 0.12 - dy * 0.16, dx, dy, 0.25));
    put(ox + 84, oy + 18, CW);

    // Selective 2px rounded outline around card silhouette
    const outBuf = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (mask[i]) { outBuf[i] = buf[i]; continue; }
        let hit = false;
        for (let k = -2; k <= 2 && !hit; k++) {
          for (let j = -2; j <= 2 && !hit; j++) {
            if (Math.abs(k) + Math.abs(j) > 2) continue;
            const nx = x + k, ny = y + j;
            if (nx >= 0 && ny >= 0 && nx < w && ny < h && mask[ny * w + nx]) hit = true;
          }
        }
        if (hit) outBuf[i] = y < oy + 10 ? cfg.edgeHi : cfg.edgeD;
      }
    }
    return { w, h, buf: outBuf, mask };
  }

  const blueCard = buildCard({
    body: R("#1c4a8c", "#245ca8", "#3070c4", "#4286db", "#589ced", "#75b6f7", "#99cdfc"),
    lip: R("#123163", "#194385"),
    topRim: hex("#c2e2ff"),
    edgeD: hex("#102247"),
    edgeHi: hex("#1d3d73"),
    grip: hex("#c2e0ff"),
    gripHi: hex("#eef7ff"),
    gripShadow: hex("#163a70"),
    badgeWell: hex("#173c73"),
    icon: R("#b8750b", "#d99616", "#f2bc2e", "#ffdc57", "#fff08c"),
    bar1: hex("#e0f0ff"),
    bar1Hi: hex("#ffffff"),
    bar2: hex("#94c2f7"),
    bar2Hi: hex("#c2dfff"),
    dotWell: hex("#16386b"),
    dot: R("#1c9969", "#34cf8c", "#74f2b5", "#c9ffe2"),
    emblem: "diamond"
  });

  const whiteCard = buildCard({
    body: R("#aab8cf", "#bcc9de", "#cfdaeb", "#dfe8f5", "#edf3fc", "#f7faff", "#ffffff"),
    lip: R("#7183a3", "#889ab8"),
    topRim: hex("#ffffff"),
    edgeD: hex("#2d3954"),
    edgeHi: hex("#4d5e80"),
    grip: hex("#7285a6"),
    gripHi: hex("#9fb0cc"),
    gripShadow: hex("#e6eef8"),
    badgeWell: hex("#b8c7de"),
    icon: R("#a82240", "#cf3454", "#f05471", "#ff8298", "#ffb3bf"),
    bar1: hex("#455778"),
    bar1Hi: hex("#617599"),
    bar2: hex("#8d9fb8"),
    bar2Hi: hex("#b0bfd4"),
    dotWell: hex("#a8b7cf"),
    dot: R("#20529e", "#3a78d1", "#6da8f2", "#b8dbff"),
    emblem: "heart"
  });

  function stampCard(card, x, y, drawShadow) {
    x = Math.round(x); y = Math.round(y);
    if (drawShadow > 0.1) {
      const sx = x + Math.round(3 + drawShadow * 4);
      const sy = y + Math.round(5 + drawShadow * 5);
      for (let j = 0; j < card.h; j++) {
        for (let i = 0; i < card.w; i++) {
          if (!card.mask[j * card.w + i]) continue;
          const tx = sx + i, ty = sy + j;
          if (tx >= 4 && ty >= 4 && tx < N - 4 && ty < N - 4) {
            if (((tx + ty) & 1) === 0 || drawShadow > 0.45) out[ty * N + tx] = SHADOW;
          }
        }
      }
    }
    for (let j = 0; j < card.h; j++) {
      for (let i = 0; i < card.w; i++) {
        const c = card.buf[j * card.w + i];
        if (!c) continue;
        const tx = x + i, ty = y + j;
        if (tx >= 4 && ty >= 4 && tx < N - 4 && ty < N - 4) out[ty * N + tx] = c;
      }
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) out[y * N + x] = c;
  }

  function drawGuideArrow(cx, cy, dir) {
    cx = Math.round(cx); cy = Math.round(cy);
    tmp.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    function setT(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 5 || y < 5 || x >= N - 5 || y >= N - 5) return;
      tmp[y * N + x] = c;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    // Stem
    for (let j = 2; j <= 16; j++) {
      const yy = cy - dir * j;
      for (let i = -2; i <= 2; i++) setT(cx + i, yy, i === -2 ? ARR[3] : i > 0 ? ARR[0] : ARR[2]);
    }
      // Arrowhead
    for (let k = 0; k <= 6; k++) {
      const yy = cy + dir * (5 - k);
      for (let i = -k; i <= k; i++) {
        setT(cx + i, yy, Math.abs(i) === k && dir < 0 ? ARR[3] : i > k * 0.4 ? ARR[0] : ARR[2]);
      }
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) out[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) out[i] = CK;
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      putPx(cx + k, cy - 1, ARR[0]); putPx(cx + k, cy + 1, ARR[0]);
      putPx(cx - 1, cy + k, ARR[0]); putPx(cx + 1, cy + k, ARR[0]);
    }
    putPx(cx, cy, SPK[2]);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? SPK[0] : k === r - 2 ? SPK[1] : SPK[2];
      putPx(cx - k, cy, c); putPx(cx + k, cy, c);
      putPx(cx, cy - k, c); putPx(cx, cy + k, c);
    }
  }

  function easeInOut(u) {
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);

    const baseX = 32;
    const topY = 32;
    const botY = 82;

    // Subtle vertical slot guide rail dots on left & right flanks
    for (let y = 42; y <= 120; y += 9) {
      for (let d = 0; d < 4; d++) {
        putPx(22, y + d, TRACK_HI); putPx(23, y + d, TRACK);
        putPx(140, y + d, TRACK); putPx(141, y + d, TRACK_HI);
      }
    }
    // Small socket anchor brackets marking slot positions
    for (const sy of [37, 86]) {
      for (let k = 0; k < 5; k++) {
        putPx(27, sy + k, TRACK); putPx(28, sy + k, TRACK_HI);
        putPx(135, sy + k, TRACK_HI); putPx(136, sy + k, TRACK);
      }
    }

    // 48-frame reorder cycle with smooth circular arcs & crisp settle bounce
    let p = 0, arcDir = 1, liftB = 0;
    if (f < 5) {
      p = 0;
    } else if (f < 21) {
      const u = easeInOut((f - 5) / 16);
      p = u; arcDir = 1; liftB = Math.sin(u * Math.PI);
    } else if (f < 29) {
      p = 1;
    } else if (f < 45) {
      const u = easeInOut((f - 29) / 16);
      p = 1 - u; arcDir = -1; liftB = Math.sin(u * Math.PI);
    } else {
      p = 0;
    }

    const sArc = Math.sin(p * Math.PI);
    const bounce1 = f >= 21 && f < 25 ? [0, -3, 2, 0][f - 21] : 0;
    const bounce2 = f >= 45 && f < 48 ? [0, -2, 0][f - 45] : 0;
    const bounce = bounce1 + bounce2;

    const bx = baseX - arcDir * sArc * 10;
    const by = topY + (botY - topY) * p - liftB * 4 + (p > 0.5 ? bounce : -bounce);
    const wx = baseX + arcDir * sArc * 10;
    const wy = botY - (botY - topY) * p + (p > 0.5 ? -bounce : bounce);

    // Direction guide arrows appear brightly while swapping
    if (liftB > 0.22) {
      drawGuideArrow(17, 82, arcDir > 0 ? 1 : -1);
      drawGuideArrow(146, 82, arcDir > 0 ? -1 : 1);
    }

    // Depth layering: lifted moving blue card always draws clearly in front
    if (liftB > 0.05 || p < 0.5) {
      stampCard(whiteCard, wx, wy, 0);
      stampCard(blueCard, bx, by, liftB);
    } else {
      stampCard(blueCard, bx, by, 0);
      stampCard(whiteCard, wx, wy, 0);
    }

    // Completion gold sparkles
    const dt1 = (f - 21 + 48) % 48;
    if (dt1 < 6) drawSparkle(134, 34, [0, 3, 5, 5, 3, 0][dt1]);
    const dt2 = (f - 45 + 48) % 48;
    if (dt2 < 6) drawSparkle(30, 34, [0, 3, 5, 5, 3, 0][dt2]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drag_reorder_cards_ui_hi;
},
function(){
const cast_iron_garden_bench_hi = (() => {
  // 蔦模様の白い鉄製ガーデンベンチ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);
  const ironMap = new Uint8Array(N * N);
  const baseIdx = new Uint8Array(N * N);
  const fixedMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const CK = hex("#262f42");
  const OUT_IRON = hex("#3f4c66");
  const IRON = R("#5a6780", "#76859e", "#94a4bd", "#b3c2d6", "#cfdbeb", "#e6eef7", "#f5f9ff", "#ffffff");
  const SUN = R("#ffe291", "#ffedab", "#fff8cf", "#fffdf0");
  const LEAF = R("#2d573d", "#417a53", "#5fa36c", "#85c983", "#b8eb9b");
  const GRASS = R("#2c543b", "#457d52", "#68ab6c", "#99d68b");
  const SHADOW = hex("#4c5d6e");
  const MOTE = hex("#fff5b8");
  const CW = hex("#ffffff");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const tagBuf = new Uint8Array(N * N);

  function putTmp(x, y, c, idxTag = 255) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    tmp[y * N + x] = c;
    tagBuf[y * N + x] = idxTag;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function putIron(x, y, lv) {
    x = Math.round(x); y = Math.round(y);
    const l = Math.max(0, Math.min(7, Math.round(lv + (hash2(x, y) - 0.5) * 0.45)));
    putTmp(x, y, IRON[l], l + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) fn(x, y, (x - cx) / a, v);
    }
  }
  function lineIron(x0, y0, x1, y1, lv, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      if (w <= 1.2) putIron(x, y, lv);
      else oval(x, y, r, r, (px, py, ux, vy) => putIron(px, py, lv - vy * 1.4 - ux * 0.6));
    }
  }
  function arcIron(cx, cy, rx, ry, a0, a1, lv, w = 2) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.8));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      const shade = lv - Math.sin(a) * 1.1;
      oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, (px, py, ux, vy) => putIron(px, py, shade - vy * 0.8));
    }
  }
  function leafIron(cx, cy, ang, len, wid, isLiving) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let j = -len; j <= len; j += 0.5) {
      const t = j / len;
      if (Math.abs(t) > 1) continue;
      const w = wid * Math.sin(Math.pow((t + 1) * 0.5, 0.72) * Math.PI);
      for (let i = -Math.ceil(w); i <= Math.ceil(w); i += 0.5) {
        if (Math.abs(i) > w) continue;
        const x = cx + j * ca - i * sa;
        const y = cy + j * sa + i * ca;
        const vein = Math.abs(i) < 0.7;
        if (isLiving) {
          const lv = vein ? 3 : i < 0 ? 3 : 1;
          putTmp(x, y, LEAF[Math.max(0, Math.min(4, lv + (t < -0.2 ? 1 : 0)))], 255);
        } else {
          const lv = vein ? 7 : i < 0 ? 5.8 - t * 0.8 : 3.2 - t * 0.6;
          putIron(x, y, lv);
        }
      }
    }
  }

  const staticBuf = new Uint32Array(N * N);
  function commit(edge, thick = 1, receivesSun = false) {
    if (bx1 < bx0) return;
    for (let y = by0 - thick; y <= by1 + thick; y++) {
      for (let x = bx0 - thick; x <= bx1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          staticBuf[i] = tmp[i];
          if (receivesSun && tagBuf[i] >= 1 && tagBuf[i] <= 8) {
            ironMap[i] = 1;
            baseIdx[i] = tagBuf[i] - 1;
          } else {
            ironMap[i] = 0;
          }
          fixedMask[i] = 1;
          continue;
        }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit && !fixedMask[i]) {
          staticBuf[i] = edge;
          fixedMask[i] = 1;
          ironMap[i] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
      tagBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Soft dithered lawn shadow ellipse & little garden grass blades
  oval(82, 139, 58, 7.5, (x, y, ux, vy) => {
    const r = Math.hypot(ux, vy);
    if (r < 0.72 || ((x + y) & 1) === 0) {
      staticBuf[y * N + x] = SHADOW;
      fixedMask[y * N + x] = 1;
    }
  });
  function grassBlade(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const gx = Math.round(x0 + (x1 - x0) * u);
      const gy = Math.round(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 1.6);
      staticBuf[gy * N + gx] = i > n * 0.6 ? GRASS[3] : c;
      if (i < n * 0.5) staticBuf[gy * N + gx + 1] = GRASS[0];
    }
  }
  grassBlade(25, 138, 21, 128, GRASS[1]); grassBlade(28, 139, 27, 125, GRASS[2]);
  grassBlade(33, 140, 36, 131, GRASS[1]); grassBlade(133, 139, 136, 129, GRASS[1]);
  grassBlade(136, 139, 140, 126, GRASS[2]); grassBlade(140, 138, 144, 130, GRASS[0]);

  // 2. Rear cast-iron legs (slightly darker behind seat for depth)
  lineIron(34, 98, 29, 134, 2.8, 4.5);
  lineIron(130, 98, 135, 134, 2.2, 4.5);
  oval(29, 135, 4.5, 2.5, (x, y, ux, vy) => putIron(x, y, 2 - vy));
  oval(135, 135, 4.5, 2.5, (x, y, ux, vy) => putIron(x, y, 1.5 - vy));
  commit(CK, 2, false);

  // 3. Ornate arched Victorian cast-iron backrest with symmetrical vine scrolls & leaves
  const bcx = 82;
  // Curved arched upper frame rail
  for (let x = 23; x <= 141; x += 0.5) {
    const u = (x - bcx) / 59;
    const yy = 45 - (1 - u * u) * 19.5;
    for (let dy = -2.6; dy <= 2.6; dy += 0.6) {
      putIron(x, yy + dy, dy < -0.8 ? 6.6 : dy < 0.8 ? 5.0 : 2.1);
    }
  }
  // Inner secondary fine decorative arch rail
  for (let x = 26; x <= 138; x += 0.5) {
    const u = (x - bcx) / 56;
    const yy = 52 - (1 - u * u) * 18.0;
    for (let dy = -1.2; dy <= 1.2; dy += 0.6) putIron(x, yy + dy, dy < 0 ? 5.8 : 2.8);
  }
  // Side vertical frame posts
  lineIron(24, 45, 24, 90, 5.2, 5.2);
  lineIron(140, 45, 140, 90, 4.2, 5.2);
  // Decorative side crest balls on corners
  oval(24, 43, 3.6, 3.6, (x, y, ux, vy) => putIron(x, y, 5.2 - ux * 1.4 - vy * 1.6));
  oval(140, 43, 3.6, 3.6, (x, y, ux, vy) => putIron(x, y, 4.4 - ux * 1.4 - vy * 1.6));
  // Lower backrest frame bar
  for (let x = 24; x <= 140; x++) {
    for (let dy = -2.2; dy <= 2.2; dy++) putIron(x, 89 + dy, dy < -0.5 ? 6.2 : dy < 1 ? 4.4 : 1.8);
  }

  // Symmetrical vine S-scrolls, tendrils, and sculpted cast-iron leaf motifs
  for (const sgn of [-1, 1]) {
    // Sweeping main vine stem
    for (let k = 0; k <= 120; k++) {
      const u = k / 120;
      const vx = bcx + sgn * (9 + u * 44);
      const vy = 84 - Math.sin(u * Math.PI * 1.15) * 34 + u * 7;
      oval(vx, vy, 1.8, 1.8, (px, py, ux, vy0) => putIron(px, py, 5.6 - vy0 * 1.6));
    }
    // Upper curled spiral volute
    arcIron(bcx + sgn * 39, 63, 11.5, 10.5, sgn > 0 ? 0.35 : 1.0, sgn > 0 ? 5.3 : 5.9, 5.2, 3.2);
    // Lower tucked spiral volute
    arcIron(bcx + sgn * 21, 74, 9.2, 8.2, 0, Math.PI * 1.72, 5.0, 2.8);
    // Side outer filigree curl
    arcIron(bcx + sgn * 48, 76, 6.5, 7.5, -Math.PI * 0.4, Math.PI * 1.2, 4.6, 2.4);

    // Sculpted white iron leaves sprouting along the scrolls
    leafIron(bcx + sgn * 18, 56, sgn * -0.52, 8.5, 4.2, false);
    leafIron(bcx + sgn * 32, 49, sgn * 0.38, 8.2, 4.0, false);
    leafIron(bcx + sgn * 46, 75, sgn * -0.45, 7.6, 3.6, false);
    leafIron(bcx + sgn * 28, 81, sgn * 0.55, 6.2, 3.0, false);

    // Delicate living emerald ivy sprigs woven at crest
    leafIron(bcx + sgn * 30, 38, sgn * -0.68, 6.0, 3.2, true);
    leafIron(bcx + sgn * 21, 32, sgn * -0.25, 4.8, 2.6, true);
  }
  // Center ornate filigree medallion oval with embossed inner diamond leaf
  oval(bcx, 59, 10.5, 13.5, (x, y, ux, vy) => {
    const r = Math.hypot(ux, vy);
    if (r < 0.55 && r > 0.36) return;
    putIron(x, y, r < 0.38 ? 6.6 - vy * 1.5 : 5.4 - ux * 1.4 - vy * 1.6);
  });
  leafIron(bcx, 36, -Math.PI / 2, 8.5, 4.0, false);
  leafIron(bcx, 80, Math.PI / 2, 6.5, 3.2, false);
  // Crest finial scroll at top center
  oval(bcx, 22, 4.2, 3.4, (x, y, ux, vy) => putIron(x, y, 6.4 - ux * 1.2 - vy * 1.5));
  commit(OUT_IRON, 2, true);

  // 4. Gently contoured forward-sloped cast-iron seat slats (5 distinct rounded bars)
  for (let row = 0; row < 5; row++) {
    const y0 = 92 + row * 4.7;
    const inset = (4 - row) * 3.2;
    const xL = Math.round(20 + inset);
    const xR = Math.round(144 - inset);
    for (let x = xL; x <= xR; x++) {
      const u = (x - bcx) / (xR - bcx);
      putIron(x, y0, 6.8 - u * 0.6);
      putIron(x, y0 + 1, 5.6 - u * 0.6);
      putIron(x, y0 + 2, 3.6 - u * 0.4);
      putIron(x, y0 + 3, 1.4);
    }
    // Small cast rivets at seat frame ends
    for (const rx of [xL + 8, bcx, xR - 8]) {
      oval(rx, y0 + 1.5, 1.4, 1.2, (px, py) => putIron(px, py, 6.6));
    }
  }
  // Curved front seat apron trim rail
  for (let x = 20; x <= 144; x++) {
    putIron(x, 114, 4.8);
    putIron(x, 115, 2.2);
    putIron(x, 116, 0.8);
  }
  commit(CK, 2, true);

  // 5. Sweeping scrolled armrests & cabriole front legs with cross stretcher
  for (const sgn of [-1, 1]) {
    const xTop = bcx + sgn * 56;
    const xOuter = bcx + sgn * 63;
    const xBot = bcx + sgn * 58;
    // Sculpted sloping armrest
    lineIron(xTop, 74, xOuter, 85, 5.6, 5.0);
    lineIron(xOuter, 85, xOuter, 108, 4.8, 4.8);
    // Cabriole curved front leg
    for (let k = 0; k <= 50; k++) {
      const u = k / 50;
      const lx = xOuter - sgn * Math.sin(u * Math.PI * 0.85) * 4.5 + sgn * u * 1.5;
      const ly = 108 + u * 28;
      oval(lx, ly, 2.7, 2.5, (px, py, ux, vy) => putIron(px, py, 4.6 - ux * 1.4 - u * 1.4));
    }
    // Rolled scrolled footpad
    oval(xBot + sgn * 4.5, 137, 4.8, 2.8, (px, py, ux, vy) => putIron(px, py, 3.8 - vy * 1.6));
    // Ornate spiral support bracket beneath armrest
    arcIron(xTop + sgn * 2, 100, 7.2, 8.2, 0.15, Math.PI * 1.55, 5.0, 2.8);
    arcIron(xOuter - sgn * 6, 120, 4.5, 5.2, -0.5, Math.PI * 1.1, 4.2, 2.2);
  }
  // Cross-stretcher tie bar uniting front legs
  for (let x = 28; x <= 136; x++) {
    putIron(x, 124, 5.4);
    putIron(x, 125, 3.4);
    putIron(x, 126, 1.3);
  }
  // Living ivy cluster trailing over right armrest
  leafIron(143, 82, 0.35, 6.2, 3.2, true);
  leafIron(147, 92, -0.45, 5.4, 2.8, true);
  leafIron(141, 98, 0.65, 4.6, 2.4, true);
  commit(CK, 2, false);

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const sunX = 10 + (f / 48) * 168;

    out.set(staticBuf);

    // Gentle moving warm golden sunlight dapple gliding across the ornate white backrest
    for (let y = 20; y <= 116; y++) {
      const row = y * N;
      for (let x = 18; x <= 146; x++) {
        const i = row + x;
        if (!ironMap[i]) continue;
        const proj = x + (y - 36) * 0.48;
        const d1 = Math.abs(proj - sunX);
        const d2 = Math.abs(proj - (sunX - 168));
        const d = Math.min(d1, d2);
        if (d < 12) {
          out[i] = baseIdx[i] >= 4 ? SUN[3] : SUN[2];
        } else if (d < 24) {
          out[i] = baseIdx[i] >= 5 ? SUN[2] : baseIdx[i] >= 3 ? SUN[1] : SUN[0];
        }
      }
    }

    // Drifting golden sunlit dust motes floating inside the warm beam
    const motes = [
      { ox: -10, oy: 42, sp: 1 },
      { ox: 8, oy: 66, sp: 2 },
      { ox: -4, oy: 88, sp: 1.5 }
    ];
    for (let k = 0; k < motes.length; k++) {
      const m = motes[k];
      let mx = sunX - (m.oy - 36) * 0.48 + m.ox + Math.sin(t * 2 + k * 2.1) * 5;
      while (mx > 148) mx -= 168;
      while (mx < 16) mx += 168;
      const my = m.oy + Math.cos(t * 2 + k) * 6;
      if (mx >= 20 && mx <= 144 && ((f + k * 9) % 24 < 16)) {
        putPx(mx, my, MOTE);
        if ((f + k * 9) % 24 < 10) {
          putPx(mx - 1, my, CW); putPx(mx + 1, my, CW);
          putPx(mx, my - 1, CW); putPx(mx, my + 1, CW);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cast_iron_garden_bench_hi;
},
function(){
const magnetic_field_filings_hi = (() => {
  // 鉄粉が描く棒磁石の磁力線　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const CK = hex("#1f2438");
  const CW = hex("#ffffff");
  const BOARD = R("#7e8da8", "#96a6c2", "#b3c1d9", "#ccd7ea", "#e2e9f5", "#f0f4fc", "#f9fbff", "#ffffff");
  const RED = R("#5c101b", "#821826", "#a82230", "#cf323e", "#eb4e54", "#ff7c78", "#ffb3ad");
  const BLUE = R("#11224a", "#193673", "#2450a1", "#336dc9", "#4f8fe8", "#7db6fa", "#b8dbff");
  const METAL = R("#5e6a80", "#8593ad", "#adb9cf", "#d6e0f0", "#f5f8ff");
  const IRON = R("#181624", "#272738", "#3a3c52", "#535870", "#767e99", "#9da7c2");
  const GLINT = hex("#9cf0ff");

  const staticBuf = new Uint32Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i - 0.5 : i >= w - r ? i - (w - r) + 0.5 : 0;
        const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
        if (dx * dx + dy * dy <= r * r) putTmp(x0 + i, y0 + j, fn(i, j, w, h));
      }
    }
  }
  function commit(edge, thick = 2) {
    if (bx1 < bx0) return;
    for (let y = by0 - thick; y <= by1 + thick; y++) {
      for (let x = bx0 - thick; x <= bx1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) { staticBuf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) staticBuf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Thick rounded white laboratory observation tray plate (138 x 114 -> occ 84%)
  const tx = 13, ty = 22, tw = 138, th = 114;
  // Lower thick plate rim
  rrect(tx, ty + 8, tw, th, 13, (i, j) => pick(BOARD, 0.14 + (i < 16 ? 0.14 : i > tw - 18 ? -0.06 : 0), i, j, 0.35));
  // Main glossy plate deck with subtle fine porcelain speckle & recessed well
  rrect(tx, ty, tw, th, 13, (i, j) => {
    const gr = (hash2(i, j) - 0.5) * 0.04;
    if (j === 0) return CW;
    if (j < 4 || i < 4) return BOARD[6];
    if (j > th - 6) return BOARD[2];
    if (i > tw - 6) return BOARD[3];
    // Recessed inner observation well bevel
    const inW = i >= 12 && i <= tw - 13 && j >= 12 && j <= th - 13;
    if (!inW) {
      return pick(BOARD, 0.72 - (i / tw) * 0.14 - (j / th) * 0.14 + gr, i, j, 0.36);
    }
    if (j === 12 || i === 12) return BOARD[1];
    if (j === 13 || i === 13) return BOARD[3];
    if (j === th - 13 || i === tw - 13) return CW;
    const sheen = Math.exp(-Math.pow(((i / tw) * 0.7 + (j / th) * 0.8 - 0.65) * 4.5, 2)) * 0.16;
    return pick(BOARD, 0.76 - (j / th) * 0.12 - (i / tw) * 0.08 + sheen + gr, i, j, 0.36);
  });
  // 4 tiny corner mounting screws for scientific instrument look
  for (const [sx, sy] of [[tx + 8, ty + 8], [tx + tw - 9, ty + 8], [tx + 8, ty + th - 9], [tx + tw - 9, ty + th - 9]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5.5) putTmp(sx + dx, sy + dy, dx + dy < 0 ? METAL[3] : METAL[0]);
      }
    }
    putTmp(sx - 1, sy, METAL[0]); putTmp(sx + 1, sy, METAL[0]);
  }
  commit(CK, 2);

  // 2. Red-Blue Bar Magnet cleanly resting underneath the clear acrylic observation sheet (NO LETTERS!)
  const mx = 39, my = 67, mw = 86, mh = 27;
  // Soft recessed shadow halo beneath magnet
  for (let y = my + 3; y <= my + mh + 5; y++) {
    for (let x = mx + 3; x <= mx + mw + 4; x++) {
      if ((x + y) & 1) staticBuf[y * N + x] = BOARD[2];
    }
  }
  rrect(mx, my, mw, mh, 4, (i, j) => {
    const v = j / (mh - 1);
    const bevel = v < 0.18 ? 0.28 : v > 0.82 ? -0.26 : 0;
    const sheen = Math.exp(-Math.pow((v - 0.26) * 6, 2)) * 0.22;
    const grain = (hash2(i, j) - 0.5) * 0.05;
    // Left crimson pole half
    if (i < 39) return pick(RED, 0.56 + bevel + sheen + grain - (i / 40) * 0.08, i, j, 0.42);
    // Right cobalt pole half
    if (i >= 47) return pick(BLUE, 0.56 + bevel + sheen + grain - ((86 - i) / 40) * 0.08, i, j, 0.42);
    // Brushed silver center dividing collar band
    const seam = i === 39 || i === 46 ? -0.25 : 0;
    return pick(METAL, 0.60 + bevel + sheen + seam, i, j, 0.35);
  });
  // Tiny glossy polarity indicator pips (no text)
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4.5) {
        putTmp(mx + 13 + dx, my + 13 + dy, dx + dy < 0 ? CW : RED[5]);
        putTmp(mx + mw - 14 + dx, my + 13 + dy, dx + dy < 0 ? CW : BLUE[5]);
      }
    }
  }
  // Top highlight line across frosted cover edge
  for (let i = 4; i < mw - 4; i++) {
    putTmp(mx + i, my + 2, i < 39 ? RED[6] : i >= 47 ? BLUE[6] : CW);
  }
  commit(CK, 2);

  // Subtle ambient acrylic sheen streak across corner (baked static light layer)
  for (let k = 0; k < 22; k++) {
    const sx = 34 + k, sy = 44 - Math.floor(k * 0.5);
    if (staticBuf[sy * N + sx] === BOARD[6] || staticBuf[sy * N + sx] === BOARD[5]) staticBuf[sy * N + sx] = CW;
    const sx2 = 108 + k, sy2 = 119 - Math.floor(k * 0.5);
    if (staticBuf[sy2 * N + sx2] === BOARD[5] || staticBuf[sy2 * N + sx2] === BOARD[4]) staticBuf[sy2 * N + sx2] = CW;
  }

  // Pre-seed organic iron filing specks along true dipole loop curves & radiating pole whiskers
  const pL = 41, pR = 122, cy = 80.5;
  const loops = [
    { rH: 17.5, count: 62 },
    { rH: 26.5, count: 78 },
    { rH: 36.0, count: 94 },
    { rH: 45.0, count: 106 }
  ];
  const loopNeedles = [];
  for (const sgn of [-1, 1]) {
    for (let li = 0; li < loops.length; li++) {
      const lp = loops[li];
      for (let k = 0; k < lp.count; k++) {
        const u = k / (lp.count - 1);
        const jit = (hash2(k + li * 99, sgn > 0 ? 7 : 31) - 0.5) * 1.4;
        const len = 2.6 + hash2(k, li * 13 + 5) * 2.6;
        loopNeedles.push({ sgn, li, u, baseH: lp.rH, jit, len, thick: hash2(k, li * 47) > 0.65 ? 2 : 1 });
      }
    }
  }
  const whiskerNeedles = [];
  for (const [px0, dir] of [[pL - 1, -1], [pR + 1, 1]]) {
    for (const angDeg of [-62, -44, -26, -10, 0, 10, 26, 44, 62]) {
      const ang = (angDeg * Math.PI) / 180;
      const maxD = Math.abs(angDeg) <= 10 ? 18 : 20;
      for (let d = 2.5; d <= maxD; d += 3.2) {
        whiskerNeedles.push({ px0, dir, ang, d, jit: (hash2(Math.round(d * 10), angDeg + 90) - 0.5) * 0.9 });
      }
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 26 && y >= 35 && x <= 137 && y <= 122) out[y * N + x] = c;
  }
  function drawNeedle(x, y, ang, len, c0, c1) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const steps = Math.ceil(len);
    for (let s = 0; s <= steps; s++) {
      const k = s - steps * 0.5;
      putPx(x + ca * k, y + sa * k, s === 0 ? c1 : c0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const pulse = Math.sin(t);
    out.set(staticBuf);

    // Subtle scatter background dust flecks of iron filings resting in tray well
    for (let k = 0; k < 42; k++) {
      const sx = 32 + Math.floor(hash2(k, 11) * 100);
      const sy = 40 + Math.floor(hash2(k, 29) * 78);
      if (Math.abs(sy - cy) < 16 && sx > 38 && sx < 126) continue;
      putPx(sx, sy, (k & 1) ? IRON[3] : IRON[2]);
    }

    // Dynamic arching dipole iron-filing loops waving subtly like living flux
    for (let n = 0; n < loopNeedles.length; n++) {
      const nd = loopNeedles[n];
      const u = nd.u;
      const amp = nd.baseH + Math.sin(t + nd.li * 0.85) * 2.2;
      const bulge = Math.pow(Math.sin(u * Math.PI), 0.62);
      const wave = Math.sin(u * Math.PI * 3 - t * 2 + nd.li) * 1.1;
      const spread = (nd.li + 1) * 3.1;
      const x = pL + (pR - pL) * u + (u - 0.5) * 2 * spread * bulge * 0.24;
      const y = cy + nd.sgn * (12.5 + amp * bulge + wave) + nd.jit;

      // Tangent angle along arc for authentic aligned needle orientation
      const u2 = Math.min(1, u + 0.02);
      const b2 = Math.pow(Math.sin(u2 * Math.PI), 0.62);
      const x2 = pL + (pR - pL) * u2 + (u2 - 0.5) * 2 * spread * b2 * 0.24;
      const y2 = cy + nd.sgn * (12.5 + amp * b2 + wave);
      const ang = Math.atan2(y2 - y + nd.jit * 0.02, x2 - x);

      const flow = ((u * 9 - f / 6 + nd.li * 0.35) % 1 + 1) % 1;
      const c0 = flow < 0.14 ? IRON[4] : flow < 0.32 ? IRON[2] : IRON[0];
      const c1 = flow < 0.16 ? IRON[5] : IRON[3];
      drawNeedle(x, y, ang, nd.len, c0, c1);
      if (nd.thick === 2 && flow < 0.78) putPx(x, y + nd.sgn, IRON[1]);
    }

    // Fanning whisker filings radiating out from N and S poles
    for (let n = 0; n < whiskerNeedles.length; n++) {
      const w = whiskerNeedles[n];
      const flow = ((w.d / 7.2 - f / 12) % 1 + 1) % 1;
      const wave = Math.sin(w.d * 0.35 - t * 2) * 0.75;
      const xx = w.px0 + w.dir * w.d * Math.cos(w.ang);
      const yy = cy + w.d * Math.sin(w.ang) + wave + w.jit;
      drawNeedle(xx, yy, w.ang, 3.0, flow < 0.22 ? IRON[3] : IRON[0], flow < 0.22 ? IRON[5] : IRON[2]);
    }

    // Dense bristling filing beards clinging tightly to left and right bar magnet edges
    for (const [px0, dir] of [[pL - 1, -1], [pR + 1, 1]]) {
      for (let j = -13; j <= 13; j++) {
        const len = 3 + Math.round((Math.sin(j * 1.7 + t * 2) + 1) * 1.6);
        for (let k = 0; k < len; k++) {
          putPx(px0 + dir * k, cy + j, k === len - 1 ? IRON[3] : k === 0 ? IRON[0] : IRON[1]);
        }
      }
    }

    // Tiny magnetic field energy glints peaking softly at crest of wave
    if (pulse > 0.35) {
      putPx(82, 41, GLINT); putPx(81, 41, CW); putPx(83, 41, CW); putPx(82, 40, CW);
      putPx(82, 118, GLINT); putPx(81, 118, CW); putPx(83, 118, CW);
    }
    if (pulse < -0.35) {
      putPx(33, 80, GLINT); putPx(32, 80, CW);
      putPx(131, 80, GLINT); putPx(132, 80, CW);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_field_filings_hi;
},
function(){
const wooden_darning_mushroom_hi = (() => {
  // 靴下の穴を繕うキノコ型の木具　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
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
  function pick(ramp, l, x, y, d = 0.48) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const OUT_W = hex("#362014");
  const OUT_S = hex("#202636");
  const OUT_T = hex("#450c19");
  const CW = hex("#ffffff");
  const CAP = R("#5e391f", "#7d4f2c", "#9c683d", "#b88251", "#d19d6a", "#e6b888", "#f2cfa6", "#fae3c3", "#fff0d9", "#fff9ed");
  const STEM = R("#472917", "#633c23", "#825232", "#a36b42", "#c28759", "#dca677", "#edc59a", "#f7dec0");
  const UNDER = R("#382012", "#4d2e1b", "#663f26", "#825233", "#a16843");
  const STEEL = R("#353e52", "#52607a", "#7585a3", "#9fb0cc", "#c7d4e8", "#e8effa", "#ffffff");
  const THREAD = R("#570c1b", "#7d1428", "#ab1d37", "#d62e49", "#f25066", "#ff8594");

  const ca = Math.cos(-0.46), sa = Math.sin(-0.46);
  const cx0 = 78, cy0 = 71;
  function toLocal(x, y) {
    const dx = x - cx0, dy = y - cy0;
    return [dx * ca - dy * sa, dx * sa + dy * ca];
  }
  function toWorld(u, v) {
    return [cx0 + u * ca + v * sa, cy0 - u * sa + v * ca];
  }

  const staticBuf = new Uint32Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, edge, thick = 2) {
    if (bx1 < bx0) return;
    for (let y = by0 - thick; y <= by1 + thick; y++) {
      for (let x = bx0 - thick; x <= bx1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Lathe-turned wooden handle stem with decorative neck grooves & flared pommel knob
  const stemSeen = new Uint8Array(N * N);
  for (let v = 14; v <= 72; v += 2.0) {
    const u = (v - 14) / 58;
    let r = 11.4 + Math.sin(u * Math.PI * 0.92) * 7.8;
    if (v < 22) r = 12.8 - (v - 14) * 0.45;
    if (v > 63) r *= Math.sqrt(Math.max(0, 1 - Math.pow((v - 63) / 10.2, 2)));
    const [wx, wy] = toWorld(0, v);
    const ry = r * 0.86;
    for (let y = Math.ceil(wy - ry - 1); y <= Math.floor(wy + ry + 1); y++) {
      for (let x = Math.ceil(wx - r - 1); x <= Math.floor(wx + r + 1); x++) {
        if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
        const si = y * N + x;
        if (stemSeen[si]) continue;
        if (Math.hypot((x - wx) / (r + 0.2), (y - wy) / (ry + 0.2)) > 1) continue;
        stemSeen[si] = 1;
        const [lu, lv] = toLocal(x, y);
        const grain = Math.sin(lu * 0.52 + snoise(lu * 0.14, lv * 0.08) * 2.8) * 0.09;
        const pore = (hash2(x, y) - 0.5) * 0.05;
        let groove = 0;
        if (Math.abs(lv - 24) < 1.8 || Math.abs(lv - 57) < 1.8) groove = -0.24;
        else if (Math.abs(lv - 27) < 1.2 || Math.abs(lv - 54) < 1.2) groove = 0.12;
        const spec = Math.exp(-Math.pow((lu / (r + 1) + 0.36) * 3.8, 2)) * 0.24;
        const l = 0.52 - (lu / (r + 1)) * 0.38 + spec + grain + pore + groove;
        putTmp(x, y, pick(STEM, l, x, y, 0.48));
      }
    }
  }
  commit(staticBuf, OUT_W, 2);

  // 2. Underside concave wooden bowl dish of the mushroom cap
  for (let y = 26; y <= 136; y++) {
    for (let x = 18; x <= 138; x++) {
      const [u, v] = toLocal(x, y);
      const e = (u * u) / (55 * 55) + ((v - 10) * (v - 10)) / (23 * 23);
      if (e > 1) continue;
      const ring = Math.sin(Math.hypot(u * 0.9, (v - 6) * 2.0) * 0.42) * 0.12;
      const grain = (hash2(x, y) - 0.5) * 0.06;
      const shadowNeck = Math.exp(-Math.hypot(u / 18, (v - 16) / 14)) * 0.28;
      const l = 0.56 - u * 0.008 + ring + grain - shadowNeck;
      putTmp(x, y, pick(UNDER, l, x, y, 0.5));
    }
  }
  commit(staticBuf, OUT_W, 2);

  // 3. Smooth plump white-wood rounded mushroom dome cap with concentric turned grain
  for (let y = 10; y <= 118; y++) {
    for (let x = 10; x <= 146; x++) {
      const [u, v] = toLocal(x, y);
      const rx = 58.0;
      const inDome = v <= 9.5 && (u * u) / (rx * rx) + ((v - 9.5) * (v - 9.5)) / (55.5 * 55.5) <= 1;
      const inRim = v > 9.5 && (u * u) / (rx * rx) + ((v - 9.5) * (v - 9.5)) / (14.5 * 14.5) <= 1;
      if (!inDome && !inRim) continue;
      const nx = u / rx;
      const ny = (v + 8.5) / 55.5;
      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny * 0.58)));
      // Authentic birch growth-ring swirl warped gently over dome curvature
      const ringDist = Math.hypot(u * 0.78, (v + 12) * 1.18) + snoise(u * 0.06, v * 0.06) * 5.2;
      const ring = Math.sin(ringDist * 0.36) * 0.095 + Math.sin(ringDist * 0.9) * 0.03;
      const fine = (hash2(x, y) - 0.5) * 0.04;
      const spec = Math.exp(-((nx + 0.36) * (nx + 0.36) * 7.5 + (ny + 0.24) * (ny + 0.24) * 7.5)) * 0.38;
      let l = 0.26 + 0.56 * Math.max(0, -0.46 * nx - 0.52 * ny + 0.72 * z) + ring + fine + spec;
      if (v > 7.5 && v < 12) l += 0.08 * (1 - Math.abs(nx));
      putTmp(x, y, pick(CAP, l, x, y, 0.44));
    }
  }
  // Soft satin highlight ribbon on upper-left wooden crown
  for (let k = -10; k <= 10; k++) {
    const [wx, wy] = toWorld(-24 + k * 2.1, -22 + Math.abs(k) * 0.32);
    putTmp(wx, wy, Math.abs(k) < 5 ? CW : CAP[8]);
    putTmp(wx, wy + 1, CAP[8]);
  }
  commit(staticBuf, OUT_W, 2);

  function lineBuf(dest, x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const tx = Math.round(x + dx), ty = Math.round(y + dy);
            if (tx >= 4 && ty >= 4 && tx < N - 4 && ty < N - 4) dest[ty * N + tx] = c;
          }
        }
      }
    }
  }

  // Baked neat crimson woven darning stitches resting on dome cap
  const warpStitches = [
    [-21, -8, -14, -15], [-15, -12, -8, -18], [-9, -15, -2, -20], [-2, -16, 5, -20]
  ];
  for (const [u0, v0, u1, v1] of warpStitches) {
    const [x0, y0] = toWorld(u0, v0), [x1, y1] = toWorld(u1, v1);
    lineBuf(staticBuf, x0 + 1, y0 + 2, x1 + 1, y1 + 2, CAP[2], 2);
    lineBuf(staticBuf, x0, y0, x1, y1, THREAD[1], 3.5);
    lineBuf(staticBuf, x0, y0 - 0.5, x1, y1 - 0.5, THREAD[3], 2);
    lineBuf(staticBuf, x0 + 1, y0 - 1, (x0 + x1) * 0.5, (y0 + y1) * 0.5 - 1, THREAD[5], 1);
  }
  const weftStitches = [
    [-19, -5, -13, -1], [-12, -8, -6, -4], [-5, -10, 1, -6]
  ];
  for (const [u0, v0, u1, v1] of weftStitches) {
    const [x0, y0] = toWorld(u0, v0), [x1, y1] = toWorld(u1, v1);
    lineBuf(staticBuf, x0, y0, x1, y1, THREAD[0], 3.0);
    lineBuf(staticBuf, x0, y0 - 0.5, x1, y1 - 0.5, THREAD[2], 1.5);
  }

  function putOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    out.set(staticBuf);

    // Dynamic silver needle gliding one clean stitch across the top dome + flowing red thread
    const slide = Math.sin(t) * 15.5;
    const dip = Math.sin(t * 2) * 3.0;
    const [tipX, tipY] = toWorld(4 + slide, -22 + dip);
    const [eyeX, eyeY] = toWorld(42 + slide, -35 + dip * 0.4);
    const [ancX, ancY] = toWorld(1, -15);

    // Trailing crimson embroidery thread looping gracefully
    let qx = eyeX, qy = eyeY;
    for (let k = 1; k <= 34; k++) {
      const u = k / 34;
      const nx = eyeX + u * (32 - slide * 0.48) + Math.sin(u * 4.6 - t * 2) * 5.8;
      const ny = eyeY + u * 54 + Math.cos(u * 3.4 - t) * 4.8;
      if (nx > 152 || ny > 152) continue;
      lineBuf(out, qx, qy, nx, ny, OUT_T, 3.6);
      lineBuf(out, qx, qy, nx, ny, u < 0.28 ? THREAD[4] : u < 0.72 ? THREAD[3] : THREAD[1], 1.8);
      if (k % 2 === 0 && u < 0.5) putOut(nx, ny - 1, THREAD[5]);
      qx = nx; qy = ny;
    }

    // Pull thread connecting stitched anchor point to needle eye
    if (f < 38 || Math.sin(t) > -0.2) {
      const midX = (ancX + eyeX) * 0.5 - 5;
      const midY = (ancY + eyeY) * 0.5 + 7 + Math.sin(t) * 4;
      for (let k = 0; k < 24; k++) {
        const u0 = k / 24, u1 = (k + 1) / 24;
        const p0x = (1 - u0) * (1 - u0) * ancX + 2 * (1 - u0) * u0 * midX + u0 * u0 * eyeX;
        const p0y = (1 - u0) * (1 - u0) * ancY + 2 * (1 - u0) * u0 * midY + u0 * u0 * eyeY;
        const p1x = (1 - u1) * (1 - u1) * ancX + 2 * (1 - u1) * u1 * midX + u1 * u1 * eyeX;
        const p1y = (1 - u1) * (1 - u1) * ancY + 2 * (1 - u1) * u1 * midY + u1 * u1 * eyeY;
        lineBuf(out, p0x, p0y, p1x, p1y, OUT_T, 3.4);
        lineBuf(out, p0x, p0y, p1x, p1y, THREAD[3], 1.8);
      }
    }

    // Tapered metallic steel sewing needle with outline & travelling specular glint
    const steps = Math.ceil(Math.hypot(eyeX - tipX, eyeY - tipY) * 1.4);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const nx = tipX + (eyeX - tipX) * u;
      const ny = tipY + (eyeY - tipY) * u;
      const halfW = u < 0.25 ? 0.6 + u * 5.2 : u > 0.85 ? 2.4 : 1.9 + u * 0.6;
      for (let dy = -Math.ceil(halfW + 1); dy <= Math.ceil(halfW + 1); dy++) {
        for (let dx = -Math.ceil(halfW + 1); dx <= Math.ceil(halfW + 1); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= halfW + 1.0 && d > halfW) {
            const tx = Math.round(nx + dx), ty = Math.round(ny + dy);
            if (tx >= 4 && ty >= 4 && tx < N - 4 && ty < N - 4) out[ty * N + tx] = OUT_S;
          }
        }
      }
    }
    const glintU = ((f % 24) / 24);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const nx = tipX + (eyeX - tipX) * u;
      const ny = tipY + (eyeY - tipY) * u;
      const halfW = u < 0.25 ? 0.6 + u * 5.2 : u > 0.85 ? 2.4 : 1.9 + u * 0.6;
      for (let dy = -Math.ceil(halfW); dy <= Math.ceil(halfW); dy++) {
        for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
          if (Math.hypot(dx, dy) > halfW) continue;
          const sheen = Math.abs(u - glintU) < 0.08 ? 2 : 0;
          const lv = Math.max(0, Math.min(6, Math.round(3.5 - dy * 1.1 - dx * 0.4 + sheen)));
          putOut(nx + dx, ny + dy, STEEL[lv]);
        }
      }
    }
    // Crisp dark eye hole of needle & bright sharp tip
    putOut(eyeX - 2, eyeY + 1, OUT_S); putOut(eyeX - 1, eyeY, OUT_S);
    putOut(tipX, tipY, CW);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_darning_mushroom_hi;
},
function(){
const laser_distance_measure_hi = (() => {
  // 赤い点を照射するレーザー距離計　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const CK = hex("#1d1a26");
  const CW = hex("#ffffff");
  const YEL = R("#5c3a06", "#87570b", "#b87c12", "#de9f1d", "#f5be2c", "#ffd852", "#ffea8f", "#fff7c7");
  const RUB = R("#14151e", "#1f212e", "#2d3042", "#3e4259", "#545973", "#707694", "#9198b8");
  const LCD = R("#0b2024", "#123638", "#1c5452", "#2d786e", "#46a68f", "#73d6b4", "#b5f7da");
  const BTN = R("#590e16", "#851822", "#b52530", "#e33e47", "#ff6e70", "#ffb0ad");
  const LAS = R("#5e0914", "#9c1122", "#de2232", "#ff5259", "#ff9e9b", "#ffffff");

  const ang = -0.48;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const ox = 61, oy = 101;
  function lw(u, v) { return [ox + u * ca - v * sa, oy + u * sa + v * ca]; }

  const staticBuf = new Uint32Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, edge, thick = 2) {
    if (bx1 < bx0) return;
    for (let y = by0 - thick; y <= by1 + thick; y++) {
      for (let x = bx0 - thick; x <= bx1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Braided dark nylon wrist lanyard strap curving beneath lower-left base
  const strapPts = [[-48, 4], [-55, 11], [-57, 19], [-51, 25], [-43, 24], [-41, 17], [-45, 10]];
  for (let s = 0; s < strapPts.length - 1; s++) {
    const [u0, v0] = strapPts[s], [u1, v1] = strapPts[s + 1];
    const [x0, y0] = lw(u0, v0), [x1, y1] = lw(u1, v1);
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) putTmp(x + dx, y + dy, dy < 0 ? RUB[3] : RUB[1]);
        }
      }
    }
  }
  commit(staticBuf, CK, 2);

  // 2. Rugged yellow-and-charcoal laser distance meter body
  for (let v = -29; v <= 31; v += 0.5) {
    for (let u = -45; u <= 45; u += 0.5) {
      const corner = Math.max(0, Math.abs(u) - 35.5) + Math.max(0, Math.abs(v) - 18.5);
      if (corner > 9.2) continue;
      const [wx, wy] = lw(u, v);
      const tex = (hash2(Math.round(u), Math.round(v)) - 0.5) * 0.06;

      // Deep bottom thickness bezel edge (gives authentic chunky 3D tool feel)
      if (v > 22.5) {
        const rib = (Math.round(u * 0.5) & 1) ? -0.06 : 0.04;
        const isDark = Math.abs(u) > 22;
        putTmp(wx, wy, isDark ? pick(RUB, 0.14 + rib, wx, wy, 0.3) : pick(YEL, 0.16 + tex, wx, wy, 0.3));
        continue;
      }

      // Armored matte charcoal rubber side bumpers with deep tactile ribs
      const isGuard = (Math.abs(u) > 33 && Math.abs(v) > 6) || Math.abs(v) > 19.2 || u < -38 || (u > 35 && v < 10);
      if (isGuard) {
        const rib = Math.abs(v) > 19.2 ? Math.sin(u * 0.9) * 0.16 : 0;
        const l = 0.42 - (v / 28) * 0.28 + rib + tex;
        putTmp(wx, wy, pick(RUB, l, wx, wy, 0.45));
        continue;
      }

      // Rugged yellow ABS polymer shell with subtle top bevel sheen
      let l = 0.62 - (v / 24) * 0.28 - (u / 65) * 0.12 + tex;
      if (v < -14) l += 0.18;
      // Recessed bevel wells around LCD screen and key deck
      if (u >= -27 && u <= 11 && v >= -16 && v <= 6.5) l = 0.08;
      if (u >= -24 && u <= 32 && v >= 9 && v <= 16.5) l -= 0.08;
      putTmp(wx, wy, pick(YEL, l, wx, wy, 0.42));
    }
  }
  // Crisp yellow highlight edge strip along top casing ridge
  for (let u = -30; u <= 30; u += 0.5) {
    const [wx, wy] = lw(u, -17.5);
    putTmp(wx, wy, u < 0 ? YEL[7] : YEL[6]);
  }
  // Subtle recessed mounting screw pips in rubber corners
  for (const [su, sv] of [[-35, -13], [32, -13], [-35, 13], [32, 13]]) {
    const [sx, sy] = lw(su, sv);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      putTmp(sx + dx, sy + dy, dx + dy < 0 ? RUB[5] : RUB[0]);
    }
  }
  // Backlit LCD recess bezel background
  for (let v = -13.5; v <= 4.0; v += 0.5) {
    for (let u = -24; u <= 8; u += 0.5) {
      const [wx, wy] = lw(u, v);
      const l = 0.14 + (v + 13.5) / 17.5 * 0.12;
      putTmp(wx, wy, pick(LCD, l, wx, wy, 0.3));
    }
  }
  // Subtle diagonal glass glare streak across LCD display
  for (let k = 0; k <= 16; k++) {
    const [gx, gy] = lw(-20 + k * 0.9, -11.5);
    putTmp(gx, gy, LCD[4]);
    const [gx2, gy2] = lw(-18 + k * 0.7, -9.8);
    putTmp(gx2, gy2, LCD[3]);
  }
  // 4 smaller tactile rubber utility buttons below screen & trigger area
  for (const [bu, bv] of [[15, 9.2], [25.5, 9.2], [-15, 13.0], [-2, 13.0]]) {
    const [kx, ky] = lw(bu, bv);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.1) putTmp(kx + dx, ky + dy, d > 2.2 ? RUB[0] : dy < -0.5 ? RUB[5] : RUB[3]);
    }
    putTmp(kx - 1, ky - 1, RUB[6]);
  }
  commit(staticBuf, CK, 2);

  function putOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
  }
  function lineOut(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) putOut(x, y, c);
      else for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.15) putOut(x + dx, y + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    // Shift phase so frame 0 clearly shows the crisp extended red laser beam
    const f = (((Math.floor(frame) + 18) % 48) + 48) % 48;
    out.set(staticBuf);

    let beamLen = 0, beamBright = 0, doneGlow = 0, pressed = 0;
    if (f >= 6 && f < 14) pressed = 1;
    if (f >= 9 && f < 17) {
      beamLen = (f - 8) / 8; beamBright = 1;
    } else if (f >= 17 && f < 34) {
      beamLen = 1;
      const blink = (f >= 21 && f <= 23) || (f >= 27 && f <= 29);
      beamBright = blink ? 0.52 : 1;
      doneGlow = f >= 24 ? 1 : 0.45;
    } else if (f >= 34 && f < 42) {
      beamLen = 1 - (f - 34) / 8;
      beamBright = 0.7;
    }

    // Backlit graphical bar meter inside LCD display (NO text/digits)
    const barFill = doneGlow ? 11 : Math.max(2, Math.round(beamLen * 10));
    for (let k = 0; k < barFill; k++) {
      for (let dv = -6.5; dv <= -2.5; dv += 0.5) {
        const [bx, by] = lw(-21 + k * 2.4, dv);
        const col = dv < -5 ? (doneGlow ? LCD[6] : LCD[5]) : dv < -3.8 ? LCD[4] : LCD[3];
        putOut(bx, by, col);
      }
    }
    // Graphical distance reference tick dots + status lock pip
    for (let k = 0; k < 5; k++) {
      const [tx0, ty0] = lw(-20 + k * 5.2, 0.5);
      putOut(tx0, ty0, doneGlow ? LCD[5] : LCD[3]);
      putOut(tx0 + 1, ty0, LCD[4]);
    }
    const [ix, iy] = lw(-21, 1.5);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      putOut(ix + dx, iy + dy, doneGlow ? CW : LCD[4]);
    }

    // Prominent crimson tactile measure button (depresses cleanly during press)
    const [rx, ry] = lw(21.5, pressed ? -3.5 : -6.0);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.8) continue;
        if (d > 5.7) { putOut(rx + dx, ry + dy, BTN[0]); continue; }
        const l = (pressed ? 0.42 : 0.62) - dy * 0.06 - dx * 0.04;
        putOut(rx + dx, ry + dy, pick(BTN, l, rx + dx, ry + dy, 0.3));
      }
    }
    putOut(rx - 2, ry - 3, pressed ? BTN[4] : CW);
    putOut(rx - 1, ry - 3, BTN[5]);

    // Front laser emitter optical lens glowing bright when active
    const [lx, ly] = lw(43, -6.5);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.1) continue;
        if (d > 4.0) putOut(lx + dx, ly + dy, RUB[1]);
        else putOut(lx + dx, ly + dy, f >= 8 && f < 38 ? (d < 1.8 ? CW : LAS[3]) : LAS[1]);
      }
    }

    // Straight vivid red laser beam shooting neatly to upper-right target point
    if (beamLen > 0.02) {
      const [s0x, s0y] = lw(47.5, -6.5);
      const tx = 140, ty = 34;
      const ex = s0x + (tx - s0x) * beamLen;
      const ey = s0y + (ty - s0y) * beamLen;
      lineOut(s0x, s0y, ex, ey, LAS[1], 7.0);
      lineOut(s0x, s0y, ex, ey, beamBright > 0.7 ? LAS[3] : LAS[2], 4.2);
      lineOut(s0x, s0y, ex, ey, beamBright > 0.7 ? CW : LAS[4], 1.8);

      // Glowing laser target hit spot & crisp 4-point flare burst
      if (beamLen > 0.85) {
        const rDot = beamBright > 0.7 ? 5.6 : 3.6;
        for (let dy = -7; dy <= 7; dy++) {
          for (let dx = -7; dx <= 7; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= rDot) putOut(tx + dx, ty + dy, d < 2.2 ? CW : d < 3.6 ? LAS[4] : d < 4.9 ? LAS[3] : LAS[1]);
          }
        }
        if (beamBright > 0.7) {
          for (let k = 1; k <= 8; k++) {
            const c = k < 4 ? CW : k < 6 ? LAS[4] : LAS[2];
            putOut(tx - k, ty, c); putOut(tx + k, ty, c);
            putOut(tx, ty - k, c); putOut(tx, ty + k, c);
          }
        }
      }
    }

    // Expanding target lock confirmation ring at measurement completion
    if (f >= 24 && f < 32) {
      const rad = 5 + (f - 24) * 1.3;
      const tx = 140, ty = 34;
      for (let i = 0; i < 16; i++) {
        const th = (i / 16) * Math.PI * 2;
        if ((i & 1) === 0) putOut(tx + Math.cos(th) * rad, ty + Math.sin(th) * rad, LAS[4]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return laser_distance_measure_hi;
},
function(){
const dragonfly_compound_eye_hi = (() => {
  // 六角網目が輝く複眼　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const CK = hex("#142126");
  const CW = hex("#ffffff");
  const EMG = R("#061f1a", "#0b362b", "#11523f", "#187054", "#229169", "#34b57e", "#52d699", "#82edb4", "#b8fad4", "#e3ffed");
  const SOCKET = R("#141e21", "#203033", "#2f4748", "#42635d", "#5b8274", "#7ca690", "#a6ccb1");
  const RAINBOW = R("#ff5e9e", "#ff9e42", "#ffeb52", "#69f593", "#40d9ff", "#9b7aff");
  const RAIN_HI = R("#ffc4dc", "#ffdeb5", "#fff8b8", "#c9ffda", "#bdf2ff", "#ded1ff");

  // Compute closest hexagonal ommatidium center and edge gap
  function hexCell(u, v) {
    const s = 9.4;
    const h = s * 0.8660254;
    const row = Math.round(v / h);
    let bestD = 999, secondD = 999, bestX = 0, bestY = 0;
    for (let r = row - 1; r <= row + 1; r++) {
      const cy = r * h;
      const off = (r & 1) ? s * 0.5 : 0;
      const col = Math.round((u - off) / s);
      for (let c = col - 1; c <= col + 1; c++) {
        const cx = c * s + off;
        const d = Math.hypot(u - cx, v - cy);
        if (d < bestD) { secondD = bestD; bestD = d; bestX = cx; bestY = cy; }
        else if (d < secondD) secondD = d;
      }
    }
    return { edge: secondD - bestD, cx: bestX, cy: bestY, dist: bestD };
  }

  const staticBg = new Uint32Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, edge, thick = 2) {
    if (bx1 < bx0) return;
    for (let y = by0 - thick; y <= by1 + thick; y++) {
      for (let x = bx0 - thick; x <= bx1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Dark iridescent chitinous insect eye socket rim & brow plate along lower-left
  for (let y = 24; y <= 148; y++) {
    for (let x = 16; x <= 142; x++) {
      const u = (x - 76) / 57.5;
      const v = (y - 87) / 56.5;
      const r2 = u * u + v * v;
      if (r2 <= 1 && (u < 0.28 || v > -0.14)) {
        const fine = (hash2(x, y) - 0.5) * 0.08;
        const rim = r2 > 0.78 ? 0.14 : 0;
        const l = 0.42 - 0.26 * u - 0.24 * v + rim + fine;
        putTmp(x, y, pick(SOCKET, l, x, y, 0.45));
      }
    }
  }
  // Sculpted angular dragonfly cheek/brow plate tucked at lower-left
  for (let y = 112; y <= 142; y++) {
    for (let x = 32; x <= 80; x++) {
      const u = (x - 53) / 23.5, v = (y - 127) / 14;
      if (u * u + v * v <= 1) {
        const ridge = Math.abs(v + 0.15) < 0.16 ? 0.22 : 0;
        const l = 0.48 - 0.24 * u - 0.34 * v + ridge + (hash2(x, y) - 0.5) * 0.06;
        putTmp(x, y, pick(SOCKET, l, x, y, 0.42));
      }
    }
  }
  commit(staticBg, CK, 2);

  // 2. Precompute convex spherically mapped hexagonal compound eye dome pixels
  const cx = 86, cy = 79, rx = 58.5, ry = 56.0;
  const eyeMask = new Uint8Array(N * N);
  const eyePixels = [];
  for (let y = Math.ceil(cy - ry - 1); y <= Math.floor(cy + ry + 1); y++) {
    for (let x = Math.ceil(cx - rx - 1); x <= Math.floor(cx + rx + 1); x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      // Organic slightly curved teardrop/almond dragonfly eye contour
      const squash = nx + ny * 0.13;
      const r2 = squash * squash + ny * ny;
      if (r2 > 1) continue;

      const z = Math.sqrt(Math.max(0, 1 - r2));
      // Spherical perspective foreshortening along dome curvature
      const warp = 1 + (1 - z) * 0.48;
      const hu = (x - cx) * warp;
      const hv = (y - cy) * warp;
      const hc = hexCell(hu, hv);
      const isSeam = hc.edge < 1.32;
      const isInnerRim = !isSeam && hc.edge < 2.25;

      const diff = Math.max(0, -0.44 * nx - 0.54 * ny + 0.72 * z);
      const rimGlow = r2 > 0.70 ? (r2 - 0.70) * 0.58 : 0;
      let baseL = 0.14 + diff * 0.66 + rimGlow;

      // Each individual hexagonal ommatidium lens has its own tiny dome highlight!
      const lx = (hu - hc.cx) / 4.8;
      const ly = (hv - hc.cy) / 4.8;
      if (isSeam) {
        baseL -= 0.40;
      } else {
        const lensLight = Math.max(0, -0.4 * lx - 0.5 * ly + 0.4);
        baseL += (lensLight - 0.35) * 0.28;
        if (isInnerRim && (lx + ly > 0.2)) baseL -= 0.12;
        if (Math.hypot(lx + 0.26, ly + 0.28) < 0.32 && diff > 0.34) baseL += 0.22;
      }

      // Large crisp jewel specular reflection upper-left
      const specDist = Math.hypot((nx + 0.39) * 1.15, (ny + 0.36) * 0.90);
      const specMode = specDist < 0.12 && !isSeam ? 2 : specDist < 0.25 && !isSeam ? 1 : 0;
      // Warm rim bounce arc lower-right
      const bounceMode = (nx > 0.42 && ny > 0.28 && r2 > 0.58 && r2 < 0.88 && !isSeam) ? 1 : 0;

      const cellWX = cx + hc.cx / warp;
      const cellWY = cy + hc.cy / warp;
      const i = y * N + x;
      eyeMask[i] = 1;
      eyePixels.push({
        i, x, y, isSeam, baseL, specMode, bounceMode,
        cellDist: hc.dist, cellWX, cellWY,
        baseColor: specMode === 2 ? CW : specMode === 1 ? EMG[9] : bounceMode ? EMG[6] : pick(EMG, baseL, x, y, 0.38)
      });
    }
  }

  // Selective dark emerald-chitin outline around the compound eye dome
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (eyeMask[i]) continue;
      if (eyeMask[i - 1] || eyeMask[i + 1] || eyeMask[i - N] || eyeMask[i + N] ||
          eyeMask[i - 2] || eyeMask[i + 2] || eyeMask[i - 2 * N] || eyeMask[i + 2 * N]) {
        staticBg[i] = CK;
      }
    }
  }

  function putOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      putOut(x + k, y - 1, CK); putOut(x + k, y + 1, CK);
      putOut(x - 1, y + k, CK); putOut(x + 1, y + k, CK);
    }
    putOut(x, y, CW);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? col : CW;
      putOut(x - k, y, c); putOut(x + k, y, c);
      putOut(x, y - k, c); putOut(x, y + k, c);
    }
    if (r >= 4) {
      putOut(x - 1, y - 1, CW); putOut(x + 1, y - 1, CW);
      putOut(x - 1, y + 1, CW); putOut(x + 1, y + 1, CW);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const orbX = cx + Math.cos(t) * 33;
    const orbY = cy + Math.sin(t) * 29;
    const rIdx = Math.floor((f / 48) * RAINBOW.length * 2) % RAINBOW.length;
    const rCol = RAINBOW[rIdx];
    const rHi = RAIN_HI[rIdx];
    const rNext = RAINBOW[(rIdx + 1) % RAINBOW.length];

    out.set(staticBg);

    for (let p = 0; p < eyePixels.length; p++) {
      const q = eyePixels[p];
      if (q.specMode) {
        out[q.i] = q.baseColor;
        continue;
      }
      const dCell = Math.hypot(q.cellWX - orbX, q.cellWY - orbY);
      if (!q.isSeam && dCell < 25) {
        const dOrb = Math.hypot(q.x - orbX, q.y - orbY);
        if (dOrb < 5.0) { out[q.i] = CW; continue; }
        if (dCell < 11.5 && q.cellDist < 3.8) { out[q.i] = q.cellDist < 2.0 ? rHi : rCol; continue; }
        if (dCell < 19.5 && q.cellDist < 3.3) { out[q.i] = rNext; continue; }
        out[q.i] = pick(EMG, q.baseL + 0.24, q.x, q.y, 0.35);
      } else {
        out[q.i] = q.baseColor;
      }
    }

    // Crisp travelling jewel star glints
    const p1 = f % 16;
    if (p1 < 8) {
      star(orbX, orbY, [1, 3, 5, 6, 5, 3, 1, 0][p1], rCol);
    }
    const p2 = (f + 24) % 48;
    if (p2 % 16 < 7) {
      star(60, 50, [1, 3, 4, 4, 3, 2, 0][p2 % 16], EMG[8]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonfly_compound_eye_hi;
},
function(){
const hot_spiced_hibiscus_mug_hi = (() => {
  // 八角が香る温かいハイビスカス茶　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const OUT_M = hex("#363042");
  const CW = hex("#ffffff");
  const MUG = R("#6e7b94", "#8a98b3", "#a7b5cf", "#c2cee3", "#d9e2f0", "#ebf0f8", "#f6f8fc", "#ffffff");
  const TEA = R("#380517", "#5c0b25", "#851234", "#b01c43", "#d92b54", "#f2496d", "#ff758f", "#ffa6b8", "#ffd6df");
  const ANISE = R("#261009", "#401d11", "#5e2c1a", "#824024", "#a85932", "#cc7a47", "#ebb075");
  const SEED = R("#1f0c06", "#4f2412", "#8a4822", "#d49150");
  const PETAL = R("#8f1232", "#bf2144", "#ed4261", "#ff879c");
  const GOLD = hex("#ffde5c");
  const MIST_C = hex("#fff0f4");
  const MIST_M = hex("#f7d5de");
  const MIST_E = hex("#c78397");

  const staticBuf = new Uint32Array(N * N);
  const teaPixels = [];
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, edge, thick = 2) {
    if (bx1 < bx0) return;
    for (let y = by0 - thick; y <= by1 + thick; y++) {
      for (let x = bx0 - thick; x <= bx1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Plump curved white glazed ceramic mug handle (right)
  for (let s = 0; s <= 180; s++) {
    const a = -Math.PI * 0.48 + (s / 180) * Math.PI * 0.96;
    const hx = 114 + Math.cos(a) * 23.0;
    const hy = 99 + Math.sin(a) * 21.8;
    const hr = 6.9;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= hr * hr) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (hr * hr)));
          const l = 0.28 + 0.66 * Math.max(0, -0.35 * (dx / hr) - 0.62 * (dy / hr) + 0.72 * nz);
          putTmp(hx + dx, hy + dy, pick(MUG, l, Math.round(hx + dx), Math.round(hy + dy), 0.38));
        }
      }
    }
  }
  for (let s = 18; s <= 64; s++) {
    const a = -Math.PI * 0.46 + (s / 180) * Math.PI * 0.96;
    putTmp(114 + Math.cos(a) * 24.4, 96 + Math.sin(a) * 21.2, CW);
  }
  commit(staticBuf, OUT_M, 2);

  // 2. Plump rounded white porcelain mug body (slightly top-down angle)
  const mcx = 74, yTop = 73, yBot = 132;
  for (let y = yBot; y >= yTop; y--) {
    const hRatio = (y - yTop) / (yBot - yTop);
    const bulge = 1 + Math.sin(hRatio * Math.PI * 0.90) * 0.14 - Math.pow(hRatio, 4.2) * 0.19;
    const rx = 44.5 * bulge;
    const ry = 20.5 - hRatio * 3.4;
    for (let py = Math.ceil(y - ry); py <= Math.floor(y + ry); py++) {
      const v = (py - y) / ry;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let px0 = Math.ceil(mcx - sx); px0 <= Math.floor(mcx + sx); px0++) {
        const u = (px0 - mcx) / rx;
        const spec = Math.exp(-Math.pow((u + 0.46) * 4.4, 2)) * 0.36;
        const glaze = (hash2(px0, py) - 0.5) * 0.03;
        const l = 0.54 - 0.30 * u + spec - hRatio * 0.20 + glaze;
        putTmp(px0, py, pick(MUG, l, px0, py, 0.44));
      }
    }
  }
  // Delicate painted hibiscus flower emblem on front curve of white mug
  const fx = 74, fy = 121;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const px = fx + Math.cos(a) * 6.0;
    const py = fy + Math.sin(a) * 4.3;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 3.6, dy / 3.0) <= 1) {
          putTmp(px + dx, py + dy, dy < 0 ? PETAL[3] : i < 3 ? PETAL[2] : PETAL[1]);
        }
      }
    }
  }
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (dx * dx + dy * dy <= 4.5) putTmp(fx + dx, fy + dy, GOLD);
  }
  putTmp(fx, fy - 1, CW);

  // Left glossy ceramic specular ribbon
  for (let y = 96; y <= 125; y++) {
    const shift = y > 113 ? Math.round((y - 113) * 0.28) : 0;
    putTmp(36 + shift, y, CW); putTmp(37 + shift, y, CW);
    putTmp(38 + shift, y, MUG[6]);
  }
  // Thick rounded drinking lip rim
  for (let y = Math.ceil(yTop - 22.8); y <= Math.floor(yTop + 22.8); y++) {
    const v = (y - yTop) / 22.8;
    const sx = 46.2 * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(mcx - sx); x <= Math.floor(mcx + sx); x++) {
      const u = (x - mcx) / 46.2;
      putTmp(x, y, pick(MUG, 0.72 - 0.16 * u - 0.14 * v, x, y, 0.34));
    }
  }
  // Softly shaded porcelain interior upper rim wall
  for (let y = Math.ceil(yTop + 1 - 18.8); y <= Math.floor(yTop + 1 + 18.8); y++) {
    const v = (y - (yTop + 1)) / 18.8;
    const sx = 39.2 * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(mcx - sx); x <= Math.floor(mcx + sx); x++) {
      putTmp(x, y, pick(MUG, 0.30 + v * 0.34, x, y, 0.36));
    }
  }
  // Vibrant ruby-crimson hibiscus tea surface pixel list
  const ly = yTop + 4.8;
  for (let y = Math.ceil(ly - 17.0); y <= Math.floor(ly + 17.0); y++) {
    const v = (y - ly) / 17.0;
    const sx = 38.0 * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(mcx - sx); x <= Math.floor(mcx + sx); x++) {
      const u = (x - mcx) / 38.0;
      const r = Math.hypot(u, v);
      teaPixels.push({ i: y * N + x, x, y, u, v, r });
    }
  }
  commit(staticBuf, OUT_M, 2);

  function putOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
  }
  function drawPodLine(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) putOut(x + dx, y + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 2.1;
    const rot = Math.sin(t * 2) * 0.085;

    out.set(staticBuf);

    // Rich crimson hibiscus tea liquid with subtle concentric ripples around star anise
    for (let k = 0; k < teaPixels.length; k++) {
      const p = teaPixels[k];
      const rip = Math.sin(p.r * 13 - t * 2) * 0.11;
      const glow = Math.max(0, 1 - p.r * 0.92) * 0.30;
      const l = 0.44 - 0.18 * p.u - 0.20 * p.v + glow + rip;
      out[p.i] = pick(TEA, l, p.x, p.y, 0.44);
    }

    // Glossy liquid rim highlight arc
    for (let i = 0; i <= 28; i++) {
      const a = Math.PI * 0.85 + (i / 28) * Math.PI * 0.52;
      const hx = mcx + Math.cos(a) * 30.2;
      const hy = ly + Math.sin(a) * 12.2;
      const col = i > 7 && i < 20 ? CW : TEA[7];
      putOut(hx, hy, col);
      if (i > 9 && i < 18) putOut(hx, hy + 1, TEA[8]);
    }

    // Floating hibiscus petal curls
    for (const [px0, py0, col1, col2, ph] of [
      [48, ly + 4 + Math.sin(t + 1) * 1.2, PETAL[2], PETAL[3], 0],
      [98, ly - 3 - Math.sin(t) * 1.2, PETAL[1], PETAL[2], 1]
    ]) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 4.8, dy / 2.8) <= 1) putOut(px0 + dx, py0 + dy, dy < 0 ? col2 : col1);
      }
      putOut(px0 - 2, py0 - 1, CW);
    }

    // Detailed 8-pointed star anise pod floating and gently bobbing in the center
    const ax = mcx + 1, ay = ly + 0.5 + bob;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + rot;
      const ex = ax + Math.cos(a) * 18.8;
      const ey = ay + Math.sin(a) * 10.4;
      // Outer dark toasted pod outline shadow
      drawPodLine(ax, ay + 1, ex, ey + 1, 3.0, ANISE[0]);
      // Sculpted woody boat-like carpel pod walls
      drawPodLine(ax, ay, ex, ey, 2.4, Math.sin(a) < 0 ? ANISE[4] : ANISE[2]);
      drawPodLine(ax, ay - 0.5, ax + Math.cos(a) * 16.5, ay + Math.sin(a) * 9.0, 1.4, Math.sin(a) < 0 ? ANISE[6] : ANISE[4]);
      // Recessed hollowed carpel cavity with plump glossy chestnut seed inside
      const sx = ax + Math.cos(a) * 9.2;
      const sy = ay + Math.sin(a) * 5.1;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx / 2.8, dy / 1.8) <= 1) putOut(sx + dx, sy + dy, SEED[0]);
        }
      }
      putOut(sx, sy, SEED[2]);
      putOut(sx - 1, sy, SEED[3]);
      putOut(sx - 1, sy - 1, ANISE[6]);
      putOut(ex, ey, ANISE[0]);
    }
    // Central woody crown button
    for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (Math.hypot(dx / 4.2, dy / 2.8) <= 1) putOut(ax + dx, ay + dy, dy < 0 ? ANISE[2] : ANISE[0]);
    }
    putOut(ax - 1, ay - 1, ANISE[6]);

    // Delicate ruby tea sparkle glints
    const sp = f % 24;
    if (sp < 6) {
      const gx = 56, gy = ly - 5;
      putOut(gx, gy, CW);
      if (sp >= 2 && sp <= 4) {
        putOut(gx - 2, gy, TEA[7]); putOut(gx + 2, gy, TEA[7]);
        putOut(gx - 1, gy, CW); putOut(gx + 1, gy, CW);
        putOut(gx, gy - 1, CW); putOut(gx, gy + 1, CW);
        putOut(gx, gy - 2, TEA[7]); putOut(gx, gy + 2, TEA[7]);
      }
    }
    if ((f + 12) % 24 < 6) { putOut(91, ly + 8, CW); putOut(92, ly + 8, TEA[8]); }

    // 3 rose-tinted warm wispy steam plumes wafting gently above the mug
    const plumes = [
      { bx: 55, by: 52, h: 30, ph: 0 },
      { bx: 74, by: 48, h: 36, ph: 1.8 },
      { bx: 95, by: 52, h: 29, ph: 3.5 }
    ];
    const mist = [];
    for (const pl of plumes) {
      for (let k = 0; k < pl.h; k++) {
        const u = k / pl.h;
        const cyc = ((k * 0.42 - f * 0.5 + pl.ph * 2) % 12 + 12) % 12;
        if (cyc >= 8.2) continue;
        const sx = pl.bx + Math.sin(k * 0.19 - t * 2 + pl.ph) * (3.4 + u * 4.2);
        const sy = pl.by - k;
        const w = Math.max(1, Math.round((1.5 + Math.sin(u * Math.PI) * 2.2) * (1 - u * 0.25)));
        for (let dx = -w; dx <= w; dx++) mist.push([Math.round(sx + dx), Math.round(sy), Math.abs(dx) < w ? 1 : 0]);
      }
    }
    for (const [mx, my] of mist) {
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + ox, y = my + oy;
        if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && !out[y * N + x]) out[y * N + x] = MIST_E;
      }
    }
    for (const [mx, my, core] of mist) {
      if (mx >= 4 && my >= 4 && mx < N - 4 && my < N - 4) out[my * N + mx] = core ? MIST_C : MIST_M;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_spiced_hibiscus_mug_hi;
},
function(){
const canal_lock_wheel_gate_hi = (() => {
  // 運河の水門を開ける手動輪っか柱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const CK = hex("#1b1a29");
  const CW = hex("#ffffff");
  const STONE = R("#2d3442", "#434c5e", "#5b667d", "#74819c", "#919eb8", "#b0bdd6", "#d0dbeb");
  const MOSS = R("#1e3d2e", "#2d5c42", "#438057", "#63a86b", "#8fd182");
  const BLUE = R("#0f2242", "#163563", "#204b85", "#2d64ab", "#3f7fd1", "#61a1eb", "#8ec4f7", "#c4e4ff");
  const RED = R("#450c15", "#691421", "#941d2d", "#bd2b3b", "#de434d", "#f56c69", "#ffa39b", "#ffd4cf");
  const BRASS = R("#402b0b", "#634513", "#8a621c", "#b88728", "#dea93c", "#f5cc5d", "#fff0a3");
  const STEEL = R("#2d3342", "#485266", "#697691", "#8e9eb8", "#b8c7de", "#e0eaf7");
  const WOOD = R("#331a0e", "#542c17", "#784124", "#9e5932", "#c47847", "#e6a46e");
  const WATER = R("#143973", "#1e529e", "#2e72c7", "#4c96eb", "#80c2f7", "#c4ecff");

  const staticBg = new Uint32Array(N * N);
  const waterMask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rectTmp(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) putTmp(x + i, y + j, typeof fn === "function" ? fn(i, j, w, h) : fn);
  }
  function ovalTmp(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= Math.floor(cy + ry + 1); y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= Math.floor(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) putTmp(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function commit(dest, edge, thick = 2) {
    if (bx1 < bx0) return;
    for (let y = by0 - thick; y <= by1 + thick; y++) {
      for (let x = bx0 - thick; x <= bx1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Canal water basin patch on right embankment edge
  rectTmp(104, 130, 44, 16, (i, j) => {
    waterMask[(130 + j) * N + (104 + i)] = 1;
    return pick(WATER, 0.25 + (1 - j / 16) * 0.28, 104 + i, 130 + j, 0.3);
  });
  commit(staticBg, CK, 2);

  // 2. Hewn weathered ashlar granite embankment stone blocks with moss tufts
  rectTmp(18, 118, 106, 29, (i, j, w, h) => {
    const gr = (hash2(i, j) - 0.5) * 0.12;
    const isJoint = j === 14 || j === 15 ||
      (j < 14 && (i === 32 || i === 33 || i === 67 || i === 68 || i === 94 || i === 95)) ||
      (j > 15 && (i === 18 || i === 19 || i === 50 || i === 51 || i === 84 || i === 85));
    if (isJoint) return STONE[0];
    let l = 0.52 - (j / h) * 0.26 + gr;
    if (j < 4) l += 0.28;
    else if (j === 16) l += 0.18;
    if (j > 25) l -= 0.24;
    if (j < 14 && (i === 34 || i === 69 || i === 96)) l += 0.16;
    if (j > 15 && (i === 20 || i === 52 || i === 86)) l += 0.16;
    return pick(STONE, l, 18 + i, 118 + j, 0.48);
  });
  // Velvety green moss clumps creeping across weathered stone joints
  for (const [mx, my, rx, ry] of [[28, 144, 7.5, 4.0], [116, 122, 6.2, 3.6], [118, 140, 6.8, 4.2], [68, 132, 4.5, 2.5]]) {
    ovalTmp(mx, my, rx, ry, (x, y, u, v) => {
      const m = hash2(x, y) * 0.22;
      return pick(MOSS, 0.56 - v * 0.34 - u * 0.14 + m, x, y, 0.45);
    });
  }
  commit(staticBg, CK, 2);

  // 3. Heavy bolted blue cast-iron gear pedestal column
  // Wide flared flange base with steel anchor bolts
  rectTmp(43, 108, 54, 10, (i, j) => {
    const l = j < 2 ? 0.72 : j > 7 ? 0.18 : 0.45 - Math.abs(i - 27) / 40 * 0.22;
    return pick(BLUE, l + (hash2(i, j) - 0.5) * 0.05, 43 + i, 108 + j, 0.42);
  });
  for (const bx of [49, 60, 80, 91]) {
    ovalTmp(bx, 111, 2.5, 2.0, (x, y, u, v) => pick(STEEL, 0.65 - u * 0.25 - v * 0.35, x, y, 0.25));
  }
  // Ribbed cast-iron column body
  for (let y = 37; y <= 108; y++) {
    const w = y < 52 ? 30 : y > 96 ? 38 : 33;
    const x0 = 70 - Math.floor(w / 2);
    for (let x = x0; x < x0 + w; x++) {
      const u = (x - 70) / (w * 0.5);
      const spec = Math.exp(-Math.pow((u + 0.42) * 3.8, 2)) * 0.32;
      const rib = (Math.abs(u - 0.15) < 0.08 || Math.abs(u + 0.15) < 0.08) && y > 48 && y < 95 ? 0.08 : 0;
      const grain = (hash2(x, y) - 0.5) * 0.05;
      putTmp(x, y, pick(BLUE, 0.44 - u * 0.26 + spec + rib + grain, x, y, 0.44));
    }
  }
  // Decorative cast waist collar band with brass trim strip
  rectTmp(51, 82, 38, 6, (i, j) => j < 2 ? BLUE[6] : j > 4 ? BLUE[0] : BLUE[3]);
  rectTmp(52, 84, 36, 2, (i, j) => j === 0 ? BRASS[5] : BRASS[2]);
  // Crisp blue highlight stripe along left edge of column
  for (let y = 44; y <= 104; y++) { putTmp(60, y, BLUE[7]); putTmp(61, y, BLUE[6]); }
  // Domed top gearbox housing crown
  ovalTmp(70, 35, 18.0, 11.2, (x, y, u, v) => pick(BLUE, 0.52 - u * 0.26 - v * 0.34, x, y, 0.42));
  ovalTmp(63, 31, 6.2, 2.8, (x, y) => BLUE[7]);
  commit(staticBg, CK, 2);

  function drawPart(drawFn, edge = CK) {
    let px0 = N, py0 = N, px1 = 0, py1 = 0;
    function pT(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
      tmp[y * N + x] = c;
      if (x < px0) px0 = x; if (x > px1) px1 = x;
      if (y < py0) py0 = y; if (y > py1) py1 = y;
    }
    function oT(cx, cy, r, fn) {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) pT(cx + dx, cy + dy, typeof fn === "function" ? fn(dx, dy) : fn);
        }
      }
    }
    function lT(x0, y0, x1, y1, r, fn) {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        oT(x, y, r, fn);
      }
    }
    drawFn(pT, oT, lT);
    if (px1 < px0) return;
    for (let y = py0 - 2; y <= py1 + 2; y++) {
      for (let x = px0 - 2; x <= px1 + 2; x++) {
        const i = y * N + x;
        if (tmp[i]) { out[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
            tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) {
          out[i] = edge;
        }
      }
    }
    for (let y = py0; y <= py1; y++) tmp.fill(0, y * N + px0, y * N + px1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const raw = (f / 48) * Math.PI * 2;
    // Authentic heavy manual ratchet rotation (subtle straining pulse per spoke tooth)
    const theta = raw + 0.085 * Math.sin(raw * 6);
    const gearAng = -theta * 2;
    const rackShift = Math.round(Math.sin(raw * 6) * 2.0);
    const chug = Math.sin(raw * 6) > 0.72 ? 1 : 0;

    out.set(staticBg);

    // Animated glistening canal water ripples along right embankment
    for (let x = 108; x <= 143; x += 9) {
      const sh = ((Math.floor(f / 3) + x) % 6) - 2;
      const rx = x + sh;
      if (rx >= 106 && rx <= 145) {
        out[133 * N + rx] = WATER[5]; out[133 * N + rx + 1] = WATER[5]; out[133 * N + rx + 2] = WATER[4];
        out[140 * N + (rx - 2)] = WATER[4]; out[140 * N + (rx - 1)] = WATER[3];
      }
    }

    // 1. Rising steel toothed rack shaft peeking cleanly out top of pedestal
    drawPart((pT, oT) => {
      const ry = 17 + rackShift;
      for (let y = ry; y <= ry + 22; y++) {
        for (let x = 65; x <= 75; x++) {
          const u = (x - 70) / 5;
          pT(x, y, pick(STEEL, 0.52 - u * 0.34, x, y, 0.32));
        }
      }
      // Machined rack teeth along right edge
      for (let k = 0; k < 5; k++) {
        const ty = ry + 3 + k * 4;
        for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 4; dx++) pT(75 + dx, ty + dy, dy === 0 ? STEEL[4] : STEEL[0]);
      }
      // Beveled steel cap knob on top of shaft
      oT(70, ry, 5.2, (dx, dy) => pick(STEEL, 0.62 - dx * 0.08 - dy * 0.1, dx, dy, 0.25));
      pT(68, ry - 2, CW); pT(69, ry - 2, CW);
    });

    // 2. Interlocking antique brass spur gear wheel spinning inside column cutout
    const gx = 77, gy = 61 + chug;
    drawPart((pT, oT) => {
      const teeth = 10;
      for (let i = 0; i < teeth; i++) {
        const a = gearAng + (i / teeth) * Math.PI * 2;
        const tx = gx + Math.cos(a) * 16.5;
        const ty = gy + Math.sin(a) * 16.5;
        oT(tx, ty, 3.6, (dx, dy) => pick(BRASS, 0.56 - Math.sin(a) * 0.22 - dy * 0.08, dx, dy, 0.3));
      }
      oT(gx, gy, 13.8, (dx, dy) => {
        const r = Math.hypot(dx, dy) / 13.8;
        return pick(BRASS, 0.58 - dx * 0.025 - dy * 0.03 + (r > 0.72 ? -0.14 : 0.06), dx, dy, 0.35);
      });
      oT(gx, gy, 5.6, (dx, dy) => pick(BRASS, 0.18 + (dx + dy < 0 ? 0.12 : 0), dx, dy, 0.25));
      oT(gx, gy, 3.0, (dx, dy) => STEEL[dx + dy < 0 ? 4 : 1]);
      pT(gx - 5, gy - 5, BRASS[6]); pT(gx - 6, gy - 4, CW);
    });

    // 3. Large prominent crimson cast-iron spoked handwheel (rotating right side)
    const wx = 105, wy = 71, wr = 34.5;
    drawPart((pT, oT, lT) => {
      // 6 contoured cast-iron spokes
      for (let i = 0; i < 6; i++) {
        const a = theta + (i / 6) * Math.PI * 2;
        const ex = wx + Math.cos(a) * (wr - 2.5);
        const ey = wy + Math.sin(a) * (wr - 2.5);
        lT(wx, wy, ex, ey, 3.0, (dx, dy) => pick(RED, 0.48 - Math.sin(a) * 0.22 - dy * 0.09, dx, dy, 0.35));
      }
      // Thick beveled outer red wheel rim
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const rx = wx + Math.cos(a) * wr;
        const ry = wy + Math.sin(a) * wr;
        const rimLight = 0.50 - 0.26 * Math.cos(a) - 0.38 * Math.sin(a);
        oT(rx, ry, 4.9, (dx, dy) => {
          const nz = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / 26));
          const l = rimLight + nz * 0.22 - dy * 0.06 - dx * 0.03;
          return pick(RED, l, Math.round(rx + dx), Math.round(ry + dy), 0.35);
        });
      }
      // Crisp specular reflection arc on upper-left outer rim
      for (let i = 0; i <= 20; i++) {
        const a = Math.PI * 0.96 + (i / 20) * Math.PI * 0.48;
        pT(wx + Math.cos(a) * (wr + 1.8), wy + Math.sin(a) * (wr + 1.8), CW);
        pT(wx + Math.cos(a) * (wr + 0.8), wy + Math.sin(a) * (wr + 0.8), RED[7]);
      }
      // Center hub boss with antique brass hex nut
      oT(wx, wy, 10.2, (dx, dy) => pick(RED, 0.48 - dx * 0.04 - dy * 0.05, dx, dy, 0.35));
      oT(wx, wy, 4.8, (dx, dy) => pick(BRASS, 0.62 - dx * 0.08 - dy * 0.1, dx, dy, 0.28));
      pT(wx - 2, wy - 2, BRASS[6]);

      // Turned oak crank handle knob protruding from spoke 0
      const kx = wx + Math.cos(theta) * (wr + 1.5);
      const ky = wy + Math.sin(theta) * (wr + 1.5);
      oT(kx, ky, 6.2, (dx, dy) => pick(WOOD, 0.56 - dx * 0.06 - dy * 0.08, dx, dy, 0.38));
      pT(kx - 2, ky - 2, CW); pT(kx - 1, ky - 2, WOOD[5]);
    });

    // Crisp metallic click sparkle when brass gear teeth engage
    if (chug) {
      out[(gy - 10) * N + (gx - 14)] = CW;
      out[(gy - 10) * N + (gx - 13)] = BRASS[6];
      out[(gy - 9) * N + (gx - 15)] = BRASS[6];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canal_lock_wheel_gate_hi;
}
]);
