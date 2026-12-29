window.pixelBatch("6901-hi",[
function(){
const collarbone_ribbon_neck_hi = (() => {
  // 鎖骨が美しい首元　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.55) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function R(...h) { return h.map(hex); }

  const skin = R("#7a3e4d", "#9b5460", "#bb6e71", "#d68d84", "#eaac99", "#f4c4ad", "#fad7c2", "#fde7d5", "#fff4e8");
  const blush = R("#cc6f78", "#de8587", "#ec9b99", "#f6b2ab");
  const rib = R("#38152d", "#562041", "#782f57", "#9a426d", "#bc5c84", "#d97a9d", "#eda0b8", "#fad0dc");
  const gold = R("#5e3418", "#8f561e", "#c48426", "#eab73c", "#ffdf6c", "#fff5be");
  const dress = R("#1a172b", "#262340", "#353359", "#474676", "#5d6094", "#7980b4", "#9ca4d2");
  const lace = R("#5c5a7a", "#8788a8", "#b3b6d1", "#d7dae9", "#f1f2f9");
  const outSkinD = hex("#3f1e2e"), outSkinL = hex("#7a404c");
  const outRib = hex("#2e1026"), outDress = hex("#141122");

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);
  const mat = new Uint8Array(N * N); // 1 skin, 2 rib, 3 dress, 4 lace, 5 gold

  function halfWidthBody(y) {
    // Chin base to waist-bust crop
    if (y < 18 || y > 147) return -1;
    if (y < 30) {
      // Lower chin flare narrowing to neck
      const t = (y - 18) / 12;
      return 27 - 7.5 * smooth(0, 1, t);
    }
    if (y < 68) {
      // Slender graceful neck gently flaring near base
      const t = (y - 30) / 38;
      return 19.5 + 1.5 * (1 - Math.sin(t * Math.PI)) + 16 * Math.pow(t, 2.7);
    }
    if (y < 86) {
      // Trapezius slope sweeping wide to rounded shoulders
      const t = (y - 68) / 18;
      return 35.5 + 22.5 * smooth(0, 1, t);
    }
    if (y < 106) {
      // Outer shoulder curves
      const t = (y - 86) / 20;
      return 58 + 5.5 * Math.sin(t * Math.PI * 0.72);
    }
    if (y < 130) {
      const t = (y - 106) / 24;
      return 62.2 - 3.0 * t;
    }
    // Rounded bust-crop bottom curve
    const t = (y - 130) / 17;
    return 59.2 * Math.sqrt(Math.max(0, 1 - t * t * 0.78));
  }

  function neckCurveY(x) {
    // Curved sweetheart/scoop bodice neckline
    const dx = Math.abs(x - 82) / 60;
    return 109 - 9 * Math.sin(clamp(dx, 0, 1) * Math.PI * 0.85) + 4 * Math.pow(dx, 2.2);
  }

  function bowSdf(x, y) {
    // Center knot + left/right loops + draping tails
    const dx = x - 82, dy = y - 59;
    // Collar band wrap
    const bandY = 56 + 3.2 * Math.cos(clamp(dx / 24, -1, 1) * Math.PI * 0.5);
    const bandHalf = Math.abs(dx) < 23.5 && Math.abs(y - bandY) < 4.8;
    // Loops
    const lx = (dx + 14.5) / 13.5, ly = (dy - 1.5 - (dx + 14.5) * 0.22) / 8.8;
    const loopL = Math.hypot(lx, ly) - (0.96 - 0.14 * Math.cos(Math.atan2(ly, lx) * 2));
    const rx = (dx - 14.5) / 13.5, ry = (dy - 1.5 + (dx - 14.5) * 0.22) / 8.8;
    const loopR = Math.hypot(rx, ry) - (0.96 - 0.14 * Math.cos(Math.atan2(ry, rx) * 2));
    // Tails
    const tLx = dx + 10 + (y - 62) * 0.44;
    const tailL = y > 60 && y < 79 && Math.abs(tLx) < 4.4 - (y - 62) * 0.06;
    const tRx = dx - 10 - (y - 62) * 0.44;
    const tailR = y > 60 && y < 79 && Math.abs(tRx) < 4.4 - (y - 62) * 0.06;
    // Knot
    const knot = Math.hypot(dx / 6.2, (dy - 0.8) / 5.5) < 1;
    if (knot) return 2;
    if (loopL < 0 || loopR < 0) return 1;
    if (tailL || tailR) return 3;
    if (bandHalf) return 4;
    return 0;
  }

  function renderSkin(x, y, breathe, glowAmt) {
    const cx = 82;
    const dx = x - cx;
    const adx = Math.abs(dx);
    const fine = (noise(x * 0.18, y * 0.18) - 0.5) * 0.04;
    // Base volumetric cylindrical-to-decollete shading (lit from top-left)
    let lum = 0.62 - 0.0028 * dx - (y - 65) * 0.0012 + fine;

    // Chin underside cast shadow
    if (y < 40) {
      const chinEdge = 25 + 3.5 * Math.cos(clamp(dx / 24, -1, 1) * Math.PI * 0.5);
      const cs = smooth(chinEdge + 11, chinEdge - 2, y);
      lum -= 0.46 * cs;
    }

    // Neck cylinder shading & sternocleidomastoid tendons converging at hollow
    if (y >= 26 && y < 86) {
      const hw = Math.max(18, halfWidthBody(y));
      const nx = dx / hw;
      lum += 0.22 * (1 - nx * nx) - 0.28 * Math.pow(Math.max(0, Math.abs(nx) - 0.55) / 0.45, 1.5);
      // Side neck soft cool shadow
      if (nx > 0.35) lum -= 0.18 * smooth(0.35, 0.95, nx);
      if (nx < -0.55) lum -= 0.12 * smooth(-0.55, -0.95, nx);
      // Tendons angled from behind ears to central suprasternal pit (82, 82 - breathe)
      const pitY = 82 - breathe;
      const tendonX = 4 + (pitY - y) * 0.36;
      if (y > 42 && y < pitY) {
        const dt = Math.abs(adx - tendonX);
        lum += 0.09 * Math.exp(-dt * dt / 7.5) * (dx < 0 ? 1.15 : 0.78);
        lum -= 0.12 * Math.exp(-Math.pow(adx - (tendonX + 4.5), 2) / 10);
      }
      // Ribbon cast shadow on neck
      const bandY = 56 + 3.2 * Math.cos(clamp(dx / 24, -1, 1) * Math.PI * 0.5);
      if (y > bandY + 4 && y < bandY + 13 && adx < 24) {
        lum -= 0.24 * (1 - (y - bandY - 4) / 9);
      }
      // Bow loop soft AO shadow
      if (y > 60 && y < 78 && adx < 29) {
        const sh = Math.exp(-Math.pow(adx - 14, 2) / 140) * Math.exp(-Math.pow(y - 68, 2) / 48);
        lum -= 0.22 * sh;
      }
    }

    // Sculpted shoulders & collarbones shifting subtly with breath
    const by = y + breathe * 0.75;
    // Central suprasternal notch hollow (suprasternal fossa)
    const pitDist = Math.hypot(dx / 7.8, (by - 83.5) / 5.4);
    const pitShadow = Math.exp(-pitDist * pitDist * 1.1);
    lum -= 0.34 * pitShadow;

    // Twin graceful curving clavicle bones arcing outwards & slightly upwards
    const cSpan = clamp((adx - 6) / 41, 0, 1);
    const clavY = 86.5 - 8.2 * Math.sin(cSpan * Math.PI * 0.85) + 4.0 * cSpan * cSpan;
    const activeBone = adx > 5 && adx < 50;
    if (activeBone) {
      const dyBone = by - clavY;
      // Deep shadow hollow tucked right above the clavicle bone
      const upperHollow = Math.exp(-Math.pow(dyBone + 4.8, 2) / 14) * Math.sin(cSpan * Math.PI);
      lum -= 0.34 * upperHollow;
      // Lower shadow under the protruding bone
      const lowerShadow = Math.exp(-Math.pow(dyBone - 3.6, 2) / 8.0) * (0.48 + 0.52 * Math.sin(cSpan * Math.PI));
      lum -= 0.28 * lowerShadow;
      // Luminous crest ridge right along the clavicle top
      const ridge = Math.exp(-Math.pow(dyBone + 0.4, 2) / 3.4) * Math.sin(cSpan * Math.PI * 0.96);
      lum += (0.31 + 0.08 * glowAmt) * ridge * (dx < 0 ? 1.12 : 0.95);
    }

    // Rounded deltoid shoulder highlights
    for (const sx of [-44, 44]) {
      const dsh = Math.hypot((dx - sx) / 18, (by - 94) / 12);
      lum += (sx < 0 ? 0.16 : 0.07) * Math.max(0, 1 - dsh * dsh);
    }
    // Gentle outer bust curve darkening near bodice neckline
    const ny = neckCurveY(x);
    if (y > ny - 8 && y < ny + 2) {
      lum -= 0.20 * smooth(ny - 8, ny + 1, y);
    }
    // Lower chest rounded volume
    if (y > 88) {
      lum += 0.10 * Math.exp(-Math.pow(dx / 32, 2)) * (1 - smooth(88, 108, y) * 0.5);
      // subtle central cleavage shadow start
      lum -= 0.08 * Math.exp(-Math.pow(dx / 4, 2)) * smooth(93, 108, y);
    }
    // Soft left rim light & far right cool edge
    const hw = halfWidthBody(y);
    if (hw > 10) {
      const edgeNorm = adx / hw;
      if (dx < 0 && edgeNorm > 0.78 && y > 72) lum += 0.08 * smooth(0.78, 0.98, edgeNorm);
      if (dx > 0 && edgeNorm > 0.72) lum -= 0.16 * smooth(0.72, 1.0, edgeNorm);
    }

    // Animated warm pearlescent highlight traveling gently from central pit along collarbones
    if (pitDist < 1.2) {
      lum += (0.18 + 0.24 * glowAmt) * Math.exp(-Math.pow(dx / 4.2, 2) - Math.pow((by - 83.2) / 2.2, 2));
    }

    // Rosy subsurface blush at shoulder hollows & pit rim
    const bl = Math.exp(-Math.pow((adx - 24) / 12, 2) - Math.pow((by - 85) / 8, 2));
    if (bl > 0.45 && lum > 0.35 && lum < 0.76 && bayer(x, y) < (bl - 0.45) * 0.85) {
      return pick(blush, lum * 1.15, x, y, 0.5);
    }
    return pick(skin, lum, x, y, 0.52);
  }

  function renderRibbon(x, y, partId) {
    const dx = x - 82, dy = y - 59;
    const sheen = (noise(x * 0.25, y * 0.15) - 0.5) * 0.05;
    let lum = 0.54 - dx * 0.006 - dy * 0.012 + sheen;
    if (partId === 2) {
      // Center pinched knot with horizontal creases
      const n = Math.hypot(dx / 6.2, (dy - 0.8) / 5.5);
      lum = 0.74 - n * 0.42 + 0.12 * Math.cos(dy * 1.4);
    } else if (partId === 1) {
      // Sculpted satin bow loops with pinched inner pleat
      const side = dx < 0 ? -1 : 1;
      const lx = dx - side * 14.5;
      const ly = dy - 1.5 + side * lx * 0.22;
      const r = Math.hypot(lx / 13.5, ly / 8.8);
      // Hollow dark inner crease line
      const crease = Math.exp(-Math.pow(ly, 2) / 4.5) * smooth(0, 10, Math.abs(lx) * (lx * side < 0 ? 1 : 0.4));
      lum = 0.62 - r * 0.22 - 0.36 * crease + (ly < -1 ? 0.24 : -0.10) + (side < 0 ? 0.08 : -0.05);
      if (Math.abs(ly + 3.2) < 1.8 && Math.abs(lx) < 8) lum += 0.22;
    } else if (partId === 3) {
      // Flowing ribbon tails with bevelled fold shadow
      const side = dx < 0 ? -1 : 1;
      const tcx = side * (10 + (y - 62) * 0.44);
      const u = (dx - tcx) / 4.2;
      lum = 0.56 - 0.24 * u * u - (y - 62) * 0.012 + (side < 0 ? 0.07 : -0.05);
      if (y > 75 && Math.abs(u) < 0.35) lum -= 0.28; // notched silhouette hint
    } else {
      // Neck collar band
      const bandY = 56 + 3.2 * Math.cos(clamp(dx / 24, -1, 1) * Math.PI * 0.5);
      const u = (y - bandY) / 4.8;
      lum = 0.58 - 0.26 * u * u - 0.011 * dx - (Math.abs(dx) > 16 ? 0.20 : 0);
      if (Math.abs(u + 0.35) < 0.28 && dx < 12) lum += 0.20;
    }
    return pick(rib, lum, x, y, 0.45);
  }

  // Bake bodice, lace trim, and outline mask statically (lower region rarely changes shape)
  for (let y = 16; y < N - 14; y++) {
    const hw = halfWidthBody(y);
    if (hw < 0) continue;
    const x0 = Math.round(82 - hw), x1 = Math.round(82 + hw);
    for (let x = x0; x <= x1; x++) {
      const idx = y * N + x;
      occ[idx] = 1;
      const ny = neckCurveY(x);
      if (y >= ny) {
        // Scalloped ivory lace trim along top edge of bodice
        const scall = 3.2 + 1.9 * Math.abs(Math.sin((x - 82) * 0.29));
        if (y < ny + scall + 1.4) {
          const distTop = y - ny;
          const eyelet = ((x & 3) === 1 && Math.abs(distTop - 2.3) < 0.9);
          if (eyelet) {
            base[idx] = skin[3];
            mat[idx] = 4;
          } else {
            const dx = (x - 82) / 60;
            const lLum = 0.72 - 0.18 * dx - 0.18 * (distTop / 5) + (noise(x * 0.4, y * 0.4) - 0.5) * 0.12;
            base[idx] = pick(lace, lLum, x, y, 0.35);
            mat[idx] = 4;
          }
        } else {
          // Deep velvet-indigo bodice with subtle vertical boning seams & silk folds
          const dx = x - 82;
          const hwNow = Math.max(20, hw);
          const nx = dx / hwNow;
          const bone1 = Math.exp(-Math.pow((Math.abs(dx) - 24) / 2.2, 2));
          const bone2 = Math.exp(-Math.pow((Math.abs(dx) - 44) / 2.6, 2));
          const weave = (noise(x * 0.5, y * 0.5) - 0.5) * 0.04;
          let lum = 0.56 - 0.28 * nx * nx - 0.16 * nx - (y - 108) * 0.009 + weave;
          // Bust top rounded sheen
          const dyTop = y - (ny + 5);
          lum += 0.22 * Math.exp(-Math.pow((dyTop - 8) / 9, 2)) * (1 - 0.5 * nx * nx);
          lum += 0.10 * bone1 - 0.12 * Math.exp(-Math.pow((Math.abs(dx) - 27) / 2, 2));
          lum -= 0.09 * bone2;
          // Decorative curved stitching seam
          if (Math.abs(dyTop - 16 - 4 * nx * nx) < 0.85) lum += 0.16;
          // Slight AO shadow right under lace edge
          if (dyTop < 3.5) lum -= 0.28 * (1 - dyTop / 3.5);
          // Tiny curved diagonal shoulder straps hint at outer edge
          if (Math.abs(dx) > 51 && y < 126) lum += 0.08;
          // Soft bottom vignette
          if (y > 134) lum -= 0.26 * smooth(134, 147, y);
          base[idx] = pick(dress, lum, x, y, 0.5);
          mat[idx] = 3;
        }
      } else {
        // Static base skin pre-fill
        mat[idx] = 1;
        base[idx] = renderSkin(x, y, 0, 0);
      }
    }
  }

  // Add subtle ruffled shoulder trim arcs left/right above neckline
  for (let y = 96; y < 118; y++) {
    for (let x = 18; x <= 146; x++) {
      const idx = y * N + x;
      if (!occ[idx]) continue;
      const ny = neckCurveY(x);
      if (Math.abs(y - ny - 1.5) < 1.1 && Math.abs(x - 82) % 8 < 2 && mat[idx] === 4) {
        base[idx] = lace[4];
      }
    }
  }

  // Apply selective 1-2px outer outline onto static base & build skin/ribbon overlay mask
  const outBuf = new Uint32Array(N * N);
  for (let y = 14; y < N - 12; y++) {
    for (let x = 14; x < N - 14; x++) {
      const i = y * N + x;
      if (occ[i]) { outBuf[i] = base[i]; continue; }
      const near = occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N];
      if (!near) continue;
      if (y > 102) outBuf[i] = outDress;
      else if (y > 76 || x > 100) outBuf[i] = outSkinD;
      else outBuf[i] = outSkinL;
    }
  }
  // Firm 2px shadow outline on bottom edge
  for (let y = 132; y < N - 11; y++) {
    for (let x = 22; x < N - 22; x++) {
      const i = y * N + x;
      if (!outBuf[i] && occ[i - N] && !occ[i + N]) outBuf[i] = outDress;
    }
  }

  // Ribbon static layer (drawn over neck, lightly outlined)
  const ribMask = new Uint8Array(N * N);
  const ribPix = new Uint32Array(N * N);
  for (let y = 46; y <= 82; y++) {
    for (let x = 48; x <= 116; x++) {
      const pid = bowSdf(x, y);
      if (!pid) continue;
      const i = y * N + x;
      ribMask[i] = pid;
      ribPix[i] = renderRibbon(x, y, pid);
    }
  }
  // Carve V-notch ends on ribbon tails
  for (let y = 74; y <= 80; y++) {
    for (let x = 48; x <= 116; x++) {
      const dx = x - 82;
      if ((Math.abs(dx + 17.5) < (y - 74) * 0.65 || Math.abs(dx - 17.5) < (y - 74) * 0.65) && y > 74) {
        ribMask[y * N + x] = 0;
        ribPix[y * N + x] = 0;
      }
    }
  }
  const ribOut = new Uint32Array(N * N);
  for (let y = 45; y <= 83; y++) {
    for (let x = 47; x <= 117; x++) {
      const i = y * N + x;
      if (ribMask[i]) { ribOut[i] = ribPix[i]; continue; }
      if (ribMask[i - 1] || ribMask[i + 1] || ribMask[i - N] || ribMask[i + N]) ribOut[i] = outRib;
    }
  }
  // Bake static ribbon onto outBuf for non-moving parts
  // Dynamic frame updates collarbone region, breathing lift, pendant sway & traveling light glints!

  function drawPendant(cx, cy, buf) {
    const px = Math.round(cx), py = Math.round(cy);
    // Tiny chain/jump ring
    for (let y = py - 5; y <= py - 3; y++) {
      buf[y * N + px] = gold[4];
      buf[y * N + px - 1] = gold[2];
    }
    // Teardrop pearl-gold charm with crisp outline
    for (let dy = -3; dy <= 5; dy++) {
      const hw = dy < 0 ? 1.5 + (dy + 3) * 0.7 : 3.6 * Math.sqrt(Math.max(0, 1 - Math.pow(dy / 5.4, 2)));
      for (let dx = -Math.ceil(hw) - 1; dx <= Math.ceil(hw) + 1; dx++) {
        const d = Math.abs(dx) - hw;
        const idx = (py + dy) * N + (px + dx);
        if (d <= 0) {
          const lum = 0.68 - dx * 0.14 - dy * 0.09 + (dx < 0 && dy < 1 ? 0.22 : 0);
          buf[idx] = pick(gold, lum, px + dx, py + dy, 0.3);
        } else if (d < 1.05 && dy > -3) {
          buf[idx] = outRib;
        }
      }
    }
  }

  function sparkle(cx, cy, r, col, buf) {
    const x0 = Math.round(cx), y0 = Math.round(cy), ri = Math.round(r);
    if (ri <= 0) return;
    for (let i = -ri; i <= ri; i++) {
      const ix = x0 + i, iy = y0 + i;
      if (ix > 2 && ix < N - 2) buf[y0 * N + ix] = col;
      if (iy > 2 && iy < N - 2) buf[iy * N + x0] = col;
    }
    if (ri >= 3) {
      buf[(y0 - 1) * N + x0 - 1] = col;
      buf[(y0 - 1) * N + x0 + 1] = col;
      buf[(y0 + 1) * N + x0 - 1] = col;
      buf[(y0 + 1) * N + x0 + 1] = col;
    }
  }

  // Chin underside curved rim baked softly on top edge
  for (let x = 55; x <= 109; x++) {
    const dx = Math.abs(x - 82);
    const cy = 18 + Math.round(dx * dx * 0.018);
    for (let y = 16; y < cy; y++) {
      outBuf[y * N + x] = 0;
      occ[y * N + x] = 0;
    }
    if (occ[cy * N + x]) outBuf[cy * N + x] = outSkinL;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const breathe = Math.sin(ph) * 1.45;
    const glowAmt = 0.5 + 0.5 * Math.sin(ph - 0.5);
    const sway = Math.sin(ph * 1.0 + 0.7) * 1.4;

    screen.set(outBuf);

    // Re-shade collarbone & upper chest band cleanly for silky breathing light
    for (let y = 70; y <= 108; y++) {
      const row = y * N;
      for (let x = 22; x <= 142; x++) {
        const i = row + x;
        if (mat[i] === 1) {
          screen[i] = renderSkin(x, y, breathe, glowAmt);
        }
      }
    }

    // Subtle traveling highlight along left & right collarbones
    const travel = 0.5 + 0.5 * Math.sin(ph);
    const gxL = 82 - (6 + travel * 31);
    const gxR = 82 + (6 + travel * 31);
    for (const gx of [gxL, gxR]) {
      const sp = clamp((Math.abs(gx - 82) - 6) / 41, 0, 1);
      const gy = 86.5 - 8.2 * Math.sin(sp * Math.PI * 0.85) + 4.0 * sp * sp - breathe * 0.75;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const xi = Math.round(gx + dx), yi = Math.round(gy + dy);
          if (xi < 24 || xi > 140 || yi < 70 || yi > 106) continue;
          const idx = yi * N + xi;
          if (mat[idx] !== 1) continue;
          const d = Math.hypot(dx / 3, dy / 2);
          if (d < 0.75 && glowAmt > 0.25) screen[idx] = skin[8];
          else if (d < 1.1 && glowAmt > 0.35 && bayer(xi, yi) > 0.45) screen[idx] = skin[7];
        }
      }
    }

    // Draw ribbon bow & softly swaying gold pendant
    for (let y = 45; y <= 83; y++) {
      const shiftY = y > 62 ? Math.round(breathe * 0.35) : 0;
      const dstY = y - shiftY;
      for (let x = 47; x <= 117; x++) {
        const c = ribOut[y * N + x];
        if (c) screen[dstY * N + x] = c;
      }
    }
    drawPendant(82 + sway, 68.5 - breathe * 0.35, screen);

    // Subtle soft light mote glints floating smoothly over the suprasternal hollow
    const r1 = glowAmt > 0.55 ? (glowAmt > 0.82 ? 3 : 2) : 1;
    sparkle(82, 82.8 - breathe * 0.75, r1, skin[8], screen);
    const s2 = 0.5 + 0.5 * Math.sin(ph + 2.1);
    if (s2 > 0.6) sparkle(63, 83.5 - breathe * 0.75, s2 > 0.84 ? 2 : 1, gold[5], screen);
    const s3 = 0.5 + 0.5 * Math.sin(ph + 4.0);
    if (s3 > 0.6) sparkle(104, 82.5 - breathe * 0.75, s3 > 0.84 ? 2 : 1, skin[8], screen);

    // Subtle bodice sheen breath ripple
    const bodiceLift = Math.round(breathe * 0.4);
    if (bodiceLift !== 0) {
      for (let x = 36; x <= 128; x++) {
        const y = 114 - bodiceLift;
        if (mat[y * N + x] === 3 && (x & 3) === 0 && glowAmt > 0.65) screen[y * N + x] = dress[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return collarbone_ribbon_neck_hi;
},
function(){
const golden_turmeric_latte_hi = (() => {
  // 黄金色のターメリックラテ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.5) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const glaze = R("#5e473c", "#7c6150", "#9d7f6a", "#bd9f86", "#d8be9f", "#e8d4b7", "#f3e5cd", "#fbf2e1", "#fffcf2");
  const clay = R("#3e211b", "#5c3324", "#7b482e", "#9b603b", "#b97b4d", "#d39765");
  const wood = R("#331b19", "#4f2c20", "#6f4028", "#905832", "#b27441", "#cf9155", "#e5b070");
  const latte = R("#7c2f0d", "#a64a10", "#c96b14", "#e58c1b", "#f4ae27", "#ffca42", "#ffe06d", "#fff0a6", "#fffbe0");
  const foam = R("#cfa166", "#e4bf87", "#f2d8aa", "#faebc9", "#fff7e4", "#fffdf5");
  const spice = R("#4d1d0c", "#6e2a10", "#8e3b14");
  const steamR = R("#b8c0d4", "#d6dce9", "#eceff6", "#fbfcfe");
  const outD = hex("#2e1819"), outM = hex("#593226"), outL = hex("#8a654a"), outSteam = hex("#8e99b3");

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);

  const cx = 74, topY = 66, botY = 136;

  // Mug outer body radius profile (slightly plump artisanal ceramic silhouette)
  function mugHalfW(y) {
    if (y < topY || y > botY) return -1;
    const t = (y - topY) / (botY - topY);
    return 39 + 3.8 * Math.sin(t * Math.PI * 0.92) - 4.8 * Math.pow(t, 2.3);
  }

  // 1) Wooden saucer / coaster beneath mug
  for (let y = 122; y <= 149; y++) {
    for (let x = 22; x <= 126; x++) {
      const dx = (x - 74) / 48, dy = (y - 137) / 10.5;
      const d = Math.hypot(dx, dy);
      if (d <= 1.0) {
        const idx = y * N + x;
        occ[idx] = 1;
        const grain = (noise(x * 0.08, y * 0.45) - 0.5) * 0.16;
        let lum = 0.58 - dx * 0.22 - Math.max(0, dy) * 0.35 + grain;
        // Front beveled lip rim of coaster
        if (dy > 0.68) lum -= 0.25;
        // Soft ambient shadow cast by mug base
        const sd = Math.hypot((x - 75) / 36, (y - 134) / 8.5);
        if (sd < 1.05) lum -= 0.42 * (1 - sd / 1.05);
        base[idx] = pick(wood, lum, x, y, 0.55);
      }
    }
  }

  // 2) Ceramic handle on right side (solid sculptural torus arc)
  for (let y = 76; y <= 126; y++) {
    for (let x = 104; x <= 143; x++) {
      const hx = (x - 110) / 28, hy = (y - 101) / 21.5;
      const d = Math.hypot(hx * 0.94, hy);
      // Tapered hand-pulled handle thickness
      const thick = 0.28 + 0.05 * Math.cos(Math.atan2(hy, hx));
      if (d >= 0.66 - thick * 0.55 && d <= 0.96 + thick * 0.45 && x >= 108) {
        const idx = y * N + x;
        occ[idx] = 1;
        const tubeU = (d - 0.81) / (thick * 0.5);
        const angle = Math.atan2(hy, hx);
        let lum = 0.66 - 0.32 * tubeU * tubeU - 0.22 * Math.sin(angle) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.06;
        if (hy < -0.55 && tubeU < 0.45) lum += 0.18;
        if (hy > 0.45) lum -= 0.18;
        if (hash2(x, y) > 0.96) lum -= 0.35; // stoneware speckle
        base[idx] = pick(glaze, lum, x, y, 0.5);
      }
    }
  }

  // 3) Main stoneware ceramic mug body
  for (let y = topY - 13; y <= botY; y++) {
    const hw = mugHalfW(Math.max(topY, Math.min(botY, y)));
    const rimBack = y < topY + 13;
    const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
    for (let x = x0; x <= x1; x++) {
      const rimDist = Math.hypot((x - cx) / 39, (y - topY) / 13);
      if (y < topY && rimDist > 1.0) continue;
      if (y >= topY && y <= botY) {
        const curveBot = botY - Math.round(4.5 * (1 - Math.pow((x - cx) / hw, 2)));
        const actualBot = botY + Math.round(5.0 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / Math.max(1, hw), 2))));
        if (y > actualBot) continue;
        void curveBot;
      }
      const idx = y * N + x;
      const nx = (x - cx) / Math.max(1, hw);
      const t = clamp((y - topY) / (botY - topY), 0, 1);
      // Slight rounded front lip curve where milk surface meets wall
      const lipY = topY + 12.5 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.99));
      const backY = topY - 11.5 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.99));

      if (y <= lipY && y >= backY && rimDist <= 1.0) {
        // Inside upper rim edge + golden turmeric latte surface!
        occ[idx] = 1;
        const innerR = Math.hypot((x - cx) / 35.0, (y - topY) / 10.6);
        if (innerR > 0.91) {
          // Cream ceramic lip thickness
          const lipLum = 0.78 - 0.16 * nx + (y < topY ? 0.10 : -0.06);
          base[idx] = pick(glaze, lipLum, x, y, 0.45);
        } else {
          // Golden turmeric spiced milk surface (re-animated lightly per frame)
          const mx = (x - cx) / 32, my = (y - (topY + 1)) / 9.2;
          const swirl = Math.sin(Math.hypot(mx, my) * 7.5 - Math.atan2(my, mx) * 1.5);
          const n = noise(x * 0.22, y * 0.35);
          let lum = 0.68 + 0.14 * swirl * (1 - innerR * 0.5) + (n - 0.5) * 0.18 - innerR * 0.26;
          if (innerR < 0.36 && n > 0.42) base[idx] = pick(foam, 0.65 + n * 0.3, x, y, 0.4);
          else if (swirl > 0.55 && innerR < 0.80) base[idx] = pick(foam, 0.45 + 0.4 * n, x, y, 0.45);
          else base[idx] = pick(latte, lum, x, y, 0.5);
        }
        continue;
      }

      if (y < topY) continue;
      occ[idx] = 1;
      // Front exterior body
      const ridge = Math.sin(y * 0.62) * 0.032; // wheel-thrown ceramic rings
      const n = noise(x * 0.18, y * 0.18);
      const spec = hash2(x, y);
      const dipY = 117 + 2.8 * (1 - nx * nx) + (noise(x * 0.25, 4) - 0.5) * 1.8;

      if (y >= dipY) {
        // Unglazed terracotta stoneware base band
        let lum = 0.62 - 0.34 * nx * nx - 0.18 * nx - (y - dipY) * 0.015 + (n - 0.5) * 0.16;
        if (Math.abs(y - dipY) < 1.8) lum -= 0.18; // glaze drip line AO
        if (spec > 0.90) lum -= 0.20;
        base[idx] = pick(clay, lum, x, y, 0.55);
      } else {
        // Glossy speckled cream glaze
        let lum = 0.66 - 0.30 * nx * nx - 0.20 * nx + ridge + (n - 0.5) * 0.07;
        // Bright curved vertical specular reflection band on left side
        const hi = Math.exp(-Math.pow((nx + 0.46) / 0.18, 2)) * (1 - t * 0.35);
        lum += 0.26 * hi;
        // Warm bounce highlight near bottom right rim
        if (nx > 0.65) lum -= 0.12;
        if (y - lipY < 3.5) lum += 0.10;
        // Decorative embossed golden turmeric sun medallion on front of mug!
        const sdx = x - (cx + 1), sdy = y - 101;
        const sd = Math.hypot(sdx, sdy);
        if (sd < 9.5) {
          const sunLum = 0.64 - sdx * 0.03 - sdy * 0.03 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1;
          base[idx] = pick(latte, sunLum, x, y, 0.45);
          continue;
        } else if (sd < 10.8 && sd >= 9.5) {
          lum -= 0.22; // pressed glaze rim AO
        }
        // Subtle dotted geometric folk pattern band
        if (Math.abs(y - 84) < 1.3 && ((x + 3) % 9) < 2) lum -= 0.22;
        if (Math.abs(y - 101) < 1.2 && Math.abs(sdx) > 13 && ((x) % 8) < 2) lum -= 0.18;
        // Natural mineral glaze speckles
        if (spec > 0.968 && lum < 0.88) lum -= 0.42;
        else if (spec > 0.94 && lum > 0.3) lum -= 0.18;
        // Slight soft shadow under lip overhang
        if (t > 0.06 && t < 0.14 && Math.abs(nx) < 0.95) lum -= 0.04;
        // Handle side AO shadow
        if (nx > 0.78 && y > 80 && y < 120) lum -= 0.22 * (nx - 0.78) / 0.22;
        base[idx] = pick(glaze, lum, x, y, 0.5);
      }
    }
  }

  // Selective hue-shifted outlines around mug & coaster
  const staticBuf = new Uint32Array(N * N);
  for (let y = 40; y < N - 6; y++) {
    for (let x = 14; x < N - 14; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = y > 122 ? outD : y < 60 ? outL : outM;
      }
    }
  }
  for (let y = 138; y < N - 5; y++) {
    for (let x = 22; x < N - 22; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  // Pre-seed cinnamon/cardamom spice specks inside the latte oval
  const specks = [];
  for (let k = 0; k < 28; k++) {
    const a = k * 2.39996;
    const r = 0.12 + 0.72 * Math.sqrt(k / 28);
    specks.push({ a, r, s: k % 3 === 0 ? 1 : 0 });
  }

  function drawSteamWisp(baseX, phase, height, amp, buf) {
    // Soft billowing pixel-art steam curl with cool outline hints, strictly y >= 10
    const pts = [];
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const life = (u + phase) % 1;
      const y = 62 - life * height;
      const x = baseX + Math.sin(life * Math.PI * 2.5 + baseX * 0.1) * amp * (0.4 + 0.6 * life);
      const rad = Math.sin(life * Math.PI) * (3.6 - 1.1 * life);
      if (rad > 0.7 && y > 12) pts.push([x, y, rad, life]);
    }
    for (const [x, y, r, life] of pts) {
      const xi0 = Math.round(x - r), xi1 = Math.round(x + r);
      const yi0 = Math.round(y - r), yi1 = Math.round(y + r);
      for (let yi = yi0; yi <= yi1; yi++) {
        if (yi < 10 || yi > 64) continue;
        for (let xi = xi0; xi <= xi1; xi++) {
          const d = Math.hypot(xi - x, yi - y) / r;
          if (d <= 0.92) {
            const l = 0.78 - d * 0.25 - (xi - x) * 0.08 - (yi - y) * 0.08 - life * 0.25;
            if (life > 0.80 && bayer(xi, yi) > (1 - life) * 5) continue;
            buf[yi * N + xi] = pick(steamR, l, xi, yi, 0.35);
          } else if (d < 1.16 && life < 0.78 && !buf[yi * N + xi]) {
            if (bayer(xi, yi) > 0.35) buf[yi * N + xi] = outSteam;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    screen.set(staticBuf);

    // Subtle shimmering golden latte surface + gently swirling cinnamon specks
    const shift = t / 48;
    for (let y = topY - 10; y <= topY + 11; y++) {
      for (let x = cx - 35; x <= cx + 35; x++) {
        const innerR = Math.hypot((x - cx) / 34.0, (y - topY) / 10.2);
        if (innerR > 0.88) continue;
        const mx = (x - cx) / 32, my = (y - (topY + 1)) / 9.2;
        const ang = Math.atan2(my, mx) + Math.sin(ph) * 0.18;
        const swirl = Math.sin(Math.hypot(mx, my) * 7.8 - ang * 1.5);
        const n = noise(x * 0.21 + Math.sin(ph) * 0.25, y * 0.34 + Math.cos(ph) * 0.2);
        const idx = y * N + x;
        if (innerR < 0.32 && n > 0.38) {
          screen[idx] = pick(foam, 0.68 + n * 0.28, x, y, 0.35);
        } else if (swirl > 0.56 && innerR < 0.78) {
          screen[idx] = pick(foam, 0.48 + 0.38 * n, x, y, 0.4);
        } else {
          const lum = 0.68 + 0.14 * swirl * (1 - innerR * 0.5) + (n - 0.5) * 0.16 - innerR * 0.24;
          screen[idx] = pick(latte, lum, x, y, 0.45);
        }
      }
    }

    // Floating cinnamon spice particles gently drifting
    for (const sp of specks) {
      const a = sp.a + Math.sin(ph + sp.r * 3.1) * 0.14;
      const sx = Math.round(cx + Math.cos(a) * sp.r * 28);
      const sy = Math.round(topY + Math.sin(a) * sp.r * 8.2);
      const idx = sy * N + sx;
      if (idx > 0 && idx < N * N) {
        screen[idx] = sp.s ? spice[0] : spice[2];
        if (sp.s && sx + 1 < cx + 31) screen[idx + 1] = spice[1];
      }
    }

    // Three curling rising steam wisps
    drawSteamWisp(56, shift, 44, 5.5, screen);
    drawSteamWisp(74, (shift + 0.34) % 1, 50, 6.2, screen);
    drawSteamWisp(91, (shift + 0.67) % 1, 41, 5.0, screen);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_turmeric_latte_hi;
},
function(){
const stained_glass_tiffany_lamp_hi = (() => {
  // 花柄ステンドの卓上ランプ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const brass = R("#2d1b18", "#4d2f1d", "#704823", "#96662c", "#be8c3a", "#e1b454", "#f4d67c", "#fff1b8");
  const glassG = R("#16392c", "#1f5a3f", "#2f7e4d", "#4ca55d", "#7bc96c", "#b4e684", "#dff7a8");
  const glassR = R("#571422", "#881d2c", "#bb2d38", "#e24a4c", "#f67267", "#ffa28f", "#ffd4c2");
  const glassA = R("#6e3610", "#a45714", "#d67e1b", "#f3a929", "#ffcf4a", "#ffe87d", "#fff8c4");
  const glassC = R("#484020", "#766931", "#ab9646", "#d8c362", "#f4e58a", "#fff7c2");
  const lead = hex("#261820"), leadHi = hex("#45323d");
  const outD = hex("#201219"), outM = hex("#3d221c");

  const occ = new Uint8Array(N * N);
  const typeMap = new Uint8Array(N * N); // 1 brass, 2 shade-amber, 3 shade-green, 4 shade-red, 5 shade-cream, 6 lead, 7 inner-glow
  const lumMap = new Float32Array(N * N);

  const cx = 82;

  // Dome geometry: finial y=14..24, shade y=24..88, pedestal y=88..150
  function shadeHW(y) {
    if (y < 24 || y > 88) return -1;
    const t = (y - 24) / 64;
    // Classic graceful rounded Tiffany dome flaring outward at skirt
    return 11 + 51 * Math.pow(Math.sin(t * Math.PI * 0.52), 0.72);
  }

  function stemHW(y) {
    if (y < 88 || y > 150) return -1;
    if (y < 104) return 6.2 + 1.8 * Math.sin((y - 88) / 16 * Math.PI);
    if (y < 114) return 9.2 + 2.4 * Math.sin((y - 104) / 10 * Math.PI); // turned brass knop
    if (y < 128) return 7.4 + 2.2 * Math.sin((y - 114) / 14 * Math.PI);
    if (y < 138) {
      const t = (y - 128) / 10;
      return 8.5 + 14.5 * smooth(0, 1, t);
    }
    const t = (y - 138) / 12;
    return 23 + 17.5 * smooth(0, 1, t * 0.85);
  }

  // 1) Finial crown on top
  for (let y = 14; y <= 26; y++) {
    const t = (y - 14) / 12;
    const hw = y < 19 ? 2.5 + 2.5 * Math.sin((y - 14) / 5 * Math.PI) : 5.5 + 5.5 * smooth(0.4, 1, t);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const idx = y * N + x;
      occ[idx] = 1;
      typeMap[idx] = 1;
      const nx = (x - cx) / Math.max(1, hw);
      lumMap[idx] = 0.72 - 0.34 * nx * nx - 0.16 * nx;
    }
  }

  // 2) Inner glowing shade bowl visible beneath front skirt arch
  for (let y = 78; y <= 98; y++) {
    const hw = 55;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / hw;
      const archY = 82 + 13.5 * Math.sqrt(Math.max(0, 1 - nx * nx));
      const rimY = 88 - 8.5 * Math.cos(nx * Math.PI * 0.5);
      if (y >= rimY && y <= archY && Math.hypot(nx, (y - 84) / 13) <= 1.0) {
        const idx = y * N + x;
        occ[idx] = 1;
        typeMap[idx] = 7;
        const distBulb = Math.hypot((x - cx) / 28, (y - 86) / 12);
        lumMap[idx] = clamp(0.95 - distBulb * 0.42 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08, 0.25, 0.98);
      }
    }
  }

  // 3) Sculpted brass pedestal stem & stepped round base
  for (let y = 88; y <= 150; y++) {
    const hw = stemHW(y);
    if (hw < 0) continue;
    const roundBot = y > 142 ? Math.round(4 * Math.sin(((y - 142) / 8) * Math.PI * 0.5)) : 0;
    const effHW = y > 148 ? hw * 0.94 : hw;
    for (let x = Math.round(cx - effHW); x <= Math.round(cx + effHW); x++) {
      const nx = (x - cx) / Math.max(1, effHW);
      // Curved bottom base ellipse
      if (y > 145 && Math.hypot(nx, (y - 145) / 5.2) > 1.0) continue;
      const idx = y * N + x;
      occ[idx] = 1;
      typeMap[idx] = 1;
      const flute = Math.sin(nx * Math.PI * 6) * 0.09; // sculpted vertical relief fluting
      const spec = Math.exp(-Math.pow((nx + 0.36) / 0.24, 2));
      const shadeTopAO = y < 95 ? -0.30 * (1 - (y - 88) / 7) : 0;
      const tier = (y === 104 || y === 114 || y === 128 || y === 138 || y === 144) ? -0.18 : 0;
      const tierHi = (y === 105 || y === 115 || y === 129 || y === 139) ? 0.16 : 0;
      lumMap[idx] = clamp(0.46 + 0.32 * spec + flute - 0.22 * nx * nx - 0.10 * nx + shadeTopAO + tier + tierHi + (noise(x * 0.35, y * 0.35) - 0.5) * 0.06 - roundBot * 0.02, 0.08, 0.98);
    }
  }

  // 4) Iconic Stained-Glass Dome Shade (leaded mosaic panes with lush green leaves & ruby floral band!)
  for (let y = 24; y <= 90; y++) {
    const hw = shadeHW(Math.min(88, y));
    if (hw < 0) continue;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      const skirtWave = 85.5 + 3.2 * Math.sin((nx * 5.0 + 0.5) * Math.PI) * 0.35 - 5.5 * (1 - Math.sqrt(Math.max(0, 1 - nx * nx)));
      const frontRim = 88 - 8.5 * Math.cos(nx * Math.PI * 0.5) + 1.8 * Math.abs(Math.sin(nx * 14));
      if (y > frontRim + 3.5 && y > skirtWave) continue;
      // Compute spherical latitude v (0 top..1 bottom) & longitude u (-1..1 curved panels)
      const v = clamp((y - 24) / (frontRim - 24), 0, 1);
      if (v > 1.0 && y > frontRim) continue;
      const phi = Math.asin(clamp(nx * 0.985, -1, 1)); // radians
      const u = phi / (Math.PI * 0.5); // -1..1 curved ribs
      const idx = y * N + x;
      occ[idx] = 1;

      // Mosaic leaded geometry: bold 6-panel floral dome so ruby roses read cleanly!
      const nRibs = 6;
      const ribF = (u * 0.5 + 0.5) * nRibs;
      const dRib = Math.min(ribF - Math.floor(ribF), 1 - (ribF - Math.floor(ribF)));
      const onVertLead = dRib < (v < 0.25 ? 0.055 : 0.042);
      const onRing =
        Math.abs(v - 0.16) < 0.022 ||
        Math.abs(v - 0.31) < 0.022 ||
        Math.abs(v - 0.74) < 0.024 ||
        Math.abs(v - 0.87) < 0.022;
      // Floral band: bold large ruby roses centered in v=[0.32..0.73]
      const cell = Math.floor(ribF);
      const fu = (ribF - cell - 0.5) * 2; // -1..1 inside panel
      const fv = (v - 0.525) / 0.195; // -1..1
      const fRad = Math.hypot(fu * 1.04, fv * 0.96);
      const fAng = Math.atan2(fv, fu);
      const petalR = 0.76 + 0.18 * Math.cos(fAng * 5);
      const inFlowerBand = v > 0.31 && v < 0.74;
      const onPetalLead = inFlowerBand && (Math.abs(fRad - petalR) < 0.072 || Math.abs(fRad - 0.25) < 0.068 || (fRad > 0.25 && fRad < petalR && Math.abs(Math.sin(fAng * 2.5)) < 0.085));

      // Cathedral glass marbled texture (gentle so flower panels glow cleanly)
      const marb = noise(u * 6.5 + cell * 2.1, v * 6.5 - cell * 1.3) * 0.18 + noise(x * 0.22, y * 0.22) * 0.07;
      // Center bulb glow intensity stronger near middle belly & center front
      const bulbCore = Math.exp(-Math.pow(u * 0.85, 2) - Math.pow((v - 0.58) / 0.48, 2));

      if (onVertLead || onRing || onPetalLead || v > 0.96) {
        typeMap[idx] = 6;
        lumMap[idx] = (y < 60 && nx < 0.1) ? 0.8 : 0.2;
      } else if (v < 0.16) {
        // Crown bronze-amber collar
        typeMap[idx] = 2;
        lumMap[idx] = 0.48 + 0.38 * bulbCore + marb * 0.5 - 0.14 * nx;
      } else if (v < 0.31) {
        // Upper emerald/lime leaf mosaic alternating with pale amber
        const leaf = ((cell + (fu > 0 ? 1 : 0)) & 1) === 0;
        typeMap[idx] = leaf ? 3 : 2;
        lumMap[idx] = 0.46 + 0.44 * bulbCore + marb * 0.6 - 0.12 * nx;
      } else if (inFlowerBand) {
        if (fRad < 0.24) {
          // Sunny amber flower heart
          typeMap[idx] = 2;
          lumMap[idx] = 0.80 + 0.20 * bulbCore + marb * 0.25;
        } else if (fRad < petalR) {
          // Bold luminous ruby-crimson rose petals
          typeMap[idx] = 4;
          lumMap[idx] = 0.50 + 0.46 * (1 - fRad * 0.42) * (0.68 + 0.32 * bulbCore) + marb * 0.4;
        } else {
          // Deep emerald glass foliage framing the roses
          typeMap[idx] = 3;
          lumMap[idx] = 0.38 + 0.44 * bulbCore + marb * 0.65 - Math.abs(nx) * 0.12;
        }
      } else if (v < 0.87) {
        // Warm golden diamond border band
        typeMap[idx] = (cell & 1) ? 5 : 2;
        lumMap[idx] = 0.62 + 0.32 * bulbCore + marb * 0.4 - 0.08 * nx;
      } else {
        // Scalloped jade & ruby apron border
        typeMap[idx] = (Math.floor(ribF * 2) % 3 === 0) ? 4 : (Math.floor(ribF * 2) % 3 === 1 ? 3 : 2);
        lumMap[idx] = 0.48 + 0.36 * bulbCore + marb * 0.4;
      }
    }
  }

  // Selective hue-shifted outlines
  const maskOut = new Uint8Array(N * N);
  for (let y = 12; y < N - 10; y++) {
    for (let x = 16; x < N - 16; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        maskOut[i] = y > 96 ? 2 : 1;
      }
    }
  }
  for (let y = 144; y < N - 9; y++) {
    for (let x = 40; x < N - 40; x++) {
      const i = y * N + x;
      if (!occ[i] && occ[i - N] && !occ[i + N]) maskOut[i] = 2;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    // Gentle warm pulsing lamp radiance
    const pulse = 0.5 + 0.5 * Math.sin(ph) * 0.72 + 0.14 * Math.sin(ph * 2 + 0.8);
    const glow = -0.10 + 0.24 * pulse;
    const sway = Math.sin(ph + 0.4) * 1.4;

    screen.fill(0);
    for (let y = 12; y < N - 8; y++) {
      const row = y * N;
      for (let x = 16; x < N - 16; x++) {
        const i = row + x;
        const tm = typeMap[i];
        if (!tm) {
          if (maskOut[i]) screen[i] = maskOut[i] === 2 ? outD : outM;
          continue;
        }
        const l = lumMap[i];
        if (tm === 1) {
          // Brass reflects slightly more warm amber light on upward surfaces as bulb brightens
          const refl = y > 88 && y < 146 ? glow * 0.45 * (1 - Math.abs(x - cx) / 48) : 0;
          screen[i] = pick(brass, l + refl, x, y, 0.48);
        } else if (tm === 2) {
          screen[i] = pick(glassA, l + glow, x, y, 0.4);
        } else if (tm === 3) {
          screen[i] = pick(glassG, l + glow * 0.85, x, y, 0.4);
        } else if (tm === 4) {
          screen[i] = pick(glassR, l + glow * 0.9, x, y, 0.4);
        } else if (tm === 5) {
          screen[i] = pick(glassC, l + glow * 0.75, x, y, 0.4);
        } else if (tm === 6) {
          screen[i] = l > 0.5 ? leadHi : lead;
        } else {
          screen[i] = pick(glassA, l + glow * 0.8, x, y, 0.35);
        }
      }
    }

    // Swinging delicate brass pull-chain with warm teardrop bead on left under shade
    const pxBase = 55;
    for (let k = 0; k < 22; k++) {
      const u = k / 22;
      const cxP = Math.round(pxBase + sway * u);
      const cyP = 87 + k;
      if (cyP < 116) {
        const col = (k & 1) === 0 ? brass[5] : brass[3];
        screen[cyP * N + cxP] = col;
        if (cyP < 109 && !screen[cyP * N + cxP - 1]) screen[cyP * N + cxP - 1] = outD;
      }
    }
    const bx = Math.round(pxBase + sway), by = 110;
    for (let dy = -3; dy <= 4; dy++) {
      const hw = dy < 0 ? 1.5 : 2.6 * Math.sqrt(Math.max(0, 1 - Math.pow((dy - 0.5) / 3.8, 2)));
      for (let dx = -Math.ceil(hw) - 1; dx <= Math.ceil(hw) + 1; dx++) {
        const d = Math.abs(dx) - hw;
        const idx = (by + dy) * N + (bx + dx);
        if (d <= 0) screen[idx] = pick(brass, 0.72 - dx * 0.16 - dy * 0.08 + glow * 0.4, bx + dx, by + dy, 0.25);
        else if (d < 1.0 && !typeMap[idx]) screen[idx] = outD;
      }
    }

    // Tiny warm specular sparkles on brass finial & glowing ruby flowers during peak pulse
    if (pulse > 0.65) {
      const sc = glassA[6];
      screen[17 * N + 81] = sc; screen[16 * N + 81] = glassC[5];
      if (pulse > 0.80) {
        screen[57 * N + 74] = sc; screen[56 * N + 74] = sc; screen[57 * N + 75] = sc;
        screen[139 * N + 76] = brass[7]; screen[139 * N + 77] = brass[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_tiffany_lamp_hi;
},
function(){
const amber_beehive_orchard_hi = (() => {
  // 陽だまりのリンゴ果樹園風景　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.55) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const sky = R("#4f90dc", "#69aae8", "#8bc5f2", "#b3dcf8", "#d7eeff", "#f3f7ec", "#fff8d8");
  const sunR = R("#ffd658", "#ffea8c", "#fff8cb", "#fffdf2");
  const hillFar = R("#386b4a", "#4d8a55", "#6eab5c", "#95cc6b", "#b8e27c");
  const grass = R("#224638", "#2d643d", "#3d8542", "#58a647", "#7cc650", "#a6e060", "#d4f280");
  const pathR = R("#875c36", "#a87747", "#c9965c", "#e4b779", "#f4d299", "#fce6bc");
  const leaf = R("#1a3830", "#245238", "#34723d", "#4c9642", "#6db84b", "#96d759", "#c5ef77", "#e8fca0");
  const bark = R("#2f1c1b", "#4c2c20", "#6c4128", "#8e5934", "#b07645");
  const apple = R("#5e1320", "#8e1c28", "#c42e35", "#eb4d44", "#ff7c68", "#ffc2ac");
  const hive = R("#6b7485", "#959faf", "#c1c9d6", "#e0e5ed", "#f3f5f8", "#fffdf8");
  const wood = R("#472a20", "#6b4129", "#945e36", "#bc814a");
  const frameOut = hex("#26202a"), frameIn = hex("#594230"), frameHi = hex("#8e6942");

  const X0 = 16, X1 = 148, Y0 = 16, Y1 = 148, RAD = 20;
  function inVignette(x, y, margin = 0) {
    const lx = x - (X0 + margin), rx = (X1 - margin) - x;
    const ty = y - (Y0 + margin), by = (Y1 - margin) - y;
    if (lx < 0 || rx < 0 || ty < 0 || by < 0) return false;
    const cr = Math.max(0, RAD - margin);
    const dx = lx < cr ? cr - lx : (rx < cr ? cr - rx : 0);
    const dy = ty < cr ? cr - ty : (by < cr ? cr - by : 0);
    if (dx > 0 && dy > 0) return dx * dx + dy * dy <= cr * cr;
    return true;
  }

  const base = new Uint32Array(N * N);
  const insideMask = new Uint8Array(N * N);

  // Fill sky, clouds, far hills, meadow, dirt path
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!inVignette(x, y)) continue;
      const i = y * N + x;
      insideMask[i] = 1;
      const ny = (y - Y0) / (Y1 - Y0);
      const nx = (x - X0) / (X1 - X0);

      // Sun & warm glow upper-left
      const sd = Math.hypot(x - 37, y - 36);
      const skyT = clamp(ny * 1.45 - Math.max(0, 1 - sd / 56) * 0.48, 0, 1);
      if (sd < 10.5) {
        base[i] = pick(sunR, 1 - sd / 11, x, y, 0.35);
      } else {
        base[i] = pick(sky, skyT, x, y, 0.65);
        // Fluffy sunlit clouds
        const c1 = Math.min(Math.hypot((x - 95) / 24, (y - 38) / 8), Math.hypot((x - 114) / 17, (y - 40) / 7), Math.hypot((x - 80) / 12, (y - 41) / 6));
        if (c1 < 1.0 && y < 48) {
          const cl = clamp(0.95 - (y - 31) * 0.045 - c1 * 0.15, 0.4, 0.99);
          base[i] = pick(hive, cl, x, y, 0.4);
        }
        const c2 = Math.min(Math.hypot((x - 56) / 14, (y - 48) / 5.5), Math.hypot((x - 45) / 9, (y - 50) / 4.5));
        if (c2 < 1.0 && y < 56) {
          base[i] = pick(hive, clamp(0.92 - (y - 44) * 0.06, 0.5, 0.98), x, y, 0.4);
        }
      }

      // Far rolling hills
      const farY = 74 - 10 * Math.sin(nx * Math.PI * 1.3 + 0.4) + 4 * Math.sin(nx * Math.PI * 3.1);
      if (y >= farY) {
        const hl = 0.58 - (y - farY) * 0.015 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.16;
        base[i] = pick(hillFar, hl, x, y, 0.5);
      }

      // Foreground sunny meadow hill
      const midY = 85 - 7 * Math.cos((nx - 0.5) * Math.PI * 1.45) + 2.5 * Math.sin(nx * 10);
      if (y >= midY) {
        const gn = noise(x * 0.14, y * 0.22);
        const blade = hash2(x, Math.floor(y * 0.6)) * 0.10;
        let gl = 0.58 + 0.22 * (1 - (y - midY) / 62) + (gn - 0.5) * 0.25 + blade;
        // Soft sunlit band across left slope
        gl += 0.14 * Math.exp(-Math.pow((x - 58) / 38, 2) - Math.pow((y - 102) / 28, 2));
        // Subtle shade pools beneath trees
        for (const [tx, ty] of [[42, 92], [82, 88], [122, 96]]) {
          const td = Math.hypot((x - tx) / 21, (y - ty) / 7);
          if (td < 1.0) gl -= 0.34 * (1 - td);
        }
        base[i] = pick(grass, gl, x, y, 0.55);

        // Winding golden dirt path leading from foreground bottom center up to hill crest
        const pCenter = 82 + 12 * Math.sin((y - 84) * 0.075) - (y - 115) * 0.14;
        const pHalf = 6.5 + (y - 82) * 0.24;
        const pd = Math.abs(x - pCenter) / pHalf;
        if (pd < 1.0 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.18 && y >= 83) {
          let pl = 0.66 - 0.25 * pd * pd + (noise(x * 0.26, y * 0.28) - 0.5) * 0.22;
          if (pd > 0.78) pl -= 0.20;
          if (hash2(x, y) > 0.94) pl -= 0.18; // pebbles
          base[i] = pick(pathR, pl, x, y, 0.5);
        }
      }
    }
  }

  // Rustic split-rail fence across the background hill line
  for (let x = 22; x <= 142; x += 20) {
    const px = x, pyTop = 76;
    for (let dy = 0; dy < 15; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const i = (pyTop + dy) * N + (px + dx);
        if (insideMask[i]) base[i] = pick(wood, 0.62 - dx * 0.18 - dy * 0.02, px + dx, pyTop + dy, 0.3);
      }
    }
  }
  for (const ry of [79, 85]) {
    for (let x = 22; x <= 142; x++) {
      if (Math.abs(x - 82) < 9) continue; // opening for path
      const i = ry * N + x;
      if (insideMask[i]) base[i] = pick(wood, 0.68, x, ry, 0.25);
      if (insideMask[i + N]) base[i + N] = wood[1];
    }
  }

  // Three lush apple trees with gnarled bark trunks, clustered leafy crowns & glossy ruby apples
  function drawTree(tx, ty, scale, applePts) {
    // Trunk
    for (let y = ty - Math.round(24 * scale); y <= ty + 2; y++) {
      const t = (y - (ty - 24 * scale)) / (24 * scale);
      const hw = (3.4 + 2.4 * t * t) * scale;
      for (let x = Math.round(tx - hw); x <= Math.round(tx + hw); x++) {
        if (!inVignette(x, y, 2)) continue;
        const nx = (x - tx) / hw;
        const ridge = Math.sin(x * 1.1) * 0.08;
        base[y * N + x] = pick(bark, 0.56 - 0.32 * nx * nx - 0.18 * nx + ridge, x, y, 0.45);
      }
    }
    // Layered canopy puffs (multi-sphere painterly leaf clusters)
    const cy = ty - 31 * scale;
    const puffs = [
      [-14, 4, 13], [14, 3, 13], [-9, -8, 13], [10, -7, 12],
      [0, -14, 13], [-4, 1, 15], [6, 2, 14]
    ];
    for (let y = Math.round(cy - 30 * scale); y <= Math.round(cy + 20 * scale); y++) {
      for (let x = Math.round(tx - 30 * scale); x <= Math.round(tx + 30 * scale); x++) {
        if (!inVignette(x, y, 2)) continue;
        let bestD = 99, bestDx = 0, bestDy = 0;
        for (const [px, py, pr] of puffs) {
          const d = Math.hypot(x - (tx + px * scale), y - (cy + py * scale)) / (pr * scale);
          if (d < bestD) {
            bestD = d;
            bestDx = (x - (tx + px * scale)) / (pr * scale);
            bestDy = (y - (cy + py * scale)) / (pr * scale);
          }
        }
        const nEdge = noise(x * 0.25, y * 0.25) * 0.24;
        if (bestD < 1.02 - nEdge * 0.55) {
          const idx = y * N + x;
          const overallX = (x - tx) / (26 * scale);
          const overallY = (y - cy) / (22 * scale);
          const leafCluster = noise(x * 0.36, y * 0.36) * 0.34;
          let lum = 0.56 - overallY * 0.34 - overallX * 0.16 - bestDy * 0.22 - bestDx * 0.12 + leafCluster;
          if (bestD > 0.85) lum -= 0.16;
          if (bestD > 0.94 - nEdge * 0.5) base[idx] = leaf[0];
          else base[idx] = pick(leaf, lum, x, y, 0.55);
        }
      }
    }
    // Glossy red apples nestled in canopy
    for (const [ax, ay] of applePts) {
      const cxA = Math.round(tx + ax * scale), cyA = Math.round(cy + ay * scale);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          const idx = (cyA + dy) * N + (cxA + dx);
          if (!inVignette(cxA + dx, cyA + dy, 2)) continue;
          if (d <= 2.7) {
            const al = 0.65 - dx * 0.16 - dy * 0.18;
            base[idx] = pick(apple, al, cxA + dx, cyA + dy, 0.3);
          } else if (d < 3.4 && dy > 0) {
            base[idx] = leaf[0];
          }
        }
      }
      base[(cyA - 1) * N + (cxA - 1)] = apple[5];
    }
  }

  drawTree(42, 92, 0.96, [[-12, -4], [-4, -12], [5, -6], [-10, 8], [10, 5], [1, 4], [14, -3]]);
  drawTree(82, 86, 0.82, [[-11, -3], [-2, -13], [8, -7], [-5, 7], [9, 6], [1, 0]]);
  drawTree(122, 94, 0.98, [[-13, -2], [-4, -11], [6, -9], [14, -1], [-8, 8], [3, 6], [12, 7]]);

  // Two crisp white wooden tiered beehives on stands flanking the sunny path
  function drawHive(hx, hy) {
    // Contact shadow on meadow
    for (let dy = 0; dy <= 6; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const i = (hy + 22 + dy) * N + (hx + dx);
        if (Math.hypot(dx / 16, dy / 5) < 1 && insideMask[i]) base[i] = grass[0];
      }
    }
    // Wooden stand legs
    for (const lx of [-10, 8]) {
      for (let y = hy + 18; y <= hy + 25; y++) {
        for (let dx = 0; dx < 3; dx++) base[y * N + hx + lx + dx] = pick(wood, 0.45 + (dx === 0 ? 0.25 : 0), hx + lx + dx, y, 0.2);
      }
    }
    // Tiered white hive boxes (3 stacked supers)
    for (let tier = 0; tier < 3; tier++) {
      const yTop = hy + tier * 6, yBot = yTop + 6;
      for (let y = yTop; y < yBot; y++) {
        for (let x = hx - 12; x <= hx + 12; x++) {
          const isSide = x > hx + 5;
          let lum = isSide ? 0.34 : 0.78 - (y - yTop) * 0.04;
          if (y === yTop) lum += 0.08;
          if (y === yBot - 1) lum -= 0.24;
          if (x === hx - 12 || x === hx + 12 || y === yTop && tier === 0) base[y * N + x] = hive[0];
          else base[y * N + x] = pick(hive, lum, x, y, 0.3);
        }
      }
    }
    // Dark entrance slot & wooden landing board
    for (let x = hx - 8; x <= hx + 2; x++) {
      base[(hy + 17) * N + x] = hex("#261c22");
      base[(hy + 18) * N + x] = wood[2];
    }
    // Sloped overhanging roof
    for (let y = hy - 5; y <= hy; y++) {
      const hw = 14 + (y - (hy - 5)) * 0.25;
      for (let x = Math.round(hx - hw); x <= Math.round(hx + hw); x++) {
        const lum = x > hx + 6 ? 0.45 : 0.90 - (y - (hy - 5)) * 0.08;
        base[y * N + x] = (y === hy - 5 || y === hy || x === Math.round(hx - hw) || x === Math.round(hx + hw)) ? hive[0] : pick(hive, lum, x, y, 0.25);
      }
    }
  }
  drawHive(46, 108);
  drawHive(116, 111);

  // Foreground wildflower daisies & tufts of grass
  const flowers = [[31, 134], [38, 139], [62, 136], [102, 140], [129, 136], [136, 132], [58, 121], [104, 122]];
  for (const [fx, fy] of flowers) {
    base[fy * N + fx] = hex("#ffdb45");
    base[(fy - 1) * N + fx] = hex("#fffdf2");
    base[(fy + 1) * N + fx] = hex("#fffdf2");
    base[fy * N + fx - 1] = hex("#fffdf2");
    base[fy * N + fx + 1] = hex("#fffdf2");
  }

  // Soft beveled timber border around rounded square vignette
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!inVignette(x, y)) continue;
      const inner = inVignette(x, y, 3);
      if (inner) continue;
      const outer = inVignette(x, y, 1.5);
      base[y * N + x] = outer ? (y < 60 && x < 90 ? frameHi : frameIn) : frameOut;
    }
  }

  // Bees orbiting around hives & blossoms
  const bees = [
    { cx: 52, cy: 106, rx: 14, ry: 8, ph: 0.0, sp: 1 },
    { cx: 64, cy: 96, rx: 11, ry: 6, ph: 2.1, sp: -1 },
    { cx: 110, cy: 108, rx: 13, ry: 7, ph: 1.0, sp: 1 },
    { cx: 96, cy: 116, rx: 10, ry: 5, ph: 3.7, sp: 1 },
    { cx: 80, cy: 100, rx: 16, ry: 6, ph: 4.5, sp: -1 }
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    screen.set(base);

    // Subtle warm sunbeam shimmer drifting across orchard meadow & tree tops
    const beamShift = Math.sin(ph) * 9;
    for (let y = Y0 + 4; y < Y1 - 4; y++) {
      for (let x = X0 + 4; x < X1 - 4; x++) {
        if (!inVignette(x, y, 4)) continue;
        const proj = (x - 37) * 0.72 - (y - 36) * 0.68 - beamShift;
        const inRay = Math.abs(proj + 26) < 12 || Math.abs(proj - 18) < 9;
        if (inRay && y > 48 && y < 138 && bayer(x, y) > 0.62) {
          const i = y * N + x;
          const c = screen[i];
          const r = Math.min(255, (c & 255) + 18);
          const g = Math.min(255, ((c >> 8) & 255) + 16);
          const b = Math.min(255, ((c >> 16) & 255) + 6);
          screen[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
        }
      }
    }

    // Drifting golden dappled honeybee point lights & tiny striped silhouettes
    for (const bee of bees) {
      const a = ph * bee.sp + bee.ph;
      const bx = Math.round(bee.cx + Math.cos(a) * bee.rx);
      const by = Math.round(bee.cy + Math.sin(a * 2) * bee.ry * 0.55);
      if (!inVignette(bx, by, 5)) continue;
      // Soft glowing gold aura pixel cluster + crisp bee core
      const glow = Math.sin(ph * 3 + bee.ph) > 0;
      const gCol = hex("#fff5ad"), yCol = hex("#ffcb38"), kCol = hex("#2e1a18");
      screen[by * N + bx] = yCol;
      screen[by * N + bx + 1] = kCol;
      screen[(by - 1) * N + bx] = gCol;
      if (glow) {
        screen[(by + 1) * N + bx] = gCol;
        screen[by * N + bx - 1] = hex("#ffe885");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_beehive_orchard_hi;
},
function(){
const tabletop_shuffleboard_hi = (() => {
  // 卓上シャッフルボードの滑走　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.5) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const mah = R("#231118", "#3a1b1f", "#562823", "#743928", "#944d31", "#b5653d", "#d28352");
  const maple = R("#6e3c1b", "#8f5121", "#b36c28", "#d28c34", "#e8ab47", "#f5c864", "#fce08c", "#fff2be");
  const gut = R("#1a1019", "#281920", "#3a2526", "#4e342d");
  const redC = R("#5a1220", "#8e1c2b", "#c42e39", "#ea4e4f", "#ff7f72", "#ffc7bc");
  const bluC = R("#17234f", "#223b7c", "#2f5aad", "#4a80d8", "#74abf0", "#c2e0ff");
  const steel = R("#2b2d3c", "#4d5366", "#788096", "#a6aec0", "#d4dae6", "#f4f7fc");
  const brass = R("#6b441b", "#ab7228", "#e2ad42", "#fff0a6");
  const lineCol = hex("#4c2419"), outD = hex("#1e1018"), outM = hex("#42201b");

  // Diagonal isometric tabletop lane axes (lower-left u=-1 to upper-right u=+1)
  const cx = 82, cy = 83;
  const axX = 48, axY = -36; // lane length vector -> upper-right
  const bxX = 24, bxY = 19;  // lane width vector -> lower-right
  const det = axX * bxY - bxX * axY;
  const hz = 14;

  function toUV(x, y, z = 0) {
    const dx = x - cx, dy = y - (cy - z);
    return [(dx * bxY - bxX * dy) / det, (axX * dy - dx * axY) / det];
  }
  function fromUV(u, v, z = 0) {
    return [cx + u * axX + v * bxX, cy + u * axY + v * bxY - z];
  }

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);

  // Draw crisp thick wooden tabletop box with recessed gutters & raised maple playing plank
  for (let y = 18; y <= 148; y++) {
    for (let x = 16; x <= 148; x++) {
      // Raycast top faces first (z=10 rail top, z=6 lane surface, z=3 gutter), then sides
      let hit = false;
      const [uTop, vTop] = toUV(x, y, 10);
      if (Math.abs(uTop) <= 1.0 && Math.abs(vTop) <= 1.0) {
        const isRail = Math.abs(uTop) > 0.90 || Math.abs(vTop) > 0.78;
        if (isRail) {
          const i = y * N + x;
          occ[i] = 1; hit = true;
          const g = (noise(uTop * 12, vTop * 10) - 0.5) * 0.14;
          let lum = 0.66 - 0.18 * uTop - 0.16 * vTop + g;
          if (Math.abs(Math.abs(vTop) - 0.78) < 0.035 || Math.abs(Math.abs(uTop) - 0.90) < 0.025) lum += 0.14;
          // Brass corner bolts
          if ((Math.abs(Math.abs(uTop) - 0.95) < 0.028) && (Math.abs(Math.abs(vTop) - 0.89) < 0.055)) {
            base[i] = pick(brass, 0.72 - uTop * 0.15, x, y, 0.2);
          } else {
            base[i] = pick(mah, lum, x, y, 0.45);
          }
        }
      }
      if (!hit) {
        // Playing maple plank surface raised slightly (z=6.5) inside gutter frame
        const [uL, vL] = toUV(x, y, 6.5);
        if (Math.abs(uL) <= 0.86 && Math.abs(vL) <= 0.56) {
          const i = y * N + x;
          occ[i] = 1; hit = true;
          // Long glossy honey-maple butcher-block planks + lacquer sheen wave!
          const plankIdx = Math.floor((vL + 0.56) * 4.5);
          const plankSeam = Math.abs(((vL + 0.56) * 4.5) - Math.round((vL + 0.56) * 4.5));
          const grain = (noise(uL * 5.2 + plankIdx * 1.7, vL * 24) - 0.5) * 0.22;
          const wax = (hash2(x, y) > 0.96) ? 0.14 : 0; // silicone shuffleboard wax dust!
          let lum = 0.58 + grain + wax + (plankIdx % 2 === 0 ? 0.06 : -0.05);
          if (plankSeam < 0.055) lum -= 0.22;
          // Soft diagonal overhead reflection across glossy lacquer
          const sheen = Math.exp(-Math.pow((uL * 0.75 + vL * 0.4 - 0.12) / 0.28, 2));
          lum += 0.22 * sheen;
          // Score zone divider stripes (foul line & 1-2-3 inlaid mahogany lines)
          const onLine =
            Math.abs(uL + 0.45) < 0.015 ||
            Math.abs(uL - 0.24) < 0.016 ||
            Math.abs(uL - 0.47) < 0.016 ||
            Math.abs(uL - 0.69) < 0.016;
          // Subtle recessed edge AO
          if (Math.abs(vL) > 0.50) lum -= 0.16;
          if (onLine) {
            base[i] = lineCol;
          } else if (uL > 0.24 && uL < 0.86) {
            // Subtle warm inlaid tint bands for score zones
            if (uL > 0.69 && Math.abs(vL) < 0.15) base[i] = pick(redC, 0.55 + sheen * 0.2, x, y, 0.3);
            else base[i] = pick(maple, lum + (uL > 0.47 ? 0.08 : 0), x, y, 0.48);
          } else {
            base[i] = pick(maple, lum, x, y, 0.48);
          }
        }
      }
      if (!hit) {
        // Recessed velvet-lined gutter channel (z=2)
        const [uG, vG] = toUV(x, y, 2);
        if (Math.abs(uG) <= 0.90 && Math.abs(vG) <= 0.78) {
          const i = y * N + x;
          occ[i] = 1; hit = true;
          const gl = 0.35 + 0.25 * (noise(x * 0.3, y * 0.3) - 0.5) + (vG > 0.5 ? 0.15 : -0.1);
          base[i] = pick(gut, gl, x, y, 0.4);
        }
      }
      if (!hit) {
        // Front/right outer mahogany cabinet wall sides
        for (let z = 10; z >= -hz + 6; z -= 1.25) {
          const [uS, vS] = toUV(x, y, z);
          if (Math.abs(uS) <= 1.0 && Math.abs(vS) <= 1.0) {
            const i = y * N + x;
            occ[i] = 1; hit = true;
            const isFrontRight = uS < -0.92;
            const depth = (10 - z) / 18;
            const g = (noise(x * 0.2, y * 0.35) - 0.5) * 0.14;
            let lum = (isFrontRight ? 0.24 : 0.42) - depth * 0.22 + g;
            if (depth > 0.75) lum -= 0.14; // lower molding step
            base[i] = pick(mah, lum, x, y, 0.45);
            break;
          }
        }
      }
    }
  }

  // Selective outlines
  const staticBuf = new Uint32Array(N * N);
  for (let y = 16; y < N - 10; y++) {
    for (let x = 14; x < N - 14; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = y > 96 || x > 110 ? outD : outM;
      }
    }
  }
  for (let y = 98; y < N - 9; y++) {
    for (let x = 20; x < N - 20; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  function drawPuck(u, v, capRamp, buf, glint = 0) {
    const [pcx, pcy] = fromUV(u, v, 7.0);
    const rx = 10.5, ry = 6.2, h = 7;
    // Soft contact shadow on maple lane
    for (let dy = -3; dy <= 8; dy++) {
      for (let dx = -9; dx <= 12; dx++) {
        const d = Math.hypot((dx - 2) / rx, (dy - 2) / ry);
        if (d < 1.0) {
          const xi = Math.round(pcx + dx), yi = Math.round(pcy + dy);
          const idx = yi * N + xi;
          if (occ[idx]) buf[idx] = hex("#3b1d18");
        }
      }
    }
    // Brushed chrome steel cylindrical rim base
    for (let k = 0; k <= h; k++) {
      const py = pcy - k * 0.85;
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d <= 1.0) {
            const xi = Math.round(pcx + dx), yi = Math.round(py + dy);
            const idx = yi * N + xi;
            if (k < h) {
              const lum = 0.62 - 0.36 * Math.abs(dx / rx - 0.15) + (dx < -3 ? 0.25 : 0) - (k === 0 ? 0.2 : 0);
              buf[idx] = pick(steel, lum, xi, yi, 0.35);
            } else {
              // Top face: metallic bevel + enameled domed cap
              if (d > 0.72) {
                buf[idx] = pick(steel, 0.76 - (dx / rx) * 0.22 - (dy / ry) * 0.18 + glint * 0.2, xi, yi, 0.25);
              } else {
                const cLum = 0.72 - dx * 0.045 - dy * 0.08 + glint * 0.2;
                buf[idx] = pick(capRamp, cLum, xi, yi, 0.3);
              }
            }
          } else if (d < 1.12 && k === 0) {
            const xi = Math.round(pcx + dx), yi = Math.round(py + dy);
            buf[yi * N + xi] = outD;
          }
        }
      }
    }
    // Crisp specular arc glint on cap top
    const hx = Math.round(pcx - 3), hy = Math.round(pcy - h * 0.85 - 1);
    buf[hy * N + hx] = hex("#ffffff");
    buf[hy * N + hx + 1] = capRamp[5];
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    screen.set(staticBuf);

    // Subtle moving sheen highlight gliding up the lane
    const sU = -0.7 + (t / 48) * 1.4;
    for (let y = 34; y < 126; y++) {
      for (let x = 28; x < 136; x++) {
        const [uL, vL] = toUV(x, y, 6.5);
        if (Math.abs(uL) < 0.84 && Math.abs(vL) < 0.54 && Math.abs(uL - sU) < 0.08) {
          if (bayer(x, y) > 0.58) {
            const i = y * N + x;
            const c = screen[i];
            if (c !== lineCol && c !== outD) {
              const r = Math.min(255, (c & 255) + 18);
              const g = Math.min(255, ((c >> 8) & 255) + 15);
              const b = Math.min(255, ((c >> 16) & 255) + 10);
              screen[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
            }
          }
        }
      }
    }

    // Blue puck resting near upper-right scoring edge
    drawPuck(0.56, -0.22, bluC, screen, 0);

    // Red puck glides smoothly forward with cubic ease-out, pauses crisply before score zone, then gently pulls back seamlessly!
    let rU;
    if (t < 24) {
      const p = t / 24;
      const ease = 1 - Math.pow(1 - p, 3);
      rU = -0.62 + 0.90 * ease;
    } else if (t < 36) {
      rU = 0.28; // crisp pause right before the 2-point zone!
    } else {
      const p = (t - 36) / 12;
      const ease = p * p * (3 - 2 * p);
      rU = 0.28 - 0.90 * ease;
    }
    const rGlint = t >= 24 && t < 34 ? Math.sin((t - 24) / 10 * Math.PI) : 0;
    drawPuck(rU, 0.16, redC, screen, rGlint);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tabletop_shuffleboard_hi;
},
function(){
const wooden_salad_tongs_pair_hi = (() => {
  // 木製オリーブのサラダサーバー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const olive = R("#381c19", "#542a1e", "#743d25", "#96582f", "#b9783f", "#d79a56", "#ecc076", "#f8dc9d", "#fff2cb");
  const twine = R("#4f3823", "#7a5b38", "#a88352", "#d0ae77", "#ead1a0");
  const outD = hex("#261316"), outM = hex("#4c281c");

  const px = 82, py = 86;
  // Compact local sprite buffer (width 56, height 140 centered at u=0, v=0)
  const LW = 56, LH = 144, LCX = 28, LCY = 72;

  function woodColor(u, v, height) {
    const warp = noise(u * 0.045, v * 0.09) * 8.5 + noise(u * 0.09, v * 0.14) * 3.0;
    const rings = Math.sin((v * 0.48 + warp) * 0.85);
    const darkVein = rings < -0.58 ? 0.34 : (rings < -0.25 ? 0.14 : 0);
    return pick(olive, clamp(height - darkVein, 0.04, 0.98), (v + 60) | 0, (u + 80) | 0, 0.42);
  }

  function evalSpoon(u, v) {
    if (u < -67 || u > 64) return -1;
    if (u < -15) {
      const bu = (u + 41.0) / 26.0;
      if (Math.abs(bu) > 1.0) return -1;
      const hw = 20.4 * Math.sqrt(Math.max(0, 1 - bu * bu));
      if (Math.abs(v) > hw) return -1;
      const dEdge = Math.hypot(bu, v / 20.4);
      const concavity = dEdge < 0.78 ? -0.28 * (1 - dEdge / 0.78) + 0.14 * (v / 20.4 + bu * 0.4) : 0.22 * (1 - Math.abs(dEdge - 0.89) * 5);
      return clamp(0.66 + concavity - (u + 41) * 0.002 - v * 0.006, 0.12, 0.96);
    }
    const t = (u + 15) / 79;
    const hw = 5.9 + 4.6 * Math.pow(t, 1.35) - (t > 0.85 ? 10.0 * Math.pow((t - 0.85) / 0.15, 2.0) : 0);
    if (Math.abs(v) > hw) return -1;
    if ((u - 51) * (u - 51) / 10.2 + v * v / 6.8 < 1.0) return -1;
    const nv = v / Math.max(1, hw);
    return clamp(0.68 - 0.28 * nv * nv - 0.14 * nv - t * 0.06, 0.14, 0.95);
  }

  function evalFork(u, v) {
    if (u < -67 || u > 64) return -1;
    if (u < -15) {
      const bu = (u + 41.0) / 26.0;
      if (Math.abs(bu) > 1.0) return -1;
      const hw = 19.2 * Math.sqrt(Math.max(0, 1 - bu * bu * 0.86));
      if (Math.abs(v) > hw) return -1;
      if (u < -33) {
        const slot = 2.7 + (-33 - u) * 0.04;
        if (Math.abs(v - 6.0) < slot || Math.abs(v + 6.0) < slot) return -1;
      }
      const nv = v / Math.max(1, hw);
      return clamp(0.70 - 0.24 * nv * nv - 0.12 * nv + (u < -40 ? 0.1 : -0.05), 0.16, 0.96);
    }
    const t = (u + 15) / 79;
    const hw = 5.9 + 4.6 * Math.pow(t, 1.35) - (t > 0.85 ? 10.0 * Math.pow((t - 0.85) / 0.15, 2.0) : 0);
    if (Math.abs(v) > hw) return -1;
    if ((u - 51) * (u - 51) / 10.2 + v * v / 6.8 < 1.0) return -1;
    const nv = v / Math.max(1, hw);
    return clamp(0.68 - 0.28 * nv * nv - 0.14 * nv - t * 0.06, 0.14, 0.95);
  }

  function bakePiece(evalFn, shadowCenter) {
    const raw = new Uint32Array(LW * LH);
    const mask = new Uint8Array(LW * LH);
    for (let ly = 0; ly < LH; ly++) {
      const u = ly - LCY;
      for (let lx = 0; lx < LW; lx++) {
        const v = lx - LCX;
        const h = evalFn(u, v);
        if (h >= 0) {
          const i = ly * LW + lx;
          mask[i] = 1;
          let lum = h;
          if (shadowCenter) {
            const d2 = u * u + v * v;
            if (d2 < 324) lum -= 0.16 * (1 - Math.sqrt(d2) / 18);
          }
          raw[i] = woodColor(u, v, lum);
        }
      }
    }
    const out = new Uint32Array(LW * LH);
    for (let ly = 1; ly < LH - 1; ly++) {
      for (let lx = 1; lx < LW - 1; lx++) {
        const i = ly * LW + lx;
        if (mask[i]) out[i] = raw[i];
        else if (mask[i - 1] || mask[i + 1] || mask[i - LW] || mask[i + LW]) {
          out[i] = ly > LCY + 6 ? outD : outM;
        }
      }
    }
    return out;
  }

  const spoonBuf = bakePiece(evalSpoon, false);
  const forkBuf = bakePiece(evalFork, true);

  function blitRotated(src, angle, sheenPos) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    for (let y = 12; y <= 154; y++) {
      const dy = y - py;
      const row = y * N;
      const baseV = -30 * ca + dy * sa;
      const baseU = 30 * sa + dy * ca;
      for (let x = 28; x <= 136; x++) {
        const dx = x - px;
        const v = (dx * ca + dy * sa + LCX + 0.5) | 0;
        if (v < 0 || v >= LW) continue;
        const uF = -dx * sa + dy * ca;
        const u = (uF + LCY + 0.5) | 0;
        if (u < 0 || u >= LH) continue;
        let c = src[u * LW + v];
        if (c) {
          // Subtle gleaming beeswax light sheen sweeping along wood length
          if (Math.abs(uF - sheenPos) < 9 && c !== outD && c !== outM) {
            if (((x ^ y) & 1) === 0) {
              const r = Math.min(255, (c & 255) + 14);
              const g = Math.min(255, ((c >> 8) & 255) + 12);
              const b = Math.min(255, ((c >> 16) & 255) + 8);
              c = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
            }
          }
          screen[row + x] = c;
        }
      }
      void baseV; void baseU;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const open = 0.08 * Math.sin(ph);
    const sheenPos = -50 + ((t / 48) * 105);

    screen.fill(0);
    blitRotated(spoonBuf, -0.42 - open, sheenPos);
    blitRotated(forkBuf, 0.42 + open, -sheenPos * 0.8);

    // Rustic braided twine cord wrapped snugly around the crossing waist
    for (let k = -2; k <= 2; k++) {
      const wy = py + k * 2.2;
      for (let x = px - 9; x <= px + 9; x++) {
        const diag = Math.sin((x - px) * 0.72 + k * 1.15);
        const ny = Math.round(wy + diag * 1.4);
        const nx = (x - px) / 9;
        const l = 0.74 - 0.35 * nx * nx + diag * 0.16;
        screen[ny * N + x] = pick(twine, l, x, ny, 0.3);
        screen[(ny + 1) * N + x] = pick(twine, l - 0.25, x, ny + 1, 0.25);
        if (Math.abs(k) === 2) screen[(ny + (k > 0 ? 2 : -1)) * N + x] = outD;
      }
    }
    screen[(py - 2) * N + px - 10] = outD; screen[py * N + px - 10] = twine[2];
    screen[(py - 2) * N + px + 10] = outD; screen[py * N + px + 10] = twine[1];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_salad_tongs_pair_hi;
},
function(){
const amber_fossil_sprite_hi = (() => {
  // 琥珀の翼を持つ小さな古代精霊　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const amber = R("#421914", "#6b2814", "#963d14", "#c25a15", "#e5811c", "#f9ab2d", "#ffd054", "#ffea92", "#fffade");
  const wingR = R("#5e2918", "#8d441d", "#bf6923", "#e69732", "#f9c553", "#ffe58c", "#fff6c6");
  const cheek = R("#d45338", "#ee7954", "#ff9e78");
  const eyeK = hex("#261218"), eyeB = hex("#4c2321"), vein = hex("#612915");
  const outD = hex("#361515"), outM = hex("#692c17");

  // Pre-build orb body centered at (82, 82) so we can hover cleanly at integer offset
  const bodySize = 140;
  const bodyMask = new Uint8Array(N * N);
  const bodyPix = new Uint32Array(N * N);

  const cx = 82, cy = 80;
  // Antenna wisps / crown buds
  for (let side of [-1, 1]) {
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const ax = cx + side * (11 + 8 * u + 3 * Math.sin(u * Math.PI));
      const ay = cy - 28 - 17 * u;
      const r = u > 0.8 ? 3.2 : 1.7;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            const xi = Math.round(ax + dx), yi = Math.round(ay + dy);
            const idx = yi * N + xi;
            bodyMask[idx] = 1;
            bodyPix[idx] = pick(amber, u > 0.78 ? 0.88 - dy * 0.1 : 0.48 + u * 0.25, xi, yi, 0.3);
          }
        }
      }
    }
  }

  // Main plump translucent golden-amber orb head/body
  const rX = 32, rY = 29;
  for (let y = cy - 33; y <= cy + 32; y++) {
    for (let x = cx - 35; x <= cx + 35; x++) {
      const dx = (x - cx) / rX, dy = (y - cy) / rY;
      // Gently slightly pear-plump silhouette
      const squash = 1.0 + 0.05 * dy;
      const d = Math.hypot(dx / squash, dy);
      if (d <= 1.0) {
        const idx = y * N + x;
        bodyMask[idx] = 1;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const facet = noise(x * 0.14, y * 0.14) * 0.10;
        // Internal translucent amber glow brighter near bottom-center & upper-left specular
        const lit = 0.24 + 0.62 * Math.max(0, -0.35 * dx - 0.52 * dy + 0.78 * z);
        const subsurface = Math.max(0, dy * 0.55 + 0.25) * (1 - d * 0.6) * 0.36;
        const rimBounce = d > 0.80 && dy > 0.1 ? 0.18 * (d - 0.80) / 0.20 : 0;
        let val = lit + subsurface + rimBounce + facet;
        // Internal fossilized crystal inclusions (tiny warm bright flecks trapped in amber!)
        if (hash2(x, y) > 0.982 && d < 0.75) val = 0.96;
        // Glossy curved specular highlight on upper-left brow
        const hi = Math.hypot((x - (cx - 12)) / 9, (y - (cy - 14)) / 5);
        if (hi < 1.0) val += 0.28 * (1 - hi);
        if (hi < 0.42) val = 0.99;
        // Cheek blush ovals
        const cL = Math.hypot((x - (cx - 17)) / 6.5, (y - (cy + 5)) / 4.2);
        const cR = Math.hypot((x - (cx + 17)) / 6.5, (y - (cy + 5)) / 4.2);
        if (Math.min(cL, cR) < 1.0) {
          bodyPix[idx] = pick(cheek, 0.85 - Math.min(cL, cR) * 0.5, x, y, 0.45);
          continue;
        }
        // Subtle darker rim inside amber shell for thick glossy edge look
        if (d > 0.88 && dy < 0.25) val -= 0.18;
        bodyPix[idx] = pick(amber, val, x, y, 0.48);
      }
    }
  }

  // Adorable glossy obsidian eyes with bright twin catchlights & smiling little mouth
  for (const ex of [cx - 12, cx + 12]) {
    const ey = cy - 2;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.6, dy / 5.9);
        if (d <= 1.0) {
          const xi = ex + dx, yi = ey + dy;
          bodyPix[yi * N + xi] = dy > 2.5 ? eyeB : eyeK;
        }
      }
    }
    // Bright crisp catchlights
    bodyPix[(ey - 3) * N + ex - 2] = amber[8];
    bodyPix[(ey - 3) * N + ex - 1] = amber[8];
    bodyPix[(ey - 2) * N + ex - 2] = amber[8];
    bodyPix[(ey + 2) * N + ex + 1] = amber[7];
  }
  // Tiny cheerful curved smile (w-cat mouth hint)
  for (let dx = -4; dx <= 4; dx++) {
    const my = cy + 8 + Math.round(1.6 * Math.abs(Math.sin(dx * 0.55)));
    bodyPix[my * N + cx + dx] = outD;
    bodyPix[(my + 1) * N + cx + dx] = amber[2];
  }

  // Tiny stubby glowing amber feet buds underneath orb
  for (const fx of [cx - 9, cx + 9]) {
    for (let dy = 0; dy <= 6; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 4, dy / 5.5) <= 1.0) {
          const idx = (cy + 27 + dy) * N + fx + dx;
          bodyMask[idx] = 1;
          bodyPix[idx] = pick(amber, 0.55 - dy * 0.08 - dx * 0.05, fx + dx, cy + 27 + dy, 0.35);
        }
      }
    }
  }

  void bodySize;
  // Build outlined body buffer
  const bodyBuf = new Uint32Array(N * N);
  const bodyOcc = new Uint8Array(N * N);
  for (let y = 20; y <= 130; y++) {
    for (let x = 20; x <= 144; x++) {
      const i = y * N + x;
      if (bodyMask[i]) { bodyBuf[i] = bodyPix[i]; bodyOcc[i] = 1; continue; }
      if (bodyMask[i - 1] || bodyMask[i + 1] || bodyMask[i - N] || bodyMask[i + N]) {
        bodyBuf[i] = y > 90 ? outD : outM;
        bodyOcc[i] = 2;
      }
    }
  }

  // Render faceted veined insect wing directly onto target canvas buffer with flap angle
  const wMask = new Uint8Array(N * N);
  const wCol = new Uint32Array(N * N);

  function drawWings(flapUp, flapDn, bobY) {
    wMask.fill(0);
    for (const side of [-1, 1]) {
      // Upper large wing pair & lower smaller delicate wing pair
      const configs = [
        { ox: cx + side * 24, oy: cy - 6 + bobY, len: 43, wid: 21, ang: side * (-0.36 + flapUp), upper: true },
        { ox: cx + side * 22, oy: cy + 8 + bobY, len: 31, wid: 14, ang: side * (0.48 + flapDn), upper: false }
      ];
      for (const cfg of configs) {
        const ca = Math.cos(cfg.ang), sa = Math.sin(cfg.ang);
        const minX = Math.max(8, Math.floor(cfg.ox - 54)), maxX = Math.min(155, Math.ceil(cfg.ox + 54));
        const minY = Math.max(12, Math.floor(cfg.oy - 44)), maxY = Math.min(148, Math.ceil(cfg.oy + 44));
        for (let y = minY; y <= maxY; y++) {
          const dy = y - cfg.oy;
          for (let x = minX; x <= maxX; x++) {
            const dx = x - cfg.ox;
            // Local coords: u outward along wing length, v perpendicular
            const u = side * (dx * ca + dy * sa);
            const v = -dx * sa + dy * ca;
            if (u < 0 || u > cfg.len) continue;
            const nu = u / cfg.len;
            // Graceful rounded dragonfly-moth silhouette wider near 60% tip
            const prof = Math.sin(Math.pow(nu, 0.62) * Math.PI) * cfg.wid * (0.65 + 0.45 * nu);
            if (Math.abs(v) > prof) continue;
            const nv = v / Math.max(1, prof);
            // Faceted golden mosaic amber cells + crisp insect venation
            const ribMain = Math.abs(nv - 0.12 * Math.sin(nu * 3)) < 0.085;
            const ribCross = Math.abs(Math.sin(nu * Math.PI * 3.0 + nv * 1.1)) < 0.11 && nu > 0.2 && nu < 0.92;
            const ribSide = Math.abs(nv + 0.52) < 0.075 && nu < 0.78;
            const idx = y * N + x;
            wMask[idx] = 1;
            const edge = Math.abs(nv) > 0.86 || nu > 0.92;
            if (edge || ribMain || ribCross || ribSide) {
              wCol[idx] = (nv < -0.55 && cfg.upper) ? amber[5] : vein;
            } else {
              // Translucent sunlit amber glass gradient per facet cell
              const cellNoise = noise(nu * 5.2, nv * 4.1 + (cfg.upper ? 1 : 4)) * 0.25;
              const l = 0.72 - nu * 0.18 - nv * 0.26 + cellNoise + (cfg.upper ? 0.08 : -0.06);
              wCol[idx] = pick(wingR, l, x, y, 0.45);
            }
          }
        }
      }
    }
    // Blit wings with crisp hue-shifted outline
    for (let y = 14; y <= 146; y++) {
      const row = y * N;
      for (let x = 8; x <= 155; x++) {
        const i = row + x;
        if (wMask[i]) screen[i] = wCol[i];
        else if (wMask[i - 1] || wMask[i + 1] || wMask[i - N] || wMask[i + N]) {
          screen[i] = y > 90 ? outD : outM;
        }
      }
    }
  }

  // Golden sparkling pollen motes shedding gently underneath the sprite
  const motes = [
    { x: 52, sp: 1, ph: 0.10, sz: 2 },
    { x: 69, sp: 1, ph: 0.42, sz: 1 },
    { x: 84, sp: 1, ph: 0.70, sz: 2 },
    { x: 99, sp: 1, ph: 0.25, sz: 1 },
    { x: 112, sp: 1, ph: 0.88, sz: 2 },
    { x: 76, sp: 1, ph: 0.56, sz: 1 }
  ];

  function drawSparkle(sx, sy, r, col) {
    const x0 = Math.round(sx), y0 = Math.round(sy);
    if (x0 < 8 || x0 > N - 9 || y0 < 8 || y0 > N - 9) return;
    screen[y0 * N + x0] = col;
    if (r >= 2) {
      screen[y0 * N + x0 - 1] = amber[6];
      screen[y0 * N + x0 + 1] = amber[6];
      screen[(y0 - 1) * N + x0] = amber[6];
      screen[(y0 + 1) * N + x0] = amber[6];
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const bobY = Math.round(Math.sin(ph) * 4.2);
    const flapUp = Math.sin(ph * 2) * 0.16;
    const flapDn = -Math.sin(ph * 2 - 0.5) * 0.12;

    screen.fill(0);
    // 1) Wings behind orb
    drawWings(flapUp, flapDn, bobY);

    // 2) Hovering amber body orb composited on top
    for (let y = 20; y <= 130; y++) {
      const dstY = y + bobY;
      if (dstY < 8 || dstY > N - 9) continue;
      const srcRow = y * N, dstRow = dstY * N;
      for (let x = 20; x <= 144; x++) {
        if (bodyOcc[srcRow + x]) screen[dstRow + x] = bodyBuf[srcRow + x];
      }
    }

    // 3) Shedding golden amber sparkles drifting smoothly downward
    for (const m of motes) {
      const life = ((t / 48) * m.sp + m.ph) % 1;
      const my = 104 + bobY + life * 44;
      const mx = m.x + Math.sin(life * Math.PI * 2 + m.ph * 6) * 4;
      if (my < 151 && life < 0.92) {
        drawSparkle(mx, my, life < 0.55 ? m.sz : 1, life < 0.4 ? amber[8] : amber[6]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_fossil_sprite_hi;
},
function(){
const brass_astrolabe_pendant_hi = (() => {
  // 精密な目盛りの真鍮星盤飾り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const brass = R("#2d1a16", "#4c2b1a", "#714420", "#9c6728", "#c8913a", "#e6ba59", "#f8dc84", "#fff5c4");
  const sky = R("#111428", "#182042", "#22305e", "#31457d", "#45609e", "#6382be");
  const ruby = R("#4d0e22", "#831830", "#be283e", "#ea4e58", "#ff8482", "#ffd2cf");
  const goldLine = hex("#d8aa4c"), tickDark = hex("#361d14");
  const outD = hex("#221216"), outM = hex("#45271a");

  const cx = 82, cy = 89, R_OUT = 58, R_MID = 46, R_IN = 42;
  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);

  // 1) Hanging bail ring + antique ornate crown throne bracket on top
  for (let y = 12; y <= 38; y++) {
    for (let x = cx - 18; x <= cx + 18; x++) {
      const dx = x - cx;
      // Top circular suspension loop
      const ringD = Math.hypot(dx, y - 20);
      const inRing = ringD >= 5.2 && ringD <= 9.2 && y <= 29;
      // Ornate triangular throne scroll pedestal connecting bail to disk
      const t = clamp((y - 24) / 14, 0, 1);
      const crownHW = 6.5 + 11 * t - 2.2 * Math.sin(t * Math.PI * 2);
      const inCrown = y >= 25 && y <= 38 && Math.abs(dx) <= crownHW;
      if (inRing || inCrown) {
        const idx = y * N + x;
        occ[idx] = 1;
        const brush = (noise(x * 0.35, y * 0.35) - 0.5) * 0.1;
        let lum = 0.62 - dx * 0.022 - (y - 22) * 0.015 + brush;
        if (inRing) lum += (ringD < 7.2 ? -0.18 : 0.18);
        else if (Math.abs(dx) < 2.8 && y > 28 && y < 35) lum -= 0.32; // carved rivet recess
        base[idx] = pick(brass, lum, x, y, 0.4);
      }
    }
  }

  // 2) Main Astrolabe Outer Rim, Graduated Degree Scale, & Deep Sapphire Celestial Backplate
  for (let y = cy - R_OUT - 2; y <= cy + R_OUT + 2; y++) {
    for (let x = cx - R_OUT - 2; x <= cx + R_OUT + 2; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > R_OUT) continue;
      const ang = Math.atan2(dy, dx);
      const idx = y * N + x;
      occ[idx] = 1;
      const brush = Math.sin(r * 1.45) * 0.04 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.06;
      const dirLit = -0.35 * (dx / R_OUT) - 0.48 * (dy / R_OUT);

      if (r > R_MID) {
        // Thick brushed brass limb bezel with finely engraved degree graduation ticks!
        let lum = 0.56 + dirLit * 0.38 + brush;
        // Beveled outer molding ridge
        if (r > R_OUT - 3.0) lum -= 0.20 * ((r - (R_OUT - 3.0)) / 3.0);
        else if (r > R_OUT - 5.5) lum += 0.22;
        else if (r < R_IN + 2.5) lum -= 0.18;
        // Degree tick marks radiating around bezel
        const deg = (ang + Math.PI) * 180 / Math.PI;
        const m5 = Math.abs((deg % 15) - 7.5);
        const m1 = Math.abs((deg % 5) - 2.5);
        const tickZone = r > R_MID + 1.0 && r < R_OUT - 5.5;
        if (tickZone && (m5 > 6.7 || (r < R_MID + 6.5 && m1 > 1.9))) {
          base[idx] = tickDark;
        } else {
          // Decorative subtle engraved dots at cardinal 90° points
          const card = Math.min(Math.abs(dx), Math.abs(dy));
          if (r > R_MID + 3 && r < R_OUT - 7 && card < 1.8 && Math.abs(r - (R_MID + R_OUT - 4) * 0.5) < 2.2) {
            base[idx] = pick(ruby, 0.72, x, y, 0.2);
          } else {
            base[idx] = pick(brass, lum, x, y, 0.45);
          }
        }
      } else if (r > R_IN) {
        // Recessed bevel brass inner step ring casting crisp AO on enamel dial
        base[idx] = pick(brass, 0.34 + dirLit * 0.28 + (r > R_MID - 1.8 ? -0.15 : 0.14), x, y, 0.4);
      } else {
        // Deep midnight sapphire celestial enamel dial plate with engraved gold almucantar arcs
        const en = noise(x * 0.22, y * 0.22) * 0.12;
        let lum = 0.42 + dirLit * 0.22 + (1 - r / R_IN) * 0.18 + en;
        // Engraved fine astronomical coordinate rings & crosshairs
        const eRing1 = Math.abs(Math.hypot(dx, dy + 8) - 22) < 0.7;
        const eRing2 = Math.abs(Math.hypot(dx, dy + 14) - 14) < 0.7;
        const eEquat = Math.abs(r - 28) < 0.7;
        const eCross = Math.abs(dx) < 0.65 || Math.abs(dy) < 0.65;
        if (eRing1 || eRing2 || eEquat || (eCross && r > 6)) {
          base[idx] = goldLine;
        } else {
          base[idx] = pick(sky, lum, x, y, 0.5);
          // Delicate stardust pinpoints on enamel
          if (hash2(x, y) > 0.986 && r > 8) base[idx] = brass[6];
        }
      }
    }
  }

  // Selective outlines on static astrolabe casing
  const staticBuf = new Uint32Array(N * N);
  for (let y = 10; y < N - 10; y++) {
    for (let x = 18; x < N - 18; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = y > 96 ? outD : outM;
      }
    }
  }
  for (let y = 96; y < N - 9; y++) {
    for (let x = 30; x < N - 30; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  // Rotating brass filigree star-pointer rete overlay drawn cleanly inside R_IN!
  const reteMask = new Uint8Array(N * N);
  const reteCol = new Uint32Array(N * N);

  function drawRete(angle, glintBoost) {
    reteMask.fill(0);
    const ca = Math.cos(angle), sa = Math.sin(angle);
    for (let y = cy - R_IN; y <= cy + R_IN; y++) {
      const dy = y - cy;
      for (let x = cx - R_IN; x <= cx + R_IN; x++) {
        const dx = x - cx;
        const r = Math.hypot(dx, dy);
        if (r > R_IN - 1.5) continue;
        // Local rotated frame
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const la = Math.atan2(ly, lx);
        // 1) Asymmetrical eccentric ecliptic brass ring (classic astrolabe rete motif!)
        const eclD = Math.abs(Math.hypot(lx, ly + 8.5) - 21.5);
        const onEcl = eclD < 2.8;
        // 2) Graceful inner filigree quatrefoil ring
        const innerR = Math.abs(r - 12.5) < 2.0;
        // 3) Four-pointed ornate compass star pointers reaching right to degree scale!
        const a4 = Math.abs(Math.sin(la * 2));
        const starLim = r < 39 ? 39 * Math.pow(Math.max(0, 1 - a4), 3.6) : 0;
        // Elongated north arrow pointer + tapered diamond arms
        const isPointer = r < 40 && (
          (Math.abs(ly) < (1 - Math.abs(lx) / 39) * 5.8 && Math.abs(lx) < 39) ||
          (Math.abs(lx) < (1 - Math.abs(ly) / 39) * 5.8 && Math.abs(ly) < 39)
        );
        // 4) Diagonal delicate leaf-curved star tips pointing between cardinal arms
        const diagR = 29 * Math.pow(Math.max(0, 1 - Math.abs(Math.cos(la * 2))), 4.5);
        const isDiag = r < diagR && r > 12;
        void starLim;
        if (onEcl || innerR || isPointer || isDiag) {
          const idx = y * N + x;
          reteMask[idx] = 1;
          const dirLit = -0.35 * (dx / R_IN) - 0.50 * (dy / R_IN);
          const facet = isPointer ? (Math.abs(lx) > Math.abs(ly) ? (ly < 0 ? 0.16 : -0.18) : (lx < 0 ? 0.16 : -0.18)) : 0;
          let lum = 0.62 + dirLit * 0.32 + facet + (r > 32 ? 0.18 * glintBoost : 0);
          reteCol[idx] = pick(brass, lum, x, y, 0.35);
        }
      }
    }
    // Blit rete with crisp thin outline to separate it crisply over dark sapphire enamel
    for (let y = cy - R_IN; y <= cy + R_IN; y++) {
      const row = y * N;
      for (let x = cx - R_IN; x <= cx + R_IN; x++) {
        const i = row + x;
        if (reteMask[i]) screen[i] = reteCol[i];
        else if (reteMask[i - 1] || reteMask[i + 1] || reteMask[i - N] || reteMask[i + N]) {
          screen[i] = outD;
        }
      }
    }
    // Faceted crimson ruby cabochon pivot pin centered on hub
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        const idx = (cy + dy) * N + (cx + dx);
        if (d <= 4.8) {
          const rl = 0.68 - dx * 0.10 - dy * 0.12 + glintBoost * 0.18;
          screen[idx] = pick(ruby, rl, cx + dx, cy + dy, 0.25);
        } else if (d <= 6.2) {
          screen[idx] = pick(brass, 0.72 - dx * 0.08 - dy * 0.08, cx + dx, cy + dy, 0.25);
        }
      }
    }
    screen[(cy - 2) * N + cx - 2] = ruby[5];
    screen[(cy - 2) * N + cx - 1] = hex("#ffffff");
  }

  function sparkle(sx, sy, r) {
    const x0 = Math.round(sx), y0 = Math.round(sy);
    if (r < 1) return;
    screen[y0 * N + x0] = hex("#fffdf2");
    for (let k = 1; k <= r; k++) {
      screen[y0 * N + x0 - k] = brass[7];
      screen[y0 * N + x0 + k] = brass[7];
      screen[(y0 - k) * N + x0] = brass[7];
      screen[(y0 + k) * N + x0] = brass[7];
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const angle = ph; // Full smooth continuous 360-degree antique dial rotation!
    const glint = 0.5 + 0.5 * Math.sin(ph * 2);

    screen.set(staticBuf);
    drawRete(angle, glint);

    // Sparkling glints dancing on the moving pointer star tips
    const tipR = 37;
    const gA = Math.sin(ph * 4);
    if (gA > 0.35) {
      const sx = cx + Math.cos(angle) * tipR;
      const sy = cy - Math.sin(angle) * tipR;
      sparkle(sx, sy, gA > 0.75 ? 4 : 2);
    }
    const gB = Math.sin(ph * 4 + Math.PI);
    if (gB > 0.45) {
      const sx = cx + Math.cos(angle + Math.PI * 0.5) * tipR;
      const sy = cy - Math.sin(angle + Math.PI * 0.5) * tipR;
      sparkle(sx, sy, gB > 0.8 ? 3 : 2);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_astrolabe_pendant_hi;
},
function(){
const heron_fountain_glass_hi = (() => {
  // 水圧で吹き上がるヘロンの噴水　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const wood = R("#291617", "#46251c", "#663824", "#8a4f2d", "#af6c3c", "#cf8d52");
  const water = R("#17325c", "#1f538d", "#2c79ba", "#46a3db", "#77ccf0", "#b2e9fb", "#edfcff");
  const glass = R("#486480", "#6f92ad", "#9ac0d6", "#c6e1ee", "#e8f6fb", "#ffffff");
  const brass = R("#5a3719", "#945f24", "#cf9438", "#f3cd6a", "#fff3be");
  const cork = R("#382c2f", "#564442", "#786259");
  const outD = hex("#1b1a29"), outM = hex("#36455d");

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);
  const cx = 82;

  function drawRectWood(x0, y0, x1, y1, shadeBias = 0) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        occ[i] = 1;
        const g = (noise(x * 0.25, y * 0.08) - 0.5) * 0.14;
        const nx = (x - x0) / Math.max(1, x1 - x0);
        const ny = (y - y0) / Math.max(1, y1 - y0);
        const bevel = (y === y0 ? 0.18 : (y === y1 ? -0.18 : 0)) + (x === x0 ? 0.12 : (x === x1 ? -0.12 : 0));
        base[i] = pick(wood, 0.56 - 0.24 * nx - 0.12 * ny + g + bevel + shadeBias, x, y, 0.45);
      }
    }
  }

  // 1) Sturdy warm walnut wooden laboratory frame (vertical pillars + stepped base + cross shelves)
  drawRectWood(48, 49, 53, 144, 0.04); // left pillar
  drawRectWood(111, 49, 116, 144, -0.08); // right pillar
  drawRectWood(39, 141, 125, 148, 0.02); // wide plinth base
  drawRectWood(43, 138, 121, 142, 0.08); // upper plinth molding
  drawRectWood(48, 60, 116, 63, -0.02); // top tray shelf
  drawRectWood(48, 102, 116, 105, -0.04); // mid flask collar bar

  // Brass corner mounting brackets
  for (const [bx, by] of [[48, 60], [111, 60], [48, 102], [111, 102], [48, 138], [111, 138]]) {
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        base[(by + dy) * N + bx + dx] = pick(brass, 0.72 - dx * 0.1 - dy * 0.1, bx + dx, by + dy, 0.25);
      }
    }
  }

  // Helper: translucent blown glass flask/vessel with sparkling clear blue water & specular crescent!
  function drawGlassBulb(bx, by, rx, ry, waterLevel, isOpenBasin = false) {
    for (let y = Math.floor(by - ry); y <= Math.ceil(by + ry); y++) {
      for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x++) {
        const dx = (x - bx) / rx, dy = (y - by) / ry;
        if (isOpenBasin && dy < -0.18) continue;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        const i = y * N + x;
        occ[i] = 1;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const meniscusY = by + waterLevel * ry;
        const isWet = y >= meniscusY;
        const rimThick = d > 0.87;
        const specL = Math.hypot((dx + 0.45) / 0.22, (dy + 0.25) / 0.45);
        const specR = Math.hypot((dx - 0.62) / 0.14, (dy - 0.1) / 0.42);

        if (rimThick) {
          base[i] = pick(glass, 0.62 - dx * 0.24 - dy * 0.14 + (specL < 1 ? 0.3 : 0), x, y, 0.35);
        } else if (isWet) {
          const depth = clamp((y - meniscusY) / (ry * (1 - waterLevel) + 1), 0, 1);
          const wave = Math.sin(dx * 5.0) * 0.04;
          let wl = 0.64 - depth * 0.42 - dx * 0.14 + wave + (1 - d) * 0.12;
          if (Math.abs(y - meniscusY) < 1.8) wl = 0.88 - dx * 0.12; // luminous top water surface meniscus!
          if (specL < 0.72) wl += 0.32;
          base[i] = pick(water, wl, x, y, 0.48);
        } else {
          // Refractive empty upper glass air dome
          let gl = 0.36 + z * 0.26 - dx * 0.18 - dy * 0.16;
          if (specL < 0.88) gl = 0.88 + (1 - specL) * 0.15;
          else if (specR < 0.85) gl += 0.24;
          base[i] = pick(glass, gl, x, y, 0.45);
        }
      }
    }
    if (isOpenBasin) {
      // Curved elliptical open glass dish lip
      for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x++) {
        const dx = (x - bx) / rx;
        const arc = Math.sqrt(Math.max(0, 1 - dx * dx));
        const rimTop = by - ry * 0.18 - arc * 5.2;
        const rimBot = by - ry * 0.18 + arc * 5.8;
        for (let y = Math.round(rimTop); y <= Math.round(rimBot); y++) {
          const i = y * N + x;
          occ[i] = 1;
          const isWater = Math.abs(dx) < 0.89 && y > rimTop + 1.6 && y < rimBot - 1.2;
          if (isWater) base[i] = pick(water, 0.78 - Math.abs(dx) * 0.25 + (y < by - 2 ? 0.12 : -0.1), x, y, 0.35);
          else base[i] = pick(glass, 0.85 - Math.abs(dx) * 0.2, x, y, 0.25);
        }
      }
    }
  }

  // Three iconic Heron fountain chambers
  drawGlassBulb(cx, 122, 26, 17, -0.35, false); // bottom reservoir (mostly filled!)
  drawGlassBulb(cx, 82, 23, 16, 0.05, false);   // middle pressurized flask (half filled!)
  drawGlassBulb(cx, 48, 28, 13, 0.0, true);     // top open glass receiving basin

  // Dark rubber cork stoppers sealing necks between tiers
  for (const sy of [60, 66, 98, 105]) {
    for (let x = cx - 9; x <= cx + 9; x++) {
      for (let dy = 0; dy < 3; dy++) {
        base[(sy + dy) * N + x] = pick(cork, 0.6 - (x - cx) * 0.04, x, sy + dy, 0.25);
      }
    }
  }

  // Three crisp vertical interconnecting glass siphon tubes (left drain, right air-pressure, center fountain riser!)
  function drawTube(tx, y0, y1, filled) {
    for (let y = y0; y <= y1; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        const i = y * N + tx + dx;
        occ[i] = 1;
        if (Math.abs(dx) === 2) base[i] = outM;
        else if (filled) base[i] = pick(water, 0.66 - dx * 0.16, tx + dx, y, 0.25);
        else base[i] = pick(glass, 0.65 - dx * 0.22, tx + dx, y, 0.25);
      }
      base[y * N + tx - 1] = filled ? water[5] : glass[4];
    }
  }
  drawTube(61, 52, 126, true);   // left long basin->bottom drain siphon
  drawTube(103, 76, 114, false); // right pressurized air-transfer tube
  drawTube(cx, 32, 92, true);    // central high-pressure jet riser pipe

  // Brass jet nozzle crown at center top
  for (let y = 29; y <= 34; y++) {
    const hw = 1.6 + (y - 29) * 0.45;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const i = y * N + x;
      occ[i] = 1;
      base[i] = pick(brass, 0.72 - (x - cx) * 0.16, x, y, 0.2);
    }
  }

  // Selective hue-shifted outlines baked around static apparatus
  const staticBuf = new Uint32Array(N * N);
  for (let y = 24; y < N - 10; y++) {
    for (let x = 32; x < N - 32; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = y > 105 ? outD : outM;
      }
    }
  }
  for (let y = 144; y < N - 9; y++) {
    for (let x = 39; x < N - 39; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  // Dynamic parabolic arching water streams & rising pressure bubbles
  function drawJet(side, phase, height, spanX) {
    for (let s = 0; s <= 28; s++) {
      const u = s / 28;
      const x = cx + side * u * spanX;
      const y = 30 - Math.sin(u * Math.PI * 0.96) * height + u * u * (height + 16);
      const yClamped = Math.min(46, Math.max(12, y));
      const xi = Math.round(x), yi = Math.round(yClamped);
      const flowBead = Math.sin(u * 18 - phase * Math.PI * 2 * 3);
      const col = flowBead > 0.3 ? water[6] : (flowBead > -0.25 ? water[4] : water[3]);
      screen[yi * N + xi] = col;
      screen[yi * N + xi + side] = flowBead > 0.1 ? water[5] : water[2];
      screen[(yi + 1) * N + xi] = water[3];
      if (u < 0.08 || u > 0.92) screen[(yi - 1) * N + xi] = water[6];
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const shift = t / 48;
    const ph = shift * Math.PI * 2;
    screen.set(staticBuf);

    // Subtle rising shimmer inside pressurized tubes
    for (let k = 0; k < 5; k++) {
      const u = (shift + k / 5) % 1;
      const pyRise = Math.round(90 - u * 54);
      screen[pyRise * N + cx] = water[6];
      const pyDrain = Math.round(54 + u * 68);
      screen[pyDrain * N + 61] = water[6];
      const pyAir = Math.round(112 - u * 34);
      screen[pyAir * N + 103] = glass[5];
    }

    // Twin arching crystalline water jets spraying upward from brass nozzle!
    const pulseH = 15 + Math.sin(ph * 2) * 1.6;
    drawJet(-1, shift, pulseH, 19);
    drawJet(1, shift + 0.18, pulseH - 0.8, 19);
    // Central upright foaming plume crest
    const topY = Math.round(14 + Math.cos(ph * 3) * 1.2);
    for (let y = topY; y <= 29; y++) {
      const bead = Math.sin(y * 0.9 - ph * 4);
      screen[y * N + cx] = bead > 0 ? water[6] : water[4];
      screen[y * N + cx - 1] = bead > 0.2 ? water[6] : water[3];
      screen[y * N + cx + 1] = water[3];
    }

    // Sparkling splash crown droplets where jets hit top basin water
    for (const sx of [cx - 19, cx + 19]) {
      for (let d = 0; d < 2; d++) {
        const life = (shift * 2 + d * 0.5 + (sx < cx ? 0 : 0.25)) % 1;
        const dy = -Math.sin(life * Math.PI) * 5;
        const dx = (sx < cx ? -1 : 1) * (life * 4 - 2);
        const xi = Math.round(sx + dx), yi = Math.round(44 + dy);
        screen[yi * N + xi] = life < 0.5 ? water[6] : water[5];
      }
      // Subtle surface ripple highlight
      const rOff = Math.round(2 + Math.sin(ph * 2) * 2);
      screen[46 * N + sx - rOff] = water[6];
      screen[46 * N + sx + rOff] = water[6];
    }

    // Gentle rising air bubbles inside middle & bottom glass chambers
    for (let b = 0; b < 4; b++) {
      const life = (shift + b * 0.25) % 1;
      const byM = Math.round(95 - life * 12);
      const bxM = cx + Math.round(Math.sin(life * 9 + b) * 7) - 5;
      screen[byM * N + bxM] = water[6];
      screen[byM * N + bxM + 1] = water[5];

      const byB = Math.round(135 - ((shift + b * 0.25 + 0.12) % 1) * 18);
      const bxB = cx + Math.round(Math.cos(life * 7 + b) * 12);
      screen[byB * N + bxB] = water[6];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heron_fountain_glass_hi;
},
function(){
const corner_rounder_punch_hi = (() => {
  // 紙の角を丸めるかどまるパンチ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const body = R("#40445e", "#606782", "#868fa9", "#aeb7cd", "#d0d7e6", "#eaeef6", "#fdfefe");
  const red = R("#451120", "#731b2b", "#a62733", "#d43b3d", "#f05e53", "#ff917f", "#ffd4c7");
  const paper = R("#948c8a", "#bfb7b0", "#e2dcd2", "#f5f1e8", "#fffdf8");
  const steel = R("#2d3142", "#555c73", "#8892a8", "#bcc5d6", "#eff4fc");
  const rubber = R("#1e1d2b", "#313245", "#484a63");
  const outD = hex("#1e1b2c"), outR = hex("#3d1220");

  // Isometric axes (slot facing front-left, lever hinged at back-right)
  const cx = 82, cy = 98;
  const axX = 36, axY = -16;
  const bxX = 34, bxY = 17;
  const det = axX * bxY - bxX * axY;

  function toUV(x, y, z = 0) {
    const dx = x - cx, dy = y - (cy - z);
    return [(dx * bxY - bxX * dy) / det, (axX * dy - dx * axY) / det];
  }
  function proj(u, v, z) {
    return [cx + u * axX + v * bxX, cy + u * axY + v * bxY - z];
  }
  function roundedRect(u, v, ru, rv, rad = 0.16) {
    const qx = Math.max(Math.abs(u) - (ru - rad), 0);
    const qy = Math.max(Math.abs(v) - (rv - rad), 0);
    return Math.hypot(qx, qy) - rad;
  }

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);

  // 1) White paper card tucked into front-left cutting slot
  for (let y = 104; y <= 148; y++) {
    for (let x = 20; x <= 96; x++) {
      const [u, v] = toUV(x, y, 2.5);
      if (u >= -1.62 && u <= -0.78 && v >= -0.82 && v <= 0.65) {
        const i = y * N + x;
        occ[i] = 1;
        const pNoise = (noise(x * 0.4, y * 0.4) - 0.5) * 0.08;
        const ao = u > -1.05 ? -0.32 * (u + 1.05) / 0.27 : 0;
        base[i] = pick(paper, 0.86 + ao + pNoise - (v + 0.82) * 0.06, x, y, 0.35);
        if (Math.abs(u + 1.62) < 0.05 || Math.abs(v - 0.65) < 0.05) base[i] = paper[1];
      }
    }
  }

  // 2) Molded matte white punch housing (fast z-step = 1.6!)
  for (let y = 44; y <= 142; y++) {
    for (let x = 32; x <= 144; x++) {
      for (let z = 34; z >= -16; z -= 1.6) {
        const [u, v] = toUV(x, y, z);
        if (roundedRect(u, v, 1.0, 0.94, 0.24) > 0) continue;
        if (z < -10) {
          if (!(Math.abs(u) > 0.48 && Math.abs(v) > 0.42)) continue;
          const i = y * N + x;
          occ[i] = 1;
          base[i] = pick(rubber, 0.42 - (u * 0.2 + v * 0.15), x, y, 0.3);
          break;
        }
        if (u < -0.45 && z > 0 && z < 6.5 && v > -0.78 && v < 0.72) {
          const i = y * N + x;
          occ[i] = 1;
          base[i] = pick(steel, 0.22 + (z > 4.5 ? 0.38 : 0), x, y, 0.25);
          break;
        }
        const maxZ = 22 + Math.max(0, (u + 0.3) * 10);
        if (z > maxZ) continue;
        const i = y * N + x;
        occ[i] = 1;
        const grain = (noise(x * 0.35, y * 0.35) - 0.5) * 0.04;
        const isTop = z > maxZ - 2.0;
        if (isTop) {
          let lum = 0.84 - u * 0.10 - v * 0.12 + grain;
          if (u > -0.82 && u < -0.22 && v > -0.72 && v < -0.24 && (u < -0.68 || v < -0.58)) {
            base[i] = pick(red, 0.68, x, y, 0.25);
          } else {
            if (u > -0.35 && u < 0.85 && Math.abs(v) < 0.62) lum -= 0.18;
            base[i] = pick(body, lum, x, y, 0.45);
          }
        } else {
          const isLeft = v > 0.68;
          const sideLit = u < -0.78 ? 0.48 : (isLeft ? 0.60 : 0.36);
          let lum = sideLit - (maxZ - z) * 0.008 + grain;
          if (z < -6) lum -= 0.16;
          if (Math.abs(z - 11) < 1.1 && u > 0.1) lum -= 0.18;
          base[i] = pick(body, lum, x, y, 0.48);
        }
        break;
      }
    }
  }

  // Selective outline baked statically
  const staticBuf = new Uint32Array(N * N);
  for (let y = 40; y < N - 10; y++) {
    for (let x = 16; x < N - 16; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) staticBuf[i] = outD;
    }
  }
  for (let y = 112; y < N - 9; y++) {
    for (let x = 22; x < N - 22; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  // Fast analytical polygon filler for sculpted red lever (zero z-marching per frame!)
  const lMask = new Uint8Array(N * N);
  let lx0 = N, lx1 = 0, ly0 = N, ly1 = 0;

  function fillPoly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    minY = Math.max(8, Math.floor(minY));
    maxY = Math.min(N - 9, Math.ceil(maxY));
    if (minY < ly0) ly0 = minY;
    if (maxY > ly1) ly1 = maxY;
    const xs = [];
    for (let y = minY; y <= maxY; y++) {
      xs.length = 0;
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k], b = pts[(k + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const x0 = Math.max(12, Math.round(xs[0])), x1 = Math.min(N - 13, Math.round(xs[1]));
      if (x0 < lx0) lx0 = x0;
      if (x1 > lx1) lx1 = x1;
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        lMask[row + x] = 1;
        screen[row + x] = shadeFn(x, y, x0, x1, minY, maxY);
      }
    }
  }

  function drawLever(pressAmt) {
    lx0 = N; lx1 = 0; ly0 = N; ly1 = 0;
    const lift = 28 - pressAmt * 15;
    // Lever hinge rear u=0.88, front tip u=-0.78, width v=-0.56..0.56
    const uBack = 0.88, uFront = -0.78, vL = -0.56, vR = 0.56;
    const zBackT = 35, zBackB = 20;
    const zFrontT = 34 + lift, zFrontB = 20 + lift;

    const pBT_L = proj(uBack, vL, zBackT);
    const pBT_R = proj(uBack, vR, zBackT);
    const pFT_L = proj(uFront, vL, zFrontT);
    const pFT_R = proj(uFront, vR, zFrontT);
    const pFB_L = proj(uFront, vL, zFrontB);
    const pFB_R = proj(uFront, vR, zFrontB);
    const pBB_R = proj(uBack, vR, zBackB);

    // Side wall (v = +0.56, facing front-right)
    fillPoly([pFT_R, pBT_R, pBB_R, pFB_R], (x, y) => {
      const lum = 0.54 - (y - 30) * 0.008;
      return pick(red, lum, x, y, 0.35);
    });
    // Front lip wall (u = -0.78, facing front-left)
    fillPoly([pFT_L, pFT_R, pFB_R, pFB_L], (x, y, x0, x1, minY, maxY) => {
      const ny = (y - minY) / Math.max(1, maxY - minY);
      const lum = 0.44 + (ny < 0.25 ? 0.16 : -0.14 * ny);
      return pick(red, lum, x, y, 0.35);
    });
    // Curved glossy top pressing pad
    fillPoly([pBT_L, pBT_R, pFT_R, pFT_L], (x, y, x0, x1, minY, maxY) => {
      const nx = (x - (x0 + x1) * 0.5) / Math.max(1, (x1 - x0) * 0.5);
      const ny = (y - minY) / Math.max(1, maxY - minY);
      const dish = Math.hypot((nx + 0.12) * 1.15, (ny - 0.52) * 1.45);
      let lum = 0.72 - ny * 0.16 - nx * 0.12 - (dish < 0.7 ? 0.16 * (1 - dish) : 0);
      if (ny < 0.18 || nx < -0.68) lum += 0.16;
      return pick(red, lum, x, y, 0.35);
    });

    // Chrome pivot rivet pin on right side near hinge
    const [hx, hy] = proj(0.62, 0.57, 26);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) screen[(Math.round(hy) + dy) * N + Math.round(hx) + dx] = pick(steel, 0.80 - dx * 0.14 - dy * 0.12, Math.round(hx) + dx, Math.round(hy) + dy, 0.2);
      }
    }

    // Crisp outer berry-dark outline around lever
    const oy0 = Math.max(6, ly0 - 1), oy1 = Math.min(N - 7, ly1 + 1);
    const ox0 = Math.max(6, lx0 - 1), ox1 = Math.min(N - 7, lx1 + 1);
    for (let y = oy0; y <= oy1; y++) {
      const row = y * N;
      for (let x = ox0; x <= ox1; x++) {
        const i = row + x;
        if (!lMask[i] && (lMask[i - 1] || lMask[i + 1] || lMask[i - N] || lMask[i + N])) screen[i] = outR;
      }
    }
    for (let y = oy0; y <= oy1; y++) lMask.fill(0, y * N + ox0, y * N + ox1 + 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    let press = 0;
    if (t >= 10 && t < 17) {
      const p = (t - 10) / 7;
      press = p * p;
    } else if (t >= 17 && t < 23) {
      press = 1.0;
    } else if (t >= 23 && t < 31) {
      const p = (t - 23) / 8;
      press = 1 - Math.pow(p, 0.6);
    }

    screen.set(staticBuf);
    drawLever(press);

    if (t >= 16 && t <= 22) {
      const gx = 48, gy = 98;
      for (let k = -4; k <= 4; k++) {
        screen[gy * N + gx + k] = steel[4];
        if (Math.abs(k) < 3) screen[(gy + k) * N + gx] = hex("#ffffff");
      }
    }

    if (t >= 19 && t <= 42) {
      const life = (t - 19) / 23;
      const px = Math.round(37 - life * 17);
      const py = Math.round(98 - Math.sin(life * Math.PI) * 28 + life * 14);
      if (px > 12 && px < 148 && py > 16 && py < 148) {
        const pts = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [0, 3]];
        for (const [dx, dy] of pts) {
          screen[(py + dy) * N + px + dx] = dx + dy > 2 ? paper[2] : paper[4];
        }
        screen[(py - 1) * N + px] = outD;
        screen[py * N + px - 1] = outD;
        screen[(py + 3) * N + px + 1] = outD;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corner_rounder_punch_hi;
}
]);
