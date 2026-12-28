window.pixelBatch("6661-mono",[
function(){
const herbal_mortar_pestle_mono = (() => {
  // 薬草をすり潰す白い乳鉢　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = base;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      const d2 = dy * dy;
      if (d2 > 1) continue;
      const span = rx * Math.sqrt(1 - d2);
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        dot(x, y, c);
      }
    }
  }
  function strokeLine(x0, y0, x1, y1, c, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.6) dot(px, py, c);
      else fillEllipse(px, py, r, r, c);
    }
  }
  function fillPoly(pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          dot(x, y, c);
        }
      }
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  function porcelainShade(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx;
    const v = (y - cy) / ry;
    let ink = 0;
    // Left sunlit porcelain stays crisp paper white; right curve takes cool engraving shade
    if (u > 0.05) ink += (u - 0.05) * 0.48;
    if (v > 0.25) ink += (v - 0.25) * 0.56;
    if (u > 0.58 && v > 0.05) ink += 0.14;
    if (u < -0.78 && v > 0.1) ink += 0.16;
    // Soft bright bounced rim along far right edge
    if (u > 0.84 && u < 0.96 && v > -0.35 && v < 0.55) ink -= 0.24;
    // Engraved horizontal shading lines in deepest lower belly shadow
    if (v > 0.68 && u > -0.2 && ((y % 4) === 0)) ink += 0.22;
    return dither(x, y) < clamp(ink, 0, 0.82) ? K : W;
  }

  function drawHerbCluster(dest, cx, cy, shiftX, shiftY, back) {
    const leafDefs = back
      ? [
          [-26, -4, -0.55, 19, 10, 0.62],
          [-10, -10, -0.2, 18, 10, 0.54],
          [11, -11, 0.3, 19, 9, 0.58],
          [26, -3, 0.68, 18, 9, 0.66],
          [2, -6, 0.05, 16, 10, 0.5]
        ]
      : [
          [-24, 2, -0.45, 18, 9, 0.52],
          [-8, -2, -0.18, 17, 9, 0.42],
          [9, -1, 0.22, 17, 9, 0.46],
          [25, 3, 0.52, 16, 8, 0.56],
          [-15, 7, -0.82, 13, 7, 0.64],
          [18, 8, 0.78, 13, 7, 0.6]
        ];
    for (let idx = 0; idx < leafDefs.length; idx++) {
      const [ox, oy, ang, len, wid, tone] = leafDefs[idx];
      const lx = cx + ox + shiftX * (back ? 0.5 : 1);
      const ly = cy + oy + shiftY * (back ? 0.4 : 0.8);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      layer(dest, () => {
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const p = (i / 14) * Math.PI * 2;
          const u = Math.cos(p) * len;
          const v = Math.sin(p) * wid * (0.68 + 0.32 * Math.sin(p));
          pts.push([lx + u * ca - v * sa, ly + u * sa + v * ca]);
        }
        fillPoly(pts, (x, y) => {
          const rx = (x - lx) * ca + (y - ly) * sa;
          const ry = -(x - lx) * sa + (y - ly) * ca;
          // Leaf veins in bright paper white and crisp ink midrib
          const mid = Math.abs(ry + rx * rx * 0.008);
          if (mid < 1.1 && rx > -len * 0.65 && rx < len * 0.72) return W;
          const diag = Math.abs(((rx + Math.abs(ry) * 1.4) % 7) - 3.5);
          if (diag < 0.75 && Math.abs(ry) > 2.2) return K;
          let d = tone + (ry > 0 ? 0.14 : -0.14) + (rx / len) * 0.1;
          if (ry < -wid * 0.55 && idx % 2 === 0) d -= 0.25;
          return dither(x, y) < clamp(d, 0.16, 0.86) ? K : W;
        });
      }, 2);
    }
  }

  function drawPestle(dest, tipX, tipY, topX, topY) {
    layer(dest, () => {
      const dx = topX - tipX, dy = topY - tipY;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len, ny = dx / len;
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = tipX + dx * t;
        const py = tipY + dy * t;
        const rad = 11.5 - 2.8 * Math.sin(t * Math.PI) + 0.8 * t;
        fillEllipse(px, py, rad, rad, (x, y) => {
          const side = ((x - px) * nx + (y - py) * ny) / rad;
          // Side < 0 is upper-left sunlit face; side > 0 is lower-right shaded porcelain
          let ink = 0;
          if (side > 0.1) ink = 0.08 + (side - 0.1) * 0.68;
          if (t < 0.22) ink += (0.22 - t) * 1.1; // herb-stained grinding tip
          if (side > 0.72 && side < 0.92 && t > 0.2) ink -= 0.28; // crisp reflected edge
          if (side > 0.35 && ((Math.round(x - y) % 5) === 0)) ink += 0.16;
          return dither(x, y) < clamp(ink, 0, 0.85) ? K : W;
        });
      }
      // Crisp specular oval highlight near rounded upper end
      fillEllipse(topX - 3, topY - 2, 3.2, 5.2, W);
    }, 3);
  }

  function drawBowlFront(dest) {
    // 1. Wide porcelain pedestal foot
    layer(dest, () => {
      const footPts = [
        [49, 117], [107, 117], [111, 134], [104, 138],
        [78, 141], [52, 138], [45, 134]
      ];
      fillPoly(footPts, (x, y) => {
        const u = (x - 78) / 33;
        const v = (y - 117) / 24;
        let ink = 0.08 + (u > 0 ? u * 0.62 : 0) + (v < 0.28 ? 0.36 : 0);
        if (v > 0.74 && v < 0.88) ink += 0.28;
        if (u > -0.7 && u < -0.2 && v > 0.3) ink = 0;
        if (u > 0.2 && ((y % 3) === 0)) ink += 0.16;
        return dither(x, y) < clamp(ink, 0, 0.86) ? K : W;
      });
    }, 3);

    // 2. Main rounded porcelain mortar belly
    layer(dest, () => {
      const pts = [];
      for (let i = 0; i <= 22; i++) {
        const a = (i / 22) * Math.PI;
        const rx = 50.5 + 3.5 * Math.sin(a * 0.5) * 0;
        const x = 78 + Math.cos(a) * rx;
        const y = 78 + Math.sin(a) * 44;
        pts.push([x, y]);
      }
      fillPoly(pts, (x, y) => {
        let col = porcelainShade(x, y, 78, 78, 51, 44);
        // Subtle crushed-herb speckle flecks near belly midband
        const v = (y - 78) / 44;
        if (v > 0.22 && v < 0.48 && noise(x >> 1, y >> 1) > 0.945 && x > 42 && x < 108) {
          col = K;
        }
        return col;
      });
      // Crisp engraved contour arc under rim
      for (let i = -42; i <= 42; i++) {
        const ry = 83 + Math.round((1 - (i / 52) * (i / 52)) * 5);
        if (dither(78 + i, ry) < (i > 0 ? 0.88 : 0.45)) dot(78 + i, ry, K);
        if (i > -28 && i < 34 && dither(78 + i, ry + 2) < 0.38) dot(78 + i, ry + 2, K);
      }
      // Subtle lower highlight curve band
      for (let i = -38; i <= -12; i++) {
        const py = 92 + Math.round((i + 38) * 0.62);
        dot(78 + i, py, W);
        dot(78 + i + 1, py, W);
        dot(78 + i, py + 1, W);
      }
      // Decorative green-ink mortar band dots (subtle engraved stipple row)
      for (let i = -24; i <= 24; i += 8) {
        fillEllipse(78 + i, 108 - Math.abs(i) * 0.06, 1.3, 1.3, K);
      }
    }, 3);

    // 3. Thick rolled upper rim + left pouring spout lip
    layer(dest, () => {
      // Spout protruding neatly on the left
      fillPoly([[20, 68], [32, 65], [34, 79], [23, 76]], (x, y) => {
        return dither(x, y) < (y > 72 ? 0.55 : 0.05) ? K : W;
      });
      // Rolled porcelain front lip curve
      const lip = [];
      for (let i = -22; i <= 22; i++) {
        const u = i / 22;
        lip.push([78 + u * 54, 70 + (1 - u * u) * 7.5]);
      }
      for (let i = 22; i >= -22; i--) {
        const u = i / 22;
        lip.push([78 + u * 53, 79 + (1 - u * u) * 8.5]);
      }
      fillPoly(lip, (x, y) => {
        const u = (x - 78) / 54;
        const rimMid = 74 + (1 - u * u) * 8;
        let ink = y > rimMid + 1.5 ? 0.34 : 0.0;
        if (u > 0.25) ink += (u - 0.25) * 0.44;
        if (y < rimMid - 1.2) ink = 0.0;
        return dither(x, y) < clamp(ink, 0, 0.72) ? K : W;
      });
      // Dark thin rim cavity crease on left lip edge
      strokeLine(26, 70, 38, 72, K, 0.6);
    }, 2);
  }

  // Bake static inner-back rim shadow and shadow floor plate? Wait: herbs & pestle overlap the back rim,
  // so bake ONLY the static back lip + back herbs inside base layer! Wait: let's bake back rim into base.
  const backStatic = new Uint32Array(S * S);
  const frontStatic = new Uint32Array(S * S);

  // Subtle cast shadow oval beneath mortar foot
  layer(backStatic, () => {
    fillEllipse(79, 141, 39, 5, (x, y) => {
      const r = Math.hypot((x - 79) / 39, (y - 141) / 5);
      return dither(x, y) < (1 - r) * 0.55 ? K : 0;
    });
  }, 0);

  // Back wall of mortar interior opening
  layer(backStatic, () => {
    fillEllipse(78, 69, 50, 12, (x, y) => {
      const u = (x - 78) / 50;
      return dither(x, y) < 0.72 + (u < 0 ? -0.15 : 0.12) ? K : W;
    });
  }, 2);

  // Front porcelain bowl baked once for blazing frame speed!
  drawBowlFront(frontStatic);

  function drawSparkle(dest, cx, cy, r) {
    if (r < 2) return;
    layer(dest, () => {
      for (let i = -r; i <= r; i++) {
        dot(cx + i, cy, W);
        dot(cx, cy + i, W);
      }
      if (r >= 4) {
        dot(cx - 1, cy - 1, W);
        dot(cx + 1, cy - 1, W);
        dot(cx - 1, cy + 1, W);
        dot(cx + 1, cy + 1, W);
      }
    }, 1);
  }

  function drawPuff(dest, cx, cy, r) {
    if (r < 1.5) return;
    layer(dest, () => {
      fillEllipse(cx, cy, r, r, W);
    }, 1);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ang = (t / 48) * Math.PI * 2;
    const orbitX = Math.cos(ang) * 9.5;
    const orbitY = Math.sin(ang) * 3.8;

    out.set(backStatic);
    target = out;

    // Back herbs rustle opposite pestle
    drawHerbCluster(out, 76, 67, -orbitX * 0.25, orbitY * 0.2, true);

    // Moving white porcelain pestle grinding inside herbs
    const tipX = 76 + orbitX;
    const tipY = 67 + orbitY;
    const topX = 110 + orbitX * 0.42;
    const topY = 27 + orbitY * 0.35;
    drawPestle(out, tipX, tipY, topX, topY);

    // Front herbs tuck in front of pestle tip
    drawHerbCluster(out, 75, 70, orbitX * 0.16, -orbitY * 0.14, false);

    // Blit baked porcelain mortar front cleanly on top
    for (let i = 0; i < frontStatic.length; i++) {
      if (frontStatic[i]) out[i] = frontStatic[i];
    }

    // Crisp aroma sparkles & rising fresh herbal motes
    const sp1 = pulse(t, 4, 12, 20, 30);
    const sp2 = pulse(t, 20, 28, 36, 46);
    const sp3 = pulse((t + 16) % 48, 2, 10, 18, 28);
    drawSparkle(out, 50 + Math.sin(ang) * 3, 41 - sp1 * 6, Math.round(sp1 * 6));
    drawSparkle(out, 66 - Math.cos(ang) * 3, 35 - sp2 * 5, Math.round(sp2 * 5));
    drawSparkle(out, 41, 50 - sp3 * 5, Math.round(sp3 * 5));

    // Tiny floating herbal scent orbs drifting upward
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      if (p < 0.85) {
        const mx = 46 + k * 16 + Math.sin(p * Math.PI * 2 + k) * 5;
        const my = 56 - p * 26;
        const mr = p < 0.25 ? p * 11 : (0.85 - p) * 4.2;
        drawPuff(out, mx, my, mr);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herbal_mortar_pestle_mono;
},
function(){
const vintage_desk_fan_mint_mono = (() => {
  // 首を振るレトロなミント扇風機　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const standStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = standStatic;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const sp = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(x, y, c);
    }
  }
  function strokeLine(x0, y0, x1, y1, c, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.6) dot(px, py, c);
      else fillEllipse(px, py, r, r, c);
    }
  }
  function strokeEllipse(cx, cy, rx, ry, c, r) {
    const steps = Math.max(24, Math.ceil(Math.max(rx, ry) * 7));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      if (r <= 0.6) dot(px, py, c);
      else fillEllipse(px, py, r, r, c);
    }
  }
  function fillPoly(pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, c);
      }
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  // Bake pedestal base, neck column, cast shadow, and retro cord stub
  layer(standStatic, () => {
    fillEllipse(78, 141, 41, 5, (x, y) => {
      const r = Math.hypot((x - 78) / 41, (y - 141) / 5);
      return dither(x, y) < (1 - r) * 0.5 ? K : 0;
    });
  }, 0);

  // Curved stout neck connecting base to oscillating motor pivot
  layer(standStatic, () => {
    fillPoly([[69, 98], [87, 98], [90, 121], [66, 121]], (x, y) => {
      const u = (x - 78) / 11;
      let ink = 0.25 + (u > 0 ? u * 0.5 : (u < -0.55 ? 0.28 : -0.18));
      if (u > -0.4 && u < -0.05) ink = 0.0;
      if (y < 109) ink += 0.14;
      return dither(x, y) < clamp(ink, 0, 0.88) ? K : W;
    });
    // Neck collar ring
    fillEllipse(78, 117, 14, 4, (x, y) => dither(x, y) < (x > 80 ? 0.72 : 0.36) ? K : W);
  }, 2);

  // Retro domed enamel pedestal base
  layer(standStatic, () => {
    const basePts = [
      [40, 136], [42, 126], [52, 117], [65, 113],
      [91, 113], [104, 117], [114, 126], [116, 136],
      [108, 141], [48, 141]
    ];
    fillPoly(basePts, (x, y) => {
      const u = (x - 78) / 38;
      const v = (y - 113) / 28;
      // Mint enamel classic woodcut gradient with crisp bright highlight band
      let ink = 0.24 + v * 0.34 + (u > 0 ? u * 0.34 : 0);
      if (v > 0.14 && v < 0.32 && u > -0.68 && u < 0.18) ink = 0.0; // enamel gleam
      if (v > 0.74) ink = 0.78 - (u < -0.25 ? 0.16 : 0); // dark plinth skirt
      if (v > 0.5 && v < 0.68 && ((y % 3) === 0) && u > 0.1) ink += 0.2;
      return dither(x, y) < clamp(ink, 0, 0.9) ? K : W;
    });
    // Lower bezel line separating dome and skirt
    strokeLine(42, 133, 114, 133, W, 0.6);
    strokeLine(43, 135, 113, 135, K, 0.7);
    // Retro speed buttons on front face (3 crisp knobs)
    for (let i = -1; i <= 1; i++) {
      const bx = 78 + i * 11;
      const by = 128;
      fillEllipse(bx, by, 3.6, 2.7, K);
      fillEllipse(bx - 0.5, by - 0.5, 2.2, 1.5, i === 0 ? W : (dither(bx, by) < 0.25 ? K : W));
    }
    // Tiny brand plate dot
    fillEllipse(78, 120, 6, 1.8, K);
    strokeLine(74, 120, 82, 120, W, 0.4);
  }, 3);

  // Subtle curved fan cord tail peeking from right edge of base
  layer(standStatic, () => {
    strokeLine(115, 135, 122, 139, K, 1.2);
  }, 0);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const osc = Math.sin((t / 48) * Math.PI * 2);
    const spin = (t / 48) * Math.PI * 6; // 3 full rotations per 48 frames
    const shiftX = osc * 6.5;
    const squash = 1 - Math.abs(osc) * 0.14;

    out.set(standStatic);
    target = out;

    const cx = 78 + shiftX;
    const cy = 62;
    const rx = 44 * squash;
    const ry = 44;

    // Slight rear motor housing peeking opposite the pan direction
    layer(out, () => {
      fillEllipse(cx - osc * 11, cy + 2, 16, 14, (x, y) => {
        const u = (x - (cx - osc * 11)) / 16;
        const v = (y - (cy + 2)) / 14;
        return dither(x, y) < clamp(0.45 + v * 0.35 + u * 0.2, 0.2, 0.88) ? K : W;
      });
    }, 2);

    // Outer chrome/dark round fan cage body backing (clean airy paper white interior)
    layer(out, () => {
      fillEllipse(cx, cy, rx + 3, ry + 3, (x, y) => {
        const u = (x - cx) / (rx + 3);
        const v = (y - cy) / (ry + 3);
        const r = Math.hypot(u, v);
        if (r > 0.91) return dither(x, y) < (u + v > 0 ? 0.55 : 0.12) ? K : W;
        // Subtle inner rim recess shade
        if (r > 0.84) return dither(x, y) < (u + v < 0 ? 0.48 : 0.15) ? K : W;
        return W;
      });
    }, 3);

    // 4 curved mint fan blades spinning smoothly behind the wire guard
    layer(out, () => {
      for (let b = 0; b < 4; b++) {
        const a = spin + b * (Math.PI / 2);
        const ca = Math.cos(a), sa = Math.sin(a);
        const pts = [];
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const p = (i / steps) * Math.PI * 2;
          const rLong = 20.5 + 16.5 * Math.cos(p);
          const rWide = 14.5 * Math.sin(p) * (0.7 + 0.3 * Math.cos(p));
          const lx = rLong * ca - rWide * sa;
          const ly = rLong * sa + rWide * ca;
          pts.push([cx + lx * squash, cy + ly]);
        }
        fillPoly(pts, (x, y) => {
          const dx = (x - cx) / squash;
          const dy = y - cy;
          const along = dx * ca + dy * sa;
          const across = -dx * sa + dy * ca;
          // Crisp engraving separation: bright white leading edge + stippled mint midtone blade
          let ink = 0.24 + (across > 0 ? 0.18 : -0.1) + (along / 38) * 0.1;
          if (across < -5.5 && along > 10 && along < 32) ink = 0.0; // crisp specular blade curve
          if (along < 12) ink += 0.18;
          // Fine radial engraved grain lines across blade
          if (Math.abs((Math.round(across) % 5)) === 0 && across > 0) ink += 0.16;
          return dither(x, y) < clamp(ink, 0, 0.72) ? K : W;
        });
      }
      // Subtle motion swoosh dashes near blade tips
      for (let b = 0; b < 4; b++) {
        const a = spin + b * (Math.PI / 2) - 0.36;
        const x0 = cx + Math.cos(a) * 33 * squash;
        const y0 = cy + Math.sin(a) * 33;
        const x1 = cx + Math.cos(a - 0.24) * 33 * squash;
        const y1 = cy + Math.sin(a - 0.24) * 33;
        strokeLine(x0, y0, x1, y1, K, 0.6);
      }
    }, 1);

    // Fine radial wire guard spokes & concentric rings drawn cleanly over spinning blades
    target = out;
    for (let s = 0; s < 12; s++) {
      const a = (s / 12) * Math.PI * 2;
      const gx = cx + Math.cos(a) * (rx - 2);
      const gy = cy + Math.sin(a) * (ry - 2);
      strokeLine(cx + Math.cos(a) * 11 * squash, cy + Math.sin(a) * 11, gx, gy, K, 0.55);
      // Tiny highlight glint parallel to top spokes
      if (Math.sin(a) < -0.2 && Math.cos(a) < 0.3) {
        strokeLine(cx + Math.cos(a) * 13 * squash - 1, cy + Math.sin(a) * 13 - 1, gx - 1, gy - 1, W, 0.45);
      }
    }
    strokeEllipse(cx, cy, rx * 0.76, ry * 0.76, K, 0.65);
    strokeEllipse(cx, cy, rx * 0.52, ry * 0.52, K, 0.55);
    // Crisp bright outer ring highlight band
    strokeEllipse(cx, cy, rx + 0.5, ry + 0.5, W, 0.7);
    strokeEllipse(cx, cy, rx + 3, ry + 3, K, 1.3);
    strokeEllipse(cx, cy, rx - 3.5, ry - 3.5, K, 0.9);

    // Center hub badge dome (crisp mint emblem!)
    layer(out, () => {
      fillEllipse(cx, cy, 11.5 * squash, 11.5, (x, y) => {
        const u = (x - cx) / (11.5 * squash);
        const v = (y - cy) / 11.5;
        let ink = 0.14 + (u + v > 0 ? (u + v) * 0.36 : 0);
        if (Math.hypot(u + 0.35, v + 0.35) < 0.45) ink = 0.0;
        if (Math.hypot(u, v) > 0.78) ink = 0.72;
        return dither(x, y) < clamp(ink, 0, 0.85) ? K : W;
      });
      fillEllipse(cx, cy, 3 * squash, 3, W);
    }, 2);

    // Subtle curved breeze wisps near fan rim
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48;
      if (p < 0.56) {
        const dir = k === 0 ? 1 : -1;
        const aBase = (k === 0 ? -0.25 : Math.PI - 0.15) + p * 0.25;
        const rArc = rx + 8 + p * 6;
        for (let i = 0; i < 9; i++) {
          const a = aBase + dir * i * 0.045;
          const bx = cx + Math.cos(a) * rArc;
          const by = cy + Math.sin(a) * rArc;
          if (bx > 8 && bx < S - 8 && by > 10 && by < S - 10) {
            dot(bx, by, K);
            if (i > 1 && i < 7) dot(bx, by - 1, K);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_desk_fan_mint_mono;
},
function(){
const colorful_paper_windmill_mono = (() => {
  // 風を受けて回る四枚羽根風車　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const stickStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = stickStatic;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const sp = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(x, y, c);
    }
  }
  function strokeLine(x0, y0, x1, y1, c, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.6) dot(px, py, c);
      else fillEllipse(px, py, r, r, c);
    }
  }
  function fillPoly(pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, c);
      }
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  // Slight tilt matching reference preview (stick leans down-right)
  const cx = 75;
  const cy = 65;

  // Bake bamboo stick with subtle wood grain and cylindrical shading
  layer(stickStatic, () => {
    fillPoly([[cx - 2, cy + 8], [cx + 8, cy + 6], [95, 132], [85, 133]], (x, y) => {
      const u = (x - (cx + 3 + (y - (cy + 7)) * 0.18)) / 5;
      let ink = 0.18 + (u > 0 ? u * 0.56 : 0);
      if (u > -0.6 && u < -0.15) ink = 0.0;
      if (y > 127) ink += 0.3;
      if (((y - cy) % 18) === 0 && y > 86) ink = 0.85; // bamboo node ring
      return dither(x, y) < clamp(ink, 0, 0.88) ? K : W;
    });
    fillEllipse(90, 132.5, 4.8, 2.2, K);
  }, 3);

  // Distinct woodcut texture pattern per pinwheel color (Yellow, Red, Blue, Green)
  function bladePattern(kind, localX, localY, x, y, curled) {
    const shade = curled ? 0.16 : 0.0;
    const u = clamp(localX / 44, -1, 1);
    const v = clamp(localY / 44, -1, 1);
    if (kind === 0) {
      // Yellow blade: crisp bright sunlit paper with delicate edge stipple
      const ink = (curled ? 0.28 : 0.04) + Math.max(0, v) * 0.12 + (u > 0.72 ? 0.1 : 0);
      return dither(x, y) < ink ? K : W;
    } else if (kind === 1) {
      // Red blade: rich bold woodcut cross-hatch with clean curled highlight edge
      let ink = 0.56 + shade + v * 0.1;
      const h1 = ((x + y) % 5) === 0;
      const h2 = ((x - y + 400) % 7) === 0;
      if (curled) return (h1 || h2 || dither(x, y) < 0.72) ? K : W;
      if (u > 0.25 && v < -0.05 && ((x + y) % 5) !== 0) ink -= 0.24;
      return (dither(x, y) < ink || (h1 && h2)) ? K : W;
    } else if (kind === 2) {
      // Blue blade: diagonal fine copperplate line hatching
      const line = ((Math.round(localX - localY) % 4) + 4) % 4;
      if (curled) return line < 2 || dither(x, y) < 0.52 ? K : W;
      return line === 0 || (dither(x, y) < 0.34 + shade) ? K : W;
    } else {
      // Green blade: classic balanced Bayer stipple with light crease sheen
      const dotPat = ((x & 3) === 0 && (y & 3) === 0);
      let ink = 0.36 + shade + (curled ? 0.18 : 0);
      if (!curled && v < -0.1 && u < 0.35) ink -= 0.16;
      return (dither(x, y) < ink || dotPat) ? K : W;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const rot = -0.35 + (t / 48) * Math.PI * 2;

    out.set(stickStatic);
    target = out;

    // 4 back flat triangular wings (behind curled tips)
    for (let k = 0; k < 4; k++) {
      const a = rot + k * (Math.PI / 2);
      const ca = Math.cos(a), sa = Math.sin(a);
      const tr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
      // Outer sharp corner triangle
      const outer = [tr(0, 0), tr(41, -2), tr(36, 36)];
      layer(out, () => {
        fillPoly(outer, (x, y) => {
          const dx = x - cx, dy = y - cy;
          const lx = dx * ca + dy * sa;
          const ly = -dx * sa + dy * ca;
          // Dark shadow cast where curled petal folds over outer wing
          const crease = ly - lx * 0.48;
          return bladePattern((k + 1) & 3, lx, ly, x, y, crease < 4 && lx < 28);
        });
      }, 2);
    }

    // 4 curled front origami petals reaching back to the center pin
    for (let k = 0; k < 4; k++) {
      const a = rot + k * (Math.PI / 2);
      const ca = Math.cos(a), sa = Math.sin(a);
      const tr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
      const curl = [tr(0, 0), tr(18, -25), tr(39, -21), tr(41, -2), tr(16, 9)];
      layer(out, () => {
        fillPoly(curl, (x, y) => {
          const dx = x - cx, dy = y - cy;
          const lx = dx * ca + dy * sa;
          const ly = -dx * sa + dy * ca;
          // Bright crisp fold-ridge highlight curving across center of petal
          const ridge = Math.abs(ly + lx * 0.55 - 2);
          if (ridge < 1.9 && lx > 9 && lx < 34) return W;
          return bladePattern(k, lx, ly, x, y, lx < 12);
        });
        // Crisp ink fold edge dividing outer triangle from curled flap
        strokeLine(...tr(0, 0), ...tr(41, -2), K, 0.7);
      }, 2);
    }

    // Center glossy domed pin button
    layer(out, () => {
      fillEllipse(cx, cy, 8.0, 8.0, (x, y) => {
        const u = (x - cx) / 8.0, v = (y - cy) / 8.0;
        let ink = 0.48 + (u + v > 0 ? (u + v) * 0.35 : 0);
        if (Math.hypot(u + 0.35, v + 0.35) < 0.46) ink = 0.0;
        return dither(x, y) < clamp(ink, 0, 0.9) ? K : W;
      });
    }, 2);

    // Subtle crisp spinning breeze arcs around perimeter
    for (let k = 0; k < 2; k++) {
      const a0 = rot * 0.5 + k * Math.PI + 0.6;
      const rArc = 48;
      for (let i = 0; i < 8; i++) {
        const a = a0 + i * 0.08;
        const ax = cx + Math.cos(a) * rArc;
        const ay = cy + Math.sin(a) * rArc;
        if (ax > 10 && ax < S - 10 && ay > 10 && ay < S - 10) {
          dot(ax, ay, K);
          if (i > 1 && i < 6) dot(ax, ay - 1, K);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return colorful_paper_windmill_mono;
},
function(){
const wooden_pencil_sharpener_mono = (() => {
  // ハンドル回る卓上手動鉛筆削り　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const bodyStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = bodyStatic;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const sp = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(x, y, c);
    }
  }
  function strokeLine(x0, y0, x1, y1, c, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.6) dot(px, py, c);
      else fillEllipse(px, py, r, r, c);
    }
  }
  function fillPoly(pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, c);
      }
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  // Bake ground shadow + retro red rounded-top desk sharpener body
  layer(bodyStatic, () => {
    fillEllipse(80, 140, 42, 4.5, (x, y) => {
      const r = Math.hypot((x - 80) / 42, (y - 140) / 4.5);
      return dither(x, y) < (1 - r) * 0.55 ? K : 0;
    });
  }, 0);

  // Sturdy dark-metal bottom plinth
  layer(bodyStatic, () => {
    fillPoly([[46, 128], [116, 128], [118, 138], [112, 140], [50, 140], [44, 138]], (x, y) => {
      const u = (x - 80) / 36;
      const v = (y - 128) / 12;
      let ink = 0.62 + v * 0.22 + (u > 0.2 ? 0.14 : 0);
      if (v > 0.12 && v < 0.3 && u < 0.2) ink = 0.12;
      return dither(x, y) < clamp(ink, 0, 0.94) ? K : W;
    });
  }, 3);

  // Main domed red enameled housing
  layer(bodyStatic, () => {
    const pts = [
      [48, 129], [48, 63], [52, 47], [63, 38],
      [78, 35], [96, 37], [108, 45], [114, 59],
      [115, 129]
    ];
    fillPoly(pts, (x, y) => {
      const u = (x - 81) / 34;
      const v = (y - 35) / 94;
      // Rich red enamel tone (classic balanced woodcut Bayer + crisp white specular shoulder ribbon!)
      let ink = 0.36 + (u > 0.1 ? u * 0.38 : 0) + (v > 0.55 ? 0.1 : 0);
      if (v < 0.16 && u > -0.48 && u < 0.22) ink = 0.0; // crisp domed top highlight
      if (u > -0.74 && u < -0.44 && v > 0.18 && v < 0.72) ink = 0.0; // vertical enamel glint
      if (x > 96 && ((y % 4) === 0)) ink += 0.2; // crisp woodcut vertical shadow side
      // Vertical recessed seam splitting front panel and right side wall
      if (Math.abs(x - 98) <= 1 && y > 48) return K;
      return dither(x, y) < clamp(ink, 0, 0.88) ? K : W;
    });

    // Front recessed chrome trim + cream pull-out shavings drawer
    fillPoly([[53, 94], [91, 94], [91, 125], [53, 125]], (x, y) => {
      const v = (y - 94) / 31;
      const u = (x - 53) / 38;
      // Cream paper drawer with soft lower recess shading
      let ink = 0.06 + v * 0.16 + (u > 0.8 ? 0.16 : 0);
      if (y < 97) ink += 0.42; // cast shadow lip under upper casing
      if (x < 56) ink += 0.24;
      // Tiny slot peeking into dark wood shavings
      if (x > 61 && x < 83 && y > 106 && y < 119) {
        return dither(x, y) < (y > 113 ? 0.42 : 0.78) ? K : W;
      }
      return dither(x, y) < clamp(ink, 0, 0.86) ? K : W;
    });
    // Drawer knob handle
    fillEllipse(72, 101, 7, 2.3, K);
    strokeLine(67, 100.5, 76, 100.5, W, 0.5);
    // Border crease around drawer
    strokeLine(53, 94, 91, 94, K, 0.7);
    strokeLine(53, 125, 91, 125, K, 0.7);
    strokeLine(53, 94, 53, 125, K, 0.7);
    strokeLine(91, 94, 91, 125, K, 0.7);

    // Chrome top chuck bezel plate (pencil enters front-left!)
    fillEllipse(61, 69, 13.5, 16, (x, y) => {
      const u = (x - 61) / 13.5, v = (y - 69) / 16;
      const r = Math.hypot(u, v);
      if (r < 0.62) return K; // dark throat hole
      return dither(x, y) < (u + v > 0 ? 0.52 : 0.08) ? K : W;
    });
    // Top decorative metal fin/button
    fillEllipse(81, 35, 7, 2.6, K);
    strokeLine(76, 34.5, 84, 34.5, W, 0.5);
  }, 3);

  function drawPencil(dest, bobY) {
    layer(dest, () => {
      const ex = 60, ey = 69 + bobY;
      const bx = 26, by = 54 + bobY * 0.4;
      const dx = bx - ex, dy = by - ey;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len, ny = dx / len;
      const pts = [
        [ex + nx * 6.8, ey + ny * 6.8],
        [bx + nx * 6.8, by + ny * 6.8],
        [bx - nx * 6.8, by - ny * 6.8],
        [ex - nx * 6.8, ey - ny * 6.8]
      ];
      fillPoly(pts, (x, y) => {
        const s = ((x - ex) * nx + (y - ey) * ny) / 6.8; // -1..+1 across hex facets
        const t = ((x - ex) * dx + (y - ey) * dy) / (len * len);
        // Distinct 3-facet wooden pencil shading!
        let ink = 0.05;
        if (s > -0.32 && s < 0.32) ink = 0.2; // middle yellow facet
        else if (s >= 0.32) ink = 0.48; // shaded lower facet
        else ink = 0.0; // crisp sunlit upper facet
        // Metal ferrule collar near end + eraser tip
        if (t > 0.84 && t < 0.94) ink = Math.abs((x + y) % 3) === 0 ? 0.85 : 0.1;
        return dither(x, y) < clamp(ink, 0, 0.9) ? K : W;
      });
      // Crisp facet crease lines down shaft
      strokeLine(ex + nx * 2.3, ey + ny * 2.3, bx + nx * 2.3, by + ny * 2.3, K, 0.5);
      strokeLine(ex - nx * 2.3, ey - ny * 2.3, bx - nx * 2.3, by - ny * 2.3, K, 0.5);
      // Flat end cap / eraser peeking slightly at back-left
      fillEllipse(bx, by, 3.6, 6.6, (x, y) => {
        const u = (x - bx) / 3.6;
        return dither(x, y) < (u > 0 ? 0.44 : 0.16) ? K : W;
      });
    }, 2);
  }

  function drawCrank(dest, ang) {
    // Pivot sits on right side wall
    const px = 115, py = 74;
    const armLen = 30;
    const ex = px + 6;
    const ey = py + Math.sin(ang) * armLen;
    const depth = Math.cos(ang); // +1 front, -1 back

    // Axle collar on body side
    layer(dest, () => {
      fillEllipse(px + 2, py, 5.5, 8.5, (x, y) => dither(x, y) < (y > py ? 0.65 : 0.22) ? K : W);
    }, 2);

    // Chrome crank arm
    layer(dest, () => {
      strokeLine(px + 4, py, ex + 4 + depth * 3, ey, (x, y) => dither(x, y) < (depth < 0 ? 0.58 : 0.22) ? K : W, 3.6);
      strokeLine(px + 4, py, ex + 3 + depth * 3, ey, W, 1.1);
    }, 2);

    // Cylindrical red/chrome crank knob handle
    layer(dest, () => {
      const kx = ex + 10 + depth * 4;
      fillPoly([
        [ex + 2 + depth * 2, ey - 5.2],
        [kx + 5, ey - 5.8],
        [kx + 7, ey],
        [kx + 5, ey + 5.8],
        [ex + 2 + depth * 2, ey + 5.2]
      ], (x, y) => {
        const v = (y - ey) / 5.8;
        let ink = 0.24 + (v > 0.15 ? 0.5 : 0);
        if (v < -0.25) ink = 0.0;
        return dither(x, y) < clamp(ink, 0, 0.88) ? K : W;
      });
    }, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ang = (t / 48) * Math.PI * 4; // 2 smooth crank spins per 48 frames
    const bobY = Math.sin(ang * 2) * 1.1;

    out.set(bodyStatic);
    target = out;

    // Yellow pencil inserted into front chuck
    drawPencil(out, bobY);

    // Spinning crank handle on right wall
    drawCrank(out, ang);

    // Tiny curled wood shavings hopping cheerily above sharpener top
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      if (p < 0.72) {
        const sx = 72 + k * 10 + Math.sin(p * Math.PI * 2 + k) * 4;
        const sy = 31 - Math.sin((p / 0.72) * Math.PI) * (13 + k * 3);
        layer(out, () => {
          fillEllipse(sx, sy, 3.2, 2.0, W);
          dot(sx + 1, sy, K);
        }, 1);
      }
    }

    // Subtle crisp rotary motion marks beside crank
    if ((t % 12) < 8) {
      const a0 = ang - 0.55;
      for (let i = 0; i < 6; i++) {
        const a = a0 + i * 0.09;
        const mx = 123 + Math.cos(a) * 6;
        const my = 74 + Math.sin(a) * 34;
        if (mx < S - 6 && my > 12 && my < S - 12) {
          dot(mx, my - 1, K);
          dot(mx, my, W);
          dot(mx, my + 1, K);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pencil_sharpener_mono;
},
function(){
const tiled_moroccan_stool_mono = (() => {
  // モザイク天板の小さな丸椅子　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const stoolStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = stoolStatic;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const sp = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(x, y, c);
    }
  }
  function fillPoly(pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, c);
      }
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  function woodCylinder(x, y, x0, x1, darkBoost) {
    const u = ((x - x0) / Math.max(1, x1 - x0)) * 2 - 1;
    let ink = 0.24 + darkBoost + (u > 0 ? u * 0.48 : 0);
    if (u > -0.58 && u < -0.22) ink = 0.08 + darkBoost * 0.5;
    // Crisp woodgrain vertical streaks
    if (Math.abs((Math.round(x * 1.1) % 6)) === 0) ink += 0.14;
    return dither(x, y) < clamp(ink, 0, 0.9) ? K : W;
  }

  // Bake entire Moroccan stool into static buffer for blazing fast animation!
  layer(stoolStatic, () => {
    fillEllipse(78, 138, 46, 5.5, (x, y) => {
      const r = Math.hypot((x - 78) / 46, (y - 138) / 5.5);
      return dither(x, y) < (1 - r) * 0.52 ? K : 0;
    });
  }, 0);

  // Back 2 slightly recessed wooden legs + rear stretcher
  layer(stoolStatic, () => {
    // Rear cross bar
    fillPoly([[53, 98], [103, 98], [103, 106], [53, 106]], (x, y) => {
      return dither(x, y) < (y > 102 ? 0.72 : 0.46) ? K : W;
    });
    // Back-left leg
    fillPoly([[49, 78], [59, 78], [55, 128], [46, 128]], (x, y) => woodCylinder(x, y, 46, 58, 0.28));
    // Back-right leg
    fillPoly([[97, 78], [107, 78], [110, 128], [101, 128]], (x, y) => woodCylinder(x, y, 97, 110, 0.34));
  }, 2);

  // Front horizontal stretcher beams (left-right + side diagonals)
  layer(stoolStatic, () => {
    fillPoly([[44, 110], [112, 110], [112, 119], [44, 119]], (x, y) => {
      const v = (y - 110) / 9;
      let ink = 0.26 + (v > 0.5 ? 0.38 : 0);
      if (v < 0.22) ink = 0.05;
      return dither(x, y) < clamp(ink, 0, 0.88) ? K : W;
    });
  }, 2);

  // Front 2 sturdy splayed carved wooden legs
  layer(stoolStatic, () => {
    // Front-left leg
    fillPoly([[41, 79], [53, 79], [48, 136], [36, 136]], (x, y) => {
      let c = woodCylinder(x, y, 36, 51, y < 90 ? 0.22 : 0.02);
      if (y > 131) c = K;
      return c;
    });
    // Front-right leg
    fillPoly([[103, 79], [115, 79], [120, 136], [108, 136]], (x, y) => {
      let c = woodCylinder(x, y, 103, 120, y < 90 ? 0.26 : 0.08);
      if (y > 131) c = K;
      return c;
    });
  }, 3);

  // Thick round wooden tabletop rim apron
  const cx = 78;
  const cy = 53;
  const rx = 56;
  const ry = 31;

  layer(stoolStatic, () => {
    // Under-lip skirt thickness
    const rim = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      rim.push([cx + Math.cos(a) * rx, cy + 12 + Math.sin(a) * ry]);
    }
    for (let i = 24; i >= 0; i--) {
      const a = (i / 24) * Math.PI;
      rim.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    fillPoly(rim, (x, y) => {
      const u = (x - cx) / rx;
      const topY = cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
      const v = (y - topY) / 12;
      let ink = 0.28 + (u > 0.1 ? u * 0.42 : 0) + (v > 0.65 ? 0.28 : 0);
      if (v > 0.15 && v < 0.34 && u < 0.15) ink = 0.04;
      if (((Math.round(x) % 9) === 0) && v > 0.2) ink += 0.18;
      return dither(x, y) < clamp(ink, 0, 0.9) ? K : W;
    });
  }, 3);

  // Hero circular Moroccan geometric mosaic tile surface!
  layer(stoolStatic, () => {
    fillEllipse(cx, cy, rx - 3, ry - 2.5, (x, y) => {
      const nx = (x - cx) / (rx - 4);
      const ny = (y - cy) / (ry - 3.5);
      const r = Math.hypot(nx, ny);
      const ang = Math.atan2(ny, nx);

      // Clean white/black thin wood-inlay outer border ring
      if (r > 0.92) return dither(x, y) < 0.18 ? K : W;
      if (r > 0.87 && r <= 0.92) return K;

      // Outer 16-segment alternating ceramic tile border
      if (r > 0.72) {
        const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
        const f = (((ang + Math.PI) / (Math.PI * 2)) * 16) % 1;
        if (f < 0.12 || f > 0.88) return W; // crisp grout line
        return (seg & 1) ? (dither(x, y) < 0.72 ? K : W) : (dither(x, y) < 0.12 ? K : W);
      }

      // 8-fold symmetric Islamic star & diamond mosaic lattice!
      const sector = ((ang + Math.PI) / (Math.PI / 4));
      const sf = Math.abs((sector % 1) - 0.5) * 2; // 0..1 inside half-petal
      const u = r * Math.cos(sf * Math.PI / 8);
      const v = r * Math.sin(sf * Math.PI / 8);

      // Grout ring around central 8-point star
      const starR = 0.28 + 0.11 * Math.cos(ang * 8);
      if (Math.abs(r - starR) < 0.036) return W;
      if (Math.abs(r - 0.71) < 0.03) return W;

      // Central sunlit medallion star (golden accent -> bright white center with crisp dark border ring!)
      if (r < 0.12) return dither(x, y) < 0.06 ? K : W;
      if (r < starR - 0.036) {
        return dither(x, y) < (r < 0.2 ? 0.36 : 0.85) ? K : W;
      }

      // Radiant diamond petals between star and outer rim
      const petVal = Math.abs(u - 0.53) * 1.9 + v * 2.4;
      if (Math.abs(petVal - 0.34) < 0.06) return W;
      if (petVal < 0.34) {
        // Crisp dark glazed cobalt-blue diamond tile
        return dither(x, y) < 0.92 ? K : W;
      }
      // Mid-blue stippled corner kites
      if (r > 0.48 && sf > 0.52) {
        return dither(x, y) < 0.58 ? K : W;
      }
      // Snowy white glazed ceramic surround tiles
      return dither(x, y) < 0.06 ? K : W;
    });
  }, 2);

  function drawGlint(dest, gx, gy, r) {
    if (r < 2) return;
    layer(dest, () => {
      for (let i = -r; i <= r; i++) {
        dot(gx + i, gy, W);
        dot(gx, gy + i, W);
      }
      if (r >= 4) {
        dot(gx - 1, gy - 1, W);
        dot(gx + 1, gy - 1, W);
        dot(gx - 1, gy + 1, W);
        dot(gx + 1, gy + 1, W);
      }
    }, 1);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(stoolStatic);
    target = out;

    // Gentle glossy specular sheen sweeping diagonally across glazed tiles
    const sweep = -65 + (t / 48) * 130;
    for (let y = cy - ry + 4; y <= cy + ry - 4; y++) {
      for (let x = cx - rx + 6; x <= cx + rx - 6; x++) {
        const nx = (x - cx) / (rx - 5);
        const ny = (y - cy) / (ry - 4);
        if (nx * nx + ny * ny > 0.94) continue;
        const d = Math.abs((x - cx) + (y - cy) * 1.4 - sweep);
        if (d < 4.5 && ((x + y) & 1) === 0) out[y * S + x] = W;
      }
    }

    // Crisp glazed tile sparkles blinking sequentially across the tabletop
    const s1 = pulse(t, 4, 10, 15, 22);
    const s2 = pulse(t, 18, 24, 29, 36);
    const s3 = pulse((t + 16) % 48, 2, 7, 12, 18);
    drawGlint(out, 58, 43, Math.round(s1 * 7));
    drawGlint(out, 98, 46, Math.round(s2 * 6));
    drawGlint(out, 78, 53, Math.round(s3 * 7));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tiled_moroccan_stool_mono;
},
function(){
const tesla_plasma_globe_mono = (() => {
  // 紫の稲妻が走るプラズマ球　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const globeStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = globeStatic;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const sp = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(x, y, c);
    }
  }
  function strokeLine(x0, y0, x1, y1, c, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.6) dot(px, py, c);
      else fillEllipse(px, py, r, r, c);
    }
  }
  function fillPoly(pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, c);
      }
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  const cx = 78;
  const cy = 62;
  const rGlobe = 45;

  // Cast shadow beneath pedestal
  layer(globeStatic, () => {
    fillEllipse(78, 141, 39, 4.5, (x, y) => {
      const r = Math.hypot((x - 78) / 39, (y - 141) / 4.5);
      return dither(x, y) < (1 - r) * 0.55 ? K : 0;
    });
  }, 0);

  // Dark matte glass globe interior with atmospheric radial shading so arcs explode off the dark glass!
  layer(globeStatic, () => {
    fillEllipse(cx, cy, rGlobe, rGlobe, (x, y) => {
      const u = (x - cx) / rGlobe;
      const v = (y - cy) / rGlobe;
      const r = Math.hypot(u, v);
      // Outer glass rim bright specular band (crisp thin double edge!)
      if (r > 0.945) return W;
      if (r > 0.895) return dither(x, y) < (u + v > 0 ? 0.85 : 0.32) ? K : W;
      // Rich dark interior chamber with subtle etched cross-hatch near outer curve and soft glow near core
      let ink = 0.9 - Math.max(0, 0.48 - r) * 0.42;
      if (r > 0.62 && ((x + y) % 5) === 0 && ((x - y + 400) % 5) === 0) ink = 0.96;
      // Crisp lower-right bounce sheen arc inside glass
      if (r > 0.74 && r < 0.82 && u > 0.25 && v > 0.2) ink -= 0.36;
      return dither(x, y) < clamp(ink, 0.34, 0.96) ? K : W;
    });
  }, 3);

  // Center electrode stalk rising from base collar into core sphere
  layer(globeStatic, () => {
    fillPoly([[74, 72], [82, 72], [85, 106], [71, 106]], (x, y) => {
      const u = (x - 78) / 6;
      return dither(x, y) < (u > -0.35 && u < 0.05 ? 0.08 : 0.72) ? K : W;
    });
  }, 1);

  // Flared sleek dark pedestal base (matching retro scientific globe!)
  layer(globeStatic, () => {
    const pts = [
      [51, 99], [105, 99], [111, 118], [113, 134],
      [106, 140], [50, 140], [43, 134], [45, 118]
    ];
    fillPoly(pts, (x, y) => {
      const u = (x - 78) / 35;
      const v = (y - 99) / 41;
      // Sleek dark satin cone with crisp bright vertical bevel glint on left!
      let ink = 0.68 + v * 0.14 + (u > 0.2 ? u * 0.16 : 0);
      if (u > -0.62 && u < -0.38 && v > 0.14 && v < 0.82) ink = 0.14;
      if (u > -0.78 && u < -0.62 && v > 0.2 && v < 0.75) ink = 0.42;
      if (v < 0.12) ink = u < 0.1 ? 0.28 : 0.78;
      if (v > 0.85) ink = 0.92;
      return dither(x, y) < clamp(ink, 0.05, 0.96) ? K : W;
    });
    // Neck collar ring hugging glass globe
    fillEllipse(78, 100, 29, 4.5, (x, y) => {
      const u = (x - 78) / 29;
      return dither(x, y) < (u < -0.15 ? 0.2 : 0.72) ? K : W;
    });
    // Base horizontal bevel notch + subtle control LEDs (asymmetric scientific panel)
    strokeLine(46, 133, 110, 133, W, 0.5);
    fillEllipse(71, 124, 2.0, 2.0, W);
    fillEllipse(81, 124, 1.8, 1.8, W);
    strokeLine(93, 122, 99, 122, W, 0.5);
  }, 3);

  function hashBolt(i, t) {
    let h = Math.imul(i + 17, 2654435761) + Math.imul(t + 3, 1597334677);
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    return (((h ^ (h >>> 13)) >>> 0) % 1000) / 1000 - 0.5;
  }

  function drawBolt(dest, angle, phase, stepBucket) {
    const startR = 9;
    const endR = rGlobe - 6;
    const segs = 7;
    let px = cx + Math.cos(angle) * startR;
    let py = cy + Math.sin(angle) * startR;
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);

    for (let s = 1; s <= segs; s++) {
      const f = s / segs;
      const dist = startR + (endR - startR) * f;
      const jitter = (s === segs ? 0.35 : 1) * (Math.sin(phase + s * 1.9) * 7 + hashBolt(s * 13 + Math.round(angle * 10), stepBucket) * 9);
      const nx = cx + Math.cos(angle) * dist + perpX * jitter;
      const ny = cy + Math.sin(angle) * dist + perpY * jitter;
      // Keep bolt safely inside glass radius
      const dr = Math.hypot(nx - cx, ny - cy);
      const tx = dr > rGlobe - 5 ? cx + ((nx - cx) / dr) * (rGlobe - 5) : nx;
      const ty = dr > rGlobe - 5 ? cy + ((ny - cy) / dr) * (rGlobe - 5) : ny;

      strokeLine(px, py, tx, ty, W, s <= 2 ? 1.05 : 0.7);

      // Subtle side fork branch near middle of lightning arc
      if (s === 4 && hashBolt(s + 91, stepBucket + Math.round(angle * 7)) > 0.0) {
        const bAng = angle + (hashBolt(s + 5, stepBucket) > 0 ? 0.52 : -0.52);
        const bx = tx + Math.cos(bAng) * 12;
        const by = ty + Math.sin(bAng) * 12;
        if (Math.hypot(bx - cx, by - cy) < rGlobe - 6) {
          strokeLine(tx, ty, bx, by, W, 0.55);
        }
      }
      px = tx;
      py = ty;
    }

    // Crisp flaring discharge star where arc kisses glass wall
    fillEllipse(px, py, 2.3, 2.3, W);
    dot(px - 3, py, W);
    dot(px + 3, py, W);
    dot(px, py - 3, W);
    dot(px, py + 3, W);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const bucket = Math.floor(t / 3);

    out.set(globeStatic);
    target = out;

    // 6 dancing lightning tendrils fanning out across the dark glass chamber
    const baseAngles = [-2.55, -1.78, -0.95, -0.18, 0.52, 2.38];
    for (let i = 0; i < baseAngles.length; i++) {
      const sway = Math.sin(phase * (i % 2 === 0 ? 2 : 1) + i * 1.3) * 0.24;
      drawBolt(out, baseAngles[i] + sway, phase * 2 + i * 1.1, bucket + i * 5);
    }

    // Pulsing glowing central electrode core
    const pulseR = 10 + Math.sin(phase * 3) * 1.8;
    fillEllipse(cx, cy, pulseR + 2.5, pulseR + 2.5, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d < pulseR - 2) return W;
      return dither(x, y) < 0.75 ? W : K;
    });
    // Tiny specular dot inside electrode
    fillEllipse(cx - 2.5, cy - 2.5, 3, 3, W);
    dot(cx + 3, cy + 3, K);

    // Crisp curved glass pane specular reflection stamped CLEANLY on top of dark interior!
    for (let i = 0; i < 18; i++) {
      const a = -2.65 + i * 0.065;
      const sx = cx + Math.cos(a) * (rGlobe - 7);
      const sy = cy + Math.sin(a) * (rGlobe - 7);
      fillEllipse(sx, sy, i > 2 && i < 15 ? 2.4 : 1.2, i > 2 && i < 15 ? 2.4 : 1.2, K);
    }
    for (let i = 1; i < 17; i++) {
      const a = -2.65 + i * 0.065;
      const sx = cx + Math.cos(a) * (rGlobe - 7);
      const sy = cy + Math.sin(a) * (rGlobe - 7);
      fillEllipse(sx, sy, i > 3 && i < 14 ? 1.5 : 0.8, i > 3 && i < 14 ? 1.5 : 0.8, W);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tesla_plasma_globe_mono;
},
function(){
const cast_iron_park_bench_mono = (() => {
  // 緑の鉄脚が優雅な公園ベンチ　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const benchStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = benchStatic;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const sp = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(x, y, c);
    }
  }
  function strokeLine(x0, y0, x1, y1, c, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.6) dot(px, py, c);
      else fillEllipse(px, py, r, r, c);
    }
  }
  function fillPoly(pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, c);
      }
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  function ironShade(x, y) {
    // Rich dark wrought-iron texture with subtle metallic edge sheen
    return dither(x, y) < 0.78 ? K : W;
  }

  function woodPlank(x, y, y0, y1, seatLight) {
    const v = (y - y0) / Math.max(1, y1 - y0);
    // Warm engraved plank grain: sunlit top rim, smooth woodgrain striations, shadowed underside!
    let ink = seatLight ? 0.14 : 0.28;
    if (v < 0.24) ink = 0.0; // crisp sunlit plank lip
    else if (v > 0.76) ink += 0.42;
    else ink += ((y + Math.floor(Math.sin(x * 0.11) * 2)) % 3 === 0) ? 0.22 : 0.0;
    // Slight shadow tucked under side armrests
    if (x < 34 || x > 122) ink += 0.18;
    return dither(x, y) < clamp(ink, 0, 0.9) ? K : W;
  }

  // Soft cast ground shadow under bench legs
  layer(benchStatic, () => {
    fillEllipse(78, 129, 59, 4.5, (x, y) => {
      const r = Math.hypot((x - 78) / 59, (y - 129) / 4.5);
      return dither(x, y) < (1 - r) * 0.48 ? K : 0;
    });
  }, 0);

  // Ornamental low arched cast-iron crest peeking gracefully behind backrest center!
  layer(benchStatic, () => {
    fillEllipse(78, 56, 20, 11, (x, y) => {
      const d = Math.hypot((x - 78) / 20, (y - 56) / 11);
      if (d > 0.45 && d < 0.72) return W;
      return ironShade(x, y);
    });
    fillEllipse(78, 49, 4.5, 4.5, ironShade);
    dot(77, 48, W);
    // Vertical cast-iron back support struts behind slats
    strokeLine(43, 56, 43, 124, ironShade, 2.4);
    strokeLine(113, 56, 113, 124, ironShade, 2.4);
  }, 2);

  // 4 horizontal wooden backrest slats with subtle arched spacing & iron rivets
  const backSlats = [
    [25, 56, 131, 64],
    [24, 68, 132, 76],
    [23, 80, 133, 88],
    [22, 92, 134, 100]
  ];
  for (let i = 0; i < backSlats.length; i++) {
    const [x0, y0, x1, y1] = backSlats[i];
    layer(benchStatic, () => {
      fillPoly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], (x, y) => woodPlank(x, y, y0, y1, false));
      // Iron mounting bolt rivets on both ends
      for (const bx of [37, 119]) {
        fillEllipse(bx, (y0 + y1) / 2, 1.8, 1.8, K);
        dot(bx - 0.5, (y0 + y1) / 2 - 0.5, W);
      }
    }, 2);
  }

  // 3 forward-projecting sunlit wooden seat slats
  const seatSlats = [
    [20, 101, 136, 107],
    [18, 108, 138, 115],
    [17, 116, 139, 123]
  ];
  for (let i = 0; i < seatSlats.length; i++) {
    const [x0, y0, x1, y1] = seatSlats[i];
    layer(benchStatic, () => {
      fillPoly([[x0 + (2 - i) * 2, y0], [x1 - (2 - i) * 2, y0], [x1, y1], [x0, y1]], (x, y) => woodPlank(x, y, y0, y1, true));
    }, 2);
  }

  // Ornate scrolled cast-iron side armrests & curved legs (left & right mirrored!)
  for (const side of [-1, 1]) {
    const ax = side === -1 ? 26 : 130;
    layer(benchStatic, () => {
      // Sweeping rear curved upright leg
      strokeLine(ax, 54, ax - side * 5, 86, ironShade, 2.8);
      strokeLine(ax - side * 5, 86, ax + side * 6, 126, ironShade, 3.0);
      // Graceful curved armrest bar looping forward
      strokeLine(ax, 76, ax - side * 9, 80, ironShade, 2.7);
      strokeLine(ax - side * 9, 80, ax - side * 7, 94, ironShade, 2.5);
      // Forward scrolled leg descending cleanly to foot pad
      strokeLine(ax - side * 7, 94, ax + side * 2, 112, ironShade, 2.6);
      strokeLine(ax + side * 2, 112, ax - side * 11, 127, ironShade, 3.0);
      // Classic decorative curled scroll ring tucked below seat
      fillEllipse(ax - side * 1, 118, 7, 6, (x, y) => {
        const d = Math.hypot((x - (ax - side * 1)) / 7, (y - 118) / 6);
        if (d < 0.45) return 0;
        return ironShade(x, y);
      });
      // Solid iron paw feet
      fillEllipse(ax + side * 6, 128, 4.2, 2.4, K);
      fillEllipse(ax - side * 11, 128, 4.5, 2.4, K);
      // Crisp bright white metallic highlight rim along upper armrest curve
      strokeLine(ax, 74.5, ax - side * 8, 78.5, W, 0.7);
      strokeLine(ax - side * 1, 55, ax - side * 4, 82, W, 0.55);
      strokeLine(ax + side * 1, 114, ax - side * 9, 125, W, 0.55);
    }, 2);
  }

  // Ornamental bottom cast-iron bracing crossbar beneath slats
  layer(benchStatic, () => {
    strokeLine(30, 118, 126, 118, K, 1.5);
    strokeLine(36, 117.2, 120, 117.2, W, 0.4);
  }, 1);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;

    out.set(benchStatic);
    target = out;

    // One delicate autumn leaf fluttering gracefully down onto the sunlit wooden seat!
    const fallT = clamp(p / 0.72, 0, 1);
    const lx = 112 - fallT * 24 + Math.sin(fallT * Math.PI * 3.5) * 9;
    const ly = 24 + fallT * 84;
    const tilt = Math.sin(fallT * Math.PI * 3.5) * 0.65;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    // Subtle lift when wind resets near end of loop
    const visible = p < 0.9;
    if (visible) {
      const leafPts = [];
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const u = Math.cos(a) * 7.5;
        const v = Math.sin(a) * 4.2 * (0.7 + 0.3 * Math.cos(a));
        leafPts.push([lx + u * ca - v * sa, ly + u * sa + v * ca]);
      }
      layer(out, () => {
        fillPoly(leafPts, (x, y) => {
          const rx = (x - lx) * ca + (y - ly) * sa;
          const ry = -(x - lx) * sa + (y - ly) * ca;
          if (Math.abs(ry) < 0.7 && rx > -5 && rx < 5) return K;
          return dither(x, y) < (ry > 0 ? 0.34 : 0.08) ? K : W;
        });
      }, 2);
      // Leaf stem
      dot(lx - ca * 7.5, ly - sa * 7.5, K);
      dot(lx - ca * 8.8, ly - sa * 8.8, K);
    }

    // Subtle tiny breeze sparkles near falling leaf
    if (p > 0.1 && p < 0.55) {
      const sx = lx + 12;
      const sy = ly - 8;
      if (sx < S - 8 && sy > 8) {
        dot(sx, sy, K);
        dot(sx - 1, sy, K);
        dot(sx + 1, sy, K);
        dot(sx, sy - 1, K);
        dot(sx, sy + 1, K);
        dot(sx, sy, W);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cast_iron_park_bench_mono;
},
function(){
const coral_reef_sunbeams_mono = (() => {
  // 陽光が差し込む浅瀬のサンゴ礁　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const reefMask = new Uint8Array(S * S);
  const staticFg = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = staticFg;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;
  const cy = 78;
  const rFrame = 61;

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (Math.hypot(x - cx, y - cy) <= rFrame - 2.5) reefMask[y * S + x] = 1;
    }
  }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    if (target !== out && !reefMask[iy * S + ix] && target === scratch) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(ex, ey, rx, ry, c) {
    const x0 = Math.floor(ex - rx - 1), x1 = Math.ceil(ex + rx + 1);
    const y0 = Math.floor(ey - ry - 1), y1 = Math.ceil(ey + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - ey) / ry;
      if (dy * dy > 1) continue;
      const sp = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.ceil(ex - sp); x <= Math.floor(ex + sp); x++) dot(x, y, c);
    }
  }
  function strokeLine(x0, y0, x1, y1, c, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.6) dot(px, py, c);
      else fillEllipse(px, py, r, r, c);
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (!reefMask[i]) continue;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  // Bake foreground reef elements onto staticFg (sand seabed, staghorn coral, center coral, brain coral, rim)
  // 1. Sandy seabed floor mound with subtle rippled grain & tiny starfish
  layer(staticFg, () => {
    for (let y = 104; y < S; y++) {
      for (let x = 18; x < S - 18; x++) {
        const dune = 112 + Math.sin((x - 24) * 0.065) * 6 + Math.cos(x * 0.025) * 3;
        if (y >= dune && reefMask[y * S + x]) {
          const depth = (y - dune) / 28;
          let ink = 0.08 + depth * 0.24;
          if (y < dune + 2.2) ink = 0.0; // sunlit sand ridge
          if (Math.abs((y - dune) - 10) < 0.9 && ((x % 16) < 10)) ink += 0.24;
          if (Math.abs((y - dune) - 20) < 0.9 && ((x % 20) > 5)) ink += 0.22;
          staticFg[y * S + x] = dither(x, y) < clamp(ink, 0, 0.72) ? K : W;
        }
      }
    }
    // Crisp sandy floor horizon line
    for (let x = 22; x < S - 22; x++) {
      const dune = Math.round(112 + Math.sin((x - 24) * 0.065) * 6 + Math.cos(x * 0.025) * 3);
      if (reefMask[dune * S + x]) {
        staticFg[dune * S + x] = K;
        if (reefMask[(dune + 1) * S + x]) staticFg[(dune + 1) * S + x] = K;
      }
    }
  }, 0);

  // 2. Small dark kelp/seaweed stems tucked along far left edge
  layer(staticFg, () => {
    strokeLine(36, 114, 33, 84, (x, y) => dither(x, y) < 0.72 ? K : W, 2.5);
    strokeLine(33, 84, 38, 69, (x, y) => dither(x, y) < 0.65 ? K : W, 2.0);
    strokeLine(43, 115, 41, 92, (x, y) => dither(x, y) < 0.76 ? K : W, 2.2);
  }, 2);

  // 3. Tall pink staghorn coral cluster rising prominently on left!
  layer(staticFg, () => {
    const shadeCoral = (x, y) => {
      const u = (x - 54) / 20;
      let ink = 0.26 + (u > 0.1 ? 0.18 : -0.06) + ((y % 4) === 0 ? 0.12 : 0);
      if (((x * 3 + y * 5) % 17) === 0) ink = 0.8; // coral pore stipples
      return dither(x, y) < clamp(ink, 0.12, 0.86) ? K : W;
    };
    strokeLine(53, 118, 52, 74, shadeCoral, 4.4);
    strokeLine(52, 92, 39, 76, shadeCoral, 3.6);
    strokeLine(52, 82, 46, 61, shadeCoral, 3.2);
    strokeLine(54, 88, 68, 72, shadeCoral, 3.8);
    strokeLine(68, 72, 71, 61, shadeCoral, 2.8);
    strokeLine(52, 74, 59, 58, shadeCoral, 3.0);
    // Sunlit white tip glints
    fillEllipse(46, 60, 1.8, 1.8, W);
    fillEllipse(59, 57, 1.8, 1.8, W);
    fillEllipse(71, 60, 1.6, 1.6, W);
  }, 2);

  // 4. Small central purple twig coral
  layer(staticFg, () => {
    const shadeTwig = (x, y) => dither(x, y) < 0.56 ? K : W;
    strokeLine(79, 115, 79, 97, shadeTwig, 3.0);
    strokeLine(79, 106, 72, 96, shadeTwig, 2.3);
    strokeLine(79, 103, 86, 94, shadeTwig, 2.2);
  }, 2);

  // 5. Iconic ribbed orange-toned brain coral dome on right!
  layer(staticFg, () => {
    const bcx = 104, bcy = 106, brx = 20, bry = 17;
    fillEllipse(bcx, bcy, brx, bry, (x, y) => {
      const u = (x - bcx) / brx;
      const v = (y - bcy) / bry;
      // Serpentine labyrinthine brain coral engraving ridges!
      const wave = Math.sin(u * 10 + Math.sin(v * 7) * 1.1) + Math.cos(v * 9 - u * 3);
      if (wave < -0.75) return K;
      let ink = 0.28 + (u + v > 0.2 ? 0.34 : 0);
      if (wave > 0.7 && u + v < 0.25) ink = 0.0; // bright rounded coral ridges
      return dither(x, y) < clamp(ink, 0.0, 0.88) ? K : W;
    });
  }, 2);

  // Cute tiny starfish resting on foreground sand
  layer(staticFg, () => {
    const sx = 86, sy = 123;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * (Math.PI * 2 / 5);
      strokeLine(sx, sy, sx + Math.cos(a) * 6.5, sy + Math.sin(a) * 4.2, W, 1.3);
    }
    fillEllipse(sx, sy, 2.5, 1.8, W);
    dot(sx, sy, K);
  }, 1);

  // Tiny pebbles scattered along bottom dune
  layer(staticFg, () => {
    fillEllipse(65, 128, 3.2, 2.0, W);
    fillEllipse(118, 120, 3.8, 2.4, (x, y) => dither(x, y) < 0.36 ? K : W);
    fillEllipse(51, 124, 2.4, 1.5, (x, y) => dither(x, y) < 0.55 ? K : W);
  }, 1);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const sway = Math.sin(phase) * 7;

    out.fill(0);

    // Draw shallow sea water with undulating sunlit surface & animated diagonal sunbeams!
    for (let y = 16; y < S - 16; y++) {
      for (let x = 16; x < S - 16; x++) {
        const i = y * S + x;
        if (!reefMask[i]) continue;
        // Wavy ocean surface crest separating airy bright sky band above water
        const waveY = 47 + Math.sin(x * 0.14 + phase) * 2.5 + (x - cx) * -0.06;
        if (y < waveY) {
          // Bright crisp surface water crest with sparse horizontal sky stipples
          out[i] = dither(x, y) < ((waveY - y) < 3 ? 0.0 : 0.06) ? K : W;
        } else if (y < waveY + 3.2) {
          out[i] = K;
        } else {
          // Diagonal shimmering sunbeam shafts slicing from upper-left to bottom-right
          const diag = (x - 42) - (y - 38) * 0.72 + sway;
          const b1 = Math.abs(diag - 0) < 9.5;
          const b2 = Math.abs(diag - 28) < 12;
          const b3 = Math.abs(diag - 58) < 7;
          const depth = (y - waveY) / 72;
          let ink = 0.24 + depth * 0.34;
          // Crisp delicate horizontal water engraving lines
          if ((y % 4) === 0 && !b1 && !b2) ink += 0.14;
          if (b1 || b2 || b3) ink -= 0.24; // luminous sunbeam!
          out[i] = dither(x, y) < clamp(ink, 0.02, 0.76) ? K : W;
        }
      }
    }

    // Blit static coral reef foreground cleanly on top of water & sunbeams
    for (let i = 0; i < staticFg.length; i++) {
      if (staticFg[i]) out[i] = staticFg[i];
    }

    // Animated rising black-rimmed bubbles drifting gently upward from coral!
    target = out;
    const bubbles = [
      [58, 0.0, 3.6],
      [74, 0.28, 2.8],
      [92, 0.56, 3.2],
      [64, 0.78, 2.4],
      [104, 0.14, 2.6]
    ];
    for (let k = 0; k < bubbles.length; k++) {
      const [bx0, off, br] = bubbles[k];
      const p = (t / 48 + off) % 1;
      const by = 104 - p * 60;
      const bx = bx0 + Math.sin(p * Math.PI * 3 + k) * 3.5;
      if (by > 48 && Math.hypot(bx - cx, by - cy) < rFrame - 6) {
        layer(out, () => {
          fillEllipse(bx, by, br, br, W);
          dot(bx - br * 0.35, by - br * 0.35, W);
          if (br >= 3) dot(bx + br * 0.4, by + br * 0.4, K);
        }, 1);
      }
    }

    // Crisp circular medallion outer ink bezel rim (double-ring engraving border!)
    for (let y = 12; y < S - 12; y++) {
      for (let x = 12; x < S - 12; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > rFrame - 3 && d <= rFrame) {
          out[y * S + x] = K;
        } else if (d > rFrame - 4.8 && d <= rFrame - 3) {
          out[y * S + x] = W;
        } else if (d > rFrame - 6.0 && d <= rFrame - 4.8) {
          out[y * S + x] = K;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_reef_sunbeams_mono;
},
function(){
const straw_boater_ribbon_mono = (() => {
  // 赤いリボンのカンカン帽　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hatStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = hatStatic;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const sp = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(x, y, c);
    }
  }
  function fillPoly(pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, c);
      }
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  function strawWeave(x, y, shade) {
    // Authentic horizontal plaited straw braid pattern with alternating vertical tuck ticks!
    const row = Math.floor(y / 3);
    const off = (row & 1) * 3;
    const tick = ((x + off) % 6) === 0;
    const seam = (y % 3) === 0;
    let ink = shade;
    if (tick) ink += 0.28;
    if (seam) ink += 0.14;
    return dither(x, y) < clamp(ink, 0, 0.88) ? K : W;
  }

  function ribbonShade(x, y, lightBoost) {
    // Rich dark silk ribbon with diagonal sheen hatching
    const sheen = ((x + y) % 5) === 0 ? -0.18 : 0;
    return dither(x, y) < clamp(0.68 + sheen - lightBoost, 0.14, 0.9) ? K : W;
  }

  // Bake static straw boater hat (brim, crown, ribbon band, bow knot)
  // Soft ground shadow tucked slightly beneath brim
  layer(hatStatic, () => {
    fillEllipse(78, 122, 54, 12, (x, y) => {
      const r = Math.hypot((x - 78) / 54, (y - 122) / 12);
      return dither(x, y) < (1 - r) * 0.42 ? K : 0;
    });
  }, 0);

  // 1. Flat wide oval straw brim with double thickness edge & woven braid texture
  const cx = 75, brimY = 92;
  layer(hatStatic, () => {
    // Underside brim edge thickness
    fillEllipse(cx, brimY + 5, 62, 27, (x, y) => {
      const u = (x - cx) / 62;
      return dither(x, y) < (u > 0.1 ? 0.68 : 0.42) ? K : W;
    });
    // Main flat upper brim face
    fillEllipse(cx, brimY, 62, 26, (x, y) => {
      const u = (x - cx) / 62;
      const v = (y - brimY) / 26;
      const r = Math.hypot(u, v);
      // Cast shadow ring from crown wrapping around base
      let shade = 0.08 + (u > 0.2 ? u * 0.16 : 0) + (r > 0.86 ? 0.2 : 0);
      if (Math.hypot(u, v + 0.1) < 0.72) shade += 0.24;
      if (r < 0.93 && r > 0.87) return strawWeave(x, y, shade + 0.12);
      return strawWeave(x, y, shade);
    });
  }, 3);

  // 2. Straight-sided short cylindrical boater crown
  const crownTopY = 52;
  const crownBotY = 89;
  const crownRx = 37;
  const crownRy = 15;
  layer(hatStatic, () => {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      pts.push([cx + Math.cos(a) * crownRx, crownBotY + Math.sin(a) * crownRy]);
    }
    for (let i = 24; i >= 0; i--) {
      const a = (i / 24) * Math.PI;
      pts.push([cx + Math.cos(a) * crownRx, crownTopY + Math.sin(a) * crownRy]);
    }
    fillPoly(pts, (x, y) => {
      const u = (x - cx) / crownRx;
      const botCurve = crownBotY + Math.sqrt(Math.max(0, 1 - u * u)) * crownRy;
      const fromBot = botCurve - y;
      // Rich dark red silk ribbon wrapping lower half of crown!
      if (fromBot >= 0 && fromBot <= 18) {
        let boost = 0;
        if (u > -0.62 && u < -0.24 && fromBot > 6 && fromBot < 14) boost = 0.36; // silk specular
        if (fromBot < 2 || fromBot > 16) return K;
        return ribbonShade(x, y, boost);
      }
      // Woven sunlit straw side wall above ribbon
      let shade = 0.06 + (u > 0.15 ? (u - 0.15) * 0.36 : 0);
      if (u < -0.55) shade += 0.18;
      if (fromBot > 18 && fromBot < 21) shade += 0.2;
      return strawWeave(x, y, shade);
    });
  }, 3);

  // 3. Crisp flat oval boater top deck with concentric braided straw rows
  layer(hatStatic, () => {
    fillEllipse(cx, crownTopY, crownRx, crownRy, (x, y) => {
      const u = (x - cx) / crownRx;
      const v = (y - crownTopY) / crownRy;
      const r = Math.hypot(u, v);
      // Concentric woven straw band look!
      const ring = Math.floor(r * 5);
      let shade = 0.04 + (u > 0.25 ? 0.12 : 0) + (ring === 4 ? 0.14 : 0);
      if (r > 0.88 && r < 0.96) shade = 0.32;
      return strawWeave(x, y, shade);
    });
  }, 2);

  // 4. Plump silk ribbon bow resting on front-right side of crown!
  layer(hatStatic, () => {
    // Left bow loop
    fillPoly([[86, 87], [96, 82], [100, 91], [89, 98]], (x, y) => {
      const highlight = Math.abs((y - 88) + (x - 92) * 0.4) < 1.8 && x < 95;
      return highlight ? W : ribbonShade(x, y, 0.1);
    });
    // Right bow loop
    fillPoly([[103, 89], [116, 86], [118, 96], [105, 100]], (x, y) => {
      const highlight = Math.abs((y - 91) + (x - 110) * 0.2) < 1.7;
      return highlight ? W : ribbonShade(x, y, 0.06);
    });
    // Center knotted ribbon loop
    fillEllipse(101, 93, 5.2, 6.2, (x, y) => {
      return ribbonShade(x, y, y < 92 ? 0.24 : -0.1);
    });
  }, 2);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const w1 = Math.sin(phase) * 5.2;
    const w2 = Math.sin(phase - 0.8) * 6.5;

    out.set(hatStatic);
    target = out;

    // Animated fluttering ribbon tails draping gently down off front-right brim edge!
    // Back shorter tail
    layer(out, () => {
      const pts = [
        [103, 97],
        [111, 98],
        [117 + w1 * 0.7, 114],
        [120 + w1, 130],
        [113 + w1, 126],
        [109 + w1, 132],
        [105 + w1 * 0.6, 113]
      ];
      fillPoly(pts, (x, y) => {
        const v = (y - 97) / 35;
        return ribbonShade(x, y, v > 0.3 && v < 0.6 ? 0.18 : -0.04);
      });
    }, 2);

    // Front flowing longer tail
    layer(out, () => {
      const pts = [
        [95, 97],
        [104, 98],
        [104 + w2 * 0.5, 116],
        [106 + w2, 135],
        [99 + w2, 130],
        [94 + w2, 137],
        [91 + w2 * 0.5, 116]
      ];
      fillPoly(pts, (x, y) => {
        const midX = 98 + w2 * ((y - 97) / 38);
        const lit = Math.abs(x - (midX - 2.2)) < 1.6 && y > 105 && y < 126;
        return lit ? W : ribbonShade(x, y, 0.08);
      });
    }, 2);

    // Crisp subtle summer breeze wisp curling near left brim
    const bp = t / 48;
    if (bp < 0.62) {
      const bx = 25 + bp * 15;
      const by = 60 + Math.sin(bp * Math.PI * 2) * 3;
      if (bx < 38) {
        for (let i = 0; i < 8; i++) {
          dot(bx + i, by + Math.sin(i * 0.5) * 1.1, K);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return straw_boater_ribbon_mono;
},
function(){
const layered_iced_latte_mono = (() => {
  // 二層に分かれたアイスカフェラテ　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const glassStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = glassStatic;
  let xLo = S, yLo = S, xHi = 0, yHi = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || iy < 4 || ix > S - 5 || iy > S - 5) return;
    const val = typeof c === "function" ? c(ix, iy) : c;
    if (!val) return;
    target[iy * S + ix] = val;
    if (ix < xLo) xLo = ix;
    if (ix > xHi) xHi = ix;
    if (iy < yLo) yLo = iy;
    if (iy > yHi) yHi = iy;
  }
  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const sp = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(x, y, c);
    }
  }
  function strokeLine(x0, y0, x1, y1, c, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.6) dot(px, py, c);
      else fillEllipse(px, py, r, r, c);
    }
  }
  function fillPoly(pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, c);
      }
    }
  }
  function layer(dest, draw, thick) {
    target = scratch;
    xLo = yLo = S; xHi = yHi = 0;
    draw();
    target = dest;
    if (xHi < xLo) return;
    const minX = Math.max(2, xLo - thick), maxX = Math.min(S - 3, xHi + thick);
    const minY = Math.max(2, yLo - thick), maxY = Math.min(S - 3, yHi + thick);
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (scratch[i]) {
          dest[i] = scratch[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && scratch[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dest[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) {
      scratch.fill(0, y * S + xLo, y * S + xHi + 1);
    }
  }

  // Tapered tall iced latte glass bounds
  const topY = 44;
  const botY = 138;
  function halfW(y) {
    const t = clamp((y - topY) / (botY - topY), 0, 1);
    return 32.5 - t * 6.5;
  }

  // Bake subtle cast shadow beneath glass base
  layer(glassStatic, () => {
    fillEllipse(76, 140, 29, 4.2, (x, y) => {
      const r = Math.hypot((x - 76) / 29, (y - 140) / 4.2);
      return dither(x, y) < (1 - r) * 0.5 ? K : 0;
    });
  }, 0);

  // Bake outer glass wall contour + milk/marbled/espresso liquid layers!
  layer(glassStatic, () => {
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y);
      const xL = Math.round(76 - hw);
      const xR = Math.round(76 + hw);
      for (let x = xL; x <= xR; x++) {
        const u = (x - 76) / hw; // -1..+1
        // Thick clear glass bottom block
        if (y > 128) {
          let ink = 0.08 + (u > 0.25 ? 0.34 : 0) + (y > 134 ? 0.32 : 0);
          if (y === 131 && Math.abs(u) < 0.72) ink = 0.0;
          dot(x, y, dither(x, y) < clamp(ink, 0, 0.88) ? K : W);
          continue;
        }
        // Thick outer clear glass side walls
        if (Math.abs(u) > 0.88) {
          let ink = u > 0 ? 0.44 : 0.12;
          if (Math.abs(u) > 0.94) ink = 0.76;
          dot(x, y, dither(x, y) < ink ? K : W);
          continue;
        }
        // Top frothy foam collar above dark espresso
        if (y < 57) {
          let ink = 0.04 + (u > 0.35 ? 0.22 : 0);
          if (y > 53 && noise(x >> 1, y >> 1) > 0.65) ink += 0.22;
          dot(x, y, dither(x, y) < ink ? K : W);
          continue;
        }
        // Three luscious stratified latte layers!
        // Wave boundary for espresso-to-milk marbling
        const swirlA = 85 + Math.sin(x * 0.18 + 0.5) * 4.2 + Math.cos(x * 0.09) * 2.5;
        const swirlB = 104 + Math.cos(x * 0.15) * 4.5 + Math.sin(x * 0.23) * 2.0;
        let ink = 0;
        if (y < swirlA) {
          // Rich dark velvety espresso top layer!
          ink = 0.88 - (u < -0.25 ? 0.12 : 0);
          if (u > 0.4 && ((x + y) % 5 === 0)) ink = 0.96;
        } else if (y < swirlB) {
          // Feathered marbled espresso-and-milk blending zone
          const m = (y - swirlA) / (swirlB - swirlA);
          const plume = Math.sin(x * 0.35 + y * 0.22) * 0.18;
          ink = 0.72 * (1 - m) + 0.1 * m + plume;
        } else {
          // Clean snowy creamy milk bottom layer!
          ink = 0.03 + (u > 0.28 ? (u - 0.28) * 0.28 : 0);
          if (u < -0.7 && y > 106) ink += 0.14;
        }
        dot(x, y, dither(x, y) < clamp(ink, 0.0, 0.96) ? K : W);
      }
    }

    // Back lip ellipse of glass rim
    fillEllipse(76, topY, 32.5, 6.2, (x, y) => {
      const u = (x - 76) / 32.5, v = (y - topY) / 6.2;
      const r = Math.hypot(u, v);
      if (r > 0.84) return W;
      return dither(x, y) < 0.12 ? K : W;
    });
  }, 3);

  function drawIceCube(dest, ix, iy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const sz = 7.8;
    const corners = [
      [-sz, -sz], [sz, -sz], [sz, sz], [-sz, sz]
    ].map(([a, b]) => [ix + a * ca - b * sa, iy + a * sa + b * ca]);
    layer(dest, () => {
      fillPoly(corners, (x, y) => {
        const dx = (x - ix) * ca + (y - iy) * sa;
        const dy = -(x - ix) * sa + (y - iy) * ca;
        // Crisp crystalline translucent ice shading
        if (dx < -1 && dy < -1) return W;
        if (dx > 2.5 || dy > 2.5) return dither(x, y) < 0.36 ? K : W;
        return dither(x, y) < 0.14 ? K : W;
      });
      // Crisp bright inner facet L-edge
      strokeLine(ix - sz * 0.55 * ca + sz * 0.55 * sa, iy - sz * 0.55 * sa - sz * 0.55 * ca,
                 ix + sz * 0.3 * ca + sz * 0.55 * sa, iy + sz * 0.3 * sa - sz * 0.55 * ca, W, 0.55);
    }, 2);
  }

  function drawStraw(dest, sway) {
    // Diagonal striped barber-pole straw emerging upper-right
    const bx = 86, by = 52;
    const tx = 104 + sway, ty = 15;
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const hw = 4.2;
    const pts = [
      [bx + nx * hw, by + ny * hw],
      [tx + nx * hw, ty + ny * hw],
      [tx - nx * hw, ty - ny * hw],
      [bx - nx * hw, by - ny * hw]
    ];
    layer(dest, () => {
      fillPoly(pts, (x, y) => {
        const proj = ((x - bx) * dx + (y - by) * dy) / len;
        const side = ((x - bx) * nx + (y - by) * ny) / hw;
        const stripe = Math.floor((proj + side * 3.5) / 5.5) & 1;
        if (stripe === 1) {
          // Crisp dark red-hatched straw stripe
          return dither(x, y) < (side > 0.2 ? 0.92 : 0.72) ? K : W;
        }
        // Bright white stripe with subtle shadow side
        return dither(x, y) < (side > 0.45 ? 0.24 : 0.0) ? K : W;
      });
      fillEllipse(tx, ty, hw, 2.0, K);
      fillEllipse(tx, ty, 2.4, 1.0, W);
    }, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const bob1 = Math.sin(phase) * 2.0;
    const bob2 = Math.sin(phase + 2.1) * 1.8;
    const bob3 = Math.sin(phase + 4.0) * 1.5;
    const strawSway = Math.sin(phase) * 1.4;

    out.set(glassStatic);
    target = out;

    // Straw peeking cleanly above top rim
    drawStraw(out, strawSway);

    // Floating clinking ice cubes sitting inside the glass meniscus!
    drawIceCube(out, 61, 61 + bob1, -0.22 + Math.sin(phase) * 0.07);
    drawIceCube(out, 83, 66 + bob2, 0.25 + Math.cos(phase) * 0.06);
    drawIceCube(out, 71, 52 + bob3, 0.1 - Math.sin(phase) * 0.06);

    // Redraw crisp glass front rim & bold vertical glass specular reflection lines cleanly OVER ice!
    target = out;
    for (let x = 44; x <= 108; x++) {
      const u = (x - 76) / 32.5;
      if (Math.abs(u) > 1) continue;
      const ry = Math.round(topY + Math.sqrt(1 - u * u) * 5.8);
      dot(x, ry - 1, K);
      dot(x, ry, W);
      dot(x, ry + 1, W);
      dot(x, ry + 2, K);
    }
    // Signature crisp curved vertical white glass pane reflection slicing across dark espresso!
    for (let y = 55; y <= 122; y++) {
      const hw = halfW(y);
      const rx = Math.round(76 - hw * 0.65);
      // Black halo keeps specular legible over white milk too
      if (y > 96) {
        dot(rx - 1, y, K);
        dot(rx + 3, y, K);
      }
      dot(rx, y, W);
      dot(rx + 1, y, W);
      if (y < 98) dot(rx + 2, y, W);
    }

    // Subtle crisp condensation droplets glimmering on outer glass wall
    const drops = [[54, 96], [96, 86], [99, 108]];
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy] = drops[i];
      const slide = ((t + i * 16) % 48) / 48;
      if (slide < 0.7) {
        const yPos = dy + slide * 5;
        dot(dx, yPos - 1, K);
        dot(dx - 1, yPos, K);
        dot(dx + 1, yPos, K);
        dot(dx, yPos + 1, K);
        dot(dx, yPos, W);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return layered_iced_latte_mono;
}
]);
