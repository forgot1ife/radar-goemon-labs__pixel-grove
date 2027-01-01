window.pixelBatch("9311-mono",[
function(){
const stat_notebook_spiral_mono = (() => {
  // リングノート　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  // Crisp bookcloth cross-weave for classic blue notebook cover
  function coverTone(d, x, y) {
    const weave = ((x & 1) === 0 && (y % 4) === 0) ? 0.12 : ((y & 1) === 0 && (x % 4) === 0) ? 0.08 : -0.02;
    return bayerAt(x, y) < clamp(d + weave, 0, 1) ? 1 : 2;
  }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  function drawCircle(cx, cy, r, col) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.2;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(Math.round(cx + dx), Math.round(cy + dy), col);
      }
    }
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    // Smooth corner peel & gliding specular sheen across the blue cover
    const peelAmt = Math.max(0, Math.sin(ph)) * 12;
    const sheenX = -20 + ((t * 3.8) % 180);

    // 1. Thick back cover board peeking behind pages at right & bottom
    drawPoly([[36, 23], [134, 23], [134, 134], [36, 134]], (x, y) => {
      return bayerAt(x, y) < 0.86 ? 1 : 2;
    }, 2.4);

    // 2. Stacked crisp white ruled pages exposed along right & bottom thickness
    drawPoly([[34, 21], [131, 21], [131, 130], [34, 130]], (x, y) => {
      if (x > 121) return (x % 3 === 0) ? 1 : 2; // vertical stacked sheet edges
      if (y > 121) return (y % 3 === 0) ? 1 : 2; // bottom stacked sheet edges
      // Inside ruled page revealed when cover corner curls!
      if (y > 26 && ((y - 26) % 7 === 0)) return bayerAt(x, y) < 0.45 ? 1 : 2;
      return 2;
    }, 2.1);

    // 3. Textured front cover (with animated peeled upper-right corner cut!)
    const cut = 5 + peelAmt * 1.1;
    const cover = [
      [30, 18],
      [124 - cut, 18],
      [124, 18 + cut],
      [124, 125],
      [30, 125]
    ];

    drawPoly(cover, (x, y) => {
      const u = clamp((x - 30) / 94, 0, 1);
      const v = clamp((y - 18) / 107, 0, 1);

      // Diagonal gliding glossy sheen band
      const diag = (x - 30) + (y - 18) * 0.55;
      if (Math.abs(diag - sheenX) < 6 && u > 0.16 && u < 0.92 && v > 0.08 && v < 0.92) {
        return 2;
      }
      if (Math.abs(diag - sheenX) < 10 && u > 0.14 && u < 0.94) {
        return bayerAt(x, y) < 0.25 ? 1 : 2;
      }

      // Crisp dark binding shadow groove along spine
      if (x < 46) return coverTone(0.76, x, y);
      if (x >= 46 && x < 49) return 1; // vertical hinge crease

      // Rich mid-dark blue bookcloth shading with sunlit top-left
      let d = 0.44 + u * 0.20 + v * 0.14;
      if (v < 0.08) d -= 0.16;
      // Subtle cast shadow under curled corner flap
      if (x > 124 - cut - 14 && y < 18 + cut + 14) {
        const dd = (x - (124 - cut)) + ((18 + cut) - y);
        if (dd > -10) d += 0.26;
      }
      return coverTone(d, x, y);
    }, 2.7);

    // Bright bevel highlight edge on top & right border of cover
    strokeLine(32, 20, 122 - cut, 20, 2, 1.4);
    strokeLine(48, 22, 48, 123, 2, 1.2); // crease highlight

    // 4. Blank white rectangular title label on upper-right cover (NO TEXT!)
    drawPoly([[60, 42], [112, 42], [112, 65], [60, 65]], (x, y) => {
      if (y === 42 || y === 65) return 1;
      return 2;
    }, 2.0);
    // Crisp decorative blank divider line inside label (no text)
    strokeLine(66, 51, 106, 51, 1, 1.1);
    strokeLine(66, 58, 100, 58, 1, 1.1);
    // Subtle label shadow
    strokeLine(62, 67, 113, 67, 1, 1.4);
    strokeLine(114, 44, 114, 67, 1, 1.4);

    // 5. Animated curled corner flap peeling back (bright white underside!)
    if (cut > 5.2) {
      drawPoly([
        [124 - cut, 18],
        [124, 18 + cut],
        [124 - cut * 0.92, 18 + cut * 0.96]
      ], (x, y) => {
        const d = ((x - (124 - cut)) + (y - 18)) / (cut * 1.4 || 1);
        return bayerAt(x, y) < clamp(0.14 + (1 - d) * 0.22, 0, 0.5) ? 1 : 2;
      }, 2.2);
    }

    // 6. Punched dark holes + metallic double-loop spiral rings along left spine
    const ringCount = 9;
    for (let i = 0; i < ringCount; i++) {
      const ry = 27 + i * 11.4;
      // Dark punched binder hole inside cover edge
      drawCircle(38, ry, 3.0, 1);
      // Curved steel wire ring wrapping out to left edge
      const ringTop = ry - 2.6;
      const ringBot = ry + 2.4;
      // Bold ink ring contour
      strokeLine(18, ringTop, 37, ringTop, 1, 4.4);
      strokeLine(18, ringBot, 37, ringBot, 1, 4.0);
      strokeLine(18, ringTop, 18, ringBot, 1, 4.2);
      // Gleaming white top highlight wire
      strokeLine(19, ringTop - 0.3, 36, ringTop - 0.3, 2, 1.7);
      strokeLine(19, ringTop, 19, ringBot - 1, 2, 1.3);
      // Small specular glint dot inside hole edge
      setPx(36, Math.round(ringTop), 2);
    }

    // Small crisp sparkle near curled corner when opening
    if (peelAmt > 5) {
      const r = Math.round(3 + (peelAmt - 5) * 0.55);
      const sx = 128, sy = 19;
      for (let k = -r - 1; k <= r + 1; k++) {
        setPx(sx + k, sy - 1, 1); setPx(sx + k, sy + 1, 1);
        setPx(sx - 1, sy + k, 1); setPx(sx + 1, sy + k, 1);
      }
      for (let k = -r; k <= r; k++) {
        setPx(sx + k, sy, 2); setPx(sx, sy + k, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_notebook_spiral_mono;
},
function(){
const stat_crayon_box_mono = (() => {
  // クレヨン箱　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  // Unique 1-bit wrapper & wax style for each of the 6 crayons (Red, Orange, Yellow, Green, Blue, Purple)
  const CRAYONS = [
    { tip: 0.50, wrap: 0.40, pat: 'diag' },    // Red
    { tip: 0.28, wrap: 0.20, pat: 'dot' },     // Orange
    { tip: 0.06, wrap: 0.04, pat: 'light' },   // Yellow
    { tip: 0.54, wrap: 0.46, pat: 'horiz' },   // Green
    { tip: 0.68, wrap: 0.60, pat: 'cross' },   // Blue
    { tip: 0.80, wrap: 0.72, pat: 'solid' }    // Purple
  ];

  function drawCrayon(cx, topY, style) {
    // 1. Tapered conical wax tip
    const tipPts = [
      [cx - 3.5, topY],
      [cx + 3.5, topY],
      [cx + 7.5, topY + 21],
      [cx - 7.5, topY + 21]
    ];
    drawPoly(tipPts, (x, y) => {
      const u = clamp((x - (cx - 7.5)) / 15, 0, 1);
      // Bright cylindrical lit left stripe on wax cone so every dark tip reads sharply
      if (u > 0.18 && u < 0.38 && style.tip > 0.15) return 2;
      const d = style.tip + (u - 0.40) * 0.40;
      return bayerAt(x, y) < clamp(d, 0, 0.96) ? 1 : 2;
    }, 2.2);

    // 2. Paper wrapper cylinder body tucked inside box
    const bodyPts = [
      [cx - 8, topY + 20],
      [cx + 8, topY + 20],
      [cx + 8, topY + 62],
      [cx - 8, topY + 62]
    ];
    drawPoly(bodyPts, (x, y) => {
      const u = clamp((x - (cx - 8)) / 16, 0, 1);
      const dy = y - (topY + 20);
      // Distinct bold collar stripe at top of wrapper
      if (dy >= 4 && dy <= 7) {
        return (style.tip < 0.2) ? 1 : 2;
      }
      if (dy >= 8 && dy <= 9) return 1;
      // Bright white left specular strip along cylinder
      if (u > 0.12 && u < 0.26) return 2;
      let d = style.wrap + (u - 0.35) * 0.42;
      if (style.pat === 'diag' && ((x + y) % 5 === 0)) d += 0.28;
      if (style.pat === 'horiz' && (y % 4 === 0)) d += 0.28;
      if (style.pat === 'cross' && (((x + y) % 4 === 0) || ((x - y) % 4 === 0))) d += 0.26;
      if (style.pat === 'dot' && ((x % 3 === 0) && (y % 3 === 0))) d += 0.30;
      if (style.pat === 'light' && ((x + y) % 6 === 0)) d += 0.16;
      if (style.pat === 'solid') d += 0.12;
      return bayerAt(x, y) < clamp(d, 0, 0.96) ? 1 : 2;
    }, 2.2);

    // Clean small oval graphic emblem band on paper wrapper
    const ey = topY + 38;
    strokeLine(cx - 5, ey, cx + 5, ey, style.wrap > 0.5 ? 2 : 1, 2.6);
    strokeLine(cx - 3, ey, cx + 3, ey, style.wrap > 0.5 ? 1 : 2, 1.0);
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;

    // 1. Dark back inner wall of cardboard box (depth recess behind crayons)
    drawPoly([[20, 62], [126, 62], [126, 132], [20, 132]], (x, y) => {
      return bayerAt(x, y) < 0.88 ? 1 : 2;
    }, 2.4);

    // 2. Right angled side panel of box (3D depth perspective)
    drawPoly([[124, 62], [139, 52], [139, 121], [124, 132]], (x, y) => {
      const u = clamp((x - 124) / 15, 0, 1);
      const hatch = ((x + y) % 4 === 0) ? 0.18 : 0.0;
      return bayerAt(x, y) < 0.44 + u * 0.18 + hatch ? 1 : 2;
    }, 2.5);

    // 3. Six bouncing crayons doing a cheerful left-to-right wave!
    for (let i = 0; i < 6; i++) {
      const cx = 31 + i * 16.5;
      const wave = Math.sin(ph - i * 0.82);
      const lift = -wave * 6.5 - 3.5; // smoothly moves between y=21 and y=34
      drawCrayon(cx, 30 + lift, CRAYONS[i]);
    }

    // 4. Crisp bright yellow cardboard box front with playful scalloped top cutout
    const frontPts = [
      [18, 63],
      [27, 63],
      [42, 74],
      [58, 79],
      [73, 81],
      [88, 79],
      [104, 74],
      [118, 63],
      [126, 63],
      [126, 133],
      [18, 133]
    ];

    drawPoly(frontPts, (x, y) => {
      const u = clamp((x - 18) / 108, 0, 1);
      const v = clamp((y - 63) / 70, 0, 1);

      // Playful engraved wavy decorative stripe band across middle (NO TEXT)
      const waveY = 98 + Math.sin((x - 18) * 0.19) * 3.8;
      if (Math.abs(y - waveY) < 2.2) return 1;
      if (y > 106 && y < 118) {
        // Bold dark band across lower third for crisp graphic rhythm
        return bayerAt(x, y) < 0.62 + u * 0.18 ? 1 : 2;
      }
      if (y >= 118 && y <= 120) return 2; // bright highlight stripe

      // Luminous bright yellow cardboard front (pure white lit left, airy stipple right)
      let d = 0.02 + Math.max(0, u - 0.35) * 0.20 + Math.max(0, v - 0.72) * 0.24;
      if (v > 0.94) d += 0.36; // box base contact shade
      return bayerAt(x, y) < clamp(d, 0, 0.7) ? 1 : 2;
    }, 2.7);

    // Subtle crisp highlight lip along left scalloped cutout
    strokeLine(20, 65, 27, 65, 2, 1.5);
    strokeLine(20, 65, 20, 129, 2, 1.8);
    // Clean bottom corner seam & side fold
    strokeLine(126, 133, 139, 121, 1, 2.2);

    // Crisp small glint beside the currently highest crayon tip (never detached far away)
    const peakIdx = Math.round(((ph + Math.PI * 0.5) % (Math.PI * 2)) / 0.82) % 6;
    if (peakIdx >= 0 && peakIdx < 6) {
      const sx = 31 + peakIdx * 16.5;
      const sy = 19;
      for (let k = -3; k <= 3; k++) {
        setPx(Math.round(sx + k), sy - 1, 1); setPx(Math.round(sx + k), sy + 1, 1);
        setPx(Math.round(sx - 1), sy + k, 1); setPx(Math.round(sx + 1), sy + k, 1);
      }
      for (let k = -2; k <= 2; k++) {
        setPx(Math.round(sx + k), sy, 2); setPx(Math.round(sx), sy + k, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_crayon_box_mono;
},
function(){
const stat_scissors_blue_mono = (() => {
  // 青い工作ばさみ　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function rotPts(pts, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return pts.map(([x, y]) => {
      const dx = x - px, dy = y - py;
      return [px + dx * c - dy * s, py + dx * s + dy * c];
    });
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  function drawCircle(cx, cy, r, col) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.2;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(Math.round(cx + dx), Math.round(cy + dy), col);
      }
    }
  }

  // Carve a true transparent finger hole with crisp black rim inside plastic handle
  function carveHole(cx, cy, rx, ry, ang, pivX, pivY) {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    const rPts = rotPts(pts, pivX, pivY, ang);
    const rOutPts = rotPts(pts.map(([x, y]) => [cx + (x - cx) * 1.24, cy + (y - cy) * 1.24]), pivX, pivY, ang);
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of rOutPts) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(DIM - 5, Math.ceil(maxY)); y++) {
      for (let x = Math.max(4, Math.floor(minX)); x <= Math.min(DIM - 5, Math.ceil(maxX)); x++) {
        if (pointInPoly(x + 0.5, y + 0.5, rPts)) {
          buf[y * DIM + x] = 0; // transparent cutout!
        } else if (pointInPoly(x + 0.5, y + 0.5, rOutPts)) {
          buf[y * DIM + x] = 1; // crisp ink rim around hole
        }
      }
    }
  }

  function makeEllipse(cx, cy, rx, ry, steps = 18) {
    const pts = [];
    for (let i = 0; i < steps; i++) {
      const a = i / steps * Math.PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    // Playful smooth double snip cycle ("choki! choki!") across all 48 frames
    const open = (0.5 - 0.5 * Math.cos(ph)) * 0.34;
    const sheenU = ((t * 0.03) % 1.2) - 0.1;
    const pivX = 76, pivY = 78;

    // 1. Rear blade & lower handle (rotates clockwise when opening)
    const angA = -0.68 + open;
    const bladeA = [
      [pivX - 10, pivY - 7],
      [pivX + 58, pivY - 6],
      [pivX + 66, pivY - 1],
      [pivX + 63, pivY + 5],
      [pivX - 10, pivY + 8]
    ];
    drawPoly(rotPts(bladeA, pivX, pivY, angA), (x, y) => {
      // Crisp bright brushed steel blade with dark bevel shadow edge
      const rel = (x - pivX) * Math.sin(-angA) + (y - pivY) * Math.cos(-angA);
      if (rel > 2.5) return bayerAt(x, y) < 0.72 ? 1 : 2;
      if (rel < -2.0) return 2;
      return bayerAt(x, y) < 0.14 ? 1 : 2;
    }, 2.4);

    // Lower plastic handle arm + thumb loop
    const armA = [
      [pivX - 4, pivY - 6],
      [pivX - 28, pivY + 6],
      [pivX - 30, pivY + 18],
      [pivX - 6, pivY + 8]
    ];
    const loopA = makeEllipse(pivX - 44, pivY + 16, 22, 16, 18);
    drawPoly(rotPts(armA, pivX, pivY, angA), (x, y) => bayerAt(x, y) < 0.58 ? 1 : 2, 2.5);
    drawPoly(rotPts(loopA, pivX, pivY, angA), (x, y) => {
      const rel = (y - pivY);
      return bayerAt(x, y) < clamp(0.46 + (rel / 60) * 0.28, 0.24, 0.80) ? 1 : 2;
    }, 2.6);
    carveHole(pivX - 44, pivY + 16, 11.5, 8, angA, pivX, pivY);

    // 2. Front blade & upper handle (rotates counter-clockwise when opening)
    const angB = -0.68 - open;
    const bladeB = [
      [pivX - 10, pivY - 8],
      [pivX + 63, pivY - 5],
      [pivX + 66, pivY + 1],
      [pivX + 58, pivY + 6],
      [pivX - 10, pivY + 7]
    ];
    drawPoly(rotPts(bladeB, pivX, pivY, angB), (x, y) => {
      const rel = (x - pivX) * Math.sin(-angB) + (y - pivY) * Math.cos(-angB);
      const u = clamp(((x - pivX) * Math.cos(-angB) - (y - pivY) * Math.sin(-angB)) / 66, 0, 1);
      // Gleaming metallic sheen band running diagonally along blade
      if (Math.abs(u - sheenU) < 0.09 && rel < 1.8) return 2;
      if (rel < -2.2) return 2;
      if (rel > 2.2) return bayerAt(x, y) < 0.56 ? 1 : 2;
      return bayerAt(x, y) < 0.08 ? 1 : 2;
    }, 2.5);

    const armB = [
      [pivX - 4, pivY + 6],
      [pivX - 28, pivY - 6],
      [pivX - 30, pivY - 18],
      [pivX - 6, pivY - 8]
    ];
    const loopB = makeEllipse(pivX - 44, pivY - 16, 22, 16, 18);
    drawPoly(rotPts(armB, pivX, pivY, angB), (x, y) => bayerAt(x, y) < 0.36 ? 1 : 2, 2.5);
    drawPoly(rotPts(loopB, pivX, pivY, angB), (x, y) => {
      const rx = (x - pivX) * Math.cos(-angB) - (y - pivY) * Math.sin(-angB);
      const ry = (x - pivX) * Math.sin(-angB) + (y - pivY) * Math.cos(-angB);
      // Crisp white specular rim highlight along upper curve of plastic handle
      if (ry < -25 && rx > -52 && rx < -32) return 2;
      return bayerAt(x, y) < clamp(0.32 + (ry + 28) / 48 * 0.28, 0.14, 0.68) ? 1 : 2;
    }, 2.6);
    carveHole(pivX - 44, pivY - 16, 11.5, 8, angB, pivX, pivY);

    // 3. Central metallic pivot screw rivet
    drawCircle(pivX, pivY, 6.2, 1);
    drawCircle(pivX, pivY, 4.4, 2);
    strokeLine(pivX - 2.6, pivY - 2.0, pivX + 2.6, pivY + 2.0, 1, 1.5);
    setPx(pivX - 2, pivY + 1, 1);

    // 4. Crisp snip spark burst when blades snap closed!
    if (open < 0.045) {
      const sx = 128, sy = 36;
      strokeLine(sx + 2, sy - 6, sx + 8, sy - 11, 1, 1.6);
      strokeLine(sx + 6, sy + 2, sx + 12, sy + 4, 1, 1.6);
      strokeLine(sx - 5, sy - 9, sx - 7, sy - 15, 1, 1.4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_scissors_blue_mono;
},
function(){
const stat_stapler_red_mono = (() => {
  // 赤いホッチキス　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function rotPts(pts, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return pts.map(([x, y]) => {
      const dx = x - px, dy = y - py;
      return [px + dx * c - dy * s, py + dx * s + dy * c];
    });
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  function drawCircle(cx, cy, r, col) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.2;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(Math.round(cx + dx), Math.round(cy + dy), col);
      }
    }
  }

  function drawScene(t) {
    // Crisp snappy press cycle ("kachi!") at frames 8..22 and 32..44
    const local = t % 24;
    let press = 0;
    if (local >= 4 && local <= 9) press = (local - 4) / 5;
    else if (local > 9 && local <= 12) press = 1.0 - (local - 9) * 0.12;
    else if (local > 12 && local <= 19) press = Math.max(0, 0.64 * (1 - (local - 12) / 7));

    const pivX = 33, pivY = 92;
    const ang = press * 0.21;

    // 1. Dark rubberized bottom base mat (3/4 perspective slab)
    drawPoly([[16, 114], [136, 114], [139, 121], [130, 125], [22, 125], [16, 121]], (x, y) => {
      if (y > 120) return 1;
      return bayerAt(x, y) < 0.88 ? 1 : 2;
    }, 2.4);

    // 2. Red painted lower base frame
    drawPoly([[17, 94], [135, 96], [137, 114], [17, 114]], (x, y) => {
      const v = clamp((y - 94) / 20, 0, 1);
      const u = clamp((x - 17) / 120, 0, 1);
      if (v < 0.16) return 2; // top red lip highlight
      return bayerAt(x, y) < clamp(0.46 + v * 0.30 + u * 0.14, 0.3, 0.90) ? 1 : 2;
    }, 2.6);

    // 3. Gleaming silver metal anvil plate recessed in top of base
    drawPoly([[32, 92], [129, 93], [131, 98], [32, 98]], (x, y) => {
      if (x > 106 && x < 121) return bayerAt(x, y) < 0.45 ? 1 : 2; // recessed crimping groove
      return bayerAt(x, y) < 0.08 ? 1 : 2;
    }, 1.8);
    // Staple anvil slot ticks
    strokeLine(111, 95, 119, 95, 1, 1.5);

    // 4. Inner chrome steel staple magazine channel (rotates half-way with cover)
    const railAng = ang * 0.52;
    const railPts = [
      [34, 72], [128, 72], [128, 86], [34, 86]
    ];
    drawPoly(rotPts(railPts, pivX, pivY, railAng), (x, y) => {
      const rx = (x - pivX) * Math.cos(-railAng) - (y - pivY) * Math.sin(-railAng) + pivX;
      const ry = (x - pivX) * Math.sin(-railAng) + (y - pivY) * Math.cos(-railAng) + pivY;
      // Sleek horizontal chrome grooves + shiny top band
      if (ry < 75) return 2;
      if (ry > 82) return bayerAt(x, y) < 0.72 ? 1 : 2;
      return ((Math.round(rx) % 6 === 0) && ry > 76) ? 1 : (bayerAt(x, y) < 0.16 ? 1 : 2);
    }, 2.3);

    // 5. Rear metallic hinge housing
    drawPoly([[18, 74], [38, 74], [38, 100], [18, 100]], (x, y) => {
      const v = clamp((y - 74) / 26, 0, 1);
      return bayerAt(x, y) < 0.52 + v * 0.25 ? 1 : 2;
    }, 2.4);
    drawCircle(33, 92, 4.4, 1);
    drawCircle(33, 92, 2.5, 2);

    // 6. Sculpted rounded RED glossy top arm cover (dramatic white woodcut specular band!)
    const topArm = [
      [19, 76],
      [25, 58],
      [42, 44],
      [74, 34],
      [108, 35],
      [130, 44],
      [136, 56],
      [134, 72],
      [34, 72],
      [22, 82]
    ];
    drawPoly(rotPts(topArm, pivX, pivY, ang), (x, y) => {
      const rx = (x - pivX) * Math.cos(-ang) - (y - pivY) * Math.sin(-ang) + pivX;
      const ry = (x - pivX) * Math.sin(-ang) + (y - pivY) * Math.cos(-ang) + pivY;
      const u = clamp((rx - 19) / 117, 0, 1);
      const crownY = 34 + Math.pow((rx - 86) / 62, 2) * 28;
      const distTop = ry - crownY;

      // Sweeping pure-WHITE glossy plastic specular highlight!
      if (distTop > 4.5 && distTop < 11.5 && u > 0.14 && u < 0.80) {
        return 2;
      }
      if (distTop >= 11.5 && distTop < 15.0 && u > 0.16 && u < 0.72) {
        return bayerAt(x, y) < 0.25 ? 1 : 2;
      }
      // Deep underside shadow band
      if (ry > 63) {
        return bayerAt(x, y) < 0.78 ? 1 : 2;
      }
      // Smooth mid-dark red lacquer engraved shading
      let d = 0.44 + (distTop / 36) * 0.28 + Math.max(0, u - 0.65) * 0.28;
      return bayerAt(x, y) < clamp(d, 0.20, 0.90) ? 1 : 2;
    }, 2.7);

    // Subtle crisp metallic tip rim peeking under nose
    const nose = rotPts([[124, 69], [134, 69], [133, 74], [124, 74]], pivX, pivY, ang);
    drawPoly(nose, () => 2, 1.5);

    // Crisp click/snap radial motion ticks when stapler clicks down!
    if (press > 0.78) {
      strokeLine(126, 28, 132, 22, 1, 1.8);
      strokeLine(134, 38, 142, 35, 1, 1.8);
      strokeLine(116, 24, 118, 17, 1, 1.5);
      // Little white spark at anvil mouth
      strokeLine(133, 84, 140, 84, 1, 1.6);
      strokeLine(132, 91, 138, 95, 1, 1.4);
    }

    // Ground ink shadow line ticks
    strokeLine(19, 129, 135, 129, 1, 1.5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_stapler_red_mono;
},
function(){
const stat_pen_case_zip_mono = (() => {
  // ファスナー筆箱　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  function drawCircle(cx, cy, r, col) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.2;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(Math.round(cx + dx), Math.round(cy + dy), col);
      }
    }
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    const pullSway = Math.sin(ph) * 0.34;
    const penWiggle = Math.sin(ph - 0.6) * 1.8;

    // 1. Dark back lining of the slightly unzipped pouch opening
    drawPoly([
      [25, 58], [62, 54], [116, 54], [129, 64], [125, 82], [25, 82]
    ], (x, y) => bayerAt(x, y) < 0.88 ? 1 : 2, 2.3);

    // 2. Peeking yellow wooden pencil (bright sunlit barrel + wood cone + lead tip)
    const pShiftX = penWiggle * 0.5;
    // Pencil hexagonal body
    drawPoly([
      [81 + pShiftX, 82],
      [96 + pShiftX, 82],
      [105 + pShiftX, 34],
      [90 + pShiftX, 34]
    ], (x, y) => {
      const mid = 93 + pShiftX + (82 - y) * 0.18;
      if (x < mid - 2) return 2; // bright lit facet
      if (x > mid + 2) return bayerAt(x, y) < 0.36 ? 1 : 2;
      return bayerAt(x, y) < 0.12 ? 1 : 2;
    }, 2.3);
    // Sharpened wooden cone
    drawPoly([
      [90 + pShiftX, 35],
      [105 + pShiftX, 35],
      [101 + pShiftX, 20]
    ], (x, y) => {
      const grain = ((x + y) % 5 === 0) ? 0.18 : 0.0;
      return bayerAt(x, y) < 0.14 + grain ? 1 : 2;
    }, 2.2);
    // Crisp dark graphite tip
    drawPoly([
      [98 + pShiftX, 25],
      [103 + pShiftX, 25],
      [101 + pShiftX, 18]
    ], () => 1, 1.0);
    // Pencil wood scallop lines
    strokeLine(95 + pShiftX, 80, 102 + pShiftX, 36, 1, 1.2);
    strokeLine(86 + pShiftX, 80, 94 + pShiftX, 36, 1, 1.2);

    // 3. Peeking red sleek ballpoint pen (rich darker engraved barrel + gleaming clip)
    const rShiftX = -penWiggle * 0.4;
    drawPoly([
      [103 + rShiftX, 82],
      [118 + rShiftX, 82],
      [131 + rShiftX, 40],
      [118 + rShiftX, 35]
    ], (x, y) => {
      const u = clamp((x - (103 + rShiftX + (82 - y) * 0.35)) / 15, 0, 1);
      if (u > 0.16 && u < 0.32) return 2; // crisp glossy pen highlight
      return bayerAt(x, y) < 0.56 + u * 0.22 ? 1 : 2;
    }, 2.3);
    // Rounded pen cap top dome + clip
    drawPoly([
      [118 + rShiftX, 36],
      [131 + rShiftX, 40],
      [132 + rShiftX, 32],
      [123 + rShiftX, 28]
    ], (x, y) => bayerAt(x, y) < 0.48 ? 1 : 2, 2.2);
    // Metallic pen clip running along barrel
    strokeLine(125 + rShiftX, 35, 117 + rShiftX, 60, 1, 3.2);
    strokeLine(125 + rShiftX, 35, 117 + rShiftX, 60, 2, 1.3);

    // 4. Main plump rounded canvas fabric pencil pouch (front overlapping lower pens!)
    const pouch = [
      [21, 70],
      [27, 59],
      [66, 56],
      [100, 62],
      [128, 70],
      [132, 84],
      [130, 112],
      [121, 125],
      [30, 125],
      [20, 113],
      [18, 86]
    ];

    drawPoly(pouch, (x, y) => {
      const u = clamp((x - 18) / 114, 0, 1);
      const v = clamp((y - 56) / 69, 0, 1);

      // Soft light-blue cotton canvas weave
      const weave = ((x + y) % 5 === 0) ? 0.08 : -0.02;
      let d = 0.20 + u * 0.18 + v * 0.20 + weave;
      // Bright airy top sunlit shoulder
      if (v < 0.24 && u < 0.65) d -= 0.12;
      // Deeper rounded underside shadow near bottom seam
      if (v > 0.78) d += (v - 0.78) * 1.1;
      // Stitched corner darts shadow
      if ((u < 0.14 || u > 0.86) && v > 0.74) d += 0.18;
      // Horizontal zipper tape band slightly below upper lip
      const zipY = 64 + Math.max(0, u - 0.3) * 10;
      if (Math.abs(y - zipY) < 4.5 && x < 126) {
        return bayerAt(x, y) < 0.62 ? 1 : 2;
      }
      return bayerAt(x, y) < clamp(d, 0.02, 0.85) ? 1 : 2;
    }, 2.8);

    // Bright upper curve fabric edge highlight
    strokeLine(28, 61, 64, 58, 2, 1.5);
    // Subtle lower pocket gusset stitch seam dashes
    strokeLine(25, 115, 125, 115, 1, 1.5);
    for (let sx = 32; sx <= 118; sx += 7) {
      setPx(sx, 113, 2); setPx(sx + 1, 113, 2);
    }

    // 5. Crisp alternating metallic zipper teeth along closed left-center seam
    for (let zx = 25; zx < 73; zx += 5) {
      const zy = 64 + Math.max(0, (zx - 55) * 0.15);
      drawPoly([[zx, zy - 2], [zx + 3, zy - 2], [zx + 3, zy + 2], [zx, zy + 2]], () => 2, 0.8);
    }
    // Open curved zipper lip along right side showing dark interior
    strokeLine(74, 67, 125, 74, 1, 2.2);
    for (let zx = 76; zx < 124; zx += 6) {
      const zy = 67 + (zx - 74) * 0.14;
      setPx(zx, Math.round(zy), 2);
    }

    // 6. Sculpted metal zipper slider + gently swinging pull-tab pendulum!
    const sx = 72, sy = 67;
    drawPoly([[sx - 5, sy - 4], [sx + 5, sy - 4], [sx + 5, sy + 5], [sx - 5, sy + 5]], () => 2, 1.8);
    drawCircle(sx, sy + 1, 2.0, 1);

    // Swaying pull-tab hanging smoothly beneath slider
    const tabLen = 22;
    const tx = sx + Math.sin(pullSway) * tabLen;
    const ty = sy + 4 + Math.cos(pullSway) * tabLen;
    const px = -Math.cos(pullSway);
    const py = Math.sin(pullSway);
    const tabPts = [
      [sx + px * 3, sy + 4 + py * 3],
      [sx - px * 3, sy + 4 - py * 3],
      [tx - px * 5, ty - py * 5],
      [tx + px * 5, ty + py * 5]
    ];
    drawPoly(tabPts, (x, y) => bayerAt(x, y) < 0.12 ? 1 : 2, 2.2);
    // Cutout hole inside pull-tab tip
    drawCircle(sx + (tx - sx) * 0.68, sy + 4 + (ty - (sy + 4)) * 0.68, 2.1, 1);

    // Crisp metallic glint sparkle on zipper slider
    const gl = Math.sin(ph * 2);
    if (gl > 0.35) {
      const r = Math.round(2 + gl * 3.5);
      for (let k = -r; k <= r; k++) {
        setPx(sx + 6 + k, sy - 5, 2); setPx(sx + 6, sy - 5 + k, 2);
        setPx(sx + 6 + k, sy - 6, 1); setPx(sx + 6 + k, sy - 4, 1);
      }
    }
    // Ground contact shadow line ticks
    strokeLine(26, 128, 124, 128, 1, 1.4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_pen_case_zip_mono;
},
function(){
const stat_whiteboard_mini_mono = (() => {
  // ミニホワイトボード　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  function drawCircle(cx, cy, r, col) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.2;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(Math.round(cx + dx), Math.round(cy + dy), col);
      }
    }
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    // Gliding diagonal light sheen smoothly sweeping across the blank board face!
    const sweepPos = -30 + ((t * 4.2) % 200);

    // 1. Sturdy splayed metal tabletop stand legs & cross-brace
    drawPoly([[32, 102], [41, 102], [32, 129], [23, 129]], (x, y) => {
      return bayerAt(x, y) < 0.34 ? 1 : 2;
    }, 2.4);
    drawPoly([[115, 102], [124, 102], [133, 129], [124, 129]], (x, y) => {
      return bayerAt(x, y) < 0.48 ? 1 : 2;
    }, 2.4);
    // Horizontal lower support crossbar
    drawPoly([[31, 122], [125, 122], [125, 127], [31, 127]], (x, y) => {
      if (y < 124) return 2;
      return bayerAt(x, y) < 0.56 ? 1 : 2;
    }, 2.0);
    // Rounded dark rubberized feet pads
    drawPoly([[17, 128], [39, 128], [39, 134], [17, 134]], (x, y) => bayerAt(x, y) < 0.88 ? 1 : 2, 2.2);
    drawPoly([[117, 128], [139, 128], [139, 134], [117, 134]], (x, y) => bayerAt(x, y) < 0.88 ? 1 : 2, 2.2);
    // Crisp white ground reflection ticks
    strokeLine(19, 129, 34, 129, 2, 1.0);
    strokeLine(119, 129, 134, 129, 2, 1.0);

    // 2. Rounded white aluminum outer board frame
    const frame = [
      [25, 21],
      [131, 21],
      [137, 27],
      [137, 101],
      [131, 107],
      [25, 107],
      [19, 101],
      [19, 27]
    ];
    drawPoly(frame, (x, y) => {
      const u = clamp((x - 19) / 118, 0, 1);
      const v = clamp((y - 21) / 86, 0, 1);
      // Clean crisp white bevel on top/left, airy mid-tone shadow along right/bottom
      if (v > 0.90 || u > 0.94) return bayerAt(x, y) < 0.44 ? 1 : 2;
      if (v < 0.08 || u < 0.06) return 2;
      return bayerAt(x, y) < 0.14 ? 1 : 2;
    }, 2.8);

    // Subtle crisp corner joints on metal frame
    drawCircle(24, 26, 2.0, 1);
    drawCircle(132, 26, 2.0, 1);
    drawCircle(24, 102, 2.0, 1);
    drawCircle(132, 102, 2.0, 1);

    // 3. Gleaming blank porcelain whiteboard inner panel (NO TEXT!)
    drawPoly([[27, 29], [129, 29], [129, 98], [27, 98]], (x, y) => {
      const u = clamp((x - 27) / 102, 0, 1);
      const v = clamp((y - 29) / 69, 0, 1);

      // Subtle inner recessed frame shadow along top & left lip
      if (v < 0.06 || u < 0.03) return bayerAt(x, y) < 0.24 ? 1 : 2;

      // Sweeping glossy diagonal light ribbon visible clearly in 1-bit B&W!
      // Create airy light-gray band framing pure paper white gleam so the sweep pops cleanly!
      const diag = (x - 27) + (y - 29) * 0.72;
      const dSweep = Math.abs(diag - sweepPos);
      if (dSweep < 7) return 2; // razor-clean pure white sheen center
      if (dSweep >= 7 && dSweep < 15) return bayerAt(x, y) < 0.10 ? 1 : 2;
      if (dSweep >= 15 && dSweep < 17) return bayerAt(x, y) < 0.26 ? 1 : 2;

      // Delicate subtle porcelain shadow along right/bottom edge only
      if (u > 0.92 && v > 0.12) return bayerAt(x, y) < 0.10 ? 1 : 2;
      if (v > 0.92) return bayerAt(x, y) < 0.12 ? 1 : 2;
      return 2; // crisp snowy white board surface
    }, 2.2);

    // 4. Sturdy front aluminum marker tray + cast underside shadow
    drawPoly([[23, 105], [133, 105], [133, 111], [23, 111]], (x, y) => bayerAt(x, y) < 0.80 ? 1 : 2, 0);
    drawPoly([[18, 99], [138, 99], [138, 106], [18, 106]], (x, y) => {
      if (y <= 100) return 2;
      return bayerAt(x, y) < 0.26 + ((y - 99) / 7) * 0.22 ? 1 : 2;
    }, 2.5);
    strokeLine(20, 101, 136, 101, 2, 1.4);

    // 5. Little felt-backed whiteboard eraser resting on left tray
    drawPoly([[32, 91], [59, 91], [59, 99], [32, 99]], (x, y) => {
      if (y >= 95) return bayerAt(x, y) < 0.84 ? 1 : 2; // dark felt pad bottom
      if (y <= 92) return 2; // bright wood handle top
      return bayerAt(x, y) < 0.34 ? 1 : 2;
    }, 2.1);

    // 6. Sleek blue capped whiteboard marker resting on right tray
    drawPoly([[72, 93], [110, 93], [110, 99], [72, 99]], (x, y) => {
      if (y <= 94) return 2;
      return bayerAt(x, y) < 0.14 ? 1 : 2;
    }, 2.0);
    // Dark blue marker cap on right end
    drawPoly([[106, 92], [123, 92], [123, 99], [106, 99]], (x, y) => {
      if (y <= 93) return 2;
      return bayerAt(x, y) < 0.62 ? 1 : 2;
    }, 2.0);
    // Tiny marker rear plug
    drawPoly([[69, 94], [73, 94], [73, 98], [69, 98]], () => 1, 1.2);

    // Crisp twinkle star on upper-left aluminum frame corner in sync with sheen sweep
    const gl = Math.sin(ph);
    if (gl > 0.35) {
      const r = Math.round(2 + gl * 4);
      const sx = 35, sy = 36;
      for (let k = -r - 1; k <= r + 1; k++) {
        setPx(sx + k, sy - 1, 1); setPx(sx + k, sy + 1, 1);
        setPx(sx - 1, sy + k, 1); setPx(sx + 1, sy + k, 1);
      }
      for (let k = -r; k <= r; k++) {
        setPx(sx + k, sy, 2); setPx(sx, sy + k, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_whiteboard_mini_mono;
},
function(){
const stat_memo_pad_ring_mono = (() => {
  // 卓上メモ帳　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  function drawCircle(cx, cy, r, col) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.2;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(Math.round(cx + dx), Math.round(cy + dy), col);
      }
    }
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    // Gentle fluttering top memo page curling smoothly upward!
    const curl = (0.5 - 0.5 * Math.cos(ph)) * 18;

    // 1. Sturdy red textured backing cover framing the upright memo pad
    drawPoly([
      [28, 28], [116, 28], [119, 134], [25, 134]
    ], (x, y) => {
      const u = clamp((x - 25) / 94, 0, 1);
      const weave = ((x + y) % 4 === 0) ? 0.10 : 0.0;
      if (x < 34) return bayerAt(x, y) < 0.44 ? 1 : 2;
      return bayerAt(x, y) < clamp(0.56 + u * 0.16 + weave, 0.35, 0.88) ? 1 : 2;
    }, 2.7);
    // Crisp white outer bevel highlight on red cover
    strokeLine(30, 30, 30, 131, 2, 1.3);

    // 2. Stacked white ruled pages base (visible beneath curling top sheet)
    drawPoly([
      [35, 34], [109, 34], [111, 126], [33, 126]
    ], (x, y) => {
      // Stacked bottom paper edge thickness
      if (y > 120) return (y % 2 === 0) ? 1 : 2;
      // Crisp horizontal ruled lines (NO TEXT)
      if (y > 46 && (y - 46) % 10 === 0 && x > 38 && x < 106) {
        return bayerAt(x, y) < 0.52 ? 1 : 2;
      }
      // Subtle cast shadow under curling sheet
      if (y > 118 - curl * 1.4) {
        return bayerAt(x, y) < 0.28 ? 1 : 2;
      }
      return 2;
    }, 2.2);

    // 3. Fluttering top ruled memo page curling gracefully up at bottom edge!
    const liftY = 120 - curl;
    const flutterL = 33 - curl * 0.15;
    const flutterR = 110 + curl * 0.25;
    const topSheet = [
      [35, 34],
      [109, 34],
      [flutterR, liftY - curl * 0.35],
      [109 - curl * 0.2, liftY],
      [flutterL + curl * 0.1, liftY - curl * 0.08]
    ];
    drawPoly(topSheet, (x, y) => {
      const v = clamp((y - 34) / ((liftY - 34) || 1), 0, 1);
      // Soft crease shading near curling lip
      if (v > 0.85) return bayerAt(x, y) < (v - 0.85) * 1.8 ? 1 : 2;
      // Crisp horizontal ruling lines + left margin line (NO TEXT)
      if (x === 45 && y > 40) return bayerAt(x, y) < 0.32 ? 1 : 2;
      if (y > 45 && (y - 45) % 10 === 0 && x > 39 && x < 104) {
        return bayerAt(x, y) < 0.42 ? 1 : 2;
      }
      return 2;
    }, 2.1);

    // Slight bright curling page back-lip underside when lifted high
    if (curl > 3.5) {
      drawPoly([
        [flutterL + 4, liftY - curl * 0.08],
        [flutterR - 2, liftY - curl * 0.35],
        [106, liftY + 2],
        [38, liftY + 2]
      ], (x, y) => bayerAt(x, y) < 0.16 ? 1 : 2, 1.5);
    }

    // 4. Shiny metallic spiral double-loop ring coils binding the top spine
    for (let i = 0; i < 8; i++) {
      const rx = 38 + i * 9.5;
      // Punched dark binder hole inside cover top
      drawCircle(rx, 37, 2.7, 1);
      // Wire coil rising to top edge
      strokeLine(rx, 19, rx, 36, 1, 4.4);
      strokeLine(rx - 0.6, 20, rx - 0.6, 35, 2, 1.5);
      setPx(Math.round(rx + 1), 22, 2);
    }

    // 5. Short hexagonal wooden yellow pencil resting diagonally at lower right!
    const pencilBob = Math.sin(ph - 0.8) * 1.2;
    // Eraser dome at top-right end
    drawPoly([
      [123, 74 + pencilBob],
      [133, 81 + pencilBob],
      [128, 88 + pencilBob],
      [118, 81 + pencilBob]
    ], (x, y) => bayerAt(x, y) < 0.24 ? 1 : 2, 2.2);
    // Silver metal ferrule collar
    drawPoly([
      [118, 80 + pencilBob],
      [129, 87 + pencilBob],
      [124, 94 + pencilBob],
      [113, 87 + pencilBob]
    ], (x, y) => ((y % 3 === 0) ? 1 : 2), 2.1);
    // Bright yellow hexagonal pencil barrel
    drawPoly([
      [113, 86 + pencilBob],
      [124, 94 + pencilBob],
      [105, 121 + pencilBob],
      [94, 113 + pencilBob]
    ], (x, y) => {
      // Three distinct facets so hexagonal shaft reads sharply in 1-bit!
      const dx = (x - 109) * 0.8 + (y - (103 + pencilBob)) * 0.56;
      if (dx < -2) return 2; // sunlit bright facet
      if (dx > 2.5) return bayerAt(x, y) < 0.44 ? 1 : 2; // shaded facet
      return bayerAt(x, y) < 0.12 ? 1 : 2;
    }, 2.3);
    // Sharpened wooden cone
    drawPoly([
      [94, 113 + pencilBob],
      [105, 121 + pencilBob],
      [91, 130 + pencilBob]
    ], (x, y) => bayerAt(x, y) < 0.14 ? 1 : 2, 2.1);
    // Sharp dark graphite tip
    drawPoly([
      [92, 125 + pencilBob],
      [96, 128 + pencilBob],
      [89, 131 + pencilBob]
    ], () => 1, 1.0);
    // Crisp center facet ridge line
    strokeLine(118, 91 + pencilBob, 99, 117 + pencilBob, 1, 1.1);

    // Subtle crisp paper-flutter motion arc at bottom-left
    if (curl > 10) {
      strokeLine(22, 114, 24, 122, 1, 1.4);
      strokeLine(18, 118, 19, 124, 1, 1.1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_memo_pad_ring_mono;
},
function(){
const stat_stamp_seal_mono = (() => {
  // 木のスタンプ　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  // Curved turned-wood engraving shader
  function woodTone(d, x, y, cx) {
    const curve = Math.sin((y * 0.25) + Math.abs(x - cx) * 0.08) * 0.09;
    const grain = ((Math.round(y + Math.abs(x - cx) * 0.14) % 5) === 0) ? 0.14 : -0.02;
    return bayerAt(x, y) < clamp(d + curve + grain, 0, 0.94) ? 1 : 2;
  }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  function drawSpark(cx, cy, r) {
    const x = Math.round(cx), y = Math.round(cy), ri = Math.round(r);
    if (ri < 2) return;
    for (let i = -ri - 1; i <= ri + 1; i++) {
      setPx(x + i, y - 1, 1); setPx(x + i, y + 1, 1);
      setPx(x - 1, y + i, 1); setPx(x + 1, y + i, 1);
    }
    for (let i = -ri; i <= ri; i++) {
      setPx(x + i, y, 2); setPx(x, y + i, 2);
    }
  }

  function makeStar(cx, cy, outerR, innerR) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 === 0 ? outerR : innerR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62]);
    }
    return pts;
  }

  function drawScene(t) {
    // Playful bouncy stamp hop ("pon!") twice per 48-frame cycle
    const local = t % 24;
    let lift = 0;
    if (local < 8) lift = Math.sin(local / 8 * Math.PI) * 10;
    else if (local >= 8 && local < 12) lift = -Math.sin((local - 8) / 4 * Math.PI) * 1.5;

    const cx = 64;
    const baseY = 109 - lift;

    // 1. Subtle ground contact shadow under bouncing stamp
    const shScale = clamp(1.0 - lift * 0.025, 0.72, 1.0);
    const shW = 40 * shScale;
    drawPoly([
      [cx - shW, 111], [cx + shW, 111], [cx + shW + 4, 116], [cx - shW - 4, 116]
    ], (x, y) => bayerAt(x, y) < 0.35 * shScale ? 1 : 2, 0);

    // 2. Red rubber ink die cushion at bottom rim of wooden stamp
    drawPoly([
      [cx - 39, baseY - 12],
      [cx + 39, baseY - 12],
      [cx + 40, baseY - 3],
      [cx + 35, baseY],
      [cx - 35, baseY],
      [cx - 40, baseY - 3]
    ], (x, y) => {
      const u = clamp((x - (cx - 40)) / 80, 0, 1);
      if (y <= baseY - 10) return 2;
      return bayerAt(x, y) < clamp(0.68 + u * 0.24, 0.5, 0.96) ? 1 : 2;
    }, 2.5);

    // 3. Stepped wooden block mount base (warm wood grain engraving)
    drawPoly([
      [cx - 36, baseY - 26],
      [cx + 36, baseY - 26],
      [cx + 41, baseY - 11],
      [cx - 41, baseY - 11]
    ], (x, y) => {
      const u = clamp((x - (cx - 41)) / 82, 0, 1);
      const v = clamp((y - (baseY - 26)) / 15, 0, 1);
      if (u < 0.22 && v < 0.45) return woodTone(0.08, x, y, cx);
      return woodTone(0.22 + u * 0.38 + v * 0.14, x, y, cx);
    }, 2.7);
    strokeLine(cx - 34, baseY - 24, cx + 10, baseY - 24, 2, 1.4);

    // Curved upper wooden bevel collar
    drawPoly([
      [cx - 29, baseY - 35],
      [cx + 29, baseY - 35],
      [cx + 37, baseY - 25],
      [cx - 37, baseY - 25]
    ], (x, y) => {
      const u = clamp((x - (cx - 37)) / 74, 0, 1);
      return woodTone(0.14 + u * 0.34, x, y, cx);
    }, 2.6);

    // 4. Sculpted lathe-turned wooden knob handle neck + bulbous sphere!
    const neck = [
      [cx - 12, baseY - 58],
      [cx + 12, baseY - 58],
      [cx + 17, baseY - 34],
      [cx - 17, baseY - 34]
    ];
    drawPoly(neck, (x, y) => {
      const u = clamp((x - (cx - 17)) / 34, 0, 1);
      const v = clamp((y - (baseY - 58)) / 24, 0, 1);
      let d = 0.22 + u * 0.44;
      if (v < 0.25) d += 0.24; // deep neck shadow tucked under knob!
      return woodTone(d, x, y, cx);
    }, 2.5);

    // Spherical bulbous handle knob with lush 1-bit curved wood grain
    const knobPts = [];
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * Math.PI * 2;
      knobPts.push([cx + Math.cos(a) * 23, (baseY - 68) + Math.sin(a) * 21]);
    }
    drawPoly(knobPts, (x, y) => {
      const nx = (x - cx) / 23;
      const ny = (y - (baseY - 68)) / 21;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const light = clamp(-0.48 * nx - 0.56 * ny + 0.67 * nz, 0, 1);
      // Crisp bright sunlit highlight patch on upper-left wooden dome
      if (light > 0.84) return 2;
      const d = (1 - light) * 0.78;
      return woodTone(d, x, y, cx);
    }, 2.8);

    // Subtle crisp wooden highlight glint on knob
    strokeLine(cx - 12, baseY - 78, cx - 5, baseY - 82, 2, 1.8);

    // 5. Crisp stamped red STAR impression resting on the ground at bottom-right!
    const starPulse = local >= 8 && local < 18 ? 1.10 : 1.0;
    const starPts = makeStar(117, 124, 21 * starPulse, 9.5 * starPulse);
    drawPoly(starPts, (x, y) => {
      // Classic slightly stippled rubber-stamp ink texture
      const stipple = ((x + y) & 1) === 0 ? 0.14 : -0.06;
      return bayerAt(x, y) < 0.56 + stipple ? 1 : 2;
    }, 2.2);
    // Tiny bright inner star rim detail
    drawPoly(makeStar(117, 124, 10 * starPulse, 4.5 * starPulse), (x, y) => bayerAt(x, y) < 0.24 ? 1 : 2, 0);

    // Cheerful sparkle popping right off the fresh star stamp!
    if (local >= 7 && local < 18) {
      const sp = 1 - Math.abs(local - 12) / 6;
      drawSpark(132, 106, Math.round(2 + sp * 5));
      drawSpark(96, 134, Math.round(2 + sp * 3.5));
    }
    // Crisp bounce line ticks under stamp when landing
    if (local >= 7 && local <= 11) {
      strokeLine(19, 104, 25, 101, 1, 1.5);
      strokeLine(103, 104, 109, 101, 1, 1.5);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_stamp_seal_mono;
},
function(){
const stat_compass_draw_mono = (() => {
  // 学習用コンパス　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function rotPts(pts, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return pts.map(([x, y]) => {
      const dx = x - px, dy = y - py;
      return [px + dx * c - dy * s, py + dx * s + dy * c];
    });
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  function drawCircle(cx, cy, r, col) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.2;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(Math.round(cx + dx), Math.round(cy + dy), col);
      }
    }
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    // Gentle compass rocking/arcing swing while legs subtly open & close
    const tilt = Math.sin(ph) * 0.12;
    const spread = 0.24 + Math.sin(ph) * 0.06;

    const pivX = 76, pivY = 47;

    // 1. Delicate dotted drafted compass arc drawn beneath needle & pencil tip!
    const arcCount = 16;
    const sweepEnd = Math.floor(((t / 48) * arcCount) % arcCount);
    for (let i = 0; i <= arcCount; i++) {
      const a = 0.22 + i / arcCount * 2.55;
      const ax = 78 + Math.cos(a) * 44;
      const ay = 123 + Math.sin(a) * 12;
      if (i <= sweepEnd || i % 2 === 0) {
        drawCircle(ax, ay, i === sweepEnd ? 2.2 : 1.3, 1);
      }
    }

    // 2. Left silver metallic needle leg
    const angL = tilt + spread;
    const legL = [
      [pivX - 6, pivY + 2],
      [pivX + 6, pivY + 2],
      [pivX + 4, pivY + 64],
      [pivX - 4, pivY + 64]
    ];
    drawPoly(rotPts(legL, pivX, pivY, angL), (x, y) => {
      const c = Math.cos(-angL), s = Math.sin(-angL);
      const lx = (x - pivX) * c - (y - pivY) * s;
      // Sleek beveled metal leg: bright left face, darker right face
      if (lx < -1) return 2;
      return bayerAt(x, y) < 0.44 ? 1 : 2;
    }, 2.4);

    // Sharp steel needle point tip
    const needle = [
      [pivX - 2.6, pivY + 63],
      [pivX + 2.6, pivY + 63],
      [pivX, pivY + 79]
    ];
    drawPoly(rotPts(needle, pivX, pivY, angL), () => 1, 1.4);

    // 3. Right silver leg + pencil clamp holding a short hexagonal yellow pencil
    const angR = tilt - spread;
    const legR = [
      [pivX - 6, pivY + 2],
      [pivX + 6, pivY + 2],
      [pivX + 6, pivY + 54],
      [pivX - 5, pivY + 54]
    ];
    drawPoly(rotPts(legR, pivX, pivY, angR), (x, y) => {
      const c = Math.cos(-angR), s = Math.sin(-angR);
      const lx = (x - pivX) * c - (y - pivY) * s;
      if (lx < 0) return 2;
      return bayerAt(x, y) < 0.56 ? 1 : 2;
    }, 2.4);

    // Short yellow wooden pencil clamped vertically along lower-right leg
    const pPts = [
      [pivX + 3, pivY + 18],
      [pivX + 14, pivY + 18],
      [pivX + 14, pivY + 64],
      [pivX + 3, pivY + 64]
    ];
    drawPoly(rotPts(pPts, pivX, pivY, angR), (x, y) => {
      const c = Math.cos(-angR), s = Math.sin(-angR);
      const lx = (x - pivX) * c - (y - pivY) * s;
      const ly = (x - pivX) * s + (y - pivY) * c;
      if (ly < pivY - pivY + 25) return bayerAt(x, y) < 0.44 ? 1 : 2; // eraser cap
      if (ly < 29) return 1; // dark ferrule collar
      if (lx < 7.5) return 2;
      return bayerAt(x, y) < 0.28 ? 1 : 2;
    }, 2.3);
    // Wooden sharpened cone & dark lead point
    drawPoly(rotPts([
      [pivX + 3, pivY + 63],
      [pivX + 14, pivY + 63],
      [pivX + 8.5, pivY + 78]
    ], pivX, pivY, angR), (x, y) => bayerAt(x, y) < 0.16 ? 1 : 2, 2.0);
    drawPoly(rotPts([
      [pivX + 6.5, pivY + 72],
      [pivX + 10.5, pivY + 72],
      [pivX + 8.5, pivY + 79]
    ], pivX, pivY, angR), () => 1, 0.9);

    // Metallic blue-trimmed pencil clamp band + side thumbscrew knob
    drawPoly(rotPts([
      [pivX - 7, pivY + 46],
      [pivX + 16, pivY + 46],
      [pivX + 16, pivY + 56],
      [pivX - 7, pivY + 56]
    ], pivX, pivY, angR), (x, y) => bayerAt(x, y) < 0.56 ? 1 : 2, 2.3);
    drawPoly(rotPts([
      [pivX + 16, pivY + 48],
      [pivX + 22, pivY + 48],
      [pivX + 22, pivY + 54],
      [pivX + 16, pivY + 54]
    ], pivX, pivY, angR), (x, y) => bayerAt(x, y) < 0.24 ? 1 : 2, 1.8);

    // 4. Central horizontal metal arc brace connecting legs
    strokeLine(
      pivX + Math.sin(angL) * -32, pivY + Math.cos(angL) * 32,
      pivX + Math.sin(angR) * -32, pivY + Math.cos(angR) * 32,
      1, 4.2
    );
    strokeLine(
      pivX + Math.sin(angL) * -32, pivY + Math.cos(angL) * 32,
      pivX + Math.sin(angR) * -32, pivY + Math.cos(angR) * 32,
      2, 1.4
    );

    // 5. Blue plastic knurled cylindrical grip handle on top of hinge
    const grip = [
      [pivX - 6, pivY - 29],
      [pivX + 6, pivY - 29],
      [pivX + 7, pivY - 7],
      [pivX - 7, pivY - 7]
    ];
    drawPoly(rotPts(grip, pivX, pivY, tilt), (x, y) => {
      const c = Math.cos(-tilt), s = Math.sin(-tilt);
      const lx = (x - pivX) * c - (y - pivY) * s;
      const ly = (x - pivX) * s + (y - pivY) * c;
      if (lx < -2) return 2;
      if (Math.round(ly) % 4 === 0) return 1; // crisp knurled grip rings
      return bayerAt(x, y) < 0.50 + (lx / 14) * 0.28 ? 1 : 2;
    }, 2.5);

    // 6. Sculpted round blue hinge disc + steel screw rivet at apex
    drawCircle(pivX, pivY, 12.5, 1);
    drawCircle(pivX, pivY, 10.0, 2);
    // Mid-dark blue crescent shading inside circular hinge head
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (dx * dx + dy * dy <= 95 && dx + dy > -2) {
          setPx(pivX + dx, pivY + dy, bayerAt(pivX + dx, pivY + dy) < 0.54 ? 1 : 2);
        }
      }
    }
    drawCircle(pivX, pivY, 4.4, 1);
    drawCircle(pivX, pivY, 2.5, 2);
    setPx(pivX - 1, pivY - 1, 2);

    // Tiny subtle sparkle at pencil tip while arcing!
    const sp = Math.sin(ph * 2);
    if (sp > 0.45) {
      const px = pivX - Math.sin(angR) * 78 + Math.cos(angR) * 8.5;
      const py = pivY + Math.cos(angR) * 78 + Math.sin(angR) * 8.5;
      setPx(Math.round(px + 6), Math.round(py - 2), 1);
      setPx(Math.round(px + 8), Math.round(py - 4), 1);
      setPx(Math.round(px + 7), Math.round(py + 2), 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_compass_draw_mono;
},
function(){
const stat_book_stand_mono = (() => {
  // 青いブックエンド　12fps・48コマ
  const DIM = 156;
  const TOTAL = DIM * DIM;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(DIM, DIM);
  const out32 = new Uint32Array(imgData.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    let minX = DIM, minY = DIM, maxX = 0, maxY = 0;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, Math.floor(minX));
    const x1 = Math.min(DIM - 5, Math.ceil(maxX));
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, pts)) {
          const idx = y * DIM + x;
          mask[idx] = 1;
          hits.push(idx);
        }
      }
    }
    if (outlinePx > 0) {
      const r = Math.ceil(outlinePx);
      const r2 = outlinePx * outlinePx + 0.25;
      for (let k = 0; k < hits.length; k++) {
        const idx = hits[k];
        const x = idx % DIM, y = (idx / DIM) | 0;
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r2) {
              const ti = (y + dy) * DIM + (x + dx);
              if (ti >= 0 && ti < TOTAL && !mask[ti]) buf[ti] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      const x = idx % DIM, y = (idx / DIM) | 0;
      buf[idx] = shadeFn(x, y);
      mask[idx] = 0;
    }
  }

  function strokeLine(x0, y0, x1, y1, col, thickness = 1.4) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.max(0, Math.floor(thickness));
    const r2 = thickness * thickness * 0.25 + 0.1;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + dx * i / steps;
      const cy = y0 + dy * i / steps;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    const bookSway = Math.sin(ph) * 2.0;
    const ribbonSway = Math.sin(ph - 0.6) * 2.6;
    const metalSweep = ((t * 3.8) % 140) - 20;

    // 1. Blue metal L-shaped bookend rear upright lip (subtle back depth)
    drawPoly([[105, 42], [132, 42], [132, 126], [105, 126]], (x, y) => {
      return bayerAt(x, y) < 0.78 ? 1 : 2;
    }, 2.3);

    // 2. Book 1 (Left, red hardcover leaning cozy right against the others)
    const lean1 = bookSway * 0.9;
    // White stacked pages peeking out top edge
    drawPoly([
      [19 + lean1, 41], [41 + lean1, 39], [46 + lean1, 44], [24 + lean1, 46]
    ], (x, y) => (y % 2 === 0) ? 1 : 2, 1.8);
    // Front angled spine
    drawPoly([
      [18 + lean1, 44],
      [42 + lean1, 41],
      [54, 122],
      [30, 124]
    ], (x, y) => {
      const v = clamp((y - 42) / 82, 0, 1);
      const u = clamp((x - (18 + lean1 + v * 12)) / 24, 0, 1);
      // Raised classic gold/white decorative spine bands
      if ((v > 0.14 && v < 0.19) || (v > 0.78 && v < 0.83)) return 2;
      if (u < 0.16) return 2;
      return bayerAt(x, y) < clamp(0.46 + u * 0.28, 0.25, 0.88) ? 1 : 2;
    }, 2.6);
    // Side cover crease shadow on left edge
    strokeLine(22 + lean1, 46, 33, 122, 1, 1.2);

    // 3. Book 2 (Middle, tall sunlit yellow hardcover with bookmark ribbon!)
    const lean2 = bookSway * 0.5;
    // Top stacked white pages
    drawPoly([
      [48 + lean2, 26], [76 + lean2, 26], [79 + lean2, 31], [51 + lean2, 31]
    ], (x, y) => (x % 3 === 0) ? 1 : 2, 1.8);
    // Bright tall spine
    drawPoly([
      [48 + lean2, 30],
      [77 + lean2, 30],
      [81, 123],
      [52, 123]
    ], (x, y) => {
      const v = clamp((y - 30) / 93, 0, 1);
      const u = clamp((x - (48 + lean2 + v * 4)) / 29, 0, 1);
      // Crisp dark twin horizontal bands on bright white spine
      if ((v > 0.16 && v < 0.21) || (v > 0.79 && v < 0.84)) {
        return bayerAt(x, y) < 0.72 ? 1 : 2;
      }
      if (u > 0.80) return bayerAt(x, y) < 0.36 ? 1 : 2;
      return bayerAt(x, y) < 0.08 + u * 0.12 ? 1 : 2;
    }, 2.6);
    // Cute decorative blank diamond emblem on tall book spine
    const ex = 64 + lean2 * 0.6;
    drawPoly([[ex, 57], [ex + 6, 65], [ex, 73], [ex - 6, 65]], (x, y) => bayerAt(x, y) < 0.56 ? 1 : 2, 1.8);
    setPx(Math.round(ex), 65, 2);

    // Draped fluttering silk bookmark ribbon peeking over top of middle book
    drawPoly([
      [62 + lean2, 25],
      [68 + lean2, 25],
      [69 + lean2 + ribbonSway * 0.7, 45],
      [65 + lean2 + ribbonSway * 0.8, 41],
      [60 + lean2 + ribbonSway * 0.6, 46]
    ], (x, y) => bayerAt(x, y) < 0.68 ? 1 : 2, 1.8);

    // 4. Book 3 (Right, sturdy green hardcover pressed straight against metal stand!)
    drawPoly([
      [79, 34], [105, 34], [107, 39], [81, 39]
    ], (x, y) => (y % 2 === 0) ? 1 : 2, 1.8);
    drawPoly([
      [79, 38], [106, 38], [107, 123], [80, 123]
    ], (x, y) => {
      const v = clamp((y - 38) / 85, 0, 1);
      const u = clamp((x - 79) / 28, 0, 1);
      // Raised crisp spine ridges + blank white title box (NO TEXT)
      if ((v > 0.12 && v < 0.16) || (v > 0.82 && v < 0.86)) return 2;
      if (v > 0.28 && v < 0.52 && u > 0.20 && u < 0.80) return 2;
      if (u > 0.72) return bayerAt(x, y) < 0.72 ? 1 : 2;
      return bayerAt(x, y) < 0.42 + u * 0.22 + (((y) % 5 === 0) ? 0.12 : 0) ? 1 : 2;
    }, 2.6);
    // Decorative blank hairline frame inside green book spine box
    strokeLine(86, 65, 99, 65, 1, 1.1);
    strokeLine(86, 74, 99, 74, 1, 1.1);

    // 5. Sturdy Royal-Blue L-shaped Metal Bookend (right upright wall + bottom plate)
    // Right upright metal plate (with gliding white specular reflection sweep!)
    drawPoly([
      [108, 42],
      [130, 42],
      [136, 48],
      [136, 124],
      [108, 124]
    ], (x, y) => {
      const u = clamp((x - 108) / 28, 0, 1);
      // Gliding metallic specular sheen stripe
      const diag = (x - 108) * 1.4 + (y - 42);
      if (Math.abs(diag - metalSweep) < 7) return 2;
      if (Math.abs(diag - metalSweep) < 11) return bayerAt(x, y) < 0.24 ? 1 : 2;
      // Crisp bright bevel edge on left corner
      if (u < 0.14) return 2;
      if (x > 128) return bayerAt(x, y) < 0.78 ? 1 : 2;
      return bayerAt(x, y) < 0.48 + u * 0.24 ? 1 : 2;
    }, 2.7);
    // Subtle decorative stamped oval slot in metal bookend wall
    drawPoly([[116, 62], [124, 62], [124, 102], [116, 102]], (x, y) => bayerAt(x, y) < 0.84 ? 1 : 2, 1.6);

    // Bottom horizontal blue steel base tray spanning under all 3 books
    drawPoly([
      [20, 122],
      [138, 122],
      [138, 130],
      [134, 134],
      [24, 134],
      [20, 130]
    ], (x, y) => {
      const diag = (x - 20) + (y - 122) * 2;
      if (Math.abs(diag - metalSweep) < 9) return 2;
      if (y <= 124) return 2; // crisp top steel lip highlight
      if (y >= 130) return bayerAt(x, y) < 0.86 ? 1 : 2;
      return bayerAt(x, y) < 0.56 ? 1 : 2;
    }, 2.6);

    // Small crisp metallic glint sparkle on top-right bookend corner
    const gl = Math.sin(ph);
    if (gl > 0.35) {
      const r = Math.round(2 + gl * 3.5);
      const sx = 132, sy = 44;
      for (let k = -r - 1; k <= r + 1; k++) {
        setPx(sx + k, sy - 1, 1); setPx(sx + k, sy + 1, 1);
        setPx(sx - 1, sy + k, 1); setPx(sx + 1, sy + k, 1);
      }
      for (let k = -r; k <= r; k++) {
        setPx(sx + k, sy, 2); setPx(sx, sy + k, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < TOTAL; i++) {
      const v = buf[i];
      out32[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  };
})();
return stat_book_stand_mono;
}
]);
