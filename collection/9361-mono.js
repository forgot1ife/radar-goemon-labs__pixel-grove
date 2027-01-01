window.pixelBatch("9361-mono",[
function(){
const sport_golf_ball_tee_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL); // 0=none, 1=ink, 2=paper
  const teeLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  // Generate well-spaced geodesic dimple normals on a unit sphere
  const dimples = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const numPts = 96;
  for (let i = 0; i < numPts; i++) {
    const y = 1 - (i / (numPts - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    dimples.push([Math.cos(th) * rad, y, Math.sin(th) * rad]);
  }

  // Pre-bake static sculpted golf tee (representing classic red painted wood)
  (function bakeTee() {
    const cx = 78;
    const topY = 93, cupBot = 109, tipY = 144;
    const fill = new Uint8Array(TOTAL);
    for (let y = topY; y <= tipY; y++) {
      let hw = 0;
      if (y <= cupBot) {
        const t = (y - topY) / (cupBot - topY);
        hw = 22.5 * Math.pow(1 - t, 0.72) + 6.4 * Math.pow(t, 0.75);
      } else {
        const t = (y - cupBot) / (tipY - cupBot);
        hw = 6.4 * (1 - t * 0.78);
        if (y > tipY - 4) hw *= (tipY - y + 0.8) / 4.8;
      }
      const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / Math.max(1, hw); // -1..1
        let c = 1;
        if (y <= cupBot) {
          const v = (y - topY) / (cupBot - topY);
          // Concave cup shadow directly beneath ball
          if (v < 0.28 && Math.abs(u) < 0.82) {
            c = bay(x, y) < 0.08 ? 2 : 1;
          } else {
            let light = 0.62 - u * 0.34 - v * 0.16;
            if (u > -0.78 && u < -0.34 && v > 0.22 && v < 0.88) light = 0.96; // glossy left band
            else if (u > -0.34 && u < -0.18 && v > 0.35 && v < 0.82) light = 0.22;
            if (u > 0.35 && ((x + y * 2) % 3 === 0)) light -= 0.28;
            if (v > 0.78 && Math.abs(u) < 0.9) light -= 0.22;
            c = bay(x, y) < clamp(light, 0.05, 0.98) ? 2 : 1;
          }
        } else {
          const v = (y - cupBot) / (tipY - cupBot);
          let light = 0.56 - u * 0.36;
          if (u > -0.68 && u < -0.22 && v < 0.82) light = 0.95; // crisp highlight ribbon
          else if (u > 0.28) light = ((x - y) % 3 === 0) ? 0.3 : 0.06;
          if (v < 0.14) light -= 0.35; // collar shadow under cup
          if (v > 0.62 && v < 0.7) light += 0.14; // painted stripe notch
          c = bay(x, y) < clamp(light, 0.06, 0.97) ? 2 : 1;
        }
        put(fill, x, y, c);
      }
    }
    // Outer ink outline (thick 3px on lower/side, crisp cup lip)
    for (let y = topY - 3; y <= tipY + 3; y++) {
      for (let x = cx - 28; x <= cx + 28; x++) {
        const i = y * N + x;
        if (fill[i]) { teeLayer[i] = fill[i]; continue; }
        let hit = false;
        for (let dy = -3; dy <= 3 && !hit; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 7.5 && fill[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) teeLayer[i] = 1;
      }
    }
    // Crisp dark lip separation & inner vertical woodcut highlight trim
    for (let y = topY + 2; y <= cupBot + 1; y++) {
      const t = (y - topY) / (cupBot - topY);
      const hw = 22.5 * Math.pow(1 - t, 0.72) + 6.4 * Math.pow(t, 0.75);
      put(teeLayer, Math.round(cx - hw + 1), y, 1);
      put(teeLayer, Math.round(cx + hw - 1), y, 1);
    }
  })();

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1);
      put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1);
      put(buf, x0 + 1, y0 + i, 1);
    }
    put(buf, x0 - r - 2, y0, 1);
    put(buf, x0 + r + 2, y0, 1);
    put(buf, x0, y0 - r - 2, 1);
    put(buf, x0, y0 + r + 2, 1);
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        if (Math.abs(i) + Math.abs(j) <= (r >= 4 ? 2 : 1)) put(buf, x0 + i, y0 + j, 1);
      }
    }
    for (let i = -r; i <= r; i++) {
      put(buf, x0 + i, y0, 2);
      put(buf, x0, y0 + i, 2);
    }
    if (r >= 4) {
      put(buf, x0 - 1, y0 - 1, 2);
      put(buf, x0 + 1, y0 - 1, 2);
      put(buf, x0 - 1, y0 + 1, 2);
      put(buf, x0 + 1, y0 + 1, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  // Pre-build 7 smooth tilt states with typed arrays for fast ~15ms init & <0.3ms playback
  const ballR = 44;
  const ballFrames = [];
  for (let k = 0; k < 7; k++) {
    const u = k / 6 - 0.5;
    const tilt = u * 0.17;
    const yaw = u * 0.28;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    const tmpX = [], tmpY = [], tmpZ = [];
    for (let i = 0; i < numPts; i++) {
      const dx = dimples[i][0], dy = dimples[i][1], dz = dimples[i][2];
      const z1 = -dx * syaw + dz * cyaw;
      if (z1 < -0.1) continue;
      const x1 = dx * cyaw + dz * syaw;
      tmpX.push(x1 * ct - dy * st);
      tmpY.push(x1 * st + dy * ct);
      tmpZ.push(z1);
    }
    const rLen = tmpX.length;
    const rdimX = Float32Array.from(tmpX);
    const rdimY = Float32Array.from(tmpY);
    const rdimZ = Float32Array.from(tmpZ);

    const sz = (ballR + 4) * 2 + 1;
    const layer = new Uint8Array(sz * sz);
    const mid = ballR + 4;
    const lx = -0.52, ly = -0.56, lz = 0.64;
    const invR = 1 / ballR;
    const rMax2 = (ballR + 2.6) * (ballR + 2.6);
    const rIn2 = (ballR - 0.6) * (ballR - 0.6);

    for (let py = -ballR - 3; py <= ballR + 3; py++) {
      const py2 = py * py;
      const ny = py * invR;
      const rowOff = (py + mid) * sz + mid;
      for (let px = -ballR - 3; px <= ballR + 3; px++) {
        const d2r = px * px + py2;
        if (d2r > rMax2) continue;
        const li = rowOff + px;
        if (d2r >= rIn2) {
          layer[li] = 1;
          continue;
        }
        const nx = px * invR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const ndl = nx * lx + ny * ly + nz * lz;
        let shade = 0;
        let density = 0;
        if (ndl < 0.12) density = clamp((0.12 - ndl) * 1.05, 0, 0.72);
        if (nz < 0.34 && ny > 0.25 && nx > -0.25 && nx < 0.78) density -= (0.34 - nz) * 1.7;
        if (ny > 0.8 && Math.abs(nx) < 0.48) density += 0.2;
        const gx = px + 78, gy = py + 58;
        if (ndl < -0.32 && ((gx - gy) & 3) === 0) density += 0.24;

        let best = -1, bestIdx = -1;
        for (let i = 0; i < rLen; i++) {
          const dot = nx * rdimX[i] + ny * rdimY[i] + nz * rdimZ[i];
          if (dot > best) { best = dot; bestIdx = i; }
        }
        if (bestIdx >= 0 && best > 0.988) {
          const ox = nx - rdimX[bestIdx], oy = ny - rdimY[bestIdx];
          const rimProj = -(ox * lx + oy * ly);
          const d2 = 1 - best;
          if (ndl > 0.44) {
            if (d2 > 0.004 && d2 < 0.0095 && rimProj > 0.035) shade = 1;
          } else if (ndl > 0.02) {
            if (d2 > 0.001 && d2 < 0.0105 && rimProj > 0.015) shade = 1;
          } else {
            if (d2 < 0.0105 && rimProj > -0.01) shade = 1;
            else if (d2 > 0.0045 && d2 < 0.011 && rimProj < -0.035) shade = 2;
          }
        }
        if (shade === 0) shade = bay(gx, gy) < clamp(density, 0, 0.9) ? 1 : 2;
        const sx = (nx + 0.36) / 0.24;
        const sy = (ny + 0.4) / 0.16;
        if (sx * sx + sy * sy < 1 && best < 0.994) shade = 2;
        layer[li] = shade;
      }
    }
    ballFrames.push({ sz, mid, layer });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(teeLayer);
    const phase = (f / 48) * Math.PI * 2;
    const bx = 78 + Math.round(Math.sin(phase) * 2.5);
    const by = 56 + Math.round(Math.abs(Math.sin(phase)) * 1.2);
    const bf = ballFrames[clamp(Math.round((Math.sin(phase) * 0.5 + 0.5) * 6), 0, 6)];
    const sz = bf.sz, mid = bf.mid, lay = bf.layer;
    for (let y = 0; y < sz; y++) {
      const ty = by + y - mid;
      if (ty < 3 || ty >= N - 3) continue;
      for (let x = 0; x < sz; x++) {
        const v = lay[y * sz + x];
        if (!v) continue;
        const tx = bx + x - mid;
        if (tx >= 3 && tx < N - 3) buf[ty * N + tx] = v;
      }
    }
    // Contact shadow sliver inside tee lip shifting gently with ball rock
    const shOff = bx - 78;
    for (let x = 60 + shOff; x <= 96 + shOff; x++) {
      if (teeLayer[98 * N + x]) buf[98 * N + x] = 1;
      if (teeLayer[99 * N + x] && Math.abs(x - (78 + shOff)) < 14) buf[99 * N + x] = 1;
    }
    // Two crisp twinkling star glints on upper-left glossy shoulder
    const r1 = Math.round(7 * pulse(f, 2, 7, 11, 17));
    if (r1 >= 2) drawSparkle(bx - 21, by - 22, r1);
    const r2 = Math.round(6 * pulse(f, 24, 29, 34, 41));
    if (r2 >= 2) drawSparkle(bx + 26, by - 16, r2);
    const r3 = Math.round(4 * pulse(f, 14, 18, 20, 24));
    if (r3 >= 2) drawSparkle(bx - 13, by - 6, r3);
    // Tiny specular dot on tee left rim
    const r4 = Math.round(4 * pulse(f, 36, 40, 42, 46));
    if (r4 >= 2) drawSparkle(65, 108, r4);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_golf_ball_tee_mono;
},
function(){
const sport_bowling_strike_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  // Smooth bowling pin half-width profile for normalized height v in [0..1] (0=top crown, 1=bottom base)
  function pinWidth(v) {
    if (v <= 0 || v >= 1) return 0;
    if (v < 0.21) {
      const t = (0.21 - v) / 0.21;
      return 0.44 * Math.sqrt(Math.max(0, 1 - t * t));
    }
    if (v < 0.36) {
      const t = (v - 0.21) / 0.15;
      return 0.44 - 0.085 * Math.sin(t * Math.PI * 0.65);
    }
    if (v < 0.48) {
      const t = (v - 0.36) / 0.12;
      return 0.365 + 0.16 * (t * t);
    }
    if (v < 0.72) {
      const t = (v - 0.48) / 0.24;
      return 0.525 + 0.475 * Math.sin(t * Math.PI * 0.5);
    }
    const t = (v - 0.72) / 0.28;
    return 1.0 - 0.42 * Math.pow(t, 1.45);
  }

  // Pre-render a tilted pin sprite into a compact bitmap
  function makePin(pw, ph, angle, glossShift) {
    const pad = 10;
    const sw = Math.ceil(pw * 2 + pad * 2 + 24);
    const sh = Math.ceil(ph + pad * 2 + 12);
    const pivX = sw / 2;
    const pivY = sh - pad - 4;
    const fill = new Uint8Array(sw * sh);
    const sprite = new Uint8Array(sw * sh);
    const ca = Math.cos(-angle), sa = Math.sin(-angle);

    for (let y = 2; y < sh - 2; y++) {
      for (let x = 2; x < sw - 2; x++) {
        // Transform pixel into upright pin space (pivoted at base center)
        const dx = x - pivX, dy = y - pivY;
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;
        const v = 1 + ly / ph;
        if (v < 0.005 || v > 1.0) continue;
        // Slight rounded elliptical bottom curve
        const hw = pinWidth(v) * pw;
        if (Math.abs(lx) > hw) continue;
        const baseCurve = 0.025 * (1 - (lx / Math.max(1, hw)) * (lx / Math.max(1, hw)));
        if (v > 0.97 + baseCurve) continue;

        const u = lx / Math.max(1, hw); // -1..1
        // Classic double curved red neck bands (v ~ 0.29..0.33 and 0.36..0.40)
        const curve = 0.022 * (1 - u * u);
        const s1 = (v - curve) > 0.295 && (v - curve) < 0.342;
        const s2 = (v - curve) > 0.372 && (v - curve) < 0.418;
        let c = 2;
        if (s1 || s2) {
          // Dark engraved stripe with crisp left glossy break
          let d = 0.86;
          if (u > -0.58 && u < -0.24) d = 0.04; // shining porcelain highlight cuts across stripe!
          else if (u < -0.58) d = 0.68;
          else if (u > 0.42) d = 0.96;
          c = bay(x, y) < d ? 1 : 2;
        } else {
          // Crisp gleaming white body with engraved contour shading on right flank
          let d = 0.0;
          if (u > 0.22) d = (u - 0.22) * 0.65;
          if (u > 0.56) d += (u - 0.56) * 0.52;
          // Woodcut vertical ink hatching lines along deep right shade
          if (u > 0.48 && (Math.round(lx) & 3) === 0 && v > 0.14 && v < 0.95) d += 0.35;
          // Soft bottom base rounding shadow
          if (v > 0.86) d += (v - 0.86) * 2.2;
          // Faint concave neck shadow band
          if (v > 0.24 && v < 0.46 && u > 0.15) d += 0.14;
          // Left specular gleam ribbon + animated sweep highlight
          const sweep = v - glossShift;
          if (u > -0.62 && u < -0.22 && v > 0.09 && v < 0.88) d = 0.0;
          if (Math.abs(sweep) < 0.055 && u > -0.82 && u < 0.18) d = 0.0;
          c = bay(x, y) < clamp(d, 0, 0.95) ? 1 : 2;
        }
        // Thin dark rim line right at the bottom edge of base
        if (v > 0.96 + baseCurve) c = 1;
        fill[y * sw + x] = c;
      }
    }

    // Thick clean ink contour (3px rounded outline)
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const i = y * sw + x;
        if (fill[i]) { sprite[i] = fill[i]; continue; }
        let hit = false;
        for (let dy = -3; dy <= 3 && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= sh) continue;
          for (let dx = -3; dx <= 3; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= sw) continue;
            if (dx * dx + dy * dy <= 7.5 && fill[ny * sw + nx]) { hit = true; break; }
          }
        }
        if (hit) sprite[i] = 1;
      }
    }
    return { sw, sh, pivX: Math.round(pivX), pivY: Math.round(pivY), sprite };
  }

  function blit(p, bx, by) {
    const ox = Math.round(bx) - p.pivX;
    const oy = Math.round(by) - p.pivY;
    for (let y = 0; y < p.sh; y++) {
      const ty = oy + y;
      if (ty < 3 || ty >= N - 3) continue;
      for (let x = 0; x < p.sw; x++) {
        const v = p.sprite[y * p.sw + x];
        if (!v) continue;
        const tx = ox + x;
        if (tx >= 3 && tx < N - 3) buf[ty * N + tx] = v;
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    put(buf, x0 - r - 2, y0, 1); put(buf, x0 + r + 2, y0, 1);
    put(buf, x0, y0 - r - 2, 1); put(buf, x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
    if (r >= 4) {
      put(buf, x0 - 1, y0 - 1, 2); put(buf, x0 + 1, y0 - 1, 2);
      put(buf, x0 - 1, y0 + 1, 2); put(buf, x0 + 1, y0 + 1, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  // Pre-bake 9 quantized sway frames for fast init (<15ms) & smooth runtime speed
  const backAngles = [];
  const frontAngles = [];
  for (let i = 0; i < 9; i++) {
    const a = ((i - 4) / 4) * 0.085;
    backAngles.push(a);
    frontAngles.push(a * 0.72);
  }
  const backCache = backAngles.map(a => makePin(20.5, 108, a, -1));
  const frontCache = frontAngles.map(a => makePin(23.5, 120, a, -1));

  function idxAngle(rad) {
    return clamp(Math.round((rad / 0.085) * 4 + 4), 0, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const aL = Math.sin(ph - 0.5) * 0.082;
    const aR = Math.sin(ph + 2.4) * 0.082;
    const aC = Math.sin(ph + 0.8) * 0.055;
    const bobC = Math.round(Math.abs(Math.sin(ph * 2)) * 2);

    // Subtle crisp elliptical floor shadow base plate unifying the triangle trio
    for (let y = 131; y <= 145; y++) {
      for (let x = 26; x <= 130; x++) {
        const u = (x - 78) / 51, v = (y - 138) / 6.5;
        if (u * u + v * v <= 1 && ((x + y) & 1) === 0 && (u * u + v * v > 0.25 || bay(x, y) < 0.75)) {
          buf[y * N + x] = 1;
        }
      }
    }

    blit(backCache[idxAngle(aL)], 46, 129);
    blit(backCache[idxAngle(aR)], 110, 129);
    blit(frontCache[idxAngle(aC)], 78, 141 - bobC);

    // Glint highlight sweep dot gliding down left glossy shoulder of front pin
    const gP = ((f + 8) % 48) / 48;
    if (gP < 0.55) {
      const gy = 30 + gP * 145;
      const gx = 68 - Math.sin(gP * Math.PI) * 5;
      const r = Math.round(6 * Math.sin((gP / 0.55) * Math.PI));
      sparkle(gx, gy, r);
    }
    const rL = Math.round(6 * pulse(f, 4, 9, 13, 19));
    if (rL >= 2) sparkle(36, 48, rL);
    const rR = Math.round(6 * pulse(f, 26, 31, 35, 41));
    if (rR >= 2) sparkle(121, 56, rR);
    const rT = Math.round(5 * pulse(f, 16, 20, 23, 28));
    if (rT >= 2) sparkle(72, 22, rT);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_bowling_strike_mono;
},
function(){
const sport_boxing_gloves_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const cordLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.2;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Static hanging cotton rope loop & bow knot at top
  (function bakeLoop() {
    const fill = new Uint8Array(TOTAL);
    // Circular hanger loop
    const cx = 78, cy = 32, rx = 20, ry = 18;
    for (let a = 0; a < 180; a++) {
      const th = (a / 180) * Math.PI * 2;
      const x = cx + Math.cos(th) * rx;
      const y = cy + Math.sin(th) * ry;
      const shade = Math.sin(th * 6) > 0.25 ? 2 : 1;
      thickLine(fill, x, y, x, y, 2.3, 2);
      if (shade === 1) put(fill, Math.round(x), Math.round(y), 1);
    }
    // Small bow knot loops
    thickLine(fill, 78, 50, 62, 57, 2.2, 2);
    thickLine(fill, 78, 50, 94, 57, 2.2, 2);
    thickLine(fill, 78, 50, 72, 65, 2.0, 2);
    thickLine(fill, 78, 50, 84, 65, 2.0, 2);
    // Center knot bead
    for (let dy = -4; dy <= 4; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx / 25 + dy * dy / 16 <= 1) put(fill, 78 + dx, 50 + dy, bay(dx + 8, dy + 8) < 0.72 ? 2 : 1);
    }
    outlineLayer(fill, cordLayer, 2.2, 50, 8, 106, 72);
  })();

  // Build one rich engraved leather boxing glove facing downward/inward
  // side = -1 (left glove), +1 (right glove)
  function renderGlove(dst, side, pivX, pivY, angle) {
    tmp.fill(0);
    const ca = Math.cos(angle), sa = Math.sin(angle);
    // Transform local glove coordinates (origin at cuff top center) into screen
    // Local space: y goes 0 (cuff top) -> 76 (knuckles bottom), x inward toward +side
    const fill = new Uint8Array(TOTAL);

    for (let y = 38; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - pivX, dy = y - pivY;
        // Inverse rotate
        const lx0 = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        // Flip x symmetrically for right glove so side=-1 is left glove, side=+1 mirrors
        const lx = lx0 * (-side); // +lx points inward toward center knot!

        // Cuff: ly in [0..22], lx in [-17..17]
        let hitPart = 0; // 1=cuff, 2=palm/fist, 3=thumb, 4=lacePanel
        let shadeVal = 0.5;
        let isWhiteGlint = false;

        if (ly >= -2 && ly <= 22 && Math.abs(lx) <= 16.5 - ly * 0.08) {
          hitPart = 1;
          const u = lx / 16;
          const v = ly / 22;
          // Recessed darker lacing slit on front center of cuff
          if (Math.abs(lx) < 5.5 && ly > 4 && ly < 19) {
            hitPart = 4;
            shadeVal = 0.14;
          } else {
            // Cylindrical leather cuff shading with crisp light left sheen
            shadeVal = 0.44 - (lx0 / 16) * 0.25;
            if (u < -0.25 && u > -0.68 && v > 0.12 && v < 0.85) shadeVal = 0.82;
            if (v > 0.8 || v < 0.12) shadeVal -= 0.18;
          }
        }

        // Main plump rounded fist bulb: center (lx=-4, ly=49), rx=25, ry=31
        const fx = (lx + 4) / 25.5;
        const fy = (ly - 49) / 31.5;
        const fd = fx * fx + fy * fy;
        if (fd <= 1) {
          hitPart = 2;
          const fz = Math.sqrt(Math.max(0, 1 - fd));
          // Directional lighting from upper-left in SCREEN space
          const sx = fx * (-side) * ca - fy * sa;
          const sy = fx * (-side) * sa + fy * ca;
          const ndl = clamp(-0.52 * sx - 0.58 * sy + 0.64 * fz, 0, 1);
          // Classic dark-red glossy leather mapped to rich 1-bit tonal scale (0.08..0.85)
          shadeVal = 0.06 + Math.pow(ndl, 1.35) * 0.64;
          // Sweeping bold crescent specular shine on upper-left of fist
          const hx = (sx + 0.38) / 0.22;
          const hy = (sy + 0.32) / 0.42;
          if (hx * hx + hy * hy < 1 && fd < 0.72) isWhiteGlint = true;
          // Crisp secondary rim catchlight along knuckle curve
          if (fd > 0.64 && fd < 0.76 && sy < -0.05 && sx < 0.15) isWhiteGlint = true;
          // Diagonal woodcut leather grain hatch in deeper lower shadow
          if (ndl < 0.34 && ((Math.round(lx0) - Math.round(ly)) % 3 === 0)) shadeVal -= 0.18;
          // Knuckle seam groove curves near bottom
          const kCurve = Math.abs(ly - (62 + Math.sin(fx * 2.1) * 3.5));
          if (kCurve < 1.2 && Math.abs(fx) < 0.68) shadeVal = 0.04;
        }

        // Curved inward thumb pad: center (lx=17, ly=46), tilted ellipse
        const tx = (lx - 17) / 10.5;
        const ty = (ly - 46) / 18.5;
        const td = tx * tx + ty * ty;
        if (td <= 1) {
          hitPart = 3;
          const tz = Math.sqrt(Math.max(0, 1 - td));
          const sx = tx * (-side) * ca - ty * sa;
          const sy = tx * (-side) * sa + ty * ca;
          const ndl = clamp(-0.5 * sx - 0.56 * sy + 0.66 * tz, 0, 1);
          shadeVal = 0.1 + Math.pow(ndl, 1.25) * 0.66;
          if (td > 0.76) shadeVal = 0.02; // crisp dark thumb seam separating thumb from fist
          if (tx < -0.15 && tx > -0.58 && ty > -0.55 && ty < 0.18 && td < 0.62) isWhiteGlint = true;
        }

        if (!hitPart) continue;
        let c = isWhiteGlint ? 2 : (bay(x, y) < clamp(shadeVal, 0.03, 0.96) ? 2 : 1);
        // Cuff seam piping rings
        if (hitPart === 1 && (Math.abs(ly - 2) < 1.2 || Math.abs(ly - 20.5) < 1.3)) c = 1;
        // Crisp zig-zag white laces across recessed dark cuff panel
        if (hitPart === 4) {
          const z = (ly - 5) % 4.5;
          if (z < 1.5 || Math.abs(Math.abs(lx) - 3.6) < 0.9) c = 2;
        }
        put(fill, x, y, c);
      }
    }

    // Crisp outer contour outline (2.8px) scoped tightly to glove half
    const xa = side < 0 ? 10 : 72;
    const xb = side < 0 ? 84 : 146;
    outlineLayer(fill, dst, 2.8, xa, 44, xb, 148);
  }

  function drawImpactLines(cx, cy, t) {
    if (t <= 0) return;
    const len = Math.round(6 + 7 * t);
    const gap = Math.round(3 + 4 * t);
    const dirs = [[-0.6, -1], [0.6, -1], [-1, -0.15], [1, -0.15], [-0.55, 1], [0.55, 1]];
    for (const [dx, dy] of dirs) {
      thickLine(buf, cx + dx * gap, cy + dy * gap, cx + dx * (gap + len), cy + dy * (gap + len), 1.9, 1);
      thickLine(buf, cx + dx * (gap + 1), cy + dy * (gap + 1), cx + dx * (gap + len - 1), cy + dy * (gap + len - 1), 0.7, 2);
    }
  }

  // Pre-render 8 quantized swing angles for instant init & runtime speed
  const swingAngles = [];
  const leftSprites = [];
  const rightSprites = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 7) * 0.22 - 0.05; // -0.05 (knocking inward!) to +0.17 (swung apart)
    swingAngles.push(a);
    const lBuf = new Uint8Array(TOTAL);
    renderGlove(lBuf, -1, 56, 62, a);
    leftSprites.push(lBuf);
    const rBuf = new Uint8Array(TOTAL);
    renderGlove(rBuf, 1, 100, 62, -a);
    rightSprites.push(rBuf);
  }

  // Extract compact index lists so compositing takes <0.3ms
  function pack(arr) {
    const idx = [], val = [];
    for (let i = 0; i < TOTAL; i++) if (arr[i]) { idx.push(i); val.push(arr[i]); }
    return { idx: Int32Array.from(idx), val: Uint8Array.from(val) };
  }
  const cordPack = pack(cordLayer);
  const leftPacks = leftSprites.map(pack);
  const rightPacks = rightSprites.map(pack);

  function blitPack(p) {
    for (let i = 0; i < p.idx.length; i++) buf[p.idx[i]] = p.val[i];
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    // Two gentle knocks per 48f loop (at f=12 and f=36)
    const ph = (f / 24) * Math.PI * 2;
    const sw = (Math.cos(ph) * 0.5 + 0.5); // 1=apart, 0=knock!
    const qi = clamp(Math.round(sw * 7), 0, 7);

    // Connecting hanging cords from knot (78, 50) to cuff centers
    const ang = swingAngles[qi];
    const lp = [56, 62], rp = [100, 62];
    thickLine(buf, 74, 52, lp[0], lp[1] + 2, 3.0, 1);
    thickLine(buf, 74, 52, lp[0], lp[1] + 2, 1.4, 2);
    thickLine(buf, 82, 52, rp[0], rp[1] + 2, 3.0, 1);
    thickLine(buf, 82, 52, rp[0], rp[1] + 2, 1.4, 2);

    blitPack(cordPack);
    blitPack(leftPacks[qi]);
    blitPack(rightPacks[qi]);

    // Impact burst right between fists at each gentle knock
    const d1 = Math.abs(f - 12), d2 = Math.abs(f - 36);
    const hit = Math.min(d1, d2);
    if (hit < 6) {
      drawImpactLines(78, 108, 1 - hit / 6);
    }
    // Tiny leather gloss sparkle
    if (f >= 4 && f <= 16) sparkle(44 + Math.round(ang * 30), 96, Math.round(5 * Math.sin((f - 4) / 12 * Math.PI)));
    if (f >= 28 && f <= 40) sparkle(108 - Math.round(ang * 30), 92, Math.round(5 * Math.sin((f - 28) / 12 * Math.PI)));

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_boxing_gloves_mono;
},
function(){
const sport_kickboard_swim_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function outlineLayer(src, dst, r) {
    const ri = Math.ceil(r);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25 && src[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Signed distance to rounded kickboard shield shape (wider rounded top, slightly narrower flat-ish base)
  function boardSDF(lx, ly) {
    // lx in [-38..38], ly in [-48..48]
    const w = 36 - Math.max(0, ly + 10) * 0.08 + (ly < -18 ? -Math.pow((-18 - ly) / 30, 2) * 11 : 0);
    const rx = Math.abs(lx) - w;
    const ry = Math.abs(ly) - 43;
    const ox = Math.max(rx, 0), oy = Math.max(ry, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(rx, ry), 0) - 9;
  }

  // Rounded capsule handle cutout near top
  function handleSDF(lx, ly) {
    const dx = Math.max(Math.abs(lx) - 13, 0);
    const dy = ly + 29;
    return Math.hypot(dx, dy) - 6.8;
  }

  function makeBoard(angle) {
    const fill = new Uint8Array(TOTAL);
    const outL = new Uint8Array(TOTAL);
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const cx = 74, cy = 72;
    // Draw extruded right/bottom thickness first (classic 3D EVA foam bevel)
    for (let y = 12; y < 132; y++) {
      for (let x = 18; x < 132; x++) {
        const dx = x - cx - 7, dy = y - cy - 5;
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        if (boardSDF(lx, ly) <= 0) {
          // Cutout inner thickness edge too
          if (handleSDF(lx + 4, ly + 2) <= -1.5 && handleSDF(lx, ly) <= 0) continue;
          // Foam edge hatching: dark-mid engraved vertical texture
          const shade = ((Math.round(lx + ly) % 3) === 0 || bay(x, y) < 0.25) ? 2 : 1;
          put(fill, x, y, shade);
        }
      }
    }
    // Crisp dark lip divider between front face and side extrusion
    for (let y = 12; y < 132; y++) {
      for (let x = 18; x < 132; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const d = boardSDF(lx, ly);
        if (d <= 0) {
          if (handleSDF(lx, ly) <= 0) continue;
          // Front face outer border bevel line
          if (d > -2.3) {
            put(fill, x, y, 1);
            continue;
          }
          // Inner handle lip bevel
          if (handleSDF(lx, ly) < 2.2) {
            put(fill, x, y, 1);
            continue;
          }
          // Stylized swimming board wave stripes across the front face
          const w1 = -4 + Math.sin((lx + 18) * 0.085) * 6.5;
          const w2 = 12 + Math.sin((lx + 18) * 0.085 + 0.3) * 6.5;
          const w3 = 27 + Math.sin((lx + 18) * 0.085 + 0.6) * 5.0;
          let c = 2;
          if (ly < w1) {
            // Light airy top foam with tiny crisp stipple near edges
            const dens = 0.04 + clamp((lx + 26) / 68, 0, 1) * 0.12 + (ly < -36 ? 0 : 0.02);
            c = bay(x, y) < dens ? 1 : 2;
          } else if (ly < w2) {
            // Pure gleaming white wave ribbon
            c = (Math.abs(ly - w1) < 1.6 || Math.abs(ly - w2) < 1.6) ? 1 : 2;
          } else if (ly < w3) {
            // Rich diagonal hatched ocean wave band
            const stripe = ((Math.round(lx * 0.7 + ly) % 4) === 0);
            c = (stripe || bay(x, y) < 0.28) ? 1 : 2;
            if (Math.abs(ly - w2) < 1.4 || Math.abs(ly - w3) < 1.4) c = 1;
          } else {
            // Deep patterned lower foam base
            c = bay(x, y) < 0.48 ? 1 : 2;
          }
          // Crisp vertical highlight streak on left edge of board
          if (lx > -30 && lx < -23 && ly > -32 && ly < 26) c = 2;
          put(fill, x, y, c);
        }
      }
    }
    outlineLayer(fill, outL, 2.8);
    // Pack for instant playback
    const idx = [], val = [];
    for (let i = 0; i < TOTAL; i++) if (outL[i]) { idx.push(i); val.push(outL[i]); }
    return { idx: Int32Array.from(idx), val: Uint8Array.from(val) };
  }

  // Pre-bake 12 subtle rocking angles around -0.22 rad
  const boards = [];
  for (let k = 0; k < 12; k++) {
    const a = -0.21 + (k / 11 - 0.5) * 0.16;
    boards.push(makeBoard(a));
  }

  // Animated curled splash wave along the bottom
  function drawWave(f) {
    const ph = (f / 48) * Math.PI * 2;
    const fill = new Uint8Array(TOTAL);
    for (let x = 14; x <= 142; x++) {
      const edgeTaper = Math.sin(clamp((x - 14) / 128, 0, 1) * Math.PI);
      const u = (x - 14) / 128;
      // Rolling double crest wave silhouette
      const crest = 113
        - Math.sin(u * Math.PI * 3.1 - ph) * 8.5 * edgeTaper
        - Math.pow(Math.max(0, Math.sin(u * Math.PI * 2.1 + ph * 0.5)), 2) * 5.0 * edgeTaper;
      const bot = 132 + Math.sin(u * Math.PI) * 11;
      for (let y = Math.floor(crest); y <= Math.ceil(bot); y++) {
        if (y < 92 || y > 148) continue;
        const depth = (y - crest) / Math.max(1, bot - crest);
        let c = 2;
        if (depth < 0.22) {
          c = 2; // crisp snowy white curling foam crest!
        } else if (depth < 0.28) {
          c = 1; // crisp ink foam lip line
        } else if (depth < 0.62) {
          // Woodblock wave contour shading lines
          const rip = Math.sin(x * 0.14 - ph + y * 0.22);
          c = (rip > 0.35 || bay(x, y) < 0.32) ? 1 : 2;
        } else {
          // Deep shaded water trough
          c = bay(x, y) < 0.72 ? 1 : 2;
          if (((x - y) % 5 === 0) && depth < 0.85) c = 2;
        }
        put(fill, x, y, c);
      }
    }
    outlineLayer(fill, buf, 2.6);
  }

  function drawDroplet(cx, cy, r) {
    if (r < 1.5) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    const ri = Math.ceil(r + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const shape = dx * dx + (dy > 0 ? dy * dy : (dy * 1.4) * (dy * 1.4));
        if (shape <= (r + 1.8) * (r + 1.8)) {
          put(buf, x0 + dx, y0 + dy, shape <= r * r * 0.75 ? 2 : 1);
        }
      }
    }
    put(buf, x0 - 1, y0 - 1, 2);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  const drops = [
    { bx: 24, by: 96, vx: -16, vy: -26, lag: 0, sz: 3.4 },
    { bx: 32, by: 102, vx: -10, vy: -18, lag: 16, sz: 2.6 },
    { bx: 128, by: 94, vx: 14, vy: -28, lag: 8, sz: 3.6 },
    { bx: 122, by: 102, vx: 11, vy: -16, lag: 28, sz: 2.6 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const qi = clamp(Math.round((Math.sin(ph) * 0.5 + 0.5) * 11), 0, 11);
    const bob = Math.round(Math.sin(ph * 2) * 3.2);
    const b = boards[qi];
    for (let i = 0; i < b.idx.length; i++) {
      const idx = b.idx[i];
      const y = ((idx / N) | 0) + bob;
      const x = idx % N;
      if (y >= 3 && y < N - 3) buf[y * N + x] = b.val[i];
    }

    drawWave(f);

    // Water droplets popping gracefully into arcs
    for (const d of drops) {
      const t = ((f + d.lag) % 24) / 24;
      const x = d.bx + d.vx * t;
      const y = d.by + d.vy * t + 34 * t * t;
      const r = d.sz * Math.sin(t * Math.PI);
      drawDroplet(x, y, r);
    }

    // Sparkle glints on wet kickboard & spray
    const s1 = Math.round(5 * Math.max(0, Math.sin((f / 48) * Math.PI * 4)));
    if (s1 >= 2) sparkle(42, 42 + bob, s1);
    const s2 = Math.round(6 * Math.max(0, Math.sin(((f + 12) / 48) * Math.PI * 4)));
    if (s2 >= 2) sparkle(128, 72, s2);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_kickboard_swim_mono;
},
function(){
const sport_skate_board_blue_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Classic 3/4 underside-tilted skateboard deck with upturned nose & tail
  // u in [-1..1] along length, v in [-1..1] across width
  function deckCenterY(u) {
    // Sloped subtly right-upward (-13deg) with upturned nose/tail rockers
    const slope = -11 * u;
    const kick = Math.max(0, Math.abs(u) - 0.56);
    return 69 + slope - kick * kick * 46;
  }

  const deckLayer = new Uint8Array(TOTAL);
  (function bakeDeck() {
    const fill = new Uint8Array(TOTAL);
    // Draw underside blue graphic plane + maple edge thickness
    const xStart = 18, xEnd = 138;
    for (let x = xStart; x <= xEnd; x++) {
      const u = (x - 78) / 60;
      const au = Math.abs(u);
      if (au > 1) continue;
      // Smooth rounded popsicle nose/tail taper
      const halfW = au < 0.72 ? 15.5 : 15.5 * Math.sqrt(Math.max(0, 1 - Math.pow((au - 0.72) / 0.28, 2)));
      const cy = deckCenterY(u);
      const yTop = cy - halfW * 0.48;
      const yBot = cy + halfW * 0.85;
      // Side thickness (plywood rim)
      for (let y = Math.floor(yTop - 5.5); y <= Math.ceil(yBot); y++) {
        if (y < yTop) {
          // Top grip-tape lip edge visible slightly along top rim
          const t = (y - (yTop - 5.5)) / 5.5;
          put(fill, x, y, t < 0.48 ? 1 : 2);
          continue;
        }
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        // Underside of deck: bold graphic mid-dark engraved tone (representing bright blue deck!)
        let d = 0.24 + v * 0.16;
        // Bold dynamic white/light racing chevrons along deck length
        const stripe = ((u * 5.2 + v * 1.4) + 10) % 2.1;
        if (stripe < 0.34 && au < 0.84) d = 0.94;
        else if (stripe < 0.44 && au < 0.84) d = 0.08;
        // Crisp dark lower underside edge
        if (v > 0.78) d -= 0.18;
        // Glossy rim specular sweep along top curve
        if (v < 0.22) d = 0.88;
        // Crosshatch texture on shaded blue body
        if (d < 0.6 && ((x + y) & 3) === 0) d -= 0.12;
        const c = bay(x, y) < clamp(d, 0.04, 0.96) ? 2 : 1;
        put(fill, x, y, c);
      }
      // Crisp dark dividing edge along plywood rim
      put(fill, x, Math.round(yTop), 1);
      put(fill, x, Math.round(yTop + 1), 1);
    }
    outlineLayer(fill, deckLayer, 2.8, 12, 40, 144, 100);
  })();

  // Draw metal T-truck + mounting plate beneath deck
  function drawTruck(dst, ax, ay, by) {
    const fill = new Uint8Array(TOTAL);
    // Mounting plate flush against underside
    thickLine(fill, ax - 10, ay + 2, ax + 10, ay - 2, 3.2, 2);
    // Kingpin & central hanger body
    thickLine(fill, ax - 1, ay + 2, ax + 4, by - 2, 4.5, 2);
    thickLine(fill, ax + 1, ay + 4, ax + 5, by - 3, 1.4, 1);
    // Axle connecting back wheel and front wheel
    thickLine(fill, ax - 8, by - 5, ax + 10, by + 3, 2.8, 2);
    outlineLayer(fill, dst, 2.0, ax - 18, ay - 8, ax + 20, by + 12);
  }

  // Draw bright light-toned urethane wheel (representing yellow wheels!) with spinning spokes
  function drawWheel(dst, cx, cy, r, spin, isBack) {
    const fill = new Uint8Array(TOTAL);
    const rx = r * 0.92, ry = r;
    const ri = Math.ceil(r + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const u = dx / rx, v = dy / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const d = Math.sqrt(d2);
          let c = 2; // bright yellow->white urethane!
          if (isBack) {
            c = bay(cx + dx, cy + dy) < (d > 0.72 ? 0.35 : 0.72) ? 2 : 1;
          } else {
            // Subtle curved cylindrical shading around rim
            const ndl = clamp(-0.48 * u - 0.52 * v + 0.72 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
            c = bay(cx + dx, cy + dy) < (0.45 + ndl * 0.65) ? 2 : 1;
            if (d > 0.84) c = 1; // crisp tire lip bevel
            // Spinning hub spokes (4 crisp rotating ticks!)
            if (d > 0.25 && d < 0.74) {
              const ang = Math.atan2(dy, dx) - spin;
              const spoke = Math.abs(Math.sin(ang * 2));
              if (spoke < 0.24) c = 1;
            }
            // Center axle nut ring
            if (d < 0.3) c = 1;
            if (d < 0.14) c = 2;
          }
          put(fill, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
    outlineLayer(fill, dst, 2.2, cx - ri - 3, cy - ri - 3, cx + ri + 3, cy + ri + 3);
  }

  function pack(arr) {
    const idx = [], val = [];
    for (let i = 0; i < TOTAL; i++) if (arr[i]) { idx.push(i); val.push(arr[i]); }
    return { idx: Int32Array.from(idx), val: Uint8Array.from(val) };
  }
  const deckPack = pack(deckLayer);

  const backTruck = new Uint8Array(TOTAL);
  drawTruck(backTruck, 44, 79, 98);
  drawTruck(backTruck, 102, 68, 86);
  const truckPack = pack(backTruck);

  // Precompute 12 wheel spin phases for crisp fast playback
  const spinPacks = [];
  for (let s = 0; s < 12; s++) {
    const spin = (s / 12) * Math.PI * 0.5;
    const wl = new Uint8Array(TOTAL);
    // Back pair (offset slightly up-left behind hanger)
    drawWheel(wl, 36, 94, 11.5, spin, true);
    drawWheel(wl, 94, 83, 11.5, spin, true);
    // Front pair (prominent bright spinning yellow->white urethane wheels!)
    drawWheel(wl, 55, 104, 13.5, spin, false);
    drawWheel(wl, 113, 93, 13.5, spin, false);
    spinPacks.push(pack(wl));
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 5.5 + 1); // lively rolling bounce!
    const spinIdx = f % 12;

    // Ground contact shadow ellipse stretching subtly as board bounces
    const shScale = 1 - clamp((bob + 5) / 28, 0, 0.35);
    const rx = Math.round(48 * shScale), ry = Math.round(5.5 * shScale);
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1 && ((dx + dy) & 1) === 0 && (d > 0.35 || bay(dx + 78, dy + 125) < 0.72)) {
          put(buf, 78 + dx, 125 + dy, 1);
        }
      }
    }

    function blitY(p, dy) {
      for (let i = 0; i < p.idx.length; i++) {
        const id = p.idx[i];
        const y = ((id / N) | 0) + dy;
        const x = id % N;
        if (y >= 3 && y < N - 3) buf[y * N + x] = p.val[i];
      }
    }

    blitY(deckPack, bob);
    blitY(truckPack, bob);
    blitY(spinPacks[spinIdx], bob);

    // Dynamic dashed speed lines zipping behind the skateboard
    const dashOff = (f * 3) % 18;
    for (const [lx, ly, len] of [[18, 92, 16], [26, 108, 22], [12, 76, 12]]) {
      const sx = lx - (dashOff % 6);
      thickLine(buf, sx, ly + Math.round(bob * 0.4), sx + len, ly - Math.round(len * 0.16) + Math.round(bob * 0.4), 1.4, 1);
    }

    // Bright glint sparkle near nose and spinning front wheel
    const r1 = Math.round(6 * Math.max(0, Math.sin((f / 24) * Math.PI * 2)));
    if (r1 >= 2) sparkle(128, 42 + bob, r1);
    const r2 = Math.round(5 * Math.max(0, Math.sin(((f + 12) / 24) * Math.PI * 2)));
    if (r2 >= 2) sparkle(48, 92 + bob, r2);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_skate_board_blue_mono;
},
function(){
const sport_whistle_silver_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r) {
    const ri = Math.ceil(r);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25 && src[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Thick braided dark neck strap lanyard draped beneath whistle (red -> engraved dark braid)
  const cordLayer = new Uint8Array(TOTAL);
  (function bakeLanyard() {
    const fill = new Uint8Array(TOTAL);
    const cx = 60, cy = 109, rx = 21, ry = 23;
    for (let y = 78; y <= 138; y++) {
      for (let x = 32; x <= 88; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.hypot(u, v);
        if (d >= 0.73 && d <= 1.18) {
          const ang = Math.atan2(v, u);
          // Classic woven red strap look: dark mid-tone with crisp diamond cross-stitch braid!
          const weave = Math.sin(ang * 18) * Math.cos((d - 0.95) * 14);
          let dens = 0.28;
          if (weave > 0.32) dens = 0.88;
          else if (d < 0.82 || d > 1.09) dens = 0.08;
          else if (v < -0.15) dens += 0.14;
          put(fill, x, y, bay(x, y) < dens ? 2 : 1);
        }
      }
    }
    outlineLayer(fill, cordLayer, 2.4);
  })();

  // Build chrome metal referee whistle tilted by angle around barrel center (62, 54)
  function makeWhistle(ang) {
    const fill = new Uint8Array(TOTAL);
    const dst = new Uint8Array(TOTAL);
    const cx = 62, cy = 53;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);

    // Split lanyard ring & swivel lug hanging at bottom of barrel
    for (let y = 70; y <= 92; y++) {
      for (let x = 40; x <= 58; x++) {
        const d = Math.hypot((x - 48) / 7.5, (y - 80) / 8.5);
        if (d >= 0.56 && d <= 1.15) put(fill, x, y, d < 0.85 ? 2 : 1);
      }
    }

    for (let y = 14; y < 96; y++) {
      for (let x = 18; x < 120; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;

        // Round chamber barrel (radius 26)
        const dBarrel = Math.hypot(lx, ly) - 26;
        // Mouthpiece jutting right-upward from barrel (lx: 12..46, sloping up)
        const mpTop = -23 - (lx - 13) * 0.23;
        const mpBot = -3 - (lx - 13) * 0.42;
        const inMouth = lx >= 6 && lx <= 45 && ly >= mpTop && ly <= mpBot;
        // Crisp triangular wedge flare joining mouth underside to chamber
        const inBridge = lx >= 10 && lx <= 28 && ly >= -4 && ly <= 15 - (lx - 10) * 0.9;
        // Back eye-tab lug for lanyard split ring
        const inLug = Math.hypot(lx + 23, ly - 15) <= 6.6;

        if (dBarrel > 0 && !inMouth && !inBridge && !inLug) continue;

        // Rectangular fipple sound slot cut cleanly into top seam
        if (lx >= 14 && lx <= 27 && ly >= mpTop + 1 && ly <= mpTop + 7.2) {
          put(fill, x, y, 1);
          continue;
        }
        // Dark hollow opening at mouthpiece tip edge
        if (lx >= 40.5 && lx <= 45 && ly >= mpTop + 2 && ly <= mpBot - 2) {
          put(fill, x, y, 1);
          continue;
        }

        // High-contrast 1-bit polished chrome reflection bands!
        let c = 2;
        if (dBarrel <= 0) {
          const nx = lx / 26, ny = ly / 26;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const band = ny + 0.14 * Math.sin(nx * 2.2);
          if (band < -0.24) {
            c = 2;
            if (ny < -0.78 && Math.abs(nx) < 0.48) c = 1;
          } else if (band < 0.04) {
            c = bay(x, y) < (band > -0.1 ? 0.1 : 0.32) ? 2 : 1;
          } else if (band < 0.35) {
            c = 2;
          } else {
            let dens = 0.25 + (1 - nz) * 0.45;
            if (ny > 0.72) dens = 0.78;
            c = bay(x, y) < dens ? 2 : 1;
          }
          const rNorm = Math.hypot(nx, ny);
          if (rNorm > 0.62 && rNorm < 0.68 && nx < 0.45) c = 1;
          if (Math.hypot(nx + 0.12, ny - 0.05) < 0.15) c = 1;
          if (Math.hypot(nx + 0.15, ny - 0.02) < 0.07) c = 2;
          if (Math.hypot(lx + 11, ly + 11) < 6.5) c = 2;
        } else {
          const v = (ly - mpTop) / Math.max(1, mpBot - mpTop);
          if (v < 0.4) c = 2;
          else if (v < 0.6) c = bay(x, y) < 0.16 ? 2 : 1;
          else c = bay(x, y) < 0.62 ? 2 : 1;
          if (lx > 37 && lx < 40) c = 1;
        }
        put(fill, x, y, c);
      }
    }

    const ex = Math.round(cx + (-23) * Math.cos(ang) - 15 * Math.sin(ang));
    const ey = Math.round(cy + (-23) * Math.sin(ang) + 15 * Math.cos(ang));
    put(fill, ex, ey, 1); put(fill, ex + 1, ey, 1); put(fill, ex, ey + 1, 1);

    outlineLayer(fill, dst, 2.7);
    const idx = [], val = [];
    for (let i = 0; i < TOTAL; i++) if (dst[i]) { idx.push(i); val.push(dst[i]); }
    return { idx: Int32Array.from(idx), val: Uint8Array.from(val) };
  }

  const poses = [0.0, -0.04, -0.09, -0.05, 0.02, -0.06].map(makeWhistle);

  function pack(arr) {
    const idx = [], val = [];
    for (let i = 0; i < TOTAL; i++) if (arr[i]) { idx.push(i); val.push(arr[i]); }
    return { idx: Int32Array.from(idx), val: Uint8Array.from(val) };
  }
  const cordPack = pack(cordLayer);

  // Bold black-outlined white curved soundwave arcs ("PEEEET!") shooting right from mouthpiece
  function drawSoundArc(cx, cy, rad, span, thick) {
    const steps = Math.max(12, Math.ceil(rad * span * 2.5));
    for (let pass = 0; pass < 2; pass++) {
      const rr = pass === 0 ? thick + 1.6 : thick;
      const col = pass === 0 ? 1 : 2;
      for (let i = 0; i <= steps; i++) {
        const a = -0.35 - span * 0.5 + (i / steps) * span;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        thickLine(buf, px, py, px, py, rr, col);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    // Crisp energetic blow pulse twice every 48 frames
    const local = f % 24;
    const vib = local < 14 ? Math.round(Math.sin(f * 2.1) * 1.3) : 0;
    const poseIdx = local < 14 ? (f % 6) : 0;

    for (let i = 0; i < cordPack.idx.length; i++) buf[cordPack.idx[i]] = cordPack.val[i];
    const wp = poses[poseIdx];
    for (let i = 0; i < wp.idx.length; i++) {
      const id = wp.idx[i];
      const y = ((id / N) | 0) + vib;
      const x = id % N;
      if (y >= 3 && y < N - 3) buf[y * N + x] = wp.val[i];
    }

    // Expanding soundwave arcs burst cleanly outward from mouthpiece tip (105, 34)
    for (let w = 0; w < 3; w++) {
      const t = (local - w * 4) / 14;
      if (t >= 0 && t <= 1) {
        const rad = 9 + t * 18;
        const span = 0.65 + t * 0.45;
        const thick = 2.2 * (1 - t * 0.45);
        drawSoundArc(105, 34 + vib, rad, span, thick);
      }
    }

    // Crisp metallic shine glint on upper barrel
    const s1 = Math.round(6 * Math.max(0, Math.sin((f / 24) * Math.PI * 2)));
    if (s1 >= 2) sparkle(44, 34 + vib, s1);
    const s2 = Math.round(5 * Math.max(0, Math.sin(((f + 12) / 24) * Math.PI * 2)));
    if (s2 >= 2) sparkle(82, 58 + vib, s2);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_whistle_silver_mono;
},
function(){
const sport_stopwatch_gold_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const baseLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  const CX = 78, CY = 86, R_OUT = 53, R_BEZ = 47, R_DIAL = 41;

  // Bake static ornate gold watch case, knurled crown, oval bow ring, and crisp blank porcelain dial (NO text!)
  (function bakeWatch() {
    const fill = new Uint8Array(TOTAL);
    // Top oval bow hanging ring
    for (let y = 10; y <= 32; y++) {
      for (let x = 62; x <= 94; x++) {
        const u = (x - CX) / 14.5, v = (y - 20.5) / 8.5;
        const d = Math.hypot(u, v);
        if (d >= 0.72 && d <= 1.15) {
          put(fill, x, y, bay(x, y) < (u + v < 0.2 ? 0.92 : 0.35) ? 2 : 1);
        }
      }
    }
    // Winding crown stem neck
    for (let y = 26; y <= 38; y++) {
      for (let x = 70; x <= 86; x++) {
        const u = (x - CX) / 8;
        put(fill, x, y, bay(x, y) < (0.72 - u * 0.38) ? 2 : 1);
      }
    }
    // Wide knurled gold crown knob
    for (let y = 19; y <= 28; y++) {
      for (let x = 66; x <= 90; x++) {
        const knurl = ((x - 66) % 4 === 0) ? 0.14 : (x < 78 ? 0.92 : 0.42);
        put(fill, x, y, bay(x, y) < knurl ? 2 : 1);
      }
    }
    // Watch circular sculpted gold bezel & case
    for (let y = CY - R_OUT; y <= CY + R_OUT; y++) {
      for (let x = CX - R_OUT; x <= CX + R_OUT; x++) {
        const dx = x - CX, dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r > R_OUT) continue;
        if (r > R_DIAL) {
          const ang = Math.atan2(dy, dx);
          // Warm reflective brushed gold metallic ring: alternating bright specular arcs & dark shadow bands
          let light = 0.52 + 0.34 * Math.cos(ang + 2.35) + 0.22 * Math.cos(ang * 2 + 1.1);
          // Step groove separating outer case rim from inner sloped bezel
          if (Math.abs(r - R_BEZ) < 1.3) light = 0.08;
          if (Math.abs(r - (R_DIAL + 1.5)) < 1.2) light = 0.08;
          // Engraved shadow band along outer bottom-right lip
          if (r > R_OUT - 3.2 && dy + dx > 0) light -= 0.32;
          // Crisp highlight reflection along top-left bezel curve
          if (r > R_BEZ + 1.2 && r < R_OUT - 1.5 && dx < 0 && dy < 0) light = Math.max(light, 0.88);
          put(fill, x, y, bay(x, y) < clamp(light, 0.06, 0.96) ? 2 : 1);
        } else {
          // Pure crisp white porcelain dial with tiny delicate top-inner lip shadow
          let c = 2;
          if (r > R_DIAL - 2.4 && dy < -dx * 0.4) c = bay(x, y) < 0.22 ? 1 : 2;
          put(fill, x, y, c);
        }
      }
    }
    outlineLayer(fill, baseLayer, 3.0);

    // Draw 60 fine minute ticks + 12 bold hour ticks (zero text/digits per brief!)
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (i % 5 === 0) {
        const major = (i % 15 === 0);
        const rIn = major ? R_DIAL - 9.5 : R_DIAL - 6.8;
        thickLine(baseLayer, CX + ca * rIn, CY + sa * rIn, CX + ca * (R_DIAL - 2.2), CY + sa * (R_DIAL - 2.2), major ? 1.5 : 0.95, 1);
      } else {
        put(baseLayer, Math.round(CX + ca * (R_DIAL - 3.8)), Math.round(CY + sa * (R_DIAL - 3.8)), 1);
      }
    }

    // Recessed mini sub-dial at 6 o'clock (CX, CY + 19, r = 9.5)
    for (let y = CY + 9; y <= CY + 29; y++) {
      for (let x = CX - 10; x <= CX + 10; x++) {
        const r = Math.hypot(x - CX, y - (CY + 19));
        if (Math.abs(r - 9.2) < 0.9) put(baseLayer, x, y, 1);
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      put(baseLayer, Math.round(CX + Math.cos(a) * 7.2), Math.round(CY + 19 + Math.sin(a) * 7.2), 1);
    }

    // Subtle crisp glass sheen diagonal slashes on upper-left white dial (gentle Bayer specks)
    for (let y = CY - 26; y <= CY - 6; y++) {
      for (let x = CX - 26; x <= CX - 2; x++) {
        if (Math.hypot(x - CX, y - CY) < R_DIAL - 10) {
          const d = (x - CX) + (y - CY);
          if (Math.abs(d + 28) < 2 && ((x + y) & 3) === 0) put(baseLayer, x, y, 1);
        }
      }
    }
  })();

  // Side red push-button plunger angled at upper-right (~ -38 deg)
  function drawPlunger(press) {
    const a = -0.68; // upper right
    const ca = Math.cos(a), sa = Math.sin(a);
    const fill = new Uint8Array(TOTAL);
    const dist = 54 - press * 5;
    for (let s = 49; s <= dist + 9; s++) {
      const halfW = s < dist ? 5.2 : 8.2;
      for (let w = -halfW; w <= halfW; w++) {
        const x = Math.round(CX + ca * s - sa * w);
        const y = Math.round(CY + sa * s + ca * w);
        let c = 2;
        if (s < dist) {
          // Metallic collar neck
          c = bay(x, y) < (w < 0 ? 0.85 : 0.35) ? 2 : 1;
        } else {
          // Darker engraved red push cap with glossy left bevel!
          c = bay(x, y) < (w < -2.2 ? 0.88 : w > 2.5 ? 0.1 : 0.32) ? 2 : 1;
          if (Math.abs(s - dist) < 1.2) c = 1;
        }
        put(fill, x, y, c);
      }
    }
    outlineLayer(fill, buf, 2.2, 102, 24, 144, 68);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Push button presses smoothly at f=0..8 and f=24..32
    const loc = f % 24;
    const press = loc < 4 ? loc / 4 : (loc < 9 ? 1 - (loc - 4) / 5 : 0);
    drawPlunger(press);

    // Composite static watch case on top of plunger base stem
    for (let i = 0; i < TOTAL; i++) if (baseLayer[i]) buf[i] = baseLayer[i];

    // Sub-dial mini hand steps along
    const subA = -Math.PI / 2 + (Math.floor(f / 6) / 8) * Math.PI * 2;
    thickLine(buf, CX, CY + 19, CX + Math.cos(subA) * 6.5, CY + 19 + Math.sin(subA) * 6.5, 0.85, 1);

    // Main sharp black sweep second hand completing a smooth 360deg lap over 48 frames
    const a = -Math.PI / 2 + (f / 48) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    thickLine(buf, CX - ca * 11, CY - sa * 11, CX + ca * 33, CY + sa * 33, 1.35, 1);
    // Decorative tiny white center pivot pin with crisp black ring
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.2) put(buf, CX + dx, CY + dy, d < 2 ? 2 : 1);
    }

    // Crisp action click ticks right outside plunger when pressed!
    if (press > 0.45) {
      thickLine(buf, 129, 36, 136, 30, 1.3, 1);
      thickLine(buf, 133, 45, 140, 42, 1.3, 1);
      thickLine(buf, 122, 29, 127, 23, 1.3, 1);
    }

    // Sparkling metallic highlight glints sweeping around gold bezel
    const s1 = Math.round(6 * Math.max(0, Math.sin((f / 24) * Math.PI * 2)));
    if (s1 >= 2) sparkle(37, 50, s1);
    const s2 = Math.round(5 * Math.max(0, Math.sin(((f + 12) / 24) * Math.PI * 2)));
    if (s2 >= 2) sparkle(115, 122, s2);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_stopwatch_gold_mono;
},
function(){
const sport_ski_poles_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const baseLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r) {
    const ri = Math.ceil(r);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25 && src[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Draw one angled carving ski into layer (cx, cy, angle)
  function drawSki(dst, cx, cy, angle, isFront) {
    const fill = new Uint8Array(TOTAL);
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    const halfLen = 65;

    for (let y = 6; y < N - 6; y++) {
      for (let x = 6; x < N - 6; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca - dy * sa; // across ski width
        const ly = dx * sa + dy * ca; // along ski length (-65=tip, +65=tail)
        if (ly < -halfLen || ly > halfLen) continue;
        // Authentic hourglass carving profile + rounded upturned tip!
        const u = ly / halfLen; // -1..1
        let hw = 8.4 + u * u * 2.8;
        if (ly < -46) {
          const t = (-46 - ly) / 19;
          hw *= Math.sqrt(Math.max(0, 1 - t * t));
        } else if (ly > 59) {
          const t = (ly - 59) / 6;
          hw *= Math.sqrt(Math.max(0, 1 - t * t * 0.65));
        }
        if (Math.abs(lx) > hw) continue;
        const side = lx / Math.max(1, hw); // -1..1

        // Graphic racing chevron pattern alternating rich dark hatched (red) and crisp white!
        const chev = ly + Math.abs(lx) * 0.72;
        let isRed = (chev < -36) || (chev > -18 && chev < -2) || (chev > 18 && chev < 34) || (chev > 49);
        let c = 2;
        if (Math.abs(ly) < 10.5 && Math.abs(lx) < 6.4) {
          // Central raised ski binding boot-clamp block
          c = (Math.abs(ly) < 3.2 || Math.abs(lx) > 4.6) ? 1 : 2;
          if (Math.abs(ly + 6.5) < 1.5 || Math.abs(ly - 6.5) < 1.5) c = 1;
        } else if (isRed) {
          let light = isFront ? 0.36 : 0.24;
          if (side < -0.25) light += 0.34; // glossy bevel edge sheen
          if ((Math.round(lx + ly) % 3) === 0 && side > 0.1) light -= 0.18;
          c = bay(x, y) < clamp(light, 0.05, 0.92) ? 2 : 1;
        } else {
          // Crisp gleaming white stripe band with subtle edge bevel shade
          c = (side > 0.58 && bay(x, y) < 0.38) ? 1 : 2;
        }
        // Dark racing center edge crease on tip
        if (Math.abs(side) > 0.85) c = 1;
        put(fill, x, y, c);
      }
    }
    outlineLayer(fill, dst, 2.5);
  }

  // Draw one slender ski pole with curved wrist strap grip + spoked snow basket
  function drawPole(dst, xTop, yTop, xBot, yBot, side) {
    const fill = new Uint8Array(TOTAL);
    const dx = xBot - xTop, dy = yBot - yTop;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    // Wrist loop strap curving outward from handle
    const gx = xTop + ux * 16, gy = yTop + uy * 16;
    for (let t = 0; t <= 16; t++) {
      const a = (t / 16) * Math.PI;
      const sx = xTop + side * Math.sin(a) * 14 + ux * (a * 6.5);
      const sy = yTop + Math.sin(a) * 9 + uy * (a * 6.5);
      thickLine(fill, sx, sy, sx, sy, 1.3, 1);
    }
    // Shaft
    thickLine(fill, xTop, yTop, xBot, yBot, 2.1, 2);
    thickLine(fill, xTop + ux * 18, yTop + uy * 18, xBot, yBot, 0.7, 1);
    // Ergonomic dark rubber grip at top
    thickLine(fill, xTop, yTop, gx, gy, 3.8, 1);
    thickLine(fill, xTop + ux * 3, yTop + uy * 3, gx - ux * 2, gy - uy * 2, 1.6, 2);
    // Classic round snow basket near lower tip
    const bx = xTop + ux * (len - 14), by = yTop + uy * (len - 14);
    for (let a = 0; a < 28; a++) {
      const th = (a / 28) * Math.PI * 2;
      const px = bx + Math.cos(th) * 8.5 - Math.sin(th) * 2.5 * side;
      const py = by + Math.sin(th) * 4.5 + Math.cos(th) * 2.0;
      thickLine(fill, px, py, px, py, 1.3, 1);
    }
    thickLine(fill, bx - 7, by, bx + 7, by, 1.2, 2);
    outlineLayer(fill, dst, 1.7);
  }

  // Bake crossed poles behind & skis boldly crossed in front
  drawPole(baseLayer, 30, 32, 126, 134, -1);
  drawPole(baseLayer, 126, 32, 30, 134, 1);
  drawSki(baseLayer, 78, 78, 0.36, false);
  drawSki(baseLayer, 78, 78, -0.36, true);

  // Crisp 6-pointed snowflake & diamond sparkles drifting over the crossed skis
  function drawFlake(cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (r < 2) return;
    // Black halo
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      thickLine(buf, x0 - dx, y0 - dy, x0 + dx, y0 + dy, 2.0, 1);
    }
    // White crisp crystal star arms
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      thickLine(buf, x0 - dx, y0 - dy, x0 + dx, y0 + dy, 0.75, 2);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  const flakes = [
    { x: 46, y: 20, lag: 0, sz: 5 },
    { x: 112, y: 26, lag: 14, sz: 4.5 },
    { x: 124, y: 82, lag: 24, sz: 5.5 },
    { x: 32, y: 92, lag: 34, sz: 4.5 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(baseLayer);

    // Subtle sheen gliding across the front carving ski
    const shP = (f % 24) / 24;
    if (shP < 0.8) {
      const sy = Math.round(28 + shP * 100);
      const sx = Math.round(78 + (sy - 78) * 0.36);
      sparkle(sx - 2, sy, Math.round(6 * Math.sin((shP / 0.8) * Math.PI)));
    }

    // Gently falling drifting snowflakes
    for (const fl of flakes) {
      const t = ((f + fl.lag) % 48) / 48;
      const fx = fl.x + Math.sin(t * Math.PI * 2) * 5;
      const fy = fl.y + t * 32;
      const s = fl.sz * Math.sin(t * Math.PI);
      if (s >= 2) drawFlake(fx, fy, s);
    }

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_ski_poles_mono;
},
function(){
const toy_plush_bear_white_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Soft fluffy white plush ellipse with subtle scalloped fur edge & gentle bottom-right shade
  function plushOval(dst, cx, cy, rx, ry, shadeBoost, furFreq) {
    const fill = new Uint8Array(TOTAL);
    const pad = 4;
    const xa = Math.floor(cx - rx - pad), xb = Math.ceil(cx + rx + pad);
    const ya = Math.floor(cy - ry - pad), yb = Math.ceil(cy + ry + pad);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - cx, dy = y - cy;
        const a = Math.atan2(dy, dx);
        const fluff = furFreq ? 1 + Math.sin(a * furFreq) * 0.042 : 1;
        const d = Math.hypot(dx / (rx * fluff), dy / (ry * fluff));
        if (d > 1) continue;
        // Keep white polar bear plush super crisp snowy white! Only delicate shade under lower-right rim
        const u = dx / rx, v = dy / ry;
        let dens = Math.max(0, (u * 0.55 + v * 0.72 - 0.34)) * 0.48 + shadeBoost;
        if (d > 0.78 && v > 0.2) dens += 0.14;
        const c = bay(x, y) < clamp(dens, 0, 0.48) ? 1 : 2;
        put(fill, x, y, c);
      }
    }
    outlineLayer(fill, dst, 2.5, xa - 4, ya - 4, xb + 4, yb + 4);
  }

  // Static body, resting left arm, chunky seated legs & paw pads
  const bodyLayer = new Uint8Array(TOTAL);
  (function bakeBody() {
    // Seated plump torso
    plushOval(bodyLayer, 74, 108, 30, 30, 0.02, 14);
    // Faint soft belly oval seam
    for (let y = 96; y <= 130; y++) {
      for (let x = 56; x <= 92; x++) {
        const d = Math.hypot((x - 74) / 17, (y - 113) / 15.5);
        if (Math.abs(d - 1) < 0.05 && bay(x, y) < 0.45) put(bodyLayer, x, y, 1);
      }
    }
    // Resting left arm tucked slightly outward
    plushOval(bodyLayer, 43, 104, 12.5, 20, 0.04, 8);
    // Left seated leg + pink->light-hatched plush paw pad
    plushOval(bodyLayer, 50, 129, 15.5, 13.5, 0.03, 9);
    plushOval(bodyLayer, 98, 129, 15.5, 13.5, 0.05, 9);
    // Cute paw pads (main pad + 3 tiny toe beans)
    for (const px of [49, 99]) {
      for (let dy = -7; dy <= 7; dy++) for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx / 7.5, (dy - 1.5) / 5.5);
        if (d <= 1) put(bodyLayer, px + dx, 130 + dy, bay(px + dx, 130 + dy) < 0.25 ? 1 : 2);
        if (d > 0.84 && d <= 1.05) put(bodyLayer, px + dx, 130 + dy, 1);
      }
      for (const [bx, by] of [[-6, -6], [0, -8], [6, -6]]) {
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.5) put(bodyLayer, px + bx + dx, 131 + by + dy, dx * dx + dy * dy > 3.8 ? 1 : 2);
        }
      }
    }

    // Soft sky-blue neck bow ribbon (light delicate Bayer halftone!)
    const rFill = new Uint8Array(TOTAL);
    // Two fluttering notched ribbon tails
    for (let t = 0; t < 18; t++) {
      const lx = 68 - t * 0.55, rx = 80 + t * 0.55, ry = 87 + t;
      for (let w = -4; w <= 4; w++) {
        if (t > 14 && Math.abs(w) < 2) continue;
        put(rFill, Math.round(lx + w), Math.round(ry), bay(Math.round(lx + w), Math.round(ry)) < 0.36 ? 1 : 2);
        put(rFill, Math.round(rx + w), Math.round(ry), bay(Math.round(rx + w), Math.round(ry)) < 0.44 ? 1 : 2);
      }
    }
    // Two plump bow loops
    for (const side of [-1, 1]) {
      for (let dy = -10; dy <= 10; dy++) for (let dx = -17; dx <= 17; dx++) {
        const u = dx / 16, v = dy / (7.5 + Math.max(0, side * u) * 3.5);
        if (Math.hypot(u, v) <= 1) {
          const x = 74 + side * 14 + dx, y = 84 + dy;
          const pleat = Math.abs(dy) < 1.5 && Math.abs(dx) < 8;
          put(rFill, x, y, pleat ? 1 : (bay(x, y) < 0.34 ? 1 : 2));
        }
      }
    }
    // Center bow knot
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      if (dx * dx + dy * dy <= 30) put(rFill, 74 + dx, 84 + dy, bay(74 + dx, 84 + dy) < 0.45 ? 1 : 2);
    }
    outlineLayer(rFill, bodyLayer, 2.2, 46, 68, 102, 114);
  })();

  // Draw raising waving right arm pivoted at shoulder (98, 92)
  function drawWavingArm(angle) {
    const fill = new Uint8Array(TOTAL);
    const px = 97, py = 92;
    const ex = px + Math.cos(angle) * 26;
    const ey = py + Math.sin(angle) * 26;
    // Fluffy arm capsule
    thickLine(fill, px, py, ex, ey, 11.5, 2);
    // Cute subtle shadow edge along underside of arm
    const ca = Math.cos(angle), sa = Math.sin(angle);
    for (let t = 4; t <= 26; t += 1) {
      const sx = Math.round(px + ca * t - sa * 8);
      const sy = Math.round(py + sa * t + ca * 8);
      if (bay(sx, sy) < 0.45) put(fill, sx, sy, 1);
    }
    // Cute plush paw pad on waving palm
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 16) put(fill, Math.round(ex + dx), Math.round(ey + dy), d2 > 9 ? 1 : (bay(dx + 8, dy + 8) < 0.3 ? 1 : 2));
    }
    outlineLayer(fill, buf, 2.5, 80, 50, 144, 112);
  }

  // Draw adorable fluffy head with twitchable round ears!
  function drawHead(tilt, earTwitchL, earTwitchR) {
    const cx = 74, cy = 53;
    // Round cupped ears behind head
    const elx = 46, ely = 29 + earTwitchL;
    const erx = 102, ery = 29 + earTwitchR;
    plushOval(buf, elx, ely, 14, 14, 0.04, 8);
    plushOval(buf, erx, ery, 14, 14, 0.06, 8);
    // Light hatched inner ear pads
    for (const [ex, ey] of [[elx, ely], [erx, ery]]) {
      for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.5) put(buf, ex + dx, ey + dy, bay(ex + dx, ey + dy) < 0.32 ? 1 : 2);
        if (d > 5.5 && d <= 6.6) put(buf, ex + dx, ey + dy, 1);
      }
    }
    // Plump fluffy bear head
    plushOval(buf, cx + tilt, cy, 35, 30, 0.01, 16);

    const hx = cx + tilt, hy = cy;
    // Subtle plush cheek blush hatches
    for (const sx of [-19, 19]) {
      for (let k = -4; k <= 4; k += 4) {
        thickLine(buf, hx + sx + k - 1, hy + 8, hx + sx + k + 1, hy + 6, 0.7, 1);
      }
    }
    // Glossy oval black button eyes with twin white catchlights
    for (const ex of [hx - 13, hx + 13]) {
      for (let dy = -5; dy <= 5; dy++) for (let dx = -4; dx <= 4; dx++) {
        if ((dx * dx) / 14 + (dy * dy) / 24 <= 1) put(buf, ex + dx, hy + 1 + dy, 1);
      }
      put(buf, ex - 1, hy - 1, 2);
      put(buf, ex - 2, hy - 1, 2);
      put(buf, ex - 1, hy - 2, 2);
      put(buf, ex + 1, hy + 2, 2);
    }
    // Cute rounded snout oval + glossy nose + sweet stitched smile
    for (let dy = -8; dy <= 9; dy++) for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx / 11.5, dy / 8);
      if (d > 0.88 && d <= 1.0 && dy > 2) put(buf, hx + dx, hy + 11 + dy, 1);
    }
    for (let dy = -4; dy <= 4; dy++) for (let dx = -6; dx <= 6; dx++) {
      if ((dx * dx) / 28 + (dy * dy) / 14 <= 1) put(buf, hx + dx, hy + 7 + dy, 1);
    }
    put(buf, hx - 2, hy + 5, 2); put(buf, hx - 1, hy + 5, 2);
    // Inverted-Y stitched mouth
    thickLine(buf, hx, hy + 10, hx, hy + 15, 0.9, 1);
    thickLine(buf, hx, hy + 15, hx - 6, hy + 18, 0.85, 1);
    thickLine(buf, hx, hy + 15, hx + 6, hy + 18, 0.85, 1);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const waveAng = -0.62 + Math.sin(ph * 2) * 0.34;
    const headTilt = Math.round(Math.sin(ph) * 1.5);
    const earL = (f >= 6 && f <= 12) ? Math.round(-Math.sin((f - 6) / 6 * Math.PI) * 4) : 0;
    const earR = (f >= 28 && f <= 34) ? Math.round(-Math.sin((f - 28) / 6 * Math.PI) * 4) : 0;

    // Ground soft contact shadow ellipse
    for (let y = 138; y <= 146; y++) for (let x = 32; x <= 116; x++) {
      const d = Math.hypot((x - 74) / 42, (y - 142) / 4);
      if (d <= 1 && ((x + y) & 1) === 0) put(buf, x, y, 1);
    }

    drawWavingArm(waveAng);
    for (let i = 0; i < TOTAL; i++) if (bodyLayer[i]) buf[i] = bodyLayer[i];
    drawHead(headTilt, earL, earR);

    // Cute waving sparkles beside raised right paw
    const s1 = Math.round(5 * Math.max(0, Math.sin(ph * 2)));
    if (s1 >= 2) sparkle(132, 60, s1);
    const s2 = Math.round(4 * Math.max(0, Math.sin(ph * 2 + 2.2)));
    if (s2 >= 2) sparkle(128, 38, s2);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_bear_white_mono;
},
function(){
const toy_rubik_cube_mini_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  // Distinct authentic 1-bit engraving/screentone pattern for each of the 6 puzzle colors!
  // 0=White, 1=Yellow, 2=Orange, 3=Red, 4=Green, 5=Blue
  function stickerShade(colorId, x, y, faceBright) {
    if (colorId === 0) return 2; // White: crisp pure paper
    if (colorId === 1) return bay(x, y) < (faceBright > 0.7 ? 0.08 : 0.16) ? 1 : 2; // Yellow: airy light stipple
    if (colorId === 2) return ((x - y * 2 + 300) % 4 === 0) ? 1 : 2; // Orange: sharp fine diagonal stripes
    if (colorId === 3) return bay(x, y) < 0.44 ? 1 : 2; // Red: rich crisp medium halftone
    if (colorId === 4) { // Green: fine horizontal engraved lines + subtle stipple
      return ((y % 3 === 0) || ((x + y) % 5 === 0 && faceBright < 0.7)) ? 1 : 2;
    }
    // Blue: deep bold halftone with occasional paper glint dots
    return bay(x, y) < (faceBright > 0.7 ? 0.68 : 0.78) ? 1 : 2;
  }

  // True 3D isometric projection (camera looking from +X, +Y, +Z corner)
  const COS30 = Math.cos(Math.PI / 6);
  const SIN30 = Math.sin(Math.PI / 6);
  const SCALE = 20.5;
  const CX = 78, CY = 80;

  function proj(x, y, z) {
    // y is UP, x is right-front, z is left-front
    return [
      CX + (x - z) * COS30 * SCALE,
      CY + (x + z) * SIN30 * SCALE - y * SCALE * 1.04
    ];
  }

  function fillQuad(pts, colorId, faceBright) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(3, Math.floor(minY)), y1 = Math.min(N - 4, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < 4; i++) {
        const a = pts[i], b = pts[(i + 1) & 3];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((u, v) => u - v);
      const xa = Math.max(3, Math.ceil(xs[0])), xb = Math.min(N - 4, Math.floor(xs[xs.length - 1]));
      for (let x = xa; x <= xb; x++) {
        buf[y * N + x] = colorId < 0 ? 1 : stickerShade(colorId, x, y, faceBright);
      }
    }
  }

  // Draw one 3D unit cubie centered at (gx, gy, gz) in {-1,0,1} rotated around Y axis by theta
  function drawCubie(gx, gy, gz, theta, colors) {
    const ct = Math.cos(theta), st = Math.sin(theta);
    function rot(x, y, z) {
      return [x * ct + z * st, y, -x * st + z * ct];
    }
    const h = 0.49;
    const inset = 0.39;
    // 6 faces with outward normals: [normal, corner quads, stickerColorKey]
    const faces = [
      { n: [0, 1, 0], q: [[-h, h, -h], [h, h, -h], [h, h, h], [-h, h, h]],
        s: [[-inset, h, -inset], [inset, h, -inset], [inset, h, inset], [-inset, h, inset]], c: colors.top, b: 1.0 },
      { n: [1, 0, 0], q: [[h, -h, -h], [h, h, -h], [h, h, h], [h, -h, h]],
        s: [[h, -inset, -inset], [h, inset, -inset], [h, inset, inset], [h, -inset, inset]], c: colors.px, b: 0.52 },
      { n: [-1, 0, 0], q: [[-h, -h, -h], [-h, h, -h], [-h, h, h], [-h, -h, h]],
        s: [[-h, -inset, -inset], [-h, inset, -inset], [-h, inset, inset], [-h, -inset, inset]], c: colors.nx, b: 0.65 },
      { n: [0, 0, 1], q: [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h]],
        s: [[-inset, -inset, h], [inset, -inset, h], [inset, inset, h], [-inset, inset, h]], c: colors.pz, b: 0.78 },
      { n: [0, 0, -1], q: [[-h, -h, -h], [h, -h, -h], [h, h, -h], [-h, h, -h]],
        s: [[-inset, -inset, -h], [inset, -inset, -h], [inset, inset, -h], [-inset, inset, -h]], c: colors.nz, b: 0.48 }
    ];
    for (const fc of faces) {
      const rn = rot(fc.n[0], fc.n[1], fc.n[2]);
      // View direction is toward (+1, +1, +1) -> cull back-facing faces
      if (rn[0] + rn[1] * 0.92 + rn[2] <= 0.05) continue;
      const bodyPts = fc.q.map(v => {
        const p = rot(gx + v[0], gy + v[1], gz + v[2]);
        return proj(p[0], p[1], p[2]);
      });
      fillQuad(bodyPts, -1, 0); // thick jet-black structural cube casing!
      if (fc.c !== undefined) {
        const stPts = fc.s.map(v => {
          const p = rot(gx + v[0], gy + v[1], gz + v[2]);
          return proj(p[0], p[1], p[2]);
        });
        fillQuad(stPts, fc.c, fc.b);
      }
    }
  }

  // Cheerful scrambled color arrangement across all 27 cubies
  const topMap = [[0, 1, 2], [4, 0, 3], [5, 2, 1]];
  const pzMap = [[3, 0, 4], [2, 3, 5], [1, 4, 0]]; // front-left (+Z)
  const pxMap = [[5, 3, 1], [0, 5, 2], [4, 1, 3]]; // front-right (+X)
  const nxMap = [[2, 4, 5], [1, 0, 3], [0, 2, 4]]; // back-left (-X)
  const nzMap = [[4, 1, 0], [3, 2, 4], [5, 0, 1]]; // back-right (-Z)

  function getCubieColors(gx, gy, gz) {
    const ix = gx + 1, iy = 1 - gy, iz = gz + 1;
    return {
      top: gy === 1 ? topMap[iz][ix] : undefined,
      pz: gz === 1 ? pzMap[iy][ix] : undefined,
      px: gx === 1 ? pxMap[iy][2 - iz] : undefined,
      nx: gx === -1 ? nxMap[iy][iz] : undefined,
      nz: gz === -1 ? nzMap[iy][2 - ix] : undefined
    };
  }

  function easeInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function drawLayer(gy, theta) {
    const ct = Math.cos(theta), st = Math.sin(theta);
    const list = [];
    for (let gx = -1; gx <= 1; gx++) {
      for (let gz = -1; gz <= 1; gz++) {
        const rx = gx * ct + gz * st;
        const rz = -gx * st + gz * ct;
        // Painter sort back-to-front along view ray (rx + rz)
        list.push({ gx, gz, depth: rx + rz });
      }
    }
    list.sort((a, b) => a.depth - b.depth);
    for (const it of list) {
      drawCubie(it.gx, gy, it.gz, theta, getCubieColors(it.gx, gy, it.gz));
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Subtle floating idle bob + snappy smooth 90deg twist of top layer!
    let topTheta = 0;
    if (f >= 4 && f < 17) topTheta = (Math.PI / 2) * easeInOut((f - 4) / 13);
    else if (f >= 17 && f < 26) topTheta = Math.PI / 2;
    else if (f >= 26 && f < 39) topTheta = (Math.PI / 2) * (1 - easeInOut((f - 26) / 13));

    drawLayer(-1, 0);
    drawLayer(0, 0);
    drawLayer(1, topTheta);

    // Add crisp outer 1px white bevel halo accents or sparkle right after each click snap
    if (f >= 17 && f < 26) {
      const r = Math.round(7 * Math.sin(((f - 17) / 9) * Math.PI));
      sparkle(122, 34, r);
      sparkle(36, 46, Math.round(r * 0.75));
    }
    if (f >= 39 && f < 48) {
      const r = Math.round(6 * Math.sin(((f - 39) / 9) * Math.PI));
      sparkle(78, 18, r);
    }

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_rubik_cube_mini_mono;
}
]);
