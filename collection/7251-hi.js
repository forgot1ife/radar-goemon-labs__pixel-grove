window.pixelBatch("7251-hi",[
function(){
const sumo_kesho_mawashi_hi = (() => {
  // 金刺繍の華やかな化粧まわし 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#12132e");
  const OUT_G = rgb("#4a2d0a");
  const NAVY = R("#0b102b", "#121b47", "#192969", "#22398a", "#2d4cad", "#3f63cc", "#5d82e3");
  const GOLD = R("#4d2c08", "#78490e", "#a86d16", "#cf911f", "#ebb32e", "#ffd34d", "#ffe985", "#fff7c9");
  const CRIM = R("#4f0d1b", "#7a1628", "#a82136", "#d43347", "#f25764");
  const WHT = rgb("#fffdf0");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? GOLD[6] : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawEmbroidery(cx, cy, gleamX, f) {
    // Radiating embroidered gold sunbeams behind rising sun
    for (let y = 42; y <= 90; y++) {
      for (let x = 44; x <= 120; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 14 || dist > 38 || dy > 14) continue;
        const ang = Math.atan2(dy, dx);
        const ray = Math.floor(((ang + Math.PI) / Math.PI) * 13);
        if ((ray & 1) === 0 && dist < 35 - (ray % 3) * 1.6) {
          const stitch = ((dx + dy) & 1) * 0.08;
          let lit = 0.78 - (dist / 46) * 0.35 + stitch;
          if (Math.abs((x - 42) + (y - 38) - gleamX) < 5) lit += 0.25;
          px(x, y, pick(GOLD, lit, x, y, 0.35));
        }
      }
    }
    // Raised golden satin-stitch rising sun medallion
    for (let y = cy - 17; y <= cy + 17; y++) {
      for (let x = cx - 17; x <= cx + 17; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 16.2) continue;
        const satin = Math.sin(dx * 0.9) * 0.05;
        let lit = 0.68 - (dx / 24) * 0.22 - (dy / 24) * 0.26 + satin;
        if (d > 13.8) lit -= 0.28; // embroidered cord rim!
        if (Math.abs((x - 42) + (y - 38) - gleamX) < 4.5) lit = 0.98;
        px(x, y, pick(GOLD, lit, x, y, 0.35));
      }
    }
    // Layered traditional golden crest waves sweeping across lower panel!
    const drawWaveBand = (yBase, amp, freq, phase, bottomY) => {
      for (let x = 44; x <= 120; x++) {
        const crest = yBase + Math.sin((x - 44) * freq + phase) * amp;
        for (let y = Math.round(crest); y <= bottomY; y++) {
          const depth = y - crest;
          if (depth < 0) continue;
          const stitch = ((x - y) & 1) * 0.06;
          if (depth < 2.2) px(x, y, GOLD[7]);
          else if (depth < 5.0) px(x, y, pick(GOLD, 0.80 - depth * 0.05 + stitch, x, y, 0.3));
          else if (depth < 8.5) px(x, y, pick(GOLD, 0.56 - (depth - 5) * 0.07 + stitch, x, y, 0.3));
          else if (depth < 11.5 && ((x + y) & 2) === 0) px(x, y, GOLD[2]);
          else px(x, y, pick(NAVY, 0.28 + ((depth % 5) === 0 ? 0.14 : 0), x, y, 0.3));
        }
      }
    };
    drawWaveBand(84, 5.2, 0.16, 0.2, 108);
    drawWaveBand(94, 4.8, 0.19, 1.8, 108);

    // Ornate curling foam wave claws flanking left & right crests
    for (const side of [-1, 1]) {
      const wx = cx + side * 26, wy = 79;
      for (let t = 0; t < 18; t++) {
        const a = t * 0.28;
        const px0 = wx + side * Math.cos(a) * (7 - t * 0.3);
        const py0 = wy + Math.sin(a) * (5 - t * 0.2);
        px(px0, py0, t < 6 ? GOLD[7] : GOLD[5]);
        px(px0, py0 + 1, GOLD[3]);
      }
      px(wx + side * 8, wy - 4, WHT);
      px(wx - side * 5, wy - 2, GOLD[6]);
    }
    // Gleaming micro-glints on wave spray
    if ((f % 16) < 8) {
      px(cx - 21, 74, WHT);
      px(cx + 21, 74, WHT);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = f * Math.PI * 2 / 48;
    main.fill(0);
    const gleamX = (f / 48) * 145 - 15;
    const swayPanel = Math.sin(ang) * 1.6;

    // 1. Thick curved ceremonial silk waistband sash wrapping around upper hips
    part(() => {
      for (let x = 20; x <= 144; x++) {
        const arch = Math.abs(x - 82) * -0.055;
        const y0 = Math.round(22 + arch);
        const y1 = Math.round(41 + arch);
        for (let y = y0; y <= y1; y++) {
          const v = (y - y0) / (y1 - y0);
          let lit = 0.72 - Math.abs(v - 0.32) * 0.65 - (v > 0.7 ? 0.25 : 0);
          // Diagonal silk sash twist folds on side wings
          if (x < 46 || x > 118) lit += Math.sin((x + y * 1.1) * 0.32) * 0.14;
          const weave = ((x + y) & 1) ? 0.04 : -0.04;
          px(x, y, pick(NAVY, lit + weave, x, y, 0.35));
        }
      }
      // Gold embroidered waist belt trim bar + crimson lower piping
      for (let x = 35; x <= 129; x++) {
        for (let y = 35; y <= 39; y++) {
          const brocade = ((x >> 1) + y) % 3 === 0 ? 0.1 : -0.08;
          px(x, y, pick(GOLD, 0.76 - (y - 35) * 0.14 + brocade, x, y, 0.3));
        }
        px(x, 40, CRIM[3]);
        px(x, 41, CRIM[1]);
      }
    }, OUT_D, 1);

    // 2. Main hanging royal ultramarine velvet apron panel
    part(() => {
      for (let y = 39; y <= 116; y++) {
        const t = (y - 39) / 77;
        const halfW = 42 + t * 5.8;
        const cx = 82 + swayPanel * t;
        const lx = Math.round(cx - halfW), rx = Math.round(cx + halfW);
        for (let x = lx; x <= rx; x++) {
          const edgeL = x - lx, edgeR = rx - x, edgeB = 116 - y;
          const goldBorder = (edgeL <= 6 || edgeR <= 6 || edgeB <= 6);
          const crimPipe = (edgeL === 7 || edgeR === 7 || edgeB === 7 || edgeL === 8 || edgeR === 8 || edgeB === 8);

          if (goldBorder) {
            const dEdge = Math.min(edgeL, edgeR, edgeB);
            let lit = 0.62 - (edgeR <= 6 ? 0.22 : 0) - (edgeB <= 6 ? 0.16 : 0) + (edgeL <= 2 ? 0.22 : 0);
            if (dEdge === 0 || dEdge === 6) lit -= 0.25;
            // Traditional diamond brocade stitch motif around border frame
            const pat = ((Math.abs((x % 8) - 4) + Math.abs((y % 8) - 4)) === 3) ? 0.16 : -0.05;
            px(x, y, pick(GOLD, lit + pat, x, y, 0.35));
          } else if (crimPipe) {
            px(x, y, edgeR <= 8 || edgeB <= 8 ? CRIM[1] : CRIM[3]);
          } else {
            // Lustrous silk velvet folds + fine diagonal weave
            const fold = Math.sin((x - 42) * 0.16) * 0.16;
            let lit = 0.56 + fold - (edgeR <= 13 || edgeB <= 13 ? 0.18 : 0) + (edgeL <= 14 ? 0.14 : 0);
            const weave = ((x + y * 2) % 3 === 0) ? 0.04 : -0.03;
            px(x, y, pick(NAVY, lit + weave, x, y, 0.4));
          }
        }
      }

      // Rich embroidered golden rising sun & wave pattern centered inside panel
      drawEmbroidery(82 + Math.round(swayPanel * 0.4), 66, gleamX, f);

      // Decorative braided crimson silk corner tie cords
      for (const side of [-1, 1]) {
        const kx = 82 + side * 43;
        for (let k = 0; k < 8; k++) {
          px(kx + side * (k * 0.3), 42 + k, k & 1 ? CRIM[4] : CRIM[2]);
          px(kx + side * (k * 0.3) + side, 42 + k, CRIM[1]);
        }
      }
    }, OUT_D, 1);

    // 3. Long majestic swaying golden silk fringe tassels (`sagari`)!
    const count = 15;
    for (let i = 0; i < count; i++) {
      const bx = 40 + i * 6;
      const by = 115;
      const phase = ang - i * 0.22;
      const tipSway = Math.sin(phase) * 6.5 + Math.sin(ang * 2 - i * 0.38) * 1.4;
      const len = 27 + (i % 2 === 0 ? 3 : 0);

      part(() => {
        // Knotted crimson & gold binding bead collar
        for (let dx = 0; dx < 4; dx++) {
          px(bx + dx, by, dx < 2 ? GOLD[6] : GOLD[3]);
          px(bx + dx, by + 1, dx < 2 ? CRIM[3] : CRIM[1]);
          px(bx + dx, by + 2, dx < 2 ? CRIM[4] : CRIM[0]);
        }
        // Flowing thick twisted silk golden tassel body
        for (let k = 3; k <= len; k++) {
          const t = k / len;
          const x0 = bx + tipSway * t * t;
          const y = by + k;
          const glint = Math.abs(Math.sin(ang - i * 0.45 + t * 2.2)) > 0.93;
          const twist = Math.sin(k * 0.7 + i) * 0.14;
          const w = k > len - 4 ? 4 : 3;
          for (let dx = 0; dx < w; dx++) {
            let lit = 0.72 - (dx / w) * 0.45 + twist + (t > 0.75 ? 0.12 : 0);
            if (k === len) lit -= 0.28;
            if (glint && dx <= 1) lit = 0.98;
            px(x0 + dx, y, pick(GOLD, lit, x0 + dx, y, 0.3));
          }
        }
      }, OUT_G, 1);
    }

    // Crisp metallic star glints traveling across sun, waves, and tassels
    if (f >= 6 && f <= 14) sparkle(74, 54, [0, 2, 4, 5, 4, 3, 1, 0, 0][f - 6]);
    if (f >= 22 && f <= 30) sparkle(100, 88, [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 22]);
    if (f >= 34 && f <= 42) sparkle(55 + Math.round(Math.sin(ang) * 4), 134, [0, 2, 3, 4, 3, 2, 1, 0, 0][f - 34]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sumo_kesho_mawashi_hi;
},
function(){
const bent_plywood_sheet_hi = (() => {
  // 美しく曲がる積層合板の波板 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#362015");
  const OUT_M = rgb("#694126");
  const OUT_L = rgb("#99663c");
  const FACE = R("#855430", "#a67042", "#c48d57", "#d9a76e", "#e8c08a", "#f2d6a6", "#f9e7c2", "#fff6de", "#fffdf2");
  // Alternating pale maple/birch veneer & rich dark walnut glue strata (9 plies!)
  const PLY_LIGHT = R("#cf9e65", "#e8c48d", "#f5ddb2", "#fff2d4");
  const PLY_DARK = R("#4d2916", "#6e3e22", "#8f5630", "#ab6e42");
  const GRAIN_D = rgb("#ba844f");
  const GRAIN_H = rgb("#fff5dc");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edgeFn, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute curved birch veneer grain field & end-grain micro-speckles once at init!
  const SX = 120, SV = 48;
  const grainFracTab = new Float32Array((SV + 1) * (SX + 1));
  const sinUTab = new Float32Array(SX + 1);
  const cosUTab = new Float32Array(SX + 1);
  const sin2UTab = new Float32Array(SX + 1);
  const plyRand = new Uint8Array(N * 20);
  for (let ix = 0; ix <= SX; ix++) {
    const u = ix / SX;
    sinUTab[ix] = Math.sin(u * Math.PI * 2);
    cosUTab[ix] = Math.cos(u * Math.PI * 1.65 - 0.15);
    sin2UTab[ix] = Math.sin(u * Math.PI * 2 + 0.8);
  }
  for (let iv = 0; iv <= SV; iv++) {
    const v = iv / SV;
    const row = iv * (SX + 1);
    for (let ix = 0; ix <= SX; ix++) {
      const u = ix / SX;
      const gN = noise(u * 6.5, v * 5.2);
      const gw = v * 12 + Math.sin(u * 8.5 + v * 1.9) * 0.72 + gN * 0.52;
      grainFracTab[row + ix] = gw - Math.floor(gw);
    }
  }
  for (let y = 0; y < 20; y++) {
    for (let x = 0; x < N; x++) {
      plyRand[y * N + x] = hash2(x, y + 31) > 0.85 ? 1 : 0;
    }
  }
  const waveYArr = new Float32Array(SX + 1);
  const slopeArr = new Float32Array(SX + 1);
  const uArr = new Float32Array(SX + 1);
  for (let ix = 0; ix <= SX; ix++) uArr[ix] = ix / SX;

  const FACE_LEN = FACE.length;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.fill(0);

    // Elastic gentle flex breathing across the S-curve!
    const amp = 24.5 + Math.sin(a) * 4.4;
    const tilt = Math.sin(a - 0.5) * 3.4;
    const sheenU = (f / 48) * 1.5 - 0.25;

    const dxB = 34; // deep 3/4 ribbon width depth
    const dyB = 42;
    const thick = 18; // prominent laminated cross-section showing 9 crisp wood plies!

    for (let ix = 0; ix <= SX; ix++) {
      const u = uArr[ix];
      waveYArr[ix] = 92 - cosUTab[ix] * amp * 0.5 - sinUTab[ix] * amp * 0.72 + (u - 0.5) * tilt;
    }
    for (let ix = 0; ix <= SX; ix++) {
      const lo = ix > 0 ? ix - 1 : 0;
      const hi = ix < SX ? ix + 1 : SX;
      slopeArr[ix] = (waveYArr[hi] - waveYArr[lo]) / ((hi - lo) / SX);
    }

    // 1. Curved light birch plywood top/back face (fast direct typed-array painter's sweep)
    part(() => {
      for (let iv = SV; iv >= 0; iv--) {
        const v = iv / SV;
        const xOff = 16 + v * dxB;
        const yOff = -v * dyB;
        const gRow = iv * (SX + 1);
        const vShade = 0.72 - v * 0.14;
        for (let ix = 0; ix <= SX; ix++) {
          const u = uArr[ix];
          const x = (xOff + u * 98 + 0.5) | 0;
          const yTop = (waveYArr[ix] + yOff + 0.5) | 0;
          if (x < 6 || x > N - 7 || yTop < 6 || yTop > N - 8) continue;

          let lit = vShade - slopeArr[ix] * 0.0052 + sin2UTab[ix] * 0.16;
          const sDist = Math.abs(u - sheenU + v * 0.18);
          if (sDist < 0.065) lit += 0.28;
          else if (sDist < 0.12) lit += 0.13;

          const gFrac = grainFracTab[gRow + ix];
          let col;
          if (iv === SV) col = FACE[7];
          else if (ix === SX) col = FACE[3];
          else if (ix === 0) col = FACE[6];
          else if (gFrac < 0.10) col = sDist < 0.08 ? GRAIN_H : (lit > 0.64 ? GRAIN_D : FACE[2]);
          else {
            const dth = ((BAYER[(yTop & 3) * 4 + (x & 3)] + 0.5) * 0.0625 - 0.5) * 0.42;
            const lv = lit < 0 ? 0 : lit > 0.999 ? 0.999 : lit;
            let fi = Math.floor(lv * FACE_LEN + dth);
            if (gFrac > 0.88 && lit > 0.48) fi += 1;
            col = FACE[fi < 0 ? 0 : fi >= FACE_LEN ? FACE_LEN - 1 : fi];
          }
          const idx = yTop * N + x;
          temp[idx] = col;
          temp[idx + N] = col;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
          if (yTop < by0) by0 = yTop; if (yTop + 1 > by1) by1 = yTop + 1;
        }
      }
    }, (x, y) => y < 78 ? OUT_L : OUT_M, 1);

    // 2. Underside shadow lip visible along sweeping right turn & left arch belly
    part(() => {
      for (let ix = 0; ix <= SX; ix++) {
        const u = uArr[ix];
        const x = 16 + u * 98;
        const y0 = waveYArr[ix];
        const slope = slopeArr[ix];
        if (u > 0.58) {
          const rx = x + dxB * (u - 0.58) / 0.42;
          const ry = y0 - dyB * (u - 0.58) / 0.42;
          for (let j = 0; j < thick; j++) px(rx, ry + j, j % 3 === 0 ? FACE[0] : FACE[1]);
        }
        if (slope < -34) {
          px(x + 2, y0 + thick + 1, FACE[0]);
          px(x + 2, y0 + thick + 2, FACE[1]);
        }
      }
    }, OUT_D, 1);

    // 3. Thick front laminated cross-section showing 9 crisp alternating wood veneer plies!
    part(() => {
      for (let ix = 0; ix <= SX; ix++) {
        const u = uArr[ix];
        const x = (16 + u * 98 + 0.5) | 0;
        const yTop = (waveYArr[ix] + 0.5) | 0;
        const slope = slopeArr[ix];
        const shadeBias = slope > 45 ? -0.16 : slope < -25 ? 0.12 : 0;
        const sheenHit = Math.abs(u - sheenU) < 0.055;
        if (x < 6 || x > N - 7) continue;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
        if (yTop < by0) by0 = yTop; if (yTop + thick > by1) by1 = yTop + thick;
        for (let k = 0; k < thick; k++) {
          const y = yTop + k;
          if (y < 6 || y > N - 7) continue;
          const pf = (k / thick) * 9;
          const plyIdx = pf >= 8 ? 8 : pf | 0;
          const inPly = pf - plyIdx;
          const isLight = (plyIdx & 1) === 0;
          const ramp = isLight ? PLY_LIGHT : PLY_DARK;
          let lit = 0.64 + shadeBias + (inPly < 0.35 ? 0.18 : -0.12);
          if (plyRand[k * N + x]) lit -= 0.14;
          if (sheenHit && isLight) lit += 0.30;
          const dth = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) * 0.0625 - 0.5) * 0.35;
          const fi = Math.floor((lit < 0 ? 0 : lit > 0.999 ? 0.999 : lit) * 4 + dth);
          temp[y * N + x] = ramp[fi < 0 ? 0 : fi > 3 ? 3 : fi];
        }
      }
    }, (x, y) => y < 86 ? OUT_M : OUT_D, 1);

    // Crisp specular gleam star gliding along upper wave crest!
    const gIdx = Math.round(sheenU * SX);
    if (gIdx >= 14 && gIdx <= SX - 16) {
      const gx = Math.round(16 + uArr[gIdx] * 98 + 16);
      const gy = Math.round(waveYArr[gIdx] - 18);
      if (gx > 12 && gx < N - 12 && gy > 12 && gy < N - 12) {
        main[gy * N + gx] = GRAIN_H;
        for (let k = 1; k <= 4; k++) {
          const c = k >= 3 ? FACE[7] : GRAIN_H;
          main[gy * N + gx - k] = c; main[gy * N + gx + k] = c;
          main[(gy - k) * N + gx] = c; main[(gy + k) * N + gx] = c;
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bent_plywood_sheet_hi;
},
function(){
const rotifer_wheel_microbe_hi = (() => {
  // 頭頂の輪が回るワムシ微生物 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#17273b");
  const OUT_L = rgb("#2b5670");
  const MEM = R("#286485", "#3d87a8", "#59aac4", "#7bc9db", "#a3e0ed", "#c9f2fa", "#e8fbff", "#ffffff");
  const CILIA = R("#387e9c", "#62b5d1", "#a3e4f5", "#e8fcff", "#ffffff");
  const GUT = R("#26523e", "#3a7856", "#549e6b", "#78c281", "#a6de9c", "#d6f2c2");
  const JAW = R("#5e4273", "#85629c", "#ad8bc2", "#d4bce3", "#f0e6f7");
  const EYE = R("#6e1028", "#b31f42", "#eb4264", "#ff879c", "#ffffff");
  const PART_A = rgb("#8ee4fa");
  const PART_B = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function part(fn, edgeFn = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawCoronaWheel(cx, cy, rx, ry, spin, dir) {
    part(() => {
      // Translucent wheel disc rim with Fresnel edge glow
      oval(cx, cy, rx, ry, (x, y, u, v, d) => {
        if (d > 0.72) return u + v < 0 ? MEM[6] : MEM[1];
        if (d > 0.36) return pick(MEM, 0.56 - u * 0.25 - v * 0.22, x, y, 0.35);
        return pick(MEM, 0.74 - u * 0.2 - v * 0.2, x, y, 0.3);
      });
      // Spinning curved cilia whip bristles sweeping around rim!
      const blades = 12;
      for (let i = 0; i < blades; i++) {
        const ang = (i / blades) * Math.PI * 2 + spin * dir;
        const bx = cx + Math.cos(ang) * (rx - 1);
        const by = cy + Math.sin(ang) * (ry - 1);
        const tang = ang + dir * 0.58;
        const cBase = Math.sin(ang) < 0 ? CILIA[3] : CILIA[1];
        for (let s = 1; s <= 7; s++) {
          const t = s / 7;
          const x = bx + Math.cos(ang) * (s * 0.85) + Math.cos(tang) * (t * t * 5.2);
          const y = by + Math.sin(ang) * (s * 0.72) + Math.sin(tang) * (t * t * 4.2);
          const col = s > 5 ? CILIA[4] : ((i & 1) ? cBase : CILIA[2]);
          px(x, y, col);
          if (s < 4) px(x + Math.cos(tang), y + Math.sin(tang), CILIA[0]);
        }
        // Subtle radial internal spoke shimmer turning inside wheel
        if ((i & 1) === 0) {
          for (let r = 0.25; r <= 0.72; r += 0.16) {
            px(cx + Math.cos(ang) * rx * r, cy + Math.sin(ang) * ry * r, MEM[7]);
          }
        }
      }
      oval(cx, cy, 2.2, 1.8, MEM[1]);
      px(cx - 1.5, cy - 1.2, MEM[7]);
    }, (x, y) => {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      return d > 1.08 ? rgb("#52a2bf") : (y < cy ? OUT_L : OUT_D);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.fill(0);

    const bob = Math.round(Math.sin(a * 2) * 2.8);
    const breathe = Math.sin(a * 2) * 1.8;
    const spin = a * 2;
    const cx = 82;

    // 1. Telescoping segmented translucent foot & forked anchor toes
    part(() => {
      oval(cx, 118 + bob, 11.2, 9.2, (x, y, u, v, d) => {
        const lit = 0.56 - u * 0.35 + (d > 0.72 ? -0.18 : 0.12);
        return pick(MEM, lit, x, y, 0.35);
      });
      const wag = Math.round(Math.sin(a) * 2.2);
      oval(cx + wag * 0.5, 130 + bob, 7.6, 6.8, (x, y, u, v, d) => pick(MEM, 0.58 - u * 0.34 - (d > 0.75 ? 0.15 : 0), x, y, 0.35));
      // Twin delicate forked toes
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        const w = Math.max(1, Math.round((1 - t * 0.65) * 3.2));
        for (let i = 0; i < w; i++) {
          px(cx - 5 + wag - t * 4.5 + i, 134 + bob + k, pick(MEM, 0.72 - t * 0.35 - i * 0.14, cx, 134 + k, 0.3));
          px(cx + 5 + wag + t * 4.5 - i, 134 + bob + k, pick(MEM, 0.62 - t * 0.35 - i * 0.14, cx, 134 + k, 0.3));
        }
      }
      // Subtle chitin ring creases & glint
      for (let x = cx - 7; x <= cx + 7; x++) px(x, 125 + bob, MEM[1]);
      px(cx - 3, 122 + bob, MEM[7]);
    }, OUT_D, 1);

    // 2. Main glassy translucent elongated pale-aqua amphora lorica body!
    part(() => {
      const yTop = 50 + bob, yBot = 119 + bob;
      for (let y = yTop; y <= yBot; y++) {
        const t = (y - yTop) / (yBot - yTop);
        let hw;
        if (t < 0.22) hw = 17.5 + (t / 0.22) * 9.5;
        else if (t < 0.64) hw = 27.0 + Math.sin(((t - 0.22) / 0.42) * Math.PI) * (5.2 + breathe);
        else hw = 27.0 * (1 - ((t - 0.64) / 0.36) * 0.62);

        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const ad = Math.abs(u);
          // Glassy Fresnel membrane rim refraction: luminous bright edges, clear glowing center!
          let lit = 0.72 - ad * 0.14;
          if (ad > 0.80) lit = u < 0 ? 0.94 : 0.22;
          else if (ad > 0.60) lit = u < 0 ? 0.84 : 0.38;
          else lit = 0.78 - u * 0.12 - (t > 0.8 ? 0.14 : 0);
          // Delicate horizontal shell striation highlight
          if (Math.abs(t - 0.25) < 0.015 || Math.abs(t - 0.65) < 0.015) lit -= 0.08;
          px(x, y, pick(MEM, lit, x, y, 0.4));
        }
      }

      // Glossy curved left specular membrane highlight ribbon
      for (let y = 58 + bob; y <= 104 + bob; y++) {
        const t = (y - (58 + bob)) / 46;
        const hx = Math.round(cx - 17 - Math.sin(t * Math.PI) * 6.5);
        px(hx, y, MEM[7]); px(hx + 1, y, MEM[7]);
        if (t > 0.12 && t < 0.88) px(hx + 2, y, MEM[6]);
      }

      // Soft pulsing lilac mastax grinder organ inside upper thorax!
      const jawPulse = Math.sin(a * 4) * 1.4;
      oval(cx, 67 + bob, 7.6 + jawPulse, 6.2, (x, y, u, v, d) => {
        const lit = 0.62 - u * 0.35 - v * 0.35 - (d > 0.72 ? 0.25 : 0);
        return pick(JAW, lit, x, y, 0.35);
      });
      px(cx - 2, 65 + bob, MEM[7]);

      // Translucent mint-green digestive stomach sac with glowing internal granules!
      oval(cx + 2, 92 + bob, 13.0, 14.5, (x, y, u, v, d) => {
        const lit = 0.65 - u * 0.32 - v * 0.35 + (d > 0.74 ? -0.32 : 0.08);
        return pick(GUT, lit, x, y, 0.42);
      });
      // Tiny internal vacuoles / oil droplets suspended in cytoplasm
      for (const [vx, vy, vr] of [[cx - 12, 82, 3.6], [cx + 12, 78, 2.8], [cx - 9, 104, 3.0], [cx + 6, 108, 2.4]]) {
        oval(vx, vy + bob, vr, vr, (x, y, u, v, d) => d > 0.65 ? MEM[5] : MEM[7]);
      }
      // Subtle crisp stomach catchlight
      oval(cx - 3, 86 + bob, 2.8, 3.4, MEM[7]);

      // Cute glowing ruby eyespot (ocellus) near neck!
      oval(cx - 9, 57 + bob, 3.0, 2.8, (x, y, u, v) => pick(EYE, 0.65 - u * 0.4 - v * 0.4, x, y, 0.25));
      px(cx - 10, 56 + bob, EYE[4]);
    }, (x, y) => y < 78 + bob ? OUT_L : OUT_D, 1);

    // 3. Curved neck funnel supporting twin spinning corona wheels
    part(() => {
      for (let y = 39 + bob; y <= 55 + bob; y++) {
        const t = (55 + bob - y) / 16;
        const hw = 18 + t * 12;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          let lit = 0.74 - u * 0.26;
          if (u < -0.58) lit = 0.92;
          else if (u > 0.58) lit = 0.28;
          else if (Math.abs(u) < 0.24 && y < 49 + bob) lit = 0.16; // recessed funnel mouth opening!
          px(x, y, pick(MEM, lit, x, y, 0.35));
        }
      }
    }, OUT_L, 1);

    // 4. Twin hero counter-rotating ciliary corona wheels!
    drawCoronaWheel(cx - 21, 35 + bob, 17.5, 11.4, spin, -1);
    drawCoronaWheel(cx + 21, 35 + bob, 17.5, 11.4, spin, 1);

    // 5. Water-current suction particles & curved flow wisps spiraling INTO the mouth!
    for (let i = 0; i < 8; i++) {
      const side = (i & 1) ? 1 : -1;
      const p = ((f / 48) + (i / 8)) % 1;
      const sx = cx + side * (51 + (i % 3) * 5);
      const sy = 18 + (i % 3) * 6;
      const ex = cx + side * 4;
      const ey = 41 + bob;
      const px0 = Math.round(sx + (ex - sx) * p * p);
      const py0 = Math.round(sy + (ey - sy) * p - Math.sin(p * Math.PI) * 6.5);
      if (px0 >= 14 && px0 <= N - 15 && py0 >= 14 && py0 <= N - 15) {
        const col = p > 0.62 ? PART_B : PART_A;
        main[py0 * N + px0] = col;
        main[py0 * N + px0 + side] = PART_A;
        if (p < 0.72) main[(py0 - 1) * N + px0 + side * 2] = PART_A;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rotifer_wheel_microbe_hi;
},
function(){
const ceramic_tea_bag_dish_hi = (() => {
  // 急須形の小さなティーバッグ受け皿 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const dishBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#2b364a");
  const OUT_M = rgb("#52647d");
  const PORC = R("#7689a3", "#98abc2", "#b8c8db", "#d2deec", "#e6eef7", "#f4f8fc", "#ffffff");
  const TRIM = R("#1e3f6e", "#2d5c94", "#4780bd", "#76aad9");
  const TEA = R("#421d0c", "#662f12", "#8f461a", "#b86124", "#db8432", "#f2b055");
  const BAG = R("#6b472d", "#8c613e", "#ad815a", "#c9a47c", "#e0c5a0", "#f2e2c4", "#fcf4e3");
  const CORD = R("#8c765a", "#baa384", "#e3d2b6", "#fff8e8");
  const TAG = R("#1c4a34", "#2b6e4d", "#3f9468", "#64bd8b", "#9ee0b8");
  const GOLD = R("#9e7018", "#d9a429", "#ffe066");
  const STEAM = R("#a3b0c7", "#d4dfed", "#f5f9ff");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function fillPoly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.03;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, c);
    }
  }
  function part(fn, edgeFn = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildStaticDish() {
    main.fill(0);
    // 1. White glazed porcelain teapot-shaped mini dish!
    part(() => {
      // Thick ceramic grounded underside skirt
      oval(80, 99, 44.5, 28.5, (x, y, u, v) => pick(PORC, 0.36 - u * 0.14 - v * 0.38, x, y, 0.35));

      // Top lid knob finial silhouette
      oval(80, 50, 11.5, 7.2, (x, y, u, v) => pick(PORC, 0.72 - u * 0.25 - v * 0.45, x, y, 0.3));
      oval(80, 58, 22.5, 7.5, (x, y, u, v) => pick(PORC, 0.68 - u * 0.2 - v * 0.38, x, y, 0.3));

      // Dainty curved pouring spout extending LEFT
      fillPoly([[39, 86], [24, 77], [17, 68], [24, 66], [33, 72], [46, 77]], (x, y) => {
        const t = (y - 66) / 20;
        return pick(PORC, 0.88 - t * 0.46, x, y, 0.3);
      });
      fillPoly([[39, 92], [24, 83], [19, 73], [27, 74], [39, 84]], (x, y) => pick(PORC, 0.45 - (y - 73) * 0.015, x, y, 0.3));
      seg(21, 69, 36, 78, WHT, 2);

      // Thick rounded ceramic ear-loop handle extending RIGHT (hole punched after)
      oval(124, 85, 15.5, 16.8, (x, y, u, v) => pick(PORC, 0.64 - u * 0.28 - v * 0.36, x, y, 0.35));

      // Main glossy concave dish body
      oval(80, 86, 44.5, 29.5, (x, y, u, v, d) => {
        // High-fire porcelain subtle mineral fleck
        const fleck = hash2(x, y) > 0.988 ? -0.14 : 0;
        if (d > 0.82) return pick(PORC, 0.72 - u * 0.22 - v * 0.38 + fleck, x, y, 0.3);
        if (d > 0.68) return pick(PORC, 0.86 - u * 0.14 - v * 0.22 + fleck, x, y, 0.3);
        // Smooth concave dish well catches opposite light
        return pick(PORC, 0.76 + u * 0.14 + v * 0.16 + fleck, x, y, 0.35);
      });

      // Delicate hand-painted cobalt sometsuke blue rim ring!
      for (let i = 0; i < 180; i++) {
        const t = (i / 180) * Math.PI * 2;
        const rx = 80 + Math.cos(t) * 37.8;
        const ry = 86 + Math.sin(t) * 23.8;
        const col = Math.sin(t) < 0 ? TRIM[2] : TRIM[0];
        px(rx, ry, col);
        px(rx, ry + 1, Math.sin(t) < 0 ? TRIM[3] : TRIM[1]);
        // Little decorative sometsuke dots along rim border
        if (i % 15 === 0) {
          px(80 + Math.cos(t) * 33.8, 86 + Math.sin(t) * 21.0, TRIM[1]);
        }
      }

      // Glossy specular glaze rim arcs
      seg(47, 68, 67, 61, WHT, 2);
      seg(60, 108, 87, 112, WHT, 2);
    }, (x, y) => y < 74 ? OUT_M : OUT_D, 1);

    // Punch clean pierced hollow oval inside ear-handle loop with crisp outline
    for (let y = 76; y <= 94; y++) {
      for (let x = 119; x <= 132; x++) {
        const u = (x - 125.5) / 6.2, v = (y - 85) / 7.8;
        const d = u * u + v * v;
        if (d < 0.85) main[y * N + x] = 0;
        else if (d < 1.38) main[y * N + x] = OUT_D;
      }
    }

    // 2. Warm glossy amber steeped tea pool inside dish well
    part(() => {
      oval(79, 90, 29.5, 16.5, (x, y, u, v, d) => {
        if (d > 0.84) return TEA[0];
        const lit = 0.66 - u * 0.34 - v * 0.25 + (d > 0.68 ? -0.18 : 0.10);
        return pick(TEA, lit, x, y, 0.35);
      });
    }, OUT_D, 1);

    // 3. Plump damp steeped paper tea-bag pillow resting diagonally in dish
    part(() => {
      const pts = [[54, 79], [85, 69], [103, 83], [74, 98], [52, 89]];
      fillPoly(pts, (x, y) => {
        const u = (x - 52) / 51, v = (y - 69) / 29;
        // Porous damp crinkle mesh noise + dark tea-stained lower soak!
        const n = hash2(x, y);
        const stain = v > 0.52 ? (v - 0.52) * 0.85 : 0;
        const leafShow = (n > 0.84 && v > 0.3 && v < 0.85) ? -0.26 : 0;
        const lit = 0.78 - u * 0.22 - stain + leafShow + (hash2(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.14;
        return pick(BAG, lit, x, y, 0.45);
      });
      // Soft wet gusset fold creases & upper crinkle highlight
      seg(59, 77, 83, 71, BAG[6], 2);
      seg(67, 75, 92, 87, BAG[2], 1);
      // Folded triangular staple corner top-right
      fillPoly([[82, 69], [92, 69], [96, 76], [86, 77]], (x, y) => pick(BAG, 0.86 - (y - 69) * 0.04, x, y, 0.3));
      seg(87, 71, 90, 73, PORC[2], 1); // tiny metal staple
    }, OUT_M, 1);

    dishBuf.set(main);
  }

  buildStaticDish();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(dishBuf);
    cur = main;

    // Gentle glint drifting across glossy tea puddle
    const gs = Math.round(Math.sin(a) * 2);
    for (let i = 0; i < 4; i++) main[(81) * N + (60 + gs + i)] = WHT;
    main[82 * N + (60 + gs)] = WHT;

    // Draped cotton string & swaying sage-green-and-gold tea bag tag!
    const sway = Math.sin(a) * 6.4;
    const lift = Math.round(Math.sin(a * 2) * 1.8);
    const sx = 90, sy = 71;
    const tx = Math.round(115 + sway), ty = Math.round(117 + lift);

    part(() => {
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = sx + (tx - sx) * t + Math.sin(t * Math.PI) * (12 + sway * 0.45);
        const y = sy + (ty - sy) * t + Math.sin(t * Math.PI) * 4.5;
        const c = (i & 2) ? CORD[3] : CORD[1];
        px(x, y, c); px(x + 1, y + 1, CORD[0]);
      }
    }, OUT_M, 1);

    part(() => {
      const tilt = sway * 0.42;
      const pts = [
        [tx - 10 + tilt, ty - 2],
        [tx + 10 + tilt, ty - 4],
        [tx + 14 - tilt, ty + 15],
        [tx - 6 - tilt, ty + 17]
      ];
      fillPoly(pts, (x, y) => {
        const u = (x - (tx - 10)) / 24, v = (y - (ty - 4)) / 21;
        let lit = 0.72 - u * 0.28 - v * 0.24;
        // Raised embossed bevel border
        if (u < 0.14 || v < 0.14) lit += 0.18;
        if (u > 0.85 || v > 0.85) lit -= 0.2;
        return pick(TAG, lit, x, y, 0.35);
      });
      // Tiny gilded leaf-diamond emblem centered on tag
      const ex = tx + 2, ey = ty + 6;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) * 1.4 + Math.abs(dy) <= 3.5) px(ex + dx, ey + dy, dx + dy < 0 ? GOLD[2] : GOLD[1]);
      }
      // Brass eyelet punch hole
      oval(tx, ty + 1, 1.8, 1.8, WHT);
    }, OUT_D, 1);

    // Delicate curling aroma steam wisps drifting upward from warm tea bag
    for (const [bx, seed] of [[65, 0], [82, 1.8]]) {
      for (let k = 0; k < 24; k++) {
        const life = (k - Math.floor(f * 0.5) + seed * 10 + 48) % 24;
        if (life >= 13) continue;
        const t = k / 24;
        const wx = Math.round(bx + Math.sin(k * 0.26 - a * 2 + seed) * 3.6);
        const wy = 63 - k;
        if (wy < 12) continue;
        const w = Math.max(1, Math.round(2.4 - t * 1.4));
        for (let dx = -w; dx <= w; dx++) {
          if (Math.abs(dx) === w && bayer(wx + dx, wy) > 0.55) continue;
          main[wy * N + wx + dx] = Math.abs(dx) < w ? STEAM[2] : STEAM[0];
        }
      }
    }

    // Crisp porcelain rim glaze twinkle
    if (f >= 18 && f <= 26) {
      const r = [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 18];
      const gx = 42, gy = 68;
      main[gy * N + gx] = WHT;
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? TRIM[3] : WHT;
        main[gy * N + gx - k] = c; main[gy * N + gx + k] = c;
        main[(gy - k) * N + gx] = c; main[(gy + k) * N + gx] = c;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_tea_bag_dish_hi;
},
function(){
const elastic_bandage_clip_hi = (() => {
  // 包帯を留める小さな金属クリップ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#212633");
  const OUT_B = rgb("#3b2318");
  const BAND = R("#3d2218", "#5c3523", "#7d4c32", "#9e6644", "#bd835b", "#d6a37a", "#e8c49e", "#f7e0c2");
  const MET = R("#2d3645", "#435166", "#5f7087", "#8093ab", "#a3b4c9", "#c7d4e6", "#e6eef7", "#ffffff");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(x, y, r) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? MET[5] : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawClaws(edgeX, dir, biteY, glintIdx) {
    const ys = [60, 72, 84, 96];
    for (let i = 0; i < 4; i++) {
      const y0 = ys[i];
      part(() => {
        // Sculpted curved stamped metal hook prong emerging under clamp plate
        for (let k = 0; k <= 12; k++) {
          const t = k / 12;
          const x = edgeX + dir * k;
          const drop = t > 0.35 ? Math.pow((t - 0.35) / 0.65, 1.45) * (8 + biteY) : 0;
          const w = Math.max(2, Math.round(5 - t * 2.2));
          for (let j = 0; j < w; j++) {
            const lit = 0.85 - (j / w) * 0.55 - t * 0.25 + (glintIdx === i && j === 0 ? 0.3 : 0);
            px(x, y0 + drop + j, pick(MET, lit, x, y0 + drop + j, 0.3));
          }
        }
        // Sharp hooked talon tip curling back slightly inward
        const tx = edgeX + dir * 11, ty = y0 + 8 + biteY;
        for (let h = 0; h <= 5; h++) {
          px(tx - dir * h, ty + 2 + Math.min(2, h * 0.4), h < 2 ? MET[7] : (glintIdx === i ? WHT : MET[4]));
          px(tx - dir * h, ty + 1, MET[2]);
        }
      }, OUT_D, 1);
    }
  }

  function drawPlate(x0, side, sheenPos) {
    part(() => {
      const pw = 25, ph = 54;
      for (let j = 0; j < ph; j++) {
        const y = 55 + j;
        for (let i = 0; i < pw; i++) {
          const x = x0 + i;
          // Rounded stamped sheet corners on outer side
          if ((j < 3 || j >= ph - 3) && ((side < 0 && i < 3 - Math.min(j, ph - 1 - j)) || (side > 0 && pw - 1 - i < 3 - Math.min(j, ph - 1 - j)))) continue;
          const v = j / ph;
          let lit = 0.68 - v * 0.34 + (j < 5 ? 0.24 : j > ph - 6 ? -0.26 : 0);
          // Fine horizontal brushed-aluminum micro-striations
          lit += (hash2(Math.floor(i / 6), j) - 0.5) * 0.08;

          // Deep embossed vertical finger-grip ridges across plate center
          if (j >= 11 && j <= ph - 12) {
            if (i === 9 || i === 14) lit -= 0.34;
            else if (i === 8 || i === 13) lit += 0.26;
            else if (i === 10 || i === 15) lit += 0.14;
          }
          // Folded crimp teeth seam gripping the elastic edge!
          if ((side < 0 && i >= pw - 3) || (side > 0 && i <= 2)) {
            lit = (j % 5 < 2) ? 0.24 : 0.80;
          }
          // Sweeping diagonal mirror-bright sheen band across brushed metal
          const d = Math.abs((x - 16) + (y - 55) * 0.68 - sheenPos);
          if (d < 4.8) lit = 0.99;
          else if (d < 8.5) lit = Math.min(0.95, lit + 0.26);

          px(x, y, pick(MET, lit, x, y, 0.35));
        }
      }
      // Tiny recessed stamped eyelet dimples top & bottom
      for (const ry of [67, 96]) {
        const rx = x0 + (side < 0 ? 5 : pw - 6);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.5) px(rx + dx, ry + dy, dx + dy < 0 ? MET[1] : MET[5]);
        }
      }
    }, OUT_D, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.fill(0);

    // Smooth elastic stretching & biting contraction!
    const stretch = Math.sin(a * 2) * 5.2;
    const bite = stretch < -0.5 ? 2.2 : 0;
    const bandHalf = Math.round(32 + stretch);
    const sheenPos = (f / 48) * 185 - 30;
    const cx = 82;

    const lxPlate = cx - bandHalf - 23;
    const rxPlate = cx + bandHalf - 2;

    // 1. Hooked metallic claws curving outward under clamp lips
    drawClaws(lxPlate + 4, -1, bite, Math.floor(f / 6) % 4);
    drawClaws(rxPlate + 20, 1, bite, (Math.floor(f / 6) + 2) % 4);

    // 2. Woven brown elastic fabric strap spanning cleanly between both plates!
    part(() => {
      const yTop = 58, yBot = 105;
      for (let x = cx - bandHalf; x <= cx + bandHalf; x++) {
        const u = (x - (cx - bandHalf)) / Math.max(1, bandHalf * 2);
        const arch = Math.sin(u * Math.PI) * -5.2;
        for (let y = Math.round(yTop + arch); y <= Math.round(yBot + arch); y++) {
          const ly = y - (yTop + arch);
          const v = ly / (yBot - yTop);
          // Raised horizontal elastic cord ribbing + diagonal woven threads stretching dynamically!
          const rib = Math.sin(ly * 1.12);
          const weaveFreq = 0.56 * (32 / bandHalf);
          const cross = Math.sin((x - cx) * weaveFreq + (rib > 0 ? 0 : 1.57));
          let lit = 0.58 - v * 0.34 + rib * 0.14 + cross * 0.08;
          if (v < 0.15) lit += 0.22;
          if (v > 0.80) lit -= 0.22;
          // Deep AO cast shadow right beneath both metal clamp jaws
          const edgeD = Math.min(x - (cx - bandHalf), (cx + bandHalf) - x);
          if (edgeD < 5) lit -= (1 - edgeD / 5) * 0.36;
          px(x, y, pick(BAND, lit, x, y, 0.45));
        }
      }
      // Subtle stitched cream-tan hem threads top & bottom
      for (let x = cx - bandHalf + 5; x <= cx + bandHalf - 5; x += 6) {
        const u = (x - (cx - bandHalf)) / Math.max(1, bandHalf * 2);
        const arch = Math.sin(u * Math.PI) * -5.2;
        px(x, yTop + arch + 3, BAND[7]); px(x + 1, yTop + arch + 3, BAND[6]);
        px(x + 2, yBot + arch - 3, BAND[5]); px(x + 3, yBot + arch - 3, BAND[3]);
      }
    }, OUT_B, 1);

    // 3. Stamped brushed-aluminum clamp plates left & right
    drawPlate(lxPlate, -1, sheenPos);
    drawPlate(rxPlate, 1, sheenPos);

    // 4. Crisp metallic star glints off corners & hooks
    if (f >= 10 && f <= 18) sparkle(lxPlate + 6, 56, [0, 2, 4, 5, 4, 3, 1, 0, 0][f - 10]);
    if (f >= 26 && f <= 34) sparkle(rxPlate + 18, 56, [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 26]);
    if (f >= 36 && f <= 44) sparkle(rxPlate + 31, 79 + Math.round(bite), [0, 1, 3, 4, 3, 2, 1, 0, 0][f - 36]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elastic_bandage_clip_hi;
},
function(){
const handheld_geiger_wand_hi = (() => {
  // 持ち手と棒センサーの携帯線量計 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#1a1c26");
  const OUT_Y = rgb("#472e0a");
  const YEL = R("#5c3a09", "#85560e", "#b07614", "#d6981c", "#f0b926", "#ffd447", "#ffe880", "#fff7bd");
  const BLK = R("#14161f", "#222533", "#32374a", "#464d66", "#5e6885", "#7f8ca8", "#a8b5cf", "#d6e0f0");
  const DIAL = R("#bfb8a3", "#dcd6c2", "#ede8d7", "#f7f4e8", "#ffffff");
  const RED = R("#4d0e1a", "#8a182b", "#cf2539", "#f74d5c", "#ff99a1", "#ffffff");
  const MESH = R("#3d7335", "#6ab858", "#9ee87d", "#e0ffd1");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function roundRect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = i < r ? r - i : i >= w - r ? i - (w - r - 1) : 0;
      const dy = j < r ? r - j : j >= h - r ? j - (h - r - 1) : 0;
      if (dx * dx + dy * dy <= r * r + 0.5) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, c);
    }
  }
  function part(fn, edgeFn = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildStaticGeiger() {
    main.fill(0);

    // 1. Springy coiled black cord hanging cleanly from meter box to wand base!
    part(() => {
      const steps = 220;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const bx = 66 + t * 65;
        const by = 123 + Math.sin(t * Math.PI) * 18.5;
        const loop = t * Math.PI * 12;
        const cx = bx + Math.cos(loop) * 5.2;
        const cy = by + Math.sin(loop) * 6.2;
        const lit = Math.sin(loop) < 0 ? 0.68 : 0.22;
        for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 3.5) {
            px(cx + dx, cy + dy, pick(BLK, lit - dy * 0.14 - dx * 0.1, cx + dx, cy + dy, 0.35));
          }
        }
      }
    }, OUT_D, 1);

    // 2. Sturdy black carry handle arch atop yellow meter box
    part(() => {
      roundRect(26, 38, 10, 14, 2, (x, y, i) => pick(BLK, 0.72 - i * 0.06, x, y, 0.3));
      roundRect(66, 38, 10, 14, 2, (x, y, i) => pick(BLK, 0.50 - i * 0.05, x, y, 0.3));
      roundRect(28, 28, 46, 11, 4, (x, y, i, j) => pick(BLK, 0.80 - j * 0.065 - (i / 46) * 0.16, x, y, 0.3));
      // Brass side mounting bolt caps
      for (const sx of [31, 71]) {
        px(sx, 43, YEL[6]); px(sx + 1, 43, YEL[4]); px(sx, 44, YEL[4]); px(sx + 1, 44, YEL[1]);
      }
    }, OUT_D, 1);

    // 3. Rugged powder-coated yellow industrial Geiger counter box (x:18..82, y:49..123)
    part(() => {
      roundRect(18, 49, 64, 74, 8, (x, y, i, j) => {
        const grain = (hash2(x, y) - 0.5) * 0.05;
        let lit = 0.68 - (j / 74) * 0.26 - (i / 64) * 0.24 + grain;
        if (j < 5) lit += (5 - j) * 0.05;
        if (j > 67) lit -= (j - 67) * 0.05;
        if (i < 5) lit += (5 - i) * 0.035;
        if (i > 58) lit -= (i - 58) * 0.04;
        return pick(YEL, lit, x, y, 0.45);
      });
      // Bottom protective black rubber bumper boot
      roundRect(18, 112, 64, 11, 4, (x, y, i, j) => pick(BLK, 0.52 - j * 0.04 - (i / 64) * 0.22 + (j === 1 ? 0.2 : 0), x, y, 0.35));
      // Coaxial cable jack socket
      roundRect(58, 116, 15, 11, 2, (x, y, i) => pick(BLK, 0.68 - i * 0.04, x, y, 0.3));

      // Recessed dark bezel & cream analog meter dial face (x:25..73, y:56..87)
      roundRect(24, 55, 50, 34, 4, (x, y, i, j) => pick(BLK, 0.28 + (j > 30 ? 0.22 : i > 45 ? 0.14 : 0), x, y, 0.3));
      roundRect(28, 59, 42, 26, 2, (x, y, i, j) => {
        let lit = 0.86 - (j < 3 ? (3 - j) * 0.14 : 0) - (i < 3 ? (3 - i) * 0.1 : 0);
        return pick(DIAL, lit, x, y, 0.3);
      });

      // Speaker louver slits (lower left)
      for (let sy = 94; sy <= 106; sy += 4) {
        roundRect(26, sy, 22, 2, 1, YEL[0]);
        seg(27, sy + 2, 47, sy + 2, YEL[6], 1);
      }

      // Chunky ribbed black rotary range selector knob (lower right)
      const kx = 63, ky = 100;
      for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.6) continue;
        const notch = Math.sin(Math.atan2(dy, dx) * 12) * 0.08;
        px(kx + dx, ky + dy, pick(BLK, 0.56 - dx * 0.03 - dy * 0.03 + notch, kx + dx, ky + dy, 0.3));
      }
      seg(kx - 1, ky + 1, kx + 5, ky - 5, YEL[6], 2);

      // Subtle radiation trefoil emblem badge under dial
      px(36, 90, OUT_D); px(40, 90, OUT_D); px(38, 88, YEL[1]);
      // Corner housing screws
      for (const [sx, sy] of [[23, 54], [76, 54], [23, 108], [76, 108]]) {
        px(sx, sy, YEL[0]); px(sx + 1, sy, YEL[6]);
      }
    }, (x, y) => y < 56 ? OUT_Y : OUT_D, 1);

    // 4. Sleek black cylindrical wand probe sensor body (x:120..140, y:21..120)
    part(() => {
      const px0 = 121;
      // Rounded protective end-cap
      roundRect(px0 - 2, 21, 21, 10, 4, (x, y, i, j) => pick(BLK, 0.78 - (i / 21) * 0.55 - j * 0.025, x, y, 0.35));
      // Sensor cylinder barrel (y:31..78)
      for (let y = 31; y <= 78; y++) {
        for (let x = px0; x <= px0 + 16; x++) {
          const u = (x - px0) / 16;
          let lit = 0.78 - u * 0.62;
          if (u < 0.18) lit += 0.18;
          px(x, y, pick(BLK, lit, x, y, 0.35));
        }
      }
      // Brushed chrome/steel collar band separating sensor head & grip
      for (let y = 78; y <= 85; y++) {
        for (let x = px0 - 2; x <= px0 + 18; x++) {
          const u = (x - (px0 - 2)) / 20;
          let lit = 0.88 - Math.abs(u - 0.25) * 0.85 - (y === 85 ? 0.22 : 0);
          px(x, y, pick(BLK, lit, x, y, 0.3));
        }
      }
      // Ribbed rubber grip handle (y:86..115)
      for (let y = 86; y <= 115; y++) {
        const rib = ((y - 86) % 5 < 2) ? -0.18 : 0.06;
        for (let x = px0; x <= px0 + 16; x++) {
          const u = (x - px0) / 16;
          px(x, y, pick(BLK, 0.54 - u * 0.42 + rib, x, y, 0.35));
        }
      }
      // Strain-relief boot at bottom of probe
      roundRect(px0 + 2, 115, 13, 8, 2, (x, y, i) => pick(BLK, 0.48 - i * 0.03, x, y, 0.3));
    }, OUT_D, 1);

    baseBuf.set(main);
  }

  buildStaticGeiger();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(baseBuf);
    cur = main;

    // Two energetic warning bursts per 48-frame cycle
    const pulseA = (f >= 4 && f <= 11);
    const pulseB = (f >= 24 && f <= 31);
    const warnOn = pulseA || pulseB;
    const warnPeak = (f === 6 || f === 7 || f === 26 || f === 27);

    // Deterministic rapid Geiger needle jitter
    const jitter = Math.sin(a * 5) * 0.45 + Math.sin(a * 9 + 0.8) * 0.35 + Math.cos(a * 13) * 0.2;
    const needleAng = -Math.PI * 0.52 + (warnOn ? 0.54 : 0.08) + jitter * 0.42;

    // Analog dial scale ticks & danger red arc inside dial face
    const dcx = 49, dcy = 81;
    for (let k = -10; k <= 10; k += 2) {
      const ta = -Math.PI * 0.5 + k * 0.095;
      const r0 = k % 4 === 0 ? 13 : 15;
      const c = k >= 6 ? RED[2] : BLK[1];
      seg(dcx + Math.cos(ta) * r0, dcy + Math.sin(ta) * r0, dcx + Math.cos(ta) * 18, dcy + Math.sin(ta) * 18, c, 1);
    }
    // Twitching thin dial needle
    seg(dcx, dcy, dcx + Math.cos(needleAng) * 19, dcy + Math.sin(needleAng) * 19, OUT_D, 1);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4.5) main[(dcy + dy) * N + (dcx + dx)] = dx + dy < 0 ? RED[3] : RED[1];
    }
    // Crisp curved glass dial reflection
    for (let k = 0; k < 8; k++) main[(62 + k) * N + (31 + k)] = WHT;

    // Small glowing red alert LED dome (upper-right corner of housing)
    const lx = 72, ly = 54;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 3.2) continue;
      if (warnOn) main[(ly + dy) * N + (lx + dx)] = d < 1.3 ? RED[5] : (warnPeak ? RED[4] : RED[3]);
      else main[(ly + dy) * N + (lx + dx)] = dx + dy < -1 ? RED[2] : RED[0];
    }

    // Probe sensor slotted detection grille (glows faint lime during alert pulse!)
    for (let y = 37; y <= 71; y += 5) {
      for (let x = 123; x <= 132; x++) {
        const col = warnOn ? (warnPeak ? MESH[3] : MESH[2]) : BLK[0];
        main[y * N + x] = col;
        main[(y + 1) * N + x] = warnOn ? MESH[1] : BLK[0];
      }
    }

    // Alert blink rays & detection ping arcs!
    if (warnOn) {
      const cRay = warnPeak ? RED[5] : RED[3];
      seg(74, 46, 77, 41, cRay, 1);
      seg(80, 49, 85, 45, cRay, 1);
      seg(82, 56, 87, 56, RED[3], 1);
      // Faint green sensor arcs on left edge of wand grille
      const off = warnPeak ? 2 : 0;
      for (let k = -8; k <= 8; k++) {
        const ax = 113 - off - Math.round((k * k) * 0.05);
        if (Math.abs(k) % 3 !== 0) main[(54 + k) * N + ax] = warnPeak ? MESH[3] : MESH[2];
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handheld_geiger_wand_hi;
},
function(){
const garden_dibber_wooden_hi = (() => {
  // 種まき穴を開ける先尖り木製棒 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const soilBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#2b1912");
  const OUT_M = rgb("#593620");
  const OUT_G = rgb("#223d1c");
  const WOOD = R("#5e361c", "#804e29", "#a36939", "#c2884f", "#d9a66a", "#ebca8f", "#f7e0b0", "#fff2cf");
  const BRASS = R("#4d2e0b", "#7a4e12", "#ab721b", "#d49828", "#f0be3c", "#ffde6e", "#fff4ab", "#ffffff");
  const SOIL = R("#21120e", "#361e17", "#4f2d21", "#6b3e2c", "#8a5339", "#ab6c49");
  const LEAF = R("#2a5422", "#407830", "#62a63d", "#8ed152", "#c4f07a");
  const CORD = R("#632618", "#943b25", "#c45638", "#e87f5a");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edgeFn = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(x, y, r) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? BRASS[5] : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function buildSoilMound() {
    main.fill(0);
    // Rich crumbly garden soil mound resting at bottom (y:129..147)
    part(() => {
      for (let x = 44; x <= 136; x++) {
        const u = (x - 90) / 46;
        if (Math.abs(u) > 1) continue;
        const arch = Math.sqrt(Math.max(0, 1 - u * u));
        const bump = Math.sin(x * 0.25) * 0.9;
        const top = Math.round(145 - arch * 15.5 + bump);
        for (let y = top; y <= 146; y++) {
          const depth = (y - top) / Math.max(1, 146 - top);
          const n = hash2(x, y);
          const clump = noise(x * 0.25, y * 0.25);
          let lit = 0.72 - depth * 0.56 - u * 0.14 + (clump - 0.5) * 0.36;
          if (n > 0.92) lit += 0.22;
          else if (n < 0.08) lit -= 0.24;
          px(x, y, pick(SOIL, lit, x, y, 0.48));
        }
      }
      // Small dark freshly poked planting hole dimple centered directly under brass tip!
      for (let dy = -2; dy <= 3; dy++) for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx / 36 + dy * dy / 7 <= 1) {
          px(90 + dx, 132 + dy, dy < 0 ? SOIL[0] : OUT_D);
        }
      }
    }, OUT_D, 1);

    // Cheerful tiny green garden sprout seedling off to the right!
    part(() => {
      for (let k = 0; k < 8; k++) px(120, 135 - k, k > 4 ? LEAF[2] : LEAF[1]);
      for (let i = -7; i <= 7; i++) {
        if (Math.abs(i) < 1) continue;
        const side = i < 0 ? -1 : 1;
        const lx = 120 + i, ly = 126 - Math.abs(i) * 0.32 - (side > 0 ? 1 : 0);
        px(lx, ly, LEAF[3]); px(lx, ly - 1, LEAF[4]); px(lx, ly + 1, LEAF[1]);
      }
    }, OUT_G, 1);

    soilBuf.set(main);
  }

  buildSoilMound();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(soilBuf);
    cur = main;

    // Rhythmic double tapping motion straight down into garden soil!
    let dy = 0, tapCrumb = -1;
    if (f >= 6 && f < 13) {
      dy = [2, 7, 12, 12, 7, 2, 0][f - 6];
      if (f >= 8) tapCrumb = f - 8;
    } else if (f >= 24 && f < 31) {
      dy = [2, 7, 12, 12, 7, 2, 0][f - 24];
      if (f >= 26) tapCrumb = f - 26;
    } else {
      dy = Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.4);
    }

    const sheenPos = (f / 48) * 76 - 20;
    const cordSway = Math.sin(f * Math.PI * 2 / 24) * 3.4;

    // 1. Braided leather wrist strap dangling gracefully from pommel!
    part(() => {
      const pts = [
        [37, 42 + dy], [33, 47 + dy], [30 + cordSway * 0.4, 54 + dy],
        [31 + cordSway * 0.8, 60 + dy], [34 + cordSway, 62 + dy],
        [37 + cordSway * 0.7, 58 + dy], [38 + cordSway * 0.3, 50 + dy], [38, 43 + dy]
      ];
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const steps = 10;
        for (let s = 0; s <= steps; s++) {
          const x = x0 + (x1 - x0) * s / steps;
          const y = y0 + (y1 - y0) * s / steps;
          const twist = ((i + s) & 1) ? CORD[3] : CORD[1];
          px(x, y, twist); px(x + 1, y + 1, CORD[0]);
        }
      }
    }, OUT_D, 1);

    // 2. Sculpted L-shaped ash/birch wooden handle & tapered shaft!
    part(() => {
      // Main vertical turned wooden shaft (x center 90, y: 27..96)
      for (let y = 27; y <= 96; y++) {
        const t = (y - 27) / 69;
        const hw = 12.2 - t * 2.0;
        for (let x = Math.round(90 - hw); x <= Math.round(90 + hw); x++) {
          const u = (x - 90) / hw;
          // Fine vertical turned wood grain streaks
          const g = Math.sin(u * 9.5 + noise(x * 0.14, y * 0.08) * 2.6) * 0.09;
          let lit = 0.62 - u * 0.36 + g;
          if (u < -0.58) lit += 0.16;
          if (u > 0.62) lit -= 0.16;
          // Slight AO shadow right above brass ferrule collar
          if (y > 90) lit -= (y - 90) * 0.03;
          px(x, y + dy, pick(WOOD, lit, x, y, 0.4));
        }
      }
      // Carved centimeter depth-gauge hatch marks burned along shaft front!
      for (const my of [55, 67, 79]) {
        for (let dx = -8; dx <= -2; dx++) {
          main[(my + dy) * N + 90 + dx] = WOOD[0];
          main[(my + dy + 1) * N + 90 + dx] = WOOD[6];
        }
      }

      // Ergonomic rounded L-handle left grip bar (x: 33..99, y: 22..47)
      for (let x = 33; x <= 99; x++) {
        const u = (x - 33) / 66;
        const bulge = Math.sin(u * Math.PI * 1.15) * 2.8;
        const endTaper = x < 42 ? (42 - x) * 0.72 : x > 92 ? (x - 92) * 0.65 : 0;
        const top = Math.round(23 + endTaper - bulge * 0.4);
        const bot = Math.round(46 - endTaper + bulge * 0.5);
        for (let y = top; y <= bot; y++) {
          const v = (y - top) / Math.max(1, bot - top);
          const grain = Math.sin(v * 11 + noise(x * 0.09, y * 0.22) * 2.2) * 0.08;
          let lit = 0.78 - v * 0.54 + grain;
          if (v < 0.22) lit += 0.16;
          if (v > 0.78 && x < 76) lit -= 0.20;
          px(x, y + dy, pick(WOOD, lit, x, y, 0.4));
        }
      }
      // Smooth sculpted wooden fillet curve blending L-handle naturally into vertical shaft
      for (let fy = 0; fy < 12; fy++) {
        const fw = Math.round(12 - fy);
        for (let fx = 0; fx < fw; fx++) {
          const x = 78 - fx, y = 46 + fy;
          if (fx * fx + fy * fy <= 130) {
            px(x, y + dy, pick(WOOD, 0.52 - fy * 0.015 + fx * 0.02, x, y, 0.35));
          }
        }
      }
      // Polished pommel end-grain highlight & brass elbow reinforce pin
      for (let dy0 = -4; dy0 <= 4; dy0++) for (let dx0 = -2; dx0 <= 2; dx0++) {
        if (dx0 * dx0 / 5 + dy0 * dy0 / 16 <= 1) px(38 + dx0, 34 + dy + dy0, WOOD[7]);
      }
      for (let dy0 = -2; dy0 <= 2; dy0++) for (let dx0 = -2; dx0 <= 2; dx0++) {
        if (dx0 * dx0 + dy0 * dy0 <= 4.5) px(86 + dx0, 34 + dy + dy0, dx0 + dy0 < 0 ? BRASS[6] : BRASS[2]);
      }
    }, (x, y) => y < 38 + dy ? OUT_M : OUT_D, 1);

    // 3. Gleaming turned conical brass ferrule tip (y: 95..131)!
    part(() => {
      for (let y = 95; y <= 131; y++) {
        const t = (y - 95) / 36;
        const hw = Math.max(0.8, 10.6 * (1 - t));
        for (let x = Math.round(90 - hw); x <= Math.round(90 + hw); x++) {
          const u = (x - 90) / Math.max(0.6, hw);
          let lit = 0.62 - u * 0.44;
          if (u < -0.52) lit += 0.24;
          if (u > 0.58) lit -= 0.24;
          // Raised double turned collar ring at top seam
          if (y === 96 || y === 97) lit += 0.22;
          if (y === 100 || y === 101) lit -= 0.26;
          // Sweeping diagonal metallic mirror sheen band across brass cone
          const d = Math.abs((y - 95) + (x - 84) * 0.85 - sheenPos);
          if (d < 4.5) lit = 0.99;
          else if (d < 8.0) lit = Math.min(0.95, lit + 0.28);
          px(x, y + dy, pick(BRASS, lit, x, y, 0.35));
        }
      }
      // Small brass locking rivet near collar
      px(89, 98 + dy, BRASS[7]); px(91, 98 + dy, BRASS[0]);
    }, OUT_D, 1);

    // 4. Playful flying garden soil crumbs on each tap impact!
    if (tapCrumb >= 0 && tapCrumb <= 4) {
      const c = tapCrumb;
      for (const [ox, oy, col] of [
        [-10 - c * 4, 130 - c * 3, SOIL[3]], [11 + c * 4, 128 - c * 3, SOIL[4]],
        [-15 - c * 2, 133 - (c > 2 ? 2 : 5), SOIL[2]], [16 + c * 2, 133 - (c > 2 ? 2 : 5), SOIL[3]]
      ]) {
        px(90 + ox, oy, col); px(91 + ox, oy + 1, SOIL[1]);
      }
    }

    // 5. Crisp sparkle glints on shiny brass tip
    if (f >= 14 && f <= 22) sparkle(82, 112 + dy, [0, 2, 4, 5, 4, 3, 1, 0, 0][f - 14]);
    if (f >= 34 && f <= 42) sparkle(95, 121 + dy, [0, 2, 3, 4, 3, 2, 1, 0, 0][f - 34]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garden_dibber_wooden_hi;
},
function(){
const treasure_clue_map_play_hi = (() => {
  // 赤いバツ印の宝探し地図遊び 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#301d13");
  const OUT_M = rgb("#5e3922");
  const PAP = R("#59351a", "#7d4d27", "#a36b3a", "#c48b52", "#dcb076", "#edd09c", "#f7e5be", "#fff5dc");
  const SEA = R("#2d5c69", "#427d8a", "#5fa0ab", "#84c2c9", "#b0dfe0");
  const HILL = R("#613c21", "#855630", "#ab7646", "#cca06b");
  const TREE = R("#1f4524", "#316934", "#4b8c42", "#75b557");
  const TRAIL_D = rgb("#4a291a");
  const TRAIL_G = rgb("#ffcf3d");
  const TRAIL_H = rgb("#fff8ba");
  const RED = R("#590e1a", "#8f1829", "#cc2436", "#f24452", "#ff878f", "#ffd4d6");
  const GOLD = rgb("#ffe04a");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function fillPoly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.03;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, c);
    }
  }
  function part(fn, edgeFn = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(x, y, r, col = GOLD) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? col : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function buildStaticMap() {
    main.fill(0);

    // 1. Curled parchment backing scroll cylinder edges (left & right rolls!)
    part(() => {
      for (let y = 34; y <= 130; y++) {
        for (let x = 20; x <= 140; x++) {
          px(x, y, pick(PAP, 0.25 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.35));
        }
      }
      // Left curled cylinder roll
      for (let y = 40; y <= 131; y++) {
        for (let x = 16; x <= 26; x++) {
          const u = (x - 16) / 10;
          px(x, y, pick(PAP, 0.16 + Math.sin(u * Math.PI) * 0.58, x, y, 0.35));
        }
      }
      // Right curled cylinder roll
      for (let y = 26; y <= 114; y++) {
        for (let x = 132; x <= 147; x++) {
          const u = (x - 132) / 15;
          if ((y < 29 || y > 111) && u > 0.65) continue;
          px(x, y, pick(PAP, 0.24 + Math.sin(u * Math.PI) * 0.64, x, y, 0.35));
        }
      }
    }, OUT_D, 1);

    // 2. Main aged vellum treasure map sheet with painted coastal island!
    part(() => {
      for (let y = 31; y <= 125; y++) {
        const wL = Math.round(Math.sin(y * 0.065) * 2.8);
        const wR = Math.round(Math.cos(y * 0.058) * 2.4);
        for (let x = 24 + wL; x <= 134 + wR; x++) {
          const u = (x - 79) / 55, v = (y - 78) / 47;
          const fib = noise(x * 0.18, y * 0.22);
          const islandR = u * u * 1.04 + v * v * 1.12 + Math.sin(x * 0.11) * 0.11 + Math.cos(y * 0.12) * 0.10;
          let col;
          if (islandR > 1.04 && (x < 45 || x > 108 || y < 52 || y > 104)) {
            // Soft painted watercolor coastal cove sea
            let sLit = islandR < 1.16 ? 0.85 : 0.45 + (fib - 0.5) * 0.2;
            if (islandR < 1.11 && ((x + y) & 2) === 0) sLit -= 0.28;
            col = pick(SEA, sLit, x, y, 0.42);
          } else {
            // Aged tanned parchment paper with soft crease folds & deckle edges
            let pLit = 0.72 + (fib - 0.5) * 0.22;
            if (islandR > 0.88) pLit -= 0.14;
            if (x < 30 + wL || x > 128 + wR || y > 118 || y < 37) pLit -= 0.18;
            if (Math.abs(x - 78) < 2) pLit -= 0.08; // faint vertical map fold!
            if (y === 33 && x > 32 && x < 126) pLit += 0.18;
            if (hash2(x, y) > 0.96) pLit -= 0.14;
            col = pick(PAP, pLit, x, y, 0.45);
          }
          px(x, y, col);
        }
      }

      // Cute miniature rose-of-winds compass star in upper-left cove
      const rx = 50, ry = 53;
      seg(rx, ry - 9, rx, ry + 9, TRAIL_D, 1);
      seg(rx - 9, ry, rx + 9, ry, TRAIL_D, 1);
      fillPoly([[rx, ry - 8], [rx - 2, ry], [rx + 2, ry]], (x) => x < rx ? RED[3] : RED[1]);
      fillPoly([[rx, ry + 8], [rx - 2, ry], [rx + 2, ry]], (x) => x < rx ? PAP[6] : TRAIL_D);
      fillPoly([[rx - 8, ry], [rx, ry - 2], [rx, ry + 2]], PAP[6]);
      fillPoly([[rx + 8, ry], [rx, ry - 2], [rx, ry + 2]], TRAIL_D);

      // Painted miniature mountain peaks with cross-hatch shading
      const drawPeak = (mx, my, w, h) => {
        fillPoly([[mx - w, my], [mx, my - h], [mx + w, my]], (x, y) => {
          const hatch = ((x - y) % 4 === 0 && x > mx) ? -0.18 : 0;
          return pick(HILL, (x < mx ? 0.78 : 0.34) + hatch, x, y, 0.35);
        });
        seg(mx - w, my, mx, my - h, TRAIL_D, 1);
        seg(mx, my - h, mx + w, my, TRAIL_D, 1);
      };
      drawPeak(79, 59, 12, 16);
      drawPeak(94, 61, 10, 12);

      // Mini palm / pine trees dotting island
      for (const [tx, ty] of [[57, 79], [91, 92], [107, 86], [66, 62]]) {
        seg(tx, ty + 3, tx, ty + 7, TRAIL_D, 2);
        fillPoly([[tx - 4, ty + 3], [tx, ty - 4], [tx + 4, ty + 3]], (x, y) => pick(TREE, x < tx ? 0.8 : 0.35, x, y, 0.35));
        fillPoly([[tx - 3, ty], [tx, ty - 6], [tx + 3, ty]], (x) => x < tx ? TREE[3] : TREE[1]);
      }

      // Curled diagonal bottom-right parchment peel flap!
      fillPoly([[119, 125], [137, 109], [135, 125]], (x, y) => pick(PAP, 0.22 - (y - 109) * 0.006, x, y, 0.3));
      fillPoly([[119, 125], [137, 109], [120, 109]], (x, y) => pick(PAP, 0.84 - ((x - 119) + (y - 109)) * 0.012, x, y, 0.3));

      // Bold inked start marker circle lower-left!
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5 && d > 2.2) px(34 + dx, 106 + dy, TRAIL_D);
        else if (d <= 2.2) px(34 + dx, 106 + dy, PAP[7]);
      }
    }, (x, y) => y < 40 ? OUT_M : OUT_D, 1);

    baseBuf.set(main);
  }

  buildStaticMap();

  // Curved dashed clue trail leading from lower-left start circle to bouncy red X!
  const trail = [
    [42, 103], [51, 99], [61, 99], [70, 92], [77, 81], [86, 75], [97, 72], [105, 65]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(baseBuf);
    cur = main;

    // Gentle drifting white wave crests in cove corners
    const sd = Math.round(Math.sin(a) * 2.2);
    for (const [wx, wy] of [[34 + sd, 41], [116 - sd, 111]]) {
      seg(wx, wy, wx + 3, wy - 2, WHT, 1);
      seg(wx + 3, wy - 2, wx + 6, wy, WHT, 1);
    }

    // Sequentially illuminating golden dashed clue trail!
    const pulseFloat = ((f + 1) % 48) / 2.2;
    const activeIdx = Math.floor(pulseFloat) % (trail.length + 5);
    for (let i = 0; i < trail.length; i++) {
      const [dx, dy] = trail[i];
      const bright = (activeIdx === i);
      const lit = (activeIdx === i || activeIdx === i + 1);
      const c = bright ? TRAIL_H : (lit ? TRAIL_G : TRAIL_D);
      for (let py = 0; py < 5; py++) for (let px0 = 0; px0 < 5; px0++) {
        if ((px0 === 0 || px0 === 4) && (py === 0 || py === 4)) continue;
        main[(dy + py) * N + (dx + px0)] = c;
      }
      if (bright) {
        main[(dy - 1) * N + dx + 2] = GOLD; main[(dy + 5) * N + dx + 2] = GOLD;
        main[(dy + 2) * N + dx - 1] = GOLD; main[(dy + 2) * N + dx + 5] = GOLD;
      }
    }

    // Exciting bouncy glossy red X treasure mark!
    let xBounce = 0, xSquash = 0;
    if (f >= 16 && f <= 27) {
      xBounce = [0, -4, -9, -10, -5, 0, 2, 0, -2, -1, 0, 0][f - 16];
      xSquash = [0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0][f - 16];
    } else if (f >= 38 && f <= 45) {
      xBounce = [0, -3, -5, -4, -2, 0, 0, 0][f - 38];
    }

    const xc = 116, yc = 53 + xBounce;
    part(() => {
      const r = 12 + xSquash, h = 12 - xSquash;
      for (let i = -r; i <= r; i++) {
        const yOff = i * h / r;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy > 10) continue;
          const litA = 0.65 - (dx + dy) * 0.08 - (i / r) * 0.14;
          px(xc + i + dx, yc + yOff + dy, pick(RED, litA, xc + i + dx, yc + yOff + dy, 0.3));
          px(xc + i + dx, yc - yOff + dy, pick(RED, litA, xc + i + dx, yc - yOff + dy, 0.3));
        }
      }
      // Glossy specular top strokes on arms
      seg(xc - r + 2, yc - h + 1, xc - 2, yc - 2, RED[5], 2);
      seg(xc + 2, yc - 2, xc + r - 2, yc - h + 1, RED[5], 1);
    }, OUT_D, 1);

    // Sparkling golden star bursts when X bounces!
    if (f >= 17 && f <= 26) {
      const s = [2, 4, 6, 7, 5, 4, 3, 2, 1, 0][f - 17];
      sparkle(135, 34, s);
      sparkle(96, 33, Math.max(0, s - 2));
    } else if (f >= 39 && f <= 44) {
      sparkle(133, 39, [2, 4, 4, 3, 2, 0][f - 39]);
    }
    if (f % 16 < 6) {
      main[69 * N + 132] = GOLD; main[69 * N + 133] = WHT;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return treasure_clue_map_play_hi;
},
function(){
const key_lime_pie_slice_hi = (() => {
  // 爽やかな緑のキーライムパイ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#302116");
  const OUT_G = rgb("#214221");
  const OUT_W = rgb("#697894");
  const CRUST = R("#40210e", "#633517", "#874c22", "#ad672e", "#cf8742", "#e6aa5e", "#f5cb84", "#ffe8b3");
  const LIME = R("#3e6b22", "#5d912f", "#80b83e", "#a5d955", "#c8ed77", "#e3f79e", "#f4ffc7", "#ffffff");
  const CREAM = R("#7a8eab", "#9eb0c9", "#c2cfe0", "#dfe8f2", "#f2f6fc", "#ffffff");
  const RIND = R("#174724", "#276e30", "#429e3b", "#72cc4b", "#b2eb65");
  const PULP = R("#9ed154", "#c6eb7a", "#e4f7a8");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function fillPoly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.03;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edgeFn = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(x, y, r) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? LIME[5] : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function crumbShade(x, y, lit) {
    const h = hash2(x, y);
    const coarse = hash2(Math.floor(x / 2), Math.floor(y / 2));
    const v = lit + (h - 0.5) * 0.28 + (coarse - 0.5) * 0.16;
    return pick(CRUST, v, x, y, 0.48);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.fill(0);
    cur = main;

    const sheenX = (f / 48) * 155 - 24;
    const zestSway = Math.sin(a) * 2.8;

    // Tiny stray crispy graham cracker crumbs scattered below wedge
    for (const [cx, cy, r] of [[28, 128, 2.0], [36, 132, 1.4], [52, 133, 2.2], [108, 130, 1.8], [116, 132, 1.2]]) {
      oval(cx, cy, r, r * 0.75, (x, y) => crumbShade(x, y, 0.62));
    }

    // 1. Back fluted graham-cracker crust rim wall (curved right edge!)
    part(() => {
      fillPoly([[110, 49], [135, 58], [146, 102], [129, 122], [118, 112]], (x, y) => {
        const flute = Math.sin(y * 0.65) * 0.14;
        const lit = 0.52 - (x - 110) * 0.012 - (y > 106 ? 0.22 : 0) + flute;
        return crumbShade(x, y, lit);
      });
      fillPoly([[108, 46], [136, 56], [133, 64], [106, 54]], (x, y) => crumbShade(x, y, 0.76 - (x - 106) * 0.008));
    }, OUT_D, 1);

    // 2. Main pie wedge: crunchy bottom cookie crust + velvety lime custard filling!
    part(() => {
      // Bottom crunchy graham cookie crust base
      fillPoly([[20, 102], [129, 123], [144, 104], [144, 115], [126, 133], [20, 113]], (x, y) => {
        const t = (y - 102) / 31;
        let lit = 0.64 - t * 0.36 - (x > 128 ? 0.22 : 0);
        if (y < 110 && x < 120) lit += 0.14;
        return crumbShade(x, y, lit);
      });

      // Smooth front cut face of velvety key lime custard filling
      fillPoly([[20, 88], [129, 93], [129, 123], [20, 102]], (x, y) => {
        const t = (x - 20) / 109;
        const yTop = 88 + t * 5;
        const depth = y - yTop;
        let lit = 0.60 - (depth / 28) * 0.34 - (x > 114 ? 0.18 : 0);
        if (depth < 3.5) lit += 0.22;
        const sd = Math.abs((x - 20) + (y - 88) * 0.72 - sheenX);
        if (sd < 5.5) lit = 0.96;
        else if (sd < 11) lit = Math.min(0.92, lit + 0.24);
        return pick(LIME, lit, x, y, 0.42);
      });

      // Lush glossy top surface of key lime custard wedge
      fillPoly([[20, 88], [111, 49], [131, 58], [129, 93]], (x, y) => {
        const tex = (hash2(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 0.06;
        let lit = 0.64 - (x > 114 ? 0.18 : 0) + (y < 70 && x < 98 ? 0.12 : 0) + ((y - 49) / 44) * 0.06 + tex;
        const sd = Math.abs((x - 22) + (y - 52) * 0.65 - sheenX);
        if (sd < 6.5) lit = 0.96;
        else if (sd < 12.5) lit = Math.min(0.90, lit + 0.20);
        return pick(LIME, lit, x, y, 0.44);
      });

      // Crisp bright bevel edge highlight running along wedge ridge
      for (let x = 22; x <= 127; x++) {
        const y = Math.round(88 + ((x - 20) / 109) * 5);
        main[y * N + x] = LIME[7];
        main[(y + 1) * N + x] = LIME[5];
      }
    }, OUT_D, 1);

    // 3. Fresh translucent lime slice wedge tucked into cream (sways gently!)
    const lx = 104 + Math.round(zestSway * 0.55);
    const ly = 51 + Math.round(Math.sin(a * 2) * 1.1);
    part(() => {
      oval(lx, ly, 18.2, 15.0, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.80) return pick(RIND, 0.62 - v * 0.35 - u * 0.22, x, y, 0.35);
        if (d > 0.66) return WHT; // crisp white citrus pith ring
        const segAng = Math.atan2(v, u);
        if (Math.abs(Math.sin(segAng * 4)) < 0.13 && d > 0.14) return WHT;
        // Translucent juicy citrus pulp sacs!
        const sac = hash2(Math.floor(x / 1), Math.floor(y / 1)) * 0.12;
        return pick(PULP, 0.65 - u * 0.22 - v * 0.28 + sac, x, y, 0.35);
      });
    }, OUT_G, 1);

    // 4. Sculpted swirled star-tip white whipped cream rosette!
    part(() => {
      oval(91, 68, 21.0, 12.8, (x, y, u, v) => {
        const ridge = Math.sin(Math.atan2(v, u) * 7) * 0.22;
        const lit = 0.72 - u * 0.24 - v * 0.38 + ridge;
        return pick(CREAM, lit, x, y, 0.38);
      });
      oval(91, 58, 14.8, 10.2, (x, y, u, v) => {
        const ridge = Math.sin(Math.atan2(v, u) * 6 + 0.5) * 0.18;
        return pick(CREAM, 0.78 - u * 0.22 - v * 0.38 + ridge, x, y, 0.38);
      });
      oval(89 + Math.round(zestSway * 0.35), 48, 7.6, 6.8, (x, y, u, v) => {
        return pick(CREAM, 0.85 - u * 0.28 - v * 0.36, x, y, 0.32);
      });
      px(87, 45, WHT); px(88, 45, WHT);
    }, OUT_W, 1);

    // 5. Delicate swaying grated green lime zest curls scattered across top!
    const curls = [
      [52, 81, 1.0], [69, 83, 0.8], [41, 86, 0.6], [81, 76, 1.0]
    ];
    for (const [bx, by, m] of curls) {
      const z = zestSway * m;
      for (let k = 0; k < 11; k++) {
        const t = k / 10;
        const x = bx + k * 0.95 + Math.sin(t * Math.PI) * z;
        const y = by - Math.sin(t * Math.PI) * 3.8;
        px(x, y, k < 4 ? RIND[3] : k < 8 ? RIND[4] : RIND[2]);
        px(x, y + 1, RIND[1]);
      }
    }

    // 6. Cool refreshing glossy sparkle glints
    if (f >= 10 && f <= 18) sparkle(51, 79, [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 10]);
    if (f >= 28 && f <= 36) sparkle(93, 44, [0, 2, 3, 4, 3, 2, 1, 0, 0][f - 28]);
    if (f >= 40 && f <= 46) sparkle(35, 95, [0, 2, 3, 2, 1, 0, 0][f - 40]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return key_lime_pie_slice_hi;
},
function(){
const park_exercise_twister_hi = (() => {
  // 公園の健康ひねり運動ボード 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#1b2133");
  const OUT_Y = rgb("#472e0b");
  const OUT_B = rgb("#0e1f4a");
  const YEL = R("#593409", "#87520d", "#b57613", "#db991d", "#f5be2a", "#ffd74d", "#ffeb8a", "#fff9c9");
  const BLU = R("#0b1c4a", "#122e73", "#1d469e", "#2b64cc", "#4184ed", "#6ca9f7", "#a6d2ff", "#e0f2ff");
  const MET = R("#2d3645", "#475469", "#65748c", "#8999b0", "#b3c0d4", "#d9e3f0", "#f5f9ff");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function segThick(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, fn);
    }
  }
  function part(fn, edgeFn = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildStaticStation() {
    main.fill(0);
    const cx = 82;

    // 1. Heavy bolted steel ground flange & column socket
    part(() => {
      oval(cx, 141, 33.5, 10.6, (x, y, u, v, d) => {
        if (d > 0.85 && v > 0) return MET[1];
        const grain = (hash2(x, y) - 0.5) * 0.05;
        return pick(MET, 0.72 - u * 0.25 - v * 0.36 + grain, x, y, 0.35);
      });
      // 4 hexagonal steel anchor bolts & washers
      for (const [bx, by] of [[cx - 22, 141], [cx + 22, 141], [cx - 10, 146], [cx + 10, 146]]) {
        oval(bx, by, 3.2, 1.8, (x, y, u, v) => u + v < 0 ? MET[6] : MET[1]);
      }
      // Yellow flanged socket collar
      oval(cx, 130, 15.2, 7.2, (x, y, u, v) => pick(YEL, 0.65 - u * 0.38 - v * 0.22, x, y, 0.35));
    }, OUT_D, 1);

    // 2. Powder-coated sunny yellow cylindrical central steel post
    part(() => {
      for (let y = 30; y <= 128; y++) {
        for (let x = cx - 10; x <= cx + 10; x++) {
          const u = (x - cx) / 10;
          let lit = 0.62 - u * 0.44;
          if (u < -0.45 && u > -0.78) lit += 0.22; // crisp enamel specular tube highlight
          if (y > 96 && y < 105) lit -= 0.16; // soft turntable shadow AO
          px(x, y, pick(YEL, lit, x, y, 0.38));
        }
      }
      // Rounded cobalt-blue protective dome cap on top of post!
      oval(cx, 28, 12.6, 8.2, (x, y, u, v) => pick(BLU, 0.72 - u * 0.32 - v * 0.46, x, y, 0.35));
      oval(cx - 4, 24, 3.2, 1.6, BLU[7]);

      // Small instruction diagram plate sticker mounted on upper column
      rect(cx - 7, 50, 14, 15, (x, y, i, j) => (i === 0 || j === 0 || i === 13 || j === 14) ? MET[2] : WHT);
      rect(cx - 5, 52, 10, 3, BLU[3]);
      rect(cx - 5, 57, 10, 2, YEL[4]);
      rect(cx - 5, 61, 8, 2, BLU[2]);
    }, (x, y) => y < 38 ? OUT_B : OUT_Y, 1);

    // 3. Twin curved ergonomic steel handrails with ribbed blue rubber grips!
    for (const side of [-1, 1]) {
      part(() => {
        // Horizontal upper arm bar extending out from column
        segThick(cx + side * 9, 39, cx + side * 34, 39, 5.4, (x, y, u, v) => pick(YEL, 0.68 - v * 0.56 - (side > 0 ? 0.08 : 0), x, y, 0.35));
        // Angled lower brace strut returning into column
        segThick(cx + side * 34, 59, cx + side * 10, 66, 4.6, (x, y, u, v) => pick(YEL, 0.60 - v * 0.52, x, y, 0.35));
        // Thick cobalt-blue ribbed rubber grip vertical sleeve on outer curve!
        segThick(cx + side * 36, 39, cx + side * 36, 61, 6.2, (x, y, u) => {
          const rib = Math.sin(y * 1.15) * 0.14;
          return pick(BLU, 0.62 - u * 0.44 + rib, x, y, 0.35);
        });
        px(cx + side * 36 - 2, 39, WHT);
        // Steel weld clamp collar against central post
        rect(cx + side * 10 - 2, 33, 5, 11, (x, y, i) => pick(MET, 0.78 - i * 0.14, x, y, 0.3));
      }, OUT_D, 1);
    }

    // 4. Lower yellow pivot arm & steel swivel bearing collar under turntable
    part(() => {
      rect(cx - 7, 102, 14, 24, (x, y, i) => pick(YEL, 0.68 - (i / 14) * 0.52, x, y, 0.35));
      oval(cx, 116, 19.5, 8.8, (x, y, u, v) => pick(MET, 0.55 - u * 0.25 - v * 0.35, x, y, 0.35));
    }, OUT_D, 1);

    baseBuf.set(main);
  }

  buildStaticStation();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(baseBuf);
    cur = main;

    // Smooth continuous left-right waist-twist oscillation (±48°!)
    const spin = Math.sin(a) * 0.85;
    const cx = 82, dy = 106;
    const rx = 44.0, ry = 18.2;

    // Rotating thick cobalt-blue turntable stepping disc!
    part(() => {
      // Thick beveled disc vertical skirt wall (10px tall)
      for (let t = 10; t >= 0; t--) {
        oval(cx, dy + t, rx, ry, (x, y, u) => {
          const lit = (t >= 7 ? 0.16 : 0.36) - u * 0.28 + (t === 0 ? 0.22 : 0);
          return pick(BLU, lit, x, y, 0.35);
        });
      }
      // Rotating radial tick notches around outer front skirt bevel
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + spin;
        if (Math.sin(ang) > 0.05) {
          const nx = Math.round(cx + Math.cos(ang) * (rx - 1.2));
          const ny = Math.round(dy + 4 + Math.sin(ang) * ry);
          const isMaj = (i % 4 === 0);
          for (let j = 0; j < 4; j++) {
            px(nx, ny + j, isMaj ? (j < 2 ? YEL[6] : YEL[3]) : (j < 2 ? BLU[6] : BLU[4]));
          }
        }
      }

      // Glossy top disc face with brushed concentric shine & central yellow pivot hub!
      oval(cx, dy, rx, ry, (x, y, u, v, d) => {
        if (d > 0.82) return u + v < 0 ? BLU[6] : BLU[2];
        if (d < 0.055) return pick(YEL, 0.78 - u * 1.4 - v * 1.4, x, y, 0.3);
        if (d < 0.078) return YEL[0];
        const ring = Math.sin(Math.sqrt(d) * 18) * 0.05;
        return pick(BLU, 0.56 - u * 0.25 - v * 0.28 + ring, x, y, 0.38);
      });
      px(cx - 2, dy - 2, WHT); px(cx - 1, dy - 2, WHT);

      // Pair of crisp anti-slip YELLOW footprint tread pads rotating smoothly in 3/4 ellipse!
      const cosS = Math.cos(spin), sinS = Math.sin(spin);
      for (const side of [-1, 1]) {
        // Forefoot/ball pad
        for (let ly = -10.5; ly <= 0.2; ly += 0.65) {
          for (let lx = -5.0; lx <= 5.0; lx += 0.65) {
            const u = lx / 4.8, v = (ly + 5.15) / 5.35;
            if (u * u + v * v > 1.0) continue;
            const wx = (side * 20.0 + lx) * cosS - ly * sinS;
            const wy = (side * 20.0 + lx) * sinS + ly * cosS;
            const grip = ((Math.round(lx) + Math.round(ly)) & 2) === 0 ? 0.1 : -0.06;
            px(cx + wx, dy + wy * (ry / rx), pick(YEL, 0.76 - (ly / 12) * 0.22 + grip, cx + wx, dy + wy, 0.3));
          }
        }
        // Distinct oval heel pad separated by cobalt arch gap
        for (let ly = 3.8; ly <= 10.6; ly += 0.65) {
          for (let lx = -3.8; lx <= 3.8; lx += 0.65) {
            const u = lx / 3.6, v = (ly - 7.2) / 3.4;
            if (u * u + v * v > 1.0) continue;
            const wx = (side * 20.0 + lx) * cosS - ly * sinS;
            const wy = (side * 20.0 + lx) * sinS + ly * cosS;
            const grip = ((Math.round(lx) + Math.round(ly)) & 2) === 0 ? 0.08 : -0.08;
            px(cx + wx, dy + wy * (ry / rx), pick(YEL, 0.66 - (ly / 14) * 0.22 + grip, cx + wx, dy + wy, 0.3));
          }
        }
      }

      // Rotating crisp curved direction arrow ticks flanking outer rim!
      for (let k = -4; k <= 4; k++) {
        const a1 = spin + k * 0.085;
        px(cx + Math.cos(a1) * 34.5, dy + Math.sin(a1) * 14.0, WHT);
        const a2 = spin + Math.PI + k * 0.085;
        px(cx + Math.cos(a2) * 34.5, dy + Math.sin(a2) * 14.0, BLU[6]);
      }
    }, OUT_B, 1);

    // Subtle floating sky-blue curved twist motion indicator ticks flanking disc!
    const dir = Math.cos(a) >= 0 ? 1 : -1;
    const tShift = Math.round(Math.sin(a * 2) * 3.2);
    if (dir > 0) {
      px(cx + 50, dy + 2 + tShift, BLU[5]); px(cx + 52, dy - 1 + tShift, WHT); px(cx + 51, dy - 4 + tShift, BLU[6]);
    } else {
      px(cx - 50, dy + 2 - tShift, BLU[5]); px(cx - 52, dy - 1 - tShift, WHT); px(cx - 51, dy - 4 - tShift, BLU[6]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_exercise_twister_hi;
}
]);
