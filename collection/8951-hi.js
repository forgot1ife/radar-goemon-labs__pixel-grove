window.pixelBatch("8951-hi",[
function(){
const nat_red_tulip_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const sprite = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.24) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const stemR = ramp("#163d28", "#226135", "#388a41", "#5eb352", "#91d66f");
  const leafR = ramp("#143829", "#1d5936", "#2d8543", "#48ab50", "#76cf63", "#aee882");
  const petalR = ramp("#42081a", "#6e0f21", "#a31524", "#cf2029", "#eb3a34", "#ff6652", "#ffa894");
  const inkP = hex("#300916");
  const inkG = hex("#132e22");
  const inkPL = hex("#6e1824");

  const cx = 82;

  // Cylindrical green stem
  for (let y = 78; y <= 144; y++) {
    const t = (y - 78) / 66;
    const hw = 4.2 + t * 0.9;
    const sx = cx + Math.sin(t * 2.2) * 1.3;
    for (let x = Math.floor(sx - hw); x <= Math.ceil(sx + hw); x++) {
      const u = (x - sx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const shadow = t < 0.22 ? -0.35 * (1 - t / 0.22) : 0;
      raw[y * N + x] = pick(stemR, 0.34 + z * 0.45 - u * 0.25 + shadow, x, y, 0.22);
    }
  }

  // Two broad arching ribbed tulip leaves
  function drawLeaf(side) {
    for (let y = 66; y <= 144; y++) {
      const t = (y - 66) / 78;
      const spineX = cx + side * (Math.pow(1 - t, 0.72) * 38 + Math.sin(t * Math.PI) * 10);
      const hw = Math.sin(Math.pow(t, 0.65) * Math.PI) * 16.5 + (t > 0.7 ? (1 - t) * 8 : 0);
      if (hw < 0.6) continue;
      for (let x = Math.floor(spineX - hw); x <= Math.ceil(spineX + hw); x++) {
        if (x < 6 || x >= N - 6) continue;
        const u = (x - spineX) / hw;
        const rib = Math.sin(u * 9) * 0.08;
        const centerVein = Math.abs(u) < 0.10 ? -0.14 : 0;
        const edgeRim = Math.abs(u) > 0.85 ? 0.16 : 0;
        const lit = clamp(0.46 + (1 - Math.abs(u)) * 0.22 - (side > 0 ? 0.14 : -0.10) + (1 - t) * 0.22 + rib + centerVein + edgeRim - t * 0.24, 0, 1);
        raw[y * N + x] = pick(leafR, lit, x, y, 0.24);
      }
    }
  }
  drawLeaf(-1);
  drawLeaf(1);

  // Glistening dewdrop on left leaf
  const dewX = 46, dewY = 104;
  for (let y = dewY - 3; y <= dewY + 3; y++) {
    for (let x = dewX - 2; x <= dewX + 2; x++) {
      const d = Math.hypot((x - dewX) / 2.2, (y - dewY) / 3.0);
      if (d <= 1) raw[y * N + x] = d < 0.4 && y < dewY ? hex("#ffffff") : y > dewY + 1 ? hex("#216b40") : hex("#b5f5d8");
    }
  }

  // Plump rounded tulip chalice petals with rich deep crimson shading
  function drawPetal(pcx, pcy, rx, ry, rot, bias, rimGlow, edgeDark) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let y = Math.floor(pcy - ry - 6); y <= Math.ceil(pcy + ry + 6); y++) {
      for (let x = Math.floor(pcx - rx - 6); x <= Math.ceil(pcx + rx + 6); x++) {
        const lx = (x - pcx) * cr + (y - pcy) * sr;
        const ly = -(x - pcx) * sr + (y - pcy) * cr;
        const v = ly / ry; // -1 tip, +1 bottom
        if (v < -1 || v > 1) continue;
        // Classic tulip egg-chalice width: rounded full lower belly curving inward to soft point
        const belly = Math.pow(Math.max(0, 1 - v * v), 0.52);
        const taper = v < 0 ? belly * (0.86 + 0.14 * (1 + v)) : belly * 1.05;
        const u = lx / (rx * taper || 1);
        if (Math.abs(u) > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
        const vein = Math.sin(u * 13 + v * 2.2) * 0.06;
        const rim = (Math.abs(u) > 0.80 && v < 0.25 && v > -0.82) ? rimGlow : 0;
        const baseShade = v > 0.35 ? -(v - 0.35) * 0.52 : 0;
        const spec = Math.exp(-Math.pow((u + 0.28) / 0.26, 2) - Math.pow((v + 0.10) / 0.42, 2)) * 0.22;
        const lit = clamp(0.32 + z * 0.36 - u * 0.22 - v * 0.12 + bias + vein + rim + baseShade + spec, 0, 1);
        raw[y * N + x] = (edgeDark && Math.abs(u) > 0.90 && v > -0.8) ? petalR[1] : pick(petalR, lit, x, y, 0.22);
      }
    }
  }

  // Dark inner chalice depth petals
  drawPetal(cx, 50, 15, 28, 0, -0.36, 0.04, false);
  // Left & right cradling outer petals curving gracefully inward at tip
  drawPetal(cx - 13, 55, 19, 31, -0.26, 0.02, 0.18, true);
  drawPetal(cx + 13, 55, 19, 31, 0.26, -0.14, 0.10, true);
  // Hero plump front crimson center petal
  drawPetal(cx, 55, 18.5, 31.5, 0, 0.14, 0.22, true);

  // Calyx base seam joining stem to flower cup
  for (let y = 80; y <= 87; y++) {
    for (let x = cx - 8; x <= cx + 8; x++) {
      if (Math.abs(x - cx) <= 8 - (y - 80) * 0.8) raw[y * N + x] = pick(stemR, 0.38 - (x - cx) * 0.04, x, y);
    }
  }

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) sprite[i] = raw[i];
      else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
        sprite[i] = y < 80 ? (y < 36 ? inkPL : inkP) : inkG;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const swayAmt = Math.sin(ph) * 6.5;
    out.fill(0);

    for (let y = 12; y <= 148; y++) {
      const h = clamp((144 - y) / 122, 0, 1);
      const dx = Math.round(swayAmt * h * h);
      const dy = Math.round(Math.abs(swayAmt * h * h) * 0.18);
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      for (let x = 6; x < N - 6; x++) {
        const sx = x - dx;
        if (sx < 0 || sx >= N) continue;
        const c = sprite[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }

    if (f % 24 < 6) {
      const h = clamp((144 - dewY) / 122, 0, 1);
      const ddx = dewX + Math.round(swayAmt * h * h);
      const ddy = dewY + Math.round(Math.abs(swayAmt * h * h) * 0.18);
      out[(ddy - 1) * N + ddx] = hex("#ffffff");
      out[(ddy - 2) * N + ddx] = hex("#e3fff2");
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_red_tulip_hi;
},
function(){
const nat_yellow_sunflower_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stemBuf = new Uint32Array(N * N);
  const headBuf = new Uint32Array(N * N);
  const stemRaw = new Uint32Array(N * N);
  const headRaw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.25) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const stemR = ramp("#184028", "#246636", "#3a8f41", "#61b552", "#96d973");
  const leafR = ramp("#153d29", "#226639", "#369447", "#59bd57", "#8ee075");
  const petalFront = ramp("#8f4712", "#c97416", "#f0a51f", "#ffcf33", "#ffe86b", "#fff7b8");
  const petalBack = ramp("#6e3310", "#a65914", "#d6821c", "#f0b02b", "#ffd654");
  const seedR = ramp("#241214", "#3d1e18", "#5c301f", "#82492a", "#ad6a38");
  const inkG = hex("#142e20");
  const inkP = hex("#592b0e");
  const inkPL = hex("#8a4f16");

  const cx = 82, cy = 62;

  // Sturdy fibrous stem & two heart-shaped side leaves
  for (let y = 78; y <= 145; y++) {
    const t = (y - 78) / 67;
    const hw = 4.6 + t * 0.8;
    const sx = cx + Math.sin(t * 2.0) * 1.6;
    for (let x = Math.floor(sx - hw); x <= Math.ceil(sx + hw); x++) {
      const u = (x - sx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const cast = t < 0.25 ? -0.35 * (1 - t / 0.25) : 0;
      stemRaw[y * N + x] = pick(stemR, 0.36 + z * 0.44 - u * 0.24 + cast, x, y, 0.22);
    }
  }
  function drawSideLeaf(side, attachY, len, width) {
    for (let i = 0; i <= len; i++) {
      const t = i / len;
      const lx = cx + side * (i + 3);
      const ly = attachY - Math.sin(t * Math.PI * 0.75) * 9 + t * 8;
      const halfH = Math.sin(Math.pow(t, 0.6) * Math.PI) * width;
      for (let y = Math.floor(ly - halfH); y <= Math.ceil(ly + halfH); y++) {
        const v = (y - ly) / (halfH || 1);
        const serr = Math.abs(Math.sin(t * 22)) * 0.14;
        if (Math.abs(v) > 0.92 + serr * 0.4) continue;
        const vein = Math.abs(v) < 0.1 ? -0.15 : 0;
        const lit = clamp(0.46 - v * 0.26 - (side > 0 ? 0.08 : -0.08) + vein + (1 - t) * 0.12, 0, 1);
        stemRaw[y * N + Math.round(lx)] = pick(leafR, lit, Math.round(lx), y, 0.22);
      }
    }
  }
  drawSideLeaf(-1, 114, 29, 10);
  drawSideLeaf(1, 122, 26, 9);

  // Draw tapered sunflower petal along angle `a`
  function drawPetal(a, rStart, rEnd, maxW, pal, bias) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const pad = rEnd + 3;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const proj = dx * ca + dy * sa;
        if (proj < rStart || proj > rEnd) continue;
        const t = (proj - rStart) / (rEnd - rStart);
        const w = Math.sin(Math.pow(t, 0.58) * Math.PI) * maxW;
        const perp = -dx * sa + dy * ca;
        if (Math.abs(perp) > w) continue;
        const u = perp / (w || 1);
        // Sculpted petal ridge crease along center
        const ridge = (1 - Math.abs(u)) * 0.22 - (Math.abs(u) < 0.18 ? 0.12 : 0);
        const baseShade = t < 0.25 ? -(0.25 - t) * 1.4 : 0;
        const dirLight = (-dx * 0.45 - dy * 0.55) / (rEnd * 1.1);
        const lit = clamp(0.56 + ridge + dirLight * 0.28 + baseShade + bias + (t > 0.72 ? 0.10 : 0), 0, 1);
        const c = pick(pal, lit, x, y, 0.22);
        // Subtle petal edge definition between overlapping neighbors
        headRaw[y * N + x] = (Math.abs(u) > 0.86 && t > 0.15 && t < 0.85) ? pal[1] : c;
      }
    }
  }

  // Back ring (14 slightly darker amber-gold petals)
  for (let i = 0; i < 14; i++) {
    drawPetal((i + 0.5) * (Math.PI * 2 / 14), 19, 44, 7.6, petalBack, -0.06);
  }
  // Front hero ring (14 bright golden petals)
  for (let i = 0; i < 14; i++) {
    drawPetal(i * (Math.PI * 2 / 14), 19, 46, 7.4, petalFront, 0.08);
  }

  // Convex brown seed head with golden-angle Fibonacci spiral seeds!
  const seedR0 = 23.5;
  for (let y = Math.floor(cy - seedR0 - 1); y <= Math.ceil(cy + seedR0 + 1); y++) {
    for (let x = Math.floor(cx - seedR0 - 1); x <= Math.ceil(cx + seedR0 + 1); x++) {
      const u = (x - cx) / seedR0, v = (y - cy) / seedR0;
      const d2 = u * u + v * v;
      if (d2 > 1) continue;
      const d = Math.sqrt(d2);
      const z = Math.sqrt(1 - d2);
      let lit = 0.25 + z * 0.36 - u * 0.22 - v * 0.26;
      if (d > 0.85) lit += 0.16; // ring of bright immature pollen florets
      headRaw[y * N + x] = d > 0.88 ? pick(petalBack, 0.55 - v * 0.25, x, y, 0.2) : pick(seedR, lit, x, y, 0.22);
    }
  }
  // Stamp crisp individual phyllotaxis seeds across the domed disk
  for (let i = 0; i < 120; i++) {
    const rad = Math.sqrt(i / 120) * 19.6;
    const ang = i * 2.39996;
    const sx = Math.round(cx + Math.cos(ang) * rad);
    const sy = Math.round(cy + Math.sin(ang) * rad);
    const lit = clamp(0.62 - (sx - cx) * 0.015 - (sy - cy) * 0.018, 0, 1);
    headRaw[sy * N + sx] = pick(seedR, lit + 0.16, sx, sy, 0.1);
    if (rad > 7) headRaw[(sy + 1) * N + sx] = seedR[0];
  }

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (stemRaw[i]) stemBuf[i] = stemRaw[i];
      else if (stemRaw[i - 1] || stemRaw[i + 1] || stemRaw[i - N] || stemRaw[i + N]) stemBuf[i] = inkG;

      if (headRaw[i]) headBuf[i] = headRaw[i];
      else if (headRaw[i - 1] || headRaw[i + 1] || headRaw[i - N] || headRaw[i + N]) {
        headBuf[i] = y < 44 ? inkPL : inkP;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const nod = Math.sin(ph) * 0.075;
    const shiftX = Math.round(Math.sin(ph) * 4.2);
    out.fill(0);

    // Stem gently bends toward the sun
    for (let y = 70; y <= 148; y++) {
      const h = clamp((145 - y) / 75, 0, 1);
      const dx = Math.round(shiftX * h * h);
      for (let x = 10; x < N - 10; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < N && stemBuf[y * N + sx]) out[y * N + x] = stemBuf[y * N + sx];
      }
    }

    // Sunflower head rotates & sways slightly on neck
    const cn = Math.cos(nod), sn = Math.sin(nod);
    for (let y = 6; y <= 118; y++) {
      for (let x = 22; x <= 142; x++) {
        const dx = x - (cx + shiftX);
        const dy = y - cy;
        const sx = Math.round(cx + dx * cn + dy * sn);
        const sy = Math.round(cy - dx * sn + dy * cn);
        if (sx >= 0 && sx < N && sy >= 0 && sy < N && headBuf[sy * N + sx]) {
          out[y * N + x] = headBuf[sy * N + sx];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_yellow_sunflower_hi;
},
function(){
const nat_white_daisy_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stemBuf = new Uint32Array(N * N);
  const headBuf = new Uint32Array(N * N);
  const stemRaw = new Uint32Array(N * N);
  const headRaw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.24) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const stemR = ramp("#19452c", "#296e3b", "#449c4b", "#71c763", "#a8e68c");
  const whiteFront = ramp("#95a3c4", "#bec9e0", "#dde5f2", "#f2f5fc", "#ffffff");
  const whiteBack = ramp("#7d8cb0", "#a6b3cf", "#c9d4e8", "#e3eaf5", "#f7faff");
  const centerR = ramp("#8f4a12", "#c97a16", "#f0ae22", "#ffd647", "#fff099");
  const inkG = hex("#183324");
  const inkP = hex("#576687");
  const inkPL = hex("#8494b5");

  const cx = 82, cy = 62;

  // Slender green stem & two delicate notched leaves
  for (let y = 76; y <= 145; y++) {
    const t = (y - 76) / 69;
    const hw = 3.2 + t * 0.6;
    const sx = cx - Math.sin(t * 2.5) * 1.8;
    for (let x = Math.floor(sx - hw); x <= Math.ceil(sx + hw); x++) {
      const u = (x - sx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const cast = t < 0.22 ? -0.35 * (1 - t / 0.22) : 0;
      stemRaw[y * N + x] = pick(stemR, 0.36 + z * 0.44 - u * 0.24 + cast, x, y, 0.22);
    }
  }
  function drawNotchLeaf(side, attachY, len, hMax) {
    for (let i = 0; i <= len; i++) {
      const t = i / len;
      const lx = Math.round(cx + side * (i + 2));
      const ly = attachY - Math.sin(t * Math.PI * 0.7) * 8 + t * 10;
      const hw = Math.sin(Math.pow(t, 0.65) * Math.PI) * hMax;
      for (let y = Math.floor(ly - hw); y <= Math.ceil(ly + hw); y++) {
        const v = (y - ly) / (hw || 1);
        const notch = Math.sin(t * 14) * 0.16;
        if (Math.abs(v) > 0.90 + notch * 0.5) continue;
        const vein = Math.abs(v) < 0.12 ? -0.16 : 0;
        stemRaw[y * N + lx] = pick(stemR, 0.50 - v * 0.28 + vein + (1 - t) * 0.14, lx, y, 0.2);
      }
    }
  }
  drawNotchLeaf(-1, 118, 28, 7.5);
  drawNotchLeaf(1, 126, 25, 6.8);

  // Delicate slender white daisy petals
  function drawPetal(a, rStart, rEnd, maxW, pal, bias) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const pad = rEnd + 3;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const proj = dx * ca + dy * sa;
        if (proj < rStart || proj > rEnd) continue;
        const t = (proj - rStart) / (rEnd - rStart);
        const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * maxW;
        const perp = -dx * sa + dy * ca;
        if (Math.abs(perp) > w) continue;
        const u = perp / (w || 1);
        const dimple = Math.abs(u) < 0.20 ? -0.14 : (1 - Math.abs(u)) * 0.16;
        const baseShade = t < 0.22 ? -(0.22 - t) * 1.45 : 0;
        const key = (-dx * 0.4 - dy * 0.5) / (rEnd * 1.2);
        const lit = clamp(0.62 + dimple + key * 0.22 + baseShade + bias, 0, 1);
        headRaw[y * N + x] = (Math.abs(u) > 0.88 && t < 0.85) ? pal[0] : pick(pal, lit, x, y, 0.2);
      }
    }
  }

  // Back ring (12 softer cool-white petals)
  for (let i = 0; i < 12; i++) {
    drawPetal((i + 0.5) * (Math.PI * 2 / 12), 14, 43, 6.2, whiteBack, -0.08);
  }
  // Front hero ring (12 pure crisp petals)
  for (let i = 0; i < 12; i++) {
    drawPetal(i * (Math.PI * 2 / 12), 14, 45, 6.0, whiteFront, 0.08);
  }

  // Domed golden floret center with fine stipple texture
  const radC = 15.5;
  for (let y = Math.floor(cy - radC - 1); y <= Math.ceil(cy + radC + 1); y++) {
    for (let x = Math.floor(cx - radC - 1); x <= Math.ceil(cx + radC + 1); x++) {
      const u = (x - cx) / radC, v = (y - cy) / radC;
      const d2 = u * u + v * v;
      if (d2 > 1) continue;
      const z = Math.sqrt(1 - d2);
      const bump = (((x * 3 + y * 5) & 3) === 0) ? 0.16 : (((x + y * 2) & 3) === 1 ? -0.14 : 0);
      const lit = clamp(0.28 + z * 0.48 - u * 0.22 - v * 0.28 + bump, 0, 1);
      headRaw[y * N + x] = pick(centerR, lit, x, y, 0.2);
    }
  }

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (stemRaw[i]) stemBuf[i] = stemRaw[i];
      else if (stemRaw[i - 1] || stemRaw[i + 1] || stemRaw[i - N] || stemRaw[i + N]) stemBuf[i] = inkG;

      if (headRaw[i]) headBuf[i] = headRaw[i];
      else if (headRaw[i - 1] || headRaw[i + 1] || headRaw[i - N] || headRaw[i + N]) {
        headBuf[i] = y < 44 ? inkPL : inkP;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const nod = Math.sin(ph) * 0.085;
    const shiftX = Math.round(Math.sin(ph) * 5.0);
    out.fill(0);

    for (let y = 70; y <= 148; y++) {
      const h = clamp((145 - y) / 75, 0, 1);
      const dx = Math.round(shiftX * h * h);
      for (let x = 12; x < N - 12; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < N && stemBuf[y * N + sx]) out[y * N + x] = stemBuf[y * N + sx];
      }
    }

    const cn = Math.cos(nod), sn = Math.sin(nod);
    for (let y = 8; y <= 116; y++) {
      for (let x = 22; x <= 142; x++) {
        const dx = x - (cx + shiftX);
        const dy = y - cy;
        const sx = Math.round(cx + dx * cn + dy * sn);
        const sy = Math.round(cy - dx * sn + dy * cn);
        if (sx >= 0 && sx < N && sy >= 0 && sy < N && headBuf[sy * N + sx]) {
          out[y * N + x] = headBuf[sy * N + sx];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_white_daisy_hi;
},
function(){
const nat_four_leaf_clover_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const sprite = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.24) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const leafR = ramp("#113325", "#195732", "#26803d", "#3dab4b", "#6bd15c", "#a3ed7e", "#dcffb2");
  const stemR = ramp("#113323", "#1e5732", "#348240", "#5eb857");
  const chevron = hex("#ccffa8");
  const inkD = hex("#112b1f");
  const inkL = hex("#286138");

  const cx = 82, cy = 69;

  // Slender curving stem extending gracefully down-right
  for (let i = 0; i <= 76; i++) {
    const t = i / 76;
    const sx = cx + Math.sin(t * 1.9) * 11 + t * 5;
    const sy = cy + 6 + t * 65;
    const hw = 3.2 - t * 0.4;
    for (let dx = -4; dx <= 4; dx++) {
      if (Math.abs(dx) <= hw) {
        const u = dx / hw;
        const lit = clamp(0.45 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.35 - u * 0.25 - t * 0.15, 0, 1);
        raw[Math.round(sy) * N + Math.round(sx + dx)] = pick(stemR, lit, Math.round(sx + dx), Math.round(sy), 0.2);
      }
    }
  }

  // Distinct heart-shaped clover leaflet using twin rounded outer lobes + deep V-cleft!
  function drawHeartLeaflet(ang, bias) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const L = 46;
    const tmp = new Uint32Array(N * N);
    for (let y = cy - 58; y <= cy + 58; y++) {
      for (let x = cx - 58; x <= cx + 58; x++) {
        if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
        const dx = x - cx, dy = y - cy;
        const p = dx * ca + dy * sa; // along axis from center -> tip
        const q = -dx * sa + dy * ca; // perpendicular across leaflet
        if (p < 1 || p > L + 6) continue;
        const u = p / L; // 0..1
        // Narrow stem pinch -> twin wide heart lobes centered around (p=0.72*L, q=+-0.26*L)
        const dL = Math.hypot((p - L * 0.70) / (L * 0.31), (q + L * 0.23) / (L * 0.26));
        const dR = Math.hypot((p - L * 0.70) / (L * 0.31), (q - L * 0.23) / (L * 0.26));
        const inLobes = (dL <= 1.0 || dR <= 1.0);
        // Tapered wedge connecting center stem to the two plump rounded lobes
        const wedgeW = clamp(u / 0.72, 0, 1) * (L * 0.42);
        const inWedge = (p <= L * 0.72 && Math.abs(q) <= wedgeW && !(u > 0.56 && Math.abs(q) < (u - 0.56) * L * 0.5));
        if (!inLobes && !inWedge) continue;

        const qn = q / (L * 0.46);
        const distLobe = Math.min(dL, dR);
        const puff = Math.max(0, 1 - Math.min(1, distLobe)) * 0.22;
        const vein = (Math.abs(q) < 1.15 && u < 0.76) ? -0.22 : 0;
        // Faint pale-mint V-chevron stripe across heart leaf
        const chevPos = u - 0.37 - Math.abs(qn) * 0.22;
        const isChev = Math.abs(chevPos) < 0.055 && Math.abs(qn) < 0.65 && vein === 0;
        const baseShade = u < 0.28 ? -(0.28 - u) * 0.95 : 0;
        const key = (-dx * 0.42 - dy * 0.52) / 56;
        const lit = clamp(0.46 + puff + vein + key * 0.30 + baseShade + bias, 0, 1);

        if (isChev) {
          tmp[y * N + x] = Math.abs(chevPos) < 0.025 && lit > 0.45 ? chevron : pick(leafR, lit + 0.24, x, y, 0.16);
        } else {
          tmp[y * N + x] = pick(leafR, lit, x, y, 0.22);
        }
      }
    }
    // Crisp dark jade separation crease around each heart leaflet before stamping
    for (let y = cy - 58; y <= cy + 58; y++) {
      for (let x = cx - 58; x <= cx + 58; x++) {
        const i = y * N + x;
        if (tmp[i]) raw[i] = tmp[i];
        else if (raw[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) {
          raw[i] = inkD;
        }
      }
    }
  }

  // Spread the 4 heart leaflets cleanly apart so every heart notch is unmistakable!
  drawHeartLeaflet(Math.PI * 0.25 + 0.03, -0.14);   // bottom-right
  drawHeartLeaflet(-Math.PI * 0.25 - 0.02, -0.02);  // top-right
  drawHeartLeaflet(Math.PI * 0.75 - 0.02, -0.06);   // bottom-left
  drawHeartLeaflet(-Math.PI * 0.75 + 0.02, 0.16);   // top-left (sunlit hero)

  // Tiny crisp center hub
  for (let y = cy - 3; y <= cy + 3; y++) {
    for (let x = cx - 3; x <= cx + 3; x++) {
      if (Math.hypot(x - cx, y - cy) <= 3.0) raw[y * N + x] = leafR[1];
    }
  }
  raw[(cy - 1) * N + cx - 1] = leafR[5];

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) sprite[i] = raw[i];
      else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
        sprite[i] = y < 56 ? inkL : inkD;
      }
    }
  }

  function sparkle(buf, sx, sy, r) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) < 2 ? hex("#ffffff") : hex("#e8ff99");
      if (sx + k > 2 && sx + k < N - 3) buf[sy * N + sx + k] = c;
      if (sy + k > 2 && sy + k < N - 3) buf[(sy + k) * N + sx] = c;
    }
  }

  const twinkles = [[36, 30, 0, 5], [128, 42, 16, 4], [122, 108, 30, 5]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.068;
    const cs = Math.cos(sway), sn = Math.sin(sway);
    const pivX = 95, pivY = 142;
    out.fill(0);

    for (let y = 8; y < N - 6; y++) {
      for (let x = 8; x < N - 8; x++) {
        const dx = x - pivX, dy = y - pivY;
        const sx = Math.round(pivX + dx * cs + dy * sn);
        const sy = Math.round(pivY - dx * sn + dy * cs);
        if (sx >= 0 && sx < N && sy >= 0 && sy < N && sprite[sy * N + sx]) {
          out[y * N + x] = sprite[sy * N + sx];
        }
      }
    }

    for (const [tx, ty, off, maxR] of twinkles) {
      const t = (f + off) % PERIOD;
      if (t < 10) {
        const r = Math.round(Math.sin((t / 10) * Math.PI) * maxR);
        sparkle(out, tx, ty, r);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_four_leaf_clover_hi;
},
function(){
const nat_red_mushroom_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const sprite = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.25) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const capR = ramp("#4f0d20", "#821826", "#ba2529", "#de3f33", "#f5674e", "#ff967d", "#ffcab8");
  const stalkR = ramp("#756051", "#9e8571", "#c4ae98", "#e3d4c0", "#f7efe1");
  const gillR = ramp("#664e42", "#967a69", "#c7ae9b", "#e8d8c8");
  const mossR = ramp("#1b452e", "#2b6e3f", "#4b9e50", "#7cd169");
  const inkR = hex("#360e19");
  const inkM = hex("#45332b");
  const inkG = hex("#183324");

  const cx = 82;

  // Ground moss tuft cushion at base
  for (let y = 132; y <= 145; y++) {
    for (let x = 44; x <= 120; x++) {
      const u = (x - cx) / 36, v = (y - 138.5) / 6.5;
      const d = u * u + v * v;
      if (d <= 1) {
        const cast = (Math.abs(u) < 0.7 && v < 0.35) ? -0.24 : 0;
        raw[y * N + x] = pick(mossR, 0.55 - d * 0.26 + cast + hash(x, y) * 0.14, x, y, 0.22);
      }
    }
  }

  // Thick plump fibrous cream mushroom stem (y: 80..139)
  for (let y = 80; y <= 139; y++) {
    const t = (y - 80) / 59;
    const hw = 14.5 + Math.pow(Math.max(0, t - 0.15), 1.4) * 10.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const fiber = Math.sin(u * 14 + y * 0.06) * 0.07;
      const capCast = t < 0.32 ? -0.34 * (1 - t / 0.32) : 0;
      const lit = clamp(0.32 + z * 0.48 - u * 0.26 + fiber + capCast, 0, 1);
      raw[y * N + x] = pick(stalkR, lit, x, y, 0.24);
    }
  }
  // Delicate pleated skirt ring (annulus) partway down stem
  for (let y = 97; y <= 107; y++) {
    const t = (y - 97) / 10;
    const hw = 21 + Math.sin(t * Math.PI) * 3;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const fold = Math.sin(u * 18) * 0.18;
      if (y > 103 + Math.sin(u * 18) * 1.8) continue;
      raw[y * N + x] = pick(stalkR, 0.60 - t * 0.28 + fold - u * 0.16, x, y, 0.2);
    }
  }

  // Pale underside radial gills oval visible beneath plump cap rim
  for (let y = 78; y <= 98; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - cx) / 53, v = (y - 86) / 11;
      if (u * u + v * v <= 1 && Math.abs(x - cx) > 16) {
        const ang = Math.atan2(v * 2, u);
        const gill = Math.sin(ang * 28) > 0.2 ? -0.22 : 0.14;
        const inner = (1 - Math.abs(u)) * -0.18;
        raw[y * N + x] = pick(gillR, 0.56 + gill + inner - v * 0.15, x, y, 0.18);
      }
    }
  }

  // Glossy plump domed scarlet cap (y: 26..88)
  for (let y = 26; y <= 88; y++) {
    const t = (y - 26) / 62;
    const hw = Math.sin(Math.pow(clamp(t, 0, 1), 0.58) * Math.PI * 0.78) * 57.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / (hw || 1);
      // Gently curved lower lip
      const lipY = 81 + (1 - u * u) * 7;
      if (y > lipY) continue;
      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.92 - (1 - t) * (1 - t) * 0.45));
      // Glossy top-left highlight spot
      const spec = Math.exp(-Math.pow((u + 0.36) / 0.25, 2) - Math.pow((t - 0.32) / 0.20, 2)) * 0.36;
      const lit = clamp(0.24 + z * 0.44 - u * 0.24 + (1 - t) * 0.24 + spec - (y > lipY - 5 ? 0.14 : 0), 0, 1);
      raw[y * N + x] = pick(capR, lit, x, y, 0.25);
    }
  }

  // Creamy raised wart spots with tiny bottom shadow crescent for 3D bumpiness!
  const spots = [
    [60, 44, 8.2, 6.2], [92, 37, 8.8, 6.5], [116, 55, 7.2, 5.5],
    [40, 67, 6.8, 5.2], [77, 64, 9.6, 7.2], [105, 70, 6.2, 4.8], [52, 74, 4.8, 3.6]
  ];
  for (const [sx, sy, rx, ry] of spots) {
    // Contact shadow right under wart
    for (let y = Math.floor(sy - ry); y <= Math.ceil(sy + ry + 2); y++) {
      for (let x = Math.floor(sx - rx); x <= Math.ceil(sx + rx); x++) {
        const u = (x - sx) / rx, v = (y - (sy + 1.5)) / ry;
        if (u * u + v * v <= 1 && raw[y * N + x] && y > sy) raw[y * N + x] = capR[1];
      }
    }
    for (let y = Math.floor(sy - ry); y <= Math.ceil(sy + ry); y++) {
      for (let x = Math.floor(sx - rx); x <= Math.ceil(sx + rx); x++) {
        const u = (x - sx) / rx, v = (y - sy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const z = Math.sqrt(1 - d2);
          raw[y * N + x] = pick(stalkR, 0.44 + z * 0.44 - u * 0.18 - v * 0.25, x, y, 0.2);
        }
      }
    }
  }

  // Selective outline
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) sprite[i] = raw[i];
      else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
        sprite[i] = y < 86 ? inkR : y > 130 ? inkG : inkM;
      }
    }
  }

  const spores = [
    [34, 48, 0], [130, 50, 8], [48, 28, 16], [116, 30, 24], [82, 22, 30]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    // Playful bouncy squash & stretch pulse anchored at ground y=144
    const b = Math.sin(ph);
    const scaleY = 1 + b * 0.045;
    const scaleX = 1 - b * 0.036;
    const groundY = 144;
    out.fill(0);

    for (let y = 12; y <= 148; y++) {
      const sy = Math.round(groundY - (groundY - y) / scaleY);
      if (sy < 0 || sy >= N) continue;
      for (let x = 14; x < N - 14; x++) {
        const sx = Math.round(cx + (x - cx) / scaleX);
        if (sx >= 0 && sx < N && sprite[sy * N + sx]) {
          out[y * N + x] = sprite[sy * N + sx];
        }
      }
    }

    // Floating golden glowing forest spores drifting gently upward
    for (const [sx0, sy0, off] of spores) {
      const t = ((f + off) % PERIOD) / PERIOD;
      const sx = Math.round(sx0 + Math.sin(t * Math.PI * 2) * 5);
      const sy = Math.round(sy0 - t * 14);
      if (sx > 4 && sy > 4 && sx < N - 5 && sy < N - 5) {
        const bright = Math.sin(t * Math.PI);
        if (bright > 0.25) {
          out[sy * N + sx] = bright > 0.65 ? hex("#fff9bd") : hex("#ffd966");
          if (bright > 0.78) {
            out[sy * N + sx + 1] = hex("#ffd966");
            out[(sy - 1) * N + sx] = hex("#ffd966");
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_red_mushroom_hi;
},
function(){
const nat_crystal_cluster_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const sprite = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.24) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function fillPoly(p, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [x, y] of p) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    for (let y = Math.max(3, Math.floor(y0)); y <= Math.min(N - 4, Math.ceil(y1)); y++) {
      for (let x = Math.max(3, Math.floor(x0)); x <= Math.min(N - 4, Math.ceil(x1)); x++) {
        if (inPoly(p, x + 0.5, y + 0.5)) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) raw[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) raw[y * N + x] = c;
    }
  }

  const crystalR = ramp("#14396b", "#1c5a99", "#2a84cc", "#4db2ed", "#87d7ff", "#c7f0ff", "#f2fcff");
  const rockR = ramp("#1d1e2e", "#32344a", "#4d506b", "#6b708d", "#8d93b0");
  const inkC = hex("#162c52");
  const inkR = hex("#181726");
  const inkCL = hex("#366294");

  // Faceted hexagonal crystal spire drawer with crisp internal glow & ridge highlights
  function drawCrystal(bx, by, len, width, angle, tintBoost) {
    const dx = Math.sin(angle), dy = -Math.cos(angle);
    const nx = Math.cos(angle), ny = Math.sin(angle);
    const pt = (u, v) => [bx + dx * (u * len) + nx * (v * width), by + dy * (u * len) + ny * (v * width)];

    const tip = pt(1.0, 0);
    const shL = pt(0.76, -1.0);
    const shM = pt(0.72, -0.18);
    const shR = pt(0.76, 1.0);
    const baL = pt(0.0, -0.84);
    const baM = pt(0.0, -0.14);
    const baR = pt(0.0, 0.84);

    // Left sunlit facet
    fillPoly([baL, shL, shM, baM], (x, y) => {
      const u = clamp(((x - bx) * dx + (y - by) * dy) / len, 0, 1);
      const stripe = ((Math.round(u * 16) % 5) === 0) ? 0.08 : 0; // delicate growth striation
      const baseMilky = u < 0.25 ? (0.25 - u) * 1.1 : 0;
      return pick(crystalR, 0.68 + u * 0.22 + tintBoost + stripe + baseMilky, x, y, 0.2);
    });
    // Right cool refractive shadow facet
    fillPoly([baM, shM, shR, baR], (x, y) => {
      const u = clamp(((x - bx) * dx + (y - by) * dy) / len, 0, 1);
      const baseMilky = u < 0.25 ? (0.25 - u) * 0.9 : 0;
      return pick(crystalR, 0.30 + u * 0.24 + tintBoost + baseMilky, x, y, 0.22);
    });
    // Pyramid tip left (super bright specular face)
    fillPoly([shL, tip, shM], (x, y) => {
      const u = clamp(((x - bx) * dx + (y - by) * dy) / len, 0, 1);
      return pick(crystalR, 0.80 + (u - 0.72) * 0.65 + tintBoost, x, y, 0.16);
    });
    // Pyramid tip right (deep crisp teal-blue face)
    fillPoly([shM, tip, shR], (x, y) => {
      const u = clamp(((x - bx) * dx + (y - by) * dy) / len, 0, 1);
      return pick(crystalR, 0.42 + (u - 0.72) * 0.5 + tintBoost, x, y, 0.2);
    });
    // Razor-sharp translucent white specular ridge edges
    line(baM[0], baM[1], shM[0], shM[1], crystalR[6]);
    line(shM[0], shM[1], tip[0], tip[1], hex("#ffffff"));
    line(shL[0], shL[1], shM[0], shM[1], crystalR[5]);
    line(shM[0], shM[1], shR[0], shR[1], crystalR[3]);
    line(baL[0], baL[1], shL[0], shL[1], crystalR[5]);
    line(shL[0], shL[1], tip[0], tip[1], hex("#ffffff"));
  }

  // Back & side crystals fanning radially from host rock (sized cleanly for ~83% occupancy)
  drawCrystal(56, 118, 52, 10.0, -0.76, -0.06);
  drawCrystal(108, 118, 54, 10.0, 0.76, -0.08);
  drawCrystal(67, 120, 67, 11.8, -0.43, 0.02);
  drawCrystal(97, 120, 69, 11.8, 0.43, -0.02);
  // Hero central tall crystal spire
  drawCrystal(82, 122, 86, 14.5, -0.02, 0.06);
  // Foreground baby crystal points
  drawCrystal(61, 126, 29, 7.4, -0.56, 0.08);
  drawCrystal(102, 126, 30, 7.6, 0.58, 0.04);

  // Chiseled dark slate host rock bed cradling the crystal bases
  const rockPoly = [[32, 126], [45, 116], [64, 119], [82, 114], [102, 119], [120, 116], [132, 127], [120, 138], [82, 142], [44, 138]];
  fillPoly(rockPoly, (x, y) => {
    const u = (x - 82) / 50;
    const v = (y - 114) / 28;
    const chip = Math.sin(x * 0.25 + y * 0.15) * 0.14 + (hash(x >> 1, y >> 1) - 0.5) * 0.20;
    const bounce = v < 0.26 && Math.abs(u) < 0.65 ? (0.26 - v) * 0.45 : 0;
    return pick(rockR, 0.62 - v * 0.42 - u * 0.18 + chip + bounce, x, y, 0.26);
  });

  // Selective outline
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) sprite[i] = raw[i];
      else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
        sprite[i] = y > 116 ? inkR : y < 58 ? inkCL : inkC;
      }
    }
  }

  function star(buf, sx, sy, r, col) {
    if (r <= 0) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.max(1, Math.floor(r * 0.38)) ? hex("#ffffff") : col;
      buf[sy * N + (sx + k)] = c;
      buf[(sy + k) * N + sx] = c;
    }
    if (r >= 4) {
      const d = Math.floor(r * 0.42);
      for (let k = -d; k <= d; k++) {
        buf[(sy + k) * N + (sx + k)] = col;
        buf[(sy + k) * N + (sx - k)] = col;
      }
    }
  }

  const glints = [
    [80, 34, 0, 7], [55, 58, 10, 6], [110, 56, 20, 6],
    [39, 82, 30, 5], [125, 81, 38, 5], [78, 79, 15, 5]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(sprite);

    // Subtle moving diagonal light reflection shimmer across central crystal
    const shY = 26 + ((f * 3) % 92);
    for (let dx = -12; dx <= 12; dx++) {
      const px = 81 + dx, py = shY - Math.round(dx * 0.35);
      if (px > 60 && px < 104 && py > 24 && py < 115) {
        const cur = out[py * N + px];
        if (cur && (cur === crystalR[2] || cur === crystalR[3] || cur === crystalR[4])) {
          out[py * N + px] = crystalR[6];
        }
      }
    }

    // Sequential prismatic glint sparkles around crystal tips
    for (const [gx, gy, off, maxR] of glints) {
      const t = (f + off) % PERIOD;
      if (t < 11) {
        const r = Math.round(Math.sin((t / 11) * Math.PI) * maxR);
        star(out, gx, gy, r, hex("#9be8ff"));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_crystal_cluster_hi;
},
function(){
const terr_grass_island_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const island = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const snoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.25) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const grassR = ramp("#16422c", "#246e38", "#3c9e47", "#66c754", "#9ee36e", "#d4f79c");
  const soilR = ramp("#301d19", "#523023", "#7a4a31", "#a36841");
  const rockR = ramp("#291e2b", "#47333d", "#6e514f", "#9c7563", "#c49c7e");
  const flowerW = hex("#fffdf2");
  const flowerY = hex("#ffd84f");
  const inkR = hex("#211621");
  const inkG = hex("#183626");

  const cx = 82;

  // Craggy tapering rock & soil underside (y: 58..134)
  for (let y = 58; y <= 134; y++) {
    const t = (y - 58) / 76;
    const baseHW = 54 * (1 - Math.pow(t, 0.85) * 0.90);
    const crag = Math.sin(t * 14 + 0.5) * 5 * (1 - t * 0.6) + (snoise(0.5, y * 0.14) - 0.5) * 11 * (1 - t);
    const hw = Math.max(2, baseHW + crag);
    const shift = Math.sin(t * 5) * 3.5;
    for (let x = Math.floor(cx + shift - hw); x <= Math.ceil(cx + shift + hw); x++) {
      if (x < 10 || x >= N - 10) continue;
      const u = (x - (cx + shift)) / hw;
      const nRock = snoise(x * 0.14, y * 0.16);
      const strata = Math.sin(y * 0.25 + nRock * 4) * 0.12;
      // Faceted vertical cliff planes
      const facet = Math.sin(u * 6.5 + Math.floor(t * 5) * 0.9) * 0.22;
      const lit = clamp(0.46 - u * 0.34 - t * 0.26 + facet + strata + (nRock - 0.5) * 0.24, 0, 1);
      // Warm loam earth stratum right under grass lip
      const soilEdge = 70 + Math.sin(x * 0.22) * 3.5;
      if (y < soilEdge) {
        const overhang = (y < 64) ? -0.35 : 0;
        raw[y * N + x] = pick(soilR, lit + overhang, x, y, 0.24);
      } else {
        raw[y * N + x] = pick(rockR, lit, x, y, 0.26);
      }
    }
  }
  // Tiny dangling gnarled root wisps on cliff face
  for (const [rx, rlen] of [[49, 21], [67, 29], [99, 24], [116, 17]]) {
    for (let i = 0; i < rlen; i++) {
      const xx = Math.round(rx + Math.sin(i * 0.35) * 2.5);
      const yy = 63 + i;
      raw[yy * N + xx] = soilR[1];
      if (i < rlen * 0.6) raw[yy * N + xx + 1] = soilR[2];
    }
  }

  // Lush sunlit emerald grass cap oval plateau (top y: 34..61)
  for (let y = 32; y <= 66; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - cx) / 57, v = (y - 47) / 14;
      const d = u * u + v * v;
      if (d <= 1.0) {
        const tuft = snoise(x * 0.32, y * 0.42) * 0.20;
        const lit = clamp(0.76 - u * 0.22 - v * 0.24 + tuft, 0, 1);
        raw[y * N + x] = pick(grassR, lit, x, y, 0.22);
      }
    }
  }
  // Thick scalloped overhanging grass turf lip curving across the front rim
  for (let x = 25; x <= 139; x++) {
    const u = (x - cx) / 57;
    if (Math.abs(u) > 0.99) continue;
    const rimY = Math.round(47 + Math.sqrt(1 - u * u) * 14);
    const hang = Math.round(5 + Math.sin(x * 0.32) * 2.5 + Math.cos(x * 0.68) * 1.6);
    for (let y = rimY - 3; y <= rimY + hang; y++) {
      const dt = (y - (rimY - 3)) / (hang + 3);
      const lipShadow = dt > 0.72 ? -0.30 : (dt < 0.3 ? 0.16 : 0);
      raw[y * N + x] = pick(grassR, 0.54 - u * 0.22 + lipShadow + hash(x, y) * 0.1, x, y, 0.2);
    }
  }

  // Tiny wildflowers & blades dotted on the meadow top
  const flowers = [[46, 45], [58, 52], [90, 42], [108, 49], [72, 47], [122, 44]];
  for (const [fx, fy] of flowers) {
    raw[fy * N + fx] = flowerY;
    raw[(fy - 1) * N + fx] = flowerW;
    raw[(fy + 1) * N + fx] = flowerW;
    raw[fy * N + fx - 1] = flowerW;
    raw[fy * N + fx + 1] = flowerW;
  }
  for (const [tx, ty] of [[37, 42], [65, 38], [98, 38], [116, 41], [78, 53], [52, 49]]) {
    raw[(ty - 1) * N + tx] = grassR[5];
    raw[(ty - 2) * N + tx - 1] = grassR[4];
    raw[(ty - 2) * N + tx + 1] = grassR[4];
  }

  // Selective outline around island
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) island[i] = raw[i];
      else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
        island[i] = y < 58 ? inkG : inkR;
      }
    }
  }

  const pebbles = [
    { x: 46, y: 112, rx: 6, ry: 5, off: 0.7 },
    { x: 116, y: 108, rx: 5, ry: 4.5, off: 2.1 },
    { x: 84, y: 141, rx: 4.5, ry: 3.8, off: 3.9 }
  ];

  function drawPebble(buf, px, py, rx, ry) {
    for (let y = Math.floor(py - ry - 1); y <= Math.ceil(py + ry + 1); y++) {
      for (let x = Math.floor(px - rx - 1); x <= Math.ceil(px + rx + 1); x++) {
        const u = (x - px) / rx, v = (y - py) / ry;
        const d = u * u + v * v;
        if (d <= 1.25 && d > 0.92) buf[y * N + x] = inkR;
        else if (d <= 0.92) buf[y * N + x] = pick(rockR, 0.56 - u * 0.3 - v * 0.3, x, y, 0.2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const floatY = Math.round(Math.sin(ph) * 6.5);
    out.fill(0);

    for (let y = 12; y < N - 12; y++) {
      const sy = y - floatY;
      if (sy < 0 || sy >= N) continue;
      const sr = sy * N, dr = y * N;
      for (let x = 10; x < N - 10; x++) {
        const c = island[sr + x];
        if (c) out[dr + x] = c;
      }
    }

    // Orbiting / bobbing satellite mini-pebbles floating out of phase
    for (const p of pebbles) {
      const py = Math.round(p.y + Math.sin(ph + p.off) * 5.5);
      drawPebble(out, p.x, py, p.rx, p.ry);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_grass_island_hi;
},
function(){
const terr_sandy_beach_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseSand = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const snoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.25) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const sandR = ramp("#7d4c2a", "#ad713b", "#d49b57", "#ebc07a", "#f7dc9e", "#fff0c4");
  const wetSandR = ramp("#5c3621", "#85522d", "#ab723f", "#c99259");
  const shellR = ramp("#7a2e46", "#b84e68", "#e88296", "#ffc2cc", "#fff0f2");
  const starR = ramp("#78201e", "#b8362a", "#e85d3c", "#ff9266", "#ffc7ab");
  const waterR = ramp("#104478", "#1a68ad", "#2891cf", "#4dbbe8", "#8adefa", "#ccf5ff", "#ffffff");
  const cliffR = ramp("#4a2d21", "#6b412c", "#8c573a");
  const inkS = hex("#452b1f");
  const inkW = hex("#14345c");

  const cx = 82, cy = 80;
  const rx = 64, ry = 50;

  // Build oval diorama slice mask & rich sculpted golden sand terrain
  for (let y = 26; y <= 140; y++) {
    for (let x = 14; x <= 150; x++) {
      const u = (x - cx) / rx;
      const vTop = (y - cy) / ry;
      const vRim = (y - (cy + 8)) / ry;
      if (u * u + vTop * vTop <= 1.0) {
        mask[y * N + x] = 1; // top beach surface
        const ripple = Math.sin(x * 0.16 + y * 0.24 + snoise(x * 0.1, y * 0.1) * 2) * 0.08;
        const grain = (hash(x, y) - 0.5) * 0.10;
        const dune = 0.72 - u * 0.22 - vTop * 0.18 + ripple + grain;
        // Subtle tiny pebbles scattered in upper sand
        const peb = hash(x >> 1, y >> 1) > 0.985 && (x + y < 142);
        baseSand[y * N + x] = peb ? wetSandR[1] : pick(sandR, dune, x, y, 0.24);
      } else if (u * u + vRim * vRim <= 1.0 && y > cy) {
        mask[y * N + x] = 2; // cutaway slice thickness rim
        baseSand[y * N + x] = pick(cliffR, 0.55 - u * 0.25 - (y - cy - 42) * 0.02 + hash(x, y) * 0.1, x, y, 0.2);
      }
    }
  }

  // Spiral pink conch shell sitting on upper-left beach (with contact shadow)
  const shX = 56, shY = 67;
  for (let y = shY - 12; y <= shY + 14; y++) {
    for (let x = shX - 13; x <= shX + 14; x++) {
      const u = (x - shX) / 11.5, v = (y - shY) / 10.5;
      const d = Math.hypot(u, v);
      if (Math.hypot((x - (shX + 2)) / 11.5, (y - (shY + 3)) / 9.5) < 0.95 && d >= 0.85) {
        baseSand[y * N + x] = wetSandR[0];
      }
      if (d <= 0.96) {
        const ang = Math.atan2(v, u);
        const spiral = Math.sin(d * 14 - ang * 1.4);
        const ridge = spiral > 0.45 ? 0.18 : spiral < -0.5 ? -0.22 : 0;
        baseSand[y * N + x] = d > 0.85 ? hex("#5c2236") : pick(shellR, 0.60 - u * 0.25 - v * 0.3 + ridge, x, y, 0.2);
      }
    }
  }
  baseSand[(shY - 3) * N + shX - 4] = shellR[4];

  // Coral-red 5-armed starfish on sand with crisp contact shadow
  const stX = 87, stY = 53;
  for (let y = stY - 12; y <= stY + 12; y++) {
    for (let x = stX - 12; x <= stX + 12; x++) {
      const dx = x - stX, dy = y - stY;
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const rStar = 5.2 + Math.pow(Math.max(0, Math.cos(a * 5 + 0.4)), 2.2) * 5.8;
      if (Math.hypot(dx - 1.5, dy - 2) <= rStar + 0.5 && d > rStar) baseSand[y * N + x] = wetSandR[0];
      if (d <= rStar) {
        const bumptex = ((x + y) & 3) === 0 ? 0.14 : 0;
        baseSand[y * N + x] = d > rStar - 1.1 ? hex("#5e1a18") : pick(starR, 0.62 - d * 0.03 - dy * 0.03 + bumptex, x, y, 0.18);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const surge = Math.sin(ph) * 11.5;
    out.fill(0);

    // Paint beach diorama + animated translucent lapping turquoise waves
    for (let y = 26; y <= 140; y++) {
      for (let x = 14; x <= 150; x++) {
        const i = y * N + x;
        const m = mask[i];
        if (!m) continue;
        // Diagonal curving shoreline boundary sweeping across lower-right half
        const waveEdge = 176 - x * 0.96 + Math.sin(x * 0.095 - ph) * 5.2 + Math.cos(y * 0.14 + ph) * 2.5 + surge;
        const distWater = y - waveEdge;

        if (m === 1) {
          if (distWater > 0) {
            // Luminous layered sea water with frothy lace foam crest
            if (distWater < 3.2) {
              out[i] = waterR[6];
            } else if (distWater < 6.5) {
              const lace = Math.sin(x * 0.45 + ph * 2) * Math.cos(y * 0.4) > -0.25;
              out[i] = lace ? waterR[5] : waterR[4];
            } else {
              // Secondary gentle wave ribbon behind leading crest
              const r2 = Math.abs(distWater - 19 - Math.sin(x * 0.12 - ph * 1.4) * 3.5);
              const depth = clamp(distWater / 54, 0, 1);
              if (r2 < 1.8 && ((x + f) % 5 < 3)) out[i] = waterR[5];
              else out[i] = pick(waterR, 0.72 - depth * 0.56 + Math.sin(x * 0.12 + y * 0.3 - ph) * 0.06, x, y, 0.25);
            }
          } else if (distWater > -9.5) {
            // Darkened wet sand sheen left behind receding tide
            const wetMix = 1 - Math.abs(distWater) / 9.5;
            out[i] = pick(wetMix > 0.45 ? wetSandR : sandR, 0.55 - wetMix * 0.2, x, y, 0.2);
          } else {
            out[i] = baseSand[i];
          }
        } else {
          // Cutaway side rim: blue cross-section of water vs brown cross-section of sand!
          out[i] = distWater > -2 ? pick(waterR, 0.26 - (y - 108) * 0.008, x, y, 0.2) : baseSand[i];
        }
      }
    }

    // Selective crisp outer diorama rim
    for (let y = 24; y <= 142; y++) {
      for (let x = 12; x <= 152; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          out[i] = (x + y > 186) ? inkW : inkS;
        }
      }
    }

    // Tiny sunlit sparkle glints dancing on water surface
    const sp = f % 24;
    if (sp < 10) {
      const r = sp < 5 ? 2 : 1;
      for (let k = -r; k <= r; k++) {
        out[96 * N + (116 + k)] = waterR[6];
        out[(96 + k) * N + 116] = waterR[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_sandy_beach_hi;
},
function(){
const terr_snowy_peak_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mountain = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const snoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.25) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const rockL = ramp("#3b4461", "#576487", "#7988ab", "#a3b3d1");
  const rockR = ramp("#1d2338", "#2d3754", "#445275", "#617299");
  const snowL = ramp("#9db8de", "#c7dcf5", "#e6f2ff", "#f7fbff", "#ffffff");
  const snowR = ramp("#5875a3", "#7d9ec9", "#abc8e8", "#d6e8fa");
  const inkD = hex("#1b2138");
  const inkM = hex("#364569");
  const inkL = hex("#6278a3");

  const peakX = 78, peakY = 26, baseY = 140;

  // Rugged alpine mountain silhouette with sharp central spine ridge
  function leftEdge(y) {
    const t = clamp((y - peakY) / (baseY - peakY), 0, 1);
    const crag = Math.sin(t * 14) * 3.5 + (t > 0.35 && t < 0.72 ? -6 * Math.sin(((t - 0.35) / 0.37) * Math.PI) : 0);
    return peakX - t * 56 + crag;
  }
  function rightEdge(y) {
    const t = clamp((y - peakY) / (baseY - peakY), 0, 1);
    const crag = Math.cos(t * 12) * 3.5 + (t > 0.4 && t < 0.78 ? 5 * Math.sin(((t - 0.4) / 0.38) * Math.PI) : 0);
    return peakX + t * 58 + crag;
  }
  function ridgeX(y) {
    const t = clamp((y - peakY) / (baseY - peakY), 0, 1);
    return peakX + Math.sin(t * 7.5) * 7.5 + t * 3;
  }

  for (let y = peakY; y <= baseY; y++) {
    const t = (y - peakY) / (baseY - peakY);
    const lx = leftEdge(y), rx = rightEdge(y), mx = ridgeX(y);
    for (let x = Math.floor(lx); x <= Math.ceil(rx); x++) {
      // Gently rounded rock-shelf base bottom edge
      const u = (x - 80) / 58;
      const botLim = baseY - (u * u) * 7;
      if (y > botLim) continue;

      const litSide = x < mx;
      const rel = litSide ? (x - lx) / (mx - lx || 1) : (x - mx) / (rx - mx || 1);
      const strata = Math.sin((y * 0.22) + (litSide ? -x : x) * 0.14 + snoise(x * 0.12, y * 0.12) * 2.5);
      const cliff = strata * 0.16 + (snoise(x * 0.22, y * 0.18) - 0.5) * 0.24;

      // Snowline jagged alpine couloirs extending down crevices
      const snowTongue = Math.sin((litSide ? rel : 1 - rel) * 10 + t * 3) * 0.12 + snoise(x * 0.12, y * 0.12) * 0.18;
      const snowThreshold = (litSide ? 0.52 : 0.42) + snowTongue;
      const isSnow = t < snowThreshold || (t < 0.72 && strata > 0.72 && rel > 0.18);

      if (isSnow) {
        const pal = litSide ? snowL : snowR;
        const val = litSide ? (0.72 + (1 - rel) * 0.12 + strata * 0.12) : (0.50 - rel * 0.18 + strata * 0.14);
        raw[y * N + x] = pick(pal, val, x, y, 0.22);
      } else {
        const pal = litSide ? rockL : rockR;
        const val = litSide ? (0.62 - t * 0.24 + cliff) : (0.42 - t * 0.22 + cliff);
        raw[y * N + x] = pick(pal, val, x, y, 0.26);
      }
      // Crisp angular central ridge bevel
      if (Math.abs(x - mx) < 1.2 && t > 0.08) {
        raw[y * N + x] = t < 0.52 ? (litSide ? snowL[4] : snowR[1]) : (litSide ? rockL[3] : rockR[0]);
      }
    }
  }

  // Secondary rocky foreground shoulder ridge on lower-left for depth
  for (let y = 92; y <= 138; y++) {
    const t = (y - 92) / 46;
    const lx = 36 - t * 18;
    const rx = 50 + t * 22;
    for (let x = Math.floor(lx); x <= Math.ceil(rx); x++) {
      const mid = 46 - t * 4;
      const lit = x < mid;
      if (t < 0.22 + Math.sin(x * 0.3) * 0.06) {
        raw[y * N + x] = pick(lit ? snowL : snowR, lit ? 0.8 : 0.45, x, y, 0.2);
      } else {
        raw[y * N + x] = pick(lit ? rockL : rockR, lit ? 0.52 - t * 0.2 : 0.28 - t * 0.15, x, y, 0.24);
      }
    }
  }

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) mountain[i] = raw[i];
      else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
        mountain[i] = y < 56 ? inkL : y > 110 ? inkD : inkM;
      }
    }
  }

  function drawPlume(buf, f) {
    // Wispy wind-blown snow spindrift streaming seamlessly off summit peak
    for (let i = 0; i < 12; i++) {
      const t = ((f + i * 4) % PERIOD) / PERIOD;
      const px = Math.round(peakX + 1 + t * 58);
      const py = Math.round(peakY + 2 + Math.sin(t * Math.PI * 2.5 + i * 0.4) * 3.0 + t * 8);
      const r = Math.max(1.2, Math.sin(t * Math.PI) * 5.2 + 0.8);
      for (let y = Math.floor(py - r - 1); y <= Math.ceil(py + r + 1); y++) {
        for (let x = Math.floor(px - r - 1); x <= Math.ceil(px + r + 1); x++) {
          if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
          const u = (x - px) / r, v = (y - py) / (r * 0.65);
          const d = u * u + v * v;
          if (d <= 1.0 && (t < 0.72 || hash(x + f, y) > 0.35)) {
            buf[y * N + x] = d > 0.72 ? snowR[2] : (v < 0 ? snowL[4] : snowL[2]);
          }
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const t = ((f * 2 + i * 9) % PERIOD) / PERIOD;
      const sx = Math.round(peakX + 5 + t * 62);
      const sy = Math.round(peakY + 3 + Math.sin(t * 9 + i) * 6 + t * 12);
      if (sx > 6 && sy > 6 && sx < N - 6 && sy < N - 6) buf[sy * N + sx] = hex("#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(mountain);
    drawPlume(out, f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_snowy_peak_hi;
},
function(){
const terr_volcano_mini_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const raw = new Uint32Array(N * N);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const ramp = (...cs) => cs.map(hex);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const snoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, d = 0.25) => {
    const i = Math.floor(clamp(v, 0, 0.999) * r.length + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d);
    return r[clamp(i, 0, r.length - 1)];
  };

  const basaltR = ramp("#1d161f", "#30232b", "#473439", "#63494b", "#826461");
  const lavaR = ramp("#6e141c", "#b8231d", "#e8501c", "#ff901f", "#ffd447", "#fff5a8");
  const smokeR = ramp("#3b3747", "#5c576b", "#858096", "#b3b0c4", "#d6d4e3");
  const inkD = hex("#1a121c");
  const inkS = hex("#2e2938");

  const cx = 82;

  // Rugged concave conical basalt volcano flanks (y: 66..140)
  for (let y = 66; y <= 140; y++) {
    const t = (y - 66) / 74;
    const hw = 25 + Math.pow(t, 0.78) * 39 + Math.sin(t * 10) * 1.6;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botLim = 140 - (u * u) * 5.5;
      if (y > botLim) continue;

      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // Deep eroded radial volcanic gullies
      const gully = Math.sin(u * 13 + snoise(x * 0.14, y * 0.12) * 3) * 0.18;
      // Warm orange magma glow reflected near upper rim
      const rimGlow = t < 0.20 ? (0.20 - t) * 1.5 * z : 0;
      const lit = clamp(0.28 + z * 0.34 - u * 0.28 + gully + (snoise(x * 0.22, y * 0.18) - 0.5) * 0.2, 0, 1);
      if (rimGlow > 0.16 && hash(x, y) > 0.35) {
        raw[y * N + x] = pick(lavaR, 0.15 + rimGlow * 0.45, x, y, 0.2);
      } else {
        raw[y * N + x] = pick(basaltR, lit, x, y, 0.26);
      }
    }
  }

  // Jagged dark crater rim lip surrounding magma bowl (y: 60..76)
  for (let y = 60; y <= 76; y++) {
    for (let x = 55; x <= 109; x++) {
      const u = (x - cx) / 26, v = (y - 68) / 7.5;
      const d = u * u + v * v;
      if (d <= 1.0 && d > 0.56) {
        const jagged = Math.sin(x * 0.55) * 0.12;
        raw[y * N + x] = pick(basaltR, 0.22 - v * 0.2 + jagged, x, y, 0.22);
      }
    }
  }

  // Selective outline around volcano body
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (raw[i]) base[i] = raw[i];
      else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) base[i] = inkD;
    }
  }

  function drawLava(buf, f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Molten glowing crater bowl lake
    for (let y = 62; y <= 74; y++) {
      for (let x = 59; x <= 105; x++) {
        const u = (x - cx) / 21, v = (y - 68) / 5.4;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const boil = Math.sin(x * 0.35 + ph * 2) * 0.14;
          const heat = clamp(0.95 - d * 0.45 + pulse * 0.20 + boil, 0, 1);
          buf[y * N + x] = pick(lavaR, heat, x, y, 0.16);
        }
      }
    }

    // Winding glowing lava rivulets trickling down front slopes
    const streams = [
      { ox: 88, amp: 5.5, len: 56, freq: 0.12, phOff: 0 },
      { ox: 71, amp: 4.0, len: 34, freq: 0.14, phOff: 1.8 }
    ];
    for (const s of streams) {
      for (let i = 0; i < s.len; i++) {
        const t = i / s.len;
        const sx = s.ox + Math.sin(i * s.freq + s.phOff) * s.amp + t * (s.ox > 82 ? 12 : -8);
        const sy = 73 + i;
        const w = 3.2 * (1 - t * 0.32) + Math.sin(i * 0.25 - ph * 2) * 0.9;
        for (let dx = Math.floor(-w - 1); dx <= Math.ceil(w + 1); dx++) {
          const px = Math.round(sx + dx);
          if (px < 10 || px >= N - 10 || sy >= 136) continue;
          const dn = Math.abs(dx) / (w || 1);
          if (dn > 1.1) continue;
          // Dark scorched rock edge vs incandescent flow wave moving downward
          const surge = 0.5 + 0.5 * Math.sin(i * 0.3 - ph * 2);
          const heat = clamp(0.88 - dn * 0.62 - t * 0.34 + surge * 0.22 + pulse * 0.1, 0, 1);
          buf[sy * N + px] = pick(lavaR, heat, px, sy, 0.16);
        }
      }
    }
  }

  function drawSmoke(buf, f) {
    // Billowing ash-grey smoke puffs rising continuously from crater
    for (let i = 0; i < 8; i++) {
      const t = ((f + i * 6) % PERIOD) / PERIOD;
      const sx = Math.round(cx + 2 + t * 24 + Math.sin(t * Math.PI * 3 + i * 0.7) * 4.5);
      const sy = Math.round(67 - t * 47);
      const r = Math.max(3.5, Math.round(6.8 + Math.sin(t * Math.PI * 0.85) * 9.5));
      for (let y = Math.floor(sy - r - 1); y <= Math.ceil(sy + r + 1); y++) {
        for (let x = Math.floor(sx - r - 1); x <= Math.ceil(sx + r + 1); x++) {
          if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
          const u = (x - sx) / r, v = (y - sy) / (r * 0.88);
          const d = u * u + v * v;
          if (d > 1.0) continue;
          if (d > 0.84) {
            if (!buf[y * N + x]) buf[y * N + x] = inkS;
            continue;
          }
          const warm = t < 0.25 && v > 0.2 ? (0.25 - t) * 1.4 : 0;
          if (warm > 0.22) buf[y * N + x] = pick(lavaR, 0.25 + warm * 0.3, x, y, 0.2);
          else buf[y * N + x] = pick(smokeR, 0.62 - u * 0.22 - v * 0.30 + t * 0.2, x, y, 0.24);
        }
      }
    }
    // Floating hot orange ember sparks rising around crater mouth
    for (let i = 0; i < 4; i++) {
      const t = ((f * 2 + i * 12) % PERIOD) / PERIOD;
      const ex = Math.round(cx - 10 + i * 7 + Math.sin(t * 7 + i) * 5);
      const ey = Math.round(61 - t * 24);
      if (ex > 6 && ey > 6 && ex < N - 6 && ey < N - 6) {
        buf[ey * N + ex] = t < 0.5 ? lavaR[5] : lavaR[3];
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);
    // Smoke behind front crater rim? Actually draw smoke rising above crater, then lava over rim!
    drawSmoke(out, f);
    drawLava(out, f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_volcano_mini_hi;
}
]);
