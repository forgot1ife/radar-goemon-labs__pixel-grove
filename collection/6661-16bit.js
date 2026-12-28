window.pixelBatch("6661-16bit",[
function(){
const herbal_mortar_pestle_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    pHi: col("#fffdf7"),
    pLt: col("#f0f5fb"),
    pMd: col("#cddbeb"),
    pSh: col("#96aac8"),
    pDp: col("#5d6d91"),
    rimHi: col("#ffffff"),
    rimIn: col("#dce6f2"),
    rimDk: col("#8497b8"),
    hHi: col("#d4f77a"),
    hLt: col("#8ce04c"),
    hMd: col("#42b342"),
    hSh: col("#227d37"),
    hDp: col("#164a2a"),
    sHi: col("#efffc2"),
    sMd: col("#7ff296"),
    sLt: col("#b8ffba"),
    gSh: col("#394661")
  };

  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    buf[y * W + x] = c;
  }

  function layerCreate() { return new Uint32Array(W * H); }

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (
          src[i - 1] || src[i + 1] ||
          src[i - W] || src[i + W]
        ) {
          dst[i] = outCol;
        }
      }
    }
  }

  function drawSpark(L, cx, cy, sz, cCore, cTip) {
    cx = Math.round(cx); cy = Math.round(cy);
    lput(L, cx, cy, cCore);
    if (sz >= 1) {
      lput(L, cx - 1, cy, cTip); lput(L, cx + 1, cy, cTip);
      lput(L, cx, cy - 1, cTip); lput(L, cx, cy + 1, cTip);
    }
    if (sz >= 2) {
      lput(L, cx - 2, cy, cTip); lput(L, cx + 2, cy, cTip);
      lput(L, cx, cy - 2, cTip); lput(L, cx, cy + 2, cTip);
      lput(L, cx - 1, cy - 1, cCore);
    }
  }

  function drawLeaf(L, cx, cy, ang, len, wid, cHi, cMd, cSh) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -len; u <= len; u += 0.5) {
      const t = u / len;
      const hw = wid * (1 - t * t) * (1 - 0.15 * t);
      for (let v = -hw; v <= hw; v += 0.5) {
        const px = Math.round(cx + u * ca - v * sa);
        const py = Math.round(cy + u * sa + v * ca);
        let c = cMd;
        if (v < -hw * 0.25) c = cHi;
        else if (v > hw * 0.35 || t > 0.65) c = cSh;
        else if (Math.abs(v) < 0.55 && t < 0.7 && t > -0.7) c = cHi;
        lput(L, px, py, c);
      }
    }
  }

  const baseMortarBack = layerCreate();
  const baseMortarFront = layerCreate();
  const cx = 35, rimY = 33, rx = 19, ry = 5.5;

  // Back interior rim wall
  for (let y = 27; y <= 38; y++) {
    for (let x = 14; x <= 56; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - rimY) / ry;
      const d = dx * dx + dy * dy;
      if (d <= 1.0 && y <= rimY + 1) {
        let c = C.pMd;
        if (dy < -0.55) c = C.pHi;
        else if (dx > 0.35) c = C.pSh;
        if (d > 0.78 && dy < -0.1) c = C.rimHi;
        lput(baseMortarBack, x, y, c);
      }
      // Left pouring spout lip back
      const spDx = (x - 16) / 6.5;
      const spDy = (y - 31) / 3.8;
      if (spDx * spDx + spDy * spDy <= 1 && x <= 20 && y >= 28 && y <= 35) {
        lput(baseMortarBack, x, y, y < 31 ? C.rimHi : C.pMd);
      }
    }
  }
  // Hollow shaded interior basin
  for (let y = 29; y <= 39; y++) {
    for (let x = 18; x <= 52; x++) {
      const dx = (x - cx) / (rx - 2.6);
      const dy = (y - (rimY + 0.6)) / (ry - 1.3);
      if (dx * dx + dy * dy <= 1.0) {
        lput(baseMortarBack, x, y, dx > 0.25 ? C.pDp : (dx < -0.25 ? C.pSh : C.pMd));
      }
    }
  }

  // Front porcelain mortar belly + foot ring
  for (let y = 32; y <= 60; y++) {
    let hw;
    if (y <= 35) {
      hw = 19.5 - (y - 32) * 0.4;
    } else if (y <= 53) {
      const t = (y - 35) / 18;
      hw = 18.2 * Math.sqrt(Math.max(0.08, 1 - 0.66 * t * t));
    } else if (y <= 56) {
      hw = 10.6 + (y - 53) * 0.55;
    } else {
      const t = (y - 56) / 4;
      hw = 12.2 - t * 0.9;
    }
    const maxW = Math.round(hw);
    for (let x = cx - maxW; x <= cx + maxW; x++) {
      // Mask behind top curve so inner herb mound shows
      const dx = (x - cx) / (rx + 0.5);
      const frontRimY = rimY + ry * Math.sqrt(Math.max(0, 1 - dx * dx)) - 1.0;
      if (y < frontRimY) continue;

      const nx = (x - cx) / Math.max(1, hw);
      const ny = (y - 32) / 28;
      let c;
      // Front thick lip band
      if (y <= frontRimY + 2.3) {
        if (nx < -0.25) c = C.rimHi;
        else if (nx < 0.35) c = C.pLt;
        else c = C.pMd;
        if (y > frontRimY + 1.4 && nx > -0.6) c = nx > 0.3 ? C.pSh : C.pMd;
      } else if (y >= 54) {
        // Foot base ring with molded shadow groove
        if (y === 54) c = nx > 0.1 ? C.pDp : C.pSh;
        else if (y >= 58) c = nx > 0.0 ? C.pDp : C.pSh;
        else if (nx < -0.3) c = C.pLt;
        else if (nx < 0.28) c = C.pMd;
        else c = C.pSh;
      } else {
        // Curved porcelain belly shading
        const shade = nx * 0.72 + (ny - 0.25) * 0.55;
        if (shade < -0.45) c = C.pHi;
        else if (shade < -0.08) c = C.pLt;
        else if (shade < 0.32) c = C.pMd;
        else if (shade < 0.65) c = C.pSh;
        else c = C.pDp;
        // Glossy crescent specular on upper-left belly
        if (nx > -0.78 && nx < -0.42 && y >= 40 && y <= 49) {
          const sx = (nx + 0.6) / 0.17;
          const sy = (y - 44.5) / 4.4;
          if (sx * sx + sy * sy < 1) c = C.rimHi;
        }
        // Subtle reflected light on bottom-right edge
        if (nx > 0.52 && nx < 0.72 && y >= 43 && y <= 50 && shade > 0.55) {
          c = C.pMd;
        }
        // Soft decorative incised band around waist
        if (y === 39 && nx > -0.82 && nx < 0.82) c = nx > 0.25 ? C.pDp : C.pSh;
        if (y === 40 && nx > -0.8 && nx < 0.4) c = C.pHi;
      }
      lput(baseMortarFront, x, y, c);
    }
  }
  // Cute pouring spout on left side
  for (let y = 30; y <= 37; y++) {
    const spLen = y <= 33 ? (y - 29) * 1.2 : (38 - y) * 1.0;
    for (let x = Math.round(17.5 - spLen); x <= 21; x++) {
      if (x < 12) continue;
      let c = C.pLt;
      if (y <= 31) c = C.rimHi;
      else if (y === 32) c = C.pMd;
      else if (y === 33) c = C.pSh;
      else c = C.pDp;
      if (x <= 14 && y >= 33) c = C.pDp;
      lput(baseMortarFront, x, y, c);
    }
  }
  // Crisp inner spout channel shadow line separating spout from herbs
  lput(baseMortarFront, 15, 31, C.pSh);
  lput(baseMortarFront, 16, 32, C.pDp);
  lput(baseMortarFront, 17, 32, C.pDp);
  lput(baseMortarFront, 18, 33, C.pSh);

  // Subtle decorative sage-green botanical band dot-dash motif on front belly
  for (let x = 23; x <= 47; x += 4) {
    const arcY = 47 + Math.round(2 * (1 - ((x - 35) / 14) ** 2));
    if (x < 45) {
      lput(baseMortarFront, x, arcY, x < 31 ? C.hMd : C.hSh);
      if (x % 8 === 3) {
        lput(baseMortarFront, x - 1, arcY - 1, C.hLt);
        lput(baseMortarFront, x + 1, arcY - 1, C.hMd);
      }
    }
  }

  // Ground shadow
  const shadowMask = [];
  for (let x = 21; x <= 50; x++) {
    const dx = (x - 35) / 14.5;
    if (dx * dx <= 1) shadowMask.push([x, 61]);
  }
  for (let x = 24; x <= 47; x++) {
    const dx = (x - 35) / 11.5;
    if (dx * dx <= 1) shadowMask.push([x, 62]);
  }

  const parts = layerCreate();
  const herbLayer = layerCreate();
  const fxLayer = layerCreate();

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const swirl = t * 2; // 2 smooth stirring circles per loop

    buf.fill(0);
    parts.fill(0);
    herbLayer.fill(0);
    fxLayer.fill(0);

    // 1. Copy mortar back
    for (let i = 0; i < W * H; i++) {
      if (baseMortarBack[i]) parts[i] = baseMortarBack[i];
    }

    // 2. Lush mound of green medicinal herbs inside bowl
    const herbBounce = Math.sin(swirl + 0.8) * 0.7;
    for (let y = 26; y <= 39; y++) {
      for (let x = 18; x <= 52; x++) {
        const dx = (x - 35.5) / 15.2;
        const dy = (y - (32.5 + herbBounce * 0.3)) / 5.4;
        const bump = 0.16 * Math.sin(x * 0.7) + 0.1 * Math.cos(x * 1.1 + y * 0.6);
        if (dx * dx + dy * dy <= 0.92 + bump) {
          let c = C.hMd;
          const hVal = Math.sin(x * 0.9 + f * 0.13) + Math.cos(y * 1.3 - x * 0.5);
          if (y < 30 && dx < 0.2) c = hVal > 0.3 ? C.hHi : C.hLt;
          else if (y < 32 && hVal > 0.6) c = C.hLt;
          else if (dx > 0.38 || y > 35) c = C.hSh;
          if (dx > 0.58 && y > 33) c = C.hDp;
          lput(parts, x, y, c);
        }
      }
    }

    // Fresh herb leaves peeking over right & left sides
    const lSway = Math.sin(swirl) * 0.12;
    drawLeaf(herbLayer, 48, 29, -0.55 + lSway, 7.5, 3.0, C.hHi, C.hLt, C.hMd);
    drawLeaf(herbLayer, 50, 32, -0.05 - lSway * 0.8, 6.2, 2.5, C.hLt, C.hMd, C.hSh);
    drawLeaf(herbLayer, 23, 29, -2.55 - lSway * 0.6, 5.8, 2.4, C.hHi, C.hLt, C.hSh);
    for (let i = 0; i < W * H; i++) {
      if (herbLayer[i]) parts[i] = herbLayer[i];
    }

    // 3. Swirling white porcelain pestle inside the bowl
    const pxBase = 35 + Math.cos(swirl) * 6.5;
    const pyBase = 32.8 + Math.sin(swirl) * 1.8;
    const pxTop = 40.5 + Math.cos(swirl) * 10.5;
    const pyTop = 14.5 + Math.sin(swirl) * 2.2;
    const steps = 42;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const sx = pxBase + (pxTop - pxBase) * u;
      const sy = pyBase + (pyTop - pyBase) * u;
      // Thicker rounded bulb at top handle and grinding base
      const rad = u < 0.25 ? 4.4 - u * 4.5 : (u > 0.82 ? 3.5 + (u - 0.82) * 4.2 : 2.9 + u * 0.9);
      const rCeil = Math.ceil(rad);
      for (let oy = -rCeil; oy <= rCeil; oy++) {
        for (let ox = -rCeil; ox <= rCeil; ox++) {
          if (ox * ox + oy * oy <= rad * rad) {
            const nx = ox / rad;
            const ny = oy / rad;
            let c;
            if (u < 0.14) {
              // Herbal green stain on grinding tip
              c = nx < -0.1 ? C.hLt : (nx < 0.4 ? C.hMd : C.hSh);
            } else if (nx < -0.35 && ny < 0.45) c = C.pHi;
            else if (nx < 0.15) c = C.pLt;
            else if (nx < 0.55) c = C.pMd;
            else c = C.pSh;
            if (nx > 0.72) c = C.pDp;
            lput(parts, Math.round(sx + ox), Math.round(sy + oy), c);
          }
        }
      }
    }
    // Pestle top glossy knob dot
    lput(parts, Math.round(pxTop - 1.5), Math.round(pyTop - 1.5), C.rimHi);
    lput(parts, Math.round(pxTop - 0.5), Math.round(pyTop - 2.0), C.rimHi);

    // Subtle dark crease where pestle meets herbs
    for (let x = 22; x <= 48; x++) {
      const dx = (x - 35) / 14;
      if (dx * dx < 1 && Math.abs(x - pxBase) < 5.5) {
        const yy = Math.round(pyBase + 2.2);
        if (parts[yy * W + x] === C.hMd || parts[yy * W + x] === C.hLt) {
          lput(parts, x, yy, C.hSh);
        }
      }
    }

    // 4. Mortar front lip and belly on top of pestle bottom
    for (let i = 0; i < W * H; i++) {
      if (baseMortarFront[i]) parts[i] = baseMortarFront[i];
    }

    // Tiny stray crushed herb flecks right on the front lip edge
    const fleckShift = Math.round(Math.sin(swirl) * 0.6);
    lput(parts, 26, 36 + (fleckShift > 0 ? 0 : 0), C.hLt);
    lput(parts, 27, 37, C.hMd);
    lput(parts, 41, 36, C.hLt);

    // Apply bold dark outline around whole mortar+herb+pestle silhouette
    applyOutline(parts, buf, C.K);

    // Crisp inner dark separation lines along bottom/right contour of pestle
    for (let y = 16; y <= 34; y++) {
      for (let x = 22; x <= 52; x++) {
        const i = y * W + x;
        if (buf[i] === C.pDp && (buf[i + 1] === C.hLt || buf[i + 1] === C.hHi || buf[i + W] === C.hLt || buf[i + W] === C.hMd)) {
          buf[i] = C.K;
        } else if (buf[i] === C.hHi || buf[i] === C.hLt) {
          if (buf[i + W] === C.pLt || buf[i + W] === C.pMd) buf[i] = C.hHi;
        }
      }
    }

    // Subtle ground shadow under base
    for (let k = 0; k < shadowMask.length; k++) {
      const [sx, sy] = shadowMask[k];
      if (!buf[sy * W + sx]) buf[sy * W + sx] = C.gSh;
    }

    // 5. Aromatic glowing light motes rising from herbs
    for (let m = 0; m < 6; m++) {
      const phase = (f / 48 + m / 6) % 1;
      const my = 27 - phase * 19;
      const mx = 34 + Math.sin(phase * Math.PI * 2 + m * 2.1) * (6.5 + m * 0.8) + (m % 2 === 0 ? -4 : 4);
      if (my < 6 || my > 29) continue;
      if (buf[Math.round(my) * W + Math.round(mx)]) continue;
      const sparkSize = phase < 0.18 || phase > 0.82 ? 0 : (phase > 0.35 && phase < 0.65 && m % 2 === 0 ? 2 : 1);
      drawSpark(fxLayer, mx, my, sparkSize, C.sHi, m % 2 === 0 ? C.sMd : C.sLt);
    }

    // Tiny aromatic mini-leaf dot floating upward
    const fl = (f / 48) % 1;
    const fy = 26 - fl * 17;
    const fx = 24 + Math.sin(fl * Math.PI * 2) * 3.5;
    if (fy >= 7 && fy <= 26) {
      const ix = Math.round(fx), iy = Math.round(fy);
      lput(fxLayer, ix, iy, C.hHi);
      lput(fxLayer, ix + 1, iy, C.hLt);
      lput(fxLayer, ix, iy + 1, C.hMd);
    }

    // Add sparkles directly (glowing light particles look crisp without heavy outline)
    for (let i = 0; i < W * H; i++) {
      if (fxLayer[i] && !buf[i]) buf[i] = fxLayer[i];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herbal_mortar_pestle_16bit;
},
function(){
const vintage_desk_fan_mint_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    mHi: col("#daf9ed"),
    mLt: col("#91e0c7"),
    mMd: col("#4eb59c"),
    mSh: col("#2e8274"),
    mDp: col("#1c4d49"),
    bHi: col("#fff2a6"),
    bLt: col("#f5ca56"),
    bMd: col("#c98a28"),
    bSh: col("#7a4a1a"),
    wHi: col("#ffffff"),
    wLt: col("#dce6f2"),
    wMd: col("#9cb0c9"),
    wSh: col("#5c6d8a"),
    btnR: col("#f05a5a"),
    btnRHi: col("#ff9e9e"),
    btnC: col("#fff3d1"),
    btnM: col("#77d9bc"),
    wind: col("#e3faff"),
    wind2: col("#a6ecff"),
    gSh: col("#2f404a")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  function drawLine(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lput(L, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  // Precompute static vintage dome base
  const baseLayer = new Uint32Array(W * H);
  const cx = 34;
  for (let y = 45; y <= 61; y++) {
    let hw;
    if (y <= 50) {
      hw = 4.2 + (y - 45) * 0.4;
    } else if (y <= 57) {
      const t = (y - 50) / 7;
      hw = 6.2 + Math.sin(t * Math.PI * 0.5) * 9.5;
    } else if (y === 58) {
      hw = 15.8;
    } else {
      hw = 15.2 - (y - 59) * 0.6;
    }
    const mw = Math.round(hw);
    for (let x = cx - mw; x <= cx + mw; x++) {
      const nx = (x - cx) / Math.max(1, hw);
      let c;
      if (y === 58) {
        c = nx < -0.3 ? C.bHi : (nx < 0.25 ? C.bLt : C.bMd);
      } else if (y >= 59) {
        c = nx > 0.25 ? C.mDp : C.mSh;
      } else if (y <= 50) {
        c = nx < -0.35 ? C.mHi : (nx < 0.15 ? C.mLt : (nx < 0.55 ? C.mMd : C.mSh));
      } else {
        const sh = nx * 0.72 + ((y - 51) / 8) * 0.35;
        if (sh < -0.32) c = C.mHi;
        else if (sh < 0.05) c = C.mLt;
        else if (sh < 0.42) c = C.mMd;
        else if (sh < 0.72) c = C.mSh;
        else c = C.mDp;
      }
      lput(baseLayer, x, y, c);
    }
  }
  // Cute vintage speed buttons on front base
  for (let i = 0; i < 3; i++) {
    const bx = 28 + i * 5;
    const by = 55;
    const bc = i === 0 ? C.btnR : (i === 1 ? C.btnC : C.btnM);
    const bh = i === 0 ? C.btnRHi : C.wHi;
    lput(baseLayer, bx, by, bh);
    lput(baseLayer, bx + 1, by, bc);
    lput(baseLayer, bx, by + 1, C.K);
    lput(baseLayer, bx + 1, by + 1, bc);
    lput(baseLayer, bx + 2, by + 1, C.mDp);
  }
  // Brass neck hinge bolt
  for (let oy = -2; oy <= 2; oy++) {
    for (let ox = -2; ox <= 2; ox++) {
      if (ox * ox + oy * oy <= 4.2) {
        lput(baseLayer, cx + ox, 47 + oy, ox < 0 && oy < 0 ? C.bHi : (ox > 0 ? C.bMd : C.bLt));
      }
    }
  }

  const headLayer = new Uint32Array(W * H);
  const motorLayer = new Uint32Array(W * H);
  const bladeLayer = new Uint32Array(W * H);
  const wireLayer = new Uint32Array(W * H);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const yaw = Math.sin(t) * 0.24; // gentle left-right oscillation
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const spin = t * 4; // brisk steady blade spin

    buf.fill(0);
    headLayer.fill(0);
    motorLayer.fill(0);
    bladeLayer.fill(0);
    wireLayer.fill(0);

    // 1. Copy base
    for (let i = 0; i < W * H; i++) {
      if (baseLayer[i]) headLayer[i] = baseLayer[i];
    }

    const headX = cx + sinY * 4.5;
    const headY = 27.5 + Math.cos(t * 2) * 0.4;
    const R = 18.2;

    // 2. Rounded mint motor housing peeking behind head opposite to yaw
    const mcx = headX - sinY * 14.5;
    const mcy = headY + 1.0;
    for (let y = Math.round(mcy - 10); y <= Math.round(mcy + 10); y++) {
      for (let x = Math.round(mcx - 10); x <= Math.round(mcx + 10); x++) {
        const dx = (x - mcx) / 9.2;
        const dy = (y - mcy) / 9.6;
        if (dx * dx + dy * dy <= 1.0) {
          let c = C.mMd;
          if (dy < -0.45 && dx < 0.2) c = C.mLt;
          else if (dy > 0.35 || dx > 0.45) c = C.mDp;
          else if (dy > 0.1) c = C.mSh;
          if (dy > -0.25 && dy < 0.35 && Math.abs(Math.round(y - mcy)) % 2 === 0 && Math.abs(dx) < 0.55) {
            c = C.mDp;
          }
          lput(motorLayer, x, y, c);
        }
      }
    }
    // Small brass oscillation knob on rear top
    lput(motorLayer, Math.round(mcx - sinY * 2), Math.round(mcy - 10), C.bLt);
    lput(motorLayer, Math.round(mcx - sinY * 2 - 1), Math.round(mcy - 10), C.bHi);
    for (let i = 0; i < W * H; i++) {
      if (motorLayer[i]) headLayer[i] = motorLayer[i];
    }

    // 3. Elliptical projection helper for fan face
    const rxFace = R * (0.86 + 0.14 * cosY);
    const ryFace = R;

    // Slight dark back housing disk behind blades
    for (let y = Math.round(headY - ryFace); y <= Math.round(headY + ryFace); y++) {
      for (let x = Math.round(headX - rxFace); x <= Math.round(headX + rxFace); x++) {
        const dx = (x - headX) / (rxFace + 0.8);
        const dy = (y - headY) / (ryFace + 0.8);
        if (dx * dx + dy * dy <= 1.0 && dx * dx + dy * dy >= 0.78) {
          const lit = dx < -0.25 && dy < 0.2;
          lput(headLayer, x, y, lit ? C.wLt : (dx > 0.35 || dy > 0.45 ? C.wSh : C.wMd));
        }
      }
    }

    // 4. Spinning 4 vintage rounded paddle blades in pale mint
    const bladeLen = R - 3.0;
    for (let y = Math.round(headY - bladeLen); y <= Math.round(headY + bladeLen); y++) {
      for (let x = Math.round(headX - bladeLen); x <= Math.round(headX + bladeLen); x++) {
        const ux = (x - headX) / (0.86 + 0.14 * cosY);
        const uy = y - headY;
        const r = Math.hypot(ux, uy);
        if (r < 2.2 || r > bladeLen) continue;
        const ang = Math.atan2(uy, ux) - spin;
        // 4 curved paddle blades
        const rel = (((ang % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2)) / (Math.PI / 2);
        const curve = 0.08 * (r / bladeLen);
        const p = (rel + curve) % 1;
        const widthFactor = 0.32 + 0.36 * Math.sin(Math.min(1, r / bladeLen) * Math.PI * 0.88);
        if (p < widthFactor) {
          let c;
          if (p < 0.12) c = C.mHi;
          else if (p < widthFactor * 0.55) c = uy < 0 ? C.mHi : C.mLt;
          else if (p < widthFactor * 0.85) c = C.mMd;
          else c = C.mSh;
          if (r > bladeLen - 1.3) c = C.mHi;
          lput(bladeLayer, x, y, c);
        } else if (p >= widthFactor && p < widthFactor + 0.11 && r > 6 && ((x + y) & 1) === 0) {
          // Crisp 16-bit motion swoosh gleam
          lput(bladeLayer, x, y, C.mHi);
        }
      }
    }
    for (let i = 0; i < W * H; i++) {
      if (bladeLayer[i]) headLayer[i] = bladeLayer[i];
    }

    // 5. Wire metal guard in front (concentric rings + radial spokes)
    const rimCol = (dx, dy) => (dx < -0.25 && dy < 0.25 ? C.wHi : (dx > 0.3 || dy > 0.4 ? C.wSh : C.wMd));
    // Radial spokes (8 clean spokes rotated with subtle yaw)
    for (let s = 0; s < 8; s++) {
      const sa = (s / 8) * Math.PI * 2 + 0.2;
      const sx1 = headX + Math.cos(sa) * 4.5 * (0.86 + 0.14 * cosY);
      const sy1 = headY + Math.sin(sa) * 4.5;
      const sx2 = headX + Math.cos(sa) * (rxFace - 0.5);
      const sy2 = headY + Math.sin(sa) * (ryFace - 0.5);
      drawLine(wireLayer, sx1, sy1, sx2, sy2, s === 5 || s === 6 ? C.wHi : C.wLt);
    }
    // Inner guard rings
    [0.44, 0.72, 0.96].forEach((rf, ri) => {
      const steps = ri === 2 ? 120 : 80;
      for (let k = 0; k < steps; k++) {
        const a = (k / steps) * Math.PI * 2;
        const dx = Math.cos(a), dy = Math.sin(a);
        const px = Math.round(headX + dx * rxFace * rf);
        const py = Math.round(headY + dy * ryFace * rf);
        lput(wireLayer, px, py, ri === 2 ? rimCol(dx, dy) : (dy < 0 ? C.wLt : C.wMd));
        if (ri === 2) {
          const px2 = Math.round(headX + dx * (rxFace * rf - 0.8));
          const py2 = Math.round(headY + dy * (ryFace * rf - 0.8));
          lput(wireLayer, px2, py2, dx < 0 && dy < 0 ? C.wHi : C.wMd);
        }
      }
    });
    // Cute center brass & mint hub badge
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        const d = (ox / (0.88 + 0.12 * cosY)) ** 2 + oy * oy;
        if (d <= 22) {
          let c;
          if (d > 14) c = ox < 0 && oy < 0 ? C.bHi : (ox > 0 || oy > 0 ? C.bSh : C.bMd);
          else if (ox < -1 && oy < -1) c = C.mHi;
          else if (ox > 1 && oy > 1) c = C.mSh;
          else c = C.mLt;
          lput(wireLayer, Math.round(headX + ox), Math.round(headY + oy), c);
        }
      }
    }
    lput(wireLayer, Math.round(headX - 1), Math.round(headY - 1), C.wHi);
    for (let i = 0; i < W * H; i++) {
      if (wireLayer[i]) headLayer[i] = wireLayer[i];
    }

    // Apply bold dark outline
    applyOutline(headLayer, buf, C.K);

    // Subtle ground shadow under base
    for (let x = 20; x <= 48; x++) {
      if (!buf[62 * W + x]) buf[62 * W + x] = C.gSh;
    }

    // Subtle breezy air puff lines on whichever side fan points toward
    const puffSide = yaw >= 0 ? 1 : -1;
    const puffAlpha = Math.abs(sinY) / 0.24;
    if (puffAlpha > 0.25) {
      for (let p = 0; p < 2; p++) {
        const ph = (f / 48 * 2 + p * 0.5) % 1;
        const bx = headX + puffSide * (20 + ph * 6);
        const by = headY - 6 + p * 12 + Math.sin(ph * Math.PI * 2) * 1.5;
        const len = 3 + (ph < 0.5 ? 2 : 0);
        for (let k = 0; k < len; k++) {
          const ix = Math.round(bx + puffSide * k);
          const iy = Math.round(by);
          if (ix >= 4 && ix < W - 4 && !buf[iy * W + ix]) {
            buf[iy * W + ix] = k === 0 ? C.wind : C.wind2;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_desk_fan_mint_16bit;
},
function(){
const colorful_paper_windmill_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    bHi: col("#fae9a2"),
    bLt: col("#dfba62"),
    bMd: col("#ad7f32"),
    bSh: col("#6e4b1c"),
    pinHi: col("#ffffff"),
    pinLt: col("#ff8c7a"),
    pinMd: col("#d93244"),
    pinSh: col("#7a1d2e"),
    wind1: col("#eafaff"),
    wind2: col("#9be8ff")
  };

  // 4 classic vibrant pinwheel colors: [highlight, main, shadow, backFold]
  const BLADES = [
    [col("#ffadad"), col("#f04652"), col("#ba2339"), col("#751a30")], // red
    [col("#a6e4ff"), col("#3699ed"), col("#1f64ba"), col("#173a75")], // blue
    [col("#fff6b0"), col("#ffc833"), col("#d98b16"), col("#8f5212")], // yellow
    [col("#b8fa98"), col("#40c954"), col("#218f40"), col("#185730")]  // green
  ];

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  function drawLine(L, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lput(L, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  function tri(L, ax, ay, bx, by, cx, cy, shadeFn) {
    const minX = Math.max(3, Math.floor(Math.min(ax, bx, cx)));
    const maxX = Math.min(W - 4, Math.ceil(Math.max(ax, bx, cx)));
    const minY = Math.max(3, Math.floor(Math.min(ay, by, cy)));
    const maxY = Math.min(H - 4, Math.ceil(Math.max(ay, by, cy)));
    const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / denom;
        const v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / denom;
        const w = 1 - u - v;
        if (u >= -0.025 && v >= -0.025 && w >= -0.025) {
          lput(L, x, y, shadeFn(u, v, w, x, y));
        }
      }
    }
  }

  const parts = new Uint32Array(W * H);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const rot = -0.35 + t * 2; // joyful steady rotation, classic attractive angle at f=0!
    const bobX = Math.sin(t) * 0.6;
    const cx = 34 + bobX;
    const cy = 28.0;

    buf.fill(0);
    parts.fill(0);

    // 1. Sturdy warm bamboo stick centered gracefully behind pinwheel
    for (let y = 30; y <= 61; y++) {
      const progress = (y - 30) / 31;
      const sx = cx + 0.6 + progress * 1.4 - bobX * progress * 0.85;
      const node = (y === 47 || y === 56);
      const hw = node ? 2.5 : 2.0;
      for (let ox = -3; ox <= 3; ox++) {
        if (Math.abs(ox) > hw) continue;
        let c;
        if (node) c = ox < 0 ? C.bLt : C.bSh;
        else if (ox <= -1.2) c = C.bHi;
        else if (ox <= 0.1) c = C.bLt;
        else if (ox <= 1.2) c = C.bMd;
        else c = C.bSh;
        lput(parts, Math.round(sx + ox), y, c);
      }
    }
    lput(parts, Math.round(cx + 1.5), 62, C.bSh);
    lput(parts, Math.round(cx + 2.5), 62, C.bSh);

    // 2. Classic full origami pinwheel geometry!
    // Each of the 4 square-cornered quadrants has:
    //  - a wide shaded BACK corner triangle (darker back of paper)
    //  - a plump curved FRONT folded sail arching smoothly toward the hub!
    const R_DIAG = 21.0; // outer flat point
    const R_EDGE = 15.2; // square flat side midpoint
    const R_CURL = 11.4; // tucked inner curve corner

    for (let i = 0; i < 4; i++) {
      const pal = BLADES[i];
      const a = rot + i * (Math.PI / 2);
      // Shaded back paper triangle fills corner between radial edge and outer diagonal tip
      const p0x = cx, p0y = cy;
      const p1x = cx + Math.cos(a + 0.0) * R_EDGE;
      const p1y = cy + Math.sin(a + 0.0) * R_EDGE;
      const p2x = cx + Math.cos(a + 0.785) * R_DIAG;
      const p2y = cy + Math.sin(a + 0.785) * R_DIAG;
      const p3x = cx + Math.cos(a + 1.57) * R_EDGE;
      const p3y = cy + Math.sin(a + 1.57) * R_EDGE;

      tri(parts, p0x, p0y, p2x, p2y, p3x, p3y, (u, v, w) => {
        if (u > 0.42 && w < 0.25) return pal[2];
        return pal[3];
      });
      // Back corner outer crisp line separating wing from next quadrant
      drawLine(parts, p0x, p0y, p3x, p3y, C.K);
    }

    // 3. Plump bright curled front folded petals sweeping over the back corners!
    for (let i = 0; i < 4; i++) {
      const pal = BLADES[i];
      const a = rot + i * (Math.PI / 2);
      const p0x = cx, p0y = cy;
      const tipX = cx + Math.cos(a + 0.76) * R_DIAG;
      const tipY = cy + Math.sin(a + 0.76) * R_DIAG;
      const midX = cx + Math.cos(a + 0.04) * R_EDGE;
      const midY = cy + Math.sin(a + 0.04) * R_EDGE;
      const curlX = cx + Math.cos(a + 0.42) * R_CURL;
      const curlY = cy + Math.sin(a + 0.42) * R_CURL;

      // Full bright front sail triangle (tip -> mid -> center)
      tri(parts, p0x, p0y, tipX, tipY, midX, midY, (u, v, w, px, py) => {
        const upLit = (py - cy) * -0.5 + (px - cx) * -0.4;
        if (w > 0.62) return pal[2];
        if (v < 0.14 && u > 0.18) return pal[0];
        if (w < 0.12 && u > 0.22) return pal[0];
        if (upLit > 1.5 && v > 0.18) return pal[0];
        if (v > 0.60) return pal[2];
        return pal[1];
      });
      // Small arched curl lip near the pin hub
      tri(parts, p0x, p0y, curlX, curlY, tipX, tipY, (u, v, w) => {
        if (v > 0.55) return pal[0];
        if (u > 0.55) return pal[2];
        return pal[1];
      });

      // Crisp folded paper seam line separating curled front sail from darker back fold!
      drawLine(parts, p0x, p0y, tipX, tipY, C.K);
      // Bright crest specular right beside fold crease
      drawLine(parts,
        cx + Math.cos(a + 0.64) * 5, cy + Math.sin(a + 0.64) * 5,
        cx + Math.cos(a + 0.70) * (R_DIAG - 2), cy + Math.sin(a + 0.70) * (R_DIAG - 2),
        pal[0]);
    }

    // 4. Bold dark outline around whole pinwheel + bamboo stick
    applyOutline(parts, buf, C.K);

    // 5. Crisp glossy red & white center pushpin cap
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = ox * ox + oy * oy;
        const px = Math.round(cx + ox), py = Math.round(cy + oy);
        if (d <= 16.5 && d > 10.5) {
          buf[py * W + px] = C.K;
        } else if (d <= 10.5) {
          let c;
          if (ox <= -1 && oy <= -1) c = C.pinHi;
          else if (ox < 1 && oy < 1) c = C.pinLt;
          else if (ox > 1 || oy > 1) c = C.pinSh;
          else c = C.pinMd;
          buf[py * W + px] = c;
        }
      }
    }

    // Subtle delicate wind curl flowing smoothly on the right/left
    for (let w = 0; w < 2; w++) {
      const ph = (f / 48 * 2 + w * 0.5) % 1;
      const wx = 10 + ph * 46;
      const wy = (w === 0 ? 11 : 45) + Math.sin(ph * Math.PI * 2) * 1.4;
      for (let k = 0; k < 4; k++) {
        const ix = Math.round(wx + k);
        const iy = Math.round(wy);
        if (ix >= 5 && ix < W - 5 && !buf[iy * W + ix]) {
          buf[iy * W + ix] = k % 2 === 0 ? C.wind1 : C.wind2;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return colorful_paper_windmill_16bit;
},
function(){
const wooden_pencil_sharpener_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    rHi: col("#ffb0a3"),
    rLt: col("#f25e5e"),
    rMd: col("#c92a3d"),
    rSh: col("#8a1c30"),
    rDp: col("#521325"),
    mHi: col("#ffffff"),
    mLt: col("#d4e0ee"),
    mMd: col("#94a7bf"),
    mSh: col("#586882"),
    dHi: col("#fff8eb"),
    dLt: col("#eddcc7"),
    dMd: col("#c7ab91"),
    dSh: col("#8f725b"),
    yHi: col("#fff6ab"),
    yLt: col("#ffd23d"),
    yMd: col("#de961b"),
    ySh: col("#995c16"),
    pHi: col("#ffccd9"),
    pMd: col("#f27999"),
    pSh: col("#b54365"),
    wHi: col("#f7deb0"),
    wMd: col("#d4a464"),
    wSh: col("#916330"),
    gSh: col("#363d4a")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  function drawLineThick(L, x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (ox * ox + oy * oy <= r * r) {
            lput(L, Math.round(cx + ox), Math.round(cy + oy), fn(ox, oy, u));
          }
        }
      }
    }
  }

  const baseBody = new Uint32Array(W * H);

  // Retro curved domed red sharpener body (centered nicely so pencil+crank stay inside 84%!)
  for (let y = 20; y <= 42; y++) {
    const t = (y - 20) / 22;
    const roundTop = t < 0.45 ? (1 - Math.sin((t / 0.45) * Math.PI * 0.5)) * 6.5 : 0;
    const xL = Math.round(24 + roundTop);
    const xR = Math.round(48 - roundTop * 0.7);
    for (let x = xL; x <= xR; x++) {
      const nx = (x - (xL + xR) * 0.5) / Math.max(1, (xR - xL) * 0.5);
      let c;
      if (y <= 23) c = nx < 0.25 ? C.rHi : C.rLt;
      else if (nx < -0.52) c = C.rHi;
      else if (nx < -0.02) c = C.rLt;
      else if (nx < 0.45) c = C.rMd;
      else if (nx < 0.78) c = C.rSh;
      else c = C.rDp;
      if (y >= 40) c = nx > 0.25 ? C.rDp : C.rSh;
      lput(baseBody, x, y, c);
    }
  }
  // Curved red side panel on the right
  for (let y = 25; y <= 55; y++) {
    for (let x = 44; x <= 50; x++) {
      if (y < 29 && x > 48) continue;
      lput(baseBody, x, y, y < 30 ? C.rMd : (x >= 49 ? C.rDp : C.rSh));
    }
  }
  // Cream-white shavings drawer (bottom half) with rounded translucent front pane
  for (let y = 41; y <= 55; y++) {
    for (let x = 24; x <= 44; x++) {
      const nx = (x - 34) / 10;
      let c;
      if (y === 41) c = C.dSh;
      else if (y >= 46 && y <= 52 && x >= 27 && x <= 41) {
        if ((x === 27 || x === 41) && (y === 46 || y === 52)) {
          c = C.dMd;
        } else {
          const wave = Math.sin(x * 0.8 + y * 0.5);
          c = wave > 0.35 ? C.wHi : (wave > -0.3 ? C.wMd : C.wSh);
          if (y === 46) c = C.dSh;
          if (y === 52) c = C.dHi;
        }
      } else if (nx < -0.45) c = C.dHi;
      else if (nx < 0.2) c = C.dLt;
      else c = C.dMd;
      if (y === 55) c = C.dSh;
      lput(baseBody, x, y, c);
    }
  }
  // Chrome pull tab on drawer front
  for (let x = 31; x <= 37; x++) {
    lput(baseBody, x, 43, C.mHi);
    lput(baseBody, x, 44, C.mMd);
  }
  // Solid red & silver mounting base plate
  for (let y = 55; y <= 59; y++) {
    for (let x = 22; x <= 50; x++) {
      let c;
      if (y === 55) c = x < 35 ? C.rLt : C.rMd;
      else if (y === 56) c = x < 31 ? C.rMd : C.rSh;
      else if (y === 57) c = x < 33 ? C.mLt : C.mMd;
      else c = x < 36 ? C.mMd : C.mSh;
      lput(baseBody, x, y, c);
    }
  }
  lput(baseBody, 24, 57, C.mHi);
  lput(baseBody, 47, 57, C.mSh);

  // Shiny circular silver chuck bezel on front left
  const bx = 27, by = 33;
  for (let oy = -6; oy <= 6; oy++) {
    for (let ox = -5; ox <= 5; ox++) {
      const d = (ox / 4.8) ** 2 + (oy / 6.0) ** 2;
      if (d <= 1.0 && d > 0.34) {
        lput(baseBody, bx + ox, by + oy, ox < 0 && oy < 0 ? C.mHi : (ox > 1 || oy > 2 ? C.mSh : C.mLt));
      } else if (d <= 0.34) {
        lput(baseBody, bx + ox, by + oy, C.K);
      }
    }
  }
  // Smooth curved dome specular highlight strip
  for (let x = 29; x <= 40; x++) {
    lput(baseBody, x, 22, C.rHi);
    if (x < 36) lput(baseBody, x, 23, C.rHi);
  }

  const parts = new Uint32Array(W * H);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const crankAng = t * 2;
    const vib = Math.sin(crankAng * 2) * 0.4;

    buf.fill(0);
    parts.fill(0);

    for (let i = 0; i < W * H; i++) {
      if (baseBody[i]) parts[i] = baseBody[i];
    }

    // Crisp iconic yellow hexagonal pencil inserted from upper-left (compact, unmistakable eraser + ferrule!)
    const pLen = 17.5;
    const pAng = 0.28 + vib * 0.02;
    const pxEnd = 26.5;
    const pyEnd = 32.5 + vib * 0.4;
    const ux = -Math.cos(pAng), uy = -Math.sin(pAng);
    const vx = -uy, vy = ux;
    for (let u = 0; u <= pLen; u += 0.4) {
      for (let v = -2.6; v <= 2.6; v += 0.4) {
        const px = Math.round(pxEnd + ux * u + vx * v);
        const py = Math.round(pyEnd + uy * u + vy * v);
        let c;
        if (u < 1.8) {
          c = v < -0.5 ? C.wHi : (v > 1.0 ? C.wSh : C.wMd);
        } else if (u < 11.4) {
          // Clean 3-stripe hexagonal yellow body
          if (v < -0.8) c = C.yHi;
          else if (v < 0.9) c = C.yLt;
          else c = C.yMd;
          if (v > 1.9) c = C.ySh;
        } else if (u < 14.3) {
          // Silver striped metal ferrule
          const band = Math.floor((u - 11.4) * 1.6) & 1;
          c = v < -0.6 ? C.mHi : (band ? C.mLt : C.mMd);
          if (v > 1.4) c = C.mSh;
        } else {
          // Cute rounded pink eraser cap!
          if (u > 16.4 && Math.abs(v) > 1.8) continue;
          c = v < -0.7 ? C.pHi : (v > 1.2 ? C.pSh : C.pMd);
        }
        lput(parts, px, py, c);
      }
    }

    // Silver rear crank arm + glossy red cylindrical handle spinning smoothly on right
    const pivotX = 48.5, pivotY = 32.0;
    const armRx = 6.5, armRy = 12.2;
    const kx = pivotX + Math.sin(crankAng) * armRx * 0.4 + 2.8;
    const ky = pivotY + Math.cos(crankAng) * armRy;
    const depth = Math.sin(crankAng);

    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        if (ox * ox + oy * oy <= 8) {
          lput(parts, Math.round(pivotX + ox), Math.round(pivotY + oy),
            ox < 0 && oy < 0 ? C.mHi : (ox > 1 ? C.mSh : C.mMd));
        }
      }
    }

    drawLineThick(parts, pivotX, pivotY, kx, ky, 1.6, (ox, oy) => {
      if (ox <= -0.7 && oy <= 0.5) return C.mHi;
      if (ox > 0.7 || oy > 0.9) return C.mSh;
      return depth > 0 ? C.mLt : C.mMd;
    });

    const knobLen = 5.4;
    for (let u = 0; u <= knobLen; u += 0.5) {
      const r = u > knobLen - 1.3 ? 2.4 : 2.9;
      for (let oy = -3; oy <= 3; oy++) {
        if (Math.abs(oy) > r) continue;
        const px = Math.round(kx + u);
        const py = Math.round(ky + oy);
        let c;
        if (oy <= -1.2) c = C.rHi;
        else if (oy <= 0.4) c = C.rLt;
        else if (oy <= 1.6) c = C.rMd;
        else c = C.rSh;
        if (u > knobLen - 1.0) c = oy < 0 ? C.rLt : C.rDp;
        lput(parts, px, py, c);
      }
    }

    applyOutline(parts, buf, C.K);

    // Cute dancing curled golden wood shavings hopping near the top
    for (let s = 0; s < 3; s++) {
      const ph = (f / 48 * 2 + s * 0.33) % 1;
      const arc = Math.sin(ph * Math.PI);
      const sx = 29 + s * 5 + Math.sin(ph * Math.PI * 2 + s) * 2.0;
      const sy = 18 - arc * 5.0;
      if (sy >= 8 && sy <= 22) {
        const ix = Math.round(sx), iy = Math.round(sy);
        if (!buf[iy * W + ix]) {
          buf[iy * W + ix] = C.wHi;
          buf[iy * W + ix + 1] = C.wMd;
          buf[(iy + 1) * W + ix + 1] = C.wSh;
          if (arc > 0.35) buf[(iy + 1) * W + ix] = C.wHi;
        }
      }
    }

    // Metallic sparkle on bezel
    const glint = f % 24;
    if (glint < 6) {
      const gx = 25, gy = 28;
      buf[gy * W + gx] = C.mHi;
      if (glint > 1 && glint < 5) {
        buf[gy * W + gx - 1] = C.mHi; buf[gy * W + gx + 1] = C.mHi;
        buf[(gy - 1) * W + gx] = C.mHi; buf[(gy + 1) * W + gx] = C.mHi;
      }
    }

    // Ground shadow
    for (let x = 23; x <= 49; x++) {
      if (!buf[60 * W + x]) buf[60 * W + x] = C.gSh;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pencil_sharpener_16bit;
},
function(){
const tiled_moroccan_stool_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    tWht: col("#fffdf4"),
    tSky: col("#9edcf2"),
    tTurq: col("#42b8d6"),
    tBlue: col("#2474cc"),
    tCob: col("#1b438a"),
    tGrt: col("#d4e4ed"),
    tGold: col("#f2c14e"),
    wHi: col("#ebb073"),
    wLt: col("#c98147"),
    wMd: col("#945228"),
    wSh: col("#613118"),
    wDp: col("#3d1e12"),
    bHi: col("#fff0a8"),
    bMd: col("#d69a33"),
    glaze: col("#ffffff"),
    glaze2: col("#c9f8ff"),
    gSh: col("#3a2f3d")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  function drawSpark(cx, cy, sz) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 5 || cx > W - 6 || cy < 5 || cy > H - 6) return;
    buf[cy * W + cx] = C.glaze;
    if (sz >= 1) {
      buf[cy * W + cx - 1] = C.glaze2;
      buf[cy * W + cx + 1] = C.glaze2;
      buf[(cy - 1) * W + cx] = C.glaze2;
      buf[(cy + 1) * W + cx] = C.glaze2;
    }
    if (sz >= 2) {
      buf[cy * W + cx - 2] = C.glaze;
      buf[cy * W + cx + 2] = C.glaze;
      buf[(cy - 2) * W + cx] = C.glaze;
      buf[(cy + 2) * W + cx] = C.glaze;
    }
  }

  function drawTurnedLeg(L, xTop, yTop, xBot, yBot, dark) {
    for (let y = yTop; y <= yBot; y++) {
      const t = (y - yTop) / (yBot - yTop);
      const cx = xTop + (xBot - xTop) * t;
      // Lathe-turned bead profile
      const bead = Math.sin(t * Math.PI * 3.0) * 0.65;
      const hw = 2.6 - t * 0.8 + bead + (y > yBot - 3 ? 0.5 : 0);
      for (let ox = -4; ox <= 4; ox++) {
        if (Math.abs(ox) > hw) continue;
        let c;
        if (dark) {
          c = ox < -0.5 ? C.wMd : (ox < 0.8 ? C.wSh : C.wDp);
        } else {
          if (ox < -1.1) c = C.wHi;
          else if (ox < 0.0) c = C.wLt;
          else if (ox < 1.1) c = C.wMd;
          else c = C.wSh;
        }
        // Dark collar ring at narrow lathe joints
        if (Math.abs(t - 0.33) < 0.04 || Math.abs(t - 0.66) < 0.04) c = dark ? C.wDp : C.wSh;
        lput(L, Math.round(cx + ox), y, c);
      }
    }
  }

  function drawStretcher(L, x0, y0, x1, y1, dark) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = Math.round(x0 + (x1 - x0) * u);
      const py = Math.round(y0 + (y1 - y0) * u);
      lput(L, px, py - 1, dark ? C.wMd : C.wHi);
      lput(L, px, py, dark ? C.wSh : C.wLt);
      lput(L, px, py + 1, dark ? C.wDp : C.wMd);
    }
  }

  // Precompute static Moroccan stool with crisp radial 8-point geometric star mosaic top
  const stoolBase = new Uint32Array(W * H);
  const tileMask = new Uint8Array(W * H);
  const cx = 34, cy = 22.0, rx = 24.5, ry = 11.4;

  // 1. Back legs + back stretcher (darker for depth)
  drawTurnedLeg(stoolBase, 24, 31, 21, 56, true);
  drawTurnedLeg(stoolBase, 44, 31, 47, 56, true);
  drawStretcher(stoolBase, 22, 46, 46, 46, true);
  // Side stretchers connecting back to front
  drawStretcher(stoolBase, 19, 49, 22, 46, true);
  drawStretcher(stoolBase, 49, 49, 46, 46, true);

  // 2. Front legs + front stretcher
  drawTurnedLeg(stoolBase, 20, 33, 16, 61, false);
  drawTurnedLeg(stoolBase, 48, 33, 52, 61, false);
  drawStretcher(stoolBase, 17, 50, 51, 50, false);

  // 3. Thick wooden molded apron under tile top
  for (let y = 22; y <= 38; y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const dx = (x - cx) / (rx + 0.6);
      const botArc = cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
      if (dx * dx <= 1.0 && y >= botArc - 1 && y <= botArc + 5.8) {
        const nx = dx;
        let c;
        if (y <= botArc + 0.6) c = nx < 0.25 ? C.bHi : C.bMd; // thin brass inlay lip
        else if (y >= botArc + 4.4) c = nx > 0.2 ? C.wDp : C.wSh;
        else if (nx < -0.45) c = C.wHi;
        else if (nx < 0.05) c = C.wLt;
        else if (nx < 0.5) c = C.wMd;
        else c = C.wSh;
        lput(stoolBase, x, y, c);
      }
    }
  }
  // Tiny brass decorative studs along apron
  for (let s = -4; s <= 4; s++) {
    const dx = s * 0.2;
    const sx = Math.round(cx + dx * rx);
    const sy = Math.round(cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry + 2.8);
    lput(stoolBase, sx, sy, s < 1 ? C.bHi : C.bMd);
  }

  // 4. Circular Moroccan geometric mosaic tile top
  for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) continue;
      const r = Math.sqrt(d2);
      const ang = Math.atan2(dy, dx);

      let c;
      if (r > 0.90) {
        // Outer deep cobalt ceramic rim ring
        c = dy < -0.2 ? C.tBlue : C.tCob;
      } else if (r > 0.78) {
        // Scalloped alternating white/turquoise border tiles
        const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
        const edge = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 16) % 1 - 0.5);
        if (edge > 0.43) c = C.tGrt;
        else c = seg % 2 === 0 ? C.tWht : C.tTurq;
      } else {
        // Jewel-like radial 8-point Moroccan star & alternating cobalt/white/turquoise petals
        const petals = Math.cos(ang * 8);
        const rStarInner = 0.34 + 0.12 * petals;
        const rStarOuter = 0.62 + 0.12 * Math.cos(ang * 8 + Math.PI);
        if (r < 0.13) {
          c = C.tGold;
        } else if (r < 0.21) {
          c = C.tWht;
        } else if (Math.abs(r - rStarInner) < 0.055 || Math.abs(r - rStarOuter) < 0.055) {
          c = C.tGrt;
        } else if (r < rStarInner) {
          c = petals > 0 ? C.tCob : C.tBlue;
        } else if (r < rStarOuter) {
          c = petals > 0 ? C.tWht : C.tTurq;
        } else {
          c = Math.cos(ang * 8) > 0 ? C.tBlue : C.tSky;
        }
      }
      lput(stoolBase, x, y, c);
      tileMask[y * W + x] = 1;
    }
  }

  // Build static outlined stool once (super fast!)
  const staticOut = new Uint32Array(W * H);
  applyOutline(stoolBase, staticOut, C.K);

  // Subtle ground shadow beneath the 4 legs
  for (let x = 14; x <= 54; x++) {
    const dx = (x - 34) / 20;
    if (dx * dx <= 1) {
      if (!staticOut[61 * W + x]) staticOut[61 * W + x] = C.gSh;
      if (Math.abs(dx) < 0.85 && !staticOut[62 * W + x]) staticOut[62 * W + x] = C.gSh;
    }
  }

  // Curated tile sparkle anchor points
  const sparks = [
    { x: 25, y: 19, off: 0 },
    { x: 34, y: 16, off: 12 },
    { x: 44, y: 21, off: 24 },
    { x: 30, y: 27, off: 36 },
    { x: 39, y: 24, off: 6 }
  ];

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    buf.set(staticOut);

    // Smooth diagonal glossy glaze light band sweeping across ceramic top (starts off-left at f=0!)
    const sweep = -28 + (f / 48) * 108;
    for (let y = 9; y <= 35; y++) {
      for (let x = 9; x <= 59; x++) {
        const i = y * W + x;
        if (!tileMask[i]) continue;
        const proj = (x - 34) + (y - 22.0) * 1.35 - sweep;
        if (Math.abs(proj) < 2.2) {
          buf[i] = C.glaze;
        } else if (Math.abs(proj) < 4.2 && ((x + y) & 1) === 0) {
          buf[i] = C.glaze2;
        }
      }
    }

    // Delicate twinkling 4-point sparkles on individual mosaic tiles
    for (let s = 0; s < sparks.length; s++) {
      const sp = sparks[s];
      const age = (f + sp.off) % 24;
      if (age < 7) {
        const sz = age === 3 ? 2 : (age >= 1 && age <= 5 ? 1 : 0);
        drawSpark(sp.x, sp.y, sz);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tiled_moroccan_stool_16bit;
},
function(){
const tesla_plasma_globe_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    bHi: col("#6e7794"),
    bLt: col("#4a4f66"),
    bMd: col("#303142"),
    bSh: col("#1f1e2b"),
    bDp: col("#13121c"),
    rHi: col("#b899ff"),
    rMd: col("#7048b8"),
    rSh: col("#3c246e"),
    gBg0: col("#140b29"),
    gBg1: col("#221345"),
    gBg2: col("#341c69"),
    gBg3: col("#4c2894"),
    gRim: col("#94a3f5"),
    gRim2: col("#5c63b8"),
    spec: col("#ffffff"),
    spec2: col("#c7e4ff"),
    arcCore: col("#f7fbff"),
    arcBlue: col("#8ad6ff"),
    arcPurp: col("#c86bff"),
    arcMag: col("#ff6bd6"),
    arcDk: col("#7334c9"),
    coreHi: col("#ffffff"),
    coreMd: col("#ff9cf0"),
    coreSh: col("#b24dff"),
    ledOn: col("#7afff2"),
    ledOff: col("#2b7a78"),
    gSh: col("#271d36")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  function drawPixel(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= W - 4 || y < 4 || y >= H - 4) return;
    buf[y * W + x] = c;
  }

  const cx = 34, cy = 28.5, R = 19.6;

  // Precompute static sphere + retro sci-fi pedestal
  const globeBase = new Uint32Array(W * H);
  const innerMask = new Uint8Array(W * H);

  // 1. Glass globe background dome
  for (let y = Math.round(cy - R); y <= Math.round(cy + R); y++) {
    for (let x = Math.round(cx - R); x <= Math.round(cx + R); x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > R) continue;
      const nr = dist / R;
      const dither = ((x + y) & 1) === 0;
      let c;
      if (nr > 0.90) {
        c = (dx < -4 && dy < 4) ? C.gRim : (dy > 6 ? C.gRim2 : C.gBg3);
      } else if (nr > 0.72) {
        c = dither ? C.gBg2 : C.gBg1;
      } else if (nr > 0.42) {
        c = dither ? C.gBg1 : C.gBg0;
      } else {
        c = dither ? C.gBg2 : C.gBg1;
      }
      lput(globeBase, x, y, c);
      if (nr < 0.91) innerMask[y * W + x] = 1;
    }
  }

  // Dark glass central electrode stalk rising from base
  for (let y = 30; y <= 48; y++) {
    const hw = y > 43 ? 3.2 : 2.1;
    for (let ox = -4; ox <= 4; ox++) {
      if (Math.abs(ox) > hw) continue;
      const c = ox < -0.5 ? C.bHi : (ox < 0.9 ? C.bLt : C.bSh);
      lput(globeBase, cx + ox, y, c);
    }
  }

  // 2. Stepped flared black pedestal base
  for (let y = 45; y <= 61; y++) {
    let hw;
    if (y <= 47) {
      hw = 10.5 + (y - 45) * 1.4;
    } else if (y <= 57) {
      const t = (y - 47) / 10;
      hw = 13.0 + t * 2.2 + Math.sin(t * Math.PI) * 0.6;
    } else if (y === 58) {
      hw = 16.0;
    } else {
      hw = 15.6 - (y - 59) * 0.7;
    }
    const mw = Math.round(hw);
    for (let x = cx - mw; x <= cx + mw; x++) {
      const nx = (x - cx) / Math.max(1, hw);
      let c;
      if (y === 45 || y === 46) {
        // Metallic violet-lit collar holding glass globe
        c = nx < -0.35 ? C.rHi : (nx < 0.2 ? C.rMd : C.rSh);
      } else if (y === 58) {
        c = nx < -0.25 ? C.bHi : (nx < 0.3 ? C.bLt : C.bMd);
      } else if (y >= 59) {
        c = nx > 0.2 ? C.bDp : C.bSh;
      } else {
        if (nx < -0.52) c = C.bHi;
        else if (nx < -0.1) c = C.bLt;
        else if (nx < 0.35) c = C.bMd;
        else if (nx < 0.72) c = C.bSh;
        else c = C.bDp;
      }
      lput(globeBase, x, y, c);
    }
  }

  const staticOut = new Uint32Array(W * H);
  applyOutline(globeBase, staticOut, C.K);

  // Ground shadow
  for (let x = 20; x <= 48; x++) {
    if (!staticOut[62 * W + x]) staticOut[62 * W + x] = C.gSh;
  }

  function drawArc(t, baseAngle, seed, branch) {
    const segs = 16;
    const endR = R - 1.8;
    const sway = Math.sin(t * 2 + seed) * 0.38 + Math.cos(t * 3 + seed * 1.7) * 0.22;
    const endAng = baseAngle + sway;
    let prevX = cx, prevY = cy;
    let bX = cx, bY = cy, bAng = endAng;

    for (let s = 1; s <= segs; s++) {
      const u = s / segs;
      const env = Math.sin(u * Math.PI);
      const jitter = (
        Math.sin(u * 13.0 + t * 5 + seed * 3.1) * 2.6 +
        Math.cos(u * 21.0 - t * 4 + seed * 1.9) * 1.3
      ) * env;
      const a = endAng;
      const px = cx + Math.cos(a) * (endR * u) - Math.sin(a) * jitter;
      const py = cy + Math.sin(a) * (endR * u) + Math.cos(a) * jitter;

      if (s === 9) { bX = px; bY = py; bAng = a + (seed % 2 === 0 ? 0.55 : -0.55); }

      const steps = Math.max(1, Math.ceil(Math.hypot(px - prevX, py - prevY) * 2));
      for (let k = 0; k <= steps; k++) {
        const kk = k / steps;
        const ix = Math.round(prevX + (px - prevX) * kk);
        const iy = Math.round(prevY + (py - prevY) * kk);
        if (innerMask[iy * W + ix]) {
          // Subtle thin purple aura pixel so deep midnight glass breathes clearly between arcs
          if (s % 2 === 1 && innerMask[(iy + 1) * W + ix] && buf[(iy + 1) * W + ix] !== C.arcCore) {
            drawPixel(ix, iy + 1, C.arcDk);
          }
          const colPick = u > 0.78 ? C.arcMag : (s % 3 === 0 ? C.arcCore : (u < 0.45 ? C.arcBlue : C.arcPurp));
          drawPixel(ix, iy, colPick);
        }
      }
      prevX = px; prevY = py;
    }

    // Contact glow bloom where lightning hits glass wall
    const ex = Math.round(prevX), ey = Math.round(prevY);
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        const d = Math.abs(ox) + Math.abs(oy);
        if (d <= 2 && innerMask[(ey + oy) * W + (ex + ox)]) {
          drawPixel(ex + ox, ey + oy, d === 0 ? C.spec : (d === 1 ? C.arcMag : C.arcPurp));
        }
      }
    }

    // Optional delicate secondary fork branch
    if (branch) {
      let fx = bX, fy = bY;
      for (let s = 1; s <= 6; s++) {
        const u = s / 6;
        const rStep = u * 7.2;
        const jit = Math.sin(u * 9 + t * 6 + seed) * 1.4;
        const nx = bX + Math.cos(bAng) * rStep - Math.sin(bAng) * jit;
        const ny = bY + Math.sin(bAng) * rStep + Math.cos(bAng) * jit;
        const steps = Math.max(1, Math.ceil(Math.hypot(nx - fx, ny - fy) * 2));
        for (let k = 0; k <= steps; k++) {
          const kk = k / steps;
          const ix = Math.round(fx + (nx - fx) * kk);
          const iy = Math.round(fy + (ny - fy) * kk);
          if (innerMask[iy * W + ix]) {
            drawPixel(ix, iy, u < 0.5 ? C.arcBlue : C.arcPurp);
          }
        }
        fx = nx; fy = ny;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    buf.set(staticOut);

    // 1. Subtle breathing ambient glow in glass center
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    for (let oy = -8; oy <= 8; oy++) {
      for (let ox = -8; ox <= 8; ox++) {
        const d = Math.hypot(ox, oy);
        const px = Math.round(cx + ox), py = Math.round(cy + oy);
        if (d < (6.2 + pulse * 1.4) && innerMask[py * W + px] && ((px + py) & 1) === 0) {
          buf[py * W + px] = d < 4.5 ? C.gBg3 : C.gBg2;
        }
      }
    }

    // 2. Five lively dancing plasma tendrils radiating outward
    drawArc(t, -2.55, 0.3, true);
    drawArc(t, -1.25, 1.4, false);
    drawArc(t, -0.15, 2.7, true);
    drawArc(t, 1.05, 3.8, false);
    drawArc(t, 2.35, 5.1, true);

    // 3. Glowing central electrode sphere
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = ox * ox + oy * oy;
        if (d <= 15) {
          let c;
          if (ox <= -1 && oy <= -1) c = C.coreHi;
          else if (d <= 7) c = C.coreMd;
          else c = C.coreSh;
          drawPixel(cx + ox, cy + oy, c);
        }
      }
    }

    // 4. Crisp front curved glass specular reflections (kept clean on top of arcs)
    const specPts = [
      [21, 18], [22, 17], [23, 16], [24, 15], [25, 14], [26, 14], [27, 13],
      [21, 19], [22, 18], [23, 17], [24, 16], [25, 15],
      [20, 21], [20, 22], [19, 24], [19, 25]
    ];
    for (let k = 0; k < specPts.length; k++) {
      const [sx, sy] = specPts[k];
      drawPixel(sx, sy, k < 9 ? C.spec : C.spec2);
    }
    // Lower-right subtle glass rim bounce dot
    drawPixel(46, 39, C.gRim);
    drawPixel(45, 40, C.gRim);
    drawPixel(44, 41, C.spec2);

    // 5. Base power switch indicator LED gently glowing
    const on = Math.sin(t * 2) > -0.2;
    drawPixel(29, 53, on ? C.ledOn : C.ledOff);
    drawPixel(30, 53, on ? C.spec : C.ledOff);
    drawPixel(34, 53, C.bHi);
    drawPixel(38, 53, C.rHi);
    drawPixel(39, 53, C.rMd);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tesla_plasma_globe_16bit;
},
function(){
const cast_iron_park_bench_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Very dark green-black cast iron frames matching both jp (green iron legs) & desc (black cast iron)
    iHi: col("#5c8f68"),
    iLt: col("#365e43"),
    iMd: col("#1f3a2a"),
    iSh: col("#14241e"),
    // Warm honey-oak wooden bench slats
    wHi: col("#fae0a5"),
    wLt: col("#e3a35c"),
    wMd: col("#b36c32"),
    wSh: col("#78431e"),
    wDp: col("#472614"),
    bolt: col("#ffe89e"),
    // Falling golden autumn leaf
    lHi: col("#fff494"),
    lLt: col("#f7bd45"),
    lMd: col("#d67b26"),
    lSh: col("#8c3f1d"),
    gSh: col("#2b3630")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  function thickLine(L, x0, y0, x1, y1, r, cTop, cBot) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (ox * ox + oy * oy <= r * r) {
            lput(L, Math.round(px + ox), Math.round(py + oy), oy < 0 && ox < 1 ? cTop : cBot);
          }
        }
      }
    }
  }

  function drawCurvedArc(L, x0, y0, cx0, cy0, x1, y1, r, cTop, cBot) {
    const steps = 40;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const iu = 1 - u;
      const px = iu * iu * x0 + 2 * iu * u * cx0 + u * u * x1;
      const py = iu * iu * y0 + 2 * iu * u * cy0 + u * u * y1;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (ox * ox + oy * oy <= r * r) {
            lput(L, Math.round(px + ox), Math.round(py + oy), (oy <= 0 && ox <= 0) ? cTop : cBot);
          }
        }
      }
    }
  }

  function drawSlat(L, xL, xR, yTop, h, seed) {
    for (let x = xL; x <= xR; x++) {
      const endCut = (x === xL || x === xR);
      for (let dy = 0; dy < h; dy++) {
        if (endCut && (dy === 0 || dy === h - 1)) continue;
        const grain = ((x + seed * 7) % 11 === 0 && dy === 1) || ((x * 3 + seed * 5) % 17 === 0 && dy === 2);
        let c;
        if (dy === 0) c = x < xR - 8 ? C.wHi : C.wLt;
        else if (dy === h - 1) c = C.wDp;
        else if (dy === h - 2) c = grain ? C.wDp : C.wSh;
        else c = grain ? C.wSh : (x < xL + 12 ? C.wLt : C.wMd);
        lput(L, x, yTop + dy, c);
      }
    }
  }

  const baseBench = new Uint32Array(W * H);

  // Classic graceful slight 3/4 park bench silhouette with crisp open space between dark green iron legs!
  // 1. Rear iron side frame (left side tucked slightly up-back, right side tucked slightly up-back)
  thickLine(baseBench, 17, 42, 16, 53, 1.2, C.iMd, C.iSh);
  thickLine(baseBench, 51, 42, 52, 53, 1.2, C.iMd, C.iSh);
  // Subtle lower horizontal cross stretcher rail behind seat
  thickLine(baseBench, 17, 49, 51, 49, 0.9, C.iMd, C.iSh);

  // Backrest iron spine posts (3 vertical support straps behind slats)
  thickLine(baseBench, 18, 25, 19, 41, 1.2, C.iLt, C.iMd);
  thickLine(baseBench, 34, 24, 34, 41, 1.1, C.iLt, C.iMd);
  thickLine(baseBench, 50, 25, 49, 41, 1.2, C.iLt, C.iMd);

  // Ornamental low arched iron crest rising cleanly above center backrest
  drawCurvedArc(baseBench, 28, 25, 34, 19.5, 40, 25, 1.0, C.iHi, C.iMd);

  // 2. Three warm honey-oak backrest slats (clear gaps between slats showing elegance!)
  drawSlat(baseBench, 13, 55, 25, 3, 1);
  drawSlat(baseBench, 13, 55, 29, 3, 2);
  drawSlat(baseBench, 14, 54, 33, 3, 3);

  // Brass carriage bolt heads on backrest slats
  [18, 34, 50].forEach((bx) => {
    [26, 30, 34].forEach((by) => lput(baseBench, bx, by, C.bolt));
  });

  // 3. Wide contoured front seat slats clearly flaring outward for authentic park bench profile!
  drawSlat(baseBench, 12, 56, 38, 3, 4);
  drawSlat(baseBench, 10, 58, 42, 3, 5);
  // Thick curved front lip plank
  drawSlat(baseBench, 9, 59, 45, 3, 6);

  [16, 52].forEach((bx) => {
    [39, 43, 46].forEach((by) => lput(baseBench, bx, by, C.bolt));
  });

  // 4. Sculpted graceful dark green-black cast iron side armrests & cabriole legs (with crisp open gaps!)
  // Left side ornate cabriole leg + curved armrest
  drawCurvedArc(baseBench, 15, 31, 9, 32, 9, 37, 1.1, C.iHi, C.iMd); // graceful curved arm top
  drawCurvedArc(baseBench, 9, 37, 12, 42, 10, 46, 1.1, C.iHi, C.iMd); // arm post curve
  drawCurvedArc(baseBench, 10, 46, 14, 51, 10, 57, 1.3, C.iHi, C.iSh); // front leg sweep outward
  thickLine(baseBench, 9, 57, 12, 57, 1.1, C.iLt, C.iSh);             // delicate foot pad
  // Right side ornate cabriole leg + curved armrest
  drawCurvedArc(baseBench, 53, 31, 59, 32, 59, 37, 1.1, C.iHi, C.iMd);
  drawCurvedArc(baseBench, 59, 37, 56, 42, 58, 46, 1.1, C.iLt, C.iSh);
  drawCurvedArc(baseBench, 58, 46, 54, 51, 58, 57, 1.3, C.iLt, C.iSh);
  thickLine(baseBench, 56, 57, 59, 57, 1.1, C.iLt, C.iSh);
  // Small decorative inner iron bracket curl beneath seat edge
  drawCurvedArc(baseBench, 16, 48, 19, 53, 24, 48, 0.85, C.iLt, C.iSh);
  drawCurvedArc(baseBench, 52, 48, 49, 53, 44, 48, 0.85, C.iLt, C.iSh);

  const staticOut = new Uint32Array(W * H);
  applyOutline(baseBench, staticOut, C.K);

  // Subtle floor shadow between front legs
  for (let x = 13; x <= 55; x++) {
    if (!staticOut[57 * W + x]) staticOut[57 * W + x] = C.gSh;
  }

  const leafLayer = new Uint32Array(W * H);

  function drawMiniLeaf(cx, cy, ang) {
    leafLayer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -3.4; u <= 3.4; u += 0.5) {
      const t = u / 3.4;
      const hw = 2.1 * (1 - t * t);
      for (let v = -hw; v <= hw; v += 0.5) {
        const px = Math.round(cx + u * ca - v * sa);
        const py = Math.round(cy + u * sa + v * ca);
        let c = C.lLt;
        if (v < -0.5) c = C.lHi;
        else if (v > 0.7 || t > 0.55) c = C.lSh;
        else if (Math.abs(v) < 0.4) c = C.lMd;
        lput(leafLayer, px, py, c);
      }
    }
    lput(leafLayer, Math.round(cx - 4.0 * ca), Math.round(cy - 4.0 * sa), C.lSh);
    for (let y = 3; y < H - 3; y++) {
      for (let x = 3; x < W - 3; x++) {
        const i = y * W + x;
        if (leafLayer[i]) {
          buf[i] = leafLayer[i];
        } else if (leafLayer[i - 1] || leafLayer[i + 1] || leafLayer[i - W] || leafLayer[i + W]) {
          buf[i] = C.K;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    buf.set(staticOut);

    // One charming golden leaf fluttering down onto the wooden seat slat!
    let lx, ly, lang;
    if (f < 28) {
      const p = f / 28;
      ly = 11 + p * 31;
      lx = 47 - p * 13 + Math.sin(p * Math.PI * 3.0) * 6.5;
      lang = Math.cos(p * Math.PI * 3.0) * 0.75 + 0.15;
    } else if (f < 38) {
      const p = (f - 28) / 10;
      lx = 34 + Math.sin(p * Math.PI * 2) * 0.5;
      ly = 42;
      lang = 0.25 + Math.sin(p * Math.PI * 2) * 0.12;
    } else {
      const p = (f - 38) / 10;
      lx = 34 - p * 16;
      ly = 42 - Math.sin(p * Math.PI * 0.5) * 3;
      lang = 0.25 - p * 0.9;
    }
    drawMiniLeaf(lx, ly, lang);

    // Tiny companion breeze speckle floating softly upper-left
    const bp = ((f + 24) % 48) / 48;
    const bx = Math.round(14 + Math.sin(bp * Math.PI * 2) * 4 + bp * 4);
    const by = Math.round(14 + bp * 8);
    if (by >= 10 && by <= 22 && !buf[by * W + bx]) {
      buf[by * W + bx] = C.lHi;
      buf[by * W + bx + 1] = C.lLt;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cast_iron_park_bench_16bit;
},
function(){
const coral_reef_sunbeams_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Water layers (clear shallow aqua to deeper teal)
    wSurf: col("#d4ffff"),
    wTop: col("#7eeefa"),
    wMid: col("#39bddb"),
    wDeep: col("#1f87b8"),
    wBot: col("#185c8f"),
    // Sunbeams
    rayHi: col("#ebffff"),
    rayMd: col("#9cf4ff"),
    // Sand floor
    sHi: col("#fff2bd"),
    sLt: col("#f0c97a"),
    sMd: col("#c9944c"),
    sSh: col("#8f5f30"),
    // Pink branching staghorn coral
    pHi: col("#ffd1e2"),
    pLt: col("#f77ea8"),
    pMd: col("#d6477b"),
    pSh: col("#8c2652"),
    // Orange fan/brain coral
    oHi: col("#ffe0a6"),
    oLt: col("#ff9645"),
    oMd: col("#d95729"),
    oSh: col("#8f2f1e"),
    // Lavender coral accent
    vHi: col("#e7ccff"),
    vMd: col("#a46ed9"),
    vSh: col("#613994"),
    // Swaying green kelp
    kHi: col("#b8fa8c"),
    kMd: col("#42bd61"),
    kSh: col("#1f7a44"),
    // Starfish & tiny fish
    stHi: col("#fff299"),
    stMd: col("#ff7a45"),
    fish1: col("#fff07a"),
    fish2: col("#ff8c3b"),
    // Bubbles
    bubHi: col("#ffffff"),
    bubRim: col("#b8f6ff")
  };

  const cx = 34, cy = 34, RX = 26.5, RY = 25.5;
  const mask = new Uint8Array(W * H);
  const rim = new Uint8Array(W * H);

  // Shaped charming squircle-oval reef medallion (strictly inside [7, 61] so zero edge contact)
  for (let y = 5; y <= H - 6; y++) {
    for (let x = 5; x <= W - 6; x++) {
      const dx = (x - cx) / RX;
      const dy = (y - cy) / RY;
      const d = Math.pow(Math.abs(dx), 2.55) + Math.pow(Math.abs(dy), 2.55);
      if (d <= 1.0) {
        mask[y * W + x] = 1;
      }
    }
  }
  for (let y = 4; y < H - 4; y++) {
    for (let x = 4; x < W - 4; x++) {
      const i = y * W + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - W] || mask[i + W])) {
        rim[i] = 1;
      }
    }
  }

  function mput(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || x >= W - 5 || y < 5 || y >= H - 5) return;
    if (mask[y * W + x]) buf[y * W + x] = c;
  }

  function drawCoralBranch(x0, y0, x1, y1, r, cHi, cLt, cMd, cSh) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      const rr = r * (1 - u * 0.25);
      for (let oy = -Math.ceil(rr); oy <= Math.ceil(rr); oy++) {
        for (let ox = -Math.ceil(rr); ox <= Math.ceil(rr); ox++) {
          if (ox * ox + oy * oy <= rr * rr) {
            let c;
            if (oy < -rr * 0.3 && ox < rr * 0.3) c = cHi;
            else if (ox < 0.2) c = cLt;
            else if (ox > rr * 0.45 || oy > rr * 0.45) c = cSh;
            else c = cMd;
            mput(px + ox, py + oy, c);
          }
        }
      }
    }
  }

  function drawStaticSeabed() {
    // Sandy bottom hills
    for (let y = 41; y <= 60; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!mask[y * W + x]) continue;
        const hill = 46 + Math.sin(x * 0.14) * 2.5 + Math.cos(x * 0.28 + 1.0) * 1.4;
        if (y < hill) continue;
        const dy = y - hill;
        const ripple = Math.sin(x * 0.4 + y * 0.6) > 0.65;
        let c;
        if (dy < 1.5) c = C.sHi;
        else if (dy < 4.5) c = ripple ? C.sHi : C.sLt;
        else if (dy < 9.0) c = ripple ? C.sLt : C.sMd;
        else c = C.sSh;
        mput(x, y, c);
      }
    }
    // Tiny cute pebbles
    [[28, 53], [38, 51], [42, 54], [24, 52]].forEach(([px, py]) => {
      mput(px, py, C.sHi);
      mput(px + 1, py, C.sMd);
      mput(px, py + 1, C.sSh);
    });
    // Pink staghorn coral cluster (left foreground)
    drawCoralBranch(22, 48, 19, 34, 2.7, C.pHi, C.pLt, C.pMd, C.pSh);
    drawCoralBranch(20, 41, 14, 34, 2.1, C.pHi, C.pLt, C.pMd, C.pSh);
    drawCoralBranch(21, 38, 25, 29, 2.1, C.pHi, C.pLt, C.pMd, C.pSh);
    drawCoralBranch(19, 34, 17, 27, 1.8, C.pHi, C.pLt, C.pMd, C.pSh);
    drawCoralBranch(24, 35, 29, 35, 1.7, C.pHi, C.pLt, C.pMd, C.pSh);

    // Orange rounded brain coral dome (right foreground)
    for (let oy = -10; oy <= 8; oy++) {
      for (let ox = -10; ox <= 10; ox++) {
        const d = (ox / 9.2) ** 2 + (oy / 7.8) ** 2;
        if (d > 1.0 || oy > 5) continue;
        const ridge = Math.sin(ox * 1.1 + Math.sin(oy * 0.9) * 1.4);
        let c;
        if (oy < -4 && ox < 3) c = ridge > 0.2 ? C.oHi : C.oLt;
        else if (ox > 4 || oy > 2) c = ridge > 0 ? C.oMd : C.oSh;
        else c = ridge > 0.25 ? C.oLt : C.oMd;
        mput(44 + ox, 45 + oy, c);
      }
    }

    // Lavender branching mini coral tucked behind center
    drawCoralBranch(33, 47, 32, 39, 1.9, C.vHi, C.vHi, C.vMd, C.vSh);
    drawCoralBranch(33, 42, 37, 37, 1.5, C.vHi, C.vHi, C.vMd, C.vSh);

    // Tiny golden-orange starfish resting on front sand
    const stX = 33, stY = 53;
    [[0, -2], [-2, 0], [2, 0], [-1, 2], [1, 2]].forEach(([ox, oy]) => {
      mput(stX + ox, stY + oy, C.stMd);
    });
    mput(stX, stY - 1, C.stHi);
    mput(stX, stY, C.stHi);
    mput(stX - 1, stY, C.stMd);
    mput(stX + 1, stY, C.stMd);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;

    buf.fill(0);

    // 1. Shallow sunlit turquoise ocean gradient with gentle top surface ripples
    for (let y = 8; y <= 59; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!mask[y * W + x]) continue;
        const surfWave = 14 + Math.sin(x * 0.25 + t) * 1.3;
        const dither = ((x + y) & 1) === 0;
        let c;
        if (y < surfWave - 1.5) c = C.wSurf;
        else if (y < surfWave + 1.2) c = dither ? C.wSurf : C.wTop;
        else if (y < 23) c = C.wTop;
        else if (y < 29) c = dither ? C.wTop : C.wMid;
        else if (y < 36) c = C.wMid;
        else if (y < 42) c = dither ? C.wMid : C.wDeep;
        else c = C.wBot;
        buf[y * W + x] = c;
      }
    }

    // 2. Wavering diagonal sunlight shafts streaming from upper-left surface
    const rayShift = Math.sin(t) * 3.0;
    for (let y = 9; y <= 49; y++) {
      for (let x = 8; x <= 59; x++) {
        if (!mask[y * W + x]) continue;
        const proj = (x - 16 - (y - 10) * 0.52) - rayShift;
        const r1 = Math.abs(proj - 2) < 3.6;
        const r2 = Math.abs(proj - 16) < 4.5;
        const r3 = Math.abs(proj - 28) < 2.8;
        if (r1 || r2 || r3) {
          const core = Math.abs(proj - 2) < 1.3 || Math.abs(proj - 16) < 1.8;
          if (y < 34 && (core || ((x + y) & 1) === 0)) {
            buf[y * W + x] = core && y < 24 ? C.rayHi : C.rayMd;
          } else if (((x + y) & 1) === 0 && y < 44) {
            buf[y * W + x] = C.rayMd;
          }
        }
      }
    }

    // 3. Cute tiny orange-yellow reef fish gliding gently behind the corals
    const fx = 16 + ((f / 48) * 36);
    const fy = 28 + Math.sin(t * 2) * 2.5;
    if (fx > 12 && fx < 54) {
      const ix = Math.round(fx), iy = Math.round(fy);
      mput(ix, iy, C.fish1);
      mput(ix + 1, iy, C.fish2);
      mput(ix + 2, iy, C.fish1);
      mput(ix + 2, iy - 1, C.K);
      mput(ix, iy - 1, C.fish2);
      mput(ix - 1, iy, C.fish2);
      mput(ix - 2, iy - 1, C.fish1);
      mput(ix - 2, iy + 1, C.fish1);
    }

    // 4. Gently waving sea-kelp ribbons behind corals
    const kelpBases = [[13, 47, 16, 0.0], [52, 48, 17, 1.8], [39, 44, 12, 3.3]];
    kelpBases.forEach(([kx, ky, kh, ph]) => {
      for (let h = 0; h < kh; h++) {
        const u = h / kh;
        const sway = Math.sin(t + ph + u * 2.8) * (u * 3.2);
        const px = kx + sway;
        const py = ky - h;
        mput(px, py, h % 3 === 0 ? C.kHi : C.kMd);
        mput(px + 1, py, C.kSh);
      }
    });

    // 5. Sand, pebbles, corals & starfish
    drawStaticSeabed();

    // 6. Rising translucent bubbles wobbling up from corals
    for (let b = 0; b < 7; b++) {
      const ph = (f / 48 + b / 7) % 1;
      const startX = [20, 26, 34, 42, 47, 29, 38][b];
      const by = 46 - ph * 33;
      const bx = startX + Math.sin(ph * Math.PI * 2 + b * 1.4) * 2.2;
      if (by < 12) continue;
      const ix = Math.round(bx), iy = Math.round(by);
      if (b % 3 === 0) {
        mput(ix, iy, C.bubHi);
        mput(ix + 1, iy, C.bubRim);
        mput(ix, iy + 1, C.bubRim);
        mput(ix + 1, iy + 1, C.wTop);
      } else {
        mput(ix, iy, C.bubHi);
        mput(ix, iy + 1, C.bubRim);
      }
    }

    // 7. Crisp dark outer medallion border
    for (let i = 0; i < W * H; i++) {
      if (rim[i]) buf[i] = C.K;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_reef_sunbeams_16bit;
},
function(){
const straw_boater_ribbon_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Golden woven straw tones
    sHi: col("#fff7bf"),
    sLt: col("#f5d77d"),
    sMd: col("#d4a448"),
    sSh: col("#9e6e29"),
    sDp: col("#69421a"),
    // Vivid red silk ribbon
    rHi: col("#ffabab"),
    rLt: col("#f24957"),
    rMd: col("#bf223b"),
    rSh: col("#7a162c"),
    rDp: col("#4d1022"),
    // Breeze sparkle wisps
    bHi: col("#ffffff"),
    bLt: col("#b8efff")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  // Precompute charming flat-top straw boater hat seen from a graceful 3/4 elevation
  const hatBase = new Uint32Array(W * H);
  const cx = 33.5, brimCy = 35.5, brimRx = 24.8, brimRy = 10.2;
  const crownTopY = 20.0, crownRx = 14.5, crownRy = 5.9;

  // 1. Wide flat circular woven straw brim (bottom thickness lip + top weave)
  for (let y = Math.round(brimCy - brimRy); y <= Math.round(brimCy + brimRy + 2.8); y++) {
    for (let x = Math.round(cx - brimRx); x <= Math.round(cx + brimRx); x++) {
      const dx = (x - cx) / brimRx;
      const dy = (y - brimCy) / brimRy;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1.0) {
        const r = Math.sqrt(d2);
        // Radial & concentric woven straw texture
        const ang = Math.atan2(dy, dx);
        const weave = (Math.floor(r * 10) + Math.floor((ang + Math.PI) * 5)) & 1;
        let c;
        if (dx < -0.25 && dy < 0.25) c = weave ? C.sHi : C.sLt;
        else if (dx > 0.35 && dy > 0.05) c = weave ? C.sMd : C.sSh;
        else c = weave ? C.sLt : C.sMd;
        // Crisp darker rim edge stitch line
        if (r > 0.90) c = dy > 0.1 ? C.sDp : C.sSh;
        // Cast shadow under the crown along front-right brim
        const cdx = (x - (cx + 1.2)) / (crownRx + 1.5);
        const cdy = (y - (brimCy + 1.2)) / (crownRy + 1.5);
        if (cdx * cdx + cdy * cdy < 1.15 && y > brimCy - 1) c = C.sSh;
        lput(hatBase, x, y, c);
      } else if (Math.abs(dx) <= 1.0 && y > brimCy) {
        const botY = brimCy + Math.sqrt(Math.max(0, 1 - dx * dx)) * brimRy;
        if (y >= botY && y <= botY + 2.3) {
          lput(hatBase, x, y, dx < -0.2 ? C.sMd : (dx < 0.45 ? C.sSh : C.sDp));
        }
      }
    }
  }

  // 2. Cylindrical straw crown sides + crisp crimson silk hatband
  for (let y = Math.round(crownTopY); y <= Math.round(brimCy + crownRy - 0.5); y++) {
    for (let x = Math.round(cx - crownRx); x <= Math.round(cx + crownRx); x++) {
      const dx = (x - cx) / crownRx;
      if (Math.abs(dx) > 1.0) continue;
      const topArc = crownTopY + Math.sqrt(Math.max(0, 1 - dx * dx)) * crownRy;
      const botArc = (brimCy - 1.5) + Math.sqrt(Math.max(0, 1 - dx * dx)) * crownRy;
      if (y < topArc || y > botArc) continue;
      const distFromBot = botArc - y;
      let c;
      if (distFromBot < 6.4) {
        // Vivid red silk hatband
        if (distFromBot < 0.8) c = C.rDp;
        else if (distFromBot > 5.4) c = C.rHi;
        else if (dx < -0.45) c = C.rHi;
        else if (dx < 0.05) c = C.rLt;
        else if (dx < 0.55) c = C.rMd;
        else c = C.rSh;
        // Subtle silk sheen crease line
        if (Math.abs(distFromBot - 3.3) < 0.5 && dx > -0.6 && dx < 0.15) c = C.rHi;
      } else {
        // Vertical woven straw crown
        const weave = (x + y * 2) % 3 === 0;
        if (dx < -0.4) c = weave ? C.sHi : C.sLt;
        else if (dx < 0.18) c = weave ? C.sLt : C.sMd;
        else if (dx < 0.65) c = weave ? C.sMd : C.sSh;
        else c = C.sDp;
      }
      lput(hatBase, x, y, c);
    }
  }

  // 3. Flat woven circular top of the boater crown
  for (let y = Math.round(crownTopY - crownRy); y <= Math.round(crownTopY + crownRy); y++) {
    for (let x = Math.round(cx - crownRx); x <= Math.round(cx + crownRx); x++) {
      const dx = (x - cx) / crownRx;
      const dy = (y - crownTopY) / crownRy;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) continue;
      const r = Math.sqrt(d2);
      const ring = Math.floor(r * 7) & 1;
      const ang = Math.atan2(dy, dx);
      const braid = (ring + Math.floor((ang + Math.PI) * 6)) & 1;
      let c;
      if (r > 0.88) c = dy < 0 ? C.sHi : C.sMd;
      else if (dx < 0.15 && dy < 0.25) c = braid ? C.sHi : C.sLt;
      else c = braid ? C.sLt : C.sMd;
      lput(hatBase, x, y, c);
    }
  }

  // 4. Plump red bow knot resting on the right side of the crown
  const knotX = 43.5, knotY = 33.5;
  // Left loop of bow
  for (let oy = -4; oy <= 3; oy++) {
    for (let ox = -6; ox <= 0; ox++) {
      const d = ((ox + 3.2) / 3.4) ** 2 + ((oy + 0.5) / 2.9) ** 2;
      if (d <= 1.0) {
        const fold = Math.abs(oy + 0.4) < 0.7 && ox < -1.5;
        lput(hatBase, Math.round(knotX + ox), Math.round(knotY + oy),
          fold ? C.rDp : (oy < -1 ? C.rHi : (oy > 1.2 ? C.rSh : C.rLt)));
      }
    }
  }
  // Right loop of bow
  for (let oy = -4; oy <= 3; oy++) {
    for (let ox = 0; ox <= 6; ox++) {
      const d = ((ox - 3.2) / 3.4) ** 2 + ((oy + 0.5) / 2.9) ** 2;
      if (d <= 1.0) {
        const fold = Math.abs(oy + 0.4) < 0.7 && ox > 1.5;
        lput(hatBase, Math.round(knotX + ox), Math.round(knotY + oy),
          fold ? C.rDp : (oy < -1 ? C.rHi : (oy > 1.2 ? C.rSh : C.rMd)));
      }
    }
  }
  // Center bow tie knot
  for (let oy = -2; oy <= 2; oy++) {
    for (let ox = -2; ox <= 2; ox++) {
      lput(hatBase, Math.round(knotX + ox), Math.round(knotY + oy),
        oy < 0 && ox < 1 ? C.rHi : (oy > 1 ? C.rSh : C.rLt));
    }
  }

  const parts = new Uint32Array(W * H);

  function drawTail(startX, startY, len, baseAng, waveAmp, phase, width) {
    for (let s = 0; s <= len; s += 0.5) {
      const u = s / len;
      const sway = Math.sin(u * 4.2 - phase) * waveAmp * u;
      const tx = startX + Math.cos(baseAng) * s + sway * 1.1;
      const ty = startY + Math.sin(baseAng) * s + sway * 0.25;
      const hw = width + u * 0.7;
      for (let v = -hw; v <= hw; v += 0.5) {
        // Swallowtail V-notch cut at tip!
        if (u > 0.86 && Math.abs(v) < (u - 0.86) * 14) continue;
        const px = Math.round(tx - Math.sin(baseAng) * v);
        const py = Math.round(ty + Math.cos(baseAng) * v);
        const crest = Math.cos(u * 4.2 - phase) > 0.2;
        let c;
        if (v < -hw * 0.35) c = crest ? C.rHi : C.rLt;
        else if (v > hw * 0.45) c = C.rSh;
        else c = crest ? C.rLt : C.rMd;
        lput(parts, px, py, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 0.5);

    buf.fill(0);
    parts.fill(0);

    // 1. Copy base hat with super gentle buoyant tilt bounce
    for (let y = 3; y < H - 3; y++) {
      for (let x = 3; x < W - 3; x++) {
        const c = hatBase[y * W + x];
        if (c) lput(parts, x, y + bob, c);
      }
    }

    // 2. Two lively fluttering crimson ribbon tails waving in the summer breeze!
    drawTail(44.5, 35.0 + bob, 16.5, 0.72 + Math.sin(t) * 0.08, 4.0, t * 2, 1.9);
    drawTail(42.5, 36.2 + bob, 19.0, 1.15 + Math.cos(t) * 0.09, 4.5, t * 2 + 1.1, 2.0);

    // Crisp bold dark outline around hat + fluttering ribbons
    applyOutline(parts, buf, C.K);

    // Crisp sunlit sparkle ping near the hat crown rim (clean silhouette!)
    const sp = f % 24;
    if (sp < 7) {
      const sx = 17, sy = 15;
      buf[sy * W + sx] = C.bHi;
      if (sp >= 1 && sp <= 5) {
        buf[sy * W + sx - 1] = C.sHi; buf[sy * W + sx + 1] = C.sHi;
        buf[(sy - 1) * W + sx] = C.sHi; buf[(sy + 1) * W + sx] = C.sHi;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return straw_boater_ribbon_16bit;
},
function(){
const layered_iced_latte_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Clear glass edge tones
    gHi: col("#ffffff"),
    gLt: col("#dbf4ff"),
    gMd: col("#9ac3de"),
    gSh: col("#5c7ea3"),
    // Rich espresso top layer
    eHi: col("#9e5c34"),
    eLt: col("#7a4021"),
    eMd: col("#522616"),
    eSh: col("#331610"),
    // Creamy marbled middle swirl
    swLt: col("#e3b98a"),
    swMd: col("#bd834d"),
    // Fresh cold white milk bottom layer
    mHi: col("#fffdf7"),
    mLt: col("#f5eedc"),
    mMd: col("#dbd0ba"),
    mSh: col("#b0a191"),
    // Ice cubes
    iHi: col("#ffffff"),
    iLt: col("#dcf8ff"),
    iMd: col("#a3d8f0"),
    iSh: col("#6ea1c2"),
    // Striped coral & cream café straw
    stHi: col("#ffffff"),
    stCr: col("#f7f0dc"),
    stRed: col("#f0545e"),
    stSh: col("#b52b3b"),
    // Coaster/drop shadow
    sh: col("#3d3647")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  const cx = 34;
  function halfW(y) {
    // Sleek slightly tapered café tumbler glass from y=21 (wide top) to y=60 (narrow rounded base)
    const t = Math.max(0, Math.min(1, (y - 21) / 39));
    return 15.8 - t * 3.4;
  }

  function drawIceCube(L, icx, icy, sz, tilt, submerged) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let v = -sz; v <= sz; v += 0.5) {
      for (let u = -sz; u <= sz; u += 0.5) {
        const px = Math.round(icx + u * ca - v * sa);
        const py = Math.round(icy + u * sa + v * ca);
        let c;
        if (v < -sz + 1.4 || u < -sz + 1.4) c = submerged ? C.iLt : C.iHi;
        else if (v > sz - 1.2 || u > sz - 1.2) c = submerged ? C.iSh : C.iMd;
        else c = submerged ? C.iMd : C.iLt;
        // Inner icy glint diagonal
        if (Math.abs(u + v + 1) < 0.7 && !submerged) c = C.iHi;
        lput(L, px, py, c);
      }
    }
  }

  const parts = new Uint32Array(W * H);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const strawTilt = Math.sin(t) * 1.4;
    const waveOff = Math.sin(t) * 0.9;

    buf.fill(0);
    parts.fill(0);

    // 1. Straw upper section rising above the glass mouth (angled gently)
    const sxTop = 44.5 + strawTilt;
    const syTop = 9.0;
    const sxBot = 33.5 - strawTilt * 0.2;
    const syBot = 31.0;
    const steps = 60;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const sx = sxTop + (sxBot - sxTop) * u;
      const sy = syTop + (syBot - syTop) * u;
      for (let ox = -2.2; ox <= 2.2; ox += 0.5) {
        const stripe = Math.floor(u * 12 + ox * 0.35) & 1;
        let c;
        if (ox < -0.9) c = stripe ? C.stHi : C.stRed;
        else if (ox > 0.9) c = stripe ? C.mMd : C.stSh;
        else c = stripe ? C.stCr : C.stRed;
        lput(parts, Math.round(sx + ox), Math.round(sy), c);
      }
    }

    // 2. Back glass mouth rim ellipse behind ice/liquid
    for (let y = 17; y <= 25; y++) {
      for (let x = Math.round(cx - 16); x <= Math.round(cx + 16); x++) {
        const dx = (x - cx) / 15.8;
        const dy = (y - 21.5) / 3.8;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0 && dy <= 0.1) {
          lput(parts, x, y, d2 > 0.72 ? C.gHi : C.gLt);
        }
      }
    }

    // 3. Tumbler body: layered cold white milk + marbled caramel transition + rich espresso coffee
    for (let y = 21; y <= 60; y++) {
      const hw = halfW(y);
      const mw = Math.floor(hw);
      for (let x = cx - mw; x <= cx + mw; x++) {
        const nx = (x - cx) / Math.max(1, hw);
        const edgeDist = hw - Math.abs(x - cx);
        let c;
        if (y >= 56) {
          // Thick crystal glass base bottom
          if (y === 56) c = nx < -0.2 ? C.gLt : C.gMd;
          else if (y <= 58) c = nx < -0.35 ? C.gHi : (nx < 0.3 ? C.gLt : C.gMd);
          else c = nx > 0.2 ? C.gSh : C.gMd;
          if (Math.abs(nx) > 0.9 && y > 58) continue;
        } else if (edgeDist < 1.5) {
          // Vertical clear glass wall thickness
          c = nx < 0 ? C.gHi : C.gMd;
        } else {
          // Liquid surface wavy top arc
          const surfY = 26.2 + Math.sin(nx * 2.5 + t) * 0.65;
          if (y < surfY) {
            // Clear empty upper glass headroom showing straw slightly blurred
            c = nx < -0.5 ? C.gLt : C.gMd;
            if (Math.abs(x - (34 + (27 - y) * 0.3)) < 1.8 && y > 21) {
              c = ((y) % 4 < 2) ? C.stRed : C.gLt;
            }
          } else {
            // Gorgeous marbled boundary between espresso & chilled milk!
            const blendY = 40.5 + Math.sin(x * 0.28 + t) * 2.0 + Math.cos(x * 0.55 - waveOff) * 1.1;
            const dither = ((x + y) & 1) === 0;
            if (y < blendY - 2.6) {
              // Deep glossy espresso upper layer
              if (y < surfY + 1.5) c = nx < 0.2 ? C.eHi : C.eLt;
              else if (nx < -0.45) c = C.eHi;
              else if (nx < 0.1) c = C.eLt;
              else if (nx < 0.55) c = C.eMd;
              else c = C.eSh;
            } else if (y < blendY - 0.5) {
              c = dither ? C.eLt : C.swMd;
            } else if (y < blendY + 1.8) {
              c = dither ? C.swLt : C.swMd;
            } else if (y < blendY + 3.4) {
              c = dither ? C.mHi : C.swLt;
            } else {
              // Creamy cold white milk lower layer
              if (nx < -0.45) c = C.mHi;
              else if (nx < 0.15) c = C.mLt;
              else if (nx < 0.55) c = C.mMd;
              else c = C.mSh;
            }
          }
        }
        lput(parts, x, y, c);
      }
    }

    // 4. Bobbing translucent ice cubes near top coffee surface!
    const bob1 = Math.sin(t) * 1.2;
    const bob2 = Math.cos(t + 0.9) * 1.0;
    const bob3 = Math.sin(t * 2 + 1.8) * 0.7;
    drawIceCube(parts, 26.5, 29.5 + bob1, 3.6, 0.18 + Math.sin(t) * 0.08, false);
    drawIceCube(parts, 41.0, 29.0 + bob2, 3.5, -0.22 + Math.cos(t) * 0.07, false);
    drawIceCube(parts, 33.8, 34.5 + bob3, 3.2, 0.12 - Math.sin(t) * 0.06, true);

    // Subtle front glass mouth lip curve overlapping straw & ice cleanly
    for (let x = Math.round(cx - 15.8); x <= Math.round(cx + 15.8); x++) {
      const dx = (x - cx) / 15.8;
      if (dx * dx <= 1.0) {
        const yLip = Math.round(21.5 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 3.8);
        lput(parts, x, yLip, dx < 0.25 ? C.gHi : C.gLt);
      }
    }

    // Crisp bright vertical glass specular bar on front-left wall
    for (let y = 26; y <= 54; y++) {
      const hw = halfW(y);
      const sx = Math.round(cx - hw + 3.2);
      lput(parts, sx, y, C.gHi);
      if (y < 49) lput(parts, sx + 1, y, C.gLt);
    }

    // Apply bold dark outline around whole glass + straw
    applyOutline(parts, buf, C.K);

    // Chilled condensation droplet sliding down outer right side of glass
    const dropY = 31 + ((f / 48) * 20);
    const dropX = Math.round(cx + halfW(dropY) - 1.5);
    if (dropY < 53) {
      buf[Math.round(dropY) * W + dropX] = C.gHi;
      buf[(Math.round(dropY) + 1) * W + dropX] = C.gMd;
    }

    // Tiny icy sparkle ping bobbing gently in clear space beside upper rim
    const spPhase = f % 24;
    if (spPhase < 7) {
      const sx = 15, sy = 16;
      buf[sy * W + sx] = C.gHi;
      if (spPhase >= 2 && spPhase <= 4) {
        buf[sy * W + sx - 1] = C.gLt; buf[sy * W + sx + 1] = C.gLt;
        buf[(sy - 1) * W + sx] = C.gLt; buf[(sy + 1) * W + sx] = C.gLt;
      }
    }

    // Ground shadow
    for (let x = 22; x <= 46; x++) {
      if (!buf[61 * W + x]) buf[61 * W + x] = C.sh;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return layered_iced_latte_16bit;
}
]);
