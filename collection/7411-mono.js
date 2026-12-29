window.pixelBatch("7411-mono",[
function(){
const floating_lotus_root_isle_mono = (() => {
  // 根を垂らして浮かぶ小草島 12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const TAU = Math.PI * 2;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 transparent, 1 PAPER, 2 INK
  const base = new Uint8Array(size * size);
  const rootTips = [
    { x: 43, y: 118, phase: 0 },
    { x: 60, y: 125, phase: 14 },
    { x: 96, y: 120, phase: 22 },
    { x: 115, y: 109, phase: 8 }
  ];

  function distSegInfo(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1) : 0;
    const nx = ax + dx * t;
    const ny = ay + dy * t;
    return { d: Math.hypot(px - nx, py - ny), t, nx, ny, dx, dy };
  }

  // Thick organic hanging roots built as tapered piecewise splines
  const roots = [
    [
      [48, 78, 7.2], [44, 92, 6.2], [41, 106, 4.8], [43, 117, 3.3]
    ],
    [
      [62, 82, 8.0], [60, 96, 6.8], [58, 110, 5.1], [60, 124, 3.4]
    ],
    [
      [78, 84, 7.6], [76, 98, 5.8], [72, 111, 3.8]
    ],
    [
      [94, 82, 7.8], [97, 96, 6.5], [99, 108, 4.8], [96, 119, 3.2]
    ],
    [
      [108, 76, 6.6], [112, 89, 5.5], [115, 100, 4.2], [115, 108, 3.0]
    ],
    // Secondary branchlets
    [
      [44, 93, 4.0], [34, 102, 2.8]
    ],
    [
      [98, 95, 4.2], [107, 104, 2.6]
    ]
  ];

  // Small moss tuft sprouts on crown
  const sprouts = [
    [60, 34, 52, 24, 2.6],
    [63, 33, 66, 20, 3.0],
    [66, 35, 76, 27, 2.4]
  ];

  // Tiny grass island flowers arranged asymmetrically as crisp 4-petal cross blossoms
  const flowers = [
    [43, 52],
    [71, 41],
    [106, 51],
    [87, 57]
  ];

  function evalRoots(x, y) {
    let bestMargin = -999;
    let bestU = 0;
    let bestT = 0;
    let bestSide = 0;
    for (let r = 0; r < roots.length; r++) {
      const pts = roots[r];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const info = distSegInfo(x, y, a[0], a[1], b[0], b[1]);
        const rad = a[2] + (b[2] - a[2]) * info.t;
        const margin = rad - info.d;
        if (margin > bestMargin) {
          bestMargin = margin;
          bestT = info.t;
          const len = Math.hypot(info.dx, info.dy) || 1;
          // Cross product for left vs right side of root
          bestSide = ((x - info.nx) * info.dy - (y - info.ny) * info.dx) / (len * Math.max(rad, 0.5));
          bestU = info.d / Math.max(rad, 0.5);
        }
      }
    }
    return { margin: bestMargin, side: bestSide, u: bestU, t: bestT };
  }

  function evalSprouts(x, y) {
    let best = -999;
    for (let i = 0; i < sprouts.length; i++) {
      const s = sprouts[i];
      const info = distSegInfo(x, y, s[0], s[1], s[2], s[3]);
      const rad = s[4] * (1 - info.t * 0.45);
      const m = rad - info.d;
      if (m > best) best = m;
    }
    return best;
  }

  // Build static island artwork centered around y=72 so bobbing stays strictly in bounds
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const n = hash2(x, y);

      // Soil underside dome beneath the grass cap
      const dxSoil = (x - 78) / 41.5;
      const dySoil = (y - 62) / 27.0;
      const soilWave = Math.sin(x * 0.21) * 0.06 + Math.cos(x * 0.47) * 0.03;
      const soilD = 1 - Math.hypot(dxSoil, Math.max(dySoil, 0) * 1.08) + soilWave;
      const inSoilRegion = y >= 58 && soilD >= -0.04;

      // Grass canopy dome with scalloped overhanging turf fringe
      const dxGrass = (x - 78) / 51.0;
      const dyGrass = (y - 51) / 22.0;
      const fringe =
        Math.sin((x - 24) * 0.24) * 3.8 +
        Math.cos((x - 16) * 0.52) * 1.8;
      const grassBottom = 64 + fringe * (1 - Math.min(1, Math.abs(dxGrass) * 0.55));
      const dome = Math.hypot(dxGrass, dyGrass);
      const grassTopMargin = 1 - dome + Math.sin(x * 0.17) * 0.04;
      const grassBotMargin = (grassBottom - y) / 14;
      const inGrass = y <= grassBottom + 2 && grassTopMargin >= -0.06 && Math.abs(dxGrass) <= 1.04;

      // Roots (only evaluate in lower half to keep init ultra fast)
      const rt = y >= 72 ? evalRoots(x, y) : { margin: -999, side: 0, u: 0, t: 0 };
      // Sprouts (only evaluate near crown tuft)
      const sp = (y <= 40 && x >= 44 && x <= 84) ? evalSprouts(x, y) : -999;

      // Layer priority: sprout -> grass -> flowers -> soil -> roots
      if (inGrass) {
        const edgeDist = Math.min(grassTopMargin * 19, grassBottom - y);
        if (edgeDist < 2.7) {
          base[idx] = 2;
          continue;
        }
        // Delicate 4-petal wildflower blossoms on the grassy meadow
        let flowerHit = 0;
        for (let f = 0; f < flowers.length; f++) {
          const fx = x - flowers[f][0], fy = y - flowers[f][1];
          const adx = Math.abs(fx), ady = Math.abs(fy);
          if (adx + ady <= 1) flowerHit = 2;
          else if ((adx <= 1 && ady <= 3) || (ady <= 1 && adx <= 3)) flowerHit = 1;
          else if (adx + ady <= 4 && flowerHit === 0 && (adx === 0 || ady === 0 || adx + ady === 3)) flowerHit = 2;
        }
        if (flowerHit > 0) {
          base[idx] = flowerHit;
          continue;
        }
        // Woodcut grassy shading: bright sunlit crown, stippled mid-slope, darker lower lip
        const ny = clamp((y - 29) / 38, 0, 1);
        const nx = clamp((x - 28) / 100, 0, 1);
        let d = ny * 5.2 + nx * 2.1 - 1.2;
        if (y < 42 && x < 92) d -= 2.2; // crisp white sunlit dome highlight
        if (y > grassBottom - 7) d += 4.5; // overhanging rim shade
        if (((x * 3 + y * 2) % 9 === 0) && ny > 0.25 && ny < 0.85 && n > 0.35) d += 3.0;
        if (y < 45 && x > 44 && x < 84 && ((x + y * 2) % 13 === 0)) d = 0;
        base[idx] = b < d ? 2 : 1;
        continue;
      }

      if (sp >= -2.1) {
        if (sp < 0.2) base[idx] = 2;
        else base[idx] = x < 63 ? 1 : (b < 4 ? 2 : 1);
        continue;
      }

      if (inSoilRegion) {
        const edge = soilD * 22;
        if (edge < 2.6 || y > 84 && soilD < 0.14) {
          base[idx] = 2;
          continue;
        }
        // Embedded rock facets & lighter stippled earth under overhanging grass
        const shadowBand = y < 68 ? 3.8 : 0;
        const hatch1 = ((x + y) % 5 === 0) ? 3.4 : 0;
        const hatch2 = ((x - y + 200) % 7 === 0 && y > 72) ? 2.8 : 0;
        let d = 5.6 + shadowBand + (x > 84 ? 2.8 : -1.2) + hatch1 * 0.42 + hatch2 * 0.35;
        // Carved highlight stone facet on lower left
        const stone = Math.hypot((x - 62) / 10, (y - 76) / 5.5);
        if (stone < 0.95) d = stone < 0.65 ? 1.4 : 13.0;
        const stone2 = Math.hypot((x - 89) / 8, (y - 78) / 4.8);
        if (stone2 < 0.95) d = stone2 < 0.6 ? 4.0 : 13.0;
        base[idx] = b < d ? 2 : 1;
        continue;
      }

      if (rt.margin >= -2.2) {
        if (rt.margin < 0.25) {
          base[idx] = 2;
          continue;
        }
        // Gnarled root bark shading: crisp white ridge on left, hatched dark shadow on right
        let d = 5.2 + (rt.side < -0.15 ? 5.8 : -2.6);
        if (rt.side > 0.35 && rt.u < 0.72) d = 1.0; // specular white edge
        if (((x - y + 200) % 6 === 0) && rt.side < 0.1) d += 4.2;
        if (y > 108) d += 1.6;
        base[idx] = b < d ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawDrop(cx, cy, r) {
    const ri = Math.ceil(r) + 3;
    for (let dy = -ri * 1.4; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        // Teardrop profile: pointed top, plump round base
        const taper = dy < 0 ? 1 + dy / (r * 2.2) : 1;
        if (taper <= 0.05) continue;
        const dist = Math.hypot(dx / taper, dy);
        if (dist <= r + 1.8 && dist >= r - 0.5) {
          plot(Math.round(cx + dx), Math.round(cy + dy), INK);
        } else if (dist < r - 0.5) {
          // Crisp glossy highlight on upper left, light Bayer belly
          const spec = dx < 0 && dy > -r * 0.3 && dy < r * 0.45 && dist < r * 0.72;
          const bb = bayer[(Math.round(cy + dy)) & 3][(Math.round(cx + dx)) & 3];
          plot(Math.round(cx + dx), Math.round(cy + dy), spec ? PAPER : (bb < (dy > 0 ? 4 : 1.5) ? INK : PAPER));
        }
      }
    }
  }

  function drawCrumb(cx, cy, r) {
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= r + 1 && d >= r - 0.2) plot(cx + dx, cy + dy, INK);
        else if (d < r - 0.2) plot(cx + dx, cy + dy, PAPER);
      }
    }
  }

  function drawSpark(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let i = -r; i <= r; i++) {
      if (Math.abs(i) <= r - 1) {
        plot(cx + i, cy, PAPER);
        plot(cx, cy + i, PAPER);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    const bob = Math.round(Math.sin((t / 36) * TAU) * 4.0);
    data.fill(0);

    // Blit floating island with integer bob offset
    for (let y = 0; y < size; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= size) continue;
      const dstOff = y * size;
      const srcOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[srcOff + x];
        if (v) data[dstOff + x] = v === 2 ? INK : PAPER;
      }
    }

    // Small floating pebbles bobbing slightly out of phase
    const pBob1 = Math.round(Math.sin(((t + 10) / 36) * TAU) * 3.5);
    const pBob2 = Math.round(Math.sin(((t + 24) / 36) * TAU) * 3.0);
    drawCrumb(27, 82 + pBob1, 3);
    drawCrumb(129, 75 + pBob2, 3);

    // Hanging beads and falling droplets from root tips
    for (let i = 0; i < rootTips.length; i++) {
      const tip = rootTips[i];
      const u = ((t + tip.phase) % 36) / 36;
      if (u < 0.35) {
        // Swelling hanging bead on root tip
        const r = 1.8 + (u / 0.35) * 1.9;
        drawDrop(tip.x, tip.y + bob + r * 0.6, r);
      } else if (u < 0.78) {
        // Falling teardrop strictly staying well inside canvas (y <= 142)
        const fall = (u - 0.35) / 0.43;
        const maxFall = Math.min(20, 140 - (tip.y + bob));
        const dy = fall * fall * maxFall;
        const r = 3.5 * (1 - fall * 0.35);
        if (tip.y + bob + dy < 141 && r >= 1.6) {
          drawDrop(tip.x, tip.y + bob + dy, r);
        }
      }
    }

    // Subtle sparkle blinking on the sunlit grass hill
    if (t >= 4 && t <= 12) {
      const r = t <= 8 ? Math.round((t - 4) * 1.1) : Math.round((12 - t) * 1.1);
      if (r >= 2) drawSpark(52, 42 + bob, r);
    }
    if (t >= 20 && t <= 28) {
      const r = t <= 24 ? Math.round((t - 20) * 1.0) : Math.round((28 - t) * 1.0);
      if (r >= 2) drawSpark(96, 47 + bob, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return floating_lotus_root_isle_mono;
},
function(){
const wooden_pop_toaster_toy_mono = (() => {
  // パンが跳ねる木製トースター玩具 12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const TAU = Math.PI * 2;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function setPx(x, y, isInk) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = isInk ? INK : PAPER;
  }

  // Draw a wooden toast slice with rounded crust top dome and square bottom
  function drawToast(cx, cy, w, h, shadeBias) {
    const hw = w * 0.5;
    const minY = Math.max(12, Math.floor(cy - h * 0.55));
    const maxY = Math.min(82, Math.ceil(cy + h * 0.55));
    const minX = Math.max(16, Math.floor(cx - hw - 5));
    const maxX = Math.min(140, Math.ceil(cx + hw + 5));

    for (let y = minY; y <= maxY; y++) {
      // Mask hidden portion tucked below toaster top edge (y >= 74)
      if (y > 76) continue;
      for (let x = minX; x <= maxX; x++) {
        const dx = (x - cx) / hw;
        const dy = y - cy;
        // Domed bread ear profile
        let inside;
        if (dy < -h * 0.08) {
          const lobeX = Math.abs(dx) - 0.34;
          const dome = Math.hypot(lobeX / 0.72, (dy + h * 0.14) / (h * 0.36));
          const bridge = Math.hypot(dx / 0.88, (dy + h * 0.16) / (h * 0.38));
          inside = 1 - Math.min(dome, bridge);
        } else {
          const wall = 0.9 - Math.abs(dy + h * 0.1) * 0.002;
          inside = wall - Math.abs(dx);
        }
        const edge = inside * hw;
        if (edge < -0.3) continue;

        const b = bayer[y & 3][x & 3];
        if (edge < 2.5) {
          setPx(x, y, true);
        } else if (edge < 7.2) {
          // Toasted wooden crust rim with diagonal engraved wood grain
          const diag = ((x + y) % 5 === 0) ? 4.5 : 0;
          const d = 5.4 + shadeBias + (dx > 0.2 ? 2.6 : -0.8) + diag * 0.5;
          setPx(x, y, b < d);
        } else {
          // Bright creamy wooden crumb face with tiny scattered stipples
          const pore = hash2(x >> 1, y >> 1) > 0.91 && (x & 1) === 0;
          const d = 0.8 + shadeBias * 0.8 + (y > cy + 4 ? 1.4 : 0);
          setPx(x, y, pore || b < d);
        }
      }
    }
  }

  // Precompute toaster front chassis (static base layer)
  const toasterBase = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Wooden rounded feet at bottom
      const fL = sdRoundBox(x, y, 47, 129, 13, 6, 4);
      const fR = sdRoundBox(x, y, 102, 129, 13, 6, 4);
      const footD = Math.min(fL, fR);

      // Toaster body: gentle rounded chamfered shell with slightly tapered top
      const taper = clamp((y - 68) / 56, 0, 1);
      const hw = 43 + taper * 4.5;
      const bodyD = sdRoundBox(x, y, 74, 96, hw, 29, 15);

      // Top dark slot lip
      const slotD = sdRoundBox(x, y, 74, 71, 31, 4.2, 3);

      // Render feet behind lower lip
      if (footD <= 0.3 && bodyD > -0.5) {
        if (footD > -2.5) {
          toasterBase[idx] = 2;
        } else {
          const woodGrain = ((x * 2 + y) % 8 === 0) ? 2.5 : 0;
          const d = (y > 130 ? 8.5 : 4.2) + woodGrain;
          toasterBase[idx] = b < d ? 2 : 1;
        }
        continue;
      }

      if (bodyD <= 0.3) {
        // Outer ink outline (slightly thicker on lower shadow side)
        if (bodyD > (y > 116 ? -3.2 : -2.6)) {
          toasterBase[idx] = 2;
          continue;
        }
        // Top slot opening
        if (slotD <= 0) {
          toasterBase[idx] = slotD > -2.0 ? 2 : (b < 13.5 ? 2 : 1);
          continue;
        }
        // Wooden dial knob on lower-left front face
        const knobD = Math.hypot(x - 49, y - 99) - 10.5;
        if (knobD <= 0.4) {
          if (knobD > -2.3) {
            toasterBase[idx] = 2;
          } else {
            const notch = Math.hypot(x - 49, y - 93) < 2.2;
            const d = notch ? 14 : (y > 100 ? 8.8 : 4.2) + (x > 51 ? 2.4 : -1.0);
            toasterBase[idx] = b < d ? 2 : 1;
          }
          continue;
        }
        // Upper white bevel band
        if (y < 76) {
          const topHighlight = y < 71.5 || (x < 92 && y < 74.5);
          toasterBase[idx] = topHighlight ? 1 : (b < 2.2 ? 2 : 1);
          continue;
        }
        // Cute rounded lower base wood trim band
        if (y > 116) {
          const rim = y < 118.5;
          toasterBase[idx] = rim ? 2 : (b < (y > 121 ? 10.5 : 5.8) ? 2 : 1);
          continue;
        }
        // Pastel sky-blue painted chassis rendered with crisp light-mid Bayer halftone
        const ny = (y - 76) / 40;
        const nx = (x - 30) / 88;
        let d = 1.6 + ny * 2.4 + nx * 2.6;
        // Bright left vertical specular sheen stripe
        if (x >= 35 && x <= 44 && y >= 78 && y <= 112) d = 0.0;
        // Mid shading along right curve
        if (x > 106) d += 3.8 + (x - 106) * 0.45;
        // Crisp horizontal woodcut accent lines near seam
        if (y === 115) d = 15;
        toasterBase[idx] = b < d ? 2 : 1;
        continue;
      }

      // Vertical lever guide rail on right side
      const railD = sdRoundBox(x, y, 122, 95, 3.2, 16, 2);
      if (railD <= 0.2) {
        toasterBase[idx] = railD > -1.8 ? 2 : (b < 11.5 ? 2 : 1);
      }
    }
  }

  function drawFace(offsetY, happy) {
    // Cute eyes on front face
    const eyeY = 96 + offsetY;
    for (const ex of [68, 92]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7) plot(ex + dx, eyeY + dy, INK);
        }
      }
      plot(ex - 1, eyeY - 1, PAPER);
    }
    // Rosy stippled cheeks
    for (const cx of [62, 98]) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (((cx + dx + eyeY + 5 + dy) & 1) === 0 && Math.abs(dx) + Math.abs(dy) <= 2) {
            plot(cx + dx, eyeY + 5 + dy, INK);
          }
        }
      }
    }
    // Tiny smiling mouth
    if (happy) {
      for (let dx = -4; dx <= 4; dx++) {
        const my = Math.round(eyeY + 4 + (dx * dx) * 0.14);
        plot(80 + dx, my, INK);
        if (Math.abs(dx) <= 2) plot(80 + dx, my + 1, INK);
      }
    } else {
      for (let dx = -4; dx <= 4; dx++) {
        const my = Math.round(eyeY + 4 + (dx * dx) * 0.12);
        plot(80 + dx, my, INK);
      }
    }
  }

  function drawLever(ly) {
    // Stem bar
    for (let y = ly - 3; y <= ly + 3; y++) {
      for (let x = 119; x <= 129; x++) {
        plot(x, y, (y === ly - 3 || y === ly + 3) ? INK : PAPER);
      }
    }
    // Round lever knob at right
    const cx = 131, cy = ly, r = 6.2;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.8 && d >= r - 0.6) plot(cx + dx, cy + dy, INK);
        else if (d < r - 0.6) {
          const spec = dx < -1 && dy < -1 && d < 3.6;
          const bb = bayer[(cy + dy) & 3][(cx + dx) & 3];
          plot(cx + dx, cy + dy, spec ? PAPER : (bb < (dy > 1 ? 10 : 5) ? INK : PAPER));
        }
      }
    }
  }

  function drawStar(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 32) + 32) % 32;
    data.fill(0);

    // Pop choreography: push lever down (0-7), spring launch (8-16), settle bounce (17-31)
    let pop = 0;
    let leverY = 86;
    if (t < 8) {
      const u = t / 8;
      leverY = Math.round(86 + u * 18);
      pop = -u * 3.5;
    } else if (t < 15) {
      const u = (t - 8) / 7;
      leverY = Math.round(104 - Math.sin(u * Math.PI * 0.5) * 18);
      pop = -3.5 + Math.sin(u * Math.PI * 0.5) * 20;
    } else if (t < 24) {
      const u = (t - 15) / 9;
      pop = 16.5 * Math.cos(u * Math.PI * 0.5) + Math.sin(u * Math.PI) * 5;
      leverY = 86;
    } else {
      const u = (t - 24) / 8;
      pop = Math.sin(u * TAU) * 1.4;
      leverY = 86;
    }

    // Back toast slice peeks higher
    drawToast(63, 56 - pop, 34, 40, 2.4);
    // Front toast slice overlaps slightly lower-right
    drawToast(84, 59 - pop * 0.88, 34, 40, 0.2);

    // Composite toaster body over bottom half of toast
    for (let i = 0; i < toasterBase.length; i++) {
      const v = toasterBase[i];
      if (v) data[i] = v === 2 ? INK : PAPER;
    }

    // Front face & lever
    drawFace(0, t >= 8 && t < 20);
    drawLever(leverY);

    // Crisp pop sparkle bursts when toast reaches peak
    if (t >= 11 && t <= 19) {
      const r = t < 15 ? 4 : 3;
      drawStar(40, 28, r);
      drawStar(109, 31, r - 1);
      // Motion flick lines flanking toast
      for (let i = 0; i < 6; i++) {
        plot(42 - i, 44 - i * 0.5, INK);
        plot(106 + i, 46 - i * 0.5, INK);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_pop_toaster_toy_mono;
},
function(){
const stencil_brush_stipple_mono = (() => {
  // ぽんぽん叩く丸筆ステンシルブラシ 12fps・28コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const TAU = Math.PI * 2;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 transparent, 1 PAPER, 2 INK
  const brush = new Uint8Array(size * size);

  for (let y = 18; y <= 126; y++) {
    for (let x = 36; x <= 120; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const dx = x - 78;

      // Turned short whitewood handle (y=20..73)
      if (y <= 73) {
        let hw = 0;
        if (y < 46) {
          // Rounded bulbous pommel knob
          const dy = (y - 35) / 14.5;
          if (dy <= 1.0 && dy >= -1.0) hw = Math.sqrt(Math.max(0, 1 - dy * dy)) * 22.0;
          if (y >= 42) hw = Math.max(hw, 17.5);
        } else {
          // Gently flaring neck down to metal ferrule
          const t = (y - 46) / 27;
          hw = 17.5 + t * 8.5 + Math.sin(t * Math.PI) * -1.4;
        }
        const edge = hw - Math.abs(dx);
        const topEdge = y - 20.5;
        if (edge < -0.2 || topEdge < -0.2) continue;
        if (edge < 2.6 || topEdge < 2.4 || (y >= 45 && y <= 47 && Math.abs(dx) < 17)) {
          brush[idx] = 2;
          continue;
        }
        // Bright turned wood grain shading
        const nx = dx / Math.max(hw, 1);
        let d = 1.0 + Math.max(0, nx + 0.15) * 3.8;
        if (nx > -0.58 && nx < -0.22) d = 0.0; // pure white specular wood ribbon
        if (nx > 0.62) d += 3.8;
        // Subtle vertical wood grain engraved lines
        if (Math.abs((x + Math.round(Math.sin(y * 0.08) * 1.5)) % 9) === 0 && nx > -0.2) d += 4.2;
        if (y === 48 || y === 49) d += 3.5; // turned ring lip shadow
        brush[idx] = b < d ? 2 : 1;
        continue;
      }

      // Metal ferrule band with rivets (y=74..94)
      if (y <= 94) {
        const t = (y - 74) / 20;
        const hw = 27.5 + t * 1.8;
        const edge = hw - Math.abs(dx);
        if (edge < -0.2) continue;
        if (edge < 2.7 || y <= 76 || y >= 92) {
          brush[idx] = 2;
          continue;
        }
        // Embossed rivet studs along center line
        const rivetHit =
          Math.hypot(dx + 16, y - 84) < 2.7 ||
          Math.hypot(dx - 16, y - 84) < 2.7;
        if (rivetHit) {
          brush[idx] = (Math.hypot(dx + 16.5, y - 83.4) < 1.2 || Math.hypot(dx - 15.5, y - 83.4) < 1.2) ? 1 : 2;
          continue;
        }
        // Crisp cylindrical metallic bands
        const nx = dx / hw;
        let d = 3.2 + (nx > 0 ? nx * 5.2 : 0);
        if (nx > -0.52 && nx < -0.18) d = 0.0; // blazing mirror glint ribbon
        if (nx > 0.02 && nx < 0.16) d = 1.0; // secondary specular strip
        if (y === 80 || y === 88) d += 4.8; // horizontal engraved crimp grooves
        brush[idx] = b < d ? 2 : 1;
        continue;
      }

      // Flat-trimmed round boar-bristle head (y=95..124)
      const t = (y - 95) / 29;
      const hw = 28.0 + t * 6.5;
      const edge = hw - Math.abs(dx);
      // Slight rounded bottom scalloped bristles
      const scallop = Math.sin(x * 0.85) * 1.2 + Math.cos(x * 1.7) * 0.6;
      const botY = 122.0 + (1 - Math.abs(dx / Math.max(hw, 1)) * 0.45) * 1.5 + scallop;
      if (edge < -0.2 || y > botY + 2.0) continue;
      if (edge < 2.5 || y > botY - 0.5) {
        brush[idx] = 2;
        continue;
      }
      // Wet blue paint dipping band along bottom third with organic wavy soak line
      const paintLine = 109.5 + Math.sin(x * 0.34) * 2.2 + Math.cos(x * 0.72) * 1.2;
      const nx = dx / hw;
      if (y >= paintLine) {
        // Rich dark woodcut paint dip with crisp white bristle specular slits
        const slit = Math.abs(Math.round(dx * 0.9)) % 6 === 0 && y < botY - 2;
        let d = 9.8 + (y - paintLine) * 0.28 + (nx > 0.2 ? 2.5 : -1.0);
        if (slit && nx < 0.1) d -= 5.8;
        if (y > paintLine && y < paintLine + 2.2) d = Math.min(d, 3.2); // crisp wet meniscus highlight
        brush[idx] = b < d ? 2 : 1;
      } else {
        // Light cream boar bristles with crisp vertical hair engraving
        const hair = Math.abs(Math.round(dx - (y - 95) * (dx / hw) * 0.22)) % 4 === 0;
        let d = 1.2 + (nx > 0.25 ? nx * 4.2 : 0) + (y < 99 ? 2.8 : 0);
        if (hair && hash2(x >> 1, y >> 2) > 0.25) d += 6.0;
        if (nx > -0.52 && nx < -0.26) d -= 2.2;
        brush[idx] = b < d ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawDiamond(cx, cy, r) {
    const ri = Math.ceil(r) + 1;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= r + 1.1 && d >= r - 0.1) plot(cx + dx, cy + dy, INK);
        else if (d < r - 0.1) plot(cx + dx, cy + dy, PAPER);
      }
    }
  }

  function drawDot(cx, cy, r) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 0.9 && d >= r - 0.4) plot(cx + dx, cy + dy, INK);
        else if (d < r - 0.4) plot(cx + dx, cy + dy, INK);
      }
    }
  }

  const stipples = [
    { x: 46, y: 132, r: 3, lag: 0 },
    { x: 64, y: 136, r: 2, lag: 4 },
    { x: 78, y: 138, r: 3, lag: 2 },
    { x: 95, y: 135, r: 2, lag: 6 },
    { x: 112, y: 131, r: 3, lag: 1 },
    { x: 38, y: 118, r: 2, lag: 10 },
    { x: 118, y: 116, r: 2, lag: 14 }
  ];

  return function(frame = 0) {
    const t = ((frame % 28) + 28) % 28;
    data.fill(0);

    // Double gentle stipple "pon-pon" pat bounce
    const cyc = (t % 14) / 14;
    let dy = 0;
    let squashX = 1.0;
    if (cyc < 0.25) {
      // Quick pat down
      const u = cyc / 0.25;
      dy = Math.round(u * u * 6);
    } else if (cyc < 0.42) {
      // Bristle impact cushion
      dy = 6;
      squashX = 1.07;
    } else {
      // Gentle rebound lift
      const u = (cyc - 0.42) / 0.58;
      dy = Math.round(6 * (1 - Math.sin(u * Math.PI * 0.5)));
      squashX = 1.0 + 0.03 * (1 - u);
    }

    // Blit brush with gentle vertical pat & bristle flare on contact
    for (let y = 18; y <= 126; y++) {
      const targetY = y + dy - 4;
      if (targetY < 10 || targetY >= size - 6) continue;
      const sxScale = y > 96 ? 1 + (squashX - 1) * ((y - 96) / 30) : 1;
      for (let x = 32; x <= 124; x++) {
        const srcX = Math.round(78 + (x - 78) / sxScale);
        if (srcX < 0 || srcX >= size) continue;
        const v = brush[y * size + srcX];
        if (v) data[targetY * size + x] = v === 2 ? INK : PAPER;
      }
    }

    // Bursting stipple paint dots & diamond blooms beneath bristle edge
    for (let i = 0; i < stipples.length; i++) {
      const st = stipples[i];
      const u = ((t - st.lag + 28) % 14) / 14;
      if (u < 0.12 || u > 0.72) continue;
      const lift = u < 0.4 ? (u - 0.12) / 0.28 : 1 - (u - 0.4) / 0.32;
      const rr = Math.round(st.r * (0.55 + lift * 0.65));
      if (rr >= 2) drawDiamond(st.x, st.y - Math.round(lift * 2), rr);
      else drawDot(st.x, st.y, 1.3);
    }

    // crisp flanking stipple sparks on impact
    if (cyc >= 0.24 && cyc <= 0.48) {
      drawDot(34, 121, 1.6);
      drawDot(122, 121, 1.6);
      for (let i = 0; i < 4; i++) {
        plot(40 - i * 2, 128 + (i & 1), INK);
        plot(116 + i * 2, 128 + (i & 1), INK);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stencil_brush_stipple_mono;
},
function(){
const quick_command_bolt_ui_mono = (() => {
  // 即時実行を示す丸枠の稲妻UI 12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const TAU = Math.PI * 2;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Sharp iconic lightning bolt polygon centered at (78, 78)
  const boltPoly = [
    [82, 41],
    [54, 83],
    [74, 83],
    [68, 114],
    [101, 69],
    [80, 69]
  ];

  // Precompute button base (0 transparent, 1 PAPER, 2 INK)
  const base = new Uint8Array(size * size);
  const boltYMask = new Int16Array(size * size); // stores y position inside bolt or -1
  boltYMask.fill(-1);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const outer = sdRoundBox(x, y, 78, 78, 57, 57, 17);
      if (outer > 0.3) continue;

      // Crisp 3.4px dark ink outer border
      if (outer > -3.4) {
        base[idx] = 2;
        continue;
      }

      // Check crisp shadow offset behind bolt for strong tactile pop
      const boltD = polyDist(x, y, boltPoly);
      const shadowD = polyDist(x - 2.5, y - 3.5, boltPoly);

      if (boltD >= -2.4) {
        if (boltD < 0.2) {
          base[idx] = 2;
        } else {
          // Pure white razor-sharp bolt center
          base[idx] = 1;
          boltYMask[idx] = y;
        }
        continue;
      }

      // Tactile 3D button bevel rim along bottom edge
      if (y > 120) {
        const lip = y < 123;
        base[idx] = lip ? 2 : (b < 11.2 ? 2 : 1);
        continue;
      }

      // Glossy curved pure-white top highlight cushion ribbon
      const innerTop = outer < -3.4 && outer > -11.5 && y < 44;
      if (innerTop) {
        base[idx] = y < 30 ? 1 : (b < 1.6 ? 2 : 1);
        continue;
      }

      // Warm golden-amber body translated to bright, rich woodcut Bayer halftone
      const ny = clamp((y - 24) / 96, 0, 1);
      const nx = clamp((x - 24) / 108, 0, 1);
      let d = 2.0 + ny * 6.4 + nx * 1.4;
      // Subtle specular corner sheen at upper-left
      if (x < 48 && y < 52) d -= 2.2;
      // Crisp lower dark rim shadow
      if (ny > 0.85) d += (ny - 0.85) * 18;
      // Engraved shadow directly underneath the lightning bolt
      if (shadowD >= -1.8) d += 6.2;
      // Subtle halftone halo glow surrounding the bolt so it leaps off the icon
      if (boltD < -2.4 && boltD > -9.5) d -= 1.8;

      base[idx] = b < d ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawSpark(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    data.fill(0);

    // Snappy slight press-and-pop bounce
    let dy = 0;
    if (t >= 3 && t <= 6) dy = 2;
    else if (t >= 7 && t <= 11) dy = -2;
    else dy = Math.round(Math.sin((t / 24) * TAU) * 1.0);

    // Electric scan band sweeping briskly top-to-bottom across the bolt
    const sweepY = t < 16 ? 38 + (t / 15) * 82 : -100;

    for (let y = 14; y < size - 14; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const dOff = y * size;
      const sOff = sy * size;
      for (let x = 14; x < size - 14; x++) {
        const v = base[sOff + x];
        if (!v) continue;
        // Outside sweep: crisp base pixel
        let col = v === 2 ? INK : PAPER;
        // Crisp diagonal gleam sweeping across button face during flash
        if (sweepY > 0) {
          const band = (x * 0.35 + sy * 0.85) - (sweepY + 12);
          if (Math.abs(band) < 5.5 && v === 2 && boltYMask[sOff + x] < 0) {
            // Subtle glint breaks halftone only inside button face, preserving outer border
            const outer = sdRoundBox(x, sy, 78, 78, 57, 57, 17);
            if (outer < -5.0 && sy < 119 && ((x + sy) & 1) === 0) col = PAPER;
          }
          // Bolt crackle highlight outline pulse when sweep crosses bolt
          if (boltYMask[sOff + x] >= 0 && Math.abs(sy - sweepY) < 6 && ((x + sy) & 3) === 0) {
            col = PAPER;
          }
        }
        data[dOff + x] = col;
      }
    }

    // Crisp electric corner sparks blinking during bolt flash
    if (t >= 4 && t <= 10) {
      drawSpark(50, 56 + dy, 4);
      drawSpark(104, 52 + dy, 3);
    }
    if (t >= 9 && t <= 15) {
      drawSpark(98, 97 + dy, 4);
      drawSpark(52, 102 + dy, 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quick_command_bolt_ui_mono;
},
function(){
const volleyball_antenna_net_mono = (() => {
  // ネットに立つ赤白縞アンテナ棒 12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const TAU = Math.PI * 2;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Precompute static rectangular volleyball net (x=22..134, y=72..132)
  const net = new Uint8Array(size * size);
  const netL = 22, netR = 134, netT = 72, netB = 131;

  for (let y = netT; y <= netB; y++) {
    for (let x = netL; x <= netR; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Outer crisp ink frame
      if (x <= netL + 2 || x >= netR - 2 || y <= netT + 2 || y >= netB - 2) {
        net[idx] = 2;
        continue;
      }
      // Wide bright white top tape band (y=75..85)
      if (y <= 85) {
        if (y === 85) net[idx] = 2;
        else if (y === 79 && (x % 6) < 3) net[idx] = 2; // subtle woven top-band stitch dashes
        else net[idx] = (y > 82 && b < 2.2) ? 2 : 1;
        continue;
      }
      // Crisp lower white bottom tape border
      if (y >= netB - 5) {
        if (y === netB - 5) net[idx] = 2;
        else net[idx] = b < 2.8 ? 2 : 1;
        continue;
      }
      // Checkered net cord lattice (10 columns × 3 rows matching 16bit weight)
      const lx = x - (netL + 3);
      const ly = y - 86;
      const cellW = 10.6;
      const cellH = 12.8;
      const cx = lx % cellW;
      const cy = ly % cellH;
      const isCord = cx < 2.6 || cy < 2.6 || x < netL + 6 || x > netR - 6;
      if (isCord) {
        // Pure white woven cord with dark shadow lip along right/bottom edge
        const cordShadow = (cx >= 1.9 && cx < 2.6) || (cy >= 1.9 && cy < 2.6);
        net[idx] = cordShadow ? 2 : 1;
      } else {
        // Engraved dark mesh square opening with subtle cross-hatch shading
        const diag = ((x + y) % 4 === 0) ? 3.5 : 0;
        const d = 11.4 + diag * 0.45 - (cy < 4.5 ? 2.0 : 0);
        net[idx] = b < d ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawSpark(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    const phase = (t / 24) * TAU;
    const sway = Math.sin(phase) * 3.8;
    const netBounce = Math.round(Math.sin(phase * 2) * 1.4);
    data.fill(0);

    // Draw net with tiny elastic bounce
    for (let y = netT; y <= netB; y++) {
      const ty = y + netBounce;
      if (ty < 0 || ty >= size) continue;
      for (let x = netL; x <= netR; x++) {
        const v = net[y * size + x];
        if (v) data[ty * size + x] = v === 2 ? INK : PAPER;
      }
    }

    // Draw tall red-and-white striped cylindrical antenna pole standing in center
    // Height from y=18 (rounded cap) down to y=132 (net base)
    const poleTop = 18;
    const poleBot = 132 + netBounce;
    const shineY = 26 + ((t * 5) % 92);

    for (let y = poleTop; y <= poleBot; y++) {
      const hFrac = Math.max(0, (poleBot - y) / (poleBot - poleTop));
      // Elastic whip sway: anchored at net base, gently flexing toward tip
      const cx = 78 + sway * hFrac * hFrac;
      let halfW = 6.8;
      // Slightly narrower tapered top whip section matching 16bit antenna silhouette
      if (y < 54) halfW = 5.4;
      else if (y < 60) halfW = 5.4 + ((y - 54) / 6) * 1.4;
      // Rounded dome cap at very tip
      if (y < poleTop + 6) {
        const dy = (poleTop + 6 - y) / 6;
        halfW *= Math.sqrt(Math.max(0, 1 - dy * dy * 0.85));
      }

      const x0 = Math.floor(cx - halfW - 1);
      const x1 = Math.ceil(cx + halfW + 1);
      const isBandRed = Math.floor((y - poleTop) / 14) % 2 === 0;
      const bandEdge = ((y - poleTop) % 14) === 0 || ((y - poleTop) % 14) === 13;

      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const edge = halfW - Math.abs(dx);
        if (edge < -0.2) continue;

        // Outer crisp 2.2px dark outline + rounded top cap border + sleeve lip
        if (edge < 2.1 || y <= poleTop + 1 || y >= poleBot - 1 || (y === 59 && Math.abs(dx) < halfW)) {
          plot(x, y, INK);
          continue;
        }
        const b = bayer[y & 3][x & 3];
        const nx = dx / Math.max(halfW, 1);
        const glint = Math.abs(y - shineY) < 4.5 && nx < 0.2;

        if (isBandRed) {
          // Bold crisp woodcut red stripe with thin left specular glint so banding pops clearly
          const diag = ((x - y + 200) % 3 === 0) ? 4.2 : 0;
          let d = 11.2 + (nx > 0.15 ? 3.8 : 0.0) + diag * 0.45;
          if (nx > -0.56 && nx < -0.32) d = glint ? 0.0 : 4.2;
          if (bandEdge) d = 16.0;
          plot(x, y, b < d ? INK : PAPER);
        } else {
          // Crisp pure-white stripe with crisp horizontal seam & subtle right shade
          let d = nx > 0.35 ? 2.8 + nx * 3.4 : 0.0;
          if (bandEdge) d = 16.0;
          plot(x, y, b < d ? INK : PAPER);
        }
      }
    }

    // Crisp glint star travelling beside antenna tip
    if (t >= 3 && t <= 9) {
      drawSpark(Math.round(78 + sway + 10), 27, t === 6 ? 4 : 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return volleyball_antenna_net_mono;
},
function(){
const acoustic_echo_sonar_mono = (() => {
  // 海底を測る黄色い小型ソナー魚雷 12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const TAU = Math.PI * 2;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Swept tail fins
  const topFin = [[106, 40], [123, 22], [134, 24], [126, 46]];
  const botFin = [[106, 66], [121, 82], [132, 80], [126, 62]];
  const tailNozzle = [[124, 46], [136, 42], [136, 64], [124, 60]];

  // Precompute static streamlined sonar torpedo pod centered around (76, 53)
  const pod = new Uint8Array(size * size);

  for (let y = 14; y <= 92; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Main elongated elliptical torpedo hull (nose left x=21, tail right x=130)
      const hx = (x - 74) / 53.5;
      const taperTail = x > 86 ? 1 - ((x - 86) / 54) * 0.44 : 1;
      const hy = (y - 53) / (19.5 * taperTail);
      const hullD = (1 - Math.hypot(hx, hy)) * 22;

      // Underside transducer sonar dome pod
      const tx = (x - 75) / 10.5;
      const ty = (y - 73) / 7.5;
      const transD = (1 - Math.hypot(tx, ty)) * 9;

      // Check hull first (foreground)
      if (hullD >= -0.2) {
        if (hullD < 2.6) {
          pod[idx] = 2;
          continue;
        }
        // Glass nose sensor dome at left (x < 35)
        if (x < 36) {
          const seam = Math.abs(x - 35) < 1.3;
          if (seam) {
            pod[idx] = 2;
            continue;
          }
          // Specular arc glint on rounded sensor cap
          const spec = y < 51 && x > 24 && x < 33 && Math.hypot(x - 31, y - 50) > 4.2;
          const d = spec ? 0.0 : (y > 55 ? 8.8 : 4.2) + (35 - x) * 0.15;
          pod[idx] = b < d ? 2 : 1;
          continue;
        }
        // Bold red vertical collar band (x=86..96) rendered with crisp diagonal hatching
        if (x >= 85 && x <= 96) {
          if (x === 85 || x === 96) {
            pod[idx] = 2;
            continue;
          }
          const diag = ((x + y) % 4 === 0) ? 4.8 : 0;
          const ny = (y - 34) / 38;
          let d = 7.4 + ny * 4.8 + diag * 0.45;
          if (y < 43) d = 1.6; // specular band wrap
          pod[idx] = b < d ? 2 : 1;
          continue;
        }
        // Subtle hull seam ring behind nose
        if (Math.abs(x - 54) < 0.8 && (y % 4) < 3) {
          pod[idx] = 2;
          continue;
        }
        // Rivets along hull mid-line
        if (
          Math.hypot(x - 42, y - 53) < 1.6 ||
          Math.hypot(x - 63, y - 53) < 1.6 ||
          Math.hypot(x - 104, y - 53) < 1.5
        ) {
          pod[idx] = 2;
          continue;
        }
        // Streamlined painted yellow torpedo hull: crisp bright white top highlight + Bayer lower belly
        const ny = clamp((y - 34) / 38, 0, 1);
        let d = 1.2 + ny * 5.8 + (ny > 0.65 ? (ny - 0.65) * 14 : 0);
        if (y >= 38 && y <= 44 && x > 38 && x < 116) d = 0.0; // crisp specular ribbon
        // Little side stub wing peeking in mid-body
        if (x >= 57 && x <= 74 && y >= 50 && y <= 57) {
          if (y === 50 || y === 57 || x === 57 || x === 74) { pod[idx] = 2; continue; }
          d = y < 53 ? 1.0 : 9.0;
        }
        pod[idx] = b < d ? 2 : 1;
        continue;
      }

      // Tail nozzle behind hull
      const nD = polyDist(x, y, tailNozzle);
      if (nD >= -0.2) {
        if (nD < 2.3) pod[idx] = 2;
        else {
          const d = 8.4 + ((x + y) % 5 === 0 ? 3.8 : 0) + (y < 50 ? -5.2 : 1.5);
          pod[idx] = b < d ? 2 : 1;
        }
        continue;
      }

      // Stabilizer fins
      const fD = Math.max(polyDist(x, y, topFin), polyDist(x, y, botFin));
      if (fD >= -0.2) {
        if (fD < 2.4) pod[idx] = 2;
        else {
          const isTop = y < 53;
          const hatch = ((x - y + 200) % 5 === 0) ? 4.2 : 0;
          const d = (isTop ? 5.6 : 9.2) + hatch * 0.45;
          pod[idx] = b < d ? 2 : 1;
        }
        continue;
      }

      // Underside transducer pod
      if (transD >= -0.2) {
        if (transD < 2.1) pod[idx] = 2;
        else {
          const d = y > 76 ? 9.5 : 2.2;
          pod[idx] = b < d ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  // Draw crisp double-outlined engraved sonar echo arc expanding downward
  function drawSonarArc(cx, cy, radius, halfAngle, thickness) {
    const steps = Math.max(24, Math.ceil(radius * halfAngle * 3.2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const a = Math.PI * 0.5 + (u - 0.5) * 2 * halfAngle;
      const sx = Math.cos(a);
      const sy = Math.sin(a);
      for (let dr = -thickness - 1.6; dr <= thickness + 1.6; dr += 0.6) {
        const rr = radius + dr;
        const px = Math.round(cx + sx * rr);
        const py = Math.round(cy + sy * rr);
        if (py > 140) continue;
        const isEdge = Math.abs(dr) > thickness - 0.4 || u < 0.06 || u > 0.94;
        if (isEdge) {
          plot(px, py, INK);
        } else {
          // Bright crisp white glowing sonar wave core with light edge tick
          plot(px, py, PAPER);
        }
      }
    }
  }

  function drawSpark(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    const bob = Math.round(Math.sin((t / 36) * TAU) * 3.0);
    data.fill(0);

    // Expanding rhythmic sonar echo arcs below transducer
    const waveOriginY = 78 + bob;
    for (let w = 0; w < 3; w++) {
      const u = ((t + w * 12) % 36) / 36;
      const radius = 12 + u * 44;
      const halfAngle = 0.62 - u * 0.14;
      const thickness = u < 0.72 ? 2.1 : 1.5;
      if (waveOriginY + radius <= 138) {
        drawSonarArc(75, waveOriginY, radius, halfAngle, thickness);
      }
    }

    // Blit torpedo pod with smooth floating bob
    for (let y = 14; y <= 92; y++) {
      const ty = y + bob;
      if (ty < 0 || ty >= size) continue;
      const dstOff = ty * size;
      const srcOff = y * size;
      for (let x = 14; x <= 142; x++) {
        const v = pod[srcOff + x];
        if (v) data[dstOff + x] = v === 2 ? INK : PAPER;
      }
    }

    // Subtle sonar sensor nose ping sparkle
    if (t >= 2 && t <= 9) {
      drawSpark(28, 44 + bob, t < 6 ? 4 : 3);
    }
    // Tiny drifting water bubbles near tail
    const bShift = (t % 18) * 0.7;
    if (bShift < 10) {
      const bx = Math.round(138 - bShift * 0.1);
      const by = Math.round(52 + bob - bShift * 1.4);
      plot(bx, by, INK);
      plot(bx + 1, by, INK);
      plot(bx, by + 1, PAPER);
      plot(bx + 1, by + 1, INK);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return acoustic_echo_sonar_mono;
},
function(){
const dried_madder_root_bundle_mono = (() => {
  // 赤い染料の茜の根の乾燥束 12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const TAU = Math.PI * 2;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSegInfo(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1) : 0;
    const nx = ax + dx * t;
    const ny = ay + dy * t;
    return { d: Math.hypot(px - nx, py - ny), t, nx, ny, dx, dy };
  }

  // Diagonal sheaf of dried madder roots fanning out from central tie (78, 76)
  // Ordered back-to-front so overlapping roots layer convincingly
  const stalks = [
    { ax: 24, ay: 112, bx: 122, by: 26, r: 5.0, shade: 2.2 },
    { ax: 30, ay: 120, bx: 128, by: 36, r: 5.2, shade: 1.4 },
    { ax: 22, ay: 102, bx: 112, by: 24, r: 4.8, shade: 2.6 },
    { ax: 44, ay: 126, bx: 134, by: 46, r: 5.4, shade: 1.8 },
    { ax: 34, ay: 124, bx: 130, by: 32, r: 5.2, shade: 0.4 },
    { ax: 27, ay: 110, bx: 125, by: 42, r: 5.0, shade: 0.0 },
    { ax: 40, ay: 129, bx: 136, by: 54, r: 4.9, shade: 1.2 },
    { ax: 38, ay: 114, bx: 120, by: 28, r: 5.1, shade: -0.4 },
    { ax: 52, ay: 128, bx: 132, by: 60, r: 4.7, shade: 2.0 }
  ];

  // Precompute static root sheaf (0 transparent, 1 PAPER, 2 INK)
  const base = new Uint8Array(size * size);

  function drawStalkToBase(s) {
    const minX = Math.max(12, Math.floor(Math.min(s.ax, s.bx) - s.r - 4));
    const maxX = Math.min(144, Math.ceil(Math.max(s.ax, s.bx) + s.r + 4));
    const minY = Math.max(12, Math.floor(Math.min(s.ay, s.by) - s.r - 4));
    const maxY = Math.min(144, Math.ceil(Math.max(s.ay, s.by) + s.r + 4));

    const len = Math.hypot(s.bx - s.ax, s.by - s.ay) || 1;
    const ux = (s.bx - s.ax) / len;
    const uy = (s.by - s.ay) / len;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        // Gentle dried-root organic wiggle along shaft
        const proj = ((x - s.ax) * ux + (y - s.ay) * uy) / len;
        const wiggle = Math.sin(proj * Math.PI * 2.5 + s.shade * 2) * 2.1;
        const wx = x + (-uy) * wiggle;
        const wy = y + ux * wiggle;

        const info = distSegInfo(wx, wy, s.ax, s.ay, s.bx, s.by);
        // Slightly thinner at tie waist for authentic cinched bundle feel
        const waist = 1 - Math.exp(-Math.pow((info.t - 0.52) / 0.16, 2)) * 0.16;
        const rad = s.r * waist;
        const margin = rad - info.d;
        if (margin < -0.2) continue;

        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        if (margin < 2.1) {
          base[idx] = 2;
          continue;
        }
        // Cut flat pale pith end cap facing lower-left
        const endDist = Math.hypot(wx - s.ax, wy - s.ay);
        if (endDist < rad * 0.96) {
          base[idx] = endDist > rad * 0.68 ? 2 : (b < 2.0 ? 2 : 1);
          continue;
        }
        // Cylindrical dried-madder bark shading: rich mid-dark engraved hatch with crisp sunlit top lip
        const side = ((wx - info.nx) * info.dy - (wy - info.ny) * info.dx) / (len * Math.max(rad, 0.5));
        const barkLine = ((Math.round(proj * 36) % 4) === 0 && hash2(x >> 1, y >> 1) > 0.35) ? 3.8 : 0;
        let d = 6.2 + s.shade + (side > 0 ? 4.4 : -3.2) + barkLine * 0.55;
        if (side < -0.32) d = 1.0; // crisp pure white top rim
        base[idx] = b < d ? 2 : 1;
      }
    }
  }

  for (let i = 0; i < stalks.length; i++) drawStalkToBase(stalks[i]);

  // Hemp twine collar wrapping around bundle center waist
  function drawWrap(x0, y0, x1, y1, r) {
    const minX = Math.floor(Math.min(x0, x1) - r - 3);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 3);
    const minY = Math.floor(Math.min(y0, y1) - r - 3);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 3);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const info = distSegInfo(x, y, x0, y0, x1, y1);
        const m = r - info.d;
        if (m < -0.2) continue;
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        if (m < 2.1) {
          base[idx] = 2;
        } else {
          // Creamy twisted hemp rope texture
          const twist = ((x + y) % 5 === 0) ? 5.2 : 0;
          const d = 1.4 + (info.t > 0.65 ? 2.4 : 0) + twist * 0.65;
          base[idx] = b < d ? 2 : 1;
        }
      }
    }
  }

  // Three plump wrapped rope coils crossing the diagonal sheaf waist
  drawWrap(66, 62, 92, 89, 5.2);
  drawWrap(69, 59, 95, 86, 5.2);
  drawWrap(62, 66, 88, 93, 4.8);

  // Cute chunky hemp knot center
  for (let y = 66; y <= 84; y++) {
    for (let x = 70; x <= 88; x++) {
      const d = 7.4 - Math.hypot((x - 79) / 1.15, y - 75);
      if (d < -0.2) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (d < 2.1) base[idx] = 2;
      else base[idx] = b < (y > 76 ? 4.8 : 1.0) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawTwineTail(ax, ay, bx, by, cx, cy, r) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const px = mt * mt * ax + 2 * mt * t * bx + t * t * cx;
      const py = mt * mt * ay + 2 * mt * t * by + t * t * cy;
      const ri = Math.ceil(r) + 1;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r + 1.4 && d >= r - 0.6) {
            plot(Math.round(px + dx), Math.round(py + dy), INK);
          }
        }
      }
    }
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const px = mt * mt * ax + 2 * mt * t * bx + t * t * cx;
      const py = mt * mt * ay + 2 * mt * t * by + t * t * cy;
      const ri = Math.floor(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) < r - 0.5) {
            const x = Math.round(px + dx), y = Math.round(py + dy);
            const bb = bayer[y & 3][x & 3];
            const twist = ((Math.round(t * 20)) % 3 === 0) ? 3.5 : 0;
            plot(x, y, bb < 1.2 + twist ? INK : PAPER);
          }
        }
      }
    }
  }

  function drawBowLoop(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - 18); y <= Math.ceil(cy + 18); y++) {
      for (let x = Math.floor(cx - 18); x <= Math.ceil(cx + 18); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const ring = Math.hypot(lx, ly);
        if (ring <= 1.22 && ring >= 0.42) {
          if (ring > 1.02 || ring < 0.58) plot(x, y, INK);
          else plot(x, y, bayer[y & 3][x & 3] < (ly > 0.2 ? 4.2 : 1.0) ? INK : PAPER);
        }
      }
    }
  }

  function drawSpark(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 32) + 32) % 32;
    const wave = Math.sin((t / 32) * TAU);
    const wave2 = Math.cos((t / 32) * TAU);
    data.fill(0);

    // Blit dried madder root bundle base
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? INK : PAPER;
    }

    // Plump hemp bow ears swaying subtly in breeze
    drawBowLoop(68, 63 + wave * 0.8, 10, 6.2, -0.55 + wave * 0.08);
    drawBowLoop(90, 69 - wave * 0.8, 10, 6.2, 0.45 + wave * 0.08);

    // Twin fluttering hemp twine ribbon tails hanging from knot
    drawTwineTail(81, 79, 86 + wave * 4, 96, 82 + wave * 6 + wave2 * 2, 114, 3.0);
    drawTwineTail(86, 78, 99 + wave * 3, 91, 108 + wave * 5, 106 + wave2 * 2, 2.8);

    // Delicate sparkle moving softly across the dried dye stalks
    if (t >= 6 && t <= 14) {
      const r = t <= 10 ? Math.round((t - 6) * 0.9) : Math.round((14 - t) * 0.9);
      if (r >= 2) drawSpark(102, 46, r);
    }
    if (t >= 20 && t <= 28) {
      const r = t <= 24 ? Math.round((t - 20) * 0.9) : Math.round((28 - t) * 0.9);
      if (r >= 2) drawSpark(47, 104, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dried_madder_root_bundle_mono;
},
function(){
const diagnostic_charger_dock_mono = (() => {
  // 充電台に立つ二連の診察ライト 12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const TAU = Math.PI * 2;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSegInfo(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1) : 0;
    const nx = ax + dx * t;
    const ny = ay + dy * t;
    return { d: Math.hypot(px - nx, py - ny), t, nx, ny, dx, dy };
  }

  // 0 transparent, 1 PAPER, 2 INK
  const base = new Uint8Array(size * size);

  function renderPenlight(ax, ay, bx, by, sideDir) {
    // From bottom cradle (ax, ay) up to glowing spherical lens bulb (bx, by)
    const minX = Math.max(12, Math.floor(Math.min(ax, bx) - 18));
    const maxX = Math.min(144, Math.ceil(Math.max(ax, bx) + 18));
    const minY = Math.max(12, Math.floor(by - 16));
    const maxY = Math.min(126, Math.ceil(ay + 12));
    const len = Math.hypot(bx - ax, by - ay) || 1;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        const info = distSegInfo(x, y, ax, ay, bx, by);
        const rad = 8.2;
        const m = rad - info.d;
        const bulbD = 11.4 - Math.hypot(x - bx, y - by);

        // Glowing top glass lens sphere
        if (bulbD >= -0.2) {
          if (bulbD < 2.2) {
            base[idx] = 2;
          } else {
            // Pure glossy dome highlight on top-left, light delicate halo rim on bottom-right
            const off = Math.hypot(x - (bx - 2.6), y - (by - 2.6));
            let d = off < 4.8 ? 0.0 : (y > by + 3 ? 3.8 : 1.0);
            if (x > bx + 4 && y > by + 2) d += 2.2;
            base[idx] = b < d ? 2 : 1;
          }
          continue;
        }

        if (m < -0.2) continue;
        if (m < 2.2) {
          base[idx] = 2;
          continue;
        }
        const side = ((x - info.nx) * info.dy - (y - info.ny) * info.dx) / (len * rad);
        const t = info.t;

        // Collar ring between handle and translucent lens barrel
        if (Math.abs(t - 0.50) < 0.04 || Math.abs(t - 0.78) < 0.03) {
          base[idx] = 2;
          continue;
        }
        // Lower sleek dark metallic grip sleeve (t < 0.36)
        if (t < 0.34) {
          let d = 8.4 + (side < 0 ? 3.0 : -3.5) + ((x + y) % 5 === 0 ? 2.5 : 0);
          if (side > 0.25 && side < 0.62) d = 0.0; // crisp specular chrome stripe
          base[idx] = b < d ? 2 : 1;
        } else if (t < 0.50) {
          // Dark knurled clip grip accent band
          let d = 10.6 + (side > 0.35 ? -8.5 : 1.2);
          base[idx] = b < d ? 2 : 1;
        } else {
          // Translucent cyan optical neck tube: airy light halftone + crisp white reflection line
          let d = 2.0 + (side < -0.15 ? 4.4 : 0.0);
          if (side > 0.15 && side < 0.58) d = 0.0;
          if (sideDir < 0 && Math.abs(t - 0.66) < 0.04) d += 3.2;
          base[idx] = b < d ? 2 : 1;
        }
      }
    }
  }

  // Draw two diagnostic lights angled gently outward from sockets
  renderPenlight(58, 102, 43, 31, -1);
  renderPenlight(98, 102, 113, 31, 1);

  // Draw rounded white circular charging dock base in foreground
  const dockCx = 78, dockCy = 106;
  for (let y = 84; y <= 140; y++) {
    for (let x = 20; x <= 136; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Top saucer ellipse & thick rounded front skirt extrusion
      const topE = Math.hypot((x - dockCx) / 51, (y - dockCy) / 18.5);
      const botE = Math.hypot((x - dockCx) / 51, (y - (dockCy + 12)) / 18.5);
      const inWall = Math.abs(x - dockCx) <= 51 && y >= dockCy && y <= dockCy + 12;

      if (topE > 1.03 && botE > 1.03 && !inWall) continue;

      const edgeTop = (1 - topE) * 20;
      const edgeBot = (1 - botE) * 20;
      const sideEdge = 51 - Math.abs(x - dockCx);
      const isOuter =
        (y <= dockCy && edgeTop < 2.6) ||
        (y >= dockCy + 12 && edgeBot < 2.6) ||
        (inWall && sideEdge < 2.6);

      if (isOuter) {
        base[idx] = 2;
        continue;
      }

      if (topE <= 1.0) {
        // Dark recessed charging cradle sockets where penlights plug in
        const sockL = Math.hypot((x - 58) / 10, (y - 102) / 5.2);
        const sockR = Math.hypot((x - 98) / 10, (y - 102) / 5.2);
        if (sockL < 1.0 || sockR < 1.0) {
          base[idx] = (sockL > 0.72 && sockL < 1.0) || (sockR > 0.72 && sockR < 1.0) ? 2 : (b < 11.5 ? 2 : 1);
          continue;
        }
        // Bright clean medical-white top dish face with crisp subtle bevel seam
        if (topE > 0.88 && y > dockCy) {
          base[idx] = 2;
          continue;
        }
        let d = (y - (dockCy - 18)) * 0.08 + (x > 90 ? 1.4 : 0.0);
        if (y < dockCy - 8) d = 0.0;
        base[idx] = b < d ? 2 : 1;
      } else {
        // Shaded curved front skirt of white dock base
        const nx = (x - dockCx) / 51;
        const ny = clamp((y - dockCy) / 28, 0, 1);
        let d = 2.6 + ny * 4.8 + Math.abs(nx) * 2.2;
        if (nx > -0.62 && nx < -0.22 && ny < 0.72) d = 0.6; // specular front curve wrap
        if (ny > 0.82) d += 3.2;
        base[idx] = b < d ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawSpark(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    const pulse = 0.5 - 0.5 * Math.cos((t / 36) * TAU * 2);
    data.fill(0);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? INK : PAPER;
    }

    // Center front green charging LED pill (cx=78, cy=119) softly blinking
    const lx = 78, ly = 119;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx / 1.45, dy);
        if (d <= 4.9 && d >= 3.2) {
          plot(lx + dx, ly + dy, INK);
        } else if (d < 3.2) {
          if (pulse > 0.45) {
            plot(lx + dx, ly + dy, PAPER);
          } else {
            plot(lx + dx, ly + dy, ((dx + dy) & 1) === 0 ? INK : PAPER);
          }
        }
      }
    }
    // Radiating tiny charge blink rays around LED when glowing bright
    if (pulse > 0.72) {
      plot(lx - 11, ly, INK);
      plot(lx + 11, ly, INK);
      plot(lx, ly - 8, INK);
      plot(lx - 9, ly - 6, INK);
      plot(lx + 9, ly - 6, INK);
    }

    // Alternating twinkle stars above the two glowing diagnostic bulbs
    if (t >= 3 && t <= 12) {
      const r = t < 8 ? Math.round((t - 3) * 0.9) : Math.round((12 - t) * 0.9);
      if (r >= 2) drawSpark(32, 23, r);
    }
    if (t >= 20 && t <= 29) {
      const r = t < 25 ? Math.round((t - 20) * 0.9) : Math.round((29 - t) * 0.9);
      if (r >= 2) drawSpark(124, 23, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return diagnostic_charger_dock_mono;
},
function(){
const street_solar_beacon_stud_mono = (() => {
  // 先端が光る太陽光ロードスタッド 12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Sturdy heavy trapezoid road-stud silhouette spanning x=18..138 (121px = 77.6%), y=37..125
  const outer = [[34, 38], [122, 38], [138, 102], [134, 124], [22, 124], [18, 102]];
  const solarPanel = [[39, 44], [117, 44], [123, 73], [33, 73]];
  const ledDeck = [[30, 77], [126, 77], [133, 106], [23, 106]];
  const frontLip = [[22, 108], [134, 108], [132, 122], [24, 122]];

  const base = new Uint8Array(size * size);
  for (let y = 32; y <= 130; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const oD = polyDist(x, y, outer);
      if (oD < -0.2) continue;

      // Bold 2.8px dark ink border
      if (oD < 2.8) {
        base[idx] = 2;
        continue;
      }

      // Upper sloped crystalline solar cell panel
      const sD = polyDist(x, y, solarPanel);
      if (sD >= 0) {
        if (sD < 1.8) {
          // Crisp pure-white bevel lip framing recessed solar panel
          base[idx] = 1;
          continue;
        }
        // Perspective grid lines (6 cols × 3 rows)
        const v = (y - 44) / 29;
        const leftX = 39 - v * 6;
        const rightX = 117 + v * 6;
        const u = clamp((x - leftX) / (rightX - leftX), 0, 1);
        const colLine = (u * 6) % 1;
        const rowLine = (v * 3) % 1;
        if (colLine < 0.08 || rowLine < 0.11) {
          base[idx] = 1; // crisp white wafer bus-bar grid
        } else {
          const hatch = ((x + y) % 4 === 0) ? 3.2 : 0;
          const d = 10.6 + (v * 2.2) + hatch * 0.4;
          base[idx] = b < d ? 2 : 1;
        }
        continue;
      }

      // Mid sloped LED deck housing three amber lights
      const lD = polyDist(x, y, ledDeck);
      if (lD >= 0) {
        if (lD < 1.8 && y < 80) {
          base[idx] = 1; // crisp white specular bevel separating panel & LED deck
          continue;
        }
        // Side corner bolts / screws flanking deck
        if (Math.hypot(x - 32, y - 92) < 2.4 || Math.hypot(x - 124, y - 92) < 2.4) {
          base[idx] = Math.hypot(x - 31.5, y - 91.5) < 1.2 || Math.hypot(x - 123.5, y - 91.5) < 1.2 ? 1 : 2;
          continue;
        }
        const diag = ((x - y + 200) % 5 === 0) ? 3.2 : 0;
        const d = 11.4 + diag * 0.42;
        base[idx] = b < d ? 2 : 1;
        continue;
      }

      // Heavy lower cast-iron front apron lip
      const fD = polyDist(x, y, frontLip);
      if (fD >= 0) {
        if (y < 110.5) {
          base[idx] = 1; // sharp top bevel highlight stripe
          continue;
        }
        const cross = ((x + y) % 4 === 0 || (x - y + 200) % 6 === 0) ? 2.8 : 0;
        base[idx] = b < 12.6 + cross * 0.3 ? 2 : 1;
        continue;
      }

      // Left / right chamfered housing cheeks with crisp diagonal shading separation
      if (x < 34) {
        base[idx] = b < 8.4 ? 2 : 1;
      } else if (x > 122) {
        base[idx] = b < 12.8 ? 2 : 1;
      } else {
        base[idx] = b < 4.5 ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawBeacon(cx, cy, lit) {
    const rx = 11.2, ry = 8.4;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.24 && d >= 0.94) {
          plot(cx + dx, cy + dy, INK);
        } else if (d < 0.94) {
          const x = cx + dx, y = cy + dy;
          const b = bayer[y & 3][x & 3];
          if (lit > 0.55) {
            // Blazing bright white glowing beacon with crisp concentric inner sparkle ring
            plot(x, y, (d > 0.72 && b < 2.2) ? INK : PAPER);
          } else if (lit > 0.25) {
            // Warming amber glow transition
            plot(x, y, b < (dy > 2 ? 4.8 : 1.6) ? INK : PAPER);
          } else {
            // Unlit dome lens with specular dot
            const spec = Math.hypot(dx + 3.2, dy + 2.4) < 3.0;
            plot(x, y, spec ? PAPER : (b < (dy > 1 ? 8.2 : 4.2) ? INK : PAPER));
          }
        }
      }
    }
    // Crisp radiating starburst flare when beacon peaks
    if (lit > 0.65) {
      const len = lit > 0.85 ? 8 : 5;
      for (let i = -len; i <= len; i++) {
        if (Math.abs(i) > 3) {
          plot(cx + i, cy, INK);
          plot(cx + i, cy - 1, PAPER);
          plot(cx, cy + i, INK);
        }
      }
      plot(cx - 8, cy - 7, INK);
      plot(cx + 8, cy - 7, INK);
      plot(cx - 8, cy + 7, INK);
      plot(cx + 8, cy + 7, INK);
    }
  }

  const lamps = [49, 78, 107];

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    data.fill(0);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? INK : PAPER;
    }

    // Subtle crisp sunlight glint sweeping across solar panel
    const gleamX = 30 + ((t * 4) % 108);
    for (let y = 46; y <= 71; y++) {
      const gx = Math.round(gleamX + (y - 46) * 0.45);
      if (gx >= 36 && gx <= 120 && y >= 46 && y <= 71) {
        if (data[y * size + gx] === INK) data[y * size + gx] = PAPER;
        if (gx + 1 <= 120 && ((gx + y) & 1) === 0) data[y * size + gx + 1] = PAPER;
      }
    }

    // Sequential twinkling chase across the 3 amber LED studs
    for (let i = 0; i < 3; i++) {
      const dt = (t - i * 12 + 36) % 36;
      const lit = dt < 14 ? Math.sin((dt / 14) * Math.PI) : 0;
      drawBeacon(lamps[i], 92, lit);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return street_solar_beacon_stud_mono;
},
function(){
const electric_scalp_massager_mono = (() => {
  // 四本爪の電動ヘッドスパ家電 12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const TAU = Math.PI * 2;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSegInfo(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1) : 0;
    const nx = ax + dx * t;
    const ny = ay + dy * t;
    return { d: Math.hypot(px - nx, py - ny), t, nx, ny, dx, dy };
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  // Draw plump curved blue silicone kneading claw (fast bounded segment SDF)
  function drawClaw(baseX, baseY, tipX, tipY, ctrlX, shadeBoost) {
    const steps = 6;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt * mt * baseX + 2 * mt * t * ctrlX + t * t * tipX;
      const y = mt * mt * baseY + 2 * mt * t * ((baseY + tipY) * 0.5) + t * t * tipY;
      const r = 8.4 + Math.sin(t * Math.PI * 0.9) * 1.3 - (t > 0.85 ? (t - 0.85) * 4 : 0);
      pts.push([x, y, r, t]);
    }
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (let i = 0; i <= steps; i++) {
      const p = pts[i];
      if (p[0] - p[2] - 2 < minX) minX = p[0] - p[2] - 2;
      if (p[0] + p[2] + 2 > maxX) maxX = p[0] + p[2] + 2;
      if (p[1] - p[2] - 2 < minY) minY = p[1] - p[2] - 2;
      if (p[1] + p[2] + 2 > maxY) maxY = p[1] + p[2] + 2;
    }
    minX = Math.max(12, Math.floor(minX));
    maxX = Math.min(144, Math.ceil(maxX));
    minY = Math.max(76, Math.floor(minY));
    maxY = Math.min(144, Math.ceil(maxY));

    // Precompute segment deltas to avoid redundant math inside inner loop
    const segs = [];
    for (let i = 0; i < steps; i++) {
      const a = pts[i], b = pts[i + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len2 = dx * dx + dy * dy;
      const invLen2 = len2 > 0 ? 1 / len2 : 0;
      const invLen = len2 > 0 ? 1 / Math.sqrt(len2) : 0;
      segs.push([a[0], a[1], dx, dy, invLen2, invLen, a[2], b[2] - a[2], a[3], (b[3] - a[3])]);
    }

    for (let y = minY; y <= maxY; y++) {
      const rowOff = y * size;
      const brow = bayer[y & 3];
      for (let x = minX; x <= maxX; x++) {
        let bestM = -999;
        let bestSide = 0;
        let bestT = 0;
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i];
          const px = x - s[0], py = y - s[1];
          let t = (px * s[2] + py * s[3]) * s[4];
          if (t < 0) t = 0; else if (t > 1) t = 1;
          const rx = px - s[2] * t;
          const ry = py - s[3] * t;
          const rad = s[6] + s[7] * t;
          const d2 = rx * rx + ry * ry;
          const lim = rad + 0.3;
          if (d2 > lim * lim) continue;
          const m = rad - Math.sqrt(d2);
          if (m > bestM) {
            bestM = m;
            bestT = s[8] + s[9] * t;
            bestSide = (rx * s[3] - ry * s[2]) * s[5] / rad;
          }
        }
        if (bestM < -0.2) continue;
        if (bestM < 2.4) {
          data[rowOff + x] = INK;
        } else {
          let d = 4.6 + shadeBoost + (bestSide < -0.15 ? 4.4 : -2.0) + bestT * 2.2;
          if (bestSide > 0.25 && bestSide < 0.65 && bestT < 0.85) d = 0.0;
          if (bestT > 0.82 && bestSide > -0.35 && bestSide < 0.35) d += 3.5;
          data[rowOff + x] = brow[x & 3] < d ? INK : PAPER;
        }
      }
    }
  }

  // Precompute upper pearlescent dome housing with golden collar band & gem power button
  const dome = new Uint8Array(size * size);
  for (let y = 16; y <= 98; y++) {
    for (let x = 24; x <= 132; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Lower golden skirt collar ring (y=70..90)
      if (y >= 70 && y <= 92) {
        const hw = 39.5 + (y > 82 ? (y - 82) * 0.4 : 0);
        const side = hw - Math.abs(x - 78);
        const botCurve = 89.5 + Math.cos(((x - 78) / 42) * 1.45) * 4.2;
        if (side < -0.2 || y > botCurve + 2) continue;
        if (side < 2.6 || y > botCurve - 0.8 || y <= 72.2 || y === 82) {
          dome[idx] = 2;
          continue;
        }
        // Banded gold collar trim with bright specular mirror ribbon
        const nx = (x - 78) / hw;
        let d = 4.4 + (nx > 0.15 ? nx * 5.2 : 0) + (y > 82 ? 2.4 : 0);
        if (nx > -0.60 && nx < -0.22) d = 0.0;
        if (((x + y) % 6 === 0) && nx > 0.2) d += 2.6;
        dome[idx] = b < d ? 2 : 1;
        continue;
      }

      // Smooth rounded white pearl upper grip dome (cx=78, cy=56)
      const dx = (x - 78) / 41.0;
      const dy = (y - 58) / 39.0;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.03 || y > 72) continue;
      if (dist > 0.92) {
        dome[idx] = 2;
        continue;
      }

      // Front circular power button bezel + glowing blue gem center (cx=78, cy=55)
      const btnD = Math.hypot(x - 78, y - 55);
      if (btnD <= 11.2) {
        if (btnD > 8.6) {
          dome[idx] = 2;
        } else if (btnD > 6.4) {
          // Gold recessed bezel ring
          dome[idx] = b < (y > 56 ? 7.8 : 2.5) ? 2 : 1;
        } else {
          // Glowing central button gem with specular dot
          const spec = Math.hypot(x - 76, y - 53) < 2.6;
          dome[idx] = spec ? 1 : (b < (y > 56 ? 8.5 : 4.2) ? 2 : 1);
        }
        continue;
      }

      // Clean sculptural white ceramic shading with bright crescent specular highlight
      const light = Math.hypot(dx + 0.36, dy + 0.36);
      let d = clamp((light - 0.52) * 8.2, 0, 7.2);
      if (dx > 0.45 && dy > -0.1) d += 2.4;
      if (dx < -0.22 && dy < 0.15 && dist > 0.62) d = 0.0;
      dome[idx] = b < d ? 2 : 1;
    }
  }

  function drawSpark(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    const phase = (t / 24) * TAU;
    const bob = Math.round(Math.sin(phase * 2) * 2.0);
    data.fill(0);

    // Rotary kneading positions for 4 flexible claws (back outer pair first, front pair cleanly angled)
    const clawSpecs = [
      { bx: 50, ax: 39, by: 85, ty: 121, ang: phase + 0.8, ampX: 6.0, ampY: 4.5, shade: 3.4 },
      { bx: 106, ax: 117, by: 85, ty: 121, ang: phase + 3.9, ampX: 6.0, ampY: 4.5, shade: 3.4 },
      { bx: 62, ax: 56, by: 89, ty: 130, ang: phase + 2.3, ampX: 7.0, ampY: 4.8, shade: 0.2 },
      { bx: 94, ax: 100, by: 89, ty: 130, ang: phase + 5.5, ampX: 7.0, ampY: 4.8, shade: 0.2 }
    ];

    for (let i = 0; i < 4; i++) {
      const c = clawSpecs[i];
      const ox = Math.cos(c.ang) * c.ampX;
      const oy = Math.sin(c.ang) * c.ampY;
      drawClaw(
        c.bx,
        c.by + bob,
        c.ax + ox,
        c.ty + oy + bob,
        (c.bx + c.ax) * 0.5 + ox * 0.75 + (c.bx < 78 ? -5 : 5),
        c.shade
      );
    }

    // Blit white ceramic dome & gold collar over claw roots
    for (let y = 16; y <= 98; y++) {
      const ty = y + bob;
      if (ty < 0 || ty >= size) continue;
      const dstOff = ty * size;
      const srcOff = y * size;
      for (let x = 24; x <= 132; x++) {
        const v = dome[srcOff + x];
        if (v) data[dstOff + x] = v === 2 ? INK : PAPER;
      }
    }

    // Subtle sparkle on ceramic dome & kneading ripple ticks
    if (t >= 3 && t <= 9) {
      drawSpark(54, 34 + bob, t === 6 ? 4 : 3);
    }
    if (t >= 14 && t <= 20) {
      drawSpark(78, 54 + bob, t === 17 ? 3 : 2);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_scalp_massager_mono;
}
]);
