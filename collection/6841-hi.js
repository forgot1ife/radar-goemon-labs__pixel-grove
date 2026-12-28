window.pixelBatch("6841-hi",[
function(){
const retro_milk_frother_cup_hi = (() => {
  // ふわふわ泡立て電動ミルクフォーマー　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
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
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const RED = [
    hex("#4d0d1d"), hex("#6b1123"), hex("#8c172b"), hex("#b02135"),
    hex("#cf2e3e"), hex("#e6464f"), hex("#f56969"), hex("#ff968c"), hex("#ffc9bd")
  ];
  const CREAM = [
    hex("#8f826f"), hex("#b0a28c"), hex("#cfc2aa"), hex("#e6dcc6"),
    hex("#f5eee0"), hex("#fffaf0")
  ];
  const STEEL = [
    hex("#36404f"), hex("#505e70"), hex("#6e7e94"), hex("#91a2b8"),
    hex("#b8c8db"), hex("#dce7f2"), hex("#f5faff")
  ];
  const GLASS = [
    hex("#2d526e"), hex("#416f8f"), hex("#5b8fb0"), hex("#7ab2d1"),
    hex("#a2d2e8"), hex("#c9e9f7"), hex("#e6f7ff"), hex("#f7fdff")
  ];
  const MILK = [
    hex("#a5b8cc"), hex("#bccde0"), hex("#d2dfed"), hex("#e6eef7"),
    hex("#f4f8fc"), hex("#ffffff")
  ];
  const FOAM = [
    hex("#9cb2c9"), hex("#b4c7db"), hex("#ccdbe8"), hex("#e0ebf5"),
    hex("#eff5fa"), hex("#f9fcff"), hex("#ffffff")
  ];
  const OUT_DARK = hex("#221526");
  const OUT_RED = hex("#3d0b19");
  const OUT_GLASS = hex("#233b52");
  const OUT_FOAM = hex("#7d97b0");

  function sampleRamp(ramp, val, x, y, amt = 0.42) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    const i = clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1);
    return ramp[i];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }

  // Group IDs: 1=backHandle/pedestal, 2=glassWall, 3=milk, 4=steel/whisk, 5=foam, 6=creamBand, 7=redBody, 9=popFoam
  function fillEllipse(cx, cy, rx, ry, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx;
        const v = (y + 0.5 - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }

  function fillCapsule(x0, y0, x1, y1, r, fn, grp) {
    const minX = Math.max(5, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(size - 6, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(5, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(size - 6, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        let q = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (q < 0) q = 0; else if (q > 1) q = 1;
        const qx = x0 + dx * q, qy = y0 + dy * q;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (len * r);
          const col = fn(x, y, q, side, d / r);
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }

  // Pre-bake static noise map for subtle glass & foam aeration
  const foamNoise = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      foamNoise[y * size + x] = smoothNoise(x * 0.28, y * 0.28) * 0.65 + smoothNoise(x * 0.72 + 11, y * 0.72 - 7) * 0.35;
    }
  }

  // Glass cup geometry constants (right-shifted to balance angled frother handle on left)
  const cx = 92;
  const cupTop = 78;
  const cupBot = 138;

  // Pre-bake static cup back handle & pedestal
  const backBuf = new Uint32Array(size * size);
  const backGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    // Curved clear glass ear handle on right side
    for (let a = -Math.PI * 0.52; a <= Math.PI * 0.52; a += 0.025) {
      const hx = cx + 33.5 + Math.cos(a) * 15.5;
      const hy = 109 + Math.sin(a) * 19.0;
      const sa = Math.sin(a);
      fillEllipse(hx, hy, 5.4, 5.4, (x, y, u, v, d) => {
        const shade = clamp(0.62 - sa * 0.28 - u * 0.22 - v * 0.32 + (d > 0.72 ? -0.25 : 0.08), 0, 1);
        return sampleRamp(GLASS, shade, x, y, 0.35);
      }, 2);
    }
    // Crisp specular arc along outer handle curve
    for (let a = -Math.PI * 0.44; a <= Math.PI * 0.12; a += 0.03) {
      const hx = cx + 35.5 + Math.cos(a) * 15.5;
      const hy = 107.8 + Math.sin(a) * 18.2;
      pset(hx, hy, GLASS[7], 2);
      pset(hx + 1, hy, GLASS[6], 2);
    }
    // Thick molded clear glass pedestal base foot
    fillEllipse(cx, 142.5, 32.5, 8.2, (x, y, u, v, d) => {
      let sh = 0.56 - u * 0.30 - v * 0.38;
      if (d > 0.82 && v > 0.2) sh -= 0.26;
      if (Math.abs(u + 0.35) < 0.22 && v < 0.2) sh += 0.28;
      if (u > 0.45 && v < 0.1) sh += 0.14;
      return sampleRamp(GLASS, clamp(sh, 0, 1), x, y, 0.4);
    }, 2);
    fillEllipse(cx, 139.2, 29.0, 6.2, (x, y, u, v) => {
      let sh = 0.72 - u * 0.26 - v * 0.25 + (hash2(x, y) - 0.5) * 0.08;
      if (u > -0.45 && u < -0.1) sh += 0.2;
      return sampleRamp(GLASS, clamp(sh, 0, 1), x, y, 0.35);
    }, 2);
    // Subtle dark glass refractive base ring line
    fillEllipse(cx, 140.4, 24.5, 4.4, (x, y, u, v, d) => {
      if (d < 0.84) return 0;
      return v > 0 ? GLASS[1] : GLASS[5];
    }, 2);
    backBuf.set(cBuf);
    backGrp.set(gBuf);
  }

  function applyCrease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - size] === gB || sg[i + size] === gB) {
          cBuf[i] = col;
        }
      }
    }
  }

  // Soft 164px foam shading helper with aerated dimples
  function shadeFoam(x, y, u, v, d, puffShift) {
    const nz = Math.sqrt(Math.max(0, 1 - d * d));
    const nVal = foamNoise[y * size + x];
    const fine = hash2(x + 3, y + Math.round(puffShift));
    let l = -0.38 * u - 0.52 * v + 0.68 * nz + (nVal - 0.5) * 0.28;
    // Tiny creamy micro-bubbles & dimples
    if (nVal > 0.78 && fine > 0.58) l -= 0.24;
    if (nVal < 0.22 && v < 0.15) l += 0.16;
    if (d > 0.82 && v > 0.3) l -= 0.18;
    return sampleRamp(FOAM, clamp(l, 0, 1), x, y, 0.45);
  }

  return function(frame = 0) {
    cBuf.set(backBuf);
    gBuf.set(backGrp);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const swirl = t / 12 * Math.PI * 2;
    const milkY = 93 + Math.sin(ph * 2) * 1.6;
    const vib = Math.sin(swirl * 2) * 0.55;

    // 1. Tapered clear glass body with creamy swirling milk inside
    for (let y = cupTop; y <= cupBot; y++) {
      const p = (y - cupTop) / (cupBot - cupTop);
      const hw = 37.5 - p * 9.0 + Math.sin(p * Math.PI) * 1.2;
      const x0 = Math.floor(cx - hw);
      const x1 = Math.ceil(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        const au = Math.abs(u);
        const nV = foamNoise[y * size + x];
        if (au > 0.86) {
          // Outer clear glass wall thickness refraction
          let gSh = u < 0 ? (au > 0.94 ? 0.76 : 0.92) : (au > 0.94 ? 0.16 : 0.44);
          if (y > cupBot - 5) gSh -= 0.16;
          pset(x, y, sampleRamp(GLASS, clamp(gSh, 0, 1), x, y, 0.35), 2);
        } else if (y < milkY) {
          // Upper empty clear glass band
          let gSh = 0.52 - u * 0.18 + (nV - 0.5) * 0.10;
          if (u > -0.74 && u < -0.44) gSh = 0.92;
          else if (u > 0.52 && u < 0.74) gSh = 0.72;
          pset(x, y, sampleRamp(GLASS, clamp(gSh, 0, 1), x, y, 0.32), 2);
        } else {
          // Creamy milk swirling inside glass wall
          const depth = (y - milkY) / (cupBot - milkY);
          const wave = Math.sin(depth * 9.5 + swirl * 0.5 + u * 4.2 + nV * 1.5);
          if (y > cupBot - 6) {
            const gSh = 0.46 - u * 0.24 + (cupBot - y) * 0.04;
            pset(x, y, sampleRamp(GLASS, clamp(gSh, 0, 1), x, y, 0.38), 2);
          } else {
            let mSh = 0.62 - u * 0.36 - depth * 0.14 + wave * 0.10 + (nV - 0.5) * 0.10;
            if (depth < 0.12 && wave > 0.2) mSh += 0.14;
            pset(x, y, sampleRamp(MILK, clamp(mSh, 0, 1), x, y, 0.45), 3);
          }
          // Vertical curved optical glass reflections laid crisp over milk
          if (u > -0.72 && u < -0.57 && y < cupBot - 8) {
            pset(x, y, u < -0.63 ? GLASS[7] : GLASS[6], 2);
          }
          if (u > -0.52 && u < -0.48 && y > cupTop + 10 && y < cupBot - 16) {
            pset(x, y, GLASS[6], 2);
          }
          if (u > 0.59 && u < 0.70 && y > cupTop + 10 && y < cupBot - 12) {
            pset(x, y, u > 0.63 ? GLASS[5] : GLASS[4], 2);
          }
        }
      }
    }

    // 2. Spinning stainless steel coil whisk visible inside swirling creamy milk
    const whiskX = cx - 4.5 + Math.cos(swirl) * 2.4;
    const whiskY = 109.5 + Math.sin(ph * 2) * 1.1;
    const spinRx = 12.8 + Math.cos(swirl) * 1.6;
    // Swirling milky vortex ribbon behind/around whisk
    for (let k = 0; k < 4; k++) {
      const a0 = swirl + k * Math.PI * 0.5;
      for (let s = 0; s < 10; s++) {
        const a = a0 - s * 0.09;
        const vr = 15.5 + s * 0.45;
        const vx = whiskX + Math.cos(a) * vr;
        const vy = whiskY + Math.sin(a) * 4.4 + (s - 4) * 0.4;
        if (Math.abs(vx - cx) < 28) {
          pset(vx, vy, s < 4 ? MILK[5] : GLASS[4], 3);
          pset(vx, vy + 1, s < 3 ? MILK[4] : MILK[2], 3);
        }
      }
    }
    // Coiled whisk ring with individual helical wire highlights
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2 + swirl;
      const sa = Math.sin(a);
      const wx = whiskX + Math.cos(a) * spinRx;
      const wy = whiskY + sa * 4.5;
      const wire = Math.sin(i * 1.8) * 0.6;
      const sh = clamp(sa > 0 ? 0.32 + wire * 0.25 : 0.72 + wire * 0.2, 0, 1);
      fillEllipse(wx, wy + wire, 1.8, 1.8, (x, y) => sampleRamp(STEEL, sh, x, y, 0.3), 4);
    }

    // Shaft entering milk down to whisk
    fillCapsule(60 + vib, 57, whiskX, whiskY, 3.0, (x, y, q, s) => {
      const sh = clamp(0.66 - s * 0.48 + (q < 0.4 ? 0.08 : -0.06), 0, 1);
      return sampleRamp(STEEL, sh, x, y, 0.3);
    }, 4);
    fillCapsule(58.8 + vib, 57, whiskX - 1.2, whiskY, 1.0, () => STEEL[6], 4);

    // 3. Clear molded glass rim ellipse behind foam
    fillEllipse(cx, cupTop, 38.2, 8.6, (x, y, u, v, d) => {
      if (d < 0.80 && v < 0) return GLASS[2];
      const sh = v < 0 ? 0.56 - u * 0.16 : 0.88 - u * 0.18;
      return sampleRamp(GLASS, clamp(sh, 0, 1), x, y, 0.3);
    }, 2);

    // 4. Towering billowing fluffy white milk foam mound
    const puff = Math.sin(ph) * 2.8;
    const puff2 = Math.cos(ph * 2) * 1.9;
    const lobes = [
      [cx - 28.0, 81.5, 10.5, 8.4],
      [cx + 28.5, 82.0, 10.5, 8.2],
      [cx - 22.0, 77.2 - puff2 * 0.45, 14.5, 12.2],
      [cx + 22.8, 77.8 + puff2 * 0.45, 14.2, 11.8],
      [cx - 11.0, 69.5 - puff * 0.65, 18.0, 15.2],
      [cx + 12.5, 70.2 + puff * 0.55, 17.5, 14.6],
      [cx + 0.5, 64.5 - puff, 19.6, 16.5],
      [cx - 4.0, 57.0 - puff * 1.08, 12.0, 9.8],
      [cx, 80.5, 31.8, 9.6]
    ];
    for (const [lx, ly, rx, ry] of lobes) {
      fillEllipse(lx, ly, rx, ry, (x, y, u, v, d) => shadeFoam(x, y, u, v, d, puff), 5);
    }

    // Re-draw upper steel shaft piercing into the foam crown with crisp foam collar
    fillCapsule(60 + vib, 57, 74.5 + Math.cos(swirl) * 0.9, 77.0, 3.2, (x, y, q, s) => {
      const sh = clamp(0.68 - s * 0.52 - q * 0.08, 0, 1);
      return sampleRamp(STEEL, sh, x, y, 0.3);
    }, 4);
    fillCapsule(58.5 + vib, 57, 73.0 + Math.cos(swirl) * 0.9, 76.5, 1.0, () => STEEL[6], 4);
    fillEllipse(74.8 + Math.cos(swirl) * 0.7, 76.5, 8.2, 3.4, (x, y, u, v, d) => shadeFoam(x, y, u, v, d, puff), 5);

    // Delicate glossy micro-bubble pits on top of foam
    const bubbles = [
      [cx - 10, 61 - puff, 3.2], [cx + 12, 66 + puff * 0.4, 2.8],
      [cx + 2, 54 - puff, 2.4], [cx + 22, 74, 2.6], [cx - 20, 73, 2.2]
    ];
    for (const [bx, by, br] of bubbles) {
      fillEllipse(bx, by, br, br * 0.85, (x, y, u, v, d) => {
        if (d > 0.75) return v < 0 ? FOAM[1] : FOAM[6];
        return u < 0 && v < 0 ? FOAM[6] : FOAM[3];
      }, 5);
    }

    // Joyful popping floating white foam puffs
    for (let k = 0; k < 3; k++) {
      const bp = (t / 36 + k * 0.333) % 1;
      if (bp < 0.78) {
        const bx = cx + 12 + k * 9.5 + Math.sin(bp * Math.PI * 2 + k * 1.5) * 3.8;
        const by = 48 - bp * 24.0;
        const br = bp < 0.35 ? 2.4 + bp * 2.8 : Math.max(1.2, 3.6 - (bp - 0.35) * 5.2);
        fillEllipse(bx, by, br, br, (x, y, u, v, d) => {
          const nz = Math.sqrt(Math.max(0, 1 - d * d));
          return sampleRamp(FOAM, clamp(0.68 - 0.3 * u - 0.35 * v + 0.3 * nz, 0, 1), x, y, 0.25);
        }, 9);
      }
    }

    // 5. Retro cherry-red handheld electric milk frother angled upper-left
    const hdx = 59.0 + vib, hdy = 56.5;
    const hux = 34.5 + vib, huy = 27.5;
    // Lower tapered cream ferrule collar
    fillCapsule(hdx + 1.2, hdy + 1.4, hdx - 5.2, hdy - 6.0, 8.2, (x, y, q, s) => {
      const sh = clamp(0.64 - s * 0.48 + (q < 0.2 ? -0.10 : 0.04) + (hash2(x, y) - 0.5) * 0.04, 0, 1);
      return sampleRamp(CREAM, sh, x, y, 0.35);
    }, 6);
    // Cherry-red glossy enameled body capsule
    fillCapsule(hdx - 5.6, hdy - 6.4, hux, huy, 12.8, (x, y, q, s) => {
      let sh = 0.56 - s * 0.52 + (q - 0.5) * 0.14;
      if (s < -0.50 && s > -0.78 && q > 0.12 && q < 0.88) sh += 0.30; // enamel gleam
      if (s > 0.58) sh -= 0.16;
      return sampleRamp(RED, clamp(sh, 0, 1), x, y, 0.38);
    }, 7);
    // Crisp cream vintage racing stripe wrapping around handle waist
    fillCapsule(47.0 + vib, 42.2, 41.2 + vib, 35.4, 13.0, (x, y, q, s) => {
      const rim = q < 0.14 || q > 0.86;
      let sh = 0.62 - s * 0.46 + (rim ? -0.18 : 0.06);
      if (s < -0.45 && !rim) sh += 0.18;
      return sampleRamp(CREAM, clamp(sh, 0, 1), x, y, 0.35);
    }, 6);
    // Brushed steel thumb power toggle button on upper-right side of handle
    fillEllipse(51.5 + vib, 38.2, 4.4, 4.4, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const l = clamp(0.45 - 0.4 * u - 0.48 * v + 0.55 * nz, 0, 1);
      return d > 0.82 ? STEEL[0] : sampleRamp(STEEL, l, x, y, 0.3);
    }, 4);
    // High-gloss curved enamel specular slash on red dome top
    fillCapsule(30.2 + vib, 24.0, 38.2 + vib, 33.4, 1.5, () => RED[8], 7);
    fillEllipse(28.0 + vib, 21.8, 1.9, 1.9, () => hex("#fff4f2"), 7);

    // Subtle crisp glass rim specular highlight dots
    fillEllipse(cx - 33.5, cupTop + 5.0, 3.0, 1.4, () => GLASS[7], 2);
    fillCapsule(cx + 35.2, cupTop + 8.0, cx + 30.8, cupBot - 18.0, 1.0, () => GLASS[6], 2);

    // Selective dark material creases separating touching sub-parts
    applyCrease(OUT_RED, 7, 6);
    applyCrease(OUT_GLASS, 5, 2);
    applyCrease(STEEL[0], 4, 6);
    applyCrease(GLASS[1], 3, 2);

    // Selective tinted outer outline (1px lit top, firmer 2px shadow bottom)
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) {
          if (ng === 9) out[i] = OUT_FOAM;
          else if (ng === 7) out[i] = OUT_RED;
          else if (ng === 2 || ng === 3) out[i] = OUT_GLASS;
          else if (ng === 5) out[i] = y < 62 ? OUT_FOAM : OUT_GLASS;
          else out[i] = OUT_DARK;
        }
      }
    }
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (!out[i] && y > 136 && gBuf[i - size] === 2 && !gBuf[i + size]) {
          out[i] = OUT_GLASS;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return retro_milk_frother_cup_hi;
},
function(){
const brass_ruler_triangle_hi = (() => {
  // 黄金色に輝く真鍮の三角定規　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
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
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const BRASS = [
    hex("#422408"), hex("#5e360c"), hex("#7d4c11"), hex("#9e6516"),
    hex("#bd811e"), hex("#d99f2b"), hex("#edbe42"), hex("#f9d966"),
    hex("#ffeb91"), hex("#fff7cc"), hex("#ffffff")
  ];
  const ENGRAVE_D = hex("#381d07");
  const ENGRAVE_M = hex("#61370d");
  const ENGRAVE_L = hex("#8a5417");
  const OUT_DARK = hex("#2c1908");
  const OUT_MID = hex("#573310");
  const OUT_SPARK = hex("#b07822");

  function sampleBrass(val, x, y, amt = 0.45) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    const i = clamp(Math.floor(val * (BRASS.length - 1) + d * amt), 0, BRASS.length - 1);
    return BRASS[i];
  }

  function edgeDist(px, py, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay;
    const l2 = abx * abx + aby * aby;
    const q = clamp(((px - ax) * abx + (py - ay) * aby) / l2, 0, 1);
    return Math.hypot(px - (ax + abx * q), py - (ay + aby * q));
  }
  function inTri(px, py, a, b, c) {
    const d1 = (px - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (py - b[1]);
    const d2 = (px - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (py - c[1]);
    const d3 = (px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1]);
    return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
  }

  // Outer triangle (peak top-left, right angle bottom-left, tip bottom-right)
  const A = [24.0, 22.0];
  const B = [24.0, 138.0];
  const C = [140.0, 138.0];
  // Inner hollow triangle cutout
  const ia = [49.0, 69.0];
  const ib = [49.0, 114.0];
  const ic = [96.0, 114.0];
  // Extruded solid brass 3D thickness offset down-right
  const tx = 5.2, ty = 6.6;
  const A2 = [A[0] + tx, A[1] + ty];
  const B2 = [B[0] + tx, B[1] + ty];
  const C2 = [C[0] + tx, C[1] + ty];
  const ia2 = [ia[0] + tx * 0.72, ia[1] + ty * 0.72];
  const ib2 = [ib[0] + tx * 0.72, ib[1] + ty * 0.72];
  const ic2 = [ic[0] + tx * 0.72, ic[1] + ty * 0.72];

  // Pre-bake static geometry masks, surface shade, bevel, & brushed texture
  const mask = new Uint8Array(size * size); // 0=empty, 1=side bevel, 2=top face, 3=engrave
  const baseVal = new Float32Array(size * size);
  const edgeRole = new Uint8Array(size * size); // 0=none, 1=lit chamfer, 2=dark chamfer
  const engraveCol = new Uint32Array(size * size);

  // 1. Extruded outer & inner bevel walls
  for (let y = 18; y <= 148; y++) {
    for (let x = 18; x <= 148; x++) {
      const i = y * size + x;
      const px = x + 0.5, py = y + 0.5;
      if (inTri(px, py, A2, B2, C2) && !inTri(px, py, ia2, ib2, ic2)) {
        mask[i] = 1;
        const isBot = py > 138.0;
        const n = smoothNoise(x * 0.2, y * 0.25);
        baseVal[i] = isBot ? (0.10 + n * 0.08) : (0.20 - (x - 24) / 240 + n * 0.08);
      }
      // Inner cutout wall bevel catching recessed antique shadow
      if (inTri(px, py, ia, ib, ic) && !inTri(px, py, ia2, ib2, ic2)) {
        mask[i] = 1;
        const nearLeft = x < 55;
        const n = smoothNoise(x * 0.25, y * 0.25);
        baseVal[i] = nearLeft ? (0.24 + n * 0.09) : (0.12 + n * 0.06);
      }
    }
  }

  // 2. Main flat brushed brass face with smooth chamfers & patina
  for (let y = 20; y <= 140; y++) {
    for (let x = 20; x <= 142; x++) {
      const px = x + 0.5, py = y + 0.5;
      if (!inTri(px, py, A, B, C) || inTri(px, py, ia, ib, ic)) continue;
      const i = y * size + x;
      mask[i] = 2;

      // Directional horizontal lathe brush lines + subtle brass tarnish blotches
      const brush = Math.sin(y * 1.15 + smoothNoise(x * 0.05, y * 0.65) * 2.2) * 0.048;
      const fineLine = (hash2(x >> 2, y) - 0.5) * 0.055;
      const patina = (smoothNoise(x * 0.09 + 3.1, y * 0.09 - 1.7) - 0.5) * 0.09;
      let shade = 0.72 - (x - 24) / 390 - (y - 22) / 410 + brush + fineLine + patina;

      // Slightly darker warm wear near lower corners
      const dOut = Math.min(
        edgeDist(px, py, A[0], A[1], B[0], B[1]),
        edgeDist(px, py, B[0], B[1], C[0], C[1]),
        edgeDist(px, py, C[0], C[1], A[0], A[1])
      );
      const dIn = Math.min(
        edgeDist(px, py, ia[0], ia[1], ib[0], ib[1]),
        edgeDist(px, py, ib[0], ib[1], ic[0], ic[1]),
        edgeDist(px, py, ic[0], ic[1], ia[0], ia[1])
      );

      if (dOut < 3.2 && py < 134.5 && px < 134.5) {
        edgeRole[i] = 1;
        shade += 0.16;
      } else if (dOut < 2.6) {
        edgeRole[i] = 2;
        shade -= 0.14;
      } else if (dIn < 2.8) {
        if (py > 111.0 || (px > 54 && py < 105)) {
          edgeRole[i] = 1;
          shade += 0.14;
        } else {
          edgeRole[i] = 2;
          shade -= 0.14;
        }
      }
      baseVal[i] = clamp(shade, 0.28, 0.92);
    }
  }

  // Helper to engrave crisp pixels with subtle highlight groove beside dark etch
  function etch(x, y, col, highlightRight) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 10 || xi >= size - 10 || yi < 10 || yi >= size - 10) return;
    const i = yi * size + xi;
    if (mask[i] !== 2) return;
    mask[i] = 3;
    engraveCol[i] = col;
    if (highlightRight) {
      const hi = i + 1;
      if (mask[hi] === 2) {
        baseVal[hi] = clamp(baseVal[hi] + 0.14, 0, 0.95);
      }
    }
  }

  // 3. Engraved crisp millimeter ticks along bottom edge (B-C)
  for (let mm = 0; mm <= 40; mm++) {
    const xp = 32 + mm * 2.4;
    if (xp > 128) break;
    const major = mm % 10 === 0;
    const mid = mm % 5 === 0;
    const h = major ? 13 : mid ? 9 : 5;
    for (let k = 0; k < h; k++) {
      etch(xp, 137 - k, k < 2 ? ENGRAVE_D : k < h - 2 ? ENGRAVE_M : ENGRAVE_L, true);
    }
    // Small embossed hash marks above major ticks like stamped digits
    if (major && mm > 0 && mm < 40) {
      etch(xp - 1, 121, ENGRAVE_M, false);
      etch(xp, 121, ENGRAVE_D, false);
      etch(xp + 1, 121, ENGRAVE_M, false);
      etch(xp, 120, ENGRAVE_M, false);
      etch(xp, 122, ENGRAVE_M, false);
    }
  }

  // Engraved crisp millimeter ticks along left edge (A-B)
  for (let mm = 0; mm <= 38; mm++) {
    const yp = 36 + mm * 2.45;
    if (yp > 129) break;
    const major = mm % 10 === 0;
    const mid = mm % 5 === 0;
    const len = major ? 12 : mid ? 8 : 5;
    for (let k = 0; k < len; k++) {
      etch(25 + k, yp, k < 2 ? ENGRAVE_D : k < len - 2 ? ENGRAVE_M : ENGRAVE_L, false);
    }
    if (major && mm > 0 && mm < 36) {
      etch(40, yp - 1, ENGRAVE_M, false);
      etch(40, yp, ENGRAVE_D, false);
      etch(40, yp + 1, ENGRAVE_M, false);
    }
  }

  // Delicate etched protractor arc ticks along lower-right corner & draftsman emblem
  for (let k = 0; k <= 12; k++) {
    const ang = -Math.PI * 0.42 + (k / 12) * Math.PI * 0.36;
    const r0 = 24, r1 = k % 3 === 0 ? 19 : 21;
    for (let s = 0; s <= 6; s++) {
      const rr = r0 + (r1 - r0) * (s / 6);
      etch(128 - Math.cos(ang) * rr, 134 + Math.sin(ang) * rr, ENGRAVE_M, false);
    }
  }
  // Small circular draftsman punch emblem near upper hollow vertex
  for (let a = 0; a < Math.PI * 2; a += 0.25) {
    etch(37 + Math.cos(a) * 5.0, 56 + Math.sin(a) * 5.0, ENGRAVE_M, false);
  }
  etch(37, 56, ENGRAVE_D, true);

  // Subtle decorative inset hairline framing inner triangle
  for (let y = 50; y <= 122; y++) {
    for (let x = 35; x <= 112; x++) {
      const dIn = Math.min(
        edgeDist(x + 0.5, y + 0.5, ia[0], ia[1], ib[0], ib[1]),
        edgeDist(x + 0.5, y + 0.5, ib[0], ib[1], ic[0], ic[1]),
        edgeDist(x + 0.5, y + 0.5, ic[0], ic[1], ia[0], ia[1])
      );
      if (dIn > 5.0 && dIn < 6.0 && mask[y * size + x] === 2) {
        etch(x, y, ENGRAVE_L, false);
      }
    }
  }

  // Static silhouette buffer for quick frame outline rendering
  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  const baseOut = new Uint8Array(size * size); // 1=outer dark, 2=outer top-lit
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size]) {
        baseOut[i] = (y > 134 || x > 134) ? 1 : 2;
      }
    }
  }

  function drawStar(cx, cy, r, col, core) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      const px = xi + d, py = yi + d;
      if (px >= 5 && px < size - 5) {
        const i = yi * size + px;
        cBuf[i] = Math.abs(d) <= 1 ? core : col;
        gBuf[i] = 9;
      }
      if (py >= 5 && py < size - 5) {
        const i = py * size + xi;
        cBuf[i] = Math.abs(d) <= 1 ? core : col;
        gBuf[i] = 9;
      }
    }
    if (r >= 4) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        const i = (yi + dy) * size + (xi + dx);
        cBuf[i] = Math.abs(dx) === 1 ? core : col;
        gBuf[i] = 9;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const sheenPos = 22 + (t / 35) * 246;
    cBuf.fill(0);
    gBuf.fill(0);

    for (let y = 18; y <= 148; y++) {
      const row = y * size;
      for (let x = 18; x <= 148; x++) {
        const i = row + x;
        const m = mask[i];
        if (!m) continue;
        gBuf[i] = m;
        if (m === 3) {
          cBuf[i] = engraveCol[i];
          continue;
        }
        let val = baseVal[i];
        if (m === 2) {
          const diag = x + y * 0.92;
          const d1 = Math.abs(diag - sheenPos);
          const d2 = Math.abs(diag - (sheenPos - 26));
          if (d1 < 9.5) val += 0.42 * (1 - d1 / 9.5);
          else if (d1 < 18.0) val += 0.14 * (1 - (d1 - 9.5) / 8.5);
          if (d2 < 4.5) val += 0.24 * (1 - d2 / 4.5);
          if (edgeRole[i] === 1 && d1 < 18) val += 0.14;
        }
        cBuf[i] = sampleBrass(clamp(val, 0, 1), x, y, 0.42);
      }
    }

    // Crisp gleaming golden sparkles flashing at peak, mid-slope, & tip
    if (t >= 3 && t <= 11) {
      drawStar(24, 22, (t >= 6 && t <= 8) ? 7 : 4, BRASS[8], BRASS[10]);
    }
    if (t >= 15 && t <= 23) {
      drawStar(81, 80, (t >= 18 && t <= 20) ? 7 : 4, BRASS[8], BRASS[10]);
    }
    if (t >= 26 && t <= 33) {
      drawStar(139, 138, (t >= 28 && t <= 30) ? 7 : 4, BRASS[8], BRASS[10]);
    }

    // Output copy with selective tinted outlines
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const sg = gBuf[i - 1] === 9 || gBuf[i + 1] === 9 || gBuf[i - size] === 9 || gBuf[i + size] === 9;
        if (sg) {
          out[i] = OUT_SPARK;
        } else if (baseOut[i]) {
          out[i] = baseOut[i] === 1 ? OUT_DARK : OUT_MID;
        }
      }
    }
    // Slightly firmer bottom drop bevel outline
    for (let y = 138; y < size - 2; y++) {
      const row = y * size;
      for (let x = 22; x < 146; x++) {
        const i = row + x;
        if (!out[i] && mask[i - size] && !mask[i + size]) out[i] = OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_ruler_triangle_hi;
},
function(){
const wooden_magazine_rack_hi = (() => {
  // 帆布張りの木製マガジンラック　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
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
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const WOOD = [
    hex("#361b0e"), hex("#4e2915"), hex("#69391e"), hex("#874d2a"),
    hex("#a66337"), hex("#c27b48"), hex("#d99660"), hex("#ebb582"), hex("#f7d4ac")
  ];
  const CANVAS = [
    hex("#82735b"), hex("#9e8e74"), hex("#b8a88d"), hex("#cfc1a7"),
    hex("#e3d8c2"), hex("#f2ebd8"), hex("#fcf8ee")
  ];
  const STITCH = hex("#6b5a42");
  const BRASS = [hex("#7a5012"), hex("#b07822"), hex("#e3b345"), hex("#fce083"), hex("#fff8cc")];
  const BOOK_Y = [hex("#6e460b"), hex("#996512"), hex("#c4861e"), hex("#e3a834"), hex("#f5c956"), hex("#ffe58a"), hex("#fff5c9")];
  const BOOK_T = [hex("#113c4a"), hex("#195566"), hex("#247185"), hex("#3691a6"), hex("#52b1c2"), hex("#85d0de"), hex("#c7f1f7")];
  const BOOK_R = [hex("#5c131d"), hex("#821d2b"), hex("#ab2d3b"), hex("#cc454d"), hex("#e36766"), hex("#f2968d"), hex("#ffc9bd")];
  const PAGE = [hex("#b0a48c"), hex("#d4cab2"), hex("#ede6d5"), hex("#faf6eb")];
  const OUT_DARK = hex("#261511");
  const OUT_WARM = hex("#45271d");

  function sample(ramp, val, x, y, amt = 0.4) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }

  function fillCapsule(x0, y0, x1, y1, r, fn, grp) {
    const minX = Math.max(5, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(size - 6, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(5, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(size - 6, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        let q = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1);
        const qx = x0 + dx * q, qy = y0 + dy * q;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (len * r);
          const col = fn(x, y, q, side, d / r);
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }

  function fillDisc(cx, cy, r, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - r - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + r + 1));
    const y0 = Math.max(5, Math.floor(cy - r - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + r + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / r, v = (y + 0.5 - cy) / r;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }

  function drawRotBook(cx, cy, hw, hh, ang, fn, grp) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.hypot(hw, hh) + 2;
    const x0 = Math.max(5, Math.floor(cx - pad));
    const x1 = Math.min(size - 6, Math.ceil(cx + pad));
    const y0 = Math.max(5, Math.floor(cy - pad));
    const y1 = Math.min(size - 6, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (Math.abs(lx) <= hw && Math.abs(ly) <= hh) {
          const col = fn(x, y, (lx + hw) / (hw * 2), (ly + hh) / (hh * 2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }

  function shadeWood(x, y, q, s, darkBias) {
    const warp = smoothNoise(x * 0.14, y * 0.14) * 1.4;
    const grain = Math.sin(q * 26.0 + s * 3.8 + warp) * 0.085 + (hash2(x, y) - 0.5) * 0.04;
    const val = clamp(0.62 - s * 0.44 + darkBias + grain, 0, 1);
    return sample(WOOD, val, x, y, 0.42);
  }

  // Pre-bake static back wooden X-legs, back rails & rear canvas sling
  const backBuf = new Uint32Array(size * size);
  const backGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    // Back X-legs
    fillCapsule(24, 56, 94, 140, 5.4, (x, y, q, s) => shadeWood(x, y, q, s, -0.18), 1);
    fillCapsule(96, 56, 26, 140, 5.4, (x, y, q, s) => shadeWood(x, y, q, s, -0.22), 1);
    // Rear top canvas suspension rail
    fillCapsule(23, 55, 118, 55, 4.9, (x, y, q, s) => shadeWood(x, y, q, s, -0.06), 1);
    // Lower horizontal cross dowel bar
    fillCapsule(40, 120, 130, 120, 4.5, (x, y, q, s) => shadeWood(x, y, q, s, -0.24), 1);
    // Rear hanging canvas sling sheet behind the books
    for (let y = 57; y <= 106; y++) {
      const p = (y - 57) / 49;
      for (let x = 35; x <= 122; x++) {
        const weave = (((x + y) & 1) ? 0.04 : -0.04) + (hash2(x, y) - 0.5) * 0.03;
        const fold = Math.sin((x - 35) * 0.19) * 0.10;
        const val = clamp(0.28 - p * 0.14 + fold + weave, 0, 1);
        pset(x, y, sample(CANVAS, val, x, y, 0.35), 2);
      }
    }
    backBuf.set(cBuf);
    backGrp.set(gBuf);
  }

  // Pre-bake static front wooden X-frame legs, front rail, brass rivet, turned finials
  const frontBuf = new Uint32Array(size * size);
  const frontGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    // Front wooden X-legs in rich honey-oak/walnut
    fillCapsule(134, 141, 41, 79, 5.6, (x, y, q, s) => shadeWood(x, y, q, s, 0.02), 7);
    fillCapsule(41, 141, 134, 79, 5.6, (x, y, q, s) => shadeWood(x, y, q, s, 0.05), 7);
    // Front top wooden rail holding canvas pocket
    fillCapsule(36, 79, 138, 79, 5.2, (x, y, q, s) => shadeWood(x, y, q, s, 0.08), 7);
    // Turned wooden end finial knobs
    fillDisc(33, 79, 6.4, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      return sample(WOOD, clamp(0.45 - 0.38 * u - 0.42 * v + 0.46 * nz, 0, 1), x, y, 0.38);
    }, 7);
    fillDisc(141, 79, 6.4, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      return sample(WOOD, clamp(0.45 - 0.38 * u - 0.42 * v + 0.46 * nz, 0, 1), x, y, 0.38);
    }, 7);
    // Central antique brass pivot rivet bolt
    fillDisc(87.5, 110.0, 5.2, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      if (d > 0.78) return v > 0 ? BRASS[0] : BRASS[2];
      return sample(BRASS, clamp(0.42 - 0.35 * u - 0.45 * v + 0.55 * nz, 0, 1), x, y, 0.3);
    }, 8);
    // Flat grounded leg foot caps
    fillCapsule(36, 143, 46, 143, 2.2, () => WOOD[1], 7);
    fillCapsule(129, 143, 139, 143, 2.2, () => WOOD[1], 7);
    frontBuf.set(cBuf);
    frontGrp.set(gBuf);
  }

  function applyCrease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - size] === gB || sg[i + size] === gB) cBuf[i] = col;
      }
    }
  }

  return function(frame = 0) {
    cBuf.set(backBuf);
    gBuf.set(backGrp);

    const t = ((frame | 0) % 40 + 40) % 40;
    const ph = t / 40 * Math.PI * 2;
    const sway1 = Math.sin(ph) * 0.04;
    const sway2 = Math.sin(ph + 1.1) * 0.05;
    const sway3 = Math.sin(ph + 2.2) * 0.035;
    const breath = Math.sin(ph * 2) * 1.1;

    // 1. Three colorful picture books nestled inside the sling
    // Tall mustard-yellow storybook in back-right
    drawRotBook(102, 51 + breath * 0.4, 21.0, 33.5, -0.04 + sway1, (x, y, u, v) => {
      if (u > 0.88) return (v * 32 | 0) % 2 ? PAGE[1] : PAGE[3];
      if (u < 0.09) return BOOK_Y[1];
      if (v > 0.14 && v < 0.25 && u > 0.20 && u < 0.80) return PAGE[3];
      if (v > 0.18 && v < 0.21 && u > 0.27 && u < 0.72) return BOOK_Y[1];
      if (Math.hypot(u - 0.50, v - 0.46) < 0.15) return BOOK_Y[6];
      const tex = (hash2(x, y) - 0.5) * 0.08 + smoothNoise(x * 0.25, y * 0.25) * 0.06;
      return sample(BOOK_Y, clamp(0.68 - u * 0.24 - v * 0.14 + tex, 0, 1), x, y, 0.36);
    }, 3);

    // Teal-blue botanical picture book in middle-left
    drawRotBook(62.5, 55.5 - breath * 0.3, 21.8, 32.2, -0.10 + sway2, (x, y, u, v) => {
      if (u > 0.88) return (v * 30 | 0) % 2 ? PAGE[1] : PAGE[3];
      if (u < 0.09) return BOOK_T[1];
      const dx = u - 0.48, dy = v - 0.32;
      if (Math.hypot(dx, dy) < 0.14) return PAGE[3];
      if (Math.hypot(dx + 0.06, dy - 0.04) < 0.12) return BOOK_T[4];
      if (v > 0.51 && v < 0.56 && u > 0.22 && u < 0.76) return BOOK_T[5];
      if (v > 0.60 && v < 0.64 && u > 0.29 && u < 0.68) return BOOK_T[6];
      const tex = (hash2(x, y) - 0.5) * 0.08;
      return sample(BOOK_T, clamp(0.68 - u * 0.22 - v * 0.16 + tex, 0, 1), x, y, 0.38);
    }, 4);

    // Coral-red cozy storybook leaning in front
    drawRotBook(83.5, 65.5 + breath * 0.5, 22.8, 29.6, 0.055 + sway3, (x, y, u, v) => {
      if (u > 0.88) return (v * 28 | 0) % 2 ? PAGE[1] : PAGE[3];
      if (u < 0.10) return BOOK_R[1];
      if (u > 0.20 && u < 0.79 && v > 0.15 && v < 0.33) return PAGE[3];
      if (u > 0.27 && u < 0.72 && v > 0.21 && v < 0.26) return BOOK_R[1];
      if (Math.hypot(u - 0.49, v - 0.48) < 0.11) return BOOK_Y[5];
      const tex = (hash2(x, y) - 0.5) * 0.08 + smoothNoise(x * 0.22, y * 0.22) * 0.06;
      return sample(BOOK_R, clamp(0.68 - u * 0.24 - v * 0.12 + tex, 0, 1), x, y, 0.36);
    }, 5);

    // 2. Front woven cream natural canvas sling pocket with soft folds & hem stitching
    for (let x = 42; x <= 132; x++) {
      const fx = (x - 42) / 90;
      const topY = 82 + Math.sin(fx * Math.PI) * 3.0;
      const botY = 119 + Math.sin(fx * Math.PI) * (12.0 + breath * 1.3);
      const tInt = Math.round(topY), bInt = Math.round(botY);
      for (let y = tInt; y <= bInt; y++) {
        const fy = (y - topY) / Math.max(1, botY - topY);
        const warp = (x & 1) === 0 ? 0.032 : -0.032;
        const weft = (y & 1) === 0 ? 0.024 : -0.024;
        const drape = Math.sin(fx * Math.PI * 3.0 + 0.5) * 0.14;
        const noise = (smoothNoise(x * 0.24, y * 0.24) - 0.5) * 0.08;
        let sh = 0.72 - fy * 0.42 + drape + warp + weft + noise;
        if (y <= tInt + 3) {
          pset(x, y, sample(CANVAS, clamp(0.92 - (y - tInt) * 0.08 + warp, 0, 1), x, y, 0.3), 6);
        } else if (y >= tInt + 7 && y <= tInt + 8 && (x % 6 < 4)) {
          pset(x, y, STITCH, 6);
        } else if (y >= bInt - 4) {
          pset(x, y, sample(CANVAS, clamp(0.18 + (bInt - y) * 0.06, 0, 1), x, y, 0.35), 6);
        } else {
          pset(x, y, sample(CANVAS, clamp(sh, 0, 1), x, y, 0.4), 6);
        }
      }
    }
    // Cute teal woven linen brand tag stitched on right edge of canvas pocket
    for (let y = 92; y <= 103; y++) {
      for (let x = 117; x <= 125; x++) {
        const mid = (y === 97 || y === 98) && x >= 119 && x <= 123;
        pset(x, y, mid ? CANVAS[6] : sample(BOOK_T, 0.48 - (x - 117) * 0.03, x, y, 0.25), 6);
      }
    }

    // 3. Composite pre-baked front wooden X-frame legs over canvas pocket
    for (let i = 0; i < size * size; i++) {
      if (frontBuf[i]) {
        cBuf[i] = frontBuf[i];
        gBuf[i] = frontGrp[i];
      }
    }

    // Subtle crisp dark creases separating books, canvas, & legs
    applyCrease(OUT_DARK, 5, 4);
    applyCrease(OUT_DARK, 4, 3);
    applyCrease(WOOD[1], 6, 7);

    // Sunlit warm floating dust mote
    if (t % 20 < 15) {
      const mx = 122 + Math.sin(ph) * 6.0;
      const my = 36 + Math.cos(ph * 2) * 5.0;
      fillDisc(mx, my, 1.8, () => BOOK_Y[6], 9);
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) {
          out[i] = ng === 9 ? BRASS[2] : (y < 46 ? OUT_WARM : OUT_DARK);
        }
      }
    }
    for (let y = 136; y < size - 2; y++) {
      const row = y * size;
      for (let x = 32; x < 144; x++) {
        const i = row + x;
        if (!out[i] && gBuf[i - size] && !gBuf[i + size]) out[i] = OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_magazine_rack_hi;
},
function(){
const glass_crookes_radiometer_hi = (() => {
  // 光で回るガラスのラジオメーター　12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const GLASS = [
    hex("#36607d"), hex("#4c7d9e"), hex("#669ec2"), hex("#85bddb"),
    hex("#a8d7ed"), hex("#c9ecfa"), hex("#e4f6ff"), hex("#f5fcff"), hex("#ffffff")
  ];
  const BASE = [
    hex("#1e354a"), hex("#2e4f6b"), hex("#416a8c"), hex("#5c8ab0"),
    hex("#7faecf"), hex("#a9cfe8"), hex("#d4edfa"), hex("#f0faff")
  ];
  const STEEL = [hex("#343c4a"), hex("#4f5a6e"), hex("#717f96"), hex("#99a8bd"), hex("#c6d4e3"), hex("#edf5fc"), hex("#ffffff")];
  const BLACK_V = [hex("#0e0f17"), hex("#1b1c29"), hex("#2b2c3d"), hex("#3e4054"), hex("#575970")];
  const WHITE_V = [hex("#8fa1b5"), hex("#aec0d4"), hex("#ccdaea"), hex("#e6eff7"), hex("#f7fbff"), hex("#ffffff")];
  const GOLD = hex("#ffeb99");
  const OUT_DARK = hex("#182838");
  const OUT_SPARK = hex("#a17d22");

  function sample(ramp, val, x, y, amt = 0.36) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function fillEllipse(cx, cy, rx, ry, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, col, grp, w = 1.0) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      const px = x0 + dx * q, py = y0 + dy * q;
      if (w <= 1.1) pset(px, py, col, grp);
      else fillEllipse(px, py, w * 0.5, w * 0.5, () => col, grp);
    }
  }
  function fillPoly(pts, fn, grp) {
    let minY = size, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.max(5, Math.floor(minY)); y <= Math.min(size - 6, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(5, Math.ceil(xs[k])); x <= Math.min(size - 6, Math.floor(xs[k + 1])); x++) {
          const col = fn(x, y);
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function drawStar(cx, cy, r, col, core) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      if (xi + d >= 5 && xi + d < size - 5) pset(xi + d, yi, Math.abs(d) <= 1 ? core : col, 9);
      if (yi + d >= 5 && yi + d < size - 5) pset(xi, yi + d, Math.abs(d) <= 1 ? core : col, 9);
    }
    if (r >= 4) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pset(xi + dx, yi + dy, core, 9);
    }
  }

  const cx = 82, cy = 65.5, R = 44.5;

  // Pre-bake static flared molded blue-glass pedestal, neck collar, crown tip & glass sphere backdrop
  const backBuf = new Uint32Array(size * size);
  const backGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    // Flared molded glass pedestal bottom oval
    fillEllipse(cx, 140.5, 32.5, 7.6, (x, y, u, v, d) => {
      let sh = 0.50 - u * 0.32 - v * 0.38;
      if (d > 0.85 && v > 0.1) sh -= 0.25;
      if (u > -0.45 && u < -0.1) sh += 0.24;
      return sample(BASE, clamp(sh, 0, 1), x, y, 0.36);
    }, 1);
    // Sculpted flared pedestal shaft with stepped rings
    for (let y = 107; y <= 139; y++) {
      const p = (y - 107) / 32;
      const hw = 14.0 + p * p * 18.2 + (y === 112 || y === 121 ? 1.8 : 0);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        let sh = 0.50 - u * 0.44 + (hash2(x, y) - 0.5) * 0.04;
        if (u < -0.58 && u > -0.78) sh += 0.26;
        if (y === 112 || y === 121 || y === 122) sh += (u < 0 ? 0.26 : -0.22);
        pset(x, y, sample(BASE, clamp(sh, 0, 1), x, y, 0.38), 1);
      }
    }
    // Delicate upper neck collar ring
    fillEllipse(cx, 107.0, 17.6, 5.2, (x, y, u, v) => {
      const sh = v < 0 ? 0.84 - u * 0.22 : 0.28 - u * 0.24;
      return sample(BASE, clamp(sh, 0, 1), x, y, 0.34);
    }, 1);
    // Spherical clear borosilicate glass bulb backdrop
    fillEllipse(cx, cy, R, R, (x, y, u, v, d) => {
      const rim = d > 0.90;
      const innerRim = d > 0.80;
      let sh = 0.62 - u * 0.16 - v * 0.18;
      if (rim) sh = (u < -0.1 && v < -0.1) ? 0.72 : 0.14;
      else if (innerRim) sh = (u < 0.05 && v < 0.05) ? 0.90 : 0.34;
      else if (u < -0.28 && v < -0.22) sh = 0.78;
      else if (u > 0.35 && v > 0.25) sh = 0.40;
      return sample(GLASS, clamp(sh, 0, 1), x, y, 0.38);
    }, 2);
    // Inner tapered glass mounting tube rising from base into bulb center
    for (let y = 85; y <= 106; y++) {
      const p = (y - 85) / 21;
      const hw = 3.8 + p * 5.0;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const sh = clamp(0.54 - u * 0.42 + (u < -0.45 ? 0.28 : 0), 0, 1);
        pset(x, y, sample(GLASS, sh, x, y, 0.3), 2);
      }
    }
    // Crown glass tip finial knob atop bulb
    fillEllipse(cx, 20.5, 6.8, 5.2, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      return sample(GLASS, clamp(0.45 - 0.3 * u - 0.42 * v + 0.55 * nz, 0, 1), x, y, 0.32);
    }, 2);
    backBuf.set(cBuf);
    backGrp.set(gBuf);
  }

  return function(frame = 0) {
    cBuf.set(backBuf);
    gBuf.set(backGrp);

    const t = ((frame | 0) % 32 + 32) % 32;
    const spin = t / 32 * Math.PI * 2 + 0.52;

    const items = [];
    for (let i = 0; i < 4; i++) {
      const ang = spin + i * Math.PI * 0.5;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      items.push({ ca, sa, z: sa });
    }
    const backVanes = items.filter(v => v.z < 0).sort((a, b) => a.z - b.z);
    const frontVanes = items.filter(v => v.z >= 0).sort((a, b) => a.z - b.z);

    function drawVane(v) {
      const armX = cx + v.ca * 27.6;
      const armY = 66.5 + v.sa * 6.8;
      // Thin steel spoke arm
      drawLine(cx, 63.5, armX, armY, v.z >= 0 ? STEEL[4] : STEEL[1], 3, 1.8);
      const showWhite = v.ca >= 0;
      const wHalf = Math.max(2.6, Math.abs(v.sa) * 10.6);
      const tilt = v.ca * 3.2;
      const pts = [
        [armX, armY - 12.6],
        [armX + wHalf, armY - tilt],
        [armX, armY + 12.6],
        [armX - wHalf, armY + tilt]
      ];
      const pal = showWhite ? WHITE_V : BLACK_V;
      fillPoly(pts, (x, y) => {
        const ly = (y - armY) / 12.6;
        const lx = (x - armX) / wHalf;
        const facing = Math.abs(v.sa);
        let sh = 0.25 + facing * 0.56 - ly * 0.16 - lx * 0.12 + (hash2(x, y) - 0.5) * 0.06;
        return sample(pal, clamp(sh, 0, 1), x, y, 0.34);
      }, 3);
      // Crisp beveled rim border on diamond plate
      const darkRim = showWhite ? STEEL[2] : BLACK_V[3];
      const litRim = showWhite ? WHITE_V[5] : BLACK_V[4];
      drawLine(pts[0][0], pts[0][1], pts[1][0], pts[1][1], darkRim, 3, 1.0);
      drawLine(pts[1][0], pts[1][1], pts[2][0], pts[2][1], darkRim, 3, 1.0);
      drawLine(pts[2][0], pts[2][1], pts[3][0], pts[3][1], litRim, 3, 1.0);
      drawLine(pts[3][0], pts[3][1], pts[0][0], pts[0][1], litRim, 3, 1.0);
      // Subtle specular pip when silvered face turns into light
      if (showWhite && Math.abs(v.sa) > 0.5) {
        fillEllipse(armX - 1, armY - 2.5, 2.0, 2.4, () => WHITE_V[5], 3);
      }
    }

    for (const v of backVanes) drawVane(v);

    // Central upright steel needle spindle & conical glass pivot bearing cap
    drawLine(cx, 52, cx, 89, STEEL[2], 3, 3.0);
    drawLine(cx - 0.8, 56, cx - 0.8, 86, STEEL[5], 3, 1.2);
    fillEllipse(cx, 55.8, 4.4, 5.2, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      return sample(STEEL, clamp(0.46 - 0.34 * u - 0.44 * v + 0.54 * nz, 0, 1), x, y, 0.32);
    }, 3);

    for (const v of frontVanes) drawVane(v);

    // Crisp sweeping borosilicate glass surface specular arcs overlaid over front of bulb
    for (let a = Math.PI * 0.96; a <= Math.PI * 1.44; a += 0.025) {
      const gx = cx + Math.cos(a) * 33.4;
      const gy = cy + Math.sin(a) * 33.4;
      fillEllipse(gx, gy, 2.2, 2.2, () => GLASS[8], 2);
      pset(gx + 3.2, gy + 2.2, GLASS[6], 2);
    }
    // Soft secondary lower-right refraction bounce crescent
    for (let a = Math.PI * 0.12; a <= Math.PI * 0.38; a += 0.03) {
      const gx = cx + Math.cos(a) * 35.8;
      const gy = cy + Math.sin(a) * 35.8;
      fillEllipse(gx, gy, 1.3, 1.3, () => GLASS[7], 2);
    }
    fillEllipse(cx - 24, cy - 26, 2.6, 2.0, () => GLASS[8], 2);
    fillEllipse(cx + 21, cy + 27, 2.2, 2.2, () => GOLD, 2);

    // Twinkling sunlight sparkles outside upper-left dome & right shoulder
    const spA = t % 16;
    if (spA < 11) {
      drawStar(33, 27, (spA >= 3 && spA <= 6) ? 7 : 4, GOLD, hex("#ffffff"));
    } else {
      drawStar(33, 27, 2, GOLD, hex("#ffffff"));
    }
    if ((t + 8) % 16 < 9) {
      drawStar(130, 41, 5, GLASS[6], GOLD);
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) out[i] = ng === 9 ? OUT_SPARK : OUT_DARK;
      }
    }
    for (let y = 140; y < size - 2; y++) {
      const row = y * size;
      for (let x = 46; x < 118; x++) {
        const i = row + x;
        if (!out[i] && gBuf[i - size] && !gBuf[i + size]) out[i] = OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return glass_crookes_radiometer_hi;
},
function(){
const compact_label_scanner_hi = (() => {
  // 赤い光を放つ卓上バーコード台　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const WHITE = [
    hex("#727f94"), hex("#91a0b5"), hex("#b0bfd1"), hex("#cbd6e3"),
    hex("#e1e9f2"), hex("#f2f6fa"), hex("#fafcfe"), hex("#ffffff")
  ];
  const DARK = [
    hex("#121721"), hex("#1c2330"), hex("#283142"), hex("#384459"),
    hex("#4d5b73"), hex("#697891"), hex("#8c9bb3")
  ];
  const STEEL = [hex("#454f5e"), hex("#626e80"), hex("#8694a8"), hex("#aebbd0"), hex("#d2deed"), hex("#f2f7fc")];
  const RED = [hex("#6b0c1f"), hex("#9e112b"), hex("#d11938"), hex("#f23850"), hex("#ff697a"), hex("#ffadb8"), hex("#ffe6eb")];
  const GREEN = [hex("#095932"), hex("#0e8048"), hex("#19ad61"), hex("#3ed47e"), hex("#7dffb2"), hex("#c7ffe0"), hex("#f0fff6")];
  const OUT_DARK = hex("#1b1f2e");

  function sample(ramp, val, x, y, amt = 0.36) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function fillEllipse(cx, cy, rx, ry, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function fillRRect(x0, y0, w, h, r, fn, grp) {
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    const sx = Math.max(5, Math.floor(x0)), ex = Math.min(size - 6, Math.ceil(x0 + w));
    const sy = Math.max(5, Math.floor(y0)), ey = Math.min(size - 6, Math.ceil(y0 + h));
    for (let y = sy; y <= ey; y++) {
      for (let x = sx; x <= ex; x++) {
        const px = x + 0.5, py = y + 0.5;
        const dx = Math.max(Math.abs(px - cx) - hw, 0);
        const dy = Math.max(Math.abs(py - cy) - hh, 0);
        if (Math.hypot(dx, dy) <= r) {
          const col = fn(x, y, (px - x0) / w, (py - y0) / h);
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function fillCapsule(x0, y0, x1, y1, r, fn, grp) {
    const minX = Math.max(5, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(size - 6, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(5, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(size - 6, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const q = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1);
        const qx = x0 + dx * q, qy = y0 + dy * q;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (len * r);
          const col = fn(x, y, q, side, d / r);
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, col, grp, w = 1.0) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      if (w <= 1.1) pset(x0 + dx * q, y0 + dy * q, col, grp);
      else fillEllipse(x0 + dx * q, y0 + dy * q, w * 0.5, w * 0.5, () => col, grp);
    }
  }
  function drawStar(cx, cy, r, col, core, grp) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      if (xi + d >= 5 && xi + d < size - 5) pset(xi + d, yi, Math.abs(d) <= 1 ? core : col, grp);
      if (yi + d >= 5 && yi + d < size - 5) pset(xi, yi + d, Math.abs(d) <= 1 ? core : col, grp);
    }
  }

  // Pre-bake static housing, base plate, power cable, metal neck & side louvers
  const bodyBuf = new Uint32Array(size * size);
  const bodyGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    // Tucked rear dark rubber power cable curving toward lower-left
    for (let i = 0; i <= 32; i++) {
      const p = i / 32;
      const cx = 42 - p * 22.0;
      const cy = 122 + Math.sin(p * Math.PI * 1.1) * 9.5 + p * 6.5;
      fillEllipse(cx, cy, 3.8, 3.8, (x, y, u, v, d) => {
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        return sample(DARK, clamp(0.35 - 0.25 * u - 0.35 * v + 0.35 * nz, 0, 1), x, y, 0.3);
      }, 1);
    }
    // Sturdy weighted dark-slate oval base plate
    fillEllipse(58, 130.5, 36.0, 11.8, (x, y, u, v, d) => {
      let sh = 0.24 - u * 0.20 - v * 0.22;
      if (d > 0.85 && v > 0.2) sh -= 0.14;
      return sample(DARK, clamp(sh, 0, 1), x, y, 0.35);
    }, 1);
    fillEllipse(58, 125.0, 35.2, 10.6, (x, y, u, v) => {
      const sh = clamp(0.56 - u * 0.30 - v * 0.34 + (hash2(x, y) - 0.5) * 0.04, 0, 1);
      return sample(DARK, sh, x, y, 0.35);
    }, 1);
    // Brushed steel collar ring on base top
    fillEllipse(54.5, 120.5, 12.6, 5.0, (x, y, u, v) => sample(STEEL, clamp(0.58 - u * 0.32 - v * 0.36, 0, 1), x, y, 0.3), 2);
    // Brushed aluminum angled hinge neck
    fillCapsule(53.5, 118.0, 48.0, 81.0, 9.2, (x, y, q, s) => {
      return sample(STEEL, clamp(0.62 - s * 0.50 + q * 0.08 + (hash2(x, y) - 0.5) * 0.03, 0, 1), x, y, 0.3);
    }, 2);
    fillEllipse(48.5, 84.5, 8.2, 5.8, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      return sample(DARK, clamp(0.45 - 0.32 * u - 0.4 * v + 0.45 * nz, 0, 1), x, y, 0.3);
    }, 2);

    // Compact rounded ivory-white ABS scanner head housing
    fillRRect(27, 36, 56, 60, 16, (x, y, u, v) => {
      let sh = 0.78 - u * 0.34 - v * 0.38 + (hash2(x, y) - 0.5) * 0.03;
      if (v < 0.16 && u < 0.75) sh += 0.18;
      if (u > 0.78 || v > 0.78) sh -= 0.22;
      return sample(WHITE, clamp(sh, 0, 1), x, y, 0.35);
    }, 3);
    // Top angled visor brow overhang
    fillRRect(38, 32, 52, 24, 9, (x, y, u, v) => {
      const sh = clamp(0.92 - v * 0.38 - u * 0.12 + (hash2(x, y) - 0.5) * 0.02, 0, 1);
      return sample(WHITE, sh, x, y, 0.3);
    }, 3);
    // Molded cooling louver vents on left housing flank
    for (const vy of [66, 73, 80]) {
      drawLine(34, vy, 47, vy, WHITE[0], 3, 2.2);
      drawLine(34, vy + 2.0, 47, vy + 2.0, WHITE[6], 3, 1.0);
    }
    // Recessed dark-slate angled front bezel
    for (let y = 43; y <= 92; y++) {
      const p = (y - 43) / 49;
      const xL = 65 - p * 8.0;
      const xR = 92 - p * 5.8;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const u = (x - xL) / (xR - xL);
        let sh = 0.12;
        if (y <= 45 || y >= 90 || u < 0.13) sh = 0.54;
        else if (u > 0.86) sh = 0.30;
        pset(x, y, sample(DARK, sh, x, y, 0.28), 4);
      }
    }
    // Subtle creases separating major parts
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        if (sg[i] === 4 && (sg[i - 1] === 3 || sg[i + 1] === 3 || sg[i - size] === 3 || sg[i + size] === 3)) cBuf[i] = OUT_DARK;
        if (sg[i] === 2 && (sg[i - 1] === 1 || sg[i + 1] === 1 || sg[i - size] === 1 || sg[i + size] === 1)) cBuf[i] = DARK[0];
      }
    }
    bodyBuf.set(cBuf);
    bodyGrp.set(gBuf);
  }

  return function(frame = 0) {
    cBuf.set(bodyBuf);
    gBuf.set(bodyGrp);

    const t = ((frame | 0) % 40 + 40) % 40;
    const isScan = t <= 20;
    const isBeep = t >= 21 && t <= 30;
    const scanSweep = Math.sin(t / 20 * Math.PI * 2) * 8.6;

    // 1. Inner recessed smoked-glass optical scan lens panel
    for (let y = 59; y <= 85; y++) {
      const p = (y - 59) / 26;
      const xL = 69.5 - p * 3.2;
      const xR = 86.5 - p * 2.2;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let col = isBeep ? GREEN[0] : (isScan ? RED[0] : DARK[0]);
        if (isScan) {
          const dist = Math.abs(y - (72 + scanSweep * 0.4));
          if (dist < 2.2) col = RED[5];
          else if (dist < 5.0) col = RED[2];
        } else if (isBeep) {
          const dist = Math.abs(y - 72);
          if (dist < 3.0) col = GREEN[5];
          else if (dist < 6.5) col = GREEN[2];
        }
        // Soft glass diagonal reflection streak
        if ((x - xL) * 0.8 + (y - 59) * 0.3 < 6 && !isScan && !isBeep) col = DARK[2];
        pset(x, y, col, 4);
      }
    }
    // Crisp glowing diode bar inside scanner optics
    const barY = isScan ? 72 + scanSweep * 0.36 : 72;
    drawLine(68.2, barY, 85.0, barY, isBeep ? GREEN[6] : isScan ? RED[6] : RED[2], 4, 2.0);

    // 2. Status LED strip perched along top brow
    const ledBase = isBeep ? GREEN[3] : (isScan ? RED[3] : RED[1]);
    const ledCore = isBeep ? GREEN[6] : (isScan ? RED[5] : RED[2]);
    fillRRect(56, 36.5, 25, 4.5, 2, (x, y, u) => (u > 0.16 && u < 0.84) ? ledCore : ledBase, 5);

    // 3. Laser scan beam / emerald green beep chime / standby pulse
    if (isScan) {
      const ext = Math.min(1, t / 4) * (t > 17 ? (21 - t) / 4 : 1);
      const len = 28 + ext * 31;
      const byMid = 73.0 + scanSweep;
      // Soft wide translucent-feel inner glow dashes behind laser core
      for (let dx = 1; dx <= len; dx++) {
        const px = 87 + dx;
        const p = dx / len;
        const ly = byMid + p * 5.2;
        if ((dx & 1) === 0 && p > 0.12) {
          pset(px, ly - 1.5, RED[2], 10);
          pset(px, ly + 1.5, RED[2], 10);
        }
        pset(px, ly, p < 0.72 ? RED[6] : RED[4], 10);
        pset(px, ly + 0.8, p < 0.65 ? RED[4] : RED[2], 10);
      }
      // Laser scan fan brackets framing target spot
      const tx = 87 + len, ty = byMid + 5.2;
      for (let dy = -14; dy <= 14; dy++) {
        if (Math.abs(dy) <= 9 || Math.abs(dy) >= 13) {
          pset(tx, ty + dy, Math.abs(dy) <= 2 ? RED[6] : RED[3], 10);
          pset(tx + 1, ty + dy, Math.abs(dy) <= 2 ? RED[4] : RED[2], 10);
        }
      }
      if (t % 6 < 4) drawStar(tx, ty, 5, RED[4], RED[6], 10);
    } else if (isBeep) {
      const bp = (t - 21) / 9;
      drawStar(68.5, 27.5, bp < 0.45 ? 7 : 4, GREEN[4], GREEN[6], 11);
      if (bp < 0.9) {
        for (let a = -0.92; a <= 0.45; a += 0.10) {
          const r1 = 23 + bp * 25;
          fillEllipse(77 + Math.cos(a) * r1, 48 + Math.sin(a) * r1, 1.3, 1.3, () => GREEN[4], 11);
          if (bp > 0.22) {
            const r2 = 14 + bp * 19;
            fillEllipse(77 + Math.cos(a) * r2, 48 + Math.sin(a) * r2, 1.2, 1.2, () => GREEN[6], 11);
          }
        }
      }
      const gxEnd = 96 + (1 - bp) * 38;
      for (let px = 88; px <= gxEnd; px++) {
        if ((px % 3) !== 2 || px < 102) {
          pset(px, 74, GREEN[5], 11);
          pset(px, 75, GREEN[3], 11);
        }
      }
      drawStar(gxEnd, 74.5, 5, GREEN[3], GREEN[6], 11);
    } else {
      const p = (t - 31) / 8;
      for (let dx = 2; dx <= 20 + p * 18; dx += 4) {
        fillEllipse(87 + dx, 74.5, 1.3, 1.3, () => RED[3], 10);
      }
    }

    // Selective tinted outline (red glow around laser, green around chime, dark around housing)
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) {
          if (ng === 10) out[i] = RED[2];
          else if (ng === 11) out[i] = GREEN[2];
          else out[i] = OUT_DARK;
        }
      }
    }
    for (let y = 136; y < size - 2; y++) {
      const row = y * size;
      for (let x = 22; x < 98; x++) {
        const i = row + x;
        if (!out[i] && gBuf[i - size] === 1 && !gBuf[i + size]) out[i] = OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return compact_label_scanner_hi;
},
function(){
const vintage_park_lamp_green_hi = (() => {
  // 深緑のクラシカルな公園街灯　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const IRON = [
    hex("#0e211b"), hex("#17332a"), hex("#224a3c"), hex("#2f614f"),
    hex("#427d65"), hex("#5e9e81"), hex("#85c2a4"), hex("#b5e3ca")
  ];
  const BRASS = [hex("#6b4410"), hex("#9c681c"), hex("#cf932d"), hex("#f0be4d"), hex("#ffe68f"), hex("#fff8d4")];
  const AMBER = [hex("#8f380e"), hex("#ba5614"), hex("#e37e1c"), hex("#faa82d"), hex("#ffcf59"), hex("#ffeb99"), hex("#fffbd6")];
  const OUT_DARK = hex("#101c17");
  const OUT_HALO = hex("#a67028");

  function sample(ramp, val, x, y, amt = 0.36) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function fillDisc(cx, cy, r, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - r - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + r + 1));
    const y0 = Math.max(5, Math.floor(cy - r - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + r + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / r, v = (y + 0.5 - cy) / r;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function drawLine(x0, y0, x1, y1, col, grp, w = 1.0) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      if (w <= 1.1) pset(x0 + dx * q, y0 + dy * q, col, grp);
      else fillDisc(x0 + dx * q, y0 + dy * q, w * 0.5, () => col, grp);
    }
  }
  function fillPoly(pts, fn, grp) {
    let minY = size, maxY = 0, minX = size, maxX = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.max(5, Math.floor(minY)); y <= Math.min(size - 6, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(5, Math.ceil(xs[k])); x <= Math.min(size - 6, Math.floor(xs[k + 1])); x++) {
          const col = fn(x, y, (x - minX) / w, (y - minY) / h);
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }

  const px = 51.0;

  // Pre-bake static Victorian cast-iron post, fluted pedestal, crook arm & scroll filigree
  const postBuf = new Uint32Array(size * size);
  const postGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    // Fluted cast-iron base pedestal
    for (let y = 117; y <= 145; y++) {
      const p = (y - 117) / 28;
      let hw = 7.4 + p * p * 12.2;
      if (y <= 120 || (y >= 127 && y <= 129) || y >= 140) hw += 2.6;
      for (let x = Math.floor(px - hw); x <= Math.ceil(px + hw); x++) {
        const u = (x - px) / hw;
        const flute = Math.sin(u * Math.PI * 3.5) * 0.12;
        let sh = 0.44 - u * 0.40 + flute + (hash2(x, y) - 0.5) * 0.04;
        if (y === 117 || y === 127) sh += u < 0 ? 0.30 : -0.18;
        if (y >= 143) sh -= 0.18;
        pset(x, y, sample(IRON, clamp(sh, 0, 1), x, y, 0.35), 1);
      }
    }
    // Antique brass decorative collar ring at pedestal neck
    for (let y = 116; y <= 119; y++) {
      for (let x = Math.floor(px - 10.2); x <= Math.ceil(px + 10.2); x++) {
        const u = (x - px) / 10.2;
        pset(x, y, sample(BRASS, clamp(0.56 - u * 0.42 - (y - 116) * 0.08, 0, 1), x, y, 0.3), 1);
      }
    }
    // Slender vertical cast-iron shaft
    for (let y = 55; y <= 115; y++) {
      const hw = y > 98 ? 4.8 : 4.0;
      for (let x = Math.floor(px - hw); x <= Math.ceil(px + hw); x++) {
        const u = (x - px) / hw;
        const sh = clamp(0.48 - u * 0.46 + (hash2(x, y) - 0.5) * 0.04, 0, 1);
        pset(x, y, sample(IRON, sh, x, y, 0.35), 1);
      }
    }
    // Ornate turned iron shaft collar rings
    for (const ry of [99, 70]) {
      for (let dy = -1; dy <= 2; dy++) {
        const hw = dy === 0 || dy === 1 ? 6.4 : 5.2;
        for (let x = Math.floor(px - hw); x <= Math.ceil(px + hw); x++) {
          const u = (x - px) / hw;
          pset(x, ry + dy, sample(IRON, clamp((dy < 1 ? 0.68 : 0.24) - u * 0.34, 0, 1), x, ry + dy, 0.3), 1);
        }
      }
    }
    // Graceful shepherd's crook arched Bezier S-curve arm sweeping right
    const steps = 64;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const p0x = px, p0y = 56.0;
      const c1x = px, c1y = 14.5;
      const c2x = 107.0, c2y = 12.5;
      const p3x = 105.5, p3y = 42.5;
      const m = 1 - u;
      const ax = m * m * m * p0x + 3 * m * m * u * c1x + 3 * m * u * u * c2x + u * u * u * p3x;
      const ay = m * m * m * p0y + 3 * m * m * u * c1y + 3 * m * u * u * c2y + u * u * u * p3y;
      const rad = u < 0.85 ? 4.0 : 3.1;
      fillDisc(ax, ay, rad, (x, y, uu, vv) => {
        return sample(IRON, clamp(0.50 - 0.34 * vv - 0.24 * uu + (hash2(x, y) - 0.5) * 0.04, 0, 1), x, y, 0.32);
      }, 1);
    }
    // Wrought-iron filigree S-scroll bracket nestled underneath arch
    for (let s = 0; s <= 48; s++) {
      const u = s / 48;
      const bx = px + 3.5 + Math.sin(u * Math.PI * 0.96) * 33.0;
      const by = 66.5 - u * 38.0 + Math.sin(u * Math.PI * 2.0) * 5.2;
      fillDisc(bx, by, 1.8, (x, y, uu, vv) => sample(IRON, clamp(0.56 - 0.38 * vv - 0.16 * u, 0, 1), x, y, 0.3), 1);
    }
    // Brass finial crest knob atop shepherd's crook curve
    fillDisc(76.5, 22.0, 4.4, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      return sample(BRASS, clamp(0.45 - 0.34 * u - 0.44 * v + 0.52 * nz, 0, 1), x, y, 0.3);
    }, 1);
    postBuf.set(cBuf);
    postGrp.set(gBuf);
  }

  return function(frame = 0) {
    cBuf.set(postBuf);
    gBuf.set(postGrp);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const flicker = Math.sin(ph * 3) * 0.5 + Math.cos(ph * 5) * 0.5;
    const sway = Math.sin(ph) * 2.0;

    // 1. Short brass hanging chain + softly swaying hexagonal park lantern
    const lx = 105.5 + sway;
    const lyTop = 43.0;
    drawLine(105.5, 41.5, lx, lyTop + 5.8, BRASS[2], 1, 2.0);
    fillDisc(lx, lyTop + 2.4, 2.0, () => BRASS[4], 1);

    // Warm golden ambient halo flecks radiating rhythmically around lantern
    const lcx = lx, lcy = lyTop + 30.0;
    const haloR = 30.0 + flicker * 3.0;
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * Math.PI * 2 + ph * 0.35;
      const rx = lcx + Math.cos(a) * haloR;
      const ry = lcy + Math.sin(a) * (haloR * 0.92);
      if (((k + Math.floor(t / 4)) & 1) === 0) {
        fillDisc(rx, ry, k % 4 === 0 ? 1.8 : 1.2, () => k % 4 === 0 ? AMBER[6] : AMBER[4], 9);
      }
      if (k % 2 === 0 && flicker > -0.25) {
        const r2 = haloR - 7.5;
        fillDisc(lcx + Math.cos(a) * r2, lcy + Math.sin(a) * (r2 * 0.92), 1.3, () => AMBER[5], 9);
      }
    }

    // Stepped pointed hexagonal forest-green metal lantern hood
    fillPoly([
      [lx, lyTop + 4.5],
      [lx + 21.8, lyTop + 20.6],
      [lx - 21.8, lyTop + 20.6]
    ], (x, y, u, v) => {
      // Facet lighting simulating 3 beveled roof panes
      const facet = u < 0.34 ? 0.72 : u < 0.66 ? 0.48 : 0.22;
      const sh = clamp(facet - v * 0.14 + (hash2(x, y) - 0.5) * 0.04, 0, 1);
      return sample(IRON, sh, x, y, 0.34);
    }, 2);
    // Crisp brim overhang lip catching top sky light
    drawLine(lx - 24.0, lyTop + 21.0, lx + 24.0, lyTop + 21.0, IRON[6], 2, 1.8);
    drawLine(lx - 24.0, lyTop + 23.0, lx + 24.0, lyTop + 23.0, IRON[1], 2, 1.8);
    // Roof tip brass finial cap
    fillDisc(lx, lyTop + 5.0, 3.4, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      return sample(BRASS, clamp(0.45 - 0.32 * u - 0.44 * v + 0.52 * nz, 0, 1), x, y, 0.3);
    }, 2);

    // Tapered glowing amber glass lantern body
    fillPoly([
      [lx - 18.8, lyTop + 24.0],
      [lx + 18.8, lyTop + 24.0],
      [lx + 12.8, lyTop + 52.5],
      [lx - 12.8, lyTop + 52.5]
    ], (x, y, u, v) => {
      const dx = (u - 0.5) * 2.0;
      const dy = (v - 0.44) * 2.0;
      const d = Math.hypot(dx * 0.88, dy * 1.1) - flicker * 0.10;
      const sh = clamp(1.02 - d * 0.78 + (hash2(x, y) - 0.5) * 0.03, 0, 1);
      return sample(AMBER, sh, x, y, 0.36);
    }, 3);

    // Bright flickering incandescent mantle flame core inside glass
    const fy = lyTop + 36.5 - Math.max(0, flicker) * 1.8;
    fillDisc(lx, fy, 5.2 + flicker * 0.8, (x, y, u, v, d) => {
      return sample(AMBER, clamp(1.08 - d * 0.38 - v * 0.15, 0, 1), x, y, 0.25);
    }, 3);
    fillDisc(lx, fy - 5.2, 2.2, () => AMBER[6], 3);

    // Cast-iron hexagonal corner mullions framing 3 visible glowing panes
    drawLine(lx - 18.8, lyTop + 24.0, lx - 12.8, lyTop + 52.5, IRON[0], 2, 2.2);
    drawLine(lx + 18.8, lyTop + 24.0, lx + 12.8, lyTop + 52.5, IRON[0], 2, 2.2);
    drawLine(lx - 6.8, lyTop + 24.0, lx - 4.6, lyTop + 52.5, IRON[2], 2, 1.8);
    drawLine(lx + 6.8, lyTop + 24.0, lx + 4.6, lyTop + 52.5, IRON[2], 2, 1.8);
    // Warm specular glass pane streak on front-left facet
    drawLine(lx - 13.2, lyTop + 28.0, lx - 10.6, lyTop + 42.0, AMBER[6], 3, 1.6);

    // Lower iron lantern saucer & hanging brass acorn drop finial
    drawLine(lx - 15.2, lyTop + 53.0, lx + 15.2, lyTop + 53.0, IRON[4], 2, 2.2);
    fillPoly([
      [lx - 12.8, lyTop + 54.6],
      [lx + 12.8, lyTop + 54.6],
      [lx, lyTop + 64.0]
    ], (x, y, u) => sample(IRON, clamp(0.60 - u * 0.48, 0, 1), x, y, 0.34), 2);
    fillDisc(lx, lyTop + 65.4, 3.0, (x, y, u, v, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      return sample(BRASS, clamp(0.42 - 0.3 * u - 0.38 * v + 0.48 * nz, 0, 1), x, y, 0.3);
    }, 2);

    // Warm golden glow reflected softly down the right rim of the dark green cast-iron post
    for (let y = 58; y <= 104; y++) {
      const dist = Math.abs(y - (lyTop + 36));
      if (dist < 22) {
        pset(px + 4.0, y, dist < 10 ? AMBER[3] : IRON[6], 1);
        pset(px + 3.0, y, dist < 8 ? AMBER[2] : IRON[5], 1);
      }
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) out[i] = ng === 9 ? OUT_HALO : OUT_DARK;
      }
    }
    for (let y = 142; y < size - 2; y++) {
      const row = y * size;
      for (let x = 28; x < 76; x++) {
        const i = row + x;
        if (!out[i] && gBuf[i - size] === 1 && !gBuf[i + size]) out[i] = OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vintage_park_lamp_green_hi;
},
function(){
const cherry_blossom_canal_hi = (() => {
  // 桜並木と花筏が流れる春の川　12fps・48コマ（丸角カード背景構図・11px透明余白）
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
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
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const SKY = [hex("#65a9de"), hex("#82bee8"), hex("#a4d2f2"), hex("#c7e2f7"), hex("#e6ecf5"), hex("#fbe4ec")];
  const HILL = [hex("#8c96bd"), hex("#a89ec2"), hex("#cfa6bf")];
  const WATER = [hex("#7fa3cc"), hex("#a3b0d4"), hex("#cc9ec0"), hex("#e3adc9"), hex("#f2c7da"), hex("#fae1ec"), hex("#fff7fa")];
  const STONE = [hex("#3e3847"), hex("#544e5e"), hex("#6d6778"), hex("#8a8396"), hex("#a8a1b3"), hex("#c9c3d1")];
  const MOSS = [hex("#3d6134"), hex("#558241"), hex("#76a854"), hex("#9ec96d"), hex("#c4e68e")];
  const BARK = [hex("#29191d"), hex("#3b2429"), hex("#523438"), hex("#6e4747"), hex("#8c5e5b")];
  const SAK = [hex("#8f335c"), hex("#b34a78"), hex("#d46e99"), hex("#eb94b8"), hex("#f7b7d0"), hex("#ffd4e5"), hex("#ffe8f0"), hex("#fff6f9")];
  const RIM_TOP = hex("#7d5066");
  const RIM_BOT = hex("#452b3b");
  const OUT_DARK = hex("#291624");

  function sample(ramp, val, x, y, amt = 0.42) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  // Rounded-square vignette card mask: interior spans 12..151 (140x140), with 1px outline 11..152 -> 11px transparent margin!
  const cardMask = new Uint8Array(size * size);
  const cardRim = new Uint8Array(size * size);
  function inCardBounds(x, y) {
    const dx = Math.max(0, Math.abs(x - 81.5) - 52.0);
    const dy = Math.max(0, Math.abs(y - 81.5) - 52.0);
    return dx * dx + dy * dy <= 18.0 * 18.0;
  }
  for (let y = 10; y <= 153; y++) {
    for (let x = 10; x <= 153; x++) {
      if (inCardBounds(x, y)) cardMask[y * size + x] = 1;
    }
  }
  for (let y = 10; y <= 153; y++) {
    for (let x = 10; x <= 153; x++) {
      const i = y * size + x;
      if (!cardMask[i]) continue;
      if (!cardMask[i - 1] || !cardMask[i + 1] || !cardMask[i - size] || !cardMask[i + size]) {
        cardRim[i] = 1;
      }
    }
  }

  const cBuf = new Uint32Array(size * size);
  function cardDot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi < 12 || xi > 151 || yi < 12 || yi > 151) return;
    const i = yi * size + xi;
    if (cardMask[i]) cBuf[i] = col;
  }
  function cardDisc(cx, cy, r, fn) {
    const x0 = Math.max(12, Math.floor(cx - r - 1));
    const x1 = Math.min(151, Math.ceil(cx + r + 1));
    const y0 = Math.max(12, Math.floor(cy - r - 1));
    const y1 = Math.min(151, Math.ceil(cy + r + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x;
        if (!cardMask[i]) continue;
        const u = (x + 0.5 - cx) / r, v = (y + 0.5 - cy) / r;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) cBuf[i] = col;
        }
      }
    }
  }

  // Pre-bake static sky, clouds, misty distant ridge, mossy stone embankments & gnarled cherry trunks
  const skyBuf = new Uint32Array(size * size);
  const bankBuf = new Uint32Array(size * size);
  const bankMask = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    // Soft sunlit spring sky gradient
    for (let y = 12; y <= 82; y++) {
      const p = (y - 12) / 70;
      for (let x = 12; x <= 151; x++) {
        if (!cardMask[y * size + x]) continue;
        const cloud = (Math.hypot((x - 77) / 17.5, (y - 51) / 6.2) < 1.0) ||
                      (Math.hypot((x - 91) / 13.0, (y - 54) / 5.0) < 1.0) ||
                      (Math.hypot((x - 64) / 11.0, (y - 54) / 4.4) < 1.0);
        if (cloud) {
          const cSh = clamp(0.95 - Math.max(0, (y - 49) / 14) * 0.25, 0, 1);
          cardDot(x, y, cSh > 0.8 ? hex("#fff9fb") : SKY[5]);
        } else {
          cardDot(x, y, sample(SKY, clamp(p, 0, 1), x, y, 0.45));
        }
      }
    }
    // Distant misty sakura horizon hill ridge
    for (let x = 42; x <= 122; x++) {
      const h = 68.5 - Math.sin((x - 42) * 0.10) * 5.8 - Math.cos(x * 0.18) * 2.4;
      for (let y = Math.round(h); y <= 78; y++) {
        const hp = clamp(1.0 - (y - h) / 9.5, 0, 1);
        cardDot(x, y, sample(HILL, hp, x, y, 0.35));
      }
    }
    skyBuf.set(cBuf);

    // Pre-bake perspective mossy stone embankments + gnarled trunks on separate layer
    cBuf.fill(0);
    for (let y = 72; y <= 151; y++) {
      const p = (y - 72) / 79;
      const edgeL = Math.round(72.5 - p * 53.0);
      const edgeR = Math.round(91.5 + p * 53.0);
      for (let x = 12; x <= edgeL; x++) {
        if (!cardMask[y * size + x]) continue;
        const isTop = y <= 77 || (x <= edgeL - 4 && y <= 82);
        const courseH = Math.max(5, Math.round(7 + p * 7));
        const course = Math.floor((y - 72) / courseH);
        const inY = (y - 72) % courseH;
        const brickW = Math.round(11 + p * 9);
        const inX = (x + course * 7) % brickW;
        const mortar = inY === 0 || (inX === 0 && y > 77);
        const n = smoothNoise(x * 0.28, y * 0.28);
        let col;
        if (isTop) col = sample(MOSS, clamp(0.45 + n * 0.45 - (y - 72) * 0.03, 0, 1), x, y, 0.4);
        else if (mortar) col = STONE[0];
        else if (x >= edgeL - 1) col = STONE[5];
        else col = sample(STONE, clamp(0.32 + (course & 1 ? 0.14 : 0) + n * 0.32 - (edgeL - x) * 0.008, 0, 1), x, y, 0.42);
        cBuf[y * size + x] = col;
        bankMask[y * size + x] = 1;
      }
      for (let x = edgeR; x <= 151; x++) {
        if (!cardMask[y * size + x]) continue;
        const isTop = y <= 77 || (x >= edgeR + 4 && y <= 82);
        const courseH = Math.max(5, Math.round(7 + p * 7));
        const course = Math.floor((y - 72) / courseH);
        const inY = (y - 72) % courseH;
        const brickW = Math.round(11 + p * 9);
        const inX = (x + course * 7) % brickW;
        const mortar = inY === 0 || (inX === 0 && y > 77);
        const n = smoothNoise(x * 0.28 + 5, y * 0.28);
        let col;
        if (isTop) col = sample(MOSS, clamp(0.45 + n * 0.45 - (y - 72) * 0.03, 0, 1), x, y, 0.4);
        else if (mortar) col = STONE[0];
        else if (x <= edgeR + 1) col = STONE[5];
        else col = sample(STONE, clamp(0.30 + (course & 1 ? 0 : 0.14) + n * 0.32 - (x - edgeR) * 0.008, 0, 1), x, y, 0.42);
        cBuf[y * size + x] = col;
        bankMask[y * size + x] = 1;
      }
    }
    // Resting fallen pink sakura petals scattered along stone embankments
    const fallenL = [[20, 86], [28, 98], [16, 114], [34, 122], [22, 134], [42, 140], [18, 144]];
    const fallenR = [[142, 88], [134, 102], [148, 116], [126, 124], [140, 136], [120, 142], [144, 144]];
    for (const [px, py] of fallenL) {
      if (bankMask[py * size + px]) {
        cBuf[py * size + px] = SAK[7];
        if (px + 1 < 151) cBuf[py * size + px + 1] = SAK[5];
      }
    }
    for (const [px, py] of fallenR) {
      if (bankMask[py * size + px]) {
        cBuf[py * size + px] = SAK[6];
        if (px - 1 > 12) cBuf[py * size + px - 1] = SAK[4];
      }
    }
    // Gnarled dark cherry tree trunks & arching limbs on left & right banks
    for (let s = 0; s <= 56; s++) {
      const p = s / 56;
      const lx = 18 + p * 14 + Math.sin(p * 4.2) * 2.8;
      const ly = 104 - p * 60;
      const rad = 6.2 - p * 2.8;
      cardDisc(lx, ly, rad, (x, y, u) => {
        const barkN = Math.sin(y * 0.7 + smoothNoise(x * 0.3, y * 0.3) * 2) * 0.14;
        return sample(BARK, clamp(0.46 - u * 0.44 + barkN, 0, 1), x, y, 0.35);
      });
      bankMask[Math.round(ly) * size + Math.round(lx)] = 1;
      const rx = 145 - p * 14 - Math.sin(p * 4.2) * 2.8;
      cardDisc(rx, ly, rad, (x, y, u) => {
        const barkN = Math.sin(y * 0.7 + smoothNoise(x * 0.3 + 9, y * 0.3) * 2) * 0.14;
        return sample(BARK, clamp(0.44 + u * 0.44 + barkN, 0, 1), x, y, 0.35);
      });
    }
    bankBuf.set(cBuf);
  }

  // Lush blossom canopy cluster puffs arching gracefully from left & right banks
  const leftPuffs = [
    [27, 39, 21.0], [49, 30, 20.5], [68, 25, 14.5], [22, 60, 18.5],
    [39, 55, 17.5], [58, 44, 15.8], [26, 77, 13.0], [48, 68, 11.4]
  ];
  const rightPuffs = [
    [136, 37, 21.6], [114, 28, 20.0], [95, 24, 14.0], [140, 58, 19.2],
    [122, 53, 17.2], [103, 44, 15.2], [134, 75, 12.2], [112, 66, 11.0]
  ];

  // Precomputed blossom texture noise field
  const blossomN = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      blossomN[y * size + x] = smoothNoise(x * 0.25, y * 0.25) * 0.55 + hash2(x, y) * 0.45;
    }
  }

  return function(frame = 0) {
    cBuf.set(skyBuf);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.4;

    // 1. Reflective pink-blush spring canal water in perspective
    for (let y = 72; y <= 151; y++) {
      const p = (y - 72) / 79;
      const xL = 71 - p * 53.0;
      const xR = 93 + p * 53.0;
      for (let x = Math.max(12, Math.floor(xL)); x <= Math.min(151, Math.ceil(xR)); x++) {
        if (!cardMask[y * size + x]) continue;
        const u = (x - 82) / Math.max(1, (xR - xL) * 0.5);
        const rip = Math.sin(y * 0.52 - ph * 2.0 + Math.sin(x * 0.16) * 1.8);
        const glint = Math.sin(x * 0.34 + y * 0.42 - ph * 3.0) > 0.90;
        let col;
        if (glint) {
          col = WATER[6];
        } else if (Math.abs(u) > 0.68) {
          col = sample(WATER, clamp(0.45 + rip * 0.14, 0, 1), x, y, 0.36);
        } else if (Math.abs(u) < 0.28) {
          col = sample(WATER, clamp(0.18 + (rip > 0.2 ? 0.28 : 0) + p * 0.24, 0, 1), x, y, 0.38);
        } else {
          col = sample(WATER, clamp(0.62 + rip * 0.16, 0, 1), x, y, 0.38);
        }
        cBuf[y * size + x] = col;
      }
    }

    // 2. Flowing pink hanaikada (organic swirling cherry petal flower rafts) gliding downstream
    for (let i = 0; i < 16; i++) {
      const q = (t / 48 + i * 0.0625) % 1;
      const ry = 76 + q * 74;
      const halfSpan = 8 + q * 44;
      const meander = Math.sin(q * Math.PI * 2.6 + i * 1.7) * 0.52;
      const rx = 82 + meander * halfSpan;
      const rxW = 3.2 + q * 11.5 * (0.65 + (i % 3) * 0.25);
      const ryH = 1.6 + q * 3.8;
      const x0 = Math.max(12, Math.floor(rx - rxW - 1));
      const x1 = Math.min(151, Math.ceil(rx + rxW + 1));
      const y0 = Math.max(72, Math.floor(ry - ryH - 1));
      const y1 = Math.min(151, Math.ceil(ry + ryH + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const idx = y * size + x;
          if (!cardMask[idx]) continue;
          const u = (x - rx) / rxW, v = (y - ry) / ryH;
          const d = Math.hypot(u, v);
          if (d > 1.0) continue;
          const swirlN = Math.sin(u * 4.2 + v * 2.5 + i * 2.1) * 0.5 + 0.5;
          const speck = hash2(x + i * 13, y);
          if (d > 0.72 && swirlN * 0.6 + speck * 0.4 < 0.55) continue;
          if (d > 0.35 && speck < 0.22) continue;
          cBuf[idx] = sample(SAK, clamp(0.66 + swirlN * 0.26 - d * 0.16, 0.48, 1), x, y, 0.3);
        }
      }
    }
    // Delicate loose drifting single sakura petals on water
    for (let i = 0; i < 22; i++) {
      const q = (t / 48 + i / 22) % 1;
      const py = 78 + q * 71;
      const spread = 8 + q * 46;
      const side = Math.sin(i * 4.3 + q * 3.1) * 0.85;
      const px = 82 + side * spread;
      cardDot(px, py, (i & 1) === 0 ? SAK[7] : SAK[5]);
      if (q > 0.38) cardDot(px + 1, py, SAK[6]);
    }
    // Crisp sunlit water sparkles dancing across canal
    for (let k = 0; k < 6; k++) {
      const sp = (t + k * 8) % 48;
      if (sp < 12) {
        const sx = Math.round(62 + k * 9.0 + Math.sin(k * 3) * 6);
        const sy = Math.round(90 + (k % 3) * 18.0);
        cardDot(sx, sy, WATER[6]);
        if (sp >= 3 && sp <= 8) {
          cardDot(sx - 1, sy, WATER[5]);
          cardDot(sx + 1, sy, WATER[5]);
          cardDot(sx, sy - 1, WATER[5]);
          cardDot(sx, sy + 1, WATER[5]);
        }
      }
    }

    // 3. Composite pre-baked mossy stone embankments & gnarled cherry tree trunks
    for (let y = 40; y <= 151; y++) {
      const row = y * size;
      for (let x = 12; x <= 151; x++) {
        const i = row + x;
        if (bankBuf[i]) cBuf[i] = bankBuf[i];
      }
    }

    // 4. Lush layered full-bloom cherry blossom canopies swaying softly
    const drawCanopy = (list, dir) => {
      for (const [px, py, r] of list) {
        cardDisc(px + sway * 0.35 * dir, py + 3.2, r, (x, y, u, v, d) => {
          const n = blossomN[y * size + x];
          if (d > 0.85 && n < 0.36) return 0;
          return sample(SAK, clamp(0.24 - v * 0.16 + n * 0.22, 0, 1), x, y, 0.38);
        });
      }
      for (const [px, py, r] of list) {
        cardDisc(px + sway * 0.6 * dir, py, r * 0.90, (x, y, u, v, d) => {
          const n = blossomN[y * size + x];
          if (d > 0.88 && n < 0.30) return 0;
          let sh = 0.64 - v * 0.26 - u * 0.12 * dir + (n - 0.5) * 0.38;
          if (v < -0.25 && n > 0.65) sh += 0.22;
          return sample(SAK, clamp(sh, 0.16, 1), x, y, 0.42);
        });
      }
    };
    drawCanopy(leftPuffs, 1);
    drawCanopy(rightPuffs, -1);

    // Delicate weeping sakura trailing tendrils swaying gracefully over the water
    for (let i = 0; i < 8; i++) {
      const bx = 26 + i * 6.2;
      const len = 20 + (i % 3) * 9;
      for (let s = 0; s <= len; s++) {
        const sw = Math.sin(ph - bx * 0.10) * (s / len) * 4.2;
        const c = s % 3 === 0 ? SAK[7] : s % 2 === 0 ? SAK[5] : SAK[3];
        cardDot(bx + sw, 58 + s, c);
        if (s % 4 === 1) cardDot(bx + sw + 1, 58 + s, SAK[6]);
      }
      const rx = 138 - i * 6.2;
      const rlen = 18 + ((i + 1) % 3) * 9;
      for (let s = 0; s <= rlen; s++) {
        const sw = Math.sin(ph - rx * 0.10) * (s / rlen) * 4.2;
        const c = s % 3 === 0 ? SAK[7] : s % 2 === 0 ? SAK[5] : SAK[3];
        cardDot(rx + sw, 56 + s, c);
        if (s % 4 === 1) cardDot(rx + sw - 1, 56 + s, SAK[6]);
      }
    }

    // 5. Diagonal falling cherry blossom petals drifting across open center sky & canal
    for (let i = 0; i < 14; i++) {
      const q = (t / 48 + i / 14) % 1;
      const fx = 52 + ((i * 19) % 58) + Math.sin(q * Math.PI * 2 + i) * 7.5 + q * 9.0;
      const fy = 22 + q * 98.0;
      if (fy > 24 && fy < 128) {
        const c = (i & 1) === 0 ? SAK[7] : SAK[5];
        cardDot(fx, fy, c);
        cardDot(fx + 1, fy, SAK[6]);
        if (i % 3 === 0) cardDot(fx, fy + 1, SAK[4]);
      }
    }

    // 6. Beveled rounded-square vignette card rim & crisp 1px outer plum outline (11px margin!)
    out.fill(0);
    for (let y = 10; y <= 153; y++) {
      const row = y * size;
      for (let x = 10; x <= 153; x++) {
        const i = row + x;
        if (cardMask[i]) {
          if (cardRim[i]) out[i] = y < 80 ? RIM_TOP : RIM_BOT;
          else out[i] = cBuf[i];
        } else if (cardMask[i - 1] || cardMask[i + 1] || cardMask[i - size] || cardMask[i + size]) {
          out[i] = OUT_DARK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cherry_blossom_canal_hi;
},
function(){
const hex_basalt_spring_pad_hi = (() => {
  // 湯気が昇る石囲いの露天岩盤　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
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
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ROCK = [
    hex("#21262e"), hex("#303640"), hex("#414854"), hex("#545c6b"),
    hex("#6b7485"), hex("#848ea1"), hex("#9fa9bd"), hex("#bcc6d9")
  ];
  const MOSS = [hex("#2f522d"), hex("#45733c"), hex("#63994e"), hex("#89bf68"), hex("#b5e38c")];
  const WATER = [
    hex("#0e4a4f"), hex("#14696b"), hex("#1c8c88"), hex("#2cb0a5"),
    hex("#4cd1be"), hex("#7ee8d6"), hex("#b2f5e8"), hex("#e6fffb")
  ];
  const STEAM = [hex("#b8d4e3"), hex("#cfe5f0"), hex("#e4f2f8"), hex("#f4fafd"), hex("#ffffff")];
  const OUT_DARK = hex("#182126");
  const OUT_STEAM = hex("#8ca9bc");

  function sample(ramp, val, x, y, amt = 0.4) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }

  const rockNoise = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      rockNoise[y * size + x] = smoothNoise(x * 0.16, y * 0.16) * 0.65 + smoothNoise(x * 0.42 + 7, y * 0.42 - 3) * 0.35;
    }
  }

  function fillRock(cx, cy, rx, ry, seed, grp) {
    const x0 = Math.max(5, Math.floor(cx - rx - 2));
    const x1 = Math.min(size - 6, Math.ceil(cx + rx + 2));
    const y0 = Math.max(5, Math.floor(cy - ry - 2));
    const y1 = Math.min(size - 6, Math.ceil(cy + ry + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const ang = Math.atan2(v, u);
        // Subtle hexagonal/angular basalt facet contour
        const facet = 1.0 - 0.08 * Math.cos(ang * 6.0 + seed);
        const d = Math.hypot(u, v) / facet;
        if (d <= 1.0) {
          const nz = Math.sqrt(Math.max(0, 1 - d * d));
          const rn = rockNoise[y * size + x];
          const strata = Math.sin((u * 3.0 + v * 4.5 + seed) * 1.4) * 0.08;
          let sh = 0.24 - 0.36 * u - 0.48 * v + 0.62 * nz + (rn - 0.5) * 0.28 + strata;
          if (d > 0.86 && v > 0.15) sh -= 0.18;
          pset(x, y, sample(ROCK, clamp(sh, 0, 1), x, y, 0.42), grp);
        }
      }
    }
  }

  function fillEllipse(cx, cy, rx, ry, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }

  const cx = 82, cy = 96.5;
  const backRocks = [
    [50, 70, 14.5, 12.0, 0.4, 10],
    [68, 61, 16.0, 12.6, 1.1, 11],
    [91, 61, 16.8, 13.0, 2.0, 12],
    [112, 70, 14.8, 12.0, 0.8, 13],
    [34, 84, 14.8, 13.0, 1.7, 14],
    [128, 84, 15.2, 13.4, 2.5, 15]
  ];
  const frontRocks = [
    [32, 102, 16.2, 13.0, 0.6, 16],
    [130, 102, 16.6, 13.0, 1.4, 17],
    [48, 118, 17.4, 13.4, 2.2, 18],
    [114, 118, 17.0, 13.0, 0.2, 19],
    [71, 128, 16.8, 12.0, 1.8, 20],
    [94, 128, 17.2, 12.0, 2.8, 21]
  ];

  // Pre-bake static rock ring back & front buffers
  const backBuf = new Uint32Array(size * size);
  const backGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    // Dark grounded basalt base rim beneath rocks
    fillEllipse(cx, cy + 10.5, 58.5, 38.0, (x, y, u, v) => sample(ROCK, clamp(0.14 - v * 0.14, 0, 1), x, y, 0.35), 1);
    for (const [rx, ry, sx, sy, seed, grp] of backRocks) fillRock(rx, ry, sx, sy, seed, grp);
    // Lush moss tufts nestled in upper rock crevices
    fillEllipse(59, 63, 7.6, 4.2, (x, y, u, v, d) => sample(MOSS, clamp(0.68 - v * 0.42 + (rockNoise[y * size + x] - 0.5) * 0.35 - d * 0.12, 0, 1), x, y, 0.35), 2);
    fillEllipse(103, 66, 6.6, 3.8, (x, y, u, v, d) => sample(MOSS, clamp(0.56 - v * 0.38 + (rockNoise[y * size + x] - 0.5) * 0.3 - d * 0.12, 0, 1), x, y, 0.35), 2);
    backBuf.set(cBuf);
    backGrp.set(gBuf);
  }

  const frontBuf = new Uint32Array(size * size);
  const frontGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    for (const [rx, ry, sx, sy, seed, grp] of frontRocks) {
      fillRock(rx, ry, sx, sy, seed, grp);
      // Darker wet waterline band along inner edge facing hot spring
      if (ry < 126) {
        fillEllipse(rx + (rx < cx ? 6.0 : -6.0), ry - 6.0, 5.4, 2.5, () => ROCK[0], grp);
      }
    }
    // Lower-right moss tuft & smooth resting pebble on front-left
    fillEllipse(123, 111, 6.4, 3.4, (x, y, u, v, d) => sample(MOSS, clamp(0.64 - v * 0.38 + (rockNoise[y * size + x] - 0.5) * 0.3 - d * 0.12, 0, 1), x, y, 0.35), 2);
    fillRock(59, 123, 5.2, 4.4, 0.9, 2);
    frontBuf.set(cBuf);
    frontGrp.set(gBuf);
  }

  return function(frame = 0) {
    cBuf.set(backBuf);
    gBuf.set(backGrp);

    const t = ((frame | 0) % 40 + 40) % 40;
    const ph = t / 40 * Math.PI * 2;

    // 1. Crystalline teal-jade geothermal hot spring pool
    fillEllipse(cx, cy, 47.0, 31.6, (x, y, u, v, d) => {
      const wave = Math.sin(d * 14.5 - ph * 2.0);
      const shimmer = Math.sin(u * 9.0 + v * 7.0 + ph) > 0.74;
      let sh = 0.56 + (wave * 0.12) - d * 0.24;
      if (d > 0.85) sh = 0.08;
      else if (d > 0.68) sh = wave > 0.45 ? 0.72 : 0.28;
      else if (shimmer && v < 0.28) sh = 0.98;
      else if (d < 0.36) sh = 0.76 + wave * 0.10;
      return sample(WATER, clamp(sh, 0, 1), x, y, 0.38);
    }, 3);

    // Expanding concentric translucent-feel ripple rings
    for (let k = 0; k < 2; k++) {
      const rp = (t / 40 + k * 0.5) % 1;
      const rx = 9.0 + rp * 30.0;
      const ry = 6.0 + rp * 19.6;
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * Math.PI * 2;
        if (i % 4 !== 0) {
          const wx = cx + Math.cos(a) * rx;
          const wy = cy + Math.sin(a) * ry;
          pset(wx, wy, rp < 0.55 ? WATER[7] : WATER[5], 3);
        }
      }
    }
    // Crisp specular surface glints dancing gently
    fillEllipse(cx - 16 + Math.sin(ph) * 3.4, cy - 7, 2.4, 1.2, () => WATER[7], 3);
    fillEllipse(cx + 18 - Math.cos(ph) * 2.8, cy + 4.5, 2.0, 1.1, () => WATER[7], 3);

    // 2. Composite front basalt boulders over pool edge
    for (let i = 0; i < size * size; i++) {
      if (frontBuf[i]) {
        cBuf[i] = frontBuf[i];
        gBuf[i] = frontGrp[i];
      }
    }

    // Creases separating individual boulders cleanly
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        const ga = sg[i];
        if (ga < 10 || ga > 21) continue;
        if ((sg[i - 1] >= 10 && sg[i - 1] !== ga && sg[i - 1] <= 21) ||
            (sg[i + 1] >= 10 && sg[i + 1] !== ga && sg[i + 1] <= 21) ||
            (sg[i - size] >= 10 && sg[i - size] !== ga && sg[i - size] <= 21) ||
            (sg[i + size] >= 10 && sg[i + size] !== ga && sg[i + size] <= 21)) {
          if (ga > (sg[i - 1] || ga) || ga > (sg[i + 1] || ga) || ga > (sg[i - size] || ga) || ga > (sg[i + size] || ga)) {
            cBuf[i] = ROCK[0];
          }
        }
      }
    }

    // 3. Soft billowing white hot-spring steam puffs rising lazily upward
    for (let k = 0; k < 4; k++) {
      const sp = (t / 40 + k * 0.25) % 1;
      const sx = cx + (k % 2 === 0 ? -21 : 16) + Math.sin(sp * Math.PI * 2 + k * 1.9) * 8.5 + (k - 1.5) * 3.5;
      const sy = 83 - sp * 51.0;
      const sr = sp < 0.25 ? 4.6 + sp * 18.0 : sp < 0.72 ? 9.1 + (sp - 0.25) * 5.0 : Math.max(2.6, 11.4 - (sp - 0.72) * 28.0);
      if (sr >= 2.6) {
        const drawPuff = (px, py, rad) => {
          fillEllipse(px, py, rad, rad * 0.92, (x, y, u, v, d) => {
            const nz = Math.sqrt(Math.max(0, 1 - d * d));
            const rn = rockNoise[y * size + x];
            return sample(STEAM, clamp(0.54 - 0.34 * v - 0.16 * u + 0.38 * nz + (rn - 0.5) * 0.16, 0, 1), x, y, 0.35);
          }, 9);
        };
        drawPuff(sx, sy, sr);
        if (sr > 6.2) {
          drawPuff(sx + sr * 0.50, sy + 1.8, sr * 0.65);
          drawPuff(sx - sr * 0.48, sy + 2.2, sr * 0.58);
        }
      }
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) out[i] = ng === 9 ? OUT_STEAM : OUT_DARK;
      }
    }
    for (let y = 132; y < size - 2; y++) {
      const row = y * size;
      for (let x = 22; x < 142; x++) {
        const i = row + x;
        if (!out[i] && gBuf[i - size] && gBuf[i - size] !== 9 && !gBuf[i + size]) out[i] = OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hex_basalt_spring_pad_hi;
},
function(){
const canvas_bucket_hat_sage_hi = (() => {
  // 柔らかなセージ色のバケットハット　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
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
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const SAGE = [
    hex("#243829"), hex("#344f3a"), hex("#47694d"), hex("#5d8261"),
    hex("#769c75"), hex("#92b88d"), hex("#b0d1a8"), hex("#cee8c5"), hex("#e9f7e1")
  ];
  const STITCH = hex("#36523b");
  const EYELET = hex("#263829");
  const TAG = [hex("#b3a182"), hex("#d4c5a7"), hex("#f0e6cc")];
  const BREEZE = hex("#e6f7e4");
  const OUT_DARK = hex("#1b261e");
  const OUT_BREEZE = hex("#7ba384");

  function sample(ramp, val, x, y, amt = 0.4) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function fillDisc(cx, cy, r, col, grp) {
    const x0 = Math.max(5, Math.floor(cx - r - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + r + 1));
    const y0 = Math.max(5, Math.floor(cy - r - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + r + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) pset(x, y, col, grp);
      }
    }
  }

  const clothNoise = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      clothNoise[y * size + x] = (smoothNoise(x * 0.22, y * 0.22) - 0.5) * 0.14;
    }
  }

  return function(frame = 0) {
    cBuf.fill(0);
    gBuf.fill(0);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const bounce = Math.sin(ph) * 3.2;
    const cx = 82;

    // 1. Slouched dark underside interior peeking under front brim curve
    for (let y = 89; y <= 130; y++) {
      for (let x = 20; x <= 144; x++) {
        const u = (x - cx) / 60.0;
        const v = (y - (104.5 + bounce)) / 20.5;
        const brimWave = Math.sin(ph + u * 2.5) * 3.6 * (0.4 + Math.abs(u) * 0.6);
        if (u * u + (v - brimWave * 0.08) * (v - brimWave * 0.08) <= 0.96 && y >= 103 + bounce + brimWave * 0.6) {
          const weave = (((x + y) & 1) ? 0.03 : -0.03);
          pset(x, y, sample(SAGE, clamp(0.14 + Math.abs(u) * 0.16 + weave, 0, 1), x, y, 0.35), 1);
        }
      }
    }

    // 2. Wide floppy downward-sloping quilted heavy canvas brim waving in breeze
    for (let y = 68; y <= 126; y++) {
      for (let x = 18; x <= 146; x++) {
        const u = (x - cx) / 62.5;
        const wave = Math.sin(ph + u * 2.8) * 4.2 * Math.min(1, Math.abs(u) * 1.35 + 0.15);
        const yOff = y - (93.5 + bounce + wave);
        const ryOuter = 26.0 + Math.abs(u) * 3.2;
        const rNorm = Math.hypot(u, yOff / ryOuter);
        if (rNorm <= 1.0 && (rNorm > 0.48 || yOff > 5.2)) {
          const warp = (x & 1) === 0 ? 0.03 : -0.03;
          const weft = (y & 1) === 0 ? 0.02 : -0.02;
          const fold = Math.sin(u * 6.5) * 0.14;
          const sh = 0.64 - u * 0.32 - (yOff / ryOuter) * 0.28 + fold + warp + weft + clothNoise[y * size + x];
          const stitchRing = Math.abs(rNorm - 0.64) < 0.018 || Math.abs(rNorm - 0.78) < 0.018 || Math.abs(rNorm - 0.92) < 0.018;
          if (stitchRing && ((x + y) % 5 < 3)) {
            pset(x, y, STITCH, 2);
          } else if (rNorm > 0.94 && yOff < 4.5) {
            pset(x, y, SAGE[7], 2);
          } else {
            pset(x, y, sample(SAGE, clamp(sh, 0.12, 1), x, y, 0.42), 2);
          }
        }
      }
    }

    // 3. Soft sloped bucket-hat crown rising comfortably above the brim
    for (let y = 40; y <= 102; y++) {
      const p = (y - (43 + bounce)) / 56.0;
      if (p < 0 || p > 1.04) continue;
      const hw = 33.0 + p * 10.2 + Math.sin(p * Math.PI) * 2.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const baseY = 89.5 + bounce + Math.sqrt(Math.max(0, 1 - u * u)) * 8.6;
        if (y > baseY) continue;
        const crownDrop = (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.65))) * 6.8;
        if (y < 43.5 + bounce + crownDrop) continue;

        const warp = (x & 1) === 0 ? 0.025 : -0.025;
        const weft = (y & 1) === 0 ? 0.02 : -0.02;
        const creaseFold = Math.sin(u * 4.5 + 0.6) * 0.12;
        let sh = 0.68 - u * 0.38 - p * 0.16 + creaseFold + warp + weft + clothNoise[y * size + x];
        if (Math.abs(y - (baseY - 2.5)) < 1.2 && (x % 6 < 4)) {
          pset(x, y, STITCH, 3);
        } else {
          if (y <= 47 + bounce + crownDrop) sh += 0.12;
          pset(x, y, sample(SAGE, clamp(sh, 0.16, 1), x, y, 0.42), 3);
        }
      }
    }

    // 4. Gently dimpled flat-top oval crown cap with double-stitch seam rim
    for (let y = 34; y <= 60; y++) {
      for (let x = 47; x <= 117; x++) {
        const u = (x - cx) / 33.0;
        const v = (y - (45.0 + bounce)) / 9.8;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          const tex = (((x + y) & 1) ? 0.025 : -0.025) + clothNoise[y * size + x];
          if (d > 0.85 && (x + y) % 5 < 2) pset(x, y, STITCH, 4);
          else {
            let sh = d < 0.45 ? (0.48 - u * 0.12) : (0.76 - u * 0.24 - v * 0.20);
            if (d > 0.84) sh += 0.08;
            pset(x, y, sample(SAGE, clamp(sh + tex, 0.18, 1), x, y, 0.38), 4);
          }
        }
      }
    }

    // 5. Ventilation eyelets, vertical crown seam & cream linen brand tag
    for (const [ex, ey] of [[52.5, 69.5], [63.0, 72.5]]) {
      fillDisc(ex, ey + bounce, 3.0, STITCH, 3);
      fillDisc(ex, ey + bounce, 2.0, EYELET, 3);
      pset(ex - 1, ey - 2.6 + bounce, SAGE[7], 3);
      pset(ex, ey - 2.6 + bounce, SAGE[7], 3);
    }
    for (let y = 50; y <= 88; y++) {
      const yy = Math.round(y + bounce);
      if (y % 4 < 3) pset(78, yy, STITCH, 3);
      pset(79, yy, SAGE[7], 3);
    }
    // Sewn cream linen brand tag on right band
    for (let y = 78; y <= 90; y++) {
      for (let x = 100; x <= 113; x++) {
        const yy = Math.round(y + bounce);
        const stripe = y >= 83 && y <= 85 && x >= 102 && x <= 111;
        pset(x, yy, stripe ? SAGE[4] : (x < 107 ? TAG[2] : (x < 110 ? TAG[1] : TAG[0])), 3);
      }
    }

    // 6. Soft drifting breeze swish lines beside the brim
    for (let i = 0; i < 8; i++) {
      const bp = (t / 36 + i * 0.07) % 1;
      if (bp < 0.68) {
        const bx = 123 - bp * 14 + Math.sin(bp * 8) * 3.0 + i * 2.4;
        const by = 48 + i * 1.4 + bp * 9.0;
        fillDisc(bx, by, 1.3, BREEZE, 9);
      }
    }
    if (t < 24) {
      const bp = t / 24;
      fillDisc(22 + bp * 9, 54 - Math.sin(bp * Math.PI) * 6.5, 1.4, BREEZE, 9);
      fillDisc(27 + bp * 9, 52 - Math.sin(bp * Math.PI) * 6.5, 1.2, SAGE[7], 9);
    }

    // Subtle creases between hat crown, brim & dark interior
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        if (sg[i] === 3 && (sg[i - 1] === 2 || sg[i + 1] === 2 || sg[i - size] === 2 || sg[i + size] === 2)) cBuf[i] = STITCH;
        if (sg[i] === 2 && (sg[i - 1] === 1 || sg[i + 1] === 1 || sg[i - size] === 1 || sg[i + size] === 1)) cBuf[i] = SAGE[0];
      }
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) out[i] = ng === 9 ? OUT_BREEZE : OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return canvas_bucket_hat_sage_hi;
},
function(){
const hot_ginger_lemon_mug_hi = (() => {
  // 蜂蜜レモン浮かぶ温かい生姜湯　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const MUG = [
    hex("#7a430c"), hex("#9e5c14"), hex("#bd731a"), hex("#d98f24"),
    hex("#ebb02f"), hex("#f5c945"), hex("#fce06f"), hex("#fff2b3"), hex("#fffbe0")
  ];
  const CLAY = [hex("#826b54"), hex("#a68d73"), hex("#c7b297"), hex("#e3d3bc"), hex("#f5ebdc")];
  const TEA = [hex("#4d1c04"), hex("#732e0a"), hex("#9c4410"), hex("#c45e16"), hex("#e3821e"), hex("#f7ad36"), hex("#ffd975")];
  const LEMON = [hex("#b87c0d"), hex("#d99c14"), hex("#f5c22c"), hex("#ffe359"), hex("#fff5c4")];
  const GINGER = [hex("#ab8046"), hex("#c99c5b"), hex("#e6c385"), hex("#f7e3b7")];
  const STEAM = [hex("#cfc6ba"), hex("#e3dcd3"), hex("#f5f0e9"), hex("#ffffff")];
  const OUT_DARK = hex("#2e1a10");
  const OUT_STEAM = hex("#a19584");

  function sample(ramp, val, x, y, amt = 0.4) {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * amt), 0, ramp.length - 1)];
  }

  const cBuf = new Uint32Array(size * size);
  const gBuf = new Uint8Array(size * size);
  function pset(x, y, col, grp) {
    const xi = x | 0, yi = y | 0;
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    const i = yi * size + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function fillEllipse(cx, cy, rx, ry, fn, grp) {
    const x0 = Math.max(5, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 6, Math.ceil(cx + rx + 1));
    const y0 = Math.max(5, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 6, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = fn(x, y, u, v, Math.sqrt(r2));
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }

  const cx = 75.0;

  // Pre-bake static glazed ceramic mug body, handle, stoneware foot ring & rim
  const mugBuf = new Uint32Array(size * size);
  const mugGrp = new Uint8Array(size * size);
  {
    cBuf.fill(0);
    gBuf.fill(0);
    // Thick curved sunny-yellow glazed ceramic mug handle on right
    for (let a = -Math.PI * 0.48; a <= Math.PI * 0.50; a += 0.025) {
      const hx = cx + 36.2 + Math.cos(a) * 19.0;
      const hy = 104.5 + Math.sin(a) * 20.0;
      const sa = Math.sin(a);
      fillEllipse(hx, hy, 6.8, 6.8, (x, y, u, v, d) => {
        const sh = clamp(0.58 - sa * 0.34 - v * 0.28 - u * 0.16 - (d > 0.78 ? 0.16 : 0), 0, 1);
        return sample(MUG, sh, x, y, 0.35);
      }, 1);
    }
    // Unglazed cream stoneware foot ring base
    fillEllipse(cx, 139.0, 27.5, 7.2, (x, y, u, v, d) => {
      const grit = (hash2(x, y) - 0.5) * 0.14;
      const sh = clamp(0.54 - u * 0.30 - v * 0.42 + grit - (d > 0.85 ? 0.16 : 0), 0, 1);
      return sample(CLAY, sh, x, y, 0.42);
    }, 1);
    // Plump rounded barrel belly with charming ceramic speckles
    for (let y = 73; y <= 138; y++) {
      const p = (y - 73) / 65;
      const hw = 37.0 + Math.sin(p * Math.PI * 0.85) * 8.8 - p * p * 8.8;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const speckle = hash2(x, y) > 0.985;
        let sh = 0.58 - u * 0.44 - Math.max(0, p - 0.75) * 0.65 + (hash2(x + 7, y) - 0.5) * 0.03;
        if (u < -0.58) sh += 0.22;
        if (speckle && u > -0.6 && u < 0.6) sh -= 0.34;
        pset(x, y, sample(MUG, clamp(sh, 0, 1), x, y, 0.4), 2);
      }
    }
    // Glossy curved studio highlight arc on left mug cheek
    for (let y = 89; y <= 119; y++) {
      const p = (y - 89) / 30;
      const hx = cx - 28.0 - Math.sin(p * Math.PI) * 3.4;
      fillEllipse(hx, y, 2.2, 1.0, () => p > 0.15 && p < 0.85 ? hex("#fffef2") : MUG[7], 2);
    }
    // Thick cream-yellow rim opening in high 3/4 view
    fillEllipse(cx, 74.5, 38.0, 16.5, (x, y, u, v, d) => {
      const sh = clamp(v < 0 ? 0.78 - u * 0.18 : 0.64 - u * 0.24 - d * 0.10, 0, 1);
      return sample(v < 0 ? CLAY : MUG, sh, x, y, 0.34);
    }, 3);
    // Subtle dark crease separating handle & mug base
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        if (sg[i] === 2 && (sg[i - 1] === 1 || sg[i + 1] === 1 || sg[i - size] === 1 || sg[i + size] === 1)) cBuf[i] = MUG[0];
      }
    }
    mugBuf.set(cBuf);
    mugGrp.set(gBuf);
  }

  return function(frame = 0) {
    cBuf.set(mugBuf);
    gBuf.set(mugGrp);

    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const rot = Math.sin(ph) * 0.08;

    // 1. Warm amber-honey ginger tea liquid meniscus inside rim
    fillEllipse(cx, 76.5, 32.8, 12.8, (x, y, u, v, d) => {
      let sh = 0.50 - u * 0.14 + Math.max(0, 0.45 - Math.hypot(u - 0.15, v - 0.15)) * 0.45;
      if (v < -0.46) sh = 0.12;
      else if (d > 0.82 && v > 0) sh = 0.94;
      return sample(TEA, clamp(sh, 0, 1), x, y, 0.36);
    }, 4);

    // 2. Floating bobbing honey-glazed lemon wheel slice (6 crisp citrus segments!)
    const lx = cx - 5.2, ly = 75.5 + bob;
    fillEllipse(lx, ly + 2.0, 16.8, 8.2, () => LEMON[0], 5);
    fillEllipse(lx, ly, 16.8, 7.8, (x, y, u) => sample(LEMON, clamp(0.68 - u * 0.18, 0.3, 0.85), x, y, 0.28), 5);
    fillEllipse(lx, ly, 13.8, 6.2, () => LEMON[4], 5);
    for (let j = -6; j <= 6; j++) {
      for (let i = -13; i <= 13; i++) {
        const u = i / 12.0, v = j / 5.2;
        const r2 = u * u + v * v;
        if (r2 <= 0.93) {
          const ang = Math.atan2(v, u) + rot;
          const spoke = Math.abs(Math.sin(ang * 3.0));
          if (spoke > 0.18 && Math.sqrt(r2) > 0.18) {
            const pulp = sample(LEMON, clamp(0.56 - u * 0.18 - v * 0.16 + (hash2(lx + i, ly + j) - 0.5) * 0.14, 0.25, 0.85), Math.round(lx + i), Math.round(ly + j), 0.3);
            pset(lx + i, ly + j, pulp, 5);
          } else {
            pset(lx + i, ly + j, LEMON[4], 5);
          }
        }
      }
    }

    // Floating sliced pale ginger piece tucked beside the lemon
    fillEllipse(cx + 16.6, 78.2 - bob * 0.5, 7.2, 3.6, (x, y, u, v) => {
      return sample(GINGER, clamp(0.62 - v * 0.42 - u * 0.14 + (hash2(x, y) - 0.5) * 0.1, 0, 1), x, y, 0.3);
    }, 5);
    fillEllipse(cx + 15.0, 77.2 - bob * 0.5, 2.0, 1.0, () => hex("#fff4d9"), 5);
    // Bright honey surface glints
    fillEllipse(cx + 9.2 + Math.cos(ph) * 1.8, 82.0, 1.8, 1.0, () => hex("#fff5c2"), 4);
    fillEllipse(cx - 19.5, 80.2, 1.6, 0.9, () => TEA[6], 4);

    // 3. Two curling warm white steam ribbons spiraling gracefully above the mug
    for (let k = 0; k < 2; k++) {
      const spBase = (t / 36 + k * 0.5) % 1;
      const sx0 = cx - 10.5 + k * 24.0;
      for (let s = 0; s < 32; s++) {
        const q = s / 31;
        const life = (spBase + q * 0.65) % 1;
        if (q > 0.06 && q < 0.94) {
          const px = sx0 + Math.sin(q * Math.PI * 2.4 - ph + k * 2.0) * (6.0 + q * 3.2);
          const py = 63.0 - q * 41.0;
          const rad = life > 0.65 ? 1.5 : 3.2;
          fillEllipse(px, py, rad, rad, (x, y, u, v) => sample(STEAM, clamp(0.75 - q * 0.25 - v * 0.2, 0, 1), x, y, 0.3), 9);
        }
      }
    }

    // Crease separating rim & tea liquid
    const sg = new Uint8Array(gBuf);
    for (let y = 5; y < size - 5; y++) {
      const row = y * size;
      for (let x = 5; x < size - 5; x++) {
        const i = row + x;
        if (sg[i] === 3 && (sg[i - 1] === 4 || sg[i + 1] === 4 || sg[i - size] === 4 || sg[i + size] === 4)) cBuf[i] = TEA[0];
      }
    }

    // Selective tinted outer outline
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (cBuf[i]) {
          out[i] = cBuf[i];
          continue;
        }
        const ng = gBuf[i - 1] || gBuf[i + 1] || gBuf[i - size] || gBuf[i + size];
        if (ng) out[i] = ng === 9 ? OUT_STEAM : OUT_DARK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hot_ginger_lemon_mug_hi;
}
]);
