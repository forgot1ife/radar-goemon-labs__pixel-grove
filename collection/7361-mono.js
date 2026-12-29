window.pixelBatch("7361-mono",[
function(){
const rowing_coxswain_mega_mono = (() => {
  // ボートの掛け声用小型拡声器　12fps・24コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }
  function disk(buf, cx, cy, r, v) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) setPx(buf, x, y, v);
      }
    }
  }

  function drawMegaphone(buf, kickX, kickY) {
    // Axis pointing diagonally up-right from mouthpiece (32, 77) to horn mouth (86, 51)
    const ax = 28 + kickX, ay = 78 + kickY;
    const bx = 88 + kickX, by = 50 + kickY;
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux; // perpendicular pointing up-left

    // Hanging braided white wrist strap cord dangling straight down from mouthpiece grip
    const strapCx = 31 + kickX * 0.4;
    const strapTopY = 82 + kickY * 0.4;
    const strapBotY = 126 + kickY * 0.15;
    const segs = 54;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const sx = strapCx + Math.sin(a) * 10.5;
      const sy = (strapTopY + strapBotY) * 0.5 + Math.cos(a) * 23.0;
      disk(buf, sx, sy, 4.1, 2);
    }
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const sx = strapCx + Math.sin(a) * 10.5;
      const sy = (strapTopY + strapBotY) * 0.5 + Math.cos(a) * 23.0;
      const knot = i % 6 === 0;
      disk(buf, sx, sy, 2.0, knot ? 2 : 1);
    }

    // Small underside finger grip tab under mouthpiece
    for (let y = 76 + kickY; y <= 92 + kickY; y++) {
      for (let x = 28 + kickX; x <= 42 + kickX; x++) {
        const edge = x <= 29 + kickX || x >= 41 + kickX || y >= 91 + kickY;
        if (Math.abs((x - (35 + kickX)) * 0.9) <= 7.5 - (y - (76 + kickY)) * 0.15) {
          setPx(buf, x, y, edge ? 2 : (x < 35 + kickX ? 1 : (bayer[y & 3][x & 3] < 8 ? 2 : 1)));
        }
      }
    }

    // Conical striped megaphone body
    for (let y = 14; y <= 102; y++) {
      for (let x = 14; x <= 118; x++) {
        const rx = x - ax, ry = y - ay;
        const proj = rx * ux + ry * uy; // 0 at mouthpiece, len at horn bell
        const perp = rx * nx + ry * ny; // -below, +above axis
        if (proj < -2 || proj > len + 1) continue;
        const s = Math.max(0, Math.min(1, proj / len));
        // Flared cone half-width
        const hw = 7.5 + Math.pow(s, 1.32) * 27.5;
        if (Math.abs(perp) > hw + 2.6) continue;

        // Thick outer ink rim along top, bottom, and rear mouthpiece edge
        if (Math.abs(perp) > hw - 0.1 || proj < 1.0) {
          setPx(buf, x, y, 2);
          continue;
        }

        // Bold alternating red/white racing stripes wrapped across cone (red=mid-dark halftone, white=paper!)
        const stripeIdx = Math.floor(s * 5.0);
        const isLightStripe = stripeIdx === 1 || stripeIdx === 3;
        // Cylindrical curved shading (bright top edge, dark bottom edge)
        const cyl = -perp / hw; // -1 at top (+perp), +1 at bottom (-perp)
        let dens = isLightStripe ? 1.5 + cyl * 2.5 : 8.2 + cyl * 3.8;
        if (cyl < -0.45 && cyl > -0.78) dens = 0.0; // crisp specular gloss line running down horn!
        if (cyl > 0.58) dens += 3.5; // deep lower shadow curve
        // Crisp dark border line between stripes
        const localS = (s * 5.0) - stripeIdx;
        if (localS < 0.07 || localS > 0.93) dens = 14.5;

        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // Thick black mouthpiece cuff cap at rear-left
    for (let i = -8; i <= 8; i++) {
      disk(buf, ax + nx * i, ay + ny * i, 3.0, 2);
    }

    // Flared wide elliptical horn bell opening at front-right (deep hollow dark interior!)
    const mRx = 14.0, mRy = 35.0;
    for (let y = Math.floor(by - 40); y <= Math.ceil(by + 40); y++) {
      for (let x = Math.floor(bx - 22); x <= Math.ceil(bx + 22); x++) {
        const rx = x - bx, ry = y - by;
        const u = rx * ux + ry * uy; // thickness direction
        const v = rx * nx + ry * ny; // wide mouth axis
        const dOuter = Math.hypot(u / (mRx + 3.0), v / (mRy + 3.0));
        const dInner = Math.hypot(u / (mRx - 1.5), v / (mRy - 3.5));
        if (dOuter <= 1.0 && dInner >= 1.0) {
          // Crisp rounded outer lip ring (white highlight top, dark rim border)
          if (dOuter > 0.85 || dInner < 1.1) setPx(buf, x, y, 2);
          else setPx(buf, x, y, (v > 0 && u < 3) ? 1 : (bayer[y & 3][x & 3] < 7 ? 2 : 1));
        } else if (dInner < 1.0) {
          // Concave deep dark megaphone interior with inner voice cone dot!
          const dCenter = Math.hypot((u + 4) / 4.2, v / 7.5);
          if (dCenter < 1.0) {
            setPx(buf, x, y, dCenter < 0.55 ? 1 : 2);
          } else {
            const hatch = ((x - y + 200) % 4 === 0);
            setPx(buf, x, y, (u < 2 || hatch) ? 2 : (bayer[y & 3][x & 3] < 12.5 ? 2 : 1));
          }
        }
      }
    }
  }

  function drawSoundWave(buf, cx, cy, r, spread, thickness, bright) {
    // Bold curved rhythmic wave arc marching up-right toward upper-right corner
    const baseAng = -0.44;
    const steps = Math.ceil(r * spread * 2.5);
    for (let i = 0; i <= steps; i++) {
      const a = baseAng - spread * 0.5 + (i / steps) * spread;
      const wx = cx + Math.cos(a) * r;
      const wy = cy + Math.sin(a) * r;
      disk(buf, wx, wy, thickness + 1.8, 2);
    }
    for (let i = 0; i <= steps; i++) {
      const a = baseAng - spread * 0.5 + (i / steps) * spread;
      const wx = cx + Math.cos(a) * r;
      const wy = cy + Math.sin(a) * r;
      if (bright) disk(buf, wx, wy, thickness - 0.1, 1);
      else {
        // Textured mid-dark blue sound wave ribbon with crisp center white core tick
        const xi = Math.round(wx), yi = Math.round(wy);
        disk(buf, xi, yi, thickness - 0.1, bayer[yi & 3][xi & 3] < 9.5 ? 2 : 1);
      }
    }
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 24 + 24) % 24;
    work.fill(0);

    // Subtle shout recoil kick twice every 24 frames!
    const beat = (t % 12) / 12;
    const kick = Math.exp(-Math.pow((beat - 0.12) / 0.14, 2));
    drawMegaphone(work, -kick * 2.2, kick * 1.1);

    // 3 bold rhythmic curved sound wave arcs pulsing outward from horn mouth!
    const waveOriginX = 87, waveOriginY = 49;
    for (let k = 0; k < 3; k++) {
      const p = ((t / 12) + k * 0.333) % 1;
      const r = 16 + p * 34;
      const spread = 0.85 + p * 0.25;
      const thick = 2.6 - p * 0.9;
      if (r <= 49) {
        drawSoundWave(work, waveOriginX, waveOriginY, r, spread, Math.max(1.2, thick), k % 2 === 0);
      }
    }

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rowing_coxswain_mega_mono;
},
function(){
const golden_gorse_thorny_twig_mono = (() => {
  // 黄金の小花が密集するハリエニシダ　12fps・48コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }
  function disk(buf, cx, cy, r, v) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) setPx(buf, x, y, v);
      }
    }
  }

  // Anchor pivot near bottom-left stem base (26, 131)
  const pivotX = 26, pivotY = 131;

  function xform(x, y, sway) {
    const dist = Math.hypot(x - pivotX, y - pivotY) / 130;
    const ang = sway * dist;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rx = x - pivotX, ry = y - pivotY;
    return [pivotX + rx * ca - ry * sa, pivotY + rx * sa + ry * ca];
  }

  function drawBranch(buf, pts, r0, r1, sway) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [ax, ay] = xform(pts[s][0], pts[s][1], sway);
      const [bx, by] = xform(pts[s + 1][0], pts[s + 1][1], sway);
      const steps = Math.max(8, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.6));
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const r = r0 + (r1 - r0) * ((s + f) / (pts.length - 1));
        const px = ax + (bx - ax) * f;
        const py = ay + (by - ay) * f;
        disk(buf, px, py, r + 1.8, 2);
        // Subtle wood-bark highlight sliver along upper-left edge
        if (r >= 2.2) setPx(buf, px - 1, py - 1, bayer[Math.round(py) & 3][Math.round(px) & 3] < 8 ? 2 : 1);
      }
    }
  }

  function drawThorn(buf, bx, by, tx, ty, sway) {
    const [ax, ay] = xform(bx, by, sway);
    const [cx, cy] = xform(tx, ty, sway);
    const dx = cx - ax, dy = cy - ay;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len * 1.8);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const hw = (1 - f) * 2.5 + 0.5;
      const px = ax + dx * f, py = ay + dy * f;
      for (let w = -hw; w <= hw; w += 0.8) {
        setPx(buf, px + nx * w, py + ny * w, 2);
      }
    }
  }

  function drawBlossom(buf, bx, by, sizeR, ang, sway, seed) {
    const [cx, cy] = xform(bx, by, sway);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Luminous plump butterfly-shaped golden gorse flower (bright white + delicate stipple cup + crisp ink outline!)
    const lobes = [
      [-sizeR * 0.42, -sizeR * 0.25, sizeR * 0.72],
      [sizeR * 0.42, -sizeR * 0.25, sizeR * 0.68],
      [0, sizeR * 0.28, sizeR * 0.65]
    ];
    for (const [ox, oy, lr] of lobes) {
      disk(buf, cx + ox * ca - oy * sa, cy + ox * sa + oy * ca, lr + 2.0, 2);
    }
    for (const [ox, oy, lr] of lobes) {
      const lx = cx + ox * ca - oy * sa;
      const ly = cy + ox * sa + oy * ca;
      const r2 = lr * lr;
      for (let j = Math.floor(ly - lr); j <= Math.ceil(ly + lr); j++) {
        for (let i = Math.floor(lx - lr); i <= Math.ceil(lx + lr); i++) {
          const d2 = (i - lx) * (i - lx) + (j - ly) * (j - ly);
          if (d2 <= r2) {
            const lowerCup = (j - cy) > sizeR * 0.15;
            const dens = lowerCup ? 4.8 : (hash2(i + seed, j) > 0.90 ? 3.5 : 0.4);
            setPx(buf, i, j, bayer[j & 3][i & 3] < dens ? 2 : 1);
          }
        }
      }
    }
    // Delicate inner butterfly petal crease & lower calyx stipple
    setPx(buf, cx, cy, 2);
    setPx(buf, cx + Math.round(ca * 2), cy + Math.round(sa * 2), 2);
    setPx(buf, cx - Math.round(ca * 1.6), cy + Math.round(sa * 1.6) + 1, 2);
    setPx(buf, cx, cy + 2, 2);
  }

  function drawSparkle(buf, cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, cx + i, cy - 1, 2); setPx(buf, cx + i, cy + 1, 2);
      setPx(buf, cx - 1, cy + i, 2); setPx(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      setPx(buf, cx + i, cy, 1); setPx(buf, cx, cy + i, 1);
    }
  }

  // Dense clusters of blossoms arranged harmoniously along the thorny branches
  const flowers = [
    // Upper-left fork cluster
    [35, 58, 7.2, 0.2, 1], [47, 46, 7.8, -0.3, 2], [58, 56, 7.0, 0.6, 3], [44, 68, 6.8, -0.6, 4],
    [54, 34, 6.6, 0.1, 5], [30, 48, 6.2, -0.4, 6],
    // Center spine main dense crown
    [68, 68, 7.6, 0.4, 7], [78, 54, 8.2, -0.2, 8], [89, 44, 7.6, 0.5, 9], [66, 84, 7.2, -0.5, 10],
    [79, 76, 7.4, 0.3, 11], [92, 62, 7.8, -0.1, 12],
    // Upper-right tip blooms
    [101, 32, 7.2, 0.2, 13], [115, 29, 7.0, -0.4, 14], [124, 41, 7.4, 0.6, 15], [108, 49, 7.6, -0.2, 16],
    [122, 56, 6.8, 0.1, 17],
    // Lower-right branchlet blooms
    [96, 88, 7.6, -0.3, 18], [109, 78, 7.8, 0.4, 19], [123, 76, 7.2, -0.5, 20], [114, 94, 7.0, 0.2, 21],
    [126, 92, 6.4, 0.7, 22], [86, 100, 6.8, -0.4, 23],
    // Lower stem side tufts
    [49, 106, 7.0, 0.3, 24], [61, 98, 7.2, -0.2, 25], [40, 88, 6.8, 0.5, 26], [56, 82, 6.5, -0.6, 27]
  ];

  const thorns = [
    [35, 120, 48, 124], [46, 110, 32, 104], [62, 95, 76, 104],
    [52, 78, 38, 75], [72, 63, 62, 48], [86, 48, 79, 34],
    [105, 38, 97, 24], [98, 74, 111, 64], [116, 84, 131, 82],
    [42, 64, 26, 68], [58, 44, 65, 28], [112, 48, 129, 35],
    [72, 106, 82, 117], [96, 96, 104, 110], [120, 64, 134, 64]
  ];

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const sway = Math.sin((t / 48) * Math.PI * 2) * 0.055;
    work.fill(0);

    // Draw dark thorny woody branches first
    drawBranch(work, [[25, 131], [48, 106], [76, 74], [102, 46], [124, 31]], 4.6, 1.9, sway);
    drawBranch(work, [[64, 88], [48, 68], [38, 46]], 3.2, 1.5, sway);
    drawBranch(work, [[78, 74], [102, 84], [125, 86]], 3.0, 1.4, sway);
    drawBranch(work, [[46, 108], [58, 100]], 2.6, 1.5, sway);

    // Sharp spine thorns poking outward
    for (const [bx, by, tx, ty] of thorns) {
      drawThorn(work, bx, by, tx, ty, sway);
    }

    // Dense glowing golden butterfly blossoms bouncing softly in breeze
    for (let i = 0; i < flowers.length; i++) {
      const [bx, by, sr, ang, seed] = flowers[i];
      const bob = Math.sin((t / 24) * Math.PI * 2 + seed * 0.7) * 0.025;
      drawBlossom(work, bx, by, sr, ang, sway + bob * (i % 3 === 0 ? 0.5 : 0), seed);
    }

    // Tiny popping sparkles twinkling across bright flower clusters
    const s1 = Math.sin((t / 16) * Math.PI * 2);
    if (s1 > 0.3 && t < 24) {
      const [sx, sy] = xform(89, 41, sway);
      drawSparkle(work, sx, sy, Math.round(2 + 2.8 * s1));
    }
    const s2 = Math.sin(((t + 6) / 14) * Math.PI * 2);
    if (s2 > 0.35 && t >= 16 && t < 40) {
      const [sx, sy] = xform(118, 74, sway);
      drawSparkle(work, sx, sy, Math.round(2 + 2.6 * s2));
    }
    const s3 = Math.sin(((t + 2) / 12) * Math.PI * 2);
    if (s3 > 0.4 && t >= 30) {
      const [sx, sy] = xform(45, 43, sway);
      drawSparkle(work, sx, sy, Math.round(2 + 2.6 * s3));
    }

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return golden_gorse_thorny_twig_mono;
},
function(){
const fluorite_banded_slice_mono = (() => {
  // 紫と緑の縞が美しい蛍石板　12fps・43コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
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

  // Faceted hexagonal mineral slice (top face slightly lifted so lower 3D wall shows thickness!)
  const facePoly = [
    [82, 18], [131, 46], [128, 95],
    [79, 126], [28, 96], [26, 48]
  ];
  const wallLeftPoly = [[28, 96], [79, 126], [79, 138], [30, 108]];
  const wallRightPoly = [[79, 126], [128, 95], [126, 108], [79, 138]];

  // Precompute static layer: 0 transparent, 1 PAPER, 2 INK; plus faceMask for animated crystal sheen!
  const base = new Uint8Array(size * size);
  const faceMask = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dFace = polyDist(x, y, facePoly);
      const dWL = polyDist(x, y, wallLeftPoly);
      const dWR = polyDist(x, y, wallRightPoly);

      if (dFace >= 0) {
        if (dFace < 2.9) {
          base[idx] = 2;
          continue;
        }
        faceMask[idx] = 1;
        // Diagonal geological band coordinate running from upper-left to lower-right (bands go SW -> NE!)
        const u = ((x - 26) * 0.72 + (y - 18) * 0.69) / 146; // 0 top-left, 1 bottom-right
        let dens = 1.0;

        if (u < 0.21) {
          // Deep purple top-left band: rich woodcut cross-hatch!
          const cross = ((x + y) % 4 === 0) || ((x - y + 200) % 5 === 0);
          dens = cross ? 14.5 : 8.5;
        } else if (u < 0.29) {
          // Crisp bright pure white quartz/fluorite band
          dens = 0.0;
        } else if (u < 0.44) {
          // Vibrant teal/green band: crisp diagonal parallel hatch lines + Bayer!
          const line = ((x - y + 200) % 3 === 0);
          dens = line ? 10.5 : 3.2;
        } else if (u < 0.51) {
          // Narrow deep green shadow transition line
          dens = 12.2;
        } else if (u < 0.60) {
          // Luminous crisp white translucent crystal band
          dens = 0.2;
        } else if (u < 0.78) {
          // Signature deep violet band: dense rhythmic stipple/hatching!
          const hatch = ((x + y) % 3 === 0);
          dens = hatch ? 13.8 : 7.0;
        } else if (u < 0.86) {
          // Bright crisp pale mint highlight band
          dens = 1.2;
        } else {
          // Lower-right teal corner band
          dens = 6.2 + ((x - y + 200) % 4 === 0 ? 4.5 : 0);
        }

        // Crisp hairline boundaries right between mineral bands!
        const edges = [0.21, 0.29, 0.44, 0.51, 0.60, 0.78, 0.86];
        for (const e of edges) {
          if (Math.abs(u - e) < 0.008) dens = 15.0;
        }

        // Subtle beveled top-left bright rim inside facet border
        if (dFace < 6.0 && (x < 82 && y < 65)) dens = 0.0;

        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        continue;
      }

      // Lower-left thick 3D mineral edge wall
      if (dWL >= 0) {
        if (dWL < 2.6) base[idx] = 2;
        else {
          const v = (y - 96) / 42;
          base[idx] = bayer[y & 3][x & 3] < (9.5 + v * 3.5) ? 2 : 1;
        }
        continue;
      }

      // Lower-right thick 3D shaded mineral wall (darker cross-hatch for crisp volume!)
      if (dWR >= 0) {
        if (dWR < 2.6) base[idx] = 2;
        else {
          const hatch = ((x + y) % 3 === 0);
          base[idx] = (hatch || bayer[y & 3][x & 3] < 12.2) ? 2 : 1;
        }
      }
    }
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }
  function drawSparkle(buf, cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, cx + i, cy - 1, 2); setPx(buf, cx + i, cy + 1, 2);
      setPx(buf, cx - 1, cy + i, 2); setPx(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      setPx(buf, cx + i, cy, 1);
      setPx(buf, cx, cy + i, 1);
    }
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 43 + 43) % 43;
    work.set(base);

    // Sweeping crisp white crystalline sheen ribbon gliding smoothly across the mineral bands!
    const sweep = (t / 43) * 1.45 - 0.2;
    for (let y = 18; y <= 126; y++) {
      for (let x = 26; x <= 131; x++) {
        const idx = y * size + x;
        if (!faceMask[idx]) continue;
        // Ribbon sweeps perpendicular to diagonal bands
        const v = ((x - 26) * 0.72 + (y - 18) * 0.69) / 146;
        const d = Math.abs(v - sweep);
        if (d < 0.048) {
          work[idx] = 1;
        } else if (d < 0.072 && ((x + y) & 1) === 0) {
          work[idx] = 1;
        }
      }
    }

    // Crisp popping mineral sparkles tracking the passing sheen along crystal ridges!
    const p1 = Math.sin(((t - 4) / 14) * Math.PI * 2);
    if (p1 > 0.3 && t >= 4 && t < 18) drawSparkle(work, 58, 42, Math.round(2 + 4 * p1));
    const p2 = Math.sin(((t - 18) / 14) * Math.PI * 2);
    if (p2 > 0.3 && t >= 18 && t < 32) drawSparkle(work, 88, 72, Math.round(2 + 4.5 * p2));
    const p3 = Math.sin(((t - 28) / 12) * Math.PI * 2);
    if (p3 > 0.35 && t >= 28 && t < 40) drawSparkle(work, 114, 88, Math.round(2 + 3.5 * p3));

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fluorite_banded_slice_mono;
},
function(){
const desktop_telegraph_printer_mono = (() => {
  // 細い紙帯を打ち出すテレタイプ機　12fps・24コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }
  function disk(buf, cx, cy, r, v) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) setPx(buf, x, y, v);
      }
    }
  }

  function drawMachine(buf, vibY, lampOn) {
    const oy = vibY;

    // Back white paper tape spool rising from top-left rear (cx=56, cy=40, r=19)
    for (let y = 18 + oy; y <= 62 + oy; y++) {
      for (let x = 35; x <= 77; x++) {
        const d = Math.hypot(x - 56, y - (40 + oy));
        if (d > 19.5) continue;
        if (d > 16.8) { setPx(buf, x, y, 2); continue; }
        if (d < 5.5) { setPx(buf, x, y, d > 3.2 ? 2 : 1); continue; }
        // Concentric crisp coiled white paper spool rings
        const ring = Math.abs(Math.sin(d * 1.1));
        setPx(buf, x, y, ring > 0.90 ? 2 : (bayer[y & 3][x & 3] < (x > 63 ? 3.0 : 0.6) ? 2 : 1));
      }
    }

    // Two small dark rubber feet under chassis (static grounded!)
    for (const fx of [26, 76]) {
      for (let y = 126; y <= 134; y++) {
        for (let x = fx; x <= fx + 14; x++) {
          const edge = x <= fx + 1 || x >= fx + 13 || y >= 133;
          setPx(buf, x, y, edge ? 2 : (y === 127 ? 1 : 2));
        }
      }
    }

    // Vintage rounded enameled-metal teletype chassis (x=16..102, y=54..127)
    for (let y = 54 + oy; y <= 127 + oy; y++) {
      for (let x = 16; x <= 102; x++) {
        // Rounded top shoulders
        let inside = true;
        if (y < 64 + oy) {
          if (x < 26 && Math.hypot(x - 26, y - (64 + oy)) > 10.2) inside = false;
          if (x > 92 && Math.hypot(x - 92, y - (64 + oy)) > 10.2) inside = false;
        }
        // Slight front keyboard console bulge on bottom-front
        if (!inside) continue;

        const nearBorder = x <= 18 || x >= 100 || y <= 56 + oy || y >= 125 + oy ||
          (y < 64 + oy && ((x < 26 && Math.hypot(x - 26, y - (64 + oy)) > 7.6) ||
            (x > 92 && Math.hypot(x - 92, y - (64 + oy)) > 7.6)));
        if (nearBorder) { setPx(buf, x, y, 2); continue; }

        // Upper rounded enamel cover highlight bevel (y=56..63)
        if (y <= 63 + oy) {
          setPx(buf, x, y, y <= 60 + oy ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1));
          continue;
        }

        // Front dark recessed print viewing slot (x=25..81, y=71..83)
        if (x >= 25 && x <= 81 && y >= 71 + oy && y <= 83 + oy) {
          if (x <= 26 || x >= 80 || y <= 72 + oy || y >= 82 + oy) setPx(buf, x, y, 2);
          else {
            // Ticker ribbon & tiny inked type bars visible behind glass slot
            const bar = (x % 8 === 0 && y > 74 + oy && y < 80 + oy);
            setPx(buf, x, y, bar ? 2 : (y >= 74 + oy && y <= 79 + oy ? 1 : 2));
          }
          continue;
        }

        // Horizontal metal cooling louvre vents along mid panel (x=24..64, y=88..94)
        if (x >= 24 && x <= 64 && (y === 88 + oy || y === 92 + oy)) {
          setPx(buf, x, y, 2);
          continue;
        }

        // Blinking signal indicator lamp on upper-right corner of chassis
        if (Math.hypot(x - 91, y - (77 + oy)) < 4.5) {
          const d = Math.hypot(x - 91, y - (77 + oy));
          setPx(buf, x, y, d > 3.0 ? 2 : (lampOn ? 1 : (bayer[y & 3][x & 3] < 11 ? 2 : 1)));
          continue;
        }

        // Dark recessed vintage keyboard well (x=22..95, y=99..121)
        if (x >= 22 && x <= 95 && y >= 99 + oy && y <= 121 + oy) {
          if (x <= 23 || x >= 94 || y <= 100 + oy || y >= 120 + oy) {
            setPx(buf, x, y, 2);
            continue;
          }
          // Neat staggered rows of bright crisp round typewriter keycaps!
          setPx(buf, x, y, 2); // dark well background
          continue;
        }

        // Main enameled dark-mid green metal chassis halftone shading
        const nx = (x - 16) / 86;
        let dens = 7.4 + nx * 3.0 + (y > 90 + oy ? 1.8 : 0);
        if (x < 23 && y < 95 + oy) dens = 3.2; // crisp sunlit left cheek bevel
        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // Crisp bright white typewriter keys arrayed across keyboard well
    const rows = [
      { y: 103 + oy, xs: [28, 36, 44, 52, 60, 68, 76, 84] },
      { y: 110 + oy, xs: [32, 40, 48, 56, 64, 72, 80, 88] },
      { y: 117 + oy, xs: [34, 44, 54, 64, 74, 84] } // wider bottom keys / spacebar feel
    ];
    for (let r = 0; r < rows.length; r++) {
      for (const kx of rows[r].xs) {
        const hw = r === 2 && kx === 54 ? 6 : 2;
        for (let dy = -2; dy <= 1; dy++) {
          for (let dx = -hw; dx <= hw; dx++) {
            setPx(buf, kx + dx, rows[r].y + dy, dy === 1 ? 2 : 1);
          }
        }
      }
    }

    // Side metal tape exit chute sticking out right (x=97..109, y=73..93)
    for (let y = 73 + oy; y <= 93 + oy; y++) {
      for (let x = 97; x <= 109; x++) {
        const edge = x >= 107 || y <= 75 + oy || y >= 91 + oy;
        setPx(buf, x, y, edge ? 2 : (y < 80 + oy ? 1 : (bayer[y & 3][x & 3] < 10 ? 2 : 1)));
      }
    }
  }

  function drawTickerTape(buf, feedOffset) {
    // Narrow fluttering cream paper ticker tape exiting right slot x=106 -> x=139!
    const len = 34;
    for (let i = 0; i <= len; i++) {
      const x = 106 + i;
      const p = i / len;
      const cy = 83 + Math.sin(p * Math.PI * 1.25 - feedOffset * 0.24) * 3.6 + p * p * 7.5;
      const halfH = 7.4;
      for (let dy = -Math.ceil(halfH) - 1; dy <= Math.ceil(halfH) + 1; dy++) {
        const y = Math.round(cy + dy);
        if (Math.abs(dy) >= halfH - 0.8 || i === len) {
          setPx(buf, x, y, 2);
          continue;
        }
        // Bright clean cream paper tape surface
        setPx(buf, x, y, bayer[y & 3][x & 3] < (dy > 3 ? 2.5 : 0.2) ? 2 : 1);
      }
      // Marching Morse / punched telegraph holes gliding steadily rightward!
      const patternPos = Math.floor((i - feedOffset + 240) / 4);
      const localX = (i - feedOffset + 240) % 4;
      if (localX === 1 || localX === 2) {
        if ((patternPos * 7 + 3) % 3 !== 0) setPx(buf, x, Math.round(cy - 2), 2);
        if ((patternPos * 5 + 1) % 2 === 0) setPx(buf, x, Math.round(cy + 2), 2);
        if (localX === 1) setPx(buf, x, Math.round(cy), 2); // tiny center sprocket feed dot
      }
    }
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 24 + 24) % 24;
    work.fill(0);

    // Clatter micro-jolt every 6 frames as type hits tape!
    const vibY = (t % 6 === 1 || t % 6 === 4) ? 1 : 0;
    const lampOn = (t % 8) < 4;

    drawMachine(work, vibY, lampOn);
    drawTickerTape(work, t * 0.5);

    // Tiny crisp printing clatter tick marks near exit slot on impact frames
    if (vibY === 1) {
      for (const [tx, ty] of [[113, 72], [116, 68], [120, 71]]) {
        setPx(work, tx, ty, 2);
        setPx(work, tx + 1, ty, 2);
      }
    }

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return desktop_telegraph_printer_mono;
},
function(){
const spiral_coil_binding_comb_mono = (() => {
  // 製本用の青い螺旋リング綴じ具　12fps・46コマ
  const size = 156;
  const canvas = document.createElement("canvas");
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

  // Diagonal axis from bottom-left (31, 118) to upper-right (125, 38) -> cleanly ~80% occupancy!
  const x0 = 31, y0 = 118, x1 = 125, y1 = 38;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux; // perpendicular pointing up-left

  const loops = 6.5;
  const coilR = 23.0;
  const tubeR = 5.4;
  const samples = 240;

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) buf[yi * size + xi] = v;
  }

  function paintTubeDot(buf, cx, cy, r, isFront, glint, ang) {
    // Ink outline pass is drawn immediately before fill pass per sample for crisp 3D overlap!
    const rOut = r + 2.2;
    const xMin = Math.max(0, Math.floor(cx - rOut)), xMax = Math.min(size - 1, Math.ceil(cx + rOut));
    const yMin = Math.max(0, Math.floor(cy - rOut)), yMax = Math.min(size - 1, Math.ceil(cy + rOut));
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const px = x - cx, py = y - cy;
        const d2 = px * px + py * py;
        if (d2 > rOut * rOut) continue;
        if (d2 > r * r) {
          setPx(buf, x, y, 2);
          continue;
        }
        // Stark 3D front-vs-back tonal separation for glossy blue plastic spiral!
        const nVal = (px * nx + py * ny) / r; // +1 upper-left lit edge, -1 lower-right dark edge
        let dens = isFront ? 3.2 - nVal * 3.8 : 11.8 - nVal * 2.2;
        if (isFront) {
          // Crisp gleaming pure-white plastic highlight ridge running across every front arc!
          if (nVal > 0.08 && nVal < 0.78) dens = 0.0;
          // Traveling gleaming highlight ribbon gliding end to end!
          if (glint > 0.1) dens = nVal > -0.4 ? 0.0 : dens - glint * 6.0;
        } else {
          // Deep shaded receding back loops with clean diagonal woodcut hatching
          if ((x + y) % 4 === 0) dens += 2.8;
          if (Math.sin(ang) < -0.5) dens += 1.6;
        }
        setPx(buf, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
  }

  function drawSparkle(buf, cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, cx + i, cy - 1, 2); setPx(buf, cx + i, cy + 1, 2);
      setPx(buf, cx - 1, cy + i, 2); setPx(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      setPx(buf, cx + i, cy, 1); setPx(buf, cx, cy + i, 1);
    }
  }

  // Precompute sample coordinates for back-to-front Z ordering
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const s = i / samples; // 0..1 along spine
    const ang = s * Math.PI * 2 * loops;
    const z = Math.cos(ang); // +1 front, -1 back
    const off = Math.sin(ang) * coilR;
    const px = x0 + dx * s + nx * off + ux * z * 5.0;
    const py = y0 + dy * s + ny * off + uy * z * 5.0;
    pts.push({ s, ang, z, px, py });
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame | 0) % 46 + 46) % 46;
    work.fill(0);

    const sheenS = (t / 46) * 1.25 - 0.12;

    // Pass 1: Back half-arcs (rich dark engraved loops receding behind!)
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.z < 0) {
        paintTubeDot(work, p.px, p.py, tubeR - 0.4, false, 0, p.ang);
      }
    }

    // Pass 2: Front half-arcs (crisp bright glossy beveled plastic arcs overlapping in front!)
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.z >= 0) {
        const dSheen = Math.abs(p.s - sheenS);
        const glint = dSheen < 0.08 ? 1 - dSheen / 0.08 : 0;
        paintTubeDot(work, p.px, p.py, tubeR, true, glint, p.ang);
      }
    }

    // Clean traveling diamond sparkles jumping across front crests as sheen passes!
    const sparkS = Math.min(0.95, Math.max(0.05, sheenS));
    const idxSpark = Math.round(sparkS * samples);
    const spPt = pts[idxSpark];
    if (spPt && spPt.z > 0.25) {
      drawSparkle(work, spPt.px + nx * 2, spPt.py + ny * 2, 5);
    }

    for (let i = 0; i < work.length; i++) {
      data[i] = work[i] === 2 ? INK : work[i] === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spiral_coil_binding_comb_mono;
},
function(){
const hand_shadow_bird_mono = (() => {
  // 両手で作る影絵の羽ばたく鳥　12fps・24コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdCap(px, py, ax, ay, bx, by, r) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return Math.sqrt(ex * ex + ey * ey) - r;
  }

  function sdTaperCap(px, py, ax, ay, ra, bx, by, rb) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return Math.sqrt(ex * ex + ey * ey) - (ra + (rb - ra) * t);
  }

  function drawShape(x0, y0, x1, y1, sdfFn, shadeFn) {
    const ix0 = Math.max(3, Math.floor(x0));
    const iy0 = Math.max(3, Math.floor(y0));
    const ix1 = Math.min(size - 4, Math.ceil(x1));
    const iy1 = Math.min(size - 4, Math.ceil(y1));
    for (let y = iy0; y <= iy1; y++) {
      const row = y * size;
      for (let x = ix0; x <= ix1; x++) {
        const d = sdfFn(x, y);
        if (d <= 0) {
          buf[row + x] = d > -2.4 ? 2 : shadeFn(x, y, d);
        }
      }
    }
  }

  function warmSkin(x, y, dens) {
    const b = bayer[y & 3][x & 3];
    if (dens <= 0.2) return 1;
    if (dens >= 14.5) return 2;
    return b < dens ? 2 : 1;
  }

  function drawWingFingers(cx, cy, dir, flap, isBack) {
    // 4 snug feathered fingers fanned gracefully outward (matching warm bird-wing spread)
    const specs = [
      { ang: -0.46, len: 43, r0: 8.2, r1: 6.4, ox: -2, oy: -10, b: 0.6 },
      { ang: -0.22, len: 47, r0: 8.4, r1: 6.5, ox: -3, oy: -1,  b: 1.8 },
      { ang:  0.03, len: 44, r0: 8.1, r1: 6.2, ox: -2, oy: 8,   b: 3.1 },
      { ang:  0.29, len: 37, r0: 7.8, r1: 5.8, ox:  0, oy: 16,  b: 4.8 }
    ];
    for (let i = specs.length - 1; i >= 0; i--) {
      const f = specs[i];
      const ang = f.ang + flap * (0.26 - i * 0.035);
      const ax = cx + dir * (f.ox + 12);
      const ay = cy + f.oy + flap * (1.5 + i * 0.4);
      const bx = ax + dir * Math.cos(ang) * f.len;
      const by = ay + Math.sin(ang) * f.len;
      const ux = (bx - ax) / f.len, uy = (by - ay) / f.len;
      const nx = dir > 0 ? uy : -uy;
      const ny = dir > 0 ? -ux : ux;

      drawShape(
        Math.min(ax, bx) - f.r0 - 4, Math.min(ay, by) - f.r0 - 4,
        Math.max(ax, bx) + f.r0 + 4, Math.max(ay, by) + f.r0 + 4,
        (x, y) => sdTaperCap(x, y, ax, ay, f.r0, bx, by, f.r1),
        (x, y, d) => {
          const rx = x - ax, ry = y - ay;
          const along = clamp((rx * ux + ry * uy) / f.len, 0, 1);
          const across = rx * nx + ry * ny; // positive = upper sunlit edge
          let dens = f.b + (isBack ? 1.4 : 0.0);
          if (across > 1.8) dens -= 2.2;
          else if (across < -1.8) dens += 3.8;
          if ((Math.abs(along - 0.38) < 0.032 || Math.abs(along - 0.70) < 0.030) && across > -2.5 && across < 2.8) {
            if ((x + y) % 2 === 0) return 2;
          }
          if (along > 0.79 && across > 0.4 && d < -2.6) return 1;
          if (across < -3.2 && d > -5.2 && ((x + y * dir + 200) % 5 === 0)) return 2;
          return warmSkin(x, y, dens);
        }
      );
    }
  }

  function drawPalmAndThumb(cx, cy, dir, flap, front) {
    const px0 = cx + dir * 13;
    const py0 = cy + 6 + flap * 1.4;
    const px1 = cx + dir * 4;
    const py1 = cy + 25 + flap * 0.6;
    const wristX = cx + dir * 7;
    const wristY = cy + 31 + flap * 0.4;

    drawShape(
      Math.min(px0, px1, wristX) - 24, py0 - 24,
      Math.max(px0, px1, wristX) + 24, wristY + 18,
      (x, y) => {
        const d1 = sdTaperCap(x, y, px0, py0, 16.5, px1, py1, 14.0);
        const d2 = sdCap(x, y, wristX - dir * 5, wristY - 2, wristX + dir * 9, wristY - 2, 10.5);
        const d3 = sdCap(x, y, cx + dir * 17, cy - 5 + flap * 1.6, cx + dir * 16, cy + 16 + flap * 1.0, 11.5);
        return Math.min(d1, d2, d3);
      },
      (x, y, d) => {
        const v = clamp((y - (cy - 14)) / 52, 0, 1);
        let dens = (front ? 1.2 : 2.8) + v * 4.2;
        if (v < 0.38 && d < -3.6) dens = 0.0;
        const crease = Math.abs(Math.hypot(x - (cx + dir * 20), y - (cy + 14 + flap)) - 17.5);
        if (crease < 0.9 && y > cy + 4 && y < cy + 24 && (x - cx) * dir < 14) return 2;
        if (v > 0.72 && ((x + y) % 5 === 0)) dens += 3.5;
        return warmSkin(x, y, dens);
      }
    );

    const tx0 = cx + dir * 16;
    const ty0 = cy + 6 + flap * 1.0;
    const tx1 = cx - dir * 5;
    const ty1 = cy - 10 + flap * 1.6 + (front ? -2 : 2);
    const tx2 = cx - dir * 10;
    const ty2 = cy - 2 + flap * 1.5 + (front ? -1 : 3);

    drawShape(
      Math.min(tx0, tx1, tx2) - 13, Math.min(ty0, ty1, ty2) - 13,
      Math.max(tx0, tx1, tx2) + 13, Math.max(ty0, ty1, ty2) + 13,
      (x, y) => {
        const dA = sdTaperCap(x, y, tx0, ty0, 9.5, tx1, ty1, 8.5);
        const dB = sdCap(x, y, tx1, ty1, tx2, ty2, 7.8);
        return Math.min(dA, dB);
      },
      (x, y, d) => {
        const rx = x - (cx - dir * 2);
        const ry = y - (cy - 4 + flap);
        let dens = (front ? 0.6 : 2.6) + clamp((ry + 8) / 18, 0, 1) * 3.8;
        if (ry < -3.5 && d < -2.8) return 1;
        if (front && Math.hypot(rx + dir * 6.5, ry + 4.0) < 4.0 && d < -3.0) return 1;
        return warmSkin(x, y, dens);
      }
    );
  }

  function renderFrame(t) {
    buf.fill(0);
    const phase = (t / 24) * Math.PI * 2;
    const flap = Math.sin(phase) * 0.72 - 0.12;
    const bob = Math.cos(phase) * 3.0;
    const cx = 78;
    const cy = 78 + bob;

    for (let y = 114; y <= 122; y++) {
      const dy = (y - 118) / 4.0;
      const row = y * size;
      for (let x = 44; x <= 112; x++) {
        const dx = (x - cx) / 33;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < 1.0 && bayer[y & 3][x & 3] < (1.0 - dist2) * 10.0) {
          buf[row + x] = 2;
        }
      }
    }

    drawWingFingers(cx, cy, 1, flap, true);
    drawPalmAndThumb(cx, cy, 1, flap, false);

    drawWingFingers(cx, cy, -1, flap * 0.96, false);
    drawPalmAndThumb(cx, cy, -1, flap * 0.96, true);

    out.set(buf);
    for (let y = 3; y < size - 3; y++) {
      const row = y * size;
      for (let x = 3; x < size - 3; x++) {
        if (buf[row + x] === 1) {
          if (buf[row + x - 1] === 0 || buf[row + x + 1] === 0 || buf[row - size + x] === 0 || buf[row + size + x] === 0) {
            out[row + x] = 2;
          }
        }
      }
    }

    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    renderFrame(t);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hand_shadow_bird_mono;
},
function(){
const vintage_mobile_coffee_van_mono = (() => {
  // 側面窓が開く水色の珈琲ワゴン車　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const base = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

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
    const ax = qx > 0 ? qx : 0;
    const ay = qy > 0 ? qy : 0;
    return Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return Math.sqrt(ex * ex + ey * ey);
  }

  function polyDist(px, py, pts) {
    let d = 999;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  function setPx(buf, x, y, v) {
    if (x >= 2 && x < size - 2 && y >= 2 && y < size - 2) {
      buf[y * size + x] = v;
    }
  }

  function fillRect(buf, x0, y0, x1, y1, fn) {
    for (let y = Math.max(2, y0); y <= Math.min(size - 3, y1); y++) {
      for (let x = Math.max(2, x0); x <= Math.min(size - 3, x1); x++) {
        const v = fn(x, y);
        if (v !== 0) buf[y * size + x] = v;
      }
    }
  }

  // Retro curved van body polygon (left-facing side view)
  const vanPoly = [
    [54, 59], [126, 59], [134, 65], [136, 114], [133, 121],
    [22, 121], [19, 114], [19, 98], [23, 91], [35, 86], [42, 65]
  ];

  // Build static retro van into base buffer
  // Ground cast shadow ellipse under wheels
  for (let y = 126; y <= 136; y++) {
    const dy = (y - 131) / 4.8;
    for (let x = 18; x <= 138; x++) {
      const dx = (x - 78) / 59;
      const d2 = dx * dx + dy * dy;
      if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 14.0) {
        setPx(base, x, y, 2);
      }
    }
  }

  // Van main silhouette & engraved light-turquoise halftone tonal rendering
  for (let y = 55; y <= 125; y++) {
    for (let x = 16; x <= 140; x++) {
      const d = polyDist(x, y, vanPoly);
      if (d < 0) continue;
      if (d < 2.8) {
        setPx(base, x, y, 2);
        continue;
      }
      const b = bayer[y & 3][x & 3];
      // White rounded roof cap
      if (y < 69) {
        let dens = (y < 63) ? 0 : 1.5;
        if (y === 68) dens = 14;
        setPx(base, x, y, b < dens ? 2 : 1);
        continue;
      }
      // Upper body cream/pale stripe between y=69..94
      if (y >= 69 && y <= 94) {
        // Horizontal woodcut groove line separating cab & lower body
        if (y >= 92) {
          setPx(base, x, y, (y === 92 || y === 94) ? 2 : 1);
        } else {
          const dens = 2.0 + (x > 116 ? 2.8 : 0) + (y > 86 ? 1.2 : 0);
          setPx(base, x, y, b < dens ? 2 : 1);
        }
        continue;
      }
      // Lower body: classic turquoise represented as balanced mid-tone Bayer + horizontal engraving lines
      let dens = 6.2 + ((y - 95) / 26) * 3.8;
      // Subtle specular horizontal highlight strip under beltline
      if (y >= 96 && y <= 98) dens = 1.0;
      if (x < 30) dens -= 1.8;
      if (x > 125) dens += 3.0;
      const groove = (y % 4 === 0 && dens > 7.5 && y > 100);
      setPx(base, x, y, (groove || b < dens) ? 2 : 1);
    }
  }

  // Front chrome bumper & rear bumper
  for (const [bx, bw] of [[19, 10], [134, 8]]) {
    for (let y = 111; y <= 121; y++) {
      for (let x = bx - bw / 2 - 2; x <= bx + bw / 2 + 2; x++) {
        const d = sdRoundBox(x, y, bx, 116, bw / 2 + 1, 4.5, 2.5);
        if (d <= 0) {
          setPx(base, x, y, d > -2.0 ? 2 : (y < 116 ? 1 : 2));
        }
      }
    }
  }

  // Front headlight protrusion on left nose
  for (let y = 96; y <= 109; y++) {
    for (let x = 16; x <= 27; x++) {
      const d = Math.hypot((x - 21) / 4.8, (y - 102.5) / 5.5) - 1;
      if (d <= 0) {
        if (d > -0.38) setPx(base, x, y, 2);
        else setPx(base, x, y, (x + y < 124) ? 1 : (bayer[y & 3][x & 3] < 5 ? 2 : 1));
      }
    }
  }

  // Front cab windshield (left side) with bright diagonal glass reflection
  const cabPoly = [[45, 69], [60, 69], [60, 91], [36, 91]];
  for (let y = 67; y <= 93; y++) {
    for (let x = 33; x <= 62; x++) {
      const d = polyDist(x, y, cabPoly);
      if (d >= 0) {
        if (d < 2.2) setPx(base, x, y, 2);
        else {
          const slash1 = Math.abs((x - 44) + (y - 78) * 0.72);
          const slash2 = Math.abs((x - 53) + (y - 83) * 0.72);
          if (slash1 < 2.5 || slash2 < 1.3) setPx(base, x, y, 1);
          else setPx(base, x, y, bayer[y & 3][x & 3] < 12.2 ? 2 : 1);
        }
      }
    }
  }
  // Cab door vertical seam & handle
  for (let y = 70; y <= 119; y++) {
    setPx(base, 62, y, 2);
    if (y > 95 && y < 118 && (y % 2 === 0)) setPx(base, 63, y, 1);
  }
  fillRect(base, 53, 99, 59, 102, (x, y) => (y === 100 || y === 101) && x > 53 && x < 59 ? 1 : 2);

  // Dark open service hatch interior (counter, espresso machine, coffee cups)
  fillRect(base, 66, 70, 121, 95, (x, y) => {
    if (x < 68 || x > 119 || y < 72 || y > 93) return 2;
    // Deep recessed interior halftone
    return bayer[y & 3][x & 3] < 13.5 ? 2 : 1;
  });

  // Back-wall shelf line inside van
  fillRect(base, 69, 82, 118, 84, () => 1);
  // Small serving counter shelf protruding slightly at bottom of hatch
  fillRect(base, 64, 93, 123, 98, (x, y) => {
    if (y === 93 || y === 98 || x === 64 || x === 123) return 2;
    return y < 96 ? 1 : (bayer[y & 3][x & 3] < 7 ? 2 : 1);
  });

  // Inside van left: bright coffee bottle / syrup jar
  fillRect(base, 73, 79, 82, 92, (x, y) => {
    if (x === 73 || x === 82 || y === 79 || y === 92) return 2;
    if (y < 83) return bayer[y & 3][x & 3] < 11 ? 2 : 1;
    return x < 77 ? 1 : (bayer[y & 3][x & 3] < 4 ? 2 : 1);
  });
  fillRect(base, 75, 76, 80, 79, () => 2);

  // Inside van center: espresso maker block
  fillRect(base, 90, 76, 110, 92, (x, y) => {
    if (x === 90 || x === 110 || y === 76 || y === 92) return 2;
    if (y > 78 && y < 83 && x > 92 && x < 108) return bayer[y & 3][x & 3] < 4 ? 2 : 1;
    return (x > 94 && x < 106 && y > 84) ? 2 : 1;
  });

  // Inside van right: crisp white takeaway cup
  fillRect(base, 112, 85, 118, 92, (x, y) => {
    if (x === 112 || x === 118 || y === 92) return 2;
    if (y === 85) return 2;
    return 1;
  });

  // Pop-up striped hinged awning hatch protruding upward over service bay
  const awningPoly = [[65, 69], [122, 69], [127, 74], [61, 74]];
  for (let y = 66; y <= 76; y++) {
    for (let x = 59; x <= 129; x++) {
      const d = polyDist(x, y, awningPoly);
      if (d >= 0) {
        if (d < 1.9) setPx(base, x, y, 2);
        else {
          const stripe = Math.floor((x - 60) / 7) % 2;
          setPx(base, x, y, stripe === 0 ? 1 : 2);
        }
      }
    }
  }
  // Scalloped awning bottom trim
  for (let sx = 63; sx <= 125; sx += 7) {
    for (let y = 74; y <= 78; y++) {
      for (let x = sx - 3; x <= sx + 3; x++) {
        const d = Math.hypot(x - sx, y - 74);
        if (d <= 3.6) setPx(base, x, y, d > 2.1 ? 2 : (Math.floor((sx - 60) / 7) % 2 === 0 ? 1 : 2));
      }
    }
  }

  // Rooftop luggage rack bar
  fillRect(base, 72, 55, 120, 58, (x, y) => (y === 55 || x === 72 || x === 120) ? 2 : 1);

  // Rooftop giant coffee cup topper (iconic silhouette!)
  const cupPoly = [[84, 39], [107, 39], [104, 56], [87, 56]];
  for (let y = 37; y <= 58; y++) {
    for (let x = 82; x <= 116; x++) {
      const d = polyDist(x, y, cupPoly);
      if (d >= 0) {
        if (d < 2.2) setPx(base, x, y, 2);
        else {
          // Dark middle band + white specular cup body
          if (y >= 45 && y <= 50) setPx(base, x, y, (x > 88 && x < 93) ? 1 : (bayer[y & 3][x & 3] < 10 ? 2 : 1));
          else setPx(base, x, y, (x > 100) ? (bayer[y & 3][x & 3] < 5 ? 2 : 1) : 1);
        }
      }
    }
  }
  // Cup handle on right
  for (let y = 41; y <= 53; y++) {
    for (let x = 104; x <= 116; x++) {
      const d = Math.abs(Math.hypot(x - 107, (y - 47) * 1.1) - 5.8);
      if (d < 2.1) setPx(base, x, y, d > 1.0 ? 2 : 1);
    }
  }
  // Cup lid rim & dark opening
  fillRect(base, 82, 37, 109, 41, (x, y) => (y === 37 || y === 41 || x === 82 || x === 109) ? 2 : 1);

  // Dark wheel arches & two crisp tires with retro hubcaps
  for (const wx of [44, 110]) {
    const wy = 117;
    // Wheel arch cutout halo
    for (let y = 101; y <= 121; y++) {
      for (let x = wx - 17; x <= wx + 17; x++) {
        const d = Math.hypot(x - wx, y - wy);
        if (d <= 16.5 && d >= 13.5 && y <= wy + 2) setPx(base, x, y, 2);
      }
    }
    // Tire + whitewall ring + hubcap
    for (let y = wy - 14; y <= wy + 14; y++) {
      for (let x = wx - 14; x <= wx + 14; x++) {
        const d = Math.hypot(x - wx, y - wy);
        if (d > 14.0) continue;
        if (d > 7.8) {
          // Tire rubber with subtle tread stipple on sunlit rim
          const tread = (d > 10.0 && d < 12.2 && y < wy && bayer[y & 3][x & 3] < 3);
          setPx(base, x, y, tread ? 1 : 2);
        } else if (d > 6.0) {
          setPx(base, x, y, 1);
        } else if (d > 4.6) {
          setPx(base, x, y, 2);
        } else {
          setPx(base, x, y, (x - wx + y - wy < 2) ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1));
        }
      }
    }
  }

  // Animated steam curl puff helper (pure crisp white interior + black woodcut rim!)
  function stampPuff(buf, cx, cy, r) {
    const ir = Math.ceil(r + 2);
    for (let dy = -ir; dy <= ir; dy++) {
      const y = Math.round(cy + dy);
      if (y < 14 || y > 37) continue;
      for (let dx = -ir; dx <= ir; dx++) {
        const x = Math.round(cx + dx);
        if (x < 6 || x >= size - 6) continue;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= r) {
          if (d > r - 1.7) {
            if (buf[y * size + x] !== 1) buf[y * size + x] = 2;
          } else {
            buf[y * size + x] = 1;
          }
        }
      }
    }
  }

  // Two-pass white core fill so clustered steam puffs fuse cleanly into ribbons
  function drawSteam(buf, phase) {
    const puffs = [];
    for (let k = 0; k < 5; k++) {
      const u = ((phase + k * 0.2) % 1.0);
      const y = 34 - u * 18;
      const sway = Math.sin(u * Math.PI * 2.4 + phase * Math.PI * 2) * (2.5 + u * 4.5);
      const x = 95 + u * 10 + sway;
      const r = (1 - Math.abs(u - 0.35) * 1.1) * 4.6 + 1.4;
      if (r > 1.5) puffs.push([x, y, r]);
    }
    // Draw ink halo pass then crisp white interior pass
    for (const [cx, cy, r] of puffs) {
      const ro = r + 1.6;
      const ir = Math.ceil(ro);
      for (let dy = -ir; dy <= ir; dy++) {
        const y = Math.round(cy + dy);
        if (y < 14 || y > 36) continue;
        for (let dx = -ir; dx <= ir; dx++) {
          const x = Math.round(cx + dx);
          if (x < 6 || x >= size - 6) continue;
          if (dx * dx + dy * dy <= ro * ro) buf[y * size + x] = 2;
        }
      }
    }
    for (const [cx, cy, r] of puffs) {
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        const y = Math.round(cy + dy);
        if (y < 14 || y > 36) continue;
        for (let dx = -ir; dx <= ir; dx++) {
          const x = Math.round(cx + dx);
          if (x < 6 || x >= size - 6) continue;
          if (dx * dx + dy * dy <= r * r) buf[y * size + x] = 1;
        }
      }
    }
    // Keep one delicate high wisp dot so height stays lively
    const wy = 19 + Math.sin(phase * Math.PI * 2) * 1.5;
    stampPuff(buf, 108 + Math.cos(phase * Math.PI * 2) * 2.5, wy, 2.3);
  }

  const work = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    work.set(base);

    // Subtle idle engine warm-up purr bob (gentle 0/1 px on rooftop coffee cup & awning edge)
    const puffPhase = (phase * 2) % 1;
    drawSteam(work, puffPhase);

    // Tiny blinking headlight warmth sparkle on alternating beats
    if ((t % 24) < 8) {
      const sx = 17, sy = 97;
      for (let k = -2; k <= 2; k++) {
        setPx(work, sx + k, sy, k === 0 ? 1 : 2);
        setPx(work, sx, sy + k, k === 0 ? 1 : 2);
      }
      setPx(work, sx, sy, 1);
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vintage_mobile_coffee_van_mono;
},
function(){
const plaza_misting_arch_gate_mono = (() => {
  // 涼しい霧が舞う公園のミスト門　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const base = new Uint8Array(size * size);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash(n) {
    let h = Math.imul(n, 2654435761);
    h = (h ^ (h >>> 15)) * 2246822519;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967295;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    const ax = qx > 0 ? qx : 0;
    const ay = qy > 0 ? qy : 0;
    return Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) {
      buf[yi * size + xi] = v;
    }
  }

  // Ground oval shadows under the two heavy base pedestals
  for (const bx of [36, 120]) {
    for (let y = 128; y <= 137; y++) {
      const dy = (y - 132.5) / 4.3;
      for (let x = bx - 20; x <= bx + 20; x++) {
        const dx = (x - bx) / 18.5;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 12.5) {
          setPx(base, x, y, 2);
        }
      }
    }
  }

  // Rounded tubular U-arch geometry: straight lower pillars + semicircular upper arch
  const cx = 78;
  const archCy = 70;
  const archR = 44;
  const pipeHalf = 8.2;

  function archDist(x, y) {
    if (y <= archCy) {
      const d = Math.hypot(x - cx, y - archCy);
      return Math.abs(d - archR) - pipeHalf;
    }
    const leftD = Math.abs(x - (cx - archR)) - pipeHalf;
    const rightD = Math.abs(x - (cx + archR)) - pipeHalf;
    if (y <= 116) return Math.min(leftD, rightD);
    return Math.max(Math.min(leftD, rightD), y - 116);
  }

  function archParam(x, y) {
    // Returns [u along arc 0..1, v across pipe -1 outer..+1 inner]
    if (y <= archCy) {
      const ang = Math.atan2(y - archCy, x - cx); // -PI..0
      const u = clamp((ang + Math.PI) / Math.PI, 0, 1);
      const v = (archR - Math.hypot(x - cx, y - archCy)) / pipeHalf;
      return [u, v];
    }
    if (x < cx) return [-0.2, ((x - (cx - archR)) / pipeHalf)];
    return [1.2, (((cx + archR) - x) / pipeHalf)];
  }

  // Draw main pipe arch in crisp cylindrical woodcut shading
  for (let y = 16; y <= 117; y++) {
    for (let x = 22; x <= 134; x++) {
      const d = archDist(x, y);
      if (d > 0) continue;
      if (d > -2.3) {
        setPx(base, x, y, 2);
        continue;
      }
      const [u, v] = archParam(x, y);
      const b = bayer[y & 3][x & 3];
      // Bright cool sunlit ribbon along outer-top edge (v around -0.45)
      let dens = 2.6 + (v + 1) * 3.8;
      if (v < -0.25 && v > -0.82) dens = 0.2;
      // Right-inner side slightly darker woodcut shade
      if (u > 0.62) dens += 1.8;
      if (v > 0.45 && ((x + y) % 4 === 0)) {
        setPx(base, x, y, 2);
        continue;
      }
      // Subtle specular glint ticks along bright pipe edge
      setPx(base, x, y, b < dens ? 2 : 1);
    }
  }

  // 4 segmented nozzle collar rings along the arch
  const collars = [
    [cx - archR * 0.78, archCy - archR * 0.62, Math.atan2(-0.62, -0.78)],
    [cx + archR * 0.78, archCy - archR * 0.62, Math.atan2(-0.62, 0.78)],
    [cx - archR, 91, Math.PI],
    [cx + archR, 91, 0]
  ];
  for (const [kx, ky, ang] of collars) {
    const nx = Math.cos(ang), ny = Math.sin(ang);
    const tx = -ny, ty = nx;
    for (let y = Math.floor(ky - 16); y <= Math.ceil(ky + 16); y++) {
      for (let x = Math.floor(kx - 16); x <= Math.ceil(kx + 16); x++) {
        const rx = x - kx, ry = y - ky;
        const along = rx * tx + ry * ty;
        const across = rx * nx + ry * ny;
        if (Math.abs(along) <= 5.5 && Math.abs(across) <= 10.6) {
          if (Math.abs(along) > 3.6 || Math.abs(across) > 8.6) {
            setPx(base, x, y, 2);
          } else {
            // Crisp dark metallic collar with bright rivet glint
            const bright = Math.abs(along) < 1.5 && across < -2 && across > -6;
            const rivet = Math.abs(along) < 1.2 && Math.abs(across - 3.5) < 1.5;
            setPx(base, x, y, (bright || rivet) ? 1 : (bayer[y & 3][x & 3] < 12 ? 2 : 1));
          }
        }
      }
    }
  }

  // Apex mist-control nozzle box at top of arch
  for (let y = 16; y <= 36; y++) {
    for (let x = 66; x <= 90; x++) {
      const d = sdRoundBox(x, y, 78, 26, 11.5, 9.5, 3.0);
      if (d > 0) continue;
      if (d > -2.3) setPx(base, x, y, 2);
      else {
        const inner = sdRoundBox(x, y, 78, 26, 7.5, 5.5, 1.5);
        if (inner < 0) {
          // Bright recessed grid spray grille face
          const grid = ((x % 3 === 0) && (y % 3 === 0));
          setPx(base, x, y, grid ? 2 : 1);
        } else {
          setPx(base, x, y, bayer[y & 3][x & 3] < 9.5 ? 2 : 1);
        }
      }
    }
  }

  // Heavy beveled base plinth pedestals on left & right
  for (const bx of [34, 122]) {
    // Upper collar block
    for (let y = 109; y <= 122; y++) {
      for (let x = bx - 12; x <= bx + 12; x++) {
        const d = sdRoundBox(x, y, bx, 116, 11, 6, 2.2);
        if (d <= 0) {
          if (d > -2.2) setPx(base, x, y, 2);
          else {
            const hl = (x < bx - 1 && y < 115);
            setPx(base, x, y, hl ? 1 : (bayer[y & 3][x & 3] < 9.5 ? 2 : 1));
          }
        }
      }
    }
    // Wider bottom flange plate
    for (let y = 120; y <= 133; y++) {
      for (let x = bx - 16; x <= bx + 16; x++) {
        const d = sdRoundBox(x, y, bx, 126.5, 15.5, 6, 2.5);
        if (d <= 0) {
          if (d > -2.3) setPx(base, x, y, 2);
          else if (y <= 124) setPx(base, x, y, bayer[y & 3][x & 3] < 3.5 ? 2 : 1);
          else setPx(base, x, y, bayer[y & 3][x & 3] < 12.2 ? 2 : 1);
        }
      }
    }
    // Small bolt heads on base flange
    for (const dx of [-8, 8]) {
      setPx(base, bx + dx, 123, 2);
      setPx(base, bx + dx + 1, 123, 2);
    }
  }

  // Mist nozzles protruding gently inward on upper inner curve
  const nozzleAngles = [-2.52, -2.05, -1.57, -1.09, -0.62];
  const nozzlePts = nozzleAngles.map((a) => [
    cx + Math.cos(a) * (archR - 9.2),
    archCy + Math.sin(a) * (archR - 9.2),
    a
  ]);
  for (const [nx, ny] of nozzlePts) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          setPx(base, nx + dx, ny + dy, (dx === 0 && dy === 0) ? 1 : 2);
        }
      }
    }
  }

  // Precomputed mist particle pool falling gracefully from arch interior
  const drops = [];
  for (let i = 0; i < 42; i++) {
    const src = nozzlePts[i % nozzlePts.length];
    drops.push({
      sx: src[0] + (hash(i * 11 + 3) - 0.5) * 20,
      sy: src[1] + 5 + hash(i * 7 + 1) * 14,
      spread: (hash(i * 19 + 5) - 0.5) * 26,
      fallDist: 44 + hash(i * 23 + 9) * 44,
      offset: hash(i * 17 + 2),
      kind: i % 5 === 0 ? 2 : (i % 2 === 0 ? 1 : 0),
      swayAmp: 2.0 + hash(i * 13 + 7) * 4.5,
      swayFreq: 1.5 + hash(i * 29 + 4) * 2.0
    });
  }

  // Draw crisp 1-bit droplet/mist wisp (readable on both light & dark preview backgrounds)
  function drawMistDrop(buf, x, y, kind, life) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 44 || xi > 112 || yi < 36 || yi > 128) return;
    if (buf[yi * size + xi] !== 0) return;
    if (kind === 2 && life > 0.12 && life < 0.85) {
      // Crisp small diamond puff: white center + 4 tiny ink cross ticks
      setPx(buf, xi, yi, 1);
      setPx(buf, xi - 1, yi, 2);
      setPx(buf, xi + 1, yi, 2);
      setPx(buf, xi, yi - 1, 2);
      setPx(buf, xi, yi + 1, 2);
    } else if (kind === 1) {
      // Elongated tiny droplet pair
      setPx(buf, xi, yi, 1);
      setPx(buf, xi, yi - 1, 2);
      setPx(buf, xi, yi + 1, 2);
      setPx(buf, xi + 1, yi, 2);
    } else {
      // Fine stipple mist grain dot
      setPx(buf, xi, yi, 2);
      setPx(buf, xi, yi + 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    work.set(base);

    // Subtle animated pulsing spray puffs near the 5 mist nozzles
    for (let i = 0; i < nozzlePts.length; i++) {
      const [nx, ny, a] = nozzlePts[i];
      const pulse = (phase * 2 + i * 0.2) % 1;
      const dist = 4 + pulse * 10;
      const px = nx - Math.cos(a) * dist;
      const py = ny - Math.sin(a) * dist;
      if (pulse < 0.72) {
        drawMistDrop(work, px, py, 2, pulse);
      }
    }

    // Falling cooling mist shower inside the arch
    for (const d of drops) {
      const life = (phase + d.offset) % 1;
      const x = d.sx + d.spread * life + Math.sin(life * Math.PI * 2 * d.swayFreq + d.offset * 6.28) * d.swayAmp;
      const y = d.sy + life * d.fallDist;
      drawMistDrop(work, x, y, d.kind, life);
    }

    // Tiny subtle indicator blink on top control panel
    if ((t % 16) < 8) {
      setPx(work, 78, 25, 2);
      setPx(work, 79, 25, 2);
      setPx(work, 78, 26, 2);
      setPx(work, 79, 26, 2);
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plaza_misting_arch_gate_mono;
},
function(){
const electric_soup_blender_mono = (() => {
  // 加熱調理するスリムスープ家電　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const body = new Uint8Array(size * size);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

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
    const ax = qx > 0 ? qx : 0;
    const ay = qy > 0 ? qy : 0;
    return Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) {
      buf[yi * size + xi] = v;
    }
  }

  // Build static slim soup blender body into `body` (centered horizontally at x=73)
  const cx = 73;

  // Handle on right side (solid dark-edged ergonomic D-handle with inner cutout)
  for (let y = 55; y <= 108; y++) {
    for (let x = 96; x <= 116; x++) {
      const outer = sdRoundBox(x, y, 104, 82, 11.5, 25.0, 5.5);
      const hole = sdRoundBox(x, y, 104, 82, 5.2, 17.5, 2.8);
      if (outer <= 0 && hole >= 0) {
        if (outer > -2.3 || hole < 2.2) {
          setPx(body, x, y, 2);
        } else {
          // Crisp brushed stainless highlight along outer curve
          const hl = (x >= 109 && x <= 112);
          setPx(body, x, y, hl ? 1 : (bayer[y & 3][x & 3] < 6.5 ? 2 : 1));
        }
      }
    }
  }

  // Angled pouring spout on upper-left
  for (let y = 52; y <= 70; y++) {
    for (let x = 39; x <= 55; x++) {
      const topY = 52 + (x - 39) * 0.14;
      const botY = 60 + (x - 39) * 0.56;
      if (y >= topY && y <= botY) {
        const edge = (y - topY < 2.2 || botY - y < 2.2 || x < 41.5);
        setPx(body, x, y, edge ? 2 : (y < topY + 4.5 ? 1 : (bayer[y & 3][x & 3] < 4 ? 2 : 1)));
      }
    }
  }

  // Main tall slim pitcher body (slightly tapering toward top for sleek silhouette)
  for (let y = 44; y <= 125; y++) {
    const t = (y - 44) / 81;
    const hw = 25.5 + t * 2.2;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const d = sdRoundBox(x, y, cx, 84.5, hw, 40.5, 6.0);
      if (d > 0) continue;
      if (d > -2.6) {
        setPx(body, x, y, 2);
        continue;
      }
      const nx = (x - cx) / hw; // -1..+1
      const b = bayer[y & 3][x & 3];

      // Dark stepped lid band at top (y=44..54)
      if (y <= 53) {
        if (y === 53) setPx(body, x, y, 2);
        else {
          let dens = 2.0 + (nx + 1) * 2.5;
          if (nx < -0.25 && nx > -0.68) dens = 0;
          setPx(body, x, y, b < dens ? 2 : 1);
        }
        continue;
      }

      // Recessed bottom skirt collar (y=115..125)
      if (y >= 115) {
        if (y === 115) setPx(body, x, y, 2);
        else {
          let dens = 10.5 + (nx + 1) * 1.8;
          if (nx > -0.62 && nx < -0.34) dens = 1.5;
          setPx(body, x, y, b < dens ? 2 : 1);
        }
        continue;
      }

      // Brushed stainless seam band near y=75
      if (y >= 74 && y <= 76) {
        setPx(body, x, y, y === 75 ? 1 : 2);
        continue;
      }

      // Cylindrical body shading: bright snowy ceramic left-front, fine vertical woodcut engraving right
      let dens = 0.0;
      if (nx < -0.62) dens = 2.8;
      else if (nx < -0.18) dens = 0.0; // crisp specular ribbon!
      else if (nx < 0.28) dens = 0.8 + (nx + 0.18) * 3.0;
      else dens = 2.6 + (nx - 0.28) * 8.2;

      // Subtle vertical engraved lines on right curve
      if (nx > 0.48 && (x % 3 === 0) && y % 2 === 0 && d < -3.0) {
        setPx(body, x, y, 2);
        continue;
      }

      // Vertical sleek accent slot vents on lower right body
      if (y >= 87 && y <= 107 && nx > -0.62 && nx < -0.45 && (x === 57 || x === 58)) {
        if (y % 4 !== 0) {
          setPx(body, x, y, 2);
          continue;
        }
      }

      // Subtle embossed horizontal lines near lower collar
      if (y >= 100 && y <= 109 && Math.abs(nx) < 0.56) {
        if (y === 100 || y === 109) {
          setPx(body, x, y, b < 5 ? 2 : 1);
          continue;
        }
      }

      // Small printed dial badge near bottom-center
      if (Math.abs(x - cx) < 10 && y >= 88 && y <= 94) {
        if (y === 88 || y === 94 || Math.abs(x - cx) === 9) {
          setPx(body, x, y, b < 9 ? 2 : 1);
          continue;
        }
      }

      setPx(body, x, y, b < dens ? 2 : 1);
    }
  }

  // Control bezel frame near top front (y=58..69)
  for (let y = 58; y <= 69; y++) {
    for (let x = cx - 14; x <= cx + 14; x++) {
      const d = sdRoundBox(x, y, cx, 63.5, 13.5, 5.2, 2.0);
      if (d <= 0) {
        setPx(body, x, y, d > -2.0 ? 2 : 1);
      }
    }
  }

  // Solid base pedestal feet
  for (let y = 124; y <= 130; y++) {
    for (let x = cx - 26; x <= cx + 26; x++) {
      const d = sdRoundBox(x, y, cx, 127, 25.5, 3.2, 1.5);
      if (d <= 0) {
        setPx(body, x, y, (d > -1.8 || y > 127) ? 2 : (bayer[y & 3][x & 3] < 8 ? 2 : 1));
      }
    }
  }

  // Lid knob + steam vent collar on top
  for (let y = 37; y <= 46; y++) {
    for (let x = cx - 11; x <= cx + 11; x++) {
      const d = sdRoundBox(x, y, cx, 42, 10.5, 4.2, 2.2);
      if (d <= 0) {
        setPx(body, x, y, d > -2.1 ? 2 : (x < cx - 1 ? 1 : (bayer[y & 3][x & 3] < 5 ? 2 : 1)));
      }
    }
  }

  // Crisp rising steam wisp ribbons above lid (pure white core + crisp ink rim)
  function drawSteam(buf, phase) {
    const puffs = [];
    for (let k = 0; k < 5; k++) {
      const u = (phase + k * 0.2) % 1;
      const y = 35 - u * 18;
      const x = cx + 2 + Math.sin(u * Math.PI * 2.2 + phase * Math.PI * 2) * (2.2 + u * 3.8);
      const r = (1 - Math.abs(u - 0.35) * 1.15) * 4.4 + 1.4;
      if (r > 1.4) puffs.push([x, y, r]);
    }
    for (const [px, py, r] of puffs) {
      const ro = r + 1.6;
      const ir = Math.ceil(ro);
      for (let dy = -ir; dy <= ir; dy++) {
        const y = Math.round(py + dy);
        if (y < 14 || y > 37) continue;
        for (let dx = -ir; dx <= ir; dx++) {
          const x = Math.round(px + dx);
          if (dx * dx + dy * dy <= ro * ro && buf[y * size + x] === 0) buf[y * size + x] = 2;
        }
      }
    }
    for (const [px, py, r] of puffs) {
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        const y = Math.round(py + dy);
        if (y < 14 || y > 37) continue;
        for (let dx = -ir; dx <= ir; dx++) {
          const x = Math.round(px + dx);
          if (dx * dx + dy * dy <= r * r) buf[y * size + x] = 1;
        }
      }
    }
    // High tiny steam bubble dot so height stays cleanly ~120px across frames
    const dotY = Math.round(18 + Math.sin(phase * Math.PI * 2) * 1.5);
    const dotX = Math.round(cx + 8 + Math.cos(phase * Math.PI * 2) * 2.0);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) {
          setPx(buf, dotX + dx, dotY + dy, (dx === 0 && dy === 0) ? 1 : 2);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    work.fill(0);

    // Ground cast shadow ellipse (stays anchored while pitcher vibrates gently!)
    for (let y = 130; y <= 138; y++) {
      const dy = (y - 134) / 3.8;
      for (let x = 44; x <= 104; x++) {
        const dx = (x - cx) / 29;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 13.5) {
          setPx(work, x, y, 2);
        }
      }
    }

    // Subtle mechanical stirring micro-vibration (±1px horizontal buzz!)
    const buzzX = (t % 8 === 1 || t % 8 === 5) ? 1 : (t % 8 === 3 ? -1 : 0);
    for (let y = 35; y <= 131; y++) {
      const row = y * size;
      for (let x = 36; x <= 120; x++) {
        const v = body[row + x];
        if (v !== 0) {
          const dx = x + buzzX;
          if (dx >= 4 && dx < size - 4) work[row + dx] = v;
        }
      }
    }

    // Animated blue indicator light bars on the upper control screen (inverted blink cycle)
    const activeIdx = Math.floor(t / 12) % 3;
    for (let i = 0; i < 3; i++) {
      const bx = cx - 8 + i * 7 + buzzX;
      const lit = (i === activeIdx);
      for (let y = 62; y <= 65; y++) {
        for (let x = bx; x <= bx + 4; x++) {
          if (lit) setPx(work, x, y, (x === bx || x === bx + 4 || y === 62 || y === 65) ? 2 : 1);
          else setPx(work, x, y, 2);
        }
      }
    }

    // Rising gentle steam curls
    drawSteam(work, (phase * 2) % 1);

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_soup_blender_mono;
},
function(){
const mikan_daifuku_half_mono = (() => {
  // みかん丸ごとの断面フルーツ大福　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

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

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) {
      buf[yi * size + xi] = v;
    }
  }

  function drawSparkle(buf, cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, cx + i, cy, 2);
      setPx(buf, cx, cy + i, 2);
    }
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        if (Math.abs(i) + Math.abs(j) <= 1) setPx(buf, cx + i, cy + j, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      setPx(buf, cx + i, cy, 1);
      setPx(buf, cx, cy + i, 1);
    }
    setPx(buf, cx, cy, 1);
  }

  // Deterministic sparkle glint positions over juicy mikan segments
  const glints = [
    [-12, -11, 0],
    [14, -6, 12],
    [-6, 15, 24],
    [10, 12, 36]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    work.fill(0);

    // Gentle soft mochi squish-bounce (keeps span ~118-124px = 76-80%!)
    const bounce = Math.sin(phase) * 0.5 + 0.5;
    const sx = 1.0 + Math.sin(phase) * 0.032;
    const sy = 1.0 - Math.sin(phase) * 0.028;

    const cx = 78;
    const baseY = 128;
    const rxOuter = 59 * sx;
    const ryOuter = 55 * sy;
    const cy = baseY - ryOuter;

    // Ground cast shadow ellipse under the round daifuku
    for (let y = 124; y <= 137; y++) {
      const dy = (y - 130.5) / 5.5;
      const w = 48 * sx;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const dx = (x - cx) / w;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 14.5) {
          setPx(work, x, y, 2);
        }
      }
    }

    const rAn = 41.5; // thin white bean-paste boundary
    const rMikan = 34.0; // juicy mikan cross-section

    const minX = Math.max(4, Math.floor(cx - rxOuter - 3));
    const maxX = Math.min(size - 5, Math.ceil(cx + rxOuter + 3));
    const minY = Math.max(4, Math.floor(cy - ryOuter - 4));
    const maxY = Math.min(size - 5, Math.ceil(cy + ryOuter + 2));

    for (let y = minY; y <= maxY; y++) {
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) / rxOuter;
        const ny = (y - cy) / ryOuter;
        const dOut = Math.sqrt(nx * nx + ny * ny);
        if (dOut > 1.0) continue;

        const b = bayer[y & 3][x & 3];
        // Crisp 2.6px ink outer contour
        if (dOut > 0.953) {
          work[row + x] = 2;
          continue;
        }

        // Cute small folded mochi dimple notch on upper-left edge
        const notchD = Math.hypot((x - (cx - 46 * sx)), (y - (cy - 30 * sy)));
        if (notchD < 4.5 && notchD > 2.2) {
          work[row + x] = 2;
          continue;
        }

        // Normalized radial coordinates inside the cut face
        const fx = (x - cx) / sx;
        const fy = (y - (cy + 3 * sy)) / sy;
        const r = Math.sqrt(fx * fx + fy * fy);

        if (r > rAn) {
          // Pillowy snowy-white outer mochi dough
          const v = (y - (cy - ryOuter)) / (ryOuter * 2);
          let dens = 0.0;
          // Soft bottom/right shadow bevel like sugarcube
          if (v > 0.65) dens += (v - 0.65) * 14.0;
          if (nx > 0.45 && dOut > 0.72) dens += (nx - 0.45) * 6.5;
          if (dOut > 0.88 && v > 0.35) dens += 3.2;
          // Subtle inner cut rim shadow ring right around bean paste
          if (r < rAn + 2.4) dens = 13.0;
          work[row + x] = b < dens ? 2 : 1;
        } else if (r > rMikan) {
          // Delicate smooth white bean-paste (shiro-an) halo
          let dens = 1.6 + (r - rMikan) * 0.35;
          if (r > rAn - 1.5) dens = 9.0;
          if (r < rMikan + 1.8) dens = 14.5; // crisp edge hugging mikan
          else if (hash2(x >> 1, y >> 1) > 0.88) dens += 3.0;
          work[row + x] = b < dens ? 2 : 1;
        } else {
          // Vibrant central mikan orange wheel divided into 8 juicy segments
          const ang = Math.atan2(fy, fx) + 0.16;
          const seg = 8;
          const aMod = ((ang + Math.PI * 2) % (Math.PI * 2 / seg));
          const spokeDist = Math.abs(aMod - Math.PI / seg) * r;
          const edgeSpoke = Math.min(aMod, Math.PI * 2 / seg - aMod) * r;

          // Center white pith star
          if (r < 4.5 + Math.cos(ang * seg) * 1.4) {
            work[row + x] = r < 1.3 ? 1 : (b < 2.2 ? 2 : 1);
            continue;
          }
          // Outer mikan white pith rind ring
          if (r > rMikan - 2.3) {
            work[row + x] = 1;
            continue;
          }
          // Crisp radial white pith membrane spokes separating the 8 segments
          if (edgeSpoke < 1.35) {
            work[row + x] = 1;
            continue;
          }
          // Subtle dark membrane seam flanking each spoke for graphic contrast
          if (edgeSpoke < 2.1) {
            work[row + x] = 2;
            continue;
          }

          // Juicy mikan citrus pulp vesicles: rich mid-tone Bayer + radial droplet glints
          const radN = r / rMikan;
          const ves = Math.sin(r * 1.25) * Math.cos(spokeDist * 1.05);
          let dens = 8.4 + radN * 2.2;
          // Sunlit upper-left segments slightly brighter!
          if (fx + fy < -8) dens -= 2.2;
          if (fx + fy > 12) dens += 2.0;
          // Crisp bright pulp vesicle beads inside each slice
          if (ves > 0.56) dens -= 6.5;
          else if (ves < -0.58) dens += 2.8;
          // Subtle woodcut contour rings inside juice flesh
          if (Math.abs(radN - 0.52) < 0.045 && (x + y) % 3 === 0) dens = 14.0;
          work[row + x] = b < dens ? 2 : 1;
        }
      }
    }

    // Crisp juicy sparkles twinkling across the cut mikan face
    for (const [gx, gy, off] of glints) {
      const local = (t - off + 48) % 48;
      if (local < 10) {
        const p = local < 5 ? local / 5 : (10 - local) / 5;
        const r = Math.round(p * 4.5);
        if (r >= 2) drawSparkle(work, cx + gx * sx, cy + 3 * sy + gy * sy, r);
      }
    }

    // Small playful mochi sheen crescent highlight on upper-left outer rim
    const hlX = cx - 28 * sx;
    const hlY = cy - 41 * sy + bounce * 0.5;
    for (let k = -4; k <= 4; k++) {
      setPx(work, hlX + k, hlY - Math.round(Math.cos(k * 0.35) * 2), 1);
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mikan_daifuku_half_mono;
}
]);
