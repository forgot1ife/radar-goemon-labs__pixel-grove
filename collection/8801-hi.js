window.pixelBatch("8801-hi",[
function(){
const food_salmon_onigiri_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.06) {
    const idx = Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length);
    return ramp[idx];
  }

  const R_RICE = makeRamp(["#8e827b", "#b2a79c", "#cec5b9", "#e4ddd1", "#f4efe5", "#fffcf5"]);
  const R_NORI = makeRamp(["#0f1916", "#162620", "#1f352c", "#2d493b", "#3f624e", "#588068", "#7ba486"]);
  const R_SALM = makeRamp(["#631a1b", "#962a24", "#c74432", "#e66748", "#f78c68", "#ffb38f", "#ffd8bd", "#fff2e4"]);
  const C_SHAD_D = hex("#42364d");
  const C_SHAD_M = hex("#655773");
  const C_RICE_OL_T = hex("#7f7069");
  const C_RICE_OL_B = hex("#4a3a43");
  const C_NORI_OL_T = hex("#2a3f34");
  const C_NORI_OL_B = hex("#0d1314");
  const C_SALM_OL_T = hex("#752b22");
  const C_SALM_OL_B = hex("#421417");
  const C_GROOVE = hex("#6e615a");

  const base = new Uint32Array(N * N);
  const riceMask = new Uint8Array(N * N);
  const noriMask = new Uint8Array(N * N);
  const salmMask = new Uint8Array(N * N);
  const riceBuf = new Uint32Array(N * N);
  const noriBuf = new Uint32Array(N * N);
  const salmBuf = new Uint32Array(N * N);

  function put(buf, x, y, c) {
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c;
  }

  // Soft layered contact shadow
  for (let y = 135; y <= 151; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - 82) / 56, v = (y - 143) / 7.2;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.45) put(base, x, y, C_SHAD_D);
        else if (d < 0.85 || dither(x, y) < 0) put(base, x, y, C_SHAD_M);
      }
    }
  }

  // Plump rounded-triangle onigiri silhouette
  function inRice(x, y) {
    const t = (y - 44) / 98;
    if (t < 0 || t > 1) return false;
    const baseW = 14 + 49 * Math.pow(Math.min(1, t * 1.1), 0.72);
    const sideBulge = Math.sin(t * Math.PI) * 5.2;
    const botRound = t > 0.80 ? (t - 0.80) / 0.20 : 0;
    let hw = (baseW + sideBulge) * (1 - 0.24 * botRound * botRound);
    if (y < 58) {
      const k = (58 - y) / 14;
      hw *= Math.sqrt(Math.max(0, 1 - k * k * 0.48));
    }
    const bottomArch = Math.cos(((x - 82) / 62) * 1.2) * 2.2;
    if (y > 140 + bottomArch) return false;
    return Math.abs(x - 82) <= hw;
  }

  // Shade base plump rice cushion with soft volume
  for (let y = 42; y <= 144; y++) {
    for (let x = 18; x <= 146; x++) {
      if (!inRice(x, y)) continue;
      const i = y * N + x;
      riceMask[i] = 1;
      const nx = (x - 76) / 58;
      const ny = (y - 78) / 54;
      const nz = Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, nx * nx * 0.7 + ny * ny * 0.6)));
      let l = 0.44 + 0.46 * (-0.36 * nx - 0.34 * ny + 0.72 * nz);
      l += (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
      if (y > 125) l -= (y - 125) * 0.012;
      if (x > 110) l -= (x - 110) * 0.008;
      // Soft concave dip shadow where salmon sits
      const su = (x - 82) / 28, sv = (y - 62) / 14;
      const sd = su * su + sv * sv;
      if (sd < 1.2) l -= (1.2 - sd) * 0.24;
      riceBuf[i] = pick(R_RICE, l, x, y, 0.09);
    }
  }

  // Sculpt dense individual pearly rice grains hugging the surface contour
  const grains = [];
  for (let row = 0; row < 24; row++) {
    const gy = 48 + row * 4.1;
    for (let col = 0; col < 28; col++) {
      const gx = 24 + col * 4.5 + (row & 1) * 2.2;
      const jx = gx + (hash(col, row) - 0.5) * 2.0;
      const jy = gy + (hash(row, col + 17) - 0.5) * 1.8;
      const ix = Math.round(jx), iy = Math.round(jy);
      if (ix < 20 || ix > 144 || iy < 44 || iy > 142) continue;
      if (!riceMask[iy * N + ix]) continue;
      const ang = ((jx - 82) * 0.018) + (hash(col + 31, row + 5) - 0.5) * 1.5;
      grains.push([jx, jy, ang]);
    }
  }
  for (const [gx, gy, ang] of grains) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx0 = (gx - 76) / 58, ny0 = (gy - 78) / 54;
    const baseL = 0.52 - 0.28 * nx0 - 0.24 * ny0 + (hash(Math.round(gx), Math.round(gy)) - 0.5) * 0.09;
    if (gy > 125 && baseL > 0.5) continue;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const px = Math.round(gx + dx), py = Math.round(gy + dy);
        if (!riceMask[py * N + px]) continue;
        const u = (dx * ca + dy * sa) / 2.9;
        const v = (dy * ca - dx * sa) / 1.85;
        const d = u * u + v * v;
        if (d > 1.05) continue;
        if (d > 0.72) {
          // Subtle shaded crevice only on lower-right side of each grain
          if (dy >= 0 || dx > 0) {
            riceBuf[py * N + px] = pick(R_RICE, baseL - 0.22, px, py, 0.04);
          }
        } else {
          let gl = baseL + 0.14 - 0.16 * u - 0.20 * v;
          if (u < -0.15 && v < -0.15 && gl > 0.62) gl += 0.16;
          riceBuf[py * N + px] = pick(R_RICE, gl, px, py, 0.04);
        }
      }
    }
  }

  // Re-apply subtle salmon recess shadow over grains
  for (let y = 50; y <= 78; y++) {
    for (let x = 52; x <= 112; x++) {
      const i = y * N + x;
      if (!riceMask[i]) continue;
      const su = (x - 82) / 26, sv = (y - 63) / 11;
      const sd = su * su + sv * sv;
      if (sd < 1.0 && sd > 0.55) {
        riceBuf[i] = pick(R_RICE, 0.22 + (sd - 0.55) * 0.6, x, y, 0.06);
      } else if (sd <= 0.55) {
        riceBuf[i] = C_GROOVE;
      }
    }
  }

  // Stamp rice with selective hue-shifted outline
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (riceMask[i]) { base[i] = riceBuf[i]; continue; }
      if (riceMask[i - 1] || riceMask[i + 1] || riceMask[i - N] || riceMask[i + N]) {
        base[i] = y > 120 || x > 118 ? C_RICE_OL_B : C_RICE_OL_T;
      }
    }
  }

  // Roasted dark emerald-charcoal nori wrapper with pressed fiber texture & crisp rounded rice corners exposed
  const noriAnimCoords = [];
  for (let y = 84; y <= 143; y++) {
    const t = (y - 84) / 59;
    const arch = Math.pow(Math.max(0, 1 - Math.abs(t)), 2);
    for (let x = 22; x <= 142; x++) {
      if (!riceMask[y * N + x] && y < 141) continue;
      const dx = Math.abs(x - 82);
      // Curved upper lip of wrapped nori strip
      const lipY = 85 + Math.round(Math.pow(dx / 40, 2) * 5.2);
      if (y < lipY) continue;
      // Leave crisp white rice triangles peeking out along left/right flanks & bottom rounded tips
      const maxHW = 35 + Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.65) * 14 - Math.max(0, t - 0.65) * 12;
      if (dx > maxHW + Math.round(Math.sin(y * 0.25) * 0.8)) continue;
      if (y > 141) continue;

      const i = y * N + x;
      noriMask[i] = 1;
      const nx = (x - 76) / 48;
      const ny = (y - 112) / 34;
      let l = 0.44 - 0.28 * nx - 0.16 * ny;
      // Pressed roasted seaweed horizontal/diagonal micro-fibers
      const f1 = noise(x * 0.45, y * 0.16);
      const f2 = noise(x * 0.18 + 9, y * 0.55 - 3);
      const weave = ((x + y * 2) % 9 === 0 ? -0.06 : 0) + ((x * 2 - y) % 13 === 0 ? 0.05 : 0);
      l += (f1 - 0.5) * 0.20 + (f2 - 0.5) * 0.14 + weave;
      // Mottled toasted olive-green highlights & dark charred pinholes
      const speck = hash(x, y);
      if (speck > 0.96) l += 0.26;
      else if (speck < 0.04) l -= 0.22;
      // Crisp lit folded top lip
      if (y === lipY || y === lipY + 1) l += 0.26;
      if (y === lipY + 2) l += 0.08;
      // Bottom tucked fold shadow
      if (y > 136) l -= (y - 136) * 0.055;
      if (dx > maxHW - 3) l -= 0.10;
      noriBuf[i] = pick(R_NORI, l, x, y, 0.07);
      noriAnimCoords.push(x, y, noriBuf[i]);
    }
  }

  // Stamp nori with crisp folded edge shadow on rice & selective dark border
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (noriMask[i]) { base[i] = noriBuf[i]; continue; }
      const hitTop = noriMask[i + N];
      const hitSide = noriMask[i - 1] || noriMask[i + 1];
      const hitBot = noriMask[i - N];
      if (hitTop || hitSide || hitBot) {
        if (riceMask[i]) {
          // Thin warm crease shadow where nori hugs white rice
          base[i] = hitBot ? C_NORI_OL_B : hex("#333333");
          if (hitTop) base[i] = hex("#615c58");
          else if (hitSide) base[i] = hex("#26332c");
        } else {
          base[i] = y > 130 ? C_NORI_OL_B : C_NORI_OL_T;
        }
      }
    }
  }

  // Generous mound of flaky grilled salmon perched on the peak
  const flakeCenters = [
    [66, 54, 14, 9, -0.35],
    [82, 46, 17, 11, -0.08],
    [98, 53, 15, 9, 0.35],
    [76, 59, 14, 8, -0.18],
    [90, 58, 14, 8, 0.22],
    [62, 62, 8, 6, -0.55],
    [103, 62, 8, 6, 0.50],
    [82, 62, 11, 7, 0.05]
  ];
  // Outer scalloped salmon blob mask
  for (let y = 32; y <= 74; y++) {
    for (let x = 50; x <= 116; x++) {
      let best = -1, bestVal = -999;
      for (let k = 0; k < flakeCenters.length; k++) {
        const [cx, cy, rx, ry, a] = flakeCenters[k];
        const ca = Math.cos(a), sa = Math.sin(a);
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        const wob = (noise(x * 0.25 + k * 5, y * 0.25) - 0.5) * 0.22;
        const s = 1 - (u * u + v * v) + wob;
        if (s > bestVal) { bestVal = s; best = k; }
      }
      if (bestVal > 0) {
        const i = y * N + x;
        salmMask[i] = 1;
        const [cx, cy, rx, ry, a] = flakeCenters[best];
        const ca = Math.cos(a), sa = Math.sin(a);
        const u = ((x - cx) * ca + (y - cy) * sa) / rx;
        const v = ((y - cy) * ca - (x - cx) * sa) / ry;
        // Diagonal salmon muscle striations & white fat marbling
        const rot = x * 0.72 + y * 0.92 + noise(x * 0.16, y * 0.16) * 4.5;
        const stripe = Math.sin(rot * 1.15);
        const fatLine = stripe > 0.78;
        let l = 0.56 - 0.26 * u - 0.30 * v + stripe * 0.11;
        if (fatLine) l += 0.22;
        // Subtle crispy caramelized sear on edges
        if (bestVal < 0.16 && (y > 58 || x > 98 || x < 63)) l -= 0.28;
        // Tiny dark grill char speckles
        if (hash(x * 3, y * 3) > 0.975 && bestVal < 0.28) l -= 0.42;
        // Separation crease between flaky overlapping chunks
        if (y > 54 && Math.abs(Math.sin((x + y * 0.4) * 0.28)) < 0.12) l -= 0.16;
        salmBuf[i] = pick(R_SALM, l, x, y, 0.08);
      }
    }
  }

  // Hand-placed loose glistening salmon crumbs hugging front rice slope
  const crumbs = [[60, 68], [67, 70], [74, 71], [86, 72], [96, 69], [105, 67]];
  for (const [cx, cy] of crumbs) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx * 0.5 + dy * dy <= 2.1) {
        const i = (cy + dy) * N + (cx + dx);
        salmMask[i] = 1;
        salmBuf[i] = pick(R_SALM, dy < 0 ? 0.68 : 0.34, cx + dx, cy + dy, 0.05);
      }
    }
  }

  // Stamp salmon with warm dark sienna-burgundy selective outline
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (salmMask[i]) { base[i] = salmBuf[i]; continue; }
      if (salmMask[i - 1] || salmMask[i + 1] || salmMask[i - N] || salmMask[i + N]) {
        base[i] = y > 60 || x > 102 ? C_SALM_OL_B : C_SALM_OL_T;
      }
    }
  }

  // Dynamic glossy sheen & billowing opaque steam helpers
  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e4e7f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_SHEEN_A = hex("#58866c");
  const C_SHEEN_B = hex("#9ad1aa");
  const C_SHEEN_C = hex("#d8f5df");
  const C_GLINT_W = hex("#ffffff");
  const C_GLINT_Y = hex("#ffe899");
  const mist = new Uint8Array(N * N);

  function addSteamPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.2 + life * 2.2);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.1) * (k > h - 8 ? 0.68 : 1);
      addSteamPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) {
          out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        } else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) {
          out[i] = C_STEAM_EDGE;
        }
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GLINT_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GLINT_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
    if (r >= 3) {
      out[(cy - 1) * N + cx - 1] = C_GLINT_W;
      out[(cy - 1) * N + cx + 1] = col;
      out[(cy + 1) * N + cx - 1] = col;
      out[(cy + 1) * N + cx + 1] = col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Subtle sweeping oil gloss across roasted nori sheet
    const sweep = (f % 48) * 3.1 - 36;
    for (let k = 0; k < noriAnimCoords.length; k += 3) {
      const x = noriAnimCoords[k], y = noriAnimCoords[k + 1];
      const d = (x - 42) + (y - 90) * 0.65 - sweep;
      if (d >= 0 && d < 3.0) out[y * N + x] = C_SHEEN_C;
      else if (d >= 3.0 && d < 7.0) out[y * N + x] = C_SHEEN_B;
      else if (d >= 7.0 && d < 11.5) out[y * N + x] = C_SHEEN_A;
    }

    // Billowing warm steam curls staying inside margins
    mist.fill(0);
    drawSteam(52, 46, 30, f, 0);
    drawSteam(82, 33, 21, f, 2.2);
    drawSteam(111, 47, 29, f, 4.1);
    flushMist();

    // Warm salmon & nori glints
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) star(74, 44, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GLINT_Y);
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 10) star(98, 108, [0, 1, 2, 3, 3, 2, 2, 1, 0, 0][t2], C_SHEEN_C);
    const t3 = (f - 18 + 48) % 48;
    if (t3 < 8) star(96, 52, [0, 1, 2, 2, 1, 1, 0, 0][t3], C_GLINT_Y);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_salmon_onigiri_hi;
},
function(){
const food_tuna_mayo_onigiri_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.06) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_RICE = makeRamp(["#8b8078", "#afa59a", "#cdc4b8", "#e5dfd3", "#f6f2e9", "#fffdf7"]);
  const R_NORI = makeRamp(["#0c1017", "#141b25", "#1e2934", "#2e3d4c", "#425769", "#5c758a", "#839fb3"]);
  const R_MAYO = makeRamp(["#b09f88", "#cfc1a8", "#e6dac2", "#f6eedc", "#fcf8ec", "#ffffff"]);
  const R_TUNA = makeRamp(["#6e4335", "#945f4b", "#b87e66", "#d6a084", "#ecc1a6", "#f8dec8"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#645773");
  const C_RICE_OL_T = hex("#7a6d65");
  const C_RICE_OL_B = hex("#453740");
  const C_NORI_OL_T = hex("#26303d");
  const C_NORI_OL_B = hex("#0b0c14");
  const C_MAYO_OL_T = hex("#8a7664");
  const C_MAYO_OL_B = hex("#4f3b35");
  const C_PEPPER = hex("#2f2422");
  const C_NEGI_D = hex("#2e692c");
  const C_NEGI_L = hex("#78c95d");

  const base = new Uint32Array(N * N);
  const riceMask = new Uint8Array(N * N);
  const noriMask = new Uint8Array(N * N);
  const riceBuf = new Uint32Array(N * N);
  const noriBuf = new Uint32Array(N * N);

  function put(buf, x, y, c) {
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c;
  }

  // Contact shadow
  for (let y = 135; y <= 151; y++) {
    for (let x = 18; x <= 146; x++) {
      const u = (x - 82) / 60, v = (y - 143) / 7.2;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.48) put(base, x, y, C_SHAD_D);
        else if (d < 0.86 || dither(x, y) < 0) put(base, x, y, C_SHAD_M);
      }
    }
  }

  // Slightly wider convenience-store style rounded triangular onigiri
  function inBody(x, y) {
    const t = (y - 46) / 96;
    if (t < 0 || t > 1) return false;
    const baseW = 16 + 52 * Math.pow(Math.min(1, t * 1.12), 0.7);
    const bulge = Math.sin(t * Math.PI) * 5.0;
    const botTrim = t > 0.82 ? (t - 0.82) / 0.18 : 0;
    let hw = (baseW + bulge) * (1 - 0.25 * botTrim * botTrim);
    if (y < 60) {
      const k = (60 - y) / 14;
      hw *= Math.sqrt(Math.max(0, 1 - k * k * 0.45));
    }
    const arch = Math.cos(((x - 82) / 64) * 1.15) * 2.0;
    if (y > 140 + arch) return false;
    return Math.abs(x - 82) <= hw;
  }

  for (let y = 44; y <= 144; y++) {
    for (let x = 14; x <= 150; x++) {
      if (!inBody(x, y)) continue;
      const i = y * N + x;
      riceMask[i] = 1;
      const nx = (x - 76) / 62, ny = (y - 80) / 52;
      const nz = Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, nx * nx * 0.65 + ny * ny * 0.55)));
      let l = 0.46 + 0.45 * (-0.34 * nx - 0.32 * ny + 0.72 * nz);
      l += (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
      if (y > 125) l -= (y - 125) * 0.012;
      riceBuf[i] = pick(R_RICE, l, x, y, 0.08);
    }
  }

  // Sculpt individual pearly rice grains on exposed shoulders and bottom tips
  for (let row = 0; row < 24; row++) {
    const gy = 48 + row * 4.0;
    for (let col = 0; col < 30; col++) {
      const gx = 20 + col * 4.4 + (row & 1) * 2.1;
      const jx = gx + (hash(col + 13, row) - 0.5) * 1.9;
      const jy = gy + (hash(row, col + 29) - 0.5) * 1.7;
      const ix = Math.round(jx), iy = Math.round(jy);
      if (ix < 16 || ix > 148 || iy < 45 || iy > 142 || !riceMask[iy * N + ix]) continue;
      const ang = ((jx - 82) * 0.016) + (hash(col + 7, row + 11) - 0.5) * 1.4;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const baseL = 0.54 - 0.28 * ((jx - 76) / 62) - 0.22 * ((jy - 80) / 52);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const px = Math.round(jx + dx), py = Math.round(jy + dy);
          if (!riceMask[py * N + px]) continue;
          const u = (dx * ca + dy * sa) / 2.8, v = (dy * ca - dx * sa) / 1.8;
          const d = u * u + v * v;
          if (d > 1.04) continue;
          if (d > 0.72) {
            if (dy >= 0 || dx > 0) riceBuf[py * N + px] = pick(R_RICE, baseL - 0.21, px, py, 0.04);
          } else {
            let gl = baseL + 0.14 - 0.15 * u - 0.2 * v;
            if (u < -0.15 && v < -0.15 && gl > 0.62) gl += 0.15;
            riceBuf[py * N + px] = pick(R_RICE, gl, px, py, 0.04);
          }
        }
      }
    }
  }

  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (riceMask[i]) { base[i] = riceBuf[i]; continue; }
      if (riceMask[i - 1] || riceMask[i + 1] || riceMask[i - N] || riceMask[i + N]) {
        base[i] = y > 122 || x > 122 ? C_RICE_OL_B : C_RICE_OL_T;
      }
    }
  }

  // Glossy black-slate nori wrapper with V-pocket opening framing the tuna mayo
  const noriCoords = [];
  for (let y = 66; y <= 141; y++) {
    for (let x = 16; x <= 148; x++) {
      if (!riceMask[y * N + x]) continue;
      const dx = Math.abs(x - 82);
      // Exposed white shoulders at top left/right
      if (y < 90 && dx > 34 + (y - 66) * 0.85) continue;
      // Curved V-opening pocket for tuna mayo
      if (y < 88 && dx < 28 - (y - 66) * 0.42) continue;
      // Tiny white rounded corners peeking out bottom left/right
      if (y > 120 && dx > 52 - (y - 120) * 0.52) continue;

      const i = y * N + x;
      noriMask[i] = 1;
      const nx = (x - 75) / 55, ny = (y - 104) / 38;
      let l = 0.42 - 0.28 * nx - 0.14 * ny;
      const f1 = noise(x * 0.48, y * 0.14);
      const f2 = noise(x * 0.16 + 4, y * 0.52);
      const weave = ((x + y * 2) % 8 === 0 ? -0.06 : 0);
      l += (f1 - 0.5) * 0.19 + (f2 - 0.5) * 0.13 + weave;
      const sp = hash(x, y);
      if (sp > 0.965) l += 0.24;
      else if (sp < 0.04) l -= 0.2;
      // Folded glossy horizontal ridges near bottom seam
      if (y === 134 || y === 135) l += 0.18;
      if (y > 136) l -= 0.24;
      if (y < 90 && dx < 31 - (y - 66) * 0.4) l += 0.22;
      noriBuf[i] = pick(R_NORI, l, x, y, 0.06);
      noriCoords.push(x, y);
    }
  }

  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (noriMask[i]) { base[i] = noriBuf[i]; continue; }
      if (noriMask[i - 1] || noriMask[i + 1] || noriMask[i - N] || noriMask[i + N]) {
        base[i] = riceMask[i] ? (noriMask[i - N] ? C_NORI_OL_B : hex("#333842")) : (y > 125 ? C_NORI_OL_B : C_NORI_OL_T);
      }
    }
  }

  // Shaded recessed pocket rim right under the mayo dollop
  for (let y = 62; y <= 84; y++) {
    for (let x = 48; x <= 116; x++) {
      const u = (x - 82) / 31, v = (y - 73) / 10;
      if (u * u + v * v <= 1 && riceMask[y * N + x]) {
        base[y * N + x] = v < 0 ? hex("#c8bfb0") : hex("#9c9082");
      }
    }
  }

  // Pre-render 5 gentle jiggle states for the creamy tuna-mayo swirl mound
  function buildMayoState(dy, sq) {
    const mask = new Uint8Array(N * N);
    const buf = new Uint32Array(N * N);
    const cy = 60 + dy;
    const blobs = [
      [82, cy + 7, 30 + sq * 1.4, 14 - sq * 0.7],
      [79, cy - 1, 24 + sq * 0.9, 14 - sq * 0.6],
      [85, cy - 6, 17, 11],
      [79, cy - 13, 10.5, 7.5],
      [82, cy - 18, 5.2, 4.0]
    ];
    for (let y = 30; y <= 88; y++) {
      for (let x = 44; x <= 120; x++) {
        let best = -999;
        for (let k = 0; k < blobs.length; k++) {
          const [bx, by, rx, ry] = blobs[k];
          const u = (x - bx) / rx, v = (y - by) / ry;
          const wob = (noise(x * 0.19 + k * 3, y * 0.19) - 0.5) * 0.14;
          const s = 1 - (u * u + v * v) + wob;
          if (s > best) best = s;
        }
        if (best > 0) {
          const i = y * N + x;
          mask[i] = 1;
          const u = (x - 77) / 31, v = (y - (cy - 2)) / 22;
          const z = Math.sqrt(Math.max(0.1, 1 - Math.min(0.9, u * u * 0.6 + v * v * 0.6)));
          // Creamy swirl fold line
          const fold = Math.sin((y - cy) * 0.42 + (x - 82) * 0.14 + Math.sin(x * 0.12) * 1.2);
          let l = 0.44 + 0.50 * (-0.36 * u - 0.40 * v + 0.70 * z) + fold * 0.08;
          if (fold < -0.78 && v > -0.3) l -= 0.16;
          if (v > 0.65) l -= 0.22;
          buf[i] = pick(R_MAYO, l, x, y, 0.05);
        }
      }
    }

    // Shredded rosy-tan tuna morsels embedded in creamy mayo
    const chunks = [
      [66, cy + 8, 7.5, 4.4, -0.3], [96, cy + 9, 8.2, 4.6, 0.25],
      [75, cy - 2, 6.8, 3.8, 0.4], [91, cy - 5, 6.2, 3.8, -0.35],
      [81, cy + 12, 6.0, 3.4, 0.1], [103, cy + 2, 5.2, 3.3, -0.2],
      [62, cy + 1, 5.0, 3.2, 0.3], [84, cy - 11, 4.5, 2.8, -0.15]
    ];
    for (const [cx, ccy, rx, ry, a] of chunks) {
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let y = Math.floor(ccy - 7); y <= Math.ceil(ccy + 7); y++) {
        for (let x = Math.floor(cx - 10); x <= Math.ceil(cx + 10); x++) {
          const i = y * N + x;
          if (!mask[i]) continue;
          const dx = x - cx, dy = y - ccy;
          const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
          const wob = (noise(x * 0.38, y * 0.38) - 0.5) * 0.28;
          const d = u * u + v * v + wob;
          if (d <= 0.92) {
            const fiber = Math.sin((dx * ca + dy * sa) * 1.4) * 0.13;
            const tl = 0.52 - 0.28 * u - 0.26 * v + fiber;
            buf[i] = pick(R_TUNA, tl, x, y, 0.05);
          } else if (d <= 1.15 && v > 0.2) {
            buf[i] = pick(R_MAYO, 0.36, x, y, 0.03);
          }
        }
      }
    }

    // Cracked black pepper & vivid green scallion micro-flecks
    const peppers = [[72, cy + 5], [86, cy + 3], [69, cy - 3], [92, cy + 6], [79, cy - 9], [99, cy + 5]];
    for (const [px, py] of peppers) {
      if (mask[py * N + px]) buf[py * N + px] = C_PEPPER;
      if (mask[py * N + px + 1]) buf[py * N + px + 1] = C_PEPPER;
    }
    const negis = [[80, cy - 11], [86, cy - 1], [67, cy + 4], [95, cy + 3], [76, cy + 10]];
    for (const [nx0, ny0] of negis) {
      for (const [dx, dy, c] of [[0, 0, C_NEGI_D], [1, 0, C_NEGI_L], [0, -1, C_NEGI_L], [1, -1, C_NEGI_D], [2, 0, C_NEGI_D]]) {
        const i = (ny0 + dy) * N + (nx0 + dx);
        if (mask[i]) buf[i] = c;
      }
    }

    // Glossy creamy specular ribbon on upper-left crest
    const glints = [[74, cy - 13, 3, 2], [65, cy - 2, 4, 2], [79, cy - 18, 2, 1], [59, cy + 6, 3, 2]];
    for (const [gx, gy, rx, ry] of glints) {
      for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
        if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1) {
          const i = (gy + dy) * N + (gx + dx);
          if (mask[i]) buf[i] = hex("#ffffff");
        }
      }
    }

    // Collect sparse outline + pixel list for ultra-fast stamping
    const pixIdx = [], pixCol = [], olIdx = [], olCol = [];
    for (let y = 30; y <= 88; y++) {
      for (let x = 42; x <= 122; x++) {
        const i = y * N + x;
        if (mask[i]) { pixIdx.push(i); pixCol.push(buf[i]); continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          olIdx.push(i);
          olCol.push(y > cy + 6 ? C_MAYO_OL_B : C_MAYO_OL_T);
        }
      }
    }
    return {
      pi: Int32Array.from(pixIdx),
      pc: Uint32Array.from(pixCol),
      oi: Int32Array.from(olIdx),
      oc: Uint32Array.from(olCol)
    };
  }

  const mayoStates = [
    buildMayoState(-2, -1.0),
    buildMayoState(-1, -0.5),
    buildMayoState(0, 0),
    buildMayoState(1, 0.7),
    buildMayoState(2, 1.2)
  ];

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_SHEEN_A = hex("#587085");
  const C_SHEEN_B = hex("#8ca9bf");
  const C_SHEEN_C = hex("#cfe4f2");
  const C_GLINT_W = hex("#ffffff");
  const C_GLINT_Y = hex("#ffeca3");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.18 - f * Math.PI / 24 + phase) * (4.0 + life * 2.1);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GLINT_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GLINT_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Sweeping gloss across dark nori
    const sw = (f % 48) * 3.4 - 40;
    for (let k = 0; k < noriCoords.length; k += 2) {
      const x = noriCoords[k], y = noriCoords[k + 1];
      const d = (x - 32) * 0.85 + (y - 74) * 0.72 - sw;
      if (d >= 0 && d < 3.0) out[y * N + x] = C_SHEEN_C;
      else if (d >= 3.0 && d < 6.8) out[y * N + x] = C_SHEEN_B;
      else if (d >= 6.8 && d < 11.0) out[y * N + x] = C_SHEEN_A;
    }

    // Creamy tuna-mayo gentle bouncy jiggle
    const w = Math.sin(f * Math.PI / 12);
    const sIdx = clamp(Math.round((w + 1) * 2), 0, 4);
    const ms = mayoStates[sIdx];
    for (let k = 0; k < ms.oi.length; k++) out[ms.oi[k]] = ms.oc[k];
    for (let k = 0; k < ms.pi.length; k++) out[ms.pi[k]] = ms.pc[k];

    // Billowing warm steam curls
    mist.fill(0);
    drawSteam(44, 58, 34, f, 0.3);
    drawSteam(120, 60, 33, f, 3.0);
    flushMist();

    const t1 = (f - 10 + 48) % 48;
    if (t1 < 10) star(67, 47 + Math.round(w), [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GLINT_Y);
    const t2 = (f - 32 + 48) % 48;
    if (t2 < 9) star(106, 112, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_SHEEN_C);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tuna_mayo_onigiri_hi;
},
function(){
const food_fried_karaage_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.06) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_PLATE = makeRamp(["#6e7f99", "#94a6be", "#b8c7d8", "#d7e1ec", "#eef3f8", "#ffffff"]);
  const R_COBALT = makeRamp(["#1a315e", "#2b4d8a", "#476fb0"]);
  const R_CAB = makeRamp(["#1b4520", "#2f6b2e", "#529b3e", "#82c456", "#b9e682", "#e2f7be"]);
  const R_FRY = makeRamp(["#3e1909", "#692e10", "#964917", "#c46c1d", "#e6962a", "#f7bd44", "#ffe178", "#fff4c0"]);
  const R_RIND = makeRamp(["#9e680c", "#cf9114", "#f0bb22", "#ffd94a", "#fff294"]);
  const R_PULP = makeRamp(["#d6a11c", "#f0c832", "#ffdf5c", "#fff099", "#fff9d4"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");
  const C_PL_OL_T = hex("#6d7d96");
  const C_PL_OL_B = hex("#30384f");
  const C_CAB_OL = hex("#16361c");
  const C_FRY_OL_T = hex("#59280e");
  const C_FRY_OL_B = hex("#2e1108");
  const C_LEM_OL = hex("#5e390e");
  const C_PITH = hex("#fff9e6");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit, castOnBase) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        } else if (castOnBase && base[i] && (mask[i - N * 2 - 1] || mask[i - N * 2])) {
          const c = base[i];
          base[i] = pack((c & 255) * 0.72 | 0, ((c >> 8) & 255) * 0.72 | 0, ((c >> 16) & 255) * 0.76 | 0);
        }
      }
    }
  }

  // Ground contact shadow
  for (let y = 132; y <= 150; y++) {
    for (let x = 18; x <= 146; x++) {
      const u = (x - 82) / 60, v = (y - 141) / 7.8;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.5) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Japanese porcelain oval dish with cobalt-indigo painted dash rim
  const pMask = new Uint8Array(N * N);
  const pBuf = new Uint32Array(N * N);
  for (let y = 78; y <= 143; y++) {
    for (let x = 15; x <= 149; x++) {
      const uO = (x - 82) / 65, vO = (y - 112) / 29;
      const uI = (x - 82) / 65, vI = (y - 107) / 27;
      const dO = uO * uO + vO * vO;
      const dI = uI * uI + vI * vI;
      if (dO <= 1 || dI <= 1) {
        const i = y * N + x;
        pMask[i] = 1;
        if (dI <= 1) {
          if (dI > 0.82) {
            const ang = Math.atan2(vI, uI);
            const dash = Math.sin(ang * 24) > 0.25 && dI > 0.85 && dI < 0.96;
            const dot = Math.sin(ang * 24 + Math.PI) > 0.88 && dI > 0.88 && dI < 0.94;
            if (dash || dot) {
              pBuf[i] = pick(R_COBALT, 0.55 - 0.25 * uI - 0.2 * vI, x, y, 0.03);
            } else {
              pBuf[i] = pick(R_PLATE, 0.80 - 0.16 * uI - 0.18 * vI, x, y, 0.04);
            }
          } else if (dI > 0.76) {
            pBuf[i] = pick(R_PLATE, 0.48 - 0.14 * uI + 0.1 * vI, x, y, 0.05);
          } else {
            let l = 0.74 - 0.16 * uI - 0.18 * vI;
            // Subtle warm glazed contact shadow beneath food pile
            const su = (x - 75) / 42, sv = (y - 109) / 14;
            const sd = su * su + sv * sv;
            if (sd < 1.1) l -= (1.1 - sd) * 0.28;
            const lu = (x - 112) / 20, lv = (y - 114) / 10;
            const ld = lu * lu + lv * lv;
            if (ld < 1.0) l -= (1.0 - ld) * 0.22;
            pBuf[i] = pick(R_PLATE, l, x, y, 0.05);
          }
        } else {
          // Outer glazed curved side wall of dish
          const l = 0.42 - 0.24 * uO - 0.18 * vO;
          pBuf[i] = pick(R_PLATE, l, x, y, 0.05);
        }
      }
    }
  }
  stampLayer(pMask, pBuf, C_PL_OL_T, C_PL_OL_B, 118, false);

  // Shredded fresh green cabbage mound tucked back-left
  const cMask = new Uint8Array(N * N);
  const cBuf = new Uint32Array(N * N);
  const cabClusters = [
    [47, 83, 25, 16], [35, 92, 16, 11], [60, 77, 15, 11], [42, 74, 12, 9]
  ];
  for (let y = 58; y <= 108; y++) {
    for (let x = 16; x <= 82; x++) {
      let best = -999;
      for (let k = 0; k < cabClusters.length; k++) {
        const [cx, cy, rx, ry] = cabClusters[k];
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const wob = (noise(x * 0.24 + k * 4, y * 0.24) - 0.5) * 0.30;
        const s = 1 - (u * u + v * v) + wob;
        if (s > best) best = s;
      }
      if (best > 0) {
        const i = y * N + x;
        cMask[i] = 1;
        const u = (x - 45) / 26, v = (y - 84) / 17;
        const ribbon = Math.sin((x * 0.42 - y * 0.35) + noise(x * 0.12, y * 0.12) * 5.0);
        const ribbon2 = Math.cos((x * 0.28 + y * 0.5) + noise(x * 0.15 + 3, y * 0.15) * 4.0);
        let l = 0.48 - 0.24 * u - 0.30 * v + ribbon * 0.17 + ribbon2 * 0.08;
        if (best < 0.12 && v > 0.2) l -= 0.18;
        cBuf[i] = pick(R_CAB, l, x, y, 0.06);
      }
    }
  }
  stampLayer(cMask, cBuf, hex("#214f23"), C_CAB_OL, 94, true);

  // Craggy crispy fried chicken karaage helper
  function drawKaraage(cx, cy, rx, ry, seed) {
    const kMask = new Uint8Array(N * N);
    const kBuf = new Uint32Array(N * N);
    const bumps = [];
    for (let b = 0; b < 11; b++) {
      const ang = (b / 11) * Math.PI * 2 + seed * 0.85;
      const dist = 0.62 + hash(b, seed + 3) * 0.32;
      bumps.push([
        cx + Math.cos(ang) * rx * dist,
        cy + Math.sin(ang) * ry * dist,
        6.5 + hash(b + 17, seed) * 5.2
      ]);
    }
    const minY = Math.max(20, Math.floor(cy - ry - 13));
    const maxY = Math.min(138, Math.ceil(cy + ry + 13));
    const minX = Math.max(16, Math.floor(cx - rx - 13));
    const maxX = Math.min(148, Math.ceil(cx + rx + 13));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        let hit = u * u + v * v <= 1;
        if (!hit) {
          for (const [bx, by, br] of bumps) {
            const dx = x - bx, dy = y - by;
            if (dx * dx + dy * dy <= br * br) { hit = true; break; }
          }
        }
        if (!hit) continue;
        const i = y * N + x;
        kMask[i] = 1;
        // Multi-scale crispy crinkled flour batter relief
        const n1 = noise(x * 0.16 + seed * 5.1, y * 0.16 - seed * 2.3);
        const n2 = noise(x * 0.38 - seed * 1.7, y * 0.38 + seed * 4.2);
        const n3 = hash(x + seed * 13, y);
        const ridge = Math.sin(n1 * 10.5) * 0.18 + (n2 - 0.5) * 0.28 + (n3 - 0.5) * 0.14;
        const z = Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, u * u * 0.65 + v * v * 0.65)));
        let l = 0.42 + 0.46 * (-0.34 * u - 0.38 * v + 0.66 * z) + ridge;
        // Crispy deep crevices and toasted brown highlights
        if (n2 < 0.26 && n1 < 0.55) l -= 0.26;
        if (n2 > 0.78 && v < 0.25) l += 0.22;
        if (v > 0.52) l -= (v - 0.52) * 0.38;
        kBuf[i] = pick(R_FRY, l, x, y, 0.08);
      }
    }
    // Hand-placed crisp flaky batter nubs catching hot fryer light
    for (let k = 0; k < 22; k++) {
      const gx = Math.round(cx + (hash(k + seed * 7, 19) - 0.5) * rx * 1.55);
      const gy = Math.round(cy + (hash(23, k + seed * 11) - 0.52) * ry * 1.38);
      if (gx < 4 || gx >= N - 4 || gy < 4 || gy >= N - 4) continue;
      if (!kMask[gy * N + gx]) continue;
      kBuf[gy * N + gx] = R_FRY[R_FRY.length - 1];
      if (kMask[gy * N + gx + 1]) kBuf[gy * N + gx + 1] = R_FRY[R_FRY.length - 3];
      if (kMask[(gy + 1) * N + gx]) kBuf[(gy + 1) * N + gx] = R_FRY[2];
    }
    stampLayer(kMask, kBuf, C_FRY_OL_T, C_FRY_OL_B, cy + ry * 0.25, true);
  }

  // Three piled crispy karaage pieces: back-left, back-right, hero front-center
  drawKaraage(65, 70, 22, 17, 1);
  drawKaraage(97, 77, 21, 16, 2);
  drawKaraage(73, 98, 25, 19, 3);

  // Fresh bright yellow lemon wedge resting front-right
  const lMask = new Uint8Array(N * N);
  const lBuf = new Uint32Array(N * N);
  const lcx = 113, lcy = 98;
  for (let y = 92; y <= 125; y++) {
    for (let x = 92; x <= 136; x++) {
      const dx = x - lcx, dy = y - lcy;
      const dist = Math.hypot(dx, dy);
      if (dist > 22.2) continue;
      // Rotate wedge tilted slightly right-down
      if (dx * 0.22 + dy < -0.5) continue;
      const i = y * N + x;
      lMask[i] = 1;
      if (dist > 17.5) {
        // Textured lemon zest peel
        const pore = (hash(x, y) - 0.5) * 0.14;
        lBuf[i] = pick(R_RIND, 0.58 - (dx / 24) * 0.2 - (dy / 24) * 0.35 + pore, x, y, 0.05);
      } else if (dist > 14.5) {
        lBuf[i] = C_PITH;
      } else {
        // Translucent radial citrus pulp segments with juicy beads
        const ang = Math.atan2(dy, dx);
        const seg = Math.abs(Math.sin(ang * 4.5));
        if (seg < 0.15 && dist > 2.2) {
          lBuf[i] = C_PITH;
        } else {
          const ves = Math.sin(dist * 1.45 + ang * 9) * 0.12;
          const l = 0.58 - dist * 0.015 + seg * 0.20 + ves;
          lBuf[i] = pick(R_PULP, l, x, y, 0.06);
        }
      }
    }
  }
  stampLayer(lMask, lBuf, hex("#8a5d14"), C_LEM_OL, 108, true);

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_GLINT_W = hex("#ffffff");
  const C_GLINT_Y = hex("#ffe682");
  const C_DROP_C = hex("#d8f6ff");
  const C_DROP_D = hex("#5c7e96");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.0 + life * 2.0);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.68 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GLINT_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GLINT_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Glistening lemon juice droplet swelling and sliding off rim
    const lt = f % 24;
    const dropY = 117 + Math.min(7, Math.floor((lt * lt) / 52));
    const dx = 123, r = lt < 14 ? 2 : 1;
    if (lt < 21) {
      for (let dy = -r; dy <= r; dy++) for (let ddx = -r; ddx <= r; ddx++) {
        if (ddx * ddx + dy * dy <= r * r + 0.5) {
          out[(dropY + dy) * N + (dx + ddx)] = ddx + dy < 0 ? C_GLINT_W : C_DROP_C;
        }
      }
      out[(dropY + r + 1) * N + dx] = C_DROP_D;
    }

    // Billowing steam from hot freshly fried karaage
    mist.fill(0);
    drawSteam(56, 48, 30, f, 0);
    drawSteam(84, 46, 31, f, 2.2);
    drawSteam(111, 56, 28, f, 4.1);
    flushMist();

    const t1 = (f - 4 + 48) % 48;
    if (t1 < 10) star(64, 61, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GLINT_Y);
    const t2 = (f - 24 + 48) % 48;
    if (t2 < 9) star(83, 94, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_GLINT_Y);
    const t3 = (f - 16 + 48) % 48;
    if (t3 < 8) star(125, 102, [0, 1, 2, 2, 1, 1, 0, 0][t3], C_DROP_C);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_karaage_hi;
},
function(){
const food_ginger_pork_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.06) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_PLATE = makeRamp(["#75849c", "#9daec4", "#c2cfde", "#dfe7f0", "#f2f6fa", "#ffffff"]);
  const R_SAUCE = makeRamp(["#2c0e07", "#521c0c", "#823416", "#b55622"]);
  const R_CAB = makeRamp(["#204f22", "#3a7830", "#62ab43", "#94d464", "#c8ee9e", "#ebfad6"]);
  const R_TOM = makeRamp(["#5c0d19", "#941825", "#cc2d2c", "#ee5444", "#ff8770", "#ffc8bc"]);
  const R_ONION = makeRamp(["#633716", "#965c28", "#c98b44", "#eab96e", "#fae3aa"]);
  const R_PORK = makeRamp(["#331009", "#5c1f11", "#8c3518", "#bd5622", "#e07d34", "#f5a954", "#ffd586"]);
  const R_FAT = makeRamp(["#aa7b5b", "#cfa382", "#ebd0b4", "#faeada"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit, castOnBase) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        } else if (castOnBase && base[i] && (mask[i - N * 2 - 1] || mask[i - N * 2])) {
          const c = base[i];
          base[i] = pack((c & 255) * 0.72 | 0, ((c >> 8) & 255) * 0.72 | 0, ((c >> 16) & 255) * 0.76 | 0);
        }
      }
    }
  }

  // Ground contact shadow
  for (let y = 132; y <= 150; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = (x - 82) / 62, v = (y - 141) / 8.0;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Wide white ceramic diner plate with glossy ginger-soy sauce pool
  const pMask = new Uint8Array(N * N);
  const pBuf = new Uint32Array(N * N);
  for (let y = 74; y <= 142; y++) {
    for (let x = 14; x <= 150; x++) {
      const uO = (x - 82) / 66, vO = (y - 109) / 31;
      const uI = (x - 82) / 66, vI = (y - 104) / 29;
      const dO = uO * uO + vO * vO;
      const dI = uI * uI + vI * vI;
      if (dO <= 1 || dI <= 1) {
        const i = y * N + x;
        pMask[i] = 1;
        if (dI <= 1) {
          if (dI > 0.80) {
            pBuf[i] = pick(R_PLATE, 0.84 - 0.14 * uI - 0.22 * vI, x, y, 0.04);
          } else if (dI > 0.72) {
            pBuf[i] = pick(R_PLATE, 0.48 - 0.14 * uI + 0.1 * vI, x, y, 0.04);
          } else {
            // Glossy ginger-soy sauce pool under pork slices
            const su = (x - 94) / 39, sv = (y - 106) / 16.5;
            const sd = su * su + sv * sv + (noise(x * 0.16, y * 0.18) - 0.5) * 0.18;
            if (sd < 0.92) {
              pBuf[i] = pick(R_SAUCE, 0.35 + (1 - sd) * 0.35 - 0.15 * su, x, y, 0.05);
            } else {
              let l = 0.76 - 0.14 * uI - 0.18 * vI;
              const cu = (x - 49) / 30, cv = (y - 98) / 16;
              if (cu * cu + cv * cv < 1.0) l -= (1 - (cu * cu + cv * cv)) * 0.24;
              pBuf[i] = pick(R_PLATE, l, x, y, 0.04);
            }
          }
        } else {
          pBuf[i] = pick(R_PLATE, 0.40 - 0.22 * uO - 0.18 * vO, x, y, 0.05);
        }
      }
    }
  }
  stampLayer(pMask, pBuf, hex("#75859e"), hex("#30384f"), 118, false);

  // Heaped finely shredded green cabbage mound back-left
  const cMask = new Uint8Array(N * N);
  const cBuf = new Uint32Array(N * N);
  const cabBlobs = [[50, 80, 27, 19], [36, 90, 17, 12], [66, 76, 17, 12], [44, 68, 13, 10]];
  for (let y = 54; y <= 106; y++) {
    for (let x = 16; x <= 88; x++) {
      let best = -999;
      for (let k = 0; k < cabBlobs.length; k++) {
        const [cx, cy, rx, ry] = cabBlobs[k];
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const wob = (noise(x * 0.24 + k * 5, y * 0.24) - 0.5) * 0.26;
        const s = 1 - (u * u + v * v) + wob;
        if (s > best) best = s;
      }
      if (best > 0) {
        const i = y * N + x;
        cMask[i] = 1;
        const u = (x - 48) / 28, v = (y - 80) / 19;
        const r1 = Math.sin(x * 0.42 + y * 0.50 + noise(x * 0.11, y * 0.11) * 5.0);
        const r2 = Math.cos(x * 0.55 - y * 0.28 + noise(x * 0.16 + 4, y * 0.16) * 3.5);
        let l = 0.50 - 0.22 * u - 0.28 * v + r1 * 0.18 + r2 * 0.09;
        if (best < 0.12 && v > 0.2) l -= 0.16;
        cBuf[i] = pick(R_CAB, l, x, y, 0.06);
      }
    }
  }
  stampLayer(cMask, cBuf, hex("#235424"), hex("#143318"), 92, true);

  // Glossy plump cherry tomato front-left with green star calyx
  const tMask = new Uint8Array(N * N);
  const tBuf = new Uint32Array(N * N);
  const tcx = 46, tcy = 109;
  for (let y = 90; y <= 126; y++) {
    for (let x = 28; x <= 64; x++) {
      const u = (x - tcx) / 14.5, v = (y - tcy) / 13.0;
      const d = u * u + v * v;
      if (d <= 1) {
        const i = y * N + x;
        tMask[i] = 1;
        const z = Math.sqrt(Math.max(0, 1 - d));
        let l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.48 * v + 0.72 * z);
        if (u > -0.6 && u < -0.22 && v > -0.58 && v < -0.24 && z > 0.65) l += 0.30;
        tBuf[i] = pick(R_TOM, l, x, y, 0.05);
      }
    }
  }
  // Curved glossy highlight on cherry tomato
  for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (Math.abs(dx) + Math.abs(dy) <= 2) tBuf[(tcy - 6 + dy) * N + (tcx - 6 + dx)] = hex("#ffffff");
  }
  // Star calyx
  for (const ang of [0.2, 1.35, 2.5, 3.8, 5.1]) {
    for (let s = 0; s <= 7; s++) {
      const sx = Math.round(tcx + Math.cos(ang) * s);
      const sy = Math.round(tcy - 11 + Math.sin(ang) * s * 0.48);
      tMask[sy * N + sx] = 1;
      tBuf[sy * N + sx] = s > 4 ? hex("#1f4d20") : hex("#4f993c");
      tMask[(sy + 1) * N + sx] = 1;
      tBuf[(sy + 1) * N + sx] = hex("#245926");
    }
  }
  tMask[(tcy - 13) * N + tcx] = 1; tBuf[(tcy - 13) * N + tcx] = hex("#65b84d");
  tMask[(tcy - 12) * N + tcx] = 1; tBuf[(tcy - 12) * N + tcx] = hex("#367830");
  stampLayer(tMask, tBuf, hex("#6b1620"), hex("#360a14"), 112, true);

  // Caramelized sautéed onion ribbons behind the pork
  const oMask = new Uint8Array(N * N);
  const oBuf = new Uint32Array(N * N);
  for (let k = 0; k < 3; k++) {
    const ox = 76 + k * 14, oy = 71 + (k % 2) * 3;
    for (let y = oy - 10; y <= oy + 10; y++) {
      for (let x = ox - 17; x <= ox + 17; x++) {
        const u = (x - ox) / 14, v = (y - oy) / 7.5;
        const d = u * u + v * v;
        if (d <= 1 && d >= 0.25 && v < 0.35) {
          const i = y * N + x;
          oMask[i] = 1;
          const rib = Math.sin(d * 10) * 0.14;
          oBuf[i] = pick(R_ONION, 0.56 - 0.2 * u - 0.25 * v + rib, x, y, 0.06);
        }
      }
    }
  }
  stampLayer(oMask, oBuf, hex("#693a1a"), hex("#381c0c"), 76, true);

  // Three overlapping glazed ginger pork loin slices
  const glazeCoords = [];
  function porkSlice(cx, cy, rx, ry, ang, seed) {
    const mask = new Uint8Array(N * N);
    const buf = new Uint32Array(N * N);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - rx - 6); y <= Math.ceil(cy + rx + 6); y++) {
      for (let x = Math.floor(cx - rx - 6); x <= Math.ceil(cx + rx + 6); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        const wob = (noise(x * 0.16 + seed * 7, y * 0.16) - 0.5) * 0.20;
        const d = u * u + v * v + wob;
        if (d > 1) continue;
        const i = y * N + x;
        mask[i] = 1;
        const fatBorder = v < -0.46 + Math.sin(u * 3.8 + seed) * 0.10;
        const marble = Math.sin((dx * ca + dy * sa) * 0.28 + noise(x * 0.2, y * 0.2) * 3.2) * 0.15;
        const grain = (noise(x * 0.35 + seed, y * 0.35) - 0.5) * 0.14;
        if (fatBorder) {
          let fl = 0.62 - 0.24 * u - 0.28 * v + grain;
          if (d > 0.78) fl -= 0.24;
          buf[i] = pick(R_FAT, fl, x, y, 0.05);
        } else {
          let l = 0.54 - 0.28 * u - 0.28 * v + marble + grain;
          if (d > 0.74) l -= 0.26;
          if (hash(x * 2, y * 2) > 0.965 && d > 0.55) l -= 0.32;
          // Glossy sauce reflection pocket on upper curved face
          if (d < 0.45 && l > 0.44 && v < 0.15) {
            glazeCoords.push(x, y);
          }
          buf[i] = pick(R_PORK, l, x, y, 0.07);
        }
      }
    }
    stampLayer(mask, buf, hex("#5c2212"), hex("#2c0d09"), cy + 4, true);
  }

  porkSlice(82, 82, 30, 14.5, -0.32, 1);
  porkSlice(105, 93, 30, 14.5, -0.20, 2);
  porkSlice(86, 108, 32, 14.2, -0.10, 3);

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_SH_GOLD = hex("#ffd98a");
  const C_SH_HOT = hex("#fff9db");
  const C_GLINT_W = hex("#ffffff");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.0 + life * 2.1);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GLINT_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GLINT_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Sweeping teriyaki glaze sheen across pork loin slices
    const sw = (f % 48) * 2.8 - 32;
    for (let k = 0; k < glazeCoords.length; k += 2) {
      const x = glazeCoords[k], y = glazeCoords[k + 1];
      const d = (x - 58) + (y - 72) * 0.8 - sw;
      if (d >= 0 && d < 2.6) out[y * N + x] = C_SH_HOT;
      else if (d >= 2.6 && d < 6.0) out[y * N + x] = C_SH_GOLD;
    }

    mist.fill(0);
    drawSteam(62, 54, 30, f, 0);
    drawSteam(94, 58, 32, f, 2.2);
    drawSteam(122, 68, 28, f, 4.1);
    flushMist();

    const t1 = (f - 8 + 48) % 48;
    if (t1 < 10) star(95, 88, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_SH_GOLD);
    const t2 = (f - 30 + 48) % 48;
    if (t2 < 9) star(41, 102, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_SH_HOT);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_ginger_pork_hi;
},
function(){
const food_pork_miso_soup_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_LAC = makeRamp(["#0e0912", "#1c1222", "#2d1e36", "#463252", "#685075", "#9982a6"]);
  const R_RED = makeRamp(["#4f0e17", "#7f1821", "#b52a2b", "#e04c3f", "#f77a60"]);
  const R_GOLD = makeRamp(["#6e4314", "#ad7022", "#e0a538", "#ffd870"]);
  const R_BROTH = makeRamp(["#452411", "#663a1c", "#8c562c", "#b57840", "#d49c61", "#e8be86"]);
  const R_DAIK = makeRamp(["#b09f88", "#d6c8b2", "#eee4d2", "#fff9ed"]);
  const R_CAR = makeRamp(["#8c2c10", "#c74e1a", "#ed7a2a", "#ffa854", "#ffd08a"]);
  const R_GOBO = makeRamp(["#362115", "#5c3b25", "#8a5e3e", "#b5845d"]);
  const R_PORK = makeRamp(["#6e322b", "#9e5144", "#cc7e6b", "#ebb29f", "#fae0d4"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 138; y <= 151; y++) {
    for (let x = 36; x <= 128; x++) {
      const u = (x - 82) / 42, v = (y - 144) / 6.2;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Pedestal foot ring
  const fMask = new Uint8Array(N * N);
  const fBuf = new Uint32Array(N * N);
  for (let y = 128; y <= 143; y++) {
    const t = (y - 128) / 15;
    const hw = 27.5 + t * 1.4;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const arch = Math.cos(((x - 82) / hw) * 1.35) * 3.0;
      if (y > 140 + arch) continue;
      const i = y * N + x;
      fMask[i] = 1;
      const nx = (x - 82) / hw;
      let l = 0.42 - 0.30 * nx - (1 - t) * 0.25;
      if (nx > -0.62 && nx < -0.44) l += 0.30;
      fBuf[i] = pick(R_LAC, l, x, y, 0.04);
    }
  }
  stampLayer(fMask, fBuf, hex("#221528"), hex("#0d0712"), 134);

  // Curved deep black lacquerware bowl with gold maki-e stripe & vermilion inner rim
  const bMask = new Uint8Array(N * N);
  const bBuf = new Uint32Array(N * N);
  for (let y = 70; y <= 132; y++) {
    const t = (y - 70) / 62;
    const hw = 59.0 * Math.sqrt(Math.max(0.21, 1 - Math.pow(t, 2.05) * 0.80));
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const arch = Math.cos(((x - 82) / hw) * 1.45) * 5.0;
      if (y > 127 + arch) continue;
      const i = y * N + x;
      bMask[i] = 1;
      const nx = (x - 82) / hw;
      // Curved gold lacquer maki-e band following the bowl belly
      const bandY = 104 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 11.5;
      if (Math.abs(y - bandY) < 1.8 && Math.abs(nx) < 0.94) {
        bBuf[i] = pick(R_GOLD, 0.65 - 0.38 * nx, x, y, 0.03);
        continue;
      }
      if (Math.abs(y - (bandY - 4.0)) < 1.0 && Math.abs(nx) < 0.88 && Math.sin(nx * 14) > 0.3) {
        bBuf[i] = pick(R_GOLD, 0.55 - 0.35 * nx, x, y, 0.03);
        continue;
      }
      let l = 0.36 - 0.28 * nx - 0.14 * t;
      // Sleek curved glossy lacquer sheen left cheek
      if (nx > -0.72 && nx < -0.50 && t > 0.22 && t < 0.78) l += 0.44;
      else if (nx > -0.45 && nx < -0.39 && t > 0.28 && t < 0.70) l += 0.26;
      // Warm rim bounce light along bottom curve
      if (t > 0.78 && nx > -0.35 && nx < 0.35) l += 0.12;
      bBuf[i] = pick(R_LAC, l, x, y, 0.04);
    }
  }

  // Vermilion red lacquer rim & rich cloudy miso broth ellipse
  for (let y = 47; y <= 98; y++) {
    for (let x = 21; x <= 143; x++) {
      const u = (x - 82) / 59.5, v = (y - 72.5) / 23.8;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * N + x;
      bMask[i] = 1;
      if (d > 0.88) {
        bBuf[i] = pick(R_RED, 0.64 - 0.24 * v - 0.20 * u, x, y, 0.03);
      } else if (d > 0.76) {
        bBuf[i] = pick(R_RED, 0.28 - 0.18 * v - 0.12 * u, x, y, 0.04);
      } else {
        // Cloudy miso paste swirls in warm amber broth
        const swirl = (noise(x * 0.08, y * 0.14) - 0.5) * 0.34;
        const l = 0.54 - 0.18 * d - 0.16 * u - 0.20 * v + swirl;
        bBuf[i] = pick(R_BROTH, l, x, y, 0.07);
      }
    }
  }
  stampLayer(bMask, bBuf, hex("#591c22"), hex("#0d0712"), 102);

  // Hearty tonjiru ingredients floating gracefully in the broth
  const iMask = new Uint8Array(N * N);
  const iBuf = new Uint32Array(N * N);

  function addDaikon(cx, cy, r, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / r, v = (dy * ca - dx * sa) / (r * 0.62);
        if (u * u + v * v <= 1 && v <= 0.18) {
          iMask[y * N + x] = 1;
          const rim = u * u + v * v > 0.82 ? -0.14 : 0;
          iBuf[y * N + x] = pick(R_DAIK, 0.66 - 0.24 * u - 0.24 * v + rim, x, y, 0.04);
        }
      }
    }
  }
  function addCarrot(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 4); y++) {
      for (let x = Math.floor(cx - rx - 4); x <= Math.ceil(cx + rx + 4); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          iMask[y * N + x] = 1;
          iBuf[y * N + x] = pick(R_CAR, 0.60 - 0.26 * u - 0.30 * v, x, y, 0.04);
        }
      }
    }
  }
  function addGobou(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - ry - 5); y <= Math.ceil(cy + ry + 5); y++) {
      for (let x = Math.floor(cx - rx - 5); x <= Math.ceil(cx + rx + 5); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          iMask[y * N + x] = 1;
          const bark = Math.abs(v) > 0.72 ? -0.25 : 0;
          iBuf[y * N + x] = pick(R_GOBO, 0.56 - 0.22 * u - 0.20 * v + bark, x, y, 0.05);
        }
      }
    }
  }
  function addPork(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - ry - 5); y <= Math.ceil(cy + ry + 5); y++) {
      for (let x = Math.floor(cx - rx - 5); x <= Math.ceil(cx + rx + 5); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const wob = (noise(x * 0.22, y * 0.22) - 0.5) * 0.2;
        if (u * u + v * v + wob <= 1) {
          iMask[y * N + x] = 1;
          const fat = v < -0.22 ? 0.24 : 0;
          iBuf[y * N + x] = pick(R_PORK, 0.50 - 0.25 * u - 0.22 * v + fat, x, y, 0.05);
        }
      }
    }
  }

  addDaikon(56, 73, 14.5, -0.32);
  addDaikon(109, 77, 13.0, 0.40);
  addCarrot(80, 64, 11.5, 7.2, 0.18);
  addCarrot(48, 82, 8.8, 5.6, -0.45);
  addCarrot(101, 66, 8.5, 5.6, 0.28);
  addGobou(68, 83, 10.5, 4.4, -0.38);
  addGobou(95, 84, 9.8, 4.2, 0.34);
  addPork(85, 74, 13.2, 6.8, -0.20);
  addPork(65, 74, 9.8, 5.2, 0.28);
  stampLayer(iMask, iBuf, hex("#4f2818"), hex("#2e150e"), 82);

  // Dynamic bobbing green negi rings & oil droplet shimmer
  const C_NEGI_D = hex("#1f4c24");
  const C_NEGI_M = hex("#408c38");
  const C_NEGI_L = hex("#84d462");
  const C_NEGI_IN = hex("#d6f5bd");
  const C_OIL_W = hex("#fff8df");
  const C_OIL_G = hex("#f0c884");
  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const mist = new Uint8Array(N * N);

  function drawNegi(cx, cy, rx, ry) {
    for (let dy = -ry - 1; dy <= ry + 1; dy++) {
      for (let dx = -rx - 1; dx <= rx + 1; dx++) {
        const d = (dx / rx) ** 2 + (dy / ry) ** 2;
        if (d > 1.35) continue;
        const idx = (cy + dy) * N + (cx + dx);
        if (d > 1.0) out[idx] = C_NEGI_D;
        else if (d < 0.26) out[idx] = C_NEGI_IN;
        else out[idx] = dy < 0 ? C_NEGI_L : C_NEGI_M;
      }
    }
  }
  function drawOil(cx, cy, r, bright) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r + 0.2) {
        out[(cy + dy) * N + (cx + dx)] = (dx + dy < 0 && bright) ? C_OIL_W : C_OIL_G;
      }
    }
  }
  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.18 - f * Math.PI / 24 + phase) * (4.2 + life * 2.2);
      const rad = (1.7 + Math.sin(life * Math.PI) * 3.2) * (k > h - 8 ? 0.68 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    const b1 = Math.round(Math.sin(f * Math.PI / 24) * 1.2);
    const b2 = Math.round(Math.sin(f * Math.PI / 24 + 2.1) * 1.2);
    const b3 = Math.round(Math.sin(f * Math.PI / 24 + 4.2) * 1.2);
    drawNegi(72, 63 + b1, 5, 3);
    drawNegi(90, 78 + b2, 5, 3);
    drawNegi(111, 70 + b3, 4, 3);
    drawNegi(53, 76 + b2, 4, 3);
    drawNegi(82, 85 + b1, 4, 2);

    drawOil(44, 67, 2, (f % 24) < 12);
    drawOil(80, 81, 2, ((f + 8) % 24) < 12);
    drawOil(120, 74, 2, ((f + 16) % 24) < 12);

    mist.fill(0);
    drawSteam(55, 54, 36, f, 0);
    drawSteam(82, 50, 38, f, 2.2);
    drawSteam(110, 56, 35, f, 4.1);
    flushMist();

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pork_miso_soup_hi;
},
function(){
const food_chicken_nanban_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.06) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_PLATE = makeRamp(["#738298", "#9cb0c4", "#c2cfde", "#e0e8f0", "#f4f7fb", "#ffffff"]);
  const R_SAGE = makeRamp(["#2d574c", "#468070", "#6da896"]);
  const R_VINEGAR = makeRamp(["#38160a", "#5c2610", "#8c3d18"]);
  const R_LEAF = makeRamp(["#1a4220", "#2f6b2c", "#529c3e", "#84cb58", "#bef08e"]);
  const R_CHICK = makeRamp(["#3b180a", "#662d12", "#99481a", "#c96e24", "#ed9836", "#fac258", "#ffe494"]);
  const R_TARTAR = makeRamp(["#aba092", "#ccc2b2", "#e4dccb", "#f4efe4", "#fcf9f2", "#ffffff"]);
  const R_YOLK = makeRamp(["#b87c14", "#e3a622", "#f9c93c", "#ffe778"]);
  const C_PARS_D = hex("#235c26");
  const C_PARS_L = hex("#5eb848");
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit, castOnBase) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        } else if (castOnBase && base[i] && (mask[i - N * 2 - 1] || mask[i - N * 2])) {
          const c = base[i];
          base[i] = pack((c & 255) * 0.72 | 0, ((c >> 8) & 255) * 0.72 | 0, ((c >> 16) & 255) * 0.76 | 0);
        }
      }
    }
  }

  // Contact shadow
  for (let y = 132; y <= 150; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = (x - 82) / 62, v = (y - 141) / 8.0;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Oval glazed ceramic plate with sage-teal rim stripe
  const pMask = new Uint8Array(N * N);
  const pBuf = new Uint32Array(N * N);
  for (let y = 76; y <= 142; y++) {
    for (let x = 14; x <= 150; x++) {
      const uO = (x - 82) / 66, vO = (y - 110) / 30;
      const uI = (x - 82) / 66, vI = (y - 105) / 28;
      const dO = uO * uO + vO * vO, dI = uI * uI + vI * vI;
      if (dO <= 1 || dI <= 1) {
        const i = y * N + x;
        pMask[i] = 1;
        if (dI <= 1) {
          if (dI > 0.87) {
            pBuf[i] = pick(R_SAGE, 0.56 - 0.24 * uI - 0.22 * vI, x, y, 0.04);
          } else if (dI > 0.78) {
            pBuf[i] = pick(R_PLATE, 0.82 - 0.16 * uI - 0.18 * vI, x, y, 0.04);
          } else if (dI > 0.71) {
            pBuf[i] = pick(R_PLATE, 0.48 - 0.12 * uI + 0.1 * vI, x, y, 0.04);
          } else {
            const vu = (x - 84) / 42, vv = (y - 108) / 16;
            const vd = vu * vu + vv * vv + (noise(x * 0.18, y * 0.18) - 0.5) * 0.14;
            if (vd < 0.96) {
              pBuf[i] = pick(R_VINEGAR, 0.42 + (1 - vd) * 0.34 - 0.15 * vu, x, y, 0.05);
            } else {
              pBuf[i] = pick(R_PLATE, 0.76 - 0.14 * uI - 0.18 * vI, x, y, 0.04);
            }
          }
        } else {
          pBuf[i] = pick(R_PLATE, 0.40 - 0.22 * uO - 0.18 * vO, x, y, 0.05);
        }
      }
    }
  }
  stampLayer(pMask, pBuf, hex("#6a7d96"), hex("#2c344a"), 118, false);

  // Ruffled crisp lettuce bed extending left and right behind the chicken
  const lMask = new Uint8Array(N * N);
  const lBuf = new Uint32Array(N * N);
  const leaves = [
    [40, 88, 19, 13, -0.45], [58, 72, 21, 13, -0.18],
    [118, 88, 18, 12, 0.42], [99, 74, 19, 12, 0.22]
  ];
  for (let y = 55; y <= 108; y++) {
    for (let x = 16; x <= 148; x++) {
      let best = -999, bx = 0, by = 0, bu = 0, bv = 0;
      for (const [cx, cy, rx, ry, a] of leaves) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const ang = Math.atan2(v, u);
        const ruffle = Math.sin(ang * 6.0) * 0.14 + Math.cos(ang * 11) * 0.06;
        const s = 1 - (u * u + v * v) + ruffle;
        if (s > best) { best = s; bx = dx; by = dy; bu = u; bv = v; }
      }
      if (best > 0) {
        const i = y * N + x;
        lMask[i] = 1;
        const vein = Math.exp(-Math.pow(bv * 4.5, 2)) * 0.22;
        const sideVein = Math.sin((bu * 5.0 - Math.abs(bv) * 3.0)) * 0.07;
        let l = 0.46 - 0.22 * bu - 0.26 * bv + vein + sideVein;
        if (best < 0.16) l += 0.14; // bright ruffled rim
        lBuf[i] = pick(R_LEAF, l, x, y, 0.05);
      }
    }
  }
  stampLayer(lMask, lBuf, hex("#235224"), hex("#122e18"), 94, true);

  // Plump sweet-vinegar glazed fried chicken cutlet mound with slice grooves
  const cMask = new Uint8Array(N * N);
  const cBuf = new Uint32Array(N * N);
  for (let y = 66; y <= 122; y++) {
    for (let x = 36; x <= 128; x++) {
      const u = (x - 82) / 43, v = (y - 95) / 23.5;
      const wob = (noise(x * 0.18, y * 0.18) - 0.5) * 0.18;
      const d = u * u + v * v + wob;
      if (d > 1) continue;
      const i = y * N + x;
      cMask[i] = 1;
      const z = Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, d)));
      const n1 = noise(x * 0.30, y * 0.30) - 0.5;
      // Diagonal meat slice indentations hinting carved tender chicken
      const cutDist = Math.min(Math.abs(x - 63 - (y - 95) * 0.14), Math.abs(x - 84 - (y - 95) * 0.12), Math.abs(x - 104 - (y - 95) * 0.10));
      let l = 0.42 + 0.46 * (-0.30 * u - 0.34 * v + 0.68 * z) + n1 * 0.24;
      if (cutDist < 1.8 && v > -0.1) l -= 0.28 * (1 - cutDist / 1.8);
      if (v > 0.52) l -= (v - 0.52) * 0.40;
      if (v < -0.1 && cutDist > 3 && n1 > 0.2) l += 0.16;
      cBuf[i] = pick(R_CHICK, l, x, y, 0.08);
    }
  }
  // Crispy golden highlights along underside bevel
  for (const [gx, gy] of [[50, 106], [70, 113], [92, 112], [112, 105]]) {
    if (cMask[gy * N + gx]) cBuf[gy * N + gx] = R_CHICK[R_CHICK.length - 1];
    if (cMask[gy * N + gx + 1]) cBuf[gy * N + gx + 1] = R_CHICK[R_CHICK.length - 2];
  }
  stampLayer(cMask, cBuf, hex("#5c260e"), hex("#2e1108"), 102, true);

  // Thick draped creamy white tartar sauce with organic dripping lobes
  const tMask = new Uint8Array(N * N);
  const tBuf = new Uint32Array(N * N);
  const tartarCoords = [];
  const blobs = [
    [80, 80, 35, 15], [57, 90, 10.5, 9.5], [76, 95, 9.8, 10.8],
    [98, 92, 10.2, 9.8], [113, 85, 8.2, 7.6], [67, 74, 15, 9], [92, 74, 15, 9]
  ];
  for (let y = 60; y <= 110; y++) {
    for (let x = 40; x <= 125; x++) {
      let best = -999;
      for (let k = 0; k < blobs.length; k++) {
        const [bx, by, rx, ry] = blobs[k];
        const u = (x - bx) / rx, v = (y - by) / ry;
        const wob = (noise(x * 0.22 + k * 4, y * 0.22) - 0.5) * 0.16;
        const s = 1 - (u * u + v * v) + wob;
        if (s > best) best = s;
      }
      if (best > 0) {
        const i = y * N + x;
        tMask[i] = 1;
        const u = (x - 76) / 36, v = (y - 78) / 18;
        const z = Math.sqrt(Math.max(0.1, 1 - Math.min(0.9, u * u * 0.55 + v * v * 0.55)));
        let l = 0.48 + 0.48 * (-0.30 * u - 0.38 * v + 0.72 * z);
        l += (noise(x * 0.26, y * 0.26) - 0.5) * 0.08;
        if (best < 0.14 && v > 0.25) l -= 0.18;
        tBuf[i] = pick(R_TARTAR, l, x, y, 0.05);
        if (v < 0.15) tartarCoords.push(x, y);
      }
    }
  }

  // Chopped sunny boiled egg yolk morsels nestled in tartar
  const yolks = [[65, 78, 4.5, 3.2], [85, 72, 4.8, 3.3], [100, 80, 4.2, 3.0], [75, 89, 3.8, 2.8], [92, 87, 4.0, 2.9], [56, 87, 3.5, 2.6]];
  for (const [yx, yy, rx, ry] of yolks) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -5; dx <= 5; dx++) {
      const u = dx / rx, v = dy / ry;
      const d = u * u + v * v;
      if (d <= 1) {
        const i = (yy + dy) * N + (yx + dx);
        if (tMask[i]) tBuf[i] = pick(R_YOLK, 0.65 - 0.28 * u - 0.32 * v, yx + dx, yy + dy, 0.04);
      }
    }
  }

  // Chopped bright green parsley flecks
  const pars = [[70, 74], [82, 81], [95, 74], [77, 94], [61, 84], [106, 82], [88, 84], [73, 79], [101, 89]];
  for (const [px, py] of pars) {
    for (const [dx, dy, c] of [[0, 0, C_PARS_D], [1, 0, C_PARS_L], [0, -1, C_PARS_L], [2, 0, C_PARS_D], [1, 1, C_PARS_D]]) {
      const i = (py + dy) * N + (px + dx);
      if (tMask[i]) tBuf[i] = c;
    }
  }
  stampLayer(tMask, tBuf, hex("#8f8276"), hex("#4f403f"), 90, true);

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_SH_W = hex("#ffffff");
  const C_SH_C = hex("#fff5d6");
  const C_GL_Y = hex("#ffe885");
  const C_DRIP_OL = hex("#524547");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.1 + life * 2.0);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.1) * (k > h - 8 ? 0.66 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_SH_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_SH_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Sweeping creamy sheen across tartar sauce
    const sw = (f % 48) * 2.9 - 34;
    for (let k = 0; k < tartarCoords.length; k += 2) {
      const x = tartarCoords[k], y = tartarCoords[k + 1];
      const d = (x - 50) + (y - 68) * 0.6 - sw;
      if (d >= 0 && d < 3.0) out[y * N + x] = C_SH_W;
      else if (d >= 3.0 && d < 6.4) out[y * N + x] = C_SH_C;
    }

    // Slow pulsing glossy tartar bead at front drip tip
    const dy = Math.round(Math.sin(f * Math.PI / 24) * 1.4 + 0.5);
    const dx = 76, by = 104 + dy;
    for (let oy = -1; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      if (ox * ox * 0.7 + oy * oy <= 3.2) out[(by + oy) * N + (dx + ox)] = oy < 1 ? C_SH_W : C_SH_C;
    }
    out[(by + 3) * N + dx] = C_DRIP_OL;
    out[(by + 2) * N + dx - 2] = C_DRIP_OL;
    out[(by + 2) * N + dx + 2] = C_DRIP_OL;

    mist.fill(0);
    drawSteam(55, 56, 30, f, 0);
    drawSteam(84, 52, 32, f, 2.2);
    drawSteam(111, 58, 29, f, 4.1);
    flushMist();

    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) star(72, 71, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GL_Y);
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 9) star(111, 93, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_SH_C);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_chicken_nanban_hi;
},
function(){
const food_mackerel_miso_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const R_DISH = makeRamp(["#172330", "#26394d", "#3c5670", "#5b7894", "#86a2bd"]);
  const R_DIN = makeRamp(["#9aa8b8", "#c2ced9", "#e0e7ee", "#f4f7fa"]);
  const R_MISO = makeRamp(["#260e07", "#471b0d", "#732e14", "#a34a1c", "#cf6f2d", "#eb9644"]);
  const R_SKIN = makeRamp(["#223345", "#38526c", "#587896", "#87a8c4", "#bdd6e8", "#eaf4fa"]);
  const R_FLESH = makeRamp(["#6e3e28", "#9e6240", "#c98f64", "#e8bd8e", "#fae0bc"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit, castOnBase) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        } else if (castOnBase && base[i] && (mask[i - N * 2 - 1] || mask[i - N * 2])) {
          const c = base[i];
          base[i] = pack((c & 255) * 0.72 | 0, ((c >> 8) & 255) * 0.72 | 0, ((c >> 16) & 255) * 0.76 | 0);
        }
      }
    }
  }

  // Contact shadow
  for (let y = 132; y <= 150; y++) {
    for (let x = 18; x <= 146; x++) {
      const u = (x - 82) / 60, v = (y - 141) / 8.0;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Deep slate-indigo Japanese oval stoneware dish with caramel miso sauce pool
  const dMask = new Uint8Array(N * N);
  const dBuf = new Uint32Array(N * N);
  const poolCoords = [];
  for (let y = 72; y <= 142; y++) {
    for (let x = 14; x <= 150; x++) {
      const uO = (x - 82) / 65, vO = (y - 107) / 31;
      const uI = (x - 82) / 63, vI = (y - 102) / 27.5;
      const dO = uO * uO + vO * vO, dI = uI * uI + vI * vI;
      if (dO <= 1 || dI <= 1) {
        const i = y * N + x;
        dMask[i] = 1;
        if (dI <= 1) {
          if (dI > 0.84) {
            dBuf[i] = pick(R_DISH, 0.70 - 0.24 * vI - 0.22 * uI + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08, x, y, 0.04);
          } else if (dI > 0.74) {
            dBuf[i] = pick(R_DIN, 0.35 - 0.14 * uI + 0.1 * vI, x, y, 0.04);
          } else {
            const pu = (x - 82) / 50, pv = (y - 103) / 20.5;
            const pd = pu * pu + pv * pv + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12;
            if (pd < 0.96) {
              dBuf[i] = pick(R_MISO, 0.56 - 0.28 * pd - 0.14 * pu - 0.12 * pv, x, y, 0.05);
              if (pd < 0.76 && pv > -0.05) poolCoords.push(x, y);
            } else {
              dBuf[i] = pick(R_DIN, 0.72 - 0.14 * uI - 0.16 * vI, x, y, 0.04);
            }
          }
        } else {
          // Textured stoneware outer wall
          const sp = hash(x, y) > 0.95 ? -0.22 : (noise(x * 0.3, y * 0.3) - 0.5) * 0.1;
          dBuf[i] = pick(R_DISH, 0.44 - 0.25 * uO - 0.18 * vO + sp, x, y, 0.05);
        }
      }
    }
  }
  stampLayer(dMask, dBuf, hex("#3c5670"), hex("#121a26"), 116, false);

  // Thick flaky mackerel fillet (saba) with silvery tiger-striped dorsal skin
  const fMask = new Uint8Array(N * N);
  const fBuf = new Uint32Array(N * N);
  const fleshPoly = [[31, 98], [35, 84], [62, 68], [108, 68], [131, 82], [134, 101], [116, 112], [68, 114], [38, 109]];
  const skinPoly = [[33, 90], [44, 73], [74, 64], [112, 67], [132, 79], [126, 94], [96, 100], [56, 99], [36, 95]];
  const skinCoords = [];

  for (let y = 60; y <= 118; y++) {
    for (let x = 28; x <= 138; x++) {
      const i = y * N + x;
      if (inPoly(fleshPoly, x, y)) {
        fMask[i] = 1;
        const flake = Math.sin(x * 0.42 - y * 0.28 + noise(x * 0.18, y * 0.18) * 3.0) * 0.10;
        let l = 0.56 - (y - 84) * 0.015 - (x - 68) * 0.004 + flake;
        if (y > 103) l -= (y - 103) * 0.032;
        fBuf[i] = pick(R_FLESH, l, x, y, 0.06);
      }
      if (inPoly(skinPoly, x, y)) {
        fMask[i] = 1;
        // Wavy mackerel tiger stripes angled diagonally
        const wave = Math.sin(y * 0.22) * 3.2 + noise(x * 0.14, y * 0.14) * 2.4;
        const st = Math.sin((x + y * 1.1 + wave) * 0.32);
        let l = 0.62 - (x - 64) * 0.0055 - (y - 68) * 0.015;
        if (st > 0.26) l -= 0.38;
        else if (st > 0.05) l -= 0.12;
        // Subtle glossy sheen near top curve of fillet
        if (y < 76 && st <= 0.26) skinCoords.push(x, y);
        fBuf[i] = pick(R_SKIN, l, x, y, 0.05);
      }
    }
  }

  // Classic Japanese X-score cuts glistening with caramel miso glaze
  function drawScoreCut(x0, y0, x1, y1) {
    const steps = 60;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let d = -2; d <= 2; d++) {
        const i = (cy + d) * N + cx;
        if (!fMask[i]) continue;
        if (d === 0 || d === -1) fBuf[i] = hex("#36150a");
        else if (d === 1) fBuf[i] = R_MISO[R_MISO.length - 3];
        else if (d === 2) fBuf[i] = R_MISO[R_MISO.length - 1];
      }
    }
  }
  drawScoreCut(64, 69, 98, 94);
  drawScoreCut(99, 69, 65, 94);

  // Organic caramelized miso glaze drips pooling unevenly down side flank
  for (const [mx, my, len, w] of [[53, 94, 10, 3], [72, 96, 8, 2], [87, 97, 13, 3.5], [108, 94, 9, 2.5]]) {
    for (let k = 0; k < len; k++) {
      const t = k / len;
      const curW = t > 0.72 ? w : Math.max(1.2, w * (0.65 - 0.15 * Math.sin(t * Math.PI)));
      for (let dx = -Math.ceil(curW); dx <= Math.ceil(curW); dx++) {
        if (Math.abs(dx) > curW) continue;
        const i = (my + k) * N + (mx + dx);
        if (!fMask[i]) continue;
        const edge = Math.abs(dx) >= curW - 0.6;
        fBuf[i] = edge ? hex("#3b170a") : (t > 0.72 && dx < 0) ? R_MISO[R_MISO.length - 1] : pick(R_MISO, 0.56 - dx * 0.14, mx + dx, my + k, 0.04);
      }
    }
  }
  stampLayer(fMask, fBuf, hex("#3a2420"), hex("#1c0e10"), 96, true);

  // Fine curled white scallion threads (shiraga negi) & needle golden ginger (harishoga)
  function drawThread(x0, y0, x1, y1, bow, col, edgeCol) {
    const steps = 40;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const mx = Math.round(x0 + (x1 - x0) * t);
      const my = Math.round(y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * bow);
      base[(my + 1) * N + mx] = edgeCol;
      base[my * N + mx] = col;
    }
  }
  drawThread(65, 68, 92, 57, 6, hex("#ffffff"), hex("#73828a"));
  drawThread(70, 70, 100, 62, 8, hex("#f2f7f2"), hex("#6e7e7a"));
  drawThread(85, 68, 60, 60, 7, hex("#ffffff"), hex("#73828a"));
  drawThread(76, 72, 104, 65, 5, hex("#e8f2e8"), hex("#667870"));
  drawThread(62, 66, 94, 68, 4, hex("#ffffff"), hex("#73828a"));
  drawThread(66, 65, 96, 63, 3, hex("#f7dc6f"), hex("#8c621c"));
  drawThread(71, 69, 98, 61, 4, hex("#ffeb94"), hex("#8c621c"));
  drawThread(74, 73, 93, 72, 2, hex("#e8c354"), hex("#785016"));
  drawThread(68, 62, 89, 71, 5, hex("#ffea8c"), hex("#8c621c"));

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_SH_A = hex("#f7bc5c");
  const C_SH_W = hex("#fff9e0");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.1 + life * 2.1);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_SH_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_SH_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    const sw = (f % 48) * 3.2 - 36;
    for (let k = 0; k < poolCoords.length; k += 2) {
      const x = poolCoords[k], y = poolCoords[k + 1];
      const d = (x - 40) + (y - 96) * 0.55 - sw;
      if (d >= 0 && d < 2.8) out[y * N + x] = C_SH_W;
      else if (d >= 2.8 && d < 6.2) out[y * N + x] = C_SH_A;
    }
    for (let k = 0; k < skinCoords.length; k += 2) {
      const x = skinCoords[k], y = skinCoords[k + 1];
      const d = (x - 46) + (y - 68) * 0.6 - sw;
      if (d >= 0 && d < 2.4) out[y * N + x] = C_SH_W;
    }

    mist.fill(0);
    drawSteam(52, 56, 30, f, 0);
    drawSteam(84, 51, 32, f, 2.2);
    drawSteam(116, 58, 29, f, 4.1);
    flushMist();

    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) star(58, 82, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_SH_A);
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 9) star(112, 108, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_SH_A);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_mackerel_miso_hi;
},
function(){
const food_fried_horse_mackerel_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.06) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const R_PLATE = makeRamp(["#73849c", "#9daec4", "#c2cfde", "#dfe7f0", "#f2f6fa", "#ffffff"]);
  const R_CAB = makeRamp(["#1f4d22", "#3a7830", "#64ae43", "#98d968", "#cef2a2"]);
  const R_PANKO = makeRamp(["#401c0b", "#6e3412", "#a3531a", "#d47c26", "#f0a83d", "#ffd670", "#fff2a8"]);
  const R_TAIL = makeRamp(["#2b1612", "#4d2b1e", "#78452c", "#a86740", "#d4925d"]);
  const R_SDISH = makeRamp(["#5c4a5c", "#826e80", "#ab96a8", "#d6c8d4"]);
  const R_SAUCE = makeRamp(["#1f0c0b", "#381511", "#5c241b", "#87392a"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit, castOnBase) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        } else if (castOnBase && base[i] && (mask[i - N * 2 - 1] || mask[i - N * 2])) {
          const c = base[i];
          base[i] = pack((c & 255) * 0.72 | 0, ((c >> 8) & 255) * 0.72 | 0, ((c >> 16) & 255) * 0.76 | 0);
        }
      }
    }
  }

  // Contact shadow
  for (let y = 132; y <= 150; y++) {
    for (let x = 18; x <= 146; x++) {
      const u = (x - 82) / 60, v = (y - 141) / 8.0;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Round crisp white diner plate
  const pMask = new Uint8Array(N * N);
  const pBuf = new Uint32Array(N * N);
  for (let y = 76; y <= 142; y++) {
    for (let x = 15; x <= 149; x++) {
      const uO = (x - 82) / 64, vO = (y - 110) / 30;
      const uI = (x - 82) / 64, vI = (y - 105) / 28;
      const dO = uO * uO + vO * vO, dI = uI * uI + vI * vI;
      if (dO <= 1 || dI <= 1) {
        const i = y * N + x;
        pMask[i] = 1;
        if (dI <= 1) {
          if (dI > 0.80) pBuf[i] = pick(R_PLATE, 0.84 - 0.14 * uI - 0.20 * vI, x, y, 0.04);
          else if (dI > 0.72) pBuf[i] = pick(R_PLATE, 0.48 - 0.12 * uI + 0.10 * vI, x, y, 0.04);
          else {
            let l = 0.76 - 0.14 * uI - 0.18 * vI;
            const fu = (x - 72) / 36, fv = (y - 106) / 14;
            if (fu * fu + fv * fv < 1.0) l -= (1 - (fu * fu + fv * fv)) * 0.26;
            pBuf[i] = pick(R_PLATE, l, x, y, 0.04);
          }
        } else {
          pBuf[i] = pick(R_PLATE, 0.40 - 0.22 * uO - 0.18 * vO, x, y, 0.05);
        }
      }
    }
  }
  stampLayer(pMask, pBuf, hex("#73849c"), hex("#30384f"), 118, false);

  // Shredded fresh cabbage mound back-left
  const cMask = new Uint8Array(N * N);
  const cBuf = new Uint32Array(N * N);
  const blobs = [[48, 80, 26, 17], [34, 89, 15, 11], [62, 74, 15, 11]];
  for (let y = 58; y <= 104; y++) {
    for (let x = 16; x <= 84; x++) {
      let best = -999;
      for (let k = 0; k < blobs.length; k++) {
        const [cx, cy, rx, ry] = blobs[k];
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = 1 - (u * u + v * v) + (noise(x * 0.25 + k * 4, y * 0.25) - 0.5) * 0.26;
        if (s > best) best = s;
      }
      if (best > 0) {
        const i = y * N + x;
        cMask[i] = 1;
        const rib = Math.sin((x + y * 0.9) * 0.42 + noise(x * 0.13, y * 0.13) * 4.5);
        cBuf[i] = pick(R_CAB, 0.50 - 0.22 * ((x - 46) / 26) - 0.26 * ((y - 80) / 16) + rib * 0.19, x, y, 0.05);
      }
    }
  }
  stampLayer(cMask, cBuf, hex("#214f23"), hex("#143318"), 90, true);

  // Little round ceramic sauce dish front-right with glossy dark tonkatsu sauce
  const sMask = new Uint8Array(N * N);
  const sBuf = new Uint32Array(N * N);
  const sx = 119, sy = 111;
  for (let y = 96; y <= 126; y++) {
    for (let x = 98; x <= 140; x++) {
      const uO = (x - sx) / 18.5, vO = (y - (sy + 2)) / 12.2;
      const uI = (x - sx) / 18.5, vI = (y - sy) / 10.8;
      const dO = uO * uO + vO * vO, dI = uI * uI + vI * vI;
      if (dO <= 1 || dI <= 1) {
        const i = y * N + x;
        sMask[i] = 1;
        if (dI <= 1) {
          if (dI > 0.76) sBuf[i] = pick(R_SDISH, 0.78 - 0.2 * uI - 0.2 * vI, x, y, 0.04);
          else {
            let l = 0.52 - 0.22 * uI - 0.28 * vI;
            if (uI > -0.58 && uI < -0.15 && vI > -0.45 && vI < -0.15) l += 0.38;
            sBuf[i] = pick(R_SAUCE, l, x, y, 0.04);
          }
        } else {
          sBuf[i] = pick(R_SDISH, 0.36 - 0.22 * uO - 0.14 * vO, x, y, 0.05);
        }
      }
    }
  }
  sBuf[(sy - 3) * N + (sx - 7)] = hex("#f7cbb4");
  sBuf[(sy - 3) * N + (sx - 6)] = hex("#f7cbb4");
  sBuf[(sy - 2) * N + (sx - 8)] = hex("#c97e62");
  stampLayer(sMask, sBuf, hex("#5e4d5e"), hex("#2c1e2e"), 114, true);

  // Proud fanned crispy horse mackerel tailfin sticking up-right
  const tMask = new Uint8Array(N * N);
  const tBuf = new Uint32Array(N * N);
  const tailPoly = [[96, 86], [112, 61], [128, 50], [121, 70], [136, 72], [123, 85], [106, 94]];
  for (let y = 46; y <= 98; y++) {
    for (let x = 92; x <= 140; x++) {
      if (inPoly(tailPoly, x, y)) {
        const i = y * N + x;
        tMask[i] = 1;
        const ang = Math.atan2(y - 88, x - 98);
        const rays = Math.sin(ang * 26) * 0.22;
        const l = 0.56 - (x - 104) * 0.012 - (y - 68) * 0.008 + rays;
        tBuf[i] = pick(R_TAIL, l, x, y, 0.05);
      }
    }
  }
  stampLayer(tMask, tBuf, hex("#4f2c1c"), hex("#26120f"), 78, true);

  // Iconic butterflied heart-shaped ajifry coated in crisp crunchy golden panko flakes
  const fMask = new Uint8Array(N * N);
  const fBuf = new Uint32Array(N * N);
  const bodyPoly = [[31, 95], [38, 80], [62, 68], [86, 74], [106, 84], [103, 95], [86, 108], [60, 117], [36, 111], [28, 102]];
  for (let y = 62; y <= 122; y++) {
    for (let x = 22; x <= 112; x++) {
      if (!inPoly(bodyPoly, x, y)) continue;
      const i = y * N + x;
      fMask[i] = 1;
      const n1 = noise(x * 0.20, y * 0.20);
      const n2 = hash(x, y);
      const shard = Math.sin(x * 0.65 - y * 0.45 + n1 * 4.5) * 0.16;
      const flake = (n2 - 0.5) * 0.28;
      let l = 0.66 - (x - 58) * 0.0042 - (y - 80) * 0.013 + shard + flake;
      // Central butterflied seam groove running toward tail
      const seam = Math.abs((y - 94) + (x - 62) * 0.18);
      if (seam < 3.0 && x > 36 && x < 92) l -= (3.0 - seam) * 0.06;
      if (y > 107) l -= (y - 107) * 0.020;
      fBuf[i] = pick(R_PANKO, l, x, y, 0.09);
    }
  }

  // Protruding crunchy panko breadcrumb shards hugging silhouette & crest
  for (let s = 0; s < 58; s++) {
    const px = Math.round(32 + hash(s, 5) * 68);
    const py = Math.round(70 + hash(9, s) * 44);
    if (!fMask[py * N + px]) continue;
    const isTop = py < 95;
    const w = 2 + Math.floor(hash(s, 17) * 2);
    const dx = hash(s, 23) > 0.5 ? 1 : -1;
    const dy = hash(s, 29) > 0.5 ? 1 : -1;
    fBuf[py * N + px] = R_PANKO[isTop ? R_PANKO.length - 1 : R_PANKO.length - 3];
    for (let k = 1; k < w; k++) {
      const ix = px + dx * k, iy = py + dy * (k & 1);
      fMask[iy * N + ix] = 1;
      fBuf[iy * N + ix] = R_PANKO[isTop ? R_PANKO.length - 2 : 3];
      fBuf[(iy + 1) * N + ix] = R_PANKO[1];
    }
  }
  stampLayer(fMask, fBuf, hex("#612d0e"), hex("#301408"), 98, true);

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_GL_W = hex("#ffffff");
  const C_GL_Y = hex("#ffe885");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.0 + life * 2.0);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GL_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GL_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    mist.fill(0);
    drawSteam(48, 57, 30, f, 0);
    drawSteam(78, 55, 31, f, 2.2);
    drawSteam(104, 62, 28, f, 4.1);
    flushMist();

    const t1 = (f - 4 + 48) % 48;
    if (t1 < 10) star(56, 78, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GL_Y);
    const t2 = (f - 24 + 48) % 48;
    if (t2 < 9) star(86, 89, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_GL_Y);
    const t3 = (f - 36 + 48) % 48;
    if (t3 < 8) star(114, 108, [0, 1, 2, 2, 1, 1, 0, 0][t3], C_GL_W);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_horse_mackerel_hi;
},
function(){
const food_peperoncino_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.04) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_BOWL = makeRamp(["#73849c", "#9daec4", "#c2cfde", "#e0e7ef", "#f4f7fb", "#ffffff"]);
  const R_OIL = makeRamp(["#a8791f", "#d4a432", "#f2cf5c"]);
  const R_PASTA = makeRamp(["#9e6816", "#c98f22", "#e8b93a", "#fadb66", "#ffef9e", "#fffbe0"]);
  const R_GARLIC = makeRamp(["#753b16", "#b06828", "#e3a448", "#f7d47c", "#fff3c2"]);
  const R_CHILI = makeRamp(["#5e0c14", "#a31820", "#db2c2a", "#f55a44", "#ff9e85"]);
  const C_CREVICE = hex("#7a4a12");
  const C_SEED = hex("#ffe894");
  const C_PARS_D = hex("#1b4a21");
  const C_PARS_M = hex("#3f9438");
  const C_PARS_L = hex("#8ce068");
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 132; y <= 150; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - 82) / 56, v = (y - 141) / 7.8;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.5) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Shallow wide white porcelain rimmed pasta bowl
  const bMask = new Uint8Array(N * N);
  const bBuf = new Uint32Array(N * N);
  for (let y = 74; y <= 142; y++) {
    for (let x = 14; x <= 150; x++) {
      const uO = (x - 82) / 64, vO = (y - 112) / 27;
      const uI = (x - 82) / 65, vI = (y - 102) / 26.5;
      const dO = uO * uO + vO * vO, dI = uI * uI + vI * vI;
      if (dO <= 1 || dI <= 1) {
        const i = y * N + x;
        bMask[i] = 1;
        if (dI <= 1) {
          if (dI > 0.72) bBuf[i] = pick(R_BOWL, 0.84 - 0.16 * uI - 0.22 * vI, x, y, 0.04);
          else if (dI > 0.62) bBuf[i] = pick(R_BOWL, 0.46 - 0.12 * uI + 0.10 * vI, x, y, 0.04);
          else if (dI < 0.50) bBuf[i] = pick(R_OIL, 0.58 - 0.15 * uI - 0.20 * vI, x, y, 0.04);
          else bBuf[i] = pick(R_BOWL, 0.70 - 0.14 * uI - 0.14 * vI, x, y, 0.04);
        } else {
          bBuf[i] = pick(R_BOWL, 0.40 - 0.22 * uO - 0.16 * vO, x, y, 0.05);
        }
      }
    }
  }
  stampLayer(bMask, bBuf, hex("#73849c"), hex("#30384f"), 116);

  // Twirled bright golden nest of olive-oil spaghetti ribbons
  const nMask = new Uint8Array(N * N);
  const nBuf = new Uint32Array(N * N);
  const oilCoords = [];
  for (let y = 70; y <= 116; y++) {
    for (let x = 35; x <= 129; x++) {
      const u = (x - 82) / 44, v = (y - 93) / 22.0;
      if (u * u + v * v <= 1) {
        nMask[y * N + x] = 1;
        nBuf[y * N + x] = hex("#966418");
      }
    }
  }
  function drawStrand(cx, cy, rx, ry, a0, a1, r, brightBoost = 0) {
    const steps = Math.max(48, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 3));
    for (let s = 0; s <= steps; s++) {
      const a = a0 + (a1 - a0) * s / steps;
      const sx = cx + Math.cos(a) * rx;
      const sy = cy + Math.sin(a) * ry;
      // Thin dark shadow edge strictly on bottom/outer boundary so bright noodle core dominates
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > r + 0.95) continue;
          const ix = Math.round(sx + dx), iy = Math.round(sy + dy);
          const i = iy * N + ix;
          if (dist > r - 0.15) {
            if (dy > 0) { nMask[i] = 1; nBuf[i] = C_CREVICE; }
          } else {
            nMask[i] = 1;
            const ny = dy / r;
            let l = 0.62 - ny * 0.34 - (dx / r) * 0.08 + brightBoost;
            if (ny < -0.25 && ny > -0.70) l += 0.18;
            nBuf[i] = pick(R_PASTA, l, ix, iy, 0.03);
            if (l > 0.80) oilCoords.push(ix, iy);
          }
        }
      }
    }
  }
  // Layered twirled nest from back-bottom up to hero top coils
  drawStrand(82, 92, 40, 18.0, Math.PI, Math.PI * 2, 3.0, -0.06);
  drawStrand(82, 85, 34, 15.6, Math.PI * 0.85, Math.PI * 2.15, 3.2, -0.02);
  drawStrand(82, 98, 39, 16.5, 0.05, Math.PI - 0.05, 3.2, -0.04);
  drawStrand(82, 94, 33, 14.2, -0.15, Math.PI + 0.15, 3.2, 0.02);
  drawStrand(80, 88, 28, 12.2, Math.PI * 0.72, Math.PI * 2.25, 3.2, 0.04);
  drawStrand(84, 86, 23, 10.6, -0.35, Math.PI + 0.4, 3.2, 0.06);
  drawStrand(81, 80, 20, 9.2, Math.PI * 0.9, Math.PI * 2.3, 3.2, 0.08);
  drawStrand(82, 74, 15, 6.8, -0.2, Math.PI * 1.9, 3.2, 0.10);
  drawStrand(82, 69, 9.5, 4.6, 0.2, Math.PI * 2.2, 3.0, 0.12);
  drawStrand(65, 97, 19, 8.2, 0.2, 2.55, 2.8, 0.08);
  drawStrand(99, 95, 19, 8.2, -0.8, 1.85, 2.8, 0.06);
  stampLayer(nMask, nBuf, hex("#825014"), hex("#472a0b"), 98);

  // Toasted garlic chips, sliced red chili rings with golden seeds, chopped fresh parsley
  const tMask = new Uint8Array(N * N);
  const tBuf = new Uint32Array(N * N);

  function addGarlic(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - rx - 3); y <= Math.ceil(cy + rx + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          tMask[y * N + x] = 1;
          const l = d > 0.65 ? 0.16 : 0.74 - d * 0.34 - 0.12 * v;
          tBuf[y * N + x] = pick(R_GARLIC, l, x, y, 0.04);
        }
      }
    }
  }
  function addChili(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - rx - 3); y <= Math.ceil(cy + rx + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          tMask[y * N + x] = 1;
          if (d < 0.28) tBuf[y * N + x] = (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) ? C_SEED : hex("#8f141d");
          else tBuf[y * N + x] = pick(R_CHILI, 0.66 - 0.30 * v - 0.16 * u, x, y, 0.04);
        }
      }
    }
  }
  addGarlic(60, 79, 9.2, 5.5, -0.38);
  addGarlic(101, 86, 8.6, 5.2, 0.48);
  addGarlic(82, 68, 7.8, 4.8, -0.18);
  addChili(71, 89, 6.8, 4.8, -0.25);
  addChili(95, 76, 6.4, 4.4, 0.32);
  addChili(79, 100, 6.2, 4.3, -0.10);

  const pars = [[66, 70], [88, 65], [105, 78], [56, 90], [82, 82], [110, 92], [73, 77], [92, 95], [63, 98], [86, 89]];
  for (const [px, py] of pars) {
    for (const [dx, dy, c] of [[0, 0, C_PARS_D], [1, 0, C_PARS_M], [2, 0, C_PARS_D], [0, -1, C_PARS_L], [1, -1, C_PARS_M], [1, 1, C_PARS_D]]) {
      tMask[(py + dy) * N + (px + dx)] = 1;
      tBuf[(py + dy) * N + (px + dx)] = c;
    }
  }
  stampLayer(tMask, tBuf, hex("#5c1d18"), hex("#2e0f10"), 88);

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_GL_W = hex("#ffffff");
  const C_GL_G = hex("#fff5b8");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.1 + life * 2.0);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GL_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GL_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    const sw = (f % 48) * 2.8 - 32;
    for (let k = 0; k < oilCoords.length; k += 2) {
      const x = oilCoords[k], y = oilCoords[k + 1];
      const d = (x - 48) + (y - 70) * 0.65 - sw;
      if (d >= 0 && d < 2.8) out[y * N + x] = C_GL_W;
      else if (d >= 2.8 && d < 6.0) out[y * N + x] = C_GL_G;
    }

    mist.fill(0);
    drawSteam(56, 56, 31, f, 0);
    drawSteam(82, 51, 32, f, 2.2);
    drawSteam(109, 58, 29, f, 4.1);
    flushMist();

    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) star(64, 73, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GL_G);
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 9) star(98, 82, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_GL_G);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_peperoncino_hi;
},
function(){
const food_bolognese_pasta_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.04) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_PLATE = makeRamp(["#82776e", "#ab9f92", "#d0c7b8", "#e8e0d2", "#f7f3eb", "#ffffff"]);
  const R_STRIPE = makeRamp(["#7a4120", "#b56836", "#d98d52"]);
  const R_PASTA = makeRamp(["#9e7322", "#c99a36", "#ebc259", "#fae082", "#fff2b3", "#fffbe0"]);
  const R_SAUCE = makeRamp(["#2b0c0e", "#521616", "#82261c", "#b53c24", "#db5d34", "#f28554"]);
  const R_BASIL = makeRamp(["#133a1d", "#24612d", "#419442", "#74c95e", "#b2e892"]);
  const C_CREVICE = hex("#7d5216");
  const C_CHEESE_W = hex("#fff9e2");
  const C_CHEESE_S = hex("#e6d1a1");
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 132; y <= 150; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - 82) / 56, v = (y - 141) / 7.8;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.5) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Warm cream rimmed pasta plate with terracotta border stripe
  const pMask = new Uint8Array(N * N);
  const pBuf = new Uint32Array(N * N);
  for (let y = 74; y <= 142; y++) {
    for (let x = 14; x <= 150; x++) {
      const uO = (x - 82) / 64, vO = (y - 112) / 27;
      const uI = (x - 82) / 65, vI = (y - 102) / 26.5;
      const dO = uO * uO + vO * vO, dI = uI * uI + vI * vI;
      if (dO <= 1 || dI <= 1) {
        const i = y * N + x;
        pMask[i] = 1;
        if (dI <= 1) {
          if (dI > 0.87) pBuf[i] = pick(R_PLATE, 0.84 - 0.14 * uI - 0.22 * vI, x, y, 0.04);
          else if (dI > 0.78) pBuf[i] = pick(R_STRIPE, 0.62 - 0.24 * uI - 0.20 * vI, x, y, 0.04);
          else if (dI > 0.66) pBuf[i] = pick(R_PLATE, 0.72 - 0.14 * uI - 0.12 * vI, x, y, 0.04);
          else pBuf[i] = pick(R_PLATE, 0.44 - 0.12 * uI, x, y, 0.04);
        } else {
          pBuf[i] = pick(R_PLATE, 0.40 - 0.22 * uO - 0.16 * vO, x, y, 0.05);
        }
      }
    }
  }
  stampLayer(pMask, pBuf, hex("#82756a"), hex("#3a2f2e"), 116);

  // Twirled bright golden al-dente spaghetti bed framing the meat sauce
  const nMask = new Uint8Array(N * N);
  const nBuf = new Uint32Array(N * N);
  for (let y = 72; y <= 118; y++) {
    for (let x = 34; x <= 130; x++) {
      const u = (x - 82) / 45, v = (y - 95) / 22;
      if (u * u + v * v <= 1) { nMask[y * N + x] = 1; nBuf[y * N + x] = hex("#996c1f"); }
    }
  }
  function strand(cx, cy, rx, ry, a0, a1, r, boost = 0) {
    const steps = Math.max(48, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 3));
    for (let s = 0; s <= steps; s++) {
      const a = a0 + (a1 - a0) * s / steps;
      const sx = cx + Math.cos(a) * rx, sy = cy + Math.sin(a) * ry;
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > r + 0.95) continue;
          const ix = Math.round(sx + dx), iy = Math.round(sy + dy);
          const i = iy * N + ix;
          if (dist > r - 0.15) {
            if (dy > 0) { nMask[i] = 1; nBuf[i] = C_CREVICE; }
          } else {
            nMask[i] = 1;
            const ny = dy / r;
            let l = 0.64 - ny * 0.34 - (dx / r) * 0.08 + boost;
            if (ny < -0.25 && ny > -0.7) l += 0.16;
            nBuf[i] = pick(R_PASTA, l, ix, iy, 0.03);
          }
        }
      }
    }
  }
  strand(82, 91, 41, 18.0, Math.PI, Math.PI * 2, 3.2, -0.04);
  strand(82, 85, 36, 15.8, Math.PI * 0.88, Math.PI * 2.12, 3.2, 0.02);
  strand(82, 99, 41, 17.0, 0.0, Math.PI, 3.3, -0.04);
  strand(82, 94, 34, 14.5, -0.2, Math.PI + 0.2, 3.3, 0.04);
  strand(70, 102, 20, 7.6, 0.18, 2.7, 3.0, 0.08);
  strand(95, 101, 20, 7.6, -0.15, 2.6, 3.0, 0.06);
  strand(82, 107, 17, 5.2, 0.3, Math.PI - 0.3, 2.9, 0.10);
  stampLayer(nMask, nBuf, hex("#87591a"), hex("#472a0b"), 98);

  // Chunky deep red-brown Bolognese meat sauce dome + dripping lobes
  const sMask = new Uint8Array(N * N);
  const sBuf = new Uint32Array(N * N);
  const sauceCoords = [];
  const sBlobs = [[82, 81, 32, 19.5], [62, 93, 9.5, 6.2], [86, 96, 10.5, 6.6], [102, 90, 8.2, 5.6]];
  for (let y = 57; y <= 107; y++) {
    for (let x = 44; x <= 122; x++) {
      let best = -999;
      for (let k = 0; k < sBlobs.length; k++) {
        const [bx, by, rx, ry] = sBlobs[k];
        const u = (x - bx) / rx, v = (y - by) / ry;
        const wob = (noise(x * 0.20 + k * 5, y * 0.20) - 0.5) * 0.22;
        const s = 1 - (u * u + v * v) + wob;
        if (s > best) best = s;
      }
      if (best > 0) {
        const i = y * N + x;
        sMask[i] = 1;
        const u = (x - 78) / 33, v = (y - 77) / 21;
        const z = Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, u * u * 0.65 + v * v * 0.65)));
        const meat = Math.sin(x * 0.36 + y * 0.28 + noise(x * 0.22, y * 0.22) * 3.0) * 0.16;
        const n2 = (noise(x * 0.45, y * 0.45) - 0.5) * 0.22;
        let l = 0.44 + 0.42 * (-0.28 * u - 0.34 * v + 0.68 * z) + meat + n2;
        if (v > 0.52) l -= 0.18;
        if (v < 0.12 && l > 0.54) sauceCoords.push(x, y);
        sBuf[i] = pick(R_SAUCE, l, x, y, 0.06);
      }
    }
  }
  const morsels = [[69, 76, 0], [87, 79, 1], [61, 83, 0], [80, 88, 0], [99, 83, 1], [75, 83, 1], [92, 73, 0]];
  for (const [mx, my, kind] of morsels) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx * 0.6 + dy * dy <= 4.2) {
        const i = (my + dy) * N + (mx + dx);
        if (sMask[i]) sBuf[i] = kind ? (dy < 0 ? R_SAUCE[R_SAUCE.length - 1] : R_SAUCE[R_SAUCE.length - 4]) : (dy < 0 ? R_SAUCE[2] : R_SAUCE[0]);
      }
    }
  }
  for (let c = 0; c < 30; c++) {
    const cx = Math.round(58 + hash(c, 7) * 48);
    const cy = Math.round(68 + hash(13, c) * 26);
    const i = cy * N + cx;
    if (!sMask[i]) continue;
    sBuf[i] = C_CHEESE_W;
    if (sMask[i + 1]) sBuf[i + 1] = C_CHEESE_W;
    if (sMask[i + N]) sBuf[i + N] = C_CHEESE_S;
  }
  stampLayer(sMask, sBuf, hex("#4a1414"), hex("#26080b"), 87);

  function buildBasil(sway) {
    const mask = new Uint8Array(N * N);
    const buf = new Uint32Array(N * N);
    const leaves = [
      [74 + sway, 57, 12.2, 6.2, -0.45],
      [92 + sway, 57, 11.8, 6.0, 0.42]
    ];
    for (const [cx, cy, rx, ry, ang] of leaves) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let y = Math.floor(cy - 12); y <= Math.ceil(cy + 12); y++) {
        for (let x = Math.floor(cx - 16); x <= Math.ceil(cx + 16); x++) {
          const dx = x - cx, dy = y - cy;
          const u = (dx * ca + dy * sa) / rx;
          const v = (dy * ca - dx * sa) / ry;
          const d = u * u + v * v;
          if (d <= 1) {
            mask[y * N + x] = 1;
            const vein = Math.abs(v) < 0.14 && Math.abs(u) < 0.72;
            const sideVein = Math.sin(u * 6.5 - Math.abs(v) * 4.0) > 0.75 && Math.abs(u) < 0.65;
            let l = 0.56 - 0.24 * u - 0.28 * v;
            if (vein) l += 0.34;
            else if (sideVein) l += 0.14;
            buf[y * N + x] = pick(R_BASIL, l, x, y, 0.04);
          }
        }
      }
    }
    for (let dy = 0; dy <= 6; dy++) {
      const sx = 82 + Math.round(sway * (1 - dy / 6));
      mask[(59 + dy) * N + sx] = 1;
      buf[(59 + dy) * N + sx] = R_BASIL[1];
      mask[(59 + dy) * N + sx + 1] = 1;
      buf[(59 + dy) * N + sx + 1] = R_BASIL[2];
    }
    const pi = [], pc = [], oi = [];
    for (let y = 43; y <= 71; y++) {
      for (let x = 56; x <= 112; x++) {
        const i = y * N + x;
        if (mask[i]) { pi.push(i); pc.push(buf[i]); continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) oi.push(i);
      }
    }
    return { pi: Int32Array.from(pi), pc: Uint32Array.from(pc), oi: Int32Array.from(oi) };
  }
  const basilStates = [-2, -1, 0, 1, 2].map(buildBasil);
  const C_BASIL_OL = hex("#0f2b16");

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_GL_W = hex("#ffffff");
  const C_GL_WARM = hex("#ffcfb8");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.1 + life * 2.1);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GL_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GL_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    const sw = (f % 48) * 2.4 - 28;
    for (let k = 0; k < sauceCoords.length; k += 2) {
      const x = sauceCoords[k], y = sauceCoords[k + 1];
      const d = (x - 56) + (y - 68) * 0.5 - sw;
      if (d >= 0 && d < 2.8) out[y * N + x] = C_GL_WARM;
    }

    const bs = basilStates[clamp(Math.round((Math.sin(f * Math.PI / 24) + 1) * 2), 0, 4)];
    for (let k = 0; k < bs.oi.length; k++) out[bs.oi[k]] = C_BASIL_OL;
    for (let k = 0; k < bs.pi.length; k++) out[bs.pi[k]] = bs.pc[k];

    mist.fill(0);
    drawSteam(55, 53, 30, f, 0);
    drawSteam(82, 46, 28, f, 2.2);
    drawSteam(110, 56, 29, f, 4.1);
    flushMist();

    const t1 = (f - 10 + 48) % 48;
    if (t1 < 10) star(68, 76, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GL_WARM);
    const t2 = (f - 32 + 48) % 48;
    if (t2 < 9) star(100, 86, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_GL_W);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_bolognese_pasta_hi;
}
]);
