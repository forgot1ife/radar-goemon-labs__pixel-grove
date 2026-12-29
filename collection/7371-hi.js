window.pixelBatch("7371-hi",[
function(){
const sand_whirl_shield_fx_hi = (() => {
  // 砂粒が帯になって守る砂塵の環　12fps・48コマ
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

  const P = {
    outD: hex("#382312"), outM: hex("#5e3b1b"),
    s0: hex("#6e451b"), s1: hex("#8f5e24"), s2: hex("#b57b2d"),
    s3: hex("#d4993b"), s4: hex("#ebb84e"), s5: hex("#f7d574"),
    s6: hex("#ffeba3"), s7: hex("#fff8d6"),
    d0: hex("#a66f28"), d1: hex("#e3b149"), d2: hex("#fce290")
  };
  const ramp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6, P.s7];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Deterministic flying sand grain sparkles around the vortex
  const grains = [];
  for (let i = 0; i < 42; i++) {
    const r1 = hash2(i * 13, 5);
    const r2 = hash2(i * 29, 17);
    const r3 = hash2(i * 7, 43);
    grains.push({
      band: i % 2,
      ang: r1 * TAU,
      radOff: (r2 - 0.35) * 20,
      zOff: (r3 - 0.5) * 16,
      spd: (i % 2 === 0 ? 1 : -1) * (1 + (i % 2)),
      phase: r2,
      size: r3 > 0.72 ? 2 : 1
    });
  }

  const cx = 82, cy = 83;
  const zBuf = new Float32Array(size * size);
  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);

  function project(angle, rx, ry, tilt, yOff) {
    const x0 = Math.cos(angle) * rx;
    const z0 = Math.sin(angle) * rx; // depth (-rx..+rx)
    const y0 = Math.sin(angle) * ry * 0.48 + yOff;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const px = cx + x0 * ct - y0 * st;
    const py = cy + x0 * st + y0 * ct;
    return { x: px, y: py, z: z0 };
  }

  function stampRibbonSegment(px, py, pz, halfH, streakVal, u, isInner) {
    const ix0 = Math.round(px - 2.2), ix1 = Math.round(px + 2.2);
    const iy0 = Math.round(py - halfH), iy1 = Math.round(py + halfH);
    const depthBias = pz;
    for (let y = iy0; y <= iy1; y++) {
      if (y < 14 || y >= size - 14) continue;
      for (let x = ix0; x <= ix1; x++) {
        if (x < 12 || x >= size - 12) continue;
        const dy = (y - py) / (halfH || 1);
        const dx = (x - px) / 2.4;
        if (dx * dx * 0.55 + dy * dy > 1.0) continue;
        const idx = y * size + x;
        if (depthBias < zBuf[idx]) continue;
        zBuf[idx] = depthBias;
        occ[idx] = 1;
        const dither = bayer[y & 3][x & 3] / 16;
        // Flowing wind-streaked sandy grain texture along ribbon curve
        const strand = Math.sin((dy * 7.0) + Math.sin(u * TAU * 4 + (isInner ? 1.5 : 0)) * 1.4);
        const grit = hash2(x + Math.floor(u * 12), y);
        const depthLit = clamp((pz / 58) * 0.25 + 0.55, 0.2, 0.9);
        let val = depthLit - dy * 0.26 + strand * 0.16 + streakVal * 0.16 + (grit - 0.5) * 0.18;
        if (dy < -0.58) val += 0.18;
        if (dy > 0.65) val -= 0.22;
        if (isInner && pz > 0) val += 0.08;
        colBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1) + (dither - 0.5) * 0.36), 0, ramp.length - 1)];
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    zBuf.fill(-999);
    occ.fill(0);
    colBuf.fill(0);

    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;

    // Two dynamically intersecting swirling ribbons of golden ochre sand
    const bands = [
      { rx: 57, ry: 44, tilt:  0.46, spin:  t * TAU,      wBase: 6.2, inner: false },
      { rx: 54, ry: 46, tilt: -0.48, spin: -t * TAU + 1.1, wBase: 5.8, inner: true  }
    ];

    const steps = 156;
    for (let b = 0; b < bands.length; b++) {
      const bd = bands[b];
      for (let i = 0; i < steps; i++) {
        const u = i / steps;
        const ang = u * TAU;
        const wave = Math.sin(ang * 3 + bd.spin * 2) * 3.0;
        const pos = project(ang, bd.rx + wave * 0.45, bd.ry, bd.tilt, Math.sin(ang * 2 - bd.spin) * 5.0);
        // Sculpted tapered swirl thickness + airy gaps where sand wisps split
        const pulseW = 0.62 + 0.55 * (0.5 + 0.5 * Math.sin(ang * 2 + bd.spin * 1.0));
        const halfH = bd.wBase * pulseW + (pos.z > 0 ? 1.5 : -0.6);
        const streak = Math.sin(ang * 5 - bd.spin * 2);
        // Continuous organically tapering swirl ribbons (no harsh cutoff gap!)
        stampRibbonSegment(pos.x, pos.y, pos.z, Math.max(2.6, halfH), streak, (u + t) % 1, bd.inner);
      }
    }

    // Crisp tinted umber-bronze outline around sand ribbons
    for (let y = 12; y < size - 12; y++) {
      for (let x = 10; x < size - 10; x++) {
        const i = y * size + x;
        if (occ[i]) {
          data[i] = colBuf[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = zBuf[i - 1] > 0 || zBuf[i + 1] > 0 || zBuf[i - size] > 0 || zBuf[i + size] > 0 ? P.outD : P.outM;
        }
      }
    }

    // Flying granular sand specks & sparkles kicking outward around the vortex
    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      const bd = bands[g.band];
      const life = (g.phase + t) % 1;
      const ang = g.ang + (g.band === 0 ? 1 : -1) * t * TAU;
      const spread = life * 11.5;
      const pos = project(ang, bd.rx + g.radOff * 0.42 + spread, bd.ry + spread * 0.35, bd.tilt, g.zOff * 0.5);
      const px = Math.round(pos.x), py = Math.round(pos.y);
      if (px < 12 || px >= size - 12 || py < 16 || py >= size - 16) continue;
      if (occ[py * size + px] && pos.z < zBuf[py * size + px]) continue;
      const col = life < 0.3 ? P.s7 : life < 0.65 ? P.d2 : life < 0.85 ? P.d1 : P.d0;
      data[py * size + px] = col;
      if (g.size === 2 && life < 0.65) {
        data[py * size + (px + 1)] = life < 0.3 ? P.d2 : P.d1;
        data[(py + 1) * size + px] = P.s3;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sand_whirl_shield_fx_hi;
},
function(){
const eye_chart_occluder_hi = (() => {
  // 片目を隠す黒い視力検査遮眼子　12fps・48コマ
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

  const P = {
    outD: hex("#151924"), outM: hex("#262d40"), outL: hex("#414d69"),
    k0: hex("#191d2b"), k1: hex("#252c40"), k2: hex("#353f59"),
    k3: hex("#4d5a78"), k4: hex("#6e7e9e"), k5: hex("#a1b0cc"), k6: hex("#dce5f5"),
    w0: hex("#8d99ad"), w1: hex("#b5c1d4"), w2: hex("#d6e0ed"), w3: hex("#eff4fa"), w4: hex("#ffffff"),
    b0: hex("#2e739e"), b1: hex("#4ca0cf"), b2: hex("#80cbf0"), b3: hex("#c4edff"),
    s0: hex("#4c5669"), s1: hex("#7c89a1"), s2: hex("#b6c2d6"), s3: hex("#e8eff7"),
    sh0: hex("#1f2533"), sh1: hex("#3b4459")
  };
  const darkRamp = [P.k0, P.k1, P.k2, P.k3, P.k4, P.k5, P.k6];
  const whiteRamp = [P.w0, P.w1, P.w2, P.w3, P.w4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Build crisp upright high-res occluder in local coordinates (origin = pivot at bottom cap!)
  const pivotX = 82, pivotY = 138;
  const localOcc = new Uint8Array(size * size);
  const localCol = new Uint32Array(size * size);

  // Dimensions in local coords relative to (pivotX, pivotY):
  // Cup center at (0, -86) -> y = 52 (radius 27x28 -> top y=24!)
  const cupCy = 49, cupRx = 29.0, cupRy = 29.5;
  for (let y = 16; y <= 141; y++) {
    for (let x = 48; x <= 116; x++) {
      const dx = x - pivotX;
      const dither = bayer[y & 3][x & 3] / 16;

      // 1. Matte-satin black spoon/ladle paddle disc
      const cdx = dx / cupRx;
      const cdy = (y - cupCy) / cupRy;
      const cr = Math.hypot(cdx, cdy);
      if (cr <= 1.0) {
        const idx = y * size + x;
        localOcc[idx] = 1;
        // Recessed concave inner cup facing forward + thick raised outer lip
        let lit;
        if (cr > 0.80) {
          // Rounded glossy outer rim bevel
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, ((cr - 0.88) / 0.14) ** 2)));
          lit = 0.28 + 0.34 * nz - 0.28 * cdy - 0.22 * cdx;
        } else {
          // Concave matte scoop bowl (light catches lower-right inside bowl slightly, deep shadow upper-left!)
          const bowl = cr / 0.80;
          lit = 0.22 + 0.26 * (cdx * 0.6 + cdy * 0.7) + 0.14 * bowl * bowl;
          // Crisp glossy upper-left arc reflection across rim lip
          const spec = Math.exp(-((cdx + 0.45) ** 2 * 14 + (cdy + 0.38) ** 2 * 10));
          lit += spec * 0.62;
        }
        // Subtle crisp white tiny pinhole shine dot on upper left rim
        if (Math.hypot(cdx + 0.56, cdy + 0.52) < 0.11) lit = 0.96;
        localCol[idx] = darkRamp[clamp(Math.floor(lit * (darkRamp.length - 1) + (dither - 0.5) * 0.38), 0, darkRamp.length - 1)];
        continue;
      }

      // 2. Sculpted flared neck transitioning smoothly from paddle into handle (y: 72..92)
      if (y >= 71 && y <= 92) {
        const p = (y - 71) / 21;
        const hw = 11.5 - p * 5.2 + (p < 0.25 ? (0.25 - p) * 14 : 0);
        if (Math.abs(dx) <= hw) {
          const idx = y * size + x;
          localOcc[idx] = 1;
          const u = dx / hw;
          // Brushed chrome/steel collar band separating black head and white handle
          if (y >= 88 && y <= 92) {
            const sv = 0.55 - u * 0.32 + Math.exp(-((u + 0.38) ** 2) * 8) * 0.36;
            localCol[idx] = sv > 0.78 ? P.s3 : sv > 0.52 ? P.s2 : sv > 0.28 ? P.s1 : P.s0;
          } else {
            let kv = 0.34 - u * 0.28 + Math.exp(-((u + 0.42) ** 2) * 7) * 0.36;
            localCol[idx] = darkRamp[clamp(Math.floor(kv * 5 + (dither - 0.5) * 0.38), 0, 5)];
          }
          continue;
        }
      }

      // 3. Slender Pearl-White Enamel Handle (y: 93..134) + medical sky-blue grip band
      if (y >= 93 && y <= 133) {
        const p = (y - 93) / 40;
        const hw = 6.2 - p * 0.6;
        if (Math.abs(dx) <= hw) {
          const idx = y * size + x;
          localOcc[idx] = 1;
          const u = dx / hw;
          const lit = clamp(0.60 - u * 0.36 + Math.exp(-((u + 0.42) ** 2) * 7) * 0.35, 0, 1);
          if (y >= 109 && y <= 117) {
            // Crisp clean medical cyan measurement band
            if (y === 109 || y === 117) localCol[idx] = P.b0;
            else localCol[idx] = lit > 0.78 ? P.b3 : lit > 0.54 ? P.b2 : lit > 0.30 ? P.b1 : P.b0;
          } else {
            localCol[idx] = whiteRamp[clamp(Math.floor(lit * 4 + (dither - 0.5) * 0.35), 0, 4)];
          }
          continue;
        }
      }

      // 4. Rounded dark rubber end cap at bottom tip (y: 133..140)
      if (y >= 133 && y <= 140) {
        const capR = 5.6;
        const dyCap = (y - 134) / 6;
        if (Math.hypot(dx / capR, dyCap) <= 1.0) {
          const idx = y * size + x;
          localOcc[idx] = 1;
          const u = dx / capR;
          localCol[idx] = u < -0.35 && dyCap < 0.3 ? P.k4 : u < 0.2 ? P.k2 : P.k0;
        }
      }
    }
  }

  // Selective tinted outline on source sprite
  const baseOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (localOcc[i]) {
        baseOut[i] = localCol[i];
        continue;
      }
      if (localOcc[i - 1] || localOcc[i + 1] || localOcc[i - size] || localOcc[i + size]) {
        baseOut[i] = y > 110 ? P.outD : y < 50 ? P.outL : P.outM;
      }
    }
  }

  // Ground contact shadow ellipse underneath bottom cap
  const shBuf = new Uint32Array(size * size);
  for (let y = 138; y <= 145; y++) {
    for (let x = 60; x <= 104; x++) {
      const dx = (x - pivotX) / 22, dy = (y - 141.5) / 3.2;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) shBuf[y * size + x] = d2 < 0.62 ? P.sh0 : ((x + y) % 2 === 0 ? P.sh1 : 0);
    }
  }

  return function(frame = 0) {
    data.set(shBuf);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    // Gentle clean pendulum sway left and right assisting eye exam
    const ang = Math.sin(t * TAU) * 0.18;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    for (let y = 12; y < size - 10; y++) {
      const dy = y - pivotY;
      for (let x = 18; x < size - 18; x++) {
        const dx = x - pivotX;
        const sx = Math.round(pivotX + dx * ca + dy * sa);
        const sy = Math.round(pivotY - dx * sa + dy * ca);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const c = baseOut[sy * size + sx];
        if (!c) continue;
        // Subtle live specular sweep on black paddle as it tilts
        let outCol = c;
        if (sy >= 28 && sy <= 62 && sx >= 62 && sx <= 90 && c === P.k2) {
          const shift = Math.sin(t * TAU) * 8;
          if (Math.abs((sx - 72) + (sy - 40) * 0.5 - shift) < 1.5) outCol = P.k4;
        }
        data[y * size + x] = outCol;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return eye_chart_occluder_hi;
},
function(){
const persimmon_smoothie_cup_hi = (() => {
  // 鮮やかな柿色スムージーグラス　12fps・48コマ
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

  const P = {
    outD: hex("#3b1c12"), outM: hex("#612f1a"), outL: hex("#8c4f2b"),
    p0: hex("#8f2c0b"), p1: hex("#b53f0e"), p2: hex("#d95712"),
    p3: hex("#f07016"), p4: hex("#fc8c21"), p5: hex("#ffa938"),
    p6: hex("#ffc95c"), p7: hex("#ffe799"), p8: hex("#fff7cc"),
    gl0: hex("#5e7b94"), gl1: hex("#92b4cc"), gl2: hex("#cce3f2"), gl3: hex("#f2fbff"),
    l0: hex("#1a471f"), l1: hex("#296929"), l2: hex("#409134"),
    l3: hex("#63ba42"), l4: hex("#97db58"), l5: hex("#ccf288"),
    st0: hex("#402719"), st1: hex("#6e4429"),
    sh0: hex("#2e1f1c"), sh1: hex("#4f3833")
  };
  const juiceRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6, P.p7];
  const leafRamp = [P.l0, P.l1, P.l2, P.l3, P.l4, P.l5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Compute bulbous tulip tumbler half-width for any y in [42..140]
  function cupHalfWidth(y) {
    if (y < 123) {
      const p = (y - 42) / 81;
      // Gently flared rim -> plump rounded belly -> tapered waist
      return 34 + Math.sin(p * Math.PI * 1.15 - 0.15) * 16.5 - (p > 0.78 ? (p - 0.78) * 34 : 0);
    }
    if (y < 131) {
      // Narrowed glass pedestal neck
      return 27 + (y - 123) * 0.45;
    }
    // Smooth rounded chunky glass foot base
    const p = (y - 131) / 9;
    return 30 + Math.sin(p * Math.PI) * 5.0;
  }

  const cx = 77;
  const staticOcc = new Uint8Array(size * size);
  const staticCol = new Uint32Array(size * size);
  const staticData = new Uint32Array(size * size);
  const halfW = new Float32Array(141);
  for (let y = 40; y <= 140; y++) halfW[y] = cupHalfWidth(y);

  // Ground contact shadow
  for (let y = 138; y <= 146; y++) {
    for (let x = cx - 36; x <= cx + 36; x++) {
      const dx = (x - cx) / 36, dy = (y - 142) / 3.8;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) staticData[y * size + x] = d2 < 0.62 ? P.sh0 : ((x + y) % 2 === 0 ? P.sh1 : 0);
    }
  }

  // Precompute static lower glass, smoothie body, and persimmon half-slice garnish
  for (let y = 55; y <= 140; y++) {
    const hw = halfW[y];
    const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
    const isBase = y >= 122;
    const depth = (y - 53) / 70;
    const specShift = Math.sin(depth * Math.PI) * 0.06;
    for (let x = x0; x <= x1; x++) {
      const u = (x - cx) / hw;
      const dither = bayer[y & 3][x & 3] / 16;
      const idx = y * size + x;
      staticOcc[idx] = 1;
      if (isBase) {
        if (y < 126 && Math.abs(u) < 0.72) {
          staticCol[idx] = y === 122 ? P.p1 : P.p2;
        } else {
          const lit = 0.56 - u * 0.30 + (y === 131 || y === 138 ? 0.25 : 0);
          staticCol[idx] = lit > 0.78 ? P.gl3 : lit > 0.54 ? P.gl2 : lit > 0.30 ? P.gl1 : P.gl0;
        }
        continue;
      }
      if (Math.abs(u) > 0.87) {
        if (u < -0.92 || u > 0.94) staticCol[idx] = u < 0 ? P.gl3 : P.gl1;
        else if (u < 0) staticCol[idx] = P.gl2;
        else staticCol[idx] = y % 2 === 0 ? P.gl1 : P.p4;
        continue;
      }
      const specCurve = Math.abs(u + 0.62 - specShift);
      if (specCurve < 0.065 && y > 62 && y < 116) {
        staticCol[idx] = specCurve < 0.025 ? P.gl3 : P.p7;
        continue;
      }
      const fiber = (hash2(x, y) - 0.5) * 0.07;
      let jv = 0.72 - depth * 0.42 - u * 0.18 + Math.exp(-((u + 0.35) ** 2) * 5.2) * 0.24 + fiber;
      if (Math.abs(u - 0.72) < 0.04 && y > 68 && y < 110) jv += 0.22;
      staticCol[idx] = juiceRamp[clamp(Math.floor(jv * (juiceRamp.length - 1) + (dither - 0.5) * 0.42), 0, juiceRamp.length - 1)];
    }
  }

  // Precompute persimmon half-slice garnish perched on right rim
  const gx = 113, gy = 43;
  for (let y = 21; y <= 57; y++) {
    for (let x = 97; x <= 138; x++) {
      const dx = x - gx, dy = y - gy;
      const rotX = dx * 0.80 - dy * 0.60;
      const rotY = dx * 0.60 + dy * 0.80;
      if (rotY > 2) continue;
      const r = Math.hypot(rotX / 21, rotY / 21);
      if (r > 1.0) continue;
      const idx = y * size + x;
      staticOcc[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;
      if (r > 0.86) {
        staticCol[idx] = rotY < -8 ? P.p4 : P.p1;
      } else {
        const ang = Math.atan2(rotY, rotX);
        const spoke = Math.abs(Math.sin(ang * 4));
        let sv = 0.68 - r * 0.20 + (spoke < 0.22 ? 0.16 : 0) + (rotX < -2 ? 0.10 : -0.06);
        if (r < 0.22) sv = 0.84;
        staticCol[idx] = juiceRamp[clamp(Math.floor(sv * 7 + (dither - 0.5) * 0.36), 0, 7)];
      }
    }
  }

  // Bake static body and outline into staticData
  for (let y = 58; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (staticOcc[i]) {
        staticData[i] = staticCol[i];
      } else if (staticOcc[i - 1] || staticOcc[i + 1] || staticOcc[i - size] || staticOcc[i + size]) {
        staticData[i] = y > 118 ? P.outD : P.outM;
      }
    }
  }
  for (let y = 129; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!staticData[i] && staticOcc[i - size] && !staticOcc[i + size]) staticData[i] = P.outD;
    }
  }

  // Precompute calyx leaf crown pixels relative to (lx, ly)
  const leafPts = [];
  const lobes = [
    { ang: -2.4, len: 25, w: 8.2 },
    { ang: -0.7, len: 23, w: 7.8 },
    { ang:  2.7, len: 20, w: 6.8 },
    { ang:  0.4, len: 18, w: 6.4 }
  ];
  for (let dy = -24; dy <= 20; dy++) {
    for (let dx = -31; dx <= 37; dx++) {
      let hit = false, bestLit = 0;
      for (let k = 0; k < lobes.length; k++) {
        const lb = lobes[k];
        const ca = Math.cos(lb.ang), sa = Math.sin(lb.ang);
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < -2 || u > lb.len) continue;
        const tL = clamp(u / lb.len, 0, 1);
        const wMax = lb.w * Math.sin(Math.pow(tL, 0.72) * Math.PI);
        if (Math.abs(v) <= wMax) {
          hit = true;
          const vein = Math.abs(v) < 0.9 ? 0.18 : -Math.abs(v) / (wMax || 1) * 0.22;
          const lit = clamp(0.56 - (dy / 22) * 0.26 + vein + (tL > 0.72 ? 0.12 : 0), 0, 1);
          if (lit > bestLit) bestLit = lit;
        }
      }
      if (hit) leafPts.push([dx, dy, bestLit]);
    }
  }

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);

  return function(frame = 0) {
    data.set(staticData);
    occ.set(staticOcc);
    colBuf.set(staticCol);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    const wobble = Math.sin(t * TAU * 2) * 1.6;
    const slosh = Math.cos(t * TAU) * 2.0;

    // 1. Dynamic upper glass rim & sloshing smoothie meniscus (y=40..54)
    for (let y = 40; y <= 54; y++) {
      const hw = halfW[y];
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        const dither = bayer[y & 3][x & 3] / 16;
        const idx = y * size + x;
        const isWall = Math.abs(u) > 0.87;
        const surfY = 48 + Math.sin(u * 2.5 + t * TAU) * 1.8 + u * slosh * 0.6;
        if (y < surfY && !isWall && Math.hypot(u, (y - 44) / 6.5) > 0.99) {
          if (y > 42 && Math.abs((y - 44) + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8) < 1.3) {
            occ[idx] = 1;
            colBuf[idx] = P.gl2;
          }
          continue;
        }
        occ[idx] = 1;
        if (isWall) {
          if (u < -0.92 || u > 0.94) colBuf[idx] = u < 0 ? P.gl3 : P.gl1;
          else if (u < 0) colBuf[idx] = P.gl2;
          else colBuf[idx] = y % 2 === 0 ? P.gl1 : P.p4;
        } else if (y >= surfY - 1.5 && y <= surfY + 4.5) {
          const foam = (y - surfY) / 4.5;
          let fv = 0.78 - foam * 0.22 - u * 0.12 + (hash2(x, y) - 0.5) * 0.08;
          if (Math.abs(y - surfY) < 0.9 && u < 0.25) fv += 0.16;
          colBuf[idx] = juiceRamp[clamp(Math.floor(fv * (juiceRamp.length - 1) + (dither - 0.5) * 0.35), 0, juiceRamp.length - 1)];
        } else {
          const depth = (y - 53) / 70;
          const fiber = (hash2(x, y) - 0.5) * 0.07;
          const jv = 0.72 - depth * 0.42 - u * 0.18 + Math.exp(-((u + 0.35) ** 2) * 5.2) * 0.24 + fiber;
          colBuf[idx] = juiceRamp[clamp(Math.floor(jv * (juiceRamp.length - 1) + (dither - 0.5) * 0.42), 0, juiceRamp.length - 1)];
        }
      }
    }

    // 2. Wobbling green persimmon calyx leaf crown
    const lx = cx - 2, ly = Math.round(42 + wobble * 0.45);
    for (let k = 0; k < leafPts.length; k++) {
      const lp = leafPts[k];
      const x = lx + lp[0], y = ly + lp[1];
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;
      colBuf[idx] = leafRamp[clamp(Math.floor(lp[2] * 5 + (dither - 0.5) * 0.36), 0, 5)];
    }
    for (let s = 0; s < 13; s++) {
      const sy = ly - 2 - s;
      const sx = Math.round(lx + Math.sin(s * 0.25) * 2.5);
      for (let ox = -1; ox <= 1; ox++) {
        const idx = sy * size + (sx + ox);
        occ[idx] = 1;
        colBuf[idx] = ox < 0 ? P.st1 : P.st0;
      }
    }

    // Selective tinted outline only over dynamic upper region (y=18..63)
    for (let y = 18; y <= 63; y++) {
      const row = y * size;
      const oCol = y < 56 ? P.outL : P.outM;
      for (let x = 24; x <= 142; x++) {
        const i = row + x;
        if (occ[i]) data[i] = colBuf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) data[i] = oCol;
        else data[i] = 0;
      }
    }

    // Live sparkling dew glint on persimmon slice garnish
    const spWave = Math.sin(t * TAU * 2);
    if (spWave > 0.35) {
      const sx = 118, sy = 31;
      data[sy * size + sx] = P.p8;
      if (spWave > 0.72) {
        data[(sy - 1) * size + sx] = P.p7;
        data[(sy + 1) * size + sx] = P.p7;
        data[sy * size + (sx - 1)] = P.p7;
        data[sy * size + (sx + 1)] = P.p7;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return persimmon_smoothie_cup_hi;
},
function(){
const alpine_cowbell_pasture_hi = (() => {
  // 雪峰を望む緑の高原牧場風景　12fps・48コマ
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

  const P = {
    outD: hex("#241914"), outM: hex("#3d281c"), outL: hex("#5e3e28"),
    wd0: hex("#3b2316"), wd1: hex("#57351f"), wd2: hex("#7a4b29"), wd3: hex("#a1683a"), wd4: hex("#c78b54"),
    sky0: hex("#3376bd"), sky1: hex("#4d94d6"), sky2: hex("#6fb3e8"), sky3: hex("#99cff2"), sky4: hex("#c9e9fa"),
    cl0: hex("#c2d9eb"), cl1: hex("#e1f0fa"), cl2: hex("#ffffff"),
    sn0: hex("#6d8cb0"), sn1: hex("#99b6d4"), sn2: hex("#c9dced"), sn3: hex("#ecf4fa"), sn4: hex("#ffffff"),
    rk0: hex("#394b66"), rk1: hex("#526887"), rk2: hex("#738aa8"),
    pn0: hex("#17362b"), pn1: hex("#23523b"), pn2: hex("#32704a"), pn3: hex("#4b8f59"),
    gr0: hex("#2a5e27"), gr1: hex("#3c822c"), gr2: hex("#57a634"), gr3: hex("#7ac73e"), gr4: hex("#a7e05c"),
    gs0: hex("#1b4228"), gs1: hex("#285c2d"), gs2: hex("#3b7833"), gs3: hex("#56963e"),
    fn0: hex("#382315"), fn1: hex("#5c3a21"), fn2: hex("#855630"), fn3: hex("#b07945"),
    flW: hex("#fffbf0"), flY: hex("#ffe054"), flP: hex("#ff99b8")
  };
  const skyRamp = [P.sky0, P.sky1, P.sky2, P.sky3, P.sky4];
  const grassRamp = [P.gr0, P.gr1, P.gr2, P.gr3, P.gr4];
  const grassShadeRamp = [P.gs0, P.gs1, P.gs2, P.gs3];
  const woodRamp = [P.wd0, P.wd1, P.wd2, P.wd3, P.wd4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function roundRectSDF(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    const qx = Math.max(Math.abs(x - cx) - 0, 0);
    const qy = Math.max(Math.abs(y - cy) - 0, 0);
    return Math.hypot(qx, qy) - r;
  }

  // Frame bounds: crisp centered rounded wooden vignette with generous transparent margins!
  const fx0 = 18, fy0 = 18, fx1 = 146, fy1 = 146, fRad = 18;
  const ix0 = 26, iy0 = 26, ix1 = 138, iy1 = 138, iRad = 12;

  // Precompute wooden frame + static alpine backdrop (sky, mountains, pine forest)
  const frameBuf = new Uint32Array(size * size);
  const frameOcc = new Uint8Array(size * size);
  const insideMask = new Uint8Array(size * size);
  const bgBuf = new Uint32Array(size * size);
  const hillMask = new Uint8Array(size * size);

  // Mountain peaks specification (xCenter, peakY, baseW, snowLine)
  const peaks = [
    { px: 50, py: 52, w: 38, snow: 72 },
    { px: 118, py: 56, w: 38, snow: 75 },
    { px: 82, py: 38, w: 48, snow: 68 }
  ];

  // Pine tree crowns along midground ridge
  const pines = [];
  for (let i = 0; i < 19; i++) {
    const px = 26 + i * 6.2 + (hash2(i, 7) - 0.5) * 3;
    const h = 15 + hash2(i, 19) * 14;
    const base = 91 + Math.sin(px * 0.08) * 3.5;
    pines.push({ px, h, base, seed: i });
  }

  // Wildflowers positions
  const flowers = [];
  for (let i = 0; i < 24; i++) {
    const fx = 30 + Math.floor(hash2(i, 31) * 102);
    const fy = 104 + Math.floor(hash2(i, 47) * 30);
    const c = i % 3 === 0 ? P.flW : i % 3 === 1 ? P.flY : P.flP;
    flowers.push({ x: fx, y: fy, c, phase: hash2(i, 61) });
  }

  for (let y = fx0 - 1; y <= fy1 + 1; y++) {
    for (let x = fx0 - 1; x <= fx1 + 1; x++) {
      const i = y * size + x;
      const dOuter = roundRectSDF(x, y, fx0, fy0, fx1, fy1, fRad);
      if (dOuter > 0) continue;
      frameOcc[i] = 1;
      const dInner = roundRectSDF(x, y, ix0, iy0, ix1, iy1, iRad);
      const dither = bayer[y & 3][x & 3] / 16;

      if (dInner >= 0) {
        // Beveled walnut/cedar wooden picture frame with rich directional grain
        const isHoriz = Math.abs(y - 82) > Math.abs(x - 82);
        const grain = Math.sin((isHoriz ? y : x) * 0.85 + Math.sin((isHoriz ? x : y) * 0.14) * 2.5) * 0.12;
        const light = clamp(0.56 - (y - 82) / 140 - (x - 82) / 220 + grain, 0, 1);
        let wv = light;
        if (dInner < 1.8) wv = 0.08; // deep dark inner lip recess
        else if (dOuter > -2.0) wv -= 0.25; // darker outer chamfer
        else if (dOuter > -4.0 && (y < 60 || x < 60)) wv += 0.20; // sunlit rim bevel
        frameBuf[i] = woodRamp[clamp(Math.floor(wv * 4 + (dither - 0.5) * 0.38), 0, 4)];
        continue;
      }

      // Inside rounded diorama landscape!
      insideMask[i] = 1;
      // 1. Crisp alpine sky gradient
      const skyT = clamp((y - iy0) / 56, 0, 1);
      let col = skyRamp[clamp(Math.floor(skyT * (skyRamp.length - 1) + (dither - 0.5) * 0.52), 0, skyRamp.length - 1)];

      // 2. Jagged sunlit white-silver snow-capped mountain peaks
      for (let p = 0; p < peaks.length; p++) {
        const pk = peaks[p];
        if (y < pk.py || y > 96) continue;
        const halfW = ((y - pk.py) / (96 - pk.py)) * pk.w;
        const dx = x - pk.px;
        if (Math.abs(dx) <= halfW) {
          const ridgeX = Math.sin((y - pk.py) * 0.17 + p * 2.1) * 2.2;
          const isLeft = dx < ridgeX;
          const snowLimit = pk.snow + Math.sin(x * 0.35 + p) * 5.5;
          if (y < snowLimit) {
            if (isLeft) {
              col = y < pk.py + 14 ? P.sn4 : ((x + y) % 5 === 0 ? P.sn2 : P.sn3);
            } else {
              col = (dx - ridgeX) > halfW * 0.55 ? P.sn0 : P.sn1;
            }
          } else {
            col = isLeft ? P.rk2 : ((y % 4 === 0) ? P.rk0 : P.rk1);
          }
        }
      }

      // 3. Layered rolling alpine pasture hill curves
      const hillBackY = 89 + Math.sin(x * 0.055 + 0.5) * 5.5;
      const hillFrontY = 99 + Math.cos(x * 0.048 - 0.6) * 5.0;
      if (y >= hillBackY) {
        hillMask[i] = y >= hillFrontY ? 2 : 1;
        col = P.gr1;
      }

      bgBuf[i] = col;
    }
  }

  // Paint overlapping pine forest ridge strictly inside diorama frame (behind front hill)
  for (let i = 0; i < pines.length; i++) {
    const tr = pines[i];
    for (let dy = 0; dy < tr.h; dy++) {
      const py = Math.round(tr.base - tr.h + dy);
      if (py < iy0 || py > iy1) continue;
      const tier = (dy % 5) / 5;
      const hw = (dy / tr.h) * 6.5 + tier * 2.0;
      for (let ox = Math.floor(-hw); ox <= Math.ceil(hw); ox++) {
        const px = Math.round(tr.px + ox);
        const idx = py * size + px;
        if (!insideMask[idx] || hillMask[idx] === 2) continue;
        const lit = ox < 0 ? 1 : 0;
        bgBuf[idx] = dy < 4 ? P.pn3 : lit ? (tier < 0.4 ? P.pn3 : P.pn2) : (dy > tr.h - 4 ? P.pn0 : P.pn1);
      }
    }
  }

  // Selective tinted outer frame outline
  const outOutline = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!frameOcc[i] && (frameOcc[i - 1] || frameOcc[i + 1] || frameOcc[i - size] || frameOcc[i + size])) {
        outOutline[i] = y > 110 ? P.outD : y < 50 ? P.outL : P.outM;
      }
    }
  }

  // Static split-rail wooden fence posts & rails geometry helper
  function paintFence(dst) {
    // Two rustic horizontal timber rails with subtle sag & grain
    const railYs = [108, 117];
    for (const ry of railYs) {
      for (let x = 28; x <= 136; x++) {
        const sag = Math.round(Math.sin((x - 28) * 0.08) * 1.1);
        for (let oy = 0; oy < 4; oy++) {
          const py = ry + sag + oy;
          const idx = py * size + x;
          if (!insideMask[idx]) continue;
          dst[idx] = oy === 0 ? P.fn3 : oy === 1 ? P.fn2 : oy === 2 ? P.fn1 : P.fn0;
        }
      }
    }
    // Five sturdy vertical fence posts across the foreground meadow
    const posts = [38, 60, 82, 104, 126];
    for (const px of posts) {
      for (let y = 98; y <= 126; y++) {
        for (let ox = -3; ox <= 3; ox++) {
          const idx = y * size + (px + ox);
          if (!insideMask[idx]) continue;
          if (y === 98) dst[idx] = ox <= 0 ? P.fn3 : P.fn2;
          else dst[idx] = ox < -1 ? P.fn3 : ox < 1 ? P.fn2 : ox < 3 ? P.fn1 : P.fn0;
        }
      }
    }
  }

  return function(frame = 0) {
    data.set(outOutline);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    const shadowX = 18 + t * 185; // sweeping cloud shadow diagonally across pasture

    // Copy frame & sky/mountain/pine backdrop
    for (let y = fy0; y <= fy1; y++) {
      for (let x = fx0; x <= fx1; x++) {
        const i = y * size + x;
        if (!frameOcc[i]) continue;
        if (!insideMask[i]) {
          data[i] = frameBuf[i];
          continue;
        }
        data[i] = bgBuf[i];
      }
    }

    // Drifting puffy alpine cumulus clouds across sky
    const clouds = [
      { bx: 38, by: 36, rx: 14, ry: 5, spd: 1 },
      { bx: 108, by: 42, rx: 16, ry: 6, spd: 1 },
      { bx: 72, by: 31, rx: 11, ry: 4, spd: 2 }
    ];
    for (let c = 0; c < clouds.length; c++) {
      const cl = clouds[c];
      const cx = 18 + (((cl.bx + t * 128 * cl.spd) % 136) + 136) % 136;
      const puffs = [{ dx: 0, dy: 0, r: cl.ry + 1 }, { dx: -cl.rx * 0.52, dy: 1.5, r: cl.ry - 0.5 }, { dx: cl.rx * 0.55, dy: 1.5, r: cl.ry - 0.8 }];
      for (let p = 0; p < puffs.length; p++) {
        const pf = puffs[p];
        for (let oy = Math.floor(-pf.r); oy <= Math.ceil(pf.r); oy++) {
          for (let ox = Math.floor(-pf.r * 1.4); ox <= Math.ceil(pf.r * 1.4); ox++) {
            const dx = ox / (pf.r * 1.4), dy = oy / pf.r;
            if (dx * dx + dy * dy > 1) continue;
            const px = Math.round(cx + pf.dx + ox), py = Math.round(cl.by + pf.dy + oy);
            if (px < ix0 || px > ix1 || py < iy0 || py > 54) continue;
            const idx = py * size + px;
            if (!insideMask[idx]) continue;
            // Only draw cloud over sky pixels (not mountains)
            const cur = data[idx];
            if (cur === P.sn3 || cur === P.sn4 || cur === P.sn2 || cur === P.sn1 || cur === P.sn0) continue;
            data[idx] = dy > 0.35 ? P.cl0 : dy > -0.2 ? P.cl1 : P.cl2;
          }
        }
      }
    }

    // Lush rolling green highland pasture with drifting cool cloud shadow + grass blades!
    for (let y = 82; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const i = y * size + x;
        if (!hillMask[i]) continue;
        const dither = bayer[y & 3][x & 3] / 16;
        const distSh = Math.abs((x + (y - 90) * 0.85) - shadowX);
        const inShadow = distSh < 24 || (Math.abs((x + (y - 90) * 0.85) - (shadowX - 185)) < 24);
        const blade = hash2(x, y >> 1) * 0.20 + (hillMask[i] === 2 ? 0.14 : 0);
        const gv = clamp(0.68 - ((y - 88) / 52) * 0.42 + blade, 0, 1);
        if (inShadow) {
          data[i] = grassShadeRamp[clamp(Math.floor(gv * 3 + (dither - 0.5) * 0.42), 0, 3)];
        } else {
          data[i] = grassRamp[clamp(Math.floor(gv * 4 + (dither - 0.5) * 0.42), 0, 4)];
        }
      }
    }

    // Tiny swaying grass tufts & alpine wildflowers scattered across pasture
    for (let i = 0; i < flowers.length; i++) {
      const fl = flowers[i];
      const sway = Math.round(Math.sin(t * TAU + fl.phase * TAU) * 1.1);
      const fx = fl.x + sway, fy = fl.y;
      const idx = fy * size + fx;
      if (!insideMask[idx] || !hillMask[idx]) continue;
      data[idx] = fl.c;
      if (fy + 1 <= iy1 && insideMask[(fy + 1) * size + fl.x]) {
        data[(fy + 1) * size + fl.x] = P.gr0;
      }
    }

    // Rustic timber split-rail fence in crisp foreground
    paintFence(data);

    // Extra crisp dark inner vignette corner anti-bleed check for the rounded frame lip
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return alpine_cowbell_pasture_hi;
},
function(){
const tin_shadow_candle_cone_hi = (() => {
  // 星穴から光が漏れるブリキの傘　12fps・48コマ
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

  const P = {
    outD: hex("#121526"), outM: hex("#202845"), outL: hex("#34436e"),
    n0: hex("#141b36"), n1: hex("#1d294f"), n2: hex("#2a3b6e"),
    n3: hex("#3c528f"), n4: hex("#5771b0"), n5: hex("#819cd1"), n6: hex("#b7ccf0"),
    b0: hex("#5e3c14"), b1: hex("#8f5f1e"), b2: hex("#c4892a"),
    b3: hex("#e8b643"), b4: hex("#fce072"), b5: hex("#fff7b8"),
    g0: hex("#b85d12"), g1: hex("#e88c1a"), g2: hex("#ffc438"), g3: hex("#ffea7a"), g4: hex("#ffffff"),
    sh0: hex("#161929"), sh1: hex("#2c324a")
  };
  const navyRamp = [P.n0, P.n1, P.n2, P.n3, P.n4, P.n5, P.n6];
  const brassRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const coneBuf = new Uint32Array(size * size);
  const coneOcc = new Uint8Array(size * size);
  const cx = 82;
  const apexY = 30, baseY = 129;

  // Punched 4-point star & dot cutouts across the navy tin cone!
  const stars = [
    { x: 82, y: 54, r: 4.5, p: 0.00 },
    { x: 71, y: 74, r: 4.0, p: 0.32 },
    { x: 94, y: 77, r: 4.2, p: 0.65 },
    { x: 82, y: 94, r: 4.8, p: 0.18 },
    { x: 60, y: 103, r: 4.0, p: 0.50 },
    { x: 104, y: 104, r: 4.1, p: 0.82 },
    { x: 72, y: 118, r: 3.8, p: 0.41 },
    { x: 95, y: 119, r: 3.9, p: 0.72 }
  ];
  const dots = [
    { x: 82, y: 42, p: 0.12 }, { x: 75, y: 61, p: 0.44 }, { x: 90, y: 62, p: 0.76 },
    { x: 65, y: 88, p: 0.28 }, { x: 99, y: 89, p: 0.60 }, { x: 83, y: 74, p: 0.88 },
    { x: 52, y: 118, p: 0.36 }, { x: 112, y: 117, p: 0.55 }, { x: 83, y: 109, p: 0.08 },
    { x: 61, y: 121, p: 0.68 }, { x: 103, y: 122, p: 0.22 }, { x: 84, y: 123, p: 0.92 }
  ];

  // Top brass circular finial handle ring + stepped collar cap (y: 16..34)
  for (let y = 16; y <= 34; y++) {
    for (let x = cx - 10; x <= cx + 10; x++) {
      const dx = x - cx, dy = y - 22;
      const dRing = Math.hypot(dx, dy);
      const isRing = dRing >= 3.2 && dRing <= 6.2 && y <= 28;
      const isCap = y >= 27 && y <= 34 && Math.abs(dx) <= 4.5 + (y - 27) * 0.75;
      if (!isRing && !isCap) continue;
      const idx = y * size + x;
      coneOcc[idx] = 1;
      const u = dx / 8;
      const lit = clamp(0.66 - u * 0.32 - (y - 24) * 0.04, 0, 1);
      coneBuf[idx] = brassRamp[clamp(Math.floor(lit * 5), 0, 5)];
    }
  }

  // Deep navy brushed-tin conical shade body (y: 33..129)
  for (let y = 33; y <= baseY; y++) {
    const p = (y - apexY) / (baseY - apexY);
    const hw = 4.5 + Math.pow(p, 0.96) * 44.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw; // -1..1
      const idx = y * size + x;
      coneOcc[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;
      const patina = (hash2(x, y) - 0.5) * 0.10;
      // Conical metallic specular sweep along left-front face
      let lit = 0.42 - u * 0.34 + Math.exp(-((u + 0.38) ** 2) * 8.5) * 0.46 + patina;
      // Slight subtle dark seam line running near right edge
      if (Math.abs(u - 0.72) < 0.03) lit -= 0.24;
      // Warm rim reflection creeping subtly up near bottom brass flange
      if (y > baseY - 6) lit += 0.08 * (y - (baseY - 6)) / 6;
      coneBuf[idx] = navyRamp[clamp(Math.floor(lit * (navyRamp.length - 1) + (dither - 0.5) * 0.40), 0, navyRamp.length - 1)];
    }
  }

  // Ornate flared brass/gold bottom rolled rim skirt (y: 129..140)
  for (let y = 128; y <= 139; y++) {
    const p = (y - 128) / 11;
    const curve = 1 - Math.pow((p - 0.45) * 1.4, 2) * 0.1;
    const hw = Math.round((49.5 + p * 5.0) * curve);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const u = (x - cx) / hw;
      // Gentle curved elliptical front skirt lip
      const lipCurve = Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;
      const py = Math.round(y + lipCurve * 0.65);
      if (py >= size - 4) continue;
      const idx = py * size + x;
      coneOcc[idx] = 1;
      const dither = bayer[py & 3][x & 3] / 16;
      let lit = 0.56 - u * 0.34 + Math.exp(-((u + 0.40) ** 2) * 7.0) * 0.38;
      if (y === 128 || y === 133) lit += 0.14;
      if (y > 136) lit -= 0.34;
      coneBuf[idx] = brassRamp[clamp(Math.floor(lit * 5 + (dither - 0.5) * 0.36), 0, 5)];
    }
  }

  // Dark inner recess visible along underside of brass rim
  for (let x = cx - 44; x <= cx + 44; x++) {
    const u = (x - cx) / 44;
    const edgeY = Math.round(139 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.5);
    if (edgeY < size - 5) {
      coneOcc[edgeY * size + x] = 1;
      coneBuf[edgeY * size + x] = Math.abs(u) < 0.35 ? P.g0 : P.n0;
    }
  }

  // Selective tinted outline
  const baseOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (coneOcc[i]) {
        baseOut[i] = coneBuf[i];
        continue;
      }
      if (coneOcc[i - 1] || coneOcc[i + 1] || coneOcc[i - size] || coneOcc[i + size]) {
        baseOut[i] = y > 122 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  // Soft ground shadow ellipse
  const shBuf = new Uint32Array(size * size);
  for (let y = 138; y <= 146; y++) {
    for (let x = cx - 54; x <= cx + 54; x++) {
      const dx = (x - cx) / 54, dy = (y - 142.5) / 3.8;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) shBuf[y * size + x] = d2 < 0.65 ? P.sh0 : ((x + y) % 2 === 0 ? P.sh1 : 0);
    }
  }

  return function(frame = 0) {
    data.set(shBuf);
    for (let i = 0; i < size * size; i++) {
      if (baseOut[i]) data[i] = baseOut[i];
    }

    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;

    // Animated warm golden flickering candlelight through every punched star cutout!
    for (let s = 0; s < stars.length; s++) {
      const st = stars[s];
      const flick = 0.5 + 0.5 * Math.sin((t + st.p) * TAU * 3) * 0.6 + 0.25 * Math.cos((t + st.p) * TAU * 5);
      const core = flick > 0.62 ? P.g4 : flick > 0.35 ? P.g3 : P.g2;
      const halo = flick > 0.45 ? P.g2 : P.g1;
      const rim = P.g0;
      const rad = Math.round(st.r);
      for (let oy = -rad; oy <= rad; oy++) {
        for (let ox = -rad; ox <= rad; ox++) {
          const adx = Math.abs(ox), ady = Math.abs(oy);
          const dist4 = adx + ady + Math.min(adx, ady) * 1.4;
          const px = st.x + ox, py = st.y + oy;
          if (!coneOcc[py * size + px]) continue;
          if (dist4 <= 1.2) data[py * size + px] = core;
          else if (dist4 <= rad * 0.85) data[py * size + px] = halo;
          else if (dist4 <= rad * 1.15 && (adx === 0 || ady === 0)) data[py * size + px] = rim;
          else if (dist4 <= rad * 1.55 && (adx <= 1 || ady <= 1) && flick > 0.50) data[py * size + px] = P.n4;
        }
      }
    }

    // Punched small dot holes twinkling warmly
    for (let d = 0; d < dots.length; d++) {
      const dt = dots[d];
      const flick = Math.sin((t + dt.p) * TAU * 2) * 0.5 + 0.5;
      const c1 = flick > 0.55 ? P.g3 : P.g2;
      const c2 = flick > 0.55 ? P.g1 : P.g0;
      data[dt.y * size + dt.x] = c1;
      data[dt.y * size + (dt.x + 1)] = c2;
      data[(dt.y + 1) * size + dt.x] = c2;
      data[(dt.y + 1) * size + (dt.x + 1)] = P.g0;
    }

    // Tiny floating warm spark motes hovering subtly outside punched cone
    for (let m = 0; m < 6; m++) {
      const p = (t + m / 6) % 1;
      const side = m % 2 === 0 ? -1 : 1;
      const mx = Math.round(cx + side * (26 + p * 22 + Math.sin(p * TAU + m) * 4));
      const my = Math.round(112 - p * 54);
      if (mx > 16 && mx < size - 16 && my > 18 && my < 130 && !coneOcc[my * size + mx]) {
        data[my * size + mx] = p < 0.45 ? P.g3 : P.g2;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tin_shadow_candle_cone_hi;
},
function(){
const wooden_shoe_carousel_hi = (() => {
  // 回転する木製の丸い靴飾り台　12fps・48コマ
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

  const P = {
    outD: hex("#29170f"), outM: hex("#452718"), outL: hex("#6b3f27"),
    w0: hex("#3b2013"), w1: hex("#57311b"), w2: hex("#784525"),
    w3: hex("#9c5d32"), w4: hex("#bd7b44"), w5: hex("#d99c62"), w6: hex("#edc087"),
    sh0: hex("#261c19"), sh1: hex("#42332e"),
    sole: hex("#f2ece1"), soleD: hex("#c4baaa"),
    // Sneaker palettes (dark, mid, bright)
    blu0: hex("#1d4580"), blu1: hex("#2f70c4"), blu2: hex("#6ba7f0"),
    red0: hex("#7d1f26"), red1: hex("#c4333d"), red2: hex("#f06c75"),
    grn0: hex("#1f592d"), grn1: hex("#318c44"), grn2: hex("#6dc974"),
    yel0: hex("#8c5e14"), yel1: hex("#cf9221"), yel2: hex("#f7cb52"),
    prp0: hex("#4a2569"), prp1: hex("#783da8"), prp2: hex("#b278db"),
    brn0: hex("#402619"), brn1: hex("#6e432b"), brn2: hex("#9e6844"),
    tel0: hex("#18575c"), tel1: hex("#288c91"), tel2: hex("#5ec9c9"),
    ora0: hex("#8c3e18"), ora1: hex("#cc6123"), ora2: hex("#f7954f")
  };
  const woodRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5, P.w6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;
  const cx = 82;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const zBuf = new Float32Array(size * size);
  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);

  function putZ(x, y, z, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 8 || ix >= size - 8 || iy < 8 || iy >= size - 8) return;
    const idx = iy * size + ix;
    if (z < zBuf[idx]) return;
    zBuf[idx] = z;
    occ[idx] = 1;
    colBuf[idx] = col;
  }

  function drawDisc(cy, rx, ry, thick, spinAng, hasDividers) {
    // Bottom rim edge + thick cylindrical wall
    const xMin = Math.round(cx - rx), xMax = Math.round(cx + rx);
    const yMin = Math.round(cy - ry), yMax = Math.round(cy + ry + thick);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const dx = (x - cx) / rx;
        const dyTop = (y - cy) / ry;
        const rTop = dx * dx + dyTop * dyTop;
        const dither = bayer[y & 3][x & 3] / 16;

        // Top flat lathe-turned wooden shelf surface
        if (rTop <= 1.0) {
          const z = dyTop * rx + 0.2;
          const ang = Math.atan2(dyTop, dx) - spinAng;
          const ring = Math.sin(Math.sqrt(rTop) * 24) * 0.08 + Math.sin(ang * 2) * 0.06;
          let lit = 0.62 - dyTop * 0.16 - dx * 0.14 + ring;
          if (rTop > 0.86) lit += 0.16; // chamfered lip rim catchlight
          else if (rTop < 0.22) lit -= 0.18; // recessed center pole AO shadow
          // Radial groove line every 90 deg rotating with shelf
          if (hasDividers) {
            const modA = Math.abs(Math.sin(ang * 2));
            if (modA < 0.045) lit -= 0.24;
          }
          putZ(x, y, z, woodRamp[clamp(Math.floor(lit * 6 + (dither - 0.5) * 0.35), 0, 6)]);
        } else if (y > cy && Math.abs(dx) <= 1.0) {
          // Outer thick wooden cylinder rim wall
          const wallEdgeY = cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
          if (y >= wallEdgeY - 0.5 && y <= wallEdgeY + thick) {
            const z = Math.sqrt(Math.max(0, 1 - dx * dx)) * rx + 0.8;
            const dY = (y - wallEdgeY) / thick;
            let lit = 0.48 - dx * 0.30 - dY * 0.26;
            if (dY < 0.22) lit += 0.16;
            if (dY > 0.78) lit -= 0.18;
            putZ(x, y, z, woodRamp[clamp(Math.floor(lit * 6 + (dither - 0.5) * 0.35), 0, 6)]);
          }
        }
      }
    }

    // Four rotating radial wooden divider panels sticking up vertically
    if (hasDividers) {
      for (let d = 0; d < 4; d++) {
        const a = spinAng + d * (Math.PI * 0.5);
        for (let r = 9; r <= rx - 3; r += 0.5) {
          const wx = cx + Math.cos(a) * r;
          const wy = cy + Math.sin(a) * ry * (r / rx);
          const zBase = Math.sin(a) * r;
          const divH = 12 * (1 - (r / rx) * 0.25);
          for (let h = 0; h <= divH; h++) {
            const c = h < divH * 0.2 ? P.w1 : h > divH - 2 ? P.w5 : Math.cos(a) > 0 ? P.w3 : P.w2;
            putZ(wx, wy - h, zBase + 1.5, c);
            putZ(wx + 1, wy - h, zBase + 1.4, c);
            putZ(wx, wy - h - 1, zBase + 1.3, c);
          }
        }
      }
    }
  }

  function drawPole(yTop, yBot, rad) {
    for (let y = yTop; y <= yBot; y++) {
      for (let x = Math.round(cx - rad); x <= Math.round(cx + rad); x++) {
        const u = (x - cx) / rad;
        if (Math.abs(u) > 1) continue;
        // Turned decorative lathe bulge rings along center shaft
        const knob = y < yTop + 8 ? Math.sin(((y - yTop) / 8) * Math.PI) : 0;
        if (y < yTop + 8 && Math.abs(u) > 0.35 + knob * 0.65) continue;
        const lit = clamp(0.54 - u * 0.34 + Math.exp(-((u + 0.4) ** 2) * 6) * 0.38, 0, 1);
        const col = woodRamp[clamp(Math.floor(lit * 6), 0, 6)];
        putZ(x, y, 1.5 + Math.sqrt(Math.max(0, 1 - u * u)) * rad, col);
      }
    }
  }

  function drawShoe(xC, yBase, zBase, palette, facingRight) {
    const dir = facingRight ? 1 : -1;
    // Plump miniature sneaker silhouette anchored flush onto wooden disc
    for (let oy = -12; oy <= 1; oy++) {
      for (let ox = -9; ox <= 9; ox++) {
        const lx = ox * dir;
        const isSole = oy >= -2;
        const inHeel = lx >= -8 && lx <= 1 && oy >= -11 && oy <= 0;
        const inToe = lx >= 0 && lx <= 9 && oy >= -6 && oy <= 0;
        const inCurve = lx >= 0 && lx <= 6 && oy >= -9 && oy <= -4 && (lx * 0.55 - oy) < 9.5;
        if (!inHeel && !inToe && !inCurve) continue;
        let col;
        if (isSole) {
          col = oy === 0 ? P.soleD : P.sole;
        } else if (lx >= 6 && oy >= -5) {
          col = P.sole; // classic rubber toe cap
        } else if (lx >= -5 && lx <= -1 && oy <= -9) {
          col = P.outD; // dark shoe ankle opening inside
        } else if (lx >= 1 && lx <= 4 && oy >= -8 && oy <= -6) {
          col = P.sole; // crisp mini laces
        } else {
          col = oy < -6 ? palette[2] : ox < 0 ? palette[1] : palette[0];
        }
        putZ(xC + ox, yBase + oy, zBase + 3.5 + (oy < -2 ? 0.5 : 0), col);
      }
    }
  }

  const topShoes = [
    [P.blu0, P.blu1, P.blu2],
    [P.red0, P.red1, P.red2],
    [P.grn0, P.grn1, P.grn2],
    [P.yel0, P.yel1, P.yel2]
  ];
  const botShoes = [
    [P.prp0, P.prp1, P.prp2],
    [P.brn0, P.brn1, P.brn2],
    [P.tel0, P.tel1, P.tel2],
    [P.ora0, P.ora1, P.ora2]
  ];

  // Soft ground shadow
  const shBuf = new Uint32Array(size * size);
  for (let y = 134; y <= 146; y++) {
    for (let x = cx - 48; x <= cx + 48; x++) {
      const dx = (x - cx) / 48, dy = (y - 140) / 5.5;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) shBuf[y * size + x] = d2 < 0.65 ? P.sh0 : ((x + y) % 2 === 0 ? P.sh1 : 0);
    }
  }

  return function(frame = 0) {
    data.set(shBuf);
    zBuf.fill(-999);
    occ.fill(0);
    colBuf.fill(0);

    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    // Upper tier rotates slowly clockwise, lower tier rotates counter-clockwise!
    const spinTop = t * TAU;
    const spinBot = -t * TAU + 0.45;

    // 1. Stepped heavy wooden pedestal base (cy=127)
    drawDisc(126, 38, 12, 7, 0, false);
    drawPole(18, 126, 6.5);

    // 2. Lower rotating shoe carousel tier (cy=99)
    drawDisc(99, 50, 17, 7, spinBot, true);
    for (let i = 0; i < 4; i++) {
      const a = spinBot + i * (Math.PI * 0.5) + Math.PI * 0.25;
      const sx = cx + Math.cos(a) * 31;
      const sy = 99 + Math.sin(a) * 11;
      const sz = Math.sin(a) * 31;
      drawShoe(sx, sy, sz, botShoes[i], Math.cos(a) >= 0);
    }

    // 3. Upper rotating shoe carousel tier (cy=57)
    drawDisc(57, 44, 15, 6.5, spinTop, true);
    for (let i = 0; i < 4; i++) {
      const a = spinTop + i * (Math.PI * 0.5) + Math.PI * 0.25;
      const sx = cx + Math.cos(a) * 26;
      const sy = 57 + Math.sin(a) * 9.5;
      const sz = Math.sin(a) * 26;
      drawShoe(sx, sy, sz, topShoes[i], Math.cos(a) < 0);
    }

    // Selective tinted warm espresso outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) {
          data[i] = colBuf[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 118 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_shoe_carousel_hi;
},
function(){
const sun_brim_gardening_hat_hi = (() => {
  // 首日除け布付きの園芸帽子　12fps・48コマ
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

  const P = {
    outD: hex("#2b241f"), outM: hex("#4d3e30"), outL: hex("#735d46"),
    h0: hex("#6e5438"), h1: hex("#94734d"), h2: hex("#b8956a"),
    h3: hex("#d4b487"), h4: hex("#e8cfa5"), h5: hex("#f7e7c8"), h6: hex("#fff8e8"),
    g0: hex("#32573e"), g1: hex("#4a7a56"), g2: hex("#6b9c72"), g3: hex("#93c496"),
    c0: hex("#2c5473"), c1: hex("#3f7699"), c2: hex("#5a9bc2"),
    c3: hex("#82bee0"), c4: hex("#b0dcf2"), c5: hex("#dcf2fc"),
    st: hex("#e6f6ff"),
    sh0: hex("#262229"), sh1: hex("#433c47")
  };
  const strawRamp = [P.h0, P.h1, P.h2, P.h3, P.h4, P.h5, P.h6];
  const clothRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5];
  const ribRamp = [P.g0, P.g1, P.g2, P.g3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Soft ground shadow
  const shBuf = new Uint32Array(size * size);
  for (let y = 134; y <= 145; y++) {
    for (let x = 36; x <= 116; x++) {
      const dx = (x - 76) / 40, dy = (y - 139.5) / 4.8;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) shBuf[y * size + x] = d2 < 0.62 ? P.sh0 : ((x + y) % 2 === 0 ? P.sh1 : 0);
    }
  }

  // Precompute static brim, crown, ribbon & bow into crisp Uint32Arrays for super fast frames!
  const cx = 88, cy = 72;
  const crownCx = 89, crownCy = 55;
  const brimBuf = new Uint32Array(size * size);
  const crownBuf = new Uint32Array(size * size);
  for (let y = 48; y <= 106; y++) {
    for (let x = 22; x <= 150; x++) {
      const dx = (x - cx) / 60;
      const dy = (y - (cy + Math.sin(dx * 2.2) * 3.0)) / 25;
      const ang = Math.atan2(dy, dx);
      const wave = 0.05 * Math.sin(ang * 3 + 0.6);
      const r = Math.hypot(dx, dy) - wave;
      if (r > 1.0) continue;
      const dither = bayer[y & 3][x & 3] * 0.0625;
      const braid = Math.sin(r * 38) * 0.09;
      const radial = Math.sin(ang * 34) * 0.04;
      let hv = clamp(0.68 - dy * 0.28 - dx * 0.12 + braid + radial, 0, 1);
      if (dy < -0.15 && r < 0.72) hv -= 0.26;
      if (r > 0.90) hv -= 0.14;
      if (dy > 0.35 && Math.abs(dx) < 0.75) hv += 0.14;
      brimBuf[y * size + x] = strawRamp[clamp(Math.floor(hv * 6 + (dither - 0.5) * 0.40), 0, 6)];
    }
  }
  for (let y = 22; y <= 76; y++) {
    for (let x = 48; x <= 130; x++) {
      const dx = (x - crownCx) / 36;
      const dy = (y - crownCy) / 31;
      const r = Math.hypot(dx, dy);
      if (r > 1.0 && y < 58) continue;
      if (Math.abs(dx) > 1.0) continue;
      const baseY = 66 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 9;
      if (y > baseY) continue;
      if (y < crownCy && r > 1.0) continue;
      const dither = bayer[y & 3][x & 3] * 0.0625;
      if (y > baseY - 10 && y <= baseY - 1) {
        const fold = Math.sin(dx * 5.0) * 0.08;
        let gv = clamp(0.62 - dx * 0.28 + fold - (y > baseY - 3 ? 0.18 : 0), 0, 1);
        if (dx > 0.55) gv += 0.14;
        crownBuf[y * size + x] = ribRamp[clamp(Math.floor(gv * 3 + (dither - 0.5) * 0.35), 0, 3)];
      } else {
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, dx * dx + Math.min(0, dy) ** 2)));
        const ring = Math.sin((y - 26) * 0.95) * 0.08;
        const weave = ((Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0 ? 0.05 : -0.05);
        let sv = clamp(0.46 + 0.42 * nz - dx * 0.22 - Math.min(0, dy) * 0.16 + ring + weave, 0, 1);
        if (y > baseY - 12 && y <= baseY - 10) sv -= 0.16;
        crownBuf[y * size + x] = strawRamp[clamp(Math.floor(sv * 6 + (dither - 0.5) * 0.40), 0, 6)];
      }
    }
  }
  for (let oy = -4; oy <= 4; oy++) {
    for (let ox = -6; ox <= 6; ox++) {
      if (Math.abs(ox) / 6 + Math.abs(oy) / 4 > 1.15) continue;
      crownBuf[(65 + oy) * size + (crownCx + 27 + ox)] = oy < 0 ? P.g3 : ox > 2 ? P.g0 : P.g2;
    }
  }
  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);

  return function(frame = 0) {
    data.set(shBuf);
    occ.fill(0);
    colBuf.fill(0);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    const breeze = Math.sin(t * TAU);

    // 1. Breezy soft sky-blue cotton neck-guard flap draping down behind left brim (y: 66..140)
    for (let y = 66; y <= 140; y++) {
      const p = (y - 66) / 74;
      const sway = Math.sin(t * TAU - p * 2.2) * (3.5 + p * 6.5) + p * 5.0 * breeze * 0.4;
      const leftX = Math.round(38 - p * 8 + sway * 0.9);
      const rightX = Math.round(88 - p * 2 + sway * 0.7);
      const hemCurve = Math.sin(((leftX + rightX) * 0.5) * 0.1) * 2.0;
      if (y > 138 + hemCurve) continue;
      const row = y * size;
      const bRow = bayer[y & 3];
      for (let x = leftX; x <= rightX; x++) {
        if (x < 12 || x >= size - 12) continue;
        const u = (x - leftX) / Math.max(1, rightX - leftX);
        const idx = row + x;
        occ[idx] = 1;
        const fold = Math.sin(u * Math.PI * 3.1 - p * 1.4) * 0.16;
        const weave = ((x + y) & 1) ? -0.03 : 0.03;
        let cv = clamp(0.62 - p * 0.18 + fold - (u > 0.7 ? 0.22 : 0) + weave, 0, 1);
        if (y < 86) cv -= (86 - y) * 0.017;
        if (y >= 133 && y <= 134 && (x % 3 !== 0)) colBuf[idx] = P.st;
        else colBuf[idx] = clothRamp[clamp(Math.floor(cv * 5 + (bRow[x & 3] * 0.0625 - 0.5) * 0.36), 0, 5)];
      }
    }

    // 2. Copy precomputed woven straw brim with gentle breeze lift on left edge!
    const liftL = Math.round(breeze * 1.4);
    for (let y = 48; y <= 106; y++) {
      const row = y * size;
      for (let x = 22; x <= 150; x++) {
        const c = brimBuf[row + x];
        if (!c) continue;
        const shiftY = x < cx - 10 ? liftL : x > cx + 25 ? -Math.round(liftL * 0.4) : 0;
        const ny = y + shiftY;
        const idx = ny * size + x;
        occ[idx] = 1;
        colBuf[idx] = c;
      }
    }

    // 3. Copy precomputed straw crown + sage-green ribbon + bow knot!
    for (let y = 22; y <= 76; y++) {
      const row = y * size;
      for (let x = 48; x <= 130; x++) {
        const c = crownBuf[row + x];
        if (!c) continue;
        occ[row + x] = 1;
        colBuf[row + x] = c;
      }
    }

    // Selective tinted outline
    for (let y = 18; y < size - 16; y++) {
      const row = y * size;
      for (let x = 14; x < size - 12; x++) {
        const i = row + x;
        if (occ[i]) {
          data[i] = colBuf[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 110 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sun_brim_gardening_hat_hi;
},
function(){
const coral_seahorse_drake_hi = (() => {
  // 珊瑚の角を持つ小さな海竜の幼体　12fps・48コマ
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

  const P = {
    outD: hex("#121f38"), outM: hex("#1f3a61"), outL: hex("#325d8f"),
    b0: hex("#143c73"), b1: hex("#1d57a1"), b2: hex("#2b7acc"),
    b3: hex("#45a1e6"), b4: hex("#72c8f7"), b5: hex("#a8e4ff"),
    a0: hex("#2d6f7d"), a1: hex("#4b9ea6"), a2: hex("#7ad0cf"), a3: hex("#b7f2e8"), a4: hex("#e6fff8"),
    c0: hex("#7a1f1b"), c1: hex("#b53124"), c2: hex("#e34e34"),
    c3: hex("#fa784d"), c4: hex("#ffaa78"), c5: hex("#ffd5b3"),
    eyeK: hex("#0f172a"), eyeB: hex("#2563eb"), eyeW: hex("#ffffff"),
    bub0: hex("#6bbde0"), bub1: hex("#b3e9fc"), bub2: hex("#f2fcff")
  };
  const scaleRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5];
  const bellyRamp = [P.a0, P.a1, P.a2, P.a3, P.a4];
  const coralRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function capsuleDist(px, py, ax, ay, bx, by, ra, rb) {
    const pax = px - ax, pay = py - ay;
    const bax = bx - ax, bay = by - ay;
    const t = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    const r = ra + (rb - ra) * t;
    const dx = px - (ax + bax * t), dy = py - (ay + bay * t);
    return { d: Math.hypot(dx, dy) - r, t, dx: dx / (r || 1), dy: dy / (r || 1) };
  }

  // Build static high-detail seahorse-dragon body + coral antler horns!
  const spriteBuf = new Uint32Array(size * size);
  const spriteOcc = new Uint8Array(size * size);
  const zBuf = new Float32Array(size * size);

  function stampCapsules(list, ramp, mode, zBase) {
    for (let s = 0; s < list.length; s++) {
      const seg = list[s];
      const pad = Math.max(seg.ra, seg.rb) + 3;
      const x0 = Math.max(6, Math.floor(Math.min(seg.ax, seg.bx) - pad));
      const x1 = Math.min(size - 7, Math.ceil(Math.max(seg.ax, seg.bx) + pad));
      const y0 = Math.max(6, Math.floor(Math.min(seg.ay, seg.by) - pad));
      const y1 = Math.min(size - 7, Math.ceil(Math.max(seg.ay, seg.by) + pad));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const res = capsuleDist(x, y, seg.ax, seg.ay, seg.bx, seg.by, seg.ra, seg.rb);
          if (res.d > 0) continue;
          const rNorm = clamp(Math.hypot(res.dx, res.dy), 0, 1);
          const nz = Math.sqrt(Math.max(0, 1 - rNorm * rNorm));
          const z = zBase + (seg.z || 0) + nz * 8;
          const idx = y * size + x;
          if (z < zBuf[idx]) continue;
          zBuf[idx] = z;
          spriteOcc[idx] = 1;
          const dither = bayer[y & 3][x & 3] / 16;

          if (mode === "coral") {
            const pore = (hash2(x, y) - 0.5) * 0.16;
            const lit = clamp(0.42 + 0.42 * nz - 0.25 * res.dy - 0.18 * res.dx + pore + (res.t > 0.72 ? 0.14 : 0), 0, 1);
            spriteBuf[idx] = coralRamp[clamp(Math.floor(lit * 5 + (dither - 0.5) * 0.36), 0, 5)];
          } else {
            // Iridescent blue scales on back/head + mint-cyan ribbed belly plates on front-left!
            const isBelly = seg.belly && res.dx < -0.10;
            if (isBelly) {
              const rib = Math.sin(y * 0.85) * 0.14;
              const bv = clamp(0.56 + 0.34 * nz - 0.18 * res.dy + rib, 0, 1);
              spriteBuf[idx] = bellyRamp[clamp(Math.floor(bv * 4 + (dither - 0.5) * 0.35), 0, 4)];
            } else {
              // Soft shimmering overlapping iridescent scale highlights
              const sx = (x + (Math.floor(y / 6) % 2) * 3) % 6;
              const sy = y % 6;
              const scaleEdge = Math.hypot((sx - 2.5) / 2.9, (sy - 2.5) / 2.8);
              const sc = scaleEdge > 0.90 ? -0.10 : (scaleEdge < 0.40 ? 0.14 : 0.02);
              const lv = clamp(0.46 + 0.38 * nz - 0.24 * res.dy - 0.14 * res.dx + sc, 0, 1);
              spriteBuf[idx] = scaleRamp[clamp(Math.floor(lv * 5 + (dither - 0.5) * 0.36), 0, 5)];
            }
          }
        }
      }
    }
  }

  // Vivid coral branching antler horns sprouting from crown!
  const corals = [
    // Front-left branching coral horn
    { ax: 76, ay: 48, bx: 70, by: 28, ra: 5.5, rb: 4.0, z: 2 },
    { ax: 72, ay: 37, bx: 61, by: 30, ra: 3.6, rb: 2.6, z: 2 },
    { ax: 71, ay: 31, bx: 77, by: 23, ra: 3.0, rb: 2.2, z: 2 },
    // Back-right branching coral horn
    { ax: 88, ay: 49, bx: 99, by: 30, ra: 5.2, rb: 3.8, z: -2 },
    { ax: 94, ay: 38, bx: 109, by: 34, ra: 3.6, rb: 2.5, z: -2 },
    { ax: 98, ay: 32, bx: 103, by: 22, ra: 3.0, rb: 2.2, z: -2 }
  ];
  stampCapsules(corals, coralRamp, "coral", 8);

  // Cute S-curved seahorse-dragon body + snout + tightly spiraled curled tail
  const body = [
    // Slender snout facing left
    { ax: 66, ay: 57, bx: 49, by: 60, ra: 6.8, rb: 4.2, z: 2, belly: false },
    { ax: 49, ay: 60, bx: 45, by: 59, ra: 4.6, rb: 4.8, z: 2, belly: false }, // flared snout lip
    // Plump rounded drake head
    { ax: 78, ay: 53, bx: 67, by: 58, ra: 15.0, rb: 12.2, z: 3, belly: false },
    // Arched neck & chest belly
    { ax: 82, ay: 65, bx: 84, by: 88, ra: 11.5, rb: 16.5, z: 4, belly: true },
    { ax: 84, ay: 88, bx: 78, by: 110, ra: 16.5, rb: 12.2, z: 4, belly: true },
    // Curled prehensile spiral tail wrapping nicely at bottom
    { ax: 78, ay: 110, bx: 76, by: 127, ra: 11.5, rb: 8.8, z: 3, belly: false },
    { ax: 76, ay: 127, bx: 90, by: 132, ra: 8.8, rb: 7.2, z: 2, belly: false },
    { ax: 90, ay: 132, bx: 98, by: 122, ra: 7.2, rb: 5.5, z: 1, belly: false },
    { ax: 98, ay: 122, bx: 91, by: 114, ra: 5.5, rb: 4.2, z: 0, belly: false }
  ];
  stampCapsules(body, scaleRamp, "scale", 12);

  // Expressive large glossy dark eye + iris ring + bright catchlight!
  const ex = 69, ey = 52;
  for (let oy = -5; oy <= 5; oy++) {
    for (let ox = -5; ox <= 5; ox++) {
      const r = Math.hypot(ox, oy);
      if (r > 5.0) continue;
      const idx = (ey + oy) * size + (ex + ox);
      if (r > 3.8) spriteBuf[idx] = P.b0;
      else if (oy > 1) spriteBuf[idx] = P.eyeB;
      else spriteBuf[idx] = P.eyeK;
    }
  }
  spriteBuf[(ey - 2) * size + (ex - 2)] = P.eyeW;
  spriteBuf[(ey - 2) * size + (ex - 1)] = P.eyeW;
  spriteBuf[(ey - 1) * size + (ex - 2)] = P.eyeW;
  spriteBuf[(ey + 2) * size + (ex + 2)] = P.b5;

  // Cute rosy blush spot below eye
  spriteBuf[(ey + 5) * size + (ex - 4)] = P.c3;
  spriteBuf[(ey + 5) * size + (ex - 3)] = P.c4;

  // Selective tinted marine-indigo outline
  const baseOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (spriteOcc[i]) {
        baseOut[i] = spriteBuf[i];
        continue;
      }
      if (spriteOcc[i - 1] || spriteOcc[i + 1] || spriteOcc[i - size] || spriteOcc[i + size]) {
        baseOut[i] = y > 112 ? P.outD : y < 44 ? P.outL : P.outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    const bob = Math.round(Math.sin(t * TAU) * 3.0);

    // 1. Animated fluttering translucent aqua dorsal fin behind arched back!
    const finPhase = t * TAU * 4;
    const fx0 = 96, fy0 = 84 + bob;
    for (let oy = -15; oy <= 15; oy++) {
      const finWave = Math.sin(finPhase + oy * 0.25) * 2.5;
      const finLen = 17 * Math.cos((oy / 16) * (Math.PI * 0.5)) + finWave;
      for (let ox = 0; ox <= Math.ceil(finLen) + 1; ox++) {
        const px = Math.round(fx0 + ox), py = Math.round(fy0 + oy);
        if (Math.abs(oy) === 15 || ox >= Math.floor(finLen)) {
          data[py * size + px] = P.outM;
        } else {
          const ray = Math.abs(oy % 4) === 0;
          data[py * size + px] = ray ? P.a4 : (ox < 6 ? P.a1 : P.a2);
        }
      }
    }

    // 2. Copy precomputed crisp seahorse-drake sprite shifted by buoyant bob
    for (let y = 16; y < size - 10; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= size) continue;
      for (let x = 24; x < size - 24; x++) {
        const c = baseOut[sy * size + x];
        if (c) data[y * size + x] = c;
      }
    }

    // 3. Cute fluttering ear/cheek pectoral fin on side of head!
    const pfWave = Math.sin(t * TAU * 4) * 2.0;
    const px0 = 81, py0 = 61 + bob;
    for (let oy = -5; oy <= 5; oy++) {
      const w = 9 - Math.abs(oy) + pfWave * 0.6;
      for (let ox = 0; ox <= w; ox++) {
        const px = Math.round(px0 + ox), py = Math.round(py0 + oy);
        data[py * size + px] = ox > w - 1.2 ? P.b0 : (ox + oy < 3 ? P.a4 : P.a2);
      }
    }

    // 4. Three cute rising aqua/white bubbles puffed from snout!
    for (let b = 0; b < 3; b++) {
      const u = (t + b / 3) % 1;
      const bx = Math.round(41 - u * 10 + Math.sin(u * TAU * 2 + b) * 3.5);
      const by = Math.round(56 + bob - u * 34);
      const rad = b === 0 ? 5 : b === 1 ? 3.8 : 2.8;
      if (bx < 12 || by < 12) continue;
      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
        for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
          const r = Math.hypot(ox, oy);
          if (r > rad) continue;
          const idx = (by + oy) * size + (bx + ox);
          if (r > rad - 1.1) data[idx] = P.bub0;
          else if (ox < -rad * 0.15 && oy < -rad * 0.15) data[idx] = P.bub2;
          else data[idx] = P.bub1;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return coral_seahorse_drake_hi;
},
function(){
const double_reed_oboe_case_hi = (() => {
  // 赤い糸で巻かれたオーボエのリード　12fps・48コマ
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

  const P = {
    outD: hex("#2b1512"), outM: hex("#4d251b"), outL: hex("#733e29"),
    k0: hex("#4a2d18"), k1: hex("#734927"), k2: hex("#9c6838"),
    k3: hex("#c28a52"), k4: hex("#dead72"), k5: hex("#f2cf9a"),
    bore: hex("#1a0f0a"),
    r0: hex("#570c1a"), r1: hex("#871429"), r2: hex("#ba203a"),
    r3: hex("#e33952"), r4: hex("#f76a7d"), r5: hex("#ffb3be"),
    c0: hex("#876938"), c1: hex("#b08d4d"), c2: hex("#d4b36a"),
    c3: hex("#ebd28c"), c4: hex("#f7e8b2"), c5: hex("#fff8d6"),
    g0: hex("#8ae3ff"), g1: hex("#e8fcff"), g2: hex("#fff4b3")
  };
  const corkRamp = [P.k0, P.k1, P.k2, P.k3, P.k4, P.k5];
  const redRamp = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5];
  const caneRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Diagonal oboe reed axis from bottom-left (34, 134) -> top-right (128, 28)
  const ax = 34, ay = 132;
  const bx = 128, by = 30;
  const vx = bx - ax, vy = by - ay;
  const len = Math.hypot(vx, vy);
  const tx = vx / len, ty = vy / len; // unit tangent along reed
  const nx = -ty, ny = tx; // unit normal pointing upper-left

  return function(frame = 0) {
    data.fill(0);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    const occ = new Uint8Array(size * size);
    const colBuf = new Uint32Array(size * size);
    // Crisp oscillating oboe reed tip vibration across full 48-frame cycle!
    const vibAmp = Math.sin(t * TAU * 4) * 2.1 * (0.40 + 0.60 * Math.sin(t * TAU) ** 2);

    for (let y = 14; y <= 148; y++) {
      for (let x = 14; x <= 148; x++) {
        const dx = x - ax, dy = y - ay;
        const proj = (dx * tx + dy * ty) / len; // 0 bottom cork -> 1 top reed tip
        if (proj < -0.04 || proj > 1.02) continue;
        // Apply fine vibrating bend exclusively to the thin scraped cane upper blades (proj > 0.66)
        const flex = proj > 0.66 ? Math.pow((proj - 0.66) / 0.34, 1.5) * vibAmp : 0;
        const perp = (dx * nx + dy * ny) - flex;

        // Tapered silhouette profile:
        // 0.00..0.44 = cork staple (widens subtly from 9.5 to 12.2px)
        // 0.44..0.68 = crimson silk thread wrapping (smooth slight waist 11.2 -> 10.2)
        // 0.68..1.00 = flaring thin ivory-gold double cane reed blades (10.2 -> 19.5!)
        let hw;
        if (proj < 0.44) hw = 9.5 + (proj / 0.44) * 2.5;
        else if (proj < 0.68) hw = 11.8 - ((proj - 0.44) / 0.24) * 1.6;
        else hw = 10.2 + Math.pow((proj - 0.68) / 0.32, 0.85) * 9.8;

        if (Math.abs(perp) > hw) continue;
        // Elliptical bottom end bore cap of cork tube
        if (proj < 0.03) {
          const cap = Math.hypot(perp / hw, (proj - 0.0) / 0.035);
          if (cap > 1.0) continue;
        }

        const idx = y * size + x;
        occ[idx] = 1;
        const u = perp / (hw || 1); // -1..1 (+1 is lit upper-left face!)
        const dither = bayer[y & 3][x & 3] / 16;

        // Bottom hollow staple bore ellipse opening
        if (proj < 0.04 && Math.hypot(perp / 5.2, (proj - 0.004) / 0.025) < 1.0) {
          colBuf[idx] = Math.hypot(perp / 3.4, proj / 0.018) < 1.0 ? P.bore : P.k0;
          continue;
        }

        if (proj < 0.44) {
          // Authentic porous mottled natural cork texture!
          const pore = hash2(x, y);
          const grain = hash2(Math.floor(x / 2), Math.floor(y / 2));
          let kv = 0.56 + u * 0.34 - (u < -0.5 ? 0.16 : 0) + (grain - 0.5) * 0.24;
          if (pore > 0.88) kv -= 0.32; // dark cork pits
          if (pore < 0.08 && u > 0) kv += 0.18;
          if (proj < 0.05) kv -= 0.12;
          colBuf[idx] = corkRamp[clamp(Math.floor(kv * 5 + (dither - 0.5) * 0.36), 0, 5)];
        } else if (proj < 0.68) {
          // Tightly wound vibrant crimson silk thread wrapping!
          const threadRow = Math.sin(proj * 195 + u * 1.4);
          let rv = 0.50 + u * 0.32 + Math.exp(-((u - 0.38) ** 2) * 8.0) * 0.42 + threadRow * 0.14;
          // Crisp dark cross-tie ridge at bottom/top transitions of thread
          if (proj < 0.455 || proj > 0.665) rv -= 0.24;
          colBuf[idx] = redRamp[clamp(Math.floor(rv * 5 + (dither - 0.5) * 0.34), 0, 5)];
        } else {
          // Flared double scraped cane reed blades with crisp longitudinal bamboo fiber grain!
          const cp = (proj - 0.68) / 0.32;
          const fiber = (hash2(Math.floor(perp * 2.2), Math.floor(cp * 4)) - 0.5) * 0.14;
          // Central beveled "heart" spine shading characteristic of carved oboe reeds
          const heart = Math.exp(-((u) ** 2) * 4.5) * (1 - cp * 0.55) * 0.24;
          let cv = 0.56 + u * 0.24 + cp * 0.18 + heart + fiber;
          // Crisp thin dark slit dividing the two thin cane blades at tip opening
          if (cp > 0.93 && Math.abs(u) < 0.88) cv = 0.08;
          // Darker bevel shoulders near tip edges
          if (Math.abs(u) > 0.78 && cp > 0.25) cv -= 0.16;
          colBuf[idx] = caneRamp[clamp(Math.floor(cv * 5 + (dither - 0.5) * 0.36), 0, 5)];
        }
      }
    }

    // Selective tinted warm espresso outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) {
          data[i] = colBuf[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }

    // Delicate shimmering acoustic vibration glints sweeping over the full 48-frame cycle
    for (let s = 0; s < 4; s++) {
      const sp = (t + s / 4) % 1;
      const sx = Math.round(112 + s * 9 + Math.sin(sp * TAU) * 3.0);
      const sy = Math.round(24 - Math.sin(sp * TAU) * 7.0 + s * 5);
      if (sx < 14 || sx >= size - 14 || sy < 12 || sy >= size - 14 || occ[sy * size + sx]) continue;
      const col = sp < 0.45 ? P.g2 : sp < 0.75 ? P.g1 : P.g0;
      data[sy * size + sx] = col;
      if (sp < 0.40) {
        data[(sy - 1) * size + sx] = P.g1;
        data[(sy + 1) * size + sx] = P.g1;
        data[sy * size + (sx - 1)] = P.g1;
        data[sy * size + (sx + 1)] = P.g1;
      }
    }

    // Crisp tiny motion shimmer ticks flanking the top blade edge
    if (Math.abs(vibAmp) > 0.7) {
      const dirS = vibAmp > 0 ? 1 : -1;
      for (let k = 0; k < 5; k++) {
        const px = Math.round(111 + k * 4.5 + dirS * 2);
        const py = Math.round(24 - k * 2 + dirS * 3);
        if (px > 12 && px < size - 12 && py > 12 && py < size - 12 && !occ[py * size + px]) {
          data[py * size + px] = k % 2 === 0 ? P.g1 : P.g2;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return double_reed_oboe_case_hi;
},
function(){
const regal_blue_tang_fish_hi = (() => {
  // 鮮やかな青と黄のナンヨウハギ　12fps・48コマ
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

  const P = {
    outD: hex("#0d1329"), outM: hex("#17244a"), outL: hex("#28427d"),
    b0: hex("#0d2c7a"), b1: hex("#1346ad"), b2: hex("#1f68db"),
    b3: hex("#3b8ff5"), b4: hex("#6bb8ff"), b5: hex("#a8dcff"),
    k0: hex("#0f1221"), k1: hex("#1e253d"), k2: hex("#374469"),
    y0: hex("#a36b0b"), y1: hex("#d99911"), y2: hex("#f7c216"),
    y3: hex("#ffe033"), y4: hex("#fff27d"), y5: hex("#fffbc2"),
    eyeW: hex("#f5f9ff"), eyeK: hex("#0a0e1c"), eyeG: hex("#ffffff"),
    bub0: hex("#6cc2e8"), bub1: hex("#b8edff"), bub2: hex("#f5fdff")
  };
  const blueRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5];
  const yelRamp = [P.y0, P.y1, P.y2, P.y3, P.y4, P.y5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const FRAMES = 48;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  return function(frame = 0) {
    data.fill(0);
    const f = ((frame % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    const bob = Math.sin(t * TAU) * 3.0;
    const tailWave = Math.sin(t * TAU * 2) * 5.0;
    const pecBeat = Math.sin(t * TAU * 4) * 3.0;

    const occ = new Uint8Array(size * size);
    const colBuf = new Uint32Array(size * size);
    const cx = 74, cy = Math.round(86 + bob);

    // 1. Vibrant Canary Yellow Triangular Caudal (Tail) Fin fluttering smoothly on right!
    for (let x = 104; x <= 146; x++) {
      const p = (x - 104) / 42; // 0 base -> 1 trailing fan edge
      const waveY = Math.sin(p * 2.2 - t * TAU * 2) * (p * 5.5) + tailWave * p * 0.6;
      const halfH = 7.5 + p * 23.0;
      const yMin = Math.round(cy + waveY - halfH);
      const yMax = Math.round(cy + waveY + halfH);
      // Slight gentle inward scalloped trailing edge curve
      const edgeCurve = Math.abs(p - 1) < 0.04 ? 1 : 0;
      void edgeCurve;
      for (let y = yMin; y <= yMax; y++) {
        const v = (y - (cy + waveY)) / (halfH || 1); // -1..1
        // Gentle crescent scallop along rear fin tip
        if (x > 141 && Math.abs(v) < 0.68 && (x - 141) > (Math.abs(v) * 6)) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        const dither = bayer[y & 3][x & 3] / 16;
        // Bold jet-black upper & lower trim borders iconic to Regal Blue Tang!
        if (Math.abs(v) > 0.78) {
          colBuf[idx] = Math.abs(v) > 0.90 ? P.k0 : (v < 0 ? P.k2 : P.k1);
          continue;
        }
        // Bright yellow fin with crisp radiating rays
        const ray = Math.sin(v * 20) * 0.10;
        let yv = clamp(0.68 - Math.abs(v) * 0.22 + (1 - p) * 0.14 + ray, 0, 1);
        colBuf[idx] = yelRamp[clamp(Math.floor(yv * 5 + (dither - 0.5) * 0.36), 0, 5)];
      }
    }

    // 2. Plump cobalt-blue oval surgeonfish body + dorsal & anal fins (facing left!)
    for (let y = cy - 44; y <= cy + 44; y++) {
      for (let x = 22; x <= 116; x++) {
        const dx = (x - cx) / 48; // -1 snout .. +1 tail base
        const dy = (y - cy) / 34;

        // Dorsal & anal fin graceful sweep extensions
        const inDorsal = x >= 44 && x <= 110 && dy < -0.5 && y >= cy - 33 - Math.sin(((x - 44) / 66) * Math.PI) * 10;
        const inAnal = x >= 52 && x <= 108 && dy > 0.5 && y <= cy + 31 + Math.sin(((x - 52) / 56) * Math.PI) * 8;

        // Tapered oval body with cute slightly puckered rounded snout on left
        const snoutTaper = dx < 0 ? (1 - Math.abs(dx) * 0.18) : (1 - dx * 0.28);
        const bodyR = Math.hypot(dx, dy / snoutTaper);
        if (bodyR > 1.0 && !inDorsal && !inAnal) continue;

        const idx = y * size + x;
        occ[idx] = 1;
        const dither = bayer[y & 3][x & 3] / 16;

        // Dorsal & anal fins (cobalt blue with crisp black trim band!)
        if (bodyR > 0.96) {
          const isEdge = inDorsal ? (y < cy - 31 - Math.sin(((x - 44) / 66) * Math.PI) * 8)
                                  : (y > cy + 29 + Math.sin(((x - 52) / 56) * Math.PI) * 6);
          if (isEdge) {
            colBuf[idx] = P.k0;
          } else {
            const ray = Math.sin(x * 0.85) * 0.12;
            const bv = clamp((inDorsal ? 0.62 : 0.42) + ray, 0, 1);
            colBuf[idx] = blueRamp[clamp(Math.floor(bv * 5), 0, 5)];
          }
          continue;
        }

        // Smooth organic jet-black sweeping palette marking iconic to Regal Blue Tang!
        const archOuter = Math.hypot((dx - 0.14) / 0.80, (dy + 0.14) / 0.66) < 1.0 && dy < 0.28;
        const archInner = Math.hypot((dx - 0.12) / 0.44, (dy + 0.08) / 0.30) < 1.0;
        const tailBand = Math.hypot((dx - 0.66) / 0.30, (dy - 0.10) / 0.42) < 1.0 && dx > 0.40;
        const snoutHook = Math.hypot((dx + 0.56) / 0.30, (dy + 0.18) / 0.22) < 1.0;
        const isBlackMark = ((archOuter && !archInner) || tailBand || snoutHook) && dy < 0.46 && bodyR < 0.94;
        if (isBlackMark) {
          const sheen = dy < -0.36 && dx < 0.2 ? P.k2 : (dy < 0.0 ? P.k1 : P.k0);
          colBuf[idx] = sheen;
          continue;
        }

        // Smooth iridescent cobalt-blue scale texture across plump oval body
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, bodyR * bodyR)));
        const scX = (x + (Math.floor(y / 6) % 2) * 3) % 6;
        const scY = y % 6;
        const scaleR = Math.hypot((scX - 2.5) / 2.9, (scY - 2.5) / 2.8);
        const scaleBump = scaleR > 0.90 ? -0.09 : (scaleR < 0.38 ? 0.12 : 0.01);
        let bv = clamp(0.45 + 0.42 * nz - 0.22 * dy - 0.12 * dx + scaleBump, 0, 1);
        // Subtle cute puckered mouth crease line on left snout
        if (dx < -0.82 && Math.abs(dy - 0.14) < 0.06) bv = 0.05;
        colBuf[idx] = blueRamp[clamp(Math.floor(bv * 5 + (dither - 0.5) * 0.36), 0, 5)];
      }
    }

    // Bright yellow caudal spine dot hint near tail base (authentic surgeonfish detail!)
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -3; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 6) {
          colBuf[(cy + oy) * size + (107 + ox)] = oy < 0 ? P.y4 : P.y2;
        }
      }
    }

    // Cute fluttering bright blue & yellow-tipped pectoral fin near gill!
    const px0 = 56, py0 = cy + 6;
    for (let oy = -5; oy <= 8; oy++) {
      const lenF = Math.round(14 - Math.abs(oy - 1) * 0.8 + pecBeat * 0.4);
      for (let ox = 0; ox <= lenF; ox++) {
        const px = px0 + ox, py = Math.round(py0 + oy + ox * 0.25 + pecBeat * 0.25);
        const idx = py * size + px;
        if (ox > lenF - 3) colBuf[idx] = P.y3;
        else colBuf[idx] = oy < 0 ? P.b5 : ox < 5 ? P.b2 : P.b4;
      }
    }

    // Large bright expressive marine fish eye + white iris rim + glossy catchlight!
    const ex = 40, ey = cy - 7;
    for (let oy = -6; oy <= 6; oy++) {
      for (let ox = -6; ox <= 6; ox++) {
        const r = Math.hypot(ox, oy);
        if (r > 5.8) continue;
        const idx = (ey + oy) * size + (ex + ox);
        if (r > 4.6) colBuf[idx] = P.k0;
        else if (r > 2.9) colBuf[idx] = oy < 0 ? P.eyeW : P.b5;
        else colBuf[idx] = P.eyeK;
      }
    }
    colBuf[(ey - 2) * size + (ex - 2)] = P.eyeG;
    colBuf[(ey - 2) * size + (ex - 1)] = P.eyeG;
    colBuf[(ey - 1) * size + (ex - 2)] = P.eyeG;

    // Selective tinted deep marine-indigo outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) {
          data[i] = colBuf[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > cy + 12 ? P.outD : y < cy - 18 ? P.outL : P.outM;
        }
      }
    }

    // Tiny rising oxygen bubbles floating up cleanly in front of left snout!
    for (let b = 0; b < 3; b++) {
      const u = (t + b / 3) % 1;
      const bx = Math.round(18 + (b % 2) * 5 + Math.sin(u * TAU * 2 + b) * 3.0);
      const by = Math.round(cy + 2 - u * 44);
      const rad = b === 0 ? 4.2 : b === 1 ? 3.2 : 2.2;
      if (bx < 10 || by < 14) continue;
      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
        for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
          const r = Math.hypot(ox, oy);
          if (r > rad) continue;
          const idx = (by + oy) * size + (bx + ox);
          if (r > rad - 1.1) data[idx] = P.bub0;
          else if (ox < 0 && oy < 0) data[idx] = P.bub2;
          else data[idx] = P.bub1;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return regal_blue_tang_fish_hi;
}
]);
