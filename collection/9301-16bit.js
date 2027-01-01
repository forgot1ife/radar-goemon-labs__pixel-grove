window.pixelBatch("9301-16bit",[
function(){
const cloth_polo_shirt_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#19182e");
  const K_IN = c32("#1e2d56");
  const B0 = c32("#18366e");
  const B1 = c32("#235096");
  const B2 = c32("#316fc2");
  const B3 = c32("#4b92e6");
  const B4 = c32("#76b6fb");
  const B5 = c32("#aad6ff");
  const C0 = c32("#142b57");
  const C1 = c32("#1d3f7a");
  const C2 = c32("#2b5cb0");
  const C3 = c32("#4480d6");
  const W0 = c32("#c6d6ee");
  const W1 = c32("#f4f8ff");
  const W2 = c32("#ffffff");
  const TAG = c32("#ecc268");
  const TAG_D = c32("#b88934");

  const RAMP = [B0, B1, B2, B3, B4, B5];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    cur[y * S + x] = col;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function layer(fn, edge, thick = 1) {
    cur = tmp;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick);
    const y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(S - 3, bx1 + thick);
    const y1 = Math.min(S - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
        } else if (edge) {
          let hit = false;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) hit = true;
          else if (thick > 1 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function poly(pts, shadeFn) {
    let lo = 999, hi = -999;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]);
        const xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) {
          const col = typeof shadeFn === "function" ? shadeFn(x, y) : shadeFn;
          px(x, y, col);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col);
    }
  }

  function pick(v, x, y, d = 0.35) {
    const dith = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    const idx = Math.floor(v * RAMP.length + dith);
    return RAMP[idx < 0 ? 0 : idx >= RAMP.length ? RAMP.length - 1 : idx];
  }

  function renderShirt(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const breeze = Math.sin(ph);
    const breeze2 = Math.cos(ph * 2 - 0.6);
    const hemWave = (x) => Math.round(Math.sin(ph + (x - 34) * 0.17) * 1.45);
    const hemShift = Math.round(breeze * 1.35);
    const sheenPos = -14 + (f / PERIOD) * 116;

    // Back inner collar band
    layer(() => {
      poly([[24, 12], [44, 12], [43, 18], [25, 18]], (x, y) => {
        if (y >= 16) return C0;
        return x < 31 ? C2 : C1;
      });
      // tiny stitched brand tag
      for (let y = 13; y <= 15; y++) {
        for (let x = 32; x <= 35; x++) px(x, y, y === 15 ? TAG_D : TAG);
      }
      px(33, 14, W1);
    }, K, 1);

    // Left sleeve (sunlit side)
    const slDx = Math.round(Math.sin(ph - 0.8) * 1.15);
    const slDy = Math.round(Math.cos(ph - 0.5) * 0.6);
    layer(() => {
      poly([
        [20, 14],
        [11, 21],
        [6 + slDx, 32 + slDy],
        [16 + slDx, 37 + slDy],
        [21, 28]
      ], (x, y) => {
        const t = (y - 14) / 23;
        const u = (x - 6) / 16;
        // Ribbed cuff near bottom outer edge
        const cuffDist = (x - (6 + slDx)) * 0.45 + (y - (32 + slDy)) * 0.9;
        if (cuffDist > 0.6 && cuffDist < 4.5 && x < 17 + slDx) {
          return ((x + y) & 1) ? C2 : C3;
        }
        let l = 0.72 - u * 0.24 - t * 0.22;
        if (x < 14 && y < 28) l += 0.16;
        if (y > 29) l -= 0.14;
        if (x > 18 && y > 22) l -= 0.22;
        const sh = x + y * 0.75;
        if (Math.abs(sh - sheenPos) < 2.4 && y < 28) l += 0.22;
        return pick(l, x, y, 0.28);
      });
      // Ribbed cuff seam line
      seg(7 + slDx, 31 + slDy, 16 + slDx, 35 + slDy, K_IN);
      seg(8 + slDx, 30 + slDy, 16 + slDx, 34 + slDy, B4);
    }, K, 1);

    // Right sleeve (shadowed side)
    const srDx = Math.round(Math.sin(ph - 1.1) * 1.25);
    const srDy = Math.round(Math.cos(ph - 0.8) * 0.65);
    layer(() => {
      poly([
        [48, 14],
        [57, 21],
        [62 + srDx, 32 + srDy],
        [52 + srDx, 37 + srDy],
        [47, 28]
      ], (x, y) => {
        const t = (y - 14) / 23;
        const u = (x - 47) / 16;
        const cuffDist = ((62 + srDx) - x) * 0.45 + (y - (32 + srDy)) * 0.9;
        if (cuffDist > 0.6 && cuffDist < 4.5 && x > 51 + srDx) {
          return ((x - y) & 1) ? C1 : C0;
        }
        let l = 0.56 - u * 0.28 - t * 0.24;
        if (x < 52 && y < 23) l += 0.12;
        if (y > 27) l -= 0.14;
        return pick(l, x, y, 0.28);
      });
      seg(61 + srDx, 31 + srDy, 52 + srDx, 35 + srDy, C0);
      seg(60 + srDx, 30 + srDy, 52 + srDx, 34 + srDy, B2);
    }, K, 1);

    // Main torso with fluttering hem
    layer(() => {
      for (let y = 13; y <= 58; y++) {
        const t = (y - 13) / 45;
        const shift = Math.round(hemShift * Math.max(0, (t - 0.25) / 0.75));
        const flare = t > 0.35 ? (t - 0.35) * 3.5 : 0;
        const xl = Math.round(20 - flare + shift);
        const xr = Math.round(48 + flare + shift);
        const topW = y < 17 ? (17 - y) * 1.1 : 0;
        const lx = Math.round(xl + (y < 16 ? -topW * 0.3 : 0));
        const rx = Math.round(xr - (y < 16 ? -topW * 0.3 : 0));
        for (let x = lx; x <= rx; x++) {
          const hw = hemWave(x);
          const localBottom = 55 + hw + (x <= lx + 1 || x >= rx - 1 ? -1 : 0);
          if (y > localBottom) continue;
          // Small tennis-tail side slits
          if (y >= localBottom - 2 && (x === lx || x === rx)) continue;

          const u = (x - lx) / (rx - lx || 1);
          // Cylindrical volume + upper-left light
          let l = 0.76 - u * 0.42 - t * 0.22;
          // Armhole side creases
          if (y > 24 && y < 38) {
            if (u < 0.14) l -= 0.18 * (1 - u / 0.14);
            if (u > 0.84) l -= 0.16 * ((u - 0.84) / 0.16);
          }
          // Subtle swaying drape folds on lower body
          const fold = Math.sin((u - 0.5) * 12 + ph * 0.9 - t * 2.2) * Math.max(0, t - 0.38);
          l += fold * 0.12;
          // Ribbed bottom hem trim
          if (y >= localBottom - 2) {
            l = (y === localBottom - 2) ? l - 0.12 : l + (((x & 1) === 0) ? 0.06 : -0.10);
          }
          // Moving sunlight gleam
          const diag = x + y * 0.65;
          if (Math.abs(diag - sheenPos) < 2.2 && y < 44 && u > 0.12 && u < 0.78) {
            l += 0.24;
          }
          // Shoulder highlight
          if (y < 20 && u < 0.35) l += 0.14;
          // Cast shadow under collar flaps
          if (y >= 17 && y <= 23 && Math.abs(x - 34) < 11) {
            const dy = Math.abs(x - 34) * 0.45;
            if (y < 21.5 - dy * 0.4) l -= 0.22;
          }
          px(x, y, pick(l, x, y, 0.32));
        }
      }

      // Soft curved crease accents at sleeves & torso sides
      seg(21, 25, 22, 31, B0);
      seg(47, 25, 46, 31, B0);

      // Subtle embroidered chest dot emblem on wearer's left (viewer right)
      px(41, 28, W1);
      px(42, 28, W0);
      px(41, 29, W0);
      px(42, 29, B5);
    }, K, 1);

    // Front button placket & two white buttons
    layer(() => {
      const pShift = Math.round(breeze * 0.35);
      for (let y = 17; y <= 31; y++) {
        for (let x = 31 + pShift; x <= 37 + pShift; x++) {
          let col = B3;
          if (x === 31 + pShift || x === 37 + pShift) col = B0;
          else if (x === 36 + pShift) col = B1;
          else if (x === 32 + pShift) col = B4;
          if (y === 31) col = B0;
          if (y === 30) col = B1;
          px(x, y, col);
        }
      }
      // Subtle center placket seam
      for (let y = 18; y <= 29; y++) {
        if ((y & 1) === 0) px(34 + pShift, y, B1);
      }
      // Button 1 (upper)
      const byA = 21;
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          if ((dx === 0 || dx === 2) && (dy === 0 || dy === 2)) continue;
          px(33 + pShift + dx, byA + dy, dy === 2 ? W0 : (dx === 1 && dy === 0 ? W2 : W1));
        }
      }
      px(34 + pShift, byA + 1, K_IN);
      // Button 2 (lower)
      const byB = 26;
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          if ((dx === 0 || dx === 2) && (dy === 0 || dy === 2)) continue;
          px(33 + pShift + dx, byB + dy, dy === 2 ? W0 : (dx === 1 && dy === 0 ? W2 : W1));
        }
      }
      px(34 + pShift, byB + 1, K_IN);
    }, B0, 0);

    // Folded collar flaps with subtle breeze flutter
    const cfL = Math.round(Math.sin(ph + 0.4) * 0.9);
    const cfR = Math.round(Math.sin(ph - 0.2) * 0.9);
    layer(() => {
      // Left collar flap
      poly([
        [24, 11],
        [29, 13],
        [33, 18],
        [25 + cfL, 21 + Math.max(0, Math.round(breeze2 * 0.5))],
        [21 + cfL, 16]
      ], (x, y) => {
        if (y === 12 || (x < 26 && y < 15)) return B5;
        if (x > 29 || y > 18) return B2;
        return B4;
      });
    }, K, 1);

    layer(() => {
      // Right collar flap
      poly([
        [44, 11],
        [39, 13],
        [35, 18],
        [43 + cfR, 21 + Math.max(0, Math.round(breeze2 * 0.5))],
        [47 + cfR, 16]
      ], (x, y) => {
        if (y === 12 && x < 43) return B4;
        if (x > 42 || y > 18) return B1;
        return B3;
      });
    }, K, 1);

    // Crisp shoulder rim highlight pixels
    px(22, 13, B5);
    px(21, 14, B5);
    px(20, 15, B4);
    px(25, 12, W1);
    px(26, 12, B5);

    // Tiny soft breeze glint near waving hem
    const gT = (f + 12) % PERIOD;
    if (gT < 10) {
      const gx = 16, gy = 48;
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][gT];
      if (r > 0) {
        px(gx, gy, W2);
        for (let i = 1; i <= r; i++) {
          px(gx - i, gy, i === r ? B5 : W1);
          px(gx + i, gy, i === r ? B5 : W1);
          px(gx, gy - i, i === r ? B5 : W1);
          px(gx, gy + i, i === r ? B5 : W1);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderShirt(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_polo_shirt_16bit;
},
function(){
const cloth_pleated_skirt_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#1b1322");
  const N0 = c32("#151c36");
  const N1 = c32("#212c52");
  const N2 = c32("#304173");
  const N3 = c32("#455d96");
  const R0 = c32("#5e1320");
  const R1 = c32("#8f1c2b");
  const R2 = c32("#c42b38");
  const R3 = c32("#e34b4b");
  const R4 = c32("#f77d6d");
  const Y1 = c32("#c4962c");
  const Y2 = c32("#f2cb52");
  const W1 = c32("#e6ddd0");
  const G1 = c32("#3d1828");
  const BTN = c32("#f2d06b");
  const BTN_D = c32("#a87d28");

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    buf[y * S + x] = col;
  }

  // Tartan cloth shader mapped in cloth space (u across skirt, v down skirt)
  function tartan(u, v, lightLevel) {
    const mu = ((u % 12) + 12) % 12;
    const mv = ((v % 11) + 11) % 11;
    const isNavyU = mu < 4;
    const isNavyV = mv < 4;
    const isGoldU = mu === 7;
    const isGoldV = mv === 7;
    const isCreamU = mu === 2;
    const isCreamV = mv === 2;

    if (isGoldU || isGoldV) {
      if (lightLevel >= 0.45 && (isGoldU && isGoldV)) return W1;
      return lightLevel < 0.35 ? Y1 : Y2;
    }
    if (isNavyU && isNavyV) {
      if (isCreamU && isCreamV && lightLevel > 0.4) return N3;
      return lightLevel < 0.25 ? N0 : (lightLevel < 0.55 ? N1 : N2);
    }
    if (isNavyU || isNavyV) {
      if ((isCreamU && isNavyU) || (isCreamV && isNavyV)) {
        return lightLevel < 0.35 ? N2 : N3;
      }
      return lightLevel < 0.3 ? G1 : (lightLevel < 0.6 ? N1 : N2);
    }
    if (lightLevel < 0.22) return R0;
    if (lightLevel < 0.44) return R1;
    if (lightLevel < 0.68) return R2;
    if (lightLevel < 0.88) return R3;
    return R4;
  }

  function outlineAll() {
    const snap = buf.slice();
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - S] || snap[i + S]) {
          buf[i] = K;
        }
      }
    }
  }

  function renderSkirt(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const PLEATS = 6;
    const yTop = 21;
    const yBotBase = 55;

    // 6 overlapping knife pleats fanning outward
    for (let y = yTop; y <= 58; y++) {
      const t = (y - yTop) / (yBotBase - yTop);
      const halfW = 16.5 + t * 11.2;
      const sway = Math.sin(ph - t * 1.2) * (t * t * 2.2);
      const xL = 34 - halfW + sway;
      const xR = 34 + halfW + sway;

      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        const pNorm = (x - xL) / (xR - xL || 1);
        if (pNorm < 0 || pNorm > 1) continue;
        const pleatPos = pNorm * PLEATS;
        const pIdx = Math.floor(pleatPos);
        const pFrac = pleatPos - pIdx;

        // Individual pleat hemline wave & curve
        const wave = Math.sin(ph + pIdx * 0.85 + pFrac * 0.7) * 1.8 * t;
        const arch = -Math.pow((pNorm - 0.5) * 2, 2) * 2.4;
        const notch = pFrac < 0.08 ? -0.9 : 0;
        const bottom = yBotBase + arch + wave + notch;
        if (y > bottom) continue;

        // Pleat 3D lighting: sunlit ridge on left-center of each pleat, deep fold crease
        const overallLight = 0.78 - pNorm * 0.34 - (t > 0.75 ? (t - 0.75) * 0.45 : 0);
        let pleatShade = 0.16 - Math.abs(pFrac - 0.38) * 0.42;
        if (pFrac < 0.10) pleatShade = -0.45;
        else if (pFrac > 0.88) pleatShade = -0.25;

        // Slight top-waist cast shadow
        let waistShadow = y < yTop + 3 ? -0.18 : 0;
        // Subtle crisp sunlit edge highlight at lower wave crest
        if (y >= bottom - 2 && y <= bottom && pFrac > 0.25 && pFrac < 0.65 && pIdx < 4) {
          pleatShade += 0.18;
        }
        const level = overallLight + pleatShade + waistShadow;

        // Warped tartan coordinates per pleat so stripes track each folded panel
        const u = Math.floor(pIdx * 11 + pFrac * 10 + (pFrac < 0.1 ? 3 : 0));
        const v = Math.floor((y - yTop) * 0.92 + Math.sin(ph + pIdx * 0.8) * t * 0.6);

        let col = tartan(u, v, level);
        // Dark crisp inner pleat divider line
        if (y > yTop + 2 && pFrac < 0.065 && pIdx > 0) {
          col = N0;
        } else if (y > yTop + 2 && pFrac > 0.95 && pIdx < PLEATS - 1) {
          col = R0;
        }
        // Clean inner hem shadow band instead of floating back specks
        if (y >= bottom - 1 && (pFrac < 0.18 || pFrac > 0.82)) col = R0;
        px(x, y, col);
      }
    }

    // Fitted dark-navy & tartan waistband on top
    for (let y = 13; y <= 22; y++) {
      const t = (y - 13) / 9;
      const hw = 15.2 + t * 1.8;
      for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
        const u = (x - (34 - hw)) / (hw * 2);
        let col;
        if (y === 13 || y === 14) {
          col = u < 0.55 ? N3 : N2;
        } else if (y === 21 || y === 22) {
          col = y === 22 ? K : N0;
        } else if (y === 17) {
          // Subtle red accent trim stripe in waistband
          col = u < 0.55 ? R3 : (u < 0.82 ? R2 : R1);
        } else if (y === 18) {
          col = u < 0.5 ? Y2 : Y1;
        } else {
          col = u < 0.45 ? N2 : (u < 0.8 ? N1 : N0);
        }
        // Vertical belt loop accents
        if (y >= 14 && y <= 20 && (x === 24 || x === 25 || x === 43 || x === 44)) {
          col = x % 2 === 0 ? N3 : N1;
        }
        px(x, y, col);
      }
    }

    // Small gold clasp button on left-front waistband
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 3; dx++) {
        if ((dx === 0 || dx === 2) && (dy === 0 || dy === 2)) continue;
        px(38 + dx, 16 + dy, dy === 2 ? BTN_D : (dx === 1 && dy === 0 ? W1 : BTN));
      }
    }

    // Subtle crisp outline around the entire silhouette
    outlineAll();

    // Small moving highlight glint on sunlit pleat crest
    const gt = (f + 6) % PERIOD;
    if (gt < 12) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0][gt];
      if (r > 0) {
        const gx = 20, gy = 43;
        px(gx, gy, W1);
        for (let k = 1; k <= r; k++) {
          px(gx - k, gy, k === r ? Y2 : W1);
          px(gx + k, gy, k === r ? Y2 : W1);
          px(gx, gy - k, k === r ? Y2 : W1);
          px(gx, gy + k, k === r ? Y2 : W1);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderSkirt(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_pleated_skirt_16bit;
},
function(){
const cloth_trench_coat_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let cur = buf;
  let mnX = S, mnY = S, mxX = -1, mxY = -1;

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#23191e");
  const T0 = c32("#6b4f39");
  const T1 = c32("#8f6d4f");
  const T2 = c32("#b5906a");
  const T3 = c32("#cfa97f");
  const T4 = c32("#e4c59e");
  const T5 = c32("#f4dfc0");
  const LIN0 = c32("#4d3428");
  const LIN1 = c32("#734e38");
  const B0 = c32("#2b1c15");
  const B1 = c32("#4f3324");
  const B2 = c32("#7a5136");
  const G0 = c32("#996d28");
  const G1 = c32("#d9a947");
  const G2 = c32("#fae087");
  const RAMP = [T0, T1, T2, T3, T4, T5];

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    cur[y * S + x] = col;
    if (x < mnX) mnX = x;
    if (x > mxX) mxX = x;
    if (y < mnY) mnY = y;
    if (y > mxY) mxY = y;
  }

  function poly(pts, colFn) {
    let lo = 999, hi = -999;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.05;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          px(x, y, typeof colFn === "function" ? colFn(x, y) : colFn);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col);
    }
  }

  function commit(fn, edge = K) {
    cur = lay;
    mnX = S; mnY = S; mxX = -1; mxY = -1;
    fn();
    cur = buf;
    if (mxX < mnX) return;
    for (let y = Math.max(2, mnY - 1); y <= Math.min(S - 3, mxY + 1); y++) {
      for (let x = Math.max(2, mnX - 1); x <= Math.min(S - 3, mxX + 1); x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, mnY); y <= Math.min(S - 1, mxY); y++) {
      lay.fill(0, y * S + Math.max(0, mnX), y * S + Math.min(S - 1, mxX) + 1);
    }
  }

  function tone(v) {
    const i = Math.floor(v * RAMP.length);
    return RAMP[i < 0 ? 0 : i >= RAMP.length ? RAMP.length - 1 : i];
  }

  function button(cx, cy) {
    px(cx - 1, cy, B1); px(cx, cy, B2); px(cx + 1, cy, B0);
    px(cx - 1, cy + 1, B0); px(cx, cy + 1, B0); px(cx + 1, cy + 1, B0);
    px(cx, cy - 1, B2); px(cx - 1, cy - 1, B2); px(cx + 1, cy - 1, B1);
    px(cx - 1, cy - 1, G2);
  }

  function renderCoat(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const hemSway = Math.sin(ph) * 2.1;
    const hemWave = (x) => Math.round(Math.sin(ph + x * 0.2) * 1.15);
    const tail1 = Math.sin(ph - 0.6) * 2.3;
    const tail2 = Math.sin(ph - 1.1) * 2.8;
    const slSw = Math.round(Math.sin(ph - 0.5) * 1.0);
    const srSw = Math.round(Math.sin(ph - 0.9) * 1.1);

    // Back collar neck & dark inner lining
    commit(() => {
      poly([[25, 6], [43, 6], [42, 16], [26, 16]], (x, y) => {
        if (y <= 8) return x < 34 ? T3 : T2;
        return y < 12 ? LIN1 : LIN0;
      });
    });

    // Left sleeve (long tapered)
    commit(() => {
      poly([
        [20, 12], [13, 18], [9 + slSw, 38], [16 + slSw, 40], [21, 24]
      ], (x, y) => {
        const u = (x - 9) / 13;
        const t = (y - 12) / 28;
        let l = 0.80 - u * 0.26 - t * 0.22;
        if (y >= 33 && y <= 35) return u < 0.45 ? T1 : T0;
        if (y === 34 && x === 12 + slSw) return G1;
        return tone(l);
      });
      // Cuff strap tab & tiny gold buckle
      seg(10 + slSw, 33, 16 + slSw, 35, T0);
      px(11 + slSw, 34, G1);
    });

    // Right sleeve
    commit(() => {
      poly([
        [48, 12], [55, 18], [59 + srSw, 38], [52 + srSw, 40], [47, 24]
      ], (x, y) => {
        const u = (x - 47) / 13;
        const t = (y - 12) / 28;
        let l = 0.58 - u * 0.30 - t * 0.24;
        if (y >= 33 && y <= 35) return u < 0.5 ? T1 : T0;
        return tone(l);
      });
      seg(58 + srSw, 33, 52 + srSw, 35, T0);
      px(56 + srSw, 34, G0);
    });

    // Lower flared trench skirt + upper torso
    commit(() => {
      // Back inner dark lining peeking slightly at bottom
      for (let x = Math.round(18 + hemSway); x <= Math.round(50 + hemSway); x++) {
        const yB = 59 + hemWave(x);
        px(x, yB - 1, LIN0);
        px(x, yB, LIN0);
      }
      for (let y = 11; y <= 60; y++) {
        const isSkirt = y >= 33;
        let hw, sw;
        if (!isSkirt) {
          const t = (y - 11) / 22;
          hw = 14.2 - t * 2.2;
          sw = 0;
        } else {
          const t = (y - 33) / 26;
          hw = 12.2 + t * 5.8;
          sw = hemSway * t * t;
        }
        const xL = Math.round(34 - hw + sw);
        const xR = Math.round(34 + hw + sw);
        for (let x = xL; x <= xR; x++) {
          const u = (x - xL) / (xR - xL || 1);
          const localBot = 58 + hemWave(x);
          if (y > localBot) continue;
          let l = 0.78 - u * 0.42 - ((y - 11) / 48) * 0.14;
          if (isSkirt) {
            const fold = Math.sin((u - 0.5) * 9.5 + ph * 0.8) * ((y - 33) / 26) * 0.14;
            l += fold;
            // Under-belt cast shadow
            if (y < 36) l -= 0.24;
          }
          // Vertical overlapping center front placket shadow
          const plX = Math.round(34 + sw * 0.8 + 1.5);
          if (x === plX && y >= 22) {
            px(x, y, T0);
            continue;
          }
          if (x === plX - 1 && y >= 22) l += 0.08;
          // Sunlit shoulder & left edge
          if (y < 16 && u < 0.35) l += 0.16;
          // Hem topstitch line
          if (y === localBot - 2 && (x & 1) === 0) l -= 0.12;
          px(x, y, tone(l));
        }
      }
      // Subtle vertical storm flap seam on right chest (viewer left)
      seg(23, 18, 29, 20, T1);
      seg(23, 17, 29, 19, T4);
      // Side welt pockets
      seg(21, 41, 26, 42, T0);
      seg(21, 42, 26, 43, T4);
      seg(42, 42, 47, 41, T0);
      seg(42, 43, 47, 42, T3);
    });

    // Shoulder epaulets with little buttons
    commit(() => {
      poly([[19, 11], [26, 10], [26, 13], [20, 14]], T4);
      px(24, 12, B1); px(25, 11, T5);
    }, T0);
    commit(() => {
      poly([[49, 11], [42, 10], [42, 13], [48, 14]], T2);
      px(43, 12, B0);
    }, T0);

    // Wide notched lapels (left & right)
    const lapFl = Math.round(Math.sin(ph + 0.5) * 0.5);
    commit(() => {
      poly([[26, 7], [31, 9], [34, 21], [26, 20], [23 + lapFl, 13]], (x, y) => {
        if (y <= 9 || x <= 25) return T5;
        return y > 17 ? T2 : T4;
      });
    }, K);
    commit(() => {
      poly([[42, 7], [37, 9], [34, 21], [42, 20], [45 + lapFl, 13]], (x, y) => {
        if (y <= 9 && x < 41) return T4;
        return x > 42 || y > 17 ? T1 : T3;
      });
    }, K);

    // Double-breasted button rows (2 x 3 dark glossy buttons)
    for (const by of [23, 28, 39]) {
      const sh = by > 33 ? Math.round(hemSway * 0.25) : 0;
      button(29 + sh, by);
      button(38 + sh, by);
    }

    // Dangling belt tails swaying gently in wind
    commit(() => {
      poly([
        [29, 34], [32, 34],
        [27 + tail1, 46], [24 + tail1, 45]
      ], (x, y) => (x < 29 + tail1 * 0.5 ? T4 : T2));
    }, K);
    commit(() => {
      poly([
        [32, 34], [35, 34],
        [34 + tail2, 48], [30 + tail2, 48]
      ], (x, y) => (y < 41 ? T3 : T1));
    }, K);

    // Waist belt with gold buckle
    commit(() => {
      for (let y = 31; y <= 34; y++) {
        for (let x = 22; x <= 46; x++) {
          let col = y === 31 ? T4 : (y === 34 ? T0 : (x < 35 ? T3 : T2));
          if (y === 32 && x < 31) col = T4;
          px(x, y, col);
        }
      }
      // Gold rectangular belt buckle
      for (let y = 30; y <= 35; y++) {
        for (let x = 30; x <= 36; x++) {
          const border = y === 30 || y === 35 || x === 30 || x === 36;
          if (border) {
            px(x, y, (y === 30 || x === 30) ? G2 : (y === 35 || x === 36 ? G0 : G1));
          } else if (x === 33) {
            px(x, y, G1);
          } else {
            px(x, y, T1);
          }
        }
      }
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderCoat(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_trench_coat_16bit;
},
function(){
const cloth_pajamas_blue_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let cur = buf;
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#20243d");
  const B0 = c32("#5a8ab5");
  const B1 = c32("#78abd4");
  const B2 = c32("#9ac8eb");
  const B3 = c32("#badef7");
  const B4 = c32("#d8efff");
  const W0 = c32("#d2e3f5");
  const W1 = c32("#f4f9ff");
  const W2 = c32("#ffffff");
  const STAR_Y = c32("#fff2b2");
  const IN0 = c32("#456a94");
  const BTN = c32("#e8f2fc");
  const RAMP = [B0, B1, B2, B3, B4];

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    cur[y * S + x] = col;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }

  function poly(pts, colFn) {
    let lo = 999, hi = -999;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.04;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          px(x, y, typeof colFn === "function" ? colFn(x, y) : colFn);
        }
      }
    }
  }

  function seg(ax, ay, bx, by, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      px(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), col);
    }
  }

  function layer(fn, edge = K) {
    cur = tmp;
    x0 = S; y0 = S; x1 = -1; y1 = -1;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = Math.max(2, y0 - 1); y <= Math.min(S - 3, y1 + 1); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(S - 3, x1 + 1); x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, y0); y <= Math.min(S - 1, y1); y++) {
      tmp.fill(0, y * S + Math.max(0, x0), y * S + Math.min(S - 1, x1) + 1);
    }
  }

  function pick(v) {
    const i = Math.floor(v * RAMP.length);
    return RAMP[i < 0 ? 0 : i >= RAMP.length ? RAMP.length - 1 : i];
  }

  // Cute tiny star motif printed onto the pajama cloth
  function clothStar(cx, cy, f, phase) {
    const tw = Math.sin(((f / PERIOD) * Math.PI * 2) + phase);
    const bright = tw > 0.45 ? W2 : (tw > -0.2 ? W1 : W0);
    const core = tw > 0.7 ? STAR_Y : bright;
    px(cx, cy, core);
    px(cx - 1, cy, bright);
    px(cx + 1, cy, bright);
    px(cx, cy - 1, bright);
    px(cx, cy + 1, bright);
    if (tw > 0.75) {
      px(cx - 1, cy - 1, W2);
      px(cx + 1, cy + 1, W2);
    }
  }

  function renderPajamas(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const sw = Math.sin(ph) * 1.15;
    const legSw = Math.sin(ph - 0.7) * 1.5;

    // Matching long pajama pants tucked neatly beneath/lower half
    layer(() => {
      // Left leg
      poly([
        [23, 33], [33, 33],
        [31 + legSw, 57], [20 + legSw, 56]
      ], (x, y) => {
        const u = (x - 20) / 14;
        const t = (y - 33) / 24;
        if (y >= 54) return u < 0.5 ? W2 : W1;
        return pick(0.76 - u * 0.34 - t * 0.16);
      });
      // Right leg
      poly([
        [35, 33], [45, 33],
        [48 + legSw, 56], [37 + legSw, 57]
      ], (x, y) => {
        const u = (x - 35) / 14;
        const t = (y - 33) / 24;
        if (y >= 54) return u < 0.4 ? W1 : W0;
        return pick(0.60 - u * 0.36 - t * 0.18);
      });
      // White piping cuff lines
      seg(21 + legSw, 53, 31 + legSw, 54, B0);
      seg(37 + legSw, 54, 47 + legSw, 53, B0);
      // Crotch seam shadow
      seg(34, 34, 34 + Math.round(legSw * 0.5), 44, B0);
      // Printed white stars on pants
      const dx = Math.round(legSw * 0.65);
      clothStar(25 + dx, 45, f, 0.2);
      clothStar(29 + dx, 50, f, 1.8);
      clothStar(42 + dx, 44, f, 3.1);
      clothStar(41 + dx, 50, f, 4.4);
    });

    // Long sleeve left (slightly flowing)
    const slDx = Math.round(Math.sin(ph - 0.5) * 1.1);
    layer(() => {
      poly([
        [20, 12], [11, 18], [8 + slDx, 34], [15 + slDx, 36], [21, 22]
      ], (x, y) => {
        const u = (x - 8) / 14;
        const t = (y - 12) / 24;
        if (y >= 32) return u < 0.5 ? W2 : W1;
        return pick(0.84 - u * 0.3 - t * 0.18);
      });
      seg(9 + slDx, 31, 15 + slDx, 33, B0);
      clothStar(13 + Math.round(slDx * 0.5), 25, f, 2.2);
    });

    // Long sleeve right
    const srDx = Math.round(Math.sin(ph - 0.9) * 1.2);
    layer(() => {
      poly([
        [48, 12], [57, 18], [60 + srDx, 34], [53 + srDx, 36], [47, 22]
      ], (x, y) => {
        const u = (x - 47) / 14;
        const t = (y - 12) / 24;
        if (y >= 32) return u < 0.45 ? W1 : W0;
        return pick(0.62 - u * 0.32 - t * 0.2);
      });
      seg(59 + srDx, 31, 53 + srDx, 33, B0);
      clothStar(55 + Math.round(srDx * 0.5), 25, f, 5.1);
    });

    // Back inner neckline
    layer(() => {
      poly([[26, 9], [42, 9], [41, 15], [27, 15]], (x, y) => (y > 12 ? IN0 : B1));
    });

    // Pajama top body overlapping the top of the pants
    layer(() => {
      poly([
        [20, 11], [48, 11],
        [49 + sw, 36], [46 + sw, 38],
        [22 + sw, 38], [19 + sw, 36]
      ], (x, y) => {
        const u = (x - 19) / 30;
        const t = (y - 11) / 27;
        let l = 0.84 - u * 0.38 - t * 0.14;
        const fold = Math.sin((u - 0.5) * 10 + ph) * t * 0.08;
        l += fold;
        // White piping along lower hem
        if (y >= 36) return u < 0.55 ? W2 : W1;
        return pick(l);
      });

      // Bottom white piping edge separator
      seg(21 + sw, 35, 47 + sw, 35, B0);

      // Cute white-piped front placket
      const ps = Math.round(sw * 0.3);
      for (let y = 16; y <= 35; y++) {
        px(33 + ps, y, W2);
        px(34 + ps, y, B2);
        px(35 + ps, y, B1);
        px(36 + ps, y, W0);
      }
      // 3 crisp pearlescent buttons
      for (const by of [20, 25, 30]) {
        px(34 + ps, by, W2);
        px(35 + ps, by, BTN);
        px(34 + ps, by + 1, W0);
        px(35 + ps, by + 1, B0);
      }

      // Breast pocket with white piping trim (viewer right)
      for (let y = 21; y <= 27; y++) {
        for (let x = 40; x <= 45; x++) {
          if (y === 21) px(x, y, W2);
          else if (y === 22) px(x, y, B0);
          else if (y === 27 || x === 40 || x === 45) px(x, y, B1);
          else px(x, y, B2);
        }
      }

      // Printed white stars across pajama top
      clothStar(25, 22, f, 0.7);
      clothStar(29, 29, f, 2.5);
      clothStar(24, 32, f, 4.0);
      clothStar(42, 31, f, 1.3);
    });

    // Rounded notched pajama collar with white piping
    layer(() => {
      poly([[26, 8], [31, 10], [33, 17], [24, 17], [22, 12]], (x, y) => {
        if (y === 16 || x === 23) return W2;
        return y < 12 ? B4 : B3;
      });
    });
    layer(() => {
      poly([[42, 8], [37, 10], [35, 17], [44, 17], [46, 12]], (x, y) => {
        if (y === 16 || x === 45) return W1;
        return y < 12 ? B3 : B2;
      });
    });

    // Floating cozy sparkle glints outside top left & bottom right
    const s1 = (f + 4) % PERIOD;
    if (s1 < 12) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0][s1];
      if (r > 0) {
        px(12, 10, STAR_Y);
        for (let k = 1; k <= r; k++) {
          px(12 - k, 10, W2); px(12 + k, 10, W2);
          px(12, 10 - k, W2); px(12, 10 + k, W2);
        }
      }
    }
    const s2 = (f + 28) % PERIOD;
    if (s2 < 12) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0][s2];
      if (r > 0) {
        px(54, 46, STAR_Y);
        for (let k = 1; k <= r; k++) {
          px(54 - k, 46, W2); px(54 + k, 46, W2);
          px(54, 46 - k, W2); px(54, 46 + k, W2);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderPajamas(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_pajamas_blue_16bit;
},
function(){
const cloth_swim_trunks_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#182234");
  const A0 = c32("#0c5c7a");
  const A1 = c32("#1281a8");
  const A2 = c32("#1ca8d4");
  const A3 = c32("#45c9ed");
  const A4 = c32("#8ae4fa");
  const W0 = c32("#c4eefc");
  const W1 = c32("#eefaff");
  const W2 = c32("#ffffff");
  const R0 = c32("#991c2b");
  const R1 = c32("#d63242");
  const R2 = c32("#fa5a5f");
  const R3 = c32("#ff948a");
  const IN0 = c32("#07364d");
  const RAMP = [A0, A1, A2, A3, A4];

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    buf[y * S + x] = col;
  }

  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n);
      const y = Math.round(ay + (by - ay) * i / n);
      px(x, y, col);
      if (w > 1) {
        px(x + 1, y, col);
        px(x, y + 1, col);
      }
    }
  }

  function outlineBuf() {
    const snap = buf.slice();
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (snap[i]) continue;
        if (snap[i - 1] || snap[i + 1] || snap[i - S] || snap[i + S]) {
          buf[i] = K;
        }
      }
    }
  }

  function pick(v) {
    const i = Math.floor(v * RAMP.length);
    return RAMP[i < 0 ? 0 : i >= RAMP.length ? RAMP.length - 1 : i];
  }

  function renderTrunks(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const swL = Math.sin(ph) * 1.4;
    const swR = Math.sin(ph - 0.5) * 1.5;

    // Dark inside leg openings peeking along bottom
    for (let x = 11; x <= 31; x++) {
      const yB = 51 + Math.round(Math.sin(ph + (x - 11) * 0.25) * 1.4);
      px(Math.round(x + swL), yB, IN0);
      px(Math.round(x + swL), yB - 1, IN0);
    }
    for (let x = 37; x <= 57; x++) {
      const yB = 51 + Math.round(Math.sin(ph + (x - 37) * 0.25 - 0.6) * 1.4);
      px(Math.round(x + swR), yB, IN0);
      px(Math.round(x + swR), yB - 1, IN0);
    }

    // Main trunks body (waist down to split flared legs)
    for (let y = 16; y <= 53; y++) {
      const t = (y - 16) / 36;
      const isWaist = y <= 23;
      const sway = t * t * ((swL + swR) * 0.5);
      const outerHalf = isWaist ? 20.5 : (20.5 + (t - 0.19) * 6.0);
      const xL = Math.round(34 - outerHalf + sway);
      const xR = Math.round(34 + outerHalf + sway);

      // Inseam split gap below y = 37
      const gapHalf = y > 37 ? (y - 37) * 0.34 : -1;

      for (let x = xL; x <= xR; x++) {
        const distC = Math.abs(x - (34 + sway * 0.8));
        if (gapHalf >= 0 && distC < gapHalf) continue;

        const u = (x - xL) / (xR - xL || 1);
        const legWave = Math.sin(ph + (x < 34 ? (x - 11) * 0.24 : (x - 37) * 0.24 - 0.6)) * 1.4 * Math.max(0, t - 0.35);
        const localBot = 50 + legWave;
        if (y > localBot) continue;

        if (isWaist) {
          // Elastic gathered waistband with vertical pleats
          const gather = Math.sin((x - xL) * 1.05) * 0.14;
          let lv = 0.72 - u * 0.32 + gather;
          if (y === 16) lv += 0.22;
          if (y === 23) lv -= 0.35;
          px(x, y, pick(lv));
          continue;
        }

        // Curved white ocean-wave stripes on each leg
        const wave1 = 33 + Math.sin((x + f * 0.0) * 0.26) * 2.6 + (u - 0.5) * 1.5;
        const wave2 = 43 + Math.sin((x + 5) * 0.26) * 2.6 + (u - 0.5) * 1.2;
        const dW1 = Math.abs(y - wave1);
        const dW2 = Math.abs(y - wave2);

        let lv = 0.78 - u * 0.38 - (t - 0.2) * 0.14;
        // Center seam & fly curve
        if (y >= 24 && y <= 37 && x === Math.round(34 + sway * 0.4)) {
          px(x, y, A0);
          continue;
        }
        // Subtle fold shadow near crotch
        if (y > 33 && y < 40 && distC < 4) lv -= 0.18;
        // Crisp white piping edges down outer sides
        if (x === xL + 1) {
          px(x, y, W2);
          continue;
        }
        if (x === xR - 1) {
          px(x, y, W0);
          continue;
        }
        // Hem shadow/trim
        if (y >= localBot - 2) {
          px(x, y, y >= localBot - 1 ? W1 : A0);
          continue;
        }

        // Stylized bold white ocean-wave crests
        if (dW1 < 2.2) {
          px(x, y, y < wave1 - 0.4 ? W2 : (y > wave1 + 0.8 ? W0 : W1));
        } else if (dW2 < 2.2) {
          px(x, y, y < wave2 - 0.4 ? W2 : (y > wave2 + 0.8 ? W0 : W1));
        } else if ((dW1 >= 2.2 && dW1 < 3.4) || (dW2 >= 2.2 && dW2 < 3.4)) {
          px(x, y, y > 35 ? A0 : A1);
        } else {
          // Subtle foam bubbles between wave bands
          if ((y === 28 && (x === 19 || x === 48)) || (y === 38 && (x === 24 || x === 43))) {
            px(x, y, W1);
          } else {
            px(x, y, pick(lv));
          }
        }
      }
    }

    // Center curved faux-fly stitch line
    seg(34, 24, 34, 33, A0);
    seg(35, 24, 35, 33, A3);

    // Side seam pocket hints
    seg(16, 25, 19, 31, A0);
    seg(52, 25, 49, 31, A0);

    // Outer dark crisp outline
    outlineBuf();

    // Red drawstring grommets, center bow knot & fluttering tails drawn over waist
    px(31, 20, K); px(32, 20, W1);
    px(36, 20, K); px(37, 20, W1);

    // Left fluttering red drawstring tail
    const dt1x = Math.sin(ph - 0.3) * 3.8;
    const dt2x = Math.sin(ph - 0.9) * 4.4;
    const tailL = [
      [32, 21],
      [29 + dt1x * 0.4, 25],
      [27 + dt1x * 0.9, 30],
      [24 + dt1x * 1.2, 34]
    ];
    for (let i = 0; i < tailL.length - 1; i++) {
      seg(tailL[i][0], tailL[i][1], tailL[i + 1][0], tailL[i + 1][1], R0, 2);
      seg(tailL[i][0], tailL[i][1], tailL[i + 1][0], tailL[i + 1][1], R2, 1);
    }
    // White bead/aglet tip
    px(Math.round(24 + dt1x * 1.2), 34, W2);
    px(Math.round(25 + dt1x * 1.2), 34, W0);

    // Right fluttering red drawstring tail
    const tailR = [
      [36, 21],
      [39 + dt2x * 0.4, 25],
      [41 + dt2x * 0.9, 31],
      [43 + dt2x * 1.15, 36]
    ];
    for (let i = 0; i < tailR.length - 1; i++) {
      seg(tailR[i][0], tailR[i][1], tailR[i + 1][0], tailR[i + 1][1], R0, 2);
      seg(tailR[i][0], tailR[i][1], tailR[i + 1][0], tailR[i + 1][1], R1, 1);
    }
    px(Math.round(43 + dt2x * 1.15), 36, W2);
    px(Math.round(44 + dt2x * 1.15), 36, W0);

    // Drawstring bow knot
    for (let y = 19; y <= 22; y++) {
      for (let x = 32; x <= 36; x++) {
        if ((x === 32 || x === 36) && y === 19) continue;
        px(x, y, y === 19 ? R3 : (y === 22 ? R0 : (x < 35 ? R2 : R1)));
      }
    }
    px(33, 20, R3);

    // Sunlit sparkle dot on aqua fabric
    const sp = (f + 10) % PERIOD;
    if (sp < 10) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0, 0, 0][sp];
      if (r > 0) {
        const sx = 21, sy = 27;
        px(sx, sy, W2);
        for (let i = 1; i <= r; i++) {
          px(sx - i, sy, W2); px(sx + i, sy, W2);
          px(sx, sy - i, W2); px(sx, sy + i, W2);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderTrunks(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_swim_trunks_16bit;
},
function(){
const cloth_socks_striped_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#1e1629");
  const R0 = c32("#8f1b2c");
  const R1 = c32("#cc2e3d");
  const R2 = c32("#f25757");
  const R3 = c32("#ff8d80");
  const W0 = c32("#b8c2d6");
  const W1 = c32("#e6ecf5");
  const W2 = c32("#ffffff");
  const N0 = c32("#162142");
  const N1 = c32("#233769");
  const N2 = c32("#355294");
  const N3 = c32("#5274bd");
  const IN0 = c32("#452b36");
  const SPARK = c32("#ffe373");

  function drawSock(cx, cy, dir, tapAngle, bobY) {
    tmp.fill(0);
    const ca = Math.cos(-tapAngle);
    const sa = Math.sin(-tapAngle);
    const by = cy + bobY;

    // Inverse mapping over destination pixels guarantees zero rotation pinholes
    for (let sy = 4; sy <= S - 5; sy++) {
      for (let sx = 4; sx <= S - 5; sx++) {
        const rx = dir * (sx - cx);
        const ry = sy - by;
        const lx = rx * ca - ry * sa;
        const ly = rx * sa + ry * ca;

        const inLeg = lx >= -7 && lx <= 6 && ly >= -20 && ly <= 7.5;
        const heelD = Math.pow((lx + 1.5) / 6.2, 2) + Math.pow((ly - 7.5) / 6.8, 2);
        const inHeel = heelD <= 1;
        const footTop = 4 + Math.max(0, (lx - 3) * 0.1);
        const footBot = 14.5 - Math.max(0, (lx - 6) * 0.08);
        const inFootBody = lx >= -2 && lx <= 12 && ly >= footTop && ly <= footBot;
        const toeD = Math.pow((lx - 11.2) / 5.4, 2) + Math.pow((ly - 9.6) / 5.2, 2);
        const inToe = toeD <= 1;

        if (!inLeg && !inHeel && !inFootBody && !inToe) continue;

        let light = 0.65;
        if (inLeg && ly < 4) {
          light = 0.85 - (lx + 7) / 14 * 0.55;
        } else {
          light = 0.88 - (ly - 4) / 12 * 0.58;
          if (lx > 12) light -= 0.12;
        }

        let col;
        if (ly < -18.5 && lx >= -5.5 && lx <= 4.5) {
          col = IN0;
        } else if (ly <= -14) {
          const rib = (Math.floor(lx + 10) & 1) === 0 ? 0.14 : -0.14;
          const lv = light + rib;
          if (ly <= -17) col = lv > 0.68 ? W2 : (lv > 0.42 ? W1 : W0);
          else if (ly <= -15) col = lv > 0.68 ? R2 : (lv > 0.42 ? R1 : R0);
          else col = lv > 0.6 ? N2 : (lv > 0.35 ? N1 : N0);
        } else if (inToe && lx >= 9.5) {
          col = light > 0.78 ? R3 : (light > 0.55 ? R2 : (light > 0.32 ? R1 : R0));
        } else if (inHeel && lx <= 0 && ly >= 5.5 && lx + (ly - 10) < 2) {
          col = light > 0.65 ? N3 : (light > 0.42 ? N2 : (light > 0.2 ? N1 : N0));
        } else {
          const stripePos = ly < 4
            ? Math.floor((ly + 14 + Math.cos((lx + 0.5) / 7 * 1.1) * 0.9) / 4)
            : Math.floor((lx + 1 + Math.sin((ly - 9) / 5.5 * 1.0) * 0.6) / 3.6);
          const band = ((stripePos % 3) + 3) % 3;
          if (band === 0) {
            col = light > 0.78 ? R3 : (light > 0.55 ? R2 : (light > 0.32 ? R1 : R0));
          } else if (band === 1) {
            col = light > 0.72 ? W2 : (light > 0.42 ? W1 : W0);
          } else {
            col = light > 0.65 ? N3 : (light > 0.42 ? N2 : (light > 0.22 ? N1 : N0));
          }
        }
        tmp[sy * S + sx] = col;
      }
    }

    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  function star(cx, cy, r) {
    if (r < 1) return;
    buf[cy * S + cx] = SPARK;
    for (let k = 1; k <= r; k++) {
      const col = k === r ? SPARK : W2;
      if (cx - k >= 3) buf[cy * S + cx - k] = col;
      if (cx + k < S - 3) buf[cy * S + cx + k] = col;
      if (cy - k >= 3) buf[(cy - k) * S + cx] = col;
      if (cy + k < S - 3) buf[(cy + k) * S + cx] = col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    const ph = (f / PERIOD) * Math.PI * 2;
    // Playful alternating toe-tap (2 beats per 48f loop)
    const beatL = Math.max(0, Math.sin(ph * 2));
    const beatR = Math.max(0, Math.sin(ph * 2 + Math.PI));

    const angL = -beatL * 0.24 + 0.05;
    const bobL = -Math.round(beatL * 3.2);
    const angR = -beatR * 0.24 + 0.05;
    const bobR = -Math.round(beatR * 3.2);

    // Back/right sock (pointing left-down)
    drawSock(47, 34, -1, angR, bobR);
    // Front/left sock (pointing right-down)
    drawSock(20, 39, 1, angL, bobL);

    // Tiny joyful tap accent ticks near toes when they hit down
    if (beatL < 0.2) {
      const gx = 37, gy = 55;
      buf[gy * S + gx] = SPARK;
      buf[(gy + 1) * S + gx + 1] = W2;
    }
    if (beatR < 0.2) {
      const gx = 30, gy = 50;
      buf[gy * S + gx] = SPARK;
      buf[(gy + 1) * S + gx - 1] = W2;
    }
    // Small sparkles floating above the hopping socks
    const s1 = (f + 4) % 24;
    if (s1 < 7) star(11, 16, [0, 1, 2, 2, 1, 0, 0][s1]);
    const s2 = (f + 16) % 24;
    if (s2 < 7) star(57, 13, [0, 1, 2, 1, 0, 0, 0][s2]);

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_socks_striped_16bit;
},
function(){
const cloth_leather_loafers_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#1e1214");
  const L0 = c32("#361a14");
  const L1 = c32("#54281b");
  const L2 = c32("#783a24");
  const L3 = c32("#9e5231");
  const L4 = c32("#c47346");
  const L5 = c32("#e39d6b");
  const ST = c32("#a87b54");
  const IN0 = c32("#291211");
  const IN1 = c32("#4d2820");
  const SOL0 = c32("#1b1315");
  const SOL1 = c32("#382728");
  const SOL2 = c32("#543a33");
  const W0 = c32("#f0e8e4");
  const W1 = c32("#ffffff");

  function drawLoafer(ox, oy, sheen) {
    lay.fill(0);
    // Work in local coords [0..44] x [0..26] angled slightly forward-right
    for (let y = 0; y < 28; y++) {
      for (let x = 0; x < 46; x++) {
        // Sole & heel profile at bottom
        const heel = x >= 2 && x <= 14 && y >= 20 && y <= 25;
        const arch = x > 14 && x < 23 && y >= 20 && y <= 22;
        const frontSole = x >= 23 && x <= 42 && y >= 20 && y <= 23.5;

        // Upper shoe silhouette
        let topY = 99, botY = -1;
        if (x >= 3 && x <= 42) {
          if (x < 9) {
            topY = 8 + (9 - x) * 0.7;
          } else if (x < 17) {
            // Ankle opening dip
            topY = 10 + Math.sin((x - 9) / 8 * Math.PI) * 3.8;
          } else if (x < 29) {
            // High sleek instep & penny strap
            topY = 6.5 + Math.pow((x - 24) / 7, 2) * 3.2;
          } else {
            // Smooth tapering rounded toe box
            topY = 8.2 + Math.pow((x - 28.5) / 13.8, 1.8) * 11.2;
          }
          botY = 20.5 - Math.max(0, (x - 36) * 0.25);
        }

        const inUpper = y >= topY && y <= botY && x >= 3 && x <= 42;
        const inSole = (heel || arch || frontSole) && !(x > 40 && y > 22);

        if (!inUpper && !inSole) continue;

        let col = 0;
        if (inSole && y >= 20.2) {
          if (y >= 24 || (frontSole && y >= 22.8)) col = SOL0;
          else if (y < 21.5) col = SOL2;
          else col = SOL1;
          // Stitched welt highlight along top edge of sole
          if (y >= 20.2 && y < 21.2 && ((x & 1) === 0) && x > 4 && x < 40) col = ST;
        } else {
          // Inside dark ankle collar opening
          if (x >= 8 && x <= 19 && y >= 7.5 && y <= 13.2 && y < topY + 2.2) {
            col = y < 10.2 ? IN1 : IN0;
          } else {
            // Rich polished mahogany leather 3D curvature shading
            const u = (x - 3) / 39;
            const v = (y - topY) / Math.max(1, botY - topY);
            let l = 0.72 - v * 0.56 + (u > 0.45 && u < 0.85 ? 0.14 : -0.04);
            if (x < 9) l -= 0.16;
            if (x > 34) l += 0.10 - (x - 34) * 0.03;

            // Classic penny-loafer saddle strap & coin slot across instep
            const inStrap = x >= 21 && x <= 27 && y >= topY + 1 && y <= 18.5;
            if (inStrap) {
              if (x === 21 || x === 27) col = L0;
              else if (x >= 23 && x <= 25 && y >= 11 && y <= 13 && !(x === 24 && y === 12)) {
                col = L0;
              } else if (x === 24 && y === 12) {
                col = L1;
              } else {
                col = l > 0.55 ? L3 : (l > 0.35 ? L2 : L1);
              }
            } else {
              // Subtle moc-toe apron seam curve
              const seamY = 12.5 + Math.pow((x - 29) / 10, 2) * 3.0;
              if (x >= 26 && x <= 38 && Math.abs(y - seamY) < 0.7 && ((x & 1) === 0)) {
                col = L0;
              } else if (l > 0.76) col = L5;
              else if (l > 0.58) col = L4;
              else if (l > 0.42) col = L3;
              else if (l > 0.28) col = L2;
              else if (l > 0.14) col = L1;
              else col = L0;
            }

            // Glossy curved highlight sweeping smoothly along top vamp/toe contour
            const glossPos = x + y * 0.72;
            const dSheen = Math.abs(glossPos - sheen);
            if (x >= 26 && x <= 40 && y >= topY + 0.6 && y <= topY + 4.4 && !inStrap) {
              if (dSheen < 1.15) col = W1;
              else if (dSheen < 2.2) col = W0;
              else if (dSheen < 3.4 && col !== L0) col = L5;
            }
            // Permanent sleek curved polished highlight along upper toe curve
            if (x >= 30 && x <= 37 && Math.abs(y - (topY + 1.8)) < 0.85 && dSheen > 3.6) {
              col = x < 35 ? L5 : L4;
            }
            // Subtle warm shine dot on penny strap upper edge
            if (inStrap && x >= 22 && x <= 25 && y < topY + 2.2 && dSheen < 3.0) {
              col = L5;
            }
          }
        }

        const sx = ox + x;
        const sy = oy + y;
        if (sx >= 3 && sx < S - 3 && sy >= 3 && sy < S - 3) {
          lay[sy * S + sx] = col;
        }
      }
    }

    // Merge with crisp dark outline
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) buf[i] = K;
      }
    }
  }

  function glint(cx, cy, r) {
    if (r < 1) return;
    buf[cy * S + cx] = W1;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? W0 : W1;
      buf[cy * S + cx - k] = c;
      buf[cy * S + cx + k] = c;
      buf[(cy - k) * S + cx] = c;
      buf[(cy + k) * S + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);

    // Subtle soft glossy sweep staggered between back and front shoe
    const sh1 = 22 + ((f + 16) % PERIOD) / PERIOD * 42;
    const sh2 = 22 + (f / PERIOD) * 42;

    // Back-left loafer
    drawLoafer(6, 13, sh1);
    // Front-right loafer
    drawLoafer(16, 30, sh2);

    // Crisp shine twinkle when specular crosses the toe box
    const g1 = (f + 26) % PERIOD;
    if (g1 < 8) glint(40, 24, [0, 1, 2, 2, 1, 0, 0, 0][g1]);
    const g2 = (f + 10) % PERIOD;
    if (g2 < 9) glint(50, 41, [0, 1, 2, 3, 2, 1, 0, 0, 0][g2]);

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_leather_loafers_16bit;
},
function(){
const cloth_blue_sandals_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#16192c");
  const B0 = c32("#11317a");
  const B1 = c32("#1d4fb0");
  const B2 = c32("#2b6ee6");
  const B3 = c32("#5297ff");
  const B4 = c32("#92c4ff");
  const W0 = c32("#b6c6dc");
  const W1 = c32("#e6eef8");
  const W2 = c32("#ffffff");
  const D0 = c32("#202736");
  const D1 = c32("#364254");
  const D2 = c32("#526378");
  const ACC = c32("#ff9640");
  const DROP0 = c32("#3cc4f5");
  const DROP1 = c32("#9ce8ff");
  const DROP2 = c32("#f2fbff");

  function drawSandal(ox, oy, tilt) {
    tmp.fill(0);
    const ca = Math.cos(-tilt);
    const sa = Math.sin(-tilt);

    // Inverse mapping from screen pixels eliminates all rotation pinholes
    for (let sy = 4; sy <= S - 5; sy++) {
      for (let sx = 4; sx <= S - 5; sx++) {
        const dx = sx - (ox + 22);
        const dy = sy - (oy + 12);
        const x = dx * ca - dy * sa + 22;
        const y = dx * sa + dy * ca + 12;
        if (x < 0 || x > 44 || y < -2 || y > 24) continue;

        let col = 0;
        const soleBot = 21.5 - Math.max(0, (x - 36) * 0.48) - Math.max(0, (3 - x) * 0.4);
        const tread = (Math.floor(x) % 5 === 0) ? -0.7 : 0;
        const midTop = 14.5 + Math.sin((x - 4) * 0.14) * 0.8 - Math.max(0, (x - 37) * 0.3);
        const midBot = 19.6 - Math.max(0, (x - 37) * 0.4);
        const inSole = x >= 2 && x <= 42 && y >= midTop && y <= soleBot + tread;
        const inBed = x >= 3 && x <= 41 && y >= midTop - 2.4 && y < midTop + 0.5;

        const inHeelPost = x >= 4 && x <= 11 && y >= 2 && y <= 14.5;
        const inAnkleStrap = x >= 7 && x <= 21 && y >= 4.5 && y <= 9.2;
        const diagY = 6.5 + (x - 16) * 0.85;
        const inMidStrap = x >= 15 && x <= 26 && Math.abs(y - diagY) <= 2.7 && y <= 15;
        const toeArch = 8.5 + Math.pow((x - 31.5) / 5.5, 2) * 5.2;
        const inToeStrap = x >= 27 && x <= 37 && y >= toeArch - 2.2 && y <= Math.min(14.6, toeArch + 2.6);

        if (inToeStrap || inMidStrap || inAnkleStrap || inHeelPost) {
          if (inAnkleStrap && x >= 13 && x <= 17 && y >= 5 && y <= 8.5) {
            col = (y >= 6 && y <= 7 && x >= 14.5 && x <= 15.6) ? ACC : (y < 6 ? D2 : D0);
          } else if (inHeelPost && x < 5.3 && y >= 1 && y <= 5) {
            col = ACC;
          } else {
            const topRim = (inAnkleStrap && y <= 5.6) || (inToeStrap && y <= toeArch - 1.1) || (inHeelPost && y <= 3.5);
            const lowRim = (inAnkleStrap && y >= 8.2) || (inHeelPost && x >= 9.5) || (inMidStrap && y > diagY + 1.4);
            if (topRim) col = B4;
            else if (lowRim) col = B0;
            else if (y < 9) col = B3;
            else if (y < 12.5) col = B2;
            else col = B1;
          }
          if (inHeelPost && x >= 6.8 && x <= 7.8 && (Math.floor(y) & 1) === 0 && y > 4) col = B4;
        } else if (inBed) {
          col = y < midTop - 1.0 ? D2 : D1;
        } else if (inSole) {
          if (y >= midBot) {
            col = (y > soleBot - 1) ? D0 : D1;
          } else {
            if (y < midTop + 1.4) col = W2;
            else if (y < midTop + 3.0) col = W1;
            else col = W0;
            if (x > 22 && x < 29 && Math.abs(y - (midTop + 2.6)) < 0.7) col = W0;
          }
        } else {
          continue;
        }
        tmp[sy * S + sx] = col;
      }
    }

    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  function droplet(cx, cy, size) {
    if (size <= 0) return;
    const x = Math.round(cx), y = Math.round(cy);
    if (x < 4 || x > S - 5 || y < 4 || y > S - 5) return;
    buf[y * S + x] = DROP2;
    buf[(y + 1) * S + x] = DROP1;
    buf[y * S + x - 1] = DROP0;
    buf[y * S + x + 1] = DROP0;
    buf[(y + 1) * S + x - 1] = DROP0;
    buf[(y + 1) * S + x + 1] = DROP0;
    buf[(y + 2) * S + x] = DROP0;
    if (size > 1) {
      buf[(y - 1) * S + x] = DROP1;
      buf[(y - 2) * S + x] = DROP0;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    const ph = (f / PERIOD) * Math.PI * 2;
    const hop1 = Math.max(0, Math.sin(ph * 2));
    const hop2 = Math.max(0, Math.sin(ph * 2 + Math.PI));

    // Back-left sandal
    drawSandal(6, 13 - Math.round(hop1 * 3.5), -0.08 * hop1);
    // Front-right sandal
    drawSandal(18, 34 - Math.round(hop2 * 3.5), -0.08 * hop2);

    // Glistening water droplets arcing up during hops
    const t1 = f % 24;
    if (t1 >= 2 && t1 <= 15) {
      const p = (t1 - 2) / 13;
      droplet(48 + p * 6, 20 - Math.sin(p * Math.PI) * 7, p < 0.7 ? 2 : 1);
      droplet(15 - p * 4, 16 - Math.sin(p * Math.PI) * 5, 1);
    }
    const t2 = (f + 12) % 24;
    if (t2 >= 2 && t2 <= 15) {
      const p = (t2 - 2) / 13;
      droplet(57 + p * 3, 41 - Math.sin(p * Math.PI) * 7, p < 0.65 ? 2 : 1);
      droplet(24 - p * 5, 36 - Math.sin(p * Math.PI) * 5, 1);
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_blue_sandals_16bit;
},
function(){
const cloth_sun_hat_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#252336");
  const H0 = c32("#9d9db5");
  const H1 = c32("#c2c3d6");
  const H2 = c32("#dedfe8");
  const H3 = c32("#f2f2f7");
  const H4 = c32("#ffffff");
  const U0 = c32("#787996");
  const U1 = c32("#9698b5");
  const R0 = c32("#256ca3");
  const R1 = c32("#4298d6");
  const R2 = c32("#72c2fa");
  const R3 = c32("#b5e3ff");
  const GLINT = c32("#fff7c2");

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    cur[y * S + x] = col;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, colFn) {
    let lo = 999, hi = -999;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.04;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          px(x, y, typeof colFn === "function" ? colFn(x, y) : colFn);
        }
      }
    }
  }

  function commit(fn, edge = K) {
    cur = lay;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(S - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(S - 3, bx1 + 1); x++) {
        const i = y * S + x;
        if (lay[i]) buf[i] = lay[i];
        else if (edge && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      lay.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function renderHat(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.04;
    const bob = Math.sin(ph * 2 - 0.5) * 0.8;
    const cx = 34;
    const brimCy = 39 + bob;

    // Back underside of wide wavy cloth brim
    commit(() => {
      for (let y = 26; y <= 54; y++) {
        for (let x = 5; x <= 63; x++) {
          const dx = x - cx;
          const wave = Math.sin(dx * 0.14 + ph) * 2.1 + dx * tilt;
          const nx = dx / 27.5;
          const ny = (y - (brimCy + wave)) / 10.2;
          const d = nx * nx + ny * ny;
          if (d > 1) continue;
          const rimFactor = Math.sqrt(d);
          // Delicate concentric sewn cloth rings + wave shading
          const stitch = Math.abs(rimFactor - 0.72) < 0.035 || Math.abs(rimFactor - 0.88) < 0.03;
          let col;
          if (ny > 0.38 && d > 0.52) {
            // Soft lavender-gray underside lip where brim dips
            col = rimFactor > 0.88 ? U0 : (nx < 0 ? U1 : U0);
          } else if (d < 0.38 && y < brimCy) {
            col = H1;
          } else {
            // Sunlit wavy cloth surface
            const slope = Math.cos(dx * 0.14 + ph) * 0.25;
            const lv = 0.72 - nx * 0.26 - ny * 0.18 + slope;
            if (stitch) col = H1;
            else if (lv > 0.82) col = H4;
            else if (lv > 0.62) col = H3;
            else if (lv > 0.42) col = H2;
            else if (lv > 0.24) col = H1;
            else col = H0;
          }
          // Subtle inner cast shadow from crown right edge
          if (dx > -4 && dx < 16 && ny > -0.2 && ny < 0.45 && d < 0.45) {
            col = H1;
          }
          px(x, y, col);
        }
      }
    });

    // Rounded woven white crown dome with subtle shading & separation against brim
    commit(() => {
      for (let y = 14; y <= 39; y++) {
        const t = (y - 14) / 25;
        for (let x = 18; x <= 50; x++) {
          const dx = x - cx;
          const crownR = t < 0.42 ? 13.5 * Math.sin(t / 0.42 * (Math.PI / 2)) : 13.5 + (t - 0.42) * 2.1;
          if (Math.abs(dx) > crownR) continue;
          const curveBot = 36 + bob + Math.sqrt(Math.max(0, 1 - (dx / 15) ** 2)) * 3.8;
          if (y > curveBot) continue;

          const u = dx / Math.max(1, crownR);
          const lv = 0.80 - u * 0.46 - t * 0.24;
          if (y >= curveBot - 6.2) {
            const rl = 0.76 - u * 0.46;
            const ryTop = y < curveBot - 4.7;
            const ryBot = y > curveBot - 1.5;
            if (ryTop) px(x, y, u < 0.15 ? R3 : R2);
            else if (ryBot) px(x, y, u < -0.1 ? R1 : R0);
            else px(x, y, rl > 0.72 ? R3 : (rl > 0.48 ? R2 : (rl > 0.24 ? R1 : R0)));
          } else {
            const weave = ((y & 2) === 0 && ((x + y) & 3) === 0) ? -0.12 : 0;
            const v = lv + weave;
            if (v > 0.78) px(x, y, H4);
            else if (v > 0.56) px(x, y, H3);
            else if (v > 0.34) px(x, y, H2);
            else if (v > 0.16) px(x, y, H1);
            else px(x, y, H0);
          }
        }
      }
    });

    // Fluttering sky-blue ribbon bow & forked tails draping right side of brim
    const tailW1 = Math.sin(ph - 0.4) * 2.8;
    const tailW2 = Math.sin(ph - 1.0) * 3.4;

    // Ribbon tails
    commit(() => {
      poly([
        [45, 36 + bob], [48, 36 + bob],
        [52 + tailW1, 47 + bob * 0.6], [49 + tailW1, 48 + bob * 0.6], [47 + tailW1 * 0.8, 45 + bob * 0.6]
      ], (x, y) => (x < 48 + tailW1 * 0.4 ? R2 : R1));
    });
    commit(() => {
      poly([
        [46, 36 + bob], [49, 36 + bob],
        [56 + tailW2, 44 + bob * 0.7], [54 + tailW2, 46 + bob * 0.7], [51 + tailW2 * 0.8, 43 + bob * 0.7]
      ], (x, y) => (y < 40 ? R3 : (y < 43 ? R2 : R0)));
    });

    // Rounded sculpted bow loops
    commit(() => {
      poly([[42, 33 + bob], [39, 30 + bob], [35, 31 + bob], [35, 35 + bob], [39, 37 + bob], [42, 35 + bob]], (x, y) => (y < 33 + bob ? R3 : (y > 35 + bob ? R1 : R2)));
      poly([[45, 33 + bob], [48, 30 + bob], [53, 31 + bob], [53, 35 + bob], [48, 37 + bob], [45, 35 + bob]], (x, y) => (y < 33 + bob ? R2 : (y > 35 + bob ? R0 : R1)));
      for (let y = 32; y <= 36; y++) {
        for (let x = 42; x <= 46; x++) {
          px(x, Math.round(y + bob), y === 32 ? R3 : (y === 36 ? R0 : R2));
        }
      }
    });

    // Crisp sunlight sparkle on white crown top
    const sp = (f + 8) % PERIOD;
    if (sp < 10) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][sp];
      if (r > 0) {
        const sx = 23, sy = 19;
        buf[sy * S + sx] = GLINT;
        for (let i = 1; i <= r; i++) {
          buf[sy * S + sx - i] = H4;
          buf[sy * S + sx + i] = H4;
          buf[(sy - i) * S + sx] = H4;
          buf[(sy + i) * S + sx] = H4;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderHat(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_sun_hat_16bit;
},
function(){
const cloth_apron_green_16bit = (() => {
  const S = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = c32("#18241d");
  const G0 = c32("#185234");
  const G1 = c32("#257849");
  const G2 = c32("#369e5d");
  const G3 = c32("#56bd75");
  const G4 = c32("#87de98");
  const G5 = c32("#bef5c4");
  const W0 = c32("#bec9c4");
  const W1 = c32("#e6efea");
  const W2 = c32("#ffffff");
  const ST = c32("#cfe8d4");
  const RIV = c32("#d9a94f");
  const RAMP = [G0, G1, G2, G3, G4, G5];

  function px(x, y, col) {
    x |= 0;
    y |= 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !col) return;
    cur[y * S + x] = col;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, colFn) {
    let lo = 999, hi = -999;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.04;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          px(x, y, typeof colFn === "function" ? colFn(x, y) : colFn);
        }
      }
    }
  }

  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n);
      const y = Math.round(ay + (by - ay) * i / n);
      px(x, y, col);
      if (w > 1) { px(x + 1, y, col); px(x, y + 1, col); }
    }
  }

  function commit(fn, edge = K) {
    cur = tmp;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(S - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(S - 3, bx1 + 1); x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function tone(v) {
    const i = Math.floor(v * RAMP.length);
    return RAMP[i < 0 ? 0 : i >= RAMP.length ? RAMP.length - 1 : i];
  }

  function renderApron(f) {
    const ph = (f / PERIOD) * Math.PI * 2;
    const sw = Math.sin(ph) * 2.0;
    const tieL = Math.sin(ph - 0.6) * 2.9;
    const tieR = Math.sin(ph - 1.1) * 3.1;
    const neckSw = Math.sin(ph + 0.5) * 0.7;

    // Smooth white neck loop strap
    commit(() => {
      for (let y = 5; y <= 18; y++) {
        for (let x = 23; x <= 45; x++) {
          const dx = (x - (34 + neckSw * 0.4)) / 8.8;
          const dy = (y - 17) / 10.6;
          const d = Math.hypot(dx, dy);
          if (d < 0.76 || d > 1.10) continue;
          px(x, y, d < 0.90 ? (x < 36 ? W2 : W1) : (y < 11 ? W1 : W0));
        }
      }
    });

    // Long flowing white waist tie tails extending out behind apron waist
    commit(() => {
      const ptsL = [
        [19, 30], [11 + tieL * 0.5, 34], [8 + tieL, 42], [11 + tieL, 44], [14 + tieL * 0.6, 36], [20, 32]
      ];
      poly(ptsL, (x, y) => (y < 36 ? W2 : (y < 41 ? W1 : W0)));
    });
    commit(() => {
      const ptsR = [
        [49, 30], [57 + tieR * 0.5, 34], [60 + tieR, 42], [57 + tieR, 44], [54 + tieR * 0.6, 36], [48, 32]
      ];
      poly(ptsR, (x, y) => (y < 36 ? W2 : (y < 41 ? W1 : W0)));
    });

    // Main fresh green apron body (bib + flared lower skirt)
    commit(() => {
      for (let y = 16; y <= 60; y++) {
        let halfW, shift = 0;
        if (y < 29) {
          // Curved bib widening softly down to waist
          const t = (y - 16) / 13;
          halfW = 9.0 + Math.pow(t, 2.2) * 7.5;
        } else {
          // Lower skirt flaring out smoothly
          const t = (y - 29) / 29;
          halfW = 16.5 + t * 5.2;
          shift = sw * t * t;
        }
        const xL = Math.round(34 - halfW + shift);
        const xR = Math.round(34 + halfW + shift);

        for (let x = xL; x <= xR; x++) {
          const u = (x - xL) / (xR - xL || 1);
          const wave = Math.sin(ph + (x - 34) * 0.2) * 1.4;
          const localBot = 58 + wave;
          if (y > localBot) continue;

          let l = 0.78 - u * 0.44 - ((y - 16) / 42) * 0.14;
          // Graceful fabric drape folds radiating downward from waist
          if (y >= 30) {
            const ft = (y - 30) / 28;
            l += Math.sin((u - 0.5) * 11 + ph * 0.7) * ft * 0.16;
          }
          // Upper bib seam trim highlight
          if (y === 16 || y === 17) l += 0.18;
          // Bottom hem trim shadow + stitch
          if (y === localBot - 2 && (x & 1) === 0) {
            px(x, y, ST);
            continue;
          }
          if (y >= localBot - 1) l -= 0.16;

          px(x, y, tone(l));
        }
      }

      // Tiny brass rivets at upper bib strap attachment points
      px(26, 18, RIV); px(27, 18, W2);
      px(41, 18, RIV); px(42, 18, G1);

      // Cute top-stitched large divided front pocket
      const pShift = Math.round(sw * 0.35);
      for (let y = 36; y <= 49; y++) {
        const rounding = y >= 47 ? y - 46 : 0;
        const pxL = 22 + pShift + rounding;
        const pxR = 46 + pShift - rounding;
        for (let x = pxL; x <= pxR; x++) {
          if (y === 36) {
            px(x, y, G4);
          } else if (y === 37 && (x & 1) === 0) {
            px(x, y, ST);
          } else if (y === 49 || x === pxL || x === pxR) {
            px(x, y, G0);
          } else if (x === 34 + pShift) {
            // Center pocket divider seam
            px(x, y, (y & 1) === 0 ? ST : G0);
          } else {
            const u = (x - pxL) / (pxR - pxL || 1);
            px(x, y, tone(0.76 - u * 0.38 - (y - 36) / 28 * 0.12));
          }
        }
      }
      // Cast shadow right below pocket
      seg(24 + pShift, 50, 44 + pShift, 50, G0);
    });

    // Crisp white waist sash band across middle with cute side bow knot
    commit(() => {
      for (let y = 29; y <= 32; y++) {
        for (let x = 17; x <= 51; x++) {
          if (y === 29) px(x, y, W2);
          else if (y === 32) px(x, y, W0);
          else px(x, y, x < 36 ? W2 : W1);
        }
      }
    });

    // Cute side bow loops on waist (viewer left & right anchor ties)
    const bowY = 30;
    px(17, bowY, W2); px(16, bowY - 1, W2); px(16, bowY + 1, W1);
    px(51, bowY, W1); px(52, bowY - 1, W1); px(52, bowY + 1, W0);

    // Subtle tiny stitched leaf emblem on upper bib center
    const lx = 34, ly = 23;
    px(lx, ly - 1, G5);
    px(lx - 1, ly, G4); px(lx, ly, G4); px(lx + 1, ly, G3);
    px(lx, ly + 1, G0); px(lx, ly + 2, G0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    renderApron(f);
    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_apron_green_16bit;
}
]);
