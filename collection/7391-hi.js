window.pixelBatch("7391-hi",[
function(){
const boss_phase_skull_crown_hi = (() => {
  // 第二形態の燃える王冠ドクロUI　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#260c14"), outM = hex("#45181c"), outL = hex("#732c22");
  const boneR = ["#4f3d47","#735b61","#967d7c","#b9a29b","#d6c4bc","#ebe0da","#f8f1ed","#ffffff"].map(hex);
  const goldR = ["#4f2d10","#7d4a16","#b06e1e","#dc972b","#f6c242","#ffe278","#fff5c2"].map(hex);
  const flameR = ["#2e0814","#5e0e18","#941819","#c92d19","#eb541c","#ff8524","#ffbc38","#ffeb82","#fffce0"].map(hex);
  const rubyR = ["#540c1f","#941630","#d92842","#ff646e","#ffc7cc"].map(hex);
  const saphR = ["#102c59","#1c4e94","#307ed9","#70b8ff","#d4f0ff"].map(hex);
  const emR = ["#0e4a2b","#187a44","#2ab360","#72e896","#d2ffde"].map(hex);
  const socketDark = hex("#180a10");

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.44 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }
  function put(buf, occ, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    buf[i] = col;
    if (occ) occ[i] = 1;
  }

  // Static ivory boss skull + ornate jeweled golden crown (precomputed around center 82, 84)
  const raw = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Skull cranium + cheekbones + jaw (sculpted organic bone SDF!)
  for (let y = 52; y <= 136; y++) {
    for (let x = 44; x <= 120; x++) {
      const dx = x - 82;
      // Wide upper dome cranium + flared cheekbones + narrow upper jaw maxilla
      const dCran = Math.hypot(dx / 30.5, (y - 78) / 26.5) - 1.0;
      const dCheekL = Math.hypot((dx + 19) / 14.5, (y - 96) / 13.5) - 1.0;
      const dCheekR = Math.hypot((dx - 19) / 14.5, (y - 96) / 13.5) - 1.0;
      const dJaw = Math.max(Math.abs(dx) - 19.5 + Math.max(0, y - 118) * 0.42, Math.abs(y - 112) - 17.5);
      const dMax = Math.min(dCran, dCheekL, dCheekR, dJaw / 14.0);
      if (dMax > 0) continue;

      // Subtle cheekbone underside hollow notches for fierce boss silhouette
      if (y > 106 && y < 118 && Math.abs(dx) > 19.5) continue;

      const idx = y * size + x;
      occ[idx] = 1;

      const tx = (smoothNoise(x * 0.19, y * 0.19) - 0.5) * 0.10;
      let nx = dx / 31.0, ny = (y - 84) / 36.0;
      let lum = 0.62 - Math.abs(nx) * 0.30 - ny * 0.22 + tx;
      // Crisp bright ivory brow ridge & cheekbone tops
      if (y > 68 && y < 78 && Math.abs(dx) < 23) lum += 0.20;
      if (y > 92 && y < 103 && Math.abs(dx) > 12 && Math.abs(dx) < 27) lum += 0.18;
      // Shadow right below crown rim band
      if (y < 64) lum -= 0.28 * ((64 - y) / 12);
      // Cheekbone hollow shading under zygomatic arches
      if (y >= 102 && y <= 111 && Math.abs(dx) > 14 && Math.abs(dx) < 24) lum -= 0.32;
      // Subtle cranium fracture line on right temple
      if (y > 60 && y < 76 && Math.abs((x - 99) - (y - 60) * 0.35) < 0.85) lum -= 0.36;

      // Deep menacing orbital eye sockets (left 68,85 / right 96,85)
      const eL = Math.hypot((x - 67) / 10.5, (y - 86) / 9.2);
      const eR = Math.hypot((x - 97) / 10.5, (y - 86) / 9.2);
      // Angry angled brow slash cutting upper inner socket corner
      const browSlashL = (y < 79 + (x - 67) * 0.35) && (x > 55 && x < 79);
      const browSlashR = (y < 79 - (x - 97) * 0.35) && (x > 85 && x < 109);
      if ((eL < 1.0 && !browSlashL) || (eR < 1.0 && !browSlashR)) {
        raw[idx] = socketDark;
        continue;
      }
      // Subtle inner bone socket rim bevel highlight/shadow
      if (eL < 1.18 || eR < 1.18) lum -= 0.18;

      // Inverted heart-shaped nasal cavity
      const nX = Math.abs(dx);
      if (y >= 94 && y <= 107 && nX < 1.2 + (y - 94) * 0.52 && !(y > 103 && nX < 1.3)) {
        raw[idx] = socketDark;
        continue;
      }

      // Upper teeth row & dark interdental grooves (y=115..128, x=65..99)
      if (y >= 115 && y <= 128 && Math.abs(dx) <= 17) {
        const toothW = 6.0;
        const tLocal = ((dx + 24) % toothW);
        const isGap = (tLocal < 1.05) || (y === 128 && Math.abs(tLocal - toothW * 0.5) > 1.8);
        if (isGap || (y === 115 && Math.abs(dx) > 15)) {
          raw[idx] = boneR[0];
        } else {
          const tl = 0.78 - ((y - 115) / 13) * 0.28 - (Math.abs(dx) / 22) * 0.22;
          raw[idx] = pick(boneR, tl, x, y, 0.3);
        }
        continue;
      }

      raw[idx] = pick(boneR, lum, x, y, 0.44);
    }
  }

  // 2. Ornate jeweled golden boss crown seated atop skull (y=24..64)
  for (let y = 24; y <= 65; y++) {
    for (let x = 44; x <= 120; x++) {
      const dx = x - 82;
      // Gently curved lower crown band sitting over brow
      const bandTop = 48 + Math.cos(dx / 38) * -2;
      const bandBot = 62 + Math.cos(dx / 38) * 3;
      const inBand = (y >= bandTop && y <= bandBot && Math.abs(dx) <= 32 - (62 - y) * 0.14);

      // Three bold royal gothic spikes (center tallest at x=82, side flares at x=54 and x=110)
      let inSpike = false;
      let sEdge = 1;
      const cH = 26;
      if (y >= 26 && y <= 50 && Math.abs(dx) <= 11 + (y - 26) * 0.28) {
        const w = 3.5 + (y - 26) * 0.52;
        if (Math.abs(dx) <= w) { inSpike = true; sEdge = 1 - Math.abs(dx) / w; }
      }
      // Left & right flared wing spikes
      for (const sgn of [-1, 1]) {
        const tipX = 82 + sgn * 34;
        const tipY = 31;
        if (y >= tipY && y <= 53) {
          const v = (y - tipY) / (53 - tipY);
          const ctr = tipX - sgn * v * 9;
          const w = 3.2 + v * 9.5;
          if (Math.abs(x - ctr) <= w) { inSpike = true; sEdge = 1 - Math.abs(x - ctr) / w; }
        }
      }
      // Spherical gold finials capping the 3 spike peaks
      const inFinial = (Math.hypot(x - 82, y - 26) < 4.5) ||
                       (Math.hypot(x - 48, y - 31) < 4.0) ||
                       (Math.hypot(x - 116, y - 31) < 4.0);

      if (!inBand && !inSpike && !inFinial) continue;
      const idx = y * size + x;
      occ[idx] = 1;

      const u = (x - 50) / 64;
      let lum = 0.72 - u * 0.26;
      if (inFinial) {
        const fd = Math.min(Math.hypot(x - 82, y - 26), Math.hypot(x - 48, y - 31), Math.hypot(x - 116, y - 31));
        lum = 0.86 - fd * 0.12;
      } else if (inBand) {
        const v = (y - bandTop) / Math.max(1, bandBot - bandTop);
        lum = 0.80 - v * 0.34 - Math.abs(dx) * 0.008;
        if (v < 0.16 || v > 0.84) lum += 0.14; // raised gold fillet rim
        if (v > 0.16 && v < 0.28) lum -= 0.18;
      } else {
        lum = 0.50 + sEdge * 0.42 - u * 0.18;
      }
      raw[idx] = pick(goldR, lum, x, y, 0.36);

      // Embedded crown jewels: center Ruby, side Sapphire & Emerald cabochons!
      const dRuby = Math.hypot((x - 82) / 5.2, (y - 54.5) / 5.8);
      const dSapL = Math.hypot((x - 62) / 3.8, (y - 55.5) / 4.2);
      const dEmR = Math.hypot((x - 102) / 3.8, (y - 55.5) / 4.2);
      if (dRuby <= 1.0) {
        const gl = 0.78 - ((x - 80) + (y - 52)) * 0.09;
        raw[idx] = pick(rubyR, gl, x, y, 0.25);
        if (Math.hypot(x - 80.5, y - 52.5) < 1.3) raw[idx] = rubyR[4];
      } else if (dSapL <= 1.0) {
        raw[idx] = pick(saphR, 0.74 - ((x - 60) + (y - 53)) * 0.1, x, y, 0.25);
      } else if (dEmR <= 1.0) {
        raw[idx] = pick(emR, 0.74 - ((x - 100) + (y - 53)) * 0.1, x, y, 0.25);
      }
    }
  }

  // Selective warm crimson-plum outline for skull & crown
  const skullSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { skullSprite[i] = raw[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        skullSprite[i] = y > 106 ? outD : y < 52 ? outL : outM;
      }
    }
  }

  // Fast precomputed 128x128 tileable noise LUT + 16 roaring flame frames (zero runtime smoothNoise lag!)
  const nSize = 128;
  const nLUT = new Float32Array(nSize * nSize);
  for (let y = 0; y < nSize; y++) {
    for (let x = 0; x < nSize; x++) {
      nLUT[y * nSize + x] = smoothNoise(x * 0.125, y * 0.125);
    }
  }
  function fastNoise(x, y) {
    const ix = (Math.floor(x * 8) & 127);
    const iy = (Math.floor(y * 8) & 127);
    return nLUT[(iy << 7) | ix];
  }

  const totalFrames = 48;
  const flameCache = [];
  const fCount = 16; // 16 unique fiery cycles smoothly cycled across 48 frames (3 ticks each -> crisp 4Hz fire roar!)
  for (let fi = 0; fi < fCount; fi++) {
    const fBuf = new Uint32Array(size * size);
    const fOcc = new Uint8Array(size * size);
    const fPhase = (fi / fCount) * Math.PI * 2;
    const tOff = fi * 0.8;
    for (let y = 16; y <= 142; y++) {
      const normY = (142 - y) / 126; // 0 bottom -> 1 top tip
      for (let x = 18; x <= 146; x++) {
        const dx = (x - 82) / 57;
        const adx = Math.abs(dx);
        const n1 = fastNoise(x * 0.08 + Math.sin(fPhase) * 0.5, y * 0.07 + tOff * 0.35);
        const n2 = fastNoise(x * 0.16 - tOff * 0.14, y * 0.13 + tOff * 0.55);
        // Dramatic jagged roaring crimson flame horns flanking both sides & rising behind crown!
        const horn = Math.exp(-Math.pow((adx - 0.72) * 3.8, 2)) * 0.44 * (0.65 + 0.35 * Math.sin(fPhase * 2 + (dx > 0 ? 1.1 : 0)));
        const tipMax = 0.78 + horn - Math.max(0, adx - 0.86) * 2.2 + (n1 - 0.5) * 0.28;
        const baseWidth = Math.pow(1 - normY * 0.68, 0.50) * 1.02 + Math.sin(normY * 9 + fPhase) * 0.06;
        const edgeDist = adx - (baseWidth + (n1 - 0.5) * 0.32 + (n2 - 0.5) * 0.16);
        if (edgeDist > 0 || normY > tipMax) continue;
        if (y > 134 && adx > 0.74) continue;
        const idx = y * size + x;
        fOcc[idx] = 1;
        // Rich deep crimson outer tongues, blazing orange-amber inner core near skull!
        const inner = Math.max(0, 1 - adx * 0.95);
        const heat = clamp(0.10 + (-edgeDist * 0.85) * 0.62 + inner * 0.30 + (1 - normY) * 0.26 + (n2 - 0.5) * 0.24, 0, 1);
        fBuf[idx] = pick(flameR, heat, x, y, 0.42);
      }
    }
    // Deep crimson outer outline around roaring flames
    const outBuf = new Uint32Array(size * size);
    for (let y = 15; y < 144; y++) {
      for (let x = 17; x < 148; x++) {
        const i = y * size + x;
        if (fOcc[i]) { outBuf[i] = fBuf[i]; continue; }
        if (fOcc[i - 1] || fOcc[i + 1] || fOcc[i - size] || fOcc[i + size]) {
          outBuf[i] = flameR[0];
        }
      }
    }
    flameCache.push(outBuf);
  }

  return function(frame = 0) {
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const phase = (t / totalFrames) * Math.PI * 2;
    // Ultra-fast blit of precomputed roaring layered flame aura!
    data.set(flameCache[Math.floor(t / 3) % fCount]);

    // 2. Boss intimidating tremor shake & eye flash pulse!
    const flashWin = (t >= 18 && t <= 30) ? Math.sin(((t - 18) / 12) * Math.PI) : 0;
    const shakeX = flashWin > 0.25 ? ((t % 2 === 0) ? 2 : -2) : Math.round(Math.sin(phase * 2) * 0.6);
    const shakeY = Math.round(Math.sin(phase) * 2.2) + (flashWin > 0.5 ? -1 : 0);

    // Blit skull + jeweled crown over flame aura
    for (let y = 16; y < size - 12; y++) {
      const sy = y - shakeY;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 32; x < size - 32; x++) {
        const sx = x - shakeX;
        if (sx < 0 || sx >= size) continue;
        const c = skullSprite[srcRow + sx];
        if (c) data[dstRow + x] = c;
      }
    }

    // 3. Menacing glowing red pupils + sharp crimson lens flare inside eye sockets!
    const eyePulse = 0.45 + 0.55 * flashWin;
    for (const ex of [67 + shakeX, 97 + shakeX]) {
      const ey = 86 + shakeY;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.3 + eyePulse * 1.4) {
            const px = ex + dx, py = ey + dy;
            if (px >= 0 && px < size && py >= 0 && py < size) {
              data[py * size + px] = d < 1.3 ? (flashWin > 0.35 ? flameR[8] : flameR[5]) : (d < 2.5 ? flameR[3] : flameR[2]);
            }
          }
        }
      }
      // Sharp horizontal glare cross flare on peak boss flash!
      if (flashWin > 0.3) {
        const len = Math.round(7 + flashWin * 9);
        for (let k = -len; k <= len; k++) {
          const px = ex + k;
          if (px >= 20 && px < size - 20) {
            data[ey * size + px] = Math.abs(k) < 4 ? flameR[8] : Math.abs(k) < 8 ? flameR[5] : flameR[3];
          }
        }
        for (let k = -4; k <= 4; k++) {
          data[(ey + k) * size + ex] = Math.abs(k) < 2 ? flameR[8] : flameR[5];
        }
      }
    }

    // Tiny rising drifting embers around crown sides
    for (let i = 0; i < 6; i++) {
      const u = ((t / totalFrames) + i * 0.17) % 1;
      const sx = Math.round((i % 2 === 0 ? 34 : 130) + Math.sin(u * Math.PI * 2 + i) * 7);
      const sy = Math.round(118 - u * 84);
      if (sx > 18 && sx < size - 18 && sy > 18 && sy < 140) {
        data[sy * size + sx] = u < 0.3 ? flameR[7] : u < 0.6 ? flameR[5] : flameR[3];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boss_phase_skull_crown_hi;
},
function(){
const dual_battery_charger_bay_hi = (() => {
  // 充電池が二本並ぶ急速充電器　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#181e2b"), outM = hex("#2f3b4f"), outL = hex("#586880");
  const bodyR = ["#7a8799","#9aa6b8","#bcc6d4","#d8e0ea","#ecf1f7","#f8fafd","#ffffff"].map(hex);
  const bayR = ["#12161f","#1b2230","#262f42","#354057","#495670"].map(hex);
  const steelR = ["#394554","#556478","#78889e","#9fb0c4","#cad6e2","#edf3f8"].map(hex);
  const greenR = ["#0d4227","#15663b","#1e8f51","#2db868","#59d98b","#9df0ba","#d7fae2"].map(hex);
  const goldR = ["#6e450c","#9e6712","#cf8f1a","#edb526","#ffd447","#ffe788","#fff6c7"].map(hex);
  const ledOff = hex("#25303d");
  const ledGreen = [hex("#1f7d40"), hex("#47e378"), hex("#b5ffd0")];
  const ledAmber = [hex("#a66310"), hex("#ffbc2b"), hex("#fff0a8")];

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.42 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }
  function put(buf, occ, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    buf[i] = col;
    if (occ) occ[i] = 1;
  }

  // Static charger chassis (x=31..133 = 103px, y=19..145 = 127px -> ~77% occupancy!)
  const raw = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function roundRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Subtle floor shadow under base
  for (let x = 34; x <= 130; x++) {
    for (let y = 143; y <= 145; y++) {
      if (y === 145 && (x < 40 || x > 124)) continue;
      if ((x + y) % 2 === 0 || y < 144) put(raw, occ, x, y, hex("#161b24"));
    }
  }

  // Matte pearl-white rounded charger body
  for (let y = 18; y <= 144; y++) {
    for (let x = 31; x <= 133; x++) {
      const d = roundRectDist(x, y, 31, 18, 133, 144, 14);
      if (d > 0) continue;
      const u = (x - 31) / 102, v = (y - 18) / 126;
      const tex = (smoothNoise(x * 0.25, y * 0.25) - 0.5) * 0.05;
      let lum = 0.86 - u * 0.20 - v * 0.14 + tex;
      // Molded edge bevel highlight / shadow
      if (d > -3.5) lum += (u + v < 1.0 ? 0.10 : -0.18);
      if (y >= 136) lum -= 0.16; // slightly recessed bottom foot bevel
      // Subtle molded ventilation vents on bottom outer sides
      if (y >= 134 && y <= 139 && ((x >= 44 && x <= 56) || (x >= 108 && x <= 120)) && x % 3 === 0) {
        lum = 0.24;
      }
      put(raw, occ, x, y, pick(bodyR, lum, x, y, 0.34));
    }
  }

  // Recessed dark upper LED indicator panel (x=40..124, y=27..52)
  for (let y = 27; y <= 52; y++) {
    for (let x = 40; x <= 124; x++) {
      const d = roundRectDist(x, y, 40, 27, 124, 52, 5);
      if (d > 0) continue;
      const v = (y - 27) / 25;
      let lum = 0.22 + v * 0.18;
      if (y <= 29 || x <= 42) lum = 0.06;
      if (y >= 51) lum = 0.44;
      put(raw, occ, x, y, pick(bayR, lum, x, y, 0.3));
    }
  }
  // Golden lightning bolt emblem in center of upper display panel
  const boltPts = [
    [84, 32], [80, 39], [83, 39], [79, 47], [85, 38], [82, 38]
  ];
  for (let y = 32; y <= 47; y++) {
    const f = (y - 32) / 15;
    let xMin = 82, xMax = 83;
    if (f < 0.45) { xMin = 82 - f * 8; xMax = 85 - f * 6; }
    else if (f < 0.52) { xMin = 78; xMax = 86; }
    else { xMin = 81 - (f - 0.5) * 4; xMax = 85 - (f - 0.5) * 12; }
    for (let x = Math.floor(xMin); x <= Math.ceil(xMax); x++) {
      put(raw, occ, x, y, y < 39 ? goldR[5] : goldR[3]);
    }
  }

  // Deep recessed twin battery bay cavity (x=40..124, y=57..131)
  for (let y = 57; y <= 131; y++) {
    for (let x = 40; x <= 124; x++) {
      const d = roundRectDist(x, y, 40, 57, 124, 131, 6);
      if (d > 0) continue;
      // Molded dividing ridge between left & right battery slots
      if (x >= 79 && x <= 85) {
        const ru = (x - 79) / 6;
        put(raw, occ, x, y, pick(bodyR, 0.72 - ru * 0.30 - ((y - 57) / 74) * 0.14, x, y, 0.32));
        continue;
      }
      const inLeft = x < 79;
      const sx0 = inLeft ? 43 : 88;
      const u = (x - sx0) / 34;
      let lum = 0.08 + Math.sin(u * Math.PI) * 0.22;
      if (y < 62) lum -= 0.06;
      put(raw, occ, x, y, pick(bayR, lum, x, y, 0.35));
    }
  }

  // Helper to draw cylindrical metallic AA rechargeable battery with glossy shading & cap rings!
  function drawBattery(x0, x1, y0, y1, ramp) {
    const cx = (x0 + x1) * 0.5;
    const rad = (x1 - x0) * 0.5;
    // Spring contact plate above positive terminal
    for (let x = x0 + 6; x <= x1 - 6; x++) {
      put(raw, occ, x, y0 - 6, steelR[3]);
      put(raw, occ, x, y0 - 5, steelR[1]);
    }
    // Raised positive steel button cap (`+`)
    for (let y = y0 - 4; y <= y0 + 1; y++) {
      for (let x = Math.round(cx - 7); x <= Math.round(cx + 7); x++) {
        const u = (x - (cx - 7)) / 14;
        put(raw, occ, x, y, pick(steelR, 0.35 + Math.sin(u * Math.PI * 0.85) * 0.58, x, y, 0.25));
      }
    }
    // Negative contact spring plate below cell
    for (let x = x0 + 5; x <= x1 - 5; x++) {
      put(raw, occ, x, y1 + 1, steelR[1]);
      put(raw, occ, x, y1 + 2, steelR[4]);
    }
    // Main metallic AA cylindrical body
    for (let y = y0 + 1; y <= y1; y++) {
      const v = (y - y0) / (y1 - y0);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rad; // -1..1
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        // Classic crisp cylindrical specular band on left-front curve!
        const spec = Math.exp(-Math.pow((nx + 0.34) * 3.8, 2)) * 0.42;
        const base = 0.20 + nz * 0.56 - nx * 0.14 + spec;
        // Top & bottom silver shoulder crimp bands
        if (y <= y0 + 6 || y >= y1 - 6) {
          put(raw, occ, x, y, pick(steelR, base, x, y, 0.3));
        } else if (y >= y0 + 25 && y <= y0 + 28) {
          // Crisp silver graphic accent collar stripe
          put(raw, occ, x, y, pick(bodyR, 0.38 + nz * 0.55 + spec * 0.5, x, y, 0.25));
        } else {
          put(raw, occ, x, y, pick(ramp, base, x, y, 0.38));
        }
      }
    }
    // Crisp `+` mark on upper half & `-` mark near bottom of battery label
    const pY = y0 + 16;
    for (let k = -3; k <= 3; k++) {
      put(raw, occ, Math.round(cx + k), pY, hex("#ffffff"));
      put(raw, occ, Math.round(cx), pY + k, hex("#ffffff"));
    }
    const mY = y1 - 16;
    for (let k = -3; k <= 3; k++) {
      put(raw, occ, Math.round(cx + k), mY, hex("#ffffff"));
    }
  }

  // Left AA battery (Green) & Right AA battery (Golden Yellow)
  drawBattery(48, 74, 65, 126, greenR);
  drawBattery(90, 116, 65, 126, goldR);

  // Subtle decorative bottom corner brand notch on charger white frame
  for (let x = 72; x <= 92; x++) {
    put(raw, occ, x, 136, bodyR[2]);
    put(raw, occ, x, 137, bodyR[5]);
  }

  // Selective navy-charcoal outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = raw[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 122 ? outD : y < 38 ? outL : outM;
      }
    }
  }

  // Draw glowing LED bar segment (bottom-to-top sequential charge bars in upper panel!)
  function drawLedSeg(x0, y0, x1, y1, on, pal) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!on) {
          data[y * size + x] = (y === y0 || x === x0) ? ledOff : hex("#18212b");
        } else {
          const core = (y === y0 + 1 && x > x0 && x < x1);
          data[y * size + x] = core ? pal[2] : (y === y0 || y === y1 ? pal[0] : pal[1]);
        }
      }
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    // 0..35 lights segments bottom-to-top (4 levels per cell), 36..47 holds FULL steady glow with crisp shimmer!
    let level = 0;
    if (t < 8) level = 1;
    else if (t < 16) level = 2;
    else if (t < 24) level = 3;
    else level = 4;

    const fullPulse = (t >= 28 && t < 44 && (t % 6 < 3));

    // Left green LED stack (x=47..72, 4 horizontal bars rising from bottom y=46 up to y=31!)
    for (let s = 0; s < 4; s++) {
      const yTop = 46 - s * 5;
      const lit = s < level;
      const pal = (level === 4 && fullPulse) ? [ledGreen[1], ledGreen[2], hex("#ffffff")] : ledGreen;
      drawLedSeg(47, yTop, 72, yTop + 3, lit, pal);
    }
    // Right amber/yellow LED stack (x=92..117, lags by ~2 frames for lively rapid charge feel!)
    const levelR = t < 5 ? 1 : t < 13 ? 2 : t < 21 ? 3 : 4;
    for (let s = 0; s < 4; s++) {
      const yTop = 46 - s * 5;
      const lit = s < levelR;
      const pal = (levelR === 4 && fullPulse) ? [ledAmber[1], ledAmber[2], hex("#ffffff")] : ledAmber;
      drawLedSeg(92, yTop, 117, yTop + 3, lit, pal);
    }

    // Subtle sheen gliding vertically along the metallic batteries
    const shineY = 72 + Math.round(((t / totalFrames) * 46));
    for (const bx of [54, 96]) {
      if (shineY > 72 && shineY < 118 && shineY !== 90 && shineY !== 91 && shineY !== 92 && shineY !== 93) {
        data[shineY * size + bx] = hex("#ffffff");
        data[shineY * size + bx + 1] = hex("#ffffff");
      }
    }

    // Twin small power pips beneath each bay (green when full!)
    const pipL = level === 4 ? ledGreen[1] : ledAmber[1];
    const pipR = levelR === 4 ? ledGreen[1] : ledAmber[1];
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        data[(135 + dy) * size + (58 + dx)] = (dy === 1 && dx >= 1 && dx <= 3) ? hex("#ffffff") : pipL;
        data[(135 + dy) * size + (100 + dx)] = (dy === 1 && dx >= 1 && dx <= 3) ? hex("#ffffff") : pipR;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dual_battery_charger_bay_hi;
},
function(){
const porcelain_spoon_rest_hi = (() => {
  // 青い花柄の陶器お玉置き　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1b2a4d"), outM = hex("#2e487a"), outL = hex("#587bb5");
  const porcR = ["#7a93bd","#9cb3d6","#bfd1ea","#dce7f5","#edf3fb","#f7fafd","#ffffff"].map(hex);
  const cobaltR = ["#162c69","#1f4396","#2b62c4","#4787e8","#7cb0f7"].map(hex);

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.36 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }

  // Diagonal graceful porcelain spoon rest: wide concave bowl at bottom-left, handle up-right!
  // Rotated axis angle = -0.78 rad (~ -45 degrees) centered around (80, 82)
  const cx = 82, cy = 82;
  const ang = -0.785;
  const cos = Math.cos(-ang), sin = Math.sin(-ang);

  function spoonSDF(sx, sy) {
    const vx = sx - cx, vy = sy - cy;
    // u runs along handle (+u right-up to handle tip, -u down-left into bowl center)
    const u = vx * cos - vy * sin;
    const v = vx * sin + vy * cos;
    // Bowl oval centered at u = -29, width 38, length 44 (scaled cleanly to ~79% occupancy!)
    const dBowl = (Math.hypot((u + 29) / 40.5, v / 34.5) - 1.0) * 34.5;
    // Handle tapering gracefully up to u = +71, rounded cap tip!
    const tH = clamp((u + 10) / 81.0, 0, 1);
    const halfW = 12.0 + tH * 4.8 + Math.pow(tH, 3.0) * 1.4;
    const tipCap = Math.hypot(Math.max(0, u - 59.0), v) - 15.0;
    const dHandle = Math.min(Math.max(Math.abs(v) - halfW, u - 60.0, -12.0 - u), Math.max(tipCap, 48.0 - u));
    // Smooth union neck joining bowl to handle
    const dMain = smin(dBowl, dHandle, 13.0);
    // Small hanging eyelet hole near rounded handle tip (u = +59, v = 0)
    const dHole = Math.hypot(u - 59.0, v) - 4.0;
    return { d: dMain, dHole, u, v, dBowl };
  }

  // Delicate cobalt-blue hand-painted botanical blossom helper
  function flowerMask(u, v, fu, fv, scale) {
    const dx = (u - fu) / scale;
    const dy = (v - fv) / scale;
    const r = Math.hypot(dx, dy);
    if (r > 1.35) return 0; // 0 none, 1 petal, 2 deep center dot
    if (r < 0.25) return 2;
    const a = Math.atan2(dy, dx);
    const petal = 0.56 + 0.42 * Math.cos(a * 5.0);
    return r <= petal ? 1 : 0;
  }

  function leafMask(u, v, lu, lv, angL, len, wid) {
    const dx = u - lu, dy = v - lv;
    const lx = dx * Math.cos(angL) + dy * Math.sin(angL);
    const ly = -dx * Math.sin(angL) + dy * Math.cos(angL);
    return (lx * lx) / (len * len) + (ly * ly) / (wid * wid) <= 1;
  }

  // Precompute porcelain body + ceramic thickness side + painted cobalt floral pattern
  const raw = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const uvArr = new Float32Array(size * size * 2);

  // Subtle drop shadow directly under bowl & handle base
  for (let y = 14; y <= 152; y++) {
    for (let x = 14; x <= 152; x++) {
      const s = spoonSDF(x - 3, y - 5);
      if (s.d <= 0 && s.dHole > 0) {
        if ((x + y) % 2 === 0) {
          raw[y * size + x] = hex("#1b2438");
          occ[y * size + x] = 1;
        }
      }
    }
  }

  for (let y = 12; y <= 152; y++) {
    for (let x = 12; x <= 152; x++) {
      const s = spoonSDF(x, y);
      // Side ceramic thickness lip offset lower-right (+4y, +2x)
      const sSide = spoonSDF(x - 1.5, y - 4.2);

      if (s.d <= 0 && s.dHole > 0) {
        const idx = y * size + x;
        occ[idx] = 1;
        const u = s.u, v = s.v;
        uvArr[idx * 2] = u;
        uvArr[idx * 2 + 1] = v;

        // Concave glazed bowl shading (deepest cool porcelain blue-white on upper-left wall, bright bottom-right catch!)
        const inBowl = clamp(1 - Math.hypot((u + 26) / 33, v / 28), 0, 1);
        const rimProx = clamp((-s.d) / 5.5, 0, 1);
        let lum = 0.78 - inBowl * 0.14 + (v < 0 ? -0.10 : 0.08) + (u < -26 ? -0.06 : 0.06);
        if (rimProx < 0.7) lum += 0.12; // raised rounded porcelain edge rim
        // Handle subtle convex center ridge shading
        if (u > 6) {
          lum = 0.80 - Math.abs(v) * 0.015 + (v < 0 ? 0.08 : -0.10);
        }
        // Subtle blue ceramic lip border rim painted right around edge!
        if (s.d > -3.0) {
          raw[idx] = pick(cobaltR, 0.56 - (v / 32) * 0.20, x, y, 0.25);
          continue;
        }
        // Fine inner cobalt pin-line inset inside rim
        if (s.d > -5.6 && s.d <= -4.4) {
          raw[idx] = pick(porcR, 0.50, x, y, 0.25);
          continue;
        }

        // Hand-painted cobalt blue blossoms, leaves, vine & tiny porcelain dots!
        const f1 = flowerMask(u, v, -31, -4, 11.5);   // main center blossom inside bowl
        const f2 = flowerMask(u, v, -15, 11, 7.2);    // smaller lower-right blossom
        const f3 = flowerMask(u, v, -41, 13, 6.2);    // delicate lower-left blossom
        const f4 = flowerMask(u, v, 24, -1, 7.2);     // handle blossom!
        const f5 = flowerMask(u, v, 42, 2, 4.8);      // tiny top handle bud
        const fHit = f1 || f2 || f3 || f4 || f5;

        const leafHit = leafMask(u, v, -19, -11, -0.5, 6.2, 2.8) ||
                        leafMask(u, v, -42, -13, 0.7, 5.8, 2.6) ||
                        leafMask(u, v, -24, 16, 0.4, 5.2, 2.4) ||
                        leafMask(u, v, 11, 3, -0.4, 5.8, 2.3) ||
                        leafMask(u, v, 34, -4, 0.5, 5.0, 2.1);

        // Delicate cobalt vine stem curving up handle
        const stem = (u > -18 && u < 44 && Math.abs(v - Math.sin(u * 0.14) * 3.8) < 0.95);
        // Scattered traditional Japanese sometsuke polka dots
        const dotHit = Math.hypot(u + 46, v - 1) < 1.8 ||
                       Math.hypot(u + 16, v + 14) < 1.5 ||
                       Math.hypot(u + 34, v + 18) < 1.4 ||
                       Math.hypot(u - 3, v - 4) < 1.4 ||
                       Math.hypot(u - 48, v + 5) < 1.3;

        if (fHit === 2) {
          raw[idx] = cobaltR[0];
        } else if (fHit === 1) {
          raw[idx] = pick(cobaltR, 0.46 + (Math.hypot(u + 31, v + 4) * 0.02), x, y, 0.35);
        } else if (leafHit) {
          raw[idx] = pick(cobaltR, 0.62 - (v * 0.01), x, y, 0.32);
        } else if (stem || dotHit) {
          raw[idx] = cobaltR[1];
        } else {
          raw[idx] = pick(porcR, lum, x, y, 0.38);
        }
      } else if (sSide.d <= 0 && s.d > 0) {
        // Thick porcelain underside rim curved wall (gives gorgeous ceramic heft!)
        const idx = y * size + x;
        occ[idx] = 1;
        raw[idx] = pick(porcR, 0.24 + (sSide.u < 0 ? 0.12 : 0.04) - (s.d * 0.03), x, y, 0.38);
      }
    }
  }

  // Selective cobalt-navy porcelain outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = raw[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? outD : y < 58 ? outL : outM;
      }
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const uAnim = t / totalFrames;

    // Glossy pure-white curved ceramic highlight glides gracefully from bowl tip up handle!
    const sweepU = -82 + uAnim * 174;
    for (let y = 12; y <= 150; y++) {
      for (let x = 12; x <= 150; x++) {
        const idx = y * size + x;
        if (!occ[idx]) continue;
        const u = uvArr[idx * 2];
        const v = uvArr[idx * 2 + 1];
        if (u === 0 && v === 0) continue;
        const dist = Math.abs(u - sweepU + v * 0.38);
        if (dist < 11.5) {
          const core = dist < 4.2;
          if (core) {
            data[idx] = porcR[6];
          } else if (dist < 8.0 && ((x + y) & 1) === 0) {
            data[idx] = porcR[5];
          }
        }
      }
    }

    // Crisp twinkling glaze sparkle on bowl curve & handle rim
    const drawStar = (sx, sy, rad) => {
      if (sx < 14 || sx >= size - 14 || sy < 14 || sy >= size - 14) return;
      data[sy * size + sx] = hex("#ffffff");
      for (let k = 1; k <= rad; k++) {
        const c = k === 1 ? hex("#ffffff") : porcR[4];
        data[(sy - k) * size + sx] = c;
        data[(sy + k) * size + sx] = c;
        data[sy * size + (sx - k)] = c;
        data[sy * size + (sx + k)] = c;
      }
    };
    if (t >= 10 && t <= 22) {
      drawStar(58, 92, (t > 14 && t < 18) ? 3 : 2);
    }
    if (t >= 32 && t <= 44) {
      drawStar(112, 48, (t > 36 && t < 40) ? 2 : 1);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return porcelain_spoon_rest_hi;
},
function(){
const suburban_mail_news_post_hi = (() => {
  // 門柱に並ぶ赤い新聞と郵便受け　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1d1620"), outM = hex("#3a232a"), outL = hex("#613638");
  const redR = ["#4a0f1c","#781827","#a8232f","#d1363d","#ea5453","#fa8078","#ffbab0","#ffe6e2"].map(hex);
  const postR = ["#6f7b8f","#92a0b5","#b8c5d6","#d8e1ed","#eef3f8","#ffffff"].map(hex);
  const concR = ["#39404d","#505869","#6a7485","#8792a3","#a8b2c2"].map(hex);
  const grassR = ["#1b472b","#276938","#3a9147","#5cb858","#8ad975"].map(hex);
  const paperR = ["#7c828f","#a5adba","#cbd2dc","#e7ebf2","#f8fafe"].map(hex);
  const brassR = ["#5a3b14","#96641f","#cfa030","#f5d15f"].map(hex);

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.42 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }
  function put(buf, occ, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    buf[i] = col;
    if (occ) occ[i] = 1;
  }

  // Static mailbox + newspaper cylinder + white post + concrete base
  // Occupancy roughly x=38..126, y=22..145 (124px -> ~76% to 80% with flag!)
  const raw = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Subtle floor shadow beneath plinth
  for (let x = 58; x <= 106; x++) {
    for (let y = 143; y <= 145; y++) {
      if ((x + y) % 2 === 0 || y < 144) put(raw, occ, x, y, hex("#16161f"));
    }
  }

  // Stepped concrete plinth footing base (x=62..100, y=132..144)
  for (let y = 132; y <= 144; y++) {
    const half = y < 137 ? 15 : 19;
    for (let x = 81 - half; x <= 81 + half; x++) {
      const tex = (smoothNoise(x * 0.35, y * 0.35) - 0.5) * 0.14;
      let lum = 0.62 - ((y - 132) / 12) * 0.28 + tex;
      if (y === 132 || y === 137) lum += 0.16;
      put(raw, occ, x, y, pick(concR, lum, x, y, 0.38));
    }
  }
  // Cute small green grass tufts flanking plinth corners
  const tufts = [[61, 141], [64, 142], [67, 143], [96, 142], [99, 141], [102, 140]];
  for (let i = 0; i < tufts.length; i++) {
    const [tx, ty] = tufts[i];
    for (let k = 0; k < 5; k++) {
      const lean = (i < 3 ? -1 : 1) * (k > 2 ? 1 : 0);
      put(raw, occ, tx + lean, ty - k, grassR[Math.min(4, 1 + Math.floor(k * 0.7))]);
    }
  }

  // Tall clean white painted wooden/metal post (x=73..89, y=58..133)
  for (let y = 58; y <= 133; y++) {
    for (let x = 73; x <= 89; x++) {
      const u = (x - 73) / 16;
      const g = (smoothNoise(x * 0.45, y * 0.1) - 0.5) * 0.08;
      let lum = 0.88 - u * 0.34 + g;
      if (y >= 67 && y <= 72) lum -= 0.18; // AO shadow under mailbox!
      if (y >= 98 && y <= 104) lum -= 0.22; // AO shadow under news tube!
      if (x === 73) lum += 0.08;
      if (x >= 87) lum -= 0.16;
      put(raw, occ, x, y, pick(postR, lum, x, y, 0.34));
    }
  }
  // Supporting bracket flanges holding mailbox & newspaper tube onto post
  for (let x = 56; x <= 104; x++) {
    put(raw, occ, x, 68, postR[1]); put(raw, occ, x, 69, postR[3]);
    put(raw, occ, x, 102, postR[1]); put(raw, occ, x, 103, postR[3]);
  }

  // LOWER RED CYLINDRICAL NEWSPAPER TUBE (x=49..109, y=82..103)
  for (let y = 80; y <= 103; y++) {
    for (let x = 50; x <= 109; x++) {
      const cyT = 91.5, rT = 10.5;
      const dy = (y - cyT) / rT;
      if (Math.abs(dy) > 1.0) continue;
      // Rounded right back dome cap
      if (x > 100 && Math.hypot((x - 100) / 9, dy) > 1.0) continue;
      // Left open mouth rim ellipse
      const leftEdge = 54 + Math.sqrt(Math.max(0, 1 - dy * dy)) * -4.2;
      if (x < leftEdge) continue;
      const nz = Math.sqrt(Math.max(0, 1 - dy * dy));
      const spec = Math.exp(-Math.pow((dy + 0.44) * 3.8, 2)) * 0.36;
      let lum = 0.24 + nz * 0.48 - dy * 0.18 + spec;
      // Slight chrome rib band wrapping tube body
      if (x === 72 || x === 73 || x === 90 || x === 91) lum -= 0.14;
      put(raw, occ, x, y, pick(redR, lum, x, y, 0.38));
    }
  }
  // Dark shadowed interior opening of newspaper tube on left side (x=47..56, y=81..102)
  for (let y = 82; y <= 101; y++) {
    for (let x = 47; x <= 57; x++) {
      const dx = (x - 53) / 5.5, dy = (y - 91.5) / 9.2;
      if (dx * dx + dy * dy <= 1.0) {
        put(raw, occ, x, y, redR[0]);
      }
    }
  }

  // UPPER ENAMELED RED RURAL MAILBOX (x=45..112, y=34..69)
  for (let y = 34; y <= 69; y++) {
    for (let x = 46; x <= 112; x++) {
      // Classic arched rural mailbox profile: curved dome roof on left face (x=46..68), extending back-right to x=112!
      const inBackRect = (x >= 62 && x <= 111 && y >= 34 && y <= 68);
      const archCx = 62, archCy = 49, archR = 15.5;
      const inArch = (x < 62 && (y >= 49 || Math.hypot(x - archCx, y - archCy) <= archR) && y <= 68);
      // Tapered back right rear rounded corner
      if (x > 106 && y < 40 && Math.hypot(x - 106, y - 40) > 6) continue;
      if (!inBackRect && !inArch) continue;

      if (x < 68 && (y < 49 ? Math.hypot(x - 62, y - 49) <= 15.5 : x >= 47)) {
        // Front arched curved mailbox door panel (slightly shaded facing left)
        const v = (y - 34) / 34;
        let lum = 0.56 - v * 0.24;
        if (x <= 49 || (y < 49 && Math.hypot(x - 62, y - 49) > 13.5)) lum += 0.22; // crisp enamel rim highlight
        if (x >= 64 && x <= 66) lum -= 0.22; // door seam groove
        put(raw, occ, x, y, pick(redR, lum, x, y, 0.36));
        continue;
      }

      // Curved enameled glossy side + arched roof panel!
      const rNorm = clamp((y - 34) / 34, 0, 1);
      const spec = Math.exp(-Math.pow((rNorm - 0.16) * 5.2, 2)) * 0.36;
      let lum = 0.68 - rNorm * 0.36 + spec - ((x - 68) / 48) * 0.10;
      // Subtle molded roof overhang lip
      if (y === 34 || y === 35) lum += 0.16;
      if (y >= 65) lum -= 0.20;
      put(raw, occ, x, y, pick(redR, lum, x, y, 0.40));
    }
  }
  // Crisp white mailbox address plate & embossed brass handle/rivets
  for (let y = 51; y <= 57; y++) {
    for (let x = 74; x <= 96; x++) {
      if (y === 51 || y === 57 || x === 74 || x === 96) put(raw, occ, x, y, redR[1]);
      else put(raw, occ, x, y, (y === 54 && x >= 78 && x <= 92 && x % 2 === 0) ? concR[1] : postR[5]);
    }
  }
  // Brass knob & latch clip on left front door
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) put(raw, occ, 57 + dx, 48 + dy, dy + dx < 0 ? brassR[3] : brassR[1]);
    }
  }

  // Subtle brass hinge rivets along side base
  put(raw, occ, 71, 65, brassR[2]);
  put(raw, occ, 102, 65, brassR[2]);

  // Selective warm plum-brown outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = raw[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? outD : y < 48 ? outL : outM;
      }
    }
  }

  // Draw red signal flag pivoting up cleanly from brass bolt at (104, 52)
  function drawSignalFlag(ang) {
    // ang = 0 horizontal resting right, ang = -Math.PI/2 standing straight up!
    const px = 103, py = 52;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    // Flag arm pole length 26px + crisp pennant banner at tip!
    for (let along = 0; along <= 27; along++) {
      const isHead = (along >= 17);
      const wTop = isHead ? 9.5 : 2.1;
      const wBot = isHead ? -1.5 : -2.1;
      for (let across = Math.floor(wBot); across <= Math.ceil(wTop); across++) {
        const sx = Math.round(px + ux * along + nx * across);
        const sy = Math.round(py + uy * along + ny * across);
        if (sx < 14 || sx >= size - 14 || sy < 14 || sy >= size - 14) continue;
        const edge = (across === Math.floor(wBot) || across === Math.ceil(wTop) || along === 27 || (isHead && along === 17));
        const col = edge ? outM : (across > 3 ? redR[5] : across > 0 ? redR[4] : redR[2]);
        data[sy * size + sx] = col;
      }
    }
    // Pivot brass rivet
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) {
          data[(py + dy) * size + (px + dx)] = (dx + dy < 0) ? brassR[3] : brassR[1];
        }
      }
    }
  }

  // Draw rolled newsprint paper protruding leftward out of newspaper tube, fluttering gently!
  function drawRolledPaper(flutter) {
    for (let x = 33; x <= 56; x++) {
      const u = (56 - x) / 23; // 0 inside tube -> 1 tip sticking out left
      const bend = flutter * u * u * 3.0;
      const yTop = Math.round(85 + bend);
      const yBot = Math.round(97 + bend * 0.7);
      const yMid = (yTop + yBot) * 0.5;
      const rEnd = (yBot - yTop) * 0.5;
      for (let y = yTop; y <= yBot; y++) {
        if (x < 18 || x >= size - 18 || y < 18 || y >= size - 18) continue;
        // Cozy rounded spiral tube cap on left tip!
        if (x < 39 && Math.hypot((x - 39) / 6.0, (y - yMid) / rEnd) > 1.0) continue;
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        const onCapEdge = (x < 39 && Math.hypot((x - 39) / 6.0, (y - yMid) / rEnd) > 0.84);
        if (onCapEdge || y === yTop || y === yBot) {
          data[y * size + x] = outM;
        } else if (x < 42) {
          const rSwirl = Math.hypot((x - 38.5) / 3.4, (v - 0.5) * 2.0);
          data[y * size + x] = rSwirl < 0.30 ? paperR[0] : (Math.abs(rSwirl - 0.64) < 0.16 ? paperR[1] : paperR[4]);
        } else {
          let lum = 0.88 - v * 0.36 - (1 - u) * 0.14;
          // Crisp tiny grey newsprint text column ticks!
          if (y % 2 === 0 && v > 0.25 && v < 0.72 && x > 43 && x < 54 && x % 3 !== 0) lum -= 0.24;
          data[y * size + x] = pick(paperR, lum, x, y, 0.3);
        }
      }
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const phase = (t / totalFrames) * Math.PI * 2;
    const u = t / totalFrames;

    // Gentle breeze flutter on protruding newsprint tip
    const flutter = Math.sin(phase * 3) * 0.6 + Math.sin(phase * 5) * 0.4;
    drawRolledPaper(flutter);

    // Signal flag starts raised proud & angled clearly (frame 0 matches iconic rural mailbox silhouette!)
    let flagAng = -1.25;
    if (u < 0.36) {
      flagAng = -1.35 + Math.sin(phase * 4) * 0.05;
    } else if (u < 0.60) {
      const p = (u - 0.36) / 0.24;
      flagAng = -1.35 + (p * p * (3 - 2 * p)) * 1.43;
    } else if (u < 0.78) {
      flagAng = 0.08;
    } else {
      const p = (u - 0.78) / 0.22;
      flagAng = 0.08 - (p * p * (3 - 2 * p)) * 1.43;
    }
    drawSignalFlag(flagAng);

    // Subtle enameled paint glint sweeping along mailbox curved top
    const gx = 68 + Math.round(u * 40);
    if (gx >= 68 && gx < 104) {
      data[36 * size + gx] = redR[7];
      data[37 * size + gx] = redR[6];
      data[36 * size + gx + 1] = redR[6];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return suburban_mail_news_post_hi;
},
function(){
const electric_churro_iron_hi = (() => {
  // 細長い溝の電気チュロス焼き機　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1f1618"), outM = hex("#3d2b22"), outL = hex("#66462b");
  const yelR = ["#7a4814","#a6681a","#d08d22","#ebb02e","#f9cf48","#ffe475","#fff4b5"].map(hex);
  const ironR = ["#161822","#232736","#32374a","#464c63","#5e6680","#7c86a3","#a6b2cc"].map(hex);
  const steelR = ["#394554","#556478","#78889e","#9fb0c4","#ccd8e4","#f2f7fb"].map(hex);
  const amberR = ["#6e330d","#b55814","#f29224","#ffcf61","#fff3b8"].map(hex);
  const greenR = ["#144d2a","#207d42","#35c768","#85f2a6","#dbffe6"].map(hex);
  const steamR = [hex("#c9d4e0"), hex("#e4ecf4"), hex("#f6faff")];

  function pick(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * (amt === undefined ? 0.42 : amt);
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d + 0.5), 0, ramp.length - 1)];
  }
  function put(buf, occ, x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    buf[i] = col;
    if (occ) occ[i] = 1;
  }

  // Open clamshell retro sunny-yellow electric churro maker!
  // Occupancy roughly x=22..142 (121px), y=25..140 (116px -> ~74%-79% with steam!)
  const raw = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Subtle floor shadow under appliance
  for (let x = 22; x <= 142; x++) {
    for (let y = 138; y <= 141; y++) {
      const e = Math.min(x - 22, 142 - x);
      if (y === 141 && e < 12) continue;
      if ((x + y) % 2 === 0 || y < 140) put(raw, occ, x, y, hex("#1a151b"));
    }
  }

  // Dark rubberized corner feet
  for (const fx of [30, 122]) {
    for (let y = 135; y <= 140; y++) {
      for (let x = fx; x <= fx + 12; x++) {
        put(raw, occ, x, y, pick(ironR, 0.25 - (y - 135) * 0.04, x, y, 0.2));
      }
    }
  }

  // 1. OPEN UPPER CLAMSHELL LID (angled back slightly upright, y=28..84)
  for (let y = 26; y <= 84; y++) {
    const v = (y - 26) / 58; // 0 top handle edge -> 1 hinge
    const half = 48 + v * 7; // gentle perspective widening toward hinge!
    const xL = Math.round(82 - half), xR = Math.round(82 + half);
    for (let x = xL; x <= xR; x++) {
      // Rounded upper lid corners
      if (y < 33 && Math.hypot(x - (x < 82 ? xL + 7 : xR - 7), y - 33) > 7.5) continue;
      const u = (x - xL) / (xR - xL);
      const tex = (smoothNoise(x * 0.24, y * 0.24) - 0.5) * 0.05;
      // Molded chrome carrying handle loop above top edge
      if (y <= 32 && x >= 60 && x <= 104) {
        put(raw, occ, x, y, pick(steelR, 0.72 - (y - 26) * 0.08, x, y, 0.3));
        continue;
      }
      let lum = 0.80 - v * 0.16 - u * 0.12 + tex;
      if (y <= 30) lum += 0.12;
      put(raw, occ, x, y, pick(yelR, lum, x, y, 0.34));
    }
  }

  // Cast-iron upper grooved plate inside open lid (4 vertical fluted churro grooves!)
  for (let y = 37; y <= 78; y++) {
    const v = (y - 37) / 41;
    const half = 42 + v * 4.5;
    const xL = Math.round(82 - half), xR = Math.round(82 + half);
    for (let x = xL; x <= xR; x++) {
      const u = (x - xL) / (xR - xL);
      // 4 crisp elongated churro grooves with serrated star-flute walls!
      const slotFloat = u * 4;
      const slotLocal = slotFloat - Math.floor(slotFloat);
      const inGroove = (y >= 41 && y <= 74 && slotLocal > 0.19 && slotLocal < 0.81);
      if (inGroove) {
        const flute = Math.sin(y * 1.55) * 0.28; // bold serrated star-flute cast-iron ridges!
        const wall = Math.abs(slotLocal - 0.5) / 0.31;
        let lum = 0.06 + wall * 0.26 + flute * 0.55;
        if (Math.abs(slotLocal - 0.5) < 0.12) lum -= 0.10;
        put(raw, occ, x, y, pick(ironR, lum, x, y, 0.36));
      } else {
        const tex = (smoothNoise(x * 0.32, y * 0.32) - 0.5) * 0.10;
        let lum = 0.52 - v * 0.14 + tex;
        if ((slotLocal <= 0.19 && slotLocal > 0.11 || slotLocal >= 0.81 && slotLocal < 0.87) && y >= 41 && y <= 74) lum += 0.28;
        put(raw, occ, x, y, pick(ironR, lum, x, y, 0.36));
      }
    }
  }

  // Rear heavy chrome hinge bar uniting upper lid & lower cooking deck
  for (let y = 80; y <= 88; y++) {
    for (let x = 28; x <= 136; x++) {
      const isPin = (x >= 44 && x <= 60) || (x >= 104 && x <= 120);
      if (isPin) {
        const v = (y - 80) / 8;
        put(raw, occ, x, y, pick(steelR, 0.84 - Math.abs(v - 0.35) * 0.9, x, y, 0.25));
      } else {
        put(raw, occ, x, y, pick(ironR, 0.16 + ((y - 80) / 8) * 0.16, x, y, 0.3));
      }
    }
  }

  // 2. LOWER COOKING DECK (angled outward perspective, y=86..121)
  for (let y = 86; y <= 122; y++) {
    const v = (y - 86) / 36;
    const half = 55 + v * 6.5;
    const xL = Math.round(82 - half), xR = Math.round(82 + half);
    for (let x = xL; x <= xR; x++) {
      const u = (x - xL) / (xR - xL);
      const tex = (smoothNoise(x * 0.24, y * 0.24) - 0.5) * 0.05;
      let lum = 0.84 - v * 0.12 - u * 0.10 + tex;
      if (y === 121 || y === 122) lum += 0.10;
      put(raw, occ, x, y, pick(yelR, lum, x, y, 0.34));
    }
  }

  // Cast-iron lower grooved plate inside base (4 elongated fluted churro channels!)
  for (let y = 89; y <= 116; y++) {
    const v = (y - 89) / 27;
    const half = 47 + v * 4.5;
    const xL = Math.round(82 - half), xR = Math.round(82 + half);
    for (let x = xL; x <= xR; x++) {
      const u = (x - xL) / (xR - xL);
      const slotFloat = u * 4;
      const slotLocal = slotFloat - Math.floor(slotFloat);
      const inGroove = (y >= 92 && y <= 113 && slotLocal > 0.18 && slotLocal < 0.82);
      if (inGroove) {
        const flute = Math.sin(y * 1.45) * 0.28;
        const wall = Math.abs(slotLocal - 0.5) / 0.32;
        let lum = 0.08 + wall * 0.26 + flute * 0.55;
        if (Math.abs(slotLocal - 0.5) < 0.12) lum -= 0.08;
        put(raw, occ, x, y, pick(ironR, lum, x, y, 0.36));
      } else {
        const tex = (smoothNoise(x * 0.3, y * 0.3) - 0.5) * 0.10;
        let lum = 0.56 - v * 0.14 + tex;
        if ((slotLocal >= 0.82 && slotLocal < 0.89 || slotLocal <= 0.18 && slotLocal > 0.12) && y >= 92 && y <= 113) lum += 0.26;
        put(raw, occ, x, y, pick(ironR, lum, x, y, 0.36));
      }
    }
  }

  // 3. FRONT ENAMELED CONTROL FASCIA & LATCH (y=121..136, x=21..143)
  for (let y = 121; y <= 136; y++) {
    for (let x = 21; x <= 143; x++) {
      if (y > 132 && (x < 24 || x > 140)) continue;
      const v = (y - 121) / 15;
      const u = (x - 21) / 122;
      let lum = 0.72 - v * 0.34 - u * 0.08;
      if (y <= 123) lum += 0.16;
      if (y >= 134) lum -= 0.18;
      // Molded chrome center latch grip handle bar
      if (x >= 66 && x <= 98 && y >= 123 && y <= 128) {
        put(raw, occ, x, y, pick(steelR, 0.76 - (y - 123) * 0.12, x, y, 0.25));
        continue;
      }
      put(raw, occ, x, y, pick(yelR, lum, x, y, 0.35));
    }
  }

  // Selective warm umber outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = raw[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 122 ? outD : y < 38 ? outL : outM;
      }
    }
  }

  // Round bezel indicator LED drawer
  function drawLed(cx, cy, ramp, lit) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.9) continue;
        const px = cx + dx, py = cy + dy;
        if (d > 3.6) {
          data[py * size + px] = ironR[1];
        } else if (!lit) {
          data[py * size + px] = ramp[0];
        } else {
          const v = 0.90 - d * 0.16 - (dx + dy) * 0.06;
          data[py * size + px] = pick(ramp, v, px, py, 0.25);
        }
      }
    }
  }

  // Crisp rising stylized pixel steam curl wisps above the 4 grooves!
  const wisps = [
    { x: 47, ph: 0.00, h: 38 },
    { x: 70, ph: 0.32, h: 44 },
    { x: 94, ph: 0.62, h: 42 },
    { x: 117, ph: 0.85, h: 36 }
  ];

  const totalFrames = 48;
  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % totalFrames) + totalFrames) % totalFrames;
    const u = t / totalFrames;

    // Power lamp (left, amber steady) & Ready lamp (right, clicks bright glowing GREEN!)
    const readyLit = (t >= 18 && t <= 44);
    drawLed(42, 129, amberR, true);
    drawLed(122, 129, greenR, readyLit);

    // Subtle crisp enamel shine sweeping across front fascia
    const sx = 28 + Math.round(u * 108);
    if (sx < 62 || sx > 102) {
      data[122 * size + sx] = yelR[6];
      data[123 * size + sx] = yelR[5];
    }

    // Graceful wispy S-curved steam ribbons drifting upward from the 4 grooves (NO polka-dot balls!)
    for (let i = 0; i < wisps.length; i++) {
      const w = wisps[i];
      const baseStart = (u + w.ph) % 1;
      const segs = 26;
      for (let s = 0; s < segs; s++) {
        const pu = s / segs; // 0 bottom -> 1 curled top fade
        const rise = pu * w.h;
        const sway = Math.sin(pu * Math.PI * 2.2 - baseStart * Math.PI * 2 + i * 1.3) * (1.8 + pu * 3.8);
        const px = Math.round(w.x + sway);
        const py = Math.round(104 - rise - baseStart * 6.0);
        if (px < 20 || px >= size - 20 || py < 18 || py >= 108) continue;
        // Soft taper & fade break at upper tail
        if (pu > 0.72 && (s % 2 === 0)) continue;
        if (pu > 0.86 && (s % 3 !== 0)) continue;
        const col = pu < 0.38 ? steamR[2] : pu < 0.72 ? steamR[1] : steamR[0];
        data[py * size + px] = col;
        if (pu < 0.52) {
          data[py * size + px + 1] = steamR[1];
          if (pu > 0.18 && pu < 0.42 && ((s + i) % 2 === 0)) data[py * size + px - 1] = steamR[0];
        }
      }
    }

    // Tiny bright ready-sparkle beside green LED when completion lamp lights up!
    if (readyLit && t >= 20 && t <= 30) {
      const spX = 132, spY = 123;
      data[spY * size + spX] = hex("#ffffff");
      data[(spY - 1) * size + spX] = greenR[3];
      data[(spY + 1) * size + spX] = greenR[3];
      data[spY * size + (spX - 1)] = greenR[3];
      data[spY * size + (spX + 1)] = greenR[3];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_churro_iron_hi;
},
function(){
const bamboo_tea_drying_hut_hi = (() => {
  // 青竹で組んだ山の製茶小屋 12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    const i = clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.45), 0, ramp.length - 1);
    return ramp[i];
  }

  const R = {
    thatch: [hex("#382515"), hex("#54381e"), hex("#744f27"), hex("#966831"), hex("#b9843e"), hex("#d8a453"), hex("#eac274"), hex("#f5db9c")],
    bamboo: [hex("#162e1e"), hex("#244c2d"), hex("#376d3b"), hex("#4d8f46"), hex("#6cb252"), hex("#92cf67"), hex("#b9e486")],
    tea: [hex("#1d3e1e"), hex("#2f6329"), hex("#498b34"), hex("#6ab142"), hex("#8fd258"), hex("#b7e87a")],
    stone: [hex("#292420"), hex("#423931"), hex("#5f5246"), hex("#7d6e5f"), hex("#9c8c79"), hex("#b9aa97")],
    fire: [hex("#5c1808"), hex("#9e2c0a"), hex("#d95314"), hex("#f6861e"), hex("#ffc145"), hex("#ffec9c")],
    wood: [hex("#261913"), hex("#3d271c"), hex("#593a28"), hex("#785036"), hex("#966946")],
    soil: [hex("#261e17"), hex("#3d2f22"), hex("#574331"), hex("#705841"), hex("#8a7054")],
    moss: [hex("#1d311c"), hex("#325429"), hex("#4e7c36"), hex("#71a347"), hex("#99c764")],
    rope: [hex("#3a2818"), hex("#604327"), hex("#8c653b"), hex("#b58957")],
    steam: [hex("#a9ccb0"), hex("#cde5d0"), hex("#e7f5e6"), hex("#f8fdf7")],
    outD: hex("#1a1510"),
    outG: hex("#172617"),
    outB: hex("#2e1e11"),
    wallD: hex("#1e1a15"),
    wallM: hex("#312a21"),
    wallL: hex("#453b2e")
  };

  const base = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const fireCells = [];

  function setP(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) return;
    const i = y * size + x;
    base[i] = c;
    occ[i] = 1;
  }

  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) setP(x, y, c);
      }
    }
  }

  function drawBambooCyl(x0, y0, x1, y1, vertical, nodeStep) {
    if (vertical) {
      const cx = (x0 + x1) * 0.5;
      const rad = Math.max(1, (x1 - x0) * 0.5);
      for (let y = y0; y <= y1; y++) {
        const distN = Math.min((y - y0) % nodeStep, nodeStep - ((y - y0) % nodeStep));
        const isNode = distN < 1 && y > y0 + 4 && y < y1 - 3;
        const isRing = distN === 1 && y > y0 + 4 && y < y1 - 3;
        for (let x = x0; x <= x1; x++) {
          const u = (x - cx) / rad;
          let v = 0.54 - u * 0.36 + (snoise(x * 0.35, y * 0.08) - 0.5) * 0.14;
          if (x === x0 || x === x1) v -= 0.22;
          if (isNode) v += 0.22;
          else if (isRing) v -= 0.18;
          setP(x, y, pick(R.bamboo, clamp(v, 0, 1), x, y));
        }
        if (isNode) {
          setP(x0 - 1, y, R.bamboo[2]);
          setP(x1 + 1, y, R.bamboo[0]);
        }
      }
    } else {
      const cy = (y0 + y1) * 0.5;
      const rad = Math.max(1, (y1 - y0) * 0.5);
      for (let x = x0; x <= x1; x++) {
        const distN = Math.min((x - x0) % nodeStep, nodeStep - ((x - x0) % nodeStep));
        const isNode = distN < 1 && x > x0 + 6 && x < x1 - 6;
        const isRing = distN === 1 && x > x0 + 6 && x < x1 - 6;
        for (let y = y0; y <= y1; y++) {
          const u = (y - cy) / rad;
          let v = 0.58 - u * 0.38 + (snoise(x * 0.08, y * 0.35) - 0.5) * 0.14;
          if (y === y0 || y === y1) v -= 0.2;
          if (isNode) v += 0.22;
          else if (isRing) v -= 0.18;
          setP(x, y, pick(R.bamboo, clamp(v, 0, 1), x, y));
        }
      }
    }
  }

  function drawRopeWrap(cx, cy, w, h) {
    for (let y = cy - h; y <= cy + h; y++) {
      for (let x = cx - w; x <= cx + w; x++) {
        const diag = Math.abs((x - cx) + (y - cy) * 0.9);
        const diag2 = Math.abs((x - cx) - (y - cy) * 0.9);
        if (diag < 2.3 || diag2 < 2.3) {
          const twist = ((x + y) & 1) * 0.18;
          const v = 0.45 + twist - (y - cy) * 0.04;
          setP(x, y, pick(R.rope, clamp(v, 0, 1), x, y));
        }
      }
    }
  }

  // 1) Packed earth ground plinth & stone base
  for (let y = 128; y <= 145; y++) {
    const t = (y - 128) / 17;
    const xPad = Math.round(t < 0.35 ? 10 - t * 20 : 3);
    for (let x = 21 + xPad; x <= 143 - xPad; x++) {
      if (y === 145 && (x < 28 || x > 136)) continue;
      const edgeFade = Math.min(x - (21 + xPad), (143 - xPad) - x);
      if (edgeFade < 0) continue;
      const n = snoise(x * 0.16, y * 0.28);
      if (y <= 135) {
        const isMoss = n > 0.56 || x < 42 || x > 122;
        if (isMoss) {
          const v = 0.36 + (135 - y) * 0.045 + (n - 0.5) * 0.35;
          setP(x, y, pick(R.moss, v, x, y));
        } else {
          const v = 0.48 + (n - 0.5) * 0.35 - (y - 128) * 0.025;
          setP(x, y, pick(R.soil, v, x, y));
        }
      } else {
        // front rocky earthen plinth bevel
        const v = 0.42 - (y - 135) * 0.032 + (n - 0.5) * 0.32;
        setP(x, y, pick(y > 140 ? R.soil : R.stone, v, x, y));
      }
    }
  }
  // Stepping stones in front
  const stones = [[54, 134, 72, 141], [75, 135, 92, 142], [96, 134, 113, 141]];
  for (const [sx0, sy0, sx1, sy1] of stones) {
    const cx = (sx0 + sx1) * 0.5, cy = (sy0 + sy1) * 0.5;
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const e = Math.hypot((x - cx) / ((sx1 - sx0) * 0.52), (y - cy) / ((sy1 - sy0) * 0.55));
        if (e > 1.0) continue;
        const v = 0.62 - (y - sy0) * 0.055 + (snoise(x * 0.35, y * 0.35) - 0.5) * 0.25;
        setP(x, y, pick(R.stone, clamp(v, 0, 1), x, y));
      }
    }
  }

  // 2) Shaded open interior backdrop (wooden slats & back bamboo rail)
  fillRect(38, 72, 126, 130, (x, y) => {
    const plank = ((x - 38) % 9 === 0);
    const n = snoise(x * 0.14, y * 0.18);
    const shade = 0.20 + (y - 72) * 0.002 + (n - 0.5) * 0.14;
    // Lower back mud wall
    if (y > 97) {
      const m = snoise(x * 0.22, y * 0.22);
      const val = 0.25 + (130 - y) * 0.004 + (m - 0.5) * 0.16;
      return pick(R.stone, clamp(val, 0.08, 0.44), x, y);
    }
    // Upper open back slat opening showing dim interior
    if (x >= 46 && x <= 118 && y >= 76 && y <= 96) {
      if ((x - 46) % 10 < 2) return pick(R.bamboo, 0.26, x, y);
      if (y === 86 || y === 87) return pick(R.bamboo, 0.22, x, y);
      return plank ? R.wallD : (y < 83 ? R.wallD : R.wallM);
    }
    return plank ? R.wallD : pick(R.wood, clamp(shade, 0, 0.4), x, y);
  });

  // Interior diagonal bamboo braces
  for (let i = 0; i < 24; i++) {
    setP(42 + i, 78 + Math.round(i * 0.65), R.bamboo[1]);
    setP(43 + i, 78 + Math.round(i * 0.65), R.bamboo[2]);
    setP(122 - i, 78 + Math.round(i * 0.65), R.bamboo[1]);
    setP(121 - i, 78 + Math.round(i * 0.65), R.bamboo[2]);
  }

  // Interior drying shelves on left & right walls
  drawBambooCyl(38, 102, 59, 105, false, 12);
  drawBambooCyl(105, 102, 126, 105, false, 12);
  drawBambooCyl(38, 114, 59, 117, false, 12);
  drawBambooCyl(105, 114, 126, 117, false, 12);

  // Small woven tea baskets on side shelves
  for (const [bx, by] of [[46, 98], [112, 98], [46, 110]]) {
    for (let y = by; y <= by + 4; y++) {
      for (let x = bx; x <= bx + 8; x++) {
        const wv = ((x + y) & 1) ? 0.12 : -0.06;
        setP(x, y, pick(R.thatch, 0.42 + wv - (y - by) * 0.04, x, y));
      }
    }
    for (let x = bx + 1; x <= bx + 7; x++) {
      setP(x, by - 1, pick(R.tea, 0.55 + hash2(x, by) * 0.25, x, by - 1));
    }
  }

  // 3) Central tea-drying roaster stove (焙炉)
  const scx = 82;
  // Curved stone hearth body
  for (let y = 103; y <= 130; y++) {
    const hw = y < 109 ? 23 : 22;
    for (let x = scx - hw; x <= scx + hw; x++) {
      const dx = (x - scx) / hw;
      const n = snoise(x * 0.28, y * 0.24);
      let v = 0.56 - dx * 0.24 - Math.abs(dx) * 0.18 + (n - 0.5) * 0.22;
      if (y === 103 || y === 104) v += 0.14;
      if (y >= 127) v -= 0.18;
      // Mortar joints between carved blocks
      if ((y === 111 || y === 120) && Math.abs(x - scx) > 8) v -= 0.22;
      if (Math.abs((x + (y > 111 && y <= 120 ? 5 : 0)) % 11) === 0 && Math.abs(x - scx) > 10) v -= 0.18;
      setP(x, y, pick(R.stone, clamp(v, 0, 1), x, y));
    }
  }
  // Firebox arched mouth
  for (let y = 113; y <= 128; y++) {
    const t = clamp((y - 113) / 6, 0, 1);
    const hw = Math.round(t < 1 ? Math.sin(t * Math.PI * 0.5) * 10 : 10);
    for (let x = scx - hw; x <= scx + hw; x++) {
      const inside = Math.hypot((x - scx) / 10, (y - 122) / 9);
      const v = clamp(0.88 - inside * 0.55 - (y < 116 ? 0.25 : 0), 0.08, 0.96);
      setP(x, y, pick(R.fire, v, x, y));
      fireCells.push(y * size + x);
    }
    // Stone arch frame rim
    setP(scx - hw - 1, y, R.stone[1]);
    setP(scx + hw + 1, y, R.stone[1]);
    setP(scx - hw - 2, y, R.stone[4]);
    setP(scx + hw + 2, y, R.stone[2]);
  }
  // Dark char log inside firebox bottom
  for (let x = scx - 7; x <= scx + 7; x++) {
    setP(x, 127, R.wood[0]);
    setP(x, 128, R.wood[1]);
  }

  // Wide wooden/bamboo drying tray rim
  fillRect(54, 98, 110, 103, (x, y) => {
    const v = 0.56 - (y - 98) * 0.09 - (x > 96 ? 0.12 : 0) + (hash2(x, y) - 0.5) * 0.12;
    return pick(R.wood, clamp(v, 0, 1), x, y);
  });

  // Mound of fresh bright green steamed tea leaves inside tray
  for (let y = 85; y <= 99; y++) {
    for (let x = 57; x <= 107; x++) {
      const nx = (x - scx) / 25;
      const moundH = Math.cos(nx * Math.PI * 0.48) * 11 + snoise(x * 0.28, y * 0.28) * 4;
      if (98 - y > moundH) continue;
      const n = snoise(x * 0.35, y * 0.35);
      const speck = hash2(x, y);
      let v = 0.52 + (98 - y) * 0.036 - nx * 0.14 + (n - 0.5) * 0.38;
      if (speck > 0.86) v += 0.18;
      if (speck < 0.12) v -= 0.24;
      if (y === 98) v -= 0.22;
      setP(x, y, pick(R.tea, clamp(v, 0, 1), x, y));
    }
  }

  // 4) Rear & front green bamboo pillars (4 vertical posts)
  drawBambooCyl(33, 66, 41, 132, true, 17);
  drawBambooCyl(123, 66, 131, 132, true, 17);
  // Subtle foreground inner bamboo knee-posts
  drawBambooCyl(45, 72, 49, 128, true, 14);
  drawBambooCyl(115, 72, 119, 128, true, 14);
  // Horizontal eaves bamboo beam
  drawBambooCyl(25, 67, 139, 73, false, 20);
  // Lower railing bars on left and right sides
  drawBambooCyl(33, 121, 55, 125, false, 12);
  drawBambooCyl(109, 121, 131, 125, false, 12);
  // Crossed hemp rope lashings on main pillar joints
  drawRopeWrap(37, 70, 5, 5);
  drawRopeWrap(127, 70, 5, 5);
  drawRopeWrap(47, 70, 3, 4);
  drawRopeWrap(117, 70, 3, 4);

  // 5) Pitched layered golden-brown thatch roof (茅葺き屋根)
  for (let y = 30; y <= 71; y++) {
    const t = (y - 30) / 41; // 0 top ridge -> 1 lower eave
    const halfW = Math.round(33 + t * 33 + Math.sin(t * Math.PI * 0.6) * 2);
    const eaveYDrop = t > 0.85 ? (t - 0.85) / 0.15 : 0;
    for (let x = 82 - halfW; x <= 82 + halfW; x++) {
      // Slightly ragged straw ends at the bottom edge
      const strawEnd = Math.floor(hash2(x, 7) * 4);
      if (y > 67 + strawEnd) continue;

      const dx = (x - 82) / halfW;
      // Bundled straw sheaf tiers (3 overlapping horizontal bands)
      const tierPhase = ((y - 30) + Math.floor(snoise(x * 0.25, 3) * 3)) % 14;
      const isTierEdge = tierPhase >= 12;
      const isTierTop = tierPhase <= 1;

      // Diagonal radiating straw fiber angle from ridge
      const fiberCoord = (x - 82) * (1.0 - t * 0.28) + (y - 30) * (dx * 0.45);
      const fiber = Math.sin(fiberCoord * 1.45) * 0.16 + (snoise(fiberCoord * 0.55, y * 0.18) - 0.5) * 0.34;
      const fine = (hash2(Math.round(fiberCoord), y) - 0.5) * 0.16;

      let v = 0.64 - t * 0.24 - dx * 0.18 + fiber + fine;
      if (isTierEdge) v -= 0.26;
      else if (isTierTop) v += 0.10;
      if (eaveYDrop > 0) v -= eaveYDrop * 0.28;
      // Deep shadow under ridge bamboo crossbar
      if (y >= 33 && y <= 37) v -= 0.22;
      // Side bevel rounding
      if (Math.abs(dx) > 0.90) v -= 0.18;

      setP(x, y, pick(R.thatch, clamp(v, 0, 1), x, y));
    }
  }

  // Thick roof eave dark straw underbelly band
  for (let x = 20; x <= 144; x++) {
    const end = 69 + Math.floor(hash2(x, 7) * 3);
    for (let y = 66; y <= end; y++) {
      if (!occ[y * size + x]) continue;
      if (y >= end - 1) setP(x, y, R.thatch[0]);
    }
  }

  // Ridge cap bamboo bundle & crossed X-poles (千木風)
  for (let y = 26; y <= 33; y++) {
    const w = 36 - Math.abs(y - 29);
    for (let x = 82 - w; x <= 82 + w; x++) {
      const n = snoise(x * 0.28, y * 0.4);
      let v = 0.66 - (y - 26) * 0.06 - (x > 95 ? 0.12 : 0) + (n - 0.5) * 0.22;
      if (y === 33) v = 0.18;
      setP(x, y, pick(R.bamboo, clamp(v, 0, 1), x, y));
    }
  }
  // Crossed bamboo saddle poles tying the ridge (3 pairs)
  for (const rx of [62, 82, 102]) {
    for (let i = -8; i <= 8; i++) {
      const py = 26 + Math.abs(i) * 0.55;
      setP(rx + i, Math.round(py) - (i < 0 ? 4 : -1), R.bamboo[5]);
      setP(rx + i, Math.round(py) + 1 - (i < 0 ? 4 : -1), R.bamboo[3]);
    }
    // Rope lashings along ridge
    drawRopeWrap(rx, 29, 3, 4);
    // Bamboo press poles running down roof face
    for (let y = 34; y <= 65; y++) {
      const px = rx + Math.round((y - 34) * ((rx - 82) * 0.012));
      setP(px, y, R.rope[1]);
      setP(px + 1, y, R.rope[2]);
    }
  }
  // Main horizontal bamboo ridge pole overhanging sides
  drawBambooCyl(42, 27, 122, 32, false, 18);
  // Extra crossed bamboo ridge horns at left and right ends
  for (let i = 0; i < 10; i++) {
    setP(50 - i, 26 - Math.floor(i * 0.7), R.bamboo[5]);
    setP(51 - i, 26 - Math.floor(i * 0.7), R.bamboo[2]);
    setP(52 + i, 26 - Math.floor(i * 0.7), R.bamboo[4]);
    setP(53 + i, 26 - Math.floor(i * 0.7), R.bamboo[1]);
    setP(112 + i, 26 - Math.floor(i * 0.7), R.bamboo[4]);
    setP(113 + i, 26 - Math.floor(i * 0.7), R.bamboo[1]);
    setP(110 - i, 26 - Math.floor(i * 0.7), R.bamboo[5]);
    setP(111 - i, 26 - Math.floor(i * 0.7), R.bamboo[2]);
  }
  // Little grass tufts around plinth base
  const tufts = [[25, 134], [30, 136], [134, 135], [139, 134], [48, 139], [116, 139]];
  for (const [gx, gy] of tufts) {
    setP(gx, gy - 1, R.tea[3]);
    setP(gx - 1, gy - 2, R.tea[4]);
    setP(gx + 1, gy - 2, R.tea[2]);
    setP(gx - 2, gy - 4, R.tea[5]);
    setP(gx + 2, gy - 3, R.tea[3]);
    setP(gx, gy, R.moss[1]);
  }

  // Selective tinted 1px outline around silhouette
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        if (y < 70) sprite[i] = R.outB;
        else if (y < 126 && (x < 45 || x > 119)) sprite[i] = R.outG;
        else sprite[i] = R.outD;
      }
    }
  }
  // Firm bottom shadow lip
  for (let y = 132; y < size - 2; y++) {
    for (let x = 22; x < size - 22; x++) {
      const i = y * size + x;
      if (!sprite[i] && occ[i - size]) sprite[i] = R.outD;
    }
  }

  // Precompute steam puff metadata (delicate wisps so bright steamed tea stays visible!)
  const wisps = [
    { x0: 71, phase: 0.0, amp: 4.5, h: 28, r0: 2.8 },
    { x0: 82, phase: 0.34, amp: 3.6, h: 31, r0: 3.2 },
    { x0: 93, phase: 0.67, amp: 4.2, h: 26, r0: 2.6 }
  ];

  function drawDisc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = (cy + dy) | 0;
      if (y < 4 || y >= size - 4) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const x = (cx + dx) | 0;
        if (x < 4 || x >= size - 4) continue;
        // Stippled dither near edge
        const edge = Math.hypot(dx, dy) / r;
        if (edge > 0.62 && ((x + y) & 1)) continue;
        data[y * size + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    data.set(sprite);

    // Subtle warm firebox flicker
    const fl = 0.5 + 0.5 * Math.sin(t * Math.PI * 6);
    for (let k = 0; k < fireCells.length; k++) {
      const idx = fireCells[k];
      const y = (idx / size) | 0;
      const x = idx - y * size;
      const wave = Math.sin(t * Math.PI * 4 + x * 0.45 + y * 0.35);
      const dist = Math.hypot((x - scx) / 10, (y - 122 + wave * 1.1) / 8.5);
      const v = clamp(0.95 - dist * 0.62 + fl * 0.14 - (y < 115 ? 0.22 : 0), 0.12, 0.99);
      data[idx] = pick(R.fire, v, x, y);
    }

    // Fragrant green-tinted white tea steam wisps rising gently above the tea mound
    for (let i = 0; i < wisps.length; i++) {
      const w = wisps[i];
      for (let s = 0; s < 4; s++) {
        const life = (t + w.phase + s * 0.25) % 1;
        const py = 86 - life * w.h;
        const px = w.x0 + Math.sin(life * Math.PI * 2.4 + i * 1.7) * w.amp;
        const rad = w.r0 * (0.55 + 0.65 * Math.sin(life * Math.PI));
        if (rad < 1.1) continue;
        const col = life < 0.32 ? R.steam[0] : life < 0.62 ? R.steam[1] : life < 0.84 ? R.steam[2] : R.steam[3];
        drawDisc(px, py, rad, col);
        if (rad > 2.2) drawDisc(px - 0.6, py - 0.6, rad * 0.48, R.steam[3]);
      }
    }

    // Two tiny tea aroma sparkle flecks above the tray
    for (let j = 0; j < 2; j++) {
      const p = (t * 2 + j * 0.5) % 1;
      const sx = 68 + j * 28 + Math.round(Math.sin(p * Math.PI * 2) * 3);
      const sy = Math.round(80 - p * 12);
      if (p > 0.15 && p < 0.85) {
        data[sy * size + sx] = R.steam[3];
        data[sy * size + sx - 1] = R.tea[4];
        data[sy * size + sx + 1] = R.tea[4];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bamboo_tea_drying_hut_hi;
},
function(){
const dental_mouth_guard_hi = (() => {
  // 歯を守る透明なマウスピース 12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  const aqua = [
    hex("#164366"), hex("#1f5f87"), hex("#2b7ea6"), hex("#3f9fc4"),
    hex("#5ec0dc"), hex("#85daf0"), hex("#b2ecfa"), hex("#daf8ff"), hex("#f5fdff")
  ];
  const deepAqua = [
    hex("#10324f"), hex("#1b4f73"), hex("#2a6f96"), hex("#4092b8"), hex("#63b6d4"), hex("#8dd6e9")
  ];
  const outD = hex("#102c48");
  const outM = hex("#1b496e");
  const outL = hex("#2e7399");

  // Fast analytical parametric sweep rendering of a full plump U-shaped aqua mouthguard!
  // Precomputed once in < 10ms with crisp depth-buffered pixel layering!
  const base = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  zbuf.fill(-9999);
  const metaU = new Float32Array(size * size);
  const metaN = new Float32Array(size * size);
  const metaTrough = new Uint8Array(size * size);
  const metaRim = new Float32Array(size * size);

  const cx = 82, cy = 83;
  // Horseshoe spine curve in tilted 3/4 view (wide smooth U opening upper-left/back!)
  const tilt = -0.18;
  const cosT = Math.cos(tilt), sinT = Math.sin(tilt);

  function put3D(x, y, z, col, uArch, shade, trough, rim) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 14 || iy < 14 || ix >= size - 14 || iy >= size - 14) return;
    const i = iy * size + ix;
    if (z <= zbuf[i]) return;
    zbuf[i] = z;
    base[i] = col;
    occ[i] = 1;
    metaU[i] = uArch;
    metaN[i] = shade;
    metaTrough[i] = trough;
    metaRim[i] = rim;
  }

  // Sweep 260 cross-section slices along the U-arch from left molar wing -> front incisors -> right molar wing
  const steps = 260;
  for (let s = 0; s <= steps; s++) {
    const u = s / steps; // 0..1
    // Arch parameter theta from -0.60*PI (back-left wing) through +0.5*PI (front) to +1.60*PI?
    // Simpler: theta from -0.62*PI (right-back) -> 0 (front? wait: use standard horseshoe angle a in [-1.05, +1.05]*PI*0.62)
    const a = (u - 0.5) * Math.PI * 1.18; // -1.06 rad .. +1.06 rad (wide crisp U!)
    const lx = Math.sin(a) * 51.0;
    const ly = Math.cos(a) * 34.0 - 16.0;
    // Rotate slightly in screen plane for charming 3/4 perspective matching ref!
    const px = cx + lx * cosT - ly * sinT;
    const py = cy + lx * sinT + ly * cosT * 0.72;
    const depthBase = Math.cos(a) * 40.0; // front curve closest to camera!

    // Radial outward direction in screen projection
    const nx0 = Math.sin(a), ny0 = Math.cos(a) * 0.72;
    const rdx = nx0 * cosT - ny0 * sinT;
    const rdy = nx0 * sinT + ny0 * cosT;
    const rdl = Math.hypot(rdx, rdy) || 1;
    const ox = rdx / rdl, oy = rdy / rdl;

    // Gentle rounded wing taper at back molar tips
    const endT = Math.abs(u - 0.5) * 2; // 0 front -> 1 rear molar tip
    const endCap = Math.pow(clamp(1 - Math.max(0, endT - 0.86) / 0.14, 0, 1), 0.45);
    const halfThick = 14.5 * endCap;
    const height = (46.0 - 12.0 * Math.pow(endT, 1.8)) * endCap;

    // Tooth-impression molar/incisor vertical scallop lines visible through clear aqua polymer!
    const toothWave = Math.sin(u * Math.PI * 10.0);
    const toothSeam = Math.abs(toothWave) < 0.18;

    // 1) Cross-section U-channel profile: outer wall, inner wall, and floor trough
    // Outer curved labial/buccal wall (front-most glossy polymer shield)
    for (let h = 0; h <= height; h += 1.0) {
      const ht = h / (height || 1);
      // Slight barrel outward curve on lower half
      const flare = 1.0 + Math.sin(ht * Math.PI) * 0.12;
      const sx = px + ox * halfThick * flare;
      const sy = py + oy * halfThick * 0.75 - h * 0.72 + height * 0.34;
      const z = depthBase + Math.cos(a) * 14.5 * flare + Math.sin(ht * Math.PI) * 3.0;
      const lit = clamp(0.38 - Math.sin(a) * 0.24 + ht * 0.28 + (toothSeam ? -0.10 : 0.04) + (hash2(s, h | 0) - 0.5) * 0.05, 0, 1);
      const rim = (ht > 0.86 || ht < 0.14 || endT > 0.88) ? 0.85 : 0.22;
      const col = pick(aqua, clamp(lit + rim * 0.26, 0, 1), Math.round(sx), Math.round(sy));
      put3D(sx, sy, z, col, u, lit, 0, rim);
      // Give outer wall 3px thickness so it renders watertight!
      for (let t = 1; t <= 4; t++) {
        const bx = sx - ox * t;
        const by = sy - oy * t * 0.65;
        const tz = z - t * 0.7;
        const wallLit = ht > 0.88 ? 0.82 : clamp(lit + (ht > 0.80 ? 0.18 : -0.06), 0, 1);
        put3D(bx, by, tz, pick(aqua, wallLit, Math.round(bx), Math.round(by)), u, wallLit, 0, ht > 0.85 ? 0.9 : 0.15);
      }
    }

    // 2) Inner curved lingual wall (lower wall behind bite trough!)
    const inH = height * 0.84;
    for (let h = 0; h <= inH; h += 1.0) {
      const ht = h / (inH || 1);
      const sx = px - ox * (halfThick * 0.78);
      const sy = py - oy * (halfThick * 0.58) - h * 0.72 + height * 0.34;
      const z = depthBase - Math.cos(a) * 11.0;
      const lit = clamp(0.28 + Math.sin(a) * 0.18 + ht * 0.36 + (toothSeam ? -0.10 : 0.03), 0, 1);
      const rim = ht > 0.84 ? 0.85 : 0.18;
      const col = pick(ht > 0.84 ? aqua : deepAqua, clamp(lit + rim * 0.24, 0, 1), Math.round(sx), Math.round(sy));
      put3D(sx, sy, z, col, u, lit, 1, rim);
      for (let t = 1; t <= 3; t++) {
        const bx = sx + ox * t;
        const by = sy + oy * t * 0.65;
        put3D(bx, by, z - t * 0.4, pick(deepAqua, clamp(lit + 0.06, 0, 1), Math.round(bx), Math.round(by)), u, lit, 1, ht > 0.82 ? 0.7 : 0.1);
      }
    }

    // 3) Smooth curved bite-channel floor connecting outer and inner walls!
    for (let r = -halfThick * 0.78; r <= halfThick * 0.95; r += 1.1) {
      const rn = r / (halfThick || 1);
      const sx = px + ox * r;
      const sy = py + oy * r * 0.68 - 4.0 + height * 0.34 + (Math.abs(rn) * Math.abs(rn)) * -3.5;
      const z = depthBase + r * Math.cos(a) * 0.82;
      const lit = clamp(0.28 + (1 - Math.abs(rn)) * 0.26 + (toothSeam ? -0.14 : 0.08) + Math.cos(a) * 0.12, 0, 1);
      const col = pick(deepAqua, lit, Math.round(sx), Math.round(sy));
      put3D(sx, sy, z - 0.5, col, u, lit, 1, 0.12);
      // Solid rounded bottom underside thickness directly below floor!
      for (let k = 1; k <= 5; k++) {
        put3D(sx, sy + k, z - 2.0 - k * 0.5, pick(aqua, clamp(0.45 - k * 0.06 + (Math.abs(rn) > 0.6 ? 0.18 : 0), 0, 1), Math.round(sx), Math.round(sy + k)), u, 0.42, 0, 0.3);
      }
    }

    // Smooth rounded end-cap plugs closing both molar tips cleanly
    if (s === 0 || s === steps) {
      for (let r = -halfThick * 0.8; r <= halfThick; r += 1.2) {
        for (let h = 0; h <= height * 0.88; h += 1.2) {
          const sx = px + ox * r;
          const sy = py + oy * r * 0.65 - h * 0.72 + height * 0.34;
          put3D(sx, sy, depthBase - 1.0, pick(aqua, 0.55, Math.round(sx), Math.round(sy)), u, 0.55, 0, 0.75);
        }
      }
    }
  }

  // Selective clean tinted cyan-blue 1px outline (light top, deep bottom)
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? outD : y < 58 ? outL : outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 100 && occ[i - size]) sprite[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    const sweep1 = (t * 1.18) - 0.09;
    const sweep2 = ((t + 0.5) % 1) * 1.18 - 0.09;
    data.set(sprite);

    for (let y = 14; y < size - 14; y++) {
      const row = y * size;
      for (let x = 14; x < size - 14; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const u = metaU[i];
        const d1 = Math.abs(u - sweep1);
        const d2 = Math.abs(u - sweep2);
        if (!metaTrough[i]) {
          if (d1 < 0.052 && (metaN[i] > 0.35 || metaRim[i] > 0.5)) {
            data[i] = d1 < 0.022 ? aqua[8] : aqua[7];
          } else if (d2 < 0.036 && metaRim[i] > 0.55) {
            data[i] = aqua[7];
          } else if (metaRim[i] > 0.8 && ((x + y) & 3) === 0) {
            data[i] = aqua[7];
          }
        } else if (d1 < 0.032 && metaRim[i] > 0.6) {
          data[i] = aqua[6];
        }
      }
    }

    // Crisp traveling glint stars riding the smooth polymer arch
    const ang1 = (t - 0.5) * Math.PI * 1.12;
    const sx = clamp(Math.round(cx + Math.sin(ang1) * 51.0 * cosT), 18, size - 18);
    const sy = clamp(Math.round(cy + Math.cos(ang1) * 24.0), 34, size - 24);
    if (occ[sy * size + sx]) {
      const len = 3 + ((frame % 8) < 4 ? 1 : 0);
      data[sy * size + sx] = aqua[8];
      for (let k = 1; k <= len; k++) {
        data[sy * size + sx - k] = k === 1 ? aqua[8] : aqua[6];
        data[sy * size + sx + k] = k === 1 ? aqua[8] : aqua[6];
        data[(sy - k) * size + sx] = k === 1 ? aqua[8] : aqua[6];
        data[(sy + k) * size + sx] = k === 1 ? aqua[8] : aqua[6];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dental_mouth_guard_hi;
},
function(){
const botanical_bonsai_master_hi = (() => {
  // 小さな鋏で松を整える盆栽師 12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.44), 0, ramp.length - 1)];
  }

  const R = {
    wood: [hex("#24150e"), hex("#3c2416"), hex("#5a3721"), hex("#7a4d2f"), hex("#9b6742"), hex("#bc8559")],
    bark: [hex("#1f1612"), hex("#382820"), hex("#543c2e"), hex("#735440"), hex("#916f57")],
    pot: [hex("#1b2b3d"), hex("#29415c"), hex("#3b5b7d"), hex("#54799e"), hex("#749cc0"), hex("#9ec1de")],
    soil: [hex("#1f1914"), hex("#33281e"), hex("#4a3a2a"), hex("#63503b")],
    pine: [hex("#142a1a"), hex("#1f4425"), hex("#2f6431"), hex("#43883e"), hex("#60ac4d"), hex("#85cb63"), hex("#afe383")],
    samue: [hex("#102421"), hex("#193933"), hex("#245248"), hex("#346e5f"), hex("#498b78"), hex("#63aa94")],
    pants: [hex("#14191e"), hex("#212933"), hex("#323d4c"), hex("#475668")],
    skin: [hex("#6d3f2c"), hex("#9a5f43"), hex("#c78360"), hex("#e4a782"), hex("#f4c5a3"), hex("#fde0c5")],
    hair: [hex("#555d69"), hex("#7b8594"), hex("#a4afbd"), hex("#cad3de"), hex("#e8eef4"), hex("#f8fbff")],
    steel: [hex("#252a33"), hex("#495261"), hex("#7c8799"), hex("#b5c0cf"), hex("#eef4fb")],
    outD: hex("#171412"),
    outG: hex("#122118"),
    outB: hex("#23170f")
  };

  // Static scene buffer (stand, pot, trunk, master body/head)
  const statBase = new Uint32Array(size * size);
  const statOcc = new Uint8Array(size * size);

  function setBuf(buf, occ, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) return;
    const i = y * size + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function fillEllipse(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d > 1) continue;
        const c = fn(x, y, d);
        if (c) setBuf(buf, occ, x, y, c);
      }
    }
  }

  function fillCapsule(buf, occ, x0, y0, x1, y1, r0, r1, fn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const c = fn(x, y, t, dx / r, dy / r);
          if (c) setBuf(buf, occ, x, y, c);
        }
      }
    }
  }

  // 1) Sturdy dark walnut wooden bonsai stand (left side)
  // Legs
  for (const lx of [31, 69]) {
    for (let y = 112; y <= 140; y++) {
      for (let x = lx; x <= lx + 7; x++) {
        const grain = snoise(x * 0.45, y * 0.12);
        const u = (x - (lx + 3.5)) / 3.5;
        const v = 0.48 - u * 0.25 + (grain - 0.5) * 0.22 - (y < 116 ? 0.16 : 0);
        setBuf(statBase, statOcc, x, y, pick(R.wood, clamp(v, 0, 1), x, y));
      }
    }
  }
  // Stretcher bar
  for (let y = 123; y <= 128; y++) {
    for (let x = 35; x <= 71; x++) {
      const v = 0.50 - (y - 123) * 0.08 + (snoise(x * 0.15, y * 0.4) - 0.5) * 0.18;
      setBuf(statBase, statOcc, x, y, pick(R.wood, clamp(v, 0, 1), x, y));
    }
  }
  // Tabletop slab
  for (let y = 104; y <= 113; y++) {
    for (let x = 22; x <= 83; x++) {
      const grain = snoise(x * 0.11, y * 0.45);
      let v = (y <= 107 ? 0.72 : 0.46) - (y - 104) * 0.055 + (grain - 0.5) * 0.24;
      if (y === 113) v = 0.12;
      if (x === 22 || x === 83) v -= 0.18;
      setBuf(statBase, statOcc, x, y, pick(R.wood, clamp(v, 0, 1), x, y));
    }
  }

  // 2) Shallow glazed slate-blue ceramic bonsai pot
  for (let y = 90; y <= 104; y++) {
    const t = (y - 90) / 14;
    const hw = Math.round(23 - t * 4);
    const lip = y <= 93 ? 2 : 0;
    for (let x = 52 - hw - lip; x <= 52 + hw + lip; x++) {
      const dx = (x - 52) / (hw + lip);
      let v = 0.58 - dx * 0.28 - Math.abs(dx) * 0.12 + (snoise(x * 0.22, y * 0.22) - 0.5) * 0.14;
      if (y <= 92) v += 0.18;
      if (y === 94) v -= 0.22; // shadow under lip
      if (y === 104) v -= 0.18;
      setBuf(statBase, statOcc, x, y, pick(R.pot, clamp(v, 0, 1), x, y));
    }
  }
  // Pot soil mound & moss patches
  fillEllipse(statBase, statOcc, 52, 90, 21, 4.5, (x, y, d) => {
    const n = snoise(x * 0.32, y * 0.32);
    if (n > 0.56) return pick(R.pine, 0.44 + (n - 0.5) * 0.4 - d * 0.15, x, y);
    return pick(R.soil, 0.42 + (n - 0.5) * 0.35 - d * 0.15, x, y);
  });

  // 3) Gnarled Japanese Black Pine trunk & exposed surface roots
  // Surface nebari roots
  fillCapsule(statBase, statOcc, 53, 88, 39, 91, 3.6, 1.5, (x, y, t, dx, dy) =>
    pick(R.bark, clamp(0.55 - dy * 0.25 + (snoise(x * 0.4, y * 0.4) - 0.5) * 0.25, 0, 1), x, y));
  fillCapsule(statBase, statOcc, 55, 88, 67, 91, 3.8, 1.5, (x, y, t, dx, dy) =>
    pick(R.bark, clamp(0.52 - dy * 0.25 + (snoise(x * 0.4, y * 0.4) - 0.5) * 0.25, 0, 1), x, y));
  // Twisted S-curve main trunk
  const trunkPts = [
    [54, 89, 5.2], [58, 79, 4.6], [53, 69, 4.2], [44, 62, 3.7], [46, 51, 3.3], [55, 44, 2.7]
  ];
  for (let i = 0; i < trunkPts.length - 1; i++) {
    const [x0, y0, r0] = trunkPts[i], [x1, y1, r1] = trunkPts[i + 1];
    fillCapsule(statBase, statOcc, x0, y0, x1, y1, r0, r1, (x, y, t, dx, dy) => {
      const rough = snoise(x * 0.38, y * 0.32);
      const ridge = Math.sin(x * 0.9 + y * 0.25) * 0.12;
      const v = 0.50 - dx * 0.28 + (rough - 0.5) * 0.34 + ridge;
      return pick(R.bark, clamp(v, 0, 1), x, y);
    });
  }
  // Lateral branches leading into foliage pads
  fillCapsule(statBase, statOcc, 48, 65, 33, 61, 2.7, 1.6, (x, y, t, dx, dy) =>
    pick(R.bark, clamp(0.46 - dy * 0.22 + (hash2(x, y) - 0.5) * 0.18, 0, 1), x, y));
  fillCapsule(statBase, statOcc, 54, 71, 69, 65, 2.8, 1.5, (x, y, t, dx, dy) =>
    pick(R.bark, clamp(0.46 - dy * 0.22 + (hash2(x, y) - 0.5) * 0.18, 0, 1), x, y));
  fillCapsule(statBase, statOcc, 47, 52, 68, 46, 2.4, 1.3, (x, y, t, dx, dy) =>
    pick(R.bark, clamp(0.48 - dy * 0.22 + (hash2(x, y) - 0.5) * 0.18, 0, 1), x, y));

  // 4) Elderly bonsai master (right side, deep green samue!)
  // Ground sandals / dark socks
  fillEllipse(statBase, statOcc, 108, 138, 10, 4.2, (x, y, d) =>
    pick(R.pants, 0.35 - d * 0.15 + (y < 137 ? 0.15 : 0), x, y));
  fillEllipse(statBase, statOcc, 126, 138, 10, 4.2, (x, y, d) =>
    pick(R.pants, 0.35 - d * 0.15 + (y < 137 ? 0.15 : 0), x, y));
  // Dark hakama/samue trousers
  fillCapsule(statBase, statOcc, 109, 108, 108, 135, 10, 8.5, (x, y, t, dx) => {
    const fold = Math.sin(y * 0.28 + x * 0.18) * 0.12;
    return pick(R.pants, clamp(0.50 - dx * 0.28 + fold + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.16, 0, 1), x, y);
  });
  fillCapsule(statBase, statOcc, 124, 108, 126, 135, 10, 8.5, (x, y, t, dx) => {
    const fold = Math.sin(y * 0.28 - x * 0.14) * 0.12;
    return pick(R.pants, clamp(0.46 - dx * 0.28 + fold + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.16, 0, 1), x, y);
  });

  // Samue torso jacket (deep textured forest green linen)
  for (let y = 69; y <= 114; y++) {
    const t = (y - 69) / 45;
    const xl = Math.round(101 - t * 3 + (y < 76 ? (76 - y) * 1.1 : 0));
    const xr = Math.round(133 + t * 5 - (y < 76 ? (76 - y) * 0.9 : 0));
    for (let x = xl; x <= xr; x++) {
      const dx = (x - 117) / 19;
      // Linen slub cross-weave texture
      const weave = ((x & 1) === (y & 1) ? 0.04 : -0.04) + (snoise(x * 0.24, y * 0.24) - 0.5) * 0.2;
      const drape = Math.sin((x - 112) * 0.32 + t * 2.2) * 0.14;
      let v = 0.54 - dx * 0.28 + weave + drape;
      // Waist sash belt (obi)
      if (y >= 98 && y <= 104) v = 0.24 - dx * 0.14 + weave * 0.5;
      // Wrap collar V-opening showing warm dark inner shirt / neck
      const collarX = 113 + (y - 69) * 0.36;
      if (y <= 87 && Math.abs(x - 112) < (87 - y) * 0.38) {
        if (y < 76) {
          setBuf(statBase, statOcc, x, y, pick(R.skin, 0.52 - (x - 112) * 0.04, x, y));
          continue;
        }
        v = 0.18;
      } else if (y >= 69 && y <= 98 && Math.abs(x - collarX) < 2.2) {
        v += 0.18; // raised green samue lapel seam
      }
      setBuf(statBase, statOcc, x, y, pick(R.samue, clamp(v, 0, 1), x, y));
    }
  }
  // Right back hanging sleeve
  fillCapsule(statBase, statOcc, 130, 74, 135, 99, 8.5, 9.5, (x, y, t, dx) => {
    const weave = ((x ^ y) & 1) * 0.06;
    return pick(R.samue, clamp(0.42 - dx * 0.26 + weave + Math.sin(t * Math.PI * 2) * 0.1, 0, 1), x, y);
  });

  // Head (gentle elderly bonsai master looking toward his pine)
  fillEllipse(statBase, statOcc, 114, 52, 14.5, 16.5, (x, y, d) => {
    const dx = (x - 112) / 14.5, dy = (y - 51) / 16.5;
    let v = 0.64 - dx * 0.25 - dy * 0.18 + (snoise(x * 0.35, y * 0.35) - 0.5) * 0.12;
    // Soft ruddy cheek warmth
    if (y > 51 && y < 58 && x < 118 && x > 103) v += 0.08;
    // Forehead wrinkle hint
    if ((y === 45 || y === 47) && x > 105 && x < 116) v -= 0.12;
    // Eyes focused left toward pine
    if ((y === 50 || y === 51) && ((x >= 104 && x <= 107) || (x >= 113 && x <= 116))) {
      return R.outD;
    }
    // Gentle white eyebrows
    if (y === 47 && ((x >= 103 && x <= 108) || (x >= 112 && x <= 117))) return R.hair[4];
    // Nose bridge shade
    if (x === 108 && y >= 52 && y <= 56) v -= 0.18;
    if (x === 107 && y >= 54 && y <= 56) v += 0.12;
    // Ear on right
    return pick(R.skin, clamp(v, 0, 1), x, y);
  });
  // Ear
  fillEllipse(statBase, statOcc, 128, 53, 3.2, 5, (x, y, d) =>
    pick(R.skin, 0.52 - d * 0.22, x, y));

  // Silver-white neatly cropped hair cap
  fillEllipse(statBase, statOcc, 117, 41, 14.8, 10.5, (x, y, d) => {
    if (y > 46 && x < 121) return 0;
    const strand = Math.sin(x * 0.8 + y * 0.3) * 0.14;
    const v = 0.68 - (y - 34) * 0.032 - (x - 114) * 0.015 + strand;
    return pick(R.hair, clamp(v, 0, 1), x, y);
  });
  // Hair sideburns descending on right
  fillCapsule(statBase, statOcc, 125, 43, 125, 53, 4.2, 2.5, (x, y, t, dx) =>
    pick(R.hair, clamp(0.62 - dx * 0.2 + (hash2(x, y) - 0.5) * 0.15, 0, 1), x, y));
  // Neatly trimmed silver mustache & short beard/goatee
  fillEllipse(statBase, statOcc, 110, 62, 10.5, 6.2, (x, y, d) => {
    if (y < 60 && x > 105 && x < 114) return pick(R.skin, 0.35, x, y); // tiny smile hint
    const strand = Math.sin(x * 1.1) * 0.12;
    return pick(R.hair, clamp(0.72 - d * 0.28 + strand, 0, 1), x, y);
  });
  // Gentle calm smile pixel
  for (let x = 107; x <= 112; x++) {
    setBuf(statBase, statOcc, x, 60 + (x === 107 || x === 112 ? 0 : 1), R.skin[0]);
  }

  // Helper to draw textured pine needle clouds into a frame buffer
  function drawPineCloud(buf, occ, cx, cy, rx, ry, swayX, swayY) {
    const mx = cx + swayX, my = cy + swayY;
    for (let y = Math.floor(my - ry - 3); y <= Math.ceil(my + ry + 2); y++) {
      for (let x = Math.floor(mx - rx - 3); x <= Math.ceil(mx + rx + 3); x++) {
        // Scalloped pine pad silhouette
        const ang = Math.atan2((y - my) / ry, (x - mx) / rx);
        const tuft = 1.0 + 0.14 * Math.sin(ang * 7.0) + 0.08 * Math.cos(ang * 13.0);
        const d = Math.hypot((x - mx) / rx, (y - my) / ry);
        // Flat clipped bonsai bottom pad contour
        const flatBot = (y - my) > ry * 0.58;
        if (d > tuft || flatBot) continue;

        const needle = snoise(x * 0.45, y * 0.45) * 0.36 + (hash2(x, y) - 0.5) * 0.24;
        const radFan = Math.sin(ang * 18.0 + d * 4.0) * 0.08;
        let v = 0.58 - (y - my) / ry * 0.34 - (x - mx) / rx * 0.12 + needle + radFan;
        if (y - my > ry * 0.30) v -= 0.24;
        setBuf(buf, occ, x, y, pick(R.pine, clamp(v, 0, 1), x, y));
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = (frame % 24) / 24;
    // Snip happens cleanly around t = 0.28..0.46
    const snip = Math.max(0, Math.sin((t - 0.22) * Math.PI * 3.0)) * (t > 0.2 && t < 0.55 ? 1 : 0);
    const armLift = Math.sin(t * Math.PI * 2) * 1.4 - snip * 2.2;
    const pineSwayX = Math.sin(t * Math.PI * 2) * 1.2 + snip * 1.5;
    const pineSwayY = Math.cos(t * Math.PI * 2) * 0.6;

    workBuf.set(statBase);
    workOcc.set(statOcc);

    // Master's left extended samue sleeve & forearm holding bonsai shears
    const handX = 87, handY = Math.round(72 + armLift);
    fillCapsule(workBuf, workOcc, 108, 79, handX + 7, handY + 3, 9.2, 7.2, (x, y, tt, dx, dy) => {
      const weave = ((x ^ y) & 1) * 0.05;
      return pick(R.samue, clamp(0.55 - dy * 0.28 + weave + Math.sin(tt * 5) * 0.08, 0, 1), x, y);
    });
    // Hand gripping shears
    fillEllipse(workBuf, workOcc, handX + 2, handY, 5.2, 4.4, (x, y, d) =>
      pick(R.skin, clamp(0.68 - d * 0.25 - (y - handY) * 0.06, 0, 1), x, y));

    // Tiny steel bonsai shears opening & snipping closed!
    const spread = 4.2 * (1.0 - snip * 0.85);
    const pivotX = handX - 4, pivotY = handY - 1;
    // Upper blade
    for (let i = 0; i <= 11; i++) {
      const bx = pivotX - i;
      const by = Math.round(pivotY - (i / 11) * (spread + 1.5));
      setBuf(workBuf, workOcc, bx, by, i > 7 ? R.steel[4] : R.steel[3]);
      setBuf(workBuf, workOcc, bx, by + 1, R.steel[1]);
    }
    // Lower blade
    for (let i = 0; i <= 11; i++) {
      const bx = pivotX - i;
      const by = Math.round(pivotY + (i / 11) * spread);
      setBuf(workBuf, workOcc, bx, by, i > 7 ? R.steel[4] : R.steel[2]);
      setBuf(workBuf, workOcc, bx, by + 1, R.steel[0]);
    }
    // Brass-tinted dark handle loops
    for (let i = 0; i <= 6; i++) {
      setBuf(workBuf, workOcc, pivotX + i, pivotY - 2, R.steel[1]);
      setBuf(workBuf, workOcc, pivotX + i, pivotY + 2, R.steel[1]);
    }

    // Pine needle clouds (layered bonsai silhouettes gently rustling)
    drawPineCloud(workBuf, workOcc, 33, 57, 16, 8.5, pineSwayX * 0.9, pineSwayY);
    drawPineCloud(workBuf, workOcc, 71, 61, 14, 7.5, pineSwayX * 1.1, pineSwayY * 0.8);
    drawPineCloud(workBuf, workOcc, 64, 43, 17, 9.0, pineSwayX * 1.0, -pineSwayY * 0.6);
    drawPineCloud(workBuf, workOcc, 48, 36, 18, 9.5, pineSwayX * 1.2, pineSwayY);
    drawPineCloud(workBuf, workOcc, 58, 28, 12, 6.5, pineSwayX * 1.3, pineSwayY);

    // 2 tiny snipped pine leaf flecks fluttering down after snip
    if (t > 0.32 && t < 0.92) {
      const p = (t - 0.32) / 0.60;
      const f1x = Math.round(73 - Math.sin(p * Math.PI * 2) * 5 - p * 4);
      const f1y = Math.round(62 + p * 36);
      const f2x = Math.round(76 + Math.sin(p * Math.PI * 3) * 4);
      const f2y = Math.round(65 + p * 29);
      setBuf(workBuf, workOcc, f1x, f1y, R.pine[5]);
      setBuf(workBuf, workOcc, f1x + 1, f1y, R.pine[3]);
      setBuf(workBuf, workOcc, f2x, f2y, R.pine[4]);
      setBuf(workBuf, workOcc, f2x, f2y + 1, R.pine[2]);
    }
    // Crisp tiny snip sparkle right at shear tip during snap
    if (snip > 0.65) {
      const sx = pivotX - 10, sy = pivotY - 1;
      for (const [dx, dy] of [[-2,-2],[2,-2],[-2,2],[2,2],[0,-3]]) {
        setBuf(workBuf, workOcc, sx + dx, sy + dy, R.steel[4]);
      }
    }

    // Selective dark tinted 1px outline
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workBuf[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = (x < 86 && y < 74) ? R.outG : (x < 88 ? R.outB : R.outD);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return botanical_bonsai_master_hi;
},
function(){
const silver_olive_branch_duo_hi = (() => {
  // 緑と黒の実が付くオリーブの小枝 12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  const R = {
    twig: [hex("#2d2822"), hex("#4c4338"), hex("#6f6454"), hex("#938672"), hex("#b5a791")],
    leaf: [hex("#1f3326"), hex("#314d39"), hex("#4c6f52"), hex("#6c916d"), hex("#94b590"), hex("#bdd4b6"), hex("#dceadd")],
    greenO: [hex("#314a14"), hex("#4d6e1d"), hex("#6f9428"), hex("#94b938"), hex("#b7d650"), hex("#d5eb7a"), hex("#f2fac0")],
    blackO: [hex("#1a1026"), hex("#2e1d40"), hex("#472e5e"), hex("#63447c"), hex("#85639e"), hex("#ad8ec2"), hex("#dfd0ec")],
    spec: hex("#fafffb"),
    outG: hex("#1a2b1d"),
    outB: hex("#22182b"),
    outW: hex("#2b241d")
  };

  // Pre-build a rotated sprite painter into work buffers so swaying branch stays razor-crisp pixel art!
  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function setP(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) return;
    const i = y * size + x;
    workBuf[i] = c;
    workOcc[i] = 1;
  }

  const leafProfile = new Float32Array(65);
  for (let i = 0; i <= 64; i++) {
    leafProfile[i] = Math.pow(Math.sin((i / 64) * Math.PI), 0.85);
  }
  function fastGrain(x, y) {
    let h = Math.imul(x >> 1, 73856093) ^ Math.imul(y >> 1, 19349663);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h >>> 16) & 255) / 127.5) - 1.0;
  }
  function drawTwigSeg(x0, y0, x1, y1, r0, r1) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const v = 0.56 - (dy / (r + 0.1)) * 0.30 + fastGrain(x, y) * 0.12;
          setP(x, y, pick(R.twig, clamp(v, 0, 1), x, y));
        }
      }
    }
  }

  function drawOliveLeaf(bx, by, angle, len, wid, flip) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const padX = Math.ceil(Math.abs(cos) * len + Math.abs(sin) * wid + 2);
    const padY = Math.ceil(Math.abs(sin) * len + Math.abs(cos) * wid + 2);
    const x0 = Math.max(4, Math.floor(bx - (cos < 0 ? padX : wid + 2)));
    const x1 = Math.min(size - 5, Math.ceil(bx + (cos > 0 ? padX : wid + 2)));
    const y0 = Math.max(4, Math.floor(by - (sin < 0 ? padY : wid + 2)));
    const y1 = Math.min(size - 5, Math.ceil(by + (sin > 0 ? padY : wid + 2)));
    for (let y = y0; y <= y1; y++) {
      const dy = y - by;
      for (let x = x0; x <= x1; x++) {
        const dx = x - bx;
        const u = dx * cos + dy * sin;
        if (u < 0 || u > len) continue;
        const v = -dx * sin + dy * cos;
        const t = u / len;
        const halfW = wid * leafProfile[(t * 64) | 0];
        if (Math.abs(v) > halfW) continue;
        const nv = halfW > 0.2 ? v / halfW : 0;

        const isMid = Math.abs(v) < 0.75 && t > 0.06 && t < 0.94;
        const side = flip ? nv : -nv;
        const tex = fastGrain(x, y) * 0.09;
        let val = side > 0 ? 0.64 + (1 - Math.abs(nv)) * 0.24 : 0.36 + (1 - Math.abs(nv)) * 0.18;
        val -= t * 0.10;
        val += tex;
        if (isMid) val = 0.82;
        if (Math.abs(nv) > 0.82) val -= 0.14;
        setP(x, y, pick(R.leaf, clamp(val, 0, 1), x, y));
      }
    }
  }

  function drawOliveBerry(cx, cy, rx, ry, ang, ramp, glintShift) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry) + 2);
    for (let dy = -pad; dy <= pad; dy++) {
      for (let dx = -pad; dx <= pad; dx++) {
        const u = (dx * cos + dy * sin) / rx;
        const v = (-dx * sin + dy * cos) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1.0 - d2));
        const ldir = clamp(0.45 - 0.42 * u - 0.45 * v + 0.52 * nz, 0, 1);
        const rim = (1 - nz) * (v > 0.35 ? 0.18 : 0.04);
        const wax = fastGrain(cx + dx, cy + dy) * 0.04;
        let val = ldir * 0.82 + rim + wax;
        if (v > 0.82 && Math.abs(u) < 0.18) val = 0.06;
        if (v < -0.82 && Math.abs(u) < 0.20) val = 0.12;
        let col = pick(ramp, clamp(val, 0, 1), cx + dx, cy + dy);

        const sx = u + 0.34 - glintShift * 0.08;
        const sy = v + 0.32 + glintShift * 0.06;
        const sDist = Math.hypot(sx * 1.45, sy * 0.88);
        if (sDist < 0.22) col = R.spec;
        else if (sDist < 0.30 && u < 0 && v < 0) col = ramp[ramp.length - 1];
        else if (Math.hypot(u + 0.14, v - 0.12) < 0.10) col = ramp[ramp.length - 1];

        setP(cx + dx, cy + dy, col);
      }
    }
  }

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    const sway = Math.sin(t * Math.PI * 2);
    const sway2 = Math.sin(t * Math.PI * 2 - 0.8);
    workBuf.fill(0);
    workOcc.fill(0);

    // Anchor lower-left woody stem tip (slight sway increasing toward upper-right)
    const p0x = 26, p0y = 112;
    const p1x = 58 + sway * 1.2, p1y = 92 + sway * 0.8;
    const p2x = 89 + sway * 2.4, p2y = 69 + sway * 1.4;
    const p3x = 119 + sway * 3.8, p3y = 44 + sway * 2.0;

    // Back-layer olive leaves
    drawOliveLeaf(p1x - 2, p1y - 2, -2.18 + sway * 0.04, 34, 9.2, false);
    drawOliveLeaf(p2x - 12, p2y + 2, -2.42 + sway * 0.05, 32, 8.8, true);
    drawOliveLeaf(p2x + 3, p2y - 4, -1.35 + sway * 0.05, 34, 9.0, false);
    drawOliveLeaf(p3x - 8, p3y + 2, -0.55 + sway * 0.06, 36, 9.2, true);
    drawOliveLeaf(p3x - 2, p3y - 2, -2.48 + sway * 0.06, 35, 9.4, false);

    // Main woody olive branch
    drawTwigSeg(p0x, p0y, p1x, p1y, 3.0, 2.6);
    drawTwigSeg(p1x, p1y, p2x, p2y, 2.6, 2.2);
    drawTwigSeg(p2x, p2y, p3x, p3y, 2.2, 1.5);
    // Side fork toward right upper green olive
    const fx = p2x + 22 + sway * 2.5, fy = p2y + 2 + sway * 1.5;
    drawTwigSeg(p2x + 2, p2y - 2, fx, fy, 1.9, 1.3);

    // Extra lower-left balancing leaf + top-right leaf tip
    drawOliveLeaf(p0x + 8, p0y - 6, -1.12 + sway * 0.03, 27, 7.6, true);
    drawOliveLeaf(p1x + 12, p1y + 8, 2.75 + sway * 0.04, 28, 8.0, false);
    drawOliveLeaf(p2x + 18, p2y - 10, -0.95 + sway * 0.06, 30, 8.2, true);
    drawOliveLeaf(p3x, p3y, -0.78 + sway * 0.07, 29, 8.0, false);
    drawOliveLeaf(fx + 2, fy - 2, 0.32 + sway * 0.06, 26, 7.4, false);

    // Hanging stems (pedicels) with secondary pendulum lag
    const g1x = Math.round(p1x + 7 + sway2 * 2.4), g1y = Math.round(p1y + 26);
    const b1x = Math.round(p2x + 4 + sway2 * 3.1), b1y = Math.round(p2y + 42);
    const g2x = Math.round(fx + 4 + sway2 * 3.4), g2y = Math.round(fy + 22);

    drawTwigSeg(p1x + 3, p1y + 1, g1x, g1y - 16, 1.3, 1.0);
    drawTwigSeg(p2x - 1, p2y + 2, b1x, b1y - 16, 1.3, 1.0);
    drawTwigSeg(fx, fy + 1, g2x, g2y - 12, 1.2, 0.9);

    // Three plump glossy olives! (2 vivid yellow-green + 1 deep plum-black)
    // Smaller upper-right green olive
    drawOliveBerry(g2x, g2y, 11.5, 15.0, 0.14 + sway2 * 0.05, R.greenO, sway);
    // Larger lower-left green olive
    drawOliveBerry(g1x, g1y, 14.5, 19.0, 0.22 + sway2 * 0.04, R.greenO, sway * 0.8);
    // Rich glossy plum-black ripe olive (center foreground)
    drawOliveBerry(b1x, b1y, 15.2, 19.5, 0.28 + sway2 * 0.05, R.blackO, -sway * 0.7);

    // Selective dark tinted 1px outline (plum around dark olive, forest elsewhere)
    data.fill(0);
    for (let y = 12; y < size - 12; y++) {
      const row = y * size;
      for (let x = 12; x < size - 12; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workBuf[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          const nearBlack = Math.abs(x - b1x) < 20 && Math.abs(y - b1y) < 24;
          data[i] = nearBlack ? R.outB : (y > 95 && x < 55 ? R.outW : R.outG);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silver_olive_branch_duo_hi;
},
function(){
const hot_peppermint_cocoa_hi = (() => {
  // 赤白杖飴を添えたミントココア 12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, v, x, y) {
    const d = bayer[y & 3][x & 3] / 16;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  const R = {
    mug: [hex("#0d2c22"), hex("#144434"), hex("#1d6149"), hex("#298261"), hex("#3fa67d"), hex("#65c89e"), hex("#9ce4c4")],
    cream: [hex("#9eb1c4"), hex("#bfd0df"), hex("#dce7f0"), hex("#eef5fa"), hex("#fcfeff")],
    cocoa: [hex("#24110b"), hex("#3e1e13"), hex("#5e2f1e"), hex("#7c432b")],
    candyR: [hex("#6d121d"), hex("#a41b2c"), hex("#d62b3f"), hex("#f25365"), hex("#ff96a3")],
    candyW: [hex("#b6c6d4"), hex("#dce7f0"), hex("#f5f9fc"), hex("#ffffff")],
    mint: [hex("#163d28"), hex("#24633e"), hex("#3a8f58"), hex("#5cb875"), hex("#8ee09c")],
    clay: [hex("#6a4e37"), hex("#936f50"), hex("#b99572"), hex("#d7b999")],
    steam: [hex("#d0e4f2"), hex("#e5f2fa"), hex("#f6fbff")],
    outG: hex("#0d221c"),
    outR: hex("#47131a"),
    outC: hex("#495969")
  };

  // Static mug & base cocoa buffer
  const statBuf = new Uint32Array(size * size);
  const statOcc = new Uint8Array(size * size);
  function setBuf(buf, occ, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) return;
    const i = y * size + x;
    buf[i] = c;
    occ[i] = 1;
  }

  const mcx = 76;
  // Curved ceramic handle on right side
  for (let y = 84; y <= 132; y++) {
    const t = (y - 108) / 24;
    if (Math.abs(t) > 1) continue;
    const ox = 110 + Math.sqrt(1 - t * t) * 20;
    for (let x = 104; x <= Math.ceil(ox + 3); x++) {
      const distRing = Math.hypot((x - 106) / 21, (y - 108) / 21);
      if (distRing < 0.62 || distRing > 1.02) continue;
      const round = Math.sin(((distRing - 0.62) / 0.40) * Math.PI);
      const v = 0.28 + round * 0.42 - (y - 108) * 0.012 + (x > 118 ? 0.14 : 0);
      setBuf(statBuf, statOcc, x, y, pick(R.mug, clamp(v, 0, 1), x, y));
    }
  }

  // Deep forest-green glazed ceramic mug body
  for (let y = 74; y <= 143; y++) {
    const t = (y - 74) / 69; // 0 rim -> 1 foot
    const bottomCurve = t > 0.88 ? Math.pow((t - 0.88) / 0.12, 2) * 5.5 : 0;
    const hw = Math.round(37 - bottomCurve);
    for (let x = mcx - hw; x <= mcx + hw; x++) {
      const u = (x - mcx) / hw;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      // Subtle rim curve arc at bottom
      const rimArc = Math.round(nz * 4.5);
      if (y > 139 + rimArc) continue;
      const glaze = (snoise(x * 0.22, y * 0.18) - 0.5) * 0.10;
      let v = 0.26 + Math.pow(nz, 0.85) * 0.52 - u * 0.26 + glaze;
      // Vertical ceramic specular sheen ribbon on upper-left curve
      if (u > -0.68 && u < -0.40 && y < 126 && y > 82) {
        v += 0.26 * (1 - Math.abs(u + 0.54) / 0.14);
      }
      // Cream horizontal band near base
      const bandY = 126 + Math.round(nz * 4);
      if (y >= bandY && y <= bandY + 4) {
        const cv = 0.62 + nz * 0.28 - u * 0.18;
        setBuf(statBuf, statOcc, x, y, pick(R.cream, clamp(cv, 0, 1), x, y));
        continue;
      }
      // Exposed warm unglazed clay foot rim
      if (y >= 136 + rimArc) {
        const clv = 0.45 + nz * 0.35 - u * 0.2;
        setBuf(statBuf, statOcc, x, y, pick(R.clay, clamp(clv, 0, 1), x, y));
        continue;
      }
      // Pale snowflake star emblem on front face
      const sy = 104 + Math.round(nz * 2);
      const sx = mcx + 1;
      const adx = Math.abs(x - sx), ady = Math.abs(y - sy);
      if ((adx === 0 && ady <= 9) || (ady === 0 && adx <= 9) || (Math.abs(adx - ady) <= 0.5 && adx <= 6)) {
        if (adx + ady >= 3) {
          setBuf(statBuf, statOcc, x, y, pick(R.cream, 0.72 - Math.abs(u) * 0.2, x, y));
          continue;
        }
      }
      if (adx <= 1 && ady <= 1) {
        setBuf(statBuf, statOcc, x, y, R.cream[4]);
        continue;
      }
      setBuf(statBuf, statOcc, x, y, pick(R.mug, clamp(v, 0, 1), x, y));
    }
  }

  // Dark glazed mug rim lip + rich cocoa surface
  for (let y = 66; y <= 84; y++) {
    for (let x = mcx - 38; x <= mcx + 38; x++) {
      const d = Math.hypot((x - mcx) / 38, (y - 75) / 9.2);
      if (d > 1.0) continue;
      if (d > 0.87) {
        const u = (x - mcx) / 38;
        const v = 0.62 - u * 0.22 + (y < 75 ? 0.14 : -0.14);
        setBuf(statBuf, statOcc, x, y, pick(R.mug, clamp(v, 0, 1), x, y));
      } else {
        const n = snoise(x * 0.3, y * 0.3);
        const v = 0.36 + (1 - d) * 0.35 + (n - 0.5) * 0.25;
        setBuf(statBuf, statOcc, x, y, pick(R.cocoa, clamp(v, 0, 1), x, y));
      }
    }
  }

  // Glossy red-and-white diagonal striped peppermint candy cane tucked on right!
  function drawCandyCane(buf, occ, sway) {
    // Path: stem descending into cream, curving cleanly over right side into hook
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const sx = 93 + u * 16 + sway * 0.4;
      const sy = 69 - u * 26;
      pts.push([sx, sy, u * 30]);
    }
    for (let i = 1; i <= 18; i++) {
      const ang = -Math.PI * 0.90 + (i / 18) * Math.PI * 1.15;
      const sx = 117 + Math.cos(ang) * 10.5 + sway * 0.4;
      const sy = 44 + Math.sin(ang) * 11.5;
      pts.push([sx, sy, 30 + i * 2.1]);
    }
    const r = 6.2;
    for (let k = 0; k < pts.length; k++) {
      const [px, py, arc] = pts[k];
      const next = pts[Math.min(k + 1, pts.length - 1)];
      const prev = pts[Math.max(k - 1, 0)];
      const tx = next[0] - prev[0], ty = next[1] - prev[1];
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      for (let off = -r; off <= r; off += 0.65) {
        const x = Math.round(px + nx * off);
        const y = Math.round(py + ny * off);
        const u = off / r;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        // Spiral peppermint barber-pole stripe!
        const stripe = ((arc * 0.24 + u * 0.65) % 1 + 1) % 1;
        const isRed = (stripe < 0.42) || (stripe > 0.72 && stripe < 0.80); // classic thick + thin stripe
        let v = 0.28 + nz * 0.56 - u * 0.16;
        if (u > -0.58 && u < -0.25) v += 0.18; // candy gloss line
        const col = pick(isRed ? R.candyR : R.candyW, clamp(v, 0, 1), x, y);
        setBuf(buf, occ, x, y, col);
      }
    }
  }

  // Fresh green mint leaf pair peeking out on left side of cream
  function drawMintLeaf(buf, occ, bx, by, ang, len, wid) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const pad = Math.ceil(len + 3);
    for (let dy = -pad; dy <= pad; dy++) {
      for (let dx = -pad; dx <= pad; dx++) {
        const u = dx * cos + dy * sin;
        const v = -dx * sin + dy * cos;
        if (u < 0 || u > len) continue;
        const t = u / len;
        const hw = wid * Math.sin(t * Math.PI) * (1.0 + 0.12 * Math.sin(t * Math.PI * 6));
        if (Math.abs(v) > hw) continue;
        const nv = Math.abs(v) / (hw || 1);
        let val = 0.62 - Math.abs(nv) * 0.28 - (v > 0 ? 0.12 : -0.08);
        if (Math.abs(v) < 0.7) val += 0.16;
        setBuf(buf, occ, bx + dx, by + dy, pick(R.mint, clamp(val, 0, 1), bx + dx, by + dy));
      }
    }
  }

  // Sculpted fluffy white whipped cream swirl with peppermint flecks
  function drawWhippedCream(buf, occ, bobY) {
    const tiers = [
      { cy: 67 + bobY * 0.3, rx: 32, ry: 12.5, wave: 4 },
      { cy: 58 + bobY * 0.6, rx: 25, ry: 11.5, wave: 3 },
      { cy: 49 + bobY * 0.9, rx: 17, ry: 9.5, wave: 2 },
      { cy: 41 + bobY * 1.1, rx: 9.5, ry: 7.5, wave: 1 }
    ];
    for (const tr of tiers) {
      for (let y = Math.floor(tr.cy - tr.ry - 2); y <= Math.ceil(tr.cy + tr.ry + 2); y++) {
        for (let x = Math.floor(mcx - tr.rx - 2); x <= Math.ceil(mcx + tr.rx + 2); x++) {
          const dx = (x - mcx) / tr.rx;
          const dy = (y - tr.cy) / tr.ry;
          const ridge = 1.0 + 0.08 * Math.sin(dx * Math.PI * tr.wave);
          const d = Math.hypot(dx, dy);
          if (d > ridge) continue;
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d / ridge)));
          // Helical swirl ridges
          const swirl = Math.sin(dx * 5.2 + dy * 3.8) * 0.14;
          let v = 0.56 + nz * 0.36 - dx * 0.16 - dy * 0.22 + swirl;
          if (dy > 0.55) v -= 0.26; // crisp cool fold shadow between cream tiers
          const h = hash2(x, y);
          // Crushed peppermint red & mint flecks + cocoa dust specks!
          if (h > 0.978) {
            setBuf(buf, occ, x, y, R.candyR[2]);
            continue;
          }
          if (h > 0.962 && h <= 0.972) {
            setBuf(buf, occ, x, y, R.mint[3]);
            continue;
          }
          if (h < 0.014 && dy > -0.2) {
            setBuf(buf, occ, x, y, R.cocoa[2]);
            continue;
          }
          setBuf(buf, occ, x, y, pick(R.cream, clamp(v, 0, 1), x, y));
        }
      }
    }
    // Cute curved whipped cream peak swirl tip
    for (let i = 0; i <= 7; i++) {
      const px = mcx + Math.round(i * 0.9);
      const py = Math.round(35 + bobY * 1.15 - Math.sin((i / 7) * Math.PI) * 3.8);
      const r = Math.max(1, 3.2 - i * 0.35);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            setBuf(buf, occ, px + dx, py + dy, dy < 0 ? R.cream[4] : R.cream[2]);
          }
        }
      }
    }
  }

  const workBuf = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function drawSteamPuff(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = (cy + dy) | 0;
      if (y < 6 || y >= size - 6) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const x = (cx + dx) | 0;
        if (x < 6 || x >= size - 6) continue;
        if (Math.hypot(dx, dy) / r > 0.72 && ((x + y) & 1)) continue;
        data[y * size + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = (frame % 48) / 48;
    const bob = Math.sin(t * Math.PI * 2) * 1.3;
    const caneSway = Math.sin(t * Math.PI * 2 - 0.5) * 1.2;

    workBuf.set(statBuf);
    workOcc.set(statOcc);

    drawCandyCane(workBuf, workOcc, caneSway);
    drawMintLeaf(workBuf, workOcc, 52, 69 + bob * 0.2, -2.55, 22, 7.5);
    drawMintLeaf(workBuf, workOcc, 56, 65 + bob * 0.2, -1.95, 16, 5.5);
    drawWhippedCream(workBuf, workOcc, bob);

    // Selective tinted 1px outline
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workBuf[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          if (x > 96 && y < 68) data[i] = R.outR;
          else if (y < 72 && x > 42 && x < 104) data[i] = R.outC;
          else data[i] = R.outG;
        }
      }
    }

    // Soft rising white cozy steam wisps
    const streams = [
      { x0: 52, phase: 0.0, amp: 4.5, h: 28 },
      { x0: 66, phase: 0.45, amp: 4.0, h: 24 },
      { x0: 88, phase: 0.25, amp: 4.5, h: 22 }
    ];
    for (let si = 0; si < streams.length; si++) {
      const st = streams[si];
      for (let k = 0; k < 4; k++) {
        const life = (t + st.phase + k * 0.25) % 1;
        const px = st.x0 + Math.sin(life * Math.PI * 2 + si * 1.4) * st.amp;
        const py = 46 - life * st.h;
        const rad = (2.8 + Math.sin(life * Math.PI) * 2.1);
        drawSteamPuff(px, py, rad, life < 0.4 ? R.steam[0] : life < 0.75 ? R.steam[1] : R.steam[2]);
      }
    }

    // Subtle candy glint star
    const gp = Math.sin(t * Math.PI * 2);
    if (gp > 0.35) {
      const sx = 123, sy = 38;
      data[sy * size + sx] = R.candyW[3];
      data[sy * size + sx - 1] = R.candyW[2];
      data[sy * size + sx + 1] = R.candyW[2];
      data[(sy - 1) * size + sx] = R.candyW[2];
      data[(sy + 1) * size + sx] = R.candyW[2];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hot_peppermint_cocoa_hi;
}
]);
