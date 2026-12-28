window.pixelBatch("6671-mono",[
function(){
const wooden_pull_along_dog_mono = (() => {
  // 紐で引く木製タイヤの犬玩具　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const shadowStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = shadowStatic;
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

  function beechWood(x, y, yTop, yBot) {
    const v = (y - yTop) / Math.max(1, yBot - yTop);
    // Warm light carved beechwood with delicate horizontal woodgrain waves
    let ink = 0.04 + (v > 0.62 ? (v - 0.62) * 0.65 : 0);
    const grain = Math.sin(y * 0.45 + Math.sin(x * 0.07) * 1.4);
    if (grain > 0.85 && v > 0.14 && v < 0.88) ink += 0.18;
    return dither(x, y) < clamp(ink, 0, 0.72) ? K : W;
  }

  function drawWheel(dest, cx, cy, r, rot, farSide) {
    layer(dest, () => {
      fillEllipse(cx, cy, r, r, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (farSide) return dither(x, y) < 0.78 ? K : W;
        // Rotating 4-petal white spoke/flower emblem etched onto red wooden wheel!
        if (dist < r * 0.62) {
          const ang = Math.atan2(dy, dx) - rot;
          const petal = Math.abs(Math.cos(ang * 2));
          if (dist < r * 0.22) return dither(x, y) < 0.15 ? K : W;
          if (dist < r * (0.28 + petal * 0.34)) return W;
        }
        // Outer red painted wooden rim with glossy upper-left highlight crescent
        let ink = 0.64 + (dy > 4 ? 0.2 : 0) + (dx > 4 ? 0.1 : 0);
        if (dist > r * 0.74 && dist < r * 0.86 && dx + dy < -6) ink = 0.08;
        if (((x + y) % 5) === 0 && dy > 2) ink += 0.16;
        return dither(x, y) < clamp(ink, 0, 0.94) ? K : W;
      });
      if (!farSide) {
        fillEllipse(cx, cy, 3.0, 3.0, K);
        dot(cx - 0.8, cy - 0.8, W);
      }
    }, farSide ? 2 : 3);
  }

  // Bake ground shadow strip beneath both wheels
  layer(shadowStatic, () => {
    fillEllipse(82, 134, 49, 4.5, (x, y) => {
      const r = Math.hypot((x - 82) / 49, (y - 134) / 4.5);
      return dither(x, y) < (1 - r) * 0.5 ? K : 0;
    });
  }, 0);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const bob = Math.sin(phase * 2) * 2.2;
    const wheelRot = -(t / 48) * Math.PI * 2; // rotates left (rolling forward!)
    const tailWag = Math.sin(phase * 2) * 6;
    const earSwing = Math.sin(phase * 2 - 0.7) * 5;
    const ballBob = Math.sin(phase * 2 + 0.9) * 3.5;

    out.set(shadowStatic);
    target = out;

    // Far-side shadowed wooden wheels tucked slightly behind near axle
    drawWheel(out, 66, 117, 15.5, wheelRot + 0.3, true);
    drawWheel(out, 113, 117, 15.5, wheelRot + 0.3, true);

    // Stubby wagging wooden tail pointing up-right
    layer(out, () => {
      const pts = [
        [108, 84 + bob],
        [123, 68 + bob + tailWag],
        [130, 73 + bob + tailWag],
        [114, 93 + bob]
      ];
      fillPoly(pts, (x, y) => dither(x, y) < (y > 80 + bob ? 0.56 : 0.28) ? K : W);
    }, 2);

    // Rounded horizontal dowel wooden dog body + chunky axle apron blocks
    layer(out, () => {
      const pts = [
        [52, 79 + bob], [111, 79 + bob], [117, 86 + bob],
        [117, 102 + bob], [110, 107 + bob], [50, 107 + bob],
        [45, 99 + bob], [45, 86 + bob]
      ];
      fillPoly(pts, (x, y) => beechWood(x, y, 79 + bob, 107 + bob));
      // Subtle neck joint notch & carved wooden dowel peg on flank
      strokeLine(61, 80 + bob, 61, 104 + bob, K, 0.55);
      fillEllipse(85, 95 + bob, 2.2, 2.2, K);
    }, 3);

    // Painted red collar band + tiny brass leash ring
    layer(out, () => {
      fillPoly([
        [46, 75 + bob], [68, 75 + bob], [71, 84 + bob], [44, 84 + bob]
      ], (x, y) => {
        const u = (x - 58) / 14;
        return dither(x, y) < clamp(0.68 + (u > 0.2 ? 0.2 : 0) + (y > 80 + bob ? 0.14 : 0), 0.3, 0.94) ? K : W;
      });
      fillEllipse(45, 82 + bob, 2.5, 2.5, W);
    }, 2);

    // Pull string extending left to cute bouncing red wooden bead ball!
    target = out;
    strokeLine(42, 82 + bob, 21, 86 + ballBob, K, 0.95);
    layer(out, () => {
      fillEllipse(20, 86 + ballBob, 5.8, 5.8, (x, y) => {
        const u = (x - 20) / 5.8, v = (y - (86 + ballBob)) / 5.8;
        if (Math.hypot(u + 0.35, v + 0.35) < 0.4) return W;
        return dither(x, y) < clamp(0.65 + (u + v) * 0.25, 0.3, 0.94) ? K : W;
      });
    }, 2);

    // Adorable wooden pull-dog head facing LEFT
    layer(out, () => {
      const hpts = [
        [27, 66 + bob], [29, 55 + bob], [39, 44 + bob], [55, 42 + bob],
        [68, 49 + bob], [70, 69 + bob], [64, 78 + bob], [34, 78 + bob],
        [26, 72 + bob]
      ];
      fillPoly(hpts, (x, y) => beechWood(x, y, 42 + bob, 78 + bob));
      // Glossy button nose at tip of snout!
      fillEllipse(27.5, 65 + bob, 4.2, 3.6, K);
      dot(26.5, 64 + bob, W);
      // Sweet round dark eye with bright glint
      fillEllipse(46, 56 + bob, 3.0, 3.0, K);
      dot(45, 55 + bob, W);
      // Tiny happy smile curve under snout
      strokeLine(28, 72 + bob, 37, 73 + bob, K, 0.65);
    }, 3);

    // Floppy swinging carved wooden ear hanging playfully across cheek
    layer(out, () => {
      const epts = [
        [52, 51 + bob], [63, 52 + bob],
        [67 + earSwing * 0.7, 74 + bob],
        [61 + earSwing, 82 + bob],
        [53 + earSwing * 0.8, 75 + bob]
      ];
      fillPoly(epts, (x, y) => {
        const v = (y - (51 + bob)) / 31;
        return dither(x, y) < clamp(0.28 + v * 0.28 + ((x + y) % 5 === 0 ? 0.14 : 0), 0.14, 0.82) ? K : W;
      });
    }, 2);

    // Near-side chunky red wheels with rotating white flower spokes!
    drawWheel(out, 57, 117, 17.5, wheelRot, false);
    drawWheel(out, 104, 117, 17.5, wheelRot, false);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pull_along_dog_mono;
},
function(){
const ceramic_maneki_cat_gold_mono = (() => {
  // 福を招く黄金の小さな招き猫　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const catStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = catStatic;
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

  function goldCeramic(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx;
    const v = (y - cy) / ry;
    const r = Math.hypot(u, v);
    // Gleaming glazed gold porcelain: crisp pure-white highlight pools + smooth Bayer gold midtones!
    let ink = 0.08 + Math.max(0, u * 0.42 + v * 0.28);
    if (r > 0.72) ink += (r - 0.72) * 1.1;
    // Dramatic porcelain specular crescent on upper-left cheek/flank
    if (Math.hypot(u + 0.36, v + 0.34) < 0.38) ink = 0.0;
    // Subtle secondary bounce light rim on far right edge
    if (r > 0.8 && r < 0.94 && u > 0.35 && v < 0.25) ink -= 0.28;
    return dither(x, y) < clamp(ink, 0, 0.85) ? K : W;
  }

  // Bake plush red quilted oval cushion beneath the lucky cat
  layer(catStatic, () => {
    fillEllipse(78, 134, 42, 8.5, (x, y) => {
      const r = Math.hypot((x - 78) / 42, (y - 134) / 8.5);
      return dither(x, y) < (1 - r) * 0.55 ? K : 0;
    });
  }, 0);
  layer(catStatic, () => {
    fillEllipse(78, 129, 41, 11.5, (x, y) => {
      const u = (x - 78) / 41;
      const v = (y - 129) / 11.5;
      // Rich dark quilted brocade cushion
      let ink = 0.72 + (v > 0.1 ? 0.18 : 0) + (u > 0.2 ? 0.1 : 0);
      if (v < -0.5 && u < 0.15) ink = 0.32;
      if (((x + y) % 8 === 0 || (x - y + 400) % 8 === 0) && v < 0.5) ink = 0.94;
      return dither(x, y) < clamp(ink, 0.15, 0.96) ? K : W;
    });
    // Tiny corner tassels peeking on left & right of cushion
    fillEllipse(37, 132, 3.2, 3.2, W);
    fillEllipse(119, 132, 3.2, 3.2, W);
  }, 3);

  // Chubby glazed gold sitting torso & seated haunches
  layer(catStatic, () => {
    // Plump belly & thighs
    fillEllipse(80, 104, 34, 29, (x, y) => goldCeramic(x, y, 80, 104, 34, 29));
    // Tucked seated hind paws peeking at cushion edge
    fillEllipse(60, 125, 11, 6.5, (x, y) => goldCeramic(x, y, 60, 125, 11, 6.5));
    fillEllipse(95, 125, 11, 6.5, (x, y) => goldCeramic(x, y, 95, 125, 11, 6.5));
    strokeLine(56, 125, 56, 129, K, 0.6);
    strokeLine(62, 125, 62, 129, K, 0.6);
    strokeLine(93, 125, 93, 129, K, 0.6);
    strokeLine(99, 125, 99, 129, K, 0.6);
  }, 3);

  // Left arm resting against belly holding shiny engraved oval koban gold coin!
  layer(catStatic, () => {
    fillEllipse(99, 106, 13, 18, (x, y) => {
      const u = (x - 99) / 13, v = (y - 106) / 18;
      // Oval gold koban coin face etched with crisp horizontal bars
      const d = Math.hypot(u - 0.15, v - 0.05);
      if (d < 0.72) {
        if (Math.abs(Math.round(y) % 5) === 0 && Math.abs(u - 0.15) < 0.45) return K;
        return dither(x, y) < (u > 0.35 ? 0.25 : 0.02) ? K : W;
      }
      return goldCeramic(x, y, 99, 106, 13, 18);
    });
    // Left paw curled neatly around side of koban coin
    fillEllipse(109, 104, 7.5, 7.5, (x, y) => goldCeramic(x, y, 109, 104, 7.5, 7.5));
    strokeLine(107, 100, 107, 105, K, 0.5);
    strokeLine(111, 100, 111, 105, K, 0.5);
  }, 2);

  // Pointed cat ears behind rounded head
  layer(catStatic, () => {
    fillPoly([[53, 46], [56, 20], [72, 36]], (x, y) => goldCeramic(x, y, 60, 34, 14, 18));
    fillPoly([[57, 42], [58, 28], [67, 37]], (x, y) => dither(x, y) < 0.62 ? K : W);
    fillPoly([[107, 46], [104, 20], [88, 36]], (x, y) => goldCeramic(x, y, 96, 34, 14, 18));
    fillPoly([[103, 42], [102, 28], [93, 37]], (x, y) => dither(x, y) < 0.68 ? K : W);
  }, 3);

  // Round plump cat head with serene smiling expression!
  layer(catStatic, () => {
    fillEllipse(80, 56, 31, 25.5, (x, y) => goldCeramic(x, y, 80, 56, 31, 25.5));
    // Crisp forehead lucky charm crest diamond
    fillPoly([[80, 37], [83, 42], [80, 47], [77, 42]], (x, y) => dither(x, y) < 0.72 ? K : W);
    // Serene arched smiling crescent eyes
    for (const ex of [67, 93]) {
      for (let i = -5; i <= 5; i++) {
        const ey = 54 + Math.round((i * i) * 0.08);
        fillEllipse(ex + i, ey, 0.9, 1.0, K);
      }
    }
    // Cute triangular nose + cheerful w-mouth + fine whiskers
    fillPoly([[77.5, 58], [82.5, 58], [80, 61.5]], K);
    strokeLine(80, 61.5, 76, 65, K, 0.7);
    strokeLine(76, 65, 73, 63, K, 0.7);
    strokeLine(80, 61.5, 84, 65, K, 0.7);
    strokeLine(84, 65, 87, 63, K, 0.7);
    for (const s of [-1, 1]) {
      strokeLine(80 + s * 19, 57, 80 + s * 28, 55, K, 0.55);
      strokeLine(80 + s * 19, 61, 80 + s * 28, 62, K, 0.55);
    }
  }, 3);

  // Rich dark red collar ribbon across throat
  layer(catStatic, () => {
    fillPoly([
      [53, 74], [80, 81], [107, 74],
      [108, 82], [80, 89], [52, 82]
    ], (x, y) => {
      const u = (x - 80) / 28;
      return dither(x, y) < clamp(0.72 + (u > 0.2 ? 0.16 : 0) + (y > 82 ? 0.12 : 0), 0.3, 0.94) ? K : W;
    });
  }, 2);

  function drawBell(dest, swayX) {
    layer(dest, () => {
      fillEllipse(80 + swayX, 86, 7.2, 7.0, (x, y) => {
        const u = (x - (80 + swayX)) / 7.2, v = (y - 86) / 7.0;
        if (Math.hypot(u + 0.35, v + 0.35) < 0.44) return W;
        return dither(x, y) < clamp(0.18 + (u + v) * 0.34, 0, 0.85) ? K : W;
      });
      // Bell slot & clapper dot
      strokeLine(75 + swayX, 88, 85 + swayX, 88, K, 0.6);
      fillEllipse(80 + swayX, 90, 1.8, 1.8, K);
    }, 2);
  }

  function drawSparkle(dest, sx, sy, r) {
    if (r < 2) return;
    layer(dest, () => {
      for (let i = -r; i <= r; i++) {
        dot(sx + i, sy, W);
        dot(sx, sy + i, W);
      }
      if (r >= 4) {
        dot(sx - 1, sy - 1, W);
        dot(sx + 1, sy - 1, W);
        dot(sx - 1, sy + 1, W);
        dot(sx + 1, sy + 1, W);
      }
    }, 1);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    // Playful double beckoning wave (viewer's LEFT = cat's RIGHT paw!)
    const wave = Math.sin(phase * 2);
    const pawLift = wave * 7.5;
    const bellSway = wave * 1.4;

    out.set(catStatic);
    target = out;

    // Animated golden bell jiggling subtly
    drawBell(out, bellSway);

    // Raised beckoning RIGHT paw (viewer's left side!) rocking down and back up
    layer(out, () => {
      const shX = 52, shY = 85;
      const pwX = 43, pwY = 55 + pawLift;
      strokeLine(shX, shY, pwX, pwY, (x, y) => goldCeramic(x, y, 47, 68 + pawLift * 0.5, 13, 24), 10.5);
      // Curled paw tip & soft cute white paw pad creases facing forward
      fillEllipse(pwX, pwY - 2, 10.5, 9.5, (x, y) => goldCeramic(x, y, pwX, pwY - 2, 10.5, 9.5));
      strokeLine(pwX - 5, pwY - 8, pwX - 4, pwY - 3, K, 0.55);
      strokeLine(pwX, pwY - 9, pwX, pwY - 4, K, 0.55);
      strokeLine(pwX + 5, pwY - 8, pwX + 4, pwY - 3, K, 0.55);
      // Cute dark paw pad bean visible when beckoning forward!
      fillEllipse(pwX, pwY + 2, 4.2, 2.8, (x, y) => dither(x, y) < 0.72 ? K : W);
    }, 3);

    // Crisp lucky gold shimmer sparkles twinkling beside ear, brow, and koban coin
    drawSparkle(out, 118, 34, Math.round(pulse(t, 4, 10, 15, 22) * 7));
    drawSparkle(out, 31, 36, Math.round(pulse(t, 18, 24, 29, 36) * 6));
    drawSparkle(out, 121, 98, Math.round(pulse((t + 16) % 48, 2, 7, 12, 18) * 6));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_maneki_cat_gold_mono;
},
function(){
const archery_quiver_arrows_mono = (() => {
  // 羽根矢が詰まった革製の矢筒　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const quiverStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = quiverStatic;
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

  // Tilted leather quiver coordinate basis (bottom-left base to upper-right mouth!)
  const mx = 84, my = 62;
  const bx = 56, by = 128;
  const dx = mx - bx, dy = my - by;
  const qLen = Math.hypot(dx, dy);
  const ux = dx / qLen, uy = dy / qLen;
  const nx = -uy, ny = ux; // perpendicular pointing lower-right / upper-left

  // Bake carry strap curving behind right side + ground shadow
  layer(quiverStatic, () => {
    fillEllipse(70, 137, 36, 4.5, (x, y) => {
      const r = Math.hypot((x - 70) / 36, (y - 137) / 4.5);
      return dither(x, y) < (1 - r) * 0.5 ? K : 0;
    });
  }, 0);

  // Curved arched leather shoulder strap looping gracefully out right flank
  layer(quiverStatic, () => {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const sx = 95 + Math.sin(t * Math.PI) * 19 - t * 23;
      const sy = 80 + t * 44;
      fillEllipse(sx, sy, 4.6, 4.6, (x, y) => dither(x, y) < 0.72 ? K : W);
    }
    // Crisp bright edge stitching along strap ridge
    for (let i = 2; i < 22; i += 2) {
      const t = i / 24;
      const sx = 95 + Math.sin(t * Math.PI) * 20 - t * 23;
      const sy = 80 + t * 44;
      dot(sx, sy, W);
    }
  }, 2);

  // Left-side dangling strap & brass arrowhead/fob pendant matching preview silhouette!
  layer(quiverStatic, () => {
    strokeLine(61, 66, 36, 98, (x, y) => dither(x, y) < 0.65 ? K : W, 2.2);
    // Crisp hanging leather pouch/broadhead fob
    fillPoly([[36, 94], [44, 102], [35, 115], [27, 103]], (x, y) => {
      return dither(x, y) < (x < 35 ? 0.14 : 0.62) ? K : W;
    });
    fillEllipse(35, 98, 2.2, 2.2, W);
  }, 2);

  // Main cylindrical stitched saddle-leather quiver body (baked!)
  layer(quiverStatic, () => {
    const hwTop = 21.5;
    const hwBot = 16.5;
    const pts = [
      [mx - nx * hwTop, my - ny * hwTop],
      [mx + nx * hwTop, my + ny * hwTop],
      [bx + nx * hwBot, by + ny * hwBot],
      [bx - nx * hwBot, by - ny * hwBot]
    ];
    fillPoly(pts, (x, y) => {
      const along = ((x - bx) * ux + (y - by) * uy) / qLen; // 0 bottom .. 1 mouth
      const across = ((x - bx) * nx + (y - by) * ny) / (hwBot + (hwTop - hwBot) * along); // -1 left .. +1 right
      // Embossed decorative leather collar bands near top and bottom
      if (along > 0.84 && along < 0.94) {
        return dither(x, y) < (across < -0.2 ? 0.25 : 0.72) ? K : W;
      }
      if (along > 0.1 && along < 0.2) {
        return dither(x, y) < (across < -0.2 ? 0.35 : 0.84) ? K : W;
      }
      // Supple cylindrical leather woodcut shading (bright sunlit left edge + rich cross-hatched right flank!)
      let ink = 0.32 + (across > -0.25 ? (across + 0.25) * 0.44 : 0);
      if (across > -0.78 && across < -0.42) ink = 0.1; // leather sheen strip
      if (((x - y + 400) % 6) === 0 && across > 0.05) ink += 0.18;
      // Crisp dashed saddle-stitching running neatly along outer seams
      if ((Math.abs(across + 0.82) < 0.07 || Math.abs(across - 0.82) < 0.07) && Math.floor(along * 26) % 2 === 0) {
        return W;
      }
      // Decorative embossed diamond rivet emblem near center waist
      const dMid = Math.abs(across) * 1.4 + Math.abs(along - 0.52) * 3.8;
      if (dMid < 0.24) return dither(x, y) < 0.12 ? K : W;
      if (dMid < 0.36) return K;
      return dither(x, y) < clamp(ink, 0.04, 0.92) ? K : W;
    });
    // Rounded thick leather bottom cup
    fillEllipse(bx, by, hwBot, 9, (x, y) => {
      const u = (x - bx) / hwBot;
      return dither(x, y) < clamp(0.68 + (u > 0 ? u * 0.22 : -0.1), 0.3, 0.94) ? K : W;
    });
    // Buckle clasp resting on upper leather belt band
    const cxB = bx + ux * (qLen * 0.88);
    const cyB = by + uy * (qLen * 0.88);
    fillEllipse(cxB, cyB, 4.5, 4.5, W);
    fillEllipse(cxB, cyB, 2.2, 2.2, K);
  }, 3);

  function drawArrow(dest, baseOffset, ang, featherLen, phaseSway) {
    const a = ang + phaseSway;
    const ca = Math.cos(a), sa = Math.sin(a);
    const px = -sa, py = ca;
    const sx = mx + nx * baseOffset;
    const sy = my + ny * baseOffset;
    const tipX = sx + ca * 44;
    const tipY = sy + sa * 44;

    // Slender pale wood arrow shaft
    layer(dest, () => {
      strokeLine(sx, sy, tipX, tipY, (x, y) => dither(x, y) < 0.16 ? K : W, 1.9);
      // Striped red-and-white feathered fletching vanes near tip!
      const fx0 = sx + ca * (40 - featherLen);
      const fy0 = sy + sa * (40 - featherLen);
      const fpts = [
        [fx0 + px * 7.5, fy0 + py * 7.5],
        [tipX - ca * 5 + px * 6.5, tipY - sa * 5 + py * 6.5],
        [tipX, tipY],
        [tipX - ca * 5 - px * 6.5, tipY - sa * 5 - py * 6.5],
        [fx0 - px * 7.5, fy0 - py * 7.5]
      ];
      fillPoly(fpts, (x, y) => {
        const proj = ((x - fx0) * ca + (y - fy0) * sa) / featherLen;
        const side = Math.abs((x - fx0) * px + (y - fy0) * py);
        if (side < 1.2) return K; // crisp quill spine
        // Alternating bold dark-red & crisp snowy white feather barb bands!
        const band = Math.floor((proj + side * 0.05) * 4) & 1;
        return band === 0 ? (dither(x, y) < 0.8 ? K : W) : W;
      });
      // Tiny notched nock cap on very end of shaft
      fillEllipse(tipX, tipY, 2.2, 2.2, W);
    }, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;

    out.set(quiverStatic);
    target = out;

    // 4 feathered arrows fanning upward-right from inside the dark quiver mouth!
    drawArrow(out, -12, -1.25, 22, Math.sin(phase) * 0.03);
    drawArrow(out, -4, -1.05, 24, Math.sin(phase + 0.9) * 0.04);
    drawArrow(out, 4, -0.84, 23, Math.sin(phase + 1.8) * 0.035);
    drawArrow(out, 12, -0.62, 21, Math.sin(phase + 2.6) * 0.04);

    // Draw dark open leather mouth front lip cleanly in front of arrow shafts!
    const rimPts = [];
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI;
      rimPts.push([mx + Math.cos(a) * nx * 21.5 + Math.sin(a) * (-ux) * 4.5,
                   my + Math.cos(a) * ny * 21.5 + Math.sin(a) * (-uy) * 4.5]);
    }
    target = out;
    for (let i = 1; i < rimPts.length; i++) {
      strokeLine(rimPts[i - 1][0], rimPts[i - 1][1], rimPts[i][0], rimPts[i][1], K, 2.4);
      strokeLine(rimPts[i - 1][0], rimPts[i - 1][1] - 1.5, rimPts[i][0], rimPts[i][1] - 1.5, W, 0.7);
    }

    // Crisp metallic glint flash cycling across arrowhead pendant and buckle!
    const p1 = clamp(Math.min((t - 8) / 6, (22 - t) / 6), 0, 1);
    const p2 = clamp(Math.min((t - 28) / 6, (42 - t) / 6), 0, 1);
    for (const [gx, gy, p] of [[35, 108, p1], [116, 28, p2]]) {
      const r = Math.round(p * 6);
      if (r >= 2) {
        layer(out, () => {
          for (let i = -r; i <= r; i++) {
            dot(gx + i, gy, W);
            dot(gx, gy + i, W);
          }
        }, 1);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archery_quiver_arrows_mono;
},
function(){
const wooden_pan_flute_pipe_mono = (() => {
  // 音階が並ぶ竹製パンフルート　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fluteStatic = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = fluteStatic;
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

  // Seven bamboo pan flute pipes descending left-to-right!
  const pipeCount = 7;
  const pipeW = 13.0;
  const startX = 35;
  const topY = 50;
  const lengths = [82, 75, 67, 60, 52, 44, 37];
  const nodeOffsets = [27, 23, 30, 21, 26, 18, 16];

  // Subtle diagonal floor shadow beneath longest pipe ends
  layer(fluteStatic, () => {
    fillEllipse(68, 134, 39, 3.6, (x, y) => {
      const r = Math.hypot((x - 68) / 39, (y - 134) / 3.6);
      return dither(x, y) < (1 - r) * 0.4 ? K : 0;
    });
  }, 0);

  // Draw all 7 cylindrical bamboo tubes with crisp grain, specular stripe, node rings & open mouths!
  for (let i = 0; i < pipeCount; i++) {
    const px = startX + i * pipeW;
    const h = lengths[i];
    const botY = topY + h;
    const nodeY = topY + nodeOffsets[i];
    const node2Y = botY - 14;
    layer(fluteStatic, () => {
      fillPoly([
        [px - 6, topY], [px + 6, topY],
        [px + 6, botY], [px - 6, botY]
      ], (x, y) => {
        const u = (x - px) / 6; // -1..+1 across tube width
        let ink = 0.08 + (u > 0 ? u * 0.62 : 0);
        // Bright sunlit left specular flute reflection
        if (u > -0.68 && u < -0.2) ink = 0.0;
        // Subtle vertical reed grain lines
        if (Math.abs(u - 0.12) < 0.08 || Math.abs(u - 0.56) < 0.08) ink += 0.18;
        // Horizontal bamboo node ring creases!
        if (Math.abs(y - nodeY) < 1.3 || (h > 55 && Math.abs(y - node2Y) < 1.3)) return K;
        if (Math.abs(y - (nodeY - 2)) < 0.9) return W;
        // Darker shadow tuck just beneath binding cord
        const cordMid = 66 + i * 2.1;
        if (y > cordMid + 5 && y < cordMid + 9) ink += 0.34;
        return dither(x, y) < clamp(ink, 0, 0.9) ? K : W;
      });
      // Rounded bottom bamboo joint cap
      fillEllipse(px, botY, 6, 3, (x, y) => {
        const u = (x - px) / 6;
        return dither(x, y) < (u > 0 ? 0.8 : 0.42) ? K : W;
      });
      // Elliptical hollow dark blow mouth at flush top edge!
      fillEllipse(px, topY, 6, 3.3, W);
      fillEllipse(px, topY, 4.1, 2.0, K);
    }, 2);
  }

  // Diagonal woven red binding cord wrapping cleanly over all 7 pipes!
  layer(fluteStatic, () => {
    const pts = [
      [25, 60], [122, 74],
      [121, 84], [24, 69]
    ];
    fillPoly(pts, (x, y) => {
      // Braided cord diagonal twist ribs!
      const twist = ((x + y * 1.4) % 7);
      if (twist < 1.4) return W;
      return dither(x, y) < 0.82 ? K : W;
    });
    // Knot collar cinching right side
    fillEllipse(121, 79, 4.8, 5.2, (x, y) => dither(x, y) < 0.8 ? K : W);
    dot(119, 77, W);
  }, 2);

  function drawNote(dest, nx, ny, doubleNote) {
    layer(dest, () => {
      fillEllipse(nx, ny, 3.6, 2.6, W);
      strokeLine(nx + 3, ny, nx + 3, ny - 11, W, 1.0);
      if (doubleNote) {
        fillEllipse(nx + 9, ny - 2, 3.4, 2.5, W);
        strokeLine(nx + 12, ny - 2, nx + 12, ny - 13, W, 1.0);
        strokeLine(nx + 3, ny - 11, nx + 12, ny - 13, W, 1.2);
      } else {
        strokeLine(nx + 3, ny - 11, nx + 8, ny - 7, W, 1.0);
      }
    }, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const sway = Math.sin(phase) * 4.5;

    out.set(fluteStatic);
    target = out;

    // Swaying knotted red cord tassel dangling gracefully on the right side!
    layer(out, () => {
      strokeLine(122, 83, 125 + sway * 0.6, 98, (x, y) => dither(x, y) < 0.78 ? K : W, 2.2);
      fillPoly([
        [122 + sway * 0.6, 98], [128 + sway * 0.6, 98],
        [131 + sway, 108], [119 + sway, 108]
      ], (x, y) => dither(x, y) < (((x + y) & 1) ? 0.88 : 0.42) ? K : W);
    }, 2);

    // Floating black-rimmed musical notes rising softly out of the bamboo pipe mouths!
    const notes = [
      [44, 0.0, false],
      [79, 0.34, true],
      [108, 0.68, false]
    ];
    for (let k = 0; k < notes.length; k++) {
      const [x0, off, isDouble] = notes[k];
      const p = (t / 48 + off) % 1;
      if (p < 0.88) {
        const nx = x0 + Math.sin(p * Math.PI * 2.5 + k) * 5;
        const ny = 44 - p * 18;
        if (ny > 24 && nx > 16 && nx < S - 20) {
          drawNote(out, nx, ny, isDouble);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pan_flute_pipe_mono;
},
function(){
const spun_raw_silk_skein_mono = (() => {
  // 艶やかに束ねた白い生糸の綛　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseSilk = new Uint32Array(S * S);
  const silkMeta = new Float32Array(S * S); // stores strand position for smooth flowing luster wave
  const silkMask = new Uint8Array(S * S);
  const scratch = new Uint32Array(S * S);
  let target = baseSilk;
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

  // Diagonal axis from bottom-left to top-right matching preview!
  const cx = 78, cy = 78;
  const ang = -Math.PI / 4; // axis along +x,-y
  const ca = Math.cos(ang), sa = Math.sin(ang);

  function drawSilkLobe(dest, alongOff, acrossOff, len, wid, twistFreq, baseShade) {
    const lx0 = cx + ca * alongOff - sa * acrossOff;
    const ly0 = cy + sa * alongOff + ca * acrossOff;
    layer(dest, () => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const p = (i / 24) * Math.PI * 2;
        const u = Math.cos(p) * len;
        const v = Math.sin(p) * wid * (0.72 + 0.28 * Math.sin(u * 0.04));
        pts.push([lx0 + u * ca - v * sa, ly0 + u * sa + v * ca]);
      }
      fillPoly(pts, (x, y) => {
        const dx = x - lx0, dy = y - ly0;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const nv = v / wid;
        // Flowing silk strand grooves etched gracefully along the twist curve!
        const fiber = Math.sin(nv * 10 + Math.sin(u * twistFreq) * 2.4);
        let ink = baseShade + Math.max(0, nv) * 0.34;
        if (nv < -0.15 && nv > -0.65) ink -= 0.14; // bright snowy silk crest
        if (fiber > 0.84) ink += 0.26; // crisp delicate single-strand ink crease
        if (Math.abs(nv) > 0.78) ink += 0.18;
        // Store coordinate for silky traveling shimmer wave
        const idx = y * S + x;
        silkMask[idx] = 1;
        silkMeta[idx] = (x - y) * 0.5;
        return dither(x, y) < clamp(ink, 0.0, 0.76) ? K : W;
      });
    }, 2);
  }

  // Soft cast shadow ellipse lying diagonally beneath the silk skein
  layer(baseSilk, () => {
    fillEllipse(84, 134, 41, 4.5, (x, y) => {
      const r = Math.hypot((x - 84) / 41, (y - 134) / 4.5);
      return dither(x, y) < (1 - r) * 0.42 ? K : 0;
    });
  }, 0);

  // Back twisted hank loops peeking behind center fold!
  drawSilkLobe(baseSilk, -34, 10, 29, 17, 0.08, 0.22);
  drawSilkLobe(baseSilk, 34, -10, 29, 17, 0.08, 0.22);

  // Plump braided figure-eight front pure-white raw silk lobes!
  drawSilkLobe(baseSilk, -30, -4, 36, 20.5, 0.065, 0.09);
  drawSilkLobe(baseSilk, 30, 4, 36, 20.5, 0.065, 0.07);

  // Sweeping central crossover twist strand
  drawSilkLobe(baseSilk, 0, -2, 29, 17, 0.09, 0.05);

  // Rounded curled tip ears at far bottom-left & top-right ends of hank
  drawSilkLobe(baseSilk, -54, 4, 16, 12.5, 0.12, 0.15);
  drawSilkLobe(baseSilk, 54, -4, 16, 12.5, 0.12, 0.13);

  // Narrow crisp red tie ribbon cinching center waist of the silk skein!
  const tiePts = [
    [cx - 12, cy - 17], [cx - 4, cy - 23],
    [cx + 21, cy + 12], [cx + 12, cy + 19]
  ];
  // Compute mask cutout where tie ribbon covers silk so shimmer doesn't paint over ribbon
  layer(baseSilk, () => {
    fillPoly(tiePts, (x, y) => {
      const idx = y * S + x;
      silkMask[idx] = 0;
      const diag = ((x + y * 0.8) % 5);
      if (diag < 1.0 && x < cx + 6) return W;
      return dither(x, y) < 0.78 ? K : W;
    });
  }, 2);

  function drawSparkle(dest, sx, sy, r) {
    if (r < 2) return;
    layer(dest, () => {
      for (let i = -r; i <= r; i++) {
        dot(sx + i, sy, W);
        dot(sx, sy + i, W);
      }
      if (r >= 4) {
        dot(sx - 1, sy - 1, W);
        dot(sx + 1, sy - 1, W);
        dot(sx - 1, sy + 1, W);
        dot(sx + 1, sy + 1, W);
      }
    }, 1);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const wavePos = -75 + (t / 48) * 150;

    out.set(baseSilk);
    target = out;

    // Silky luminous sheen wave gliding smoothly bottom-left to top-right along fibers!
    for (let i = 0; i < silkMask.length; i++) {
      if (!silkMask[i]) continue;
      const dist = Math.abs(silkMeta[i] - wavePos);
      if (dist < 11) {
        const y = Math.floor(i / S);
        const x = i - y * S;
        // Bright gleaming center crest flanked by whisper-thin contrast edge!
        if (dist < 6.0) {
          out[i] = W;
        } else if (dist > 8.2 && dither(x, y) < 0.42) {
          out[i] = K;
        }
      }
    }

    // Crisp subtle sheen sparkles dancing off the curved silk folds
    drawSparkle(out, 46, 102, Math.round(pulse(t, 4, 11, 16, 24) * 6));
    drawSparkle(out, 108, 46, Math.round(pulse(t, 24, 31, 36, 44) * 6));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spun_raw_silk_skein_mono;
},
function(){
const woven_bamboo_colander_mono = (() => {
  // 竹ざる（1-bit 木版網点）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S); // 0=none, 1=ink, 2=paper
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const tone = (t, x, y) => (t >= 0.96 ? 2 : t <= 0.04 ? 1 : (bay(x, y) < t ? 2 : 1));
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let d = -w; d <= w && !hit; d++) for (let e = -w; e <= w; e++) {
        if (d * d + e * e <= w * w + 0.5 && g[(y + e) * S + (x + d)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  function weave(x, y, u, v, inner) {
    const ax = x + y, ay = x - y;
    const cellX = Math.floor(ax / 10), cellY = Math.floor(ay / 10);
    const over = ((cellX + cellY) & 1) === 0;
    const localA = ((ax % 10) + 10) % 10;
    const localB = ((ay % 10) + 10) % 10;
    const seam = over ? (localA === 0 || localA === 9) : (localB === 0 || localB === 9);
    const rib = over ? (localA === 2 || localA === 3) : (localB === 2 || localB === 3);
    if (seam) return 1;
    let light = inner ? (0.64 - 0.24 * u - 0.34 * v + (u * u + v * v) * 0.14) : (0.52 - 0.36 * u - 0.12 * v);
    if (over) light += 0.16; else light -= 0.18;
    if (rib) light += 0.2;
    if (inner && v < -0.58) light -= 0.26;
    if (!inner && v > 0.65) light -= 0.22;
    return tone(light, x, y);
  }
  function glint(cx, cy, r) {
    for (let k = -r - 2; k <= r + 2; k++) { dot(cx + k, cy, 1); dot(cx, cy + k, 1); }
    for (let k = -r - 1; k <= r + 1; k++) { dot(cx + k, cy - 1, 1); dot(cx + k, cy + 1, 1); dot(cx - 1, cy + k, 1); dot(cx + 1, cy + k, 1); }
    for (let k = -r; k <= r; k++) { dot(cx + k, cy, 2); dot(cx, cy + k, 2); }
    if (r >= 4) { dot(cx - 1, cy - 1, 2); dot(cx + 1, cy - 1, 2); dot(cx - 1, cy + 1, 2); dot(cx + 1, cy + 1, 2); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const cx = 78 + Math.round(Math.sin(a) * 2.5);
    const cy = 74 + Math.round(Math.sin(a * 2) * 2.0);
    const rx = 54, ry = 36;

    // Outer engraved bamboo colander underside bowl
    for (let y = cy + 4; y <= cy + 52; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / rx;
        const maxY = cy + 4 + Math.sqrt(Math.max(0, 1 - u * u)) * 45;
        if (y <= maxY) {
          const v = (y - (cy + 4)) / 45;
          dot(x, y, y > maxY - 3 ? 1 : weave(x, y, u, v, false));
        }
      }
    }
    // Inner concave ajigo twill woven bamboo basket floor
    for (let y = cy - ry; y <= cy + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 0.92) {
          dot(x, y, d > 0.85 ? 1 : weave(x, y, u, v, true));
        }
      }
    }
    // Thick double-wrapped circular bamboo hoop rim with cane lashing knots
    for (let th = 0; th < 360; th += 0.6) {
      const rad = th * Math.PI / 180;
      const bx = cx + Math.cos(rad) * (rx + 1);
      const by = cy + Math.sin(rad) * (ry + 1);
      const upper = Math.sin(rad) < 0;
      for (let j = -5; j <= 5; j++) for (let i = -4; i <= 4; i++) {
        if (i * i + j * j <= 20) {
          const lit = upper ? (j < 1 ? 0.95 : 0.45) : (j < -1 ? 0.95 : j < 2 ? 0.52 : 0.15);
          dot(bx + i, by + j, tone(lit - Math.cos(rad) * 0.15, Math.round(bx + i), Math.round(by + j)));
        }
      }
    }
    // Lashing cane wraps evenly spaced around rim
    for (let k = 0; k < 12; k++) {
      const rad = k * Math.PI / 6 + 0.12;
      const bx = cx + Math.cos(rad) * (rx + 1);
      const by = cy + Math.sin(rad) * (ry + 1);
      for (let j = -5; j <= 5; j++) {
        dot(bx - 1, by + j, 1); dot(bx, by + j, 1); dot(bx + 2, by + j, 2);
      }
    }
    // Sweeping pure-white glossy shine band across woven interior
    const sh = (f * 3.8) - 70;
    for (let y = cy - ry + 6; y <= cy + ry - 6; y++) {
      for (let x = cx - rx + 8; x <= cx + rx - 8; x++) {
        const u = (x - cx) / (rx - 6), v = (y - cy) / (ry - 5);
        if (u * u + v * v > 0.88) continue;
        const d = (x - cx) + (y - cy) * 0.75 - sh;
        if (Math.abs(d) < 6 && bay(x, y) < 0.85) dot(x, y, Math.abs(d) < 3 ? 2 : 1);
      }
    }
    outline(3);
    // Crisp engraved diamond glint atop bamboo rim
    const gp = (f + 10) % 48;
    if (gp < 10) glint(cx - 32, cy - 26, [0, 2, 4, 6, 7, 6, 4, 2, 1, 0][gp]);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return woven_bamboo_colander_mono;
},
function(){
const arcane_rune_ring_glow_mono = (() => {
  // 蒼い魔法陣リング（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let j = -w; j <= w; j++) for (let k = -w; k <= w; k++) if (j * j + k * k <= w * w) dot(x + k, y + j, c);
    }
  }
  function ring(cx, cy, r, w, fill) {
    for (let y = Math.floor(cy - r - w); y <= Math.ceil(cy + r + w); y++) {
      for (let x = Math.floor(cx - r - w); x <= Math.ceil(cx + r + w); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (Math.abs(d - r) <= w) {
          dot(x, y, Math.abs(d - r) > w - 2 ? 1 : (fill === 2 ? 2 : bay(x, y) < 0.72 ? 2 : 1));
        }
      }
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r - 2; k <= r + 2; k++) { dot(cx + k, cy, 1); dot(cx, cy + k, 1); }
    for (let k = -r - 1; k <= r + 1; k++) { dot(cx + k, cy - 1, 1); dot(cx + k, cy + 1, 1); dot(cx - 1, cy + k, 1); dot(cx + 1, cy + k, 1); }
    for (let k = -r; k <= r; k++) { dot(cx + k, cy, 2); dot(cx, cy + k, 2); }
  }
  const motes = [[38, 0, 1], [54, 14, 0], [78, 28, 1], [104, 8, 0], [118, 22, 1], [62, 36, 0], [96, 40, 0]];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const cx = 78, cy = 80 + Math.round(Math.sin(a) * 4);
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);

    // Outer engraved concentric double rings with crisp ink edges
    ring(cx, cy, 56, 6, 1);
    ring(cx, cy, 44, 4, 2);
    ring(cx, cy, 24, 3, 2);

    // Rotating arcane rune ticks & glyphs along ring band
    for (let i = 0; i < 16; i++) {
      const th = a + i * Math.PI / 8;
      line(cx + Math.cos(th) * 46, cy + Math.sin(th) * 46, cx + Math.cos(th) * 53, cy + Math.sin(th) * 53, i % 2 ? 1 : 2, 1.5);
    }

    // Two counter-rotating inscribed hexagram triangles in crisp black-edged white!
    for (const off of [-a, -a + Math.PI / 3]) {
      const pts = [0, 1, 2].map(k => [cx + Math.cos(off + k * Math.PI * 2 / 3) * 41, cy + Math.sin(off + k * Math.PI * 2 / 3) * 41]);
      for (let k = 0; k < 3; k++) line(pts[k][0], pts[k][1], pts[(k + 1) % 3][0], pts[(k + 1) % 3][1], 1, 3.2);
      for (let k = 0; k < 3; k++) line(pts[k][0], pts[k][1], pts[(k + 1) % 3][0], pts[(k + 1) % 3][1], 2, 1.4);
    }
    // Engraved rune diamond nodes around outer ring
    for (let k = 0; k < 4; k++) {
      const th = a * 2 + k * Math.PI / 2;
      const nx = Math.round(cx + Math.cos(th) * 56), ny = Math.round(cy + Math.sin(th) * 56);
      for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= 7) dot(nx + dx, ny + dy, d > 5 ? 1 : 2);
      }
    }
    // Central pulsing arcane crystal diamond
    const cr = Math.round(11 + pulse * 3);
    for (let dy = -cr - 2; dy <= cr + 2; dy++) for (let dx = -cr - 2; dx <= cr + 2; dx++) {
      const d = Math.abs(dx) + Math.abs(dy);
      if (d <= cr + 2) dot(cx + dx, cy + dy, d > cr ? 1 : d < cr * 0.55 ? 2 : (bay(cx + dx, cy + dy) < 0.4 ? 2 : 1));
    }
    // Rising crisp star motes
    for (const [mx, ph, big] of motes) {
      const u = ((f + ph) % 48) / 48;
      const y = 126 - u * 102;
      const x = mx + Math.sin(u * Math.PI * 4 + ph) * 6;
      if (y > 14 && y < 138) {
        if (big) star(Math.round(x), Math.round(y), u > 0.25 && u < 0.75 ? 4 : 2);
        else { dot(x, y, 1); dot(x + 1, y, 2); dot(x, y + 1, 2); }
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return arcane_rune_ring_glow_mono;
},
function(){
const silver_key_inventory_mono = (() => {
  // 銀の鍵インベントリ枠（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  function rrect(x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
      const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (dx * dx + dy * dy <= r * r + 0.5) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r - 2; k <= r + 2; k++) { dot(cx + k, cy, 1); dot(cx, cy + k, 1); }
    for (let k = -r; k <= r; k++) { dot(cx + k, cy, 2); dot(cx, cy + k, 2); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const sweep = f * 5.8 - 40;
    // Heavy black woodcut inventory frame + double white bevel border
    rrect(18, 18, 120, 120, 14, 1);
    rrect(22, 22, 112, 112, 11, (x, y) => {
      const diag = Math.abs((x + y - 36) - sweep);
      if (diag < 9) return 2;
      return (x < 28 || y < 28) ? 2 : (x > 127 || y > 127) ? 1 : (bay(x, y) < 0.55 ? 2 : 1);
    });
    rrect(30, 30, 96, 96, 7, 1);
    // Rich dark cross-hatched velvet recess plate with sweeping bright glint beam
    rrect(33, 33, 90, 90, 5, (x, y) => {
      const diag = Math.abs((x + y - 36) - sweep);
      if (diag < 7) return 2;
      if (diag < 13) return bay(x, y) < 0.65 ? 2 : 1;
      const hatch = (((x - y) % 6 + 6) % 6 === 0);
      return hatch && Math.hypot(x - 78, y - 78) < 36 ? 2 : 1;
    });
    // Corner engraved bolts
    for (const [bx, by] of [[26, 26], [129, 26], [26, 129], [129, 129]]) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 9) dot(bx + dx, by + dy, dx * dx + dy * dy > 4 ? 1 : 2);
    }

    // Ornate engraved silver key centered diagonally on dark velvet recess!
    const keyBuf = new Uint8Array(S * S);
    const prev = g; g = keyBuf;
    const ca = 0.707, sa = -0.707;
    const putR = (u, v, c) => dot(78 + u * ca - v * sa, 78 + u * sa + v * ca, c);
    // Bow ring with engraved inner gem facet
    for (let v = -24; v <= 24; v += 0.8) for (let u = -48; u <= -8; u += 0.8) {
      const d = Math.hypot((u + 28) / 18, v / 20);
      if (d <= 1.0 && d >= 0.48) {
        const l = 0.65 - 0.35 * ((u + 28) / 18) - 0.45 * (v / 20);
        putR(u, v, bay(Math.round(78 + u), Math.round(78 + v)) < l ? 2 : 1);
      }
    }
    // Finials on bow
    for (const [bu, bv, r] of [[-47, 0, 5.5], [-28, -21, 4.5], [-28, 21, 4.5]]) {
      for (let dv = -r; dv <= r; dv += 0.8) for (let du = -r; du <= r; du += 0.8) {
        if (du * du + dv * dv <= r * r) putR(bu + du, bv + dv, dv < 0 ? 2 : 1);
      }
    }
    // Faceted center jewel diamond inside bow
    for (let v = -7; v <= 7; v += 0.8) for (let u = -35; u <= -21; u += 0.8) {
      if (Math.abs(u + 28) + Math.abs(v) <= 7.5) putR(u, v, v < 0 ? 2 : 1);
    }
    // Grooved collar, shaft & intricate teeth
    for (let v = -10; v <= 10; v += 0.8) for (let u = -10; u <= -4; u += 0.8) putR(u, v, v < 0 ? 2 : 1);
    for (let v = -5; v <= 5; v += 0.8) for (let u = -4; u <= 45; u += 0.8) putR(u, v, v < -1.2 ? 2 : Math.abs(v) < 1 ? 1 : (v < 3 ? 2 : 1));
    for (let v = 5; v <= 21; v += 0.8) for (let u = 22; u <= 29; u += 0.8) putR(u, v, u < 26 ? 2 : 1);
    for (let v = 14; v <= 21; v += 0.8) for (let u = 29; u <= 35; u += 0.8) putR(u, v, 2);
    for (let v = 5; v <= 23; v += 0.8) for (let u = 35; u <= 43; u += 0.8) putR(u, v, u < 39 ? 2 : 1);

    // Composite key with heavy black engraved silhouette halo
    g = prev;
    for (let y = 30; y < 126; y++) for (let x = 30; x < 126; x++) {
      const i = y * S + x;
      if (!keyBuf[i]) {
        let hit = false;
        for (let dy = -3; dy <= 3 && !hit; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9 && keyBuf[(y + dy) * S + (x + dx)]) { hit = true; break; }
        }
        if (hit) g[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) if (keyBuf[i]) g[i] = keyBuf[i];
    // Twinkling frame acquisition sparkles
    const sp1 = (f + 4) % 48;
    if (sp1 < 10) star(112, 46, [0, 2, 4, 6, 8, 6, 4, 2, 1, 0][sp1]);
    const sp2 = (f + 28) % 48;
    if (sp2 < 10) star(44, 112, [0, 2, 4, 6, 6, 4, 2, 1, 0, 0][sp2]);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return silver_key_inventory_mono;
},
function(){
const yellow_harbor_tugboat_mono = (() => {
  // 黄色いタグボート（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, fn) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, typeof fn === "function" ? fn(i, j) : fn);
  };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(buf, w) {
    const add = [];
    for (let y = w; y < S - w; y++) for (let x = w; x < S - w; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      if (buf[i - w] || buf[i + w] || buf[i - w * S] || buf[i + w * S] ||
          buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S] ||
          buf[i - 1 - S] || buf[i + 1 - S] || buf[i - 1 + S] || buf[i + 1 + S]) {
        add.push(i);
      }
    }
    for (const i of add) buf[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(a * 2) * 3.5);
    const shift = Math.round(Math.cos(a * 2) * 2);

    // Puffy woodcut white steam clouds rising from smokestack!
    const smoke = new Uint8Array(S * S);
    const prev = g; g = smoke;
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const sx = 54 - t * 30 + Math.sin(t * Math.PI * 3 + i) * 3;
      const sy = 44 - t * 24 + bob * (1 - t);
      const r = 6 + Math.sin(t * Math.PI) * 8;
      if (sy > 16 && sx > 16) ell(sx, sy, r, r * 0.8, (x, y, u, v) => v > 0.45 && bay(x, y) > 0.45 ? 1 : 2);
    }
    outline(smoke, 2);

    // Boat engraving body
    const boat = new Uint8Array(S * S);
    g = boat;
    const bx = shift, by = bob;
    // Mast & beacon
    rect(82 + bx, 45 + by, 4, 16, 1);
    ell(84 + bx, 44 + by, 3, 3, 2);
    // Smokestack with striped collar
    rect(48 + bx, 46 + by, 21, 34, (x, y) => {
      if (y >= 56 + by && y < 64 + by) return 2;
      const u = (x - (48 + bx)) / 21;
      return bay(x, y) < (0.72 - u * 0.55) ? 2 : 1;
    });
    rect(46 + bx, 44 + by, 25, 5, 1);
    // Wheelhouse cabin (bright paper tone with crisp dark windows)
    rect(68 + bx, 60 + by, 36, 32, (x, y) => x > 95 + bx ? (bay(x, y) < 0.5 ? 2 : 1) : 2);
    rect(65 + bx, 56 + by, 42, 6, 1);
    rect(66 + bx, 57 + by, 40, 3, 2);
    for (const wx of [72, 83, 94]) {
      rect(wx + bx, 66 + by, 8, 12, 1);
      rect(wx + 1 + bx, 67 + by, 3, 5, 2);
    }
    // Lower deckhouse & porthole
    rect(34 + bx, 84 + by, 72, 14, (x, y) => y < 88 + by ? 2 : (bay(x, y) < 0.72 ? 2 : 1));
    ell(48 + bx, 91 + by, 4.5, 4.5, 1);
    ell(47 + bx, 90 + by, 2, 2, 2);
    // Heavy hatched lower hull curve
    for (let y = 94; y <= 118; y++) {
      const t = (y - 94) / 24;
      const xL = Math.floor(18 + t * 9 + bx);
      const xR = Math.ceil(135 - t * 9 + bx);
      for (let x = xL; x <= xR; x++) {
        const hatch = y > 106 ? (((x + y) % 4 === 0) ? 2 : 1) : (bay(x, y) < 0.42 ? 2 : 1);
        dot(x, y + by, y < 98 ? 2 : hatch);
      }
    }
    // Rubber bumper tires hanging along hull side
    for (const tx of [40, 64, 88, 112]) {
      ell(tx + bx, 104 + by, 6.2, 6.2, 1);
      ell(tx + bx, 104 + by, 2.5, 2.5, 2);
    }
    outline(boat, 3);

    // Sculpted rolling woodcut harbor waves at bottom!
    const wave = new Uint8Array(S * S);
    g = wave;
    for (let x = 14; x <= 141; x++) {
      const wy = Math.round(115 + Math.sin(x * 0.12 + a * 2) * 4 + Math.sin(x * 0.23 - a * 4) * 1.5);
      const bot = Math.round(131 + Math.sin(x * 0.09) * 2.5);
      for (let y = wy; y <= bot; y++) {
        const line = ((y - wy) % 5 === 0);
        dot(x, y, y < wy + 3 ? 2 : line ? 2 : (bay(x, y) < 0.2 ? 2 : 1));
      }
    }
    outline(wave, 3);

    g = prev;
    for (let i = 0; i < S * S; i++) g[i] = wave[i] || boat[i] || smoke[i];
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return yellow_harbor_tugboat_mono;
},
function(){
const stone_dovecote_tower_mono = (() => {
  // 石造りの鳩舎塔（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, c); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(buf, w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && buf[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) buf[i] = 1;
  }
  const base = new Uint8Array(S * S);
  g = base;
  // Grassy base mound with stippled woodcut tufts
  ell(78, 130, 44, 10, (x, y, u, v) => v > 0.35 ? 1 : (bay(x, y) < 0.65 ? 2 : 1));
  // Tapered cylindrical cobblestone tower with engraved mortar seams
  for (let y = 60; y <= 130; y++) {
    const t = (y - 60) / 70;
    const hw = 31 + t * 5;
    for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
      const u = (x - 78) / hw;
      const row = Math.floor((y - 60) / 9);
      const mortar = ((y - 60) % 9 === 0) || (((x + (row & 1) * 7) % 14 + 14) % 14 === 0);
      if (mortar) { dot(x, y, 1); continue; }
      const light = 0.72 - 0.54 * u - (y < 68 ? 0.32 : 0);
      dot(x, y, bay(x, y) < light ? 2 : 1);
    }
  }
  // Stone cornice bands
  for (const by of [69, 101]) rect(43, by, 70, 4, 1), rect(44, by + 1, 68, 2, 2);
  // Arched wooden doorway at bottom
  for (let y = 108; y <= 130; y++) for (let x = 68; x <= 88; x++) {
    if (y < 118 && Math.hypot(x - 78, y - 118) > 10.5) continue;
    const plank = (x % 5 === 0) || x === 68 || x === 88 || y === 108;
    dot(x, y, plank ? 1 : (x < 78 ? 2 : (bay(x, y) < 0.5 ? 2 : 1)));
  }
  // Tiered nesting holes with timber ledges
  for (const [hx, hy] of [[57, 84], [97, 84], [60, 95], [95, 95], [78, 95]]) {
    rect(hx - 4, hy - 5, 8, 9, 1);
    rect(hx - 6, hy + 4, 12, 3, 2);
    rect(hx - 6, hy + 6, 12, 1, 1);
  }
  // Main arch for peeking white dove
  rect(70, 74, 16, 14, 1);
  rect(66, 88, 24, 4, 2);
  rect(66, 91, 24, 1, 1);
  // Scalloped woodcut conical shingle roof
  for (let y = 21; y <= 67; y++) {
    const t = (y - 21) / 46;
    const hw = 3 + t * 43;
    for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
      const u = (x - 78) / hw;
      const row = Math.floor((y - 21) / 7);
      const tile = (y - 21) % 7 === 0 || ((x + row * 5) % 9 === 0 && (y - 21) % 7 > 3);
      if (tile) { dot(x, y, 1); continue; }
      const light = 0.72 - 0.65 * u;
      dot(x, y, bay(x, y) < light ? 2 : 1);
    }
  }
  // Stone finial spire
  rect(75, 14, 6, 8, 2); rect(79, 14, 2, 8, 1);
  outline(base, 3);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const frameBuf = base.slice();
    const dove = new Uint8Array(S * S);
    g = dove;
    const a = f * Math.PI * 2 / N;
    const wy = Math.round(Math.sin(a * 8) * 6);
    const dy = Math.round(Math.max(0, Math.sin(a)) * 4);
    // White dove peeking & flapping wings
    ell(65, 81 - dy + wy, 9, 4, 2);
    ell(91, 81 - dy - wy * 0.6, 9, 4, 2);
    ell(78, 84 - dy, 8, 6.5, 2);
    ell(78, 77 - dy, 5.5, 5, 2);
    dot(81, 77 - dy, 1); dot(82, 77 - dy, 1);
    rect(83, 78 - dy, 3, 2, 1);
    outline(dove, 2);
    // Second small dove flying near roof peak
    const fx = Math.round(112 + Math.cos(a) * 14);
    const fy = Math.round(36 + Math.sin(a * 2) * 8);
    const fw = Math.sin(a * 6) > 0 ? -4 : 4;
    const bird = new Uint8Array(S * S); g = bird;
    ell(fx, fy, 4, 3, 2);
    for (let k = 1; k <= 6; k++) { dot(fx - k, fy + fw * k / 6, 2); dot(fx + k, fy + fw * k / 6, 2); }
    outline(bird, 2);
    for (let i = 0; i < S * S; i++) {
      const v = bird[i] || dove[i] || frameBuf[i];
      out[i] = v === 2 ? PAP : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stone_dovecote_tower_mono;
}
]);
