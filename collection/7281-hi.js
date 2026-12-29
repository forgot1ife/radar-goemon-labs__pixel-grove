window.pixelBatch("7281-hi",[
function(){
const dried_indigo_seed_pod_hi = (() => {
  // 藍の種が詰まった乾いた小房束　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const swayMask = new Uint8Array(N * N);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rich dried indigo pod palette (deep aubergine-indigo -> plum-violet -> warm dusty rose-mauve rim)
  const POD = R("#1e1026", "#311a3d", "#492554", "#663268", "#834275", "#a15884", "#bd7698", "#d79cb0");
  const SEED = R("#0b0714", "#171128", "#2d2448", "#58507d", "#c7cbeb", "#ffffff");
  const STEM = R("#382315", "#593821", "#7c5231", "#a17045", "#c4925f", "#dfb482", "#f2d2a8");
  const BRACT = R("#261224", "#3d1e33", "#592d46", "#78415b");
  const TWINE = R("#2b1c12", "#4c3220", "#734d31", "#9b6d47", "#c4966b");
  const OUT_D = hex("#1b0f22"), OUT_M = hex("#3b2140"), OUT_L = hex("#61365d");

  // Bake tightly gathered lower stem sheaf, twine wrap & dried bracts
  const tieX = 82, tieY = 98;
  // Flared dry lower bract leaves curving left & right from tie knot
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      const px = tieX + side * (8 + t * 24);
      const py = tieY - 1 + Math.sin(t * 1.4) * 5 - t * 2;
      const r = (1 - t * 0.72) * 5.8;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const x = Math.round(px + dx), y = Math.round(py + dy);
          base[y * N + x] = pick(BRACT, 0.35 + (1 - t) * 0.4 - dy * 0.08 - side * 0.1, x, y, 0.25);
          baseMask[y * N + x] = 1;
        }
      }
    }
  }
  // Flaring tied dried stems bundle below knot (y=98..137)
  for (let y = tieY - 2; y <= 137; y++) {
    const t = clamp((y - tieY) / 39, 0, 1);
    const hw = 14 + t * 14.5;
    for (let x = Math.round(tieX - hw); x <= Math.round(tieX + hw); x++) {
      const u = (x - tieX) / hw;
      // 7 distinct cylindrical reed stems tightly bound together
      const sPos = (u + 1) * 3.5;
      const sIdx = Math.floor(sPos);
      const sFrac = sPos - sIdx;
      const round = Math.sin(sFrac * Math.PI);
      if (t > 0.88 && (sFrac < 0.16 || sFrac > 0.84)) continue; // jagged cut stem tips
      const seam = Math.min(sFrac, 1 - sFrac) < 0.11;
      const tone = (hash2(sIdx, 7) - 0.5) * 0.16;
      const l = 0.28 + round * 0.54 - u * 0.16 + tone - t * 0.08;
      base[y * N + x] = seam ? STEM[0] : pick(STEM, l, x, y, 0.28);
      baseMask[y * N + x] = 1;
    }
  }
  // Crisp rustic coiled twine band & dangling tie ends
  for (let y = tieY - 5; y <= tieY + 5; y++) {
    for (let x = tieX - 18; x <= tieX + 18; x++) {
      const u = (x - tieX) / 18;
      const twist = Math.sin((x * 0.85 + y * 0.5)) * 0.16;
      const rowL = 1 - Math.abs(y - tieY) / 6;
      if (Math.abs(y - tieY) > 4.2 && Math.abs(u) > 0.85) continue;
      base[y * N + x] = pick(TWINE, 0.34 + rowL * 0.42 + twist - u * 0.15, x, y, 0.25);
      baseMask[y * N + x] = 1;
    }
  }
  // Dangling twine ends tucked right & left
  for (const [sx, dx, dy] of [[tieX - 10, -8, 12], [tieX + 11, 10, 14]]) {
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const x = Math.round(sx + dx * t + Math.sin(t * 3) * 1.5);
      const y = Math.round(tieY + 3 + dy * t);
      base[y * N + x] = TWINE[3];
      base[y * N + x + 1] = TWINE[1];
      baseMask[y * N + x] = baseMask[y * N + x + 1] = 1;
    }
  }

  // Outline lower stem bundle
  for (let y = 86; y < N - 2; y++) {
    for (let x = 34; x < N - 34; x++) {
      const i = y * N + x;
      if (baseMask[i]) continue;
      if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
        base[i] = y > 120 ? OUT_D : OUT_M;
      }
    }
  }

  // 5 lush arching indigo spikes filled with tightly packed faceted dried seed pods!
  const spikes = [
    { ang: -0.58, len: 68, width: 12.2, ph: 0.0, ox: -8 },
    { ang: -0.30, len: 74, width: 13.0, ph: 0.7, ox: -4 },
    { ang: -0.02, len: 76, width: 13.5, ph: 1.4, ox: 0 },
    { ang: 0.28, len: 73, width: 13.0, ph: 2.1, ox: 4 },
    { ang: 0.56, len: 66, width: 12.0, ph: 2.8, ox: 8 }
  ];

  // Pre-generate deterministic seed pod clusters along each spike for crisp flickering speed!
  const pods = [];
  for (let si = 0; si < spikes.length; si++) {
    const sp = spikes[si];
    const rows = 15;
    for (let r = 0; r < rows; r++) {
      const rt = r / (rows - 1);
      // Plump rounded club silhouette tapering only gently at top & base
      const wScale = Math.sin(clamp(rt * 0.92 + 0.08, 0, 1) * Math.PI * 0.92);
      const count = 4 + (wScale > 0.7 ? 1 : 0);
      for (let c = 0; c < count; c++) {
        const u = ((c + 0.5) / count - 0.5) * 2;
        const localY = 14 + rt * (sp.len - 12);
        const localX = u * sp.width * (0.58 + 0.42 * wScale) + (hash2(si * 31 + r, c) - 0.5) * 2.2;
        const rad = 3.8 + hash2(si * 13 + c, r) * 1.4 + (1 - Math.abs(u)) * 0.7;
        const hasSeed = hash2(si * 47 + r * 3, c * 11) > 0.62;
        pods.push({ si, localX, localY, rad, u, rt, hasSeed, seedPh: hash2(r, si + c * 5) });
      }
    }
  }

  // Sort pods back-to-front per spike so overlapping calyces look 3D and dense
  pods.sort((a, b) => a.localY - b.localY);

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    buf.set(base);
    tmp.fill(0);
    swayMask.fill(0);

    // Draw arching spikes swaying smoothly with gentle staggered wind ripple
    for (let si = 0; si < spikes.length; si++) {
      const sp = spikes[si];
      const sway = Math.sin(w - sp.ph * 0.65) * 0.055;
      const ang = sp.ang + sway;
      const ca = Math.sin(ang), sa = -Math.cos(ang); // direction up from tie knot
      const px = -sa, py = ca; // perpendicular right
      const bx = tieX + sp.ox, by = tieY - 4;

      // Central woody spike stem connecting into bundle
      for (let s = 0; s <= sp.len - 10; s++) {
        const sx = Math.round(bx + ca * s), sy = Math.round(by + sa * s);
        for (let o = -2; o <= 2; o++) {
          const x = Math.round(sx + px * o), y = Math.round(sy + py * o);
          tmp[y * N + x] = o < 0 ? POD[3] : POD[1];
          swayMask[y * N + x] = 1;
        }
      }

      // Draw every plump little calyx pod along this spike
      for (const pd of pods) {
        if (pd.si !== si) continue;
        const cx = bx + ca * pd.localY + px * pd.localX;
        const cy = by + sa * pd.localY + py * pd.localX;
        const rad = pd.rad;
        const x0 = Math.max(4, Math.floor(cx - rad - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rad + 1));
        const y0 = Math.max(4, Math.floor(cy - rad - 1)), y1 = Math.min(N - 5, Math.ceil(cy + rad + 1));
        const spikeLit = 0.56 - (sp.ang * 0.25);
        for (let y = y0; y <= y1; y++) {
          const v = (y - cy) / rad;
          for (let x = x0; x <= x1; x++) {
            const u = (x - cx) / rad;
            const d2 = u * u + v * v;
            if (d2 > 1.0) continue;
            const i = y * N + x;
            const z = Math.sqrt(1 - d2);
            // Crisp dark crevice right on outer bottom of each overlapping pod
            if (d2 > 0.72 && (v > 0.15 || u > 0.35)) {
              tmp[i] = POD[0];
            } else {
              const ndl = clamp(-0.42 * u - 0.54 * v + 0.72 * z, 0, 1);
              const l = clamp(spikeLit * 0.45 + ndl * 0.65 - pd.u * 0.12 + pd.rt * 0.12, 0, 1);
              tmp[i] = pick(POD, l, x, y, 0.26);
            }
            swayMask[i] = 1;
          }
        }
        // Glossy tiny black indigo seed peeking out from cracked pod mouth!
        if (pd.hasSeed) {
          const sx = Math.round(cx + (pd.u > 0 ? 0.5 : -0.5));
          const sy = Math.round(cy - 0.5);
          const glint = Math.sin(w * 2 + pd.seedPh * Math.PI * 2) > 0.58;
          tmp[sy * N + sx] = SEED[0];
          tmp[sy * N + sx + 1] = SEED[1];
          tmp[(sy + 1) * N + sx] = SEED[0];
          tmp[(sy + 1) * N + sx + 1] = SEED[1];
          if (glint) {
            tmp[(sy - 1) * N + sx] = SEED[5];
            tmp[sy * N + sx] = SEED[4];
          } else if (pd.seedPh > 0.45) {
            tmp[sy * N + sx] = SEED[3];
          }
        }
      }
    }

    // Selective colored outline around swaying indigo spikes + composite over base
    for (let y = 8; y < N - 26; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (swayMask[i]) {
          buf[i] = tmp[i];
        } else if (swayMask[i - 1] || swayMask[i + 1] || swayMask[i - N] || swayMask[i + N]) {
          buf[i] = (y > 80 || x > 108) ? OUT_D : y < 44 ? OUT_L : OUT_M;
        }
      }
    }

    // Subtle floating dusty seed/pollen sparkles drifting as spikes sway
    for (let k = 0; k < 3; k++) {
      const u = ((t / P + k * 0.34) % 1 + 1) % 1;
      const dx = Math.round(48 + k * 34 + Math.sin(u * Math.PI * 2 + k) * 9);
      const dy = Math.round(52 - k * 5 + u * 22);
      if (u < 0.72 && dx > 12 && dx < N - 12 && dy > 14 && dy < N - 14 && !swayMask[dy * N + dx]) {
        buf[dy * N + dx] = SEED[0];
        buf[dy * N + dx + 1] = SEED[3];
        if (u > 0.25 && u < 0.48) buf[(dy - 1) * N + dx] = SEED[5];
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return dried_indigo_seed_pod_hi;
},
function(){
const acupressure_hand_roller_hi = (() => {
  // 手のひらをほぐす突起ローラー　12fps・24コマ
  const N = 164, P = 24;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const rollMask = new Uint8Array(N * N);
  const rollBuf = new Uint32Array(N * N);
  const rollZ = new Float32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rich beechwood handle, brushed steel yoke fork, glossy cobalt-sky medical roller wheel
  const WOOD = R("#3d1f12", "#63351c", "#8a4e28", "#b06a38", "#cf884d", "#e6ab6e", "#f7cc98");
  const STEEL = R("#222a3c", "#39465e", "#556784", "#798ead", "#a6bad6", "#d2e1f4", "#f5faff");
  const BLUE = R("#0e2554", "#173c82", "#225ab0", "#327dd6", "#4da2f0", "#7cc3ff", "#b5e0ff", "#e8f6ff");
  const OUT_D = hex("#161d2e"), OUT_M = hex("#2e374a"), OUT_L = hex("#5a4438");

  // Diagonal orientation: handle bottom-left (30, 128) -> roller center top-right (104, 56)
  const hx0 = 32, hy0 = 128, hx1 = 76, hy1 = 84;
  const hDx = hx1 - hx0, hDy = hy1 - hy0, hLen = Math.hypot(hDx, hDy);
  const ux = hDx / hLen, uy = hDy / hLen; // along handle (up-right)
  const vx = -uy, vy = ux; // perpendicular (down-right)

  // Bake static wooden handle + brushed steel ferrule & curved fork yoke into base[]
  function drawHandle() {
    for (let y = 24; y < N - 14; y++) {
      for (let x = 14; x < N - 20; x++) {
        const dx = x - hx0, dy = y - hy0;
        const s = dx * ux + dy * uy;
        const d = dx * vx + dy * vy;
        if (s < -14 || s > hLen + 6) continue;
        // Turned ergonomic beechwood profile (rounded pommel -> slim grip waist -> swell collar)
        const t = clamp(s / hLen, 0, 1);
        let r = 10.5 + Math.sin(t * Math.PI * 0.9) * 1.4;
        if (s < 0) r = Math.sqrt(Math.max(0, 1 - (s / 13) * (s / 13))) * 11.2;
        if (t > 0.78) r += (t - 0.78) * 9.0;
        if (Math.abs(d) > r) continue;
        const n = d / r;
        const z = Math.sqrt(Math.max(0, 1 - n * n));
        const ndl = clamp(-0.48 * n + 0.78 * z + 0.14, 0, 1);
        // Natural wood grain curving lengthwise along turned handle
        const grain = Math.sin(d * 0.85 + Math.sin(s * 0.14) * 1.8 + vnoise(x * 0.16, y * 0.16) * 2.4) * 0.12;
        let l = 0.18 + ndl * 0.68 + grain;
        // Subtle tiny dark lanyard hole near pommel end
        if (Math.hypot(s + 2.5, d) < 2.9) {
          base[y * N + x] = WOOD[0];
          baseMask[y * N + x] = 1;
          continue;
        }
        base[y * N + x] = pick(WOOD, l, x, y, 0.28);
        baseMask[y * N + x] = 1;
      }
    }

    // Stepped metallic ferrule collar joining wood handle to steel yoke
    for (let y = 60; y <= 102; y++) {
      for (let x = 58; x <= 96; x++) {
        const dx = x - hx0, dy = y - hy0;
        const s = dx * ux + dy * uy;
        const d = dx * vx + dy * vy;
        if (s < hLen - 3 || s > hLen + 11) continue;
        const r = s < hLen + 2 ? 12.6 : 9.4;
        if (Math.abs(d) > r) continue;
        const n = d / r;
        const z = Math.sqrt(Math.max(0, 1 - n * n));
        const l = clamp(0.18 + (-0.52 * n + 0.76 * z) * 0.78, 0, 1);
        base[y * N + x] = pick(STEEL, l, x, y, 0.24);
        baseMask[y * N + x] = 1;
      }
    }
  }

  // Roller wheel center & orientation: axis goes perpendicular (vx, vy), wheel rolls along (ux, uy)!
  const rCx = 104, rCy = 57;
  const rWidth = 48; // cylinder length along axis (vx, vy)
  const rRad = 24.5; // base cylinder radius

  // Curved steel fork yoke bracket embracing the underside axle ends
  function drawYokeBackAndSide(frontOnly) {
    // Arm reaches from ferrule (82, 78) curving around right/bottom side to axle hub at (104+26*vx, 57+26*vy)
    const hubOff = frontOnly ? 27.5 : -27.5;
    const pts = [
      [81, 79],
      [86 + hubOff * vx * 0.65, 76 + hubOff * vy * 0.65],
      [rCx + hubOff * vx * 1.05 - ux * 6, rCy + hubOff * vy * 1.05 - uy * 6],
      [rCx + hubOff * vx, rCy + hubOff * vy]
    ];
    for (let s = 0; s <= 40; s++) {
      const t = s / 40, mt = 1 - t;
      const px = mt * mt * mt * pts[0][0] + 3 * mt * mt * t * pts[1][0] + 3 * mt * t * t * pts[2][0] + t * t * t * pts[3][0];
      const py = mt * mt * mt * pts[0][1] + 3 * mt * mt * t * pts[1][1] + 3 * mt * t * t * pts[2][1] + t * t * t * pts[3][1];
      const rad = 5.4 - t * 0.8;
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const x = Math.round(px + dx), y = Math.round(py + dy);
          if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
          const n = d / rad;
          const l = 0.25 + (1 - n) * 0.56 - (dx * 0.08 + dy * 0.12);
          const dst = frontOnly ? rollBuf : base;
          const msk = frontOnly ? rollMask : baseMask;
          dst[y * N + x] = pick(STEEL, l, x, y, 0.22);
          msk[y * N + x] = 1;
        }
      }
    }
    if (frontOnly) {
      // Polished axle pivot rivet cap sitting cleanly on near side of roller
      const ax = rCx + hubOff * vx, ay = rCy + hubOff * vy;
      for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 7.2) continue;
        const x = Math.round(ax + dx), y = Math.round(ay + dy);
        const l = d > 5.8 ? 0.12 : d < 3.0 ? 0.82 - (dx + dy) * 0.1 : 0.45 - (dx + dy) * 0.06;
        rollBuf[y * N + x] = pick(STEEL, l, x, y, 0.18);
        rollMask[y * N + x] = 1;
      }
    }
  }

  drawHandle();
  drawYokeBackAndSide(false);

  // Outline static handle base cleanly
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (baseMask[i]) continue;
      if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
        base[i] = (y > 106 || x > 92) ? OUT_D : (x < 68 && y > 82) ? OUT_L : OUT_M;
      }
    }
  }

  // Helper: stamp a glossy 3D rounded acupressure nodule onto rollBuf with z-buffering!
  function stampKnob(cx, cy, zBase, rad, specBoost) {
    const x0 = Math.max(4, Math.floor(cx - rad - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rad + 1));
    const y0 = Math.max(4, Math.floor(cy - rad - 1)), y1 = Math.min(N - 5, Math.ceil(cy + rad + 1));
    for (let y = y0; y <= y1; y++) {
      const qy = (y - cy) / rad;
      for (let x = x0; x <= x1; x++) {
        const qx = (x - cx) / rad;
        const d2 = qx * qx + qy * qy;
        if (d2 > 1) continue;
        const zLocal = Math.sqrt(1 - d2);
        const depth = zBase + zLocal * rad * 1.1;
        const i = y * N + x;
        if (depth < rollZ[i]) continue;
        rollZ[i] = depth;
        const ndl = clamp(-0.46 * qx - 0.56 * qy + 0.69 * zLocal, 0, 1);
        const l = clamp(0.14 + ndl * 0.72 + specBoost * zLocal * zLocal, 0, 1);
        if (Math.hypot(qx + 0.34, qy + 0.34) < 0.28 && specBoost > 0.05) rollBuf[i] = BLUE[7];
        else rollBuf[i] = pick(BLUE, l, x, y, 0.24);
        rollMask[i] = 1;
      }
    }
  }

  // Ring count along cylinder width & nodule count around circumference
  const RINGS = 4;
  const KNOBS_PER_RING = 10;

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const rot = t / P * (Math.PI * 2 / KNOBS_PER_RING); // seamless 1-knob pitch per 24 frames!
    buf.set(base);
    rollBuf.fill(0);
    rollMask.fill(0);
    rollZ.fill(-100);

    // 1) Solid cobalt-sky blue roller core cylinder rendered analytically
    const yMin = Math.max(4, Math.floor(rCy - rRad - 16)), yMax = Math.min(N - 5, Math.ceil(rCy + rRad + 16));
    const xMin = Math.max(4, Math.floor(rCx - rRad - 16)), xMax = Math.min(N - 5, Math.ceil(rCx + rRad + 16));
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const dx = x - rCx, dy = y - rCy;
        const axPos = dx * vx + dy * vy; // along cylinder axis
        const radPos = dx * ux + dy * uy; // across rolling diameter
        if (Math.abs(axPos) > rWidth * 0.5 || Math.abs(radPos) > rRad) continue;
        const z = Math.sqrt(Math.max(0, rRad * rRad - radPos * radPos));
        const i = y * N + x;
        rollZ[i] = z;
        const u = radPos / rRad;
        // Ribbed groove shading between nodule rings
        const ringBand = Math.cos((axPos / (rWidth * 0.5)) * RINGS * Math.PI) * 0.08;
        const ndl = clamp(-0.52 * u + 0.72 * (z / rRad) + 0.16, 0, 1);
        const rim = (Math.abs(axPos) > rWidth * 0.44 ? -0.14 : 0);
        rollBuf[i] = pick(BLUE, 0.10 + ndl * 0.68 + ringBand + rim, x, y, 0.28);
        rollMask[i] = 1;
      }
    }

    // 2) Staggered sculpted 3D circular acupressure nodules smoothly spinning around roller!
    const nodes = [];
    for (let ring = 0; ring < RINGS; ring++) {
      const aOff = (ring + 0.5) / RINGS - 0.5;
      const axPos = aOff * (rWidth - 8);
      const phaseShift = (ring % 2) * (Math.PI / KNOBS_PER_RING);
      for (let k = 0; k < KNOBS_PER_RING; k++) {
        const ang = (k / KNOBS_PER_RING) * Math.PI * 2 + rot + phaseShift;
        const zNorm = Math.cos(ang); // +1 toward viewer
        const uNorm = Math.sin(ang); // across diameter
        if (zNorm < -0.35) continue;
        const radOut = rRad + 3.2;
        const cx = rCx + vx * axPos + ux * (uNorm * radOut);
        const cy = rCy + vy * axPos + uy * (uNorm * radOut);
        const spec = clamp(zNorm * 0.42 - uNorm * 0.22, 0, 0.45);
        nodes.push({ cx, cy, z: zNorm * radOut, rad: 6.2 + Math.max(0, zNorm) * 1.4, spec });
      }
    }
    // Sort back-to-front for crisp silhouette overlap
    nodes.sort((a, b) => a.z - b.z);
    for (const nd of nodes) stampKnob(nd.cx, nd.cy, nd.z, nd.rad, nd.spec);

    // 3) Near-side steel fork yoke arm & polished rivet cap over roller hub
    drawYokeBackAndSide(true);

    // 4) Outline roller & stamp onto buf
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (rollMask[i]) {
          buf[i] = rollBuf[i];
        } else if (rollMask[i - 1] || rollMask[i + 1] || rollMask[i - N] || rollMask[i + N]) {
          buf[i] = (y > 68 || x > 118) ? OUT_D : OUT_M;
        }
      }
    }

    // Subtle crisp animated sparkle glint riding across top-left spinning nodule crest
    const gl = Math.sin(t / P * Math.PI * 2 * 2);
    if (gl > 0.3) {
      const gx = 91, gy = 39;
      const r = gl > 0.7 ? 3 : 2;
      for (let k = -r; k <= r; k++) {
        buf[gy * N + gx + k] = BLUE[7];
        buf[(gy + k) * N + gx] = BLUE[7];
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return acupressure_hand_roller_hi;
},
function(){
const star_anise_branch_pod_hi = (() => {
  // 八角形の実が成るトウシキミの枝　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const src = new Uint32Array(N * N);
  const srcMask = new Uint8Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rich botanical palettes
  const LEAF = R("#0e2b1c", "#174228", "#235f34", "#357f41", "#4fa04c", "#74be59", "#a3db6f", "#d2f098");
  const BARK = R("#261510", "#402318", "#5c3422", "#7a492f", "#99613f", "#b87f57");
  const ANISE = R("#2e0f0c", "#4d1912", "#702819", "#943b20", "#b85228", "#d66e35", "#eb914e", "#f7ba76");
  const SEED = R("#1a090a", "#331210", "#592218", "#8f3f25", "#f5d7b0", "#ffffff");
  const OUT_D = hex("#1a1012"), OUT_M = hex("#36201a"), OUT_L = hex("#2f502d");

  // Paint glossy deep emerald lance-shaped star anise leaf
  function paintLeaf(bx, by, ang, len, maxW) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = -sa, py = ca;
    const x0 = Math.max(4, Math.floor(bx - len - 8)), x1 = Math.min(N - 5, Math.ceil(bx + len + 8));
    const y0 = Math.max(4, Math.floor(by - len - 8)), y1 = Math.min(N - 5, Math.ceil(by + len + 8));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - bx, dy = y - by;
        const u = dx * ca + dy * sa;
        const v = dx * px + dy * py;
        if (u < 0 || u > len) continue;
        const t = u / len;
        // Graceful botanical teardrop-lance contour
        const hw = Math.sin(Math.pow(t, 0.78) * Math.PI) * maxW;
        if (Math.abs(v) > hw) continue;
        const vn = v / Math.max(1, hw);
        // Sculpted curved glossy leaf camber + central midrib + feathered side veins
        const ridge = 1 - Math.abs(vn) * 0.42;
        const vein = Math.sin(u * 0.55 - Math.abs(v) * 0.65) > 0.88 ? 0.09 : 0;
        const sheen = Math.exp(-Math.pow((vn + 0.34) * 2.4, 2) - Math.pow((t - 0.42) * 2.2, 2)) * 0.42;
        const grain = (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.08;
        let l = 0.22 + ridge * 0.36 - vn * 0.14 + vein + sheen + grain;
        if (Math.abs(v) < 1.1 && t < 0.90) l += 0.24; // bright central midrib!
        if (Math.abs(v) > hw - 1.2) l = (vn < 0 ? 0.68 : 0.14); // waxy rim edge
        const i = y * N + x;
        src[i] = pick(LEAF, l, x, y, 0.28);
        srcMask[i] = 1;
      }
    }
  }

  // Paint woody striated diagonal twig branch with small nodes
  function paintBranch(x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy;
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - 10)), maxX = Math.min(N - 5, Math.ceil(Math.max(x0, x1) + 10));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - 10)), maxY = Math.min(N - 5, Math.ceil(Math.max(y0, y1) + 10));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / len2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d > r) continue;
        // Normal across twig cylinder
        const side = ((x - cx) * (-dy) + (y - cy) * dx) / Math.sqrt(len2) / r;
        const z = Math.sqrt(Math.max(0, 1 - side * side));
        const bark = Math.sin(t * 28 + vnoise(x * 0.22, y * 0.22) * 3.0) * 0.11;
        const l = 0.22 + (-0.42 * side + 0.65 * z) * 0.65 + bark;
        const i = y * N + x;
        src[i] = pick(BARK, l, x, y, 0.28);
        srcMask[i] = 1;
      }
    }
  }

  // Paint sumptuous 8-pointed woody star anise pod with glossy cupped seeds!
  function paintStarAnise(cx, cy, outerR, rotOffset) {
    // 1) Outer base shadow lobes first so overlapping rims sit sharply above
    const N_ARMS = 8;
    const armAngles = [];
    for (let k = 0; k < N_ARMS; k++) {
      armAngles.push(rotOffset + (k / N_ARMS) * Math.PI * 2 + (hash2(k, Math.round(cx)) - 0.5) * 0.08);
    }

    // Thick woody outer hulls drawn back-to-front (lower arms slightly brighter edges)
    for (const ang of armAngles) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const px = -sa, py = ca;
      const len = outerR * (0.94 + hash2(Math.round(ang * 10), 7) * 0.12);
      const x0 = Math.max(4, Math.floor(cx - len - 8)), x1 = Math.min(N - 5, Math.ceil(cx + len + 8));
      const y0 = Math.max(4, Math.floor(cy - len - 8)), y1 = Math.min(N - 5, Math.ceil(cy + len + 8));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          const u = dx * ca + dy * sa; // along arm outward
          const v = dx * px + dy * py; // across arm width
          if (u < 0 || u > len) continue;
          const t = u / len;
          const hw = Math.sin(Math.pow(clamp(t, 0, 1), 0.62) * Math.PI) * (outerR * 0.30);
          if (Math.abs(v) > hw) continue;
          const vn = v / Math.max(1, hw);
          const i = y * N + x;
          // Deep dark hollow boat cavity running down center of each carpel lobe
          const inCup = (t > 0.24 && t < 0.78 && Math.abs(vn) < 0.54);
          if (inCup) {
            src[i] = ANISE[Math.abs(vn) < 0.25 ? 0 : 1];
            srcMask[i] = 1;
            continue;
          }
          // Beveled warm cinnamon-russet woody rim walls catching upper-left sunlight!
          const rimLit = clamp(0.46 - (Math.cos(ang) * -0.25 + Math.sin(ang) * 0.35) - (v * sa - u * ca) * 0.015, 0, 1);
          const woodTex = (vnoise(x * 0.36, y * 0.36) - 0.5) * 0.18;
          const bevel = (Math.abs(vn) > 0.72 && Math.abs(vn) < 0.90) ? 0.18 : 0;
          let col = pick(ANISE, rimLit + woodTex + bevel, x, y, 0.28);
          if (Math.abs(vn) > 0.89 && t > 0.12) col = ANISE[0]; // crisp dark pod crease separating arms
          src[i] = col;
          srcMask[i] = 1;
        }
      }
      // Glossy plump oval espresso seed tucked right inside each boat cavity!
      const sx = cx + ca * (len * 0.50);
      const sy = cy + sa * (len * 0.50);
      const sLen = outerR * 0.19, sWid = outerR * 0.125;
      for (let dy = -Math.ceil(sLen + 2); dy <= Math.ceil(sLen + 2); dy++) {
        for (let dx = -Math.ceil(sLen + 2); dx <= Math.ceil(sLen + 2); dx++) {
          const u = (dx * ca + dy * sa) / sLen;
          const v = (dx * px + dy * py) / sWid;
          const rr = u * u + v * v;
          if (rr > 1) continue;
          const x = Math.round(sx + dx), y = Math.round(sy + dy);
          const z = Math.sqrt(1 - rr);
          const i = y * N + x;
          if (u < -0.1 && v < -0.05 && rr < 0.36) src[i] = SEED[5];
          else src[i] = pick(SEED, 0.12 + z * 0.62 - u * 0.14 - v * 0.12, x, y, 0.22);
          srcMask[i] = 1;
        }
      }
    }
    // Center pinched woody pedicel star hub
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > outerR * 0.22) continue;
        const i = Math.round(cy + dy) * N + Math.round(cx + dx);
        src[i] = d < outerR * 0.10 ? ANISE[0] : pick(ANISE, 0.42 - (dx + dy) * 0.04, cx + dx, cy + dy, 0.2);
        srcMask[i] = 1;
      }
    }
  }

  // ===== Compose gorgeous diagonal star anise sprig =====
  // 3 glossy pointed emerald leaves radiating cleanly
  paintLeaf(84, 56, -0.92, 47, 17);  // upper-right-center leaf
  paintLeaf(68, 86, -2.55, 44, 15.5); // mid-left leaf
  paintLeaf(100, 102, 0.72, 42, 15);  // lower-right leaf

  // Main diagonal twig branch running top-left to bottom-right
  paintBranch(34, 28, 126, 128, 6.2, 4.0);
  // Short stubby side twigs holding each star anise pod
  paintBranch(68, 68, 62, 92, 3.6, 2.8);
  paintBranch(84, 72, 108, 62, 3.4, 2.6);

  // Two detailed 8-pointed star anise pods (smaller upper-right, bold foreground lower-left!)
  paintStarAnise(109, 60, 21.5, 0.28);
  paintStarAnise(64, 97, 30.5, -0.18);

  // Selective organic outline wrapping the whole botanical sprite
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (srcMask[i]) continue;
      if (srcMask[i - 1] || srcMask[i + 1] || srcMask[i - N] || srcMask[i + N]) {
        src[i] = (y > 96 || x > 110) ? OUT_D : (y < 60 && x > 70) ? OUT_L : OUT_M;
      }
    }
  }

  // Pre-build solid mask including outline for fast clean nearest-neighbor rotation sway!
  const pivotX = 48, pivotY = 44;

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    const ang = Math.sin(w) * 0.045; // gentle calm breeze sway
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const bobY = Math.sin(w * 2) * 0.8;

    buf.fill(0);
    for (let y = 4; y < N - 4; y++) {
      const dy = y - pivotY - bobY;
      for (let x = 4; x < N - 4; x++) {
        const dx = x - pivotX;
        const sx = Math.round(pivotX + dx * ca - dy * sa);
        const sy = Math.round(pivotY + dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const col = src[sy * N + sx];
          if (col) buf[y * N + x] = col;
        }
      }
    }

    // Traveling glossy sunlight glint across the plump seeds & upper leaf midrib
    const gl = Math.sin(w + 0.4);
    if (gl > 0.35) {
      const sx = 61, sy = 93;
      const r = gl > 0.72 ? 3 : 2;
      for (let k = -r; k <= r; k++) {
        buf[sy * N + sx + k] = SEED[5];
        buf[(sy + k) * N + sx] = SEED[5];
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return star_anise_branch_pod_hi;
},
function(){
const wireless_tally_light_hi = (() => {
  // カメラ上の赤緑タリーランプ機器　12fps・45コマ
  const N = 164, P = 45;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function mixABGR(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r = Math.round(r0 + (r1 - r0) * t);
    const g = Math.round(g0 + (g1 - g0) * t);
    const b = Math.round(b0 + (b1 - b0) * t);
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  // Sleek broadcast anodized-metal dark navy-charcoal body & machined aluminum hot-shoe
  const CASE = R("#141926", "#20273b", "#2f3852", "#414c6b", "#5b688a", "#7e8eb0", "#aebccf");
  const STEEL = R("#1b2230", "#303a50", "#4b5770", "#71809c", "#a0b0c9", "#d2def0", "#f4f9ff");
  const RED = R("#5e0819", "#940e22", "#cc1b2c", "#ef363d", "#ff6259", "#ff9e8f", "#ffdcd4", "#ffffff");
  const GREEN = R("#064526", "#0b6b39", "#15994d", "#24c965", "#4de883", "#8ef7b0", "#d4ffe2", "#ffffff");
  const OUT_D = hex("#101420"), OUT_M = hex("#262f44"), OUT_L = hex("#4c5978");

  function fillPoly(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(4, Math.ceil(xs[i])); x <= Math.min(N - 5, Math.floor(xs[i + 1])); x++) {
          const idx = y * N + x;
          base[idx] = fn(x, y);
          baseMask[idx] = 1;
        }
      }
    }
  }

  // ===== Bake static broadcast tally light chassis in crisp 3/4 view =====
  // 1) Stubby wireless antenna + knurled brass-silver collar on top-right
  fillPoly([[98, 22], [105, 22], [105, 42], [98, 42]], (x, y) =>
    pick(CASE, 0.25 + (x < 101 ? 0.45 : -0.05) + (y < 26 ? 0.15 : 0), x, y, 0.2));
  fillPoly([[96, 20], [107, 20], [107, 25], [96, 25]], (x, y) =>
    pick(CASE, 0.65 - (x - 96) * 0.04, x, y, 0.2));
  // Collar ring
  fillPoly([[95, 38], [108, 38], [108, 43], [95, 43]], (x, y) =>
    pick(STEEL, 0.58 - (x - 95) * 0.04 + (y === 39 ? 0.2 : 0), x, y, 0.2));

  // 2) Main dark cube camera tally housing (front chamfered box + right depth flank + top cap)
  // Top face
  fillPoly([[46, 54], [64, 43], [118, 43], [100, 54]], (x, y) => {
    const brush = (hash2(x, 3) - 0.5) * 0.06;
    return pick(CASE, 0.68 - (y - 43) * 0.015 - (x - 60) * 0.002 + brush, x, y, 0.22);
  });
  // Right shadowed depth side wall with horizontal cooling vent slits!
  fillPoly([[100, 54], [118, 43], [118, 99], [100, 110]], (x, y) => {
    const inVent = x >= 104 && x <= 114 && y >= 58 && y <= 94 && ((y - 58) % 6 < 2);
    if (inVent) return CASE[0];
    return pick(CASE, 0.22 - (x - 100) * 0.005 + (y < 60 ? 0.08 : 0), x, y, 0.24);
  });
  // Recessed screw dots on right wall
  for (const [sx, sy] of [[109, 52], [109, 100]]) {
    base[sy * N + sx] = STEEL[4];
    base[(sy + 1) * N + sx + 1] = CASE[0];
  }
  // Front face bezel chassis surrounding glowing square diffuser lens
  fillPoly([[46, 54], [100, 54], [100, 110], [46, 110]], (x, y) => {
    const br = (hash2(x, y) - 0.5) * 0.04;
    let l = 0.44 - (y - 54) * 0.003 - (x - 46) * 0.002 + br;
    if (y <= 56 || x <= 48) l += 0.24; // sharp lit machined bevel edge
    if (y >= 108 || x >= 98) l -= 0.16;
    return pick(CASE, l, x, y, 0.2);
  });
  // Four recessed corner hex bezel screws
  for (const [sx, sy] of [[50, 58], [95, 58], [50, 105], [95, 105]]) {
    base[sy * N + sx] = STEEL[5];
    base[(sy + 1) * N + sx] = CASE[0];
    base[sy * N + sx + 1] = CASE[0];
  }
  // Deep chamfered inner bezel collar surrounding lens cavity (x: 54..92, y: 62..100)
  for (let y = 59; y <= 104; y++) {
    for (let x = 51; x <= 95; x++) {
      if (x >= 55 && x <= 91 && y >= 63 && y <= 100) continue;
      base[y * N + x] = (y < 63 || x < 55) ? CASE[0] : CASE[5];
    }
  }

  // 3) Stepped machined aluminum stem, knurled locking thumbwheel & hot-shoe foot!
  // Neck pillar
  fillPoly([[68, 110], [92, 110], [92, 118], [68, 118]], (x, y) => {
    const n = (x - 80) / 12;
    return pick(STEEL, 0.52 - n * 0.36 + (y === 110 ? -0.18 : 0), x, y, 0.2);
  });
  // Wide knurled circular lock ring
  fillPoly([[61, 117], [99, 117], [99, 124], [61, 124]], (x, y) => {
    const knurl = (x & 3) < 2 ? 0.14 : -0.16;
    const n = (x - 80) / 19;
    return pick(STEEL, 0.50 - n * 0.34 + knurl, x, y, 0.2);
  });
  // Lower cold/hot shoe mounting neck & wide flanged steel foot
  fillPoly([[70, 124], [90, 124], [90, 129], [70, 129]], (x, y) =>
    pick(STEEL, 0.42 - (x - 80) * 0.025, x, y, 0.18));
  fillPoly([[58, 129], [102, 129], [104, 134], [56, 134]], (x, y) => {
    const n = (x - 80) / 24;
    return pick(STEEL, (y === 130 ? 0.85 : 0.44) - n * 0.28 - (y === 134 ? 0.24 : 0), x, y, 0.22);
  });

  // Selective colored outline around tally body
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (baseMask[i]) continue;
      if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
        base[i] = (y > 96 || x > 108) ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Helper to sample color blended smoothly between Red ramp & Green ramp
  function lampColor(lum, x, y, mix) {
    const rc = pick(RED, lum, x, y, 0.28);
    const gc = pick(GREEN, lum, x, y, 0.28);
    return mix <= 0.02 ? rc : mix >= 0.98 ? gc : mixABGR(rc, gc, mix);
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    // Smooth broadcast switch: rich glowing RED -> crisp emerald GREEN -> back to RED!
    const raw = (Math.sin(w - Math.PI * 0.5) + 1) * 0.5;
    const mix = clamp((raw - 0.18) / 0.64, 0, 1); // lingers warmly on pure red & pure green!
    const pulse = 0.92 + 0.08 * Math.sin(w * 2);

    buf.set(base);

    // 1) Square frosted Fresnel diffuser lens panel (x: 55..91, y: 63..100)
    const lCx = 73, lCy = 81.5;
    for (let y = 63; y <= 100; y++) {
      for (let x = 55; x <= 91; x++) {
        const u = (x - lCx) / 18.5;
        const v = (y - lCy) / 19.0;
        const d = Math.hypot(u, v);
        // Subtle radial Fresnel prism rings + crisp bright corner glass reflection
        const fresnel = Math.sin(d * 10.5) * 0.045;
        let lum = (1.02 - d * 0.72 + fresnel) * pulse;
        // Diagonal glossy acrylic glare streak on upper-left lens quadrant
        const streak = (u + v + 0.65);
        if (Math.abs(streak) < 0.24 && u < 0.1 && v < 0.1) lum += 0.24;
        if (d < 0.26) lum = 0.98;
        buf[y * N + x] = lampColor(lum, x, y, mix);
      }
    }

    // 2) Subtle colored bounce glow spilling across inner recessed bezel lip!
    for (let y = 59; y <= 104; y++) {
      for (let x = 51; x <= 95; x++) {
        if (x >= 55 && x <= 91 && y >= 63 && y <= 100) continue;
        if ((x === 54 || x === 92 || y === 62 || y === 101) && (x >= 54 && x <= 92 && y >= 62 && y <= 101)) {
          buf[y * N + x] = lampColor(0.28 + 0.12 * pulse, x, y, mix);
        }
      }
    }

    // 3) Side signal/light emission indicator ticks pulsing cleanly left & right of housing
    const tickOn = 0.5 + 0.5 * Math.sin(w * 3);
    for (const [tx, ty] of [[34, 70], [31, 82], [35, 93], [126, 70], [129, 82], [125, 93]]) {
      const len = tickOn > 0.45 ? 4 : 2;
      const dir = tx < 80 ? -1 : 1;
      for (let k = 0; k < len; k++) {
        const px = tx + dir * k;
        buf[ty * N + px] = lampColor(k === 0 ? 0.85 : 0.48, px, ty, mix);
      }
    }

    // 4) Tiny glowing wireless RF arc wave pips floating beside antenna tip
    const rfStep = Math.floor((t / P) * 4) % 4;
    for (let r = 0; r < 2; r++) {
      if (rfStep !== r && rfStep !== 2) continue;
      const rad = 8 + r * 6;
      for (let k = -4; k <= 4; k++) {
        const a = -Math.PI * 0.25 + k * 0.18;
        const ax = Math.round(108 + Math.cos(a) * rad);
        const ay = Math.round(28 + Math.sin(a) * rad);
        if (ax > 6 && ax < N - 6 && ay > 6 && ay < N - 6) {
          buf[ay * N + ax] = lampColor(0.75 - r * 0.2, ax, ay, mix);
        }
      }
    }

    // Tiny status LED pip on top bezel edge matching current tally color
    for (let y = 47; y <= 49; y++) for (let x = 72; x <= 75; x++) {
      buf[y * N + x] = lampColor(y === 47 ? 0.96 : 0.65, x, y, mix);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wireless_tally_light_hi;
},
function(){
const sand_pendulum_trace_hi = (() => {
  // 砂に模様を描く振り子遊び　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const backBuf = new Uint32Array(N * N);
  const backMask = new Uint8Array(N * N);
  const frontLegs = new Uint32Array(N * N);
  const frontMask = new Uint8Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rich walnut tripod wood, pale golden silica sand, gleaming turned brass crown & conical cup
  const WOOD = R("#2d180e", "#4d2a16", "#703f1e", "#94582a", "#b5743c", "#d39557", "#ecc085");
  const SAND = R("#91775c", "#b09677", "#ccb494", "#e3cfb2", "#f2e4cc", "#fcf5e6", "#ffffff");
  const BRASS = R("#4d2c0e", "#7a4a16", "#ab6e1e", "#d69828", "#f2c144", "#ffe37d", "#fff6bd", "#ffffff");
  const CORD = R("#241812", "#4a3326", "#755640");
  const OUT_D = hex("#221512"), OUT_M = hex("#452b1f"), OUT_L = hex("#6b472d");

  const tCx = 82, tCy = 114, tRx = 52, tRy = 21.5;
  const apexX = 82, apexY = 30;

  function drawLeg(dst, msk, x0, y0, x1, y1, w, shadeOff) {
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy;
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - w - 2));
    const maxX = Math.min(N - 5, Math.ceil(Math.max(x0, x1) + w + 2));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - w - 2));
    const maxY = Math.min(N - 5, Math.ceil(Math.max(y0, y1) + w + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / len2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d > w) continue;
        const side = ((x - cx) * (-dy) + (y - cy) * dx) / Math.sqrt(len2) / w;
        const grain = Math.sin(t * 20 + side * 4) * 0.08;
        const l = clamp(0.46 + shadeOff - side * 0.28 + grain, 0, 1);
        const i = y * N + x;
        dst[i] = pick(WOOD, l, x, y, 0.24);
        msk[i] = 1;
      }
    }
  }

  // ===== 1. Bake rear tripod leg, wooden sand tray & etched geometric spirograph sand pattern =====
  drawLeg(backBuf, backMask, apexX, apexY + 6, 82, 92, 4.2, -0.18);

  // Wooden shallow bowl outer wall extending downward below rim
  for (let y = tCy; y <= tCy + 22; y++) {
    for (let x = tCx - tRx - 6; x <= tCx + tRx + 6; x++) {
      const u = (x - tCx) / (tRx + 5);
      const v = (y - (tCy + 10)) / (tRy + 2);
      if (y < tCy + 8) {
        if (Math.abs(u) <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          backBuf[y * N + x] = pick(WOOD, 0.24 + (-0.38 * u + 0.56 * z) * 0.52 - (y - tCy) * 0.015, x, y, 0.25);
          backMask[y * N + x] = 1;
        }
      } else if (u * u + v * v <= 1.0) {
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        const l = 0.22 + (-0.35 * u + 0.45 * z) * 0.46 - (y - (tCy + 8)) * 0.025;
        backBuf[y * N + x] = pick(WOOD, l, x, y, 0.26);
        backMask[y * N + x] = 1;
      }
    }
  }
  // Wooden tray upper rim bevel oval ring (integer loop bounds strictly!)
  for (let y = Math.floor(tCy - tRy - 5); y <= Math.ceil(tCy + tRy + 5); y++) {
    for (let x = Math.floor(tCx - tRx - 6); x <= Math.ceil(tCx + tRx + 6); x++) {
      const u = (x - tCx) / (tRx + 5.5), v = (y - tCy) / (tRy + 4.5);
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const dIn = Math.pow((x - tCx) / (tRx - 1.5), 2) + Math.pow((y - tCy) / (tRy - 1.8), 2);
      if (dIn < 1.0) continue;
      const lit = 0.52 - u * 0.24 - v * 0.28 + (d > 0.88 ? 0.14 : dIn < 1.12 ? -0.22 : 0);
      backBuf[y * N + x] = pick(WOOD, lit, x, y, 0.24);
      backMask[y * N + x] = 1;
    }
  }
  // Fine silica sand disk with etched geometric Lissajous rosette grooves!
  for (let y = Math.floor(tCy - tRy + 1); y <= Math.ceil(tCy + tRy - 1); y++) {
    for (let x = Math.floor(tCx - tRx + 1); x <= Math.ceil(tCx + tRx - 1); x++) {
      const u = (x - tCx) / (tRx - 1.5), v = (y - tCy) / (tRy - 1.8);
      if (u * u + v * v > 1.0) continue;
      const r = Math.hypot(u, v);
      const ang = Math.atan2(v, u);
      // Intricate etched sand pendulum loops (concentric star petals + figure-8 rings!)
      const p1 = Math.abs(r - (0.58 + 0.22 * Math.cos(ang * 4)));
      const p2 = Math.abs(r - (0.42 + 0.18 * Math.sin(ang * 4)));
      const p3 = Math.abs(r - 0.80);
      const p4 = Math.abs(r - 0.22);
      const groove = Math.min(p1, p2, p3, p4);
      // Inner shadow near wooden rim wall + fine sandy sparkle grain
      const rimAO = v < -0.55 ? (v + 0.55) * 0.45 : 0;
      const fine = (hash2(x, y) - 0.5) * 0.12;
      let l = 0.68 - u * 0.10 - v * 0.12 + rimAO + fine;
      if (groove < 0.042) l -= 0.40; // carved trough shadow
      else if (groove < 0.075) l += 0.18; // raised displaced sand ridge catchlight!
      backBuf[y * N + x] = pick(SAND, l, x, y, 0.30);
      backMask[y * N + x] = 1;
    }
  }

  // ===== 2. Bake front two wooden tripod legs & gleaming brass crown finial =====
  drawLeg(frontLegs, frontMask, apexX - 4, apexY + 8, 30, 123, 4.8, 0.08);
  drawLeg(frontLegs, frontMask, apexX + 4, apexY + 8, 134, 123, 4.8, -0.06);
  // Subtle rounded wood foot caps hugging outside sand bowl
  for (const fx of [30, 134]) {
    for (let dy = -3; dy <= 5; dy++) for (let dx = -6; dx <= 6; dx++) {
      if (dx * dx * 0.8 + dy * dy * 1.4 <= 26) {
        frontLegs[(123 + dy) * N + fx + dx] = pick(WOOD, fx < 80 ? 0.38 : 0.22, fx + dx, 123 + dy, 0.2);
        frontMask[(123 + dy) * N + fx + dx] = 1;
      }
    }
  }
  // Turned gleaming brass crown finial at apex joining all tripod legs
  for (let y = 18; y <= 40; y++) {
    for (let x = apexX - 11; x <= apexX + 11; x++) {
      const dy = y - 28;
      let r = 9.5;
      if (y < 24) r = Math.sqrt(Math.max(0, 1 - Math.pow((y - 24) / 6.5, 2))) * 5.8;
      else if (y <= 32) r = 8.2 + Math.sin((y - 24) / 8 * Math.PI) * 2.2;
      else r = 9.8;
      if (Math.abs(x - apexX) > r) continue;
      const u = (x - apexX) / Math.max(1, r);
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const l = 0.20 + (-0.42 * u + 0.72 * z) * 0.72 - (dy > 6 ? 0.14 : 0);
      frontLegs[y * N + x] = pick(BRASS, l, x, y, 0.22);
      frontMask[y * N + x] = 1;
    }
  }

  // Outline both baked layers cleanly
  function outlineInto(dst, msk) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (msk[i]) continue;
        if (msk[i - 1] || msk[i + 1] || msk[i - N] || msk[i + N]) {
          dst[i] = (y > 110 || x > 118) ? OUT_D : y < 44 ? OUT_L : OUT_M;
        }
      }
    }
  }
  outlineInto(backBuf, backMask);
  outlineInto(frontLegs, frontMask);

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    buf.set(backBuf);

    // Conical brass pendulum bob tracing smooth elliptical orbit over the sand!
    const bobX = tCx + Math.sin(w) * 21.0;
    const bobY = 82 + Math.cos(w) * 7.5;
    const shX = bobX + 2;
    const shY = tCy + Math.cos(w) * 7.0;

    // 1) Crisp subtle elliptical contact shadow on the sand directly beneath brass cone
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if ((dx * dx) / 100 + (dy * dy) / 14 <= 1.0) {
          const x = Math.round(shX + dx), y = Math.round(shY + dy);
          if (backMask[y * N + x]) buf[y * N + x] = SAND[0];
        }
      }
    }

    // 2) Taut suspension cord hanging straight down from brass apex to swinging cup rim
    const cordSteps = 56;
    for (let s = 0; s <= cordSteps; s++) {
      const f = s / cordSteps;
      const cx = Math.round(apexX + (bobX - apexX) * f);
      const cy = Math.round(37 + (bobY - 11 - 37) * f);
      buf[cy * N + cx] = CORD[1];
      buf[cy * N + cx + 1] = CORD[0];
    }

    // 3) Swinging conical gleaming brass sand cup (top flat rim + turned tapered funnel tip)
    tmp.fill(0);
    const cupH = 26, cupTopR = 11.5;
    for (let dy = -12; dy <= cupH - 8; dy++) {
      const y = Math.round(bobY + dy);
      if (dy < -8) {
        // Dark inside hollow cone opening oval rim
        for (let dx = -Math.ceil(cupTopR); dx <= Math.ceil(cupTopR); dx++) {
          if (dx * dx / (cupTopR * cupTopR) + Math.pow((dy + 9.5) / 2.8, 2) <= 1.0) {
            tmp[y * N + Math.round(bobX + dx)] = (dy === -11 ? BRASS[6] : BRASS[0]);
          }
        }
        continue;
      }
      const f = clamp((dy + 8) / (cupH), 0, 1);
      const r = cupTopR * (1 - f * 0.88);
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const u = dx / Math.max(0.8, r);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Sharp vertical metallic gleam band along brass funnel wall
        const spec = Math.exp(-Math.pow((u + 0.36) * 3.4, 2)) * 0.48;
        const rimRing = (dy === -7 || dy === -2) ? 0.16 : 0;
        const l = 0.16 + (-0.40 * u + 0.65 * z) * 0.62 + spec + rimRing;
        const x = Math.round(bobX + dx);
        tmp[y * N + x] = pick(BRASS, l, x, y, 0.22);
      }
    }
    // Outline cone bob & stamp cleanly
    for (let y = 50; y < 120; y++) {
      for (let x = 38; x < 128; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          buf[i] = OUT_D;
        }
      }
    }

    // 4) Fine falling golden sand trickle dropping straight down from cone tip onto etched grooves!
    const tipX = Math.round(bobX), tipY = Math.round(bobY + cupH - 7);
    for (let y = tipY; y < Math.round(shY); y++) {
      if ((y + t) % 2 === 0 || (y % 5 === 0)) {
        buf[y * N + tipX] = SAND[5];
        if ((y + t) % 4 === 0) buf[y * N + tipX + 1] = SAND[3];
      }
    }

    // 5) Composite front wooden tripod legs & apex brass finial on top of everything
    for (let i = 0; i < N * N; i++) {
      if (frontLegs[i]) buf[i] = frontLegs[i];
    }

    // 6) Tiny sparkling quartz specks shimmering gently across etched sand rosette!
    const glints = [
      [56, 112, 0.0], [108, 108, 0.25], [74, 124, 0.5], [96, 121, 0.72], [68, 104, 0.14]
    ];
    for (const [gx, gy, ph] of glints) {
      const u = ((t / P + ph) % 1 + 1) % 1;
      if (Math.sin(u * Math.PI * 2) > 0.65) {
        buf[gy * N + gx] = SAND[6];
        buf[gy * N + gx - 1] = SAND[5];
        buf[gy * N + gx + 1] = SAND[5];
        buf[(gy - 1) * N + gx] = SAND[5];
        buf[(gy + 1) * N + gx] = SAND[5];
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return sand_pendulum_trace_hi;
},
function(){
const forest_log_skidder_hi = (() => {
  // 丸太を運ぶ黄色い林業作業重機　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const chassis = new Uint32Array(N * N);
  const cMask = new Uint8Array(N * N);
  const tmp = new Uint32Array(N * N);
  const tMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.26) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Heavy industrial forestry palettes
  const YEL = R("#61360a", "#8f540e", "#c27a14", "#e39f1e", "#f7be2c", "#ffd84d", "#ffed8a", "#fff9c7");
  const STEEL = R("#1a1f2c", "#2d3548", "#434f66", "#5f6e87", "#8494ad", "#b1bfd4", "#e0eaf5");
  const TIRE = R("#12141c", "#1e222e", "#2d3342", "#3f4659", "#555f75");
  const GLASS = R("#224973", "#3673a8", "#5ea3d9", "#9fd2f5", "#ddf2ff", "#ffffff");
  const BARK = R("#2b1710", "#452518", "#613521", "#7f482c", "#9e5e3a");
  const ENDCUT = R("#875c38", "#b38154", "#d6a774", "#edd0a1", "#faebcc");
  const SMOKE = R("#7a8899", "#a3b0bf", "#cbd5e0", "#e6edf5", "#ffffff");
  const OUT_D = hex("#18151d"), OUT_M = hex("#322d36"), OUT_L = hex("#59492a");

  function fillPoly(dst, msk, pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(4, Math.ceil(xs[i])); x <= Math.min(N - 5, Math.floor(xs[i + 1])); x++) {
          const idx = y * N + x;
          dst[idx] = fn(x, y);
          msk[idx] = 1;
        }
      }
    }
  }

  // ===== Bake static articulated forestry skidder body (hood left, cab center, grapple right) =====
  // Rear low armored undercarriage frame beam
  fillPoly(chassis, cMask, [[26, 98], [120, 96], [122, 114], [26, 114]], (x, y) =>
    pick(STEEL, 0.28 + (y < 102 ? 0.22 : -0.10), x, y, 0.22));
  // Front-left angled steel dozer blade foot peeking low left
  fillPoly(chassis, cMask, [[18, 92], [27, 94], [26, 116], [17, 113]], (x, y) =>
    pick(YEL, 0.42 + (y < 100 ? 0.26 : -0.14) - (x < 20 ? 0.14 : 0), x, y, 0.2));
  // Vertical chrome/steel exhaust stack rising front-left of cab
  fillPoly(chassis, cMask, [[44, 48], [50, 48], [50, 74], [44, 74]], (x, y) =>
    pick(STEEL, x < 47 ? 0.72 : 0.24, x, y, 0.2));
  fillPoly(chassis, cMask, [[42, 46], [51, 44], [52, 48], [43, 50]], (x, y) =>
    pick(STEEL, 0.62, x, y, 0.2));
  // Front engine hood (yellow with louvered dark radiator grille & headlights!)
  fillPoly(chassis, cMask, [[22, 82], [26, 73], [60, 70], [60, 102], [22, 102]], (x, y) => {
    const louver = x >= 27 && x <= 42 && y >= 79 && y <= 94 && ((y - 79) % 4 < 2);
    if (louver) return STEEL[0];
    let l = 0.62 - (y - 72) * 0.012 - (x > 52 ? 0.10 : 0);
    if (y <= 76) l += 0.22;
    return pick(YEL, l, x, y, 0.24);
  });
  // Recessed round headlamp on front-left nose
  for (let dy = -3; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (dx * dx + dy * dy <= 7) chassis[(86 + dy) * N + (23 + dx)] = (dy < 0 ? hex("#fffef0") : hex("#ffd970"));
  }
  // Sturdy ROPS cab enclosure (dark steel frame + sky-blue reflective glass panes + yellow roof!)
  fillPoly(chassis, cMask, [[60, 47], [92, 47], [95, 76], [95, 102], [58, 102]], (x, y) => {
    let l = 0.56 - (x - 60) * 0.006 - (y - 47) * 0.006;
    if (y < 52) l = 0.84; // bright sunlit cab roof cap
    return pick(YEL, l, x, y, 0.22);
  });
  // Roof amber warning beacon pip
  for (let y = 41; y <= 47; y++) for (let x = 74; x <= 82; x++) {
    chassis[y * N + x] = (x < 78 && y < 44) ? hex("#fff0ad") : hex("#f58a1f");
    cMask[y * N + x] = 1;
  }
  // Recessed reflective cab side glass with diagonal glare streak
  fillPoly(chassis, cMask, [[63, 52], [89, 52], [91, 74], [62, 74]], (x, y) => {
    const u = (x - 75) / 14, v = (y - 63) / 11;
    const glare = Math.abs(u + v + 0.35) < 0.26 || Math.abs(u + v - 0.30) < 0.14;
    if (glare) return GLASS[4];
    if (y === 52 || x === 63) return STEEL[0];
    return pick(GLASS, 0.54 - v * 0.36 - u * 0.14, x, y, 0.22);
  });
  // Cab vertical steel door mullion
  for (let y = 52; y <= 74; y++) {
    chassis[y * N + 74] = STEEL[0];
    chassis[y * N + 75] = STEEL[2];
  }
  // Center articulated hinge joint & heavy rear arch fender
  fillPoly(chassis, cMask, [[94, 72], [116, 76], [122, 92], [118, 102], [94, 102]], (x, y) => {
    let l = 0.50 - (y - 74) * 0.014 + (x < 104 ? 0.12 : -0.10);
    if (y <= 78) l += 0.22;
    return pick(YEL, l, x, y, 0.24);
  });

  // Heavy articulated steel hydraulic log-grapple boom arcing right
  fillPoly(chassis, cMask, [[96, 62], [108, 60], [132, 74], [128, 84], [103, 72], [94, 72]], (x, y) =>
    pick(STEEL, 0.36 + (y < 68 ? 0.24 : -0.08) - (x > 118 ? 0.10 : 0), x, y, 0.24));
  // Hydraulic silver piston cylinder rod under boom
  fillPoly(chassis, cMask, [[95, 81], [118, 74], [119, 78], [96, 85]], (x, y) =>
    pick(STEEL, 0.72 - (y - 75) * 0.04, x, y, 0.16));
  // Grapple pin hinge rivet
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (dx * dx + dy * dy <= 7) chassis[(79 + dy) * N + (129 + dx)] = (dx < 0 ? STEEL[5] : STEEL[0]);
  }

  // Paint heavy treaded rotating rubber block tire into buf at (wx, wy)
  function drawTire(wx, wy, rad, rotAng) {
    const innerR = rad * 0.50;
    const hubR = rad * 0.28;
    const LUGS = 10;
    const x0 = Math.max(4, Math.floor(wx - rad - 5)), x1 = Math.min(N - 5, Math.ceil(wx + rad + 5));
    const y0 = Math.max(4, Math.floor(wy - rad - 5)), y1 = Math.min(N - 5, Math.ceil(wy + rad + 5));
    tmp.fill(0);
    tMask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - wx, dy = y - wy;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx) - rotAng;
        const lugWave = Math.cos(ang * LUGS);
        const outerR = rad + (lugWave > 0.22 ? 3.2 : -0.6);
        if (d > outerR) continue;
        const i = y * N + x;
        if (d > innerR) {
          // Deep chunky rubber tread lug with recessed sidewall rim
          const lit = 0.42 - (dx / rad) * 0.20 - (dy / rad) * 0.26;
          const groove = d > rad - 2.6 && lugWave <= 0.22 ? -0.25 : (lugWave > 0.22 && d > rad - 1.2 ? 0.18 : 0);
          const wallRing = Math.abs(d - innerR - 4.5) < 1.2 ? 0.14 : 0;
          tmp[i] = pick(TIRE, lit + groove + wallRing, x, y, 0.24);
        } else if (d > hubR) {
          // Deep yellow painted steel wheel rim dish with bolts
          const bolt = d > hubR + 3.0 && d < innerR - 2.0 && Math.cos(ang * 5) > 0.90;
          if (bolt) tmp[i] = STEEL[0];
          else tmp[i] = pick(YEL, 0.56 - (dx / innerR) * 0.25 - (dy / innerR) * 0.25, x, y, 0.22);
        } else {
          // Center heavy steel axle hub nut
          tmp[i] = pick(STEEL, 0.48 - (dx / hubR) * 0.28 - (dy / hubR) * 0.24, x, y, 0.20);
        }
        tMask[i] = 1;
      }
    }
    // Crisp dark outline hugging spinning tread lugs!
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * N + x;
        if (tMask[i]) { buf[i] = tmp[i]; continue; }
        if (tMask[i - 1] || tMask[i + 1] || tMask[i - N] || tMask[i + N]) {
          buf[i] = OUT_D;
        }
      }
    }
  }

  // Paint hanging grapple claw holding rustic bundle of rough cedar/pine logs!
  function drawGrappleAndLogs(sway) {
    tmp.fill(0);
    tMask.fill(0);
    const gx = 129 + sway * 1.4, gy = 98 + Math.abs(sway) * 0.5;
    // Two curved steel grapple jaws hugging log stack
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 24; s++) {
        const t = s / 24;
        const px = gx + side * (5 + Math.sin(t * Math.PI) * 14);
        const py = 81 + t * 28;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) {
            const i = Math.round(py + dy) * N + Math.round(px + dx);
            tmp[i] = pick(STEEL, side < 0 ? 0.52 : 0.24, px + dx, py + dy, 0.2);
            tMask[i] = 1;
          }
        }
      }
    }
    // Three stacked rustic cut logs showing bark side texture + circular pale end-grain rings!
    const logs = [
      { cx: gx + 3, cy: gy + 11, r: 9.2 },
      { cx: gx - 5, cy: gy + 2, r: 8.6 },
      { cx: gx + 8, cy: gy - 1, r: 8.2 }
    ];
    for (const lg of logs) {
      // Short perspective bark body extending back-left slightly behind face
      for (let s = 12; s >= 1; s--) {
        const bx = lg.cx - s * 0.9, by = lg.cy - s * 0.2;
        for (let dy = -Math.ceil(lg.r); dy <= Math.ceil(lg.r); dy++) {
          const y = Math.round(by + dy), x = Math.round(bx);
          if (x < 6 || x >= N - 6) continue;
          const bark = Math.sin(dy * 0.9 + s * 0.4) * 0.14;
          tmp[y * N + x] = pick(BARK, 0.42 - dy * 0.03 + bark, x, y, 0.25);
          tMask[y * N + x] = 1;
        }
      }
      // Circular cut end face with concentric tree growth rings!
      for (let dy = -Math.ceil(lg.r); dy <= Math.ceil(lg.r); dy++) {
        for (let dx = -Math.ceil(lg.r); dx <= Math.ceil(lg.r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > lg.r) continue;
          const x = Math.round(lg.cx + dx), y = Math.round(lg.cy + dy);
          const i = y * N + x;
          if (d > lg.r - 1.8) tmp[i] = BARK[1];
          else {
            const ring = Math.sin(d * 2.2) > 0.35 ? -0.14 : 0.08;
            tmp[i] = pick(ENDCUT, 0.62 + ring - (dx + dy) * 0.02, x, y, 0.24);
          }
          tMask[i] = 1;
        }
      }
    }
    // Outline grapple & logs and stamp over buf
    for (let y = 74; y < N - 10; y++) {
      for (let x = 96; x < N - 4; x++) {
        const i = y * N + x;
        if (tMask[i]) { buf[i] = tmp[i]; continue; }
        if (tMask[i - 1] || tMask[i + 1] || tMask[i - N] || tMask[i + N]) {
          buf[i] = OUT_D;
        }
      }
    }
  }

  // Outline static chassis
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (cMask[i]) continue;
      if (cMask[i - 1] || cMask[i + 1] || cMask[i - N] || cMask[i + N]) {
        chassis[i] = (y > 92 || x > 110) ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    const bounce = Math.round(Math.sin(w * 4) * 1.1);
    const rot = -w * 2; // smooth heavy tire rotation driving left!
    buf.fill(0);

    // 1) Engine & cab chassis bouncing slightly over forest terrain
    for (let y = 36; y < 130; y++) {
      const dy = y + bounce;
      for (let x = 14; x < 140; x++) {
        const col = chassis[y * N + x];
        if (col) buf[dy * N + x] = col;
      }
    }

    // 2) Heavy swinging log stack clamped in rear hydraulic grapple
    drawGrappleAndLogs(Math.sin(w * 2));

    // 3) Huge rugged rubber block tires spinning steadily in foreground
    drawTire(46, 111, 21.5, rot);
    drawTire(98, 111, 21.5, rot + 0.35);

    // 4) Cute billowing opaque diesel exhaust smoke puffs chugging upward!
    const puffs = [
      { ph: 0.00, r: 5.5, dx: 6, dy: -22 },
      { ph: 0.33, r: 7.2, dx: 12, dy: -24 },
      { ph: 0.66, r: 6.2, dx: 9, dy: -20 }
    ];
    for (const pf of puffs) {
      const u = ((t / P - pf.ph) % 1 + 1) % 1;
      const rad = pf.r * (0.45 + 0.72 * Math.sin(u * Math.PI));
      if (rad < 1.8) continue;
      const cx = 48 + pf.dx * u + Math.sin(u * Math.PI * 2) * 2.5;
      const cy = 44 + pf.dy * u;
      for (let y = Math.floor(cy - rad - 1); y <= Math.ceil(cy + rad + 1); y++) {
        for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
          const d = Math.hypot(x - cx, y - cy) / rad;
          if (d > 1.0) continue;
          const i = y * N + x;
          if (d > 0.80) buf[i] = SMOKE[0];
          else buf[i] = pick(SMOKE, 0.38 + (1 - d) * 0.56 - (y - cy) * 0.04, x, y, 0.32);
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return forest_log_skidder_hi;
},
function(){
const snow_depth_measure_pole_hi = (() => {
  // 雪の深さを測る赤白の積雪標柱　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Crisp alpine winter palettes
  const RED = R("#61101d", "#941928", "#c92732", "#eb4142", "#ff6d63", "#ffa89c", "#ffe0da");
  const WHITE = R("#6f8eb2", "#9bb7d6", "#c6daec", "#e4f0fa", "#f6fbff", "#ffffff");
  const SNOW = R("#5a82b0", "#82a8cf", "#adc9e6", "#d4e6f7", "#ecf5fc", "#ffffff");
  const METAL = R("#222b3d", "#3d4a63", "#647591", "#98abc4", "#d6e2f2");
  const OUT_D = hex("#1b2a42"), OUT_M = hex("#364f70"), OUT_L = hex("#58789e");

  // ===== Bake static vertical snow-depth pole + snowdrift mound =====
  const pX = 82, pW = 13.5, pTop = 22, pBot = 122;

  // Vertical cylindrical painted pole with alternating crisp red & white measurement bands!
  for (let y = pTop; y <= pBot; y++) {
    const band = Math.floor((y - (pTop + 6)) / 14);
    const isRed = (band % 2 === 0) && y >= pTop + 6;
    const isCap = y < pTop + 8;
    for (let x = Math.round(pX - pW); x <= Math.round(pX + pW); x++) {
      const u = (x - pX) / pW;
      if (isCap) {
        const capR = pW + 2.5;
        if (Math.hypot((x - pX) / capR, (y - (pTop + 8)) / 8.5) > 1.0) continue;
        const n = (x - pX) / capR;
        const z = Math.sqrt(Math.max(0, 1 - n * n));
        base[y * N + x] = pick(METAL, 0.24 + (-0.42 * n + 0.72 * z) * 0.72, x, y, 0.22);
        baseMask[y * N + x] = 1;
        continue;
      }
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const ndl = clamp(-0.48 * u + 0.78 * z + 0.14, 0, 1);
      // Slight glossy enamel sheen running vertically down pole face
      const spec = Math.exp(-Math.pow((u + 0.36) * 3.8, 2)) * 0.30;
      const inTickLong = (y - (pTop + 6)) % 14 === 0 && x > pX + 2;
      const inTickShort = (y - (pTop + 6)) % 7 === 0 && x > pX + 6;
      const fine = (hash2(x, y) - 0.5) * 0.03;
      let col;
      if (inTickLong || inTickShort) {
        col = hex("#1d2638"); // crisp graduated side ruler tick marks!
      } else if (isRed) {
        col = pick(RED, 0.12 + ndl * 0.70 + spec + fine, x, y, 0.26);
      } else {
        col = pick(WHITE, 0.16 + ndl * 0.72 + spec + fine, x, y, 0.26);
      }
      base[y * N + x] = col;
      baseMask[y * N + x] = 1;
    }
  }
  // Small dark painted centimeter numerals/dots hint along front white bands
  for (let band = 1; band < 7; band += 2) {
    const by = pTop + 6 + band * 14 + 6;
    if (by > 110) continue;
    for (let k = 0; k < 2; k++) {
      base[(by + k * 2) * N + (pX + 4)] = METAL[1];
      base[(by + k * 2) * N + (pX + 5)] = METAL[1];
    }
  }
  // Metal collar ring near top for mounting wind marker pennant
  for (let y = 42; y <= 46; y++) {
    for (let x = Math.round(pX - pW - 1); x <= Math.round(pX + pW + 2); x++) {
      const u = (x - pX) / (pW + 2);
      base[y * N + x] = pick(METAL, 0.36 - u * 0.34 + (y === 43 ? 0.24 : 0), x, y, 0.2);
      baseMask[y * N + x] = 1;
    }
  }

  // Soft plump rounded snow cap perched naturally atop the pole dome
  for (let y = 17; y <= 27; y++) {
    for (let x = Math.round(pX - 15); x <= Math.round(pX + 15); x++) {
      const u = (x - pX) / 14.5, v = (y - 24) / 7.5;
      if (u * u + v * v > 1.0 || v > 0.28 + Math.sin(u * 4) * 0.18) continue;
      base[y * N + x] = pick(SNOW, 0.62 - u * 0.22 - v * 0.36, x, y, 0.24);
      baseMask[y * N + x] = 1;
    }
  }

  // Lush sculpted pillowy snowdrift mound burying the pole base (bottom half!)
  const mCx = 82, mBaseY = 138;
  for (let y = 104; y <= mBaseY; y++) {
    for (let x = 26; x <= 138; x++) {
      const u = (x - mCx) / 53.5;
      const v = (y - 129) / 21.5;
      const ripple = Math.sin(u * 3.8 + 0.5) * 0.08 + (vnoise(x * 0.18, y * 0.18) - 0.5) * 0.06;
      const d = Math.hypot(u, v) + ripple;
      // Slightly wider flat bottom snow base skirt
      if (y > 128) {
        if (Math.abs(u) > 1.02 - (y - 128) * 0.03) continue;
      } else if (d > 1.0) continue;

      const lit = clamp(0.68 - u * 0.24 - (y - 108) * 0.022 + (vnoise(x * 0.24, y * 0.24) - 0.5) * 0.10, 0, 1);
      // Soft cool-blue cast shadow right beneath and right of pole base!
      const poleAO = Math.hypot((x - (pX + 5)) / 18, (y - 118) / 8) < 1.0 && y > 113 ? -0.32 : 0;
      const crest = (y < 116 && Math.abs(u) < 0.72) ? 0.16 : 0;
      base[y * N + x] = pick(SNOW, lit + poleAO + crest, x, y, 0.28);
      baseMask[y * N + x] = 1;
    }
  }

  // Soft snow collar clinging directly around pole insertion spot
  for (let dy = -3; dy <= 5; dy++) {
    for (let dx = -19; dx <= 19; dx++) {
      const d = Math.hypot(dx / 18.5, dy / 5.5);
      if (d <= 1.0 && Math.abs(dx) > 6) {
        const x = pX + dx, y = 113 + dy;
        base[y * N + x] = pick(SNOW, 0.78 - dy * 0.08 - dx * 0.008, x, y, 0.22);
        baseMask[y * N + x] = 1;
      }
    }
  }

  // Selective cool winter outline wrapping the snow-depth marker & drift
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (baseMask[i]) continue;
      if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
        base[i] = (y > 122 || x > 106) ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Crisp falling pixel snow flakes drifting peacefully left-to-right!
  const flakes = [];
  for (let k = 0; k < 14; k++) {
    flakes.push({
      bx: 22 + hash2(k, 3) * 120,
      ph: hash2(k, 11),
      speed: k % 3 === 0 ? 1 : 2,
      sway: 4 + hash2(k, 17) * 7,
      big: k % 3 === 0
    });
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    buf.set(base);

    // Fluttering white-and-red wind marker pennant attached to upper-right collar!
    tmp.fill(0);
    const fx0 = Math.round(pX + pW + 1), fy0 = 43;
    for (let s = 0; s <= 26; s++) {
      const f = s / 26;
      const waveY = Math.sin(w * 2 - f * 3.8) * (f * 4.2);
      const halfH = 7.5 * (1 - f * 0.55);
      const x = fx0 + s;
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const y = Math.round(fy0 + 4 + waveY + dy);
        // Classic white field with red cross stripe!
        const isStripe = (s > 8 && s < 17 && Math.abs(dy) < 2.2) || (s > 11 && s < 14 && Math.abs(dy) < halfH - 1.5);
        tmp[y * N + x] = isStripe
          ? pick(RED, 0.58 + Math.cos(w * 2 - f * 3.8) * 0.14, x, y, 0.2)
          : pick(WHITE, 0.72 + Math.cos(w * 2 - f * 3.8) * 0.12 - dy * 0.03, x, y, 0.2);
      }
    }
    for (let y = 32; y < 68; y++) {
      for (let x = fx0 - 1; x < fx0 + 30; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          buf[i] = OUT_M;
        }
      }
    }

    // Gently falling snowflake crystals floating across background and foreground
    for (const fl of flakes) {
      const u = ((t / P * fl.speed + fl.ph) % 1 + 1) % 1;
      const fx = Math.round(fl.bx + Math.sin(u * Math.PI * 2 + fl.ph * 6) * fl.sway);
      const fy = Math.round(14 + u * 124);
      if (fx < 10 || fx > N - 11 || fy < 14 || fy > N - 14) continue;
      if (fl.big) {
        buf[fy * N + fx] = SNOW[5];
        buf[fy * N + fx - 1] = SNOW[3];
        buf[fy * N + fx + 1] = SNOW[3];
        buf[(fy - 1) * N + fx] = SNOW[3];
        buf[(fy + 1) * N + fx] = SNOW[3];
        // Tiny icy rim dots so flakes pop clearly on light backgrounds too
        buf[(fy - 1) * N + fx - 1] = SNOW[1];
        buf[(fy + 1) * N + fx + 1] = SNOW[1];
      } else {
        buf[fy * N + fx] = SNOW[5];
        buf[fy * N + fx + 1] = SNOW[2];
        buf[(fy + 1) * N + fx] = SNOW[2];
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return snow_depth_measure_pole_hi;
},
function(){
const paper_fastener_brads_hi = (() => {
  // 割りピンが詰まった小さな丸缶　12fps・27コマ
  const N = 164, P = 27;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.26) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Cool brushed silver tin + rich gleaming golden brass brads!
  const TIN = R("#1e293d", "#33445e", "#4f6685", "#768fad", "#a4bcd4", "#cfe1f2", "#eef6ff");
  const GLASS = R("#5a7ba3", "#8cb0d4", "#c8e0f5", "#f0f9ff");
  const GOLD = R("#47260b", "#754110", "#a66418", "#d48d22", "#f2b838", "#ffdb63", "#fff1a6", "#ffffff");
  const OUT_D = hex("#181e2c"), OUT_M = hex("#343f54"), OUT_L = hex("#586882");

  // ===== Bake upper-left round brushed steel tin filled with tiny gleaming brass brads =====
  const tCx = 56, tCy = 57, tRx = 38.0, tRy = 25.0, tH = 24;

  // Cylindrical tin wall descending cleanly
  for (let y = tCy; y <= tCy + tH; y++) {
    for (let x = Math.floor(tCx - tRx); x <= Math.ceil(tCx + tRx); x++) {
      const u = (x - tCx) / tRx;
      if (Math.abs(u) > 1.0) continue;
      const bottomY = tCy + tH * 0.45 + Math.sqrt(Math.max(0, 1 - u * u)) * tRy * 0.92;
      if (y > bottomY) continue;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const spec = Math.exp(-Math.pow((u + 0.48) * 3.8, 2)) * 0.35;
      const rimStep = (y > tCy + 8 && y < tCy + 11) ? -0.18 : 0;
      base[y * N + x] = pick(TIN, 0.16 + (-0.38 * u + 0.65 * z) * 0.60 + spec + rimStep, x, y, 0.24);
      baseMask[y * N + x] = 1;
    }
  }
  // Stepped brushed metallic top lid rim ring
  for (let y = Math.floor(tCy - tRy - 2); y <= Math.ceil(tCy + tRy + 2); y++) {
    for (let x = Math.floor(tCx - tRx - 1); x <= Math.ceil(tCx + tRx + 1); x++) {
      const u = (x - tCx) / tRx, v = (y - tCy) / tRy;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.66) {
        // Metallic outer beveled rim flange
        const lit = 0.56 - u * 0.24 - v * 0.28 + (d > 0.90 ? 0.16 : d < 0.72 ? -0.22 : 0);
        base[i] = pick(TIN, lit, x, y, 0.24);
      } else {
        // Dark tin interior recess packed with gleaming tiny golden brass brads!
        base[i] = hex("#362010");
      }
      baseMask[i] = 1;
    }
  }
  // Dense jumbled pile of miniature golden brass brad dome heads inside tin clear pane!
  for (let k = 0; k < 34; k++) {
    const ang = hash2(k, 7) * Math.PI * 2;
    const rad = Math.sqrt(hash2(k, 13)) * 0.68;
    const bx = tCx + Math.cos(ang) * (tRx * rad * 0.85);
    const by = tCy + Math.sin(ang) * (tRy * rad * 0.85);
    const r = 3.2 + hash2(k, 23) * 1.4;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const x = Math.round(bx + dx), y = Math.round(by + dy);
        if (Math.pow((x - tCx) / (tRx * 0.78), 2) + Math.pow((y - tCy) / (tRy * 0.78), 2) > 1.0) continue;
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        const z = Math.sqrt(1 - d * d);
        if (d > 0.82) base[y * N + x] = GOLD[0];
        else if (dx < 0 && dy < 0 && d < 0.45) base[y * N + x] = GOLD[6];
        else base[y * N + x] = pick(GOLD, 0.16 + (-0.35 * (dx / r) - 0.45 * (dy / r) + 0.72 * z) * 0.72, x, y, 0.22);
      }
    }
  }
  // Subtle crisp diagonal transparent clear-lid reflection streak across brads!
  for (let y = Math.floor(tCy - tRy * 0.76); y <= Math.ceil(tCy + tRy * 0.76); y++) {
    for (let x = Math.floor(tCx - tRx * 0.76); x <= Math.ceil(tCx + tRx * 0.76); x++) {
      const u = (x - tCx) / (tRx * 0.78), v = (y - tCy) / (tRy * 0.78);
      if (u * u + v * v > 0.94) continue;
      if (Math.abs(u * 0.7 + v + 0.35) < 0.14 || Math.abs(u * 0.7 + v - 0.18) < 0.06) {
        if (((x + y) & 1) === 0 || Math.abs(u * 0.7 + v + 0.35) < 0.07) {
          base[y * N + x] = GLASS[3];
        }
      }
    }
  }

  // Selective cool steel outline around round tin
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (baseMask[i]) continue;
      if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
        base[i] = (y > 84 || x > 82) ? OUT_D : y < 52 ? OUT_L : OUT_M;
      }
    }
  }

  // Helper: draw one chunky gleaming golden brass split-pin paper fastener (brad) with opening prongs!
  function drawBrad(hx, hy, baseAng, headR, legLen, spread) {
    tmp.fill(0);
    // Two split brass prongs emerging beneath dome head and snapping open left & right!
    for (const side of [-1, 1]) {
      const pAng = baseAng + side * (spread * 0.95);
      const ca = Math.cos(pAng), sa = Math.sin(pAng);
      const px = -sa, py = ca;
      for (let s = 0; s <= legLen; s++) {
        const w = 3.8 * (1 - (s / legLen) * 0.25);
        for (let o = -Math.ceil(w); o <= Math.ceil(w); o++) {
          const x = Math.round(hx + ca * s + px * o);
          const y = Math.round(hy + sa * s + py * o);
          if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
          const u = o / w;
          const l = 0.26 + (1 - Math.abs(u)) * 0.56 - side * 0.08 - (s / legLen) * 0.10;
          tmp[y * N + x] = pick(GOLD, l, x, y, 0.2);
        }
      }
    }
    // Chunky glossy dome head sitting cleanly atop split hinge
    const x0 = Math.max(4, Math.floor(hx - headR - 1)), x1 = Math.min(N - 5, Math.ceil(hx + headR + 1));
    const y0 = Math.max(4, Math.floor(hy - headR - 1)), y1 = Math.min(N - 5, Math.ceil(hy + headR + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - hy) / headR;
      for (let x = x0; x <= x1; x++) {
        const u = (x - hx) / headR;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const z = Math.sqrt(1 - rr);
        const ndl = clamp(-0.44 * u - 0.56 * v + 0.70 * z, 0, 1);
        const spec = Math.hypot(u + 0.36, v + 0.36) < 0.28;
        if (spec) tmp[y * N + x] = GOLD[7];
        else tmp[y * N + x] = pick(GOLD, 0.14 + ndl * 0.74, x, y, 0.24);
      }
    }
    // Crisp dark bronze-umber outline wrapping brad & stamp onto buf
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          buf[i] = OUT_D;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    buf.set(base);

    // Crisp playful snap-open / close cycle for both brass brads' split legs!
    const snapA = Math.pow((Math.sin(w) + 1) * 0.5, 1.4);
    const snapB = Math.pow((Math.sin(w + Math.PI * 0.85) + 1) * 0.5, 1.4);

    // Upper-right smaller tilted brad (head up-right, prongs fanning diagonally)
    drawBrad(120, 62, Math.PI * 0.62, 12.2, 29, 0.12 + snapB * 0.72);
    // Foreground bold upright brass brad (bottom-center-left, prongs snapping wide open!)
    drawBrad(78, 102, Math.PI * 0.5, 14.8, 34, 0.10 + snapA * 0.90);

    // Subtle crisp metallic star glint winking on tin glass rim & hero brad crest
    if (Math.sin(w * 2) > 0.45) {
      const gx = 72, gy = 95;
      for (let k = -3; k <= 3; k++) {
        buf[gy * N + gx + k] = GOLD[7];
        buf[(gy + k) * N + gx] = GOLD[7];
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return paper_fastener_brads_hi;
},
function(){
const wooden_jar_opener_wrench_hi = (() => {
  // 固い瓶蓋を開ける木製オープナー　12fps・44コマ
  const N = 164, P = 44;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const src = new Uint32Array(N * N);
  const srcMask = new Uint8Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Warm honey-oak hardwood handle + crisp brushed stainless serrated gripping blades!
  const WOOD = R("#381c0f", "#5e3018", "#854823", "#ab6230", "#cc8044", "#e4a366", "#f7cc96");
  const STEEL = R("#1e2736", "#39465e", "#5b6c87", "#8497b3", "#b4c6de", "#e0ecf8", "#ffffff");
  const DASH = R("#b87518", "#e8a830", "#ffe070");
  const OUT_D = hex("#241512"), OUT_M = hex("#45291d"), OUT_L = hex("#6e462b");

  // Diagonal orientation: rounded handle bottom-left -> wide V-jaw opening toward upper-right!
  const angBase = -Math.PI * 0.25;
  const ca = Math.cos(angBase), sa = Math.sin(angBase);
  const cxO = 76, cyO = 88;

  // Evaluate signed shape of V-wrench in local coords (u along wrench, v across width)
  function wrenchSDF(u, v) {
    // Handle runs u from -58 to -4, rounded end cap, slight ergonomic swell
    if (u < -8) {
      const t = clamp((-u - 8) / 48, 0, 1);
      const hw = 10.5 + Math.sin(t * Math.PI * 0.9) * 1.8;
      const cap = u < -46 ? Math.hypot(u + 46, v) - hw : Math.abs(v) - hw;
      return cap;
    }
    // Wide forked V-jaw opening u from -8 to +56
    const t = clamp((u + 8) / 64, 0, 1);
    const outerHW = 12.2 + t * 22.5;
    const innerHW = Math.max(0, t * 17.5 - 1.5);
    if (u > 56) return 10;
    const inArm = Math.abs(v) <= outerHW && Math.abs(v) >= innerHW;
    // Softly rounded jaw arm outer tips
    if (u > 49) {
      const tipDist = Math.hypot(u - 49, Math.abs(v) - (outerHW + innerHW) * 0.5);
      return tipDist - (outerHW - innerHW) * 0.52;
    }
    return inArm ? -Math.min(outerHW - Math.abs(v), Math.abs(v) - innerHW) : 2;
  }

  // Paint extruded solid wooden thickness rim (bottom-right depth wall) then top polished hardwood face
  for (let pass = 0; pass < 2; pass++) {
    const zOffX = pass === 0 ? 5.5 : 0;
    const zOffY = pass === 0 ? 6.5 : 0;
    for (let y = 14; y < N - 14; y++) {
      for (let x = 14; x < N - 14; x++) {
        const dx = x - cxO - zOffX, dy = y - cyO - zOffY;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const sdf = wrenchSDF(u, v);
        if (sdf > 0) continue;
        // Drilled hanging lanyard hole near rounded handle end!
        if (Math.hypot(u + 44, v) < 4.4) continue;
        const i = y * N + x;
        if (pass === 0) {
          src[i] = pick(WOOD, 0.16 + (v < 0 ? 0.18 : 0), x, y, 0.24);
          srcMask[i] = 1;
        } else {
          // Flowing natural honey-oak grain running lengthwise down handle & forks
          const grain = Math.sin((v * 0.72 + Math.sin(u * 0.08) * 2.2) + vnoise(u * 0.08, v * 0.16) * 2.6) * 0.12;
          const bevel = sdf > -2.4 ? (v < 0 ? 0.22 : -0.14) : 0;
          const l = clamp(0.56 - v * 0.008 - u * 0.001 + grain + bevel, 0, 1);
          src[i] = pick(WOOD, l, x, y, 0.26);
          srcMask[i] = 1;
        }
      }
    }
  }

  // Embedded crisp serrated steel gripping blades lining both inner edges of the V-groove!
  for (const side of [-1, 1]) {
    for (let u = -4; u <= 49; u += 0.6) {
      const t = clamp((u + 8) / 64, 0, 1);
      const innerHW = Math.max(0, t * 17.5 - 1.5);
      // Sawtooth serrated profile biting inward into V-slot!
      const tooth = ((u + 10) % 5.5) / 5.5;
      const toothH = tooth < 0.5 ? tooth * 6.4 : (1 - tooth) * 6.4;
      for (let d = -3.8; d <= toothH; d += 0.6) {
        const v = side * (innerHW - d);
        const x = Math.round(cxO + u * ca - v * sa);
        const y = Math.round(cyO + u * sa + v * ca);
        if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
        const i = y * N + x;
        const l = d > 1.2 ? 0.88 : d < -1.8 ? 0.28 : (side < 0 ? 0.68 : 0.44);
        src[i] = pick(STEEL, l, x, y, 0.2);
        srcMask[i] = 1;
      }
    }
    // Tiny mounting rivets pinning steel serrated blade to wooden jaw
    for (const ru of [10, 26, 40]) {
      const t = clamp((ru + 8) / 64, 0, 1);
      const rv = side * (Math.max(0, t * 17.5 - 1.5) + 5.5);
      const x = Math.round(cxO + ru * ca - rv * sa);
      const y = Math.round(cyO + ru * sa + rv * ca);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        src[(y + dy) * N + x + dx] = (dx < 0 && dy < 0) ? STEEL[6] : STEEL[1];
      }
    }
  }

  // Selective colored outline around wrench + hanging hole edge
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (srcMask[i]) continue;
      if (srcMask[i - 1] || srcMask[i + 1] || srcMask[i - N] || srcMask[i + N]) {
        src[i] = (y > 92 || x > 98) ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Rotate wrench cleanly around handle-mid pivot (torque-wrench twisting motion!)
  const pivX = 62, pivY = 102;

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    // Firm twisting grip motion with subtle torque pause at peak
    const twist = Math.sin(w) * 0.145 + Math.sin(w * 2) * 0.025;
    const caR = Math.cos(-twist), saR = Math.sin(-twist);
    buf.fill(0);

    for (let y = 6; y < N - 6; y++) {
      const dy = y - pivY;
      for (let x = 6; x < N - 6; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * caR - dy * saR);
        const sy = Math.round(pivY + dx * saR + dy * caR);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const col = src[sy * N + sx];
          if (col) buf[y * N + x] = col;
        }
      }
    }

    // Crisp curved golden motion-arc dashes outside twisting jaw tips!
    const dashShow = Math.abs(Math.cos(w)) > 0.25;
    if (dashShow) {
      const dir = Math.cos(w) >= 0 ? 1 : -1;
      for (let k = 0; k < 14; k++) {
        if ((k % 5) === 3 || (k % 5) === 4) continue;
        const a = -1.25 + k * 0.08 * dir;
        const mx = Math.round(pivX + Math.cos(a) * 74);
        const my = Math.round(pivY + Math.sin(a) * 74);
        if (mx > 8 && mx < N - 8 && my > 8 && my < N - 8) {
          buf[my * N + mx] = DASH[2];
          buf[my * N + mx + 1] = DASH[1];
          buf[(my + 1) * N + mx] = DASH[0];
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_jar_opener_wrench_hi;
},
function(){
const offline_cache_cloud_ui_hi = (() => {
  // オフライン保存の雲チェックUI　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const cloudBase = new Uint32Array(N * N);
  const cloudMask = new Uint8Array(N * N);
  const badgeBase = new Uint32Array(N * N);
  const badgeMask = new Uint8Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Luminous glossy UI sky-blue cloud + rich emerald enamel checkmark badge!
  const SKY = R("#225ea8", "#3580cc", "#4da2e8", "#6ec0fa", "#96d7ff", "#c4ebff", "#e8f8ff", "#ffffff");
  const GREEN = R("#063d26", "#0b6139", "#138a4d", "#21b862", "#47dc80", "#8cf2b0", "#d4ffe2", "#ffffff");
  const OUT_CLOUD = hex("#18365c"), OUT_CLOUD_L = hex("#2e6194");
  const OUT_GREEN = hex("#062619"), OUT_GREEN_L = hex("#135235");

  // ===== 1. Bake plump glossy rounded UI cloud =====
  const lobes = [
    { cx: 50, cy: 84, r: 28 },
    { cx: 74, cy: 62, r: 30 },
    { cx: 102, cy: 70, r: 24 },
    { cx: 112, cy: 89, r: 22 }
  ];
  for (let y = 26; y <= 116; y++) {
    for (let x = 18; x <= 140; x++) {
      let inside = false;
      for (const l of lobes) {
        if (Math.hypot(x - l.cx, y - l.cy) <= l.r) { inside = true; break; }
      }
      // Smooth flat plump lower cloud base spanning between left & right bottom puffs
      if (x >= 48 && x <= 112 && y >= 76 && y <= 111) inside = true;
      if (!inside) continue;
      cloudMask[y * N + x] = 1;
    }
  }
  // Compute signed-like interior shading using vertical cushion gradient + distance to puff edge!
  for (let y = 26; y <= 116; y++) {
    for (let x = 18; x <= 140; x++) {
      const i = y * N + x;
      if (!cloudMask[i]) continue;
      let minEdge = 99;
      for (let d = 1; d <= 10; d++) {
        if (!cloudMask[i - d] || !cloudMask[i + d] || !cloudMask[i - d * N] || !cloudMask[i + d * N]) {
          minEdge = d; break;
        }
      }
      const vy = 1 - (y - 32) / 80;
      const topRim = (!cloudMask[i - N] || !cloudMask[i - 2 * N] || !cloudMask[i - 3 * N]) && y < 78;
      const botShade = (!cloudMask[i + N] || !cloudMask[i + 2 * N] || !cloudMask[i + 3 * N]) && y > 96;
      // Soft glossy spherical highlight cushion inside main upper-left lobe
      const puffGlow = Math.exp(-Math.pow((x - 68) / 28, 2) - Math.pow((y - 54) / 22, 2)) * 0.28;
      let l = clamp(0.18 + vy * 0.56 + puffGlow + (minEdge > 3 ? 0.08 : -0.10), 0, 1);
      if (topRim) l = Math.max(l, 0.90);
      if (botShade) l = Math.min(l, 0.16);
      cloudBase[i] = pick(SKY, l, x, y, 0.26);
    }
  }
  // Selective sky-navy outline wrapping cloud
  for (let y = 24; y <= 118; y++) {
    for (let x = 16; x <= 142; x++) {
      const i = y * N + x;
      if (cloudMask[i]) continue;
      if (cloudMask[i - 1] || cloudMask[i + 1] || cloudMask[i - N] || cloudMask[i + N]) {
        cloudBase[i] = (y < 68 && x < 98) ? OUT_CLOUD_L : OUT_CLOUD;
        // Bold crisp 2px bottom shadow edge under UI badge
        if (y > 106 && cloudMask[i - N] && !cloudBase[i + N]) cloudBase[i + N] = OUT_CLOUD;
      }
    }
  }

  // ===== 2. Bake chunky emerald-green circular checkmark badge nested bottom-right! =====
  const bCx = 113, bCy = 104, bR = 26.5;
  for (let y = Math.floor(bCy - bR - 2); y <= Math.ceil(bCy + bR + 2); y++) {
    for (let x = Math.floor(bCx - bR - 2); x <= Math.ceil(bCx + bR + 2); x++) {
      const u = (x - bCx) / bR, v = (y - bCy) / bR;
      const rr = u * u + v * v;
      if (rr > 1.0) continue;
      const i = y * N + x;
      const z = Math.sqrt(1 - rr);
      const ndl = clamp(-0.42 * u - 0.56 * v + 0.71 * z, 0, 1);
      // Glossy enamel top dome rim highlight
      const rim = rr > 0.80 && v < 0 ? 0.28 : rr > 0.82 && v > 0.2 ? -0.22 : 0;
      badgeBase[i] = pick(GREEN, 0.14 + ndl * 0.68 + rim, x, y, 0.24);
      badgeMask[i] = 1;
    }
  }
  // Bold pure-white beveled rounded checkmark inside green circle!
  function distSeg(px, py, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0;
    const t = clamp(((px - x0) * vx + (py - y0) * vy) / (vx * vx + vy * vy), 0, 1);
    return Math.hypot(px - (x0 + vx * t), py - (y0 + vy * t));
  }
  for (let y = Math.floor(bCy - 18); y <= Math.ceil(bCy + 18); y++) {
    for (let x = Math.floor(bCx - 18); x <= Math.ceil(bCx + 18); x++) {
      const d1 = distSeg(x, y, bCx - 11.5, bCy + 1.5, bCx - 3.5, bCy + 9.5);
      const d2 = distSeg(x, y, bCx - 3.5, bCy + 9.5, bCx + 12.0, bCy - 8.0);
      const d = Math.min(d1, d2);
      if (d <= 4.6) {
        badgeBase[y * N + x] = (d > 3.6 && y > bCy + 1) ? GREEN[5] : GREEN[7];
      } else if (d <= 6.2 && y > bCy - 4) {
        // Soft recessed drop shadow under crisp white checkmark!
        const i = y * N + x;
        if (badgeMask[i]) badgeBase[i] = GREEN[0];
      }
    }
  }
  // Crisp outer dark forest-emerald outline around green badge
  for (let y = Math.floor(bCy - bR - 3); y <= Math.ceil(bCy + bR + 3); y++) {
    for (let x = Math.floor(bCx - bR - 3); x <= Math.ceil(bCx + bR + 3); x++) {
      const i = y * N + x;
      if (badgeMask[i]) continue;
      if (badgeMask[i - 1] || badgeMask[i + 1] || badgeMask[i - N] || badgeMask[i + N]) {
        badgeBase[i] = (y < bCy - 8 && x < bCx) ? OUT_GREEN_L : OUT_GREEN;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    const floatY = Math.round(Math.sin(w) * 2.2);
    buf.fill(0);

    // 1) Composite floating plump cloud
    for (let y = 24; y <= 118; y++) {
      const dy = y + floatY;
      for (let x = 16; x <= 142; x++) {
        const col = cloudBase[y * N + x];
        if (col) buf[dy * N + x] = col;
      }
    }

    // 2) Silky slanted bright white sheen sweeping smoothly across cloud body & top rim!
    const sweepPos = ((t / P) * 1.45 - 0.25) * 170; // sweeps left -> right cleanly
    for (let y = 28; y <= 112; y++) {
      const dy = y + floatY;
      for (let x = 22; x <= 136; x++) {
        if (!cloudMask[y * N + x]) continue;
        const diag = (x - 22) + (y - 30) * 0.55;
        const dist = Math.abs(diag - sweepPos);
        if (dist < 10.5) {
          buf[dy * N + x] = SKY[7];
        } else if (dist < 17.5) {
          if (bd(x, y) + 0.5 > (dist - 10.5) / 7.5) buf[dy * N + x] = SKY[6];
        }
      }
    }

    // 3) Subtle cast drop shadow projected by green circular badge onto cloud body
    for (let y = Math.floor(bCy - bR); y <= Math.ceil(bCy + bR + 4); y++) {
      for (let x = Math.floor(bCx - bR - 5); x <= Math.ceil(bCx + bR); x++) {
        if (cloudMask[y * N + x] && Math.hypot((x - (bCx - 3)) / bR, (y - (bCy + 3)) / bR) <= 1.0) {
          buf[(y + floatY) * N + x] = SKY[0];
        }
      }
    }

    // 4) Composite emerald check badge (subtle gentle pulse scale bounce on completion!)
    for (let y = Math.floor(bCy - bR - 3); y <= Math.ceil(bCy + bR + 3); y++) {
      const dy = y + floatY;
      for (let x = Math.floor(bCx - bR - 3); x <= Math.ceil(bCx + bR + 3); x++) {
        const col = badgeBase[y * N + x];
        if (col) buf[dy * N + x] = col;
      }
    }

    // Subtle crisp sparkle gliding near badge top-left corner at sweep end!
    const gl = Math.sin(w - 1.2);
    if (gl > 0.55) {
      const sx = 95, sy = 80 + floatY;
      const r = gl > 0.85 ? 4 : 3;
      for (let k = -r; k <= r; k++) {
        buf[sy * N + sx + k] = SKY[7];
        buf[(sy + k) * N + sx] = SKY[7];
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return offline_cache_cloud_ui_hi;
}
]);
