window.pixelBatch("8911-hi",[
function(){
const gui_boss_skull_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const AURA = makeRamp(["#220b3d", "#3c1366", "#5e1e94", "#8a2fc2", "#bb4ee6", "#e68fff"]);
  const BONE = makeRamp(["#594f6e", "#827896", "#ada5bf", "#d1cce0", "#ece8f2", "#fffdf7"]);
  const HORN = makeRamp(["#302636", "#544559", "#7f6c7d", "#b09da3", "#dbcbca"]);
  const GOLD = makeRamp(["#59280b", "#8a4211", "#ba6517", "#e39124", "#f8c042", "#ffe588", "#fff9cc"]);
  const RUBY = makeRamp(["#4f081e", "#9c1230", "#e32945", "#ff7084"]);
  const EYE = makeRamp(["#420312", "#8a0c20", "#d91c2f", "#ff4747", "#ff9e78", "#fff2db"]);
  const OUT_V = rgb("#170829");
  const OUT_B = rgb("#241b30");
  const CAVITY = rgb("#191024");

  // Pre-build static skull, curved horns, and spiked gold crown into a clean buffer (cy offset applied at composite)
  const skBuf = new Uint32Array(N * N);
  const skOcc = new Uint8Array(N * N);
  const eyeMask = new Uint8Array(N * N);

  function putS(x, y, c) {
    if (x < 6 || x >= N - 6 || y < 6 || y >= N - 6) return;
    const i = y * N + x;
    skOcc[i] = 1;
    skBuf[i] = c;
  }

  // 1) Twin sleek curving demon horns tapering cleanly to sharp tips behind the crown
  for (let side of [-1, 1]) {
    for (let t = 0; t <= 1.0; t += 0.008) {
      const bx = 82 + side * (22 + t * 25 + Math.sin(t * 2.2) * 3.5);
      const by = 52 - Math.pow(t, 0.78) * 33 + t * t * 3;
      const r = 8.6 * (1 - Math.pow(t, 0.85) * 0.88) + 0.9;
      const rI = Math.ceil(r);
      for (let dy = -rI; dy <= rI; dy++) {
        for (let dx = -rI; dx <= rI; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const x = Math.round(bx + dx), y = Math.round(by + dy);
          const ridge = Math.sin(t * 32) * 0.13;
          const l = clamp(0.54 - (side * dx / (r + 1)) * 0.34 - (dy / (r + 1)) * 0.24 + ridge + t * 0.18, 0.06, 0.96);
          putS(x, y, pick(HORN, l, x, y, 0.35));
        }
      }
    }
  }

  // 2) Ivory boss skull cranium, cheekbones & menacing rounded upper jaw teeth
  for (let y = 44; y <= 132; y++) {
    for (let x = 44; x <= 120; x++) {
      const dx = (x - 82) / 33.0;
      const dy = (y - 78) / 30.0;
      const inCranium = dx * dx + dy * dy <= 1.0 && y <= 103;
      const cheek = Math.hypot((Math.abs(x - 82) - 20.5) / 13.5, (y - 97) / 11) <= 1.0;
      // Sleeker tapered jaw teeth row (5 rounded teeth)
      const jawW = 19.5 - Math.max(0, y - 107) * 0.42;
      const inJaw = y >= 99 && y <= 122 && Math.abs(x - 82) <= jawW;
      if (!inCranium && !cheek && !inJaw) continue;
      if (y >= 103 && y <= 111 && Math.abs(x - 82) > 21) continue;

      const grit = (hash(x, y) - 0.5) * 0.05;
      const nz = Math.sqrt(clamp(1 - dx * dx * 0.72 - Math.min(1, dy * dy) * 0.52, 0.05, 1));
      let l = 0.34 + 0.62 * nz - dx * 0.22 - clamp(dy, -1, 1) * 0.18 + grit;
      if (y >= 72 && y <= 78 && Math.abs(x - 82) < 26) l += 0.16;
      if (y > 103) l -= (y - 103) / 26 * 0.28;
      if (Math.abs(x - 82) > 24 && y > 82) l -= 0.16;
      if (y >= 54 && y <= 69 && Math.abs((x - 63) - (y - 54) * 0.45 + Math.sin(y * 0.8) * 1.1) < 0.85) l = 0.12;
      // 5 menacing rounded clenched teeth with shadowed gums
      if (y >= 110 && y <= 122 && Math.abs(x - 82) <= 17.5) {
        const tx = (x - 64.5) / 7.0; // 0..5
        const tf = tx - Math.floor(tx);
        const edgeGap = tf < 0.13 || tf > 0.87;
        const roundCut = y >= 119 && (tf < 0.24 || tf > 0.76);
        if (edgeGap || roundCut || y >= 122) {
          l = 0.07;
        } else {
          l = 0.84 - Math.abs(tf - 0.5) * 0.52 - (y - 110) / 16 * 0.28;
          if (y <= 111) l -= 0.32;
        }
      }
      putS(x, y, pick(BONE, l, x, y, 0.4));
    }
  }

  // Dark hollow eye sockets (angrily angled inward boss glare)
  for (let side of [-1, 1]) {
    for (let y = 74; y <= 104; y++) {
      for (let x = 48; x <= 116; x++) {
        const ex = x - (82 + side * 15.5);
        const ey = y - 89;
        // Rotate inward slightly for fierce scowl
        const a = side * 0.28;
        const rx = ex * Math.cos(a) - ey * Math.sin(a);
        const ry = ex * Math.sin(a) + ey * Math.cos(a);
        const d = Math.hypot(rx / 10.2, ry / 10.8);
        if (d <= 1.0 && ey > -9.2) {
          const i = y * N + x;
          skBuf[i] = CAVITY;
          eyeMask[i] = 1;
        } else if (d <= 1.18 && ey > -10.5 && skOcc[y * N + x]) {
          skBuf[y * N + x] = pick(BONE, 0.22, x, y, 0.3);
        }
      }
    }
  }

  // Inverted-heart nasal cavity
  for (let y = 96; y <= 110; y++) {
    for (let x = 75; x <= 89; x++) {
      const t = (y - 96) / 14;
      const hw = t < 0.7 ? 1.5 + t * 5.8 : (1 - t) * 14.0;
      const sep = y > 105 && Math.abs(x - 82) < 1.1;
      if (Math.abs(x - 82) <= hw && !sep) {
        skBuf[y * N + x] = CAVITY;
      }
    }
  }

  // 3) Ornate spiked golden crown perched across upper brow (y: 26..61)
  for (let y = 26; y <= 61; y++) {
    for (let x = 52; x <= 112; x++) {
      const u = (x - 82) / 28; // -1..1
      if (Math.abs(u) > 1.05) continue;
      // 3 dramatic jagged crown spikes
      let peakY = 47;
      const centerSp = Math.max(0, 1 - Math.abs(u) * 3.1) * 20;
      const sideSp = Math.max(0, 1 - Math.abs(Math.abs(u) - 0.85) * 3.8) * 16;
      peakY = 47 - Math.max(centerSp, sideSp);
      // Curved brow band following skull arc
      const bandBot = 59 - (1 - u * u) * 3.5;
      if (y < peakY || y > bandBot) continue;
      const gr = (hash(x, y) - 0.5) * 0.04;
      let l = 0.62 - u * 0.26 - (y - peakY) / 34 * 0.16 + gr;
      if (y < peakY + 2.5) l += 0.20;
      if (y > bandBot - 3.5 && y < bandBot - 2.0) l -= 0.26;
      if (y >= bandBot - 2.0) l += 0.12;
      putS(x, y, pick(GOLD, l, x, y, 0.38));
    }
  }
  // Crown jewels (central ruby & flanking gems)
  for (const [jx, jy, jr] of [[82, 50, 4.0], [66, 52, 2.8], [98, 52, 2.8]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > jr) continue;
        const col = d > jr - 0.9 ? GOLD[0] : pick(RUBY, 0.72 - dx * 0.14 - dy * 0.16, jx + dx, jy + dy, 0.25);
        putS(jx + dx, jy + dy, col);
      }
    }
  }

  // Selective colored outline around skull/horns/crown
  const skFinal = new Uint32Array(skBuf);
  for (let y = 14; y <= 140; y++) {
    for (let x = 22; x <= 142; x++) {
      const i = y * N + x;
      if (skOcc[i]) continue;
      if (skOcc[i - 1] || skOcc[i + 1] || skOcc[i - N] || skOcc[i + N]) {
        skFinal[i] = y < 58 ? rgb("#381c0c") : OUT_B;
      }
    }
  }

  // Pre-seed billowing flame lobes around the boss skull
  const auraOcc = new Uint8Array(N * N);
  const auraVal = new Float32Array(N * N);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);
    auraOcc.fill(0);

    // Swirling menacing purple aura flames undulating behind and around the skull
    for (let y = 16; y <= 146; y++) {
      const row = y * N;
      const ny = (y - 84) / 56;
      for (let x = 18; x <= 146; x++) {
        const nx = (x - 82) / 52;
        const ang = Math.atan2(ny, nx);
        const rad = Math.hypot(nx * 1.0, ny * 0.96);
        // Lick upward flame tongues synced with continuous travelling wave
        const w1 = Math.sin(ang * 7 - ph * 2.0 + rad * 3.0) * 0.13;
        const w2 = Math.sin(nx * 6.5 + ph * 1.0 - ny * 4.2) * 0.11;
        const topBoost = y < 78 ? Math.max(0, (78 - y) / 72) * 0.24 : 0;
        const limit = 0.96 + w1 + w2 + topBoost * 0.55;
        if (rad < limit && y <= 143 - Math.abs(nx) * 14) {
          const i = row + x;
          auraOcc[i] = 1;
          const intensity = clamp(1.08 - rad / limit, 0, 1);
          const flicker = Math.sin(y * 0.18 + ph * 2.0 + x * 0.12) * 0.10;
          auraVal[i] = clamp(intensity + flicker, 0, 1);
        }
      }
    }

    // Crisp purple flame edge outline & layered pixel energy fills
    for (let y = 14; y <= 148; y++) {
      const row = y * N;
      for (let x = 16; x <= 148; x++) {
        const i = row + x;
        if (auraOcc[i]) {
          out[i] = pick(AURA, auraVal[i], x, y, 0.45);
        } else if (auraOcc[i - 1] || auraOcc[i + 1] || auraOcc[i - N] || auraOcc[i + N]) {
          out[i] = OUT_V;
        }
      }
    }

    // Subtle floating menacing boss bob
    const bob = Math.round(Math.sin(ph) * 2.5);
    for (let y = 14; y <= 140; y++) {
      const ty = y + bob;
      if (ty < 8 || ty >= N - 8) continue;
      const srcRow = y * N;
      const dstRow = ty * N;
      for (let x = 22; x <= 142; x++) {
        const c = skFinal[srcRow + x];
        if (c) out[dstRow + x] = c;
      }
    }

    // Pulsing eerie glowing crimson eyes inside the dark eye sockets
    const pulse = 0.65 + 0.35 * Math.sin(ph * 2.0);
    for (const ex of [67, 97]) {
      const ey = 90 + bob;
      const rx = 5.5 + pulse * 2.2;
      const ry = 4.2 + pulse * 1.6;
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d <= 1.25 && eyeMask[(ey - bob + dy) * N + ex + dx]) {
            const l = clamp(1.05 - d * 0.85, 0.1, 1.0) * (0.72 + pulse * 0.34);
            out[(ey + dy) * N + ex + dx] = pick(EYE, l, ex + dx, ey + dy, 0.25);
          }
        }
      }
      // Sharp menacing bright horizontal eye glint streak
      for (let dx = -3; dx <= 3; dx++) {
        if (pulse > 0.72 || Math.abs(dx) <= 1) {
          out[ey * N + ex + dx] = mix(EYE[4], EYE[5], pulse);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_boss_skull_hi;
},
function(){
const gui_treasure_radar_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const PARCH = makeRamp(["#8c5f38", "#b38152", "#d4a774", "#eac898", "#f7dfb6", "#fff1d4"]);
  const SCROLL = makeRamp(["#5c3720", "#825230", "#ab7448", "#d4a26c", "#eed09e"]);
  const WOOD = makeRamp(["#2f170c", "#522b18", "#784225", "#a16036"]);
  const SEA = makeRamp(["#2b5d78", "#4886a3", "#70acc2"]);
  const INK = rgb("#4f311c");
  const INK_SOFT = rgb("#7d5434");
  const RED = makeRamp(["#5e0e18", "#9e1824", "#d9292f", "#ff5247", "#ff9e85", "#fff0db"]);
  const OUT = rgb("#331c0d");
  const GOLD_P = rgb("#ffe378");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function put(x, y, c) {
    if (x < 6 || x >= N - 6 || y < 6 || y >= N - 6) return;
    const i = y * N + x;
    occ[i] = 1;
    base[i] = c;
  }

  // 1) Unrolled flat aged parchment sheet (x: 34..130, y: 34..128)
  for (let y = 34; y <= 128; y++) {
    for (let x = 32; x <= 132; x++) {
      // Subtle organic deckled side notches
      const tornL = 34 + Math.sin(y * 0.14) * 2.2 + (y > 68 && y < 78 ? 3.5 : 0);
      const tornR = 130 + Math.sin(y * 0.16 + 2.1) * 2.0 - (y > 96 && y < 104 ? 3.2 : 0);
      if (x < tornL || x > tornR) continue;
      const distEdge = Math.min(x - tornL, tornR - x);
      const grain = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) - 0.5) * 0.05;
      let l = 0.72 + grain - Math.hypot((x - 82) / 72, (y - 80) / 72) * 0.24;
      if (distEdge < 6) l -= (6 - distEdge) * 0.045;
      // Soft shadows under top & above bottom rolled scroll cylinders
      if (y < 46) l -= (46 - y) * 0.042;
      if (y > 118) l -= (y - 118) * 0.032;
      put(x, y, pick(PARCH, l, x, y, 0.45));
    }
  }

  // 2) Cartographic details baked onto the parchment
  // Pale teal-blue coastline water bay in bottom-left with soft sandy rim
  for (let y = 78; y <= 123; y++) {
    for (let x = 35; x <= 90; x++) {
      const bay = 42 + Math.pow(clamp((y - 78) / 45, 0, 1), 0.78) * 34 + Math.sin(y * 0.20) * 5.0;
      if (x < bay && occ[y * N + x]) {
        const dCoast = bay - x;
        if (dCoast < 1.7) put(x, y, mix(PARCH[4], INK_SOFT, 0.45));
        else if (dCoast < 3.4) put(x, y, PARCH[3]);
        else {
          const wave = Math.sin(y * 0.95 + Math.sin(x * 0.22)) > 0.74 ? 0.16 : 0;
          put(x, y, pick(SEA, 0.62 - dCoast * 0.012 + wave, x, y, 0.35));
        }
      }
    }
  }
  // Tiny inked green shrub / palm tuft near trail
  for (const [px, py] of [[60, 88], [92, 82]]) {
    put(px, py, rgb("#4e7036"));
    put(px - 1, py, rgb("#6b9445"));
    put(px + 1, py, rgb("#4e7036"));
    put(px, py - 1, rgb("#7ca84e"));
    put(px, py + 1, INK_SOFT);
  }
  // Ink tiny mountain ridge marks in upper-left & mid-right
  for (const [mx, my, mh] of [[52, 54, 7], [62, 58, 6], [108, 96, 7], [116, 100, 5]]) {
    for (let k = 0; k <= mh; k++) {
      put(mx - k, my + k, INK);
      put(mx + k, my + k, INK_SOFT);
      if (k > 1 && k < mh) put(mx - k + 1, my + k, INK_SOFT);
    }
  }
  // Tiny compass rose in bottom-right corner
  const crx = 112, cry = 111;
  for (let k = -7; k <= 7; k++) {
    put(crx + k, cry, INK_SOFT);
    put(crx, cry + k, INK_SOFT);
  }
  for (let k = -4; k <= 4; k++) {
    put(crx + k, cry + k, INK_SOFT);
    put(crx + k, cry - k, INK_SOFT);
  }
  put(crx, cry - 6, INK);
  put(crx, cry, RED[2]);

  // Subtle folded grid hairline
  for (let y = 42; y <= 122; y += 2) {
    if (occ[y * N + 82]) base[y * N + 82] = mix(base[y * N + 82], INK_SOFT, 0.18);
  }

  // Dashed treasure route path points winding from lower-left shore to upper-right X
  const trail = [
    [52, 109], [60, 105], [68, 98], [72, 89], [68, 79],
    [66, 70], [74, 65], [84, 63], [92, 61], [99, 59]
  ];
  function drawTrailDot(cx, cy, col, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dy) <= r + 0.25 && occ[(cy + dy) * N + cx + dx]) {
          base[(cy + dy) * N + cx + dx] = col;
        }
      }
    }
  }
  for (let k = 0; k < trail.length - 1; k++) {
    drawTrailDot(trail[k][0], trail[k][1], INK, 1);
  }

  // 3) Rolled parchment scroll cylinders (top y: 20..39, bottom y: 121..142) + wooden rod knobs
  function drawRoll(yMid) {
    const ry = 10.5;
    for (let y = Math.floor(yMid - ry); y <= Math.ceil(yMid + ry); y++) {
      const ny = (y - yMid) / ry;
      if (Math.abs(ny) > 1.0) continue;
      // Walnut endcaps peeking left & right
      for (let x = 18; x <= 26; x++) {
        const capH = 4.2 + (x > 22 ? 2.0 : 0);
        if (Math.abs(y - yMid) <= capH) put(x, y, pick(WOOD, 0.62 - (y - yMid) * 0.08, x, y, 0.3));
      }
      for (let x = 138; x <= 146; x++) {
        const capH = 4.2 + (x < 142 ? 2.0 : 0);
        if (Math.abs(y - yMid) <= capH) put(x, y, pick(WOOD, 0.56 - (y - yMid) * 0.08, x, y, 0.3));
      }
      // Rolled parchment cylinder body
      for (let x = 25; x <= 139; x++) {
        const nz = Math.sqrt(clamp(1 - ny * ny, 0, 1));
        const endSpiral = x < 31 || x > 133;
        let l = 0.22 + 0.72 * clamp(-0.55 * ny + 0.78 * nz, 0, 1) + (hash(x, y) - 0.5) * 0.04;
        if (x > 110) l -= (x - 110) / 36 * 0.16;
        if (endSpiral) {
          const sx = x < 31 ? x - 28 : 136 - x;
          const sr = Math.hypot(sx * 1.4, ny * 5.0);
          l = Math.sin(sr * 1.6) > 0.3 ? 0.22 : 0.62;
        }
        put(x, y, pick(SCROLL, l, x, y, 0.4));
      }
    }
  }
  drawRoll(29);
  drawRoll(133);

  // Selective warm umber outline around whole treasure map
  const finalBase = new Uint32Array(base);
  for (let y = 14; y <= 150; y++) {
    for (let x = 14; x <= 150; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        finalBase[i] = OUT;
      }
    }
  }

  // Painted bold crimson "X" mark helper centered at (104, 60)
  function drawXMark(cx, cy, scale, glowT) {
    const len = 14.5 * scale;
    const thick = 4.4 * scale;
    for (let dy = -22; dy <= 22; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const px = cx + dx, py = cy + dy;
        const u = Math.abs(dx - dy) * 0.7071;
        const v = Math.abs(dx + dy) * 0.7071;
        const onArm1 = Math.abs(dx - dy) * 0.7071 <= thick && Math.abs(dx + dy) * 0.7071 <= len;
        const onArm2 = Math.abs(dx + dy) * 0.7071 <= thick && Math.abs(dx - dy) * 0.7071 <= len;
        const i = py * N + px;
        if (!occ[i]) continue;
        if (onArm1 || onArm2) {
          const dEdge = Math.min(len - Math.max(u, v) * 0.0, thick - Math.min(u, v));
          const isCenter = Math.hypot(dx, dy) < 5.5 * scale;
          let l = 0.56 - (dx + dy) * 0.015 + glowT * 0.34;
          if (dEdge < 1.3) l -= 0.28;
          if (isCenter) l += 0.16;
          out[i] = pick(RED, l, px, py, 0.3);
        } else {
          // Soft dark red border around X stroke for instant readability
          const b1 = Math.abs(dx - dy) * 0.7071 <= thick + 1.5 && Math.abs(dx + dy) * 0.7071 <= len + 1.4;
          const b2 = Math.abs(dx + dy) * 0.7071 <= thick + 1.5 && Math.abs(dx - dy) * 0.7071 <= len + 1.4;
          if (b1 || b2) out[i] = OUT;
        }
      }
    }
  }

  function drawSpark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? rgb("#ffffff") : col;
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.set(finalBase);

    // Animated traveling amber pulse gliding along the dashed trail toward the X
    const active = (f / 36) * (trail.length + 2);
    for (let k = 0; k < trail.length - 1; k++) {
      const d = Math.abs(active - k);
      if (d < 1.6) {
        const [tx, ty] = trail[k];
        const col = d < 0.75 ? RED[4] : GOLD_P;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 2.1) out[(ty + dy) * N + tx + dx] = col;
          }
        }
      }
    }

    // Pulsing expanding target ring around the X mark
    const pRing = ((f + 12) % 36) / 36;
    if (pRing < 0.7) {
      const rr = 10 + pRing * 19;
      for (let a = 0; a < 48; a++) {
        const th = (a / 48) * Math.PI * 2;
        const rx = Math.round(103 + Math.cos(th) * rr);
        const ry = Math.round(62 + Math.sin(th) * rr);
        if (occ[ry * N + rx]) out[ry * N + rx] = pRing < 0.35 ? RED[3] : mix(out[ry * N + rx], RED[2], 0.55);
      }
    }

    // Sculpted bold crimson X pulsing in scale & brightness
    const xPulse = 0.5 + 0.5 * Math.sin(ph * 2.0);
    drawXMark(103, 62, 0.96 + xPulse * 0.14, xPulse);

    // Twinkling glint right on the treasure spot
    const sp = f >= 20 && f <= 32 ? [0, 2, 4, 6, 8, 9, 8, 7, 5, 4, 3, 2, 0][f - 20] : 0;
    drawSpark(112, 52, sp, GOLD_P);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_treasure_radar_hi;
},
function(){
const gui_exp_orb_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  // Vivid translucent yellow-green chartreuse EXP orb palette
  const TAIL = makeRamp(["#1a541f", "#2f8527", "#5cc22f", "#9ef04c", "#dbff85", "#f6ffc9"]);
  const ORB = makeRamp(["#144a1c", "#247d26", "#4aba30", "#8de843", "#c8ff6e", "#efffad", "#ffffff"]);
  const OUT_G = rgb("#0d3014");
  const OUT_L = rgb("#1f6122");
  const WHITE = rgb("#ffffff");

  const occ = new Uint8Array(N * N);
  const colBuf = new Uint32Array(N * N);

  const motes = [
    [0.0, 48, -2, 2.0], [1.1, 43, -10, 1.5], [2.4, 49, 10, 1.4],
    [3.6, 44, 18, 1.8], [4.7, 50, -4, 1.3], [5.5, 42, -16, 1.6]
  ];

  // Fast single-pass rotated comet tail + orb rasterizer (<0.6ms/frame!)
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);
    occ.fill(0);

    const floatX = Math.sin(ph) * 2.2;
    const floatY = Math.cos(ph) * 3.4;
    const ocx = 101 + floatX;
    const ocy = 61 + floatY;
    const pulse = Math.sin(ph * 2.0) * 2.4;
    const rx = 34.0 + pulse;
    const ry = 34.0 - pulse * 0.42;

    // Direction vector from orb center (ocx,ocy) to tail tip (24,132)
    const tx = 24, ty = 132;
    const vx = tx - ocx, vy = ty - ocy;
    const vLen = Math.hypot(vx, vy) || 1;
    const ux = vx / vLen, uy = vy / vLen;
    const nxv = -uy, nyv = ux;

    // Single bounding-box pass covers both sleek curved comet tail & orb!
    const swirlX = Math.sin(ph) * 6.0;
    const swirlY = Math.cos(ph * 2.0) * 3.0;
    for (let y = 16; y <= 144; y++) {
      const row = y * N;
      const dyO = y - ocy;
      for (let x = 16; x <= 146; x++) {
        const dxO = x - ocx;
        // 1) Check glowing orb sphere first
        const onx = dxO / rx;
        const ony = dyO / ry;
        const od2 = onx * onx + ony * ony;
        if (od2 <= 1.0) {
          const i = row + x;
          occ[i] = 1;
          const od = Math.sqrt(od2);
          const coreD = Math.hypot(onx + 0.14 + swirlX * 0.01, ony + 0.16 + swirlY * 0.01);
          const core = clamp(1 - coreD * 1.12, 0, 1);
          const rimBounce = od > 0.72 && (onx * 0.5 + ony * 0.75) > 0.4 ? (od - 0.72) * 1.25 : 0;
          let l = 0.24 + core * 0.80 + rimBounce + (hash(x, y) - 0.5) * 0.025;
          if (od > 0.88 && rimBounce < 0.05) l -= 0.22;
          // Crisp glossy upper-left specular pill
          const sdx = (onx + 0.34) * 0.82 - (ony + 0.34) * 0.57;
          const sdy = (onx + 0.34) * 0.57 + (ony + 0.34) * 0.82;
          if (Math.hypot(sdx / 0.26, sdy / 0.15) < 1.0) l = 1.0;
          else if (Math.hypot(onx + 0.56, ony + 0.03) < 0.11) l = 0.96;
          colBuf[i] = pick(ORB, l, x, y, 0.36);
          continue;
        }
        // 2) Sleek curved tapering comet energy tail along (ux,uy)
        const along = dxO * ux + dyO * uy; // 0 at orb .. vLen at tip
        if (along > 0 && along < vLen) {
          const t = along / vLen; // 0 orb .. 1 tail tip
          // Gentle S-curve ripple flowing backwards from orb
          const curve = Math.sin(t * 5.2 - ph * 2.0) * t * 7.5 + Math.sin(t * Math.PI) * -9.0;
          const across = dxO * nxv + dyO * nyv - curve;
          // Graceful sleek taper: wide hugging orb, feathering cleanly to delicate point!
          const hw = (1 - Math.pow(t, 0.78)) * 27.0 + 1.2;
          const absA = Math.abs(across);
          if (absA <= hw) {
            const i = row + x;
            occ[i] = 1;
            const e = 1 - absA / hw;
            // Bright luminous chartreuse inner energy ribbon fading softly along tail
            const wisp = Math.sin(t * 14.0 - ph * 2.0 + across * 0.18) * 0.12;
            const l = clamp(e * 0.86 + (1 - t) * 0.28 - 0.14 + wisp, 0.05, 0.98);
            colBuf[i] = pick(TAIL, l, x, y, 0.42);
          }
        }
      }
    }

    // Selective crisp green outline around tail + orb
    for (let y = 14; y <= 146; y++) {
      const row = y * N;
      for (let x = 14; x <= 148; x++) {
        const i = row + x;
        if (occ[i]) out[i] = colBuf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < ocy && x > ocx - 18 ? OUT_L : OUT_G;
        }
      }
    }

    // Orbiting sparkling EXP light motes around the orb
    for (let k = 0; k < motes.length; k++) {
      const [mOff, rad, yShift, sz] = motes[k];
      const a = mOff + ph;
      const mx = Math.round(ocx + Math.cos(a) * rad * (k % 2 ? 0.88 : 1.0));
      const my = Math.round(ocy + yShift + Math.sin(a) * 18);
      if (mx < 10 || mx >= N - 10 || my < 10 || my >= N - 10) continue;
      if (Math.sin(a) >= -0.25 || k % 3 === 0) {
        out[my * N + mx] = WHITE;
        if (sz > 1.55) {
          out[my * N + mx - 1] = ORB[5];
          out[my * N + mx + 1] = ORB[5];
          out[(my - 1) * N + mx] = ORB[5];
          out[(my + 1) * N + mx] = ORB[5];
        } else out[my * N + mx + 1] = ORB[4];
      }
    }

    // Small glowing trailing droplets peeling from tail tip
    const d1 = (f % 24) / 24;
    const dx1 = Math.round(28 - d1 * 9), dy1 = Math.round(128 + d1 * 6);
    if (dx1 > 12 && dy1 < 148) {
      out[dy1 * N + dx1] = ORB[5];
      out[dy1 * N + dx1 + 1] = ORB[3];
    }
    const d2 = ((f + 12) % 24) / 24;
    const dx2 = Math.round(42 - d2 * 8), dy2 = Math.round(134 + d2 * 4);
    if (dx2 > 14 && dy2 < 148) {
      out[dy2 * N + dx2] = TAIL[4];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_exp_orb_hi;
},
function(){
const gui_level_star_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const RIBBON = makeRamp(["#4f0b18", "#7d1424", "#b0202e", "#d9353c", "#f5605a"]);
  const GOLD = makeRamp(["#59280b", "#8a4211", "#bc6717", "#e49424", "#f8c242", "#ffe382", "#fff9cc"]);
  const OUT_R = rgb("#330610");
  const OUT_G = rgb("#361806");
  const WHITE = rgb("#ffffff");

  // Pre-build static red silk V-ribbon anchored at top (y: 18..62)
  const ribBuf = new Uint32Array(N * N);
  const ribOcc = new Uint8Array(N * N);

  function drawStrap(side, front) {
    // Runs from top outer shoulder (82 + side*42, 18) down to center clasp (82 + side*6, 60)
    const x0 = 82 + side * 40, y0 = 19;
    const x1 = 82 + side * 5, y1 = 62;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    for (let y = 16; y <= 66; y++) {
      for (let x = 28; x <= 136; x++) {
        const px = x - x0, py = y - y0;
        const along = (px * dx + py * dy) / (len * len);
        const across = px * nx + py * ny;
        if (along < 0 || along > 1.02 || Math.abs(across) > 13.5) continue;
        const i = y * N + x;
        ribOcc[i] = 1;
        const edge = Math.abs(across);
        // Twin stitched gold edge stripes along silk strap
        if (edge > 9.4 && edge < 11.4) {
          ribBuf[i] = pick(GOLD, 0.72 - along * 0.24 - (side > 0 ? 0.14 : 0), x, y, 0.3);
        } else {
          // Satin woven silk highlight band
          const twill = (((x + y) & 1) ? 0.02 : -0.02);
          const sheen = Math.exp(-Math.pow((across + side * 1.5) / 5.5, 2)) * 0.22;
          let l = 0.56 - along * 0.26 + sheen + (front ? 0.08 : -0.14) + twill;
          if (edge > 11.8) l -= 0.24;
          ribBuf[i] = pick(RIBBON, l, x, y, 0.38);
        }
      }
    }
  }
  drawStrap(1, false);
  drawStrap(-1, true);

  // Add crisp deep-wine outline to silk ribbon
  const ribFinal = new Uint32Array(ribBuf);
  for (let y = 14; y <= 68; y++) {
    for (let x = 26; x <= 138; x++) {
      const i = y * N + x;
      if (ribOcc[i]) continue;
      if (ribOcc[i - 1] || ribOcc[i + 1] || ribOcc[i - N] || ribOcc[i + N]) {
        ribFinal[i] = OUT_R;
      }
    }
  }

  // Faceted 5-pointed star vertices in local coords centered at (0, 0)
  const rOut = 47.0, rIn = 20.5;
  const starPts = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5;
    const r = k % 2 === 0 ? rOut : rIn;
    starPts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const facetLight = [0.95, 0.56, 0.86, 0.36, 0.62, 0.22, 0.52, 0.34, 0.88, 0.72];
  function triArea(ax, ay, bx, by, cx, cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  }

  const stBuf = new Uint32Array(N * N);
  const stOcc = new Uint8Array(N * N);

  function drawSpark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? WHITE : col;
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.set(ribFinal);

    // Gentle celebratory pendulum sway pivoting from clasp at (82, 54)
    const tilt = Math.sin(ph) * 0.11;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 82, pivY = 54;
    const scx = 82 + Math.sin(tilt) * 44;
    const scy = 54 + Math.cos(tilt) * 44;

    stOcc.fill(0);

    // Golden clasp bail ring connecting ribbon to swaying star
    for (let y = 46; y <= 66; y++) {
      for (let x = 70; x <= 94; x++) {
        const d = Math.hypot((x - pivX) / 9.5, (y - (pivY + 1)) / 7.5);
        if (d >= 0.45 && d <= 1.0) {
          const i = y * N + x;
          stOcc[i] = 1;
          stBuf[i] = pick(GOLD, 0.72 - (y - 46) * 0.03 - (x - pivX) * 0.03, x, y, 0.25);
        }
      }
    }

    // Mathematical rotated 3D faceted gold star (sharp crisp edges every frame)
    const sweep = -45 + (f / 36) * 100;
    for (let y = 44; y <= 152; y++) {
      const row = y * N;
      for (let x = 28; x <= 136; x++) {
        const dx = x - scx, dy = y - scy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        let fIdx = -1;
        for (let k = 0; k < 10; k++) {
          const p1 = starPts[k], p2 = starPts[(k + 1) % 10];
          if (triArea(0, 0, p1[0], p1[1], lx, ly) >= -0.05 &&
              triArea(p1[0], p1[1], p2[0], p2[1], lx, ly) >= -0.05 &&
              triArea(p2[0], p2[1], 0, 0, lx, ly) >= -0.05) { fIdx = k; break; }
        }
        if (fIdx >= 0) {
          const i = row + x;
          stOcc[i] = 1;
          const r = Math.hypot(lx, ly) / rOut;
          // Raised inner facet bevel & fine brushed metal micro-texture
          let l = facetLight[fIdx] - r * 0.14 + (hash(x, y) - 0.5) * 0.035;
          // Inner recessed secondary star rim line
          if (r > 0.36 && r < 0.41 && (fIdx === 0 || fIdx === 2 || fIdx === 9)) l += 0.16;
          // Crisp travelling specular sheen ribbon across gold star surface
          const dSweep = Math.abs((lx - sweep) + ly * 0.6);
          if (dSweep < 8.5) l += (8.5 - dSweep) * 0.075;
          // Center apex sparkle bump
          if (r < 0.09) l = 0.96;
          stBuf[i] = pick(GOLD, l, x, y, 0.36);
        }
      }
    }

    // Selective dark-brown outline & composite medal on top of silk ribbon
    for (let y = 42; y <= 154; y++) {
      const row = y * N;
      for (let x = 24; x <= 140; x++) {
        const i = row + x;
        if (stOcc[i]) {
          out[i] = stBuf[i];
        } else if (stOcc[i - 1] || stOcc[i + 1] || stOcc[i - N] || stOcc[i + N]) {
          out[i] = y < 86 && x < 86 ? rgb("#6e360c") : OUT_G;
        }
      }
    }

    // Celebratory star sparkles at swaying star points
    const s1 = f >= 6 && f <= 16 ? [0, 2, 4, 6, 8, 9, 8, 6, 4, 2, 0][f - 6] : 0;
    const s2 = f >= 20 && f <= 30 ? [0, 2, 3, 5, 6, 7, 6, 4, 3, 1, 0][f - 20] : 0;
    drawSpark(Math.round(scx + starPts[2][0] * ca - starPts[2][1] * sa), Math.round(scy + starPts[2][0] * sa + starPts[2][1] * ca), s1, GOLD[5]);
    drawSpark(Math.round(scx + starPts[8][0] * ca - starPts[8][1] * sa), Math.round(scy + starPts[8][0] * sa + starPts[8][1] * ca), s2, GOLD[5]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_level_star_hi;
},
function(){
const gui_hp_heart_full_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  // Vivid classic jewel-crimson RPG heart palette (rich deep red midtones, crisp specular)
  const HEART = makeRamp(["#52061c", "#820c24", "#b31429", "#db2130", "#f23b3f", "#ff6c69", "#ffa6a1", "#fff2f0"]);
  const OUT_DARK = rgb("#380414");
  const OUT_LIT = rgb("#610a20");
  const WHITE = rgb("#ffffff");

  function heartField(x, y) {
    const px = x / 54.0;
    const py = -(y - 6.5) / 49.5;
    const a = px * px + py * py - 1.0;
    return a * a * a - px * px * py * py * py * 1.15;
  }

  const occ = new Uint8Array(N * N);
  const hBuf = new Uint32Array(N * N);

  function drawSpark(cx, cy, r) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? WHITE : HEART[6];
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
    if (r >= 4) {
      out[(cy - 1) * N + cx - 1] = WHITE;
      out[(cy - 1) * N + cx + 1] = WHITE;
      out[(cy + 1) * N + cx - 1] = WHITE;
      out[(cy + 1) * N + cx + 1] = WHITE;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 28) + 28) % 28;
    const ph = (f / 28) * Math.PI * 2;
    // Continuous subtle lub-dub double heartbeat pulse (all 28 frames lively!)
    const lub = Math.exp(-Math.pow((f - 2.5) / 2.2, 2)) * 0.085;
    const dub = Math.exp(-Math.pow((f - 8.5) / 2.0, 2)) * 0.052;
    const idle = Math.sin(ph) * 0.014;
    const sc = 1.0 + lub + dub + idle;
    const glowBoost = (lub + dub) * 1.1;

    out.fill(0);
    occ.fill(0);
    const cx = 82, cy = 83;
    const inv = 1 / sc;

    for (let y = 14; y <= 150; y++) {
      const row = y * N;
      const ly = (y - cy) * inv;
      for (let x = 14; x <= 150; x++) {
        const lx = (x - cx) * inv;
        const val = heartField(lx, ly);
        if (val > 0) continue;
        const i = row + x;
        occ[i] = 1;

        // Smooth plump pillowy shading without any cleft crease step
        const distNorm = clamp(Math.hypot(lx / 58, (ly + 2) / 54), 0, 1);
        const rimProx = clamp(-val * 1.5, 0, 1);
        const nx = lx / 58.0;
        const ny = ly / 54.0;
        let l = 0.48 - nx * 0.20 - ny * 0.26 + rimProx * 0.20 - distNorm * 0.16 + glowBoost;
        l += (hash(x, y) - 0.5) * 0.022;

        // Deep cool-wine underside shadow crescent along lower-right outer rim
        if (val > -0.34 && (nx * 0.45 + ny * 0.85) > 0.18) {
          l -= (0.34 + val) * 0.95;
        }
        // Soft coral-pink bounce reflection tucked inside bottom-right curve
        if (val > -0.22 && val < -0.07 && lx > 14 && ly > 10 && ly < 42) {
          l += 0.24;
        }
        // Subtle darker shading around the top middle dip
        const cleftD = Math.hypot(lx / 14, (ly + 26) / 14);
        if (cleftD < 1.0 && ly < -14) l -= (1 - cleftD) * 0.14;

        // Subtle warm blush sheen on plump upper-right lobe (smooth ellipsoid, zero clipping)
        const rLobe = Math.hypot((lx - 26) / 14, (ly + 23) / 9);
        if (rLobe < 1.0) l += (1 - rLobe) * 0.16;

        // Smooth tilted glossy white specular pill on upper-left lobe
        const tx = (lx + 24) * 0.82 - (ly + 22) * 0.57;
        const ty = (lx + 24) * 0.57 + (ly + 22) * 0.82;
        const pill = Math.hypot(tx / 14.5, ty / 7.2);
        let c;
        if (pill < 0.72) {
          c = WHITE;
        } else if (pill < 0.96) {
          c = HEART[6];
        } else if (Math.hypot((lx + 38) / 4.8, (ly + 3) / 5.4) < 0.92) {
          c = WHITE;
        } else {
          c = pick(HEART, l, x, y, 0.36);
        }
        hBuf[i] = c;
      }
    }

    // Selective dark-wine outline (1px upper lit lobes, 2px firm shadow underside)
    for (let y = 12; y <= 152; y++) {
      const row = y * N;
      for (let x = 12; x <= 152; x++) {
        const i = row + x;
        if (occ[i]) out[i] = hBuf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < 56 && x < 92 ? OUT_LIT : OUT_DARK;
        } else if (y > 90 && occ[i - N * 2]) {
          out[i] = OUT_DARK;
        }
      }
    }

    const sp = f >= 1 && f <= 9 ? [0, 3, 6, 8, 7, 5, 3, 2, 0][f - 1] : 0;
    drawSpark(Math.round(cx - 25 * sc), Math.round(cy - 22 * sc), sp);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_hp_heart_full_hi;
},
function(){
const gui_mp_mana_drop_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const MANA = makeRamp(["#0f2463", "#163d99", "#1f61cc", "#2f8fe8", "#5cc2fa", "#9de3ff", "#d4f6ff", "#ffffff"]);
  const OUT_DARK = rgb("#091640");
  const OUT_LIT = rgb("#1b3f82");
  const WHITE = rgb("#ffffff");

  // Sculpted teardrop half-width profile (y: -58 tip .. +58 bottom)
  function dropHalfWidth(ly) {
    if (ly < -58 || ly > 58) return -1;
    const t = (ly + 58) / 116; // 0 = sharp top tip, 1 = rounded bottom
    if (t < 0.62) {
      const u = t / 0.62;
      return Math.pow(u, 1.32) * 44.5;
    }
    const v = (t - 0.62) / 0.38;
    return Math.sqrt(Math.max(0, 1 - v * v)) * 44.5;
  }

  const occ = new Uint8Array(N * N);
  const dBuf = new Uint32Array(N * N);

  function drawSpark(cx, cy, r) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? WHITE : MANA[5];
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
  }

  // Rising micro-bubbles inside the crystal liquid drop
  const innerB = [
    [-12, 26, 3.2, 0], [10, 32, 2.5, 16], [2, 18, 2.2, 30], [-6, 8, 1.8, 8]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);
    occ.fill(0);

    const bob = Math.sin(ph) * 5.2;
    const cx = 82, cy = 83 + bob;
    const swirlX = Math.sin(ph) * 7.5;
    const swirlY = Math.cos(ph * 2.0) * 3.5;

    for (let y = 16; y <= 150; y++) {
      const ly = y - cy;
      const hw = dropHalfWidth(ly);
      if (hw < 0) continue;
      const row = y * N;
      for (let x = 32; x <= 132; x++) {
        const lx = x - cx;
        if (Math.abs(lx) > hw) continue;
        const i = row + x;
        occ[i] = 1;
        const u = lx / Math.max(hw, 0.5);
        const edge = 1 - Math.abs(u);
        const nz = Math.sqrt(clamp(1 - u * u, 0.04, 1));
        const t = (ly + 58) / 116;

        // Deep liquid jewel base + glowing internal cyan caustic heart swaying inside
        const coreD = Math.hypot((lx - swirlX * 0.65) / 28, (ly - 22 - swirlY) / 26);
        const core = clamp(1 - coreD, 0, 1);
        let l = 0.24 + 0.34 * nz - 0.14 * u - (t - 0.45) * 0.16 + core * 0.46;

        // Subtle gemstone internal facet ribbons
        if (Math.abs(lx + ly * 0.24) < 5.5 && t > 0.15 && t < 0.72) l += 0.10;
        // Luminous internal caustic bounce glow along bottom-right curve
        if (t > 0.64 && edge < 0.36 && u > -0.15) {
          l += (0.36 - edge) * 1.45 * clamp((t - 0.60) / 0.35, 0, 1);
        }
        // Crisp dark outer edge thickness for jewel refraction contrast
        if (edge < 0.12 && !(t > 0.68 && u > 0.1)) l -= 0.20;
        l += (hash(x, y) - 0.5) * 0.028;

        // Sharp curved glossy white highlight ribbon on upper-left cheek
        const hl = Math.hypot((lx + hw * 0.46) / 6.8, (ly - 14) / 20.5);
        if (hl < 0.85 && lx < 0 && ly > -10 && ly < 36) l = 1.0;
        // Upper taper thin specular glint
        if (t > 0.10 && t < 0.42 && u > -0.58 && u < -0.22) l = Math.max(l, 0.88);
        // Tiny secondary crisp dot highlight
        if (Math.hypot(lx + 15, ly - 39) < 4.2) l = 0.96;

        dBuf[i] = pick(MANA, l, x, y, 0.42);
      }
    }

    // Selective midnight-sapphire outline (1px upper tip, 2px firm bottom curve)
    for (let y = 14; y <= 152; y++) {
      const row = y * N;
      for (let x = 30; x <= 134; x++) {
        const i = row + x;
        if (occ[i]) {
          out[i] = dBuf[i];
        } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < cy - 10 && x < cx + 10 ? OUT_LIT : OUT_DARK;
        } else if (y > cy + 20 && occ[i - N * 2]) {
          out[i] = OUT_DARK;
        }
      }
    }

    // Rising internal micro-bubbles drifting smoothly inside liquid gem
    for (let k = 0; k < innerB.length; k++) {
      const [bx0, by0, br, off] = innerB[k];
      const life = ((f + off) % 48) / 48;
      const bx = Math.round(cx + bx0 + Math.sin(life * Math.PI * 2 + k) * 3.5);
      const by = Math.round(cy + by0 - life * 34);
      if (!occ[by * N + bx]) continue;
      for (let dy = -Math.ceil(br); dy <= Math.ceil(br); dy++) {
        for (let dx = -Math.ceil(br); dx <= Math.ceil(br); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= br && occ[(by + dy) * N + bx + dx]) {
            out[(by + dy) * N + bx + dx] = dx + dy < 0 ? MANA[7] : MANA[5];
          }
        }
      }
    }

    // Subtle floating outer sparkles near the droplet crest
    const s1 = f >= 6 && f <= 16 ? [0, 2, 4, 5, 6, 5, 4, 3, 2, 1, 0][f - 6] : 0;
    const s2 = f >= 28 && f <= 38 ? [0, 2, 3, 5, 6, 5, 4, 3, 2, 1, 0][f - 28] : 0;
    drawSpark(112, Math.round(cy - 18), s1);
    drawSpark(48, Math.round(cy + 8), s2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_mp_mana_drop_hi;
},
function(){
const fx_sparkle_gold_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const GOLD = makeRamp(["#8c4a10", "#c2731a", "#e8a42c", "#f9cb4a", "#ffe685", "#fff9cc", "#ffffff"]);
  const OUT_G = rgb("#522608");
  const OUT_L = rgb("#7d4010");

  const buf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const owner = new Uint8Array(N * N);

  function drawStar(cx, cy, rad, id, rotBias) {
    if (rad < 2.2) return;
    const ir = Math.ceil(rad) + 1;
    const minY = Math.max(12, Math.floor(cy - ir));
    const maxY = Math.min(N - 12, Math.ceil(cy + ir));
    const minX = Math.max(12, Math.floor(cx - ir));
    const maxX = Math.min(N - 12, Math.ceil(cx + ir));
    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      const dy = y - cy;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        // Sleek concave 4-point diamond starburst SDF
        const adx = Math.abs(dx) / rad;
        const ady = Math.abs(dy) / rad;
        const d = Math.pow(adx, 0.48) + Math.pow(ady, 0.48);
        if (d > 1.0) continue;
        const i = row + x;
        occ[i] = 1;
        owner[i] = id;
        // Beveled 4-point facet shading (bright top-left rays, warm bronze bottom-right)
        const distC = Math.hypot(dx, dy) / rad;
        const facet = (dx < 0 ? 0.14 : -0.10) + (dy < 0 ? 0.14 : -0.12);
        const core = clamp(1 - distC * 1.15, 0, 1);
        let l = 0.56 + core * 0.48 + facet + (d < 0.72 ? 0.08 : -0.14) + rotBias;
        // Razor-sharp incandescent central axis cross
        if (Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2) l += 0.16;
        if (distC < 0.18) l = 1.0;
        buf[i] = pick(GOLD, l, x, y, 0.34);
      }
    }
  }

  // Hero star + 4 balanced satellite stars tightly framing the square (union ~76%-82%)
  const stars = [
    // [cx, cy, baseR, ampR, phase]
    [80, 82, 42.0, 9.0, 0.0],     // Hero central starburst
    [40, 44, 17.5, 6.5, 2.1],     // Upper-left star
    [122, 46, 20.5, 7.2, 4.2],    // Upper-right star
    [118, 118, 16.0, 6.0, 1.1],   // Lower-right star
    [42, 116, 13.5, 5.5, 3.2]     // Lower-left star
  ];

  // Delicate floating diamond sparkles orbiting between major stars
  const motes = [
    [60, 30, 0.0], [104, 29, 0.8], [134, 82, 1.6], [102, 134, 2.4],
    [60, 133, 3.2], [28, 82, 4.0], [66, 62, 4.8], [98, 98, 5.5]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);
    occ.fill(0);

    // Draw drifting golden sparkle motes softly blooming outward
    for (let k = 0; k < motes.length; k++) {
      const [bx, by, mPh] = motes[k];
      const pulse = 0.5 + 0.5 * Math.sin(ph * 2.0 + mPh);
      const drift = Math.sin(ph + mPh) * 3.8;
      const mx = Math.round(bx + (bx - 82) * 0.06 * drift);
      const my = Math.round(by + (by - 82) * 0.06 * drift);
      if (mx < 14 || mx >= N - 14 || my < 14 || my >= N - 14) continue;
      if (pulse > 0.25) {
        const i = my * N + mx;
        occ[i] = 1;
        buf[i] = GOLD[pulse > 0.72 ? 6 : 4];
        if (pulse > 0.55) {
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const ni = (my + dy) * N + mx + dx;
            occ[ni] = 1;
            buf[ni] = GOLD[pulse > 0.8 ? 4 : 2];
          }
        }
      }
    }

    // Draw satellite stars and hero starburst with alternating scale bloom
    for (let k = stars.length - 1; k >= 0; k--) {
      const [cx, cy, baseR, ampR, sPh] = stars[k];
      const wave = Math.sin(ph * (k === 0 ? 1.0 : 1.0) + sPh);
      const r = baseR + wave * ampR;
      const bobY = k === 0 ? Math.sin(ph) * 2.0 : Math.sin(ph + sPh) * 3.2;
      drawStar(cx, cy + bobY, r, k + 1, wave * 0.06);
    }

    // Selective warm bronze-gold outline (keeps sparkle cluster crisp against any background!)
    for (let y = 12; y < N - 12; y++) {
      const row = y * N;
      for (let x = 12; x < N - 12; x++) {
        const i = row + x;
        if (occ[i]) {
          out[i] = buf[i];
        } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < 78 && x < 84 ? OUT_L : OUT_G;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_sparkle_gold_hi;
},
function(){
const fx_heal_hearts_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const PINK = makeRamp(["#851d47", "#b82e60", "#e34d80", "#f77aa4", "#ffa8c6", "#ffd6e6", "#ffffff"]);
  const CORAL = makeRamp(["#751428", "#ab2238", "#d9384a", "#f2616a", "#ff9494", "#ffd0cc", "#ffffff"]);
  const OUT_P = rgb("#4c102a");
  const OUT_R = rgb("#470b1a");
  const GLOW_W = [rgb("#ffd4e6"), rgb("#fff0f7"), rgb("#ffffff")];

  function heartField(lx, ly) {
    const a = lx * lx + ly * ly - 1.0;
    return a * a * a - lx * lx * ly * ly * ly * 1.1;
  }

  // Paint one crisp glossy heart onto the main canvas with individual selective outline
  const hOcc = new Uint8Array(N * N);
  const hBuf = new Uint32Array(N * N);

  function paintHeart(cx, cy, rad, ramp, outCol) {
    if (rad < 4) return;
    const minX = Math.max(12, Math.floor(cx - rad * 1.25));
    const maxX = Math.min(N - 12, Math.ceil(cx + rad * 1.25));
    const minY = Math.max(12, Math.floor(cy - rad * 1.15));
    const maxY = Math.min(N - 12, Math.ceil(cy + rad * 1.25));
    for (let y = minY; y <= maxY; y++) {
      const ly = -(y - (cy + rad * 0.1)) / (rad * 0.88);
      const row = y * N;
      for (let x = minX; x <= maxX; x++) {
        const lx = (x - cx) / (rad * 0.94);
        const v = heartField(lx, ly);
        if (v > 0) continue;
        const i = row + x;
        hOcc[i] = 1;
        const depth = clamp(-v * 1.05, 0, 1);
        const nz = Math.sqrt(clamp(depth, 0.1, 1));
        let l = 0.30 + 0.56 * nz - lx * 0.18 + ly * 0.22;
        if (lx > 0.2 && ly < -0.1 && v > -0.22) l += 0.16;
        // Glossy upper-left highlight pill
        const hl = Math.hypot((lx + 0.42) / 0.30, (ly - 0.38) / 0.20);
        if (hl < 0.85) l = 1.0;
        if (Math.hypot(lx + 0.62, ly - 0.08) < 0.13) l = 0.96;
        hBuf[i] = pick(ramp, l, x, y, 0.36);
      }
    }
    for (let y = minY - 1; y <= maxY + 1; y++) {
      const row = y * N;
      for (let x = minX - 1; x <= maxX + 1; x++) {
        const i = row + x;
        if (hOcc[i]) {
          out[i] = hBuf[i];
          hOcc[i] = 0;
        } else if (hOcc[i - 1] || hOcc[i + 1] || hOcc[i - N] || hOcc[i + N]) {
          out[i] = outCol;
        }
      }
    }
  }

  // 4 floating hearts always balanced across the space + 1 rising sparkle anchor
  // [baseX, baseY, ampX, baseR, phase, isCoral]
  const hearts = [
    [52, 68, 4.5, 25.0, 0.0, false],   // Hero left-upper pink heart
    [110, 56, 4.0, 21.0, 1.8, true],   // Right-upper coral heart
    [82, 110, 5.0, 23.0, 3.2, true],   // Lower-center rising red heart
    [44, 119, 3.5, 14.5, 4.5, false],  // Lower-left baby pink heart
    [118, 102, 3.8, 15.5, 2.5, false]  // Right-lower pink heart
  ];

  // Soft white healing motes & tiny cross sparkles ascending gently
  const motes = [
    [34, 92, 0], [68, 128, 10], [98, 132, 22], [126, 78, 32],
    [76, 48, 16], [42, 46, 38], [94, 84, 6], [62, 100, 28],
    [122, 120, 42], [86, 34, 18]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Draw drifting soft white healing light motes rising from below
    for (let k = 0; k < motes.length; k++) {
      const [bx, by, off] = motes[k];
      const life = ((f + off) % 48) / 48;
      const y = Math.round(by - Math.sin(life * Math.PI * 0.5) * 20 - (life - 0.5) * 16);
      const x = Math.round(bx + Math.sin(ph + k * 1.4) * 3.5);
      if (x < 16 || x >= N - 16 || y < 18 || y >= N - 18) continue;
      const bright = Math.sin(life * Math.PI);
      if (bright > 0.25) {
        out[y * N + x] = GLOW_W[2];
        if (bright > 0.65 && k % 2 === 0) {
          out[y * N + x - 1] = GLOW_W[1];
          out[y * N + x + 1] = GLOW_W[1];
          out[(y - 1) * N + x] = GLOW_W[1];
          out[(y + 1) * N + x] = GLOW_W[1];
        } else if (bright > 0.45) {
          out[y * N + x + 1] = GLOW_W[0];
        }
      }
    }

    // Paint hearts bobbing and gently pulsing in alternating healing waves
    for (let k = 0; k < hearts.length; k++) {
      const [bx, by, ampX, baseR, hPh, isCoral] = hearts[k];
      const swayX = Math.sin(ph + hPh) * ampX;
      const driftY = -Math.sin(ph * 2.0 + hPh) * 5.0;
      const pulse = 1.0 + Math.sin(ph * 2.0 + hPh * 1.2) * 0.11;
      paintHeart(bx + swayX, by + driftY, baseR * pulse, isCoral ? CORAL : PINK, isCoral ? OUT_R : OUT_P);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_heal_hearts_hi;
},
function(){
const fx_poison_bubbles_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const PURPLE = makeRamp(["#22083d", "#3d126b", "#6421a3", "#943bd4", "#c46df5", "#f0b8ff"]);
  const ACID = makeRamp(["#1a3d14", "#2e6e1b", "#4fa823", "#88de31", "#c8ff5c", "#f0ffc2"]);
  const OUT_V = rgb("#160529");
  const WHITE = rgb("#f6ffe8");

  const buf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function paintBubble(cx, cy, rad, phShift, popAmt) {
    if (rad < 2) return;
    const ir = Math.ceil(rad) + 1;
    const minY = Math.max(12, Math.floor(cy - ir));
    const maxY = Math.min(N - 12, Math.ceil(cy + ir));
    const minX = Math.max(12, Math.floor(cx - ir));
    const maxX = Math.min(N - 12, Math.ceil(cx + ir));

    if (popAmt > 0) {
      // Popped splashing droplet ring expanding cleanly
      const rr = rad * (1.0 + popAmt * 0.45);
      for (let a = 0; a < 16; a++) {
        const th = (a / 16) * Math.PI * 2 + phShift;
        const px = Math.round(cx + Math.cos(th) * rr);
        const py = Math.round(cy + Math.sin(th) * rr);
        if (px < 12 || px >= N - 12 || py < 12 || py >= N - 12) continue;
        const col = (a & 1) ? ACID[4] : PURPLE[4];
        out[py * N + px] = col;
        if (popAmt < 0.55) {
          out[py * N + px + 1] = PURPLE[2];
          out[(py + 1) * N + px] = ACID[2];
        }
      }
      return;
    }

    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      const ny = (y - cy) / rad;
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) / rad;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        const i = row + x;
        occ[i] = 1;
        // Swirling toxic acid-green core trapped inside glossy purple outer shell
        const swirl = Math.sin(nx * 3.5 + phShift) * 0.14;
        const greenPool = clamp((ny + 0.18 + swirl) * 0.95 - d * 0.25 + (1 - d) * 0.2, 0, 1);
        if (d > 0.78) {
          // Outer glossy violet glass meniscus rim
          const rimL = 0.45 - nx * 0.26 - ny * 0.28 + (d > 0.88 ? 0.14 : -0.06);
          buf[i] = pick(PURPLE, rimL, x, y, 0.36);
        } else if (greenPool > 0.46) {
          // Glowing chartreuse toxic gas inside lower belly
          const gl = clamp(greenPool * 0.92 + (nx * 0.18) - d * 0.22, 0.1, 0.98);
          buf[i] = pick(ACID, gl, x, y, 0.4);
        } else {
          // Translucent deep royal-violet upper dome
          buf[i] = pick(PURPLE, 0.30 + (1 - d) * 0.32 - nx * 0.18 - ny * 0.16, x, y, 0.4);
        }
        // Crisp curved glossy bubble highlight pill at upper-left
        if (Math.hypot((nx + 0.36) * 0.95, (ny + 0.38) * 1.45) < 0.28) {
          buf[i] = WHITE;
        } else if (Math.hypot(nx + 0.56, ny + 0.04) < 0.10) {
          buf[i] = ACID[5];
        }
        // Subtle reflected green bottom bounce dot
        if (d > 0.62 && d < 0.76 && ny > 0.45 && Math.abs(nx - 0.18) < 0.22) {
          buf[i] = ACID[4];
        }
      }
    }
    // Crisp dark violet outline around this bubble
    for (let y = minY - 1; y <= maxY + 1; y++) {
      const row = y * N;
      for (let x = minX - 1; x <= maxX + 1; x++) {
        const i = row + x;
        if (occ[i]) {
          out[i] = buf[i];
          occ[i] = 0;
        } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = OUT_V;
        }
      }
    }
  }

  // Rising toxic bubble cluster staggered cleanly so screen stays rich every frame
  // [baseX, baseY, maxR, riseH, offset]
  const bubbles = [
    [52, 106, 24.5, 28, 0],     // Large left purple-acid bubble
    [98, 92, 27.5, 34, 16],     // Hero right-upper bubble
    [76, 126, 17.5, 22, 30],    // Mid lower emerging bubble
    [122, 112, 14.0, 24, 8],    // Right smaller popping bubble
    [39, 70, 15.0, 22, 24],     // Upper-left drifting small bubble
    [68, 50, 13.0, 20, 40]      // Top peeking pop bubble
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Simmering bubbling toxic violet & acid-green miasma puddle along bottom
    for (let y = 122; y <= 144; y++) {
      const ny = (y - 133) / 10.5;
      for (let x = 22; x <= 142; x++) {
        const nx = (x - 82) / 56.0;
        const wobble = Math.sin(nx * 6.0 + ph * 2.0) * 0.08;
        const d = nx * nx + ny * ny + wobble;
        if (d > 1.0) continue;
        const i = y * N + x;
        occ[i] = 1;
        const swirl = Math.sin(nx * 9.0 - ph * 2.0 + ny * 3.0);
        if (d > 0.72) buf[i] = pick(PURPLE, 0.35 - ny * 0.25, x, y, 0.35);
        else buf[i] = swirl > 0.25
          ? pick(ACID, 0.52 + (1 - d) * 0.38, x, y, 0.4)
          : pick(PURPLE, 0.42 + (1 - d) * 0.35, x, y, 0.4);
      }
    }
    for (let y = 120; y <= 146; y++) {
      const row = y * N;
      for (let x = 20; x <= 144; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = buf[i]; occ[i] = 0; }
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = OUT_V;
      }
    }

    // Animate staggered toxic poison bubbles swelling, bobbing, and popping cleanly
    for (let k = 0; k < bubbles.length; k++) {
      const [bx, by, maxR, riseH, off] = bubbles[k];
      const life = ((f + off) % 48) / 48; // 0..1
      const cx = bx + Math.sin(ph + k * 1.7) * 4.0;
      const cy = by - (life - 0.35) * riseH * 0.75;
      if (life > 0.86) {
        const popAmt = (life - 0.86) / 0.14;
        paintBubble(cx, cy, maxR * 0.92, k, popAmt);
      } else {
        // Elastic smooth swell (stays nicely sized during bulk of cycle)
        const swell = life < 0.22 ? 0.52 + (life / 0.22) * 0.48 : 0.92 + Math.sin(life * Math.PI * 2.0) * 0.10;
        paintBubble(cx, cy, maxR * swell, ph + k * 1.3, 0);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_poison_bubbles_hi;
},
function(){
const fx_sleep_zzz_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d) {
    const v = clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function makeRamp(hexes) { return hexes.map(rgb); }

  const CLOUD = makeRamp(["#5c78a8", "#83a2d1", "#adc8eb", "#d2e5f9", "#ecf5ff", "#ffffff"]);
  const MOON = makeRamp(["#a65e18", "#d48524", "#f5b842", "#ffdf78", "#fff6c2"]);
  const OUT_C = rgb("#2b3e66");
  const OUT_M = rgb("#66340c");
  const STAR_W = rgb("#ffffff");
  const STAR_B = rgb("#a8ddff");

  // Reusable puffy dream cloud composer (union of plump overlapping circles with unified smooth shading)
  const occ = new Uint8Array(N * N);
  const cBuf = new Uint32Array(N * N);

  function drawPuffCluster(lobes, outlineCol) {
    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (const [lx, ly, lr] of lobes) {
      minX = Math.min(minX, Math.floor(lx - lr - 1));
      maxX = Math.max(maxX, Math.ceil(lx + lr + 1));
      minY = Math.min(minY, Math.floor(ly - lr - 1));
      maxY = Math.max(maxY, Math.ceil(ly + lr + 1));
    }
    minX = Math.max(10, minX); maxX = Math.min(N - 10, maxX);
    minY = Math.max(10, minY); maxY = Math.min(N - 10, maxY);

    // Compute center & bounds for cohesive overall cloud lighting
    const midY = (minY + maxY) * 0.5;
    const hSpan = Math.max(8, maxY - minY);

    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      for (let x = minX; x <= maxX; x++) {
        let bestDepth = -1;
        let bestNx = 0, bestNy = 0;
        for (let k = 0; k < lobes.length; k++) {
          const [lx, ly, lr] = lobes[k];
          const dx = (x - lx) / lr;
          const dy = (y - ly) / lr;
          const d2 = dx * dx + dy * dy;
          if (d2 <= 1.0) {
            const dep = 1 - d2;
            if (dep > bestDepth) {
              bestDepth = dep;
              bestNx = dx;
              bestNy = dy;
            }
          }
        }
        if (bestDepth < 0) continue;
        const i = row + x;
        occ[i] = 1;
        const nz = Math.sqrt(bestDepth);
        const globalY = (y - midY) / (hSpan * 0.5);
        // Fluffy cream-white upper crest melting into cool pastel periwinkle bottom
        let l = 0.44 + 0.46 * nz - bestNy * 0.16 - bestNx * 0.08 - globalY * 0.24;
        if (globalY < -0.35 && nz > 0.45) l += 0.16;
        cBuf[i] = pick(CLOUD, l, x, y, 0.42);
      }
    }

    // Crisp slate-blue selective outline around unified cloud puff silhouette
    for (let y = minY - 1; y <= maxY + 1; y++) {
      const row = y * N;
      for (let x = minX - 1; x <= maxX + 1; x++) {
        const i = row + x;
        if (occ[i]) {
          out[i] = cBuf[i];
          occ[i] = 0;
        } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = outlineCol;
        }
      }
    }
  }

  function drawMoon(mcx, mcy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rOut = 20.5, rIn = 16.0, shX = 9.5, shY = -3.8;
    const minX = Math.max(12, Math.floor(mcx - 24));
    const maxX = Math.min(N - 12, Math.ceil(mcx + 24));
    const minY = Math.max(12, Math.floor(mcy - 24));
    const maxY = Math.min(N - 12, Math.ceil(mcy + 24));
    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - mcx, dy = y - mcy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const d1 = Math.hypot(lx, ly);
        const d2 = Math.hypot(lx - shX, ly - shY);
        if (d1 <= rOut && d2 >= rIn) {
          const i = row + x;
          occ[i] = 1;
          const nz = Math.sqrt(clamp(1 - (d1 / rOut) ** 2, 0, 1));
          let l = 0.44 + 0.40 * nz - 0.18 * (lx / rOut) - 0.22 * (ly / rOut);
          if (rOut - d1 < 3.0 && lx < 2) l += 0.20;
          cBuf[i] = pick(MOON, l, x, y, 0.35);
        }
      }
    }
    for (let y = minY - 1; y <= maxY + 1; y++) {
      const row = y * N;
      for (let x = minX - 1; x <= maxX + 1; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = cBuf[i]; occ[i] = 0; }
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = OUT_M;
      }
    }
  }

  function drawSpark(cx, cy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, r >> 1) ? STAR_W : col;
      if (cx + k > 2 && cx + k < N - 2) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 2) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // 1) Small dreamy rising thought-bubbles leading diagonally from lower-left (34, 132)
    const b1 = Math.sin(ph) * 2.5;
    const b2 = Math.sin(ph - 0.7) * 3.0;
    const r1 = 9.0 + Math.sin(ph * 2.0) * 1.1;
    const r2 = 13.8 + Math.sin(ph * 2.0 - 0.9) * 1.4;
    drawPuffCluster([[35 + b1 * 0.4, 132 + b1, r1]], OUT_C);
    drawPuffCluster([[54 + b2 * 0.5, 112 + b2, r2]], OUT_C);

    // 2) Pastel golden crescent moon resting gracefully behind left rim of the main cloud
    drawMoon(54 + Math.sin(ph) * 1.6, 54 + Math.sin(ph - 0.5) * 3.2, -0.32 + Math.sin(ph) * 0.14);

    // 3) Fluffy main billowing dream cloud cluster in upper-right drifting gently
    const cxShift = Math.sin(ph - 1.1) * 2.8;
    const cyShift = Math.cos(ph - 0.4) * 3.5;
    const puff = 1.0 + Math.sin(ph * 2.0 - 1.4) * 0.055;
    const mainLobes = [
      [72 + cxShift, 75 + cyShift, 24.5 * puff],
      [99 + cxShift, 60 + cyShift, 28.0 * puff],
      [120 + cxShift, 74 + cyShift, 22.0 * puff],
      [94 + cxShift, 83 + cyShift, 22.5 * puff],
      [110 + cxShift, 82 + cyShift, 19.5 * puff]
    ];
    drawPuffCluster(mainLobes, OUT_C);

    // Soft floating tiny side cloudlet puff
    const scx = 122 + Math.sin(ph + 1.5) * 3.0;
    const scy = 44 + Math.cos(ph + 1.0) * 3.0;
    drawPuffCluster([[scx, scy, 7.2 + Math.sin(ph * 2.0 + 1.2) * 1.2]], OUT_C);

    // Twinkling dreamy soft sparkles drifting gently up-right
    const s1 = f >= 4 && f <= 16 ? [0, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 0][f - 4] : 0;
    const s2 = f >= 20 && f <= 32 ? [0, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 0, 0][f - 20] : 0;
    const s3 = f >= 34 && f <= 46 ? [0, 1, 2, 4, 5, 4, 3, 2, 1, 0, 0, 0, 0][f - 34] : 0;
    drawSpark(84, 30 + Math.round(cyShift * 0.6), s1, MOON[3]);
    drawSpark(130, 102 + Math.round(b2 * 0.7), s2, STAR_B);
    drawSpark(40, 86 + Math.round(b1 * 0.8), s3, STAR_B);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_sleep_zzz_hi;
}
]);
