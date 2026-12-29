window.pixelBatch("7421-mono",[
function(){
const thread_spool_spider_mono = (() => {
  // 虹色糸を紡ぐ木製糸巻きグモ 12fps・36コマ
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

  // Draw one jointed spider leg (shoulder -> knee -> foot)
  function drawLeg(sx, sy, kx, ky, fx, fy, shade) {
    const minX = Math.max(12, Math.floor(Math.min(sx, kx, fx) - 7));
    const maxX = Math.min(144, Math.ceil(Math.max(sx, kx, fx) + 7));
    const minY = Math.max(12, Math.floor(Math.min(sy, ky, fy) - 7));
    const maxY = Math.min(144, Math.ceil(Math.max(sy, ky, fy) + 7));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i1 = distSegInfo(x, y, sx, sy, kx, ky);
        const i2 = distSegInfo(x, y, kx, ky, fx, fy);
        const r1 = 3.6 - i1.t * 0.4;
        const r2 = 3.2 - i2.t * 1.1;
        const m1 = r1 - i1.d;
        const m2 = r2 - i2.d;
        const m = Math.max(m1, m2);
        if (m < -0.2) continue;
        if (m < 1.9) {
          plot(x, y, INK);
        } else {
          const bb = bayer[y & 3][x & 3];
          const upper = y < (m1 >= m2 ? i1.ny : i2.ny);
          plot(x, y, upper ? PAPER : (bb < 9.4 + shade ? INK : PAPER));
        }
      }
    }
  }

  // Precompute wooden spool body with red thread wrap (centered at 78, 56)
  const spool = new Uint8Array(size * size);
  for (let y = 18; y <= 94; y++) {
    for (let x = 42; x <= 114; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const dx = x - 78;

      // Top wooden flange disc (cy=32, rx=29, ry=10)
      const topE = Math.hypot(dx / 29, (y - 31) / 10.5);
      const topSkirt = Math.abs(dx) <= 29 && y >= 31 && y <= 39 && Math.hypot(dx / 29, (y - 39) / 10.5) <= 1.02;

      // Bottom wooden flange disc (cy=77, rx=29, ry=10)
      const botTopE = Math.hypot(dx / 29, (y - 77) / 10.2);
      const botSkirt = Math.abs(dx) <= 29 && y >= 77 && y <= 84 && Math.hypot(dx / 29, (y - 84) / 10.2) <= 1.02;

      // Top wooden rim (highest layer)
      if (topE <= 1.03 || topSkirt) {
        const edge = (1 - topE) * 14;
        const skirtBot = Math.hypot(dx / 29, (y - 39) / 10.5);
        if (
          (y <= 31 && edge < 2.2) ||
          (topSkirt && (Math.abs(dx) > 26.6 || skirtBot > 0.88)) ||
          (topE > 0.84 && topE <= 1.03 && y > 31)
        ) {
          spool[idx] = 2;
          continue;
        }
        if (topE <= 1.0) {
          // Dark wooden spindle hole in exact center
          const hole = Math.hypot(dx / 9.5, (y - 31) / 4.2);
          if (hole <= 1.0) {
            spool[idx] = hole > 0.7 ? 2 : (b < 13.5 ? 2 : 1);
            continue;
          }
          const wood = ((Math.round(x * 0.7) + (y >> 1)) % 7 === 0) ? 3.2 : 0;
          const d = 1.4 + (x > 84 ? 2.4 : 0) + wood * 0.6;
          spool[idx] = b < d ? 2 : 1;
        } else {
          // Rounded wood flange skirt edge
          const nx = dx / 29;
          let d = 5.4 + (nx > 0.1 ? nx * 4.5 : -1.0);
          if (nx > -0.6 && nx < -0.22) d = 0.0;
          spool[idx] = b < d ? 2 : 1;
        }
        continue;
      }

      // Red wound thread cylinder body (y=40..76)
      if (y >= 40 && y <= 76 && Math.abs(dx) <= 23.5) {
        const edge = 23.5 - Math.abs(dx);
        if (edge < 2.4) {
          spool[idx] = 2;
          continue;
        }
        // Horizontal tightly wound thread grooves with glossy cylinder highlight
        const threadRow = (y - 40) % 5;
        const groove = threadRow === 0;
        const nx = dx / 23.5;
        let d = 6.2 + (nx > 0.1 ? nx * 5.6 : 0);
        if (nx > -0.58 && nx < -0.22) d = 1.2; // bright cylindrical sheen
        if (groove) d += 6.2;
        if (y < 43) d += 4.2; // cast shadow directly beneath upper flange
        spool[idx] = b < d ? 2 : 1;
        continue;
      }

      // Bottom wooden flange disc
      if (botTopE <= 1.03 || botSkirt) {
        const botEdge = Math.hypot(dx / 29, (y - 84) / 10.2);
        if (
          Math.abs(dx) > 26.6 ||
          (y >= 84 && botEdge > 0.86) ||
          (botTopE > 0.86 && botTopE <= 1.03 && y < 78)
        ) {
          spool[idx] = 2;
          continue;
        }
        const nx = dx / 29;
        let d = (y > 79 ? 6.8 : 2.8) + (nx > 0.15 ? 3.5 : -0.8);
        if (nx > -0.58 && nx < -0.2) d = 0.0;
        spool[idx] = b < d ? 2 : 1;
      }
    }
  }

  function drawCuteFace(oy) {
    const ey = 56 + oy;
    // Sparkling dark dot eyes
    for (const ex of [70, 86]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) plot(ex + dx, ey + dy, INK);
        }
      }
      plot(ex - 1, ey - 1, PAPER);
    }
    // Cute tiny cat-smile w mouth
    plot(75, ey + 5, INK);
    plot(76, ey + 6, INK);
    plot(77, ey + 6, INK);
    plot(78, ey + 5, INK);
    plot(79, ey + 6, INK);
    plot(80, ey + 6, INK);
    plot(81, ey + 5, INK);
  }

  function drawDanglingStar(cx, cy, spin) {
    // 5-point-inspired radiant diamond star charm dangling on thread
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + spin;
      const r = (i & 1) === 0 ? 10.5 : 4.6;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (let y = Math.floor(cy - 13); y <= Math.ceil(cy + 13); y++) {
      for (let x = Math.floor(cx - 13); x <= Math.ceil(cx + 13); x++) {
        let inside = false;
        let minD = 999;
        for (let i = 0, j = 7; i < 8; j = i++) {
          const ax = pts[j][0], ay = pts[j][1];
          const bx = pts[i][0], by = pts[i][1];
          const hit = ((ay > y) !== (by > y)) && (x < (bx - ax) * (y - ay) / (by - ay) + ax);
          if (hit) inside = !inside;
          const dx = bx - ax, dy = by - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
          const d = Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
          if (d < minD) minD = d;
        }
        if (inside) {
          plot(x, y, minD < 2.0 ? INK : PAPER);
        } else if (minD < 1.3) {
          plot(x, y, INK);
        }
      }
    }
    // Tiny twinkle center dot
    plot(cx, cy, INK);
  }

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    const phase = (t / 36) * TAU;
    const bob = Math.round(Math.sin(phase) * 3.0);
    const swing = Math.sin(phase) * 6.0;
    data.fill(0);

    // Draw 4 left + 4 right articulated spider legs with lively alternating tap gait
    const legPairs = [
      { sy: 47, kx: 35, ky: 35, fx: 22, fy: 54, lag: 0.0, shade: 0.6 },
      { sy: 54, kx: 31, ky: 49, fx: 19, fy: 73, lag: 1.5, shade: 1.4 },
      { sy: 62, kx: 34, ky: 66, fx: 25, fy: 91, lag: 3.1, shade: 2.2 },
      { sy: 69, kx: 40, ky: 79, fx: 34, fy: 102, lag: 4.6, shade: 3.0 }
    ];

    for (let i = 0; i < legPairs.length; i++) {
      const L = legPairs[i];
      const tapL = Math.sin(phase * 2 + L.lag) * 3.5;
      const tapR = Math.sin(phase * 2 + L.lag + Math.PI) * 3.5;
      // Left leg
      drawLeg(58, L.sy + bob, L.kx, L.ky + bob + tapL * 0.6, L.fx, L.fy + bob + tapL, L.shade);
      // Right leg mirrored
      drawLeg(98, L.sy + bob, 156 - L.kx, L.ky + bob + tapR * 0.6, 156 - L.fx, L.fy + bob + tapR, L.shade);
    }

    // Dangling silk thread & swinging star charm beneath bottom flange
    const starX = Math.round(78 + swing);
    const starY = 123 + bob;
    for (let y = 89 + bob; y < starY - 8; y++) {
      const u = (y - (89 + bob)) / Math.max(1, starY - 8 - (89 + bob));
      const sx = Math.round(78 + swing * u);
      plot(sx, y, INK);
      plot(sx + 1, y, PAPER);
    }

    // Blit spool body on top of leg shoulders
    for (let y = 18; y <= 94; y++) {
      const ty = y + bob;
      if (ty < 0 || ty >= size) continue;
      const dstOff = ty * size;
      const srcOff = y * size;
      for (let x = 42; x <= 114; x++) {
        const v = spool[srcOff + x];
        if (v) data[dstOff + x] = v === 2 ? INK : PAPER;
      }
    }

    drawCuteFace(bob);
    drawDanglingStar(starX, starY, phase * 0.5);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return thread_spool_spider_mono;
},
function(){
const leather_falconer_glove_mono = (() => {
  // 鷹が止まる厚革の肘丈手袋 12fps・36コマ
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

  // Thick diagonal gauntlet sleeve + palm + thumb + 4 leather fingers
  const strokes = [
    // Heavy flared elbow cuff to wrist palm
    { ax: 36, ay: 112, bx: 84, by: 67, r0: 19.5, r1: 17.0, kind: "sleeve" },
    // Palm block
    { ax: 84, ay: 67, bx: 103, by: 49, r0: 17.2, r1: 15.0, kind: "palm" },
    // Thick raised thumb angled upward-left
    { ax: 87, ay: 56, bx: 94, by: 29, r0: 8.6, r1: 6.8, kind: "thumb" },
    // Four sturdy armored leather fingers fanning toward top-right
    { ax: 99, ay: 42, bx: 118, by: 26, r0: 6.2, r1: 5.0, kind: "finger" },
    { ax: 104, ay: 48, bx: 127, by: 36, r0: 6.2, r1: 5.0, kind: "finger" },
    { ax: 106, ay: 55, bx: 129, by: 47, r0: 5.8, r1: 4.8, kind: "finger" },
    { ax: 104, ay: 61, bx: 122, by: 58, r0: 5.2, r1: 4.4, kind: "finger" }
  ];

  // Brass eyelets along lower seam of gauntlet
  const eyelets = [
    [52, 108],
    [62, 98],
    [72, 88],
    [82, 78]
  ];

  // Precompute static heavy leather gauntlet (0 transparent, 1 PAPER, 2 INK)
  const base = new Uint8Array(size * size);

  function evalGlove(x, y) {
    let bestM = -999;
    let bestKind = "";
    let bestSide = 0;
    let bestT = 0;
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      const info = distSegInfo(x, y, s.ax, s.ay, s.bx, s.by);
      const rad = s.r0 + (s.r1 - s.r0) * info.t;
      const m = rad - info.d;
      if (m > bestM) {
        bestM = m;
        bestKind = s.kind;
        bestT = info.t;
        const len = Math.hypot(info.dx, info.dy) || 1;
        bestSide = ((x - info.nx) * info.dy - (y - info.ny) * info.dx) / (len * rad);
      }
    }
    return { m: bestM, kind: bestKind, side: bestSide, t: bestT };
  }

  for (let y = 14; y <= 142; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const g = evalGlove(x, y);
      if (g.m < -0.2) continue;

      if (g.m < 2.6) {
        base[idx] = 2;
        continue;
      }

      // Open flared cuff opening oval at lower-left end
      const cuffD = Math.hypot(((x - 35) * 0.72 + (y - 114) * 0.69) / 8.5, ((x - 35) * -0.69 + (y - 114) * 0.72) / 18.5);
      if (cuffD < 1.0 && x + y < 156) {
        if (cuffD > 0.76) {
          base[idx] = 2;
        } else {
          // Deep shaded leather interior lining
          base[idx] = b < (12.8 + ((x + y) % 4 === 0 ? 2 : 0)) ? 2 : 1;
        }
        continue;
      }

      // Crisp finger separation crease grooves
      if (g.kind === "finger") {
        let d = 5.4 + (g.side < -0.1 ? 4.8 : -2.6);
        if (g.side > 0.3 && g.side < 0.7) d = 1.0; // specular knuckle sheen
        if (Math.abs(g.t - 0.52) < 0.08) d += 4.2; // stitched finger joint crease
        base[idx] = b < d ? 2 : 1;
        continue;
      }

      // Heavy tanned leather shading on sleeve/palm/thumb
      const hatch = ((x + y) % 5 === 0) ? 4.0 : 0;
      const cross = ((x - y + 200) % 7 === 0 && g.side < -0.15) ? 3.5 : 0;
      let d = 5.2 + (g.side < -0.1 ? 5.6 : -2.4) + hatch * 0.42 + cross * 0.45;
      // Rich glossy leather highlight ribbon running along upper-left ridge
      if (g.side > 0.25 && g.side < 0.68 && g.kind !== "thumb") d = 0.8;
      if (g.side > 0.25 && g.side < 0.6 && g.kind === "thumb") d = 0.6;

      // Dashed leather cuff stitch band
      const seamProj = (x - 42) * 0.72 + (y - 106) * -0.69;
      if (Math.abs(seamProj) < 1.3 && ((x + y) % 6) < 3) {
        d = 15.0;
      }
      base[idx] = b < d ? 2 : 1;
    }
  }

  // Stamp crisp brass eyelets along wrist
  for (let i = 0; i < eyelets.length; i++) {
    const [ex, ey] = eyelets[i];
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        const px = ex + dx, py = ey + dy;
        if (d <= 4.1 && d >= 2.8) base[py * size + px] = 2;
        else if (d < 2.8 && d >= 1.2) base[py * size + px] = 1; // gleaming brass rim
        else if (d < 1.2) base[py * size + px] = 2;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawTassel(ax, ay, sway) {
    // Small hanging cord linking eyelet to tassel cap
    const capX = Math.round(ax + sway * 0.35);
    const capY = ay + 10;
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const cx = Math.round(ax + sway * 0.35 * t);
      const cy = Math.round(ay + i);
      plot(cx - 1, cy, INK);
      plot(cx, cy, PAPER);
      plot(cx + 1, cy, INK);
    }

    // Flared silky red tassel skirt swaying gently from cap
    const skirtBot = capY + 26;
    for (let y = capY; y <= skirtBot; y++) {
      const u = (y - capY) / 26;
      const cx = capX + sway * u * u;
      const hw = u < 0.18 ? 4.8 : 4.8 + (u - 0.18) * 6.5;
      for (let x = Math.floor(cx - hw - 2); x <= Math.ceil(cx + hw + 2); x++) {
        const dx = x - cx;
        const edge = hw - Math.abs(dx);
        if (edge < -0.2) continue;
        if (edge < 2.0 || y === capY || (u > 0.16 && u < 0.23)) {
          plot(x, y, INK);
        } else if (y === skirtBot) {
          // Delicate scalloped silk fringe tips at tassel bottom edge
          plot(x, y, (Math.abs(Math.round(dx * 1.1)) % 3 === 0) ? 0 : INK);
        } else if (y === skirtBot - 1 && (Math.abs(Math.round(dx * 1.1)) % 3 === 0)) {
          plot(x, y, INK);
        } else {
          // Engraved vertical silk strands + bright sheen ribbon
          const bb = bayer[y & 3][x & 3];
          const strand = Math.abs(Math.round(dx * 1.1)) % 3 === 0;
          let d = u < 0.2 ? 3.2 : (6.8 + (dx > 1 ? 3.8 : -1.2) + (strand ? 4.2 : 0));
          if (dx > -3.2 && dx < -1.0 && u > 0.24) d = 0.0;
          plot(x, y, bb < d ? INK : PAPER);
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
    const phase = (t / 36) * TAU;
    const sway = Math.sin(phase) * 5.5;
    data.fill(0);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? INK : PAPER;
    }

    // Traveling leather polish sheen glint across forearm ridge
    const gPos = 32 + ((t * 3) % 72);
    for (let k = -5; k <= 5; k++) {
      const gx = Math.round(gPos + k);
      const gy = Math.round(112 - (gPos - 26) * 0.85 + k * 0.6);
      if (gx > 28 && gx < 110 && gy > 32 && gy < 120 && ((gx + gy) & 1) === 0) {
        if (data[gy * size + gx] === INK && base[gy * size + gx] === 2) {
          // Only brighten interior shading specks, never erase outer contour
          if (base[(gy - 3) * size + gx] > 0 && base[(gy + 3) * size + gx] > 0) {
            data[gy * size + gx] = PAPER;
          }
        }
      }
    }

    // Swaying red wrist tassel
    drawTassel(82, 81, sway);

    // Subtle sparkle on leather ridge and brass eyelets
    if (t >= 4 && t <= 12) {
      drawSpark(58, 72, t === 8 ? 4 : 3);
    }
    if (t >= 20 && t <= 28) {
      drawSpark(111, 35, t === 24 ? 3 : 2);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leather_falconer_glove_mono;
},
function(){
const cocoa_nama_chocolate_mono = (() => {
  // ココアを纏う四角い生チョコレート 12fps・36コマ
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

  // 0 transparent, 1 PAPER, 2 INK
  const base = new Uint8Array(size * size);

  // Isometric basis vectors for 3×3 velvety chocolate grid spanning x=19..137, y=54..135
  const originX = 78;
  const originY = 58;
  const stepX = 18.8;
  const stepY = 10.6;
  const gap = 0.08;
  const height = 14.5;

  function drawCube(ix, iy) {
    // Back-to-front diamond center
    const cx = originX + (ix - iy) * stepX;
    const cy = originY + (ix + iy) * stepY;
    const hw = stepX * (1 - gap);
    const hh = stepY * (1 - gap);

    const T = [cx, cy];
    const R = [cx + hw, cy + hh];
    const F = [cx, cy + hh * 2];
    const L = [cx - hw, cy + hh];
    const RB = [R[0], R[1] + height];
    const FB = [F[0], F[1] + height];
    const LB = [L[0], L[1] + height];

    const topPoly = [T, R, F, L];
    const leftPoly = [L, F, FB, LB];
    const rightPoly = [F, R, RB, FB];

    const minX = Math.max(12, Math.floor(L[0] - 3));
    const maxX = Math.min(144, Math.ceil(R[0] + 3));
    const minY = Math.max(36, Math.floor(T[1] - 3));
    const maxY = Math.min(144, Math.ceil(FB[1] + 3));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        const dust = hash2(x >> 1, y >> 1) > 0.84;

        const dTop = polyDist(x, y, topPoly);
        const dLeft = polyDist(x, y, leftPoly);
        const dRight = polyDist(x, y, rightPoly);

        if (dTop >= -0.2) {
          if (dTop < 1.9) {
            base[idx] = 2;
          } else {
            // Velvety cocoa powder dusting: balanced mid-tone with crisp sunlit top-left bevel!
            const dTL = distSeg(x, y, T[0], T[1], L[0], L[1]);
            const dLF = distSeg(x, y, L[0], L[1], F[0], F[1]);
            const dFR = distSeg(x, y, F[0], F[1], R[0], R[1]);
            let d = 5.4 + ((x - cx) * 0.08) + ((y - cy) * 0.06);
            if (dTL < 3.6 || dLF < 3.1) d = 1.4; // crisp cocoa-powdered top highlight ridge
            if (dFR < 2.2) d += 3.2;
            if (dust && d > 2.2) d += 3.0;
            base[idx] = b < d ? 2 : 1;
          }
          continue;
        }

        if (dLeft >= -0.2) {
          if (dLeft < 1.9) base[idx] = 2;
          else {
            const diag = ((x + y) % 5 === 0) ? 3.5 : 0;
            const d = 9.2 + diag * 0.45 + (dust ? 2.0 : 0);
            base[idx] = b < d ? 2 : 1;
          }
          continue;
        }

        if (dRight >= -0.2) {
          if (dRight < 1.9) base[idx] = 2;
          else {
            const cross = ((x + y) % 4 === 0 || (x - y + 200) % 6 === 0) ? 3.0 : 0;
            const d = 12.2 + cross * 0.35 - (dust ? 2.5 : 0);
            base[idx] = b < d ? 2 : 1;
          }
        }
      }
    }
  }

  // Paint 3×3 grid strictly back-to-front so nearer cubes overlap further ones cleanly
  for (let sum = 0; sum <= 4; sum++) {
    for (let ix = 0; ix < 3; ix++) {
      const iy = sum - ix;
      if (iy >= 0 && iy < 3) drawCube(ix, iy);
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawLineThick(ax, ay, bx, by, r, col) {
    const minX = Math.floor(Math.min(ax, bx) - r - 1);
    const maxX = Math.ceil(Math.max(ax, bx) + r + 1);
    const minY = Math.floor(Math.min(ay, by) - r - 1);
    const maxY = Math.ceil(Math.max(ay, by) + r + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (distSeg(x, y, ax, ay, bx, by) <= r) plot(x, y, col);
      }
    }
  }

  // Sleek metallic silver mini-fork pick perched into the upper-middle chocolate piece
  function drawMiniFork(sway) {
    const baseX = 96, baseY = 74;
    const tipX = 109 + sway, tipY = 23;
    const neckX = baseX + (tipX - baseX) * 0.42;
    const neckY = baseY + (tipY - baseY) * 0.42;

    // Two prongs anchored into chocolate
    const p1x = baseX - 5, p1y = baseY - 2;
    const p2x = baseX + 5, p2y = baseY + 1;
    // Outer ink pass
    drawLineThick(p1x, p1y, neckX - 3, neckY, 3.0, INK);
    drawLineThick(p2x, p2y, neckX + 3, neckY, 3.0, INK);
    drawLineThick(neckX - 5, neckY, neckX + 5, neckY, 3.2, INK);
    drawLineThick(neckX, neckY, tipX, tipY, 3.8, INK);
    // Decorative round pearl finial at top of silver pick
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 34) plot(Math.round(tipX) + dx, Math.round(tipY) + dy, INK);
      }
    }
    // Crisp mirror white metal inner pass
    drawLineThick(p1x, p1y, neckX - 3, neckY, 1.3, PAPER);
    drawLineThick(p2x, p2y, neckX + 3, neckY, 1.3, PAPER);
    drawLineThick(neckX - 4, neckY, neckX + 4, neckY, 1.5, PAPER);
    drawLineThick(neckX, neckY, tipX, tipY, 1.9, PAPER);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 14) {
          plot(Math.round(tipX) + dx, Math.round(tipY) + dy, (dx > 1 && dy > 1) ? INK : PAPER);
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
    const phase = (t / 36) * TAU;
    const sway = Math.sin(phase) * 3.8;
    data.fill(0);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? INK : PAPER;
    }

    drawMiniFork(sway);

    // Subtle soft cocoa sheen sparkles twinkling on chocolate tops & pick
    if (t >= 3 && t <= 12) {
      drawSpark(57, 81, t < 8 ? 4 : 3);
    }
    if (t >= 16 && t <= 25) {
      drawSpark(Math.round(109 + sway + 7), 28, t < 21 ? 4 : 3);
    }
    if (t >= 26 && t <= 34) {
      drawSpark(83, 102, t < 30 ? 3 : 2);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cocoa_nama_chocolate_mono;
},
function(){
const wooden_clothes_pegs_bag_mono = (() => {
  // 洗濯ばさみが覗く布製ピンチ袋 12fps・36コマ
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

  // Precompute bag sprite centered around (78, 76), pivot hook at top (78, 20)
  const bag = new Uint8Array(size * size);

  // Draw one wooden clothespin peeking up inside mouth opening
  function paintPeg(cx, topY, tilt, shade) {
    const botY = topY + 26;
    for (let y = topY; y <= botY; y++) {
      const u = (y - topY) / 26;
      const px = cx + (u - 0.5) * tilt;
      const hw = 4.2 + u * 0.4;
      for (let x = Math.floor(px - hw - 2); x <= Math.ceil(px + hw + 2); x++) {
        if (y < 36 || y > 76 || x < 40 || x > 116) continue;
        const dx = x - px;
        const edge = hw - Math.abs(dx);
        if (edge < -0.2) continue;
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        if (edge < 1.8 || y === topY) {
          bag[idx] = 2;
        } else if (Math.abs(dx) < 0.7 && y > topY + 4 && y < topY + 14) {
          bag[idx] = 2; // wooden prong gap slit
        } else {
          const wood = Math.abs(Math.round(y - 40)) % 7 === 0 ? 3.0 : 0;
          const d = 1.6 + shade + (dx > 0.6 ? 2.6 : 0) + wood * 0.5;
          bag[idx] = b < d ? 2 : 1;
        }
      }
    }
  }

  // First: top curved metal hanger hook (x=78, y=19..41)
  for (let y = 18; y <= 46; y++) {
    for (let x = 62; x <= 94; x++) {
      const arcD = Math.abs(Math.hypot(x - 78, y - 28) - 8.2);
      const neckD = Math.abs(x - 78);
      const onArc = y <= 31 && x >= 68 && !(y > 28 && x < 78) && arcD <= 3.1;
      const onNeck = y >= 33 && y <= 44 && neckD <= 3.0;
      if (onArc || onNeck) {
        const idx = y * size + x;
        const isEdge = (onArc && arcD > 1.3) || (onNeck && neckD > 1.2);
        bag[idx] = isEdge ? 2 : 1;
      }
    }
  }

  // Navy scalloped rear hanger collar framing the open mouth (y=40..72)
  for (let y = 39; y <= 76; y++) {
    for (let x = 44; x <= 112; x++) {
      const dx = x - 78;
      const arch = 40 + (dx * dx) * 0.012;
      const sideLimit = 30 - Math.max(0, 52 - y) * 0.35;
      if (y < arch || Math.abs(dx) > sideLimit) continue;
      const edge = Math.min(sideLimit - Math.abs(dx), y - arch);
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (edge < 2.6) {
        bag[idx] = 2;
      } else {
        // Navy woven flap fabric with tiny crisp white polka dots
        const dotX = ((x - 46) % 10) - 5;
        const dotY = ((y - 44) % 9) - 4;
        const isDot = Math.hypot(dotX, dotY) < 1.45 && y < 60;
        const d = isDot ? 0.0 : 10.6 + ((x + y) % 4 === 0 ? 2.5 : 0);
        bag[idx] = b < d ? 2 : 1;
      }
    }
  }

  // Wooden clothespins poking cheerfully out of bag mouth
  paintPeg(54, 48, -6, 1.0);
  paintPeg(65, 45, -2, 0.0);
  paintPeg(77, 47, 1, 1.2);
  paintPeg(89, 44, 4, 0.4);
  paintPeg(100, 49, 7, 1.4);

  // Foreground plump vertical-striped navy & white fabric pouch (y=62..133)
  for (let y = 60; y <= 134; y++) {
    for (let x = 36; x <= 120; x++) {
      const ny = (y - 62) / 70;
      // Softly rounded belly widening down the pouch, curving smoothly at bottom corners
      const hw = 31 + Math.sin(ny * Math.PI * 0.85) * 9.5;
      const lip = 64 + Math.cos(((x - 78) / 36) * 1.45) * 6.5;
      const bot = 131.5 - Math.pow(Math.abs((x - 78) / Math.max(hw, 1)), 2.8) * 11;
      const dx = x - 78;
      const edge = Math.min(hw - Math.abs(dx), y - lip, bot - y);
      if (edge < -0.2) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (edge < 2.6 || y < lip + 2.4) {
        bag[idx] = 2;
        continue;
      }

      // Gently curved vertical navy & white awning stripes following pouch fullness
      const curvedX = dx / (hw / 35);
      const stripeIdx = Math.floor((curvedX + 44) / 10);
      const isNavy = (stripeIdx & 1) === 0;
      const nx = dx / hw;
      if (isNavy) {
        const hatch = ((x - y + 200) % 4 === 0) ? 3.5 : 0;
        let d = 10.6 + (nx > 0.2 ? 2.6 : -1.0) + hatch * 0.42;
        if (y < lip + 6) d += 2.2;
        bag[idx] = b < d ? 2 : 1;
      } else {
        let d = 0.6 + (nx > 0.35 ? 3.6 : 0) + (y > 118 ? 2.8 : 0);
        if (y < lip + 7) d += 2.6; // subtle lip overhang shadow
        bag[idx] = b < d ? 2 : 1;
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
    const angle = Math.sin((t / 36) * TAU) * 0.085;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const px = 78, py = 20;
    data.fill(0);

    // Gentle clothesline breeze pendulum rotation around hanger hook tip
    for (let y = 14; y < size - 10; y++) {
      for (let x = 22; x < size - 22; x++) {
        const dx = x - px;
        const dy = y - py;
        const sx = Math.round(px + dx * ca + dy * sa);
        const sy = Math.round(py - dx * sa + dy * ca);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = bag[sy * size + sx];
        if (v) data[y * size + x] = v === 2 ? INK : PAPER;
      }
    }

    // Light crisp breeze curl lines fluttering near sides of swinging bag
    if (t >= 4 && t <= 14) {
      drawSpark(30, 86, 3);
    }
    if (t >= 20 && t <= 30) {
      drawSpark(126, 78, 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_clothes_pegs_bag_mono;
},
function(){
const guild_bounty_pin_board_mono = (() => {
  // 赤い画びょうの手配書アイコンUI 12fps・36コマ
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

  // Poster rectangle bounds (x=31..125, y=38..134)
  const pL = 31, pR = 125, pT = 38, pB = 134;

  // Precompute static parchment wanted poster with horned silhouette, blank ruled bars & wax seal
  // (bottom-right curled corner is drawn dynamically each frame so it flutters!)
  const poster = new Uint8Array(size * size);

  function inHornedSilhouette(x, y) {
    // Menacing horned bounty silhouette inside portrait frame (cx=78, y=54..96)
    const dx = x - 78;
    // Broad cloaked shoulders
    const sh = y >= 78 && y <= 96 && Math.abs(dx) <= 13 + (y - 78) * 0.65;
    // Neck & hood head
    const head = Math.hypot(dx / 9.8, (y - 71) / 10.2) <= 1.0;
    // Twin curved sharp horns sweeping upward & outward
    const hL = x >= 61 && x <= 73 && y >= 55 && y <= 69 &&
      Math.abs((y - 56) - Math.pow((x - 63) / 9, 1.8) * 12) < 3.0;
    const hR = x >= 83 && x <= 95 && y >= 55 && y <= 69 &&
      Math.abs((y - 56) - Math.pow((93 - x) / 9, 1.8) * 12) < 3.0;
    // Pointed goblin/fiend ears flanking head
    const eL = x >= 62 && x <= 70 && y >= 68 && y <= 76 && (70 - x) <= (y - 67) * 0.85 && (y - 68) <= 8 - (70 - x) * 0.55;
    const eR = x >= 86 && x <= 94 && y >= 68 && y <= 76 && (x - 86) <= (y - 67) * 0.85 && (y - 68) <= 8 - (x - 86) * 0.55;
    return sh || head || hL || hR || eL || eR;
  }

  for (let y = pT; y <= pB; y++) {
    for (let x = pL; x <= pR; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      const n = hash2(x, y);

      // Aged torn edge notches along left/right parchment margins
      const notchL = (Math.abs(y - 72) < 3.2 && x < pL + 3.2) || (Math.abs(y - 101) < 2.6 && x < pL + 2.4);
      const notchR = (Math.abs(y - 60) < 3.0 && x > pR - 3.0) || (Math.abs(y - 90) < 2.8 && x > pR - 2.6);
      if (notchL || notchR) continue;

      // Crisp 2.8px outer dark border (top/left/right/bottom)
      const rim = Math.min(x - pL, pR - x, y - pT, pB - y);
      if (rim < 2.8) {
        poster[idx] = 2;
        continue;
      }

      // Inner dark-ruled portrait box (x=45..111, y=50..97)
      const inFrame = x >= 45 && x <= 111 && y >= 50 && y <= 97;
      if (inFrame) {
        const fRim = Math.min(x - 45, 111 - x, y - 50, 97 - y);
        if (fRim < 2.2) {
          poster[idx] = 2;
          continue;
        }
        // Iconic dark-ink horned silhouette with crisp white gleaming eyes!
        if (inHornedSilhouette(x, y)) {
          const eyeL = Math.hypot((x - 74) / 2.2, (y - 72) / 1.3) < 1.0;
          const eyeR = Math.hypot((x - 82) / 2.2, (y - 72) / 1.3) < 1.0;
          if (eyeL || eyeR) {
            poster[idx] = 1;
          } else {
            // Subtle engraved diagonal highlight along shoulder curve so figure has depth
            const rimTone = ((x + y) % 6 === 0 && y > 82 && x < 78) ? 1 : 2;
            poster[idx] = rimTone;
          }
          continue;
        }
        // Soft aged light parchment inside portrait frame (light stipple)
        const d = 1.6 + (y < 58 ? 2.4 : 0) + (x < 52 || x > 104 ? 1.8 : 0);
        poster[idx] = b < d ? 2 : 1;
        continue;
      }

      // Three crisp blank ruled horizontal ink bars below portrait (NO text!)
      const bar1 = y >= 104 && y <= 107 && x >= 60 && x <= 108;
      const bar2 = y >= 112 && y <= 115 && x >= 60 && x <= 104;
      const bar3 = y >= 120 && y <= 123 && x >= 60 && x <= 96;
      if (bar1 || bar2 || bar3) {
        poster[idx] = b < 13.8 ? 2 : 1;
        continue;
      }

      // Parchment surface: bright warm paper center, antique stipple aging around margins
      let d = 0.0;
      if (rim < 9) d += (9 - rim) * 0.42;
      if (y > 122) d += 1.6;
      if (n > 0.94 && rim < 14) d += 4.5;
      // Subtle top parchment header framing rule
      if (y === 44 && x >= 50 && x <= 106) d = 14;
      poster[idx] = b < d ? 2 : 1;
    }
  }

  // Embossed red wax seal stamp with ribbon tails at bottom-left (cx=44, cy=117)
  const scx = 44, scy = 117;
  // Twin short fluttering wax ribbon tabs peeking beneath seal
  for (let y = 123; y <= 132; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (Math.abs(dx) === 0 && y > 128) continue;
      const px = scx + dx;
      poster[y * size + px] = (Math.abs(dx) >= 4 || y === 132) ? 2 : 1;
    }
  }
  for (let y = 104; y <= 130; y++) {
    for (let x = 31; x <= 57; x++) {
      const dx = x - scx, dy = y - scy;
      const ang = Math.atan2(dy, dx);
      // Organic scalloped melted wax rim
      const rad = 10.6 + Math.sin(ang * 7) * 0.8 + Math.cos(ang * 5) * 0.6;
      const d = Math.hypot(dx, dy);
      if (d > rad + 0.5) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (d > rad - 2.1) {
        poster[idx] = 2;
      } else if (d > 5.8 && d < 7.2) {
        // Crisp embossed white ring inside wax seal
        poster[idx] = 1;
      } else {
        const hatch = ((x + y) % 4 === 0) ? 3.5 : 0;
        const tone = 8.4 + (dy > 2 ? 3.2 : -1.4) + hatch * 0.4;
        poster[idx] = b < tone ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  // Draw crisp red glossy thumbtack/pushpin at top-center popping vertically
  function drawPin(cx, cy, popLift) {
    // Cast pin shadow on parchment beneath thumbtack
    const shY = 41;
    for (let dy = -3; dy <= 5; dy++) {
      for (let dx = -9; dx <= 10; dx++) {
        const d = Math.hypot(dx / 9, dy / 4.2);
        if (d < 1.0 && ((cx + dx + shY + dy) & 1) === 0) {
          plot(cx + dx + Math.round(popLift * 0.4), shY + dy + Math.round(popLift * 0.2), INK);
        }
      }
    }

    // Steel needle spike peeking out beneath pin head when popped up
    if (popLift > 1) {
      for (let y = cy + 6; y <= 40; y++) {
        plot(cx - 1, y, INK);
        plot(cx, y, PAPER);
        plot(cx + 1, y, INK);
      }
    }

    // Lower collar base ring of pushpin
    for (let dy = -3; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx / 7.8, (dy - 2) / 4.2);
        if (d <= 1.22 && d >= 0.85) plot(cx + dx, cy + dy, INK);
        else if (d < 0.85) plot(cx + dx, cy + dy, bayer[(cy + dy) & 3][(cx + dx) & 3] < 8.5 ? INK : PAPER);
      }
    }

    // Plump glossy spherical red pushpin knob
    const ky = cy - 9;
    const kr = 9.2;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= kr + 2.0 && d >= kr - 0.5) {
          plot(cx + dx, ky + dy, INK);
        } else if (d < kr - 0.5) {
          const x = cx + dx, y = ky + dy;
          const bb = bayer[y & 3][x & 3];
          // Bright crisp specular highlight dome on upper-left
          const spec = Math.hypot(dx + 3.0, dy + 3.2) < 3.4;
          plot(x, y, spec ? PAPER : (bb < (dy > 2 ? 11.4 : 6.2) ? INK : PAPER));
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
    const phase = (t / 36) * TAU;
    // Playful thumbtack "pop" bounce peaking near t=8..14
    const popLift = t >= 4 && t <= 18 ? Math.round(Math.sin(((t - 4) / 14) * Math.PI) * 5.0) : 0;
    // Gentle corner wind curl magnitude (always curled subtly, fluttering wider)
    const curl = Math.round(17 + Math.sin(phase) * 4.5);

    data.fill(0);

    // Blit static poster while cutting out curled bottom-right triangular corner
    for (let y = pT; y <= pB; y++) {
      for (let x = pL; x <= pR; x++) {
        // Cut line diagonal for bottom-right curl
        const cut = (x - (pR - curl)) + (y - (pB - curl)) - curl;
        if (cut > 0) continue;
        const v = poster[y * size + x];
        if (!v) continue;
        // Soft engraved drop shadow cast behind the curled corner flap
        if (cut > -6.5) {
          data[y * size + x] = bayer[y & 3][x & 3] < 8.5 ? INK : PAPER;
        } else {
          data[y * size + x] = v === 2 ? INK : PAPER;
        }
      }
    }

    // Draw folded-back curled bottom-right parchment triangle fluttering cleanly
    const ax = pR - curl, ay = pB;
    const bx = pR, by = pB - curl;
    const cx = pR - curl + 2, cy = pB - curl + 2;
    const minX = Math.min(ax, bx, cx) - 3;
    const maxX = Math.max(ax, bx, cx) + 3;
    const minY = Math.min(ay, by, cy) - 3;
    const maxY = Math.max(ay, by, cy) + 3;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        // Point-in-triangle check for (ax,ay),(bx,by),(cx,cy)
        const d1 = (x - bx) * (ay - by) - (ax - bx) * (y - by);
        const d2 = (x - cx) * (by - cy) - (bx - cx) * (y - cy);
        const d3 = (x - ax) * (cy - ay) - (cx - ax) * (y - ay);
        const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
        const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
        if (!(hasNeg && hasPos)) {
          // Crisp dark border outline along triangle fold edge
          const edge = Math.abs(d1) < 38 || Math.abs(d2) < 38 || Math.abs(d3) < 38;
          plot(x, y, edge ? INK : (bayer[y & 3][x & 3] < 1.2 ? INK : PAPER));
        }
      }
    }

    // Draw popping glossy red pushpin at top-center
    drawPin(78, 34 - popLift, popLift);

    // Subtle sparkle popping beside thumbtack & fluttering corner
    if (popLift >= 3) {
      drawSpark(94, 21, 3);
      drawSpark(62, 23, 2);
    }
    if (t >= 20 && t <= 28) {
      drawSpark(129, 120, 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guild_bounty_pin_board_mono;
},
function(){
const wooden_rope_fid_spike_mono = (() => {
  // 木製フィドと太い麻縄 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function part(fn, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) {
            hit = true;
          }
        }
        if (!hit && thick >= 2) {
          if (temp[idx - N - 1] || temp[idx - N + 1] || temp[idx + N - 1] || temp[idx + N + 1]) {
            hit = true;
          }
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) {
      temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
  }

  function ropeTube(pts, rad, twistPhase, dim) {
    let arcAcc = 0;
    const stepR = 0.85;
    for (let s = 0; s < pts.length - 1; s++) {
      const x0 = pts[s][0], y0 = pts[s][1];
      const x1 = pts[s + 1][0], y1 = pts[s + 1][1];
      const dx = x1 - x0, dy = y1 - y0;
      const segLen = Math.hypot(dx, dy);
      const steps = Math.max(2, Math.ceil(segLen * 1.05));
      const invLen = 1 / (segLen || 1);
      const nx = -dy * invLen, ny = dx * invLen;
      const invSteps = 1 / steps;
      const shadeX = -0.22 * nx - 0.34 * ny;
      for (let i = 0; i <= steps; i++) {
        const t = i * invSteps;
        const cx = x0 + dx * t;
        const cy = y0 + dy * t;
        const arcPos = arcAcc + segLen * t;
        const aP1 = arcPos * 0.24 + twistPhase;
        const aP2 = arcPos * 1.05 + twistPhase * 2;
        for (let k = -rad; k <= rad; k += stepR) {
          const u = k / rad;
          const absU = u < 0 ? -u : u;
          if (absU > 1) continue;
          const wx = (cx + nx * k + 0.5) | 0;
          const wy = (cy + ny * k + 0.5) | 0;
          if (wx < 4 || wy < 4 || wx > N - 5 || wy > N - 5) continue;
          const z = Math.sqrt(1 - u * u);
          const strand = Math.sin(aP1 + u * 2.1);
          const groove = strand < -0.66;
          let col;
          if (groove) {
            col = K;
          } else {
            let lit = 0.24 + 0.56 * z + u * shadeX + strand * 0.24;
            if (dim) lit = lit * 0.62 + 0.04;
            if (lit > 0.80 && !dim) col = W;
            else if (!groove && lit < 0.78 && ((wx + wy) & 1) === 0 && Math.sin(aP2 - u * 4.2) > 0.72) col = K;
            else col = bayer(wx, wy) < (1 - clamp(lit, 0.08, 0.96)) ? K : W;
          }
          cur[wy * N + wx] = col;
          if (wx < bx0) bx0 = wx;
          if (wx > bx1) bx1 = wx;
          if (wy < by0) by0 = wy;
          if (wy > by1) by1 = wy;
        }
      }
      arcAcc += segLen;
    }
  }

  function drawFid(shift, phase) {
    const sx = 22 + shift * 0.7;
    const sy = 130 - shift * 0.66;
    const ex = 135 + shift * 0.7;
    const ey = 21 - shift * 0.66;
    const dx = ex - sx, dy = ey - sy;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const nx = -uy, ny = ux;
    const sinPh = Math.sin(phase);
    const glintCenter = -0.38 + 0.22 * sinPh;
    const specCenter = -0.4 - 0.18 * sinPh;
    const fluteCenter = 0.1 + 0.16 * sinPh;

    part(() => {
      const steps = 164;
      const invSteps = 1 / steps;
      for (let i = 0; i <= steps; i++) {
        const t = i * invSteps;
        let r;
        if (t < 0.085) {
          const p = t / 0.085;
          r = 14.2 * Math.sqrt(Math.max(0.14, p * (2 - p)));
        } else if (t < 0.14) {
          r = 14.2 - 3.4 * Math.sin(((t - 0.085) / 0.055) * Math.PI);
        } else if (t < 0.275) {
          r = 14.6 + 1.8 * Math.sin(((t - 0.14) / 0.135) * Math.PI);
        } else if (t < 0.345) {
          r = 16.8;
        } else {
          const u = (t - 0.345) / 0.655;
          r = 15.8 * Math.pow(1 - u, 0.88) + 1.1 * (1 - u);
          if (u > 0.94) r = Math.max(1.4, r);
        }
        const cx = sx + dx * t;
        const cy = sy + dy * t;
        const isRingLine =
          Math.abs(t - 0.112) < 0.009 ||
          Math.abs(t - 0.273) < 0.009 ||
          Math.abs(t - 0.345) < 0.009;
        const isFerrule = t >= 0.275 && t < 0.345;
        const rimDark = isFerrule && (t < 0.283 || t > 0.337);
        const inFluteT = t > 0.46 && t < 0.86;
        const fluteSin = inFluteT ? Math.sin(((t - 0.46) / 0.4) * Math.PI) : 0;
        const t25 = t * 25;
        const t42 = t * 42;
        const invR = 1 / Math.max(1.2, r);

        for (let k = -r; k <= r; k += 0.82) {
          const u = k * invR;
          if (u < -1 || u > 1) continue;
          const wx = (cx + nx * k + 0.5) | 0;
          const wy = (cy + ny * k + 0.5) | 0;
          if (wx < 4 || wy < 4 || wx > N - 5 || wy > N - 5) continue;
          let col;
          if (isRingLine && u > -0.82 && u < 0.92) {
            col = K;
          } else {
            const z = Math.sqrt(1 - u * u);
            if (isFerrule) {
              const dg = (u - glintCenter) * 3.1;
              const glint = dg * dg < 2.2 ? Math.exp(-dg * dg) : 0;
              let lum = 0.2 + 0.56 * z - 0.38 * u + glint * 0.68;
              if (rimDark) lum -= 0.4;
              if (glint > 0.42) col = W;
              else if (lum < 0.68 && u > -0.3 && Math.abs(Math.sin(u * 15 + phase * 1.2)) > 0.88) col = K;
              else col = bayer(wx, wy) < (1 - clamp(lum, 0.04, 0.98)) ? K : W;
            } else {
              const ang = u * (1.05 + 0.25 * u * u) + phase;
              const ring1 = Math.sin(t25 + Math.sin(ang * 2) * 1.7 + ang * 1.3);
              const grainLine = ring1 > 0.78 || Math.cos(t42 - ang * 2.1) > 0.88;
              const paleBand = ring1 < -0.7;
              let flute = 0;
              if (inFluteT) {
                const fu = u - fluteCenter;
                if (fu > -0.25 && fu < 0.25) flute = -0.22 * (1 - Math.abs(fu) * 4) * fluteSin;
              }
              const ds = (u - specCenter) * 3.1;
              const spec = ds * ds < 2.2 ? Math.exp(-ds * ds) * 0.46 : 0;
              let lum = 0.24 + 0.58 * z - 0.35 * u + flute + spec + (paleBand ? 0.1 : 0);
              if (u > 0.68) lum -= 0.18;
              if (spec > 0.26 && u < -0.05) col = grainLine && bayer(wx, wy) < 0.22 ? K : W;
              else if (grainLine && lum < 0.82) col = K;
              else col = bayer(wx, wy) < (1 - clamp(lum, 0.05, 0.97)) ? K : W;
            }
          }
          cur[wy * N + wx] = col;
          if (wx < bx0) bx0 = wx;
          if (wx > bx1) bx1 = wx;
          if (wy < by0) by0 = wy;
          if (wy > by1) by1 = wy;
        }
      }
      px(ex, ey, W);
      px(ex - ux, ey - uy, W);
      px(ex - ux * 2, ey - uy * 2, W);
    }, 2);
  }

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.3));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c + 1) px(cx + dx, cy + dy, W);
        }
      }
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const shift = Math.sin(ph) * 3.8;
    const open = 2.0 * Math.sin(ph);
    main.fill(0);

    // Back hemp strands curling around the fid
    part(() => {
      ropeTube([
        [24, 46], [40, 38], [62, 41 - open], [86, 54],
        [106, 75], [119, 98], [124, 119]
      ], 8.8, 0.4, true);
    }, 2);
    part(() => {
      ropeTube([
        [45, 102], [64, 118 + open], [89, 125], [114, 117]
      ], 8.2, 1.8, true);
    }, 2);

    // Hero conical wooden fid spike
    drawFid(shift, ph);

    // Foreground thick hemp strand crossing over the fid waist
    part(() => {
      ropeTube([
        [40, 50], [57, 66 + open], [76, 83 + open],
        [94, 99], [111, 115]
      ], 9.2, 2.3, false);
    }, 2);

    // Crisp glints on tip and brass ferrule
    const g1 = (f + 4) % 48;
    if (g1 < 12) {
      const rr = [0, 3, 5, 7, 8, 7, 5, 4, 3, 2, 1, 0][g1];
      if (rr >= 2) sparkle(128 + shift * 0.6, 30 - shift * 0.6, rr);
    }
    const g2 = (f + 28) % 48;
    if (g2 < 10) {
      const rr = [0, 3, 5, 6, 5, 4, 3, 2, 1, 0][g2];
      if (rr >= 2) sparkle(52 + shift * 0.6, 98 - shift * 0.6, rr);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_rope_fid_spike_mono;
},
function(){
const iced_osmanthus_oolong_mono = (() => {
  // 金木犀が浮かぶ黄金の烏龍茶 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 76;
  function halfW(y) {
    const t = clamp((y - 24) / 110, 0, 1);
    return 44 - t * 10.5;
  }

  function iceCube(cx, cy, r, ang, submerged) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const pts = [rot(-r, -r), rot(r, -r), rot(r, r), rot(-r, r)];
    poly(pts, (x, y) => {
      const dx = (x - cx) * ca + (y - cy) * sa;
      const dy = -(x - cx) * sa + (y - cy) * ca;
      if (dx < -r + 2 || dy < -r + 2) return W;
      if (dx > r - 2 || dy > r - 2) return K;
      if (submerged) {
        const shade = dx + dy > r * 0.25 ? 0.34 : 0.12;
        return bayer(x, y) < shade ? K : W;
      }
      if (dx + dy < -r * 0.18) return W;
      if (Math.abs(dx - dy) < 1.2 && dx > -r * 0.4 && dx < r * 0.4) return K;
      return bayer(x, y) < 0.24 ? K : W;
    });
    // Crisp engraved edge around ice cube
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4];
      line(a[0], a[1], b[0], b[1], i < 2 ? K : K, 1.4);
    }
    // Bright inner top-left highlight bevel
    const h0 = rot(-r + 2.5, r - 3.5), h1 = rot(-r + 2.5, -r + 2.5), h2 = rot(r - 3.5, -r + 2.5);
    line(h0[0], h0[1], h1[0], h1[1], W, 1.6);
    line(h1[0], h1[1], h2[0], h2[1], W, 1.6);
  }

  function blossom(cx, cy, big) {
    const r = big ? 4.8 : 3.2;
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    // Ink outline halo for crisp readability over pale tea
    for (let i = 0; i < 4; i++) {
      oval(cx + dirs[i][0] * r * 0.72, cy + dirs[i][1] * r * 0.72, r * 0.68, r * 0.68, K);
    }
    // Crisp 4 petals
    for (let i = 0; i < 4; i++) {
      oval(cx + dirs[i][0] * r * 0.72, cy + dirs[i][1] * r * 0.72, r * 0.44, r * 0.44, i === 2 ? (big ? W : K) : W);
    }
    // Tiny dark center dot
    px(cx, cy, K);
    if (big) {
      px(cx + 1, cy, K);
      px(cx, cy + 1, K);
    }
  }

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.fill(0);

    // Delicate osmanthus twig peeking behind lower-right corner
    part(() => {
      line(108, 130, 128, 112, K, 2.2);
      oval(122, 126, 11, 5.2, (x, y, u, v) => {
        if (Math.abs(v) < 0.14) return K;
        return bayer(x, y) < (0.38 + u * 0.25 + v * 0.22) ? K : W;
      });
      oval(127, 114, 7.5, 4.4, (x, y, u, v) => {
        if (Math.abs(v) < 0.15) return K;
        return bayer(x, y) < (0.3 + u * 0.28 + v * 0.25) ? K : W;
      });
    }, 2);

    // Main glass tumbler
    part(() => {
      const surfY = 47 + Math.sin(ph) * 1.6;

      // Clear upper rim cavity (white interior with delicate glass edge lines)
      oval(CX, 24, 44, 11.2, (x, y, u, v) => {
        if (v < -0.58) return bayer(x, y) < 0.2 ? K : W;
        return W;
      });
      for (let y = 24; y <= Math.floor(surfY); y++) {
        const hw = halfW(y);
        for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
          const u = (x - CX) / hw;
          let col = W;
          if (Math.abs(u) > 0.89 && bayer(x, y) < 0.35) col = K;
          if (u > 0.72 && u < 0.8 && ((y - x) & 3) === 0) col = K;
          px(x, y, col);
        }
      }

      // Luminous golden oolong tea (engraved airy halftone -> richer amber lower down)
      for (let y = Math.floor(surfY); y <= 118; y++) {
        const hw = halfW(y) - 2.4;
        const depth = (y - surfY) / (118 - surfY);
        for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
          const u = (x - CX) / hw;
          let dark = 0.08 + depth * 0.44 + Math.pow(Math.abs(u), 2.2) * 0.32;
          if (u < -0.35 && u > -0.64) dark -= 0.16; // glowing translucent light shaft
          if (u > 0.55) dark += 0.12;
          // Subtle horizontal water engraving ripples
          if ((y & 7) === 0 && Math.abs(u) < 0.7 && depth > 0.18 && bayer(x, y) < 0.25) {
            px(x, y, K);
          } else {
            px(x, y, bayer(x, y) < clamp(dark, 0.03, 0.78) ? K : W);
          }
        }
      }

      // Thick heavy glass bottom base
      for (let y = 118; y <= 134; y++) {
        const hw = halfW(y);
        const k = (y - 118) / 16;
        for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
          const u = (x - CX) / hw;
          let col;
          if (k < 0.22) {
            col = bayer(x, y) < (Math.abs(u) < 0.55 ? 0.58 : 0.78) ? K : W;
          } else if (k < 0.74) {
            const diag = ((x + y) % 5) === 0;
            col = Math.abs(u) < 0.58 ? (diag ? K : W) : (bayer(x, y) < 0.38 ? K : W);
          } else {
            col = Math.abs(u) < 0.5 ? W : (bayer(x, y) < 0.65 ? K : W);
          }
          px(x, y, col);
        }
      }
      // Base horizontal glass divider lines
      for (let x = Math.round(CX - halfW(118)); x <= Math.round(CX + halfW(118)); x++) {
        px(x, 118, K);
        px(x, 121, W);
      }
      oval(CX, 134, 31.5, 5.5, (x, y, u, v) => {
        if (Math.abs(u * u + v * v - 0.85) < 0.18) return K;
        return Math.abs(u) < 0.48 && v < 0.1 ? W : (bayer(x, y) < 0.36 ? K : W);
      });

      // Submerged bobbing ice cubes (3 cubes swirling softly)
      const b1 = Math.sin(ph) * 3.0;
      const b2 = Math.sin(ph + 2.1) * 2.6;
      const b3 = Math.sin(ph + 4.2) * 2.2;
      iceCube(58, 66 + b1, 11.8, 0.22 + Math.sin(ph) * 0.11, true);
      iceCube(94, 71 + b2, 11.2, -0.34 + Math.cos(ph) * 0.1, true);
      iceCube(75, 95 + b3, 10.6, 0.48 + Math.sin(ph + 1.0) * 0.08, true);

      // Liquid surface meniscus ellipse
      oval(CX, surfY, 39.2, 9.2, (x, y, u, v) => {
        const edge = u * u + v * v;
        if (edge > 0.86) return K;
        if (v < -0.45) return W;
        return bayer(x, y) < (0.06 + Math.max(0, v) * 0.14) ? K : W;
      });
      // Tops of ice cubes peeking out above meniscus
      iceCube(60, surfY + 1 + b1 * 0.55, 9.6, 0.25 + Math.sin(ph) * 0.09, false);
      iceCube(90, surfY + 3 + b2 * 0.48, 8.8, -0.28 + Math.cos(ph) * 0.08, false);

      // Floating osmanthus blossoms gently swirling across surface
      const surfFlowers = [
        [52 + Math.cos(ph) * 5.0, surfY - 1 + Math.sin(ph) * 2.2, true],
        [74 + Math.cos(ph + 1.7) * 6.5, surfY + 3 + Math.sin(ph + 1.7) * 2.4, true],
        [98 + Math.cos(ph + 3.4) * 4.5, surfY - 0.5 + Math.sin(ph + 3.4) * 1.9, false],
        [67 + Math.cos(ph + 4.8) * 5.2, surfY - 3 + Math.sin(ph + 4.8) * 1.6, false],
        [85 + Math.cos(ph + 0.9) * 4.0, surfY + 5 + Math.sin(ph + 0.9) * 1.5, false]
      ];
      for (let i = 0; i < surfFlowers.length; i++) {
        blossom(surfFlowers[i][0], surfFlowers[i][1], surfFlowers[i][2]);
      }

      // Drifting blossoms inside tea body
      blossom(51 + Math.sin(ph + 0.7) * 3.8, 106 + Math.cos(ph) * 2.8, false);
      blossom(96 + Math.sin(ph + 2.6) * 3.4, 101 + Math.cos(ph + 2.0) * 2.4, false);
      blossom(74 + Math.sin(ph + 4.1) * 4.2, 81 + Math.cos(ph + 3.5) * 2.5, true);

      // Crisp left specular glass highlight stripe & fine right reflection
      const sheenShift = Math.sin(ph) * 2.2;
      for (let y = 30; y <= 122; y++) {
        const hw = halfW(y);
        const lx = CX - hw + 6.5 + sheenShift * 0.25;
        if (y % 18 !== 0) {
          px(lx - 1, y, K);
          px(lx, y, W);
          px(lx + 1, y, W);
          px(lx + 2, y, W);
          px(lx + 3, y, W);
        }
        const rx = CX + hw - 5.5;
        if ((y & 3) < 2 && y > 36 && y < 114) {
          px(rx, y, W);
          px(rx + 1, y, K);
        }
      }

      // Condensation beads (one sliding gently down)
      const dropY = 58 + ((f * 1.1) % 52);
      oval(104, dropY, 2.0, 2.8, (x, y, u, v) => (v > 0.2 || u > 0.3 ? K : W));
      oval(49, 86, 2.0, 2.6, (x, y, u, v) => (v > 0.2 ? K : W));
      oval(107, 56, 1.8, 2.4, (x, y, u, v) => (v > 0.2 ? K : W));

      // Double-line glass rim ellipse
      for (let i = 0; i <= 160; i++) {
        const a = (i / 160) * Math.PI * 2;
        const rx = CX + Math.cos(a) * 44;
        const ry = 24 + Math.sin(a) * 11.2;
        px(rx, ry, K);
        px(rx, ry + 1, Math.sin(a) > 0 ? W : K);
        if (Math.sin(a) > 0.15 && Math.abs(Math.cos(a)) < 0.85) px(rx, ry + 2, W);
      }
      // Subtle glass side inner wall lines
      for (let y = 26; y <= 130; y++) {
        const hw = halfW(y);
        px(CX - hw + 1.5, y, W);
        px(CX + hw - 1.5, y, K);
      }
    }, 3);

    // Fallen osmanthus blossom on lower-right
    part(() => blossom(118, 118, true), 1);

    // Rim & ice sparkles
    const s1 = (f + 10) % 48;
    if (s1 < 10) {
      const r = [0, 3, 5, 7, 6, 5, 3, 2, 1, 0][s1];
      if (r >= 2) sparkle(50, 38, r);
    }
    const s2 = (f + 32) % 48;
    if (s2 < 10) {
      const r = [0, 2, 4, 6, 5, 4, 2, 1, 0, 0][s2];
      if (r >= 2) sparkle(100, 62, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_osmanthus_oolong_mono;
},
function(){
const vintage_hall_cane_stand_mono = (() => {
  // 銅板飾りの木製ステッキ立て 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const xx = x + i, yy = y + j;
        px(xx, yy, typeof fn === "function" ? fn(xx, yy, i, j) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function woodShade(x, y, baseDark) {
    const grain = Math.sin(x * 0.55 + Math.sin(y * 0.08) * 1.4) * 0.14;
    const d = clamp(baseDark + grain, 0.08, 0.94);
    return bayer(x, y) < d ? K : W;
  }
  function finial(cx, cy, lit) {
    // Turned brass sphere finial
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.3) {
          let c = K;
          if (lit) c = dx + dy < 2 ? W : K;
          else if (dx + dy < -0.5) c = W;
          else if (d < 2.2) c = bayer(cx + dx, cy + dy) < 0.28 ? K : W;
          else c = bayer(cx + dx, cy + dy) < 0.72 ? K : W;
          px(cx + dx, cy + dy, c);
        }
      }
    }
    rect(cx - 4, cy + 4, 9, 2, (x, y) => (y === cy + 4 && x < cx + 2 ? W : K));
  }

  // Pre-bake static wooden stand + relief heightfield so animation runs super fast
  const baseBuf = new Uint32Array(N * N);
  const reliefX0 = 43, reliefY0 = 56, reliefW = 70, reliefH = 60;
  const reliefHmap = new Float32Array(reliefW * reliefH);

  for (let j = 0; j < reliefH; j++) {
    for (let i = 0; i < reliefW; i++) {
      const x = reliefX0 + i, y = reliefY0 + j;
      const dx = x - 77.5, dy = y - 85.5;
      const adx = Math.abs(dx), ady = Math.abs(dy);
      const dist = Math.hypot(dx, dy);
      let h = 0.28;
      // Double beaded border frame
      if (i === 3 || i === reliefW - 4 || j === 3 || j === reliefH - 4) h = 0.86;
      else if (i === 5 || i === reliefW - 6 || j === 5 || j === reliefH - 6) h = 0.08;
      else if (i === 7 || i === reliefW - 8 || j === 7 || j === reliefH - 8) h = 0.74;
      // Diamond medallion frame
      const diamond = adx * 0.9 + ady * 1.06;
      if (Math.abs(diamond - 24.5) < 2.4) h = 0.88;
      else if (Math.abs(diamond - 24.5) < 4.2) h = 0.08;
      // 8-petal embossed floral rosette
      const ang = Math.atan2(dy, dx);
      const petal = Math.cos(ang * 4) * 5.2 + 13.0;
      if (dist < petal && dist > 4.6) {
        h = 0.56 + 0.36 * Math.sin(((dist - 4.6) / (petal - 4.6)) * Math.PI);
        if (Math.abs(Math.sin(ang * 4)) < 0.14) h -= 0.22;
      } else if (dist <= 4.6) {
        h = dist < 2.2 ? 0.96 : 0.72;
      }
      // Corner acanthus scroll flourishes
      const cx0 = 27 - adx, cy0 = 21 - ady;
      const cd = Math.hypot(cx0 - 3, cy0 - 3);
      if (cd < 5.6 && cd > 2.2 && adx > 17 && ady > 12) h = 0.8;
      // Hammered copper micro-dimple texture
      const dimp = Math.sin(x * 0.95) * Math.cos(y * 0.95) * 0.07;
      reliefHmap[j * reliefW + i] = clamp(h + dimp, 0.02, 0.98);
    }
  }

  main.fill(0);
  part(() => {
    // Upper trapezoid rim opening
    poly([[42, 24], [114, 24], [126, 42], [30, 42]], (x, y) => woodShade(x, y, 0.42));
    // Dark recessed four-compartment interior
    poly([[47, 26], [109, 26], [117, 40], [39, 40]], (x, y) => {
      if (y < 31) return K;
      return ((x + y) & 1) === 0 || (x - y) % 4 === 0 ? K : W;
    });
    // Crisp top bevel highlights
    rect(43, 24, 70, 2, W);
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      px(42 - t * 12, 24 + i, W);
      px(43 - t * 12, 24 + i, W);
      px(113 + t * 12, 24 + i, K);
    }
    // 3D wooden cross divider (four compartments)
    poly([[75, 26], [81, 26], [81, 41], [75, 41]], (x) => (x < 78 ? W : K));
    rect(39, 32, 78, 5, (x, y) => (y < 34 ? W : y === 34 ? (bayer(x, y) < 0.45 ? K : W) : K));
    px(76, 32, W); px(77, 32, W); px(79, 35, K);

    // Main front frame body
    rect(30, 42, 96, 86, (x, y) => woodShade(x, y, 0.62));
    // Left and right outer side thickness cheeks
    rect(27, 44, 3, 82, (x, y) => woodShade(x, y, 0.46));
    rect(126, 44, 3, 82, (x, y) => woodShade(x, y, 0.84));
    // Corner heavy vertical wood posts
    rect(30, 42, 11, 86, (x, y) => {
      if (x <= 32) return W;
      if (x >= 39) return K;
      return woodShade(x, y, 0.56);
    });
    rect(115, 42, 11, 86, (x, y) => {
      if (x === 115) return bayer(x, y) < 0.35 ? K : W;
      if (x >= 123) return K;
      return woodShade(x, y, 0.72);
    });

    // Upper horizontal carved molding rail
    rect(28, 42, 100, 9, (x, y) => {
      if (y <= 43) return W;
      if (y === 44) return bayer(x, y) < 0.4 ? K : W;
      if (y === 49 || y === 50) return K;
      return woodShade(x, y, 0.52);
    });
    rect(30, 51, 96, 4, K);
    // Lower horizontal carved molding rail
    rect(30, 117, 96, 4, K);
    rect(28, 121, 100, 9, (x, y) => {
      if (y <= 122) return W;
      if (y === 128 || y === 129) return K;
      return woodShade(x, y, 0.64);
    });

    // Drip tray peek + corner wooden bracket feet
    rect(33, 130, 90, 4, (x, y) => (y === 131 ? (bayer(x, y) < 0.35 ? K : W) : K));
    rect(30, 130, 12, 9, (x, y) => {
      if (x <= 33) return W;
      if (x >= 40) return K;
      return woodShade(x, y, 0.6);
    });
    rect(114, 130, 12, 9, (x, y) => {
      if (x <= 116) return bayer(x, y) < 0.4 ? K : W;
      if (x >= 123) return K;
      return woodShade(x, y, 0.76);
    });
    // Subtle arch trim dots along bottom drip tray
    for (let x = 48; x <= 108; x += 12) {
      px(x, 132, W); px(x + 1, 132, W);
    }

    // Back corner brass finials
    finial(45, 19, false);
    finial(111, 19, false);
    // Recessed copper border frame
    rect(41, 55, 74, 62, K);
  }, 3);

  baseBuf.set(main);

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sweepPos = (f / 48) * 116;
    main.set(baseBuf);

    // Animated hammered copper relief panel with flowing metallic sheen
    for (let j = 0; j < reliefH; j++) {
      const y = reliefY0 + j;
      for (let i = 0; i < reliefW; i++) {
        const x = reliefX0 + i;
        const h = reliefHmap[j * reliefW + i];
        const dx = x - 77.5, dy = y - 85.5;
        const diag = ((i * 0.92 + j * 0.68 - sweepPos) % 116 + 174) % 116 - 58;
        const sheen1 = Math.exp(-Math.pow(diag / 13.0, 2)) * 0.65;
        const sheen2 = Math.exp(-Math.pow((diag + 42) / 9.0, 2)) * 0.28;
        const dir = -dx * 0.006 - dy * 0.008;
        const lum = clamp(h + dir + (sheen1 + sheen2) * (0.45 + h * 0.82), 0.02, 0.99);
        main[y * N + x] = bayer(x, y) < (1 - lum) ? K : W;
      }
    }
    // Corner hammered copper rivets
    const rivets = [[45, 58], [110, 58], [45, 113], [110, 113]];
    for (let k = 0; k < rivets.length; k++) {
      const rx = rivets[k][0], ry = rivets[k][1];
      main[ry * N + rx] = W;
      main[ry * N + rx + 1] = W;
      main[(ry + 1) * N + rx] = W;
      main[(ry + 1) * N + rx + 1] = K;
    }

    // Front brass corner finials (glinting sequentially)
    part(() => {
      finial(35, 37, f >= 8 && f < 16);
      finial(121, 37, f >= 26 && f < 34);
    }, 2);

    // Sparkles flashing as the copper sheen passes over rosette and corner scroll
    const g1 = (f - 18 + 48) % 48;
    if (g1 < 12) {
      const rr = [0, 3, 5, 7, 8, 6, 5, 4, 2, 1, 0, 0][g1];
      if (rr >= 2) sparkle(77, 85, rr);
    }
    const g2 = (f - 34 + 48) % 48;
    if (g2 < 10) {
      const rr = [0, 2, 4, 6, 5, 4, 3, 2, 1, 0][g2];
      if (rr >= 2) sparkle(98, 102, rr);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_hall_cane_stand_mono;
},
function(){
const bioluminescent_tide_bay_mono = (() => {
  // 青白い波が打ち寄せる夜の砂浜 12fps・48コマ（背景・枠付き情景）
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  // Rounded woodcut frame card (132 x 124 inner + 2px crisp border = 136 x 128, 87% occupancy!)
  const X0 = 12, X1 = 143, Y0 = 16, Y1 = 139;
  const CORNER_R = 9;
  function inCard(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = Math.max(X0 + CORNER_R - x, 0, x - (X1 - CORNER_R));
    const dy = Math.max(Y0 + CORNER_R - y, 0, y - (Y1 - CORNER_R));
    return dx * dx + dy * dy <= CORNER_R * CORNER_R + 1.5;
  }
  function inOuter(x, y) {
    if (x < X0 - 2 || x > X1 + 2 || y < Y0 - 2 || y > Y1 + 2) return false;
    const dx = Math.max(X0 + CORNER_R - x, 0, x - (X1 - CORNER_R));
    const dy = Math.max(Y0 + CORNER_R - y, 0, y - (Y1 - CORNER_R));
    return dx * dx + dy * dy <= (CORNER_R + 2) * (CORNER_R + 2) + 1.5;
  }

  // Pre-bake card frame, velvet sky, headlands, and crescent moon
  const staticCard = new Uint32Array(N * N);
  const SKY_Y = 65;

  for (let y = Y0 - 2; y <= Y1 + 2; y++) {
    for (let x = X0 - 2; x <= X1 + 2; x++) {
      if (!inCard(x, y)) {
        if (inOuter(x, y)) staticCard[y * N + x] = K;
        continue;
      }
      // Subtle engraved white pinstripe inside outer ink frame
      const isEdge1 = !inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1);
      const isEdge2 = !inCard(x - 2, y) || !inCard(x + 2, y) || !inCard(x, y - 2) || !inCard(x, y + 2);
      if (isEdge1) {
        staticCard[y * N + x] = W;
        continue;
      }
      if (isEdge2) {
        staticCard[y * N + x] = K;
        continue;
      }

      if (y < SKY_Y) {
        const t = (y - Y0) / (SKY_Y - Y0);
        // Deep night sky lightening subtly into misty horizon band
        const inkProb = 0.96 - Math.pow(t, 2.2) * 0.24;
        let col = bayer(x, y) < inkProb ? K : W;
        // Soft backlit halo dots around crescent moon
        const md = Math.hypot(x - 106, y - 35);
        if (md < 22 && md > 10 && bayer(x, y) < (0.16 * (1 - (md - 10) / 12))) col = W;
        // Distant silhouetted rocky headlands framing left & right
        const leftRidge = SKY_Y - Math.max(0, 16 - (x - X0) * 0.44 - Math.sin(x * 0.16) * 2.4);
        const rightRidge = SKY_Y - Math.max(0, 13 - (X1 - x) * 0.38 - Math.cos(x * 0.19) * 1.9);
        if (y >= leftRidge || y >= rightRidge) {
          const ridgeY = Math.min(leftRidge, rightRidge);
          col = (y - ridgeY < 1.6 && ((x + y) & 1) === 0) ? W : K;
        }
        staticCard[y * N + x] = col;
      }
    }
  }

  // Carve crisp luminous crescent moon into static sky
  const MCX = 106, MCY = 35;
  for (let dy = -12; dy <= 12; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const d1 = dx * dx + dy * dy;
      const d2 = (dx - 5.2) * (dx - 5.2) + (dy + 2.2) * (dy + 2.2);
      if (d1 <= 108 && d2 > 76) {
        staticCard[(MCY + dy) * N + (MCX + dx)] = W;
      }
    }
  }

  const STARS = [
    [25, 29, 0], [41, 38, 12], [58, 25, 24], [74, 42, 36], [90, 29, 6],
    [125, 34, 18], [133, 47, 30], [32, 50, 42], [65, 48, 15], [87, 50, 27],
    [119, 54, 9], [49, 31, 33], [78, 26, 20], [36, 36, 39]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(staticCard);

    const w1 = Math.sin(ph);
    const w2 = Math.sin(ph - 1.9);
    const glow1 = 0.56 + 0.44 * Math.cos(ph - 0.5);
    const glow2 = 0.46 + 0.44 * Math.cos(ph - 2.4);

    for (let y = SKY_Y; y <= Y1 - 2; y++) {
      for (let x = X0 + 2; x <= X1 - 2; x++) {
        if (!inCard(x, y)) continue;
        if (staticCard[y * N + x]) continue;
        const nx = (x - X0) / (X1 - X0);
        const baseShore = 101 + (1 - nx) * 18 - Math.sin(nx * Math.PI) * 12;
        const crest1 = baseShore - 6.5 + w1 * 8.5 + Math.sin(x * 0.11 + ph) * 2.4;
        const crest2 = baseShore - 22.5 + w2 * 6.8 + Math.sin(x * 0.13 - ph + 1.2) * 2.2;

        let col = K;
        if (y > crest1 + 2.8) {
          // Wet dark beach sand with glowing wash beneath crest + plankton specks
          const sDist = y - crest1;
          if (sDist < 12 && glow1 > 0.35) {
            const pWhite = glow1 * (1 - sDist / 12.5) * 0.58;
            col = bayer(x, y) < pWhite ? W : K;
          } else {
            const dt = (y - 102) / 36;
            col = bayer(x, y) < (0.86 + dt * 0.08) ? K : W;
          }
          // Twinkling bioluminescent plankton grains left behind on wet sand
          if (sDist > 3.5 && sDist < 19) {
            const hsh = (x * 37 + y * 17) % 41;
            if (hsh === 0 || (hsh === 13 && glow1 < 0.78)) {
              if (((x + y + (f >> 2)) % 3) !== 0) col = W;
            }
          }
        } else if (Math.abs(y - crest1) <= 2.8) {
          // Primary dazzling bioluminescent wave edge
          const d = Math.abs(y - crest1);
          if (d < 1.35) col = W;
          else col = bayer(x, y) < (glow1 > 0.52 ? 0.78 : 0.52) ? W : K;
        } else if (y > crest2 + 2.6) {
          // Glowing surf zone between wave 1 and wave 2
          const d1 = crest1 - y;
          if (d1 < 5.2) col = bayer(x, y) < 0.65 ? W : K;
          else if (d1 < 11.5) col = bayer(x, y) < 0.28 ? W : K;
          else col = ((y & 3) === 0 && ((x + (f >> 1)) & 7) < 3) ? W : K;
        } else if (Math.abs(y - crest2) <= 2.6) {
          // Secondary glowing wave arc
          const d = Math.abs(y - crest2);
          if (d < 1.15) col = W;
          else col = bayer(x, y) < (glow2 > 0.55 ? 0.68 : 0.42) ? W : K;
        } else {
          // Offshore night sea with rhythmic horizontal woodcut wave lines
          const ot = (y - SKY_Y) / 34;
          const rip = Math.sin(y * 0.42 - ph * 2 + x * 0.08);
          if (rip > 0.78) col = (x & 3) < 2 ? W : K;
          else col = bayer(x, y) < (0.94 - ot * 0.14) ? K : W;
          // Sparkling moonlight reflection path across dark sea
          const mw = 4 + (y - SKY_Y) * 0.58;
          const drift = Math.sin(y * 0.34 + ph) * 3.0;
          if (Math.abs(x - MCX + drift) < mw) {
            if (((y + (f >> 2)) & 3) === 0 && ((x * 5 + y * 3 + f) % 7) < 3) col = W;
            else if (((y + 1) % 6) === 0 && Math.abs(x - MCX + drift) < mw * 0.55) col = W;
          }
        }
        main[y * N + x] = col;
      }
    }

    // Crisp twinkling pixel stars across the night sky
    for (let i = 0; i < STARS.length; i++) {
      const sx = STARS[i][0], sy = STARS[i][1], off = STARS[i][2];
      const t = (f + off) % 48;
      main[sy * N + sx] = W;
      if (t >= 2 && t <= 6) {
        const arm = t === 4 ? 3 : 2;
        for (let k = -arm; k <= arm; k++) {
          main[sy * N + sx + k] = W;
          main[(sy + k) * N + sx] = W;
        }
      } else if (t > 6 && t < 11) {
        main[sy * N + sx - 1] = W;
        main[sy * N + sx + 1] = W;
        main[(sy - 1) * N + sx] = W;
        main[(sy + 1) * N + sx] = W;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bioluminescent_tide_bay_mono;
},
function(){
const spine_sacrum_tailbone_mono = (() => {
  // 美しい曲線の尾てい骨 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5 || !c) return;
    cur[yi * N + xi] = c;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), y0 = Math.max(3, by0 - thick);
    const x1 = Math.min(N - 4, bx1 + thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (temp[idx]) {
          main[idx] = temp[idx];
          continue;
        }
        let hit = false;
        for (let r = 1; r <= thick && !hit; r++) {
          if (temp[idx - r] || temp[idx + r] || temp[idx - r * N] || temp[idx + r * N]) hit = true;
        }
        if (hit) main[idx] = K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function boneTone(x, y, lum, curvedHatch) {
    const l = clamp(lum, 0.04, 0.98);
    // Classical anatomical engraving lines inside shadowed zones
    if (l < 0.56 && curvedHatch && ((Math.round(x * 0.45 + y * 0.35) % 4) === 0)) {
      return K;
    }
    return bayer(x, y) < (1 - l) ? K : W;
  }
  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const c = Math.max(1, Math.floor(r * 0.25));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) px(cx + dx, cy + dy, W);
    }, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const swayTop = Math.sin(ph) * 2.1;
    const sheenY = 20 + (f / 48) * 118;
    main.fill(0);

    // 4 articulated coccyx segments swaying softly underneath apex
    const coccyx = [
      { y: 105, rx: 14.5, ry: 5.8 },
      { y: 116, rx: 10.6, ry: 5.0 },
      { y: 126, rx: 7.4, ry: 4.5 },
      { y: 134, rx: 4.5, ry: 4.0 }
    ];
    for (let i = coccyx.length - 1; i >= 0; i--) {
      const seg = coccyx[i];
      const dx = Math.sin(ph - i * 0.46) * (2.0 + i * 1.25);
      const dy = Math.cos(ph - i * 0.35) * 0.8;
      part(() => {
        oval(78 + dx, seg.y + dy, seg.rx, seg.ry, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const groove = Math.exp(-Math.pow(u * 2.8, 2)) * 0.22;
          const sheen = Math.exp(-Math.pow((seg.y - sheenY) / 9.5, 2)) * 0.28;
          const lum = 0.26 + 0.62 * z - 0.24 * u - 0.26 * v - groove + sheen;
          return boneTone(x, y, lum, false);
        });
        px(77 + dx, seg.y + dy - seg.ry + 1.5, W);
        px(78 + dx, seg.y + dy - seg.ry + 1.5, W);
      }, 2);
    }

    // Main sculpted triangular sacrum bone
    part(() => {
      // Twin superior articular horns
      for (const side of [-1, 1]) {
        oval(78 + swayTop + side * 18.2, 23.5, 7.6, 8.4, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return boneTone(x, y, 0.3 + 0.6 * z - 0.26 * u - 0.26 * v, true);
        });
      }
      // S1 upper oval vertebral body face
      oval(78 + swayTop, 25.8, 14.5, 7.4, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const rim = u * u + v * v > 0.72 && v < 0.2;
        if (rim) return W;
        return boneTone(x, y, 0.36 + 0.56 * z - 0.28 * v - 0.16 * u, false);
      });

      // Graceful winged inverted-triangle body (y: 28..102)
      for (let y = 28; y <= 102; y++) {
        const t = (y - 28) / 74;
        const shift = swayTop * (1 - t * 0.55) + Math.sin(ph - 0.25) * t * 1.5;
        let hw = 47.5 * Math.pow(1 - t, 0.72) + 5.0 * (1 - t);
        if (t < 0.24) hw = 36.2 + 13.5 * Math.sin((t / 0.24) * Math.PI * 0.78);
        else hw -= Math.abs(Math.sin(t * Math.PI * 4.0)) * 2.0;

        const cx = 78 + shift;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const z = Math.sqrt(Math.max(0, 1 - u * u * 0.92));
          // Median sacral crest ridge + recessed concave side grooves
          const centerRidge = Math.exp(-Math.pow(u * 4.5, 2)) * 0.25;
          const sideGroove = Math.exp(-Math.pow((Math.abs(u) - 0.42) * 4.8, 2)) * -0.28;
          // 4 delicate horizontal transverse fusion seams
          let seam = 0;
          let seamInk = false;
          for (const st of [0.23, 0.46, 0.68, 0.86]) {
            if (Math.abs(t - st) < 0.016 && Math.abs(u) < 0.78) seamInk = true;
            else if (Math.abs(t - st) < 0.036) seam = (t < st ? -0.18 : 0.14) * (1 - Math.abs(u) * 0.55);
          }
          const sheen = Math.exp(-Math.pow((y - sheenY) / 11.0, 2)) * 0.24;
          const lum = 0.28 + 0.58 * z - 0.24 * u - 0.1 * t + centerRidge + sideGroove + seam + sheen;
          if (seamInk && bayer(x, y) < 0.72) {
            px(x, y, K);
          } else {
            px(x, y, boneTone(x, y, lum, Math.abs(u) > 0.36));
          }
        }
      }

      // 4 pairs of deeply shaded anatomical sacral foramina
      const holes = [
        [46, 18.6, 4.4, 4.8],
        [62, 15.2, 4.0, 4.3],
        [77, 11.8, 3.5, 3.8],
        [90, 8.8, 2.8, 3.0]
      ];
      for (let i = 0; i < holes.length; i++) {
        const hy = holes[i][0], hdx = holes[i][1], rx = holes[i][2], ry = holes[i][3];
        const t = (hy - 28) / 74;
        const shift = swayTop * (1 - t * 0.55) + Math.sin(ph - 0.25) * t * 1.5;
        for (const side of [-1, 1]) {
          const hx = 78 + shift + side * hdx;
          oval(hx, hy, rx, ry, (x, y, u, v) => {
            if (v < 0.28) return K;
            return bayer(x, y) < (0.76 - v * 0.3) ? K : W;
          });
          // Crisp bright lower lip highlight under each pore
          for (let dx = -Math.floor(rx * 0.7); dx <= Math.floor(rx * 0.7); dx++) {
            px(hx + dx, hy + ry + 1, W);
          }
        }
      }

      // Luminous median spine highlight ribbon
      for (let y = 32; y <= 96; y++) {
        const t = (y - 28) / 74;
        const shift = swayTop * (1 - t * 0.55) + Math.sin(ph - 0.25) * t * 1.5;
        px(78 + shift - 1, y, W);
        if ((y & 1) === 0) px(78 + shift, y, W);
      }
      // Subtle wing shoulder highlight
      for (let k = 0; k < 6; k++) {
        px(46 + swayTop + k, 35 - k * 0.4, W);
        px(46 + swayTop + k, 36 - k * 0.4, W);
      }
    }, 3);

    // Subtle ivory sparkles
    const s1 = (f + 6) % 48;
    if (s1 < 10) {
      const rr = [0, 3, 5, 7, 6, 4, 3, 2, 1, 0][s1];
      if (rr >= 2) sparkle(30, 29, rr);
    }
    const s2 = (f + 30) % 48;
    if (s2 < 10) {
      const rr = [0, 2, 4, 6, 5, 4, 2, 1, 0, 0][s2];
      if (rr >= 2) sparkle(96, 74, rr);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spine_sacrum_tailbone_mono;
}
]);
