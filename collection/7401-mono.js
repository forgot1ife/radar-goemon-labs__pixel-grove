window.pixelBatch("7401-mono",[
function(){
const harbor_floating_crane_mono = (() => {
  // 大きな鉄腕がそびえる起重機船 12fps・48コマ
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
    const d2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / d2, 0, 1);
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
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Pre-bake ship body & crane lattice into Uint8Array (0 transparent, 1 PAPER, 2 INK)
  const ship = new Uint8Array(size * size);
  function setS(x, y, v) {
    if (x >= 0 && x < size && y >= 0 && y < size) ship[y * size + x] = v;
  }

  function strokeBeam(ax, ay, bx, by, r, tone) {
    const minX = Math.max(0, Math.floor(Math.min(ax, bx) - r - 3));
    const maxX = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + r + 3));
    const minY = Math.max(0, Math.floor(Math.min(ay, by) - r - 3));
    const maxY = Math.min(size - 1, Math.ceil(Math.max(ay, by) + r + 3));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d = distSeg(x, y, ax, ay, bx, by);
        if (d > r + 1.8) continue;
        if (d > r) { setS(x, y, 2); continue; }
        const shade = tone + (((x + y) & 3) === 0 ? 2.5 : 0);
        setS(x, y, bayer[y & 3][x & 3] < shade ? 2 : 1);
      }
    }
  }

  // 1) Back steel support cable / stay rods behind main boom
  strokeBeam(63, 98, 99, 27, 1.3, 14);
  strokeBeam(54, 98, 69, 66, 1.6, 11);

  // 2) Tall Red A-Frame Lattice Crane Boom angling sharply up-right!
  // Base left (59, 98) & base right (85, 98) converging to pulley head (103, 27)
  const nodesL = [[60, 98], [70, 81], [80, 64], [89, 47], [97, 31]];
  const nodesR = [[86, 98], [92, 81], [97, 64], [102, 47], [106, 31]];

  // Internal diagonal X cross-bracing FIRST (leaving crisp open sky windows between bars!)
  for (let i = 0; i < nodesL.length - 1; i++) {
    strokeBeam(nodesL[i][0], nodesL[i][1], nodesR[i + 1][0], nodesR[i + 1][1], 1.7, 9.5);
    strokeBeam(nodesR[i][0], nodesR[i][1], nodesL[i + 1][0], nodesL[i + 1][1], 1.7, 11.5);
    strokeBeam(nodesL[i + 1][0], nodesL[i + 1][1], nodesR[i + 1][0], nodesR[i + 1][1], 1.8, 10.5);
  }
  // Main bold steel side chords with crisp engraved rivet highlights
  for (let i = 0; i < nodesL.length - 1; i++) {
    strokeBeam(nodesL[i][0], nodesL[i][1], nodesL[i + 1][0], nodesL[i + 1][1], 3.1, 6.2);
    strokeBeam(nodesR[i][0], nodesR[i][1], nodesR[i + 1][0], nodesR[i + 1][1], 3.1, 10.2);
  }
  // Boom pulley head wheel housing
  for (let y = 21; y <= 37; y++) {
    for (let x = 94; x <= 116; x++) {
      const d = Math.hypot(x - 105, y - 29);
      if (d > 8.6) continue;
      if (d > 6.5) { setS(x, y, 2); continue; }
      if (d < 2.2) { setS(x, y, 1); continue; }
      setS(x, y, bayer[y & 3][x & 3] < (x > 105 ? 11.5 : 6.0) ? 2 : 1);
    }
  }

  // 3) Crane turret machinery house (right-center deck)
  const cabPts = [[54, 86], [96, 86], [98, 104], [52, 104]];
  for (let y = 83; y <= 107; y++) {
    for (let x = 50; x <= 100; x++) {
      const d = polyDist(x, y, cabPts);
      if (d < 0) continue;
      if (d < 2.4) { setS(x, y, 2); continue; }
      if (y < 90) { setS(x, y, bayer[y & 3][x & 3] < 2.0 ? 2 : 1); continue; }
      let dens = 8.0 + (x > 80 ? 3.5 : 0);
      if (x % 6 === 0 && y > 90) dens += 3.0;
      setS(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  // 4) Compact white bridge wheelhouse on left deck
  // Roof mast & beacon
  strokeBeam(37, 57, 37, 68, 1.4, 14);
  for (let y = 52; y <= 58; y++) {
    for (let x = 34; x <= 40; x++) {
      const d = Math.hypot(x - 37, y - 55);
      if (d <= 3.0 && d > 1.7) setS(x, y, 2);
      else if (d <= 1.7) setS(x, y, 1);
    }
  }
  const housePts = [[24, 70], [49, 70], [51, 99], [22, 99]];
  for (let y = 67; y <= 101; y++) {
    for (let x = 20; x <= 53; x++) {
      const d = polyDist(x, y, housePts);
      if (d < 0) continue;
      if (d < 2.4) { setS(x, y, 2); continue; }
      // Overhanging bright roof cap
      if (y < 75) { setS(x, y, 1); continue; }
      if (y === 75) { setS(x, y, 2); continue; }
      // Dark bridge windows
      if (y >= 78 && y <= 86 && ((x >= 28 && x <= 35) || (x >= 39 && x <= 46))) {
        const glint = (x === 29 || x === 40) && y < 82;
        setS(x, y, glint ? 1 : 2);
        continue;
      }
      // Crisp bright white painted cabin walls with delicate side shade
      const dens = x > 42 ? 4.2 : 0.8;
      setS(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }
  // Tiny smokestack behind wheelhouse
  const stkPts = [[47, 74], [55, 74], [55, 88], [47, 88]];
  for (let y = 72; y <= 90; y++) {
    for (let x = 45; x <= 57; x++) {
      const d = polyDist(x, y, stkPts);
      if (d < 0) continue;
      if (d < 2.0) { setS(x, y, 2); continue; }
      setS(x, y, (y < 79 || x > 51) ? 2 : 1);
    }
  }

  // 5) Flat-bottomed steel barge hull with crisp side stripe & portholes
  const hullPts = [[16, 98], [134, 98], [138, 108], [131, 124], [24, 124], [18, 112]];
  for (let y = 95; y <= 127; y++) {
    for (let x = 13; x <= 141; x++) {
      const d = polyDist(x, y, hullPts);
      if (d < 0) continue;
      if (d < 2.7) { setS(x, y, 2); continue; }
      // Crisp deck rail edge highlight
      if (y < 103) {
        setS(x, y, bayer[y & 3][x & 3] < 2.2 ? 2 : 1);
        continue;
      }
      if (y === 103) { setS(x, y, 2); continue; }
      // Bright painted waterline stripe belt
      if (y >= 111 && y <= 115) {
        if (y === 111 || y === 115) { setS(x, y, 2); continue; }
        setS(x, y, bayer[y & 3][x & 3] < (x > 110 ? 7.5 : 3.5) ? 2 : 1);
        continue;
      }
      // Mid-dark steel barge plates with subtle vertical panel seams & rivets
      let dens = 7.2 + (y > 115 ? 4.8 : 0.0) + (x > 108 ? 2.5 : 0);
      if ((x - 16) % 18 === 0) dens += 3.5;
      setS(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }
  // Crisp bright circular portholes along hull side
  for (const px of [36, 56, 76, 96, 116]) {
    for (let y = 104; y <= 111; y++) {
      for (let x = px - 4; x <= px + 4; x++) {
        const d = Math.hypot(x - px, y - 107.2);
        if (d <= 3.6 && d > 2.1) setS(x, y, 2);
        else if (d <= 2.1) setS(x, y, 1);
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  // Draw dangling steel hoist cable, striped pulley block & curved iron hook
  function drawHookAssembly(bobY, hookDrop, swingX) {
    const topX = 109, topY = 34 + bobY;
    const blkX = 113 + swingX, blkY = 74 + bobY + hookDrop;
    // Taut cable line with crisp dark pixels
    const steps = Math.max(1, Math.ceil(Math.hypot(blkX - topX, blkY - topY)));
    for (let i = 0; i <= steps; i++) {
      const cx = topX + (blkX - topX) * (i / steps);
      const cy = topY + (blkY - topY) * (i / steps);
      plot(cx - 1, cy, PAPER);
      plot(cx, cy, INK);
      plot(cx + 1, cy, INK);
    }
    // Chunky warning-striped pulley block
    const bx = Math.round(blkX), by = Math.round(blkY);
    for (let y = by - 5; y <= by + 6; y++) {
      for (let x = bx - 5; x <= bx + 5; x++) {
        if (Math.abs(x - bx) === 5 || y === by - 5 || y === by + 6) {
          plot(x, y, INK);
        } else {
          const stripe = ((x + y) % 5) < 2;
          plot(x, y, stripe ? INK : PAPER);
        }
      }
    }
    // Sturdy curved J-shaped iron hook below block
    const hx = bx, hy = by + 11;
    for (let a = 0; a <= 18; a++) {
      const ang = -Math.PI * 0.45 + (a / 18) * (Math.PI * 1.4);
      const px = hx + Math.cos(ang) * 5.0;
      const py = hy + 3.0 + Math.sin(ang) * 5.2;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 5) plot(px + ox, py + oy, INK);
        }
      }
    }
    for (let a = 2; a <= 16; a++) {
      const ang = -Math.PI * 0.45 + (a / 18) * (Math.PI * 1.4);
      plot(hx + Math.cos(ang) * 5.0, hy + 3.0 + Math.sin(ang) * 5.2, PAPER);
    }
  }

  // Rolling scalloped harbor wave band covering lower hull waterline
  function drawWaves(t) {
    const phase = t / 48 * Math.PI * 2;
    for (let x = 14; x <= 142; x++) {
      const edgeFade = clamp(Math.min(x - 14, 142 - x) / 14, 0, 1);
      const crest = 119 + Math.sin(x * 0.145 - phase) * 3.8 + Math.sin(x * 0.08 + phase) * 1.4;
      const bot = 132 + Math.sin(x * 0.11 + phase * 0.5) * 2.0 * edgeFade;
      const yTop = Math.round(crest + (1 - edgeFade) * 6);
      const yBot = Math.round(bot);
      for (let y = yTop; y <= yBot; y++) {
        const dy = y - yTop;
        if (dy === 0 || dy === 1 || y === yBot) {
          plot(x, y, INK);
        } else if (dy <= 3) {
          plot(x, y, PAPER); // crisp white foam crest ribbon!
        } else {
          const waveLine = ((Math.round(x + phase * 6) + y * 3) % 7 === 0);
          const dens = 6.2 + dy * 0.58 + (waveLine ? 4.2 : 0);
          plot(x, y, bayer[y & 3][x & 3] < dens ? INK : PAPER);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph) * 1.8);
    const hookDrop = Math.sin(ph * 2) * 3.8;
    const swingX = Math.sin(ph + 0.8) * 2.2;

    data.fill(0);
    // Copy pre-baked floating crane hull & lattice shifted by bobY
    for (let y = 0; y < size; y++) {
      const sy = y - bobY;
      if (sy < 0 || sy >= size) continue;
      const dstRow = y * size;
      const srcRow = sy * size;
      for (let x = 0; x < size; x++) {
        const v = ship[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? INK : PAPER;
      }
    }

    drawHookAssembly(bobY, hookDrop, swingX);
    drawWaves(t);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return harbor_floating_crane_mono;
},
function(){
const cobalt_lightning_lance_mono = (() => {
  // 一直線に貫く蒼銀の雷槍閃光 12fps・48コマ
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

  function hash(n) {
    let h = Math.imul(n, 2654435761);
    h = (h ^ (h >>> 15)) * 2246822519;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  // Sweeping crisp thin vortex ribbon arcing behind/in front of the bolt
  function drawRingArc(cx, cy, rx, ry, rot, frontHalf, phaseOff) {
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    const steps = 34;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      if ((Math.sin(a + phaseOff) >= 0) !== frontHalf) continue;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      const px = Math.round(cx + lx * cosR - ly * sinR);
      const py = Math.round(cy + lx * sinR + ly * cosR);
      plot(px - 1, py, INK);
      plot(px + 1, py, INK);
      plot(px, py - 1, INK);
      plot(px, py + 1, INK);
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      if ((Math.sin(a + phaseOff) >= 0) !== frontHalf) continue;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      const px = Math.round(cx + lx * cosR - ly * sinR);
      const py = Math.round(cy + lx * sinR + ly * cosR);
      plot(px, py, PAPER);
    }
  }

  function drawSparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
  }

  // Pre-compute fast column-wise spine & radii so avgFrame stays well under 0.6ms!
  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const step = t >> 1;
    const ph = t / 48 * Math.PI * 2;
    data.fill(0);

    // 1) Sharp horizontal zigzag spine from x=18 to spear tip x=132
    const xs = [18, 34, 51, 68, 86, 104, 120, 132];
    const ys = [78];
    for (let i = 1; i < xs.length - 1; i++) {
      const dir = (i & 1) ? -1 : 1;
      const jitter = (hash(step * 17 + i * 11) - 0.5) * 6.0;
      const wave = Math.sin(ph * 2 + i * 1.15) * 3.8;
      ys.push(clamp(78 + dir * (6.2 + jitter * 0.45) + wave, 62, 94));
    }
    ys.push(78);

    // Back halves of clean tilted vortex rings
    const rings = [
      [50, 78, 9.5, 21, 0.48, ph * 2],
      [81, 78, 10.5, 24, -0.42, ph * 2 + 1.5],
      [110, 78, 9.5, 20, 0.46, ph * 2 + 3.0]
    ];
    for (const rg of rings) drawRingArc(rg[0], rg[1], rg[2], rg[3], rg[4], false, rg[5]);

    // 2) Fast column-by-column piercing lance rendering (clean pure white core + crisp halftone sheath + sharp ink rim!)
    const segCount = xs.length - 1;
    for (let x = 16; x <= 140; x++) {
      // Find spine segment containing x (fast linear interpolation)
      let seg = 0;
      while (seg < segCount - 1 && x > xs[seg + 1]) seg++;
      const xA = xs[seg], xB = xs[seg + 1];
      const u = clamp((x - xA) / (xB - xA), 0, 1);
      const sy = ys[seg] + (ys[seg + 1] - ys[seg]) * u;
      const pT = clamp((x - 18) / 114, 0, 1);

      const coreR = (x <= 133) ? (2.2 + Math.sin(pT * Math.PI * 0.9) * 3.2) : 0;
      const auraR = (x <= 136) ? (5.2 + Math.sin(pT * Math.PI * 0.92) * 5.6) : 0;
      const tipX = 128;
      const halfSpan = Math.ceil(auraR + 3.5);
      const yMin = Math.max(46, Math.floor(sy - halfSpan));
      const yMax = Math.min(110, Math.ceil(sy + halfSpan));

      for (let y = yMin; y <= yMax; y++) {
        const dy = Math.abs(y - sy);
        if (x > 134 && Math.hypot(x - tipX, y - 78) > 13) continue;
        if (dy <= coreR) {
          data[y * size + x] = PAPER;
        } else if (dy <= auraR) {
          const frac = (dy - coreR) / (auraR - coreR || 1);
          const crackle = ((x + y - t) & 7) < 2;
          const dens = 4.6 + frac * 7.8 + (crackle ? -2.8 : 1.0);
          data[y * size + x] = bayer[y & 3][x & 3] < dens ? INK : PAPER;
        } else if (dy <= auraR + 2.0) {
          data[y * size + x] = INK;
        }
      }
    }

    // 3) Piercing spearhead starburst flare on right tip (x=129, y=78)
    const tipX = 129, tipY = 78;
    const pulse = Math.sin(ph * 4) * 1.4;
    for (let y = 60; y <= 96; y++) {
      for (let x = 114; x <= 143; x++) {
        const dx = x - tipX, dy = y - tipY;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 15) continue;
        const ang = Math.atan2(dy, dx);
        const spike = 0.72 + Math.max(0, Math.cos(ang * 5.0 + ph * 2.5)) * 0.42;
        const rCore = (7.2 + pulse * 0.7) * spike;
        const rAura = (11.2 + pulse) * spike;
        if (d <= rCore) data[y * size + x] = PAPER;
        else if (d <= rAura) {
          const dens = 4.5 + ((d - rCore) / (rAura - rCore || 1)) * 7.5;
          data[y * size + x] = bayer[y & 3][x & 3] < dens ? INK : PAPER;
        } else if (d <= rAura + 1.8) {
          if (data[y * size + x] === 0) data[y * size + x] = INK;
        }
      }
    }

    // 4) Front halves of clean tilted vortex rings
    for (const rg of rings) drawRingArc(rg[0], rg[1], rg[2], rg[3], rg[4], true, rg[5]);

    // 5) Crisp sharp spark droplets bursting off spear tip & trailing left
    for (let k = 0; k < 5; k++) {
      const age = ((t * 1.2 + k * 9) % 28) / 28;
      const ang = -1.15 + (k / 4) * 2.3;
      const rad = 8 + age * 18;
      const px = tipX + Math.cos(ang) * rad - age * 6;
      const py = tipY + Math.sin(ang) * rad;
      if (px > 14 && px < 142 && py > 46 && py < 110) {
        if (k % 2 === 0 && age < 0.65) drawSparkle(px, py, 2);
        else {
          plot(px - 1, py, INK); plot(px + 1, py, INK);
          plot(px, py - 1, INK); plot(px, py + 1, INK);
          plot(px, py, PAPER);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cobalt_lightning_lance_mono;
},
function(){
const lantern_mountain_stairs_mono = (() => {
  // 石段に灯籠が連なる夕暮れの参道 12fps・48コマ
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Crisp rounded-square vignette box: x=16..140, y=16..140 (124px = 79.5% occupancy, 16px clean margin all 4 sides!)
  const vx0 = 16, vx1 = 140, vy0 = 16, vy1 = 140, vr = 26;

  function vignetteDist(x, y) {
    const cx = clamp(x, vx0 + vr, vx1 - vr);
    const cy = clamp(y, vy0 + vr, vy1 - vr);
    const dx = x - cx, dy = y - cy;
    const out = Math.hypot(dx, dy);
    if (out > 0) return vr - out;
    return Math.min(x - vx0, vx1 - x, y - vy0, vy1 - y);
  }

  // Three perspective pairs of stone lanterns (tōrō) flanking the mountain stairs
  // [cx, cy(firebox center), scale]
  const lanterns = [
    [36, 114, 1.15], [120, 114, 1.15], // front large pair
    [48, 86, 0.86],  [108, 86, 0.86],  // middle medium pair
    [59, 64, 0.62],  [97, 64, 0.62]    // upper distant pair
  ];

  // Static mask for vignette composition (0 transparent, 1 PAPER, 2 INK)
  const base = new Uint8Array(size * size);
  const insideMask = new Uint8Array(size * size);
  const stairZone = new Uint8Array(size * size);

  for (let y = vy0 - 1; y <= vy1 + 1; y++) {
    for (let x = vx0 - 1; x <= vx1 + 1; x++) {
      const idx = y * size + x;
      const vd = vignetteDist(x, y);
      if (vd < 0) continue;
      insideMask[idx] = 1;
      if (vd < 2.8) {
        base[idx] = 2; // crisp dark outer emblem frame
        continue;
      }

      // 1) Twilight dusk sky slit at top center (y=19..56)
      const skyCenter = Math.abs(x - 78);
      const ridgeY = 48 + Math.sin(x * 0.09) * 3.0 + (skyCenter > 22 ? 6 : 0);
      if (y < ridgeY && skyCenter < 42) {
        // Dusk gradient: dark night-sky zenith fading to luminous horizon glow behind the shrine!
        const vt = clamp((y - 18) / (ridgeY - 18), 0, 1);
        let dens = 14.5 - vt * 9.5;
        // Subtle horizontal dusk cloud streaks
        if (y > 28 && y < 44 && (y % 4 === 0) && skyCenter < 30) dens -= 2.2;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        continue;
      }

      // 2) Far distant temple roof & shrine entrance perched at top of stairs (x=57..99, y=38..56)
      const dxR = Math.abs(x - 78);
      if (y >= 39 && y <= 55 && dxR <= 24) {
        const roofW = 11 + clamp((y - 39) * 1.4, 0, 13);
        if (y <= 46 && dxR <= roofW) {
          // Swept dark pagoda eaves with faint pale underside ridge highlight
          base[idx] = (y === 46 && dxR > 5) ? 1 : (bayer[y & 3][x & 3] < 14.5 ? 2 : 1);
          continue;
        }
        if (y > 46 && dxR <= 14) {
          // Shrine pillars flanking softly glowing doorway
          if (dxR <= 5 && y >= 48) base[idx] = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
          else if (dxR > 10) base[idx] = 2;
          else base[idx] = bayer[y & 3][x & 3] < 11.5 ? 2 : 1;
          continue;
        }
      }

      // 3) Perspective climbing stone staircase (flared bottom x=30..126 -> narrow top x=63..93)
      const tStair = clamp((y - 54) / 86, 0, 1); // 0 top .. 1 bottom
      const halfW = 12 + Math.pow(tStair, 1.05) * 38;
      if (y >= 54 && Math.abs(x - 78) <= halfW + 5) {
        if (Math.abs(x - 78) <= halfW) {
          stairZone[idx] = 1;
          // Non-linear perspective step rows (closer steps taller, distant steps narrower!)
          const stepCoord = Math.pow(tStair, 0.72) * 12.0;
          const stepIdx = Math.floor(stepCoord);
          const stepPos = stepCoord - stepIdx;
          const edge = Math.abs(x - 78) > halfW - 3.5;
          if (edge) {
            base[idx] = bayer[y & 3][x & 3] < 12.5 ? 2 : 1; // stone side curb shadow
            continue;
          }
          // Stone block joint crack
          const blockX = Math.floor((x - 78 + 50) / (9 + stepIdx * 1.1));
          const joint = ((x - 78 + 50 + (stepIdx & 1) * 6) % Math.max(8, Math.round(9 + stepIdx * 1.1))) === 0;
          let dens;
          if (stepPos < 0.14) dens = 1.6; // crisp bright sunlit stone step nose!
          else if (stepPos < 0.56) dens = 5.4 + hash2(blockX, stepIdx) * 2.0; // flat tread
          else dens = 10.6 + (stepPos > 0.88 ? 3.2 : 0); // shaded vertical riser
          if (joint) dens += 5.5;
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        } else {
          // Sloped stone balustrade / moss bank bordering the stairs
          base[idx] = bayer[y & 3][x & 3] < (13.8 - (Math.abs(x - 78) - halfW) * 0.25) ? 2 : 1;
          continue;
        }
      }

      // 4) Soaring Japanese cedar tree trunks & dark woodcut forest canopy framing left & right flanks!
      const sideX = Math.abs(x - 78);
      const trunkPattern = (sideX > 46 && sideX < 57) || (sideX > 32 && sideX < 40 && y < 106) || (sideX > 18 && sideX < 25 && y < 74);
      const boughWave = Math.sin(y * 0.28 + Math.floor(sideX / 10) * 1.3);
      let dens = 13.8; // deep twilight cedar forest!
      if (trunkPattern) {
        // Vertical engraved cedar bark striations so trunks clearly read against canopy darkness
        const bark = ((x % 3) === 0);
        dens = bark ? 15.2 : 11.0;
      } else if (boughWave > 0.45 && sideX > 20) {
        dens = 12.2; // layered cedar needle bough silhouettes
      } else if (sideX < 38 && y < 52) {
        dens = 14.2;
      }
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // Paint crisp stone lantern (tōrō) silhouettes cleanly over flanking banks
  function paintLanternBase(cx, cy, s) {
    // Stepped stone pedestal base
    const pedW = Math.round(7.5 * s), pedY0 = Math.round(cy + 5 * s), pedY1 = Math.round(cy + 14 * s);
    for (let y = pedY0; y <= pedY1; y++) {
      for (let x = Math.round(cx - pedW); x <= Math.round(cx + pedW); x++) {
        if (vignetteDist(x, y) < 3) continue;
        const rim = (y === pedY0 || y === pedY1 || Math.abs(x - cx) >= pedW - 1);
        const shaft = Math.abs(x - cx) <= Math.round(3.6 * s) || y >= pedY1 - Math.round(3.5 * s);
        if (!shaft) continue;
        base[y * size + x] = (rim || (x > cx && bayer[y & 3][x & 3] < 12)) ? 2 : (bayer[y & 3][x & 3] < 6.5 ? 2 : 1);
      }
    }
    // Firebox frame (bright white inner aperture painted dynamically per frame!)
    const fw = Math.round(5.2 * s), fh = Math.round(4.6 * s);
    for (let y = Math.round(cy - fh); y <= Math.round(cy + fh); y++) {
      for (let x = Math.round(cx - fw); x <= Math.round(cx + fw); x++) {
        if (vignetteDist(x, y) < 3) continue;
        if (Math.abs(x - cx) >= fw - 1 || y <= Math.round(cy - fh) + 1 || y >= Math.round(cy + fh) - 1) {
          base[y * size + x] = 2;
        }
      }
    }
    // Curved overhanging pagoda roof (kasa) + top finial jewel
    const rw = Math.round(9.8 * s), rBot = Math.round(cy - fh), rTop = Math.round(cy - fh - 6.5 * s);
    for (let y = rTop - 2; y <= rBot; y++) {
      const vt = clamp((y - rTop) / (rBot - rTop || 1), 0, 1);
      const hw = Math.round(1.5 * s + vt * (rw - 1.5 * s));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if (vignetteDist(x, y) < 3) continue;
        if (y === rTop - 2 || y === rTop - 1) {
          if (Math.abs(x - cx) <= Math.max(1, Math.round(1.2 * s))) base[y * size + x] = 1;
          continue;
        }
        if (y === rBot || Math.abs(x - cx) === hw) base[y * size + x] = 2;
        else if (vt < 0.38) base[y * size + x] = bayer[y & 3][x & 3] < 4.5 ? 2 : 1; // pale dusk skylight edge on lantern roof!
        else base[y * size + x] = bayer[y & 3][x & 3] < (8.5 + (x > cx ? 3.5 : 0)) ? 2 : 1;
      }
    }
  }
  for (const [cx, cy, s] of lanterns) paintLanternBase(cx, cy, s);

  // Subtle evening stars in top dusk slit
  const stars = [[62, 24], [74, 21], [86, 26], [96, 23], [69, 31], [82, 33]];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    // Dynamic radiant lantern halos illuminating neighboring stone steps & cedar darkness!
    for (let k = 0; k < lanterns.length; k++) {
      const [cx, cy, s] = lanterns[k];
      const flick = 0.88 + 0.14 * Math.sin(ph * 3 + k * 1.9) + 0.08 * Math.cos(ph * 5 - k);
      const rad = 22.0 * s * flick;
      const x0 = Math.max(vx0 + 3, Math.floor(cx - rad));
      const x1 = Math.min(vx1 - 3, Math.ceil(cx + rad));
      const y0 = Math.max(vy0 + 3, Math.floor(cy - rad * 0.9));
      const y1 = Math.min(vy1 - 3, Math.ceil(cy + rad * 0.9));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const idx = y * size + x;
          if (!insideMask[idx] || vignetteDist(x, y) < 3.0) continue;
          const d = Math.hypot((x - cx) * 0.95, (y - cy) * 1.05);
          if (d >= rad) continue;
          const glow = Math.pow(1.0 - d / rad, 1.55);
          // Warm Bayer light spill: lifts dark forest/stone steps gracefully around each lantern
          if (glow > 0.34 && bayer[y & 3][x & 3] < glow * (stairZone[idx] ? 13.5 : 8.5)) {
            data[idx] = PAPER;
          }
        }
      }
      // Blazing pure-white firebox aperture with crisp dark roof cap framing
      const fw = Math.max(2, Math.round(3.8 * s));
      const fh = Math.max(2, Math.round(3.3 * s));
      for (let y = Math.round(cy - fh); y <= Math.round(cy + fh); y++) {
        for (let x = Math.round(cx - fw); x <= Math.round(cx + fw); x++) {
          if (vignetteDist(x, y) >= 3) data[y * size + x] = PAPER;
        }
      }
      // Tiny flickering flame pixel notch at inner side base of firebox
      const sway = Math.round(Math.sin(ph * 4 + k * 2.1) * 0.6);
      data[Math.round(cy + fh - 1) * size + Math.round(cx + sway - fw + 1)] = INK;
      data[Math.round(cy + fh - 1) * size + Math.round(cx + sway + fw - 1)] = INK;
    }

    // Re-crisp thin ink borders on lantern windows & roofs so silhouettes never wash out!
    for (const [cx, cy, s] of lanterns) {
      const fw = Math.round(5.2 * s), fh = Math.round(4.6 * s);
      for (let y = Math.round(cy - fh); y <= Math.round(cy + fh); y++) {
        const xl = Math.round(cx - fw), xr = Math.round(cx + fw);
        if (vignetteDist(xl, y) >= 3) data[y * size + xl] = INK;
        if (vignetteDist(xr, y) >= 3) data[y * size + xr] = INK;
      }
      for (let x = Math.round(cx - fw); x <= Math.round(cx + fw); x++) {
        const yt = Math.round(cy - fh), yb = Math.round(cy + fh);
        if (vignetteDist(x, yt) >= 3) data[yt * size + x] = INK;
        if (vignetteDist(x, yb) >= 3) data[yb * size + x] = INK;
      }
    }

    // Gently twinkling evening stars inside dusk sky
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const bright = Math.sin(ph * 2 + i * 1.7) > -0.15;
      if (bright) {
        data[sy * size + sx] = PAPER;
        if (Math.sin(ph * 2 + i * 1.7) > 0.65 && i % 2 === 0) {
          data[sy * size + sx - 1] = PAPER;
          data[sy * size + sx + 1] = PAPER;
          data[(sy - 1) * size + sx] = PAPER;
          data[(sy + 1) * size + sx] = PAPER;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lantern_mountain_stairs_mono;
},
function(){
const tatami_low_storage_box_mono = (() => {
  // 畳蓋が開く小上がり収納ベンチ 12fps・24コマ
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
    const d2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / d2, 0, 1);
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
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Classic 3/4 isometric wooden box matching approved 16bit perspective:
  // Back-left BL, Back-top BT, Front-right BR, Front-bottom BF
  const BL = [18, 68];
  const BT = [58, 48];
  const BR = [138, 68];
  const BF = [98, 92];

  const drop = 30;
  const BLb = [BL[0], BL[1] + drop];
  const BFb = [BF[0], BF[1] + drop];
  const BRb = [BR[0], BR[1] + drop];

  // Pre-bake static wooden storage box base (cavity opening + front & right wood-slatted walls)
  const box = new Uint8Array(size * size);
  function setB(x, y, v) {
    if (x >= 0 && x < size && y >= 0 && y < size) box[y * size + x] = v;
  }

  // Hollow interior cavity visible when tatami lid opens!
  const innerPoly = [BL, BT, BR, BF];
  for (let y = 44; y <= 96; y++) {
    for (let x = 15; x <= 141; x++) {
      const d = polyDist(x, y, innerPoly);
      if (d < 0) continue;
      if (d < 5.5) {
        // Thick wooden rim lip around storage box top opening
        setB(x, y, d < 2.2 ? 2 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1));
      } else {
        // Dark recessed hollow cedar storage interior with subtle inner back plank lines
        const plank = (y % 6 === 0);
        const dens = 13.0 - (y > 70 ? 2.0 : 0) + (plank ? 2.5 : 0);
        setB(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
  }

  // Left-long front planked wooden face (sunlit warm wood engraving!)
  const leftPoly = [BL, BF, BFb, BLb];
  for (let y = 65; y <= 125; y++) {
    for (let x = 15; x <= 101; x++) {
      const d = polyDist(x, y, leftPoly);
      if (d < 0) continue;
      if (d < 2.6) { setB(x, y, 2); continue; }
      const u = clamp((x - BL[0]) / (BF[0] - BL[0]), 0, 1);
      const yTop = BL[1] + u * (BF[1] - BL[1]);
      const v = clamp((y - yTop) / drop, 0, 1);
      // 3 crisp horizontal cedar plank slats
      const slat = Math.abs(v - 0.33) < 0.032 || Math.abs(v - 0.67) < 0.032;
      if (slat) { setB(x, y, 2); continue; }
      let dens = 2.6 + v * 2.2 + u * 1.4;
      // Subtle top shadow right beneath tatami overhang
      if (v < 0.14) dens += 4.5;
      // Fine wood-grain parallel streaks following box angle
      const g = Math.sin((y - yTop) * 1.6 + Math.sin(u * 9.0) * 1.1);
      if (g > 0.72) dens += 3.0;
      // Slight bottom recessed kick-shadow
      if (v > 0.88) dens += 5.5;
      setB(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  // Right-end planked wooden face (rich deeper woodcut shade!)
  const rightPoly = [BF, BR, BRb, BFb];
  for (let y = 65; y <= 125; y++) {
    for (let x = 95; x <= 141; x++) {
      const d = polyDist(x, y, rightPoly);
      if (d < 0) continue;
      if (d < 2.6) { setB(x, y, 2); continue; }
      const u = clamp((x - BF[0]) / (BR[0] - BF[0]), 0, 1);
      const yTop = BF[1] + u * (BR[1] - BF[1]);
      const v = clamp((y - yTop) / drop, 0, 1);
      const slat = Math.abs(v - 0.33) < 0.032 || Math.abs(v - 0.67) < 0.032;
      if (slat) { setB(x, y, 2); continue; }
      let dens = 7.4 + v * 3.0 + u * 1.8;
      if (v < 0.14) dens += 4.0;
      if ((Math.round(y - yTop) % 4 === 0)) dens += 2.2;
      if (v > 0.88) dens += 4.0;
      setB(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  // Draw hinged tatami mat lid lifting cleanly along its back edge (BT -> BL or BT -> BR)
  function drawTatamiLid(lift) {
    // Hinge sits cleanly along rear edge (BT -> BR), lifting front-left edge (BL -> BF) upward!
    const tBL = [BL[0] + lift * 0.18, BL[1] - lift * 1.0];
    const tBF = [BF[0] + lift * 0.18, BF[1] - lift * 1.05];
    const tBT = [BT[0], BT[1]];
    const tBR = [BR[0], BR[1]];
    const lidH = 7;

    // 1) Underside & thick brocade side lip of tatami lid
    const sideL = [tBL, tBF, [tBF[0], tBF[1] + lidH], [tBL[0], tBL[1] + lidH]];
    const sideR = [tBF, tBR, [tBR[0], tBR[1] + lidH], [tBF[0], tBF[1] + lidH]];
    for (const [poly, shade] of [[sideL, 9.5], [sideR, 12.8]]) {
      const y0 = Math.max(0, Math.floor(Math.min(poly[0][1], poly[1][1]) - 2));
      const y1 = Math.min(size - 1, Math.ceil(Math.max(poly[2][1], poly[3][1]) + 2));
      const x0 = Math.max(0, Math.floor(Math.min(poly[0][0], poly[1][0]) - 2));
      const x1 = Math.min(size - 1, Math.ceil(Math.max(poly[0][0], poly[1][0]) + 2));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = polyDist(x, y, poly);
          if (d < 0) continue;
          if (d < 2.1) plot(x, y, INK);
          else plot(x, y, bayer[y & 3][x & 3] < shade ? INK : PAPER);
        }
      }
    }

    // 2) Top surface: dark heribuchi brocade border framing crisp woven igusa rush mat!
    const topPoly = [tBL, tBT, tBR, tBF];
    const y0 = Math.max(0, Math.floor(Math.min(tBT[1], tBL[1], tBF[1]) - 2));
    const y1 = Math.min(size - 1, Math.ceil(Math.max(tBF[1], tBR[1]) + 2));
    const x0 = Math.max(0, Math.floor(tBL[0] - 2));
    const x1 = Math.min(size - 1, Math.ceil(tBR[0] + 2));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = polyDist(x, y, topPoly);
        if (d < 0) continue;
        if (d < 2.3) { plot(x, y, INK); continue; }
        // Thick dark brocade border along long edges (front-left & back-right)
        const dFL = distSeg(x, y, tBL[0], tBL[1], tBF[0], tBF[1]);
        const dBR = distSeg(x, y, tBT[0], tBT[1], tBR[0], tBR[1]);
        if (dFL < 7.2 || dBR < 6.8) {
          const seam = (dFL > 6.2 && dFL < 7.2) || (dBR > 5.8 && dBR < 6.8);
          plot(x, y, (seam || bayer[y & 3][x & 3] < 11.2) ? INK : PAPER);
          continue;
        }
        // Crisp light woven igusa rush mat texture (parallel engraved weave ridges!)
        const weave = ((Math.round(x * 0.72 + y * 0.35)) % 3 === 0);
        const cross = ((Math.round(x * 0.25 - y * 0.8 + 100)) % 12 === 0);
        const dens = (weave ? 4.4 : 0.8) + (cross ? 2.6 : 0) + (x > 96 ? 1.8 : 0);
        plot(x, y, bayer[y & 3][x & 3] < dens ? INK : PAPER);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    // Smooth eased lift -> brief pause open -> crisp shut
    let openP = 0;
    if (t >= 3 && t <= 9) {
      const u = (t - 3) / 6;
      openP = u * u * (3 - 2 * u);
    } else if (t > 9 && t <= 13) {
      openP = 1.0;
    } else if (t > 13 && t <= 19) {
      const u = 1.0 - (t - 13) / 6;
      openP = u * u * (3 - 2 * u);
    }

    for (let i = 0; i < box.length; i++) {
      const v = box[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    drawTatamiLid(openP * 19.0);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tatami_low_storage_box_mono;
},
function(){
const floating_glass_buoy_net_mono = (() => {
  // 麻網に包まれた青いガラス浮き玉 12fps・48コマ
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

  const cx = 78, cy = 88, R = 44;

  // Pre-bake hemp rope hanging loop + woven diamond netting geometry!
  const loopAndNet = new Uint8Array(size * size);
  const glassBase = new Uint8Array(size * size);

  function setG(x, y, v) { if (x >= 0 && x < size && y >= 0 && y < size) glassBase[y * size + x] = v; }
  function setN(x, y, v) { if (x >= 0 && x < size && y >= 0 && y < size) loopAndNet[y * size + x] = v; }

  // 1) Glass sphere shading mask (airy translucent engraving with rim bounce & bottom depth)
  for (let y = cy - R - 3; y <= cy + R + 3; y++) {
    for (let x = cx - R - 3; x <= cx + R + 3; x++) {
      const dx = (x - cx) / R, dy = (y - cy) / R;
      const d = Math.hypot(dx, dy);
      if (d > 1.07) continue;
      if (d > 0.995) { setG(x, y, 2); continue; }
      // Translucent glass sphere tonal balance: airy center-top-left, deeper lower-right curve, crisp inner bounce arc!
      let dens = 2.0 + (dx * 0.45 + dy * 0.72 + 0.5) * 4.2 + Math.pow(d, 2.2) * 3.8;
      if (dx < -0.1 && dy < -0.1 && d < 0.78) dens = 1.0;
      // Inner bottom-left caustic bounce glow
      if (d > 0.72 && d < 0.90 && dy > 0.2 && dx < 0.2) dens = 0.8;
      // Delicate horizontal blown-glass swirl ripple
      if (Math.abs(Math.sin(dy * 9.0 + dx * 2.0)) > 0.88 && d < 0.88) dens += 1.8;
      setG(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  // 2) Braided hemp rope top hanging loop & collar knot
  for (let y = 17; y <= 49; y++) {
    for (let x = 64; x <= 92; x++) {
      const rx = (x - 78) / 9.2;
      const ry = (y - 31) / 13.5;
      const d = Math.hypot(rx, ry);
      if (d > 1.32 || d < 0.50 || y > 45) continue;
      if (d > 1.08 || d < 0.72) { setN(x, y, 2); continue; }
      // Twisted hemp strand ticks
      const twist = ((x + y * 2) % 5) === 0;
      setN(x, y, (twist || bayer[y & 3][x & 3] < 6.0) ? 2 : 1);
    }
  }

  // Helper: draw curved great-circle hemp rope strand across front of sphere
  function drawRopeCurve(pts, thick) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const dx = bx - ax, dy = by - ay;
      const len = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
      for (let s = 0; s <= len; s++) {
        const px = ax + dx * (s / len), py = ay + dy * (s / len);
        const rOut = thick + 1.4;
        for (let oy = Math.ceil(-rOut); oy <= Math.floor(rOut); oy++) {
          for (let ox = Math.ceil(-rOut); ox <= Math.floor(rOut); ox++) {
            const d = Math.hypot(ox, oy);
            if (d > rOut) continue;
            const xi = Math.round(px + ox), yi = Math.round(py + oy);
            if (Math.hypot(xi - cx, yi - cy) > R + 2.8) continue;
            if (d > thick) {
              if (xi >= 0 && xi < size && yi >= 0 && yi < size && loopAndNet[yi * size + xi] === 0) {
                setN(xi, yi, 2);
              }
            } else {
              // Twisted rope texture: light hemp core with diagonal twist dark notches
              const tick = (((xi * 2 + yi * 3) + i) % 6) === 0;
              setN(xi, yi, tick ? 2 : (bayer[yi & 3][xi & 3] < 3.6 ? 2 : 1));
            }
          }
        }
      }
    }
  }

  // Build authentic curved diamond-mesh rope net wrapping the spherical buoy!
  function sampleArc(u0, phi0, u1, phi1) {
    const arr = [];
    const N = 22;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const lat = u0 + (u1 - u0) * t;
      const lon = phi0 + (phi1 - phi0) * t;
      const x = cx + Math.cos(lat) * Math.sin(lon) * (R + 0.5);
      const y = cy + Math.sin(lat) * (R + 0.5);
      arr.push([x, y]);
    }
    return arr;
  }

  const strands = [
    // Diagonal ropes sweeping down-right across the sphere
    sampleArc(-1.42, -0.3, 1.38, 1.25),
    sampleArc(-1.35, 0.25, 1.25, -1.2),
    sampleArc(-0.9, -1.35, 1.4, 0.15),
    sampleArc(-0.9, 1.35, 1.4, -0.15),
    // Equatorial collar ring & subtle back-bottom tie
    sampleArc(-1.38, -0.75, 0.65, 1.5),
    sampleArc(-1.38, 0.75, 0.65, -1.5),
    // Bottom gathering ring
    sampleArc(1.18, -1.25, 1.18, 1.25)
  ];
  for (const st of strands) drawRopeCurve(st, 2.35);

  // Outer perimeter twisted hemp framing rope hugging glass sphere edge
  const rimPts = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    rimPts.push([cx + Math.cos(a) * (R + 1.0), cy + Math.sin(a) * (R + 1.0)]);
  }
  drawRopeCurve(rimPts, 1.85);

  // Plump braided hemp knots at key net intersections
  const knots = [
    [78, 43], [78, 130], [50, 74], [106, 74], [78, 92], [53, 108], [103, 108]
  ];
  for (const [kx, ky] of knots) {
    for (let y = ky - 5; y <= ky + 5; y++) {
      for (let x = kx - 5; x <= kx + 5; x++) {
        const d = Math.hypot(x - kx, y - ky);
        if (d > 4.6) continue;
        if (d > 3.2 || (Math.abs(x - kx) === Math.abs(y - ky) && d < 2.4)) setN(x, y, 2);
        else setN(x, y, bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const shiftX = Math.sin(ph) * 3.0;
    const shiftY = Math.cos(ph * 2) * 1.8;
    const bobY = Math.round(Math.sin(ph) * 1.2);

    data.fill(0);

    // 1) Draw translucent glass sphere base
    for (let y = 0; y < size; y++) {
      const sy = y - bobY;
      if (sy < 0 || sy >= size) continue;
      for (let x = 0; x < size; x++) {
        const v = glassBase[sy * size + x];
        if (v) data[y * size + x] = v === 2 ? INK : PAPER;
      }
    }

    // 2) Draw animated bright curved specular reflections & tiny rising air bubbles INSIDE glass!
    const hcx = cx - 15 + shiftX, hcy = cy - 16 + shiftY + bobY;
    for (let y = Math.floor(hcy - 18); y <= Math.ceil(hcy + 18); y++) {
      for (let x = Math.floor(hcx - 18); x <= Math.ceil(hcx + 18); x++) {
        const dSphere = Math.hypot(x - cx, y - (cy + bobY));
        if (dSphere > R - 5) continue;
        // Large crescent moon specular pane
        const d1 = Math.hypot((x - hcx) / 11.5, (y - hcy) / 13.5);
        const d2 = Math.hypot((x - (hcx + 5.5)) / 10.5, (y - (hcy + 3.5)) / 12.5);
        if (d1 < 1.0 && d2 > 0.72) plot(x, y, PAPER);
        // Secondary crisp round glint dot
        if (Math.hypot(x - (hcx + 18), y - (hcy + 4)) < 4.0) plot(x, y, PAPER);
      }
    }
    // Lower-right subtle internal caustic arc
    for (let a = 0; a <= 18; a++) {
      const ang = 0.25 + (a / 18) * 0.95;
      const bx = cx + Math.cos(ang) * (R - 11) - shiftX * 0.5;
      const by = cy + bobY + Math.sin(ang) * (R - 11);
      plot(bx, by, PAPER);
      plot(bx - 1, by, PAPER);
      plot(bx, by - 1, PAPER);
    }
    // Floating internal tiny glass air bubbles
    const bubbles = [
      [cx - 8, cy + 20, 3.0, 0],
      [cx + 14, cy + 12, 2.2, 16],
      [cx - 2, cy - 2, 2.6, 32]
    ];
    for (const [bx, by, br, lag] of bubbles) {
      const cyc = ((t + lag) % 48) / 48;
      const px = bx + Math.sin(cyc * Math.PI * 2) * 3.0;
      const py = by + 6 - cyc * 14 + bobY;
      if (Math.hypot(px - cx, py - (cy + bobY)) < R - 8) {
        for (let oy = Math.ceil(-br - 1); oy <= Math.floor(br + 1); oy++) {
          for (let ox = Math.ceil(-br - 1); ox <= Math.floor(br + 1); ox++) {
            const d = Math.hypot(ox, oy);
            if (d <= br + 1.0 && d > br - 0.3) plot(px + ox, py + oy, INK);
            else if (d <= br - 0.3) plot(px + ox, py + oy, PAPER);
          }
        }
      }
    }

    // 3) Overlay crisp twisted hemp rope netting & knots cleanly on top!
    for (let y = 0; y < size; y++) {
      const sy = y - bobY;
      if (sy < 0 || sy >= size) continue;
      for (let x = 0; x < size; x++) {
        const v = loopAndNet[sy * size + x];
        if (v) data[y * size + x] = v === 2 ? INK : PAPER;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return floating_glass_buoy_net_mono;
},
function(){
const paisley_silk_neckerchief_mono = (() => {
  // 三角に結んだ赤いペイズリー首巻き 12fps・48コマ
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

  // Pre-bake collar loop ring at top center
  const collar = new Uint8Array(size * size);
  function setC(x, y, v) { if (x >= 0 && x < size && y >= 0 && y < size) collar[y * size + x] = v; }

  for (let y = 18; y <= 56; y++) {
    for (let x = 44; x <= 112; x++) {
      const ex = (x - 78) / 31.0;
      const ey = (y - 36) / 14.5;
      const d = Math.hypot(ex, ey);
      if (d > 1.15 || d < 0.56) continue;
      if (d > 0.99 || d < 0.70) { setC(x, y, 2); continue; }
      const back = y < 35;
      let dens = back ? 13.8 : 9.4;
      if (!back && (x % 6 === 0) && (y % 4 === 0)) dens = 0.8;
      setC(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  // Pre-bake a crisp 21×21 white paisley teardrop stamp for instant blit!
  const pSize = 21, pHalf = 10;
  const paisleyStamp = new Uint8Array(pSize * pSize); // 0 none, 1 PAPER, 2 INK
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const d2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / d2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  for (let j = 0; j < pSize; j++) {
    for (let i = 0; i < pSize; i++) {
      const u = i - pHalf, v = j - pHalf;
      const body = Math.hypot(u / 4.8, (v - 2.0) / 5.4);
      const tailDist = distSeg(u, v, -0.5, -1.6, 3.6, -6.4);
      const tipDist = Math.hypot(u - 4.4, v + 5.7);
      const outer = body < 1.0 || tailDist < (2.4 - clamp((-v) / 6.5, 0, 1) * 1.15) || tipDist < 1.5;
      if (!outer) continue;
      const eye = Math.hypot(u / 1.9, (v - 2.2) / 2.3);
      paisleyStamp[j * pSize + i] = eye < 0.85 ? 2 : 1;
    }
  }

  function blitPaisley(cx, cy, flipX) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let j = 0; j < pSize; j++) {
      const py = iy + j - pHalf;
      if (py < 44 || py > 132) continue;
      const row = py * size;
      for (let i = 0; i < pSize; i++) {
        const si = flipX ? (pSize - 1 - i) : i;
        const v = paisleyStamp[j * pSize + si];
        if (!v) continue;
        const px = ix + i - pHalf;
        if (px < 26 || px > 130) continue;
        data[row + px] = v === 1 ? PAPER : INK;
      }
    }
  }

  // Pre-bake knot overlay at top center
  const knot = new Uint8Array(size * size);
  for (let y = 37; y <= 57; y++) {
    for (let x = 67; x <= 89; x++) {
      const d = Math.hypot((x - 78) / 9.2, (y - 47) / 8.5);
      if (d > 1.24) continue;
      if (d > 0.95) { knot[y * size + x] = 2; continue; }
      const crease = Math.abs((x - 78) * 0.5 + (y - 47)) < 1.2 || Math.abs((x - 78) * -0.4 + (y - 47) - 3) < 1.0;
      let dens = 9.8 + (y > 49 ? 3.5 : -1.5) + (x > 80 ? 2.2 : 0);
      if (Math.hypot(x - 75, y - 43) < 3.0) dens = 1.0;
      if (crease) dens = 15.0;
      knot[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // Fast scanline triangular bib renderer (avgFrame ~0.4ms!)
  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;

    for (let i = 0; i < collar.length; i++) {
      const v = collar[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    const swayTip = Math.sin(ph) * 6.0;
    const flap = Math.sin(ph - 0.5) * 2.4;

    // 1) Render fluttering triangular bandana scanline-by-scanline from y=44 to y=134
    for (let y = 44; y <= 134; y++) {
      const v = (y - 44) / 90; // 0 top .. 1 tip
      const shift = Math.sin(ph - v * 1.45) * (v * 6.0);
      const center = 78 + shift;
      // Draped wing flare near top (y=44..62), then graceful tapering triangle down to pointed tip!
      let halfW;
      if (y < 60) {
        halfW = 24 + ((y - 44) / 16) * 27 + flap * 0.4;
      } else {
        halfW = Math.max(1.5, 51 * Math.pow(1.0 - (y - 60) / 74, 0.94));
      }
      const xL = Math.round(center - halfW);
      const xR = Math.round(center + halfW);
      const row = y * size;
      // Slight curved top scoop near collar/knot
      const topLim = (y < 50) ? 14 : 0;

      for (let x = xL; x <= xR; x++) {
        if (topLim && Math.abs(x - 78) < topLim && y < 48) continue;
        const dL = x - xL;
        const dR = xR - x;
        const dEdge = Math.min(dL, dR, 134 - y);
        if (dEdge <= 2) {
          data[row + x] = INK;
          continue;
        }
        const ux = x - center;
        // Crisp bright decorative bandana double-trim running cleanly inside both V edges!
        if (y > 54 && dEdge >= 5 && dEdge <= 8) {
          const dot = ((Math.round(ux + y * 1.3)) % 4) < 2;
          if (dot || dEdge === 6) {
            data[row + x] = PAPER;
            continue;
          }
        }
        // Rich silk crimson woodcut tone with distinct luminous fold creases!
        const fold = Math.sin(ux * 0.14 + v * 1.6) + 0.3 * Math.cos(ux * 0.25);
        const twill = ((x + y) & 3) === 0;
        let dens = 10.2 - fold * 2.8 + (ux > 14 ? 2.0 : 0) + (v > 0.72 ? 1.2 : 0);
        if (twill && fold < 0.1) dens += 2.2;
        data[row + x] = bayer[y & 3][x & 3] < dens ? INK : PAPER;
      }
    }

    // 2) Stamp large, ultra-crisp white paisley teardrop motifs riding the fluttering cloth!
    const motList = [
      [58, 68, false],
      [98, 68, true],
      [78, 76, false],
      [69, 95, true],
      [87, 95, false],
      [78, 114, false]
    ];
    for (const [mx, my, fx] of motList) {
      const v = (my - 44) / 90;
      const shift = Math.sin(ph - v * 1.45) * (v * 6.0);
      blitPaisley(mx + shift, my, fx);
    }

    // Tiny crisp silk dots between paisleys for classic bandana sparkle
    const dots = [[48, 66], [108, 66], [62, 84], [94, 84], [78, 59], [78, 104]];
    for (const [dx, dy] of dots) {
      const v = (dy - 44) / 90;
      const shift = Math.sin(ph - v * 1.45) * (v * 6.0);
      const px = Math.round(dx + shift);
      data[dy * size + px] = PAPER;
      data[dy * size + px + 1] = PAPER;
    }

    // 3) Re-stamp solid black outer V-edges cleanly so paisleys never clip past border
    for (let y = 44; y <= 134; y++) {
      const v = (y - 44) / 90;
      const shift = Math.sin(ph - v * 1.45) * (v * 6.0);
      const center = 78 + shift;
      const halfW = y < 60
        ? 24 + ((y - 44) / 16) * 27 + flap * 0.4
        : Math.max(1.5, 51 * Math.pow(1.0 - (y - 60) / 74, 0.94));
      const xL = Math.round(center - halfW);
      const xR = Math.round(center + halfW);
      const row = y * size;
      data[row + xL] = INK; data[row + xL + 1] = INK;
      data[row + xR] = INK; data[row + xR - 1] = INK;
    }

    // 4) Anchored knot overlay on top center
    for (let y = 37; y <= 57; y++) {
      const row = y * size;
      for (let x = 67; x <= 89; x++) {
        const v = knot[row + x];
        if (v) data[row + x] = v === 2 ? INK : PAPER;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return paisley_silk_neckerchief_mono;
},
function(){
const geological_fault_block_mono = (() => {
  // 断層がずれる地殻模型ブロック 12fps・24コマ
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-bake Left stationary block & Right sliding hanging-wall block into compact Uint8Array sprites!
  // Shifting the right block sprite cleanly along the fault vector makes avgFrame < 0.2ms!!
  function strataVal(x, y, depthV, isRightFace) {
    const shadeBias = isRightFace ? 3.0 : 0.0;
    if (depthV < 0.06 || Math.abs(depthV - 0.25) < 0.018 || Math.abs(depthV - 0.50) < 0.018 || Math.abs(depthV - 0.74) < 0.018) {
      return 2;
    }
    if (depthV < 0.25) {
      const dens = 5.4 + shadeBias + (hash2(x >> 1, y >> 1) < 0.25 ? 4.0 : 0);
      return bayer[y & 3][x & 3] < dens ? 2 : 1;
    } else if (depthV < 0.50) {
      const dash = (y % 4 === 0) && (x % 9 > 2);
      const dens = 1.4 + shadeBias * 0.7 + (dash ? 7.0 : 0);
      return bayer[y & 3][x & 3] < dens ? 2 : 1;
    } else if (depthV < 0.74) {
      const hatch = ((x + y) % 4 === 0);
      const dens = 4.6 + shadeBias + (hatch ? 6.2 : 0);
      return bayer[y & 3][x & 3] < dens ? 2 : 1;
    } else {
      const h1 = ((x + y) % 3 === 0);
      const h2 = ((x - y + 200) % 4 === 0);
      const dens = 10.6 + shadeBias * 0.8 + (h1 ? 2.5 : 0) + (h2 ? 2.0 : 0);
      return bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  function grassVal(x, y, backSide) {
    const blade = Math.sin(x * 0.65 + y * 0.42) > 0.45;
    const tuft = hash2(x >> 1, y >> 1) > 0.76;
    let dens = backSide ? 5.6 : 4.2;
    if (blade) dens += 3.8;
    if (tuft) dens -= 2.6;
    return bayer[y & 3][x & 3] < dens ? 2 : 1;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const d2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / d2, 0, 1);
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
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  function bakePoly(buf, pts, valFn) {
    let x0 = size, x1 = 0, y0 = size, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px;
      if (px > x1) x1 = px;
      if (py < y0) y0 = py;
      if (py > y1) y1 = py;
    }
    for (let y = Math.max(0, Math.floor(y0 - 2)); y <= Math.min(size - 1, Math.ceil(y1 + 2)); y++) {
      for (let x = Math.max(0, Math.floor(x0 - 2)); x <= Math.min(size - 1, Math.ceil(x1 + 2)); x++) {
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        buf[y * size + x] = d < 2.4 ? 2 : valFn(x, y);
      }
    }
  }

  const leftBuf = new Uint8Array(size * size);
  const rightBuf = new Uint8Array(size * size);

  bakePoly(leftBuf, [[22, 56], [79, 56], [62, 118], [22, 118]], (x, y) => strataVal(x, y, clamp((y - 56) / 62, 0, 1), false));
  bakePoly(leftBuf, [[22, 56], [47, 32], [100, 32], [79, 56]], (x, y) => grassVal(x, y, false));

  bakePoly(rightBuf, [[113, 56], [135, 32], [135, 94], [113, 118]], (x, y) => {
    const u = clamp((x - 113) / 22, 0, 1);
    return strataVal(x, y, clamp((y - (56 - u * 24)) / 62, 0, 1), true);
  });
  bakePoly(rightBuf, [[79, 56], [113, 56], [113, 118], [62, 118]], (x, y) => strataVal(x, y, clamp((y - 56) / 62, 0, 1), false));
  bakePoly(rightBuf, [[79, 56], [100, 32], [135, 32], [113, 56]], (x, y) => grassVal(x, y, true));

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    let slip = 0;
    if (t >= 3 && t <= 9) {
      const u = (t - 3) / 6;
      slip = u * u * (3 - 2 * u);
    } else if (t > 9 && t <= 14) {
      slip = 1.0;
    } else if (t > 14 && t <= 20) {
      const u = 1.0 - (t - 14) / 6;
      slip = u * u * (3 - 2 * u);
    }
    const sx = Math.round(-slip * 4.5);
    const sy = Math.round(slip * 14.5);

    data.fill(0);

    // 1) Draw exposed dark vertical fault scarp cliff face when right wall drops down!
    if (sy > 1) {
      for (let y = 32; y <= 56 + sy; y++) {
        // Connect top diagonal edge (100,32)->(79,56) downward by sy
        const xStart = Math.round(79 + clamp((56 - y) / 24, 0, 1) * 21);
        const xEnd = Math.round(79 + sx + clamp((56 + sy - y) / 24, 0, 1) * 21);
        const x0 = Math.min(xStart, xEnd), x1 = Math.max(xStart, xEnd);
        for (let x = Math.max(70, x0); x <= Math.min(106, x1); x++) {
          const scrape = ((x * 3 + y) % 5) < 2;
          data[y * size + x] = (scrape || bayer[y & 3][x & 3] < 9.5) ? INK : PAPER;
        }
      }
    }

    // 2) Blit stationary LEFT block
    for (let y = 30; y <= 122; y++) {
      const row = y * size;
      for (let x = 20; x <= 104; x++) {
        const v = leftBuf[row + x];
        if (v) data[row + x] = v === 2 ? INK : PAPER;
      }
    }

    // 3) Blit shifted RIGHT block smoothly along the fault vector
    for (let y = 30; y <= 122; y++) {
      const ty = y + sy;
      if (ty < 0 || ty >= size) continue;
      const srcRow = y * size;
      const dstRow = ty * size;
      for (let x = 60; x <= 138; x++) {
        const v = rightBuf[srcRow + x];
        if (!v) continue;
        const tx = x + sx;
        if (tx >= 0 && tx < size) data[dstRow + tx] = v === 2 ? INK : PAPER;
      }
    }

    // 4) Clean small downward slip arrow beside right edge during displacement
    if (slip > 0.25) {
      const ax = 136, ay = 44 + Math.round(slip * 12);
      for (let j = -7; j <= 7; j++) {
        const px = ax + Math.round(-j * 0.15), py = ay + j;
        data[py * size + px] = INK;
        data[py * size + px + 1] = INK;
      }
      for (let k = 1; k <= 4; k++) {
        data[(ay + 7 - k) * size + (ax - k - 1)] = INK;
        data[(ay + 7 - k) * size + (ax + k)] = INK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return geological_fault_block_mono;
},
function(){
const festival_yo_yo_hook_mono = (() => {
  // こよりで釣る水風船釣り遊び 12fps・48コマ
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

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  // Elliptical rippling water pool patch beneath the yo-yo balloon
  function drawWaterPool(rippleBoost, ph) {
    const cx = 78, cy = 116, rx = 50, ry = 17;
    for (let y = cy - ry - 3; y <= cy + ry + 3; y++) {
      for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const r = Math.hypot(dx, dy);
        if (r > 1.12) continue;
        if (r > 1.0) { plot(x, y, INK); continue; }
        // Concentric crisp white splash ripple rings radiating outward
        const wave = Math.sin(r * 16.0 - ph * 3.0);
        const crest = wave > (0.62 - rippleBoost * 0.22);
        let dens = 4.2 + r * 4.5 + (dy > 0.2 ? 2.4 : -1.0);
        if (crest && r > 0.26 && r < 0.94) dens = 0.0; // crisp white water ripple rings!
        else if (r > 0.88) dens = 11.5;
        plot(x, y, bayer[y & 3][x & 3] < dens ? INK : PAPER);
      }
    }
  }

  // Festive striped water balloon (yo-yo) with bright curved gloss highlight & knot
  function drawBalloon(cx, cy, squishY, swayAng) {
    const rx = 25.5 / squishY;
    const ry = 25.5 * squishY;
    const c = Math.cos(swayAng), s = Math.sin(swayAng);

    // 1) Rubber knot & upright elastic hanging loop on top of balloon
    const loopCX = cx + s * (ry + 7);
    const loopCY = cy - c * (ry + 7);
    for (let y = Math.floor(loopCY - 9); y <= Math.ceil(loopCY + 9); y++) {
      for (let x = Math.floor(loopCX - 8); x <= Math.ceil(loopCX + 8); x++) {
        const d = Math.hypot((x - loopCX) / 5.5, (y - loopCY) / 7.5);
        if (d > 1.32 || d < 0.48) continue;
        if (d > 1.06 || d < 0.72) plot(x, y, INK);
        else plot(x, y, bayer[y & 3][x & 3] < 9.5 ? INK : PAPER);
      }
    }
    // Small dark gathered knot collar
    for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy - ry + 2); y++) {
      for (let x = Math.floor(cx - 5); x <= Math.ceil(cx + 5); x++) {
        if (Math.hypot((x - cx) / 4.8, (y - (cy - ry - 1)) / 3.0) <= 1.0) plot(x, y, INK);
      }
    }

    // 2) Plump glossy balloon sphere
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const bx = (dx * c + dy * s) / rx;
        const by = (-dx * s + dy * c) / ry;
        const r = Math.hypot(bx, by);
        if (r > 1.12) continue;
        if (r > 1.0) { plot(x, y, INK); continue; }

        // Diagonal festive water-balloon swirling ribbon stripes!
        const swirl = by + Math.sin(bx * 2.1) * 0.25 + bx * 0.35;
        const inBoldStripe = Math.abs(swirl) < 0.22 || (swirl > 0.48 && swirl < 0.68);
        const inWhiteBand = (swirl > -0.45 && swirl < -0.26) || (swirl > 0.24 && swirl < 0.36);

        // Specular curved gloss bean on upper-left quadrant
        const sp = Math.hypot((bx + 0.38) / 0.22, (by + 0.36) / 0.32);
        if (sp < 0.85) { plot(x, y, PAPER); continue; }
        if (Math.hypot(bx + 0.14, by + 0.56) < 0.11) { plot(x, y, PAPER); continue; }

        let dens = 1.6 + (bx * 0.45 + by * 0.72 + 0.4) * 3.8 + Math.pow(r, 2.4) * 3.8;
        if (inWhiteBand) {
          dens = 0.2;
        } else if (inBoldStripe) {
          // Bold dark-hatched festive stripe band (reads brightly against pale balloon!)
          dens = 9.2 + ((x + y) % 3 === 0 ? 3.2 : 0) + (by > 0.2 ? 2.0 : 0);
        } else if (by > -0.15 && by < 0.2 && ((x % 6 === 0) && (y % 5 === 0))) {
          dens = 12.0; // tiny polka confetti dots
        }
        plot(x, y, bayer[y & 3][x & 3] < dens ? INK : PAPER);
      }
    }
  }

  // Twisted paper koyori string & curved wire fishing hook descending from top center
  function drawKoyoriAndHook(hookX, hookY) {
    // Twisted wavy koyori string starting cleanly below top margin (y=16)
    const startY = 16;
    const endY = hookY - 8;
    const steps = Math.max(1, Math.ceil(endY - startY));
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const py = startY + p * (endY - startY);
      const px = 78 + (hookX - 78) * p + Math.sin(p * 11.0) * (1.8 * (1 - p * 0.5));
      plot(px - 1, py, INK);
      plot(px + 1, py, INK);
      plot(px, py, (i % 4 === 0) ? INK : PAPER);
    }
    // Small wire crimp knot at top of hook
    plot(hookX - 1, endY, INK); plot(hookX + 1, endY, INK);
    // J-shaped curved fishing hook
    const hy = hookY - 4;
    for (let s = 0; s <= 7; s++) {
      plot(hookX - 1, hy + s - 4, INK);
      plot(hookX, hy + s - 4, PAPER);
      plot(hookX + 1, hy + s - 4, INK);
    }
    for (let a = 0; a <= 14; a++) {
      const ang = (a / 14) * Math.PI * 1.15;
      const hx = hookX + 3.2 - Math.cos(ang) * 3.8;
      const hpy = hy + 3.5 + Math.sin(ang) * 4.0;
      plot(hx - 1, hpy, INK); plot(hx + 1, hpy, INK);
      plot(hx, hpy - 1, INK); plot(hx, hpy + 1, INK);
      plot(hx, hpy, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;

    // Gentle fishing rhythm: dip -> hook catches elastic loop -> balloon lifts joyfully out of water -> settles back down!
    let lift = 0;
    if (t >= 10 && t <= 22) {
      const u = (t - 10) / 12;
      lift = Math.sin(u * Math.PI * 0.5);
    } else if (t > 22 && t <= 34) {
      const u = (t - 22) / 12;
      lift = 1.0 - 0.12 * Math.sin(u * Math.PI * 2);
    } else if (t > 34 && t <= 44) {
      const u = (t - 34) / 10;
      lift = 1.0 - u * u * (3 - 2 * u);
    }

    const bLiftY = lift * 14.0;
    const balloonY = 93 - bLiftY + Math.sin(ph * 2) * 1.1;
    const swayAng = Math.sin(ph) * (0.04 + lift * 0.04);
    const balloonX = 78 + Math.sin(ph) * (1.2 + lift * 2.0);
    const squishY = 1.0 + (lift > 0.1 && lift < 0.9 ? 0.05 * Math.sin(ph * 3) : 0);

    // Hook descends early, locks cleanly onto top of rubber loop during lift!
    const hookDip = t < 10 ? Math.sin((t / 10) * Math.PI * 0.5) * 6.0 : 6.0;
    const hookX = balloonX + Math.sin(swayAng) * 32;
    const hookY = t < 10
      ? 52 + hookDip
      : balloonY - 33 * squishY;

    data.fill(0);

    drawWaterPool(lift, ph);
    drawBalloon(balloonX, balloonY, squishY, swayAng);
    drawKoyoriAndHook(hookX, hookY);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return festival_yo_yo_hook_mono;
},
function(){
const hand_stop_palm_mono = (() => {
  // しっかり止めるパーの制止手 12fps・24コマ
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
    const d2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / d2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return b * (1.0 - h) + a * h - k * h * (1.0 - h);
  }

  function handSDF(x, y) {
    const dIdx = distSeg(x, y, 63, 72, 61, 35) - 7.8;
    const dMid = distSeg(x, y, 79, 68, 79, 26) - 8.2;
    const dRng = distSeg(x, y, 95, 70, 98, 33) - 7.8;
    const dPnk = distSeg(x, y, 109, 77, 116, 48) - 6.7;
    const dThm = distSeg(x, y, 52, 97, 31, 69) - 9.0;
    const dPalm = Math.hypot((x - 81) / 29.5, (y - 95) / 24.5) * 24.5 - 24.5;
    const dWrist = distSeg(x, y, 81, 112, 81, 130) - 18.2;
    let d = smin(dPalm, dWrist, 8.0);
    d = smin(d, dIdx, 3.8);
    d = smin(d, dMid, 3.8);
    d = smin(d, dRng, 3.8);
    d = smin(d, dPnk, 3.8);
    d = smin(d, dThm, 7.5);
    return d;
  }

  // Pre-bake base anatomical hand sprite with woodcut shading & crisp palm/knuckle creases!
  // Scaling the cached pixel array slightly per frame keeps init ~4ms and avgFrame ~0.4ms!
  const handBuf = new Uint8Array(size * size);
  for (let y = 16; y <= 142; y++) {
    for (let x = 18; x <= 132; x++) {
      const d = handSDF(x, y);
      if (d > 2.8) continue;
      if (d > 0) { handBuf[y * size + x] = 2; continue; }

      let dens = 0.7;
      if (x > 95) dens += (x - 95) * 0.22;
      if (y > 108) dens += (y - 108) * 0.26;
      const hollow = Math.hypot((x - 82) / 14, (y - 92) / 13);
      if (hollow < 1.0) dens += (1.0 - hollow) * 1.9;
      if (Math.hypot((x - 54) / 11, (y - 100) / 13) < 1.0 && x > 56) dens += 1.9;
      if (y < 72 && ((Math.abs(x - 69) < 3.5) || (Math.abs(x - 86) < 3.5) || (Math.abs(x - 102) < 3.5))) {
        dens += 3.5;
      }
      if (d > -3.5 && x < 85 && y < 88) dens = 0.0;
      if (y > 114 && ((x + y) % 5 === 0)) dens += 2.0;

      handBuf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  function setCrease(ax, ay, bx, by) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = Math.round(ax + (bx - ax) * u);
      const sy = Math.round(ay + (by - ay) * u);
      if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
        handBuf[sy * size + sx] = 2;
        if (i > 1 && i < steps - 1) handBuf[(sy + 1) * size + sx] = 2;
      }
    }
  }
  setCrease(68, 120, 94, 120);
  setCrease(70, 125, 91, 125);
  for (let i = 0; i <= 16; i++) {
    const a = -0.3 + (i / 16) * 1.45;
    const lx = Math.round(50 + Math.cos(a) * 19.5);
    const ly = Math.round(104 + Math.sin(a) * 18.0);
    if (ly < 114 && lx < 74) {
      handBuf[ly * size + lx] = 2;
      handBuf[ly * size + lx + 1] = 2;
    }
  }
  setCrease(62, 81, 99, 86);
  setCrease(67, 92, 102, 95);
  setCrease(56, 48, 66, 47);
  setCrease(57, 62, 68, 61);
  setCrease(73, 42, 84, 42);
  setCrease(73, 58, 84, 58);
  setCrease(91, 47, 102, 48);
  setCrease(90, 62, 101, 63);
  setCrease(107, 58, 117, 60);
  setCrease(104, 70, 114, 72);
  setCrease(34, 77, 44, 72);
  setCrease(70, 52, 71, 72);
  setCrease(87, 48, 87, 70);
  setCrease(103, 56, 101, 74);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawDash(x0, y0, x1, y1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const px = x0 + (x1 - x0) * (i / steps);
      const py = y0 + (y1 - y0) * (i / steps);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 4) plot(px + ox, py + oy, INK);
        }
      }
    }
    for (let i = 1; i < steps; i++) {
      const px = x0 + (x1 - x0) * (i / steps);
      const py = y0 + (y1 - y0) * (i / steps);
      plot(px, py, PAPER);
      plot(px + 1, py, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    const pulse = Math.pow(Math.max(0, Math.sin(t / 24 * Math.PI * 2)), 2.0);
    const invS = 1.0 / (0.96 + pulse * 0.08);
    const liftY = -Math.round(pulse * 2.5);

    data.fill(0);

    // Fast nearest-neighbor scaled blit around palm anchor (80, 92)
    for (let y = 14; y <= 142; y++) {
      const sy = Math.round(92 + (y - liftY - 92) * invS);
      if (sy < 16 || sy > 141) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 18; x <= 134; x++) {
        const sx = Math.round(80 + (x - 80) * invS);
        if (sx < 18 || sx > 131) continue;
        const v = handBuf[srcRow + sx];
        if (v) data[dstRow + x] = v === 2 ? INK : PAPER;
      }
    }

    const spread = pulse * 6.0;
    const rays = [
      [34, 44, 24, 34],
      [48, 28, 43, 17],
      [112, 32, 121, 22],
      [127, 58, 138, 54],
      [25, 84, 15, 84]
    ];
    for (let i = 0; i < rays.length; i++) {
      const [x0, y0, x1, y1] = rays[i];
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const grow = (i % 2 === 0 ? 1.0 : 0.7) * spread;
      if (pulse > 0.12 || i < 4) {
        drawDash(x0 + ux * grow * 0.3, y0 + uy * grow * 0.3, x1 + ux * grow * 0.55, y1 + uy * grow * 0.55);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hand_stop_palm_mono;
},
function(){
const wooden_temple_blocks_mono = (() => {
  // 五音が並ぶ木製のテンプルブロック 12fps・48コマ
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
    const d2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / d2, 0, 1);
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
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Pre-bake sturdy metal & wood trestle rack supporting the 5 graduated temple blocks!
  const stand = new Uint8Array(size * size);
  function setS(x, y, v) { if (x >= 0 && x < size && y >= 0 && y < size) stand[y * size + x] = v; }

  function paintRect(x0, y0, x1, y1, tone, vert) {
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        if (x < x0 - 2 || x > x1 + 2 || y < y0 - 2 || y > y1 + 2) continue;
        if (x < x0 || x > x1 || y < y0 || y > y1) { setS(x, y, 2); continue; }
        let dens = tone;
        if (vert) {
          if (x <= x0 + 2) dens = 1.2;
          else if (x >= x1 - 2) dens += 4.5;
        } else {
          if (y <= y0 + 2) dens = 1.2;
          else if (y >= y1 - 2) dens += 4.5;
        }
        setS(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
  }

  // Lower horizontal wooden rack shelf bar (holds the resting mallet)
  paintRect(36, 114, 120, 121, 7.2, false);
  // Two sturdy arched upright iron stand columns & wide splayed base feet
  paintRect(39, 86, 48, 128, 9.2, true);
  paintRect(108, 86, 117, 128, 9.2, true);
  // Splayed bottom feet pads
  for (const fx of [43.5, 112.5]) {
    for (let y = 123; y <= 132; y++) {
      const hw = 9 + Math.round((y - 123) * 0.55);
      for (let x = Math.round(fx - hw); x <= Math.round(fx + hw); x++) {
        if (y === 123 || y === 132 || Math.abs(x - fx) >= hw - 1) setS(x, y, 2);
        else setS(x, y, bayer[y & 3][x & 3] < 10.5 ? 2 : 1);
      }
    }
  }
  // Upper main horizontal mounting crossbar holding the 5 blocks
  paintRect(18, 87, 138, 95, 6.2, false);
  // End-cap round knobs on crossbar ends
  for (const ex of [18, 138]) {
    for (let y = 84; y <= 98; y++) {
      for (let x = ex - 5; x <= ex + 5; x++) {
        const d = Math.hypot(x - ex, y - 91);
        if (d > 5.5) continue;
        if (d > 4.0) setS(x, y, 2);
        else setS(x, y, bayer[y & 3][x & 3] < (y < 90 ? 1.5 : 10.0) ? 2 : 1);
      }
    }
  }

  // 5 graduated temple blocks (large on left -> tiny on right!)
  const blocks = [
    { cx: 30,  cy: 71, rx: 14.5, ry: 12.0, hitAt: 0 },
    { cx: 59,  cy: 72, rx: 12.8, ry: 10.6, hitAt: 9 },
    { cx: 84,  cy: 74, rx: 11.4, ry: 9.6,  hitAt: 18 },
    { cx: 106, cy: 76, rx: 10.0, ry: 8.6,  hitAt: 27 },
    { cx: 125, cy: 78, rx: 8.8,  ry: 7.5,  hitAt: 36 }
  ];

  // Mounting clamp brackets on crossbar under each block
  for (const b of blocks) {
    paintRect(Math.round(b.cx - 3), 80, Math.round(b.cx + 3), 90, 4.5, true);
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  // Sculpted wooden fish-head temple block (rich dark woodcut gloss + crisp slit mouth!)
  function drawTempleBlock(b, bounceY) {
    const cx = b.cx, cy = b.cy + bounceY;
    const rx = b.rx, ry = b.ry;
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const r = Math.hypot(nx, ny);
        if (r > 1.24) continue;
        if (r > 0.99) { plot(x, y, INK); continue; }

        // Iconic horizontal curved acoustic mouth slit!
        const slitY = 0.14 + Math.sin(nx * 1.4) * 0.12;
        if (nx > -0.72 && nx < 0.72 && Math.abs(ny - slitY) < 0.14) {
          plot(x, y, INK);
          continue;
        }
        // Crisp tiny highlight lip directly beneath mouth slit
        if (nx > -0.62 && nx < 0.62 && ny >= slitY + 0.14 && ny < slitY + 0.25) {
          plot(x, y, PAPER);
          continue;
        }
        // Curved glossy lacquer specular highlight bean on upper-left crown!
        const specD = Math.hypot((nx + 0.30) / 0.28, (ny + 0.36) / 0.22);
        if (specD < 0.85) { plot(x, y, PAPER); continue; }

        // Deep warm red-lacquer woodcut tone: shaded underside curve + crisp grain hatching
        let dens = 8.4 + ny * 4.8 + nx * 2.8 + Math.pow(r, 2.2) * 3.0;
        if (((x + y) & 3) === 0 && ny > 0.0) dens += 2.2;
        if (ny < -0.45 && nx < 0.2) dens = 1.6;
        plot(x, y, bayer[y & 3][x & 3] < dens ? INK : PAPER);
      }
    }
  }

  // Draw resting wooden mallet slightly tilted on lower shelf bar
  function drawMallet(tapY) {
    const x0 = 56, y0 = 123;
    const x1 = 97, y1 = 115 - tapY;
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const px = x0 + (x1 - x0) * p;
      const py = y0 + (y1 - y0) * p;
      plot(px, py - 2, INK);
      plot(px, py + 2, INK);
      plot(px, py - 1, PAPER);
      plot(px, py, bayer[Math.round(py) & 3][Math.round(px) & 3] < 5 ? INK : PAPER);
      plot(px, py + 1, INK);
    }
    // Round wooden striker knob head at right tip
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > 5.0) continue;
        if (d > 3.5) plot(x1 + ox, y1 + oy, INK);
        else plot(x1 + ox, y1 + oy, bayer[Math.round(y1 + oy) & 3][Math.round(x1 + ox) & 3] < (oy < -1 ? 1.0 : 6.5) ? INK : PAPER);
      }
    }
  }

  // Crisp bouncing musical spark/note rising cleanly above each struck temple block
  function drawNote(cx, cy, kind, alphaAge) {
    if (alphaAge > 0.88) return;
    // Small eighth note or diamond sound chime with crisp ink outline
    const ix = Math.round(cx), iy = Math.round(cy);
    if (kind === 0) {
      // Tiny diamond chime spark
      for (let i = -3; i <= 3; i++) {
        plot(ix + i, iy, INK);
        plot(ix, iy + i, INK);
      }
      for (let i = -2; i <= 2; i++) {
        plot(ix + i, iy, PAPER);
        plot(ix, iy + i, PAPER);
      }
    } else {
      // Crisp tiny musical note (filled ink oval head + stem + flag)
      for (let oy = -1; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 4) plot(ix + ox, iy + oy, INK);
        }
      }
      plot(ix + 2, iy - 1, INK);
      plot(ix + 2, iy - 2, INK);
      plot(ix + 2, iy - 3, INK);
      plot(ix + 2, iy - 4, INK);
      plot(ix + 2, iy - 5, INK);
      plot(ix + 2, iy - 6, INK);
      plot(ix + 3, iy - 5, INK);
      plot(ix + 4, iy - 4, INK);
      plot(ix - 1, iy, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;

    for (let i = 0; i < stand.length; i++) {
      const v = stand[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    let malletTap = 0;
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const dt = (t - b.hitAt + 48) % 48;
      let bounce = 0;
      if (dt < 8) {
        bounce = -Math.sin((dt / 8) * Math.PI) * 5.0;
        if (dt < 3) malletTap = Math.max(malletTap, 3.0);
      }
      drawTempleBlock(b, bounce);

      // Rising rhythmic note popping cleanly above the struck block!
      if (dt >= 0 && dt < 16) {
        const age = dt / 16;
        const ny = b.cy - b.ry - 8 - age * 19;
        const nx = b.cx + Math.sin(age * 4.5 + i) * 3.0;
        if (ny > 18) drawNote(nx, ny, i % 2, age);
      }
    }

    drawMallet(malletTap);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_temple_blocks_mono;
}
]);
