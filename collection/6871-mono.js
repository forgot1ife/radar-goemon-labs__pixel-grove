window.pixelBatch("6871-mono",[
function(){
const wooden_balance_tower_mono = (() => {
  // 抜き取る木製バランス積み木塔　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 paper white, 2 ink black
  const lowerBuf = new Uint8Array(S * S);
  const frameBuf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) & 255;
  }

  function plot(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) {
      buf[yi * S + xi] = v;
    }
  }

  function drawLine(buf, x0, y0, x1, y1, v) {
    let a = Math.round(x0), b = Math.round(y0);
    const c = Math.round(x1), d = Math.round(y1);
    const dx = Math.abs(c - a), dy = Math.abs(d - b);
    const sx = a < c ? 1 : -1, sy = b < d ? 1 : -1;
    let err = dx - dy;
    while (true) {
      plot(buf, a, b, v);
      if (a === c && b === d) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; a += sx; }
      if (e2 < dx) { err += dx; b += sy; }
    }
  }

  function fillQuad(buf, pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < 4; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(6, Math.floor(minY));
    const y1 = Math.min(S - 7, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = 3; i < 4; j = i++) {
        const xi = pts[i][0], yi = pts[i][1];
        const xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(xi + ((y + 0.5) - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(6, Math.ceil(xs[k] - 0.5));
        const x1 = Math.min(S - 7, Math.floor(xs[k + 1] + 0.5));
        for (let x = x0; x <= x1; x++) {
          const v = fn(x, y);
          if (v) buf[y * S + x] = v;
        }
      }
    }
  }

  // Isometric basis: u right-down, v left-down, z upward
  const UX = 1, UY = 0.46;
  const VX = -1, VY = 0.46;
  const BW = 10.6;
  const BL = 31.8;
  const BH = 10.4;
  const TIERS = 9;
  const baseCX = 72;
  const baseCY = 122;

  function iso(cx, cy, u, v, z) {
    return [cx + u * UX + v * VX, cy + u * UY + v * VY - z];
  }

  function drawBlock(buf, cx, cy, u0, u1, v0, v1, z0, z1, orient, tid, idx, isPulled, drawTop) {
    const p000 = iso(cx, cy, u0, v0, z0);
    const p100 = iso(cx, cy, u1, v0, z0);
    const p010 = iso(cx, cy, u0, v1, z0);
    const p110 = iso(cx, cy, u1, v1, z0);
    const p001 = iso(cx, cy, u0, v0, z1);
    const p101 = iso(cx, cy, u1, v0, z1);
    const p011 = iso(cx, cy, u0, v1, z1);
    const p111 = iso(cx, cy, u1, v1, z1);
    const seed = tid * 29 + idx * 17;

    // Left-front face (airy woodcut shading: 15-32% density with wood grain)
    fillQuad(buf, [p011, p111, p110, p010], (x, y) => {
      const topSlope = p011[1] + (x - p011[0]) * UY;
      const ly = y - topSlope;
      if (ly < 1.2) return 2;
      if (ly < 2.8) return 1; // crisp sunlit bevel
      if (y > p010[1] + (x - p010[0]) * UY - 1.0) return 2;
      if (orient === 0) {
        // End-grain concentric curve marks
        const mx = (p011[0] + p110[0]) * 0.5;
        const my = (p011[1] + p110[1]) * 0.5;
        const ring = Math.hypot((x - mx) * 0.75, y - my);
        if (Math.abs(ring - 3.0) < 0.65 || ring < 1.1) return 2;
        return bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
      } else {
        // Long side wood grain with subtle Bayer tone
        const wave = Math.sin((y - topSlope) * 0.95 + Math.sin(x * 0.14 + seed) * 1.1);
        let d = isPulled ? 1.8 : 2.6;
        if (ly < 4.2 && !isPulled) d += 2.2;
        if (wave > 0.74) d += 7.5;
        if ((hash2(x >> 1, y + seed) & 31) === 0) d += 5.0;
        return bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    });

    // Right-front face (classic balanced mid-dark woodcut hatching: 48-72% density)
    fillQuad(buf, [p111, p101, p100, p110], (x, y) => {
      const topSlope = p111[1] - (x - p111[0]) * UY;
      const ly = y - topSlope;
      if (ly < 1.2) return 2;
      if (ly < 2.6) return 1; // thin reflected lip
      if (orient === 1) {
        // Shaded end grain with tighter hatch
        const mx = (p111[0] + p100[0]) * 0.5;
        const my = (p111[1] + p100[1]) * 0.5;
        const ring = Math.hypot((x - mx) * 0.8, y - my);
        if (Math.abs(ring - 2.6) < 0.7) return 2;
        const d = ((x + y) % 3 === 0) ? 12.0 : 6.8;
        return bayer[y & 3][x & 3] < d ? 2 : 1;
      } else {
        // Long shaded face with engraved diagonal hatching & grain streaks
        const hatch = ((x - y * 2 + seed) % 5 === 0);
        const grain = Math.sin(ly * 0.85 + Math.sin(x * 0.12 + seed) * 0.9) > 0.72;
        let d = isPulled ? 5.2 : 6.6;
        if (hatch) d += 3.2;
        if (grain) d += 2.8;
        if (ly > BH - 2.4) d += 2.2;
        return bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    });

    // Top face (crisp snowy paper-white with delicate curved wood grain lines)
    if (drawTop) {
      fillQuad(buf, [p001, p101, p111, p011], (x, y) => {
        const gCoord = orient === 0
          ? ((y - p001[1]) - (x - p001[0]) * UY) * 0.9 + Math.sin(x * 0.11 + seed) * 1.4
          : ((y - p001[1]) + (x - p001[0]) * UY) * 0.9 + Math.sin(y * 0.15 + seed) * 1.3;
        const grainLine = Math.abs((gCoord % 4.6) - 2.3) < 0.42;
        const speck = (hash2(x + seed, y >> 1) & 63) === 0;
        if (grainLine && ((x + y + seed) % 5 !== 0)) return 2;
        if (speck) return 2;
        return 1;
      });
      drawLine(buf, p001[0], p001[1], p101[0], p101[1], 1);
      drawLine(buf, p001[0], p001[1], p011[0], p011[1], 1);
      drawLine(buf, p011[0], p011[1], p111[0], p111[1], 1);
    }

    // Crisp recessed ink seams separating blocks & courses
    drawLine(buf, p011[0], p011[1], p111[0], p111[1], 2);
    drawLine(buf, p111[0], p111[1], p101[0], p101[1], 2);
    drawLine(buf, p111[0], p111[1], p110[0], p110[1], 2);
    drawLine(buf, p010[0], p010[1], p110[0], p110[1], 2);
    drawLine(buf, p110[0], p110[1], p100[0], p100[1], 2);
    drawLine(buf, p011[0], p011[1], p010[0], p010[1], 2);
    drawLine(buf, p101[0], p101[1], p100[0], p100[1], 2);
    // Double vertical weight at right edge for hand-engraved line feel
    drawLine(buf, p101[0] + 1, p101[1], p100[0] + 1, p100[1], 2);
    if (drawTop) {
      drawLine(buf, p001[0], p001[1] - 1, p101[0], p101[1] - 1, 2);
      drawLine(buf, p001[0], p001[1] - 1, p011[0], p011[1] - 1, 2);
    }
  }

  function sparkle(buf, cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(buf, cx + i, cy, 2);
      plot(buf, cx, cy + i, 2);
    }
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) plot(buf, cx + i, cy + j, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(buf, cx + i, cy, 1);
      plot(buf, cx, cy + i, 1);
    }
    plot(buf, cx, cy, 1);
  }

  // Pre-bake static lower 4 tiers (tiers 0..3)
  for (let tier = 0; tier < 4; tier++) {
    const orient = tier % 2;
    const z0 = tier * BH;
    const z1 = z0 + BH;
    if (orient === 0) {
      for (let idx = 0; idx < 3; idx++) {
        const v0 = -BL * 0.5 + idx * BW;
        drawBlock(lowerBuf, baseCX, baseCY, -BL * 0.5, BL * 0.5, v0, v0 + BW, z0, z1, orient, tier, idx, false, false);
      }
    } else {
      for (let idx = 0; idx < 3; idx++) {
        const u0 = -BL * 0.5 + idx * BW;
        drawBlock(lowerBuf, baseCX, baseCY, u0, u0 + BW, -BL * 0.5, BL * 0.5, z0, z1, orient, tier, idx, false, false);
      }
    }
  }

  function addOuterInk(buf, thickBottom) {
    outlineSrc.set(buf);
    const minY = 5, maxY = S - 6;
    for (let y = minY; y <= maxY; y++) {
      const row = y * S;
      const deep = thickBottom && y > 102;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          buf[i] = 2;
        } else if (deep && (outlineSrc[i - S * 2] || outlineSrc[i - 2] || outlineSrc[i + 2])) {
          buf[i] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48;
    frameBuf.set(lowerBuf);

    // Smooth ease-out slide cycle for tier 4 center block
    let pull = 0;
    if (ph < 0.35) {
      const s = ph / 0.35;
      pull = s * s * (3 - 2 * s);
    } else if (ph < 0.55) {
      pull = 1;
    } else if (ph < 0.90) {
      const s = (ph - 0.55) / 0.35;
      pull = 1 - s * s * (3 - 2 * s);
    }
    const slideDist = pull * 21.0;
    const wobble = Math.sin(ph * Math.PI * 6) * pull * 2.2;

    // Tier 4: back block (0), recessed dark slot + pulled center block (1), front block (2)
    {
      const tier = 4;
      const z0 = tier * BH, z1 = z0 + BH;
      const w4 = wobble * 0.14;
      const cx = baseCX + w4;
      drawBlock(frameBuf, cx, baseCY, -BL * 0.5, BL * 0.5, -BL * 0.5, -BL * 0.5 + BW, z0, z1, 0, tier, 0, false, false);
      // Dark interior slot shadow when center block slides out
      if (pull > 0.08) {
        const s0 = iso(cx, baseCY, BL * 0.5, -BL * 0.5 + BW, z1);
        const s1 = iso(cx, baseCY, BL * 0.5, -BL * 0.5 + 2 * BW, z1);
        const s2 = iso(cx, baseCY, BL * 0.5, -BL * 0.5 + 2 * BW, z0);
        const s3 = iso(cx, baseCY, BL * 0.5, -BL * 0.5 + BW, z0);
        fillQuad(frameBuf, [s0, s1, s2, s3], () => 2);
      }
      drawBlock(frameBuf, cx, baseCY, -BL * 0.5 + slideDist, BL * 0.5 + slideDist, -BL * 0.5 + BW, -BL * 0.5 + 2 * BW, z0, z1, 0, tier, 1, pull > 0.1, pull > 0.14);
      drawBlock(frameBuf, cx, baseCY, -BL * 0.5, BL * 0.5, -BL * 0.5 + 2 * BW, BL * 0.5, z0, z1, 0, tier, 2, false, false);
    }

    // Upper tiers 5..8 wobble subtly
    for (let tier = 5; tier < TIERS; tier++) {
      const orient = tier % 2;
      const z0 = tier * BH, z1 = z0 + BH;
      const cx = baseCX + wobble * ((tier - 4) / 4);
      const isTop = tier === TIERS - 1;
      if (orient === 0) {
        for (let idx = 0; idx < 3; idx++) {
          const v0 = -BL * 0.5 + idx * BW;
          drawBlock(frameBuf, cx, baseCY, -BL * 0.5, BL * 0.5, v0, v0 + BW, z0, z1, orient, tier, idx, false, isTop);
        }
      } else {
        for (let idx = 0; idx < 3; idx++) {
          const u0 = -BL * 0.5 + idx * BW;
          drawBlock(frameBuf, cx, baseCY, u0, u0 + BW, -BL * 0.5, BL * 0.5, z0, z1, orient, tier, idx, false, isTop);
        }
      }
    }

    // Crisp woodcut motion ticks & black-halo sparkle when block extends
    if (pull > 0.42) {
      const mx = Math.round(baseCX + BL * 0.5 + slideDist + 10);
      const my = Math.round(baseCY + BL * 0.5 * UY - 4.5 * BH - 3);
      if (mx < 143) {
        drawLine(frameBuf, mx, my, mx + 6, my + 2, 2);
        drawLine(frameBuf, mx, my + 1, mx + 6, my + 3, 1);
        drawLine(frameBuf, mx + 1, my + 8, mx + 5, my + 10, 2);
      }
    }
    if (pull > 0.65) {
      const sx = Math.round(baseCX + 28 + slideDist * 0.35);
      const sy = Math.round(baseCY - 58);
      if (sx < 141) sparkle(frameBuf, sx, sy, pull > 0.85 ? 5 : 3);
    }

    // Subtle tension accent lines near crown on peak wobble
    if (Math.abs(wobble) > 1.25) {
      const side = wobble > 0 ? 1 : -1;
      const wx = Math.round(baseCX + side * 38);
      const wy = 32;
      drawLine(frameBuf, wx, wy, wx + side * 5, wy - 4, 2);
      drawLine(frameBuf, wx + side * 2, wy + 5, wx + side * 7, wy + 6, 2);
    }

    addOuterInk(frameBuf, true);

    for (let i = 0; i < S * S; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_balance_tower_mono;
},
function(){
const colored_wax_crayon_box_mono = (() => {
  // 六色のクレヨンが並ぶ小さな紙箱　12fps・36コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const backBuf = new Uint8Array(S * S);
  const frontMask = new Uint8Array(S * S);
  const frameBuf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  function plot(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function fillPoly(buf, pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(6, Math.floor(minY));
    const y1 = Math.min(S - 7, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(xi + ((y + 0.5) - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(6, Math.ceil(xs[k] - 0.5));
        const x1 = Math.min(S - 7, Math.floor(xs[k + 1] + 0.5));
        for (let x = x0; x <= x1; x++) {
          const v = fn(x, y);
          if (v) buf[y * S + x] = v;
        }
      }
    }
  }

  const boxX = 22;
  const boxW = 112;
  const boxTop = 76;
  const boxBot = 134;

  // Pre-bake open back cardboard flap and deep pocket wall
  fillPoly(backBuf, [
    [boxX + 3, boxTop + 4],
    [boxX + 9, 44],
    [boxX + boxW - 9, 44],
    [boxX + boxW - 3, boxTop + 4]
  ], (x, y) => {
    if (y <= 46 || x <= boxX + 11 || x >= boxX + boxW - 11) return 2;
    if (y <= 49) return 1; // crisp top bevel edge
    if (y > 58) return bayer[y & 3][x & 3] < 13 ? 2 : 1; // dark inner recess
    const d = 1.6 + ((x - boxX) / boxW) * 2.5 + ((y - 49) / 10) * 1.4;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  });

  // Pre-bake front cardboard box face with classic curved ribbon band & "6" badge
  fillPoly(frontMask, [
    [boxX, boxTop],
    [boxX + 29, boxTop],
    [boxX + 35, boxTop + 11],
    [boxX + boxW - 35, boxTop + 11],
    [boxX + boxW - 29, boxTop],
    [boxX + boxW, boxTop],
    [boxX + boxW, boxBot],
    [boxX, boxBot]
  ], (x, y) => {
    const lx = x - boxX;
    const rimY = (lx > 32 && lx < boxW - 32) ? boxTop + 11 : boxTop;
    const nearDip = (lx >= 28 && lx <= 36) || (lx >= boxW - 36 && lx <= boxW - 28);
    // Outer ink seam
    if (x <= boxX + 2 || x >= boxX + boxW - 2 || y >= boxBot - 2) return 2;
    if (y <= rimY + 2 && (!nearDip || Math.abs(y - (rimY)) <= 2)) return 2;
    // Left vertical crease highlight, right fold shadow
    if (lx <= 6) return 1;
    if (lx >= boxW - 10) return bayer[y & 3][x & 3] < 8.2 ? 2 : 1;
    // Bright top lip under cutout rim
    if (y <= rimY + 5 && lx > 34 && lx < boxW - 34) return 1;
    // Center cream badge showing "6" and six tiny swatch dots
    const bx0 = boxX + 41, bx1 = boxX + 71, by0 = 92, by1 = 109;
    if (x >= bx0 && x <= bx1 && y >= by0 && y <= by1) {
      if (x === bx0 || x === bx1 || y === by0 || y === by1) return 2;
      if (x === bx0 + 1 || x === bx1 - 1 || y === by0 + 1 || y === by1 - 1) return 1;
      // Six crisp swatch dots along bottom of badge with clear 1px gap
      for (let i = 0; i < 6; i++) {
        const dx = bx0 + 5 + i * 4;
        if (x >= dx && x <= dx + 1 && y >= 104 && y <= 105) {
          return (i === 2 && x === dx && y === 104) ? 1 : 2;
        }
      }
      // Crisp engraved numeral "6" centered in badge
      const nx = x - (bx0 + 12), ny = y - (by0 + 3);
      const glyph = [
        ".####.",
        "##..#.",
        "##....",
        "#####.",
        "##..##",
        "##..##",
        ".####."
      ];
      if (ny >= 0 && ny < glyph.length && nx >= 0 && nx < 6 && glyph[ny][nx] === "#") return 2;
      return 1;
    }
    // Classic sweeping curved dark decorative sash across lower box front
    const wave = Math.sin((lx / boxW) * Math.PI * 2) * 5.0;
    const gy = 109 + wave;
    if (y >= gy && y <= gy + 17) {
      if (y < gy + 2 || y > gy + 15) return 2;
      if (y < gy + 4) return 1; // crisp decorative white piping
      // Decorative side medallion dots on sash
      if (Math.hypot(x - (boxX + 24), y - (gy + 9)) < 3.0) return 1;
      if (Math.hypot(x - (boxX + boxW - 24), y - (gy + 9)) < 3.0) return 1;
      // Classic engraving parallel horizontal hatching inside band
      return ((y % 2 === 0) || bayer[y & 3][x & 3] < 11.5) ? 2 : 1;
    }
    // Box front paper surface: airy warm stipple engraving
    if (y >= boxBot - 6) return bayer[y & 3][x & 3] < 7.5 ? 2 : 1;
    const d = 0.8 + (lx / boxW) * 2.1 + ((y - boxTop) / 58) * 0.9;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  });

  // Six distinct monochrome crayon textures (Red, Orange, Yellow, Green, Blue, Purple)
  function crayonPixel(kind, u, x, y, isTip) {
    // u in [-1, 1] across cylinder
    if (u < -0.58 && u > -0.82 && (!isTip || (y & 1) === 0)) return 1; // crisp specular highlight
    if (kind === 0) {
      // Red: rich mid-dark cross-hatch
      if (isTip) return bayer[y & 3][x & 3] < 10 ? 2 : 1;
      return ((x + y) % 3 === 0 || (x - y + 40) % 4 === 0 || u > 0.35) ? 2 : 1;
    }
    if (kind === 1) {
      // Orange: lively diagonal hatching
      if (isTip) return bayer[y & 3][x & 3] < 6.5 ? 2 : 1;
      return ((x + y) % 4 === 0 || (u > 0.55 && (y & 1) === 0)) ? 2 : 1;
    }
    if (kind === 2) {
      // Yellow: bright airy paper-white with fine stipple
      if (isTip) return bayer[y & 3][x & 3] < 2.2 ? 2 : 1;
      return (u > 0.65 || bayer[y & 3][x & 3] < 1.8) ? 2 : 1;
    }
    if (kind === 3) {
      // Green: balanced checkerboard / Bayer tone
      if (isTip) return bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
      const d = 7.0 + u * 3.5;
      return bayer[y & 3][x & 3] < d ? 2 : 1;
    }
    if (kind === 4) {
      // Blue: crisp horizontal engraving lines + deeper tone
      if (isTip) return bayer[y & 3][x & 3] < 11.5 ? 2 : 1;
      return ((y % 2 === 0 && u > -0.45) || bayer[y & 3][x & 3] < 9.0 + u * 4) ? 2 : 1;
    }
    // Purple: balanced woodcut cross-hatch with crisp highlight streak
    if (isTip) return bayer[y & 3][x & 3] < 10.2 ? 2 : 1;
    return (((x + y) % 3 === 0) || ((x - y + 40) % 4 === 0) || u > 0.45) ? 2 : 1;
  }

  function drawCrayon(cx, shoulderY, halfW, kind) {
    const tipH = 22;
    const tipTop = shoulderY - tipH;
    // Tapered wax cone tip
    for (let dy = 0; dy < tipH; dy++) {
      const t = dy / tipH;
      const hw = 1.6 + t * (halfW - 1.6);
      const y = tipTop + dy;
      const x0 = Math.round(cx - hw);
      const x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        if (x === x0 || x === x1 || dy === 0) {
          plot(frameBuf, x, y, 2);
        } else {
          const u = (x - cx) / Math.max(1, hw);
          plot(frameBuf, x, y, crayonPixel(kind, u, x, y, true));
        }
      }
    }
    // Wax shoulder collar
    for (let dy = 0; dy <= 5; dy++) {
      const y = shoulderY + dy;
      const x0 = Math.round(cx - halfW);
      const x1 = Math.round(cx + halfW);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / halfW;
        if (x === x0 || x === x1 || dy === 0 || dy === 5) plot(frameBuf, x, y, 2);
        else plot(frameBuf, x, y, crayonPixel(kind, u, x, y, true));
      }
    }
    // Paper wrapper body (extends behind front cutout)
    for (let dy = 6; dy <= 34; dy++) {
      const y = shoulderY + dy;
      if (y > boxTop + 20) break;
      const x0 = Math.round(cx - halfW);
      const x1 = Math.round(cx + halfW);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / halfW;
        if (x === x0 || x === x1 || x === x0 + 1 || x === x1 - 1) {
          plot(frameBuf, x, y, 2);
        } else if (dy >= 9 && dy <= 12) {
          // Bold dark wrapper stripe band
          plot(frameBuf, x, y, 2);
        } else if (dy >= 13 && dy <= 16) {
          // Crisp bright paper accent strip with wavy ink border
          plot(frameBuf, x, y, dy === 16 ? 2 : 1);
        } else if (dy >= 19 && dy <= 21 && Math.abs(u) < 0.55) {
          // Oval brand mark on wrapper
          plot(frameBuf, x, y, (dy === 20 && Math.abs(u) < 0.3) ? 1 : 2);
        } else {
          plot(frameBuf, x, y, crayonPixel(kind, u, x, y, false));
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(frameBuf, cx + i, cy, 2);
      plot(frameBuf, cx, cy + i, 2);
    }
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(frameBuf, cx + i, cy + j, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(frameBuf, cx + i, cy, 1);
      plot(frameBuf, cx, cy + i, 1);
    }
    plot(frameBuf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    frameBuf.set(backBuf);

    // 6 bouncing crayons peeking above cardboard rim in staggered wave
    const step = 16.5;
    const startX = boxX + 14.5;
    for (let i = 0; i < 6; i++) {
      const local = (t - i * 6 + 36) % 36;
      let lift = 0;
      if (local < 12) {
        lift = Math.sin((local / 12) * Math.PI) * 18.0;
      }
      const cx = startX + i * step;
      const shoulderY = Math.round(58 - lift);
      drawCrayon(cx, shoulderY, 7.2, i);
      if (lift > 15.0) {
        sparkle(Math.round(cx + 5), Math.max(17, shoulderY - 25), 4);
      }
    }

    // Composite front cardboard box over crayons
    for (let i = 0; i < S * S; i++) {
      if (frontMask[i]) frameBuf[i] = frontMask[i];
    }

    // Thick hand-engraved outer ink border
    outlineSrc.set(frameBuf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      const heavy = y > 110;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          frameBuf[i] = 2;
        } else if (heavy && (outlineSrc[i - S * 2] || outlineSrc[i - 2] || outlineSrc[i + 2])) {
          frameBuf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return colored_wax_crayon_box_mono;
},
function(){
const wooden_bedside_caddy_mono = (() => {
  // 小物が収まる木製サイドテーブル　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const buf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(6, Math.floor(cx - rx - 1));
    const x1 = Math.min(S - 7, Math.ceil(cx + rx + 1));
    const y0 = Math.max(6, Math.floor(cy - ry - 1));
    const y1 = Math.min(S - 7, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const val = fn(u, v, x, y, d2);
          if (val) buf[y * S + x] = val;
        }
      }
    }
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const mr = Math.max(r0, r1) + 1;
    const minX = Math.max(6, Math.floor(Math.min(x0, x1) - mr));
    const maxX = Math.min(S - 7, Math.ceil(Math.max(x0, x1) + mr));
    const minY = Math.max(6, Math.floor(Math.min(y0, y1) - mr));
    const maxY = Math.min(S - 7, Math.ceil(Math.max(y0, y1) + mr));
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const r = r0 + (r1 - r0) * t;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const val = fn(t, side, d / Math.max(0.4, r), x, y);
          if (val) buf[y * S + x] = val;
        }
      }
    }
  }

  function fillQuad(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(6, Math.floor(minY));
    const y1 = Math.min(S - 7, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(xi + ((y + 0.5) - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(6, Math.ceil(xs[k] - 0.5));
        const x1 = Math.min(S - 7, Math.floor(xs[k + 1] + 0.5));
        for (let x = x0; x <= x1; x++) {
          const val = fn(x, y);
          if (val) buf[y * S + x] = val;
        }
      }
    }
  }

  function drawLine(x0, y0, x1, y1, v) {
    let a = Math.round(x0), b = Math.round(y0);
    const c = Math.round(x1), d = Math.round(y1);
    const dx = Math.abs(c - a), dy = Math.abs(d - b);
    const sx = a < c ? 1 : -1, sy = b < d ? 1 : -1;
    let err = dx - dy;
    while (true) {
      plot(a, b, v);
      if (a === c && b === d) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; a += sx; }
      if (e2 < dx) { err += dx; b += sy; }
    }
  }

  function legShade(tt, side, rd, x, y) {
    if (rd > 0.78) return 2; // crisp side ink edge
    if (tt > 0.87) {
      // Gleaming brass ferrule cap
      if (tt < 0.90) return 2;
      return side < 0.1 ? 1 : 2;
    }
    if (tt > 0.77) return 2; // dark walnut foot collar
    if (side < -0.28) return 1; // sunlit left highlight
    if (side > 0.35) return 2; // shadow side
    const d = 5.5 + side * 4.5 + ((x + y) % 3 === 0 ? 2.5 : 0);
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 2.2);
    const bob = Math.sin(ph * 2) > 0.4 ? 1 : 0;
    const cx = 78 + sway;
    const topY = 66 - bob;
    const sheenU = -1.25 + (t / 48) * 2.5;

    // 1. Back center leg (darker engraved tone)
    capsule(cx + 2, topY + 14, cx + 2 + sway * 0.35, 125, 5.2, 3.6, (tt, side, rd, x, y) => {
      if (rd > 0.76 || tt > 0.86) return 2;
      return bayer[y & 3][x & 3] < (side < 0 ? 9.5 : 13.5) ? 2 : 1;
    });

    // 2. Left & right splayed tapered white-oak legs
    capsule(cx - 26, topY + 12, 41 + sway * 0.25, 136, 6.2, 3.9, legShade);
    capsule(cx + 26, topY + 12, 115 + sway * 0.25, 136, 6.2, 3.9, legShade);

    // 3. Recessed under-apron shadow rim
    ellipse(cx, topY + 14, 38, 14, (u, v, x, y) => {
      if (v < 0) return 0;
      return bayer[y & 3][x & 3] < (11.5 + u * 3.0) ? 2 : 1;
    });

    // 4. Beveled tabletop side wall
    ellipse(cx, topY + 8, 52, 21, (u, _v, x, y, d2) => {
      if (d2 > 0.91) return 2;
      if (u < -0.35) return 1;
      const d = 4.2 + u * 7.2 + ((y % 2 === 0 && u > 0.2) ? 2.5 : 0);
      return bayer[y & 3][x & 3] < d ? 2 : 1;
    });

    // 5. Round white-oak tabletop surface with organic wood grain & sweeping sheen
    ellipse(cx, topY, 52, 20.5, (u, v, x, y, d2) => {
      if (d2 > 0.92) return 2;
      if (d2 > 0.84 && v > 0.25) return 1; // crisp white front bevel edge
      // Sweeping diagonal glint band
      if (Math.abs(u - sheenU + v * 0.35) < 0.21) return 1;
      const grain = Math.sin(v * 11.5 + Math.sin(u * 3.6) * 1.35);
      if (Math.abs(grain - 0.72) < 0.14) return 2; // crisp woodcut grain line
      if (grain > 0.82 && bayer[y & 3][x & 3] < 6) return 2;
      const shade = 0.8 + (u + 0.5) * 1.1 + (v > 0 ? v * 0.9 : 0);
      return bayer[y & 3][x & 3] < shade ? 2 : 1;
    });

    // 6. Soft stippled contact shadows under book & mug
    ellipse(cx - 19, topY + 3, 21, 8.5, (_u, _v, x, y) => bayer[y & 3][x & 3] < 9.5 ? 2 : 1);
    ellipse(cx + 22, topY + 3.5, 14, 6.2, (_u, _v, x, y) => bayer[y & 3][x & 3] < 10.5 ? 2 : 1);

    // 7. Tilted hardcover book with white stacked page edges & bookmark ribbon
    const bx = cx - 20, by = topY - 2;
    // Lower cover edge
    fillQuad([[bx - 22, by - 2], [bx + 2, by - 11], [bx + 20, by + 2], [bx - 4, by + 11]], () => 2);
    // Creamy stacked page blocks with fine horizontal ink page lines
    fillQuad([[bx - 20, by - 4], [bx - 4, by + 7], [bx - 4, by + 2], [bx - 20, by - 9]], (_x, y) => (y % 2 === 0 ? 1 : 2));
    fillQuad([[bx - 4, by + 7], [bx + 18, by - 2], [bx + 18, by - 7], [bx - 4, by + 2]], (x, y) => (y % 2 === 0 && (x % 3 !== 0) ? 1 : 2));
    // Peeking bookmark ribbon tassel
    drawLine(bx + 5, by + 3, bx + 6, by + 9, 2);
    drawLine(bx + 6, by + 3, bx + 7, by + 8, 1);
    drawLine(bx + 7, by + 3, bx + 8, by + 8, 2);
    // Upper engraved hardcover with crisp white diamond emblem & balanced cross-hatch
    fillQuad([[bx - 22, by - 9], [bx + 2, by - 18], [bx + 20, by - 5], [bx - 4, by + 4]], (x, y) => {
      const distEdge = Math.abs((x - bx) + (y - (by - 7)) * 1.35);
      if (y === by - 9 || y === by + 4) return 2;
      if (distEdge < 1.8) return 1; // crisp diagonal cover highlight
      // Framed diamond emblem in center
      const dm = Math.abs(x - (bx - 2)) + Math.abs(y - (by - 7));
      if (dm <= 2) return 1;
      if (dm <= 4) return 2;
      // Clean balanced mid-dark engraved cover (not a pitch-black slab)
      return (((x + y) % 3 === 0) || bayer[y & 3][x & 3] < 7.8) ? 2 : 1;
    });
    drawLine(bx - 22, by - 9, bx + 2, by - 18, 2);
    drawLine(bx + 2, by - 18, bx + 20, by - 5, 2);
    drawLine(bx + 20, by - 5, bx - 4, by + 4, 2);
    drawLine(bx - 4, by + 4, bx - 22, by - 9, 2);

    // 8. Cozy ceramic coffee mug on right side
    const mx = cx + 22, my = topY - 2;
    // Rounded ceramic handle
    for (let a = -1.35; a <= 1.35; a += 0.08) {
      const hx1 = mx + 12 + Math.cos(a) * 7.2;
      const hy1 = my - 12 + Math.sin(a) * 7.2;
      ellipse(hx1, hy1, 2.7, 2.7, (_u, v, _x, _y, d2) => (d2 > 0.55 || v > 0.5 ? 2 : 1));
    }
    // Mug cylindrical body (light airy glaze contrasting dark book)
    for (let dy = 0; dy <= 22; dy++) {
      const y = my - dy;
      for (let dx = -11; dx <= 11; dx++) {
        const u = dx / 11;
        let col = 1;
        if (Math.abs(dx) >= 10 || dy === 0) col = 2;
        else if (u < -0.25 && u > -0.68) col = 1; // crisp white vertical highlight
        else if (u > 0.55) col = bayer[y & 3][(mx + dx) & 3] < 10.5 ? 2 : 1;
        else if (u > 0.15) col = bayer[y & 3][(mx + dx) & 3] < 4.5 ? 2 : 1;
        else if (dy <= 3) col = bayer[y & 3][(mx + dx) & 3] < 6.0 ? 2 : 1;
        plot(mx + dx, y, col);
      }
    }
    // Cute subtle band stripe around mug mid-body
    for (let dx = -10; dx <= 10; dx++) {
      plot(mx + dx, my - 12, 2);
      if (dx % 2 === 0) plot(mx + dx, my - 10, 2);
    }
    // Mug rim & dark rich coffee liquid oval
    ellipse(mx, my - 22, 11.4, 4.9, (_u, _v, _x, _y, d2) => (d2 > 0.80 ? 2 : 1));
    ellipse(mx, my - 22, 8.2, 3.1, (u, v) => (u < -0.3 && v < -0.2 ? 1 : 2));

    // 9. Curling black-outlined white steam wisps rising gracefully from mug
    for (let k = 0; k < 2; k++) {
      const sp = ((t / 48) + k * 0.5) % 1;
      for (let seg = 0; seg < 6; seg++) {
        const q = sp + seg * 0.055;
        if (q > 0.96) continue;
        const sy = my - 27 - q * 24;
        const sx = mx - 3 + k * 6 + Math.sin(q * Math.PI * 2.5 + ph + k) * 4.5;
        const rad = q < 0.72 ? 2.2 : 1.5;
        // Black ink halo first
        ellipse(sx, sy, rad + 1.1, rad + 1.1, () => 2);
      }
      for (let seg = 0; seg < 6; seg++) {
        const q = sp + seg * 0.055;
        if (q > 0.96) continue;
        const sy = my - 27 - q * 24;
        const sx = mx - 3 + k * 6 + Math.sin(q * Math.PI * 2.5 + ph + k) * 4.5;
        const rad = q < 0.72 ? 2.0 : 1.3;
        ellipse(sx, sy, rad, rad, () => 1);
      }
    }

    // Thick hand-engraved outer ink border
    outlineSrc.set(buf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      const heavy = y > 108;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          buf[i] = 2;
        } else if (heavy && (outlineSrc[i - S * 2] || outlineSrc[i - 2] || outlineSrc[i + 2])) {
          buf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_bedside_caddy_mono;
},
function(){
const glass_liebig_condenser_mono = (() => {
  // 螺旋管を青い液が流れる冷却器　12fps・36コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const staticBuf = new Uint8Array(S * S);
  const frameBuf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  function plot(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function disc(buf, cx, cy, r, v) {
    const x0 = Math.max(6, Math.floor(cx - r));
    const x1 = Math.min(S - 7, Math.ceil(cx + r));
    const y0 = Math.max(6, Math.floor(cy - r));
    const y1 = Math.min(S - 7, Math.ceil(cy + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) buf[y * S + x] = v;
      }
    }
  }

  function ellipse(buf, cx, cy, rx, ry, fn) {
    const x0 = Math.max(6, Math.floor(cx - rx - 1));
    const x1 = Math.min(S - 7, Math.ceil(cx + rx + 1));
    const y0 = Math.max(6, Math.floor(cy - ry - 1));
    const y1 = Math.min(S - 7, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) {
          const val = fn(u, v, x, y);
          if (val) buf[y * S + x] = val;
        }
      }
    }
  }

  function rectFill(buf, x0, y0, w, h, fn) {
    for (let j = 0; j < h; j++) {
      const y = y0 + j;
      for (let i = 0; i < w; i++) {
        const x = x0 + i;
        const val = fn(i, j, x, y);
        if (val) plot(buf, x, y, val);
      }
    }
  }

  const cx = 78;
  const jTop = 43;
  const jBot = 107;
  const jHW = 26;

  // Pre-bake static glassware: side nozzles, top funnel, stopper, drip stem, outer clear jacket
  // Left lower inlet nozzle
  rectFill(staticBuf, cx - jHW - 20, jBot - 16, 21, 11, (_i, j, x, y) => {
    if (j === 0 || j === 10) return 2;
    if (j === 1 || j === 2 || j === 3) return 1;
    if (j >= 8) return bayer[y & 3][x & 3] < 10 ? 2 : 1;
    return bayer[y & 3][x & 3] < 3.5 ? 2 : 1;
  });
  ellipse(staticBuf, cx - jHW - 20, jBot - 10.5, 4.4, 5.8, (u, _v, x, y) => {
    if (u > 0.65 || u < -0.65) return 2;
    return bayer[y & 3][x & 3] < (u < 0 ? 11 : 4) ? 2 : 1;
  });

  // Right upper outlet nozzle
  rectFill(staticBuf, cx + jHW, jTop + 6, 21, 11, (_i, j, x, y) => {
    if (j === 0 || j === 10) return 2;
    if (j === 1 || j === 2 || j === 3) return 1;
    if (j >= 8) return bayer[y & 3][x & 3] < 10 ? 2 : 1;
    return bayer[y & 3][x & 3] < 3.5 ? 2 : 1;
  });
  ellipse(staticBuf, cx + jHW + 20, jTop + 11.5, 4.4, 5.8, (u, _v, x, y) => {
    if (u > 0.65 || u < -0.65) return 2;
    return bayer[y & 3][x & 3] < (u > 0 ? 9 : 2) ? 2 : 1;
  });

  // Upper glass neck & flared funnel mouth
  rectFill(staticBuf, cx - 11, 26, 22, 16, (i, _j, x, y) => {
    if (i <= 1 || i >= 20) return 2;
    if (i >= 3 && i <= 6) return 1;
    if (i >= 16) return bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
    return bayer[y & 3][x & 3] < 2.5 ? 2 : 1;
  });
  rectFill(staticBuf, cx - 16, 19, 32, 7, (i, j, x, y) => {
    if (i <= 1 || i >= 30 || j === 0 || j === 6) return 2;
    if (j <= 2 || i <= 7) return 1;
    return bayer[y & 3][x & 3] < (i > 22 ? 8 : 2) ? 2 : 1;
  });
  ellipse(staticBuf, cx, 19.5, 15.5, 4.4, (_u, v, x, y) => {
    if (Math.hypot((x - cx) / 15.5, (y - 19.5) / 4.4) > 0.86) return 2;
    return v > 0.15 ? 2 : 1;
  });

  // Dark rubber stopper (dense engraved cross-hatch)
  rectFill(staticBuf, cx - 16, 33, 32, 9, (i, j, x, y) => {
    if (i <= 1 || i >= 30 || j === 0 || j === 8) return 2;
    if (j === 1 || j === 2) return i < 18 ? 1 : 2;
    return (((x + y) % 2 === 0) || i > 18) ? 2 : 1;
  });

  // Lower tapered glass drip stem
  for (let dy = 0; dy <= 14; dy++) {
    const hw = 9.8 - dy * 0.48;
    const y = jBot + 1 + dy;
    const x0 = Math.round(cx - hw);
    const x1 = Math.round(cx + hw);
    for (let x = x0; x <= x1; x++) {
      if (x <= x0 + 1 || x >= x1 - 1) plot(staticBuf, x, y, 2);
      else {
        const u = (x - cx) / Math.max(1, hw);
        if (u < -0.25 && u > -0.7) plot(staticBuf, x, y, 1);
        else plot(staticBuf, x, y, bayer[y & 3][x & 3] < (u > 0.35 ? 10 : 5) ? 2 : 1);
      }
    }
  }

  // Outer wide clear cylindrical jacket
  ellipse(staticBuf, cx, jTop, jHW + 1, 8.2, (_u, v, x, y) => {
    const r = Math.hypot((x - cx) / (jHW + 1), (y - jTop) / 8.2);
    if (r > 0.90) return 2;
    return v < -0.25 ? 1 : (bayer[y & 3][x & 3] < 3.0 ? 2 : 1);
  });
  ellipse(staticBuf, cx, jBot, jHW + 1, 8.2, (_u, v, x, y) => {
    const r = Math.hypot((x - cx) / (jHW + 1), (y - jBot) / 8.2);
    if (r > 0.90) return 2;
    return bayer[y & 3][x & 3] < (v > 0.2 ? 9.5 : 3.5) ? 2 : 1;
  });
  rectFill(staticBuf, cx - jHW, jTop, jHW * 2 + 1, jBot - jTop + 1, (i, _j, x, y) => {
    const u = (i / (jHW * 2)) * 2 - 1;
    if (i <= 1 || i >= jHW * 2 - 1) return 2;
    if (u > -0.78 && u < -0.58) return 1; // crisp left specular bar
    if (Math.abs(u) > 0.78) return bayer[y & 3][x & 3] < (u > 0 ? 11 : 7) ? 2 : 1;
    // Delicate sparse vertical glass engraving glint
    if (u > 0.48 && u < 0.60 && (y % 4 !== 0)) return 1;
    return bayer[y & 3][x & 3] < 1.5 ? 2 : 1;
  });

  // Precompute helical coil samples with crisp breathing room between loops
  const loops = 3.0;
  const steps = 160;
  const coilTop = jTop + 9;
  const coilBot = jBot - 7;
  const coilX = new Float32Array(steps + 1);
  const coilY = new Float32Array(steps + 1);
  const coilFront = new Uint8Array(steps + 1);
  for (let s = 0; s <= steps; s++) {
    const u = s / steps;
    const ang = u * Math.PI * 2 * loops;
    coilX[s] = cx + Math.sin(ang) * 19.5;
    coilY[s] = coilTop + u * (coilBot - coilTop);
    coilFront[s] = Math.cos(ang) >= 0 ? 1 : 0;
  }

  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(frameBuf, cx0 + i, cy0, 2);
      plot(frameBuf, cx0, cy0 + i, 2);
    }
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) plot(frameBuf, cx0 + i, cy0 + j, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(frameBuf, cx0 + i, cy0, 1);
      plot(frameBuf, cx0, cy0 + i, 1);
    }
    plot(frameBuf, cx0, cy0, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36;
    frameBuf.set(staticBuf);

    // Draw crisp slender helical glass coil (pass 0 = back segments, pass 1 = front segments)
    for (let pass = 0; pass < 2; pass++) {
      const wantFront = pass === 1;
      for (let s = 0; s <= steps; s++) {
        if ((coilFront[s] === 1) !== wantFront) continue;
        disc(frameBuf, coilX[s], coilY[s], wantFront ? 4.3 : 3.2, 2);
      }
      for (let s = 0; s <= steps; s++) {
        if ((coilFront[s] === 1) !== wantFront) continue;
        const u = s / steps;
        const d1 = (u - ph + 1) % 1;
        const d2 = (u - (ph + 0.5) + 1) % 1;
        const isLiquid = (d1 < 0.28 || d2 < 0.22);
        const isHead = (d1 < 0.07 || d2 < 0.06);
        const px = coilX[s], py = coilY[s];
        if (wantFront) {
          if (isLiquid) {
            // Flowing liquid pulse framed cleanly inside glass tube walls
            disc(frameBuf, px, py, 2.7, isHead ? 1 : 2);
            plot(frameBuf, px, py - 1.5, 1); // crisp top glass sheen ridge
            if (!isHead && (s & 1) === 0) plot(frameBuf, px - 1, py, 1);
          } else {
            disc(frameBuf, px, py, 2.7, 1);
            plot(frameBuf, px, py + 1.5, 2);
          }
        } else {
          // Recessed back spiral tube with clean separation
          disc(frameBuf, px, py, 1.9, isLiquid ? 2 : 1);
          if (isLiquid && (s % 3 === 0)) plot(frameBuf, px, py, 1);
        }
      }
    }

    // Crisp outer glass specular reflection ribbon overlaid cleanly on jacket edge
    for (let y = jTop + 6; y <= jBot - 5; y++) {
      plot(frameBuf, cx - jHW + 5, y, 1);
      plot(frameBuf, cx - jHW + 6, y, 1);
      if (y % 2 === 0) plot(frameBuf, cx + jHW - 5, y, 2);
    }

    // Bottom droplet forming, falling, and splashing inside safe margin
    if (ph < 0.42) {
      const r = 2.4 + (ph / 0.42) * 2.8;
      disc(frameBuf, cx, 123 + r * 0.4, r + 1.0, 2);
      disc(frameBuf, cx, 123 + r * 0.4, r - 0.6, 1);
      disc(frameBuf, cx + 0.5, 123.5 + r * 0.4, r * 0.5, 2);
    } else if (ph < 0.86) {
      const fd = (ph - 0.42) / 0.44;
      const dy = 124 + fd * 12;
      ellipse(frameBuf, cx, dy, 4.4, 5.2, () => 2);
      ellipse(frameBuf, cx - 1, dy - 1, 2.0, 2.4, () => 1);
    } else {
      const sd = (ph - 0.86) / 0.14;
      const off = Math.round(5 + sd * 5);
      disc(frameBuf, cx - off, 136, 1.8, 2);
      disc(frameBuf, cx + off, 136, 1.8, 2);
      plot(frameBuf, cx - off, 135, 1);
      plot(frameBuf, cx + off, 135, 1);
    }

    // Asynchronous scientific sparkles
    if (t < 12 || (t >= 18 && t < 28)) sparkle(36, 56, (t % 12 < 5) ? 5 : 3);
    if (t >= 10 && t < 26) sparkle(122, 92, (t >= 15 && t < 21) ? 5 : 3);
    if (t >= 26 || t < 6) sparkle(110, 30, 3);

    // Outer hand-engraved ink border
    outlineSrc.set(frameBuf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          frameBuf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_liebig_condenser_mono;
},
function(){
const pocket_gps_tracker_tag_mono = (() => {
  // 青い波を放つ丸い紛失防止タグ　12fps・36コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const tagBuf = new Uint8Array(S * S);
  const frameBuf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  const cx = 78, cy = 80;

  function plot(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function discFn(buf, cx0, cy0, r, fn) {
    const x0 = Math.max(6, Math.floor(cx0 - r - 1));
    const x1 = Math.min(S - 7, Math.ceil(cx0 + r + 1));
    const y0 = Math.max(6, Math.floor(cy0 - r - 1));
    const y1 = Math.min(S - 7, Math.ceil(cy0 + r + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy0) / r;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx0) / r;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const val = fn(u, v, Math.sqrt(d2), x, y);
          if (val >= 0) buf[y * S + x] = val;
        }
      }
    }
  }

  function arcWave(buf, r, thick, a0, a1, dashed) {
    const steps = Math.max(36, Math.ceil(r * 4));
    // Crisp slender ink arc border
    for (let i = 0; i <= steps; i++) {
      if (dashed && ((i >> 2) & 1) === 1) continue;
      const a = a0 + (a1 - a0) * (i / steps);
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let dr = -thick - 0.8; dr <= thick + 0.8; dr += 0.65) {
        plot(buf, cx + ca * (r + dr), cy + sa * (r + dr), 2);
      }
    }
    // Airy bright paper-white wave core
    if (thick >= 0.8) {
      for (let i = 1; i < steps; i++) {
        if (dashed && ((i >> 2) & 1) === 1) continue;
        const a = a0 + (a1 - a0) * (i / steps);
        const ca = Math.cos(a), sa = Math.sin(a);
        for (let dr = -thick + 0.65; dr <= thick - 0.65; dr += 0.65) {
          plot(buf, cx + ca * (r + dr), cy + sa * (r + dr), 1);
        }
      }
    }
  }

  // Pre-bake static smart tag body: top eyelet, brushed chrome bezel, ceramic face
  // Top keyring eyelet (nudged slightly higher for crisp hollow loop)
  discFn(tagBuf, cx, 34, 10.5, (u, v, d, x, y) => {
    if (d < 0.44) return -1; // punch hollow hole
    if (d > 0.80) return 2;
    if (-u - v > 0.35) return 1;
    return bayer[y & 3][x & 3] < (v > 0.35 ? 11 : 4) ? 2 : 1;
  });

  // Outer brushed chrome metallic bezel rim
  discFn(tagBuf, cx, cy, 38.5, (u, v, d, x, y) => {
    if (d > 0.92) return 2;
    const l = -0.60 * u - 0.70 * v;
    if (l > 0.62) return 1;
    if (l > 0.14) return bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
    if (l > -0.35) return bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
    // Lower-right shadow cross-hatch
    return (((x + y) % 3 === 0) || bayer[y & 3][x & 3] < 13.0) ? 2 : 1;
  });

  // Inner bezel seam + domed pearl-white ceramic face
  discFn(tagBuf, cx, cy, 30.8, (u, v, d, x, y) => {
    if (d > 0.93) return 2;
    const nz = Math.sqrt(Math.max(0, 1 - d * d));
    const l = -0.45 * u - 0.52 * v + 0.72 * nz;
    if (d > 0.86 && u + v > 0) return bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
    if (l > 0.68) return 1;
    const shade = (0.68 - l) * 6.8;
    return bayer[y & 3][x & 3] < shade ? 2 : 1;
  });

  // Upper-left crisp white specular crescent on ceramic dome
  for (let i = 0; i <= 40; i++) {
    const a = -Math.PI * 0.82 + (Math.PI * 0.46) * (i / 40);
    const ca = Math.cos(a), sa = Math.sin(a);
    plot(tagBuf, cx + ca * 24, cy + sa * 24, 1);
    plot(tagBuf, cx + ca * 25, cy + sa * 25, 1);
  }
  // Tiny engraved concentric tick marks around upper-right rim for fine product craft
  for (let a = -0.5; a <= 0.5; a += 0.25) {
    plot(tagBuf, cx + Math.cos(a) * 26.5, cy + Math.sin(a) * 26.5, 2);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36;
    frameBuf.fill(0);

    // Expanding wireless search ripple arcs radiating smoothly around tag
    // Two offset waves so outer wave always spans 52..62px radius -> balanced 74%..80% occ!
    for (let k = 0; k < 2; k++) {
      const rp = (ph + k * 0.5) % 1;
      const rr = 42 + rp * 20;
      const gap = 0.30 + rp * 0.14;
      const thick = rp < 0.52 ? 1.55 : 0.95;
      const dashed = rp > 0.72;
      arcWave(frameBuf, rr, thick, -Math.PI * 0.25 + gap, Math.PI * 0.25 - gap, dashed);
      arcWave(frameBuf, rr, thick, Math.PI * 0.25 + gap, Math.PI * 0.75 - gap, dashed);
      arcWave(frameBuf, rr, thick, Math.PI * 0.75 + gap, Math.PI * 1.25 - gap, dashed);
      arcWave(frameBuf, rr, thick, -Math.PI * 0.75 + gap, -Math.PI * 0.25 - gap, dashed);
    }

    // Composite static smart tag over center
    for (let i = 0; i < S * S; i++) {
      if (tagBuf[i]) frameBuf[i] = tagBuf[i];
    }

    // Central pulsing locator pin & concentric signal halo
    const glow = Math.sin(ph * Math.PI * 2);
    const bright = glow > -0.1;
    const pingRing = glow > 0.35;
    if (pingRing) {
      const steps = 48;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        if ((i & 1) === 0 || glow > 0.65) {
          plot(frameBuf, cx + Math.cos(a) * 19.5, cy - 1 + Math.sin(a) * 19.5, 2);
        }
      }
    }

    // Locator pin head + tapered bottom spike
    discFn(frameBuf, cx, cy - 5, 10.2, (u, v, d, x, y) => {
      if (d > 0.86) return 2;
      if (bright) return (-u - v > 0.35 && d > 0.5) ? 1 : 2;
      return bayer[y & 3][x & 3] < ((-u - v > 0.4) ? 8 : 13) ? 2 : 1;
    });
    for (let dy = 0; dy <= 12; dy++) {
      const hw = Math.max(0, 8.2 * (1 - dy / 12));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        plot(frameBuf, x, cy + 3 + dy, (bright || ((x + dy) & 1) === 0) ? 2 : 1);
      }
    }
    // Bright paper-white hole center dot inside pin
    discFn(frameBuf, cx, cy - 5, 4.4, (_u, _v, d) => (d > 0.82 ? 2 : 1));
    // Lower pin shadow indicator dot
    plot(frameBuf, cx, cy + 19, 2);
    plot(frameBuf, cx + 1, cy + 19, 2);
    plot(frameBuf, cx, cy + 20, bright ? 2 : 1);

    // Subtle crisp outer rim outline around tag eyelet/bezel
    outlineSrc.set(frameBuf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S]) {
          frameBuf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pocket_gps_tracker_tag_mono;
},
function(){
const ornate_iron_bollard_mono = (() => {
  // 鎖で繋がる街角の装飾車止め柱　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const buf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.max(6, Math.floor(cx - rx - 1));
    const x1 = Math.min(S - 7, Math.ceil(cx + rx + 1));
    const y0 = Math.max(6, Math.floor(cy - ry - 1));
    const y1 = Math.min(S - 7, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const val = fn(u, v, Math.sqrt(d2), x, y);
          if (val >= 0) buf[y * S + x] = val;
        }
      }
    }
  }

  function drawBollard(cx, baseY, h, sc, glintY) {
    // Stepped octagonal base plinth
    const bw = Math.round(19 * sc);
    for (let dy = -11; dy <= 0; dy++) {
      const y = baseY + dy;
      const hw = dy < -7 ? Math.round(bw * 0.90) : bw;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        if (x === cx - hw || x === cx + hw || dy === 0 || dy === -11 || dy === -7) {
          plot(x, y, 2);
        } else if (dy === -10 || dy === -6) {
          plot(x, y, u < 0.25 ? 1 : 2);
        } else if (u < -0.42) {
          plot(x, y, 1);
        } else if (u > 0.45) {
          plot(x, y, 2);
        } else {
          plot(x, y, bayer[y & 3][x & 3] < (8.5 + u * 5.0) ? 2 : 1);
        }
      }
    }

    // Flared base bell molding
    for (let dy = 0; dy < 15; dy++) {
      const tt = dy / 14;
      const hw = Math.round((9.6 + (1 - tt) * 7.8) * sc);
      const y = baseY - 12 - dy;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const glint = Math.abs(y - glintY) < 3.6 && u < -0.05 && u > -0.68;
        if (x <= cx - hw + 1 || x >= cx + hw - 1) plot(x, y, 2);
        else if (glint || dy === 14) plot(x, y, u < 0.2 ? 1 : 2);
        else if (u < -0.40) plot(x, y, 1);
        else if (u > 0.48) plot(x, y, 2);
        else plot(x, y, bayer[y & 3][x & 3] < (7.5 + u * 6.0) ? 2 : 1);
      }
    }

    // Tapered fluted cast-iron column shaft
    const shaftTop = baseY - h + 32;
    const shaftBot = baseY - 27;
    for (let y = shaftTop; y <= shaftBot; y++) {
      const tt = (y - shaftTop) / Math.max(1, shaftBot - shaftTop);
      const hw = Math.round((7.4 + tt * 3.2) * sc);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const flute = Math.cos(u * Math.PI * 2.5);
        const glint = Math.abs(y - glintY) < 4.4 && u < 0.1 && u > -0.68;
        if (x <= cx - hw + 1 || x >= cx + hw - 1) plot(x, y, 2);
        else if (glint) plot(x, y, 1);
        else if (u < -0.32 && flute > -0.15) plot(x, y, 1);
        else if (flute < -0.48 || u > 0.48) plot(x, y, 2);
        else plot(x, y, bayer[y & 3][x & 3] < (8.5 + u * 5.0 - flute * 3.0) ? 2 : 1);
      }
    }

    // Ornate raised decorative collar rings
    for (const ry of [shaftTop + 4, shaftTop + 17, shaftBot - 4]) {
      const rw = Math.round(11.4 * sc);
      for (let dy = 0; dy <= 4; dy++) {
        const y = ry + dy;
        for (let x = cx - rw; x <= cx + rw; x++) {
          const u = (x - cx) / rw;
          if (dy === 0 || dy === 4 || Math.abs(x - cx) >= rw - 1) plot(x, y, 2);
          else if (dy === 1 || dy === 2) plot(x, y, u < 0.25 ? 1 : 2);
          else plot(x, y, bayer[y & 3][x & 3] < 11 ? 2 : 1);
        }
      }
    }

    // Aged-brass beaded medallion neck band
    const by = shaftTop + 9;
    const bw2 = Math.round(9.8 * sc);
    for (let dy = 0; dy <= 4; dy++) {
      for (let x = cx - bw2; x <= cx + bw2; x++) {
        const u = (x - cx) / bw2;
        if (dy === 0 || dy === 4 || Math.abs(x - cx) >= bw2 - 1) plot(x, by + dy, 2);
        else if ((Math.abs(x - cx) % 4 === 0) && dy === 2) plot(x, by + dy, 2);
        else plot(x, by + dy, u < 0.4 ? 1 : 2);
      }
    }

    // Round giboshi finial orb perched on top
    const finY = shaftTop - 9;
    ellipse(cx, finY, 11.4 * sc, 12.2 * sc, (u, v, d, x, y) => {
      if (d > 0.88) return 2;
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const l = -0.48 * u - 0.52 * v + 0.70 * nz;
      if (Math.abs(finY + v * 11 - glintY) < 3.8 && u < 0.05 && v < 0.15) return 1;
      if (l > 0.62) return 1;
      if (l < 0.05) return 2;
      return bayer[y & 3][x & 3] < (11.5 - l * 11.5) ? 2 : 1;
    });
    // Lotus peak finial tip
    for (let dy = 0; dy <= 7; dy++) {
      const hw = Math.max(0, (3.2 - dy * 0.45) * sc);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        plot(x, finY - Math.round(12.2 * sc) - dy, x < cx ? 1 : 2);
      }
    }
  }

  function drawChain(x0, y0, x1, y1, sag, swayX, glintT) {
    const links = 9;
    for (let k = 0; k <= links; k++) {
      const u = k / links;
      const arch = 4 * u * (1 - u);
      const px = x0 + (x1 - x0) * u + swayX * arch;
      const py = y0 + (y1 - y0) * u + sag * arch;
      const gl = Math.abs(u - glintT) < 0.14;
      if (k % 2 === 0) {
        // Crisp open interlocking oval link with clear hollow center
        ellipse(px, py, 6.4, 4.6, (_uu, vv, d) => {
          if (d < 0.50) return -1;
          if (d > 0.85 || vv > 0.50) return 2;
          if (gl && vv < 0.12) return 1;
          return vv < -0.10 ? 1 : 2;
        });
      } else {
        // Vertical link turned edge-on
        ellipse(px, py, 2.8, 5.4, (_uu, vv, d) => {
          if (d > 0.78) return 2;
          if (gl && vv < 0.25) return 1;
          return vv < -0.15 ? 1 : 2;
        });
      }
    }
  }

  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, 2);
      plot(cx0, cy0 + i, 2);
    }
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx0 + i, cy0, 1);
      plot(cx0, cy0 + i, 1);
    }
    plot(cx0, cy0, 1);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sag = 29 + Math.sin(ph) * 5.2;
    const swayX = Math.sin(ph + 0.6) * 3.0;
    const glintY = 26 + (t / 48) * 112;
    const chainGlint = t / 48;

    const lx = 37, rx = 119;
    const baseY = 132;
    drawBollard(lx, baseY, 102, 1.0, glintY);
    drawBollard(rx, baseY - 4, 93, 0.94, glintY + 7);

    // Forged attachment lugs gripping both columns
    ellipse(lx + 13, 66, 5.6, 5.6, (_u, v, d) => (d < 0.42 ? -1 : d > 0.80 || v > 0.25 ? 2 : 1));
    ellipse(rx - 12, 68, 5.2, 5.2, (_u, v, d) => (d < 0.42 ? -1 : d > 0.80 || v > 0.25 ? 2 : 1));

    // Draped catenary chain swaying smoothly between posts
    drawChain(lx + 13, 68, rx - 13, 70, sag, swayX, chainGlint);

    // Crisp metallic glints winking on finials & chain belly
    if (t >= 4 && t <= 16) sparkle(lx - 4, 34, (t >= 8 && t <= 12) ? 5 : 3);
    if (t >= 26 && t <= 38) sparkle(rx - 4, 38, (t >= 30 && t <= 34) ? 5 : 3);
    if (t >= 18 && t <= 28) sparkle(78 + Math.round(swayX), Math.round(69 + sag - 3), 3);

    // Outer hand-engraved ink border
    outlineSrc.set(buf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      const heavy = y > 112;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          buf[i] = 2;
        } else if (heavy && (outlineSrc[i - S * 2] || outlineSrc[i - 2] || outlineSrc[i + 2])) {
          buf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ornate_iron_bollard_mono;
},
function(){
const starry_alpine_lake_mono = (() => {
  // 星空を映す静かな高山湖風景　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Rounded card mask with exact 10px transparent margin on all four sides (136px -> 87.2% occ)
  function inCard(x, y) {
    const dx = Math.max(0, Math.abs(x - 77.5) - 52);
    const dy = Math.max(0, Math.abs(y - 77.5) - 52);
    return dx * dx + dy * dy <= 16 * 16;
  }

  const cardMask = new Uint8Array(S * S);
  const isBorder = new Uint8Array(S * S);
  const isInnerRim = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S); // 0 transparent, 1 white, 2 black
  const frameBuf = new Uint8Array(S * S);

  for (let y = 10; y <= 145; y++) {
    for (let x = 10; x <= 145; x++) {
      if (inCard(x, y)) cardMask[y * S + x] = 1;
    }
  }
  for (let y = 10; y <= 145; y++) {
    for (let x = 10; x <= 145; x++) {
      const i = y * S + x;
      if (!cardMask[i]) continue;
      if (!cardMask[i - 1] || !cardMask[i + 1] || !cardMask[i - S] || !cardMask[i + S] ||
          !cardMask[i - 2] || !cardMask[i + 2] || !cardMask[i - S * 2] || !cardMask[i + S * 2]) {
        isBorder[i] = 1;
      } else if (!cardMask[i - 3] || !cardMask[i + 3] || !cardMask[i - S * 3] || !cardMask[i + S * 3]) {
        isInnerRim[i] = 1;
      }
    }
  }

  const shoreY = 86;
  const ridgeMain = new Array(S);
  const ridgeFar = new Array(S);
  const snowSide = new Array(S);
  for (let x = 0; x < S; x++) {
    const p0 = Math.max(0, 24 - Math.abs(x - 22) * 1.48);
    const p1 = Math.max(0, 48 - Math.abs(x - 46) * 1.42);
    const p2 = Math.max(0, 31 - Math.abs(x - 78) * 1.54);
    const p3 = Math.max(0, 44 - Math.abs(x - 108) * 1.38);
    const p4 = Math.max(0, 26 - Math.abs(x - 128) * 1.60);
    ridgeMain[x] = Math.floor(shoreY - Math.max(p0, p1, p2, p3, p4));
    snowSide[x] = (x < 46 || (x > 67 && x < 78) || (x > 89 && x < 108)) ? 1 : 0;

    const f1 = Math.max(0, 28 - Math.abs(x - 64) * 0.88);
    const f2 = Math.max(0, 24 - Math.abs(x - 95) * 1.08);
    ridgeFar[x] = Math.floor(shoreY - Math.max(f1, f2));
  }

  // Pre-bake sky base, distant peaks, snow-capped alpine peaks, pines, and rocky foreground corners
  for (let y = 10; y <= 145; y++) {
    for (let x = 10; x <= 145; x++) {
      const i = y * S + x;
      if (!cardMask[i]) continue;
      if (y <= shoreY) {
        // Woodcut starry night sky: dense dark ink top fading gently near horizon
        const frac = (y - 10) / (shoreY - 10);
        let density = 15.8 - frac * 5.8;
        // Faint diagonal Milky Way band of airy white dust stipple
        const mw = Math.abs((x - 78) * 0.65 + (y - 36));
        if (mw < 10.5) density -= (1 - mw / 10.5) * 4.4;
        staticBuf[i] = bayer[y & 3][x & 3] < density ? 2 : 1;
      } else {
        // Lake base (reflections & ripples updated per frame)
        staticBuf[i] = 2;
      }
    }
  }

  // Distant mountain ridge (balanced mid-tone stipple)
  for (let x = 10; x <= 145; x++) {
    const top = ridgeFar[x];
    for (let y = top; y < shoreY; y++) {
      const i = y * S + x;
      if (!cardMask[i]) continue;
      if (y === top) staticBuf[i] = 1;
      else staticBuf[i] = bayer[y & 3][x & 3] < (x < 78 ? 8.5 : 11.5) ? 2 : 1;
    }
  }

  // Dramatic snow-capped hero alpine peaks: crisp white sunlit west, cross-hatched east
  for (let x = 10; x <= 145; x++) {
    const top = ridgeMain[x];
    const isLit = snowSide[x] === 1;
    const snowDepth = 15 + ((x * 5) % 8) + (isLit ? 5 : -2);
    for (let y = top; y < shoreY; y++) {
      const i = y * S + x;
      if (!cardMask[i]) continue;
      const depth = y - top;
      if (depth === 0) {
        staticBuf[i] = isLit ? 1 : 2;
      } else if (depth < snowDepth) {
        if (isLit) {
          // Snowy sunlit slope: snowy white with sparse delicate engraving lines
          staticBuf[i] = ((x + y) % 9 === 0 && depth > 5) ? 2 : 1;
        } else {
          // Shadowed snow face: cool light engraving hatch
          staticBuf[i] = bayer[y & 3][x & 3] < 6.5 ? 2 : 1;
        }
      } else {
        if (isLit) {
          // Rock slope lit side: medium engraved diagonal lines
          staticBuf[i] = (((x - y) % 3 === 0) || bayer[y & 3][x & 3] < 8.0) ? 2 : 1;
        } else {
          // Rock slope deep shadow side: dense woodcut ink hatch
          staticBuf[i] = (((x + y) % 2 === 0) || bayer[y & 3][x & 3] < 13.8) ? 2 : 1;
        }
      }
    }
  }

  // Silhouette pine trees along alpine shoreline
  const PINES = [20, 27, 34, 56, 63, 84, 92, 118, 125, 133];
  for (let p = 0; p < PINES.length; p++) {
    const px = PINES[p];
    const h = 10 + (p % 3) * 3;
    for (let dy = 0; dy < h; dy++) {
      const hw = Math.floor(dy * 0.55);
      for (let dx = -hw; dx <= hw; dx++) {
        const xx = px + dx, yy = shoreY - h + dy;
        if (xx >= 10 && xx <= 145 && yy >= 10 && yy < shoreY && cardMask[yy * S + xx]) {
          staticBuf[yy * S + xx] = (dx === -hw && (dy & 1) === 0) ? 1 : 2;
        }
      }
    }
  }

  // Crescent moon glowing crisp paper-white at upper right
  const moonX = 122, moonY = 30;
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const d1 = Math.hypot(dx, dy);
      const d2 = Math.hypot(dx - 3.6, dy - 1.7);
      if (d1 <= 6.8 && d2 >= 5.6) {
        const xx = moonX + dx, yy = moonY + dy;
        if (cardMask[yy * S + xx]) staticBuf[yy * S + xx] = 1;
      }
    }
  }

  const STARS = [
    [28, 25, 0], [39, 36, 1], [50, 21, 2], [62, 32, 0], [74, 24, 3],
    [87, 28, 1], [100, 21, 0], [116, 25, 2], [126, 40, 1], [24, 46, 0],
    [58, 45, 1], [80, 41, 2], [93, 45, 0], [112, 35, 3], [132, 31, 0],
    [34, 30, 2], [70, 26, 1], [106, 30, 0], [45, 32, 0], [89, 34, 2],
    [122, 50, 1], [31, 56, 0], [72, 49, 1], [98, 52, 0], [131, 55, 2]
  ];

  // Pre-bake foreground dark rocky corner shelves
  const rockMask = new Uint8Array(S * S);
  for (let y = 124; y <= 145; y++) {
    for (let x = 10; x <= 145; x++) {
      const i = y * S + x;
      if (!cardMask[i]) continue;
      const leftRock = x < 39 - (145 - y) * 0.92;
      const rightRock = x > 117 + (145 - y) * 0.92;
      if (leftRock || rightRock) {
        rockMask[i] = (y === 124 || y === 125 || (y < 130 && (x === 29 || x === 127))) ? 1 : 2;
      }
    }
  }

  function plotStar(x, y, big) {
    if (x < 12 || x > 143 || y < 12 || y > shoreY - 2) return;
    if (!cardMask[y * S + x]) return;
    frameBuf[y * S + x] = 1;
    if (big) {
      for (let d = -2; d <= 2; d++) {
        if (cardMask[y * S + (x + d)]) frameBuf[y * S + (x + d)] = 1;
        if (cardMask[(y + d) * S + x]) frameBuf[(y + d) * S + x] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    frameBuf.set(staticBuf);

    // 1. Twinkling asynchronous starfield
    for (let i = 0; i < STARS.length; i++) {
      const [sx, sy, kind] = STARS[i];
      if (sy >= ridgeMain[sx] - 3) continue;
      const tw = Math.sin(ph * (1 + (i & 1)) + i * 1.9);
      if (tw > 0.65 && (kind === 3 || i % 4 === 0)) plotStar(sx, sy, true);
      else if (tw > -0.35 || kind === 3) plotStar(sx, sy, false);
    }

    // 2. Fleeting shooting star across upper sky (frames 8..16)
    if (t >= 8 && t <= 16) {
      const sp = (t - 8) / 8;
      const hx1 = Math.round(30 + sp * 44);
      const hy1 = Math.round(23 + sp * 17);
      for (let k = 0; k < 10; k++) {
        const sx = hx1 - k;
        const sy = hy1 - Math.round(k * 0.4);
        if (cardMask[sy * S + sx] && (k < 5 || (k & 1) === 0)) frameBuf[sy * S + sx] = 1;
      }
    }

    // 3. Mirror alpine lake reflection with woodcut horizontal ripple engraving
    for (let y = shoreY; y <= 145; y++) {
      const dist = y - shoreY;
      const wave = Math.sin(dist * 0.45 - ph * 2) > 0.4 ? 2 : (Math.sin(dist * 0.35 + ph * 2) < -0.55 ? -2 : 0);
      const row = y * S;
      for (let x = 10; x <= 145; x++) {
        const i = row + x;
        if (!cardMask[i]) continue;
        if (dist <= 1) {
          frameBuf[i] = 1; // crisp shoreline water glint line
          continue;
        }
        const rx = Math.max(10, Math.min(145, x + wave));
        const mDepth = Math.floor((shoreY - ridgeMain[rx]) * 0.78);
        let col = 2;
        if (dist < mDepth) {
          const tip = mDepth - dist;
          if (tip < 11 && snowSide[rx]) {
            // Rippled reflected snowcap
            col = (dist % 2 === 0 || bayer[y & 3][x & 3] < 6) ? 1 : 2;
          } else {
            // Dark mirrored mountain silhouette with fine horizontal woodcut dashes
            col = snowSide[rx] && dist % 4 === 0 && bayer[y & 3][x & 3] < 7 ? 1 : 2;
          }
        } else {
          // Open lake water with woodcut horizontal line texture
          const waterTone = 14.5 - (dist / 59) * 3.5;
          col = (dist % 3 === 0 || bayer[y & 3][x & 3] < waterTone) ? 2 : 1;
        }
        // Shimmering horizontal white starlight ripples across lake
        const ripA = Math.sin(x * 0.14 + dist * 0.55 - ph * 2);
        const ripB = Math.sin(x * 0.09 - dist * 0.35 + ph);
        if (dist >= 4 && dist % 4 === 1 && ripA > 0.84 && ripB > 0.12) col = 1;
        else if (dist >= 7 && dist % 5 === 2 && ripA > 0.92) col = 1;
        frameBuf[i] = col;
      }
    }

    // 4. Reflected twinkling starlight bars in lake center
    for (let i = 0; i < 6; i++) {
      const [sx, sy] = STARS[i * 3];
      const ry = shoreY + Math.min(44, Math.round((shoreY - sy) * 0.74));
      if (ry <= 139 && Math.sin(ph * 2 + i * 2.1) > 0.25) {
        if (cardMask[ry * S + sx]) frameBuf[ry * S + sx] = 1;
        if (cardMask[ry * S + sx + 1]) frameBuf[ry * S + sx + 1] = 1;
        if (cardMask[ry * S + sx + 2]) frameBuf[ry * S + sx + 2] = 1;
      }
    }

    // 5. Foreground dark rocky corner shelves + crisp card vignette rim
    for (let i = 0; i < S * S; i++) {
      if (rockMask[i]) frameBuf[i] = rockMask[i];
      if (isInnerRim[i]) frameBuf[i] = 1;
      if (isBorder[i]) frameBuf[i] = 2;
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starry_alpine_lake_mono;
},
function(){
const red_brick_corner_step_mono = (() => {
  // 蔦が這う赤レンガの段差足場　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const staticBuf = new Uint8Array(S * S);
  const frameBuf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) & 255;
  }

  function plot(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function disc(buf, cx, cy, r, v) {
    const x0 = Math.max(6, Math.floor(cx - r));
    const x1 = Math.min(S - 7, Math.ceil(cx + r));
    const y0 = Math.max(6, Math.floor(cy - r));
    const y1 = Math.min(S - 7, Math.ceil(cy + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) buf[y * S + x] = v;
      }
    }
  }

  function fillPoly(buf, pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(6, Math.floor(minY));
    const y1 = Math.min(S - 7, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(xi + ((y + 0.5) - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(6, Math.ceil(xs[k] - 0.5));
        const x1 = Math.min(S - 7, Math.floor(xs[k + 1] + 0.5));
        for (let x = x0; x <= x1; x++) {
          const val = fn(x, y);
          if (val) buf[y * S + x] = val;
        }
      }
    }
  }

  function drawLine(buf, x0, y0, x1, y1, v) {
    let a = Math.round(x0), b = Math.round(y0);
    const c = Math.round(x1), d = Math.round(y1);
    const dx = Math.abs(c - a), dy = Math.abs(d - b);
    const sx = a < c ? 1 : -1, sy = b < d ? 1 : -1;
    let err = dx - dy;
    while (true) {
      plot(buf, a, b, v);
      if (a === c && b === d) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; a += sx; }
      if (e2 < dx) { err += dx; b += sy; }
    }
  }

  function drawIsoBrickWall(p0, p1, h, isLeft) {
    const p2 = [p1[0], p1[1] + h];
    const p3 = [p0[0], p0[1] + h];
    fillPoly(staticBuf, [p0, p1, p2, p3], (x, y) => {
      const u = (x - p0[0]) / Math.max(1, p1[0] - p0[0]);
      const baseY = p0[1] + (p1[1] - p0[1]) * u;
      const ly = y - baseY;
      if (ly < 1.2) return 2;
      const row = Math.floor(ly / 10.5);
      const ry = ly - row * 10.5;
      // Crisp bright mortar grooves contrast against dark engraved bricks
      if (ry < 1.8) return isLeft ? 1 : (bayer[y & 3][x & 3] < 5 ? 2 : 1);
      const bPos = u * 54 + (row % 2) * 9;
      const bx = bPos % 18;
      if (bx < 1.8) return isLeft ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1);
      const n = hash2(Math.floor(bPos / 18) + (isLeft ? 3 : 11), row);
      if (isLeft) {
        // Mid-light brick texture with crisp lit top edge
        if (ry < 3.2) return 1;
        const d = (n > 170 ? 5.2 : n < 80 ? 8.8 : 7.0) + (ry > 8.2 ? 2.5 : 0);
        return bayer[y & 3][x & 3] < d ? 2 : 1;
      } else {
        // Shaded dark brick wall with crisp mortar visibility
        const d = (n > 170 ? 8.2 : n < 70 ? 11.4 : 9.8) + (((x + y) % 4 === 0) ? 1.5 : 0);
        return bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    });
    drawLine(staticBuf, p0[0], p0[1], p1[0], p1[1], 2);
    drawLine(staticBuf, p3[0], p3[1], p2[0], p2[1], 2);
    drawLine(staticBuf, p0[0], p0[1], p3[0], p3[1], 2);
    drawLine(staticBuf, p1[0], p1[1], p2[0], p2[1], 2);
  }

  function drawIsoTop(pts, origin) {
    fillPoly(staticBuf, pts, (x, y) => {
      const dx = x - origin[0];
      const dy = y - origin[1];
      const u = dx * 0.5 + dy;
      const v = -dx * 0.5 + dy;
      const row = Math.floor(v / 10.5);
      const rv = ((v % 10.5) + 10.5) % 10.5;
      if (rv < 1.8) return 2; // dark mortar lines crisp on snowy bright top!
      const bu = u + (row % 2) * 10.5;
      const ru = ((bu % 21) + 21) % 21;
      if (ru < 1.8) return 2;
      const n = hash2(Math.floor(bu / 21), row);
      const d = n > 190 ? 0.6 : n < 65 ? 3.2 : 1.7;
      return bayer[y & 3][x & 3] < d ? 2 : 1;
    });
  }

  function drawHeartLeaf(buf, cx, cy, r) {
    // Crisp botanical pointed ivy leaf (clean heart top tapering to sharp tip)
    const h = Math.round(r * 1.15);
    for (let dy = -Math.ceil(r * 0.75); dy <= h; dy++) {
      const v = (dy + r * 0.75) / (r * 1.9);
      let hw;
      if (v < 0.35) {
        hw = Math.sin((v / 0.35) * Math.PI * 0.5) * r * 0.96;
      } else {
        hw = Math.pow(Math.max(0, 1 - (v - 0.35) / 0.65), 1.15) * r * 0.96;
      }
      const wInt = Math.ceil(hw);
      for (let dx = -wInt; dx <= wInt; dx++) {
        // Subtle cleft notch at heart crown
        if (dy < -r * 0.32 && Math.abs(dx) < r * 0.22) continue;
        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        if (Math.abs(dx) >= hw - 1.1 || dy === h) {
          plot(buf, x, y, 2); // crisp 1px ink outline
        } else if (dx === 0 && dy > -r * 0.2 && dy < h - 1) {
          plot(buf, x, y, 2); // delicate central leaf vein
        } else {
          // Bright lit left lobe, lightly shaded right lobe so ivy reads cleanly!
          plot(buf, x, y, dx > 0 && ((x + y) & 1) === 0 ? 2 : 1);
        }
      }
    }
  }

  // Pre-bake lower wide isometric brick block
  const lTop = [[18, 82], [78, 52], [138, 82], [78, 112]];
  drawIsoTop(lTop, [78, 52]);
  drawIsoBrickWall([18, 82], [78, 112], 27, true);
  drawIsoBrickWall([78, 112], [138, 82], 27, false);
  // Crisp white top bevel lips
  drawLine(staticBuf, 18, 81, 78, 111, 1);
  drawLine(staticBuf, 138, 81, 78, 111, 1);

  // Upper stepped corner block seated on back-left quadrant
  const uTop = [[18, 55], [78, 25], [108, 40], [48, 70]];
  drawIsoTop(uTop, [78, 25]);
  drawIsoBrickWall([18, 55], [48, 70], 27, true);
  drawIsoBrickWall([48, 70], [108, 40], 27, false);
  drawLine(staticBuf, 18, 54, 48, 69, 1);
  drawLine(staticBuf, 108, 39, 48, 69, 1);
  drawLine(staticBuf, 18, 55, 78, 25, 2);
  drawLine(staticBuf, 78, 25, 108, 40, 2);

  // Small mossy corner tufts nestled in brick crevices
  for (const [mx, my, mr] of [[56, 76, 5.2], [84, 63, 4.4], [30, 107, 4.6]]) {
    disc(staticBuf, mx, my, mr, 2);
    disc(staticBuf, mx - 1.5, my - 1.5, mr * 0.48, 1);
    disc(staticBuf, mx + 1.8, my - 1.0, mr * 0.28, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.2;
    frameBuf.set(staticBuf);

    // Trailing ivy vine 1 (upper right edge cascading down with airy spacing)
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const vx = 94 + Math.sin(u * 4.2) * 4.2 + sway * u * 0.65;
      const vy = 44 + u * 45;
      disc(frameBuf, vx, vy, 1.1, 2);
      if (s % 6 === 3) {
        const side = (s % 12 === 3) ? 1 : -1;
        drawHeartLeaf(frameBuf, vx + side * 6.8, vy + 0.5, 5.2);
      }
    }
    // Trailing ivy vine 2 (long front-right cascading sprig swaying in breeze)
    for (let s = 0; s <= 28; s++) {
      const u = s / 28;
      const vx = 105 + Math.sin(u * 3.8 + 0.7) * 3.8 + sway * u * 1.15;
      const vy = 74 + u * 48;
      disc(frameBuf, vx, vy, 1.2, 2);
      if (s % 6 === 2) {
        const side = (s % 12 === 2) ? -1 : 1;
        drawHeartLeaf(frameBuf, vx + side * 7.2, vy, 5.6);
      }
    }
    // Crown leaf cluster anchored on upper lip corner
    drawHeartLeaf(frameBuf, 95, 41, 6.2);
    drawHeartLeaf(frameBuf, 108, 46, 5.4);
    drawHeartLeaf(frameBuf, 83, 47, 5.0);

    // Drifting sunlit pollen mote with crisp dark halo
    const px = Math.round(118 + Math.sin(ph) * 8);
    const py = Math.round(52 + (t / 48) * 40);
    if (py < 104) {
      disc(frameBuf, px, py, 2.2, 2);
      plot(frameBuf, px, py, 1);
    }

    // Thick hand-engraved outer ink border
    outlineSrc.set(frameBuf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      const heavy = y > 116;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          frameBuf[i] = 2;
        } else if (heavy && (outlineSrc[i - S * 2] || outlineSrc[i - 2] || outlineSrc[i + 2])) {
          frameBuf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_brick_corner_step_mono;
},
function(){
const embroidered_apron_pocket_mono = (() => {
  // 小花刺繍入りの赤いカフェエプロン　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const staticBuf = new Uint8Array(S * S);
  const frameBuf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  const cx = 78;

  function plot(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function disc(buf, cx0, cy0, r, v) {
    const x0 = Math.max(6, Math.floor(cx0 - r));
    const x1 = Math.min(S - 7, Math.ceil(cx0 + r));
    const y0 = Math.max(6, Math.floor(cy0 - r));
    const y1 = Math.min(S - 7, Math.ceil(cy0 + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy0;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx0;
        if (dx * dx + dy * dy <= r2) buf[y * S + x] = v;
      }
    }
  }

  // Woven linen engraving shade (balanced warm mid-tone red linen value)
  function linenShade(x, y, litBias) {
    const weave = ((x + y) & 3) === 0 ? -1.1 : ((x - y + 200) & 3) === 0 ? 0.9 : 0;
    const d = 5.6 + litBias + weave;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }

  // Pre-bake slender hollow neck strap, upper apron bib, top brass buttons, waistband belt
  for (let a = Math.PI; a <= Math.PI * 2; a += 0.02) {
    const sx = cx + Math.cos(a) * 19;
    const sy = 40 + Math.sin(a) * 22;
    disc(staticBuf, sx, sy, 2.2, 2);
  }
  for (let a = Math.PI; a <= Math.PI * 2; a += 0.02) {
    const sx = cx + Math.cos(a) * 19;
    const sy = 40 + Math.sin(a) * 22;
    disc(staticBuf, sx, sy - 0.3, 1.0, 1);
  }

  // Upper linen bib
  for (let y = 38; y <= 67; y++) {
    const u = (y - 38) / 29;
    const hw = 20 + u * 8;
    const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
    for (let x = x0; x <= x1; x++) {
      const nu = (x - cx) / hw;
      if (x <= x0 + 1 || x >= x1 - 1 || y <= 39) plot(staticBuf, x, y, 2);
      else if (y === 40 || y === 41) plot(staticBuf, x, y, 1); // crisp stitched top hem
      else if (nu < -0.58) plot(staticBuf, x, y, linenShade(x, y, -3.8));
      else if (nu > 0.55) plot(staticBuf, x, y, linenShade(x, y, 4.2));
      else plot(staticBuf, x, y, linenShade(x, y, nu * 2.5));
    }
  }
  // Cute top brass buttons anchoring neck strap
  for (const bx of [cx - 17, cx + 17]) {
    disc(staticBuf, bx, 42, 3.6, 2);
    disc(staticBuf, bx, 42, 2.0, 1);
    plot(staticBuf, bx, 42, 2);
  }

  // Tied linen waistband belt
  for (let y = 65; y <= 72; y++) {
    for (let x = cx - 30; x <= cx + 30; x++) {
      const nu = (x - cx) / 30;
      if (y === 65 || y === 72 || Math.abs(x - cx) >= 29) plot(staticBuf, x, y, 2);
      else if (y === 66) plot(staticBuf, x, y, 1);
      else plot(staticBuf, x, y, linenShade(x, y, nu * 3.5 + 1.2));
    }
  }

  function drawEmbroideredFlower(x0, y0, darkPetals) {
    // Bold dark outline & crisp petals contrasting sharply on white pocket
    for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) {
      disc(frameBuf, x0 + dx, y0 + dy, 2.3, 2);
      disc(frameBuf, x0 + dx, y0 + dy, 1.3, darkPetals ? 2 : 1);
    }
    disc(frameBuf, x0, y0, 2.0, 2);
    if (!darkPetals) plot(frameBuf, x0, y0, 2);
    else disc(frameBuf, x0, y0, 1.1, 1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 5.2;
    const billow = Math.cos(ph) * 2.8;
    frameBuf.set(staticBuf);

    // 1. Fluttering waist-tie ribbon tails extending left & right
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const flL = Math.sin(ph - u * 2.4) * u * 5.0;
      const flR = Math.sin(ph - u * 2.4 + 0.9) * u * 5.0;
      const lx = cx - 27 - u * 24 + flL * 0.5;
      const ly = 69 + u * 26 + u * u * 6 + flL * 0.4;
      const rx = cx + 27 + u * 24 + flR * 0.5;
      const ry = 69 + u * 26 + u * u * 6 + flR * 0.4;
      const r = 3.8 - u * 0.9;
      disc(frameBuf, lx, ly, r + 1.0, 2);
      disc(frameBuf, lx - 0.6, ly - 0.6, Math.max(0.8, r - 1.1), 1);
      disc(frameBuf, rx, ry, r + 1.0, 2);
      disc(frameBuf, rx - 0.6, ry - 0.6, Math.max(0.8, r - 1.1), (s & 1) === 0 ? 1 : 2);
    }

    // 2. Flared pleated linen skirt gently swaying with scalloped bottom hem
    for (let y = 73; y <= 134; y++) {
      const v = (y - 73) / 61;
      const shiftX = sway * v * v;
      const hw = 29 + v * 21 + billow * v * 0.9;
      const x0 = Math.round(cx - hw + shiftX);
      const x1 = Math.round(cx + hw + shiftX);
      for (let x = x0; x <= x1; x++) {
        const nu = (x - (cx + shiftX)) / Math.max(1, hw);
        const hemWave = Math.sin(nu * Math.PI * 3.5 + ph * 0.8) * 3.2 * v;
        if (y > 131 + hemWave) continue;
        if (x <= x0 + 1 || x >= x1 - 1 || y > 129 + hemWave) {
          plot(frameBuf, x, y, 2);
          continue;
        }
        const pleat = Math.sin(nu * Math.PI * 3.0);
        let bias = nu * 1.8 - pleat * 3.4;
        if (y === 73 || y === 74) bias += 4.2; // waistband drop shadow
        if (y > 124 + hemWave) bias += 2.0;
        plot(frameBuf, x, y, linenShade(x, y, bias));
      }
    }

    // 3. Crisp paper-white rounded pocket sewn onto center skirt
    const pkShift = sway * 0.25;
    const pkTop = 88, pkBot = 120;
    for (let y = pkTop; y <= pkBot; y++) {
      const v = (y - pkTop) / (pkBot - pkTop);
      const cut = v > 0.72 ? Math.round((v - 0.72) * 26) : 0;
      const x0 = Math.round(cx - 23 + cut + pkShift);
      const x1 = Math.round(cx + 23 - cut + pkShift);
      for (let x = x0; x <= x1; x++) {
        if (x <= x0 + 1 || x >= x1 - 1 || y <= pkTop + 1 || y >= pkBot - 1) {
          plot(frameBuf, x, y, 2);
        } else if (x >= x1 - 3 || y >= pkBot - 3) {
          plot(frameBuf, x, y, bayer[y & 3][x & 3] < 9.5 ? 2 : 1); // subtle fabric drop shadow
        } else if (y === pkTop + 2 || y === pkTop + 3) {
          plot(frameBuf, x, y, 1); // clean white lip
        } else {
          plot(frameBuf, x, y, 1);
        }
      }
    }
    // Dashed top-stitching seam along pocket rim
    for (let x = Math.round(cx - 19 + pkShift); x <= Math.round(cx + 19 + pkShift); x += 4) {
      plot(frameBuf, x, pkTop + 5, 2);
      plot(frameBuf, x + 1, pkTop + 5, 2);
    }

    // 4. Embroidered wildflowers & leaves on white pocket
    const px = Math.round(cx + pkShift);
    // Crisp stems & tiny shaded botanical leaves
    for (let dy = 0; dy <= 7; dy++) plot(frameBuf, px, 106 + dy, 2);
    for (let dy = 0; dy <= 6; dy++) {
      plot(frameBuf, px - 12 + Math.round(dy * 0.4), 107 + dy, 2);
      plot(frameBuf, px + 12 - Math.round(dy * 0.4), 107 + dy, 2);
    }
    for (const [lx, ly] of [[px - 3, 111], [px + 3, 111], [px - 8, 112], [px + 8, 112]]) {
      disc(frameBuf, lx, ly, 2.2, 2);
      plot(frameBuf, lx, ly - 0.5, 1);
    }
    drawEmbroideredFlower(px, 102, false);      // center crisp daisy
    drawEmbroideredFlower(px - 12, 104, true);  // left dark blossom
    drawEmbroideredFlower(px + 12, 104, true);  // right dark blossom
    disc(frameBuf, px - 5.5, 97, 1.5, 2);
    disc(frameBuf, px + 5.5, 97, 1.5, 2);

    // Thick hand-engraved outer ink border
    outlineSrc.set(frameBuf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      const heavy = y > 112;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          frameBuf[i] = 2;
        } else if (heavy && (outlineSrc[i - S * 2] || outlineSrc[i - 2] || outlineSrc[i + 2])) {
          frameBuf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return embroidered_apron_pocket_mono;
},
function(){
const cinnamon_apple_cider_mono = (() => {
  // シナモン棒添えの温かアップルサイダー　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010; // #10101a
  const PAPER = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0 transparent, 1 white, 2 black
  const staticBuf = new Uint8Array(S * S);
  const frameBuf = new Uint8Array(S * S);
  const outlineSrc = new Uint8Array(S * S);

  const cx = 71;
  const mTop = 60;
  const mBot = 131;
  const mHW = 35;

  function plot(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < S - 6 && yi >= 6 && yi < S - 6) buf[yi * S + xi] = v;
  }

  function ellipse(buf, cx0, cy0, rx, ry, fn) {
    const x0 = Math.max(6, Math.floor(cx0 - rx - 1));
    const x1 = Math.min(S - 7, Math.ceil(cx0 + rx + 1));
    const y0 = Math.max(6, Math.floor(cy0 - ry - 1));
    const y1 = Math.min(S - 7, Math.ceil(cy0 + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy0) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx0) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) {
          const val = fn(u, v, Math.sqrt(d2), x, y);
          if (val >= 0) buf[y * S + x] = val;
        }
      }
    }
  }

  function capsule(buf, x0, y0, x1, y1, r, fn) {
    const minX = Math.max(6, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 7, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(6, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 7, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let tt = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (tt < 0) tt = 0; else if (tt > 1) tt = 1;
        const qx = x0 + dx * tt, qy = y0 + dy * tt;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const val = fn(tt, side, d / Math.max(0.4, r), x, y);
          if (val >= 0) buf[y * S + x] = val;
        }
      }
    }
  }

  // Pre-bake static elements: D-handle, two leaning cinnamon sticks, back rim
  for (let a = -1.45; a <= 1.45; a += 0.04) {
    const hx1 = cx + mHW + 2 + Math.cos(a) * 18.5;
    const hy1 = 96 + Math.sin(a) * 20.5;
    ellipse(staticBuf, hx1, hy1, 5.4, 5.4, (_u, v, d) => {
      if (d > 0.78 || v > 0.45) return 2;
      return v < -0.1 ? 1 : (d > 0.5 ? 2 : 1);
    });
  }

  // Leaning cinnamon stick 1 (back right) with woodcut bark lines & hollow spiral end
  capsule(staticBuf, cx + 6, mTop + 8, cx + 38, mTop - 28, 6.2, (_tt, side, rd, x, y) => {
    if (rd > 0.78) return 2;
    if (side < -0.45) return 1;
    if (side > 0.35) return 2;
    return (((x + y) % 3 === 0) || bayer[y & 3][x & 3] < 9.5) ? 2 : 1;
  });
  ellipse(staticBuf, cx + 38, mTop - 28, 5.9, 4.4, (_u, _v, d) => (d > 0.78 || (d > 0.35 && d < 0.52) || d < 0.20 ? 2 : 1));

  // Leaning cinnamon stick 2
  capsule(staticBuf, cx + 2, mTop + 12, cx + 22, mTop - 24, 5.2, (_tt, side, rd, x, y) => {
    if (rd > 0.78) return 2;
    if (side < -0.42) return 1;
    if (side > 0.38) return 2;
    return (((x + y) % 4 === 0) || bayer[y & 3][x & 3] < 8.5) ? 2 : 1;
  });
  ellipse(staticBuf, cx + 22, mTop - 24, 5.0, 3.8, (_u, _v, d) => (d > 0.76 || d < 0.28 ? 2 : 1));

  // Back clear glass rim arc
  ellipse(staticBuf, cx, mTop, mHW, 12.6, (_u, v, d) => {
    if (d > 0.90) return 2;
    if (v < 0) return 1;
    return 2;
  });

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    frameBuf.set(staticBuf);

    // 1. Thick clear glass mug body filled with warm spiced apple cider
    for (let y = mTop; y <= mBot; y++) {
      const v = (y - mTop) / (mBot - mTop);
      const hw = mHW - v * 3.5;
      const inLiq = y >= mTop + 6 && y <= mBot - 11;
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        if (x <= x0 + 1 || x >= x1 - 1) {
          plot(frameBuf, x, y, 2);
        } else if (y > mBot - 11) {
          // Heavy clear translucent glass base bottom
          if (y >= mBot - 2) plot(frameBuf, x, y, 2);
          else if (u < 0.35 && y < mBot - 3) plot(frameBuf, x, y, 1);
          else plot(frameBuf, x, y, bayer[y & 3][x & 3] < (u > 0.55 ? 7.5 : 2.2) ? 2 : 1);
        } else if (Math.abs(u) > 0.85) {
          // Clear thick glass walls
          plot(frameBuf, x, y, u < 0 ? 1 : (bayer[y & 3][x & 3] < 7.5 ? 2 : 1));
        } else if (inLiq) {
          const gv = (y - (mTop + 6)) / (mBot - mTop - 17);
          const swirl = Math.sin(u * 3.8 + gv * 4.5 - ph) * 0.16;
          const light = 0.78 - Math.abs(u + 0.18) * 0.52 - gv * 0.24 + swirl;
          let d = 11.8 - light * 11.0;
          if (((x * 13 + y * 29) & 31) === 0 && gv > 0.38) d = 16; // floating spice flecks
          plot(frameBuf, x, y, bayer[y & 3][x & 3] < d ? 2 : 1);
        } else {
          plot(frameBuf, x, y, 1);
        }
      }
    }
    // Rounded clear glass base foot curve
    ellipse(frameBuf, cx, mBot - 2, mHW - 3.2, 8.8, (u, v, d, x, y) => {
      if (d > 0.88) return 2;
      if (v > 0.42) return bayer[y & 3][x & 3] < 7.5 ? 2 : 1;
      return bayer[y & 3][x & 3] < (u > 0.45 ? 5.5 : 1.0) ? 2 : 1;
    });

    // 2. Floating apple wheel slice peeking inside front rim
    const ay = mTop + 13 + bob;
    ellipse(frameBuf, cx - 10, ay + 4, 19.0, 9.8, (u, v, d) => {
      if (d > 0.90) return 2;
      if (d > 0.75) return 2; // crisp dark apple peel rim
      if (d < 0.26 && (Math.abs(u) > 0.08 || Math.abs(v) > 0.09)) return 2; // cute apple seeds
      return 1; // snowy bright apple flesh
    });

    // Bright cider liquid meniscus line curving across front
    for (let x = cx - mHW + 6; x <= cx + mHW - 6; x++) {
      const u = (x - cx) / (mHW - 4);
      const my = mTop + 5.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 9.8;
      plot(frameBuf, x, my, 1);
      plot(frameBuf, x, my + 1, 1);
      plot(frameBuf, x, my + 2, 2);
    }

    // Floating tiny foam/spice bubbles
    ellipse(frameBuf, cx + 11, mTop + 9 + bob * 0.6, 2.2, 1.8, (_u, _v, d) => (d > 0.7 ? 2 : 1));
    ellipse(frameBuf, cx + 16, mTop + 11, 1.8, 1.4, (_u, _v, d) => (d > 0.7 ? 2 : 1));

    // Crisp vertical white glass specular reflection bar
    for (let y = mTop + 17; y <= mBot - 15; y++) {
      plot(frameBuf, cx - mHW + 8, y, 1);
      plot(frameBuf, cx - mHW + 9, y, 1);
      plot(frameBuf, cx - mHW + 10, y, 1);
    }

    // 3. Three curling black-outlined white steam ribbons rising overhead
    for (let k = 0; k < 3; k++) {
      const baseX = cx - 19 + k * 16;
      const p0 = ((t / 48) + k * 0.33) % 1;
      for (let pass = 0; pass < 2; pass++) {
        for (let s = 0; s < 10; s++) {
          const life = (p0 + s * 0.065) % 1;
          const sy = mTop - 5 - life * 39;
          if (sy < 17 || sy > mTop - 3) continue;
          const sx = baseX + Math.sin(life * Math.PI * 3 + k + ph) * 5.2;
          const rad = pass === 0 ? 3.2 : 1.9;
          ellipse(frameBuf, sx, sy, rad, rad, () => (pass === 0 ? 2 : 1));
        }
      }
    }

    // Thick hand-engraved outer ink border
    outlineSrc.set(frameBuf);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      const heavy = y > 114;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (outlineSrc[i]) continue;
        if (outlineSrc[i - 1] || outlineSrc[i + 1] || outlineSrc[i - S] || outlineSrc[i + S] ||
            outlineSrc[i - S - 1] || outlineSrc[i - S + 1] || outlineSrc[i + S - 1] || outlineSrc[i + S + 1]) {
          frameBuf[i] = 2;
        } else if (heavy && (outlineSrc[i - S * 2] || outlineSrc[i - 2] || outlineSrc[i + 2])) {
          frameBuf[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cinnamon_apple_cider_mono;
}
]);
