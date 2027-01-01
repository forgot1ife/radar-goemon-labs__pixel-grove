window.pixelBatch("9401-hi",[
function(){
const food_nikuman_mini_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const alphaMask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, v, x, y, spread) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * spread;
    const idx = clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1);
    return ramp[idx];
  }

  // Palettes (dark cool shadow -> warm lit highlight)
  const doughR = ["#867996", "#a498b3", "#c3b9ce", "#dad4e2", "#ebe6ee", "#f6f3f6", "#fffdf9", "#ffffff"].map(hex);
  const crumbR = ["#9e8fa3", "#baa9b8", "#d4c6ce", "#e8dde0", "#f5efeb"].map(hex);
  const ankoR = ["#160f1c", "#261a2e", "#382640", "#4f3754", "#6b4f6e", "#8d6f8b", "#baa2b6"].map(hex);
  const paperR = ["#b5a48e", "#cdbc9f", "#e3d4b8", "#f3e7ce", "#fbf4e3"].map(hex);
  const dishR = ["#6f5042", "#8e6953", "#b18569", "#cf9f7e", "#e3b996"].map(hex);
  const rimShadow = hex("#45334d");
  const baseShade = hex("#2f1f30");

  // Ground shadow / parchment base sheet beneath split nikuman
  function drawParchment() {
    for (let y = 116; y <= 145; y++) {
      for (let x = 22; x <= 142; x++) {
        const dx = (x - 82) / 57, dy = (y - 129) / 14;
        const n = snoise(x * 0.14, y * 0.22);
        const d = dx * dx + dy * dy + (n - 0.5) * 0.16;
        if (d > 1.0) continue;
        const i = y * N + x;
        // Soft folded bamboo steamer / wax paper edge
        const edge = 1 - d;
        if (y > 134 && d > 0.42) {
          const val = clamp(0.18 + edge * 0.7 - (x - 42) * 0.004 + (n - 0.5) * 0.18, 0, 1);
          base[i] = sampleRamp(dishR, val, x, y, 0.12);
        } else {
          // Crinkled white steaming paper
          const crinkle = Math.sin(x * 0.28 + n * 3.5) * 0.12;
          const distBun = Math.min(
            Math.hypot((x - 56) / 30, (y - 125) / 10),
            Math.hypot((x - 108) / 30, (y - 125) / 10)
          );
          const ao = clamp(distBun * 0.85, 0.15, 1);
          const val = clamp(0.28 + ao * 0.62 + crinkle - (y - 118) * 0.015, 0, 1);
          base[i] = sampleRamp(paperR, val, x, y, 0.14);
        }
        alphaMask[i] = 1;
      }
    }
  }

  // Sculpted half bun: side = -1 (left half), +1 (right half)
  function drawHalfBun(side, cx, cy, rx, ry) {
    const tilt = side * 0.16; // tilted open toward viewer
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let y = 38; y <= 136; y++) {
      for (let x = 16; x <= 148; x++) {
        const lx = x - cx, ly = y - cy;
        // Rotated local frame
        const u = (lx * ct + ly * st) / rx;
        const v = (-lx * st + ly * ct) / ry;

        // Cut plane faces inward (u * side < 0 is interior face, so outer dome exists when u*side >= -0.32)
        const cutPos = side < 0 ? 0.34 : -0.34;
        const inSide = side < 0 ? u <= cutPos : u >= cutPos;

        // Flattened plump cushion profile
        const squashedV = v > 0 ? v * 1.12 : v * (1.0 + 0.12 * Math.max(0, -v));
        const r2 = u * u * (Math.abs(u) > 0.2 ? 0.96 : 1.05) + squashedV * squashedV;

        // Outer pleats radiating from top crown
        const ang = Math.atan2(v + 0.72, u * 1.25);
        const pleatMask = clamp(1 - Math.abs(v + 0.15) * 0.95, 0, 1);
        const pleat = Math.sin(ang * 11 + side * 0.7) * 0.045 * pleatMask * (v < 0.35 ? 1 : 0.25);
        const nPore = snoise(x * 0.38, y * 0.38);
        const nFine = hash(x, y);

        if (inSide && r2 <= 1.0 + pleat * 1.6) {
          // Determine outer surface normal
          let nz = Math.sqrt(clamp(1 - r2, 0.001, 1));
          let nx = u, ny = squashedV;
          const pleatSlope = Math.cos(ang * 11 + side * 0.7) * 0.22 * pleatMask;
          nx += pleatSlope * Math.cos(ang);
          ny += pleatSlope * Math.sin(ang) * 0.55;
          const nl = Math.hypot(nx, ny, nz) || 1;
          nx /= nl; ny /= nl; nz /= nl;

          // Key light top-left-front
          let lit = -0.45 * nx - 0.58 * ny + 0.68 * nz;
          lit = 0.44 + lit * 0.58;
          // Warm bounce from lower paper
          if (ny > 0.48) lit += (ny - 0.48) * 0.24;
          // Steamed bun dimples & soft porous skin
          lit += (nPore - 0.5) * 0.11 + (nFine - 0.5) * 0.03;
          // Soft crease lines between pleats near top
          const crease = Math.sin(ang * 11 + side * 0.7);
          if (v < 0.1 && v > -0.82 && crease < -0.68) {
            lit -= (-0.68 - crease) * 0.55 * (1 - Math.abs(v + 0.35));
          }
          // Subtle soft brown bottom edge from steamer liner
          const i = y * N + x;
          if (v > 0.72 && nPore > 0.35) {
            base[i] = sampleRamp(paperR, clamp(lit * 0.85 - 0.12, 0.05, 0.9), x, y, 0.12);
          } else {
            // Soft outer cool tint near rim
            if (r2 > 0.84) lit -= (r2 - 0.84) * 1.15;
            base[i] = sampleRamp(doughR, clamp(lit, 0, 1), x, y, 0.15);
          }
          alphaMask[i] = 1;
        }
      }
    }

    // Torn fluffy inner dough rim facing center
    const cutX = cx - side * 12;
    for (let y = 52; y <= 130; y++) {
      for (let x = cutX - 18; x <= cutX + 18; x++) {
        const dx = (x - cutX) / 15.5;
        const dy = (y - 94) / 33;
        const tear = (snoise(x * 0.32, y * 0.32) - 0.5) * 0.24 + (hash(x, y) - 0.5) * 0.08;
        const d = dx * dx + dy * dy + tear;
        if (d > 1.0) continue;
        // Fluffy thick white cross-section ring
        const i = y * N + x;
        const pores = snoise(x * 0.75 + 3.1, y * 0.75 - 1.4);
        const hole = pores < 0.28 ? -0.22 : (pores > 0.72 ? 0.1 : 0);
        const lit = clamp(0.68 - dy * 0.22 - Math.abs(dx) * 0.18 + hole + (hash(x, y) - 0.5) * 0.06, 0.08, 0.98);
        base[i] = sampleRamp(crumbR, lit, x, y, 0.16);
        alphaMask[i] = 1;
      }
    }
  }

  // Glossy black sesame paste (kurogoma-an) mound bulging from both torn halves
  function drawSesameFilling() {
    const blobs = [
      { cx: 70, cy: 96, rx: 19, ry: 22 },
      { cx: 95, cy: 98, rx: 20, ry: 23 },
      { cx: 82, cy: 91, rx: 14, ry: 17 },
      { cx: 82, cy: 108, rx: 16, ry: 13 }
    ];
    for (let y = 66; y <= 126; y++) {
      for (let x = 48; x <= 118; x++) {
        let maxF = -1, bx = 0, by = 0, brx = 1, bry = 1;
        for (const b of blobs) {
          const u = (x - b.cx) / b.rx, v = (y - b.cy) / b.ry;
          const n = (snoise(x * 0.19, y * 0.19) - 0.5) * 0.22;
          const f = 1 - (u * u + v * v + n);
          if (f > maxF) { maxF = f; bx = b.cx; by = b.cy; brx = b.rx; bry = b.ry; }
        }
        if (maxF < 0) continue;
        // Swirly glossy paste normal
        const u = (x - bx) / brx, v = (y - by) / bry;
        const swirl = snoise(x * 0.24 + Math.sin(y * 0.18) * 1.3, y * 0.24 - Math.cos(x * 0.16) * 1.1);
        const nz = Math.sqrt(clamp(maxF, 0.01, 1));
        const lit = clamp(0.28 + (-0.42 * u - 0.58 * v + 0.65 * nz) * 0.62 + (swirl - 0.5) * 0.34, 0, 1);

        // Dark glossy core with tiny crisp sesame speck & wet highlights
        const speck = hash(x * 3 + 7, y * 3 + 11);
        let col = sampleRamp(ankoR, lit * 0.85, x, y, 0.14);
        // Glossy wet sheen ribbons along upper rounded ridges
        const sheen1 = Math.hypot((x - 67) / 6.5, (y - 84) / 4.2);
        const sheen2 = Math.hypot((x - 91) / 5.5, (y - 87) / 3.8);
        const sheen3 = Math.hypot((x - 79) / 4.5, (y - 102) / 3.0);
        if (sheen1 < 0.72 || sheen2 < 0.68 || sheen3 < 0.62) {
          col = sheen1 < 0.38 || sheen2 < 0.35 ? hex("#d6c6d9") : ankoR[5];
        } else if (speck > 0.965) {
          col = ankoR[4]; // subtle roasted sesame grain catchlight
        }
        // Subtle bridge shadow right in the center crease where two halves meet
        const crease = Math.exp(-Math.pow((x - 82) / 3.8, 2));
        if (crease > 0.45 && y > 74 && y < 118) col = mix(col, hex("#0e0814"), crease * 0.55);

        const i = y * N + x;
        base[i] = col;
        alphaMask[i] = 1;
      }
    }
    // Bridge ribbon of glossy dark paste stretching between the split halves
    for (let y = 92; y <= 104; y++) {
      for (let x = 76; x <= 88; x++) {
        const pinch = 1 + Math.pow((x - 82) / 7, 2) * 0.5;
        const dy = Math.abs(y - 98) / (4.4 * pinch);
        if (dy > 1) continue;
        const i = y * N + x;
        const val = clamp(0.68 - dy * 0.6 + (y < 97 ? 0.2 : -0.15), 0.05, 0.95);
        base[i] = y === 96 && x >= 79 && x <= 85 ? hex("#cfb9d1") : sampleRamp(ankoR, val, x, y, 0.08);
        alphaMask[i] = 1;
      }
    }
  }

  // Build scene onto base buffer
  drawParchment();
  drawHalfBun(-1, 56, 89, 34, 41);
  drawHalfBun(1, 108, 90, 34, 41);
  // Subtle crevice shadow between the two buns above the filling
  for (let y = 50; y <= 84; y++) {
    for (let x = 79; x <= 85; x++) {
      const i = y * N + x;
      if (!alphaMask[i]) continue;
      if (Math.abs(x - 82) <= 2) {
        base[i] = mix(base[i], rimShadow, 0.52);
      } else {
        base[i] = mix(base[i], doughR[1], 0.25);
      }
    }
  }
  drawSesameFilling();

  // Add subtle glossy sesame smear dots on torn inner crumb edges
  const smears = [[62, 114], [101, 116], [74, 73], [90, 74]];
  for (const [sx, sy] of smears) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (dx * dx + dy * dy <= 1) {
        base[(sy + dy) * N + (sx + dx)] = dx === 0 && dy === -1 ? ankoR[3] : ankoR[1];
      }
    }
  }

  // Selective colored outline around bun + parchment
  const sprite = new Uint32Array(N * N);
  const spriteMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (alphaMask[i]) {
        sprite[i] = base[i];
        spriteMask[i] = 1;
      } else if (alphaMask[i - 1] || alphaMask[i + 1] || alphaMask[i - N] || alphaMask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        const tone = y > 128 ? baseShade : (y < 58 ? mix(nb, rimShadow, 0.62) : mix(nb, baseShade, 0.72));
        sprite[i] = tone;
        spriteMask[i] = 1;
      }
    }
  }
  // Slightly stronger 2px grounded outline along bottom edge
  for (let y = 132; y < N - 3; y++) {
    for (let x = 20; x < N - 20; x++) {
      const i = y * N + x;
      if (!spriteMask[i] && alphaMask[i - N] && !alphaMask[i + N]) {
        sprite[i] = baseShade;
        spriteMask[i] = 1;
      }
    }
  }

  function addMistPuff(cx, cy, r) {
    const r2 = r * r;
    const x0 = Math.max(8, Math.floor(cx - r));
    const x1 = Math.min(N - 9, Math.ceil(cx + r));
    const y0 = Math.max(10, Math.floor(cy - r));
    const y1 = Math.min(N - 9, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }

  const mistBody = hex("#f7f9ff");
  const mistShade = hex("#d8e0f2");
  const mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.fill(0);
    mist.fill(0);

    // Subtle warm breathing swell on the upper bun halves
    const swell = Math.sin(ph) * 1.4;
    for (let y = 10; y < N - 6; y++) {
      const dyLift = y < 118 ? Math.round(swell * clamp((118 - y) / 68, 0, 1)) : 0;
      const sy = y + dyLift;
      if (sy < 0 || sy >= N) continue;
      const sRow = sy * N, dRow = y * N;
      for (let x = 10; x < N - 10; x++) {
        const c = sprite[sRow + x];
        if (c) out[dRow + x] = c;
      }
    }

    // Traveling glossy highlight sparkle on black sesame filling
    const gl = (Math.sin(ph - 0.6) + 1) * 0.5;
    if (gl > 0.72) {
      const gx = 68 + Math.round(Math.cos(ph) * 1.2);
      const gy = 84;
      out[gy * N + gx] = hex("#ffffff");
      out[gy * N + gx - 1] = hex("#e5d7e8");
      out[gy * N + gx + 1] = hex("#e5d7e8");
      out[(gy - 1) * N + gx] = hex("#e5d7e8");
      out[(gy + 1) * N + gx] = hex("#e5d7e8");
    }

    // Rising wispy steam plumes (3 strands, seamless 48-frame cycle)
    const strands = [
      { bx: 58, by: 48, h: 32, seed: 0.0 },
      { bx: 83, by: 44, h: 34, seed: 1.7 },
      { bx: 108, by: 49, h: 30, seed: 3.1 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 32; k++) {
        const t = ((k / 32 + f / 48 + s.seed * 0.13) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.2 + s.seed - ph) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.7 + 0.9;
        if (t > 0.05 && t < 0.95 && y > 13) addMistPuff(s.bx + sway, y, rad);
      }
    }

    // Draw crisp outlined steam pixels (alpha 255 only)
    for (let y = 10; y < 60; y++) {
      for (let x = 24; x < N - 24; x++) {
        const i = y * N + x;
        if (mist[i]) {
          out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        } else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) {
          out[i] = mistEdge;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_nikuman_mini_hi;
},
function(){
const food_corn_cream_croquette_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const crustR = ["#5e2510", "#7d3612", "#a24c16", "#c4681c", "#de8a24", "#f0ac36", "#facc56", "#ffe388"].map(hex);
  const creamR = ["#c0a894", "#d6c4b0", "#e9dcd0", "#f4ede2", "#fcf9f2", "#ffffff"].map(hex);
  const cornR = ["#b86412", "#da8c14", "#f2b41c", "#ffd43c", "#ffec7d"].map(hex);
  const leafR = ["#1f4f28", "#2f7438", "#489948", "#6ec05e", "#9edd7c"].map(hex);
  const plateR = ["#7a88a3", "#9fb0c8", "#c8d4e3", "#e2e8f2", "#f4f6fa", "#ffffff"].map(hex);
  const lineDark = hex("#381c1a");

  // White oval plate underneath
  for (let y = 108; y <= 145; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = (x - 82) / 63, v = (y - 125) / 18;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      let lit = 0.72 - u * 0.14 - v * 0.25;
      if (d > 0.72 && d < 0.88) lit += 0.16; // raised rim
      if (d > 0.88) lit -= 0.22;
      // Soft drop shadow directly under both halves
      const shL = Math.hypot((x - 48) / 28, (y - 121) / 10);
      const shR = Math.hypot((x - 116) / 28, (y - 121) / 10);
      const shM = Math.hypot((x - 82) / 18, (y - 124) / 7);
      const ao = Math.min(shL, shR, shM);
      if (ao < 1.0) lit -= (1 - ao) * 0.48;
      base[i] = rampPick(plateR, clamp(lit, 0, 1), x, y, 0.12);
      mask[i] = 1;
    }
  }

  // Fresh crisp parsley / lettuce sprig tucked behind left half
  function drawHerbLeaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - len - 6); y <= Math.ceil(cy + len + 6); y++) {
      for (let x = Math.floor(cx - len - 6); x <= Math.ceil(cx + len + 6); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / len;
        const v = (-dx * sa + dy * ca) / wid;
        if (u < -0.1 || u > 1.0) continue;
        const serrate = 0.12 * Math.sin(u * Math.PI * 6);
        const profile = Math.sin(Math.pow(clamp(u, 0, 1), 0.75) * Math.PI) * (0.9 + serrate);
        if (Math.abs(v) > profile) continue;
        const i = y * N + x;
        const vein = Math.exp(-Math.pow(v * 6, 2)) * 0.22;
        const lit = clamp(0.45 + u * 0.22 - v * 0.35 + vein, 0, 1);
        base[i] = rampPick(leafR, lit, x, y, 0.12);
        mask[i] = 1;
      }
    }
  }
  drawHerbLeaf(46, 62, -2.25, 19, 8.5);
  drawHerbLeaf(36, 70, -2.7, 17, 7.5);
  drawHerbLeaf(56, 60, -1.75, 15, 7.0);

  // Sculpted crispy panko croquette halves
  function drawHalfCroquette(cx, cy, rx, ry, side) {
    for (let y = 52; y <= 126; y++) {
      for (let x = 16; x <= 148; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        // Rough lacy panko silhouette edges
        const edgeN = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.16 + (hash(x >> 1, y >> 1) - 0.5) * 0.12;
        const r2 = u * u + v * v + edgeN;
        if (r2 > 1.0) continue;
        // Cut opening faces center
        const cutBoundary = side < 0 ? 0.58 : -0.58;
        if ((side < 0 && u > cutBoundary) || (side > 0 && u < cutBoundary)) continue;
        const nz = Math.sqrt(clamp(1 - r2, 0.01, 1));
        let lit = 0.44 + (-0.42 * u - 0.58 * v + 0.68 * nz) * 0.58;
        // Deep crisp flaky panko texture (alternating golden flakes & dark crevices)
        const f1 = snoise(x * 0.58 + side * 4.1, y * 0.58 - 2.3);
        const f2 = hash(x, y);
        const flake = (f1 - 0.5) * 0.38 + (f2 > 0.78 ? 0.22 : f2 < 0.22 ? -0.24 : 0);
        // Toasted slightly richer brown near lower belly & cut edge
        if (v > 0.45) lit -= (v - 0.45) * 0.28;
        if (Math.abs(u - cutBoundary) < 0.14) lit += 0.08;
        const i = y * N + x;
        base[i] = rampPick(crustR, clamp(lit + flake, 0, 1), x, y, 0.14);
        mask[i] = 1;
      }
    }
    // Crisp stray crumb flakes sticking around silhouette
    for (let k = 0; k < 28; k++) {
      const a = hash(k + side * 50, 9) * Math.PI * 2;
      const sx = Math.cos(a), sy = Math.sin(a);
      if ((side < 0 && sx > 0.45) || (side > 0 && sx < -0.45)) continue;
      const px = Math.round(cx + sx * (rx + 0.5));
      const py = Math.round(cy + sy * (ry + 0.5));
      if (px < 16 || px >= N - 16 || py < 50 || py >= 126) continue;
      const i = py * N + px;
      base[i] = k % 3 === 0 ? crustR[6] : crustR[4];
      mask[i] = 1;
    }
  }

  drawHalfCroquette(50, 92, 28, 30, -1);
  drawHalfCroquette(114, 92, 28, 30, 1);

  // Creamy molten white bechamel sauce spilling from split center & pooling onto plate
  const creamBlobs = [
    { cx: 82, cy: 90, rx: 18, ry: 20 },
    { cx: 69, cy: 98, rx: 13, ry: 15 },
    { cx: 95, cy: 98, rx: 13, ry: 15 },
    { cx: 76, cy: 112, rx: 10, ry: 12 },
    { cx: 88, cy: 113, rx: 10, ry: 12 },
    { cx: 82, cy: 123, rx: 28, ry: 7.2 },
    { cx: 61, cy: 125, rx: 11, ry: 5.5 },
    { cx: 103, cy: 125, rx: 11, ry: 5.5 }
  ];
  for (let y = 68; y <= 132; y++) {
    for (let x = 49; x <= 116; x++) {
      let best = -1, bx = 0, by = 0, brx = 1, bry = 1;
      for (const b of creamBlobs) {
        const u = (x - b.cx) / b.rx, v = (y - b.cy) / b.ry;
        const n = (snoise(x * 0.22, y * 0.22) - 0.5) * 0.22;
        const f = 1 - (u * u + v * v + n);
        if (f > best) { best = f; bx = b.cx; by = b.cy; brx = b.rx; bry = b.ry; }
      }
      if (best < 0) continue;
      const u = (x - bx) / brx, v = (y - by) / bry;
      const nz = Math.sqrt(clamp(best, 0.01, 1));
      const fold = Math.sin(x * 0.32 + snoise(x * 0.14, y * 0.14) * 2.6) * 0.16;
      let lit = 0.52 + (-0.38 * u - 0.54 * v + 0.65 * nz) * 0.44 + fold;
      if (best < 0.22) lit -= 0.24;
      // Warm golden bounce shadow right along the torn croquette walls
      if (Math.abs(x - 63) < 4 && y < 110) lit -= 0.22;
      if (Math.abs(x - 101) < 4 && y < 110) lit -= 0.20;
      const i = y * N + x;
      base[i] = rampPick(creamR, clamp(lit, 0, 1), x, y, 0.12);
      mask[i] = 1;
    }
  }
  // Thin dark warm-shadow seam along broken crust overhangs framing oozing cream
  for (let y = 72; y <= 112; y++) {
    for (const sx of [61, 62, 102, 103]) {
      const i = y * N + sx + Math.round(Math.sin(y * 0.3) * 1.2);
      if (mask[i]) base[i] = mix(base[i], crustR[1], 0.55);
    }
  }

  // Plump golden sweet corn kernels nestled inside the cream sauce
  const corns = [
    [76, 80, 4.3, 3.6], [88, 79, 4.0, 3.4], [82, 86, 4.6, 3.8],
    [70, 88, 4.2, 3.5], [94, 87, 4.1, 3.4], [75, 96, 4.5, 3.7],
    [87, 97, 4.4, 3.5], [80, 106, 4.2, 3.4], [91, 108, 3.9, 3.3],
    [72, 109, 3.8, 3.2], [79, 121, 3.7, 3.1], [94, 123, 3.6, 3.0],
    [65, 124, 3.3, 2.8]
  ];
  for (const [kx, ky, rx, ry] of corns) {
    for (let y = Math.floor(ky - ry - 1); y <= Math.ceil(ky + ry + 1); y++) {
      for (let x = Math.floor(kx - rx - 1); x <= Math.ceil(kx + rx + 1); x++) {
        const u = (x - kx) / rx, v = (y - ky) / ry;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const nz = Math.sqrt(clamp(1 - d, 0, 1));
        const lit = clamp(0.45 + (-0.42 * u - 0.56 * v + 0.66 * nz) * 0.62, 0, 1);
        const i = y * N + x;
        base[i] = (u < -0.25 && v < -0.25 && d < 0.36) ? hex("#fff9d4") : rampPick(cornR, lit, x, y, 0.08);
        mask[i] = 1;
      }
    }
  }

  // Scattered tiny dark golden crumbs on the white plate
  const crumbs = [[44, 132], [53, 134], [111, 133], [122, 131], [70, 134], [95, 135]];
  for (const [cx, cy] of crumbs) {
    const i = cy * N + cx;
    base[i] = crustR[3];
    base[i + 1] = crustR[5];
    mask[i] = 1;
    mask[i + 1] = 1;
  }

  // Selective colored outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 130 ? hex("#2c1d28") : mix(nb, lineDark, 0.68);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 132; y < N - 3; y++) {
    for (let x = 18; x < N - 18; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#261824");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(82, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(20, Math.floor(cx - r)); x <= Math.min(N - 20, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }

  const mistBody = hex("#f7f9ff");
  const mistShade = hex("#d6deef");
  const mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Subtle gleaming drip highlight gliding down the molten cream center
    const dripY = 79 + Math.round(((f % 24) / 24) * 32);
    if (dripY > 80 && dripY < 110) {
      const gx = 82 + Math.round(Math.sin(ph) * 2);
      out[dripY * N + gx] = hex("#ffffff");
      out[dripY * N + gx + 1] = hex("#fffdf2");
      out[(dripY - 1) * N + gx] = hex("#fffdf2");
    }

    // Sparkle glints on golden corn kernels
    const tw = Math.floor(f / 12) % 4;
    const sparkles = [[75, 79], [87, 96], [81, 85], [93, 86]];
    const [sx, sy] = sparkles[tw];
    const pulse = Math.sin((f % 12) / 12 * Math.PI);
    if (pulse > 0.35) {
      out[sy * N + sx] = hex("#ffffff");
      if (pulse > 0.7) {
        out[(sy - 1) * N + sx] = hex("#fff6c2");
        out[(sy + 1) * N + sx] = hex("#fff6c2");
        out[sy * N + (sx - 1)] = hex("#fff6c2");
        out[sy * N + (sx + 1)] = hex("#fff6c2");
      }
    }

    // Rising wispy steam from the hot cream split
    const strands = [
      { bx: 68, by: 58, h: 36, seed: 0.4 },
      { bx: 84, by: 56, h: 38, seed: 1.9 },
      { bx: 100, by: 60, h: 34, seed: 3.4 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 32; k++) {
        const t = ((k / 32 + f / 48 + s.seed * 0.17) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.2 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.7 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 16) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 14; y < 74; y++) {
      for (let x = 30; x < N - 30; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_corn_cream_croquette_hi;
},
function(){
const food_tonpeiyaki_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const ironR = ["#191522", "#282233", "#3a3247", "#4f465e", "#695e77", "#847892"].map(hex);
  const woodR = ["#4a2414", "#6e381d", "#94522a", "#b8703b", "#d49152"].map(hex);
  const eggR = ["#9e4e18", "#c46c1a", "#e4921e", "#f7b52c", "#ffcf4a", "#ffe375", "#fff2aa"].map(hex);
  const sauceR = ["#1e090c", "#351010", "#4f1812", "#6e2214", "#8e311c", "#b54b2c"].map(hex);
  const mayoR = ["#d8cdb0", "#ebe3ca", "#f7f1de", "#fffcf2", "#ffffff"].map(hex);
  const porkR = ["#6c2d20", "#9c4832", "#c86e4c", "#e69c78"].map(hex);
  const noriR = ["#18381d", "#265a2a", "#387c38", "#55a446"].map(hex);

  // Subtle dark wooden side-ears / resting trivet beneath cast-iron teppan
  for (let y = 96; y <= 136; y++) {
    for (let x = 14; x <= 150; x++) {
      const u = (x - 82) / 67, v = (y - 114) / 20;
      const d = u * u + v * v;
      if (d > 1.0 || d < 0.72) continue;
      if (Math.abs(u) < 0.76) continue;
      const i = y * N + x;
      const grain = Math.sin(y * 1.4 + snoise(x * 0.14, y * 0.4) * 3) * 0.12;
      base[i] = rampPick(woodR, clamp(0.45 - v * 0.25 + grain, 0, 1), x, y, 0.1);
      mask[i] = 1;
    }
  }

  // Heavy cast-iron teppan platter with raised beveled rim
  for (let y = 84; y <= 146; y++) {
    for (let x = 18; x <= 146; x++) {
      const u = (x - 82) / 62, v = (y - 112) / 29;
      const d = u * u + v * v;
      // Thick underside side-wall
      const u2 = (x - 82) / 62, v2 = (y - 119) / 25;
      const dSide = u2 * u2 + v2 * v2;
      const i = y * N + x;
      if (d <= 1.0) {
        const tex = (hash(x, y) - 0.5) * 0.12 + (snoise(x * 0.35, y * 0.45) - 0.5) * 0.12;
        let lit = 0.36 - u * 0.14 - v * 0.18 + tex;
        if (d > 0.80 && d < 0.94) lit += 0.26; // crisp glossy rim catchlight
        if (d >= 0.94) lit -= 0.18;
        if (d < 0.72) lit -= 0.14; // recessed cooking surface
        // Cast shadow under omelet
        const sh = Math.hypot((x - 82) / 48, (y - 110) / 18);
        if (sh < 1.0) lit -= (1 - sh) * 0.32;
        base[i] = rampPick(ironR, clamp(lit, 0, 1), x, y, 0.14);
        mask[i] = 1;
      } else if (y > 112 && dSide <= 1.0) {
        const lit = 0.18 - u2 * 0.12 + (y < 126 ? 0.1 : -0.1) + (hash(x, y) - 0.5) * 0.08;
        base[i] = rampPick(ironR, clamp(lit, 0, 1), x, y, 0.1);
        mask[i] = 1;
      }
    }
  }

  // Peek of savory seared pork belly tucked at folded front edge
  for (let y = 98; y <= 116; y++) {
    for (let x = 58; x <= 104; x++) {
      const u = (x - 81) / 22, v = (y - 107) / 8;
      if (u * u + v * v > 1.0) continue;
      const stripe = Math.sin(x * 0.55 + y * 0.3) * 0.22;
      const lit = clamp(0.42 + stripe + (snoise(x * 0.4, y * 0.4) - 0.5) * 0.18, 0, 1);
      const i = y * N + x;
      base[i] = rampPick(porkR, lit, x, y, 0.12);
      mask[i] = 1;
    }
  }

  // Fluffy folded golden omelet pillow (tonpeiyaki body)
  const eggPts = [];
  for (let y = 52; y <= 118; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - 82) / 51, v = (y - 87) / 29;
      // Slightly tapered pillowy folded ends
      const puff = 1 - Math.pow(Math.abs(u), 2.5) * 0.18;
      const nW = (snoise(x * 0.14, y * 0.16) - 0.5) * 0.09;
      const d = u * u * 0.96 + (v / puff) * (v / puff) + nW;
      if (d > 1.0) continue;
      const nz = Math.sqrt(clamp(1 - d, 0.01, 1));
      const bump = snoise(x * 0.25 + 1.4, y * 0.25 - 0.9);
      const sear = snoise(x * 0.15 - 2.3, y * 0.22 + 3.1);
      let lit = 0.54 + (-0.42 * u - 0.55 * v + 0.68 * nz) * 0.52 + (bump - 0.5) * 0.16;
      // Pan-seared warm amber blotches on omelet curve
      if (sear > 0.64) lit -= (sear - 0.64) * 1.15;
      // Soft crease line along lower tucked fold
      if (v > 0.65) lit -= (v - 0.65) * 0.55;
      const i = y * N + x;
      base[i] = rampPick(eggR, clamp(lit, 0, 1), x, y, 0.14);
      mask[i] = 1;
      eggPts.push([x, y]);
    }
  }

  // Glossy dark Worcestershire-style sauce blanket drizzled across the top dome
  for (let y = 54; y <= 104; y++) {
    for (let x = 36; x <= 128; x++) {
      const u = (x - 82) / 42, v = (y - 78) / 20;
      const drip = Math.sin(u * 9.5 + snoise(x * 0.15, y * 0.15) * 2.2) * 0.22 * (v > 0 ? 1.2 : 0.4);
      const d = u * u + (v - drip * 0.6) * (v - drip * 0.6);
      if (d > 1.0 || !mask[y * N + x]) continue;
      const nz = Math.sqrt(clamp(1 - d, 0.02, 1));
      let lit = 0.34 + (-0.45 * u - 0.58 * v + 0.62 * nz) * 0.46;
      // Glossy sheen streaks
      const streak = Math.sin(x * 0.2 + y * 0.35 + snoise(x * 0.12, y * 0.12) * 2);
      if (streak > 0.72 && d < 0.78) lit += 0.28;
      if (d > 0.85) lit -= 0.18;
      const i = y * N + x;
      base[i] = rampPick(sauceR, clamp(lit, 0, 1), x, y, 0.12);
    }
  }

  // Diagonal criss-cross ribbons of creamy mayonnaise
  function drawMayoRibbon(dir) {
    for (let s = -3; s <= 3; s++) {
      const offset = s * 14.5;
      for (let t = -46; t <= 46; t += 0.4) {
        const cx = 82 + t + offset * 0.34;
        const cy = 79 + dir * t * 0.34 + offset * 0.62 + Math.sin(t * 0.14) * 1.0;
        const u = (cx - 82) / 39, v = (cy - 79) / 17.5;
        if (u * u + v * v > 1.0) continue;
        const ix = Math.round(cx), iy = Math.round(cy);
        if (mask[iy * N + ix]) {
          base[iy * N + ix] = mayoR[4];
          if (mask[(iy + 1) * N + ix]) base[(iy + 1) * N + ix] = mayoR[2];
          if (mask[(iy - 1) * N + ix] && Math.abs(t) < 28) base[(iy - 1) * N + ix] = mayoR[3];
        }
      }
    }
  }
  drawMayoRibbon(1);
  drawMayoRibbon(-1);

  // Scattered vibrant green aonori (seaweed flakes) & tiny bonito accents
  for (let k = 0; k < 68; k++) {
    const a = hash(k, 17) * Math.PI * 2;
    const rr = Math.sqrt(hash(k, 31));
    const px = Math.round(82 + Math.cos(a) * rr * 34);
    const py = Math.round(78 + Math.sin(a) * rr * 14);
    const i = py * N + px;
    if (!mask[i]) continue;
    const col = noriR[clamp(Math.floor(hash(k, 43) * noriR.length), 0, noriR.length - 1)];
    base[i] = col;
    if (k % 2 === 0) base[i + 1] = col;
    if (k % 3 === 0) base[i + N] = mix(col, noriR[0], 0.4);
  }

  // Tiny sizzling oil droplets around the iron platter
  const oils = [[31, 108], [38, 121], [130, 109], [124, 124], [136, 118]];
  for (const [ox, oy] of oils) {
    base[oy * N + ox] = eggR[5];
    base[oy * N + ox + 1] = eggR[2];
  }

  // Selective colored outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 128 ? hex("#14101c") : mix(nb, hex("#1c1120"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 128; y < N - 3; y++) {
    for (let x = 16; x < N - 16; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#130f1a");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(72, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }

  const mistBody = hex("#f7f9ff");
  const mistShade = hex("#d8def0");
  const mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Gliding sauce specular highlight sweep
    const shX = 48 + Math.round(((f % 36) / 36) * 68);
    for (let dy = -9; dy <= 7; dy++) {
      const y = 78 + dy;
      const x = shX + Math.round(dy * 0.6);
      if (x > 44 && x < 120) {
        const i = y * N + x;
        const c = sprite[i];
        // Catch only dark sauce pixels
        if ((c & 255) < 125 && ((c >> 8) & 255) < 55 && ((c >> 16) & 255) < 40) {
          out[i] = hex("#ffcab0");
          out[i + 1] = hex("#e39072");
        }
      }
    }

    // Subtle sizzling spark pop near iron rim
    const spIdx = Math.floor(f / 8) % 6;
    const sps = [[31, 108], [130, 109], [38, 121], [124, 124], [46, 103], [119, 102]];
    const [sx, sy] = sps[spIdx];
    if (f % 8 < 4) {
      out[sy * N + sx] = hex("#fff9d6");
      out[(sy - 1) * N + sx] = hex("#ffd458");
    }

    // Rising wispy steam from hot sizzling iron
    const strands = [
      { bx: 58, by: 54, h: 35, seed: 0.2 },
      { bx: 82, by: 51, h: 36, seed: 1.5 },
      { bx: 106, by: 54, h: 33, seed: 2.9 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 32; k++) {
        const t = ((k / 32 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.2 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 15) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 12; y < 66; y++) {
      for (let x = 30; x < N - 30; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tonpeiyaki_hi;
},
function(){
const food_chawanmushi_shrimp_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const cupR = ["#7a809c", "#9da2b8", "#c2c5d4", "#dddce3", "#efede9", "#f9f6f0", "#ffffff"].map(hex);
  const cobaltR = ["#1a2b56", "#2a457c", "#4265a6", "#6a8ec8"].map(hex);
  const petalR = ["#b53d5f", "#dc6282", "#f492a9", "#ffcad6"].map(hex);
  const custardR = ["#aa873a", "#c9a64c", "#e4c46a", "#f4da88", "#fdeaa8", "#fff5c8"].map(hex);
  const shrimpR = ["#8c241b", "#c03b28", "#e5603e", "#f78d62", "#ffc09e", "#ffe8d8"].map(hex);
  const capR = ["#291b18", "#422c24", "#624334", "#84604a", "#a98268"].map(hex);
  const gillR = ["#8a7662", "#b49e84", "#d6c4aa", "#ede0cb"].map(hex);
  const leafR = ["#1d4d2c", "#2d7540", "#499d56", "#74c770", "#a6e494"].map(hex);

  // Cup body profile (from y=66 rim down to y=144 foot ring)
  function halfWidth(y) {
    if (y < 133) {
      const t = (y - 66) / 67;
      return 48 - Math.pow(t, 1.45) * 14;
    }
    const t = (y - 133) / 12;
    return 33 - t * 3.5;
  }

  // Painted floral chawanmushi porcelain body
  for (let y = 66; y <= 145; y++) {
    const hw = halfWidth(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.01, 1));
      const v = (y - 66) / 79;
      let lit = 0.54 + (-0.52 * u + 0.56 * nz - 0.16 * v) * 0.50;
      if (y > 132 && y < 136) lit -= 0.28;
      if (y >= 81 && y <= 84) lit -= 0.14; // rounded shadow below flared rim lip
      if (u > 0.55) lit += (u - 0.55) * 0.22;
      const ceramic = (snoise(x * 0.14, y * 0.2) - 0.5) * 0.05;
      const i = y * N + x;
      let col = rampPick(cupR, clamp(lit + ceramic, 0, 1), x, y, 0.1);

      // Indigo hand-painted horizontal bands
      if ((y >= 76 && y <= 78) || (y >= 122 && y <= 125) || (y >= 138 && y <= 140)) {
        const bandLit = clamp(lit * 0.92 + (y === 77 || y === 123 ? 0.08 : -0.1), 0, 1);
        col = rampPick(cobaltR, bandLit, x, y, 0.08);
      }
      // Subtle gold accent line near rim lip
      if (y === 74) col = mix(col, hex("#d4af5a"), 0.55);

      base[i] = col;
      mask[i] = 1;
    }
  }

  // Hand-painted cherry blossoms curving across the porcelain cup
  function drawBlossom(cx, cy, r, angOff) {
    for (let p = 0; p < 5; p++) {
      const a = angOff + p * Math.PI * 2 / 5;
      const px = cx + Math.cos(a) * r * 0.72;
      const py = cy + Math.sin(a) * r * 0.62;
      for (let y = Math.floor(py - r * 0.65); y <= Math.ceil(py + r * 0.65); y++) {
        for (let x = Math.floor(px - r * 0.65); x <= Math.ceil(px + r * 0.65); x++) {
          const i = y * N + x;
          if (!mask[i]) continue;
          const d = Math.hypot((x - px) / (r * 0.56), (y - py) / (r * 0.50));
          if (d > 1) continue;
          const val = clamp(0.82 - d * 0.52 + (y < cy ? 0.1 : -0.12), 0, 1);
          base[i] = rampPick(petalR, val, x, y, 0.08);
        }
      }
    }
    base[Math.round(cy) * N + Math.round(cx)] = hex("#ffd45c");
    base[Math.round(cy) * N + Math.round(cx) + 1] = hex("#c88422");
  }
  drawBlossom(64, 102, 8.5, 0.2);
  drawBlossom(98, 97, 7.2, 0.9);
  drawBlossom(80, 111, 5.4, 0.5);
  // Subtle green painted leaf sprigs beside blossoms
  for (const [lx, ly, dx, dy] of [[70, 96, 1, -0.5], [105, 103, 0.9, 0.4]]) {
    for (let s = 0; s < 6; s++) {
      const x = Math.round(lx + s * dx), y = Math.round(ly + s * dy);
      base[y * N + x] = leafR[2];
      base[(y + 1) * N + x] = leafR[1];
    }
  }

  // Cup inner rim oval + thick porcelain lip
  for (let y = 50; y <= 84; y++) {
    for (let x = 32; x <= 132; x++) {
      const u = (x - 82) / 48, v = (y - 66) / 16.5;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.84) {
        // Thick glossy white porcelain lip with blue rim edge
        const lit = clamp(0.75 - u * 0.2 - v * 0.2, 0, 1);
        base[i] = d > 0.95 ? cobaltR[1] : rampPick(cupR, lit, x, y, 0.08);
        mask[i] = 1;
      } else {
        // Smooth silky pale-golden custard surface
        const n = (snoise(x * 0.16, y * 0.24) - 0.5) * 0.07;
        const lit = clamp(0.68 - u * 0.14 - v * 0.18 + n, 0, 1);
        base[i] = rampPick(custardR, lit, x, y, 0.12);
        mask[i] = 1;
      }
    }
  }

  // Glossy dark shiitake mushroom cap with decorative star/cross cut (left top)
  for (let y = 50; y <= 71; y++) {
    for (let x = 49; x <= 76; x++) {
      const u = (x - 62.5) / 12.5, v = (y - 60) / 9.5;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const nz = Math.sqrt(clamp(1 - d, 0, 1));
      const lit = clamp(0.42 + (-0.45 * u - 0.58 * v + 0.65 * nz) * 0.55, 0, 1);
      // Decorative cross slash revealing pale creamy flesh
      const c1 = Math.abs((x - 62.5) + (y - 59) * 0.95);
      const c2 = Math.abs((x - 62.5) - (y - 59) * 0.95);
      const i = y * N + x;
      if ((c1 < 1.8 || c2 < 1.8) && d < 0.58) {
        base[i] = rampPick(gillR, clamp(0.85 - Math.min(c1, c2) * 0.22, 0.2, 1), x, y, 0.08);
      } else {
        base[i] = rampPick(capR, lit, x, y, 0.12);
      }
      mask[i] = 1;
    }
  }

  // Curved cooked pink-coral shrimp with glossy shell stripes (right top)
  for (let t = 0; t <= 1; t += 0.004) {
    const ang = -0.35 + t * Math.PI * 1.18;
    const bx = 94 + Math.cos(ang) * 14.5;
    const by = 64 + Math.sin(ang) * 8.2;
    const rad = 6.2 * (1 - t * 0.42) + (t < 0.18 ? -1.0 : 0);
    for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        const d = (dx * dx + dy * dy) / (rad * rad);
        if (d > 1) continue;
        const x = Math.round(bx + dx), y = Math.round(by + dy);
        const i = y * N + x;
        const segBand = Math.sin(t * Math.PI * 6.5) > 0.45 ? -0.22 : 0.08;
        const nz = Math.sqrt(clamp(1 - d, 0, 1));
        const lit = clamp(0.55 + (-0.4 * dx / rad - 0.5 * dy / rad + 0.6 * nz) * 0.46 + segBand, 0, 1);
        base[i] = (dy < -rad * 0.35 && dx < 0 && t > 0.2 && t < 0.72) ? shrimpR[5] : rampPick(shrimpR, lit, x, y, 0.08);
        mask[i] = 1;
      }
    }
  }
  // Tiny shrimp tail fan
  for (let dy = -4; dy <= 3; dy++) for (let dx = -5; dx <= 2; dx++) {
    if (dx * dx * 0.6 + dy * dy <= 12) {
      const i = (64 + dy) * N + (80 + dx);
      base[i] = dy < 0 ? shrimpR[2] : shrimpR[0];
      mask[i] = 1;
    }
  }

  // Fresh bright green trifoliate mitsuba leaves nestled at center
  function drawLeaf(cx, cy, ang, l, w) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - l - 3); y <= Math.ceil(cy + l + 3); y++) {
      for (let x = Math.floor(cx - l - 3); x <= Math.ceil(cx + l + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / l;
        const v = (-dx * sa + dy * ca) / w;
        if (u < 0 || u > 1) continue;
        if (Math.abs(v) > Math.sin(u * Math.PI) * 0.92) continue;
        const i = y * N + x;
        const lit = clamp(0.45 + u * 0.28 - v * 0.32, 0, 1);
        base[i] = rampPick(leafR, lit, x, y, 0.08);
        mask[i] = 1;
      }
    }
  }
  drawLeaf(79, 66, -2.3, 13, 6.2);
  drawLeaf(79, 66, -1.2, 13, 6.0);
  drawLeaf(79, 66, -0.15, 11, 5.2);

  // Subtle translucent glaze drop reflection on porcelain front wall
  for (let y = 84; y <= 118; y++) {
    const x = Math.round(54 - (y - 84) * 0.1);
    base[y * N + x] = hex("#ffffff");
    base[y * N + x + 1] = hex("#f4f3ef");
  }

  // Selective colored outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 136 ? hex("#21233a") : mix(nb, hex("#23253d"), 0.7);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 140; y < N - 3; y++) {
    for (let x = 40; x < N - 40; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#1d1e30");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(62, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(30, Math.floor(cx - r)); x <= Math.min(N - 30, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }

  const mistBody = hex("#f7f9ff");
  const mistShade = hex("#d8e0f2");
  const mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Subtle silky custard jiggle shifting the glossy reflection oval
    const wigX = Math.round(Math.sin(ph * 2) * 1.6);
    const wigY = Math.round(Math.cos(ph * 2) * 0.8);
    // Shimmering highlight crescent on exposed custard (front left/right)
    const hpts = [
      [51 + wigX, 71 + wigY], [52 + wigX, 71 + wigY], [53 + wigX, 72 + wigY],
      [96 - wigX, 72 - wigY], [97 - wigX, 72 - wigY], [98 - wigX, 71 - wigY]
    ];
    for (const [hx, hy] of hpts) {
      if (mask[hy * N + hx]) out[hy * N + hx] = hex("#fffdf2");
    }

    // Crisp sparkle pulse on glossy shrimp back
    const sp = (Math.sin(ph - 0.5) + 1) * 0.5;
    if (sp > 0.65) {
      const sx = 98, sy = 56;
      out[sy * N + sx] = hex("#ffffff");
      out[sy * N + sx - 1] = hex("#ffe6d8");
      out[sy * N + sx + 1] = hex("#ffe6d8");
      out[(sy - 1) * N + sx] = hex("#ffe6d8");
      out[(sy + 1) * N + sx] = hex("#ffe6d8");
    }

    // Rising wispy steam strands
    const strands = [
      { bx: 62, by: 48, h: 32, seed: 0.3 },
      { bx: 83, by: 46, h: 33, seed: 2.0 },
      { bx: 103, by: 49, h: 30, seed: 3.7 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 1.9);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 13) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 11; y < 58; y++) {
      for (let x = 34; x < N - 34; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_chawanmushi_shrimp_hi;
},
function(){
const food_tamagoyaki_sweet_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const plateR = ["#6b7c98", "#8f9eb8", "#b4c1d6", "#d4deec", "#e8eef5", "#f6f8fc"].map(hex);
  const eggR = ["#7a3014", "#9e4416", "#c46218", "#e28418", "#f7a41f", "#ffc232", "#ffdc58", "#ffef94", "#fff9cb"].map(hex);
  const oroshiR = ["#a8a8ba", "#c8c8d6", "#e1e1eb", "#f2f2f7", "#ffffff"].map(hex);
  const shisoR = ["#1f522a", "#327a3a", "#4fa04c", "#7cc668"].map(hex);

  // Rectangular slate-porcelain dish with angled chamfered lip
  const dishCorners = [[18, 122], [46, 94], [148, 94], [128, 128]];
  function inPoly(pts, px, py) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  // Dish thickness front side walls
  for (let y = 122; y <= 136; y++) {
    const t = (y - 122) / 14;
    const xStart = Math.round(18 + t * 4);
    const xEnd = Math.round(128 + t * 2);
    for (let x = xStart; x <= xEnd; x++) {
      const i = y * N + x;
      const lit = 0.28 - t * 0.08 + (x < 70 ? 0.08 : -0.04);
      base[i] = rampPick(plateR, clamp(lit, 0, 1), x, y, 0.08);
      mask[i] = 1;
    }
  }
  // Right angled side wall connecting [128,128]->[148,94] down to bottom edge
  for (let y = 94; y <= 136; y++) {
    const topX = Math.round(148 - clamp((y - 94) / 34, 0, 1) * 20);
    const xL = Math.max(128, topX - 2);
    const xR = Math.round(topX + (y < 128 ? 0 : 0));
    const botY = y <= 128 ? y + 8 : 136;
    for (let yy = y; yy <= Math.min(136, botY); yy++) {
      for (let x = xL; x <= xR; x++) {
        const i = yy * N + x;
        base[i] = rampPick(plateR, 0.16, x, yy, 0.08);
        mask[i] = 1;
      }
    }
  }
  // Dish top flat recessed surface & raised rim
  for (let y = 92; y <= 130; y++) {
    for (let x = 16; x <= 150; x++) {
      if (!inPoly(dishCorners, x, y)) continue;
      const i = y * N + x;
      const nearEdge = !inPoly([[26, 119], [49, 98], [140, 98], [123, 123]], x, y);
      let lit = nearEdge ? 0.86 : 0.66;
      lit += (snoise(x * 0.2, y * 0.2) - 0.5) * 0.06;
      if (x > 110) lit -= 0.12;
      base[i] = rampPick(plateR, clamp(lit, 0, 1), x, y, 0.1);
      mask[i] = 1;
    }
  }
  // Crisp shadow across the right side beneath slices
  for (let y = 112; y <= 125; y++) {
    for (let x = 32; x <= 116; x++) {
      const i = y * N + x;
      if (mask[i]) base[i] = mix(base[i], plateR[0], 0.42);
    }
  }

  // Fresh green shiso garnish leaf tucked beneath the white daikon oroshi mound
  for (let y = 104; y <= 124; y++) {
    for (let x = 102; x <= 132; x++) {
      const u = (x - 117) / 14, v = (y - 114) / 9;
      if (u * u + v * v + Math.sin(Math.atan2(v, u) * 7) * 0.12 > 1.0) continue;
      const i = y * N + x;
      base[i] = rampPick(shisoR, clamp(0.45 - u * 0.25 - v * 0.3, 0, 1), x, y, 0.1);
      mask[i] = 1;
    }
  }

  // Draw 3 thick angled golden tamagoyaki blocks back-to-front
  function drawSlice(ox, oy, w, h, d) {
    // Back-top sheared golden parallelogram
    const pTop = [[ox, oy], [ox + d, oy - d * 0.6], [ox + w + d, oy - d * 0.6], [ox + w, oy]];
    // Left cut face (showing spiral rolled egg!)
    const pLeft = [[ox, oy], [ox + d, oy - d * 0.6], [ox + d, oy + h - d * 0.6], [ox, oy + h]];
    // Front face (soft golden layered wall)
    const pFront = [[ox, oy], [ox + w, oy], [ox + w, oy + h], [ox, oy + h]];
    // Right face (spiral rolled cut face facing right-front!)
    const pRight = [[ox + w, oy], [ox + w + d, oy - d * 0.6], [ox + w + d, oy + h - d * 0.6], [ox + w, oy + h]];

    const yMin = Math.floor(oy - d * 0.6 - 2), yMax = Math.ceil(oy + h + 2);
    const xMin = Math.floor(ox - 2), xMax = Math.ceil(ox + w + d + 2);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        const pore = snoise(x * 0.34, y * 0.34);
        if (inPoly(pTop, x, y)) {
          // Pan-seared rich golden top with toasted amber patches
          const sear = snoise(x * 0.16 + 2.3, y * 0.22 - 1.1);
          const u = (x - ox) / (w + d), v = (y - (oy - d * 0.6)) / (d * 0.6);
          let lit = 0.72 + (pore - 0.5) * 0.14 - Math.max(0, sear - 0.55) * 1.1;
          if (v > 0.85) lit += 0.1; // lit front bevel
          if (u < 0.08) lit += 0.06;
          base[i] = rampPick(eggR, clamp(lit, 0, 1), x, y, 0.12);
          mask[i] = 1;
        } else if (inPoly(pFront, x, y)) {
          // Plump folded spiral face facing viewer!
          const su = ((x - ox) / w - 0.5) * 2;
          const sv = ((y - oy) / h - 0.5) * 2;
          const ang = Math.atan2(sv, su);
          const rad = Math.hypot(su * 1.05, sv * 1.12);
          const ph = rad * 2.55 - (ang + Math.PI) / (Math.PI * 2);
          const fr = ph - Math.floor(ph);
          const seam = Math.min(fr, 1 - fr);
          let lit = 0.62 + (pore - 0.5) * 0.12 - sv * 0.12;
          if (seam < 0.13 && rad > 0.14 && rad < 0.90) {
            lit = 0.14 + seam * 2.0; // crisp caramelized spiral groove
          } else {
            lit += Math.sin(fr * Math.PI) * 0.18;
            if (rad < 0.12) lit = 0.22;
          }
          if (sv > 0.82) lit -= 0.24;
          base[i] = rampPick(eggR, clamp(lit, 0, 1), x, y, 0.12);
          mask[i] = 1;
        } else if (inPoly(pRight, x, y)) {
          // Soft horizontal golden outer side wall in shade
          const sv = (y - (oy - (x - (ox + w)) * 0.6)) / h;
          const wave = Math.sin(sv * Math.PI * 4.5 + snoise(x * 0.25, y * 0.25) * 1.4);
          let lit = 0.34 + (wave > 0.6 ? 0.14 : -0.06) + (pore - 0.5) * 0.1;
          if (sv > 0.8) lit -= 0.15;
          base[i] = rampPick(eggR, clamp(lit, 0, 1), x, y, 0.12);
          mask[i] = 1;
        } else if (inPoly(pLeft, x, y)) {
          base[i] = eggR[3];
          mask[i] = 1;
        }
      }
    }
  }

  // Three staggered thick slices leaning cleanly across the dish with crisp dark seams
  drawSlice(74, 70, 31, 37, 22);
  for (let y = 57; y <= 110; y++) {
    const xL = 74 + Math.max(0, Math.round((70 - y) * 1.66));
    if (y >= 70 && y <= 107) base[y * N + 74] = eggR[0];
    else if (xL >= 74 && xL < 126) base[y * N + xL] = eggR[0];
  }
  drawSlice(52, 77, 32, 39, 22);
  for (let y = 64; y <= 116; y++) {
    const xL = 52 + Math.max(0, Math.round((77 - y) * 1.66));
    if (y >= 77 && y <= 116) base[y * N + 52] = eggR[0];
    else if (xL >= 52 && xL < 106) base[y * N + xL] = eggR[0];
  }
  drawSlice(31, 84, 33, 40, 22);
  // Crisp amber corner bevel edges on front slice
  for (let x = 31; x <= 64; x++) {
    base[84 * N + x] = eggR[7];
  }
  for (let y = 84; y <= 123; y++) {
    base[y * N + 64] = eggR[1];
  }

  // Fluffy mound of grated white daikon oroshi on right side of dish
  for (let y = 92; y <= 119; y++) {
    for (let x = 96; x <= 128; x++) {
      const u = (x - 112) / 14.5, v = (y - 109) / 11;
      const peak = v < 0 ? 1.0 - Math.abs(u) * 0.35 : 1.0;
      const flakeN = (hash(x, y) - 0.5) * 0.22 + (snoise(x * 0.55, y * 0.55) - 0.5) * 0.2;
      const d = u * u * (1.15 - (v > 0 ? 0.25 : 0)) + (v / peak) * (v / peak) + flakeN;
      if (d > 1.0) continue;
      const nz = Math.sqrt(clamp(1 - d, 0.01, 1));
      const lit = clamp(0.62 + (-0.42 * u - 0.52 * v + 0.58 * nz) * 0.44 + (hash(x, y) - 0.5) * 0.16, 0, 1);
      const i = y * N + x;
      base[i] = rampPick(oroshiR, lit, x, y, 0.14);
      mask[i] = 1;
    }
  }

  // Selective warm-plum outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 130 ? hex("#211f32") : mix(nb, hex("#321a1e"), 0.7);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 132; y < N - 3; y++) {
    for (let x = 16; x < N - 16; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#1b1929");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(72, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff");
  const mistShade = hex("#d8e0f2");
  const mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Gliding golden sheen across the three slices
    const shX = 34 + Math.round(((f % 36) / 36) * 86);
    for (let y = 58; y <= 98; y++) {
      const x = shX + Math.round((y - 78) * 0.45);
      if (x >= 32 && x <= 122) {
        const i = y * N + x;
        const c = sprite[i];
        // Brighten warm golden egg top pixels softly
        const r = c & 255, g = (c >> 8) & 255;
        if (r > 180 && g > 120) {
          out[i] = hex("#fff9d4");
          if (x + 1 < N) out[i + 1] = hex("#ffefa3");
        }
      }
    }

    // Rising wispy steam plumes
    const strands = [
      { bx: 50, by: 66, h: 36, seed: 0.5 },
      { bx: 78, by: 56, h: 36, seed: 2.1 },
      { bx: 102, by: 54, h: 34, seed: 3.6 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.16) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 14) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 12; y < 68; y++) {
      for (let x = 28; x < N - 28; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tamagoyaki_sweet_hi;
},
function(){
const food_shio_ramen_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const bowlR = ["#6e8099", "#94a6be", "#bdcce0", "#dce4ee", "#f1f4f8", "#ffffff"].map(hex);
  const tealR = ["#164354", "#216278", "#3488a0", "#55b0c6", "#88d4e4"].map(hex);
  const brothR = ["#7a5418", "#9e701e", "#c29228", "#dfba44", "#f2d66a", "#faeb9a"].map(hex);
  const noodleR = ["#a87c24", "#cca238", "#e8c456", "#f8df7c", "#fff0aa"].map(hex);
  const chashuR = ["#4e2118", "#753526", "#9f523a", "#c87856", "#e4a684", "#f2ccb0"].map(hex);
  const menmaR = ["#5b3a1c", "#84582a", "#b07c40", "#d4a460"].map(hex);
  const negiR = ["#1a4c28", "#2d7438", "#4ca04c", "#7dd06a", "#b6ec96"].map(hex);

  function bowlHW(y) {
    if (y < 130) {
      const t = (y - 76) / 54;
      return 60 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.78));
    }
    return 29 - (y - 130) * 0.45;
  }

  // Porcelain exterior with geometric teal band
  for (let y = 76; y <= 143; y++) {
    const hw = bowlHW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.01, 1));
      const v = (y - 76) / 67;
      let lit = 0.56 + (-0.5 * u + 0.55 * nz - 0.16 * v) * 0.48;
      if (y > 128 && y < 132) lit -= 0.28; // shadow above foot
      if (y >= 88 && y <= 92) lit -= 0.14; // curve shadow below rim
      if (u > 0.56) lit += (u - 0.56) * 0.2;
      const i = y * N + x;
      let col = rampPick(bowlR, clamp(lit, 0, 1), x, y, 0.1);
      if (y >= 94 && y <= 104) {
        // Stylized Chinese fret/wave teal band
        const pat = ((x - 82) * 0.32 + Math.floor(y / 3) * 1.4) % 4;
        const stripe = y === 94 || y === 104 || Math.abs(pat) < 1.3;
        col = rampPick(tealR, clamp(lit * (stripe ? 0.92 : 0.62), 0, 1), x, y, 0.08);
      } else if (y === 112 || y === 113) {
        col = rampPick(tealR, clamp(lit * 0.85, 0, 1), x, y, 0.06);
      }
      base[i] = col;
      mask[i] = 1;
    }
  }

  // Rim oval + translucent golden salt broth surface
  for (let y = 50; y <= 100; y++) {
    for (let x = 21; x <= 143; x++) {
      const u = (x - 82) / 60, v = (y - 75) / 24;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.86) {
        const lit = clamp(0.76 - u * 0.2 - v * 0.2, 0, 1);
        base[i] = d > 0.96 ? tealR[1] : rampPick(bowlR, lit, x, y, 0.08);
      } else if (d > 0.78 && v < -0.15) {
        // Inner porcelain bowl wall peeking above broth
        base[i] = rampPick(bowlR, clamp(0.45 - u * 0.18, 0.2, 0.8), x, y, 0.08);
      } else {
        // Translucent shimmering golden shio broth
        const rip = snoise(x * 0.14, y * 0.28) * 0.16;
        let lit = 0.56 - v * 0.22 - Math.abs(u) * 0.14 + rip;
        if (d > 0.70) lit -= 0.18;
        base[i] = rampPick(brothR, clamp(lit, 0, 1), x, y, 0.14);
      }
      mask[i] = 1;
    }
  }

  // Wavy golden ramen noodles submerged and cresting inside broth
  for (let s = 0; s < 16; s++) {
    const baseY = 66 + s * 1.9 + (hash(s, 5) - 0.5) * 3;
    const x0 = 36 + (hash(s, 7) * 14);
    const x1 = 128 - (hash(s, 9) * 14);
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const y = baseY + Math.sin(x * 0.24 + s * 1.5) * 3.0;
      const u = (x - 82) / 50, v = (y - 77) / 19;
      if (u * u + v * v > 0.96) continue;
      const iy = Math.round(y);
      base[iy * N + x] = noodleR[3];
      base[(iy + 1) * N + x] = noodleR[1];
      if (s % 3 === 0) base[(iy - 1) * N + x] = noodleR[4];
    }
  }

  // Seasoned amber bamboo shoots (menma) tucked top-right
  for (const [mx, my, ang] of [[96, 62, -0.35], [104, 65, -0.15]]) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -6; dy <= 6; dy++) for (let dx = -12; dx <= 12; dx++) {
      const u = (dx * ca + dy * sa) / 11, v = (-dx * sa + dy * ca) / 3.4;
      if (Math.abs(u) > 1 || Math.abs(v) > 1) continue;
      const x = Math.round(mx + dx), y = Math.round(my + dy);
      const fiber = Math.sin(v * 5) * 0.14;
      base[y * N + x] = rampPick(menmaR, clamp(0.62 - v * 0.28 + fiber, 0, 1), x, y, 0.08);
    }
  }

  // Two seared marbled chashu pork rounds overlapping left side
  function drawChashu(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const swirl = Math.sin(Math.hypot(u * 2.1, v * 2.1) * 4.5 + snoise(x * 0.22, y * 0.22) * 2.4);
        let lit = d > 0.78 ? 0.16 : 0.45 + (swirl > 0.35 ? 0.36 : -0.1) - v * 0.14;
        const i = y * N + x;
        base[i] = rampPick(chashuR, clamp(lit, 0, 1), x, y, 0.1);
        mask[i] = 1;
      }
    }
  }
  drawChashu(55, 68, 17, 11);
  drawChashu(68, 63, 16, 10.5);

  // Halved jammy soft-boiled ajitama egg (right front)
  for (let y = 65; y <= 88; y++) {
    for (let x = 90; x <= 118; x++) {
      const u = (x - 104) / 13, v = (y - 76) / 10;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d < 0.42) {
        const ju = (x - 103) / 8, jv = (y - 76) / 6.2;
        const jd = ju * ju + jv * jv;
        if (jd < 1.0) {
          const jCol = jd < 0.22 && ju < 0 && jv < 0 ? hex("#fff4c4") : rampPick(["#c45812", "#e87a14", "#ffaa24", "#ffd248"].map(hex), clamp(0.72 - jv * 0.3 - jd * 0.28, 0, 1), x, y, 0.08);
          base[i] = jCol;
          continue;
        }
      }
      base[i] = rampPick(["#b5ada8", "#dad5ce", "#f2eee8", "#ffffff"].map(hex), clamp(0.84 - d * 0.32 - v * 0.12, 0, 1), x, y, 0.08);
      mask[i] = 1;
    }
  }

  // Pink-swirl narutomaki fishcake slice
  for (let y = 76; y <= 92; y++) {
    for (let x = 76; x <= 97; x++) {
      const u = (x - 86.5) / 9.2, v = (y - 84) / 6.8;
      const a = Math.atan2(v, u);
      const r = Math.hypot(u, v) + Math.sin(a * 10) * 0.06;
      if (r > 1.0) continue;
      const i = y * N + x;
      const spiral = Math.sin(r * 13.5 - a);
      base[i] = (spiral > 0.35 && r < 0.72) ? hex("#eb6d92") : (r > 0.88 ? hex("#dedae3") : hex("#fffcfd"));
      mask[i] = 1;
    }
  }

  // Fresh green scallion rings (negi) clustered at center
  const negis = [[76, 72], [82, 71], [86, 74], [79, 76], [71, 75], [88, 70], [83, 68], [73, 71]];
  for (const [nx, ny] of negis) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = dx * dx + dy * dy;
      if (d > 7) continue;
      const x = nx + dx, y = ny + dy;
      base[y * N + x] = d < 1.8 ? negiR[4] : negiR[dy < 0 ? 3 : 1];
    }
  }

  // Floating glistening golden oil droplets across clear shio broth
  const oils = [[42, 82], [58, 86], [116, 82], [122, 74], [104, 62], [48, 66], [64, 90]];
  for (const [ox, oy] of oils) {
    base[oy * N + ox] = hex("#fff9cc");
    base[oy * N + ox + 1] = brothR[4];
    base[(oy + 1) * N + ox] = brothR[4];
  }

  // Selective colored outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 134 ? hex("#182032") : mix(nb, hex("#1a2438"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 136; y < N - 3; y++) {
    for (let x = 44; x < N - 44; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#141a2a");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(64, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff"), mistShade = hex("#d6e0f2"), mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Subtle shimmering ripples twinkling on golden oil pearls
    const idx = Math.floor(f / 8) % oils.length;
    const [ox, oy] = oils[idx];
    out[oy * N + ox] = hex("#ffffff");
    out[(oy - 1) * N + ox] = hex("#fff4bd");
    out[oy * N + (ox - 1)] = hex("#fff4bd");

    // Soft broth shimmer line moving gently
    const sx = 54 + Math.round(Math.sin(ph) * 4);
    out[86 * N + sx] = hex("#fff8c8");
    out[86 * N + sx + 1] = hex("#fff8c8");
    out[86 * N + sx + 2] = brothR[5];

    const strands = [
      { bx: 56, by: 54, h: 36, seed: 0.2 },
      { bx: 83, by: 50, h: 36, seed: 1.8 },
      { bx: 110, by: 55, h: 34, seed: 3.4 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 13) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 11; y < 62; y++) {
      for (let x = 28; x < N - 28; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_shio_ramen_hi;
},
function(){
const food_miso_ramen_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const bowlR = ["#2e1c16", "#4b2e22", "#6e432e", "#945b39", "#bc7848", "#d99a62"].map(hex);
  const rimR = ["#6e361c", "#9c4e24", "#c96e2c", "#ea9240"].map(hex);
  const brothR = ["#3a180b", "#59260f", "#7a3614", "#9e4918", "#c26320", "#de8434"].map(hex);
  const noodleR = ["#a8741a", "#cf9a24", "#eebe3a", "#ffdc5c", "#fff099"].map(hex);
  const chashuR = ["#4e2118", "#753526", "#9f523a", "#c87856", "#e4a684"].map(hex);
  const butterR = ["#c49428", "#e3ba44", "#f8dc6e", "#fff0a6", "#fffbe0"].map(hex);
  const cornR = ["#b56410", "#db8e16", "#f4b820", "#ffd846", "#fff08e"].map(hex);
  const sproutR = ["#a8a092", "#cbc2b2", "#e7dfd2", "#faf6ee"].map(hex);
  const negiR = ["#1a4a24", "#2e7234", "#4ea04a", "#7fce66"].map(hex);

  function bowlHW(y) {
    if (y < 131) {
      const t = (y - 76) / 55;
      return 60 * Math.sqrt(Math.max(0.09, 1 - t * t * 0.77));
    }
    return 29.5 - (y - 131) * 0.45;
  }

  // Earthy stoneware ramen bowl with warm terracotta glazed band
  for (let y = 76; y <= 143; y++) {
    const hw = bowlHW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.01, 1));
      const v = (y - 76) / 67;
      const clay = (snoise(x * 0.25, y * 0.4) - 0.5) * 0.08 + (hash(x, y) - 0.5) * 0.04;
      let lit = 0.50 + (-0.52 * u + 0.56 * nz - 0.16 * v) * 0.48 + clay;
      if (y > 128 && y < 133) lit -= 0.28;
      if (y >= 100 && y <= 112) {
        base[y * N + x] = rampPick(rimR, clamp(lit * 1.06, 0, 1), x, y, 0.12);
      } else {
        base[y * N + x] = rampPick(bowlR, clamp(lit, 0, 1), x, y, 0.12);
      }
      mask[y * N + x] = 1;
    }
  }

  // Thick stoneware lip + rich opaque reddish-brown miso broth
  for (let y = 50; y <= 100; y++) {
    for (let x = 21; x <= 143; x++) {
      const u = (x - 82) / 60, v = (y - 75) / 24;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.87) {
        base[i] = rampPick(bowlR, clamp(0.68 - u * 0.2 - v * 0.2, 0.15, 0.95), x, y, 0.08);
      } else {
        const cloud = snoise(x * 0.16, y * 0.26) * 0.22;
        let lit = 0.52 - v * 0.22 - Math.abs(u) * 0.12 + cloud;
        if (d > 0.76) lit -= 0.2;
        base[i] = rampPick(brothR, clamp(lit, 0, 1), x, y, 0.14);
      }
      mask[i] = 1;
    }
  }

  // Thick golden curly miso noodles peeking through broth
  for (let s = 0; s < 14; s++) {
    const by = 68 + s * 1.85;
    for (let x = 35; x <= 128; x++) {
      const y = by + Math.sin(x * 0.22 + s * 1.7) * 3.2;
      if (((x - 82) / 48) ** 2 + ((y - 77) / 18) ** 2 > 0.95) continue;
      const iy = Math.round(y);
      base[iy * N + x] = noodleR[3];
      base[(iy + 1) * N + x] = noodleR[1];
      base[(iy - 1) * N + x] = noodleR[2];
    }
  }

  // Seared chashu slice on left
  for (let y = 55; y <= 78; y++) {
    for (let x = 38; x <= 74; x++) {
      const u = (x - 56) / 17.5, v = (y - 66.5) / 10.5;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const swirl = Math.sin(Math.hypot(u * 2, v * 2) * 4.5 + snoise(x * 0.2, y * 0.2) * 2);
      const lit = d > 0.8 ? 0.15 : 0.45 + (swirl > 0.3 ? 0.35 : -0.1) - v * 0.14;
      base[y * N + x] = rampPick(chashuR, clamp(lit, 0, 1), x, y, 0.1);
      mask[y * N + x] = 1;
    }
  }

  // Crisp pale bean sprouts (moyashi) heap in back center
  for (let k = 0; k < 18; k++) {
    const ax = 72 + hash(k, 3) * 26;
    const ay = 61 + hash(k, 7) * 14;
    const ang = (hash(k, 11) - 0.5) * 2.2;
    const len = 10 + hash(k, 13) * 6;
    for (let t = 0; t <= 1; t += 0.08) {
      const x = Math.round(ax + Math.cos(ang) * t * len);
      const y = Math.round(ay + Math.sin(ang) * t * len + Math.sin(t * Math.PI) * 2);
      base[y * N + x] = sproutR[3];
      base[(y + 1) * N + x] = sproutR[1];
    }
  }

  // Scattered plump golden corn kernels on right side
  const corns = [
    [94, 72], [100, 70], [106, 73], [98, 76], [104, 77], [110, 76],
    [92, 79], [99, 82], [106, 82], [113, 80], [95, 85], [102, 86], [109, 86],
    [89, 83], [116, 74], [103, 73], [112, 72], [87, 76]
  ];
  for (const [kx, ky] of corns) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = (dx / 3.4) ** 2 + (dy / 2.8) ** 2;
      if (d > 1.05) continue;
      const i = (ky + dy) * N + (kx + dx);
      if (d > 0.85) base[i] = hex("#7a3a10");
      else base[i] = (dx < 0 && dy < 0 && d < 0.32) ? hex("#fff9d0") : rampPick(cornR, clamp(0.72 - dy * 0.16 - dx * 0.12, 0.15, 1), kx + dx, ky + dy, 0.08);
    }
  }

  // Glossy pale-yellow butter pat melting gently in center-front + melted halo
  for (let y = 74; y <= 88; y++) {
    for (let x = 67; x <= 91; x++) {
      const d = ((x - 79) / 11.5) ** 2 + ((y - 81) / 6.5) ** 2;
      if (d < 1.0) base[y * N + x] = mix(base[y * N + x], hex("#ffde66"), (1 - d) * 0.55);
    }
  }
  const bTop = [[69, 73], [81, 69], [90, 74], [78, 78]];
  function inPoly(pts, px, py) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  for (let y = 68; y <= 86; y++) {
    for (let x = 68; x <= 91; x++) {
      if (inPoly(bTop, x, y)) {
        base[y * N + x] = rampPick(butterR, clamp(0.84 - (x - 68) * 0.01, 0.5, 1), x, y, 0.06);
      } else if (x >= 69 && x <= 78 && y >= 73 && y <= 83 && y - 73 <= 5 + (x - 69) * 0.55 && y >= 73 + (x - 69) * 0.55) {
        base[y * N + x] = butterR[2];
      } else if (x >= 78 && x <= 90 && y >= 74 && y <= 84 && y >= 78 - (x - 78) * 0.34 && y <= 83 - (x - 78) * 0.34) {
        base[y * N + x] = butterR[0];
      }
    }
  }

  // Chopped scallions & toasted sesame seeds
  for (const [nx, ny] of [[74, 68], [80, 66], [85, 68], [77, 71], [68, 78]]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) base[(ny + dy) * N + (nx + dx)] = negiR[dy < 0 ? 3 : 1];
    }
  }
  for (const [sx, sy] of [[48, 84], [54, 88], [62, 86], [116, 86], [122, 79], [60, 81]]) {
    base[sy * N + sx] = hex("#ffefc4");
    base[sy * N + sx + 1] = hex("#c89854");
  }

  // Selective outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 134 ? hex("#1c1110") : mix(nb, hex("#221210"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 136; y < N - 3; y++) {
    for (let x = 44; x < N - 44; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#180e0e");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(64, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff"), mistShade = hex("#d8def0"), mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Glossy melting butter highlight pulse
    const gl = (Math.sin(ph) + 1) * 0.5;
    if (gl > 0.45) {
      out[72 * N + 79] = hex("#ffffff");
      out[72 * N + 80] = hex("#ffffff");
      out[73 * N + 78] = hex("#fff9d0");
    }

    // Subtle sparkle on plump corn kernel
    const cIdx = Math.floor(f / 12) % 4;
    const [cx, cy] = [[94, 72], [106, 73], [102, 86], [113, 80]][cIdx];
    if (f % 12 < 6) {
      out[(cy - 1) * N + (cx - 1)] = hex("#ffffff");
      out[cy * N + (cx - 1)] = hex("#fff4c2");
    }

    const strands = [
      { bx: 55, by: 54, h: 35, seed: 0.6 },
      { bx: 82, by: 50, h: 36, seed: 2.3 },
      { bx: 109, by: 55, h: 34, seed: 3.9 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 13) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 11; y < 62; y++) {
      for (let x = 28; x < N - 28; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_miso_ramen_hi;
},
function(){
const food_tonkotsu_ramen_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const redR = ["#3e0e14", "#66161c", "#942124", "#c4302d", "#e34a3c", "#f77660"].map(hex);
  const brothR = ["#bfa88e", "#d8c6ae", "#ebdfd0", "#f6efe4", "#fcf9f2", "#ffffff"].map(hex);
  const noodleR = ["#cbb890", "#e2d4ac", "#f3e9cc", "#fcf7e6"].map(hex);
  const chashuR = ["#4e2118", "#753526", "#9f523a", "#c87856", "#e4a684", "#f4ceb4"].map(hex);
  const gingerR = ["#6e0e26", "#a81a38", "#dc3452", "#f7637a"].map(hex);
  const kikuR = ["#110d18", "#221a2d", "#372b45", "#524360"].map(hex);
  const negiR = ["#164720", "#287032", "#479e46", "#78cc62", "#b0ea90"].map(hex);
  const goldR = ["#8c5f1a", "#c9922c", "#efc654", "#fff2a8"].map(hex);

  function bowlHW(y) {
    if (y < 131) {
      const t = (y - 76) / 55;
      return 60 * Math.sqrt(Math.max(0.09, 1 - t * t * 0.77));
    }
    return 29.5 - (y - 131) * 0.45;
  }

  // Glossy vermilion-red Hakata ramen bowl with subtle lacquer highlights
  for (let y = 76; y <= 143; y++) {
    const hw = bowlHW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.01, 1));
      const v = (y - 76) / 67;
      let lit = 0.54 + (-0.52 * u + 0.56 * nz - 0.16 * v) * 0.5;
      if (y > 128 && y < 133) lit -= 0.28;
      // Subtle glossy lacquer vertical shine band on left front
      if (u > -0.62 && u < -0.45 && y < 126) lit += 0.28;
      const i = y * N + x;
      let col = rampPick(redR, clamp(lit, 0, 1), x, y, 0.1);
      if (y >= 92 && y <= 94) col = rampPick(goldR, clamp(lit * 1.1, 0, 1), x, y, 0.08);
      if (y >= 120 && y <= 122) col = rampPick(redR, clamp(lit * 0.65, 0, 1), x, y, 0.06);
      base[i] = col;
      mask[i] = 1;
    }
  }

  // Bowl lip + creamy ivory-white tonkotsu pork bone broth
  for (let y = 50; y <= 100; y++) {
    for (let x = 21; x <= 143; x++) {
      const u = (x - 82) / 60, v = (y - 75) / 24;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.87) {
        base[i] = rampPick(redR, clamp(0.76 - u * 0.2 - v * 0.2, 0.2, 0.98), x, y, 0.08);
      } else {
        const swirl = snoise(x * 0.18, y * 0.3) * 0.16;
        let lit = 0.68 - v * 0.18 - Math.abs(u) * 0.1 + swirl;
        if (d > 0.78) lit -= 0.22;
        base[i] = rampPick(brothR, clamp(lit, 0, 1), x, y, 0.14);
      }
      mask[i] = 1;
    }
  }

  // Fine straight pale Hakata noodles aligned gently beneath the creamy broth
  for (let s = 0; s < 13; s++) {
    const by = 68 + s * 1.85;
    for (let x = 36; x <= 128; x++) {
      const y = by + Math.sin(x * 0.08 + s * 0.7) * 1.8;
      if (((x - 82) / 48) ** 2 + ((y - 77) / 18) ** 2 > 0.94) continue;
      const iy = Math.round(y);
      base[iy * N + x] = noodleR[2];
      base[(iy + 1) * N + x] = noodleR[0];
    }
  }

  // Two marbled seared chashu rounds on left-back
  function drawChashu(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const swirl = Math.sin(Math.hypot(u * 2, v * 2) * 4.5 + snoise(x * 0.22, y * 0.22) * 2.2);
        const lit = d > 0.8 ? 0.15 : 0.45 + (swirl > 0.3 ? 0.35 : -0.1) - v * 0.14;
        base[y * N + x] = rampPick(chashuR, clamp(lit, 0, 1), x, y, 0.1);
        mask[y * N + x] = 1;
      }
    }
  }
  drawChashu(53, 68, 16, 10.5);
  drawChashu(66, 63, 15.5, 10);

  // Dark glossy jagged wood-ear mushrooms (kikurage) cluster (right-back)
  for (let k = 0; k < 14; k++) {
    const cx = 98 + (hash(k, 2) - 0.5) * 22;
    const cy = 65 + (hash(k, 5) - 0.5) * 10;
    const ang = hash(k, 8) * Math.PI;
    for (let t = -7; t <= 7; t++) {
      const x = Math.round(cx + Math.cos(ang) * t);
      const y = Math.round(cy + Math.sin(ang) * t * 0.65);
      base[y * N + x] = k % 3 === 0 ? kikuR[3] : kikuR[1];
      base[(y + 1) * N + x] = kikuR[0];
    }
  }

  // Vivid crimson pickled ginger julienne (benishoga) mound (front-right)
  for (let k = 0; k < 16; k++) {
    const cx = 98 + (hash(k, 13) - 0.5) * 18;
    const cy = 79 + (hash(k, 17) - 0.5) * 9;
    const ang = (hash(k, 23) - 0.5) * 1.8;
    for (let t = -6; t <= 6; t++) {
      const x = Math.round(cx + Math.cos(ang) * t);
      const y = Math.round(cy + Math.sin(ang) * t * 0.6);
      base[y * N + x] = gingerR[t < 0 ? 3 : 2];
      base[(y + 1) * N + x] = gingerR[0];
    }
  }

  // Lush heap of fresh emerald green scallions (negi) in center-front
  const negis = [
    [70, 74], [76, 72], [82, 74], [74, 78], [80, 78], [85, 77],
    [78, 82], [72, 82], [66, 79], [83, 81], [76, 85], [70, 76]
  ];
  for (const [nx, ny] of negis) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = dx * dx + dy * dy;
      if (d > 8) continue;
      base[(ny + dy) * N + (nx + dx)] = d < 1.8 ? negiR[4] : negiR[dy < 0 ? 3 : 1];
    }
  }

  // Subtle floating amber sesame oil droplets on white broth
  const oils = [[44, 82], [54, 88], [116, 84], [122, 74], [48, 79]];
  for (const [ox, oy] of oils) {
    base[oy * N + ox] = hex("#f0c264");
    base[oy * N + ox + 1] = hex("#fff5d4");
  }

  // Selective outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 134 ? hex("#280a10") : mix(nb, hex("#2b0c12"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 136; y < N - 3; y++) {
    for (let x = 44; x < N - 44; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#22080e");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(64, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff"), mistShade = hex("#d8e0f2"), mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Gently rippling oil shimmer on creamy white broth
    const rx = 56 + Math.round(Math.sin(ph) * 3);
    out[86 * N + rx] = hex("#ffffff");
    out[86 * N + rx + 1] = hex("#fff9d6");
    out[85 * N + rx] = hex("#fff9d6");

    // Twinkle on glossy wood-ear mushroom
    if (f % 16 < 6) {
      out[64 * N + 98] = hex("#e5dcf0");
      out[64 * N + 99] = hex("#ffffff");
    }

    const strands = [
      { bx: 55, by: 54, h: 35, seed: 0.9 },
      { bx: 83, by: 50, h: 36, seed: 2.5 },
      { bx: 110, by: 55, h: 34, seed: 4.1 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 13) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 11; y < 62; y++) {
      for (let x = 28; x < N - 28; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tonkotsu_ramen_hi;
},
function(){
const food_kitsune_udon_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const indigoR = ["#1b253d", "#2c3c5f", "#405884", "#5c79ad", "#85a3d4"].map(hex);
  const rimRedR = ["#5e161c", "#8f2428", "#be3836", "#de5a4d"].map(hex);
  const brothR = ["#6e4b16", "#96691e", "#be8e2c", "#e0b64a", "#f4d474", "#fce9a4"].map(hex);
  const udonR = ["#bcb6ac", "#dbd5cc", "#f1ece4", "#fcfaf6", "#ffffff"].map(hex);
  const tofuR = ["#5c290c", "#843e12", "#b05c1c", "#d67e28", "#eca444", "#f8c86e"].map(hex);
  const kamaR = ["#c4b8bc", "#e3dce0", "#f7f3f5", "#ffffff"].map(hex);
  const negiR = ["#184b26", "#2c7436", "#4ca04c", "#7dd06a"].map(hex);

  function bowlHW(y) {
    if (y < 131) {
      const t = (y - 76) / 55;
      return 60 * Math.sqrt(Math.max(0.09, 1 - t * t * 0.77));
    }
    return 29.5 - (y - 131) * 0.45;
  }

  // Deep indigo donburi bowl with white diamond lattice band inside crimson strip
  for (let y = 76; y <= 143; y++) {
    const hw = bowlHW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.01, 1));
      const v = (y - 76) / 67;
      let lit = 0.54 + (-0.5 * u + 0.56 * nz - 0.16 * v) * 0.5;
      if (y > 128 && y < 133) lit -= 0.28;
      const i = y * N + x;
      let col = rampPick(indigoR, clamp(lit, 0, 1), x, y, 0.12);
      if (y >= 92 && y <= 107) {
        // Traditional crimson & white diamond lattice band
        const dx = ((x - 82) % 10 + 10) % 10;
        const dy = y - 92;
        const lattice = Math.abs(dx - 5) + Math.abs((dy % 10) - 5);
        if (y === 92 || y === 107) {
          col = hex("#f4d08c");
        } else if (lattice === 5 || lattice === 4) {
          col = lit > 0.45 ? hex("#f0eaf0") : hex("#b5b0be");
        } else {
          col = rampPick(rimRedR, clamp(lit, 0, 1), x, y, 0.08);
        }
      }
      base[i] = col;
      mask[i] = 1;
    }
  }

  // Bowl lip + clear golden dashi broth
  for (let y = 50; y <= 100; y++) {
    for (let x = 21; x <= 143; x++) {
      const u = (x - 82) / 60, v = (y - 75) / 24;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.87) {
        base[i] = rampPick(rimRedR, clamp(0.72 - u * 0.2 - v * 0.2, 0.2, 0.95), x, y, 0.08);
      } else {
        const rip = snoise(x * 0.14, y * 0.26) * 0.18;
        let lit = 0.56 - v * 0.22 - Math.abs(u) * 0.1 + rip;
        if (d > 0.78) lit -= 0.2;
        base[i] = rampPick(brothR, clamp(lit, 0, 1), x, y, 0.14);
      }
      mask[i] = 1;
    }
  }

  // Thick plump glossy ivory udon noodles sweeping smoothly under dashi
  for (let s = 0; s < 10; s++) {
    const by = 68 + s * 2.5;
    for (let x = 35; x <= 128; x++) {
      const y = by + Math.sin(x * 0.13 + s * 1.4) * 3.8;
      if (((x - 82) / 48) ** 2 + ((y - 77) / 18) ** 2 > 0.94) continue;
      const iy = Math.round(y);
      base[(iy - 1) * N + x] = udonR[4];
      base[iy * N + x] = udonR[3];
      base[(iy + 1) * N + x] = udonR[1];
      base[(iy + 2) * N + x] = udonR[0];
    }
  }

  // Large puffy caramelized golden-brown triangular aburaage (fried tofu pouch)
  function inPoly(pts, px, py) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  const tofu = [[36, 72], [69, 54], [91, 78], [52, 86]];
  for (let y = 52; y <= 90; y++) {
    for (let x = 34; x <= 93; x++) {
      if (!inPoly(tofu, x, y)) continue;
      const i = y * N + x;
      const puff = snoise(x * 0.42, y * 0.42);
      const bubble = hash(x >> 1, y >> 1);
      // Caramelized bubbly spongy texture!
      let lit = 0.56 - (y - 54) * 0.01 - (x - 36) * 0.004 + (puff - 0.5) * 0.36 + (bubble > 0.78 ? 0.14 : bubble < 0.18 ? -0.18 : 0);
      // Dark crispy edge where soaked in sweet soy dashi
      if (y > 80 || x < 40) lit -= 0.2;
      base[i] = rampPick(tofuR, clamp(lit, 0, 1), x, y, 0.14);
      mask[i] = 1;
    }
  }
  // Thin crispy underside lip of aburaage dipping in broth
  for (let x = 51; x <= 89; x++) {
    const y = Math.round(86 - (x - 51) * 0.21);
    base[y * N + x] = tofuR[0];
    base[(y + 1) * N + x] = tofuR[1];
  }

  // Pink-rimmed kamaboko fishcake slice (right side)
  for (let y = 66; y <= 84; y++) {
    for (let x = 86; x <= 116; x++) {
      const u = (x - 101) / 14, v = (y - 78) / 10;
      if (y > 80 || u * u + v * v > 1.0) continue;
      const r = Math.hypot(u, v);
      const i = y * N + x;
      if (r > 0.76 && y < 78) {
        base[i] = v < -0.3 ? hex("#ff88a4") : hex("#e24c74");
      } else {
        base[i] = rampPick(kamaR, clamp(0.84 - v * 0.22, 0.3, 1), x, y, 0.06);
      }
      mask[i] = 1;
    }
  }

  // Sliced green negi scattered across front-right
  const negis = [[76, 82], [82, 83], [88, 84], [93, 82], [99, 85], [107, 81], [114, 78], [86, 88]];
  for (const [nx, ny] of negis) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = dx * dx + dy * dy;
      if (d > 8) continue;
      base[(ny + dy) * N + (nx + dx)] = d < 1.8 ? negiR[3] : negiR[dy < 0 ? 2 : 0];
    }
  }

  // Selective outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 134 ? hex("#14192b") : mix(nb, hex("#161b2e"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 136; y < N - 3; y++) {
    for (let x = 44; x < N - 44; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#101424");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(64, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff"), mistShade = hex("#d8e0f2"), mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Gentle golden dashi sheen wave
    const sx = 64 + Math.round(Math.sin(ph) * 5);
    out[89 * N + sx] = hex("#fff9cc");
    out[89 * N + sx + 1] = hex("#fff9cc");
    out[89 * N + sx + 2] = brothR[4];

    // Glint on glossy aburaage tofu corner
    if (f % 16 < 7) {
      out[63 * N + 64] = hex("#fff4c4");
      out[64 * N + 63] = hex("#ffe088");
    }

    const strands = [
      { bx: 54, by: 54, h: 35, seed: 0.4 },
      { bx: 82, by: 50, h: 36, seed: 2.0 },
      { bx: 110, by: 55, h: 34, seed: 3.6 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 13) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 11; y < 62; y++) {
      for (let x = 28; x < N - 28; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_kitsune_udon_hi;
},
function(){
const food_tempura_soba_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const lacR = ["#140d14", "#241822", "#3a2835", "#563e4d", "#745a6a"].map(hex);
  const vermR = ["#691418", "#9e2022", "#cc342e", "#ed5842"].map(hex);
  const tsuyuR = ["#1e100a", "#321c10", "#4a2b16", "#663e1e", "#87572a"].map(hex);
  const sobaR = ["#4f443c", "#6c5f54", "#8a7c6e", "#a89b8d"].map(hex);
  const batterR = ["#6b360e", "#985214", "#c4741a", "#e49c2a", "#f8c84a", "#fff092"].map(hex);
  const tailR = ["#6e1214", "#a6221c", "#d83e2a", "#f46e48"].map(hex);
  const negiR = ["#184924", "#2e7234", "#4ea04a", "#7fce66"].map(hex);

  function bowlHW(y) {
    if (y < 131) {
      const t = (y - 76) / 55;
      return 60 * Math.sqrt(Math.max(0.09, 1 - t * t * 0.77));
    }
    return 29.5 - (y - 131) * 0.45;
  }

  // Classic obsidian lacquer bowl with vermilion horizontal bands
  for (let y = 76; y <= 143; y++) {
    const hw = bowlHW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.01, 1));
      const v = (y - 76) / 67;
      let lit = 0.46 + (-0.5 * u + 0.56 * nz - 0.16 * v) * 0.48;
      if (y > 128 && y < 133) lit -= 0.25;
      if (u > -0.6 && u < -0.45 && y < 126) lit += 0.28; // lacquer specular ribbon
      const i = y * N + x;
      let col = rampPick(lacR, clamp(lit, 0, 1), x, y, 0.1);
      if ((y >= 98 && y <= 101) || (y >= 119 && y <= 122)) {
        col = rampPick(vermR, clamp(lit * 1.15, 0, 1), x, y, 0.08);
      }
      base[i] = col;
      mask[i] = 1;
    }
  }

  // Bowl lip + dark rich soy-dashi tsuyu broth
  for (let y = 50; y <= 100; y++) {
    for (let x = 21; x <= 143; x++) {
      const u = (x - 82) / 60, v = (y - 75) / 24;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.87) {
        base[i] = rampPick(vermR, clamp(0.75 - u * 0.2 - v * 0.2, 0.2, 0.98), x, y, 0.08);
      } else {
        const rip = snoise(x * 0.16, y * 0.28) * 0.16;
        let lit = 0.52 - v * 0.24 - Math.abs(u) * 0.12 + rip;
        if (d > 0.78) lit -= 0.18;
        base[i] = rampPick(tsuyuR, clamp(lit, 0, 1), x, y, 0.14);
      }
      mask[i] = 1;
    }
  }

  // Buckwheat soba noodles with subtle flecks beneath the savory tsuyu
  for (let s = 0; s < 14; s++) {
    const by = 68 + s * 1.9;
    for (let x = 35; x <= 128; x++) {
      const y = by + Math.sin(x * 0.16 + s * 1.5) * 2.5;
      if (((x - 82) / 48) ** 2 + ((y - 77) / 18) ** 2 > 0.94) continue;
      const iy = Math.round(y);
      const fleck = hash(x, iy) > 0.9 ? sobaR[0] : sobaR[2];
      base[iy * N + x] = fleck;
      base[(iy + 1) * N + x] = sobaR[1];
    }
  }

  // Sliced green negi & bright yellow yuzu peel accent (front right)
  for (const [nx, ny] of [[96, 82], [103, 84], [109, 80], [92, 86], [100, 88], [112, 84]]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7) base[(ny + dy) * N + (nx + dx)] = negiR[dy < 0 ? 3 : 1];
    }
  }
  for (let t = -5; t <= 5; t++) {
    const x = Math.round(76 + t), y = Math.round(85 + Math.sin(t * 0.4) * 1.5);
    base[y * N + x] = hex("#ffe84c");
    base[(y + 1) * N + x] = hex("#d8a81c");
  }

  // Grand arched golden-crisp ebi tempura spanning across bowl!
  // Tail fan sticking proudly over right rim
  for (let dy = -10; dy <= 7; dy++) {
    for (let dx = 0; dx <= 16; dx++) {
      const spread = (dx / 16) * 10 + 1.5;
      if (Math.abs(dy + dx * 0.35) > spread) continue;
      const x = 114 + dx, y = 63 + dy;
      const rib = Math.sin((dy + dx * 0.35) * 0.85) * 0.14;
      base[y * N + x] = rampPick(tailR, clamp(0.62 - dy * 0.04 + rib, 0.1, 0.98), x, y, 0.08);
      mask[y * N + x] = 1;
    }
  }
  // Crispy lacy golden batter body arching across top
  for (let t = 0; t <= 1; t += 0.004) {
    const bx = 38 + t * 80;
    const by = 72 - Math.sin(t * Math.PI * 0.92) * 10 - t * 6;
    const rad = 11.2 - Math.abs(t - 0.38) * 6.5;
    for (let dy = -Math.ceil(rad + 3); dy <= Math.ceil(rad + 3); dy++) {
      for (let dx = -Math.ceil(rad + 2); dx <= Math.ceil(rad + 2); dx++) {
        const x = Math.round(bx + dx), y = Math.round(by + dy);
        const lacy = (snoise(x * 0.52, y * 0.52) - 0.5) * 0.42 + (hash(x, y) - 0.5) * 0.25;
        const d = (dx * dx + dy * dy) / (rad * rad);
        if (d > 1.0 + lacy * 0.65) continue;
        const nz = Math.sqrt(clamp(1 - d, 0.02, 1));
        const lit = clamp(0.56 + (-0.35 * dx / rad - 0.6 * dy / rad + 0.65 * nz) * 0.48 + lacy * 0.55, 0, 1);
        base[y * N + x] = rampPick(batterR, lit, x, y, 0.14);
        mask[y * N + x] = 1;
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 134 ? hex("#160e16") : mix(nb, hex("#1a101a"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 136; y < N - 3; y++) {
    for (let x = 44; x < N - 44; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#100a10");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(62, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff"), mistShade = hex("#d8e0f2"), mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Sparkling crispy crunch glints along shrimp tempura ridge
    const spIdx = Math.floor(f / 12) % 4;
    const [sx, sy] = [[56, 59], [74, 54], [92, 54], [64, 62]][spIdx];
    const pulse = Math.sin((f % 12) / 12 * Math.PI);
    if (pulse > 0.35) {
      out[sy * N + sx] = hex("#ffffff");
      if (pulse > 0.68) {
        out[(sy - 1) * N + sx] = hex("#fff4c4");
        out[(sy + 1) * N + sx] = hex("#fff4c4");
        out[sy * N + (sx - 1)] = hex("#fff4c4");
        out[sy * N + (sx + 1)] = hex("#fff4c4");
      }
    }

    const strands = [
      { bx: 52, by: 52, h: 35, seed: 0.7 },
      { bx: 80, by: 48, h: 34, seed: 2.2 },
      { bx: 108, by: 52, h: 35, seed: 3.8 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 13) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 11; y < 60; y++) {
      for (let x = 28; x < N - 28; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tempura_soba_hi;
}
]);
