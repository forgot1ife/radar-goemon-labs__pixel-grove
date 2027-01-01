window.pixelBatch("9301-mono",[
function(){
const cloth_polo_shirt_mono = (() => {
  // 青いポロシャツ　12fps・48コマ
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
  const buf = new Uint8Array(TOTAL); // 0=transparent, 1=ink, 2=paper
  const mask = new Uint8Array(TOTAL);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayerAt(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  // Fine pique cotton texture mixed with Bayer tone (0 = all paper, 1 = all ink)
  function piqueTone(density, x, y) {
    const weave = ((x + y) & 1) === 0 && ((x - y) & 3) === 0 ? 0.09 : -0.03;
    return bayerAt(x, y) < clamp(density + weave, 0, 1) ? 1 : 2;
  }

  // Diagonal engraving hatch for crisp fabric creases and deep folds
  function hatchTone(density, x, y, step = 4, dir = 1) {
    const b = bayerAt(x, y);
    const diag = (((x * dir + y) % step) + step) % step;
    if (density > 0.72) {
      const cross = (((x * -dir + y) % step) + step) % step;
      return (diag === 0 || cross === 0 || b < density - 0.18) ? 1 : 2;
    }
    if (density > 0.45 && diag === 0) return 1;
    return b < density ? 1 : 2;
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

  function fillPoly(pts, shadeFn, outlinePx = 0) {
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
              const tx = x + dx, ty = y + dy;
              if (tx >= 3 && tx < DIM - 3 && ty >= 3 && ty < DIM - 3) {
                const ti = ty * DIM + tx;
                if (!mask[ti]) buf[ti] = 1;
              }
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
      if (thickness <= 1.2) {
        setPx(Math.round(cx), Math.round(cy), col);
      } else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2) {
              setPx(Math.round(cx + ox), Math.round(cy + oy), col);
            }
          }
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
    const breeze = Math.sin(ph);
    const hemLag = Math.sin(ph - 0.85);
    const hemWave = Math.sin(ph * 2 - 0.4);
    const collarSway = Math.sin(ph - 0.35);

    const swayTop = breeze * 1.4;
    const swayMid = hemLag * 2.2;
    const swayBot = hemLag * 3.8;
    const liftL = hemWave * 1.3;
    const liftR = -hemWave * 1.6;

    // 1. Left & right short sleeves (slightly behind torso edge)
    const leftSleeve = [
      [44, 34],
      [19 + swayMid * 0.7, 66 + liftL * 0.6],
      [16 + swayMid * 0.8, 72 + liftL * 0.6],
      [42 + swayMid * 0.4, 86 + liftL * 0.5],
      [49, 64]
    ];
    fillPoly(leftSleeve, (x, y) => {
      const u = clamp((x - 16) / 34, 0, 1);
      const v = clamp((y - 34) / 52, 0, 1);
      // Sunlit upper-outer edge, shaded under-arm seam
      const cuffDist = (y - 68) * 0.88 - (x - 18) * 0.46;
      if (cuffDist > 12) return hatchTone(0.62, x, y, 4, 1);
      if (v > 0.72 && u > 0.55) return hatchTone(0.72, x, y, 3, -1);
      if (u < 0.28 && v < 0.55) return piqueTone(0.08, x, y);
      return piqueTone(0.18 + v * 0.28 + u * 0.14, x, y);
    }, 2.4);

    // Left sleeve rib cuff stitching
    strokeLine(20 + swayMid * 0.75, 68 + liftL * 0.6, 42 + swayMid * 0.4, 81 + liftL * 0.5, 1, 1.8);
    strokeLine(22 + swayMid * 0.72, 65 + liftL * 0.6, 43 + swayMid * 0.4, 77 + liftL * 0.5, 2, 1.2);
    // Sleeve drape crease
    strokeLine(43, 52, 34 + swayMid * 0.5, 65 + liftL * 0.4, 1, 1.4);

    const rightSleeve = [
      [112, 34],
      [136 + swayMid * 0.8, 66 + liftR * 0.6],
      [139 + swayMid * 0.9, 72 + liftR * 0.6],
      [114 + swayMid * 0.45, 86 + liftR * 0.5],
      [107, 64]
    ];
    fillPoly(rightSleeve, (x, y) => {
      const u = clamp((x - 107) / 32, 0, 1);
      const v = clamp((y - 34) / 52, 0, 1);
      const cuffDist = (y - 68) * 0.88 + (x - 137) * 0.46;
      if (cuffDist > 12) return hatchTone(0.76, x, y, 3, -1);
      if (v > 0.62 && u < 0.45) return hatchTone(0.78, x, y, 3, 1);
      if (u > 0.65 && v < 0.4) return piqueTone(0.16, x, y);
      return hatchTone(0.42 + v * 0.25 + (1 - u) * 0.14, x, y, 4, -1);
    }, 2.5);
    strokeLine(135 + swayMid * 0.8, 68 + liftR * 0.6, 114 + swayMid * 0.45, 81 + liftR * 0.5, 1, 1.8);
    strokeLine(133 + swayMid * 0.78, 65 + liftR * 0.6, 113 + swayMid * 0.45, 77 + liftR * 0.5, 2, 1.2);
    strokeLine(113, 52, 122 + swayMid * 0.5, 65 + liftR * 0.4, 1, 1.4);

    // 2. Main polo shirt torso with breezy hem wave
    const torso = [
      [56, 26],
      [78, 22],
      [100, 26],
      [113, 34],
      [111 + swayTop * 0.5, 66],
      [113 + swayMid * 0.7, 98],
      [115 + swayBot, 128 + liftR],
      [103 + swayBot, 134 + liftR * 0.7 + hemWave * 1.1],
      [88 + swayBot * 0.9, 132 - hemWave * 0.9],
      [72 + swayBot * 0.85, 134 + hemWave * 0.8],
      [54 + swayBot * 0.8, 132 - liftL * 0.7],
      [41 + swayBot * 0.75, 128 + liftL],
      [43 + swayMid * 0.6, 98],
      [45 + swayTop * 0.4, 66],
      [43, 34]
    ];

    fillPoly(torso, (x, y) => {
      const cx = 78 + (y - 30) * 0.015 * swayBot;
      const u = clamp((x - 42) / 72, 0, 1);
      const v = clamp((y - 24) / 110, 0, 1);

      // Gentle cylindrical shading from top-left
      let dens = 0.14 + u * 0.36 + v * 0.14;
      // Bright sunlit left chest highlight patch
      const litD = Math.hypot((x - 61) / 20, (y - 64) / 24);
      if (litD < 1.0) dens -= (1.0 - litD) * 0.18;

      // Subtle vertical fabric fold shadows rippling down from chest
      const fold1 = Math.sin((x - (cx - 18) - swayMid * 0.3) * 0.24) * 0.5 + 0.5;
      if (v > 0.36) dens += (fold1 - 0.5) * 0.14 * v;

      // Crisp dark shadow creases under armholes
      if (y > 56 && y < 86 && x < 52) dens += 0.34;
      if (y > 56 && y < 86 && x > 103) dens += 0.36;

      // Right shadow margin woodcut hatching
      if (u > 0.76) {
        return hatchTone(dens + (u - 0.76) * 1.15, x, y, 4, -1);
      }
      // Hem band darker line
      if (v > 0.90) {
        return hatchTone(dens + 0.22, x, y, 3, 1);
      }
      return piqueTone(dens, x, y);
    }, 2.7);

    // Subtle crisp left shoulder highlight line
    strokeLine(49, 36, 56, 30, 2, 1.8);
    strokeLine(48, 41, 47 + swayTop * 0.3, 62, 2, 1.5);

    // Small crisp torso side vents & hem double-stitch
    strokeLine(42 + swayBot * 0.75, 123 + liftL, 114 + swayBot, 123 + liftR, 1, 1.5);
    strokeLine(42 + swayBot * 0.75, 125 + liftL, 114 + swayBot, 125 + liftR, 2, 1.0);
    // Side vent notch on right hem
    strokeLine(112 + swayBot, 120 + liftR, 112 + swayBot, 131 + liftR, 1, 2.0);
    strokeLine(44 + swayBot * 0.75, 120 + liftL, 44 + swayBot * 0.75, 131 + liftL, 1, 2.0);

    // Crisp fabric fold lines flowing with the breeze
    strokeLine(55 + swayTop * 0.2, 82, 57 + swayBot * 0.6, 119 + liftL * 0.5, 1, 1.4);
    strokeLine(96 + swayTop * 0.3, 76, 100 + swayBot * 0.85, 118 + liftR * 0.6, 1, 1.5);
    strokeLine(104 + swayTop * 0.3, 68, 108 + swayBot * 0.85, 106, 1, 1.2);
    strokeLine(72 + swayMid * 0.2, 92, 71 + swayBot * 0.75, 120, 1, 1.2);

    // 3. Chest placket with 2 crisp small white buttons
    const px0 = 72, px1 = 84;
    const placket = [
      [px0, 34], [px1, 34],
      [px1 + swayTop * 0.3, 67],
      [78 + swayTop * 0.3, 70],
      [px0 + swayTop * 0.3, 67]
    ];
    fillPoly(placket, (x, y) => {
      if (x <= px0 + 1) return 2; // bright lit inner lip
      if (x >= px1 - 2) return hatchTone(0.55, x, y, 3, -1);
      return piqueTone(0.24, x, y);
    }, 1.9);
    strokeLine(px0 + 1, 67, px0 + 1, 36, 2, 1.0);
    // Subtle stitch lines down placket
    for (let sy = 40; sy <= 63; sy += 4) {
      setPx(px0 + 2, sy, 1);
      setPx(px1 - 2, sy, 1);
    }

    // Tiny embroidered polo crest detail on right breast (viewer right)
    const ex = 94, ey = 56;
    fillPoly([[ex - 3, ey], [ex, ey - 3], [ex + 3, ey], [ex, ey + 3]], () => 2, 1.2);
    setPx(ex, ey, 1);

    // Two iconic white polo buttons
    for (const by of [44, 57]) {
      const bx = 78 + swayTop * 0.15;
      drawCircle(bx, by, 3.8, 1);
      drawCircle(bx, by, 2.7, 2);
      setPx(Math.round(bx - 1), Math.round(by), 1);
      setPx(Math.round(bx + 1), Math.round(by), 1);
    }

    // 4. Inner dark neck cavity (back collar lining)
    const neckBack = [
      [58, 25], [68, 20], [88, 20], [98, 25], [88, 34], [68, 34]
    ];
    fillPoly(neckBack, (x, y) => {
      const v = clamp((y - 20) / 14, 0, 1);
      return v < 0.35 ? hatchTone(0.68, x, y, 3, 1) : hatchTone(0.90, x, y, 3, -1);
    }, 2.2);
    // Crisp tiny inner neck tag
    fillPoly([[73, 24], [83, 24], [83, 28], [73, 28]], () => 2, 1.0);
    strokeLine(75, 26, 81, 26, 1, 0.9);

    // Back collar top rim highlight
    strokeLine(61, 21, 95, 21, 2, 1.8);
    strokeLine(60, 19, 96, 19, 1, 1.6);

    // 5. Left & right folded ribbed collar wings (swaying lightly with breeze)
    const leftWing = [
      [56, 22],
      [76, 33],
      [63 + collarSway * 1.4, 43 + collarSway * 0.6],
      [49 + collarSway * 1.2, 34]
    ];
    fillPoly(leftWing, (x, y) => {
      const v = clamp((y - 22) / 21, 0, 1);
      if (v < 0.25) return 2;
      return piqueTone(0.10 + v * 0.20, x, y);
    }, 2.3);
    // Crisp rib edge stripe along left collar
    strokeLine(52 + collarSway * 1.1, 33, 63 + collarSway * 1.3, 40 + collarSway * 0.5, 2, 1.4);

    const rightWing = [
      [100, 22],
      [80, 33],
      [93 + collarSway * 1.8, 43 - collarSway * 0.6],
      [107 + collarSway * 1.5, 34]
    ];
    fillPoly(rightWing, (x, y) => {
      const u = clamp((x - 80) / 27, 0, 1);
      const v = clamp((y - 22) / 21, 0, 1);
      if (v < 0.22) return 2;
      return hatchTone(0.24 + u * 0.20 + v * 0.14, x, y, 4, -1);
    }, 2.3);
    strokeLine(83, 33, 93 + collarSway * 1.6, 40 - collarSway * 0.5, 2, 1.3);
    strokeLine(104 + collarSway * 1.4, 33, 93 + collarSway * 1.6, 40 - collarSway * 0.5, 1, 1.2);

    // Subtle crisp collar drop shadow onto chest
    strokeLine(51 + collarSway * 1.0, 37, 63 + collarSway * 1.3, 45 + collarSway * 0.4, 1, 1.4);
    strokeLine(93 + collarSway * 1.7, 45 - collarSway * 0.4, 105 + collarSway * 1.4, 37, 1, 1.6);

    // Delicate breezy motion line arcs when breeze peaks
    if (Math.abs(breeze) > 0.45) {
      const off = breeze > 0 ? 1 : -1;
      const gx = breeze > 0 ? 125 : 22;
      strokeLine(gx, 108, gx + off * 7, 106, 1, 1.5);
      strokeLine(gx + off * 2, 114, gx + off * 10, 112, 1, 1.2);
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
return cloth_polo_shirt_mono;
},
function(){
const cloth_pleated_skirt_mono = (() => {
  // チェックのスカート　12fps・48コマ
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

  // Woven tartan plaid shader warped to pleat surface coordinates (u, v)
  function tartanPixel(u, v, x, y, shadeBias) {
    const pu = ((u % 22) + 22) % 22;
    const pv = ((v % 22) + 22) % 22;

    // Crisp bright white thin over-check lines for unmistakable plaid readability
    const whiteH = (pv >= 18.2 && pv < 19.8) || (pv >= 7.0 && pv < 8.3);
    const whiteV = (pu >= 18.2 && pu < 19.8) || (pu >= 7.0 && pu < 8.3);
    if (whiteH || whiteV) {
      return shadeBias > 0.48 ? (bayerAt(x, y) < 0.32 ? 1 : 2) : 2;
    }

    // Secondary crimson (mid-tone Bayer) bands intersecting dark navy twill
    const bandH = pv >= 1.5 && pv < 9.5;
    const bandV = pu >= 1.5 && pu < 9.5;
    let density = 0.78; // deep navy base
    if (bandH && bandV) {
      // Overlapping red square: crisp bright mid-light plaid intersection
      density = 0.28;
    } else if (bandH || bandV) {
      // Twill diagonal weave mid-tone band
      const twill = ((x + y) & 3) === 0 ? 0.14 : -0.04;
      density = 0.46 + twill;
    } else {
      // Dark wool twill lines
      const twill = ((x - y) & 3) === 0 ? -0.14 : 0.06;
      density = 0.80 + twill;
    }

    return bayerAt(x, y) < clamp(density + shadeBias, 0, 1) ? 1 : 2;
  }

  function setPx(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < DIM - 3 && yi >= 3 && yi < DIM - 3) {
      buf[yi * DIM + xi] = col;
    }
  }

  function drawPoly(pts, shadeFn, outlinePx = 0) {
    const n = pts.length;
    let minY = DIM, maxY = 0;
    for (let i = 0; i < n; i++) {
      const py = pts[i][1];
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const y0 = Math.max(4, Math.floor(minY));
    const y1 = Math.min(DIM - 5, Math.ceil(maxY));
    const hits = [];
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > sy) !== (yj > sy)) {
          xs.push(pts[i][0] + (sy - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const x0 = Math.max(4, Math.ceil(xs[s] - 0.5));
        const x1 = Math.min(DIM - 5, Math.floor(xs[s + 1] - 0.5));
        const row = y * DIM;
        for (let x = x0; x <= x1; x++) {
          const idx = row + x;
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
        if (mask[idx - 1] && mask[idx + 1] && mask[idx - DIM] && mask[idx + DIM]) continue;
        const x = idx % DIM, y = (idx / DIM) | 0;
        for (let dy = -r; dy <= r; dy++) {
          const ty = y + dy;
          if (ty < 3 || ty >= DIM - 3) continue;
          const row = ty * DIM;
          const dy2 = dy * dy;
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy2 <= r2) {
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !mask[row + tx]) buf[row + tx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < hits.length; k++) {
      const idx = hits[k];
      buf[idx] = shadeFn(idx % DIM, (idx / DIM) | 0);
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
    const numPleats = 6;
    const waistL = 45, waistR = 111;
    const waistYTop = 22, waistYBot = 37;

    // Subtle deep inner back skirt peeking out under fluttering front hem
    const backHemPts = [];
    backHemPts.push([48, 37], [108, 37]);
    for (let i = 10; i >= 0; i--) {
      const u = i / 10;
      const wave = Math.sin(ph + u * 2.7 - 0.5) * 2.0;
      const bx = 26 + u * 104 + wave * 0.6;
      const by = 127 + Math.sin(u * Math.PI) * 5 + Math.cos(ph + u * 3.1) * 1.8;
      backHemPts.push([bx, by]);
    }
    drawPoly(backHemPts, (x, y) => bayerAt(x, y) < 0.90 ? 1 : 2, 2.0);

    // Draw each front knife pleat back-to-front so overlapping edges & shadows look 3D
    const drawOrder = [0, 5, 1, 4, 2, 3];
    for (const p of drawOrder) {
      const s0 = p / numPleats;
      const s1 = (p + 1) / numPleats;
      const sm = (s0 + s1) * 0.5;
      const sideBias = sm - 0.5;

      // Upper waist anchors
      const tx0 = waistL + s0 * (waistR - waistL);
      const tx1 = waistL + s1 * (waistR - waistL);
      const ty0 = waistYBot + Math.sin(s0 * Math.PI) * 2.2;
      const ty1 = waistYBot + Math.sin(s1 * Math.PI) * 2.2;

      // Bottom hem with traveling breeze wave
      const wave0 = Math.sin(ph - s0 * 3.2) * 3.2;
      const wave1 = Math.sin(ph - s1 * 3.2) * 3.2;
      const flutter0 = Math.cos(ph - s0 * 2.8) * 2.2;
      const flutter1 = Math.cos(ph - s1 * 2.8) * 2.2;

      const spreadL = 24 + s0 * 108;
      const spreadR = 24 + s1 * 108;
      const flareOut = p === 0 ? -1.5 : p === numPleats - 1 ? 1.5 : 0;

      const bx0 = spreadL + wave0 + (p === 0 ? flareOut : -1.2);
      const bx1 = spreadR + wave1 + (p === numPleats - 1 ? flareOut : 1.2);
      const by0 = 124 + Math.sin(s0 * Math.PI) * 7.0 + flutter0;
      const by1 = 124 + Math.sin(s1 * Math.PI) * 7.0 + flutter1;

      const pleatPoly = [
        [tx0, ty0],
        [tx1, ty1],
        [bx1, by1],
        [(bx0 + bx1) * 0.5, (by0 + by1) * 0.5 + 1.4],
        [bx0, by0]
      ];

      // Inner deep shadow fold next to each pleat overlap
      const dirShade = (sideBias * 0.24);
      const pleatTopW = tx1 - tx0;
      const pleatBotW = bx1 - bx0;
      const centerTop = (tx0 + tx1) * 0.5;
      const centerBot = (bx0 + bx1) * 0.5;

      drawPoly(pleatPoly, (x, y) => {
        const v = clamp((y - 34) / 96, 0, 1);
        const cx = centerTop + (centerBot - centerTop) * v;
        const halfW = (pleatTopW + (pleatBotW - pleatTopW) * v) * 0.5;
        const rel = clamp((x - (cx - halfW)) / (halfW * 2 || 1), 0, 1);

        // Dark vertical valley fold on shadowed side of each pleat
        let bias = dirShade;
        if (rel < 0.16 && p > 0) bias += 0.36;
        else if (rel > 0.84 && p < numPleats - 1) bias += 0.28;
        else if (rel > 0.32 && rel < 0.62) bias -= 0.14; // bright pleat ridge highlight

        // Lower hem edge shadow band
        if (v > 0.90) bias += 0.16;

        // Warped tartan coordinates following the pleat angle + breeze curvature
        const uCoord = p * 21 + (rel - 0.5) * (20 + v * 6);
        const vCoord = v * 66 - (rel - 0.5) * sideBias * 7;

        // Crisp bright white hem piping trim right above bottom ink rim
        if (v > 0.945 && v < 0.975) return 2;

        return tartanPixel(uCoord, vCoord, x, y, bias);
      }, 2.3);

      // Subtle crisp highlight crease on each lit pleat face
      strokeLine(tx0 + 3.2, ty0 + 4, bx0 + 4.8, by0 - 6, 2, 1.1);
    }

    // 2. Curved contoured waistband with tartan stripe + clasp button
    const band = [
      [45, waistYTop + 2],
      [78, waistYTop],
      [111, waistYTop + 2],
      [112, waistYBot + 1],
      [78, waistYBot + 4],
      [44, waistYBot + 1]
    ];
    drawPoly(band, (x, y) => {
      const u = clamp((x - 44) / 68, 0, 1);
      const curveY = waistYTop + Math.sin(u * Math.PI) * 2.2;
      const v = clamp((y - curveY) / 16, 0, 1);
      if (v > 0.16 && v < 0.28) return 2; // top crisp white piping
      if (v > 0.56 && v < 0.72) {
        return bayerAt(x, y) < 0.38 + (u - 0.5) * 0.22 ? 1 : 2;
      }
      return bayerAt(x, y) < 0.78 + (u - 0.5) * 0.16 ? 1 : 2;
    }, 2.5);

    // Waistband tiny top edge shadow opening (back interior arc)
    strokeLine(49, waistYTop + 1, 78, waistYTop - 2, 1, 1.6);
    strokeLine(78, waistYTop - 2, 107, waistYTop + 1, 1, 1.6);

    // Little decorative clasp/button on front waist
    drawPoly([[75, 27], [81, 27], [81, 33], [75, 33]], () => 2, 1.6);
    setPx(78, 30, 1);

    // Gentle crisp breeze lines beside fluttering skirt edge (kept tight inside bounds)
    const bPeak = Math.sin(ph);
    if (Math.abs(bPeak) > 0.45) {
      const dir = bPeak > 0 ? 1 : -1;
      const sx = bPeak > 0 ? 131 : 25;
      strokeLine(sx, 82, sx + dir * 5, 80, 1, 1.3);
      strokeLine(sx + dir * 1, 88, sx + dir * 6, 86, 1, 1.1);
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
return cloth_pleated_skirt_mono;
},
function(){
const cloth_trench_coat_mono = (() => {
  // ベージュのコート　12fps・48コマ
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

  // Crisp gabardine diagonal twill weave appropriate for classic beige trench
  function gabardine(density, x, y) {
    const twill = (((x + y) % 5) === 0) ? 0.08 : -0.025;
    if (density > 0.58) {
      const diag = (((x - y) % 4) + 4) % 4 === 0;
      if (diag) return 1;
    }
    return bayerAt(x, y) < clamp(density + twill, 0, 1) ? 1 : 2;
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
    const breeze = Math.sin(ph);
    const hemWave = Math.sin(ph - 0.7);
    const beltSway = Math.sin(ph - 0.45);
    const skirtShift = hemWave * 3.8;
    const sleeveShift = breeze * 2.0;

    // 1. Long sleeves with cuff straps
    const lSleeve = [
      [48, 32],
      [34, 42],
      [23 + sleeveShift * 0.7, 93],
      [22 + sleeveShift, 102],
      [41 + sleeveShift, 104],
      [49, 64]
    ];
    drawPoly(lSleeve, (x, y) => {
      const u = clamp((x - 22) / 28, 0, 1);
      const v = clamp((y - 32) / 72, 0, 1);
      if (u < 0.28) return gabardine(0.06, x, y); // bright lit outer sleeve
      if (u > 0.78 && v > 0.35) return gabardine(0.56, x, y);
      return gabardine(0.14 + u * 0.26 + v * 0.14, x, y);
    }, 2.5);
    // Sleeve cuff tab strap
    drawPoly([
      [23 + sleeveShift * 0.9, 92],
      [41 + sleeveShift * 0.9, 93],
      [41 + sleeveShift * 0.9, 97],
      [23 + sleeveShift * 0.9, 96]
    ], (x, y) => gabardine(0.28, x, y), 1.3);
    drawCircle(37 + sleeveShift * 0.9, 95, 1.6, 1);
    strokeLine(26 + sleeveShift * 0.9, 101, 38 + sleeveShift * 0.9, 102, 1, 1.4);

    const rSleeve = [
      [108, 32],
      [122, 42],
      [133 + sleeveShift * 0.7, 93],
      [134 + sleeveShift, 102],
      [115 + sleeveShift, 104],
      [107, 64]
    ];
    drawPoly(rSleeve, (x, y) => {
      const u = clamp((x - 107) / 27, 0, 1);
      const v = clamp((y - 32) / 72, 0, 1);
      if (u < 0.28) return gabardine(0.64, x, y);
      if (u > 0.76 && v < 0.5) return gabardine(0.20, x, y);
      return gabardine(0.32 + (1 - u) * 0.22 + v * 0.12, x, y);
    }, 2.5);
    drawPoly([
      [115 + sleeveShift * 0.9, 93],
      [133 + sleeveShift * 0.9, 92],
      [133 + sleeveShift * 0.9, 96],
      [115 + sleeveShift * 0.9, 97]
    ], (x, y) => gabardine(0.46, x, y), 1.3);
    drawCircle(119 + sleeveShift * 0.9, 95, 1.6, 1);
    strokeLine(118 + sleeveShift * 0.9, 102, 130 + sleeveShift * 0.9, 101, 1, 1.4);

    // 2. Dark inner lining peeking inside neck & under collar
    drawPoly([[57, 22], [78, 17], [99, 22], [90, 44], [66, 44]], (x, y) => gabardine(0.84, x, y), 2.0);
    // Tiny label stripe inside neck
    drawPoly([[72, 23], [84, 23], [84, 27], [72, 27]], () => 2, 1.0);

    // 3. Coat lower skirt (flaring subtly with breeze)
    const skirt = [
      [50, 74],
      [106, 74],
      [118 + skirtShift, 131 + breeze * 1.4],
      [114 + skirtShift, 135 + breeze * 1.4],
      [96 + skirtShift * 0.9, 137 - hemWave * 0.8],
      [80 + skirtShift * 0.7, 135 + hemWave * 0.8],
      [62 + skirtShift * 0.6, 137 - hemWave * 0.7],
      [42 + skirtShift * 0.5, 135 - breeze * 1.4],
      [38 + skirtShift * 0.5, 131 - breeze * 1.4]
    ];
    drawPoly(skirt, (x, y) => {
      const u = clamp((x - 38) / 80, 0, 1);
      const v = clamp((y - 74) / 64, 0, 1);
      let d = 0.14 + u * 0.28 + v * 0.10;
      if (v < 0.12) d += 0.26; // crisp shadow tucked under belt!
      if (u < 0.22 && v > 0.14) d -= 0.10;
      if (u > 0.72) d += (u - 0.72) * 0.9;
      // Front vertical center overlap seam shadow
      const seamX = 81 + skirtShift * 0.5 * v;
      if (x > seamX && x < seamX + 5) d += 0.24;
      return gabardine(d, x, y);
    }, 2.7);
    // Double-breasted center seam line
    strokeLine(80, 76, 80 + skirtShift * 0.5, 134 + hemWave * 0.6, 1, 2.0);
    strokeLine(78.5, 76, 78.5 + skirtShift * 0.5, 133, 2, 1.1);
    // Vertical breezy coat pleats
    strokeLine(55, 81, 49 + skirtShift * 0.5, 131, 1, 1.5);
    strokeLine(101, 81, 108 + skirtShift * 0.9, 130, 1, 1.5);
    // Angled side welt pockets
    strokeLine(48, 92, 57, 104, 1, 2.0);
    strokeLine(47, 94, 55, 105, 2, 1.0);
    strokeLine(108, 92, 99, 104, 1, 2.0);

    // 4. Coat upper torso
    const upper = [
      [50, 29], [106, 29], [109, 44], [106, 75], [50, 75], [47, 44]
    ];
    drawPoly(upper, (x, y) => {
      const u = clamp((x - 47) / 62, 0, 1);
      const v = clamp((y - 29) / 46, 0, 1);
      let d = 0.08 + u * 0.26 + v * 0.08;
      if (v > 0.85) d += 0.20;
      if (u > 0.72) d += 0.20;
      // Right storm flap shadow
      if (x > 80 && y < 48) d += 0.14;
      return gabardine(d, x, y);
    }, 2.6);
    strokeLine(80, 42, 80, 74, 1, 1.8);
    // Subtle epaulettes on both shoulders
    drawPoly([[48, 30], [60, 27], [60, 32], [48, 35]], () => 2, 1.4);
    drawCircle(57, 30, 1.5, 1);
    drawPoly([[108, 30], [96, 27], [96, 32], [108, 35]], (x, y) => gabardine(0.28, x, y), 1.4);
    drawCircle(99, 30, 1.5, 1);

    // 5. Classic double-breasted trench buttons (2x3)
    for (const by of [53, 66, 86]) {
      for (const bx of [68, 90]) {
        const sx = by > 75 ? bx + skirtShift * 0.15 : bx;
        drawCircle(sx, by, 3.6, 1);
        drawCircle(sx, by, 2.3, bayerAt(sx, by) < 0.7 ? 1 : 2);
        setPx(Math.round(sx - 1), Math.round(by - 1), 2);
      }
    }

    // 6. Wide notched lapels & folded high collar
    drawPoly([[60, 20], [78, 42], [58, 56], [48, 40], [52, 24]], (x, y) => {
      const v = clamp((y - 20) / 36, 0, 1);
      return gabardine(0.05 + v * 0.14, x, y);
    }, 2.4);
    strokeLine(56, 26, 61, 35, 1, 1.5); // lapel notch

    drawPoly([[96, 20], [78, 42], [98, 56], [108, 40], [104, 24]], (x, y) => {
      const v = clamp((y - 20) / 36, 0, 1);
      return gabardine(0.22 + v * 0.18, x, y);
    }, 2.4);
    strokeLine(100, 26, 95, 35, 1, 1.5);

    // Folded top collar rims
    drawPoly([[57, 17], [78, 15], [99, 17], [96, 24], [78, 22], [60, 24]], (x, y) => {
      const u = clamp((x - 57) / 42, 0, 1);
      return gabardine(0.08 + u * 0.16, x, y);
    }, 2.2);
    strokeLine(60, 19, 96, 19, 2, 1.2);

    // 7. Waist belt with metallic buckle + gracefully swaying tails
    drawPoly([
      [48, 71], [108, 71], [107, 79], [49, 79]
    ], (x, y) => {
      const u = clamp((x - 48) / 60, 0, 1);
      if (y < 73) return 2;
      return gabardine(0.26 + u * 0.24, x, y);
    }, 2.2);

    // Dangling belt tails swaying organically
    const tail1 = [
      [75, 78], [82, 78],
      [77 + beltSway * 5.2, 108],
      [71 + beltSway * 6.0, 113],
      [67 + beltSway * 5.0, 105]
    ];
    drawPoly(tail1, (x, y) => gabardine(0.32 + ((y - 78) / 35) * 0.18, x, y), 2.1);
    strokeLine(72 + beltSway * 5.5, 108, 76 + beltSway * 3.8, 86, 2, 1.1);

    const tail2 = [
      [81, 78], [87, 78],
      [91 + beltSway * 4.2, 99],
      [86 + beltSway * 4.8, 104],
      [82 + beltSway * 3.8, 97]
    ];
    drawPoly(tail2, (x, y) => gabardine(0.48 + ((y - 78) / 26) * 0.18, x, y), 2.0);

    // Rectangular metallic belt buckle at center
    drawPoly([[71, 69], [87, 69], [87, 81], [71, 81]], (x, y) => {
      const diag = (x - 71) + (y - 69);
      return (diag >= 8 && diag <= 12) ? 2 : 1;
    }, 1.5);
    drawPoly([[74, 72], [84, 72], [84, 78], [74, 78]], () => 2, 0);
    // Belt prong bar
    strokeLine(79, 71, 79, 79, 1, 1.8);
    setPx(75, 73, 2);

    // Crisp airy breeze streaks on right margin
    if (Math.abs(breeze) > 0.4) {
      const sx = breeze > 0 ? 129 : 19;
      const d = breeze > 0 ? 1 : -1;
      strokeLine(sx, 118, sx + d * 8, 116, 1, 1.4);
      strokeLine(sx + d * 2, 124, sx + d * 10, 122, 1, 1.1);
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
return cloth_trench_coat_mono;
},
function(){
const cloth_pajamas_blue_mono = (() => {
  // 水色のパジャマ　12fps・48コマ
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

  // Crisp twinkling diamond star motif in white so it reads unmistakably as cozy pajama stars
  function drawStar(cx, cy, r, halo) {
    const x = Math.round(cx), y = Math.round(cy), ri = Math.round(r);
    if (ri < 2) return;
    if (halo) {
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const md = Math.abs(dx) + Math.abs(dy);
          if (md === ri + 1 || (Math.abs(dx) === 1 && Math.abs(dy) <= ri) || (Math.abs(dy) === 1 && Math.abs(dx) <= ri)) {
            setPx(x + dx, y + dy, 1);
          }
        }
      }
      setPx(x, y - ri - 1, 1); setPx(x, y + ri + 1, 1);
      setPx(x - ri - 1, y, 1); setPx(x + ri + 1, y, 1);
    }
    for (let dy = -ri + 1; dy <= ri - 1; dy++) {
      for (let dx = -ri + 1; dx <= ri - 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= Math.max(1, ri - 2)) setPx(x + dx, y + dy, 2);
      }
    }
    for (let i = -ri; i <= ri; i++) {
      setPx(x + i, y, 2);
      setPx(x, y + i, 2);
    }
  }

  function cottonTone(d, x, y) {
    return bayerAt(x, y) < clamp(d, 0, 1) ? 1 : 2;
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 2.2;
    const bob = Math.sin(ph * 2) * 1.1;
    const legSway = Math.sin(ph - 0.8) * 2.5;

    // 1. Cozy pajama trousers (placed neatly below top shirt)
    const pants = [
      [51, 80],
      [105, 80],
      [110 + legSway, 134],
      [85 + legSway * 0.8, 134],
      [78 + legSway * 0.3, 102],
      [71 + legSway * 0.8, 134],
      [46 + legSway, 134]
    ];
    drawPoly(pants, (x, y) => {
      const u = clamp((x - 46) / 64, 0, 1);
      const v = clamp((y - 80) / 54, 0, 1);
      let d = 0.24 + u * 0.16 + v * 0.08;
      // Soft drop shadow from shirt hem
      if (v < 0.18) d += 0.26;
      // Inner leg shadow crease
      if (Math.abs(x - (78 + legSway * 0.3)) < 6 && v > 0.32) d += 0.18;
      // Crisp bright piping cuffs
      if (v > 0.90) return 2;
      return cottonTone(d, x, y);
    }, 2.6);
    // Crisp dark piping stripe above pant cuffs
    strokeLine(46 + legSway, 128, 71 + legSway * 0.8, 128, 1, 1.8);
    strokeLine(85 + legSway * 0.8, 128, 110 + legSway, 128, 1, 1.8);
    // Soft vertical pant crease lines
    strokeLine(61, 95, 59 + legSway * 0.8, 124, 1, 1.2);
    strokeLine(96, 95, 98 + legSway * 0.8, 124, 1, 1.2);

    // 2. Long cozy sleeves
    const lSleeve = [
      [44, 28],
      [17 + sway * 0.8, 74 + bob * 0.5],
      [34 + sway * 0.9, 80 + bob * 0.5],
      [48, 56]
    ];
    drawPoly(lSleeve, (x, y) => {
      const u = clamp((x - 17) / 31, 0, 1);
      const v = clamp((y - 28) / 52, 0, 1);
      if (y > 70 + bob * 0.5 && x < 36) return 2; // bright white cuff
      return cottonTone(0.18 + u * 0.20 + v * 0.10, x, y);
    }, 2.5);
    strokeLine(19 + sway * 0.8, 70 + bob * 0.5, 34 + sway * 0.9, 76 + bob * 0.5, 1, 1.7);

    const rSleeve = [
      [112, 28],
      [139 + sway * 0.8, 74 - bob * 0.5],
      [122 + sway * 0.9, 80 - bob * 0.5],
      [108, 56]
    ];
    drawPoly(rSleeve, (x, y) => {
      const u = clamp((x - 108) / 31, 0, 1);
      const v = clamp((y - 28) / 52, 0, 1);
      if (y > 70 - bob * 0.5 && x > 120) return 2;
      return cottonTone(0.32 + (1 - u) * 0.16 + v * 0.10, x, y);
    }, 2.5);
    strokeLine(137 + sway * 0.8, 70 - bob * 0.5, 122 + sway * 0.9, 76 - bob * 0.5, 1, 1.7);

    // 3. Relaxed pajama shirt top
    const top = [
      [56, 21], [78, 17], [100, 21],
      [112, 28],
      [110 + sway * 0.4, 58],
      [112 + sway * 0.7, 84 + bob],
      [78 + sway * 0.6, 86 - bob * 0.4],
      [44 + sway * 0.5, 84 + bob],
      [46 + sway * 0.3, 58],
      [44, 28]
    ];
    drawPoly(top, (x, y) => {
      const u = clamp((x - 44) / 68, 0, 1);
      const v = clamp((y - 18) / 68, 0, 1);
      let d = 0.22 + u * 0.20 + v * 0.08;
      if (u < 0.26 && v < 0.62) d -= 0.10;
      if (v > 0.90) return 2; // crisp white piping trim along bottom hem
      if (u > 0.76) d += 0.16;
      return cottonTone(d, x, y);
    }, 2.6);
    strokeLine(45 + sway * 0.5, 79 + bob, 111 + sway * 0.7, 79 + bob, 1, 1.6);

    // Central white piped button placket
    drawPoly([
      [75, 32], [81, 32], [81 + sway * 0.4, 80], [75 + sway * 0.4, 80]
    ], () => 2, 1.5);
    for (const by of [44, 58, 72]) {
      drawCircle(78 + sway * 0.2, by, 2.3, 1);
      setPx(77, by - 1, 2);
    }

    // Cozy chest pocket with white top piping
    drawPoly([[89, 49], [103, 49], [103, 64], [96, 66], [89, 64]], (x, y) => cottonTone(0.30, x, y), 1.6);
    strokeLine(90, 50, 102, 50, 2, 1.8);

    // Dark inner neck cavity
    drawPoly([[62, 20], [78, 16], [94, 20], [84, 34], [72, 34]], (x, y) => cottonTone(0.84, x, y), 1.9);

    // Crisp notched white-trimmed pajama collar wings
    drawPoly([[57, 19], [77, 34], [61, 41], [49, 31]], (x, y) => cottonTone(0.12, x, y), 2.1);
    strokeLine(51, 30, 61, 38, 2, 1.6);
    drawPoly([[99, 19], [79, 34], [95, 41], [107, 31]], (x, y) => cottonTone(0.24, x, y), 2.1);
    strokeLine(105, 30, 95, 38, 2, 1.6);

    // 4. Scattered crisp star pattern that softly twinkles across the fabric
    const stars = [
      [58, 52, 0],
      [63, 68, 12],
      [96, 58, 24],
      [29 + sway * 0.6, 56, 6],
      [126 + sway * 0.6, 56, 18],
      [59 + legSway * 0.5, 102, 30],
      [97 + legSway * 0.5, 114, 38],
      [60 + legSway * 0.7, 120, 44],
      [95 + legSway * 0.4, 96, 16]
    ];
    for (const [sx, sy, lag] of stars) {
      const p = Math.sin((t - lag) * Math.PI * 2 / 48) * 0.5 + 0.5;
      const r = p > 0.72 ? 5 : 3.5;
      drawStar(sx, sy, r, p > 0.65);
    }

    // Two subtle floating sleepy-twinkle stars outside silhouette
    const s1 = Math.max(0, Math.sin(ph));
    if (s1 > 0.35) drawStar(26, 28, Math.round(3 + s1 * 4), true);
    const s2 = Math.max(0, Math.sin(ph + Math.PI));
    if (s2 > 0.35) drawStar(132, 30, Math.round(3 + s2 * 4), true);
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
return cloth_pajamas_blue_mono;
},
function(){
const cloth_swim_trunks_mono = (() => {
  // 海パン水着　12fps・48コマ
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

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    const breeze = Math.sin(ph);
    const legWaveL = Math.sin(ph - 0.5) * 2.8;
    const legWaveR = Math.sin(ph - 1.1) * 3.0;
    const cordSwayL = Math.sin(ph * 1 + 0.3) * 5.2;
    const cordSwayR = Math.sin(ph * 1 + 1.4) * 5.6;

    // 1. Swim trunk body silhouette spanning wide & crisp (~79% occupancy)
    const body = [
      [27, 29],
      [129, 29],
      [139 + legWaveR * 0.7, 118 + breeze * 1.4],
      [88 + legWaveR * 0.4, 128 - breeze * 1.2],
      [78, 92],
      [68 + legWaveL * 0.4, 128 + breeze * 1.2],
      [17 + legWaveL * 0.7, 118 - breeze * 1.4]
    ];

    drawPoly(body, (x, y) => {
      const u = clamp((x - 17) / 122, 0, 1);
      const v = clamp((y - 29) / 100, 0, 1);

      // Sweeping stylized ocean wave crests across both legs
      const waveY1 = 68 + Math.sin((x - 18) * 0.095) * 11 + (x > 78 ? 6 : 0);
      const waveY2 = 96 + Math.cos((x - 24) * 0.11) * 9 - (x > 78 ? 4 : 0);

      // Crisp pure-white foamy wave ribbons bordered by bold ink lines
      const dW1 = y - waveY1;
      const dW2 = y - waveY2;
      if (Math.abs(dW1) < 2.1 || Math.abs(dW2) < 1.8) return 1;
      if (dW1 >= 2.1 && dW1 < 10.5) return 2;
      if (dW2 >= 1.8 && dW2 < 8.5) return 2;

      // Crisp wave shading beneath white crests: deep woodcut ink ocean!
      let dens = 0.28 + u * 0.22; // bright sunlit sky-blue upper zone
      if (y > waveY1 + 10.5 && y < waveY2) {
        const horiz = (y % 4) === 0 ? 0.18 : 0.0;
        dens = 0.56 + u * 0.16 + horiz;
      } else if (y >= waveY2 + 8.5) {
        const cross = (((x + y) % 4) === 0) ? 0.20 : 0.0;
        dens = 0.70 + u * 0.16 + cross;
      }

      // Shadowed crotch fold & right edge volume
      if (Math.abs(x - 78) < 5 && y > 74) dens += 0.24;
      if (v > 0.90) dens += 0.22;
      // Waistband drop shadow
      if (y < 49) dens += 0.26;
      return bayerAt(x, y) < clamp(dens, 0, 1) ? 1 : 2;
    }, 2.8);

    // Side sporty seam stripes + hem stitches
    strokeLine(27, 45, 22 + legWaveL * 0.6, 118 - breeze * 1.4, 2, 2.2);
    strokeLine(25, 45, 20 + legWaveL * 0.6, 118 - breeze * 1.4, 1, 1.3);
    strokeLine(129, 45, 134 + legWaveR * 0.6, 118 + breeze * 1.4, 2, 1.8);

    // Curved front fly stitching seam
    strokeLine(78, 46, 78, 91, 1, 2.0);
    strokeLine(75, 48, 75, 84, 2, 1.0);

    // Lower hem seam stitches
    strokeLine(19 + legWaveL * 0.7, 112 - breeze * 1.4, 67 + legWaveL * 0.4, 121 + breeze * 1.2, 1, 1.5);
    strokeLine(89 + legWaveR * 0.4, 121 - breeze * 1.2, 137 + legWaveR * 0.7, 112 + breeze * 1.4, 1, 1.5);

    // Subtle crisp curling wave foam splashes (white dots with black rim)
    drawCircle(46, 61, 2.8, 1); drawCircle(46, 61, 1.6, 2);
    drawCircle(104, 66, 3.0, 1); drawCircle(104, 66, 1.8, 2);
    drawCircle(56, 89, 2.4, 1); drawCircle(56, 89, 1.3, 2);

    // 2. Elastic gathered waistband with vertical ruffle creases
    drawPoly([[25, 27], [131, 27], [130, 44], [26, 44]], (x, y) => {
      const u = clamp((x - 25) / 106, 0, 1);
      const v = clamp((y - 27) / 17, 0, 1);
      const rib = Math.sin(x * 0.55) > 0.3 ? 0.24 : -0.10;
      if (v < 0.20) return 2;
      return bayerAt(x, y) < clamp(0.32 + u * 0.22 + rib, 0, 1) ? 1 : 2;
    }, 2.6);

    // Back dark waistband opening curve
    strokeLine(30, 26, 78, 22, 1, 1.8);
    strokeLine(78, 22, 126, 26, 1, 1.8);

    // Waist eyelets for the red drawstring
    drawCircle(72, 36, 3.2, 1); drawCircle(72, 36, 1.6, 2);
    drawCircle(84, 36, 3.2, 1); drawCircle(84, 36, 1.6, 2);

    // 3. Fluttering drawstring cords (contrasting dark-edged braided ink/white cord)
    function drawCord(pts) {
      for (let i = 1; i < pts.length; i++) {
        strokeLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1, 4.6);
      }
      for (let i = 1; i < pts.length; i++) {
        strokeLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2, 1.6);
      }
      const end = pts[pts.length - 1];
      drawCircle(end[0], end[1], 2.8, 1);
      setPx(Math.round(end[0] - 1), Math.round(end[1] - 1), 2);
    }

    drawCord([
      [72, 36],
      [63 + cordSwayL * 0.4, 48],
      [54 + cordSwayL * 0.8, 62],
      [48 + cordSwayL, 74]
    ]);
    drawCord([
      [84, 36],
      [94 + cordSwayR * 0.4, 48],
      [104 + cordSwayR * 0.8, 60],
      [110 + cordSwayR, 72]
    ]);
    // Center bow loops
    strokeLine(78, 36, 67, 29, 1, 4.0); strokeLine(78, 36, 67, 29, 2, 1.3);
    strokeLine(78, 36, 89, 29, 1, 4.0); strokeLine(78, 36, 89, 29, 2, 1.3);
    drawCircle(78, 36, 3.6, 1);
    setPx(77, 35, 2);

    // 4. Crisp ocean-breeze glints along white wave crests
    const g1 = Math.sin(ph);
    if (g1 > 0.2) drawSpark(42, 74, Math.round(2 + g1 * 4));
    const g2 = Math.sin(ph + 2.1);
    if (g2 > 0.2) drawSpark(112, 81, Math.round(2 + g2 * 4));
    const g3 = Math.sin(ph + 4.2);
    if (g3 > 0.2) drawSpark(98, 104, Math.round(2 + g3 * 3.5));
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
return cloth_swim_trunks_mono;
},
function(){
const cloth_socks_striped_mono = (() => {
  // 縞模様の靴下　12fps・48コマ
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

  // Transform a point around pivot (px, py) by angle rad + offset (ox, oy)
  function xform(pts, px, py, ang, ox, oy) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return pts.map(([x, y]) => {
      const dx = x - px, dy = y - py;
      return [px + dx * ca - dy * sa + ox, py + dx * sa + dy * ca + oy];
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

  // Render a single cheerful knit crew sock facing +1 (right) or -1 (left)
  function drawSock(cx, topY, dir, pivotY, ang, bobY) {
    // Local coords relative to (0, 0) at cuff center, facing +X
    const local = [
      [-15, 0], [15, 0],
      [16, 54], [21, 65],
      [34, 76], [39, 85],
      [37, 94], [28, 99],
      [-3, 92], [-16, 84],
      [-19, 71], [-15, 54]
    ];
    const pts = local.map(([lx, ly]) => [cx + lx * dir, topY + ly]);
    const pivX = cx;
    const pivY = topY + pivotY;
    const tPts = xform(pts, pivX, pivY, ang * dir, 0, bobY);

    const ca = Math.cos(-ang * dir), sa = Math.sin(-ang * dir);
    function toLocal(x, y) {
      const dx = x - pivX;
      const dy = y - (pivY + bobY);
      const ux = dx * ca - dy * sa;
      const uy = dx * sa + dy * ca + pivotY;
      return [ux * dir, uy];
    }

    drawPoly(tPts, (x, y) => {
      const [lx, ly] = toLocal(x, y);
      // Cylindrical side shadow across knit tube
      const shade = clamp((lx + 22) / 48, 0, 1);
      const sideBias = (dir > 0 ? shade : 1 - shade) * 0.24 - 0.08;
      // Subtle knit ribbing V/vertical texture
      const knitRib = ((Math.round(lx) % 4) === 0) ? 0.12 : -0.04;

      // Reinforced dark toe cap
      const dToe = Math.hypot((lx - 33) / 12, (ly - 86) / 13);
      if (dToe < 1.0) {
        return bayerAt(x, y) < clamp(0.80 + sideBias * 0.6, 0.55, 0.96) ? 1 : 2;
      }
      // Reinforced mid-dark knit heel patch
      const dHeel = Math.hypot((lx + 13) / 12, (ly - 77) / 12);
      if (dHeel < 1.0) {
        return bayerAt(x, y) < clamp(0.56 + knitRib + sideBias, 0.30, 0.85) ? 1 : 2;
      }
      // Top ribbed cuff (vertical knit lines)
      if (ly < 18) {
        const cuffRib = ((Math.round(lx) % 3) === 0);
        if (ly < 4) return 2; // clean top edge
        if (ly >= 15) return 1; // crisp cuff bottom seam
        return cuffRib ? 1 : (bayerAt(x, y) < 0.14 + sideBias ? 1 : 2);
      }

      // Cheerful striped bands: red (mid), white (paper), navy (dark)
      // Curve stripe slightly around the cylinder!
      const bandCoord = ly + Math.sin(clamp((lx + 18) / 36, 0, 1) * Math.PI) * 3.0;
      // Diagonal bands along the foot front
      const stripeY = ly > 66 ? ly + (lx - 10) * 0.62 : bandCoord;
      const bandIdx = Math.floor((stripeY - 18) / 12) % 3;

      if (bandIdx === 0) {
        // Red band: balanced mid-tone Bayer knit
        return bayerAt(x, y) < clamp(0.46 + sideBias + knitRib * 0.6, 0.18, 0.80) ? 1 : 2;
      }
      if (bandIdx === 1) {
        // Crisp white band (airy shadow on far side only)
        return bayerAt(x, y) < clamp(0.06 + sideBias * 0.7, 0.0, 0.34) ? 1 : 2;
      }
      // Deep navy band: rich dark knit with crisp micro-stipple highlights
      return bayerAt(x, y) < clamp(0.84 + sideBias * 0.5 + knitRib * 0.3, 0.60, 0.96) ? 1 : 2;
    }, 2.6);

    // Top inner dark cuff opening ellipse (so socks look hollow and 3D!)
    const opening = [
      [cx - 13 * dir, topY - 1],
      [cx, topY - 4],
      [cx + 13 * dir, topY - 1],
      [cx, topY + 2]
    ];
    drawPoly(xform(opening, pivX, pivY, ang * dir, 0, bobY), (x, y) => bayerAt(x, y) < 0.88 ? 1 : 2, 1.8);

    // Crisp rim highlight along top cuff lip
    const lipL = xform([[cx - 13 * dir, topY + 2]], pivX, pivY, ang * dir, 0, bobY)[0];
    const lipR = xform([[cx + 13 * dir, topY + 2]], pivX, pivY, ang * dir, 0, bobY)[0];
    strokeLine(lipL[0], lipL[1], lipR[0], lipR[1], 2, 1.6);

    // Heel curved seam stitch
    const hA = xform([[cx - 3 * dir, topY + 68]], pivX, pivY, ang * dir, 0, bobY)[0];
    const hB = xform([[cx - 2 * dir, topY + 86]], pivX, pivY, ang * dir, 0, bobY)[0];
    strokeLine(hA[0], hA[1], hB[0], hB[1], 1, 1.5);
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    // Alternating bouncy toe-tap rhythm ("tonton!") with smooth continuous sway
    const tapL = Math.sin(ph);
    const tapR = Math.sin(ph + Math.PI);

    const angL = -0.07 + tapL * 0.12;
    const bobL = -Math.max(0, tapL) * 5.2 - Math.sin(ph * 2) * 1.2;
    const angR = 0.06 + tapR * 0.12;
    const bobR = -Math.max(0, tapR) * 5.2 + Math.sin(ph * 2) * 1.2;

    // Slight cast ink ground ticks when each toe taps down
    if (tapL < -0.45) {
      strokeLine(26, 130, 42, 130, 1, 1.5);
      strokeLine(30, 134, 38, 134, 1, 1.1);
    }
    if (tapR < -0.45) {
      strokeLine(114, 128, 130, 128, 1, 1.5);
      strokeLine(118, 132, 126, 132, 1, 1.1);
    }

    drawSock(55, 29, -1, 54, angL, bobL);
    drawSock(101, 25, 1, 54, angR, bobR);

    // Crisp cheerful motion sparkles on alternate beats (kept comfortably inside margins)
    const sp1 = Math.sin(ph);
    if (sp1 > 0.35) drawSpark(26, 39, Math.round(2 + sp1 * 3.2));
    const sp2 = Math.sin(ph + Math.PI);
    if (sp2 > 0.35) drawSpark(130, 35, Math.round(2 + sp2 * 3.2));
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
return cloth_socks_striped_mono;
},
function(){
const cloth_leather_loafers_mono = (() => {
  // 茶色のローファー　12fps・48コマ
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

  // Rich polished calfskin engraving texture with curved shading
  function leatherTone(density, x, y) {
    const grain = ((x * 3 + y) % 7 === 0) ? 0.08 : -0.02;
    if (density > 0.72 && ((x + y) % 3 === 0 || (x - y) % 4 === 0)) return 1;
    return bayerAt(x, y) < clamp(density + grain, 0, 1) ? 1 : 2;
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

  // Draw one classic glossy penny loafer anchored at bottom-left heel (ox, oy)
  function drawLoafer(ox, oy, sheenPos) {
    // 1. Stacked leather sole & sturdy block heel
    const sole = [
      [ox, oy],
      [ox + 28, oy],
      [ox + 30, oy - 6],
      [ox + 48, oy - 6],
      [ox + 95, oy - 4],
      [ox + 96, oy - 9],
      [ox, oy - 11]
    ];
    drawPoly(sole, (x, y) => {
      const dy = oy - y;
      // Stacked leather layers
      if (dy === 3 || dy === 6) return 1;
      return bayerAt(x, y) < 0.88 ? 1 : 2;
    }, 2.4);

    // 2. Main upper leather body (sculpted almond toe & raised tongue)
    const upper = [
      [ox, oy - 10],
      [ox + 2, oy - 34],
      [ox + 8, oy - 38],
      [ox + 18, oy - 32],
      [ox + 32, oy - 33],
      [ox + 41, oy - 43], // raised loafer tongue
      [ox + 49, oy - 41],
      [ox + 58, oy - 31],
      [ox + 77, oy - 26],
      [ox + 92, oy - 18],
      [ox + 95, oy - 10],
      [ox + 48, oy - 8],
      [ox + 2, oy - 10]
    ];

    drawPoly(upper, (x, y) => {
      const u = clamp((x - ox) / 96, 0, 1);
      const v = clamp((oy - 10 - y) / 34, 0, 1);

      // Rich glossy leather base value (darker near sole & heel, brighter upper vamp)
      let d = 0.72 - v * 0.28 + (u < 0.3 ? 0.14 : 0);
      if (v < 0.24) d += 0.20; // crisp shadow along welt seam

      // Sweeping glossy specular band gliding smoothly along the polished vamp!
      const glossCoord = (x - ox) * 0.75 + (oy - y) * 0.65;
      const distGloss = Math.abs(glossCoord - sheenPos);
      if (u > 0.32 && distGloss < 5.5 && v > 0.28 && v < 0.88) {
        return 2; // razor-crisp white reflection stripe!
      }
      if (u > 0.32 && distGloss >= 5.5 && distGloss < 8.5 && v > 0.26 && v < 0.90) {
        return bayerAt(x, y) < 0.35 ? 1 : 2;
      }

      // Static subtle curved upper vamp highlight for constant 3D read
      const ridge = Math.hypot((u - 0.70) / 0.16, (v - 0.56) / 0.14);
      if (ridge < 1.0) d -= (1.0 - ridge) * 0.36;

      return leatherTone(d, x, y);
    }, 2.7);

    // Dark hollow shoe collar opening (interior cavity)
    drawPoly([
      [ox + 9, oy - 35],
      [ox + 18, oy - 30],
      [ox + 34, oy - 31],
      [ox + 40, oy - 38],
      [ox + 30, oy - 38],
      [ox + 15, oy - 38]
    ], (x, y) => {
      const v = clamp((oy - 30 - y) / 8, 0, 1);
      return v < 0.5 ? 1 : (bayerAt(x, y) < 0.76 ? 1 : 2);
    }, 1.8);
    // Crisp top collar inner leather rim highlight
    strokeLine(ox + 9, oy - 37, ox + 19, oy - 32, 2, 1.3);
    strokeLine(ox + 19, oy - 32, ox + 35, oy - 33, 2, 1.2);

    // 3. Classic apron moccasin stitching arc over toe box
    strokeLine(ox + 56, oy - 28, ox + 75, oy - 23, 1, 1.8);
    strokeLine(ox + 75, oy - 23, ox + 84, oy - 17, 1, 1.8);
    strokeLine(ox + 56, oy - 26, ox + 74, oy - 21, 2, 1.1);
    for (let i = 0; i < 6; i++) {
      setPx(ox + 58 + i * 4, oy - 26 + Math.floor(i * 1.1), 1);
    }

    // 4. Raised penny-keeper saddle strap across instep
    drawPoly([
      [ox + 42, oy - 34],
      [ox + 52, oy - 32],
      [ox + 56, oy - 13],
      [ox + 46, oy - 13]
    ], (x, y) => {
      if (y < oy - 29) return 2;
      return leatherTone(0.58, x, y);
    }, 1.9);
    // Signature diamond cutout slot in penny strap
    drawPoly([
      [ox + 46, oy - 24],
      [ox + 52, oy - 23],
      [ox + 52, oy - 19],
      [ox + 46, oy - 20]
    ], () => 1, 0.8);
    setPx(ox + 49, oy - 21, 2);

    // 5. Crisp white welt stitch dashes along upper sole edge
    for (let wx = ox + 4; wx < ox + 93; wx += 5) {
      setPx(wx, oy - 10, 2);
      setPx(wx + 1, oy - 10, 2);
    }

    // Static crisp glossy toe rim highlight dot
    strokeLine(ox + 80, oy - 21, ox + 90, oy - 15, 2, 1.5);
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    // Traveling polished specular sheen sweeps from heel toward glossy toe
    const sheenBack = 25 + ((t * 2.2) % 105);
    const sheenFront = 25 + (((t + 16) * 2.2) % 105);

    // Subtle crisp ground contact hash ticks beneath shoes
    strokeLine(16, 86, 108, 86, 1, 1.5);
    strokeLine(48, 121, 141, 121, 1, 1.5);

    // Back (upper-left) loafer
    drawLoafer(16, 84, sheenBack);
    // Front (lower-right) loafer slightly overlapping in crisp depth
    drawLoafer(44, 119, sheenFront);

    // Crisp twinkles popping on polished leather toes when sheen arrives
    const g1 = Math.sin(ph - 0.8);
    if (g1 > 0.35) drawSpark(96, 61, Math.round(2 + g1 * 4));
    const g2 = Math.sin(ph + Math.PI * 0.7);
    if (g2 > 0.35) drawSpark(126, 97, Math.round(2 + g2 * 4.5));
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
return cloth_leather_loafers_mono;
},
function(){
const cloth_blue_sandals_mono = (() => {
  // 青いスポーツサンダル　12fps・48コマ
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

  // Crisp water droplet (white core inside solid ink teardrop)
  function drawDroplet(cx, cy, s) {
    const pts = [
      [cx, cy - 6 * s],
      [cx + 4 * s, cy + 1 * s],
      [cx + 3 * s, cy + 5 * s],
      [cx, cy + 6 * s],
      [cx - 3 * s, cy + 5 * s],
      [cx - 4 * s, cy + 1 * s]
    ];
    drawPoly(pts, () => 2, 1.8);
    setPx(Math.round(cx - 1), Math.round(cy + 2 * s), 1);
  }

  // Sporty blue sandal with chunky white sole anchored at bottom-left (ox, oy)
  function drawSandal(ox, oy, bobY) {
    const y0 = oy + bobY;

    // 1. Back heel strap behind footbed
    drawPoly([
      [ox + 6, y0 - 15],
      [ox + 12, y0 - 38],
      [ox + 22, y0 - 38],
      [ox + 19, y0 - 15]
    ], (x, y) => bayerAt(x, y) < 0.72 ? 1 : 2, 2.3);

    // 2. Dark sculpted top footbed insole
    drawPoly([
      [ox + 4, y0 - 14],
      [ox + 84, y0 - 14],
      [ox + 92, y0 - 10],
      [ox + 2, y0 - 10]
    ], (x, y) => bayerAt(x, y) < 0.84 ? 1 : 2, 1.8);

    // 3. Thick chunky pure-WHITE sport sole with grooved midsole & black tread teeth
    const sole = [
      [ox + 1, y0 - 11],
      [ox + 93, y0 - 11],
      [ox + 96, y0 - 4],
      [ox + 88, y0],
      [ox + 3, y0],
      [ox + 1, y0 - 4]
    ];
    drawPoly(sole, (x, y) => {
      const dy = y0 - y;
      // Black rubber outsole tread along bottom edge
      if (dy <= 2.5) return (Math.floor((x - ox) / 5) % 2 === 0 || dy <= 1) ? 1 : 2;
      // Subtle engraved midsole bevel crease
      if (dy === 5) return bayerAt(x, y) < 0.35 ? 1 : 2;
      return bayerAt(x, y) < 0.05 ? 1 : 2; // crisp snowy white EVA foam!
    }, 2.6);

    // Sole bright highlight line
    strokeLine(ox + 5, y0 - 8, ox + 89, y0 - 8, 2, 1.4);

    // 4. Sculpted royal-blue straps (rich mid-dark Bayer webbing with crisp white stitching!)
    // Rear ankle cuff strap
    drawPoly([
      [ox + 7, y0 - 38],
      [ox + 39, y0 - 37],
      [ox + 41, y0 - 29],
      [ox + 9, y0 - 30]
    ], (x, y) => {
      const v = clamp((y - (y0 - 38)) / 9, 0, 1);
      if (v < 0.22) return 2; // glossy upper strap rim
      return bayerAt(x, y) < 0.56 + v * 0.16 ? 1 : 2;
    }, 2.3);

    // Side vertical anchor webbing connecting ankle strap down to sole
    drawPoly([
      [ox + 18, y0 - 30],
      [ox + 28, y0 - 30],
      [ox + 30, y0 - 10],
      [ox + 16, y0 - 10]
    ], (x, y) => {
      const u = clamp((x - (ox + 16)) / 14, 0, 1);
      return bayerAt(x, y) < 0.48 + u * 0.22 ? 1 : 2;
    }, 2.2);

    // Diagonal instep webbing strap + crisp buckle clasp
    drawPoly([
      [ox + 32, y0 - 31],
      [ox + 43, y0 - 30],
      [ox + 52, y0 - 10],
      [ox + 41, y0 - 10]
    ], (x, y) => {
      const u = clamp((x - (ox + 32)) / 20, 0, 1);
      return bayerAt(x, y) < 0.44 + u * 0.24 ? 1 : 2;
    }, 2.2);

    // Front toe webbing strap
    drawPoly([
      [ox + 60, y0 - 24],
      [ox + 76, y0 - 20],
      [ox + 80, y0 - 10],
      [ox + 62, y0 - 10]
    ], (x, y) => {
      const v = clamp((y - (y0 - 24)) / 14, 0, 1);
      if (v < 0.24) return 2;
      return bayerAt(x, y) < 0.50 + v * 0.18 ? 1 : 2;
    }, 2.3);

    // Sporty rectangular buckle hardware on front ankle strap
    drawPoly([
      [ox + 28, y0 - 39],
      [ox + 39, y0 - 39],
      [ox + 39, y0 - 28],
      [ox + 28, y0 - 28]
    ], () => 1, 1.3);
    drawPoly([
      [ox + 31, y0 - 36],
      [ox + 36, y0 - 36],
      [ox + 36, y0 - 31],
      [ox + 31, y0 - 31]
    ], () => 2, 0);
    setPx(ox + 29, y0 - 38, 2);

    // Neat white stitch dashes on blue webbing
    strokeLine(ox + 64, y0 - 17, ox + 75, y0 - 14, 2, 1.2);
    strokeLine(ox + 22, y0 - 25, ox + 22, y0 - 15, 2, 1.1);
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    // Playful alternating sandal hop ("pon! pon!")
    const hopTop = -Math.max(0, Math.sin(ph * 2)) * 6.5;
    const hopBot = -Math.max(0, Math.sin(ph * 2 + Math.PI)) * 6.5;

    // Ground contact ripple ticks
    strokeLine(22, 74, 98, 74, 1, 1.3);
    strokeLine(50, 126, 126, 126, 1, 1.3);

    drawSandal(16, 70, hopTop);
    drawSandal(44, 122, hopBot);

    // Sparkling bouncing water droplets ("水滴が光る") placed cozily near the sandals
    const d1 = ((t + 4) % 24) / 24;
    if (d1 < 0.78) {
      drawDroplet(116 + d1 * 6, 48 - Math.sin(d1 / 0.78 * Math.PI) * 11, 0.95 - d1 * 0.3);
    }
    const d2 = ((t + 16) % 24) / 24;
    if (d2 < 0.78) {
      drawDroplet(34 - d2 * 5, 98 - Math.sin(d2 / 0.78 * Math.PI) * 10, 0.90 - d2 * 0.3);
    }
    const d3 = ((t + 10) % 24) / 24;
    if (d3 < 0.68) {
      drawDroplet(126, 86 - Math.sin(d3 / 0.68 * Math.PI) * 8, 0.75);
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
return cloth_blue_sandals_mono;
},
function(){
const cloth_sun_hat_mono = (() => {
  // 白い日よけ帽　12fps・48コマ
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
    const bob = Math.sin(ph) * 2.2;
    const brimWaveL = Math.sin(ph - 0.5) * 3.4;
    const brimWaveR = Math.sin(ph + 0.9) * 3.2;
    const ribbonFlutter = Math.sin(ph - 0.9) * 4.8;

    // 1. Wide breezy undulating summer brim (upper lit face + shadowed curling rim)
    const brimPts = [];
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const a = i / steps * Math.PI * 2;
      const wave = Math.sin(a * 3 + ph) * 2.4 + (Math.cos(a) < 0 ? brimWaveL : brimWaveR) * Math.abs(Math.cos(a)) * 0.6;
      const rx = 64;
      const ry = 26 + (Math.sin(a) > 0 ? 5 : 0);
      brimPts.push([78 + Math.cos(a) * rx, 94 + bob + Math.sin(a) * ry + wave]);
    }

    drawPoly(brimPts, (x, y) => {
      const dx = (x - 78) / 64;
      const dy = (y - (94 + bob)) / 30;
      const dist = Math.hypot(dx, dy);

      // Subtle concentric stitched cotton weave lines
      const stitch = Math.abs((dist * 14) % 1.0 - 0.5) < 0.06 && ((x + y) & 1) === 0;
      // Front curling lower rim casts clean crisp shadow under brim
      if (dy > 0.42 && dist > 0.72) {
        return bayerAt(x, y) < 0.42 + (dy - 0.42) * 0.72 ? 1 : 2;
      }
      // Subtle cast shadow right around crown base
      if (dist < 0.58 && dx > -0.1) {
        return bayerAt(x, y) < 0.28 + (0.58 - dist) * 0.45 ? 1 : 2;
      }
      // Right curve airy shading
      let d = 0.02 + Math.max(0, dx) * 0.14 + Math.max(0, dy) * 0.10;
      if (stitch && dist > 0.48) d += 0.12;
      return bayerAt(x, y) < d ? 1 : 2;
    }, 2.8);

    // Subtle crisp brim outer highlight arc on sunlit left side
    strokeLine(22, 86 + bob + brimWaveL * 0.5, 42, 74 + bob, 2, 1.8);

    // 2. Crisp dark underside fold line under the drooping front left lip
    const underPts = [
      [19, 98 + bob + brimWaveL * 0.5],
      [42, 114 + bob + brimWaveL * 0.3],
      [78, 121 + bob],
      [115, 115 + bob + brimWaveR * 0.3],
      [136, 100 + bob + brimWaveR * 0.5],
      [115, 111 + bob + brimWaveR * 0.3],
      [78, 116 + bob],
      [42, 110 + bob + brimWaveL * 0.3]
    ];
    drawPoly(underPts, (x, y) => {
      const diag = ((x + y) % 3 === 0);
      return diag || bayerAt(x, y) < 0.52 ? 1 : 2;
    }, 1.4);

    // 3. Airy rounded white fabric dome crown
    const crown = [];
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI + i / 18 * Math.PI;
      crown.push([78 + Math.cos(a) * 34, 73 + bob + Math.sin(a) * 41]);
    }
    crown.push([112, 87 + bob], [78, 95 + bob], [44, 87 + bob]);

    drawPoly(crown, (x, y) => {
      const u = (x - 78) / 34;
      const v = clamp((y - (32 + bob)) / 62, 0, 1);
      // Keep sunlit dome luminous snowy paper white!
      let d = 0.0;
      if (u > 0.15) d += (u - 0.15) * 0.28;
      if (u > 0.62) d += (u - 0.62) * 0.52;
      if (v > 0.72) d += (v - 0.72) * 0.22;
      // Soft cotton crown panel seam curves
      const seam = Math.abs(Math.abs(u) - 0.38) < 0.035 && v > 0.15 && v < 0.75;
      if (seam && (y & 3) === 0) return 1;
      return bayerAt(x, y) < clamp(d, 0, 0.75) ? 1 : 2;
    }, 2.7);

    // 4. Mid-tone light-blue silk ribbon band wrapping crown base
    const band = [
      [43, 71 + bob],
      [78, 79 + bob],
      [113, 71 + bob],
      [114, 87 + bob],
      [78, 95 + bob],
      [42, 87 + bob]
    ];
    drawPoly(band, (x, y) => {
      const u = (x - 78) / 36;
      const bandTop = 79 + bob - u * u * 8;
      const v = clamp((y - bandTop) / 16, 0, 1);
      // Silk sheen highlight stripe along upper-left ribbon curve
      if (v > 0.18 && v < 0.34 && u < 0.35) return 2;
      const horiz = (y % 4 === 0) ? 0.08 : 0.0;
      return bayerAt(x, y) < clamp(0.32 + Math.max(0, u) * 0.30 + horiz, 0.15, 0.76) ? 1 : 2;
    }, 2.3);

    // 5. Sculptural ribbon bow & gracefully fluttering tails on right side
    const tail1 = [
      [105, 83 + bob],
      [112, 86 + bob],
      [130 + ribbonFlutter * 0.8, 102 + bob],
      [126 + ribbonFlutter * 0.9, 108 + bob],
      [118 + ribbonFlutter * 0.7, 103 + bob]
    ];
    drawPoly(tail1, (x, y) => bayerAt(x, y) < 0.44 + ((y - 83) / 30) * 0.16 ? 1 : 2, 2.2);

    const tail2 = [
      [103, 84 + bob],
      [109, 86 + bob],
      [116 + ribbonFlutter * 0.45, 111 + bob],
      [109 + ribbonFlutter * 0.5, 113 + bob],
      [101 + ribbonFlutter * 0.35, 106 + bob]
    ];
    drawPoly(tail2, (x, y) => bayerAt(x, y) < 0.52 ? 1 : 2, 2.1);

    // Left bow loop
    drawPoly([
      [102, 79 + bob],
      [86, 67 + bob],
      [80, 74 + bob],
      [84, 83 + bob],
      [99, 84 + bob]
    ], (x, y) => {
      const v = clamp((y - (67 + bob)) / 17, 0, 1);
      if (v < 0.25) return 2;
      return bayerAt(x, y) < 0.30 + v * 0.24 ? 1 : 2;
    }, 2.2);

    // Right bow loop
    drawPoly([
      [107, 79 + bob],
      [124, 68 + bob + ribbonFlutter * 0.25],
      [131, 76 + bob + ribbonFlutter * 0.25],
      [126, 85 + bob + ribbonFlutter * 0.2],
      [109, 84 + bob]
    ], (x, y) => {
      const v = clamp((y - (68 + bob)) / 17, 0, 1);
      if (v < 0.22) return 2;
      return bayerAt(x, y) < 0.38 + v * 0.28 ? 1 : 2;
    }, 2.2);

    // Center bow knot
    drawPoly([
      [100, 77 + bob], [110, 77 + bob], [110, 86 + bob], [100, 86 + bob]
    ], (x, y) => bayerAt(x, y) < 0.52 ? 1 : 2, 2.0);
    setPx(103, Math.round(79 + bob), 2);
    setPx(104, Math.round(79 + bob), 2);

    // Light crisp breeze arcs floating beside brim
    const bPeak = Math.sin(ph);
    if (Math.abs(bPeak) > 0.45) {
      const sx = bPeak > 0 ? 128 : 16;
      const d = bPeak > 0 ? 1 : -1;
      strokeLine(sx, 56 + bob, sx + d * 8, 54 + bob, 1, 1.3);
      strokeLine(sx + d * 2, 62 + bob, sx + d * 10, 61 + bob, 1, 1.0);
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
return cloth_sun_hat_mono;
},
function(){
const cloth_apron_green_mono = (() => {
  // 緑のエプロン　12fps・48コマ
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

  // Sturdy canvas cotton linen weave with subtle slubs & Bayer shading
  function canvasWeave(d, x, y) {
    const slub = ((y & 3) === 0 && (x % 7) === 0) ? 0.11 : ((x & 3) === 0 && (y % 7) === 0) ? 0.08 : -0.02;
    if (d > 0.62 && ((x + y) % 4 === 0)) return 1;
    return bayerAt(x, y) < clamp(d + slub, 0, 1) ? 1 : 2;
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

  function drawStrap(pts, width) {
    for (let i = 1; i < pts.length; i++) {
      strokeLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1, width + 3.4);
    }
    for (let i = 1; i < pts.length; i++) {
      strokeLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2, width);
    }
  }

  function drawScene(t) {
    const ph = t * Math.PI * 2 / 48;
    const sway = Math.sin(ph);
    const hemShift = Math.sin(ph - 0.7) * 4.5;
    const hemRipple = Math.sin(ph * 2) * 1.8;
    const tieL = Math.sin(ph - 0.3) * 4.6;
    const tieR = Math.sin(ph - 1.1) * 5.0;

    // 1. White cotton neck loop arcing crisply above the bib
    const neckLoop = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + i / 14 * Math.PI;
      neckLoop.push([78 + Math.cos(a) * 17, 41 + Math.sin(a) * 23]);
    }
    drawStrap(neckLoop, 4.2);

    // 2. Fluttering white waist tie ribbons extending behind/beside waist
    drawStrap([
      [44, 70],
      [31 + tieL * 0.4, 78],
      [22 + tieL * 0.8, 93],
      [19 + tieL, 108]
    ], 3.8);
    drawStrap([
      [112, 70],
      [125 + tieR * 0.4, 78],
      [134 + tieR * 0.8, 92],
      [136 + tieR, 107]
    ], 3.8);

    // 3. Main apron silhouette (bib -> curved armholes -> flowing skirt hem)
    const apron = [
      [58, 36],
      [98, 36],
      [101, 51],
      [112, 68],
      [115 + hemShift * 0.6, 104],
      [119 + hemShift, 132 + sway * 1.4],
      [101 + hemShift * 0.9, 136 - hemRipple],
      [78 + hemShift * 0.8, 133 + hemRipple],
      [56 + hemShift * 0.7, 137 - hemRipple],
      [37 + hemShift * 0.6, 132 - sway * 1.4],
      [41 + hemShift * 0.4, 104],
      [44, 68],
      [55, 51]
    ];

    drawPoly(apron, (x, y) => {
      const u = clamp((x - 37) / 82, 0, 1);
      const v = clamp((y - 36) / 100, 0, 1);
      let d = 0.30 + u * 0.24 + v * 0.08;
      // Bright lit upper-left bib highlight
      if (v < 0.28 && u < 0.48) d -= 0.14;
      // Graceful billowing fabric folds rippling toward bottom hem
      if (v > 0.36) {
        const fold = Math.sin((x - 78 - hemShift * 0.5) * 0.17);
        d += fold * 0.13 * v;
      }
      // Deeper right-side canvas shading
      if (u > 0.75) d += (u - 0.75) * 0.75;
      // Crisp lower hem shadow
      if (v > 0.91) d += 0.18;
      return canvasWeave(d, x, y);
    }, 2.7);

    // Bright edge highlight on left armhole & bib top
    strokeLine(60, 38, 96, 38, 2, 1.4);
    strokeLine(57, 42, 46, 68, 2, 1.5);

    // Subtle crisp vertical fold lines inside skirt
    strokeLine(58, 108, 55 + hemShift * 0.7, 131, 1, 1.4);
    strokeLine(99, 108, 104 + hemShift * 0.9, 131, 1, 1.4);
    strokeLine(39 + hemShift * 0.6, 128, 117 + hemShift, 128, 1, 1.4);

    // 4. White waist band loops stitched onto left & right edges
    drawStrap([[42, 70], [50, 70]], 3.6);
    drawStrap([[106, 70], [114, 70]], 3.6);
    // Cute tiny crisp white stitched waist seam dashes
    for (let sx = 54; sx <= 102; sx += 5) {
      setPx(sx, 70, 2);
      setPx(sx + 1, 70, 2);
    }

    // 5. Large stitched front kangaroo pocket with center divider seam
    const pShift = hemShift * 0.25;
    const pocket = [
      [56 + pShift, 82],
      [100 + pShift, 82],
      [101 + pShift, 108],
      [97 + pShift, 113],
      [59 + pShift, 113],
      [55 + pShift, 108]
    ];
    drawPoly(pocket, (x, y) => {
      const u = clamp((x - (55 + pShift)) / 46, 0, 1);
      const v = clamp((y - 82) / 31, 0, 1);
      let d = 0.24 + u * 0.20 + v * 0.12;
      if (v < 0.14) return 2; // bright top lip highlight!
      return canvasWeave(d, x, y);
    }, 2.2);
    // Pocket drop shadow below bottom edge
    strokeLine(58 + pShift, 115, 98 + pShift, 115, 1, 1.6);
    // Center divider stitch seam + bright dashed top stitches
    strokeLine(78 + pShift, 84, 78 + pShift, 112, 1, 1.4);
    for (let sx = 58; sx <= 98; sx += 4) {
      setPx(Math.round(sx + pShift), 86, 1);
      setPx(Math.round(sx + pShift), 110, 2);
    }

    // Crisp metal/button strap attachments on top bib corners
    drawPoly([[57, 36], [62, 36], [62, 41], [57, 41]], () => 2, 1.5);
    setPx(59, 38, 1);
    drawPoly([[94, 36], [99, 36], [99, 41], [94, 41]], () => 2, 1.5);
    setPx(96, 38, 1);

    // Subtle crisp breeze motion marks beside waving hem
    if (Math.abs(sway) > 0.45) {
      const sx = sway > 0 ? 127 : 20;
      const d = sway > 0 ? 1 : -1;
      strokeLine(sx, 121, sx + d * 7, 119, 1, 1.3);
      strokeLine(sx + d * 2, 127, sx + d * 8, 125, 1, 1.0);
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
return cloth_apron_green_mono;
}
]);
