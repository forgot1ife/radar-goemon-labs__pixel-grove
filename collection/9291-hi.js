window.pixelBatch("9291-hi",[
function(){
const daily_umbrella_fold_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const blueCanopy = makeRamp(["#112a63", "#1b4494", "#2966c7", "#428ee8", "#75baff", "#b5e0ff", "#e8f6ff"], 14);
  const navyUnder = makeRamp(["#0b193d", "#152d63", "#22468a"], 6);
  const steel = makeRamp(["#384159", "#64718f", "#9aa8c4", "#d6dff2", "#ffffff"], 10);
  const grip = makeRamp(["#191426", "#2e2640", "#4a3f63", "#6e618a"], 8);
  const strap = makeRamp(["#163c80", "#2f74cc", "#72b8ff", "#c7e8ff"], 6);
  const outK = hex("#181326");

  // Pre-bake unrotated umbrella in local space centered at pivot (cx=72, cy=36)
  const SW = 144, SH = 144, PX = 72, PY = 38;
  const sprite = new Uint32Array(SW * SH);

  function buildUmbrella() {
    const raw = new Uint32Array(SW * SH);
    // Compact folding steel shaft (crisp medium-silver contrast)
    for (let y = PY - 22; y <= PY + 72; y++) {
      for (let x = PX - 3; x <= PX + 3; x++) {
        raw[y * SW + x] = sampleRamp(steel, clamp(0.68 - (x - PX) * 0.19, 0.14, 0.98), x, y, 0.15);
      }
    }
    // Telescoping folding collar sleeve
    for (let y = PY + 48; y <= PY + 53; y++) {
      for (let x = PX - 4; x <= PX + 4; x++) {
        raw[y * SW + x] = sampleRamp(steel, clamp(0.62 - (x - PX) * 0.14, 0.1, 0.96), x, y, 0.15);
      }
    }
    // Ergonomic matte-charcoal grip handle with silver end cap
    for (let y = PY + 68; y <= PY + 92; y++) {
      const t = (y - (PY + 68)) / 24;
      const hw = 6.2 + (t > 0.85 ? -1.2 : 0.4 * Math.sin(t * Math.PI));
      for (let x = Math.floor(PX - hw); x <= Math.ceil(PX + hw); x++) {
        const nx = (x - PX) / hw;
        raw[y * SW + x] = y >= PY + 90
          ? sampleRamp(steel, 0.72 - nx * 0.25, x, y, 0.15)
          : sampleRamp(grip, clamp(0.56 - nx * 0.34 - t * 0.1, 0.06, 0.92), x, y, 0.22);
      }
    }
    // Deep navy underside dome interior (tucked strictly inside canopy width)
    for (let ly = 22; ly <= 36; ly++) {
      for (let lx = -54; lx <= 54; lx++) {
        const edgeY = 28.0 + Math.cos((lx / 54) * Math.PI * 2.0) * 2.4;
        if (ly >= edgeY - 3 && ly <= edgeY + 5.6 - (lx * lx) / 620) {
          const d = Math.abs(lx) / 54;
          raw[(PY + ly) * SW + (PX + lx)] = sampleRamp(navyUnder, clamp(0.36 - d * 0.24, 0.04, 0.68), lx, ly, 0.22);
        }
      }
    }
    for (const ribEnd of [-32, -16, 0, 16, 32]) {
      for (let t = 0; t <= 1; t += 0.025) {
        const rx = Math.round(PX + ribEnd * t);
        const ry = Math.round(PY + 18 + (30 - 18) * t);
        raw[ry * SW + rx] = steel[5];
        raw[ry * SW + rx + 1] = steel[2];
      }
    }
    // Vivid blue 5-panel scalloped waterproof dome canopy
    for (let ly = -16; ly <= 39; ly++) {
      for (let lx = -61; lx <= 61; lx++) {
        const nx = lx / 61.0;
        if (Math.abs(nx) > 1.0) continue;
        const domeTop = -14.5 + Math.pow(Math.abs(nx), 1.88) * 43.0;
        const scall = Math.abs(Math.sin(nx * Math.PI * 2.5));
        const scallopBot = 33.8 - scall * 6.2 - nx * nx * 2.8;
        if (ly < domeTop || ly > scallopBot) continue;
        // 5 curved canopy gores
        const cuts = [-0.6, -0.2, 0.2, 0.6];
        let pIdx = 0;
        for (const c of cuts) if (nx > c) pIdx++;
        let seam = false;
        for (const c of cuts) {
          if (Math.abs(nx - c * (0.94 + 0.06 * ((ly - domeTop) / 40))) < 0.022) seam = true;
        }
        const ht = (ly - domeTop) / Math.max(1, scallopBot - domeTop);
        const microSheen = (((lx + ly) & 3) === 0 ? 0.02 : -0.015);
        let l = 0.74 - pIdx * 0.115 - ht * 0.26 + microSheen;
        if (pIdx <= 1 && ht < 0.42) l += 0.16;
        // Curved glossy highlight ribbon on upper-left panel
        const gloss = Math.abs(ly - (domeTop + 7.5)) / 4.5;
        if (nx > -0.56 && nx < -0.06 && gloss < 1.0) l += (1 - gloss) * 0.24;
        // Crisp light piping trim along scalloped hem
        if (ly > scallopBot - 2.8) l = clamp(l + 0.24, 0.45, 0.99);
        if (seam) l -= 0.30;
        raw[(PY + ly) * SW + (PX + lx)] = sampleRamp(blueCanopy, clamp(l, 0.05, 0.99), lx, ly, 0.38);
      }
    }
    // Silver rib-tip beads along scalloped points
    for (const bx of [-60, -36, -12, 12, 36, 60]) {
      const by = Math.round(PY + 33.8 - ((bx / 61) ** 2) * 2.8);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) raw[(by + dy) * SW + (PX + bx + dx)] = sampleRamp(steel, 0.78 - dx * 0.1 - dy * 0.1, bx + dx, by + dy, 0.12);
        }
      }
    }
    // Polished steel top ferrule spike cap
    for (let y = PY - 25; y <= PY - 14; y++) {
      const hw = 2.8 + ((y - (PY - 25)) / 11) * 1.4;
      for (let x = Math.floor(PX - hw); x <= Math.ceil(PX + hw); x++) {
        raw[y * SW + x] = sampleRamp(steel, clamp(0.84 - (x - PX) * 0.16, 0.12, 1.0), x, y, 0.15);
      }
    }
    for (let y = 1; y < SH - 1; y++) {
      for (let x = 1; x < SW - 1; x++) {
        const i = y * SW + x;
        if (raw[i]) sprite[i] = raw[i];
        else if (raw[i - 1] || raw[i + 1] || raw[i - SW] || raw[i + SW]) sprite[i] = outK;
      }
    }
  }
  buildUmbrella();

  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const ang = -0.18 + Math.sin(ph) * 0.06;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 82, pivY = 44;

    fb.fill(0);

    // 1. Swaying braided wrist strap loop attached tightly into grip bottom cap
    const strapLag = Math.sin(ph - 0.65) * 4.5;
    const baseHX = pivX - 91 * sa;
    const baseHY = pivY + 91 * ca;
    for (let i = 0; i <= 42; i++) {
      const t = (i / 42) * Math.PI * 2;
      const sx = baseHX - 3.6 + Math.sin(t) * 6.0 + strapLag * (1 - Math.cos(t)) * 0.24;
      const sy = baseHY + 5.2 - Math.cos(t) * 6.2;
      const c = t < Math.PI ? strap[3] : strap[1];
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.6) {
            const x = Math.round(sx + dx), y = Math.round(sy + dy);
            put(x, y, (dx < 0 && dy < 0) ? strap[4] : c);
          }
        }
      }
    }

    // 2. Inverse-mapped crisp pixel rotation of pre-baked umbrella
    for (let y = 6; y < N - 6; y++) {
      const dy = y - pivY;
      const dRow = y * N;
      for (let x = 6; x < N - 6; x++) {
        const dx = x - pivX;
        const lx = Math.round(dx * ca + dy * sa + PX);
        const ly = Math.round(-dx * sa + dy * ca + PY);
        if (lx >= 0 && lx < SW && ly >= 0 && ly < SH) {
          const c = sprite[ly * SW + lx];
          if (c) fb[dRow + x] = c;
        }
      }
    }

    // 3. Falling glistening raindrops detaching from scalloped canopy tips
    const drops = [
      { lx: -48, off: 0, len: 38 },
      { lx: 46, off: 12, len: 34 },
      { lx: -16, off: 24, len: 30 }
    ];
    for (const dr of drops) {
      const t = ((f + dr.off) % PERIOD) / PERIOD;
      if (t > 0.68) continue;
      const dt = t / 0.68;
      const ex = pivX + dr.lx * ca - 34 * sa;
      const ey = pivY + dr.lx * sa + 34 * ca;
      const x = Math.round(ex);
      const y = Math.round(ey + dt * dt * dr.len);
      if (y < N - 9) {
        put(x, y, hex("#d4f5ff"));
        put(x, y + 1, hex("#75d4ff"));
        put(x - 1, y + 1, hex("#ffffff"));
        put(x + 1, y + 1, hex("#59bfff"));
        put(x, y + 2, hex("#3d9ef0"));
        if (dt > 0.14 && dt < 0.72) put(x, y - 1, hex("#ffffff"));
      }
    }

    // 4. Sparkling glint across wet canopy
    const tw = f % 18;
    if (tw >= 2 && tw <= 9) {
      const r = tw <= 5 ? tw - 1 : 10 - tw;
      const lx = f < 18 ? -24 : 16, ly = f < 18 ? 4 : -1;
      const gx = Math.round(pivX + lx * ca - ly * sa);
      const gy = Math.round(pivY + lx * sa + ly * ca);
      put(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        const c = k === r ? hex("#99dcff") : hex("#ffffff");
        put(gx - k, gy, c); put(gx + k, gy, c);
        put(gx, gy - k, c); put(gx, gy + k, c);
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_umbrella_fold_hi;
},
function(){
const daily_bath_towel_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const blueTowel = makeRamp(["#2d5d91", "#4881ba", "#6da8de", "#9bd0f7", "#cbeaff", "#eef9ff"], 12);
  const blueBand = makeRamp(["#1f4875", "#3168a3", "#5895d1"], 6);
  const whiteTowel = makeRamp(["#6e7fa3", "#98a9cc", "#c3d0e8", "#e2e9f7", "#f4f7ff", "#ffffff"], 12);
  const whiteBand = makeRamp(["#498ec9", "#78bef0", "#b8e4ff"], 6);
  const outBlue = hex("#1f3459");
  const outWhite = hex("#3a4566");

  function buildTowelSlab(opts) {
    const { hw, hh, topH, ramp, bandDark, bandLight, flipFold, outlineCol } = opts;
    const pad = 12;
    const w = Math.ceil(hw * 2 + pad * 2);
    const h = Math.ceil(hh + topH + pad * 2);
    const cx = w * 0.5;
    const yBack = pad;
    const yFront = yBack + topH;
    const yBot = yFront + hh;
    const raw = new Uint32Array(w * h);

    // Fluffy terrycloth top surface curving toward back
    for (let y = Math.floor(yBack); y <= Math.ceil(yFront + 2); y++) {
      const t = (y - yBack) / Math.max(1, yFront + 2 - yBack);
      const rw = hw * (0.85 + t * 0.15);
      for (let x = Math.floor(cx - rw); x <= Math.ceil(cx + rw); x++) {
        const nx = (x - cx) / rw;
        if (t < 0.24 && Math.abs(nx) > 0.86 + t * 0.55) continue;
        // Authentic terrycloth micro-pile loop texture
        const h1 = hash2(x, y);
        const pile = (h1 > 0.78 ? 0.08 : h1 < 0.16 ? -0.10 : 0) + ((((x * 3 + y * 5) & 7) === 0) ? -0.05 : 0.02);
        let l = 0.74 - nx * 0.16 - (1 - t) * 0.14 + pile;
        if (t > 0.80) l += 0.16;
        // Satin vertical dobby border stripe
        const stripeCenter = flipFold ? 0.56 : -0.56;
        if (Math.abs(nx - stripeCenter) < 0.072) {
          raw[y * w + x] = sampleRamp(bandLight, clamp(0.84 - nx * 0.16 - (1 - t) * 0.12, 0.25, 1.0), x, y, 0.15);
        } else {
          raw[y * w + x] = sampleRamp(ramp, clamp(l, 0.08, 0.99), x, y, 0.35);
        }
      }
    }

    // Thick plush double-folded front face with U-turn crease
    for (let y = Math.floor(yFront); y <= Math.ceil(yBot); y++) {
      const ny = (y - yFront) / Math.max(1, yBot - yFront);
      const localNy = ny < 0.5 ? ny * 2 : (ny - 0.5) * 2;
      const puff = Math.sin(localNy * Math.PI);
      const rw = hw + puff * 3.4;
      for (let x = Math.floor(cx - rw); x <= Math.ceil(cx + rw); x++) {
        const nx = (x - cx) / rw;
        if (Math.abs(nx) > 0.93 && (localNy < 0.14 || localNy > 0.86)) continue;
        // Deep rounded horizontal crease dividing folded layers
        if (Math.abs(ny - 0.5) < 0.075) {
          const isTurnEdge = flipFold ? nx > 0.84 : nx < -0.84;
          raw[y * w + x] = isTurnEdge ? sampleRamp(ramp, 0.55, x, y, 0.2) : sampleRamp(ramp, 0.10, x, y, 0.2);
          continue;
        }
        const h1 = hash2(x + 17, y + 31);
        const pile = (h1 > 0.76 ? 0.09 : h1 < 0.18 ? -0.11 : 0);
        let l = 0.62 - nx * 0.20 - localNy * 0.28 + puff * 0.10 + pile;
        if (ny > 0.88) l -= 0.16;
        // Satin dobby horizontal bands near upper and lower edges
        if (Math.abs(ny - 0.25) < 0.048 || Math.abs(ny - 0.75) < 0.048) {
          raw[y * w + x] = sampleRamp(bandDark, clamp(0.60 - nx * 0.22 - localNy * 0.12, 0.08, 0.95), x, y, 0.2);
        } else if (Math.abs(nx - (flipFold ? 0.56 : -0.56)) < 0.068) {
          raw[y * w + x] = sampleRamp(bandLight, clamp(0.76 - nx * 0.14 - localNy * 0.18, 0.2, 0.99), x, y, 0.15);
        } else {
          raw[y * w + x] = sampleRamp(ramp, clamp(l, 0.06, 0.99), x, y, 0.38);
        }
      }
    }

    // Tiny fluffy stray terry loops peeking along folded outer flanks
    for (const fy of [yFront + hh * 0.22, yFront + hh * 0.74]) {
      const fx = Math.round(flipFold ? cx + hw + 3.4 : cx - hw - 3.4);
      const iy = Math.round(fy);
      if (fx >= 2 && fx < w - 2) {
        raw[iy * w + fx] = ramp[8];
        raw[(iy + 1) * w + fx] = ramp[6];
      }
    }

    const buf = new Uint32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (raw[i]) buf[i] = raw[i];
        else if (raw[i - 1] || raw[i + 1] || raw[i - w] || raw[i + w]) buf[i] = outlineCol;
      }
    }
    return { w, h, buf };
  }

  const bottomTowel = buildTowelSlab({
    hw: 54, hh: 39, topH: 20,
    ramp: blueTowel, bandDark: blueBand, bandLight: whiteTowel,
    flipFold: false, outlineCol: outBlue
  });
  const topTowel = buildTowelSlab({
    hw: 47, hh: 36, topH: 22,
    ramp: whiteTowel, bandDark: whiteBand, bandLight: whiteBand,
    flipFold: true, outlineCol: outWhite
  });

  function stamp(towel, x0, y0, shadowBelow) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    for (let y = 0; y < towel.h; y++) {
      const dy = y0 + y;
      if (dy < 4 || dy >= N - 4) continue;
      for (let x = 0; x < towel.w; x++) {
        const dx = x0 + x;
        if (dx < 4 || dx >= N - 4) continue;
        const c = towel.buf[y * towel.w + x];
        if (c) {
          fb[dy * N + dx] = c;
        } else if (shadowBelow && y > 4 && towel.buf[(y - 5) * towel.w + x]) {
          const dst = fb[dy * N + dx];
          if (dst) fb[dy * N + dx] = mix(dst, hex("#1a2b4f"), 0.25);
        }
      }
    }
  }

  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const b1 = Math.sin(ph) * 1.4;
    const b2 = Math.sin(ph - 0.85) * 2.2;

    fb.fill(0);

    // Bottom larger pastel-blue bath towel
    stamp(bottomTowel, 82 - bottomTowel.w * 0.5, 62 + b1, false);
    // Top crisp white bath towel
    stamp(topTowel, 82 - topTowel.w * 0.5, 29 + b2, true);

    // Sewn pastel-blue woven cloth tag peeking off the right edge of white towel
    const tx = Math.round(82 + 49), ty = Math.round(62 + b2);
    for (let j = -1; j <= 5; j++) {
      for (let i = -1; i <= 6; i++) {
        const border = j === -1 || j === 5 || i === -1 || i === 6;
        if (border) { put(tx + i, ty + j, outBlue); continue; }
        put(tx + i, ty + j, j < 2 ? blueTowel[8] : j < 4 ? blueTowel[5] : blueTowel[3]);
      }
    }

    // Fresh clean twinkle stars near linens
    const tw = f % 18;
    if (tw >= 2 && tw <= 9) {
      const r = tw <= 5 ? tw - 1 : 10 - tw;
      const gx = f < 18 ? 124 : 38;
      const gy = f < 18 ? 29 : 34;
      put(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        const c = k === r ? (f < 18 ? hex("#fff09c") : hex("#99dcff")) : hex("#ffffff");
        put(gx - k, gy, c); put(gx + k, gy, c);
        put(gx, gy - k, c); put(gx, gy + k, c);
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_bath_towel_hi;
},
function(){
const daily_soap_bar_pink_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const pink = makeRamp(["#6e1b3b", "#9e2e58", "#cc4c7c", "#eb739f", "#f9a0c0", "#ffc9dd", "#fff0f5"], 14);
  const foam = makeRamp(["#8bb4db", "#b8daf5", "#dcf0ff", "#f2f9ff", "#ffffff"], 10);
  const foamEdge = hex("#5878a3");
  const outPink = hex("#3d142a");

  // Pre-bake angled sculpted pink soap bar
  const soapBuf = new Uint32Array(N * N);
  const soapOcc = new Uint8Array(N * N);

  function buildSoap() {
    const raw = new Uint32Array(N * N);
    const cx = 82, cy = 94, rot = -0.22;
    const ca = Math.cos(rot), sa = Math.sin(rot);

    // Lower beveled soap bar side wall
    for (let y = 60; y <= 132; y++) {
      for (let x = 28; x <= 136; x++) {
        const dx = x - cx, dy = y - (cy + 14.0);
        const lx = (dx * ca + dy * sa) / 45.0;
        const ly = (-dx * sa + dy * ca) / 26.0;
        const d = Math.pow(Math.abs(lx), 2.6) + Math.pow(Math.abs(ly), 2.6);
        if (d > 1.0) continue;
        const l = 0.34 - lx * 0.24 - ly * 0.16 - (ly > 0.5 ? 0.12 : 0);
        raw[y * N + x] = sampleRamp(pink, clamp(l, 0.04, 0.52), x, y, 0.35);
      }
    }
    // Glossy domed upper soap face with recessed oval motif (no text!)
    for (let y = 46; y <= 116; y++) {
      for (let x = 26; x <= 138; x++) {
        const dx = x - cx, dy = y - (cy - 3.5);
        const lx = (dx * ca + dy * sa) / 45.5;
        const ly = (-dx * sa + dy * ca) / 25.5;
        const d = Math.pow(Math.abs(lx), 2.6) + Math.pow(Math.abs(ly), 2.6);
        if (d > 1.0) continue;
        const dome = Math.sqrt(clamp(1 - d * 0.85, 0, 1));
        let l = 0.34 - lx * 0.28 - ly * 0.36 + dome * 0.44;
        // Subtle embossed oval groove ring
        const rd = Math.hypot(lx * 1.42, ly * 1.66);
        if (rd > 0.58 && rd < 0.72) {
          l += (lx < 0 && ly < 0) ? -0.22 : 0.16;
        }
        // Smooth pearly top-left satin specular ribbon
        if (lx > -0.66 && lx < -0.14 && ly > -0.70 && ly < -0.30) {
          l += Math.exp(-Math.pow((lx + 0.40) / 0.24, 2) - Math.pow((ly + 0.50) / 0.16, 2)) * 0.28;
        }
        raw[y * N + x] = sampleRamp(pink, clamp(l, 0.08, 0.99), x, y, 0.38);
      }
    }
    for (let y = 44; y <= 134; y++) {
      for (let x = 24; x <= 140; x++) {
        const i = y * N + x;
        if (raw[i]) { soapBuf[i] = raw[i]; soapOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          soapBuf[i] = outPink; soapOcc[i] = 1;
        }
      }
    }
  }
  buildSoap();

  function addFoam(cx, cy, r) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r)), x1 = Math.min(N - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r)), y1 = Math.min(N - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          const l = 0.56 - (dx / r) * 0.24 - (dy / r) * 0.44;
          const col = sampleRamp(foam, clamp(l, 0.08, 1.0), x, y, 0.3);
          if (!tmp[y * N + x] || col > tmp[y * N + x]) tmp[y * N + x] = col;
        }
      }
    }
  }
  function flushFoam() {
    for (let y = 50; y <= 142; y++) {
      for (let x = 10; x <= 154; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = foamEdge;
      }
    }
    tmp.fill(0);
  }
  function put(x, y, c) {
    if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) fb[y * N + x] = c;
  }
  function drawBubble(cx, cy, r, tint) {
    const x0 = Math.floor(cx - r - 2), x1 = Math.ceil(cx + r + 2);
    const y0 = Math.floor(cy - r - 2), y1 = Math.ceil(cy + r + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - r) < 1.15) {
          if (dx < -r * 0.2 && dy < -r * 0.2) put(x, y, hex("#ffffff"));
          else if (dy > r * 0.35 && dx > 0) put(x, y, hex("#ffb5dc"));
          else put(x, y, tint);
        } else if (Math.abs(d - (r - 1.5)) < 0.7 && dx < 0 && dy < 0) {
          put(x, y, hex("#d8f6ff"));
        }
      }
    }
    // Crisp curved twin specular glint on upper left
    if (r >= 4.5) {
      put(Math.round(cx - r * 0.44), Math.round(cy - r * 0.44), hex("#ffffff"));
      put(Math.round(cx - r * 0.44 + 1), Math.round(cy - r * 0.44), hex("#ffffff"));
      put(Math.round(cx - r * 0.44), Math.round(cy - r * 0.44 + 1), hex("#ffffff"));
      put(Math.round(cx + r * 0.38), Math.round(cy + r * 0.42), hex("#e8fcff"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const wob = Math.sin(ph) * 1.4;

    fb.fill(0);
    tmp.fill(0);

    // 1. Back fluffy soap suds cloud
    addFoam(44, 96 + wob, 15.5);
    addFoam(62, 87 - wob, 13.5);
    addFoam(118, 98 + wob, 16.0);
    addFoam(104, 83 - wob, 10.5);
    flushFoam();

    // 2. Sculpted glossy pink soap bar
    for (let i = 0; i < N * N; i++) if (soapOcc[i]) fb[i] = soapBuf[i];

    // Gentle shimmering pearl gloss highlight shifting on soap face
    const sh = Math.round(Math.sin(ph) * 1.8);
    for (let i = 0; i < 6; i++) {
      put(56 + i + sh, 77 - Math.floor(i * 0.5), hex("#ffffff"));
      put(57 + i + sh, 78 - Math.floor(i * 0.5), hex("#fff0f6"));
    }

    // 3. Front cozy foam clusters & tiny dollop perched on soap corner
    addFoam(38, 114 - wob * 0.6, 12.8);
    addFoam(56, 121 + wob * 0.6, 13.8);
    addFoam(76, 125 - wob * 0.5, 11.2);
    addFoam(111, 118 + wob * 0.7, 14.2);
    addFoam(128, 107 - wob * 0.6, 11.5);
    addFoam(49, 76, 6.8);
    addFoam(57, 71, 5.2);
    flushFoam();

    // 4. Translucent iridescent rising & popping soap bubbles
    const bubbles = [
      { ox: 117, sy: 76, rise: 54, r: 10.8, off: 0, tint: hex("#52baff") },
      { ox: 46, sy: 62, rise: 40, r: 8.5, off: 12, tint: hex("#80d4ff") },
      { ox: 85, sy: 58, rise: 38, r: 7.0, off: 24, tint: hex("#66c2ff") }
    ];
    for (const b of bubbles) {
      const t = ((f + b.off) % PERIOD) / PERIOD;
      const bx = b.ox + Math.sin(t * Math.PI * 2 + b.off) * 6.5;
      const by = b.sy - t * b.rise;
      if (t < 0.78) {
        drawBubble(bx, by, b.r * (0.72 + t * 0.35), b.tint);
      } else if (t < 0.94) {
        const p = (t - 0.78) / 0.16;
        const rr = b.r + p * 5.8;
        put(Math.round(bx - rr), Math.round(by), hex("#ffffff"));
        put(Math.round(bx + rr), Math.round(by), hex("#9ee4ff"));
        put(Math.round(bx), Math.round(by - rr), hex("#ffffff"));
        put(Math.round(bx), Math.round(by + rr), hex("#ffb8e0"));
        put(Math.round(bx - rr * 0.7), Math.round(by - rr * 0.7), hex("#c4f0ff"));
        put(Math.round(bx + rr * 0.7), Math.round(by + rr * 0.7), hex("#ffd6ee"));
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_soap_bar_pink_hi;
},
function(){
const daily_tooth_cup_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const cup = makeRamp(["#174d78", "#2773ad", "#429ede", "#73c4f5", "#aee2fc", "#e6f7ff", "#ffffff"], 14);
  const red = makeRamp(["#591024", "#941d34", "#cf3342", "#f2615e", "#ffaba3"], 10);
  const white = makeRamp(["#6e7d9e", "#9eadcc", "#ccd6eb", "#ebf0fa", "#ffffff"], 10);
  const mint = makeRamp(["#1d789e", "#38a9d1", "#78dbf2"], 6);
  const outK = hex("#1f162b");

  // Pre-bake static sky-blue plastic cup body + inner rim + ear handle
  const cupBackBuf = new Uint32Array(N * N);
  const cupFrontBuf = new Uint32Array(N * N);

  function buildCup() {
    // Inner shadowed rim ellipse
    tmp.fill(0);
    for (let y = 73; y <= 94; y++) {
      for (let x = 42; x <= 114; x++) {
        const u = (x - 78) / 34.5, v = (y - 83.5) / 10.2;
        if (u * u + v * v <= 1.0) {
          tmp[y * N + x] = sampleRamp(cup, clamp(0.18 - u * 0.14 + v * 0.08, 0.02, 0.35), x, y, 0.25);
        }
      }
    }
    for (let y = 71; y <= 96; y++) {
      for (let x = 40; x <= 116; x++) {
        const i = y * N + x;
        if (tmp[i]) cupBackBuf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) cupBackBuf[i] = outK;
      }
    }

    // Right rounded cup handle ear + tapered glossy front cup shell
    tmp.fill(0);
    for (let y = 90; y <= 128; y++) {
      const t = (y - 90) / 38;
      const arch = Math.sin(t * Math.PI);
      const xIn = 104 - t * 4.5;
      const xOut = xIn + 7.5 + arch * 12.2;
      for (let x = Math.floor(xIn); x <= Math.ceil(xOut); x++) {
        if (y >= 98 && y <= 120 && x < xOut - 6.5 && x > xIn + 2.0) continue;
        const l = 0.72 - ((x - xIn) / Math.max(1, xOut - xIn)) * 0.42 - t * 0.18 + (y < 98 ? 0.2 : 0);
        tmp[y * N + x] = sampleRamp(cup, clamp(l, 0.08, 0.99), x, y, 0.25);
      }
    }
    for (let y = 83; y <= 142; y++) {
      const t = (y - 83) / 59;
      const hw = 36.2 - Math.pow(t, 0.95) * 8.2;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const nx = (x - 78) / hw;
        if (y >= 139 && Math.abs(nx) > 0.94 - (y - 139) * 0.04) continue;
        let l = 0.56 - nx * 0.36 - t * 0.16;
        // Embossed scalloped wave band around center body
        const waveY = 113 + Math.sin(nx * 5.2) * 3.0;
        if (Math.abs(y - waveY) < 2.2) l += 0.16;
        else if (Math.abs(y - waveY - 3.0) < 1.2) l -= 0.14;
        // Rolled mouth rim lip highlight
        if (y <= 86) l += 0.28 - (y - 83) * 0.04;
        else if (y <= 89) l -= 0.15;
        // Recessed bottom base foot
        if (y >= 136) l -= 0.14;
        // Crisp glossy vertical plastic reflection streak
        if (nx > -0.66 && nx < -0.48 && y >= 92 && y <= 133) {
          l += (1 - Math.abs(nx + 0.57) / 0.10) * 0.40;
        }
        tmp[y * N + x] = sampleRamp(cup, clamp(l, 0.05, 1.0), x, y, 0.32);
      }
    }
    for (let y = 81; y <= 144; y++) {
      for (let x = 38; x <= 130; x++) {
        const i = y * N + x;
        if (tmp[i]) cupFrontBuf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) cupFrontBuf[i] = outK;
      }
    }
  }
  buildCup();

  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.068;

    fb.fill(0);

    // 1. Cup back interior cavity
    for (let i = 0; i < N * N; i++) if (cupBackBuf[i]) fb[i] = cupBackBuf[i];

    // 2. Plump white toothpaste tube leaning right (zero text!)
    tmp.fill(0);
    const tAng = 0.24 - sway * 0.35;
    const tc = Math.cos(tAng), ts = Math.sin(tAng);
    const tpx = 92, tpy = 90;
    for (let ly = -58; ly <= 16; ly++) {
      const t = (ly + 58) / 74;
      const hw = 17.8 - t * 3.4;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        const nx = lx / hw;
        const wx = Math.round(tpx + lx * tc - ly * ts);
        const wy = Math.round(tpy + lx * ts + ly * tc);
        if (wx < 5 || wy < 5 || wx >= N - 5 || wy >= N - 5) continue;
        if (ly <= -48) {
          // Crimped zig-zag sealed tube end
          const crimp = ((Math.floor(lx + 20) % 4) < 2) ? 0.85 : 0.42;
          tmp[wy * N + wx] = sampleRamp(white, crimp, wx, wy, 0.15);
          continue;
        }
        const wave = Math.sin(nx * 2.2) * 3.8;
        if (ly > -28 + wave && ly < -14 + wave) {
          tmp[wy * N + wx] = sampleRamp(red, clamp(0.72 - nx * 0.34, 0.1, 0.96), wx, wy, 0.2);
        } else if (ly >= -14 + wave && ly < -5.5 + wave) {
          tmp[wy * N + wx] = sampleRamp(mint, clamp(0.72 - nx * 0.34, 0.15, 0.98), wx, wy, 0.2);
        } else {
          tmp[wy * N + wx] = sampleRamp(white, clamp(0.74 - nx * 0.36, 0.1, 0.99), wx, wy, 0.25);
        }
      }
    }
    for (let y = 16; y <= 112; y++) {
      for (let x = 62; x <= 140; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = outK;
      }
    }

    // 3. Vibrant red ergonomic toothbrush leaning left with multi-tuft white bristles
    tmp.fill(0);
    const bAng = -0.34 + sway;
    const bc = Math.cos(bAng), bs = Math.sin(bAng);
    const bpx = 67, bpy = 90;
    for (let ly = -64; ly <= -40; ly++) {
      const tuftCut = Math.abs(Math.sin((ly + 64) * 0.58)) > 0.35 ? 0 : 2.2;
      for (let lx = -14.2 + tuftCut; lx <= -3.0; lx += 0.7) {
        const wx = Math.round(bpx + lx * bc - ly * bs);
        const wy = Math.round(bpy + lx * bs + ly * bc);
        if (wx < 5 || wy < 5 || wx >= N - 5 || wy >= N - 5) continue;
        const rowShade = Math.abs(Math.sin((ly + 64) * 0.62)) * 0.18;
        tmp[wy * N + wx] = sampleRamp(white, clamp(0.95 + (lx + 14) * -0.02 - rowShade, 0.25, 1.0), wx, wy, 0.15);
      }
    }
    for (let ly = -68; ly <= 14; ly++) {
      const hw = ly < -38 ? 5.2 : 4.2 + (ly > -20 ? 1.2 : 0);
      for (let lx = -hw; lx <= hw; lx += 0.7) {
        const wx = Math.round(bpx + lx * bc - ly * bs);
        const ry = Math.round(bpy + lx * bs + ly * bc);
        if (wx < 5 || ry < 5 || wx >= N - 5 || ry >= N - 5) continue;
        if (ly >= -22 && ly <= -2 && Math.abs(lx) < 2.4 && (Math.abs(ly) % 5 < 3)) {
          tmp[ry * N + wx] = white[8];
        } else {
          tmp[ry * N + wx] = sampleRamp(red, clamp(0.76 - (lx / hw) * 0.42, 0.08, 0.99), wx, ry, 0.22);
        }
      }
    }
    for (let y = 12; y <= 112; y++) {
      for (let x = 22; x <= 106; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = outK;
      }
    }

    // 4. Glossy sky-blue cup front body & ear handle
    for (let i = 0; i < N * N; i++) if (cupFrontBuf[i]) fb[i] = cupFrontBuf[i];

    // 5. Crisp clean sparkles beside toothbrush bristles & cup rim
    const tw = f % 18;
    if (tw >= 2 && tw <= 9) {
      const r = tw <= 5 ? tw - 1 : 10 - tw;
      const gx = f < 18 ? 39 : 118;
      const gy = f < 18 ? 31 : 60;
      put(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        const c = k === r ? hex("#9ce4ff") : hex("#ffffff");
        put(gx - k, gy, c); put(gx + k, gy, c);
        put(gx, gy - k, c); put(gx, gy + k, c);
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_tooth_cup_hi;
},
function(){
const daily_clothes_hanger_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const wood = makeRamp(["#401d0e", "#6b3419", "#995324", "#c47738", "#e3a154", "#f5ca82", "#ffeab8"], 14);
  const chrome = makeRamp(["#343b4f", "#64708c", "#9daac4", "#d9e1f2", "#ffffff"], 10);
  const outK = hex("#26151c");

  // Pre-bake unrotated sculpted wooden coat hanger in local coords around hook pivot (PX=74, PY=18)
  const SW = 148, SH = 128, PX = 74, PY = 18;
  const sprite = new Uint32Array(SW * SH);

  function woodGrain(lx, ly) {
    const warp = vnoise(lx * 0.08 + 2.3, ly * 0.22 - 1.1) * 3.8;
    const rings = Math.sin((ly * 0.65 + warp) * 1.15);
    const knot = Math.exp(-Math.pow((lx + 24) / 6.5, 2) - Math.pow((ly - 22) / 3.5, 2)) * 0.45;
    return rings * 0.11 - knot;
  }

  function buildHanger() {
    const raw = new Uint32Array(SW * SH);
    // 1. Polished chrome curved swivel hook
    for (let i = 0; i <= 96; i++) {
      const a = Math.PI * 1.08 + (i / 96) * Math.PI * 1.44;
      const hx = PX + Math.cos(a) * 12.2;
      const hy = PY + 8.5 + Math.sin(a) * 12.2;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.8) {
            const x = Math.round(hx + dx), y = Math.round(hy + dy);
            raw[y * SW + x] = sampleRamp(chrome, clamp(0.76 - dx * 0.14 - dy * 0.16, 0.1, 1.0), x, y, 0.15);
          }
        }
      }
    }
    // Protective ball tip on hook end
    const tipX = PX + Math.cos(Math.PI * 1.08) * 12.2;
    const tipY = PY + 8.5 + Math.sin(Math.PI * 1.08) * 12.2;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9.5) {
          const x = Math.round(tipX + dx), y = Math.round(tipY + dy);
          raw[y * SW + x] = sampleRamp(chrome, clamp(0.84 - dx * 0.15 - dy * 0.15, 0.15, 1.0), x, y, 0.12);
        }
      }
    }
    // Hook vertical shaft & stepped chrome swivel nut collar
    for (let ly = 20; ly <= 42; ly++) {
      for (let lx = -3; lx <= 3; lx++) {
        raw[(PY + ly) * SW + (PX + lx)] = sampleRamp(chrome, clamp(0.72 - lx * 0.22, 0.08, 1.0), lx, ly, 0.12);
      }
    }
    for (let ly = 36; ly <= 44; ly++) {
      for (let lx = -6; lx <= 6; lx++) {
        raw[(PY + ly) * SW + (PX + lx)] = sampleRamp(chrome, clamp(0.68 - lx * 0.10 - (ly - 36) * 0.06, 0.08, 0.99), lx, ly, 0.14);
      }
    }

    // 2. Horizontal wooden trouser dowel bar
    for (let lx = -50; lx <= 50; lx++) {
      for (let ly = 84; ly <= 94; ly++) {
        const ny = (ly - 89) / 5.0;
        const g = woodGrain(lx * 0.7, ly * 0.7);
        const l = 0.56 - ny * 0.42 - (lx / 65) * 0.12 + g;
        raw[(PY + ly) * SW + (PX + lx)] = sampleRamp(wood, clamp(l, 0.06, 0.99), lx, ly, 0.3);
      }
    }

    // 3. Sculpted curved wooden shoulder arms with carved strap notches
    for (let lx = -59; lx <= 59; lx += 0.5) {
      const ax = Math.abs(lx) / 59.0;
      const centerY = 46.5 + Math.pow(ax, 1.32) * 44.5;
      let halfH = 10.6 - Math.sin(ax * Math.PI) * 3.0;
      if (ax > 0.84) halfH += (ax - 0.84) * 14.0;
      const isNotch = Math.abs(Math.abs(lx) - 41.5) < 3.4;
      for (let dy = -halfH; dy <= halfH; dy += 0.5) {
        if (isNotch && dy < -halfH + 5.2) continue;
        if (Math.abs(lx) > 53.5) {
          const ex = (Math.abs(lx) - 53.5) / 5.5;
          const ey = dy / halfH;
          if (ex * ex + ey * ey > 1.04) continue;
        }
        const ly = centerY + dy;
        const ny = dy / halfH;
        const g = woodGrain(lx, ly - centerY * 0.25);
        let l = 0.60 - ny * 0.40 - (lx / 72) * 0.14 + g;
        if (ny < -0.60) l += 0.22; // Lacquered sunlit bevel top edge
        if (ny > 0.64) l -= 0.18;
        const x = Math.round(PX + lx), y = Math.round(PY + ly);
        if (x >= 1 && y >= 1 && x < SW - 1 && y < SH - 1) {
          raw[y * SW + x] = sampleRamp(wood, clamp(l, 0.05, 0.99), x, y, 0.34);
        }
      }
    }

    for (let y = 1; y < SH - 1; y++) {
      for (let x = 1; x < SW - 1; x++) {
        const i = y * SW + x;
        if (raw[i]) sprite[i] = raw[i];
        else if (raw[i - 1] || raw[i + 1] || raw[i - SW] || raw[i + SW]) sprite[i] = outK;
      }
    }
  }
  buildHanger();

  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.095;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 82, pivY = 30;

    fb.fill(0);
    for (let y = 8; y < N - 8; y++) {
      const dy = y - pivY;
      const dRow = y * N;
      for (let x = 8; x < N - 8; x++) {
        const dx = x - pivX;
        const lx = Math.round(dx * ca + dy * sa + PX);
        const ly = Math.round(-dx * sa + dy * ca + PY);
        if (lx >= 0 && lx < SW && ly >= 0 && ly < SH) {
          const c = sprite[ly * SW + lx];
          if (c) fb[dRow + x] = c;
        }
      }
    }

    // Traveling lacquered polish sparkle on shoulder curve & chrome hook
    const tw = f % 18;
    if (tw >= 3 && tw <= 10) {
      const r = tw <= 6 ? tw - 2 : 11 - tw;
      const lx = f < 18 ? -24 : 0, ly = f < 18 ? 55 : 41;
      const gx = Math.round(pivX + lx * ca - ly * sa);
      const gy = Math.round(pivY + lx * sa + ly * ca);
      put(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        const c = k === r ? hex("#fff0ad") : hex("#ffffff");
        put(gx - k, gy, c); put(gx + k, gy, c);
        put(gx, gy - k, c); put(gx, gy + k, c);
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_clothes_hanger_hi;
},
function(){
const daily_laundry_basket_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const white = makeRamp(["#5d6985", "#8a96b3", "#bcc7de", "#e0e7f5", "#f5f8ff", "#ffffff"], 12);
  const pink = makeRamp(["#6e1d3a", "#ab385f", "#e3668e", "#ff9db9", "#ffd8e4"], 10);
  const yellow = makeRamp(["#754b0f", "#b87e1c", "#ebb42f", "#ffdb5c", "#fff4b0"], 10);
  const mint = makeRamp(["#155440", "#268a6a", "#48bf95", "#82e3be", "#cff7e8"], 10);
  const blue = makeRamp(["#183c73", "#2b64b0", "#4d91e3", "#88c4ff", "#d4ecff"], 10);
  const holeDark = hex("#323850");
  const outK = hex("#22192e");

  // Pre-bake overflowing mound of folded clothes
  const clothBuf = new Uint32Array(N * N);
  const clothOcc = new Uint8Array(N * N);
  const basketBuf = new Uint32Array(N * N);
  const basketOcc = new Uint8Array(N * N);

  function addMound(dst, cx, cy, rx, ry, rot, ramp) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const x0 = Math.floor(cx - rx - 4), x1 = Math.ceil(cx + rx + 4);
    const y0 = Math.floor(cy - ry - 4), y1 = Math.ceil(cy + ry + 4);
    const raw = new Uint32Array(N * N);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const d = Math.pow(Math.abs(lx), 2.35) + Math.pow(Math.abs(ly), 2.35);
        if (d > 1.0) continue;
        const dome = Math.sqrt(clamp(1 - d * 0.85, 0, 1));
        const weave = (((x + y) & 3) === 0 ? 0.04 : ((x - y) & 3) === 0 ? -0.035 : 0);
        let l = 0.24 - lx * 0.26 - ly * 0.38 + dome * 0.50 + weave;
        // Soft horizontal folded seam crease
        if (Math.abs(ly - 0.16) < 0.11 && Math.abs(lx) < 0.78) l -= 0.22;
        if (Math.abs(ly - 0.03) < 0.08 && Math.abs(lx) < 0.74) l += 0.12;
        raw[y * N + x] = sampleRamp(ramp, clamp(l, 0.06, 0.98), x, y, 0.35);
      }
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (raw[i]) dst[i] = raw[i];
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) dst[i] = outK;
      }
    }
  }

  function buildParts() {
    addMound(clothBuf, 63, 48, 25, 16, -0.18, blue);
    addMound(clothBuf, 103, 50, 23, 15, 0.16, yellow);
    addMound(clothBuf, 82, 37, 22, 14, -0.05, pink);
    addMound(clothBuf, 54, 62, 23, 14, -0.06, pink);
    addMound(clothBuf, 105, 62, 24, 14, 0.08, mint);
    addMound(clothBuf, 80, 56, 25, 14.5, 0.02, yellow);
    for (let i = 0; i < N * N; i++) if (clothBuf[i]) clothOcc[i] = 1;

    // Tapered white perforated laundry hamper basket
    const raw = new Uint32Array(N * N);
    // Integrated left/right molded carry-handle ears
    for (const side of [-1, 1]) {
      const hx = 82 + side * 56;
      for (let y = 62; y <= 80; y++) {
        for (let dx = -6; dx <= 6; dx++) {
          const x = hx + dx;
          if (y === 62 && Math.abs(dx) > 3) continue;
          if (y >= 67 && y <= 73 && Math.abs(dx) <= 1) continue; // Oval grip cutout
          raw[y * N + x] = sampleRamp(white, clamp((y <= 65 ? 0.90 : side < 0 ? 0.72 : 0.34), 0.1, 1.0), x, y, 0.2);
        }
      }
    }

    for (let y = 69; y <= 141; y++) {
      const t = (y - 69) / 72;
      const hw = 57.5 - Math.pow(t, 0.95) * 16.5;
      for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
        const nx = (x - 82) / hw;
        if (y >= 138 && Math.abs(nx) > 0.94 - (y - 138) * 0.04) continue;
        // Solid sturdy rolled top rim & bottom skirt base
        if (y <= 78 || y >= 131) {
          let l = 0.72 - nx * 0.30 - (y >= 131 ? 0.22 : 0);
          if (y <= 72) l += 0.18;
          else if (y >= 76 && y <= 78) l -= 0.16;
          raw[y * N + x] = sampleRamp(white, clamp(l, 0.08, 1.0), x, y, 0.25);
          continue;
        }
        // Staggered rounded-capsule ventilation mesh holes showing colorful laundry behind
        const row = y - 79;
        const cellH = 12;
        const cellW = 14;
        const ry = row % cellH;
        const stagger = ((Math.floor(row / cellH)) & 1) * 7;
        const rx = ((x - Math.floor(82 - hw) + stagger) % cellW + cellW) % cellW;
        const borderSolid = Math.abs(nx) > 0.87;
        const insideHole = !borderSolid && ry >= 3 && ry <= 8 && rx >= 3 && rx <= 10 &&
          !((ry === 3 || ry === 8) && (rx === 3 || rx === 10));

        if (insideHole) {
          if (ry <= 4) {
            raw[y * N + x] = holeDark;
          } else {
            // Colorful folded clothes peeking visibly inside the basket
            const peekRamp = nx < -0.28 ? (y < 105 ? pink : blue) : nx < 0.28 ? (y < 104 ? yellow : pink) : (y < 105 ? mint : yellow);
            raw[y * N + x] = sampleRamp(peekRamp, clamp(0.32 - (ry - 5) * 0.05, 0.08, 0.65), x, y, 0.2);
          }
        } else {
          let l = 0.68 - nx * 0.34 - t * 0.16;
          if (ry === 2) l += 0.14;
          if (ry === 9) l -= 0.12;
          raw[y * N + x] = sampleRamp(white, clamp(l, 0.06, 0.99), x, y, 0.28);
        }
      }
    }
    for (let y = 60; y <= 143; y++) {
      for (let x = 18; x <= 146; x++) {
        const i = y * N + x;
        if (raw[i]) { basketBuf[i] = raw[i]; basketOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          basketBuf[i] = outK; basketOcc[i] = 1;
        }
      }
    }
  }
  buildParts();

  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const b1 = Math.sin(ph);
    const b2 = Math.sin(ph - 0.72);
    const sx = 1 + b1 * 0.025;
    const bDy = Math.round(b1 * 1.6);
    const cDy = Math.round(b1 * 1.2 + b2 * 2.4);

    fb.fill(0);

    // 1. Overflowing mound of colorful clothes bouncing slightly out of phase
    for (let y = 18; y <= 82; y++) {
      const ty = y + cDy;
      if (ty < 4 || ty >= N - 4) continue;
      for (let x = 22; x <= 142; x++) {
        if (clothOcc[y * N + x]) fb[ty * N + x] = clothBuf[y * N + x];
      }
    }

    // 2. White perforated laundry basket with gentle squash bounce
    for (let y = 60; y <= 143; y++) {
      const ty = y + bDy;
      if (ty < 4 || ty >= N - 4) continue;
      const dRow = ty * N;
      const sRow = y * N;
      for (let x = 14; x <= 150; x++) {
        const sxi = Math.round(82 + (x - 82) / sx);
        if (sxi >= 18 && sxi <= 146 && basketOcc[sRow + sxi]) {
          fb[dRow + x] = basketBuf[sRow + sxi];
        }
      }
    }

    // 3. Soft sparkling stars highlighting fresh clean laundry
    const tw = f % 18;
    if (tw >= 2 && tw <= 9) {
      const r = tw <= 5 ? tw - 1 : 10 - tw;
      const gx = f < 18 ? 38 : 126;
      const gy = f < 18 ? 33 : 35;
      put(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        const c = k === r ? (f < 18 ? hex("#99d2ff") : hex("#ffec85")) : hex("#ffffff");
        put(gx - k, gy, c); put(gx + k, gy, c);
        put(gx, gy - k, c); put(gx, gy + k, c);
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_laundry_basket_hi;
},
function(){
const daily_broom_dustpan_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const bluePan = makeRamp(["#132e63", "#1e4b96", "#3170c9", "#5c9ef0", "#9ed0ff", "#d9f0ff"], 12);
  const rubber = makeRamp(["#191726", "#2e2b40", "#4d4963"], 6);
  const wood = makeRamp(["#472210", "#73391b", "#a35b28", "#cf843d", "#edc072", "#ffe6a8"], 12);
  const brass = makeRamp(["#4d3812", "#8a6820", "#c99f3c", "#f2d06b", "#fff3b5"], 10);
  const straw = makeRamp(["#59340e", "#875318", "#b87a24", "#e0a938", "#f7cc5c", "#ffe791"], 12);
  const red = makeRamp(["#631424", "#b02638", "#eb4e52", "#ff968e"], 8);
  const outK = hex("#221524");

  function drawSegBuf(buf, x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) buf[y * N + x] = fn(dx, dy, t, x, y);
          }
        }
      }
    }
  }

  // Pre-bake static royal-blue plastic dustpan on right
  const panBuf = new Uint32Array(N * N);
  const panOcc = new Uint8Array(N * N);

  function buildPan() {
    const raw = new Uint32Array(N * N);
    // Angled blue plastic handle with hanging slot cutout
    drawSegBuf(raw, 108, 86, 127, 36, 5.4, (dx, dy, t, x, y) => {
      return sampleRamp(bluePan, clamp(0.68 - dx * 0.08 - dy * 0.02, 0.08, 0.98), x, y, 0.22);
    });
    for (let y = 39; y <= 46; y++) {
      for (let x = 123; x <= 126; x++) raw[y * N + x] = outK;
    }
    // 3/4 trapezoidal molded plastic pan tray & charcoal front lip
    for (let y = 80; y <= 135; y++) {
      const t = (y - 80) / 55;
      const xL = Math.round(79 - t * 14);
      const xR = Math.round(132 + t * 13);
      for (let x = xL; x <= xR; x++) {
        const nx = (x - (xL + xR) * 0.5) / ((xR - xL) * 0.5);
        if (y <= 98) {
          if (nx < -0.82 && y < 88) continue;
          const l = (y <= 83 ? 0.90 : 0.62) - nx * 0.28;
          raw[y * N + x] = sampleRamp(bluePan, clamp(l, 0.12, 0.99), x, y, 0.25);
        } else if (y <= 126) {
          if (x <= xL + 4 || x >= xR - 4) {
            raw[y * N + x] = sampleRamp(bluePan, x <= xL + 4 ? 0.78 : 0.22, x, y, 0.2);
          } else {
            raw[y * N + x] = sampleRamp(bluePan, clamp(0.28 + t * 0.18 - nx * 0.16, 0.05, 0.62), x, y, 0.25);
          }
        } else {
          // Flexible charcoal rubber front sweeping lip edge
          raw[y * N + x] = sampleRamp(rubber, y <= 129 ? 0.76 : 0.22, x, y, 0.15);
        }
      }
    }
    for (let y = 28; y <= 138; y++) {
      for (let x = 62; x <= 148; x++) {
        const i = y * N + x;
        if (raw[i]) { panBuf[i] = raw[i]; panOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          panBuf[i] = outK; panOcc[i] = 1;
        }
      }
    }
  }
  buildPan();

  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const sweep = Math.sin(ph) * 0.13 + Math.sin(ph * 2) * 0.045;
    const ang = -0.20 + sweep;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 62, pivY = 30;
    const flex = sweep * -34;

    function rot(lx, ly) {
      return [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    }

    fb.fill(0);
    // 1. Static blue dustpan behind broom
    for (let i = 0; i < N * N; i++) if (panOcc[i]) fb[i] = panBuf[i];

    // 2. Dynamic sweeping wooden-handle broom
    tmp.fill(0);
    // Red braided hanging cord loop at handle cap
    const [lpX, lpY] = rot(-2, -10);
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const sx = Math.round(lpX + Math.cos(a) * 5.2);
      const sy = Math.round(lpY + Math.sin(a) * 5.2);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.4 && sx + dx >= 4 && sy + dy >= 4) {
            tmp[(sy + dy) * N + (sx + dx)] = sampleRamp(red, a < Math.PI ? 0.52 : 0.85, sx + dx, sy + dy, 0.15);
          }
        }
      }
    }
    // Natural grained wooden handle shaft
    const [h0x, h0y] = rot(0, -2);
    const [h1x, h1y] = rot(0, 72);
    drawSegBuf(tmp, h0x, h0y, h1x, h1y, 4.8, (dx, dy, t, x, y) => {
      const grain = (vnoise(x * 0.25, y * 0.12) - 0.5) * 0.14;
      return sampleRamp(wood, clamp(0.68 - dx * 0.12 + grain, 0.08, 0.99), x, y, 0.25);
    });
    // Brushed brass crimped ferrule collar band
    const [c0x, c0y] = rot(-10, 72);
    const [c1x, c1y] = rot(10, 72);
    drawSegBuf(tmp, c0x, c0y, c1x, c1y, 5.4, (dx, dy, t, x, y) => {
      return sampleRamp(brass, clamp(0.76 - dy * 0.10 - Math.abs(t - 0.35) * 0.25, 0.12, 1.0), x, y, 0.2);
    });
    // Flared fan of golden sorghum bristles flexing dynamically
    for (let ly = 72; ly <= 116; ly += 0.65) {
      const t = (ly - 72) / 44;
      const hw = 9.5 + Math.pow(t, 0.85) * 23.0;
      const bend = t * t * flex;
      for (let lx = -hw; lx <= hw; lx += 0.65) {
        const nx = lx / hw;
        const jag = Math.sin(lx * 0.92 + 0.5) * 2.6 + Math.cos(lx * 2.1) * 0.9;
        if (t > 0.86 && ly > 113.5 + jag) continue;
        const [wx, wy] = rot(lx + bend, ly);
        const ix = Math.round(wx), iy = Math.round(wy);
        if (ix < 5 || iy < 5 || ix >= N - 5 || iy >= N - 5) continue;
        // Double red twine stitching bands across bristles
        if (Math.abs(ly - 86) < 1.6 || Math.abs(ly - 96) < 1.6) {
          tmp[iy * N + ix] = sampleRamp(red, clamp(0.72 - Math.abs(nx) * 0.32, 0.14, 0.96), ix, iy, 0.2);
          continue;
        }
        const strand = Math.sin(nx * 24.0) * 0.16 + (hash2(Math.round(nx * 32), 7) - 0.5) * 0.12;
        const l = 0.58 - nx * 0.22 - t * 0.14 + strand;
        tmp[iy * N + ix] = sampleRamp(straw, clamp(l, 0.06, 0.98), ix, iy, 0.32);
      }
    }
    for (let y = 10; y <= 148; y++) {
      for (let x = 8; x <= 140; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = outK;
      }
    }

    // 3. Cheerful sweeping sparkle motes arcing toward dustpan lip
    const p1 = f % 18;
    if (p1 < 13) {
      const pt = p1 / 13;
      const gx = Math.round(64 + pt * 30);
      const gy = Math.round(132 - Math.sin(pt * Math.PI) * 16);
      put(gx, gy, hex("#ffffff"));
      if (p1 % 4 < 2) {
        put(gx - 2, gy, hex("#a8ebff")); put(gx + 2, gy, hex("#a8ebff"));
        put(gx, gy - 2, hex("#fff1a8")); put(gx, gy + 2, hex("#fff1a8"));
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_broom_dustpan_hi;
},
function(){
const daily_sponge_yellow_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const yellow = makeRamp(["#6e3d0a", "#a36512", "#d4941e", "#f5c22f", "#ffdf5c", "#fff5a8"], 14);
  const poreDark = hex("#59320a");
  const poreRim = hex("#ffe885");
  const green = makeRamp(["#114024", "#1d6b38", "#32964b", "#56bd62", "#91e388", "#c8f7b5"], 12);
  const foam = makeRamp(["#8ab3d9", "#b8daf5", "#dceeff", "#f2f9ff", "#ffffff"], 10);
  const foamEdge = hex("#5a79a3");
  const outK = hex("#261a24");

  // Varied cellular air pores across the sponge sides
  const pores = [];
  for (let i = 0; i < 82; i++) {
    pores.push({
      x: 10 + hash2(i * 3, 11) * 136,
      y: 52 + hash2(i * 7, 23) * 68,
      r: 2.1 + hash2(i, 37) * 3.5
    });
  }

  // Native 164px 3/4 isometric rounded rectangular two-layer dish sponge block
  const SW = 154, SH = 126, SCX = 77;
  const spongeBuf = new Uint32Array(SW * SH);

  function buildSponge() {
    const raw = new Uint32Array(SW * SH);
    for (let y = 6; y < SH - 6; y++) {
      for (let x = 6; x < SW - 6; x++) {
        const lx = x - SCX;
        const ly = y - 40;
        let layerHit = -1;
        for (let h = 0; h <= 46; h++) {
          const dy = (ly - h) * 1.88;
          const rA = (lx * 0.72 + dy * 0.68) / 51.0;
          const rB = (-lx * 0.72 + dy * 0.68) / 49.0;
          if (Math.pow(Math.abs(rA), 3.4) + Math.pow(Math.abs(rB), 3.4) <= 1.0) {
            layerHit = h;
            break;
          }
        }
        if (layerHit < 0) continue;

        if (layerHit === 0) {
          // Fibrous emerald-green abrasive scouring top pad
          const fib = hash2(x, y);
          const criss = (((x + y) % 5 === 0) || ((x - y + 200) % 5 === 0)) ? -0.06 : 0.03;
          let l = 0.66 - (lx / 68) * 0.22 - (ly / 36) * 0.14 + criss + (fib - 0.5) * 0.18;
          raw[y * SW + x] = sampleRamp(green, clamp(l, 0.08, 0.99), x, y, 0.35);
        } else if (layerHit <= 12) {
          // Green scouring layer side wall
          const leftFace = lx < 0;
          const fib = (hash2(x + 9, y + 5) - 0.5) * 0.16;
          let l = (leftFace ? 0.62 : 0.28) - (layerHit / 12) * 0.18 + fib;
          if (layerHit === 12) l -= 0.14;
          raw[y * SW + x] = sampleRamp(green, clamp(l, 0.06, 0.96), x, y, 0.3);
        } else {
          // Thick plush sunny-yellow urethane foam block with air pores
          const leftFace = lx < 0;
          let l = (leftFace ? 0.74 : 0.38) - ((layerHit - 12) / 34) * 0.26;
          let inPore = false, rimHit = false;
          for (let p = 0; p < pores.length; p++) {
            const pr = pores[p];
            const d = Math.hypot(x - pr.x, y - pr.y);
            if (d < pr.r * 0.78) { inPore = true; break; }
            if (d >= pr.r * 0.78 && d < pr.r * 1.15 && y > pr.y) { rimHit = true; break; }
          }
          if (inPore) raw[y * SW + x] = poreDark;
          else if (rimHit && leftFace) raw[y * SW + x] = poreRim;
          else {
            const grit = (hash2(x * 2, y * 2) - 0.5) * 0.10;
            raw[y * SW + x] = sampleRamp(yellow, clamp(l + grit, 0.08, 0.99), x, y, 0.36);
          }
        }
      }
    }
    for (let y = 1; y < SH - 1; y++) {
      for (let x = 1; x < SW - 1; x++) {
        const i = y * SW + x;
        if (raw[i]) spongeBuf[i] = raw[i];
        else if (raw[i - 1] || raw[i + 1] || raw[i - SW] || raw[i + SW]) spongeBuf[i] = outK;
      }
    }
  }
  buildSponge();

  function addFoam(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(6, Math.floor(cy - r)); y <= Math.min(N - 7, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(6, Math.floor(cx - r)); x <= Math.min(N - 7, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          const l = 0.58 - (dx / r) * 0.24 - (dy / r) * 0.44;
          const col = sampleRamp(foam, clamp(l, 0.08, 1.0), x, y, 0.3);
          if (!tmp[y * N + x] || col > tmp[y * N + x]) tmp[y * N + x] = col;
        }
      }
    }
  }
  function put(x, y, c) {
    if (x >= 6 && y >= 6 && x < N - 6 && y < N - 6) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const sq = Math.sin(ph);
    const sx = 1 + sq * 0.046;
    const sy = 1 - sq * 0.062;
    const baseAnchorY = 143;

    fb.fill(0);
    tmp.fill(0);

    // 1. Squish-bouncing two-layer sponge block anchored on bottom line
    const x0 = Math.max(6, Math.floor(82 - (SW * 0.5) * sx));
    const x1 = Math.min(N - 7, Math.ceil(82 + (SW * 0.5) * sx));
    const y0 = Math.max(6, Math.floor(baseAnchorY - SH * sy));
    for (let y = y0; y <= baseAnchorY; y++) {
      const syi = Math.floor(SH - (baseAnchorY - y) / sy);
      if (syi < 0 || syi >= SH) continue;
      for (let x = x0; x <= x1; x++) {
        const sxi = Math.floor(SCX + (x - 82) / sx);
        if (sxi >= 0 && sxi < SW) {
          const c = spongeBuf[syi * SW + sxi];
          if (c) fb[y * N + x] = c;
        }
      }
    }

    // 2. Fluffy snowy dish-soap lather mounds bouncing on top & draping edge
    const fmDy = Math.round(-sq * 4.0);
    addFoam(68, 54 + fmDy, 17.5);
    addFoam(92, 50 + fmDy, 15.8);
    addFoam(110, 62 + fmDy, 13.5);
    addFoam(48, 66 + fmDy, 12.6);
    addFoam(82, 66 + fmDy, 14.5);
    addFoam(96, 75 + fmDy, 10.6);
    addFoam(36, 79 + fmDy, 8.2);
    addFoam(27, 94 + Math.round(-sq * 2.2), 6.8);
    for (let y = 26; y <= 116; y++) {
      for (let x = 14; x <= 136; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = foamEdge;
      }
    }

    // 3. Rising & popping iridescent mini soap bubbles
    const bubbles = [
      { bx: 44, sy: 44, r: 8.6, off: 0 },
      { bx: 119, sy: 41, r: 7.2, off: 18 }
    ];
    for (const b of bubbles) {
      const t = ((f + b.off) % PERIOD) / PERIOD;
      const x = b.bx + Math.sin(t * Math.PI * 2) * 5.8;
      const y = b.sy - t * 24;
      if (t < 0.78) {
        for (let dy = -Math.ceil(b.r) - 1; dy <= Math.ceil(b.r) + 1; dy++) {
          for (let dx = -Math.ceil(b.r) - 1; dx <= Math.ceil(b.r) + 1; dx++) {
            const d = Math.hypot(dx, dy);
            if (Math.abs(d - b.r) < 1.1) {
              put(Math.round(x + dx), Math.round(y + dy), dx < 0 && dy < 0 ? hex("#ffffff") : hex("#5ec4fa"));
            }
          }
        }
        put(Math.round(x - b.r * 0.42), Math.round(y - b.r * 0.42), hex("#ffffff"));
      } else if (t < 0.94) {
        put(Math.round(x - b.r - 2), Math.round(y), hex("#ffffff"));
        put(Math.round(x + b.r + 2), Math.round(y), hex("#a6e6ff"));
        put(Math.round(x), Math.round(y - b.r - 2), hex("#ffffff"));
        put(Math.round(x), Math.round(y + b.r + 2), hex("#b8f0ff"));
      }
    }

    // Sparkling foam glint
    const tw = f % 18;
    if (tw >= 4 && tw <= 9) {
      const r = tw <= 6 ? tw - 3 : 10 - tw;
      const gx = f < 18 ? 84 : 62, gy = (f < 18 ? 38 : 50) + fmDy;
      put(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        put(gx - k, gy, hex("#c2f0ff")); put(gx + k, gy, hex("#c2f0ff"));
        put(gx, gy - k, hex("#c2f0ff")); put(gx, gy + k, hex("#c2f0ff"));
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_sponge_yellow_hi;
},
function(){
const daily_mug_cup_red_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const redGlaze = makeRamp(["#400918", "#751326", "#a82130", "#d4383d", "#ef5f5a", "#ff9688", "#ffd4cb"], 14);
  const stoneware = makeRamp(["#8c7d78", "#baaba4", "#dfd3cc", "#f5ede8", "#ffffff"], 10);
  const coffee = makeRamp(["#26120b", "#452214", "#6b381e", "#94542e", "#bf7a48"], 10);
  const steamR = makeRamp(["#a6b4cf", "#c7d4eb", "#e1ecfa", "#f4f9ff", "#ffffff"], 8);
  const steamEdge = hex("#8e9eba");
  const outK = hex("#29121e");
  const ox = 74;

  // Pre-bake static glossy red ceramic mug body + curved ear handle + unglazed foot ring
  const mugBuf = new Uint32Array(N * N);
  const mugOcc = new Uint8Array(N * N);

  function buildMug() {
    const raw = new Uint32Array(N * N);
    // Large sculpted C-shaped ear handle on right
    for (let y = 72; y <= 122; y++) {
      const t = (y - 72) / 50;
      const arch = Math.sin(t * Math.PI);
      const xIn = ox + 32 - t * 2.5;
      const xOut = xIn + 10.5 + arch * 17.5;
      for (let x = Math.floor(xIn); x <= Math.ceil(xOut); x++) {
        if (y >= 82 && y <= 112 && x < xOut - 8.5 && x > xIn + 2.5) continue;
        const rel = (x - xIn) / Math.max(1, xOut - xIn);
        let l = 0.62 - rel * 0.34 - t * 0.24;
        if (y < 82) l += 0.26;
        if (rel > 0.58 && rel < 0.85 && y < 90) l += 0.22;
        raw[y * N + x] = sampleRamp(redGlaze, clamp(l, 0.06, 0.99), x, y, 0.28);
      }
    }
    // Plump tapered glossy ceramic mug body
    for (let y = 63; y <= 141; y++) {
      const t = (y - 63) / 78;
      const hw = 40.0 + Math.sin(t * Math.PI) * 4.4 - Math.pow(t, 1.8) * 9.2;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        if (y >= 139 && Math.abs(nx) > 0.92 - (y - 139) * 0.05) continue;
        // Exposed unglazed cream stoneware foot ring at bottom
        if (y >= 135) {
          raw[y * N + x] = sampleRamp(stoneware, clamp(0.68 - nx * 0.38 - (y - 135) * 0.06, 0.08, 0.96), x, y, 0.22);
          continue;
        }
        let l = 0.58 - nx * 0.44 - t * 0.22;
        if (y >= 126 && nx < 0.15) l += 0.08; // Subtle bottom glaze bounce
        raw[y * N + x] = sampleRamp(redGlaze, clamp(l, 0.05, 0.98), x, y, 0.34);
      }
    }
    // Cream-white ceramic inner mouth rim wall
    for (let y = 51; y <= 75; y++) {
      for (let x = ox - 41; x <= ox + 41; x++) {
        const u = (x - ox) / 40.2, v = (y - 63) / 11.6;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        if (d > 0.72) {
          raw[y * N + x] = sampleRamp(stoneware, clamp(0.84 - v * 0.32 - u * 0.14, 0.28, 1.0), x, y, 0.18);
        }
      }
    }
    for (let y = 49; y <= 143; y++) {
      for (let x = 28; x <= 140; x++) {
        const i = y * N + x;
        if (raw[i]) { mugBuf[i] = raw[i]; mugOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          mugBuf[i] = outK; mugOcc[i] = 1;
        }
      }
    }
  }
  buildMug();

  function addSteam(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(6, Math.floor(cy - r)); y <= Math.min(62, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(38, Math.floor(cx - r)); x <= Math.min(116, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          const l = 0.66 - (dy / r) * 0.35 - (dx / r) * 0.2;
          const col = sampleRamp(steamR, clamp(l, 0.16, 1.0), x, y, 0.22);
          if (!tmp[y * N + x] || col > tmp[y * N + x]) tmp[y * N + x] = col;
        }
      }
    }
  }
  function put(x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) fb[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    fb.fill(0);
    tmp.fill(0);

    // 1. Airy silky S-curving white steam ribbons tapering cleanly at tips
    const streams = [
      { bx: ox - 14, h: 42, seed: 0 },
      { bx: ox + 12, h: 46, seed: 2.1 },
      { bx: ox - 1, h: 36, seed: 4.0 }
    ];
    for (const s of streams) {
      for (let k = 0; k < s.h; k += 0.5) {
        const phase = (k / s.h - f / PERIOD + s.seed * 0.16 + 4) % 1;
        if (phase > 0.78) continue;
        const env = Math.sin((phase / 0.78) * Math.PI);
        const t = k / s.h;
        const sx = s.bx + Math.sin(t * 5.2 - ph + s.seed) * (3.6 + t * 4.5);
        const sy = 55 - k;
        const r = 1.0 + env * (t < 0.72 ? 2.4 : 1.5);
        addSteam(sx, sy, r);
      }
    }
    for (let y = 6; y <= 62; y++) {
      for (let x = 38; x <= 116; x++) {
        const i = y * N + x;
        if (tmp[i]) fb[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) fb[i] = steamEdge;
      }
    }

    // 2. Glossy red stoneware mug body
    for (let i = 0; i < N * N; i++) if (mugOcc[i]) fb[i] = mugBuf[i];

    // 3. Hot coffee/cocoa liquid surface with subtle animated heat ripples
    for (let y = 53; y <= 73; y++) {
      for (let x = ox - 36; x <= ox + 36; x++) {
        const u = (x - ox) / 34.4, v = (y - 63) / 9.8;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const ripple = Math.sin(Math.sqrt(d) * 10 - ph * 2.0) * 0.14 + Math.sin(u * 4.2 + ph) * 0.08;
        const l = 0.56 - v * 0.36 + ripple;
        fb[y * N + x] = sampleRamp(coffee, clamp(l, 0.06, 0.96), x, y, 0.25);
      }
    }
    // Delicate liquid meniscus specular arc
    for (let x = ox - 14; x <= ox - 5; x++) {
      fb[60 * N + x] = x < ox - 9 ? hex("#f0e1d8") : coffee[7];
    }

    // 4. Shimmering curved ceramic specular glaze streak on left mug wall
    const shift = Math.round(Math.sin(ph) * 1.4);
    for (let y = 78; y <= 124; y++) {
      const t = (y - 78) / 46;
      const hx = Math.round(ox - 27.5 + t * 3.8 + shift);
      put(hx, y, hex("#ffffff"));
      put(hx + 1, y, y >= 84 && y <= 116 ? hex("#fff4f2") : redGlaze[12]);
      if (y >= 88 && y <= 110) put(hx + 2, y, redGlaze[13]);
    }

    // 5. Crisp sparkle twinkle on glossy red glaze & rim
    const tw = f % 18;
    if (tw >= 3 && tw <= 10) {
      const r = tw <= 6 ? tw - 2 : 11 - tw;
      const gx = f < 18 ? ox - 24 : ox + 16;
      const gy = f < 18 ? 90 : 71;
      put(gx, gy, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        const c = k === r ? redGlaze[12] : hex("#ffffff");
        put(gx - k, gy, c); put(gx + k, gy, c);
        put(gx, gy - k, c); put(gx, gy + k, c);
      }
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_mug_cup_red_hi;
},
function(){
const daily_wall_clock_round_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function mix(c1, c2, t) {
    const k = clamp(t, 0, 1);
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function makeRamp(stops, steps) {
    const cols = stops.map(hex);
    const r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(p));
      r[i] = mix(cols[k], cols[k + 1], p - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sampleRamp(ramp, l, x, y, amt) {
    const d = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * (ramp.length - 1) + d * amt + 0.5), 0, ramp.length - 1)];
  }

  const walnut = makeRamp(["#29140c", "#472214", "#6b361e", "#91502c", "#ba7140", "#de9960", "#f2c18a"], 14);
  const brass = makeRamp(["#633d12", "#a36e1f", "#d9a53b", "#f5d36b", "#fff3b5"], 10);
  const dial = makeRamp(["#bac2d4", "#d8deeb", "#eef1f7", "#f8faff", "#ffffff"], 8);
  const handDark = hex("#1b1624");
  const handShadow = hex("#adb6cc");
  const secondRed = hex("#e6333c");
  const secondDark = hex("#941926");
  const outK = hex("#1f131c");

  const cx = 82, cy = 81, R = 61.5;

  // Pre-bake static wooden clock bezel, 3D side lip, brass ring, porcelain dial & tick marks (no numbers!)
  const clockBuf = new Uint32Array(N * N);
  const clockOcc = new Uint8Array(N * N);

  function drawLine(buf, x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const x = Math.round(px + dx), y = Math.round(py + dy);
            if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) buf[y * N + x] = c;
          }
        }
      }
    }
  }

  function buildClock() {
    const raw = new Uint32Array(N * N);
    // Subtle 3D wooden casing protrusion along bottom-right edge
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R + 6); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R + 5); x++) {
        const d = Math.hypot(x - (cx + 2.8), y - (cy + 5.2));
        if (d <= R && d >= R - 14) raw[y * N + x] = walnut[1];
      }
    }
    // Main round walnut bezel, brass inner trim ring & porcelain dial face
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const nx = dx / R, ny = dy / R;
        if (d >= R - 14.5) {
          // Concentric rich dark walnut wood grain with warm upper-left lighting
          const ang = Math.atan2(dy, dx);
          const warp = vnoise(dx * 0.08 + 1.5, dy * 0.08 - 0.8) * 3.0;
          const rings = Math.sin(d * 0.72 + warp + Math.sin(ang * 3) * 1.1) * 0.11;
          let l = 0.56 - nx * 0.34 - ny * 0.38 + rings;
          if (d > R - 3.2) l -= 0.16;
          if (d < R - 10.6 && d >= R - 12.6) l -= 0.22; // Recessed step groove
          raw[y * N + x] = sampleRamp(walnut, clamp(l, 0.05, 0.98), x, y, 0.34);
        } else if (d >= R - 17.8) {
          // Slim brushed-brass accent trim ring
          const gl = 0.62 - nx * 0.42 - ny * 0.42;
          raw[y * N + x] = sampleRamp(brass, clamp(gl, 0.10, 1.0), x, y, 0.2);
        } else {
          // Clean porcelain-white dial with soft top-inner glass rim shadow
          const rt = d / (R - 17.8);
          let dl = 0.98;
          if (rt > 0.76 && (ny < 0.08 || nx < 0.08)) dl -= (rt - 0.76) * 1.55;
          else if (rt > 0.90) dl -= (rt - 0.90) * 1.25;
          raw[y * N + x] = sampleRamp(dial, clamp(dl, 0.18, 1.0), x, y, 0.25);
        }
      }
    }
    // Minimalist hour & minute tick markers (zero text/digits!)
    for (let m = 0; m < 60; m++) {
      const a = (m / 60) * Math.PI * 2 - Math.PI / 2;
      if (m % 5 === 0) {
        const major = (m % 15 === 0);
        const r0 = major ? 28.5 : 33.5;
        const r1 = 39.8;
        drawLine(
          raw,
          cx + Math.cos(a) * r0, cy + Math.sin(a) * r0,
          cx + Math.cos(a) * r1, cy + Math.sin(a) * r1,
          major ? 2.1 : 1.05,
          major ? handDark : walnut[3]
        );
        if (m === 0) {
          // Sleek brass jewel accent atop 12 o'clock mark
          drawLine(raw, cx, cy - 39.2, cx, cy - 29.2, 0.9, brass[6]);
        }
      } else {
        const px = Math.round(cx + Math.cos(a) * 38.2);
        const py = Math.round(cy + Math.sin(a) * 38.2);
        raw[py * N + px] = walnut[4];
      }
    }

    // Cast shadows for hour & minute hands (fixed ~10:10 composition)
    const hAng = -Math.PI * 0.84;
    const mAng = -Math.PI * 0.17;
    drawLine(raw, cx + 2.5, cy + 2.5, cx + 2.5 + Math.cos(hAng) * 23, cy + 2.5 + Math.sin(hAng) * 23, 2.2, handShadow);
    drawLine(raw, cx + 2.5, cy + 2.5, cx + 2.5 + Math.cos(mAng) * 32.5, cy + 2.5 + Math.sin(mAng) * 32.5, 1.65, handShadow);

    // Sculpted matte-black hour & minute hands
    drawLine(raw, cx, cy, cx + Math.cos(hAng) * 23, cy + Math.sin(hAng) * 23, 2.3, handDark);
    drawLine(raw, cx, cy, cx + Math.cos(mAng) * 32.5, cy + Math.sin(mAng) * 32.5, 1.75, handDark);

    for (let y = 16; y <= 151; y++) {
      for (let x = 18; x <= 151; x++) {
        const i = y * N + x;
        if (raw[i]) { clockBuf[i] = raw[i]; clockOcc[i] = 1; }
        else if (raw[i - 1] || raw[i + 1] || raw[i - N] || raw[i + N]) {
          clockBuf[i] = outK; clockOcc[i] = 1;
        }
      }
    }
  }
  buildClock();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    fb.fill(0);
    for (let i = 0; i < N * N; i++) if (clockOcc[i]) fb[i] = clockBuf[i];

    // Rhythmic tick-tock red second hand (12 steps per 36-frame loop with tiny spring overshoot!)
    const step = Math.floor(f / 3);
    const sub = f % 3;
    const bounce = sub === 0 ? 0.085 : sub === 1 ? -0.02 : 0;
    const sAng = (step / 12) * Math.PI * 2 - Math.PI / 2 + bounce;

    // Second-hand soft cast shadow
    drawLine(fb, cx + 2, cy + 2, cx + 2 + Math.cos(sAng) * 35.5, cy + 2 + Math.sin(sAng) * 35.5, 0.85, hex("#c8d0e0"));
    // Crimson second hand + rear counterweight loop tail
    drawLine(fb, cx - Math.cos(sAng) * 11, cy - Math.sin(sAng) * 11, cx + Math.cos(sAng) * 36.2, cy + Math.sin(sAng) * 36.2, 0.95, secondRed);
    const twX = Math.round(cx - Math.cos(sAng) * 10);
    const twY = Math.round(cy - Math.sin(sAng) * 10);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) fb[(twY + dy) * N + (twX + dx)] = secondDark;
      }
    }

    // Center brass rivet cap pinning all three hands
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.5) {
          fb[(cy + dy) * N + (cx + dx)] = d > 3.1 ? handDark : sampleRamp(brass, clamp(0.84 - dx * 0.14 - dy * 0.14, 0.2, 1.0), cx + dx, cy + dy, 0.12);
        }
      }
    }

    // Subtle moving diagonal glass reflection shimmer over clock dial
    const sweep = Math.floor(f / 3) * 3;
    for (let k = 0; k < 28; k++) {
      const gx = 50 + k, gy = 74 - k;
      if (Math.hypot(gx - cx, gy - cy) < 40 && ((k + sweep) % 6 < 4)) {
        fb[gy * N + gx] = mix(fb[gy * N + gx], hex("#ffffff"), 0.58);
      }
    }
    // Crisp brass glint twinkling near 12 o'clock bezel
    if (f % 12 === 1 || f % 12 === 2) {
      const gx = cx, gy = cy - 49;
      fb[gy * N + gx] = hex("#ffffff");
      fb[gy * N + gx - 2] = hex("#fff4b8"); fb[gy * N + gx + 2] = hex("#fff4b8");
      fb[(gy - 2) * N + gx] = hex("#fff4b8"); fb[(gy + 2) * N + gx] = hex("#fff4b8");
      fb[gy * N + gx - 1] = hex("#ffffff"); fb[gy * N + gx + 1] = hex("#ffffff");
      fb[(gy - 1) * N + gx] = hex("#ffffff"); fb[(gy + 1) * N + gx] = hex("#ffffff");
    }

    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_wall_clock_round_hi;
}
]);
